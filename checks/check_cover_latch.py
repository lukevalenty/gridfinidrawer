"""The latches of the sliding cover (model/lib/cover_latch.scad), cut through at four places and measured.   check_cover_latch.py
  - the latch stays in the cover's edge at every angle but the one at which it is put in and taken out, and it can be taken out there
  - open it hangs just above the bins, and it stands up against the edge when a thumb pushes
  - shut, a pull at the cover presses it down, whatever the friction: nothing but solid plastic holds
  - it turns far enough to let the cover go
And the front of that drawer: what the page draws is what is printed.
Each as it is drawn, and as printers make it: every face 0.1 mm too thin, every corner 0.2 mm round; and every face 0.05 mm too fat. All play is used up in the worst direction.
PLANT=slope (a shallow catch that leans outward) or PLANT=mouth (a wide mouth for the pins) has to give BAD.
Needs the desktop OpenSCAD; Python with numpy, scipy, shapely, trimesh and manifold3d."""
import math,os,subprocess,sys,tempfile
import numpy as np, trimesh, manifold3d as m3
from scipy import ndimage as nd
from scipy.signal import fftconvolve
from shapely import affinity as A, contains_xy
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
MODEL=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../model/roll_cover.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
U,V=6.8,1.4; H=.05; PLANT={'slope':'cv_rt=[1.0,0.7]; cv_ry=[-2.25,-1.6];','mouth':'cv_b=1.3;'}.get(os.environ.get('PLANT'),'')
CODE={'latch':'cv_latch();','edge':'translate([-tb_x,0,0]) edge_bar();','front':'translate([-tb_x,0,c_tt/2-z_tt]) front();'}
def build(d,over='',code=CODE):
    M={}
    for n,c in code.items():
        f=f'{d}/{n}'; open(f+'.scad','w').write(f'include <{MODEL}>\nrc_part="none";grid_width=4;grid_depth=4;bin_units=7;covered_drawers=false;low_drawers=false;label_holder=false;assembly_marks=false;{over}\n{c}')
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',f+'.stl',f+'.scad'],capture_output=True,text=True); assert os.path.exists(f+'.stl'),r.stderr[-500:]
        t=trimesh.load(f+'.stl'); M[n]=m3.Manifold(m3.Mesh(np.asarray(t.vertices,np.float32),np.asarray(t.faces,np.uint32)))
    return M
def cut(m,x):          # at x; the frame is the latch's axis, y to the rear, z up
    P=[np.array(p)-[U,V] for p in m.transform([[0,1,0,0],[0,0,1,0],[1,0,0,0]]).slice(x).to_polygons()]; ar=lambda p:np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])
    s=unary_union([Polygon(p).buffer(0) for p in P if ar(p)>0]); h=[Polygon(p).buffer(0) for p in P if ar(p)<0]; return (s.difference(unary_union(h)) if h else s).intersection(box(-17,-17,12,9))
def made(s,e,r): s=s.buffer(e,join_style=2); return s.buffer(-r).buffer(r) if r else s
rot=lambda p,a:A.rotate(p,-a,origin=(0,0))
def grid(p,x0,y0,nx,ny): X,Y=np.meshgrid(x0+np.arange(nx)*H,y0+np.arange(ny)*H,indexing='ij'); return contains_xy(p,X,Y).astype(float)
def room(Ls,Es,angs,R=(-1,1,-1.2,4.2)):        # where the latch can be: [angle][to the rear][up]
    nx=int(round((R[1]-R[0])/H))+1; ny=int(round((R[3]-R[2])/H))+1; F=np.ones((len(angs),nx,ny),bool)
    for i,a in enumerate(angs):
        for L,E in zip(Ls,Es):
            q=rot(L,a).buffer(-.02); b=[math.floor(v/H)*H for v in q.bounds]; w,h=int((b[2]-b[0])/H)+2,int((b[3]-b[1])/H)+2
            F[i]&=fftconvolve(grid(E,R[0]+b[0],R[2]+b[1],nx+w-1,ny+h-1),grid(q,b[0],b[1],w,h)[::-1,::-1],mode='valid')[:nx,:ny]<.5
    lab,n=nd.label(F,np.ones((3,3,3))); z=(angs.index(2),int(round(-R[0]/H)),int(round(-R[2]/H))); return lab==lab[z] if lab[z] else None,z[1],z[2]
