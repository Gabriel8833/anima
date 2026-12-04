// A ÚLTIMA MENSAGEM — animação emocional no padrão visual novo (noite de Natal fria → luz quente da vela; legenda com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao - 0.9;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['19', 'Natal', 'Exército', 'família', 'mensagem', 'desconhecido', 'filho', 'céu', 'saudades', 'pai', 'estranho', 'semanas',
  'outra', 'bicicleta', 'prometi', 'sorriu', 'mãe', 'chorando', 'casa', 'fotografia', 'vela', 'falecido', 'programadas', 'partida', 'carta',
  'culpe', 'longe', 'sonhos', 'chorou', 'despedidas', 'últimas'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7],
  composicao(st, t, idx) {
    st.vignette(0.42);
    st.grain(idx, 0.028);
    st.overlay('#000', 1 - sstep(0, 0.9, t));
    st.overlay('#000', sstep(tempos.duracao - 1.2, tempos.duracao - 0.05, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio, c7.inicio]) st.overlay('#000', win(t, a - 0.18, a, a, a + 0.22) * 0.7);
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1340); },
};
