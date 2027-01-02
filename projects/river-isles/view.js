// The 3D side: tonight's land, a finished land, or a whole month of lands.
import {T,setSeason,ell,em,rr,seed,U,glows,world3} from './lib.js';
import * as I from './isle.js';import * as L from './land.js';
import {ready} from './model.js';import {kind} from './hands.js';import {skyFor,MOODS} from './palette.js';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
// each new session takes the open place closest to the middle, always touching the others
export function slots(n){const used={'0,0':1},o=[[0,0]];while(o.length<n){let b,bs=1e9;for(const[a,c]of o)for(const[u,v]of N){const x=a+u,y=c+v;if(used[x+','+y])continue;const p=L.slot(x,y),w=Math.hypot(p[0],p[1]*1.25);if(w<bs-1e-6){bs=w;b=[x,y]}}used[b]=1;o.push(b)}return o}
export function makeView(box,{onSpot,onLand,onItem=()=>{},onOne=()=>{}}){
const V=world3(box,100,100,{ext:10,fov:40}),Z=new T.Group(),X=new T.Group(),W=new T.Group(),O=new T.Group();V.s.add(Z,X,W,O);const camp=L.spot({},-1);camp.userData.i=-1;Z.add(camp);
seed(21);const fly=Array.from({length:22},(_,i)=>[[rr(-8,8),rr(1.6,6),rr(-7,7)],rr(.25,.6),['#fff3c0','#ffd9ec','#d9e6ff'][i%3]]),flies=glows(fly);V.s.add(flies);
const tiles=L.CELLS.map(()=>null),sig=[];// Picture quality steps down by itself on a slow phone: fewer pixels first, then a smaller shadow map. Shadows are drawn again only when something moved.
const QUAL=[1.6,1.3,1.05,.85,.7];let qual=0,slow=0,drew=0,lastRaf=0,settle=performance.now()+2500;V.r.shadowMap.autoUpdate=false;const dpr=()=>V.r.setPixelRatio(Math.min(QUAL[qual],devicePixelRatio||1));
function pace(t){const d=t-lastRaf;lastRaf=t;if(!drew)return;drew=0;if(d>1000||queue.length){settle=t+600;return}if(t<settle||qual>3)return;slow=slow*.94+(d>25?.06:0);if(slow<.6)return;slow=0;settle=t+1500;qual++;if(qual==2){V.d.shadow.mapSize.setScalar(1024);V.d.shadow.map?.dispose();V.d.shadow.map=null}cam()}
const draw=moved=>{V.r.shadowMap.needsUpdate=!!moved;V.render();drew=1;need=false};
let mode='night',night=null,season=0,sky=-1,skyTo=0,step=()=>{},coins=null,fx=[],need=true,frameKey='',off={x:0,y:0},queue=[],dist=1,wkey='';
const drop=o=>{o.parent?.remove(o);o.traverse(m=>{if((m.isMesh||m.isPoints)&&!m.geometry.userData.shared)m.geometry.dispose();m.skeleton?.dispose()})};
let brd=null;const camB=()=>{const w=box.clientWidth||100,h=box.clientHeight||100,vw=1-off.x,vh=1-off.y,half=Math.tan(V.c.fov*Math.PI/360),n=Math.max(6.3/(half*(w*vw)/h),6.6/(half*vh)),k=.96;dpr();V.r.setSize(w,h,false);V.c.aspect=w/h;V.c.position.set(0,Math.sin(k)*n,.55+Math.cos(k)*n);V.c.lookAt(0,0,.55);V.c.setViewOffset(w,h,off.x*w/2,off.y*h/2,w,h);V.c.updateProjectionMatrix();U.uFog.value.set(n*1.6,n*7);need=true};
// the mini game borrows this scene: one 3D canvas for everything keeps the phone cool
function board(b,sky01){if(mode=='mini')return;mode='mini';brd=b;b.open();V.s.add(b.g);b.g.visible=true;Z.visible=X.visible=flies.visible=W.visible=O.visible=false;queue=[];[...W.children].forEach(drop);wkey='';Object.assign(V.d.shadow.camera,{left:-10,right:10,top:10,bottom:-10});V.d.shadow.camera.updateProjectionMatrix();V.time(sky01);cam()}
function cam(){if(mode=='mini')return camB();const w=box.clientWidth||100,h=box.clientHeight||100;dpr();V.r.setSize(w,h,false);V.c.aspect=w/h;look()}
// where he moved the view: x,z = the point in the middle, k = zoom, a = extra tilt. The turn is the land's own rotation.
const nav={x:0,z:0,k:1,a:0};let goal=null,navKey='',pose={d:20,tilt:.5};
const spin=()=>mode=='month'?W:mode=='one'?O:Z,kmax=()=>mode=='month'?Math.max(4,dist/2.5):mode=='one'?3:4,lim=(v,a,b)=>Math.min(b,Math.max(a,v));
const home=key=>{if(key===navKey)return;navKey=key;goal=null;Object.assign(nav,{x:0,z:0,k:1,a:0});spin().rotation.y=0};
function look(){const w=box.clientWidth||100,h=box.clientHeight||100,vw=1-off.x,vh=1-off.y,nt=mode=='night',one=mode=='one';// the land is centred in the part of the screen the panel leaves free
const a=(w*vw)/(h*vh),half=Math.tan(V.c.fov*Math.PI/360),R=one?1.75:nt?7.9:12+dist*1,far=Math.max(R/(half*a*(vh)),R*(one?1.45:.92)/half/vh)*(nt?.98:1),reach=one?0:nt?8:dist+6,l=Math.hypot(nav.x,nav.z);
nav.k=lim(nav.k,.75,kmax());if(l>reach){nav.x*=reach/l;nav.z*=reach/l}const base=one?.38:nt?.5:.82,tilt=lim(base+nav.a,one?.05:.2,1.4),d=far/nav.k,ty=one?1.35:nt?1.1:0;nav.a=tilt-base;pose={d,tilt};
V.c.position.set(nav.x,ty+Math.sin(tilt)*d-(nt?.5/nav.k:0),nav.z+Math.cos(tilt)*d);V.c.lookAt(nav.x,ty,nav.z);V.c.setViewOffset(w,h,off.x*w/2,off.y*h/2,w,h);V.c.updateProjectionMatrix();U.uFog.value.set(far*1.6,far*7);need_()}
const unit=()=>2*Math.tan(V.c.fov*Math.PI/360)*pose.d/(box.clientHeight||100);
const pan=(dx,dy)=>{const u=unit();nav.x-=dx*u;nav.z-=dy*u/Math.sin(pose.tilt)};
// zoom keeps the point under the fingers where it is
const zoomAt=(f,x,y)=>{const b=cv.getBoundingClientRect(),k0=nav.k,px=x-b.left-b.width*(1-off.x)/2,py=y-b.top-b.height*(1-off.y)/2;nav.k=lim(nav.k*f,.75,kmax());const g=1-k0/nav.k;pan(-px*g,-py*g)};
const turn=a=>{const o=spin(),c=Math.cos(a),n=Math.sin(a),{x,z}=nav;o.rotation.y+=a;nav.x=x*c+z*n;nav.z=z*c-x*n};
const need_=()=>{need=true};
function wx(m,r=7.2,n=.7){[...X.children].forEach(drop);step=()=>{};if(m&&m!='calm'){seed(5);const l=I.localWx(MOODS[m][1],r,n);X.add(l);step=l.userData.step}}
function show(hands,o={}){if(brd)brd.g.visible=false;if(mode!='night'){mode='night';Z.visible=X.visible=flies.visible=true;W.visible=O.visible=false;queue=[];[...W.children].forEach(drop);wkey='';Object.assign(V.d.shadow.camera,{left:-10,right:10,top:10,bottom:-10});V.d.shadow.camera.updateProjectionMatrix();cam();sky=-1;frameKey=''}
night=L.nightOf(hands);night.pnl=o.pnl||0;const s=o.season||0;night.cells.forEach((c,i)=>{const k=JSON.stringify([c.k,c.key,c.pot,c.seeds,c.sum,c.sad]);if(sig[i]==k)return;const fresh=sig[i]!==undefined&&c.k!='meadow';sig[i]=k;if(tiles[i]){fx=fx.filter(f=>f.o!=tiles[i]);drop(tiles[i])}const t=L.spot(c,i);if(s)setSeason(t,s);if(fresh&&!o.quick&&!calm)t.userData.pop=performance.now();tiles[i]=t;Z.add(t)});
const fk=[s,o.mood,o.pnl,s?hands.length:0,s?hands[0]?.id:0].join();home('n'+fk);if(fk!=frameKey){frameKey=fk;season=s;[camp,...tiles].forEach(t=>setSeason(t,s));if(coins){drop(coins);coins=null}wx(o.mood);if(s||o.mood){V.set(skyFor(s||2,o.mood||'calm'));sky=-1}if(s&&o.pnl){coins=L.pieces(night.cells,o.pnl);Z.add(coins)}}
if(!s&&!o.mood){skyTo=Math.min(1,hands.length/40);if(sky<0||o.quick)V.time(sky=skyTo)}cam();return night}
// lands appear one per frame so the page never freezes
function month(list,hold){const k=JSON.stringify(list.map(s=>[s.id,s.pnl,s.mood,s.hands.length]));if(mode=='month'&&k==wkey)return;if(brd)brd.g.visible=false;mode='month';wkey=k;Z.visible=X.visible=flies.visible=O.visible=false;W.visible=true;[...W.children].forEach(drop);const P=slots(Math.max(1,list.length)).map(p=>L.slot(...p)),mx=P.reduce((a,p)=>a+p[0],0)/P.length,mz=P.reduce((a,p)=>a+p[1],0)/P.length;dist=Math.max(...P.map(p=>Math.hypot(p[0]-mx,p[1]-mz)));const e=dist+9;Object.assign(V.d.shadow.camera,{left:-e,right:e,top:e,bottom:-e});V.d.shadow.camera.updateProjectionMatrix();V.set(skyFor(2,'calm'));home('m'+k);cam();
queue=list.map((s,i)=>()=>{const g=L.land(s.hands,{season:Rules.seasonOf(s.pnl),pnl:s.pnl,lite:1});g.position.set(P[i][0]-mx,0,P[i][1]-mz);g.userData.sid=s.id;W.add(g);if(s.mood&&!['calm','tired'].includes(s.mood)){seed(i+9);const w=I.localWx(MOODS[s.mood][1],5,.3);w.position.copy(g.position);w.userData.step(4.1);W.add(w)}if(!calm)g.userData.pop=performance.now()})}
// one spirit alone on its spot, for the hand chart
let oneSig='';function one(key,sad){if(mode!='one'){mode='one';if(brd)brd.g.visible=false;Z.visible=X.visible=flies.visible=W.visible=false;O.visible=true;queue=[];[...W.children].forEach(drop);wkey='';Object.assign(V.d.shadow.camera,{left:-4,right:4,top:4,bottom:-4});V.d.shadow.camera.updateProjectionMatrix();V.time(.2);home('one');cam()}
const k=key+(sad?'-':'+');if(k==oneSig)return;oneSig=k;const old=O.children[0];if(old){fx=fx.filter(f=>f.o!=old);drop(old)}const t=L.spot({k:'grown',key,sad},0);t.position.set(0,0,0);O.add(t);O.rotation.y=0;if(!calm)t.userData.pop=performance.now();need_()}
// ---- touch: every awake spirit reacts, the strongest hands in three ways
const ray=new T.Raycaster(),SAY={strong:[['bow','bows to you'],['bloom','bursts into bloom'],['leap','leaps with joy']],myth:[['magic','works its magic'],['leap','leaps into the air']],mid:[['hop','gives a little hop'],['sway','sways happily'],['bloom','puffs itself up']],deco:[['sway','sways gently'],['hop','gives a tiny jump']]};
function touch(e){const b=V.r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),V.c);
if(mode=='one'){const o=O.children[0];if(o&&ray.intersectObject(o,true).some(h=>h.object.isMesh))onOne(answer(o,{key:o.userData.key,sad:o.userData.sad}));return}
if(mode=='month'){const h=ray.intersectObjects(W.children,true).find(h=>h.object.isMesh);let o=h?.object;while(o&&!o.userData.sid)o=o.parent;if(o)onLand(o.userData.sid);return}
const hit=L=>ray.intersectObjects(L.filter(Boolean),true).find(h=>h.object.isMesh),h=hit([Z]);
if(h){if(coins&&h.object.parent==coins){puff(h.point,season<3?['#ffcf4a','#fff3bd']:['#c9bfe6','#a8cf8e'],14);return onItem(night.pnl>0?'coin':'grave')}
let o=h.object;while(o&&o!=Z&&o.userData.i===undefined)o=o.parent;if(!o||o==Z)return;const i=o.userData.i;
if(i<0)return onItem('middle');
return onSpot(i,night.cells[i])}
if(hit([X])){puff(ray.ray.at(pose.d*.8,new T.Vector3()),['#fff8ea','#a9c8f4'],16);return onItem('sky')}
const w=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),.3),new T.Vector3());if(w&&w.length()<60){for(const j of[0,1]){const m=new T.Mesh(new T.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.7,depthWrite:false}));m.position.copy(w);m.position.y+=.02;m.scale.setScalar(.01);V.s.add(m);fx.push({k:'ring',v:m,o:m,burst:[],t:performance.now()+j*220,y:m.position.y,r:0,tmp:1})}onItem('sea')}}
// a small burst of colour at a point
function sparks(o,C,n,up=0){const b=[];for(let j=0;j<n;j++){const p=ell(em(C[j%C.length],.5),[0,o.userData.ht+1.2,0],1);p.scale.setScalar(.001);p.userData.s=rr(.05,.12);p.castShadow=false;p.userData.v=[rr(-1.5,1.5),rr(.8,2.9)+up,rr(-1.5,1.5)];o.add(p);b.push(p)}return b}
function puff(pt,C,n){const g=new T.Group();g.position.copy(pt);g.userData.ht=-1.2;V.s.add(g);fx.push({k:'puff',v:g,o:g,burst:sparks(g,C,n),t:performance.now(),y:pt.y,r:0,tmp:1})}
// open ground and planted seeds answer with a few sparks; the land itself never moves
function stir(i){const o=tiles[i];if(!o)return;const seeds=night.cells[i].k=='seeds';play(o,'still',sparks(o,seeds?['#ffcf4a','#fff3bd']:['#ff9db4','#fff8ea','#c9a4f0'],10),o)}
function react(i){const o=tiles[i],s=night.cells[i];return o&&(s.k=='played'||s.k=='grown')?answer(o,s):''}
function answer(o,s){const k0=s.key?kind(s.key):'deco';if(s.sad){play(o,'sad',[]);return'It hangs its head. A decision to learn from.'}const n=o.userData.n=(o.userData.n??-1)+1,A=SAY[k0],[k,t]=A[n%A.length];play(o,k,k=='magic'||(k0=='strong'&&k=='bloom')?sparks(o,k0=='myth'?['#ffe08a']:['#ff9dba','#fff8ea','#ffd0dd'],20,.2):[]);return'It '+t+'.'}
function play(o,k,burst,v=o.userData.sp){fx=fx.filter(f=>{if(f.v==v){end(f);return false}return true});fx.push({v,o,burst,k,t:performance.now(),y:v.position.y,r:v.rotation.y})}
const heads=(o,f)=>(o.userData.heads||[]).forEach(q=>f(q,q.userData.rx||0));
function end(f){if(f.tmp){f.o.removeFromParent();f.o.geometry?.dispose();f.burst.forEach(p=>p.geometry.dispose());return}heads(f.o,(q,r)=>q.rotation.x=r);f.v.position.y=f.y;f.v.rotation.set(0,f.r,0);f.v.scale.setScalar(1);f.burst.forEach(p=>{f.o.remove(p);p.geometry.dispose()})}
let down=null;const cv=V.r.domElement;cv.style.touchAction='none';const cellAt=e=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),V.c);return brd.cell(ray.ray)};// one finger moves the view, two fingers zoom, turn and tilt, a short touch taps
const pts=new Map();let tapOk=false,two=null;const pair=()=>{const[a,b]=[...pts.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,r:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2,ya:a.y,yb:b.y}};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}if(mode=='mini'){down=1;return brd.down(cellAt(e))}if(pts.size>1)return;goal=null;pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});tapOk=pts.size==1;if(pts.size==2){two=pair();two.y1=two.ya;two.y2=two.yb;two.a0=nav.a}};
cv.onpointermove=e=>{if(mode=='mini'){if(down)brd.move(cellAt(e));return}const q=pts.get(e.pointerId);if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;
if(tapOk&&Math.hypot(e.clientX-q.x0,e.clientY-q.y0)<10)return;tapOk=false;q.x=e.clientX;q.y=e.clientY;
if(pts.size==1){if(mode=='one'||e.shiftKey||e.buttons==2){turn(dx*.006);nav.a+=dy*.004}else pan(dx,dy)}
else{const n=pair(),u=n.ya-two.y1,v=n.yb-two.y2;let t=n.r-two.r;t=Math.atan2(Math.sin(t),Math.cos(t));zoomAt(n.d/two.d,n.x,n.y);turn(-t);nav.a=two.a0+(u*v>0?Math.sign(u)*Math.min(Math.abs(u),Math.abs(v))*.005:0);pan(n.x-two.x,0);Object.assign(two,n)}look()};
cv.onpointerup=e=>{if(mode=='mini'){if(down)brd.up(cellAt(e));down=null;pts.clear();return}const was=pts.delete(e.pointerId);if(was&&tapOk&&!pts.size)touch(e);two=null};
cv.onpointercancel=e=>{down=null;tapOk=false;two=null;pts.delete(e.pointerId);brd?.cancel()};cv.oncontextmenu=e=>e.preventDefault();
cv.addEventListener('wheel',e=>{if(mode=='mini')return;e.preventDefault();goal=null;zoomAt(Math.exp(-lim(e.deltaY,-120,120)*.002),e.clientX,e.clientY);look()},{passive:false});
// the + and - buttons, and 0 to see the whole land again
function zoom(v){if(v){goal={...nav,k:lim((goal?.k??nav.k)*1.5**v,.75,kmax()),r:goal?.r??spin().rotation.y}}else{const r=spin().rotation;r.y=Math.atan2(Math.sin(r.y),Math.cos(r.y));goal={x:0,z:0,k:1,a:0,r:0}}if(calm)glide(1)}
// the round arrows, for a mouse: an eighth of a turn around the middle of the view
function spinBy(v){const g=goal??{...nav,r:spin().rotation.y},a=v*Math.PI/4,c=Math.cos(a),n=Math.sin(a);goal={...g,x:g.x*c+g.z*n,z:g.z*c-g.x*n,r:g.r+a};if(calm)glide(1)}
function glide(f){const o=spin();let m=0;for(const k of['x','z','k','a']){m=Math.max(m,Math.abs(goal[k]-nav[k]));nav[k]+=(goal[k]-nav[k])*f}m=Math.max(m,Math.abs(goal.r-o.rotation.y));o.rotation.y+=(goal.r-o.rotation.y)*f;if(m<.002||f==1)goal=null;look()}
let raf=0,on=true,last=0,skip=0;function frame(t){raf=requestAnimationFrame(frame);pace(t);const dt=Math.min(60,t-last);if(dt<30&&!down&&!pts.size&&!goal&&!fx.length&&!queue.length&&!(mode=='mini'&&brd.busy))return;last=t;// about 30 frames a second at rest, to spare the battery
if(mode=='mini'){U.uTime.value=calm?0:t/1000;brd.tick(t);draw(true);return}
if(queue.length){queue.shift()();need_()}
if(goal)glide(1-Math.exp(-dt/110));
const pop=q=>{const u=Math.min(1,(t-q.userData.pop)/520);q.scale.setScalar(Math.max(.01,1+2.7*(u-1)**3+1.7*(u-1)**2));if(u==1)q.userData.pop=0;need_()};
const live=mode=='month'?W.children:mode=='one'?O.children:tiles;for(const q of live)if(q?.userData.pop)pop(q);
if(mode=='month'){if(need&&!calm)U.uTime.value=t/1000;if(need||(skip=(skip+1)%4)==0){U.uTime.value=calm?0:t/1000;draw(need)}return}
fx=fx.filter(f=>{const u=Math.max(0,(t-f.t)/1300);if(u>=1){end(f);return false}if(f.k=='ring'){f.v.scale.setScalar(.01+u*1.7);f.v.material.opacity=.7*(1-u);return true}const s=Math.sin(u*Math.PI);if(f.k=='bow'){heads(f.o,q=>q.rotation.x=s*.85);f.v.rotation.x=s*(f.o.userData.heads?.12:.4)}if(f.k=='sad'){f.v.rotation.z=Math.sin(u*12.6)*.06*(1-u);f.v.scale.y=1-s*.12}if(f.k=='sway')f.v.rotation.z=Math.sin(u*12.6)*.12*(1-u);if(f.k=='spin')f.v.rotation.y=f.r+u*6.283;if(f.k=='bloom')f.v.scale.setScalar(1+s*.28);if(f.k=='leap'){const a=Math.abs(Math.sin(u*Math.PI*2));f.v.position.y=f.y+a*1.3;f.v.rotation.y=f.r+u*6.283}if(f.k=='hop')f.v.position.y=f.y+Math.abs(Math.sin(u*9.42))*.35*(1-u);if(f.k=='magic'){f.v.position.y=f.y+s*.9;f.v.rotation.y=f.r+u*12.566}f.burst.forEach(p=>{const v=p.userData.v;p.position.set(v[0]*u,f.o.userData.ht+1.2+v[1]*u-1.6*u*u,v[2]*u);p.scale.setScalar(p.userData.s*(1-u*u))});return true});
if(mode=='night'&&sky>=0&&Math.abs(sky-skyTo)>.0005){V.time(sky+=(skyTo-sky)*Math.min(1,dt/500));look()}
if(!calm){U.uTime.value=t/1000;for(const q of live)if(q?.userData.heads&&!q.userData.sad){const b=Math.sin(t/620+q.position.x*2);for(const h of q.userData.heads){h.rotation.z=b*.045;if(h.isBone)h.rotation.y=Math.sin(t/1900+h.position.x*5+q.position.z)*.16}}
for(const q of live)if(q?.userData.limbs&&!q.userData.sad){const k=fx.some(f=>f.o==q)?3:1;for(const h of q.userData.limbs){const[a,p]=h.userData.move||(h.name=='tail'?[.28,210]:[.05,900]),w=Math.sin(t/p*(k>1&&p>300?4:1)+q.position.x)*a*k;if(h.name=='tail')h.rotation.y=w;else h.rotation.z=h.name=='wingL'?w:-w}}
{const a=flies.geometry.attributes.position;fly.forEach(([p],i)=>a.setXY(i,p[0]+Math.sin(t/2600+i*2)*.7,p[1]+Math.sin(t/1700+i)*.5));a.needsUpdate=true}}
step(calm?0:t/1000);draw(need||fx.length)}
const go=()=>{const want=on&&!document.hidden;if(want&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}else if(!want&&raf){cancelAnimationFrame(raf);raf=0}};
document.addEventListener('visibilitychange',go);new ResizeObserver(()=>cam()).observe(box);go();
// the sculpted models arrive a moment after the land: build everything again then
function reload(){sig.length=0;oneSig=wkey=frameKey=''}
return{ready,reload,show,month,one,board,react,stir,zoom,spinBy,nav,active(v){on=v;go()},offset(x,y){if(x!=off.x||y!=off.y){off={x,y};cam()}},info:()=>({...V.r.info.render,mode,left:queue.length,qual}),V}}
