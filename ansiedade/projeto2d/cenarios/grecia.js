// HÉRACLES — Grécia mítica: cidade na tempestade, Olimpo, casa, Delfos, estrada das tochas, caverna, pântano, submundo, céu de Atlas, ruínas e penhasco.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, cloud, rays, magicCircle } from '../motor/desenho.js';
import { raio, fumaca, explosao } from '../motor/efeitos.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
const MARM = '#e8e2d4', MARM2 = '#c8c0b0';

// ---------- peças ----------
export function coluna(c, x, y, h, w = 60, cor = MARM, quebrada = 0) {
  const top = y - h * (1 - quebrada * 0.55);
  rrect(c, x - w * 0.7, y - 22, w * 1.4, 22, 3, cor, { lw: 5 });
  if (quebrada) poly(c, [[x - w / 2, y - 22], [x - w / 2, top + 30], [x - w * 0.1, top], [x + w * 0.2, top + 40], [x + w / 2, top + 10], [x + w / 2, y - 22]], cor, { lw: 5 });
  else { rrect(c, x - w / 2, top + 26, w, h - 48, 2, cor, { lw: 5 }); rrect(c, x - w * 0.75, top, w * 1.5, 26, 4, cor, { lw: 5 }); }
  for (let k = -1; k <= 1; k++) line(c, [[x + k * w * 0.25, (quebrada ? top + 50 : top + 34)], [x + k * w * 0.25, y - 30]], 'rgba(0,0,0,0.12)', 4);
}
export function templo(c, x, y, s, cor = MARM, n = 6, quebrado = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 3; i++) rrect(c, -300 - i * 20, -30 + i * 10 - 20, 600 + i * 40, 20, 2, cor, { lw: 4 });
  for (let i = 0; i < n; i++) { const q = quebrado && (i === 1 || i === n - 2) ? 1 : 0; coluna(c, -250 + i * 500 / (n - 1), -40, 300, 44, cor, q); }
  if (!quebrado) { rrect(c, -300, -380, 600, 40, 3, cor, { lw: 4 }); poly(c, [[-320, -380], [0, -480], [320, -380]], cor, { lw: 4 }); poly(c, [[-250, -392], [0, -462], [250, -392]], 'rgba(0,0,0,0.12)', { stroke: null }); }
  c.restore();
}
function predioGrego(c, x, y, w, h, cor) { rrect(c, x, y - h, w, h + 300, 2, cor, { lw: 4 }); poly(c, [[x - 10, y - h], [x + w / 2, y - h - 40], [x + w + 10, y - h]], mix(cor, '#000', 0.15), { lw: 4 }); for (let k = 0; k < 2; k++) rrect(c, x + 20 + k * (w - 70), y - h + 40, 30, 50, 15, '#1a1420', { stroke: null }); }
export function chama(c, x, y, s, t, cor = ['#fff0a0', '#ffb030', '#e2501a']) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, -40, 140, cor[1], 0.6);
  for (let k = 0; k < 3; k++) { const f = 1 + 0.15 * Math.sin(t * 13 + k * 2), w = [34, 24, 14][k], h = [90, 66, 40][k] * f, sw = Math.sin(t * 7 + k) * 6;
    shape(c, cc => { cc.moveTo(-w, 0); cc.quadraticCurveTo(-w, -h * 0.5, sw, -h); cc.quadraticCurveTo(w, -h * 0.5, w, 0); cc.closePath(); }, cor[2 - k], { stroke: k === 0 ? OUT : null, lw: 4 }); }
  c.restore();
}
export function braseiro(c, x, y, s, t, cor) { c.save(); c.translate(x, y); c.scale(s, s); for (const k of [-1, 1]) line(c, [[k * 10, -80], [k * 40, 0]], '#5a4a3a', 8); line(c, [[0, -80], [0, 0]], '#5a4a3a', 8); shape(c, cc => { cc.moveTo(-60, -110); cc.quadraticCurveTo(0, -50, 60, -110); cc.closePath(); }, '#8a6a3a', { lw: 5 }); c.restore(); chama(c, x, y - 105 * s, s * 0.9, t, cor); }
function chuva(c, x0, y0, w, h, t, a = 0.5, ang = 0.18) { c.save(); c.globalAlpha = a; c.strokeStyle = '#b8c8e8'; c.lineWidth = 3; c.beginPath(); const r = rng(9); for (let i = 0; i < 140; i++) { const x = x0 + r() * w, y = y0 + ((r() * h + t * 2400) % h); c.moveTo(x, y); c.lineTo(x - 70 * ang, y + 70); } c.stroke(); c.restore(); }
export function estrelas(c, x0, y0, w, h, t, n = 120, seed = 4) { const r = rng(seed); for (let i = 0; i < n; i++) circle(c, x0 + r() * w, y0 + r() * h, 1.5 + r() * 2.5, '#ffffff', { stroke: null, alpha: 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r()) + i)) }); }
export function brasas(c, x0, y0, w, h, t, n = 50, cor = '#ffb040', seed = 3) { const r = rng(seed); for (let i = 0; i < n; i++) { const sp = 0.1 + r() * 0.2, u = (t * sp + r()) % 1, x = x0 + r() * w + Math.sin(t * 2 + i) * 30, y = y0 + h - u * h; circle(c, x, y, 3 + r() * 4, cor, { stroke: null, alpha: Math.sin(u * Math.PI) }); } }
// relâmpago: devolve a intensidade do clarão (0..1) para o tempo t com período p
export const clarao = (t, p = 3.3, fase = 0) => { const d = (t + fase) % p; return d < 0.07 ? 1 : d < 0.13 ? 0.2 : d < 0.22 ? 0.8 : Math.max(0, 1 - (d - 0.22) / 0.3) * 0.5 * (d < 0.52 ? 1 : 0); };

