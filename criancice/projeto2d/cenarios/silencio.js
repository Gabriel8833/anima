// NEM TODO MUNDO PRECISA SABER — objetos: rascunho de post, notificações, tênis novo, calendário, gráfico, haltere.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut, easeBack } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, star5, sparkle } from '../motor/desenho.js';
import { tenisLado } from './bairro.js';
import { trofeu, maoMeh, sinalInterrog } from './inveja.js';
export * from './inveja.js';
export { tenisLado };
export * as V from './vida.js';
const PELE = '#fbf7ef';

// ---------- ícones pequenos ----------
export function icCoracao(c, s = 1, cor = '#e2473a') { c.save(); c.scale(s, s); shape(c, cc => { cc.moveTo(0, 26); cc.bezierCurveTo(-56, -6, -30, -54, 0, -26); cc.bezierCurveTo(30, -54, 56, -6, 0, 26); cc.closePath(); }, cor, { lw: 4 }); c.restore(); }
export function icComent(c, s = 1) { c.save(); c.scale(s, s); shape(c, cc => { cc.ellipse(0, -4, 40, 30, 0, 0, TAU); cc.moveTo(-20, 20); cc.lineTo(-30, 40); cc.lineTo(-2, 24); }, '#ffffff', { lw: 4 }); for (let k = -1; k <= 1; k++) circle(c, k * 15, -4, 6, '#4a4a56', { stroke: null }); c.restore(); }
export function icOlho(c, s = 1) { c.save(); c.scale(s, s); shape(c, cc => { cc.moveTo(-44, 0); cc.quadraticCurveTo(0, -40, 44, 0); cc.quadraticCurveTo(0, 40, -44, 0); cc.closePath(); }, '#ffffff', { lw: 4 }); circle(c, 0, 0, 16, '#3a2a20', { stroke: null }); circle(c, 5, -5, 5, '#ffffff', { stroke: null }); c.restore(); }
export function icBaixo(c, s = 1) { c.save(); c.scale(s, -s); rrect(c, -30, -10, 50, 46, 12, PELE, { lw: 4 }); rrect(c, -20, -44, 22, 40, 10, PELE, { lw: 4 }); rrect(c, -46, -6, 18, 42, 6, '#2f5aa8', { lw: 4 }); c.restore(); }
export function icRisada(c, s = 1) { c.save(); c.scale(s, s); circle(c, 0, 0, 36, '#f4c430', { lw: 4 }); line(c, [[-20, -12], [-8, -6], [-20, 0]], OUT, 4); line(c, [[20, -12], [8, -6], [20, 0]], OUT, 4); shape(c, cc => { cc.moveTo(-20, 8); cc.quadraticCurveTo(0, 34, 20, 8); cc.closePath(); }, '#7a2a2a', { lw: 3 }); ellipse(c, -30, -2, 6, 10, '#7ac8f0', { stroke: null }); c.restore(); }
export function icMala(c, s = 1) { c.save(); c.scale(s, s); rrect(c, -50, -30, 100, 70, 10, '#8a5a34', { lw: 4 }); rrect(c, -18, -46, 36, 20, 6, null, { stroke: OUT, lw: 5 }); line(c, [[-50, 0], [50, 0]], OUT, 3); line(c, [[34, -56], [62, -84]], '#2f9a5a', 8); poly(c, [[62, -84], [44, -82], [62, -66]], '#2f9a5a', { stroke: null }); c.restore(); }
export function icDinheiro(c, s = 1) { c.save(); c.scale(s, s); for (let k = 0; k < 3; k++) { c.save(); c.translate(k * 8 - 8, -k * 14 + 10); rrect(c, -54, -24, 108, 48, 6, '#5ab06a', { lw: 4 }); circle(c, 0, 0, 14, '#8ad09a', { lw: 3 }); c.restore(); } c.restore(); }
export function icPlano(c, s = 1) { c.save(); c.scale(s, s); rrect(c, -50, -40, 100, 80, 8, '#fffaf0', { lw: 4 }); line(c, [[-36, 24], [-12, 0], [4, 10], [32, -22]], '#2f9a5a', 6); circle(c, 30, -30, 12, '#ffe070', { lw: 3 }); c.restore(); }
export function icTenis(c, s = 1) { c.save(); c.scale(s * 0.55, s * 0.55); c.translate(0, 30); tenisLado(c, '#ffffff', '#2f5aa8', 0); c.restore(); }
export const ICONES = { coracao: icCoracao, coment: icComent, olho: icOlho, baixo: icBaixo, risada: icRisada, meh: (c, s) => maoMeh(c, 0, 10, s), interrog: (c, s) => sinalInterrog(c, 0, 30, s * 0.8) };

