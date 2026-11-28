# Por que algumas pessoas preferem ficar sozinhas? (2D, 10:24, 1920×1080, YouTube)

- `sozinho_youtube.mp4`: vídeo final 16:9 com a **sua narração em MP3** já mixada (AAC, −16 LUFS). Não tem música, efeitos nem legenda queimada.
- `PROMPT_NARRACAO_E_SOM.md`: tempos de cada bloco da narração, trilha por trecho, efeitos sonoros com minutagem e legenda do post.
- `projeto2d/`: código (Canvas 2D).
  - Os áudios estão em `projeto2d/audio/`: `narracao_completa.wav` é a narração montada; os `n01–n10.wav` não vão para o git.
  - A linha do tempo da narração está em `episodios/ep01/timeline.json`: início de cada bloco e pausas detectadas, que servem como pontos de corte.
  - Renderizar: `node render.js --start 0 --end 624.6 --out build/video.mp4` e depois juntar o áudio com ffmpeg.

## Estrutura
São 28 cenas (cerca de 55 tomadas), todas com o Caio: cabelo preto bagunçado, olhos castanhos, moletom azul-marinho. Os cortes caem nas pausas reais da sua narração.

| Bloco | Cenas |
|---|---|
| 1 | Céu do pôr do sol descendo até o terraço • terraço vizinho em festa • ele em paz enquanto a cidade acende |
| 2 | Chega na festa com os amigos e ri • bateria social acabando, sai para a varanda • em casa: abajur, fones, recarga |
| 3 | Tela dividida tímida × introvertido • ele contando piada no café e voltando sozinho, tranquilo • o que recarrega cada um |
| 4 | Escolha de times na infância • amigos indo embora / canto da festa • as lembranças viram fotos e ele deixa ir |
| 5 | Solitude (pintando) × isolamento (chuva, mensagens ignoradas) • ele atende o amigo e sai • terraço de dia / um raio de sol para o outro |
| 6 | Estudar (a luz passa do dia para a noite) • parque com fones, cachorro e pombos • cozinhar e ler no café |
| 7 | Café com o amigo • chegada e jantar em família • piquenique e foto com os amigos |
| 8 | Rolando o feed • post perfeito × vida real • larga o celular e abre a cortina |
| 9 | Manhã sozinho • tarde com os amigos • noite com música e a balança do equilíbrio |
| 10 | Nascer do sol no terraço, espreguiçada, câmera se afasta até o céu |

Observação: sem a transcrição da narração, as cenas seguem a ordem dos temas do roteiro, sincronizadas pelo início de cada MP3 e pelas pausas da fala. Para ter legenda (SRT ou queimada), basta enviar o texto da narração.
