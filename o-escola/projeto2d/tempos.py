# gera episodios/ep01/tempos.json — narração de "Escola" (nostálgico, ~1 min)
import json
WPS = 2.6   # narrador calmo, nostálgico
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Talvez um dia você sinta saudade de coisas que hoje parecem completamente normais.', None, 0),
 ('2a', 2, 'Do barulho da escola, das conversas sem sentido, das risadas no meio da aula e daquele amigo que conseguia fazer você rir até nos piores dias.', None, 0.6),
 ('3a', 3, 'Dos intervalos que pareciam durar uma eternidade.', None, 0.6),
 ('4a', 4, 'De ficar olhando pela janela enquanto o professor explicava alguma coisa.', None, 1.4),
 ('5a', 5, 'De voltar pra casa sem nenhuma preocupação realmente grande.', None, 0.6),
 ('5b', 5, 'A gente vivia reclamando que queria crescer logo...', None, 0.7),
 ('6a', 6, 'Sem perceber que estava deixando para trás uma das fases mais bonitas da vida.', None, 0.4),
 ('6b', 6, 'E o mais estranho é que, naquele momento, ninguém sabia que aquilo se tornaria uma lembrança.', None, 0.8),
 ('7a', 7, 'Talvez seja isso que torna certas fases tão especiais.', None, 0.8),
 ('7b', 7, 'A gente só percebe que era feliz quando vira saudade.', None, 0.7),
]
def dur(txt, n):
    w = n or len(txt.split())
    return w / WPS + 0.12 * txt.count(',') + 0.3 * (txt.count('.') + txt.count('!') + txt.count('?')) - (0.4 if '...' in txt else 0)
out = []; t = 1.0
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.5, 1)   # o céu alaranjado segura no fim
json.dump(dict(titulo='Escola', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('total', total)
