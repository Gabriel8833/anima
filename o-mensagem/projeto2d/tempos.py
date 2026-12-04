# gera episodios/ep01/tempos.json a partir da narração (ritmo emocional)
import json
WPS = 3.1
linhas = [
 ('1a',1,'Lucas tinha apenas 19 anos quando passou seu primeiro Natal servindo no Exército, longe da família.',0),
 ('2a',2,'Naquela noite, recebeu uma mensagem de um número desconhecido:',0.5),
 ('2b',2,'"Feliz Natal, meu filho. Olhe para o céu. Estou com saudades."',0.35),
 ('2c',2,'Lucas reconheceu aquelas palavras. Era o jeito de seu pai escrever.',0.45),
 ('2d',2,'Mas havia algo estranho: fazia semanas que ele não conseguia falar com ele.',0.4),
 ('3a',3,'Dias depois, recebeu outra mensagem:',0.5),
 ('3b',3,'"Quando voltar, vamos consertar aquela bicicleta, como prometi."',0.3),
 ('3c',3,'Lucas sorriu, sem imaginar o que estava acontecendo.',0.4),
 ('4a',4,'Até que sua mãe ligou, chorando, e pediu que ele voltasse para casa.',0.5),
 ('5a',5,'Quando chegou, encontrou uma fotografia do pai ao lado de uma vela.',0.5),
 ('5b',5,'Foi então que descobriu: seu pai havia falecido antes do Natal.',0.55),
 ('5c',5,'As mensagens tinham sido programadas para chegar depois de sua partida.',0.45),
 ('6a',6,'E junto delas, havia uma carta:',0.5),
 ('6b',6,'"Meu filho, não se culpe por estar longe. Eu só queria que você continuasse vivendo seus sonhos."',0.35),
 ('6c',6,'Lucas abraçou a carta e chorou.',0.5),
 ('7a',7,'Naquele Natal, ele entendeu que algumas despedidas acontecem antes mesmo de sabermos que são as últimas.',0.6),
]
t = 0.6; out = []
for id_, cena, txt, gap in linhas:
    t += gap * 0.85
    w = len(txt.split())
    d = w / WPS + 0.18 * txt.count(',') + 0.25 * txt.count('.') + 0.15 * txt.count(':')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 2.8, 2)
json.dump(dict(titulo='A última mensagem', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
