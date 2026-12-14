// "A última mensagem" — cidade na noite de Natal, quartel, cozinha, sala com árvore, garagem, celular e objetos.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, limb } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { bicicleta } from './rua.js';
export { bicicleta };

export const W = 1080, H = 1920, CHAO = 1700;
const LUZES = ['#ff4a4a', '#ffd23a', '#4ad86a', '#4ab0ff', '#ff8ad8'];

// ---------- cidade brasileira na noite de Natal ----------
function estrelas(c, x0, y0, w, h, t, n = 120, seed = 4) { const r = rng(seed); for (let i = 0; i < n; i++) circle(c, x0 + r() * w, y0 + r() * h, 1.5 + r() * 2.5, '#ffffff', { stroke: null, alpha: 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r()) + i)) }); }
function cordaLuzes(c, x0, y0, x1, y1, t, n = 14, cair = 40, seed = 0) {
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * cair; const cor = LUZES[(i + seed) % 5], a = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7 + seed);
    glow(c, x, y, 26, cor, a * 0.8); circle(c, x, y, 6, cor, { stroke: null, alpha: a }); }
}
function fogos(c, x, y, t, periodo, fase, cor) {
  const u = ((t + fase) % periodo) / periodo; if (u > 0.55) return;
  if (u < 0.15) { const k = u / 0.15; circle(c, x, y + 500 * (1 - k), 5, '#fff0c0', { stroke: null }); return; }
  const k = (u - 0.15) / 0.4;
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 30 + k * 140; c.save(); c.globalAlpha = 1 - k; line(c, [[x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7 + k * 30], [x + Math.cos(a) * r, y + Math.sin(a) * r + k * 40]], cor, 5); c.restore(); }
  glow(c, x, y, 220 * (1 - k * 0.5), cor, 0.5 * (1 - k));
}
function predioNoite(c, x, y, w, h, r, natal = true, t = 0) {
  rrect(c, x, y - h, w, h + 400, 2, mix('#1a2040', '#2a2a48', r()), { stroke: null });
  poly(c, [[x + w, y - h], [x + w + 30, y - h + 16], [x + w + 30, y + 400], [x + w, y + 400]], '#12162c', { stroke: null });
  for (let yy = y - h + 30; yy < y; yy += 56) for (let k = 0; k < Math.floor(w / 46); k++) if (r() < 0.55) rrect(c, x + 14 + k * 46, yy, 26, 30, 2, r() < 0.8 ? '#ffd890' : '#bfe0ff', { stroke: null, alpha: 0.85 });
  if (natal && r() < 0.6) cordaLuzes(c, x - 10, y - h + 4, x + w + 10, y - h + 4, t, 8, 14, Math.floor(r() * 5));
}
export function cidadeNatal(st, t, { desf = 1 } = {}) {
  st.camada(0.05, c => {
    vgrad(c, -2000, -1200, 5000, 3600, [[0, '#050818'], [0.55, '#14204a'], [1, '#3a2a5a']]);
    estrelas(c, -1500, -800, 4000, 1600, t, 160);
    circle(c, 860, 260, 60, '#fff6dc', { stroke: null }); glow(c, 860, 260, 260, '#c8d8ff', 0.5);
  });
  camadaDesf(st, 0.2, 5 * desf, c => {   // morro com casinhas iluminadas
    shape(c, cc => { cc.moveTo(-1400, 1400); cc.quadraticCurveTo(-600, 700, 200, 900); cc.quadraticCurveTo(700, 1000, 1200, 760); cc.quadraticCurveTo(1800, 600, 2600, 1100); cc.lineTo(2600, 2400); cc.lineTo(-1400, 2400); cc.closePath(); }, '#0e1228', { stroke: null });
    const r = rng(7); for (let i = 0; i < 160; i++) { const x = -1300 + r() * 3800, y = 900 + r() * 700; if (y > 860 + Math.abs(x - 900) * 0.15) circle(c, x, y, 4, r() < 0.7 ? '#ffc870' : LUZES[i % 5], { stroke: null, alpha: 0.9 }); }
    fogos(c, 200, 600, t, 3.1, 0, '#ff6a8a'); fogos(c, 980, 520, t, 3.7, 1.4, '#ffd23a'); fogos(c, 600, 380, t, 4.3, 2.6, '#6ad8ff');
  });
  camadaDesf(st, 0.5, 2 * desf, c => { const r = rng(3); for (let i = 0; i < 16; i++) predioNoite(c, -1000 + i * 230, 1500, 190 + r() * 40, 400 + r() * 500, r, true, t); });
  st.mundo(c => {   // praça com a grande árvore de Natal
    vgrad(c, -1600, 1500, 4400, 600, [[0, '#2a2a3a'], [1, '#1a1a26']]);
    arvoreNatal(c, 540, 1560, 2.2, t, 1);
    for (let i = 0; i < 8; i++) { const x = -300 + i * 240; line(c, [[x, 1560], [x, 1180]], '#2a2a34', 10); glow(c, x, 1170, 120, '#ffd890', 0.6); circle(c, x, 1170, 14, '#fff0c8', { stroke: null }); }
    cordaLuzes(c, -500, 1180, 1580, 1180, t, 40, 60, 2);
  });
}

