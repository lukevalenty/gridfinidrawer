"""What would hang in the air while printing, as Bambu Studio sees it.   cantilever_test.py [FILE.3mf ...]      Needs Bambu Studio; for the model's parts also the desktop OpenSCAD and node.
The app warns of a "floating cantilever", its command line says nothing; but its log has the number: how far a face stands out over nothing with no landing on the other side, in mm (max_cantilever_dist / 100000).
Bridges give 0, however long, and so do shelves of up to 3 mm. (Tried with blocks of known size.) What gives more than 0: a ceiling with a hole or an open edge in it (27 December: the ledges of a front's hooks came out as loose threads, 3.5 mm).
With files: every object of every plate. Without: every kind of part and bin the model makes, each as it prints. It only reports, it does not fail: a pointer to look at a place, not a verdict.
cantilever_known.json: the ones somebody has looked at, with the reason they are fine: {part: [most mm, reason]}. A new one, or one that has grown, wants a look at its sliced layers before it is printed.
   JOBS=4   ONLY=text: only parts with that in their name
"""
import hashlib,json,os,re,shutil,struct,subprocess,sys,tempfile,zipfile
from concurrent.futures import Future,ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(HERE+'/../../model/gridfinidrawer.scad'); BINS=os.path.dirname(MODEL)+'/gridfinity_bins.scad'
OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); APP=os.environ.get('BAMBU','/Applications/BambuStudio.app/Contents/MacOS/BambuStudio'); T=tempfile.mkdtemp(prefix='gfd-cant-'); KEEP=os.environ.get('KEEP')
KNOWN=json.load(open(HERE+'/cantilever_known.json'))
def cantilevers(f,plate=1):
    """[(mm, [heights the slicer names, in layers from 0])] for every object that has one; None: the slicer gave no answer"""
    t=tempfile.mkdtemp(dir=T); r=subprocess.run([APP,'--datadir',t+'/d','--arrange','0','--slice',str(plate),'--debug','5','--outputdir',t,f],capture_output=True,text=True,errors='ignore'); shutil.rmtree(t,ignore_errors=True)
    log=r.stdout+r.stderr; far=[int(x)/1e5 for x in re.findall(r'max_cantilever_dist=(\d+)',log)]; at=re.findall(r'cantilever cluster\. layer_nr=\s*(\d+)',log)
    if not far: return None
    big=[x for x in far if x>=0.1]; layers=set()
    for a in at:      # (the log writes the layer and the distance without a space between them)
        for x in re.findall(r'max_cantilever_dist=(\d+)',log)+[a[-n:] for n in (6,7)]:
            if len(a)>len(x) and a.endswith(x) and x!='0': layers.add(int(a[:-len(x)])); break
    return [(x,sorted(layers)) for x in big]
