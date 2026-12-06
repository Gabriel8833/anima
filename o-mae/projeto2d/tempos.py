# gera episodios/ep01/tempos.json a partir da narração (humor ágil no começo, emoção mais lenta no fim)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Mãe é um negócio inexplicável, velho!',0,3.4),
 ('1b',1,'Principalmente quando ela manda você pegar alguma coisa...',0.3,3.7),
 ('1c',1,'Você procura na gaveta, olha em cima do armário, revira a casa inteira e fala: "Mãe, não tem!"',0.3,3.9),
 ('1d',1,'Aí ela aparece, coloca a mão exatamente onde você procurou e encontra em dois segundos.',0.35,3.9),
 ('1e',1,'E ainda solta: "Você é cego, menino?"',0.25,3.4),
 ('2a',2,'Mas o pior é quando sua mãe fala pra você não sair porque está com um pressentimento ruim.',0.5,3.9),
 ('2b',2,'Você vai mesmo assim... e, de alguma forma, acontece exatamente alguma coisa que ela tinha avisado.',0.3,3.8),
 ('3a',3,'E tem aquelas mães que sabem que você está mentindo só de olhar pra sua cara.',0.5,3.9),
 ('4a',4,'Que percebem quando você está triste, mesmo quando você diz que está tudo bem.',0.35,3.6),
 ('5a',5,'Que mandam levar uma blusa porque vai esfriar, mesmo com um sol de 40 graus.',0.35,3.8),
 ('6a',6,'Que perguntam se você já comeu umas cinco vezes, mesmo depois de você dizer que acabou de almoçar.',0.35,3.9),
 ('7a',7,'E sabe o mais incrível?',0.6,3.0),
 ('7b',7,'Muitas mães fazem tudo isso enquanto carregam o mundo nas costas.',0.4,3.2),
 ('7c',7,'Principalmente aquelas que criaram seus filhos sozinhas, que foram mãe e pai, que trabalharam cansadas, esconderam as próprias lágrimas e nunca deixaram faltar amor.',0.35,3.3),
 ('7d',7,'A verdade é que mãe não tem superpoderes...',0.5,3.0),
 ('7e',7,'Mas, se tivesse, a gente provavelmente nem perceberia.',0.3,3.1),
 ('7f',7,'Porque ela sempre fez parecer que era fácil.',0.3,3.0),
 ('8a',8,'Então, se você ainda pode, dê um abraço na sua mãe.',0.6,2.9),
 ('8b',8,'Porque por trás de todas aquelas broncas, existe um amor que não se explica.',0.4,2.9),
]
t = 0.4; out = []
for id_, cena, txt, gap, wps in linhas:
    t += gap
    wps *= 1.1; gap *= 0.85
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.12 * tx.count(',') + 0.2 * (tx.count('.') + tx.count(';')) + 0.35 * tx.count('…') + 0.15 * tx.count(':') + 0.2 * tx.count('?') + 0.15 * tx.count('!')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 3.0, 2)
json.dump(dict(titulo='Mãe', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