// ---------- árvore de Natal ----------
export function arvoreNatal(c, x, y, s, t, acesa = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -18, -40, 36, 40, 4, '#6a4a34', { lw: 4 });
  for (let k = 0; k < 4; k++) { const w = 150 - k * 30, yb = -40 - k * 70; shape(c, cc => { cc.moveTo(-w, yb); cc.quadraticCurveTo(0, yb + 18, w, yb); cc.lineTo(0, yb - 120); cc.closePath(); }, ['#1f5a32', '#246a3a', '#2a7a42', '#2f8a4a'][k], { lw: 5 }); }
  const r = rng(11);
  for (let i = 0; i < 22; i++) { const k = Math.floor(r() * 4), w = (150 - k * 30) * (0.3 + r() * 0.6), yb = -50 - k * 70 - r() * 50, xx = (r() - 0.5) * 2 * w * (1 - (-(yb + 40 + k * 70)) / 130); const cor = LUZES[i % 5];
    if (i % 3 === 0) circle(c, xx, yb, 9, cor, { lw: 3 }); else { const a = acesa * (0.55 + 0.45 * Math.sin(t * 2.5 + i * 2)); glow(c, xx, yb, 22, cor, a * 0.9); circle(c, xx, yb, 4.5, '#fffbe8', { stroke: null, alpha: a }); } }
  shape(c, cc => { for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? 11 : 26; cc.lineTo(Math.cos(a) * rr, -330 + Math.sin(a) * rr); } cc.closePath(); }, '#ffd23a', { lw: 4 });
  glow(c, 0, -330, 70, '#ffe080', 0.7 * acesa);
  c.restore();
}

