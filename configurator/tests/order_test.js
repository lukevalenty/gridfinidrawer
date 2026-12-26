// Another order of the drawers: everything a drawer is goes along with it, and nothing else changes.
//   node tests/order_test.js [N] [SEED]                     the rules, the settings, the links and the picture's plan
//   node drv.js PAGE tests/order_test.js N SEED             the page: random moves, one step for Undo each, the front colors, and the link
'use strict';
const path = require('path'), fs = require('fs'), up = f => path.join(__dirname, '..', f);
module.exports = async c => {
  const { ev, sl } = c, [N = 60, SEED = 1] = c.args;
  await c.cmd('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('gfd-intro-seen', '1') } catch (_) {}" });       // (not the introduction)
  await c.size(1200, 800); await c.go();
  for (let i = 0; i < 200; i++) { if (await ev(`!!window.gfd&&/^Rendered/.test(statustext.textContent)`)) break; await sl(300); }
  await ev(`window.__o=null;(async()=>{
    let x=${+SEED};const r=()=>(x=(x*48271)%2147483647)/2147483647,pick=a=>a[Math.floor(r()*a.length)],G=gfd,bad=[],J=JSON.stringify,D=Drawers;
    const colors=['10300','10700','10400',null,null],fil=k=>Paint.filament(G.state.paint,Paint.front(k),'body',G.state.bed)+'/'+Paint.filament(G.state.paint,Paint.front(k),'text',G.state.bed);
    // (a drawer of 4 cannot have the fold-out handle: chosen for one in one piece, it waits in the settings until that one gets a front, and then goes)
    const seen=()=>G.drawers().map((d,k)=>J([d.v,d.slides,d.bottom,d.layout,d.type==='bins'?d.wish==='flip_pull'&&d.u<5?'original':d.wish:'',d.text,fil(k)]));
    const design=()=>{const n=2+Math.floor(r()*8),U=Array.from({length:n},(_,k)=>pick([4,5,6,6,8,'slim','one layer','one layer','one layer','low 2','low 3']));if(U.every(v=>v==='one layer'||D.lowOf(v)))U[0]=6;const L=U.map((v,k)=>{const low=D.lowOf(v),sl=v==='slim'?'sliders':pick(['sliders','simple']),thin=D.typeOf(v,sl)==='thin',b=low?'gridfinity':thin?pick(['pencils','pencils','markers','pens']):v==='slim'?pick(D.SLIMS):pick(['gridfinity','flat','pencils','dividers']);
      return {v,type:D.typeOf(v,sl),low,u:typeof v==='number'?v:0,slides:sl,bottom:b,lane:D.isLane(b)?b:'',layout:b==='dividers'?pick([[3,2,''],[[30],2,'01']]):[],pull:pick(['original','none','flip_pull']),wish:'',text:k+pick(['','Bits','Screws','Kids'])}}),o=D.order(L);return o.map(k=>L[k])};
    let moves=0,stays=0,groups=0;
    while(moves<${+N}){
      const L=design();for(const k of ['covered_drawers','drawer_lock','carry_handle'])delete G.state.params[k];G.setMany({grid_width:4,grid_depth:4,...pick([{},{covered_drawers:true}]),simple_drawer_build:pick(['body_front','one_piece','parts']),one_layer_pull:pick(['columns','push_button']),one_layer_stop:r()<.5,one_layer_keys:r()<.5,firm_corners:r()<.5,...G.settingsFor(L)});
      G.drawers().forEach((d,k)=>G.slot('piece',Paint.front(k),'body',pick(colors)));G.save();if(G.drawers().length!==L.length)continue;
      for(let i=0;i<4;i++){
        const M=G.drawers(),g=D.groups(M),b=g.length&&r()<.3?pick(g):null,at=b?b.at:Math.floor(r()*M.length),n=b?b.n:1,to=Math.floor(r()*(M.length-n+1)),[lo,hi]=D.places(M,at,n),was=seen(),state=J(G.state),cabinet=J(Object.entries(G.paramValues()).filter(([k])=>!/^(drawer_|label_texts|divider_layouts|handle_style|bin_units|num_drawers)/.test(k)&&!(k==='simple_drawer_build'&&G.value('covered_drawers'))));
        const got=UI.moveTo(at,to,n),end=Math.max(lo,Math.min(hi,to));
        if(got===null){stays++;if(J(G.state)!==state)bad.push(['refused, but changed',at,to,n]);continue}
        moves++;if(b)groups++;if(got!==end)bad.push(['is at',got,'not',end]);const want=D.moved(M,at,end,n).map(k=>was[k]),now=seen();if(J(now)!==J(want))bad.push(['not the same drawers',at,to,n,want,now]);
        if(J(Object.entries(G.paramValues()).filter(([k])=>!/^(drawer_|label_texts|divider_layouts|handle_style|bin_units|num_drawers)/.test(k)&&!(k==='simple_drawer_build'&&G.value('covered_drawers'))))!==cabinet)bad.push(['the cabinet changed']);
        const code=ShareCode.encode(G.design.forLink(G.state,'')),st=G.design.read(ShareCode.decode(code),G.state.bed),there=D.list(G.look(st)).map((d,k)=>J([d.v,d.slides,d.bottom,d.layout,d.type==='bins'?d.wish==='flip_pull'&&d.u<5?'original':d.wish:'',d.text,Paint.filament(st.paint,Paint.front(k),'body',st.bed)+'/'+Paint.filament(st.paint,Paint.front(k),'text',st.bed)]));if(J(there)!==J(now))bad.push(['the link',now,there]);
        const after=J(G.state);G.undo();if(J(G.state)!==state)bad.push(['one Undo is not enough, or too much',at,to,n]);G.redo();if(J(G.state)!==after)bad.push(['Redo']);
      }}
    return J({moves,groups,stays,bad:bad.length,first:bad.slice(0,3)})})().then(v=>window.__o=v,e=>window.__o='ERR '+e.stack);0`);
  let v = null; while (!v) { await sl(500); v = await ev('window.__o'); }
  console.log(v);
};
if (require.main !== module) return;

const N = +process.argv[2] || 400, SEED = +process.argv[3] || 1; process.argv[3] = SEED; process.argv[4] = 'more';
const { U, defs, design } = require('./designs.js'), Drawers = require(up('drawers.js')), ShareCode = require(up('sharecode.js')), Design = require(up('design.js'))(defs.params);
let x = SEED; const r = () => (x = (x * 48271) % 2147483647) / 2147483647, J = JSON.stringify, wrong = [], has = (ok, ...t) => { if (!ok) wrong.push(t.map(v => typeof v === 'string' ? v : J(v)).join(' ')); };
const what = d => J([d.v, d.slides, d.bottom, d.bottom === 'dividers' ? d.layout : [], d.type === 'bins' ? d.wish : '', d.text]);
let moves = 0, groups = 0, covered = 0, other = 0;
for (let i = 0; i < N; i++) {
  const s = design(), base = { ...U.def, ...s }; let L = Drawers.list(base); L = Drawers.order(L).map(k => L[k]); const n = L.length;
  for (let at = 0; at < n; at++) for (const g of [1, ...Drawers.groups(L).filter(g => g.at === at).map(g => g.n)]) {
    // places() says exactly what order() leaves alone
    const [lo, hi] = Drawers.places(L, at, g);
    for (let to = 0; to <= n - g; to++) { const from = Drawers.moved(L, at, to, g), M = from.map(k => L[k]), ok = Drawers.order(M).every((k, j) => k === j); has(ok === (to >= lo && to <= hi), 'places', at, to, g, [lo, hi], L.map(d => d.type)); has(from.slice(to, to + g).every((k, j) => k === at + j) && [...from].sort((a, b) => a - b).every((k, j) => k === j), 'moved', at, to, g, from); }
    const to = lo + Math.floor(r() * (hi - lo + 1)), M = Drawers.moved(L, at, to, g).map(k => L[k]), o = { ...base, ...Drawers.save(M, base) }, N2 = Drawers.list(o); moves++; if (g > 1) groups++;
    has(J(N2.map(what)) === J(M.map(what)), 'settings', at, to, g, M.map(what), N2.map(what));
    // covered drawers in one piece: who may be one goes by the new places
    if (o.covered_drawers && o.simple_drawer_build === 'one_piece') { covered++; N2.forEach((d, j) => { const under = N2[j - 1], may = j > 0 && under.type !== 'slim' && !(under.type === 'thin' && under.slides !== 'simple'); has(d.made === (d.type === 'bins' && d.slides === 'simple' ? may ? 'one_piece' : 'body_front' : ''), 'made', j, d.made, N2.map(what)); if (d.made !== M[j].made) other++; }); }
    // the link
    const params = Object.fromEntries(Object.entries(o).filter(([k, v]) => J(v) !== J(U.def[k]))), st = Design.read({ params }), back = Design.read(ShareCode.decode(ShareCode.encode(Design.forLink(st, ''))));
    has(J(Drawers.list(Design.look(back)).map(what)) === J(Drawers.list(Design.look(st)).map(what)), 'link', at, to, g);
    // the picture opens one drawer, whichever it is; nothing else moves, and no part is another one
    const shut = U.plan({ ...o, drawer_open: 0 }).units, k = Math.floor(r() * n), open = U.plan({ ...o, drawer_open: 90, open_which: k }).units, top = U.plan({ ...o, drawer_open: 90 }).units;
    has(open.length === shut.length && open.every((u, j) => { const v = shut[j], d = v.at[1] - u.at[1], own = u.drawer === k && !/^(cabinet_|back_code|feet|lock|carry|ch_|joining)/.test(u.unit); return (u.unit === 'lock' || u.key === v.key) && u.at[0] === v.at[0] && u.at[2] === v.at[2] && (own ? d === (/^slider/.test(u.unit) ? 45 : 90) : d === 0); }), 'open', k);
    has(J(U.plan({ ...o, drawer_open: 90, open_which: n - 1 }).units) === J(top) && !('open_which' in U.all({ ...o, open_which: k })), 'the top one');
  }
}
if (wrong.length) { console.error(`ORDER OF THE DRAWERS: ${wrong.length} wrong\n  ` + [...new Set(wrong)].slice(0, 8).join('\n  ')); process.exit(1); }
console.log(`Order of the drawers: ${moves} moves of ${N} designs (${groups} of groups), with their settings, links and pictures. ${covered} in covered cabinets with drawers in one piece; ${other} drawers are made another way at their new place.`);
