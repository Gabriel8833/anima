# gera episodios/ep01/tempos.json a partir da narração (ritmo emocional, calmo)
import json
WPS = 3.0
linhas = [
 ('1a',1,'Existe um medo que muita gente tem, mas quase ninguém admite...',0),
 ('1b',1,'O medo de chegar aos 25 anos e perceber que não conquistou absolutamente nada.',0.5),
 ('1c',1,'Você tem 18, 19, 20 anos... e parece que o tempo está correndo mais rápido do que deveria.',0.55),
 ('2a',2,'Você olha para outras pessoas comprando carros, conquistando empregos, viajando, construindo famílias...',0.5),
 ('2b',2,'E começa a se perguntar: "O que eu estou fazendo da minha vida?"',0.4),
 ('3a',3,'Você tenta estudar, trabalhar, juntar dinheiro, encontrar seu caminho... mas parece que nunca é suficiente.',0.55),
 ('4a',4,'E o pior é quando você deita na cama à noite e começa a pensar que está ficando para trás.',0.55),
 ('5a',5,'Mas existe algo que quase ninguém te conta...',0.7),
 ('5b',5,'Talvez você não esteja atrasado.',0.6),
 ('5c',5,'Talvez esteja tentando viver uma vida inteira antes mesmo de terminar de descobrir quem você é.',0.45),
 ('6a',6,'E um dia você vai perceber que não precisava ter vencido tudo aos 25 anos.',0.6),
 ('6b',6,'Só precisava não ter desistido de si mesmo antes de chegar lá.',0.5),
]
t = 0.6; out = []
for id_, cena, txt, gap in linhas:
    t += gap * 0.85
    w = len(txt.split())
    d = w / WPS + 0.2 * txt.count(',') + 0.45 * txt.count('...') + 0.15 * txt.count('?')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 2.6, 2)
json.dump(dict(titulo='25 anos', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
