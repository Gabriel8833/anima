// O PESO DE SER HOMEM — dramático e humano (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7, c8 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['sonhos', 'filhos', 'videogame', 'material', 'escolar', 'viagem', 'aluguel', 'emprego', 'comida', 'contas', 'preocupações', 'sorrir', 'caos', 'desaparecer', 'sozinho', 'respirar',
  'dependendo', 'ansiedade', 'medo', 'insegurança', 'depressão', 'explicar', 'mundo', 'oferecer', 'custando', 'lembrada', 'dor', 'forte', 'silêncio', 'abraço', 'bem', 'verdade'];
const L = Object.fromEntries(tempos.narracao.map(f => [f.id, f]));
const CORTES = [7.5, L['2a'].inicio - 0.45 + 0.0, lerp2(L['2a']), L['2b'].inicio - 0.3, L['2c'].inicio - 0.3, lerp(L['2c'], 0.62)];
function lerp(f, u) { return f.inicio + (f.fim - f.inicio) * u; }
function lerp2(f) { return lerp(f, 0.62); }

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7, c8],
  composicao(st, t, idx) {
    st.vignette(0.5);
    st.grain(idx, 0.045);
    st.overlay('#000', 1 - sstep(0, 1.2, t));
    for (const a of [c3.inicio, c4.inicio, c5.inicio, c6.inicio, c7.inicio, ...CORTES]) st.overlay('#05060a', win(t, a - 0.35, a, a, a + 0.4) * 0.85);
    st.overlay('#000', win(t, tempos.final - 1.2, tempos.final, tempos.final, tempos.final + 0.1));
  },
  legenda(st, t) { if (t < tempos.final - 0.2) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
