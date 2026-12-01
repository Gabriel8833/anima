// Capa (thumbnail) do documentário — 1920×1080, exportada em 1280×720
import { cama } from '../../cenarios/sozinho.js';
import { FL } from '../../cenarios/sozinho.js';
import { janelaChuvaFrente, noite, relogio } from '../../cenarios/desperdicio.js';
import { glow, ellipse, sparkle } from '../../motor/desenho.js';
import { theo } from '../../personagens/elenco.js';
import { quartoNoite, theoCama } from '../ep01/cenas/cenasA.js';

const t = 7.3;
export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { const P = theo(); return { desenhar() {
    const z = 2.15; st.setCam(960 - 420 / z, FL - 330, z);
    quartoNoite(st, t, { relogioH: 3.2, farol: false });
    st.mundo(c => { cama(c, 960); theoCama(c, P, t, 960, { olhar: [-0.35, 0.55], palp: 0.38, piscar: 0, boca: 'triste' });
      glow(c, 1500, 380, 520, '#ffd8a0', 0.18); });
    noite(st, 0.75); st.vignette(0.45);
    janelaChuvaFrente(st.c, 1.7, 0.45, { moldura: false });
    const c = st.c;
    // degradê escuro à esquerda para o texto
    const g = c.createLinearGradient(0, 0, 1150, 0); g.addColorStop(0, 'rgba(6,8,16,0.92)'); g.addColorStop(0.75, 'rgba(6,8,16,0.55)'); g.addColorStop(1, 'rgba(6,8,16,0)'); c.fillStyle = g; c.fillRect(0, 0, 1150, 1080);
    // relógio pequeno (tempo passando)
    c.save(); c.globalAlpha = 0.9; relogio(c, 170, 170, 78, 11.92, { tic: 50, cor: '#3a3e52' }); c.restore();
    const linhas = [['ESTOU', '#f2f3f8', 150], ['DESPERDIÇANDO', '#ffd24a', 150], ['MINHA VIDA?', '#f2f3f8', 150]];
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    linhas.forEach(([txt, cor, sz], i) => { const y = 470 + i * 175; c.font = `900 ${sz}px Inter, sans-serif`; let w = c.measureText(txt).width, s = Math.min(1, 1020 / w); c.save(); c.translate(90, y); c.scale(s, 1);
      c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 30; c.lineWidth = 22; c.strokeStyle = '#05060c'; c.strokeText(txt, 0, 0); c.shadowBlur = 0; c.fillStyle = cor; c.fillText(txt, 0, 0); c.restore(); });
    c.font = '600 44px Inter, sans-serif'; c.fillStyle = 'rgba(220,226,240,0.85)'; c.fillText('o que ninguém te explica sobre o tempo', 96, 1000);
  } }; } }],
  composicao() {},
};
