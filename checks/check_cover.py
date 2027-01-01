# Does the LOCK COVER stay where it is when the lock bar goes to and fro?      check_cover.py [3 4 5 6 7]      (cabinet widths. PLANT=1, PLANT=2: the first and the second cover, which did not)
# The first version of this check said "stays" for a cover that came off at about 1 N when printed: any touch of two sharp, exact shapes counted. Now every part is as a printer makes it in the bad case:
# faces THIN back, corners ROUND, the cover as far to the front and as low as its play lets it. And what gives way, gives way:
#   hold    the catch goes to the front until something solid stops it. Is it still behind the wall then, plastic against plastic? If not, only its spring holds it there: it slips at k * e / tan(a), e: how deep it is in,
#           a: the slope where the two round corners touch. Wanted: 30 N (face x 60 N/mm2), toward UNLOCK
#   edges   an edge of the bar that looks toward UNLOCK and has no cover under it at LOCK pushes the cover's rim as soon as it gets there, as hard as a hand can
#   rest    at home nothing is bent, bar and frame touch none of the catches; if the main catch is loose the second one stops the cover while the hooks still hold it up (5 wide and more);
#           it goes in from below with bar and frame in place, the bar at UNLOCK; nothing stands lower than 0.1 under the panel; one body
import sys,os,json,re,subprocess,tempfile,itertools,numpy as np,trimesh,manifold3d as m3
from concurrent.futures import ThreadPoolExecutor
from shapely.geometry import Polygon,Point,box
from shapely.affinity import translate
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(os.environ.get('MODEL',HERE+'/../model/gridfinidrawer.scad')); OPENSCAD=os.environ.get('OPENSCAD','openscad'); PLANT=os.environ.get('PLANT'); T=tempfile.mkdtemp(prefix='gfd-cover-')
THIN,ROUND,SPRING=.1,.3,.94
PARTS=dict(top='cabinet_top();',cover='sl_cover();',arm='translate([0,0,cab_z1]) sl_arm();',bar='sl_bar(0);',frame='sl_frame();',slider='sl_moving(1);',walls='cabinet_side(); cabinet_side(right=true);')
if not PLANT: PARTS['arm2']='translate([0,0,cab_z1]) sl_arm2();'
def get(w,k):
    f=f'{T}/{w}_{k}'; num='echo(NUM=[cab_z1,sl_side,sl_catch()[0],sl_catch()[1]'+(']' if PLANT else ',sl_kr1,sl_h0,sl_hn,sl_two?1:0,sl_kh,sl_kh2]')+');'
    old='' if not PLANT else f'include <{HERE}/check_cover_{"old" if PLANT=="1" else "last"}.scad>\n'
    open(f+'.scad','w').write(f'include <{MODEL}>\n{old}part="none"; print_layout=false; assembly_marks=false; $jm_off=true; grid_width={w}; grid_depth=4; num_drawers=2; bin_units=5; covered_drawers=true; drawer_lock="blade"; lock_type="spring";\n{PARTS.get(k,num)}\n')
    e='off' if k in PARTS else 'echo'; r=subprocess.run([OPENSCAD,'--backend=manifold','-o',f'{f}.{e}',f+'.scad'],capture_output=True,text=True)
    if 'top level object is empty' in r.stderr and 'ERROR: A' not in r.stderr: return m3.Manifold()
    if not os.path.exists(f'{f}.{e}'): raise SystemExit(r.stderr[-600:])
    if e=='echo': return json.loads(re.search(r'NUM = (\[.*?\])',open(f'{f}.echo').read())[1])
    t=trimesh.load(f'{f}.off',process=False); g=m3.Mesh64(np.asarray(t.vertices,np.float64),np.asarray(t.faces,np.uint64)); g.merge(); return m3.Manifold(g)
mv=lambda m,*t:m.translate(tuple(map(float,t))); v=lambda a,b:(a^b).volume()
def way(m,o,d,mx=3.,st=.02,b0=.01): return next((round(k-st,2) for k in np.arange(0,mx,st) if v(mv(m,*(np.array(d)*k)),o)>b0),mx)
def flat(m,z):
    s=Polygon()
    for p in sorted((Polygon(q).buffer(0) for q in m.slice(float(z)).to_polygons()),key=lambda p:-p.area): s=s.symmetric_difference(p)
    return s
G=lambda d:[] if d.is_empty else [d] if d.geom_type=='Polygon' else [g for g in d.geoms if g.geom_type=='Polygon']
worn=lambda s:s.buffer(-THIN,join_style=2).buffer(-ROUND).buffer(ROUND)
def edges(s):
    o=[]
    for p in G(s):
        for r in [p.exterior,*p.interiors]:
            c=list(r.coords); o+=[((a[0]+b[0])/2,min(a[1],b[1]),max(a[1],b[1])) for a,b in zip(c,c[1:]) if abs(a[0]-b[0])<.35*abs(a[1]-b[1]) and abs(a[1]-b[1])>.3 and p.contains(Point((a[0]+b[0])/2-.02,(a[1]+b[1])/2))]
    return o
def bent(m,root,tip,d):
    L=abs(tip-root)
    def w(p): q=np.array(p); s=np.clip((root-q[:,0])*np.sign(root-tip),0,None); t=np.minimum(s,L); q[:,2]-=d*(t*t*(3*L-t)/(2*L**3)+np.where(s>L,(s-L)*1.5/L,0)); return q
    return m.refine_to_length(1.5).warp_batch(w) if m.volume()>0 else m
