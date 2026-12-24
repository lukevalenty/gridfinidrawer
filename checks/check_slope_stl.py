# 10b. The same slopes as check_slope.py, but measured on the binary STL files as they are printed (cabinet panels): each file is read back, turned into its place in the cabinet and has
#      to be the same solid there.   check_slope_stl.py SET ...     STLDIR=folder: files <folder>/<set>_<part>.stl instead of fresh ones
import check_slope as cs, itertools, print_lib as L
from check_common import *
def read(f): 
    T=L.tri(f).reshape(-1,3).astype(np.float32); V,I=np.unique(T,axis=0,return_inverse=True); return m3.Manifold(m3.Mesh(V,I.reshape(-1,3).astype(np.uint32)))
ROT=[M for p in itertools.permutations(range(3)) for g in itertools.product((1,-1),repeat=3) for M in [np.array([[g[i]*(p[i]==j) for j in range(3)] for i in range(3)],float)] if np.linalg.det(M)>0]
def place(a,A):                 # a turned into A's place -> (solid, difference in mm3)
    b=np.array(A.bounding_box()); best=None
    for M in ROT:
        q=a.transform(np.c_[M,np.zeros(3)]); c=np.array(q.bounding_box())
        if abs((c[3:]-c[:3])-(b[3:]-b[:3])).max()>.02: continue
        q=q.translate(b[:3]-c[:3]); d=(q-A).volume()+(A-q).volume()
        if best is None or d<best[1]: best=(q,d)
    return best
if __name__=='__main__':
    O=Out('check_slope_stl'); D=os.environ.get('STLDIR'); real=bld.load
    for s in sys.argv[1:]:
        A=real(s,CAB,model=SNAP); F={p:f'{D}/{s}_{p}.stl' for p in CAB} if D else bld.build(s,CAB,layout=True,fmt='stl',model=SNAP); P={}
        for p in CAB:
            m=read(F[p]); r=place(m,A[p]) if m.status()==m3.Error.NoError else None; O(r is not None and r[1]<1,f'{s}: {short(p)}: file reads as {len(m.decompose())} closed solid, differs from the model by '+('?' if r is None else f'{r[1]:.3f} mm3'))
            if r: P[p]=r[0]
        if len(P)<5: continue
        bld.load=lambda *a,**k:P; R=cs.one((s,CAB,0)); bld.load=real; G={}
        for r in R:
            for k in cs.K: G.setdefault(k,[]).extend(r[5][k])
        for k,v in G.items(): w=[x for x in v if x is not None]; O(len(w)==len(v) and min(w)>=cs.MIN and max(w)<=cs.MAX,f'{s}: {len(R)} hooks: {k}: {min(w):.2f} to {max(w):.2f} degrees, {len(v)} places, not found {len(v)-len(w)}')
    sys.exit(O.end()>0)