// ---------- fotografias ----------
function bonequinho(c, x, y, s, roupa, cab, mulher = false) {
  rrect(c, x - 24 * s, y - 70 * s, 48 * s, 70 * s, 14 * s, roupa, { lw: 2 });
  circle(c, x, y - 96 * s, 30 * s, '#fbf7ef', { lw: 2 });
  shape(c, cc => { cc.arc(x, y - 100 * s, 31 * s, Math.PI, TAU); cc.closePath(); }, cab, { stroke: null }); if (mulher) rrect(c, x - 31 * s, y - 100 * s, 12 * s, 40 * s, 5 * s, cab, { stroke: null });
  for (const e of [-1, 1]) circle(c, x + e * 10 * s, y - 92 * s, 3.4 * s, OUT, { stroke: null });
  shape(c, cc => { cc.moveTo(x - 10 * s, y - 82 * s); cc.quadraticCurveTo(x, y - 74 * s, x + 10 * s, y - 82 * s); }, null, { lw: 2 });
}
export function fotoFamilia(c, x, y, s, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -120, -90, 240, 180, 6, '#f6f2ea', { lw: 4 });
  c.save(); c.beginPath(); c.rect(-106, -76, 212, 140); c.clip(); vgrad(c, -106, -76, 212, 140, [[0, '#9ad0f0'], [1, '#f0e0b8']]); rrect(c, -106, 30, 212, 40, 0, '#7ab85a', { stroke: null });
  bonequinho(c, -50, 64, 1, '#b83a32', '#1e1a1a'); bonequinho(c, 50, 64, 0.95, '#9a7ab8', '#5a3420', true); bonequinho(c, 2, 64, 0.62, '#e2473a', '#141216');
  c.restore(); c.restore();
}
export function fotoPai(c, x, y, s, { moldura = '#2a2224', fita = true } = {}) {   // retrato do pai num porta-retrato de pé
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, [[30, 0], [60, -40]], moldura, 8);
  rrect(c, -80, -210, 160, 210, 8, moldura, { lw: 5 }); rrect(c, -64, -194, 128, 178, 3, '#d8d0c0', { stroke: null });
  c.save(); c.beginPath(); c.rect(-64, -194, 128, 178); c.clip();
  vgrad(c, -64, -194, 128, 178, [[0, '#c8c0b4'], [1, '#a8a094']]);
  rrect(c, -50, -70, 100, 70, 24, '#b83a32', { lw: 3 }); circle(c, 0, -112, 44, '#fbf7ef', { lw: 3 });
  shape(c, cc => { cc.arc(0, -118, 45, Math.PI * 1.05, Math.PI * 1.95); cc.quadraticCurveTo(0, -140, -43, -126); cc.closePath(); }, '#1e1a1a', { stroke: null });
  for (const e of [-1, 1]) { circle(c, e * 15, -110, 5, OUT, { stroke: null }); }
  shape(c, cc => { cc.moveTo(-16, -92); cc.quadraticCurveTo(0, -84, 16, -92); }, '#1e1a1a', { lw: 3 });
  shape(c, cc => { cc.moveTo(-14, -84); cc.quadraticCurveTo(0, -76, 14, -84); }, null, { lw: 3 });
  c.restore();
  if (fita) { poly(c, [[50, -210], [80, -210], [80, -180]], '#1a1a1e', { lw: 3 }); }
  c.restore();
}
export function vela(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -16, -90, 32, 90, 6, '#f6efe0', { lw: 4 }); ellipse(c, 0, -2, 34, 8, '#c8b898', { lw: 3 });
  const f = 1 + 0.12 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29);
  glow(c, 0, -120, 170, '#ffb848', 0.75); line(c, [[0, -90], [0, -100]], '#2a2224', 3);
  shape(c, cc => { cc.moveTo(Math.sin(t * 5) * 3, -136 * f); cc.quadraticCurveTo(14, -108, 0, -98); cc.quadraticCurveTo(-14, -108, Math.sin(t * 5) * 3, -136 * f); }, '#ffc040', { lw: 2 });
  ellipse(c, 0, -110, 5, 9, '#fff6d0', { stroke: null });
  c.restore();
}
export function carta(c, x, y, s, rot = 0, linhas = 9) {   // carta manuscrita (só traços, sem texto legível)
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -110, -150, 220, 300, 4, '#f8f2e2', { lw: 4 });
  const r = rng(6); for (let i = 0; i < linhas; i++) { const y0 = -120 + i * 28; let xx = -88; c.strokeStyle = '#3a4a8a'; c.lineWidth = 3; c.beginPath(); c.moveTo(xx, y0); while (xx < 70 - (i === linhas - 1 ? 80 : 0)) { xx += 6 + r() * 8; c.lineTo(xx, y0 + Math.sin(xx * 0.4 + i) * 3); } c.stroke(); }
  shape(c, cc => { cc.moveTo(20, 132); cc.quadraticCurveTo(40, 110, 56, 128); cc.quadraticCurveTo(70, 140, 86, 120); }, null, { stroke: '#3a4a8a', lw: 3 });
  c.restore();
}
export function mochila(c, x, y, s = 1, cheia = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -80, -170 * (0.7 + 0.3 * cheia), 160, 170 * (0.7 + 0.3 * cheia), 30, '#4f5c34', { lw: 5 }); rrect(c, -56, -80, 112, 60, 12, '#5f6e3e', { lw: 4 }); line(c, [[-60, -120 * (0.7 + 0.3 * cheia)], [60, -120 * (0.7 + 0.3 * cheia)]], '#3a4428', 4);
  c.restore();
}

