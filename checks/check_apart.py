# 7. Taking apart: does the release key (part release_key) go in beside every pair, does it bend both hooks far enough, is there room for the
#    key and for two fingers in the empty cabinet, and how many pairs hold each panel?   check_apart.py [SET ...]
#    PLANT=1: the key's prongs are 0.6 mm too close together: no hook may count as released.
# The key lies flat against the neighbour panel; its prongs go into the panel's thickness, between the hooks' heads and the lips. Hooks
# next to each other that are not a pair (the planned single ones) are tried with a key whose prongs are set to them.
from check_common import *
from check_orders import load
PLANT=os.environ.get('PLANT'); KS=[0,.5,.8]+[round(.86+.02*i,3) for i in range(11)]+[1.088]
def blade(o,w0,sg):        # one prong at u = o (its outer edge, towards the lip), from lib/xclip.scad's xf_key: [u, w] from the panel's face
    p=np.array([[o,3.4],[o-.5,3.4],[o-.78,2.2],[o-.78,0],[o-2.2,-1.2],[o-2.2,-6],[o,-6]]); return p
def prism(P,F,t):          # polygon in (u, w), t thick along -v, in the frame F = (origin, u, v, w)
    o,u,v,w=F; return m3.CrossSection([P.tolist()]).extrude(t).transform(tmat(np.array([u,w,-v]).T,o))
