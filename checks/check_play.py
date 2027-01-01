# How far does the closed cabinet sway and twist when one holds it by its top and its bottom?     check_play.py [CASE ...]      cases as in check_together.py; no name: a few of them
# Rigid parts, small movements. Every place where two faces look at each other (real shapes, a point every 0.5 mm) is a limit: so much room, in this direction. A linear program finds how far all five parts can move
# together. As a printer makes them: outlines a little fatter or thinner than drawn, a lip's upper side (printed last, in its pocket) higher, slopes across the layers as steps. Where that is more than the room, as
# under the fins of snug: what has to be pressed flat, the least there can be, and the rooms that are left after that. Nothing was measured on a print; PLA also bends, and that is not in here.
# snug is for printers whose number is known: 0.0125 is the most they are off then. Limits: in the middle of that range the front edge sways 0.3 mm at most, at its thin end 1.2; at its fat end no more than
# the fins is pressed flat (0.11 deep). easy has no limit, its numbers are only said.
import sys
from check_together import *
from check_errors import UP
from scipy.optimize import linprog
def tri(m):
    q=m.to_mesh(); return np.asarray(q.vert_properties)[:,:3][np.asarray(q.tri_verts)].astype(float)
def samples(T,st):
    o=[];n_=[];w_=[]
    n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); A=np.linalg.norm(n,axis=1); k=A>1e-6; T,n=T[k],n[k]/A[k][:,None]
    for t,m in zip(T,n):
        L=max(np.linalg.norm(t[1]-t[0]),np.linalg.norm(t[2]-t[0]),np.linalg.norm(t[2]-t[1])); d=max(1,min(60,int(np.ceil(L/st))))
        i,j=np.meshgrid(np.arange(d),np.arange(d),indexing='ij'); q=(i+j)<d; u=(i[q]+1/3)/d; w=(j[q]+1/3)/d; p=t[0]+u[:,None]*(t[1]-t[0])+w[:,None]*(t[2]-t[0]); o.append(p); n_.append(np.repeat(m[None],len(p),0)); w_.append(np.full(len(p),np.linalg.norm(np.cross(t[1]-t[0],t[2]-t[0]))/2/len(p)))
    return np.concatenate(o),np.concatenate(n_),np.concatenate(w_)
def thin(p,n,w,st):          # one point a cell and direction, and the area it stands for
    k=np.concatenate([np.round(p/st),np.round(n*4)],1).astype(int); _,i,j=np.unique(k,axis=0,return_index=True,return_inverse=True); return p[i],n[i],np.bincount(j.ravel(),w)
def hits(p,n,T,far,back=.02):          # from p along n: the nearest face of T that looks at it: (distance, its normal)
    N_=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); a=np.linalg.norm(N_,axis=1); k=a>1e-6; T,N_=T[k],N_[k]/a[k][:,None]; g=np.full(len(p),np.inf); M=np.zeros((len(p),3))
    lo,hi=T.min(1),T.max(1)
    for s in range(0,len(p),400):
        P,D=p[s:s+400],n[s:s+400]; e=far+.1; c=(lo<=P.max(0)+e).all(1)&(hi>=P.min(0)-e).all(1)
        if not c.any(): continue
        t,m=T[c],N_[c]; e1,e2=t[:,1]-t[:,0],t[:,2]-t[:,0]; h=np.cross(D[:,None],e2[None]); det=(h*e1[None]).sum(-1)
        with np.errstate(all='ignore'):
            f=1/det; S=P[:,None]-t[None,:,0]; u=f*(S*h).sum(-1); q=np.cross(S,e1[None]); w=f*(D[:,None]*q).sum(-1); d=f*(q*e2[None]).sum(-1)
            ok=(np.abs(det)>1e-9)&(u>=-1e-6)&(w>=-1e-6)&(u+w<=1+1e-6)&(d>=-back)&(d<=far)&((D@m.T)<-.4)
        d=np.where(ok,d,np.inf); i=d.argmin(1); r=np.arange(len(P)); g[s:s+400]=d[r,i]; M[s:s+400]=m[i]
    return g,M
def near(A,B,e):
    lo,hi=B.reshape(-1,3).min(0)-e,B.reshape(-1,3).max(0)+e; return A[(A.min(1)<=hi).all(1)&(A.max(1)>=lo).all(1)]
def limits(P,far=.9,st=.8):
    T={q:tri(m) for q,m in P.items()}; out=[]
    for a,b in itertools.permutations(P,2):
        A=near(T[a],T[b],far); B=near(T[b],T[a],far)
        if not len(A) or not len(B): continue
        p,n,w=samples(A,st); lo,hi=B.reshape(-1,3).min(0)-far,B.reshape(-1,3).max(0)+far; k=((p>=lo)&(p<=hi)).all(1); p,n,w=thin(p[k],n[k],w[k],st)
        g,M=hits(p,n,B,far); k=np.isfinite(g)
        for x,m,d,nn,ww in zip(p[k],M[k],g[k],n[k],w[k]): out.append((a,b,x,-m,max(0,d*abs(nn@m)),ww,nn,m))          # the way a moves against b along -m is at most this
    return out
