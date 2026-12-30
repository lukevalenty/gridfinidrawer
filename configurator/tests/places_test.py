"""Does every part stand in the 3D picture where the model has it?  places_test.py [all]       Needs the desktop OpenSCAD and view/view.scad (make_view.py).
For a few cabinets with every kind of drawer, closed: the unit's own body (units.js: own), put where units.js puts it (plan: at, turn), fills the same box as where the model itself puts it. units_test.py compares the bodies and
the measures; this one what is done with them."""
import hashlib,json,math,os,struct,subprocess,sys
HERE=os.path.dirname(os.path.abspath(__file__)); ALL='all' in sys.argv; sys.argv=[sys.argv[0],'0','1']; sys.path.insert(0,HERE); sys.dont_write_bytecode=True
import units_test as U; from concurrent.futures import ThreadPoolExecutor
FAR=5000
TEN=dict(grid_width=5,grid_depth=5,label_texts=['Screws','Nuts','M3','A','B','C'])
SETS={'sliders':dict(drawer_bin_units=[6,4,8]),'sliders, covered, thick walls':dict(drawer_bin_units=[5,6],covered_drawers=True,wall_thickness=9),'fold-out pulls':dict(drawer_bin_units=[6,8],handle_style='flip_pull'),
 'no sliders, body and front':dict(drawer_bin_units=[6,4],drawer_slides='simple',simple_drawer_build='body_front'),'no sliders, one piece':dict(drawer_bin_units=[6,4],drawer_slides='simple',simple_drawer_build='one_piece'),
 'thin, slim and ordinary':dict(drawer_bin_units=['one layer','slim',6,'one layer'],drawer_bottoms=['pencils','pencils','',''],covered_drawers=True,wall_thickness=7.5),'low bottom edges':dict(drawer_bin_units=['slim',6,'low 2','slim',9],low_drawers=True),'low':dict(drawer_bin_units=[6,'low 2','low 3'],covered_drawers=True),
 'low, no sliders':dict(drawer_bin_units=[6,'low 3',6],covered_drawers=True,drawer_slides='simple'),'thin on sliders':dict(drawer_bin_units=['one layer',6],drawer_bottoms=['pens',''],covered_drawers=True,wall_thickness=7.5,one_layer_pull='push_button'),
 'thin, folding handles':dict(drawer_bin_units=['one layer','low 2','one layer',6],drawer_bottoms=['pencils','','markers',''],drawer_slides='simple',covered_drawers=True,wall_thickness=7.5,one_layer_pull='folding')}
PLAN=r"""const { U } = require(%s); const S = JSON.parse(process.argv[1]); console.log(JSON.stringify(S.map(s => { const p = U.plan(s); return { all: U.all(s), units: p.units.map(({ unit, drawer, set, slot, at, turn }) => ({ unit, drawer, set, slot, at, turn })) }; })));"""%json.dumps(HERE+'/designs.js')
P=json.loads(subprocess.run(['node','-e',PLAN,json.dumps([{**TEN,'num_drawers':len(s['drawer_bin_units']),**s} for s in SETS.values()])],capture_output=True,text=True,check=True).stdout)
KIND=['drawer_floor','drawer_side_left','drawer_side_right','drawer_back','drawer_face','labels','handles','pull','sliders']
def model(d):      # the parts of all drawers where the model puts them (its modules in_drawer, sliders and drawer_z), each FAR to the right of the one before
    lines=''.join(f'$s_{k}={v};' for k,v in sorted(d['all'].items()) if k!='drawer_open')+'$view_apart=0;$fn=40;$xt=0;$jm_off=false;$ma_part="";$mp_show="";\n'; n=max(u['drawer'] for u in d['units'])+1; want=[]
    for k in range(n):
        has={u['unit'] for u in d['units'] if u['drawer']==k}
        for name in KIND:
            if not (name in has or name=='sliders' and 'slider_left' in has): continue
            want.append((k,name)); lines+=f'translate([{FAR*len(want)},0,0]) in_drawer({k}) translate([0,0,drawer_z({k})]) '+('sliders(0);' if name=='sliders' else f'view_unit("{name}");')+'\n'
    return want,lines
def boxes(b):
    B={}
    for i in range(struct.unpack_from('<I',b,80)[0]):
        t=struct.unpack_from('<9f',b,96+50*i); j=round((t[0]-100)/FAR); e=B.setdefault(j,[1e9]*3+[-1e9]*3)
        for q in (0,3,6):
            for a in (0,1,2): v=t[q+a]-(j*FAR if a==0 else 0); e[a]=min(e[a],v); e[a+3]=max(e[a+3],v)
    return B
def built(text):
    k=hashlib.sha256((U.VH+'places'+text).encode()).hexdigest(); c=f'{U.CD}/{k[:2]}/{k}'
    if os.path.exists(c): os.utime(c); return json.load(open(c))
    os.makedirs(os.path.dirname(c),exist_ok=True); f=f'{c}_{os.getpid()}'; open(f+'.scad','w').write(f'use <{U.V}>\n'+text)
    r=subprocess.run([U.OPENSCAD,'--backend=manifold','--export-format','binstl','-o',f+'.stl',f+'.scad'],capture_output=True,text=True); os.remove(f+'.scad')
    if not os.path.exists(f+'.stl'): raise SystemExit('BAD  the model: '+r.stderr[-600:])
    B=boxes(open(f+'.stl','rb').read()); os.remove(f+'.stl'); json.dump(B,open(f,'w')); os.replace(f,c); return {str(k):v for k,v in B.items()}
def one(d):
    want,text=model(d); return want,built(text)
def placed(us):      # the box of units where the picture has them
    e=[1e9]*3+[-1e9]*3
    for u in us:
        b=U.raw(u['unit'],u['slot'],u['set'],'$view_apart=0;'); c,s=math.cos(math.radians(u['turn'])),math.sin(math.radians(u['turn']))
        for i in range(struct.unpack_from('<I',b,80)[0] if len(b)>83 else 0):
            t=struct.unpack_from('<9f',b,96+50*i)
            for q in (0,3,6):
                x,y,z=t[q:q+3]
                p=(x+u['at'][0],y*c-z*s+u['at'][1],y*s+z*c+u['at'][2])
                for a in (0,1,2): e[a]=min(e[a],p[a]); e[a+3]=max(e[a+3],p[a])
    return e
if __name__=='__main__':
    bad=n=0
    with ThreadPoolExecutor(2) as ex: R=list(ex.map(one,P))
    for name,d,(want,B) in zip(SETS,P,R):
        for j,(k,what) in enumerate(want):
            got=placed([u for u in d['units'] if u['drawer']==k and (u['unit']==what or what=='sliders' and u['unit'].startswith('slider_'))]); is_=B.get(str(j+1)); n+=1
            off=max(abs(a-b) for a,b in zip(got,is_)) if is_ else 99
            if ALL: print(name,k,what,round(off,3))
            if off>.02: bad+=1; print(f'WRONG  {name}: {what} of drawer {k+1} stands at',[round(v,2) for v in got],'the model has it at',is_ and [round(v,2) for v in is_])
    print(f'places in the picture: {n} parts of {len(P)} cabinets, {bad} wrong'); sys.exit(1 if bad else 0)
