"""Is there room for a sagging thread under every bridge over something that moves?   clearance_test.py [MODEL.scad]      Needs the desktop OpenSCAD.
The rule (28 December: a drawer's clips rubbed): at least 0.8 mm of air, once the slicer has put both faces on its layers of 0.2, between a level ceiling that is printed over air and
  what stands under it in the same print (parts printed in place), and between such a ceiling and another part that moves there (PAIRS; those are measured as drawn: they are not printed in one go).
What is less and stays so is in KNOWN, with its reason. A new place, or a known one that has become tighter, fails.
Not measured: corners in the plane of the layers. Look at them in a section: an outer corner of a moving part should have a little more room than the faces beside it (cl_rl in lib/one_piece_clips.scad).
"""
import json,math,os,re,struct,subprocess,sys,tempfile
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
LEAST=0.8; STEP=0.4; AREA=1.0      # the columns' distance; places smaller than this many mm2 are left out
one=lambda u,w=2,**k:dict(grid_width=w,grid_depth=2,num_drawers=2,drawer_bin_units=[6,u],drawer_slides='simple',simple_drawer_build='one_piece',handle_style='none' if w<3 else 'flip_pull',export_drawer=1,**k)
thin=lambda z,**k:dict(grid_width=3,grid_depth=3,num_drawers=3,covered_drawers=True,drawer_bin_units=[6,'one layer','low 2'],drawer_slides_each=['',z,z],one_layer_stop=True,export_drawer=1,**k)
spring=dict(grid_width=4,grid_depth=2,num_drawers=1,drawer_bin_units=[6],covered_drawers=True,drawer_lock='blade',lock_type='spring')
lock=dict(grid_width=4,grid_depth=4,num_drawers=2,drawer_bin_units=[6,6],covered_drawers=True,drawer_lock='blade',lock_type='click',carry_handle=True)
PARTS=[(f'drawer_body, one piece, {u} units',one(u,part='drawer_body')) for u in(4,5,6,10)]+[(f'drawer_body, body and front, {u} units, covered',{**one(u,part='drawer_body',covered_drawers=True),'simple_drawer_build':'body_front','handle_style':'original'}) for u in(4,5,8)]
PARTS+=[('drawer_body, 3 deep',{**one(4,part='drawer_body'),'grid_depth':3})]
PARTS+=[(f'thin drawer, {p}, {z}',thin(z,one_layer_pull=p,part='drawer_floor')) for p,z in(('columns','simple'),('push_button','simple'),('folding','simple'),('folding','sliders'))]
PARTS+=[('thin drawer 4 wide, push_button, simple',{**thin('simple',one_layer_pull='push_button',part='drawer_floor'),'grid_width':4})]      # (narrower ones have a small grip instead of the arm)
PARTS+=[('cabinet_top, lock and handle',{**lock,'part':'cabinet_top'}),('slider_left',dict(grid_width=2,grid_depth=2,num_drawers=1,drawer_bin_units=[6],part='slider_left')),('thin slider',thin('sliders',part='slider_left'))]
PARTS+=[(f'lock spring, {p}',{**spring,'part':p}) for p in('cabinet_top','lock_bar','lock_portal','lock_cover')]
PARTS+=[('lock spring 3 wide, cabinet_top',{**spring,'grid_width':3,'part':'cabinet_top'})]
# the drawer with a sliding cover (roll_cover.scad): _file: another model; _code: what to make of it. (The soft tracks fill their hollows in the slats)
roll=lambda c,**k:dict(_file='roll_cover.scad',_code=c,grid_width=3,grid_depth=2,bin_units=7,rc_part='none',**k)
PARTS+=[('sliding cover, slats',roll('cover(); band();')),('sliding cover, latch',roll('cv_printed() cv_body();')),('sliding cover, drawer side',roll('rotate([0,90,0]) side();')),('sliding cover, drawer front',roll('rotate([-90,0,0]) front();'))]
# (name, settings, drawer, the part with the ceiling, what moves under it). Both stand as the first one prints
at='drawer_z($drawer_index)'
PAIRS=[(f'one-piece drawer over its fold-out handle, {u} units',{**one(u,3),'covered_drawers':c},1,'part_asm("drawer_floor");','face_frame()fp_in_place(0);','print_pose("drawer_body")') for u,c in((4,True),(5,False),(8,False))]
PAIRS+=[('cabinet_top over the lock bar',lock,0,'part_asm("cabinet_top");','lb_bar();','print_pose("cabinet_top")'),
  *[(f'lock spring, cabinet_top over the {n} at {w}',spring,0,'part_asm("cabinet_top");',m,'print_pose("cabinet_top")') for n,w,m in(('bar','LOCK','sl_bar(0);'),('bar','UNLOCK','sl_bar(12);'),('frame','LOCK','translate([0,0,sl_lift])sl_frame();'),('frame','UNLOCK','sl_frame();'))],
  *[(f'lock spring, bar over the frame at {w}',spring,0,f'sl_bar({s});',f'translate([0,0,sl_up({s})])sl_frame();','M_sl_bar') for w,s in(('LOCK',0),('UNLOCK',12))],
  ('slider over the drawer side',dict(grid_width=2,grid_depth=4,num_drawers=1,drawer_bin_units=[6]),0,'translate([-dt-slide_gap/2,0,slide_z()])part_asm("slider_left");','part_asm("drawer_side_left");','print_pose("slider_left")*m_tr([dt+slide_gap/2,0,-slide_z()])'),
  ('wall over a thin drawer',thin('simple',drawer_lock='none'),1,f'translate([0,0,-{at}])part_asm("cabinet_side_left");','part_asm("drawer_floor");',f'print_pose("cabinet_side_left")*m_tr([0,0,{at}])')]
