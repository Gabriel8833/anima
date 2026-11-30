// POR QUE FINGIMOS ESTAR DORMINDO QUANDO ALGUÉM ENTRA NO QUARTO? — curta 2D vertical
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5 } from './cenas/cenas.js';
import { blocosLegenda, desenharLegenda } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao - 1.0;
const LEG = blocosLegenda(tempos);

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5],
  composicao(st, t, idx) {
    st.vignette(0.4);
    st.grain(idx, 0.03);
    st.overlay('#000', 1 - sstep(0, 0.5, t));
    st.overlay('#000', sstep(tempos.duracao - 0.6, tempos.duracao - 0.05, t));
    for (const a of [c3.inicio, c5.inicio]) st.overlay('#000', win(t, a - 0.2, a, a, a + 0.2) * 0.5);
  },
  legenda(st, t) { desenharLegenda(st, t, LEG, tempos, 1650); },
};
