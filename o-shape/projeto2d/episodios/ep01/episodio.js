// SHAPE — curta melancólico (~62 s). Trilha: "Good Looking" (Suki Waterhouse), inserida na edição.
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['sonhos...', 'espelho', 'peso.', 'orgulho', 'veia', 'suor.', 'lesões...', 'desmotivação.', 'desaparecer.', 'volume.', 'força', 'roupas', 'lembranças.',
  'shape.', 'lembrar', 'saudade', 'versão', 'qualquer', 'época...', 'treino.'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.5);
    st.grain(idx, 0.05);
    st.overlay('#000', 1 - sstep(0, 1.2, t));
    // passagens presente ↔ lembrança: um véu claro e lento, no pulso da música
    for (const a of [c2.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#e8e4f0', win(t, a - 0.4, a, a, a + 0.5) * 0.35);
    // montagem da passagem do tempo: um respiro escuro a cada compasso
    for (const a of [19.2, 20.8, 22.4, 24.0]) st.overlay('#000', win(t, a - 0.15, a, a, a + 0.2) * 0.8);
    // final: transição lenta para o preto
    st.overlay('#000', sstep(tempos.duracao - 2.0, tempos.duracao, t));
  },
  legenda(st, t) { if (t < tempos.duracao - 1.0) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
