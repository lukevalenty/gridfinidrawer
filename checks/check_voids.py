# 3. The thinnest wall between any two hollows of a part, and between a hollow and the outside.   check_voids.py [SET ...]
# Every part is cut into slices along all three axes (0.2 to 0.5 mm apart). In every slice: the least distance through solid between two edges
# that face each other, and between corners of hollows. A wall seen too thin in any slice is at least that thin in space.
# Left out: the hooks' moving pieces, and with REF=/path/to/an/older/model/gridfinidrawer.scad every thin wall which that one has at the same place.
#    PLANT=1: a pocket is planted half a millimetre beside one spring's slot in the top; the wall must be found.
from check_common import *
import subprocess,struct,tempfile
LIM=.8; SEE=1.6; PLANT=os.environ.get('PLANT')
MAIN=os.environ.get('REF')
C=r'''
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{double ax,ay,bx,by;int pr,nx;}E; static E*e;static int n; static double D;
static int*head,*nxt_,*own;static int gw,gh;static double gx,gy,gs;
static double L(int i){return hypot(e[i].bx-e[i].ax,e[i].by-e[i].ay);}
/* is n (unit, from the vertex into the solid) a least-distance direction at the end 'end' of edge i? */
static int vert(int i,int end,double nx,double ny){int in=end?i:e[i].pr,out=end?e[i].nx:i;double l1=L(in),l2=L(out);if(l1<1e-9||l2<1e-9)return 0;
 double t1x=(e[in].bx-e[in].ax)/l1,t1y=(e[in].by-e[in].ay)/l1,t2x=(e[out].bx-e[out].ax)/l2,t2y=(e[out].by-e[out].ay)/l2;
 double s1=-(nx*t1x+ny*t1y),s2=nx*t2x+ny*t2y; if(s1>.12||s2>.12)return 0; return (-t1y*nx+t1x*ny)>.0||(-t2y*nx+t2x*ny)>.0;}
static double ptseg(double px,double py,int j,double*t){double dx=e[j].bx-e[j].ax,dy=e[j].by-e[j].ay,l=dx*dx+dy*dy,u=l>0?((px-e[j].ax)*dx+(py-e[j].ay)*dy)/l:0;u=u<0?0:u>1?1:u;*t=u;return hypot(e[j].ax+u*dx-px,e[j].ay+u*dy-py);}
static int ok(int i,double t,double nx,double ny){double l=L(i);if(l<1e-9)return 0;if(t*l<1e-5)return vert(i,0,nx,ny);if((1-t)*l<1e-5)return vert(i,1,nx,ny);double a=(-(e[i].by-e[i].ay)*nx+(e[i].bx-e[i].ax)*ny)/l;return a>.985;}
static E**A;static int*NN;static int S_;static double H;
static int inside(int s,double x,double y){if(s<0||s>=S_)return 0;E*g=A[s];int c=0;for(int i=0;i<NN[s];i++)if((g[i].ay>y)!=(g[i].by>y)&&x<(g[i].bx-g[i].ax)*(y-g[i].ay)/(g[i].by-g[i].ay)+g[i].ax)c^=1;return c;}
static void out(int s,double px,double py,double qx,double qy,double d){double mx=(px+qx)/2,my=(py+qy)/2,ux=-(qy-py)/d,uy=(qx-px)/d,z=d/2+.12;int k=ceil(z/H);
 if(!inside(s,mx+ux*z,my+uy*z)||!inside(s,mx-ux*z,my-uy*z)||!inside(s-k,mx,my)||!inside(s+k,mx,my))return;double r[6]={s,px,py,qx,qy,d};fwrite(r,8,6,stdout);}
static void pair(int s,int i,int j){double t,d,bd=1e9,bt=0,bu=0;
 d=ptseg(e[i].ax,e[i].ay,j,&t);if(d<bd){bd=d;bt=0;bu=t;} d=ptseg(e[i].bx,e[i].by,j,&t);if(d<bd){bd=d;bt=1;bu=t;}
 d=ptseg(e[j].ax,e[j].ay,i,&t);if(d<bd){bd=d;bt=t;bu=0;} d=ptseg(e[j].bx,e[j].by,i,&t);if(d<bd){bd=d;bt=t;bu=1;}
 if(bd>D||bd<1e-3)return;
 /* parallel edges: the middle of where they face each other */
 double li=L(i),lj=L(j);if(li<1e-9||lj<1e-9)return;double c=((e[i].bx-e[i].ax)*(e[j].bx-e[j].ax)+(e[i].by-e[i].ay)*(e[j].by-e[j].ay))/li/lj;
 if(c<-.9998){double dx=(e[i].bx-e[i].ax)/li,dy=(e[i].by-e[i].ay)/li,a=(e[j].bx-e[i].ax)*dx+(e[j].by-e[i].ay)*dy,b=(e[j].ax-e[i].ax)*dx+(e[j].ay-e[i].ay)*dy;double lo=a>0?a:0,hi=b<li?b:li;
   if(hi-lo>.02){bt=(lo+hi)/2/li;double x=e[i].ax+bt*(e[i].bx-e[i].ax),y=e[i].ay+bt*(e[i].by-e[i].ay);bd=ptseg(x,y,j,&bu);if(bd>D||bd<1e-3)return;}}
 double px=e[i].ax+bt*(e[i].bx-e[i].ax),py=e[i].ay+bt*(e[i].by-e[i].ay),qx=e[j].ax+bu*(e[j].bx-e[j].ax),qy=e[j].ay+bu*(e[j].by-e[j].ay),nx=(qx-px)/bd,ny=(qy-py)/bd;
 if(ok(i,bt,nx,ny)&&ok(j,bu,-nx,-ny)){out(s,px,py,qx,qy,bd);return;}
 /* walls that taper: from the middle of either edge straight across */
 for(int k=0;k<2;k++){int a=k?j:i,b=k?i:j;double la=L(a),mx=(e[a].ax+e[a].bx)/2,my=(e[a].ay+e[a].by)/2,ix=-(e[a].by-e[a].ay)/la,iy=(e[a].bx-e[a].ax)/la,sx=e[b].bx-e[b].ax,sy=e[b].by-e[b].ay;if(c>-.94||la<.15)continue;
  double q=ix*sy-iy*sx;if(fabs(q)<1e-12)continue;double t2=((e[b].ax-mx)*sy-(e[b].ay-my)*sx)/q,u=((e[b].ax-mx)*iy-(e[b].ay-my)*ix)/q;if(t2>1e-3&&t2<D&&u>=0&&u<=1){out(s,mx,my,mx+ix*t2,my+iy*t2,t2);return;}}}
int main(int c,char**v){fread(&S_,4,1,stdin);D=atof(v[1]);H=atof(v[2]);A=calloc(S_,sizeof(E*));NN=calloc(S_,4);
 for(int s=0;s<S_;s++){fread(&n,4,1,stdin);NN[s]=n;A[s]=malloc(sizeof(E)*(n+1));for(int i=0;i<n;i++){fread(&A[s][i].ax,8,4,stdin);fread(&A[s][i].pr,4,2,stdin);}}
 for(int s=0;s<S_;s++){n=NN[s];e=A[s];
 if(n){double x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(int i=0;i<n;i++){x0=fmin(x0,e[i].ax);y0=fmin(y0,e[i].ay);x1=fmax(x1,e[i].ax);y1=fmax(y1,e[i].ay);}gs=2.;gx=x0-D-1;gy=y0-D-1;gw=(x1-x0+2*D+4)/gs+2;gh=(y1-y0+2*D+4)/gs+2;
 head=malloc(4*(size_t)gw*gh);memset(head,-1,4*(size_t)gw*gh);int cap=n*8+1000,m=0;nxt_=malloc(4*(size_t)cap);own=malloc(4*(size_t)cap);int*seen=malloc(4*(size_t)n);memset(seen,-1,4*(size_t)n);
 #define CELLS(i,pad) int cx0=(fmin(e[i].ax,e[i].bx)-pad-gx)/gs,cx1=(fmax(e[i].ax,e[i].bx)+pad-gx)/gs,cy0=(fmin(e[i].ay,e[i].by)-pad-gy)/gs,cy1=(fmax(e[i].ay,e[i].by)+pad-gy)/gs;
 #define NEAR(i,cx,cy) (L(i)<2*gs||(fabs((gx+(cx+.5)*gs-e[i].ax)*(e[i].by-e[i].ay)-(gy+(cy+.5)*gs-e[i].ay)*(e[i].bx-e[i].ax))/L(i)<gs*.75+D))
 for(int i=0;i<n;i++){CELLS(i,0)for(int y=cy0;y<=cy1;y++)for(int x=cx0;x<=cx1;x++)if(NEAR(i,x,y)){if(m==cap){cap*=2;nxt_=realloc(nxt_,4*(size_t)cap);own=realloc(own,4*(size_t)cap);}own[m]=i;nxt_[m]=head[y*gw+x];head[y*gw+x]=m++;}}
 for(int i=0;i<n;i++){CELLS(i,D)for(int y=cy0;y<=cy1;y++)for(int x=cx0;x<=cx1;x++)if(NEAR(i,x,y))for(int k=head[y*gw+x];k>=0;k=nxt_[k]){int j=own[k];if(j<=i||seen[j]==i)continue;seen[j]=i;if(j==e[i].nx||j==e[i].pr)continue;pair(s,i,j);}}
 free(head);free(nxt_);free(own);free(seen);}}return 0;}
'''
def exe():
    f=f'{TMP}/walls_{hashlib.sha1(C.encode()).hexdigest()[:8]}'
    if not os.path.exists(f): c=f'{f}.{os.getpid()}.c'; open(c,'w').write(C); subprocess.run(['cc','-O3','-w','-o',f'{f}.{os.getpid()}',c],check=True); os.rename(f'{f}.{os.getpid()}',f)
    return f
