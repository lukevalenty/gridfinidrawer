# 2. Every hook on its own: air all round at rest, free at the travel it needs, meets its stop, roots and lips solid, tooth behind a ledge.
#    check_hooks.py [SET ...]        PLANT=bridge: one slot of the top is bridged in the test      PLANT=old: the slots end at the panel's edge
#    (an old mistake, made in a copy of the model). Both must give BAD.
# Hooks are told apart as separate pieces of the part without its body, so a hook that hangs on its own panel shows up here and nowhere else.
from check_common import *
import check_common as cc
PLANT=os.environ.get('PLANT'); AIR=.29; UNDER=.39; SEAM=.2; E=.15
if PLANT=='old' and not getattr(cc,'planted',False):      # (a worker loads this file twice)
    d=f'{TMP}/plant_old/{HASH}_{os.getpid()}'; shutil.rmtree(d,ignore_errors=True); shutil.copytree(os.path.dirname(SNAP),d+'/model'); f=d+'/model/lib/xclip.scad'; t=open(f).read(); u=t.replace('xc_own_cut_(c, lo, hi, v1, notch);','xc_own_cut_(c, lo, hi, 0, notch);')
    assert u!=t,'nothing planted'; open(f,'w').write(u); cc.HASH,cc.SNAP=snap(d+'/model/gridfinidrawer.scad'); cc.planted=True
def near(p,L): return min(L,key=lambda x:np.linalg.norm(ctr(x)-p))
def free(h,M,d,top=.8):    # how far a hook can move along d before it touches M
    a,b=0.,top
    if (mv(h,d*top)^M).volume()<2e-4: return top
    for _ in range(6): c=(a+b)/2; a,b=(c,b) if (mv(h,d*c)^M).volume()<2e-4 else (a,c)
    return a
def slits(P,r):            # what closes up when every face grows by r (concave corners alone don't count)
    J=m3.JoinType.Round; q=P.offset(r,J,2.,32).offset(-r,J,2.,32)-P; return [c for c in q.decompose() if c.area()>.06]
