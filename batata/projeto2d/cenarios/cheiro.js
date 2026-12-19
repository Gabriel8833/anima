// AVALIADOR OLFATIVO — laboratório de fragrâncias, frascos, fitas olfativas, meia fedida, dinheiro e textos de tela.
import { clamp, lerp, TAU, rng, mix, easeOut, easeBack } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
const R = rng(31), GARRAFAS = Array.from({ length: 80 }, () => [R(), R(), R(), R()]);
const CORES = ['#f2a7c0', '#f4c430', '#8fd0a8', '#7ab8f0', '#c8a0f0', '#f08a5a', '#e8e0c8', '#c84a6a'];

// ---------- frascos ----------
export function frasco(c, x, y, s = 1, cor = '#f2a7c0', tipo = 'perfume', nivel = 0.7) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tipo === 'perfume') {
    shape(c, cc => cc.roundRect(-34, -80, 68, 80, 14), mix(cor, '#ffffff', 0.35), { lw: 4 });
    c.save(); c.beginPath(); c.roundRect(-30, -76, 60, 72, 11); c.clip(); c.fillStyle = cor; c.fillRect(-34, -76 + 72 * (1 - nivel), 68, 80); c.restore();
    rrect(c, -10, -98, 20, 20, 3, '#d8d8de', { lw: 4 }); rrect(c, -16, -120, 32, 24, 6, '#2b2630', { lw: 4 });
    ellipse(c, -16, -50, 6, 18, 'rgba(255,255,255,0.65)', { stroke: null });
  } else if (tipo === 'vial') {
    shape(c, cc => { cc.moveTo(-12, -90); cc.lineTo(-12, -10); cc.quadraticCurveTo(-12, 6, 0, 6); cc.quadraticCurveTo(12, 6, 12, -10); cc.lineTo(12, -90); }, 'rgba(230,245,255,0.55)', { lw: 4 });
    c.save(); c.beginPath(); c.rect(-10, -90 + 90 * (1 - nivel), 20, 96); c.clip(); shape(c, cc => { cc.moveTo(-10, -90); cc.lineTo(-10, -10); cc.quadraticCurveTo(-10, 4, 0, 4); cc.quadraticCurveTo(10, 4, 10, -10); cc.lineTo(10, -90); }, cor, { stroke: null }); c.restore();
    rrect(c, -15, -100, 30, 14, 4, '#e2473a', { lw: 3 });
  } else if (tipo === 'limpeza') {
    shape(c, cc => { cc.moveTo(-40, 0); cc.lineTo(-40, -110); cc.quadraticCurveTo(-40, -140, -14, -146); cc.lineTo(14, -146); cc.quadraticCurveTo(40, -140, 40, -110); cc.lineTo(40, 0); cc.closePath(); }, cor, { lw: 4 });
    rrect(c, -28, -100, 56, 60, 8, '#ffffff', { lw: 3 }); circle(c, 0, -70, 16, mix(cor, '#ffffff', 0.4), { lw: 3 });
    rrect(c, -12, -176, 24, 32, 4, '#f2f2ea', { lw: 4 }); poly(c, [[-12, -176], [30, -170], [30, -160], [-12, -160]], '#f2f2ea', { lw: 4 });
    ellipse(c, -26, -110, 6, 26, 'rgba(255,255,255,0.45)', { stroke: null });
  } else if (tipo === 'deo') {
    rrect(c, -24, -150, 48, 150, 18, cor, { lw: 4 }); rrect(c, -24, -150, 48, 34, 14, '#d8d8de', { lw: 4 });
    line(c, [[-14, -100], [14, -100]], 'rgba(255,255,255,0.7)', 6); ellipse(c, -12, -60, 5, 26, 'rgba(255,255,255,0.45)', { stroke: null });
  } else if (tipo === 'spray') {
    shape(c, cc => { cc.moveTo(-30, 0); cc.lineTo(-30, -70); cc.quadraticCurveTo(-30, -96, 0, -96); cc.quadraticCurveTo(30, -96, 30, -70); cc.lineTo(30, 0); cc.closePath(); }, mix(cor, '#ffffff', 0.3), { lw: 4 });
    c.save(); c.beginPath(); c.rect(-30, -96 + 96 * (1 - nivel), 60, 100); c.clip(); shape(c, cc => { cc.moveTo(-26, -2); cc.lineTo(-26, -70); cc.quadraticCurveTo(-26, -92, 0, -92); cc.quadraticCurveTo(26, -92, 26, -70); cc.lineTo(26, -2); cc.closePath(); }, cor, { stroke: null }); c.restore();
    rrect(c, -8, -112, 16, 18, 3, '#c8c8d0', { lw: 3 }); rrect(c, -14, -126, 28, 16, 4, '#e8c060', { lw: 3 });
    ellipse(c, -14, -50, 5, 20, 'rgba(255,255,255,0.6)', { stroke: null });
  }
  c.restore();
}
// itens para as mãos (assinatura do motor: (c, side, t))
export const frascoMao = (cor, tipo = 'perfume', s = 0.85) => (c, side) => frasco(c, 0, 18, s, cor, tipo);
export const fitaMao = (ang = 0, cor = '#f4c430') => (c, side) => { c.save(); c.rotate(ang * side); rrect(c, -7, -150, 14, 150, 3, '#fbfaf4', { lw: 3 }); rrect(c, -6, -150, 12, 40, 3, mix(cor, '#ffffff', 0.4), { stroke: null }); c.restore(); };
export const pranchetaMao = (marcas = 0) => (c, side) => { c.save(); c.rotate(-0.15 * side); rrect(c, -44, -110, 88, 120, 6, '#b8864a', { lw: 4 }); rrect(c, -36, -100, 72, 100, 3, '#fbfaf4', { lw: 3 }); rrect(c, -16, -118, 32, 16, 4, '#9aa0aa', { lw: 3 });
  for (let k = 0; k < 4; k++) { line(c, [[-6, -82 + k * 22], [28, -82 + k * 22]], 'rgba(40,40,60,0.35)', 3); if (marcas > k) line(c, [[-28, -84 + k * 22], [-22, -78 + k * 22], [-12, -90 + k * 22]], '#2aa060', 4); else rrect(c, -30, -90 + k * 22, 14, 14, 2, null, { stroke: 'rgba(40,40,60,0.5)', lw: 2 }); } c.restore(); };
