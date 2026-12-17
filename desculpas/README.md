# Tipos de pessoas quando querem pedir desculpas

Animação vertical (1080×1920, 30 fps, 1:11.4), no estilo da casa (`ESTILO.md`): luz de cinema, sombras, profundidade de campo, cortes a cada ~2 s, legendas de 1–2 palavras.

- `desculpas_com_legenda.mp4` / `desculpas_sem_legenda.mp4` — vídeos sem áudio.
- `desculpas.srt` — legendas.
- `PROMPT_NARRACAO_E_SOM.md` — narração com timecode, voz, música e SFX.
- `projeto2d/` — código (motor Canvas 2D + Playwright + ffmpeg).

Personagens: Nando (camiseta azul listrada — abertura, o que espera e o final), Guto (boné, camiseta laranja — "E aí, beleza?"), Marcos (polo lilás, cabelo com gel — "Foi mal se você se sentiu assim"), Fê (loiro, camisa verde-menta — o que ensaia). Os outros: Carol, Léo e Bia.

Renderizar: `cd projeto2d && bash build/run.sh`, depois concatenar `build/l1.txt` / `build/l0.txt` com ffmpeg e `python3 legendas.py ep01 build`.
