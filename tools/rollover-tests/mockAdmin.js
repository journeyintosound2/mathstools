// A small in-memory stand-in for firebase-admin + firebase-functions, enough to
// run index.js and rollover.js in plain Node. Equality `where`, `in`, limit,
// get/set/update/delete, getAll, batch, runTransaction and FieldValue sentinels.
"use strict";
const Module = require("module");

const store = new Map(); // "col/id" -> object
const revoked = [];
let autoId = 0;
const SENT = (t, v) => ({ __fv: t, v });
const FieldValue = {
  serverTimestamp: () => SENT("ts"),
  delete: () => SENT("del"),
  increment: (n) => SENT("inc", n),
  arrayUnion: (...a) => SENT("union", a),
};
function ts() { const ms = Date.now(); return { toMillis: () => ms, seconds: Math.floor(ms / 1000) }; }
function applyPatch(base, patch) {
  const out = { ...(base || {}) };
  for (const [k, v] of Object.entries(patch)) {
    if (v && v.__fv === "del") delete out[k];
    else if (v && v.__fv === "ts") out[k] = ts();
    else if (v && v.__fv === "inc") out[k] = (out[k] || 0) + v.v;
    else if (v && v.__fv === "union") out[k] = [...new Set([...(out[k] || []), ...v.v])];
    else out[k] = clone(v);
  }
  return out;
}
function clone(v) { return v && typeof v === "object" && !(v instanceof Date) && !v.toMillis ? JSON.parse(JSON.stringify(v)) : v; }

class DocSnap { constructor(ref, data) { this.ref = ref; this.id = ref.id; this.exists = data !== undefined; this._d = data; } data() { return this._d === undefined ? undefined : clone(this._d); } }
class DocRef {
  constructor(col, id) { this.col = col; this.id = id; this.path = col + "/" + id; }
  async get() { return new DocSnap(this, store.get(this.path)); }
  async set(data, opt) { const cur = store.get(this.path); store.set(this.path, applyPatch(opt && opt.merge ? cur : {}, data)); }
  async update(patch) { const cur = store.get(this.path); if (cur === undefined) throw new Error("NOT_FOUND " + this.path); store.set(this.path, applyPatch(cur, patch)); }
  async delete() { store.delete(this.path); }
}
class Query {
  constructor(col, filters, lim) { this.col = col; this.filters = filters || []; this.lim = lim || 0; }
  where(f, op, v) { return new Query(this.col, this.filters.concat([[f, op, v]]), this.lim); }
  limit(n) { return new Query(this.col, this.filters, n); }
  async get() {
    let docs = [];
    for (const [p, d] of store) {
      const [c, id] = [p.slice(0, p.indexOf("/")), p.slice(p.indexOf("/") + 1)];
      if (c !== this.col) continue;
      if (this.filters.every(([f, op, v]) => op === "==" ? d[f] === v : op === "in" ? v.includes(d[f]) : op === "array-contains" ? Array.isArray(d[f]) && d[f].includes(v) : false)) docs.push(new DocSnap(new DocRef(c, id), d));
    }
    if (this.lim) docs = docs.slice(0, this.lim);
    return { docs, size: docs.length, empty: !docs.length };
  }
}
class Col extends Query {
  constructor(name) { super(name); this.name = name; }
  doc(id) { return new DocRef(this.name, id || ("auto" + (++autoId))); }
  async add(data) { const r = this.doc(); await r.set(data); return r; }
}
const fs = {
  collection: (n) => new Col(n),
  getAll: async (...refs) => Promise.all(refs.map((r) => r.get())),
  batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), update: (r, d) => ops.push(() => r.update(d)), delete: (r) => ops.push(() => r.delete()), commit: async () => { for (const o of ops) await o(); } }; },
  runTransaction: async (fn) => fn({ get: (r) => r.get(), set: (r, d, o) => r.set(d, o), update: (r, d) => r.update(d) }),
};
const firestoreFn = () => fs; firestoreFn.FieldValue = FieldValue;
const adminMock = {
  initializeApp: () => {},
  firestore: firestoreFn,
  auth: () => ({
    createCustomToken: async (uid, claims) => "tok:" + uid + ":" + JSON.stringify(claims),
    revokeRefreshTokens: async (uid) => { revoked.push(uid); },
  }),
};
class HttpsError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fnMock = { onCall: (a, b) => (typeof a === "function" ? a : b), HttpsError };
const paramsMock = { defineSecret: () => ({ value: () => "" }) };

const orig = Module._load;
Module._load = function (req, parent, isMain) {
  if (req === "firebase-admin") return adminMock;
  if (req === "firebase-functions/v2/https") return fnMock;
  if (req === "firebase-functions/params") return paramsMock;
  return orig.apply(this, arguments);
};
module.exports = { store, revoked, reset: () => { store.clear(); revoked.length = 0; }, put: (p, d) => store.set(p, d), get: (p) => store.get(p) };