// ---------- celular em close: conversa (sem texto legível) ----------
export function telaMensagem(c, x, y, s, t, { msgs = 1, nova = 0, digitando = 0, brilho = 1, chamada = 0, vibra = 0 } = {}) {
  const v = vibra ? Math.sin(t * 70) * 5 * vibra : 0;
  c.save(); c.translate(x + v, y); c.scale(s, s);
  rrect(c, -300, -560, 600, 1120, 70, '#121218', { lw: 8 });
  c.save(); c.beginPath(); c.roundRect(-276, -536, 552, 1072, 52); c.clip();
  if (chamada > 0) {   // tela de chamada recebida
    vgrad(c, -276, -536, 552, 1072, [[0, '#2a3a5a'], [1, '#14182a']]);
    circle(c, 0, -230, 110, '#9a7ab8', { lw: 5 }); circle(c, 0, -258, 46, '#fbf7ef', { stroke: null }); shape(c, cc => { cc.arc(0, -262, 47, Math.PI * 1.02, Math.PI * 1.98); cc.closePath(); }, '#5a3420', { stroke: null }); rrect(c, -60, -210, 120, 70, 30, '#7a5a98', { stroke: null });
    for (let k = 0; k < 3; k++) { const u = ((t * 0.8 + k / 3) % 1); circle(c, 0, -230, 110 + u * 120, null, { stroke: 'rgba(255,255,255,' + (0.4 * (1 - u)) + ')', lw: 4 }); }
    rrect(c, -110, -70, 220, 22, 11, 'rgba(255,255,255,0.5)', { stroke: null });
    circle(c, -140, 330, 56, '#e2473a', { stroke: null }); circle(c, 140, 330 - Math.abs(Math.sin(t * 5)) * 16, 56, '#35b868', { stroke: null });
    for (const [px, rot] of [[-140, 2.3], [140, 0]]) { c.save(); c.translate(px, px > 0 ? 330 - Math.abs(Math.sin(t * 5)) * 16 : 330); c.rotate(rot); rrect(c, -26, -10, 52, 20, 10, '#ffffff', { stroke: null }); c.restore(); }
  } else {
    vgrad(c, -276, -536, 552, 1072, [[0, '#e8e2d8'], [1, '#dcd4c8']]);
    for (let i = 0; i < 30; i++) { const r = rng(i); circle(c, -260 + r() * 520, -500 + r() * 1000, 10, '#d0c8bc', { stroke: null, alpha: 0.5 }); }
    rrect(c, -276, -536, 552, 130, 0, '#2a4a40', { stroke: null });
    circle(c, -180, -462, 38, '#9aa0aa', { stroke: null }); circle(c, -180, -474, 15, '#e8e8ec', { stroke: null }); rrect(c, -204, -456, 48, 26, 13, '#e8e8ec', { stroke: null });
    rrect(c, -120, -486, 170, 20, 10, 'rgba(255,255,255,0.8)', { stroke: null }); rrect(c, -120, -454, 100, 14, 7, 'rgba(255,255,255,0.45)', { stroke: null });
    const bolha = (y0, n, a, larg = 380) => { if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 30); rrect(c, -250, y0, larg, 40 + n * 34, 22, '#ffffff', { stroke: null }); for (let k = 0; k < n; k++) rrect(c, -224, y0 + 26 + k * 34, (k === n - 1 ? 0.55 : 0.92) * (larg - 50), 14, 7, '#b8bcc4', { stroke: null }); rrect(c, -250 + larg - 70, y0 + 16 + n * 34, 50, 10, 5, '#d8dce0', { stroke: null }); c.restore(); };
    if (msgs >= 1) bolha(-360, 3, Math.min(1, msgs));
    if (msgs >= 2) bolha(-140, 2, Math.min(1, msgs - 1), 420);
    if (digitando > 0) { rrect(c, -250, msgs >= 2 ? 20 : -200, 120, 60, 26, '#ffffff', { stroke: null, alpha: digitando }); for (let k = 0; k < 3; k++) circle(c, -220 + k * 30, (msgs >= 2 ? 50 : -170) - Math.abs(Math.sin(t * 6 + k)) * 6, 8, '#9aa0aa', { stroke: null, alpha: digitando }); }
    rrect(c, -276, 440, 552, 96, 0, '#f2f0ea', { stroke: null }); rrect(c, -250, 460, 420, 56, 28, '#ffffff', { stroke: null }); circle(c, 222, 488, 30, '#2a8a6a', { stroke: null });
    if (nova > 0) { c.save(); c.globalAlpha = nova; rrect(c, -260, -520, 520, 120, 26, 'rgba(250,250,252,0.97)', { lw: 3 }); circle(c, -200, -460, 30, '#35b868', { stroke: null }); rrect(c, -150, -484, 200, 18, 9, '#a8acb4', { stroke: null }); rrect(c, -150, -452, 320, 14, 7, '#c8ccd4', { stroke: null }); c.restore(); }
  }
  c.fillStyle = `rgba(0,0,0,${1 - brilho})`; c.fillRect(-276, -536, 552, 1072);
  c.restore();
  rrect(c, -60, -548, 120, 22, 11, '#121218', { stroke: null });
  c.restore();
}

