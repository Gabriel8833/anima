// POR QUE CORREMOS QUANDO APAGAMOS A LUZ? — comédia (60 s), padrão visual cinema
import { sstep, win } from '../../motor/base.js';
import { cenas, CORTES, ESCURO } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;
const QUENTES = new Set(['casa', 'cerebro']);

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    const q = QUENTES.has(ESCURO(t));
    posCinema(st, t, { bloom: 0.32, quente: q ? 0.1 : 0, frio: q ? 0 : 0.12, contraste: 0.14, poeira: q ? 0.35 : 0.2 });
    st.vignette(q ? 0.4 : 0.55);
    st.grain(idx, 0.04);
    st.overlay('#000', 1 - sstep(0, 0.3, t));
    for (const a of CORTES) if (a > 0.5) st.overlay('#ffffff', win(t, a - 0.04, a, a, a + 0.1) * 0.18);
    st.overlay('#000', sstep(DUR - 0.35, DUR, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: DUR - 0.4 }); },
};
