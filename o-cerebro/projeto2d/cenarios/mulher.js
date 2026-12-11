// O PESO DE SER MULHER — escritório ao entardecer, cozinha com louça e roupa para lavar, hall de entrada (porta trancando), objetos.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { skyline } from './infancia.js';
import { fotoMini } from './domingo.js';

export const W = 1080, H = 1920, CHAO = 1700;
export const MU = { mesa: CHAO - 150, seat: CHAO - 128, balcao: CHAO - 290, porta: 540 };
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
const scr = (st, fn) => st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; fn(c); c.restore(); });

// ---------- objetos ----------
export function celularMesa(c, x, y, aceso = 0, t = 0) { rrect(c, x - 36, y - 12, 72, 14, 4, '#16161c', { lw: 3 }); if (aceso > 0) { c.save(); c.globalAlpha = aceso; ellipse(c, x, y - 14, 30, 6, '#8ab8ff', { stroke: null }); c.restore(); } }
export function caderno(c, x, y, s = 1, aberto = 1) { c.save(); c.translate(x, y); c.scale(s, s);
  if (aberto > 0.5) { for (const sd of [-1, 1]) { rrect(c, sd > 0 ? 0 : -150, -100, 150, 200, 4, '#fbf8f0', { lw: 4 }); for (let k = 0; k < 6; k++) { const yy = -70 + k * 28; if (sd < 0) { rrect(c, -136, yy - 9, 16, 16, 3, null, { stroke: '#5a6aa8', lw: 3 }); if (k < 2) line(c, [[-133, yy], [-128, yy + 5], [-120, yy - 6]], '#35a868', 3); line(c, [[-110, yy], [-20 - (k % 3) * 20, yy]], 'rgba(60,60,100,0.4)', 3); } else line(c, [[14, yy], [130 - (k % 2) * 30, yy]], 'rgba(60,60,100,0.3)', 3); }
    poly(c, [[40, 60], [90, 40], [70, 72]], '#e2473a', { lw: 2 }); line(c, [[20, 80], [120, 30]], 'rgba(226,71,58,0.4)', 2); } line(c, [[0, -100], [0, 100]], 'rgba(0,0,0,0.25)', 4); }
  else { rrect(c, -150, -100, 300, 200, 8, '#c86a5a', { lw: 4 }); rrect(c, -150, -100, 26, 200, 6, '#a8544a', { stroke: null }); circle(c, 40, 0, 26, '#f4c430', { lw: 3 }); }
  c.restore(); }
// a foto dos sonhos: ela num lugar distante (balões coloridos sobre as montanhas ao amanhecer)
export function fotoSonho(c, x, y, w, h, t, desenhaEla) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, [[0, '#f8b88a'], [0.6, '#ffe0b8'], [1, '#e8c8a0']]);
  poly(c, [[x, y + h * 0.7], [x + w * 0.3, y + h * 0.42], [x + w * 0.55, y + h * 0.64], [x + w * 0.8, y + h * 0.38], [x + w, y + h * 0.6], [x + w, y + h], [x, y + h]], '#b88a8a', { stroke: null });
  for (const [bx, by, r, cor] of [[0.2, 0.18, 0.08, '#e2473a'], [0.7, 0.12, 0.06, '#f4c430'], [0.85, 0.3, 0.05, '#3a8ad8'], [0.45, 0.26, 0.04, '#35a868']]) { const X = x + w * bx, Y = y + h * by + Math.sin(t + bx * 9) * 3, R = w * r; shape(c, cc => { cc.moveTo(X - R, Y); cc.arc(X, Y, R, Math.PI, 0); cc.quadraticCurveTo(X + R, Y + R * 0.9, X + R * 0.25, Y + R * 1.3); cc.lineTo(X - R * 0.25, Y + R * 1.3); cc.quadraticCurveTo(X - R, Y + R * 0.9, X - R, Y); cc.closePath(); }, cor, { lw: 2 }); rrect(c, X - R * 0.2, Y + R * 1.45, R * 0.4, R * 0.3, 2, '#8a5a34', { stroke: null }); }
  rrect(c, x, y + h * 0.82, w, h * 0.2, 0, '#c8a878', { stroke: null });
  desenhaEla?.(c);
  c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.45; c.fillStyle = '#ffb060'; c.fillRect(x, y, w, h); c.restore();
  rrect(c, x, y, w, h, 4, null, { stroke: '#fbf8f0', lw: Math.max(10, w * 0.04) }); }
