// Trees, flowers and small plants, all built from simple facets.
import {mix,em,mesh,cap,ell,cyl,cone} from './lib.js';
import {G} from './toys.js';
const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*6.283,i));
const crown=(c,c2,P)=>P.map((p,i)=>ell(mix(c,c2,(i%4)/3),p.slice(0,3),[p[3],p[3]*.86,p[3]],[0,i,0],{sway:.12}));
const daisy=(x,z,h,c,s=1)=>[cap('leaf',[x,0,z],[x*1.1,h,z*1.1],.025,{sway:.3}),ring(5,a=>ell(c,[x*1.1+Math.cos(a)*.11*s,h,z*1.1+Math.sin(a)*.11*s],[.09*s,.035,.09*s])),ell('gold',[x*1.1,h+.03,z*1.1],.065*s)];
export const wildflower=()=>G(ring(5,(a,i)=>daisy(Math.cos(a)*.34,Math.sin(a)*.34,.34+i%3*.12,['#ffd0de','white','#d9c8ff'][i%3])));
export const PLANTS={
KQo:()=>G(mesh(cyl(.3,.46,1.35),'#c9a08a',[0,.65,0]),ring(4,a=>cap('#c9a08a',[0,1.2,0],[Math.cos(a)*.6,1.65,Math.sin(a)*.6],.09)),crown('#8fcf7a','#d8ec9a',[[.62,1.78,0,.4],[-.62,1.78,0,.4],[0,1.78,.6,.4],[0,1.8,-.6,.38],[0,1.98,0,.42]])),
KJs:()=>G(cap('bark',[0,0,0],[0,.5,0],.13),[0,1,2,3].map(i=>mesh(cone(.85-i*.19,.85),mix('#7fb4e0','#e3f1ff',i*.22),[0,.8+i*.45,0],1,[0,i*.5,0],{sway:.1})),ell(em('#fff2b0',.7),[0,2.68,0],.11)),
};
