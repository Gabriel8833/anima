// O SEGURANÇA DO MUSEU — suspense (~6,5 min), padrão visual cinema
import { sstep, win } from '../../motor/base.js';
import { cenas, CORTES } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const L = Object.fromEntries(tempos.narracao.map(f => [f.id, f]));
const ATE = L.n97.inicio - 0.05;   // a partir daqui a tela de escolha mostra o texto
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    posCinema(st, t, { bloom: 0.32, quente: t < L.n12.inicio ? 0.1 : 0, frio: t < L.n12.inicio ? 0 : 0.14, contraste: 0.16, poeira: t < L.n97.inicio ? 0.35 : 0 });
    st.vignette(0.5);
    st.grain(idx, 0.045);
    st.overlay('#000', 1 - sstep(0, 0.6, t));
    for (const a of CORTES) if (a > 1 && a < L.n97.inicio) st.overlay('#000', win(t, a - 0.06, a, a, a + 0.1) * 0.5);
    // corte seco para o silêncio no fim
    st.overlay('#000', sstep(DUR - 0.5, DUR - 0.2, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: ATE }); },
};
