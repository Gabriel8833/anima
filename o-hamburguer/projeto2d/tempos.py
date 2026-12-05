# gera episodios/ep01/tempos.json a partir da narração (ritmo natural de narrador de comédia)
import json
WPS = 4.0
linhas = [   # (id, cena, texto, pausa antes)
 ('1a',1,'Sabe quando você tá andando pelo shopping, comendo tranquilamente, até que sua mão resolve simplesmente parar de funcionar?',0),
 ('1b',1,'O cara tava lá, com seu hambúrguer numa mão e refrigerante na outra, andando todo feliz, sem preocupação nenhuma com a vida.',0.5),
 ('2a',2,'Até que, do nada, o hambúrguer escorrega e cai bem no meio do shopping.',0.45),
 ('2b',2,'E claro... cai com o molho virado pra baixo.',0.4),
 ('2c',2,'PUTA QUE PARIU!',0.25),
 ('3a',3,'O cidadão fica parado olhando pro chão, sem acreditar na merda que acabou de acontecer.',0.7),
 ('3b',3,'Aí ele percebe que tem umas quinze pessoas olhando pra ele.',0.4),
 ('3c',3,'Uma criança começa a rir, um casal fica encarando e uma senhora ainda faz aquela cara de julgamento.',0.35),
 ('3d',3,'CARALHO, NÃO BASTA PERDER O LANCHE, AINDA TEM QUE PASSAR VERGONHA DE GRAÇA?',0.35),
 ('4a',4,'O pior é que ele tenta disfarçar, dá uma risadinha e continua andando como se nada tivesse acontecido.',0.5),
 ('4b',4,'Mas por dentro tá pensando: "VAI TOMAR NO CU, EU SÓ QUERIA COMER EM PAZ!"',0.35),
 ('5a',5,'E quando finalmente consegue sair dali, percebe que o refrigerante também caiu e molhou o tênis.',1.1),
 ('5b',5,'PRONTO! FODEU! O DIA JÁ FOI PRO CARALHO!',0.3),
 ('6a',6,'Trinta reais de hambúrguer, dez de refrigerante e zero dignidade.',1.3),
 ('6b',6,'E você? Já passou por uma vergonha dessas, ou ainda não teve esse privilégio?',0.6),
]
t = 0.4; out = []
for id_, cena, txt, gap in linhas:
    t += gap * 0.6
    w = len(txt.split())
    tx = txt.replace('...', '…')
    d = w / WPS + 0.12 * tx.count(',') + 0.2 * (tx.count('.') + tx.count(';')) + 0.35 * tx.count('…') + 0.15 * tx.count(':') + 0.2 * tx.count('?') + 0.15 * tx.count('!')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
dur = round(t + 3.0, 2)   # cartão final com a frase
json.dump(dict(titulo='Zero dignidade', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
