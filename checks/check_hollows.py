# What is left over the pockets.   check_hollows.py [WORD in a case's name ...]
# The ends of what the page offers ("All settings"), brought within its rules as the page does it (configurator/rules.js), and the parts they give, as they lie on the bed:
#   skin    plastic between two hollows over each other, or a hollow and the outside, thinner than the case allows over more than 1.5 mm2: it sags or stays open
#   open    a hole from the bed to the top, where the part should be closed
#   wall    upright walls under 0.4 mm, 3 mm long and so many mm high as the case says: the slicer leaves them out
#   label   the label in its slot: does anything press on it?      names   are all letters whole? (the front's words against the same front without them)
# PLANT=1: every case asks for 9 mm over its pockets and must be BAD.     Needs node and the page's built files (sh configurator/build.sh).
from check_common import *
import subprocess
PLANT=os.environ.get('PLANT'); JR=m3.JoinType.Round
def page(P,use='workshop',load='medium',bed='h3c'):          # what the page makes of these choices -> the settings that differ from the model's own
    js="""const A=process.argv[1]+'/../configurator/',{defs}=require(A+'tests/designs.js'),R=require(A+'rules.js'),L=require(A+'labels.js'),D=require(A+'design.js')(defs.params),s=JSON.parse(process.argv[2]);
for(const [k,v] of Object.entries(s.params))if(v==='least')s.params[k]=L.of(defs.params.find(p=>p.name===k)).opts.least||L.of(defs.params.find(p=>p.name===k)).opts.r[0];else if(v==='most')s.params[k]=L.of(defs.params.find(p=>p.name===k)).opts.r[1];
R.fit(D,defs.params,s);const g=R.valueOf(D,s),o={};for(const p of defs.params){const v=g(p.name);if(p.name!=='part'&&(/^(feet_style|foot_shape)$/.test(p.name)||JSON.stringify(v)!==JSON.stringify(p.value)))o[p.name]=v}console.log(JSON.stringify(o))"""
    r=subprocess.run(['node','-e',js,bld.HERE,json.dumps(dict(params=P,use=use,load=load,bed=bed))],capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stderr[-800:])
    return [f'{k}={json.dumps(v)}' for k,v in json.loads(r.stdout).items()]
