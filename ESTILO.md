# Padrão de estilo dos vídeos (atualizado em 13/12/2026)

Referência enviada pelo usuário: short vertical com acabamento de cinema. Os cenários parecem 3D, com luz e sombra, e a legenda vem palavra por palavra no meio da tela.
**Os personagens continuam os mesmos:** cabeça branca redonda, olhos grandes e membros finos. **Todo o resto segue a referência.**
Só a história, os personagens e os cenários mudam de um vídeo para outro.

## Formato
- Vertical 1080×1920, 30 fps, menos de 100 MB.
- Entregue **sem áudio**. A narração, a música e os efeitos vão no `PROMPT_NARRACAO_E_SOM.md`.

## Visual (motor: `projeto2d/motor/cinema.js`)

### Cenários
- Aparência de 3D renderizado:
  - camadas com profundidade (parallax);
  - chão em perspectiva com textura;
  - poças de luz e reflexos;
  - rodapé escuro no contato entre parede e chão.
- **Desfoque de profundidade forte.** O fundo fica bem desfocado (≈5 px) e o personagem nítido.
- Luzes motivadas:
  - luminárias e janelas com **feixes de luz volumétricos**;
  - brilho (bloom) nas fontes de luz;
  - poeira iluminada no ar.

### Personagens
Os personagens são **iluminados pela cena**. Para isso, use `iluminarElenco(...)` e ajuste a luz de cada cena com `luz({...})`:
- lado oposto à luz mais escuro;
- borda de luz fina do lado da luz (rim light);
- tinta da luz ambiente;
- **sombra projetada no chão**, alongada e inclinada.

### Cor e câmera
- Correção de cor por clima. Use `posCinema(...)`:
  - quente e dourado para cenas normais;
  - frio, escuro ou avermelhado para tensão;
  - contraste cinematográfico e vinheta.
- Câmera de cinema:
  - planos próximos e médios, personagens grandes no quadro;
  - ângulos baixos;
  - cortes frequentes (≈2 s por plano);
  - aproximações lentas e leve tremor nos impactos.
- Objetos e ilustrações explicativas aparecem dentro da cena, como objetos reais (mesa, papel, mapa), sempre que der.

### Nunca usar
- Marca d'água, logotipo, @ ou chamadas do tipo "comente X".
- Nomes ou personagens de outros criadores.

## Legenda queimada no vídeo (`legendaCinema`)
- **1 a 2 palavras por vez**, sincronizadas com a fala.
- Escrita **como é falada**, com maiúsculas e minúsculas normais. Nada de tudo em maiúsculas.
- Branca, fonte grossa (Inter ExtraBold ~88 px), contorno escuro fino e sombra suave.
- **Sem palavras coloridas.** Nada de amarelo nem de outros destaques.
- Posição: meio-baixo da tela, com o centro em y ≈ 1340 de 1920.
- Entrada rápida com fade e um leve crescimento.

## Entregáveis (inalterados)
- `*_com_legenda.mp4`, `*_sem_legenda.mp4`, `.srt`, `PROMPT_NARRACAO_E_SOM.md`, `README.md`.
- Legenda de postagem com apenas 5 hashtags.