export function cestoRoupa(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (const [cx, cy, cor] of [[-60, -130, '#e2473a'], [10, -150, '#3a8ad8'], [60, -125, '#fbf8f0'], [-20, -120, '#f4c430']]) ellipse(c, cx, cy, 60, 32, cor, { lw: 4 }, (cx % 3) * 0.2); shape(c, cc => { cc.moveTo(-120, -120); cc.lineTo(120, -120); cc.lineTo(100, 0); cc.lineTo(-100, 0); cc.closePath(); }, '#d8c8a0', { lw: 5 }); for (let k = 0; k < 6; k++) line(c, [[-100 + k * 40, -110], [-90 + k * 36, -6]], 'rgba(120,90,50,0.3)', 4); c.restore(); }
export function pilhaLouca(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let k = 0; k < 5; k++) ellipse(c, (k % 2) * 10 - 5, -k * 16, 80 - k * 3, 16, '#fbf8f0', { lw: 4 }); rrect(c, 60, -120, 50, 90, 8, 'rgba(220,235,250,0.85)', { lw: 4 }); line(c, [[-60, -100], [-10, -160]], '#c8c8d0', 7); ellipse(c, -66, -94, 14, 9, '#c8c8d0', { lw: 3 }); rrect(c, -120, -60, 60, 50, 8, '#e2473a', { lw: 4 }); c.restore(); }
export function vaporSobe(c, x, y, t, k = 1) { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = 0.45 * k * (1 - u); circle(c, x + Math.sin(t * 2 + i) * 16 + (i - 1) * 30, y - u * 150, 14 + u * 18, '#ffffff', { stroke: null }); c.restore(); } }
export const celularOrelha = (c, side) => { c.save(); c.translate(side * 4, -30); c.rotate(-0.25 * side); rrect(c, -18, -46, 36, 80, 8, '#16161c', { lw: 3 }); c.restore(); };
export const celularMao = (luzk = 1) => (c, side) => { c.save(); c.translate(side * 6, -40); rrect(c, -30, -54, 60, 108, 10, '#16161c', { lw: 4 }); rrect(c, -24, -46, 48, 90, 4, mix('#2a2e44', '#8ab0e8', luzk), { stroke: null }); c.restore(); };
export const bolsaOmbro = (c, side) => { c.save(); c.translate(side * 10, 10); line(c, [[0, -40], [side * 10, -150]], '#5a3a2a', 6); rrect(c, -50, -10, 100, 80, 16, '#8a5a3e', { lw: 4 }); rrect(c, -40, 10, 80, 10, 4, '#6a4430', { stroke: null }); c.restore(); };
export function vestido(c, x, y, s = 1, cor = '#c84a5a') { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, -150], [0, -180]], '#8a8e9a', 5); shape(c, cc => cc.arc(0, -190, 14, 0.3, Math.PI * 1.6), null, { stroke: '#8a8e9a', lw: 5 }); shape(c, cc => { cc.moveTo(-50, -150); cc.lineTo(50, -150); cc.lineTo(44, -60); cc.lineTo(100, 120); cc.quadraticCurveTo(0, 140, -100, 120); cc.lineTo(-44, -60); cc.closePath(); }, cor, { lw: 4 }); line(c, [[-44, -60], [44, -60]], 'rgba(0,0,0,0.2)', 4); c.restore(); }
export function jaqueta(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, -150], [0, -180]], '#8a8e9a', 5); shape(c, cc => { cc.moveTo(-70, -150); cc.lineTo(70, -150); cc.lineTo(110, 60); cc.lineTo(60, 60); cc.lineTo(50, 120); cc.lineTo(-50, 120); cc.lineTo(-60, 60); cc.lineTo(-110, 60); cc.closePath(); }, '#3a4a6a', { lw: 4 }); line(c, [[0, -150], [0, 120]], 'rgba(0,0,0,0.3)', 4); c.restore(); }
export function sapatoSalto(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, cc => { cc.moveTo(-50, 0); cc.quadraticCurveTo(-46, -30, -10, -26); cc.lineTo(40, -6); cc.lineTo(46, 0); cc.closePath(); }, '#2a2a34', { lw: 3 }); line(c, [[-44, 0], [-44, 24]], '#2a2a34', 6); c.restore(); }

