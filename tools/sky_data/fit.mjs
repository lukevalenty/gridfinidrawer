// Order: fit, stars1, stars2, moon, pack; places.py. The downloads (Wikidata queries, Horizons tables) are not in the repository; the results are, and never change
// Fits short series to JPL Horizons positions (DE441), 1899-2101. Output: series.json and the errors
import fs from 'fs'; const D='../sky_data/hor/', R=Math.PI/180, TAU=2*Math.PI;
const load=f=>fs.readFileSync(D+f,'utf8').trim().split('\n').map(l=>l.split(',').map(Number));
function solve(A,Y){ const n=A[0].length,k=Y.length,N=Array.from({length:n},()=>new Float64Array(n+k)); for(let r=0;r<A.length;r++){const a=A[r];for(let i=0;i<n;i++){const v=a[i];if(!v)continue;const Ni=N[i];for(let j=i;j<n;j++)Ni[j]+=v*a[j];for(let q=0;q<k;q++)Ni[n+q]+=v*Y[q][r];}} for(let i=0;i<n;i++)for(let j=0;j<i;j++)N[i][j]=N[j][i];for(let i=0;i<n;i++)N[i][i]+=1e-6;
 for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(N[j][i])>Math.abs(N[p][i]))p=j;[N[i],N[p]]=[N[p],N[i]];const d=N[i][i];if(Math.abs(d)<1e-12)throw 'sing '+i;for(let j=0;j<n;j++){if(j===i)continue;const f=N[j][i]/d;if(f)for(let q=i;q<n+k;q++)N[j][q]-=f*N[i][q];}}
 return Y.map((_,q)=>N.map((r,i)=>r[n+q]/r[i]));}
