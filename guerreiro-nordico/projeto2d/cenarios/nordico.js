// "O guerreiro" — saga nórdica: fiorde com navio, salão da casa comprida, vila na neve, campo de batalha,
// colina ao pôr do sol, vila destruída, alvorada e o campo verde à beira-mar. Tudo original.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, limb } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { raios } from '../motor/cinema.js';

export const W = 1080, H = 1920;
export const CHAO = 1640;     // pés no chão (exteriores e salão)
export const BANCO = 1470;    // topo da cama-banco no salão

export function faixa(st, p, m = 600) {
  const k = st.cam, z = 1 + (k.zoom - 1) * p, xc = 540 + (k.x - 540) * p, h = 540 / z + m;
  return [xc - h, xc + h];
}

// ================== céu (tela) ==================
const CEUS = {
  mar: [[0, '#4a5a74'], [0.5, '#8a9aae'], [0.8, '#c8ccd0'], [1, '#e0dcd4']],
  manha: [[0, '#6f88a8'], [0.55, '#b4c2d0'], [1, '#e4e4e0']],
  cinza: [[0, '#565c66'], [0.55, '#8e9094'], [1, '#bab2a4']],
  sangue: [[0, '#3a2026'], [0.5, '#7a3a34'], [1, '#c87a5a']],
  porDoSol: [[0, '#2e2448'], [0.35, '#7a3a52'], [0.62, '#e0744a'], [0.85, '#ffb46a'], [1, '#ffe0a0']],
  neve: [[0, '#5a6474'], [0.6, '#9aa2ac'], [1, '#c8ccd0']],
  alvorada: [[0, '#28345a'], [0.4, '#6a5a7e'], [0.66, '#d8866a'], [0.85, '#ffc488'], [1, '#fff0c8']],
  verao: [[0, '#4f98dc'], [0.55, '#9ccbee'], [1, '#eef0dc']],
};
export function ceu(st, tipo, { sol = null, t = 0 } = {}) {
  st.camada(0, c => {
    vgrad(c, -300, -300, W + 600, H + 600, CEUS[tipo]);
    if (sol) { glow(c, sol.x, sol.y, sol.r * 7, sol.halo || '#fff0c8', sol.ha ?? 0.7); glow(c, sol.x, sol.y, sol.r * 2.2, '#ffffff', 0.6); circle(c, sol.x, sol.y, sol.r, sol.cor || '#fffbe8', { stroke: null }); }
  });
}
function estratos(st, p, y0, cor, a, seed, desf = 6) {
  const [x0, x1] = faixa(st, p, 1200);
  camadaDesf(st, p, desf, c => { const r = rng(seed); c.save(); c.globalAlpha = a; for (let i = Math.floor(x0 / 500) - 1; i < x1 / 500 + 1; i++) { const r2 = rng(seed + i * 13); ellipse(c, i * 500 + r2() * 200, y0 + r2() * 260, 380 + r2() * 300, 34 + r2() * 30, cor, { stroke: null }); } c.restore(); });
}
function cumulos(st, p, y0, t, seed) {
  const [x0, x1] = faixa(st, p, 1200);
  camadaDesf(st, p, 3, c => { for (let i = Math.floor(x0 / 700) - 1; i < x1 / 700 + 1; i++) { const r = rng(seed + i * 7), cx = i * 700 + r() * 300 + t * 6, cy = y0 + r() * 300; for (let k = 0; k < 6; k++) circle(c, cx + (k - 2.5) * 70, cy - Math.sin(k / 5 * Math.PI) * 70, 70 + r() * 40, '#ffffff', { stroke: null, alpha: 0.85 }); ellipse(c, cx, cy + 30, 240, 40, '#e4ecf4', { stroke: null, alpha: 0.9 }); } });
}

// ================== montanhas e mar ==================
export function cordilheira(c, x0, x1, yb, h, w, seed, cor, neve, sombra) {
  rrect(c, x0 - 200, yb - 4, x1 - x0 + 400, 1400, 0, cor, { stroke: null });
  for (let i = Math.floor(x0 / w) - 2; i < x1 / w + 2; i++) {
    const r = rng(seed * 1000 + i * 7 + 3), px = i * w + (r() - 0.5) * w * 0.5, ph = h * (0.55 + 0.45 * r()), pw = w * (0.75 + 0.55 * r());
    poly(c, [[px - pw, yb], [px - pw * 0.3, yb - ph * 0.7], [px, yb - ph], [px + pw * 0.4, yb - ph * 0.62], [px + pw, yb]], cor, { stroke: null });
    poly(c, [[px, yb - ph], [px + pw * 0.4, yb - ph * 0.62], [px + pw, yb], [px + pw * 0.1, yb], [px + pw * 0.05, yb - ph * 0.5]], sombra, { stroke: null });
    if (neve) { const k = 0.34; poly(c, [[px - pw * 0.3 * k / 0.3 * 0.55, yb - ph + ph * k * 0.9], [px, yb - ph], [px + pw * 0.4 * k / 0.38 * 0.6, yb - ph + ph * k * 0.8], [px + pw * 0.12, yb - ph + ph * k * 0.55], [px + pw * 0.02, yb - ph + ph * k * 1.1], [px - pw * 0.12, yb - ph + ph * k * 0.6]], neve, { stroke: null });
      poly(c, [[px, yb - ph], [px + pw * 0.4 * k / 0.38 * 0.6, yb - ph + ph * k * 0.8], [px + pw * 0.12, yb - ph + ph * k * 0.55], [px + pw * 0.02, yb - ph + ph * k * 1.1]], 'rgba(120,140,170,0.35)', { stroke: null }); }
  }
}
export function mar(c, x0, x1, y, t, { c1 = '#4a6278', c2 = '#1e2c3a', espuma = 0.5, reflexo = null } = {}) {
  vgrad(c, x0, y, x1 - x0, 1600, [[0, c1], [0.4, mix(c1, c2, 0.6)], [1, c2]]);
  if (reflexo) { c.save(); c.globalAlpha = reflexo.a; for (let j = 0; j < 26; j++) { const yy = y + 6 + j * j * 1.6, w = reflexo.w * (0.3 + j * 0.06); rrect(c, reflexo.x - w / 2 + Math.sin(t * 2 + j) * 20, yy, w, 3 + j * 0.3, 2, reflexo.cor, { stroke: null }); } c.restore(); }
  for (let j = 0; j < 16; j++) {
    const yy = y + 10 + j * j * 5.5, amp = 2 + j * 0.9, fr = 0.012 / (1 + j * 0.08);
    c.beginPath(); for (let x = Math.floor(x0 / 40) * 40; x <= x1; x += 40) { const v = yy + Math.sin(x * fr + t * (1.2 + j * 0.05) + j * 1.7) * amp; x === Math.floor(x0 / 40) * 40 ? c.moveTo(x, v) : c.lineTo(x, v); }
    c.strokeStyle = `rgba(230,240,250,${0.08 + j * 0.012})`; c.lineWidth = 2 + j * 0.35; c.stroke();
  }
  if (espuma > 0) { const r = rng(21); for (let i = 0; i < 70; i++) { const fx = x0 + r() * (x1 - x0), j = r() * 15, yy = y + 10 + j * j * 5.5, ph = (t * 0.5 + r()) % 1; c.save(); c.globalAlpha = espuma * Math.sin(ph * Math.PI); ellipse(c, fx + ph * 30, yy, 14 + j * 3, 2 + j * 0.4, '#f4f8fa', { stroke: null }); c.restore(); } }
}

