# Ansiedade — cada um reage de um jeito

Animação vertical (1080×1920, 30 fps, **1:23.5** — sincronizado com a narração gravada (1:21.7)), comédia adulta educativa no estilo próprio da casa (cabeças redondas brancas, luz de cinema, cortes a cada ~2 s).

## Entregas
- `ansiedade_com_legenda.mp4` — com legendas queimadas (1–2 palavras)
- `ansiedade_sem_legenda.mp4` — sem legendas
- `ansiedade.srt` — legenda separada
- `PROMPT_NARRACAO_E_SOM.md` — narração com timecode, voz, música e efeitos

Os vídeos não têm áudio.

## Elenco (um personagem por reação)
| Reação | Personagem | Visual | Ambiente / luz |
|---|---|---|---|
| Não dorme | Beto | pijama azul listrado, cabelo arrepiado, olheiras | quarto azul às 3h, luar |
| Perde a fome | Clara | blusa lilás, cabelo castanho no ombro | jantar quente, luminária pendente |
| Come toda hora | Dudu | moletom laranja, cabelo cacheado, barba | cozinha com luz fria da geladeira + sala com brilho da TV |
| Não para quieto | Teto | ruivo espetado, óculos, camisa verde | escritório com sol de fim de tarde |
| Some | Nina | moletom cinza com capuz, franja preta | quarto roxo escuro, luz do celular |
| Trava | Seu Otávio | grisalho, bigode, camisa social e gravata | vazio azul-petróleo com duas portas |

## Roteiro visual
1. **0–5,2 s** — passadas rápidas pelos cômodos de um prédio em corte. Texto: "A ansiedade não é igual para todo mundo."
2. **5,2–29,1 s** — Beto às 3h: fecha os olhos, eles se abrem de novo, balões de pensamento (vergonha, calendário, conta, tempestade) enchem o quarto. Uma sirene mostra o alerta e o sono é bloqueado. Clara mexe na comida; um raio-x mostra o estômago se fechando, raios de estresse o apertam e o medidor de fome esvazia.
3. **29,1–40,7 s** — Dudu abre a geladeira e pega petisco atrás de petisco. No sofá, come preocupado; o cérebro acende (coração e estrela = conforto e recompensa), depois apaga e a nuvem volta.
4. **40,7–50,7 s** — Teto: a perna quica, ele levanta num pulo, anda de um lado pro outro, torce as mãos, rói as unhas, os ombros viram molas e ele arruma tudo freneticamente.
5. **50,7–62,5 s** — Nina: o celular vibra, ela puxa o capuz; as notificações viram monstros e se aproximam. Ela vira o celular e some debaixo do cobertor.
6. **62,5–68,3 s** — Seu Otávio entre duas portas, dezenas de opções girando; ele trava, congela e aparece o "carregando".
7. **68,3–83,5 s** — a câmera se afasta e revela todos no mesmo prédio, cada um com seu ícone. As janelas acendem em sequência e o céu clareia. Texto final: "A ansiedade pode ter muitas formas. Você não precisa enfrentar tudo sozinho."

## Como renderizar
```
cd projeto2d
python3 tempos.py   # tempos medidos na narração gravada (com âncoras por palavra)
node render.js --ep ep01 --legendas 1 --out build/com.mp4
node render.js --ep ep01 --legendas 0 --out build/sem.mp4
python3 legendas.py ep01 build
```
