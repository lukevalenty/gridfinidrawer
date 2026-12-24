# 12. Can two parts be hooked together in ANY wrong pose? Knows nothing about ledges: a tooth may catch on any edge, on the solid or on the other part's teeth.
#     check_any.py SET [SET ...]    ONLY=drawer|cabinet   PAIRS=floor,left;floor,back   FAT=-0.15   TILT=5   J=4   GRID=0.25
# Two parts in hand, nothing else there (more parts only add stops). For all 24 right-angle turns (with TILT: each leaned over by so many degrees about each axis, both
# ways) and every offset in 3D, on a grid (FFT): S = how much solid (springs' always-filled core with it) lies in solid, C = how much a spring at rest lies in the other part.
# HELD = the part fits there (S small) and cannot leave, by any staircase of shifts, without bending a spring by more than it already is: its free space is a closed
# room, that opens as soon as springs may bend. Rooms are looked for at three pre-loads (C up to LV mm3). Each one is then measured with the exact solids:
# solid overlap at the best fit < PASS mm3, a straight way in along which every spring has a bend that fits, and the least a resting spring meets on any straight way out, less what it already
# meets where the part sits (> LEAST).
# The right pose is always looked for too and must be found: "right pose found" is the proof that the search works.
# On a 0.5 mm grid parts printed 0.15 thin slip through (their right joint is not found): take 0.25, for a 4 x 4 0.4 (memory), and look whether the right pose is found.
# Left out: poses between parts of different cabinets; poses held by friction only; ways in that are not straight for the last 14 mm (counted apart); other slants.
from check_common import *
import scipy.fft as F,scipy.ndimage as N,time,itertools
from check_wrong import raster,turn as lean
import check_wrong as W
from check_orders import load
H=float(os.environ.get('GRID','.25')); W.H=H; S0=float(os.environ.get('S0','3.5')); LV=(.4,1.5,4.); PASS=1.; LEAST=.3; TILT=float(os.environ.get('TILT','0')); FT=float(os.environ.get('FAT','0'))
R24=[]
for p in itertools.permutations(range(3)):
    for q in itertools.product((1,-1),repeat=3):
        r=np.zeros((3,3))
        for i in range(3): r[i][p[i]]=q[i]
        if round(np.linalg.det(r))==1: R24.append(r)
