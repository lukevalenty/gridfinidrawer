# Does every part stay where it was put when nobody holds it, however one tilts, turns or knocks what is built so far?     check_stays.py [CASE ...]      cases as in check_together.py; no name: a few of them
# After every step the parts are split into two groups in every possible way, and one group wanders against the other: from its place it goes every way that is free, in steps of 0.12 mm, straight, across and
# turned a little about all three axes, over every place it can reach (so "up a little, then inward, then out" is found as well). Springs count as solid where they rest. Held is a group that gets nowhere further
# than 1.5 mm. Once the back is on, the last part, no spring may be needed any more but for the back itself: every other group is held by solid plastic alone. What only a spring holds (it gets away without the springs) must be held with at least 5 times the weight the lighter group would have if it were solid: with
# the usual walls and filling that is about 10 times its weight, a knock of 10 g.
# With the lock spring the bar is held from the moment it is pushed to LOCK over the frame's lugs. Before that it only LIES in the top, which lies upside down on the table: no check here says otherwise.
# (A first version of these joints had loose bars in grooves of the sides: 1 mm up, a little inward, and they fell out. Pushed straight they had seemed to hold.)
import sys,heapq
from check_together import *
PLANT=os.environ.get('PLANT')          # check_all.sh -t: groove: such a loose bar in such a groove; click: the top without its tongues; nub: the bottom without its nubs; teeth: the back without the teeth that lock the top. All have to be found
CASES=['1x2','2 wide, one layer lowest','2x2','4x4','8x2','8x8','one slim drawer','feet L','carry handle','lock, spring','lock, 3x2','lock','lock with a click, 8x3','lock, one layer on top','thick printer','safe edges','snug, 2x2','snug, lock, 3x2, safe edges','firm, 2x2']
STEP,FAR,TURN,MOST=.12,1.5,.12,60000
HOLD=5.          # (the bottom's clicks also have to let go at a firm pull: lib/joints_solid.scad, sc_open)
def wander(A,X,most=MOST,STEP=STEP):          # how far A gets away from its place against X: (largest shift, where, how many places it tried)
    b=np.array(A.bounding_box()); c=(b[:3]+b[3:])/2; size=np.maximum(b[3:]-b[:3],1); r=max(size)/2; th=np.degrees(TURN/r); A=A.translate(tuple(-c)); k0=(0,)*6; seen={k0}; H=[(0.,k0)]; far=0.; at=k0; turned={}
    while H and len(seen)<most:
        _,k=heapq.heappop(H)
        for i in range(6):
            for s in(1,-1):
                q=list(k); q[i]+=s; q=tuple(q)
                if q in seen or i>2 and abs(q[i])>2: continue
                seen.add(q); a=q[3:]
                if a not in turned: turned[a]=A.rotate((a[0]*th,a[1]*th,a[2]*th)).translate(tuple(c)) if any(a) else A.translate(tuple(c))
                if v(turned[a].translate((q[0]*STEP,q[1]*STEP,q[2]*STEP)),X)>.03: continue
                d=max(abs(x) for x in q[:3])*STEP
                if d>far: far,at=d,q
                if far>FAR: return far,tuple(round(x*STEP,2) for x in at[:3]),len(seen)
                heapq.heappush(H,(-d,q))
    return (far if len(seen)<most else 99.),tuple(round(x*STEP,2) for x in at[:3]),len(seen)
