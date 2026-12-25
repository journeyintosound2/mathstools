/* MMT LEGACY QUIZ SKIN (2026-11-06)
 * Gives the five older whole-topic quizzes (Integers, FDP, Algebraic Techniques,
 * Equations, Angle Relationships) the same look as the shared topic-quiz engine:
 * the dark MMT top bar with the quiz title, the account / level chips and the
 * language picker moved up into it, a slim question row, and the early-submit
 * button beside Skip. Styling is in legacy-skin.css.
 *
 * It only MOVES the quiz's own elements (ids unchanged, nothing re-created), so
 * every handler, the teacher builder and the portal's hidden-frame builder keep
 * working. Load with:
 *   <script src="/online-quizzes/stage-4/topic-quiz/legacy-skin.js?v=…" data-title="Equations — Whole-topic Quiz" defer></script>
 */
(function () {
  "use strict";
  var me = document.currentScript;
  var TITLE = (me && me.getAttribute("data-title")) || document.title || "Whole-topic Quiz";
  var p = new URLSearchParams(location.search);
  var TASK = p.get("assignment") === "1" || p.has("types");

  function $(s, r) { return (r || document).querySelector(s); }

  function build() {
    if (document.querySelector(".mmtTopbar.legacy")) return;
    document.documentElement.classList.add("mmt-skin");

    // --- top bar ---
    var bar = document.createElement("header");
    bar.className = "mmtTopbar legacy";
    bar.innerHTML =
      '<a class="mmtBrand" href="https://www.millsmathstools.au" aria-label="Back to Mills Maths Tools">' +
      '<span class="mmtBrandLogo" aria-hidden="true">MMT</span>' +
      '<span class="mmtBrandText"><strong>MMT</strong><span>Mills Maths Tools</span></span></a>' +
      '<div class="mmtTopTitle"></div><div class="topActions"></div>';
    bar.querySelector(".mmtTopTitle").textContent = TITLE;
    if (TASK) { var a = bar.querySelector(".mmtBrand"); a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    document.body.insertBefore(bar, document.body.firstChild);
    var acts = bar.querySelector(".topActions");

    // Thin progress strip under the bar (the quiz's own .bar, so #barFill keeps updating).
    var progBar = $(".progressRow .bar");
    if (progBar) { var strip = document.createElement("div"); strip.className = "mmtStrip"; strip.appendChild(progBar); bar.after(strip); }

    // Language picker, achievements, account chips and the level chip move up into the bar.
    var top = $(".topRow");
    if (top) {
      var lang = top.querySelector(".languageSelectCard");
      ["#achievementsBtn", "#accessChip", "#studentChip", "#changeCodeBtn"].forEach(function (s) { var e = top.querySelector(s); if (e) acts.appendChild(e); });
      if (lang) acts.insertBefore(lang, acts.firstChild);
      var lvl = top.querySelector("#levelChipText");
      lvl = lvl && lvl.closest(".chip");
      if (lvl) { lvl.classList.add("mmtLevelChip"); acts.appendChild(lvl); }
    }

    // Question row: "Question 1/15" on the left, the quiz's remaining controls on the right.
    var row = $(".progressRow");
    if (row && top) { row.appendChild(top); top.classList.add("mmtTools"); }

    // Early submit sits with Skip, as in the newer quizzes.
    var slot = $("#mmtSubmitSlot"), skip = $("#skipBtn");
    if (slot && skip && skip.parentElement) { skip.parentElement.classList.add("mmtNav"); skip.parentElement.insertBefore(slot, skip); }
  }

  /* (2026-12-01) The card is the page, as in the newer quizzes: the question card reaches the
     bottom of the window, the question sits in its middle and the buttons along its foot (CSS),
     so nothing moves from question to question. A diagram that would push the question past the
     bottom of the screen is drawn a little smaller instead. */
  var fitRaf = 0;
  function fit() {
    var st = $(".stage"); if (!st) return;
    var svg = st.querySelector(".diagramCard svg"), dc = st.querySelector(".diagramCard");
    if (svg) svg.style.maxHeight = "";
    if (dc) dc.style.minHeight = "";
    if (innerWidth <= 900 || !st.offsetParent) { st.style.minHeight = ""; return; }
    var top = st.getBoundingClientRect().top + scrollY;
    var avail = Math.max(360, innerHeight - top - 18);
    st.style.minHeight = avail + "px";
    var over = st.scrollHeight - avail;
    if (svg && over > 2) {
      var h = svg.getBoundingClientRect().height, dh = dc ? dc.getBoundingClientRect().height : 0;
      if (dc) dc.style.minHeight = "0";
      var slack = dc ? Math.max(0, dh - dc.getBoundingClientRect().height) : 0;
      if (h && over - slack > 2) svg.style.maxHeight = Math.max(210, Math.floor(h - (over - slack) - 4)) + "px";
    }
  }
  /* A typed hyphen in front of a number is shown as a real minus sign (display only: "-7 × -5" → "−7 × −5"). */
  function tidy() {
    var box = $("#qBox") || $(".promptCard"); if (!box) return;
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (/-\d/.test(n.nodeValue) && !n.parentNode.closest("input, textarea, svg, script, style")) { var t = n.nodeValue.replace(/(^|[\s(×÷+=:,\[])-(?=\d)/g, "$1\u2212"); if (t !== n.nodeValue) n.nodeValue = t; } }
  }
  function later() { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(function () { tidy(); fit(); }); }
  function watch() {
    var area = $(".qArea") || $(".stage"); if (!area) return;
    new MutationObserver(later).observe(area, { childList: true, subtree: true, characterData: true });
    /* a new question starts at its top: on a tablet or phone the page stayed scrolled to the last one's
       buttons, so the new question's words and picture were off the screen */
    var qc = $("#qCounter"), stage = $(".stage"), was = qc ? qc.textContent : "";
    if (qc && stage) new MutationObserver(function () {
      if (qc.textContent === was) return; was = qc.textContent;
      var bar = $(".mmtTopbar"), h = bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0, t = stage.getBoundingClientRect().top;
      if (t < h) scrollTo(0, Math.max(0, scrollY + t - h - 10));
    }).observe(qc, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", later);
    later();
  }

  function boot() { build(); watch(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