def spots(m,p,see=SEE):    # [middle x, y, z, thickness, axis]
    R=[]
    for a in range(3):
        A=np.array(_P_[a],float); q=m.transform(A); b=q.bounding_box(); h=.2 if a==AX[p] else .5; Z=np.arange(b[2]+(.1 if a==AX[p] else .137),b[5],h); B=[struct.pack('i',len(Z))]
        for z in Z:
            P=[np.asarray(c,float) for c in q.slice(float(z)).simplify(.002).to_polygons()]; P=[c for c in P if len(c)>2]; B.append(struct.pack('i',sum(map(len,P)))); k=0
            for c in P:
                n=len(c); r=np.zeros(n,dtype=[('p','<f8',4),('i','<i4',2)]); r['p'][:,:2]=c; r['p'][:,2:]=np.roll(c,-1,0); r['i'][:,0]=k+(np.arange(n)-1)%n; r['i'][:,1]=k+(np.arange(n)+1)%n; B.append(r.tobytes()); k+=n
        o=np.frombuffer(subprocess.run([exe(),str(see),str(h)],input=b''.join(B),capture_output=True,check=True).stdout).reshape(-1,6)
        if len(o): M=np.column_stack([(o[:,1]+o[:,3])/2,(o[:,2]+o[:,4])/2,Z[o[:,0].astype(int)]])@A[:,:3]; R.append(np.column_stack([M,o[:,5],np.full(len(o),a)]))
    return np.concatenate(R) if R else np.zeros((0,5))