def grams(m): return m.volume()*1.24e-3          # as if it were solid: about twice what it weighs
G_=9.81e-3; E_=3000.; MU=.3
def push(t,h,L,d): return 3*E_*(h*t**3/12)*d/L**3          # what a tongue presses, bent by d
over=lambda f:f*(1+MU)/(1-MU)          # along the way, over a slope of 45 degrees
steep=lambda f:f*(1/.7+MU)/(1-MU/.7)          # over the back's grooves, 55 degrees
def steps(c):
    D=C[c]; N=nums(D); P={q:part(D,q) for q in CABINET}; free=D+['sd_no_spring=true']; P0=dict(P); P0['cabinet_bottom'],P0['cabinet_top']=part(free,'cabinet_bottom'),part(free,'cabinet_top')
    if PLANT=='click': P['cabinet_top']=P0['cabinet_top']
    if PLANT=='nub': P['cabinet_bottom']=P0['cabinet_bottom']
    if PLANT=='teeth': zt=P['cabinet_top'].bounding_box()[2]; b=P['cabinet_back'].bounding_box(); P['cabinet_back']=P0['cabinet_back']=P['cabinet_back']-box((b[0]-1,b[1]-1,zt-.05),(b[3]+1,b[1]+7.6,zt+9))
    S=[('LEFT',['cabinet_bottom','cabinet_side_left']),('RIGHT',['cabinet_bottom','cabinet_side_left','cabinet_side_right'])]; fr=[]
    if N[7][0]: P['lock_frame']=P0['lock_frame']=part(D,'lock_frame').translate((0,0,-N[0][3])); fr=['lock_frame']; S.append(('LOCK FRAME',S[-1][1]+fr))
    S+=[('TOP',S[-1][1]+['cabinet_top']),('BACK',S[-1][1]+['cabinet_top','cabinet_back'])]; return D,N,P,P0,S
leans=lambda f,a,mu=MU:f*(np.tan(np.radians(a))+mu)/(1-mu*np.tan(np.radians(a)))          # over the click of a side in the bottom, a degrees steep
def holds(N):          # N: what each spring holds, over its slope: a side's click in the bottom, the back's nubs, the lock frame's
    q=N[10]; o={'click':leans(push(q[2],q[3],q[4],q[0]),q[-1]),'back':N[9][0][4]*steep(push(*N[9][0][:4]))}
    if len(N[9])>1: o['frame']=N[9][1][4]*over(push(*N[9][1][:4]))
    return o
LOCK={'LOCK BAR':[['bar'],['frame'],['bar','frame']],'LOCK COVER':[['cover'],['bar','frame','cover']]}
def lock(c,step,grp):          # the lock spring's bar, pushed to LOCK over the frame's lugs, before the cover is on; and with the cover (its strut as solid as it rests). 0.2 mm steps: there are many more places to go
    D=C[c]; N=nums(D); P={'bar':part(D,'lock_bar'),'frame':part(D,'lock_frame').translate((0,0,N[7][2])),**({'cover':part(D,'lock_cover')} if step=='LOCK COVER' else {})}; s=lambda l:m3.Manifold.batch_boolean(l,m3.OpType.Add)
    f,at,n=wander(s([P[q] for q in grp]),s([part(D,q) for q in CABINET]+[part(D,'lock_spring0')]+[m for q,m in P.items() if q not in grp]),STEP=.2); t=' + '.join('LOCK '+q.upper() for q in grp)
    return f<=FAR,f'{c}: after {step}: {t} '+(f'stays on the rest, moves {f:.2f} mm at most ({n} places)' if f<=FAR else f'gets away: {at}'+(' (still wandering)' if f==99 else ''))
