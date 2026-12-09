// ENTROSA NÃO — funeral imaginário, palco da humilhação, a raiva interior, objetos (caixão, mala, celular, abajur).
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, speedLines } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// tira a cor da tela (0..1)
export function desatura(st, k) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = clamp(k); c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); }

// ---------- objetos ----------
// mala de viagem (na mão)
export const malaMao = (c, side) => { c.save(); c.translate(side * 4, 20); shape(c, cc => { cc.moveTo(-14, -18); cc.lineTo(-14, -30); cc.quadraticCurveTo(0, -40, 14, -30); cc.lineTo(14, -18); }, null, { stroke: '#3a2a20', lw: 6 }); rrect(c, -46, -20, 92, 70, 10, '#b8643a', { lw: 5 }); line(c, [[-46, 6], [46, 6]], '#8a4a2a', 5); for (const s of [-1, 1]) rrect(c, s * 26 - 5, -20, 10, 70, 3, '#e8c060', { stroke: null }); c.restore(); };
// trouxinha / lenço (despedida)
export const lencoMao = (c, side, t) => { c.save(); c.rotate(Math.sin((t || 0) * 9) * 0.4); shape(c, cc => { cc.moveTo(0, -6); cc.quadraticCurveTo(30 * side, -40, 50 * side, -20); cc.quadraticCurveTo(40 * side, 0, 0, 6); cc.closePath(); }, '#f6f2ea', { lw: 4 }); c.restore(); };
// celular na mão com a tela clara (sem texto)
export const celularE = (luzk = 1) => (c, side) => { c.save(); c.translate(side * 6, -44); rrect(c, -32, -58, 64, 116, 10, '#16161c', { lw: 4 }); rrect(c, -26, -50, 52, 98, 4, mix('#2a2e44', '#a8c8f0', luzk), { stroke: null }); c.restore(); };
// copo na mão
export const copoMao = (c, side) => { c.save(); c.translate(side * 4, -20); poly(c, [[-20, -40], [20, -40], [16, 20], [-16, 20]], 'rgba(220,240,255,0.7)', { lw: 4 }); rrect(c, -17, -10, 34, 28, 3, '#e8a040', { stroke: null, alpha: 0.8 }); c.restore(); };
// a tela do celular em close: blocos borrados subindo (sem letras)
export function telaCelular(c, x, y, w, h, scroll) {
  rrect(c, x - 18, y - 18, w + 36, h + 36, 46, '#16161c', { lw: 6 }); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, [[0, '#f2f4f8'], [1, '#e4e8f0']]);
  const r = rng(7), hs = []; for (let i = 0; i < 40; i++) hs.push(120 + Math.floor(r() * 3) * 70);
  let yy = y + 30 - (scroll % 4000);
  for (let i = 0; yy < y + h + 400; i++) { const hh = hs[i % 40]; if (yy + hh > y - 50) { rrect(c, x + 24, yy, w - 48, hh - 20, 16, '#ffffff', { stroke: 'rgba(0,0,0,0.08)', lw: 2 }); circle(c, x + 64, yy + 40, 22, ['#8ab0e8', '#e8a0b0', '#a8d8a0', '#f0c870'][i % 4], { stroke: null }); for (let k = 0; k < 2 + (i % 2); k++) rrect(c, x + 100, yy + 26 + k * 24, (w - 170) * (0.5 + 0.4 * ((i + k) % 3) / 2), 12, 6, '#c8ccd8', { stroke: null }); }
    yy += hh; }
  // borrão de movimento
  c.restore(); rrect(c, x + w / 2 - 40, y - 8, 80, 10, 5, '#2a2a30', { stroke: null });
}
// moldura com a foto dele sorrindo (desenha(cc) desenha o personagem dentro)
export function fotoMoldura(c, x, y, w, h, desenha, { faixa = true } = {}) {
  rrect(c, x - 20, y - 20, w + 40, h + 40, 6, '#2a2026', { lw: 5 }); rrect(c, x - 8, y - 8, w + 16, h + 16, 2, '#c8a060', { stroke: null });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); vgrad(c, x, y, w, h, [[0, '#a8c8e8'], [1, '#e8d8b8']]); desenha(c); c.restore();
  if (faixa) { shape(c, cc => { cc.moveTo(x + w - 70, y - 20); cc.lineTo(x + w + 20, y - 20); cc.lineTo(x + w + 20, y + 70); cc.closePath(); }, '#141216', { lw: 3 }); }
}
// caixão aberto visto de frente-lado (o personagem deitado é desenhado entre fundo e tampa)
export function caixaoFundo(c, x, y, w) { shape(c, cc => { cc.moveTo(x, y); cc.lineTo(x + w * 0.22, y - 60); cc.lineTo(x + w, y - 60); cc.lineTo(x + w, y + 10); cc.lineTo(x + w * 0.22, y + 40); cc.closePath(); }, '#6a3a24', { lw: 5 }); shape(c, cc => { cc.moveTo(x + 20, y - 4); cc.lineTo(x + w * 0.24, y - 46); cc.lineTo(x + w - 14, y - 46); cc.lineTo(x + w - 14, y); cc.closePath(); }, '#f4ece8', { lw: 3 }); }
export function caixaoFrente(c, x, y, w) { shape(c, cc => { cc.moveTo(x, y); cc.lineTo(x + w * 0.22, y + 40); cc.lineTo(x + w, y + 10); cc.lineTo(x + w, y + 120); cc.lineTo(x + w * 0.22, y + 160); cc.lineTo(x, y + 110); cc.closePath(); }, '#7a4428', { lw: 5 }); line(c, [[x + w * 0.22, y + 40], [x + w * 0.22, y + 160]], 'rgba(0,0,0,0.25)', 4); for (const k of [0.4, 0.7, 0.92]) rrect(c, x + w * k - 20, y + 60 - k * 20, 40, 14, 6, '#d8b060', { lw: 3 });
  rrect(c, x + 30, y + 160, w - 60, 20, 4, '#3a2a24', { lw: 4 }); for (const k of [0.1, 0.9]) rrect(c, x + w * k - 10, y + 176, 20, 120, 3, '#3a2a24', { lw: 3 }); }
