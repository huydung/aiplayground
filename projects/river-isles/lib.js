// Light, the paint shader for ground and simple shapes (one flat colour per facet), sky. The sculpted spirits are in model.js. No post-processing.
import * as T from './lib/three.module.min.js';
import {C,mix,duo,WX,timeAt} from './palette.js';
export {T,C,mix};
export let R;export const seed=s=>{R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};seed(7);
export const rr=(a,b)=>a+R()*(b-a);
let lod=.55;export const setLod=v=>lod=v;
// ---- shapes: everything has a bevel
export function turn(prof,n=14,rf){const p=[],ix=[],m=prof.length;for(const[r,y]of prof)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,k=rf?rf(a):1;p.push(Math.sin(a)*r*k,y,Math.cos(a)*r*k)}for(let j=0;j<m-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;if(prof[j][0]>1e-4)ix.push(a,b,d);if(prof[j+1][0]>1e-4)ix.push(a,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
 const N=g.attributes.normal;for(const j of[0,m-1])if(prof[j][0]<1e-4)for(let i=0;i<n;i++)N.setXYZ(j*n+i,0,j?1:-1,0);return g}
export const ball=(d=3)=>new T.SphereGeometry(1,Math.round((d*4+4)*lod),Math.round((d*3+2)*lod));
export const cyl=(a,b,h,s=12)=>{const e=Math.min(a,b,h/2)*.42,q=.12*e;return turn([[0,-h/2],[b-e*1.5>0?b-e*1.5:b*.3,-h/2],[b-e*.7,-h/2+q],[b-q,-h/2+e*.7],[b,-h/2+e],[a,h/2-e],[a-q,h/2-e*.7],[a-e*.7,h/2-q],[a-e*1.5>0?a-e*1.5:a*.3,h/2],[0,h/2]],Math.round(Math.max(10,s)*lod))};
export const cone=(r,h,s=12)=>turn([[0,-h/2],[r*.7,-h/2],[r*.93,-h*.47],[r,-h*.4],[r*.93,-h*.3],[r*.55,h*.08],[r*.24,h*.36],[r*.13,h*.46],[0,h/2]],Math.round(12*lod));
export const box=(w,h,d,e)=>{e??=Math.min(w,h,d)*.32;const g=new T.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position,N=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3(),S=[w/2,h/2,d/2];const snap=(t,s)=>{const k=Math.round((t/s+1)*2.5),a=s-e;return[-s,-s+e*.45,-a*.96,a*.96,s-e*.45,s][k]};for(let i=0;i<p.count;i++){v.set(snap(p.getX(i),S[0]),snap(p.getY(i),S[1]),snap(p.getZ(i),S[2]));c.set(...S.map((s,j)=>Math.max(-(s-e),Math.min(s-e,v.getComponent(j)))));const n=v.clone().sub(c);if(n.lengthSq()>1e-8){n.normalize();N.setXYZ(i,n.x,n.y,n.z);v.copy(c).addScaledVector(n,e)}p.setXYZ(i,v.x,v.y,v.z)}return g};
const hx=a=>Math.min(.955,.866/Math.cos(((a%(Math.PI/3))+Math.PI/3)%(Math.PI/3)-Math.PI/6));
export const hexa=(r,y0,y1,e=.09,rb=r)=>turn([[0,y0],[rb*.8,y0],[rb-e,y0],[rb,y0+e],[r,y1-e],[r-e*.12,y1-e*.62],[r-e*.45,y1-e*.2],[r-e,y1],[r-e*1.6,y1],[r*.5,y1],[0,y1]],12,hx);
// ---- the one shared material
const col=c=>({value:c});
export const U={uSun:col(new T.Vector3(0,1,0)),uSunTint:col(C('#fff')),uShadeTint:col(C('#fff')),uSea:col(C('#fff')),uSea2:col(C('#fff')),uCl:col(C('#fff')),uCs:col(C('#fff')),uHaze:col(C('#fff')),uFog:col(new T.Vector2(40,180)),uTime:col(0)};
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`;
// light shared by everything: a warm sun, blue light from the sky, a warm bounce from the ground, violet in the corners
export const SHADOW_V=`#include <common>
#include <shadowmap_pars_vertex>`,SHADOW_F=`#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>`;
export const LIGHT=`uniform vec3 uSun,uSunTint,uShadeTint,uHaze;uniform vec2 uFog;${NOISE}
vec3 light(vec3 a,vec3 N,vec3 V,float ao,float sh,float leafy,float gloss){float nl=dot(N,uSun),sun=smoothstep(-.18,1.,nl)*sh;
vec3 amb=mix(vec3(.40,.34,.30),vec3(.50,.58,.84),N.y*.5+.5)*uShadeTint*mix(vec3(.24,.17,.30),vec3(1.),ao);
vec3 c=a*(amb+uSunTint*sun*mix(.55,1.,ao)*1.12);c+=a*vec3(1.,1.05,.5)*uSunTint*(leafy*sh*.38*max(-nl,0.)*ao);
float f=1.-max(dot(N,V),0.);f*=f*f;c+=(a*.6+.06)*uSunTint*(f*ao*(.18+.5*sun));
c+=uSunTint*(pow(max(dot(N,normalize(uSun+V)),0.),mix(8.,40.,gloss))*mix(.04,.34,gloss)*sh);return c;}
vec3 finish(vec3 c,vec3 w){c=c/(1.+.16*c);return mix(c,uHaze,smoothstep(uFog.x,uFog.y,distance(cameraPosition,w)));}`;
const paint=(def={})=>new T.ShaderMaterial({lights:true,side:T.DoubleSide,defines:def,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...U},vertexShader:`
attribute vec4 aLit,aShade,aFx;uniform float uTime;varying vec4 vLit,vShade,vFx;varying vec3 vL,vW,vN;varying vec2 vSd;
#include <common>
#include <shadowmap_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
vec4 w0=modelMatrix*vec4(position,1.);float sw=aFx.z/255.;
transformed.x+=sin(uTime*1.7+w0.x*.6+w0.z*.4)*sw*.22;transformed.z+=cos(uTime*1.3+w0.x*.5)*sw*.1;
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
vSd=modelMatrix[3].xz;vLit=aLit;vShade=aShade;vFx=aFx;vL=position;vW=(modelMatrix*vec4(transformed,1.)).xyz;vN=mat3(modelMatrix)*objectNormal;}`,fragmentShader:`
uniform vec3 uSea,uSea2,uCl,uCs;uniform float uTime;varying vec4 vLit,vShade,vFx;varying vec3 vL,vW,vN;varying vec2 vSd;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${LIGHT}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float line(float x,float w){float d=abs(fract(x)-.5),f=fwidth(x);return smoothstep(.5-w-f,.5-w+f,d)*(1.-smoothstep(.15,.5,f));}
void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW))),V=normalize(cameraPosition-vW);vec3 lit=lin(vLit.rgb),sh=lin(vShade.rgb);float open=vLit.a,pat=floor(vFx.x+.5),emit=vFx.y/255.;
if(pat==8.){N=normalize(N*.3*sign(N.y+.001)+vec3(0.,1.,0.));open=.62+.38*open;}// grass is lit like the ground it grows on
float wob=vn(vL.xy*7.+vL.z*5.)*.65+vn(vL.zy*17.+vL.x*11.)*.35-.5;
if(pat==1.){float l=line(vL.y*5.+wob*.15,.07);lit=mix(lit,sh,l*.55);}
if(pat==2.){float b=smoothstep(.52,.6,vn(vW.xz*1.5)+wob*.25);lit=mix(lit,lit*vec3(1.13,1.07,.82),b);}
if(pat==3.){float b=vL.y*2.6+wob*.35;lit=mix(lit,sh,smoothstep(.5,.56,fract(b))*.24);lit=mix(lit,lit*vec3(1.12,1.08,1.),smoothstep(.62,.7,vn(vL.xy*vec2(3.,7.)+vL.z*3.)));}
if(pat==4.||pat==5.){float d=pat==4.?vn(vW.xz*.09+uTime*.02)*.7+vn(vW.xz*.3-uTime*.03)*.3:1.;lit=mix(uSea2,uSea,smoothstep(.36,.4,d)*.5+smoothstep(.56,.6,d)*.5);float gl=smoothstep(.84,.87,vn(vec2(vW.x*.8+uTime*.12,vW.z*4.)))*(1.-smoothstep(25.,70.,distance(cameraPosition,vW)));lit=mix(lit,vec3(1.),gl*.4);if(pat==5.)lit=mix(uSea,vec3(1.),vLit.r*.75);sh=mix(lit*vec3(.62,.62,.86),uSea2,.35);}
if(pat==6.){lit=uCl;sh=uCs;}
if(pat==7.){float b=length(vL.xz)*4.-uTime*.35;lit=mix(lit,lit*1.18+.04,smoothstep(.62,.68,fract(b+wob*.25)));}

#ifdef SEASON
bool own=vFx.w<.5,gr=lit.g>lit.r*1.12&&lit.g>lit.b*1.6,crown=pat==0.&&gr&&vFx.z<100.&&lit.b<lit.g*.38;float hs=h2(floor(vSd*3.+7.));
#if SEASON==1
if(own&&pat==2.)lit=mix(lit*vec3(1.02,1.05,1.05),vec3(1.,.62,.7),smoothstep(.72,.76,vn(vW.xz*5.))*.55);
if(own&&crown&&hs<.62){lit=mix(vec3(1.,.47,.6),vec3(1.,.78,.82),smoothstep(.45,.5,vn(vL.xy*2.5+vL.z)));sh=vec3(.56,.2,.5);}
#endif
#if SEASON==2
if(own&&gr&&pat!=2.)lit*=vec3(.8,.96,.75);if(own&&pat==2.&&gr)lit=mix(lit*vec3(.84,.97,.7),vec3(.95,.86,.2),smoothstep(.7,.73,vn(vW.xz*2.2))*.5);
#endif
#if SEASON==3
if(own&&pat==2.&&gr){lit=mix(vec3(.8,.52,.13),vec3(.84,.3,.07),smoothstep(.55,.6,vn(vW.xz*1.9)+wob*.2));sh=vec3(.4,.15,.2);}
else if(own&&crown){lit=hs<.34?vec3(.88,.25,.05):hs<.67?vec3(.74,.1,.055):vec3(.93,.53,.07);lit=mix(lit,lit*vec3(1.12,1.35,1.1),smoothstep(.45,.5,vn(vL.xy*2.5+vL.z)));sh=lit*vec3(.5,.42,.8)+vec3(.02,.0,.06);}
else if(own&&gr&&(pat==8.||pat==0.&&vFx.z>=100.)){lit=vec3(.78,.44,.1);sh=vec3(.4,.15,.2);}
#endif
#if SEASON==4
if(pat<4.&&own){float u=smoothstep(.38,.48,N.y+wob*.35);lit=mix(lit,vec3(1.,.985,.97),u);sh=mix(sh,vec3(.52,.5,.8),u);}
if(pat==8.){lit=mix(lit,vec3(.93,.96,1.),.7);sh=vec3(.52,.55,.8);}
if(pat==7.){lit=mix(vec3(.72,.9,1.),vec3(.95,.98,1.),smoothstep(.55,.6,vn(vW.xz*3.)));sh=vec3(.4,.5,.82);}
#endif
#endif
float shadow=smoothstep(.25,.75,getShadowMask()),ao=smoothstep(.1,.95,open);vec3 c;
if(pat>3.&&pat<7.){float sun=pat==6.?(smoothstep(-.12,.95,dot(N,uSun))*.8+.2)*mix(.12,1.,shadow):shadow;c=mix(sh*uShadeTint,lit*(pat==6.?uSunTint:mix(uSunTint,vec3(1.),.65)),sun);c=mix(c,uHaze,smoothstep(uFog.x,uFog.y*(pat==4.?3.2:1.),distance(cameraPosition,vW)));}
else{c=light(mix(lit,sh,.12)*(pat==2.?vec3(.66,.66,.5):vec3(.86)),N,V,ao,shadow,pat==8.?.5:0.,pat==7.?1.:0.);c=mix(c,lit*1.05,emit);c=finish(c,vW);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
#ifdef GHOST
float by=mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.);if(by<.5)discard;
#endif
}`});
export const PAINT=paint(),SE=[0,1,2,3,4].map(i=>i?paint({SEASON:i}):null),GHOST=paint({GHOST:1});
const basic=new Map();export const flat=(c,o=1)=>{const k=c+o;if(!basic.has(k))basic.set(k,new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,side:2,fog:false,depthWrite:o==1}));return basic.get(k)};
let NS=0;export const noSnow=f=>{NS=1;const r=f();NS=0;return r};
export const mat=(c,o={})=>({c,...o});export const em=(c,i=.5)=>({c,emit:i});
export function mesh(g,c,p=[0,0,0],s=1,r=[0,0,0],o){let m;if(c.isMaterial)m=new T.Mesh(g,c);else{const q=c.isColor||typeof c=='string'?{c,...o}:{...c,...o},[l,d]=duo(q.c);if(q.shade)d.set(q.shade);const n=g.attributes.position.count,A=new Uint8Array(n*4),B=new Uint8Array(n*4),F=new Uint8Array(n*4),y=x=>Math.round(Math.max(0,Math.min(1,x))*255),L=l.clone().convertLinearToSRGB(),D=d.clone().convertLinearToSRGB(),a=[y(L.r),y(L.g),y(L.b),255],b=[y(D.r),y(D.g),y(D.b),255],f=[q.pat||0,y(q.emit||0),y(q.sway||0),NS];const P=g.attributes.position;let y0=0,y1=1;if(q.sway){g.computeBoundingBox();y0=g.boundingBox.min.y;y1=g.boundingBox.max.y}for(let i=0;i<n;i++){A.set(a,i*4);B.set(b,i*4);F.set(f,i*4);if(q.sway)F[i*4+2]*=(P.getY(i)-y0)/(y1-y0)}g.setAttribute('aLit',new T.BufferAttribute(A,4,true));g.setAttribute('aShade',new T.BufferAttribute(B,4,true));g.setAttribute('aFx',new T.BufferAttribute(F,4));m=new T.Mesh(g,PAINT)}
 m.position.set(...p);Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);m.rotation.set(...r);m.castShadow=m.receiveShadow=true;return m}
