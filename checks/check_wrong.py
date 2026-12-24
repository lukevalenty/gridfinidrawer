# 5. Can a part hold in a wrong pose or place?   check_wrong.py [SET ...]     PLANT=1: the right poses count as wrong ones too; the search has to find all of them, so it must give BAD
# Every tooth of every part is laid behind every ledge of every other part (and the other way round), however the part has to be turned
# for that: turned over, back to front, left for right, on another edge, shifted along the edge, from another drawer. For each of these the
# whole engaged range is searched: along the ledge's height, 1.4 mm sideways, up to 4 mm deep. First on a 0.4 mm grid, which throws out only
# poses with solid clearly in solid; what is left is moved to its best fit and measured with the exact solids, hooks bent as they like.
# Holds = fixed solid overlaps by less than PASS mm3 (it can be pushed past), every hook has a way, and pulling back meets a tooth.
from check_common import *
from check_orders import K
PLANT=os.environ.get('PLANT'); NEAR=float(os.environ.get('NEAR','0')); TILT=float(os.environ.get('TILT','0')); FLAT=bool(NEAR or TILT)
# NEAR=2: any pose in which a tooth comes that near to a ledge (solid parts must stop the panel sooner).   TILT=10: the part is held at that slant and at half of
# it, leaning over the edge (about u) and with one end first (about w), both ways. Both leave out poses in which neither of the two panels lies in its own plane (a floor standing on its edge).
def slants():
    if not TILT: return [(None,0.)]
    return [(k,sg*d) for k in'uw' for d in(TILT/2,TILT) for sg in(1,-1)]
def turn(ax,deg): t=np.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
H=.4; PASS=1.; HOLD=.8; STEP=.5
def raster(m,lo,n):        # solid at the centres of a grid of H
    G=np.zeros((n[2],n[1],n[0]+1),np.int8); l,u=bb(m)
    for k in range(max(0,int((l[2]-lo[2])/H)),min(n[2],int((u[2]-lo[2])/H)+1)):
        for P in m.slice(float(lo[2]+(k+.5)*H)).to_polygons():
            P=np.asarray(P,float); a,b=P,np.roll(P,-1,0); ya,yb=(a[:,1]-lo[1])/H-.5,(b[:,1]-lo[1])/H-.5; r0=np.ceil(np.minimum(ya,yb)).astype(int); r1=np.ceil(np.maximum(ya,yb)).astype(int); c=r1-r0
            if not c.sum(): continue
            i=np.repeat(np.arange(len(P)),c); j=np.concatenate([np.arange(x,y) for x,y in zip(r0,r1) if y>x]); t=(j-ya[i])/(yb[i]-ya[i]); x=a[i,0]+t*(b[i,0]-a[i,0]); q=np.clip(np.ceil((x-lo[0])/H-.5).astype(int),0,n[0]); w=(j>=0)&(j<n[1]); np.add.at(G[k],(j[w],q[w]),1)
    return (np.cumsum(G,2)%2==1)[:,:,:-1].transpose(2,1,0)
_G={}
def solid(s,p,e):          # fixed solid, hooks at every bend, the core of each hook that is there at any bend, grid
    if (s,p,e) in _G: return _G[s,p,e]
    from check_orders import load
    R,HK=load(s,p,e); core=[]
    for h in HK:
        c=h[0]
        for g in h[1:]: c=c^g
        if c.volume()>.5: core.append(c)
    F=m3.Manifold.batch_boolean([R]+core,m3.OpType.Add); l,u=bb(F); lo=l-1.3; n=np.ceil((u-l+2.6)/H).astype(int); g=raster(F,lo,n); E=g.copy()
    for a in range(3): E&=np.roll(g,1,a)&np.roll(g,-1,a)
    rng=np.random.default_rng(1); I=np.argwhere(g); B=np.argwhere(g&~E); pt=lambda J:lo+(J+.5)*H; f=lambda J,k:pt(J[rng.choice(len(J),min(k,len(J)),False)]).astype(np.float32)
    def hp(c):
        l,u=bb(c); lo_=l-.41; n_=np.ceil((u-l+.82)/H).astype(int); J=np.argwhere(raster(c,lo_,n_)); return (lo_+(J+.5)*H).astype(np.float32)
    P=[[hp(c) for c in h] for h in HK]
    _G[s,p,e]=dict(HP=P,R=R,H=HK,F=F,lo=lo,n=n,E=E,pts=np.vstack([f(B,9000),f(I,5000)]),near=f(B,150000)); return _G[s,p,e]
