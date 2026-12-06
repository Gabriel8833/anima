# Mãe (humor + emoção, vertical, 79,8 s, 1080×1920)

O vídeo começa com as situações engraçadas que toda mãe protagoniza e termina numa homenagem às mães, principalmente às que criaram os filhos sozinhas. Segue o padrão visual novo (veja `../ESTILO.md`):
- camadas com profundidade e desfoque;
- personagens de cabeça branca;
- câmera dinâmica: cortes rápidos nas partes engraçadas, câmera lenta nas emocionais.

O cenário é uma casa inteira, montada em camadas: quarto, sala e cozinha, além da fachada, da rua e do mercado.

## Arquivos
- `mae_com_legenda.mp4`: legendas na parte de baixo, com a palavra-chave em amarelo. Sem áudio.
- `mae_sem_legenda.mp4`: sem legendas e sem áudio.
- `mae.srt`: legendas para o editor.
- `PROMPT_NARRACAO_E_SOM.md`: narração com tempos, trilha, efeitos sonoros e legenda da postagem.
- `projeto2d/`: código-fonte em Canvas 2D.
  - Renderizar: `node render.js --legendas 0`.
  - Gerar tempos: `python3 tempos.py`.

## Personagens
- **A mãe:** blusa coral com flores, cabelo castanho ondulado com presilha vermelha. Ganha avental na cozinha, uniforme no mercado e fios grisalhos quando o filho cresce.
- **O filho:** camiseta verde, cabelo preto espetado, jeans e tênis branco (com a blusa roxa na cena do frio). Aparece também criança e adolescente na montagem.

## Cenas
1. **A mãe inexplicável (0–17 s).** Ela manda pegar algo; ele revira gaveta, armário e cama e grita "não tem". Ela aparece, acha o controle na hora e lança o olhar de "você é cego?". Ele paralisa.
2. **O pressentimento (17–27 s).** Ela segura o braço dele, preocupada; ele dá um beijo e sai. Uma nuvem de chuva cai só em cima dele, e a mãe na janela "já sabia".
3. **Mãe descobre tudo (27–31,4 s).** Ele esconde algo nas costas e mente; ela cruza os braços e levanta a sobrancelha; ele sua e mostra os cacos do vaso.
4. **Ela percebe (31,4–35,6 s).** Ele finge que está tudo bem; ela senta ao lado, põe a mão no ombro e ele encosta nela.
5. **A blusa (35,6–39,9 s).** Sol de 40 graus, ela insiste na blusa; ele sai balançando a cabeça, vem o vento frio e ele veste a blusa, derrotado.
6. **A comida (39,9–44,9 s).** Ela aparece de todo canto perguntando se ele comeu e serve um prato gigante, satisfeita.
7. **Mãe sozinha (44,9–67,6 s).** Montagem quente e digna: louça de noite, voltando do mercado com o filho no colo, "mãe e pai" com o martelo, trabalho no caixa, as lágrimas escondidas, ela cobrindo o filho, a sombra de heroína, as marcas de altura no batente enquanto ele cresce e ela fazendo tudo parecer fácil.
8. **O abraço final (67,6–79,8 s).** O filho adulto chega e abraça a mãe longamente; ela faz carinho na cabeça dele e a câmera se afasta devagar na luz quente, até o fade.

## Observações
- **Duração:** a narração tem 240 palavras. Num ritmo natural ela leva cerca de 77 s, por isso o vídeo tem 79,8 s em vez do 1 minuto do briefing. Acelerar até 60 s deixaria a parte emocional corrida demais.
- **Sincronia:** o prompt marca o início de cada frase. Gere frase por frase ou ajuste a velocidade da voz. Se mandar o áudio pronto, eu reajusto o vídeo em cima dele.
- **Sem áudio:** os arquivos não têm som. A narração, a trilha e os efeitos estão no prompt.
