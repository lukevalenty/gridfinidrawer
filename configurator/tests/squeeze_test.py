"""Can the pads of a drawer without sliders be squeezed, whatever is in the drawer?  squeeze_test.py [MODEL.scad]       Needs the desktop OpenSCAD.
The spring arm at each side carries a hook at its rear end. To let the drawer out, and also to put it in, the hook has to go inward past the rail in the wall. (30 December: a wall between compartments
stood right behind it in drawers 7 deep.) Here the arm's rear end is moved in by so much, and nothing of the drawer may be in its way. All depths, all numbers of compartments one behind the other,
compartments where somebody could put them by hand, lanes, bins that are part of the drawer. In drawers of 8 units and more the whole long post swings with it, in front less than at the hook.
And does that post stand firm enough while it prints? How far its top gives way under 0.5 N to the side: worked out as a beam from the finished part, the bed holds its foot, 15 % infill inside.
Never more than in a drawer of 7 units, which prints well: not at any height, nor half way up.   JOBS=4
"""
import json,os,re,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); T=tempfile.mkdtemp(prefix='gfd-squeeze-')
# w: how far in the hook has to go (2.7 behind the rail, the tooth of low and thin ones 1.35) and a little more
SCAD='''
part="none"; $jm_off=true;
module rear(y) intersection() { children(); translate([-50,y,-50]) cube([1000,1000,500]); }
module moved(w,y) { translate([w,0,0]) rear(y) children(); }
// the arm is bent where it is pressed and straight behind the pad: so much further in per mm toward its end
module swung(w) { s=(cl_py()[0]+cl_py()[1])/2-cl_ya(); k=w*0.5/(s/3+(cl_d()-cl_ya()-s)/2); multmatrix([[1,k,0,w-k*cl_d()],[0,1,0,0],[0,0,1,0],[0,0,0,1]]) children(); }
in_drawer(1) if (!is_undef(ARM)) translate([0,-cl_ya(),-op_z0()]) cl_arm();
  else if (op() && cl_tall()) difference() { intersection() { op_body(); swung(3.3) rear(cl_pf()-1) cl_arm(); } cl_arm(); }
  else if (op()) difference() { intersection() { op_body(); translate([3,0,0]) rear(cl_d()-3) cl_arm(); } cl_arm(); }
  else difference() { intersection() { ol_drawer(); ol_left() translate([1.5,0,0]) rear(wr_d()-3) wr_arm(); } ol_left() wr_arm(); }
'''
base=lambda d,u,**k:dict(grid_width=3,grid_depth=d,num_drawers=2,drawer_bin_units=[6,u],drawer_slides='simple',covered_drawers=True,handle_style='none',**k)
def cross(d,n): return [[],[2,n,'']]
C=[]
for d in range(2,9):
    for n in range(1,min(8,int(d*42/20))+1): C.append((f'{d} deep, {n} compartments behind each other',base(d,6,drawer_bottom='dividers',divider_layouts=cross(d,n))))
for u in (4,5,8,12,20): C.append((f'7 deep, {u} units, 4 behind each other',base(7,u,drawer_bottom='dividers',divider_layouts=cross(7,4))))
for y in range(130,150,4): C.append((f'4 deep, a wall at {y} mm',base(4,6,drawer_bottom='dividers',divider_layouts=[[],[[63],[y],'']])))
C+=[(f'4 deep, a wall at {y} mm, body and front',base(4,6,drawer_bottom='dividers',simple_drawer_build='body_front',divider_layouts=[[],[[63],[y],'']])) for y in (138,142)]
for b in ('gridfinity','flat','pencils','markers'): C.append((f'5 deep, {b}',base(5,6,drawer_bottom=b)))
for u in ('low 2','low 3'):
    for d,n in ((3,1),(3,4),(4,6),(5,8),(6,5),(7,4),(7,9)): C.append((f'{u}, {d} deep, {n} behind each other',base(d,u,drawer_bottoms=['','dividers'],divider_layouts=cross(d,n))))
C.append(('thin',base(4,'one layer')))
TALL=(8,10,12,16,20)
for u in TALL:
    for d,k in ((2,{}),(4,{}),(4,dict(simple_drawer_build='body_front',drawer_bottom='dividers',divider_layouts=cross(4,6))),(7,dict(drawer_bottom='flat',covered_drawers=False))): C.append((f'{u} units, {d} deep, {k.get("drawer_bottom","gridfinity")}',{**base(d,u),**k}))
