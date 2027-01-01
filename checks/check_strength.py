# What do the solid joints carry? CALCULATED, with simple beams and the data sheet's figures for PLA Basic, reduced: nothing here is a test of a print.     check_strength.py
# Lifted by its top; its top pulled forward against the back's teeth (solid plastic only, no click counted: at least 1000 N); the bottom loaded until the walls' feet give way; a drawer pulled by its front; and how far the springs bend, also when every face prints 0.15 fat (at most 1.05 %).
# (PLANT=1: one foot is missing; check_all.sh -t.) What came before has to be reached: the oldest hooks gave, by the same sums, at 4 units of depth 2820 N for top or bottom off the walls, 540 N for the front;
# and the loose bars, which held the top for two days in December 2026 (BARS: by the depth, without and with the lock).
import sys,os,math
os.environ.setdefault('OMP_NUM_THREADS','1')
from check_common import *
BL,BX=60.,35.          # N/mm2, bending: along the layers, across them
BARS={2:(1415,1415),3:(2160,2160),4:(3599,2879),5:(4972,4319),7:(6479,5759)}
lip=lambda b,t,arm,s=BL:s*b*t*t/6/arm          # a ledge b wide, t thick, loaded so far from its root
bend=lambda L,t,d:1.5*t*d/L**2*100
C={f'{w}x{d}{n}':[f'grid_width={w}',f'grid_depth={d}','num_drawers=2',f'bin_units={u}',*x] for w,d in((1,2),(2,2),(3,2),(4,2),(3,3),(4,4),(5,5),(7,7)) for n,u,x in(('',6,[]),(', 4 units',4,[]),(', lock',6,['drawer_lock="blade"'])) if not(x and w<3)}
if __name__=='__main__':
    O=Out('check_strength')
    for c,D in C.items():
        n,feet,tabs,ck,nb,nf,pl,pt,cb,ch,cn,c0,(tn,tw,td,th,tg,pw),kc,pb=echo('check_strength',D)[0]; tn=1 if os.environ.get('PLANT')=='teeth' else tn; n=n-1 if os.environ.get('PLANT')=='1' else n; depth=int(c[2]); old=2820*depth/4; bars=BARS[depth]['lock' in c]
        foot=min(lip(4.,2.75,1.35,BX)+lip(5.,2.75,1.6),lip(6.,2.4,1.5)+lip(4.,2.4,1.5)); top,bot=2*n*foot,2*feet*foot
        hook=lambda w:BL/(1/(w*5.5)+5.3/(w*5.5**2/6)); front=2*(hook(2.8)+hook(3.4))+tabs*2*lip(3.6,2.3,1.4)
        click=cn*40*cb*(ch-.3)          # the top pulled forward while it is lifted (0.3 higher): the bumps press on the tongues
        arm=tg+(.8+th-.8)/2; tooth=tw*td**2/6*BL/arm; wall=((10.5-pw)*(th+.8)+10.5*(7.5-th-.8))*BL*.6; solid=tn*min(tooth,wall)          # a tooth of the back bends (its root is the back's upper edge); or the strip of the top behind it tears off between the teeth
        S=[('click',ck),('click below',c0),('nub',nb)]+([('nub of the frame',nf)] if 'lock' in c else []); b=[bend(l,t_,d) for _,(t_,d,l) in S]+[bend(pl,pt,pb)]; f=[bend(l,t_,d+.15) for _,(t_,d,l) in S]+[bend(pl,pt+.3,pb+.3)]
        k=[(1200*t*d/(L+3)**2,1200*(t+.1)*(d+.15)/(L+3)**2) for L,t,d in kc]          # (a front clip, held at both ends; 3 mm longer than the slit: so a model of small squares comes out. What force that gives in the hand nobody can tell from it: four clips, calculated from 2 to 16 N, felt the same)
        O(top>=max(.98*old,bars) and bot>=.98*old and front>=540 and max(f+[x for q in k for x in q])<=1.05 and solid>=1000,f'{c}: lifted by the top {top:.0f} N (bars {bars}), bottom off the walls {bot:.0f} N (older hooks {old:.0f}), top pulled forward {solid:.0f} N by {tn} teeth of the back (until the back is on: {click:.0f} N by the clicks), front pulled off {front:.0f} N; springs bend {max(b):.2f} % at most, printed fat {max(f):.2f} %'+(f'; a front clip: its click bends at most '+', '.join(f'{x:.2f}' for x,_ in k)+' %, 0.05 fat '+', '.join(f'{y:.2f}' for _,y in k)+' %' if k else ''))
    O.end()