export function vela(c, x, y, t, s = 1) { rrect(c, x - 12 * s, y - 80 * s, 24 * s, 80 * s, 4, '#f4ecd8', { lw: 3 }); const f = 1 + 0.15 * Math.sin(t * 17 + x); shape(c, cc => { cc.moveTo(x, y - 80 * s - 40 * s * f); cc.quadraticCurveTo(x + 14 * s, y - 86 * s, x, y - 80 * s); cc.quadraticCurveTo(x - 14 * s, y - 86 * s, x, y - 80 * s - 40 * s * f); }, '#ffc850', { stroke: null }); glow(c, x, y - 100 * s, 90 * s, '#ffb040', 0.5); }
export function coroaFlores(c, x, y, r) { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; circle(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.2, i % 3 ? '#4a7a4a' : ['#e86a7a', '#f4f0e8', '#e8c060'][i % 3 === 0 ? (i / 3) % 3 : 0], { lw: 3 }); } }
// abajur na cabeça (vira móvel)
export function abajurCabeca(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-90, 0], [90, 0], [60, -130], [-60, -130]], '#e8d8b0', { lw: 5 }); line(c, [[-80, -20], [80, -20]], 'rgba(160,120,80,0.4)', 5); glow(c, 0, 20, 160, '#ffd890', 0.35); c.restore(); }
// pedaço de alma (fantasminha arrancado do peito)
export function pedacoAlma(c, x, y, s, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y + Math.sin(t * 4) * 10); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-40, 30); cc.quadraticCurveTo(-46, -50, 0, -54); cc.quadraticCurveTo(46, -50, 40, 30); for (let k = 0; k < 4; k++) cc.quadraticCurveTo(30 - k * 20, 50 + (k % 2) * 10, 20 - k * 20, 30); cc.closePath(); }, 'rgba(230,245,255,0.85)', { stroke: 'rgba(120,170,220,0.9)', lw: 4 });
  for (const sx of [-1, 1]) ellipse(c, sx * 14, -14, 6, 9, '#2a3a5a', { stroke: null }); shape(c, cc => { cc.moveTo(-10, 12); cc.quadraticCurveTo(0, 4, 10, 12); }, null, { stroke: '#2a3a5a', lw: 3 }); glow(c, 0, 0, 90, '#c8e8ff', 0.4); c.restore(); }
