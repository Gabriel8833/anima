// VÓ — comédia emocional (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['vó', 'fome', 'aceita', 'almoçar', 'mal', 'comer', 'cozinha', 'filho', 'não', 'cheio', 'cara', 'pouco', 'interrogatório', 'geladeira', 'pote', 'dias', 'especialmente', 'ofendida',
  'clássico', 'embora', 'três', 'sacolas', 'feijão', 'bolo', 'frutas', 'precisa', 'criança', 'mais', 'bonito', 'cresce', 'rotina', 'comidas', 'perguntas', 'insistência', 'amor', 'anos', 'netinho', 'aproveita', 'mesa'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7],
  composicao(st, t, idx) {
    st.vignette(0.32);
    st.grain(idx, 0.025);
    st.overlay('#000', 1 - sstep(0, 0.5, t));
    st.overlay('#000', sstep(tempos.duracao - 1.6, tempos.duracao - 0.05, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio]) st.overlay('#000', win(t, a - 0.1, a, a, a + 0.12) * 0.55);
    for (const a of [c5.inicio, c6.inicio]) st.overlay('#fff4e0', win(t, a - 0.45, a, a, a + 0.5) * 0.95);   // passado e presente: dissolve claro e quente
    st.overlay('#000', win(t, c7.inicio - 0.3, c7.inicio, c7.inicio, c7.inicio + 0.35) * 0.6);
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
