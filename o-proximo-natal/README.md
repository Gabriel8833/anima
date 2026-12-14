# No próximo Natal (56 s)

Animação cinematográfica, melancólica e nostálgica, com tons frios, amarelos envelhecidos e luz suave.

## Arquivos
- `proximo_natal_com_legenda.mp4` — com legendas (1–2 palavras por vez); 1080×1920, 30 fps, 56,0 s, sem áudio.
- `proximo_natal_sem_legenda.mp4` — a mesma versão, sem legenda.
- `proximo_natal.srt` — legendas sincronizadas.
- `PROMPT_NARRACAO_E_SOM.md` — narração com tempos, direção de voz, música e efeitos.
- `projeto2d/` — código da animação (motor Canvas 2D).

## Cenas
1. **0:00–0:06** — Rua de casas com luzes de Natal.
   - Uma janela mostra uma família montando a árvore (o pai ergue o filho para pôr a estrela).
   - Em outra janela, uma senhora sozinha com uma caneca olha a rua.
   - Na calçada passa alguém com sacolas de presente.
2. **0:06–0:11** — Escritório quase vazio na noite de Natal.
   - Relógio de parede analógico, pisca-pisca no vidro, um faxineiro e uma colega indo embora.
   - O trabalhador olha a foto da família no celular e sorri discretamente.
3. **0:11–0:22** — Ceia em família.
   - A câmera passa pelos rostos felizes até a cadeira vazia, com um casaco no encosto e um prato intocado.
   - A viúva olha para a cadeira em silêncio, com os olhos marejados.
4. **0:22–0:33** — Outra casa: pais com o recém-nascido (bocejo, a mãozinha segurando o dedo do pai).
   - Um casal novo de mãos dadas junto à árvore.
   - Avós emocionados; abertura para a família inteira.
5. **0:33–0:46** — Montagem:
   - jovem sozinho vendo os fogos;
   - homem trabalhando enquanto a cidade comemora;
   - foto de família com flash;
   - mãe abraçando o filho;
   - a viúva vendo fotos antigas no celular.
6. **0:46–0:56** — Ano Novo.
   - Fachada com janelas e histórias diferentes; casal de idosos dançando.
   - Ela na sacada, olhando o céu com sorriso discreto e olhos marejados.
   - A câmera se afasta lentamente enquanto os fogos iluminam a cidade.

## Como gerar
```
cd projeto2d
python3 tempos.py
node render.js --legendas 1   # ou 0
python3 legendas.py ep01 build
```
