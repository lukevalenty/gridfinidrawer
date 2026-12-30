# 18. Pieces that hang on nothing but a neck thinner than a printed line. The slicer lays no line across such a neck, so the piece comes off the bed loose, though the model is one body.
#     check_necks.py [SET ...]      ONLY=cabinet: the five panels only      WIDTH=0.45      Every part in print pose: panels, drawers, sliders, lock, handle.
# In each 0.2 mm layer everything thinner than WIDTH is taken away; what is left is tied together from layer to layer. More than one piece of at least 0.5 mm3 = BAD.
# The top with the lock spring is five pieces on purpose: the top, the slider and its three links.
# "held elsewhere": such a neck in some layers, but the piece is one with the part in others.      
from check_common import *
JR=m3.JoinType.Round; WD=float(os.environ.get('WIDTH','.45')); LH=.2; MINV=.5
LOCK=['lock_portal','lock_bar']; HAND=['carry_handle','ch_dowel']
def one(a):
    s,p,k=a
    try: M=bld.man(bld.build(s,[p],layout=True,drawer=k)[p])
    except Exception as e: return s,p,k,None,str(e)[:120]
    b=M.bounding_box(); par=[]; vol=[]; box_=[]; prev=[]; thin=0
    def root(i):
        while par[i]!=i: par[i]=par[par[i]]; i=par[i]
        return i
    for n in range(int(round((b[5]-b[2])/LH))):
        z=b[2]+(n+.5)*LH; c=M.slice(z); now=[]; full=len([1 for q in c.decompose() if q.area()>.3]); parts=[q for q in c.offset(-WD/2,JR,2,24).decompose() if q.area()>.02]; thin+=len([1 for q in parts if q.area()>.3])>full
        for q in parts:
            i=len(par); par.append(i); g=q.offset(WD/2,JR,2,24); vol.append(g.area()*LH); u=q.bounds(); box_.append([u[0],u[1],z,u[2],u[3],z]); now.append((i,q,u))
            for j,r,w in prev:
                if u[0]<w[2] and w[0]<u[2] and u[1]<w[3] and w[1]<u[3] and root(i)!=root(j) and (q^r).area()>.05: par[root(i)]=root(j)
        prev=now
    G={}
    for i in range(len(par)): g=G.setdefault(root(i),[0,[9e9]*3+[-9e9]*3]); g[0]+=vol[i]; g[1]=[min(x,y) for x,y in zip(g[1][:3],box_[i][:3])]+[max(x,y) for x,y in zip(g[1][3:],box_[i][3:])]
    L=sorted(((v,[round(float(x),1) for x in bx]) for v,bx in G.values() if v>=MINV),reverse=True)
    return s,p,k,L,thin
if __name__=='__main__':
    O=Out('check_necks'); only=os.environ.get('ONLY'); J=[]
    for s in sets(sys.argv[1:]):
        d=' '.join(bld.defs(s)); J+=[(s,p,0) for p in CAB]
        if only!='cabinet': J+=[(s,p,k) for k in drawers(s) for p in DRW+bld.SLD]+[(s,p,0) for p in (LOCK if 'drawer_lock="blade"' in d else [])+(['lock_cover'] if 'lock_type="spring"' in d else [])+(HAND if 'carry_handle=true' in d else [])]
    for s,p,k,L,t in work('check_necks','one',J):
        if L is None: O(False,f'{s} drawer {k}: {p}: not built: {t}'); continue
        if p=='cabinet_top' and 'lock_type="spring"' in ' '.join(bld.defs(s)): O(len(L)==5 and all(abs(v-w)<6 for (v,b),w in zip(L[1:],(2522 if 'grid_width=3' in bld.defs(s) else 3373,261,261,261))),f'{s} drawer {k}: {p}: the top, the slider and three links, {len(L)} pieces'); continue
        O(len(L)==1,f'{s} drawer {k}: {p}: '+(f'one piece'+(f' (necks under {WD:g} in {t} layers, held elsewhere)' if t else '') if len(L)==1 else f'{len(L)-1} loose: '+'; '.join(f'{v:.1f} mm3 at x {b[0]}..{b[3]}, y {b[1]}..{b[4]}, height {b[2]:.1f}..{b[5]:.1f}' for v,b in L[1:7])))
    sys.exit(O.end()>0)
