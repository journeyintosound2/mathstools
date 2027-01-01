/* How the pieces are put into bigger parts. It was cut from the first Multiplying Fractions tool, which was rebuilt on 2 January 2027 (What Is a Part of a Part?); this is its code, kept here. */
  function blockSplit(v){
    let n=v.sd, x=1, y=1;
    for(let p=2;p*p<=n||p<=n;p++){
      if(n%p) continue;
      let e=0; while(n%p===0){ e++; n/=p; }
      let ea=0, t=v.acrD; while(t%p===0){ ea++; t/=p; }
      const xe=Math.min(e,ea);
      x*=Math.pow(p,xe); y*=Math.pow(p,e-xe);
      if(n===1) break;
    }
    if(v.acrD%x || v.dwnD%y || x*y!==v.sd) return null;   // never expected
    return {x:x, y:y, cols:v.acrD/x, rows:v.dwnD/y};
  }
  /* where piece k sits once the pieces have re-grouped */
  function targetCell(k,v,B){
    const bi=Math.floor(k/v.g), wi=k%v.g;
    const br=Math.floor(bi/B.x), bc=bi%B.x;
    const wr=Math.floor(wi/B.cols), wc=wi%B.cols;
    return { col:bc*B.cols+wc, row:br*B.rows+wr };
  }
  /* where piece k sits now — reading order inside the overlap */
  function sourceCell(k,v){
    return { col:k%v.acrN, row:Math.floor(k/v.acrN) };
  }

