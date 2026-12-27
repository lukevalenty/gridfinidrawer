// For check_later.py: random designs as OpenSCAD text, every piece of each drawer in a cell of its own.   node checks/check_later.js COUNT SEED MODE
const fs=require('fs'),A=__dirname+'/../configurator/';
const [,,N,SEED,MODE]=process.argv;process.argv=[process.argv[0],'x',N,SEED,MODE];const {U,C,design}=require(A+'tests/designs.js'),Drawers=require(A+'drawers.js');
const out=[];
while(out.length<+N){const s=design();delete s.drawer_open;s.label_holder=true;if(s.only_bins)continue;const v={...U.def,...s},L=Drawers.list(v);if(L.length<2)continue;
 const cells=[],at=(c)=>{const i=cells.length;cells.push(c.id);return `translate([${(i%8)*1000},${Math.floor(i/8)*1000},0]){${c.code}}`},ind=(k,c)=>`in_drawer(${k})translate([0,0,drawer_z(${k})]){${c}}`;
 const slider=(right,thin,code)=>`translate([${right?'gw+dt+slide_gap/2':'-dt-slide_gap/2'}${thin?right?'-oz_lk':'+oz_lk':''},0,slide_z()]){${code}}`;let code='';
 L.forEach((d,k)=>{const P=d.type==='thin'?['drawer_floor']:d.made==='one_piece'?['drawer_body']:d.made==='body_front'?['drawer_body','drawer_face']:['drawer_floor','drawer_side_left','drawer_side_right',...(d.type==='slim'?[]:['drawer_back']),'drawer_face'];
  for(const p of P)code+=at({id:`${k}:drawer:${p}`,code:ind(k,`part_asm("${p}");`)});
  if(d.slides!=='simple')for(const r of[0,1])code+=at({id:`${k}:slider:${r}`,code:ind(k,slider(r,d.type==='thin',`part_asm("slider_${r?'right':'left'}");`))});});
 const defs=Object.entries(U.all(s)).map(([k,q])=>`${k}=${q};`).join('\n');out.push({kinds:L.map(d=>d.type+(d.low||'')+':'+d.slides+(d.made?':'+d.made:'')),cover:!!v.covered_drawers,lock:v.drawer_lock,cells,scad:defs+'\npart="none";\n'+code});}
console.log(JSON.stringify(out));
