# The wrong poses check_any.py finds, sorted: what holds each, how much, and how near it is to the right place.
#     poses.py SET a,b [a,b ...]     a, b: floor left right back face, or with ONLY=cabinet: bottom top back left right      E=1: the set's second kind of drawer
# Writes one table per pair to $RESULTS/poses_SET_a_b.txt (tab separated), and prints counts by the hook that grips.
# Ranks: 1 = along an edge: the two parts lie side by side for 30 mm or more, as in a real joint, only shifted, turned over or on the wrong edge.
#        2 = crosswise at an edge.   3 = grips less than 3 mm3 and not along an edge: a freak contact.
# Volume = how much of the hooks at rest is in the way on the easiest straight way off (mm3). It is no force; compare it with the right joint's.
from check_any import *
VOL=(.3,.6,1,1.5,2,2.6,3.3,4,5,6.5,8,11,14); EDGE={(0,-1):'left',(0,1):'right',(1,-1):'front',(1,1):'rear',(2,-1):'bottom',(2,1):'top'}
def word(v): v=np.asarray(v); i=int(np.argmax(np.abs(v))); return EDGE[i,1 if v[i]>0 else -1]
def cls(a):
    s,e,p,q,R,t=a; R=np.array(R); t=np.array(t); A,HA=part(s,p,e); B0,HB0=part(s,q,e); T=tmat(R,(0,0,0)); X=Two(A,HA,B0.transform(T),[[g.transform(T) for g in h] for h in HB0]); best=None
    for d in [g_*v for v in np.eye(3) for g_ in(1,-1)]:
        m,o=0,.3
        for k in VOL:
            u=t+d*k; v=X.springs(u,True).sum()+max(0,X.solid(u,60)-PASS)
            if v>m: m,o=v,k
        if best is None or m<best[0]: best=(m,d,o)
    m,d,k=best; m-=float(X.springs(t,True).sum()); u=t+d*k; C=[]; inv=lambda c:R.T@(c-u)
    def vv(P,Q): return U([(x^mv(y,u)) for x,a_,b_ in P for y,l,w in Q if np.all(a_<w+u) and np.all(b_>l+u)])
    def hook(g,F,M=None):          # which hook: the edge it stands out of, and where along it
        c=np.array(ctr(g)) if M is None else M.T@np.array(ctr(g)); f=min(F,key=lambda f:np.linalg.norm(f['o']-1.5*f['u']+f['w']*f['h']/2-c)); return word(f['v']),np.round(c).astype(int).tolist()
    FA,FB=(frames(s,p,e) if HA else []),(frames(s,q,e) if HB0 else [])
    def add(z,n,h):
        if z.volume()>.2: c=np.array(ctr(z)); C.append(dict(v=round(z.volume(),1),who=n,hook=h,inA=np.round(c,1).tolist(),inB=np.round(inv(c),1).tolist()))
    for h in X.HA: add(vv([h[0]],X.b),'A',hook(h[0][0],FA))
    for h in X.HB:
        add(vv(X.a,[h[0]]),'B',hook(h[0][0],FB,R))
        for g in X.HA: add(vv([g[0]],[h[0]]),'AB',[hook(g[0][0],FA),hook(h[0][0],FB,R)])
    la,ua=bb(U([A]+[h[0] for h in HA])); b=U([B0]+[h[0] for h in HB0]).transform(tmat(R,t)); lb,ub=bb(b); z=np.sort(np.minimum(ua,ub)-np.maximum(la,lb)); along=bool(z[2]>=30 and z[1]<=16)
    return dict(m=m,d=d.astype(int).tolist(),C=C,along=along,box=np.round(z,1).tolist())
if __name__=='__main__':
    G=CAB if os.environ.get('ONLY')=='cabinet' else DRW; nm=lambda p:p.split('_')[-1]; s=sys.argv[1]; e=int(os.environ.get('E',0)); J_=int(os.environ.get('J','4'))
    for pr in sys.argv[2:]:
        x,y=pr.split(','); P=[p for p in G if nm(p) in(x,y)]; p,q=P if len(P)==2 else P*2; right=None; L=[]; joint=sorted((x,y)) not in(['back','face'],['left','right'],['bottom','top'])
        for r in work('check_any','one',[(s,e,p,q,np.round(R,9).tolist()) for R in R24],J_):
            for z in r['L']:
                if z['right']: right=max(right or 0,z['hold'])
                elif z['hold']>LEAST and not any(o==r['a'][4] and max(abs(i-j) for i,j in zip(z['t'],y['t']))<.6 for o,y in L): L.append((r['a'][4],z))      # (the same place found twice counts once)
        rows=[]
        for (R,z),c in zip(L,work('poses','cls',[(s,e,p,q,R,z['t']) for R,z in L],J_)):
            R=np.array(R); rk=1 if c['along'] else 2 if c['m']>=3 else 3; g=sorted(c['C'],key=lambda c:-c['v'])
            def say(c):
                f=lambda n,h:f"{n}'s {h[0]} hook at {h[1]}"
                if c['who']=='AB': return f"{f(nm(p),c['hook'][0])} on {f(nm(q),c['hook'][1])}"
                return f"{f(nm(p),c['hook'])} on {nm(q)} at {c['inB']}" if c['who']=='A' else f"{f(nm(q),c['hook'])} on {nm(p)} at {c['inA']}"
            key=lambda c:(f"{nm(p)}'s {c['hook'][0][0]} hooks on {nm(q)}'s {c['hook'][1][0]} hooks" if c['who']=='AB' else f"{nm(p)}'s {c['hook'][0]} hooks on {nm(q)}" if c['who']=='A' else f"{nm(q)}'s {c['hook'][0]} hooks on {nm(p)}")
            rows.append((rk,-c['m'],f"{word(R@np.array([0,-1,0]))}",f"{word(R@np.array([0,0,1]))}",z['t'],' ; '.join(f"{c_['v']} mm3 {say(c_)}" for c_ in g),key(g[0]) if g else 'solid only',z['ways']))
        rows.sort(key=lambda r:(r[0],r[1])); f=f"{RES}/poses_{s}_{x}_{y}.txt"
        with open(f,'w') as o:
            o.write(f"# {s}: {nm(q)} on {nm(p)}, model {HASH}: {len(rows)} wrong poses hold; right pose {'found, '+str(right)+' mm3' if right else 'NOT FOUND, so this run proves nothing' if joint else 'none for this pair'}\nrank\tmm3\t{nm(q)}'s front points\t{nm(q)}'s top points\tmoved from its right place (mm)\twhat grips what\tway in, against\n")
            for r in rows: o.write(f"{r[0]}\t{-r[1]:.1f}\t{r[2]}\t{r[3]}\t{r[4]}\t{r[5]}\t{r[7]}\n")
        print(f"{s}: {nm(q)} on {nm(p)}: {len(rows)} wrong poses hold (rank 1: {sum(r[0]==1 for r in rows)}, rank 2: {sum(r[0]==2 for r in rows)}, rank 3: {sum(r[0]==3 for r in rows)}); right pose {'found, '+str(right)+' mm3' if right else 'NOT FOUND, so this run proves nothing' if joint else 'none for this pair'}",flush=True)
        K={}
        for r in rows: K.setdefault(r[6],[]).append(r)
        for k,v in sorted(K.items(),key=lambda z:-len(z[1])): print(f"      {len(v)} by {k}: {min(-r[1] for r in v):.1f} to {max(-r[1] for r in v):.1f} mm3, rank 1/2/3: {'/'.join(str(sum(r[0]==i for r in v)) for i in(1,2,3))}",flush=True)
