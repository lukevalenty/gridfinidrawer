# 16. Every part as it lies on the bed: one body, no slit under 0.3 mm in any layer (they fuse), nothing that starts over air, no neck under 0.76 mm.   check_print.py [SET ...]
# KNOWN lists what was looked at and is harmless; it is printed, but does not count.
from check_common import *
JT=m3.JoinType; R,M=JT.Round,JT.Miter
def big(cs,a): return [q for q in cs.decompose() if q.area()>a]
def load_print(s,p,k): return bld.man(bld.build(s,[p],layout=True,drawer=k)[p])
KNOWN=[('cabinet_top','slit',lambda x:x[5]>20,'the slits on purpose inside the top under the carry handle: the slicer lays walls along them'),
       ('cabinet_side','air',lambda x:x[2]<.4 and 5<x[3]<5.6,'0.3 mm2 at the lock bar\'s lead-in'),
       ('cabinet_back','neck',lambda x:x[2]>=3.2 and x[3]<=3.8,'three layers beside a single hook, wide again right below and above'),
       *[(p,'neck',lambda x:x[3]-x[2]<=.5,'two or three layers beside the recess of a large foot, solid below and above') for p in('cabinet_bottom','cabinet_top')]]
def known(p,kind,x): return next((t for q,k,f,t in KNOWN if p.startswith(q) and k==kind and f(x)),None)
def one(a):
    s,p,k=a; F=[]; flush=p=='drawer_floor' and 'covered_drawers=true' in bld.defs(s)          # (its tongues start 2.6 up on supports of their own, part drawer_floor_supports)
    m=load_print(s,p,k); b=m.bounding_box(); B=m.decompose(); F=[]
    if len(B)!=1: F.append(f'{len(B)} loose bodies: '+'; '.join('%.0f mm3 at %s'%(x.volume(),np.round(x.bounding_box()[:3],1).tolist()) for x in sorted(B,key=lambda x:-x.volume())[1:9]))
    z=b[2]+.1; slit={}; neck={}; roof=0; air=[]; low=None
    while z<b[5]:
        A=m.slice(z)
        if low is not None: air+=[(round(z-b[2]-.1,1),np.round([(q.bounds()[0]+q.bounds()[2])/2,(q.bounds()[1]+q.bounds()[3])/2],1).tolist(),round(q.area(),1)) for q in A.offset(-.19,M,2.).offset(.19,M,2.).decompose() if q.area()>.05 and (q^low).area()<.02*max(1,q.area())]      # what is thinner than a line does not join anything
        low=A
        w=.29; g=A.offset(w/2,R,2.,48).offset(-w/2-.004,R,2.,48)-A; g=big(g.offset(-.02,M,2.),.03)
        up=m.slice(z+.2)
        for q in g:
            c=q.bounds(); L=max(c[2]-c[0],c[3]-c[1])
            if L>.45 and (q^up).area()>.7*q.area(): roof+=1; continue        # the last gap of a 45 degree roof: the next layer covers it
            if L>.45: slit.setdefault((round((c[0]+c[2])/2),round((c[1]+c[3])/2)),[]).append((round(z-b[2],1),round(L,1)))
        # necks: what comes apart from the rest when 0.4 mm is taken off all round, although it hangs together as drawn
        for I in A.decompose():
            if I.area()<6: continue
            e=[q for q in I.offset(-.38,M,2.).decompose() if q.area()>1.5]
            if len(e)>1:
                for q in sorted(e,key=lambda q:-q.area())[1:]:
                    if q.area()>3 and z-b[2]>.45: c=q.bounds(); neck.setdefault((round((c[0]+c[2])/2),round((c[1]+c[3])/2)),[]).append(round(z-b[2],1))
        z+=.2
    thin={k_:v for k_,v in neck.items() if len(v)<3 or min(v)>10}
    X=[('air',(x,y,a_,z_)) for z_,(x,y),a_ in air if not (flush and 2.5<z_<2.8)]+[('slit',(x,y,v[0][0],v[-1][0],max(t[1] for t in v),min(x-b[0],b[3]-x,y-b[1],b[4]-y))) for (x,y),v in slit.items()]+[('neck',(x,y,min(v),max(v))) for (x,y),v in neck.items() if (x,y) not in thin]
    return s,p,k,F,X,roof,len(thin)
if __name__=='__main__':
    O=Out('check_print'); T=[(s,p,0) for s in sets(sys.argv[1:]) for p in CAB+DRW]+[(s,p,k) for s in sets(sys.argv[1:]) for k in drawers(s) if k for p in DRW]
    only=os.environ.get('ONLY'); T=[t for t in T if not only or t[1].startswith(only)]; W={'air':'starts over air (x, y, area, height)','slit':'slit under 0.3 mm (x, y, from, to, length, from the edge)','neck':'neck under 0.76 mm (x, y, from, to)'}
    for s,p,k,F,X,roof,thin in work('check_print','one',T):
        b=[x for x in X if not known(p,*x)]; h=sorted({known(p,*x) for x in X}-{None})
        for kind in W: 
            q=[x for t,x in b if t==kind]
            if q: F.append(W[kind]+': '+', '.join(str(tuple(round(float(v),1) for v in x)) for x in q[:5])+(f' and {len(q)-5} more' if len(q)>5 else ''))
        O(not F,f'{s}{f" drawer {k}" if k else ""}: {p}: '+('; '.join(F) if F else 'prints cleanly')+(f'; known: {"; ".join(h)}' if h else '')+(f'; {thin} thin spots of one or two layers or in the bin rims' if thin else ''))
    sys.exit(O.end()>0)
