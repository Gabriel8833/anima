// MOGGADO — vídeo curto de humor (~65 s, legenda baixa com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.1;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['MOGGADO"?', 'MOGGADO', 'derrota.', 'porra?', 'MOG', 'AMOG,', 'Group",', 'alfa', 'sedução', 'internet.', '2016,', 'musculação', '4chan.', 'alto,', 'bonito', 'musculoso', 'figurante.',
  'memes,', 'TikTok', 'looksmaxxing.', 'moggadas', 'mandíbula', 'maior.', 'IRMÃO,', 'CASA!', 'KKKKKK', 'humanidade', 'evoluir', 'medindo', 'maxilar', 'quadrado.'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.36);
    st.grain(idx, 0.02);
    st.overlay('#000', 1 - sstep(0, 0.5, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#ffffff', win(t, a - 0.06, a, a, a + 0.22) * 0.8);
    st.overlay('#000', sstep(tempos.duracao - 0.6, tempos.duracao, t));
  },
  legenda(st, t) { if (t < tempos.tela_preta) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
