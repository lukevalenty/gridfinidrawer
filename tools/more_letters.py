#!/usr/bin/env python3
# more_letters.py   the Latin letters of Europe with their accents, as outlines like those in themes/letters.js, for names on maps (land.js). Needs fonttools:
#   uv run --with fonttools python tools/more_letters.py
import json,os
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../configurator/');F=TTFont(H+'fonts/LiberationSans-Bold.ttf');S=F.getGlyphSet();M=F.getBestCmap();K=1000/F['OS/2'].sCapHeight if getattr(F['OS/2'],'sCapHeight',0) else 1000/1409
class P(BasePen):
    def __init__(s,g): super().__init__(g); s.o=[]
    def n(s,p): return f'{round(p[0]*K)} {round(-p[1]*K)}'
    def _moveTo(s,p): s.o.append('M'+s.n(p))
    def _lineTo(s,p): s.o.append('L'+s.n(p))
    def _qCurveToOne(s,a,b): s.o.append('Q'+s.n(a)+' '+s.n(b))
    def _closePath(s): s.o.append('Z')
W=[c for r in((0xa1,0x180),(0x218,0x21c)) for c in range(*r)]+[ord(c) for c in "'()–—’‘“”·;#*"];O={}
for c in W:
    if c in M and chr(c) not in '¡¢£¤¥¦§¨©ª«¬­®¯±²³´µ¶¸¹º»¼½¾¿×÷':
        p=P(S);S[M[c]].draw(p);O[chr(c)]=[round(S[M[c]].width*K),''.join(p.o)]
t=open(H+'themes/letters.js').read();A=json.loads(t[t.index('T.letters = ')+12:t.rindex('}')+1].rsplit('};',1)[0]+'}' if False else t[t.index('T.letters = ')+12:t.index('};',t.index('T.letters = '))+1])
p=P(S);S[M[65]].draw(p);assert abs(S[M[65]].width*K-A['A'][0])<2,(S[M[65]].width*K,A['A'][0])
open(H+'themes/letters_more.js','w').write('// The Latin letters of Europe with their accents, outlines of Liberation Sans Bold as in letters.js (SIL Open Font License 1.1, fonts/LICENSE-Liberation.txt). Made by tools/more_letters.py\n(function (root) { const T = root.Themes = root.Themes || {}, L = T.letters = T.letters || {}, M = '+json.dumps(O,ensure_ascii=False,separators=(',',':'))+"; for (const k in M) if (!L[k]) L[k] = M[k]; })(typeof self !== 'undefined' ? self : globalThis);\n");print(len(O),'letters',os.path.getsize(H+'themes/letters_more.js')//1024,'KB')
