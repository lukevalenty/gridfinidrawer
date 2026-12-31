# joint_style = "solid": the two bars that hold the cabinet's top lie in the walls beside the top drawer. Does it pass them, and is enough of the wall left?
#     check_top_bar.py [CASE ...]      no name: every kind of top drawer, with and without lock and cover
# The drawer closed and on its way out, each time moved 0.3 mm to either side, up and down: it must not touch a bar, wherever the bar came to rest (up to 3 mm further than drawn). The sliders stand
# still: 0.3 mm. The wall between the bar's groove and the drawer's rail: at least 1 mm, and the side is one piece.
# (A slim drawer's lock finger has its pocket right under the bar's first centimeter: there the two rooms are one, so that is not measured.)
import sys,os
os.environ.setdefault('OMP_NUM_THREADS','2')
from check_common import *
from check_common import _scadfile
_f=_scadfile('check_top_bar')
G=lambda w,d,*r:[f'grid_width={w}',f'grid_depth={d}','num_drawers=2','bin_units=5',*r]; q=lambda v:f'drawer_bin_units=[5,{v}]'
S='drawer_slides_each=["sliders","simple"]'; V='covered_drawers=true'; L=['drawer_lock="blade"','lock_type="spring"']; P='drawer_bottom="pencils"'
C={'one layer':G(4,4,S,q('"one layer"'),P,V),'one layer, sliders':G(4,4,q('"one layer"'),P,V),'one layer, lock':G(4,4,S,q('"one layer"'),P,V,*L),'one layer, safe edges, handle, lock':G(5,5,S,q('"one layer"'),P,V,'safe_edges=true','carry_handle=true',*L),
   'slim':G(4,4,q('"slim"')),'slim, cover':G(4,4,q('"slim"'),V),'slim, lock':G(4,4,q('"slim"'),*L),'slim, cover, lock':G(4,4,q('"slim"'),V,*L),'slim 2x2':G(2,2,q('"slim"')),
   'low 2':G(4,4,S,q('"low 2"'),V),'low 3':G(4,4,S,q('"low 3"'),V),'low 3, lock':G(4,4,S,q('"low 3"'),V,*L)}
for u in(4,5,6,8):
    for n,s in(('sliders',[]),('no sliders',[S])):
        for m,v in(('',[]),(', cover',[V])):
            for k,l in(('',[]),(', lock',L)): C[f'{u} units, {n}{m}{k}']=G(4,4,*s,q(u),*v,*l)
def part(D,t):
    f=f"{bld.N}/cache/tb_{hashlib.sha1((_f+HASH+t+'|'.join(D)).encode()).hexdigest()[:16]}.stl"
    if not os.path.exists(f):
        g=f.replace('.stl',f'.{os.getpid()}.stl')
        e=bld.scad(sum([['-D',x] for x in D+['joint_style="solid"','part="none"','assembly_marks=false',f'T="{t}"']],[]),g,_f,quiet=True)
        if t=='sliders' and 'top level object is empty' in e: return m3.Manifold()          # a drawer without sliders
        if not os.path.exists(g): raise SystemExit(e[-600:])
        os.rename(g,f)
    return bld.man(f)
def wall(W,B,c):            # least height of wall under the left bar's groove, under its outer half, where the rail is cut
    b=B.bounding_box(); z=b[2]-.2; m=9.
    for y in np.arange(b[1]+(16 if 'slim' in c and 'lock' in c else 8),b[4]-22,6.):
        g=m3.Manifold.cube((2.4,.4,m)).translate((b[0]+.8,float(y),z-m))-W
        if not g.is_empty(): m=min(m,z-g.bounding_box()[5])
        if m<=0: break
    return m
def case(c):
    D=C[c]; B,A,S_,W=[part(D,t) for t in('bar','drawer','sliders','side')]; w=0.; at=None
    for s in(0,-3):
        b=B.translate((0,s,0))
        for y in(0,.5,1,2,4,8,15,30,50,80,120,160):
            for dx in(-.3,0,.3):
                for dz in(-.3,0,.3):
                    v=(b^A.translate((dx,-y,dz))).volume()
                    if v>w: w,at=v,(s,y,dx,dz)
    g=9. if S_.is_empty() else min(B.translate((0,s,0)).min_gap(S_,9.) for s in(0,-3)); t=wall(W,B,c); n=sum(x.volume()>.5 for x in W.decompose())
    return w<.02 and g>=.3 and t>=1 and n==1 and (B^W).volume()<.05,f'{c}: drawer touches a bar {w:.2f} mm3'+(f' (bar, way out, x, z: {at})' if w>.02 else '')+f', sliders {g:.2f} mm away, wall under the groove {t:.1f} mm, side in {n} piece(s)'
if __name__=='__main__':
    O=Out('check_top_bar')
    for c in sys.argv[1:] or C: O(*case(c))
    O.end()
