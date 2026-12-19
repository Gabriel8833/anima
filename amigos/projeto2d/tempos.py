# gera episodios/ep01/tempos.json — "Amigos de tela" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.75
linhas = [
 ('n1', 1, 'Talvez alguns dos melhores amigos que você já teve… sejam pessoas que você nunca encontrou pessoalmente.', 0),
 ('n2', 1, 'Tudo começou com uma partida aleatória.', 0.5),
 ('n3', 2, 'Um desconhecido entrou na sua equipe, vocês começaram a conversar, deram risada, passaram horas jogando e, quando perceberam, já estavam perguntando um ao outro: "Vai entrar hoje?"', 0.4),
 ('n4', 3, 'Vocês criaram piadas que ninguém mais entenderia, enfrentaram partidas impossíveis e até ficaram acordados de madrugada só para jogar mais uma.', 0.5),
 ('n5', 3, 'E o mais incrível?', 0.5),
 ('n6', 3, 'Talvez vocês morassem em cidades completamente diferentes, mas, dentro daquele jogo, pareciam estar sempre juntos.', 0.4),
 ('n7', 4, 'Só que o tempo passa… alguns param de jogar, outros desaparecem sem avisar e aquele grupo que ficava online todas as noites começa a ficar vazio.', 0.6),
 ('n8', 5, 'E um dia você entra naquele jogo novamente…', 0.6),
 ('n9', 5, 'Mas ninguém está lá.', 0.6),
 ('n10', 5, 'E talvez você nunca mais encontre aquelas pessoas.', 0.6),
 ('n11', 6, 'Mas, por um tempo, desconhecidos do outro lado da tela fizeram parte de alguns dos melhores momentos da sua vida.', 0.6),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 5.5, 1)
json.dump(dict(titulo='Amigos de tela', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