export const canetaMao = () => (c, side) => { c.save(); c.rotate(0.5 * side); rrect(c, -4, -60, 8, 60, 3, '#2a5ab0', { lw: 3 }); c.restore(); };

// ---------- a meia fedida e o fedor ----------
export function meia(c, x, y, s = 1, ang = 0, t = 0) {
  c.save(); c.translate(x, y); c.rotate(ang + Math.sin(t * 7) * 0.05); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-26, -120); cc.lineTo(26, -120); cc.lineTo(24, -20); cc.quadraticCurveTo(70, -14, 78, 14); cc.quadraticCurveTo(80, 40, 40, 40); cc.lineTo(-10, 38); cc.quadraticCurveTo(-30, 36, -28, 0); cc.closePath(); }, '#d8d0b0', { lw: 5 });
  rrect(c, -28, -128, 56, 26, 6, '#e8e2c8', { lw: 4 }); line(c, [[-24, -112], [24, -112]], '#c84a3a', 5);
  for (const [px, py, r] of [[50, 14, 16], [-6, 0, 12], [10, -60, 9]]) ellipse(c, px, py, r, r * 0.8, 'rgba(110,90,40,0.45)', { stroke: null });
  ellipse(c, 64, 24, 10, 7, '#f2e8d0', { lw: 3 }); // furo no dedão
  c.restore();
}
export function fedor(c, x, y, s, t, a = 1, cor = '#7ad04a') {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.7 + i / 5) % 1, ox = (i - 2) * 26 * s;
    c.save(); c.globalAlpha *= Math.sin(u * Math.PI) * 0.85; c.translate(x + ox, y - u * 260 * s); c.scale(s, s);
    shape(c, cc => { cc.moveTo(0, 40); for (let k = 0; k <= 8; k++) cc.lineTo(Math.sin(k * 1.3 + t * 6 + i) * 18, 40 - k * 14); }, null, { stroke: cor, lw: 14 });
    shape(c, cc => { cc.moveTo(0, 40); for (let k = 0; k <= 8; k++) cc.lineTo(Math.sin(k * 1.3 + t * 6 + i) * 18, 40 - k * 14); }, null, { stroke: mix(cor, '#ffffff', 0.4), lw: 5 });
    c.restore();
  }
  for (let i = 0; i < 3; i++) { const an = t * (3 + i) + i * 2; const fx = x + Math.cos(an) * 90 * s, fy = y - 120 * s + Math.sin(an * 1.3) * 50 * s; circle(c, fx, fy, 6 * s, '#1a1418', { stroke: null }); for (const k of [-1, 1]) ellipse(c, fx + k * 6 * s, fy - 6 * s, 6 * s, 3.5 * s, 'rgba(220,240,255,0.8)', { stroke: null }, k * 0.6 + Math.sin(t * 60) * 0.4); }
  c.restore();
}
// fitas de aroma que fluem até o nariz
export function aroma(c, x0, y0, x1, y1, t, cor = '#f2a7c0', a = 1, n = 3) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    c.beginPath();
    for (let k = 0; k <= 24; k++) { const u = k / 24, x = lerp(x0, x1, u) + Math.sin(u * 7 - t * 6 + i * 2) * 26 * (1 - u * 0.7), y = lerp(y0, y1, u) + Math.cos(u * 5 - t * 5 + i) * 18 - Math.sin(u * Math.PI) * 60; k ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = cor; c.lineWidth = 10 - i * 2; c.lineCap = 'round'; c.globalAlpha = a * (0.55 - i * 0.12); c.stroke();
  }
  c.globalAlpha = a;
  for (let i = 0; i < 6; i++) { const u = ((t * 0.9 + i / 6) % 1); sparkle(c, lerp(x0, x1, u) + Math.sin(u * 9 + i) * 30, lerp(y0, y1, u) - Math.sin(u * Math.PI) * 60, 10, '#ffffff', Math.sin(u * Math.PI)); }
  c.restore();
}
// ícones de notas olfativas (flor, limão, pinho, lavanda)
export function iconeCheiro(c, x, y, s, tipo, a = 1) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  circle(c, 0, 0, 62, 'rgba(255,255,255,0.88)', { lw: 5 });
  if (tipo === 'flor') { for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; ellipse(c, Math.cos(an) * 22, Math.sin(an) * 22, 16, 11, '#f28ab0', { lw: 3 }, an); } circle(c, 0, 0, 12, '#f4c430', { lw: 3 }); }
  else if (tipo === 'limao') { ellipse(c, 0, 0, 38, 28, '#f4d83a', { lw: 4 }); ellipse(c, -12, -10, 10, 5, 'rgba(255,255,255,0.6)', { stroke: null }); poly(c, [[30, -18], [48, -30], [40, -12]], '#5aa040', { lw: 3 }); }
  else if (tipo === 'pinho') { poly(c, [[0, -44], [30, 0], [14, 0], [36, 30], [-36, 30], [-14, 0], [-30, 0]], '#2a8a4a', { lw: 4 }); rrect(c, -7, 30, 14, 16, 2, '#7a4a2a', { lw: 3 }); }
  else if (tipo === 'lavanda') { line(c, [[0, 40], [0, -30]], '#4a8a4a', 5); for (let k = 0; k < 6; k++) for (const sd of [-1, 1]) ellipse(c, sd * 9, -34 + k * 11, 8, 6, '#9a7ad8', { lw: 2.5 }); }
  else if (tipo === 'axila') { ellipse(c, 0, 4, 34, 22, '#f2d8c0', { lw: 4 }); for (let k = -2; k <= 2; k++) line(c, [[k * 10, -6], [k * 10 + 4, 8]], '#4a3a30', 3); }
  c.restore();
}
// ---------- dinheiro ----------
export function cedula(c, x, y, s = 1, rot = 0, cor = '#7ac08a', flip = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s);
  rrect(c, -80, -38, 160, 76, 6, cor, { lw: 4 }); rrect(c, -70, -30, 140, 60, 4, null, { stroke: mix(cor, '#000', 0.25), lw: 3 });
  circle(c, 0, 0, 22, mix(cor, '#ffffff', 0.45), { lw: 3 }); for (const sd of [-1, 1]) { circle(c, sd * 52, -14, 7, mix(cor, '#000', 0.25), { stroke: null }); circle(c, sd * 52, 14, 7, mix(cor, '#000', 0.25), { stroke: null }); }
  c.restore();
}
const CEDS = Array.from({ length: 60 }, (_, i) => { const r = rng(400 + i); return [r(), r(), r(), r(), r()]; });
export function chuvaDinheiro(c, t, t0, { x = 540, larg = 900, y0 = -200, y1 = 2000, n = 36, s = 0.9, a = 1 } = {}) {
  if (t < t0 || a <= 0.01) return;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < n; i++) {
    const [r1, r2, r3, r4, r5] = CEDS[i % 60], dt = t - t0 - r1 * 1.2; if (dt < 0) continue;
    const y = y0 + dt * (380 + r2 * 260); if (y > y1) continue;
    const px = x + (r3 - 0.5) * larg + Math.sin(dt * (2 + r4 * 2) + i) * 60;
    cedula(c, px, y, s * (0.8 + r5 * 0.4), Math.sin(dt * 3 + i) * 0.9, i % 3 ? '#7ac08a' : '#8ab0e0', Math.cos(dt * (4 + r4 * 3) + i));
  }
  c.restore();
}
export function pilhaDinheiro(c, x, y, s, k, t = 0) {   // montanha de dinheiro, k 0..1 cresce
  if (k <= 0.01) return;
  c.save(); c.translate(x, y); c.scale(s, s * k);
  for (let i = 0; i < 46; i++) { const [r1, r2, r3, r4] = CEDS[i % 60], row = Math.floor(i / 9), w = 520 - row * 90; cedula(c, (r1 - 0.5) * w, -row * 52 - r2 * 20, 0.95, (r3 - 0.5) * 0.9, i % 3 ? '#7ac08a' : '#8ab0e0', r4 > 0.5 ? 1 : -1); }
  c.restore();
}
export function moeda(c, x, y, s, giro = 1) { c.save(); c.translate(x, y); c.scale(s * Math.abs(giro) + 0.05, s); circle(c, 0, 0, 34, '#f4c430', { lw: 4 }); circle(c, 0, 0, 22, null, { stroke: '#c89a20', lw: 4 }); ellipse(c, -10, -12, 7, 4, 'rgba(255,255,255,0.7)', { stroke: null }); c.restore(); }

