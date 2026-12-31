# Does the LOCK COVER stay where it is when the lock bar goes to and fro?      check_cover.py [3 4 5 6 7]      (cabinet widths. PLANT=1: the first cover, which did not)
# The bar lies on the cover and drags it along by friction, and nothing in the cabinet is without play. So, for both ends of the bar's way:
#   the bar goes as far as the frame's play in the walls and its own in the frame let it, lies up to 0.4 low, and the cover has been dragged along and to the front or the rear as far as it goes.
#   Does the bar push the release (the part a fingertip moves) aside? Then, on the way back, the cover goes toward UNLOCK together with the bar. Does the release slip past its notch?
# And: bar and frame nowhere touch the release; it holds on at least 1.9 mm2 of solid plastic when the cover is as far to the front as it goes; the cover goes in and out from below with bar and frame
# in place, the bar at UNLOCK; nothing of it stands lower than 0.1 under the panel; one body.
import sys,os,json,re,subprocess,tempfile,itertools,numpy as np,trimesh,manifold3d as m3
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.environ.get('MODEL',HERE+'/../model/gridfinidrawer.scad'); MODEL=os.path.abspath(MODEL); OPENSCAD=os.environ.get('OPENSCAD','openscad'); PLANT=os.environ.get('PLANT'); T=tempfile.mkdtemp(prefix='gfd-cover-')
PARTS=dict(top='cabinet_top();',cover='sl_cover();',arm='translate([0,0,cab_z1]) sl_arm();',bar='sl_bar(0);',frame='sl_frame();',slider='sl_moving(1);',walls='cabinet_side(); cabinet_side(right=true);')
def get(w,k):
    f=f'{T}/{w}_{k}'; body=PARTS.get(k,'echo(NUM=[cab_z1,sl_hinge()[0],sl_hinge()[1],sl_side]);')
    open(f+'.scad','w').write(f'include <{MODEL}>\n'+(f'include <{HERE}/check_cover_old.scad>\n' if PLANT else '')+f'part="none"; print_layout=false; assembly_marks=false; $jm_off=true; grid_width={w}; grid_depth=4; num_drawers=2; bin_units=5; covered_drawers=true; drawer_lock="blade"; lock_type="spring";\n{body}\n')
    e='off' if k in PARTS else 'echo'; r=subprocess.run([OPENSCAD,'--backend=manifold','-o',f'{f}.{e}',f+'.scad'],capture_output=True,text=True)
    if not os.path.exists(f'{f}.{e}'): raise SystemExit(r.stderr[-600:])
    if e=='echo': return json.loads(re.search(r'NUM = (\[.*?\])',open(f'{f}.echo').read())[1])
    t=trimesh.load(f'{f}.off',process=False); g=m3.Mesh64(np.asarray(t.vertices,np.float64),np.asarray(t.faces,np.uint64)); g.merge(); return m3.Manifold(g)
mv=lambda m,*t:m.translate(tuple(map(float,t))); v=lambda a,b:(a^b).volume()
def way(m,o,d,mx=3.,st=.02,b0=.02): return next((round(k-st,2) for k in np.arange(0,mx,st) if v(mv(m,*(np.array(d)*k)),o)>b0),mx)
def one(w):
    z,hx,hy,side=get(w,'num'); P={k:mv(get(w,k),0,0,-z) for k in PARTS}; o=[]; say=lambda ok,t:o.append((bool(ok),f'{w} wide: {t}'))
    top=max(P['top'].decompose(),key=lambda m:m.volume()); C,A,bar,fr=P['cover'],P['arm'],P['bar'],P['frame']; body=C-A; A=A^C
    turn=lambda t:A.translate((-hx,-hy,0)).rotate((0,0,-t)).translate((hx,hy,0)); up=mv(fr,0,0,2.6)
    ex=way(up,P['walls'],(-1,0,0))+way(bar,up,(-1,0,0)); ex2=way(fr,P['walls'],(1,0,0))+way(mv(bar,12,0,0),fr,(1,0,0))
    x0,x1=-way(body,top,(-1,0,0)),way(body,top,(1,0,0)); y0,y1=-way(body,top,(0,-1,0)),way(body,top,(0,1,0))
    worst=None; slip=[]
    for end,cx in ((-ex,x0),(12+ex2,x0),(12+ex2,0)):
        for low,cy in itertools.product((.1,.2,.4),(y0,0,y1)):
            b=mv(bar,end,0,-low); t=next((t for a in np.arange(0,9,.05) for t in(a,-a) if v(mv(turn(t),cx,cy,0),b)<.003),None)      # (+ out of the notch)
            if t is None: slip.append(('bar jams the release',end)); continue
            g=mv(turn(t),cx,cy,0); d=next((d for d in np.arange(0,side,.1) if v(mv(g,d,0,0),top)>.03),None); worst=max(worst or 0,abs(round(t,2)))
            if d is None and t>0: slip.append((f'bar {-end if end<0 else end-12:.1f} past its end, {low} low, cover {cy:+.2f}: release turned {t:.1f} deg'))
    say(not slip,f'bar to and fro (it can go {ex:.2f} past LOCK, {ex2:.2f} past UNLOCK): the release is turned {worst} deg, the cover '+(f'SLIPS OUT in {len(slip)} of 27 cases, first: {slip[0]}' if slip else 'stays'))
    c=max([v(mv(bar,s,dy,-.4),A) for s in np.arange(-ex,12+ex2+.01,.4) for dy in(-.3,.3)]+[v(mv(fr,dx,dy,h-.1),A) for h in np.arange(0,2.61,.2) for dx in(-.4,.4) for dy in(-.3,.3)])
    say(c<.01,f'bar and frame against the release, over their whole way with all their play: {c:.2f} mm3')
    g=mv(A,0,y0,0); d=next((d for d in np.arange(0,side,.02) if v(mv(g,d,0,0),top)>.03),None); a=(v(mv(g,d+.2,0,0),top)-v(mv(g,d,0,0),top))/.2 if d is not None else 0
    say(a>=1.9,f'toward UNLOCK it stands on {a:.1f} mm2, with the cover {-y0:.2f} to the front')
    a=(v(mv(body,x0-.3,0,0),top)-v(mv(body,x0-.1,0,0),top))/.2; say(a>=5,f'toward LOCK its hooks stand on {a:.1f} mm2')
    E=top+mv(bar,12,0,.03)+fr+P['slider']; q=min(max(v(mv(C,x,0,-h),E) for h in np.arange(0,8,.25)) for x in(side-.1,side,side+.05)); r=max(v(mv(body,x,0,0),E) for x in np.arange(0,side+.01,.4))
    say(q<.05 and r<.05,f'from below, straight up {q:.2f} and slid home {r:.2f} mm3 in the way')
    lo=C.bounding_box()[2]; say(lo>-.101 and len(C.decompose())==1,f'lowest {lo:.2f}, {len(C.decompose())} body'); return o
if __name__=='__main__':
    bad=0
    with ThreadPoolExecutor(2) as e:
        for o in e.map(one,[int(x) for x in sys.argv[1:]] or [3,4,5,6,7]):
            for ok,t in o: bad+=not ok; print('ok  ' if ok else 'BAD ',t)
    print('check_cover:','all good' if not bad else f'{bad} BAD'); sys.exit(1 if bad else 0)
