# The top drawer and what holds the cabinet's top: every kind of top drawer, with and without lock and cover.     check_top_drawer.py [CASE ...]      no name: all of them
# 1. The drawer closed and on its way out, moved 0.3 mm to either side, up and down: it touches neither the top with its tongues, nor the sides' feet, nor the lock.
# 2. With the lock: its frame still waits, below its place? Then the drawer does not close, so nobody forgets it. And the walls have deeper room for that frame at their upper front end: the side stays one piece, and
#    the lip over the uppermost slider's groove (or the finger's pocket) is as whole as 8 mm further to the rear, or it is said how much is left.
import sys
from check_together import *
S_='drawer_slides_each=["sliders","simple"]'; L_=[K,'lock_type="spring"']; P_='drawer_bottom="pencils"'; q_=lambda v:f'drawer_bin_units=[5,{v}]'; H=lambda w,d,*r:G(w,d,2,5,*r)
T_={'one layer':H(4,4,S_,q_('"one layer"'),P_,V),'one layer, sliders':H(4,4,q_('"one layer"'),P_,V),'one layer, lock':H(4,4,S_,q_('"one layer"'),P_,V,*L_),'one layer, sliders, lock, 3 wide':H(3,3,q_('"one layer"'),P_,V,*L_),'one layer, safe edges, handle, lock':H(5,5,S_,q_('"one layer"'),P_,V,'safe_edges=true',Y,*L_),
   'slim':H(4,4,q_('"slim"')),'slim, cover':H(4,4,q_('"slim"'),V),'slim, lock':H(4,4,q_('"slim"'),*L_),'slim, cover, lock':H(4,4,q_('"slim"'),V,*L_),'slim 2x2':H(2,2,q_('"slim"')),'low 2':H(4,4,S_,q_('"low 2"'),V),'low 3':H(4,4,S_,q_('"low 3"'),V),'low 3, lock':H(4,4,S_,q_('"low 3"'),V,*L_)}
for u in(4,5,6,8):
    for n,s in(('sliders',[]),('no sliders',[S_])):
        for m,c in(('',[]),(', cover',[V])):
            for k,l in(('',[]),(', lock',L_)): T_[f'top of {u} units, {n}{m}{k}']=H(4,4,*s,q_(u),*c,*l)
C.update(T_); PLANT=os.environ.get('PLANT')          # check_all.sh -t: aside: the drawer stands 3 mm to the side; low: the frame is thought to wait where it works. Both have to be found
def top(c):
    D=C[c]; N=nums(D); P={q:part(D,q) for q in CABINET}; lock=N[7][0]; k=len(N[3])-1; A=part(D,'drawer:whole',k).translate((0,0,N[5][k])); w=0.; at=None; bad=[]
    if PLANT=='aside': A=A.translate((-3,0,0))
    X=P['cabinet_side_left']+P['cabinet_side_right']; zt=N[4]; b=A.bounding_box(); near=P['cabinet_top']+(X^box((-99,-99,zt),(9999,9999,zt+20)))+(part(D,'lock_frame')+(part(D,'lock_cover') if lock==2 else m3.Manifold()) if lock else m3.Manifold())
    for y in(0,.5,1,2,4,8,15,30,50,80,120,160):
        for d in itertools.product((-.3,0,.3),(-.3,0,.3)):
            q=v(near,A.translate((d[0],-y,d[1])))
            if q>w: w,at=q,(y,*d)
    n=sum(x.volume()>.5 for x in P['cabinet_side_left'].decompose()); t=f'touches {w:.2f} mm3'+(f' {at}' if w>.02 else '')
    if lock:
        F=part(D,'lock_frame').translate((0,0,0 if PLANT=='low' else -N[0][3])); s=max(v(F,A.translate((0,-y,0))) for y in(0,1,2,5,10,20)); bad+=[] if s>9 else ['the drawer goes in although the lock frame still waits']
        L=P['cabinet_side_left']; xi=L.bounding_box()[0]+8.55; h=[]
        for y in(4.6,15.6):          # the solid over the uppermost opening in the wall, 1 mm behind its face
            z=9.; g=m3.Manifold.cube((.4,.4,30)).translate((xi-1.2,y,zt-30))^L; r=sorted((p.bounding_box()[2],p.bounding_box()[5]) for p in g.decompose()); h.append(r[-1][1]-r[-1][0] if r else 0)
        t+=f'; the waiting lock frame stops it ({s:.0f} mm3); solid over the uppermost opening in the wall {h[0]:.1f} mm beside the frame, {h[1]:.1f} behind it'
        if h[0]<.8 and h[1]>.8: t+=' (there the two rooms are one)' if h[0]<.05 else ''; bad+=[f'a lip of only {h[0]:.2f} mm'] if .05<=h[0] else []
    return w<.02 and n==1 and not bad,f'{c}: '+''.join(x+'; ' for x in bad)+t+f'; side in {n} piece(s)'
if __name__=='__main__':
    O=Out('check_top_drawer'+(f'_planted_{PLANT}' if PLANT else ''))
    for c in sys.argv[1:] or (['slim, lock'] if PLANT else T_):
        try: O(*top(c))
        except RuntimeError as x: O(False,f'{c}: {x}')
    sys.exit(O.end()>0)
