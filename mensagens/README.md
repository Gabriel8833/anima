# Três tipos de pessoas quando recebem mensagem

Animação vertical (1080×1920, 30 fps, 1:18), no estilo da casa (`ESTILO.md`): luz de cinema, sombras, profundidade de campo, cortes a cada ~2 s, legendas de 1–2 palavras.

- `mensagens_com_legenda.mp4` / `mensagens_sem_legenda.mp4` — vídeos sem áudio.
- `mensagens.srt` — legendas.
- `PROMPT_NARRACAO_E_SOM.md` — narração com timecode, voz, música e SFX.
- `projeto2d/` — código (motor Canvas 2D + Playwright + ffmpeg).

Personagens: Caio (camiseta vermelha, responde na hora), Tiago (óculos, camiseta azul, inseguro), Juca (camiseta larga, cabelo bagunçado, distraído).

Renderizar: `cd projeto2d && bash build/run.sh`, depois concatenar `build/l1.txt` / `build/l0.txt` com ffmpeg e `python3 legendas.py ep01 build`.
