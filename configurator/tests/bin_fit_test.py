"""Do Gridfinity bins go all the way down in every square of every kind of drawer?  bin_fit_test.py [MODEL.scad] [all]       Needs the desktop OpenSCAD. Run it after any change to a drawer.
A standard bin stands in every square, sunk onto the slopes of its pocket (0.3 under the nominal height; on closed pockets it stands on their floor), and is cut with the whole drawer, front, stop, lock and all: nothing may be left.
Bins that are part of the bottom: over the plate and in the room that bins take, nothing may stand that is not part of the bins,
but for what holds the front of a drawer of body and front: the roof over its hooks and the ledge its blocks stand on, 6 deep.
In such a drawer the squares stand a little further back (op_gy)
"""
import hashlib,json,os,re,struct,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); more=[a for a in sys.argv[1:] if a!='all']; MODEL=os.path.abspath(more[0] if more else HERE+'/../../model/gridfinidrawer.scad'); ALL='all' in sys.argv
OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); T=tempfile.mkdtemp(prefix='gfd-binfit-')
SCAD='''
part="none"; k=1;
module sq(w,r,z,h=0.001) translate([0,0,z]) linear_extrude(h) offset(r,$fn=48) square(w-2*r,center=true);
// the foot of a Gridfinity bin: 35.6 wide below, 0.8 at 45 degrees, 1.8 straight, 2.15 at 45 degrees up to 41.5
module bin(h) { hull(){ sq(35.6,0.8,0); sq(37.2,1.6,0.8); } hull(){ sq(37.2,1.6,0.8); sq(37.2,1.6,2.6); } hull(){ sq(37.2,1.6,2.6); sq(41.5,3.75,4.75); } sq(41.5,3.75,4.75,h-4.75); }
module whole() for(n=op()?["drawer_floor"]:ol_()?["drawer_floor"]:["drawer_floor","drawer_side_left","drawer_side_right","drawer_back"]) part_asm(n);
module front() if (!ol_() && !(op() && op_one())) part_asm("drawer_face");
$jm_off=false;
in_drawer(k) {
  if (!bt_things()) let(z=lw_()>0?lw_bin_z():bin_bottom_z, h=lw_()>0?7*lw_():bin_h_of(drawer_units(k))) intersection() { union(){ whole(); front(); }
    for(i=[0:grid_width-1],j=[0:grid_depth-1]) translate([21+42*i,21+42*j+op_gy(),z-((lw_()>0?!ol_():open_pockets)?0.3:-0.02)]) bin(h); }
  else if (op()) difference() { intersection() { op_body(); translate([2,2,op_top()+0.02]) cube([gw-4,gd-4,99]); } if (!op_one()) translate([0,0,op_z0()]) cube([gw,6.01,op_bh()+0.21]); for(v=[[0,0,-0.01],[0.06,0.06,0.06],[-0.06,-0.06,0.06],[0.06,-0.06,-0.06],[-0.06,0.06,-0.06]]) translate(v) bn_all_fixed("all"); }
  else difference() { intersection() { bt_body(); translate([2.2,2.2,bt_top()+0.02]) cube([gw-4.4,gd-4.4,99]); } for(v=[[0,0,-0.01],[0.06,0.06,0.06],[-0.06,-0.06,0.06],[0.06,-0.06,-0.06],[-0.06,0.06,-0.06]]) translate(v) bn_all_fixed("all"); }
}
'''
# what came out before is kept (enginecache.js tidies up the folder): by all files of the model, the version of OpenSCAD and the drawer. FRESH=1: build all of it again
KEPT=os.environ.get('ENGINE_CACHE') or os.path.join(tempfile.gettempdir(),'gfd-engine'); H=hashlib.sha256((lambda r:r.stdout+r.stderr)(subprocess.run([OPENSCAD,'--version'],capture_output=True)))
for a,ds,fs in sorted(os.walk(os.path.dirname(MODEL))):
    for f in sorted(fs):
        p=os.path.join(a,f); H.update((os.path.relpath(p,os.path.dirname(MODEL))+'\0'+hashlib.sha256(open(p,'rb').read()).hexdigest()+'\n').encode())
H.update((os.path.basename(MODEL)+SCAD).encode())
def left(i,d):
    k=H.copy(); k.update(json.dumps(d,sort_keys=True).encode()); k=k.hexdigest(); p=f'{KEPT}/{k[:2]}/{k}'
    if not os.environ.get('FRESH') and os.path.exists(p): os.utime(p); return tuple(json.load(open(p)))
    V,where=built(i,d)
    if V is not None or 'too' in where or 'need' in where:      # (an answer, not a fault of the moment)
        os.makedirs(os.path.dirname(p),exist_ok=True); w=f'{p}_{os.getpid()}_{i}'; json.dump([V,where],open(w,'w')); os.replace(w,p)
    return V,where
