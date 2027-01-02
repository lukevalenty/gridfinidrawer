import fs from 'fs'; import {C,GREEK,NAMES} from './figs.mjs';
const D='../sky_data/wd/', all=JSON.parse(fs.readFileSync('stars1.json'));
const AL=new Map(all.map(s=>[s.i,s]));const V=new Map();for(const l of fs.readFileSync(D+'mag.csv','utf8').replace(/\r/g,'').trim().split('\n').slice(1)){const[i,m]=l.split(',');const k=i.split('/').pop();if(!V.has(k))V.set(k,[]);V.get(k).push(+m);}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1];};
for(const f of ['altm.csv','cat.csv','namem.csv'])for(const l of fs.readFileSync(D+f,'utf8').replace(/\r/g,'').trim().split('\n').slice(1)){const k=l.indexOf(','),i=l.slice(0,k).split('/').pop(),t=l.slice(k+1).replace(/"/g,'');const s=AL.get(i);if(!s)continue;if(f==='namem.csv'&&!s.l)s.l=t;if(s.alt.length<400)s.alt.push(t);}
const PX=new Map();for(const l of fs.readFileSync(D+'plxall.csv','utf8').replace(/\r/g,'').trim().split('\n').slice(1)){const[i,x,,r]=l.split(',');const k=i.split('/').pop(),q=r.split('/').pop();(PX.get(k)||PX.set(k,{}).get(k))[q]=+x;}
const abbr=Object.fromEntries(C.map(c=>[c.s.toLowerCase(),c.s])),gen=Object.fromEntries(C.map(c=>[c.g.toLowerCase().replace('ö','o'),c.s]));
const FULL={alpha:'alf',beta:'bet',gamma:'gam',delta:'del',epsilon:'eps',zeta:'zet',eta:'eta',theta:'tet',iota:'iot',kappa:'kap',lambda:'lam',mu:'mu',nu:'nu',xi:'ksi',omicron:'omi',pi:'pi',rho:'rho',sigma:'sig',tau:'tau',upsilon:'ups',phi:'phi',chi:'chi',psi:'psi',omega:'ome','α':'alf','β':'bet','γ':'gam','δ':'del','ε':'eps','ζ':'zet','η':'eta','θ':'tet','ι':'iot','κ':'kap','λ':'lam','μ':'mu','ν':'nu','ξ':'ksi','ο':'omi','π':'pi','ρ':'rho','σ':'sig','τ':'tau','υ':'ups','φ':'phi','χ':'chi','ψ':'psi','ω':'ome'};
const short=new Set(Object.values(FULL));const SUP={'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9};
const key=t=>{t=t.replace(/[¹²³⁴⁵⁶⁷⁸⁹]/g,c=>SUP[c]).replace(/\./g,'').replace(/^\*+ /,'').replace(/ +/g,' ').trim();const m=t.match(/^(\S+?)-?(\d*) ([A-Za-zöÖ]+(?: [A-Za-z]+)?)$/);if(!m)return null;let[,a,n,c]=m;c=c.toLowerCase().replace('ö','o').replace(/ ([a-d]|ab)$/,'');const k=abbr[c]||gen[c];if(!k)return null;if(/^\d+$/.test(a+n))return k+'.'+(+(a+n));a=a.toLowerCase();a=FULL[a]||(short.has(a)?a:null);return a?k+'.'+a+(n?+n:''):null;};
const by=new Map();let S=all.filter(s=>{s.m=med(V.get(s.i));return (s.sp||s.i==='XX')&&s.m<5.6&&!/nova/i.test(s.t.join());}).sort((a,b)=>a.m-b.m);
console.log('left out',all.filter(s=>!S.includes(s)&&s.m<4.6).map(s=>[s.l,s.m,s.sp,s.ra.toFixed(1),s.de.toFixed(1)].join(' ')).join('; '));
for(const s of S){s.k=new Set([s.l,...(s.also||[]),...s.alt].filter(Boolean).map(key).filter(Boolean));for(const k of s.k)if(!by.has(k))by.set(k,s);}
const find=(c,t)=>{if(t.includes('.'))[c,t]=t.split('.');if(/^\d/.test(t))return by.get(c+'.'+t);const a=GREEK[t[0]],n=t.slice(1);return by.get(c+'.'+a+n)||(n?by.get(c+'.'+a):['1','2','3'].map(x=>by.get(c+'.'+a+x)).filter(Boolean).sort((p,q)=>p.m-q.m)[0]);};
const ang=(a,b)=>Math.acos(Math.min(1,a.v.reduce((s,x,i)=>s+x*b.v[i],0)))*180/Math.PI;
for(const s of S)s.ks=s.k.size;
const miss=[];for(const c of C){c.L=c.f.map(p=>p.map(t=>{const s=find(c.s,t);if(!s)miss.push(c.s+'.'+t);return s;}));for(const p of c.L)for(let i=1;i<p.length;i++)if(p[i]&&p[i-1]){const d=ang(p[i],p[i-1]);if(d>17||d<.05)console.log('long',c.s,c.f[c.L.indexOf(p)][i-1],c.f[c.L.indexOf(p)][i],d.toFixed(1));}}
console.log('missing',miss.join(' '));
for(const q of NAMES.split(';')){const[c,l]=q.split(':');for(const e of l.split(',')){const i=e.indexOf(' ');if(i<0)continue;const s=find(c,e.slice(0,i));if(!s)console.log('name?',c,e);else if(s.name)console.log('twice',s.name,e,c);else s.name=e.slice(i+1);}}
// constellation: from the star's own designation, else Wikidata, else the nearest star that has one
const cn=Object.fromEntries(C.map(c=>[c.n,c.s]));for(const s of S){s.con=cn[s.c]||null;}for(const s of S)if(!s.con){const n=S.filter(o=>o.con).sort((a,b)=>ang(s,a)-ang(s,b))[0];s.con=n.con;s.guess=1;}
// what it is called without a proper name: Greek letter + genitive, or number + genitive, or HR/HD number
const G2=Object.fromEntries(Object.entries(FULL).filter(([k])=>k.length>1).map(([k,v])=>[v,k[0].toUpperCase()+k.slice(1)]));const gn=Object.fromEntries(C.map(c=>[c.s,c.g]));
let none=0;for(const s of S){const ks=[...s.k].filter(k=>k.startsWith(s.con+'.')).map(k=>k.slice(s.con.length+1));const g=ks.find(k=>/^[a-z]/.test(k)),f=ks.find(k=>/^\d/.test(k));if(g){const m=g.match(/^([a-z]+)(\d*)$/);s.d=G2[m[1]]+(m[2]?' '+m[2]:'')+' '+gn[s.con];s.g=g;}else if(f)s.d=f+' '+gn[s.con],s.fl=f;else{const h=[s.l,...s.alt].filter(Boolean).find(t=>/^HR \d+$/.test(t))||[s.l,...s.alt].filter(Boolean).find(t=>/^HD \d+$/.test(t));s.d=h||s.l||'';if(!s.d)none++;}const X=PX.get(s.i)||{};s.p=(s.m<4.3&&(X.Q28315126||X.Q66310660))||(s.px?med(s.px):0);}
console.log('stars',S.length,'no name',none,'guessed constellation',S.filter(s=>s.guess).length);
for(const m of [1,2,3,4,4.5,5,5.5])process.stdout.write(`<${m}: ${S.filter(s=>s.m<m).length}  `);console.log();
console.log(S.slice(0,110).map(s=>`${s.m.toFixed(2)} ${s.name||s.d} ${s.con} ${s.p?(3261.56/s.p).toFixed(0)+'ly':'-'}`).join('; '));
fs.writeFileSync('stars2.json',JSON.stringify({S:S.map(s=>({...s,k:[...s.k],alt:0,t:0})),F:C.map(c=>({...c,L:c.L.map(p=>p.map(s=>S.indexOf(s)))}))}));
