// BOXE — curiosidade esportiva (~61 s): o que acontece com o corpo de quem começa a praticar boxe
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosCinema(tempos);
const DESTAQUES = ['boxe', 'corpo?', 'socos', 'difícil', 'cansados,', 'queimariam', 'guarda', 'sofrimento.', 'semanas,', 'adaptar.', 'cardiovascular', 'reflexos', 'coordenação', 'força', 'agilidade.',
  'mente', 'estresse,', 'concentração', 'disciplina', 'confiança.', 'perigoso.', 'orientação,', 'cabeça', 'concussões', 'neurológicos.', 'punhos,', 'ombros', 'joelhos', 'transformar', 'mentalidade.', 'lutar,', 'destruir'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    posCinema(st, t, { bloom: 0.3, quente: idx >= 0 && t >= c5.inicio && t < c6.inicio ? 0 : 0.12, frio: t >= c5.inicio && t < c6.inicio ? 0.1 : 0, contraste: 0.12, poeira: 0.6 });
    st.vignette(0.42);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 0.3, t));
    // transições: clarão rápido (energia) e, nos perigos, um corte escuro
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c6.inicio]) st.overlay('#ffffff', win(t, a - 0.06, a, a, a + 0.2) * 0.75);
    st.overlay('#000', win(t, c5.inicio - 0.3, c5.inicio, c5.inicio, c5.inicio + 0.35) * 0.9);
    st.overlay('#000', sstep(tempos.duracao - 0.5, tempos.duracao, t));
  },
  legenda(st, t) { if (t < tempos.tela_preta) legendaCinema(st, t, LEG); },
};
