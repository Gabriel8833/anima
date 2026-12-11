// ARCA — comédia absurda (~61 s): "a gente quer fundar uma Arca de Noé na sala de casa"
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.duracao;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['sério', 'milhões', 'cachorro', 'acabou.', '"Coitadinho,', 'nome,', 'caminha', 'ração.', 'outro', 'sozinho..."', 'gato.', 'combina', 'pombo.', 'triste',
  'ECOSSISTEMA', 'INTEIRO.', 'dois', 'gatos,', 'animal', 'PORRA', 'aumentou."', 'mansão,', 'pouco.', 'estimação.', 'ARCA', 'NOÉ'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7],
  composicao(st, t, idx) {
    st.vignette(0.3);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 0.3, t));
    // cortes secos com um clarão curto nas viradas de cena
    for (const a of [c3.inicio, c4.inicio, c5.inicio, c6.inicio, c7.inicio]) st.overlay('#ffffff', win(t, a - 0.04, a, a, a + 0.16) * 0.7);
    st.overlay('#000', sstep(tempos.duracao - 0.5, tempos.duracao, t));
  },
  legenda(st, t) { legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