JS='''const fs=require('fs'),A=process.argv[1]+'/../',P=require(A+'plater.js'),{BEDS}=require(A+'fit.js');const [,,S,O]=process.argv;const bed=BEDS.h3c,m=P.parseSTL(new Uint8Array(fs.readFileSync(S)));
const r=P.packFor([{w:m.size[0],d:m.size[1],ref:0}],bed,{gap:4,tries:50});if(r.oversize.length||!r.plates.length){console.error('too big');process.exit(4)}const s=r.plates[0][0],project=P.projectSettings(JSON.parse(fs.readFileSync(A+'profiles/h3c.json')),[{type:'PLA',colour:'#D8D4C6',hex:'#D8D4C6'}],[[15,15]]);
P.zip(P.build3MF({project,objects:[{name:'part',mesh:m,settings:{},extruder:1,subs:[]}],instances:[{obj:0,plate:0,x:s.x,y:s.y,rot:s.rot||0}],plates:[{name:'part'}],bed,title:'part',description:''}),async b=>require('zlib').deflateRawSync(b)).then(z=>fs.writeFileSync(O,z))'''
def parts():
    CAB=['cabinet_side_left','cabinet_side_right','cabinet_top','cabinet_bottom','cabinet_back']; SL=['slider_left','slider_right']; DR=['drawer_floor','drawer_side_left','drawer_side_right','drawer_back','drawer_face']; BF=['drawer_body','drawer_face']
    b=dict(grid_width=4,grid_depth=4,num_drawers=3,drawer_bin_units=[6,4,8]); s=dict(drawer_slides='simple'); out=[]
    def add(name,d,l,ks=(None,)):
        for p in l:
            for k in ks: out.append((f'{name}: {p}'+('' if k is None else f' {k+1}'),{**d,'part':p,'print_layout':True,**({} if k is None else {'export_drawer':k})}))
    for n,d in (('open',{}),('lock and handle',dict(drawer_lock='blade',carry_handle=True,feet_style='printed')),('covered',dict(covered_drawers=True)),('any stack',dict(stack_any=True,feet_style='solid',bottom_edge_closed=True)),('small',dict(grid_width=2,grid_depth=2)),('narrow',dict(grid_width=1,grid_depth=2)),('large',dict(grid_width=7,grid_depth=6))):
        D={**b,**d}; add(n,D,CAB); add(n,D,DR,(0,1,2)); add(n,D,SL+['labels','handles'])
    for w in(1,2,4): add(f'front pin, {w} wide',{**b,'grid_width':w,'drawer_bin_units':[6,'slim',8] if w>2 else [6,4,8]},['front_pin_left','front_pin_right'],(0,1,2))
    add('lock and handle',{**b,'drawer_lock':'blade','carry_handle':True,'feet_style':'push_in'},['carry_handle','ch_dowel','lock_portal','lock_bar','tpu_feet','cabinet_bottom_feet','cabinet_bottom'])
    add('pins',{**b,'carry_handle':True,'carry_handle_pin':'M3 screw'},['carry_handle','cabinet_top'])
    add('side by side',b,['sbs_key','sbs_plugs','sbs_tall_key']); add('back code',{**b,'back_code':'link'},['cabinet_back'])
    for h in ('low','high'): add('base '+h,{**b,'floor_base':h},['floor_base','base_foot','base_shim'])
    for h in ('original','flip_pull','none'): add('handle '+h,{**b,'handle_style':h},['drawer_face','handles'],(0,1))
    for w,d in ((4,4),(3,3),(2,2),(1,2)):
        D={**b,'grid_width':w,'grid_depth':d}
        for n,e in (('open',{}),('low edges, thin floor',dict(low_drawers=True,grid_extra_thickness=3)),('covered, thin floor',dict(covered_drawers=True,grid_extra_thickness=3)),('closed',dict(closed_floor=True)),('lock',dict(drawer_lock='blade'))):
            if n=='lock' and w<4: continue
            add(f'body and front {w}x{d} {n}',{**D,**s,**e,'simple_drawer_build':'body_front','handle_style':'original'},BF,(0,1,2)); add(f'one piece {w}x{d} {n}',{**D,**s,**e,'simple_drawer_build':'one_piece','handle_style':'none' if w<3 else 'flip_pull'},['drawer_body'],(1,2))
    add('simple',{**b,**s},CAB)
    for q in ('flat','dividers','pencils','markers'):
        add('bottom '+q,{**b,'drawer_bottom':q},['drawer_floor'],(0,)); add('body '+q,{**b,**s,'drawer_bottom':q,'simple_drawer_build':'body_front'},BF,(1,))
    for w in (4,2):
        for q in ('sliders','simple'):
            for u in ('one layer','slim','low 2','low 3'):
                if u=='slim' and q=='simple': continue
                for z in ((False,True) if w==4 else (False,)): add(f'{u}, {q}, {w} wide'+(', lock' if z else ''),dict(grid_width=w,grid_depth=4,num_drawers=3,drawer_bin_units=[6,u,6],covered_drawers=True,drawer_slides_each=['',q,''],one_layer_stop=True,**({'drawer_lock':'blade'} if z else {})),(['drawer_body'] if q=='simple' else DR+SL),(1,))
        add(f'cabinet of low drawers {w} wide',dict(grid_width=w,grid_depth=4,num_drawers=4,drawer_bin_units=[6,'one layer','slim','low 2'],covered_drawers=True),CAB)
    for w,dp,u in((4,4,7),(2,2,5),(3,3,7),(6,6,6)):
        for p in('side_left','side_right','floor','front','pin_left','pin_right','handle','latch','cover'): out.append((f'sliding cover {w}x{dp}x{u}: {p}',dict(rc_part=p,grid_width=w,grid_depth=dp,bin_units=u,print_layout=True,_file='roll_cover.scad')))
    bins=json.loads(subprocess.run(['node','-e','''const A=process.argv[1]+'/../',B=require(A+'bins.js'),T=require(A+'things.js'),o=[];for(const k of T.ORDER)for(const [n,S] of Object.entries(B.KINDS[k].sets)){const q=T.bin([k,0,0,1,1,0,B.pairs(S),0]),m=T.least(q,null,'raised');if(m){q[3]=m[0];q[4]=m[1];o.push([k+', '+n,q])}}console.log(JSON.stringify(o))''',HERE],capture_output=True,text=True,check=True).stdout)
    for n,q in bins: out.append(('bin: '+n,dict(only_bins=True,own_drawer_width=8,own_drawer_depth=9,own_drawer_things=[q],bin_no=0,part='bin',print_layout=True)))
    return out
# what came out before is kept (in the same folder as that of bin_fit_test.py): by all files of the model, the versions of OpenSCAD and Bambu Studio, and the part. FRESH=1: all of it again
KEPT=os.environ.get('ENGINE_CACHE') or os.path.join(tempfile.gettempdir(),'gfd-engine'); H=hashlib.sha256()
def before():
    H.update((lambda r:r.stdout+r.stderr)(subprocess.run([OPENSCAD,'--version'],capture_output=True))); H.update(f'cantilever {os.path.getsize(APP)} {os.path.getmtime(APP)}'.encode()+JS.encode())
    for a,ds,fs in sorted(os.walk(os.path.dirname(MODEL))):
        for f in sorted(fs): p=os.path.join(a,f); H.update((os.path.relpath(p,os.path.dirname(MODEL))+'\0'+hashlib.sha256(open(p,'rb').read()).hexdigest()+'\n').encode())
