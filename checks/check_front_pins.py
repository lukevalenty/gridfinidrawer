# The drawers' fronts and their two pins (lib/front_pins.scad): do they go on and come off by hand, and what holds them?     check_front_pins.py [CASE ...]
#   on      the front straight on, from 9 mm away; alone it stands: what it can move up, down and aside. Each pin in from its end, step by step, its arm bent as far as it has to be and no further than there is room
#   home    nothing is bent or pressed. The front pulled, lifted, pushed aside: solid plastic is in the way. With ONE pin only it still does not come off
#   catch   the block that keeps a pin in, as a printer makes it in the bad case: every face THIN back, corners ROUND, the pin where its play lets it. So much of it still stands behind the edge: at least 0.5 mm.
#           No force is given on purpose: calculated ones were wrong by ten times (front clips, lock cover)
#   wrong   a pin upside down, in the other end (the small one may go there) or from a drawer of another height stands out of the front's end. The front of the highest or lowest drawer goes onto no other. Room for a fingernail from behind
#   pull    at the front's upper edge, and at one end only: solid plastic is in the way within 0.9 mm
# F=0.05, F=-0.1: every outline so much fatter or thinner. PLANT=1: a catch of 0.5 mm, has to be found (check_all.sh -t)
import sys,os
os.environ.setdefault('OMP_NUM_THREADS','2')
import check_errors as ER
from check_together import *
from shapely.geometry import Polygon,box as sbox
from shapely.ops import unary_union
THIN,ROUND=.1,.3; SE='safe_edges=true'; PLANT=os.environ.get('PLANT'); B3='simple_drawer_build="body_front"'; U=lambda w,d,b,*r:G(w,d,3,5,SE,'drawer_bin_units=["%s","%s","%s"]'%(b,b,b),*r)
CP={'1x2, 4 units':G(1,2,2,4,SE),'2x2, 4 units':G(2,2,2,4,SE),'3x3':G(3,3,2,5,SE),'4x4':G(4,4,2,5,SE),'4x4 cover':G(4,4,2,5,SE,V),'5x3, 6 units':G(5,3,2,6,SE),'7x4, 6 units':G(7,4,2,6,SE),'8 wide':G(8,2,2,6,SE),'3x3, 12 units':G(3,3,2,12,SE),'4 units, thin bottom':G(4,2,2,4,SE,'grid_extra_thickness=3'),'4 units, thin bottom, cover':G(3,2,2,4,SE,V,'grid_extra_thickness=3'),
 'low edges, 4 units':G(4,2,2,4,SE,'low_drawers=true'),'low edges, thin bottom':G(3,2,2,5,SE,'low_drawers=true','grid_extra_thickness=3'),'flat bottom':G(4,2,2,5,SE,'drawer_bottom="flat"'),'dividers':G(3,2,2,5,SE,'drawer_bottom="dividers"'),'original handle':G(3,2,2,4,SE,'handle_style="original"'),'label':G(4,2,2,4,SE,'label_holder=true'),'lock':G(4,3,2,5,SE,K),'square edges':G(3,2,2,5,'safe_edges=false'),'narrower fronts':G(3,2,2,5,SE,'front_side_gap=0.5'),
 'all kinds in one':G(4,2,4,5,SE,'drawer_bin_units=[5,"slim","low 2","low 3"]'),
 'low 3 in three places':G(3,2,4,6,SE,'drawer_bin_units=["low 3","low 3",5,"low 3"]'),
 'body and front':G(4,2,2,5,SE,S,B3),'body and front, 1 wide':G(1,3,2,4,SE,S,B3),'body and front, cover':G(3,2,2,5,SE,S,V,B3),'body and front, dividers':G(3,2,2,5,SE,S,B3,'drawer_bottom="dividers"'),'body and front, thin':G(3,2,2,5,SE,S,B3,'grid_extra_thickness=3'),
 'slim 2x2':U(2,2,'slim'),'slim 4x4, cover':U(4,4,'slim',V),'slim 5x3':U(5,3,'slim'),'slim 8x2, lock':U(8,2,'slim',K),'markers 5x4':U(5,4,'markers'),'thin markers 3x4':U(3,4,'thin markers'),'low 2 2x2':U(2,2,'low 2'),'low 2 5x2, cover':U(5,2,'low 2',V),'low 3 4x4':U(4,4,'low 3'),'low 3 7x2':U(7,2,'low 3'),'low 2, flat':U(3,2,'low 2','drawer_bottoms=["flat","flat","flat"]'),'low 2, low edges':U(3,2,'low 2','low_drawers=true'),'low 3, low edges':U(4,2,'low 3','low_drawers=true')}