// merge a prop into one draw call per joint, and bake the soft violet occlusion near the ground
export const setSeason=(g,n)=>g.traverse(m=>{if(m.material?.forSeason)m.material=m.material.forSeason(n);else if(m.isMesh&&(m.material==PAINT||SE.includes(m.material)))m.material=n?SE[n]:PAINT});
export function bake(g,ground){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),L=[],walk=o=>{for(const c of[...o.children]){if(c.userData.joint){bake(c);continue}if(c.isMesh&&c.material==PAINT){L.push([c.geometry,inv.clone().multiply(c.matrixWorld)]);o.remove(c)}else{walk(c);if(!c.children.length&&c.type=='Group')o.remove(c)}}};walk(g);if(!L.length)return g;
 let nv=0,ni=0;for(const[a]of L){nv+=a.attributes.position.count;ni+=a.index?a.index.count:a.attributes.position.count}const P=new Float32Array(nv*3),N=new Float32Array(nv*3),A=new Uint8Array(nv*4),B=new Uint8Array(nv*4),F=new Uint8Array(nv*4),I=new(nv<65536?Uint16Array:Uint32Array)(ni),v=new T.Vector3(),nm=new T.Matrix3();let o=0,q=0;
 for(const[a,M]of L){const p=a.attributes.position,n=a.attributes.normal;nm.getNormalMatrix(M);A.set(a.attributes.aLit.array,o*4);B.set(a.attributes.aShade.array,o*4);F.set(a.attributes.aFx.array,o*4);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M).toArray(P,(o+i)*3);const y=v.y;v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(N,(o+i)*3);let k=1-.4*Math.max(-v.y,0);if(ground!=null&&y>ground+.015){const t=Math.min(1,(y-ground)/.42);k*=.42+.58*t*t*(3-2*t)}A[(o+i)*4+3]*=k}if(a.index)for(let i=0;i<a.index.count;i++)I[q++]=a.index.getX(i)+o;else for(let i=0;i<p.count;i++)I[q++]=i+o;o+=p.count;a.dispose()}
 const G=new T.BufferGeometry(),s=(n,a,k,z)=>G.setAttribute(n,new T.BufferAttribute(a,k,z));s('position',P,3);s('normal',N,3);s('aLit',A,4,true);s('aShade',B,4,true);s('aFx',F,4);G.setIndex(new T.BufferAttribute(I,1));const m=new T.Mesh(G,PAINT);m.castShadow=m.receiveShadow=true;g.add(m);return g}