PAIRS+=[(f'sliding cover, drawer side over the slats, {n}',roll('',num_drawers=1),0,'side();',f'cover_at({w});','[[0,0,1,0],[0,1,0,0],[-1,0,0,0],[0,0,0,1]]') for n,w in(('shut','cl_s0'),('open','tb_op'))]
M1='[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]]'
PAIRS+=[('sliding cover, front over the edge and its latches',roll('',num_drawers=1),0,'front();','edge_at(cl_s0){edge_bar();edge_tabs();}','[[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]]'),('sliding cover, latch over the front and the edge',roll('',num_drawers=1),0,'edge_at(cl_s0)edge_tabs();','{front();edge_at(cl_s0)edge_bar();}','[[1,0,0,0],[0,-1,0,0],[0,0,-1,0],[0,0,0,1]]'),('sliding cover, edge over its latches',roll('',num_drawers=1),0,'edge_bar();','edge_tabs();',M1)]
# (what, so little is allowed, between these heights, why)
KNOWN=[('sliding cover, drawer side over the slats',0.5,3.3,3.7,'the two steps of the gable over the rails: each stands out 0.35 over the layer under it, so nothing hangs. The bridge that closes it has 0.9'),
  ('sliding cover, drawer side',0.6,3.4,3.6,'hooks of the front: a joint that is pushed together once'),
  ('drawer_body, body',0.6,0,4,'hooks of the front: a joint that is pushed together once'),
  ('cabinet_top, lock',0.4,0,5.3,'hooks of the panels: they hold by their fit, printed often'),
  ('lock spring, cabinet_top over the frame at LOCK',0.45,6.1,6.7,'the crossbar at the end of its lift: 0.65, and its small pads stop it there. Behind the window 0.45, under threads only 5 long. The top would have to be 0.2 thicker'),
  ('lock spring, cabinet_top over the bar',0.6,5.5,5.7,"the beam behind the window, over the bar's back: a layer more in the beam. The bar is a part of its own, nothing can stick"),
  ('lock spring, cabinet_top',0.6,6.3,6.5,"over the slider's arm: a layer more under the visible top. 0.6 was right in the first spring that worked, 0.4 stuck"),
  ('lock spring 3 wide, cabinet_top',0.6,6.3,6.5,"over the slider's arm, as above"),
  ('lock spring, cabinet_top',0.4,3.7,5.3,'hooks of the panels: they hold by their fit, printed often'),
  ('lock spring 3 wide, cabinet_top',0.4,3.7,5.3,'hooks of the panels: they hold by their fit, printed often'),
  ('lock spring, lock_bar',0.2,7.8,8,'a groove behind the grip: nothing moves in it'),
  ('thin drawer, folding',0.4,3,7.4,"rings of the folding handle's hinges, each held at one side: they need a near landing, and twice the room would let the handle hang down twice as far"),
  ('thin drawer 4 wide, push_button',0.4,3,7.4,"the hinge of the arm that swings out: a ring held at one side, like those of the folding handle. Not test-printed yet"),
  ('cabinet_top over the lock bar',0.3,6,6.4,'the bar would have to be 0.5 lower (0.3 would be left over its slots) or the top 0.5 thicker'),
  ('slider over the drawer side',0.4,3.9,4.1,'a guide 4 wide, printed often; more room would leave 0.8 instead of 1.2 of the strap that carries the lever'),
  ('slider over the drawer side',0.7,.3,.5,'the name engraved in its underside, two layers deep: no bridge that could sag so far'),
  ('wall over a thin drawer',0.5,7.6,7.9,"the lock's rib would have to be 1.3 thick instead of 1.6: half as much stress again when a locked drawer is pulled")]