seen={}
def one(q):
    i,(n,d)=q; k=H.copy(); k.update(json.dumps(d,sort_keys=True).encode()); k=k.hexdigest(); p=f'{KEPT}/{k[:2]}/{k}'
    if not os.environ.get('FRESH') and not KEEP and os.path.exists(p): os.utime(p); return (n,*json.load(open(p)))
    r=made(q)
    if r[1]!='error': os.makedirs(os.path.dirname(p),exist_ok=True); w=f'{p}_{os.getpid()}_{i}'; json.dump(r[1:],open(w,'w')); os.replace(w,p)
    return r
def made(q):
    i,(n,d)=q; f=f'{T}/{i}'; open(f+'.scad','w').write(f'include <{os.path.join(os.path.dirname(MODEL),d.get("_file","gridfinidrawer.scad"))}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in d.items() if k[0]!='_'))
    for again in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',f+'.stl',f+'.scad'],capture_output=True,text=True)
        if r.returncode>=0: break
    if not os.path.exists(f+'.stl') or os.path.getsize(f+'.stl')<200: return n,'none',''
    if d.get('covered_drawers') and d['part']=='drawer_floor':          # a flush bottom prints with its supports, a part of their own: lay them beside it, once as they are and once one layer
        # higher: they end that far below what they carry, so that they come off, and the slicer would take the empty layer for air. What is left is what they do not reach
        g=f+'_s'; open(g+'.scad','w').write(open(f+'.scad').read()+'part="drawer_floor_supports";\n'); subprocess.run([OPENSCAD,'--backend=manifold','--export-format','binstl','-o',g+'.stl',g+'.scad'],capture_output=True)
        if os.path.exists(g+'.stl') and os.path.getsize(g+'.stl')>200:
            a,b=open(f+'.stl','rb').read(),open(g+'.stl','rb').read(); up=bytearray(b[84:])
            for t in range(0,len(up)//50*50,50):
                for c in (20,32,44): struct.pack_into('<f',up,t+c,struct.unpack_from('<f',up,t+c)[0]+.2)
            k=int.from_bytes(a[80:84],'little')+2*int.from_bytes(b[80:84],'little'); open(f+'.stl','wb').write(a[:80]+k.to_bytes(4,'little')+a[84:]+b[84:]+bytes(up)); os.remove(g+'.stl')
    h=hashlib.sha1(open(f+'.stl','rb').read()).hexdigest()
    if h in seen: return n,*seen[h].result()
    seen[h]=Future()
    try: a=sliced(f)
    except Exception as x: a=('error',str(x)[:200])
    seen[h].set_result(a); return n,*a
def sliced(f):
    r=subprocess.run(['node','-e',JS,HERE,f+'.stl',f+'.3mf'],capture_output=True,text=True)
    if r.returncode: return 'too big' if 'too big' in r.stderr else 'error',r.stderr[-200:]
    c=cantilevers(f+'.3mf')
    if c and KEEP: os.makedirs(KEEP,exist_ok=True); shutil.copy(f+'.stl',KEEP+'/'+os.path.basename(f)+'.stl')
    if not KEEP: os.remove(f+'.stl')
    return 'ok' if c is not None else 'error',c
def known(n,mm):
    return any(re.fullmatch(p,n) and mm<=m+0.3 for p,(m,_) in KNOWN.items())
if sys.argv[1:]:
    for f in sys.argv[1:]:
        z=zipfile.ZipFile(f); m='Metadata/model_settings.config'; N=max(1,len(re.findall('<plate>',z.read(m).decode())) if m in z.namelist() else 1)
        for p in range(1,N+1):
            c=cantilevers(f,p); print(os.path.basename(f),f'plate {p}:','NO ANSWER from the slicer' if c is None else '; '.join(f'{x:.1f} mm in the air at layer {", ".join(map(str,l)) or "?"} (counted from 0)' for x,l in c)+'  LOOK at the sliced layers there' if c else 'nothing in the air')
elif not os.path.exists(APP): print('NOT RUN: no Bambu Studio here')
else:
    before(); J=[q for q in parts() if os.environ.get('ONLY','') in q[0]]; new=0; n=dict(ok=0,none=0,error=0); n['too big']=0
    with ThreadPoolExecutor(int(os.environ.get('JOBS','4'))) as e:
        for name,how,c in e.map(one,enumerate(J)):
            n[how]+=1
            if how=='error': print('NO ANSWER ',name,c,flush=True)
            for mm,l in c if how=='ok' else []:
                k=known(name,mm); new+=not k; print('known ' if k else 'LOOK  ',name,f'{mm:.1f} mm, layers {l}',flush=True)
    print(f'in the air: {n["ok"]} parts sliced ({n["none"]} do not exist in their cabinet, {n["too big"]} too big for the printer, {n["error"]} without an answer), {new} new to look at')
shutil.rmtree(T,ignore_errors=True)
