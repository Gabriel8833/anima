# gera episodios/ep01/tempos.json — narração de "Boxe" (curiosidade esportiva, ~1 min)
import json
WPS = 3.4
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'E se você começasse a praticar boxe hoje? O que aconteceria com seu corpo?', None, 0),
 ('2a', 1, 'Nas primeiras aulas, você provavelmente descobriria que dar socos é muito mais difícil do que parece.', None, 0.4),
 ('2b', 2, 'Seus braços ficariam cansados, suas pernas queimariam e manter a guarda levantada seria um verdadeiro sofrimento.', None, 0.25),
 ('3a', 3, 'Mas, com o passar das semanas, seu corpo começaria a se adaptar.', None, 0.4),
 ('3b', 3, 'Sua resistência cardiovascular melhoraria, seus reflexos ficariam mais rápidos, sua coordenação motora evoluiria e você desenvolveria mais força e agilidade.', None, 0.25),
 ('4a', 4, 'E não é só o corpo que muda. O boxe também pode ajudar a aliviar o estresse, melhorar a concentração e desenvolver disciplina e confiança.', None, 0.4),
 ('5a', 5, 'Mas existe um lado perigoso.', None, 0.5),
 ('5b', 5, 'Treinar sem orientação, exagerar na intensidade ou receber golpes repetidos na cabeça pode causar lesões, concussões e problemas neurológicos.', None, 0.3),
 ('5c', 5, 'Além disso, punhos, ombros e joelhos também podem sofrer com movimentos e impactos mal executados.', None, 0.25),
 ('6a', 6, 'No final, o boxe pode transformar seu condicionamento físico e sua mentalidade.', None, 0.45),
 ('6b', 6, 'Mas lembre-se: o objetivo é aprender a lutar, não destruir seu próprio corpo.', None, 0.3),
]
def dur(txt, n):
    reti = txt.count('...'); txt = txt.replace('...', '')
    w = n or len(txt.split())
    return w / WPS + 0.1 * txt.count(',') + 0.2 * txt.count(':') + 0.3 * reti + 0.22 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.6
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.2, 1)   # frase final na tela
json.dump(dict(titulo='Boxe', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('total', total)
