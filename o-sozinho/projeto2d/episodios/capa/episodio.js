// Capa (thumbnail) — 1920×1080, exportada também em 1280×720
import { caioS, figurante } from '../../personagens/elenco.js';
import { glow, circle } from '../../motor/desenho.js';
import { ceu, terraco, beirada, terracoFesta, quente } from '../../cenarios/sozinho.js';
import { pose, sentado } from '../ep01/cenas/comum.js';

const t = 6.3;
export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { const P = caioS(), G = [1, 2, 3, 4, 5].map(figurante); return { desenhar() {
    pose(P, 980, 1040, t); P.vento = 1; P.ik(-1, -112, -142); P.ik(1, 112, -142); P.exp = 'normal'; P.boca = 'sorriso'; P.palp = 0.22; P.olhar = [0.35, -0.15]; P.piscar = 0;
    // posiciona o corpo sentado para ler a cabeça
    const z = 2.6; let hx = 980, hy = 720;
    st.setCam(0, 0, 1); st.mundo(c => { c.save(); c.globalAlpha = 0; sentado(c, P, 900, null, t); c.restore(); [hx, hy] = P.cabeca(); });
    st.setCam(hx - (1390 - 960) / z, hy + 40, z);
    ceu(st, t, { fase: 'por', sol: 0.3, base: 760 }); terraco(st, t, { fase: 'por', luz: 1 });
    st.mundo(c => {
      // festa ao longe, atrás dele (pequena, com luzes)
      c.save(); c.translate(hx + 150, hy + 120); c.scale(0.2, 0.2); terracoFesta(c, 0, 0, 900, t, 1);
      G.forEach((Q, i) => { pose(Q, 90 + i * 170, -10, t, i); Q.jump = (i % 2) * 16; Q.ik(-1, -110, -330 + (i % 2) * 40); Q.ik(1, 110, -330 - (i % 2) * 40); Q.exp = 'feliz'; Q.boca = 'aberta'; Q.draw(c, t); }); c.restore();
      glow(c, hx - 20, hy - 20, 420, '#ffb070', 0.55); beirada(c, -1400, 3400, 900); sentado(c, P, 900, null, t, { balanca: 0.4 });
    });
    quente(st, 0.75); st.vignette(0.45);
    const c = st.c; const g = c.createLinearGradient(0, 0, 1150, 0); g.addColorStop(0, 'rgba(20,10,30,0.88)'); g.addColorStop(0.7, 'rgba(20,10,30,0.5)'); g.addColorStop(1, 'rgba(20,10,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 1150, 1080);
    const linhas = [['POR QUE ALGUMAS', '#fff6ea', 104], ['PESSOAS PREFEREM', '#fff6ea', 104], ['FICAR', '#ffc060', 190], ['SOZINHAS?', '#ffc060', 190]];
    c.textAlign = 'left'; c.lineJoin = 'round'; let y = 150;
    linhas.forEach(([txt, cor, sz]) => { c.font = `900 ${sz}px Inter, sans-serif`; const w = c.measureText(txt).width, s = Math.min(1, 1000 / w); y += sz * 0.95; c.save(); c.translate(80, y); c.scale(s, 1); c.shadowColor = cor === '#ffc060' ? 'rgba(255,150,60,0.8)' : 'rgba(0,0,0,0.8)'; c.shadowBlur = 36; c.lineWidth = sz * 0.16; c.strokeStyle = '#140a1e'; c.strokeText(txt, 0, 0); c.shadowBlur = cor === '#ffc060' ? 24 : 0; c.fillStyle = cor; c.fillText(txt, 0, 0); c.restore(); y += 12; });
  } }; } }],
  composicao() {},
};
