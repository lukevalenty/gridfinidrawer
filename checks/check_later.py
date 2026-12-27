# Can drawers be added later, one by one (configurator/steps.js)? Pushes the sliders and the body of every drawer in from the front, past all other drawers and sliders in their places.
#   check_later.py COUNT SEED MODE     random designs (configurator/tests/designs.js); MODE: more, low or simple. A HIT is a drawer that would not go in
import sys,json,subprocess,struct,tempfile,os,numpy as np
from manifold3d import Manifold,Mesh,OpType
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));M=os.path.abspath(os.environ.get('MODEL') or H+'/../model/gridfinidrawer.scad')
D=json.loads(subprocess.run(['node',H+'/check_later.js',*sys.argv[1:4]],capture_output=True,text=True,check=True).stdout)
def build(d):
    f=tempfile.NamedTemporaryFile('w',suffix='.scad',delete=False);f.write(f'include <{M}>\n'+d['scad']);f.close();o=f.name+'.stl'
    r=subprocess.run([os.environ.get('OPENSCAD','openscad'),'--backend=manifold','--export-format','binstl','-o',o,f.name],capture_output=True,text=True)
    if not os.path.exists(o): return None,r.stderr[:700]
    b=open(o,'rb').read();n=struct.unpack_from('<I',b,80)[0];T=np.frombuffer(b,dtype=np.dtype([('n','<3f4'),('v','<9f4'),('a','<u2')]),offset=84,count=n)['v'].reshape(n,3,3).astype(np.float64)
    os.remove(f.name);os.remove(o);c=np.floor((T[:,0,0]+300)/1000).astype(int)+8*np.floor((T[:,0,1]+300)/1000).astype(int);out={}
    for i,name in enumerate(d['cells']):
        t=T[c==i]
        if not len(t): continue
        t=t-np.array([(i%8)*1000,(i//8)*1000,0]);v,ix=np.unique(np.round(t.reshape(-1,3),4),axis=0,return_inverse=True);ix=ix.reshape(-1,3);ix=ix[(ix[:,0]!=ix[:,1])&(ix[:,1]!=ix[:,2])&(ix[:,0]!=ix[:,2])]
        m=Manifold(Mesh(v.astype(np.float32),ix.astype(np.uint32)));out[name]=m
        if m.num_tri()==0: out[name]=None;print('open mesh',name,m.status())
    return out,''
bad=0;pairs=0
with ThreadPoolExecutor(3) as ex:
  for d,(P,err) in zip(D,ex.map(build,D)):
    if P is None: print('FAIL',err);continue
    n=len(d['kinds']);grp=lambda k,w:[m for q,m in P.items() if m is not None and q.startswith(f'{k}:{w}')]
    for k in range(n):
      for w in('slider','drawer'):
        mv=grp(k,w)
        if not mv: continue
        mover=Manifold.batch_boolean(mv,OpType.Add)
        for j in range(n):
          if j==k: continue
          for s in('slider','drawer'):
            for o in grp(j,s):
              pairs+=1;still=(mover^o).volume();a=mover.bounding_box();b=o.bounding_box();worst=0;at=0
              if a[2]>b[5]+.01 or b[2]>a[5]+.01: continue
              for y in np.arange(0,b[4]-b[1]+a[4]-a[1]+5,3):
                x=(mover.translate((0,-y,0))^o).volume()
                if x>worst: worst=x;at=y
              if worst>still+0.5: bad+=1;print('HIT',d['kinds'],'cover' if d['cover'] else 'open',f'{w} {k} past {s} of {j}: {worst:.1f} mm3 at {at}, at rest {still:.1f}',flush=True)
print(*sys.argv[1:],len(D),'designs',pairs,'pairs',bad,'hits')
