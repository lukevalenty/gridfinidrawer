# Do the parts still go together when the printer is a little off?     check_errors.py [CASE ...]      cases as in check_together.py; no name: a few of them
# Every 0.2 mm layer's outline comes out up to 0.05 fatter or 0.025 thinner than drawn, flat upper faces 0.1 too high, inner corners round (0.2): as fit boards showed it on two printers, and a little more.
# Then each part looks for its place (at most 0.3 mm away): what overlap is left there? The tongues of the clicks and the nubs have to be free there, and the lock frame has to fit both where it waits and where it works.
# (Small on purpose: arcs with many points in every slice once filled a computer's memory. Slices are simplified, a circle has 8 points, ten layers are added up at a time.)
import sys
from check_together import *
# up: which way a part grows on its bed
UP={'cabinet_bottom':(0,0,-1),'cabinet_top':(0,0,1),'cabinet_side_left':(1,0,0),'cabinet_side_right':(-1,0,0),'cabinet_back':(0,1,0),'lock_frame':(0,-1,0),'drawer_floor':(0,0,1),'drawer_side_left':(-1,0,0),'drawer_side_right':(1,0,0),'drawer_back':(0,1,0),'drawer_face':(0,-1,0),'front_clip_left':(0,0,1),'front_clip_right':(0,0,1)}
def asmade(m,q,f,high,rnd):
    u=np.array(UP[q],float); a=np.array((0,1,0) if abs(u[1])<.5 else (1,0,0),float); T=np.array([np.cross(a,u),a,u]); g=m.transform(np.hstack([T,np.zeros((3,1))]).tolist()); b=g.bounding_box(); J=m3.JoinType; Z=[float(z) for z in np.arange(b[2],b[5]-1e-3,.2)]
    def cut(z):
        c=g.slice(z+.1).simplify(.004)
        if rnd: c=c.offset(f+rnd,J.Miter,2.).simplify(.004).offset(-rnd,J.Round,2.,8).simplify(.004)
        elif f: c=c.offset(f,J.Miter,2.)
        if c.num_vert()>30000: raise RuntimeError('a slice with too many points')
        return c
    r=m3.Manifold(); o=[]; c=cut(Z[0])
    for i,z in enumerate(Z):
        if not c.is_empty(): o.append(m3.Manifold.extrude(c,.21).translate((0,0,z)))          # (an empty layer in the sum takes all memory there is)
        n=cut(Z[i+1]) if i+1<len(Z) else m3.CrossSection()
        if high:          # faces wider than 0.6: the steps of a slope don't pile up
            e=(c-n).offset(-.3,J.Miter,2.).simplify(.01).offset(.3,J.Miter,2.).simplify(.01)
            if not e.is_empty(): o.append(m3.Manifold.extrude(e,high+.1).translate((0,0,z+.1)))
        c=n
        if len(o)>=10: r=m3.Manifold.batch_boolean([r]+o,m3.OpType.Add); r.num_tri(); o=[]
    if o: r=m3.Manifold.batch_boolean([r]+o,m3.OpType.Add)
    return r.transform(np.hstack([T.T,np.zeros((3,1))]).tolist())
def seat(a,X,mx=.3):
    p=np.zeros(3); V=lambda q:v(a.translate(tuple(q)),X); best=V(p); st=.1
    while st>.012 and best>.002:
        im=False
        for d in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)):
            q=p+st*np.array(d)
            if np.abs(q).max()<=mx+1e-9 and (o:=V(q))<best-1e-3: p,best,im=q,o,True
        if not im: st/=2
    for _ in range(3):          # no further than it has to
        for i in range(3):
            for k in range(6):
                q=p.copy(); q[i]*=.5 if k<5 else 0
                if abs(p[i])>.004 and V(q)<best+.1: p=q
                else: break
    return a.translate(tuple(p)),V(p)
CASES=['2x2','3x3','4x4','4 units, cover','5 units','bottom + 3','bottom + 9, cover','lock','lock, 3x2','safe edges','snug, 2x2','snug, 4x4, safe edges','snug, lock, 3x2, safe edges','snug, number 2','snug, number 4','snug, number 5','snug, lock, 4x4, safe edges']
def err(c,f,high,rnd,most=.6):
    D=C[c]; N=nums(D); bad=[]; t=f'{c}, outlines {f:+.3f}, faces {high} high, corners {rnd} round: '
    P={q:asmade(part(D,q),q,f,high,rnd) for q in('cabinet_bottom','cabinet_side_left','cabinet_side_right','cabinet_back','cabinet_top')}; B,L,R,Q,T=P.values()
    def put(n,a,X):
        q,o=seat(a,X)
        if o>most: bad.append(f'{n} does not go home ({o:.1f} mm3 in the way)')
        return q
    L=put('side',L,B); R=put('right side',R,B)
    if N[7][0]: F0=asmade(part(D,'lock_frame'),'lock_frame',f,high,rnd); F=put('waiting lock frame',F0.translate((0,0,-N[0][3])),B+L+R)
    T=put('top',T,B+L+R+(F if N[7][0] else m3.Manifold())); Q=put('back',Q,B+L+R+T)
    if N[7][0]: put('lock frame',F0,B+L+R+T)
    k=[i for i,t_ in enumerate(N[6]) if t_==2][:1]          # (a drawer of five parts)
    if k:
        k=k[0]; F,W,W2,K_,A=[asmade(part(D,q,k),q,f,high,rnd) for q in('drawer_floor','drawer_side_left','drawer_side_right','drawer_back','drawer_face')]
        W=put('left',W,F); W2=put('right',W2,F); K_=put('drawer back',K_,F+W+W2); A=put('front',A,F+W+W2+K_); q=part(D,'front_clip_left',k)
        if not q.is_empty(): put('front clip',asmade(q,'front_clip_left',f,high,rnd),F+W+W2+K_+A)
    return not bad,t+('goes together' if not bad else '; '.join(bad))
PLANT=os.environ.get('PLANT')          # check_all.sh -t: a printer that is far too fat has to be found
# How far may a printer be off, for each value of joint_fit? This is what the page tells people who have not printed the fit board.
RANGE={0:.05,-.05:.075,-.1:.1}; THIN=-.15
def ranges(j):
    c=f'3x3, joint_fit {j}'; C[c]=C['3x3']+[f'joint_fit={j}']; good=[f for f in(THIN,.05,.075,.1,.125,.15) if err(c,f,.1 if f>0 else .05,.2 if f>0 else 0)[0]]; top=max([f for f in good if f>0 and all(g in good for g in(.05,.075,.1,.125,.15) if g<=f)],default=0)
    return THIN in good and top>=RANGE[j]-1e-9,f'joint_fit {j}: goes together on printers whose outlines come out {-THIN} too thin to {top} mm too fat, on every face'
if __name__=='__main__':
    O=Out('check_errors'+('_planted' if PLANT else ''))
    if PLANT: O(*err('2x2',.15,.1,.2)); O.end(); sys.exit()
    if not sys.argv[1:]:
        for j in RANGE: O(*ranges(j))
    for c in sys.argv[1:] or CASES:
        o=-sum(float(x.split('=')[1]) for x in C[c] if x.startswith('joint_fit'))          # (drawn for a printer that prints so much fatter)
        for e in((-.025,.05,0),(0,.1,.2),(.0125 if any('joint_hold' in x for x in C[c]) else .05,.1,.2)): O(*err(c,o+e[0],*e[1:]))          # (snug is only for a printer whose number is known: 0.0125 is what is left then)
    O.end()