// notificação flutuante: cartão arredondado com ícone; k = 0..1 aparece
export function notif(c, x, y, s, tipo, k, { cor = '#ffffff' } = {}) {
  if (k <= 0.01) return; const e = easeBack(clamp(k * 1.4));
  c.save(); c.translate(x, y); c.scale(s * e, s * e);
  rrect(c, -64, -54, 128, 108, 30, cor, { lw: 5 });
  ICONES[tipo](c, 0.9);
  circle(c, 56, -46, 16, '#e2473a', { lw: 4 });
  c.restore();
}

// tela do celular escrevendo um post: imagem da conquista, linhas de texto (barras), botão publicar
export function rascunho(c, cx, cy, s, t, { digita = 1, polegar = null, botao = 0, img = 'mala' } = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  glow(c, 0, 0, 640, '#bfe4ff', 0.22);
  rrect(c, -240, -470, 480, 940, 56, '#111116', { lw: 6 });
  c.save(); c.beginPath(); c.roundRect(-218, -448, 436, 896, 40); c.clip();
  rrect(c, -220, -450, 440, 900, 0, '#f6f6f8', { stroke: null });
  circle(c, -170, -380, 28, '#2f5aa8', { lw: 3 }); circle(c, -170, -388, 12, PELE, { stroke: null });
  rrect(c, -126, -390, 140, 14, 7, 'rgba(0,0,0,0.55)', { stroke: null });
  // linhas digitadas
  const n = digita * 3.999; for (let i = 0; i < 4; i++) { const f = clamp(n - i); if (f > 0) rrect(c, -190, -320 + i * 34, (i === 3 ? 200 : 360) * f, 16, 8, 'rgba(0,0,0,0.5)', { stroke: null }); }
  const fl = clamp(n - Math.floor(n)); if (digita < 1 && Math.sin(t * 10) > 0) rrect(c, -190 + (Math.floor(n) === 3 ? 200 : 360) * fl, -326 + Math.floor(n) * 34, 4, 26, 2, '#2f7fe0', { stroke: null });
  // imagem anexada
  c.save(); c.translate(0, 20); rrect(c, -190, -150, 380, 300, 16, '#e8f0ff', { lw: 4 });
  vgrad(c, -186, -146, 372, 292, [[0, '#ffe8a8'], [1, '#f4b860']]);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + t * 0.4; line(c, [[Math.cos(a) * 60, Math.sin(a) * 60], [Math.cos(a) * 160, Math.sin(a) * 160]], 'rgba(255,255,255,0.5)', 10); }
  if (img === 'mala') icMala(c, 1.6); else trofeu(c, 0, 80, 1);
  c.restore();
  // botão publicar
  const bk = 1 + 0.06 * Math.sin(t * 6) * botao;
  c.save(); c.translate(0, 330); c.scale(bk, bk); rrect(c, -150, -40, 300, 80, 40, mix('#2f7fe0', '#5aa0ff', botao), { lw: 5 }); poly(c, [[-26, -20], [30, 0], [-26, 20], [-16, 0]], '#ffffff', { stroke: null }); c.restore();
  c.restore();
  if (polegar) { const [px, py] = polegar; ellipse(c, cx + px * s + 60 * s, cy + py * s + 150 * s, 70 * s, 130 * s, PELE, { lw: 6 }, -0.3); ellipse(c, cx + px * s, cy + py * s, 30 * s, 38 * s, PELE, { lw: 5 }, -0.3); }
}

// celular virado para baixo na mesa
export function celVirado(c, x, y, s = 1, vibra = 0, t = 0) { c.save(); c.translate(x + Math.sin(t * 60) * 3 * vibra, y); c.scale(s, s); rrect(c, -70, -14, 140, 16, 6, '#16161c', { lw: 4 }); circle(c, -40, -16, 6, '#3a3a44', { stroke: null }); c.restore(); }

