# 1. Is every part one body, does nothing overlap, is the outside size the same as REF's (an older model, see check_common.py)?      check_bodies.py [SET ...]
# Positions: drawers closed and opened in steps, handle folded, raised and half way, lock at both ends and between.
# Two parts may share up to 0.01 mm3 (rounding of curved faces that touch).  Test of the test: PLANT=1 pushes one part 0.3 mm into the next.
from check_common import *
from check_common import _P as P_
LIM=.01; PLANT=os.environ.get('PLANT')
def scene(s,open_=0.,lock=0.,raised=None):
    n=numbers(s); z=n['z']; u=n['u']; d=' '.join(bld.defs(s)); o={}
    for p in CAB: o[p]=bld.man(files(s,'full',p))
    for k,zk in enumerate(z):
        e=u.index(u[k]); op=open_ if np.isscalar(open_) else open_[k]
        for p in DRW: o[f'{k}:{p}']=mv(bld.man(files(s,'full',p,e)),(0,-op,zk))
        for x in('slide_l','slide_r'): o[f'{k}:{x}']=mv(piece(s,x,drawer=e),(0,-op/2,zk))
        if 'flip_pull' in d: o[f'{k}:pull']=mv(piece(s,'pull',drawer=e),(0,-op,zk))
        o[f'{k}:label']=mv(piece(s,'label',drawer=e),(0,-op,zk))
    if 'carry_handle=true' in d:
        o['carry']=piece(s,'carry',extra=('raised=true',)) if raised else piece(s,'carry')
        if raised and raised is not True: raise ValueError
        o['pins']=piece(s,'pins')
    if 'feet=true' in d: o['feet']=piece(s,'feet')
    if 'blade' in d: o['portal']=piece(s,'portal',extra=(f'lock_s={lock}',)); o['bar']=piece(s,'bar',extra=(f'lock_s={lock}',))
    if 'lock_type="spring"' in d: o['cover']=piece(s,'cover')
    return o
def pairs(o,skip=()):
    B={k:bb(m) for k,m in o.items()}; r=[]
    for a,b in itertools.combinations(o,2):
        if (a,b) in skip or np.any(B[a][1]<=B[b][0]) or np.any(B[b][1]<=B[a][0]): continue
        x=o[a]^o[b]; v=x.volume()
        if v>LIM:
            c=sorted(x.decompose(),key=lambda m:-m.volume())[:3]; r.append((a,b,round(v,3),[at(ctr(m)) for m in c]))
    return r
def one(s):
    o=[]; n=numbers(s); d=' '.join(bld.defs(s)); say=lambda ok,*a:o.append((bool(ok),' '.join(map(str,a))))
    bad=[]; cnt=0
    for p in CAB+DRW:
        for e in (drawers(s) if p in DRW else [0]):
            m=bld.man(files(s,'full',p,e)); k=m.decompose(); cnt+=1
            if len(k)!=1: bad.append((p,e,len(k),[(at(ctr(x)),round(x.volume(),2)) for x in sorted(k,key=lambda x:x.volume())[:4]]))
    say(not bad,f'{s}: {cnt} parts, each one body',bad or '')
    base=scene(s)
    if PLANT: base['cabinet_top']=mv(base['cabinet_top'],(0,0,-.3)); base['0:drawer_back']=mv(base['0:drawer_back'],(0,-.3,0))
    ref=snap(REF)[1]; old={p:bld.man(files(s,'full',p,model=ref)) for p in CAB}; old['0:drawer_face']=bld.man(files(s,'full','drawer_face',0,model=ref))
    span=lambda o:(np.min([bb(o[p])[0] for p in old],0),np.max([bb(o[p])[1] for p in old],0))
    (l0,h0),(l1,h1)=span(old),span(base); say(max(abs(l0-l1).max(),abs(h0-h1).max())<.02,f'{s}: outside with one face {at(h1-l1)} mm, REF {at(h0-l0)}')
    dif=[]                         # the outer faces themselves, 0.3 mm under the surface: what changed there
    for a in range(3):
        A=np.array(P_[a],float)
        for e in (0,1):
            x=(l1 if not e else h1)[a]+(.3 if not e else -.3); c=[m3.CrossSection.batch_boolean([m.transform(A).slice(float(x)) for m in o.values()],m3.OpType.Add) for o in ({k:base[k] for k in old},old)]
            x=((c[0]-c[1])+(c[1]-c[0])).offset(-.1).offset(.1)
            if x.area()>1: dif.append((['left','right','front','back','under','top'][2*a+e],round(x.area(),1),'mm2, first at',[round(v) for v in x.decompose()[0].bounds()]))
    o.append((None,f'{s}: outer faces that differ from REF: {dif or "none"}'))
    q=pairs(base)
    was={}                         # squeezed on purpose: rubber feet in their holes, the lock bar's click tongue. Allowed as far as it was before
    def fine(r,lk=0.):
        o=[]
        for x in r:
            k=(x[0],x[1],lk)
            if x[1] in('feet','bar') and x[0].startswith('cabinet'):
                if k not in was: was[k]=vol(bld.man(files(s,'full',x[0],model=ref)),piece(s,x[1],model=ref,extra=(f'lock_s={lk}',) if x[1]=='bar' else ()))
                if x[2]<was[k]*1.02+.05: continue
            o.append(x)
        return o
    q=fine(q)
    say(not q,f'{s}: closed, handle folded, lock shut: {len(base)} pieces, overlaps {len(q)}',*q)
    known={(a,b) for a,b,*_ in q}
    if 'carry_handle=true' in d or 'blade' in d:
        for lk in ((3.,6.,9.,12.) if 'blade' in d else (0,)):
            r=fine(pairs(scene(s,0,lk,True),known),lk); say(not r,f'{s}: handle raised'+(f', lock bar {lk:g} of 12 mm' if 'blade' in d else '')+f': overlaps {len(r)}',*r)
    full=np.array(n['open'],float)          # (each drawer as far as it goes)
    for op in (np.minimum(12.,full),full/4,full/2,full*.75,full-2):
        r=fine(pairs(scene(s,op,12. if 'blade' in d else 0),known),12.); say(not r,f'{s}: all drawers {op.max():.0f} mm open: overlaps {len(r)}',*r)
    return s,o
if __name__=='__main__':
    O=Out('check_bodies' if not PLANT else 'check_bodies_planted')
    for s,o in work('check_bodies','one',sets(sys.argv[1:])):
        for ok,t in o: O.say('   ',t) if ok is None else O(ok,t)
    sys.exit(O.end()>0)
