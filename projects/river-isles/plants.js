// Trees, flowers and small plants, all built from simple facets.
import {T,R,rr,mix,em,mesh,at,cap,ell,cyl,cone,tube,pine,tree} from './lib.js';
import {G,blossom} from './toys.js';
const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*6.283,i));
const crown=(c,c2,P)=>P.map((p,i)=>ell(mix(c,c2,(i%4)/3),p.slice(0,3),[p[3],p[3]*.86,p[3]],[0,i,0],{sway:.12}));
const trunk=(h,r=.12,c='bark')=>tube([[0,-.05,0],[.07,h*.5,0],[-.03,h,.03]],r,c,8);
const spike=(x,z,h,c)=>[cap('leaf',[x,0,z],[x*1.1,h*.5,z*1.1],.025,{sway:.3}),[0,1,2,3].map(j=>ell(c,[x*(1.1+j*.03),h*(.5+j*.16),z*(1.1+j*.03)],.1-j*.018,[0,j,0],{sway:.3}))];
const daisy=(x,z,h,c,s=1)=>[cap('leaf',[x,0,z],[x*1.1,h,z*1.1],.025,{sway:.3}),ring(5,a=>ell(c,[x*1.1+Math.cos(a)*.11*s,h,z*1.1+Math.sin(a)*.11*s],[.09*s,.035,.09*s])),ell('gold',[x*1.1,h+.03,z*1.1],.065*s)];
const tuft=(n,h,c)=>ring(n,(a,i)=>cap(mix(c,'#e6f5b0',i%3*.2),[Math.cos(a)*.1,0,Math.sin(a)*.1],[Math.cos(a)*(.3+i%2*.16),h*(.7+i%3*.2),Math.sin(a)*(.3+i%2*.16)],.04,{sway:.3}));
export const wildflower=()=>G(ring(5,(a,i)=>daisy(Math.cos(a)*.34,Math.sin(a)*.34,.34+i%3*.12,['#ffd0de','white','#d9c8ff'][i%3])));
export const PLANTS={
AQs:()=>blossom('#8f8df0','#cfc6ff'),
AJs:()=>{const g=blossom('#fff4ee','#ffd9e4');for(let i=0;i<9;i++)g.add(ell('#ffb6cc',[Math.cos(i*2.4)*rr(.4,.9),1.5+R()*.8,.4+Math.sin(i*2.4)*.2],.09));return g},
ATs:()=>G(ring(5,(a,i)=>ell(i%2?'leaf':'lime',[Math.cos(a)*.58,.04,Math.sin(a)*.58],[.3,.035,.26])),[[0,.05,.95],[.42,.38,.55],[-.45,.3,.6]].map(([x,z,s])=>[ring(7,a=>ell('#ff9dc0',[x+Math.cos(a)*.26*s,.24*s,z+Math.sin(a)*.26*s],[.15*s,.26*s,.09*s],[0,-a+1.57,0])),ring(5,a=>ell('#ffd9e6',[x+Math.cos(a)*.12*s,.34*s,z+Math.sin(a)*.12*s],[.1*s,.25*s,.07*s],[0,-a+1.57,0])),ell(em('gold',.5),[x,.42*s,z],.08*s)])),
KQo:()=>G(mesh(cyl(.3,.46,1.35),'#c9a08a',[0,.65,0]),ring(4,a=>cap('#c9a08a',[0,1.2,0],[Math.cos(a)*.6,1.65,Math.sin(a)*.6],.09)),crown('#8fcf7a','#d8ec9a',[[.62,1.78,0,.4],[-.62,1.78,0,.4],[0,1.78,.6,.4],[0,1.8,-.6,.38],[0,1.98,0,.42]])),
KJs:()=>G(cap('bark',[0,0,0],[0,.5,0],.13),[0,1,2,3].map(i=>mesh(cone(.85-i*.19,.85),mix('#7fb4e0','#e3f1ff',i*.22),[0,.8+i*.45,0],1,[0,i*.5,0],{sway:.1})),ell(em('#fff2b0',.7),[0,2.68,0],.11)),
QJs:()=>G(ring(9,(a,i)=>spike(Math.cos(a)*(i%2?.5:.26),Math.sin(a)*(i%2?.5:.26),.95+i%3*.22,i%2?'#a58cf0':'#cbb6ff')))};
export const FLORA=[['Pine',()=>pine()],['Oak',()=>tree()],['Twin pines',()=>G(at(pine(),[-.38,0,.15],.8),at(pine('#8fd0b4'),[.38,0,-.2],1))],['Lime tree',()=>tree('lime')],
['Silver birch',()=>G(cap('white',[0,0,0],[.05,1.3,0],.09),[.3,.65,1].map(y=>ell('#8d86a8',[.02,y,.07],[.06,.025,.04])),crown('#b9e08a','#eef5b8',[[.05,1.5,0,.42],[-.2,1.25,.12,.3],[.3,1.3,.05,.32],[.05,1.9,0,.3]]))],
['Peach tree',()=>at(blossom('#ffb3a0','#ffe3d6'),[0,0,0],.72)],
['Weeping willow',()=>G(trunk(1.3),crown('#9ed8a0','#d8f0b8',[[0,1.6,0,.5],[.3,1.5,.1,.36],[-.3,1.5,0,.36]]),ring(9,(a,i)=>cap('#b6e2a4',[Math.cos(a)*.6,1.5,Math.sin(a)*.6],[Math.cos(a)*.72,.5+i%3*.14,Math.sin(a)*.72],.06,{sway:.25})))],
['Sunflowers',()=>G([[-.3,.1,1.2],[.28,.25,.95],[.08,-.25,1.45]].map(([x,z,h])=>[cap('leaf',[x,0,z],[x,h,z],.045,{sway:.2}),ell('leaf',[x+.13,h*.5,z],[.17,.04,.08],[0,0,.5]),ring(8,a=>ell('gold',[x+Math.cos(a)*.2,h+Math.sin(a)*.2,z+.06],[.11,.11,.035])),ell('#a86a4e',[x,h,z+.1],[.13,.13,.06])]))],
['Lavender',()=>G(ring(7,(a,i)=>spike(Math.cos(a)*(i?.38:0),Math.sin(a)*(i?.38:0),.75+i%3*.15,'#b9a0f0')))],
['Berry bush',()=>G(crown('#79c08a','#b4e0a0',[[0,.4,0,.48],[.36,.32,.12,.34],[-.36,.32,.1,.34],[0,.34,.36,.32]]),ring(9,(a,i)=>ell('red',[Math.cos(a)*.55,.35+i%3*.16,Math.sin(a)*.5+.12],.07)))]];
export const SPROUTS=[['Fern',()=>G(ring(8,(a,i)=>cap(i%2?'#8fd08a':'leaf',[0,.05,0],[Math.cos(a)*.55,.42+i%2*.16,Math.sin(a)*.55],.07,{sway:.2})))],['Daisies',()=>G([[-.3,.1],[.25,.25],[.05,-.25],[.4,-.12]].map(([x,z],i)=>daisy(x,z,.3+i%2*.14,'white',1.25)))],['Tulips',()=>G(ring(6,(a,i)=>[cap('leaf',[Math.cos(a)*.3,0,Math.sin(a)*.3],[Math.cos(a)*.34,.42+i%2*.12,Math.sin(a)*.34],.03,{sway:.3}),ell(['#ff9aa8','#ffd98a','#c9b0ff'][i%3],[Math.cos(a)*.34,.52+i%2*.12,Math.sin(a)*.34],[.1,.15,.1])]))],['Tall grass',()=>G(tuft(11,.75,'#a8d98a'))],['Clover',()=>G(ring(7,(a,i)=>[0,1,2].map(j=>ell('#8fd6a0',[Math.cos(a)*(i?.4:0)+Math.cos(j*2.1)*.1,.16+i%2*.07,Math.sin(a)*(i?.4:0)+Math.sin(j*2.1)*.1],[.1,.035,.1]))))],['Reeds',()=>G(tuft(6,.6,'#a4d49a'),ring(4,(a,i)=>[cap('leaf',[Math.cos(a)*.2,0,Math.sin(a)*.2],[Math.cos(a)*.26,.9+i%2*.2,Math.sin(a)*.26],.025,{sway:.3}),cap('#b07a5e',[Math.cos(a)*.26,.85+i%2*.2,Math.sin(a)*.26],[Math.cos(a)*.27,1.1+i%2*.2,Math.sin(a)*.27],.065,{sway:.3})]))],['Bluebells',()=>G(ring(6,(a,i)=>spike(Math.cos(a)*.3,Math.sin(a)*.3,.5+i%2*.12,'#9fb8ff')))]];
