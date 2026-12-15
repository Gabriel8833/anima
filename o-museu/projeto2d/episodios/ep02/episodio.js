// O MUSEU QUE APAGOU UM FUNCIONÁRIO DA HISTÓRIA — PARTE 2 (~6 min), padrão visual cinema
import { sstep, win } from '../../motor/base.js';
import { cenas, CORTES, FINAL } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const L = Object.fromEntries(tempos.narracao.map(f => [f.id, f]));
const ATE = L.n89.inicio - 0.05;   // a partir daqui a tela de escolha mostra as opções
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    posCinema(st, t, { bloom: 0.32, quente: 0, frio: 0.16, contraste: 0.18, poeira: t < FINAL ? 0.4 : 0.15 });
    st.vignette(0.55);
    st.grain(idx, 0.05);
    st.overlay('#000', 1 - sstep(0, 0.8, t));
    for (const a of CORTES) if (a > 1 && a < FINAL) st.overlay('#000', win(t, a - 0.06, a, a, a + 0.1) * 0.45);
    st.overlay('#000', sstep(DUR - 0.8, DUR - 0.2, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: ATE }); },
};
