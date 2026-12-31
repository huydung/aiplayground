// Rules of the mini game, with no drawing. A state is plain JSON; play() returns a new one, so saving and undo are copies.
// Numbers from public sources: points and shop prices from a Steam guide, piece odds from the Utah CS6510 rules page.
// Our own guesses, tune freely: START_COINS, STOCK, large chest coins, end bonus.
// kind: [name, points, what a match makes]
export const P={grass:['Grass',5,'bush'],bush:['Bush',20,'tree'],tree:['Tree',100,'hut'],hut:['Spirit hut',500,'house'],house:['Spirit house',1500,'shrine'],shrine:['Shrine',5000,'pagoda'],pagoda:['Pagoda',20000,'isle'],isle:['Floating isle',100000,'triple'],triple:['Triple isle',200000],
lantern:['Stone lantern',0,'gate'],gate:['Lantern gate',1000,'bell'],bell:['Bell tower',5000,'chest'],chest:['Treasure chest',10000,'bigchest'],bigchest:['Large chest',50000],rock:['Rock',0,'mountain'],mountain:['Mountain',1000,'bigchest'],
raccoon:['Raccoon',0],magpie:['Magpie',0],dew:['Dewdrop',0],gust:['Gust of wind',0]};
export const ODDS={grass:61,bush:15,tree:2,hut:1,dew:2,gust:3,raccoon:15,magpie:1};
export const PRICE={grass:50,bush:150,tree:400,hut:1500,dew:1500,gust:1000},UNDO=250;
const STOCK={grass:5,bush:3,tree:2,hut:1,dew:2,gust:2},START_COINS=2000,RESTOCK=750;
export const need=k=>k=='isle'?4:3;// the last step takes four
const NB=Array.from({length:36},(_,i)=>[i>5&&i-6,i<30&&i+6,i%6&&i-1,i%6<5&&i+1].filter(j=>j));// cell 0 is the basket, and false and 0 both drop out
const copy=s=>JSON.parse(JSON.stringify(s));
const rnd=s=>{s.seed=s.seed+0x6D2B79F5|0;let t=Math.imul(s.seed^s.seed>>>15,1|s.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const from=(s,l)=>l[Math.floor(rnd(s)*l.length)];
const draw=(s,w=ODDS)=>{let r=rnd(s)*Object.values(w).reduce((a,b)=>a+b);for(const k in w)if((r-=w[k])<0)return k;return'grass'};
const flood=(b,i,k)=>{const q=[i],seen=new Set(q);for(const c of q)for(const n of NB[c])if(!seen.has(n)&&b[n]?.k==k){seen.add(n);q.push(n)}return q};
export const blanks=s=>s.b.flatMap((p,i)=>i&&!p?[i]:[]);
const worth=p=>P[p.k][1]*(p.s?2:1);
export function fresh(seed,coins=START_COINS){const s={v:1,seed:seed|0,b:Array(36).fill(null),hand:[],store:null,coins,score:0,turns:0,stock:{...STOCK},over:false};
for(let t=0,n=0;n<17&&t<300;t++){const i=1+Math.floor(rnd(s)*35),k=draw(s,{grass:46,bush:22,tree:12,hut:4,house:1,rock:4,lantern:5,raccoon:6});if(!s.b[i]&&flood(s.b,i,k).length<3){s.b[i]={k,n:0};n++}}
s.hand=[draw(s)];return s}
// merge at one cell, again and again while the new piece matches too
function merge(s,i,ev){for(;;){const k=s.b[i]?.k,to=k&&P[k][2],g=to?flood(s.b,i,k):[];if(g.length<(to?need(k):1))return;for(const c of g)s.b[c]=null;s.b[i]={k:to,s:g.length>need(k)||undefined,n:s.turns};s.score+=worth(s.b[i]);ev.push({t:'merge',from:g.filter(c=>c!=i),was:k,at:i,k:to,s:s.b[i].s})}}
// animals with no way out fall asleep and become stone lanterns; the youngest one is where they merge
function settle(s,ev){const full=!blanks(s).length,dead=[];s.b.forEach((p,i)=>{if(p?.k=='magpie'&&full||p?.k=='raccoon'&&(full||!flood(s.b,i,'raccoon').some(c=>NB[c].some(n=>!s.b[n]||s.b[n].k=='magpie'))))dead.push(i)});
dead.sort((a,b)=>s.b[b].n-s.b[a].n);for(const i of dead){ev.push({t:'sleep',at:i,was:s.b[i].k});s.b[i]={k:'lantern',n:s.b[i].n}}for(const i of dead)if(s.b[i]?.k=='lantern')merge(s,i,ev)}
function walk(s,ev){const go=(i,l)=>{if(!l.length)return;const j=from(s,l);s.b[j]=s.b[i];s.b[i]=null;ev.push({t:'move',from:i,at:j})},all=k=>s.b.flatMap((p,i)=>p?.k==k?[i]:[]);
for(const i of all('magpie'))go(i,blanks(s));for(const i of all('raccoon'))go(i,NB[i].filter(n=>!s.b[n]))}
// a dewdrop becomes the piece that makes the most valuable match, or a rock
function dewAs(b,i){let best='rock',v=-1;for(const k of new Set(NB[i].map(n=>b[n]?.k))){if(!k||!P[k][2])continue;const n=flood(b,i,k).length;if(n<need(k))continue;const w=P[P[k][2]][1]*(n>need(k)?2:1);if(w>v){v=w;best=k}}return best}
const next=s=>{s.hand.shift();if(!s.hand.length)s.hand.push(draw(s))};
const finish=s=>{if(s.over||blanks(s).length||[...s.hand,s.store].includes('gust')||s.b.some(p=>p&&/chest/.test(p.k)))return;s.over=true;s.bonus=s.turns+Math.floor(s.score/500);s.coins+=s.bonus};
// a: {t:'tap',i} on the board or basket, {t:'buy',k}. Returns null when nothing can happen.
export function play(old,a){if(old.over)return null;const s=copy(old),ev=[],cur=s.hand[0];let turn=false;
if(a.t=='buy'){if(!(PRICE[a.k]<=s.coins)||!(s.stock[a.k]>0))return null;s.coins-=PRICE[a.k];s.stock[a.k]--;s.hand.unshift(a.k);return{s,ev,turn}}
const i=a.i,p=s.b[i];if(!Number.isInteger(i)||i<0||i>35)return null;
if(!i){const o=s.store;s.store=cur;if(o)s.hand[0]=o;else next(s);return{s,ev,turn}}
if(p&&/chest/.test(p.k)){const c=p.k=='chest'?from(s,[100,200]):from(s,[1000,1500,2000]);s.coins+=c;s.b[i]=null;ev.push({t:'open',at:i,was:p.k,coins:c});return{s,ev,turn}}
if(cur=='gust'){if(!p)return null;turn=true;ev.push({t:'gust',at:i,was:p.k});if(p.k=='raccoon'||p.k=='magpie')s.b[i]={k:'lantern',n:p.n};else if(p.k=='mountain')s.b[i]={k:'chest',n:s.turns};else{s.b[i]=null;s.score=Math.max(0,s.score-worth(p))}merge(s,i,ev);settle(s,ev)}
else{if(p)return null;turn=true;s.turns++;if(s.turns%RESTOCK==0)s.stock={...STOCK};const k=cur=='dew'?dewAs(s.b,i):cur;s.b[i]={k,n:s.turns};s.score+=P[k][1]*(cur!='dew');ev.push({t:'place',at:i,k});merge(s,i,ev);settle(s,ev);walk(s,ev)}
next(s);finish(s);return{s,ev,turn}}
