# gera episodios/ep01/tempos.json — narração de "Arca" (comédia absurda, ~1 min)
import json
WPS = 3.7
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Existe um problema muito sério que afeta milhões de pessoas...', None, 0),
 ('1b', 1, 'Você sai de casa tranquilamente, até encontrar um cachorro deitado na calçada.', None, 0.4),
 ('1c', 1, 'Pronto. Sua vida acabou.', None, 0.5),
 ('2a', 2, 'Você olha pra ele e pensa: "Coitadinho, será que ele tem casa?"', None, 0.4),
 ('2b', 2, 'Cinco segundos depois, você já está escolhendo o nome, imaginando a caminha e calculando onde vai colocar a ração.', None, 0.3),
 ('3a', 3, 'Aí aparece outro cachorro.', None, 0.4),
 ('3b', 3, 'Você pensa: "Ah, mas esse aqui também não pode ficar sozinho..."', None, 0.2),
 ('3c', 3, 'Aparece um gato.', None, 0.4),
 ('3d', 3, '"Bom, gato combina com cachorro."', None, 0.2),
 ('4a', 4, 'Aparece um pombo.', None, 0.4),
 ('4b', 4, '"Esse aqui parece triste também."', None, 0.2),
 ('4c', 4, 'QUANDO VOCÊ PERCEBE, ESTÁ TENTANDO ADOTAR UM ECOSSISTEMA INTEIRO.', None, 0.4),
 ('5a', 5, 'Você chega em casa com um cachorro, dois gatos, um pombo e um animal que você nem sabe o que é.', None, 0.4),
 ('6a', 6, 'Sua família pergunta: "QUE PORRA É ESSA?"', None, 0.4),
 ('6b', 6, 'E você responde: "A família aumentou."', None, 0.6),
 ('7a', 7, 'O pior é que, se você tivesse uma mansão, ainda acharia pouco.', None, 0.5),
 ('7b', 7, 'Porque a gente não quer ter um animal de estimação.', None, 0.3),
 ('7c', 7, 'A GENTE QUER FUNDAR UMA ARCA DE NOÉ NA SALA DE CASA.', None, 0.3),
]
def dur(txt, n):
    w = n or len(txt.split())
    return w / WPS + 0.1 * txt.count(',') + 0.2 * txt.count(':') + 0.25 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.6
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 2.4, 1)   # a placa final fica na tela
json.dump(dict(titulo='Arca', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('total', total)
