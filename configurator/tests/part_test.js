// Engine.part(defs) must hand every entry to OpenSCAD unchanged and in order, code after a setting included, and give back the STL and the log.
// Run in the page (drv.js PAGE tests/part_test.js); with a second page given, both must give the same bytes and log: drv.js PAGE tests/part_test.js OLDPAGE > one, then compare
module.exports = async c => {
  const { ev, sl } = c;
  await c.size(1200, 800); await c.go();
  for (let i = 0; i < 200; i++) { if (await ev(`!!window.gfd&&/^Rendered/.test(statustext.textContent)`)) break; await sl(300); }
  console.log(await ev(`(async()=>{
    const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-1',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16),out=[];
    const base=['part="assembly"','grid_width=4','joint_marks="color"','covered_drawers=true','carry_handle=true','handle_style="flip_pull"','drawer_lock="blade"','lock_marks="inlay"','feet_style="printed"','foot_shape="L"'];
    const echoes=l=>l.filter(x=>/^ECHO|^WARN|^ERR/.test(x));
    const run=async(name,d)=>{try{const m=await Engine.part(d);out.push([name,m.bytes.length,await hash(m.bytes),echoes(m.log).length,await hash(new TextEncoder().encode(echoes(m.log).join('\\n')))].join(' '));return m}catch(e){out.push(name+' ERROR '+e.message.slice(0,200));return null}};
    const inner=['part_asm("drawer_floor")','ink_view("cabinet_top")','in_drawer(1) translate([0,0,drawer_z(1)+slide_z()]) part_asm("slider_left")','in_drawer(0) face_frame() label_plate("A")','in_drawer(0) face_frame() label_text_body("A")','in_drawer(0) face_frame() fp_in_place(0)','feet_assembly()','ch_place(true) carry_handle()','ch_pin_asm()','lp_portal()','lb_bar()','lb_marks()','lt_marks()','sbs_key()','sbs_plug()','sbs_tall_key()'];
    // the last value of a setting given twice wins, and names the page does not know pass through
    await Promise.all(inner.map((x,i)=>run('code '+i,[...base,'grid_width=5','part="none"','instr=1; function in_d(a)=a*2; echo("IN",in_d(21),grid_width,sbs_edges()); translate([in_d(1),0,0]){'+x+';}'])));
    const m=await run('echo',[...base,'part="none"','instr=1; echo("MARK",instr,unknown_name); cube(3);','unknown_name=7']);
    out.push('echo reaches the log: '+(m&&m.log.some(l=>/MARK", 1, 7/.test(l))));
    await run('part',[...base.slice(1),'part="cabinet_top"','print_layout=true','export_drawer=0']);
    return out.sort().join('\\n')})()`));
};
