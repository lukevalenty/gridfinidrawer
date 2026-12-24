# 8. How many hooks click at the same moment when a part is pushed on, for every number of neighbours already there, and the push that takes.
#    check_push.py [SET ...]     3 to 6 N a hook (calculated, never measured). A hook counts if it has to bend for this push.
from check_common import *
from check_orders import load,K
LO,HI,MAX=3,6,60
def pair(a):               # part p pushed onto b: at which distance each hook of either has to bend most
    s,e,p,b=a; Ra,Ha=load(s,p,e); Rb,Hb=load(s,b,e); d=np.array(DIR[p],float); o=[]
    for H,O,own in((Ha,Rb,1),(Hb,Ra,0)):
        l,u=bb(O)
        for h in H:
            x,y=bb(h[0]); 
            if np.any(x>u+12) or np.any(y<l-12): continue
            need=[]
            for z in np.arange(.4,9,.4):
                q=O if own else mv(O,d*z); f=lambda m:vol(mv(m,d*z) if own else m,q)
                need.append(next((k for k,m in zip(K,h) if f(m)<2e-3),9))
            if max(need)>0: o.append((float(.4+.4*int(np.argmax(np.array(need)>=max(need)))),float(max(need))))
    return o
if __name__=='__main__':
    O=Out('check_push'); J=[]; mir=lambda p:p.replace('left','@').replace('right','left').replace('@','right')
    G=[(s,g,e) for s in sets(sys.argv[1:]) for g,ee in part_groups(s) for e in ee]
    for s,g,e in G: J+=[(s,e,a,b) for a,b in itertools.permutations(g,2) if not a.endswith('right') and not b.endswith('right')]
    R=dict(zip([j for j in J],work('check_push','pair',J)))
    for s,g,e in G:
        tag=s+(f' drawer {e}' if e else ''); f=lambda a,b:R.get((s,e,a,b)) if (s,e,a,b) in R else R.get((s,e,mir(a),mir(b)),[]); T=[]
        for p in g:
            if p.endswith('right'): continue
            n={b:len(f(p,b)) for b in g if b!=p and f(p,b)}
            if not n: continue
            tot=sum(n.values())
            T.append((tot*HI<=MAX,f"{tag}: {short(p)} pushed on last, onto "+' + '.join(f'{short(b)} {v}' for b,v in n.items())+f": {tot} hooks bend together: {tot*LO} to {tot*HI} N at once;"+('' if tot*HI<=MAX else f' over {MAX} N, rock it on one edge after the other: '+', '.join(f'{short(b)} {v*LO} to {v*HI} N' for b,v in n.items())+';')))
        for x in T: O(*x)
        ok=[o for o in itertools.permutations(g) if g==CAB or (o[0]=='drawer_floor' and o.index('drawer_face')>max(o.index('drawer_side_left'),o.index('drawer_side_right')))]      # (check_orders: these work)
        peak=lambda o:max(sum(len(f(o[i],b)) for b in o[:i]) for i in range(1,5)); P=sorted((peak(o),o) for o in ok); m=[o for v,o in P if v==P[0][0]]
        O(P[0][0]*HI<=MAX,f"{tag}: {'cabinet' if g==CAB else 'drawer'}: easiest order, {' > '.join(map(short,m[0]))} ({len(m)} orders as easy): at most {P[0][0]} hooks at once, {P[0][0]*LO} to {P[0][0]*HI} N; hardest order {P[-1][0]} hooks, {P[-1][0]*LO} to {P[-1][0]*HI} N;")
    sys.exit(O.end()>0)