// ---------- efeitos cômicos ----------
export function xVermelho(c, x, y, s, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); for (const sd of [-1, 1]) { c.save(); c.rotate(sd * Math.PI / 4); rrect(c, -110, -22, 220, 44, 18, '#e2302a', { lw: 8 }); c.restore(); } c.restore(); }
export function estrelasTontas(c, x, y, r, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let i = 0; i < 5; i++) { const an = t * 4 + i / 5 * TAU; const px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * 0.3; c.save(); c.translate(px, py); c.rotate(t * 5 + i); shape(c, cc => { for (let k = 0; k < 10; k++) { const rr = k % 2 ? 9 : 22, aa = k / 10 * TAU - Math.PI / 2; cc.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } cc.closePath(); }, '#f4d03a', { lw: 4 }); c.restore(); } c.restore(); }
export function linhasSusto(c, x, y, r, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let k = 0; k < 8; k++) { const an = -Math.PI / 2 + (k - 3.5) * 0.32; line(c, [[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * (r + 60), y + Math.sin(an) * (r + 60)]], OUT, 7); } c.restore(); }
export function coracoes(c, x, y, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1; c.save(); c.translate(x + Math.sin(u * 6 + i) * 40 + (i - 1.5) * 30, y - u * 180); c.scale(0.7 + u * 0.4, 0.7 + u * 0.4); c.globalAlpha *= Math.sin(u * Math.PI);
  shape(c, cc => { cc.moveTo(0, 16); cc.bezierCurveTo(-34, -8, -18, -34, 0, -16); cc.bezierCurveTo(18, -34, 34, -8, 0, 16); cc.closePath(); }, '#f2567a', { lw: 4 }); c.restore(); } c.restore(); }
