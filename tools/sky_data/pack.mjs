import fs from 'fs'; import {C} from './figs.mjs'; const J=JSON.parse(fs.readFileSync('stars2.json')),D='../sky_data/wd/';
// ---- position check against the 2MASS name, which is a position itself
const P2=new Map();for(const l of fs.readFileSync(D+'cat.csv','utf8').replace(/\r/g,'').split('\n')){const m=l.match(/(Q\d+),"?2MASS J(\d\d)(\d\d)(\d\d)(\d\d)([+-])(\d\d)(\d\d)(\d\d)/);if(m)P2.set(m[1],[15*(+m[2]+m[3]/60+(+m[4]+m[5]/100)/3600),(m[6]==='-'?-1:1)*(+m[7]+m[8]/60+m[9]/3600)]);}
let S=J.S,n=0;const bad=[];for(const s of S){const p=P2.get(s.i);if(!p)continue;n++;const d=Math.hypot((p[0]-s.ra)*Math.cos(s.de*Math.PI/180),p[1]-s.de);if(d>.03)bad.push([s.name||s.d,s.m,d.toFixed(2)].join(' ')),d>.2&&(s.ra=p[0],s.de=p[1],s.fixed=1);}
console.log('checked against 2MASS',n,'of',S.length,'| off by more than 0.03 deg:',bad.join('; '));
console.log('no second position:',S.filter(s=>!P2.has(s.i)&&s.m<4).length,'under 4.0');
// ---- what Wikidata lacks or has in a broken form; well-known values, entered by hand
const add=(con,g,d,ra,de,m,bv,ly,name)=>S.push({con,g,d,ra,de,m,b:m+bv,p:3261.56/ly,name,ks:1});
add('Vel','del','Delta Velorum',131.176,-54.709,1.96,.04,80.6,'Alsephina');add('Hya','tet','Theta Hydrae',138.591,2.314,3.88,-.06,113);add('Dra','nu','Nu Draconis',263.05,55.18,4.13,.26,99);add('Psc','ome','Omega Piscium',359.828,6.863,4.01,.42,106);add('UMi','eta','Eta Ursae Minoris',244.376,75.755,4.95,.37,97);add('Vul','13','13 Vulpeculae',298.366,24.08,4.57,-.06,330);add('CrB','gam','Gamma Coronae Borealis',235.686,26.296,3.84,0,146);add('Boo','x','',0,0,99,0,1);S.pop();
S=S.filter(s=>!(s.d==='HR 868'));
const V=s=>{const R=Math.PI/180;return[Math.cos(s.de*R)*Math.cos(s.ra*R),Math.cos(s.de*R)*Math.sin(s.ra*R),Math.sin(s.de*R)];};S.forEach(s=>s.v=V(s));S.sort((a,b)=>a.m-b.m);
// close together twice (added ones next to a component)
for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i].v,b=S[j].v;if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>Math.cos(75/3600*Math.PI/180)){console.log('double',S[i].name||S[i].d,S[j].name||S[j].d);if(!S[j].name)S.splice(j--,1);}}
// ---- figures again, with what was added
const {GREEK}=await import('./figs.mjs');const old=J.S;const fig=J.F.map((c,ci)=>c.L.map((p,pi)=>p.map((ix,k)=>{let s=ix>=0?S.indexOf(old[ix]):-1;if(s<0){const t=C[ci].f[pi][k],g=/^\d/.test(t)?t:GREEK[t[0]];s=S.findIndex(x=>x.con===c.s&&x.g&&x.g.replace(/\d+$/,y=>/^\d/.test(x.g)?y:'')===g);}if(s<0)console.log('figure lacks',c.s,C[ci].f[pi][k]);return s;})));
// ---- packing: 9 letters for each star, base 92
const AB=[];for(let i=35;AB.length<92;i++)if(i!==92&&i!==96)AB.push(String.fromCharCode(i));const e=(v,n)=>{let o='';v=Math.round(v);for(let i=0;i<n;i++){o=AB[v%92]+o;v=Math.floor(v/92);}if(v)throw 'big';return o;};
const col=s=>{const b=s.b!==undefined?s.b-s.m:null;if(b!==null&&b>-.5&&b<2.5)return b<-.05?0:b<.35?1:b<.9?2:b<1.45?3:4;const c=(s.sp||'A')[0];return({O:0,B:0,A:1,F:2,G:2,K:3,M:4}[c]??1);};
const CI=Object.fromEntries(C.map((c,i)=>[c.s,i]));const G=['alf','bet','gam','del','eps','zet','eta','tet','iot','kap','lam','mu','nu','ksi','omi','pi','rho','sig','tau','ups','phi','chi','psi','ome'];
let a='',names=[],ds=[];for(const s of S){const ra=((Math.round(s.ra*100)%36000)+36000)%36000,de=Math.round((s.de+90)*100),ly=s.p>0?Math.min(899,1+Math.round(Math.log(3261.56/s.p)/Math.log(1.0102))):0;a+=e((ra*18001+de)*5+col(s),5)+e((Math.round((s.m+2)*20)*900+Math.max(0,ly))*88+CI[s.con],4);
 let d='';if(s.g&&!/^\d/.test(s.g)){const m=s.g.match(/^([a-z]+)(\d*)$/);d=String.fromCharCode(97+G.indexOf(m[1]))+m[2];}else{const f=s.g||s.fl;if(f)d=f;else{const h=(s.d||'').match(/^(HR|HD) (\d+)$/);d=h?(h[1]==='HR'?'H':'D')+h[2]:'';if(!h)console.log('designation?',s.d,s.m);}}ds.push(d);if(s.name)names.push(S.indexOf(s)+s.name);}
