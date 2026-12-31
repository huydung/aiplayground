// The mini game's board: 3D pieces, touch, save on this phone, and its buttons. app.js loads it on its own, so a fault here never stops hand recording.
import {T,R,rr,seed,mix,em,mesh,at,glow,cap,ell,cyl,cone,box,hexa,turn,tube,tree,pine,bake,noSnow,GHOST} from './lib.js';
import {G,critter,bird} from './toys.js';
import {P,PRICE,UNDO,need,play,fresh} from './mini.js';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,K=[1,-1],KEY='river_mini',D=1.55,TOP=.46;
const roof=(r,h)=>turn([[0,0],[r*.8,0],[r*.98,.03],[r,.08],[r*.93,.14],[r*.5,h*.6],[r*.2,h*.92],[r*.08,h],[0,h]],32,a=>Math.min(1,.8/Math.cos((a%(Math.PI/2))-Math.PI/4)));
const door=(z,y=.24)=>mesh(box(.26,.4,.12),'wood',[0,y,z],1,[0,0,0],{pat:1}),win=(x,y,z)=>ell(em('#ffdc82',.75),[x,y,z],[.09,.11,.05]);
const lamp=()=>[mesh(cyl(.24,.3,.22),'stone',[0,.1,0]),mesh(cyl(.1,.12,.36),'stone',[0,.34,0]),mesh(cyl(.24,.2,.28),em('#ffdc82',.5),[0,.62,0]),mesh(cone(.42,.32),'stone',[0,.9,0])];
const tier=(y,w,h,r,c='red',top='gold')=>[mesh(box(w,h,w*.92,.07),c,[0,y+h/2,0]),mesh(roof(r,h*1.05),top,[0,y+h,0]),win(-w*.25,y+h*.5,w*.46),win(w*.25,y+h*.5,w*.46)];
const islet=(y,s)=>at(G(mesh(cone(.62,.8),'earth',[0,-.28,0],1,[Math.PI,0,0]),mesh(cyl(.66,.6,.2),'grass',[0,.14,0]),tier(.22,.5,.3,.5),tier(.6,.34,.26,.38),ell('leaf',[.44,.36,.2],.17),ell('leaf',[-.42,.34,.26],.14),ell('#fff8ea',[-.5,-.1,.42],[.3,.13,.18]),ell('#fff8ea',[.5,-.22,.36],[.26,.11,.16])),[0,y,0],s);
const chest=(s,c)=>at(G(mesh(box(.95,.42,.62,.08),'wood',[0,.24,0],1,[0,0,0],{pat:1}),mesh(cyl(.33,.33,.95),c,[0,.48,0],[1,1,1],[0,0,Math.PI/2]),K.map(k=>mesh(box(.1,.52,.68),'gold',[k*.3,.3,0])),mesh(box(.2,.22,.1),'gold',[0,.45,.36])),[0,0,0],s);
const MAKE={
grass:()=>G(Array.from({length:9},(_,i)=>cap(i%2?'#8cc95a':'#b9e06a',[Math.cos(i*2.4)*.055*i,0,Math.sin(i*2.4)*.055*i],[Math.cos(i*2.4)*.075*i,.34+i%3*.08,Math.sin(i*2.4)*.075*i],.055,{sway:.25}))),
bush:()=>G([[0,.38,0,.44],[-.34,.27,.14,.3],[.34,.27,.1,.32]].map(p=>ell('leaf',p.slice(0,3),p[3],[0,0,0],{sway:.06})),[0,1,2,3,4].map(i=>ell('#ff8fa0',[Math.cos(i*1.3)*.36,.52-i%2*.14,.12+Math.abs(Math.sin(i*1.3))*.32],.075))),
tree:()=>at(tree('leaf'),[0,0,0],.84),
hut:()=>G(mesh(cyl(.46,.48,.6,16),'cream',[0,.3,0]),mesh(cone(.74,.8),'lime',[0,.92,0]),door(.45)),
house:()=>G(mesh(box(1,.68,.85,.12),'cream',[0,.34,0]),mesh(roof(.95,.85),'roof',[0,.66,0],[1,1,.9]),door(.43),K.map(k=>win(k*.32,.42,.42)),mesh(box(.18,.4,.18),'stone',[.36,1.12,-.1])),
shrine:()=>G(mesh(box(1.15,.22,1.1),'stone',[0,.1,0]),mesh(box(.86,.58,.76,.1),'red',[0,.48,0]),mesh(roof(.95,.5),'gold',[0,.78,0]),mesh(box(.52,.34,.5,.08),'red',[0,1.22,0]),mesh(roof(.68,.6),'gold',[0,1.4,0]),win(0,.45,.4)),
pagoda:()=>at(G(mesh(box(1.3,.2,1.25),'stone',[0,.1,0]),tier(.2,.92,.42,1,'cream','#8f7be0'),tier(.8,.7,.38,.8,'cream','#a48bea'),tier(1.34,.5,.34,.62,'cream','#b9a4f0'),cap('gold',[0,1.95,0],[0,2.3,0],.045),ell(em('gold',.6),[0,2.34,0],.1)),[0,0,0],.86),
isle:()=>islet(.85,1),triple:()=>G(at(islet(0,.72),[-.4,.62,.2],.72),at(islet(0,.72),[.42,.8,.1],.72),at(islet(0,.8),[0,1.35,-.3],.8),glow([0,1,-.4],3.4,'#fff0b0',.5)),
lantern:()=>G(lamp()),
gate:()=>G(K.map(k=>cap('red',[k*.44,0,0],[k*.4,1.05,0],.09)),mesh(box(1.3,.15,.22),'red',[0,1.12,0]),mesh(box(1,.1,.14),'red',[0,.84,0]),K.map(k=>ell(em('#ffdc82',.75),[k*.2,.62,.05],[.12,.15,.12]))),
bell:()=>G(mesh(box(1.05,.26,1.0),'stone',[0,.12,0]),K.map(k=>K.map(j=>cap('wood',[k*.36,.2,j*.32],[k*.32,1.1,j*.28],.065))),mesh(roof(.78,.6),'pine',[0,1.08,0]),mesh(cone(.27,.5),em('gold',.3),[0,.76,0]),ell('gold',[0,.5,0],.08)),
chest:()=>chest(.95,'#e8935a'),bigchest:()=>G(chest(1.2,'#a48bea'),[0,1,2,3].map(i=>ell(em('gold',.5),[i*.24-.36,1+i%2*.1,.12],.13)),ell(em('#8fe0f0',.6),[.05,1.12,-.05],.13)),
rock:()=>G(ell('rock',[-.1,.24,0],[.42,.3,.36]),ell('rock',[.28,.16,.18],[.24,.18,.22]),ell('moss',[-.14,.48,.02],[.24,.07,.2])),
mountain:()=>G(mesh(cone(.66,1.35),'rock',[-.08,.66,-.05]),mesh(cone(.42,.8),'rock',[.4,.38,.2]),mesh(cone(.34,.6),'snowcap',[-.08,1.12,-.05])),
raccoon:()=>at(critter('#a59bb8','cream',{mask:'#55476e',tail:'ring',tip:'#55476e',earin:'cream'}),[0,0,0],.82,.25),
magpie:()=>at(bird('#4a4569',{belly:'white',fold:1,wt:'#6f7fc4',beak:'gold',legs:.1}),[0,.1,0],.9,.3),
dew:()=>G(ell(em('#9fe6f5',.35),[0,.42,0],[.36,.38,.36]),mesh(cone(.27,.5),em('#9fe6f5',.35),[0,.88,0]),ell(em('#ffffff',1),[-.13,.52,.29],[.07,.1,.04])),
gust:()=>G([0,1,2].map(j=>tube(Array.from({length:12},(_,i)=>{const a=i*.52+j*2;return[Math.cos(a)*(.16+j*.14+i*.012),.2+j*.34+i*.012,Math.sin(a)*(.16+j*.14+i*.012)]}),.055,em(['#ffffff','#dff3ff','#c5e6ff'][j],.5),24)))};
const cache={},make=(k,sup)=>{const id=k+(sup?'*':'');if(!cache[id]){seed(k.length*31+7);const g=noSnow(()=>G(MAKE[k]()));if(sup)g.add(mesh(new T.TorusGeometry(.66,.05,8,28),em('gold',.6),[0,.06,0],1,[Math.PI/2,0,0]),K.map(q=>ell(em('#fff3bd',.9),[q*.62,.24,.36],.075)).reduce((a,m)=>(a.add(m),a),new T.Group()));cache[id]=bake(g,0)}const o=cache[id].clone();o.userData={id};o.traverse(m=>{if(m.userData.joint)o.userData.head=m});return o};
const X=i=>(i%6-2.5)*D,Z=i=>(Math.floor(i/6)-2.5)*D,name=k=>P[k][0].toLowerCase(),n0=n=>n.toLocaleString('en');
export function makeBoard({change,over,best}){
let v=null;try{v=JSON.parse(localStorage.getItem(KEY))}catch{}
if(v?.s?.v!==1||v.s.b?.length!==36||!v.s.hand?.every(k=>P[k]))v={s:fresh(Date.now()),prev:null,best:0,games:0};
const g=new T.Group(),objs=Array(36).fill(null);let tw=[],hover=-1,ghost=null,bounce=[],handO=null,storeO=null,built=false,open='',note='',dirty=true;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch{/* hands matter more than this board */}};
function build(){built=true;seed(8);const base=G(mesh(hexa(8.7,-1.3,.12,.2,8),'earth',[0,0,0],1,[0,0,0],{pat:3}),mesh(hexa(8.8,-.2,.33,.25),'grass',[0,0,0],1,[0,0,0],{pat:2}),mesh(hexa(9.6,-.36,-.31,.01),'#a8a8a8',[0,0,0],1,[0,0,0],{pat:5}));
for(let i=0;i<36;i++)base.add(mesh(box(1.46,.2,1.46,.09),i?(i+Math.floor(i/6))%2?'#d3eb9c':'#e9f5bd':'plank',[X(i),.36,Z(i)],1,[0,0,0],{pat:i?0:1}));
base.add(mesh(cyl(.64,.5,.4,18),'wood',[X(0),.62,Z(0)],1,[0,0,0],{pat:1}),mesh(new T.TorusGeometry(.62,.08,10,24),'plank',[X(0),.82,Z(0)],1,[1.571,0,0]),mesh(cyl(.8,.95,.34),'wood',[0,.45,5.75],1,[0,0,0],{pat:1}),mesh(cyl(.7,.7,.06),'cream',[0,.62,5.75]));
for(const[x,z,k,t]of[[-6.2,-2.6,1,0],[6.2,-2.4,.95,1],[-6.6,.6,.9,1],[6.7,.9,1,0],[-3.4,-6.3,.95,1],[.2,-6.9,1,0],[3.5,-6.2,.9,1],[-5.9,3.6,.8,0],[6,3.8,.8,1]])base.add(at(t?tree('lime'):pine(),[x,.33,z],k));g.add(bake(base));sync()}
const put=(i,p)=>{const o=make(p.k,p.s);o.position.set(X(i),TOP,Z(i));g.add(o);return objs[i]=o},id=p=>p?p.k+(p.s?'*':''):'';
const tween=(o,wait,ms,fn,end)=>{if(calm){fn(1);end?.();return}tw.push({o,t:performance.now()+wait,ms,fn,end})};
const settleAll=()=>{for(const q of tw){q.fn(1);q.end?.()}tw=[]};
// draw the difference between what is standing and the state, with small moves in between
function sync(ev=[]){settleAll();const moves=ev.filter(e=>e.t=='move'),pre=[...v.s.b];for(const e of[...moves].reverse()){pre[e.from]=pre[e.at];pre[e.at]=null}
let d=0;const when={};for(const e of ev)if(e.t=='merge'){for(const c of e.from){const o=objs[c];if(!o||id({k:e.was})!=o.userData.id.replace('*',''))continue;objs[c]=null;const x=o.position.clone(),to=new T.Vector3(X(e.at),TOP+.2,Z(e.at));tween(o,d,230,u=>{o.position.lerpVectors(x,to,u*u);o.scale.setScalar(1-.75*u)},()=>g.remove(o))}d+=200;when[e.at]=d}
pre.forEach((p,i)=>{const o=objs[i];if(id(p)==(o?.userData.id||''))return;if(o){objs[i]=null;tween(o,0,220,u=>{o.scale.setScalar(Math.max(.01,1-u));o.position.y=TOP+u*1.2},()=>g.remove(o))}if(p){const q=put(i,p);if(ev.length&&!calm)q.scale.setScalar(.01);tween(q,ev.length?when[i]||0:-999,360,u=>q.scale.setScalar(Math.max(.01,1+2.7*(u-1)**3+1.7*(u-1)**2)))}});
const mv=moves.map(e=>{const o=objs[e.from];objs[e.from]=null;return[e,o]});for(const[e,o]of mv){if(!o)continue;objs[e.at]=o;const x=o.position.clone(),to=new T.Vector3(X(e.at),TOP,Z(e.at)),h=o.userData.id=='magpie'?2:.45;o.rotation.y=Math.atan2(to.x-x.x,to.z-x.z)*.7;tween(o,d,320,u=>{o.position.lerpVectors(x,to,u);o.position.y=TOP+Math.sin(u*Math.PI)*h})}
const want=v.s.over?'':v.s.hand[0];if((handO?.userData.id||'')!=want){if(handO)g.remove(handO);handO=want?make(want):null;if(handO){handO.position.set(0,.65,5.75);handO.scale.setScalar(1.15);g.add(handO)}}
if((storeO?.userData.id||'')!=(v.s.store||'')){if(storeO)g.remove(storeO);storeO=v.s.store?make(v.s.store):null;if(storeO){storeO.position.set(X(0),.76,Z(0));storeO.scale.setScalar(.74);g.add(storeO)}}dirty=true}
function aim(i){if(i==hover)return;hover=i;if(ghost){g.remove(ghost);ghost=null}for(const o of bounce)o.position.y=TOP;bounce=[];dirty=true;const r=i>0&&play(v.s,{t:'tap',i});if(!r||!r.turn)return;settleAll();const pl=r.ev.find(e=>e.t=='place');ghost=make(pl?pl.k:'gust');ghost.traverse(m=>{if(m.isMesh&&pl)m.material=GHOST});ghost.position.set(X(i),TOP+(pl?.12:.9),Z(i));g.add(ghost);const m=r.ev.find(e=>e.t=='merge'&&e.at==i);bounce=(m?.from||[]).map(c=>objs[c]).filter(Boolean)}
function act(a){const old=v.s,r=play(old,a);if(!r){note=a.t!='tap'||old.over?'':old.hand[0]=='gust'?'The wind needs a piece to blow away.':'That spot is taken.';change();return}
note='';for(const e of r.ev){if(e.t=='merge')note=`${e.s?'Super '+name(e.k):P[e.k][0]}! `+(e.s?'Worth double.':'');if(e.t=='sleep'&&!note)note=`The ${name(e.was)} fell asleep and left a stone lantern.`;if(e.t=='open')note=`${e.coins} coins inside.`}
if(r.turn)v.prev=old;v.s=r.s;if(r.s.over&&!old.over){v.best=Math.max(v.best,r.s.score);v.games++}save();sync(r.ev);if(r.s.over&&!old.over)over({best:Math.max(v.best,best()),games:v.games,last:r.s.score});change()}
const canUndo=()=>v.prev&&v.prev.coins>=UNDO;
const B={g,open(){if(!built)build()},down:aim,move:aim,cancel(){aim(-1)},
up(i){aim(-1);if(i>=0)act({t:'tap',i})},
cell(ray){const t=(TOP-ray.origin.y)/ray.direction.y;if(!(t>0))return-1;const x=Math.floor((ray.origin.x+ray.direction.x*t)/D+3),z=Math.floor((ray.origin.z+ray.direction.z*t)/D+3);return x<0||x>5||z<0||z>5?-1:z*6+x},
tick(t){tw=tw.filter(q=>{const u=(t-q.t)/q.ms;if(u<0)return true;q.fn(Math.min(1,u));if(u>=1){q.end?.();return false}return true});if(!calm){for(const o of bounce)o.position.y=TOP+Math.abs(Math.sin(t/150))*.28;if(handO)handO.position.y=.65+Math.sin(t/700)*.04;for(const o of objs)if(o?.userData.head)o.userData.head.rotation.z=Math.sin(t/620+o.position.x*2)*.06}},
get busy(){return tw.length>0||bounce.length>0},get state(){return v},
do(a){if(a=='shop'||a=='guide')open=open==a?'':a;else if(a=='undo'){if(canUndo()){v.s={...v.prev,coins:v.prev.coins-UNDO};v.prev=null;note='One move back.';save();sync()}}else if(a=='new'){if(v.s.over){v.s=fresh(Date.now(),v.s.coins);v.prev=null;note='';save();sync()}}else if(PRICE[a]){open='';act({t:'buy',k:a})}change()},
hud(say,esc){const s=v.s,k=s.hand[0],to=P[k][2],full=!s.over&&!s.b.some((p,i)=>i&&!p),top=Math.max(v.best,best());
const hint=k=='gust'?'Blows one piece away. An animal becomes a stone lantern.':k=='dew'?'Completes any match. With no match it turns to rock.':k=='raccoon'?'Walks one step a turn. Close it in and it falls asleep.':k=='magpie'?'Flies anywhere. It sleeps only when the board is full.':to?`${need(k)==4?'Four':'Three'} touching make a ${name(to)}.`:'';
return`<div class="mini"><div class="mtop"><div class="row wrap"><button data-a="land">Land</button><button class="on" aria-current="true">Mini game</button><span class="grow"></span><span class="mchip"><b>${n0(s.score)}</b> points${top?`, best ${n0(top)}`:''}</span><span class="mchip"><b>${n0(s.coins)}</b> coins</span></div>${say?`<p class="mchip msay"><b>${esc(say.t)}</b>${say.m?' '+esc(say.m):''}</p>`:''}</div>
<div class="mbot">${open=='shop'?`<div class="g g3">${Object.entries(PRICE).map(([q,c])=>`<button data-a="mini" data-v="${q}" ${s.over||s.coins<c||!s.stock[q]?'disabled':''}>${P[q][0]}<small>${n0(c)} coins, ${s.stock[q]} left</small></button>`).join('')}</div>`:open=='guide'?`<div class="small">${[['grass','bush','tree','hut','house','shrine','pagoda','isle','triple'],['lantern','gate','bell','chest','bigchest'],['rock','mountain','bigchest']].map(l=>`<p>${l.map(q=>P[q][0]).join(' › ')}</p>`).join('')}<p>Three touching pieces merge where you put the last one. Floating isles need four. One extra piece makes a super piece, worth double. Slide to aim, lift to place, slide off the board to cancel. Tap a chest to open it.</p></div>`:''}
<div class="row wrap"><div class="grow">${s.over?`<h3>The board is full: ${n0(s.score)} points</h3><p class="muted">${s.bonus} coins earned. You keep your coins.</p>`:`<h3>${P[k][0]}</h3><p class="muted" role="status">${note||(full?'The board is full. Open a chest, or swap the wind out of the basket.':hint)}</p>`}</div>
${s.over?'<button class="go" data-a="mini" data-v="new">New board</button>':`<button data-a="mini" data-v="guide" class="${open=='guide'?'on':''}">Guide</button><button data-a="mini" data-v="shop" class="${open=='shop'?'on':''}">Shop</button>`}<button data-a="mini" data-v="undo" ${canUndo()?'':'disabled'}>Undo<small>${UNDO} coins</small></button></div></div></div>`}};
return B}
