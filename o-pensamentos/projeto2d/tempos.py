# gera episodios/ep01/tempos.json — narração de "E se todos os pensamentos aparecessem escritos acima das cabeças?"
# voz masculina adulta, natural, cinematográfica. Cada cena ocupa a janela de tempo pedida no roteiro (9:30 no total).
import json
JANELAS = {1: (0, 70), 2: (70, 120), 3: (120, 190), 4: (190, 255), 5: (255, 325), 6: (325, 395), 7: (395, 515), 8: (515, 570)}
linhas = [   # (id, cena, texto, pausa extra antes)
 ('1a',1,'Imagine acordar num mundo onde nada mais pode ser escondido.',0),
 ('1b',1,'Onde cada pensamento, cada vontade, cada pequena mentira aparece escrita bem em cima da cabeça das pessoas.',0),
 ('1c',1,'O motorista do ônibus sorri para os passageiros... mas, lá em cima, está escrito que ele só quer chegar em casa e tirar o sapato.',0),
 ('1d',1,'A moça da padaria agradece com toda a educação, enquanto pensa que, se mais alguém pedir pão bem moreninho, ela desiste da profissão.',0),
 ('1e',1,'O homem de terno, sério, apressado, importante... está se perguntando se deixou o ferro de passar ligado.',0),
 ('1f',1,'Por fora, todo mundo parece tranquilo. Por dentro, cada pessoa está travando uma pequena guerra.',0),
 ('1g',1,'E, no meio dessa multidão, existe um rapaz chamado Lucas.',0.4),
 ('1h',1,'Vinte e quatro anos, fone no ouvido, café na mão... e a sensação de que hoje existe alguma coisa muito estranha no ar.',0),
 ('2a',2,'Era uma terça-feira comum. Lucas esperava o ônibus no mesmo ponto de sempre, quando viu a primeira frase.',0),
 ('2b',2,'Em cima da cabeça de uma senhora, flutuando no ar, estava escrito: "Será que eu desliguei o gás?"',0),
 ('2c',2,'Ele esfregou os olhos. Olhou de novo. A frase continuava lá.',0.3),
 ('2d',2,'E então vieram outras. Em cima do estudante, do entregador, do casal discutindo baixinho no canto.',0),
 ('2e',2,'Ninguém mais parecia perceber. Só ele.',0),
 ('2f',2,'Lucas tinha acabado de descobrir que conseguia ler os pensamentos das pessoas.',0),
 ('2g',2,'E, por alguns segundos, achou que aquilo era o melhor presente que alguém poderia receber.',0),
 ('3a',3,'No começo, foi divertido. Muito divertido.',0),
 ('3b',3,'No ônibus, o rapaz que cantarolava baixinho estava, na verdade, se imaginando como o vocalista de uma banda famosa, num estádio lotado.',0),
 ('3c',3,'No elevador, todo mundo ficou em silêncio absoluto... mas três pessoas pensavam exatamente a mesma coisa: "Quem foi que soltou isso?"',0),
 ('3d',3,'No escritório, o chefe abriu a reunião dizendo que a equipe era uma família.',0),
 ('3e',3,'Em cima da cabeça dele: "Se eles soubessem quanto eu ganho..."',0),
 ('3f',3,'A colega que elogiou a apresentação pensava que ela mesma teria feito muito melhor.',0),
 ('3g',3,'E o estagiário, que concordava com tudo balançando a cabeça, só conseguia pensar no almoço.',0),
 ('3h',3,'Lucas segurava o riso. Era como assistir a um programa de comédia que só ele conseguia ver.',0),
 ('3i',3,'Mas, aos poucos, ele percebeu outra coisa: aquele poder mostrava tudo aquilo que as pessoas nunca teriam coragem de contar.',0.3),
 ('4a',4,'E nem tudo o que as pessoas escondem é engraçado.',0),
 ('4b',4,'Naquela noite, Lucas jantou com Marina, sua namorada. Ela falava do dia, ria das próprias histórias, mexia no cabelo como sempre fazia.',0),
 ('4c',4,'Mas ele não conseguia prestar atenção no que ela dizia. Só no que ela pensava.',0),
 ('4d',4,'"Será que ele ainda gosta de mim como antes?"',0.3),
 ('4e',4,'"Ele anda tão distante..."',0),
 ('4f',4,'"Talvez eu esteja exagerando de novo."',0),
 ('4g',4,'Cada frase era como uma pedra caindo dentro do peito dele.',0.3),
 ('4h',4,'Lucas sorria, respondia com poucas palavras e ficava esperando a próxima frase aparecer. Como quem procura uma prova.',0),
 ('4i',4,'Marina percebeu que ele estava longe. E, em cima da cabeça dela, surgiu a última frase da noite: "Acho que estou perdendo ele."',0.3),
 ('5a',5,'No domingo, Lucas foi visitar a mãe.',0),
 ('5b',5,'A casa era a mesma de sempre: o portão que rangia, o cheiro de café, as fotos antigas na parede, o sofá com a capa de crochê.',0),
 ('5c',5,'Ela abriu a porta com aquele sorriso de quem esperou a semana inteira por isso.',0),
 ('5d',5,'E foi direto para a cozinha preparar o prato favorito dele, contando as novidades do bairro, perguntando se ele estava se alimentando direito.',0),
 ('5e',5,'Lucas ria. Até que olhou para cima.',0),
 ('5f',5,'"Queria que ele ainda fosse aquele menino que me contava tudo."',0.6),
 ('5g',5,'Ele ficou parado. Lembrou das tardes em que chegava da escola correndo, falando sem parar, mostrando desenhos, contando segredos.',2.0),
 ('5h',5,'Em algum momento, ele cresceu... e parou de contar. E ela nunca reclamou. Só sentiu saudade, em silêncio.',0),
 ('6a',6,'Depois daquele dia, Lucas começou a se afastar de todo mundo.',0),
 ('6b',6,'Ler os pensamentos das pessoas tinha deixado de ser divertido. Era cansativo. Era barulhento. Era assustador.',0),
 ('6c',6,'Ele fechou as cortinas. Parou de responder às mensagens. Os dias foram passando, um igual ao outro.',0),
 ('6d',6,'Mesmo sozinho, as frases não paravam. Os vizinhos, as pessoas na rua, os amigos preocupados. Tudo parecia gritar ao mesmo tempo.',0),
 ('6e',6,'Numa madrugada, sem conseguir dormir, Lucas foi até o banheiro e se olhou no espelho.',0.4),
 ('6f',6,'E percebeu que nunca tinha conseguido ler o próprio pensamento.',0),
 ('6g',6,'Até aquela noite.',0.3),
 ('6h',6,'Acima da cabeça dele, devagar, as letras apareceram: "E se o problema nunca foi o que os outros pensam... mas o que eu não falo?"',3.0),
 ('7a',7,'Na manhã seguinte, Lucas mandou uma mensagem para Marina. Só uma pergunta: "Podemos conversar?"',0),
 ('7b',7,'Eles se encontraram na praça onde tinham se conhecido.',0),
 ('7c',7,'No começo, nenhum dos dois sabia por onde começar. Ficaram em silêncio, olhando as pessoas passarem.',0),
 ('7d',7,'Em cima da cabeça dela, as frases surgiam e sumiam, nervosas. Mas, dessa vez, Lucas decidiu não ler.',0),
 ('7e',7,'Ele olhou nos olhos dela e falou.',0.3),
 ('7f',7,'Contou que andava distante. Que tinha medo de não ser suficiente. Que estava cansado e não sabia explicar por quê.',0),
 ('7g',7,'Marina ficou surpresa. E, pela primeira vez em muito tempo, ela também falou o que sentia.',0),
 ('7h',7,'Disse que tinha medo de estar perdendo ele. Que às vezes se sentia sozinha, mesmo ao lado dele.',0),
 ('7i',7,'Os dois riram, choraram um pouco e perceberam uma coisa simples: estavam sofrendo pelas mesmas coisas, cada um no seu próprio silêncio.',0),
 ('7j',7,'Lucas segurou a mão dela.',0.3),
 ('7k',7,'E foi aí que aconteceu.',0.3),
 ('7l',7,'As frases acima da cabeça de Marina começaram a desbotar, como fumaça indo embora.',0),
 ('7m',7,'Depois, as das pessoas na praça: do pipoqueiro, das crianças, do senhor no banco.',0),
 ('7n',7,'Uma por uma, as palavras foram sumindo, até que o céu da cidade ficou limpo de novo.',0),
 ('7o',7,'O poder tinha ido embora.',0.3),
 ('7p',7,'E Lucas, que antes passava o dia tentando descobrir o que os outros escondiam, finalmente fez algo que tinha esquecido: apenas observar as pessoas. Sem desconfiar. Só estar ali.',0),
 ('7q',7,'Naquela tarde, ele ligou para a mãe. E contou tudo. Ela riu, chorou e disse que ia fazer o prato favorito dele no domingo.',0),
 ('8a',8,'Naquela noite, Lucas parou diante do espelho mais uma vez.',0),
 ('8b',8,'E, por um instante, uma última frase apareceu acima da cabeça dele: "Tomara que amanhã eu consiga ser uma pessoa melhor."',0),
 ('8c',8,'Talvez seja isso que todo mundo pensa, lá no fundo. Uma mãe, um amigo, um desconhecido, um casal voltando para casa.',0.3),
 ('8d',8,'Todo mundo carrega pensamentos que nunca diz em voz alta.',0),
 ('8e',8,'Lucas olhou a cidade pela janela e sorriu.',0.3),
 ('8f',8,'E você... se os seus pensamentos aparecessem agora, escritos acima da sua cabeça, o que as pessoas ao seu redor iriam ler?',0.6),
]
def dur_nat(txt, wps):
    tx = txt.replace('...', '…'); w = len(txt.split())
    return w / wps + 0.15 * tx.count(',') + 0.2 * tx.count(':') + 0.3 * (tx.count('.') + tx.count(';')) + 0.45 * tx.count('…') + 0.25 * tx.count('?')
