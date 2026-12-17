# Tipos de alunos na hora da prova

Animação vertical (1080×1920, 30 fps, 1:02.8), comédia escolar no estilo da casa (`ESTILO.md`): luz de cinema, sombras, profundidade de campo, câmera dinâmica, cortes rápidos, legendas de 1–2 palavras. O vídeo começa e termina no mesmo close do Davi, então roda em loop sem emenda.

- `prova_com_legenda.mp4` / `prova_sem_legenda.mp4`: vídeos sem áudio.
- `prova.srt`: legendas.
- `PROMPT_NARRACAO_E_SOM.md`: narração com timecode, voz, música e efeitos.
- `projeto2d/`: código (motor Canvas 2D + Playwright + ffmpeg).

Personagens (uniforme branco com gola colorida e bermuda azul-marinho):
- **Davi**, o desesperado: cabelo preto arrepiado, uniforme amarrotado, gola azul.
- **Rafa**, o confiante: topete loiro arrumado, gola vermelha.
- **Nico**, o chutador profissional: óculos enormes, gola verde.
- **Lia**, a que olha para o teto: maria-chiquinhas ruivas, gola roxa.
- **Beto**, o dorminhoco: cacheado, pálpebras pesadas, gola laranja.
- **Juca**, o que pergunta "é pra entregar?": cabelo tigela, sardas, gola amarela.
- **Professor**: grisalho, óculos, bigode, colete e gravata.

Renderizar: `cd projeto2d && bash build/run.sh`, depois concatenar `build/l1.txt` / `build/l0.txt` com ffmpeg e rodar `python3 legendas.py ep01 build`.
