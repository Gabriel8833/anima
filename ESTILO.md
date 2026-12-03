# Padrão de estilo dos vídeos (a partir de 03/12/2026)

Referência enviada pelo usuário: short vertical com cenário estilizado "3D pintado" e legenda palavra por palavra.
Só muda a animação (história, personagens, cenários) de um vídeo para outro. O resto segue este padrão.

## Formato
- Vertical 1080×1920, 30 fps, menos de 100 MB.
- **Narração em português do Brasil mixada no vídeo**, com trilha e efeitos sonoros.

## Visual
- Cenário com aparência 2.5D/3D estilizada: camadas de profundidade (parallax), luz de sol quente, sombras suaves,
  desfoque de profundidade (fundo e primeiro plano desfocados, personagem nítido), céu azul com nuvens volumosas,
  grama e folhagem com textura pintada.
- Personagens simples e expressivos: cabeça branca redonda, olhos grandes, membros finos, roupas com cores fortes.
- Câmera dinâmica: aproximações, travellings laterais, leve tremor nos momentos de impacto.
- Cartões de interface (painel azul-marinho arredondado com detalhes amarelos) **só quando ajudarem a explicar algo**.
- Nada de marca d'água, logotipo, nome ou personagens de outros criadores.

## Legenda queimada no vídeo
- Blocos de 1 a 3 palavras, sincronizados com a fala.
- Fonte grande e grossa, branca, com contorno preto espesso.
- Palavra-chave de cada frase em **amarelo** (#ffd21f).
- Posição: terço inferior da tela (centro em ~y 1240 de 1920).
- Entrada rápida com leve "pop" de escala.

## Entregáveis (inalterados)
- `*_com_legenda.mp4`, `*_sem_legenda.mp4`, `.srt`, `PROMPT_NARRACAO_E_SOM.md`, `README.md`.
- Legenda de postagem com apenas 5 hashtags.

## Áudio da narração
- O ambiente não tem voz brasileira natural (TTS online bloqueado).
- Preferido: o usuário envia o MP3 da narração e o vídeo é cronometrado pelo áudio real.
- Alternativa: voz sintética robótica (espeak-ng) só como guia provisório, a ser trocada depois.
