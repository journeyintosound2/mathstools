# makes N questions of every type of every quiz, with what the source question had
from base import *
N=int(sys.argv[1]); pat=sys.argv[2] if len(sys.argv)>2 else ''
JS=r"""N=>{const H=h=>{const d=document.createElement('div');d.innerHTML=h==null?'':String(h);d.querySelectorAll('svg').forEach(s=>s.replaceWith(' ⟦svg⟧ '));d.querySelectorAll('table').forEach(s=>s.replaceWith(' ⟦table '+[...s.querySelectorAll('tr')].map(r=>[...r.children].map(c=>c.textContent.trim()||'▢').join(' | ')).join(' / ')+'⟧ '));d.querySelectorAll('.fr,.frac,[class*=frac],.afr').forEach(e=>{if(e.children.length===2)e.replaceWith('('+e.children[0].textContent+')/('+e.children[1].textContent+')')});d.querySelectorAll('sup').forEach(e=>e.replaceWith('^'+e.textContent));d.querySelectorAll('br,p,div,li').forEach(e=>e.append(' '));return d.textContent.replace(/[\u00a0\s]+/g,' ').trim()};
 const dg=d=>!d?null:d.html?'html':d.grid?'grid':d.list?'list'+d.list.length:(d.engine||'?')+(d.config&&(d.config.diagramType||d.config.type||d.config.kind)?':'+(d.config.diagramType||d.config.type||d.config.kind):'');
 const at=q=>{try{return q.answerHTML?H(q.answerHTML):q.mode==='mc'?H(q.options[q.correct]):q.mode==='tf'?String(q.truth):q.mode==='multi'?q.fields.map(f=>H(f.name)+'='+at(f.q)).join('; '):q.mode==='order'?q.correct.map(i=>H(q.items[i])).join(' , '):H(q.valueHTML||(q.pre||'')+(q.value??q.expr??q.eqn??(q.accept&&q.accept[0])??(q.values&&q.values.join(','))??(q.parts&&q.parts.join(':'))??(q.x!=null?'('+q.x+','+q.y+')':'')??'')+(q.unit?' '+q.unit:''))}catch(e){return 'ERR '+e.message}};
 const out={};for(const t of MMTQ._bank().types){const L=[];out[t.id]={label:t.label,levels:t.levels||[t.level],stmt:t.stmt,L};for(let i=0;i<N;i++){window.__SRC=null;let q;try{q=MMTQ._polish(t.gen())}catch(e){L.push({err:e.message});break}
  const s=window.__SRC,sub=s&&s.subparts||[];
  L.push({m:q.mode,p:H(q.prompt),raw:/<svg/.test(q.prompt||'')?1:0,a:at(q),o:(q.options||q.items||[]).map(H),oh:(q.options||[]).map(x=>/<svg|<img/.test(String(x))?1:0),c:q.correct,w:H(q.why),d:dg(q.diagram),cap:q.diagram&&q.diagram.caption||'',f:q.fields?q.fields.map(f=>H(f.name)+' ['+f.q.mode+(f.q.options?': '+f.q.options.map(H).join(' / '):'')+']'):null,k:Object.keys(q).join(' '),
   s:s?{p:H(s.prompt),d:dg(s.diagram),t:s.table?1:0,sub:sub.map(z=>({p:H(z.prompt),d:dg(z.diagram),t:z.table?1:0,a:H(z.answer)})),a:H(s.answer),ch:(s.choices||[]).filter(c=>c&&c.diagram).length}:null})}}
 return out}"""
res={}
if __name__=='__main__':
    with sync_playwright() as pw:
        b,c=ctx(pw)
        for f in Q:
            if pat and not re.search(pat,f): continue
            pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:160]) if m.type in('error','warning') and not re.search('ERR_|oudflare|Service Worker|quiz client unavail',m.text) else None)
            try: open_(pg,f); res[f]={'er':er,'T':pg.evaluate(JS,N)}
            except Exception as e: res[f]={'er':er+[str(e)[:300]],'T':{}}
            pg.close()
        b.close()
    json.dump(res,open(OUT+'/gen%s.json'%('' if not pat else '_part'),'w'),ensure_ascii=False)
    print(len(res),'quizzes',sum(len(v['T']) for v in res.values()),'types',sum(len(t['L']) for v in res.values() for t in v['T'].values()),'questions')
    for f,v in res.items():
        if v['er']: print(f,v['er'][:3])
        for t,x in v['T'].items():
            if any('err' in q for q in x['L']): print('GEN FAIL',f,t,x['L'][-1])
