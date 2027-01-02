#!/usr/bin/env python3
# look_letters.py   the capitals of the looks (looks.js), as outlines like those in themes/letters.js: a light sans (Liberation Sans Regular) and a book typeface (Liberation Serif Bold). Give the folder of the Liberation fonts 2.00.1. Needs fonttools:
#   uv run --with fonttools python tools/look_letters.py /path/to/Liberation-2.00.1/ttf
import json,os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../configurator/')
class P(BasePen):
    def __init__(s,g,k): super().__init__(g); s.o=[]; s.k=k
    def n(s,p): return f'{round(p[0]*s.k)} {round(-p[1]*s.k)}'
    def _moveTo(s,p): s.o.append('M'+s.n(p))
    def _lineTo(s,p): s.o.append('L'+s.n(p))
    def _qCurveToOne(s,a,b): s.o.append('Q'+s.n(a)+' '+s.n(b))
    def _closePath(s): s.o.append('Z')
def font(f,cap,chars):
    F=TTFont(f);S=F.getGlyphSet();M=F.getBestCmap();K=1000/cap;O={}
    for c in chars:
        if ord(c) in M: p=P(S,K);S[M[ord(c)]].draw(p);O[c]=[round(S[M[ord(c)]].width*K),''.join(p.o)]
    return O
import sys,unicodedata
D=sys.argv[1]+'/';U='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,-–’\'/°()&+'+''.join(chr(c) for c in range(0xc0,0x17e) if chr(c).isalpha());L='abcdefghijklmnopqrstuvwxyz'
O={'light':font(D+'LiberationSans-Regular.ttf',1409,U+L),'book':font(D+'LiberationSerif-Bold.ttf',1341,U+L)}
open(H+'themes/looks_letters.js','w').write('// Two typefaces for the looks (looks.js): outlines of Liberation Sans Regular and Liberation Serif Bold as in letters.js (SIL Open Font License 1.1, fonts/LICENSE-Liberation.txt). Made by tools/look_letters.py\n(function (root) { const T = root.Themes = root.Themes || {}; T.fonts = '+json.dumps(O,ensure_ascii=False,separators=(',',':'))+"; })(typeof self !== 'undefined' ? self : globalThis);\n");print({k:len(v) for k,v in O.items()},os.path.getsize(H+'themes/looks_letters.js')//1024,'KB')
