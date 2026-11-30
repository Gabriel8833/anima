// Cenários de "Por que nossa pele fica arrepiada quando ouvimos uma música emocionante?"
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle, limb } from '../motor/desenho.js';

export const W = 1080, H = 1920;

// ---------- braço em close (espaço de tela). arr(u) = arrepio 0..1 ao longo do braço (u 0..1) ----------
const BR = { x0: -120, y0: 1460, x1: 1220, y1: 640, lar: 400 };
export function bracoClose(c, t, arr, { pele = '#d9a37a', manga = '#2f9a8a', onda = -1 } = {}) {
  const { x0, y0, x1, y1, lar } = BR, ang = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  vgrad(c, 0, 0, W, H, [[0, '#2c3466'], [1, '#3a4380']]);
  glow(c, 820, 500, 700, '#ffcf80', 0.25);
  c.save(); c.translate(x0, y0); c.rotate(ang);
  rrect(c, -40, -lar / 2, L + 80, lar, lar / 2, pele, { lw: 8 });
  c.save(); c.globalAlpha = 0.12; rrect(c, 0, lar * 0.12, L, lar * 0.3, lar * 0.15, '#7a4a30', { stroke: null }); c.restore();
  rrect(c, -80, -lar / 2 - 30, 260, lar + 60, 40, manga, { lw: 8 });
  if (onda >= 0 && onda <= 1.2) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(onda * L - 160, 0, onda * L + 160, 0); g.addColorStop(0, 'rgba(160,220,255,0)'); g.addColorStop(0.5, 'rgba(160,220,255,0.45)'); g.addColorStop(1, 'rgba(160,220,255,0)'); c.fillStyle = g; c.beginPath(); c.roundRect(-40, -lar / 2, L + 80, lar, lar / 2); c.fill(); c.restore(); }
  const r = rng(7);
  for (let i = 0; i < 150; i++) {
    const u = 0.17 + r() * 0.8, v = (r() - 0.5) * 0.82, px = u * L, py = v * lar, a = clamp(arr(u));
    if (a > 0.05) { circle(c, px, py + 3, 5 + 6 * a, mix(pele, '#ffffff', 0.12), { stroke: mix(pele, '#7a4a30', 0.5), lw: 2 }); }
    const deitado = -0.25 + (r() - 0.5) * 0.2, em_pe = -Math.PI / 2 + (r() - 0.5) * 0.5 + 0.2, an = lerp(deitado, em_pe, a), len = 30 + r() * 16 + a * 10;
    const tr = a > 0.5 ? Math.sin(t * 30 + i) * 1.5 : 0;
    line(c, [[px, py], [px + Math.cos(an) * len + tr, py + Math.sin(an) * len]], '#3a2a20', 3);
  }
  c.restore();
}
export const bracoU = (x) => clamp((x - BR.x0) / (BR.x1 - BR.x0));

// ---------- corte da pele: folículos, pelos e músculos eretores ----------
// contr(i) = contração 0..1 do músculo i; estilo: 'normal' cores reais-cartoon
export function corte(c, t, contr, { x = 0, w = W, sup = 760, rotulos = false } = {}) {
  c.save(); c.beginPath(); c.rect(x, 0, w, H); c.clip();
  vgrad(c, x, 0, w, sup, [[0, '#9fd4f4'], [1, '#d8f0fc']]);
  // camadas
  const n = 4, passo = w / n;
  // superfície com caroços (goosebumps)
  shape(c, cc => { cc.moveTo(x - 10, H + 10); cc.lineTo(x - 10, sup); for (let k = 0; k < n; k++) { const cx = x + passo * (k + 0.5) + 40, a = clamp(contr(k)); cc.lineTo(cx - 90, sup); cc.quadraticCurveTo(cx, sup - 60 * a, cx + 90, sup); } cc.lineTo(x + w + 10, sup); cc.lineTo(x + w + 10, H + 10); cc.closePath(); }, '#f2c8a4', { lw: 6 });
  vgrad(c, x, sup + 70, w, H - sup, [[0, '#f0a8a0'], [0.5, '#e88a88'], [1, '#d87070']]);
  line(c, [[x, sup + 70], [x + w, sup + 70]], '#c86a6a', 4);
  for (let k = 0; k < 6; k++) { const r = rng(k + 3); shape(c, cc => { cc.moveTo(x + r() * w, sup + 200 + r() * 700); for (let j = 0; j < 5; j++) cc.lineTo(x + r() * w, sup + 200 + r() * 800); }, null, { stroke: 'rgba(170,50,60,0.35)', lw: 6 }); }
  for (let k = 0; k < 5; k++) { const r = rng(k + 30); circle(c, x + r() * w, sup + 300 + r() * 600, 30 + r() * 30, 'rgba(255,240,180,0.55)', { lw: 3 }); }
  for (let k = 0; k < n; k++) {
    const a = clamp(contr(k)), cx = x + passo * (k + 0.5) + 40, base = [cx - 120, sup + 520], ang = lerp(-0.62, -1.45, a); // ângulo do pelo
    // folículo (inclinado)
    c.save(); c.translate(base[0], base[1]); c.rotate(ang + Math.PI / 2);
    rrect(c, -34, -470, 68, 480, 30, '#f6d0b0', { lw: 5 }); ellipse(c, 0, 0, 46, 40, '#e8a070', { lw: 5 });
    line(c, [[0, 0], [0, -700]], '#3a2a20', 10);
    c.restore();
    // músculo eretor: do folículo até perto da superfície
    const ax = base[0] + Math.cos(ang) * 200, ay = base[1] + Math.sin(ang) * 200, bx = cx + 150, by = sup + 110 + 20 * a;
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + 30 - a * 40, gross = 26 + a * 18;
    limb(c, [[ax, ay], [mx, my], [bx, by]], gross, mix('#d84a50', '#ff3040', a), { lw: 5 });
    for (let j = 1; j < 4; j++) { const u = j / 4; line(c, [[lerp(ax, bx, u) - 6, lerp(ay, by, u) - 10], [lerp(ax, bx, u) + 6, lerp(ay, by, u) + 10]], 'rgba(255,220,220,0.6)', 3); }
    if (a > 0.3) glow(c, mx, my, 90, '#ff6060', 0.35 * a);
  }
  c.restore();
}

