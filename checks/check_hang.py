# The cabinet hangs from its top, is tilted and turned any way, and jolted: does any spring carry?     check_hang.py [CASE ...]      cases as in check_together.py; no name: a few of them
# 30 kg at 3 g, 883 N. That pulls every part against all others in all six directions (hanging: down; front tilted up: to the rear; front down: forward; on its sides: left, right; dropped onto its feet: up).
# EVERY PART HAS TO MEET SOLID PLASTIC, with all springs taken out of the model, and takes the whole 883 N by itself there (more than it ever gets): at most 20 N/mm2, half of what PLA Basic bears (40, reduced
# from its data sheet). The only direction without solid plastic is the back's way down: nothing but its own weight pulls it there, and its nubs have to hold that at 3 g twice over (parts as heavy as if solid).
# With the lock: what the locked drawers press on, tilted forward, is the LOCK FRAME. Its bar and cover carry nothing but themselves.
# The table: by part and direction, how far it can move until it stands, and the area it stands on. Calculated on the shapes; nothing here was measured on a print.
import sys
from check_stays import *
from check_load import carries
PLANT=os.environ.get('PLANT')          # check_all.sh -t: teeth: the back without its teeth has to be found
CASES=['1x2','2x2','4x4','8x8','2x7','carry handle','carry handle, lock, cover, safe edges','lock, spring','lock with a click, 4x4','one layer lowest','2 wide, one layer lowest','one slim drawer','no feet','safe edges','snug, 1x2','snug, 4x4, safe edges','snug, 8x8','snug, lock, 4x4, safe edges']
DIR=(('down',(0,0,-1)),('up',(0,0,1)),('forward',(0,-1,0)),('to the rear',(0,1,0)),('left',(-1,0,0)),('right',(1,0,0))); MOST=20.
KG={'one slim drawer':15}          # (one drawer of 2 x 2 squares, 3 units high, never weighs 30)
def hang(c):
    D=C[c]; N=nums(D); free=D+['sd_no_spring=true']; P={q:part(free if q in('cabinet_top','cabinet_bottom') else D,q) for q in CABINET}; o=[]; add=lambda l:m3.Manifold.batch_boolean(list(l),m3.OpType.Add)
    if PLANT=='teeth': zt=P['cabinet_top'].bounding_box()[2]; b=P['cabinet_back'].bounding_box(); P['cabinet_back']=P['cabinet_back']-box((b[0]-1,b[1]-1,zt-.05),(b[3]+1,b[1]+7.6,zt+9))
    LOAD=KG.get(c,30)*9.81*3
    def row(n,m,X,own=()):
        r=[]; ok=True
        for d,u in DIR:
            s,w=carries(m,X,u)
            if s>0 and LOAD/s<=MOST: r.append(f'{d} {w:.2f} mm, {s:.0f} mm2')
            elif d in own: r.append(f'{d} {own[d][1]}'); ok&=own[d][0]
            else: ok=False; r.append(f'{d} '+(f'ONLY {s:.0f} mm2 after {w:.2f} mm' if s else 'NOTHING SOLID'))
        o.append((ok,f'{c}: {n}: '+'; '.join(r)))
    F=holds(N)['back']; w3=grams(P['cabinet_back'])*G_*3
    for q,m in P.items(): row(q.replace('cabinet_','').replace('side_','').upper(),m,add(x for p,x in P.items() if p!=q),{'down':(F>=2*w3,f'its nubs, {F:.0f} N; itself at 3 g: {w3:.1f} N')} if q=='cabinet_back' else {})
    H=part(D,'handle')
    if not H.is_empty(): row('CARRY HANDLE, raised',H,P['cabinet_top']+part(D,'handle_pins'))
    if N[7][0]:
        K=part(D,'lock_bar'); Fr=part(D,'lock_frame').translate((0,0,N[7][2])); cab=add(P.values()); s,w=carries(Fr,cab+K,(0,-1,0)); o.append((s>0 and LOAD/s<=MOST,f'{c}: LOCK FRAME, all locked drawers pressing on it, forward: {w:.2f} mm, {s:.0f} mm2'))
        s,w=carries(P['cabinet_top'],Fr,(0,-1,0)); o.append((True,f'{c}: (LOCK FRAME alone, without the back, would stop the top forward after {w:.2f} mm on {s:.0f} mm2)'))
    return o
def one(c):
    try: return hang(c)
    except RuntimeError as x: return [(False,f'{c}: {x}')]
if __name__=='__main__':
    O=Out('check_hang'+(f'_planted_{PLANT}' if PLANT else ''))
    for r in work('check_hang','one',sys.argv[1:] or (['2x2'] if PLANT else CASES)):
        for x in r: O(*x)
    sys.exit(O.end()>0)
