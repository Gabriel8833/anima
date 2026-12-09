// ESCOLA — vídeo nostálgico (~62 s, fim de tarde, legenda baixa com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7, memoria } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.1;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['saudade', 'normais.', 'escola,', 'risadas', 'amigo', 'rir', 'intervalos', 'eternidade.', 'janela', 'casa', 'preocupação', 'crescer', 'logo...', 'perceber',
  'bonitas', 'estranho', 'lembrança.', 'especiais.', 'feliz', 'saudade.'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7],
  composicao(st, t, idx) {
    memoria(st, t, 1);
    st.vignette(0.42);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 1.2, t));
    // transições suaves: um clarão quente de luz, como virar a página de uma lembrança
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio, c7.inicio]) st.overlay('#ffe2b4', win(t, a - 0.35, a, a, a + 0.45) * 0.85);
    // final: tudo vira céu alaranjado
    st.overlay('#f6a868', sstep(tempos.duracao - 1.8, tempos.duracao - 0.2, t) * 0.92);
  },
  legenda(st, t) { if (t < tempos.tela_preta) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
