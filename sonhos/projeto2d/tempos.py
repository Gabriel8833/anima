# gera episodios/ep01/tempos.json — "E se os seus sonhos fossem lembranças" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.8
linhas = [
 ('n1', 1, 'E se os seus sonhos não fossem apenas sonhos... mas lembranças de outra versão sua?', 0),
 ('n2', 1, 'Pensa comigo.', 0.45),
 ('n3', 2, 'Talvez você já tenha sonhado com um lugar onde nunca esteve, conversado com alguém que nunca conheceu ou vivido uma situação tão real que, ao acordar, sentiu saudade.', 0.4),
 ('n4', 3, 'Agora imagine que, em outra realidade, existe uma versão sua vivendo exatamente aquilo.', 0.5),
 ('n5', 3, 'Enquanto você está dormindo, ela está vivendo a vida dela... e, de alguma forma, essas lembranças chegam até você.', 0.35),
 ('n6', 4, 'Mas existe uma coisa ainda mais estranha...', 0.5),
 ('n7', 4, 'E se aquela sensação de já ter vivido um momento, aquele famoso déjà-vu, fosse uma lembrança que escapou de um sonho?', 0.35),
 ('n8', 5, 'Agora vem a parte assustadora...', 0.55),
 ('n9', 5, 'Talvez você não esteja esquecendo seus sonhos quando acorda.', 0.35),
 ('n10', 5, 'Talvez esteja esquecendo a outra vida que acabou de viver.', 0.4),
 ('n11', 6, 'E se hoje, quando você dormir, sonhar com este mesmo vídeo...', 0.55),
 ('n12', 6, 'Como vai saber que realmente acordou?', 0.45),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.4, 1)
json.dump(dict(titulo='Sonhos', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