def one(a):
    c,step,grp=a
    if step in LOCK: return lock(c,step,grp)
    D,N,P,P0,S=steps(c); X=dict(S)[step]; g=[X[i] for i in grp]; r=[q for q in X if q not in g]; s=lambda d,l:m3.Manifold.batch_boolean([d[q] for q in l],m3.OpType.Add); nm=lambda l:' + '.join(q.replace('cabinet_','').replace('side_','').replace('_',' ').upper() for q in l)
    bx=lambda l:m3.Manifold.batch_boolean([box(np.array(P[q].bounding_box()[:3])-3,np.array(P[q].bounding_box()[3:])+3) for q in l],m3.OpType.Add); near=lambda p:(s(p,g)^bx(r),s(p,r)^bx(g))          # (what is further away can't touch)
    A,B=near(P); f,at,n=wander(A,B)
    if f>FAR: return False,f'{c}: after {step}: {nm(g)} gets away from {nm(r)}: {at}'+(' (still wandering)' if f==99 else '')
    f0,at0,_=wander(*near(P0)); t=f'{c}: after {step}: {nm(g)} stays on {nm(r)}, moves {f:.2f} mm at most ({n} places)'; ok=True
    if f0>FAR:          # only a spring holds it
        w=min(sum(grams(P[q]) for q in l) for l in(g,r)); H=holds(N); alone=lambda q:g==[q] or r==[q]
        F=H['frame'] if alone('lock_frame') else H['back'] if alone('cabinet_back') else None
        if F is not None: ok=F>=5*w*G_; t+=f', by nubs with {F:.0f} N, {F/(w*G_):.0f} times the weight of the lighter group'
        elif step!='BACK' and wander(*near({**P,'cabinet_bottom':P0['cabinet_bottom']}))[0]>FAR: F=sum('side' in q for q in(r if 'cabinet_bottom' in g else g))*H['click']; ok=F>=HOLD*w*G_; t+=f', by the bottom\'s clicks with {F:.0f} N, {F/(w*G_):.1f} times the weight of the lighter group'
        elif step=='BACK': ok=False; t+=': but only a spring holds it, and once the back is on nothing but the back itself may hang on a spring'
        else: t+=', by a click (solid plastic in the way)'
    return ok,t
def loose_bar():          # the fault this check was made for: a bar in a groove that looks firm when it is pushed straight
    pr=lambda P,l:m3.Manifold.extrude(m3.CrossSection([P]),l).rotate((90,0,90))
    bar=pr([(0,0),(4,0),(4,3.6),(0,3.6)],60)+pr([(3.9,0),(4.9,0),(4.9,1.1),(3.9,2.1)],60); room=pr([(-3,-.15),(4.3,-.15),(4.3,6),(-3,6)],70).translate((-5,0,0))+pr([(4.2,-.15),(5.2,-.15),(5.2,1.4),(4.2,2.4)],70).translate((-5,0,0))
    wall=pr([(0.5,-6),(9,-6),(9,3.9),(0.5,3.9)],80).translate((-10,0,0))-room; f,at,n=wander(bar,wall); return f<=FAR,f'a loose bar in a groove: '+(f'gets away {at}' if f>FAR else 'stays')
if __name__=='__main__':
    O=Out('check_stays'+(f'_planted_{PLANT}' if PLANT else ''))
    if PLANT=='groove': O(*loose_bar()); O.end(); sys.exit()
    for c in sys.argv[1:] or (['2x2'] if PLANT else CASES):
        try: S=steps(c)[4]
        except RuntimeError as x: O(False,f'{c}: {x}'); continue
        J=[]
        for st,X in S:
            n=len(X)
            for k in range(1,2**(n-1)): J.append((c,st,[i+1 for i in range(n-1) if k>>i&1]))          # (the group without the bottom)
        if nums(C[c])[7][0]==2: S+=list(LOCK); J+=[(c,st,g) for st in LOCK for g in LOCK[st]]
        R=list(work('check_stays','one',J)); bad=[t for ok,t in R if not ok]
        for t in bad: O(False,t)
        soft=[t.split(' with ')[-1] for ok,t in R if ok and(', by nubs with ' in t or 'clicks with' in t)]; most=max([float(t.split('moves ')[1].split(' mm')[0]) for ok,t in R if ok],default=0)
        if not bad: O(True,f'{c}: {len(J)} ways to split what is built after {len(S)} steps, nothing gets away; it moves {most:.2f} mm at most'+(f'; weakest spring: {min(soft,key=lambda x:float(x.split(", ")[1].split()[0]))}' if soft else ''))
    sys.exit(O.end()>0)