BF=dict(drawer_slides='simple',simple_drawer_build='body_front')
# name: what somebody chose, part, drawer, {skin: the least, open: True, wall: True, label: True, names: True}
CASES={
 'fronts as thin as the page lets them be':(dict(grid_width=3,grid_depth=2,num_drawers=1,face_thickness='least'),'drawer_face',0,dict(skin=.75,open=1)),
 'thin walls and the thinnest solid layer':(dict(grid_width=3,grid_depth=2,num_drawers=1,wall_thickness='least',face_skin='least'),'drawer_face',0,dict(skin=.75,open=1)),
 'the longest slope on the fronts':(dict(grid_width=3,grid_depth=2,num_drawers=1,face_chamfer='most'),'drawer_face',0,dict(skin=.75,open=1)),
 'a longer slope, usual lower edges':(dict(grid_width=3,grid_depth=2,num_drawers=1,face_chamfer='most',low_drawers=False),'drawer_face',0,dict(skin=.75,open=1)),
 'a longer slope, lock with a spring':(dict(grid_width=4,grid_depth=3,num_drawers=1,face_chamfer='most',drawer_lock='blade'),'drawer_face',0,dict(skin=.75,open=1)),
 'a longer slope, fronts 8 mm':(dict(grid_width=3,grid_depth=2,num_drawers=1,face_chamfer='most',face_thickness=8),'drawer_face',0,dict(skin=.75,open=1)),
 **{f'the longest slope, {n}':(dict(grid_width=3,grid_depth=3,num_drawers=2,drawer_bin_units=[5,u],drawer_slides='sliders',face_chamfer='most'),'drawer_face',1,dict(open=1)) for u,n in(('slim','slim'),('low 2','low 2'),('low 3','low 3'),(4,'4 units'),(7,'7 units'))},
 'the longest slope, body and front':(dict(grid_width=3,grid_depth=3,num_drawers=1,face_chamfer='most',covered_drawers=False,**BF),'drawer_face',0,dict(open=1)),
 'a thin back, low: name and address':(dict(grid_width=2,grid_depth=2,num_drawers=1,drawer_bin_units=[4],panel_thickness='least'),'cabinet_back',0,dict(skin=.55)),
 'a thin back, slim drawer: name and address':(dict(grid_width=3,grid_depth=2,num_drawers=1,drawer_bin_units=['slim'],panel_thickness='least'),'cabinet_back',0,dict(skin=.55)),
 'a thin back, high: name and address':(dict(grid_width=4,grid_depth=2,num_drawers=3,panel_thickness='least'),'cabinet_back',0,dict(skin=.55)),
 'slim, 5 wide, with a label':(dict(grid_width=5,grid_depth=3,num_drawers=2,drawer_bin_units=[5,'slim'],drawer_slides='sliders'),'drawer_face',1,dict(skin=.55,open=1,names=1)),
 'slim, 6 wide, thick label':(dict(grid_width=6,grid_depth=3,num_drawers=2,drawer_bin_units=[5,'slim'],drawer_slides='sliders',label_thickness='most'),'drawer_face',1,dict(skin=.3,open=1,names=1)),
 'slim, lowest':(dict(grid_width=3,grid_depth=3,num_drawers=2,drawer_bin_units=['slim',5],drawer_slides='sliders'),'drawer_face',0,dict(names=1)),
 'slim, highest':(dict(grid_width=3,grid_depth=3,num_drawers=2,drawer_bin_units=[5,'slim'],drawer_slides='sliders'),'drawer_face',1,dict(names=1)),
 'slim, between others':(dict(grid_width=4,grid_depth=3,num_drawers=3,drawer_bin_units=[5,'slim',5],drawer_slides='sliders'),'drawer_face',1,dict(names=1)),
 **{f'{u}, {w}':(dict(grid_width=3,grid_depth=3,num_drawers=3,drawer_bin_units=[u if k==i else 5 for i in range(3)],drawer_slides='sliders'),'drawer_face',k,dict(names=1)) for u in('low 2','low 3') for k,w in((0,'lowest'),(1,'between others'),(2,'highest'))},
 'body and front, thin floor, fold-out pull, 6 units':(dict(grid_width=4,grid_depth=3,num_drawers=1,drawer_bin_units=[6],covered_drawers=False,low_drawers=True,grid_extra_thickness=3,handle_style='flip_pull',**BF),'drawer_face',0,dict(skin=.75,wall=1.)),
 'body and front, thin floor, fold-out pull, 5 units':(dict(grid_width=4,grid_depth=3,num_drawers=1,drawer_bin_units=[5],covered_drawers=False,low_drawers=True,grid_extra_thickness=3,handle_style='flip_pull',**BF),'drawer_face',0,dict(skin=.75,wall=1.)),
 'thin top, L feet':(dict(grid_width=3,grid_depth=3,num_drawers=2,panel_thickness='least',foot_shape='L'),'cabinet_top',0,dict(skin=.45,open=1)),
 'feet that stand out far, L feet':(dict(grid_width=3,grid_depth=3,num_drawers=2,foot_protrude='most',foot_shape='L'),'cabinet_top',0,dict(skin=.45,open=1)),
 'thin bottom, feet to push in':(dict(grid_width=3,grid_depth=3,num_drawers=2,panel_thickness='least',foot_shape='L',feet_style='push_in'),'cabinet_bottom',0,dict(skin=.45)),
 'the thinnest joining key':(dict(grid_width=2,grid_depth=2,num_drawers=1,sbs_key_t='least'),'sbs_key',0,dict(wall=.2)),
 **{f'label {t} thick':(dict(grid_width=3,grid_depth=2,num_drawers=1,label_thickness=t),'drawer_face',0,dict(label=1)) for t in(1.2,1.4,1.6,2.4)},
}
def skins(m,lim,H=.1):          # runs of plastic from bed to top that are shorter than lim
    b=m.bounding_box(); n=int(round((b[5]-b[2])/H)); k=int(round(lim/H)); E=m3.CrossSection(); S=[m.slice(b[2]+(i+.5)*H) for i in range(n)]; s=lambda i:S[i] if 0<=i<n else E; o=[]
    for i in range(1,n):
        new=s(i)-s(i-1)          # plastic begins here ...
        if new.area()<.5: continue
        for j in range(1,k):
            t=new-s(i+j); t=t.offset(-.35,JR).offset(.35,JR)          # ... and has ended j layers on. (The slopes of edges are narrower than that)
            for q in t.decompose():
                if q.area()>1.5: o.append((round(j*H,1),round(b[2]+i*H-b[2],1),[round(float(v),1) for v in q.bounds()],round(q.area(),1)))
            new=new^s(i+j)
    return o
