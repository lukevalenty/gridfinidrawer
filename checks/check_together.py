# Do the parts go together the way the instructions say, and does the finished thing hold? On the real shapes, for many sizes and options.
#     check_together.py [CASE ...]      no name: all of them.    
# Cabinet: a side down into the bottom, forward; with the lock its frame down into the sides, where it waits; the top on the sides, too far
# forward, then to the rear; last the back, from behind, too far toward the bottom, then toward the top. With the lock the bar lies in the top before (all this upside down, the top on the table), and through the open front the frame goes into top and bar, the bar to LOCK, the cover on. Drawer: walls straight on, the back down between them, all forward,
# up; the front straight on, a pin into each end of it (more in check_front_pins.py). On the way nothing may touch by more than a trace (what springs bends on that way, so it is left out there; how far it has to give way is measured on its own). Closed: no overlap, every part in one piece.
# Then every part is pushed 0.6 mm each way it could come off: something solid has to be in the way.
import sys,os
os.environ.setdefault('OMP_NUM_THREADS','2')
from check_common import *
from check_common import _scadfile
_f=_scadfile('check_together')
G=lambda w,d,n,u,*r:[f'grid_width={w}',f'grid_depth={d}',f'num_drawers={n}',f'bin_units={u}',*r]
V='covered_drawers=true'; K='drawer_lock="blade"'; S='drawer_slides="simple"'; Y='carry_handle=true'; H='joint_hold="snug"'; E='safe_edges=true'
C={}
for w,d in((1,2),(2,2),(3,2),(1,3),(3,3),(4,4),(5,5),(2,7),(8,2),(8,8),(7,7),(6,4),(10,2),(2,10),(10,10)): C[f'{w}x{d}']=G(w,d,2,6)
for u in(4,5,7,8,10,12): C[f'{u} units']=G(3,3,2,u); C[f'{u} units, cover']=G(3,3,2,u,V)
for g in(3,4,6,7,9,10): C[f'bottom + {g}']=G(3,3,2,6,f'grid_extra_thickness={g}'); C[f'bottom + {g}, cover']=G(3,3,2,5,f'grid_extra_thickness={g}',V)
C.update({'slim and low':G(4,4,4,5,'drawer_bin_units=[5,"slim","low 2","low 3"]'),'slim and low, cover, lock':G(4,4,4,5,V,K,'drawer_bin_units=[5,"slim","low 2","low 3"]'),'slim and low, 2 wide':G(2,3,3,5,'drawer_bin_units=[5,"slim","low 2"]'),'lock':G(4,4,3,5,K),'lock, cover':G(4,4,3,5,K,V),'lock, spring':G(3,3,2,5,K,'lock_type="spring"'),'lock, 3x2':G(3,2,2,5,K,'foot_shape="L"'),'lock, 7x4':G(7,4,2,6,K),'lock, thick walls':G(4,3,2,5,K,'wall_thickness=9','lock_type="click"'),'lock, thick sides':G(5,3,2,5,K,'rail_thickness=8','lock_type="click"'),'lock with a click, 8x3':G(8,3,2,6,K,'lock_type="click"'),'lock with a click, 4x4':G(4,4,2,5,K,'lock_type="click"'),'lock, one drawer':G(3,2,1,4,K),'lock, slim on top':G(4,3,2,5,K,'drawer_bin_units=[5,"slim"]'),'lock, one layer on top':G(4,3,2,5,K,'drawer_bin_units=[5,"one layer"]','drawer_bottom="pencils"',V),'lock, one layer lowest':G(4,3,2,5,K,'drawer_bin_units=["one layer",5]','drawer_bottom="pencils"',V),'lock, one layer without sliders on top':G(3,3,2,5,K,'drawer_bin_units=[5,"one layer"]','drawer_slides_each=["sliders","simple"]','drawer_bottoms=["gridfinity","pencils"]',V),'lock with a click, one layer without sliders on top':G(4,3,2,5,K,'lock_type="click"','drawer_bin_units=[5,"one layer"]','drawer_slides_each=["sliders","simple"]','drawer_bottoms=["gridfinity","pencils"]',V),'pencil cabinet':G(5,5,7,4,K,V,Y,S,'drawer_bin_units=[5,"one layer","one layer","one layer","one layer","one layer","one layer"]','drawer_slides_each=["sliders"]','drawer_bottom="pencils"','drawer_bottoms=["gridfinity"]','one_layer_pull="folding"'),'one slim drawer':G(2,2,1,4,'drawer_bin_units=["slim"]'),'thick printer':G(3,3,2,5,'joint_fit=-0.1'),'lock, very thick printer':G(3,2,2,5,K,'foot_shape="L"','joint_fit=-0.15'),'stack any':G(4,3,2,5,'stack_any=true'),'lock, handle slot, 4 deep':G(4,4,2,5,K,'carry_handle_stack_slot=true','sbs_mid_keys=true','foot_shape="L"'),'lock, 5 wide, safe edges':G(5,3,2,5,K,'safe_edges=true'),'lock, 6 wide':G(6,2,2,4,K),'lock, thick printer':G(3,2,2,5,K,'foot_shape="L"','joint_fit=-0.1'),'carry handle':G(4,4,2,5,Y),'carry handle, lock, cover, safe edges':G(4,4,2,5,Y,K,V,'safe_edges=true'),'safe edges':G(3,3,2,6,'safe_edges=true'),
 'snug, 1x2':G(1,2,2,6,H),'snug, 2x2':G(2,2,2,6,H),'snug, 4x4, safe edges':G(4,4,2,6,H,E),'snug, 8x8':G(8,8,2,6,H),'snug, lock, 3x2, safe edges':G(3,2,2,5,K,H,E,'foot_shape="L"'),'snug, slim':G(2,2,1,4,H,'drawer_bin_units=["slim"]'),'snug, one layer lowest':G(3,3,2,5,V,H,'drawer_bin_units=["one layer",5]','drawer_bottom="pencils"','drawer_bottoms=["","gridfinity"]'),'snug, number 4':G(3,3,2,6,H,'joint_fit=0.025'),'snug, lock, 4x4, safe edges':G(4,4,2,5,K,H,E),'snug, 7x4, lock':G(7,4,2,6,K,H),'snug, number 2':G(3,3,2,6,H,'joint_fit=-0.0125'),'snug, number 5':G(3,3,2,6,H,'joint_fit=0.0375'),
 'top and bottom stick out 1.5':G(3,3,2,6,'panel_overhang=1.5'),'top and bottom stick out 6, lock, safe edges':G(4,3,2,5,K,E,'panel_overhang=6'),'top and bottom stick out 10':G(4,4,2,6,'panel_overhang=10'),'no feet':G(3,3,2,6,'feet=false'),'solid feet':G(3,3,2,6,'feet_style="solid"'),'feet to push in':G(3,3,2,6,'feet_style="push_in"'),'feet L':G(4,4,2,6,'foot_shape="L"'),'feet bar':G(2,3,1,6,'foot_shape="bar"'),'feet round':G(3,3,2,6,'foot_shape="round"'),
 'no side keys':G(3,3,2,6,'sbs_enable=false'),'all side keys':G(4,7,2,6,'sbs_mid_keys=true'),'closed panels':G(3,3,2,6,'lighten_panels=false'),'one drawer':G(2,2,1,4),'ten drawers':G(3,3,10,4),'mixed heights':G(3,3,4,6,'drawer_bin_units=[8,6,5,4]'),
 'simple on top':G(3,3,3,5,'drawer_slides_each=["sliders","sliders","simple"]'),'all simple':G(3,3,3,5,S),'flat bottoms':G(3,3,2,6,'drawer_bottom="flat"'),'lanes':G(3,3,2,6,'drawer_bottom="pencils"'),'dividers':G(3,3,2,6,'drawer_bottom="dividers"'),
 'cover, slim between':G(3,3,3,5,V,'drawer_bin_units=[5,"slim",6]'),'cover, one layer between':G(3,3,3,5,V,'drawer_bin_units=[5,"one layer",6]','drawer_bottom="pencils"','drawer_bottoms=["gridfinity","","gridfinity"]'),'cover, low between':G(3,3,3,5,V,'drawer_bin_units=[5,"low 3",6]'),
 'cover, simple between':G(3,3,3,5,V,'drawer_slides_each=["","simple",""]'),'cover, flat bottoms':G(3,3,2,5,V,'drawer_bottom="flat"'),'cover, dividers':G(3,3,2,5,V,'drawer_bottom="dividers"'), 'body and front':G(3,3,2,5,S,'simple_drawer_build="body_front"'),'body and front, 4 and 10 units':G(4,2,3,5,S,'simple_drawer_build="body_front"','drawer_bin_units=[4,10,4]'),'body and front, cover':G(3,3,2,5,S,V,'simple_drawer_build="body_front"'),'body and front over sliders':G(3,3,3,5,V,'drawer_slides_each=["","simple",""]','simple_drawer_build="body_front"'),'body and front, 1 wide':G(1,3,2,5,S,'simple_drawer_build="body_front"'),'body and front, dividers':G(3,3,2,5,S,'simple_drawer_build="body_front"','drawer_bottom="dividers"'),
 '2 wide, one layer lowest':G(2,3,2,5,V,'drawer_bin_units=["one layer",5]','drawer_bottom="pencils"','drawer_bottoms=["","gridfinity"]'),'one layer lowest':G(3,3,2,5,V,'drawer_bin_units=["one layer",5]','drawer_bottom="pencils"','drawer_bottoms=["","gridfinity"]'),
 'original handle':G(3,3,2,6,'handle_style="original"'),'no handle':G(3,3,2,6,'handle_style="none"'),'labels':G(3,3,2,6,'label_holder=true'),'slim top':G(3,3,2,5,'drawer_bin_units=[5,"slim"]'),'slim top, most room over the bins':G(3,3,2,5,'drawer_bin_units=[5,"slim"]','bin_headroom=20'),'slim and low, lock, much room over the bins':G(4,4,5,5,V,K,'drawer_bin_units=[4,"slim","low 2","low 3","slim"]','bin_headroom=10','drawer_face_clearance=6'),'one layer top':G(3,3,2,5,'drawer_bin_units=[5,"one layer"]','drawer_bottom="pencils"',V)})
