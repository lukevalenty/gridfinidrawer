# Do the parts go together the way the instructions say, and does the finished thing hold? On the real shapes, for many sizes and options.
#     check_together.py [CASE ...]      no name: all of them.    
# Cabinet: a side down into the bottom, forward; the back against it, down; the bars in from the front until they wait; the top
# straight down over them; the bars home. Drawer: walls straight on, the back down between them, all forward,
# up; the front on, down; in wide ones a clip in from each end of the front. On the way nothing may touch by more than a trace (the front's springs bend, and the top presses the bars' leaves: these are left out on that way). Closed: no overlap, every part in one piece.
# Then every part is pushed 0.6 mm each way it could come off: something solid has to be in the way.
import sys,os
os.environ.setdefault('OMP_NUM_THREADS','2')
from check_common import *
from check_common import _scadfile
_f=_scadfile('check_together')
G=lambda w,d,n,u,*r:[f'grid_width={w}',f'grid_depth={d}',f'num_drawers={n}',f'bin_units={u}',*r]
V='covered_drawers=true'; K='drawer_lock="blade"'; S='drawer_slides="simple"'; Y='carry_handle=true'
C={}
for w,d in((1,2),(2,2),(3,2),(1,3),(3,3),(4,4),(5,5),(2,7),(8,2),(8,8),(7,7),(6,4)): C[f'{w}x{d}']=G(w,d,2,6)
for u in(4,5,7,8,10,12): C[f'{u} units']=G(3,3,2,u); C[f'{u} units, cover']=G(3,3,2,u,V)
for g in(3,4,6,7,9,10): C[f'bottom + {g}']=G(3,3,2,6,f'grid_extra_thickness={g}'); C[f'bottom + {g}, cover']=G(3,3,2,5,f'grid_extra_thickness={g}',V)
C.update({'slim and low':G(4,4,4,5,'drawer_bin_units=[5,"slim","low 2","low 3"]'),'slim and low, cover, lock':G(4,4,4,5,V,K,'drawer_bin_units=[5,"slim","low 2","low 3"]'),'slim and low, 2 wide':G(2,3,3,5,'drawer_bin_units=[5,"slim","low 2"]'),'lock':G(4,4,3,5,K),'lock, cover':G(4,4,3,5,K,V),'lock, spring':G(3,3,2,5,K,'lock_type="spring"'),'carry handle':G(4,4,2,5,Y),'carry handle, lock, cover, safe edges':G(4,4,2,5,Y,K,V,'safe_edges=true'),'safe edges':G(3,3,2,6,'safe_edges=true'),
 'no feet':G(3,3,2,6,'feet=false'),'solid feet':G(3,3,2,6,'feet_style="solid"'),'feet to push in':G(3,3,2,6,'feet_style="push_in"'),'feet L':G(4,4,2,6,'foot_shape="L"'),'feet bar':G(2,3,1,6,'foot_shape="bar"'),'feet round':G(3,3,2,6,'foot_shape="round"'),
 'no side keys':G(3,3,2,6,'sbs_enable=false'),'all side keys':G(4,7,2,6,'sbs_mid_keys=true'),'closed panels':G(3,3,2,6,'lighten_panels=false'),'one drawer':G(2,2,1,4),'ten drawers':G(3,3,10,4),'mixed heights':G(3,3,4,6,'drawer_bin_units=[8,6,5,4]'),
 'simple on top':G(3,3,3,5,'drawer_slides_each=["sliders","sliders","simple"]'),'all simple':G(3,3,3,5,S),'flat bottoms':G(3,3,2,6,'drawer_bottom="flat"'),'lanes':G(3,3,2,6,'drawer_bottom="pencils"'),'dividers':G(3,3,2,6,'drawer_bottom="dividers"'),
 'cover, slim between':G(3,3,3,5,V,'drawer_bin_units=[5,"slim",6]'),'cover, one layer between':G(3,3,3,5,V,'drawer_bin_units=[5,"one layer",6]','drawer_bottom="pencils"','drawer_bottoms=["gridfinity","","gridfinity"]'),'cover, low between':G(3,3,3,5,V,'drawer_bin_units=[5,"low 3",6]'),
 'cover, simple between':G(3,3,3,5,V,'drawer_slides_each=["","simple",""]'),'cover, flat bottoms':G(3,3,2,5,V,'drawer_bottom="flat"'),'cover, dividers':G(3,3,2,5,V,'drawer_bottom="dividers"'), 'body and front':G(3,3,2,5,S,'simple_drawer_build="body_front"'),'body and front, 4 and 10 units':G(4,2,3,5,S,'simple_drawer_build="body_front"','drawer_bin_units=[4,10,4]'),'body and front, cover':G(3,3,2,5,S,V,'simple_drawer_build="body_front"'),'body and front over sliders':G(3,3,3,5,V,'drawer_slides_each=["","simple",""]','simple_drawer_build="body_front"'),'body and front, 1 wide':G(1,3,2,5,S,'simple_drawer_build="body_front"'),'body and front, dividers':G(3,3,2,5,S,'simple_drawer_build="body_front"','drawer_bottom="dividers"'),
 'one layer lowest':G(3,3,2,5,V,'drawer_bin_units=["one layer",5]','drawer_bottom="pencils"','drawer_bottoms=["","gridfinity"]'),
 'original handle':G(3,3,2,6,'handle_style="original"'),'no handle':G(3,3,2,6,'handle_style="none"'),'labels':G(3,3,2,6,'label_holder=true'),'slim top':G(3,3,2,5,'drawer_bin_units=[5,"slim"]'),'one layer top':G(3,3,2,5,'drawer_bin_units=[5,"one layer"]','drawer_bottom="pencils"',V)})
