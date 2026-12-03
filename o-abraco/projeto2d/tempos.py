# gera episodios/ep01/tempos.json a partir da narração (ritmo emocional, calmo)
import json
WPS = 2.95
linhas = [
 ('1a',1,'Você já abraçou alguém sem imaginar que aquela seria a última vez?',0),
 ('2a',2,'Naquele dia, ele estava com pressa.',0.9),
 ('2b',2,'Sua mãe pediu apenas mais um abraço antes de sair.',0.3),
 ('3a',3,'Ele sorriu, abraçou ela rapidamente e disse:',0.45),
 ('3b',3,'"Depois a gente se vê, mãe."',0.25),
 ('3c',3,'Ela respondeu com um sorriso.',0.4),
 ('4a',4,'Ele saiu pela porta sem perceber que aquele pequeno momento se tornaria uma das lembranças mais dolorosas da sua vida.',0.5),
 ('5a',5,'Alguns dias depois, recebeu uma ligação.',0.9),
 ('5b',5,'Sua mãe havia partido.',0.9),
 ('6a',6,'E então, entre tantas lembranças, ele começou a pensar naquele último abraço.',1.0),
 ('6b',6,'No quanto poderia ter demorado mais alguns segundos.',0.45),
 ('6c',6,'No quanto poderia ter dito que a amava.',0.3),
 ('6d',6,'No quanto teria dado qualquer coisa para voltar àquele instante.',0.3),
 ('6e',6,'Mas o tempo não volta.',0.7),
 ('7a',7,'E talvez essa seja uma das coisas mais cruéis da vida: às vezes, só descobrimos o valor de um momento quando ele se transforma em lembrança.',0.9),
 ('7b',7,'Então, se você ainda pode abraçar alguém que ama, não tenha tanta pressa.',0.7),
 ('7c',7,'Porque existem abraços que parecem comuns...',0.45),
 ('7d',7,'Até se tornarem os últimos.',0.6),
]
t = 0.6; out = []
for id_, cena, txt, gap in linhas:
    t += gap * 0.8
    w = len(txt.split())
    d = w / WPS + 0.2 * txt.count(',') + 0.3 * txt.count(':') + 0.4 * txt.count('...') + 0.15 * txt.count('?')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 2.6, 2)
json.dump(dict(titulo='O último abraço', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:40])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