// ---------- 1. cidade grega na tempestade ----------
export function cidadeTempestade(st, t, { desf = 1, flash = 0 } = {}) {
  st.camada(0.05, c => {
    vgrad(c, -2000, -1200, 5000, 3600, [[0, mix('#0e0c1a', '#5a5a80', flash)], [0.6, mix('#2a2238', '#7a7aa0', flash)], [1, '#6a3a2a']]);
    for (let i = 0; i < 9; i++) cloud(c, -600 + i * 320, 200 + (i % 3) * 120 + Math.sin(t * 0.3 + i) * 20, 2.2, mix('#1e1a2a', '#4a4a6a', flash), { seed: i });
    if (flash > 0.3) raio(c, 300 + (Math.floor(t / 3.3) % 3) * 220, -200, 420, 1200, Math.floor(t / 3.3), flash);
  });
  camadaDesf(st, 0.25, 6 * desf, c => {
    shape(c, cc => { cc.moveTo(-1500, 1300); cc.quadraticCurveTo(-400, 820, 500, 980); cc.quadraticCurveTo(1300, 1100, 2600, 820); cc.lineTo(2600, 2400); cc.lineTo(-1500, 2400); cc.closePath(); }, '#1a1424', { stroke: null });
    templo(c, 700, 1060, 0.7, '#4a4258'); fumaca(c, 200, 1100, 300, t, 0.35, '#2a1e24'); glow(c, 150, 1150, 400, '#ff7a2a', 0.45); glow(c, 1300, 1100, 300, '#ff7a2a', 0.35);
  });
  camadaDesf(st, 0.55, 2.5 * desf, c => { const r = rng(2); for (let i = 0; i < 14; i++) predioGrego(c, -900 + i * 220, 1520, 180, 220 + r() * 220, mix('#4a4050', '#6a5a5a', r())); for (let i = 0; i < 6; i++) chama(c, -600 + i * 520 + r() * 100, 1320 + r() * 120, 1.2, t + i); fumaca(c, 600, 1300, 420, t * 0.7, 0.7, '#1e1820', 5); });
  st.mundo(c => {
    vgrad(c, -2000, 1500, 5000, 800, [[0, '#4a3e3a'], [1, '#1e1818']]);
    for (let x = -2000; x < 3000; x += 160) line(c, [[x, 1500], [x - 200, 2300]], 'rgba(0,0,0,0.2)', 4);
    braseiro(c, 160, 1640, 1.1, t); braseiro(c, 940, 1640, 1.1, t + 1);
    coluna(c, -80, 1660, 600, 80, '#8a8090', 1); coluna(c, 1200, 1660, 700, 80, '#8a8090');
  });
  st.camada(1.2, c => chuva(c, -1000, -400, 3000, 3200, t, 0.45));
}

