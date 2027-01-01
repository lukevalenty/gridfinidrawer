# Can a part go on in a wrong way, and stay on?     check_wrong.py [CASE ...]      cases as in check_together.py; no name: a few of them
# 1. Every part turned round, upside down or taken for its mirror twin, held in the place of the right one and moved about there (12 mm along, up to 7 mm across). Wrong is: it fits without overlap, and there
#    it can't be pulled straight off again.
# 1b. Parts of drawers of different heights, 4 to 12 units, on each other: a front never goes home on walls of another height. (Walls of another height do go on a bottom, and a back between them: they are
#    7 mm and more too low or too high, one sees it; and then no front fits.)
# 2. The drawer's front held on crooked, too high, too low, aside or turned: solid plastic has to meet solid plastic before anything touches one of its two springs.
import sys
from check_together import *
PLANT=os.environ.get('PLANT')          # check_all.sh -t: the right part, in its place, counts as a wrong one: it has to be found
CASES=['body and front','2x2','3x3','4x4','4 units','5 units, cover','8 units','lock','snug, 2x2','snug, lock, 4x4, safe edges']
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
    D=C[c]; N=nums(D); o=[]; P=[part(D,q) for q in CABINET]; B,L,R,Q,T=P; G=N[2]
    for n,m,t,X,off,al in(('CABINET LEFT upside down',spin(L,1),L,B,(0,0,1),1),('CABINET RIGHT on the left',spin(R,2),L,B,(0,0,1),1),('CABINET BACK upside down',spin(Q,1),Q,B+L+R+T,(0,1,0),0),('CABINET BACK inside out',spin(Q,2),Q,B+L+R+T,(0,1,0),0),('CABINET TOP turned round',spin(T,2),T,L+R,(0,0,1),1),('CABINET BOTTOM as the top',spin(B,1),T,L+R,(0,0,1),1)):
        ok,s=tries(n,m,t,X,off,al); o.append((ok,f'{c}: {s}'))
    # the back is what locks the top. Forgotten: the cabinet is open behind. Put on, but not pushed home: it stands out under the cabinet, nothing holds it there, and it must not seem to click on the way.
    # Put on while the top is not home: it stops too low, and stands out as well
    F0,T0=[part(D+['sd_no_spring=true'],q) for q in('cabinet_bottom','cabinet_top')]; nub=(B-F0)^box((-999,L.bounding_box()[1]+40,-999),(999,999,999)); at_=lambda z:Q.translate((0,0,-float(z)))
    s=[z for z in np.arange(.9,N[0][1]+.01,.3) if v(at_(z),nub)<.3]; o.append((not s,f'{c}: CABINET BACK on its way home: '+('its nubs are pressed all the way, no click before the end' if not s else f'SEEMS TO CLICK {s[0]:.1f} mm too low')))
    low=min(next((z for z in np.arange(N[0][1],-.01,-.2) if v(at_(z),T0.translate((0,-y,0)))>1),-1) for y in(.8,1.5,3,4.5,6)); o.append((low>4,f'{c}: CABINET BACK with a top that is 0.8 to 6 mm from home: '+(f'stops at least {low:.1f} mm too low, and stands out under the cabinet as far' if low>0 else 'GOES HOME')))
    if N[7][0]:          # the lock frame the wrong way: turned round, upside down or over its other side, let down from above. It has to stay so high that it stands out over the sides: then the top doesn't go on
        F=part(D,'lock_frame').translate((0,0,-N[0][3])); A=part(D+['sd_no_spring=true'],'cabinet_bottom')+L+R+Q; H=[40,30,20,15,12,10,8,6,5,4,3.4,2.8,2.2,1.8,1.4,1,.6,.2,0]
        def sink(m):          # how far over its waiting place it stops, at best
            low=99.
            for x in(0,-.3,.3,-.8,.8):
                for y in np.arange(-4.8,4.9,.3):
                    h=99.
                    for z in H:
                        if v(m.translate((float(x),float(y),z)),A)>.3: break
                        h=z
                    low=min(low,h)
            return low
        h=sink(F); o.append((h<.1,f'{c}: LOCK FRAME the right way: '+('goes down to its place' if h<.1 else f'stops {h:.1f} mm too high')))
        for n,m in(('LOCK FRAME turned round',spin(F,2)),('LOCK FRAME upside down',spin(F,1)),('LOCK FRAME over its front',spin(F,0))): h=sink(onto(m,F)); o.append((h>=1.4,f'{c}: {n}: '+('does not go in at all' if h>40 else f'stops {h:.1f} mm too high')))
    body='body' in c; k=[i for i,t in enumerate(N[6]) if t==(3 if body else 2)][:1]
    if k:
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
def heights(cover):
    H=[4,5,6,7,8,10,12]; o=[]; D=G(2,2,len(H),6,f'drawer_bin_units={json.dumps(H)}'.replace(' ',''),*([V] if cover else [])); N=nums(D); S=[]
    for k,u in enumerate(H): F,W,W2,A=[part(D,q,k) for q in('drawer_floor','drawer_side_left','drawer_side_right','drawer_face')]; S.append((F+W+W2,A,part(D+['sd_no_spring=true'],'drawer_face',k)))
    up_=N[1][2]
    for i,a in enumerate(H):
        for j,b in enumerate(H):
            for up in(False,True):
                if a==b and not up and not PLANT: continue
                         # the front of drawer b on the walls of drawer a; upside down too
                f,f0=S[j][1:]; f,f0=[onto(spin(m,1),m) if up else m for m in(f,f0)]; X=S[i][0]; free=lambda y,z:v(f0.translate((0,-float(y),float(z))),X)<.05
                fb=f.bounding_box(); wb=X.bounding_box(); half=(wb[5]-wb[2])/2          # (a front that covers less than half of the walls' ends, hanging under the drawer, is no mistake anybody makes)
                for z in (np.arange(-60,60.1,.5) if not PLANT else [0]):
                    if min(fb[5]+z,wb[5])-max(fb[2]+z,wb[2])<half: continue
                    q=f.translate((0,0,float(z)))
                    if v(q,X)<.05 and any(all(free(y,z+h) for y in(8,5,3,1.5,.02)) and all(free(.02,z+g) for g in np.arange(0,h,.5)) for h in((up_,0,up_-1.5,3) if not up else (0,-up_))) and min(v(q.translate(d),X) for d in((0,-.8,0),(0,0,.8),(0,-1.5,3)))>.3:          # neither off, nor up, nor up and off
                        o.append(f'front of {b} units'+(', upside down,' if up else '')+f' on walls of {a}, {z:+.1f} mm')
    return not o,('covered' if cover else 'open')+f' drawers of {H} units, every front on all other walls: '+(f'{len(o)} CLICK: '+'; '.join(o[:60]) if o else 'none goes home')
if __name__=='__main__':
    O=Out('check_wrong'+('_planted' if PLANT else ''))
    if not sys.argv[1:] or PLANT:
        for x in(False,True): O(*heights(x))
    for c in ([] if PLANT else sys.argv[1:] or CASES):
        for x in case_wrong(c): O(*x)
    O.end()
