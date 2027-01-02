// Starts the real server on a throwaway folder and checks that no change is lost, doubled or readable without the password.
import assert from 'assert';import fs from 'fs';import os from 'os';import path from 'path';import http from 'http';import {spawn} from 'child_process';import {fileURLToPath} from 'url';
import {nameOf} from './names.js';import {ALL} from './hands.js';
assert.equal(new Set(ALL.map(nameOf)).size,169,'every starting hand has a spirit of its own');
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'river-')),PORT=4177,B=`http://localhost:${PORT}/api/`;
// a stand-in for GitHub that can be told to fail
let down=false,isPrivate=true;const repo={},git=http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c).on('end',()=>{const n=q.url.split('/contents/river-isles/')[1],[s,j]=down?[500,{}]:n?(repo[n]=Buffer.from(JSON.parse(b).content,'base64').toString(),[201,{}]):q.url.includes('/contents/')?[200,[]]:[200,{private:isPrivate}];r.writeHead(s);r.end(JSON.stringify(j))})}).listen(4178);
let srv;const up=async()=>{srv=spawn('node',['server.js'],{cwd:root,env:{...process.env,PORT,DATA_DIR:dir,GITHUB_TOKEN:'x',RIVER_BACKUP_REPO:'me/private',GITHUB_API_URL:'http://localhost:4178'},stdio:'ignore'});for(let i=0;i<50;i++){try{await fetch(B+'river/status');return}catch{await new Promise(r=>setTimeout(r,100))}}};
const J=(u,m,b,h)=>fetch(B+u,{method:m,headers:{'content-type':'application/json',...h},body:b&&JSON.stringify(b)}).then(async r=>({s:r.status,b:await r.json()}));
// opening tips: size of each range as in the guide, and hands saved with rule 2 keep the old meter
globalThis.Rules=(await import('./rules.js')).default;
{const{strength:S}=await import('./strength.js'),{ALL}=await import('./hands.js'),L=await import('./seeds.js'),c=k=>[{rank:k[0],suit:'a'},{rank:k[1],suit:k[2]=='s'?'a':'b'}];
const pct=p=>+(ALL.reduce((a,k)=>a+(S(...c(k),p)[1]?k[2]=='s'?4:k[2]?12:6:0),0)/13.26).toFixed(1);assert.deepEqual(['UTG','MP','CO','BTN','SB','BB'].map(pct),[12.1,16,24.9,40.9,47.8,24.9]);
const fold=(k,position,rule)=>L.seedsOf({card1:c(k)[0],card2:c(k)[1],position,rule,result:'skip',isVPIP:false});assert.deepEqual([fold('32s','BTN',2),fold('32s','BTN',3),fold('55','UTG',3),fold('55','MP',3)],[1,3,3,1])
// a tap on the land shows the hands behind it: every spot that is not empty names exactly the hands that made it
const hs=Array.from({length:60},(_,i)=>{const[card1,card2]=c(ALL[i*37%169]),p=i%6==4;return{id:i,card1,card2,position:'CO',rule:i<20?undefined:3,isVPIP:p,result:p?'fair-win':'skip',playRating:p?[1,3,5][(i-4)/6%3]:null}}),nt=L.nightOf(hs),K=i=>L.keyOf(hs[i]);
assert(nt.grown>3&&nt.sad);nt.cells.forEach(s=>s.k=='meadow'||assert.deepEqual(s.ids.map(K),s.seeds||s.from||[s.key]))}
try{await up();
assert.equal((await J('river/status','GET')).b.set,false);assert.equal((await J('river/setup','POST',{password:'abc'})).s,400);
const {b:{token}}=await J('river/setup','POST',{password:'secret1'}),t={'x-river-token':token};
assert.equal((await J('river/setup','POST',{password:'secret2'})).s,409);assert.equal((await J('river/login','POST',{password:'nope00'})).s,401);assert.equal((await J('river/login','POST',{password:'secret1'})).s,200);
for(const[u,m]of[['state','GET'],['file/hands.csv','GET'],['ops','POST'],['import','POST']])assert.equal((await J('river/'+u,m,m=='POST'?{}:null)).s,401);
assert.equal((await J('river/state','GET',null,{'x-river-token':token.replace(/.$/,c=>c=='0'?'1':'0')})).s,401);assert.equal((await J('river/file/auth.json','GET',null,t)).s,404);
const hand=(id,x)=>({id:'o'+id+Math.random(),t:'hand',p:{hand:{id,ts:id,result:'skip',isVPIP:false,bets:{},...x}}}),ops=o=>J('river/ops','POST',{ops:o},t),st=async()=>(await J('river/state','GET',null,t)).b.data;
const a=hand(100);{const{backup,...r}=(await ops([a])).b;assert.deepEqual(r,{ok:true,base:0,rev:1})};assert.equal((await ops([a])).b.rev,1);
await ops([hand(101,{isVPIP:true,result:'fair-win',note:'he said "no", twice'}),hand(100,{cell:4})]);let s=await st();assert.equal(s.pt2_hands.length,2);assert.equal(s.pt2_hands[0].cell,4);assert.equal(s.pt2_hands[1].num,2);
const e={id:'end1',t:'end',p:{pnl:-340,mood:'upset',date:'x',at:999}};await ops([e]);await ops([e,{...e,id:'end2'}]);s=await st();assert.equal(s.pt2_sessions.length,1);assert.equal(s.pt2_sessions[0].vpip,50);assert.equal(s.pt2_hands.length,0);
await ops([hand(101,{note:'late "edit", ok'})]);assert.equal((await ops([{id:'x',t:'import',p:{}}])).s,400);
// Poker God import: adds, never replaces
const pk=(await J('poker/signup','POST',{username:'tester',password:'password1'})).b.token;await J('poker/data','PUT',{_rev:0,pt2_sessions:[{id:1,dateMs:1,hands:[],pnl:5},{id:100,hands:[],pnl:0}]},{authorization:'Bearer '+pk});
assert.equal((await J('river/import','POST',{},t)).s,401);assert.equal((await J('river/import','POST',{},{...t,authorization:'Bearer '+pk})).b.sessions,1);
const before=await st();await new Promise(r=>setTimeout(r,1000));const csv=fs.readFileSync(dir+'/river/hands.csv','utf8');assert(csv.includes('"late ""edit"", ok"'));
// a crash that cuts the last line must not cost anything already saved
srv.kill('SIGKILL');fs.appendFileSync(dir+'/river/changes.jsonl','{"id":"cut","t":"ha');await up();assert.deepEqual(await st(),before);
await ops([hand(500)]);srv.kill('SIGKILL');await up();assert.equal((await st()).pt2_hands.length,1);
// backup: waits during a session, runs at its end, tells about failures, and can be tried again
const bs=async()=>{let b;do{await new Promise(r=>setTimeout(r,50));b=(await J('river/backup','GET',null,t)).b}while(b.busy);return b},now=Date.now();
assert.equal((await J('river/backup','POST',{})).s,401);assert.equal((await J('river/backup','GET')).s,401);
assert.equal((await J('river/backup','POST',{},t)).s,200);let b=await bs();assert.equal(b.waiting,0);assert(b.at>=now);assert.equal(repo['changes.jsonl'],fs.readFileSync(dir+'/river/changes.jsonl','utf8'));
await ops([hand(now)]);b=await bs();assert.equal(b.waiting,1);assert.equal(b.error,null);
down=true;await ops([{id:'end3',t:'end',p:{pnl:10,at:now}}]);b=await bs();assert.equal(b.waiting,2);assert(/500/.test(b.error));
srv.kill('SIGKILL');await up();assert(/500/.test((await bs()).error));assert.equal((await J('river/backup','POST',{},t)).s,502);
down=false;isPrivate=false;assert(/not private/.test((await J('river/backup','POST',{},t)).b.error));isPrivate=true;
assert.equal((await J('river/backup','POST',{},t)).b.backup.waiting,0);assert((await bs()).error===null&&repo['changes.jsonl'].includes('end3'));
const l=(await ops([{id:'late',t:'session',p:{sid:100,patch:{note:'x'}}}])).b.backup;assert(l.busy);b=await bs();assert.equal(b.waiting,0);assert(repo['changes.jsonl'].includes('late'));
console.log('River Isles: all save checks passed')}
finally{git.close();git.closeAllConnections();srv?.kill('SIGKILL');fs.rmSync(dir,{recursive:true,force:true})}
