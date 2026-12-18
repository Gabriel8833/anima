# gera episodios/ep01/tempos.json — "Nem todo mundo precisa saber" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.9
linhas = [
 ('n1', 1, 'Se você está vencendo na vida, talvez seja melhor parar de contar tudo para todo mundo.', 0),
 ('n2', 1, 'E não é porque você precisa viver escondido…', 0.35),
 ('n3', 2, 'é porque nem todo mundo que sorri quando você conta uma conquista está realmente feliz por você.', 0.2),
 ('n4', 2, 'Às vezes, você conta que está ganhando dinheiro, e alguém começa a olhar diferente.', 0.4),
 ('n5', 3, 'Conta que está fazendo planos, e aparecem pessoas tentando desanimar você.', 0.35),
 ('n6', 3, 'Compra alguma coisa nova, e surgem comentários disfarçados de brincadeira.', 0.35),
 ('n7', 4, 'E sabe qual é o problema?', 0.45),
 ('n8', 4, 'Quanto mais você expõe sua vida, mais opiniões, comparações e julgamentos você atrai.', 0.25),
 ('n9', 4, 'Nem todo mundo precisa saber quanto você ganha, o que está planejando ou qual será seu próximo passo.', 0.4),
 ('n10', 5, 'Aprenda a comemorar em silêncio, trabalhar em silêncio e deixar os resultados falarem por você.', 0.45),
 ('n11', 5, 'E lembre-se: não é sobre desconfiar de todo mundo.', 0.45),
 ('n12', 5, 'É sobre entender que sua felicidade não precisa ser anunciada para ser verdadeira.', 0.25),
 ('n13', 6, 'Às vezes, a melhor resposta para quem duvidou de você é simplesmente continuar vencendo…', 0.5),
 ('n14', 6, 'sem fazer barulho.', 0.35),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 1.6, 1)
json.dump(dict(titulo='Silencio', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
