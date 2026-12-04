# 25 anos (animação emocional vertical, 65,4 s, 1080×1920)

Vídeo no padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- legendas em blocos curtos com a palavra-chave em amarelo.

A luz vai do azul frio da madrugada ao dourado da manhã.

## Arquivos
- `25_anos_com_legenda.mp4`: legendas queimadas no vídeo, sem áudio.
- `25_anos_sem_legenda.mp4`: versão limpa, sem áudio.
- `25_anos.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 1`.
  - Gerar tempos: `python3 tempos.py`.
  - Gerar `.srt`: `python3 legendas.py ep01 build`.

## Personagem
Jovem de 20 anos, com a mesma aparência em todas as cenas:
- cabelo preto curto e bagunçado, olhos castanhos e olheiras de cansaço;
- corpo magro;
- camiseta preta, calça jeans e tênis simples.

## Cenas
1. **O medo do futuro (0–17,3 s).**
   - Madrugada: ele está sentado na beira da cama, olhando para o teto, só com a luz azul do celular. A câmera se aproxima devagar do rosto, e o olhar desce triste.
   - No "18, 19, 20 anos" entra um close no relógio de parede com os ponteiros acelerando.
   - Depois, dias e noites passam rápido pela janela, com luz e sombra correndo pelo quarto, enquanto ele continua imóvel na cama.
2. **A comparação (17,3–27,9 s).**
   - O celular em close mostra posts ilustrados, sem texto, no ritmo das palavras: carro novo com confete, emprego com crachá, viagem à praia e família com casa e chave. O polegar desliza a cada post.
   - Cortes para o rosto iluminado pela tela, cada vez mais triste.
   - No "O que eu estou fazendo da minha vida?" ele abaixa o celular e olha para o nada.
3. **A pressão (27,9–34,4 s).** Na mesa com livros, caderno e contas, cada ação acompanha uma palavra:
   - estuda;
   - digita no notebook;
   - põe moedas num pote quase vazio;
   - pensa com o lápis no queixo;
   - olha para o relógio;
   - esfrega o rosto de cansaço.

   A luminária quente contrasta com o quarto frio, e a câmera gira devagar.
4. **A sensação de estar atrasado (34,4–41,6 s).**
   - Deitado no escuro, ele está de olhos abertos.
   - Em seguida, numa cidade em ritmo acelerado, a multidão passa com rastros de movimento enquanto ele quase não sai do lugar.
   - Folhas de calendário voam, sem números, e dias e noites piscam no céu.
5. **A reflexão (41,6–53,1 s).**
   - Ele aparece de costas, sentado perto da janela antes do amanhecer.
   - A câmera vai para "fora" da janela: o sol nasce e esquenta o rosto dele. A expressão passa de preocupação a calma; ele fecha os olhos, respira e sorri.
   - O plano aberto mostra o quarto tomado de luz dourada, com feixes e poeira no ar.
6. **O final (53,1–65,4 s).**
   - Manhã: ele acorda e se espreguiça, arruma a cama, calça o tênis e sai pela porta cheia de luz.
   - Na rua, caminha em direção ao sol.
   - A câmera abre para um plano amplo, com o personagem pequeno caminhando na luz da manhã, e o vídeo termina em fade.

## Observações
- **Duração:** o vídeo tem 65,4 s em vez de cerca de 60 s, porque a narração tem 159 palavras. Num ritmo emocional natural (~3 palavras por segundo, com pausas), ela dura cerca de 62 s. Para caber em 60 s seria preciso acelerar a fala.
- **Sem áudio:** como nos vídeos anteriores, os arquivos não têm som. A narração, a trilha e os efeitos sonoros estão descritos no prompt.
