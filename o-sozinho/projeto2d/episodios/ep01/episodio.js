// POR QUE ALGUMAS PESSOAS PREFEREM FICAR SOZINHAS? — episódio longo 16:9 (narração em MP3 do usuário)
import { sstep, win } from '../../motor/base.js';
import { DURACAO, borda } from './cenas/comum.js';
import { bloco1, bloco2, bloco3 } from './cenas/cenas1.js';
const mods = [bloco1, bloco2, bloco3];
try { const m2 = await import('./cenas/cenas2.js'); mods.push(m2.bloco4, m2.bloco5, m2.bloco6); } catch (e) { if (!String(e).includes('Failed to fetch')) throw e; }
try { const m3 = await import('./cenas/cenas3.js'); mods.push(m3.bloco7, m3.bloco8, m3.bloco9, m3.bloco10); } catch (e) { if (!String(e).includes('Failed to fetch')) throw e; }
const cenas = mods.flatMap(f => f());
const cortes = cenas.slice(1).map(c => c.inicio);
const blocos = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(borda);

export default {
  tempos: { duracao: DURACAO }, duracao: DURACAO, cenas,
  composicao(st, t, idx) {
    st.vignette(0.38);
    st.grain(idx, 0.03);
    st.overlay('#000', 1 - sstep(0, 1.6, t));
    st.overlay('#000', sstep(DURACAO - 2.4, DURACAO - 0.3, t));
    for (const a of cortes) st.overlay('#000', win(t, a - 0.12, a, a, a + 0.18) * (blocos.some(b => Math.abs(b - a) < 0.01) ? 0.9 : 0.35));
  },
  legenda() {},
};
