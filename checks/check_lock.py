# 20. The drawer lock's blades: locked, how far does each drawer come before a blade stops it, on how much solid; unlocked, does it pass freely?
#     check_lock.py [SET ...]      no name: every set-up with the lock, and covered 4 and 5 unit drawers, open 4 unit ones, a mix
# Both blades (left and right) of every drawer. Stop area = overlap per mm of travel, 0.3 mm behind first touch. The lock as printed: two fingers a side, 1.4 mm2 each
# (1.2 high, 1.15 behind the blade). Less than that, or fewer fingers: BAD.
from check_bodies import *
MORE={'c4':['num_drawers=3','bin_units=4','covered_drawers=true','drawer_lock="blade"'],'c5':['num_drawers=2','bin_units=5','covered_drawers=true','drawer_lock="blade"'],'o4':['num_drawers=3','bin_units=4','drawer_lock="blade"'],
      'cm':['num_drawers=3','drawer_bin_units=[6,4,5]','covered_drawers=true','drawer_lock="blade"']}
bld.SETS.update(MORE)
def lock(s):
    o=[]; P0=piece(s,'portal',extra=('lock_s=0',)); P1=piece(s,'portal',extra=('lock_s=12',)); A=scene(s,0,0); K=[k for k in A if 'drawer_side' in k]; mid=sum(bb(P0)[i][0] for i in(0,1))/2
    for k in K:
        m=A[k]; f=lambda P,d:(P^mv(m,(0,-d,0))).volume(); v0=f(P0,0)
        d=0.
        while d<14 and f(P0,d)-v0<.05: d=round(d+.1,2)
        a=(f(P0,d+.6)-f(P0,d+.3))/.3 if d<14 else 0
        z=(P0^mv(m,(0,-d-.5,0))); n=len(z.decompose()) if d<14 else 0
        w=max(f(P1,x) for x in np.arange(0,40,.5)); o.append((v0<.02 and d<2.5 and a>=2.6 and n>=2 and w<.02,f'{s}: {k}: locked, stops after {d:.1f} mm on {a:.1f} mm2 at {n} fingers; unlocked, touches {w:.2f} mm3'))
    return o
if __name__=='__main__':
    O=Out('check_lock'); L=sys.argv[1:] or [s for s in bld.SETS if any('blade' in x for x in bld.defs(s))]
    for o in work('check_lock','lock',L): [O(*x) for x in o]
    O.end()
