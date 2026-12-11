# gera episodios/ep01/tempos.json — narração de "Shape" (melancólico, ~1 min)
import json
WPS = 3.2
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Maldito o homem que já teve um corpo dos sonhos...', None, 0),
 ('1b', 1, 'Que olhava no espelho e gostava do que via.', None, 0.3),
 ('2a', 2, 'Que treinava até não conseguir levantar mais um peso.', None, 0.4),
 ('2b', 2, 'Que sentia orgulho de cada músculo, de cada veia saltada, de cada gota de suor.', None, 0.2),
 ('3a', 3, 'Mas aí vieram as lesões... os problemas... a falta de tempo... a desmotivação.', None, 0.4),
 ('3b', 3, 'E aquele corpo que levou anos para construir começou a desaparecer.', None, 0.3),
 ('4a', 4, 'Primeiro, os músculos perderam o volume.', None, 0.4),
 ('4b', 4, 'Depois, a força foi embora.', None, 0.2),
 ('4c', 4, 'As roupas começaram a ficar diferentes.', None, 0.2),
 ('4d', 4, 'E aquele espelho que antes era motivo de orgulho começou a trazer lembranças.', None, 0.3),
 ('5a', 5, 'O pior não é simplesmente perder o shape.', None, 0.4),
 ('5b', 5, 'É lembrar de quem você era quando tinha ele.', None, 0.2),
 ('5c', 5, 'É passar por uma academia, ver alguém treinando e sentir saudade de uma versão sua que parece não existir mais.', None, 0.3),
 ('6a', 6, 'E talvez o mais triste seja saber que você daria qualquer coisa para voltar àquela época...', None, 0.5),
 ('6b', 6, 'Nem que fosse só por mais um treino.', None, 0.5),
]
def dur(txt, n):
    reti = txt.count('...'); txt = txt.replace('...', '')
    w = n or len(txt.split())
    return w / WPS + 0.1 * txt.count(',') + 0.2 * txt.count(':') + 0.3 * reti + 0.22 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.6
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.0, 1)   # close final e fade para preto
json.dump(dict(titulo='Shape', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('total', total)
