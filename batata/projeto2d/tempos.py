# gera episodios/ep01/tempos.json — "Amigos de tela" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.9
linhas = [
 ('n1', 1, 'Você já percebeu que existe uma mentira que todo mundo conta pra si mesmo?', 0),
 ('n2', 1, 'É quando você olha pra comida de alguém e pensa:', 0.4),
 ('n3', 1, '"Vou pegar só um pedacinho."', 0.2),
 ('n4', 2, 'Você pega uma batatinha… só pra experimentar.', 0.5),
 ('n5', 2, 'Aí pensa: "Nossa, tá boa!"', 0.3),
 ('n6', 2, 'Pega outra.', 0.3),
 ('n7', 2, 'Depois mais uma.', 0.2),
 ('n8', 3, 'Quando percebe, já está comendo como se tivesse pago metade da conta.', 0.4),
 ('n9', 4, 'E o pior é quando alguém pergunta:', 0.5),
 ('n10', 4, '"Você quer?"', 0.2),
 ('n11', 4, 'E você responde: "Não, imagina!"', 0.3),
 ('n12', 4, 'Mas continua beliscando escondido.', 0.3),
 ('n13', 5, 'Aí vem o golpe final: você pega o último pedaço e pensa:', 0.5),
 ('n14', 5, '"Agora acabou, vou parar."', 0.2),
 ('n15', 5, 'Cinco segundos depois, sua mão está procurando mais comida automaticamente.', 0.5),
 ('n16', 6, 'E quando a pessoa volta e pergunta quem comeu tudo…', 0.5),
 ('n17', 6, 'Você ainda tem coragem de falar:', 0.3),
 ('n18', 6, '"Ué, também não sei!"', 0.3),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.8, 1)
json.dump(dict(titulo='Só um pedacinho', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