def one(a):
    s,g,e=a; tag=s+(f' drawer {e}' if e else ''); N=numbers(s); I=N['in']; n=N['n']; gw,gd=n[0]*42,n[1]*42; o=[]; key=piece(s,'key'); kx=np.asarray(key.to_mesh().vert_properties)[:,:3]
    ends=[max(x for x,y,z in kx if y*q>15.5) for q in(1,-1)]                                      # how far out the prongs stand, both ends of the key
    full={p:bld.man(files(s,'full',p,e)) for p in g}; hold={p:0 for p in g}; C={}
    inner=lambda v:(I[1] if v[0]>.5 else I[0] if v[0]<-.5 else I[2] if v[1]>.5 else I[4] if v[2]>.5 else I[3]) if g==CAB else (gw if v[0]>.5 else 0 if v[0]<-.5 else gd if v[1]>.5 else 0)
    for p in g:
        F=frames(s,p,e)
        if not F: continue
        rest,_=load(s,p,e); H=[pinched(s,p,k,e).decompose() for k in KS]; done=set(); f0=np.round([t['o'] for t in F],2)
        for i,t in enumerate(F):
            if i in done: continue
            u,v,w,h=t['u'],t['v'],t['w'],t['h']
            c=t['w']*t['h']; nb=[r for r in g if r!=p and vol(box(t['o']-.9*u-.3*v+c*.3,t['o']-.3*u-.9*v+c*.7),full[r])>.02]
            mate=[j for j,q in enumerate(F) if j!=i and j not in done and q['u']@u<-.99 and q['v']@v>.99 and abs((q['o']-t['o'])@v)<.1 and abs((q['o']-t['o'])@w)<.1 and 0<(t['o']-q['o'])@u<34]
            mate=min(mate,key=lambda j:np.linalg.norm(F[j]['o']-t['o'])) if mate else None; done.add(i); T=[t]
            if mate is not None: done.add(mate); T.append(F[mate])
            ax=int(np.argmax(np.abs(v))); d0=inner(v); org=t['o'].copy(); org[ax]=d0; W=[]
            hs=[]
            near=lambda p_,X:min(X,key=lambda m:np.linalg.norm(ctr(m)-p_))
            for q in T: c0=ctr(near(q['o']-1.5*q['u']+q['w']*q['h']/2,H[0])); hs.append([near(c0,X) for X in H])          # each hook at every bend
            long=np.ptp(np.array(bb(hs[0][0]))@v)>14
            sp=float((T[0]['o']-T[-1]['o'])@u)/2 if len(T)>1 else None          # half the distance between the two teeth's corners
            # the lip's face beside the head, just below the neighbour: where the prong's back rests
            def lip(q,m):          # from inside the stem outwards: leave the hook, then meet the lip
                b=org+((q['o']-org)@u)*u-v*.6+q['w']*min(1.5,q['h']/2); on=False
                for d in np.arange(-4.,3.,.04):
                    x=b+q['u']*d; y=box(x-.03,x+.03); z=vol(y,m)>1e-6; on=on or z
                    if on and not z and vol(y,rest)>1e-6: return d
                return None
            L=[lip(q,x[0]) for q,x in zip(T,hs)]
            if long or None in L: C.setdefault((p,nb[0] if nb else None,'long arm' if long else 'single'),[]).append((t['o'],['no prong of this key fits: needs a thin blade of its own'] if not long else [],None,None)); hold[p]+=1; [hold.__setitem__(r,hold[r]+1) for r in nb]; continue
            best=None
            for face,sg in((0.,1),(h+(0 if g==CAB else 0),-1)):                 # from the panel's inner face, or from the other one (the floor's underside)
                P=[]; org2=org+w*face
                for q,l in zip(T,L):
                    e0=float((q['o']-org)@q['u'])+l-.05-(.3 if PLANT else 0); P.append(prism(blade(e0,0,1),(org2,q['u'],v,w*sg),1.2))
                own=[(b^rest).volume() for b in P]; oth=[sum((b^full[r]).volume() for r in g if r!=p) for b in P]
                kb=[next((k for k,m in zip(KS,x) if (m^b).volume()<.015),9) for x,b in zip(hs,P)]; sc=sum(own)+sum(oth)
                if best is None or sc<best[0]-1e-3: best=(sc,own,oth,kb,sg,org2,P)
            sc,own,oth,kb,sg,org2,P=best
            half=(float((T[0]['o']-T[-1]['o'])@u)/2+(L[0]+L[-1])/2) if len(T)>1 else None
            hit=lambda b,X:next((f'{short(r)}, {(b^m).volume():.1f} mm3 at {at(ctr(b^m))}' for r,m in X if (b^m).volume()>.3),'')
            for b in P:
                if hit(b,[(p,rest)]): W.append(f'a prong meets its own panel ({hit(b,[(p,rest)])})')
                if hit(b,[(r,full[r]) for r in g if r!=p]): W.append(f'a prong meets a neighbour ({hit(b,[(r,full[r]) for r in g if r!=p])})')
            if min(kb)<.94: W.append(f'bends the hook only {min(kb)*100:.0f} %')
            if max(kb)>1.09: W.append('jams: the hook can not get out of its way')
            # the key's plate and two fingers behind it
            mid=org2+(sum((q['o']-org) for q in T)/len(T)@u)*u; al=lambda a0,a1,b0,b1,c0,c1:m3.Manifold.cube((a1-a0,b1-b0,c1-c0)).translate((a0,b0,c0)).transform(tmat(np.array([u,-w*sg,-v]).T,mid))
            R=[(r,full[r]) for r in g]; pl=hit(al(-6.5,6.5,2,24,.02,4.),R); fg=hit(al(-9,9,14,60,.5,16.),R)
            if pl: W.append(f'no room for the plate ({pl})')
            if fg: W.append(f'no room for two fingers ({fg})')
            C.setdefault((p,nb[0] if nb else None,'pair' if len(T)>1 and sp<9 else 'two single hooks' if len(T)>1 else 'single'),[]).append((t['o'],W,half,min(kb))); hold[p]+=1
            for r in nb: hold[r]+=1
    for (p,nb,k),L in C.items():
        if p.endswith('right') or (nb or '').endswith('right'): continue
        bad=[x for x in L if x[1]]; hv=[x[2] for x in L if x[2]]
        fit='' if not hv else f" prongs {2*min(hv)-.1:.1f} apart over their outer edges"+(f" to {2*max(hv)-.1:.1f}" if max(hv)-min(hv)>.05 else '')+f" (the key's ends: {2*ends[0]:.1f} and {2*ends[1]:.1f})"+(', the key fits' if all(min(abs(x-.05-z) for z in ends)<.13 for x in hv) else ', NEITHER END FITS')+';'
        why={}
        for x in bad:
            for z in x[1]: why.setdefault(z.split(' (')[0]+' ('+z.split(' (')[1].split(',')[0].rstrip(')')+')' if ' (' in z else z,[]).append((x[0],z.split(' at ')[-1].rstrip(')') if ' (' in z else ''))
        if k=='long arm': o.append((True,f"{tag}: {short(p)}'s long arm into {short(nb)}, {len(L)} x: opens with a thin blade from the open rear edge, not with this key (not checked);")); continue
        o.append((not bad and 'NEITHER' not in fit,f"{tag}: {short(p)}'s {k} into {short(nb) if nb else 'nothing'}, {len(L)} x:{fit} bends {min([x[3] for x in L if x[3] is not None],default=0)*100:.0f} % of the travel needed;",*[f"{z} at {' '.join(at(x)+(' (touches at '+y+'))' if y else '') for x,y in P[:2])}{' ...' if len(P)>2 else ''} ({len(P)} x);" for z,P in why.items()]))
    if g==CAB: o.append((I[1]-I[0]>=85 and I[4]-I[3]>=45,f"{tag}: the hand: opening {I[1]-I[0]:.0f} x {I[4]-I[3]:.0f} mm, {I[2]:.0f} mm deep (a flat hand with the key wants about 85 x 45);"))
    m=sorted((v,p) for p,v in hold.items()); o.append((True,f"{tag}: places that hold each part (as many keys have to be in at once, or one edge has to be bent up after the other): "+', '.join(f'{short(p)} {v}' for v,p in m)+f'; first off: {short(m[0][1])};'))
    return o
if __name__=='__main__':
    O=Out('check_apart'+('_planted' if PLANT else '')); J=[(s,g,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee]
    for o in work('check_apart','one',J,3):
        for ok,*t in o: O(ok,*t)
    sys.exit(O.end()>0)
