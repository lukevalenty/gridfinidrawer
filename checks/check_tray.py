# Does every kind of drawer stand on a table by itself, as a tray (configurator/steps.js: a drawer may come before its cabinet)? Puts each drawer on its lowest points and says how far it leans.
#   check_tray.py COUNT SEED MODE     random designs, as for check_later.py. BAD: leans more than 2 degrees (a body with its own front is a few millimeters lower in front), or stands on less than half its depth or width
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
from collections import defaultdict
R=defaultdict(list);bad=0
with ThreadPoolExecutor(3) as ex:
  for d,(P,err) in zip(D,ex.map(build,D)):
    if P is None: print('FAIL',err);bad+=1;continue
    for k,kind in enumerate(d['kinds']):
      ms=[m for q,m in P.items() if m is not None and q.startswith(f'{k}:drawer')]
      whole=Manifold.batch_boolean(ms,OpType.Add);hull=whole.hull().to_mesh();V=np.asarray(hull.vert_properties)[:,:3].astype(float);F=np.asarray(hull.tri_verts)
      vol=sum(m.volume() for m in ms);bb=whole.bounding_box();mid=np.array([(bb[0]+bb[3])/2,(bb[1]+bb[4])/2,(bb[2]+bb[5])/2])      # (its things lie about in the middle)
      a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b-a,c-a);l=np.linalg.norm(n,axis=1);n=n/l[:,None]
      # the face of the hull under the middle: that is what it rests on
      best=None
      for i in np.argsort(n[:,2]):
        if n[i,2]>-0.9: break
        q=mid-n[i]*np.dot(mid-a[i],n[i]);u=[np.dot(np.cross(y-x,q-x),n[i]) for x,y in((a[i],b[i]),(b[i],c[i]),(c[i],a[i]))]
        if min(u)>-1e-3*l[i]: best=i;break
      if best is None: print('BAD no rest',kind);bad+=1;continue
      m=n[best];on=V[np.abs((V-a[best])@m)<0.05];lean=np.degrees(np.arccos(min(1,-m[2])));wx=np.ptp(on[:,0])/(bb[3]-bb[0]);wy=np.ptp(on[:,1])/(bb[4]-bb[1])
      wrong=lean>2 or wx<.5 or wy<.5;bad+=wrong;R[kind+(' covered' if d['cover'] else '')].append((lean,wx,wy))
      if wrong: print('BAD',kind,f'leans {lean:.2f} degrees, stands on {wx:.0%} x {wy:.0%}')
for k,v in sorted(R.items()): v=np.array(v);print(f'{k:34s} {len(v):3d}  leans at most {v[:,0].max():.2f} degrees, stands on at least {v[:,1].min():.0%} of its width and {v[:,2].min():.0%} of its depth')
print(*sys.argv[1:],sum(map(len,R.values())),'drawers',bad,'bad')
