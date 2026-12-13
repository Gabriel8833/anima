# gera episodios/ep01/tempos.json — narração de "Avaliador olfativo" (curiosidade, ~1 min)
import json
WPS = 3.1
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Você sabia que existem pessoas que ganham dinheiro simplesmente cheirando coisas?', None, 0),
 ('1b', 1, 'E não, não estou falando de alguém que fica cheirando o próprio sovaco!', None, 0.35),
 ('2a', 2, 'Essas pessoas são chamadas de avaliadores olfativos.', None, 0.4),
 ('2b', 2, 'Elas trabalham em laboratórios e empresas de cosméticos, perfumes e produtos de limpeza.', None, 0.25),
 ('3a', 3, 'A função delas é testar diferentes cheiros, identificar fragrâncias, avaliar se um desodorante realmente elimina odores e até descobrir se um perfume combina com o público.', None, 0.35),
 ('3b', 3, 'Basicamente, o nariz dessas pessoas é uma ferramenta de trabalho!', None, 0.3),
 ('4a', 4, 'Mas quanto será que elas ganham?', None, 0.45),
 ('4b', 4, 'No Brasil, um perfumista registrado ganha em média cerca de 1.876 reais por mês.', 18, 0.3),
 ('4c', 4, 'Já avaliadores olfativos especializados podem encontrar remunerações maiores, com relatos na faixa de 3 a 4 mil reais ou mais, dependendo da experiência e da empresa.', None, 0.3),
 ('5a', 5, 'E aí, você trabalharia passando o dia inteiro cheirando coisas para ganhar dinheiro?', None, 0.5),
]
def dur(txt, n):
    reti = txt.count('...'); txt = txt.replace('...', '')
    w = n or len(txt.split())
    return w / WPS + 0.1 * txt.count(',') + 0.2 * txt.count(':') + 0.3 * reti + 0.22 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.6
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 5.0, 1)   # frase final na tela
json.dump(dict(titulo='Avaliador olfativo', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('total', total)