// ---- objects beyond the stars
import {execFileSync} from 'child_process';
const M=JSON.parse(execFileSync('python3',['-I','mess.py'])).map(o=>o);
const X=[['Large Magellanic Cloud','g',80.9,-69.76,163000],['Small Magellanic Cloud','g',13.16,-72.8,200000],['Omega Centauri','k',201.7,-47.48,17000],['47 Tucanae','k',6.02,-72.08,14500],['Carina Nebula','n',161.27,-59.87,8500],['Double Cluster','o',34.75,57.14,7500],['Jewel Box','o',193.4,-60.37,6400],['Sculptor Galaxy','g',11.89,-25.29,11400000],['Centaurus A','g',201.37,-43.02,12000000],['Hyades','o',66.75,15.87,153],['Rosette Nebula','n',97.98,4.94,5200],['Helix Nebula','p',337.41,-20.84,650],['Veil Nebula','n',312.75,30.7,2400],['North America Nebula','n',314.75,44.5,2600]];
const obj=[...M,...X];
const ser=JSON.parse(fs.readFileSync('series.json'));
// EV and the rest are in sky.js
const out=`// The real sky, packed: ${S.length} stars down to magnitude 5.6, ${obj.length} clusters, nebulae and galaxies, the lines of the 88 constellations, and short series for Sun, Moon and planets, 1900 to 2100.
// Stars and objects: Wikidata (CC0). Moon: brightness and heights from NASA's Lunar Reconnaissance Orbiter, from the topography theme. Lines: drawn for this project. Series: fitted to positions from NASA/JPL Horizons (DE441). Made by tools/sky_data/, read by sky.js. This file never changes: another catalog gets another name, so that old drawings stay the same.
(function (r) { r.SkyData = { n: ${S.length},
S: ${JSON.stringify(a)},
D: ${JSON.stringify(ds.join(' '))},
N: ${JSON.stringify(names.join('|'))},
C: ${JSON.stringify(C.map((c,i)=>[c.s,c.n,c.g,fig[i].map(p=>p.map(x=>x.toString(36)).join(' ')).join('/')].join('|')).join(';'))},
X: ${JSON.stringify(obj)},
P: ${JSON.stringify(ser)},
M: ${fs.readFileSync('moon.json','utf8')} }; })(typeof self !== 'undefined' ? self : globalThis);
`;
fs.mkdirSync('../sky/configurator/themes',{recursive:true});fs.writeFileSync('../sky/configurator/themes/sky_data.js',out);const z=await import('zlib');console.log('sky_data.js',out.length,'bytes; gzip',z.gzipSync(out).length,'stars',S.length,'S',a.length,'D',ds.join(' ').length,'ser',JSON.stringify(ser).length);
