# gera episodios/ep01/tempos.json — "Tipos de alunos na hora da prova" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.85
linhas = [
 ('n1', 1, 'Existem vários tipos de alunos na hora da prova… e alguns deveriam ser estudados pela ciência!', 0),
 ('n2', 2, 'Primeiro, o desesperado.', 0.5),
 ('n3', 2, 'Ele olha a primeira questão e já começa a suar como se estivesse desarmando uma bomba!', 0.25),
 ('n4', 3, 'Segundo, o confiante.', 0.5),
 ('n5', 3, 'Chega sorrindo, termina em cinco minutos e entrega a prova.', 0.25),
 ('n6', 3, 'Só esqueceu que tinha mais três páginas!', 0.45),
 ('n7', 4, 'Terceiro, o chutador profissional.', 0.5),
 ('n8', 4, 'Não sabe absolutamente nada, mas marca as respostas com a confiança de um cientista da NASA!', 0.25),
 ('n9', 5, 'Quarto, o que olha para o teto procurando respostas.', 0.5),
 ('n10', 5, 'Parece que o conhecimento vai descer do céu!', 0.3),
 ('n11', 6, 'E por último, o aluno que termina tudo, dorme e ainda ronca mais alto que o ventilador!', 0.5),
 ('n12', 7, 'Mas existe um tipo ainda pior…', 0.55),
 ('n13', 7, "O aluno que pergunta: 'Professor, é pra entregar?'", 0.35),
 ('n14', 7, "E o professor responde: 'Não, é pra levar pra casa e emoldurar!'", 0.5),
 ('n15', 8, 'E você? Qual desses alunos é você?', 0.6),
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
json.dump(dict(titulo='Prova', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