// ---------- 2. Olimpo nas nuvens ----------
export function olimpo(st, t, { desf = 1, hera = 0 } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, mix('#f6d890', '#3a2a5a', hera * 0.6)], [0.6, mix('#f0b878', '#5a3a7a', hera * 0.6)], [1, '#d88a6a']]); glow(c, 540, 500, 900, '#fff6d0', 0.5 * (1 - hera * 0.5)); });
  camadaDesf(st, 0.3, 5 * desf, c => { for (let i = 0; i < 8; i++) cloud(c, -700 + i * 360, 1300 + (i % 2) * 80, 2.6, '#fff4e4', { seed: i + 3 }); templo(c, 540, 1180, 0.9, '#fff6e6', 8); });
  st.mundo(c => { for (let i = 0; i < 7; i++) cloud(c, -600 + i * 330, 1640 + (i % 3) * 40 + Math.sin(t * 0.5 + i) * 10, 3, '#fffaf0', { seed: i + 9 }); });
}
export function trono(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -130, -420, 260, 420, 20, '#e0b850', { lw: 6 }); rrect(c, -100, -390, 200, 250, 14, '#f0d070', { lw: 4 }); rrect(c, -160, -120, 320, 50, 10, '#c89838', { lw: 6 }); circle(c, 0, -440, 30, '#f0d070', { lw: 5 }); c.restore(); }

// ---------- 3. casa de Héracles ----------
export function casa(st, t, { desf = 1, roxo = 0, vazio = 0, extra = null } = {}) {
  camadaDesf(st, 0.85, 3 * desf, c => {
    vgrad(c, -1400, -200, 4200, CHAO + 200, [[0, '#7a5a40'], [1, '#a8805a']]);
    for (let y = 300; y < CHAO; y += 90) for (let x = -1400; x < 2800; x += 180) rrect(c, x + ((y / 90) % 2) * 90, y, 176, 86, 6, null, { stroke: 'rgba(40,20,10,0.15)', lw: 3 });
    shape(c, cc => { cc.moveTo(760, 1300); cc.lineTo(760, 860); cc.arc(920, 860, 160, Math.PI, TAU); cc.lineTo(1080, 1300); cc.closePath(); }, '#0c0a1a', { lw: 8 });
    c.save(); c.beginPath(); c.moveTo(760, 1300); c.lineTo(760, 860); c.arc(920, 860, 160, Math.PI, TAU); c.lineTo(1080, 1300); c.clip(); vgrad(c, 760, 700, 320, 600, [[0, mix('#0a0c24', '#3a1050', roxo)], [1, mix('#1a2250', '#7a2a9a', roxo)]]); estrelas(c, 760, 700, 320, 600, t, 30); c.restore();
    for (let i = 0; i < 3; i++) rrect(c, -300 + i * 90, 1100, 80, 30, 4, '#6a4a2a', { lw: 3 });   // prateleira
    for (let i = 0; i < 3; i++) shape(c, cc => { const x = -270 + i * 90; cc.moveTo(x - 20, 1100); cc.quadraticCurveTo(x - 30, 1040, x, 1020); cc.quadraticCurveTo(x + 30, 1040, x + 20, 1100); cc.closePath(); }, ['#b85a2a', '#2a2a2a', '#c8783a'][i], { lw: 4 });
    rrect(c, -1000, 820, 260, 160, 8, '#8a3a2a', { lw: 5 }); for (let i = 0; i < 4; i++) line(c, [[-980 + i * 60, 840], [-960 + i * 60, 960]], '#e0b060', 6);   // tapeçaria
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4200, 700, [[0, '#9a7a5a'], [1, '#6a5038']]);
    for (let x = -1400; x < 2800; x += 100) for (let y = CHAO; y < CHAO + 500; y += 100) rrect(c, x + ((y / 100) % 2) * 50, y, 96, 96, 4, (x / 100 + y / 100) % 3 ? null : 'rgba(180,80,40,0.25)', { stroke: 'rgba(0,0,0,0.12)', lw: 3 });
    braseiro(c, 120, CHAO, 1.1, t, vazio ? ['#d8d0c0', '#8a8078', '#5a5450'] : undefined);
    if (vazio) { for (const [x, r] of [[300, 0.3], [620, -0.8]]) { c.save(); c.translate(x, CHAO + 30); c.rotate(r); rrect(c, -30, -60, 60, 70, 18, '#b85a2a', { lw: 4 }); c.restore(); } poly(c, [[420, CHAO + 40], [470, CHAO + 10], [500, CHAO + 44]], '#c8783a', { lw: 3 }); }
    extra?.(c);
  });
}
export function cavalinho(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -50, -40, 100, 40, 14, '#c8904a', { lw: 4 }); rrect(c, 30, -100, 30, 70, 10, '#c8904a', { lw: 4 }); ellipse(c, 60, -104, 30, 18, '#c8904a', { lw: 4 }); line(c, [[34, -116], [20, -70]], '#6a3a1a', 8); for (const k of [-34, 34]) { line(c, [[k, 0], [k, 20]], '#8a5a2a', 8); circle(c, k, 28, 12, '#6a4a2a', { lw: 3 }); } circle(c, 66, -110, 4, OUT, { stroke: null }); c.restore(); }

