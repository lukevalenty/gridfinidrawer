"""Do threads hang in the air close under the visible top, the way Bambu Studio really lays them?   threads_test.py      Needs Bambu Studio, node and the desktop OpenSCAD.
Why: the first cabinet top 5 wide (30 December 2026) was drawn right and still came out with stripes. A layer that was to close gaps 3.5 wide ran along them, 23 long over nothing, with two layers above it.
  With plain edges the same slicer had laid it across: which way a layer runs, only the sliced file tells. roof_test.py looks at the shape, this one at the threads.
The rule: a thread that hangs free for 6 mm or more (nothing of the layer below under it, nor half a line beside it, as at a slope) has at least 4 more layers over it.
And the sides, which lie on their outer face: there a thread over nothing is seldom seen, but it can sag into what slides in there. No more than 14 mm of it at any height (the gate's limit for deep air), except at the places in KNOWN:
  they are longer, they are known, and they may not get longer. Nothing of their shape is to change for it.
   ALL=1: every layer that has such threads      ONLY=slim: only the jobs with this in their name
"""
import json,math,os,re,shutil,subprocess,sys,tempfile
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); APP=os.environ.get('BAMBU','/Applications/BambuStudio.app/Contents/MacOS/BambuStudio')
FREE=6.; OVER=4; CELL=.2; TOP=7.65      # (the panel is 7.5 thick: its last layer ends at 7.4, or at 7.6 when something stands on it)
base=dict(grid_depth=2,num_drawers=1,drawer_bin_units=[6],covered_drawers=True,drawer_lock='blade',part='cabinet_top',print_layout=True)
JOBS=[('lock spring, 3 wide, rounded',dict(base,grid_width=3,lock_type='spring',safe_edges=True)),('lock spring, 5 wide',dict(base,grid_width=5,lock_type='spring')),('lock spring, 5 wide, rounded',dict(base,grid_width=5,lock_type='spring',safe_edges=True)),
  ('lock spring, 4 wide, rounded, carry handle',dict(base,grid_width=4,grid_depth=4,lock_type='spring',safe_edges=True,carry_handle=True)),('lock spring, 6 wide, rounded',dict(base,grid_width=6,lock_type='spring',safe_edges=True)),('lock with a click, 5 wide, rounded',dict(base,grid_width=5,lock_type='click',safe_edges=True))]
# The sides: (name, parameters). LONG: how long a thread may hang free at any height
LONG=14.; lock=dict(grid_width=4,grid_depth=4,num_drawers=3,drawer_bin_units=[6,5,8],covered_drawers=True,drawer_lock='blade',lock_type='spring',safe_edges=True,carry_handle=True,print_layout=True); low=dict(grid_width=4,grid_depth=4,num_drawers=2,part='drawer_side_left',export_drawer=1,print_layout=True)
SIDES=[('cabinet side with the lock, 4 deep',dict(lock,part='cabinet_side_left')),('cabinet side with the lock, 5 deep',dict(lock,part='cabinet_side_right',grid_depth=5,drawer_bin_units=[8,6],num_drawers=2)),('cabinet side without a lock',dict(lock,part='cabinet_side_left',drawer_lock='none')),
  ('slim drawer, side',dict(low,drawer_bin_units=[6,'slim'])),('low drawer (low 2), side',dict(low,drawer_bin_units=[6,'low 2'])),('low drawer (low 3), side',dict(low,drawer_bin_units=[6,'low 3'])),('drawer of 6, side',dict(low,drawer_bin_units=[6,6]))]
# Looked at, and left as it is: (name, from height, to height, as long as it is today, why)
SLOT='the roof over the slot of the lock steps in by 0.8 mm at once (lib/drawer_lock.scad: lk_slot_2d), and its first thread is held at its ends only. Printed like this (Colored Pencils cabinet, 30 December 2026), and the lock works: its shape stays'
LEDGE='at one end of the side a ledge 1.85 mm deep starts in free air, as long as the side is high. The slim drawer was printed with it and came out well'
KNOWN=[('cabinet side with the lock, 4 deep',5.6,5.6,52,SLOT),('cabinet side with the lock, 5 deep',5.6,5.6,58,SLOT),('slim drawer, side',3.6,3.6,41,LEDGE),
  ('low drawer (low 2), side',3.,3.,43,LEDGE+'. Low drawers were last printed before the solid joints came (26 December 2026): look at it on the first new one'),('low drawer (low 3), side',3.,3.,57,LEDGE+'. Here it is longer, and low drawers were last printed before the solid joints came (26 December 2026): look at it on the first new one')]
