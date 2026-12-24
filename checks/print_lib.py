# Every part of a set-up in its print pose, as binary STL files.
#   MODEL=/path/gridfinidrawer.scad selects the model (as in bld.py). Results go to checks/results/ (RES=folder: elsewhere).
import os,sys,json,subprocess,re,math,numpy as np
import bld
TMP=bld.N+'/prt'; RES=os.environ.get('RES') or os.path.join(bld.HERE,'results')
os.makedirs(TMP,exist_ok=True); os.makedirs(RES,exist_ok=True)
_pl={}
def plan(s,model=None,extra=()):       # what the configurator would print: [{part, drawer, qty, name, settings, subs}]
    d=tuple(bld.defs(s))+tuple(extra); k=(d,model)
    if k not in _pl: _pl[k]=json.loads(subprocess.run(['node',bld.HERE+'/print_plan.js',model or bld.MODEL,*d],capture_output=True,text=True,check=True).stdout)
    return _pl[k]['plan']
def params(s,model=None,extra=()): plan(s,model,extra); return _pl[(tuple(bld.defs(s))+tuple(extra),model)]['params']
def stls(s,model=None,extra=(),only=None):    # {(part, drawer): file} in print pose, binary STL, feet in the bottom panel included
    o={}; by={}
    for e in plan(s,model,extra):
        for p in [e['part']]+[x['part'] for x in e.get('subs',[])]:
            if only is None or p in only: by.setdefault(e['drawer'],[]).append(p)
    for k,pp in by.items():
        for p,f in bld.build(s,list(dict.fromkeys(pp)),layout=True,extra=extra,drawer=k,fmt='stl',**({'model':model} if model else {})).items(): o[(p,k)]=f
    return o
def tri(f):                        # binary STL -> (n, 3, 3)
    b=open(f,'rb').read(); n=int(np.frombuffer(b,np.uint32,1,80)[0]); return np.frombuffer(b,np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]),n,84)['v'].astype(np.float64)
def area(q): q=np.asarray(q); return .5*np.sum(q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1))
def bb(c): return [round(v,1) for v in c.bounds()]
class Out:                          # print and keep a result file
    def __init__(s,name): s.f=open(f'{RES}/{name}.txt','w'); s.bad=0; s.n=0; s.say(f'# {name}, model {bld.model_hash()}')
    def say(s,*a): t=' '.join(str(x) for x in a); print(t,flush=True); s.f.write(t+'\n'); s.f.flush()
    def line(s,ok,*a): s.n+=1; s.bad+=not ok; s.say(*a,'OK' if ok else 'BAD')
    def end(s): s.say(f'{s.n} lines, {s.bad} BAD'); s.f.close()
if 'carryL' not in bld.SETS:                # the test build: the carry case with the H3C's L-shaped feet
    bld.SETS['carryL']=bld.SETS['carry']+['foot_shape="L"']
def posed(s,part,hm,drawer=0,model=None):   # hooked.scad in print pose: 1 = the part without its hooks' moving pieces, 2 = only these, 3 = what must be solid
    m=model or bld.MODEL; t=open(bld.HERE+'/hooked.scad').read().replace('include <../model/gridfinidrawer.scad>',f'include <{os.path.abspath(m)}>')
    t=t[:t.index('in_drawer(export_drawer)')]+'in_drawer(export_drawer) multmatrix(print_pose(hp)) if (hm > 1) { $xt = hm; flex(); } else { $xt = 1; part_asm(hp); }\n'
    import hashlib; f=f'{TMP}/hooked_{hashlib.sha1(t.encode()).hexdigest()[:10]}.scad'
    if not os.path.exists(f): open(f,'w').write(t)
    return bld.build(s,['none'],file=f,model=m,extra=[f'hp="{part}"',f'hm={hm}'],drawer=drawer)['none']
