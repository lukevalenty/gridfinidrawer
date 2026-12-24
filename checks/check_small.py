# The small parts: is there a wrong way to put them in?   check_small.py [SET ...]
# Sliders, label, fold-out handle, lock bar and portal, push-in feet: each laid into every place it could go to in all four turns (and the other hand's
# part too), moved up to 0.6 mm to its best fit, along its real way in. Prints how far a wrong one gets and what is left overlapping there.
# Spring levers are left out (they bend away). BAD = a wrong way goes all the way in. PLANT=1: the right way counts as wrong too, so every line must be BAD.
from check_common import *
import check_common as cc
PLANT=os.environ.get('PLANT'); FREE=2.; SOFT=50.          # (a push-in foot is soft: its stem is thicker than its hole on purpose, about 21 mm3; upside down about 100 are in the way)
def get(s,n,*e): return bld.man(bld.build(s,['none'],file=cc._scadfile('check_small'),model=SNAP,drawer=0,extra=[f'sm="{n}"',*e])['none'])
I=np.eye(3); TURNS={'the right way':I,'turned over end for end (about the width)':np.diag([1.,-1,-1]),'turned over (about the length)':np.diag([-1.,1,-1]),'turned half round (about the upright)':np.diag([-1.,-1,1])}
def rot90(k): c,s=[(1,0),(0,1),(-1,0),(0,-1)][k]; return np.array([[c,-s,0],[s,c,0],[0,0,1.]])
def lay(m,R,c):            # turned by R, its box's middle at c
    q=m.transform(tmat(R,(0,0,0))); l,u=bb(q); return q.translate(tuple((np.asarray(c)-(l+u)/2).tolist()))
def least(m,Q,axes,r=.6,st=(.3,.1)):          # least overlap for a small shift along the free axes
    o=np.zeros(3); f=lambda o:(m.translate(tuple(o.tolist()))^Q).volume(); b=f(o)
    for h in st:
        for _ in range(8):
            if b<1e-3: return b,o
            z=[(f(o+np.eye(3)[a]*g*h),tuple(o+np.eye(3)[a]*g*h)) for a in axes for g in(1,-1) if abs((o+np.eye(3)[a]*g*h)[a])<=r+1e-6]; m_=min(z)
            if m_[0]>=b-1e-4: break
            b,o=m_[0],np.array(m_[1])
    return b,o
def route(m,Q,d,far,step,axes):               # comes in along d from far away: where solid first stops it (mm still to go), and the overlap in place
    d=np.asarray(d,float)
    for k in np.arange(far,-1e-6,-step):
        v,_=least(m.translate(tuple((-d*k).tolist())),Q,axes)
        if v>FREE: return float(k),v
    return 0.,least(m,Q,axes)[0]
