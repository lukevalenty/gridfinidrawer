# 14. Two cabinet panels alone: how far does one lean before solid stops it?     check_lean.py [SET ...]
# The wall stands on the bottom, the top lies on a wall, a wall or the bottom is hooked to the back. The part is turned about the edge of its seat, each way, until
# something other than the squash ribs is in the way (0.3 mm3); tried up to 6 degrees. Ribs left out, so this is the most it can be; with them it starts stiff.
from check_common import *
EX=('xa_ribs=false','gb_sq=-0.5')
def turn(m,c,ax,a): c=[float(x) for x in c]; r=[0.,0.,0.]; r[ax]=float(a); return m.translate([-x for x in c]).rotate(r).translate(c)
def one(s):
    P={p:piece(s,'full',p,extra=EX) for p in CAB}; n=numbers(s)['cab']; x0,x1,y0,y1,z0,z1=n; o=[]; wt=numbers(s)['t'][0]; zb=z0+numbers(s)['t'][4]; zt=z1-numbers(s)['t'][4]; yb=y1-numbers(s)['t'][4]
    # moving part, fixed part, axis, edges of the seat to turn about, far end's distance
    J=[('left wall on bottom','cabinet_side_left','cabinet_bottom',1,[('outward',(x0,0,zb),-1),('inward',(x0+wt,0,zb),1)],z1-z0),
       ('top on left wall','cabinet_top','cabinet_side_left',1,[('far side down',(x0+wt,0,zt),1),('far side up',(x0,0,zt),-1)],x1-x0),
       ('left wall on back','cabinet_side_left','cabinet_back',2,[('outward',(x0,yb,0),-1),('inward',(x0+wt,yb,0),1)],y1-y0),
       ('back on bottom','cabinet_back','cabinet_bottom',0,[('to the rear',(0,y1,zb),-1),('to the front',(0,yb,zb),1)],z1-z0),
       ('top on back','cabinet_top','cabinet_back',0,[('front down',(0,yb,zt),1),('front up',(0,y1,zt),-1)],y1-y0)]
    for t,p,q,ax,W,far in J:
        A,B=P[p],P[q]; v0=vol(A,B); r=[]
        for nm,c,sg in W:
            best=None
            for sign in(sg,-sg):          # (whichever way of turning opens the seat about this edge)
                a,b=0.,6.
                if vol(turn(A,c,ax,sign*.05),B)-v0>3.: continue
                if vol(turn(A,c,ax,sign*b),B)-v0<.3: best=6.; break
                for _ in range(12): m=(a+b)/2; a,b=(m,b) if vol(turn(A,c,ax,sign*m),B)-v0<.3 else (a,m)
                best=max(best or 0,a)
            r.append((nm,None if best is None else round(float(best),1)))
        o.append((t,round(far),r))
    return s,o
if __name__=='__main__':
    O=Out('check_lean')
    for s,o in work('check_lean','one',sets(sys.argv[1:])):
        for t,far,r in o: O(all(v is not None and v<=1 for _,v in r),f'{s}: {t}: leans '+', '.join((f'{v} degrees' if v<6 else 'more than 6 degrees')+f' {n} ({np.radians(v)*far:.0f} mm at its far end)' for n,v in r))
    sys.exit(O.end()>0)
