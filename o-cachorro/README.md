# O cachorro (60 s) — animação de comédia adulta

Sem narrador: só diálogos sincronizados com os lábios. Humor de sitcom + absurdo + ácido.

## Arquivos
- `cachorro_com_legenda.mp4` / `cachorro_sem_legenda.mp4` — 1080×1920, 30 fps, 60,0 s, sem áudio.
- `cachorro.srt` — legendas das falas.
- `PROMPT_VOZES_E_SOM.md` — falas com tempos, direção de voz, efeitos e música.
- `projeto2d/` — código (motor Canvas 2D).

## Personagens
- **Diego** — jovem, cabelo bagunçado, camiseta verde, tênis branco (impaciente, sarcástico, azarado).
- **Homem da loja** — barrigudo, careca, bigode, regata e chinelo; fuma na porta da loja de chinelos, indiferente a tudo.
- **Mulher** — coque alto, óculos, bolsa; moralista e inconveniente.
- **Vira-lata** — pálpebra caída, sobrancelha erguida, sorriso torto e uma orelha em pé.

## Cenário
Calçada de bairro cheia de detalhes:
- prédio de azulejo com ar-condicionado pingando;
- portão de enrolar pichado e farmacinha;
- loja de variedades com toldo, arara de chinelos, baldes e boia;
- poste com papéis colados e fios embolados, tênis pendurado no fio;
- orelhão, lixeira, bueiro, chicletes no chão, varal, vasos e pombos.

## Piadas visuais (além dos diálogos)
- O holofote divino no cocô em "exatamente".
- O pombo gigante atravessando em close.
- O latido que sopra a câmera.
- A cara de anjinho do cachorro quando a mulher o defende.
- O "ting" da sola limpa.
- A sacola rolando no silêncio.
- O close extremo do olho tremendo.
- Os chinelos da loja aparecem desde o começo e voltam no fim, na mão do Diego, na perseguição.

## Como gerar
```
cd projeto2d
python3 tempos.py
node render.js --legendas 1   # ou 0
python3 legendas.py ep01 build
```