JS='''const fs=require('fs'),A=process.argv[1]+'/../',P=require(A+'plater.js'),{BEDS}=require(A+'fit.js');const [,,S,O,E]=process.argv;const bed=BEDS.h2c,m=P.parseSTL(new Uint8Array(fs.readFileSync(S)));
const project=P.projectSettings(JSON.parse(fs.readFileSync(A+'profiles/h2c.json')),[{type:'PLA',colour:'#D8D4C6',hex:'#D8D4C6'}],[[15,15]]);
P.zip(P.build3MF({project,objects:[{name:'part',mesh:m,settings:JSON.parse(E),extruder:1,subs:[]}],instances:[{obj:0,plate:0,x:165,y:160,rot:0}],plates:[{name:'part'}],bed,title:'part',description:''}),async b=>require('zlib').deflateRawSync(b)).then(z=>{fs.writeFileSync(O,z);console.log(JSON.stringify(m.size))})'''
NUM=re.compile(r'([XYEIJ])(-?[\d.]+)')
def layers(f,lo=5.7,hi=TOP):      # {height: [[(x, y), ...], ...]}: the threads of every layer from lo to hi, as they were laid
    x=y=z=0.; on=False; out={}; path=None
    for l in open(f,errors='ignore'):
        c=l[:3]
        if c in('G0 ','G1 ','G2 ','G3 '):
            p={a:float(b) for a,b in NUM.findall(l.split(';')[0])}; nx,ny=p.get('X',x),p.get('Y',y)
            if (nx!=x or ny!=y) and on and lo<z<hi:
                if p.get('E',0)>0:
                    if path is None: path=[(x,y)]; out.setdefault(z,[]).append(path)
                    if c in('G2 ','G3 ') and ('I' in p or 'J' in p):
                        cx,cy=x+p.get('I',0),y+p.get('J',0); r=math.hypot(x-cx,y-cy); a=math.atan2(y-cy,x-cx); b=math.atan2(ny-cy,nx-cx); d=(b-a)%(2*math.pi) if c=='G3 ' else -((a-b)%(2*math.pi)); n=max(1,int(abs(d)*r/.4)); path+=[(cx+r*math.cos(a+d*i/n),cy+r*math.sin(a+d*i/n)) for i in range(1,n)]
                    path.append((nx,ny))
                else: path=None
            x,y=nx,ny
        elif l.startswith('; FEATURE:'): on=l[10:].strip() not in('Custom','Prime tower'); path=None
        elif l.startswith('; Z_HEIGHT:'): z=round(float(l.split(':')[1]),2); path=None
    return out
def steps(P,step):
    for (a,b),(c,d) in zip(P,P[1:]):
        L=math.hypot(c-a,d-b); n=max(1,math.ceil(L/step))
        for i in range(n): k=(i+.5)/n; yield a+(c-a)*k,b+(d-b)*k,L/n,(d-b)/(L or 1),(a-c)/(L or 1)
def free(low,now,least=FREE):      # runs of a thread with nothing under them: [(length, x, y in the middle)]
    S=set(); out=[]
    for P in low:
        for x,y,_,u,v in steps(P,CELL):
            for k in(-.62,-.42,-.21,0,.21,.42,.62): S.add((int((x+u*k)/CELL),int((y+v*k)/CELL)))
    for P in now:
        r=0.; Q=[]
        for x,y,l,_,_ in steps(P,CELL):
            if (int(x/CELL),int(y/CELL)) in S:
                if r>=least: out.append((r,*Q[len(Q)//2]))
                r=0.; Q=[]
            else: r+=l; Q.append((x,y))
        if r>=least: out.append((r,*Q[len(Q)//2]))
    return out
def job(q):
    name,d=q; side=q in SIDES; t=tempfile.mkdtemp(prefix='gfd-threads-')
    try:
        open(t+'/a.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items())); r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',t+'/a.stl',t+'/a.scad'],capture_output=True,text=True)
        if not os.path.exists(t+'/a.stl'): return name,None,r.stderr[-300:]
        r=subprocess.run(['node','-e',JS,HERE,t+'/a.stl',t+'/a.3mf',json.dumps({} if side else dict(wall_loops='4',sparse_infill_density='25%',bottom_shell_layers='4'))],capture_output=True,text=True)
        if r.returncode: return name,None,r.stderr[-300:]
        size=json.loads(r.stdout); r=subprocess.run([APP,'--datadir',t+'/d','--arrange','0','--slice','1','--outputdir',t,t+'/a.3mf'],capture_output=True,text=True,errors='ignore')
        if not os.path.exists(t+'/plate_1.gcode'): return name,None,'Bambu Studio gave no file: '+(r.stdout+r.stderr)[-300:]
        L=layers(t+'/plate_1.gcode',*([.1,99] if side else [])); Z=sorted(L); top=Z[-1]; o=[]
        for a,b in zip(Z,Z[1:]):
            F=free(L[a],L[b],LONG if side else FREE)
            if F: o.append((round((top-b)/.2),b,len(F),*[round(v) for v in max(F)[:1]],round(max(F)[1]-165+size[0]/2),round(max(F)[2]-160+size[1]/2)))
        return name,o,''
    finally: shutil.rmtree(t,ignore_errors=True)
if __name__=='__main__':
    A=[q for q in JOBS+SIDES if os.environ.get('ONLY','') in q[0]]; S={n for n,_ in SIDES}
    with ProcessPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(job,A))
    bad=0
    for name,o,why in R:
        if o is None: bad+=1; print('CANNOT SLICE',name,why); continue
        if name in S:
            K=[q for q in KNOWN if q[0]==name]
            for n,z,k,l,x,y in o:
                w=[q for q in K if q[1]-.05<=z<=q[2]+.05 and l<=q[3]]
                if not w: bad+=1; print(f'HANGS FREE  {name}: {k} threads up to {l} mm long at height {z}, the longest near ({x}, {y}); at most {LONG:.0f} mm, or what is in KNOWN')
                elif os.environ.get('ALL'): print(f'{name}: {k} threads up to {l} mm long at height {z}, near ({x}, {y}). Known: {w[0][4]}')
            continue
        for n,z,k,l,x,y in o:
            if n<OVER: bad+=1; print(f'HANGS FREE  {name}: {k} threads up to {l} mm long at height {z}, only {n} layers over them, the longest near ({x}, {y})')
            elif os.environ.get('ALL'): print(f'{name}: {k} threads up to {l} mm long at height {z}, {n} layers over them')
    print(f'{len(R)} cabinet tops and sides sliced, {bad} layers of loose threads too close under a top, or longer than they may be'); sys.exit(1 if bad else 0)