U=lambda X:m3.Manifold.batch_boolean(X,m3.OpType.Add) if X else m3.Manifold()
def tiles(m,s=24.):        # cut up, so that an overlap only looks at what is near
    o=[m]
    for a in range(3):
        l,u=bb(m); k=int((u[a]-l[a])//s)
        for i in range(1,k+1):
            v=[0.,0.,0.]; v[a]=1.; x=l[a]+(u[a]-l[a])*i/(k+1); r=[]
            for t in o:
                lo,hi=bb(t)
                if lo[a]<x<hi[a]: r+=[z for z in t.split_by_plane(v,float(x)) if z.volume()>1e-6]
                else: r.append(t)
            o=r
    return [(t,*bb(t)) for t in o]
_P={}
def part(s,p,e):
    if (s,p,e) not in _P:
        R,HK=load(s,p,e); core=[]
        for h in HK:
            c=h[0]
            for g in h[1:]: c=c^g
            if c.volume()>.5: core.append(c)
        _P[s,p,e]=(U([R]+core),HK)
    return _P[s,p,e]
def grids(sol,HK):
    a=U([sol]+[h[0] for h in HK]); l,u=bb(a); lo=l-H*1.3; n=np.ceil((u-l)/H+2.6).astype(int); g=raster(sol,lo,n); c=g.copy()
    for x in range(3): c&=np.roll(g,1,x)&np.roll(g,-1,x)
    f=raster(U([h[0] for h in HK]),lo,n)&~g if HK else np.zeros_like(g); return lo,g,c,f
class Two:
    def __init__(s,A,HA,B,HB): s.a=tiles(A); s.b=tiles(B); s.HA=[[(g,*bb(g)) for g in h] for h in HA]; s.HB=[[(g,*bb(g)) for g in h] for h in HB]
    def vol(s,X,Y,t,stop=1e9):           # X against Y moved by t
        v=0.
        for m,l,u in Y:
            for x,a,b in X:
                if np.all(a<u+t-1e-6) and np.all(b>l+t+1e-6):
                    v+=(x^mv(m,t)).volume()
                    if v>stop: return v
        return v
    def solid(s,t,stop=1e9): return s.vol(s.a,s.b,t,stop)
    def springs(s,t,rest):               # each spring that is near: what it meets at rest, or at its best bend
        o=[]; la=np.min([x[1] for x in s.a],0); ua=np.max([x[2] for x in s.a],0); lb=np.min([x[1] for x in s.b],0)+t; ub=np.max([x[2] for x in s.b],0)+t
        for h in s.HA:
            if np.any(h[0][1]>ub+3) or np.any(h[0][2]<lb-3): continue
            m=9e9
            for g in h[:1] if rest else h:
                m=min(m,s.vol([g],s.b,t,m)); 
                if m<1e-3: break
            o.append(m)
        for h in s.HB:
            if np.any(h[0][1]+t>ua+3) or np.any(h[0][2]+t<la-3): continue
            m=9e9
            for g in h[:1] if rest else h:
                m=min(m,s.vol(s.a,[g],t,m))
                if m<1e-3: break
            o.append(m)
        for h in s.HA:                   # teeth against teeth
            for k in s.HB:
                if np.all(h[0][1]<k[0][2]+t+1) and np.all(h[0][2]>k[0][1]+t-1): o.append(s.vol(h[:1],k[:1],t) if rest else min(s.vol([x],[y],t) for x,y in zip(h,k)))
        return np.array(o) if o else np.zeros(1)
    def fit(s,t):                        # to the best place nearby
        v=s.solid(t)
        for st in(.25,.12,.06):
            for _ in range(5):
                if v<.05: break
                z=min(((s.solid(t+e*st*g,v),tuple(t+e*st*g)) for e in np.eye(3) for g in(1,-1)),key=lambda x:x[0])
                if z[0]>=v-1e-3: break
                v,t=z[0],np.array(z[1])
        return v,t
    def way(s,t,d): return all(s.solid(t+d*k,PASS)<=PASS and s.springs(t+d*k,False).max()<=.35 for k in(.4,.9,1.6,2.4,3.4,4.6,6,8,11,14))
    def out(s,t,d):                      # pulled straight out: the most that springs at rest and solids meet on the way (mm3)
        m=0.
        for k in(.3,.6,1,1.5,2,2.6,3.3,4,5,6.5,8,11,14): m=max(m,s.springs(t+d*k,True).sum()+max(0,s.solid(t+d*k,60)-PASS))
        return m
def one(a):
    s,e,p,q,R=a; R=np.array(R); T0=time.time(); A,HA=part(s,p,e); B0,HB0=part(s,q,e); T=tmat(R,(0,0,0)); B=B0.transform(T); HB=[[g.transform(T) for g in h] for h in HB0]
    lo,g,c,f=grids(A,HA); lb,gb,cb,fb=grids(B,HB); n=[F.next_fast_len(x+y+1,True) for x,y in zip(g.shape,gb.shape)]; ft=lambda x:F.rfftn(x.astype(np.float32),n)
    G,C_,GB=ft(g),ft(c),np.conj(ft(gb)); S=F.irfftn(C_*GB+G*np.conj(ft(cb)),n); z=ft(f)*GB if f.any() else 0
    if fb.any(): w=np.conj(ft(fb)); z=z+G*w+(ft(f)*w if f.any() else 0)
    if isinstance(z,int): return dict(a=a,L=[],n=0,s=0)
    C=F.irfftn(z,n)*H**3; del G,C_,GB,z; sh=[x-1 for x in gb.shape]; cut=tuple(slice(0,x+y-1) for x,y in zip(g.shape,gb.shape)); S=np.roll(S,sh,(0,1,2))[cut]; C=np.roll(C,sh,(0,1,2))[cut]; t0=lo-lb-np.array(sh)*H
    ok=np.pad(S<=S0+.5,1,constant_values=True); full=N.generate_binary_structure(3,3); lab,_=N.label(ok,full); reach=lab==lab[0,0,0]; del lab; rooms=[]; seen=np.zeros(ok.shape,bool); Cp=np.pad(C,1)
    for lv in LV:
        lab,k=N.label(ok&(Cp<=lv)); out=lab[0,0,0]
        if k<2: continue
        for i,sl in enumerate(N.find_objects(lab)):
            if i+1==out: continue
            m=lab[sl]==i+1; I=np.argwhere(m)+[x.start for x in sl]
            if not reach[tuple(I.T)].any() or seen[tuple(I.T)].mean()>.5: continue
            seen[tuple(I.T)]=True; rooms.append((lv,I-1))
    del ok,reach,seen,Cp; X=Two(A,HA,B,HB) if rooms else None; L=[]; no=0; skip=0; I3=np.allclose(R,np.eye(3)); DD=[g_*v for v in np.eye(3) for g_ in(1,-1)]
    for lv,I in rooms:
        v=S[tuple(I.T)]+C[tuple(I.T)]; pick=[]; P=t0+I*H
        for i in np.argsort(v,kind='stable'):
            if all(np.linalg.norm(P[i]-P[j])>=1.4 for j in pick): pick.append(i)
            if len(pick)>=6: break
        best=None; bad=0
        for i in pick:
            u,t=X.fit(P[i].copy())
            if u>PASS: continue
            D=[d for d in DD if X.way(t,d)]
            if not D: bad+=1; continue
            pre=float(X.springs(t,True).sum()); h=min(X.out(t,d) for d in DD)-pre          # (what the springs already meet where the part sits is no hold: it only presses)
            if best is None or h>best['hold']: best=dict(t=np.round(t,2).tolist(),hold=round(float(h),2),pre=round(pre,2),solid=round(u,2),lv=lv,ways=[d.astype(int).tolist() for d in D],n=int((X.springs(t+D[0]*1.5,True)>.3).sum()))
        if best is None: skip+=bad>0; no+=bad==0; continue
        t=np.array(best['t']); best['right']=bool(I3 and np.linalg.norm(t)<2.2); L.append(best)
    return dict(a=a,L=L,rooms=len(rooms),no=no,skip=skip,s=round(time.time()-T0))
if __name__=='__main__':
    O=Out('check_any'+(f'_tilt{TILT:g}' if TILT else '')+(f'_fat{FT:g}' if FT else '')); J=[]; ONLY=os.environ.get('ONLY','')
    TR=[lean(ax,sg*TILT)@r for r in R24 for ax in np.eye(3) for sg in(1,-1)] if TILT else R24
    want=[tuple(x.split(',')) for x in os.environ.get('PAIRS','').split(';') if x]; nm=lambda p:p.split('_')[-1]
    for s in sets(sys.argv[1:]):
        for G,es in((CAB,[0]),(DRW,drawers(s))):
            if ONLY and ONLY not in G[0]: continue
            for e in es:
                PR=list(itertools.combinations_with_replacement(G,2))
                PR=[(a,b) for a,b in PR if (nm(a),nm(b)) in want or (nm(b),nm(a)) in want] if want else [(a,b) for a,b in PR if 'right' not in a and (('right' not in b) or nm(a)=='left')]      # (the right side is the left one's mirror image)
                for a,b in PR: J+=[(s,e,a,b,np.round(R,9).tolist()) for R in TR]
    Z={}
    for r in work('check_any','one',J,int(os.environ.get('J','4'))): Z.setdefault(tuple(r['a'][:4]),[]).append(r)
    for (s,e,a,b),rr in Z.items():
        P=[(x,r) for r in rr for x in r['L']]; bad=sorted([(x,r) for x,r in P if not x['right'] and x['hold']>LEAST],key=lambda z:-z[0]['hold']); ri=[x for x,_ in P if x['right']];
        near=np.all(bb(part(s,a,e)[0])[0]<bb(part(s,b,e)[0])[1]) and np.all(bb(part(s,a,e)[0])[1]>bb(part(s,b,e)[0])[0]); need=near and a!=b and not TILT
        O(not bad and (ri or not need),f"{s}{f' drawer {e}' if e else ''}: {short(b)} on {short(a)}: {len(bad)} wrong poses hold; right pose {'found, holds '+str(max(x['hold'] for x in ri))+' mm3' if ri else 'NOT FOUND' if need else 'none for this pair'}; {sum(r.get('rooms',0) for r in rr)} closed rooms, {sum(r.get('no',0) for r in rr)} do not fit, {sum(r.get('skip',0) for r in rr)} have no straight way in, {sum(1 for x,_ in P if not x['right'] and x['hold']<=LEAST)} fall out")
        for x,r in bad[:14]: print(f"        turn {np.round(r['a'][4],2).tolist()}, moved {x['t']}: holds {x['hold']} mm3 ({x['n']} springs), solid {x['solid']}, in against {x['ways']}, pre-load class {x['lv']}",flush=True)
    sys.exit(O.end()>0)
