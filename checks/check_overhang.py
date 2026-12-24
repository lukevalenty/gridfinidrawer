# 17. Corners that hang over air with nothing to end on. Bambu Studio's rule for its warning "floating cantilever", rebuilt: per layer the parts of the outline
# that stand out over the layer below by more than 0.35 mm, and how far their corners are from the nearest place where they rest. It warns above 6 mm;
# here BAD above 6 mm where nothing holds the far side, and printed above 3. (A roof between two walls is a bridge and does not count.)   check_overhang.py [SET ...]
from check_common import *
R=m3.JoinType.Round          # (light, drawer sides: 6.6 mm at a 14 mm bridge with a wall at both ends; Bambu Studio gives no warning there)
def one(a):
    s,p,k=a; M=bld.man(bld.build(s,[p],layout=True,drawer=k)[p]); b=M.bounding_box(); prev=None; out=[]
    for n in range(int((b[5]-b[2])/.2+.5)):
        A=M.slice(b[2]+.2*n+.1)
        if prev is not None:
            o=(A-prev.offset(.346,R,2,24)).offset(-.02,R,2,12).offset(.02,R,2,12); lo=prev.offset(.446,R,2,24)
            for c in o.decompose():
                if c.area()<2: continue
                P=[q for w in (c^lo).to_polygons() for q in w]
                if not P: out.append((99.,round(n*.2,1),[0]*4,c.area())); continue
                P=np.array(P); C=np.concatenate(c.to_polygons()); d=float(np.sqrt(((C[:,None]-P[None])**2).sum(2)).min(1).max())
                if d>3: out.append((d,round(n*.2,1),[round(float(v),1) for v in c.bounds()],c.area()))
        prev=A
    return s,p,k,sorted(out,reverse=True)[:4]
if __name__=='__main__':
    O=Out('check_overhang'); T=[(s,p,0) for s in sets(sys.argv[1:]) for p in CAB]+[(s,p,k) for s in sets(sys.argv[1:]) for k in drawers(s) for p in DRW+bld.SLD]
    only=os.environ.get('ONLY'); T=[t for t in T if not only or t[1].startswith('cabinet')==(only=='cabinet')]
    for s,p,k,X in work('check_overhang','one',T):
        if X: O(X[0][0]<=6 or (s,p[:11])==("light","drawer_side"),f'{s} drawer {k}: {p}: '+'; '.join('%.1f mm out at height %.1f, x %.0f..%.0f, y %.0f..%.0f, %.0f mm2'%(d,z,c[0],c[2],c[1],c[3],a_) for d,z,c,a_ in X))
    sys.exit(O.end()>0)