// ---------- quartel (alojamento à noite) ----------
export const QL = { banco: 1560, janX: 760, janY: 940, janW: 380, janH: 420 };
function beliche(c, x, y) {
  for (const s of [-1, 1]) rrect(c, x + s * 170 - 10, y - 520, 20, 520, 4, '#4a5260', { lw: 4 });
  for (const yy of [y - 120, y - 400]) { rrect(c, x - 170, yy - 40, 340, 40, 8, '#5a6a42', { lw: 4 }); rrect(c, x - 160, yy - 64, 110, 30, 12, '#e8e4dc', { lw: 3 }); rrect(c, x - 40, yy - 52, 200, 18, 6, '#4a5a34', { stroke: null }); }
}
function armario(c, x, y, i) { rrect(c, x, y - 460, 130, 460, 4, '#6a7680', { lw: 4 }); for (let k = 0; k < 4; k++) line(c, [[x + 30, y - 420 + k * 10], [x + 100, y - 420 + k * 10]], '#4a5660', 3); rrect(c, x + 100, y - 250, 10, 40, 3, '#2a2e34', { stroke: null }); }
export function quartel(st, t, { desf = 1, ceu = 0, dia = 0, extra = null, celBanco = 0 } = {}) {
  camadaDesf(st, 0.85, 3 * desf, c => {
    vgrad(c, -1400, -200, 4200, CHAO + 200, [[0, '#7a8a7a'], [0.55, '#a8b0a0'], [1, '#8a9284']]);
    rrect(c, -1400, 1240, 4200, 460, 0, '#6a7a62', { stroke: null });
    const { janX: x, janY: y, janW: w, janH: h } = QL;
    rrect(c, x - 20, y - 20, w + 40, h + 40, 4, '#5a6258', { lw: 5 });
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); if (dia) vgrad(c, x, y, w, h, [[0, '#8ac8f0'], [1, '#e8f0d8']]); else { vgrad(c, x, y, w, h, [[0, '#060a1e'], [1, '#1a2450']]); estrelas(c, x, y, w, h, t, 40, 9);
    const sx = x + w * 0.66, sy = y + h * 0.28; glow(c, sx, sy, 120 + 60 * ceu, '#cfe0ff', 0.6 + 0.4 * ceu); sparkle(c, sx, sy, (22 + 14 * ceu) * (1 + 0.15 * Math.sin(t * 4)), '#ffffff', 1); }
    shape(c, cc => { cc.moveTo(x, y + h); cc.lineTo(x, y + h - 70); cc.quadraticCurveTo(x + w * 0.5, y + h - 120, x + w, y + h - 60); cc.lineTo(x + w, y + h); cc.closePath(); }, '#0a0e20', { stroke: null });
    if (!dia) for (let i = 0; i < 7; i++) circle(c, x + 30 + i * 52, y + h - 40, 3, LUZES[i % 5], { stroke: null });
    c.restore();
    for (let k = 0; k < 4; k++) line(c, [[x + k * w / 3, y], [x + k * w / 3, y + h]], '#3a4038', 6);
    beliche(c, -260, CHAO - 10); beliche(c, 260, CHAO - 10);
    for (let i = 0; i < 4; i++) armario(c, 1240 + i * 140, CHAO - 10, i);
    line(c, [[540, -200], [540, 380]], '#2a2a2a', 4); shape(c, cc => { cc.moveTo(490, 380); cc.lineTo(590, 380); cc.lineTo(570, 350); cc.lineTo(510, 350); cc.closePath(); }, '#3a3a34', { lw: 3 }); glow(c, 540, 400, 380, '#ffd890', 0.55); circle(c, 540, 392, 18, '#fff0c0', { stroke: null });
    // pequena guirlanda na parede, sozinha
    for (let i = 0; i < 9; i++) circle(c, 110 + Math.cos(i / 9 * TAU) * 40, 1060 + Math.sin(i / 9 * TAU) * 40, 14, '#2a6a3a', { stroke: null }); circle(c, 110, 1020, 9, '#d83a3a', { stroke: null });
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4200, 400, [[0, '#5a5e58'], [1, '#3a3e3a']]);
    for (let x = -1400; x < 2800; x += 200) line(c, [[x, CHAO], [x - 60, CHAO + 400]], 'rgba(0,0,0,0.2)', 3);
    rrect(c, 300, QL.banco, 480, 30, 6, '#8a6242', { lw: 5 }); for (const s of [330, 730]) rrect(c, s, QL.banco + 30, 20, CHAO - QL.banco - 20, 3, '#5a4030', { lw: 4 });
    if (celBanco) { rrect(c, 660, QL.banco - 8, 70, 10, 4, '#16161c', { stroke: null }); if (celBanco > 1) glow(c, 695, QL.banco - 10, 70, '#bfe0ff', 0.7 * Math.abs(Math.sin(t * 8))); }
    extra?.(c);
  });
}

