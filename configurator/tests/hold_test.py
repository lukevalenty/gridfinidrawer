"""Do the drawers hold?   hold_test.py [MODEL.scad]       Needs the desktop OpenSCAD.
Two things were found in the first cabinet 5 wide (30 December 2026):
  stop  a drawer without sliders, pulled out at an angle, came loose: the side that is ahead passed its catch. Here the drawer stands at its stop, turned as far as it goes, with the wall of the side
        that stays behind pressed outward at its front as by 1.5 kg sideways at the handle (0.0136 mm per newton: the wall of the printed cabinet as a plate; 1.5 mm when 5 deep). It is pulled 1 mm further: of what the catch of the side ahead takes hold of when the drawer is straight,
        at least half has to be left
  lock  a drawer that was not quite in was not caught, and nobody noticed. From closed to 2.5 mm open the lock frame has to go up freely, and then the drawer stays: less than 3 mm it comes out
JOBS=4
"""
import json,os,re,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
HERE=os.path.dirname(os.path.abspath(__file__)); MODEL=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../model/gridfinidrawer.scad'); OPENSCAD=os.environ.get('OPENSCAD','/opt/homebrew/bin/openscad'); T=tempfile.mkdtemp(prefix='gfd-hold-')
STOP='''
part="none"; print_layout=false; $jm_off=true; assembly_marks=false;
in_drawer(1) let (thin=!op(), o=thin?wr_open():cl_open(), e=(thin?drawer_len-4.65:op_ry[1]-4)-o, g=0.35, w=0.0136*15*(1+(o+24)/e), f=TURN?(2*g+w)/e:0, b=TURN?g+w:0) intersection() {
    translate([0,0,drawer_z(1)]) multmatrix([[1,-f,0,b+f*o],[f,1,0,-o-PULL],[0,0,1,0],[0,0,0,1]]) { part_asm(thin?"drawer_floor":"drawer_body"); }
    difference() { cabinet_side(); translate([-50,-9,-50]) cube([200,2.2+9,900]); }
    translate([-30,2.2,drawer_z(1)-9]) cube([60,o+300,300]);
}
'''
LOCK='''
part="none"; print_layout=false; $jm_off=true; assembly_marks=false;
in_drawer(K) intersection() {
    union() { translate([0,-OUT,drawer_z(K)]) { if (ol_()||op()||th_()) part_asm(op()?"drawer_body":"drawer_floor"); if (th_()||!ol_()&&!op()) part_asm("drawer_side_left"); } }
    translate([0,0,UP]) sl_frame();
    translate([-40,-60,-50]) cube([80,120,900]);
}
'''
base=dict(grid_width=5,grid_depth=5,num_drawers=3,covered_drawers=True,drawer_bin_units=[5,'one layer','one layer'],drawer_slides='simple',drawer_slides_each=['sliders'],drawer_bottom='pencils',drawer_bottoms=['gridfinity'],one_layer_pull='folding',handle_style='none')
S=[(f'{n}, {w} wide, {d} deep',dict(base,grid_width=w,grid_depth=d,drawer_bin_units=[5,u,'one layer'],drawer_bottom=b)) for n,u,b,W in (('pencils','one layer','pencils',((3,3),(4,4),(5,5),(6,3),(6,5),(6,7),(5,8))),('low','low 3','flat',((3,3),(5,5),(6,7))),('6 units',6,'flat',((3,3),(5,5),(6,7))),('10 units',10,'flat',((5,5),))) for w,d in W]
LK=[(k,dict(base,drawer_lock='blade',lock_type='spring',drawer_bin_units=[5,'one layer',6,'slim'] ,num_drawers=4,drawer_slides_each=['sliders','','','sliders'],K=k)) for k in range(4)]
def vol(scad,s):
    f=tempfile.mktemp(dir=T); open(f+'.scad','w').write(f'include <{MODEL}>\n'+''.join(f'{k}={json.dumps(v)};\n' for k,v in s.items())+scad)
    for again in range(3):
        r=subprocess.run([OPENSCAD,'--backend=manifold','--export-format','off','-o',f+'.off',f+'.scad'],capture_output=True,text=True)
        if r.returncode>=0: break
    wrong=[e for e in re.findall('ERROR.*',r.stderr) if 'top level object is empty' not in e]
    if 'top level object is empty' in r.stderr and not wrong: return 0
    if not os.path.exists(f+'.off'): raise SystemExit((wrong or [r.stderr])[0][:400])
    L=[l.split() for l in open(f+'.off') if l.strip() and l[0]!='#']; h=L[0][1:] or L[1]; L=L[1:] if L[0][1:] else L[2:]; n=int(h[0]); V=[[float(x) for x in l[:3]] for l in L[:n]]; v=0
    for l in L[n:]:
        P=[V[int(x)] for x in l[1:1+int(l[0])]]
        for b,c in zip(P[1:],P[2:]): a=P[0]; v+=(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6
    return round(v,2)
def stop(q): n,s=q; a,b=[round(vol(STOP,dict(s,TURN=t,PULL=1))-vol(STOP,dict(s,TURN=t,PULL=-.5)),2) for t in(False,True)]; return a>.5 and b>=.5*a,f'stop: {n}: straight {a}, turned {b} mm3'
def lock(q):
    k,s=q; free=[(o,u) for o in(0,1,2.5) for u in(0,.9,1.8,2.6) if vol(LOCK,dict(s,OUT=o,UP=u))>.02]; held=vol(LOCK,dict(s,OUT=3,UP=2.6))
    return not free and held>.05,f'lock: drawer {k} ({s["drawer_bin_units"][k]}): in the way {free or "nothing"}, 3 mm out {held} mm3'
if __name__=='__main__':
    bad=0
    with ThreadPoolExecutor(int(os.environ.get('JOBS',4))) as e:
        for ok,t in [*e.map(stop,S),*e.map(lock,LK)]: bad+=not ok; print('ok  ' if ok else 'BAD ',t)
    print(len(S)+len(LK),'checked,',bad,'bad'); sys.exit(1 if bad else 0)
