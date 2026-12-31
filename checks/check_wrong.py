# Can a part go on in a wrong way, and stay on?     check_wrong.py [CASE ...]      cases as in check_together.py; no name: a few of them
# 1. Every part turned round, upside down or taken for its mirror twin, held in the place of the right one and moved about there (12 mm along, up to 7 mm across). Wrong is: it fits without overlap, and there
#    it can't be pulled straight off again.
# 2. The drawer's front held on crooked, too high, too low, aside or turned: solid plastic has to meet solid plastic before anything touches one of its two springs.
import sys
from check_together import *
CASES=['body and front','2x2','3x3','4x4','4 units','5 units, cover','8 units','lock']
def spin(m,ax):          # half a turn about an axis through the middle of its box
    b=m.bounding_box(); c=[(b[i]+b[i+3])/2 for i in range(3)]; return m.translate(tuple(-x for x in c)).rotate(tuple(180. if i==ax else 0. for i in range(3))).translate(tuple(c))
def onto(m,r):          # with its box's middle where the right one's is
    a,b=m.bounding_box(),r.bounding_box(); return m.translate(tuple((b[i]+b[i+3]-a[i]-a[i+3])/2 for i in range(3)))
def tries(n,m,right,X,off,along):          # off: the way it comes off; along: the axis of the edge
    o=onto(m,right); best=(1e9,None); held=[]; ac=[i for i in range(3) if i!=along]
    for s in np.arange(-12,12.1,1.5):
        for p in np.arange(-7,7.1,1.) if abs(off[ac[0]])>.5 else (0,.3,-.3):
            for q in np.arange(-7,7.1,1.) if abs(off[ac[1]])>.5 else (0,.3,-.3):
                d=np.zeros(3); d[along]=s; d[ac[0]]=p; d[ac[1]]=q; a=o.translate(tuple(d)); x=v(a,X)
                if x<best[0]: best=(x,d)
                if x<.05 and v(a.translate(tuple(.8*np.array(off))),X)>.4: held.append(d)
    return not held,f'{n}: '+(f'never holds (least overlap {best[0]:.1f} mm3)' if not held else f'HOLDS, moved by {held[0].round(1).tolist()}')
def case_wrong(c):
    D=C[c]; N=nums(D); o=[]; P=[part(D,q) for q in('cabinet_bottom','cabinet_side_left','cabinet_side_right','cabinet_back','cabinet_top','top_bar_left','top_bar_right')]; B,L,R,Q,T,l,r=P; G=N[2]
    for n,m,t,X,off,al in(('CABINET LEFT upside down',spin(L,1),L,B,(0,0,1),1),('CABINET RIGHT on the left',spin(R,2),L,B,(0,0,1),1),('CABINET BACK upside down',spin(Q,1),Q,B+L+R,(0,1,0),0),('CABINET BACK inside out',spin(Q,2),Q,B+L+R,(0,1,0),0),
                          ('CABINET TOP turned round',spin(T,2),T,L+R+Q,(0,0,1),1),('CABINET BOTTOM as the top',spin(B,1),T,L+R+Q,(0,0,1),1),('TOP BAR RIGHT on the left',spin(r,2),l,L+T,(0,1,0),1)):
        if n.startswith('TOP BAR'):          # it lies in the groove; does the top go down over it, waiting or home?
            x=min(v(onto(m,t).translate((0,y,0)),L+T) for y in np.arange(-3,9,.5)); o.append((x>.5,f'{c}: {n}: the top does not go down over it ({x:.1f} mm3)'))
        else: ok,s=tries(n,m,t,X,off,al); o.append((ok,f'{c}: {s}'))
    k=[i for i,u in enumerate(N[3]) if u>=4][:1]
    body=k and 'body' in c
    if body or k and v(part(D,'drawer_side_left',k[0]),part(D,'drawer_floor',k[0]))<50:
        k=k[0]; A=part(D,'drawer_face',k); X=part(D,'drawer_body',k) if body else None
        if not body: F,W,W2,K_=[part(D,q,k) for q in('drawer_floor','drawer_side_left','drawer_side_right','drawer_back')]; X=F+W+W2+K_
        for n,m,t,X,off,al in(('DRAWER LEFT upside down',spin(W,1),W,F,(-1,0,0),1),('DRAWER RIGHT on the left',spin(W2,2),W,F,(-1,0,0),1),('DRAWER BACK upside down',spin(K_,1),K_,F+W+W2,(0,0,1),0),('DRAWER BACK inside out',spin(K_,2),K_,F+W+W2,(0,0,1),0),('DRAWER FRONT upside down',spin(A,1),A,X,(0,-1,0),0)) if not body else (('DRAWER FRONT upside down',spin(A,1),A,X,(0,-1,0),0),):
            ok,s=tries(n,m,t,X,off,al); o.append((ok,f'{c}: {s}'))
        A0=part(D+['sd_no_spring=true'],'drawer_face',k); b=A.bounding_box(); mid=((b[0]+b[3])/2,0,(b[2]+b[5])/2); n=free=0; hit=None
        for r_ in(0,180):
            for t_ in(0,-4,4):
                H=[m.translate(tuple(-x for x in mid)).rotate((0,r_,0)).rotate((t_,0,0)).translate(mid) for m in(A0,A)]
                for x in(-1.5,0,1.5):
                    for z in np.arange(-8,9.1,1.):
                        for y in(6,4,3,2,1.2,.6):
                            n+=1; p=(x,-y,float(z))
                            if v(H[0].translate(p),X)>.02: continue
                            free+=1; h=v(H[1].translate(p),X)
                            if h>.02 and hit is None: hit=(r_,t_,*p,round(h,2))
        o.append((hit is None,f'{c}: DRAWER FRONT held wrong in {n} ways, {free} of them free: '+('no spring is touched' if hit is None else f'a spring is touched at {hit}')))
    return o
if __name__=='__main__':
    O=Out('check_wrong')
    for c in sys.argv[1:] or CASES:
        for x in case_wrong(c): O(*x)
    O.end()
