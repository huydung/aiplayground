// The 3D side: tonight's land, a finished land, or a whole month of lands.
import {T,setSeason,ell,em,rr,seed,U,glow,world3} from './lib.js';
import * as I from './isle.js';import * as L from './land.js';
import {kind} from './hands.js';import {skyFor,MOODS} from './palette.js';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
// each new session takes the open place closest to the middle, always touching the others
export function slots(n){const used={'0,0':1},o=[[0,0]];while(o.length<n){let b,bs=1e9;for(const[a,c]of o)for(const[u,v]of N){const x=a+u,y=c+v;if(used[x+','+y])continue;const p=L.slot(x,y),w=Math.hypot(p[0],p[1]*1.25);if(w<bs-1e-6){bs=w;b=[x,y]}}used[b]=1;o.push(b)}return o}
export function makeView(box,{onSpot,onLand}){
const V=world3(box,100,100,{ext:10,fov:40}),Z=new T.Group(),X=new T.Group(),W=new T.Group(),flies=new T.Group();V.s.add(Z,X,W,flies);Z.add(L.spot({},-1));
seed(21);for(let i=0;i<22;i++){const g=glow([rr(-8,8),rr(1.6,6),rr(-7,7)],rr(.25,.6),['#fff3c0','#ffd9ec','#d9e6ff'][i%3],.85);g.userData.p=g.position.clone();flies.add(g)}
const tiles=L.CELLS.map(()=>null),sig=[];let mode='night',night=null,season=0,sky=-1,skyTo=0,step=()=>{},dec=null,coins=null,fx=[],need=true,frameKey='',off={x:0,y:0},queue=[],dist=1,wkey='';
const drop=o=>{o.parent?.remove(o);o.traverse(m=>m.isMesh&&m.geometry.dispose())};
function cam(){const w=box.clientWidth||100,h=box.clientHeight||100;V.r.setPixelRatio(Math.min(1.6,devicePixelRatio||1));V.r.setSize(w,h,false);V.c.aspect=w/h;const vw=1-off.x,vh=1-off.y;// the land is centred in the part of the screen the panel leaves free
const a=(w*vw)/(h*vh),half=Math.tan(V.c.fov*Math.PI/360),R=mode=='night'?7.9:12+dist*1,need=Math.max(R/(half*a*(vh)),R*.92/half/vh)*(mode=='night'?.98:1);const tilt=mode=='night'?.5:.82;V.c.position.set(0,Math.sin(tilt)*need+(mode=='night'?.6:0),Math.cos(tilt)*need);V.c.lookAt(0,mode=='night'?1.1:0,0);V.c.setViewOffset(w,h,off.x*w/2,off.y*h/2,w,h);V.c.updateProjectionMatrix();U.uFog.value.set(need*1.6,need*7);need_()}
const need_=()=>{need=true};
function wx(m,r=7.2,n=.7){[...X.children].forEach(drop);step=()=>{};if(m&&m!='calm'){seed(5);const l=I.localWx(MOODS[m][1],r,n);X.add(l);step=l.userData.step}}
function show(hands,o={}){if(mode!='night'){mode='night';Z.visible=X.visible=flies.visible=true;W.visible=false;queue=[];[...W.children].forEach(drop);wkey='';Object.assign(V.d.shadow.camera,{left:-10,right:10,top:10,bottom:-10});V.d.shadow.camera.updateProjectionMatrix();cam();sky=-1;frameKey=''}
night=L.nightOf(hands);const s=o.season||0;night.cells.forEach((c,i)=>{const k=JSON.stringify([c.k,c.key,c.pot,c.seeds,c.sad]);if(sig[i]==k)return;const fresh=sig[i]!==undefined&&c.k!='meadow';sig[i]=k;if(tiles[i]){fx=fx.filter(f=>f.o!=tiles[i]);drop(tiles[i])}const t=L.spot(c,i);if(s)setSeason(t,s);if(fresh&&!o.quick&&!calm)t.userData.pop=performance.now();tiles[i]=t;Z.add(t)});
const fk=[s,o.mood,o.pnl,s?hands.length:0,s?hands[0]?.id:0].join();if(fk!=frameKey){frameKey=fk;season=s;tiles.forEach(t=>setSeason(t,s));if(dec){drop(dec);dec=null}if(coins){drop(coins);coins=null}wx(o.mood);if(s||o.mood){V.set(skyFor(s||2,o.mood||'calm'));sky=-1}if(s){dec=L.decor(night.cells,s);Z.add(dec);if(o.pnl){coins=L.pieces(night.cells,o.pnl);Z.add(coins)}}}
if(!s&&!o.mood){skyTo=Math.min(1,hands.length/40);if(sky<0||o.quick)V.time(sky=skyTo)}cam();return night}
// lands appear one per frame so the page never freezes
function month(list,hold){const k=JSON.stringify(list.map(s=>[s.id,s.pnl,s.mood,s.hands.length]));if(mode=='month'&&k==wkey)return;mode='month';wkey=k;Z.visible=X.visible=flies.visible=false;W.visible=true;[...W.children].forEach(drop);W.rotation.y=0;const P=slots(Math.max(1,list.length)).map(p=>L.slot(...p)),mx=P.reduce((a,p)=>a+p[0],0)/P.length,mz=P.reduce((a,p)=>a+p[1],0)/P.length;dist=Math.max(...P.map(p=>Math.hypot(p[0]-mx,p[1]-mz)));const e=dist+9;Object.assign(V.d.shadow.camera,{left:-e,right:e,top:e,bottom:-e});V.d.shadow.camera.updateProjectionMatrix();V.set(skyFor(2,'calm'));cam();
queue=list.map((s,i)=>()=>{const g=L.land(s.hands,{season:Rules.seasonOf(s.pnl),pnl:s.pnl,lite:1});g.position.set(P[i][0]-mx,0,P[i][1]-mz);g.userData.sid=s.id;W.add(g);if(s.mood&&!['calm','tired'].includes(s.mood)){seed(i+9);const w=I.localWx(MOODS[s.mood][1],5,.3);w.position.copy(g.position);w.userData.step(4.1);W.add(w)}if(!calm)g.userData.pop=performance.now()})}
// ---- touch: every awake spirit reacts, the strongest hands in three ways
const ray=new T.Raycaster(),SAY={strong:['bows to you','bursts into bloom','leaps with joy'],myth:['works its magic'],mid:['gives a little hop'],deco:['sways gently']};
function touch(e){const b=V.r.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),V.c);
if(mode=='month'){const h=ray.intersectObjects(W.children,true).find(h=>h.object.isMesh);let o=h?.object;while(o&&!o.userData.sid)o=o.parent;if(o)onLand(o.userData.sid);return}
const h=ray.intersectObjects(tiles.filter(Boolean),true).find(h=>!h.object.isSprite);let o=h?.object;while(o&&o.userData.i===undefined)o=o.parent;if(o)onSpot(o.userData.i,night.cells[o.userData.i])}
function react(i){const o=tiles[i],s=night.cells[i];if(!o||!(s.k=='played'||s.k=='grown'))return'';const k0=s.key?kind(s.key):'deco';if(s.sad){play(o,'sad',[]);return'It hangs its head. A decision to learn from.'}const n=o.userData.n=(o.userData.n??-1)+1,A=SAY[k0],k=n%A.length,b=[];if(k0=='myth'||(k0=='strong'&&k==1))for(let j=0;j<20;j++){const p=ell(em(k0=='myth'?'#ffe08a':['#ff9dba','#fff8ea','#ffd0dd'][j%3],.5),[0,o.userData.ht+1.4,0],1);p.userData.s=rr(.06,.14);p.castShadow=false;p.userData.v=[rr(-1.7,1.7),rr(.8,3.2),rr(-1.7,1.7)];o.add(p);b.push(p)}play(o,k0=='myth'?'magic':k0=='mid'?'hop':k0=='deco'?'sway':['bow','bloom','leap'][k],b);return'It '+A[k]+'.'}
function play(o,k,burst){const v=o.userData.sp;fx=fx.filter(f=>{if(f.v==v){end(f);return false}return true});fx.push({v,o,burst,k,t:performance.now(),y:v.position.y,r:v.rotation.y})}
const heads=(o,f)=>(o.userData.heads||[]).forEach(q=>f(q,q.userData.rx||0));
function end(f){heads(f.o,(q,r)=>q.rotation.x=r);f.v.position.y=f.y;f.v.rotation.set(0,f.r,0);f.v.scale.setScalar(1);f.burst.forEach(p=>{f.o.remove(p);p.geometry.dispose()})}
let down=null;const cv=V.r.domElement;cv.style.touchAction='none';cv.onpointerdown=e=>{down=[e.clientX,0];try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(!down)return;const d=e.clientX-down[0];down[0]=e.clientX;down[1]+=Math.abs(d);(mode=='month'?W:Z).rotation.y+=d*.006;need_()};cv.onpointerup=e=>{if(down&&down[1]<8)touch(e);down=null};cv.onpointercancel=()=>down=null;
let raf=0,on=true,last=0,skip=0;function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(60,t-last);if(dt<30&&!down&&!fx.length&&!queue.length)return;last=t;// about 30 frames a second at rest, to spare the battery
if(queue.length){queue.shift()();need_()}
const pop=q=>{const u=Math.min(1,(t-q.userData.pop)/520);q.scale.setScalar(Math.max(.01,1+2.7*(u-1)**3+1.7*(u-1)**2));if(u==1)q.userData.pop=0;need_()};
for(const q of mode=='month'?W.children:tiles)if(q?.userData.pop)pop(q);
if(mode=='month'){if(need&&!calm)U.uTime.value=t/1000;if(need||(skip=(skip+1)%4)==0){U.uTime.value=calm?0:t/1000;V.render();need=false}return}
fx=fx.filter(f=>{const u=(t-f.t)/1300;if(u>=1){end(f);return false}const s=Math.sin(u*Math.PI);if(f.k=='bow'){heads(f.o,q=>q.rotation.x=s*.85);f.v.rotation.x=s*(f.o.userData.heads?.12:.4)}if(f.k=='sad'){f.v.rotation.z=Math.sin(u*12.6)*.06*(1-u);f.v.scale.y=1-s*.12}if(f.k=='sway')f.v.rotation.z=Math.sin(u*12.6)*.12*(1-u);if(f.k=='bloom')f.v.scale.setScalar(1+s*.28);if(f.k=='leap'){const a=Math.abs(Math.sin(u*Math.PI*2));f.v.position.y=f.y+a*1.3;f.v.rotation.y=f.r+u*6.283}if(f.k=='hop')f.v.position.y=f.y+Math.abs(Math.sin(u*9.42))*.35*(1-u);if(f.k=='magic'){f.v.position.y=f.y+s*.9;f.v.rotation.y=f.r+u*12.566}f.burst.forEach(p=>{const v=p.userData.v;p.position.set(v[0]*u,f.o.userData.ht+1.2+v[1]*u-1.6*u*u,v[2]*u);p.scale.setScalar(p.userData.s*(1-u*u))});return true});
if(sky>=0&&Math.abs(sky-skyTo)>.0005){V.time(sky+=(skyTo-sky)*Math.min(1,dt/500));U.uFog.value.set(30,140)}
if(!calm){U.uTime.value=t/1000;for(const q of tiles)if(q?.userData.heads&&!q.userData.sad){const b=Math.sin(t/620+q.position.x*2);for(const h of q.userData.heads)h.rotation.z=b*.045}flies.children.forEach((g,i)=>{g.position.y=g.userData.p.y+Math.sin(t/1700+i)*.5;g.position.x=g.userData.p.x+Math.sin(t/2600+i*2)*.7});const ba=dec?.userData.balloon;if(ba)ba.position.y=5+Math.sin(t/1400)*.35}
step(calm?0:t/1000);V.render()}
const go=()=>{const want=on&&!document.hidden;if(want&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}else if(!want&&raf){cancelAnimationFrame(raf);raf=0}};
document.addEventListener('visibilitychange',go);new ResizeObserver(()=>cam()).observe(box);go();
return{show,month,react,active(v){on=v;go()},offset(x,y){if(x!=off.x||y!=off.y){off={x,y};cam()}},info:()=>({...V.r.info.render,mode,left:queue.length}),V}}
