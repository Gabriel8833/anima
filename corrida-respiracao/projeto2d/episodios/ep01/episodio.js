// RESPIRAÇÃO NA CORRIDA — animação educativa (comédia adulta, ~69 s), padrão visual cinema; cortes secos
import { sstep } from '../../motor/base.js';
import { cenas } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    const por = sstep(61, 61.6, t);
    posCinema(st, t, { bloom: 0.26 + 0.14 * por, quente: 0.1 + 0.08 * por, frio: 0, contraste: 0.12, poeira: 0.3 });
    st.vignette(0.4);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 0.2, t));
    st.overlay('#000', sstep(DUR - 0.9, DUR - 0.1, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: DUR }); },
};
