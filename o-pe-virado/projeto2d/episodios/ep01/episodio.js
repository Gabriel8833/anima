// O PÉ VIRADO — comédia vertical no novo padrão visual (cenário 2.5D com profundidade, legenda com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c8, c9 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';
import { luzSol } from '../../cenarios/calcada.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao - 0.6;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['tranquilamente', 'nada', 'pé', 'desgraça', 'falso', 'esquece', 'perna', 'hélice', 'helicóptero', 'Neymar', 'pior', 'cair', 'lados', 'porra',
  'normalmente', 'nada', 'dentro', 'coração', '200', 'alma', 'escolhas', 'três', 'tortos', 'disfarçar', 'diferente', 'irmão', 'base', 'calçada', 'humilhante', 'esqueceu', 'novo', 'pessoal', 'chão'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c8, c9],
  composicao(st, t, idx) {
    const interior = t >= c6.inicio && t < c8.inicio && !st._real;
    luzSol(st, 1);
    st.vignette(0.32);
    st.grain(idx, 0.02);
    st.overlay('#000', 1 - sstep(0, 0.35, t));
    st.overlay('#000', sstep(tempos.duracao - 0.6, tempos.duracao - 0.05, t));
    for (const a of [c3.inicio, c4.inicio, c5.inicio, c6.inicio, c8.inicio]) st.overlay('#ffffff', win(t, a - 0.06, a, a, a + 0.12) * 0.35);
    // transição "cinco minutos depois": cortina diagonal
    st.wipe((t - (c9.inicio - 0.3)) / 0.3, '#14101c');
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1310); },
};