def one(w):
    num=get(w,'num'); z,side,x0,x1=num[:4]; P={k:mv(get(w,k),0,0,-z) for k in PARTS}; o=[]; say=lambda ok,t:o.append((bool(ok),f'{w} wide: {t}'))
    top=max(P['top'].decompose(),key=lambda m:m.volume()); C,A,bar,fr=P['cover'],P['arm'],P['bar'],P['frame']; A=A^C; A2=P['arm2']^C if 'arm2' in P else m3.Manifold(); body=C-A-A2
    fwd,low=way(body,top,(0,-1,0)),way(body,top,(0,0,-1)); near=A^m3.Manifold.cube((x1-x0+5,30,20)).translate((x0-.2,-5,-5)); yld=min(1.5,way(near,body,(0,-1,0),1.5)+2*THIN)
    say(PLANT or v(C,top)<.01,f'at home nothing is pressed or bent: {v(C,top):.2f} mm3')
    area=0; e0=-9; h=0
    for zz in np.arange(.1,4.2,.2):      # toward UNLOCK, layer by layer
        t=worn(flat(top,zz)); c=translate(worn(flat(A,zz+low)),0,-fwd).intersection(box(x0-.3,8,x1+.3,13)); q=c if not c.is_empty else None
        if q is None: continue
        r=t.intersection(box(x1-.3,9,x1+1.5,13)); edge=r.bounds[1] if not r.is_empty else 99; e=q.bounds[3]-edge; e0=max(e0,e); s=e-yld-ROUND/3
        if s>0: area+=s*.2; h+=.2
    R2=2*ROUND; a=np.arcsin(np.clip((R2-e0)/R2,0,1)); f=area*60 if h>=1 else SPRING*max(e0,0)/max(np.tan(a),.03)
    say(f>=30,f'hold toward UNLOCK: {e0:.2f} mm behind the wall, can give way {yld:.2f} to the front: '+(f'{area:.1f} mm2 of plastic stay in the way, {h:.1f} high: {f:.0f} N' if h>=1 else f'nothing solid is left, only the spring: slips at {f:.1f} N'))
    b=flat(bar,1.); c=flat(C,.7); bad=[]
    for x,y0,y1 in edges(b):
        if y1-y0<.4: continue
        under=c.intersection(box(x-.9,y0,x-.8,y1)).area/.1/(y1-y0); later=max(c.intersection(box(x+s,y0,x+s+.1,y1)).area/.1/(y1-y0) for s in np.arange(-.8,12.8,.2))
        if under<.3 and later>.3: bad.append(round(x,1))
    say(not bad,f'edges of the bar that come down on the cover\'s rim on the way to UNLOCK: {bad or "none"}')
    c=max([v(mv(bar,s,dy,-.35),A+A2) for s in np.arange(-.8,12.81,.4) for dy in(-.3,.3)]+[v(mv(fr,dx,dy,h-.1),A+A2) for h in np.arange(0,2.61,.2) for dx in(-.4,.4) for dy in(-.3,.3)]); say(c<.01,f'bar and frame against the catches, over their whole way with all their play: {c:.2f} mm3')
    a=(v(mv(body,-way(body,top,(-1,0,0))-.3,0,0),top)-v(mv(body,-way(body,top,(-1,0,0))-.1,0,0),top))/.2; say(a>=5,f'toward LOCK its hooks stand on {a:.1f} mm2')
    if not PLANT:
        kr1,h0,hn,two,kh,kh2=num[4:]; d=body+bent(A,kr1,h0+10.9,kh+.1)+bent(A2,hn-12.6,hn+5.95,kh2+.1); E=top+mv(bar,12,0,.03)+fr+P['slider']
        q=min(max(v(mv(d,x,0,-k),E) for k in np.arange(0,6,.25)) for x in(5.5,5.6)); r=max(v(mv(d,x,0,0),E) for x in np.arange(0,5.61,.4)); s=v(mv(d,5.55,0,-.01),P['walls']); say(q<.05 and r<.05 and s<.05,f'in from below, blocks bent down: straight up {q:.2f}, slid home {r:.2f}, cabinet sides {s:.2f} mm3 in the way')
        n=way(C,top,(1,0,0)); say(n<=.25,f'at home it can go {n:.2f} toward UNLOCK')
        if two: n=way(body+A2,top,(1,0,0),7); g=way(mv(body,n+.3,0,0),top,(0,0,-1)); say(n<3.5 and g<.3,f'the main catch loose: stops after {n:.1f}, hangs {g:.2f} lower, no more')
        else: o.append((None,f'{w} wide: no second catch (no bay for it in the top)'))
    lo=C.bounding_box()[2]; say(lo>-.101 and len(C.decompose())==1,f'lowest {lo:.2f}, {len(C.decompose())} body'); return o
if __name__=='__main__':
    bad=0
    with ThreadPoolExecutor(2) as e:
        for o in e.map(one,[int(x) for x in sys.argv[1:]] or [3,4,5,6,7]):
            for ok,t in o: bad+=ok is False; print('    ' if ok is None else 'ok  ' if ok else 'BAD ',t)
    print('check_cover:','all good' if not bad else f'{bad} BAD'); sys.exit(1 if bad else 0)
