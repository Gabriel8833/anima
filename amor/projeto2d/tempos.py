# gera episodios/ep01/tempos.json — "Uma vida inteira" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.75
linhas = [
 ('n1', 1, 'Você já parou pra pensar em como é raro encontrar alguém e passar a vida inteira com essa pessoa?', 0),
 ('n2', 2, 'Imagina conhecer alguém ainda criança…', 0.5),
 ('n3', 2, 'brincar juntos, crescer na mesma rua, frequentar a mesma escola e descobrir o primeiro amor um no outro.', 0.15),
 ('n4', 3, 'Aí vocês crescem.', 0.5),
 ('n5', 4, 'Enfrentam dificuldades, discussões, problemas financeiros, mudanças e todas aquelas fases em que seria mais fácil desistir.', 0.5),
 ('n6', 4, 'Mas, mesmo depois de tantos anos, vocês continuam escolhendo um ao outro.', 0.5),
 ('n7', 5, 'Aquela pessoa que viu você sem dentes, com o cabelo estranho, cheio de sonhos e sem saber absolutamente nada da vida…', 0.5),
 ('n8', 5, 'agora está envelhecendo ao seu lado.', 0.2),
 ('n9', 6, 'E um dia, vocês estarão sentados na mesma varanda, com os cabelos brancos, lembrando de tudo que viveram.', 0.5),
 ('n10', 7, 'Talvez esse seja um dos amores mais bonitos que existem…', 0.5),
 ('n11', 7, 'Não encontrar alguém perfeito, mas encontrar alguém com quem você queira viver todas as versões da sua vida.', 0.4),
 ('n12', 7, 'Até que a morte seja a única coisa capaz de separar vocês.', 0.6),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.0, 1)
json.dump(dict(titulo='Uma vida inteira', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
