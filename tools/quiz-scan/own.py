# types the answer the quiz itself shows (turned back into typing) into its own marker: every one must be accepted
from base import *
N=int(sys.argv[1]); pat=sys.argv[2] if len(sys.argv)>2 else ''
JS=r"""([N])=>{const out=[];const C=MMTQ.core;let n=0,skip={};
 const type=h=>{const d=document.createElement('div');d.innerHTML=String(h);
  const w=e=>{if(e.nodeType===3)return e.nodeValue;if(e.nodeType!==1)return '';const c=e.classList||{contains:()=>0};
   const k=()=>[...e.childNodes].map(w).join('');
   if(e.tagName==='SUP'){return c.contains('rti')?'':'^('+k()+')'}
   if(c.contains('rt'))return 'sqrt('+[...e.childNodes].filter(x=>!(x.classList&&(x.classList.contains('rti')))&&x.nodeName!=='svg').map(w).join('')+')';
   if(e.querySelector&&e.querySelector(':scope>.frn,:scope>.frd')){const a=[...e.children].find(x=>x.classList.contains('frn')),b=[...e.children].find(x=>x.classList.contains('frd'));const A=w(a),B=w(b),S=x=>/^[\d.]+$|^[a-z]$/i.test(x)?x:'('+x+')';const t=S(A)+'/'+S(B);const nx=e.nextSibling,pv=e.previousSibling;return (nx&&/\S/.test(nx.textContent)||pv&&/[\d)a-z]\s*$/i.test(pv.textContent))?' '+t+' ':t}
   if(e.nodeName==='svg')return '';return k()};return w(d).replace(/\u00a0/g,' ').trim()};
 const canon=q=>q.mode==='mc'?q.correct:q.mode==='expr'?q.expr:q.mode==='eqn'?q.eqn:q.mode==='set'?q.values.join(', '):null;
 const one=(q,t,shown)=>{const r=C.check(q,t);return r.ok?'':(r.nudge?'NUDGE '+r.nudge:'WRONG')+' | typed "'+t+'"'};
 for(const t of MMTQ._bank().types)for(let i=0;i<N;i++){let q;try{q=MMTQ._polish(Object.assign(t.gen(),{type:t.id,label:t.label}))}catch(e){out.push([t.id,'gen '+e.message]);continue}
  const qs=q.mode==='multi'?q.fields.map(f=>f.q):[q];
  for(const f of qs){if(['mc','tf','plot','order','nline'].includes(f.mode))continue;n++;
   const c=canon(f);if(c!=null){const r=one(f,c);if(r)out.push([t.id,'own '+r,q.prompt])}
   let s=f.answerHTML!=null?type(f.answerHTML):null;
   if(s==null&&window.__VAR&&f.mode==='num'&&f.value!=null){const U=f.unit?type(f.unit):'',b=String(+(+f.value).toFixed(f.dp!=null?f.dp:6));const add=(x,n)=>{const r=C.check(f,x);if(!r.ok&&!r.nudge)out.push([t.id,'VAR '+n+' [num] typed "'+x+'" value '+f.value+' dp '+f.dp+(U?' unit '+U:''),q.prompt])};add(' '+b+' ','spaces');add('+'+b,'plus in front');add(b+'.','full stop');if(U){add(b+' '+U,'unit');add(b+U,'unit no space')}add(b.replace(/-/g,'–'),'long dash');add('x = '+b,'x =');add('$'+b,'dollar');add(b.replace(/(\d)(?=(\d{3})+$)/g,'$1,'),'comma');add(b.replace(/(\d)(?=(\d{3})+$)/g,'$1 '),'gap');add((+b).toFixed((b.split('.')[1]||'').length+1),'extra zero');if(/^-?\d+\.\d+$/.test(b)&&f.dp==null){const k=Math.pow(10,b.split('.')[1].length);add(Math.round(+b*k)+'/'+k,'as a fraction')}}if(s==null){skip[f.mode]=(skip[f.mode]||0)+1;if(f.mode==='num'&&f.value!=null){const r=one(f,String(f.value));if(r)out.push([t.id,'value '+r,q.prompt])}continue}
   const V=[s];const U=f.unit?type(f.unit):'';const plain=/^-?[\d.]+$/;
   if(window.__VAR){const b=canon(f)!=null&&f.mode!=='mc'?String(canon(f)):s;const add=(x,n)=>{const r=C.check(f,x);if(!r.ok&&!r.nudge)out.push([t.id,'VAR '+n+' ['+f.mode+'] typed "'+x+'" want "'+s+'"'+(U?' unit '+U:''),q.prompt])};
    add(' '+b+' ','spaces');add(b.toUpperCase()===b?b:b.toUpperCase(),'CAPITALS');add(b.replace(/\*/g,'×').replace(/ /g,''),'no spaces');add(b.replace(/×|\*/g,'x'),'x for times');add('+'+b,'plus in front');add(b+'.','full stop');if(U){add(b+' '+U,'unit');add(b+U,'unit no space')}add(b.replace(/-|−/g,'–'),'long dash');add('x = '+b,'x =');}
   const r=one(f,s);if(r)out.push([t.id,'shown ['+f.mode+(f.form?' '+f.form:'')+'] '+r,q.prompt])}}
 return [n,skip,out]}"""
VAR=len(sys.argv)>3; tot=0; sk=collections=None
import collections; sk=collections.Counter(); seen=collections.Counter()
with sync_playwright() as pw:
    b,c=ctx(pw)
    for f in Q:
        if pat and not re.search(pat,f): continue
        pg=c.new_page()
        try: open_(pg,f); VAR and pg.evaluate('window.__VAR=1'); n,s,o=pg.evaluate(JS,[N])
        except Exception as e: print('ERR',f,str(e)[:200]); pg.close(); continue
        tot+=n; sk.update(s)
        for r in o:
            k=(f,r[0],re.sub('typed.*','',r[1].split(' | ')[0])); seen[k]+=1
            if seen[k]<=2: print(f.replace('online-quizzes/',''),'·',r[0],'·',r[1][:230],'·',re.sub('<[^>]+>','',str(r[2] if len(r)>2 else ''))[:110])
        pg.close()
    b.close()
print('answers typed',tot,dict(sk)); print(len(seen),'kinds'); VAR or [print(v,k) for k,v in seen.most_common(60)]
