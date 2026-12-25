// every point, line end and label of a number-plane picture must be inside its window
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../assessment/exam-builder/question-banks')+'/'; const out={}; let n=0, planes=0;
const dirs=[]; const walk=d=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{if(e.isDirectory())walk(d+'/'+e.name);else if(e.name==='index.js')dirs.push(d+'/'+e.name)}); walk(R);
const N=+process.argv[2]||60; const engines={};
const visit=(o,f)=>{if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(x=>visit(x,f));if(o.engine&&o.config)f(o.engine,o.config);Object.values(o).forEach(v=>visit(v,f))};
for(const d of dirs){let m;try{m=await import(d)}catch(e){console.log('ERR',d,e.message);continue}
 const gen=m.generateQuestions||m.default?.generateQuestions||Object.values(m).find(v=>typeof v==='function'&&/generate/i.test(v.name)); const gt=Object.values(m).find(v=>typeof v==='function'&&/QuestionTypes/.test(v.name)); const types=gt?gt():[];
 if(!gen||!types.length){console.log('?',d.replace(R,''),Object.keys(m).join(','));continue}
 for(const t of types){let qs=[];try{for(let i=0;i<N;i++){const r=gen({count:1,allowedTypes:[t.id],types:[t.id],difficulty:'mixed'});qs.push(...(Array.isArray(r)?r:r?.questions||[]))}}catch(e){out[t.id]=['gen '+e.message];continue}
  for(const q of qs){n++;visit(q,(en,c)=>{engines[en]=(engines[en]||0)+1;const cs=c.panels?c.panels:[c];for(const k of cs){const w=k.config||k;if(w.xMin==null||w.yMin==null)continue;planes++;const bad=[];
    const P=(x,y,s)=>{if(x<w.xMin-1e-9||x>w.xMax+1e-9||y<w.yMin-1e-9||y>w.yMax+1e-9)bad.push(`${s} (${x}, ${y}) outside ${w.xMin}..${w.xMax}, ${w.yMin}..${w.yMax}`)};
    (w.points||[]).forEach(p=>P(p.x,p.y,'point '+(p.label||'')));(w.segments||[]).forEach(s=>{const a=s.from||s.a||s.p||[s.x1,s.y1],b=s.to||s.b||s.q||[s.x2,s.y2];if(Array.isArray(a)&&a[0]!=null){P(a[0],a[1],'segment');P(b[0],b[1],'segment')}});
    if(!(w.xMin<=0&&w.xMax>=0))bad.push('no y-axis: '+w.xMin+'..'+w.xMax);
    if(bad.length){const id=d.replace(R,'').replace('/index.js','')+' '+t.id;(out[id]=out[id]||[]).push(bad[0])}}})}}}
console.log('questions',n,'planes',planes,JSON.stringify(engines)); for(const [k,v] of Object.entries(out))console.log(k,v.length,'|',v[0].slice(0,150));