def built(i,d):
    f=f'{T}/{i}'; open(f+'.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items())+SCAD)
    for again in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',f+'.stl',f+'.scad'],capture_output=True,text=True)
        if r.returncode>=0: break      # (below 0: stopped from outside)
    wrong=[e for e in re.findall('ERROR.*',r.stderr) if 'top level object is empty' not in e]
    if 'top level object is empty' in r.stderr and not wrong: return 0,None
    if not os.path.exists(f+'.stl'): return None,(wrong or [r.stderr])[0][:200]
    b=open(f+'.stl','rb').read(); V=0; lo=[1e9]*3; hi=[-1e9]*3
    for n in range(struct.unpack_from('<I',b,80)[0]):
        t=struct.unpack_from('<9f',b,96+50*n); a,c,e=t[:3],t[3:6],t[6:]; V+=(a[0]*(c[1]*e[2]-c[2]*e[1])-a[1]*(c[0]*e[2]-c[2]*e[0])+a[2]*(c[0]*e[1]-c[1]*e[0]))/6
        for p in (a,c,e): lo=[min(x,y) for x,y in zip(lo,p)]; hi=[max(x,y) for x,y in zip(hi,p)]
    return V,' '.join(f'{a} {l:.1f}..{h:.1f}' for a,l,h in zip('xyz',lo,hi))
KINDS={'sliders':dict(drawer_bin_units=[6,6]),'body and front':dict(drawer_bin_units=[6,6],drawer_slides='simple',simple_drawer_build='body_front'),'one piece':dict(drawer_bin_units=[6,6],drawer_slides='simple',simple_drawer_build='one_piece',handle_style='flip_pull'),'one piece, no handle':dict(drawer_bin_units=[6,6],drawer_slides='simple',simple_drawer_build='one_piece',handle_style='none'),
  'low, sliders':dict(drawer_bin_units=[6,'low 2',6],covered_drawers=True),'low, no sliders':dict(drawer_bin_units=[6,'low 3',6],covered_drawers=True,drawer_slides='simple')}
SIZES=[(1,2),(2,2),(3,2),(4,4)]+([(1,1),(2,1),(2,3),(3,5),(5,3),(6,6),(8,4)] if ALL else [])
WAYS=[{},dict(covered_drawers=True),dict(low_drawers=True),dict(drawer_lock='blade'),dict(drawer_lock='blade',covered_drawers=True),dict(closed_floor=True),dict(simple_stop=False),dict(grid_extra_thickness=5),dict(grid_extra_thickness=9,covered_drawers=True),dict(firm_corners=True),dict(bin_stacking_lip=False),dict(label_position='left'),dict(open_pockets=False),dict(flat_floor_thickness=6),
  dict(closed_floor=True,grid_extra_thickness=3),dict(closed_floor=True,grid_extra_thickness=4),dict(closed_floor=True,low_drawers=True,grid_extra_thickness=4),dict(covered_drawers=True,grid_extra_thickness=3),dict(covered_drawers=True,grid_extra_thickness=4)]
THINGS=[["tray",0,0,2,1,0,[],0],["plain",0,1,2,2,0,[],0]]      # (the tray in front has no slope that would hide something)
jobs=[]
for name,K in KINDS.items():
    low='low' in name
    for (w,d) in SIZES:
        if low and (w<3 or d<2 or 'no' in name and d<3): continue
        for W in WAYS:
            if 'drawer_lock' in W and w<4 or (w,d)!=(4,4) and not ALL and W not in WAYS[:2]: continue
            if low and W.get('low_drawers'): continue
            D=dict(grid_width=w,grid_depth=d,num_drawers=len(K['drawer_bin_units']),**{**K,**W}); jobs.append((name,D))
    if not low: 
        for u in (4,5,8): jobs.append((name,dict(grid_width=2,grid_depth=2,num_drawers=2,**{**K,'drawer_bin_units':[6,u]}))); jobs.append((name,dict(grid_width=2,grid_depth=2,num_drawers=2,covered_drawers=True,**{**K,'drawer_bin_units':[6,u]})))
        jobs.append((name+', lowest',dict(grid_width=2,grid_depth=2,num_drawers=1,k=0,**{**K,'drawer_bin_units':[6]})))
        for W in WAYS[:3]+[dict(flat_floor_thickness=6)]: jobs.append((name+', bins built in',dict(grid_width=2,grid_depth=3,num_drawers=2,drawer_bottom='things',drawer_things=[[],THINGS],**{**K,**W})))
with ThreadPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(lambda q:left(q[0],q[1][1]),enumerate(jobs)))
bad=0; count={}
for (name,D),(V,where) in zip(jobs,R):
    say={k:v for k,v in D.items() if k not in('num_drawers','drawer_things')}
    if V is None:
        if 'too' in where or 'need' in where: count['cannot be']=count.get('cannot be',0)+1; continue
        bad+=1; print('NO ANSWER',name,say,where); continue
    count[name]=count.get(name,0)+1
    if V>(5 if 'built in' in name else 0.05):      # (built in: the comparison leaves slivers of 2 mm3 along the bins' edges)
        bad+=1; print(f'IN THE WAY  {name}: {V:.1f} mm3 at {where}   {say}')
import shutil; shutil.rmtree(T,ignore_errors=True)
print(f'bins in drawers: {len(jobs)} drawers, {bad} where something is in the way. '+', '.join(f'{k} {v}' for k,v in count.items())); sys.exit(1 if bad else 0)