// tênis novo na mão (para mostrar) e close do pé
export const tenisMao = (brilho = 1) => (c, s, t) => { c.save(); c.translate(0, -40); c.scale(0.8 * s, 0.8); tenisLado(c, '#ffffff', '#2f5aa8', 0); c.restore(); if (brilho) sparkle(c, 40, -110, 20 * Math.abs(Math.sin(t * 5)), '#ffffff', brilho); };
// pé de frente-lado no close: perna da calça + tênis
export function peClose(c, x, y, s, { calca = '#4a4a52', cor = '#ffffff', listra = '#2f5aa8', gasto = 0, flip = 1, brilho = 0, t = 0, ang = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s); c.rotate(ang);
  rrect(c, -70, -520, 120, 470, 30, calca, { lw: 6 });
  rrect(c, -74, -80, 128, 40, 14, mix(calca, '#000', 0.15), { lw: 5 });
  c.translate(10, 0); c.scale(1.6, 1.6); tenisLado(c, cor, listra, gasto);
  c.restore();
  if (brilho) { sparkle(c, x + 80 * s * flip, y - 90 * s, 30 * brilho, '#ffffff', 1); sparkle(c, x - 60 * s * flip, y - 40 * s, 20 * brilho * Math.abs(Math.sin(t * 6)), '#ffffff', 1); }
}

// calendário de parede (sem números): u = progresso; marca dias com X; página arrancada voando
export function calendario(c, x, y, s, u, t, { voa = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -110, -130, 220, 260, 8, '#ffffff', { lw: 5 }); rrect(c, -110, -130, 220, 56, 8, '#e2473a', { lw: 5 });
  for (const k of [-60, 60]) rrect(c, k - 6, -146, 12, 34, 6, '#8a8e96', { lw: 3 });
  const n = Math.floor(u * 20);
  for (let i = 0; i < 20; i++) { const cx = -84 + (i % 5) * 42, cy = -48 + Math.floor(i / 5) * 42; rrect(c, cx - 14, cy - 14, 28, 28, 4, '#eef0f4', { stroke: null }); if (i < n) { line(c, [[cx - 10, cy - 10], [cx + 10, cy + 10]], '#2f9a5a', 5); line(c, [[cx + 10, cy - 10], [cx - 10, cy + 10]], '#2f9a5a', 5); } }
  if (voa > 0 && voa < 1) { c.save(); c.translate(voa * 260, -voa * 200 + voa * voa * 400); c.rotate(voa * 2.4); c.globalAlpha = 1 - voa; rrect(c, -110, -130, 220, 260, 8, '#ffffff', { lw: 5 }); rrect(c, -110, -130, 220, 56, 8, '#e2473a', { lw: 5 }); c.restore(); }
  c.restore();
}

// tela de notebook com gráfico subindo
export function grafico(c, x, y, w, h, u, t) {
  rrect(c, x, y, w, h, 6, '#0f1a2a', { stroke: null });
  for (let k = 1; k < 4; k++) line(c, [[x + 8, y + h * k / 4], [x + w - 8, y + h * k / 4]], 'rgba(255,255,255,0.12)', 2);
  const pts = []; const N = 9; for (let i = 0; i <= N * u; i++) { const f = i / N; pts.push([x + 10 + f * (w - 20), y + h - 10 - (h - 24) * (0.15 + 0.75 * f * f + 0.06 * Math.sin(i * 2.1))]); }
  if (pts.length > 1) { line(c, pts, '#3ad06a', 5); const [lx, ly] = pts[pts.length - 1]; glow(c, lx, ly, 30, '#3ad06a', 0.8); circle(c, lx, ly, 5, '#c8ffd8', { stroke: null }); }
}

// haltere na mão
export const haltere = (c, s) => { c.save(); c.rotate(0); rrect(c, -50, -36, 100, 14, 6, '#5a5e68', { lw: 3 }); for (const k of [-1, 1]) rrect(c, k * 46 - 12, -56, 24, 54, 6, '#2a2c34', { lw: 4 }); c.restore(); };
// caderno de planos aberto na mão
export const cadernoMao = (c, s) => { c.save(); c.rotate(-0.1 * s); c.translate(0, -60); rrect(c, -90, -60, 180, 120, 8, '#fffaf0', { lw: 4 }); line(c, [[0, -60], [0, 60]], '#c8c0b0', 3); line(c, [[-76, 34], [-50, 10], [-30, 20], [-10, -24]], '#2f9a5a', 5); circle(c, 44, -16, 20, '#ffe070', { lw: 3 }); for (let k = 0; k < 3; k++) rrect(c, 14, 14 + k * 12, 60 - k * 12, 5, 3, 'rgba(0,0,0,0.3)', { stroke: null }); c.restore(); };
