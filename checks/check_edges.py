# 19. Every edge of every cabinet panel against every other edge, joined as a corner (both inner faces inside), at every place along it: which wrong ones go home and hold, and where do the others stop?
#     check_edges.py [SET ...]     FAT=-0.15: parts printed thin     ALL=1: list also what is stopped nearest
# Corner poses only (the ones that look plausible in the hand); all other poses: pose_search.sh.
# home = less than HOME mm3 of solid in the way with the parts together; hold = pulled 1.25 or 2 mm along either way out, resting hooks are in the way (mm3), and at home they are not crushed (PRESS).
from check_common import *
FT=float(os.environ.get('FAT','0')); HOME=2.; PRESS=5.; AXP={'cabinet_side_left':0,'cabinet_side_right':0,'cabinet_top':2,'cabinet_bottom':2,'cabinet_back':1}
def edges(s):       # name: (part, a point on the edge's line (inner faces' corner), outward v, inner normal n, length range along u)
    n=numbers(s)['cab']; x0,x1,z0,z1=INNER(s); y1=BY(s); X,Y,Z=np.eye(3)
    return {'left.top':('cabinet_side_left',(x0,0,z1),Z,X),'left.bottom':('cabinet_side_left',(x0,0,z0),-Z,X),'left.rear':('cabinet_side_left',(x0,y1,0),Y,X),
            'right.top':('cabinet_side_right',(x1,0,z1),Z,-X),'right.bottom':('cabinet_side_right',(x1,0,z0),-Z,-X),'right.rear':('cabinet_side_right',(x1,y1,0),Y,-X),
            'top.left':('cabinet_top',(x0,0,z1),-X,-Z),'top.right':('cabinet_top',(x1,0,z1),X,-Z),'top.rear':('cabinet_top',(0,y1,z1),Y,-Z),
            'bottom.left':('cabinet_bottom',(x0,0,z0),-X,Z),'bottom.right':('cabinet_bottom',(x1,0,z0),X,Z),'bottom.rear':('cabinet_bottom',(0,y1,z0),Y,Z),
            'back.left':('cabinet_back',(x0,y1,0),-X,-Y),'back.right':('cabinet_back',(x1,y1,0),X,-Y),'back.top':('cabinet_back',(0,y1,z1),Z,-Y),'back.bottom':('cabinet_back',(0,y1,z0),-Z,-Y)}
RIGHT={frozenset(x) for x in(('left.top','top.left'),('left.bottom','bottom.left'),('left.rear','back.left'),('right.top','top.right'),('right.bottom','bottom.right'),('right.rear','back.right'),('back.top','top.rear'),('back.bottom','bottom.rear'))}
import functools
@functools.lru_cache(None)
def dims(s):
    f=f"{bld.N}/cache/edg_{hashlib.sha1((HASH+'|'.join(bld.defs(s))).encode()).hexdigest()[:14]}.echo"
    if not os.path.exists(f): bld.scad(sum([['-D',x] for x in bld.defs(s)],[]),f,os.path.dirname(os.path.abspath(__file__))+'/edge_dims.scad',quiet=True)
    return json.loads(re.search(r'DIM = (\[.*\])',open(f).read()).group(1))
def INNER(s): d=dims(s); return d[0]+d[2],d[1]-d[2],d[3],d[4]
def BY(s): return dims(s)[5]
def frame(e): p,o,v,n=e; return np.column_stack([np.cross(v,n),v,n]),np.array(o,float)
SHY=.1                  # solids are drawn this much smaller all round, so that faces that only touch do not count
H=.25; NV=76; NW=76         # raster: cells of 0.25 mm; v from -9.5 to 9.5, w from -9.5 to 9.5 (the same, as the other panel is turned by a right angle)
from PIL import Image,ImageDraw
def draw(cs,u0,nu,k=2):
    im=Image.new('L',(nu*k,NV*k),0); d=ImageDraw.Draw(im); ar=lambda p:np.sum(p[:,0]*np.roll(p[:,1],-1)-np.roll(p[:,0],-1)*p[:,1])
    for p in sorted([np.asarray(p,float) for p in cs.to_polygons()],key=lambda p:-abs(ar(p))): d.polygon([tuple(v) for v in (p-[u0,-9.5])*k/H-.5],fill=1 if ar(p)>0 else 0)
    return np.asarray(im,np.float32).reshape(NV,k,nu,k).mean((1,3))
def strip(s,name,force=False):  # the edge in its own frame (u along, v out, w = towards the inside) as cells: solid without hooks, and its hooks at rest; and where u starts
    f=f"{bld.N}/cache/strip_{hashlib.sha1((HASH+'|'.join(bld.defs(s))+name+str(FT)+'5').encode()).hexdigest()[:16]}.npz"
    if os.path.exists(f): z=np.load(f); return z['a'],z['h'],float(z['u'])
    from map import hooked
    e=edges(s)[name]; M,o=frame(e); A=np.c_[M.T,-M.T@o]; r=[]; m=[bld.man(hooked(s,e[0],hm)).transform(A) for hm in(1,2)]; b=m[0].bounding_box(); u0=np.floor(b[0])-2; nu=int(np.ceil(b[3]-u0)+2)*int(1/H)
    for x in m:
        g=np.zeros((nu,NV,NW),np.float32)
        for k in range(NW):
            w=-9.5+(k+.5)*H; c=x.slice(w)
            c=c.offset(FT-(SHY if x is m[0] else 0),m3.JoinType.Miter,2.,24)      # both print flat, their inner normal upright: a printed outline is a cut at one w
            c=c^m3.CrossSection.square((nu*H,19.)).translate((u0,-9.5))
            if c.area()>1e-6: g[:,:,k]=draw(c,u0,nu).T
        r.append((g>.5).astype(np.float32))
    np.savez_compressed(f,a=r[0],h=r[1],u=u0); return r[0],r[1],u0
