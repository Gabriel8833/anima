# gera episodios/ep01/tempos.json a partir da narração (ritmo emocional)
import json
WPS = 3.1
linhas = [
 ('1a',1,'Ele não nasceu como um deus. Nasceu como um homem…',0),
 ('1b',1,'filho de Zeus com uma mortal, e por isso odiado pela rainha do Olimpo.',0.3),
 ('1c',1,'Seu nome era Héracles.',0.5),
 ('2a',2,'Hera, a esposa de Zeus, lançou sobre ele uma loucura terrível.',0.5),
 ('2b',2,'Sem saber o que fazia, Héracles tirou a vida da própria esposa e dos próprios filhos.',0.35),
 ('2c',2,'Quando a loucura passou, restou apenas a dor.',0.45),
 ('3a',3,'Mas sua história não terminou ali.',0.55),
 ('4a',4,'Para pagar pelo que fez, ele enfrentou doze trabalhos impossíveis.',0.5),
 ('4b',4,'Matou o Leão de Nemeia, de pele invulnerável;',0.35),
 ('4c',4,'a Hidra de Lerna, de muitas cabeças;',0.25),
 ('4d',4,'dominou Cérbero, o cão do submundo;',0.25),
 ('4e',4,'e chegou a segurar o próprio céu nas costas no lugar do titã Atlas.',0.25),
 ('5a',5,'Ele venceu monstros, gigantes e tudo que ficou em seu caminho.',0.45),
 ('6a',6,'Mas existe uma ironia nessa história…',0.55),
 ('6b',6,'Héracles passou a vida tentando se livrar da culpa que carregava.',0.5),
 ('6c',6,'E descobriu que vencer monstros era muito mais fácil do que perdoar a si mesmo.',0.4),
]
t = 0.6; out = []
for id_, cena, txt, gap in linhas:
    t += gap * 0.85
    w = len(txt.split())
    d = w / WPS + 0.18 * txt.count(',') + 0.25 * (txt.count('.') + txt.count('…') + txt.count(';')) + 0.15 * txt.count(':')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 2.8, 2)
json.dump(dict(titulo='Héracles', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
