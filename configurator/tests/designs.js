// designs.js N SEED: N random designs as JSON, for units_test.py: {settings, units:[{unit,drawer,set}], place}
const fs=require('fs'),A=__dirname+'/../';const Units=require(A+'units.js');global.window=global;require(A+'customizer.js');const C=global.Customizer;
global.window=global;const files=JSON.parse(fs.readFileSync(A+'scad.json')).files;const defs=C.parse(files,'gridfinidrawer.scad');const U=Units(defs.params,C.toScad);
let x=+process.argv[3]||1;const r=()=>(x=(x*48271)%2147483647)/2147483647,pick=a=>a[Math.floor(r()*a.length)];
function design(){const n=1+Math.floor(r()*5),s={grid_width:pick([1,2,3,3,4,4,5,6,7,8]),grid_depth:pick([2,3,3,4,4,5,6,7,8]),num_drawers:n,bin_units:pick([4,5,6,7,8,12]),
label_texts:Array.from({length:Math.floor(r()*(n+1))},()=>pick(['Screws','A','','Long words here','M3 x 10','Kids'])),joint_marks:pick(['color','color','engraved']),grid_extra_thickness:pick([3,4,5,5,7,9,12]),open_pockets:pick([true,true,true,false]),
feet:pick([true,true,true,false]),feet_style:pick(['push_in','printed']),foot_shape:pick(['round','L']),covered_drawers:pick([true,false]),safe_edges:pick([true,false]),handle_style:pick(['original','flip_pull','none']),drawer_open:pick([0,0,110,300])};
if(r()<.6)s.drawer_bin_units=Array.from({length:n},()=>pick([4,5,6,6,7,8,10,14]));if(s.grid_width>=4&&r()<.5){s.drawer_lock='blade';s.lock_marks=pick(['engraved','inlay','none']);s.grid_extra_thickness=Math.max(5,s.grid_extra_thickness)}
if(s.grid_width>=4&&s.grid_depth>=4&&r()<.5){s.carry_handle=true;s.carry_handle_raised=pick([true,false])}
if(r()<.4)s.lever_marks=pick(['color','none']);if(s.drawer_lock&&r()<.3)s.lock_marks_place='front';if(r()<.15)s.wall_thickness=pick([7,8,9]);if(r()<.1)s.fit=.2;if(r()<.1)s.label_position='left';if(r()<.1)s.label_width=60;if(r()<.05)s.bin_stacking_lip=false;if(r()<.05)s.label_style=pick(['blank','engraved']);
if(r()<.6){const K=['','gridfinity','flat','pencils','thin_markers','markers','pens','dividers','dividers'];if(r()<.4)s.drawer_bottom=pick(K.slice(1));s.drawer_bottoms=Array.from({length:n},()=>pick(K));if(r()<.7)s.divider_layouts=Array.from({length:n},()=>pick([[],[3,2,''],[[30],2,'01'],[2,[25,50],'0010001']]));if(r()<.2)s.divider_height=15;if(r()<.2)s.divider_scoops=false;if(r()<.2)s.flat_floor_thickness=5}
if(MORE)more(s,n);return s}
// thin and slim drawers, drawers without sliders, and handles of their own: designs.js N SEED more
const MORE=process.argv[4]==='more';
function more(s,n){const D=require(A+'drawers.js');s.grid_width=Math.min(6,Math.max(2,s.grid_width));s.grid_depth=Math.max(3,s.grid_depth);if(s.grid_width<4||s.grid_depth<4)delete s.carry_handle;const lk=!!s.drawer_lock;
const v=Array.from({length:n},()=>pick([4,6,6,8,'slim','one layer','one layer','one layer']));if(v.every(x=>x==='one layer'))v[0]=6;s.drawer_bin_units=v;s.drawer_bottoms=v.map(x=>x==='slim'?pick(D.SLIMS):x==='one layer'?pick(Object.keys(D.THIN)):pick(['','flat','pencils','dividers']));
delete s.divider_layouts;s.drawer_slides_each=v.map(x=>x==='slim'?'':pick(['','simple']));if(r()<.5)s.handle_style_each=v.map(()=>pick(['','original','none','flip_pull']));if(r()<.2)s.simple_stop=false;if(r()<.2)s.one_layer_groove='ridges';if(v.includes('one layer'))s.covered_drawers=true;s.wall_thickness=7.5;delete s.fit;delete s.bin_stacking_lip}
module.exports={U,defs,C,design,Units};
if(require.main===module){const out=[];for(let i=0;i<+process.argv[2];i++){const s=design(),p=U.plan(s);out.push({settings:{...U.all(s),...(s.drawer_open?{drawer_open:String(s.drawer_open)}:{})},units:p.units.map(({unit,drawer,set,slot})=>({unit,drawer,set,slot})),place:{z:p.m.z,slide:p.s.drawers.map(p.m.slideOf),x:[-p.m.slider,p.m.gw+p.m.slider],pivot:p.m.pivot||null,cab:[p.m.z0,p.m.z1,p.m.panel]}})}console.log(JSON.stringify(out))}