def part(D,q,k=0):
    f=f"{bld.N}/cache/tg_{hashlib.sha1((_f+HASH+q+str(k)+'|'.join(D)).encode()).hexdigest()[:16]}.stl"
    if not os.path.exists(f):
        g=f.replace('.stl',f'.{os.getpid()}.stl'); e=bld.scad(sum([['-D',x] for x in D+['part="none"','assembly_marks=false','drawer_names=false',f'Q="{q}"',f'dk={k}']],[]),g,_f,quiet=True)
        if 'top level object is empty' in e: return m3.Manifold()
        if not os.path.exists(g): raise RuntimeError(next((l for l in e.split('\n') if 'ssert' in l or 'ERROR' in l),e[-300:])[:260])
        os.rename(g,f)
    return bld.man(f)
PLANT=os.environ.get('PLANT')          # check_all.sh -t: a fault is planted, and has to be found. gap: a wall 1 mm lower, its feet cut off; lump: a grain on a lug; spring: a bar's heel missing
def nums(D):
    g=f"{bld.N}/cache/tg_{hashlib.sha1((_f+HASH+'|'.join(D)).encode()).hexdigest()[:16]}.echo"
    if not os.path.exists(g):
        e=bld.scad(sum([['-D',x] for x in D+['part="none"','Q="numbers"']],[]),g,_f,quiet=True)
        if not os.path.exists(g): raise RuntimeError(next((l for l in e.split('\n') if 'ssert' in l or 'ERROR' in l),e[-300:])[:260])
    t=open(g).read(); m=re.search(r'NUM = (\[.*\])',t)
    if not m or 'undef' in m.group(1): raise RuntimeError(next((l for l in t.split('\n') if 'ssert' in l or 'ERROR' in l),t[-300:])[:260])
    return json.loads(m.group(1))