export function check(c, x, y, s, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 60, '#2aa060', { lw: 6 }); line(c, [[-26, 2], [-6, 22], [28, -20]], '#ffffff', 14); c.restore(); }
export function interrogacao(c, x, y, s, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y + Math.sin(t * 3) * 8); c.rotate(Math.sin(t * 2) * 0.12); c.scale(s, s); c.font = '900 150px "Inter", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = OUT; c.strokeText('?', 0, 0); c.fillStyle = '#f4d03a'; c.fillText('?', 0, 0); c.restore(); }

// ---------- texto de tela (pedido no roteiro): branco grosso, contorno escuro, entrada com "pop" ----------
export function cartaz(st, linhas, y, t, t0, t1 = 1e9, { size = 92, cor = '#ffffff', cor2 = '#ffffff', size2 = null } = {}) {
  if (t < t0 || t > t1 + 0.3) return;
  const c = st.c, a = clamp((t - t0) / 0.15) * clamp((t1 + 0.3 - t) / 0.3), pop = 0.6 + 0.4 * easeBack(clamp((t - t0) / 0.35));
  c.save(); c.globalAlpha = a; c.translate(W / 2, y); c.scale(pop, pop); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  linhas.forEach((ln, i) => {
    const sz = i === 0 ? size : (size2 ?? size * 0.55); c.font = `900 ${sz}px "Inter", sans-serif`;
    let k = 1; const tw = c.measureText(ln).width; if (tw > W - 110) k = (W - 110) / tw;
    const yy = i === 0 ? 0 : size * 0.62 + (i - 1) * sz * 1.15 + sz * 0.5;
    c.save(); c.translate(0, yy); c.scale(k, k);
    c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.lineWidth = sz * 0.2; c.strokeStyle = '#120c14'; c.strokeText(ln, 0, 0);
    c.shadowColor = 'transparent'; c.fillStyle = i === 0 ? cor : cor2; c.fillText(ln, 0, 0); c.restore();
  });
  c.restore();
}

