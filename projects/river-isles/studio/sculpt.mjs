// The studio runs on a computer, never on the phone. It sculpts soft shapes, cuts them down to few clean facets,
// adds leaves and petals, works out soft shade in the corners, and hands the result to bake.mjs.
export const V={add:(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],len:a=>Math.hypot(a[0],a[1],a[2]),cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},mixn=(a,b,t)=>a+(b-a)*t;
let st=1;export const seed=s=>{st=s},R=()=>{st|=0;st=st+0x6D2B79F5|0;let t=Math.imul(st^st>>>15,1|st);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+R()*(b-a);
export const hex=c=>Array.isArray(c)?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),mix=(a,b,t)=>V.lerp(hex(a),hex(b),clamp(t));
// rotation matrix from Euler angles, applied x, then y, then z
export const rot=(x=0,y=0,z=0)=>{const[a,b,c,d,e,f]=[Math.cos(x),Math.sin(x),Math.cos(y),Math.sin(y),Math.cos(z),Math.sin(z)];return[[c*e,b*d*e-a*f,a*d*e+b*f],[c*f,b*d*f+a*e,a*d*f-b*e],[-d,b*c,a*c]]};
export const app=(m,p)=>m.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]),appT=(m,p)=>[0,1,2].map(i=>m[0][i]*p[0]+m[1][i]*p[1]+m[2][i]*p[2]);
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);const m=mixn,h=hash;return m(m(m(h(i,j,k),h(i+1,j,k),a),m(h(i,j+1,k),h(i+1,j+1,k),a),b),m(m(h(i,j,k+1),h(i+1,j,k+1),a),m(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),c)};
// a smooth curve through points; every point may carry a radius as 4th number
export const curve=(P,n)=>{const o=[],m=P.length-1,g=i=>P[clamp(i,0,m)];for(let i=0;i<=n;i++){const t=i/n*m,k=Math.min(m-1,Math.floor(t)),f=t-k,a=g(k-1),b=g(k),c=g(k+1),d=g(k+2);o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f)))}return o};

