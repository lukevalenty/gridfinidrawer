# Build parts of a set-up in assembly (or print) position, cached by the content of the model folder. At most 3 OpenSCAD jobs run at
# once, also when several checks run side by side (lock files in the cache folder).
#   from the shell:  python3 bld.py SET [part ...]        -> prints the files
#   in python:       import bld; f=bld.build('carry',['cabinet_top'])['cabinet_top']; m=bld.man(f)
import sys,os,subprocess,hashlib,fcntl,time,glob,tempfile
from concurrent.futures import ThreadPoolExecutor
N=os.environ.get('CACHE') or os.path.join(tempfile.gettempdir(),'gridfinidrawer_checks')      # where finished pieces are kept (CACHE=folder: somewhere else)
OPENSCAD=os.environ.get('OPENSCAD','openscad'); os.makedirs(N+'/cache',exist_ok=True)
HERE=os.path.dirname(os.path.abspath(__file__))
MODEL=os.environ.get('MODEL',os.path.join(HERE,'..','model','gridfinidrawer.scad'))
CAB=['cabinet_bottom','cabinet_back','cabinet_side_left','cabinet_side_right','cabinet_top']
DRW=['drawer_floor','drawer_side_left','drawer_side_right','drawer_back','drawer_face']
SLD=['slider_left','slider_right']
SETS={
 'std':[],                                                                                                    # 4x4, three open drawers for 6u bins
 'carry':['num_drawers=2','bin_units=5','covered_drawers=true','safe_edges=true','carry_handle=true','drawer_lock="blade"','feet=true','feet_style="printed"','handle_style="flip_pull"'],
 'carryx':['num_drawers=2','bin_units=5','covered_drawers=true','safe_edges=true','carry_handle=true','feet=true'],     # no lock
 'lock':['num_drawers=2','bin_units=5','covered_drawers=true','drawer_lock="blade"','feet=false'],            # lock, no feet, no safe edges (the side pocket bug)
 'two':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=5','covered_drawers=true'],
 'two4':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=4'],
 'wide':['grid_width=7','grid_depth=4','num_drawers=2','bin_units=6','feet=true'],
 'deep':['grid_width=3','grid_depth=7','num_drawers=2','bin_units=6','feet=true'],
 'tall':['grid_width=3','grid_depth=3','num_drawers=2','drawer_bin_units=[12,4]','bin_units=6'],
 'light':['num_drawers=3','bin_units=4','grid_extra_thickness=3'],
 'mix54':['num_drawers=2','drawer_bin_units=[5,4]'],
 'mix54c':['num_drawers=2','drawer_bin_units=[5,4]','covered_drawers=true','handle_style="flip_pull"'],
 'light4':['grid_width=2','grid_depth=2','num_drawers=2','drawer_bin_units=[4,5]','grid_extra_thickness=4'],     # (4 and 5 units on the second thinnest floor)
 'big':['grid_width=7','grid_depth=7','num_drawers=2','bin_units=6','grid_extra_thickness=9','feet=true'],
 'one44f':['num_drawers=1','handle_style="flip_pull"'],                                                         # the same with the hinged D pull
 'one44':['num_drawers=1'],                                                                                     # a single 4x4 drawer for 6u bins
 # drawers of different heights in one cabinet: does a part of one go onto a part of another?
 'mixa':['grid_width=2','grid_depth=2','num_drawers=3','drawer_bin_units=[4,5,6]','bin_units=6'],
 'mixb':['grid_width=2','grid_depth=2','num_drawers=3','drawer_bin_units=[4,5,6]','bin_units=6','covered_drawers=true'],
 'mixc':['grid_width=2','grid_depth=2','num_drawers=3','drawer_bin_units=[6,8,12]','bin_units=6'],
 'mixd':['grid_width=2','grid_depth=2','num_drawers=3','drawer_bin_units=[7,8,10]','bin_units=6','covered_drawers=true'],
 # the large feet, whose anchors stand beside the walls' posts
 'lockL':['grid_depth=2','num_drawers=2','bin_units=5','feet=true','foot_shape="L"','drawer_lock="blade"'],
 'bar3':['grid_width=2','grid_depth=3','num_drawers=1','bin_units=6','feet=true','foot_shape="bar"'],
 'feetL':['num_drawers=2','bin_units=5','covered_drawers=true','feet=true','foot_shape="L"','carry_handle=true'],
 # (for the cabinet's any-order joints)
 'mix4':['grid_width=4','grid_depth=4','num_drawers=3','drawer_bin_units=[12,6,4]','drawer_lock="blade"','safe_edges=true'],
 'w7':['grid_width=7','grid_depth=5','num_drawers=2','bin_units=6'],
 'carryL':['num_drawers=2','bin_units=5','covered_drawers=true','safe_edges=true','carry_handle=true','drawer_lock="blade"','feet=true','feet_style="printed"','foot_shape="L"','handle_style="flip_pull"'],
 'bigL':['grid_width=7','grid_depth=7','num_drawers=2','bin_units=6','grid_extra_thickness=9','feet=true','foot_shape="L"'],
 'twoL':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=5','feet=true','foot_shape="L"'],
 'minL':['grid_width=1','grid_depth=2','num_drawers=1','bin_units=4','feet=true','foot_shape="L"'],
 'd3L':['grid_width=3','grid_depth=3','num_drawers=2','bin_units=6','feet=true','foot_shape="L"'],
 # (slider keys on)
 'twoT':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=5','covered_drawers=true','safe_edges=true','feet=true','foot_shape="bar"'],
 # (for cabinets side by side: with the bottom feet off and on, as named)
 'cov3':['num_drawers=3','bin_units=5','covered_drawers=true','safe_edges=true','carry_handle=true','drawer_lock="blade"'],
 'mix4f':['num_drawers=2','bin_units=5','drawer_lock="blade"','safe_edges=true','feet=true','foot_shape="L"','feet_style="printed"','carry_handle_stack_slot=true'],
 'twoS2':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=5','covered_drawers=true','sbs_mid_keys=true'],
 'covS2':['num_drawers=2','bin_units=5','covered_drawers=true'],
 'stdS2':['num_drawers=2','bin_units=5'],
 'op2':['num_drawers=2','bin_units=4'],
 'mix42':['num_drawers=2','bin_units=5','drawer_lock="blade"','safe_edges=true','feet=true','foot_shape="L"'],
 'twoS':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=5','covered_drawers=true','sk=true'],
 'stdS':['sk=true'],
 'covS':['num_drawers=2','bin_units=5','covered_drawers=true','sk=true'],
 'mix4S':['grid_width=4','grid_depth=4','num_drawers=3','drawer_bin_units=[12,6,4]','drawer_lock="blade"','safe_edges=true','sk=true'],
 # the lock with a spring (lib/spring_lock.scad), from 2 to 7 wide
 'sp2':['grid_width=2','grid_depth=2','num_drawers=2','bin_units=5','drawer_lock="blade"','lock_type="spring"'],
 'sp3':['grid_width=3','grid_depth=3','num_drawers=3','bin_units=4','covered_drawers=true','drawer_lock="blade"','lock_type="spring"'],
 'sp4':['num_drawers=2','bin_units=5','covered_drawers=true','safe_edges=true','carry_handle=true','feet=true','drawer_lock="blade"','lock_type="spring"'],
 'sp5':['grid_width=5','num_drawers=3','drawer_bin_units=[6,4,5]','drawer_lock="blade"','lock_type="spring"'],
 'sp7':['grid_width=7','num_drawers=2','bin_units=6','drawer_lock="blade"','lock_type="spring"'],
 'min':['grid_width=1','grid_depth=2','num_drawers=1','bin_units=4'],
}
def defs(s):          # (a set that does not name its feet means the round ones to push in, whatever the model starts with)
    d=SETS[s] if isinstance(s,str) else list(s); return [x for x in('feet_style="push_in"','foot_shape="round"') if not any(y.startswith(x.split('=')[0]+'=') for y in d)]+list(d)
