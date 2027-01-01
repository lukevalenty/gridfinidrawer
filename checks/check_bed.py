"""Does every part hold on the bed until it is one piece? check_bed.py [NAME]      NAME: only the parts with that in their name. JOBS=3
Every kind of part the model makes, as it prints (the list of configurator/tests/cantilever_test.py, and every width of the lock). Its lowest layer may fall into separate islands that are joined higher up. One that is narrower than 3 mm
or smaller than 40 mm2 and stays alone for more than three layers comes off: on 31 December 2026 a latch whose hook began as a strip of 1.3 x 23 mm lost it on all 12 copies, with a clean plate and glue. KNOWN: printed, and it held.
Shape only, on a grid of 0.1 mm, in layers of 0.2; the slicer's lines may cut an island in two.      PLANT=strip: the cover's latch the other way up; must give BAD
Needs the desktop OpenSCAD and node; Python with numpy, scipy, pillow, trimesh and manifold3d."""
import hashlib,json,math,os,re,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor,ProcessPoolExecutor
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(os.environ.get('MODEL',HERE+'/../model/gridfinidrawer.scad')); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); JOBS=int(os.environ.get('JOBS','3'))
P,SMALL,NARROW,LOW=.1,40.,3.,.61      # grid, mm2, mm, mm
KNOWN=[      # the part, what an island may look like there, why
 (r'.*',lambda q:q['joins'] and q['joins']<=.81 and q['long']<=10.5 and q['area']<=32,'between the lines of numbers and words, cut 0.6 deep into the bed side'),
 (r'lock_bar',lambda q:q['joins'] and q['joins']<=1.41 and (q['mean']>=2.4 or q['area']<2),'feet of the lock bar: printed 3 and 5 wide, 29 and 30 December 2026'),
 (r'lock.*cabinet_top',lambda q:q['joins'] and q['joins']<=6.01 and q['long']<=9 and q['mean']>=1.4,'posts and blocks under the lock: the same two prints'),
 (r'(low|one layer|slim).*drawer_body',lambda q:q['joins'] and q['joins']<=3.41 and q['long']<=7.5,'ends of the squeeze pads: the pencil drawers, December 2026'),
 (r'base_foot$',lambda q:q['area']>=50,'printed in TPU, January 2027; in PLA not yet'),
 (r'base_shim$',lambda q:q['top']<=.81,'a flat shim, lower than its own line is wide')]
def islands(m,zmax=12.):
    b=m.bounding_box(); o=np.array([b[0]-1,b[1]-1]); n=[int(math.ceil((b[i+3]-b[i]+2)/P)) for i in(0,1)]; Z=[round(.2*(i+1),1) for i in range(int(min(zmax,b[5]-b[2])/.2+.5))]
    def img(z):
        im=Image.new('1',(n[0],n[1]),0); d=ImageDraw.Draw(im); ar=lambda p:float(np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1]))
        for a,p in sorted(((ar(p),p) for p in((np.asarray(q)-o)/P for q in m.slice(b[2]+z-.1).to_polygons())),key=lambda t:-abs(t[0])): d.polygon([tuple(v) for v in p],fill=int(a>0))
        return np.asarray(im)
    lab,c=nd.label(img(Z[0]),np.ones((3,3))); box=nd.find_objects(lab); area=np.bincount(lab.ravel())*P*P; out=[]
    for i in range(1,c+1):
        if area[i]<.4: continue
        s=box[i-1]; h=[(t.stop-t.start)*P for t in s]; l=math.hypot(*h) if area[i]<.5*h[0]*h[1] else max(h)
        out.append(dict(i=i,at=[round(float(o[1-k]+(s[k].start+s[k].stop)/2*P),1) for k in(1,0)],area=round(float(area[i]),1),wide=round(float(2*nd.distance_transform_edt(np.pad(lab[s]==i,1)).max()*P),1),long=round(float(l),1),mean=round(float(area[i]/l),2),joins=None,top=Z[0]))
    prev,own=lab,np.arange(c+1)      # own: which island of the lowest layer a patch belongs to
    for z in Z[1:]:
        if all(q['joins'] for q in out if q['area']<SMALL or q['wide']<NARROW): break
        l,k=nd.label(img(z),np.ones((3,3))); new=np.zeros(k+1,int); hit=(l>0)&(prev>0); D={}
        for a,g in (np.unique(np.stack([l[hit],own[prev[hit]]],1),axis=0) if hit.any() else []):
            if g: D.setdefault(int(a),set()).add(int(g))
        for a,s in D.items():
            new[a]=min(s)
            for q in out:
                if q['i'] in s and q['joins'] is None: q['top']=z; q['joins']=z if len(s)>1 else None
        prev,own=l,new
    return out