export const at=(o,p,s=1,ry=0,rx=0,rz=0)=>{o.position.set(...p);o.scale.setScalar(s);o.rotation.set(rx,ry,rz);return o};
// a painted three-ring halo, not a bloom
let gt;const halo=()=>{if(!gt){const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d');for(const[r,a]of[[62,.16],[43,.24],[24,.45]]){x.fillStyle=`rgba(255,255,255,${a})`;x.beginPath();x.arc(64,64,r,0,7);x.fill()}gt=new T.CanvasTexture(k)}return gt};
export function glow(p,s,c,o=1){const m=new T.Sprite(new T.SpriteMaterial({map:halo(),color:c,depthWrite:false,opacity:o,fog:false}));m.position.set(...p);m.scale.setScalar(s*.62);return m}
// many halos in one draw call: [[place, size, colour], …]
let gm;export function glows(L){gm??=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:halo()},h:{value:800}},vertexShader:'attribute float aS;attribute vec3 aC;uniform float h;varying vec3 c;void main(){c=aC;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=aS*projectionMatrix[1][1]*h*.5/-p.z;}',fragmentShader:'uniform sampler2D m;varying vec3 c;void main(){gl_FragColor=vec4(c,texture2D(m,gl_PointCoord).a*.9);\n#include <colorspace_fragment>\n}'});
const g=new T.BufferGeometry(),s=(k,a,n)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),n));s('position',L.flatMap(x=>x[0]),3);s('aS',L.map(x=>x[1]*.62),1);s('aC',L.flatMap(x=>new T.Color(x[2]).toArray()),3);const p=new T.Points(g,gm),z=new T.Vector2();p.frustumCulled=false;p.raycast=()=>{};p.onBeforeRender=r=>{gm.uniforms.h.value=r.getDrawingBufferSize(z).y;gm.uniformsNeedUpdate=true};return p}
// several plain coloured meshes in one draw call
export function join(L,o){const P=[],C=[],I=[],c=new T.Color(),v=new T.Vector3();for(const m of L){m.updateMatrixWorld(true);m.traverse(q=>{if(!q.isMesh)return;const a=q.geometry.attributes.position,n=P.length/3,x=q.geometry.index;c.copy(q.material.color);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(q.matrixWorld);P.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}for(let i=0;i<(x?x.count:a.count);i++)I.push((x?x.getX(i):i)+n);q.geometry.dispose()})}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return new T.Mesh(g,basic.get('join'+o)||basic.set('join'+o,new T.MeshBasicMaterial({vertexColors:true,transparent:o<1,opacity:o,side:2,fog:false,depthWrite:o==1})).get('join'+o))}
export const tube=(pts,r,m,n=80)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.Group();g.add(mesh(new T.TubeGeometry(c,Math.ceil(n*.6),r,7),m),mesh(ball(2),m,pts[0],r),mesh(ball(2),m,pts[pts.length-1],r));return g};
export const cap=(c,a,b,r,o)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),m=mesh(new T.CapsuleGeometry(r,A.distanceTo(B),4,Math.round(10*lod)),c,[0,0,0],1,[0,0,0],o);m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return m};
export const ell=(c,p,s,r,o)=>mesh(ball(3),c,p,s,r,o);
export const pine=(c='pine',n=3)=>{const g=new T.Group();g.add(cap('bark',[0,0,0],[0,.55,0],.12));for(let i=0;i<n;i++)g.add(mesh(cone(.78-i*.17,.95),mix(duo(c)[0],'#e6f27a',i*.11),[0,.85+i*.46,0],1,[0,0,0],{sway:.12*(i+1)/n}));return g};
export const tree=(c='leaf')=>{const g=new T.Group();g.add(cap('bark',[0,0,0],[0,.75,0],.12));[[0,1.25,0,.58],[-.38,1.05,.1,.4],[.4,1.08,.05,.42],[.08,1.62,.05,.4],[.05,1.1,.36,.36]].forEach((p,i)=>g.add(ell(mix(duo(c)[0],'#f4f58a',i*.06),p.slice(0,3),[p[3],p[3]*.92,p[3]],[0,0,0],{sway:.1})));return g};
export const cloud=(p,s,c,n=6)=>{const g=new T.Group();for(let i=0;i<n;i++){const k=1-Math.abs(i-(n-1)/2)/n*1.1;g.add(ell(c,[(i-(n-1)/2)*.95,k*.32,rr(-.35,.35)],[k*1.15,k*rr(.85,1.05),k]))}return bake(at(g,p,s))};
// ---- sky dome with haze, two ridges and a low sun
export const skyDome=()=>{const m=new T.Mesh(new T.SphereGeometry(500,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:col(C('#fff')),b:col(C('#fff')),h:col(C('#fff')),g:col(C('#fff')),r1:col(C('#fff')),r2:col(C('#fff'))},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}',fragmentShader:`varying vec3 d;uniform vec3 a,b,h,g,r1,r2;${NOISE}
void main(){vec3 n=normalize(d);float y=n.y,az=atan(n.x,-n.z);vec3 c=mix(h,b,smoothstep(.02,.16,y));c=mix(c,a,smoothstep(.12,.5,y));vec3 s=normalize(vec3(-.42,.1,-1.));float q=distance(n,s);c=mix(c,g,(1.-smoothstep(.05,.6,q))*.75);c=mix(c,mix(g,vec3(1.),.6),smoothstep(.062,.058,q));
float e2=.028+.055*vn(vec2(az*3.1+3.,1.))+.018*vn(vec2(az*9.,4.)),e1=.008+.05*vn(vec2(az*4.3+9.,7.))+.012*vn(vec2(az*13.,2.));c=mix(c,mix(h,r2,smoothstep(-.05,.035,y)),smoothstep(e2+.0015,e2,y));c=mix(c,mix(h,r1,smoothstep(-.06,.025,y)),smoothstep(e1+.0015,e1,y));if(y<0.)c=h;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=10;return m};
export function world3(el,W,H,o={}){const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:!!o.still});r.setSize(W,H,false);r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;el.append(r.domElement);const s=new T.Scene(),c=new T.PerspectiveCamera(o.fov||42,W/H,.5,900),d=new T.DirectionalLight('#fff',1);d.castShadow=true;d.shadow.mapSize.setScalar(o.map||(o.still?3072:2048));const e=o.ext||15;Object.assign(d.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:o.sfar||80});d.shadow.bias=-.0008;d.shadow.normalBias=.05;d.shadow.intensity=1;const sea=mesh(new T.PlaneGeometry(1600,1600),'#fff',[0,-.34,0],1,[-Math.PI/2,0,0],{pat:4});sea.castShadow=false;sea.renderOrder=9;const dome=skyDome();s.add(d,sea,dome);seed(11);for(const[x,y,z,k]of[[-46,17,-88,5],[34,21,-96,6],[84,14,-90,4.4],[-92,24,-100,6],[4,29,-110,4]])s.add(cloud([x,y,z],k,{c:'#fff',pat:6},5));
 const set=X=>{X=typeof X=='string'?WX[X]:X;const v=new T.Vector3(...X.dir);d.position.copy(v).normalize().multiplyScalar((o.sfar||80)*.5);U.uSun.value.copy(v).normalize();U.uSunTint.value.copy(X.sun);U.uShadeTint.value.copy(X.shade);U.uSea.value.copy(X.sea);U.uSea2.value.copy(X.sea2);U.uCl.value.copy(X.cl);U.uCs.value.copy(X.cs);U.uHaze.value.copy(X.hor);U.uFog.value.set(X.near*1.3*(o.fogk||1),X.far*2.6*(o.fogk||1));const u=dome.material.uniforms;u.a.value.copy(X.top);u.b.value.copy(X.mid);u.h.value.copy(X.hor);u.g.value.copy(X.glow);u.r1.value.copy(X.r1);u.r2.value.copy(X.r2)};
 return{r,s,c,d,sea,set,wx:w=>set(WX[w]),time:t=>set(timeAt(t)),render(){r.render(s,c)}}}