// ---- a model = a list of pieces: {P,N?,UV,C,T,tile,cls,emit,wind,bone,bw}
export class Model{
constructor(){this.v=[];this.t=[];this.bones=[]}
bone(name,pivot,o={}){this.bones.push({name,p:pivot,...o});return this.bones.length}
// one vertex: position, tile position 0..1, colour
put(p,tile,uv,c,o){this.v.push({p,tile,uv,c:hex(c),cls:o.cls||0,emit:o.emit||0,wind:typeof o.wind=='function'?o.wind(p):o.wind||0,bone:o.bone||0,bw:o.bw===undefined?1:typeof o.bw=='function'?o.bw(p):o.bw,ao:o.ao??1,thin:o.thin});return this.v.length-1}
tri(a,b,c){this.t.push([a,b,c])}quad(a,b,c,d){this.t.push([a,b,c],[a,c,d])}
// move everything added since `from`
xf(from,f){for(let i=from;i<this.v.length;i++)this.v[i].p=f(this.v[i].p);return this}
get n(){return this.v.length}
copy(a,b,ta,tb,f,g=x=>x){const o=this.v.length-a;for(let i=a;i<b;i++){const q=this.v[i];this.v.push(g({...q,p:f(q.p)}))}for(let i=ta;i<tb;i++)this.t.push(this.t[i].map(x=>x+o).reverse())}
// a ring tube through a curve, points [x,y,z,r]; n sides; flat=[sx,sy] squeezes it
tube(P,n,c,o={}){const pts=o.seg?curve(P,o.seg):P,m=pts.length,rows=[];let up=o.up||null;for(let i=0;i<m;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(m-1,i+1)],d=V.norm(V.sub(b,a));if(!up||o.fix)up=Math.abs(d[1])<.97?[0,1,0]:[0,0,1];const s=V.norm(V.cross(d,up)),u=V.cross(s,d);up=u;const t=i/(m-1),row=[];for(let j=0;j<=n;j++){const g=j/n*Math.PI*2+(o.twist||0)*t,r=(pts[i][3]??o.r??.05)*(o.rf?o.rf(g,t):1),x=Math.cos(g)*r*(o.sx||1),y=Math.sin(g)*r*(o.sy||1);row.push(this.put(V.add(V.add(pts[i],s,x),u,y),o.tile||'plain',[o.u?o.u(j/n):Math.abs(j/n*2-1),o.vr?t*o.vr%1:t],typeof c=='function'?c(t,g):c,{...o,wind:typeof o.wind=='function'?o.wind:(o.wind||0)*(o.windFlat?1:t),bw:typeof o.bw=='function'?o.bw(pts[i],t):o.bw}))}rows.push(row)}
for(let i=0;i<m-1;i++)for(let j=0;j<n;j++)this.quad(rows[i][j],rows[i][j+1],rows[i+1][j+1],rows[i+1][j]);
if(!o.open)for(const[i,f]of[[0,1],[m-1,0]])if((pts[i][3]??o.r??.05)>.004){const t=i?1:0,k=o.cap||0,a=pts[i],q=pts[i?i-1:1],d=V.norm(V.sub(a,q)),r=pts[i][3]??o.r;const e=this.put(V.add(a,d,r*k),o.tile||'plain',[.5,t],typeof c=='function'?c(t,0):c,{...o,wind:typeof o.wind=='function'?o.wind:(o.wind||0)*(o.windFlat?1:t),bw:typeof o.bw=='function'?o.bw(a,t):o.bw});for(let j=0;j<n;j++)f?this.tri(rows[i][j+1],rows[i][j],e):this.tri(rows[i][j],rows[i][j+1],e)}return this}
// turned shape: profile [[radius,y],..]
lathe(prof,n,c,o={}){const m=prof.length,rows=[],f=o.at||(p=>p);prof.forEach(([r,y],i)=>{const row=[];for(let j=0;j<=n;j++){const a=j/n*Math.PI*2+(o.turn||0),k=r*(o.rf?o.rf(a,i/(m-1)):1);row.push(this.put(f([Math.sin(a)*k*(o.sx||1),y+(o.yf?o.yf(a,i/(m-1)):0),Math.cos(a)*k*(o.sz||1)]),o.tile||'plain',[o.ur?j/n*o.ur%1.0001:Math.abs(j/n*2-1),i/(m-1)],typeof c=='function'?c(i/(m-1),a):c,o))}rows.push(row)});for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){if(prof[i+1][0]>1e-4)this.tri(rows[i][j],rows[i+1][j+1],rows[i+1][j]);if(prof[i][0]>1e-4)this.tri(rows[i][j],rows[i][j+1],rows[i+1][j+1])}return this}
// a leaf or petal: starts at p, runs along d, its face looks along n. w(t) = half width, bend lifts or drops it, fold makes the V
leaf(p,d,n,len,w,c,o={}){d=V.norm(d);let s=V.norm(V.cross(d,n));n=V.cross(s,d);const k=o.seg||3,wf=o.shape||(t=>Math.sin(Math.PI*Math.min(1,t*.93+.07))**.8),rows=[];let q=[...p],dd=d,nn=n;const tile=o.tile||'leaf',cf=typeof c=='function'?c:()=>c,wd=(o.wind||0);
for(let i=0;i<=k;i++){const t=i/k,a=(o.bend||0)/k,W=w*wf(t),O=t2=>({thin:1,...o,wind:(o.wind0||0)+wd*t2});if(i){const m=rot2(dd,nn,a);dd=m[0];nn=m[1];q=V.add(q,dd,len/k)}const e=(o.fold??.25)*W,cu=(o.cup||0)*W;
if(W<.002){rows.push([this.put(q,tile,[.5,t],cf(t,0),O(t))])}else{const l=V.add(V.add(q,s,-W),nn,e+cu),r=V.add(V.add(q,s,W),nn,e+cu);rows.push([this.put(l,tile,[.03,t],cf(t,-1),O(t)),this.put(q,tile,[.5,t],cf(t,0),O(t)),this.put(r,tile,[.97,t],cf(t,1),O(t))])}}
for(let i=0;i<k;i++){const a=rows[i],b=rows[i+1];if(a.length==3&&b.length==3){this.quad(a[0],a[1],b[1],b[0]);this.quad(a[1],a[2],b[2],b[1])}else if(a.length==3){this.tri(a[0],a[1],b[0]);this.tri(a[1],a[2],b[0])}else if(b.length==3){this.tri(a[0],b[1],b[0]);this.tri(a[0],b[2],b[1])}}return this}
// a flat picture, like a wing: corners in 3D, a whole tile on it
card(P,tile,c,o={},uv=[[0,0],[1,0],[1,1],[0,1]]){const i=P.map((p,j)=>this.put(p,tile,uv[j],c,{...o,wind:o.winds?o.winds[j]:o.wind,bw:o.bws?o.bws[j]:o.bw}));for(let j=1;j<i.length-1;j++)this.tri(i[0],i[j],i[j+1]);return this}
// a smooth round ball with few facets (subdivided icosahedron, so no visible poles)
ball(p,r,c,o={}){const[P,F]=ICO[o.n??1],q=Array.isArray(r)?r:[r,r,r],m=o.rot&&rot(...o.rot),base=this.v.length,j=o.jit||0;for(const a of P){const k=1+(j?(R()-.5)*j:0);let v=[a[0]*q[0]*k,a[1]*q[1]*k,a[2]*q[2]*k];if(o.cutY!==undefined)v[1]=Math.max(v[1],o.cutY*q[1]);if(m)v=app(m,v);this.put(V.add(p,v),o.tile||'plain',o.uv?o.uv(a):[Math.abs(Math.atan2(a[0],a[2])/Math.PI),a[1]*.49+.5],typeof c=='function'?c(a):c,o)}for(const f of F)this.tri(base+f[0],base+f[1],base+f[2]);return this}
// take in a finished sculpture
take(S){const r=S.mesh(),o=S.o;for(const f of r.t){const M=S.p[f.m]||S.paints[f.m-1000],id=f.v.map(i=>{const k=i+'|'+f.m;return r.map[k]??=(()=>{const p=r.v[i],n=r.n[i],s=M.o.s??1.6;let c=hex(M.c);if(M.o.shade)c=hex(M.o.shade(p,n,c));if(o.shade)c=hex(o.shade(p,n,c));const u=fold((p[0]*.75*(p[0]<0?-1:1)+p[2])*s+.13),w=fold((p[1]+p[2]*.22)*s);return this.put(p,M.o.tile||o.tile||'plain',M.o.uv?M.o.uv(p,n):[u,w],c,{...o,...M.o,...(S.rig?S.rig(p,f.m):{})})})()});this.t.push(id)}return this}
}
const fold=x=>{x=Math.abs(x)%2;return .04+.92*(x>1?2-x:x)};
const rot2=(d,n,a)=>{const c=Math.cos(a),s=Math.sin(a);return[V.add(V.mul(d,c),n,s),V.add(V.mul(n,c),d,-s)]};
const ICO=[];{const g=(1+Math.sqrt(5))/2;let P=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(V.norm),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];for(let k=0;k<4;k++){ICO.push([P,F]);const m={},Q=[...P],N=[],md=(a,b)=>m[a<b?a+','+b:b+','+a]??=Q.push(V.norm(V.add(Q[a],Q[b])))-1;for(const[a,b,c]of F){const x=md(a,b),y=md(b,c),z=md(c,a);N.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}P=Q;F=N}}

