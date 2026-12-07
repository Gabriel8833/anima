# gera episodios/ep01/tempos.json a partir da narração (grave, natural, emocional, sem drama exagerado)
import json
linhas = [   # (id, cena, texto, pausa antes, palavras/s)
 ('1a',1,'Ninguém prepara um homem para o dia em que ele precisa abandonar os próprios sonhos para realizar os sonhos dos filhos.',0.4,2.7),
 ('2a',2,'Chega uma hora em que aquele videogame que ele queria comprar vira material escolar.',0.9,2.8),
 ('2b',2,'Aquela viagem que ele planejava vira o aluguel do mês.',0.6,2.7),
 ('2c',2,'Aquele emprego que ele odiava vira a única maneira de colocar comida dentro de casa.',0.6,2.8),
 ('3a',3,'Ele aprende a fazer contas antes de dormir, a esconder preocupações para não assustar quem ama e a sorrir mesmo quando sua cabeça está um caos.',0.9,2.9),
 ('4a',4,'Às vezes, ele quer simplesmente desaparecer por algumas horas, ficar sozinho, respirar...',0.9,2.6),
 ('4b',4,'mas não pode. Tem gente dependendo dele.',0.5,2.3),
 ('5a',5,'Ele sente ansiedade, medo, insegurança. Às vezes, até depressão.',0.9,2.3),
 ('5b',5,'Mas nem sempre consegue explicar o que está sentindo.',0.5,2.6),
 ('6a',6,'E o pior é que o mundo costuma enxergar apenas aquilo que ele consegue oferecer, raramente perguntando o que está custando para ele oferecer tudo isso.',0.9,2.9),
 ('6b',6,'Mas existe uma coisa que precisa ser lembrada:',0.9,2.5),
 ('6c',6,'Ser homem não significa não sentir dor. Ser forte não significa sofrer em silêncio.',0.6,2.4),
 ('7a',7,'Porque, por trás de muitos homens que parecem estar dando conta de tudo, existe alguém que também precisava de um abraço e de alguém perguntando:',0.9,2.9),
 ('7b',7,'"Você está bem de verdade?"',0.7,1.9),
]
t = 0.6; out = []
for id_, cena, txt, gap, wps in linhas:
    t += gap
    tx = txt.replace('...', '…'); w = len(txt.split())
    d = w / wps + 0.15 * tx.count(',') + 0.25 * tx.count(':') + 0.3 * (tx.count('.') + tx.count(';')) + 0.45 * tx.count('…') + 0.25 * tx.count('?')
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
FINAL = 5.5   # tela escura com a frase final
dur = round(t + 1.5 + FINAL, 2)
json.dump(dict(titulo='O peso de ser homem', duracao=dur, final=round(t + 1.5, 2), narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
