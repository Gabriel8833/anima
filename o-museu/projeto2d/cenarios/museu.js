// O SEGURANÇA DO MUSEU — museu antigo (fachada, galerias, ala egípcia, Sala 17), sala de monitoramento,
// objetos (rádio, lanterna, crachá, chaves, folha de regras), câmeras de segurança, arquivo antigo e tela final.
import { clamp, lerp, TAU, rng, mix, easeOut, easeBack, easeInOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, limb, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = globalThis.location?.search.includes('hz=1') ? 1920 : 1080, H = globalThis.location?.search.includes('hz=1') ? 1080 : 1920, CHAO = 1700;
const NOITE = '#0a0e1a';

// ---------- utilidades ----------
export function telaDe(st, x, y) { const k = st.cam; return [W / 2 + (x - k.x) * k.zoom + k.shk[0] * 12, H / 2 + (y - k.y) * k.zoom + k.shk[1] * 12]; }
const pool = new Map();
function off(st, k = 0) { const key = k; let o = pool.get(key); const w = W * st.scale, h = H * st.scale; if (!o || o.width !== w) { o = document.createElement('canvas'); o.width = w; o.height = h; pool.set(key, o); } return o; }
export function textoT(c, s, x, y, { size = 40, cor = '#fff', peso = 800, fonte = '"Inter", sans-serif', alinhar = 'center', contorno = null, lw = 6, rot = 0, sombra = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${peso} ${size}px ${fonte}`; c.textAlign = alinhar; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (sombra) { c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = sombra; }
  if (contorno) { c.lineWidth = lw; c.strokeStyle = contorno; c.strokeText(s, 0, 0); }
  c.shadowColor = 'transparent'; c.fillStyle = cor; c.fillText(s, 0, 0); c.restore();
}

// ---------- relógio analógico (sem números) ----------
export function relogio(c, x, y, r, h, m, s = 0, { moldura = '#2a2026', fundo = '#f4efe2', luz = 1 } = {}) {
  circle(c, x, y, r, moldura, { lw: 6 }); circle(c, x, y, r * 0.86, fundo, { lw: 3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[x + Math.sin(a) * r * 0.7, y - Math.cos(a) * r * 0.7], [x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8]], '#2a2026', i % 3 ? 3 : 7); }
  const ah = ((h % 12) + m / 60) / 12 * TAU, am = (m + s / 60) / 60 * TAU, as = s / 60 * TAU;
  line(c, [[x, y], [x + Math.sin(ah) * r * 0.45, y - Math.cos(ah) * r * 0.45]], '#1a1418', r * 0.09);
  line(c, [[x, y], [x + Math.sin(am) * r * 0.68, y - Math.cos(am) * r * 0.68]], '#1a1418', r * 0.06);
  line(c, [[x - Math.sin(as) * r * 0.15, y + Math.cos(as) * r * 0.15], [x + Math.sin(as) * r * 0.74, y - Math.cos(as) * r * 0.74]], '#c8282a', r * 0.025);
  circle(c, x, y, r * 0.06, '#1a1418', { stroke: null });
  ellipse(c, x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.12, `rgba(255,255,255,${0.25 * luz})`, { stroke: null }, -0.5);
}

// ---------- objetos ----------
export function radioObj(c, x, y, s = 1, t = 0, { led = 0, ondas = 0, rot = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, 30, -210, 14, 80, 6, '#1a1a20', { lw: 4 });
  rrect(c, -50, -140, 100, 180, 16, '#24262e', { lw: 5 }); rrect(c, -38, -124, 76, 46, 6, led > 0 ? mix('#2a3a2a', '#8af0a0', led) : '#2a3a2a', { lw: 3 });
  for (let i = 0; i < 4; i++) line(c, [[-34, -50 + i * 16], [34, -50 + i * 16]], '#0e0e12', 6);
  circle(c, -24, -154, 10, '#3a3a44', { lw: 3 }); circle(c, 10, -154, 8, '#3a3a44', { lw: 3 });
  circle(c, 30, -110, 6, led > 0.5 ? '#ff4040' : '#5a2020', { stroke: null });
  if (led > 0.5) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 30, -110, 40, '#ff4040', 0.8); glow(c, 0, -100, 90, '#8af0a0', 0.4 * led); c.restore(); }
  c.restore();
  if (ondas > 0.01) { c.save(); c.globalAlpha *= ondas; for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1, rr = (40 + u * 160) * s; c.globalAlpha = ondas * (1 - u); c.strokeStyle = '#a8f0c0'; c.lineWidth = 5 * s; c.beginPath(); c.arc(x, y - 60 * s, rr, -0.7, 0.7); c.stroke(); c.beginPath(); c.arc(x, y - 60 * s, rr, Math.PI - 0.7, Math.PI + 0.7); c.stroke(); } c.restore(); }
}
export function lanternaObj(c, x, y, s = 1, ang = 0, acesa = 0) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  rrect(c, -16, -20, 130, 40, 10, '#2a2a30', { lw: 4 }); shape(c, cc => { cc.moveTo(110, -26); cc.lineTo(150, -36); cc.lineTo(150, 36); cc.lineTo(110, 26); cc.closePath(); }, '#3a3a44', { lw: 4 });
  ellipse(c, 150, 0, 8, 34, acesa ? '#fff8d8' : '#8a8a90', { lw: 3 }); rrect(c, 30, -26, 24, 10, 3, '#c8282a', { lw: 2 });
  for (let k = 0; k < 4; k++) line(c, [[0 + k * 18, -18], [0 + k * 18, 18]], 'rgba(0,0,0,0.3)', 3);
  c.restore();
}
export function crachaObj(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); line(c, [[0, -170], [0, -70]], '#2a5ab0', 10); rrect(c, -80, -80, 160, 210, 12, '#f2f2ee', { lw: 5 }); rrect(c, -60, -56, 70, 84, 6, '#9aa6b8', { lw: 3 }); circle(c, -25, -26, 22, '#fbf7ef', { lw: 3 }); shape(c, cc => { cc.arc(-25, -34, 23, Math.PI, TAU); cc.closePath(); }, '#16141a', { lw: 2 }); for (let k = 0; k < 4; k++) line(c, [[-60, 50 + k * 18], [k % 2 ? 30 : 60, 50 + k * 18]], '#5a6a8a', 6); rrect(c, 22, -56, 40, 40, 6, '#1e2a48', { stroke: null }); c.restore(); }
export function chavesObj(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 34, null, { stroke: '#c8ccd2', lw: 8 }); for (let i = 0; i < 4; i++) { c.save(); c.rotate(-0.6 + i * 0.4 + Math.sin(t * 6 + i) * 0.08); c.translate(0, 34); const cor = i % 2 ? '#d8b84a' : '#b8bcc6'; circle(c, 0, 22, 18, cor, { lw: 4 }); rrect(c, -6, 36, 12, 90, 3, cor, { lw: 3 }); rrect(c, 4, 100, 16, 8, 2, cor, { lw: 2 }); rrect(c, 4, 84, 12, 8, 2, cor, { lw: 2 }); c.restore(); } c.restore(); }
export function caneca(c, x, y, s = 1, t = 0, vapor = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => cc.arc(44, -50, 20, -1.3, 1.3), null, { lw: 8 }); rrect(c, -44, -100, 88, 100, 12, '#c8d4e0', { lw: 5 }); ellipse(c, 0, -98, 40, 9, '#4a2a18', { lw: 3 }); c.restore();
  if (vapor > 0) { c.save(); c.globalAlpha *= vapor * 0.5; for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; line(c, [[x + (i - 1) * 16 * s, y - 110 * s - u * 120 * s], [x + (i - 1) * 16 * s + Math.sin(t * 3 + i) * 12, y - 140 * s - u * 120 * s]], `rgba(255,255,255,${1 - u})`, 6 * s); } c.restore(); } }
// folha com três regras: só pictogramas (ala egípcia + meia-noite / ouvido + boca riscada / estátua + mão riscada)
export function folhaRegras(c, x, y, s = 1, t = 0, { destaque = -1, rot = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shape(c, cc => cc.rect(-230, -320, 460, 640), '#efe6cc', { lw: 5 }); vgrad(c, -230, -320, 460, 640, [[0, 'rgba(255,255,255,0.2)'], [1, 'rgba(120,90,40,0.18)']]);
  rrect(c, -170, -290, 340, 30, 6, '#3a2a20', { stroke: null });
  for (let i = 0; i < 3; i++) {
    const y0 = -210 + i * 180, on = destaque === i;
    if (on) { c.save(); c.globalAlpha = 0.35 + 0.15 * Math.sin(t * 6); rrect(c, -215, y0 - 20, 430, 160, 10, '#f4d03a', { stroke: null }); c.restore(); }
    for (let k = 0; k <= i; k++) circle(c, -190 + k * 22, y0 + 10, 8, '#3a2a20', { stroke: null });
    c.save(); c.translate(-110, y0 + 60);
    if (i === 0) { poly(c, [[-44, 40], [0, -40], [44, 40]], '#d8b060', { lw: 4 }); relogio(c, 74, -6, 34, 12, 0, 0, { fundo: '#f8f2e0' }); }
    else if (i === 1) { shape(c, cc => { cc.moveTo(-10, -40); cc.quadraticCurveTo(30, -44, 30, 0); cc.quadraticCurveTo(30, 30, 0, 40); }, null, { lw: 7 }); for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(-30, 0, 18 + k * 14, Math.PI * 0.7, Math.PI * 1.3); c.strokeStyle = '#3a2a20'; c.lineWidth = 4; c.stroke(); } ellipse(c, 80, 0, 30, 18, '#c84a5a', { lw: 4 }); line(c, [[44, -34], [116, 34]], '#c8282a', 9); }
    else { rrect(c, -30, -46, 60, 90, 18, '#c8b890', { lw: 4 }); circle(c, 0, -60, 20, '#c8b890', { lw: 4 }); shape(c, cc => { cc.moveTo(60, 30); cc.lineTo(80, -20); cc.lineTo(100, 30); }, null, { lw: 6 }); line(c, [[50, -34], [118, 34]], '#c8282a', 9); }
    c.restore();
    for (let k = 0; k < 3; k++) line(c, [[40, y0 + 20 + k * 34], [200 - k * 30, y0 + 20 + k * 34]], 'rgba(58,42,32,0.55)', 7);
  }
  c.restore();
}

// ---------- peças do acervo ----------
// estátua egípcia de uma mulher; vira: -1 olhando para a esquerda (perfil), 0 de frente, 1 para a direita
export function estatua(c, x, y, s = 1, { vira = -1, olho = 0, t = 0, brilhoOlho = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -120, -60, 240, 60, 6, '#8a7a60', { lw: 5 }); rrect(c, -100, -110, 200, 54, 6, '#9a8a6a', { lw: 5 });
  const pedra = '#c8a874', pedraE = '#a88a58';
  shape(c, cc => { cc.moveTo(-60, -110); cc.lineTo(-70, -520); cc.quadraticCurveTo(0, -560, 70, -520); cc.lineTo(60, -110); cc.closePath(); }, pedra, { lw: 5 });
  shape(c, cc => { cc.moveTo(10, -540); cc.lineTo(70, -520); cc.lineTo(60, -110); cc.lineTo(20, -110); cc.closePath(); }, 'rgba(0,0,0,0.12)', { stroke: null });
  for (let k = 0; k < 4; k++) line(c, [[-50 + k * 4, -460 + k * 90], [50 - k * 4, -460 + k * 90]], 'rgba(90,60,30,0.3)', 4);
  rrect(c, -78, -560, 156, 40, 12, '#3a6aa8', { lw: 4 }); for (let k = 0; k < 5; k++) line(c, [[-74 + k * 34, -556], [-74 + k * 34, -524]], '#d8b84a', 6);
  for (const sd of [-1, 1]) limb(c, [[sd * 62, -520], [sd * 70, -400], [sd * 20, -330]], 28, pedraE);
  // cabeça (gira)
  c.save(); c.translate(0, -620);
  const v = clamp(vira, -1, 1), dx = v * 28;
  shape(c, cc => { cc.moveTo(-96, -30); cc.quadraticCurveTo(-100, -120, 0, -124); cc.quadraticCurveTo(100, -120, 96, -30); cc.lineTo(104, 90); cc.lineTo(-104, 90); cc.closePath(); }, '#2a3a6a', { lw: 5 });
  for (let k = 0; k < 6; k++) line(c, [[-100 + k * 2, -40 + k * 22], [100 - k * 2, -40 + k * 22]], '#d8b84a', 5);
  ellipse(c, dx * 0.4, 4, 68 - Math.abs(v) * 10, 84, pedra, { lw: 5 });
  // olhos com delineado
  const ab = 1 - Math.abs(v) * 0.55;
  for (const sd of [-1, 1]) { const ex = dx + sd * 26 * ab, ey = -6; if (Math.abs(v) > 0.7 && sd === -Math.sign(v)) continue;
    ellipse(c, ex, ey, 15 * ab + 4, 8, '#f2ecd8', { lw: 3 }); circle(c, ex + v * 6 + olho * 5, ey, 5.5, '#1a1418', { stroke: null });
    if (brilhoOlho > 0) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, ex + v * 6, ey, 30, '#ffd870', brilhoOlho); c.restore(); }
    line(c, [[ex - 16 * ab - 4, ey], [ex + 18 * ab + 8, ey - 2], [ex + 24 * ab + 10, ey + 6]], '#1a1418', 4); line(c, [[ex - 14, ey - 18], [ex + 14, ey - 20]], '#3a2a20', 5); }
  shape(c, cc => { cc.moveTo(dx * 1.2, -2); cc.lineTo(dx * 1.45 + v * 10, 30); cc.lineTo(dx * 1.2 - 6, 34); }, null, { stroke: '#7a5a34', lw: 4 });
  line(c, [[dx * 1.1 - 14, 54], [dx * 1.1 + 14, 54]], '#7a4a34', 5);
  rrect(c, -64 + dx * 0.4, 80, 128, 30, 8, '#d8b84a', { lw: 4 });
  c.restore();
  c.restore();
}
export function sarcofago(c, x, y, s = 1, abre = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -110, -60, 220, 60, 6, '#5a4a3a', { lw: 5 });
  shape(c, cc => { cc.moveTo(-80, -60); cc.lineTo(-100, -420); cc.quadraticCurveTo(-90, -540, 0, -560); cc.quadraticCurveTo(90, -540, 100, -420); cc.lineTo(80, -60); cc.closePath(); }, '#1a1418', { lw: 5 });
  c.save(); c.translate(abre * 40, 0); c.rotate(abre * 0.05);
  shape(c, cc => { cc.moveTo(-80, -60); cc.lineTo(-100, -420); cc.quadraticCurveTo(-90, -540, 0, -560); cc.quadraticCurveTo(90, -540, 100, -420); cc.lineTo(80, -60); cc.closePath(); }, '#d8a840', { lw: 5 });
  ellipse(c, 0, -450, 56, 70, '#e8c070', { lw: 4 }); for (const sd of [-1, 1]) { ellipse(c, sd * 20, -460, 10, 5, '#f2ecd8', { lw: 3 }); circle(c, sd * 20, -460, 4, '#1a1418', { stroke: null }); line(c, [[sd * 20 - 14, -460], [sd * 20 + 18, -462]], '#1a1418', 3); }
  for (let k = 0; k < 6; k++) { rrect(c, -80 + k * 2, -360 + k * 50, 160 - k * 4, 26, 4, k % 2 ? '#2a5aa0' : '#c84a2a', { lw: 3 }); }
  for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) circle(c, -48 + j * 32, -140 + k * 28, 5, '#2a2018', { stroke: null });
  c.restore(); c.restore();
}
export function vasoAntigo(c, x, y, s = 1, cor = '#b8602a') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-30, 0); cc.quadraticCurveTo(-70, -80, -30, -150); cc.lineTo(-22, -180); cc.lineTo(22, -180); cc.lineTo(30, -150); cc.quadraticCurveTo(70, -80, 30, 0); cc.closePath(); }, cor, { lw: 5 }); line(c, [[-48, -90], [48, -90]], '#1a1418', 8); line(c, [[-40, -120], [40, -120]], '#e8c070', 5); c.restore(); }
export function glifos(c, x, y, w, h, seed = 1) { rrect(c, x, y, w, h, 4, '#c8a874', { lw: 5 }); const r = rng(seed); for (let j = 0; j < Math.floor(h / 70); j++) for (let i = 0; i < Math.floor(w / 60); i++) { const gx = x + 30 + i * 60, gy = y + 36 + j * 70, k = Math.floor(r() * 5); c.save(); c.translate(gx, gy); if (k === 0) ellipse(c, 0, 0, 16, 9, null, { stroke: '#5a3a20', lw: 4 }); else if (k === 1) line(c, [[-12, 14], [0, -14], [12, 14]], '#5a3a20', 4); else if (k === 2) { circle(c, 0, -6, 7, null, { stroke: '#5a3a20', lw: 4 }); line(c, [[0, 1], [0, 16]], '#5a3a20', 4); } else if (k === 3) line(c, [[-14, 0], [14, 0], [8, -8]], '#5a3a20', 4); else shape(c, cc => { cc.moveTo(-12, 12); cc.quadraticCurveTo(0, -20, 12, 12); }, null, { stroke: '#5a3a20', lw: 4 }); c.restore(); } }
export function armadura(c, x, y, s = 1, { brilho = 1, cabeca = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -90, -40, 180, 40, 6, '#3a3030', { lw: 5 }); const aco = '#a8aeb8', acoE = '#7a808c';
  for (const sd of [-1, 1]) { limb(c, [[sd * 30, -330], [sd * 34, -180], [sd * 32, -50]], 40, acoE); ellipse(c, sd * 34, -180, 26, 22, aco, { lw: 4 }); rrect(c, sd * 32 - 30, -60, 60, 26, 8, aco, { lw: 4 }); }
  shape(c, cc => { cc.moveTo(-80, -560); cc.lineTo(80, -560); cc.lineTo(64, -330); cc.lineTo(-64, -330); cc.closePath(); }, aco, { lw: 5 });
  line(c, [[0, -556], [0, -340]], acoE, 5); for (const sd of [-1, 1]) { ellipse(c, sd * 100, -540, 50, 36, aco, { lw: 5 }); limb(c, [[sd * 100, -520], [sd * 112, -400], [sd * 90, -300]], 34, acoE); circle(c, sd * 90, -296, 20, acoE, { lw: 4 }); }
  line(c, [[110, -300], [110, -760]], '#5a4a3a', 10); poly(c, [[110, -800], [130, -740], [90, -740]], '#c8ccd2', { lw: 4 });
  c.save(); c.translate(0, -640); c.rotate(cabeca);
  shape(c, cc => { cc.moveTo(-60, 70); cc.lineTo(-64, -40); cc.quadraticCurveTo(0, -110, 64, -40); cc.lineTo(60, 70); cc.closePath(); }, aco, { lw: 5 });
  rrect(c, -50, -14, 100, 16, 4, '#121216', { stroke: null }); for (let k = 0; k < 5; k++) line(c, [[-30 + k * 15, 14], [-30 + k * 15, 40]], '#121216', 4);
  shape(c, cc => { cc.moveTo(0, -84); cc.quadraticCurveTo(30, -140, 70, -130); }, null, { stroke: '#a8282a', lw: 14 });
  c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.5 * brilho; ellipse(c, -40, -480, 14, 60, '#ffffff', { stroke: null }); c.restore();
  c.restore();
}
export function quadro(c, x, y, w, h, tipo = 0, { moldura = '#b8902a', escuro = 0, olhos = 0 } = {}) {
  rrect(c, x - 26, y - 26, w + 52, h + 52, 6, moldura, { lw: 5 }); rrect(c, x - 12, y - 12, w + 24, h + 24, 4, mix(moldura, '#000', 0.3), { lw: 3 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (tipo === 0) { vgrad(c, x, y, w, h, [[0, '#6a8ab8'], [0.6, '#e8c890'], [1, '#4a6a3a']]); shape(c, cc => { cc.moveTo(x, y + h * 0.7); cc.quadraticCurveTo(x + w * 0.3, y + h * 0.45, x + w * 0.55, y + h * 0.62); cc.quadraticCurveTo(x + w * 0.8, y + h * 0.5, x + w, y + h * 0.66); cc.lineTo(x + w, y + h); cc.lineTo(x, y + h); cc.closePath(); }, '#3a5a2a', { stroke: null }); circle(c, x + w * 0.75, y + h * 0.25, w * 0.08, '#fff2c8', { stroke: null }); }
  else if (tipo === 1) { vgrad(c, x, y, w, h, [[0, '#3a2a20'], [1, '#1a1410']]); ellipse(c, x + w / 2, y + h * 0.42, w * 0.24, h * 0.22, '#e8d0b0', { stroke: null }); shape(c, cc => { cc.moveTo(x + w * 0.15, y + h); cc.quadraticCurveTo(x + w * 0.5, y + h * 0.55, x + w * 0.85, y + h); cc.closePath(); }, '#2a2430', { stroke: null }); shape(c, cc => { cc.ellipse(x + w / 2, y + h * 0.32, w * 0.26, h * 0.16, 0, Math.PI, TAU); }, '#3a2418', { stroke: null });
    for (const sd of [-1, 1]) { circle(c, x + w / 2 + sd * w * 0.08 + olhos * 4, y + h * 0.42, w * 0.02, '#1a1418', { stroke: null }); } }
  else if (tipo === 2) { vgrad(c, x, y, w, h, [[0, '#1a2a4a'], [1, '#4a3a5a']]); for (let k = 0; k < 4; k++) shape(c, cc => { cc.moveTo(x, y + h * (0.5 + k * 0.12)); cc.quadraticCurveTo(x + w / 2, y + h * (0.38 + k * 0.12), x + w, y + h * (0.52 + k * 0.12)); cc.lineTo(x + w, y + h); cc.lineTo(x, y + h); cc.closePath(); }, `rgba(${40 + k * 30},${60 + k * 20},${120 - k * 10},0.6)`, { stroke: null }); poly(c, [[x + w * 0.4, y + h * 0.7], [x + w * 0.5, y + h * 0.35], [x + w * 0.6, y + h * 0.7]], '#3a2a20', { stroke: null }); }
  else { vgrad(c, x, y, w, h, [[0, '#c8a060'], [1, '#6a3a20']]); for (let k = 0; k < 5; k++) circle(c, x + w * (0.2 + k * 0.15), y + h * (0.5 + Math.sin(k) * 0.15), w * 0.07, ['#c82a2a', '#e8c040', '#f2f2ea', '#c84a8a', '#e87a2a'][k], { stroke: null }); }
  if (escuro > 0) { c.fillStyle = `rgba(0,0,0,${escuro})`; c.fillRect(x, y, w, h); }
  c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.18 * (1 - escuro); line(c, [[x + w * 0.1, y + h * 0.1], [x + w * 0.4, y]], '#ffffff', 20); c.restore();
}
export function dinossauro(c, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); const osso = '#e8dcc0';
  for (const sd of [-1, 1]) { limb(c, [[sd * 120 - 40, -560], [sd * 150 - 40, -300], [sd * 110 - 40, -30]], 34, osso); ellipse(c, sd * 110 - 60, -20, 50, 18, osso, { lw: 4 }); }
  line(c, [[-380, -720], [-140, -620], [200, -600], [480, -660], [760, -520], [980, -380]], OUT, 46); line(c, [[-380, -720], [-140, -620], [200, -600], [480, -660], [760, -520], [980, -380]], osso, 34);
  for (let k = 0; k < 9; k++) { const px = -120 + k * 48; shape(c, cc => { cc.moveTo(px, -630); cc.quadraticCurveTo(px + 30, -500, px - 10, -440); }, null, { stroke: OUT, lw: 18 }); shape(c, cc => { cc.moveTo(px, -630); cc.quadraticCurveTo(px + 30, -500, px - 10, -440); }, null, { stroke: osso, lw: 10 }); }
  for (let k = 0; k < 10; k++) { const u = k / 10, px = lerp(-140, 760, u), py = lerp(-640, -560, u) - Math.sin(u * 3) * 40; line(c, [[px, py], [px, py - 50]], osso, 10); }
  c.save(); c.translate(-420, -760); c.rotate(-0.2);
  shape(c, cc => { cc.moveTo(-150, 40); cc.quadraticCurveTo(-170, -60, -40, -80); cc.lineTo(120, -40); cc.lineTo(130, 30); cc.lineTo(-20, 70); cc.closePath(); }, osso, { lw: 5 });
  circle(c, 40, -30, 24, '#2a2418', { lw: 3 }); ellipse(c, -60, -20, 40, 30, '#2a2418', { lw: 3 });
  shape(c, cc => { cc.moveTo(-150, 40); cc.lineTo(-30, 110); cc.lineTo(110, 70); }, null, { lw: 5 }); for (let k = 0; k < 8; k++) poly(c, [[-140 + k * 30, 44 + k * 6], [-128 + k * 30, 70 + k * 6], [-118 + k * 30, 46 + k * 6]], '#f6f0e0', { lw: 2 });
  c.restore();
  for (const sd of [-1, 1]) limb(c, [[-300, -640], [-260 + sd * 20, -560], [-230 + sd * 30, -540]], 14, osso);
  for (const px of [-260, 600]) line(c, [[px, -620], [px, -1400]], 'rgba(40,40,50,0.6)', 4);
  c.restore();
}
export function busto(c, x, y, s = 1, { vira = 0 } = {}) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -60, -300, 120, 300, 6, '#d8d4cc', { lw: 5 }); rrect(c, -80, -320, 160, 30, 4, '#e8e4dc', { lw: 4 }); shape(c, cc => { cc.moveTo(-90, -320); cc.quadraticCurveTo(0, -380, 90, -320); cc.closePath(); }, '#ecebe6', { lw: 5 }); ellipse(c, vira * 14, -430, 60, 74, '#f2f0ea', { lw: 5 }); for (let k = 0; k < 7; k++) circle(c, -50 + k * 17 + vira * 10, -490 + Math.sin(k) * 6, 16, '#e4e2da', { lw: 3 }); for (const sd of [-1, 1]) ellipse(c, vira * 18 + sd * 22, -436, 10, 6, '#d8d4cc', { lw: 3 }); line(c, [[vira * 24, -426], [vira * 30 + 4, -400]], '#a8a49c', 4); c.restore(); }
export function banco(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -160, -70, 320, 30, 6, '#5a3a28', { lw: 5 }); for (const sd of [-1, 1]) rrect(c, sd * 130 - 10, -44, 20, 44, 3, '#2a2420', { lw: 3 }); c.restore(); }
export function cameraSeg(c, x, y, s = 1, ang = 0, led = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -8, -50, 16, 50, 3, '#d8d8dc', { lw: 3 }); c.rotate(ang); rrect(c, -70, -10, 110, 50, 10, '#e8e8ec', { lw: 4 }); rrect(c, -86, -2, 22, 34, 6, '#2a2a30', { lw: 3 }); circle(c, 26, 6, 5, led ? '#ff3030' : '#5a2020', { stroke: null }); if (led) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 26, 6, 24, '#ff3030', 0.8); c.restore(); } c.restore(); }
export function pegadas(c, pts, t, k = 1, brilho = 1) {
  const n = pts.length; for (let i = 0; i < n; i++) { const a = clamp(k * n - i); if (a <= 0) continue; const [x, y, ang, sd] = pts[i];
    c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha *= a * 0.85; c.scale(1, 0.45);
    ellipse(c, sd * 10, 0, 16, 26, 'rgba(120,170,210,0.55)', { stroke: null }); for (let k2 = 0; k2 < 5; k2++) circle(c, sd * 10 - 14 + k2 * 7, -32 - Math.abs(k2 - 2) * 2, 4.5, 'rgba(120,170,210,0.55)', { stroke: null });
    c.globalCompositeOperation = 'screen'; ellipse(c, sd * 10 - 4, -6, 6, 12, `rgba(220,240,255,${0.5 * brilho})`, { stroke: null }); c.restore(); }
}
// porta antiga da Sala 17 com placa; luz por baixo e sombras de pés passando
export function portaSala17(c, x, y, s = 1, t = 0, { luz = 0, sombras = 0, macaneta = 0, abre = 0, placa = true, breu = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -230, -860, 460, 860, 10, '#3a2a20', { lw: 6 }); shape(c, cc => { cc.moveTo(-230, -860); cc.quadraticCurveTo(0, -980, 230, -860); cc.closePath(); }, '#3a2a20', { lw: 6 });
  rrect(c, -200, -840, 400, 840, 6, '#100a0a', { stroke: null });
  if (abre > 0 && !breu) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 0, -400, 500, '#e8d8a0', 0.4 * abre); c.restore(); }
  if (breu) rrect(c, -200, -840, 400, 840, 6, '#000', { stroke: null });
  c.save(); c.translate(-200, 0); c.scale(1 - abre * 0.85, 1);
  rrect(c, 0, -840, 400, 840, 6, '#5a3a26', { lw: 5 });
  for (const [px, py, w, h] of [[40, -800, 320, 300], [40, -460, 320, 400]]) { rrect(c, px, py, w, h, 6, '#4a2e1e', { lw: 4 }); line(c, [[px + 10, py + 10], [px + w - 10, py + 10]], 'rgba(255,255,255,0.08)', 4); }
  for (let k = 0; k < 7; k++) line(c, [[20 + k * 54, -830], [26 + k * 54, -20]], 'rgba(0,0,0,0.12)', 3);
  c.save(); c.translate(360, -420); c.rotate(-macaneta * 0.6); rrect(c, -10, -6, 50, 14, 7, '#c8a84a', { lw: 3 }); c.restore(); circle(c, 360, -420, 16, '#c8a84a', { lw: 3 }); rrect(c, 350, -380, 20, 34, 4, '#8a7030', { lw: 3 });
  if (placa) { rrect(c, 70, -640, 260, 120, 8, '#c8b070', { lw: 5 }); rrect(c, 82, -628, 236, 96, 5, null, { stroke: '#6a5420', lw: 3 }); textoT(c, 'SALA 17', 200, -600, { size: 40, cor: '#2a1a10', peso: 900, fonte: '"DejaVu Serif", serif' }); textoT(c, 'ACESSO PROIBIDO', 200, -556, { size: 24, cor: '#8a1a1a', peso: 800, fonte: '"DejaVu Serif", serif' }); for (const px of [86, 314]) circle(c, px, -626, 5, '#6a5420', { stroke: null }); }
  c.restore();
  if (luz > 0) { const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, `rgba(255,236,170,${0.85 * luz})`); g.addColorStop(1, 'rgba(255,236,170,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.moveTo(-200, -6); c.lineTo(200, -6); c.lineTo(320, 260); c.lineTo(-320, 260); c.closePath(); c.fill(); rrect(c, -200, -10, 400, 10, 2, `rgba(255,240,190,${luz})`, { stroke: null }); c.restore();
    if (sombras > 0) for (let i = 0; i < 3; i++) { const px = ((t * (60 + i * 25) + i * 160) % 520) - 260; c.save(); c.globalAlpha = sombras * 0.9; c.fillStyle = '#100a0a'; c.fillRect(px, -10, 40, 10); c.globalAlpha = sombras * 0.5; c.beginPath(); c.moveTo(px, 0); c.lineTo(px + 40, 0); c.lineTo(px + 70, 200); c.lineTo(px + 10, 200); c.closePath(); c.fill(); c.restore(); } }
  c.restore();
}

// ---------- ambientes ----------
const PAREDE = { saguao: ['#d8c8a8', '#b8a080'], egito: ['#c8a070', '#8a6a40'], pinturas: ['#7a2a2a', '#4a1a1a'], armaduras: ['#6a6a72', '#3a3a44'], dino: ['#5a7078', '#34484e'], esculturas: ['#d8d0c0', '#a8a090'], principal: ['#5a3a3a', '#3a2424'], sala17: ['#3a3430', '#1a1614'] };
export function galeriaFundo(c, t, tipo, { noite = 0, luzes = 1, abertas = [] } = {}) {
  const [p0, p1] = PAREDE[tipo] || PAREDE.principal, n = noite;
  vgrad(c, -2600, -500, 6400, CHAO + 500, [[0, mix(p0, NOITE, n * 0.85)], [1, mix(p1, NOITE, n * 0.85)]]);
  // pilastras, arcos e moldura
  for (let i = -4; i < 6; i++) { const x = i * 760; rrect(c, x - 50, -500, 100, CHAO + 500, 0, mix(mix(p0, '#ffffff', 0.12), NOITE, n * 0.85), { lw: 5 }); rrect(c, x - 64, CHAO - 120, 128, 120, 4, mix(mix(p1, '#000', 0.1), NOITE, n * 0.8), { lw: 4 }); rrect(c, x - 64, -60, 128, 50, 4, mix(mix(p0, '#fff', 0.2), NOITE, n * 0.85), { lw: 4 }); }
  rrect(c, -2600, -20, 6400, 40, 0, mix('#e8dcc0', NOITE, n * 0.85), { lw: 5 }); rrect(c, -2600, CHAO - 70, 6400, 70, 0, mix('#2a2018', NOITE, n * 0.6), { lw: 4 });
  // arandelas
  for (let i = -4; i < 6; i++) { const x = i * 760 + 380, on = luzes * (1 - n); rrect(c, x - 14, 300, 28, 60, 6, '#b8902a', { lw: 3 }); ellipse(c, x, 296, 22, 30, on > 0.1 ? '#fff2c8' : '#4a4a50', { lw: 3 }); if (on > 0.05) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, 300, 300, '#ffd890', 0.45 * on); c.restore(); } }
  const R = rng(tipo.length * 7 + 3);
  // acervo por ala
  for (let i = -3; i < 5; i++) {
    const x = i * 760, r = R();
    if (tipo === 'egito') { if (i % 3 === 0) sarcofago(c, x, CHAO - 10, 1.05); else if (i % 3 === 1) { glifos(c, x - 260, 460, 520, 560, i + 9); vasoAntigo(c, x - 160, CHAO - 10, 1.2); vasoAntigo(c, x + 160, CHAO - 10, 1.0, '#8a4a20'); } else estatua(c, x, CHAO - 10, 1.0, { vira: -1 }); }
    else if (tipo === 'pinturas' || tipo === 'principal') { quadro(c, x - 230, 420, 460, i % 2 ? 560 : 360, (i + 8) % 4, { escuro: n * 0.6 }); if (tipo === 'principal' && i % 2 === 0) banco(c, x, CHAO + 60, 1.2); }
    else if (tipo === 'armaduras') { armadura(c, x - 170, CHAO - 10, 0.95, { brilho: 1 - n * 0.7 }); armadura(c, x + 190, CHAO - 10, 0.9, { brilho: 1 - n * 0.7 }); }
    else if (tipo === 'esculturas') { busto(c, x, CHAO - 10, 1.1, { vira: Math.sin(i) * 0.5 }); }
    else if (tipo === 'saguao') { rrect(c, x - 70, -500, 140, CHAO + 500, 0, mix('#ece4d0', NOITE, n * 0.85), { lw: 5 }); for (let k = 0; k < 4; k++) line(c, [[x - 50 + k * 34, -480], [x - 50 + k * 34, CHAO - 130]], 'rgba(0,0,0,0.08)', 4); if (i === 1) { rrect(c, x + 160, 300, 260, 520, 6, mix('#7a2a2a', NOITE, n), { lw: 5 }); poly(c, [[x + 160, 820], [x + 290, 760], [x + 420, 820]], mix('#7a2a2a', NOITE, n), { lw: 5 }); } }
  }
  if (tipo === 'dino') dinossauro(c, 200, CHAO - 10, 1.25, t);
  if (tipo === 'saguao') dinossauro(c, -1800, CHAO - 10, 1.0, t);
}
export function chaoMarmore(c, t, { noite = 0, reflexo = 1, cor = '#d8d0c0' } = {}) {
  const a = mix(cor, NOITE, noite * 0.85), b = mix(mix(cor, '#5a5048', 0.5), NOITE, noite * 0.85);
  vgrad(c, -2600, CHAO, 6400, 1000, [[0, a], [1, mix(a, '#000', 0.25)]]);
  for (let row = 0; row < 8; row++) { const y0 = CHAO + Math.pow(row / 8, 1.6) * 1000, y1 = CHAO + Math.pow((row + 1) / 8, 1.6) * 1000; for (let i = -14; i < 18; i++) { if ((i + row) % 2) continue; const f = x => 540 + (x - 540) * (1 + (y0 - CHAO) / 420), g = x => 540 + (x - 540) * (1 + (y1 - CHAO) / 420); const xa = i * 200 - 300, xb = xa + 200; c.fillStyle = b; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(f(xa), y0); c.lineTo(f(xb), y0); c.lineTo(g(xb), y1); c.lineTo(g(xa), y1); c.closePath(); c.fill(); c.globalAlpha = 1; } }
  if (reflexo > 0) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = -4; i < 6; i++) { c.save(); c.translate(i * 760 + 380, CHAO + 120); c.scale(1, 0.25); glow(c, 0, 0, 420, '#ffe2a8', 0.22 * reflexo * (1 - noite)); c.restore(); } c.restore(); }
  vgrad(c, -2600, CHAO - 20, 6400, 60, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]);
}
export function galeria(st, t, tipo, { noite = 0, desf = 1, extraFundo = null, extra = null, luzes = 1 } = {}) {
  camadaDesf(st, 0.86, 5 * desf, c => { galeriaFundo(c, t, tipo, { noite, luzes }); extraFundo?.(c); });
  st.mundo(c => { chaoMarmore(c, t, { noite, cor: tipo === 'sala17' ? '#6a6058' : '#d8d0c0' }); extra?.(c); });
}
// fachada do museu ao anoitecer (para o sobrevoo)
export function fachada(st, t, { extra = null } = {}) {
  st.camada(0.15, c => { vgrad(c, -3000, -2600, 7000, 4200, [[0, '#1a1a40'], [0.45, '#6a3a6a'], [0.75, '#e87a4a'], [1, '#f8c070']]); for (let i = 0; i < 60; i++) { const r = rng(i + 3); circle(c, -1500 + r() * 4000, -2400 + r() * 1400, 2 + r() * 2, `rgba(255,255,255,${0.3 + r() * 0.5})`, { stroke: null }); } circle(c, 1500, 500, 120, '#ffe0a0', { stroke: null }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1500, 500, 700, '#ffb060', 0.6); c.restore(); });
  st.camada(0.5, c => { for (let i = 0; i < 14; i++) { const r = rng(i + 50), x = -2400 + i * 400, h = 400 + r() * 700; rrect(c, x, 1300 - h, 300, h + 400, 0, '#3a2a48', { stroke: null }); for (let k = 0; k < 8; k++) if (r() > 0.5) rrect(c, x + 30 + (k % 3) * 90, 1340 - h + Math.floor(k / 3) * 120, 50, 60, 2, '#f8d080', { stroke: null }); } });
  st.mundo(c => {
    vgrad(c, -3000, 1500, 7000, 1400, [[0, '#4a3a44'], [1, '#2a2028']]);
    // escadaria
    for (let k = 0; k < 8; k++) rrect(c, -700 + k * 20, 1500 - k * 40, 2400 - k * 40, 40, 2, mix('#c8b8a0', '#8a7a6a', k / 8), { lw: 4 });
    // corpo do prédio, colunas e frontão
    rrect(c, -900, 300, 2800, 900, 0, '#d8c8a8', { lw: 6 });
    for (let i = 0; i < 8; i++) { const x = -720 + i * 340; rrect(c, x - 50, 380, 100, 800, 4, '#ece2cc', { lw: 5 }); for (let k = 0; k < 4; k++) line(c, [[x - 34 + k * 22, 400], [x - 34 + k * 22, 1160]], 'rgba(0,0,0,0.08)', 4); rrect(c, x - 66, 340, 132, 44, 4, '#e0d4bc', { lw: 4 }); }
    poly(c, [[-1000, 320], [500, -260], [2000, 320]], '#e8dcc4', { lw: 6 }); poly(c, [[-820, 280], [500, -170], [1820, 280]], '#d0c0a0', { lw: 4 });
    circle(c, 500, 80, 90, '#c8b890', { lw: 5 }); relogio(c, 500, 80, 70, 6, 40, 0, { moldura: '#8a7050', fundo: '#f2ead8' });
    // porta e janelas acesas
    rrect(c, 380, 760, 240, 420, 120, '#3a2418', { lw: 6 }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 500, 1000, 400, '#ffcc70', 0.6); c.restore(); rrect(c, 400, 790, 200, 390, 100, '#f8d890', { lw: 4 });
    for (let i = 0; i < 7; i++) { const x = -560 + i * 340; if (i === 3) continue; rrect(c, x - 40, 560, 80, 160, 40, '#f8c870', { lw: 4 }); }
    // postes
    for (const x of [-900, 1900]) { line(c, [[x, 1500], [x, 900]], '#1a1418', 14); circle(c, x, 880, 34, '#fff2c8', { lw: 4 }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, 880, 360, '#ffd890', 0.7); c.restore(); }
    // árvores escuras
    for (const [x, s] of [[-1500, 1.2], [-1250, 0.9], [2400, 1.3], [2700, 1]]) { line(c, [[x, 1600], [x, 1100]], '#1a1418', 24 * s); circle(c, x, 1000, 260 * s, '#1e2a2a', { stroke: null }); circle(c, x - 150 * s, 1100, 180 * s, '#1a2424', { stroke: null }); circle(c, x + 160 * s, 1080, 200 * s, '#22302e', { stroke: null }); }
    extra?.(c);
  });
}
// sala de monitoramento: parede com 9 monitores, mesa, porta à direita, relógio
export const SALA = { mon: [[-60, 360], [340, 360], [740, 360], [-60, 640], [340, 640], [740, 640], [-60, 920], [340, 920], [740, 920]], mw: 360, mh: 250, porta: 1500, relogio: [-480, 420] };
export function salaSeguranca(st, t, o = {}) {
  const { extra = null, desf = 1, escuro = 0 } = o;
  camadaDesf(st, 0.9, 3.5 * desf, c => salaFundo(c, t, o));
  st.mundo(c => { salaChao(c, escuro); extra?.(c); });
}
export function salaChao(c, escuro = 0) {
  vgrad(c, -1600, CHAO, 4400, 900, [[0, mix('#3a3e48', '#06080c', escuro)], [1, mix('#22262e', '#020306', escuro)]]);
  for (let x = -1600; x < 2800; x += 200) line(c, [[x, CHAO], [x + (x - 540) * 0.6, CHAO + 900]], 'rgba(0,0,0,0.12)', 3);
}
export function salaFundo(c, t, { telas = null, apagadas = 0, escuro = 0, portaAbre = 0, macaneta = 0, hora = [23, 0, 0], luzPorta = 0 } = {}) {
  {
    vgrad(c, -1600, -500, 4400, CHAO + 500, [[0, mix('#3a4250', '#06080e', escuro)], [1, mix('#262c38', '#04060a', escuro)]]);
    for (let y = -400; y < CHAO; y += 120) line(c, [[-1600, y], [2800, y]], 'rgba(0,0,0,0.12)', 3);
    rrect(c, -110, 300, 1260, 900, 8, '#14161c', { lw: 6 });
    SALA.mon.forEach(([x, y], i) => {
      const off = apagadas >= 1 ? 1 : clamp(apagadas * 9 - i);
      rrect(c, x - 20, y - 20, SALA.mw + 40, SALA.mh + 40, 8, '#2a2c34', { lw: 4 });
      c.save(); c.beginPath(); c.rect(x, y, SALA.mw, SALA.mh); c.clip();
      if (off < 1 && telas) { telas(c, i, x, y, SALA.mw, SALA.mh); }
      else { c.fillStyle = '#0a0c10'; c.fillRect(x, y, SALA.mw, SALA.mh); }
      if (off > 0 && off < 1) { c.fillStyle = `rgba(0,0,0,${off})`; c.fillRect(x, y, SALA.mw, SALA.mh); }
      c.restore();
      line(c, [[x + 10, y + 10], [x + 80, y + 10]], 'rgba(255,255,255,0.12)', 6);
    });
    const [rx, ry] = SALA.relogio; relogio(c, rx, ry, 110, hora[0], hora[1], hora[2], { luz: 1 - escuro * 0.8 });
    // porta
    const px = SALA.porta;
    rrect(c, px - 220, 560, 440, 1140, 6, '#2a2420', { lw: 6 });
    if (portaAbre > 0) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, px, 1200, 600, '#a8b8d0', 0.25 * portaAbre + luzPorta); c.restore(); rrect(c, px - 200, 580, 400, 1120, 4, '#05060a', { stroke: null }); }
    c.save(); c.translate(px - 200, 0); c.scale(1 - portaAbre * 0.7, 1); rrect(c, 0, 580, 400, 1120, 4, mix('#4a4a54', '#14161c', escuro * 0.7), { lw: 5 }); rrect(c, 40, 640, 320, 360, 6, null, { stroke: 'rgba(0,0,0,0.25)', lw: 5 }); c.save(); c.translate(350, 1160); c.rotate(-macaneta * 0.7); rrect(c, -50, -8, 60, 16, 8, '#b8bcc6', { lw: 3 }); c.restore(); circle(c, 350, 1160, 16, '#b8bcc6', { lw: 3 }); c.restore();
    if (luzPorta > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = luzPorta; rrect(c, px - 200, 1690, 400, 10, 2, '#c8d8f0', { stroke: null }); c.restore(); }
    // armário e quadro de avisos (sem texto)
    rrect(c, -1300, 700, 520, 1000, 6, mix('#5a5e68', '#0a0c10', escuro), { lw: 5 }); line(c, [[-1040, 720], [-1040, 1680]], 'rgba(0,0,0,0.3)', 4);
    rrect(c, 1800, 520, 360, 300, 6, '#8a6a4a', { lw: 5 }); for (let k = 0; k < 4; k++) rrect(c, 1830 + (k % 2) * 160, 550 + Math.floor(k / 2) * 130, 130, 100, 3, ['#f2f0e6', '#f4e8a0', '#e8f0f8', '#f2f0e6'][k], { lw: 3 });
    // luz fria das telas
    if (apagadas < 1) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 700, 900, '#7aa8d8', 0.25 * (1 - apagadas)); c.restore(); }
  }
}
export function mesaSeg(c, x, y, w = 1300, { escuro = 0 } = {}) {
  rrect(c, x - w / 2, y, w, 40, 6, mix('#5a5048', '#0c0c10', escuro * 0.6), { lw: 5 }); shape(c, cc => cc.rect(x - w / 2 + 20, y + 40, w - 40, 800), mix('#3a3430', '#08080a', escuro * 0.6), { lw: 5 });
  line(c, [[x - w / 2, y + 10], [x + w / 2, y + 10]], 'rgba(255,255,255,0.12)', 4);
}
export function teclado(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -170, -30, 340, 34, 6, '#2a2c34', { lw: 4 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) rrect(c, -160 + i * 27, -26 + j * 10, 22, 7, 2, '#4a4c56', { stroke: null }); c.restore(); }

// ---------- imagem de câmera de segurança ----------
// desenha fn(c) dentro do retângulo como câmera P&B esverdeada, com linhas de varredura, ruído e cantoneiras
const _cctvPool = [];
function cctvOff(c) { const W0 = c.canvas.width, H0 = c.canvas.height; let o = _cctvPool.find(p => p.width === W0 && p.height === H0); if (!o) { o = document.createElement('canvas'); o.width = W0; o.height = H0; _cctvPool.push(o); } return o; }
export function cctv(c, x, y, w, h, t, fn, { ruido = 0.15, cor = '#9ac8a8', rec = true, glitch = 0 } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#0a0c0c'; c.fillRect(x, y, w, h);
  { const o = cctvOff(c), x2 = o.getContext('2d'); x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, o.width, o.height); x2.setTransform(c.getTransform()); fn(x2);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `grayscale(1) contrast(1.25) brightness(0.85)`; c.drawImage(o, 0, 0); c.restore(); }
  c.globalCompositeOperation = 'multiply'; c.fillStyle = cor; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'source-over';
  for (let k = 0; k < h; k += 6) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, y + k, w, 2); }
  const R = rng(Math.floor(t * 24)); c.fillStyle = `rgba(255,255,255,${ruido})`; for (let i = 0; i < w * h / 900; i++) c.fillRect(x + R() * w, y + R() * h, 2, 2);
  if (glitch > 0) for (let i = 0; i < 6; i++) { const gy = y + R() * h; c.fillStyle = `rgba(220,255,230,${glitch * 0.4})`; c.fillRect(x, gy, w, 4 + R() * 12); }
  const g = c.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.65)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  const m = Math.min(w, h) * 0.07, lw = Math.max(2, Math.min(w, h) * 0.012);
  for (const [cx, cy, sx, sy] of [[x + m, y + m, 1, 1], [x + w - m, y + m, -1, 1], [x + m, y + h - m, 1, -1], [x + w - m, y + h - m, -1, -1]]) line(c, [[cx, cy + sy * m], [cx, cy], [cx + sx * m, cy]], 'rgba(230,255,235,0.8)', lw);
  if (rec && (t % 1) < 0.6) circle(c, x + m * 2, y + m * 2, m * 0.3, '#ff3030', { stroke: null });
  c.restore();
}

// ---------- escuridão com lanterna (coordenadas de tela) ----------
export function escuridao(st, a, cones = [], { cor = '2,4,10' } = {}) {
  if (a <= 0.01) return;
  const o = off(st, 7), x = o.getContext('2d'), k = st.scale;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, o.width, o.height);
  x.fillStyle = `rgba(${cor},${a})`; x.fillRect(0, 0, o.width, o.height);
  x.globalCompositeOperation = 'destination-out'; x.setTransform(k, 0, 0, k, 0, 0);
  for (const { x: sx, y: sy, ang, alc = 900, abertura = 0.38, forca = 1, raio = 0 } of cones) {
    x.save(); x.filter = `blur(${30 * k}px)`; x.globalAlpha = forca;
    if (raio > 0) { const g = x.createRadialGradient(sx, sy, 0, sx, sy, raio); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(sx, sy, raio, 0, TAU); x.fill(); }
    else { const g = x.createRadialGradient(sx, sy, 0, sx, sy, alc); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(sx, sy); x.arc(sx, sy, alc, ang - abertura, ang + abertura); x.closePath(); x.fill(); }
    x.restore();
  }
  const c = st.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore();
  // brilho quente do facho
  c.save(); c.globalCompositeOperation = 'screen';
  for (const { x: sx, y: sy, ang, alc = 900, abertura = 0.38, forca = 1, raio = 0 } of cones) { if (raio > 0) continue; const g = c.createRadialGradient(sx, sy, 0, sx, sy, alc); g.addColorStop(0, `rgba(255,240,200,${0.22 * forca})`); g.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(sx, sy); c.arc(sx, sy, alc, ang - abertura * 0.8, ang + abertura * 0.8); c.closePath(); c.fill(); }
  c.restore();
}

// ---------- arquivo antigo (tela do computador) ----------
export function fotoAntiga(c, x, y, w, h, tipo = 0, { rot = 0, sepia = 1 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot);
  rrect(c, -w / 2 - 14, -h / 2 - 14, w + 28, h + 50, 3, '#f2ead6', { lw: 4 });
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  vgrad(c, -w / 2, -h / 2, w, h, [[0, '#a8946c'], [1, '#5a4a34']]);
  if (tipo === 0) { rrect(c, -w * 0.4, -h * 0.05, w * 0.8, h * 0.5, 0, '#c8b890', { stroke: null }); poly(c, [[-w * 0.45, -h * 0.05], [0, -h * 0.4], [w * 0.45, -h * 0.05]], '#d8c8a0', { stroke: null }); for (let i = 0; i < 6; i++) rrect(c, -w * 0.35 + i * w * 0.13, -h * 0.02, w * 0.05, h * 0.44, 0, '#e8dcbc', { stroke: null }); }
  else if (tipo === 1) { for (let i = 0; i < 7; i++) { const px = -w * 0.42 + i * w * 0.14; circle(c, px, h * 0.05, w * 0.05, '#e8dcbc', { stroke: null }); rrect(c, px - w * 0.05, h * 0.1, w * 0.1, h * 0.4, 4, '#3a3024', { stroke: null }); } }
  else { circle(c, 0, -h * 0.08, w * 0.2, '#e8dcbc', { stroke: null }); shape(c, cc => { cc.arc(0, -h * 0.14, w * 0.21, Math.PI, TAU); cc.closePath(); }, '#2a2018', { stroke: null }); rrect(c, -w * 0.32, h * 0.14, w * 0.64, h * 0.4, 10, '#2a3040', { stroke: null }); rrect(c, w * 0.06, h * 0.2, w * 0.12, h * 0.14, 2, '#e8dcbc', { stroke: null }); for (const sd of [-1, 1]) { circle(c, sd * w * 0.07, -h * 0.08, w * 0.02, '#2a2018', { stroke: null }); } line(c, [[-w * 0.07, h * 0.02], [w * 0.07, h * 0.02]], '#5a4a34', 3); }
  c.fillStyle = 'rgba(80,60,30,0.25)'; c.fillRect(-w / 2, -h / 2, w, h);
  c.restore(); c.restore();
}
export function recorteJornal(c, x, y, w, h, { rot = 0, foto = 1, seed = 2 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); rrect(c, -w / 2, -h / 2, w, h, 2, '#e8dfc4', { lw: 4 });
  rrect(c, -w * 0.42, -h * 0.42, w * 0.84, h * 0.12, 2, '#2a2418', { stroke: null });
  const R = rng(seed); for (let k = 0; k < 9; k++) line(c, [[-w * 0.42, -h * 0.2 + k * h * 0.07], [-w * 0.42 + w * (0.4 + R() * 0.44), -h * 0.2 + k * h * 0.07]], 'rgba(40,30,20,0.45)', 5);
  if (foto) fotoAntiga(c, w * 0.2, h * 0.12, w * 0.32, h * 0.3, 2);
  c.restore();
}
// anotação manuscrita (k 0..1 vai "escrevendo")
export function anotacao(c, linhas, x, y, size, k = 1, { cor = '#1a1a3a', rot = -0.04 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `italic 600 ${size}px "DejaVu Serif", serif`; c.textAlign = 'left'; c.textBaseline = 'middle';
  const tot = linhas.reduce((s, l) => s + l.length, 0); let mostrados = Math.floor(tot * k);
  linhas.forEach((l, i) => { const n = Math.max(0, Math.min(l.length, mostrados)); mostrados -= l.length; let px = 0; for (let j = 0; j < n; j++) { const ch = l[j]; c.save(); c.translate(px, i * size * 1.35 + Math.sin(j * 1.7 + i) * 2); c.rotate(Math.sin(j * 2.3) * 0.04); c.fillStyle = cor; c.fillText(ch, 0, 0); c.restore(); px += c.measureText(ch).width * 1.02; } });
  c.restore();
}
