# gera episodios/ep01/tempos.json — "Coisas de criança que você ainda faz" (narrador)
# ritmo calibrado pela narração gravada do vídeo anterior (~2,6 palavras/s com pausas)
import json
WPS = 3.0
linhas = [
 ('n1', 1, 'Existem coisas que você fazia quando era criança… e provavelmente continua fazendo até hoje, só que não percebe!', 0),
 ('n2', 2, 'Primeira: andar mais rápido quando apaga a luz.', 0.45),
 ('n3', 2, 'Você pode ter 30 anos, mas basta desligar a luz para sair correndo como se tivesse um demônio atrás de você!', 0.25),
 ('n4', 3, 'Segunda: pisar apenas nas partes específicas do chão.', 0.45),
 ('n5', 3, 'Até hoje tem gente que evita pisar nas linhas do piso como se fosse perder uma vida no videogame.', 0.25),
 ('n6', 4, 'Terceira: olhar para o banco de trás do carro quando está sozinho à noite.', 0.45),
 ('n7', 4, 'Você sabe que não tem ninguém lá… mas vai que, né?', 0.25),
 ('n8', 5, 'Quarta: fingir que está dormindo quando alguém entra no quarto.', 0.45),
 ('n9', 5, 'Você prende até a respiração e vira um ator profissional.', 0.25),
 ('n10', 6, 'Quinta: balançar a perna quando está sentado, sem nem perceber.', 0.45),
 ('n11', 6, 'E quando alguém pede pra parar, parece que você acabou de descobrir que estava fazendo isso.', 0.25),
 ('n12', 7, 'E a última: abrir a geladeira várias vezes esperando que apareça alguma comida nova.', 0.45),
 ('n13', 8, 'Você cresceu, pagou contas, ficou adulto… mas algumas atualizações nunca chegaram!', 0.45),
 ('n14', 8, 'Qual dessas você ainda faz até hoje?', 0.35),
]
def dur(txt):
    reti = txt.count('...') + txt.count('…'); t2 = txt.replace('...', '').replace('…', ' ')
    w = len(t2.split())
    return w / WPS + 0.18 * t2.count(',') + 0.25 * t2.count(':') + 0.35 * reti + 0.12 * (t2.count('.') + t2.count('!') + t2.count('?'))
out = []; t = 0.6
for id_, cena, txt, pausa in linhas:
    t += pausa; d = dur(txt)
    out.append(dict(id=id_, quem='Narrador', cena=cena, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
total = round(t + 1.4, 1)
json.dump(dict(titulo='Criancices', duracao=total, final=total, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for l in out: print(l['id'], l['inicio'], l['fim'], l['texto'][:50])
print('total', total)
