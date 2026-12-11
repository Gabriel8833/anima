// CÉREBRO — "Seu cérebro esconde partes da realidade de você" (~59 s, científico e misterioso)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';
import { falha } from '../../cenarios/cerebro.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.1;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['exatamente', 'escondendo', 'milhares', 'processar', 'seleciona', 'ignora', 'ponto', 'cego', 'preenche', 'memórias', 'experiências',
  'interpretar', 'ilusões', 'enganar', 'perfeita.', 'versão', 'construída', 'cérebro.', 'assustadora?', 'nunca', 'escondendo.'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.45);
    st.grain(idx, 0.05);
    st.overlay('#000', 1 - sstep(0, 0.35, t));
    // transições: falha digital curta em cada corte
    for (const a of [c3.inicio, c4.inicio, c5.inicio, c6.inicio]) { const k = win(t, a - 0.18, a - 0.02, a + 0.02, a + 0.2); if (k > 0) { falha(st, k, Math.floor(t * 30)); st.overlay('#5ae8ff', k * 0.18); } }
    // olho → cérebro: a pupila engole tudo e acende
    st.overlay('#ff5ad8', win(t, c2.inicio - 0.1, c2.inicio, c2.inicio + 0.05, c2.inicio + 0.5) * 0.35);
  },
  legenda(st, t) { if (t < tempos.tela_preta) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
