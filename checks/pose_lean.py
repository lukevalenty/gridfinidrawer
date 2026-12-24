# Wrong poses with one part leaned over: which of them click?     TILT=5 pose_lean.py SET a,b [a,b ...]      (GRID, FAT, J, ONLY, E as for poses.py)
# Every right-angle turn, leaned by TILT about each axis both ways (144 turns). A joint that is only half closed, so the right place but leaning, is counted by itself: that is no wrong pose.
from pose_grip import *
if __name__=='__main__':
    s=sys.argv[1]; e=int(os.environ.get('E',0)); G=CAB if os.environ.get('ONLY')=='cabinet' else DRW; nm=lambda p:p.split('_')[-1]; Jn=int(os.environ.get('J','4')); TL=TILT or 5.
    TR=[(lean(ax,sg*TL)@r,r,(int(np.argmax(ax)),int(sg*TL))) for r in R24 for ax in np.eye(3) for sg in(1,-1)]
    for pr in sys.argv[2:]:
        x,y=pr.split(','); P=[p for p in G if nm(p) in(x,y)]; p,q=P if len(P)==2 else P*2
        A,HA=part(s,p,e); B,HB=part(s,q,e); f=lambda m,H:bb(U([m]+[h[0] for h in H])); (la,ua),(lb,ub)=f(A,HA),f(B,HB); c=(np.maximum(la,lb)+np.minimum(ua,ub))/2; near=np.all(np.maximum(la,lb)<np.minimum(ua,ub))
        L=[]; half=0
        for (R,r,ax),z in zip(TR,work('check_any','one',[(s,e,p,q,np.round(R,9).tolist()) for R,_,_ in TR],Jn)):
            for w in z['L']:
                if w['hold']<=LEAST or any(k==id(R) and max(abs(i-j) for i,j in zip(w['t'],v['t']))<.6 for k,_,_,_,v in L): continue
                L.append((id(R),R,r,ax,w))
        g=list(work('pose_grip','grip',[(s,e,p,q,np.asarray(R).tolist(),w['t']) for _,R,_,_,w in L],Jn)) if L else []; o=[]
        for (k,R,r,ax,w),(b,b0) in zip(L,g):
            right=near and np.allclose(r,np.eye(3)) and np.linalg.norm(R@c+np.array(w['t'])-c)<3
            if b==0: continue
            if right: half+=1; continue
            F=lambda v:next(n for n,a in AXV.items() if np.allclose(r@np.array(v,float),a)); o.append((b,w['hold'],w['n'],F((0,-1,0)),F((0,0,1)),'xyz'[ax[0]]+f'{ax[1]:+d}',np.round(R@c+np.array(w['t'])-c,1).tolist(),w['t'],w['solid']))
        o.sort(key=lambda z:(-z[2],-z[1])); print(f"{s}: {nm(q)} on {nm(p)}, leaned {TL:g} degrees: {len(L)} found, {len(o)} wrong ones click ({sum(z[2]>1 for z in o)} with two hooks or more), {half} are the right joint half closed",flush=True)
        for z in o[:int(os.environ.get('SHOW','12'))]: print(f"      {z[2]} hooks, {z[1]:.1f} mm3, bend {z[0]}, front points {z[3]}, top points {z[4]}, leaned {z[5]}, off its place by {z[6]} (t {z[7]}, solid {z[8]})",flush=True)
