// Checks the save rules against a running LOCAL server (it creates a throwaway account).
import assert from 'assert';
const B=(process.argv[2]||'http://localhost:3000')+'/api/',J=(u,m,b,t)=>fetch(B+u,{method:m,headers:{'content-type':'application/json',...(t&&{authorization:'Bearer '+t})},body:b&&JSON.stringify(b)}).then(async r=>({s:r.status,b:await r.json()}));
const u='t'+Date.now();const {b:{token:t}}=await J('poker/signup','POST',{username:u,password:'password1'});
assert.equal((await J('river/state','GET')).s,401);
let r=await J('poker/data','PUT',{_rev:0,pt2_sessions:[{id:1,hands:[],pnl:5}],pt2_quiz:{a:1}},t);assert.equal(r.s,200);
const hand=(id,x)=>({id:'o'+id+Math.random(),t:'hand',p:{hand:{id,ts:id,result:'skip',isVPIP:false,bets:{},...x}}});
const a=hand(100);r=await J('river/ops','POST',{ops:[a]},t);assert.equal(r.s,200);assert.deepEqual([r.b.base,r.b.rev],[1,2]);
r=await J('river/ops','POST',{ops:[a]},t);assert.equal(r.b.rev,2);
r=await J('river/ops','POST',{ops:[hand(101,{isVPIP:true,result:'fair-win'}),hand(100,{cell:4})]},t);
let s=(await J('river/state','GET',null,t)).b;assert.equal(s.data.pt2_hands.length,2);assert.equal(s.data.pt2_hands[0].cell,4);assert.equal(s.data.pt2_hands[1].num,2);assert.equal(s.data.pt2_quiz.a,1);
// stale Poker God tab is refused, a fresh one sees the hands
assert.equal((await J('poker/data','PUT',{_rev:1,pt2_hands:[]},t)).s,409);
const e={id:'end1',t:'end',p:{pnl:-340,mood:'upset',date:'x',at:999}};await J('river/ops','POST',{ops:[e]},t);await J('river/ops','POST',{ops:[e,{...e,id:'end2'}]},t);
s=(await J('river/state','GET',null,t)).b.data;assert.equal(s.pt2_sessions.length,2);assert.equal(s.pt2_sessions[0].pnl,-340);assert.equal(s.pt2_hands.length,0);assert.equal(s.pt2_sessions[0].vpip,50);
await J('river/ops','POST',{ops:[hand(101,{note:'late'})]},t);s=(await J('river/state','GET',null,t)).b.data;assert.equal(s.pt2_sessions[0].hands[1].note,'late');assert.equal(s.pt2_hands.length,0);
assert.equal((await J('river/ops','POST',{ops:[{id:'x',t:'drop',p:{}}]},t)).s,400);
console.log('API OK');