// ---------- cozinha da mãe (noite) ----------
export function cozinha(st, t, { desf = 1, extra = null, atras = null } = {}) {
  camadaDesf(st, 0.85, 3 * desf, c => {
    vgrad(c, -1400, -200, 4200, CHAO + 200, [[0, '#e8d8b8'], [1, '#d8c4a0']]);
    for (let y = 1100; y < 1500; y += 50) for (let x = -1400; x < 2800; x += 50) rrect(c, x + ((y / 50) % 2) * 25, y, 46, 46, 2, '#f2ece0', { stroke: null });
    for (let i = 0; i < 5; i++) { rrect(c, -100 + i * 220, 500, 200, 300, 6, '#8a5a3a', { lw: 4 }); circle(c, -100 + i * 220 + 170, 650, 8, '#d8c090', { lw: 2 }); }
    rrect(c, -400, 1500, 2000, 40, 4, '#c8b8a0', { lw: 5 }); for (let i = 0; i < 6; i++) rrect(c, -380 + i * 300, 1540, 280, 160, 6, '#9a6a44', { lw: 4 });
    rrect(c, 1100, 700, 300, 340, 6, '#2a2a3a', { lw: 6 }); vgrad(c, 1110, 710, 280, 320, [[0, '#0a1030'], [1, '#2a2a5a']]); estrelas(c, 1110, 710, 280, 300, t, 20, 3);
    line(c, [[1250, 700], [1250, 1040]], '#e8dcc8', 8);
    line(c, [[540, -200], [540, 300]], '#2a2a2a', 4); ellipse(c, 540, 320, 90, 30, '#e8e0c8', { lw: 4 }); glow(c, 540, 360, 500, '#ffd890', 0.5);
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4200, 400, [[0, '#a89070'], [1, '#8a7458']]);
    for (let x = -1400; x < 2800; x += 120) for (let y = CHAO; y < CHAO + 400; y += 120) rrect(c, x + ((y / 120) % 2) * 60, y, 116, 116, 2, null, { stroke: 'rgba(0,0,0,0.12)', lw: 3 });
    atras?.(c); rrect(c, 120, 1480, 480, 30, 6, '#c8a070', { lw: 5 }); for (const x of [150, 550]) rrect(c, x, 1510, 20, CHAO - 1510, 3, '#8a6242', { lw: 4 });   // mesa
    extra?.(c);
  });
}

// ---------- sala de casa (noite de Natal) ----------
export const SALA = { aparX: 300, aparY: 1440, arvX: 1450, portaX: -560, janX: 820, janY: 900, janW: 320, janH: 440 };
export function sala(st, t, { desf = 1, porta = 0, foto2 = 0, bike = 0, velaOn = 1, fita = true, ceu = 0, extra = null, frente = null } = {}) {
  camadaDesf(st, 0.85, 2.5 * desf, c => {
    vgrad(c, -1600, -200, 4600, CHAO + 200, [[0, '#c8a888'], [1, '#b89878']]);
    for (let x = -1600; x < 3000; x += 80) line(c, [[x, -200], [x, CHAO]], 'rgba(255,255,255,0.05)', 30);
    rrect(c, -1600, CHAO - 60, 4600, 60, 0, '#8a6a4a', { stroke: null });
    const { janX: x, janY: y, janW: w, janH: h } = SALA;
    rrect(c, x - 20, y - 20, w + 40, h + 40, 4, '#e8dcc8', { lw: 5 });
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); vgrad(c, x, y, w, h, [[0, '#060a20'], [1, '#22285a']]); estrelas(c, x, y, w, h, t, 30, 5); const sx = x + w * 0.62, sy = y + h * 0.26; glow(c, sx, sy, 140 + 80 * ceu, '#cfe0ff', 0.8); sparkle(c, sx, sy, (24 + 14 * ceu) * (1 + 0.15 * Math.sin(t * 4)), '#ffffff', 1); c.restore();
    line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#e8dcc8', 10); line(c, [[x, y + h * 0.5], [x + w, y + h * 0.5]], '#e8dcc8', 10);
    cordaLuzes(c, x - 30, y - 30, x + w + 30, y - 30, t, 12, 30, 1);
    // porta de entrada
    const px = SALA.portaX; rrect(c, px - 150, 920, 300, CHAO - 920, 4, '#e8dcc8', { lw: 6 });
    c.save(); c.beginPath(); c.rect(px - 130, 940, 260, CHAO - 940); c.clip(); vgrad(c, px - 130, 940, 260, CHAO - 940, [[0, '#0a1030'], [1, '#1a2040']]); estrelas(c, px - 130, 940, 260, 300, t, 12, 8); const pw = 260 * (1 - porta * 0.85); rrect(c, px - 130, 940, pw, CHAO - 940, 2, '#7a5236', { lw: 5 }); circle(c, px - 130 + pw - 30, 1330, 10, '#d8c090', { lw: 3 }); c.restore();
    // quadros na parede
    fotoFamilia(c, 300, 1060, 0.9, 0); rrect(c, -40, 1000, 140, 110, 4, '#4a3a2a', { lw: 4 });
    // sofá
    rrect(c, -1250, 1380, 520, 200, 40, '#6a5a7a', { lw: 6 }); rrect(c, -1280, 1500, 580, 150, 30, '#7a6a8a', { lw: 6 });
  });
  st.mundo(c => {
    vgrad(c, -1600, CHAO, 4600, 800, [[0, '#8a6a4a'], [1, '#5a4030']]);
    for (let x = -1600; x < 3000; x += 160) line(c, [[x, CHAO], [x - 70, CHAO + 400]], 'rgba(40,20,10,0.25)', 4);
    ellipse(c, 700, CHAO + 110, 480, 70, '#8a3a3a', { stroke: null, alpha: 0.7 });
    // aparador com a foto do pai e a vela
    const { aparX: ax, aparY: ay } = SALA;
    rrect(c, ax - 170, ay, 340, 26, 4, '#6a4a34', { lw: 5 }); for (const s of [-1, 1]) rrect(c, ax + s * 140 - 10, ay + 26, 20, CHAO - ay - 26, 3, '#5a3a24', { lw: 4 });
    rrect(c, ax - 150, ay - 6, 300, 8, 2, '#f2ece0', { stroke: null });
    fotoPai(c, ax - 40, ay, 0.8, { fita }); if (velaOn) vela(c, ax + 90, ay, 0.8, t);
    // árvore de Natal com presentes
    arvoreNatal(c, SALA.arvX, CHAO + 10, 1.75, t, 1);
    for (const [dx, w, h, cor] of [[-150, 90, 70, '#d83a3a'], [-50, 70, 90, '#3a6ab0'], [130, 100, 60, '#e0b040']]) { rrect(c, SALA.arvX + dx - w / 2, CHAO + 10 - h, w, h, 4, cor, { lw: 4 }); rrect(c, SALA.arvX + dx - 6, CHAO + 10 - h, 12, h, 0, '#f6f2ea', { stroke: null }); }
    if (foto2 > 0) { c.save(); c.globalAlpha = foto2; fotoPai(c, SALA.arvX - 250, CHAO + 10, 0.75, { fita: false }); c.restore(); }
    if (bike > 0) { c.save(); c.globalAlpha = bike; bicicleta(c, SALA.arvX + 330, CHAO + 10, 0, { cor: '#8a3a2a', s: 1.1, flip: -1 }); c.restore(); }
    extra?.(c);
  });
  if (frente) camadaDesf(st, 1.3, 10 * desf, frente);
}

