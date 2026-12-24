"""units.js against the model, with the desktop OpenSCAD: units_test.py N SEED
For N random designs: every unit built from its own few settings (units.js: own) must be byte for byte the same unit built from all settings, and the places
units.js works out must be the model's (vl_place). Run it after any change to the .scad files or to units.js. Needs view/view.scad (make_view.py)."""
import sys,re,subprocess,hashlib,json,os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__)); V=os.path.join(HERE,'..','..','model','view','view.scad'); CD=tempfile.mkdtemp(prefix='gfd-units-'); VH=''; V=os.path.abspath(V)
OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
from concurrent.futures import ThreadPoolExecutor
D=json.loads(subprocess.run(['node',HERE+'/designs.js',sys.argv[1],sys.argv[2]],capture_output=True,text=True,check=True).stdout)
def raw(unit,k,sett,extra=''):   # sett: OpenSCAD literals
    t=f'use <{V}>\n'+''.join(f'$s_{a}={v};' for a,v in sorted(sett.items()))+f'\n$view_apart=1000;{extra}'+(f'gd_view("{unit}",{k});' if unit else 'vl_place();cube(1);')
    h=hashlib.sha1((VH+t).encode()).hexdigest(); c=f'{CD}/{h}'
    if os.path.exists(c): return open(c,'rb').read()
    c2=c; c=c+'_'+str(__import__('threading').get_ident()); f=c+'.scad'; open(f,'w').write(t); o=c+'.tmp'
    for tr in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',o,f],capture_output=True,text=True)
        if r.returncode>=0: break
    b=open(o,'rb').read() if os.path.exists(o) and unit else (b'EMPTY' if unit and 'top level object is empty' in r.stderr else r.stderr.encode())
    if os.path.exists(o): os.remove(o)
    os.remove(f); open(c+'.w','wb').write(b); os.replace(c+'.w',c2); return b
bad={}; n=0
if __name__=='__main__':
  with ThreadPoolExecutor(2) as ex:
    J=[(i,u,ex.submit(raw,u['unit'],u['slot'],u['set']),ex.submit(raw,u['unit'],u['drawer'],d['settings'])) for i,d in enumerate(D) for u in d['units']]
    P=[ex.submit(raw,'',0,d['settings']) for d in D]
    for i,u,a,b in J:
        n+=1
        if a.result()!=b.result(): bad.setdefault(u['unit'],[]).append((i,u['drawer'],len(a.result()),len(b.result()),u['set'],D[i]['settings']))
    pb=0
    for d,p in zip(D,P):
        t=p.result().decode(); m=re.search(r'VIEW_PLACE (.*)"',t); 
        if not m: print('no place',t[-300:]); pb+=1; continue
        q=json.loads('['+m.group(1).replace('][','],[')+']'); w=d['place']
        a=q[0]+q[1]+q[2][:2]+(q[2][2:] if w['pivot'] else [])+q[4]; b=w['z'][:-1]+w['slide']+w['x']+(w['pivot'] or [])+w['cab']
        if len(a)!=len(b) or max(abs(x-y) for x,y in zip(a,b))>2e-3: pb+=1; print('PLACE',a,b,d['settings'])
  print('units compared',n,'different',sum(map(len,bad.values())),'places wrong',pb,'of',len(D))
  for k,v in bad.items(): print(k,len(v),str(v[0])[:900])
  import shutil; shutil.rmtree(CD,ignore_errors=True); sys.exit(1 if bad or pb else 0)
