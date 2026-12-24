# 4. Which orders of putting the parts together work: all 120 of the cabinet's five panels must; of the drawer's five parts they are listed.
#    check_orders.py [SET ...]      PLANT=1: a small finger on the back reaches over the top, 60 orders must be left; FAT=0.15: every part that much fatter per face;
#    then it lists what scrapes along the way, a little short of the seat
# A part is pushed straight on along its own axis, against each part that may already be there, in small steps. Fixed solid may never
# touch; every hook, on both sides, may take any bend between none and its stop, each hook on its own. The drawer's sides may also be
# swung in at an angle (front first), found by a search over x, y and angle for the route with the least rubbing.
from check_common import *
import heapq
PLANT=os.environ.get('PLANT'); FAT=float(os.environ.get('FAT','0')); K=(0,.25,.5,.75,1.,1.088); TOL=.05; RUB=.85          # (the main design rubs by 0.84 mm3 in that move)
def load(s,p,e):
    r=piece(s,'rest',p,e); h=[] if p=='drawer_face' else [pinched(s,p,k,e).decompose() for k in K]
    if FAT: r=keep(f'fatrest {s} {p} {e} {FAT}',lambda:printed(r,p,FAT))
    if PLANT and p=='cabinet_back': l,u=bb(r); z=bb(piece(s,'rest','cabinet_top'))[1][2]; r=r+box((u[0]-60,u[1]-9,z+.3),(u[0]-57,u[1]-1,z+3))      # a finger that reaches over the top
    H=[]
    for q in (h[0] if h else []): c=ctr(q); H.append([min(L,key=lambda x:np.linalg.norm(ctr(x)-c)) for L in h])      # one hook: its shape at every bend
    return r,H
def pair(a):               # part a pushed onto part b that is already there
    s,e,p,b=a; Ra,Ha=load(s,p,e); Rb,Hb=load(s,b,e); d=np.array(DIR[p],float); la,ua=bb(Ra); lb,ub=bb(Rb); lo,hi=np.maximum(la-1,lb-1),np.minimum(ua+1,ub+1)
    L=float(max(0,(ub-la)@np.maximum(d,0)+(ua-lb)@np.maximum(-d,0)))+1; D=[.05,.1,.2,.35,.5,.8,1.1,1.5,2,2.5,3,3.5,4,4.6,5.2,5.8,6.4,7,8,9,10,12,15,20,30]; D=[x for x in D if x<L]+[x for x in np.arange(40,L,12.)]
    near=lambda H,q:[h for h in H if np.all(bb(h[0])[0]<bb(q)[1]+35) and np.all(bb(h[0])[1]>bb(q)[0]-35)]
    Ha,Hb=near(Ha,Rb),near(Hb,Ra); w=(0.,0.,None,'')
    for x in D:
        A=mv(Ra,d*x); q=A^Rb; v=q.volume(); why='fixed solid'; c=ctr(q) if v>0 else None; pick=[]
        for H,O,t in((Ha,Rb,d*x),(Hb,A,0*d)):
            for h in H:
                best=(9e9,None,None)
                for g in h:
                    g=mv(g,t); i=g^O; u=i.volume()
                    if u<best[0]-1e-4: best=(u,g,i)
                    if u<1e-3: break
                if best[0]>TOL and best[0]>v: v,c,why=best[0],ctr(best[2]),'a hook has no way'
                pick.append(best[1])
        n=len(Ha)
        if n and n<len(pick):        # bent hooks of the two parts against each other
            P,Q=(m3.Manifold.batch_boolean(z,m3.OpType.Add) for z in(pick[:n],pick[n:])); q=P^Q
            if q.volume()>max(v,TOL): v,c,why=q.volume(),ctr(q),'hook against hook'
        if v>w[0]: w=(v,x,[float(z) for z in c],why)
    return [p,b,*w]
def swing(a):              # the left side swung onto the parts already there; turned about its front inner corner
    s,e,fixed=a; R,H=load(s,'drawer_side_left',e); m=m3.Manifold.batch_boolean([R]+[h[4] for h in H],m3.OpType.Add); l,u=bb(m); F=[]
    for p in fixed: r,h=load(s,p,e); f=m3.Manifold.batch_boolean([r]+[x[4] for x in h],m3.OpType.Add); F.append(f^box((l[0]-90,l[1]-20,l[2]-5),(u[0]+14,u[1]+14,u[2]+5)))
    f=m3.Manifold.batch_boolean(F,m3.OpType.Add); dx,dy,da=.1,.1,.4; N=(16,95,24); C={}
    def cost(n):
        if n not in C:
            i,j,k=n; t=np.radians(k*da); c,z=np.cos(t),np.sin(t); C[n]=(m.transform(np.array([[c,-z,0,-i*dx],[z,c,0,j*dy],[0,0,1,0]]))^f).volume()
        return C[n]
    b=cost((0,0,0)); q=[(b,0,(0,0,0))]; best={(0,0,0):b}; par={}; n=None
    while q:
        w,g,n=heapq.heappop(q)
        if w>best[n]+1e-9: continue
        if n[0]*dx>=1.5 or n[1]*dy>=9.4: break
        for d in ((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1),(1,0,1),(0,1,1),(1,1,0),(0,1,-1),(1,0,-1)):
            t=tuple(x+y for x,y in zip(n,d))
            if not all(0<=x<=y for x,y in zip(t,N)) or abs(t[1]*dy-max(0,(t[2]*da-5)*3.6))>3.2: continue
            c=max(w,cost(t))
            if c<best.get(t,9e9)-1e-9: best[t]=c; par[t]=n; heapq.heappush(q,(c,g+1,t))
    P=[n]
    while P[-1] in par: P.append(par[P[-1]])
    t=max(P,key=cost); return [fixed,w,t[0]*dx,t[1]*dy,t[2]*da,max(x[2] for x in P)*da]
