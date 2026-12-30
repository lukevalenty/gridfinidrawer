"""Can the pads of a drawer without sliders be squeezed, whatever is in the drawer?  squeeze_test.py [MODEL.scad]       Needs the desktop OpenSCAD.
The spring arm at each side carries a hook at its rear end. To let the drawer out, and also to put it in, the hook has to go inward past the rail in the wall. (30 December: a wall between compartments
stood right behind it in drawers 7 deep.) Here the arm's rear end is moved in by so much, and nothing of the drawer may be in its way. All depths, all numbers of compartments one behind the other,
compartments where somebody could put them by hand, lanes, bins that are part of the drawer.   JOBS=4
"""
import json,os,re,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); T=tempfile.mkdtemp(prefix='gfd-squeeze-')
# w: how far in the hook has to go (2.7 behind the rail, the tooth of low and thin ones 1.35) and a little more
SCAD='''
part="none"; $jm_off=true;
module rear(y) intersection() { children(); translate([-50,y,-50]) cube([1000,1000,500]); }
module moved(w,y) { translate([w,0,0]) rear(y) children(); }
in_drawer(1) if (op()) difference() { intersection() { op_body(); translate([3,0,0]) rear(cl_d()-3) cl_arm(); } cl_arm(); }
  else difference() { intersection() { ol_drawer(); ol_left() translate([1.5,0,0]) rear(wr_d()-3) wr_arm(); } ol_left() wr_arm(); }
'''
base=lambda d,u,**k:dict(grid_width=3,grid_depth=d,num_drawers=2,drawer_bin_units=[6,u],drawer_slides='simple',covered_drawers=True,handle_style='none',**k)
def cross(d,n): return [[],[2,n,'']]
C=[]
for d in range(2,9):
    for n in range(1,min(8,int(d*42/20))+1): C.append((f'{d} deep, {n} compartments behind each other',base(d,6,drawer_bottom='dividers',divider_layouts=cross(d,n))))
for u in (4,5,8,12,20): C.append((f'7 deep, {u} units, 4 behind each other',base(7,u,drawer_bottom='dividers',divider_layouts=cross(7,4))))
for y in range(130,150,4): C.append((f'4 deep, a wall at {y} mm',base(4,6,drawer_bottom='dividers',divider_layouts=[[],[[63],[y],'']])))
C+=[(f'4 deep, a wall at {y} mm, body and front',base(4,6,drawer_bottom='dividers',simple_drawer_build='body_front',divider_layouts=[[],[[63],[y],'']])) for y in (138,142)]
for b in ('gridfinity','flat','pencils','markers'): C.append((f'5 deep, {b}',base(5,6,drawer_bottom=b)))
for u in ('low 2','low 3'):
    for d,n in ((3,1),(3,4),(4,6),(5,8),(6,5),(7,4),(7,9)): C.append((f'{u}, {d} deep, {n} behind each other',base(d,u,drawer_bottoms=['','dividers'],divider_layouts=cross(d,n))))
C.append(('thin',base(4,'one layer')))
C.append(('bins as part of it',base(4,6,drawer_bottom='things',drawer_things=[[],[["plain",0,0,3,2,0,[["nx",3],["ny",2]],0],["plain",0,2,3,2,0,[["nx",1],["ny",4]],0]]])))
def one(q):
    i,(name,s)=q; f=f'{T}/{i}'; open(f+'.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in s.items())+SCAD)
    for again in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','off','-o',f+'.off',f+'.scad'],capture_output=True,text=True)
        if r.returncode>=0: break
    wrong=[e for e in re.findall('ERROR.*',r.stderr) if 'top level object is empty' not in e]
    if 'top level object is empty' in r.stderr and not wrong: return name,0,''
    if not os.path.exists(f+'.off'): return name,None,(wrong or [r.stderr])[0][:300]
    L=[l.split() for l in open(f+'.off') if l.strip() and l[0]!='#']; h=L[0][1:] or L[1]; L=L[1:] if L[0][1:] else L[2:]; n=int(h[0]); V=[[float(x) for x in l[:3]] for l in L[:n]]; v=0
    for l in L[n:]:
        P=[V[int(x)] for x in l[1:1+int(l[0])]]
        for b,c in zip(P[1:],P[2:]): a=P[0]; v+=(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6
    return name,round(v,1),' '.join(f'{a} {min(p[i] for p in V):.1f}..{max(p[i] for p in V):.1f}' for i,a in enumerate('xyz'))
with ThreadPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(one,enumerate(C)))
bad=0
for name,v,where in R:
    if v is None: bad+=1; print('NO ANSWER',name,where)
    elif v>0.5: bad+=1; print(f'IN THE WAY  {name}: {v} mm3 at {where}')
import shutil; shutil.rmtree(T,ignore_errors=True)
print(f'squeezed: {len(C)} drawers without sliders, {bad} whose hook cannot go in'); sys.exit(1 if bad else 0)