def ledges(s,q,g,e):       # frames of the teeth that catch behind part q when everything is right
    o=[]; Q=solid(s,q,e)['R']
    for p in g:
        if p==q: continue
        for t in frames(s,p,e):
            c=t['w']*t['h']
            if vol(box(t['o']-.9*t['u']-.3*t['v']+c*.3,t['o']-.3*t['u']-.9*t['v']+c*.7),Q)>.02: o.append(t)
    return o
def stuck(A,R,o,B):        # a hook whose every bend is well inside the other part's solid (grid)
    for X,Y,f in((A,B,lambda P:P@R.T.astype(np.float32)+o.astype(np.float32)),(B,A,lambda P:(P-o.astype(np.float32))@R.astype(np.float32))):
        for h in X['HP']:
            m=99
            for P in h:
                J=np.floor((f(P)-Y['lo'])/H).astype(int); w=np.all((J>=0)&(J<Y['n']),1); m=min(m,int(Y['E'][tuple(J[w].T)].sum()))
                if m<10: break
            if m>=10: return True
    return False
def held(h,O,tr,back):     # one hook on its way out: from 0 to 3.6 mm along `back`, in steps of 0.2, it stands as little bent as it can. Held = 0.6 mm further it meets more than HOLD mm3 of solid,
    # although it is moved 0.25 mm aside: a slope it slides along lets it do that, a ledge does not (or no bend at all finds a way)
    b=ctr(h[-1])-ctr(h[0]); b=.25*b/(np.linalg.norm(b)+1e-9)
    if tr is not None: b=tr[:,:3]@b
    G=[g.transform(tr) if tr is not None else g for g in h]; at=lambda g,o:(g.translate(tuple(np.asarray(o,float).tolist()))^O).volume(); m=0.
    for d in np.arange(0,3.7,.2):
        for g in G:
            if at(g,back*d)<.3: break
        else: return 9.9
        m=max(m,at(g,back*(d+.6)+b))
        if m>HOLD: break
    return m
def caught(A,T,B,v):       # hooks that meet a ledge on the way back out, each on its own, in mm3
    o=[]; a=A['R'].transform(T); v=np.asarray(v,float)
    for X,Y,k,tr in((A,B['R'],-v,T),(B,a,v,None)):
        l,u=bb(Y)
        for h in X['H']:
            x,y=bb(h[0].transform(tr) if tr is not None else h[0])
            if np.any(x>u+6) or np.any(y<l-6): continue
            g=h[0].transform(tr) if tr is not None else h[0]; z=[(g.translate(tuple((k*d).tolist()))^Y).volume() for d in(0,.5,.9,1.5,2,3,4,5)]; c=max(z[1:])-z[0]      # at rest, unhindered: does it meet more solid on the way?
            if c>HOLD: c=min(c,held(h,Y,tr,k))
            if c>HOLD: o.append(round(c,1))
    return sorted(o,reverse=True)
def canon(x):              # the same pose seen from the other part, or in the mirror, counts once
    c=[]; mir=lambda p:p.replace('left','@').replace('right','left').replace('@','right'); M=np.diag([-1.,1,1]); W=x['W']
    R,t=np.array(x['R']),np.array(x['t'])
    for p,e,q,f,R_,t_ in((x['p'],x['e'],x['q'],x['f'],R,t),(x['q'],x['f'],x['p'],x['e'],R.T,-R.T@t)):
        c.append((p,e,q,f,R_,t_)); c0=np.array([W/2,0,0]); c.append((mir(p),e,mir(q),f,M@R_@M,M@(R_@(2*c0*[1,0,0])+t_)+2*c0))
    k=lambda z:(z[0],z[1],z[2],z[3],tuple((np.round(z[4]).astype(int)).ravel().tolist()),tuple((np.round(z[5]/3).astype(int)).tolist())); return min(map(k,c))
def fits(A,T,B,full=False):          # leftover overlap of A at pose T with B: fixed solid, then hooks with no way
    a=A['R'].transform(T); f=a^B['R']; v=f.volume()
    if v>3*PASS and not full: return v,9.
    la,ua=bb(a); lb,ub=bb(B['R']); h=0.
    for X,O,TT in((A['H'],B['R'],T),(B['H'],a,None)):
        l,u=(lb,ub) if TT is not None else (la,ua)
        for k in X:
            g=k[0].transform(TT) if TT is not None else k[0]; x,y=bb(g)
            if np.any(x>u+2) or np.any(y<l-2): continue
            m=9e9
            for i,g in enumerate(k):
                m=min(m,((g.transform(TT) if TT is not None else g)^O).volume())
                if m<1e-3: break
            h+=m
    return v,h