Z_='top_land=12'          # (a top with land, as the block it is cut from: lib/land_top.scad)
C.update({'land top, 1x2':G(1,2,2,6,H,Z_),'land top, 4x4':G(4,4,3,6,H,Z_),'land top, 4x4, safe edges':G(4,4,3,6,H,E,Z_),'land top, lock, 4x4':G(4,4,3,6,K,H,Z_),'land top, lock, 3x2, safe edges':G(3,2,2,5,K,H,E,Z_),'land top, 7x7':G(7,7,2,6,H,Z_),'land top, cover':G(3,3,2,5,V,H,Z_),'land top, easy':G(3,3,2,6,Z_)})
def part(D,q,k=0):
    f=f"{bld.N}/cache/tg_{hashlib.sha1((_f+HASH+q+str(k)+'|'.join(D)).encode()).hexdigest()[:16]}.stl"
    if not os.path.exists(f):
        g=f.replace('.stl',f'.{os.getpid()}.stl'); e=bld.scad(sum([['-D',x] for x in D+['part="none"','assembly_marks=false','drawer_names=false',f'Q="{q}"',f'dk={k}']],[]),g,_f,quiet=True)
        if 'top level object is empty' in e: return m3.Manifold()
        if not os.path.exists(g): raise RuntimeError(next((l for l in e.split('\n') if 'ssert' in l or 'ERROR' in l),e[-300:])[:260])
        os.rename(g,f)
    return bld.man(f)
