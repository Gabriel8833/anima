// NO PRÓXIMO NATAL — melancólico (56 s), padrão visual cinema: tons frios, amarelos envelhecidos, luz suave
import { sstep, win } from '../../motor/base.js';
import { cenas, CORTES, AMBIENTE } from './cenas/cenas.js';
import { blocosCinema, legendaCinema, posCinema } from '../../motor/cinema.js';

const tempos = await (await fetch(new URL('./tempos.json', import.meta.url))).json();
const LEG = blocosCinema(tempos);
const DUR = tempos.duracao;
const QUENTES = new Set(['janela', 'ceia', 'sala', 'entrada']);

export default {
  tempos, duracao: DUR,
  cenas,
  composicao(st, t, idx) {
    const q = QUENTES.has(AMBIENTE(t));
    posCinema(st, t, { bloom: 0.42, quente: q ? 0.1 : 0.02, frio: q ? 0.08 : 0.2, contraste: 0.12, poeira: q ? 0.3 : 0.18 });
    // leve dessaturação (aspecto de filme antigo)
    const c = st.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.18; c.fillStyle = '#808080'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore();
    st.vignette(0.6);
    st.grain(idx, 0.05);
    st.overlay('#000', 1 - sstep(0, 0.8, t));
    for (const a of CORTES) if (a > 0.5) st.overlay('#050814', win(t, a - 0.08, a, a, a + 0.16) * 0.35);
    st.overlay('#000', sstep(DUR - 1.2, DUR, t));
  },
  legenda(st, t) { legendaCinema(st, t, LEG, { ate: DUR - 0.6 }); },
};