def one(a):                # part p (drawer e) against part q (drawer f): p's teeth behind q's ledges
    s,g,p,e,q,f=a; A,B=solid(s,p,e),solid(s,q,f); TT=frames(s,p,e); LL=ledges(s,q,g,f); same=e==f and not PLANT; C=[]; n=0; far=0
    pts=A['pts']; E,lo,N=B['E'],B['lo'],B['n']
    def hit(P,O):          # share of points in solid, for every offset
        o=np.zeros(len(O))
        for i in range(0,len(O),256):
            J=np.floor((P[None]+O[i:i+256,None]-lo)/H).astype(np.int32); w=np.all((J>=0)&(J<N),2); J[~w]=0; o[i:i+256]=(E[J[...,0],J[...,1],J[...,2]]&w).sum(1)
        return o
    seen={}
    for ti,(t,(sk,sd)) in enumerate([(t,z) for t in TT for z in slants()]):
        d2=np.linalg.norm(A['near']-(t['o']+t['w']*t['h']/2),axis=1); L0=A['near'][np.argsort(d2)[:6000:12]]
        for li,l in enumerate(LL):
            M=np.array([l['u'],l['v'],l['w']]).T; S=np.array([t['u'],t['v'],t['w']]).T; sg=round(float(np.linalg.det(M)*np.linalg.det(S))); R=np.round(M@np.diag([1,1,sg])@S.T)
            if FLAT and abs(R[AX[p],AX[p]])<.5 and abs(R[AX[q],AX[q]])<.5: continue          # neither panel lies in its own plane
            R0=R; R=R if sk is None else turn(l[sk],sd)@R; t0=l['o']-R@t['o']; h,h2=t['h'],l['h']
            key=(tuple(np.round(R,4).ravel()),tuple(l['u']),tuple(l['v']),round(h,1),round(h2,1)); n+=1
            if any(np.linalg.norm(t0-x)<.25 for x in seen.get(key,[])): continue          # the same pose by way of another hook
            seen.setdefault(key,[]).append(t0)
            W=np.arange(-(h-.6),h2-.6+.01,STEP) if sg>0 else np.arange(.6,h+h2-.6+.01,STEP); U=np.arange(-1.4,.41,STEP-.05); V=np.arange(-.2-NEAR,4.,STEP) if not NEAR else np.arange(-NEAR,.1,STEP)
            U=np.append(U,0.); V=np.append(V,[0.,.15]); W=np.append(W,[0.,h2-h] if sg>0 else [h,h2])          # and exactly in place: blocks with 0.1 mm to spare let nothing else through
            O=(t0+np.array([u*l['u']+v*l['v']+w*l['w'] for u in U for v in V for w in W])).astype(np.float32); Rf=R.astype(np.float32)
            O=O[hit(L0@Rf.T,O)==0]
            if not len(O): continue
            O=O[hit(pts[::20]@Rf.T,O)<=1]
            if not len(O): continue
            c=hit(pts@Rf.T,O); O=O[c<=12]; c=c[c<=12]
            if same and np.allclose(R0,np.eye(3)): w=np.linalg.norm(O-(np.eye(3)-R)@l['o'],axis=1)>(2.2 if sk is None else 4); O,c=O[w],c[w]          # the right pose
            if not len(O): continue
            far+=1; k=np.lexsort((np.linalg.norm(O-t0,axis=1),c))[:3]
            for i in k: C.append((R,O[i],l,t,int(c[i])))
    res=[]; done=[]; n2=0; way_out=[np.array(DIR[p],float),-np.array(DIR[q],float)]
    for R,o,l,t,c in sorted(C,key=lambda x:x[4]):
        if any(np.allclose(R,r) and np.linalg.norm(o-x)<.8 for r,x in done): continue
        done.append((R,o)); o=o.astype(float)
        if stuck(A,R,o,B): continue
        n2+=1; best=(A['R'].transform(tmat(R,o))^B['R']).volume()
        for st in(.4,.2,.1,.05):
            for _ in range(6):
                if best<1e-3: break
                z=[]
                for d in(l['u'],-l['u'],l['v'],-l['v'],l['w'],-l['w']):
                    x=o+d*st; r=(x-(l['o']-R@t['o'])); ru,rv=r@l['u'],r@l['v']
                    if -1.5<ru<.5 and -.3-NEAR<rv<(4.2 if not NEAR else .2): z.append(((A['R'].transform(tmat(R,x))^B['R']).volume(),tuple(x)))
                m=min(z)
                if m[0]>=best-1e-4: break
                best,o=m[0],np.array(m[1])
        if best>PASS: continue
        if same and np.allclose(R,np.eye(3)) and not TILT and (np.linalg.norm(o)<2.2 or any(0<o@d<8 and np.linalg.norm(o-(o@d)*d)<.6 for d in way_out)): continue          # the right pose, or half way into it
        T=tmat(R,o); v,h=fits(A,T,B)
        if v>PASS or h>.3: continue
        H_=caught(A,T,B,l['v'])
        if not H_ and not NEAR: continue
        if NEAR:             # does a hook really catch once the part is moved less than NEAR further, along the ledge's v or across it (solids in the way ignored)? 
            if np.allclose(R,np.eye(3)) and same and np.linalg.norm(o)<2.95: continue          # the right pose, not all the way in yet
            qn=NEAR-.05; H_=[]
            for a_ in(0,qn/2,qn*.7,qn*.86,qn):
                for b_ in(0,-qn/2,qn/2,-qn*.7,qn*.7,-qn*.86,qn*.86,-qn,qn):
                    if a_*a_+b_*b_>qn*qn*1.01: continue      # NEAR is the straight distance still to go
                    H_=H_ or caught(A,tmat(R,o+a_*l['v']+b_*l['w']),B,l['v'])
            if not H_: continue
        # a way in: straight along any axis for 14 mm, hooks bent as they like
        way=[]
        for x in(-l['v'],l['w'],-l['w'],l['u'],-l['u']):
            for d in(.3,.6,1.,1.5,2,2.7,3.5,4.5,6,8,11,14):
                a_,b_=fits(A,tmat(R,o+x*d),B)
                if a_>PASS or b_>.3: break
            else: way.append(x.tolist())
        res.append(dict(p=p,e=e,q=q,f=f,R=R.tolist(),t=o.tolist(),v=v,h=h,hooks=H_,v_=l['v'].tolist(),way=way,at=l['o'].tolist()))
    ref=sum([caught(A,tmat(np.eye(3),(0,0,0)),B,np.array(v)) for v in sorted({tuple(l['v']) for l in LL})],[]) if e==f else []          # a proper click of these two
    for x in res:
        x['ref']=ref; x['W']=numbers(s)['cab'][0]*2+numbers(s)['cab'][1]
        x['stop']=[]
        if x['way']:          # which of the other parts, if already there, keep it out
            T=tmat(x['R'],x['t']); x['stop']=[r for r in g if r not in(p,q) and sum(fits(A,T,solid(s,r,f)))>PASS]
    return dict(n=n,far=far,exact=n2,res=res)