def model_hash(model=MODEL):
    h=hashlib.sha1(); d=os.path.dirname(model)
    for f in sorted(glob.glob(d+'/*.scad')+glob.glob(d+'/lib/*.scad')): h.update(os.path.basename(f).encode()); h.update(open(f,'rb').read())
    return h.hexdigest()[:12]
class slot:
    def __enter__(s):
        os.makedirs(N+'/slots',exist_ok=True)
        while True:
            for i in range(3):
                f=open(f'{N}/slots/{i}','w')
                try: fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB); s.f=f; return s
                except OSError: f.close()
            time.sleep(.2)
    def __exit__(s,*a): s.f.close()
def scad(args,out,file=MODEL,quiet=False):          # one OpenSCAD run in a slot
    for t in range(4):
        with slot(): r=subprocess.run([OPENSCAD,'--backend=manifold',*args,'-o',out,file],capture_output=True,text=True)
        if r.returncode>=0 and (r.stderr or os.path.exists(out)): break          # (now and then a run ends without a word, stopped from outside: once more)
        print('  scad',os.path.basename(out),f'ended with {r.returncode} and no message, try {t+2}',flush=True); time.sleep(2)
    if not quiet:
        w=[l for l in r.stderr.splitlines() if 'WARN' in l or 'ERROR' in l or 'ssert' in l]
        for l in w[:2]: print('  scad',os.path.basename(out),l[:300],f'(+{len(w)-2} more)' if l is w[-1] or len(w)>2 and l is w[1] else '',flush=True)
    return r.stderr
