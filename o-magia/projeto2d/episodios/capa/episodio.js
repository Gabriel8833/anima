// Capa (thumbnail) — 1920×1080, exportada também em 1280×720
import { kael, roxo, marcas, aldran } from '../../personagens/elenco.js';
import { simbolo, magiaRoxa, vilarejo, roxoF } from '../../cenarios/fantasia.js';
import { bolaFogo } from '../ep01/cenas/cenasB.js';
import { pose } from '../ep01/cenas/comum.js';

const t = 12.4;
export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { const P = kael(); return { desenhar() {
    pose(P, 1300, 1000, t); P.y = 960; P.ik(-1, -150, -300); P.ik(1, 150, -300); P.exp = 'raiva'; P.boca = 'dentes'; P.olhar = [-0.15, 0]; P.vento = 1; P.olhoTam = 1.08; roxo(P, 1); P.brilhoOlhos = 1.1;
    const [hx, hy] = P.cabeca(); const z = 3.0; st.setCam(hx - 290 / z, hy + 50, z);
    vilarejo(st, t, { fase: 'noite', fogo: 1 });
    st.mundo(c => { simbolo(c, hx, hy + 40, 330, t, 0.85); magiaRoxa(c, hx, hy + 150, 360, t, 1); P.draw(c, t); marcas(c, P, 1, t); });
    roxoF(st, 0.45); st.vignette(0.5);
    const c = st.c; const g = c.createLinearGradient(0, 0, 1100, 0); g.addColorStop(0, 'rgba(8,4,16,0.9)'); g.addColorStop(0.7, 'rgba(8,4,16,0.5)'); g.addColorStop(1, 'rgba(8,4,16,0)'); c.fillStyle = g; c.fillRect(0, 0, 1100, 1080);
    const linhas = [['ELE NASCEU COM A', '#f2f0f8', 96], ['MAGIA', '#c47cff', 200], ['PROIBIDA', '#c47cff', 200]];
    c.textAlign = 'left'; c.lineJoin = 'round'; let y = 330;
    linhas.forEach(([txt, cor, sz]) => { c.font = `900 ${sz}px Inter, sans-serif`; const w = c.measureText(txt).width, s = Math.min(1, 980 / w); y += sz * 0.95; c.save(); c.translate(80, y); c.scale(s, 1); c.shadowColor = cor === '#c47cff' ? 'rgba(170,80,255,0.9)' : 'rgba(0,0,0,0.8)'; c.shadowBlur = 40; c.lineWidth = sz * 0.16; c.strokeStyle = '#0a0414'; c.strokeText(txt, 0, 0); c.shadowBlur = cor === '#c47cff' ? 30 : 0; c.fillStyle = cor; c.fillText(txt, 0, 0); c.restore(); y += 10; });
    c.font = '700 46px Inter, sans-serif'; c.fillStyle = '#e8d8ff'; c.fillText('EPISÓDIO 1', 86, y + 90);
  } }; } }],
  composicao() {},
};
