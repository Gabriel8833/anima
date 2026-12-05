// TÊNIS NO FIO — curiosidade urbana no padrão visual novo (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao - 0.9;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['tênis', 'fios', 'elétricos', 'isso', 'teorias', 'costume', 'gangues', 'território', 'drogas', 'vendidas', 'simples', 'brincadeira', 'aposta', 'marca', 'bairro',
  'homenagem', 'morreu', 'curioso', 'histórias', 'universal', 'comprovado', 'história', 'duas', 'vezes'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.4);
    st.grain(idx, 0.028);
    st.overlay('#000', 1 - sstep(0, 0.7, t));
    st.overlay('#000', sstep(tempos.duracao - 1.3, tempos.duracao - 0.05, t));
    for (const a of [c2.inicio, c3.inicio, c5.inicio, c6.inicio]) st.overlay('#000', win(t, a - 0.15, a, a, a + 0.18) * 0.7);
    st.overlay('#ffffff', win(t, c4.inicio - 0.08, c4.inicio, c4.inicio, c4.inicio + 0.25) * 0.8);   // corte brusco para o clima divertido
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
