# gera episodios/ep01/tempos.json — "Tipos de pessoas quando querem pedir desculpas" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.85
linhas = [
 ('n1', 1, 'E se você ficasse 7 dias preso dentro de um supermercado?', 0),
 ('n2', 2, 'No primeiro dia, você estaria no paraíso!', 0.5),
 ('n3', 2, 'Chocolate, pizza, refrigerante… era praticamente um sonho!', 0.3),
 ('n4', 3, 'No segundo dia, você construiria uma fortaleza usando caixas de biscoito.', 0.45),
 ('n5', 3, 'Mas ela desabaria em cima de você!', 0.3),
 ('n6', 4, 'No terceiro dia, decidiria tomar banho na seção de jardinagem usando uma mangueira.', 0.5),
 ('n7', 4, 'Só que acabaria molhando o supermercado inteiro!', 0.3),
 ('n8', 5, 'No quarto dia, tentaria fazer uma corrida de carrinhos.', 0.5),
 ('n9', 5, 'Resultado? Uma batida tão grande que até os pacotes de macarrão saíram voando!', 0.3),
 ('n10', 6, 'No quinto dia, você já estaria conversando com as estátuas de promoção.', 0.5),
 ('n11', 7, 'Mas, no sétimo dia, as portas começaram a abrir!', 0.55),
 ('n12', 7, 'Você correu para se esconder e entrou dentro de uma caixa gigante de cereal.', 0.3),
 ('n13', 8, 'Um funcionário se aproximou e perguntou:', 0.45),
 ('n14', 8, '"Ué… por que esse cereal está respirando?"', 0.3),
 ('n15', 8, 'E agora vem a pergunta: você teria coragem de passar mais sete dias ali?', 0.6),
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
json.dump(dict(titulo='Supermercado', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
