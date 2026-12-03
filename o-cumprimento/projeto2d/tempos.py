# gera episodios/ep01/tempos.json a partir da narração (ritmo de fala natural, cômico)
import json, re
WPS = 3.75
linhas = [
 ('1a',1,'Sabe quando você encontra uma pessoa conhecida na rua, mas nenhum dos dois quer cumprimentar?',0),
 ('2a',1,'Você vê o desgraçado de longe...',0.45),
 ('2b',1,'ele te vê também.',0.15),
 ('2c',2,'Aí começa aquela atuação de filho da puta.',0.45),
 ('2d',2,'Você olha pro celular, finge que recebeu uma mensagem urgente, olha pro céu, pro chão, pra qualquer porra... menos pra cara da pessoa.',0.3),
 ('2e',2,'E o pior é que ela tá fazendo exatamente a mesma coisa!',0.3),
 ('2f',2,'Vocês passam um pelo outro como dois agentes secretos numa missão confidencial.',0.3),
 ('3a',3,'Só que Deus não deixa ninguém em paz.',0.45),
 ('3b',3,'Cinco minutos depois, você entra no mercado...',0.3),
 ('3c',3,'E QUEM TÁ LÁ?',0.55),
 ('3d',3,'O MESMO FILHO DA PUTA!',0.3),
 ('4a',4,'Agora não tem escapatória.',0.6),
 ('4b',4,'Vocês se olham, dão aquele sorriso completamente falso e soltam:',0.3),
 ('4c',4,'"Ôôô, quanto tempo!"',0.3),
 ('4d',4,'IRMÃO, EU TE VI HÁ CINCO MINUTOS!',0.35),
 ('4e',4,'E pra piorar, vocês ainda precisam fingir que estão felizes em se encontrar.',0.35),
 ('5a',5,'No final, você sai do mercado pensando:',0.45),
 ('5b',5,'CARALHO... ERA MAIS FÁCIL TER DADO OI NA PRIMEIRA VEZ.',0.6),
]
t = 0.4; out = []
for id_, cena, txt, gap in linhas:
    t += gap
    w = len(txt.split())
    d = w / WPS + 0.18 * txt.count(',') + 0.4 * txt.count('...') + 0.15 * (txt.count('?') + txt.count('!'))
    if txt.upper() == txt and any(ch.isalpha() for ch in txt): d *= 1.12   # gritos um pouco mais lentos
    if id_ == '4c': d += 0.5   # "Ôôô" arrastado
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 2.3, 2)
json.dump(dict(titulo='O cumprimento', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:40])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
