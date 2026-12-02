// End-to-end harness: serves the site from SITE, runs the REAL Cloud Functions
// (index.js + rollover.js) against the in-memory Firestore, and answers the
// stand-in Firebase browser modules (stubs/*.js) over /api.
"use strict";
const path = require("path"), fs = require("fs"), http = require("http");
const FN = process.env.FN || "/home/claude/fn";
const SITE = process.env.SITE || "/home/claude/site";
const M = require("./mockAdmin.js");
const idx = require(path.join(FN, "index.js"));
const STUBS = path.join(__dirname, "stubs");

function serial(v) {
  if (v && typeof v === "object" && typeof v.toMillis === "function") return { __ts: v.toMillis() };
  if (Array.isArray(v)) return v.map(serial);
  if (v && typeof v === "object") { const o = {}; for (const k in v) o[k] = serial(v[k]); return o; }
  return v;
}
async function api(body) {
  if (body.op === "call") {
    const fn = idx[body.name];
    if (!fn) return { error: { code: "functions/not-found", message: "NOT FOUND" } };
    try { return { data: serial(await fn({ auth: body.auth || null, data: body.data || {} })) }; }
    catch (e) { return { error: { code: "functions/" + (e.code || "internal"), message: e.code ? e.message : "internal" } }; }
  }
  if (body.op === "query") {
    const out = [];
    for (const [p, d] of M.store) {
      const i = p.indexOf("/"); if (p.slice(0, i) !== body.col) continue;
      if ((body.filters || []).every(([f, op, v]) => op === "==" ? d[f] === v : op === "in" ? v.includes(d[f]) : op === "array-contains" ? Array.isArray(d[f]) && d[f].includes(v) : true)) out.push({ id: p.slice(i + 1), data: serial(d) });
    }
    return { docs: out };
  }
  if (body.op === "get") { const d = M.get(body.col + "/" + body.id); return { exists: d !== undefined, data: serial(d) }; }
  if (body.op === "seed") { M.reset(); for (const [p, d] of Object.entries(body.docs || {})) M.put(p, d); return { ok: true }; }
  if (body.op === "dump") { const o = {}; for (const [p, d] of M.store) o[p] = serial(d); return o; }
  if (body.op === "put") { M.put(body.path, body.doc); return { ok: true }; }
  return { error: { message: "bad op" } };
}
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/json" };
http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api") {
    let b = ""; req.on("data", (c) => b += c); req.on("end", async () => {
      const out = await api(JSON.parse(b || "{}"));
      res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(out));
    }); return;
  }
  let u = decodeURIComponent(req.url.split("?")[0]);
  let f = u.startsWith("/__stubs/") ? path.join(STUBS, u.slice(9)) : path.join(SITE, u);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.writeHead(404); res.end("nf"); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(Number(process.env.PORT || 8810), () => console.log("up"));
