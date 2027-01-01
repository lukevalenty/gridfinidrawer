# Can every push be made with two hands, and is there room for them?     check_hands.py [CASE ...]      cases as in check_together.py; no name: a few of them
# CALCULATED: springs as simple beams (PLA 3000 N/mm2), friction 0.3, every outline printed 0.05 mm too fat, parts as heavy as if they were solid. Nothing here was measured on a print. At most 30 N for a push with
# both hands, 15 N for one thumb. (30 N: the weight of three liters of water.)
# Snug and firm: on the last mm fins are pressed flat, once. Each: one layer, 0.3 wide at the crest and 6 mm wider for every mm pressed, at 100 N/mm2 (a guess between 60 and 150), friction on both faces and the
# fin's slope: 0.93 of that along the way. Two for a side, four for the top, four for the back. That may take 75 N: both palms, for one mm, once.
# Where the hands go:   a side        its front end is free: push it, or pull at its rear end, low down, near the bottom        the back        press on its lower edge
#                       (the back comes last, easiest with the cabinet upside down: one presses down on its lower edge. Opening: a thumb in each hollow of its outer face, near the top, the fingers on the top's edge)
#                       lock frame    both ends of its crossbar, down as one lets it in, up from inside the open front
#                       the top       its front edge, left and right, with the cabinet's back against one's belly or a wall. Opening: both thumbs inside, on the two tongues that say PRESS, the fingers on the top's
#                                     front edge: press and pull
# Room, on the real shapes: a thumb (round, 18 wide, 15 high) comes in through the open front as far as the middle of a tongue, a finger under each end of the waiting crossbar, and nothing is in its way.
import sys
from check_stays import *
PLANT=os.environ.get('PLANT')          # check_all.sh -t: stiff: a tongue 4 mm thick; slope: the bottom's clicks let go as easily as they go in; room: the inside is filled up to 9 mm under the top. Both have to be found
CASES=['1x2','2x2','4x4','8x2','8x8','one slim drawer','lock, spring','lock, 3x2','lock, 7x4','lock with a click, 8x3','lock, one layer on top','carry handle, lock, cover, safe edges','thick printer','ten drawers','safe edges','snug, 2x2','snug, 8x8','firm, lock, 4x4, safe edges']
FAT=.05; THUMB=(18.,15.)
def hands(c):
    D=C[c]; N=nums(D); lock=N[7][0]; P={q:part(D,q) for q in CABINET}; B,L,R,Q,T=P.values(); X=L+R; o=[]; g=lambda m:grams(m)*G_*MU
    h,up,t,w,l,y,at,on_=N[8]; t=4 if PLANT=='stiff' else t; F1=over(push(t,w+2*FAT,l,h+FAT)); n=sum(on_); q=N[10]; q=q[:-1]+[45] if PLANT=='slope' else q; F0=over(push(q[2],q[3]+2*FAT,q[4],q[0]+FAT))
    Bk=N[9][0]; F2=Bk[4]*push(Bk[0]+2*FAT,Bk[1],Bk[2],Bk[3]+FAT); J=[('a side forward',F0+g(L)),('the top to the rear',n*F1+g(T)+(g(X+B) if lock==2 else 0)),('the back on',F2),('the back home',2*MU*F2+g(Q)),('the back off again',steep(F2))]          # (with the lock spring this is done upside down, and the cabinet slides over the top)
    if lock: Fk=N[9][1]; J.append(('the lock frame down, and up again',Fk[4]*over(push(Fk[0]+2*FAT,Fk[1],Fk[2],Fk[3]+FAT))))
    bad=[f'{a} takes {f:.0f} N' for a,f in J if f>30]
    last=lambda e,h:[n*.93*100*.2*(.3+6*d) if d>0 else 0. for n,d in((2,N[11][1]-N[11][0]+2*e+h),(4,N[11][1]-N[11][0]+2*e+h),(4,N[11][3]-N[11][2]+4*e+h))] if N[11] else []
    snug=[last(0,.07),last(.0125,.1)]
    if N[11] and max(snug[1])>75: bad.append(f'the last mm takes {max(snug[1]):.0f} N')
    # with the back off, and nobody able to press: the bottom is pulled forward, over the slope of its clicks. Each side, also when every outline is 0.05 fatter or thinner, and with less or more friction
    pull=[leans(push(q[2],q[3]+2*e,q[4],q[0]),q[-1],m) for e,m in((-.05,MU),(.05,MU),(0,.25),(0,.35))]
    if not(10<=min(pull) and max(pull)<=45): bad.append(f'the bottom comes off with {min(pull):.0f} to {max(pull):.0f} N a side')
    a=l-5.2-at; I=(w+2*FAT)*t**3/12; press=6*E_*I*h/(a*a*(3*l-a)); deep=press*a**3/3/E_/I          # a thumb close to the wall, or beside the shelf for a one-layer drawer; how far it has to go in there
    if press>15: bad.append(f'a thumb has to press with {press:.0f} N')
    if deep>1.2: bad.append(f'a thumb has to go {deep:.1f} mm in')
    A=B+X+Q
    if PLANT=='room': b=B.bounding_box(); A=A+box((b[0],b[1],b[2]),(b[3],b[4],T.bounding_box()[2]-9))
    if lock: Fr=part(D,'lock_frame'); A=A+Fr+(part(D,'lock_cover') if lock==2 else m3.Manifold())
    zt=T.bounding_box()[2]; xl=L.bounding_box()[0]+8.55; xr=R.bounding_box()[3]-8.55; x0_=at-THUMB[0]/2; tw=min(THUMB[0],(xr-xl)/2-x0_-.2); hand=0
    def finger(x0,x1,z,y1): return m3.Manifold.extrude(m3.CrossSection.circle(.5,40).scale((x1-x0,THUMB[1])),y1+40).rotate((90,0,0)).translate(((x0+x1)/2,y1,z-THUMB[1]/2))          # round
    for x0,x1,on in((xl+x0_,xl+x0_+tw,on_[0]),(xr-x0_-tw,xr-x0_,on_[1])):
        if on:
            hand+=1; q=v(finger(x0,x1,zt-.15,y+6),A)
            if q>.5: bad.append(f'no room for a thumb under a tongue ({q:.0f} mm3 in its way)')
    free_h=zt-(B.bounding_box()[5])
    if lock:
        W=Fr.translate((0,0,-N[0][3])); zb=(W^box((xl+8,-1,zt-20),(xl+16,8,zt+5))).bounding_box()[2]
        for x0,x1 in((xl+6,xl+22),(xr-22,xr-6)):
            q=v(finger(x0,x1,zb-.05,12),B+X+Q+T)
            if q>.5: bad.append(f'no room for a finger under the waiting crossbar ({q:.0f} mm3)')
    e=T^box((-99,T.bounding_box()[1]-1,zt-1),(999,T.bounding_box()[1]+1.2,zt+20)); s=[(e^box((a-1e-3,-99,-999),(b,99,999))).volume()/1.2 for a,b in((xl-9,xl+15),(xr-15,xr+9))]          # the top's front edge, left and right
    if min(s)<60: bad.append(f'only {min(s):.0f} mm2 of the top\'s front edge to push on')
    return not bad,f'{c}: '+('; '.join(bad)+'; ' if bad else '')+', '.join(f'{a} {f:.0f} N' for a,f in J)+f'; opening: {hand} thumb(s) with {press:.0f} N, {deep:.1f} mm in'+(f'; the last mm, the fins pressed flat the first time: a side {snug[0][0]:.0f}, the top {snug[0][1]:.0f}, the back {snug[0][2]:.0f} N on a true printer, {snug[1][0]:.0f}, {snug[1][1]:.0f}, {snug[1][2]:.0f} N on the tightest one it is for' if N[11] else '')+f'; the bottom without pressing, the back off: {pull[0]:.0f} to {pull[1]:.0f} N a side (with less or more friction {pull[2]:.0f} to {pull[3]:.0f}); {free_h:.0f} mm free under the top'
if __name__=='__main__':
    O=Out('check_hands'+(f'_planted_{PLANT}' if PLANT else ''))
    for c in sys.argv[1:] or (['2x2'] if PLANT else CASES):
        try: O(*hands(c))
        except RuntimeError as x: O(False,f'{c}: {x}')
    sys.exit(O.end()>0)
