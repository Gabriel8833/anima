# gera episodios/ep01/tempos.json — narração de "Moggado" (humor, ~1 min)
import json
WPS = 3.35   # narrador de humor, ritmo rápido
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'Você já viu alguém olhar para outro homem e comentar: "Caralho, esse cara foi MOGGADO"?', None, 0),
 ('1b', 1, 'Pois é, aparentemente agora até existir perto de alguém bonito virou uma derrota.', None, 0.5),
 ('2a', 2, 'Mas de onde veio essa porra?', None, 0.45),
 ('2b', 2, 'A palavra MOG vem de uma expressão em inglês chamada AMOG, que significa "Alpha Male Of the Group", basicamente o macho alfa do grupo.', 26, 0.5),
 ('2c', 2, 'Ela começou a circular em comunidades de sedução masculina e fóruns da internet.', None, 0.35),
 ('3a', 3, 'Por volta de 2016, já aparecia em fóruns de musculação e no 4chan.', 16, 0.5),
 ('3b', 3, 'A ideia era simples: um homem ser tão mais alto, bonito ou musculoso que outro que simplesmente fazia o coitado parecer um figurante.', None, 0.3),
 ('4a', 4, 'Depois, a expressão foi parar nos memes, no TikTok e na cultura do looksmaxxing.', None, 0.5),
 ('5a', 5, 'E agora temos pessoas dizendo que foram moggadas porque encontraram um sujeito com a mandíbula maior.', None, 2.2),
 ('6a', 6, 'IRMÃO, VOCÊ SÓ SAIU DE CASA! KKKKKK', 10, 1.0),
 ('6b', 6, 'A humanidade levou milhares de anos para evoluir e agora estamos medindo quem tem o maxilar mais quadrado.', None, 0.5),
]
def dur(txt, n):
    w = n or len(txt.split())
    return w / WPS + 0.12 * txt.count(',') + 0.2 * txt.count(':') + 0.25 * (txt.count('.') + txt.count('!') + txt.count('?'))
out = []; t = 0.6
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 3.0, 1)   # letreiro final segura na tela
json.dump(dict(titulo='Moggado', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'])
print('duração', total, 'palavras', sum(len(l[2].split()) for l in linhas))