C.append(('bins as part of it',base(4,6,drawer_bottom='things',drawer_things=[[],[["plain",0,0,3,2,0,[["nx",3],["ny",2]],0],["plain",0,2,3,2,0,[["nx",1],["ny",4]],0]]])))
def one(q):
    i,(name,s)=q; f=f'{T}/{i}'; arm=s.get('ARM'); open(f+'.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in s.items())+SCAD)
    for again in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','off','-o',f+'.off',f+'.scad'],capture_output=True,text=True)
        if r.returncode>=0: break
    wrong=[e for e in re.findall('ERROR.*',r.stderr) if 'top level object is empty' not in e]
    if 'top level object is empty' in r.stderr and not wrong: return name,0,''
    if not os.path.exists(f+'.off'): return name,None,(wrong or [r.stderr])[0][:300]
    if arm: return name,soft(f+'.off'),''
    L=[l.split() for l in open(f+'.off') if l.strip() and l[0]!='#']; h=L[0][1:] or L[1]; L=L[1:] if L[0][1:] else L[2:]; n=int(h[0]); V=[[float(x) for x in l[:3]] for l in L[:n]]; v=0
    for l in L[n:]:
        P=[V[int(x)] for x in l[1:1+int(l[0])]]
        for b,c in zip(P[1:],P[2:]): a=P[0]; v+=(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6
    return name,round(v,1),' '.join(f'{a} {min(p[i] for p in V):.1f}..{max(p[i] for p in V):.1f}' for i,a in enumerate('xyz'))
def soft(f,h=0.5):
    """how far the top gives way, in mm: at the end, and on the way up"""
    L=[l.split() for l in open(f) if l.strip() and l[0]!='#']; q=L[0][1:] or L[1]; L=L[1:] if L[0][1:] else L[2:]; n=int(q[0]); V=[[float(x) for x in l[:3]] for l in L[:n]]; A={}
    for l in L[n:]:      # how thick it is at every point of its side view: where a line across goes out, minus where it goes in
        P=[V[int(x)] for x in l[1:1+int(l[0])]]
        for b,c in zip(P[1:],P[2:]):
            a=P[0]; nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])
            if abs(nx)<1e-9: continue
            ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]); nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
            for j in range(int(min(p[2] for p in(a,b,c))/h-.51),int(max(p[2] for p in(a,b,c))/h+.51)+1):
                z=(j+.5003)*h; X=[p[1]+(z-p[2])/(r[2]-p[2])*(r[1]-p[1]) for p,r in((a,b),(b,c),(c,a)) if (p[2]<=z)!=(r[2]<=z)]
                if len(X)==2:
                    for i in range(int(min(X)/h-.5)-1,int(max(X)/h+.5)+2):
                        y=(i+.4997)*h
                        if min(X)<=y<max(X): A[j,i]=A.get((j,i),0)+(1 if nx>0 else -1)*(a[0]-(ny*(y-a[1])+nz*(z-a[2]))/nx)
    rows={}
    for (j,i),t in A.items():
        if t>.1: rows.setdefault(j,{})[i]=t**3-.85*max(0,t-1.74)**3      # (two walls all round, the rest is mostly air)
    top=max(rows); out=[]
    for H in [*range(int(26/h),top,4),top]:      # printed up to here (over the pad). The push spreads downward at 45 degrees
        lo,hi=min(rows[H]),max(rows[H]); w=0
        for j in range(H,-1,-1): lo-=1; hi+=1; w+=.5*((H-j+.5)*h)**2*12/(3000*max(1e-6,sum(t for i,t in rows[j].items() if lo<=i<=hi))*h)*h
        out.append(w)
    return out[-1],max(out)
C+=[(f'post {u} units, {d} deep',{**base(d,u),'ARM':True}) for d in (2,4) for u in (7,*TALL)]
with ThreadPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(one,enumerate(C)))
bad=0; posts={n:v for n,v,_ in R if n.startswith('post')}; R=[r for r in R if not r[0].startswith('post') or r[1] is None]
for n,v in posts.items():
    if v and posts.get(re.sub(r'post \d+','post 7',n)):
        most=posts[re.sub(r'post \d+','post 7',n)][1]
        if os.environ.get('ALL'): print(n,'gives way %.2f mm, at most %.2f on the way up'%v)
        if v[1]>most+1e-6: bad+=1; print('TOO SOFT  %s: its top gives way %.2f mm, that of 7 units %.2f'%(n,v[1],most))
for name,v,where in R:
    if v is None: bad+=1; print('NO ANSWER',name,where)
    elif v>0.5: bad+=1; print(f'IN THE WAY  {name}: {v} mm3 at {where}')
import shutil; shutil.rmtree(T,ignore_errors=True)
print(f'squeezed: {len(C)-len(posts)} drawers without sliders and {len(posts)} posts, {bad} wrong'); sys.exit(1 if bad else 0)
