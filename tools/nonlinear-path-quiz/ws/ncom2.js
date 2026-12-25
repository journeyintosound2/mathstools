  /* =====================================================================
     THE PAPER, NON-LINEAR PATH (tools/nonlinear-path-quiz/ws/ncom2.js):
     what Parabolas from Their Equations and Circles and Other Curves share:
     a grid with curves on it, points to write and a gap in an equation.
     The card and the answer key are the linear family's (tools/linear-quiz/
     ws/common.js), the tables and the boxes the Linear Path family's
     (tools/linear-path-quiz/ws/pcom.js), both above.
     ===================================================================== */
  const AXx = `${X_}\u2011axis`, AXy = `${Y_}\u2011axis`, rngI = (a, b) => { const L = []; for(let v = a; v <= b; v++) L.push(v); return L; }, GRN = PLN.green, PUR = "#6d28d9", ORA = "#c2410c", TEA = "#0f766e", INKg = "#475569";
  const cvG = (K, c, o) => Object.assign({ K, c:c || GRN, sw:2.8 }, o || {}), lnG = (L, c, o) => Object.assign({ K:LIN(L), c:c || PUR, sw:2.4 }, o || {});
  const Dp = (pts, names, c, r) => ({ dots:pts, names, c:c || GRN, r:r || 4.2 });
  /* a window grown to a tidy shape: never smaller than min, always with both axes on it */
  const winA = (pts, o) => winF(pts, Object.assign({ pad:1, min:[11, 10] }, o || {}));
  /* mm for each square, so that the grid is never more than w wide or h high */
  const mmFor = (win, w, h, top) => Math.min(top || 5.4, w / (win[1] - win[0]), h / (win[3] - win[2]));
  const ptW = p => PT0(p[0], p[1]), listP = P => P.map(ptW).join(", ").replace(/, ([^,]*, [^,]*)$/, " and $1");
  /* a label and a point to write, several times on one row */
  const PTR = (lab, P, key) => row(W_(lab), key ? gK(P.map(ptW).join(" and ")) : P.map(() => `<span class="nw">${PBL}</span>`).join(` <span class="wd">and</span> `));
  const SGN = v => v < 0 ? MINUS : "+", dash = "–";
