# gera episodios/ep01/tempos.json a partir da narração (feminina, suave, madura, emocional sem exagero)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Ninguém prepara uma mulher para a quantidade de coisas que o mundo vai exigir dela.',0.4,2.6),
 ('1b',1,'Ela precisa ser bonita, mas não pode parecer que se esforça demais.',0.8,2.6),
 ('1c',2,'Precisa ser inteligente, mas não pode incomodar.',0.6,2.4),
 ('2a',2,'Precisa trabalhar, cuidar da casa, dos filhos, da família... e, de alguma forma, ainda encontrar tempo para cuidar de si mesma.',0.6,2.9),
 ('3a',3,'Ela aprende a andar olhando para trás quando volta sozinha à noite.',0.9,2.6),
 ('3b',3,'Aprende a desconfiar de certas pessoas, a esconder o medo e a pensar duas vezes antes de usar determinada roupa.',0.6,2.8),
 ('4a',4,'Às vezes, abandona sonhos para cuidar de quem ama.',0.9,2.4),
 ('4b',4,'Outras vezes, sente culpa por querer uma vida só sua.',0.6,2.4),
 ('5a',5,'Envelhece ouvindo que precisa continuar jovem.',0.9,2.3),
 ('5b',5,'Chora escondida para não preocupar ninguém.',0.6,2.2),
 ('5c',5,'E mesmo quando está cansada, o mundo parece esperar que ela continue dando conta de tudo.',0.7,2.7),
 ('6a',6,'Mas existe uma coisa que precisa ser lembrada:',0.9,2.5),
 ('6b',6,'Uma mulher não nasceu para passar a vida inteira tentando corresponder às expectativas dos outros.',0.6,2.6),
 ('6c',6,'Ela também merece viver, sonhar, descansar e ser cuidada.',0.6,2.2),
]
t = 0.6; out = []
for id_, cena, txt, gap, wps in linhas:
    t += gap
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.15 * tx.count(',') + 0.25 * tx.count(':') + 0.3 * (tx.count('.') + tx.count(';')) + 0.45 * tx.count('…') + 0.25 * tx.count('?')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
FINAL = 5.0   # tela escura com a frase final
dur = round(t + 2.5 + FINAL, 2)
json.dump(dict(titulo='O peso de ser mulher', duracao=dur, final=round(t + 2.5, 2), narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'final', round(t + 2.5, 2), 'palavras', sum(len(o['texto'].split()) for o in out))
