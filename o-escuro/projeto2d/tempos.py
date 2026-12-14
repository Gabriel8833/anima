# gera episodios/ep01/tempos.json — "Por que corremos quando apagamos a luz?" (comédia, 60 s EXATOS)
import json
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('n1', 1, 'Você já percebeu que, quando apaga a luz, suas pernas automaticamente viram as de um atleta olímpico?', None, 0),
 ('n2', 1, 'Você está andando tranquilamente pela casa... apaga a luz e, do nada, começa uma competição de 100 metros rasos.', None, 0.3),
 ('n3', 2, 'E o pior: você nem sabe do que está fugindo!', None, 0.3),
 ('n4', 2, 'Seu cérebro simplesmente pensa: "Está escuro, não consigo enxergar direito... TEM ALGUMA COISA ATRÁS DE MIM!"', None, 0.3),
 ('n5', 3, 'Mas por que fazemos isso?', None, 0.3),
 ('n6', 3, 'A explicação está no nosso instinto de sobrevivência.', None, 0.25),
 ('n7', 4, 'Durante milhares de anos, nossos antepassados precisavam ficar atentos a predadores e perigos escondidos no escuro.', None, 0.3),
 ('n8', 4, 'Quando não conseguimos enxergar bem, nosso cérebro pode interpretar aquela situação como uma ameaça e ativar o estado de alerta.', None, 0.25),
 ('n9', 5, 'É por isso que aquele corredor de cinco metros parece virar um filme de terror.', None, 0.3),
 ('n10', 5, 'E não importa se você tem 8 ou 80 anos...', None, 0.25),
 ('n11', 5, 'Naquele momento, você não é um adulto indo beber água.', None, 0.25),
 ('n12', 6, 'Você é uma presa fugindo de um demônio que nem existe!', None, 0.25),
 ('n13', 6, 'E me diz: você também corre ou é corajoso o suficiente para andar normalmente no escuro?', None, 0.3),
]
FALADAS = {'n2': None, 'n10': None}   # "100" = "cem", "8 ou 80" = "oito ou oitenta" (mesmo nº de palavras)
INICIO, FIM_FALA, TOTAL = 0.4, 57.4, 60.0
def dur(txt, n, wps):
    reti = txt.count('...'); txt = txt.replace('...', '')
    w = n or len(txt.split())
    return w / wps + 0.1 * txt.count(',') + 0.2 * txt.count(':') + 0.22 * reti + 0.18 * (txt.count('.') + txt.count('!') + txt.count('?'))
def montar(wps):
    out = []; t = INICIO
    for id_, cena, txt, n, pausa in linhas:
        t += pausa; d = dur(txt, n, wps)
        out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
    return out, t
lo, hi = 2.0, 6.0
for _ in range(60):
    mid = (lo + hi) / 2; _, t = montar(mid)
    lo, hi = (mid, hi) if t > FIM_FALA else (lo, mid)
WPS = round(hi, 3); out, t = montar(WPS)
json.dump(dict(titulo='Por que corremos quando apagamos a luz?', duracao=TOTAL, final=TOTAL, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
print('WPS', WPS)
for l in out: print(l['id'], l['cena'], l['inicio'], l['fim'])
