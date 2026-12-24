# Does a wrong pose really click, or do its hooks only rub? For every pose in the tables of poses.py: pulled off along each of the six straight ways, does any hook have to bend further than
# it already stands bent there? If one way needs no more bend, nothing holds the part but friction.   pose_grip.py FOLDER [SET ...]      ONLY=cabinet, FAT=... as for the tables; J=processes
# Bend is counted in the steps the hooks are kept in (0 = at rest, 5 = more than they ever need). As proof the right joint is graded too: it has to need more bend.
from check_any import *
AXV={'left':(-1,0,0),'right':(1,0,0),'front':(0,-1,0),'rear':(0,1,0),'bottom':(0,0,-1),'top':(0,0,1)}; STEP=[.1*i for i in range(1,21)]+[2.3,2.6,3,3.5,4,5,6.5,8,11,14]; FREE=.35
def turn(f,t): y=-np.array(AXV[f],float); z=np.array(AXV[t],float); return np.stack([np.cross(y,z),y,z],1)
def bends(X,t):                 # per hook: the least bend at which it is free (6: at none)
    o=[]; k_=lambda V: next((i for i,v in enumerate(V) if v<=FREE),6)
    for h in X.HA: o.append(k_([X.vol([g],X.b,t,FREE+.01) for g in h]) if any(np.all(h[0][1]-3<u+t) and np.all(h[0][2]+3>l+t) for _,l,u in X.b) else 0)
    for h in X.HB: o.append(k_([X.vol(X.a,[g],t,FREE+.01) for g in h]) if any(np.all(h[0][1]+t-3<u) and np.all(h[0][2]+t+3>l) for _,l,u in X.a) else 0)
    for h in X.HA:
        for k in X.HB: o.append(k_([X.vol([x],[y],t,FREE+.01) for x,y in zip(h,k)]) if np.all(h[0][1]<k[0][2]+t+1) and np.all(h[0][2]>k[0][1]+t-1) else 0)
    return np.array(o)
def grip(a):                    # -> steps of bend that the easiest way off needs on top (99: no way off at all)
    s,e,p,q,R,t=a; R=np.array(R); t=np.array(t); A,HA=part(s,p,e); B0,HB0=part(s,q,e); T=tmat(R,(0,0,0)); X=Two(A,HA,B0.transform(T),[[g.transform(T) for g in h] for h in HB0]); b0=bends(X,t); s0=max(PASS,X.solid(t)+.3); best=99
    for d in [g_*v for v in np.eye(3) for g_ in(1,-1)]:
        m=0
        for k in STEP:
            if X.solid(t+d*k,s0+.01)>s0: m=99; break
            m=max(m,int(np.maximum(bends(X,t+d*k)-b0,0).sum()))
            if m>=best: break
        best=min(best,m)
        if best==0: break
    return best,int(b0.max())
if __name__=='__main__':
    D=sys.argv[1]; want=sys.argv[2:]; tot={}
    for f in sorted(os.listdir(D)):
        m=re.match(r'poses_(\w+?)_([a-z]+)_([a-z]+)\.txt$',f)
        if not m or want and m[1] not in want: continue
        l=open(f'{D}/{f}').read().split('\n'); h=re.match(r'# (\w+): (\w+) on (\w+)',l[0]); s,q,p=h[1],h[2],h[3]; G=CAB if os.environ.get('ONLY')=='cabinet' else DRW; full=lambda n:[x for x in G if x.split('_')[-1]==n][0]; e=int(os.environ.get('E',0))
        rows=[x.split('\t') for x in l[2:] if x.strip()]; J=[(s,e,full(p),full(q),turn(r[2],r[3]).tolist(),json.loads(r[4])) for r in rows]; right='right pose found' in l[0]
        if right: J.append((s,e,full(p),full(q),np.eye(3).tolist(),[0,0,0]))
        g=list(work('pose_grip','grip',J,int(os.environ.get('J','4')))); gr=g.pop()[0] if right else None; n={1:0,2:0,3:0}
        with open(f'{D}/grip_{f[6:]}','w') as o:
            o.write(l[0]+'\nbend\trank\tmm3\tfront points\ttop points\tmoved\twhat grips what\n')
            for r,(b,b0) in sorted(zip(rows,g),key=lambda z:(-z[1][0],z[0][0],-float(z[0][1]))): n[int(r[0])]+=b>0; o.write('\t'.join([str(b)]+r[:6])+'\n')
        print(f"{s}: {q} on {p}: of {len(rows)} poses {sum(n.values())} need more bend to come off (rank 1: {n[1]}, 2: {n[2]}, 3: {n[3]}), {len(rows)-sum(n.values())} only rub"+(f"; the right joint needs {gr} steps" if right else ''),flush=True)
