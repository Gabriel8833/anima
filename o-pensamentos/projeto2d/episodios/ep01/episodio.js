// E SE OS PENSAMENTOS APARECESSEM ESCRITOS ACIMA DAS CABEÇAS? — filme de 9:30 (legenda baixa, com destaque amarelo)
import { sstep, win } from '../../motor/base.js';
import { c1, c2, c3, c4, c5, c6, c7, c8 } from './cenas/cenas.js';
import { blocosLegenda, legendaDestaque } from '../../motor/serie.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
tempos.tela_preta = tempos.narracao[tempos.narracao.length - 1].fim + 0.2;
const LEG = blocosLegenda(tempos);
const DESTAQUES = ['escondido', 'pensamento', 'mentira', 'cabeça', 'sapato', 'moreninho', 'ferro', 'guerra', 'Lucas', 'estranha', 'frase', 'gás', 'olhos', 'ele', 'pensamentos', 'presente',
  'divertido', 'estádio', 'soltou', 'família', 'ganho', 'melhor', 'almoço', 'comédia', 'coragem', 'engraçado', 'Marina', 'pensava', 'antes', 'distante', 'exagerando', 'pedra', 'prova', 'perdendo',
  'mãe', 'crochê', 'sorriso', 'favorito', 'menino', 'tudo', 'segredos', 'saudade', 'silêncio', 'afastar', 'cansativo', 'assustador', 'cortinas', 'gritar', 'espelho', 'próprio', 'noite', 'falo',
  'conversar', 'praça', 'nervosas', 'ler', 'falou', 'suficiente', 'sentia', 'sozinha', 'simples', 'mão', 'aconteceu', 'fumaça', 'limpo', 'embora', 'observar', 'ali', 'domingo', 'pessoa',
  'fundo', 'alta', 'janela', 'você', 'ler?'];

export default {
  tempos, duracao: tempos.duracao,
  cenas: [c1, c2, c3, c4, c5, c6, c7, c8],
  composicao(st, t, idx) {
    st.vignette(0.42);
    st.grain(idx, 0.02);
    st.overlay('#000', 1 - sstep(0, 1.5, t));
    for (const a of [c2.inicio, c3.inicio, c4.inicio, c5.inicio, c6.inicio, c7.inicio, c8.inicio]) st.overlay('#05060a', win(t, a - 0.45, a, a, a + 0.5) * 0.9);
  },
  legenda(st, t) { if (t < tempos.final - 0.2) legendaDestaque(st, t, LEG, tempos, DESTAQUES, 1600); },
};
