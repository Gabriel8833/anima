# gera episodios/ep01/tempos.json — narração de "Cérebro" (científico e misterioso, ~1 min)
import json
WPS = 3.3
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Você acha que está vendo o mundo exatamente como ele é?', None, 0),
 ('1b', 1, 'Então tenho uma notícia: seu cérebro está escondendo coisas de você o tempo inteiro.', None, 0.6),
 ('2a', 2, 'Seus olhos capturam milhares de informações a cada segundo, mas seu cérebro não consegue processar tudo.', None, 0.5),
 ('2b', 2, 'Por isso, ele seleciona o que considera importante e simplesmente ignora o resto.', None, 0.3),
 ('3a', 3, 'Sabe aquele ponto cego que existe na sua visão?', None, 0.5),
 ('3b', 3, 'Você não percebe porque seu cérebro preenche automaticamente o espaço que está faltando.', None, 0.3),
 ('3c', 3, 'E não para por aí.', None, 0.4),
 ('4a', 4, 'Quando você olha para uma cena, seu cérebro também usa memórias e experiências para interpretar o que está vendo.', None, 0.5),
 ('4b', 4, 'É por isso que ilusões de ótica conseguem enganar até pessoas com visão perfeita.', None, 0.3),
 ('5a', 5, 'Basicamente, você não enxerga o mundo exatamente como ele é.', None, 0.5),
 ('5b', 5, 'Você enxerga uma versão dele construída pelo seu próprio cérebro.', None, 0.3),
 ('6a', 6, 'E a parte mais assustadora?', None, 0.6),
 ('6b', 6, 'Você provavelmente nunca vai perceber tudo aquilo que ele está escondendo.', None, 0.4),
]
def dur(txt, n):
    w = n or len(txt.split())
    return w / WPS + 0.1 * txt.count(',') + 0.2 * txt.count(':') + 0.25 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.6
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 4.2, 1)   # escurece, o cérebro pulsa e a frase final fica na tela
json.dump(dict(titulo='Cérebro', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('total', total)
