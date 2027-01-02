# Does anything start in the air? Every part in the pose it prints in, cut into 0.2 mm layers as the slicer does (at mid layer): a patch of a layer that touches nothing of
# the layer below is an island (but for the tongues of a flush bottom: they stand on part drawer_floor_supports).     check_islands.py [SET ...]       ONLY=cabinet: panels only.   PLANT=1: a small bar is hung over the first part; must give BAD
from check_common import *
from concurrent.futures import ThreadPoolExecutor
PLANT=os.environ.get('PLANT'); LH=.2; MINA=.003
# low and slim drawers with sliders (they have no part for the back). Their tongues for the front stand on the bed, also with low edges
LOW={f'{u}{e}':['grid_width=3','grid_depth=2','num_drawers=2',f'drawer_bin_units=["{u}",5]',*more] for u in('low 2','low 3','slim') for e,more in(('',[]),(', low edges',['low_drawers=true']))}; bld.SETS.update(LOW)
# the top with the lock's spring under a handle with much room for the hand, 4 deep: the hinges' slits come up to the roof over the spring
ROOF={'4 deep, much room for the hand':[*bld.SETS['carry'],'carry_handle_clearance=70'],'5 wide, 4 deep, much room for the hand':[*bld.SETS['carry'],'grid_width=5','carry_handle_clearance=70']}; bld.SETS.update(ROOF)
def islands(m):
    b=m.bounding_box(); z0=b[2]; n=int(round((b[5]-z0)/LH)); o=[]; low=None
    for k in range(n):
        c=m.slice(float(z0+(k+.5)*LH))
        if low is not None:
            for q in c.decompose():
                if q.area()>MINA and (q^low).area()<1e-4: u=q.bounds(); o.append((round((k+1)*LH,1),[round(float(v),2) for v in u],round(q.area(),3)))
        low=c
    return o
def one(s):
    o=[]; P=['cabinet_top'] if s in ROOF else [p for p in bld.CAB+bld.DRW+bld.SLD if p!='drawer_back'] if s in LOW and os.environ.get('ONLY')!='cabinet' else bld.CAB if os.environ.get('ONLY')=='cabinet' else bld.CAB+bld.DRW+bld.SLD; f=bld.build(s,P,layout=True)
    for i,p in enumerate(P):
        m=bld.man(f[p])
        if PLANT and i==0: b=m.bounding_box(); m=m+m3.Manifold.cube((3,.2,.6)).translate((b[0]+20,b[1]-3,b[2]+4))
        r=[x for x in islands(m) if not (p=='drawer_floor' and 'covered_drawers=true' in bld.defs(s) and 2.6<x[0]<2.9)]; o.append((not r,f'{s}: {short(p)}: '+(f'{len(r)} patches start in the air: '+'; '.join(f'at {z} mm {b} {a} mm2' for z,b,a in r[:6]) if r else 'nothing starts in the air')))
    return s,o
if __name__=='__main__':
    O=Out('check_islands')
    for s in sets(sys.argv[1:]):
        for ok,t in one(s)[1]: O(ok,t)
    O.end()