v=lambda a,b:(a^b).volume()
def case(c):
    D=C[c]; bad=[]
    try: N=nums(D)
    except RuntimeError as x: return False,f'{c}: the model refuses: {x}'
    def say(n,x,most): 
        if x>most: bad.append(f'{n} {x:.2f}')
    def hold(n,a,b,d):
        x=v(a.translate(d),b)
        if x<.3: bad.append(f'{n}: nothing holds it ({x:.2f})')
    P={q:part(D,q) for q in('cabinet_bottom','cabinet_side_left','cabinet_side_right','cabinet_back','cabinet_top','top_bar_left','top_bar_right')}
    if PLANT=='gap': b=P['cabinet_bottom'].bounding_box(); P['cabinet_side_left']=P['cabinet_side_left']-box((b[0]-1,b[1]-9,b[2]-9),(b[3]+1,b[4]-12,b[5]-.02))
    if PLANT=='lump': b=P['top_bar_left'].bounding_box(); P['top_bar_left']=P['top_bar_left']+box((b[0]+1,b[1]+30,b[2]-.6),(b[0]+4,b[1]+33,b[2]+1))
    if PLANT=='spring': b=P['top_bar_left'].bounding_box(); P['top_bar_left']=P['top_bar_left']-box((b[0]-1,b[4]-4,b[2]-1),(b[3]+1,b[4]+1,b[5]+1)); b=P['top_bar_right'].bounding_box(); P['top_bar_right']=P['top_bar_right']-box((b[0]-1,b[4]-4,b[2]-1),(b[3]+1,b[4]+1,b[5]+1))
    n1=lambda n,q:say(n+' pieces',sum(x.volume()>.3 for x in q.decompose()),1)
    for q,m in P.items(): n1(q,m)
    B,L,R,Q,T,l,r=P.values(); sf,bu,pk=N[0][:3]; X=L+R; tr=lambda m,*p:m.translate(p)
    for a,b in itertools.combinations(P,2): say(f'closed: {a} in {b}',v(P[a],P[b]),.05)
    say('side down',max(v(tr(X,0,sf,z),B) for z in(9,6,4,2,1,.1)),.05); say('side forward',max(v(tr(X,0,y,.02),B) for y in(sf,4,2,1,.3)),.05)
    say('back on',max(v(tr(Q,0,y,bu),X+B) for y in(8,5,2,.1)),.05); say('back down',max(v(tr(Q,0,.02,z),X+B) for z in(bu,4,2,1,.3)),.05)
    st=part(D,'bars_stiff'); say('bars in from the front',max(v(tr(l+r,0,float(y),0),X) for y in np.arange(-X.bounding_box()[4]-9,pk+.01,4.)),.05)
    if v(tr(l+r,0,pk+1,0),X)<.3: bad.append('a bar can be pushed on without the top')
    b0=tr(st,0,pk,0); say('top down',max(v(tr(T,0,0,z),X+Q+b0) for z in(9,6,4,2,1,.3)),.05); say('bars home, against the top',max(v(tr(st,0,y,0),T+Q+X) for y in(pk,-6,-4,-2,-1,-.3,0)),.05)
    hold('side up',X,B,(0,0,.6)); hold('side out',L,B,(-.6,0,0)); hold('side to the rear',X,Q,(0,.6,0)); hold('back out',Q,X,(0,.6,0)); hold('top up',T,l+r,(0,0,.6)); hold('bar up',l+r,X,(0,0,.6)); hold('side out at the top',L,l,(-.6,0,0))
    u=N[3]; say('a leaf bent at home',max(v(tr(l+r,0,y,0),T+X) for y in(-1,-.5,0,1)),.05)
    hold('a bar back out',l+r,T+X,(0,-3,0))
    for k,x in enumerate(u):
        kind=N[6][k]; s=f'drawer {len(u)-k}: '
        if (x,kind) in list(zip(u,N[6]))[:k] or kind in(0,4): continue          # (seen already; or one piece: nothing to put together)
        if kind==1:          # slim, low: the front goes on 4 mm too far right, then left (more in check_front_off.py); the sides hang on the bottom
            F,W,W2,E=[part(D,q,k) for q in('drawer_floor','drawer_side_left','drawer_side_right','drawer_face')]; Y=F+W+W2
            for q,m in(('bottom',F),('left',W),('right',W2),('front',E)): n1(s+q,m)
            E0=part(D+['sd_no_spring=true'],'drawer_face',k); say(s+'closed: front',v(E,Y),.05); say(s+'closed: walls in bottom',v(W+W2,F),6); say(s+'front on',max(v(tr(E0,4,-y,0),Y) for y in(9,7,5,3,1,0)),.05); say(s+'front to the left',max(v(tr(E0,float(x),0,0),Y) for x in np.arange(0,4.1,.5)),.05)
            hold(s+'front off',E0,Y,(0,-.5,0)); hold(s+'front to the right',E,Y,(.6,0,0)); hold(s+'front further left',E,Y,(-.6,0,0))
            hold(s+'wall out',W,F,(-1,0,0)); hold(s+'wall back',W+W2,F,(0,1,0)); hold(s+'wall forward',W+W2,F+E,(0,-1,0)); hold(s+'front up',E,Y,(0,0,.6)); hold(s+'front down',E,Y,(0,0,-.6)); continue
        if kind==3:          # a body in one piece with a front of its own
            A=part(D,'drawer_body',k); E=part(D,'drawer_face',k); up=N[1][2]
            n1(s+'body',A); say(s+'closed: front in body',v(A,E),.05); say(s+'front on',max(v(tr(E,0,-y,up),A) for y in(9,7,5,3,1,.1)),.05); say(s+'front down',max(v(tr(E,0,-.02,z),A) for z in(6,5,4)),.05)
            hold(s+'front off',E,A,(0,-.6,0)); hold(s+'front up',E,A,(0,0,.6)); hold(s+'front aside',E,A,(.6,0,0)); continue
        F=part(D,'drawer_floor',k); W=part(D,'drawer_side_left',k)
        W2=part(D,'drawer_side_right',k); K_=part(D,'drawer_back',k); A=part(D,'drawer_face',k)
        for q,m in(('bottom',F),('left',W),('right',W2),('back',K_)): n1(s+q,m)
        fw,dr,up=N[1]; H=W+W2; Z=lambda m,X_,*p:min(v(tr(m,p[0],p[1],-dr+e),X_) for e in(0,-.05,.05))
        for (qa,a),(qb,b) in itertools.combinations((('bottom',F),('walls',H),('back',K_),('front',A)),2): say(s+f'closed: {qa} in {qb}',v(a,b),.05)
        say(s+'walls on',max(Z(W,F,-x_,fw) for x_ in(8,5,3,1,.1)),.05); say(s+'back down',max(v(tr(K_,0,0,z),H) for z in(35,15,8,3,1,.3)),.05); say(s+'walls and back forward',max(Z(H+K_,F,0,y) for y in(fw,7,4,2,1,.3)),.05)
        E=F+H+K_; say(s+'front on',max(v(tr(A,0,-y,up),E) for y in(8,5,3,1,.1)),.05)
        hold(s+'wall out',W,F,(-.6,0,0)); hold(s+'back out',K_,H,(0,.6,0)); hold(s+'wall to the rear',H,F,(0,.6,0)); hold(s+'front off',A,H,(0,-.6,0)); hold(s+'front up',A,H,(0,0,.6)); hold(s+'front off, below',A,F,(0,-.8,0))
        c1=part(D,'front_clip_left',k); c2=part(D,'front_clip_right',k)          # (lib/front_clips.scad: from 4 wide on)
        if c1.is_empty(): continue
        z=.1; dy=(0,-.05,.05,-.08); W0=c1.bounding_box()[3]-c1.bounding_box()[0]; st=[part(D+['sd_no_spring=true'],q,k) for q in('drawer_face','front_clip_left','front_clip_right')]
        for n,m in(('left',c1),('right',c2)): n1(s+n+' clip',m)
        say(s+'closed: clips',min(v(tr(c1+c2,0,y,z),E+A) for y in dy),.05); say(s+'clips in from the ends',max(min(v(tr(m,q*float(d),y,z),E+st[0]) for y in dy) for m,q in((st[1],-1),(st[2],1)) for d in np.arange(0,W0+3,2.5)),.05)
        yc=(st[1].bounding_box()[1]+st[1].bounding_box()[4])/2; say(s+'a clip that is rolled over',min(v(tr(tr(c1.mirror((0,1,0)),0,2*yc,0),0,y,z),E+A) for y in (*dy,.1)),.05)
        for n,m,q in(('left clip',c1,-1),('right clip',c2,1)): hold(s+n+' out',m,A,(q*1.2,-.08,0)); hold(s+n+' too far in',m,A,(-q*.8,0,0)); hold(s+n+' to the rear',m,A,(0,.6,0)); hold(s+n+' up',m,A,(0,0,.6))
        hold(s+'bottom down in front',F,c1,(0,0,-.6)); hold(s+'front up, its clicks taken away',st[0]+c1+c2,E,(0,0,.7))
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
