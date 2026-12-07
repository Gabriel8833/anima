# O peso de ser homem (dramático e humano, vertical, 99,5 s, 1080×1920)

Um pai de família comum, de ~32 anos, que abriu mão dos próprios sonhos para cuidar dos filhos e carrega tudo em silêncio. Segue o padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca.

A luz e a paleta:
- começa fria e escura (azul, roxo, cinza) no quarto, na cozinha, no ônibus e no banheiro;
- esquenta nas cenas com a família (o abraço do filho na sala e no quarto) e no pôr do sol da praça;
- grão de filme e vinheta.

## Arquivos
- `peso_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `peso_sem_legenda.mp4`: sem legendas e sem áudio.
- `peso.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, indicação da música ("Freakin' Out", a inserir na edição), sons do cenário e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Personagens
- **O pai (~32):** cabelo castanho-escuro bagunçado, barba por fazer, olheiras, camiseta cinza-esverdeada gasta, jeans e tênis marrom gasto. É o mesmo visual em todas as cenas; aos ~20, na foto antiga, aparece sem barba, de camiseta mostarda e mochila, sorrindo na frente das montanhas.
- **O filho (~7):** cabelo castanho, camiseta azul com estrela amarela e bermuda cinza.

## Cenas
1. **Os sonhos que ficaram para trás (0–9,5 s).**
   - Ele está sentado na cama do antigo quarto, segurando a foto de quando era jovem.
   - A foto aparece em tela cheia: ele aos 20, de braços abertos na frente das montanhas.
   - Ele dá um pequeno sorriso e abaixa a cabeça.
   - Transição para a mesa da cozinha à noite, coberta de boletos, com ele de mãos na cabeça.
2. **As escolhas (9,5–26,6 s).**
   - Na loja, segura a caixa do videogame, olha, suspira e devolve. Depois vai até o material escolar e pega os cadernos para o filho.
   - Na cozinha, olha o cartão-postal da praia na parede (a viagem que planejava) e põe o dinheiro do aluguel no envelope.
   - No ônibus lotado, exausto, vê a cidade passar pela janela.
   - Chega em casa, cansado, e abre a porta; a luz quente escapa.
3. **O peso invisível (26,6–36,9 s).**
   - Sentado na beirada da cama, ele está com as mãos na cabeça.
   - As notificações de contas vão chegando no celular, uma atrás da outra, e o relógio corre.
   - O rosto, iluminado pela tela, passa da preocupação à angústia, e ele força um sorriso.
4. **O espelho (36,9–47,4 s).**
   - No banheiro, a câmera fica por cima do ombro dele e mostra o reflexo.
   - Ele lava o rosto e respira fundo de olhos fechados.
   - Depois se encara e recompõe a expressão.
5. **Aquilo que ele não conta (47,4–57,6 s).**
   - Na sala, o filho corre e pula no colo dele. Ele sorri de verdade, mas com os olhos cansados.
   - O filho sai correndo e ele fica sozinho, olhando o vazio, enquanto a luz esfria.
6. **Ele também precisa de alguém (57,6–79,3 s).**
   - Sozinho no banco da praça no fim da tarde, ele vê famílias passando em primeiro plano. Abaixa a cabeça e passa a mão no rosto.
   - Closes: as mãos calejadas (com curativo), o tênis gasto (sola descolando) e a foto da família na carteira.
   - Ele levanta o rosto para o céu. Os postes acendem e a câmera se afasta.
7. **O abraço (79,3–94,0 s).**
   - À noite, ele está sentado na cama, de cabeça baixa. O filho entra e o abraça de surpresa.
   - Ele se assusta, depois fecha os olhos e abraça forte, com os olhos marejados.
   - A câmera se afasta devagar.
8. **O fim (94,0–99,5 s).** Tela escura com a frase "Quem cuida de todo mundo também precisa ser cuidado."

## Observações
- **Duração:** 99,5 s, e não os 60 s do brief. A narração tem 201 palavras e precisa de uma voz natural e calma. Ela foi cronometrada de 1,0 s a 92,5 s. Os últimos 5,5 s são a tela com a frase final.
  - Em 60 s, a voz teria de passar de 3,5 palavras por segundo, rápida demais para o tom pedido.
  - Se precisar de 60 s mesmo, me diga quais frases cortar ou resumir.
- **Música:** o vídeo não tem áudio. "Freakin' Out" (Dexter and the Moonrocks) entra na edição, com as indicações de volume e de sincronia com os cortes do prompt. Use a versão original licenciada na plataforma.
- **Texto na tela:** só a frase final. Os boletos, as notificações e as notas não têm números nem palavras, e o relógio é de ponteiros.
- **Sincronia:** o prompt marca o início de cada frase. Gere frase por frase ou ajuste a velocidade da voz. Se mandar o áudio pronto, eu reajusto o vídeo em cima dele.
