// MÃE — comédia emocional (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7, c8 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['mãe', 'inexplicável', 'pegar', 'gaveta', 'armário', 'inteira', 'tem', 'exatamente', 'dois', 'segundos', 'cego', 'menino', 'pressentimento', 'ruim', 'assim', 'avisado',
  'mentindo', 'cara', 'triste', 'bem', 'blusa', 'esfriar', '40', 'graus', 'comeu', 'cinco', 'vezes', 'almoçar', 'incrível', 'mundo', 'costas', 'sozinhas', 'pai', 'cansadas', 'lágrimas', 'amor',
  'superpoderes', 'perceberia', 'fácil', 'abraço', 'broncas', 'explica'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7, c8],
  composicao(st, t, idx) {
    st.vignette(0.32);
    st.grain(idx, 0.025);
    st.overlay('#000', 1 - sstep(0, 0.5, t));
    st.overlay('#000', sstep(tempos.duracao - 1.6, tempos.duracao - 0.05, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#000', win(t, a - 0.1, a, a, a + 0.12) * 0.55);
    for (const a of [c7.inicio, c8.inicio]) st.overlay('#000', win(t, a - 0.35, a, a, a + 0.4) * 0.9);   // transições mais lentas na parte emocional
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
