# Shared by the check_*.py scripts. Everything is built through bld.py from a snapshot of the model folder, so that a file saved
# half way through a check can't mix two versions. Where the hooks are comes from the model itself (check_frames.scad).
#   MODEL=/path/to/gridfinidrawer.scad   check another model folder        FAT=0.15 / -0.15   where a script says so
import os,sys,glob,hashlib,shutil,json,time,re,itertools,numpy as np,manifold3d as m3
from concurrent.futures import ProcessPoolExecutor
import bld
CAB,DRW=bld.CAB,bld.DRW; TMP=bld.N+'/asm'; RES=os.environ.get('RESULTS',bld.HERE+'/results'); os.makedirs(TMP,exist_ok=True); os.makedirs(RES,exist_ok=True)
DIR={'cabinet_bottom':(0,0,-1),'cabinet_back':(0,1,0),'cabinet_side_left':(-1,0,0),'cabinet_side_right':(1,0,0),'cabinet_top':(0,0,1),
     'drawer_floor':(0,0,-1),'drawer_side_left':(-1,0,0),'drawer_side_right':(1,0,0),'drawer_back':(0,1,0),'drawer_face':(0,-1,0)}      # how each part leaves
AX={p:int(np.argmax(np.abs(d))) for p,d in DIR.items()}                          # printed flat: this axis is up on the bed
BED={'cabinet_bottom':1,'cabinet_back':-1,'cabinet_side_left':-1,'cabinet_side_right':1,'cabinet_top':-1,'drawer_floor':-1,'drawer_side_left':1,'drawer_side_right':-1,'drawer_back':-1,'drawer_face':1}   # the bed is at the low (-1) or high (+1) end
short=lambda p:p.replace('cabinet_','').replace('side_','').replace('drawer_','d.')
def snap(model=bld.MODEL):
    for _ in range(20):
        h=bld.model_hash(model); d=f'{TMP}/snap/{h}'; f=d+'/model/gridfinidrawer.scad'
        if not os.path.exists(f):
            t=f'{d}.{os.getpid()}'; os.makedirs(t+'/model/lib',exist_ok=True); src=os.path.dirname(model)
            for g in glob.glob(src+'/*.scad'): shutil.copy2(g,t+'/model/')
            for g in glob.glob(src+'/lib/*.scad'): shutil.copy2(g,t+'/model/lib/')
            if bld.model_hash(t+'/model/gridfinidrawer.scad')!=h: shutil.rmtree(t); time.sleep(.5); continue
            os.makedirs(TMP+'/snap',exist_ok=True)
            try: os.rename(t,d)
            except OSError: shutil.rmtree(t)
        return h,f
    raise SystemExit('the model keeps changing')
HASH,SNAP=snap()
REF=os.environ.get('REF') or bld.MODEL      # REF=/path/to/an/older/model/gridfinidrawer.scad: check_bodies.py and check_voids.py then compare with it
def _scadfile(name,model=None):       # the scad files here, pointed at the snapshot; the content is part of the name (and so of the cache's key)
    t=open(f'{bld.HERE}/{name}.scad').read(); k=hashlib.sha1(t.encode()).hexdigest()[:8]; f=f'{os.path.dirname(os.path.dirname(model or SNAP))}/{name}_{k}.scad'
    if not os.path.exists(f): u=f'{f}.{os.getpid()}'; open(u,'w').write(t.replace('<../model/','<model/')); os.rename(u,f)
    return f
def files(s,ck,p='cabinet_top',drawer=0,extra=(),model=None): return bld.build(s,['none'],file=_scadfile('check_parts',model),model=model or SNAP,drawer=drawer,extra=[f'hp="{p}"',f'ck="{ck}"','gb_sq=-0.5','xa_ribs=false',*extra])['none']      # (without the guide blocks' ribs: they are squashed on purpose, check_wobble.py looks at them)
def nothing(f):            # a part without hooks (the drawer's back with solid keys) gives an empty export: that is an answer, any other failure is not
    try: return f()
    except SystemExit as x:
        if 'top level object is empty' in str(x): return None
        raise
def _mark(k): return f"{TMP}/keep/empty_{hashlib.sha1((HASH+repr(k)).encode()).hexdigest()[:18]}"
def piece(s,ck,p='cabinet_top',drawer=0,extra=(),model=None):
    if ck not in('flex','solid'): return bld.man(files(s,ck,p,drawer,extra,model))
    m=_mark((s,ck,p,drawer,model))
    if os.path.exists(m): return m3.Manifold()
    f=nothing(lambda:files(s,ck,p,drawer,extra,model))
    if f: return bld.man(f)
    os.makedirs(TMP+'/keep',exist_ok=True); open(m,'w').close(); return m3.Manifold()
