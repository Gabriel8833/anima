# gera episodios/ep01/tempos.json — "Ansiedade: cada um reage de um jeito" (narrador)
import json
WPS = 3.65
linhas = [
 ('n1', 1, 'Você sabia que nem todo mundo reage à ansiedade da mesma maneira?', 0),
 ('n2', 2, 'Tem aquela pessoa que não consegue dormir.', 0.4),
 ('n3', 2, 'Deita na cama, fecha os olhos, mas a cabeça começa a lembrar de todas as vergonhas que passou em 2017 e imaginar problemas que nem aconteceram.', 0.3),
 ('n4', 2, 'Tem aquela que perde completamente a fome.', 0.35),
 ('n5', 2, 'O estômago parece fechar, porque o estresse pode interferir na digestão e diminuir o apetite.', 0.25),
 ('n6', 3, 'Mas também existe o contrário: a pessoa que come toda hora.', 0.35),
 ('n7', 3, 'Ela procura comida porque comer pode proporcionar uma sensação temporária de conforto e recompensa.', 0.25),
 ('n8', 4, 'Tem também quem não consegue ficar parado.', 0.35),
 ('n9', 4, 'Anda de um lado para o outro, mexe nas mãos e sente necessidade de fazer alguma coisa o tempo inteiro.', 0.25),
 ('n10', 5, 'E aquela pessoa que desaparece, evita mensagens, encontros e conversas.', 0.35),
 ('n11', 5, 'Às vezes, é uma tentativa de fugir de situações que provocam medo ou preocupação.', 0.3),
 ('n12', 6, 'E tem quem pense tanto que simplesmente trava, sem conseguir tomar uma decisão.', 0.35),
 ('n13', 7, 'O mais interessante é que todas essas pessoas podem estar sentindo ansiedade, mas o corpo e a mente encontram maneiras diferentes de reagir.', 0.6),
 ('n14', 7, 'E você? Qual dessas pessoas mais parece com você?', 0.4),
]
def dur(txt):
    reti = txt.count('...'); t2 = txt.replace('...', '')
    w = len(t2.split())
    return w / WPS + 0.12 * t2.count(',') + 0.22 * t2.count(':') + 0.4 * reti + 0.18 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.9
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.6, 1)
json.dump(dict(titulo='Ansiedade', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
