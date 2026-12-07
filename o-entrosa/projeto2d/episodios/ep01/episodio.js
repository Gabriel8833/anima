// ENTROSA NÃO — comédia (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7, c8 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['dor', 'conversa', 'entrosa', 'não', 'caralho', 'alma', 'animado', 'piada', 'contribuição', 'desgraçado', 'pronto', 'acabou', 'sorriso', 'autoestima', 'demissão', 'existir',
  'disfarçar', 'risadinha', 'beleza', 'despedida', 'pior', 'ri', 'porra', 'humilhação', 'quietinho', 'celular', 'importante', 'calado', 'boa', 'puta', 'despejo', 'social', 'entroso', 'quieto', 'móvel', 'sala'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7, c8],
  composicao(st, t, idx) {
    st.vignette(0.4);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 0.6, t));
    for (const a of [c2.inicio, c6.inicio, c8.inicio]) st.overlay('#05060a', win(t, a - 0.2, a, a, a + 0.25) * 0.7);
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
