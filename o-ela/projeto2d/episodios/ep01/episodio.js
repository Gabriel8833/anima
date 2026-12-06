// ELA — romântico, delicado e nostálgico (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['ela', 'bonito', 'especial', 'sorria', 'dia', 'detalhes', 'cabelo', 'piadas', 'atenção', 'palavra', 'perfeita', 'combinar', 'comigo', 'horas', 'nada',
  'engraçado', 'pessoas', 'exatamente', 'estar', 'procurava', 'pessoa', 'descreveria'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    // luz quente, grão sutil, vinheta suave
    st.c.save(); st.c.globalCompositeOperation = 'soft-light'; st.c.globalAlpha = 0.22; st.c.fillStyle = '#ffb070'; st.c.fillRect(0, 0, 1080, 1920); st.c.restore();
    st.vignette(0.4);
    st.grain(idx, 0.04);
    st.overlay('#000', 1 - sstep(0, 1.2, t));
    st.overlay('#000', sstep(tempos.duracao - 2.6, tempos.duracao - 0.2, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#fff0d8', win(t, a - 0.35, a, a, a + 0.45) * 0.75);   // transições que se dissolvem em luz
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
