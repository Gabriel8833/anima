// COISAS DE CRIANÇA QUE VOCÊ AINDA FAZ — interruptor, sombra-monstro, piso da calçada, interior do carro, corações de videogame.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut, easeBack } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../motor/desenho.js';
export * from './silencio.js';
export { cidade, CH, carroS, glitch } from './sonhos.js';
const W = 1080, H = 1920;

export function interruptor(c, x, y, on = 1) { rrect(c, x - 34, y - 50, 68, 100, 10, '#f4f0e8', { lw: 5 }); rrect(c, x - 12, y - 28, 24, 56, 6, '#e0dcd2', { lw: 4 }); rrect(c, x - 10, on ? y - 26 : y + 2, 20, 24, 5, '#ffffff', { lw: 3 }); }
// sombra-monstro (silhueta escura com olhos e garras); k = 0..1 presença
export function sombraMonstro(c, x, y, s, t, k = 1) {
  if (k <= 0.01) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= k;
  const w = (i) => Math.sin(t * 9 + i) * 14;
  shape(c, cc => { cc.moveTo(-160, 0); cc.quadraticCurveTo(-200 + w(1), -300, -120, -460); cc.lineTo(-150, -560); cc.lineTo(-80, -500); cc.quadraticCurveTo(0, -540, 80, -500); cc.lineTo(150, -560); cc.lineTo(120, -460); cc.quadraticCurveTo(210 + w(2), -300, 170, 0);
    for (let i = 0; i < 6; i++) cc.quadraticCurveTo(140 - i * 56, -40 - (i % 2) * 40 + w(i), 110 - i * 56, 0); cc.closePath(); }, 'rgba(6,4,14,0.92)', { stroke: null });
  for (const sd of [1]) { shape(c, cc => { cc.moveTo(120, -330); cc.quadraticCurveTo(260, -360 + w(3), 330, -300); for (let k2 = 0; k2 < 3; k2++) { cc.lineTo(380, -320 + k2 * 30); cc.lineTo(340, -300 + k2 * 30); } cc.quadraticCurveTo(250, -260, 120, -270); cc.closePath(); }, 'rgba(6,4,14,0.92)', { stroke: null }); }
  for (const ex of [-45, 45]) { glow(c, ex, -400, 60, '#ff3a3a', 0.8); ellipse(c, ex, -400, 22, 12, '#ffdd44', { stroke: null }, ex > 0 ? 0.3 : -0.3); }
  shape(c, cc => { cc.moveTo(-60, -330); cc.quadraticCurveTo(0, -290, 60, -330); cc.lineTo(40, -320); cc.lineTo(30, -335); cc.lineTo(15, -318); cc.lineTo(0, -335); cc.lineTo(-15, -318); cc.lineTo(-30, -335); cc.lineTo(-40, -320); cc.closePath(); }, '#ffffff', { stroke: null, alpha: 0.85 });
  c.restore();
}
// faixas de piso da calçada (linhas bem marcadas): vista lateral
export const LADO = 150;   // espaçamento das linhas
export function pisoLinhas(c, x0, x1, y0, y1, { aviso = null, t = 0 } = {}) {
  vgrad(c, x0, y0, x1 - x0, y1 - y0, [[0, '#d8d0c4'], [1, '#bcb4a8']]);
  for (let x = Math.floor(x0 / LADO) * LADO; x < x1; x += LADO) { const perigo = aviso != null && Math.abs(x - aviso) < 2; line(c, [[x, y0], [x - 26, y1]], perigo ? '#e2473a' : '#6a6258', perigo ? 10 : 6); if (perigo) glow(c, x - 13, (y0 + y1) / 2, 140, '#ff3a3a', 0.5 + 0.3 * Math.sin(t * 20)); }
  line(c, [[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]], 'rgba(90,80,70,0.35)', 4);
}
// vista de cima: grade de ladrilhos
export function ladrilhosTopo(c, cx, cy, s, ofs, { aviso = null, t = 0 } = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  vgrad(c, -800, -1200, 1600, 2400, [[0, '#d8d0c4'], [1, '#c4bcb0']]);
  const L2 = 240;
  for (let y = -1200 + (ofs % L2); y < 1200; y += L2) { const perigo = aviso != null && Math.abs(y - aviso) < L2 / 2; line(c, [[-800, y], [800, y]], perigo ? '#e2473a' : '#6a6258', perigo ? 14 : 8); if (perigo) glow(c, 0, y, 260, '#ff3a3a', 0.4 + 0.3 * Math.sin(t * 20)); }
  for (let x = -720; x < 800; x += L2) line(c, [[x, -1200], [x, 1200]], '#6a6258', 8);
  c.restore();
}
export function tenisTopo(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); ellipse(c, 0, 0, 48, 100, '#e8e4dc', { lw: 6 }); ellipse(c, 0, 60, 40, 30, '#c8c0b0', { lw: 4 }); for (let k = 0; k < 4; k++) line(c, [[-18, -40 + k * 18], [18, -40 + k * 18]], '#2f5aa8', 5); c.restore(); }
// corações de videogame (pixel)
export function coracaoPixel(c, x, y, s, cheio = 1, pisca = 0) {
  const M = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'];
  c.save(); c.translate(x, y); c.scale(s, s); if (pisca) c.globalAlpha *= 0.3 + 0.7 * pisca;
  M.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') { c.fillStyle = cheio ? '#e2302a' : '#3a3a44'; c.fillRect(i * 10 - 40, j * 10 - 30, 10, 10); } }));
  c.strokeStyle = '#1a1a20'; c.lineWidth = 3; c.strokeRect(-40, -30, 80, 60); c.restore();
}

