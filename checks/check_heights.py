# 5b. Drawers of every height: can a side catch on the face or the back of any other drawer, shifted or upside down?   check_heights.py [face|back ...]
# (Side on back: it reports many places that the full search does not confirm, because it looks at three planes only.)
# A quick search in sections (three planes across the thickness), so that all heights can be tried against all others: 4 to 20 units, open and
# covered. PLANT=1: the right place counts as a wrong pose; it must be found at every height. The full search (check_wrong.py) covers the other turns, on fewer heights. FAT=0.15 or -0.15: every outline that much fatter or thinner.
from check_common import *
from check_orders import K
FAT=float(os.environ.get('FAT','0')); PASS=float(os.environ.get('PASS','1')); HOLD=.8; ST=float(os.environ.get('STEP','.1')); PLANT=os.environ.get('PLANT'); WITH=int(os.environ.get('WITH','0'))      # WITH=4: only pairs with a 4-unit part; COVER=0: open drawers only
FLIPS=[int(x) for x in os.environ.get('FLIPS','0,1,2,3').split(',')]      # to look for keys: only some turns, a softer PASS
B0=['grid_width=2','grid_depth=2','num_drawers=3']
HT=[x for x in os.environ.get('HEIGHTS','4,5,6 7,8,9 10,12,16').split()]
def st(h,c): return tuple(B0+[f'drawer_bin_units=[{h}]','bin_units=6']+(['covered_drawers=true'] if c else []))
DX=tuple(float(x) for x in os.environ.get('DX','0,.4,-.3').split(','))                                       # the side also held that much further in or out (across its thickness)
WP=((.9,1.5),(2.3,1.3),(3.7,1.5))                    # section planes: depth in the side from its inner face, thickness it stands for
def cs(m,x,lo,hi):        # section at that depth as (z, y)
    s=m.rotate((0,-90,0)).slice(-x); s=s.scale((-1,1)); return s^m3.CrossSection.square((500,hi-lo)).translate((-100,lo))
def off(s): return s if not FAT else s.offset(FAT,m3.JoinType.Miter)
def sect(a):              # one height: sections of the side (fixed, hooks at every bend) and of the other part, near their joint
    s,e,q=a; gd=grid_depth(s); L0=float(bb(piece(s,'rest','drawer_side_left',e))[1][1]); y0,y1=(-9,7) if q=='drawer_face' else (L0-12,L0+2); z0_,z1_=(-9,7) if q!='drawer_face' else (L0-12,L0+2)
    R=piece(s,'rest','drawer_side_left',e); F=piece(s,'rest',q,e); h=[pinched(s,'drawer_side_left',k,e).decompose() for k in K]
    def hk(y0,y1):
        H=[]
        for g in h[0]:
            c=ctr(g)
            if y0-3<c[1]<y1+5: H.append([min(L,key=lambda x:np.linalg.norm(ctr(x)-c)) for L in h])
        return H
    H,H2=hk(y0,y1),hk(z0_,z1_); M=lambda c:c.scale((1,-1)).translate((0,gd))          # end for end: the side's other edge, laid at the same seam
    P=lambda c:[np.asarray(p,float).tolist() for p in c.to_polygons()]
    return dict(side=[P(off(cs(R,x,y0,y1))) for x,_ in WP],other=[[P(off(cs(F,x-dx,y0-3,y1+3))) for x,_ in WP] for dx in DX],hooks=[[[P(cs(g,x,y0-9,y1+9)) for x,_ in WP] for g in L] for L in H],
        side2=[P(off(M(cs(R,x,z0_,z1_)))) for x,_ in WP],hooks2=[[[P(M(cs(g,x,z0_-9,z1_+9))) for x,_ in WP] for g in L] for L in H2])
def CS(P): return m3.CrossSection([np.asarray(p,float) for p in P]) if P else m3.CrossSection()
def prep(d): return dict(side=[CS(p) for p in d['side']],other=[[CS(p) for p in o] for o in d['other']],hooks=[[[CS(p) for p in g] for g in h] for h in d['hooks']],side2=[CS(p) for p in d['side2']],hooks2=[[[CS(p) for p in g] for g in h] for h in d['hooks2']])
def grid_depth(s): return 42.*int([x for x in s if x.startswith('grid_depth=')][0].split('=')[1])
def ar(A,B,t): return sum((a.translate(t)^b).area()*w for a,b,(_,w) in zip(A,B,WP) if not a.is_empty() and not b.is_empty())
def held(h,O,t,out):       # see check_wrong.py: held
    b=[np.concatenate([np.asarray(p) for c in g for p in c.to_polygons()]).mean(0)[0] for g in(h[0],h[-1])]; e=.25*np.sign(b[1]-b[0]); m=0.
    for d in np.arange(0,3.7,.2):
        for g in h:
            if ar(g,O,(t[0],t[1]+out*d))<.3: break
        else: return 9.9
        m=max(m,ar(g,O,(t[0]+e,t[1]+out*(d+.6))))
        if m>HOLD: break
    return m
