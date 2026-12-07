# gera episodios/ep01/tempos.json a partir da narração (masculina, jovem, comédia, ritmo de piada)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Você já sentiu a dor de tentar participar de uma conversa e alguém simplesmente soltar um: "ENTROSA NÃO"?',0.28,3.68),
 ('1b',1,'CARALHO, irmão... parece que arrancaram um pedaço da sua alma.',0.35,3.33),
 ('2a',2,'Você chega todo animado, escutando a conversa, vê uma oportunidade de fazer uma piada e manda sua contribuição...',0.49,3.79),
 ('2b',2,'Aí vem aquele desgraçado:',0.28,2.99),
 ('2c',2,'"Entrosa não."',0.5,1.6),
 ('2d',2,'Pronto. Acabou.',1.0,1.6),
 ('3a',3,'Seu sorriso desaparece. Sua autoestima pede demissão. Até sua vontade de existir vai embora.',0.56,3.33),
 ('4a',4,'Você tenta disfarçar, dá uma risadinha e fala: "Nossa, beleza, caralho..."',0.49,3.45),
 ('5a',5,'Mas por dentro você já está imaginando sua própria despedida.',0.49,3.45),
 ('5b',5,'E o pior é quando todo mundo ri.',0.49,3.45),
 ('5c',5,'PORRA! Agora virou um evento público de humilhação?!',0.21,3.45),
 ('6a',6,'Você fica quietinho, mexendo no celular, fingindo que recebeu uma mensagem muito importante.',0.56,3.68),
 ('7a',7,'E quando alguém pergunta por que você ficou calado, você responde:',0.42,3.79),
 ('7b',7,'"Nada não, só tô de boa."',0.28,2.99),
 ('7c',7,'DE BOA É O CARALHO!',0.35,3.45),
 ('7d',7,'Você só queria participar da conversa, seu filho da puta. Não precisava emitir uma ordem de despejo social!',0.21,3.91),
 ('8a',8,'Mas tudo bem... Na próxima vez eu não me entroso mesmo.',0.63,3.22),
 ('8b',8,'Vou ficar tão quieto que vocês vão achar que eu sou um móvel da sala.',0.42,3.56),
]
t = 0.5; out = []
for id_, cena, txt, gap, wps in linhas:
    t += gap
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.12 * tx.count(',') + 0.2 * tx.count(':') + 0.25 * (tx.count('.') + tx.count(';')) + 0.4 * tx.count('…') + 0.2 * tx.count('?') + 0.15 * tx.count('!')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
FIM = 3.0   # a câmera termina de se afastar, sem texto
dur = round(t + FIM, 2)
json.dump(dict(titulo='Entrosa não', duracao=dur, final=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