class Box:
    # as a printer makes it: every outline f fatter, faces that look up on the bed h higher, slopes across the layers as steps of 0.2. Where that is more than the room: what is pressed flat (s.flat: area, depth), and the
    # rooms that are left after that
    def printed(s,f,h):
        from scipy.sparse import hstack,csr_matrix,identity
        def out(q,n): u=abs(n@UP[q]); return f*np.sqrt(max(0,1-u*u))+h*max(0,n@UP[q])*(n@UP[q]>.9)+(.1*u if .05<u<.95 else 0)
        s.b=np.array([l[4]-out(l[0],l[6])-out(l[1],l[7]) for l in s.L]); n=s.A.shape[1]; m=len(s.b); s.flat=[]
        r=linprog(np.zeros(n),A_ub=s.A,b_ub=s.b,bounds=[(-3,3)]*n,method='highs')
        if r.status!=0:
            r=linprog(np.concatenate([np.zeros(n),s.w+.002]),A_ub=hstack([csr_matrix(s.A),-identity(m)]).tocsr(),b_ub=s.b,bounds=[(-3,3)]*n+[(0,None)]*m,method='highs'); o=s.A@r.x[:n]-s.b
            s.flat=[(l[0][8:],l[1][8:],np.round(l[2],1).tolist(),l[5]/2,d) for l,d in zip(s.L,o) if d>.004]; s.b=np.maximum(s.b,s.A@r.x[:n]+1e-5)          # (each place is seen from both sides: half the area)
        return s
    def __init__(s,P,fixed='cabinet_bottom',**k):
        s.P=P; s.q=[x for x in P if x!=fixed]; s.fixed=fixed; s.L=limits(P,**k); s.c={x:np.array([(m.bounding_box()[i]+m.bounding_box()[i+3])/2 for i in range(3)]) for x,m in P.items()}
        s.A=np.array([s.row(a,x,d)-s.row(b,x,d) for a,b,x,d,g,w,_,_ in s.L]); s.b=np.array([l[4] for l in s.L]); s.w=np.array([l[5] for l in s.L])
    def row(s,a,x,d):          # how much the point x of part a moves along d. Rotations counted in mm at 60 mm
        r=np.zeros(6*len(s.q))
        if a!=s.fixed: i=s.q.index(a)*6; r[i:i+3]=d; r[i+3:i+6]=np.cross(x-s.c[a],d)/60.
        return r
    def go(s,c): r=linprog(-c,A_ub=s.A,b_ub=s.b,bounds=[(-3,3)]*len(c),method='highs'); return r.fun*-1 if r.status==0 else float('nan')
    def swing(s,c): return s.go(c),s.go(-c)
    def point(s,a,x,d,b=None): c=s.row(a,np.array(x,float),np.array(d,float)); return c-(s.row(b,np.array(x,float),np.array(d,float)) if b else 0)
PLANT=os.environ.get('PLANT')          # check_all.sh -t: rim: the sides without the slopes on their feet count as snug, and have to be found
CASES=['2x2','snug, 2x2','snug, 1x2','snug, 4x4, safe edges','snug, lock, 4x4, safe edges','snug, number 2','snug, number 4','snug, number 5']
def one(c):
    D=C[c]; P={q:part(D,q) for q in CABINET}; off=-sum(float(x.split('=')[1]) for x in D if x.startswith('joint_fit')); hold='joint_hold' in ' '.join(D)
    if PLANT: P.update({q:part(C['2x2'],q) for q in('cabinet_side_left','cabinet_side_right')})
    B=Box(P,st=.5); t=P['cabinet_top'].bounding_box(); X=(t[0]+t[3])/2; y0,y1=t[1]+9,t[4]-7.5; T='cabinet_top'; r=[]
    for n,f,h in(('thin end',-.0125,.05),('middle',0,.07),('fat end',.0125,.1)):
        B.printed(f+off,h); s=lambda c:sum(B.swing(c)); r.append((n,s(B.point(T,(X,y0,t[2]),(1,0,0))),s(B.point(T,(X,(y0+y1)/2,t[2]),(0,1,0))),s(B.point(T,(t[0]+8,y0,t[2]),(0,0,1))),s(B.point(T,(t[0]+8,y0,t[2]),(1,0,0))-B.point(T,(t[0]+8,y1,t[2]),(1,0,0))),max([x[4] for x in B.flat],default=0)))
    ok=not hold or r[1][1]<=.3 and r[0][1]<=1.2 and r[2][5]<=.115
    return ok,f'{c}: '+'; '.join(f'{n}: front edge sideways {a:.2f}, forward/rear {b:.2f}, a front corner up/down {d:.2f}, twist {e:.2f} mm'+(f', pressed flat {g:.2f} deep' if g else '') for n,a,b,d,e,g in r)
if __name__=='__main__':
    O=Out('check_play'+('_planted' if PLANT else ''))
    for ok,t in work('check_play','one',sys.argv[1:] or (['snug, 2x2'] if PLANT else CASES)): O(ok,t)
    sys.exit(O.end()>0)
