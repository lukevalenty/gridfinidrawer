# 19. How far may a printer be off before a joint no longer closes, or its hooks no longer click behind their ledges?
#     check_range.py [SET ...]      no name: two      ONLY=drawer|cabinet      SQ=name=value,... other settings       ERR=-0.2,...,0.2 errors per face to try
# Both parts are printed again with the same error on every outline (as in check_fit.py). closes: how far the seam stays open with the hooks bent.
# clicks: at that seam the hooks, let go, stand free behind their ledges. opens: how far the joint can then be pulled open until a hook holds.
# holds: what a hook overlaps with its ledge 0.3 mm further on, in mm3 for the whole edge. Ribs are left out.
import check_fit as F
from check_common import *
ERR=[float(x) for x in os.environ.get('ERR','-0.25,-0.2,-0.15,-0.1,-0.05,0,0.05,0.1,0.15,0.2').split(',')]; SQ=tuple(x for x in os.environ.get('SQ','').split(',') if x)
def one(a):
    s,e,p,q,er=a; d=np.array(DIR[p],float); t=[np.eye(3)[i] for i in range(3) if not d[i]]; G={}
    for k,ex in(('bent',F.EX),('rest',F.EX[:3])):
        A,B=(piece(s,'full',x,e if x in DRW else 0,extra=ex+SQ) for x in(p,q)); a_,b_=A.bounding_box(),B.bounding_box(); b=[max(x,y) for x,y in zip(a_[:3],b_[:3])]+[min(x,y) for x,y in zip(a_[3:],b_[3:])]
        if any(b[i+3]-b[i]<-.05 for i in range(3)): return None
        G[k]=[F.crop(F.layers(F.crop(x,b,2.5,AX[n]),n,er,0),b,1.6) for x,n in((A,p),(B,q))]
    thick=lambda x:sum(c.volume() for c in x.decompose() if 2*c.volume()/max(c.surface_area(),1e-9)>.06)          # (0.05 mm of light pressure is no hindrance)
    at_=lambda k,s_,o:G[k][0].translate(tuple((d*s_+t[0]*o[0]+t[1]*o[1]).tolist()))^G[k][1]
    best=(0.,0.); seam=None
    for s_ in(0.,.05,.1,.15,.2,.3,.4):
        cur=at_('bent',s_,best).volume(); st=.1
        while cur>.03 and st>.02:
            w=min((at_('bent',s_,(best[0]+i*st,best[1]+j*st)).volume(),(best[0]+i*st,best[1]+j*st)) for i in(-1,0,1) for j in(-1,0,1) if (i or j) and abs(best[0]+i*st)<=.3+1e-6 and abs(best[1]+j*st)<=.3+1e-6)
            if w[0]<cur-1e-4: cur,best=w
            else: st/=2
        if min(cur,thick(at_('bent',s_,best)))>F.LEFT:          # (the search can end in a corner: look at the whole field once)
            g=min((thick(at_('bent',s_,(i*.1,j*.1))),at_('bent',s_,(i*.1,j*.1)).volume(),(i*.1,j*.1)) for i in range(-3,4) for j in range(-3,4)); best,cur=(g[2],g[1]) if g[0]<=F.LEFT else (best,cur)
        if min(cur,thick(at_('bent',s_,best)))<=F.LEFT: seam=s_; break
    if seam is None: return s,e,p,q,er,None,None,None,None
    click=thick(at_('rest',seam,best)); o=next((x for x in np.arange(.05,1.6,.05) if thick(at_('rest',seam+x,best))>max(.05,click+.05)),None)
    return s,e,p,q,er,seam,click<.1,None if o is None else float(o),None if o is None else at_('rest',seam+o+.3,best).volume()
if __name__=='__main__':
    O=Out('check_range'+('_'+'_'.join(SQ).replace('=','') if SQ else '')); P=[(p,q) for g,nm in((CAB,'cabinet'),(DRW,'drawer')) if os.environ.get('ONLY',nm)==nm for p,q in F.itertools.combinations(g,2)]
    P=[(q,p) if p=='drawer_floor' or q=='drawer_back' and 'side' in p or q=='drawer_face' else (p,q) for p,q in P]
    J=[(s,0,p,q,e) for s in (sys.argv[1:] or ['two']) for p,q in P for e in ERR]; R={}
    for r in work('check_range','one',J,4):
        if r: R.setdefault((r[0],r[2],r[3]),[]).append(r)
    for (s,p,q),L in R.items():
        ok=[r[4] for r in L if r[5] is not None and r[5]<=.2 and r[6] and r[7] is not None]
        O(True,f'{s}: {short(p)} on {short(q)}: works from {min(ok):+g} to {max(ok):+g} per face; ' if ok else f'{s}: {short(p)} on {short(q)}: never works; ','; '.join(f'{r[4]:+g}: '+('does not close' if r[5] is None else f"seam {r[5]:.2f}, {'clicks' if r[6] else 'NO CLICK'}, "+('no hold' if r[7] is None else f'opens {r[7]:.2f}, holds {r[8]:.1f}')) for r in L))
    sys.exit(O.end()>0)