def pinched(s,p,k,drawer=0):          # the hooks bent by k (1 = as far as they must); the right parts' are the left ones' mirror image, as in the model
    if p.endswith('side_right'): n=numbers(s)['cab']; return pinched(s,p.replace('right','left'),k,drawer).mirror((1,0,0)).translate((n[0]+n[1],0,0))
    return piece(s,'flex',p,drawer,(f'xc_pinch={k:.4f}',))
def numbers(s):
    f=f"{bld.N}/cache/num_{hashlib.sha1((_scadfile('check_parts')+HASH+'|'.join(bld.defs(s))).encode()).hexdigest()[:14]}.echo"
    if not os.path.exists(f): t=f.replace('.echo',f'.{os.getpid()}.echo'); bld.scad(sum([['-D',x] for x in bld.defs(s)],[])+['-D','ck="numbers"'],t,_scadfile('check_parts'),quiet=True); os.rename(t,f)
    a=json.loads(re.search(r'NUM = (\[\[.*\]\])',open(f).read()).group(1)); return {x[0]:x[1:] for x in a}
def echo(name,D):          # what one of the small scad files here echoes with these settings: every "XX = [...]" as a list
    f=f"{bld.N}/cache/echo_{hashlib.sha1((_scadfile(name)+HASH+'|'.join(D)).encode()).hexdigest()[:14]}.echo"
    if not os.path.exists(f): t=f.replace('.echo',f'.{os.getpid()}.echo'); bld.scad(sum([['-D',x] for x in D],[]),t,_scadfile(name),quiet=True); os.rename(t,f)
    return [json.loads(x) for x in re.findall(r'^ECHO: \w+ = (\[.*\])$',open(f).read(),re.M)]
def drawers(s):            # one export_drawer number per different drawer height
    u=numbers(s)['u']; o=[]
    for k,x in enumerate(u):
        if x not in u[:k]: o.append(k)
    return o
def part_groups(s):             # ONLY=drawer or ONLY=cabinet: half of the checks
    o=os.environ.get('ONLY'); return [g for g in((CAB,[0]),(DRW,drawers(s))) if not o or (o=='drawer')==(g[0] is DRW)]
def frames(s,p,drawer=0):  # every hook of a part: o (the tooth's catch corner, hook's inner side), u (tooth), v (into the neighbour), w (across), h
    if p=='drawer_face': return []
    k=_mark(('frames',s,p,drawer))
    if os.path.exists(k): return []
    f=nothing(lambda:bld.build(s,['none'],file=_scadfile('check_frames'),model=SNAP,drawer=drawer,extra=[f'hp="{p}"'])['none']); o=[]
    if not f: os.makedirs(TMP+'/keep',exist_ok=True); open(k,'w').close(); return []
    for b in bld.man(f).decompose():
        q=b.to_mesh(); V=np.asarray(q.vert_properties,float)[:,:3]
        assert len(V)==4,('marker',p,len(V))
        for i in range(4):
            E=[V[j]-V[i] for j in range(4) if j!=i]; L=[np.linalg.norm(e) for e in E]
            if all(abs(E[a]@E[b_])<1e-3 for a,b_ in((0,1),(0,2),(1,2))):
                j=sorted(range(3),key=lambda k:L[k]); r=lambda e:np.round(e/np.linalg.norm(e),4)+0.
                o.append(dict(part=p,o=V[i],u=r(E[j[0]]),v=r(E[j[1]]),w=r(E[j[2]]),h=(L[j[2]]-1)*4,lip=round((L[j[0]]-.3)*50,2),T=round((L[j[1]]-.5)*50,2))); break
        else: raise SystemExit('marker not understood')
    return sorted(o,key=lambda d:tuple(np.round(d['o'],1)))
