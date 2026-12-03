# gera episodios/ep01/tempos.json a partir da narração (ritmo cômico acelerado)
import json
WPS = 3.45
linhas = [
 ('1a',1,'Você está andando tranquilamente, vivendo sua vida, pensando em absolutamente nada...',0),
 ('2a',2,'Até que, do nada,',0.35),
 ('2b',2,'SEU PÉ VIRA UMA DESGRAÇA.',0.1),
 ('3a',3,'Você pisa em falso e seu corpo simplesmente esquece como funciona.',0.35),
 ('3b',3,'Uma perna vai pra um lado, o braço parece uma hélice de helicóptero e você começa a fazer uns movimentos que nem o Neymar faria.',0.2),
 ('4a',4,'E o pior não é nem quase cair...',0.45),
 ('4b',4,'É quando você olha pros lados pra ver se alguém viu essa porra.',0.35),
 ('5a',5,'Aí você continua andando normalmente, fingindo que nada aconteceu.',0.45),
 ('6a',6,'Mas por dentro, seu coração está a 200 por hora, sua alma saiu do corpo e você está questionando todas as suas escolhas.',0.3),
 ('5b',5,'E tem aquele momento em que você dá mais três passos tortos só pra disfarçar.',0.4),
 ('5c',5,'Como se alguém fosse pensar: "Nossa, que caminhada diferente!"',0.3),
 ('5d',5,'IRMÃO, VOCÊ QUASE FOI DE BASE NO MEIO DA CALÇADA!',0.35),
 ('7a',7,'E o mais humilhante é que, cinco minutos depois, você já esqueceu...',0.5),
 ('7b',7,'Até pisar em falso de novo, porque aparentemente o chão tem alguma coisa pessoal contra você.',0.3),
]
t = 0.4; out = []
for id_, cena, txt, gap in linhas:
    t += gap
    w = len(txt.split())
    d = w / WPS + 0.16 * txt.count(',') + 0.4 * txt.count('...') + 0.12 * (txt.count('?') + txt.count('!'))
    if txt.upper() == txt and any(ch.isalpha() for ch in txt): d *= 1.12   # gritos um pouco mais lentos
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 2.0, 2)
json.dump(dict(titulo='O pé virado', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
