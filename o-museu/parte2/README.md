# O Museu que Apagou um Funcionário da História — Parte 2

Animação vertical 1080×1920, 30 fps, **5 min 57 s** (356,8 s), sem áudio, no padrão visual cinema (`ESTILO.md`).
É a continuação direta da Parte 1: o mesmo segurança e o mesmo museu, às 3h33.

## Arquivos
- `museu2_com_legenda.mp4`: vídeo com legendas (1–2 palavras por vez), sem áudio.
- `museu2_sem_legenda.mp4`: vídeo limpo, sem áudio.
- `museu2.srt`: legendas sincronizadas.
- `PROMPT_NARRACAO_E_SOM.md`: narração fala a fala com tempos, direção de voz, música e efeitos.

## Duração
O roteiro pedia cerca de 6 minutos. Com as 91 falas lidas na íntegra e na ordem do texto, o tempo natural ficou em 5:57.

## Cenas
| Cena | Início | O que acontece |
|---|---|---|
| 1 — A decisão | 00:00 | A porta se abre devagar. Ele arrasta a mesa contra ela, pega a lanterna, corre e desce até o arquivo. |
| 2 — A pasta com seu nome | 00:18 | As lâmpadas falham no arquivo. Ele encontra a pasta com seu nome: a foto de 1984 com o mesmo rosto, o relatório e o bilhete. |
| 3 — Alguém no corredor | 01:19 | Três batidas. Ele apaga a lanterna e se esconde. Um vulto alto e deformado atravessa o corredor, para, vira a cabeça e some. |
| 4 — Os objetos dos desaparecidos | 01:39 | A pasta CONFIDENCIAL com relatórios de várias décadas e a planta em que a SALA 17 aparece depois. Vitrines com relógios, crachás, fotos (uma com o rosto riscado), roupas e carteiras. |
| 5 — A figura no monitor | 02:21 | O rádio liga sozinho. No monitor, a figura está atrás da cadeira. Ele vira e não há ninguém. A figura aponta a gaveta, onde está a fita "Último turno — 1984". |
| 6 — A gravação de 1984 | 03:14 | Imagem de fita antiga: o segurança de 1984, a porta da Sala 17 aberta, ele vai até lá, olha e aponta para a câmera. Vêm o 1984 no canto, os dois relógios no mesmo horário e o rosto atual na gravação. |
| 7 — A cláusula do contrato | 04:11 | Ele arranca a fita e corre de volta. A porta continua bloqueada. O contrato tem a cláusula marcada, e há a foto do novo segurança chegando. |
| 8 — O novo segurança | 04:56 | No monitor da recepção, um homem com mochila diante do balcão levanta o rosto: é igual a ele. O rádio fala, as telas e as luzes falham. |
| 9 — O gancho | 05:21 | A câmera da recepção apaga. O rosto dele aparece iluminado só pelo rádio, e a porta da Sala 17 começa a abrir para a escuridão. |
| Escolha | 05:28 | A porta escura fica ao fundo, com as opções 1 e 2 e "COMENTE 1 OU 2". |

## Observações
- **Nome na pasta:** o protagonista não tem nome na história. Por isso a etiqueta da pasta mostra a mesma foto 3×4 do crachá dele e um nome manuscrito ilegível.
- **Relógios:** todos são analógicos, sem números.
- **Textos na tela:** só os pedidos no roteiro: 1984, o bilhete, CONFIDENCIAL, SALA 17, "Último turno — 1984", a cláusula, os anos dos relatórios e as opções finais.

## Projeto
- `projeto2d/tempos2.py` gera `episodios/ep02/tempos.json`.
- Cenários novos estão em `projeto2d/cenarios/arquivo.js`; os planos, em `projeto2d/episodios/ep02/cenas/cenas.js`.
- Renderizar: `node render.js --ep ep02 --legendas 0|1`.