// rachaduras de vidro (congelou a imagem)
export function racha(c, cx, cy, k, seed = 3) { if (k <= 0.01) return; const r = rng(seed); c.save(); c.globalAlpha = clamp(k); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + r() * 0.4; let x = cx, y = cy; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { const d = (90 + r() * 140) * k; x += Math.cos(a + (r() - 0.5) * 0.6) * d; y += Math.sin(a + (r() - 0.5) * 0.6) * d; c.lineTo(x, y); } c.stroke(); }
  for (let j = 1; j < 4; j++) { c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 11; i++) { const a = i / 11 * TAU, rr = j * 120 * k * (0.85 + r() * 0.3); i ? c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : c.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.stroke(); }
  c.restore(); }

// ---------- funeral imaginário: cemitério cinza, chuva, vento ----------
export const FU = { cx: 360, cy: CHAO - 120, cw: 520 };
export function funeral(st, t, { extra = null, atras = null, frente = null, desf = 1 } = {}) {
  camadaDesf(st, 0.5, 4 * desf, c => {
    vgrad(c, -1000, -400, 3000, 2200, [[0, '#4a5060'], [0.6, '#6a7080'], [1, '#7a8088']]);
    for (let i = 0; i < 6; i++) { const x = -600 + ((i * 520 + t * 30) % 2600); cloud(c, x, 160 + (i % 3) * 90, 1.6, '#3a404c', 0.8); }
  });
  camadaDesf(st, 0.8, 2.2 * desf, c => {
    shape(c, cc => { cc.moveTo(-1200, CHAO - 260); cc.quadraticCurveTo(0, CHAO - 380, 1200, CHAO - 280); cc.quadraticCurveTo(2000, CHAO - 220, 2400, CHAO - 260); cc.lineTo(2400, CHAO + 400); cc.lineTo(-1200, CHAO + 400); cc.closePath(); }, '#4a5a4a', { stroke: null });
    for (let i = 0; i < 9; i++) { const x = -700 + i * 330, y = CHAO - 300 + (i % 2) * 30; shape(c, cc => { cc.moveTo(x - 50, y + 40); cc.lineTo(x - 50, y - 70); cc.quadraticCurveTo(x, y - 120, x + 50, y - 70); cc.lineTo(x + 50, y + 40); cc.closePath(); }, '#8a8e94', { lw: 4 }); }
    // árvore seca balançando
    c.save(); c.translate(1420, CHAO - 260); c.rotate(Math.sin(t * 1.3) * 0.03); line(c, [[0, 0], [0, -560]], '#2a2420', 30); for (const [a, l] of [[-0.6, 260], [0.5, 300], [-0.2, 200], [0.9, 180]]) { c.save(); c.translate(0, -300 - l * 0.4); c.rotate(a); line(c, [[0, 0], [0, -l]], '#2a2420', 14); c.restore(); } c.restore();
  });
  st.mundo(c => {
    vgrad(c, -1000, CHAO - 120, 3000, 900, [[0, '#4a5848'], [1, '#2e3a2e']]);
    atras?.(c);
    extra?.(c);
  });
  // chuva e folhas ao vento
  st.mundo(c => { const r = rng(4); c.save(); c.strokeStyle = 'rgba(200,215,235,0.45)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 160; i++) { const x0 = r() * 2400 - 700, sp = 1400 + r() * 500, y = ((r() * 2600 + t * sp) % 2600) - 400, x = x0 - (y + 400) * 0.25; c.moveTo(x, y); c.lineTo(x - 14, y + 56); } c.stroke(); c.restore();
    for (let i = 0; i < 9; i++) { const u = ((t * 0.25 + i / 9) % 1), x = 1500 - u * 2200, y = 500 + i * 120 + Math.sin(t * 3 + i) * 60; c.save(); c.translate(x, y); c.rotate(t * 4 + i); ellipse(c, 0, 0, 16, 8, ['#8a6a3a', '#6a5a2a', '#a87a3a'][i % 3], { lw: 2 }); c.restore(); } });
  tinta(st, '#6a7a9a', 0.35);
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}
function cloud(c, x, y, s, cor, a) { c.save(); c.globalAlpha *= a; for (const [dx, dy, r] of [[0, 0, 90], [90, -30, 110], [190, 0, 90], [100, 30, 100]]) circle(c, x + dx * s, y + dy * s, r * s, cor, { stroke: null }); c.restore(); }

