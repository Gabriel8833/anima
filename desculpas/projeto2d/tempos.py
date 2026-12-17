# gera episodios/ep01/tempos.json — "Tipos de pessoas quando querem pedir desculpas" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.75
linhas = [
 ('n1', 1, 'Existem vários tipos de pessoas quando querem pedir desculpas, mas o orgulho não deixa.', 0),
 ('n2', 2, 'A primeira é aquela que começa a conversa com um simples: "E aí, beleza?"', 0.55),
 ('n3', 2, 'Como se nada tivesse acontecido.', 0.45),
 ('n4', 2, 'A pessoa espera que o outro esqueça tudo sozinho.', 0.35),
 ('n5', 3, 'A segunda é a que pede desculpas sem pedir desculpas.', 0.55),
 ('n6', 3, '"Foi mal se você se sentiu assim."', 0.45),
 ('n7', 3, 'Ou seja, ela quase pede perdão, mas consegue colocar a culpa em você no meio da frase.', 0.45),
 ('n8', 4, 'A terceira é aquela que fica esperando o outro tomar iniciativa.', 0.55),
 ('n9', 4, 'Passa o dia olhando o celular, entra no perfil da pessoa, mas não manda uma mensagem.', 0.4),
 ('n10', 5, 'E a última é a mais complicada: sabe que errou, ensaia o pedido de desculpas umas vinte vezes,', 0.55),
 ('n11', 5, 'mas quando encontra a pessoa, solta um: "Você tá diferente, hein?"', 0.2),
 ('n12', 6, 'No fundo, todas querem resolver a situação.', 0.6),
 ('n13', 6, 'Mas admitir que estão erradas pode ser difícil, principalmente quando o orgulho fala mais alto que a vontade de fazer as pazes.', 0.45),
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
json.dump(dict(titulo='Desculpas', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
