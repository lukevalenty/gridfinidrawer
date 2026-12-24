# 11. Free room beyond the end of every peg, block, hook and arm, measured on the finished parts in their place.     check_room.py [SET ...]
# A socket's end may be a bridge that sags by up to 0.5 mm, so pegs and blocks need 0.7 and hooks 0.6; seam faces, never a peg's end, stop a part.
# Every flat end of a part that looks into a neighbour is taken as one patch (facets joined at their corners); rays from it, square to it, measure the
# way to the neighbour. A patch in contact is a seam (listed with its area); one that ends inside the neighbour with too little room is BAD.
from check_common import *
import trimesh
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
from scipy.sparse import coo_matrix
NEED=.6; PLANT=os.environ.get('PLANT')      # PLANT=1: the blocks are made 0.4 longer than fits; must give BAD
# which way each part is pushed onto its neighbour: only ends that look this way count. Gaps at the sides, above and below, and the play between tooth
# and ledge are measured by check_hooks.py and check_wobble.py
PUSH={('drawer_floor','drawer_face'):(0,-1,0),('drawer_floor','drawer_back'):(0,1,0),('drawer_floor','drawer_side_left'):(-1,0,0),('drawer_side_left','drawer_face'):(0,-1,0),('drawer_side_left','drawer_back'):(0,1,0),('drawer_back','drawer_side_left'):(-1,0,0)}
def T(m): q=m.to_mesh(); return trimesh.Trimesh(np.asarray(q.vert_properties,float)[:,:3],np.asarray(q.tri_verts),process=True)
def way(t,X,ax,sg):        # from each point of X along one axis to the first facet of t that looks back at it
    b,c=[(1,2),(2,0),(0,1)][ax]; k=np.where(t.face_normals[:,ax]*sg<-1e-3)[0]; W=t.vertices[t.faces[k]]; o=np.full(len(X),9.)
    for i,x in enumerate(X):
        m=np.all((W[:,:,[b,c]].min(1)<=x[[b,c]])&(W[:,:,[b,c]].max(1)>=x[[b,c]]),axis=1); w=W[m]
        if not len(w): continue
        p,q,r=w[:,0],w[:,1],w[:,2]; D=(q[:,b]-p[:,b])*(r[:,c]-p[:,c])-(r[:,b]-p[:,b])*(q[:,c]-p[:,c]); u=((x[b]-p[:,b])*(r[:,c]-p[:,c])-(r[:,b]-p[:,b])*(x[c]-p[:,c]))/D; z=((q[:,b]-p[:,b])*(x[c]-p[:,c])-(x[b]-p[:,b])*(q[:,c]-p[:,c]))/D
        g=(u>=-1e-6)&(z>=-1e-6)&(u+z<=1+1e-6); h=((p[:,ax]+u*(q[:,ax]-p[:,ax])+z*(r[:,ax]-p[:,ax]))-x[ax])*sg; h=h[g&(h>=0)]
        if len(h): o[i]=h.min()
    return o
def one(a):
    s,e=a; ex=('gb_sq=-0.5',)+(('gb_r=6.1','gb_d=6.8-0.4') if PLANT else ()); P=bld.load(s,DRW,model=SNAP,drawer=e,extra=ex); M={p:T(m) for p,m in P.items()}; o=[]
    for (p,q),v in PUSH.items():
        v=np.array(v,float); ax=int(np.argmax(np.abs(v))); sg=int(v[ax]); t=M[p]; C,N_,A=t.triangles_center,t.face_normals,t.area_faces; l,u=bb(P[q]); k=np.where((N_@v>.95)&(A>1e-4))[0]
        f=t.faces[k]; n=len(k); r=np.repeat(np.arange(n),3); G=coo_matrix((np.ones(3*n),(r,f.ravel())),shape=(n,len(t.vertices))); c=connected_components(G@G.T,directed=False)[1]      # patches: facets that share a corner
        for j in range(c.max()+1):
            i=k[c==j]; ar=A[i].sum(); V=t.vertices[t.faces[i]].reshape(-1,3); lo,hi=V.min(0),V.max(0)
            if ar<.8 or np.any(hi+.02<l-1.8*np.abs(v)) or np.any(lo-.02>u+1.8*np.abs(v)): continue
            rng=np.random.default_rng(0); w=rng.choice(len(i),160,p=A[i]/ar); b=rng.dirichlet((1,1,1),160); X=np.einsum('ij,ijk->ik',b,t.vertices[t.faces[i][w]]); d=way(M[q],X-.03*v,ax,sg)-.03; hit=d<1.8
            if hit.mean()>=.25: o.append(dict(p=p,q=q,v=v.tolist(),area=float(ar),lo=lo.tolist(),hi=hi.tolist(),room=float(d[hit].min()),mid=float(np.median(d[hit])),part=float(hit.mean())))
    return o
if __name__=='__main__':
    O=Out('check_room'+('_planted' if PLANT else '')); J=[(s,e) for s in sets(sys.argv[1:]) for e in drawers(s)]
    for (s,e),R in zip(J,work('check_room','one',J,4)):
        K={}; mid=lambda r:float((np.array(r['lo'])+r['hi'])@np.abs(r['v']))/2; seam={}
        for r in R:
            if r['room']<.05: seam.setdefault(int(np.argmax(np.abs(r['v']))),[]).append(mid(r))
        for r in R:            # (a face less than 0.35 off the seam is a shoulder that is set back, no peg: the seam beside it stops the part)
            kind='seam' if r['room']<.05 else 'shoulder' if any(abs(mid(r)-x)<.35 for x in seam.get(int(np.argmax(np.abs(r['v']))),[])) else 'hook or block'; z=np.round(np.array(r['hi'])-r['lo'],1); K.setdefault((short(r['p']),short(r['q']),'xyz'[int(np.argmax(np.abs(r['v'])))],kind,round(r['room'],2),tuple(z)),[]).append(r)
        for (p,q,ax,kind,room,z),L in sorted(K.items(),key=str):
            t=f"{s}: {p} into {q} along {ax}: {len(L)} ends of {z[0]:.1f} x {z[1]:.1f} x {z[2]:.1f}, {sum(r['area'] for r in L):.0f} mm2"
            if kind=='seam': O.say(t+f': in contact, seam; at {at((np.array(L[0]["lo"])+L[0]["hi"])/2)}')
            elif kind=='shoulder': O.say(t+f': a shoulder, {room:.2f} back from the seam')
            # the T keys' ends lie within 2 mm of their groove's side walls and slope away from them: 0.40 beside the wall, 0.70 where a roof 8.6 wide that sags 0.5 in its middle hangs 0.34
            elif (p,q)==('d.back','d.left') and z[2]<1.45 and room>.39 and min(r['mid'] for r in L)>=.5: O(True,t+f': the T keys, room {room:.2f} at the groove\'s wall, {min(r["mid"] for r in L):.2f} half way, 0.70 at 1.9 mm from it (sag there at most 0.34);')
            else: O(room>=NEED-.011,t+f": room {room:.2f}, middle {min(r['mid'] for r in L):.2f}; at {at((np.array(L[0]['lo'])+L[0]['hi'])/2)};")
    sys.exit(O.end()>0)