# B's frame seen from A: v_B = -n_A, n_B = -v_A, u_B = -u_A. So B's cell (u,v,w) lies at (x-u, -w, -v)
def corr(a,b,dv=0.,dn=0.):      # overlap in mm3 for every shift x; B moved by dv along A's v and by dn along A's n
    b=b[:,::-1,::-1].transpose(0,2,1); i,j=int(round(dv/H)),int(round(dn/H)); c=np.zeros_like(b)
    I=lambda n,d:(slice(max(0,d),min(n,n+d)),slice(max(0,-d),min(n,n-d)))
    (p,q),(r,t)=I(NV,i),I(NW,j); c[:,p,r]=b[:,q,t]
    n=1
    while n<len(a)+len(b): n*=2
    use=(a.any(0)&c.any(0)); 
    if not use.any(): return np.zeros(len(a)+len(b)-1)
    return np.fft.irfft((np.fft.rfft(a[:,use],n,axis=0)*np.fft.rfft(c[:,use],n,axis=0)).sum(1),n)[:len(a)+len(b)-1]*H**3
OUT=(1.25,2.)
def pair(a):
    s,n1,n2=a; A,HA,ua=strip(s,n1); B,HB,ub=strip(s,n2); x=ua+ub+(np.arange(len(A)+len(B)-1)+1)*H; right=frozenset((n1,n2)) in RIGHT
    ok=(x>ua+ub+20)&(x<x[-1]-20); best=np.full(len(x),1e9); hk=np.full(len(x),1e9); W=((0,0),(.5,0),(0,.5))
    for k,(dv,dn) in enumerate(W):
        v=corr(A,B,dv,dn); h=corr(A+HA,B+HB,dv,dn)-v; m=v+h<best+hk; best[m]=v[m]; hk[m]=h[m]
    hold=np.full(len(x),1e9); each=[]
    for d in((1,0),(0,1)):         # the two ways out: the most a resting hook meets, without what the solids meet
        h=np.zeros(len(x))
        for t in OUT:
            q=corr(A+HA,B+HB,d[0]*t,d[1]*t)-corr(A,B,d[0]*t,d[1]*t); h=np.maximum(h,q)
        each.append(h); hold=np.minimum(hold,h)
    hold=hold-hk; good=ok&(best<HOME)&(hk<PRESS)&(hold>3.); L=[]; i=0
    while i<len(x):
        if good[i]:
            j=i
            while j+1<len(x) and good[j+1]: j+=1
            k=i+int(np.argmax(hold[i:j+1])); L.append((round(float(hold[k]),1),round(float(x[k]),2),round(float(best[k]),1),[round(float(z[k]),1) for z in each])); i=j
        i+=1
    # stopped ones: where resting hooks would hold but for what is in the way there (what a key has to be good for): solid, or only the hooks themselves crushed (weak)
    st=ok&(hold>3.)&~good&(abs(x)>6 if right else True); S=sorted((round(float(best[k]),1),round(float(hk[k]),1),round(float(hold[k]),1),round(float(x[k]),2)) for k in np.nonzero(st)[0]); return s,n1,n2,right,L,S[:2]
def prep(a): return len(strip(*a)[0])
if __name__=='__main__':
    O=Out('check_edges'+(f'_fat{FT}' if FT else '')); J=[]
    for s in sets(sys.argv[1:]): E=list(edges(s)); dims(s); J+=[(s,a,b) for i,a in enumerate(E) for b in E[i+1:] if a.split('.')[0]!=b.split('.')[0]]
    list(work('check_edges','prep',[(s,e) for s in sets(sys.argv[1:]) for e in edges(s)]))
    tot={}
    for s,a,b,right,H,near in work('check_edges','pair',J):
        c=tot.setdefault(s,[0,0,0])
        if right:
            ok=any(abs(h[1])<1. for h in H); c[0]+=ok; W=[h for h in H if abs(h[1])>=1.]
            if not ok: O(False,f'{s}: {a} on {b}: the right joint is not found {H}')
        else: W=H
        c[1]+=len(W)
        if W: O(False,f'{s}: {a} on {b}'+(' (the right edge, shifted)' if right else '')+': goes home and holds at '+'; '.join(f'shift {h[1]:g}: hold {h[0]} mm3 (ways out {h[3]})' for h in W))
        elif os.environ.get('ALL'): print(f'   {s}: {a} on {b}: nothing goes home; least in the way (solid mm3, hooks mm3, hold, shift) {near}')
    for s,c in tot.items(): O(c[0]==8 and c[1]==0,f'{s}: right joints found {c[0]} of 8; wrong places that go home and hold: {c[1]}')
    sys.exit(O.end()>0)
