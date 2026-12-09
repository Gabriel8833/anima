# gera episodios/ep01/tempos.json — narração de "Sigma" (humor, ~1 min)
import json
WPS = 3.25   # narrador irônico, ritmo de humor
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Você já viu aqueles vídeos de homens andando em câmera lenta, olhando para o horizonte e com uma música phonk tocando?', None, 0),
 ('1b', 1, 'Parabéns! Você encontrou um Sigma.', None, 0.7),
 ('2a', 2, 'Mas de onde surgiu isso?', None, 0.5),
 ('2b', 2, 'Em 2010, o escritor Vox Day popularizou o conceito de homem Sigma: um sujeito independente, misterioso e que não precisa da aprovação dos outros.', 26, 0.5),
 ('2c', 2, 'Basicamente, o famoso homem que não segue a multidão.', None, 0.5),
 ('3a', 3, 'A ideia começou a circular em comunidades da internet e ganhou força em 2021.', 18, 0.5),
 ('4a', 4, 'Foi quando começaram a surgir montagens com personagens como Patrick Bateman, de Psicopata Americano, acompanhados de músicas dramáticas e frases motivacionais.', None, 0.9),
 ('4b', 4, 'E assim nasceu a febre do Sigma Grindset.', None, 0.6),
 ('5a', 5, 'Hoje, se um homem almoça sozinho, rejeita uma festa ou fica olhando pela janela, já aparece alguém dizendo que ele é um Sigma.', None, 1.0),
 ('6a', 6, 'Calma, campeão! Às vezes você só está esperando o ônibus.', None, 3.4),
]
def dur(txt, n):
    w = n or len(txt.split())
    return w / WPS + 0.12 * txt.count(',') + 0.2 * txt.count(':') + 0.3 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.8
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.0, 1)   # letreiro final segura na tela
json.dump(dict(titulo='Sigma', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('duração', total, 'palavras', sum(len(l[2].split()) for l in linhas))
