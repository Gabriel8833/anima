// O CACHORRO — comédia adulta (60 s), padrão visual cinema; cortes secos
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
    posCinema(st, t, { bloom: 0.26, quente: 0.1, frio: 0, contraste: 0.12, poeira: 0.3 });
    st.vignette(0.42);
    st.grain(idx, 0.04);
    st.overlay('#000', 1 - sstep(0, 0.25, t));
    st.overlay('#000', sstep(DUR - 0.12, DUR - 0.05, t));   // corte seco para o preto
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: DUR }); },
};
