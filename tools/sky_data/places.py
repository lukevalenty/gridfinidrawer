# Cities over 100,000 people (Natural Earth, public domain) with their time zone: the nearest place of the public domain tz database in the same country, states and provinces by hand where a country has several
import json,re,math,sys
Z=[]
for l in open('/usr/share/zoneinfo/zone.tab'):
  if l[0]=='#' or 'Busingen' in l: continue
  c=l.rstrip('\n').split('\t');m=re.match(r'([+-])(\d{2,3})(\d\d)(\d\d)?([+-])(\d{3})(\d\d)(\d\d)?$',c[1])
  la=(int(m[2])+int(m[3])/60)*(1 if m[1]=='+' else -1);lo=(int(m[6])+int(m[7])/60)*(1 if m[5]=='+' else -1);Z.append((c[0],la,lo,c[2]))
E,C,M,P='America/New_York','America/Chicago','America/Denver','America/Los_Angeles'
US={**{s:C for s in 'Alabama Arkansas Illinois Iowa Kansas Louisiana Minnesota Mississippi Missouri Nebraska Oklahoma Texas Wisconsin Tennessee'.split()},'North Dakota':C,'South Dakota':C,**{s:M for s in 'Colorado Montana Utah Wyoming Idaho'.split()},'New Mexico':M,'Arizona':'America/Phoenix',**{s:P for s in 'California Nevada Oregon Washington'.split()},'Alaska':'America/Anchorage','Hawaii':'Pacific/Honolulu','Michigan':'America/Detroit','Indiana':'America/Indiana/Indianapolis'}
CA={'Ontario':'America/Toronto','Québec':'America/Toronto','Alberta':'America/Edmonton','British Columbia':'America/Vancouver','Manitoba':'America/Winnipeg','Saskatchewan':'America/Regina','Nova Scotia':'America/Halifax','New Brunswick':'America/Moncton'}
AU={'New South Wales':'Australia/Sydney','Victoria':'Australia/Melbourne','Queensland':'Australia/Brisbane','South Australia':'Australia/Adelaide','Western Australia':'Australia/Perth','Tasmania':'Australia/Hobart','Northern Territory':'Australia/Darwin','Australian Capital Territory':'Australia/Sydney'}
CITY={'El Paso':M,'Knoxville':E,'Chattanooga':E,'Pensacola':C,'Louisville':'America/Kentucky/Louisville','Spokane':P}
tz=[];T={};rows=[];seen=set()
for f in json.load(open(sys.argv[1]))['features']:
  p=f['properties']
  if p['pop_max']<1e5: continue
  cc=p['iso_a2'];n=p['name'];a=p['adm1name'] or '';la,lo=p['latitude'],p['longitude']
  z=None
  if cc=='US': z=CITY.get(n) or US.get(a,E)
  elif cc=='CA': z=CA.get(a)
  elif cc=='AU': z=AU.get(a)
  elif cc=='CN': z='Asia/Urumqi' if 0 else 'Asia/Shanghai'
  if not z:
    L=[q for q in Z if q[0]==cc] or Z
    z=min(L,key=lambda q:(q[1]-la)**2+((q[2]-lo+540)%360-180)**2*math.cos(math.radians(la))**2)[3]
  if z not in T: T[z]=len(tz);tz.append(z)
  k=(n,cc,a)
  if k in seen: continue
  seen.add(k);rows.append((-p['pop_max'],n.replace('|',' ').replace(';',' '),a if cc in('US','CA','AU') else p['adm0name'],round(la*10),round(lo*10),T[z]))
rows.sort();ctry=sorted({r[2] for r in rows});ci={c:i for i,c in enumerate(ctry)}
o='// %d cities with their time zones, the largest first: name|country or state|latitude x 10|longitude x 10|time zone. From Natural Earth (public domain) and the tz database (public domain). Made by tools/sky_data/places.py. Only the chooser loads it.\n(function (r) { r.SkyPlaces = { tz: %s, land: %s, list: %s }; })(typeof self !== \'undefined\' ? self : globalThis);\n'%(len(rows),json.dumps(tz),json.dumps(ctry,ensure_ascii=False),json.dumps(';'.join('|'.join(map(str,(r[1],ci[r[2]],r[3],r[4],r[5]))) for r in rows),ensure_ascii=False))
open(sys.argv[2],'w').write(o);print(len(rows),len(o),len(tz))
