"""Is there enough plastic over every hollow in the cabinet's top, and does nothing thin stand free in it?   roof_test.py [MODEL.scad]      Needs the desktop OpenSCAD.
Why: the first cabinet top 5 wide with a lock spring (30 December 2026) had stripes on its visible side, and a little post beside the lock bar broke off in the hand.
  The stripes: gaps between ceiling strips, 0.5 under the top. The next layer had to close them, and at rounded edges the slicer laid its threads along the gaps instead of across.
    So: at least 1.0 (five layers) over every hollow; 0.6 under an engraved mark. Slits narrower than 0.8 do not count: whichever way a layer runs, it lies on both their edges.
  The post: 4 x 1.5 and 5.8 long, half a kilogram at its end was enough (4.4 N by this reckoning). So: whatever stands alone on the bed and grows into the part further up takes 8 N at its end, from any side.
"""
import json,math,os,struct,subprocess,sys,tempfile
from concurrent.futures import ProcessPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
H=7.5; LEAST=1.0; MARK=0.6; STEP=0.4; HOLD=8.; BOND=25.      # the panel; BOND: what the layers hold on each other in MPa, on the careful side (35 in the data sheet of PLA Basic)
base=dict(grid_depth=2,num_drawers=1,drawer_bin_units=[6],covered_drawers=True,drawer_lock='blade',part='cabinet_top',print_layout=True)
JOBS=[(f'lock spring, {w} wide',dict(base,grid_width=w,lock_type='spring')) for w in(3,4,5,6,7)]
JOBS+=[('lock spring, 5 wide, rounded, carry handle',dict(base,grid_width=5,grid_depth=4,lock_type='spring',safe_edges=True,carry_handle=True)),('lock spring, 3 wide, rounded, marks in a second color',dict(base,grid_width=3,lock_type='spring',safe_edges=True,lock_marks='inlay'))]
JOBS+=[('lock with a click, 4 wide',dict(base,grid_width=4,lock_type='click')),('lock with a click, 5 wide, rounded, carry handle',dict(base,grid_width=5,grid_depth=4,lock_type='click',safe_edges=True,carry_handle=True)),('lock with a click, 7 wide',dict(base,grid_width=7,lock_type='click'))]
def columns(T):
    """{column: [(height, 1 the solid ends / 0 it begins)]}, lines STEP apart"""
    C={}
    for a,b,c in T:
        nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]); ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]); nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(nz)<1e-9: continue
        P=[(p[0]/STEP,p[1]/STEP) for p in(a,b,c)]
        for j in range(math.ceil(min(p[1] for p in P)-.0171),math.floor(max(p[1] for p in P)-.0171)+1):
            y=j+.0171; X=[]
            for i in range(3):
                p,q=P[i],P[i-1]
                if (p[1]<=y)!=(q[1]<=y):
                    if p>q: p,q=q,p
                    X.append(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))
            if len(X)==2:
                for i in range(math.ceil(min(X)-.0137),math.ceil(max(X)-.0137)): C.setdefault((i,j),[]).append((a[2]-(nx*((i+.0137)*STEP-a[0])+ny*(y*STEP-a[1]))/nz,1 if nz>0 else 0))
    return C
def patches(S):      # neighbours together, only where it is at least three lines wide both ways
    S={(i+a,j+b) for i,j in S if all((i+a,j+b) in S for a in(-1,0,1) for b in(-1,0,1)) for a in(-1,0,1) for b in(-1,0,1)}; out=[]
    while S:
        Q=[S.pop()]; P=list(Q)
        while Q:
            i,j=Q.pop()
            for q in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if q in S: S.remove(q); Q.append(q); P.append(q)
        out.append(P)
    return out
def loops(T,z):      # the section at z as closed lines, round solid one way (area above 0), round holes the other way
    N={}
    for t in T:
        p=[]
        for i in range(3):
            a,b=t[i],t[i-1]
            if (a[2]<z)!=(b[2]<z):
                up=a[2]<z      # (the edge upward or downward: which end of the line this is)
                if a>b: a,b=b,a
                k=(z-a[2])/(b[2]-a[2]); p.append((up,(round(a[0]+k*(b[0]-a[0]),4),round(a[1]+k*(b[1]-a[1]),4))))
        if len(p)==2 and p[0][1]!=p[1][1]: p.sort(reverse=True); N.setdefault(p[0][1],[]).append(p[1][1])
    out=[]
    while N:
        s=next(iter(N)); q=s; L=[]
        while q in N:
            L.append(q); n=N[q].pop()
            if not N[q]: del N[q]
            q=n
            if q==s: break
        if len(L)>2: out.append(L)
    return out
