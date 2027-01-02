// Local first: every change is written to this phone before anything else, then sent to the server until it answers.
const R=globalThis.Rules,get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let auth=get('ri_key',null),base=null,busy=false,timer=0,wait=2000,problem='',cb=()=>{},cached=null;
const K=n=>'river_'+n;
const call=async(path,o={},ms=20000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch('/api/'+path,{...o,signal:c.signal,cache:'no-store',headers:{'Content-Type':'application/json',...(auth&&{'x-river-token':auth.token}),...o.headers}});return{status:r.status,body:await r.json().catch(()=>({}))}}finally{clearTimeout(t)}};
const outbox=()=>get(K('out'),[]);
const keepBase=()=>{try{put(K('base'),base)}catch{/* the copy is only for offline starts; the outbox is what matters */}};
const changed=()=>{cached=null;cb()};
export const signedIn=()=>!!auth?.token;
export const ready=()=>!!base;
export const onChange=f=>cb=f;
export function data(){return cached??=outbox().reduce((d,o)=>R.apply(d,o),base?.data||{pt2_hands:[],pt2_sessions:[],pt2_disc:[]})}
export function status(){const n=outbox().length;return{n,problem,busy}}
export function start(){if(!auth)return;base=get(K('base'),null);changed();navigator.storage?.persist?.();sync(true)}
export const hasPassword=async()=>(await call('river/status')).body.set;
export async function login(password,first){const r=await call(first?'river/setup':'river/login',{method:'POST',body:JSON.stringify({password})});if(r.status!=200)throw Error(r.body.error||'Could not sign in');auth={token:r.body.token};put('ri_key',auth);problem='';start()}
export function logout(){auth=null;base=null;localStorage.removeItem('ri_key');changed()}
export async function importPoker(username,password){let t;if(username){const r=await call('poker/login',{method:'POST',body:JSON.stringify({username,password})});if(r.status!=200)throw Error(r.body.error||'Could not sign in');t=r.body.token}else t=localStorage.getItem('poker_token');const r=await call('river/import',{method:'POST',body:'{}',headers:{Authorization:'Bearer '+t}});if(r.status!=200)throw Error(r.body.error||'Import failed');base=null;await sync(true);return r.body.sessions}
export async function download(name){const r=await fetch('/api/river/file/'+name,{headers:{'x-river-token':auth.token}});if(!r.ok)throw Error('Not saved on the server yet');return r.text()}
// what the server last said about its copy on GitHub: {at, waiting, busy, error, failedAt}
let bk=get(K('backup'),null),bkT=0;
const heard=b=>{if(!b)return;bk=b;try{put(K('backup'),b)}catch{}clearTimeout(bkT);if(b.busy)bkT=setTimeout(async()=>{try{const r=await call('river/backup');heard(r.status==200?r.body:{...b,busy:false})}catch{bk={...b,busy:false}}cb()},2500)};
export const backupState=()=>bk;
export async function backup(){bk={...bk,busy:true};cb();try{const r=(await call('river/backup',{method:'POST',body:'{}'},90000));heard(r.body.backup);return r.body}finally{if(bk.busy)bk={...bk,busy:false};cb()}}
export function commit(...ops){const o=outbox();for(const[t,p]of ops)o.push({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),t,p});put(K('out'),o);changed();sync()}
export const draft={get:()=>get(K('draft'),null),set:v=>{try{v?put(K('draft'),v):localStorage.removeItem(K('draft'))}catch{}}};
export async function sync(fresh){if(busy||!auth)return;busy=true;clearTimeout(timer);const who=auth;let again=false;
try{const send=outbox().slice(0,50);let reload=fresh||!base;
if(send.length){const r=await call('river/ops',{method:'POST',body:JSON.stringify({ops:send})});if(who!=auth)return;if(r.status!=200||!r.body.ok)throw r.status;heard(r.body.backup);
if(base&&r.body.base===base.rev&&r.body.rev>base.rev){base={data:send.reduce((d,o)=>R.apply(d,o),base.data),rev:r.body.rev};keepBase()}else reload=true;
if(reload){const s=await call('river/state');if(who!=auth)return;if(s.status!=200)throw s.status;heard(s.body.backup);base={data:s.body.data,rev:s.body.rev};keepBase()}
const done=new Set(send.map(o=>o.id));put(K('out'),outbox().filter(o=>!done.has(o.id)))}
else if(reload){const s=await call('river/state');if(who!=auth)return;if(s.status!=200)throw s.status;heard(s.body.backup);base={data:s.body.data,rev:s.body.rev};keepBase()}
problem='';wait=2000;again=outbox().length>0}
catch(e){problem=e===401?'signin':e===400?'refused':'offline';if(e!==401){timer=setTimeout(()=>sync(!base),wait);wait=Math.min(60000,wait*1.7)}}
finally{busy=false;changed()}
if(again)sync()}
addEventListener('online',()=>sync());document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync(true)});
