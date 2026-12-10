# gera episodios/ep01/tempos.json — narração de "Versões" (humor leve, exatamente 60 s, cortes no compasso de 125 BPM)
import json
WPS = 2.9
BAR = 4 * 60 / 125   # um compasso da música (1,92 s)
# (id, cena, texto, palavras faladas (None = conta o texto), pausa antes)
linhas = [
 ('1a', 1, 'É engraçado como você pode ser várias pessoas sem perceber.', None, 0),
 ('1b', 1, 'Em casa, você é praticamente um animal selvagem.', None, 0.4),
 ('1c', 1, 'Anda descalço, conversa sozinho e abre a geladeira pela décima vez esperando encontrar algo novo.', None, 0.3),
 ('2a', 2, 'Na rua, você vira outra pessoa.', None, 0.6),
 ('2b', 2, 'Coloca uma expressão séria, anda como se tivesse uma reunião importante e finge que não viu alguém conhecido.', None, 0.3),
 ('3a', 3, 'Com seus amigos, você é completamente sem vergonha.', None, 0.6),
 ('3b', 3, 'Mas basta encontrar alguém desconhecido que parece que desaprendeu a falar.', None, 0.4),
 ('4a', 4, 'E quando está sozinho, sua mente vira um universo inteiro.', None, 0.6),
 ('4b', 4, 'Você imagina conversas, cria cenários, ensaia discussões e até ganha discussões que nunca aconteceram.', None, 0.3),
 ('5a', 5, 'Mas talvez a parte mais curiosa seja essa...', None, 0.7),
 ('5b', 5, 'Você não está fingindo ser alguém diferente.', None, 0.5),
 ('5c', 5, 'Todas essas versões são você.', None, 0.4),
 ('5d', 5, 'Só que cada lugar desperta uma delas.', None, 0.4),
]
def dur(txt, n):
    w = n or len(txt.split())
    return w / WPS + 0.1 * txt.count(',') + 0.25 * (txt.count('.') + txt.count('!') + txt.count('?')) - (0.3 if '...' in txt else 0)
out = []; t = 0.5
for id_, cena, txt, n, pausa in linhas:
    t += pausa; d = dur(txt, n)
    out.append(dict(id=id_, cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = 60.0
json.dump(dict(titulo='Versões', duracao=total, final=total, bpm=125, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], '  compasso', round(l['inicio'] / BAR, 2))
print('fim da fala', out[-1]['fim'], 'total', total)
