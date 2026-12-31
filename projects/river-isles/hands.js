// 169 starting hands -> what each one becomes on the isle
export const RK='AKQJT98765432';
export const MYTH={'72':['Jackalope','The worst hand, and it knows it'],'75':['Phoenix','Always comes back'],'86':['Dragon of Fortune','Lộc phát, 6 and 8'],'J2':['Jade Toad','Sits on its coins'],'33':['Three-Hump Serpent','One hump per three'],'J9':['Nine-Tailed Fox','Nine tails for the nine'],'97':['Lạc Bird','From the Đông Sơn drums'],'K7':['Griffin','Half king, half trouble'],'T5':['Golden Turtle','Rùa Vàng of the lake']};
const STRONG=new Set('AA KK QQ JJ TT 99 88 AKs AKo AQs AQo AJs AJo ATs KQs KQo KJs KTs QJs JTs'.split(' '));
const pts=i=>[10,8,7,6][i]??(14-i)/2;
export function kind(key){if(!key)return'deco';const a=RK.indexOf(key[0]),b=RK.indexOf(key[1]),two=key.slice(0,2);if(MYTH[two])return'myth';if(STRONG.has(key))return'strong';if(a===b)return'mid';const g=b-a-1;let s=pts(a)+(key[2]=='s'?2:0)-[0,1,2,4][g>3?9:g]||0;s=pts(a)+(key[2]=='s'?2:0)-(g>3?5:[0,1,2,4][g])+(g<2&&a>2?1:0);return s<=3?'deco':'mid'}
export const ALL=[];for(let i=0;i<13;i++)for(let j=0;j<13;j++)ALL.push(i==j?RK[i]+RK[i]:i<j?RK[i]+RK[j]+'s':RK[j]+RK[i]+'o');
