// DOMINGO À NOITE — cinematográfico e nostálgico (legenda baixa, com destaque amarelo)
import { sstep, win, lerp } from '../../motor/base.js';
import { c1, c2, c3, c3b, c4, c5, c6, c7, c8 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['sensação', 'domingo', 'noite', 'diferente', 'silenciosa', 'luzes', 'escurece', 'estranha', 'teto', 'música', 'vazio', 'despedindo', 'antigas', 'pessoas', 'reviver',
  'ruim', 'beleza', 'tristeza', 'paz', 'silêncio', 'tempo', 'passando', 'amanhã', 'compromissos', 'responsabilidades', 'correria', 'você', 'pensamentos', 'especial', 'solidão', 'confortável'];
const L = Object.fromEntries(tempos.narracao.map(f => [f.id, f]));
const MEM = [lerp(L['5a'].inicio, L['5a'].fim, 0.45), L['5b'].inicio - 0.1, lerp(L['5b'].inicio, L['5b'].fim, 0.5)];
const FORA = L['8c'].inicio - 0.5;

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c3b, c4, c5, c6, c7, c8],
  composicao(st, t, idx) {
    st.vignette(0.45);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 1.2, t));
    st.overlay('#000', sstep(tempos.duracao - 3.2, tempos.duracao - 0.3, t));   // fade lento para o preto (a música continua)
    for (const a of [c2.inicio, c3.inicio, c3b.inicio, c4.inicio, c6.inicio]) st.overlay('#05060e', win(t, a - 0.45, a, a, a + 0.45) * 0.85);
    for (const a of [c5.inicio, ...MEM, c6.inicio]) st.overlay('#ffe6c8', win(t, a - 0.35, a, a, a + 0.4) * 0.8);   // lembranças: dissolve em luz
    for (const a of [c7.inicio, c8.inicio, FORA]) st.overlay('#05060e', win(t, a - 0.3, a, a, a + 0.35) * 0.9);
    st.overlay('#05060e', win(t, c3b.inicio, c3b.inicio, c3b.inicio, c3b.inicio) * 0);
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
