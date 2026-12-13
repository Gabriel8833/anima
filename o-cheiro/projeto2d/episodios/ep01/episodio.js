// AVALIADOR OLFATIVO — curiosidade (~58 s), padrão visual cinema
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, MARCAS } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const fimFala = tempos.narracao[tempos.narracao.length - 1].fim;
tempos.tela_preta = fimFala + 0.2;
const LEG = blocosCinema(tempos);
const { S1, S3 } = MARCAS;

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5],
  composicao(st, t, idx) {
    posCinema(st, t, { bloom: 0.3, quente: 0.08, contraste: 0.12, poeira: 0.4 });
    st.vignette(0.4);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 0.25, t));
    // cortes com clarão rápido (ritmo de cortes do padrão cinema)
    for (const a of [S1.nao, S1.sala, c2.inicio, c3.inicio, S3.b, S3.c, S3.d, S3.pub, S3.e, c4.inicio, c5.inicio]) st.overlay('#ffffff', win(t, a - 0.05, a, a, a + 0.18) * 0.6);
    st.overlay('#000', sstep(tempos.duracao - 0.4, tempos.duracao, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: tempos.tela_preta }); },
};