// ================== navio ==================
const gy = x => -160 + 30 * (1 - (x / 390) ** 2);   // altura da borda do casco
function tNavio(c, x, y, s, t, bal) { c.translate(x, y + Math.sin(t * 1.3) * 8 * bal); c.rotate(Math.sin(t * 1.05) * 0.022 * bal); c.scale(s, s); }
export function navioVela(c, x, y, s, t, { bal = 1, vento = 1 } = {}) {
  c.save(); tNavio(c, x, y, s, t, bal);
  for (const sd of [-1, 1]) line(c, [[0, -950], [sd * 450, -320]], '#2a1e16', 3);
  rrect(c, -11, -970, 22, 860, 6, '#5a3a22', { lw: 4 });
  const b = (26 + Math.sin(t * 2.1) * 12) * vento;
  const vela = cc => { cc.moveTo(-290, -872); cc.lineTo(290, -872); cc.quadraticCurveTo(306 + b * 0.5, -620, 282, -390); cc.quadraticCurveTo(0, -386 + b * 1.4, -282, -390); cc.quadraticCurveTo(-306 + b * 0.5, -620, -290, -872); cc.closePath(); };
  shape(c, vela, '#e4d8bf');
  c.save(); c.beginPath(); vela(c); c.clip();
  for (let k = -4; k <= 4; k += 2) { c.fillStyle = '#962c24'; c.beginPath(); c.moveTo(k * 64 - 32, -890); c.lineTo(k * 64 + 32, -890); c.lineTo(k * 70 + 35, -350); c.lineTo(k * 70 - 35, -350); c.closePath(); c.fill(); }
  const g = c.createLinearGradient(-300, 0, 300, 0); g.addColorStop(0, 'rgba(0,0,0,0.3)'); g.addColorStop(0.45, 'rgba(255,255,255,0.1)'); g.addColorStop(1, 'rgba(0,0,0,0.32)'); c.fillStyle = g; c.fillRect(-330, -900, 660, 560);
  c.fillStyle = 'rgba(60,40,30,0.18)'; for (let k = 0; k < 4; k++) c.fillRect(-300, -800 + k * 110, 600, 3);
  c.restore(); shape(c, vela, null, { lw: 5 });
  rrect(c, -310, -888, 620, 18, 8, '#5a3a22', { lw: 4 });
  c.restore();
}
export function navioCasco(c, x, y, s, t, { bal = 1, remos = 1, tripulacao = 0 } = {}) {
  c.save(); tNavio(c, x, y, s, t, bal);
  if (tripulacao) { const r = rng(9); for (let i = 0; i < 9; i++) { const hx = -330 + i * 82 + r() * 20, hy = gy(hx) - 34 - r() * 10; circle(c, hx, hy, 26, '#fbf7ef', { lw: 4 }); shape(c, cc => { cc.moveTo(hx - 27, hy - 4); cc.quadraticCurveTo(hx, hy - 52, hx + 27, hy - 4); cc.closePath(); }, '#7a7e88', { lw: 3 }); } }
  const casco = cc => { cc.moveTo(-472, -336); cc.quadraticCurveTo(-504, -170, -382, -48); cc.quadraticCurveTo(0, 42, 382, -48); cc.quadraticCurveTo(504, -170, 472, -336); cc.lineTo(438, -322); cc.quadraticCurveTo(442, -198, 390, -160); cc.quadraticCurveTo(0, -100, -390, -160); cc.quadraticCurveTo(-442, -198, -438, -322); cc.closePath(); };
  shape(c, casco, '#5e3e26');
  c.save(); c.beginPath(); casco(c); c.clip();
  for (let k = 1; k <= 4; k++) { c.beginPath(); c.moveTo(-470, -250 + k * 46); c.quadraticCurveTo(0, -96 + k * 34, 470, -250 + k * 46); c.strokeStyle = 'rgba(28,16,10,0.55)'; c.lineWidth = 3; c.stroke(); }
  const g = c.createLinearGradient(0, -160, 0, 40); g.addColorStop(0, 'rgba(255,220,180,0.12)'); g.addColorStop(1, 'rgba(10,5,5,0.5)'); c.fillStyle = g; c.fillRect(-520, -400, 1040, 460);
  c.restore();
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 446, -352); circle(c, 0, 0, 30, '#5e3e26', { lw: 5 }); shape(c, cc => { cc.arc(0, 0, 18, 0, Math.PI * 1.6); }, null, { lw: 4 }); circle(c, 0, 0, 6, OUT, { stroke: null }); c.restore(); }
  const cores = ['#2f5a6a', '#962c24', '#e2d6b8', '#c8a040'];
  for (let i = 0; i < 9; i++) { const sx = -324 + i * 81, sy = gy(sx) + 14; circle(c, sx, sy, 36, cores[i % 4], { lw: 4 }); circle(c, sx, sy, 36, null, { stroke: '#6a6c74', lw: 5 }); circle(c, sx, sy, 10, '#9a9ca4', { lw: 3 }); }
  if (remos) for (let i = 0; i < 8; i++) { const ox = -300 + i * 86, oy = gy(ox) + 52, ph = t * 2.3 + i * 0.12, ex = ox - 80 + Math.sin(ph) * 80, ey = 170 + Math.cos(ph) * 26; line(c, [[ox, oy], [ex, ey]], '#7a5a3a', 8); line(c, [[ox, oy], [ex, ey]], OUT, 2); ellipse(c, ex, ey, 10, 26, '#7a5a3a', { lw: 3 }, Math.atan2(ey - oy, ex - ox) - Math.PI / 2); }
  c.save(); c.globalAlpha = 0.8; for (let k = 0; k < 6; k++) { const u = (t * 0.8 + k / 6) % 1; ellipse(c, 380 + u * 80 - k * 6, 10 + u * 30, 60 + u * 80, 10 + u * 6, '#f2f6f8', { stroke: null, alpha: 1 - u }); } c.restore();
  ellipse(c, 0, 18, 420, 16, 'rgba(240,246,250,0.5)', { stroke: null });
  c.restore();
}

