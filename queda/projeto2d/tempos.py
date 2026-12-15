# gera episodios/ep01/tempos.json — "Como reagir a uma queda" (animação educativa, narrador)
import json
WPS = 3.0
linhas = [
 ('n1', 1, 'Você já escorregou e, por alguns segundos, sentiu que sua vida inteira passou diante dos seus olhos?', None, 0),
 ('n2', 2, 'Pois é... mas existe uma coisa que você pode fazer para diminuir o risco de se machucar.', None, 0.6),
 ('n3', 3, 'Primeiro: não tente ficar completamente rígido nem esticar os braços para trás desesperadamente tentando recuperar o equilíbrio.', None, 0.5),
 ('n4', 3, 'Se perceber que vai cair, tente dobrar os joelhos, baixar o centro de gravidade e proteger a cabeça.', None, 0.45),
 ('n5', 4, 'Se a queda for inevitável, evite apoiar todo o peso do corpo em uma mão esticada.', None, 0.5),
 ('n6', 4, 'Isso pode causar lesões no punho e no braço.', None, 0.35),
 ('n7', 4, 'Se possível, tente distribuir o impacto pelo corpo, sem atingir a cabeça ou o pescoço.', None, 0.45),
 ('n8', 5, 'E atenção: não tente levantar imediatamente se sentir dor forte, tontura ou suspeitar de alguma fratura.', None, 0.5),
 ('n9', 6, 'Mas aqui vai a verdade: nenhuma técnica garante que você não vai se machucar.', None, 0.6),
 ('n10', 6, 'Então, da próxima vez que o chão tentar te abraçar... pelo menos não facilite tanto pra ele!', None, 0.5),
]
def dur(txt, n):
    reti = txt.count('...'); t2 = txt.replace('...', '')
    w = n or len(t2.split())
    return w / WPS + 0.12 * t2.count(',') + 0.22 * t2.count(':') + 0.4 * reti + 0.2 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 1.2
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.6, 1)
json.dump(dict(titulo='Como reagir a uma queda', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