tr=lambda m,*p:m.translate(tuple(float(x) for x in p))
xz=lambda m,y:m.transform([[1,0,0,0],[0,0,1,0],[0,-1,0,0]]).slice(-y)
def sh(c):
    P=[np.array(p) for p in c.to_polygons()]; a=lambda p:np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]); o=unary_union([Polygon(p) for p in P if a(p)>0]); return o.difference(unary_union([Polygon(p) for p in P if a(p)<0]))
worn=lambda s,t=THIN,r=ROUND:s.buffer(-t,join_style=2).buffer(-r).buffer(r)
def updown(m):          # 1: the long prong lies below (the arm bends down); -1: above
    b=m.bounding_box(); x=b[0]+24 if (m^box((b[0]+20,-9,b[2]-1),(b[0]+21,9,b[5]+1))).volume()>.1 and (m^box((b[3]-3,-9,b[2]-1),(b[3]-2,9,b[5]+1))).volume()<(m^box((b[0]+1,-9,b[2]-1),(b[0]+2,9,b[5]+1))).volume() else b[3]-25
    q=(m^box((x,-9,b[2]-1),(x+1,9,b[5]+1))).bounding_box(); return 1 if (q[2]+q[5])/2<(b[2]+b[5])/2 else -1
def drawer(D,k,kind,f):
    bad=[]; info=[]; q3=('drawer_body',) if kind==3 else ('drawer_floor','drawer_side_left','drawer_side_right')+(('drawer_back',) if kind==2 else ()); PL=['pn_ch=0.5'] if PLANT else []
    R=[part(D,q,k) for q in q3]; A=part(D,'drawer_face',k); pq=('front_pin_left','front_pin_right'); P=[part(D+PL,q,k) for q in pq]; S_=[part(D+PL+['sd_no_spring=true'],q,k) for q in pq]; A0=A; worn0=(sh(xz(A,-3.)),[sh(xz(p,-3.)) for p in P])
    for q,m in zip(q3+('front',)+pq,R+[A]+P):
        if sum(x.volume()>.05 for x in m.decompose())!=1: bad.append(q+' in pieces')
    m_=.05
    if f:
        UP=dict(ER.UP,drawer_body=(0,0,1),front_pin_left=(0,1,0),front_pin_right=(0,1,0)); ER.UP.update(UP); R=[ER.asmade(m,q,f,0,0) for q,m in zip(q3,R)]; A=ER.asmade(A,'drawer_face',f,0,0); P,S_=[[ER.asmade(m,q,f,0,0) for q,m in zip(pq,L)] for L in(P,S_)]; m_=1.
    X=sum(R[1:],R[0]); say=lambda n,x,most=m_:x>most and bad.append(f'{n} {x:.2f}')
    Z_=(0.,) if not f else (0,.05,-.05,.1,.15); y0=0. if f<=0 else -f-.01
    say('front on',max(min(v(tr(A,0,y0-y,z),X) for z in Z_) for y in(9,7,5,3,1,.3,0)))
    z0=min(Z_,key=lambda z:v(tr(A,0,y0,z),X)); A=tr(A,0,y0,z0); al=[next((round(float(t),2) for t in np.arange(.05,1.5,.05) if v(tr(A,*(t*np.array(d))),X)>.1+(.5 if f else 0)),9) for d in((0,0,1),(0,0,-1),(1,0,0))]; info.append(f'alone it moves up {al[0]}, down {al[1]}, aside {al[2]}')
    if al[1]>(.35 if f>=0 else .5) or al[0]>.6 or al[2]>.5: bad.append('alone it does not stand')
    Y=X+A; H=[]
    for i,(p,s) in enumerate(zip(P,S_)):
        g=-1 if i==0 else 1; W0=s.bounding_box()[3]-s.bounding_box()[0]; YZ=[(y,z) for y in(0,.05,-.05,.1,-.1) for z in(0,.05,-.05,.1,-.1)]
        w=0
        for d in [*np.arange(W0+1,4,-3.),4,3,2,1,.5,.2,0]: w=max(w,min(v(tr(s,g*float(d),y,z),Y) for y,z in YZ[:1 if not f else None]))
        say(('left','right')[i]+' pin in',w)
        bl=max((p-s).decompose(),key=lambda m:m.volume() if abs(m.bounding_box()[0]-s.bounding_box()[0 if g<0 else 3])<40 else 0); up=updown(s)
        need=max(next((float(t) for t in np.arange(0,3,.05) if min(v(tr(bl,g*d,y,-up*t),Y) for y in((0,) if not f else (0,.05,.1,-.05)))<.02+(.05 if f else 0)),9) for d in(1.,2.5,4.,6.,9.,14.,20.)); hm=min(v(tr(p,0,y,z),Y) for y,z in YZ[:1 if not f else None]); say(('left','right')[i]+' pin home',hm)
        if i==0: info.append(f'arm bends {need:.2f}')
        if need>1.62: bad.append(f'the arm has to bend {need:.2f}')
        H.append(p)
    both=H[0]+H[1]; hold=lambda n,a,b,d,mn=.3: v(tr(a,*d),b)<mn and bad.append(n+': nothing holds it')
    # the front may take its pins along as far as their play: both ways round
    for n,d in(('front off',(0,-.7,0)),('front up',(0,0,.8)),('front down',(0,0,-.5)),('front to the left',(-.7,0,0)),('front to the right',(.7,0,0))): hold(n,A+both,X,d)
    # pulled at its upper edge; pulled at one end (a handle that one twists): front and pins turn as one body, 0.9 mm at that edge. Something solid is in the way
    fb=A.bounding_box(); Hf=fb[5]-fb[2]; rot=lambda m,c,ax,t: m.translate(tuple(-float(x) for x in c)).rotate(tuple(float(np.degrees(t)) if i==ax else 0. for i in range(3))).translate(tuple(float(x) for x in c))
    for n,c,ax,t in(('pulled at its upper edge',(0,0,fb[2]),0,.9/Hf),('pulled at its left end',(fb[3],0,0),2,.9/(fb[3]-fb[0])),('pulled at its right end',(fb[0],0,0),2,-.9/(fb[3]-fb[0]))):
        if v(rot(A+both,c,ax,t),X)<.3: bad.append(f'front {n}: nothing holds it')
    for i in(0,1): hold(f'front off, {("right","left")[i]} pin lost',A+H[i],X,(0,-.7,0)); hold(('left','right')[i]+' pin out',H[i],Y,((-1.2,1.2)[i],0,0)); hold(('left','right')[i]+' pin further in',H[i],Y,((1.2,-1.2)[i],0,0))
    if not f:
        # the catch: front and pin cut along the front, in the middle of the pin, worn. The pin 0.25 + THIN toward the arm's free side
        fr,pi=worn(worn0[0].intersection(sbox(-20,-5,30,25))),worn0[1][0]; b=pi.bounds; arm=worn(pi.intersection(sbox(4.4,b[1],11.5,b[3]))); e=0
        cz=[g_ for g_ in(arm.geoms if hasattr(arm,'geoms') else [arm])]; blk=min(cz,key=lambda g_:abs(g_.centroid.y-(b[1]+b[3])/2)); from shapely.affinity import translate as TR
        for out in np.arange(0,2.6,.05): e=max(e,min((d for d in np.arange(0,2.,.05) if TR(blk,-out,-up*(.1+d)).intersection(fr).area<.005),default=2.))
        info.append(f'catch: {e:.2f} mm stand behind the edge, {e*2.6:.1f} mm2')
        if e<.5: bad.append(f'the catch is too low: {e:.2f} mm left of it')
        # the same pin held wrong
        tall=S_[0].bounding_box()[1+3]>-1; c=S_[0]; bb_=c.bounding_box(); gw_=2*((S_[1].bounding_box()[0]+c.bounding_box()[3])/2); mid=[(bb_[q]+bb_[q+3])/2 for q in range(3)]; flip=lambda m,ax:m.translate(tuple(-x for x in mid)).rotate(tuple(180. if i==ax else 0. for i in range(3))).translate(tuple(mid))
        over=lambda m:m.translate((float(S_[1].bounding_box()[3]-m.bounding_box()[3]),0.,0.))          # into the right end
        out=lambda m,g:next((float(d) for d in np.arange(0,40,.5) if min(v(tr(m,g*float(d),y,0),Y) for y in(0,-1,-2,1,2))<.3),40.)
        W_=[('upside down',flip(c,0),-1),('upside down in the other end',over(flip(c,1)),1)]+([('in the other end',over(flip(c,2)),1)] if tall else [])
        for n,m,g in W_:
            st=out(m,g); info.append(f'{n} it sticks out {st:.0f}')
            if st<3: bad.append(f'the pin goes in {n}')
        if not tall: ov=P[0].transform([[1,0,0,0],[0,-1,0,bb_[1]+bb_[4]],[0,0,1,0]]); say('turned over its length',v(ov,Y)); say('the left one in the right end',v(over(flip(P[0],2)),Y))
        # a fingernail, 6 wide and 1.4 thick, from behind: there is a place for it where it has the pin beside it
        x0=bb_[0]+1.95; ok=[]
        for z in np.arange(bb_[2]+3,bb_[5]-3,.5):
            for x in((x0,bb_[0]+3.05) if tall else (x0,)):
                nail=box((x,-3.8 if not tall else -2.2,z-3),(x+1.4,0,z+3))
                if v(nail,Y+P[0])+v(box((x,0,z-3),(x+1.4,14,z+3)),X)<.02 and v(nail.translate((-.4,0,0)),P[0])>3: ok.append(float(z))
        if not ok: bad.append('no room for a fingernail')
        else: info.append(f'nail at {np.mean(ok)-bb_[2]:.0f} of {bb_[5]-bb_[2]:.0f} mm')
    return bad,info,A0,X
