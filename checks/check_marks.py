# 6. Marks: each group of dots or bars is whole (not cut by a slot or an edge), has its partner on the neighbour's face right across, with
#    the same number, is hidden once joined, and every hook has a mark near it.   check_marks.py [SET ...]
#    PLANT=1: one bar of the top is taken away and one group of the back moved by 5 mm; both must be found.
from check_common import *
PLANT=os.environ.get('PLANT'); RIM=.4; NEAR=42.
N8=[np.array(v,float)/np.linalg.norm(v) for v in itertools.product((-1,0,1),repeat=3) if 0<sum(map(abs,v))<3]
def groups(s,p,e):
    m=piece(s,'marks',p,e); b=piece(s,'nomarks',p,e); full=bld.man(files(s,'full',p,e)); o=[]
    C=[c for c in m.decompose() if c.volume()>.02]
    if PLANT and p=='cabinet_top': C=C[1:]
    G=[]                   # bars and dots of one group stand 2 to 2.2 mm apart
    for c in C:
        x=ctr(c); j=[g for g in G if min(np.linalg.norm(x-y) for y,_ in g)<2.6]
        n=[(x,c)]+[z for g in j for z in g]; G=[g for g in G if not any(g is h for h in j)]+[n]
    for g in G:
        P=[]
        for x,c in g:
            cut=c^b; v=cut.volume()
            if v<.01: P.append((0,c.volume(),0.,x,np.zeros(3),1.)); continue
            n=min(N8,key=lambda n:(cut.translate(tuple((n*.35).tolist()))^b).volume()); q=ctr(cut)          # n: out of the face
            t=[x for x in np.eye(3) if abs(x@n)<.01]; t.append(np.cross(n,t[0])); t=t[:1]+[t[-1]]; rim=[]
            for k in t[:2]:                     # solid beside the mark, just under the face, both ways along the face
                for sg in(1,-1):
                    r=cut.translate(tuple((k*sg*RIM).tolist()))-cut; r=r-m; w=r.volume(); rim.append((r^full).volume()/w if w>1e-4 else 1.)
            P.append((v,c.volume(),v/max(1e-9,c.volume()),q,n,min(rim)))
        o.append(dict(n=len(g),c=np.mean([x[3] for x in P],0),v=[x[0] for x in P],nrm=P[0][4],rim=min(x[5] for x in P),bars=max(np.ptp(np.array(bb(g[0][1])),0))>3))
    if PLANT and p=='cabinet_back': o[0]['c']=o[0]['c']+[5,0,0]
    return o,full
def one(a):
    s,g,e=a; tag=s+(f' drawer {e}' if e else ''); G={p:groups(s,p,e) for p in g}; o=[]
    for p in g:
        L,full=G[p]; W=[]; vs=[v for x in L for v in x['v']]
        if not L: o.append((False,f'{tag}: {short(p)}: no marks')); continue
        for x in L:
            typ=np.median([v for y in L if abs(abs(y['nrm']@x['nrm'])-1)<.01 for v in y['v']]); 
            if min(x['v'])<.9*typ: W.append(f"cut off at {at(x['c'])} ({min(x['v'])/max(typ,1e-9)*100:.0f} % left);")
            if x['rim']<.75: W.append(f"runs into a slot or an edge at {at(x['c'])};")
            near=[(np.linalg.norm(y['c']-x['c']),q,y) for q in g if q!=p for y in G[q][0] if y['nrm']@x['nrm']<-.9]
            if not near or min(near,key=lambda z:z[0])[0]>1.5: W.append(f"no partner across from {at(x['c'])}{', nearest %.1f mm off'%min(near,key=lambda z:z[0])[0] if near else ''};"); continue
            d,q,y=min(near,key=lambda z:z[0])
            if y['n']!=x['n']: W.append(f"{x['n']} here, {y['n']} on {short(q)} at {at(x['c'])};")
            if y['bars']!=x['bars']: W.append(f"dots against bars at {at(x['c'])};")
            x['q']=q; n=x['nrm']; k=np.where(abs(n)<.3)[0]; r=2.6; u=np.eye(3)[k[0]]; v=np.cross(n,u); pts=[x['c']+u*i+v*j+n*1.6 for i in(-r,0,r) for j in(-1.2 if x['bars'] else -.6,1.2 if x['bars'] else .6)]
            Q=G[q][1]; miss=sum(vol(box(z-.1,z+.1),Q)<.003 for z in pts)
            if miss: W.append(f"not covered by {short(q)} at {at(x['c'])};")
        fr=frames(s,p,e); far=[]; none=set()
        for t in fr:           # the neighbour this tooth goes into
            c=t['w']*t['h']; nb=[r for r in g if r!=p and vol(box(t['o']-.9*t['u']-.3*t['v']+c*.3,t['o']-.3*t['u']-.9*t['v']+c*.7),G[r][1])>.02]
            m=[np.linalg.norm(x['c']-t['o']) for x in L if x.get('q') in nb]
            if not m: none.update(short(r) for r in nb)
            elif min(m)>NEAR: far.append(at(t['o'])+f' ({min(m):.0f} mm)')
        if far: W.append(f"{len(far)} hooks with no mark within {NEAR:.0f} mm: {' '.join(far[:4])};")
        if none: W.insert(0,f"NO MARKS on the edge to {' and '.join(sorted(none))};")
        o.append((not W,f"{tag}: {short(p)}: {len(L)} groups, "+', '.join(f"{sum(1 for x in L if x['n']==n and x.get('q')==q)} x {n} {'bars' if [x for x in L if x['n']==n and x.get('q')==q][0]['bars'] else 'dots'} to {short(q)}" for n,q in sorted({(x['n'],x.get('q')) for x in L if x.get('q')}))+';',*W[:6]))
    # the same number means the same edge kind, and no two kinds of one part share a number with another neighbour (left and right count as one)
    K={}
    for p in g:
        for x in G[p][0]:
            if x.get('q'): K.setdefault((p.replace('left','').replace('right',''),x['n'],x['bars']),set()).add(x['q'].replace('left','').replace('right',''))
    amb=[f"{short(k[0])}: {k[1]} {'bars' if k[2] else 'dots'} on the edges to {' and '.join(sorted(short(v) or 'walls' for v in V))};" for k,V in K.items() if len(V)>1]
    o.append((True,f'{tag}: same number on two edges of one part (told apart only by the edge):',*(amb or ['none;'])))
    return o
if __name__=='__main__':
    O=Out('check_marks'+('_planted' if PLANT else '')); J=[(s,g,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee if not(PLANT and g==DRW)]
    for o in work('check_marks','one',J,3):
        for ok,*t in o: O(ok,*t)
    sys.exit(O.end()>0)
