"""Which handle every drawer gets, and which simple drawers are in one piece: drawers.js (folds, apart) against the model's own answer (lib/handles.scad: fp_ok, lib/one_piece.scad: op_one),
for N random cabinets, most of them near the limits:  fold_test.py N SEED      Run it after any change to these, or to the heights of the drawers' fronts. Needs the desktop OpenSCAD."""
import json,os,random,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad')
N=int(sys.argv[1]) if len(sys.argv)>1 else 150; random.seed(int(sys.argv[2]) if len(sys.argv)>2 else 1); R=random.choice; T=tempfile.mkdtemp(prefix='gfd-fold-')
def cabinet():
    n=R([1,2,3,4]); each=lambda *a: [R(a) for _ in range(n)]
    return dict(grid_width=R([1,2,3,4,5,8]),grid_depth=R([2,3,4]),num_drawers=n,drawer_bin_units=each(4,4,5,5,6,8,12,'low 3','slim','one layer'),drawer_slides_each=each('simple','simple','sliders'),handle_style=R(['flip_pull','flip_pull','original','none']),
      handle_style_each=each('','','original','flip_pull','none'),simple_drawer_build=R(['one_piece','one_piece','body_front']),covered_drawers=R([True,False]),low_drawers=R([True,False]),bin_stacking_lip=R([True,True,False]),grid_extra_thickness=R([3,5,9]),bin_headroom=R([2.35,2.35,1,4]),
      drawer_face_clearance=R([2.5,2.5,1.5]),cover_gap=R([1,1,.6]),face_chamfer=R([2,2,1,3]),handle_width=R([0,0,0,100,130]),label_holder=R([True,True,False]),label_position=R(['auto','left']))
def model(i,d):
    f=f'{T}/{i}.scad'; open(f,'w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items())+'part="none";\necho(ANSWER=[for(k=[0:num_drawers-1]) let($u=drawer_units(k),$drawer_index=k) $u<4?"":str(op()?op_one()?"one_piece":"body_front":""," ",hd_style(hs()))]);')
    for _ in range(4):      # (on a busy computer OpenSCAD now and then ends without an answer: ask again)
        r=subprocess.run([OPENSCAD,'--backend=manifold','-o',f+'.echo',f],capture_output=True)
        if os.path.exists(f+'.echo'): break
    else: raise SystemExit(f'OpenSCAD gave no answer four times (it ended with {r.returncode}): {r.stderr[-300:]}')
    a=[l for l in open(f+'.echo') if 'ANSWER' in l]; return json.loads(a[0].split('=',1)[1]) if a else None      # (None: a cabinet that cannot be, the model stops)
D=[cabinet() for _ in range(N)]
with ThreadPoolExecutor(4) as e: A=list(e.map(model,range(N),D))
JS="const D=require(process.argv[1]);let s='';process.stdin.on('data',x=>s+=x).on('end',()=>console.log(JSON.stringify(JSON.parse(s).map(p=>D.list({simple_stop:true,drawer_lock:'none',drawer_slides:'sliders',drawer_bottom:'gridfinity',bin_units:6,...p}).map(d=>d.type==='bins'?d.made+' '+d.pull:'')))))"
P=json.loads(subprocess.run(['node','-e',JS,HERE+'/../drawers.js'],input=json.dumps(D),capture_output=True,text=True,check=True).stdout)
said=[(d,k,x,y) for d,a,p in zip(D,A,P) if a for k,(x,y) in enumerate(zip(a,p)) if x or y]; bad=[x for x in said if x[2].strip()!=x[3].strip()]
print(f'handles: {len(said)} drawers of {sum(a is not None for a in A)} cabinets, {len(bad)} other than in the model; in one piece with the fold-out one: {sum("one_piece flip" in x[2] for x in said)}, low ones: {sum("one_piece flip" in x[2] and x[0]["drawer_bin_units"][x[1]]==4 for x in said)}')
for x in bad[:4]: print(x)
import shutil; shutil.rmtree(T,ignore_errors=True); sys.exit(1 if bad or not said else 0)