def one(a):
    s,grp,e=a; tag=s+(f' drawer {e}' if e else ''); n=numbers(s); GO=n['pinc' if grp==CAB else 'pin'][0]; o=[]; parts=[p for p in grp]
    full={p:bld.man(files(s,'full',p,e)) for p in parts}; R=[]
    for p in parts:
        F=frames(s,p,e)
        if not F: continue
        rest=piece(s,'rest',p,e)
        if PLANT=='bridge' and p==parts[0]:          # a lump that joins a hook's spring to the panel beside it
            q=next(q for q in F if q['h']<=6); h=near(ctr(near(q['o']-1.5*q['u']+q['w']*q['h']/2,pinched(s,p,0,e).decompose())),pinched(s,p,0,e).decompose())
            L_=[box(c-.45,c+.45) for x in np.arange(-9,9,.4) for y in np.arange(-6,1,.4) for c in [q['o']+x*q['u']+y*q['v']+q['w']*q['h']/2]]; rest=rest+next(b for b in L_ if vol(b,h)>.01 and vol(b,rest)>.01)
        X=[pinched(s,p,k,e).decompose() for k in(0,1,GO,GO+.08,1.5,1.1)]
        ax=AX[p]; dn=np.zeros(3); dn[ax]=BED[p]; m=full[p]
        if len(X[0])!=len(F): o.append((False,f'{tag}: {p}: {len(F)} hooks drawn but {len(X[0])} separate moving pieces'))
        # moving pieces this script does not know about?
        z=sorted(((full[p]-rest)-m3.Manifold.batch_boolean(X[0],m3.OpType.Add)).decompose(),key=lambda c:-c.volume())
        if z and z[0].volume()>12: o.append((False,f'{tag}: {p}: a moving piece this check does not know, {z[0].volume():.0f} mm3 at {at(ctr(z[0]))}'))
        sol=[((b^rest).volume()/b.volume(),ctr(b)) for b in piece(s,'solid',p,e).decompose()]; w=[(round(float(v),2),at(c)) for v,c in sol if v<(.7 if 'side' in p else .84)]          # (the drawer's side ends 0.3 before the back, the box does not: up to 0.28 of it is air there)
        o.append((not w,f'{tag}: {short(p)}: roots and lips solid, least {min(v for v,_ in sol):.2f} of the wanted volume',*w[:6]))
        for q in F:
            c=q['o']-1.5*q['u']+q['w']*q['h']/2; h=[near(ctr(near(c,X[0])),x) for x in X]
            arm=np.ptp(np.array(bb(h[0]))@q['v'])>14
            if arm: far=min(np.array(bb(h[0]))@q['v']); h=[x.trim_by_plane(tuple(q['v'].tolist()),float(far+.6)) for x in h]     # a long arm: not the fillets at its root
            nb=[r for r in parts if r!=p and vol(box(q['o']-.9*q['u']-.3*q['v']+q['w']*q['h']*.3,q['o']-.3*q['u']-.9*q['v']+q['w']*q['h']*.7),full[r])>.02]
            real=h[0]^m; lack=h[0].volume()-real.volume()        # what of the drawn hook the finished part really has
            g=[x.min_gap(rest,2.) for x in h]; v=[vol(x,rest) for x in h]
            under=next((d for d in np.arange(.1,1.21,.05) if vol(mv(h[0],dn*d),rest)>1e-3),9.); over=next((d for d in np.arange(.1,1.21,.05) if vol(mv(h[0],-dn*d),rest)>1e-3),9.)
            r=dict(p=p,h=q['h'],nb=nb[0] if nb else None,o=q['o'],air=g[0],air_v=v[0],need=g[1],need_v=v[1],stop=g[2],stop_v=v[3],late_v=v[4],arm=arm,lack=lack,under=under,over=over)
            if nb:
                N=full[nb[0]]; dv=q['v']; pl=0.
                for d in np.arange(.02,.61,.02):
                    if vol(real,mv(N,dv*d))>.004: break
                    pl=d
                r['play']=pl; r['hold']=vol(real,mv(N,dv*(pl+.42))); T=min(vol(h[1],mv(N,dv*d)) for d in(1.,)); r['pass']=min(h[1].min_gap(mv(N,dv*d),2.) for d in np.arange(.6,6.5,.3)); r['pass_v']=max(vol(h[1],mv(N,dv*d)) for d in np.arange(.6,6.5,.3))
                r['side']=max(free(x,rest,-q['u'])+min(free(x,mv(N,dv*d),q['u']) for d in np.arange(.3,6.5,.3)) for x in(h[1],h[5]))-4*E        # along the tooth: from its stop to the ledge's edge
                # printed 0.15 fatter: which slits round this hook close up? (at half its height, in the print plane)
            A=np.array(cc._P[ax],float); z=float(np.dot(c,np.eye(3)[ax])); sl=m.transform(A).slice(z); ij=[(1,2),(2,0),(0,1)][ax]; cc_=c[list(ij)]; b=sl^m3.CrossSection.square((26.,26.)).translate((float(cc_[0]-13),float(cc_[1]-13)))
            hb=h[0].transform(A).slice(z).offset(.35); r['shut']=[at([*x.bounds()]) for x in slits(b,E) if (x^hb).area()>.03]
            R.append(r)
    J={}; pair=lambda x:x.replace('side_left','side').replace('side_right','side') if x else x       # (left and right in one line)
    for r in R: J.setdefault((pair(r['p']),pair(r['nb'])),[]).append(r)
    for (p,nb),L in J.items():
        t=f'{tag}: {short(p) or "wall"} into {(short(nb) or "wall") if nb else "NOTHING"}, {len(L)} hooks:'.replace('d.:','d.side:').replace('d. ','d.side '); lo=lambda k:min(r[k] for r in L); W=[]
        if not nb: o.append((False,t+' no ledge under these teeth',[at(r['o']) for r in L][:6])); continue
        def need(why,f): W.extend(f'{why} at {at(r["o"])};' for r in [r for r in L if not f(r)][:4])
        need('HANGS ON ITS OWN PANEL or too little air',lambda r:r['air']>=(.24 if r['p'].startswith('cabinet') else AIR) and r['air_v']<1e-6); need('too little air under it',lambda r:r['under']>=UNDER)
        need('can not bend far enough',lambda r:r['need_v']<1e-4 and r['need']>.02); need('hits the neighbour on the way in',lambda r:r['pass_v']<.02); need('PART OF THIS HOOK IS CUT AWAY by something else in the part,',lambda r:r['lack']<.3); need('no stop',lambda r:r['stop']<.06 or r['stop_v']>1e-4 or r['arm'] and r['late_v']>1e-4)       # (a long arm may stop later, up to 1.5 times its travel)
        top=max(r['hold'] for r in L); need('tooth hardly caught',lambda r:r['hold']>.6*top and r['hold']>(.31 if 'drawer' in r['p'] or nb!='cabinet_side' else .2)*r['h'])       # (the walls' short hooks have a cut at the tip: T posts carry there)
        op=lambda x:'open' if x>5 else '%.2f'%x
        o.append((not W,f"{t} air at rest {lo('air'):.2f}, towards the bed {op(lo('under'))}, away from it {op(lo('over'))}; bent as needed {lo('need'):.2f} to its stop, {lo('pass'):.2f} to the neighbour; caught {lo('hold'):.1f} to {top:.1f} mm3 0.42 mm behind its play;"+(' its stop comes late, between 1.09 and 1.5 times the travel;' if any(r['arm'] and r['stop']>=.06 and r['stop_v']<=1e-4 for r in L) else ''),*W))
        W=[]; pl=lo('play'); sp=lo('side'); sh=[r['shut'] for r in L if r['shut']]
        o.append((pl>=SEAM-.011 and sp>=0 and not sh,f"{t} PRINTER ERROR: play behind the ledge {pl:.2f} (a seam {SEAM} open needs {SEAM}); room left while clicking in, all parts {E} fatter: {sp:.2f}; hooks whose slits close then: {len(sh)}",*[f'at {sh[0][0]}' if sh else '']))
    return o
if __name__=='__main__':
    O=Out('check_hooks'+(f'_planted_{PLANT}' if PLANT else '')); J=[(s,g,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee]
    if PLANT: J=[(s,(CAB[::-1] if g==CAB else g),e) for s,g,e in J if g==CAB]
    for o in work('check_hooks','one',J):
        for ok,*t in o: O.say('   ',*t) if ok is None else O(ok,*t)
    sys.exit(O.end()>0)
