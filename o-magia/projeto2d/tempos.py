import json,re
L=[l.split('|',1) for l in open('narracao.txt',encoding='utf-8').read().strip().split('\n')]
ALVO_FIM=592.5; INI=3.0
def gera(wps):
    out=[];t=INI;prev=None;pi=0
    for cap,par in L:
        cap=int(cap); pi+=1
        sents=re.findall(r'[^.?!…]+(?:\.\.\.|[.?!…])', par)
        if prev is not None: t+= 1.8 if cap!=prev else 0.75
        for si,s in enumerate(sents):
            s=s.strip()
            if si: t+=0.38
            n=len(s.split()); d=n/wps+0.12+s.count(',')*0.06+s.count(':')*0.15
            out.append(dict(id=f"p{pi:02d}s{si+1}",cena=cap,par=pi,inicio=round(t,2),fim=round(t+d,2),texto=s)); t+=d
        prev=cap
    return out,t
lo,hi=1.5,3.5
for _ in range(40):
    m=(lo+hi)/2; out,t=gera(m)
    if t>ALVO_FIM: lo=m
    else: hi=m
out,t=gera(hi)
json.dump(dict(titulo="O garoto que nasceu com a magia proibida",duracao=597.0,narracao=out),open('episodios/ep01/tempos.json','w'),ensure_ascii=False,indent=1)
words=sum(len(o['texto'].split()) for o in out)
print('wps',round(hi,3),'ppm',round(hi*60,1),'fim',round(t,2),'palavras',words,'falas',len(out))
caps={}
for o in out: caps.setdefault(o['cena'],[o['inicio'],o['fim']]); caps[o['cena']][1]=o['fim']
for k,v in caps.items(): print(k,'%d:%04.1f'%(v[0]//60,v[0]%60),'%d:%04.1f'%(v[1]//60,v[1]%60))