def tmat(R,t): return np.hstack([np.asarray(R,float),np.asarray(t,float).reshape(3,1)])
def mv(m,v): return m.translate(tuple(float(x) for x in v))
def box(lo,hi): lo,hi=np.minimum(lo,hi),np.maximum(lo,hi); return m3.Manifold.cube(tuple(float(x) for x in hi-lo)).translate(tuple(float(x) for x in lo))
def bb(m): b=np.array(m.bounding_box()); return b[:3],b[3:]
def ctr(m): l,h=bb(m); return (l+h)/2
def vol(a,b): return (a^b).volume()
def at(x): return '('+', '.join('%.1f'%v for v in x)+')'
# ---- as printed: every 0.2 mm layer grown (fat > 0) or shrunk by so much per face, in the print plane only. first: the same for the first layer
_P={0:[[0,1,0,0],[0,0,1,0],[1,0,0,0]],1:[[0,0,1,0],[1,0,0,0],[0,1,0,0]],2:[[1,0,0,0],[0,1,0,0],[0,0,1,0]]}
def printed(m,p,fat,layer=.2,first=None):
    if abs(fat)<1e-9 and first is None: return m
    a=AX[p]; A=np.array(_P[a],float); q=m.transform(A); b=q.bounding_box(); z0,z1=b[2],b[5]; up=BED[p]<0; n=int(round((z1-z0)/layer)); o=[]; J=m3.JoinType.Round
    for i in range(n):
        lo=z0+i*layer; hi=min(z1,lo+layer); c=q.slice(float((lo+hi)/2)); f=fat if not(first is not None and i==(0 if up else n-1)) else first
        if c.area()<1e-6: continue
        c=c.offset(f,J,2.,24) if f>0 else c.offset(f,m3.JoinType.Miter,2.)
        if c.area()>1e-6: o.append(c.simplify(.003).extrude(hi-lo).translate((0,0,lo)))
    r=m3.Manifold.batch_boolean(o,m3.OpType.Add); B=np.zeros((3,4)); B[:,:3]=A[:,:3].T; return r.transform(B)
def keep(tag,fn):          # keep a slow manifold between runs, by model hash and tag
    f=f'{TMP}/keep/{HASH}_{hashlib.sha1(tag.encode()).hexdigest()[:16]}.npz'
    if os.path.exists(f):
        d=np.load(f); return m3.Manifold(m3.Mesh(d['v'],d['t']))
    m=fn(); q=m.to_mesh(); os.makedirs(TMP+'/keep',exist_ok=True); t=f'{f}.{os.getpid()}.npz'; np.savez(t,v=np.asarray(q.vert_properties,np.float32)[:,:3],t=np.asarray(q.tri_verts)); os.rename(t,f); return m
# ---- reports
class Out:
    def __init__(s,name): s.name=name; s.L=[]; s.bad=0; s.t=time.time(); s.say(f'# {name}  model {HASH}  {time.strftime("%d %b %H:%M")}')
    def say(s,*a): l=' '.join(str(x) for x in a); s.L.append(l); print(l,flush=True)
    def __call__(s,ok,*a):
        s.bad+=not ok; s.say(*a,'OK' if ok else 'BAD')
    def end(s):
        s.say(f'{s.name}: {s.bad} BAD' if s.bad else f'{s.name}: all OK',f'({time.time()-s.t:.0f} s)'); open(f'{RES}/{s.name.replace(" ","_")}.txt','w').write('\n'.join(s.L)+'\n'); return s.bad
def pool(n=4): return ProcessPoolExecutor(n)
def _run(a):               # one piece of work, its result kept by script, model and arguments (NOCACHE=1: work it out again)
    mod,name,arg,env=a; import importlib; m=importlib.import_module(mod); src=open(m.__file__).read().split("if __name__=='__main__'")[0]+open(__file__).read()          # (the report's wording does not count)
    f=f"{TMP}/keep/r_{hashlib.sha1((HASH+src+name+repr(arg)+env).encode()).hexdigest()[:20]}.json"
    if os.path.exists(f) and not os.environ.get('NOCACHE'): return json.load(open(f))
    r=getattr(m,name)(arg); os.makedirs(TMP+'/keep',exist_ok=True); g=f'{f}.{os.getpid()}'; json.dump(r,open(g,'w'),default=lambda x:x.item() if hasattr(x,'item') else x.tolist()); os.rename(g,f); return json.load(open(f))
def work(mod,name,jobs,n=int(os.environ.get("JOBS","3"))):
    env=' '.join(f'{k}={os.environ[k]}' for k in('PLANT','FAT','SQ','NEAR','TILT','GRID') if k in os.environ)
    with ProcessPoolExecutor(n) as x: yield from x.map(_run,[(mod,name,j,env) for j in jobs])
def sets(a): return a if a else list(bld.SETS)
