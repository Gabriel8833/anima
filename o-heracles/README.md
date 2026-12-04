# Héracles (animação épica vertical, 65,3 s, 1080×1920)

Vídeo no padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- legendas em blocos curtos com a palavra-chave em amarelo, agora mais abaixo na tela (y ≈ 1600).

A história é baseada no mito grego clássico de Héracles, que é de domínio público.

## Arquivos
- `heracles_com_legenda.mp4`: legendas queimadas no vídeo, sem áudio.
- `heracles_sem_legenda.mp4`: versão limpa, sem áudio.
- `heracles.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 1`.
  - Gerar tempos: `python3 tempos.py`.
  - Gerar `.srt`: `python3 legendas.py ep01 build`.

## Personagens
- **Héracles:** usa a pele do leão como capuz (com a cabeça do leão sobre a dele) e uma capa dourada. Tem barba escura, túnica vermelho-escura, cinto de bronze e clava de madeira. A aparência é a mesma em todas as cenas.
- **Zeus:** cabelo e barba brancos, coroa de louros, manto branco e capa azul, com um raio na mão.
- **Hera:** cabelo escuro e longo, diadema dourado, vestido claro com faixa e capa roxas. A magia dela é roxa.
- **Mégara e os dois filhos.**
- **Atlas:** titã gigante de barba cinza.
- **Monstros:** o Leão de Nemeia, a Hidra de Lerna e Cérbero.

## Cenas
1. **O homem e o Olimpo (0–11,7 s).**
   - Uma cidade grega em chamas sob a tempestade, com relâmpagos. A câmera atravessa a fumaça e revela Héracles caminhando em direção a ela.
   - No Olimpo, Zeus sorri no trono enquanto Hera o observa com raiva.
   - No "Seu nome era Héracles": plano heroico, com a clava no ombro.
2. **A loucura (11,7–25,6 s).**
   - Hera, gigante no céu, lança a magia roxa sobre a casa.
   - Ele está com a família; a névoa roxa entra e os olhos dele acendem.
   - Close: ele segura a cabeça.
   - Só sombras: a família vira silhueta e se desfaz em partículas, sem violência explícita.
   - Ele fica de joelhos na casa vazia, segurando o cavalinho de madeira do filho e chorando.
3. **Ele se levanta (25,6–28,2 s).** Ele pega a clava e fica de pé, com a luz entrando pela janela.
4. **Os doze trabalhos (28,2–46,0 s).**
   - Doze tochas acendem ao longo da estrada.
   - O Leão de Nemeia ruge e salta; há um impacto e o leão cai.
   - A Hidra: as cabeças se multiplicam e ele queima os cortes com a tocha.
   - Cérbero: a corrente é lançada e o cão se acalma.
   - Atlas: Héracles segura a esfera do céu e a câmera se afasta.
5. **O caminho (46,0–50,5 s).** Ele caminha sozinho entre ruínas ao pôr do sol, passando por ossos de monstros, a cabeça de uma estátua tombada e brasas no ar.
6. **A ironia (50,5–65,3 s).**
   - Ele está sentado no penhasco diante do mar.
   - Olha as mãos e a lembrança da família aparece em sépia e some.
   - Close final: a raiva vira cansaço, cai uma lágrima e a imagem escurece.

## Observações
- **Duração:** o vídeo tem 65,3 s, porque a narração tem 157 palavras. Num ritmo épico e pausado, ela dura cerca de 62 s.
- **Sem áudio:** como combinado, os arquivos não têm narração nem sons. Tudo está descrito no prompt.
