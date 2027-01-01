# On how much solid plastic do the parts press on each other?     check_load.py [CASE ...]      cases as in check_together.py; no name: a few of them
# One part is pushed against the other until they touch; how fast the overlap grows from 0.05 to 0.25 mm further is the area that
# carries (slopes are printed in steps of a layer: their tips give way first). The load is a rough upper one of everyday use, and the pressure must stay under
# 10 N/mm2: a quarter of what PLA Basic bears (40, reduced from its data sheet). Calculated on the shapes, no print has been loaded.
import sys
from check_together import *
PLANT=os.environ.get('PLANT')          # check_all.sh -t: nearly all of the contact is taken away, and has to be missed
CASES=['2x2','4x4','8x8','4 units','5 units, cover','bottom + 3','lock','body and front','snug, 2x2','snug, lock, 4x4, safe edges']
def carries(a,X,d,far=1.5):
    d=np.array(d,float); g=lambda s:v(a.translate(tuple(d*s)),X); lo,hi=0.,far
    if g(hi)<.2: return 0.,far
    for _ in range(9): m=(lo+hi)/2; lo,hi=(lo,m) if g(m)>.02 else (m,hi)
    return (g(hi+.25)-g(hi+.05))/.2,hi
def load(c):
    D=C[c]; N=nums(D); o=[]; sq=int(D[0].split('=')[1])*int(D[1].split('=')[1])
    P={q:part(D,q) for q in CABINET}; B,L,R,Q,T=P.values(); X=L+R
    if PLANT: b=X.bounding_box(); X=X-box((b[0]-1,b[1]+3,b[5]-30),(b[3]+1,b[4]+1,b[5]+1))
    kg=1.0*sq*len(N[3])          # 1 kg on every Gridfinity square of every drawer
    J=[('top on the walls (a full cabinet of the same size on it)',T,X,(0,0,-1),9.81*kg+100),('walls on the bottom',L+R,B,(0,0,-1),9.81*kg+100),('feet over the top, lifted by it',T,X,(0,0,1),9.81*kg),('top against the back\'s teeth, forward',part(D+['sd_no_spring=true'],'cabinet_top'),Q,(0,-1,0),500),('clicks of the top, until the back is on',T,X,(0,-1,0),25*sum(N[8][7])),('wall against the bottom, outward',L,B+Q,(-1,0,0),150),('wall against the top, outward',L,T+Q,(-1,0,0),150),('back in the walls, pushed from inside',Q,L+R,(0,1,0),200)]
    k=[i for i,t in enumerate(N[6]) if t in(2,3)][:1]
    if k:
        k=k[0]; A=part(D,'drawer_face',k); PN=part(D,'front_pin_left',k)+part(D,'front_pin_right',k)
        if N[6][k]==2: F,W,W2,K_=[part(D,q,k) for q in('drawer_floor','drawer_side_left','drawer_side_right','drawer_back')]; J+=[('drawer: bottom in the walls',F,W+W2,(0,0,-1),9.81*sq*2),('drawer: back pushed to the rear',K_,W+W2,(0,1,0),200),('drawer: front pulled, on its pins',A+PN,F+W+W2,(0,-1,0),250)]
        else: J+=[('drawer: front pulled, on its pins',A+PN,part(D,'drawer_body',k),(0,-1,0),250)]
    for n,a,b,d,f in J:
        s,w=carries(a,b,d); o.append((s>0 and f/s<=10,f'{c}: {n}: {s:.0f} mm2 after {w:.2f} mm, {f:.0f} N: '+(f'{f/s:.1f} N/mm2' if s else 'nothing carries')))
    return o
if __name__=='__main__':
    O=Out('check_load'+('_planted' if PLANT else ''))
    for c in sys.argv[1:] or CASES:
        for x in load(c): O(*x)
    O.end()
