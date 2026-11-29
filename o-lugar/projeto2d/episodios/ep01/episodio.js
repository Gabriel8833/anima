// A ESTRANHA SENSAÇÃO DE VISITAR UM LUGAR DA INFÂNCIA — curta 2D vertical
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, desenharLegenda } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao - 2.6;
const LEG = blocosLegenda(tempos);

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.4);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 1.0, t));
    st.overlay('#000', sstep(tempos.duracao - 1.8, tempos.duracao - 0.2, t));
    st.overlay('#fff4dc', win(t, c2.inicio - 0.3, c2.inicio, c2.inicio, c2.inicio + 0.3) * 0.5);
    for (const a of [c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#000', win(t, a - 0.3, a, a, a + 0.3) * 0.5);
  },
  legenda(st, t) { desenharLegenda(st, t, LEG, tempos, 1650); },
};
