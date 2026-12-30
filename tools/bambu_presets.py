"""Reads Bambu Studio's own system presets and flattens their inheritance. Used by make_filaments.py.
BAMBU_PROFILES=folder: where the presets are, if not in the Mac's Applications folder (it holds machine/, process/ and filament/)."""
import json,os,sys,glob
B=os.path.join(os.environ.get('BAMBU_PROFILES','/Applications/BambuStudio.app/Contents/Resources/profiles/BBL'),'')
P={'h3c':('H3C','H3C'),'h2c':('H2C','H2C'),'h2d':('H2D','H2D'),'h2s':('H2S','H2S'),'a2l':('A2L','A2L'),'x2d':('X2D','X2D'),'a1':('A1','A1'),'p2s':('P2S','P2S'),'p3c':('P3C','P3C'),'p1s':('P1S','X1C'),'p1p':('P1P','P1P'),'x1c':('X1 Carbon','X1C'),'x1e':('X1E','X1C'),'h2dp':('H2D Pro','H2DP'),'a1mini':('A1 mini','A1M')}
SKIP={'name','inherits','from','setting_id','type','instantiation','compatible_printers','compatible_printers_condition','compatible_prints','compatible_prints_condition','description','renamed_from','include','url'}
def index(k): return {d['name']:d for d in(json.load(open(f)) for f in glob.glob(B+k+'/*.json')+glob.glob(B+k+'/P1P/*.json')) if 'name' in d}      # (some of the P1P's stand in a folder of their own)
I={k:index(k) for k in('machine','process','filament')}
def flat(k,n):
    d=I[k][n]; b=flat(k,d['inherits']) if d.get('inherits') else {}
    for i in d.get('include',[]): b.update({a:v for a,v in flat(k,i).items() if a not in SKIP})
    b.update({a:v for a,v in d.items() if a not in('inherits','include')}); return b
def strip(d): return {k:v for k,v in d.items() if k not in SKIP and not k.startswith('filament_dev_')}
