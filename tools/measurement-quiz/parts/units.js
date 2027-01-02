  const FAMILIES = {
    length:   { label:"Length",   units:[
      {sym:"km", name:"kilometres",  f:1000000},
      {sym:"m",  name:"metres",      f:1000},
      {sym:"cm", name:"centimetres", f:10},
      {sym:"mm", name:"millimetres", f:1}
    ]},
    mass:     { label:"Mass",     units:[
      {sym:"t",  name:"tonnes",      f:1000000000},
      {sym:"kg", name:"kilograms",   f:1000000},
      {sym:"g",  name:"grams",       f:1000},
      {sym:"mg", name:"milligrams",  f:1}
    ]},
    capacity: { label:"Capacity", units:[
      {sym:"ML", name:"megalitres",  f:1000000000},
      {sym:"kL", name:"kilolitres",  f:1000000},
      {sym:"L",  name:"litres",      f:1000},
      {sym:"mL", name:"millilitres", f:1}
    ]}
  };

  /* ============================================================
     NUMBER FORMATTING
     Values are exact: every ratio is a power of ten and every
     multiplier is a whole number of thousandths, so the products
     land exactly inside a double. round9 kills any display fuzz,
     and groups of three get a narrow no-break space (AU convention).
     ============================================================ */
  const NBSP = " ";
  // Round to ~12 significant figures, not 12 decimal places — the bottom line
  // reaches into the billions (mg, mL) where decimal-place rounding is useless.
  function round9(x){
    if(!isFinite(x) || x === 0) return x;
    const mag = Math.floor(Math.log10(Math.abs(x)));
    const p = Math.min(15, Math.max(0, 12 - mag));
    const f = Math.pow(10, p);
    return Math.round(x * f) / f;
  }
  // 8.2 × 1000000 is 8199999.999999999 in a double. Multipliers never carry
  // more than three decimal places, so scale to a whole number first and the
  // product lands exactly — every ratio is a power of ten, so it always does.
  function mulK(lam, k){ return (Math.round(lam * 1000) * k) / 1000; }
  function fmt(x){
    let v = round9(x);
    let s = Math.abs(v) < 1e15 ? String(v) : v.toFixed(3);
    if(s.indexOf("e") >= 0) s = v.toFixed(6).replace(/0+$/,"").replace(/\.$/,"");
    const parts = s.split(".");
    let ip = parts[0];
    if(ip.replace("-","").length >= 5) ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
    return parts.length > 1 ? ip + "." + parts[1] : ip;
  }
  function dp(x){
    const s = String(round9(x));
    const i = s.indexOf(".");
    return i < 0 ? 0 : s.length - i - 1;
  }

  function maxFor(lam){ return Math.max(1.35, lam * 1.28); }
  function tickStepFor(max){
    const n = Math.floor(max);
    if(n <= 14) return 1;
    return Math.ceil(n / 12);
  }

