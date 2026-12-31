"""The fit board's shapes for the page: configurator/fit_board.json, made from model/fit_board.scad and with it from the joints of the model.   make_fit_board.py [--check]
Each number's pockets need a run of their own, because the rooms of the joints are settings of the whole model. Run it when the guides (lib/joints_solid.scad: st_tongues, st_pockets) change; the test says so."""
import json,os,re,struct,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M=ROOT+'/model/fit_board.scad'; OUT=ROOT+'/configurator/fit_board.json'; SCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); T=tempfile.mkdtemp(prefix='gfd-fit-')
def run(out,src,*d):
    r=subprocess.run([SCAD,'--backend=manifold','--export-format','binstl','-o',T+'/'+out,*[x for q in d for x in('-D',q)],src],capture_output=True,text=True)
    if r.returncode or not os.path.exists(T+'/'+out): sys.exit(r.stderr[-600:])
def mesh(f):
    b=open(T+'/'+f,'rb').read(); n=struct.unpack('<I',b[80:84])[0]; P=[struct.unpack('<9f',b[96+50*i:132+50*i]) for i in range(n)]; lo=[min(p[k+3*j] for p in P for j in range(3)) for k in range(3)]; hi=[max(p[k+3*j] for p in P for j in range(3)) for k in range(3)]
    c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]]; at={}; V=[]; F=[]
    for p in P:
        t=[]
        for j in range(3):
            q=tuple(round((p[3*j+k]-c[k])*1000) for k in range(3))
            if q not in at: at[q]=len(at); V+=q
            t.append(at[q])
        if len(set(t))==3: F+=t
    return dict(V=V,T=F),[hi[k]-lo[k] for k in range(3)]
def volume(m): V,F=m['V'],m['T']; p=lambda i:V[3*i:3*i+3]; return abs(sum((a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])) for i in range(0,len(F),3) for a,b,c in [(p(F[i]),p(F[i+1]),p(F[i+2]))])/6e9)
def make():
    n=int(re.search(r'^fb_n = (\d+)',open(M).read(),re.M)[1]); F=float(re.search(r'^fb_F = ([\d.]+)',open(M).read(),re.M)[1])
    with ThreadPoolExecutor(4) as e: list(e.map(lambda a:run(*a),[(f'{k}.stl',M,f'fb="{k}"') for k in('blank','guide','long')]+[(f'p{i}.stl',M,'fb="pockets"',f'fb_i={i}') for i in range(1,n+1)]))
    open(T+'/b.scad','w').write('difference(){import("blank.stl");for(i=[1:%d])import(str("p",i,".stl"));}'%n); run('board.stl',T+'/b.scad'); b,s=mesh('board.stl'); return dict(n=n,W=round(s[0],3),H=round(s[1],3),F=F,board=b,guide=mesh('guide.stl')[0],long=mesh('long.stl')[0])
d=make(); size=lambda o:[round(volume(o[k]),2) for k in('board','guide','long')]+[o['n'],o['W'],o['H'],o['F']]
if '--check' in sys.argv:
    o=json.load(open(OUT)); a,b=size(o),size(d)
    if any(abs(x-y)>.02 for x,y in zip(a,b)): sys.exit(f'fit_board.json is not what the model makes now ({a}, now {b}). Run tools/make_fit_board.py')
    print('the fit board is what the model makes:',b)
else: json.dump(d,open(OUT,'w'),separators=(',',':')); print(size(d),os.path.getsize(OUT)//1000,'kB')
