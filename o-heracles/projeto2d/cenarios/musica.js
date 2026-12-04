// Cenários verticais de "Por que uma música traz uma lembrança de muitos anos atrás?"
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';
import { skyline } from './infancia.js';

export const W = 1080, H = 1920, CH = 1560;
const X0 = -1600, XW = 4400;
const CEU = { azul: ['#1a2448', '#3a4a7a', '#7a88b0'], por: ['#3a3a78', '#e0708a', '#ffc070'], dia: ['#5aa8e8', '#a8d8f4', '#f0f4e0'] };

// ---------- quarto do presente (janela grande) ----------
export function quartoM(st, t, { fase = 'azul', luz = 0.2 } = {}) {
  const P = CEU[fase];
  st.mundo(c => {
    vgrad(c, X0, -800, XW, CH + 800, [[0, mix('#26304e', '#6a5a6a', luz)], [1, mix('#323c5e', '#8a6e70', luz)]]);
    for (let x = X0; x < X0 + XW; x += 120) { c.fillStyle = 'rgba(255,255,255,0.035)'; c.fillRect(x, -800, 50, CH + 800); }
    const jx = 560, jy = 480, jw = 460, jh = 620;
    rrect(c, jx - 16, jy - 16, jw + 32, jh + 32, 10, '#d8d4e4', { lw: 6 });
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip(); vgrad(c, jx, jy, jw, jh, [[0, P[0]], [0.65, P[1]], [1, P[2]]]);
    if (fase === 'por') { glow(c, jx + jw * 0.55, jy + jh * 0.75, 380, '#ffc070', 0.9); circle(c, jx + jw * 0.55, jy + jh * 0.78, 60, '#fff0c0', { stroke: null }); }
    else { for (let i = 0; i < 12; i++) sparkle(c, jx + (i * 83) % jw, jy + (i * 47) % (jh * 0.5), 4, '#ffffff', 0.3 + 0.5 * Math.abs(Math.sin(t + i))); }
    for (let i = 0; i < 3; i++) cloud(c, jx + ((t * 8 + i * 200) % (jw + 300)) - 150, jy + 120 + i * 70, 50, fase === 'por' ? 'rgba(255,200,190,0.6)' : 'rgba(120,130,170,0.5)', { seed: i });
    skyline(c, jx - 40, jy + jh, jw + 80, t, { noite: fase === 'por' ? 0.4 : 0.9, cor: fase === 'por' ? '#4a3a5a' : '#141a34', seed: 8, escala: 0.75 });
    c.restore(); line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#d8d4e4', 10); line(c, [[jx, jy + jh / 2], [jx + jw, jy + jh / 2]], '#d8d4e4', 10);
    for (const s of [0, 1]) { const x = s ? jx + jw + 6 : jx - 96; shape(c, cc => { cc.moveTo(x, jy - 50); cc.lineTo(x + 90, jy - 50); cc.quadraticCurveTo(x + 60 + Math.sin(t * 1.2 + s) * 8, jy + 360, x + 90, jy + jh + 70); cc.lineTo(x, jy + jh + 70); cc.closePath(); }, mix('#3a4a78', '#a86a6a', luz), { lw: 5 }); }
    rrect(c, jx - 120, jy - 70, jw + 240, 18, 8, '#3a3a5a', { lw: 4 });
    if (fase === 'por') { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.18; c.fillStyle = '#ffb070'; c.beginPath(); c.moveTo(jx, jy); c.lineTo(jx + jw, jy); c.lineTo(jx + jw - 200, CH + 300); c.lineTo(jx - 700, CH + 300); c.fill(); c.restore(); }
    // prateleira com rádio antigo e pôster
    rrect(c, 60, 540, 380, 20, 4, '#6a4a3a', { lw: 4 }); rrect(c, 120, 440, 170, 100, 12, '#8a5a3a', { lw: 4 }); circle(c, 170, 490, 30, '#3a2a20', { lw: 3 }); circle(c, 240, 490, 30, '#3a2a20', { lw: 3 }); for (let k = 0; k < 4; k++) rrect(c, 310 + k * 26, 450, 20, 90, 3, ['#e2575c', '#f4c430', '#35a868', '#5ab0e8'][k], { lw: 2 });
    rrect(c, 120, 640, 260, 320, 6, '#e8d8b0', { lw: 5 }); circle(c, 250, 760, 70, '#2a2a30', { lw: 4 }); circle(c, 250, 760, 18, '#e2575c', { stroke: null }); for (let k = 0; k < 3; k++) line(c, [[150, 880 + k * 22], [350 - k * 40, 880 + k * 22]], '#8a7a60', 5);
    rrect(c, X0, CH - 40, XW, 40, 0, '#3a3a5a', { lw: 6 }); vgrad(c, X0, CH, XW, 900, [[0, mix('#3a3248', '#6a4a40', luz)], [1, '#1e1a28']]);
    ellipse(c, 540, CH + 180, 520, 80, mix('#4a4a7a', '#8a5a5a', luz), { lw: 6 });
  });
}
export function camaM(c, x = 300, y = CH) { rrect(c, x - 300, y - 340, 46, 340, 12, '#5a4a6a', { lw: 6 }); rrect(c, x - 270, y - 190, 540, 120, 16, '#e0dcea', { lw: 6 }); rrect(c, x - 270, y - 80, 540, 60, 8, '#4a3a5a', { lw: 6 }); rrect(c, x - 250, y - 250, 170, 70, 26, '#f4f2f8', { lw: 5 }); shape(c, cc => { cc.moveTo(x - 60, y - 196); cc.quadraticCurveTo(x + 80, y - 214, x + 270, y - 196); cc.lineTo(x + 270, y - 90); cc.lineTo(x - 60, y - 90); cc.closePath(); }, '#4a6ab0', { lw: 5 }); }

