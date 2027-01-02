// Seeds and spots: how the saved hands become a land. Pure rules, no 3D, so recording never waits for the 3D code.
import {ALL,kind} from './hands.js';import {strength,oldStrength} from './strength.js';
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