def own(file,model):          # one of the small .scad files here, with the model that MODEL names (they say ../model/...); its name carries its content, so an old result is never reused
    t=open(file).read(); r=t.replace('include <../model/gridfinidrawer.scad>',f'include <{os.path.abspath(model)}>')
    if r==t: return file
    f=f"{N}/cache/{os.path.basename(file)[:-5]}_{hashlib.sha1(r.encode()).hexdigest()[:10]}.scad"
    if not os.path.exists(f): open(f+f'.{os.getpid()}','w').write(r); os.rename(f+f'.{os.getpid()}',f)
    return f
def build(s,parts,layout=False,extra=(),model=MODEL,file=None,fmt='off',drawer=0):
    d=defs(s)+list(extra)+[f'print_layout={"true" if layout else "false"}']+([f'export_drawer={drawer}'] if drawer else []); mh=model_hash(model); os.makedirs(N+'/cache',exist_ok=True); o={}; file=own(file,model) if file else file
    def one(p):
        k=hashlib.sha1('|'.join([mh,p,os.path.basename(file or model),*d]).encode()).hexdigest()[:16]; f=f'{N}/cache/{p}_{k}.{fmt}'
        if not os.path.exists(f):
            t=f'{f[:-len(fmt)-1]}.{os.getpid()}.{fmt}'; e=scad(sum([['-D',x] for x in d],[])+['-D',f'part="{p}"']+(['--export-format=binstl'] if fmt=='stl' else []),t,file or model)
            if not os.path.exists(t): raise SystemExit(f'{p}: not built\n{e[-1500:]}')
            os.rename(t,f)
        return p,f
    with ThreadPoolExecutor(4) as e: o=dict(e.map(one,parts))
    return o
def man(f):
    import numpy as np,trimesh,manifold3d as m3
    m=trimesh.load(f,process=False); m.merge_vertices(); o=m3.Manifold(m3.Mesh(np.asarray(m.vertices,np.float32),np.asarray(m.faces,np.uint32)))
    assert o.status()==m3.Error.NoError,(f,o.status()); return o
def load(s,parts,**k): return {p:man(f) for p,f in build(s,parts,**k).items()}
if __name__=='__main__':
    t=time.time(); s=sys.argv[1]; pp=sys.argv[2:] or CAB+DRW
    for p,f in build(s,pp).items(): print(p,f)
    print('%.0f s'%(time.time()-t))
