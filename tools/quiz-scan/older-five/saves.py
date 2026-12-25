# signs in to each of the five older quizzes with a stand-in for the cloud, finishes a short task and looks at what is saved
import sys
from h5 import *
G={'firebase-app.js':'export const initializeApp=()=>({});export const getApps=()=>[];export const getApp=()=>({});',
'firebase-auth.js':'export const getAuth=()=>({});export const signInWithCustomToken=async()=>({});export const onAuthStateChanged=()=>{};export const signOut=async()=>{};export const signInAnonymously=async()=>{};',
'firebase-firestore.js':'export const getFirestore=()=>({});export const collection=(d,n)=>n;export const addDoc=async(c,r)=>{(window.__saved=window.__saved||[]).push([c,r]);if(window.__fail)throw new Error("offline");return{id:"1"}};export const serverTimestamp=()=>"now";export const doc=()=>({});export const getDoc=async()=>({exists:()=>false});export const getDocs=async()=>({docs:[]});export const query=()=>({});export const where=()=>({});export const setDoc=async()=>{};',
'firebase-functions.js':'export const getFunctions=()=>({});export const httpsCallable=()=>async()=>({data:{token:"t",profile:{studentCode:"TEST-1",name:"Test Student",className:"8MA1",teacherCode:"T1",teacherName:"Tess"}}});',
'firebase-analytics.js':'export const isSupported=async()=>false;export const getAnalytics=()=>({});'}
S={'int':('number','place,calc','basic',"currentScoreTotals"),'fdp':(None,'','basic',''),'alg':(None,'identify_part,sub_one','basic',''),'equ':(None,'one_add_sub,representing','basic',''),'ang':(None,'straight,right','basic','')}
LANG=sys.argv[1] if len(sys.argv)>1 else 'en'; FAIL=len(sys.argv)>2
with sync_playwright() as pw:
    b,c=ctx(pw)
    if FAIL: c.add_init_script('window.__fail=1')
    c.route(re.compile(r'gstatic\.com/firebasejs'),lambda r:r.fulfill(body=G.get(r.request.url.split('/')[-1],'export default {}'),content_type='application/javascript',headers={'access-control-allow-origin':'*'}))
    for k in ('int','fdp','alg','equ','ang'):
        ty=S[k][1]
        if k=='fdp': ty='simplifyEquivalent,roundDecimals'
        pg=open_(c,k,f'?assignment=1&level=basic&types={ty}&count=5&aid=task-9&id=task-9'+('&lang='+LANG if k in('int','fdp') else ''))
        inp=pg.locator('#studentCodeInput'); inp.fill('TEST-1'); inp.press('Enter'); 
        if k!='ang': pass
        pg.wait_for_timeout(500)
        if k=='ang' and pg.locator('#codeLoginBtn').is_visible(): pg.locator('#codeLoginBtn').click(); pg.wait_for_timeout(400)
        if k=='fdp' and pg.locator('#studentCodeInput').is_visible(): print('fdp still on sign-in',pg.locator('body').inner_text()[:200])
        if LANG!='en': pg.select_option('#languageSelect',LANG); pg.wait_for_timeout(100)
        pg.screenshot(path=f'/tmp/sv_{k}.png'); 0 and print(k,pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.id||b.textContent.trim()).slice(0,14)"))
        for i in range(25):
            if pg.locator('#skipBtn').is_visible(): pg.locator('#skipBtn').click()
            else: break
            pg.wait_for_timeout(40)
            n=pg.locator('#nextBtn') if pg.locator('#nextBtn').is_visible() else pg.locator('#submitBtn'); n.click(); pg.wait_for_timeout(60)
        pg.wait_for_timeout(500); sv=pg.evaluate('window.__saved||[]')
        print(k,'| saved',len(sv),'|',pg.errs); 
        print('   end',pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.closest('.overlay,.modal')).map(b=>b.id+':'+b.textContent.trim()).slice(0,14)"))
        for col,r in sv: print('   labels',[t.get('label') for t in (r.get('types') or [])],[v.get('label') for v in (r.get('breakdown') or {}).values()] if isinstance(r.get('breakdown'),dict) else r.get('breakdown'),r.get('level'),r.get('englishLevel'),str(r.get('certificateText'))[:90]); print('   ',col,{x:r.get(x) for x in('tool','level','score','total','assignmentId','studentCode','completion','masteryTopic')},'| typed answers in it:',any('nswer' in x for x in json.dumps(r).split('"')))
        if k=='alg':
            print('   ',pg.locator('#saveResultStatus').inner_text(),'|',[x for x in ('copyBtn','closeBtn','menuBtn','submitCompleteBtn','submitMenuBtn') if pg.locator('#'+x).is_visible()])
            pg.screenshot(path='/tmp/algsave.png')
        pg.screenshot(path=f'/tmp/svend_{k}.png'); print('   screen:',' / '.join(x for x in pg.locator('#resultOverlay,.modal.show,#finishModal').first.inner_text().split('\n') if re.search('ashboard|saved|Saving|again',x))[:300]); pg.close()
    b.close()