from check_common import _P as _P_
def group(S,r=2.5):        # spots closer than r to each other are one place
    from scipy.spatial import cKDTree; from scipy.sparse.csgraph import connected_components
    if not len(S): return []
    t=cKDTree(S[:,:3]); l=connected_components(t.sparse_distance_matrix(t,r).tocsr()+0*0,directed=False)[1] if len(S)>1 else np.zeros(1,int)
    return sorted([S[l==i] for i in range(l.max()+1)],key=lambda g:g[:,3].min())
def one(a):
    s,p,e=a; m=bld.man(files(s,'full' if p=='drawer_face' else 'rest',p,e)); tag=s+(f' drawer {e}' if e else ''); o=[]       # (rest: the part without its hooks' moving pieces)
    if PLANT and p=='cabinet_top': q=frames(s,p)[5]; c=q['o']+4.2*q['u']-5.*q['v']-q['w']; m=m-box(c,c+q['u']*3-q['v']*2.5+q['w']*9)      # half a millimetre beside the end of one spring's slot
    S=spots(m,p); base=np.zeros((0,5))
    try:
        if not MAIN: raise AssertionError
        f=bld.build(s,[p],model=MAIN_(),drawer=e)[p]; k=f'{TMP}/keep/w2_{os.path.basename(f)}.npy'
        if not os.path.exists(k): os.makedirs(TMP+'/keep',exist_ok=True); np.save(f'{k}.{os.getpid()}.npy',spots(bld.man(f),p,1.0)); os.rename(f'{k}.{os.getpid()}.npy',k)
        base=np.load(k)
    except (SystemExit,AssertionError) as x:
        if MAIN: o.append((None,f'{tag}: {short(p)}: REF does not build here'))
    drawn=S[:0]
    if len(base) and len(S):
        from scipy.spatial import cKDTree; d,i=cKDTree(base[:,:3]).query(S[:,:3],distance_upper_bound=1.); same=(d<1.)&(abs(base[np.minimum(i,len(base)-1),3]-S[:,3])<.12); drawn=S[same]; S=S[~same]
    # (solid goes on beside each of these points, so the ridges of edges are not in the list; a wall is thin over more than one point)
    walls,ridges=[],0
    for g in group(S[S[:,3]<LIM-.005],1.2):
        if np.sort(np.ptp(g[:,:3],0))[1]>=.3 and np.median(g[:,3])>=.03: walls.append(g)
        else: ridges+=1
    q=lambda g:np.percentile(g[:,3],25); walls.sort(key=q)
    # the post between a pair's heads stands on a thin neck: drawn like that in the hook itself (lib/xclip.scad)
    F=[] if p=='drawer_face' else frames(s,p,e); mid=[(( A['o']+B['o'])/2,A) for A,B in itertools.combinations(F,2) if A['u']@B['u']<-.99 and np.linalg.norm(A['o']-B['o'])<16 and abs((A['o']-B['o'])@A['v'])<.1]
    def post(g):
        for c,A in mid:
            d=np.median(g[:,:3],0)-c
            if abs(d@A['u'])<1.2 and -11<d@A['v']<3 and -.5<d@A['w']<A['h']+1: return True
        return False
    necks=[g for g in walls if post(g)]; walls=[g for g in walls if not post(g)]
    K=[]                   # the same wall at several places: one entry
    for g in walls:
        z=np.sort(np.ptp(g[:,:3],0))
        for k in K:
            if abs(k[0]-q(g))<.04 and np.all(abs(k[1]-z)<.7): k[2].append(g); break
        else: K.append([q(g),z,[g]])
    line=lambda k:f"{k[0]:.2f} thick, {k[1][2]:.1f} x {k[1][1]:.1f}, {len(k[2])} x at "+' '.join(at(np.median(g[:,:3],0)) for g in k[2][:4])+(' ...' if len(k[2])>4 else '')
    o.append((not walls,f"{tag}: {short(p)}: {len(walls)} walls under {LIM}: "+'; '.join(map(line,K))+f" (not counted: {len(necks)} post necks{f', {min(map(q,necks)):.2f}' if necks else ''}; {len([g for g in group(drawn[drawn[:,3]<LIM-.005],1.2) if np.sort(np.ptp(g[:,:3],0))[1]>=.3])} as in REF; {ridges} edges and crumbs)"))
    return o
_m=[]
def MAIN_():
    if not _m: _m.append(snap(MAIN)[1])
    return _m[0]
if __name__=='__main__':
    O=Out('check_voids'+('_planted' if PLANT else '')); J=[(s,p,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee for p in g if not p.endswith('right')]
    if PLANT: J=[j for j in J if j[1]=='cabinet_top']
    for o in work('check_voids','one',J):
        for ok,t in o: O.say('   ',t) if ok is None else O(ok,t)
    sys.exit(O.end()>0)
