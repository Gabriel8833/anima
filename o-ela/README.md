# Ela (romântico, delicado e nostálgico, vertical, 60,1 s, 1080×1920)

Memórias de um casal jovem, com clima de filme romântico indie. Segue o padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca.

A paleta e a luz:
- tons quentes de fim de tarde: pêssego, terracota e dourado;
- raios de sol pela janela e poeira brilhando no ar;
- transições que se dissolvem em luz;
- grão de filme sutil e vinheta.

## Arquivos
- `ela_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `ela_sem_legenda.mp4`: sem legendas e sem áudio.
- `ela.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, indicação da música ("My Kind of Woman", a inserir na edição), sons do cenário e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Personagens
Os dois têm o mesmo visual em todas as cenas.
- **Ele (~20):** cabelo castanho-claro levemente bagunçado, camisa azul-acinzentada aberta sobre camiseta branca, calça bege e tênis branco. Olhar carinhoso.
- **Ela (~20):** cabelo castanho longo com franja de lado, blusa listrada creme e azul-marinho, jeans, brinquinhos dourados e sorriso espontâneo.

## Cenas
1. **A sala no fim da tarde (0–15,8 s).**
   - Ela está sentada no banco da janela, enrolando o cabelo no dedo enquanto olha a rua.
   - Ele a observa discretamente do sofá. Ela percebe, vira e sorri; ele desvia o olhar, sorrindo tímido e corado.
   - A câmera se aproxima devagar dos rostos.
2. **A rua arborizada (15,8–27,3 s).**
   - Os dois caminham entre árvores, com folhas caindo; ela conta uma história animada.
   - Ela para e arruma o cabelo com as duas mãos, e depois ri das próprias piadas.
   - Ela o olha em silêncio, com meio sorriso, e ele fica encantado.
3. **O café (27,3–35,2 s).**
   - Ela rouba uma batata do prato dele e ele finge indignação.
   - Ela ri, pisca e faz biquinho para provocar, e os dois caem na risada.
   - Os cortes são suaves, com close-ups.
4. **O sofá (35,2–41,3 s).**
   - Deitados juntos, ela com a cabeça no peito dele, conversando. Ele faz carinho no cabelo dela.
   - Ela levanta o rosto, olha para ele, sorri e volta a deitar.
   - Raios de sol quentes atravessam a janela.
5. **Ela dorme (41,3–47,7 s).**
   - Já no começo da noite, com o abajur aceso, ela dorme no ombro dele, com uma manta no colo.
   - Ele sorri e afasta uma mecha do rosto dela.
   - A câmera se aproxima devagar.
6. **O pôr do sol (47,7–60,1 s).**
   - De mãos dadas, de costas, numa estrada de terra entre campos dourados, com a câmera seguindo por trás.
   - Ela encosta a cabeça no ombro dele, e o vento move o cabelo, o capim e as árvores.
   - A câmera se afasta revelando a paisagem dourada, e tudo se dissolve no fade.

## Observações
- **Duração:** 60,1 s. A narração tem 114 palavras, foi cronometrada de 1,0 s a 56,6 s num ritmo calmo e cabe no minuto do brief.
- **Música:** o vídeo não tem áudio. "My Kind of Woman" (Mac DeMarco) entra na edição, com as indicações de volume do prompt. Use a versão original licenciada na plataforma.
- **Texto na tela:** não há, além das legendas.
- **Sincronia:** o prompt marca o início de cada frase. Gere frase por frase ou ajuste a velocidade da voz. Se mandar o áudio pronto, eu reajusto o vídeo em cima dele.
