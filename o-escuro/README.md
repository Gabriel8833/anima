# Por que corremos quando apagamos a luz? — animação de comédia (60 s)

Animação vertical 1080×1920, 30 fps, **60,0 s exatos**, no padrão visual cinema (`ESTILO.md`): personagens iluminados pela cena com sombras, profundidade de campo, bloom, poeira, gradação de cor e cortes rápidos.

## Arquivos
- `escuro_com_legenda.mp4`: vídeo com legendas (1–2 palavras por vez), sem áudio
- `escuro_sem_legenda.mp4`: vídeo limpo, sem áudio
- `escuro.srt`: legendas sincronizadas
- `PROMPT_NARRACAO_E_SOM.md`: narração fala a fala com tempos, direção de voz, música e efeitos

## Cenas
| Cena | Tempo | Ação |
|---|---|---|
| 1 | 00:00–00:12 | Passeio tranquilo, clique no interruptor, olhos arregalam, pernas em "roda"; corredor vira pista de 100 m |
| 2 | 00:12–00:15,8 | Corre olhando para trás com uma sombra monstruosa; revelação: cadeira com roupas |
| 3 | 00:15,8–00:26 | Central de controle do cérebro: apagão, botão ALERTA!, pânico; imagem congelada; predadores imaginários |
| 4 | 00:26–00:37 | Ancestral pré-histórico vê olhos nos arbustos e foge; transição para o rapaz moderno na mesma corrida |
| 5 | 00:37–00:52 | Corredor vira filme de terror; criança de 8 e vovô de 80 correndo; o copo d'água; pulo na cama, casulo e a sombra que era a mochila |
| 6 | 00:52–01:00 | Ofegante, olha sério; tela dividida (correndo x andando calmo); olhar desconfiado final |

O único texto na tela é o botão **ALERTA!**, pedido no roteiro (fora as legendas da versão com legenda).

## Projeto
- `projeto2d/tempos.py` → `episodios/ep01/tempos.json` (ajusta o ritmo para fechar em 60 s)
- `projeto2d/cenarios/escuro.js`: corredor, pista, sombras-monstro, central do cérebro, noite pré-histórica, quarto
- `projeto2d/episodios/ep01/cenas/cenas.js`: planos sincronizados fala a fala
- Render: `node render.js --legendas 0|1`
