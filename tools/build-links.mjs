#!/usr/bin/env node
/* ===========================================================================
   build-links.mjs — every "Practise" and "Explore more" menu on the site (2026-12-10)

   ONE source of truth for how resources link together:
     resources/toolLinks.js     every resource: title, kind, url, outcomes, ideas
     resources/toolFamilies.js  MMT_TOOL_FAMILIES: a tool's own worksheet, quizzes, lesson plan, cards
     resources/toolMenus.js     MMT_SERIES, MMT_TOOL_RELATED, MMT_MENU_TEXT (read only by this script)
   This script writes the menus INTO the pages between markers, so every page
   stays one self-contained file that works offline (nothing is fetched to draw a menu):

     interactive tools   <!-- mmt-links --> … <!-- /mmt-links -->   (in the topbar, where "Tools" was)
                         Practise ▾  this tool's student quizzes, student practice and worksheets;
                                     Set as task / Add to lesson for a signed-in teacher (plan.js)
                         Calculator and grapher  opens either one beside the tool (grapher/beside.js)
                         assets/phone-labels.js   makes small labels bigger on a phone (no button)
                         Explore more ▾  Teach it (with the suggested teaching orders that open this tool) · Other versions · In this series · Related tools ·
                                     Whole topic · Useful links · All resources for the outcome
     student quizzes     <!-- mmt-links:quiz --> … <!-- /mmt-links:quiz -->
                         Explore more ▾  Learn it (the teaching tools) · More quizzes. No worksheets:
                         students see this menu (Jeff, 10 Dec 2026).
     worksheet creators  <!-- mmt-links:goes --> … <!-- /mmt-links:goes -->
                         a "Goes with" line: the teaching tools and the student quizzes.

   Run by tools/build-pwa.mjs (after build-home.mjs). Also:
     node tools/build-links.mjs              write every page that has markers
     node tools/build-links.mjs --page P     write one page (tools/tool-shell/build.py calls this)
     node tools/build-links.mjs --check      report drift (exit 1 on a problem), write nothing
         --gaps   also list tools with no quiz or worksheet;  --notes  hand-written menus left
     node tools/build-links.mjs --dry-run    say which pages would change
   =========================================================================== */
import fs from "fs";
import path from "path";
import vm from "vm";
import crypto from "crypto";
import { pathToFileURL } from "url";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const CHECK = args.includes("--check"), DRY = args.includes("--dry-run");
const ONE = args.includes("--page") ? args[args.indexOf("--page") + 1] : null;

/* ---------------------------------------------------------------- data */
function loadWindow(files){
  const ctx = { window:{} }; ctx.self = ctx.window; vm.createContext(ctx);
  for(const f of files){ const p = path.join(ROOT, f); if(fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename:f }); }
  return ctx.window;
}
const W = loadWindow(["resources/toolLinks.js", "resources/toolFamilies.js", "resources/toolMenus.js"]);
const LINKS = W.MMT_TOOL_LINKS || {}, FAM = W.MMT_TOOL_FAMILIES || {};
const SERIES = W.MMT_SERIES || {}, REL = W.MMT_TOOL_RELATED || {}, TEXT = W.MMT_MENU_TEXT || {}, QX = W.MMT_QUIZ_EXTRA || {};
const GONE = W.MMT_REPLACED || {};   // an old tool that is off the lists: its page gets one button, to the newer tool
const FINISHED = W.MMT_FINISHED || {};   // what a tool has gone without on purpose: not a gap
const WQ = W.MMT_WHOLE_TOPIC_QUIZZES || {}, WW = W.MMT_WHOLE_TOPIC_WORKSHEETS || {};

