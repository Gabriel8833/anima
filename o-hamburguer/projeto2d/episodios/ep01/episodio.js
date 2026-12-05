// ZERO DIGNIDADE — comédia adulta no shopping (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const fimFala = tempos.narracao[tempos.narracao.length - 1].fim;
tempos.tela_preta = fimFala + 0.1;   // depois da última fala entra o cartão final (sem legenda por cima)
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['shopping', 'tranquilamente', 'mão', 'funcionar', 'hambúrguer', 'feliz', 'vida', 'escorrega', 'meio', 'molho', 'baixo', 'puta', 'pariu', 'chão', 'merda',
  'quinze', 'olhando', 'criança', 'rir', 'casal', 'julgamento', 'caralho', 'lanche', 'vergonha', 'graça', 'disfarçar', 'risadinha', 'nada', 'pensando', 'cu', 'paz',
  'refrigerante', 'tênis', 'pronto', 'fodeu', 'dia', 'trinta', 'dez', 'zero', 'dignidade', 'você', 'privilégio'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6],
  composicao(st, t, idx) {
    st.vignette(0.32);
    st.grain(idx, 0.025);
    st.overlay('#000', 1 - sstep(0, 0.5, t));
    st.overlay('#000', sstep(tempos.duracao - 0.45, tempos.duracao - 0.02, t));
    for (const a of [c3.inicio, c4.inicio, c5.inicio, c6.inicio]) st.overlay('#000', win(t, a - 0.1, a, a, a + 0.12) * 0.6);
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
