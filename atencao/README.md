# Pessoas que querem atenção, mas não sabem pedir

Animação vertical (1080×1920, 30 fps, 1:14.6), no estilo da casa (`ESTILO.md`): luz de cinema, sombras, profundidade de campo, cortes a cada ~2 s, legendas de 1–2 palavras.

- `atencao_com_legenda.mp4` / `atencao_sem_legenda.mp4` — vídeos sem áudio.
- `atencao.srt` — legendas.
- `PROMPT_NARRACAO_E_SOM.md` — narração com timecode, voz, música e SFX.
- `projeto2d/` — código (motor Canvas 2D + Playwright + ffmpeg).

Personagens: André (moletom cinza, o indireto), Dudu (camiseta verde, o dos memes), Lipe (camiseta amarela, o "tá tudo bem"), Bruno (camiseta vermelha, o dramático).

Renderizar: `cd projeto2d && bash build/run.sh`, depois concatenar `build/l1.txt` / `build/l0.txt` com ffmpeg e `python3 legendas.py ep01 build`.
