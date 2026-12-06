# gera episodios/ep01/tempos.json a partir da narração (íntima, terna, com respiros entre as frases)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Ela tinha um jeito estranho de deixar qualquer lugar mais bonito.',0.4,2.5),
 ('1b',1,'Não precisava fazer nada especial.',0.8,2.3),
 ('1c',1,'Às vezes, só o jeito que ela sorria já era suficiente para mudar meu dia.',0.5,2.7),
 ('2a',2,'Eu gostava de observar seus pequenos detalhes: o jeito que mexia no cabelo, como ria das próprias piadas e como conseguia chamar minha atenção mesmo sem dizer uma palavra.',0.8,2.9),
 ('3a',3,'Ela não era perfeita.',0.8,2.0),
 ('3b',3,'Mas, de alguma forma, tudo nela parecia combinar comigo.',0.5,2.5),
 ('4a',4,'E eu poderia passar horas ao lado dela, falando sobre absolutamente nada.',0.9,2.5),
 ('5a',5,'Engraçado como algumas pessoas conseguem fazer você se sentir exatamente onde deveria estar.',0.9,2.5),
 ('6a',6,'E se alguém me perguntasse o que eu procurava em uma pessoa...',0.9,2.5),
 ('6b',6,'Provavelmente, eu descreveria ela.',0.6,1.9),
]
K_WPS, K_GAP = 1.0, 1.0
t = 0.6; out = []
for id_, cena, txt, gap, wps in linhas:
    wps *= K_WPS; gap *= K_GAP
    t += gap
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.15 * tx.count(',') + 0.2 * tx.count(':') + 0.3 * (tx.count('.') + tx.count(';')) + 0.45 * tx.count('…') + 0.2 * tx.count('?')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 3.5, 2)
json.dump(dict(titulo='Ela', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
