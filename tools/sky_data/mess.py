import csv,statistics as st,re,json
D='../sky_data/wd/';LY=9.4607e15
num=lambda n:int(re.sub(r'\D','',n))
dist={}
for r in list(csv.reader(open(D+'mdist.csv')))[1:]:
  try: dist.setdefault(num(r[0]),[]).append(float(r[1])/LY)
  except ValueError: pass
o={}
for r in list(csv.reader(open(D+'messier.csv')))[1:]:
  e=o.setdefault(num(r[1]),dict(l=r[2],t=set(),ra=float(r[4]),de=float(r[5])));e['t'].add(r[3])
o[52]=dict(l='Messier 52',t={'open cluster'},ra=351.2,de=61.59);dist[52]=[4600]
P=[]
def rnd(x):
  return float('%.2g'%x) if x>=100 else round(x)
for k in sorted(o):
  e=o[k];t=' '.join(e['t'])
  if k in(40,73):continue
  c='s' if 'supernova' in t else 'p' if 'planetary' in t else 'k' if 'globular' in t else 'g' if 'galaxy' in t.lower() else 'n' if 'H II' in t or 'nebula' in t else 'o'
  P.append([e['l'] if not e['l'].startswith('Messier') else 'Messier %d'%k,c,round(e['ra'],2),round(e['de'],2),int(rnd(st.median(dist[k])))])
print(json.dumps(P))