def weak(q,name):
    if q['area']>=SMALL and q['wide']>=NARROW or (q['joins'] or q['top'])<=LOW: return None
    if any(re.search(n,name) and ok(q) for n,ok,_ in KNOWN): return None
    return f"{q['wide']} mm wide, {q['long']} long, {q['area']} mm2 at {q['at']}, "+(f"alone until {q['joins']} mm up" if q['joins'] else f"{q['top']} mm high and more, nothing else holds it")
def measure(f):
    import trimesh,manifold3d as m3
    t=trimesh.load(f); return islands(m3.Manifold(m3.Mesh(np.asarray(t.vertices,np.float32),np.asarray(t.faces,np.uint32))))
def parts():
    t=HERE+'/../configurator/tests/'; s=open(t+'cantilever_test.py').read(); G=dict(HERE=os.path.abspath(t),json=json,subprocess=subprocess); exec(s[s.index('def parts():'):s.index('# what came out before is kept')],G); out=G['parts']()
    for w in(3,4,5,6,7): out+=[(f'lock {w} wide: {p}',dict(grid_width=w,grid_depth=4,num_drawers=3,drawer_bin_units=[6,4,8],drawer_lock='blade',part=p,print_layout=True)) for p in('cabinet_top','lock_bar','lock_cover','lock_portal')]
    return out
def main():
    only=' '.join(sys.argv[1:]); L=[q for q in parts() if only in q[0]]
    if os.environ.get('PLANT')=='strip': L=[('planted: latch',dict(rc_part='none',grid_width=4,grid_depth=4,bin_units=7,_file='roll_cover.scad',_code='cv_latch();'))]
    with tempfile.TemporaryDirectory(prefix='gfd-bed-') as d:
        def stl(q):
            n,k=q; f=f'{d}/{hashlib.sha1(json.dumps(k,sort_keys=True).encode()).hexdigest()}'; open(f+'.scad','w').write(f'include <{os.path.join(os.path.dirname(MODEL),k.get("_file",os.path.basename(MODEL)))}>\n'+''.join(f'{a}={json.dumps(v)};\n' for a,v in k.items() if a[0]!='_')+k.get('_code',''))
            subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',f+'.stl',f+'.scad'],capture_output=True); return n,f+'.stl'
        with ThreadPoolExecutor(JOBS) as e: made=[(n,f) for n,f in e.map(stl,L) if os.path.exists(f) and os.path.getsize(f)>200]
        S={}
        for n,f in made: S.setdefault(hashlib.sha1(open(f,'rb').read()).hexdigest(),(f,[]))[1].append(n)
        with ProcessPoolExecutor(JOBS) as e: R=list(e.map(measure,[f for f,_ in S.values()]))
    bad=0
    for (f,names),r in zip(S.values(),R):
        W=[w for w in(weak(q,names[0]) for q in r) if w]; bad+=bool(W)
        for w in W[:4]: print(f'{names[0]}: {w} BAD')
    print(f'check_bed: {len(made)} parts, {len(S)} different, '+(f'{bad} BAD' if bad else 'every one holds on the bed')); sys.exit(1 if bad or not made else 0)
if __name__=='__main__': main()
