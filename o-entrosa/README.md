# Entrosa não (comédia, vertical, 73,3 s, 1080×1920)

Um jovem tenta participar da conversa dos amigos e leva um "entrosa não". Segue o padrão visual (veja `../ESTILO.md`): camadas com profundidade e desfoque e personagens de cabeça branca. Cortes rápidos, zooms nas humilhações, imagem congelada, cores que perdem a saturação com a autoestima e uma imaginação vermelha gritando.

## Arquivos
- `entrosa_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `entrosa_sem_legenda.mp4`: sem legendas e sem áudio.
- `entrosa.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, direção das vozes, música, sons do cenário e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D. Renderizar: `node render.js --legendas 0`. Gerar tempos: `python3 tempos.py`.

## Personagens
- **Zé (protagonista, ~24):** cabelo castanho bagunçado, camiseta verde-água com um carinha sorrindo, jeans e tênis branco.
- **O debochado:** boné vermelho virado para trás e camiseta roxa. É ele quem solta o "entrosa não".
- **A amiga:** cabelo castanho, blusa vermelha. **O amigo:** camiseta azul, sempre com um copo na mão.

## Cenas
1. **O gancho (0–10,4 s).** Os amigos conversam na sala; Zé levanta o dedo para falar e o debochado levanta a mão: "ENTROSA NÃO". Zoom no rosto em choque e um pedaço da alma (um fantasminha) sai voando do peito dele.
2. **A aproximação e a humilhação (10,4–22,9 s).** Zé chega saltitando, escuta, tem a ideia (lampadinha) e manda a piada gesticulando. O debochado se vira devagar, com cara de deboche, levanta a mão e fala "Entrosa não". Zoom rápido no rosto do Zé e a imagem congela: sem cor, com o vidro rachando.
3. **A morte da autoestima (22,9–28,4 s).** O sorriso some, os olhos perdem o brilho e a sala escurece. Um Zé pequenininho sai do peito dele com uma mala, acena com um lencinho e vai embora. Ele fica meio transparente.
4. **O sorriso falso (28,4–33,0 s).** Sorriso enorme e tremendo, suor, e um zoom no rosto em "Nossa, beleza, caralho...". Os amigos seguem conversando.
5. **O funeral e a humilhação pública (33,0–42,7 s).** Velório na chuva: Zé no caixão com uma flor, a foto dele sorrindo no cavalete, velas, e os amigos rindo lá no fundo. Volta à sala: os três gargalham e o debochado aponta. No "PORRA!", ele aparece num palco sob o holofote, com a plateia rindo.
6. **A fuga para o celular (42,7–47,2 s).** No sofá, rolando a tela sem ler nada (close da tela com o polegar), suando, e fazendo cara de "mensagem muito importante".
7. **De boa é o caralho (47,2–61,0 s).** A amiga pergunta. Ele responde "Nada não, só tô de boa", com o olho tremendo. Corta para a imaginação: fundo vermelho com fogo, ele gigante, vermelho, de veia saltando e soltando fumaça, gritando. Dois flashes do rosto "de boa" no meio. No "despejo social", o debochado sai voando.
8. **O móvel da sala (61,0–73,3 s).** Sentado imóvel no sofá, sem expressão. As cores dele vão puxando para as do sofá, o amigo apoia o copo na cabeça dele sem perceber, um abajur desce na cabeça e a câmera se afasta até ele virar parte da decoração.

## Observações
- **Duração:** 73,3 s, um pouco mais que o ~1 minuto do brief. A narração tem 184 palavras; mesmo com voz de comédia rápida (cerca de 3,3 palavras por segundo), ela vai de 0,8 s a 70,3 s. Para 60 s, me diga quais frases cortar.
- **Bocas:** as falas entre aspas e as falas finais mexem a boca dos personagens nos tempos do prompt (aproximado, sem o áudio). Se você mandar a narração pronta, eu reajusto em cima dela.
- **Texto na tela:** nenhum além das legendas. A tela do celular só tem blocos, sem letras.
- **Áudio:** o vídeo não tem som. Música e efeitos estão no prompt.