// ---------- corredor da escola ----------
export function corredor(st, t) {
  st.mundo(c => {
    vgrad(c, X0, -800, XW, CH + 800, [[0, '#f0dcb0'], [1, '#e8cc98']]);
    for (let k = 0; k < 9; k++) { const x = -1400 + k * 520; rrect(c, x, 300, 300, 360, 8, '#fff4d0', { lw: 6 }); line(c, [[x + 150, 300], [x + 150, 660]], '#e0c890', 6); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.18; c.fillStyle = '#ffe0a0'; c.beginPath(); c.moveTo(x, 300); c.lineTo(x + 300, 300); c.lineTo(x + 500, CH + 200); c.lineTo(x + 100, CH + 200); c.fill(); c.restore(); }
    const cores = ['#d8603a', '#3a7ac8', '#e8b030', '#4aa070']; for (let k = 0; k < 34; k++) { const x = -1500 + k * 130, cor = cores[Math.floor(k / 4) % 4]; rrect(c, x, 860, 124, 700, 6, cor, { lw: 5 }); for (let j = 0; j < 4; j++) line(c, [[x + 30, 900 + j * 14], [x + 94, 900 + j * 14]], 'rgba(0,0,0,0.3)', 4); rrect(c, x + 96, 1180, 10, 50, 4, '#c8c8d0', { lw: 2 }); }
    rrect(c, X0, 840, XW, 24, 2, '#a88a5a', { lw: 4 });
    for (let k = 0; k < 4; k++) { const x = -800 + k * 1100; rrect(c, x, 690, 260, 140, 6, '#8a6a4a', { lw: 5 }); for (let j = 0; j < 4; j++) rrect(c, x + 20 + j * 60, 710 + (j % 2) * 20, 46, 50, 3, ['#ffffff', '#f4c430', '#a8d8f4', '#f2a0b0'][j], { lw: 2 }); }
    vgrad(c, X0, CH, XW, 900, [[0, '#d8c8a8'], [1, '#b8a888']]); for (let x = X0; x < X0 + XW; x += 120) line(c, [[x, CH], [x - 80, CH + 900]], 'rgba(0,0,0,0.08)', 3);
  });
}