// ---------- floresta fria (ancestral) ----------
export function florestaFria(st, t, { lobo = 0 } = {}) {
  st.camada(0.1, c => { vgrad(c, -1200, -800, 3600, 2600, [[0, '#4a5a7a'], [0.6, '#8a9ab0'], [1, '#c8d0dc']]); circle(c, 760, 380, 60, '#e8ecf4', { stroke: null }); glow(c, 760, 380, 260, '#dfe8ff', 0.4); });
  st.camada(0.3, c => { for (let k = 0; k < 14; k++) pinheiro(c, -900 + k * 260, 1380, 0.9, '#5a6a7a', '#e8eef6'); });
  st.camada(0.6, c => { for (let k = 0; k < 9; k++) pinheiro(c, -800 + k * 380, 1560, 1.4, '#3a5048', '#f2f6fa'); if (lobo > 0) { for (const [x, y] of [[180, 1380], [900, 1420]]) { c.save(); c.globalAlpha = lobo; for (const s of [-1, 1]) { circle(c, x + s * 22, y, 10, '#ffe040', { stroke: null }); glow(c, x + s * 22, y, 40, '#ffe040', 0.6); } c.restore(); } } });
  st.mundo(c => { vgrad(c, -1200, 1640, 3600, 900, [[0, '#eef2f8'], [1, '#c8d4e4']]); for (let k = 0; k < 6; k++) ellipse(c, -400 + k * 380, 1700 + (k % 2) * 60, 160, 26, '#dce4f0', { stroke: null }); });
}
export function pinheiro(c, x, y, s, cor, neve) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -16, -40, 32, 60, 4, '#5a4030', { lw: 4 }); for (let k = 0; k < 4; k++) { const w = 150 - k * 30, yy = -40 - k * 90; poly(c, [[-w, yy], [0, yy - 150], [w, yy]], cor, { lw: 4 }); poly(c, [[-w * 0.5, yy - 75], [0, yy - 150], [w * 0.5, yy - 75]], neve, { stroke: null }); } c.restore(); }
export function neve(c, t, a = 1) { const r = rng(4); c.save(); c.globalAlpha = a; for (let i = 0; i < 90; i++) { const x0 = r() * (W + 200) - 100, sp = 60 + r() * 80, y = ((r() * H + t * sp) % H), x = x0 + Math.sin(t * 1.2 + i) * 30; circle(c, x, y, 3 + r() * 5, '#ffffff', { stroke: null }); } c.restore(); }

// ---------- texto impactante FRISSON ----------
export function palavraImpacto(c, txt, x, y, k, t) {
  if (k <= 0.01) return; const s = k < 1 ? 0.4 + 0.8 * k - 0.2 * Math.sin(k * Math.PI) * -1 : 1 + Math.sin(t * 4) * 0.02;
  c.save(); c.translate(x, y); c.rotate(-0.06); c.scale(s, s);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.5; c.save(); c.globalAlpha = 0.25 * Math.min(1, k); c.fillStyle = '#ffe060'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 520, Math.sin(a) * 520); c.lineTo(Math.cos(a + 0.18) * 520, Math.sin(a + 0.18) * 520); c.fill(); c.restore(); }
  c.font = '900 170px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = 34; c.strokeStyle = '#2b1f2a'; c.strokeText(txt, 0, 0); c.fillStyle = '#ffd040'; c.fillText(txt, 0, 0);
  c.save(); c.beginPath(); c.rect(-500, -90, 1000, 70); c.clip(); c.fillStyle = '#fff6b0'; c.fillText(txt, 0, 0); c.restore();
  c.restore();
}