CABINET=('cabinet_bottom','cabinet_side_left','cabinet_side_right','cabinet_back','cabinet_top')
PLANT=os.environ.get('PLANT')          # check_all.sh -t: a fault is planted, and has to be found. gap: a wall 1 mm lower, its feet cut off; lump: a grain on a foot; spring: a tongue of the top missing; cover: a catch of the lock cover that doesn't spring
def nums(D):
    g=f"{bld.N}/cache/tg_{hashlib.sha1((_f+HASH+'|'.join(D)).encode()).hexdigest()[:16]}.echo"
    if not os.path.exists(g):
        e=bld.scad(sum([['-D',x] for x in D+['part="none"','Q="numbers"']],[]),g,_f,quiet=True)
        if not os.path.exists(g): raise RuntimeError(next((l for l in e.split('\n') if 'ssert' in l or 'ERROR' in l),e[-300:])[:260])
    t=open(g).read(); m=re.search(r'NUM = (\[.*\])',t)
    if not m or 'undef' in m.group(1): raise RuntimeError(next((l for l in t.split('\n') if 'ssert' in l or 'ERROR' in l),t[-300:])[:260])
    return json.loads(m.group(1))
v=lambda a,b:(a^b).volume()
from check_cover import bent          # a beam bent down at its end
def case(c):
    D=C[c]; bad=[]
    try: N=nums(D)
    except RuntimeError as x: return False,f'{c}: the model refuses: {x}'
    def say(n,x,most): 
        if x>most: bad.append(f'{n} {x:.2f}')
    fit=max([abs(float(x.split('=')[1])) for x in D if x.startswith('joint_fit')],default=0)          # (drawn for a printer that prints fat: so much more room)
    def hold(n,a,b,d):
        x=v(a.translate(tuple(q*(1+3.5*fit) for q in d)),b)
        if x<.3: bad.append(f'{n}: nothing holds it ({x:.2f})')
    P={q:part(D,q) for q in CABINET}; free=D+['sd_no_spring=true']; B0,T0=part(free,'cabinet_bottom'),part(free,'cabinet_top'); dB,dT=P['cabinet_bottom']-B0,P['cabinet_top']-T0
    if PLANT=='gap': b=P['cabinet_bottom'].bounding_box(); P['cabinet_side_left']=P['cabinet_side_left']-box((b[0]-1,b[1]-9,b[2]-9),(b[3]+1,b[4]-12,b[5]-.02))
    if PLANT=='lump': b=P['cabinet_side_left'].bounding_box(); P['cabinet_side_left']=P['cabinet_side_left']+box((b[0]+4,b[1]+22,b[5]-3),(b[0]+7,b[1]+25,b[5]+.8))
    if PLANT=='spring': P['cabinet_top']=T0; dT=m3.Manifold()
    n1=lambda n,q:say(n+' pieces',sum(x.volume()>.3 for x in q.decompose()),1)
    for q,m in P.items(): n1(q,m)
    B,L,R,Q,T=P.values(); u=N[3]; sf,bu,tf,wait=N[0]; X=L+R; tr=lambda m,*p:m.translate(tuple(float(x) for x in p)); Y=np.arange(0,tf+.01,.5)
    for a,b in itertools.combinations(P,2): say(f'closed: {a} in {b}',v(P[a],P[b]),.05)
    say('side down',max(v(tr(X,0,sf,z),B0) for z in(9,6,4,2,1,.1)),.05); say('side forward',max(v(tr(X,0,y,.02),B0) for y in Y),.05)
    say('top down',max(v(tr(T0,0,-tf,z),X+B) for z in(9,6,4,2,1,.3,.02)),.05); say('top to the rear',max(v(tr(T0,0,-y,.02),X+B) for y in Y),.05)
    A=X+B0+T; say('back on',max(v(tr(Q,0,y,-bu),A) for y in(8,5,2,.5,.1)),.05); say('back toward the top',max(v(tr(Q,0,.02,-z),A) for z in(*Y,.1,.3)),.05)
    for s in(.7,1.5,3,4.5,6):          # a top that is not home: the back must not go on
        if v(tr(T0,0,-s,0),Q)<3: bad.append(f'the back goes on although the top is {s} mm from home')
    # the click: how far the bumps lift the tongues on the way (no further than the bump is high), and nothing at the end
    def lifts(S,M,up): z=[(lambda o:o.bounding_box()) (S.translate((0,float(y),0))^M) if (S.translate((0,float(y),0))^M).volume()>1e-5 else None for y in up]; return [0. if q is None else q[5]-q[2] for q in z]
    for n,S,k in(('top',dT,N[8]),('bottom',dB^box((-999,-999,-999),(999,X.bounding_box()[1]+40,999)),N[10])):          # (of the bottom without the back's nubs)
        h=lifts(S,X,-Y[::-1]); say(f'click of the {n}: a tongue is lifted so far',max(h),k[0]+.02); say(f'click of the {n}: a tongue rests bent',h[-1],.01)
        if max(h)<k[0]*.6: bad.append(f'no click at the {n}')
    for n,S,M,k in(('top',T-T0,T0,N[8]),('bottom',B-B0,B0,N[10])):          # every spring is free all round but for its root, also where one doesn't look for it
        for s in S.decompose():
            b=s.bounding_box(); b=[*np.array(b[:3])-1,*np.array(b[3:])+1]; w=b[3]-b[0]
            if s.volume()<5 or w<9: continue
            i,j=(4,0) if v(s.translate((.3,0,0)),M)<v(s.translate((-.3,0,0)),M) else (0,4); g=(s^box((b[0]+i,b[1],b[2]),(b[3]-j,b[4],b[5]))).min_gap(M,1.)
            if g<.25: bad.append(f'a spring of the {n} at {at(b[:3])} is only {g:.2f} mm free')
    if N[7][0]:          # the lock
        F,K=[part(D,q) for q in('lock_frame','lock_bar')]; low=lambda z:tr(F,0,0,-z); n1('lock_frame',F); kind_,way,lift,s0,aside=N[7][:5]; A=X+B0; Z=np.arange(0,wait+.01,.4)
        say('lock frame down into the sides',max(v(low(-z),A) for z in(*np.arange(2,30,2.),*-Z)),.05); say('lock frame waits',v(low(wait),B+X+Q),.05); say('top over the waiting lock frame',max(v(tr(T0,0,-y,0),low(wait)) for y in Y),.05)
        if kind_==2: say('lock bar into the top',max(v(tr(K,s0,0,-z),T) for z in(0,1,3,6,9,12)),.05); say('top with its bar over the sides',max(v(tr(K,s0,-y,z),X+low(wait)) for y in Y for z in(0,.7)),.05)
        say('lock frame up into top and bar',max(v(low(z),T+X+B0+tr(K,s0,0,0)) for z in Z),.05)
        if kind_==2:          # the cover: from below, `aside` to the right of its place, then to the left. Its two catches are bent down on that way (check_cover.py looks at how they hold)
            C_=part(D,'lock_cover'); a_=[part(D,f'lock_catch{i}') for i in(0,1)]; S_=C_-a_[0]-a_[1]; room=lambda s:T+X+F+tr(K,s,0,0)+(tr(F,0,0,0) if s else tr(F,0,0,lift)); ON=[(aside,y,z) for y,z in((-20,-4.5),(-12,-4.5),(-6,-4.5),(-2,-4.5),(0,-4.5),(0,-3),(0,-2),(0,-1),(0,-.02))]+[(float(x),0,-.02) for x in np.arange(aside,-.01,-.5)]+[(0,0,0)]
            if PLANT=='cover': S_=S_+a_[1]; a_[1]=m3.Manifold()          # (a catch that does not spring)
            down=S_+sum((bent(m,*k[:2],k[2]+.1) for m,k in zip(a_,N[7][5]) if m.volume()>0),m3.Manifold())          # so far they have to be bent for their blocks to pass under the top: with that the cover goes in without touching anything
            say('lock cover on',max(v(tr(S_,*p),room(s)) for s in(0,s0) for p in ON),.05); say('lock cover on, its catches bent down',max(v(tr(down,*p),room(s0)) for p in ON[:-1]),.05)
            for i,(m,k) in enumerate(zip(a_,N[7][5])):
                if m.volume()<=0: continue
                z=[(lambda o:0. if o.volume()<1e-5 else o.bounding_box()[5]-o.bounding_box()[2])(tr(m,*p)^T) for p in ON]; say(f'lock cover, catch {i+1}: it is pressed down so far',max(z),k[2]+.02); say(f'lock cover, catch {i+1}: it rests bent',z[-1],.01)
                if max(z)<k[2]*.6: bad.append(f'lock cover, catch {i+1}: no click')
            hold('lock cover on while the frame waits',C_,low(wait),(0,0,-2))
        d=len(u)-1; W=tr(part(D,'drawer:whole',d),0,0,N[5][d]); x=max(v(tr(W,0,-y,0),low(wait)) for y in(0,1,2,5,10,20)); bad+=[] if x>9 else [f'the top drawer goes in while the lock frame waits ({x:.1f})']
    hold('side up',X,B,(0,0,.6)); hold('side out',L,B,(-.6,0,0)); hold('side to the rear',X,Q,(0,.6,0)); hold('side to the rear, without the back',X,B,(0,.7,0)); hold('back out',Q,X,(0,.6,0)); hold('back out, below',Q,B0,(0,.6,0)); hold('back out, above',Q,T0,(0,.6,0)); hold('back up',Q,T0+B0+X,(0,0,.6)); hold('back down',Q,B,(0,0,-1.)); hold('top up',T,X,(0,0,.6)); hold('top forward, without the back',T,X,(0,-.7,0)); hold('top forward, no spring',T0,Q,(0,-.6,0)); hold('top to the rear',T0,X,(0,.6,0)); hold('bottom forward, no spring',B0,Q,(0,-.7,0)); hold('side out at the top',L,T,(-.6,0,0))
    for k,x in enumerate(u):
        kind=N[6][k]; s=f'drawer {len(u)-k}: '
        if (x,kind) in list(zip(u,N[6]))[:k] or kind in(0,4): continue          # (seen already; or one piece: nothing to put together)
        pins=part(D,'front_pin_left',k)+part(D,'front_pin_right',k)
        if kind==1:          # slim, low: the sides hang on the bottom
            F,W,W2,E_=[part(D,q,k) for q in('drawer_floor','drawer_side_left','drawer_side_right','drawer_face')]; Y_=F+W+W2; EP=E_+pins
            for q,m in(('bottom',F),('left',W),('right',W2),('front',E_)): n1(s+q,m)
            say(s+'closed: front and pins',v(E_,Y_)+v(pins,Y_+E_),.05); say(s+'closed: walls in bottom',v(W+W2,F),6); say(s+'front on',max(v(tr(E_,0,-y,0),Y_) for y in(9,7,5,3,1,.3)),.05)
            hold(s+'front off',EP,Y_,(0,-.7,0)); hold(s+'wall out',W,F,(-1,0,0)); hold(s+'wall back',W+W2,F,(0,1,0)); hold(s+'wall forward',W+W2,F+EP,(0,-1,0)); hold(s+'front up',EP,Y_,(0,0,.6)); hold(s+'front down',EP,Y_,(0,0,-.6)); continue
        if kind==3:          # a body in one piece with a front of its own
            A=part(D,'drawer_body',k); E_=part(D,'drawer_face',k)
            n1(s+'body',A); say(s+'closed: front and pins in body',v(A,E_)+v(pins,A+E_),.05); say(s+'front on',max(v(tr(E_,0,-y,0),A) for y in(9,7,5,3,1,.1)),.05)
            hold(s+'front off',E_+pins,A,(0,-.7,0)); hold(s+'front up',E_+pins,A,(0,0,.6)); hold(s+'front aside',E_+pins,A,(.6,0,0)); continue
        F=part(D,'drawer_floor',k); W=part(D,'drawer_side_left',k)
        W2=part(D,'drawer_side_right',k); K_=part(D,'drawer_back',k); A=part(D,'drawer_face',k)
        for q,m in(('bottom',F),('left',W),('right',W2),('back',K_)): n1(s+q,m)
        fw,dr,up=N[1][:3]; H=W+W2; Z=lambda m,X_,*p:min(v(tr(m,p[0],p[1],-dr+e),X_) for e in(0,-.05,.05))
        for (qa,a),(qb,b) in itertools.combinations((('bottom',F),('walls',H),('back',K_),('front',A)),2): say(s+f'closed: {qa} in {qb}',v(a,b),.05)
        say(s+'walls on',max(Z(W,F,-x_,fw) for x_ in(8,5,3,1,.1)),.05); say(s+'back down',max(v(tr(K_,0,0,z),H) for z in(35,15,8,3,1,.3)),.05); say(s+'walls and back forward',max(Z(H+K_,F,0,y) for y in(fw,7,4,2,1,.3)),.05)
        E=F+H+K_; say(s+'front on',max(v(tr(A,0,-y,up),E) for y in(8,5,3,1,.1)),.05)
        hold(s+'wall out',W,F,(-.6,0,0)); hold(s+'back out',K_,H,(0,.6,0)); hold(s+'wall to the rear',H,F,(0,.6,0)); say(s+'closed: pins',v(pins,E+A),.05); hold(s+'front off',A+pins,H,(0,-.7,0)); hold(s+'front up',A+pins,H,(0,0,.6)); hold(s+'front off, below',A+pins,F,(0,-.8,0)); hold(s+'bottom down in front',F,A,(0,0,-.5))
    if V in D and len(u)>1:                                    # a flush bottom is the lid of the drawer below: how far over it does it run?
        for k in range(len(u)-1):
            lo,hi=[part(D,'drawer:whole',i) for i in(k,k+1)]; g=hi.translate((0,0,N[5][k+1]-N[5][k])).min_gap(lo,6.); say(f'drawer {len(u)-k} and the one over it touch',(hi.translate((0,0,N[5][k+1]-N[5][k]))^lo).volume(),.02)
            if g<.4: bad.append(f'only {g:.2f} mm between drawer {len(u)-k} and the one over it')
    return not bad,f'{c}: '+('goes together and holds' if not bad else '; '.join(bad[:9])+(f' (+{len(bad)-9})' if len(bad)>9 else ''))
if __name__=='__main__':
    O=Out('check_together'+(f'_planted_{PLANT}' if PLANT else ''))
    for c in sys.argv[1:] or C:
        try: O(*case(c))
        except RuntimeError as x: O(False,f'{c}: {x}')
    O.end()