// ---------- laboratório moderno de fragrâncias ----------
function prateleira(c, x, y, w, t, seed = 0) {
  rrect(c, x, y, w, 18, 3, '#e8ecee', { lw: 4 }); line(c, [[x + 6, y + 20], [x + w - 6, y + 20]], 'rgba(0,0,0,0.18)', 6);
  for (let i = 0, px = x + 30; px < x + w - 30; i++) {
    const g = GARRAFAS[(i + seed * 13) % 80], cor = CORES[Math.floor(g[0] * CORES.length)], tipo = g[1] < 0.55 ? 'perfume' : g[1] < 0.8 ? 'spray' : 'vial', s = 0.55 + g[2] * 0.3;
    frasco(c, px, y, s, cor, tipo, 0.4 + g[3] * 0.5); px += (tipo === 'vial' ? 34 : 70) * s + 26;
  }
}
export const LAB = { janelas: [-900, 1380], prat: [[-1500, 640, 1300], [-1500, 900, 1300], [1500, 620, 1100], [1500, 880, 1100]] };
export function laboratorio(st, t, { desf = 1, extraFundo = null, extra = null, luz = 1, cor = 0 } = {}) {
  camadaDesf(st, 0.85, 6 * desf, c => {
    vgrad(c, -2400, -400, 5600, CHAO + 400, [[0, mix('#dde8ea', '#2a3040', cor)], [1, mix('#b8cacd', '#1a1e2a', cor)]]);
    // azulejos discretos
    for (let y = -300; y < CHAO; y += 90) line(c, [[-2400, y], [3200, y]], 'rgba(0,0,0,0.05)', 3);
    for (let x = -2400; x < 3200; x += 90) line(c, [[x, -300], [x, CHAO]], 'rgba(0,0,0,0.04)', 3);
    // janelas grandes com céu
    for (const x of LAB.janelas) {
      rrect(c, x - 20, 40, 760, 560, 8, '#7a8a90', { lw: 5 });
      vgrad(c, x, 60, 720, 520, [[0, mix('#7ab8ea', '#1a2a4a', cor)], [1, mix('#d8eef8', '#2a3a5a', cor)]]);
      for (const [cx, cy, r] of [[x + 160, 200, 70], [x + 240, 180, 90], [x + 330, 210, 60], [x + 520, 330, 50], [x + 590, 320, 70]]) circle(c, cx, cy, r, 'rgba(255,255,255,0.85)', { stroke: null });
      line(c, [[x + 360, 60], [x + 360, 580]], '#7a8a90', 12); line(c, [[x, 320], [x + 720, 320]], '#7a8a90', 10);
    }
    // prateleiras de fragrâncias
    for (const [x, y, w] of LAB.prat) prateleira(c, x, y, w, t, Math.abs(x + y) % 7);
    // armários baixos e bancada do fundo
    rrect(c, -2400, CHAO - 380, 5600, 380, 0, mix('#e6ecee', '#252a36', cor), { lw: 5 });
    for (let x = -2400; x < 3200; x += 240) { line(c, [[x, CHAO - 340], [x, CHAO]], 'rgba(0,0,0,0.15)', 4); rrect(c, x + 100, CHAO - 240, 40, 10, 4, '#9aa4aa', { stroke: null }); }
    rrect(c, -2400, CHAO - 400, 5600, 30, 4, mix('#2a3a44', '#10141c', cor), { lw: 5 });
    for (let i = 0; i < 9; i++) { const x = -1800 + i * 560; frasco(c, x, CHAO - 400, 0.9, CORES[i % 8], i % 3 ? 'vial' : 'limpeza'); frasco(c, x + 120, CHAO - 400, 0.8, CORES[(i + 3) % 8], 'perfume'); }
    // capela de exaustão
    rrect(c, 300, 760, 520, 560, 10, '#c8d4d8', { lw: 5 }); rrect(c, 330, 800, 460, 340, 6, 'rgba(200,230,240,0.6)', { lw: 4 });
    extraFundo?.(c);
  });
  // luminárias pendentes com feixe
  camadaDesf(st, 0.93, 2.5 * desf, c => {
    for (let i = 0; i < 5; i++) {
      const x = -1500 + i * 900, y = 220;
      line(c, [[x, -500], [x, y - 30]], '#2a2a30', 5);
      shape(c, cc => { cc.moveTo(x - 90, y + 20); cc.quadraticCurveTo(x, y - 80, x + 90, y + 20); cc.closePath(); }, '#f2f2ee', { lw: 5 });
      ellipse(c, x, y + 20, 90, 14, '#fff8e0', { stroke: null });
      c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y + 30, 260, '#fff0c8', 0.5 * luz); c.globalAlpha = 0.14 * luz; c.filter = 'blur(26px)';
      const g = c.createLinearGradient(0, y, 0, CHAO + 200); g.addColorStop(0, '#fff2d0'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - 80, y + 20); c.lineTo(x + 80, y + 20); c.lineTo(x + 460, CHAO + 200); c.lineTo(x - 460, CHAO + 200); c.closePath(); c.fill(); c.restore();
    }
  });
  st.mundo(c => {
    // piso epóxi claro, brilhante
    vgrad(c, -2400, CHAO, 5600, 900, [[0, mix('#c8d0d2', '#20242e', cor)], [1, mix('#9aa6aa', '#12161e', cor)]]);
    for (let x = -2400; x < 3200; x += 260) line(c, [[x, CHAO], [x + (x - 540) * 0.6, CHAO + 900]], 'rgba(0,0,0,0.07)', 3);
    c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { c.save(); c.translate(-1500 + i * 900, CHAO + 140); c.scale(1, 0.2); glow(c, 0, 0, 560, '#fff0d0', 0.3 * luz); c.restore(); } c.restore();
    vgrad(c, -2400, CHAO - 20, 5600, 60, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]);
    extra?.(c);
  });
}
// bancada em primeiro plano (personagem atrás dela): tampo branco e frente de armário
export function bancada(c, x0, x1, y, itens = null) {
  shape(c, cc => cc.rect(x0, y + 26, x1 - x0, 900), '#4a5a6e', { lw: 5 });
  vgrad(c, x0, y + 26, x1 - x0, 500, [[0, 'rgba(255,255,255,0.08)'], [1, 'rgba(0,0,0,0.25)']]);
  for (let x = x0 + 220; x < x1; x += 260) { line(c, [[x, y + 40], [x, y + 900]], 'rgba(0,0,0,0.3)', 4); rrect(c, x - 150, y + 90, 80, 12, 6, '#b8c0c8', { lw: 3 }); }
  for (let k = 0; k < 3; k++) line(c, [[x0, y + 220 + k * 200], [x1, y + 220 + k * 200]], 'rgba(0,0,0,0.25)', 4);
  vgrad(c, x0, y + 26, x1 - x0, 120, [[0, 'rgba(0,0,0,0.22)'], [1, 'rgba(0,0,0,0)']]);
  rrect(c, x0 - 20, y, x1 - x0 + 40, 32, 6, '#f6f8f8', { lw: 5 }); line(c, [[x0, y + 8], [x1, y + 8]], 'rgba(255,255,255,0.9)', 4);
  itens?.(c);
}
// suporte com fitas olfativas e estante de tubos
export function suporteFitas(c, x, y, n = 5, t = 0) { for (let i = 0; i < n; i++) { c.save(); c.translate(x + (i - n / 2) * 14, y - 40); c.rotate((i - n / 2) * 0.08); rrect(c, -6, -130, 12, 130, 3, '#fbfaf4', { lw: 3 }); rrect(c, -5, -130, 10, 36, 3, CORES[i % 8], { stroke: null }); c.restore(); } rrect(c, x - 44, y - 60, 88, 60, 10, '#7a8a96', { lw: 4 }); }
export function estanteTubos(c, x, y, n = 6) { rrect(c, x - n * 22, y - 30, n * 44, 30, 4, '#5a6a7a', { lw: 4 }); for (let i = 0; i < n; i++) frasco(c, x - n * 22 + 22 + i * 44, y - 22, 0.8, CORES[i % 8], 'vial', 0.5 + (i % 3) * 0.15); }
export function cadeiraLab(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 0, 1]) { line(c, [[0, -40], [sd * 90, 0]], '#3a3a44', 10); circle(c, sd * 90, 4, 12, '#1a1a20', { lw: 3 }); }
  rrect(c, -10, -230, 20, 190, 4, '#8a929a', { lw: 4 });
  rrect(c, -110, -270, 220, 50, 22, '#2a4a7a', { lw: 5 });
  c.restore();
}
// sala de estar (corte do "sovaco")
export function sala(st, t, { desf = 1, extra = null } = {}) {
  camadaDesf(st, 0.85, 6 * desf, c => {
    vgrad(c, -1600, -400, 4400, CHAO + 400, [[0, '#e8c890'], [1, '#d0a870']]);
    for (let x = -1600; x < 2800; x += 110) { c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x, -400, 50, CHAO + 400); }
    rrect(c, 760, 300, 560, 640, 8, '#f2ece0', { lw: 6 }); vgrad(c, 790, 330, 500, 580, [[0, '#8ac8f0'], [1, '#e8f4f8']]); line(c, [[1040, 330], [1040, 910]], '#f2ece0', 12);
    rrect(c, -300, 520, 340, 260, 6, '#6a4a3a', { lw: 6 }); vgrad(c, -280, 540, 300, 220, [[0, '#4a7aa8'], [1, '#e0b070']]);
    rrect(c, -800, CHAO - 380, 1100, 260, 50, '#5a7aa8', { lw: 6 }); rrect(c, -840, CHAO - 520, 1180, 200, 60, '#4a6a98', { lw: 6 });
    rrect(c, -200, CHAO - 120, 80, 120, 4, '#3a2a20', { lw: 4 });
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35; c.filter = 'blur(30px)'; c.fillStyle = '#fff2c8'; c.beginPath(); c.moveTo(790, 330); c.lineTo(1290, 330); c.lineTo(600, CHAO + 300); c.lineTo(-200, CHAO + 300); c.closePath(); c.fill(); c.restore();
  });
  st.mundo(c => {
    vgrad(c, -1600, CHAO, 4400, 900, [[0, '#8a5a3a'], [1, '#5a3a24']]);
    for (let x = -1600; x < 2800; x += 140) line(c, [[x, CHAO], [x + (x - 540) * 0.55, CHAO + 900]], 'rgba(0,0,0,0.18)', 3);
    vgrad(c, -1600, CHAO - 20, 4400, 60, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]);
    extra?.(c);
  });
}
