// TRÊS TIPOS DE PESSOAS QUANDO RECEBEM UMA MENSAGEM — comédia cotidiana, padrão visual cinema; luz e cor por ambiente
import { sstep } from '../../motor/base.js';
import { cenas, grade } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    posCinema(st, t, grade(t));
    st.vignette(0.42);
    st.grain(idx, 0.035);
    // sem fade de entrada (loop contínuo)
    // sem escurecer no fim: o último quadro emenda com o primeiro (loop)
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: DUR }); },
};
