# O pé virado (comédia vertical, 60,4 s, 1080×1920)

Primeiro vídeo no **novo padrão visual** (veja `../ESTILO.md`):
- cenário 2.5D com camadas em profundidade, desfoque de fundo e primeiro plano e luz quente de sol;
- personagens de cabeça branca redonda e olhos grandes;
- legendas em blocos de 1 a 3 palavras, com a palavra-chave em amarelo.

## Arquivos
- `pe_virado_com_legenda.mp4`: legendas no novo estilo queimadas no vídeo, sem áudio.
- `pe_virado_sem_legenda.mp4`: versão limpa, sem áudio.
- `pe_virado.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, música, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 1`.
  - Gerar tempos: `python3 tempos.py`.
  - Gerar `.srt`: `python3 legendas.py ep01 build`.

## Personagem
Rapaz jovem com a mesma aparência em todas as cenas: cabeça branca redonda, cabelo castanho-escuro, camiseta laranja com bolso, calça jeans e tênis branco de sola vermelha.

## Cenas
1. **Caminhada tranquila (0–4,5 s).** A câmera acompanha de lado enquanto ele caminha assobiando. Um balão de pensamento mostra só uma bolinha de mato rolando: ele não pensa em absolutamente nada.
2. **O pé vira (4,5–8,1 s).** O pé desce em câmera lenta sobre uma placa levantada da calçada, com zoom rápido no pé. O tornozelo vira, com flash e estrela de impacto. Corte seco para o rosto em choque.
3. **A luta pela sobrevivência (8,1–19,4 s).**
   - O corpo "esquece como funciona": pernas e braços sem coordenação, estrelinhas de tontura.
   - Uma perna vai para o lado.
   - O braço vira hélice de helicóptero e ele chega a levantar do chão.
   - Uma sequência de movimentos absurdos: pulos girando num pé só, cambalhota no ar, pernas em tesoura, agachamento tremido e o escorregão quase na horizontal.
4. **O constrangimento (19,4–26,6 s).**
   - Ele se salva numa pose ridícula e fica imóvel; depois desce a perna devagar.
   - Olha para a esquerda e para a direita. A moça no ponto está no celular, mas o pombo no poste viu tudo.
   - Ele fica vermelho de vergonha.
5. **O disfarce (26,6–29,7 s).** Anda duro, ajeita a camisa e finge mexer no celular, assobiando.
6. **O caos interior (29,7–37,1 s).** A ação alterna em cortes rápidos com flash:
   - o coração gigante batendo, com velocímetro no limite;
   - a alma saindo pela cabeça na rua;
   - o cérebro em pânico, com sirene e pontos de interrogação;
   - o rosto real, com sorriso forçado e suor.
7. **Passos tortos, a moça e o replay (37,1–49 s).**
   - Ele dá três passos tortos, com um soco de câmera em cada um.
   - A moça olha, e no balão dela aparece a "caminhada diferente" com brilhos.
   - No "IRMÃO", entra um replay dessaturado da quase-queda, com círculo vermelho e seta marcando a distância entre o rosto e o chão.
   - A câmera abre e mostra ele no meio da calçada.
8. **A segunda humilhação (49–60,4 s).**
   - Cortina de transição; ele anda feliz de novo, com a bolinha de mato no balão.
   - Pisa em falso: a imagem congela, dessaturada, e só os olhos dele vão arregalando.
   - A placa ganha uma cara debochada.
   - Fecha no rosto completamente indignado: sobrancelhas de raiva, veia saltando e rosto vermelho.

## Observações
- Os vídeos não têm áudio, como pedido. Os tempos das legendas seguem a narração estimada no prompt.
- Se a gravação ficar com outro ritmo, ajuste `tempos.py`, rode de novo e renderize.
- O Neymar é citado só na narração; ele não aparece no vídeo.