def holes(m):
    P=m.project(); F=m3.CrossSection([c for c in P.to_polygons() if np.sum(c[:,0]*np.roll(c[:,1],-1)-np.roll(c[:,0],-1)*c[:,1])>0])          # (the outlines alone, without what is open in them)
    return [([round(float(v),1) for v in q.bounds()],round(q.area(),1)) for q in (F-P).decompose() if q.area()>1]
def walls(m,high,H=.2,W=.4):
    b=m.bounding_box(); n=int(round((b[5]-b[2])/H)); K={}
    for i in range(n):
        c=m.slice(b[2]+(i+.5)*H)
        for q in (c-c.offset(-W/2,JR).offset(W/2+.02,JR)).decompose():
            u=q.bounds(); l=float(np.hypot(u[2]-u[0],u[3]-u[1]))
            if l>=3 and q.area()/l>.02: K.setdefault((round((u[0]+u[2])/6),round((u[1]+u[3])/6)),[]).append((round(l,1),round(q.area()/l,2)))
    return [(k[0]*3,k[1]*3,len(v),max(v)) for k,v in K.items() if len(v)*H>=high-1e-6]
def one(c):
    P,p,k,A=CASES[c]; D=page(P); o=[]; lay=lambda *e:bld.man(bld.build(D,[p],layout=True,drawer=k,extra=e)[p])
    if 'label' in A:
        a,b=piece(D,'label',drawer=k),piece(D,'full',p,drawer=k); v=(a^b).volume(); return [(v<.02 and not PLANT,f'{c}: {v:.3f} mm3 of the slot press on the label')]
    m=lay()
    if PLANT: return [(not skins(m,9),f'{c}: planted')]
    if 'names' in A:          # a letter is whole when all of its outline is cut out of plastic: the words' places in the front without words
        b=lay('assembly_marks=false'); z=b.bounding_box()[2]+.1; cut=(b.slice(z)-m.slice(z)); B=b.slice(z); w=cut.bounds() if cut.area()>.1 else (0,)*4; near=cut.offset(.25,JR)-B; rim=sum(q.area() for q in near.decompose() if q.area()>.02)
        o.append((cut.area()>8 and rim<.01,f'{c}: {cut.area():.1f} mm2 of letters, {rim:.2f} mm2 within 0.25 of them are open, {w[2]-w[0]:.1f} x {w[3]-w[1]:.1f}'))
    if 'skin' in A: r=skins(m,A['skin']+.05); o.append((not r,f'{c}: {short(p)}: '+(f'{len(r)} skins: '+'; '.join(f'{t} mm at height {z}, {a} mm2 {u}' for t,z,u,a in sorted(r,key=lambda x:(x[0],-x[3]))[:4]) if r else f'at least {A["skin"]} mm everywhere')))
    if 'open' in A: r=holes(m); o.append((not r,f'{c}: {short(p)}: '+('open right through: '+'; '.join(f'{a} mm2 {u}' for u,a in r[:4]) if r else 'closed')))
    if 'wall' in A: r=walls(m,A['wall']); o.append((not r,f'{c}: {short(p)}: '+('thin walls: '+'; '.join(f'{v[0]} long, {v[1]} thick, {n} layers at ({x}, {y})' for x,y,n,v in r[:4]) if r else 'no wall too thin')))
    return o
if __name__=='__main__':
    O=Out('check_hollows')
    for r in work('check_hollows','one',[c for c in CASES if not sys.argv[1:] or any(w in c for w in sys.argv[1:])]):
        for ok,t in r: O(ok,t)
    O.end()
