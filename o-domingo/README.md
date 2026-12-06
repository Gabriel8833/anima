# Domingo à noite (cinematográfico e nostálgico, vertical, 75,9 s, 1080×1920)

Um jovem passa a noite de domingo em casa, com aquela mistura de vazio, saudade, tranquilidade e conforto. Segue o padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca.

A paleta e a luz:
- azul-escuro e roxo suave, com o laranja das janelas acesas;
- a luz azul da TV, a do celular e a do abajur;
- reflexo nos vidros, cortinas mexendo com o vento e varal de luzinhas;
- grão de filme e vinheta.

## Arquivos
- `domingo_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `domingo_sem_legenda.mp4`: sem legendas e sem áudio.
- `domingo.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, indicação da música ("Swing Lynn", Harmless, a inserir na edição), sons do cenário e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Personagem
**O jovem:** cabelo preto bagunçado, moletom cinza largo com capuz, calça de moletom azul-marinho e meias brancas. Usa fones de ouvido na cena da música. É o mesmo visual do começo ao fim.

## Cenas
1. **A rua (0–5 s).** Rua residencial ao anoitecer, céu entre azul e roxo e as primeiras luzes acesas. Uma pessoa caminha devagar pela calçada, as árvores balançam com a brisa e a câmera avança lentamente.
2. **O quarto (5–9,5 s).** Ele está deitado olhando o teto, com a luz azul da TV no rosto e o relógio de parede marcando 21h30. A câmera se aproxima devagar.
3. **Pela janela (9,5–16,4 s).**
   - A vista: os prédios e as casas acendendo as luzes uma a uma, uma TV piscando numa janela distante e um carro passando lá embaixo.
   - Ele em pé na janela, observando em silêncio.
4. **Os fones e o vazio (16,4–31,3 s).**
   - Deitado com os fones, os dedos batucando no ritmo.
   - No "vazio", a câmera se afasta até ele ficar pequeno no quarto escuro.
   - No "domingo se despedindo", a última faixa de luz some atrás dos telhados e os pássaros voltam para casa.
5. **O celular (31,3–37,9 s).** Ele pega o celular, rola a galeria de fotos antigas e abre a foto dos amigos no pôr do sol, depois a da família. O rosto, iluminado pela tela, esboça um sorriso pequeno e os olhos marejam.
6. **As lembranças (37,9–46,5 s).** Com cor desbotada e quente, bordas claras, vazamentos de luz e transições que se dissolvem em luz:
   - crianças brincando na rua à tarde;
   - a família reunida na mesa;
   - amigos de bicicleta;
   - o pôr do sol de verão na praia.
7. **A janela (46,5–52,5 s).** Ele está sentado perto da janela, com a cortina balançando e as luzes da cidade lá fora. A câmera se aproxima devagar.
8. **Segunda-feira (52,5–57,5 s).** O relógio correndo, o zíper da mochila fechando e o despertador sendo programado. Ele olha para tudo e volta a olhar a janela.
9. **O fim (57,5–75,9 s).** Deitado de novo, com um pequeno sorriso melancólico, enquanto a câmera se afasta do quarto. Lá fora, só a janela dele está acesa no meio da rua silenciosa, e tudo se dissolve lentamente para o preto.

## Observações
- **Duração:** 75,9 s. A narração tem 175 palavras e precisa de um ritmo calmo, então foi cronometrada de 0,9 s a 71,9 s. Os 4 s finais são o fade para o preto com a música continuando. Em 60 s, a voz teria de ser acelerada e perderia o clima.
- **Música:** o vídeo não tem áudio. "Swing Lynn" (Harmless) entra na edição, com as indicações de volume do prompt. Use uma versão licenciada na plataforma.
- **Texto na tela:** não há. O relógio é de ponteiros, as fotos do celular são só desenhos e o despertador não tem números.
- **Sincronia:** o prompt marca o início de cada frase. Gere frase por frase ou ajuste a velocidade da voz. Se mandar o áudio pronto, eu reajusto o vídeo em cima dele.