// ---------- fragmentos de memória (molduras com mini-cenas) ----------
export function fragmento(c, x, y, s, t, tipo, a = 1, rot = 0) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  glow(c, 0, 0, 260, '#ffd8a0', 0.4);
  rrect(c, -150, -120, 300, 240, 20, '#fff6e6', { lw: 5 }); c.save(); c.beginPath(); c.roundRect(-136, -106, 272, 212, 12); c.clip();
  if (tipo === 'quintal') { vgrad(c, -136, -106, 272, 212, [[0, '#8ad0f0'], [0.6, '#d8f0e0'], [0.61, '#7ac06a'], [1, '#5aa04a']]); circle(c, -60, -10, 50, '#4aa05a', { lw: 3 }); rrect(c, -66, 20, 12, 50, 3, '#7a5030', { lw: 2 }); const kx = 40 + Math.sin(t * 2) * 30; circle(c, kx, 10, 14, '#e2b48e', { lw: 3 }); rrect(c, kx - 12, 24, 24, 30, 6, '#e2cfa8', { lw: 2 }); }
  if (tipo === 'escola') { c.fillStyle = '#f0dcb0'; c.fillRect(-136, -106, 272, 212); for (let k = 0; k < 6; k++) rrect(c, -136 + k * 48, -30, 44, 140, 3, ['#d8603a', '#3a7ac8', '#e8b030'][k % 3], { lw: 2 }); for (let k = 0; k < 3; k++) { const px = -70 + k * 60 + Math.sin(t * 2 + k) * 6; circle(c, px, 10, 16, ['#e2b48e', '#c8906a', '#f0c8a8'][k], { lw: 3 }); rrect(c, px - 14, 26, 28, 40, 6, ['#5a8ac8', '#e2575c', '#35a868'][k], { lw: 2 }); } }
  if (tipo === 'viagem') { vgrad(c, -136, -106, 272, 212, [[0, '#f0a060'], [0.55, '#ffe0a0'], [0.56, '#3aa0c8'], [1, '#2a7aa8']]); circle(c, 40, -10, 34, '#fff2b0', { stroke: null }); rrect(c, -90 + ((t * 30) % 60), 50, 120, 36, 10, '#e2473a', { lw: 3 }); }
  if (tipo === 'amigo') { vgrad(c, -136, -106, 272, 212, [[0, '#f2c890'], [1, '#e8a870']]); for (let k = 0; k < 2; k++) { const px = -40 + k * 80, b = Math.abs(Math.sin(t * 5 + k)) * 6; circle(c, px, -10 - b, 34, ['#e2b48e', '#8a5a3c'][k], { lw: 3 }); rrect(c, px - 30, 24 - b, 60, 80, 10, ['#5a8ac8', '#e8b030'][k], { lw: 3 }); shape(c, cc => { cc.moveTo(px - 12, -2 - b); cc.quadraticCurveTo(px, 10 - b, px + 12, -2 - b); }, null, { lw: 3 }); } }
  if (tipo === 'quarto') { vgrad(c, -136, -106, 272, 212, [[0, '#e8c890'], [1, '#c89a6a']]); rrect(c, -100, 0, 200, 60, 6, '#8a5a3a', { lw: 3 }); rrect(c, 40, -60, 80, 50, 8, '#5a3a2a', { lw: 3 }); circle(c, 60, -35, 12, '#2a1a10', { stroke: null }); circle(c, 96, -35, 12, '#2a1a10', { stroke: null }); }
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.5; c.fillStyle = '#ffb060'; c.fillRect(-136, -106, 272, 212); c.restore();
  c.restore(); c.restore();
}
// nota musical
export function nota(c, x, y, s, cor = '#ffe8b0', a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); ellipse(c, 0, 0, 16, 12, cor, { lw: 3 }, -0.4); line(c, [[14, -2], [14, -60]], cor, 5); line(c, [[14, -60], [36, -50]], cor, 5); c.restore(); }
// borda desfocada e dourada (memória antiga)
export function bordaMemoria(st, a = 1) { if (a <= 0.01) return; const c = st.c, g = c.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.6); g.addColorStop(0, 'rgba(255,220,160,0)'); g.addColorStop(1, `rgba(255,214,150,${0.85 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function azulado(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.25 * a; c.fillStyle = '#7a8ac8'; c.fillRect(0, 0, W, H); c.restore(); }