def duel(a):              # a side against another's face or back, every shift
    da,db,same,sgn=a; A,B=prep(da),prep(db); o=[]
    z=lambda l:np.concatenate([np.asarray(p)[:,0] for c in l for p in c.to_polygons()])
    for fl in FLIPS:    # 1: upside down, 2: end for end, 3: both
        S0,H0=(A['side'],A['hooks']) if fl<2 else (A['side2'],A['hooks2'])
        S=[c.scale((-1,1)) for c in S0] if fl%2 else S0; H=[[[c.scale((-1,1)) for c in g] for g in h] for h in H0] if fl%2 else H0
        zs,zo=z(S),z(B['other'][0]); 
        for s in np.arange(zo.min()-zs.max(),zo.max()-zs.min(),ST):
            if same and not fl and abs(s)<1.0 and not PLANT: continue
            for O_,e in itertools.product(B['other'],(0.,.2) if fl<2 else (-.2,0.,.2,.4,.6,.8,1.,1.2)):
                t=(float(s),-sgn*e); v=ar(S,O_,t)
                if v>PASS: continue
                n=[]; bad=0.
                for h in H:
                    b=min((ar(g,O_,t),i) for i,g in enumerate(h)); bad+=b[0]
                    if bad>.3: break
                    r=ar(h[0],O_,t); c=max(ar(h[0],O_,(t[0],t[1]-sgn*k)) for k in(.5,.9,1.5,2,3,4))-r
                    if c>HOLD: c=min(c,held(h,O_,t,-sgn))
                    if c>HOLD: n.append(round(c,1))
                if bad<=.3 and n: o.append((fl,round(float(s),1),e,n,round(v,2)))
    G=[]                  # neighbouring shifts are one pose
    for x in sorted(o,key=lambda x:(x[0],x[1])):
        if G and G[-1][-1][0]==x[0] and x[1]-G[-1][-1][1]<=.35: G[-1].append(x)
        else: G.append([x])
    return [(g[0][0],g[0][1],g[-1][1],max((x[3] for x in g),key=lambda n:(len(n),sum(n))),min(x[4] for x in g)) for g in G]
if __name__=='__main__':
    O=Out('check_heights'+('_planted' if PLANT else '')+('_thin' if FAT else ''))
    for q in ['drawer_'+x for x in (sys.argv[1:] or ['face','back'])]:
        for c in [x for x in (False,True) if os.environ.get('COVER','01').find(str(int(x)))>=0]:
            J=[(st(h,c),e,q) for h in HT for e in drawers(st(h,c))]; U=[int(u) for h in HT for u in h.split(',')]
            # (drawers() gives one number per different height, in the order of the list)
            D=dict(zip(U,work('check_heights','sect',J,4))); W=[(a,b) for a in U for b in U if (not PLANT or a==b) and (not WITH or WITH in (a,b))]
            with pool(4) as p: R=list(p.map(duel,[(D[a],D[b],a==b,-1 if q=='drawer_face' else 1) for a,b in W]))
            if PLANT:         # does the search find a side in its right place?
                U_=[a for (a,b),r in zip(W,R) if a==b]; g=[a for (a,b),r in zip(W,R) if a==b and any(f==0 and s0<=.05 and s1>=-.05 for f,s0,s1,h,v in r)]; O(g==U_,f"{'covered' if c else 'open'}, {q[7:]}: the search finds the right place of {len(g)} of {len(U_)} heights;"); continue
            n=sum(map(len,R)); O(n==0,f"{'covered' if c else 'open'} drawers, side on {q[7:]}, heights {min(U)} to {max(U)}: {n} WRONG POSES HOLD of a side shifted, upside down or end for end;")
            for (a,b),r in zip(W,R):
                for f,s0,s1,h,v in r: O.say(f"      side {a} on {q[7:]} {b}{['',', upside down',', end for end',', end for end and upside down'][f]}: moved {s0:.1f} to {s1:.1f}, {len(h)} hooks {h}, pushes past {v}")
    sys.exit(O.end()>0)
