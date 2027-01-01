"""The drawer with a sliding cover (model/roll_cover.scad): nothing touches that should not.   cover_fit_test.py [all]      Needs the desktop OpenSCAD.
Measured with the parts as they are made, for several sizes:
  - the cover goes all the way along its rails, from shut to open, past sides, floor, back, front and full squares of Gridfinity bins; slats clear each other in the bends
  - the bins stand in every square with the cover shut, and can be lifted out of every one with the cover open
  - the drawer with its cover open goes all the way into the cabinet and out again: under the cabinet's top with and without the lock, and under another drawer whose cover is open
  - the handle swings from folded to upright past front and cover
  - the page's own places of the slats (units.js: coverPoses) are the model's
Two joints are pushed together over small ribs, so side, floor and front are not measured against each other.
"""
import json,os,re,struct,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(HERE+'/../../model/roll_cover.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
SIZES=[(4,4,7),(2,2,5),(3,3,7),(7,2,11)]+([(6,6,6),(7,5,8),(5,6,10),(4,4,5),(2,4,12)] if 'all' in sys.argv else [])
SCAD='''
drawer_bin_units=[];
module sq(w,r,z,h=0.001) translate([0,0,z]) linear_extrude(h) offset(r,$fn=48) square(w-2*r,center=true);
module bin(h) { hull(){ sq(35.6,0.8,0); sq(37.2,1.6,0.8); } hull(){ sq(37.2,1.6,0.8); sq(37.2,1.6,2.6); } hull(){ sq(37.2,1.6,2.6); sq(41.5,3.75,4.75); } sq(41.5,3.75,4.75,h-4.75); }
module bins(up=0) for(i=[0:grid_width-1],k=[0:grid_depth-1]) translate([21+42*i,21+42*k,z_bt-7*rc_bins-4.4+up-0.02]) bin(7*rc_bins+4.4);
module body() { side_l(); side_r(); floor_back(); }
module ends() { front(); key_in_place(); translate([gw,0,0]) mirror([1,0,0]) key_in_place(); }
module edge_tilted(s,a) edge_at(s) { edge_bar(); edge_tabs(a); }
module moving(s,a) { edge_tilted(s,a); for(i=[1:c_n]) slat_at(s,i) slat(i); }
OUT=-5; module opened(a=OUT) moving(tb_op,a);      // (open, the latches lean 3 to 11 degrees forward, as the pins' play lets them)
module at(k) translate([k*1000,0,0]) intersection() { children(0); children(1); }
module swung(a) translate([gw/2,-face_t-p_ap,p_z]) rotate([90-a,0,0]) handle();
'''
# name -> OpenSCAD: two children, what they have in common must be nothing
def cases(w,d,u,lock):
    C={}
    if not lock:
        way=[0,1,3,6,10,20]+list(range(40,42*d-20,37)); C['bins, cover shut']='{bins();union(){body();ends();moving(cl_s0,0);}}'
        for m in way: C[f'cover {m} mm open']=f'{{moving(cl_s0+{m},{0 if m==0 else 40});union(){{body();bins();{"ends();handle_at(0);" if m<25 else ""}}}}}'
        for a in (-5,90):       # the latches hang down over the bins' rims, or stand up under the thumbs
            for m in [*([20] if a<0 else [3,6,10,20]),*range(40,42*d-20,37)]: C[f'cover {m} mm open, latches at {a}']=f'{{moving(cl_s0+{m},{a});union(){{body();bins();{"ends();" if m<25 else ""}}}}}'
        for a in (-5,40,90):
            for m in (24,20,16,13,10,8,6,4,2): C[f'cover {m} mm before open, latches at {a}']=f'{{moving(tb_op-{m},{a});union(){{body();bins();}}}}'
        for a in (-11,-5,-2): C[f'cover open, latches at {a}']=f'{{opened({a});union(){{body();bins();}}}}'
        for a in range(0,91,5): C[f'latches turned up {a} degrees, cover half open']=f'{{edge_at(cl_s0+50) edge_tabs({a});edge_at(cl_s0+50) edge_bar();}}'
        for z in (5,12,25,45): C[f'bins lifted {z} mm, cover open']=f'{{bins({z});opened();}}'
        for f in (0,.2,.4,.6,.8,.9,.95,1): C[f'slats at {f} of the way']=f'let(s=cl_s0+{f}*(tb_op-cl_s0)) {{union(){{edge_at(s) edge_bar();for(i=[2:2:c_n]) slat_at(s,i) slat(i);}} for(i=[1:2:c_n]) slat_at(s,i) slat(i);}}'
        for a in range(0,121,20): C[f'handle at {a} degrees']=f'{{swung({a});union(){{ends();body();moving(cl_s0,0);}}}}'
        C['stopped: 0.4 mm further than open']='{slat_at(tb_op+0.4,c_n) slat(c_n);side();}'      # (here they have to touch: the tracks end there)
        for a in (-9,9): C[f'last slat leaning {a} degrees']=f'{{union() for(m=[0:5:55]) let(p=rc_way(gd-3.1+tb_op+c_p*c_n-m)) translate([0,p[0],p[1]]) rotate([-p[2]+{a},0,0]) translate([gw,0,-c_tt/2]) rotate([0,0,180]) slat(c_n);union(){{body();}}}}'
        C['covered drawer above']='{union(){body();ends();opened();} translate([0,0,pitch()]) union(){body();ends();opened();}}'
        for y in (25,42*d//2): C[f'covered drawer above, {y} mm out']=f'{{translate([0,{-y},0]) opened(); translate([0,0,pitch()]) union(){{body();ends();opened();}}}}'
    for y in (0,30,42*d//2): C[f'in the cabinet{", with the lock" if lock else ""}, {y} mm out']=f'{{translate([0,{-y},0]) union(){{body();ends();handle_at(0);opened();}} union(){{part_asm("cabinet_top");part_asm("cabinet_back");{"drawer_lock_assembly();" if lock else ""}}}}}'
    return C
def poses(w,d,u):
    js='''const {U}=require(process.argv[1]),[w,d,u]=JSON.parse(process.argv[2]),s=U.design({grid_width:w,grid_depth:d,num_drawers:1,bin_units:u,grid_extra_thickness:5,drawer_covers:['sliding']}),D=s.drawers[0];if(!D.cover)throw new Error('no cover at this size');console.log(JSON.stringify([0,.4,.93,1].map(v=>U.coverPoses(s,D,v).map(p=>[p.at[1],p.at[2],-p.turn,p.i?+p.unit.slice(13)/10:0]))))'''
    return json.loads(subprocess.run(['node','-e',js,HERE+'/designs.js',json.dumps([w,d,u])],capture_output=True,text=True,check=True).stdout)
def run(q):
    (w,d,u),lock=q; name=f'{w}x{d}x{u}'; C=cases(w,d,u,lock); bad=[]
    with tempfile.TemporaryDirectory(prefix='gfd-cover-') as t:
        head=f'include <{MODEL}>\nrc_part="none";grid_width={w};grid_depth={d};bin_units={u};covered_drawers=false;low_drawers=false;drawer_lock="{"blade" if lock else "none"}";\n'+SCAD
        body='translate([-1000,0,0]) cube(1);\n'+'\n'.join(f'at({k}) {c}' if not c.startswith('let') else c.replace(') {',f') at({k}) {{',1) for k,c in enumerate(C.values()))
        if not lock: body+='\nfor(v=[0,.4,.93,1]) let(s=cl_s0+v*(tb_op-cl_s0)) echo(Q=[concat(cl_pose(s),0),for(i=[1:c_n]) concat(rc_way(gd-3.1+s+c_p*i),c_ti(i))]);'
        open(t+'/a.scad','w').write(head+body); r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',t+'/a.stl',t+'/a.scad'],capture_output=True,text=True)
        wrong=re.findall('ERROR.*|WARNING: (?:Ignoring unknown|undefined operation).*',r.stderr)
        if wrong or not os.path.exists(t+'/a.stl'): return name,len(C),[f'cannot be built: {(wrong or [r.stderr[-300:]])[0][:300]}']
        b=open(t+'/a.stl','rb').read()
    N=list(C); V=[0]*len(N); B=[None]*len(N)
    for n in range(struct.unpack_from('<I',b,80)[0]):
        q=struct.unpack_from('<9f',b,96+50*n); a,c,e=q[:3],q[3:6],q[6:]; k=round((a[0]-150)/1000)
        if k<0: continue
        V[k]+=(a[0]*(c[1]*e[2]-c[2]*e[1])-a[1]*(c[0]*e[2]-c[2]*e[0])+a[2]*(c[0]*e[1]-c[1]*e[0]))/6; B[k]=[round(v,1) for v in a] if B[k] is None else B[k]
    bad+=[f'{N[k]}: {v:.2f} mm3 in each other, near x {B[k][0]-1000*k:.1f}, y {B[k][1]}, z {B[k][2]}' for k,v in enumerate(V) if v>.05 and not N[k].startswith('stopped')]+[f'{N[k]}: nothing stops it' for k,v in enumerate(V) if v<.05 and N[k].startswith('stopped')]
    if not lock:
        M=[json.loads(l) for l in re.findall(r'Q = (\[.*\])',r.stderr)]; P=poses(w,d,u)
        if [len(m) for m in M]!=[len(p) for p in P]: bad.append('the page has another number of slats than the model')
        elif max(abs(x-y) for m,p in zip(M,P) for a,c in zip(m,p) for x,y in zip(a,c))>.01: bad.append("the page's places of the slats are not the model's")
    return name+(' with the lock' if lock else ''),len(C),bad
if __name__=='__main__':
    n=wrong=0
    with ThreadPoolExecutor(int(os.environ.get('JOBS','4'))) as e:
        for name,c,bad in e.map(run,[(s,False) for s in SIZES]+[(s,True) for s in SIZES if s[0]>2]):
            n+=c; wrong+=len(bad); print(f'{"BAD" if bad else "ok "}  {name}: {c} places',*bad,sep='\n      ' if bad else '',flush=True)
    print(f'sliding cover: {n} places measured, {wrong} wrong'); sys.exit(1 if wrong else 0)