// ---------- garagem ----------
export const GAR = { banq: 1560, bikeX: 860 };
export function garagem(st, t, { desf = 1, dia = 0, extra = null, bikeVirada = false, semBike = false, envelope = 0 } = {}) {
  camadaDesf(st, 0.85, 3 * desf, c => {
    vgrad(c, -1400, -200, 4200, CHAO + 200, [[0, mix('#8a8078', '#d8c8a8', dia)], [1, mix('#6a625a', '#c8b898', dia)]]);
    for (let x = -1400; x < 2800; x += 60) line(c, [[x, 300], [x, CHAO]], 'rgba(0,0,0,0.06)', 4);
    rrect(c, -340, 700, 520, 320, 4, '#b89a6a', { lw: 5 });   // painel de ferramentas
    for (let i = 0; i < 7; i++) { const x = -300 + i * 70; line(c, [[x, 740], [x, 760]], '#3a3a3a', 3); if (i % 2) { line(c, [[x, 760], [x, 880]], '#9a9aa4', 10); circle(c, x, 760, 14, null, { stroke: '#9a9aa4', lw: 8 }); } else rrect(c, x - 10, 760, 20, 110, 4, ['#d83a3a', '#3a6ab0', '#e0b040'][i % 3], { lw: 3 }); }
    rrect(c, -400, 1420, 640, 30, 4, '#8a6242', { lw: 5 }); for (const x of [-380, 200]) rrect(c, x, 1450, 22, CHAO - 1450, 3, '#6a4a34', { lw: 4 });   // bancada
    rrect(c, 1100, 560, 360, 300, 6, '#5a5048', { lw: 5 }); vgrad(c, 1110, 570, 340, 280, dia ? [[0, '#bfe4ff'], [1, '#fff2c8']] : [[0, '#0a1030'], [1, '#22285a']]);
    line(c, [[540, -200], [540, 330]], '#2a2a2a', 4); circle(c, 540, 350, 24, '#fff0c0', { lw: 3 }); glow(c, 540, 380, 520, '#ffd08a', 0.7 - dia * 0.4);
    for (let i = 0; i < 4; i++) rrect(c, 1500 + (i % 2) * 120, 1500 - Math.floor(i / 2) * 120, 110, 110, 4, '#c89a5a', { lw: 4 });
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4200, 400, [[0, '#7a746c'], [1, '#5a544c']]);
    ellipse(c, 300, CHAO + 120, 200, 30, 'rgba(40,30,20,0.3)', { stroke: null });
    if (!semBike) { if (bikeVirada) { c.save(); c.translate(GAR.bikeX, CHAO - 250); c.scale(1, -1); bicicleta(c, 0, 0, t, { gira: t * 5, cor: '#d83a3a', s: 1.15 }); c.restore(); } else bicicleta(c, GAR.bikeX, CHAO + 10, 0, { cor: dia ? '#d83a3a' : '#8a3a2a', s: 1.15 }); }
    if (envelope > 0) { c.save(); c.globalAlpha = envelope; c.translate(GAR.bikeX - 55, CHAO - 196); c.rotate(-0.12); rrect(c, -46, -30, 92, 60, 4, '#f4ead4', { lw: 4 }); poly(c, [[-46, -30], [0, 4], [46, -30]], null, { lw: 3 }); circle(c, 0, 4, 9, '#b83a32', { stroke: null }); c.restore(); }
    extra?.(c);
  });
}

