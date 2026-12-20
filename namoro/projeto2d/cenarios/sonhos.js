// E SE OS SEUS SONHOS FOSSEM LEMBRANÇAS — vazio com portas, cidades (real / sonho azul / realidade rosa), vitrine, espelho, carro, folha, lágrima, glitch.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut, easeInOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
export * as V from './vida.js';
export { camadaDesf };
const W = 1080, H = 1920;
export const CH = 1720;                 // linha dos pés na calçada
const BASE = 1650, GUIA = 1790;         // base das fachadas / meio-fio

// ---------- porta flutuante ----------
export function porta(c, x, y, s, { rot = 0, aberta = 0, cor = '#3a3550', luz = '#bfe8ff', t = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  glow(c, 0, 0, 260, luz, 0.12 + 0.35 * aberta);
  rrect(c, -100, -190, 200, 380, 6, '#1a1828', { lw: 6 });                 // batente
  c.save(); c.beginPath(); c.rect(-86, -176, 172, 362); c.clip();
  vgrad(c, -86, -176, 172, 362, [[0, mix('#0a0a18', luz, aberta)], [1, mix('#14122a', '#ffffff', aberta * 0.8)]]);
  if (aberta > 0) for (let k = 0; k < 6; k++) line(c, [[-60 + k * 24, -176], [-80 + k * 30, 186]], `rgba(255,255,255,${0.12 * aberta})`, 10);
  c.restore();
  const w = 172 * (1 - aberta * 0.82);                                    // folha da porta girando
  shape(c, cc => { cc.moveTo(-86, -176); cc.lineTo(-86 + w, -176 - aberta * 14); cc.lineTo(-86 + w, 186 + aberta * 14); cc.lineTo(-86, 186); cc.closePath(); }, mix(cor, '#000', aberta * 0.3), { lw: 5 });
  if (w > 40) { rrect(c, -86 + w * 0.12, -150, w * 0.76, 120, 6, null, { stroke: 'rgba(255,255,255,0.12)', lw: 4 }); rrect(c, -86 + w * 0.12, 0, w * 0.76, 150, 6, null, { stroke: 'rgba(255,255,255,0.12)', lw: 4 }); circle(c, -86 + w - 22, 10, 9, '#d8c090', { lw: 3 }); }
  c.restore();
}
// partículas (poeira de sonho)
function poeira(c, t, n, seed, x0, x1, y0, y1, cor, a = 0.7, vel = 20) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0) + Math.sin(t * 0.5 + i) * 30, y = y0 + (((r() * (y1 - y0)) - t * vel * (0.4 + r())) % (y1 - y0) + (y1 - y0)) % (y1 - y0); circle(c, x, y, 2 + r() * 4, cor, { stroke: null, alpha: a * (0.4 + 0.6 * Math.abs(Math.sin(t + i))) }); } }
// vazio surreal com portas suspensas em várias profundidades
export function vazio(st, t, { desf = 1, aberta = -1, tunel = 0, ab = 0 } = {}) {
  st.camada(0, c => {
    const g = c.createRadialGradient(540, 860, 100, 540, 960, 1300); g.addColorStop(0, '#2a2260'); g.addColorStop(0.5, '#120f30'); g.addColorStop(1, '#05040e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // nebulosa
    for (let i = 0; i < 5; i++) glow(c, 540 + Math.cos(t * 0.1 + i * 1.3) * 420, 960 + Math.sin(t * 0.13 + i * 2) * 600, 520, ['#5a3ab0', '#2a6ab0', '#8a3a8a', '#3a8ab0', '#4a2a90'][i], 0.22);
    if (tunel > 0) { c.save(); c.translate(540, 960); for (let i = 0; i < 70; i++) { const r = rng(i + 3), a = r() * TAU, d = ((r() + t * (0.6 + tunel * 1.6)) % 1); const d2 = Math.pow(d, 2.2) * 1400; line(c, [[Math.cos(a) * d2, Math.sin(a) * d2], [Math.cos(a) * d2 * (1 + 0.25 * tunel), Math.sin(a) * d2 * (1 + 0.25 * tunel)]], `rgba(180,200,255,${0.6 * d})`, 2 + 4 * d); } c.restore(); }
  });
  const L = [[0.25, 9, 0.5, 8], [0.55, 4, 0.75, 7], [0.85, 1.4, 1, 6]];
  L.forEach(([p, b, s, n], li) => camadaDesf(st, p, b * desf, c => {
    poeira(c, t, 30, 40 + li, -900, 2000, -400, 2400, '#cfd8ff', 0.5, 10 + li * 8);
    const r = rng(11 + li * 5);
    for (let i = 0; i < n; i++) { const x = -500 + r() * 2100, y = 100 + r() * 1700, ro = (r() - 0.5) * 0.9 + Math.sin(t * 0.4 + i) * 0.08; const id = li * 10 + i;
      porta(c, x, y + Math.sin(t * 0.7 + i * 1.7) * 30, s * (0.7 + r() * 0.5), { rot: ro, aberta: id === aberta ? ab : (r() < 0.25 ? 0.35 : 0), luz: ['#bfe8ff', '#f0c0ff', '#ffe0a0'][i % 3], t }); }
  }));
}
// porta principal (no mundo) que se abre para a luz
export function portaLuz(c, x, y, s, ab, t) { porta(c, x, y, s, { aberta: ab, luz: '#e8f4ff', t }); if (ab > 0.3) glow(c, x, y, 700 * s * ab, '#ffffff', 0.5 * ab); }

// ---------- cidade: real (dia), sonho azul (prédios gigantes), realidade rosa (invertida) ----------
const PAL = {
  real: { ceu: [[0, '#6aa0d8'], [0.6, '#b8d8f0'], [1, '#f0e6d4']], longe: '#a8b4c8', fach: ['#d8c4ac', '#b8c4cc', '#e0c8a8', '#c4b0bc', '#a8b8a8'], jan: 'rgba(60,80,120,0.55)', luzJan: '#fff4c8', chao: ['#c8c0b4', '#a8a098'], rua: ['#4a4a52', '#2e2e36'] },
  azul: { ceu: [[0, '#020818'], [0.5, '#0a2050'], [1, '#2a5a9a']], longe: '#0e2448', fach: ['#1a2a4a', '#22345a', '#16243e', '#2a3a62', '#1e2e50'], jan: 'rgba(60,120,200,0.35)', luzJan: '#8ae0ff', chao: ['#1a2440', '#101830'], rua: ['#0c1226', '#060a18'] },
  rosa: { ceu: [[0, '#2a0a3a'], [0.5, '#8a2a6a'], [1, '#f08a5a']], longe: '#5a1a4a', fach: ['#6a2a5a', '#8a3a5a', '#5a2a6a', '#7a2a4a', '#9a4a5a'], jan: 'rgba(255,160,120,0.35)', luzJan: '#ffc07a', chao: ['#5a2a4a', '#3a1a34'], rua: ['#2a1028', '#18081a'] },
};
export const PREDIO_X = 1400;          // o prédio do déjà-vu (porta em arco, toldo verde)
function fachada(c, x, w, h, i, P, modo, t) {
  const cor = P.fach[i % P.fach.length], r = rng(i * 7 + 3);
  rrect(c, x, BASE - h, w, h, 0, cor, { lw: 5 });
  vgrad(c, x, BASE - h, w, h, [[0, 'rgba(255,255,255,0.08)'], [1, 'rgba(0,0,0,0.12)']]);
  rrect(c, x - 8, BASE - h - 16, w + 16, 18, 2, mix(cor, '#ffffff', 0.15), { lw: 4 });
  for (let yy = BASE - h + 50; yy < BASE - 330; yy += 110) for (let k = 0; k < 3; k++) { const on = modo === 'real' ? r() < 0.15 : r() < 0.55; const jx = x + 34 + k * (w - 68) / 3; rrect(c, jx, yy, (w - 110) / 3, 70, 3, on ? P.luzJan : P.jan, { lw: 3, alpha: on && modo !== 'real' ? 0.6 + 0.4 * Math.sin(t * 2 + k + yy) : 1 }); if (on && modo !== 'real') glow(c, jx + 30, yy + 35, 60, P.luzJan, 0.25); }
  // térreo: vitrine + porta
  rrect(c, x + 30, BASE - 290, w - 200, 220, 4, mix(P.jan, '#000', 0.1), { lw: 5 }); line(c, [[x + 50, BASE - 270], [x + 110, BASE - 100]], 'rgba(255,255,255,0.25)', 8);
  rrect(c, x + w - 150, BASE - 260, 110, 260, 4, mix(cor, '#000', 0.35), { lw: 5 }); circle(c, x + w - 62, BASE - 130, 6, '#d8c090', { lw: 2 });
}
function predioDejavu(c, P, modo, t) {
  const x = PREDIO_X - 300, w = 600, h = 900, cor = modo === 'real' ? '#c8a888' : mix(P.fach[0], '#3a6a5a', 0.4);
  rrect(c, x, BASE - h, w, h, 0, cor, { lw: 5 });
  for (let yy = BASE - h + 60; yy < BASE - 380; yy += 120) for (let k = 0; k < 4; k++) rrect(c, x + 40 + k * 135, yy, 90, 80, 40, P.jan, { lw: 3 });
  shape(c, cc => { cc.moveTo(PREDIO_X - 90, BASE); cc.lineTo(PREDIO_X - 90, BASE - 220); cc.arc(PREDIO_X, BASE - 220, 90, Math.PI, 0); cc.lineTo(PREDIO_X + 90, BASE); cc.closePath(); }, '#3a2a24', { lw: 6 });
  line(c, [[PREDIO_X, BASE - 300], [PREDIO_X, BASE]], 'rgba(0,0,0,0.3)', 4); circle(c, PREDIO_X - 20, BASE - 120, 7, '#d8c090', { lw: 2 }); circle(c, PREDIO_X + 20, BASE - 120, 7, '#d8c090', { lw: 2 });
  for (let k = 0; k < 7; k++) shape(c, cc => { const ax = PREDIO_X - 210 + k * 60; cc.moveTo(ax, BASE - 360); cc.lineTo(ax + 60, BASE - 360); cc.lineTo(ax + 60, BASE - 330); cc.quadraticCurveTo(ax + 30, BASE - 300, ax, BASE - 330); cc.closePath(); }, k % 2 ? '#2f8a5a' : '#f4efe0', { lw: 4 });
  rrect(c, PREDIO_X - 220, BASE - 372, 440, 16, 4, '#2a5a3a', { lw: 4 });
  for (const s of [-1, 1]) { rrect(c, PREDIO_X + s * 190 - 30, BASE - 90, 60, 90, 6, '#8a5a3a', { lw: 4 }); for (let k = 0; k < 5; k++) circle(c, PREDIO_X + s * 190 + (k - 2) * 12, BASE - 100 - (k % 2) * 16, 22, '#4a9a5a', { lw: 3 }); }
}
function torres(c, P, modo, t) {
  const r = rng(modo === 'rosa' ? 77 : 33), alt = modo === 'real' ? 1 : 2.6;
  for (let i = 0; i < 26; i++) { const x = -2400 + i * 320 + r() * 120, w = 200 + r() * 160, h = (500 + r() * 700) * alt, y = 1500;
    rrect(c, x, y - h, w, h + 400, 0, mix(P.longe, '#000', r() * 0.25), { stroke: null });
    if (modo !== 'real') for (let yy = y - h + 40; yy < y; yy += 60) for (let k = 0; k < 4; k++) if (r() < 0.3) rrect(c, x + 16 + k * (w - 32) / 4, yy, (w - 32) / 4 - 10, 24, 2, P.luzJan, { stroke: null, alpha: 0.35 + 0.3 * Math.sin(t + i + yy) }); }
  if (modo === 'rosa') for (let i = 0; i < 9; i++) { const x = -1800 + i * 640 + r() * 200, w = 180 + r() * 120, h = 600 + r() * 600, bob = Math.sin(t * 0.5 + i) * 30;   // prédios invertidos pendurados do céu
    rrect(c, x, -1400 + bob, w, h + 1400, 0, mix(P.longe, '#000', 0.3), { stroke: null }); poly(c, [[x, h + bob], [x + w / 2, h + 180 + bob], [x + w, h + bob]], mix(P.longe, '#000', 0.3), { stroke: null });
    for (let yy = 0; yy < h; yy += 70) rrect(c, x + 20, yy + bob, w - 40, 20, 2, P.luzJan, { stroke: null, alpha: 0.3 }); }
}
export function carroS(c, x, y, cor = '#c8443a', t = 0, dir = 1) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  rrect(c, -330, -170, 660, 120, 50, cor, { lw: 6 });
  shape(c, cc => { cc.moveTo(-200, -165); cc.lineTo(-130, -270); cc.lineTo(150, -270); cc.lineTo(230, -165); cc.closePath(); }, cor, { lw: 6 });
  shape(c, cc => { cc.moveTo(-170, -170); cc.lineTo(-115, -250); cc.lineTo(0, -250); cc.lineTo(0, -170); cc.closePath(); }, '#9ac8e8', { lw: 4 });
  shape(c, cc => { cc.moveTo(20, -170); cc.lineTo(20, -250); cc.lineTo(140, -250); cc.lineTo(195, -170); cc.closePath(); }, '#9ac8e8', { lw: 4 });
  rrect(c, 290, -140, 40, 26, 8, '#fff4c0', { lw: 3 }); rrect(c, -330, -140, 26, 24, 6, '#e2473a', { lw: 3 });
  for (const wx of [-190, 200]) { circle(c, wx, -50, 58, '#22222a', { lw: 6 }); circle(c, wx, -50, 26, '#b8b8c0', { lw: 4 }); line(c, [[wx, -50], [wx + Math.cos(t * 12) * 24, -50 + Math.sin(t * 12) * 24]], OUT, 4); }
  c.restore();
}
export function folhaS(c, x, y, rot, s = 1, cor = '#e09a3a') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, cc => { cc.moveTo(0, -40); cc.quadraticCurveTo(34, -10, 0, 40); cc.quadraticCurveTo(-34, -10, 0, -40); cc.closePath(); }, cor, { lw: 4 }); line(c, [[0, -34], [0, 50]], mix(cor, '#000', 0.4), 3); c.restore(); }
// posição da folha caindo (u 0..1)
export function folhaPos(x0, y0, u) { return [x0 + Math.sin(u * 7) * 90 + u * 60, y0 + u * 560, Math.sin(u * 7 + 1) * 0.9]; }
export function postes(c, x0, x1, modo, t) { for (let x = x0; x < x1; x += 1100) { line(c, [[x, GUIA - 10], [x, GUIA - 820]], '#3a3a44', 14); line(c, [[x, GUIA - 820], [x + 90, GUIA - 840]], '#3a3a44', 10); rrect(c, x + 70, GUIA - 850, 70, 24, 8, modo === 'real' ? '#d8d8d0' : '#fff0c0', { lw: 4 }); if (modo !== 'real') glow(c, x + 105, GUIA - 830, 300, modo === 'azul' ? '#8ae0ff' : '#ffb070', 0.35); } }
export function cidade(st, t, { modo = 'real', desf = 1, extra = null, frente = null, xa = -2400, xb = 5200 } = {}) {
  const P = PAL[modo];
  st.camada(0.04, c => { vgrad(c, -3000, -2600, 8000, 5200, P.ceu);
    if (modo === 'azul') { circle(c, 760, 300, 160, '#d8ecff', { stroke: null, alpha: 0.9 }); glow(c, 760, 300, 700, '#8ac8ff', 0.4); }
    if (modo === 'rosa') { circle(c, 300, 380, 110, '#ffe0c0', { stroke: null }); glow(c, 300, 380, 500, '#ff9a6a', 0.5); circle(c, 820, 200, 60, '#c8f0ff', { stroke: null, alpha: 0.8 }); }
    if (modo === 'real') glow(c, 900, 200, 600, '#fff6d0', 0.5);
    if (modo !== 'real') poeira(c, t, 40, 9, -1500, 2600, -800, 2000, modo === 'azul' ? '#bfe8ff' : '#ffd0b0', 0.5, 6); });
  camadaDesf(st, 0.35, 6 * desf, c => torres(c, P, modo, t));
  st.mundo(c => {
    let x = xa, i = 0; while (x < xb) { const w = 460 + (i * 97) % 140, h = (modo === 'real' ? 760 : 1300) + (i * 53) % 300; if (x + w > PREDIO_X - 320 && x < PREDIO_X + 320) { x = PREDIO_X + 320; continue; } fachada(c, x, w, h, i, P, modo, t); x += w + 30; i++; }
    predioDejavu(c, P, modo, t);
    vgrad(c, xa - 1000, BASE, xb - xa + 2000, GUIA - BASE, [[0, P.chao[0]], [1, P.chao[1]]]);
    for (let k = xa - 1000; k < xb + 1000; k += 160) line(c, [[k, BASE], [k - 40, GUIA]], 'rgba(0,0,0,0.08)', 3);
    rrect(c, xa - 1000, GUIA, xb - xa + 2000, 24, 0, mix(P.chao[0], '#ffffff', 0.2), { lw: 4 });
    vgrad(c, xa - 1000, GUIA + 24, xb - xa + 2000, 900, [[0, P.rua[0]], [1, P.rua[1]]]);
    for (let k = xa - 1000; k < xb + 1000; k += 380) rrect(c, k, 2060, 190, 14, 4, modo === 'real' ? '#e8d870' : P.luzJan, { stroke: null, alpha: 0.6 });
    if (modo !== 'real') { c.save(); c.globalAlpha = 0.22; vgrad(c, xa - 1000, GUIA + 30, xb - xa + 2000, 300, [[0, P.luzJan], [1, 'rgba(0,0,0,0)']]); c.restore(); }   // reflexo molhado
    postes(c, xa + 200, xb, modo, t);
    extra?.(c);
  });
  if (frente) camadaDesf(st, 1.35, 9 * desf, frente);
  if (modo !== 'real') st.camada(0, c => { const g = c.createLinearGradient(0, 900, 0, 1800); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, modo === 'azul' ? 'rgba(90,160,255,0.16)' : 'rgba(255,140,120,0.16)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
}

// ---------- vitrine (reflexo) ----------
export function vitrine(c, x, y, w, h, reflexo, { tom = 'rgba(20,30,50,0.55)' } = {}) {
  rrect(c, x - 14, y - 14, w + 28, h + 28, 6, '#2a2a34', { lw: 5 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = tom; c.fillRect(x, y, w, h);
  c.globalAlpha = 0.85; reflexo?.(c); c.globalAlpha = 1;
  vgrad(c, x, y, w, h, [[0, 'rgba(255,255,255,0.10)'], [1, 'rgba(255,255,255,0)']]);
  for (const k of [0, 1]) line(c, [[x + 40 + k * 70, y], [x + 140 + k * 70, y + h]], 'rgba(255,255,255,0.14)', 22);
  c.restore();
}
// ---------- vidro vertical no vazio ----------
export function vidro(c, x, y0, y1, t) {
  c.save(); rrect(c, x - 10, y0, 20, y1 - y0, 6, 'rgba(200,230,255,0.18)', { stroke: 'rgba(220,240,255,0.7)', lw: 3 });
  for (let k = 0; k < 3; k++) line(c, [[x - 6, y0 + 200 + k * 300 + Math.sin(t + k) * 40], [x + 6, y0 + 320 + k * 300 + Math.sin(t + k) * 40]], 'rgba(255,255,255,0.5)', 3);
  glow(c, x, (y0 + y1) / 2, 500, '#bfe8ff', 0.12); c.restore();
}
// ---------- espelho de pé ----------
export function espelho(c, x, y0, w, h, reflexo, t) {
  for (const s of [-1, 1]) line(c, [[x + s * (w / 2 - 20), y0 + h], [x + s * (w / 2 + 10), y0 + h + 80]], '#5a3a2a', 12);
  rrect(c, x - w / 2 - 22, y0 - 22, w + 44, h + 44, 20, '#6a4a32', { lw: 6 });
  c.save(); c.beginPath(); c.roundRect(x - w / 2, y0, w, h, 12); c.clip();
  vgrad(c, x - w / 2, y0, w, h, [[0, '#2a2e44'], [1, '#151826']]);
  reflexo?.(c);
  c.fillStyle = 'rgba(120,150,200,0.14)'; c.fillRect(x - w / 2, y0, w, h);
  for (const k of [0, 1]) line(c, [[x - w / 2 + 30 + k * 60, y0], [x - w / 2 + 160 + k * 60, y0 + h]], 'rgba(255,255,255,0.1)', 18);
  c.restore();
}
// ---------- lágrima ----------
export function lagrima(c, x, y, k, s = 1) { if (k <= 0) return; const yy = y + k * 70 * s; c.save(); c.translate(x, yy); c.scale(s, s); line(c, [[0, -k * 70], [0, 0]], 'rgba(170,220,255,0.55)', 6); shape(c, cc => { cc.moveTo(0, -16); cc.quadraticCurveTo(12, 4, 0, 12); cc.quadraticCurveTo(-12, 4, 0, -16); cc.closePath(); }, 'rgba(190,230,255,0.95)', { stroke: 'rgba(60,120,180,0.8)', lw: 2 }); circle(c, -3, 2, 3, '#ffffff', { stroke: null }); c.restore(); }
// ---------- fios de lembrança (fluxo de luz) ----------
export function fio(c, pts, t, cor = '#bfe8ff', k = 1) {
  if (k <= 0) return; c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'lighter';
  shape(c, cc => { cc.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; cc.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } cc.lineTo(...pts[pts.length - 1]); }, null, { stroke: cor, lw: 6 });
  for (let i = 0; i < 6; i++) { const u = ((t * 0.35 + i / 6) % 1), j = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), f = u * (pts.length - 1) - j; const p = [lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]; glow(c, p[0], p[1], 40, cor, 0.8); circle(c, p[0], p[1], 6, '#ffffff', { stroke: null }); }
  c.restore();
}
// ---------- glitch em tela (fatias deslocadas + faixas coloridas) ----------
export function glitch(st, t, k, seed = 1) {
  if (k <= 0.01) return; const c = st.c, cv = st.canvas, s = st.scale, r = rng(Math.floor(t * 24) + seed * 100);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < Math.floor(4 + k * 10); i++) { const y = r() * cv.height, h = (10 + r() * 90) * s, dx = (r() - 0.5) * 120 * k * s; c.drawImage(cv, 0, y, cv.width, h, dx, y, cv.width, h); }
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < Math.floor(k * 6); i++) { c.fillStyle = r() < 0.5 ? `rgba(0,220,255,${0.25 * k})` : `rgba(255,40,160,${0.25 * k})`; c.fillRect(0, r() * cv.height, cv.width, (2 + r() * 14) * s); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.12 * k; c.fillStyle = '#000'; for (let y = 0; y < cv.height; y += 6 * s) c.fillRect(0, y, cv.width, 2 * s);
  c.restore();
}
// sobreposição: desenha uma cópia translúcida e azulada do que fn desenhar (no mundo)
export function fantasma(c, k, fn) { if (k <= 0.01) return; c.save(); c.globalAlpha = k; c.filter = 'hue-rotate(160deg) saturate(1.6) brightness(1.2)'; fn(c); c.restore(); }
