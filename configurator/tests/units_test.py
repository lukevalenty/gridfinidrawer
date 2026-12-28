"""units.js against the model, with the desktop OpenSCAD: units_test.py N SEED [more | simple | low | bins | base]
For N random designs: every unit built from its own few settings (units.js: own) must be the same unit built from all settings, and the places
units.js works out must be the model's (vl_place). Run it after any change to the .scad files or to units.js. Needs view/view.scad (make_view.py).
The same: byte for byte, or the same body cut into other triangles (every corner within 0.02 mm of the other's surface, the same volume and surface). Those are counted apart."""
import struct,math,sys,re,subprocess,hashlib,json,os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__)); V=os.path.join(HERE,'..','..','model','view','view.scad'); V=os.path.abspath(V)
OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
# what was built once is kept (enginecache.js tidies up the folder): by the model, the version of OpenSCAD and the settings. FRESH=1: build all of it again
CD=tempfile.mkdtemp(prefix='gfd-units-') if os.environ.get('FRESH') else os.environ.get('ENGINE_CACHE') or os.path.join(tempfile.gettempdir(),'gfd-engine')
VH=hashlib.sha256(open(V,'rb').read()).hexdigest()+(lambda r: r.stdout+r.stderr)(subprocess.run([OPENSCAD,'--version'],capture_output=True,text=True))
from concurrent.futures import ThreadPoolExecutor
D=json.loads(subprocess.run(['node',HERE+'/designs.js',*sys.argv[1:]],capture_output=True,text=True,check=True).stdout)
def raw(unit,k,sett,extra=''):   # sett: OpenSCAD literals
    t=f'use <{V}>\n'+''.join(f'$s_{a}={v};' for a,v in sorted(sett.items()))+f'\n$view_apart=1000;{extra}'+(f'gd_view("{unit}",{k});' if unit else 'vl_place();cube(1);')
    h=hashlib.sha256((VH+t.replace(V,'')).encode()).hexdigest(); os.makedirs(f'{CD}/{h[:2]}',exist_ok=True); c=f'{CD}/{h[:2]}/{h}'
    if os.path.exists(c): os.utime(c); return open(c,'rb').read()
    c2=c; c=c+'_'+str(__import__('threading').get_ident()); f=c+'.scad'; open(f,'w').write(t); o=c+'.tmp'
    for tr in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',o,f],capture_output=True,text=True)
        if r.returncode>=0: break
    b=open(o,'rb').read() if os.path.exists(o) and unit else (b'EMPTY' if unit and 'top level object is empty' in r.stderr else r.stderr.encode())
    if os.path.exists(o): os.remove(o)
    os.remove(f); open(c+'.w','wb').write(b); os.replace(c+'.w',c2); return b
def mesh(b):
    T=[struct.unpack_from('<9f',b,96+50*i) for i in range(struct.unpack_from('<I',b,80)[0])]; vol=area=0
    for a,c,d,e,f,g,h,i,j in T:
        x,y,z=(f-c)*(j-d)-(g-d)*(i-c),(g-d)*(h-a)-(e-a)*(j-d),(e-a)*(i-c)-(f-c)*(h-a); vol+=(a*x+c*y+d*z)/6; area+=math.hypot(x,y,z)/2
    return {tuple(round(v,3)+0.0 for v in t[k:k+3]) for t in T for k in (0,3,6)},vol,area,T
def dist(p,t):   # from a point to a triangle
    a,b,c=t[:3],t[3:6],t[6:]; sub=lambda u,v:[x-y for x,y in zip(u,v)]; dot=lambda u,v:sum(x*y for x,y in zip(u,v)); u,v,w=sub(b,a),sub(c,a),sub(p,a)
    uu,uv,vv,wu,wv=dot(u,u),dot(u,v),dot(v,v),dot(w,u),dot(w,v); D=uu*vv-uv*uv
    if D>1e-12:
        s,r=(vv*wu-uv*wv)/D,(uu*wv-uv*wu)/D
        if s>=0 and r>=0 and s+r<=1: return math.dist(w,[s*x+r*y for x,y in zip(u,v)])
    def edge(a,b): d=sub(b,a); q=max(0,min(1,dot(sub(p,a),d)/(dot(d,d) or 1))); return math.dist(p,[x+q*y for x,y in zip(a,d)])
    return min(edge(a,b),edge(b,c),edge(c,a))
def alike(a,b):
    if len(a)<84 or len(b)<84: return False
    (p,v,s,S),(q,w,u,T)=mesh(a),mesh(b); e=.02; near=lambda A,F: all(any(all(min(t[k::3])-e<=x[k]<=max(t[k::3])+e for k in (0,1,2)) and dist(x,t)<=e for t in F) for x in A)
    return abs(v-w)<=.1 and abs(s-u)<=.1 and near(p-q,T) and near(q-p,S)
bad={}; n=0; recut=0
if __name__=='__main__':
  with ThreadPoolExecutor(2) as ex:
    J=[(i,u,ex.submit(raw,u['unit'],u['slot'],u['set']),ex.submit(raw,u['unit'],u['drawer'],{**d['settings'],'bin_no':u['bin']} if 'bin' in u else d['settings'])) for i,d in enumerate(D) for u in d['units']]
    P=[ex.submit(raw,'',0,d['settings']) for d in D]
    for i,u,a,b in J:
        n+=1
        if a.result()==b.result(): continue
        if alike(a.result(),b.result()): recut+=1
        else: bad.setdefault(u['unit'],[]).append((i,u['drawer'],len(a.result()),len(b.result()),u['set'],D[i]['settings']))
    pb=0
    for d,p in zip(D,P):
        t=p.result().decode(); m=re.search(r'VIEW_PLACE (.*)"',t); 
        if not m: print('no place',t[-300:]); pb+=1; continue
        q=json.loads('['+m.group(1).replace('][','],[')+']'); w=d['place']
        a=q[0]+q[1]+q[2][:2]+(q[2][2:] if w['pivot'] else [])+q[4]; b=w['z'][:-1]+w['slide']+w['x']+(w['pivot'] or [])+w['cab']
        if len(a)!=len(b) or max(abs(x-y) for x,y in zip(a,b))>2e-3: pb+=1; print('PLACE',a,b,d['settings'])
  print('units compared',n,'different',sum(map(len,bad.values())),'same body in other triangles',recut,'places wrong',pb,'of',len(D))
  for k,v in bad.items(): print(k,len(v),str(v[0])[:900])
  import shutil; os.environ.get('FRESH') and shutil.rmtree(CD,ignore_errors=True); sys.exit(1 if bad or pb else 0)
