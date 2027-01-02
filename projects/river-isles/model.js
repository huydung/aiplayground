// The sculpted spirits: reads assets/spirits.bin and atlas.webp (made by studio/), one shared material, one draw call each.
import {T,U,LIGHT,SHADOW_V,SHADOW_F} from './lib.js';
const bones={},geo={};let head=null,buf=null,z=0;const map=new T.Texture();map.colorSpace=T.NoColorSpace;map.flipY=false;map.anisotropy=2;map.minFilter=T.LinearMipmapLinearFilter;
const make=o=>new T.ShaderMaterial({lights:true,side:T.DoubleSide,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...U,uMap:{value:map},uSeason:{value:o.season||0},uWilt:{value:o.wilt?1:0}},vertexShader:`
attribute vec4 aTint,aFx;attribute float aAo;uniform float uTime;varying vec4 vTint;varying vec3 vW;varying vec2 vUv2,vSd;varying vec2 vAE;flat varying float vF;
${SHADOW_V}
#include <skinning_pars_vertex>
void main(){
vec3 objectNormal=vec3(0.,1.,0.);
#include <skinbase_vertex>
#include <defaultnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 w0=modelMatrix*vec4(transformed,1.);float sw=aFx.y;
transformed.x+=(sin(uTime*1.7+w0.x*.6+w0.z*.4)+.5*sin(uTime*3.1+w0.x*3.+w0.y*2.))*sw*.07;transformed.z+=cos(uTime*1.3+w0.x*.5+w0.y*2.)*sw*.05;
#include <project_vertex>
#include <worldpos_vertex>
#include <shadowmap_vertex>
vSd=modelMatrix[3].xz;vTint=aTint;vUv2=uv;vAE=vec2(max(aAo,0.),aFx.x);vW=(modelMatrix*vec4(transformed,1.)).xyz;vF=fract(float(gl_VertexID)*.61803);}`,fragmentShader:`
uniform sampler2D uMap;uniform int uSeason;uniform float uWilt;varying vec4 vTint;varying vec3 vW;varying vec2 vUv2,vSd;varying vec2 vAE;flat varying float vF;
${SHADOW_F}
${LIGHT}
void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW))),V=normalize(cameraPosition-vW);float k=floor(vTint.a*255.+.5),leafy=(k==1.||k==2.)?1.:0.,ao=vAE.x,em=vAE.y;
vec3 a=vTint.rgb*texture2D(uMap,vUv2).rgb;a*=.95+.1*vF;
if(uSeason>0&&leafy>.5){float hs=h2(floor(vSd*3.+7.)),l=dot(a,vec3(.35,.5,.15));
if(uSeason==3&&a.g>a.r*.9&&a.g>a.b){vec3 t=k==2.?(hs<.34?vec3(.95,.42,.16):hs<.67?vec3(.85,.28,.2):vec3(1.,.74,.24)):vec3(.86,.66,.28);a=t*(.45+l*.95);}
if(uSeason==1&&k==2.&&hs<.62&&a.g>a.r)a=mix(vec3(1.,.66,.76),vec3(1.,.86,.9),vF)*(.5+l*.8);
if(uSeason==2)a*=vec3(.93,1.,.86);}
if(uSeason==4)a=mix(a,vec3(.97,.98,1.),smoothstep(.35,.62,N.y)*(k==0.?.0:.92));
if(uWilt>.5){float l=dot(a,vec3(.35,.5,.15));a=vec3(l)*vec3(.9,.9,.94);em*=.2;}
a=a*a;vec3 c=light(a,N,V,ao,smoothstep(.25,.75,getShadowMask()),k==4.?1.:leafy,k==3.?1.:0.);
c=mix(c,a*1.15,em);gl_FragColor=vec4(finish(c,vW),1.);
#include <colorspace_fragment>
}`});
const MT={};export const spiritMat=(season=0,wilt=0)=>MT[season+'.'+wilt]??=Object.assign(make({season,wilt}),{forSeason:n=>spiritMat(n,wilt)});
// resolves when the models are in; tries again later if the connection failed
export const ready=(async function get(n=0){try{const url=f=>new URL('./assets/'+f,import.meta.url),[b,p]=await Promise.all([fetch(url('spirits.bin')).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}),fetch(url('atlas.webp')).then(r=>{if(!r.ok)throw r.status;return r.blob()}).then(createImageBitmap)]);const l=new DataView(b).getUint32(0,true);head=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l)));z=4+l;buf=b;map.image=p;map.needsUpdate=true}catch(e){console.warn('models',e);await new Promise(r=>setTimeout(r,Math.min(60,2**n)*1000));return get(n+1)}})();
export const sculpted=()=>head;
function geometry(key,lo){const id=key+(lo?'-':'+');if(geo[id])return geo[id];const e=head[key][lo?'lo':'hi'],o=z+e.v,g=new T.BufferGeometry(),n=e.nv,ib=(A,S)=>new T.InterleavedBuffer(new A(buf,o,n*20/A.BYTES_PER_ELEMENT),20/A.BYTES_PER_ELEMENT),s=ib(Int16Array),u8=ib(Uint8Array),u16=ib(Uint16Array),at=(k,b,c,f,m=true)=>g.setAttribute(k,new T.InterleavedBufferAttribute(b,c,f,m));
at('position',s,3,0);at('aAo',s,1,3);at('aTint',u8,4,8);at('uv',u16,2,6);at('aFx',u8,4,16);g.setIndex(new T.BufferAttribute(new Uint16Array(buf,o+n*20,e.ni),1));
if(!lo&&head[key].bones.length){const I=new Uint8Array(n*4),W=new Uint8Array(n*4),f=new Uint8Array(buf,o,n*20);for(let i=0;i<n;i++){const b=f[i*20+18],w=f[i*20+19];I[i*4]=b;W[i*4]=b?w:255;W[i*4+1]=b?255-w:0}g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true))}
g.userData.shared=1;g.computeBoundingBox();g.computeBoundingSphere();return geo[id]=g}
// a mesh of its own; the shape itself is shared by every copy. Its joints are bones named head…, tail, wingL, wingR
export function spiritMesh(key,o={}){const e=head[key],lo=o.lite,g=geometry(key,lo),r=e[lo?'lo':'hi'].r,M=spiritMat(0,o.sad?1:0);let m;if(lo||!e.bones.length)m=new T.Mesh(g,M);
else{m=new T.SkinnedMesh(g,M);const root=new T.Bone(),B=[root,...e.bones.map(b=>{const q=new T.Bone();q.position.set(...b.p.map(x=>x/r));q.name=b.name;q.userData={...b,home:q.position.clone()};return q})];e.bones.forEach((b,i)=>{const p=b.on?B[1+e.bones.findIndex(x=>x.name==b.on)]:root;if(p!=root)B[i+1].position.sub(new T.Vector3(...p.userData.p.map(x=>x/r)));p.add(B[i+1])});m.add(root);m.updateMatrixWorld(true);m.bind(new T.Skeleton(B));m.boundingSphere=g.boundingSphere.clone();m.boundingSphere.radius*=1.2}
m.scale.setScalar(r);m.castShadow=m.receiveShadow=true;const w=new T.Group();w.add(m);w.userData.size=Math.max(...['x','y','z'].map(a=>g.boundingBox.max[a]-g.boundingBox.min[a]))*r;return w}
// a finished land on the month map: all its far-away spirits in one draw call (two when some are gray)
export function joinSpirits(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by=new Map(),v=new T.Vector3();g.traverse(m=>{if(m.isMesh&&m.material.forSeason)(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(m)});
for(const[M,L]of by){let n=0,ni=0;for(const m of L){n+=m.geometry.attributes.position.count;ni+=m.geometry.index.count}const P=new Float32Array(n*3),A=new Float32Array(n),S={aTint:new Uint8Array(n*4),aFx:new Uint8Array(n*4),uv:new Float32Array(n*2)},I=new(n<65536?Uint16Array:Uint32Array)(ni);let o=0,q=0;
for(const m of L){const a=m.geometry.attributes,x=m.geometry.index.array,W=inv.clone().multiply(m.matrixWorld),c=a.position.count;for(let i=0;i<c;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(W).toArray(P,(o+i)*3);A[o+i]=a.aAo.getX(i);S.uv[(o+i)*2]=a.uv.getX(i);S.uv[(o+i)*2+1]=a.uv.getY(i);for(const k of['aTint','aFx']){const d=a[k].data;for(let j=0;j<4;j++)S[k][(o+i)*4+j]=d.array[i*20+a[k].offset+j]}}for(let i=0;i<x.length;i++)I[q++]=x[i]+o;o+=c;m.removeFromParent()}
const G=new T.BufferGeometry(),s=(k,a,z,f)=>G.setAttribute(k,new T.BufferAttribute(a,z,f));s('position',P,3);s('aAo',A,1);s('aTint',S.aTint,4,true);s('aFx',S.aFx,4,true);s('uv',S.uv,2);G.setIndex(new T.BufferAttribute(I,1));const m=new T.Mesh(G,M);m.castShadow=m.receiveShadow=true;g.add(m)}return g}