def layer(z): return 0.2*math.floor(z/0.2+0.5+1e-4)
def cast(T,want=None):
    """the vertical lines through the mesh: {column: [(height, 0 the solid begins / 1 it ends, level)]}"""
    C={}
    for a,b,c in T:
        nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]); ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]); nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); L=math.sqrt(nx*nx+ny*ny+nz*nz)
        if abs(nz)<1e-9: continue
        up=1 if nz>0 else 0; lev=abs(nz)/L>.985; P=[(p[0]/STEP,p[1]/STEP) for p in(a,b,c)]
        for j in range(math.ceil(min(p[1] for p in P)-.0171),math.floor(max(p[1] for p in P)-.0171)+1):
            y=j+.0171; X=[]
            for i in range(3):
                p,q=P[i],P[i-1]
                if (p[1]<=y)!=(q[1]<=y):
                    if p>q: p,q=q,p
                    X.append(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))
            if len(X)<2: continue
            for i in range(math.ceil(min(X)-.0137),math.ceil(max(X)-.0137)):
                if want is None or (i,j) in want: C.setdefault((i,j),[]).append((a[2]-(nx*((i+.0137)*STEP-a[0])+ny*(y*STEP-a[1]))/nz,up,lev))
    return C
def places(A,B=None):
    want={k for k,E in A.items() if any(l and not u and z>.3 for z,u,l in E)}; hit={}
    for k in want:
        E=[(z,1-u,l,0) for z,u,l in A[k]]+([(z,1-u,l,1) for z,u,l in B.get(k,[])] if B else []); E.sort()
        for (z0,u0,_,w0),(z,u,l,w) in zip(E,E[1:]):      # (u: 0 ends, 1 begins)
            if u and l and not w and z>.3 and w0==(1 if B else 0):
                g=(layer(z)-layer(z0) if not B else z-z0) if not u0 else 0
                if g<LEAST-.01 and (B or not u0 and z-z0>.05):      # (closer than 0.05 the slicer closes it: a seam in the mesh, no gap)
                    hit[k+(round(z,1),)]=g
    out=[]
    while hit:
        k,g=hit.popitem(); Q=[k]; G=[g]; N=[k]
        while Q:
            i,j,z=Q.pop()
            for q in((i+a,j+b,z) for a in(-1,0,1) for b in(-1,0,1)):
                if q in hit: G.append(hit.pop(q)); Q.append(q); N.append(q)
        if len(N)*STEP*STEP>=AREA: G.sort(); out.append((round(G[len(G)//2],2),k[2],round(len(N)*STEP*STEP,1),round(sum(n[0] for n in N)/len(N)*STEP),round(sum(n[1] for n in N)/len(N)*STEP)))
    return sorted(out)
def job(q):
    name,d,*P=q
    with tempfile.TemporaryDirectory(prefix='gfd-clear-') as t:
        s=f'include <{os.path.join(os.path.dirname(MODEL),d.get("_file",os.path.basename(MODEL)))}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items() if k[0]!='_')
        if P: k,a,b,m=P; s+=f'part="none";\nin_drawer({k}){{multmatrix({m}){{{a}}} translate([2000,0,0])multmatrix({m}){{{b}}}}}\n'
        else: s+='print_layout=true;\n'+d.get('_code','')
        open(t+'/a.scad','w').write(s); r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',t+'/a.stl',t+'/a.scad'],capture_output=True,text=True)
        if not os.path.exists(t+'/a.stl'): return name,None,([e for e in r.stderr.split('\n') if 'ERROR' in e] or [r.stderr])[0][:200]
        b=open(t+'/a.stl','rb').read()
    T=[(v[3:6],v[6:9],v[9:12]) for v in struct.iter_unpack('<12fH',b[84:])]
    if P:
        S=[[u for u in T if (u[0][0]>1000)==k] for k in(False,True)]
        if not all(S): return name,None,'one of the two parts is missing'
        T=S[0]
    z0=min(p[2] for u in T for p in u); T=[tuple((p[0],p[1],p[2]-z0) for p in u) for u in T]; A=cast(T)
    return name,places(A,cast([tuple((p[0]-2000,p[1],p[2]-z0) for p in u) for u in S[1]],set(A)) if P else None),''
if __name__=='__main__':
    if os.environ.get('ONLY'): PARTS=[q for q in PARTS if os.environ['ONLY'] in q[0]]; PAIRS=[q for q in PAIRS if os.environ['ONLY'] in q[0]]
    with ProcessPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(job,PARTS+PAIRS))
    bad=0; used=set()
    for name,F,why in R:
        if F is None: print('CANNOT MEASURE',name,why); bad+=1; continue
        for g,z,a,x,y in F:
            k=next((i for i,(n,least,lo,hi,_) in enumerate(KNOWN) if name.startswith(n) and g>=least-.011 and lo<=z<=hi),None)
            if k is None: bad+=1; print(f'TOO LITTLE ROOM  {name}: {g:.2f} under the ceiling at height {z}, {a} mm2 near ({x}, {y})')
            else: used.add(k)
    for i,(n,g,_,_,why) in enumerate(KNOWN): print(f'known: {n}: {g} ({why})' if i in used else f'known, but not met any more: {n}')
    print(f'{len(R)} parts and pairs, {bad} new places with less than {LEAST} under a bridge'); sys.exit(1 if bad else 0)