def scrape(a):             # fatter parts, 0.8 mm short of the seat: what still touches rubs along the push. Its depth is about twice volume over surface
    s,e,p,b=a; q=mv(load(s,p,e)[0],np.array(DIR[p])*.8)^load(s,b,e)[0]; L=[c for c in q.decompose() if c.volume()>.3]; o=[]
    for c in L: l,u=bb(c); o.append((2*c.volume()/c.surface_area(),c.volume(),ctr(c).tolist(),(u-l).tolist()))
    return sorted(o,reverse=True)
def one(a): return dict(pair=pair,swing=swing,scrape=scrape)[a[0]](a[1:])
if __name__=='__main__':
    O=Out('check_orders'+('_planted' if PLANT else '')+(f'_fat{FAT}' if FAT else '')); J=[]
    SW=[['drawer_face'],['drawer_floor','drawer_face']]
    G=[(s,g,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee if not(PLANT and g==DRW)]
    for s,g,e in G:
        J+=[('pair',s,e,a,b) for a,b in itertools.permutations(g,2) if not(a.endswith('right') and not b.endswith('left')) and not b.endswith('right')]      # the right half is the left's mirror image
        if g==DRW and not FAT: J+=[('swing',s,e,f) for f in SW]
    if FAT:
        J=[('scrape',*j[1:]) for j in J if j[0]=='pair']
        for j,r in zip(J,work('check_orders','one',J)):
            w=[x for x in r if x[0]>.06]; O(not w,f"{j[1]}{f' drawer {j[2]}' if j[2] else ''}: {short(j[3])} onto {short(j[4])}, all parts {FAT} fatter per face: {len(w)} places scrape{f', about {max(x[0] for x in w):.2f} deep' if w else ''};",*[f"{at(x[2])} size {at(x[3])};" for x in w[:3]])
        sys.exit(O.end()>0)
    R={tuple(map(str,j)):r for j,r in zip(J,work('check_orders','one',J))}
    mir=lambda p:p.replace('left','@').replace('right','left').replace('@','right')
    for s,g,e in G:
        def res(a,b): r=R.get(tuple(map(str,('pair',s,e,a,b)))); return r if r else R[tuple(map(str,('pair',s,e,mir(a),mir(b))))]
        tag=s+(f' drawer {e}' if e else ''); X={(a,b):res(a,b) for a,b in itertools.permutations(g,2)}; free=lambda a,b:X[a,b][2]<=TOL
        st=[o for o in itertools.permutations(g) if all(free(o[i],o[j]) for i in range(5) for j in range(i))]
        bad=[f'{short(a)} onto {short(b)}: {r[2]:.2f} mm3, {r[5]}, {r[3]:.1f} mm out, at {at(r[4])}' for (a,b),r in X.items() if not free(a,b) and not b.endswith('right') and not a.endswith('right')]
        if g==CAB: O(len(st)==120,f'{tag}: cabinet: {len(st)} of 120 orders work;',*[x+';' for x in bad]); continue
        W={len(f):R[tuple(map(str,('swing',s,e,f)))] for f in SW}
        def goes(p,b):     # p onto the set b
            if all(free(p,q) for q in b): return True
            if 'side' not in p: return False
            c=[q for q in b if 'side' not in q]; return 'drawer_face' in c and 'drawer_back' not in c and W[len(c)][1]<=RUB
        sw=[o for o in itertools.permutations(g) if all(goes(o[i],o[:i]) for i in range(5))]
        f=lambda L:sorted({' > '.join(['side' if 'side' in x else short(x)[2:] for x in o]) for o in L})
        O(len(st)>=4 and W[2][1]<=RUB,f'{tag}: drawer: {len(st)} orders work with straight pushes ({"; ".join(f(st))}), {len(sw)} with sides swung in (more: {"; ".join(x for x in f(sw) if x not in f(st)) or "none"}); swinging a side onto the face rubs {W[1][1]:.2f} mm3, with the floor in too {W[2][1]:.2f} (up to {W[2][5]:.0f} degrees)'+('' if W[2][1]<=RUB else f'; over the main design ({RUB}): with the face on first the sides go in with some force'))
        O.say(f'    blocked straight:',*[x+';' for x in bad])
    sys.exit(O.end()>0)
