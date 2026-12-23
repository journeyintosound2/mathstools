/* ===========================================================================
   beside.js: the calculator and the grapher, open in a small window beside any tool.
   Loaded by every teaching tool (tools/build-links.mjs writes the button and this script's ?v=).
     MMTBeside.open("grapher" | "calculator", rows)
        rows, for the grapher: ["y = 2x + 1", "A(1, 2)", …] or [["e", text, colour 0–5, 0, options], …]
        window: { x, y centre, a, b half the width and height, q 1 = same scale both ways }
     MMTBeside.link(rows, window)   the address of the grapher with those rows in it
   The window can be dragged by its bar, resized from its two lower corners, and closed. Where it was is remembered.
   =========================================================================== */
(function(){
  "use strict"; if(window.MMTBeside) return;
  var ROOT = (function(){ var s = document.currentScript; return s && s.src ? new URL("../", s.src.split("?")[0]).href : "/"; })(), APPS = { grapher:{ t:"Grapher", u:"grapher/", w:460, h:680, mw:340, mh:360 }, calculator:{ t:"Calculator", u:"calculator/", w:390, h:640, mw:320, mh:420 } }, WIN = {}, KEY = "mmt.beside.v1";
  function mem(){ try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch(e){ return {}; } }
  function link(rows, win){ var m = { v:1, r:(rows || []).map(function(r, i){ return typeof r === "string" ? ["e", r, i % 5, 0] : r; }) }; if(win) m.w = [win.x || 0, win.y || 0, win.a || 10, win.b || win.a || 10, win.q === 0 ? 0 : 1]; return ROOT + "grapher/" + "#g=" + code(m); }
  function code(m){ return btoa(unescape(encodeURIComponent(JSON.stringify(m)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function css(){ if(document.getElementById("mmtBesideCss")) return; var s = document.createElement("style"); s.id = "mmtBesideCss"; s.textContent =
    ".mmtBes{position:fixed;display:flex;flex-direction:column;background:#fff;border:1px solid #cbd5e1;border-radius:18px;box-shadow:0 26px 70px rgba(2,6,23,.38);overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}" +
    ".mmtBes .bh{flex:0 0 42px;display:flex;align-items:center;gap:6px;padding:0 6px 0 15px;background:linear-gradient(135deg,#0f172a,#123b7a 55%,#2563eb);color:#fff;font-weight:900;font-size:.95rem;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.mmtBes.mv .bh{cursor:grabbing}.mmtBes .bh span{flex:1 1 auto}" +
    ".mmtBes .bh button{appearance:none;border:0;background:rgba(255,255,255,.14);color:#fff;width:34px;height:32px;border-radius:10px;display:grid;place-items:center;cursor:pointer;padding:0}.mmtBes .bh button:hover{background:rgba(255,255,255,.3)}.mmtBes .bh button:focus-visible{outline:3px solid #facc15}.mmtBes .bh svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}" +
    ".mmtBes iframe{flex:1 1 auto;width:100%;border:0;background:#fff;display:block;min-height:0}.mmtBes.mv iframe{pointer-events:none}.mmtBes .gr2{position:absolute;bottom:0;width:26px;height:26px;touch-action:none}.mmtBes .gr2.r{right:0;cursor:nwse-resize}.mmtBes .gr2.l{left:0;cursor:nesw-resize}.mmtBes .gr2::after{content:'';position:absolute;bottom:5px;width:9px;height:9px;border-bottom:2.5px solid #94a3b8}.mmtBes .gr2.r::after{right:5px;border-right:2.5px solid #94a3b8;border-bottom-right-radius:7px}.mmtBes .gr2.l::after{left:5px;border-left:2.5px solid #94a3b8;border-bottom-left-radius:7px}@media print{.mmtBes{display:none!important}}"; document.head.appendChild(s); }
  function top(){ var b = document.querySelector(".mmtTopbar,header"), r = b && b.getBoundingClientRect(); return r && r.top <= 4 && r.bottom > 0 && r.bottom < 160 ? Math.round(r.bottom) + 8 : 8; }
  function put(o){ var W = innerWidth, H = innerHeight, A = o.a; o.w = Math.max(Math.min(A.mw, W - 12), Math.min(o.w, W - 12)); o.h = Math.max(Math.min(A.mh, H - 12), Math.min(o.h, H - 12)); o.x = Math.max(6, Math.min(o.x, W - o.w - 6)); var t = top() - 2; o.h = Math.max(A.mh, Math.min(o.h, H - t - 6)); o.y = Math.max(t, Math.min(o.y, H - o.h - 6)); var s = o.el.style; s.left = o.x + "px"; s.top = o.y + "px"; s.width = o.w + "px"; s.height = o.h + "px"; }
  function keep(o){ var m = mem(); m[o.k] = { x:o.x, y:o.y, w:o.w, h:o.h, W:innerWidth }; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch(e){} }
  function place(o){ var m = mem()[o.k], W = innerWidth, H = innerHeight, t = top(), other = Object.keys(WIN).map(function(k){ return WIN[k]; }).filter(function(q){ return q !== o; })[0]; if(m && m.W === W){ o.x = m.x; o.y = m.y; o.w = m.w; o.h = m.h; } else if(W < 760 || W < H && W < 900){ o.w = W - 12; o.h = Math.round(H * .6); o.x = 6; o.y = H - o.h - 6; } else { o.w = o.a.w; o.h = Math.min(o.a.h, H - t - 10); o.x = W - o.w - 10; o.y = t; } if(other && Math.abs(other.x - o.x) < 60 && Math.abs(other.y - o.y) < 60 && other.x - o.w - 10 > 0) o.x = other.x - o.w - 10; put(o); }
  function drag(o, el, how){ el.addEventListener("pointerdown", function(e){ if(e.button > 0 || e.target.closest("button")) return; e.preventDefault(); front(o); var a = { x:e.clientX, y:e.clientY, l:o.x, t:o.y, w:o.w, h:o.h }; el.setPointerCapture(e.pointerId); o.el.classList.add("mv");
      function mv(v){ var dx = v.clientX - a.x, dy = v.clientY - a.y; if(how === "m"){ o.x = a.l + dx; o.y = a.t + dy; } else { o.h = Math.min(a.h + dy, innerHeight - a.t - 6); if(how === "r") o.w = Math.min(a.w + dx, innerWidth - a.l - 6); else { o.w = Math.max(o.a.mw, Math.min(a.w - dx, a.l + a.w - 6)); o.x = a.l + a.w - o.w; } } put(o); }
      function end(){ el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end); o.el.classList.remove("mv"); keep(o); }
      el.addEventListener("pointermove", mv); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); }); }
  /* just under the top bar, so its menus open over a window and a window can never slide under it */
  function front(o){ var b = document.querySelector(".mmtTopbar"), n = b ? parseInt(getComputedStyle(b).zIndex, 10) : 0; n = n > 5 ? n : 9000; Object.keys(WIN).forEach(function(k){ WIN[k].el.style.zIndex = n - (WIN[k] === o ? 1 : 2); }); }
  function close(k){ var o = WIN[k]; if(!o) return; delete WIN[k]; o.el.remove(); if(o.from && o.from.isConnected && o.from.focus) o.from.focus(); }
  function open(k, rows, win){
    var A = APPS[k]; if(!A) return; css(); var o = WIN[k], hash = k === "grapher" && rows ? link(rows, win).split("#")[1] : "", u = ROOT + A.u + "?embed=1" + (hash ? "#" + hash : "");
    if(o){ front(o); if(hash) o.fr.src = u; try { o.fr.focus(); } catch(e){} return; }
    var d = document.createElement("div"); d.className = "mmtBes"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", A.t);
    d.innerHTML = '<div class="bh"><span>' + A.t + '</span><button type="button" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><iframe title="' + A.t + '" allow="clipboard-write; fullscreen"></iframe><i class="gr2 l"></i><i class="gr2 r"></i>';
    o = WIN[k] = { k:k, a:A, el:d, fr:d.querySelector("iframe"), from:document.activeElement }; document.body.appendChild(d); place(o); front(o); o.fr.src = u; o.fr.addEventListener("load", function(){ try { o.fr.contentWindow.focus(); } catch(e){} });
    drag(o, d.querySelector(".bh"), "m"); drag(o, d.querySelector(".gr2.l"), "l"); drag(o, d.querySelector(".gr2.r"), "r"); d.querySelector("button").onclick = function(){ close(k); }; d.addEventListener("pointerdown", function(){ front(o); }, true);
    ["keydown", "keyup", "click"].forEach(function(t){ d.addEventListener(t, function(e){ if(t === "keydown" && e.key === "Escape") close(k); e.stopPropagation(); }); });
  }
  addEventListener("resize", function(){ Object.keys(WIN).forEach(function(k){ put(WIN[k]); }); });
  /* the button written by build-links. A tool with its own calculator beside the board keeps using it */
  function wire(){ var m = document.getElementById("besideMenu"); if(!m) return; m.addEventListener("click", function(e){ var b = e.target.closest("[data-beside]"); if(!b) return; var k = b.getAttribute("data-beside"), c = document.getElementById("calcBtn"), t = document.getElementById("besideBtn"); m.classList.remove("open"); if(t){ t.setAttribute("aria-expanded", "false"); t.focus(); } if(k === "calculator" && c && c.offsetParent && c.getAttribute("aria-pressed") !== "true"){ c.click(); return; } open(k); }); }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
  window.MMTBeside = { open:open, close:close, link:link };
})();