def section(L):      # area, middle, the resistance to bending in the weakest direction
    A=X=Y=xx=yy=xy=0
    for (a,b),(c,d) in zip(L,L[1:]+L[:1]): k=a*d-c*b; A+=k/2; X+=(a+c)*k/6; Y+=(b+d)*k/6; xx+=(a*a+a*c+c*c)*k/12; yy+=(b*b+b*d+d*d)*k/12; xy+=(a*d+2*a*b+2*c*d+c*b)*k/24
    if abs(A)<1e-6: return 0,(0,0),0
    X/=A; Y/=A; s=1 if A>0 else -1; xx=s*(xx-A*X*X); yy=s*(yy-A*Y*Y); xy=s*(xy-A*X*Y); D=xx*yy-xy*xy
    return A,(X,Y),D/max(math.hypot(yy*(p-X)-xy*(q-Y),xx*(q-Y)-xy*(p-X)) for p,q in L) if D>1e-9 else 0
def inside(p,L): return sum((a[1]<=p[1])!=(b[1]<=p[1]) and p[0]<a[0]+(p[1]-a[1])/(b[1]-a[1])*(b[0]-a[0]) for a,b in zip(L,L[1:]+L[:1]))%2==1
def body(T):      # the panel alone, without what lies loose in it
    up={}
    def root(a):
        while up.setdefault(a,a)!=a: up[a]=up[up[a]]; a=up[a]
        return a
    for a,b,c in T: up[root(a)]=root(b); up[root(b)]=root(c)
    G={}
    for t in T: G.setdefault(root(t[0]),[]).append(t)
    return max(G.values(),key=lambda G:max(p[0] for t in G for p in t)-min(p[0] for t in G for p in t))
def job(q):
    name,d=q
    with tempfile.TemporaryDirectory(prefix='gfd-roof-') as t:
        open(t+'/a.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items())); r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',t+'/a.stl',t+'/a.scad'],capture_output=True,text=True)
        if not os.path.exists(t+'/a.stl'): return name,[],[],([e for e in r.stderr.split('\n') if 'ERROR' in e] or [r.stderr[-300:]])[0]
        b=open(t+'/a.stl','rb').read()
    T=[(v[3:6],v[6:9],v[9:12]) for v in struct.iter_unpack('<12fH',b[84:])]; thin={}; bad=[]; posts=[]
    for k,E in columns(T).items():
        E.sort(); z,u=E[-1]; m=abs(z-H)<.01 or lk(d) and abs(z-H+.5)<.01
        if u and m and len(E)>1:
            g=z-E[-2][0]; need=LEAST if abs(z-H)<.01 else MARK
            if g<need-.01: thin[k]=g
    for P in patches(set(thin)): bad.append((round(min(thin.get(k,9) for k in P),2),round(len(P)*STEP*STEP),*(round(f(k[i] for k in P)*STEP) for i in(0,1) for f in(min,max))))
    M=body(T); done=[]
    for i in range(34):      # from the top of the hollows down: a little island in the section that is part of the panel stands free from here to the bed
        z=6.9-.2*i
        if z<1: break      # (what is lower than this: the middles of the letters in the name, two layers high)
        S=[(L,*section(L)) for L in loops(M,z)]; outer=[s for s in S if s[1]>0]
        for L,A,c,W in outer:
            if .5<A<60 and not any(c0 is not c and inside(c,L0) and A0>A and not any(A1<0 and inside(c,L1) for L1,A1,_,_ in S) for L0,A0,c0,_ in outer): posts.append((round(BOND*W/z,1),round(z,1),round(A,1),round(c[0]),round(c[1])))
    worst={}
    for p in posts:
        k=next((k for k in worst if abs(k[0]-p[3])<=2 and abs(k[1]-p[4])<=2),(p[3],p[4])); worst[k]=min(worst.get(k,p),p)
    return name,bad,sorted(worst.values()),''
def lk(d): return d.get('lock_marks')!='inlay'
if __name__=='__main__':
    with ProcessPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(job,JOBS))
    n=0
    for name,bad,posts,why in R:
        if why: n+=1; print('CANNOT MEASURE',name,why); continue
        for g,a,x0,x1,y0,y1 in bad: n+=1; print(f'THIN ROOF  {name}: {g:.2f} over a hollow, {a} mm2 at x {x0} to {x1}, y {y0} to {y1}')
        for f,z,a,x,y in posts:
            if f<HOLD: n+=1; print(f'WEAK POST  {name}: at ({x}, {y}) {f} N at its end break it at height {z} (area {a} mm2)')
        if os.environ.get('ALL'): print('ok' if not bad else '',name,'posts (N at the end, height, area, x, y):',posts)
    print(f'{len(R)} cabinet tops, {n} places with too little plastic'); sys.exit(1 if n else 0)
