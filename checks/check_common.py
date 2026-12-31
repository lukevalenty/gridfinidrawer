# Shared by the check_*.py scripts. Everything is built through bld.py from a snapshot of the model folder, so that a file saved
# half way through a check can't mix two versions.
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
def files(s,ck,p='cabinet_top',drawer=0,extra=(),model=None): return bld.build(s,['none'],file=_scadfile('check_parts',model),model=model or SNAP,drawer=drawer,extra=[f'hp="{p}"',f'ck="{ck}"',*extra])['none']      # (without the guide blocks' ribs: they are squashed on purpose, check_wobble.py looks at them)
def nothing(f):            # a part without hooks (the drawer's back with solid keys) gives an empty export: that is an answer, any other failure is not
    try: return f()
    except SystemExit as x:
        if 'top level object is empty' in str(x): return None
        raise
def piece(s,ck,p='cabinet_top',drawer=0,extra=(),model=None): return bld.man(files(s,ck,p,drawer,extra,model))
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
def tmat(R,t): return np.hstack([np.asarray(R,float),np.asarray(t,float).reshape(3,1)])
def mv(m,v): return m.translate(tuple(float(x) for x in v))
def box(lo,hi): lo,hi=np.minimum(lo,hi),np.maximum(lo,hi); return m3.Manifold.cube(tuple(float(x) for x in hi-lo)).translate(tuple(float(x) for x in lo))
def bb(m): b=np.array(m.bounding_box()); return b[:3],b[3:]
def ctr(m): l,h=bb(m); return (l+h)/2
def vol(a,b): return (a^b).volume()
def at(x): return '('+', '.join('%.1f'%v for v in x)+')'
_P={0:[[0,1,0,0],[0,0,1,0],[1,0,0,0]],1:[[0,0,1,0],[1,0,0,0],[0,1,0,0]],2:[[1,0,0,0],[0,1,0,0],[0,0,1,0]]}          # a part laid on its bed, by its thin axis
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
