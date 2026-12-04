# A última mensagem (animação emocional vertical, 72,4 s, 1080×1920)

Vídeo no padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- legendas em blocos curtos com a palavra-chave em amarelo.

A luz vai da noite fria do quartel ao calor da vela e da árvore de Natal. As lembranças aparecem em tom sépia.

## Arquivos
- `mensagem_com_legenda.mp4`: legendas queimadas no vídeo, sem áudio.
- `mensagem_sem_legenda.mp4`: versão limpa, sem áudio.
- `mensagem.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 1`.
  - Gerar tempos: `python3 tempos.py`.
  - Gerar `.srt`: `python3 legendas.py ep01 build`.

## Personagens
- **Lucas (19 anos):** cabelo preto bem curto, olhos castanhos, magro e atlético. Usa o uniforme camuflado verde do Exército em todas as cenas, sempre com o mesmo rosto.
- **Pai:** camisa xadrez vermelha, bigode e têmporas grisalhas. Aparece só nas lembranças e no porta-retrato.
- **Mãe:** cabelo preso em coque, cardigã lilás e avental.
- **Lucas criança:** aparece nas lembranças.

## Cenas
1. **Natal longe de casa (0–6,4 s).**
   - A cidade aparece iluminada na noite de Natal, com fogos ao longe; a câmera desce do céu até a árvore da praça.
   - Corta para o alojamento vazio: Lucas, sozinho no banco, olha a foto da família enquanto a câmera se aproxima devagar.
2. **A mensagem (6,4–24,2 s).**
   - O celular acende no banco e chega uma notificação de número desconhecido. A mensagem aparece em barras cinzas, sem texto.
   - Ele vai até a janela e olha a estrela. Close no olho, com a estrela refletida e os olhos marejados.
   - Ele sorri ao reconhecer o jeito do pai.
   - Liga para o pai, ninguém atende, e ele abaixa o celular preocupado.
3. **A bicicleta (24,2–33,4 s).**
   - Dias depois, no alojamento de dia, chega a segunda mensagem.
   - Lembrança em sépia: o pai conserta a bicicleta virada enquanto o pequeno Lucas sorri.
   - Lucas sorri para o celular; a câmera se afasta e a luz esfria aos poucos.
4. **A ligação (33,4–38,6 s).**
   - Chamada recebida da mãe; ele atende assustado.
   - A mãe chora na cozinha.
   - Ele arruma a mochila às pressas e viaja de ônibus pela estrada à noite.
5. **A fotografia (38,6–51,9 s).**
   - Lucas entra em casa e vê a foto do pai ao lado de uma vela.
   - A fita de luto só aparece depois do "Foi então que descobriu". A mãe o abraça chorando e ele fica em choque.
   - Lembrança em sépia: o pai, sozinho à mesa da cozinha, digita as mensagens com um sorriso.
   - Lucas relê as mensagens, com lágrimas.
6. **A carta (51,9–63,8 s).**
   - Na garagem, Lucas encontra um envelope sobre a bicicleta antiga.
   - Close na carta (só traços, sem texto legível).
   - Lembrança: o pai ensina Lucas a andar de bicicleta, solta o banco e comemora.
   - Lucas lê e chora, depois abraça a carta.
7. **A última despedida (63,8–72,4 s).**
   - Ele coloca o retrato do pai ao lado da árvore de Natal e olha a estrela pela janela.
   - A câmera se afasta e revela a bicicleta antiga ao lado da árvore; o vídeo termina em fade.

## Observações
- **Duração:** o vídeo tem 72,4 s em vez de cerca de 60 s, porque a narração tem 173 palavras. Num ritmo emocional natural (~3 palavras por segundo, com pausas), ela dura cerca de 69 s. Para caber em 60 s seria preciso acelerar a fala.
- **Sem áudio:** como nos vídeos anteriores, os arquivos não têm som. A narração, a trilha e os efeitos sonoros estão descritos no prompt.
