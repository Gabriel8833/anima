# gera episodios/ep01/tempos.json a partir da narração (humor ágil no começo, emoção mais lenta no fim)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Na casa da vó, você nunca está com fome... porque ela simplesmente não aceita isso!',0,3.6),
 ('1b',1,'Você acabou de almoçar, está quase passando mal de tanto comer, mas ela aparece na cozinha:',0.3,3.9),
 ('1c',1,'"Meu filho, quer comer alguma coisa?"',0.2,3.3),
 ('2a',2,'Você fala que não, que já está cheio.',0.4,3.7),
 ('2b',2,'Ela olha pra sua cara e pergunta:',0.2,3.7),
 ('2c',2,'"Mas você comeu pouco hoje, né?"',0.2,3.2),
 ('2d',2,'Aí começa o interrogatório!',0.3,3.2),
 ('3a',3,'Ela abre a geladeira, tira um pote que ninguém sabe há quantos dias está lá e fala: "Olha, fiz especialmente pra você!"',0.4,3.9),
 ('3b',3,'E se você diz que não quer, ela fica ofendida!',0.4,3.7),
 ('4a',4,'Tem também aquele clássico: você vai embora e ela aparece com três sacolas de comida, um pote de feijão, bolo, frutas e alguma coisa que você nem sabe o que é.',0.4,4.0),
 ('4b',4,'E não adianta falar que não precisa!',0.2,3.6),
 ('5a',5,'Na casa da vó, você sempre vai ser uma criança que precisa comer mais.',0.5,3.4),
 ('5b',5,'Mas sabe o que é mais bonito?',0.5,2.9),
 ('6a',6,'Um dia você cresce, começa a ter sua própria rotina e percebe que aquelas comidas, aquelas perguntas e até aquela insistência eram o jeito dela de demonstrar amor.',0.5,3.2),
 ('6b',6,'Porque, para sua vó, não importa quantos anos você tenha...',0.4,2.9),
 ('7a',7,'Você sempre vai ser o netinho dela.',0.4,2.7),
 ('7b',7,'Então aproveita enquanto ainda pode sentar naquela mesa.',0.6,2.7),
]
t = 0.4; out = []
for id_, cena, txt, gap, wps in linhas:
    wps *= 1.15; gap *= 0.8
    t += gap
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.12 * tx.count(',') + 0.2 * (tx.count('.') + tx.count(';')) + 0.35 * tx.count('…') + 0.15 * tx.count(':') + 0.2 * tx.count('?') + 0.15 * tx.count('!')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 3.2, 2)
json.dump(dict(titulo='Vó', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
