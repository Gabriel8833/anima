# 7 dias preso dentro de um supermercado

Animação vertical (1080×1920, 30 fps, 1:04.2), aventura cômica infantil no estilo da casa (`ESTILO.md`): luz de cinema, sombras, profundidade de campo, câmera dinâmica, cortes rápidos, legendas de 1–2 palavras. O último quadro é igual ao primeiro, então o vídeo pode rodar em loop sem emenda.

- `supermercado_com_legenda.mp4` / `supermercado_sem_legenda.mp4`: vídeos sem áudio.
- `supermercado.srt`: legendas.
- `PROMPT_NARRACAO_E_SOM.md`: narração com timecode, voz, música e efeitos.
- `projeto2d/`: código (motor Canvas 2D + Playwright + ffmpeg).

Personagens: Teo (~12 anos: cabelo castanho bagunçado, camiseta amarela, bermuda azul, tênis vermelho, mochila verde) e o funcionário (boné e avental vermelhos, bigode).

Cenas:
1. Susto com o chocolate e revelação do supermercado gigante.
2. Corrida com o carrinho e degustação.
3. Fortaleza de biscoito que desaba.
4. Banho de mangueira na jardinagem.
5. Corrida de carrinhos e batida no macarrão.
6. Conversa com o totem de promoção.
7. Portas abrindo e esconderijo no cereal.
8. "Cereal que respira" e volta ao primeiro quadro.

Cada dia começa com uma marca riscada num papelão.

Renderizar: `cd projeto2d && bash build/run.sh`, depois concatenar `build/l1.txt` / `build/l0.txt` com ffmpeg e rodar `python3 legendas.py ep01 build`.
