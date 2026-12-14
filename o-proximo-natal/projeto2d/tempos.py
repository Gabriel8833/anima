# gera episodios/ep01/tempos.json — "No próximo Natal" (melancólico, 56 s EXATOS)
import json
# (id, cena, texto, pausa antes)
linhas = [
 ('n1', 1, 'O Natal está chegando... e, enquanto algumas pessoas estão montando suas árvores e comprando presentes,', 0),
 ('n2', 2, 'outras estarão trabalhando, esperando o expediente acabar para finalmente chegar em casa.', 0.35),
 ('n3', 3, 'Para algumas, será o primeiro Natal sem alguém que amavam.', 0.75),
 ('n4', 3, 'Uma cadeira vazia na mesa, uma lembrança que dói e uma saudade que nem o Ano Novo consegue levar embora.', 0.5),
 ('n5', 4, 'Mas, para outras, será diferente.', 0.75),
 ('n6', 4, 'Uma nova pessoa chegou à família, um bebê nasceu, alguém encontrou um novo amor... e agora existe mais um motivo para comemorar.', 0.4),
 ('n7', 5, 'O ano está acabando, mas nem todo mundo está terminando ele da mesma maneira.', 0.7),
 ('n8', 5, 'Alguns estão felizes, outros estão tentando ser fortes, e alguns só queriam voltar no tempo por mais cinco minutos.', 0.45),
 ('n9', 6, 'Então, se você ainda tem quem ama por perto, aproveite.', 0.8),
 ('n10', 6, 'Porque, no próximo Natal, tudo pode ser diferente.', 0.7),
]
INICIO, FIM_FALA, TOTAL = 0.6, 53.6, 56.0
def dur(txt, wps):
    reti = txt.count('...'); txt = txt.replace('...', '')
    w = len(txt.split())
    return w / wps + 0.12 * txt.count(',') + 0.35 * reti + 0.2 * (txt.count('.') + txt.count('!') + txt.count('?'))
def montar(wps):
    out = []; t = INICIO
    for id_, cena, txt, pausa in linhas:
        t += pausa; d = dur(txt, wps)
        out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
    return out, t
lo, hi = 1.5, 6.0
for _ in range(60):
    mid = (lo + hi) / 2; _, t = montar(mid)
    lo, hi = (mid, hi) if t > FIM_FALA else (lo, mid)
WPS = round(hi, 3); out, t = montar(WPS)
json.dump(dict(titulo='No próximo Natal', duracao=TOTAL, final=TOTAL, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
print('WPS', WPS)
for l in out: print(l['id'], l['cena'], l['inicio'], l['fim'])
