// O PESO DE SER MULHER — sensível e humano (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['mulher', 'mundo', 'bonita', 'inteligente', 'incomodar', 'trabalhar', 'casa', 'filhos', 'família', 'mesma', 'noite', 'sozinha', 'desconfiar', 'medo', 'roupa',
  'sonhos', 'culpa', 'jovem', 'chora', 'cansada', 'tudo', 'lembrada', 'expectativas', 'viver', 'sonhar', 'descansar', 'cuidada'];
const L = Object.fromEntries(tempos.narracao.map(f => [f.id, f]));
const fr = (id, u) => L[id].inicio + (L[id].fim - L[id].inicio) * u;
const CORTES = [L['1b'].inicio, fr('2a', 0.08), fr('2a', 0.3), fr('2a', 0.56), fr('2a', 0.82), fr('3b', 0.32), fr('3b', 0.62), fr('4a', 0.62), L['4b'].inicio - 0.3, fr('4b', 0.7), fr('5c', 0.5)];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7],
  composicao(st, t, idx) {
    st.vignette(0.5);
    st.grain(idx, 0.04);
    st.overlay('#000', 1 - sstep(0, 1.2, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#05060a', win(t, a - 0.35, a, a, a + 0.4) * 0.85);
    for (const a of CORTES) st.overlay('#05060a', win(t, a - 0.2, a, a, a + 0.25) * 0.6);
    st.overlay('#000', win(t, tempos.final - 1.2, tempos.final, tempos.final, tempos.final + 0.1));
  },
  legenda(st, t) { if (t < tempos.final - 0.2) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