def one(c,f=0.):
    D=CP[c]; n=nums(D); bad=[]; info=[]; fr={}
    for k,(x,kind) in enumerate(zip(n[3],n[6])):
        if kind in(0,4) or (x,kind) in list(zip(n[3],n[6]))[:k]: continue
        b,i,A,X=drawer(D,k,kind,f); bad+=[f'{k}: {t}' for t in b]; info.append(f'{k}: '+', '.join(i)); fr[k]=(A,X,kind)
    if not f:
        # the pins of the other drawers: the same one fits, every other one does not go home
        PP={k:part(D+['sd_no_spring=true'],'front_pin_left',k) for k in fr}; lay=lambda m:(lambda b:m.translate((-b[0],0,-b[2])))(m.bounding_box())
        for a,b in itertools.combinations(fr,2):
            p,q=lay(PP[a]),lay(PP[b]); h=abs(p.bounding_box()[5]-q.bounding_box()[5])
            if h<3.5 and fr[a][2]==fr[b][2] and v(p-q,p)+v(q-p,q)>1.5 and v(p.mirror((0,0,1)).translate((0,0,p.bounding_box()[5]))-q,box((-9,-9,-9),(999,9,99)))>8: bad.append(f'the pins of drawers {a} and {b} are nearly the same, but not quite')
        for a,b in itertools.permutations(fr,2):
            p,q=PP[a],PP[b]; ba,bb=p.bounding_box(),q.bounding_box()
            if abs((ba[5]-ba[2])-(bb[5]-bb[2]))<.05 and abs(p.volume()-q.volume())<(1 if fr[a][2]!=1 else 99): continue
            # its long prong before the other's channel (or the whole pin upside down, when they have it on different sides), a little up and down
            cm=[(ba[i]+ba[i+3])/2 for i in range(3)]; zl=lambda m:(lambda q:(q[2]+q[5])/2)((m^box((m.bounding_box()[0]+27,-9,-50),(m.bounding_box()[3],9,200))).bounding_box()); H=[p,p.translate(tuple(-x for x in cm)).rotate((180.,0.,0.)).translate(tuple(cm))]; Y=fr[b][0]+fr[b][1]; st=40.
            for m in H:
                m=tr(m,0,0,zl(q)-zl(m)); st=min(st,next((float(d) for d in np.arange(0,40,.5) if min(v(tr(m,-float(d),y,z),Y) for y in(0,-1.4,1.4) for z in(0,.3,-.3))<.3),40.))
            info.append(f'pin of {a} in {b}: sticks out {st:.0f}')
            if st<3: bad.append(f'the pin of drawer {a} goes into drawer {b}')
        for a,b in itertools.permutations(fr,2):
            if fr[a][2]==fr[b][2]==1 and min(v(tr(fr[a][0],float(s),0,z),fr[b][1]) for s in np.arange(-3,3.1,.5) for z in(0,3,-3))<.5: bad.append(f'the front of drawer {a} goes onto drawer {b}')
    return not bad,f'{c} {f:+.2f}: {"; ".join(bad) or "goes on, holds, comes off"} | '+' | '.join(info)
if __name__=='__main__':
    O=Out('check_front_pins'); f=float(os.environ.get('F','0'))
    for c in sys.argv[1:] or (['4x4'] if PLANT else CP):
        try: O(*one(c,f))
        except RuntimeError as x: O(False,f'{c}: {x}')
    O.end()
