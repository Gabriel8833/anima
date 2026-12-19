# gera episodios/ep01/tempos.json — "Amigos de tela" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.9
linhas = [
 ('n1', 1, 'Existe uma coisa que deveria ser considerada crime...', 0),
 ('n2', 1, 'Você finalmente consegue deitar.', 0.5),
 ('n3', 2, 'Depois de um dia inteiro de sofrimento, você toma seu banho, coloca uma roupa confortável, pega o celular e encontra a posição PERFEITA.', 0.4),
 ('n4', 2, 'Seu corpo já está desligando. Seus olhos estão fechando. Sua alma está entrando em modo avião.', 0.5),
 ('n5', 3, 'Até que...', 0.6),
 ('n6', 3, '"ÔÔÔ, VEM AQUI!"', 0.5),
 ('n7', 3, 'Você ignora.', 0.4),
 ('n8', 3, '"ÔÔÔ! TÔ FALANDO COM VOCÊ!"', 0.4),
 ('n9', 4, 'Com muito esforço, você levanta, arrastando os pés, parecendo um zumbi.', 0.4),
 ('n10', 4, 'Chega lá e a pessoa pergunta:', 0.4),
 ('n11', 4, '"Você sabe onde está o controle da televisão?"', 0.2),
 ('n12', 5, 'IRMÃO?!', 1.8),
 ('n13', 5, 'VOCÊ ME TIROU DO MEU DESCANSO SAGRADO PRA PERGUNTAR ISSO?!', 0.3),
 ('n14', 6, 'E o pior é quando você volta pra cama...', 0.6),
 ('n15', 6, 'A posição já não é mais a mesma.', 0.3),
 ('n16', 6, 'O travesseiro está frio, a coberta está torta e o sono simplesmente DESAPARECEU.', 0.4),
 ('n17', 7, 'E quando você finalmente consegue deitar novamente...', 0.6),
 ('n18', 7, '"ÔÔÔ, SÓ MAIS UMA COISINHA!"', 0.6),
 ('n19', 7, 'NÃO!', 0.4),
 ('n20', 7, 'AGORA EU MORRI!', 0.4),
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
json.dump(dict(titulo='Descanso sagrado', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
