# gera episodios/ep01/tempos.json a partir da narração (calma, contemplativa, com respiros entre as frases)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Existe uma sensação que só aparece no domingo à noite...',0.4,2.5),
 ('2a',2,'Não sei explicar direito, mas parece que o mundo fica diferente.',0.7,2.7),
 ('3a',3,'A rua fica mais silenciosa, as casas começam a acender as luzes, o céu escurece e aquela sensação estranha aparece.',0.7,2.9),
 ('3b',3,'Você está tranquilo, talvez deitado na cama, olhando para o teto, ouvindo uma música...',0.7,2.8),
 ('3c',3,'mas, ao mesmo tempo, sente um vazio que não sabe de onde vem.',0.3,2.7),
 ('3d',3,'É como se o domingo estivesse se despedindo de você.',0.6,2.5),
 ('4a',4,'Você lembra de coisas antigas, de pessoas que não vê mais, de momentos que gostaria de reviver.',0.8,2.7),
 ('5a',5,'E o mais estranho é que nem sempre isso é ruim.',0.7,2.7),
 ('5b',5,'Existe uma beleza nessa tristeza. Uma paz nesse silêncio.',0.5,2.3),
 ('6a',6,'Talvez seja porque o domingo à noite faz a gente perceber que o tempo está passando.',0.8,2.7),
 ('7a',7,'Amanhã começa tudo de novo. Os compromissos, as responsabilidades, a correria...',0.7,2.7),
 ('8a',8,'Mas, por enquanto, é só você, seus pensamentos e essa noite.',0.8,2.5),
 ('8b',8,'E talvez seja por isso que o domingo à noite seja tão especial.',0.6,2.6),
 ('8c',8,'Porque, por algumas horas, até a solidão parece confortável.',0.7,2.3),
]
K_WPS, K_GAP = 1.17, 0.75
t = 0.6; out = []
for id_, cena, txt, gap, wps in linhas:
    wps *= K_WPS; gap *= K_GAP
    t += gap
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.15 * tx.count(',') + 0.3 * (tx.count('.') + tx.count(';')) + 0.45 * tx.count('…') + 0.2 * tx.count('?')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 4.0, 2)
json.dump(dict(titulo='Domingo à noite', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
