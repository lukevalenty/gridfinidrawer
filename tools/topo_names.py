#!/usr/bin/env python3
# topo_names.py RAW OUT   the larger names on other worlds for land.js, from saved pages of the Gazetteer of Planetary Nomenclature (planetarynames.wr.usgs.gov/SearchResults?Target=...; IAU and USGS, public domain): name, latitude, longitude as written there, size in km
import re,sys,glob,json,os,html
W={}
for f in sorted(glob.glob(os.path.join(sys.argv[1],'gz_*.html'))):
    w=re.search(r'_([A-Za-z]+)\.html',f)[1].lower();R=[]
    for x in re.findall(r'<tr[^>]*>(.*?)</tr>',open(f,errors='replace').read(),re.S):
        c=[html.unescape(re.sub(r'\s+',' ',re.sub('<[^>]+>','',q)).strip()) for q in re.findall(r'<td[^>]*>(.*?)</td>',x,re.S)]
        if len(c)<18 or c[17]!='Approved' or 'atellite' in c[14] or 'lbedo' in c[14]: continue
        try: R.append((c[1],float(c[5]),float(c[6]),float(c[4])))
        except ValueError: pass
    R.sort(key=lambda r:-r[3]);R=R[:1500 if w in('moon','mars') else 600]
    if R: W[w]=';'.join(f'{n.replace(";"," ").replace("|"," ")}|{round(a*10)}|{round(b*10)}|{round(d) or 1}' for n,a,b,d in R); print(w,len(R),'smallest km',R[-1][3],len(W[w])//1024,'KB')
open(sys.argv[2],'w').write('// Official names on other worlds: Gazetteer of Planetary Nomenclature (IAU, USGS). Made by tools/topo_names.py. name|latitude x 10|longitude x 10 as the gazetteer writes it|size in km\n(function (r) { r.TopoNames = '+json.dumps(W,ensure_ascii=False)+"; if (typeof module !== 'undefined') module.exports = r.TopoNames; })(typeof self !== 'undefined' ? self : globalThis);\n")
