# gera episodios/ep01/tempos.json — "Amigos de tela" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.9
linhas = [
 ('n1', 1, 'No começo do namoro, tudo é perfeito... mas também é uma vergonha do caramba!', 0),
 ('n2', 1, 'Você não consegue nem comer direito na frente da pessoa.', 0.5),
 ('n3', 1, 'Segura o arroto, prende o pum e até vai ao banheiro fingindo que não precisa!', 0.4),
 ('n4', 2, 'Se a barriga ronca, você inventa que foi o celular!', 0.5),
 ('n5', 3, 'Mas aí passam alguns meses...', 0.8),
 ('n6', 3, 'E o amor começa a mostrar sua verdadeira face.', 0.5),
 ('n7', 3, 'Agora ela peida na frente dele e ainda pergunta: "Foi alto?"', 0.6),
 ('n8', 3, 'Ele arrota sem pedir desculpa.', 0.7),
 ('n9', 4, 'Os dois disputam quem faz a careta mais feia, ficam deitados parecendo dois mendigos e um já entra no banheiro enquanto o outro tá escovando os dentes!', 0.6),
 ('n10', 4, 'E aquela preocupação de estar bonito?', 0.6),
 ('n11', 4, 'Acabou!', 0.5),
 ('n12', 4, 'Agora um vê o outro descabelado, de pijama velho e com bafo de manhã!', 0.4),
 ('n13', 5, 'Mas sabe o pior?', 0.8),
 ('n14', 5, 'Eles estão mais felizes do que nunca.', 0.6),
 ('n15', 5, 'Porque no começo você tenta impressionar...', 0.6),
 ('n16', 5, 'Depois você descobre que encontrou alguém com quem pode ser completamente ridículo!', 0.5),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.2, 1)
json.dump(dict(titulo='Sem vergonha', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