// ---------- interior do carro à noite (vista lateral) ----------
export const BANCO_F = 700, BANCO_T = 230, CARRO_Y = 1500;
export function carroDentro(st, t, { desf = 1, extra = null, vel = 1, retrovisor = null, giro = 0 } = {}) {
  st.camada(0.3, c => {   // rua passando lá fora
    vgrad(c, -1600, 0, 4200, 2400, [[0, '#060a18'], [0.6, '#111c38'], [1, '#1a2238']]);
    const off = (t * 900 * vel) % 900;
    for (let i = -2; i < 6; i++) { const x = i * 900 - off; line(c, [[x, 700], [x, 1400]], '#2a2e3a', 16); glow(c, x + 60, 700, 260, '#ffc070', 0.55); circle(c, x + 60, 700, 16, '#fff0c0', { stroke: null }); }
    for (let i = 0; i < 12; i++) { const x = ((i * 380 - t * 500 * vel) % 4500 + 4500) % 4500 - 1500; rrect(c, x, 1000 + (i % 3) * 60, 200 + (i % 2) * 120, 400, 4, '#121830', { stroke: null }); rrect(c, x + 30, 1040 + (i % 3) * 60, 30, 30, 2, '#ffd890', { stroke: null, alpha: 0.6 }); }
  });
  st.mundo(c => {
    c.save(); c.fillStyle = '#2a2e3c'; c.beginPath(); c.rect(-800, 0, 2600, 2400);
    c.moveTo(1060, 1000); c.lineTo(460, 1000); c.lineTo(460, 1340); c.lineTo(1120, 1340); c.closePath();
    c.moveTo(400, 1010); c.lineTo(-40, 1010); c.lineTo(-120, 1340); c.lineTo(400, 1340); c.closePath();
    c.fill('evenodd'); c.restore();
    rrect(c, 400, 990, 60, 360, 10, '#343848', { lw: 5 });   // coluna central
    rrect(c, -800, 910, 2600, 80, 20, '#3a3e4e', { lw: 5 });   // teto
    // banco traseiro vazio
    rrect(c, BANCO_T - 210, 1120, 70, 340, 26, '#4a4256', { lw: 5 }); rrect(c, BANCO_T - 200, 1420, 420, 110, 30, '#4a4256', { lw: 5 }); rrect(c, BANCO_T - 190, 990, 60, 150, 20, '#4a4256', { lw: 5 });
    // banco do motorista (atrás do personagem)
    rrect(c, BANCO_F - 175, 1060, 90, 420, 30, '#4a4256', { lw: 5 }); rrect(c, BANCO_F - 165, 940, 70, 140, 22, '#4a4256', { lw: 5 }); rrect(c, BANCO_F - 160, 1400, 320, 90, 30, '#4a4256', { lw: 5 });
    // volante (as mãos ficam por cima)
    c.save(); c.translate(950, 1300); c.rotate(-0.3 + giro); ellipse(c, 0, 0, 30, 110, null, { stroke: '#15151c', lw: 20 }); c.restore(); line(c, [[965, 1310], [1050, 1380]], '#15151c', 18);
    extra?.(c);
    // retrovisor
    line(c, [[880, 990], [880, 1036]], '#2a2a30', 10); rrect(c, 780, 1036, 200, 70, 18, '#2a2a30', { lw: 5 });
    c.save(); c.beginPath(); c.roundRect(792, 1046, 176, 50, 12); c.clip(); vgrad(c, 792, 1046, 176, 50, [[0, '#2a3450'], [1, '#141a2a']]); retrovisor?.(c); c.restore();
    // luz de poste varrendo o interior
    const ph = ((t * 0.9 * vel) % 1.4) / 1.4, lx = lerp(1500, -600, ph); glow(c, lx, 1200, 500, '#ffb860', 0.22);
  });
  st.camada(0, c => { const g = c.createRadialGradient(540, 960, 300, 540, 960, 1200); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,0.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
}
// primeiro plano: painel e porta (desenhados depois do personagem; escondem as pernas)
export function bancoFrente(c) { shape(c, cc => { cc.moveTo(-800, 1470); cc.lineTo(1000, 1470); cc.quadraticCurveTo(1060, 1340, 1180, 1330); cc.lineTo(1900, 1330); cc.lineTo(1900, 2600); cc.lineTo(-800, 2600); cc.closePath(); }, '#20222c', { lw: 6 }); rrect(c, 1130, 1350, 110, 44, 10, '#0a3a4a', { lw: 3 }); glow(c, 1185, 1372, 140, '#7ae0ff', 0.45); line(c, [[-800, 1530], [960, 1530]], '#2e3140', 8); }
export function volante() {}