/* a url as a key: "/x/y/" = "/x/y/index.html"; the query is dropped; case ignored */
const pathOf = u => { let p = String(u || "").split("#")[0].split("?")[0]; try { p = decodeURIComponent(p); } catch(e){} return p.replace(/\/index\.html$/i, "/"); };
const key = u => pathOf(u).toLowerCase();
const fileOf = u => { let p = pathOf(u).replace(/^\//, ""); if(!p || p.endsWith("/")) p += "index.html"; return path.join(ROOT, p); };
const isExt = u => /^https?:/i.test(u);
const exists = u => isExt(u) || fs.existsSync(fileOf(u));
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
const textOf = u => TEXT[u] || TEXT[u.split("?")[0]] || {};

/* every toolLinks row, by exact url and by path */
const ROWS = [], byUrl = new Map(), byKey = new Map();
for(const oc of Object.keys(LINKS)) for(const r of LINKS[oc]){
  const row = Object.assign({ oc }, r); ROWS.push(row);
  if(!byUrl.has(r.url)) byUrl.set(r.url, []); byUrl.get(r.url).push(row);
  const k = key(r.url); if(!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(row);
}
const rowOf = u => (byUrl.get(u) || byKey.get(key(u)) || [])[0] || null;
const outcomesOf = u => [...new Set((byKey.get(key(u)) || []).map(r => r.oc))];
const KINDS = { "Student quiz":"quiz", "Worksheet maker":"worksheet", "Worksheet creator":"worksheet", "Teacher tool":"tool", "Lesson plan":"lesson", "Flash cards":"cards", "Flip cards":"cards", "Game":"game" };
function kindOf(u){
  const k = key(u);
  if(isExt(u)) return "link";
  if(/student-flash/.test(k)) return "practice";
  const r = rowOf(u); if(r && KINDS[r.kind]) return KINDS[r.kind];
  if(k.startsWith("/online-quizzes/")) return "quiz";
  if(/\.pdf$/.test(k)) return "pdf";
  if(k.startsWith("/worksheet-creators/")) return "worksheet";
  if(/lesson-plan/.test(k)) return "lesson";
  if(/flash|flip-cards/.test(k)) return "cards";
  if(k.startsWith("/games/")) return "game";
  if(k.startsWith("/interactive-tools/")) return "tool";
  return "other";
}
const WHOLE = new Set([...Object.keys(WQ), ...Object.keys(WW)].map(key));
for(const r of ROWS) if((r.tags || []).some(t => String(t).toLowerCase() === "whole topic")) WHOLE.add(key(r.url));
const isWhole = u => WHOLE.has(key(u));
const topicOf = u => { for(const m of [WQ, WW]) for(const k of Object.keys(m)) if(key(k) === key(u)) return m[k]; return ""; };

/* the teaching tools: path → { url, title, own outcomes, version rows } */
const TOOLS = new Map();
for(const r of ROWS){
  if(r.kind !== "Teacher tool" || !key(r.url).startsWith("/interactive-tools/")) continue;
  const base = key(r.url);
  if(!TOOLS.has(base)) TOOLS.set(base, { base, url:pathOf(r.url), title:"", own:[], ver:[], versions:[] });
  const T = TOOLS.get(base);
  if(r.url.includes("?")){ T.ver.push(r.oc); if(!T.versions.some(v => v.url === r.url)) T.versions.push(r); }
  else { T.own.push(r.oc); if(!T.title) T.title = r.title; }
}
for(const T of TOOLS.values()){ if(!T.title) T.title = (rowOf(T.url) || {}).title || T.base; T.outcomes = [...new Set([...T.own, ...T.ver])]; }
const toolOf = u => TOOLS.get(key(u)) || null;

/* families: a tool's members; which tool a page belongs to */
const famKeys = Object.keys(FAM);
function membersOf(base){
  const out = [], seen = new Set();
  for(const k of famKeys) if(key(k) === base) for(const m of FAM[k]) if(!seen.has(key(m))){ seen.add(key(m)); out.push({ url:m, fam:k }); }
  return out;
}
const OWNER = new Map();
for(const k of famKeys) for(const m of FAM[k]){ const mk = key(m); if(!OWNER.has(mk)) OWNER.set(mk, []); if(!OWNER.get(mk).some(o => o.fam === k)) OWNER.get(mk).push({ base:key(k), fam:k }); }
/* a tool's own extra practice (MMT_TOOL_RELATED practise) belongs to it too */
for(const k of Object.keys(REL)) for(const o of REL[k].practise || []){ const mk = key(o.href); if(!OWNER.has(mk)) OWNER.set(mk, []); if(!OWNER.get(mk).some(x => x.base === key(k))) OWNER.get(mk).push({ base:key(k), fam:k }); }

/* series */
const SERIES_OF = new Map();
for(const id of Object.keys(SERIES)) for(const u of SERIES[id].tools || []) SERIES_OF.set(key(u), id);
const relEntry = base => { const k = Object.keys(REL).find(x => key(x) === base); return k ? REL[k] : {}; };

/* related: the tool's own list, then tools that list it (two-way), up to 5;
   never itself, never its own series, at most 2 from any one series */
function relatedOf(base){
  const own = relEntry(base).related || [];
  const back = Object.keys(REL).filter(k => key(k) !== base && (REL[k].related || []).some(u => key(u) === base));
  const sid = SERIES_OF.get(base), out = [], seen = new Set([base]), per = {};
  for(const u of [...own, ...back]){
    const k = key(u), s = SERIES_OF.get(k);
    if(seen.has(k) || (sid && s === sid) || !toolOf(u) || !exists(u)) continue;
    if(s && (per[s] || 0) >= 2) continue;
    seen.add(k); per[s] = (per[s] || 0) + 1; out.push(toolOf(u).url);
    if(out.length >= 5) break;
  }
  return out;
}

/* words: MMT_MENU_TEXT, else the toolLinks title minus the tool's name and the first sentence of its note */
const BOIL = /\b(student quiz(zes)?|quiz|worksheet (creator|generator|maker)|worksheet|elpsa lesson plan)\b/ig;
const DEFAULT = { quiz:"Student quiz", worksheet:"Worksheet creator", lesson:"Lesson plan", cards:"Flash cards", practice:"Student practice", game:"Game", pdf:"Printable PDF" };
function cleanTitle(title, family, kind){
  let t = String(title || "");
  for(const f of [family, String(family || "").split(/\s[:–—]\s|:/)[0]]){
    const ff = String(f || "").trim();
    if(ff && t.toLowerCase().startsWith(ff.toLowerCase())){ t = t.slice(ff.length); break; }
  }
  t = t.replace(BOIL, "").replace(/\(\s*\)/g, "").replace(/^[\s:–—\-|·()]+|[\s:–—\-|·(]+$/g, "").replace(/\s{2,}/g, " ").trim();
  if(/\)$/.test(t) && !t.includes("(")) t = t.slice(0, -1).trim();
  return t || DEFAULT[kind] || title;
}
const shortName = t => String(t || "").split(/\s[—–]\s|:\s/)[0].trim() || t;
const quizTitle = t => String(t || "").replace(/\s*\((student )?quiz\)\s*$/i, "").replace(/\s*[—–-]\s*student quiz$/i, "").trim();
const toolName = T => textOf(T.url).label || shortName(T.title);
const toolNote = T => { const rs = (byUrl.get(T.url) || byKey.get(T.base) || []).filter(r => !r.url.includes("?")); const st = stageOf(T.url); const r = rs.find(x => stageOfCode(x.oc) === st) || rs[0]; return r ? r.note : ""; };
const brief = s => { s = firstSentence(s); return s.length > 84 ? s.slice(0, 80).replace(/\s+\S*$/, "") + "…" : s; };
const firstSentence = s => { s = String(s || "").replace(/\s+/g, " ").trim(); const m = s.match(/^(.{20,110}?[.!?])(\s|$)/); let t = m ? m[1] : s; if(t.length > 110) t = t.slice(0, 106).replace(/\s+\S*$/, "") + "…"; return t; };
function labelOf(u, family){ const tx = textOf(u); if(tx.label) return tx.label; const r = rowOf(u); return cleanTitle(r ? r.title : u, family, kindOf(u)); }
function smallOf(u){ const tx = textOf(u); if(tx.small != null) return tx.small; const r = rowOf(u); return r ? firstSentence(String(r.note || "").replace(/\s*Saves to the student dashboard\.?\s*$/i, "")) : ""; }

/* --------------------------------------------------------------- html bits */
const ICON = {
  practise:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H6.5A1.5 1.5 0 0 0 5 5.5v14A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-14A1.5 1.5 0 0 0 17.5 4H15"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.5 12.5l2 2 4-4.5"/></svg>',
  explore:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>'
};
ICON.beside = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3v17h17"/><path d="M7.5 16.5c3.2 0 3.6-9.5 7-9.5 2.2 0 2.6 3 5 3"/></svg>';
const BESIDE = ICON.beside.replace("<svg ", '<svg class="mmtlPic" '), CALC = '<svg class="mmtlPic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><rect x="8" y="5.5" width="8" height="4" rx="1"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/></svg>';
const head = (t, extra) => `<div class="mmtlHead">${esc(t)}${extra ? ` <span>${esc(extra)}</span>` : ""}</div>`;
const RULE = '<div class="menuRule" role="separator"></div>';
const link = (u, label, small) => `<a class="toolLink" href="${esc(u)}"${isExt(u) ? ' target="_blank" rel="noopener"' : ""}><span class="mmtlT">${esc(label)}${isExt(u) ? " &#8599;" : ""}${small ? `<small>${esc(small)}</small>` : ""}</span></a>`;
const row = (u, label, small, acts) => `<div class="mmtlRow">${link(u, label, small)}${acts ? `<span class="mmtlActs">${acts}</span>` : ""}</div>`;
function acts(u, title, kind){
  const t = esc(title), h = esc(u);
  let a = "";
  if(kind === "quiz") a += `<button type="button" class="mmtlAct" data-task="${h}" data-title="${t}"${isWhole(u) ? " data-whole" : ""}>Set as task</button>`;
  a += `<button type="button" class="mmtlAct" data-plan="${h}" data-title="${t}" data-kind="${kind === "quiz" ? "Student quiz" : kind === "worksheet" ? "Worksheet creator" : kind === "pdf" ? "PDF" : "Interactive"}">Add to lesson</button>`;
  return a;
}
const stageOf = u => { const m = key(u).match(/\/stage-(\d)\//); return m ? m[1] : key(u).includes("/early-stage-1/") ? "0" : ""; };
const stageOfCode = oc => oc.startsWith("MAE") ? "0" : ((oc.match(/^MA(\d)/) || [])[1] || "9");
/* outcomes with the page's own stage first */
const byStage = (outcomes, stage) => [...outcomes].sort((a, b) => (stageOfCode(a) === stage ? 0 : 1) - (stageOfCode(b) === stage ? 0 : 1) || outcomes.indexOf(a) - outcomes.indexOf(b));
/* the whole-topic quiz and worksheet for up to 2 outcomes, the page's own stage first */
function wholeFor(outcomes, stage, kinds, max){
  kinds = kinds || ["quiz", "worksheet"];
  const ord = byStage(outcomes, stage).slice(0, max || 2);
  const out = [], seen = new Set();
  for(const oc of ord) for(const r of LINKS[oc] || []){
    const k = kindOf(r.url);
    if(!isWhole(r.url) || seen.has(key(r.url)) || !kinds.includes(k) || !exists(r.url)) continue;
    seen.add(key(r.url));
    const topic = topicOf(r.url) || r.title.replace(/\s*[:–—-]\s*whole[- ]topic.*$/i, "");
    out.push({ url:r.url, kind:k, oc, title:r.title, label:(k === "quiz" ? "Whole-topic quiz" : "Whole-topic worksheet") + (topic ? ": " + topic : "") });
  }
  return out.sort((a, b) => ord.indexOf(a.oc) - ord.indexOf(b.oc) || (a.kind === "quiz" ? -1 : 1));
}

/* the suggested teaching orders (MMT_WHOLE_TOPIC_ORDERS) that open a tool, read from the order pages themselves, so nothing is
   typed twice; a tool that no order opens gets the order of its main outcome (30 Dec 2026) */
const ORD = W.MMT_WHOLE_TOPIC_ORDERS || {}, OPENED_BY = new Map();
for(const u of Object.keys(ORD)) if(exists(u)) for(const m of fs.readFileSync(fileOf(u), "utf8").matchAll(/href="([^"#]+)/g)){
  if(isExt(m[1]) || !/interactive-tools\/|^\.\.?\//.test(m[1])) continue;
  const t = key(m[1].startsWith("/") ? m[1] : path.posix.join(path.posix.dirname(pathOf(u)), m[1].split("?")[0]));
  if(!OPENED_BY.has(t)) OPENED_BY.set(t, new Set()); OPENED_BY.get(t).add(u);
}
const orderStage = u => (ORD[u].match(/^Stage (\d)/) || [])[1] || "9";
function ordersFor(base, T){
  let l = [...(OPENED_BY.get(base) || [])];
  if(!l.length){ const oc = byStage(T.own.length ? T.own : T.outcomes, stageOf(base))[0]; l = [...new Set((LINKS[oc] || []).map(r => r.url).filter(u => ORD[u] && exists(u)))]; }
  return l.sort((a, b) => (orderStage(a) === stageOf(base) ? 0 : 1) - (orderStage(b) === stageOf(base) ? 0 : 1) || orderStage(a) - orderStage(b));
}

/* ---- an interactive tool: Practise + Explore more */
const GROUPS = [["quiz", "Student quizzes"], ["game", "Student game"], ["practice", "Student practice"], ["worksheet", "Worksheets"]];
function toolMenus(base){
  const T = toolOf(base);
  if(!T) return null;
  const re = relEntry(base), fam = T.title;
  const members = membersOf(base);
  for(const v of T.versions) for(const k of famKeys) if(k === v.url) for(const m of FAM[k]) if(!members.some(x => key(x.url) === key(m))) members.push({ url:m, fam:k });

  /* PRACTISE */
  const groups = { quiz:[], game:[], practice:[], worksheet:[] }, shown = new Set();
  for(const m of members){
    const k = kindOf(m.url); if(!(k in groups) || k === "game") continue;
    const r = rowOf(m.url); shown.add(key(m.url));
    groups[k].push(row(m.url, labelOf(m.url, fam), smallOf(m.url), acts(m.url, r ? r.title : labelOf(m.url, fam), k)));
  }
  for(const o of re.practise || []){
    if(!exists(o.href)) continue;
    const k = o.kind || kindOf(o.href), g = o.group === "Student game" ? "game" : (k === "pdf" ? "worksheet" : k);
    if(!groups[g]) continue;
    shown.add(key(o.href));
    groups[g].push(row(o.href, o.label || labelOf(o.href, fam), o.small != null ? o.small : smallOf(o.href), acts(o.href, o.label || labelOf(o.href, fam), /\.pdf$/i.test(o.href) ? "pdf" : k)));
  }
  const parts = GROUPS.filter(([g]) => groups[g].length).map(([g, h]) => head(h) + groups[g].join(""));
  const ownQ = groups.quiz.length + groups.game.length, ownW = groups.worksheet.length;
  if(!ownQ || !ownW){
    const al = (re.also || []).filter(o => exists(o.href || o)).map(o => {
      o = typeof o === "string" ? { href:o } : o; const k = kindOf(o.href);
      if((k === "quiz" && ownQ) || (k === "worksheet" && ownW)) return "";
      const r = rowOf(o.href), t = o.label || (r ? r.title : o.href);
      return row(o.href, t, o.small != null ? o.small : smallOf(o.href), acts(o.href, r ? r.title : t, k));
    }).filter(Boolean);
    if(al.length) parts.push(head("From related tools") + al.join(""));
  }
  if(!ownQ && !ownW){
    const wh = wholeFor(T.outcomes, stageOf(base));
    parts.push(`<p class="mmtlNote">This tool has no quiz or worksheet of its own yet.${wh.length ? " These cover the whole topic:" : ""}</p>` +
      wh.map(w => row(w.url, w.label, w.oc, acts(w.url, w.title, w.kind))).join(""));
  }
  let P = parts.join(RULE);
  P += `<button type="button" class="mmtlSignIn" data-mmtl-signin>Teachers: sign in to set a task or add to a lesson</button>`;

  /* EXPLORE MORE */
  const G = [];
  const teach = [];
  for(const m of members){ const k = kindOf(m.url); if(["lesson", "cards", "game", "pdf", "other"].includes(k) && !shown.has(key(m.url))) teach.push(link(m.url, labelOf(m.url, fam), smallOf(m.url))); }
  for(const o of re.teach || []) if(exists(o.href) && !shown.has(key(o.href)) && !Object.keys(ORD).some(u => key(u) === key(o.href))) teach.push(link(o.href, o.label || labelOf(o.href, fam), o.small != null ? o.small : smallOf(o.href)));
  for(const u of ordersFor(base, T)) if(!shown.has(key(u))) teach.push(link(u, "Suggested teaching order", ORD[u]));
  if(teach.length) G.push(head("Teach it") + teach.join(""));
  if(T.versions.length) G.push(head("Other versions") + T.versions.filter(v => exists(v.url)).map(v => link(v.url, textOf(v.url).label || cleanTitle(v.title, fam, "tool"), textOf(v.url).small || v.oc)).join(""));
  const sid = SERIES_OF.get(base);
  if(sid){
    const S = SERIES[sid], list = (S.tools || []).filter(u => toolOf(u)), at = list.findIndex(u => key(u) === base);
    G.push(head("In this series", `${S.name}: ${at + 1} of ${list.length}`) + list.map((u, i) => {
      const t = toolOf(u);
      return key(u) === base ? `<div class="mmtlCur" aria-current="page"><b>${i + 1}</b><span>${esc(toolName(t))}<small>You are here</small></span></div>`
                             : `<a class="toolLink mmtlStep" href="${esc(t.url)}" title="${esc(t.title)}"><b>${i + 1}</b><span>${esc(toolName(t))}</span></a>`;
    }).join(""));
  }
  const rel = relatedOf(base);
  if(rel.length) G.push(head("Related tools") + rel.map(u => { const t = toolOf(u); return link(t.url, toolName(t), textOf(t.url).small || brief(toolNote(t))); }).join(""));
  if(ownQ || ownW){ const wh = wholeFor(T.outcomes, stageOf(base)); if(wh.length) G.push(head("Whole topic") + wh.map(w => link(w.url, w.label, w.oc)).join("")); }
  const L = (re.links || []).filter(o => o && o.href);
  if(L.length) G.push(head("Useful links") + L.map(o => link(o.href, o.label, o.small)).join(""));
  const main = byStage(T.own.length ? T.own : T.outcomes, stageOf(base))[0];
  if(main) G.push(`<a class="toolLink mmtlAll" href="/resources/#${esc(main)}">All resources for ${esc(main)}</a>`);
  return { practise:P, explore:G.join(RULE), n:{ quiz:ownQ, sheet:ownW, rel:rel.length } };
}

/* ---- a student quiz: Learn it · More quizzes (no worksheets: students see this menu) */
function quizMenu(pageUrl){
  const k = key(pageUrl), own = OWNER.get(k) || [];
  const learn = [], more = [], seenL = new Set(), seenM = new Set([k]);
  const addL = (u, label, small) => { const kk = key(u) + "?" + (u.split("?")[1] || ""); if(seenL.has(kk) || !exists(u)) return; seenL.add(kk); learn.push(link(u, label, small)); };
  const addM = (u, label, small) => { const kk = key(u); if(seenM.has(kk) || !exists(u)) return; seenM.add(kk); more.push(link(u, label, small)); };
  const outcomes = outcomesOf(pageUrl);
  if(own.length){
    for(const o of own){
      const T = toolOf(o.base); if(!T) continue;
      if(o.fam.includes("?")){ const v = T.versions.find(x => x.url === o.fam); addL(o.fam, v ? (textOf(v.url).label ? T.title + ": " + textOf(v.url).label : v.title) : T.title, "The teaching tool"); }
      addL(T.url, T.title, "The teaching tool");
    }
    for(const o of own){ const T = toolOf(o.base); if(!T) continue;
      for(const m of membersOf(o.base)) if(kindOf(m.url) === "quiz") addM(m.url, labelOf(m.url, T.title) === "Student quiz" ? toolName(T) + " quiz" : labelOf(m.url, T.title), smallOf(m.url));
      for(const x of relEntry(o.base).practise || []) if((x.kind || kindOf(x.href)) === "quiz" && kindOf(x.href) === "quiz") addM(x.href, x.label || labelOf(x.href, T.title), x.small != null ? x.small : smallOf(x.href)); }
  } else {
    /* a whole-topic or topical quiz with no family: every teaching tool filed under its outcomes */
    for(const oc of outcomes) for(const r of LINKS[oc] || []) if(r.kind === "Teacher tool" && learn.length < 6){ const T = toolOf(r.url); if(T) addL(T.url, T.title, brief(toolNote(T))); }
    for(const oc of outcomes) for(const r of LINKS[oc] || []) if(kindOf(r.url) === "quiz" && !isWhole(r.url) && more.length < 5) addM(r.url, quizTitle(r.title), smallOf(r.url));
  }
  for(const w of wholeFor(outcomes, stageOf(k), ["quiz"])) addM(w.url, w.label, w.oc);
  const G = [];
  if(learn.length) G.push(head("Learn it") + learn.slice(0, 6).join(""));
  if(more.length) G.push(head("More quizzes") + more.slice(0, 8).join(""));
  const qx = Object.keys(QX).find(x => key(x) === k);   /* a page's own buttons that live in this menu */
  if(qx) G.push(QX[qx]);
  return G.join(RULE);
}

/* ---- a worksheet creator: the Goes with line */
function goesLine(pageUrl){
  const k = key(pageUrl), own = OWNER.get(k) || [];
  const tools = [], quizzes = [], seen = new Set();
  const add = (arr, u, label) => { const kk = key(u); if(seen.has(kk) || !exists(u)) return; seen.add(kk); arr.push(`<a href="${esc(u)}">${esc(label)}</a>`); };
  if(own.length){
    for(const o of own){ const T = toolOf(o.base); if(!T) continue; add(tools, T.url, T.title); }
    for(const o of own){ const T = toolOf(o.base); if(!T) continue; for(const m of membersOf(o.base)) if(kindOf(m.url) === "quiz") add(quizzes, m.url, labelOf(m.url, T.title)); }
  } else {
    const outcomes = outcomesOf(pageUrl);
    for(const oc of outcomes) for(const r of LINKS[oc] || []) if(r.kind === "Teacher tool" && tools.length < 6){ const T = toolOf(r.url); if(T) add(tools, T.url, T.title); }
    for(const w of wholeFor(outcomes, stageOf(k), ["quiz"])) add(quizzes, w.url, w.label);
  }
  if(!tools.length && !quizzes.length) return "";
  return `<p class="mmtlGoes">${tools.length ? `<span>Teach it with</span> ${tools.join(" · ")}` : ""}${tools.length && quizzes.length ? "<i></i>" : ""}${quizzes.length ? `<span>Student ${quizzes.length > 1 ? "quizzes" : "quiz"}</span> ${quizzes.join(" · ")}` : ""}</p>`;
}

/* ------------------------------------------------------------ the blocks */
const md5 = f => crypto.createHash("md5").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 8);
const stamp = f => fs.existsSync(path.join(ROOT, f)) ? md5(f) : "";
const V_ACCOUNT = stamp("portal/shared/mmtAccount.js"), V_PLAN = stamp("day-book/plan.js"), V_BESIDE = stamp("grapher/beside.js"), V_LABELS = stamp("assets/phone-labels.js");

const MENU_CSS = `.dropMenu.mmtlMenu{position:absolute;top:calc(100% + 8px);right:0;width:min(410px,calc(100vw - 24px));max-height:min(78vh,680px);overflow:auto;overscroll-behavior:contain;background:#fff;color:#0f172a;border:1px solid rgba(226,232,240,.95);border-radius:14px;box-shadow:0 18px 45px rgba(15,23,42,.22);padding:7px;display:none;z-index:130;text-align:left;font-family:inherit}
.dropMenu.mmtlMenu.open{display:grid;gap:3px}
.mmtlMenu .toolLink{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:10px;color:#0f172a;text-decoration:none;font-weight:900;font-size:.9rem;line-height:1.25}
.mmtlMenu .toolLink::after{content:'\\203A';color:#2563eb;font-weight:1000;font-size:1.1rem;line-height:1;flex:0 0 auto}
.mmtlMenu .toolLink:hover,.mmtlMenu .toolLink:focus-visible{background:#eef2ff;color:#1d4ed8;outline:none}
.mmtlMenu .mmtlT{display:block;min-width:0}
.mmtlMenu .toolLink small{display:block;font-weight:650;font-size:.74rem;color:#64748b;margin-top:2px;line-height:1.3}
.mmtlMenu .menuRule{height:1px;background:#e2e8f0;margin:4px 6px}
.mmtlHead{font-size:.66rem;letter-spacing:.09em;text-transform:uppercase;font-weight:900;color:#64748b;padding:8px 12px 3px}
.mmtlHead span{letter-spacing:0;text-transform:none;font-weight:800;color:#94a3b8;margin-left:3px}
.mmtlCur,.mmtlMenu .toolLink.mmtlStep{display:flex;align-items:flex-start;justify-content:flex-start;gap:9px}
.mmtlMenu .toolLink.mmtlStep::after{margin-left:auto}
.mmtlCur{padding:8px 12px;font-weight:900;font-size:.9rem;color:#0f172a;background:#f0fdf4;border-radius:10px}
.mmtlCur small{display:block;font-weight:750;font-size:.72rem;color:#15803d}
.mmtlCur b,.mmtlStep b{display:inline-grid;place-items:center;min-width:20px;height:20px;border-radius:6px;background:#e2e8f0;color:#334155;font-size:.72rem;font-weight:900;flex:0 0 auto}
.mmtlCur b{background:#15803d;color:#fff}
.mmtlMenu .toolLink.mmtlAll{color:#1d4ed8}
@media (max-width:760px){.dropMenu.mmtlMenu{position:fixed;left:8px;right:8px;top:auto;bottom:8px;width:auto;max-height:76vh;transform:none}}`;
const FIT_CSS = `/* the topbar must stay one row: FIT_JS steps through these until nothing wraps, and the title never runs under a button (t2: the title on two lines) */
@media (min-width:761px){html.mmtl-t2 .mmtTopTitle{white-space:normal;font-size:1rem;line-height:1.15;text-align:left;min-width:0;overflow:visible}html.mmtl-t2 .mmtTopbar{grid-template-columns:auto minmax(0,1fr) auto}html.mmtl-t2.mmtl-c5 .mmtTopTitle{font-size:.86rem}}
html.mmtl-c1 .mmtlBtn .mmtlLong{display:none}html.mmtl-c1 .mmtlM{display:inline-block;text-transform:capitalize}
@media (min-width:761px){html.mmtl-c2 .mmtTopbar{grid-template-columns:auto minmax(0,1fr) auto}html.mmtl-c2 .mmtTopTitle{min-width:0;overflow:hidden;text-overflow:ellipsis}}
html.mmtl-c3 .mmtlBtn svg{display:none}
html.mmtl-c4 .mmtBrandText{display:none}
html.mmtl-c5 .mmtlBtn>span{display:none}html.mmtl-c5 .mmtlBtn svg{display:block;width:19px;height:19px}html.mmtl-c5 .mmtlBtn{padding-left:9px;padding-right:9px;gap:3px}`;
const TOOL_CSS = `<style id="mmtlCss">.mmtlWrap{position:relative;display:inline-flex}
/* a top-bar button never animates its size, or FIT_JS measures it half way */
.mmtTopbar .btn{transition-property:background,background-color,border-color,color,box-shadow,transform!important}
.mmtlBtn{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.mmtlBtn svg{width:17px;height:17px;flex:0 0 auto}
.btn.mmtlIco{padding-left:11px;padding-right:11px}.btn.mmtlIco svg{width:20px;height:20px}
${MENU_CSS}
.mmtlMenu button.toolLink{appearance:none;border:0;background:none;width:100%;font:inherit;font-weight:900;font-size:.9rem;cursor:pointer;justify-content:flex-start;text-align:left}.mmtlMenu button.toolLink::after{margin-left:auto}.mmtlPic{width:22px;height:22px;color:#2563eb;flex:0 0 auto}
.dropMenu.mmtlMenu.mmtlSmall{width:min(270px,calc(100vw - 24px))}
.mmtlRow{display:flex;align-items:center;gap:4px}
.mmtlRow>.toolLink{flex:1 1 auto;min-width:0}
.mmtlActs{display:flex;flex-direction:column;gap:4px;flex:0 0 auto;padding-right:6px}
.mmtlAct{appearance:none;border:1.5px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:999px;padding:3px 10px;font:inherit;font-size:.72rem;font-weight:850;cursor:pointer;white-space:nowrap}
.mmtlAct:hover{background:#dbeafe;border-color:#93c5fd}
html:not(.mmt-teacher) .mmtlActs{display:none}
.mmtlSignIn{display:block;width:calc(100% - 12px);margin:6px;appearance:none;border:1px dashed #cbd5e1;background:#f8fafc;color:#475569;border-radius:10px;padding:7px 10px;font:inherit;font-size:.74rem;font-weight:800;cursor:pointer;text-align:left}
.mmtlSignIn:hover{border-color:#93c5fd;color:#1d4ed8}
html.mmt-teacher .mmtlSignIn{display:none}
.mmtlNote{margin:6px 12px 4px;font-size:.8rem;font-weight:750;color:#64748b;line-height:1.4}
${FIT_CSS}
html.mmtl-c3 .mmtlIco svg{display:block}
@media print{.mmtlWrap,.dropMenu.mmtlMenu{display:none!important}}</style>`;
/* keeps the topbar on one row: steps through html.mmtl-c1 … c5 (see the CSS) until nothing wraps, and again whenever a button in it changes size (a quiz writes its level there once one is chosen) */
const FIT_JS = `<script>(function(){var PB=document.getElementById("practiseBtn")||document.getElementById("toolsBtn");if(!PB)return;
var acts=PB.closest(".topActions")||(PB.parentElement&&PB.parentElement.parentElement),bar=acts&&acts.closest(".mmtTopbar,header"),H=document.documentElement,C=["mmtl-c1","mmtl-c2","mmtl-c3","mmtl-c4","mmtl-c5"];
function wrapped(){var k=[].filter.call(acts.children,function(x){var r=x.getBoundingClientRect();return r.height>0&&r.width>0;});if(!k.length)return false;var t=Math.min.apply(null,k.map(function(x){return x.getBoundingClientRect().top;}));return k.some(function(x){return x.getBoundingClientRect().top>t+8;})||bar.scrollWidth>bar.clientWidth+1;}
function under(){var t=bar.querySelector(".mmtTopTitle");if(!t||innerWidth<=760)return false;var g=document.createRange();g.selectNodeContents(t);var a=g.getBoundingClientRect();if(!a.width)return false;return [].some.call(acts.children,function(x){var b=x.getBoundingClientRect();return b.width>0&&b.height>0&&b.left<a.right+4&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top;});}
function tall(){var t=bar.querySelector(".mmtTopTitle");return !!t&&H.classList.contains("mmtl-t2")&&t.scrollHeight>2.6*parseFloat(getComputedStyle(t).lineHeight);}
function fit(){if(!acts||!bar||!bar.getBoundingClientRect().height)return;C.concat("mmtl-t2").forEach(function(c){H.classList.remove(c);});var i=0;for(;i<C.length&&wrapped();i++)H.classList.add(C[i]);if(under())H.classList.add("mmtl-t2");for(;i<C.length&&(under()||i<3&&tall());i++)H.classList.add(C[i]);}
var raf=0;function later(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fit);}
fit();window.addEventListener("resize",later);window.addEventListener("load",later);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(later);document.addEventListener("fullscreenchange",later);
if(window.ResizeObserver&&acts){var ro=new ResizeObserver(later);[].forEach.call(acts.children,function(x){ro.observe(x);});}})();</script>`;
const toolJs = self => `<script>(function(){var pairs=[["practiseBtn","practiseMenu"],["besideBtn","besideMenu"]${self ? ',["toolsBtn","toolsMenu"]' : ""}];
var P=document.getElementById("practiseMenu"),PB=document.getElementById("practiseBtn");
function closeOne(b,m){m.classList.remove("open");b.setAttribute("aria-expanded","false");}
window.MMTCloseFamMenu=function(){if(P&&PB)closeOne(PB,P);};
pairs.forEach(function(pr){var b=document.getElementById(pr[0]),m=document.getElementById(pr[1]);if(!b||!m)return;
b.addEventListener("click",function(e){e.stopPropagation();var was=m.classList.contains("open");Array.prototype.forEach.call(document.querySelectorAll(".dropMenu.open"),function(x){x.classList.remove("open");});Array.prototype.forEach.call(document.querySelectorAll('[aria-haspopup="true"][aria-expanded="true"]'),function(x){x.setAttribute("aria-expanded","false");});if(!was){m.classList.add("open");b.setAttribute("aria-expanded","true");}});
m.addEventListener("click",function(e){var s=e.target.closest&&e.target.closest("[data-mmtl-signin]");if(s){closeOne(b,m);if(window.MMTAccount)window.MMTAccount.signIn();return;}if(!(e.target.closest&&e.target.closest("[data-task],[data-plan],a")))e.stopPropagation();});
document.addEventListener("click",function(e){if(m.classList.contains("open")&&!m.contains(e.target)&&!b.contains(e.target))closeOne(b,m);},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&m.classList.contains("open")){closeOne(b,m);b.focus();}});});})();</script>`;

function toolBlock(base, self){
  const M = toolMenus(base);
  if(!M) return null;
  const scripts = (V_ACCOUNT ? `<script src="/portal/shared/mmtAccount.js?v=${V_ACCOUNT}" defer></script>` : "") +
                  (V_PLAN ? `<script src="/day-book/plan.js?v=${V_PLAN}" defer data-quiet></script>` : "") +
                  (V_BESIDE ? `<script src="/grapher/beside.js?v=${V_BESIDE}" defer></script>` : "") +
                  (V_LABELS ? `<script src="/assets/phone-labels.js?v=${V_LABELS}" defer></script>` : ""); /* small labels on a phone */
  return `<!-- mmt-links${self ? ":self" : ""} --><!-- written by tools/build-links.mjs from resources/toolLinks.js, toolFamilies.js and toolMenus.js: do not edit by hand -->
        <div class="mmtlWrap">
          <button class="btn mmtlBtn fam-btn" id="practiseBtn" type="button" aria-label="Practise" aria-haspopup="true" aria-expanded="false" title="Student quizzes and worksheets for this tool">${ICON.practise}<span>Practise</span> &#9662;</button>
          <nav class="dropMenu mmtlMenu fam-menu" id="practiseMenu" aria-label="Practise">${M.practise}</nav>
        </div>
        <div class="${self ? "mmtlWrap" : "menuWrap"}">
          <button class="btn mmtlBtn" id="toolsBtn" data-menu="toolsMenu" type="button" aria-label="Explore more" aria-haspopup="true" aria-expanded="false" title="Lesson plans, related tools and the whole topic">${ICON.explore}<span><span class="mmtlLong">Explore </span><span class="mmtlM">more</span></span> &#9662;</button>
          <nav class="dropMenu mmtlMenu" id="toolsMenu" aria-label="Explore more">${M.explore}</nav>
        </div>
        <div class="mmtlWrap">
          <button class="btn mmtlBtn mmtlIco" id="besideBtn" type="button" aria-label="Calculator and grapher" aria-haspopup="true" aria-expanded="false" title="Calculator and grapher">${ICON.beside}</button>
          <nav class="dropMenu mmtlMenu mmtlSmall" id="besideMenu" aria-label="Open beside this tool">${head("Open beside this tool")}<button class="toolLink" type="button" data-beside="calculator">${CALC}<span class="mmtlT">Calculator</span></button><button class="toolLink" type="button" data-beside="grapher">${BESIDE}<span class="mmtlT">Grapher</span></button></nav>
        </div>
        ${TOOL_CSS}${toolJs(self)}${FIT_JS}${scripts}
        <!-- /mmt-links -->`;
}
function quizBlock(pageUrl){
  const menu = quizMenu(pageUrl);
  return `<!-- mmt-links:quiz --><button class="btn mmtlBtn" id="toolsBtn" data-menu="toolsMenu" type="button" aria-label="Explore more" aria-haspopup="true" aria-expanded="false"${menu ? "" : " hidden"}>${ICON.explore}<span>Explore<span class="mmtlLong"> more</span></span> &#9662;</button><nav class="dropMenu mmtlMenu" id="toolsMenu" data-mmtl aria-label="Explore more">${menu}</nav><style id="mmtlCss">.mmtlBtn{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.mmtlBtn svg{width:17px;height:17px;flex:0 0 auto}
${MENU_CSS}
${FIT_CSS}</style>${FIT_JS}<!-- /mmt-links:quiz -->`;
}
const GOES_CSS = `<style id="mmtlGoesCss">.mmtlGoes{margin:6px 0 0;font-size:.86rem;font-weight:700;color:#475569;line-height:1.7}.mmtlGoes span{font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;font-weight:900;color:#64748b;margin-right:5px}.mmtlGoes i{display:inline-block;width:16px}.mmtlGoes a{color:#1d4ed8;font-weight:800}@media print{.mmtlGoes{display:none}}</style>`;
function goesBlock(pageUrl){ const g = goesLine(pageUrl); return `<!-- mmt-links:goes -->${g ? GOES_CSS + g : ""}<!-- /mmt-links:goes -->`; }

/* ----------------------------------------------------------- the pages */
const SKIP = new Set(["node_modules", "Claude outputs", "_to_delete", "claude-project-export", "game-platforms", "assessment", "vibe-code"]);
function walk(dir, out){
  for(const e of fs.readdirSync(dir, { withFileTypes:true })){
    if(e.name.startsWith(".") || SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if(e.isDirectory()) walk(p, out); else if(e.name.endsWith(".html")) out.push(p);
  }
  return out;
}
const urlOfFile = f => "/" + path.relative(ROOT, f).split(path.sep).join("/").replace(/(^|\/)index\.html$/, "$1");
const RX = { tool:/<!-- mmt-links(:self)? -->[\s\S]*?<!-- \/mmt-links -->/, quiz:/<!-- mmt-links:quiz -->[\s\S]*?<!-- \/mmt-links:quiz -->/, goes:/<!-- mmt-links:goes -->[\s\S]*?<!-- \/mmt-links:goes -->/ };
const problems = [], changed = [];
function processFile(f){
  const s = fs.readFileSync(f, "utf8"); let n = s;
  const u = urlOfFile(f);
  const tm = n.match(RX.tool);
  if(tm && GONE[u]){ const t = toolOf(GONE[u]); if(t) n = n.replace(RX.tool, () => `<!-- mmt-links --><a class="btn" style="text-decoration:none" href="${GONE[u]}" title="${t.title}">Go to the newer tool</a><!-- /mmt-links -->`); else problems.push(`${u}: MMT_REPLACED names a page that is not a teaching tool in toolLinks.js: ${GONE[u]}`); }
  else if(tm){ const b = toolBlock(key(u), !!tm[1]); if(b) n = n.replace(RX.tool, () => b); else problems.push(`${u}: has <!-- mmt-links --> markers but no "Teacher tool" row in toolLinks.js`); }
  if(RX.quiz.test(n)) n = n.replace(RX.quiz, () => quizBlock(u));
  if(RX.goes.test(n)) n = n.replace(RX.goes, () => goesBlock(u));
  if(n !== s){ changed.push(path.relative(ROOT, f)); if(!DRY) fs.writeFileSync(f, n); }
}

/* -------------------------------------------------------------- --check */
function check(){
  const out = { errors:[], gaps:[], notes:[] };
  for(const k of famKeys){
    if(!exists(k)) out.errors.push(`family key has no page: ${k}`);
    if(!rowOf(k)) out.errors.push(`family key has no toolLinks row: ${k}`);
    for(const m of FAM[k]){ if(!exists(m)) out.errors.push(`family member missing: ${m} (in ${k})`); else if(!rowOf(m)) out.errors.push(`family member has no toolLinks row: ${m}`); }
  }
  for(const r of ROWS) if(!exists(r.url)) out.errors.push(`toolLinks row points at a missing page: ${r.url} (${r.oc})`);
  const inFam = new Set([...OWNER.keys(), ...famKeys.map(key)]);
  for(const k of Object.keys(REL)) for(const o of [...(REL[k].practise || []), ...(REL[k].also || [])]) inFam.add(key(o.href || o));
  const orphans = new Set();
  for(const r of ROWS){ const k = kindOf(r.url); if((k === "quiz" || k === "worksheet") && !isWhole(r.url) && !inFam.has(key(r.url)) && key(r.url).match(/^\/(online-quizzes|worksheet-creators)\/stage/)) orphans.add(pathOf(r.url)); }
  for(const o of orphans) out.notes.push(`quiz or worksheet that belongs to no tool family: ${o}`);
  for(const id of Object.keys(SERIES)) for(const u of SERIES[id].tools || []) if(!toolOf(u)) out.errors.push(`series "${id}" lists a page that is not a teaching tool in toolLinks: ${u}`);
  for(const [k, e] of Object.entries(REL)){
    if(!toolOf(k)) out.errors.push(`MMT_TOOL_RELATED key is not a teaching tool in toolLinks: ${k}`);
    for(const u of e.related || []) if(!toolOf(u)) out.errors.push(`related tool is not a teaching tool in toolLinks: ${u} (from ${k})`);
    if((e.related || []).length > 5) out.errors.push(`more than 5 related tools: ${k}`);
    for(const t of [...(e.teach || []), ...(e.practise || []), ...(e.also || [])]){ const h = typeof t === "string" ? t : t.href; if(!exists(h)) out.errors.push(`missing page in MMT_TOOL_RELATED[${k}]: ${h}`); }
  }
  for(const f of walk(ROOT, [])){
    const rel = path.relative(ROOT, f).split(path.sep).join("/"), u = urlOfFile(f);
    if(!/^(interactive-tools|online-quizzes|worksheet-creators)\//.test(rel)) continue;
    const s = fs.readFileSync(f, "utf8");
    if(rel.startsWith("interactive-tools/") && rel.endsWith("/index.html")){
      const T = toolOf(u);
      if(!T && !rowOf(u) && !GONE[u]) out.errors.push(`interactive tool with no toolLinks row: ${rel}`);
      if(T && !RX.tool.test(s)) out.errors.push(`tool page without <!-- mmt-links --> markers: ${rel}`);
      if(T){ const ms = membersOf(key(u)), ex = relEntry(key(u)).practise || [];
        const fin = k => (FINISHED[key(u)] || []).includes(k);
        if(!fin("quiz") && !ms.some(m => kindOf(m.url) === "quiz") && !ex.some(o => (o.kind || kindOf(o.href)) === "quiz")) out.gaps.push(`no student quiz: ${T.title}`);
        if(!fin("worksheet") && !ms.some(m => kindOf(m.url) === "worksheet") && !ex.some(o => (o.kind || kindOf(o.href)) === "worksheet")) out.gaps.push(`no worksheet creator: ${T.title}`); }
    }
    if(rel.startsWith("online-quizzes/") && /id="toolsMenu"/.test(s) && !RX.quiz.test(s)) out.notes.push(`quiz menu still hand-written: ${rel}`);
    for(const re of [RX.tool, RX.quiz, RX.goes]){ const m = s.match(re); if(!m) continue;
      for(const h of m[0].matchAll(/(?:href|data-task|data-plan)="([^"]+)"/g)){ const x = h[1].replace(/&amp;/g, "&"); if(!x.startsWith("#") && !isExt(x) && !x.startsWith("/resources/#") && !exists(x)) out.errors.push(`broken link in ${rel}: ${x}`); } }
  }
  return out;
}

/* ---------------------------------------------------------------- main */
const MAIN = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if(!MAIN){ /* imported (tests): do nothing */ }
else if(CHECK){
  const r = check();
  console.log(`[build-links --check] ${r.errors.length} problem${r.errors.length === 1 ? "" : "s"}, ${r.gaps.length} gaps, ${r.notes.length} notes`);
  r.errors.forEach(e => console.log("  PROBLEM " + e));
  if(args.includes("--gaps")) r.gaps.forEach(e => console.log("  gap " + e));
  if(args.includes("--notes")) r.notes.forEach(e => console.log("  note " + e));
  process.exitCode = r.errors.length ? 1 : 0;
} else {
  const files = ONE ? [path.resolve(ONE)] : walk(ROOT, []).filter(f => /^(interactive-tools|online-quizzes|worksheet-creators)\//.test(path.relative(ROOT, f).split(path.sep).join("/")));
  for(const f of files){ try { processFile(f); } catch(e){ problems.push(`${path.relative(ROOT, f)}: ${e.message}`); } }
  console.log(`[build-links] ${changed.length} page${changed.length === 1 ? "" : "s"} ${DRY ? "would change" : "updated"}`);
  if(DRY || args.includes("--list")) changed.forEach(c => console.log("  " + c));
  problems.forEach(p => console.log("  PROBLEM " + p));
  if(problems.length) process.exitCode = 1;
}
export { toolMenus, quizMenu, goesLine, check, relatedOf };
