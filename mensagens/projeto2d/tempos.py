# gera episodios/ep01/tempos.json — "Três tipos de pessoas quando recebem uma mensagem" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.75
linhas = [
 ('n1', 1, 'Existem três tipos de pessoas quando recebem uma mensagem.', 0),
 ('n2', 2, 'A primeira é aquela que responde na mesma hora.', 0.5),
 ('n3', 2, 'Você nem termina de enviar e ela já respondeu.', 0.4),
 ('n4', 2, 'Às vezes, parece que estava segurando o celular esperando alguém falar com ela.', 0.4),
 ('n5', 2, 'Isso pode acontecer porque a pessoa gosta de conversar, está empolgada ou simplesmente tem o hábito de responder assim que vê a notificação.', 0.45),
 ('n6', 3, 'A segunda é aquela que demora meia hora pra responder uma mensagem de três palavras.', 0.55),
 ('n7', 3, 'Ela escreve, apaga, pensa, escreve de novo... Tudo isso pra mandar um simples "kkkk".', 0.4),
 ('n8', 3, 'Geralmente, são pessoas que pensam demais na maneira como serão interpretadas.', 0.45),
 ('n9', 4, 'E por último, temos aquela que visualiza e esquece.', 0.55),
 ('n10', 4, 'Ela abre a mensagem, pensa em responder depois e vai fazer outra coisa.', 0.4),
 ('n11', 4, 'Quando percebe, já se passaram dois dias e a pessoa está quase sendo procurada pela polícia.', 0.45),
 ('n12', 4, 'Isso pode acontecer por distração, excesso de tarefas ou simplesmente porque responder não virou prioridade naquele momento.', 0.45),
 ('n13', 5, 'No fim, cada pessoa tem um jeito diferente de se comunicar.', 0.55),
 ('n14', 5, 'Mas fala a verdade: qual desses três é você?', 0.45),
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
json.dump(dict(titulo='Mensagens', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
