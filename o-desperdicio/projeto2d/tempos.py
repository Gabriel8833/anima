import json,re
L=[l.split('|',1) for l in open('narracao.txt',encoding='utf-8').read().strip().split('\n')]
out=[];t=3.5;prev=None;pi=0
for cap,par in L:
    cap=int(cap); pi+=1
    sents=re.findall(r'[^.?!…]+(?:\.\.\.|[.?!…])', par)
    if prev is not None: t+= 3.2 if cap!=prev else 1.15
    for si,s in enumerate(sents):
        s=s.strip()
        if si: t+=0.5
        n=len(s.split()); d=n/2.4+0.3+s.count(',')*0.12+(0.8 if s.endswith('...') else 0)+(0.25 if s.endswith('?') else 0)
        out.append(dict(id=f"p{pi:02d}s{si+1}",cena=cap,par=pi,inicio=round(t,2),fim=round(t+d,2),texto=s)); t+=d
    prev=cap
dur=round(t+7,1)
json.dump(dict(titulo="Por que às vezes sentimos que estamos desperdiçando nossa própria vida?",duracao=dur,narracao=out),open('episodios/ep01/tempos.json','w'),ensure_ascii=False,indent=1)
print(len(out),dur)
caps={}
for o in out: caps.setdefault(o['cena'],[o['inicio'],o['fim']]); caps[o['cena']][1]=o['fim']
for k,v in caps.items(): print(k, '%d:%04.1f'%(v[0]//60,v[0]%60), '%d:%04.1f'%(v[1]//60,v[1]%60))
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
