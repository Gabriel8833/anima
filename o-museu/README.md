# O segurança do museu — episódio de suspense (parte 1)

Animação vertical 1080×1920, 30 fps, **6 min 28 s** (388,1 s), no padrão visual cinema (`ESTILO.md`).

## Arquivos
- `museu_com_legenda.mp4` — vídeo com legendas (1–2 palavras por vez), sem áudio
- `museu_sem_legenda.mp4` — vídeo limpo, sem áudio
- `museu.srt` — legendas sincronizadas
- `PROMPT_NARRACAO_E_SOM.md` — narração fala a fala com tempos, direção de voz, música e efeitos

## Duração
O roteiro pedia cerca de 6 minutos. Com as 101 falas lidas na íntegra, o tempo natural ficou em 6:28.
A narração não foi alterada.

## Cenas
| Cena | Início | Fim |
|---|---|---|
| 1 — A contratação | 00:01 | 00:52 |
| 2 — O primeiro turno | 00:52 | 01:26 |
| 3 — A estátua | 01:27 | 02:23 |
| 4 — A voz no rádio | 02:23 | 03:10 |
| 5 — A Sala 17 | 03:11 | 04:00 |
| 6 — O arquivo antigo | 04:01 | 04:36 |
| 7 — A revelação | 04:36 | 05:33 |
| 8 — A escolha | 05:33 | 06:28 |

O vídeo termina exatamente na tela de escolha (opções 1 e 2), sem conclusão.

## Projeto
- `projeto2d/tempos.py` → `episodios/ep01/tempos.json`
- `projeto2d/cenarios/museu.js` — museu, sala de segurança, Sala 17, objetos e câmeras
- `projeto2d/episodios/ep01/cenas/cenas.js` — planos sincronizados fala a fala
- Render: `node render.js --legendas 0|1`