// ---------- escritório ao entardecer: janelões com a cidade, luz fria do monitor ----------
export function escritorio(st, t, { desf = 1, k = 0.5, extra = null, mesa = null, frente = null } = {}) {
  camadaDesf(st, 0.9, 2.4 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#8a92a8'], [1, '#9aa2b4']]);
    for (let q = -2; q < 4; q++) { const x = -300 + q * 620; c.save(); c.beginPath(); c.rect(x, 260, 580, 900); c.clip(); vgrad(c, x, 260, 580, 900, [[0, mix('#7a9ad8', '#2a2a6a', k)], [0.7, mix('#f0b8a0', '#c86a7a', k)], [1, mix('#ffd8b0', '#f0a070', k)]]); skyline(c, x - 100, 1160, 800, t, { noite: k, cor: mix('#5a6080', '#1e2040', k), seed: 4 + q, escala: 0.9 }); c.restore(); rrect(c, x, 260, 580, 900, 2, null, { stroke: '#5a6070', lw: 12 }); }
    rrect(c, -1400, 1160, 4000, 30, 0, '#5a6070', { stroke: null });
    for (const x of [-900, 1900]) { rrect(c, x - 60, CHAO - 180, 120, 180, 14, '#e8e4dc', { lw: 4 }); for (let i = 0; i < 6; i++) ellipse(c, x + Math.cos(i) * 50, CHAO - 260 + Math.sin(i * 2) * 30, 34, 60, '#4a8a5a', { lw: 3 }, i); }
    // colegas ao fundo (divisórias e monitores)
    for (const x of [-700, 1700]) { rrect(c, x - 220, CHAO - 420, 440, 300, 6, '#6a7488', { lw: 4 }); rrect(c, x - 90, CHAO - 540, 180, 120, 6, '#2a2e3a', { lw: 4 }); glow(c, x, CHAO - 480, 120, '#a8c8ff', 0.6); }
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#5a6070'], [1, '#3a4050']]); extra?.(c);
    const y = MU.mesa; rrect(c, -100, y, 1280, 36, 8, '#e8e4dc', { lw: 5 }); rrect(c, -60, y + 36, 1200, CHAO - y - 30, 6, '#c8c4bc', { lw: 4 });
    // monitor (de lado, voltado para ela) e teclado
    shape(c, cc => { cc.moveTo(780, y - 360); cc.lineTo(900, y - 400); cc.lineTo(900, y - 110); cc.lineTo(780, y - 130); cc.closePath(); }, '#2a2e3a', { lw: 5 }); shape(c, cc => { cc.moveTo(790, y - 350); cc.lineTo(890, y - 386); cc.lineTo(890, y - 124); cc.lineTo(790, y - 140); cc.closePath(); }, '#a8c8f0', { stroke: null }); rrect(c, 830, y - 120, 20, 120, 4, '#2a2e3a', { lw: 3 });
    rrect(c, 560, y - 22, 200, 24, 6, '#3a3e4a', { lw: 3 }); xicaraM(c, 200, y + 10);
    mesa?.(c); });
  tinta(st, mix('#b8c0e0', '#7a7ab8', k), 0.25);
  scr(st, c => { glow(c, 840, MU.mesa - 250, 420, '#a8c8ff', 0.45); glow(c, 540, 700, 900, '#ffc8a0', 0.25 * (1 - k)); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}
function xicaraM(c, x, y) { rrect(c, x - 26, y - 52, 52, 50, 10, '#e8e4dc', { lw: 4 }); shape(c, cc => cc.arc(x + 30, y - 30, 13, -1.3, 1.3), null, { lw: 5 }); ellipse(c, x, y - 50, 20, 5, '#4a2e1e', { stroke: null }); }

// ---------- cozinha de casa à noite: balcão com pia cheia de louça, fogão com panela, cesto de roupa ----------
export function cozinhaCasa(st, t, { desf = 1, extra = null, frente = null, fogo = 1, relogio = null, dia = 0 } = {}) {
  const y = MU.balcao;
  camadaDesf(st, 0.92, 2 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#d8c8b0'], [1, '#e0d0b8']]);
    for (let x = -1400; x < 2600; x += 70) for (let yy = y - 330; yy < y; yy += 70) rrect(c, x + 3, yy + 3, 64, 64, 4, '#eae6dc', { stroke: null });
    for (let k = 0; k < 6; k++) { const x = -500 + k * 360; rrect(c, x, 300, 340, 360, 8, '#8aa8a0', { lw: 5 }); circle(c, x + 300, 480, 8, '#e8e4dc', { stroke: null }); }
    rrect(c, 340, 760, 400, 320, 4, '#f4eee2', { lw: 5 }); c.save(); c.beginPath(); c.rect(354, 774, 372, 292); c.clip(); vgrad(c, 354, 774, 372, 292, [[0, mix('#1a1e40', '#8ac0ea', dia)], [1, mix('#3a3a6a', '#f4e0b8', dia)]]); skyline(c, 300, 1066, 500, t, { noite: 1 - dia, cor: mix('#14182e', '#8a9ab8', dia), seed: 9, escala: 0.6 }); c.restore(); line(c, [[540, 774], [540, 1066]], '#f4eee2', 8);
    if (relogio) relogio(c);
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4000, 600, [[0, '#9a8a7a'], [1, '#7a6a5a']]); for (let x = -1400; x < 2600; x += 160) line(c, [[x, CHAO], [x + (x - 540) * 0.5, CHAO + 600]], 'rgba(0,0,0,0.1)', 3);
    rrect(c, -1400, y, 4000, 36, 6, '#e8e4dc', { lw: 5 }); rrect(c, -1400, y + 36, 4000, CHAO - y - 36, 4, '#6a8a84', { lw: 5 }); for (let x = -1300; x < 2600; x += 300) { line(c, [[x, y + 36], [x, CHAO]], 'rgba(0,0,0,0.2)', 4); rrect(c, x + 120, y + 90, 60, 12, 6, '#d8d4cc', { stroke: null }); }
    // pia (esquerda) com louça; fogão (direita) com panela
    ellipse(c, 300, y + 6, 150, 20, '#b8c0c8', { lw: 4 }); rrect(c, 290, y - 120, 20, 120, 6, '#c8ccd4', { lw: 3 }); rrect(c, 290, y - 128, 90, 18, 6, '#c8ccd4', { lw: 3 }); pilhaLouca(c, 230, y + 4, 1);
    rrect(c, 740, y - 10, 340, 16, 4, '#2a2a30', { stroke: null }); for (const bx of [820, 1000]) ellipse(c, bx, y - 4, 50, 10, '#3a3a44', { stroke: null });
    rrect(c, 760, y - 110, 130, 100, 14, '#c8c8d0', { lw: 4 }); line(c, [[890, y - 90], [960, y - 100]], '#2a2a30', 10); vaporSobe(c, 825, y - 120, t, fogo); if (fogo) glow(c, 820, y, 80, '#ff8040', 0.4);
    cestoRoupa(c, 1350, CHAO + 30, 1.1);
    extra?.(c);
  });
  tinta(st, '#8a90c0', 0.25);
  scr(st, c => { glow(c, 540, 200, 900, '#ffe0b0', 0.3); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- o hall de entrada por dentro: a porta trancando, a luz baixa ----------
export function hallDentro(st, t, { tranca = 0, extra = null, frente = null } = {}) {
  const px = MU.porta, pw = 280, ph = 560;
  camadaDesf(st, 0.94, 1.2, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#6a5a6a'], [1, '#7a6a72']]);
    rrect(c, px - pw / 2 - 30, CHAO - ph - 30, pw + 60, ph + 30, 4, '#e8e0d0', { lw: 5 }); rrect(c, px - pw / 2, CHAO - ph, pw, ph, 3, '#7a5a44', { lw: 5 }); for (const yy of [CHAO - ph + 40, CHAO - ph + 300]) rrect(c, px - pw / 2 + 30, yy, pw - 60, 200, 3, '#8a6a52', { lw: 3 });
    circle(c, px + pw / 2 - 40, CHAO - ph / 2, 12, '#c8a860', { lw: 3 }); rrect(c, px + pw / 2 - 52, CHAO - ph / 2 - 70, 24, 40, 4, '#c8a860', { lw: 3 });
    c.save(); c.translate(px + pw / 2 - 40, CHAO - ph / 2 - 50); c.rotate(lerp(0, Math.PI / 2, tranca)); line(c, [[0, 0], [0, -30]], '#a88840', 6); circle(c, 0, -34, 9, '#a88840', { stroke: null }); c.restore();   // chave girando
    for (let k = 0; k < 3; k++) { line(c, [[px - 480 + k * 70, 820], [px - 480 + k * 70, 860]], '#4a3a3a', 6); } shape(c, cc => { cc.moveTo(-60, 860); cc.quadraticCurveTo(-30, 1060, -80, 1160); cc.lineTo(20, 1160); cc.quadraticCurveTo(10, 1020, 0, 860); cc.closePath(); }, '#8a5a6a', { lw: 4 });
    rrect(c, px + 300, CHAO - 260, 220, 30, 6, '#5a4030', { lw: 4 }); rrect(c, px + 320, CHAO - 230, 20, 230, 4, '#5a4030', { lw: 3 }); rrect(c, px + 480, CHAO - 230, 20, 230, 4, '#5a4030', { lw: 3 }); shape(c, cc => { cc.moveTo(px + 380, CHAO - 260); cc.lineTo(px + 440, CHAO - 260); cc.lineTo(px + 460, CHAO - 380); cc.lineTo(px + 360, CHAO - 380); cc.closePath(); }, '#f4dca8', { lw: 4 });
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#5a4a4a'], [1, '#3a2e30']]); rrect(c, px - 180, CHAO + 10, 360, 50, 8, '#8a4a4a', { lw: 4 }); extra?.(c); });
  tinta(st, '#7a6aa0', 0.32);
  scr(st, c => glow(c, px + 410, CHAO - 340, 420, '#ffc880', 0.6));
  if (frente) camadaDesf(st, 1.3, 8, frente);
}