def job(a):
    s,kind=a; o=[]
    def add(part,where,how,right,k,v): o.append((part,where,how,right,round(k,1),round(v,1)))
    mid=lambda m:sum(bb(m))/2
    if kind.startswith('slider'):
        w=kind[7:]; P={h:get(s,f'slider_{h}','ts_hide=true') for h in('left','right')}; c=mid(P[w])
        for tn,d,far in((f'wall_{w}',(0,1,0),160),(f'side_{w}',(0,-1,0),160)):
            Q=get(s,tn)
            for h in P:
                for t,R in TURNS.items(): k,v=route(lay(P[h],R,c),Q,d,far,8,(0,2)); add(f'{h} slider',tn.replace('_',' '),t,h==w and R is I,k,v)
    if kind=='label':      # over its detent it bends (2.6 mm3 in the right way too): in = at most 4 mm3 all along; held = something keeps it from falling out to the front
        P,Q=get(s,'label'),get(s,'face'); f=lambda m,d:(m.translate(tuple(d))^Q).volume()
        for t,R in TURNS.items():
            m=lay(P,R,mid(P)); Z=[(min((f(m,(x,y,z)),y) for y in np.arange(-.4,.41,.1) for x in(-.2,0,.2)),z) for z in(12,8,6,5,4,3,2,1,.5,0)]; stop=next((z for (v,y),z in Z if v>4),0.); y=Z[-1][0][1]
            if not stop and f(m,(0,y-.5,0))<5 and f(m,(0,y-1,0))<5: stop=.1
            add('label','face, from above',t,R is I,stop,Z[-1][0][0])
    if kind=='handle':
        P,Q=get(s,'handle'),get(s,'face')
        for t,R in TURNS.items(): v,_=least(lay(P,R,mid(P)),Q,(0,1,2)); add('fold-out handle','face, folded flat',t,R is I,0. if v<=FREE else .1,v)
    if kind=='lock':
        B,U,T=get(s,'bar'),get(s,'portal'),get(s,'top'); W=get(s,'wl')+get(s,'wr')
        for t,R in TURNS.items():
            v,_=least(lay(B,R,mid(B)),T,(0,1,2)); add('lock bar','in the top panel',t,R is I,0. if v<=FREE else .1,v)
            k,v=route(lay(U,R,mid(U)),W,(0,0,-1),40,2,(0,1)); add('lock portal','in the walls, from above',t,R is I,k,v)
    if kind=='feet':
        n=int(numbers_feet(s)); Q=get(s,'bottom'); F=[get(s,'foot',f'ft_i={i}') for i in range(n)]
        if any(x in d for d in bld.defs(s) for x in('="L"','="bar"')):          # large feet: each belongs to its corner. In the way counts what is more than the right foot's own squeeze there
            for j in range(n):
                f0,_=least(F[j],Q,(0,1)); add('large foot',f'place {j+1}','its own foot',True,0.,f0)
                for i in range(n):
                    for r in range(4):
                        if i==j and r==0: continue
                        m=lay(F[i],rot90(r),mid(F[j])); v,_=least(m,Q,(0,1)); same=(m^F[j]).volume()/max(m.volume(),F[j].volume())
                        if same<.97: add('large foot',f'place {j+1}',f'foot {i+1} turned by {90*r}',False,0. if v-f0<15 else .1,v-f0)
        else:
            for i in range(n):         # (push-in feet are all alike and round: any foot in any place, turned any way, is right; only upside down is wrong)
                v,_=least(F[0].translate(tuple((mid(F[i])-mid(F[0])).tolist())),Q,(0,1)); add('a push-in foot',f'place {i+1}','the right way',True,0. if v<=SOFT else .1,v)
                v,_=least(lay(F[0],TURNS['turned over (about the length)'],mid(F[i])),Q,(0,1)); add('a push-in foot',f'place {i+1}','upside down',False,0. if v<=SOFT else .1,v)
    return s,kind,o
def numbers_feet(s):
    f=f"{bld.N}/cache/nf_{hashlib.sha1((cc._scadfile('check_small')+HASH+'|'.join(bld.defs(s))).encode()).hexdigest()[:14]}.echo"
    if not os.path.exists(f): t=f.replace('.echo',f'.{os.getpid()}.echo'); bld.scad(sum([['-D',x] for x in bld.defs(s)],[])+['-D','sm="nfeet"'],t,cc._scadfile('check_small'),quiet=True); os.rename(t,f)
    return re.search(r'NF = (\d+)',open(f).read()).group(1)
if __name__=='__main__':
    O=Out('check_small'+('_planted' if PLANT else '')); J=[]
    for s in sys.argv[1:] or ['one44f']:
        D=' '.join(bld.defs(s)); J+=[(s,k) for k in('slider_left','slider_right','label')]
        if 'flip_pull' in D: J.append((s,'handle'))
        if 'drawer_lock="blade"' in D: J.append((s,'lock'))
        if 'feet=true' in D and 'feet_style="printed"' not in D: J.append((s,'feet'))
    for s,kind,o in work('check_small','job',J,3):
        for part,where,how,right,k,v in o:
            bad=k==0 and (not right or bool(PLANT)); miss=right and k>0
            O(not bad and not miss,f"{s}: {part} in {where}, {how}: "+(f'goes in ({v:.1f} mm3 left)' if k==0 else f'stops {k:g} mm short, {v:.0f} mm3 of solid in the way' if k>.1 else f'does not fit, {v:.0f} mm3 of solid in the way')+(' = as it should' if right and not miss else ' BUT IT IS THE RIGHT WAY' if miss else '')+';')
    sys.exit(O.end()>0)
