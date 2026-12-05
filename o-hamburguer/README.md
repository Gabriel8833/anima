# Zero dignidade (comédia adulta vertical, 64,7 s, 1080×1920)

Um homem comum perde o hambúrguer no meio do shopping, vira o centro das atenções e ainda escorrega no próprio refrigerante. O vídeo segue o padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- câmera dinâmica com zooms repentinos.

O cenário é o corredor de um shopping, montado em camadas:
- ao fundo, a claraboia e o andar de cima;
- no meio, a praça de alimentação com quiosques;
- na frente, as vitrines, os pilares, as plantas e o piso brilhante;
- gente passando o tempo todo, que para e encara quando a vergonha começa.

## Arquivos
- `hamburguer_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `hamburguer_sem_legenda.mp4`: sem legendas e sem áudio. A frase final aparece na tela nas duas versões, como pede o briefing.
- `hamburguer.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Personagens
- **O cara (~25):** cabelo castanho bagunçado, camiseta laranja, jeans e tênis branco. É o mesmo visual do começo ao fim.
- **Figurantes:** a criança de camiseta turquesa, o casal (camisa azul-clara e vestido vinho), a senhora de coque grisalho, óculos e bolsa, o funcionário da limpeza com rodo e várias pessoas ao fundo.

## Cenas
1. **Passeio tranquilo (0–11,8 s).**
   - Câmera lateral acompanhando o cara, que come e olha as vitrines.
   - Close na mão tremendo sozinha ("a mão resolve parar de funcionar").
   - Plano aberto com ele feliz: toma um gole e dá uns pulinhos.
2. **O hambúrguer cai (11,8–20,2 s).**
   - O lanche escorrega e ele tenta agarrar desesperado.
   - Câmera lenta com o hambúrguer girando no ar.
   - Ele cai de lado e fica se equilibrando... até tombar com o molho para baixo ("SPLAT").
   - "PUTA QUE PARIU!": zoom repentino no rosto, com flash e linhas de impacto. Nessa hora o copo escapa da outra mão.
3. **Todo mundo olhando (20,2–36,7 s).**
   - Ele fica imóvel, encarando o chão, e só os olhos se mexem.
   - A câmera abre e mostra as pessoas encarando.
   - Cortes rápidos: a criança rindo e apontando, o casal parado com a mão na boca, a senhora com cara de julgamento e o funcionário observando de longe.
   - "CARALHO...": ele olha direto para a câmera, indignado, com a veia saltando.
4. **Tentando disfarçar (36,7–46,6 s).**
   - Risadinha falsa, ajeita a camiseta, faz o gesto de "não foi nada" e assobia.
   - Num balão de pensamento, uma miniatura dele surta e chora.
   - Pausa cômica depois de "em paz".
5. **A segunda desgraça (46,6–54,3 s).**
   - Sai andando rápido e olha para trás.
   - Pisa na poça de refrigerante: escorrega, gira os braços e quase cai de costas, sem se machucar. O refrigerante espirra e o casal se afasta assustado.
   - Close no tênis encharcado.
   - Zooms em "PRONTO!" e "FODEU!", e a câmera se afasta com ele derrotado na poça.
6. **O final (54,3–64,7 s).**
   - Sentado no banco, derrotado, ele olha o tênis molhado.
   - Lá longe, o hambúrguer virado e o funcionário passando o rodo.
   - Ele olha para a câmera pedindo ajuda.
   - Cartão final: "30 REAIS DE HAMBÚRGUER, 10 DE REFRIGERANTE E ZERO DIGNIDADE."

## Observações
- **Duração:** 64,7 s. A narração tem 204 palavras e foi cronometrada num ritmo ágil (~4 palavras/s), de 0,4 s a 61,7 s.
- **Sincronia:** como a voz real pode variar, o prompt marca o tempo de início de cada frase. Se a narração gerada ficar mais rápida ou mais lenta, mande o áudio que eu reajusto o vídeo em cima dele.
- **Sem áudio:** os arquivos não têm som. A narração, a trilha e os efeitos estão no prompt.
