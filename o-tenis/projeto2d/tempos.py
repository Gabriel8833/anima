# gera episodios/ep01/tempos.json a partir da narração (ritmo emocional)
import json
WPS = 3.0
linhas = [
 ('1a',1,'Você já passou por uma rua e viu um par de tênis pendurado nos fios elétricos?',0),
 ('1b',1,'Mas você sabe por que alguém faria isso?',0.45),
 ('1c',1,'Existem várias teorias sobre esse costume.',0.4),
 ('2a',2,'Uma delas diz que os tênis eram usados por gangues para marcar território.',0.45),
 ('3a',3,'Outra teoria afirma que eles poderiam indicar lugares onde drogas eram vendidas.',0.45),
 ('4a',4,'Mas também existe uma explicação muito mais simples:',0.5),
 ('4b',4,'algumas pessoas fazem isso por brincadeira, depois de perder uma aposta ou simplesmente para deixar uma marca no bairro.',0.25),
 ('5a',5,'Em alguns lugares, os tênis também são colocados em homenagem a alguém que morreu.',0.5),
 ('6a',6,'E sabe o mais curioso?',0.5),
 ('6b',6,'Apesar de tantas histórias, não existe um significado universal comprovado para esses tênis.',0.35),
 ('6c',6,'Ou seja, aquele par que você viu pendurado pode esconder uma história… ou simplesmente ser resultado de uma brincadeira.',0.4),
 ('6d',6,'Da próxima vez que passar por um, você vai olhar duas vezes.',0.45),
]
FIM_NARRACAO = 58.5   # a narração ocupa o vídeo inteiro (ritmo calmo, com respiros)
CAUDA = 1.4
def monta(wps):
    t = 0.4; out = []
    for id_, cena, txt, gap in linhas:
        t += gap * 1.6
        w = len(txt.split())
        d = w / wps + 0.3 * txt.count(',') + 0.4 * (txt.count('.') + txt.count('…') + txt.count(';')) + 0.25 * txt.count(':') + 0.4 * txt.count('?')
        out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
    return out, t
lo, hi = 1.5, 4.0
for _ in range(60):
    WPS = (lo + hi) / 2
    out, t = monta(WPS)
    if t > FIM_NARRACAO: lo = WPS
    else: hi = WPS
print('ritmo', round(WPS, 2), 'palavras/s')
dur = round(t + CAUDA, 2)
json.dump(dict(titulo='Tênis no fio', duracao=dur, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for o in out: print(o['id'], o['inicio'], o['fim'], o['texto'][:50])
print('duração', dur, 'palavras', sum(len(o['texto'].split()) for o in out))