// ---------- o palco da humilhação pública ----------
export function palco(st, t, { extra = null, riso = 1, holofote = 1 } = {}) {
  camadaDesf(st, 0.85, 1.2, c => {
    vgrad(c, -800, -200, 2700, 2400, [[0, '#1a0a14'], [1, '#2a0e18']]);
    for (const s of [-1, 1]) { const x0 = s < 0 ? -700 : 1100; for (let i = 0; i < 6; i++) shape(c, cc => { const xx = x0 + i * 110; cc.moveTo(xx, -200); cc.quadraticCurveTo(xx + 60 + Math.sin(t + i) * 8, 800, xx + 20, CHAO); cc.lineTo(xx + 120, CHAO); cc.quadraticCurveTo(xx + 150, 800, xx + 110, -200); cc.closePath(); }, i % 2 ? '#a01c2c' : '#8a1424', { lw: 4 }); }
    shape(c, cc => { cc.moveTo(-800, -200); cc.lineTo(1900, -200); cc.lineTo(1900, 120); for (let i = 0; i <= 12; i++) cc.quadraticCurveTo(1900 - i * 225 + 112, 260, 1900 - (i + 1) * 225, 120); cc.closePath(); }, '#b02234', { lw: 5 });
  });
  st.mundo(c => {
    rrect(c, -800, CHAO - 20, 2700, 120, 0, '#6a3a22', { lw: 5 }); for (let x = -800; x < 1900; x += 120) line(c, [[x, CHAO - 20], [x, CHAO + 100]], 'rgba(0,0,0,0.25)', 3);
    c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(480, -300); cc.lineTo(600, -300); cc.lineTo(860, CHAO + 40); cc.lineTo(220, CHAO + 40); cc.closePath(); }, `rgba(255,240,200,${0.28 * holofote})`, { stroke: null }); glow(c, 540, CHAO, 420, '#fff0c8', 0.55 * holofote); c.restore();
    extra?.(c);
  });
  // plateia em silhueta, rindo (cabeças sacudindo)
  st.camada(1.25, c => { for (let i = 0; i < 14; i++) { const row = i % 2, x = -300 + i * 130 + row * 60, y = CHAO + 360 + row * 160 + Math.abs(Math.sin(t * 14 + i * 1.7)) * -22 * riso; circle(c, x, y, 80, row ? '#0a0608' : '#140a10', { stroke: null }); ellipse(c, x, y + 170, 130, 120, row ? '#0a0608' : '#140a10', { stroke: null }); if (riso > 0.2 && i % 3 === 0) for (const s of [-1, 1]) line(c, [[x + s * 60, y - 90], [x + s * 90, y - 130]], 'rgba(255,230,190,0.4)', 6); } });
}

// ---------- a raiva interior (imaginação gritando) ----------
export function inferno(st, t, { extra = null, k = 1 } = {}) {
  const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#5a0a0a'], [0.5, '#b8200e'], [1, '#ff6a1a']]);
  c.save(); c.globalAlpha = 0.5 * k; c.translate(540, 900); c.rotate(t * 0.6); for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); poly(c, [[0, 0], [-60, -1400], [60, -1400]], i % 2 ? '#ff8a2a' : '#7a0a0a', { stroke: null }); } c.restore();
  speedLines(c, 540, 900, 40, 420, 1100, 0.5 * k, t, '#ffd8a0');
  st.mundo(c => { extra?.(c); });
  // labaredas embaixo
  for (let i = 0; i < 14; i++) { const x = i * 85 - 20, h = 260 + Math.sin(t * 9 + i * 1.9) * 80 + (i % 3) * 60; shape(c, cc => { cc.moveTo(x - 70, H); cc.quadraticCurveTo(x - 50, H - h * 0.6, x + Math.sin(t * 6 + i) * 20, H - h); cc.quadraticCurveTo(x + 50, H - h * 0.6, x + 70, H); cc.closePath(); }, i % 2 ? '#ffb020' : '#ff6a10', { stroke: null, alpha: 0.9 }); }
}
// fumacinha saindo da cabeça
export function vapor(c, x, y, t, k = 1) { if (k <= 0.01) return; for (let i = 0; i < 4; i++) { const u = ((t * 1.6 + i / 4) % 1); circle(c, x + Math.sin(i * 2 + t * 4) * 30 * u + (i % 2 ? 50 : -50), y - u * 220, 20 + u * 40, `rgba(255,255,255,${0.6 * (1 - u) * k})`, { stroke: null }); } }
