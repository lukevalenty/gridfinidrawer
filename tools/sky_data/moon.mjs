// A small picture of the near side of the Moon from the topography theme's globe (NASA LRO): brightness and height, 112 x 112 in the plane of the sky
import fs from 'fs'; import {createRequire} from 'module'; const require=createRequire(import.meta.url), T='../topo/configurator/themes/';
globalThis.self=globalThis; const Topo=(require(T+'topo.js'),globalThis.Topo)||require(T+'topo.js'); require(T+'topo_globes/moon.js');
const g=Topo.globe('moon');console.log(Object.keys(g),g.w,g.h,g.lo,g.hi,!!g.tone); const n=112,R=180/Math.PI,t=[],h=[];
for(let j=0;j<n;j++)for(let i=0;i<n;i++){let x=(i+.5)/n*2-1,y=1-(j+.5)/n*2;const r=Math.hypot(x,y);if(r>.995){x*=.995/r;y*=.995/r;}const z=Math.sqrt(1-x*x-y*y),la=Math.asin(y)*R,lo=Math.atan2(x,z)*R;t.push(g.tone(la,lo));h.push(g.height(la,lo));}
const N=192;h.length=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){let x=(i+.5)/N*2-1,y=1-(j+.5)/N*2;const r=Math.hypot(x,y);if(r>.995){x*=.995/r;y*=.995/r;}const z=Math.sqrt(1-x*x-y*y);h.push(g.height(Math.asin(y)*R,Math.atan2(x,z)*R));}
const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length*p)];console.log('tone',q(t,.02),q(t,.25),q(t,.5),q(t,.75),q(t,.98),'h',q(h,.02),q(h,.5),q(h,.98));
const pk=(a,lo,hi)=>a.map(v=>{let k=Math.round(Math.max(0,Math.min(1,(v-lo)/(hi-lo)))*60);k+=35;if(k>=92)k++;return String.fromCharCode(k);}).join('');
const a=q(t,.01),b=q(t,.99),c=q(h,.005),d=q(h,.995);fs.writeFileSync('moon.json',JSON.stringify({n,N,h:[Math.round(c),Math.round(d)],T:pk(t,a,b),H:pk(h,c,d)}));
for(let j=0;j<n;j+=4){let s='';for(let i=0;i<n;i+=2){const k=Math.max(0,Math.min(9,Math.floor((t[j*n+i]-a)/(b-a)*9.9)));s+=' .:-=+*#%@'[k];}console.log(s);}