// ---- soft sculpting: shapes that melt into each other, then few facets
const sEll=(c,r,m)=>{const mr=Math.min(...r);return p=>{let q=V.sub(p,c);if(m)q=appT(m,q);const a=Math.hypot(q[0]/r[0],q[1]/r[1],q[2]/r[2]),b=Math.hypot(q[0]/r[0]**2,q[1]/r[1]**2,q[2]/r[2]**2);return b<1e-9?-mr:a*(a-1)/b}};
const sCone=(a,b,ra,rb,f)=>{const d=V.sub(b,a),L=V.dot(d,d)||1e-9;return p=>{const q=V.sub(p,a),t=clamp(V.dot(q,d)/L);const x=q[0]-d[0]*t,y=q[1]-d[1]*t,z=q[2]-d[2]*t;return(f?Math.hypot(x*f[0],y*f[1],z*f[2])/Math.max(...f):Math.hypot(x,y,z))-(ra+(rb-ra)*t)}};
export class Sculpt{
constructor(o={}){this.o={tris:900,k:.1,res:64,sym:true,...o};this.p=[];this.paints=[]}
_(d,c,o={}){this.p.push({d,c,o,k:o.k??this.o.k,cut:o.cut});return this}
// o.m mirrors a shape to the other side
ell(c,p,r,o={}){r=Array.isArray(r)?r:[r,r,r];const go=k=>this._(sEll([p[0]*k,p[1],p[2]],r,o.rot&&rot(o.rot[0],(o.rot[1]||0)*k,(o.rot[2]||0)*k)),c,o);go(1);if(o.m)go(-1);return this}
limb(c,P,o={}){const pts=o.seg?curve(P,o.seg):P,go=k=>{const q=pts.map(a=>[a[0]*k,a[1],a[2],a[3]]);let i0=0;const L=[];for(;i0<q.length-1;i0++)L.push(sCone(q[i0],q[i0+1],q[i0][3],q[i0+1][3],o.f));const kk=o.ik??.03;this._(p=>{let d=1e9;for(const f of L){const e=f(p),h=Math.max(kk-Math.abs(d-e),0)/kk;d=Math.min(d,e)-h*h*kk*.25}return d},c,o)};go(1);if(o.m)go(-1);return this}
shape(c,f,o={}){return this._(f,c,o)}
// recolour where test(p,n) says so; later paints win
paint(c,test,o={}){this.paints.push({c,test,o});return this}
d(p){let d=1e9;for(const s of this.p){const e=s.d(p),k=s.k;if(s.cut){const h=Math.max(k-Math.abs(-d-e),0)/k;d=-(Math.min(-d,e)-h*h*k*.25);continue}if(e-d>k)continue;const h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25}return this.o.warp?d+this.o.warp(p):d}
near(p){let b=0,m=1e9;this.p.forEach((s,i)=>{const e=Math.abs(s.cut?s.d(p):s.d(p))-(s.o.bias||0);if(s.o.ghost)return;if(e<m){m=e;b=i}});return b}
grad(p){const e=.004;return V.norm([0,1,2].map(i=>{const a=[...p],b=[...p];a[i]+=e;b[i]-=e;return this.d(a)-this.d(b)}))}
mesh(){const{tris,res,sym}=this.o,B=this.o.box||this.bounds(),h=Math.max(...[0,1,2].map(i=>B[1][i]-B[0][i]))/res;
const o=[sym?-h/2:B[0][0]-h*1.5,B[0][1]-h*1.5,B[0][2]-h*1.5],n=[0,1,2].map(i=>Math.ceil((B[1][i]+h*1.5-o[i])/h)+1),id=(i,j,k)=>i+n[0]*(j+n[1]*k),F=new Float32Array(n[0]*n[1]*n[2]);
for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)F[id(i,j,k)]=this.d([o[0]+i*h,o[1]+j*h,o[2]+k*h]);
const C=new Int32Array(F.length).fill(-1);let v=[];for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let c=0,s=[0,0,0];const g=(a,b,c)=>F[id(i+a,j+b,k+c)];for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(const[p,q]of[[[0,a,b],[1,a,b]],[[a,0,b],[a,1,b]],[[a,b,0],[a,b,1]]]){const x=g(...p),y=g(...q);if(x<0!=y<0){const t=x/(x-y);for(let l=0;l<3;l++)s[l]+=p[l]+(q[l]-p[l])*t;c++}}if(!c)continue;let p=[o[0]+(i+s[0]/c)*h,o[1]+(j+s[1]/c)*h,o[2]+(k+s[2]/c)*h];for(let z=0;z<2;z++){const gr=this.grad(p);p=V.add(p,gr,-clamp(this.d(p),-h*.5,h*.5))}if(sym&&i==0)p[0]=0;else if(sym)p[0]=Math.max(p[0],h*.05);C[id(i,j,k)]=v.length;v.push(p)}
const t=[];const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?t.push([a,b,c],[a,c,d]):t.push([a,c,b],[a,d,c])};
for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){const a=F[id(i,j,k)]<0;if(a!=F[id(i+1,j,k)]<0)Q(C[id(i,j-1,k-1)],C[id(i,j,k-1)],C[id(i,j,k)],C[id(i,j-1,k)],a);if(i&&a!=F[id(i,j+1,k)]<0)Q(C[id(i-1,j,k-1)],C[id(i-1,j,k)],C[id(i,j,k)],C[id(i,j,k-1)],a);if(i&&a!=F[id(i,j,k+1)]<0)Q(C[id(i-1,j-1,k)],C[id(i,j-1,k)],C[id(i,j,k)],C[id(i-1,j,k)],a)}
let T=t.map(f=>{const p=V.mul(V.add(V.add(v[f[0]],v[f[1]]),v[f[2]]),1/3);let m=this.near(p);if(this.paints.length){const g=this.grad(p);this.paints.forEach((q,i)=>{if(q.test(p,g,m))m=1000+i})}return{v:f,m}});
const r=reduce(v,T,sym?tris/2:tris,{sym,len:this.o.len??.0008,edge:this.o.edge??.25});v=r.v;T=r.t;
if(sym){const m=v.map((p,i)=>p[0]==0?i:v.push([-p[0],p[1],p[2]])-1);T=T.concat(T.map(f=>({m:this.flip?.(f.m)??f.m,v:[m[f.v[0]],m[f.v[2]],m[f.v[1]]]})))}
return{v,t:T,n:v.map(p=>this.grad(p)),map:{}}}
bounds(){// find the box by sampling coarsely
const S=this.o.span||1.6,a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9],s=S/26;for(let x=-S;x<=S;x+=s)for(let y=-.4;y<=S*2;y+=s)for(let z=-S;z<=S;z+=s)if(this.d([x,y,z])<s*.9){[x,y,z].forEach((v,i)=>{a[i]=Math.min(a[i],v-s);b[i]=Math.max(b[i],v+s)})}return[a,b]}
}
// fewer facets: always remove the edge whose loss changes the shape least (Garland and Heckbert's quadrics)
export const reduceT=(v,T,n)=>reduce(v,T,n,{len:.0002,edge:.05,loose:1});
function reduce(v,T,target,o){const n=v.length,q=new Float64Array(n*10),vt=Array.from({length:n},()=>new Set()),al=new Uint8Array(T.length).fill(1),ver=new Uint32Array(n),dead=new Uint8Array(n);
const plane=(i,a,b,c,d,w)=>{const k=i*10;[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d].forEach((x,j)=>q[k+j]+=x*w)},nor=f=>V.cross(V.sub(v[f[1]],v[f[0]]),V.sub(v[f[2]],v[f[0]]));
let area=0;T.forEach((f,i)=>{const N=nor(f.v),A=V.len(N)/2;area+=A;const u=V.norm(N);for(const a of f.v){vt[a].add(i);plane(a,...u,-V.dot(u,v[f.v[0]]),A)}});
const E=new Map();T.forEach((f,i)=>{for(let j=0;j<3;j++){const a=f.v[j],b=f.v[(j+1)%3],k=a<b?a*n+b:b*n+a;(E.get(k)||E.set(k,[]).get(k)).push(i)}});
for(const[k,L]of E){const a=Math.floor(k/n),b=k%n,e=V.sub(v[b],v[a]),l=V.dot(e,e);if(L.length==1){if(o.sym){plane(a,1,0,0,0,l*30);plane(b,1,0,0,0,l*30)}}else if(T[L[0]].m!=T[L[1]].m){const u=V.norm(V.cross(V.norm(nor(T[L[0]].v)),e)),d=-V.dot(u,v[a]);plane(a,...u,d,l*o.edge);plane(b,...u,d,l*o.edge)}}
const cost=(a,b)=>{const Q=[];for(let j=0;j<10;j++)Q[j]=q[a*10+j]+q[b*10+j];const f=p=>p[0]*p[0]*Q[0]+2*p[0]*p[1]*Q[1]+2*p[0]*p[2]*Q[2]+2*p[0]*Q[3]+p[1]*p[1]*Q[4]+2*p[1]*p[2]*Q[5]+2*p[1]*Q[6]+p[2]*p[2]*Q[7]+2*p[2]*Q[8]+Q[9];
const A=v[a],B=v[b],C=[A,B,V.lerp(A,B,.5)],e=1e-7*(Q[0]+Q[4]+Q[7])+1e-12,m=[[Q[0]+e,Q[1],Q[2]],[Q[1],Q[4]+e,Q[5]],[Q[2],Q[5],Q[7]+e]],mid=C[2],rs=[-Q[3]+e*mid[0],-Q[6]+e*mid[1],-Q[8]+e*mid[2]],c1=V.cross(m[1],m[2]),D=V.dot(m[0],c1);if(Math.abs(D)>1e-16){const c2=V.cross(m[2],m[0]),c3=V.cross(m[0],m[1]),x=[0,1,2].map(i=>(rs[0]*c1[i]+rs[1]*c2[i]+rs[2]*c3[i])/D);if(V.len(V.sub(x,mid))<V.len(V.sub(A,B))*1.5)C.push(x)}
const ca=o.sym&&A[0]==0,cb=o.sym&&B[0]==0;let b0=null,bc=1e18;for(let p of C){if(ca||cb)p=[0,p[1],p[2]];const c=f(p);if(c<bc){bc=c;b0=p}}const l=V.len(V.sub(A,B));return[bc+o.len*l*l*l*l*40+o.len*.02*l*l,b0]};
// heap of edges
const H=[],push=x=>{H.push(x);let i=H.length-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
const add=(a,b)=>{const[c,p]=cost(a,b);push([c,a,b,ver[a],ver[b],p])};for(const k of E.keys())add(Math.floor(k/n),k%n);let left=T.length;
const nb=a=>{const s=new Set();for(const i of vt[a])for(const x of T[i].v)if(x!=a)s.add(x);return s};
while(left>target&&H.length){const[,a,b,va,vb,p]=pop();if(dead[a]||dead[b]||ver[a]!=va||ver[b]!=vb)continue;const na=nb(a),nbb=nb(b);let com=0;for(const x of na)if(nbb.has(x))com++;const shared=[...vt[a]].filter(i=>vt[b].has(i));if(com!=shared.length)continue;if(o.sym&&v[a][0]==0&&v[b][0]==0&&shared.length!=1)continue;
let bad=false;for(const s of[a,b]){for(const i of vt[s]){if(shared.includes(i))continue;const f=T[i].v,N0=V.norm(nor(f)),g=f.map(x=>x==s?p:v[x]),N=V.cross(V.sub(g[1],g[0]),V.sub(g[2],g[0])),L=V.len(N);if(L<1e-10||V.dot(N0,N)/L<.25){bad=true;break}const m=Math.max(V.len(V.sub(g[1],g[0])),V.len(V.sub(g[2],g[0])),V.len(V.sub(g[2],g[1])));if(L/(m*m)<.06){bad=true;break}}if(bad)break}if(bad)continue;
v[a]=p;dead[b]=1;ver[a]++;for(let j=0;j<10;j++)q[a*10+j]+=q[b*10+j];for(const i of shared){al[i]=0;left--;for(const x of T[i].v)vt[x].delete(i)}for(const i of vt[b]){T[i].v=T[i].v.map(x=>x==b?a:x);vt[a].add(i)}for(const x of nb(a))add(Math.min(a,x),Math.max(a,x))}
const ix=new Map(),nv=[];const t=T.filter((_,i)=>al[i]).map(f=>({m:f.m,v:f.v.map(x=>{if(!ix.has(x)){ix.set(x,nv.length);nv.push(v[x])}return ix.get(x)})}));return{v:nv,t}}
// the same model again with far fewer facets, for the month map
export function small(model,keep){const v=[],ix={},T=[];const id=i=>{const p=model.v[i].p,k=p.map(x=>Math.round(x*400)).join();return ix[k]??=v.push([...p])-1};const src=[];model.t.forEach(f=>{const g=f.map(id);if(new Set(g).size<3)return;T.push({v:g,m:src.length});src.push(f)});return{v,T,src}}
// soft shade in corners and under things: rays from every point, the ground counts too
export function shade(model,o={}){const P=model.v.map(v=>v.p),T=model.t,N=P.map(()=>[0,0,0]),key=p=>p.map(x=>Math.round(x*500)).join(),G={};T.forEach(f=>{const n=V.cross(V.sub(P[f[1]],P[f[0]]),V.sub(P[f[2]],P[f[0]]));for(const i of f)(G[key(P[i])]??=[]).push(n)});P.forEach((p,i)=>{N[i]=V.norm((G[key(p)]||[[0,1,0]]).reduce((a,b)=>V.add(a,b),[0,0,0]))});
const b=[[1e9,1e9,1e9],[-1e9,-1e9,-1e9]];P.forEach(p=>p.forEach((x,i)=>{b[0][i]=Math.min(b[0][i],x);b[1][i]=Math.max(b[1][i],x)}));const size=Math.max(...b[1].map((x,i)=>x-b[0][i])),far=size*(o.far||.28),cs=far/2,cell=(x)=>Math.floor(x/cs),grid=new Map();
const TT=T.map(f=>{const a=P[f[0]];return[a,V.sub(P[f[1]],a),V.sub(P[f[2]],a)]});T.forEach((f,i)=>{const lo=[0,1,2].map(j=>cell(Math.min(...f.map(x=>P[x][j])))),hi=[0,1,2].map(j=>cell(Math.max(...f.map(x=>P[x][j]))));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=x+','+y+','+z;(grid.get(k)||grid.set(k,[]).get(k)).push(i)}});
const dirs=Array.from({length:36},(_,i)=>{const y=1-2*(i+.5)/36,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]}),done={};
model.v.forEach((v,i)=>{const two=v.thin;const k=key(P[i])+(two?'t':'')+(two?i:'');if(done[k]!==undefined){v.ao=done[k];return}let best=0;for(const n0 of two?[N[i],V.mul(N[i],-1)]:[N[i]]){let hit=0,w=0;const p0=V.add(P[i],n0,size*.006);const near=new Set();const c=p0.map(cell);for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)for(const t of grid.get((c[0]+x)+','+(c[1]+y)+','+(c[2]+z))||[])near.add(t);const L=[...near].map(t=>TT[t]);
for(const d of dirs){const nd=V.dot(d,n0);if(nd<.08)continue;w+=nd;let m=far;if(d[1]<0){const t=-p0[1]/d[1];if(t>=0&&t<m)m=Math.max(t,far*.25)}for(const[a,e1,e2]of L){const px=d[1]*e2[2]-d[2]*e2[1],py=d[2]*e2[0]-d[0]*e2[2],pz=d[0]*e2[1]-d[1]*e2[0],D=e1[0]*px+e1[1]*py+e1[2]*pz;if(Math.abs(D)<1e-12)continue;const s=[p0[0]-a[0],p0[1]-a[1],p0[2]-a[2]],u=(s[0]*px+s[1]*py+s[2]*pz)/D;if(u<0||u>1)continue;const q=V.cross(s,e1),v2=V.dot(d,q)/D;if(v2<0||u+v2>1)continue;const t=V.dot(e2,q)/D;if(t>size*.004&&t<m)m=t}hit+=nd*(1-m/far)**.8}best=Math.max(best,clamp(1-hit/w*(two?.72:o.k||1.05),.12,1))}
done[k]=v.ao=best});return model}
