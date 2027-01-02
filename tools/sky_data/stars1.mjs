import fs from 'fs'; const D='../sky_data/wd/';
const csv=f=>{const o=[];for(const l of fs.readFileSync(D+f,'utf8').replace(/\r/g,'').trim().split('\n').slice(1)){const r=[];let s='',q=false;for(const c of l){if(c==='"')q=!q;else if(c===','&&!q){r.push(s);s='';}else s+=c;}r.push(s);r[0]=r[0].split('/').pop();o.push(r);}return o;};
const S=new Map(); for(const[i,m]of csv('mag.csv')){const s=S.get(i)||{i,m:99,alt:[],t:[]};s.m=Math.min(s.m,+m);S.set(i,s);}
for(const[i,a,b]of csv('pos.csv')){const s=S.get(i);if(s&&(s.ra===undefined)){s.ra=+a;s.de=+b;}}
for(const[i,a]of csv('plx.csv')){const s=S.get(i);if(s)(s.px=s.px||[]).push(+a);} for(const[i,a]of csv('spec.csv')){const s=S.get(i);if(s&&!s.sp)s.sp=a;}
for(const[i,a]of csv('name.csv')){const s=S.get(i);if(s)s.l=a;} for(const[i,a]of csv('alt.csv')){const s=S.get(i);if(s)s.alt.push(a);} for(const[i,,a]of csv('type.csv')){const s=S.get(i);if(s)s.t.push(a);}
for(const[i,a]of csv('const.csv')){const s=S.get(i);if(s)s.c=a;} for(const[i,a]of csv('b.csv')){const s=S.get(i);if(s)s.b=+a;}
let L=[...S.values()]; const bad=/galaxy|cluster|nebula|planet|satellite|region|association|stellar stream|supernova|constellation|comet/i;
console.log('all',L.length,'no pos',L.filter(s=>s.ra===undefined).sort((a,b)=>a.m-b.m).slice(0,25).map(s=>s.l+' '+s.m+' '+s.t[0]).join('; '));
const drop=L.filter(s=>s.ra!==undefined&&s.t.some(t=>bad.test(t))&&!s.t.some(t=>/star$|star,|binary/.test(t)&&!/cluster/.test(t)));console.log('dropped',drop.map(s=>s.l+' '+s.m).join('; '));
L=L.filter(s=>s.ra!==undefined&&!drop.includes(s)).sort((a,b)=>a.m-b.m);
const R=Math.PI/180,v=s=>[Math.cos(s.de*R)*Math.cos(s.ra*R),Math.cos(s.de*R)*Math.sin(s.ra*R),Math.sin(s.de*R)];const out=[];
for(const s of L){s.v=v(s);const near=out.find(o=>o.v[0]*s.v[0]+o.v[1]*s.v[1]+o.v[2]*s.v[2]>Math.cos(70/3600*R));if(near){near.also=(near.also||[]).concat(s.l||'');for(const k of ['l','sp','px','b','c'])if(near[k]===undefined)near[k]=s[k];near.alt.push(...s.alt,s.l||'');continue;}out.push(s);}
console.log('stars',out.length); for(const m of [1,2,3,4,4.5,5,5.5])process.stdout.write(`<${m}: ${out.filter(s=>s.m<m).length}  `);
console.log();for(const s of out.slice(0,60))console.log(s.m,s.l,s.c,s.ra.toFixed(2),s.de.toFixed(2),s.px,s.sp,'B',s.b,(s.also||[]).join('|'));
console.log('no px <4.5',out.filter(s=>s.m<4.5&&!s.px).length,'no sp',out.filter(s=>!s.sp).length,'no c',out.filter(s=>!s.c).length,'no label',out.filter(s=>!s.l).length);
fs.writeFileSync('stars1.json',JSON.stringify(out));