out = []; resumo = []
for cena, (a, b) in JANELAS.items():
    ls = [l for l in linhas if l[1] == cena]
    ini = a + (1.2 if cena == 1 else 0.7); fim_alvo = b - (7.5 if cena == 8 else 1.0)   # cena 8: tela escurece depois da pergunta final
    base_gap = 0.55
    # acha a velocidade que preenche a janela
    lo, hi = 1.6, 3.4
    for _ in range(40):
        wps = (lo + hi) / 2
        tot = sum(dur_nat(l[2], wps) + base_gap + l[3] for l in ls) - base_gap
        if tot > fim_alvo - ini: lo = wps
        else: hi = wps
    wps = max(2.2, min(2.75, wps))
    tot = sum(dur_nat(l[2], wps) + base_gap + l[3] for l in ls) - base_gap
    sobra = max(0, (fim_alvo - ini) - tot); extra = sobra / max(1, len(ls) - 1)
    t = ini
    for i, (id_, c, txt, pausa) in enumerate(ls):
        if i: t += base_gap + pausa + extra
        d = dur_nat(txt, wps)
        out.append(dict(id=id_, cena=c, inicio=round(t, 2), fim=round(t + d, 2), texto=txt)); t += d
    resumo.append((cena, round(wps, 2), round(extra, 2), round(t, 1), b))
json.dump(dict(titulo='E se todos os pensamentos aparecessem?', duracao=570.0, final=570.0, narracao=out), open('episodios/ep01/tempos.json', 'w'), ensure_ascii=False, indent=1)
for r in resumo: print('cena %d  wps %.2f  pausa extra %.2f  termina %.1f / janela %d' % r)
print('palavras', sum(len(l[2].split()) for l in linhas))
