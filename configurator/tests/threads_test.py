"""Do threads hang in the air close under the visible top, the way Bambu Studio really lays them?   threads_test.py      Needs Bambu Studio, node and the desktop OpenSCAD.
Why: the first cabinet top 5 wide (30 December 2026) was drawn right and still came out with stripes. A layer that was to close gaps 3.5 wide ran along them, 23 long over nothing, with two layers above it.
  With plain edges the same slicer had laid it across: which way a layer runs, only the sliced file tells. roof_test.py looks at the shape, this one at the threads.
The rule: a thread that hangs free for 6 mm or more (nothing of the layer below under it, nor half a line beside it, as at a slope) has at least 4 more layers over it.
   ALL=1: every layer that has such threads
"""
import json,math,os,re,shutil,subprocess,sys,tempfile
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); APP=os.environ.get('BAMBU','/Applications/BambuStudio.app/Contents/MacOS/BambuStudio')
FREE=6.; OVER=4; CELL=.2; TOP=7.65      # (the panel is 7.5 thick: its last layer ends at 7.4, or at 7.6 when something stands on it)
base=dict(grid_depth=2,num_drawers=1,drawer_bin_units=[6],covered_drawers=True,drawer_lock='blade',part='cabinet_top',print_layout=True)
JOBS=[('lock spring, 3 wide, rounded',dict(base,grid_width=3,lock_type='spring',safe_edges=True)),('lock spring, 5 wide',dict(base,grid_width=5,lock_type='spring')),('lock spring, 5 wide, rounded',dict(base,grid_width=5,lock_type='spring',safe_edges=True)),
  ('lock spring, 4 wide, rounded, carry handle',dict(base,grid_width=4,grid_depth=4,lock_type='spring',safe_edges=True,carry_handle=True)),('lock spring, 6 wide, rounded',dict(base,grid_width=6,lock_type='spring',safe_edges=True)),('lock with a click, 5 wide, rounded',dict(base,grid_width=5,lock_type='click',safe_edges=True))]
JS='''const fs=require('fs'),A=process.argv[1]+'/../',P=require(A+'plater.js'),{BEDS}=require(A+'fit.js');const [,,S,O]=process.argv;const bed=BEDS.h2c,m=P.parseSTL(new Uint8Array(fs.readFileSync(S)));
const project=P.projectSettings(JSON.parse(fs.readFileSync(A+'profiles/h2c.json')),[{type:'PLA',colour:'#D8D4C6',hex:'#D8D4C6'}],[[15,15]]);
P.zip(P.build3MF({project,objects:[{name:'part',mesh:m,settings:{wall_loops:'4',sparse_infill_density:'25%',bottom_shell_layers:'4'},extruder:1,subs:[]}],instances:[{obj:0,plate:0,x:165,y:160,rot:0}],plates:[{name:'part'}],bed,title:'part',description:''}),async b=>require('zlib').deflateRawSync(b)).then(z=>{fs.writeFileSync(O,z);console.log(JSON.stringify(m.size))})'''
NUM=re.compile(r'([XYEIJ])(-?[\d.]+)')
def layers(f):      # {height: [[(x, y), ...], ...]}: the threads of every layer from 5.8 to the top, as they were laid
    x=y=z=0.; on=False; out={}; path=None
    for l in open(f,errors='ignore'):
        c=l[:3]
        if c in('G0 ','G1 ','G2 ','G3 '):
            p={a:float(b) for a,b in NUM.findall(l.split(';')[0])}; nx,ny=p.get('X',x),p.get('Y',y)
            if (nx!=x or ny!=y) and on and 5.7<z<TOP:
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
def free(low,now):      # runs of a thread with nothing under them: [(length, x, y in the middle)]
    S=set(); out=[]
    for P in low:
        for x,y,_,u,v in steps(P,CELL):
            for k in(-.62,-.42,-.21,0,.21,.42,.62): S.add((int((x+u*k)/CELL),int((y+v*k)/CELL)))
    for P in now:
        r=0.; Q=[]
        for x,y,l,_,_ in steps(P,CELL):
            if (int(x/CELL),int(y/CELL)) in S:
                if r>=FREE: out.append((r,*Q[len(Q)//2]))
                r=0.; Q=[]
            else: r+=l; Q.append((x,y))
        if r>=FREE: out.append((r,*Q[len(Q)//2]))
    return out
def job(q):
    name,d=q; t=tempfile.mkdtemp(prefix='gfd-threads-')
    try:
        open(t+'/a.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items())); r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',t+'/a.stl',t+'/a.scad'],capture_output=True,text=True)
        if not os.path.exists(t+'/a.stl'): return name,None,r.stderr[-300:]
        r=subprocess.run(['node','-e',JS,HERE,t+'/a.stl',t+'/a.3mf'],capture_output=True,text=True)
        if r.returncode: return name,None,r.stderr[-300:]
        size=json.loads(r.stdout); r=subprocess.run([APP,'--datadir',t+'/d','--arrange','0','--slice','1','--outputdir',t,t+'/a.3mf'],capture_output=True,text=True,errors='ignore')
        if not os.path.exists(t+'/plate_1.gcode'): return name,None,'Bambu Studio gave no file: '+(r.stdout+r.stderr)[-300:]
        L=layers(t+'/plate_1.gcode'); Z=sorted(L); top=Z[-1]; o=[]
        for a,b in zip(Z,Z[1:]):
            F=free(L[a],L[b])
            if F: o.append((round((top-b)/.2),b,len(F),*[round(v) for v in max(F)[:1]],round(max(F)[1]-165+size[0]/2),round(max(F)[2]-160+size[1]/2)))
        return name,o,''
    finally: shutil.rmtree(t,ignore_errors=True)
if __name__=='__main__':
    with ProcessPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(job,JOBS))
    bad=0
    for name,o,why in R:
        if o is None: bad+=1; print('CANNOT SLICE',name,why); continue
        for n,z,k,l,x,y in o:
            if n<OVER: bad+=1; print(f'HANGS FREE  {name}: {k} threads up to {l} mm long at height {z}, only {n} layers over them, the longest near ({x}, {y})')
            elif os.environ.get('ALL'): print(f'{name}: {k} threads up to {l} mm long at height {z}, {n} layers over them')
    print(f'{len(R)} cabinet tops sliced, {bad} layers of loose threads too close under the top'); sys.exit(1 if bad else 0)
