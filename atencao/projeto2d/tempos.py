# gera episodios/ep01/tempos.json — "Pessoas que querem atenção, mas não sabem pedir" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.75
linhas = [
 ('n1', 1, 'Existem pessoas que querem atenção, mas parecem incapazes de pedir diretamente.', 0),
 ('n2', 2, 'Tem aquela que manda um "oi" e, quando você responde, diz que não era nada.', 0.55),
 ('n3', 2, 'Só queria ver se você estava por ali.', 0.4),
 ('n4', 3, 'Tem a que começa a mandar vídeos, memes e qualquer coisa que encontra pela internet.', 0.55),
 ('n5', 3, 'Na verdade, ela nem está tão interessada no vídeo.', 0.4),
 ('n6', 3, 'Só quer conversar com você.', 0.35),
 ('n7', 4, 'Tem aquela que fica quietinha, esperando alguém perceber que ela não está bem.', 0.55),
 ('n8', 4, 'Mas se perguntarem o que aconteceu, responde: "Nada, tá tudo bem".', 0.4),
 ('n9', 5, 'E tem a que começa a fazer drama porque você demorou dez minutos para responder.', 0.55),
 ('n10', 5, 'Dez minutos!', 0.35),
 ('n11', 5, 'Nesse tempo, ela já imaginou que foi esquecida pela humanidade.', 0.35),
 ('n12', 6, 'Mas por que algumas pessoas fazem isso?', 0.6),
 ('n13', 6, 'Às vezes, elas têm medo de parecer carentes, de incomodar ou de serem rejeitadas.', 0.45),
 ('n14', 6, 'Então tentam conseguir atenção por indiretas, em vez de pedir diretamente.', 0.4),
 ('n15', 7, 'No fundo, às vezes, um simples "queria conversar com você" resolveria tudo.', 0.6),
 ('n16', 7, 'Mas nem todo mundo consegue dizer isso.', 0.45),
]
def dur(txt):
    reti = txt.count('...'); t2 = txt.replace('...', '')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.4, 1)
json.dump(dict(titulo='Atenção', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
