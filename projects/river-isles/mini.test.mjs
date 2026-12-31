// Run after changing mini.js: node projects/river-isles/mini.test.mjs
import assert from 'assert';import {fresh,play,P,ODDS,blanks} from './mini.js';
const S=(rows,cur,x={})=>{const M={g:'grass',b:'bush',t:'tree',i:'isle',r:'raccoon',m:'magpie',l:'lantern',o:'rock',M:'mountain',h:'hut',c:'chest',C:'gate'};let n=0;return{...fresh(1),score:0,b:[...rows.join('')].map(c=>M[c]?{k:M[c],n:n++}:null),hand:[cur],...x}},E='......',tap=(s,i)=>play(s,{t:'tap',i}),k=(r,i)=>r.s.b[i]?.k;
let r=tap(S(['.gg...',E,E,E,E,E],'grass'),3);assert.equal(k(r,3),'bush');assert.equal(k(r,1),undefined);assert.equal(r.s.score,25);
r=tap(S(['.g....','..g...',E,E,E,E],'grass'),3);assert.equal(k(r,3),'grass');// diagonals do not count
r=tap(S(['.gg...','...bb.',E,E,E,E],'grass'),3);assert.equal(k(r,3),'tree');// chain
r=tap(S(['.ggg..',E,E,E,E,E],'grass'),4);assert.equal(r.s.b[4].s,true);assert.equal(r.s.score,45);// super piece, double
r=tap(S(['.ii...',E,E,E,E,E],'isle'),3);assert.equal(k(r,3),'isle');r=tap(S(['.iii..',E,E,E,E,E],'isle'),4);assert.equal(k(r,4),'triple');
r=tap(S(['.gg...','...tt.',E,E,E,E],'dew'),3);assert.equal(k(r,3),'hut');r=tap(S([E,E,E,E,E,E],'dew'),9);assert.equal(k(r,9),'rock');r=tap(S(['.oo...',E,E,E,E,E],'dew'),3);assert.equal(k(r,3),'mountain');
// a raccoon walks one step, a trapped one sleeps, three asleep together make a gate where the youngest was
r=tap(S([E,E,'..r...',E,E,E],'grass'),35);assert([8,13,15,20].some(i=>k(r,i)=='raccoon')&&!r.s.b[14]);
r=tap(S(['.....r','....t.',E,E,E,E],'tree'),4);assert.equal(k(r,11),'raccoon');r=tap(S(['.....r','.....t',E,E,E,E],'tree'),4);assert.equal(k(r,5),'lantern');
r=tap(S(['...rrr','...ttg',E,E,E,E],'hut'),2);assert.equal(k(r,5),'gate');assert.equal(k(r,3),undefined);
r=tap(S(['.....r','.....m',E,E,E,E],'tree'),4);assert.equal(r.ev.some(e=>e.t=='sleep'),false);// the magpie beside it can fly off
// wind
r=tap(S([E,E,'..r...',E,E,E],'gust'),14);assert.equal(k(r,14),'lantern');assert.equal(k(tap(S([E,'M.....',E,E,E,E],'gust'),6),6),'chest');assert.equal(tap(S([E,E,E,E,E,E],'gust'),9),null);
r=tap(S(['.h....',E,E,E,E,E],'gust',{score:900}),1);assert.equal(r.s.score,400);assert.equal(r.s.b[1],null);
// basket, shop, chests
r=tap(S([E,E,E,E,E,E],'bush'),0);assert.equal(r.s.store,'bush');assert.equal(r.s.hand.length,1);r=tap(S([E,E,E,E,E,E],'bush',{store:'tree'}),0);assert.deepEqual([r.s.store,r.s.hand[0]],['bush','tree']);
r=play(S([E,E,E,E,E,E],'bush'),{t:'buy',k:'gust'});assert.deepEqual([r.s.hand,r.s.coins],[['gust','bush'],1000]);assert.equal(play(r.s,{t:'buy',k:'hut'}),null);
r=tap(S(['.c....',E,E,E,E,E],'grass'),1);assert(r.s.coins>2000&&!r.s.b[1]&&r.s.hand[0]=='grass');
// full board: the game ends, unless animals falling asleep make room
const F=['.gbgbg','bgbgbg','gbgbgb','bgbgbg','gbgbgb'];r=tap(S([...F,'bgbgb.'],'hut'),35);assert.equal(r.s.over,true);assert.equal(tap(r.s,1),null);
r=tap(S([...F,'bgrrr.'],'hut'),35);assert.equal(r.s.over,false);assert.equal(k(r,34),'gate');assert.equal(tap(S([...F,'bgbgb.'],'hut',{store:'gust'}),35).s.over,false);
// odds, and many random games: always finite, never a leftover match or a broken board
assert.equal(Object.values(ODDS).reduce((a,b)=>a+b),100);let turns=[];
for(let g=0;g<200;g++){let s=fresh(g*7919+1),n=0;while(!s.over){const b=blanks(s),full=s.b.flatMap((p,i)=>p?[i]:[]),c=s.b.findIndex(p=>p&&/chest/.test(p.k));let i=c>0?c:s.hand[0]=='gust'?full[n%full.length]:b.length?b[(n*31+g)%b.length]:0;const q=tap(s,i);assert(q,'stuck at '+JSON.stringify(s));const w=JSON.stringify(s);s=q.s;assert.equal(JSON.stringify(s)==w,false);assert(s.b[0]===null&&s.b.length==36&&s.hand.length>=1&&s.b.every(p=>!p||P[p.k]));assert(++n<5000)}turns.push(s.turns)}
console.log('Mini game rules passed. Random play lasts about',turns.sort((a,b)=>a-b)[100],'turns')
