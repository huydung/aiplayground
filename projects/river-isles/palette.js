// Every surface has a chosen lit colour and a chosen shade colour. Shade drifts toward violet, never toward grey.
import * as T from './lib/three.module.min.js';
export const C=c=>new T.Color(c);
export const mix=(a,b,t)=>C(a).lerp(C(b),Math.max(0,Math.min(1,t)));
export const PAIRS={grass:['#aee08a','#62a9a4'],grass2:['#c9ea9a','#7cb8b0'],moss:['#a3bf73','#64908c'],snowcap:['#fffaf0','#b9b2e2'],earth:['#e0ab86','#a878a8'],rock:['#b8a9a6','#7d719f'],sand:['#f5deaa','#c79aa6'],water:['#66d3dc','#3f97c4'],wood:['#c98b56','#8a5679'],bark:['#9a6a4c','#63456a'],plank:['#e8b274','#a86f86'],white:['#fff8ea','#bdb0de'],cream:['#fde9c6','#cba3b8'],ink:['#3b2f4a','#2c2344'],leaf:['#86cf86','#4a97a0'],lime:['#b4d957','#5fa874'],pine:['#6cc0a0','#4580a8'],gold:['#ffd058','#d98a62'],red:['#f0624a','#ad3a6c'],blush:['#ff9d9a','#d0729c'],stone:['#cfc8bd','#8f84b0'],roof:['#f0805a','#b04c78']};
const byHex={};for(const [l,s] of Object.values(PAIRS))byHex[C(l).getHexString()]=s;
export function duo(c){const n=PAIRS[c];if(n)return[C(n[0]),C(n[1])];const l=C(c),o=byHex[l.getHexString()];if(o)return[l,C(o)];const h={};l.getHSL(h,T.SRGBColorSpace);let d=h.h*360;const up=d>62&&d<265;d+=up?22:-20;if(d<0)d+=360;const s=new T.Color().setHSL(d/360,h.s*.78,h.l*.66,T.SRGBColorSpace),g=h.s*(1-Math.abs(2*h.l-1));return[l,s.lerp(C('#a294d6').multiplyScalar(.25+h.l*.8),Math.max(0,.5-g)*1.1)]}
// one whole palette per moment: sun direction, tints, sky, sea, clouds, distant ridges, haze
const P=(dir,sun,shade,sky,glow,sea,cl,rg,fog)=>({dir,sun:C(sun),shade:C(shade),top:C(sky[0]),mid:C(sky[1]),hor:C(sky[2]),glow:C(glow),sea:C(sea[0]),sea2:C(sea[1]),cl:C(cl[0]),cs:C(cl[1]),r1:C(rg[0]),r2:C(rg[1]),near:fog[0],far:fog[1]});
export const TIMES=[
P([-13,14,9],'#fff6e2','#e6ecff',['#93c6f2','#d3daf6','#ffe6e0'],'#ffe2a8',['#92dcdd','#72c0d6'],['#fffaf0','#cfc6ea'],['#a9d2cf','#cbe2dd'],[42,170]),
P([-11,20,9],'#ffffff','#f2f4ff',['#86bdf0','#c3dcf8','#fdeaf0'],'#fff3c9',['#86dbe0','#68bfdc'],['#ffffff','#c3cdf0'],['#8fc7c4','#bcdfe0'],[46,190]),
P([-17,9,7],'#ffd9a6','#d9b4e0',['#8f9be0','#f6b7b4','#ffd79a'],'#ffb26a',['#cda3ea','#8f86e8'],['#ffe3c0','#d592b8'],['#c48fb4','#e5b0b2'],[36,160]),
P([-15,11,8],'#b9b4ec','#8a86cf',['#3b3f86','#7a6fb8','#e59fb0'],'#ff9d8a',['#6a78bd','#4a559f'],['#c9b7ea','#7f74bd'],['#5f5a9f','#8f7cb8'],[34,150])];
export const WX={calm:TIMES[1],
storm:P([-10,18,10],'#a9b2e2','#7a7ac0',['#363d70','#5d6499','#9c93bf'],'#b9a8d6',['#4a6fa3','#385688'],['#8f93c6','#4d4c86'],['#55588e','#7a7aae'],[30,130]),
rain:P([-11,18,10],'#d9e4f0','#b3b9e4',['#8ba6cc','#b9c9dc','#dfe0e0'],'#f2ead6',['#6fb0bd','#5494b0'],['#eef0f4','#a9acd6'],['#93adc0','#b7c8d2'],[32,135]),
wind:P([-13,16,10],'#fff4d6','#eef0ff',['#4db0ee','#a4def4','#fff2c8'],'#ffe49a',['#52cdd8','#35abd0'],['#ffffff','#c6cff2'],['#8fcabb','#bfe2d2'],[46,190]),
rainbow:P([-14,14,10],'#fff0dc','#f0dcf6',['#6cbcf0','#c6e4f6','#ffdfd2'],'#ffd0b8',['#66cfd8','#4fb0d0'],['#fffaf4','#e2bfe0'],['#a6c8d8','#d3d3e2'],[46,190]),
mist:P([-12,15,10],'#f3ecf4','#cfcdf0',['#a9bfe0','#cfdbe8','#f1ecee'],'#fbe9d8',['#a5d3dc','#86b4d8'],['#ffffff','#d0cbe8'],['#c3d3dd','#d9e2e8'],[24,95]),
snow:P([-13,13,10],'#fff1ea','#cfd2ff',['#8eace6','#cddcf6','#ffe8ee'],'#ffd8d8',['#93c5e4','#74a6d6'],['#ffffff','#c5c0ec'],['#b3bfe6','#d6d9f2'],[34,140])};
export function blend(a,b,k){const o={};for(const n in a)o[n]=a[n].isColor?a[n].clone().lerp(b[n],k):Array.isArray(a[n])?a[n].map((v,i)=>v+(b[n][i]-v)*k):a[n]+(b[n]-a[n])*k;return o}
export const timeAt=t=>{t=Math.max(0,Math.min(2.999,t*3));const i=Math.floor(t);return blend(TIMES[i],TIMES[i+1],t-i)};

// the season comes from the result, the weather from how you felt
export const MOODS={happy:['Happy','rainbow'],calm:['Calm','calm'],excited:['Excited','wind'],tired:['Tired','mist'],sad:['Sad','rain'],upset:['Upset','storm']};
export const SEASONS=['','Spring','Summer','Autumn','Winter'];
export const skyFor=(season,mood)=>{const w=WX[MOODS[mood][1]];return season==4?blend(w,WX.snow,mood=='upset'?.25:.5):season==3?blend(w,TIMES[2],mood=='upset'?.12:.32):season==1?blend(w,TIMES[0],.3):w};
