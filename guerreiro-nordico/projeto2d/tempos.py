# gera episodios/ep01/tempos.json — "O guerreiro" (saga nórdica, narrador)
import json
WPS = 2.8
linhas = [
 ('n1', 1, 'Imagine viver em uma época onde morrer em batalha era considerado uma honra...', 0),
 ('n2', 2, 'Onde homens atravessavam oceanos sem saber se algum dia voltariam para casa.', 0.7),
 ('n3', 3, 'Você acordaria com o frio cortando seu rosto, vestiria sua armadura e partiria para uma guerra que talvez nem fosse sua.', 0.6),
 ('n4', 4, 'Alguns lutavam por glória.', 0.6),
 ('n5', 4, 'Outros por vingança.', 0.45),
 ('n6', 4, 'E alguns simplesmente porque não tinham mais nada para perder.', 0.45),
 ('n7', 5, 'Mas imagine sobreviver a todas essas guerras...', 0.9),
 ('n8', 5, 'Ver seus amigos morrerem, sua vila desaparecer e perceber que os anos passaram enquanto você continuou segurando a mesma espada.', 0.5),
 ('n9', 6, 'Até que um dia você se pergunta:', 0.7),
 ('n10', 6, 'Será que tudo isso valeu a pena?', 0.35),
 ('n11', 7, 'Porque, no fim, talvez o maior guerreiro não fosse aquele que derrotou centenas de homens...', 1.0),
 ('n12', 7, 'Mas aquele que conseguiu abandonar a espada e encontrar um motivo para continuar vivendo.', 0.5),
]
def dur(txt):
    reti = txt.count('...'); t2 = txt.replace('...', '')
    w = len(t2.split())
    return w / WPS + 0.14 * t2.count(',') + 0.25 * t2.count(':') + 0.45 * reti + 0.2 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 1.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.2, 1)
json.dump(dict(titulo='O guerreiro', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
