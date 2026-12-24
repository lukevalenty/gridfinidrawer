"""Writes configurator/filaments.js (Bambu Lab's own filament types, colors and product codes) and configurator/profiles/<id>.json
(Bambu Studio's system presets per printer, one per filament type) from the installed Bambu Studio. Re-run after an update:  python3 tools/make_filaments.py [output folder]
A filament preset is stored as its differences from the printer's PLA Basic preset (null: the key is absent)."""
import json,os,sys,collections
HERE=os.path.dirname(os.path.abspath(__file__)); from bambu_presets import B,P,I,flat,strip
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','configurator'); os.makedirs(OUT+'/profiles',exist_ok=True)
# id: (family, finish in the 3D view, tier, note). Text prints only in a filament of the piece's own family. tier 1: shown first.
T={'GFA00':('PLA','basic',1,'The everyday choice.'),'GFA01':('PLA','matte',1,'Soft look, hides layer lines.'),'GFA10':('PLA','basic',1,'Tougher than PLA Basic.'),'GFA06':('PLA','silk',1,'Shiny.'),
'GFG02':('PETG','petg',1,'Takes more heat than PLA.'),'GFG03':('PETG','matte',1,'PETG with a soft look.'),'GFG00':('PETG','petg',1,'Takes more heat than PLA.'),
'GFA18':('PLA','basic',2,''),'GFA19':('PLA','basic',2,''),'GFA20':('PLA','basic',2,''),'GFA17':('PLA','clear',2,'See-through.'),'GFA02':('PLA','silk',2,'Metal look.'),'GFA07':('PLA','matte',2,'Stone look.'),'GFA08':('PLA','basic',2,'Glitter.'),'GFA15':('PLA','silk',2,'Glitter.'),'GFA12':('PLA','basic',2,'Glows in the dark. Wears brass nozzles.'),'GFA16':('PLA','matte',2,'Wood look.'),'GFA09':('PLA','basic',2,''),'GFA05':('PLA','silk',2,'Shiny.'),
'GFG01':('PETG','clear',2,'See-through.'),'GFB00':('ABS','basic',2,'Needs a closed printer.'),'GFB01':('ABS','basic',2,'For outdoors. Needs a closed printer.'),'GFC00':('PC','petg',2,'Needs a closed printer.'),
'GFU06':('TPU','matte',1,'The softest: grips best.'),'GFU04':('TPU','matte',1,''),'GFU03':('TPU','matte',1,''),'GFU02':('TPU','matte',2,'Firmer. Runs through the AMS.'),'GFU00':('TPU','matte',2,'Firmer.'),'GFU01':('TPU','matte',2,'Firmer.')}
L=json.load(open(B+'filament/filaments_color_codes.json'))['data']; names={}; colors={}; skipped=0
for x in L:
    t=x['fila_id']
    if t not in T: continue
    if x['fila_color_type']!='单色': skipped+=1; continue        # one solid color per spool (no gradients, no two-color silks)
    names[t]=x['fila_type']; c=x['fila_color_code']; assert c not in colors,c
    h=x['fila_color'][0].lower(); colors[c]=[t,x['fila_color_name']['en'].strip(),h[:7]]+([round(int(h[7:9],16)/255,2)] if h[7:9] not in('','ff') else [])
avail={}
for i,(m,s) in P.items():
    mn=f'Bambu Lab {m} 0.4 nozzle'
    comp=lambda k,n:mn in flat(k,n).get('compatible_printers',[])
    pn=next(n for n in sorted(I['process'],key=len) if n.startswith('0.20mm Standard @BBL') and comp('process',n)); F={}
    for t in T:
        a=f'Bambu {names[t]} @'.replace('75A (','75A(')
        n=next((n for n in sorted(I['filament'],key=len) if n.startswith(a) and comp('filament',n)),None)
        if n:
            d={'name':n,**strip(flat('filament',n))}; assert d.get('filament_id')==t,(i,n,d.get('filament_id'),t); F[t]=d
    base=F['GFA00']; o={'machine':mn,'process':pn,'base':{**strip(flat('machine',mn)),**strip(flat('process',pn))},'filaments':{'GFA00':base}}
    for t,d in F.items():
        if t!='GFA00': o['filaments'][t]={k:d.get(k) for k in {**base,**d} if d.get(k)!=base.get(k)}
    avail[i]=[t for t in T if t in F]
    json.dump(o,open(f'{OUT}/profiles/{i}.json','w'),separators=(',',':')); print(i,len(F),'missing',[names[t] for t in T if t not in F],os.path.getsize(f'{OUT}/profiles/{i}.json')//1000,'kB')
avail['p1p']=avail['p1s']
types=[{'id':t,'name':names[t].replace(' (2.85mm)',''),'family':f,'finish':fi,'tier':ti,**({'note':no} if no else {})} for t,(f,fi,ti,no) in T.items()]
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
data='const TYPES = [\n'+''.join('  '+js(t)+',\n' for t in types)+'];\n// code: [type, color name, hex, opacity if see-through]\nconst COLORS = {\n'+''.join(f"  '{c}': {js(v)},\n" for c,v in colors.items())+'};\n// the filament types each printer has a preset for\nconst PRINTER = {\n'+''.join(f"  {k}: {js(v)},\n" for k,v in avail.items())+'};\n'
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'filaments_api.js')).read()
open(OUT+'/filaments.js','w').write(src.replace('/*DATA*/\n',data)); print(len(types),'types',len(colors),'colors, left out',skipped,'multi-color spools')