// ---------- 4. amanhecer / Delfos ----------
export function delfos(st, t, { desf = 1, sol = 1 } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, '#3a4a7a'], [0.5, '#e8907a'], [0.75, '#f8d08a'], [1, '#f0b070']]); glow(c, 540, 1050, 600 * sol, '#fff0b0', 0.7); circle(c, 540, 1080, 110, '#fff4c8', { stroke: null, alpha: sol }); });
  camadaDesf(st, 0.3, 5 * desf, c => { shape(c, cc => { cc.moveTo(-1400, 1500); cc.lineTo(-500, 900); cc.lineTo(-100, 1150); cc.lineTo(400, 800); cc.lineTo(900, 1200); cc.lineTo(1500, 850); cc.lineTo(2400, 1400); cc.lineTo(2400, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#6a4a6a', { stroke: null }); templo(c, 400, 800, 0.45, '#f0d8c0'); });
  camadaDesf(st, 0.6, 2 * desf, c => { shape(c, cc => { cc.moveTo(-1400, 1550); cc.quadraticCurveTo(0, 1300, 2400, 1520); cc.lineTo(2400, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#8a5a4a', { stroke: null }); for (let i = 0; i < 9; i++) { const x = -900 + i * 380; line(c, [[x, 1500], [x, 1250]], '#3a2a2a', 12); circle(c, x, 1230, 60, '#4a5a3a', { stroke: null }); } });
}
// ---------- estrada das doze tochas ----------
export function estradaTochas(st, t, acesas = 12) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, '#2a2a5a'], [0.55, '#c87a6a'], [0.72, '#f0b878'], [1, '#6a4a3a']]); });
  camadaDesf(st, 0.25, 4, c => { shape(c, cc => { cc.moveTo(-1400, 1350); cc.lineTo(200, 800); cc.lineTo(540, 950); cc.lineTo(900, 700); cc.lineTo(2400, 1300); cc.lineTo(2400, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#3a2a3a', { stroke: null }); });
  st.mundo(c => {
    vgrad(c, -3000, 1300, 8000, 1800, [[0, '#6a4a3a'], [1, '#3a2a24']]);
    shape(c, cc => { cc.moveTo(500, 1300); cc.lineTo(580, 1300); cc.lineTo(2000, 3000); cc.lineTo(-900, 3000); cc.closePath(); }, '#a8886a', { stroke: null });
    for (let i = 11; i >= 0; i--) { const u = i / 11, k = 1 - u * 0.9, y = lerp(2050, 1320, Math.pow(u, 0.6)), xs = [lerp(-100, 470, Math.pow(u, 0.6)), lerp(1180, 610, Math.pow(u, 0.6))][i % 2];
      line(c, [[xs, y], [xs, y - 160 * k]], '#4a3424', 14 * k); if (i < acesas) { chama(c, xs, y - 160 * k, 0.9 * k, t + i); glow(c, xs, y - 200 * k, 200 * k, '#ffb040', 0.5); } }
  });
}

// ---------- 5. caverna do Leão de Nemeia ----------
export function caverna(st, t, { desf = 1, extra = null } = {}) {
  camadaDesf(st, 0.5, 4 * desf, c => { vgrad(c, -1400, -400, 4200, 2800, [[0, '#2a1a12'], [1, '#5a3a22']]); shape(c, cc => { cc.moveTo(200, 1700); cc.quadraticCurveTo(220, 700, 640, 640); cc.quadraticCurveTo(1060, 700, 1000, 1700); cc.closePath(); }, '#f8d890', { stroke: null }); glow(c, 600, 1000, 700, '#ffd080', 0.6); });
  camadaDesf(st, 0.85, 2 * desf, c => { shape(c, cc => { cc.moveTo(-1400, -400); cc.lineTo(2800, -400); cc.lineTo(2800, 2400); cc.lineTo(1100, 2400); cc.quadraticCurveTo(1200, 900, 900, 520); cc.quadraticCurveTo(600, 380, 280, 560); cc.quadraticCurveTo(-60, 900, 40, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#3a2618', { lw: 8 }); for (let i = 0; i < 8; i++) poly(c, [[60 + i * 140, 400 + (i % 2) * 60], [100 + i * 140, 600 + (i % 3) * 50], [140 + i * 140, 400]], '#3a2618', { lw: 5 }); });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4200, 700, [[0, '#7a5a3a'], [1, '#3a2818']]); for (const [x, r] of [[180, 0.4], [880, -0.3], [960, 0.8]]) { c.save(); c.translate(x, CHAO + 40); c.rotate(r); rrect(c, -50, -10, 100, 20, 10, '#e8dcc0', { lw: 4 }); for (const s of [-1, 1]) circle(c, s * 50, 0, 14, '#e8dcc0', { lw: 4 }); c.restore(); } extra?.(c); });
}
export function leao(c, x, y, s, t, { salto = 0, rugido = 0, caido = 0, flip = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate(caido ? 0 : -salto * 0.35);
  const corpo = '#d8a040', juba = '#8a4a1a', anda = Math.sin(t * 8) * (salto ? 0 : 1);
  if (caido) { c.translate(0, 40); }
  // cauda
  line(c, [[200, -170], [290, -200 + Math.sin(t * 3) * 20], [330, -150]], corpo, 16); circle(c, 335, -148, 18, juba, { lw: 4 });
  // pernas de trás e da frente
  const pe = salto ? [[-60, -40], [-40, -30]] : caido ? [[-40, -10], [40, -10]] : [[-20 + anda * 18, 0], [20 - anda * 18, 0]];
  for (const [i, px] of [[0, 170], [1, -120]]) { const [dx, dy] = pe[i]; limb(c, [[px, -150], [px + dx * 0.5, -70], [px + dx, dy]], 42, corpo); ellipse(c, px + dx - 10, dy - 4, 30, 16, corpo, { lw: 4 }); }
  ellipse(c, 30, caido ? -110 : -170, 230, 90, corpo, { lw: 6 }); ellipse(c, 40, caido ? -80 : -130, 150, 30, '#f0c878', { stroke: null });
  // cabeça e juba
  c.save(); c.translate(-180, caido ? -130 : -230); c.rotate(caido ? 0.3 : -rugido * 0.15);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + Math.sin(t * 2) * 0.03, r = 130 + (i % 2) * 24; poly(c, [[Math.cos(a - 0.22) * 70, Math.sin(a - 0.22) * 70], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a + 0.22) * 70, Math.sin(a + 0.22) * 70]], juba, { lw: 4 }); }
  circle(c, 0, 0, 100, juba, { lw: 5 }); ellipse(c, -10, 10, 82, 88, corpo, { lw: 5 });
  for (const s2 of [-1, 1]) circle(c, s2 * 54, -70, 22, corpo, { lw: 4 });
  if (caido) { for (const s2 of [-1, 1]) line(c, [[-30 + s2 * 28 - 12, -14], [-30 + s2 * 28 + 12, -14]], OUT, 5); }
  else for (const s2 of [-1, 1]) { ellipse(c, -30 + s2 * 32, -20, 15, 11, '#fff0a0', { lw: 4 }); circle(c, -30 + s2 * 32, -20, 6, OUT, { stroke: null }); line(c, [[-30 + s2 * 32 - 18, -40], [-30 + s2 * 32 + 14, -32 + s2 * 0]], OUT, 6); }
  ellipse(c, -50, 26, 44, 34, '#f0d090', { lw: 4 }); poly(c, [[-66, 6], [-34, 6], [-50, 22]], '#5a2a1a', { lw: 3 });
  const b = 14 + rugido * 50; shape(c, cc => { cc.moveTo(-90, 46); cc.quadraticCurveTo(-50, 46 + b * 2, -10, 46); cc.closePath(); }, '#7a1a1a', { lw: 4 });
  if (rugido > 0.2) for (const s2 of [-1, 1]) { poly(c, [[-50 + s2 * 26, 46], [-50 + s2 * 30, 70], [-50 + s2 * 18, 48]], '#ffffff', { lw: 2 }); }
  c.restore(); c.restore();
}
import { limb } from '../motor/desenho.js';

// ---------- 6. pântano da Hidra ----------
export function pantano(st, t, { desf = 1, fogo = 0, extra = null } = {}) {
  st.camada(0.05, c => vgrad(c, -2000, -1200, 5000, 3600, [[0, '#0e1a14'], [0.6, '#2a4a32'], [1, '#4a6a3a']]));
  camadaDesf(st, 0.3, 5 * desf, c => { for (let i = 0; i < 10; i++) { const x = -900 + i * 330; line(c, [[x, 1500], [x + 20, 700], [x - 60, 600]], '#14201a', 26); line(c, [[x + 15, 900], [x + 120, 780]], '#14201a', 14); } fumaca(c, 500, 1500, 600, t * 0.4, 0.5, '#8ab89a', 7); });
  st.mundo(c => {
    vgrad(c, -2000, 1560, 5000, 800, [[0, '#2a4a3a'], [1, '#0e1a14']]);
    for (let i = 0; i < 12; i++) ellipse(c, -600 + i * 220, 1640 + (i % 3) * 60, 120 + Math.sin(t + i) * 10, 12, 'rgba(170,220,190,0.15)', { stroke: null });
    for (let i = 0; i < 24; i++) { const x = -800 + i * 130; line(c, [[x, 1700], [x + Math.sin(t * 1.5 + i) * 10, 1560 - (i % 3) * 40]], '#3a5a2a', 6); }
    extra?.(c);
  });
  st.camada(1.3, c => fumaca(c, 200, 2350, 500, t * 0.5, 0.18, '#a8d0b0', 2));
}
export function hidra(c, x, y, s, t, { n = 5, corte = -1, fogo = 0, ataque = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const cor = '#3a8a5a', claro = '#7ac88a';
  ellipse(c, 0, -60, 260, 150, cor, { lw: 7 }); for (let i = 0; i < 7; i++) poly(c, [[-180 + i * 60, -170], [-150 + i * 60, -240], [-120 + i * 60, -175]], '#2a6a42', { lw: 4 });
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1), bx = lerp(-150, 150, u), fase = i * 1.3;
    const hx = lerp(-480, 480, u) + Math.sin(t * 2 + fase) * 50 - ataque * (u - 0.5) * 300, hy = -560 - Math.abs(u - 0.5) * -120 - Math.sin(t * 2.4 + fase) * 50 + ataque * 160 * (1 - Math.abs(u - 0.5) * 2);
    if (i === corte) { line(c, [[bx, -150], [lerp(bx, hx, 0.4), -320]], cor, 46); circle(c, lerp(bx, hx, 0.4), -320, 24, '#8a1a1a', { lw: 4 }); if (fogo) { c.save(); chama(c, lerp(bx, hx, 0.4), -320, 0.9, t + i); c.restore(); } continue; }
    shape(c, cc => { cc.moveTo(bx, -150); cc.quadraticCurveTo(bx + (hx - bx) * 0.2, (hy - 150) / 2 - 120, hx, hy); }, null, { stroke: OUT, lw: 58 });
    shape(c, cc => { cc.moveTo(bx, -150); cc.quadraticCurveTo(bx + (hx - bx) * 0.2, (hy - 150) / 2 - 120, hx, hy); }, null, { stroke: cor, lw: 46 });
    c.save(); c.translate(hx, hy); c.rotate((u - 0.5) * 0.6);
    ellipse(c, 0, 0, 70, 46, cor, { lw: 5 }); poly(c, [[-40, -30], [-20, -80], [0, -36]], '#2a6a42', { lw: 4 }); poly(c, [[10, -36], [30, -80], [46, -26]], '#2a6a42', { lw: 4 });
    ellipse(c, 0, 22, 54, 16, claro, { stroke: null });
    for (const s2 of [-1, 1]) { ellipse(c, s2 * 26, -8, 12, 9, '#f4e040', { lw: 3 }); line(c, [[s2 * 26, -15], [s2 * 26, -1]], OUT, 4); }
    shape(c, cc => { cc.moveTo(-40, 24); cc.quadraticCurveTo(0, 60 + Math.sin(t * 6 + i) * 10, 40, 24); cc.closePath(); }, '#7a1a2a', { lw: 4 });
    c.restore();
  }
  c.restore();
}

// ---------- 7. submundo e Cérbero ----------
export function submundo(st, t, { desf = 1, extra = null } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, '#04060e'], [0.6, '#0e1a2a'], [1, '#14304a']]); });
  camadaDesf(st, 0.3, 5 * desf, c => {
    for (let i = 0; i < 14; i++) poly(c, [[-900 + i * 260, -300], [-820 + i * 260, 300 + (i % 3) * 140], [-740 + i * 260, -300]], '#0a1220', { stroke: null });
    shape(c, cc => { cc.moveTo(-1400, 1450); cc.quadraticCurveTo(540, 1250, 2400, 1450); cc.lineTo(2400, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#0c1c2a', { stroke: null });
    const r = rng(4); for (let i = 0; i < 40; i++) { const x = -800 + r() * 2800, y = 1300 + r() * 250 + Math.sin(t + i) * 20; glow(c, x, y, 40, '#6ad8ff', 0.4); circle(c, x, y, 7, '#cff4ff', { stroke: null, alpha: 0.6 }); }
    for (const x of [100, 980]) { rrect(c, x - 40, 600, 80, 900, 4, '#1a2434', { lw: 5 }); chama(c, x, 600, 1.2, t + x, ['#e8ffff', '#6ad8ff', '#2a6ab0']); }
    for (let i = 0; i < 6; i++) { const x = 160 + i * 150; c.save(); c.globalAlpha = 0.7; for (let k = 0; k < 14; k++) ellipse(c, x + Math.sin(k * 0.8) * 6, 300 + k * 40, 12, 20, null, { stroke: '#4a5a6a', lw: 6 }); c.restore(); }
  });
  st.mundo(c => { vgrad(c, -2000, CHAO, 5000, 700, [[0, '#1a2a3a'], [1, '#060a12']]); extra?.(c); });
  st.camada(1.2, c => { const r = rng(8); for (let i = 0; i < 18; i++) { const u = (t * 0.08 + r()) % 1, x = -400 + r() * 2000, y = 2200 - u * 2400; c.save(); c.globalAlpha = Math.sin(u * Math.PI) * 0.35; shape(c, cc => { cc.moveTo(x - 20, y + 40); cc.quadraticCurveTo(x - 24, y - 20, x, y - 30); cc.quadraticCurveTo(x + 24, y - 20, x + 20, y + 40); cc.quadraticCurveTo(x + Math.sin(t * 3 + i) * 14, y + 70, x - 20, y + 40); }, '#bfefff', { stroke: null }); c.restore(); } });
}
export function cerbero(c, x, y, s, t, { calmo = 0, latido = 0, flip = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  const cor = '#3e3a4c', claro = '#5a5668'; glow(c, 30, -200, 420, '#ff4a3a', 0.25);
  line(c, [[200, -200], [300, -260 + Math.sin(t * 4) * (1 - calmo) * 30], [330, -200]], cor, 20);
  for (const px of [170, -120]) { limb(c, [[px, -150], [px - 10, -70 + calmo * 40], [px - 20, 0]], 44, cor); ellipse(c, px - 34, -4, 32, 15, cor, { lw: 4 }); }
  ellipse(c, 30, -190 + calmo * 50, 230, 100, cor, { lw: 6 });
  for (let k = 0; k < 6; k++) poly(c, [[-120 + k * 50, -280 + calmo * 50], [-100 + k * 50, -320 + calmo * 50], [-80 + k * 50, -280 + calmo * 50]], cor, { lw: 4 });
  for (let i = -1; i <= 1; i++) {
    c.save(); c.translate(-200 + i * 30, -300 + Math.abs(i) * 60 + calmo * 110 + Math.sin(t * 3 + i * 2) * 8 * (1 - calmo)); c.rotate(i * 0.45 - latido * 0.1 * (i === 0 ? 1 : 0) + calmo * 0.3);
    ellipse(c, 0, 0, 70, 60, cor, { lw: 5 }); ellipse(c, -60, 20, 50, 30, claro, { lw: 5 });
    for (const s2 of [-1, 1]) poly(c, [[s2 * 30 - 15, -40], [s2 * 40, -100], [s2 * 30 + 15, -40]], cor, { lw: 4 });
    if (calmo > 0.6) line(c, [[-30, -10], [-6, -10]], '#ff4a3a', 5);
    else { glow(c, -18, -10, 30, '#ff3a2a', 0.8); ellipse(c, -18, -10, 12, 8, '#ff5a3a', { lw: 3 }); }
    const b = 6 + latido * 30 * (1 - calmo); shape(c, cc => { cc.moveTo(-104, 30); cc.quadraticCurveTo(-70, 30 + b * 2, -40, 34); cc.closePath(); }, '#7a1a1a', { lw: 3 });
    if (latido > 0.3 && calmo < 0.5) for (const k of [-90, -60]) poly(c, [[k, 30], [k + 8, 46], [k + 14, 30]], '#ffffff', { lw: 2 });
    c.restore();
  }
  c.restore();
}

// ---------- 8. céu de Atlas ----------
export function ceuAtlas(st, t, { desf = 1, extra = null, giro = 0 } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1600, 5000, 4000, [[0, '#060418'], [0.55, '#1a1450'], [1, '#5a3a7a']]); c.save(); c.translate(540, 600); c.rotate(giro); estrelas(c, -2000, -2000, 4000, 4000, t, 400, 6); c.restore(); });
  camadaDesf(st, 0.3, 4 * desf, c => { for (let i = 0; i < 8; i++) cloud(c, -800 + i * 400, 1640 + (i % 2) * 60, 2.8, '#3a3060', { seed: i }); });
  st.mundo(c => { shape(c, cc => { cc.moveTo(-600, 2400); cc.lineTo(-100, 1720); cc.lineTo(300, 1660); cc.lineTo(820, 1680); cc.lineTo(1300, 1800); cc.lineTo(1800, 2400); cc.closePath(); }, '#2a2238', { lw: 8 }); extra?.(c); });
}
export function esferaCeu(c, x, y, r, t, a = 1) {
  c.save(); c.globalAlpha *= a; glow(c, x, y, r * 1.8, '#8ab0ff', 0.4);
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#5a6ad8'); g.addColorStop(1, '#14124a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); estrelas(c, x - r, y - r, 2 * r, 2 * r, t, 60, 3); for (let k = -2; k <= 2; k++) ellipse(c, x, y, r, Math.abs(r * Math.cos(t * 0.3 + k * 0.6)), null, { stroke: 'rgba(200,220,255,0.3)', lw: 3 }); c.restore();
  circle(c, x, y, r, null, { lw: 7 }); c.restore();
}

// ---------- 9. ruínas ao entardecer ----------
export function ruinas(st, t, { desf = 1, extra = null } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, '#2a1a2a'], [0.5, '#a83a2a'], [0.75, '#f08a3a'], [1, '#5a2a1a']]); circle(c, 700, 1150, 150, '#ffd890', { stroke: null, alpha: 0.9 }); glow(c, 700, 1150, 500, '#ffb050', 0.6); });
  camadaDesf(st, 0.3, 5 * desf, c => { shape(c, cc => { cc.moveTo(-1400, 1450); cc.quadraticCurveTo(0, 1250, 2400, 1420); cc.lineTo(2400, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#3a1a1a', { stroke: null }); templo(c, 200, 1420, 0.6, '#5a3a3a', 6, 1); fumaca(c, 900, 1400, 400, t * 0.5, 0.25, '#2a1414', 4); });
  camadaDesf(st, 0.6, 2.5 * desf, c => {
    for (let i = 0; i < 9; i++) { const x = -1200 + i * 120; line(c, [[x, 1560], [x + 40, 1300 + Math.abs(i - 4) * 30]], '#e8dcc8', 16); }   // costelas da Hidra
    ellipse(c, -900, 1560, 200, 30, '#d8ccb8', { lw: 5 });
    c.save(); c.translate(1400, 1560); c.rotate(-0.3); circle(c, 0, -120, 140, '#9a9090', { lw: 6 }); for (const s of [-1, 1]) ellipse(c, s * 46, -130, 26, 16, '#5a5050', { stroke: null }); c.restore();   // cabeça de estátua tombada
  });
  st.mundo(c => { vgrad(c, -3000, CHAO, 8000, 700, [[0, '#5a3a2a'], [1, '#1e1210']]); for (const [x, h, q] of [[-500, 500, 1], [60, 700, 0], [1100, 420, 1], [1700, 620, 1]]) coluna(c, x, CHAO + 10, h, 80, '#a89888', q); for (let i = 0; i < 10; i++) rrect(c, -800 + i * 330, CHAO - 20 + (i % 2) * 30, 90, 50, 10, '#7a6a5a', { lw: 4 }); extra?.(c); });
  st.camada(1.2, c => brasas(c, -600, 400, 2400, 1800, t, 70));
}
// ---------- 10. penhasco sobre o mar ----------
export function penhasco(st, t, { desf = 1, extra = null, escuro = 0 } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, mix('#2a2a5a', '#0a0a18', escuro)], [0.55, mix('#d8786a', '#3a2030', escuro)], [0.7, mix('#f8b878', '#5a3030', escuro)], [1, '#3a2a4a']]); circle(c, 760, 1290, 120, '#ffe0a0', { stroke: null, alpha: 1 - escuro * 0.7 }); glow(c, 760, 1290, 420, '#ffb060', 0.6 * (1 - escuro)); });
  camadaDesf(st, 0.25, 3 * desf, c => { vgrad(c, -2000, 1330, 5000, 1000, [[0, '#4a4a7a'], [1, '#1a1a3a']]); for (let i = 0; i < 30; i++) { const y = 1350 + i * 22, x = 760 + Math.sin(t * 0.8 + i) * 30; line(c, [[x - 140 + i * 6, y], [x + 140 - i * 6, y]], '#ffd890', 4, 0.5 * (1 - i / 30) * (1 - escuro)); } });
  st.mundo(c => { shape(c, cc => { cc.moveTo(-1400, 1560); cc.lineTo(600, 1600); cc.quadraticCurveTo(760, 1640, 720, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#2a2030', { lw: 8 }); for (let i = 0; i < 16; i++) line(c, [[-500 + i * 60, 1600], [-500 + i * 60 + Math.sin(t * 2 + i) * 12, 1540]], '#4a5a3a', 6); extra?.(c); });
}

// ---------- luz ----------
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
export { raio, explosao, fumaca, magicCircle, rays };
