// One session = one six-sided land: 36 spots around an empty middle. 10 seeds on one spot wake a spirit.
import {noSnow,T,R,seed,rr,mat,em,mesh,at,glow,cloud,cap,ell,ball,cyl,cone,box,hexa,turn,bake,setSeason} from './lib.js';
import * as I from './isle.js';
import {ALL,kind} from './hands.js';import {strength,oldStrength,sizeOf} from './strength.js';
const H3=Math.sqrt(3);
export const xy=(q,r)=>[H3*(q+r/2),1.5*r];
export const CELLS=[];for(let q=-3;q<=3;q++)for(let r=-3;r<=3;r++)if(Math.abs(q+r)<=3&&(q||r)){const[x,z]=xy(q,r);CELLS.push({q,r,x,z,d:Math.hypot(x,z),ring:Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))})}
// lands of this shape interlock with no gaps
export const slot=(a,b)=>xy(a*4-b*3,a*3+b*7-0*a);
const dir=p=>{const a=p/6*Math.PI*2+.52;return[Math.cos(a),Math.sin(a)]};
// ---- rules: the land is always rebuilt from the saved hands, so replay is just "the first n hands"
const {isSeed,isBad}=globalThis.Rules,ORDER='AKQJT98765432',POSN=['UTG','MP','CO','BTN','SB','BB'];
export const keyOf=h=>{if(!h.card1||!h.card2)return null;let a=h.card1,b=h.card2;if(ORDER.indexOf(a.rank)>ORDER.indexOf(b.rank))[a,b]=[b,a];return a.rank+b.rank+(a.rank==b.rank?'':a.suit==b.suit?'s':'o')};
const RANK={myth:3,strong:2,mid:1,deco:0};export const best=s=>[...s].sort((a,b)=>RANK[kind(b)]-RANK[kind(a)])[0]??null;
// Seeds: folding a bad hand before the flop gives 3, any other fold or an OK play gives 1, and 10 wake a spirit.
// Hands without `rule` are from before this: then 3 hands woke a spirit, so each counts as a third and old lands stay as they were.
// Rule 2 judged a bad hand with the old meter; rule 3 uses the opening guide in strength.js.
export const NEED=10,RULE=3,badHand=h=>!!(h.card1&&h.card2)&&!(h.rule==2?oldStrength(h.card1,h.card2,h.position,200,0):strength(h.card1,h.card2,h.position))[1];
export const seedsOf=h=>!isSeed(h)?0:!h.rule?NEED/3:!Rules.isPlayed(h)&&badHand(h)?3:1;
// `ids` on every spot = the hands that made it, so a tap can show them. Nothing stands on a land that no hand made.
const patch=(seeds,pts,n,ids)=>({k:'seeds',seeds,pts,ids,sum:Math.round(pts.reduce((a,x)=>a+x,0)),n});
export function nightOf(hands){const c=CELLS.map(()=>({k:'meadow'})),at={};hands.forEach((h,n)=>{const key=keyOf(h),ok=i=>Number.isInteger(i)&&i>=0&&i<36;let cell=h.cell;
if(!isSeed(h)){if(!ok(cell)||c[cell].k!='meadow')cell=seatCell(c,Math.max(0,POSN.indexOf(h.position)));if(cell>=0){c[cell]={k:'played',key,sad:isBad(h),pot:h.total||0,id:h.id,ids:[h.id]};at[h.id]=cell}}
else{const open=i=>ok(i)&&(c[i].k=='meadow'||c[i].k=='seeds');if(!open(cell))cell=growing(c);if(cell<0)cell=freeCell(c);if(cell>=0){const o=c[cell].k=='seeds'?c[cell]:{seeds:[],pts:[],ids:[]},q=[...o.seeds,key],p=patch(q,[...o.pts,seedsOf(h)],n,[...o.ids,h.id]);at[h.id]=cell;
if(p.sum<NEED)c[cell]=p;else{c[cell]={k:'grown',key:ALL.includes(h.pick)?h.pick:best(q),from:q,id:h.id,ids:p.ids};const left=p.sum-NEED,f=left?freeCell(c):-1;if(f>=0)c[f]=patch([key],[left],n,[h.id])}}}// seeds over ten start the next patch
if(isBad(h)){const b=growing(c);if(b>=0){const q=[...c[b].seeds],p=[...c[b].pts],w=[...c[b].ids];if(h.rule&&p.at(-1)>1)p[p.length-1]--;else{q.pop();p.pop();w.pop()}c[b]=q.length?patch(q,p,c[b].n,w):{k:'meadow'};if(at[h.id]==b)delete at[h.id]}}});
return{cells:c,at,seeds:c.reduce((a,s)=>a+(s.k=='seeds'?s.sum:0),0),grown:c.filter(s=>s.k=='grown').length,sad:c.filter(s=>s.sad).length,awake:c.filter(s=>s.k=='grown'||s.k=='played').length}}
// a starting hand is unlocked once it is recorded, however it was played: how many times each one was
export const seenIn=nights=>{const n={};for(const hs of nights)for(const h of hs){const k=keyOf(h);if(k)n[k]=(n[k]||0)+1}return n};
// three spirits to choose from, never two alike: the best of the hands that made it, then visitors
export function choices(from,id,name){const seen=new Set(),o=[],add=k=>{if(k&&o.length<3&&!seen.has(name(k))){seen.add(name(k));o.push(k)}};[...from].sort((a,b)=>RANK[kind(b)]-RANK[kind(a)]).forEach(add);for(let i=0,j=id%169;i<169&&o.length<3;i++,j=(j+47)%169)if(['mid','deco'].includes(kind(ALL[j])))add(ALL[j]);return o}
export const growing=c=>{let b=-1;c.forEach((s,i)=>{if(s.k=='seeds'&&(b<0||s.n>c[b].n))b=i});return b};
export const seatCell=(c,pos)=>{const[dx,dz]=dir(pos);let b=-1,bs=-1e9;CELLS.forEach((s,i)=>{if(c[i].k!='meadow')return;const dot=(s.x*dx+s.z*dz)/s.d,v=dot*3+s.ring*.35;if(v>bs){bs=v;b=i}});return b};
export const freeCell=c=>{let b=-1,bs=1e9;CELLS.forEach((s,i)=>{if(c[i].k!='meadow')return;const v=s.ring*.6+((i*7919)%101)/60;if(v<bs){bs=v;b=i}});return b};
// ---- building one spot
// grass: tufts of thin bent blades, 3 triangles each, all of one spot in one mesh; darker at the root, light at the tip
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function tufts(y,{n=30,blades=7,h=1,w=1,hole=0,white}){const P=[],C=[],I=[],pal=(white?[['#c3d6cf','#ffffff']]:[['#74b653','#c4ea78'],['#86c25a','#e2f291'],['#63a850','#a9dc6c']]).map(q=>q.map(rgb));
for(let i=0;i<n;i++){const a=R()*6.283,d=hole+(.87-hole)*Math.sqrt(R()),x=Math.cos(a)*d,z=Math.sin(a)*d,H=h*rr(.17,.33),[lo,hi]=pal[R()*pal.length|0];
for(let k=0;k<blades;k++){const t=k/blades*6.283+rr(-.5,.5),q=rr(.02,.07),bx=x+Math.cos(t)*q,bz=z+Math.sin(t)*q,l=H*rr(.65,1.1),out=l*rr(.25,.75),W=w*rr(.016,.026),sx=-Math.sin(t)*W,sz=Math.cos(t)*W,o=P.length/3,mx=bx+Math.cos(t)*out*.35,mz=bz+Math.sin(t)*out*.35;
P.push(bx-sx,0,bz-sz,bx+sx,0,bz+sz,mx-sx*.8,l*.6,mz-sz*.8,mx+sx*.8,l*.6,mz+sz*.8,bx+Math.cos(t)*out,l,bz+Math.sin(t)*out);const m=lo.map((v,j)=>v+(hi[j]-v)*.55);C.push(...lo,255,...lo,255,...m,255,...m,255,...hi,255);I.push(o,o+1,o+3,o,o+3,o+2,o+2,o+3,o+4)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setIndex(I);const m=mesh(g,white?'white':'#86c25a',[0,y-.01,0],1,[0,0,0],{sway:.4,pat:8});g.attributes.aLit.array.set(C);return m}
const flower=(x,y,z,c,k=1)=>[cap('leaf',[x,y,z],[x,y+.16*k,z],.018*k,{sway:.45}),ell(c,[x,y+.2*k,z],[.075*k,.05*k,.075*k],[0,0,0],{sway:.1})];
const shore=()=>[mesh(hexa(1.72,-.36,-.325,.01),'#404040',[0,0,0],1,[0,0,0],{pat:5}),mesh(hexa(1.36,-.36,-.305,.01),'#a8a8a8',[0,0,0],1,[0,0,0],{pat:5})];
// the longest side of a model, glows left out; its hand then decides how big it stands
export const sizeAt1=o=>{const b=new T.Box3(),v=new T.Vector3();o.updateMatrixWorld(true);o.traverse(m=>{if(m.isMesh)b.expandByObject(m)});b.getSize(v);return Math.max(v.x,v.y,v.z)};
const pond=s=>['K9o','T4s'].includes(s.key);
export const heightOf=(s,i)=>pond(s)?.18:s.k=='played'?.5+Math.min(1,s.pot/200)*1.5:.42+((i*37)%11)*.012;
export function spot(s,i,o={}){const{x,z}=i<0?{x:0,z:0}:CELLS[i],t=new T.Group();t.position.set(x,0,z);seed(i*77+900);const lose=pond(s),big=s.k=='played'&&!lose?Math.min(1,s.pot/200):0,ht=i<0?.5:heightOf(s,i),y=ht+.09;
t.add(...(o.lite?[]:shore()),mesh(hexa(.985,-1,ht-.02,.05,.94),lose?'sand':big>.3?'rock':'earth',[0,0,0],1,[0,0,0],{pat:3}),mesh(hexa(1.0,ht-.14,ht+.1,.11),lose?'water':big>.6?'snowcap':big>.3?'moss':i%2?'grass':'grass2',[0,0,0],1,[0,0,0],{pat:lose?7:2}));
if(i<0){bake(t,y);t.userData.ht=ht;return t}
if(big>.6)t.add(mesh(box(.42,ht+.42,.12),em('#c4f0f6',.45),[0,ht/2-.12,.87]),ell(em('#ffffff',.6),[-.18,-.26,1.0],[.2,.13,.16]),ell(em('#ffffff',.6),[.16,-.28,1.02],[.22,.13,.16]));
if(big>.3)for(let k=0;k<5;k++){const a=k*1.26+.6;t.add(ell('rock',[Math.cos(a)*.9,rr(.05,ht*.6),Math.sin(a)*.9],[rr(.2,.34),rr(.18,.3),rr(.2,.3)]))}
if(lose)t.add(mesh(hexa(.62,ht+.04,ht+.17,.06),'sand'),ell('#8fd06a',[.62,ht+.11,.45],[.15,.025,.12]),ell('#8fd06a',[-.58,ht+.11,-.35],[.15,.025,.12]));
// an empty spot looks empty: two tufts on every third one, a few more where something grows
else if(s.k!='meadow'||i%3==1)t.add(tufts(y,{...(o.lite?{n:s.k=='meadow'?1:2,blades:4,w:2.4,h:1.3}:{n:s.k=='meadow'?2:5}),hole:s.k=='meadow'?.2:s.k=='seeds'?.72:.5,white:big>.6}));
if(!lose&&!o.lite&&s.k!='meadow')for(let k=0;k<2;k++){const a=R()*6.3;t.add(...flower(Math.cos(a)*.74,y,Math.sin(a)*.74,['#ff9db4','white','gold'][(i+k)%3]))}
if(s.k=='seeds'){const n=s.sum;t.add(ell('#a9745a',[0,y,0],[.4,.13,.4]));for(let k=0;k<NEED;k++){const a=k*.628+.5;t.add(k<n?ell('gold',[Math.cos(a)*.64,y+.09,Math.sin(a)*.64],[.1,.14,.1]):mesh(new T.TorusGeometry(.075,.022,5,10),'cream',[Math.cos(a)*.64,y+.03,Math.sin(a)*.64],1,[1.571,0,0]))}if(n>3)t.add(cap('#6fbf5a',[0,y,0],[0,y+.45,0],.05),[1,-1].map(k=>ell('#a4dc62',[k*.2,y+.5,0],[.22,.06,.12],[0,0,k*.5])).reduce((a,m)=>(a.add(m),a),new T.Group()));else t.add(ell('#a4dc62',[0,y+.16,0],[.07,.12,.07]));if(n>6)t.add(ell(em('#ffd0e0',.4),[0,y+.72,0],[.22,.3,.22]),glow([0,y+.7,.1],2.2,'#ffe9a8',.7))}
bake(t,y);
if(s.k=='grown'||s.k=='played'){const sp=I.spirit(s.key),tall=s.key?sizeOf(s.key):1,fit=s.key?tall/sizeAt1(sp):.84,sad=s.sad,w=new T.Group(),v=new T.Group();w.position.y=ht+(lose?.12:.09);if(sad){I.wilt(sp);const pl=I.isPlant(s.key);sp.scale.y*=pl?.74:.9;sp.rotation.z=pl?.2:0;sp.position.y=pl?0:-.02}sp.scale.multiplyScalar(fit);v.add(sp);seed(i);v.rotation.y=rr(-.4,.5);w.add(v);t.add(w);t.userData.sp=v;t.userData.key=s.key;t.userData.sad=!!s.sad;sp.traverse(m=>{if(m.userData.joint)(t.userData.heads??=[]).push(m)});if(sad){(t.userData.heads||[]).forEach(h=>h.rotation.x=h.userData.rx=.5);noSnow(()=>t.add(bake(at(cloud([0,0,0],.3,'#a9a4cc',4),[.1,ht+tall+.65,.1],.3)),[-.2,.12,.4].map((x,j)=>{const m=ell(em('#a9c8f4',.6),[x,ht+tall+.25-j%2*.2,.15],[.03,.09,.03]);m.castShadow=false;return m}).reduce((g,m)=>(g.add(m),g),new T.Group())))}}
t.userData.ht=ht;t.userData.i=i;return t}
// ---- one coin for every 50 won, one little dung pile for every 100 lost
// a small swirl of dung, as quiet as a coin
const dung=()=>[mesh(turn([[0,0],[.2,.01],[.235,.07],[.2,.13],[.15,.14],[.17,.19],[.14,.245],[.095,.255],[.11,.3],[.075,.345],[.03,.4],[0,.43]],9),'#8a5f48',[0,0,0],1,[0,.3,.05]),ell('#a87a5c',[-.1,.1,.17],[.05,.02,.03]),ell('#a87a5c',[.06,.22,.13],[.035,.015,.02])].reduce((a,m)=>(a.add(m),a),new T.Group());
export function pieces(c,pnl,o={}){const g=new T.Group(),n=Math.min(72,globalThis.Rules.piecesOf(pnl)),P=[];for(const dx of[.42,-.42])CELLS.forEach((s,i)=>{if(!pond(c[i])&&!(c[i].k=='played'&&c[i].pot>120))P.push([(i*13+(dx>0?0:5))%36+(dx>0?0:40),i,dx])});P.sort((a,b)=>a[0]-b[0]);
P.slice(0,n).forEach(([,i,dx],k)=>{const s=CELLS[i],q=new T.Group(),y=heightOf(c[i],i)+.09;if(pnl>0)q.add(mesh(cyl(.33,.33,.1,14),em('#ffcf4a',.55),[0,.44,0],1,[1.4,0,.1]),mesh(cyl(.2,.2,.13,8),em('#fff3bd',.7),[0,.44,.015],1,[1.4,0,.1]));else noSnow(()=>q.add(dung()));q.rotation.y=((k*37)%9-4)*.09;q.position.set(s.x+dx,y,s.z+.66);q.scale.setScalar(o.lite?1.35:1);g.add(q)});return bake(g)}
// a finished session, merged into very few pieces for the month map
export function land(hands,o){const g=new T.Group(),{cells:c}=nightOf(hands);g.add(spot({},-1,o));c.forEach((s,i)=>g.add(spot(s,i,o)));g.add(pieces(c,o.pnl,o));g.traverse(m=>{m.userData.joint=0;if(m.isSprite)m.visible=false});setSeason(g,0);bake(g);setSeason(g,o.season);return g}
