# gera episodios/ep01/tempos.json — "O cachorro" (comédia adulta, 60 s, sem narrador)
# Tempos marcados à mão para deixar as pausas de comédia no lugar certo.
import json
falas = [
 ('d1', 'Diego', 2.75, 4.35, 'Ah, puta que pariu...'),
 ('d2', 'Diego', 6.05, 9.55, 'Não é possível que um cachorro cagou exatamente onde eu vou passar.'),
 ('d3', 'Homem', 11.2, 11.95, 'É sua?'),
 ('d4', 'Diego', 13.0, 16.05, 'Não, irmão. Eu trouxe de casa pra decorar a rua.'),
 ('d5', 'Homem', 17.35, 18.15, 'Ah, tá.'),
 ('d6', 'Diego', 23.95, 26.2, 'Tá olhando o quê, desgraça? Foi você?'),
 ('d7', 'Diego', 27.6, 30.4, 'NÃO GRITA COMIGO, NÃO! EU QUE TÔ NO PREJUÍZO!'),
 ('d8', 'Mulher', 33.4, 36.25, 'Nossa, que falta de educação! É só um animal.'),
 ('d9', 'Diego', 37.05, 39.4, 'ENTÃO LEVA ELE PRA SUA CASA, CARALHO!'),
 ('d10', 'Diego', 44.6, 46.85, 'Pronto. Acabou. Vou pra casa.'),
 ('d11', 'Diego', 53.5, 56.0, 'Você tá fazendo isso de propósito, né?'),
]
TOTAL = 60.0
out = [dict(id=i, quem=q, cena=0, inicio=a, fim=b, texto=tx) for i, q, a, b, tx in falas]
json.dump(dict(titulo='O cachorro', duracao=TOTAL, final=TOTAL, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['quem'], l['inicio'], l['fim'], round(len(l['texto'].split()) / (l['fim'] - l['inicio']), 2), 'pal/s')
