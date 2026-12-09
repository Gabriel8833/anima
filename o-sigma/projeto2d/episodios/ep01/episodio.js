// SIGMA — vídeo curto de humor irônico (~62 s, legenda baixa com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.1;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['câmera', 'lenta,', 'phonk', 'Parabéns!', 'Sigma.', 'surgiu', '2010,', 'Vox', 'Day', 'Sigma:', 'independente,', 'misterioso', 'aprovação', 'multidão.',
  'internet', '2021.', 'Patrick', 'Bateman,', 'Psicopata', 'Americano,', 'motivacionais.', 'Sigma', 'Grindset.', 'sozinho,', 'festa', 'janela,', 'Calma,', 'campeão!', 'ônibus.'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.3);
    st.grain(idx, 0.025);
    st.overlay('#000', 1 - sstep(0, 0.4, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#ffffff', win(t, a - 0.06, a, a, a + 0.2) * 0.8);
    st.overlay('#000', sstep(tempos.duracao - 0.5, tempos.duracao, t));
  },
  legenda(st, t) { if (t < tempos.tela_preta) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
