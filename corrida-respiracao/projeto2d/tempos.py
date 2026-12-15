# gera episodios/ep01/tempos.json — "Respiração na corrida" (animação educativa, narrador + 2 falas curtas)
import json
WPS = 3.0
# (id, quem, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('n1', 'Narrador', 1, 'Você começa a correr e, em poucos minutos, parece que seus pulmões estão pedindo demissão?', None, 0),
 ('n2', 'Narrador', 1, 'Calma! Talvez você esteja cometendo alguns erros.', None, 0.55),
 ('n3', 'Narrador', 2, 'Primeiro: não tente correr rápido demais logo no começo.', None, 0.5),
 ('n4', 'Narrador', 2, 'Quando você ultrapassa seu condicionamento, seu corpo precisa de mais oxigênio e sua respiração acelera.', None, 0.35),
 ('n5', 'Narrador', 3, 'Segundo: não precisa respirar exclusivamente pelo nariz!', None, 0.5),
 ('n6', 'Narrador', 3, 'Durante uma corrida mais intensa, respirar pela boca também é completamente normal.', None, 0.35),
 ('n7', 'Narrador', 4, 'Terceiro: tente manter um ritmo confortável e encontrar um padrão de respiração que acompanhe seus passos.', None, 0.5),
 ('n8', 'Narrador', 4, 'Por exemplo, inspirar por dois passos e expirar por dois.', None, 0.35),
 ('n9', 'Narrador', 4, 'Mas não precisa forçar essa contagem.', None, 0.35),
 ('a1', 'Amigo', 5, 'E aí, como tá o treino?', None, 0.55),
 ('c1', 'Corredor', 5, 'Tá... ah... tá...', 4, 0.3),
 ('n10', 'Narrador', 5, 'E aqui vai uma dica importante: se você não consegue falar uma frase curta enquanto corre, provavelmente está correndo rápido demais para aquele momento.', None, 0.45),
 ('n11', 'Narrador', 5, 'Diminua o ritmo, recupere o fôlego e aumente a intensidade aos poucos.', None, 0.4),
 ('c2', 'Corredor', 5, 'Agora sim. Tá tranquilo!', None, 0.35),
 ('n12', 'Narrador', 6, 'Porque correr bem não é simplesmente correr rápido... é saber controlar o próprio ritmo!', None, 0.55),
]
def dur(txt, n):
    reti = txt.count('...'); t2 = txt.replace('...', '')
    w = n or len(t2.split())
    return w / WPS + 0.12 * t2.count(',') + 0.22 * t2.count(':') + 0.35 * reti + 0.2 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.5
for id_, quem, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, quem=quem, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.2, 1)
json.dump(dict(titulo='Respiração na corrida', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
