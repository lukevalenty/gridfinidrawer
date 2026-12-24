# 10. Every hook and surface slopes inward: a pull must draw the hook tighter. Measured on the finished STL parts, at every hook the model draws and at
#     several heights through it, four faces: the tooth, the ledge it grabs, the hook's shoulder and the lip over that shoulder (the corner's arms have only the first two).
#     check_slope.py [SET ...]       PLANT=flat: the slope is set to 0 (must give BAD)
# A sloped tooth on a flat ledge is not enough: a printed corner with exactly that was weak towards the rear, whatever the calculation said.
# At each height the part is cut and the face's direction is read between two points on it.
# Cuts keep 0.75 mm from the ends of the hook: there the lip has a bevel for the release key. The outermost 0.3 mm of a tooth is its rounded tip (0.25, the nozzle rounds it anyway) and is not measured.
# Wanted: MIN to MAX degrees on all of them, and the face there at every hook.
from check_common import *
MIN,MAX=11.,16.; PLANT=os.environ.get('PLANT'); K=('tooth','ledge','shoulder','lip'); GL=.32      # GL: xf_gl
def cut(m,q,t):            # the part's outline in the hook's own plane at height t: polygons (along u, along v) from the corner of the tooth's catch
    A=np.array([q['u'],q['v'],q['w']]); A=np.c_[A,-A@q['o']]; d=np.linalg.det(A[:,:3])
    P=[np.asarray(p,float) for p in m.transform(A).slice(t).to_polygons()]
    return P
def hits(P,x):             # every edge that crosses x: (height, solid above it?)
    r=[]
    for p in P:
        n=np.roll(p,-1,0); i=np.nonzero((p[:,0]-x)*(n[:,0]-x)<0)[0]; a,b=p[i],n[i]
        r+=list(zip(a[:,1]+(b[:,1]-a[:,1])*(x-a[:,0])/(b[:,0]-a[:,0]),b[:,0]>a[:,0]))
    return r
def face(P,x0,x1,want,above,win=.75):
    v=[]
    for x in(x0,x1):
        c=[y for y,s in hits(P,x+1e-4) if s==above and abs(y-want)<win]
        if not c: return None
        v.append(min(c,key=lambda y:abs(y-want)))
    return float(np.degrees(np.arctan((v[1]-v[0])/(x1-x0))))
def one(a):
    s,g,e=a; ex=('xf_slope=0','xg_ta=0','xg_beta=0','xa_ta=0') if PLANT else (); full=bld.load(s,g,model=SNAP,drawer=e,extra=ex); o=[]
    for p in g:
        for q in frames(s,p,e):
            F,X,C=(.2,.3,.25) if p.startswith('cabinet') else (.25,.4,0.)          # xc_fit, xf_x; the cabinet's ledges have a 0.25 chamfer on their corner (xa_c), which is not the face
            arm=q['lip']==0; b=1.6 if not arm else None; tip=.15*arm; R={k:[] for k in K}; L=[]
            for n in g:
                if n!=p:
                    x=box(q['o']-.9*q['u']-.9*q['v']+q['w']*q['h']*.3,q['o']-.3*q['u']-.3*q['v']+q['w']*q['h']*.6); f=vol(full[n],x)/x.volume()
                    if f>.1: L.append((f,n))
            n=max(L)[1] if L else None
            for t in np.linspace(.75,q["h"]-.75,4):
                A=cut(full[p],q,t); B=cut(full[n],q,t) if n else []
                if arm: R['tooth'].append(face(A,-1.1-tip,-.3-tip,.2,True)); R['ledge'].append(face(B,-1.0-tip,-.1-tip,-.1,False) if n else None); continue
                S=-b; y=-q['T']-q['lip']      # the lip, seen from the catch
                R['tooth'].append(face(A,S+.4,-.36,.2,True)); R['ledge'].append(face(B,S+F+C+.05,-.02,0,False) if n else None)
                R['shoulder'].append(face(A,S+.4,S+.9,y-GL,False)); R['lip'].append(face(A,S+X+.25,S+1.45,y,True))
            o.append([p,n,q['o'].tolist(),q['u'].tolist(),arm,{k:[None if v is None else v*(-1 if k in('tooth','ledge') else 1) for v in R[k]] for k in K}])
    return o
if __name__=='__main__':
    O=Out('check_slope'+('_planted' if PLANT else '')); J=[(s,g,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee]
    for (s,g,e),R in zip(J,work('check_slope','one',J,4)):
        G={}
        for r in R: G.setdefault((short(r[0]).replace('left','side').replace('right','side'),short(r[1]).replace('left','side').replace('right','side') if r[1] else 'NOTHING',r[4]),[]).append(r)
        for (p,n,arm),L in G.items():
            t=[]; good=n!='NOTHING'
            for k in(K[:2] if arm else K):
                v=[x for r in L for x in r[5][k]]; w=[x for x in v if x is not None]; miss=len(v)-len(w); ok=not miss and bool(w) and min(w)>=MIN and max(w)<=MAX; good=good and ok
                t.append(f"{k} "+(f"{min(w):.1f}"+(f" to {max(w):.1f}" if max(w)-min(w)>.05 else '') if w else 'none')+(f" (not found {miss} of {len(v)})" if miss else ''))
            O(good,f"{s}: {p} into {n}, {len(L)} {'arms' if arm else 'hooks'}: "+', '.join(t)+' degrees;')
    sys.exit(O.end()>0)
