// O GUERREIRO — saga nórdica cinematográfica, padrão visual cinema
import { sstep } from '../../motor/base.js';
import { cenas, grade } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    posCinema(st, t, grade(t));
    st.vignette(0.5);
    st.grain(idx, 0.04);
    st.overlay('#000', 1 - sstep(0, 0.6, t));
    st.overlay('#000', sstep(DUR - 1.4, DUR - 0.1, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: DUR }); },
};