// ================== salão (casa comprida, interior) ==================
export const LAR_X = -420;
function paredeSalao(c, x0, x1, t, fogo) {
  vgrad(c, x0, -500, x1 - x0, CHAO + 500, [[0, '#1c120c'], [0.5, '#3a2618'], [1, '#2a1a10']]);
  for (let X = Math.floor(x0 / 70) * 70; X < x1; X += 70) { const r = rng(X * 3 + 1); rrect(c, X + 2, 60, 66, CHAO - 60, 3, mix('#4a3020', '#3a2416', r()), { stroke: 'rgba(10,5,2,0.7)', lw: 3 }); }
  for (let i = Math.floor(x0 / 760) - 1; i < x1 / 760 + 1; i++) {
    const x = i * 760 + 200;
    rrect(c, x - 34, -100, 68, CHAO + 100, 6, '#24160e', { lw: 4 });
    const r = rng(i + 50), k = ((i % 3) + 3) % 3;
    if (k === 0) { circle(c, x + 260, 760, 110, '#2f5a6a', { lw: 5 }); shape(c, cc => { cc.moveTo(x + 260, 760); cc.arc(x + 260, 760, 106, -Math.PI / 2, 0); cc.closePath(); cc.moveTo(x + 260, 760); cc.arc(x + 260, 760, 106, Math.PI / 2, Math.PI); cc.closePath(); }, '#d8ccb0', { stroke: null }); circle(c, x + 260, 760, 110, null, { stroke: '#5a5c64', lw: 9 }); circle(c, x + 260, 760, 24, '#8a8c94', { lw: 4 }); }
    if (k === 1) { shape(c, cc => { cc.moveTo(x + 150, 600); cc.quadraticCurveTo(x + 260, 560, x + 370, 600); cc.quadraticCurveTo(x + 400, 800, x + 350, 1000); cc.quadraticCurveTo(x + 260, 1040, x + 170, 1000); cc.quadraticCurveTo(x + 120, 800, x + 150, 600); cc.closePath(); }, '#6a5446', { lw: 5 }); for (let q = 0; q < 8; q++) line(c, [[x + 170 + q * 26, 640], [x + 175 + q * 26, 980]], '#54423a', 3); }
    if (k === 2) { for (const sd of [-1, 1]) { c.save(); c.translate(x + 260, 800); c.rotate(sd * 0.6); rrect(c, -8, -200, 16, 400, 5, '#6a4a2a', { lw: 4 }); shape(c, cc => { cc.moveTo(8, -200); cc.quadraticCurveTo(80, -190, 84, -120); cc.lineTo(8, -140); cc.closePath(); }, '#9a9ca4', { lw: 4 }); c.restore(); } }
    rrect(c, x + 430, 1080, 260, 16, 4, '#4a3020', { lw: 3 }); for (let q = 0; q < 3; q++) { ellipse(c, x + 470 + q * 80, 1040, 30, 40, ['#8a5a3a', '#6a6a5a', '#a87a4a'][q], { lw: 4 }); }
  }
  rrect(c, x0, 40, x1 - x0, 50, 0, '#24160e', { stroke: null });
  if (fogo > 0) glow(c, LAR_X, CHAO - 300, 900, '#ff9a40', 0.32 * fogo * (0.9 + 0.1 * Math.sin(t * 9)));
  vgrad(c, x0, CHAO - 160, x1 - x0, 160, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]);
}
function chaoSalao(c, x0, x1) {
  vgrad(c, x0, CHAO - 40, x1 - x0, 900, [[0, '#4a3426'], [0.4, '#3a281c'], [1, '#22160e']]);
  const r = rng(5); c.save(); c.globalAlpha = 0.5; for (let i = 0; i < 160; i++) { const x = x0 + r() * (x1 - x0), y = CHAO - 20 + r() * 500, a = r() * 1.2 - 0.6; line(c, [[x, y], [x + Math.cos(a) * 40, y + Math.sin(a) * 6]], '#a8884a', 3); } c.restore();
}
export function chama(c, x, y, s, t, { a = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a;
  glow(c, 0, -60, 260, '#ff9a3a', 0.6);
  const cam = [['#c8381a', 1], ['#f07a20', 0.78], ['#ffd060', 0.52], ['#fff4c0', 0.28]];
  for (const [cor, k] of cam) shape(c, cc => { cc.moveTo(-90 * k, 0); for (let i = 0; i <= 6; i++) { const u = i / 6, xx = lerp(-90 * k, 90 * k, u), hh = (200 + 90 * Math.sin(t * 9 + i * 1.7) + 60 * Math.sin(t * 13 + i)) * k * (1 - Math.abs(u - 0.5) * 1.1); cc.quadraticCurveTo(xx - 12 * k, -hh * 0.6, xx, -hh); cc.quadraticCurveTo(xx + 10 * k, -hh * 0.5, xx + 15 * k, 0); } cc.closePath(); }, cor, { stroke: null });
  c.restore();
}
export function fumaca(c, x, y, t, { s = 1, cor = '120,120,124', a = 0.35, alt = 900, n = 10, vento = 60 } = {}) {
  for (let i = 0; i < n; i++) { const u = (t * 0.12 + i / n) % 1, yy = y - u * alt * s, xx = x + Math.sin(u * 5 + i) * 30 * s + u * vento * s; c.save(); c.globalAlpha = a * Math.sin(u * Math.PI); c.fillStyle = `rgb(${cor})`; c.beginPath(); c.arc(xx, yy, (40 + u * 140) * s, 0, TAU); c.fill(); c.restore(); }
}
function lareira(c, x, y, t, fogo) {
  ellipse(c, x, y, 230, 40, '#2a1e18', { stroke: null });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ellipse(c, x + Math.cos(a) * 200, y + Math.sin(a) * 34, 36, 22, mix('#6a6a68', '#4a4a4a', (k % 3) / 2), { lw: 4 }); }
  for (const sd of [-1, 1]) { c.save(); c.translate(x, y - 14); c.rotate(sd * 0.25); rrect(c, -130, -16, 260, 32, 14, '#4a2e1a', { lw: 4 }); c.restore(); }
  if (fogo > 0) { glow(c, x, y - 20, 200, '#ff6a20', 0.7 * fogo); chama(c, x, y - 20, 0.85 * fogo, t); const r = rng(3); for (let i = 0; i < 18; i++) { const u = (t * (0.3 + r() * 0.3) + r()) % 1; circle(c, x + (r() - 0.5) * 200 + Math.sin(t * 3 + i) * 20, y - 40 - u * 600, 3 + r() * 3, '#ffc060', { stroke: null, alpha: Math.sin(u * Math.PI) }); } }
}
export function camaPeles(c, x0, x1) {
  rrect(c, x0, BANCO, x1 - x0, CHAO - BANCO, 6, '#4a3020', { lw: 5 });
  for (let X = x0 + 20; X < x1 - 20; X += 60) line(c, [[X, BANCO + 30], [X, CHAO - 10]], 'rgba(20,10,5,0.5)', 3);
  shape(c, cc => { cc.moveTo(x0 - 20, BANCO + 20); cc.quadraticCurveTo(x0 - 10, BANCO - 50, x0 + 80, BANCO - 46); cc.lineTo(x1 - 60, BANCO - 40); cc.quadraticCurveTo(x1 + 20, BANCO - 40, x1 + 20, BANCO + 30); cc.quadraticCurveTo((x0 + x1) / 2, BANCO + 60, x0 - 20, BANCO + 20); cc.closePath(); }, '#6a5446', { lw: 5 });
  for (let X = x0; X < x1; X += 34) line(c, [[X, BANCO + 26], [X + 6, BANCO + 50]], '#54423a', 3);
  ellipse(c, x1 - 90, BANCO - 50, 90, 34, '#7a6656', { lw: 5 });
}
export function cobertorPele(c, x0, x1, y, k = 1) {
  shape(c, cc => { cc.moveTo(x0, y + 20); cc.quadraticCurveTo(x0 - 10, y - 70 * k, x0 + 100, y - 80 * k); cc.quadraticCurveTo((x0 + x1) / 2, y - 120 * k, x1, y - 60 * k); cc.quadraticCurveTo(x1 + 40, y, x1 + 20, y + 40); cc.quadraticCurveTo((x0 + x1) / 2, y + 60, x0, y + 20); cc.closePath(); }, '#5a463a', { lw: 5 });
  for (let X = x0 + 20; X < x1; X += 30) line(c, [[X, y + 24], [X + 8, y + 52]], '#43342c', 3);
  for (let X = x0 + 60; X < x1 - 40; X += 70) line(c, [[X, y - 60 * k], [X + 20, y - 10]], 'rgba(255,255,255,0.08)', 4);
}
export function salao(st, t, { desf = 1, extra = null, fogo = 1, porta = 0 } = {}) {
  st.camada(0, c => { c.fillStyle = '#120c0a'; c.fillRect(-100, -100, W + 200, H + 200); });
  { const [x0, x1] = faixa(st, 0.72, 900); camadaDesf(st, 0.72, 3.4 * desf, c => {
    paredeSalao(c, x0, x1, t, fogo);
    if (porta > 0) { rrect(c, 1150, 700, 230, CHAO - 700, 4, '#cfe0ee', { stroke: null }); glow(c, 1265, 1200, 420, '#dce8f4', 0.5 * porta); }
  }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => {
    chaoSalao(c, x0, x1);
    lareira(c, LAR_X, CHAO + 20, t, fogo);
    fumaca(c, LAR_X, CHAO - 260, t, { s: 1, cor: '90,80,74', a: 0.22, alt: 1300, n: 8 });
    extra?.(c);
  });
  st.camada(1, c => raios(c, 300, -200, 0.32, 0.12, 2200, 'rgba(200,220,255,0.16)', 1));
}

// ================== vila (exterior, neve) ==================
export function casaLonga(c, x, y, s, t, { destruida = 0, fumacaK = 1, seed = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (destruida < 0.5) {
    rrect(c, -380, -260, 760, 260, 6, '#5a3c26', { lw: 5 });
    for (let X = -370; X < 370; X += 46) line(c, [[X, -250], [X, -6]], 'rgba(20,10,5,0.45)', 3);
    rrect(c, -50, -200, 100, 200, 6, '#1e140e', { lw: 4 }); glow(c, 0, -100, 120, '#ff9a40', 0.35);
    shape(c, cc => { cc.moveTo(-440, -230); cc.quadraticCurveTo(-300, -420, 0, -440); cc.quadraticCurveTo(300, -420, 440, -230); cc.quadraticCurveTo(0, -250, -440, -230); cc.closePath(); }, '#5a6a3a', { lw: 5 });
    shape(c, cc => { cc.moveTo(-430, -260); cc.quadraticCurveTo(-300, -430, 0, -446); cc.quadraticCurveTo(300, -430, 430, -260); cc.quadraticCurveTo(300, -330, 0, -350); cc.quadraticCurveTo(-300, -330, -430, -260); cc.closePath(); }, '#f2f6fa', { lw: 4 });
    for (let k = -5; k <= 5; k++) line(c, [[k * 70, -236], [k * 70 + 4, -210 - (k % 2) * 14]], '#e8f2fa', 5);
    if (fumacaK > 0) fumaca(c, 60, -440, t + seed, { s: 0.8, a: 0.3 * fumacaK, cor: '200,204,210', alt: 700, n: 7 });
  } else {
    const r = rng(seed + 90);
    for (let k = 0; k < 7; k++) { const X = -340 + k * 113, hh = 120 + r() * 180; rrect(c, X - 16, -hh, 32, hh, 4, '#1c1410', { lw: 4 }); ellipse(c, X, -hh, 18, 8, '#f2f6fa', { stroke: null }); }
    c.save(); c.rotate(-0.2); rrect(c, -360, -200, 520, 26, 6, '#1c1410', { lw: 4 }); c.restore();
    c.save(); c.rotate(0.35); rrect(c, -60, -160, 420, 22, 6, '#24180e', { lw: 4 }); c.restore();
    shape(c, cc => { cc.moveTo(-420, 0); cc.quadraticCurveTo(-200, -70, 0, -40); cc.quadraticCurveTo(200, -80, 420, 0); cc.closePath(); }, '#e8eef4', { lw: 4 });
    fumaca(c, -100, -60, t + seed, { s: 0.6, a: 0.18, cor: '60,60,64', alt: 600, n: 5 });
  }
  c.restore();
}
export function pinheiro(c, x, y, s, neve = 1, cor = '#2a4a3a') {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -14, -60, 28, 70, 4, '#4a3020', { lw: 4 });
  for (let k = 0; k < 4; k++) { const w = 150 - k * 30, yy = -50 - k * 95; poly(c, [[-w, yy], [0, yy - 170], [w, yy]], cor, { lw: 4 }); if (neve) poly(c, [[-w * 0.55, yy - 70], [0, yy - 170], [w * 0.55, yy - 70], [w * 0.2, yy - 84], [0, yy - 70], [-w * 0.25, yy - 86]], '#eef4f8', { stroke: null }); }
  c.restore();
}
function chaoNeve(c, x0, x1, y, { pegadas = null, cinza = 0 } = {}) {
  vgrad(c, x0, y - 30, x1 - x0, 2000, [[0, mix('#dfe6ee', '#a8a8a8', cinza)], [0.3, mix('#eef2f6', '#bcbcbc', cinza)], [1, mix('#c4ced8', '#8e8e90', cinza)]]);
  const r = rng(8); for (let i = 0; i < 40; i++) { const x = x0 + r() * (x1 - x0), yy = y + r() * 420; ellipse(c, x, yy, 60 + r() * 120, 8 + r() * 10, 'rgba(140,160,190,0.22)', { stroke: null }); }
  for (let i = 0; i < 26; i++) { const x = x0 + r() * (x1 - x0), yy = y + 20 + r() * 300; for (let k = 0; k < 4; k++) line(c, [[x + k * 6, yy], [x + k * 6 - 4 + r() * 8, yy - 18 - r() * 16]], '#6a7050', 3); }
  if (pegadas) for (const [px, py] of pegadas) ellipse(c, px, py, 22, 8, 'rgba(120,140,170,0.45)', { stroke: null });
}
export function vila(st, t, { desf = 1, extra = null, ceuT = 'manha', destruida = 0, sol = null, pegadas = null, cinza = 0, fundo = null } = {}) {
  ceu(st, ceuT, { sol, t });
  estratos(st, 0.03, 300, '#ffffff', 0.25, 4, 8);
  { const [x0, x1] = faixa(st, 0.08, 1200); camadaDesf(st, 0.08, 6 * desf, c => cordilheira(c, x0, x1, 1260, 760, 420, 3, '#8a9ab0', '#eef2f8', '#6a7a92')); }
  { const [x0, x1] = faixa(st, 0.16, 1100); camadaDesf(st, 0.16, 5.5 * desf, c => { mar(c, x0, x1, 1240, t, { c1: '#7a8ea4', c2: '#4a5a6e', espuma: 0.2, reflexo: sol ? { x: (sol.wx ?? 540), w: 300, a: 0.5, cor: '#ffd8a0' } : null }); cordilheira(c, x0, x1, 1250, 300, 320, 7, '#4a5a6a', '#dfe8f0', '#3a4858'); }); }
  { const [x0, x1] = faixa(st, 0.42, 900); camadaDesf(st, 0.42, 4.2 * desf, c => {
    chaoNeve(c, x0, x1, 1330, { cinza });
    for (let i = Math.floor(x0 / 900) - 1; i < x1 / 900 + 1; i++) { const r = rng(i + 30); casaLonga(c, i * 900 + 200 + r() * 200, 1350 + r() * 40, 0.5 + r() * 0.15, t, { destruida, seed: i }); pinheiro(c, i * 900 + 640, 1360, 0.75 + r() * 0.3, 1); }
    fundo?.(c);
  }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => { chaoNeve(c, x0, x1, 1480, { pegadas, cinza }); extra?.(c); });
}
// fachada da casa dele (porta onde a mãe observa)
export const PORTA_X = 0;
export function fachada(c, t, { interior = 1 } = {}) {
  const x = PORTA_X;
  rrect(c, x - 1100, 860, 1340, CHAO - 860, 4, '#5a3c26', { lw: 5 });
  for (let X = x - 1090; X < x + 230; X += 58) { const r = rng(X + 9); rrect(c, X, 870, 56, CHAO - 880, 3, mix('#5e4028', '#4a3020', r()), { stroke: 'rgba(20,10,5,0.55)', lw: 3 }); }
  rrect(c, x - 130, 1150, 260, CHAO - 1150, 4, '#1a100a', { stroke: null });
  if (interior) { glow(c, x, 1450, 260, '#ff9a40', 0.55 * interior); vgrad(c, x - 130, 1150, 260, CHAO - 1150, [[0, 'rgba(255,150,60,0.0)'], [1, 'rgba(255,150,60,0.28)']]); }
  shape(c, cc => { cc.moveTo(x - 1200, 900); cc.quadraticCurveTo(x - 400, 700, x + 300, 860); cc.lineTo(x + 300, 920); cc.quadraticCurveTo(x - 400, 800, x - 1200, 960); cc.closePath(); }, '#f2f6fa', { lw: 5 });
  for (let k = -12; k <= 4; k++) { const X = x - 400 + k * 80, Y = 920 - 110 * (1 - (k / 12.5) ** 2); poly(c, [[X - 8, Y], [X + 8, Y], [X, Y + 30 + (k % 3) * 16]], '#dff0fa', { lw: 2 }); }
}
export function batentes(c) { const x = PORTA_X; rrect(c, x + 214, 860, 50, CHAO - 860, 6, '#3a2616', { lw: 5 }); for (const sd of [-1, 1]) rrect(c, x + sd * 150 - 22, 1130, 44, CHAO - 1130, 6, '#3a2616', { lw: 5 }); rrect(c, x - 175, 1110, 350, 44, 6, '#3a2616', { lw: 5 }); }

// ================== campo de batalha ==================
function tropasFundo(c, x0, x1, t, y) {
  const r = rng(12);
  for (let i = Math.floor(x0 / 110); i < x1 / 110; i++) {
    const r2 = rng(i * 5 + 3), x = i * 110 + r2() * 60, b = Math.sin(t * 6 + i) * 8, lado = (i % 2) ? 1 : -1, yy = y + r2() * 50;
    c.save(); c.translate(x + Math.sin(t * 3 + i) * 14, yy); c.fillStyle = '#2e2c30';
    c.fillRect(-22, -170 + b, 44, 110); c.beginPath(); c.arc(0, -196 + b, 28, 0, TAU); c.fill();
    c.fillRect(-18, -64, 12, 64); c.fillRect(6, -64, 12, 64);
    c.beginPath(); c.arc(lado * 34, -120 + b, 36, 0, TAU); c.fill();
    c.strokeStyle = '#2e2c30'; c.lineWidth = 7; c.beginPath(); c.moveTo(-lado * 20, -150 + b); c.lineTo(-lado * (110 + 40 * Math.sin(t * 5 + i)), -260 + b + 60 * Math.cos(t * 5 + i)); c.stroke();
    c.restore();
  }
}
export function estandarte(c, x, y, t, cor = '#962c24', h = 520) {
  rrect(c, x - 6, y - h, 12, h, 4, '#4a3020', { lw: 3 });
  shape(c, cc => { cc.moveTo(x + 6, y - h + 10); for (let k = 0; k <= 6; k++) { const u = k / 6; cc.lineTo(x + 6 + u * 200, y - h + 10 + Math.sin(t * 6 - u * 4) * 16 * u); } for (let k = 6; k >= 0; k--) { const u = k / 6; cc.lineTo(x + 6 + u * 200, y - h + 130 + Math.sin(t * 6 - u * 4) * 16 * u + (k === 6 ? -20 : 0)); } cc.closePath(); }, cor, { lw: 4 });
}
export const flecha = (c, x, y, ang, s = 1, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(ang); c.scale(s, s); line(c, [[-70, 0], [60, 0]], '#4a3020', 5); poly(c, [[60, -8], [82, 0], [60, 8]], '#8a8c94', { lw: 2.5 }); poly(c, [[-70, 0], [-90, -12], [-60, 0], [-90, 12]], '#e8e0d0', { lw: 2 }); c.restore(); };
function chaoLama(c, x0, x1, y, t, { neve = 0, seed = 4 } = {}) {
  vgrad(c, x0, y - 30, x1 - x0, 1100, [[0, mix('#5a4c40', '#cfd4da', neve)], [0.35, mix('#4a3c30', '#e4e8ec', neve)], [1, mix('#2e241c', '#b4bcc6', neve)]]);
  const r = rng(seed);
  for (let i = 0; i < 26; i++) { const x = x0 + r() * (x1 - x0), yy = y + 20 + r() * 420, w = 80 + r() * 160; ellipse(c, x, yy, w, w * 0.12, mix('#7a7e84', '#c0c8d2', neve), { stroke: 'rgba(30,20,14,0.5)', lw: 3 }); ellipse(c, x - w * 0.2, yy - 2, w * 0.4, w * 0.03, 'rgba(255,255,255,0.35)', { stroke: null }); }
  for (let i = 0; i < 40; i++) { const x = x0 + r() * (x1 - x0), yy = y + r() * 500; line(c, [[x, yy], [x + 60 + r() * 80, yy + r() * 10]], 'rgba(20,14,10,0.4)', 4); }
  for (let i = 0; i < 14; i++) { const x = x0 + r() * (x1 - x0), yy = y + 30 + r() * 400, a = -1.2 - r() * 0.7; flecha(c, x, yy - 30, a, 0.8); }
  for (let i = 0; i < 6; i++) { const x = x0 + r() * (x1 - x0), yy = y + 60 + r() * 360; c.save(); c.translate(x, yy); c.rotate((r() - 0.5) * 0.3); rrect(c, -160, -6, 320, 12, 5, '#5a3a22', { lw: 3 }); c.restore(); }
  for (let i = 0; i < 4; i++) { const x = x0 + r() * (x1 - x0), yy = y + 80 + r() * 300; ellipse(c, x, yy, 70, 24, ['#2f5a6a', '#962c24', '#e2d6b8'][i % 3], { lw: 4 }); ellipse(c, x, yy, 70, 24, null, { stroke: '#5a5c64', lw: 6 }); }
}
export function batalha(st, t, { desf = 1, extra = null, ceuT = 'cinza', tropas = 1, neve = 0, sol = null } = {}) {
  ceu(st, ceuT, { sol, t });
  estratos(st, 0.04, 260, '#3a3c44', 0.35, 9, 8);
  { const [x0, x1] = faixa(st, 0.1, 1200); camadaDesf(st, 0.1, 6 * desf, c => { cordilheira(c, x0, x1, 1300, 420, 380, 11, mix('#4a5058', '#9aa2ac', neve), neve ? '#e8eef4' : null, mix('#3a4048', '#7a828c', neve));
    for (let i = Math.floor(x0 / 700); i < x1 / 700 + 1; i++) { fumaca(c, i * 700 + 200, 1290, t + i * 3, { s: 1.2, cor: '50,48,50', a: 0.4, alt: 1000, n: 9, vento: 180 }); glow(c, i * 700 + 200, 1290, 120, '#ff7a30', neve ? 0 : 0.5); } }); }
  { const [x0, x1] = faixa(st, 0.4, 900); camadaDesf(st, 0.4, 5 * desf, c => { chaoLama(c, x0, x1, 1360, t, { neve, seed: 2 }); if (tropas) { tropasFundo(c, x0, x1, t, 1470); for (let i = Math.floor(x0 / 1300); i < x1 / 1300 + 1; i++) estandarte(c, i * 1300 + 300, 1460, t + i, ['#962c24', '#2f5a6a'][((i % 2) + 2) % 2]); } }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => { chaoLama(c, x0, x1, 1500, t, { neve, seed: 6 }); extra?.(c); });
}
export function lama(c, x, y, dt, s = 1) {
  if (dt < 0 || dt > 0.6) return; const u = dt / 0.6, r = rng(Math.floor(x));
  for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.1 + 0.8 * r()), sp = 120 + r() * 200; c.save(); c.globalAlpha = 1 - u; circle(c, x + Math.cos(a) * sp * u * s, y + (Math.sin(a) * sp * u + 500 * u * u) * s, (6 + r() * 8) * s, '#3a2c20', { stroke: null }); c.restore(); }
}

// ================== colina ao pôr do sol ==================
export function colina(st, t, { desf = 1, extra = null } = {}) {
  ceu(st, 'porDoSol', { sol: { x: 720, y: 1120, r: 110, cor: '#fff2c8', halo: '#ffb060', ha: 0.8 }, t });
  estratos(st, 0.04, 500, '#ffb08a', 0.35, 14, 8);
  { const [x0, x1] = faixa(st, 0.1, 1200); camadaDesf(st, 0.1, 5 * desf, c => { mar(c, x0, x1, 1300, t, { c1: '#c87a5a', c2: '#3a2a3a', espuma: 0.25, reflexo: { x: 540 + (st.cam.x - 540) * 0.1 + 180, w: 260, a: 0.7, cor: '#ffd890' } }); cordilheira(c, x0, x1, 1310, 340, 360, 5, '#5a3a4a', null, '#4a2e3e'); }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => {
    shape(c, cc => { cc.moveTo(x0 - 100, 2400); cc.lineTo(x0 - 100, 1700); cc.quadraticCurveTo(-200, 1620, 0, CHAO - 10); cc.quadraticCurveTo(400, 1600, x1 + 100, 1760); cc.lineTo(x1 + 100, 2400); cc.closePath(); }, '#3a2a2a', { stroke: null });
    const r = rng(3); for (let i = 0; i < 120; i++) { const x = x0 + r() * (x1 - x0), y = CHAO + r() * 300; line(c, [[x, y], [x + Math.sin(t * 2 + i) * 8, y - 30 - r() * 30]], '#2a1e20', 4); }
    extra?.(c);
  });
}

// ================== campo verde à beira-mar ==================
export function pradaria(st, t, { desf = 1, extra = null, casa = 1 } = {}) {
  ceu(st, 'verao', { sol: { x: 860, y: 360, r: 64, cor: '#fffbea', halo: '#fff0c0', ha: 0.8 }, t });
  cumulos(st, 0.04, 380, t, 3);
  { const [x0, x1] = faixa(st, 0.1, 1200); camadaDesf(st, 0.1, 5 * desf, c => { cordilheira(c, x0, x1, 1110, 260, 420, 4, '#6a92a0', null, '#58808e'); mar(c, x0, x1, 1110, t, { c1: '#5a9ac4', c2: '#2a5a84', espuma: 0.45, reflexo: { x: 540 + (st.cam.x - 540) * 0.1 + 320, w: 200, a: 0.5, cor: '#ffffff' } }); }); }
  { const [x0, x1] = faixa(st, 0.35, 1000); camadaDesf(st, 0.35, 4 * desf, c => {
    shape(c, cc => { cc.moveTo(x0 - 100, 2600); cc.lineTo(x0 - 100, 1290); for (let x = x0; x <= x1 + 200; x += 200) cc.lineTo(x, 1270 - 40 * Math.sin(x * 0.002 + 1)); cc.lineTo(x1 + 200, 2600); cc.closePath(); }, '#78a85a', { stroke: null });
    if (casa) { const cx = 1150; rrect(c, cx - 120, 1250, 240, 110, 6, '#6a4a2e', { lw: 4 }); shape(c, cc => { cc.moveTo(cx - 150, 1260); cc.quadraticCurveTo(cx, 1150, cx + 150, 1260); cc.closePath(); }, '#5a7a3a', { lw: 4 }); rrect(c, cx - 20, 1300, 40, 60, 4, '#2a1a10', { stroke: null }); fumaca(c, cx + 40, 1170, t, { s: 0.4, a: 0.35, cor: '235,235,235', alt: 500, n: 6 }); for (let k = 0; k < 4; k++) circle(c, cx - 260 + k * 30, 1350, 14, '#f4f2ea', { lw: 3 }); }
    for (let i = Math.floor(x0 / 600); i < x1 / 600 + 1; i++) { const r = rng(i + 70); if (r() < 0.5) continue; const tx = i * 600 + r() * 300; if (Math.abs(tx - 1150) < 260) continue; rrect(c, tx - 10, 1280, 20, 90, 4, '#5a3a22', { lw: 3 }); circle(c, tx, 1260, 70, '#4a7a3a', { lw: 4 }); }
  }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => {
    vgrad(c, x0, 1590, x1 - x0, 2600, [[0, '#86ba52'], [0.25, '#6aa040'], [1, '#2e5a1e']]); vgrad(c, x0, 1560, x1 - x0, 40, [[0, 'rgba(134,186,82,0)'], [1, '#86ba52']]);
    const r = rng(5);
    for (let i = 0; i < 260; i++) { const x = x0 + r() * (x1 - x0), y = 1600 + r() * 700, h = 26 + r() * 40, sw = Math.sin(t * 2.4 + x * 0.01) * 14 + 10; line(c, [[x, y], [x + sw * 0.5, y - h * 0.5], [x + sw, y - h]], mix('#4e8a30', '#a0cc60', r()), 4); }
    for (let i = 0; i < 50; i++) { const x = x0 + r() * (x1 - x0), y = 1630 + r() * 560; circle(c, x + Math.sin(t * 2 + i) * 4, y - 30, 7, ['#f4f0e0', '#f4d040', '#e8a0c0'][i % 3], { lw: 2 }); }
    extra?.(c);
  });
}

// ================== objetos ==================
export function bafo(c, x, y, t, { dir = 1, per = 2.2, a = 0.6, s = 1 } = {}) {
  const u = (t % per) / per; if (u > 0.55) return; const v = u / 0.55;
  for (let k = 0; k < 4; k++) { const w = clamp(v * 1.3 - k * 0.12); if (w <= 0) continue; c.save(); c.globalAlpha = a * (1 - w) * 0.9; c.filter = 'blur(4px)'; circle(c, x + dir * (20 + w * 110 + k * 16) * s, y - w * 30 * s, (14 + w * 46) * s, '#f4f8fc', { stroke: null }); c.restore(); }
}
export function cavalinho(c, x, y, s = 1, rot = 0, neve = 0) {   // cavalinho de madeira entalhado, sobre tábua com rodinhas
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const mad = '#c08a50', esc = '#8a5a2e';
  rrect(c, -80, -26, 160, 18, 5, esc, { lw: 3.5 }); for (const k of [-56, 56]) { circle(c, k, -4, 13, '#6a4422', { lw: 3.5 }); circle(c, k, -4, 4, '#3a2412', { stroke: null }); }
  for (const k of [-46, -28, 26, 44]) rrect(c, k - 7, -86, 14, 64, 4, k < -30 || k > 40 ? esc : mad, { lw: 3.5 });
  shape(c, cc => { cc.moveTo(-50, -116); cc.quadraticCurveTo(-70, -120, -86, -96); cc.quadraticCurveTo(-74, -104, -60, -100); cc.closePath(); }, '#5a3418', { lw: 3 });
  ellipse(c, -2, -102, 64, 30, mad, { lw: 4 });
  shape(c, cc => { cc.moveTo(34, -122); cc.lineTo(54, -176); cc.quadraticCurveTo(62, -190, 76, -186); cc.lineTo(106, -160); cc.quadraticCurveTo(112, -148, 100, -144); cc.lineTo(74, -150); cc.lineTo(62, -110); cc.closePath(); }, mad, { lw: 4 });
  poly(c, [[60, -184], [62, -204], [72, -188]], mad, { lw: 3 });
  shape(c, cc => { cc.moveTo(36, -124); cc.lineTo(54, -178); cc.lineTo(62, -186); cc.lineTo(46, -128); cc.closePath(); }, '#5a3418', { lw: 3 });
  circle(c, 80, -170, 4, '#2b1f2a', { stroke: null }); circle(c, 102, -151, 2.5, '#2b1f2a', { stroke: null });
  shape(c, cc => { cc.moveTo(-34, -128); cc.quadraticCurveTo(-4, -138, 24, -128); cc.lineTo(20, -96); cc.quadraticCurveTo(-4, -90, -30, -96); cc.closePath(); }, '#962c24', { lw: 3 });
  line(c, [[-30, -112], [20, -112]], '#2f5a6a', 4);
  ellipse(c, -16, -116, 30, 6, 'rgba(255,235,200,0.35)', { stroke: null });
  if (neve > 0) shape(c, cc => { cc.moveTo(-130, 10); cc.quadraticCurveTo(-70, -110 * neve, 0, -90 * neve); cc.quadraticCurveTo(80, -120 * neve, 140, 10); cc.closePath(); }, '#eef2f8', { lw: 4 });
  c.restore();
}
export function tumulo(c, x, y, s = 1, seed = 1, arma = 'espada') {
  c.save(); c.translate(x, y); c.scale(s, s); const r = rng(seed);
  if (arma === 'espada') { c.save(); c.rotate((r() - 0.5) * 0.2); rrect(c, -8, -300, 16, 260, 4, '#9a9ea8', { lw: 4 }); rrect(c, -40, -306, 80, 12, 4, '#6a6c74', { lw: 3 }); rrect(c, -7, -366, 14, 60, 4, '#4a2e1a', { lw: 3 }); circle(c, 0, -372, 10, '#6a6c74', { lw: 3 }); c.restore(); }
  else { c.save(); c.rotate(-0.25); circle(c, 40, -110, 90, ['#2f5a6a', '#962c24'][seed % 2], { lw: 5 }); circle(c, 40, -110, 90, null, { stroke: '#5a5c64', lw: 8 }); circle(c, 40, -110, 20, '#8a8c94', { lw: 3 }); c.restore(); }
  for (let k = 0; k < 9; k++) { const px = (r() - 0.5) * 220, py = -r() * 90; ellipse(c, px, py, 40 + r() * 30, 26 + r() * 14, mix('#7a7e84', '#5a5e64', r()), { lw: 4 }); ellipse(c, px - 6, py - 16, 26, 8, '#eef2f8', { stroke: null }); }
  c.restore();
}
// neve caindo (tela), em duas profundidades
export function nevando(st, t, { n = 70, a = 0.9, vel = 1, vento = 40, grande = 1 } = {}) {
  st.camada(0, c => {
    const r = rng(31);
    for (let i = 0; i < n; i++) { const x0 = r() * (W + 400) - 200, sp = (50 + r() * 70) * vel, y = (r() * H + t * sp) % (H + 40) - 20, x = x0 + Math.sin(t * 1.1 + i) * 26 + ((t * vento) % (W + 400)); circle(c, ((x % (W + 400)) + W + 400) % (W + 400) - 200, y, 2 + r() * 4, '#ffffff', { stroke: null, alpha: a * (0.5 + 0.5 * r()) }); }
    if (grande) { c.save(); c.filter = 'blur(6px)'; for (let i = 0; i < 10; i++) { const x0 = r() * W, sp = 160 + r() * 120, y = (r() * H + t * sp * vel) % (H + 100) - 50; circle(c, x0 + Math.sin(t + i) * 40, y, 10 + r() * 10, '#ffffff', { stroke: null, alpha: 0.5 * a }); } c.restore(); }
  });
}
export function chuva(st, t, a = 0.5) { st.camada(0, c => { const r = rng(41); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(210,220,235,0.7)'; c.lineWidth = 2; for (let i = 0; i < 120; i++) { const x = r() * (W + 300), y = (r() * H + t * 1800) % (H + 100) - 50; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 60); c.stroke(); } c.restore(); }); }

// fiorde com mar aberto (abertura)
export function fiorde(st, t, { desf = 1, extra = null } = {}) {
  ceu(st, 'mar', { t });
  estratos(st, 0.03, 240, '#e8ecf0', 0.35, 2, 8);
  { const [x0, x1] = faixa(st, 0.06, 1600); camadaDesf(st, 0.06, 5 * desf, c => cordilheira(c, x0, x1, 1380, 1150, 560, 21, '#7a8aa2', '#f2f6fa', '#5a6a84')); }
  { const [x0, x1] = faixa(st, 0.18, 1300); camadaDesf(st, 0.18, 4 * desf, c => cordilheira(c, x0, x1, 1420, 620, 420, 23, '#3e4e62', '#dfe8f0', '#2e3c4e')); }
  estratos(st, 0.3, 1280, '#ffffff', 0.28, 5, 10);
  const [x0, x1] = faixa(st, 1, 1000);
  st.mundo(c => { mar(c, x0, x1, 1400, t, { c1: '#4a6076', c2: '#16222e', espuma: 0.7 }); extra?.(c); });
}
// fachada da casa termina num canto (à direita fica a paisagem aberta)
