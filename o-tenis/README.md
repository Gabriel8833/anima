# Tênis no fio (curiosidade urbana vertical, 59,9 s, 1080×1920)

Vídeo no padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- luz de cinema: fim de tarde, noite com poste e luz dourada.

O cenário é uma rua de bairro brasileiro com casas coloridas, muros com portão de grade, caixas d'água, antenas, árvores, postes com transformador e quatro fios. Um par de tênis velhos, amarrados pelo cadarço, fica pendurado num deles e balança com o vento.

## Arquivos
- `tenis_sem_legenda.mp4`: versão principal, sem legendas e sem áudio, como pede o briefing.
- `tenis_com_legenda.mp4`: versão extra com legendas queimadas (na parte de baixo, com a palavra-chave em amarelo), caso queira usar.
- `tenis.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Cenas
1. **O mistério (0–12,6 s).**
   - Travelling pela rua no fim da tarde, com um cachorro passando.
   - A câmera sobe até os fios e revela os tênis.
   - Close no cadarço e no desgaste; uma rajada de vento passa com folhas.
   - Um passarinho pousa no fio.
2. **A teoria das gangues (12,6–17,7 s).**
   - À noite, quatro jovens de moletom com capuz conversam baixo numa esquina iluminada pelo poste.
   - Um deles olha para cima e a câmera sobe até os tênis.
   - Nenhum grupo real é representado.
3. **A teoria das drogas (17,7–22,5 s).**
   - Rua vazia à noite, com cone de luz do poste e névoa leve.
   - Cortinas se fecham nas janelas e um carro passa com o farol varrendo a rua; a câmera sobe até os tênis.
   - Só clima de rumor e desconfiança, sem venda ou consumo.
4. **A brincadeira (22,5–32,8 s).**
   - Corte brusco para um dia claro: Dudu joga a moeda, Pedro perde a aposta e põe a mão na cara.
   - Pedro gira o par de tênis pelo cadarço enquanto Dudu aponta para os fios.
   - O arremesso: os tênis passam por cima do fio, se enrolam e ficam pendurados.
   - Gargalhada exagerada e "toca aqui".
5. **A homenagem (32,8–38,6 s).**
   - Luz dourada: um homem (Seu Roberto) olha os tênis.
   - Transição para a foto antiga do amigo nas mãos dele: um jovem de boné vermelho, com o mesmo tênis.
   - Ele olha para cima com os olhos marejados e um sorriso de saudade.
6. **A verdade (38,6–59,9 s).**
   - De volta à rua inicial, a câmera "gira" ao redor dos tênis, com cortes rápidos para a brincadeira, a esquina e a saudade.
   - Close dourado e o arremesso de novo.
   - Um passante passa embaixo e olha duas vezes.
   - Close final nos tênis e a câmera se afasta até mostrar a rua inteira, que vai anoitecendo.

## Observações
- **Duração:** o vídeo tem 59,9 s e a narração ocupa de 0,4 s a 58,5 s (~3,2 palavras/s, com respiros). Cada frase tem tempo de início marcado no prompt; para sincronizar perfeitamente, posicione cada frase no seu tempo.
- **Sem áudio:** os arquivos não têm som. A narração, a trilha e os efeitos sonoros estão no prompt.
