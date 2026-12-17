# gera episodios/ep01/tempos.json — "Tipos de alunos na hora da prova" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 2.9
linhas = [
 ('n1', 1, 'Existem vários tipos de pessoas que sentem inveja de você… e algumas são muito boas em esconder isso.', 0),
 ('n2', 2, 'Primeiro: o competidor silencioso.', 0.5),
 ('n3', 2, 'Você conta uma conquista e, misteriosamente, ele precisa contar uma conquista maior.', 0.3),
 ('n4', 2, 'Comprou um celular? Ele comprou um melhor.', 0.3),
 ('n5', 2, 'Foi promovido? Ele já estava pensando em abrir uma empresa.', 0.3),
 ('n6', 3, 'Segundo: o desmerecedor.', 0.5),
 ('n7', 3, 'Você consegue alguma coisa e ele sempre encontra um defeito.', 0.3),
 ('n8', 3, 'Passou em uma prova? Foi fácil. Comprou algo novo? Não é tudo isso.', 0.3),
 ('n9', 3, 'Parece que seu sucesso incomoda mais do que deveria.', 0.3),
 ('n10', 4, 'Terceiro: o falso apoiador.', 0.5),
 ('n11', 4, 'Na sua frente, ele comemora.', 0.3),
 ('n12', 4, 'Mas, quando você sai, começa a questionar se você realmente merece aquilo.', 0.3),
 ('n13', 5, 'Quarto: o observador.', 0.5),
 ('n14', 5, 'Ele acompanha tudo que você faz, sabe das suas conquistas, dos seus planos e até das suas mudanças…', 0.3),
 ('n15', 5, 'mas dificilmente demonstra felicidade por você.', 0.2),
 ('n16', 6, 'E tem uma coisa importante: nem toda crítica é inveja, e nem todo silêncio significa ressentimento.', 0.55),
 ('n17', 6, 'Mas quando alguém nunca consegue ficar feliz com suas conquistas, talvez seja hora de prestar atenção.', 0.35),
 ('n18', 6, 'Agora me conta: você já conheceu algum desses tipos?', 0.45),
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
json.dump(dict(titulo='Inveja', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
