# gera episodios/ep01/tempos.json — "Ansiedade" sincronizado com a narração gravada (81,7 s)
# inicio/fim de cada fala medidos no áudio; "ancoras" = [índice da palavra, segundo em que ela começa]
import json
linhas = [
 ('n1', 1, 'Você sabia que nem todo mundo reage à ansiedade da mesma maneira?', 0.57, 4.81, []),
 ('n2', 2, 'Tem aquela pessoa que não consegue dormir.', 5.31, 8.10, []),
 ('n3', 2, 'Deita na cama, fecha os olhos, mas a cabeça começa a lembrar de todas as vergonhas que passou em 2017 e imaginar problemas que nem aconteceram.', 8.54, 18.91, [[3, 9.92], [6, 11.39], [14, 13.5], [21, 16.6]]),
 ('n4', 2, 'Tem aquela que perde completamente a fome.', 19.40, 22.29, [[4, 20.75]]),
 ('n5', 2, 'O estômago parece fechar, porque o estresse pode interferir na digestão e diminuir o apetite.', 22.80, 28.94, [[4, 24.86], [6, 25.25], [11, 27.75], [14, 28.45]]),
 ('n6', 3, 'Mas também existe o contrário: a pessoa que come toda hora.', 29.39, 33.31, [[5, 31.39], [7, 32.2]]),
 ('n7', 3, 'Ela procura comida porque comer pode proporcionar uma sensação temporária de conforto e recompensa.', 33.76, 40.39, [[6, 36.25], [10, 38.55]]),
 ('n8', 4, 'Tem também quem não consegue ficar parado.', 40.93, 43.49, [[6, 43.0]]),
 ('n9', 4, 'Anda de um lado para o outro, mexe nas mãos e sente necessidade de fazer alguma coisa o tempo inteiro.', 43.98, 50.44, [[8, 46.25], [14, 48.25]]),
 ('n10', 5, 'E aquela pessoa que desaparece, evita mensagens, encontros e conversas.', 50.92, 56.22, [[6, 53.3], [9, 55.5]]),
 ('n11', 5, 'Às vezes, é uma tentativa de fugir de situações que provocam medo ou preocupação.', 56.71, 62.41, [[8, 59.5], [13, 61.75]]),
 ('n12', 6, 'E tem quem pense tanto que simplesmente trava, sem conseguir tomar uma decisão.', 62.83, 68.09, [[6, 64.5], [8, 65.52], [11, 67.5]]),
 ('n13', 7, 'O mais interessante é que todas essas pessoas podem estar sentindo ansiedade, mas o corpo e a mente encontram maneiras diferentes de reagir.', 68.55, 77.45, [[7, 70.75], [12, 73.52], [14, 74.0], [20, 76.0]]),
 ('n14', 7, 'E você? Qual dessas pessoas mais parece com você?', 77.88, 81.36, [[2, 78.82]]),
]
out = [dict(id=i, quem='Narrador', cena=c, inicio=a, fim=b, texto=tx, ancoras=an) for i, c, tx, a, b, an in linhas]
total = 83.5
json.dump(dict(titulo='Ansiedade', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
