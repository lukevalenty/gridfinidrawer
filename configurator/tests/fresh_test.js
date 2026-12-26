// No stale piece: after each of N random single changes the picture (units kept, shared, built ahead) must equal one built from nothing:
// every unit of every drawer from ALL settings, in engines of the test's own. drv.js PAGE tests/fresh_test.js N SEED
module.exports = async c => {
  const { ev, sl } = c, [N, SEED] = c.args;
  await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });       // (not the introduction)
  await c.size(1200, 800); await c.go();
  for (let i = 0; i < 200; i++) { if (await ev(`!!window.gfd&&/^Rendered/.test(statustext.textContent)`)) break; await sl(300); }
  await ev(`window.__p='';window.__o=null;(async()=>{
    let x=${+SEED || 1};const r=()=>(x=(x*48271)%2147483647)/2147483647,pick=a=>a[Math.floor(r()*a.length)],U=Render.U,src=await (await fetch('scad.json')).json();
    const module=await WebAssembly.compile(await (await fetch('wasm/openscad.wasm')).arrayBuffer()),fonts={};for(const n of ['LiberationSans-Bold.ttf','LiberationSans-Regular.ttf'])fonts[n]=await (await fetch('fonts/'+n)).arrayBuffer();
    const W=Array.from({length:2},()=>{const w=new Worker('viewworker.js',{type:'module'});w.postMessage({type:'init',module,model:src.view,fonts,most:2e8});return {w,tail:Promise.resolve()}});let turn=0;
    const fresh=(unit,drawer,set)=>{const s=W[turn++%W.length];return s.tail=s.tail.then(()=>new Promise((res,rej)=>{s.w.onmessage=({data:m})=>{if(m.type==='ready')return;m.type==='error'?rej(new Error(m.message)):res(m.bodies)};s.w.postMessage({type:'unit',id:1,unit,drawer,set})}))};
    // (the engine does not always write triangles in the same order, now and then it leaves another needless point on a straight edge, and units built beforehand are kept in thousandths of a mm)
    const grid=P=>{const g=new Map();for(let i=0;i<P.length;i+=3){const k=[0,1,2].map(d=>Math.floor(P[i+d]*100)).join();(g.get(k)||g.set(k,[]).get(k)).push(i)}return g};
    const covered=(A,B)=>{const g=grid(B);let off=0;for(let i=0;i<A.length;i+=3){let ok=false;const c=[0,1,2].map(d=>[...new Set([Math.floor((A[i+d]-0.002)*100),Math.floor((A[i+d]+0.002)*100)])]);
      for(const x of c[0])for(const y of c[1])for(const z of c[2])if(!ok)for(const j of g.get([x,y,z].join())||[])if(Math.abs(A[i]-B[j])<=0.002&&Math.abs(A[i+1]-B[j+1])<=0.002&&Math.abs(A[i+2]-B[j+2])<=0.002){ok=true;break}if(!ok)off++}return off<=A.length/60};
    const far=(A,B)=>{let w=0,at='';for(let i=0;i<A.length;i+=3){let m=1e9;for(let j=0;j<B.length&&m>1e-4;j+=3){const d=Math.max(Math.abs(A[i]-B[j]),Math.abs(A[i+1]-B[j+1]),Math.abs(A[i+2]-B[j+2]));if(d<m)m=d}if(m>w){w=m;at=[...A.subarray(i,i+3)].map(v=>v.toFixed(2)).join()}}return w.toFixed(4)+' at '+at};
    const sums=q=>{let area=0,vol=0;const P=q.position,X=q.index;for(let i=0;i<X.length;i+=3){const a=3*X[i],b=3*X[i+1],c=3*X[i+2],u=[0,1,2].map(d=>P[b+d]-P[a+d]),v=[0,1,2].map(d=>P[c+d]-P[a+d]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];area+=Math.hypot(...n)/2;vol+=(n[0]*P[a]+n[1]*P[a+1]+n[2]*P[a+2])/6}return[area,vol]};
    let exactly=0;const same=(a,b)=>{if(a.position.length===b.position.length&&a.position.every((v,i)=>v===b.position[i])&&a.index.length===b.index.length&&a.index.every((v,i)=>v===b.index[i])){exactly++;return true}
      const s=sums(a),t=sums(b);return Math.abs(s[0]-t[0])<2e-5*t[0]+0.1&&Math.abs(s[1]-t[1])<=2e-5*Math.abs(t[1])+0.5&&covered(a.position,b.position)&&covered(b.position,a.position)};
    let S={drawer_bin_units:[6,6,6],label_texts:['Screws','Nuts','Washers'],num_drawers:3,joint_marks:'color',foot_shape:'L'},bad=[],n=0,pieces=0,built=0,ahead=0;
    const step=s=>{const o=JSON.parse(JSON.stringify(s)),W=o.grid_width||4,D=o.grid_depth||4;o.drawer_bin_units=Array.from({length:o.num_drawers},(_,i)=>o.drawer_bin_units[i]??(o.bin_units||U.def.bin_units));switch(pick(['w','w','d','d','n','h','h','h','text','handle','cov','edges','carry','lock','feet','ink','ge','open','raise','lever','fit','pockets','wall','holder','simple','simple','build','build','stop','release','release','firm','firm','thin','thin','pull','tstop','keys','move','move','move'])){
      case 'w':o.grid_width=Math.max(2,Math.min(8,W+pick([1,-1])));break;case 'd':o.grid_depth=Math.max(2,Math.min(8,D+pick([1,-1])));break;
      case 'n':if(o.num_drawers>1&&r()<.5){o.num_drawers--;o.drawer_bin_units.pop()}else if(o.num_drawers<5){o.num_drawers++;o.drawer_bin_units.push(pick([4,5,6,8]))}break;
      case 'h':{const k=Math.floor(r()*o.num_drawers);if(o.drawer_bin_units[k]!=='one layer')o.drawer_bin_units[k]=Math.max(4,Math.min(12,o.drawer_bin_units[k]+pick([1,-1,2])));break}
      case 'text':o.label_texts[Math.floor(r()*o.num_drawers)]=pick(['A','Bits','','M3','Long words']);break;case 'handle':o.handle_style=pick(['original','none','flip_pull']);break;
      case 'cov':o.covered_drawers=!o.covered_drawers;break;case 'edges':o.safe_edges=!o.safe_edges;break;case 'carry':o.carry_handle=!o.carry_handle;break;case 'lock':o.drawer_lock=o.drawer_lock==='blade'?'none':'blade';o.lock_marks=pick(['inlay','engraved']);break;
      case 'feet':o.feet=o.feet===false||r()<.5;o.feet_style=pick(['printed','push_in','solid']);break;case 'ink':o.joint_marks=pick(['color','engraved']);break;case 'ge':o.grid_extra_thickness=pick([5,7,9]);break;case 'open':o.drawer_open=pick([0,50,110]);break;case 'raise':o.carry_handle_raised=!o.carry_handle_raised;break;
      case 'lever':o.lever_marks=pick(['follow','color','none']);break;
      case 'simple':{const k=Math.floor(r()*o.num_drawers),e=Array.from({length:o.num_drawers},(_,i)=>(o.drawer_slides_each||[])[i]||'');e[k]=e[k]?'':'simple';o.drawer_slides_each=e;break}case 'build':o.simple_drawer_build=pick(['body_front','one_piece','parts']);break;case 'stop':o.simple_stop=o.simple_stop===false;break;case 'release':o.simple_release=o.simple_release==='squeeze'?'press':'squeeze';break;
      case 'firm':o.firm_corners=!o.firm_corners;break;case 'pull':o.one_layer_pull=o.one_layer_pull==='push_button'?'columns':'push_button';break;case 'tstop':o.one_layer_stop=!o.one_layer_stop;break;case 'keys':o.one_layer_keys=!o.one_layer_keys;break;
      case 'move':{const L=Drawers.list(k=>k in o?o[k]:U.def[k]);if(L.length>1){const m=Drawers.moved(L,Math.floor(r()*L.length),Math.floor(r()*L.length)).map(k=>L[k]);Object.assign(o,Drawers.save(m,k=>k in o?o[k]:U.def[k]))}break}      // another order of the drawers
      case 'thin':{const k=Math.floor(r()*o.num_drawers);if(k){o.drawer_bin_units[k]=o.drawer_bin_units[k]==='one layer'?6:'one layer';o.drawer_bottom='pencils'}break}
      case 'fit':o.fit=pick([0.15,0.2]);break;case 'pockets':o.open_pockets=o.open_pockets===false;break;case 'wall':o.wall_thickness=pick([7.5,8]);break;case 'holder':o.label_holder=o.label_holder===false}
      if((o.grid_width||4)<4||(o.grid_depth||4)<4){delete o.carry_handle;delete o.drawer_lock}if(o.drawer_bin_units.includes('one layer')){o.covered_drawers=true;delete o.fit;delete o.wall_thickness;delete o.wall_takes_both;o.grid_width=Math.min(6,o.grid_width||4);o.grid_depth=Math.max(3,o.grid_depth||4)}return o};
    while(n<${+N || 50}){const T=step(S),before=new Set(Render.units.keys());let pic;try{pic=await Render.exact(T)}catch(e){continue}
      S=T;n++;const all=U.all(S);for(const k of ['drawer_open'])if(S[k])all[k]=U.def[k]===undefined?'0':String(S[k]);const plan=U.plan(S);built+=pic.built;
      const res=await Promise.all(plan.units.map(p=>fresh(p.unit,p.drawer,all)));
      plan.units.forEach((p,i)=>{const a=pic.units[i].bodies,b=res[i];pieces++;if(a.length!==b.length||!a.every((q,j)=>q.i===b[j].i&&same(q,b[j])))bad.push([n,p.unit,p.drawer,p.key,'kept/fresh points per body',a.map(q=>q.i+':'+q.position.length/3).join(),b.map(q=>q.i+':'+q.position.length/3).join(),'area, volume, farthest point:',...a.flatMap((q,j)=>b[j]?[sums(q).map(v=>v.toFixed(2)).join('/'),sums(b[j]).map(v=>v.toFixed(2)).join('/'),far(q.position,b[j].position),far(b[j].position,q.position)]:['missing']),'largest step',Math.max(...a.map((q,j)=>b[j]&&b[j].position.length===q.position.length?q.position.reduce((m,v,z)=>Math.max(m,Math.abs(v-b[j].position[z])),0):-1)),JSON.stringify(all)].join(' '))});
      if(r()<.3)Render.likely([step(S),step(S),step(S)]);window.__p=n+' '+bad.length}
    return JSON.stringify({changes:n,units:pieces,built,exactly,bad:bad.length,first:bad.slice(0,4)})})().then(v=>window.__o=v,e=>window.__o='ERR '+e.stack);0`);
  let v = null; while (!v) { await sl(1000); v = await ev('window.__o'); }
  console.log(v);
};