if __name__=='__main__':
    def say(R):            # a rotation in words: where the part's x, y and z axes point
        f=lambda v:('-' if min(v)<0 else '+')+'xyz'[int(np.argmax(np.abs(v)))]; return ' '.join(f'{a}->{f(np.array(R)[:,i])}' for i,a in enumerate('xyz'))
    BB={}
    def boxof(s,p,e):
        if (s,p,e) not in BB: BB[s,p,e]=bb(piece(s,'rest',p,e))
        return BB[s,p,e]
    def off(s,x):          # how far the two parts are out of line, in mm: the nearest pair of ends along the edge, and the step across it
        l,u=boxof(s,x['q'],x['f']); c=np.array(list(itertools.product(*zip(*boxof(s,x['p'],x['e'])))))@np.array(x['R']).T+x['t']; a,b=c.min(0),c.max(0); v=int(np.argmax(np.abs(x['v_']))); z=[min(abs(a[i]-l[i]),abs(b[i]-u[i])) for i in range(3) if i!=v]
        return max(z)
    def twin(s,p,e,f): a,b=piece(s,'rest',p,e),piece(s,'rest',p,f); return (a-b).volume()+(b-a).volume()<1.
    O=Out('check_wrong'+(f'_tilt{TILT:g}' if TILT else '')+(f'_near{NEAR:g}' if NEAR else '')+('_planted' if PLANT else '')+('_thin' if os.environ.get('FAT') else '')); J=[]
    for s in sets(sys.argv[1:]):
        O_=os.environ.get('ONLY'); J+=[(s,CAB,p,0,q,0) for p,q in itertools.permutations(CAB,2) if O_!='drawer']; D=drawers(s) if O_!='cabinet' else []
        J+=[(s,DRW,p,e,q,f) for e in D for f in D for p,q in itertools.product(DRW,DRW) if (p!=q or e!=f) and p!='drawer_face']
        J=[j for j in J if not(j[2].endswith('right') and not j[4].endswith('left'))]
    Q_=os.environ.get('PARTS'); J=[j for j in J if not Q_ or (j[2] in Q_.split(',') and j[4] in Q_.split(','))]          # PARTS=drawer_back,...: only these against each other
    if PLANT:              # does the search find every proper joint? (BAD = yes, all of them)
        J=[j for j in J if j[3]==j[5]]; W=set(); F={}
        for j,r in zip(J,work('check_wrong','one',J,4)):
            k=(j[0],j[3])+tuple(sorted((j[2],j[4])))
            if ledges(j[0],j[4],(j[2],),j[5]): W.add(k)
            for x in r['res']:
                if np.allclose(x['R'],np.eye(3)) and np.linalg.norm(x['t'])<2.2: F[k]=max(F.get(k,(0,)),(len(x['hooks']),len(x['ref']),round(float(np.linalg.norm(x['t'])),1)))
        for k in sorted(W): O.say(f"    {k[0]}: {short(k[2])} with {short(k[3])}: "+('right pose found, %d of %d hooks caught, %.1f mm off'%F[k] if k in F else 'RIGHT POSE MISSED'))
        O(not W or not W<=set(F),f'the search finds {len(W&set(F))} of {len(W)} proper joints;'); sys.exit(O.end()>0)
    G={}
    for j,r in zip(J,work('check_wrong','one',J,4)): G.setdefault((j[0],'cabinet' if j[1]==CAB else 'drawer'),[]).append((j,r))
    for (s,g),L in G.items():
        X={}
        for x in [x for _,r in L for x in r['res']]:
            x.setdefault('stop',[])
            if x['e']!=x['f'] and np.allclose(x['R'],np.eye(3)) and np.linalg.norm(x['t'])<.3 and any(twin(s,x[k],x['e'],x['f']) for k in'pq'): continue      # (one part that serves both drawers)
            k=canon(x)
            if k not in X or (len(x['hooks']),x['hooks'][0])>(len(X[k]['hooks']),X[k]['hooks'][0]): X[k]=x
        bad=[x for x in X.values() if x['way']]; st=[x for x in X.values() if not x['way']]; free=[x for x in bad if not x['stop']]
        O(not X,f"{s}: {g}: {len(X)} WRONG POSES {'COME WITHIN %g mm OF CATCHING'%NEAR if NEAR else 'HOLD'} (each pair of parts alone, the hardest case: more parts only add stops): {sum(r['n'] for _,r in L)} tooth-behind-ledge pairs, {sum(r['far'] for _,r in L)} left after the grid, {sum(r['exact'] for _,r in L)} measured: {len(bad)} wrong poses hold, {len(free)} of them with every other part in place; {len(st)} more would, but no straight way leads there;")
        for x in X.values(): x['off']=off(s,x)
        near=[x for x in X.values() if x['off']<5]; O(not near,f'    of these, lined up to 5 mm at one end of the edge: {len(near)};')
        for x in sorted(X.values(),key=lambda x:x['off']): O.say('    '+('' if x['way'] else 'no straight way in, perhaps a tilted one; ')+f"    out of line by {x['off']:.0f} mm: {short(x['p'])}{'/%d'%x['e'] if x['e'] else ''} on {short(x['q'])}{'/%d'%x['f'] if x['f'] else ''}: {say(x['R'])}, moved {at(x['t'])}: {len(x['hooks'])} hooks caught ({' '.join('%.1f'%v for v in x['hooks'][:6])} mm3; rightly {len(x['ref'])}, {' '.join('%.1f'%v for v in x['ref'][:2])}), one at {at(x['at'])}, pushes past {x['v']+x['h']:.2f} mm3; kept out by {' or '.join(map(short,x['stop'])) or 'NOTHING'} if there")
    sys.exit(O.end()>0)
