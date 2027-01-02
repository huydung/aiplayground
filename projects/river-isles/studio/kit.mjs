// Shared parts for the sculptures: leaves by direction, flowers, crowns, eyes, birds.
import {Model,Sculpt,V,R,rr,hex,mix,ss,clamp,noise,curve,rot,app} from './sculpt.mjs';
export const K=[1,-1],T=Math.PI*2,ring=(n,f,o=0)=>{for(let i=0;i<n;i++)f(i/n*T+o,i,i/n)},dir=(a,e)=>[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
// a leaf at p that points to compass angle a and rises by e; bend<0 droops, >0 curls up
export const lf=(m,p,a,e,l,w,c,o)=>m.leaf(p,dir(a,e),dir(a,e+Math.PI/2),l,w,c,o);
// turn and move what was added since `from`: rx tips it forward, then ry turns it
export const place=(m,from,p,rx=0,ry=0,s=1,rz=0)=>{const A=rot(rx,0,rz),B=rot(0,ry,0);return m.xf(from,q=>V.add(p,app(B,app(A,V.mul(q,s)))))};
export const SH={point:t=>Math.sin(Math.PI*(t*.94+.06)**.75)**.9*(1-t**6),blade:t=>t<.15?.55+t*3:(1-((t-.15)/.85)**2.2),round:t=>Math.sqrt(Math.max(0,1-(t*1.72-.72)**2))*(t<.1?.55+t*4.5:1),heart:t=>t<.12?.8+t*1.6:Math.cos((t-.12)/.88*1.57)**.75,petal:t=>t<.05?.3:Math.sin(Math.PI*(t*.86+.07))**.55*(t>.97?.45:1),spoon:t=>.22+.78*Math.sin(Math.PI*clamp(t*1.06-.12))**.8};
// tint along a leaf: foot colour to tip colour
export const grad=(a,b,c)=>(t,s)=>c?t<.5?mix(a,b,t*2):mix(b,c,t*2-1):mix(a,b,t);
export const stem=(m,P,r,c='#6f9f4c',o={})=>m.tube(P.map((p,i)=>[p[0],p[1],p[2],p[3]??r*(1-.3*i/(P.length-1))]),o.n||4,c,{seg:o.seg??4,tile:'blade',cls:1,wind:.25,...o});
// flat star flower of n petals, 2n facets, middle slightly sunk
export const star=(m,p,nrm,r,n,c,mid,o={})=>{const s=V.norm(V.cross(nrm,Math.abs(nrm[1])>.9?[1,0,0]:[0,1,0])),u=V.cross(s,nrm),q=o.turn??R()*3,e=m.put(V.add(p,nrm,-r*.12),'petal',[.5,0],mid,o),id=[];for(let i=0;i<n*2;i++){const a=i/n/2*T+q,k=i%2?r*(o.in??.42):r;id.push(m.put(V.add(V.add(V.add(p,s,Math.cos(a)*k),u,Math.sin(a)*k),nrm,i%2?0:r*(o.lift??.12)),'petal',[.5+(i%2?.2:0),i%2?.5:1],c,o))}for(let i=0;i<n*2;i++)m.tri(e,id[i],id[(i+1)%(n*2)])};
// grass or reed blades from a small foot
export const tuft=(m,n,r,l,w,lo,hi,o={})=>ring(n,(a,i)=>{const d=r*Math.sqrt(R());lf(m,[(o.x||0)+Math.sin(a*2.4)*d,o.y||0,(o.z||0)+Math.cos(a*2.4)*d],a*2.4+rr(-.4,.4),o.e??rr(1.0,1.4),l*rr(.65,1.1),w,grad(lo,hi),{tile:'blade',shape:SH.blade,bend:-rr(.2,.9),seg:o.seg||3,cls:1,wind:.5,fold:.35,...o})});
export const pebble=(m,p,r,c,o={})=>m.ball(p,r,a=>mix(mix(c,'#57506a',.35),c,ss(-.5,.5,a[1])),{n:1,tile:'rock',jit:.22,cutY:-.45,...o});
// a soft mound of earth, sand or moss to stand on
export const mound=(m,rx,h,rz,c,tile='sand',o={})=>{const n=o.n||11;m.lathe([[1.02,0],[.9,.45*h],[.6,.85*h],[0,h]],n,t=>mix(mix(c,'#6a4a5a',.28),c,ss(0,.6,t)),{tile,sx:rx,sz:rz,rf:a=>1+.09*Math.sin(a*3+1)+.06*Math.sin(a*5),...o})};
// a tree or bush crown: clouds of leaves melted together, light on top, loose leaves breaking the outline
export function crown(m,P,lo,hi,o={}){const y0=Math.min(...P.map(p=>p[1]-p[3])),y1=Math.max(...P.map(p=>p[1]+p[3]*.8)),sq=o.sq??.8,W=p=>(o.wind??.3)*(.3+.7*ss(y0,y1,p[1]));const S=new Sculpt({sym:false,tris:o.tris||700,res:o.res||48,k:o.k??.07,tile:'dab',cls:o.cls??2,s:o.s||1.5,len:.0012,wind:W,warp:p=>(noise(p[0]*7+9,p[1]*7,p[2]*7)-.5)*(o.rough??.17),shade:(p,n,c)=>{let bl=0;for(const q of P)bl=Math.max(bl,ss(-.55,.9,(p[1]-q[1])/(q[3]*sq))*(1-ss(.1,.35,Math.abs(V.len([(p[0]-q[0])/q[3],(p[1]-q[1])/(q[3]*sq),(p[2]-q[2])/q[3]])-1))));return mix(mix(lo,hi,ss(y0,y1,p[1])*.45+bl*.55),o.warm||'#fff3a0',ss(.45,1,n[1])*.14)}});
P.forEach(p=>S.ell(lo,p.slice(0,3),[p[3],p[3]*(p[4]||sq),p[3]]));m.take(S);
const on=(o2={})=>{const p=P[R()*P.length|0],a=o2.a??R()*T,e=o2.e??rr(-.35,1.35),d=dir(a,e),s=sq*p[3];let q=[p[0]+d[0]*p[3],p[1]+d[1]*s,p[2]+d[2]*p[3]];for(let j=0;j<7;j++)q=V.add(q,S.grad(q),-S.d(q));return[q,S.grad(q)]};
for(let i=0;i<(o.loose??70);i++){const[q,n]=on(),t=V.norm(V.add(V.cross(n,[R()-.5,R()-.5,R()-.5]),n,.45)),L=(o.leaf||.13)*rr(.7,1.2);m.leaf(V.add(q,n,-.02),t,n,L,L*(o.lw||.42),mix(mix(lo,hi,ss(y0,y1,q[1])+rr(-.1,.35)),'#fff3a0',.1),{tile:'leaf',cls:o.cls??2,seg:2,bend:-.6,fold:.3,wind0:W(q),wind:.35})}S.on=on;return S}
export const trunk=(o={})=>new Sculpt({sym:false,tris:520,k:.1,res:66,tile:'bark',s:1.1,wind:p=>.2*ss(.9,2,p[1]),warp:p=>(noise(p[0]*9,p[1]*2.4,p[2]*9)-.5)*.045,...o,shade:(p,n,c)=>mix(mix(mix(c,'#40303e',.45),c,ss(0,.5,p[1])),o.top||'#d0ab86',ss(.1,.9,n[1]+.3)*.35)});
// two eyes on a mirrored head: dark, wet, with a light spot
export const eyes=(m,p,r,o={})=>K.forEach(k=>m.ball([p[0]*k,p[1],p[2]],[r*.85,r,r*.7],'#ffffff',{tile:'eye',n:1,cls:3,rot:[o.rx||0,(o.ry??.9)*k,0],uv:a=>[.5+a[0]*.5,.5+a[1]*.5],...o}));
// a rose, peony or bud: petals wound around a heart. size s, n petals
export const rose=(m,p,s,a,b,c,rx,ry,o={})=>{const f=m.n,n=o.n||13;for(let i=0;i<n;i++){const t=i/(n-1),q=i*2.4,r=s*(.06+.3*t);lf(m,[Math.sin(q)*r*.5,s*.1*(1-t),Math.cos(q)*r*.5],q,1.5-1.0*t*t,s*(.62+.28*t),s*(.2+.3*t),grad(mix(a,b,1-t),mix(b,c,t*.8),mix(b,c,t)),{tile:'petal',shape:SH.petal,bend:.75-1.35*t,seg:3,cup:.1,fold:.42,wind0:o.w||0,thin:1,...o})}place(m,f,p,rx,ry)};
// wings, tail and beak for birds. body coordinates: see beasts.mjs
export const feathers=(m,L,o)=>L.forEach(([p,d,n,l,w,c])=>m.leaf(p,d,n,l,w,Array.isArray(c)&&c.length==2?grad(c[0],c[1]):c,{tile:'plume',shape:t=>t<.1?.55+t*3:(1-t**4)**.7*.95+.05,bend:0,fold:.18,seg:3,thin:1,...o}));
