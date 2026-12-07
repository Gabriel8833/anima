# O peso de ser mulher (sensível e humano, vertical, 88,9 s, 1080×1920)

Uma mulher comum, de ~35 anos, e tudo o que o mundo espera dela. Segue o padrão visual novo (veja `../ESTILO.md`): camadas com profundidade e desfoque, personagens de cabeça branca. A luz começa fria e urbana (azul, cinza, roxo) e termina quente e natural na praia ao amanhecer, com grão de filme e vinheta.

## Arquivos
- `mulher_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `mulher_sem_legenda.mp4`: sem legendas e sem áudio.
- `mulher.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, indicação da música ("Louise", a inserir na edição), sons do cenário e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D. Renderizar: `node render.js --legendas 0`. Gerar tempos: `python3 tempos.py`.

## Personagem
- **Ela (~35):** cabelo castanho ondulado (preso em coque no dia a dia, solto à noite e na praia), brincos dourados, batom, blusa clara com mangas azul-acinzentadas, calça escura. Aparece também adolescente (rabo de cavalo, blusa lilás) e mais velha (fios grisalhos, rugas) no espelho.
- **O filho (~7):** camiseta azul com estrela amarela.

## Cenas
1. **O espelho (0–13,1 s).** Ela se arruma: ajeita o cabelo, disfarça uma imperfeição no rosto, a câmera chega aos olhos. Em "Ela precisa ser bonita", o reflexo passa pela adolescente, a jovem adulta e a mulher mais velha.
2. **Ser tudo ao mesmo tempo (13,1–26,7 s).** No escritório, digitando, o celular vibrando; ela quase levanta a mão para falar e desiste. Chega em casa com louça e roupa para lavar. Cozinha com o celular no ombro, respondendo alguém. Ajuda o filho na lição. O relógio corre.
3. **O medo (26,7–40,7 s).** Volta sozinha à noite, segurando a bolsa, olha para trás; um homem ao longe vai na mesma direção; ela apressa o passo e segura o celular. Em casa, tranca a porta e solta o ar. Diante do espelho do quarto, segura um vestido, hesita e troca pela jaqueta.
4. **Os sonhos adiados (40,7–51,0 s).** A foto antiga em tela cheia: ela sorrindo num lugar que sonhava conhecer (balões sobre as montanhas). Sentada na cama, sorri para a foto; o caderno de planos se fecha; ela olha para o teto.
5. **O cansaço invisível (51,0–65,5 s).** No chão, encostada na cama: tira os sapatos, solta o cabelo, os olhos marejam e ela chora em silêncio, limpa o rosto; o celular cheio de mensagens ilumina o rosto. Depois, deitada, enquanto a luz do fim da tarde desaparece.
6. **Ela também merece viver (65,5–83,9 s).** Praia ao amanhecer, roupa confortável, cabelo solto ao vento. Ela sorri, fecha os olhos e a câmera se afasta devagar.
7. **O fim (83,9–88,9 s).** Tela escura com a frase "Ela não precisa ser forte o tempo inteiro."

## Observações
- **Duração:** 88,9 s, e não os ~60 s do brief. A narração tem 166 palavras e precisa de uma voz calma e emocional; ela foi cronometrada de 1,0 s a 81,4 s. Em 60 s a voz teria de passar de 3 palavras por segundo, rápida demais para o tom pedido. Se precisar de 60 s mesmo, me diga quais frases cortar ou resumir.
- **Música:** o vídeo não tem áudio. "Louise" (TV Girl) entra na edição, com as indicações de volume e de sincronia do prompt. Use a versão original licenciada na plataforma.
- **Texto na tela:** só a frase final. O caderno, a foto e o celular não têm palavras nem números, e o relógio é de ponteiros.
- **Sincronia:** o prompt marca o início de cada frase. Gere frase por frase ou ajuste a velocidade da voz. Se mandar o áudio pronto, eu reajusto o vídeo em cima dele.
