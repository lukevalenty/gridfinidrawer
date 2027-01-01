# What do the solid joints carry? CALCULATED, with simple beams and the data sheet's figures for PLA Basic, reduced: nothing here is a test of a print.     check_strength.py
# Lifted by its top; the bottom loaded until the walls' feet give way; a drawer pulled by its front; and how far the springs bend, also when every face prints 0.15 fat (at most 1.05 %).
# (PLANT=1: one tooth is missing; check_all.sh -t.) The older hooks, by the same sums, gave at 4 units of depth: top or bottom off the walls 2820 N, front 540 N. The solid ones have to carry at least that, per unit of depth.
import sys,os,math
os.environ.setdefault('OMP_NUM_THREADS','1')
from check_common import *
BL,BX=60.,35.          # N/mm2, bending: along the layers, across them
lip=lambda b,t,arm,s=BL:s*b*t*t/6/arm          # a ledge b wide, t thick, loaded so far from its root
bend=lambda L,t,d:1.5*t*d/L**2*100
C={f'{w}x{d}{n}':[f'grid_width={w}',f'grid_depth={d}','num_drawers=2',f'bin_units={u}',*x] for w,d in((2,2),(3,3),(4,4),(5,5),(7,7)) for n,u,x in(('',6,[]),(', 4 units',4,[]),(', lock',6,['drawer_lock="blade"'])) if not(x and w<4)}
if __name__=='__main__':
    O=Out('check_strength')
    for c,D in C.items():
        n,L,foot,fh,fr,led,feet,tabs,bt,bd,bl,pl,pt,pb,kc,kh=echo('check_strength',D)[0]; n=n-1 if os.environ.get('PLANT') else n; depth=int(c[2]); old=2820*depth/4
        top=2*min(lip(1,2.8,1.125)*8.3*n,lip(1,2.8,1.125)*8.3*n,BX*3.85**2/6/3.075*min(n*(L+4),foot),lip(1,fh,.75 if fr>1 else .6)*foot*.7,lip(1,led,.75 if fr>1 else .6,BX)*foot*.7)
        bot=2*feet*min(lip(4.,2.75,1.35,BX)+lip(5.,2.75,1.6),lip(6.,2.4,1.5)+lip(4.,2.4,1.5))
        hook=lambda w:BL/(1/(w*5.5)+5.3/(w*5.5**2/6)); front=2*(hook(2.8)+hook(3.4))+tabs*2*lip(3.6,2.3,1.4)
        k=[(1200*t*d/(L+3)**2,1200*(t+.1)*(d+.15)/(L+3)**2) for L,t,d in ([kc] if kc else [])]          # (held at both ends; 3 mm longer than the slit: so a model of small squares comes out. What force that gives in the hand nobody can tell from it: four clips, calculated from 2 to 16 N, felt the same)
        b=[bend(bl,bt,bd),bend(bl,bt,bd+.15),bend(pl,pt,pb),bend(pl,pt+.3,pb+.3)]
        O(top>=.98*old and bot>=.98*old and front>=540 and max(b+[x for q in k for x in q])<=1.05,f'{c}: lifted by the top {top:.0f} N, bottom off the walls {bot:.0f} N (older hooks {old:.0f}), front pulled off {front:.0f} N; springs bend {b[0]:.2f} and {b[2]:.2f} %, printed fat {b[1]:.2f} and {b[3]:.2f} %'+(f'; a front clip: its click bends at most '+', '.join(f'{x:.2f}' for x,_ in k)+' %, 0.05 fat '+', '.join(f'{y:.2f}' for _,y in k)+' %' if k else ''))
    O.end()