// ---------- estrada à noite (viagem de volta) ----------
export function estrada(st, t, { extra = null } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, '#060a1e'], [0.7, '#1a2450'], [1, '#3a3060']]); estrelas(c, -1500, -800, 4000, 1800, t, 140, 2); });
  camadaDesf(st, 0.2, 4, c => { shape(c, cc => { cc.moveTo(-3000, 1300); for (let x = -3000; x <= 6000; x += 300) cc.lineTo(x, 1200 + Math.sin(x * 0.002) * 120); cc.lineTo(6000, 2400); cc.lineTo(-3000, 2400); cc.closePath(); }, '#0c1024', { stroke: null }); const r = rng(5); for (let i = 0; i < 60; i++) circle(c, -3000 + r() * 9000, 1260 + r() * 200, 3, '#ffc870', { stroke: null }); });
  st.mundo(c => {
    vgrad(c, -20000, 1500, 60000, 600, [[0, '#2a2a34'], [1, '#1a1a22']]);
    for (let x = Math.floor((st.cam.x - 3000) / 300) * 300; x < st.cam.x + 3000; x += 300) rrect(c, x, 1640, 150, 12, 3, '#d8d0a0', { stroke: null });
    for (let x = Math.floor((st.cam.x - 3000) / 900) * 900; x < st.cam.x + 3000; x += 900) { line(c, [[x, 1500], [x, 1000]], '#3a3a44', 10); glow(c, x + 60, 1000, 200, '#ffb860', 0.5); circle(c, x + 60, 1000, 12, '#ffe0a0', { stroke: null }); line(c, [[x, 1000], [x + 60, 990]], '#3a3a44', 8); }
    extra?.(c);
  });
}
export function onibusLado(c, x, y, t, rosto = null) {
  c.save(); c.translate(x, y + Math.sin(t * 9) * 2);
  rrect(c, -520, -330, 1040, 300, 30, '#e8e4dc', { lw: 7 }); rrect(c, -520, -110, 1040, 40, 0, '#2a6ab0', { stroke: null });
  for (let i = 0; i < 7; i++) { const wx = -470 + i * 135; rrect(c, wx, -300, 115, 130, 10, '#1a2238', { lw: 4 }); glow(c, wx + 57, -235, 80, '#ffd890', 0.25); }
  if (rosto) rosto(c);
  for (let i = 0; i < 7; i++) { const wx = -470 + i * 135; c.save(); c.globalAlpha = 0.18; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(wx + 20, -300); c.lineTo(wx + 50, -300); c.lineTo(wx + 10, -170); c.lineTo(wx - 20, -170); c.fill(); c.restore(); }
  rrect(c, 420, -300, 90, 200, 8, '#1a2238', { lw: 4 }); glow(c, 520, -60, 120, '#fff0c0', 0.8);
  for (const wx of [-330, 330]) { circle(c, wx, -20, 60, '#1a1a1e', { lw: 5 }); circle(c, wx, -20, 24, '#9a9aa4', { lw: 3 }); line(c, [[wx, -20], [wx + Math.cos(t * 12) * 22, -20 + Math.sin(t * 12) * 22]], '#5a5a62', 4); }
  c.restore();
}
// luz fria/quente/memória
export function noite(st, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = k; c.fillStyle = '#5a68a8'; c.fillRect(0, 0, W, H); c.restore(); }
export function quente(st, k = 1, [x, y] = [W / 2, H / 2]) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.5 * k; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35 * k; const g = c.createRadialGradient(x, y, 0, x, y, 700); g.addColorStop(0, '#ffc070'); g.addColorStop(1, 'rgba(255,192,112,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
export function memoria(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.55 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.3 * a; c.fillStyle = '#e0b070'; c.fillRect(0, 0, W, H); c.restore(); const g = c.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.65); g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(1, `rgba(255,225,170,${0.8 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function luzVela(st, x, y, k = 1, t = 0) { if (k <= 0.01) return; const c = st.c, f = 1 + 0.05 * Math.sin(t * 11); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, 650 * f); g.addColorStop(0, `rgba(255,180,90,${0.5 * k})`); g.addColorStop(1, 'rgba(255,180,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
