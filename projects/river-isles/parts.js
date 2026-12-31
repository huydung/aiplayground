// Small building blocks shared by the spirits: leaves, blossoms, stems, pots.
import {T,mix,em,mesh,cap,ell,cyl,box} from './lib.js';
export const K=[1,-1],S2={sway:.2},ring=(n,r,f,o=0)=>Array.from({length:n},(_,i)=>{const a=i/n*6.283+o;return f(Math.cos(a)*r,Math.sin(a)*r,i,a)});
export const up=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1||1)));
export const crown=(c,c2,P,k=.88)=>P.map((p,i)=>ell(mix(c,c2,(i%4)/3),p.slice(0,3),[p[3],p[3]*k,p[3]],[0,i,0],{sway:.1}));
export const dir=(yaw,rise)=>[Math.sin(yaw)*Math.cos(rise),Math.sin(rise),Math.cos(yaw)*Math.cos(rise)],go=(p,d,l)=>p.map((v,i)=>v+d[i]*l);
// a flat leaf that starts at p and points along yaw, rising by `rise`
export const leaf=(c,p,yaw,rise,l,w,th=.03)=>{const m=ell(c,go(p,dir(yaw,rise),l/2),[w,th,l/2],[0,0,0],S2);m.rotation.order='YXZ';m.rotation.set(-rise,yaw,0);return m};
export const frond=(c,p,yaw,rise,l,w,fall=.9)=>[leaf(c,p,yaw,rise,l*.6,w),leaf(c,go(p,dir(yaw,rise),l*.52),yaw,rise-fall,l*.6,w*.85)];
export const bloom=(p,s,c,mid='gold',n=5)=>[ring(n,s*.62,(x,y)=>ell(c,[p[0]+x,p[1]+y,p[2]],[s*.46,s*.46,s*.2])),ell(mid,[p[0],p[1],p[2]+s*.16],s*.3)];// faces you
export const open=(p,s,c,mid='gold',n=5)=>[ring(n,s*.62,(x,z)=>ell(c,[p[0]+x,p[1],p[2]+z],[s*.46,s*.2,s*.46])),ell(mid,[p[0],p[1]+s*.16,p[2]],s*.3)];// faces the sky
export const stem=(x,z,h,r=.028,c='leaf')=>cap(c,[x,0,z],[x*1.12,h,z*1.12],r,S2);
export const log=(a,b,r,c='bark')=>cap(c,a,b,r);
export const plank=(w,h,d,p,r,c='plank')=>mesh(box(w,h,d),c,p,1,r,{pat:1});
export const slab=(w,h,d,p,r,c='stone')=>mesh(box(w,h,d),c,p,1,r);
export const rod=(a,b,h,p,c,r,s=1)=>mesh(cyl(a,b,h),c,p,s,r);
export const pot=(r=.36,h=.4,c='roof')=>[rod(r,r*.72,h,[0,h/2,0],c),rod(r*1.12,r*1.12,.1,[0,h,0],c)];
export const hoop=(r,t,c,p,rot,arc=6.283)=>mesh(new T.TorusGeometry(r,t,7,18,arc),c,p,1,rot);
export const flame=(p,s)=>[ell(em('#ffa24e',.8),p,[s*.6,s,s*.6]),ell(em('#ffe08a',.95),[p[0],p[1]-s*.2,p[2]+s*.3],[s*.36,s*.6,s*.36])];
export const glass=(c,i=.55)=>em(c,i),puddle=()=>rod(.92,.92,.07,[0,.03,0],'water');
export const pad=(x,z,s=.24)=>ell('leaf',[x,.09,z],[s,.03,s*.9]);
