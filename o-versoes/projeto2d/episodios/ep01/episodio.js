// VERSÕES — curta indie (60 s). Cortes no compasso de 125 BPM ("My Moon My Man", a ser inserida na edição).
import { sstep, win, clamp } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, BEAT } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.1;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['várias', 'pessoas', 'selvagem.', 'descalço,', 'sozinho', 'geladeira', 'décima', 'rua,', 'outra', 'séria,', 'reunião', 'conhecido.', 'amigos,', 'vergonha.', 'desconhecido', 'desaprendeu',
  'sozinho,', 'universo', 'conversas,', 'cenários,', 'discussões', 'ganha', 'curiosa', 'fingindo', 'versões', 'você.', 'lugar', 'desperta'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5],
  composicao(st, t, idx) {
    st.vignette(0.38);
    st.grain(idx, 0.04);
    st.overlay('#000', 1 - sstep(0, 0.35, t));
    // casa → rua: a porta da geladeira "varre" a tela
    st.wipe((t - (c2.inicio - BEAT)) / BEAT, '#16141c', 1);
    // rua → amigos e amigos → quarto: corte seco com clarão de uma batida
    for (const a of [c3.inicio, c4.inicio]) st.overlay('#fff4e0', win(t, a - 0.05, a, a, a + BEAT * 0.6) * 0.85);
    // quarto → palco: o universo vira luz
    st.overlay('#e8d8ff', win(t, c5.inicio - BEAT, c5.inicio, c5.inicio, c5.inicio + BEAT) * 0.7);
    st.overlay('#000', sstep(tempos.duracao - 0.7, tempos.duracao, t));
  },
  legenda(st, t) { if (t < tempos.tela_preta) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
