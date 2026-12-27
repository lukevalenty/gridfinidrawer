"""Is a closed drawer floor closed, and as deep as the page assumes when it picks it for a weight?  floor_skin_test.py [MODEL.scad] [all]       Needs the desktop OpenSCAD and node. Run it after any change to a drawer's floor.
Drawers with sliders, of body and front, and in one piece, as the page would build them (rules.js, fit.js): every weight, and floors of 3, 4 and 5 mm set by hand, open and covered, with low bottom edges and without.
Measured in the finished part, not worked out from the settings: under each square, at 25 places where a bin's foot stands, how much plastic there is over the bed, and where the underside is.
"""
import json,os,re,struct,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); more=[a for a in sys.argv[1:] if a!='all']; MODEL=os.path.abspath(more[0] if more else HERE+'/../../model/gridfinidrawer.scad'); ALL='all' in sys.argv
OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); T=tempfile.mkdtemp(prefix='gfd-skin-')
JS='''const T=process.argv[1]+'/',up=f=>require(T+'../'+f),{defs}=require(T+'designs.js'),D=up('design.js')(defs.params),R=up('rules.js'),F=up('fit.js'),Dr=up('drawers.js'),ALL=process.argv[2]==='all',out=[],seen=new Set();
const KINDS={'sliders':{drawer_slides:'sliders'},'body and front':{drawer_slides:'simple',simple_drawer_build:'body_front'},'one piece':{drawer_slides:'simple',simple_drawer_build:'one_piece',handle_style:'none'}};
const add=(kind,w,d,load,p,hand)=>{const st=D.read({v:2,bed:'h3c',chosen:true,use:'workshop',load,params:{grid_width:w,grid_depth:d,num_drawers:2,drawer_lock:'none',...KINDS[kind],...p}});R.fit(D,defs.params,st);const g=R.valueOf(D,st),L=Dr.list(g),k=1,c={};
  for(const n of ['grid_width','grid_depth','num_drawers','bin_units','drawer_bin_units','drawer_slides','simple_drawer_build','handle_style','covered_drawers','grid_extra_thickness','open_pockets','closed_floor','low_drawers','drawer_lock'])c[n]=g(n);
  const key=JSON.stringify([kind,c]);if(seen.has(key))return;seen.add(key);const cov=c.covered_drawers,start=L[k].made==='body_front'?F.START[cov?'covered':c.low_drawers?'low':'open']:null;
  out.push({kind,load,hand,c,made:L[k].made,start,skin:c.open_pockets&&(cov||c.closed_floor),holds:start===null||!c.open_pockets?null:[F.worth(c.grid_extra_thickness,start,cov||c.closed_floor),F.depthFor(F.LOADS[load].kg,w,d,2)-4.65]})};
for(const kind of Object.keys(KINDS)){for(const covered_drawers of [false,true])for(const e of [3,4,5])for(const low of covered_drawers?[false]:[true,false])for(const u of e===3||ALL?[4,6,8]:[6])
    add(kind,2,2,'light',{covered_drawers,grid_extra_thickness:e,low_drawers:low,...(covered_drawers?{}:{closed_floor:true}),drawer_bin_units:[6,u]},true);
  for(const covered_drawers of [false,true])for(const load of Object.keys(F.LOADS))for(const [w,d] of ALL?[[1,2],[2,2],[2,3],[3,3],[4,4],[5,4],[6,6],[7,7]]:[[1,2],[3,3],[4,4]])add(kind,w,d,load,{covered_drawers,bin_units:6},false)}
console.log(JSON.stringify(out))'''
jobs=json.loads(subprocess.run(['node','-e',JS,HERE,'all' if ALL else ''],capture_output=True,text=True,check=True).stdout)
def rays(f,pts):
    b=open(f,'rb').read(); hit=[[] for _ in pts]
    for n in range(struct.unpack_from('<I',b,80)[0]):
        t=struct.unpack_from('<9f',b,96+50*n); ax,ay,az,bx,by,bz,cx,cy,cz=t; d=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
        if abs(d)<1e-9: continue
        x0,x1,y0,y1=min(ax,bx,cx),max(ax,bx,cx),min(ay,by,cy),max(ay,by,cy)
        for (x,y),h in zip(pts,hit):
            if x<x0 or x>x1 or y<y0 or y>y1: continue
            u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/d; v=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/d
            if u>=0 and v>=0 and u+v<=1: h.append(az+u*(bz-az)+v*(cz-az))
    return [sorted(h) for h in hit]
def measure(q):
    i,j=q; f=f'{T}/{i}'; c=j['c']
    open(f+'.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in c.items())+'part="none"; $jm_off=false; in_drawer(1) part_asm("drawer_floor");\n')
    for again in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',f+'.stl',f+'.scad'],capture_output=True,text=True)
        if r.returncode>=0: break      # (below 0: stopped from outside)
    if not os.path.exists(f+'.stl'): return None,r.stderr[-200:]
    pts=[(21.013+42*a+x,21.007+42*b+y) for a in range(c['grid_width']) for b in range(c['grid_depth']) for x in (-14,-7,0,7,14) for y in (-14,-7,0,7,14)]
    H=rays(f+'.stl',pts); return min((h[1]-h[0] if len(h)>1 else 0) for h in H),sorted({round(h[0],2) for h in H if h})
with ThreadPoolExecutor(int(os.environ.get('JOBS','4'))) as e: R=list(e.map(measure,enumerate(jobs)))
bad=0; count={}
for j,(t,under) in zip(jobs,R):
    c=j['c']; count[j['kind']]=count.get(j['kind'],0)+1; wrong=[]
    if t is None: wrong.append('no answer: '+under)
    else:
        need=0.6 if j['kind']=='sliders' and not c['covered_drawers'] else 0.8
        if j['skin'] and t<need-0.02: wrong.append(f'{t:.2f} mm of floor under a bin, not {need}')
        if j['skin'] and j['start'] is not None and abs(under[0]-j['start'])>0.02: wrong.append(f"the underside is at {under[0]}, the page reckons with {j['start']}")
        if j['hand'] and not j['skin']: wrong.append('the page left it open')
        if j['holds'] and not j['hand'] and j['holds'][0]<j['holds'][1]-1e-6: wrong.append(f"worth {j['holds'][0]:.2f}, the weight needs {j['holds'][1]:.2f}")
    if wrong: bad+=1; print('FLOOR ',j['kind'],j['load'],'; '.join(wrong),{k:v for k,v in c.items() if k not in('num_drawers','drawer_lock')})
import shutil; shutil.rmtree(T,ignore_errors=True)
print(f'floors in the solid: {len(jobs)} drawers, {bad} wrong. '+', '.join(f'{k} {v}' for k,v in count.items())); sys.exit(1 if bad else 0)