def check(M,name):
    bad=[]
    for what,e,r in(('as drawn',0,0),('0.1 thin, corners 0.2 round',-.1,.2),('0.05 fat',.05,0)):
        C={n:{x:made(cut(M[n],x),e,r) for x in((0,13.6,16) if n!='front' else (0,))} for n in M}; angs=list(range(-10,107,3)); angs=[a for a in angs]; angs=[a if a!=angs[4] else 2 for a in angs]
        S,X0,Z0=room([C['latch'][x] for x in(16,0,13.6)],[C['edge'][x] for x in(16,0,13.6)],angs)
        if S is None: bad.append(f'{what}: it does not fit'); continue
        home=S[:,:,Z0-6:Z0+7].any((1,2)); a=[q for q,h in zip(angs,home) if h]; away=[]
        for i,q in enumerate(angs):        # straight away from its seat at this angle, in any direction
            l,n=nd.label(S[i],np.ones((3,3))); 
            if (np.intersect1d(np.unique(l[:,Z0-6:Z0+7]),np.unique(l[:,-3:]))>0).any(): away.append(q)
        if not S[:,:,-3:].any(): bad.append(f'{what}: it cannot be taken out')
        if away and away[0]<28: bad.append(f'{what}: it can come out at {away[0]} degrees')
        low=min(p[1] for q in(0,13.6) for g in getattr(rot(C["latch"][q],a[0]),'geoms',[rot(C["latch"][q],a[0])]) for p in g.exterior.coords)+V
        if low<-1.7: bad.append(f'{what}: hanging, it reaches {low:.2f} mm down: the bins begin at -1.7')
        if not 85<=a[-1]<=105: bad.append(f'{what}: it stands up at {a[-1]} degrees')
        # a pull at the cover. The latch is raised as far as the nubs' room lets it (and the pins'), then the cover is drawn back until hook and ridge meet
        L,F=C['latch'][0],C['front'][0]; worst=-9
        for up in(0,.5,1,1.5,2):
            q=rot(L,up)
            for dz in(-.1,0,.2):
                p=A.translate(q,0,dz); hi=next((d for d in np.arange(0,3,.02) if A.translate(p,d,0).intersection(F).area>1e-4),None)
                if hi is None: worst=99; continue
                f=lambda y,z:A.translate(p,hi+.03+y,z).intersection(F).area; t=A.translate(p,hi+.03,0).intersection(F); c=np.array(t.centroid.coords[0])
                n_=-np.array([f(.01,0)-f(-.01,0),f(0,.01)-f(0,-.01)]); n_/=np.linalg.norm(n_); arm=c-np.array([hi+.03,dz]); m=arm[0]*n_[1]-arm[1]*n_[0]      # the front's push on the hook; m > 0: it turns the latch down
                worst=max(worst,-m/abs(n_[0]))
        if worst>0.35: bad.append(f'{what}: a pull of 100 N turns the latch open with {worst*100:.0f} Nmm' if worst<90 else f'{what}: the hook does not meet the ridge')
        print(f'  {name}, {what}: turns from {a[0]} to {a[-1]} degrees, comes out between {(away[0],away[-1]) if away else None}, hangs {-low:.1f} mm down; a pull turns it {"shut" if worst<0 else "open"} with {abs(worst):.2f} mm of lever',flush=True)
    return bad
if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='gfd-latch-') as d:
        bad=check(build(d,PLANT),'cover latch'); D=build(d,code={'drawn':'rc_unit("drawer_face");','printed':'front();'}); v=(D['drawn']-D['printed']).volume()+(D['printed']-D['drawn']).volume()
    print(f'  the front in the page\'s picture and the one that is printed: {v:.1f} mm3 differ')
    if v>.5: bad.append('the page draws something in the front that nobody prints')
    for b in bad: print('  '+b+' BAD')
    print('cover latch: '+(f'{len(bad)} BAD' if bad else 'ok')); sys.exit(1 if bad else 0)
