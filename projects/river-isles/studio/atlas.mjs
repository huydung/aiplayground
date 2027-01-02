// The texture atlas: one picture with every painted surface. Most tiles are nearly white, so a model's own colour shines through;
// the last ones carry their own colours. Drawn by code in a browser (bake.mjs does that) and saved as ../assets/atlas.webp.
export const SIZE=1024,CELL=128;
const T=6.2832;
// helpers work on a context whose tile is 0..1
const bg=(x,a,b,c)=>{const g=x.createLinearGradient(0,0,0,1);g.addColorStop(0,a);if(c)g.addColorStop(.5,c);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,1,1)};
const line=(x,c,w,...p)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(p[0],p[1]);if(p.length==4)x.lineTo(p[2],p[3]);else x.quadraticCurveTo(p[2],p[3],p[4],p[5]);x.stroke()};
const dot=(x,c,a,b,r,s=1,t=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,r*s,t,0,T);x.fill()};
const blotch=(x,r,n,c,a,b)=>{for(let i=0;i<n;i++){x.globalAlpha=.25+r()*.5;dot(x,c[r()*c.length|0],r(),r(),a+r()*(b-a),.5+r()*.5,r()*3)}x.globalAlpha=1};
const strokes=(x,r,n,c,l,w,ang=1.57,sp=.25)=>{for(let i=0;i<n;i++){const a=ang+(r()-.5)*sp*2,u=r(),v=r(),k=l*(.5+r());x.globalAlpha=.3+r()*.5;line(x,c[r()*c.length|0],w*(.5+r()),u,v,u+Math.cos(a)*k,v+Math.sin(a)*k)}x.globalAlpha=1};
const veins=(x,c,w,n)=>{line(x,c,w*1.9,.5,0,.5,1);for(let i=0;i<n;i++){const y=.04+i/n*.9;for(const k of[-1,1])line(x,c,w,.5,y,.5+k*.28,y+.05,.5+k*.5,y+.19)}};
// y runs from the foot (0) to the tip (1) of a leaf, petal or tube
export const TILES=[
['plain',1,1,(x,r)=>{bg(x,'#ececec','#fff');blotch(x,r,26,['#fff','#e6e6ec','#f4f0ea'],.05,.2)}],
['fur',1,1,(x,r)=>{bg(x,'#e9e6ea','#fbfaf6');strokes(x,r,240,['#fff','#d2cbd6','#efe8e0','#dcd6dc'],.13,.014)}],
['wool',1,1,(x,r)=>{bg(x,'#eeeaf0','#fff');for(let i=0;i<70;i++){const a=r(),b=r(),k=.05+r()*.07;x.globalAlpha=.55;x.strokeStyle=['#d8d0e0','#fff','#e6dfe6'][i%3];x.lineWidth=.018;x.beginPath();x.arc(a,b,k,r()*6,r()*6+3.5);x.stroke()}x.globalAlpha=1}],
['feather',1,1,(x,r)=>{bg(x,'#e9e7ef','#fff');for(let j=7;j>=0;j--)for(let i=-1;i<7;i++){const a=(i+(j%2?.5:0)+.5)/6,b=j/7;dot(x,'rgba(150,140,175,.28)',a,b+.015,.1,1.1);dot(x,['#f6f4fa','#fff','#eeebf4'][(i+j+9)%3],a,b,.095,1.1);line(x,'rgba(150,140,175,.25)',.006,a,b-.05,a,b+.08)}}],
['plume',1,1,(x,r)=>{bg(x,'#dedbe8','#fff');line(x,'#fff',.03,.5,0,.5,1);for(let i=0;i<34;i++){const y=i/34;for(const k of[-1,1])line(x,i%2?'rgba(140,130,170,.3)':'rgba(255,255,255,.8)',.012,.5,y,.5+k*.5,y+.2)}}],
['bark',1,1,(x,r)=>{bg(x,'#d6cdcc','#f4efe9');for(let i=0;i<30;i++){const a=r();x.globalAlpha=.35+r()*.4;line(x,['#8f7f86','#a79a9a','#fff','#fff'][i%4],.012+r()*.03,a,r(),a+(r()-.5)*.14,r(),a+(r()-.5)*.1,r())}x.globalAlpha=1}],
['rings',1,1,(x,r)=>{bg(x,'#dcd6d4','#f8f4ee');for(let i=0;i<9;i++)line(x,i%2?'rgba(120,100,110,.35)':'rgba(255,255,255,.8)',.03,0,i/9+r()*.03,.5,i/9+.05,1,i/9+r()*.03)}],
['leaf',1,1,(x,r)=>{bg(x,'#cfd8c6','#fffff0','#eef4e2');blotch(x,r,12,['#fff','#dfe8d4'],.06,.16);veins(x,'rgba(255,255,235,.75)',.016,7)}],
['blade',1,1,(x,r)=>{bg(x,'#c4d0c0','#ffffee','#eaf2e0');for(let i=0;i<9;i++)line(x,i%2?'rgba(110,140,110,.28)':'rgba(255,255,240,.7)',.016,i/8,0,i/8,1);line(x,'#fffff2',.05,.5,0,.5,1)}],
['petal',1,1,(x,r)=>{bg(x,'#d9c9d8','#ffffff','#f3ecf3');for(let i=0;i<15;i++){const a=(i-7)/7;line(x,i%2?'rgba(190,150,185,.34)':'rgba(255,255,255,.75)',.013,.5+a*.16,0,.5+a*.34,.5,.5+a*.52,1)}}],
['dab',1,1,(x,r)=>{bg(x,'#d6e0cc','#fdfff2');for(let i=0;i<150;i++){x.globalAlpha=.3+r()*.45;dot(x,['#fffff0','#b9c9b4','#e6f0d8','#cbd9c2'][i%4],r(),r(),.03+r()*.03,.5,r()*3)}x.globalAlpha=1}],
['rock',1,1,(x,r)=>{bg(x,'#d9d5dd','#fbf8f4');blotch(x,r,40,['#fff','#c3bdcb','#e9e4e6'],.03,.14);for(let i=0;i<7;i++)line(x,'rgba(110,100,130,.35)',.01,r(),r(),r(),r(),r(),r())}],
['scale',1,1,(x,r)=>{bg(x,'#dcdae4','#fff');for(let j=9;j>=0;j--)for(let i=-1;i<9;i++){const a=(i+(j%2?.5:0)+.5)/8,b=j/9;dot(x,'rgba(110,90,120,.34)',a,b+.02,.072);dot(x,(i+j)%3?'#f4f2f6':'#fff',a,b,.064)}}],
['shell',1,1,(x,r)=>{bg(x,'#e2dce0','#fff');for(let i=0;i<14;i++)line(x,i%2?'rgba(150,120,140,.3)':'rgba(255,255,255,.9)',.02,0,i/14,.5,i/14+.03,1,i/14)}],
['gloss',1,1,(x,r)=>{bg(x,'#c9c4d4','#ffffff','#e2dee8');blotch(x,r,9,['#fff','#d8d3e0'],.08,.2)}],
['sand',1,1,(x,r)=>{bg(x,'#f0e8dc','#fff');for(let i=0;i<220;i++){x.globalAlpha=.5;dot(x,['#fff','#cfc0b4','#e6d8c8'][i%3],r(),r(),.008+r()*.008)}x.globalAlpha=1}],
['water',1,1,(x,r)=>{bg(x,'#dfeef2','#fff');for(let i=0;i<16;i++)line(x,i%2?'#fff':'rgba(130,180,200,.35)',.016,r(),r(),r(),r(),r(),r())}],
['seeds',1,1,(x,r)=>{bg(x,'#b9a79c','#b9a79c');for(let i=0;i<210;i++){const q=Math.sqrt(i/210)*.5,a=i*2.39996;dot(x,i<60?'#e9ddb0':i%2?'#fff':'#8d7a72',.5+Math.cos(a)*q,.5+Math.sin(a)*q,.014+q*.028)}}],
['felt',1,1,(x,r)=>{bg(x,'#dcd0c8','#fff');strokes(x,r,360,['#fff','#b5a59c','#eadfd6'],.035,.012,0,3)}],
['gill',1,1,(x,r)=>{bg(x,'#cdbfc0','#fff');for(let i=0;i<22;i++)line(x,i%2?'#fff':'rgba(140,110,120,.4)',.014,i/21,0,i/21,1)}],
// ---- tiles with their own colours
['eye',1,1,(x,r)=>{x.fillStyle='#1d1420';x.fillRect(0,0,1,1);const g=x.createRadialGradient(.5,.62,.02,.5,.5,.5);g.addColorStop(0,'#8a5a3a');g.addColorStop(.55,'#4a2c26');g.addColorStop(1,'#1d1420');x.fillStyle=g;x.fillRect(0,0,1,1);dot(x,'#140d16',.5,.5,.25);dot(x,'#fff',.34,.66,.13);dot(x,'rgba(255,255,255,.7)',.66,.34,.06)}],
['wing',2,1,(x,r)=>{const g=x.createLinearGradient(0,0,1,0);g.addColorStop(0,'#f6b8a8');g.addColorStop(.35,'#eaf6fb');g.addColorStop(1,'#cfe9f6');x.fillStyle=g;x.fillRect(0,0,1,1);for(let i=0;i<9;i++)line(x,'rgba(150,70,80,.55)',.014,0,.5+(i-4)*.05,.5,.5+(i-4)*.11,1,.5+(i-4)*.13);for(let i=1;i<20;i++)line(x,'rgba(150,70,80,.38)',.007,i/20,0,i/20+.02,1);x.fillStyle='#c9455a';x.fillRect(.84,.84,.09,.1);line(x,'#c9455a',.04,0,.985,1,.985)}],
['pansyA',1,1,(x,r)=>pansy(x,r,'#7a49d8','#b795ff','#ffd23c')],['pansyB',1,1,(x,r)=>pansy(x,r,'#ffbe2e','#ffe98c','#ff8a2a')],['pansyC',1,1,(x,r)=>pansy(x,r,'#e85a95','#ffc1d8','#ffe36a')],
['spot',1,1,(x,r)=>{x.fillStyle='#fff';x.fillRect(0,0,1,1);for(const[a,b,c]of[[.5,.2,.13],[.32,.42,.1],[.68,.46,.11],[.45,.66,.08],[.64,.74,.07],[.36,.86,.05]]){dot(x,'#f7d7ec',a,b,c*1.5,1.2);dot(x,'#8f2f6a',a,b,c*.85,1.1)}}],
];
// a pansy petal seen from its foot: dark whiskers over the throat colour, pale rim
function pansy(x,r,a,b,y){bg(x,y,b,a);const g=x.createRadialGradient(.5,0,.02,.5,0,1);g.addColorStop(0,y);g.addColorStop(.16,y);g.addColorStop(.2,'#3a1838');g.addColorStop(.46,'#54205a');g.addColorStop(.56,a);g.addColorStop(.86,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,1,1);for(let i=-4;i<5;i++)line(x,'rgba(40,14,44,.6)',.014,.5+i*.02,.12,.5+i*.06,.4,.5+i*.095,.66)}
// where each tile lies: [x,y,w,h] in cells
export const PLACE={};{const used=new Set();for(const[n,w,h]of TILES){out:for(let y=0;y<8;y++)for(let x=0;x+w<=8;x++){let ok=1;for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(used.has((x+i)+','+(y+j)))ok=0;if(ok){for(let i=0;i<w;i++)for(let j=0;j<h;j++)used.add((x+i)+','+(y+j));PLACE[n]=[x,y,w,h];break out}}}}
// y goes up in a tile, like in the models
export function paint(x){TILES.forEach(([n,w,h,f],k)=>{const[a,b]=PLACE[n];let s=k*97+5;const r=()=>{s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0;let t=s^s+Math.imul(s^s>>>7,61|s);return((t^t>>>14)>>>0)/4294967296};x.save();x.beginPath();x.rect(a*CELL,b*CELL,w*CELL,h*CELL);x.clip();x.translate(a*CELL,(b+h)*CELL);x.scale(w*CELL,-h*CELL);f(x,r);x.restore()})}
