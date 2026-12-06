# Casa da vó (humor + emoção, vertical, 66 s, 1080×1920)

O vídeo começa com as situações engraçadas da casa da vó, em que você nunca está com fome, e termina na saudade da infância e num abraço. Segue o padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- câmera dinâmica: cortes rápidos e zooms nas partes engraçadas, câmera lenta nas emocionais.

O cenário é uma cozinha de casa de vó brasileira, montada em camadas:
- meia parede de azulejo com florzinha e piso vermelhão;
- armários verde-menta, cristaleira com paninho de crochê, relógio e pratos de parede;
- janela com cortininha de renda, filtro de barro na pia e panelas no fogão;
- geladeira cheia de ímãs;
- mesa com toalha xadrez vermelha e cadeiras de madeira.

## Arquivos
- `vo_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `vo_sem_legenda.mp4`: sem legendas e sem áudio.
- `vo.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Personagens
- **A vó (~70):** coque grisalho com grampo lilás, óculos, bochechas rosadas, vestido lilás de bolinhas e avental branco de babado. Na lembrança, o cabelo é um pouco mais escuro.
- **O neto (~20):** cabelo castanho-escuro com topete, moletom azul, jeans e tênis branco. Aparece também criança (camiseta amarela com estrela) e adulto (barba curta e camisa cinza-azulada).

## Cenas
1. **A pergunta que nunca acaba (0–11 s).** Ele está largado na cadeira, de barriga estufada, ao lado da pilha de pratos. A vó, no fogão, vira o rosto desconfiada; ele quase passa mal. Ela surge com a panela fumegando, ele olha o prato, olha pra ela e se assusta.
2. **Ela não aceita um não (11–19 s).** Ele balança a cabeça e dá tapinhas na barriga. Ela põe a mão na cintura e aperta os olhos ("comeu pouco, né?"). No interrogatório, uma lâmpada balança em cima dele enquanto ela serve concha atrás de concha e ele tenta impedir, educado.
3. **O pote misterioso (19–27,8 s).** Ela revira a geladeira, com potes voando por cima do ombro, e tira um pote de sorvete antigo com mosquinha. Abre devagar e é feijão. Ela fica orgulhosa; depois de uma pausa cômica, ele recusa e ela fica ofendida, de braços cruzados e com uma nuvenzinha de chuva em cima da cabeça.
4. **As sacolas (27,8–37,5 s).** Na hora de ir embora, ela chega com uma montanha de coisas e entrega tudo no ritmo da narração: três sacolas, o pote de feijão, o bolo, as frutas e o embrulho misterioso. Uma sacola escorrega e a torre quase cai. Ela ainda põe mais um pote em cima e despacha o neto pela porta.
5. **A infância (37,5–44,5 s).** Num dissolve quente, o neto criança na mesma mesa, balançando as perninhas, enquanto ela serve e limpa o cantinho da boca dele com o guardanapo.
6. **O tempo passou (44,5–56,8 s).** O neto adulto, de celular na mão, e ela trazendo o prato. Três flashes de memória (as comidas, as perguntas, a insistência) e ele olha pra ela com carinho. Por um instante, ela vê o menino sentado no lugar dele.
7. **O abraço final (56,8–66 s).** Ele levanta e a abraça demoradamente; ela faz carinho nas costas dele, emocionada, e a câmera se afasta devagar pela cozinha até o fade.

## Observações
- **Duração:** 66 s. A narração tem 206 palavras e foi cronometrada de 0,4 s a 62,8 s, com ritmo ágil na comédia e mais lento no final.
- **Sincronia:** o prompt marca o início de cada frase. Gere frase por frase ou ajuste a velocidade da voz. Se mandar o áudio pronto, eu reajusto o vídeo em cima dele.
- **Sem áudio:** os arquivos não têm som. A narração, a trilha e os efeitos estão no prompt.