const ML={Me:[252.25032,149472.67411],V:[181.97910,58517.81539],E:[100.46457,35999.37245],Ma:[-4.55343,19140.30268],J:[34.39644,3034.74613],S:[49.95424,1222.49362],U:[313.23810,428.48203],N:[-55.12003,218.45945]};
const PE={Me:77.45780,V:131.60247,E:102.93768,Ma:-23.94363,J:14.72848,S:92.59888,U:170.95428,N:44.96476};
const K=Object.keys(ML), F={Me:'p199',V:'p299',E:'p399',Ma:'p4',J:'p5',S:'p6',U:'p7',N:'p8'};
const wrap=x=>x-TAU*Math.round(x/TAU);
const near={Me:['V','E','J'],V:['E','J','Ma'],E:['V','J','Ma'],Ma:['E','J','V'],J:['S','U'],S:['J','U'],U:['J','S','N'],N:['J','S','U']};
const out={}, as=1/R*3600;
for(const p of K){ const d=load(F[p]+'.csv'), T=d.map(r=>(r[0]-2451545)/36525), lam=q=>T.map(t=>(ML[q][0]+ML[q][1]*t)*R), me=lam(p);
 const lon=d.map((r,i)=>wrap(Math.atan2(r[2],r[1])-me[i])), rr=d.map(r=>Math.hypot(r[1],r[2],r[3])), lat=d.map((r,i)=>Math.asin(r[3]/rr[i]));
 const Y=[lon,lat,rr];
 let C=[]; const km=p==='Me'?9:p==='Ma'?7:5; for(let k=1;k<=km;k++)for(const pw of k<3&&'JS'.includes(p)?[0,1,2,3]:k<4?[0,1]:[0])C.push([[[p,k]],pw]);
 for(const o of near[p])for(let i=-6;i<=6;i++)for(let j=1;j<=6;j++){ if(Math.abs(i+j)>3)continue; C.push([i?[[p,i],[o,j]]:[[o,j]],0]); }
 if('UNSJ'.includes(p))for(const a of near[p])for(const b of near[p])if(a<b)C.push([[[p,1],[a,-1],[b,1]],0],[[[p,1],[a,1],[b,-1]],0],[[[a,1],[b,-1]],0]);
 const sp=c=>c[0].reduce((s,[q,k])=>s+ML[q][1]*k,0), keep=[]; for(const c of C){const s=Math.abs(sp(c));if(s<200)continue;if(c[1]===0&&keep.some(k=>k[1]===0&&Math.abs(Math.abs(sp(k))-s)<('JS'.includes(p)?90:150)))continue;keep.push(c);} C=keep;
 const cols=(C,i,t)=>{const o=[1,t,t*t,t*t*t];for(const [a,pw] of C){let x=0;for(const[q,k]of a)x+=(ML[q][0]+ML[q][1]*t)*R*k;const s=pw>1?(pw===2?t*t:t*t*t):pw?t:1;o.push(s*Math.cos(x),s*Math.sin(x));}return o;};
 const fitn=C=>{const A=T.map((t,i)=>cols(C,i,t));return [A,solve(A,Y)];};
 const lim=('JS'.includes(p)?3:8)/as;
 for(let g=0;g<4;g++){const[,S]=fitn(C);const C2=C.filter((c,j)=>{const a=q=>Math.hypot(S[q][4+2*j],S[q][5+2*j]);return a(0)>lim||a(1)>lim||a(2)/rr[0]>lim;});if(C2.length===C.length)break;C=C2;}
 const [A,S]=fitn(C);const S2=S.map(s=>s.map(x=>Math.round(x*1e6)));
 let e=[0,0,0];for(let i=0;i<A.length;i++){for(let q=0;q<3;q++){let v=0;for(let j=0;j<A[i].length;j++)v+=A[i][j]*S2[q][j]/1e6;e[q]=Math.max(e[q],Math.abs(v-Y[q][i])*(q<2?as/60:1));}}
 console.log(p,'terms',C.length,'max err arcmin lon',e[0].toFixed(2),'lat',e[1].toFixed(2),'r AU',e[2].toFixed(5));
 out[p]={L:ML[p],c:C.map(c=>[c[0].map(([q,k])=>[K.indexOf(q),k]).flat(),c[1]]),s:S2}; }
{ const d=load('p9.csv'),n=20,T=d.map(r=>(r[0]-2451545)/36525);let l=d.map(r=>Math.atan2(r[2],r[1]));for(let i=1;i<l.length;i++)l[i]=l[i-1]+wrap(l[i]-l[i-1]);const rr=d.map(r=>Math.hypot(r[1],r[2],r[3])),Y=[l,d.map((r,i)=>Math.asin(r[3]/rr[i])),rr];
 const ch=t=>{const o=[1,t/1.015];for(let i=2;i<n;i++)o.push(2*o[1]*o[i-1]-o[i-2]);const a=(34.39644+3034.74613*t)*R,b=(49.95424+1222.49362*t)*R;o.push(Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b));return o;};
 const A=T.map(ch),S=solve(A,Y).map(s=>s.map(x=>Math.round(x*1e6)));let e=[0,0,0];A.forEach((a,i)=>{for(let q=0;q<3;q++)e[q]=Math.max(e[q],Math.abs(a.reduce((v,x,j)=>v+x*S[q][j]/1e6,0)-Y[q][i])*(q<2?as/60:1));});console.log('P',e);out.P=S;}
{ const d=load('moon.csv'),T=d.map(r=>(r[0]-2451545)/36525),arg=t=>[297.8501921+445267.1114034*t-.0018819*t*t,357.5291092+35999.0502909*t,134.9633964+477198.8675055*t+.0087414*t*t,93.272095+483202.0175233*t-.0036539*t*t].map(x=>x*R),Lp=t=>(218.3164477+481267.88123421*t-.0015786*t*t-1.3969713*t)*R;
 const rr=d.map(r=>Math.hypot(r[1],r[2],r[3])),lon=d.map((r,i)=>wrap(Math.atan2(r[2],r[1])-Lp(T[i]))),lat=d.map((r,i)=>Math.asin(r[3]/rr[i]));
 const gen=odd=>{const C=[];for(let a=0;a<=4;a++)for(let m=-2;m<=2;m++)for(let b=-3;b<=3;b++)for(const f of odd?[-3,-1,1,3]:[-2,0,2]){const c=[a,m,b,f],s=c.find(x=>x);if(!s||s<0)continue;if(Math.abs(a)+Math.abs(m)+Math.abs(b)+Math.abs(f)>7)continue;C.push(c);}return C;};
 out.moon={};const go=(name,Y,odd,fn,lim,sc,ext)=>{let C=gen(odd);let S,A;for(let g=0;g<4;g++){A=T.map((t,i)=>{const v=arg(t);return [...ext(t),...C.map(c=>fn(c[0]*v[0]+c[1]*v[1]+c[2]*v[2]+c[3]*v[3]))];});S=solve(A,[Y])[0];const n=A[0].length-C.length,C2=C.filter((c,j)=>Math.abs(S[n+j])>lim);if(C2.length===C.length)break;C=C2;}S=S.map(x=>Math.round(x*sc));let e=0,q=0;A.forEach((a,i)=>{const r=a.reduce((v,x,j)=>v+x*S[j]/sc,0)-Y[i];e=Math.max(e,Math.abs(r));q+=r*r;});console.log('moon',name,C.length,'max',sc===1e6?e*as/60:e,'rms',sc===1e6?Math.sqrt(q/A.length)*as/60:Math.sqrt(q/A.length));out.moon[name]={c:C,s:S};};
 go('lon',lon,false,Math.sin,1.5/as,1e6,t=>[1,t,t*t]);go('lat',lat,true,Math.sin,1.5/as,1e6,t=>[1,t*Math.sin(Lp(t)),t*Math.cos(Lp(t))]);go('r',rr,false,Math.cos,6,1,t=>[1]);}
fs.writeFileSync('series.json',JSON.stringify(out));console.log(JSON.stringify(out).length);
