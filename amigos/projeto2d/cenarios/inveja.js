// "Tipos de pessoas que sentem inveja de você" — balões com ícones, celular gigante, feed de rede social (sem texto), troféus, prédio, prova aprovada.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut, easeBack } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, star5, sparkle } from '../motor/desenho.js';
export * from './desculpas.js';

// ---------- ícones ----------
export function trofeu(c, x, y, s = 1, cor = '#f4c430') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-50, -120); cc.lineTo(50, -120); cc.quadraticCurveTo(50, -40, 0, -30); cc.quadraticCurveTo(-50, -40, -50, -120); cc.closePath(); }, cor, { lw: 5 }); for (const s2 of [-1, 1]) shape(c, cc => { cc.arc(s2 * 56, -90, 22, 0, TAU); }, null, { stroke: cor, lw: 9 }); rrect(c, -10, -32, 20, 30, 3, mix(cor, '#000', 0.1), { lw: 4 }); rrect(c, -40, -4, 80, 18, 4, '#8a5a32', { lw: 4 }); star5(c, 0, -82, 16, '#fff6c8', { stroke: null }); c.restore(); }
export function predio(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -70, -320, 140, 320, 6, '#5a7ab8', { lw: 5 }); poly(c, [[-70, -320], [0, -380], [70, -320]], '#3a5a98', { lw: 5 }); for (let j = 0; j < 7; j++) for (let k = 0; k < 3; k++) rrect(c, -52 + k * 38, -296 + j * 40, 26, 24, 3, (j + k + Math.floor(t * 2)) % 3 ? '#fff2b0' : '#9ac8f0', { lw: 2 }); circle(c, 0, -340, 16, '#f4c430', { lw: 3 }); c.restore(); }
export function sinalInterrog(c, x, y, s = 1, cor = '#e2473a') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-26, -40); cc.quadraticCurveTo(-26, -76, 4, -76); cc.quadraticCurveTo(34, -76, 34, -46); cc.quadraticCurveTo(34, -24, 8, -12); cc.lineTo(8, 6); }, null, { stroke: OUT, lw: 22 }); shape(c, cc => { cc.moveTo(-26, -40); cc.quadraticCurveTo(-26, -76, 4, -76); cc.quadraticCurveTo(34, -76, 34, -46); cc.quadraticCurveTo(34, -24, 8, -12); cc.lineTo(8, 6); }, null, { stroke: cor, lw: 12 }); circle(c, 8, 34, 11, cor, { lw: 4 }); c.restore(); }
export function balanca(c, x, y, s = 1, inc = 0) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, -90], [0, 40]], '#8a8e96', 8); rrect(c, -40, 40, 80, 14, 4, '#8a8e96', { lw: 3 }); c.save(); c.translate(0, -90); c.rotate(inc); line(c, [[-90, 0], [90, 0]], '#8a8e96', 8); for (const sd of [-1, 1]) { line(c, [[sd * 90, 0], [sd * 70, 50]], '#8a8e96', 3); line(c, [[sd * 90, 0], [sd * 110, 50]], '#8a8e96', 3); shape(c, cc => { cc.moveTo(sd * 90 - 34, 50); cc.quadraticCurveTo(sd * 90, 80, sd * 90 + 34, 50); cc.closePath(); }, '#f4c430', { lw: 3 }); } c.restore(); c.restore(); }
export function maoMeh(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 9) * 0.3); rrect(c, -36, -30, 72, 60, 20, '#fbf7ef', { lw: 4 }); for (let k = 0; k < 4; k++) rrect(c, -32 + k * 18, -66, 14, 40, 7, '#fbf7ef', { lw: 3 }); rrect(c, 30, -20, 30, 14, 7, '#fbf7ef', { lw: 3 }); c.restore(); }
export function lupa(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); line(c, [[30, 30], [80, 80]], '#5a3a20', 14); circle(c, 0, 0, 44, 'rgba(200,230,255,0.35)', { stroke: '#2a2a30', lw: 8 }); line(c, [[-20, -20], [-6, -30]], 'rgba(255,255,255,0.8)', 5); c.restore(); }
export const lupaMao = (c, s) => lupa(c, 10, -60, 0.8, -0.6 * s);
// balão de pensamento/fala só com ícone
export function balaoIcone(c, x, y, s, k, desenha, { pens = 0, lado = 1 } = {}) {
  if (k <= 0.01) return; const e = easeBack(clamp(k * 1.3));
  c.save(); c.translate(x, y); c.scale(s * e, s * e);
  if (pens) { circle(c, -lado * 70, 150, 14, '#ffffff', { lw: 4 }); circle(c, -lado * 40, 118, 22, '#ffffff', { lw: 4 }); ellipse(c, 0, 0, 150, 110, '#ffffff', { lw: 5 }); }
  else { shape(c, cc => { cc.roundRect(-140, -100, 280, 200, 60); }, '#ffffff', { lw: 5 }); shape(c, cc => { cc.moveTo(-lado * 30, 96); cc.lineTo(-lado * 80, 150); cc.lineTo(-lado * 0, 98); }, '#ffffff', { lw: 5 }); rrect(c, -lado * 40 - 10, 90, 60, 12, 4, '#ffffff', { stroke: null }); }
  desenha(c); c.restore();
}

// ---------- celulares ----------
export const celNovoMao = (brilho = 1) => (c, s, t) => { c.save(); c.rotate(-0.2 * s); glow(c, 0, -40, 90, '#bfe8ff', 0.5 * brilho); rrect(c, -24, -84, 48, 92, 10, '#d8dce6', { lw: 4 }); rrect(c, -19, -78, 38, 80, 6, '#3a6ab8', { stroke: null }); line(c, [[-12, -70], [8, -10]], 'rgba(255,255,255,0.4)', 6); circle(c, -8, -70, 5, '#1a1a20', { stroke: null }); c.restore(); };
export const celMarcosMao = (c, s, t) => { c.save(); c.rotate(-0.1 * s); rrect(c, -50, -150, 100, 170, 14, '#1a1a20', { lw: 5 }); vgrad(c, -42, -142, 84, 154, [[0, '#8a5cc7'], [1, '#e85a9a']]); for (let k = 0; k < 3; k++) circle(c, -26 + k * 0, -120 + k * 26, 10, '#2a2a30', { lw: 3 }); c.restore(); };
// celular gigante deitado na mesa (vista frontal-baixa)
export function celGigante(c, x, y, s = 1, t = 0, brilho = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, -40, 260, '#e0b8ff', 0.4 * brilho);
  shape(c, cc => { cc.moveTo(-190, 0); cc.lineTo(190, 0); cc.lineTo(160, -56); cc.lineTo(-160, -56); cc.closePath(); }, '#1a1a20', { lw: 5 });
  shape(c, cc => { cc.moveTo(-176, -6); cc.lineTo(176, -6); cc.lineTo(150, -50); cc.lineTo(-150, -50); cc.closePath(); }, '#8a5cc7', { stroke: null });
  line(c, [[-120, -44], [-40, -10]], 'rgba(255,255,255,0.45)', 8);
  for (let k = 0; k < 4; k++) circle(c, 120 + (k % 2) * 22, -40 + Math.floor(k / 2) * 14, 7, '#2a2a30', { lw: 2 });
  c.restore();
}
// celular gigante em close (de frente, desenhado em tela)
export function celGiganteClose(c, cx, cy, s, t) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  glow(c, 0, 0, 700, '#e0b8ff', 0.35);
  rrect(c, -300, -520, 600, 1040, 60, '#1a1a20', { lw: 7 });
  c.save(); c.beginPath(); c.roundRect(-274, -494, 548, 988, 44); c.clip(); vgrad(c, -274, -494, 548, 988, [[0, '#8a5cc7'], [0.6, '#e85a9a'], [1, '#f4a040']]); for (let i = 0; i < 3; i++) circle(c, -120 + i * 120, 200 - i * 120, 120 - i * 20, 'rgba(255,255,255,0.12)', { stroke: null }); c.restore();
  rrect(c, -60, -480, 120, 26, 13, '#0a0a10', { stroke: null });
  c.restore();
}

// ---------- conquistas ----------
export const provaOkMao = (c, s) => { c.save(); c.rotate(-0.2 * s); rrect(c, -56, -150, 112, 150, 4, '#ffffff', { lw: 4 }); for (let k = 0; k < 5; k++) rrect(c, -40, -130 + k * 18, 70 - (k % 2) * 24, 6, 3, '#d6dae6', { stroke: null }); line(c, [[-30, -54], [-8, -30], [36, -84]], '#35a868', 12); circle(c, 30, -24, 16, '#e2473a', { lw: 3 }); star5(c, 30, -24, 9, '#f4c430', { stroke: null }); c.restore(); };
export const caixaTenis = (c, s) => { c.save(); c.rotate(-0.1 * s); rrect(c, -70, -70, 140, 70, 6, '#e2473a', { lw: 4 }); shape(c, cc => { cc.moveTo(-60, -70); cc.quadraticCurveTo(-40, -110, 10, -104); cc.lineTo(60, -96); cc.quadraticCurveTo(70, -80, 56, -70); cc.closePath(); }, '#f4f4ee', { lw: 4 }); line(c, [[-20, -96], [20, -90]], '#2f7fe0', 5); c.restore(); };
export const crachaMao = (c, s) => { c.save(); c.rotate(-0.15 * s); rrect(c, -50, -110, 100, 120, 10, '#f4c430', { lw: 4 }); star5(c, 0, -60, 30, '#ffffff', { lw: 3 }); rrect(c, -30, -20, 60, 10, 5, 'rgba(0,0,0,0.25)', { stroke: null }); c.restore(); };
export function confete(c, x0, x1, y0, y1, t, a0 = 0, n = 26, seed = 5) { for (let i = 0; i < n; i++) { const r = rng(i + seed), f = ((t - a0) * (0.5 + r() * 0.4) + r()) % 1; c.save(); c.translate(lerp(x0, x1, r()) + Math.sin(t * 3 + i) * 20, lerp(y0, y1, f)); c.rotate(t * 4 + i); rrect(c, -7, -11, 14, 22, 3, ['#e2302a', '#f4c430', '#2f7fe0', '#35a868', '#e85a9a'][i % 5], { stroke: null }); c.restore(); } }

// ---------- feed (rede social, sem texto) ----------
const AV = '#2f5aa8';   // avatar do Nando (camisa azul)
function postArte(c, tipo, w, h, t) {
  if (tipo === 'praia') { vgrad(c, 0, 0, w, h, [[0, '#7ac8f0'], [0.55, '#bfe8ff'], [0.56, '#3a9ad8'], [0.75, '#4ab0e0'], [0.76, '#f4dca0'], [1, '#e8c888']]); circle(c, w * 0.78, h * 0.22, 46, '#fff2a0', { stroke: null }); rrect(c, w * 0.2, h * 0.6, 14, h * 0.25, 4, '#8a5a32', { lw: 3 }); for (let k = 0; k < 5; k++) { c.save(); c.translate(w * 0.2 + 7, h * 0.6); c.rotate(-1.6 + k * 0.5); ellipse(c, 0, -50, 16, 56, '#35a868', { lw: 3 }); c.restore(); } nandoMini(c, w * 0.55, h * 0.86, 1); }
  else if (tipo === 'compras') { vgrad(c, 0, 0, w, h, [[0, '#fde0ea'], [1, '#f0a0c0']]); for (let k = 0; k < 3; k++) { const x = w * (0.25 + k * 0.25), cor = ['#e2473a', '#2f7fe0', '#f4c430'][k]; rrect(c, x - 50, h * 0.45, 100, 120, 8, cor, { lw: 4 }); shape(c, cc => cc.arc(x, h * 0.45, 26, Math.PI, 0), null, { stroke: OUT, lw: 6 }); } star5(c, w * 0.85, h * 0.2, 26, '#fff6c8', { lw: 3 }); }
  else if (tipo === 'trofeu') { vgrad(c, 0, 0, w, h, [[0, '#2a2460'], [1, '#5a3a90']]); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t; line(c, [[w / 2 + Math.cos(a) * 90, h * 0.5 + Math.sin(a) * 90], [w / 2 + Math.cos(a) * 160, h * 0.5 + Math.sin(a) * 160]], 'rgba(255,240,170,0.6)', 8); } trofeu(c, w / 2, h * 0.68, 1.3); }
  else if (tipo === 'mapa') { vgrad(c, 0, 0, w, h, [[0, '#e8f4d8'], [1, '#cfe8b8']]); shape(c, cc => { cc.moveTo(30, h * 0.8); cc.bezierCurveTo(w * 0.3, h * 0.2, w * 0.6, h * 0.9, w - 60, h * 0.25); }, null, { stroke: '#e2473a', lw: 8 }); for (const [px, py] of [[30, h * 0.8], [w - 60, h * 0.25]]) { circle(c, px, py - 30, 22, '#e2473a', { lw: 4 }); poly(c, [[px - 14, py - 22], [px + 14, py - 22], [px, py]], '#e2473a', { lw: 4 }); } c.save(); c.translate(w * 0.5, h * 0.45); c.rotate(-0.5); poly(c, [[-50, 0], [50, 0], [60, -10], [-40, -10]], '#ffffff', { lw: 3 }); poly(c, [[-10, -6], [20, -6], [-20, -50]], '#ffffff', { lw: 3 }); c.restore(); }
  else if (tipo === 'dinheiro') { vgrad(c, 0, 0, w, h, [[0, '#dff4d8'], [1, '#a8d898']]); for (let k = 0; k < 6; k++) { c.save(); c.translate(w * 0.5 + (k % 2 ? 30 : -30), h * 0.78 - k * 34); c.rotate((k % 3 - 1) * 0.08); rrect(c, -130, -30, 260, 60, 6, '#5ab06a', { lw: 4 }); circle(c, 0, 0, 20, '#8ad09a', { lw: 3 }); rrect(c, -116, -20, 30, 40, 4, '#8ad09a', { stroke: null }); rrect(c, 86, -20, 30, 40, 4, '#8ad09a', { stroke: null }); c.restore(); } for (let k = 0; k < 4; k++) { ellipse(c, w * 0.2 + k * 14, h * 0.86 - k * 14, 46, 14, '#f4c430', { lw: 4 }); } sparkle(c, w * 0.78, h * 0.22, 30, '#ffffff', 1); }
  else if (tipo === 'caderno') { vgrad(c, 0, 0, w, h, [[0, '#f4ecd8'], [1, '#e0d0b0']]); c.save(); c.translate(w / 2, h / 2 + 10); c.rotate(-0.06); rrect(c, -170, -130, 340, 260, 10, '#fffaf0', { lw: 5 }); line(c, [[0, -130], [0, 130]], '#c8c0b0', 4); for (let k = 0; k < 6; k++) circle(c, 0, -110 + k * 44, 6, '#8a8e96', { stroke: null }); line(c, [[-150, 80], [-110, 40], [-80, 60], [-30, -40]], '#2f9a5a', 8); poly(c, [[-30, -40], [-50, -30], [-26, -60]], '#2f9a5a', { stroke: null }); circle(c, 80, -30, 40, '#ffe070', { lw: 4 }); rrect(c, 64, 10, 32, 24, 4, '#a8acb8', { lw: 3 }); for (let k = 0; k < 3; k++) rrect(c, 30, 60 + k * 20, 110 - k * 20, 8, 4, 'rgba(0,0,0,0.25)', { stroke: null }); c.restore(); }
  else if (tipo === 'mudanca') { vgrad(c, 0, 0, w, h, [[0, '#f4e8d0'], [1, '#e0c8a0']]); for (const [x, y, s2] of [[0.3, 0.8, 1], [0.62, 0.8, 0.9], [0.46, 0.55, 0.8]]) { rrect(c, w * x - 70 * s2, h * y - 110 * s2, 140 * s2, 110 * s2, 6, '#c8925a', { lw: 4 }); line(c, [[w * x - 70 * s2, h * y - 80 * s2], [w * x + 70 * s2, h * y - 80 * s2]], '#e8c080', 8); } c.save(); c.translate(w * 0.8, h * 0.3); rrect(c, -14, 0, 28, 70, 6, '#f4c430', { lw: 3 }); circle(c, 0, -10, 24, '#f4c430', { lw: 4 }); circle(c, 0, -10, 9, '#e0c8a0', { stroke: null }); c.restore(); }
  else { vgrad(c, 0, 0, w, h, [[0, '#ffd8a0'], [1, '#f4a040']]); rrect(c, w * 0.15, h * 0.5, w * 0.7, h * 0.22, 30, '#e2473a', { lw: 5 }); rrect(c, w * 0.3, h * 0.36, w * 0.4, h * 0.18, 26, '#e2473a', { lw: 5 }); rrect(c, w * 0.34, h * 0.39, w * 0.32, h * 0.12, 14, '#bfe8ff', { lw: 3 }); for (const k of [0.3, 0.7]) circle(c, w * k, h * 0.74, 34, '#2a2a30', { lw: 4 }); }
}
function nandoMini(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -40, -110, 80, 110, 20, AV, { lw: 4 }); for (let k = 0; k < 3; k++) line(c, [[-36, -90 + k * 28], [36, -90 + k * 28]], '#5a8ad8', 6); circle(c, 0, -150, 44, '#fbf7ef', { lw: 4 }); for (const sd of [-1, 1]) circle(c, sd * 14, -154, 5, OUT, { stroke: null }); shape(c, cc => cc.arc(0, -142, 14, 0.2, Math.PI - 0.2), null, { lw: 4 }); shape(c, cc => { cc.moveTo(-44, -160); cc.quadraticCurveTo(-40, -200, 0, -198); cc.quadraticCurveTo(40, -200, 44, -160); cc.quadraticCurveTo(20, -176, -44, -160); cc.closePath(); }, '#3a2414', { lw: 3 }); rrect(c, 40, -150, 16, 80, 8, '#fbf7ef', { lw: 3 }); c.restore(); }
// tela com um post; rol = deslocamento vertical (rolagem), curtir 0..1 = polegar sobre o coração
export function telaFeed(c, cx, cy, s, { posts = ['praia'], rol = 0, t = 0, polegar = null, coracao = 0 } = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  glow(c, 0, 0, 640, '#bfe4ff', 0.22);
  rrect(c, -240, -470, 480, 940, 56, '#111116', { lw: 6 });
  c.save(); c.beginPath(); c.roundRect(-218, -448, 436, 896, 40); c.clip();
  rrect(c, -220, -450, 440, 900, 0, '#ffffff', { stroke: null });
  c.save(); c.translate(0, -rol);
  posts.forEach((tipo, i) => {
    const y0 = -420 + i * 640;
    circle(c, -170, y0 + 30, 28, AV, { lw: 3 }); circle(c, -170, y0 + 22, 12, '#fbf7ef', { stroke: null });
    rrect(c, -126, y0 + 18, 140, 14, 7, 'rgba(0,0,0,0.55)', { stroke: null }); rrect(c, -126, y0 + 40, 90, 10, 5, 'rgba(0,0,0,0.2)', { stroke: null });
    c.save(); c.translate(-218, y0 + 76); c.beginPath(); c.rect(0, 0, 436, 436); c.clip(); postArte(c, tipo, 436, 436, t); c.restore();
    const hy = y0 + 548, hx = -180, cheio = coracao > 0.5 && i === posts.length - 1;
    shape(c, cc => { cc.moveTo(hx, hy + 14); cc.bezierCurveTo(hx - 30, hy - 8, hx - 14, hy - 30, hx, hy - 14); cc.bezierCurveTo(hx + 14, hy - 30, hx + 30, hy - 8, hx, hy + 14); cc.closePath(); }, cheio ? '#e2473a' : null, { stroke: cheio ? '#e2473a' : OUT, lw: 4 });
    shape(c, cc => { cc.roundRect(-130, hy - 22, 44, 36, 10); }, null, { stroke: OUT, lw: 4 });
    poly(c, [[-60, hy - 16], [-20, hy - 2], [-60, hy + 12], [-52, hy - 2]], null, { stroke: OUT, lw: 4 });
    rrect(c, -190, hy + 34, 260, 12, 6, 'rgba(0,0,0,0.45)', { stroke: null });
  });
  c.restore();
  c.restore();
  if (polegar) { const [px, py] = polegar; ellipse(c, px + 60, py + 150, 70, 130, '#fbf7ef', { lw: 6 }, -0.3); ellipse(c, px, py, 30, 38, '#fbf7ef', { lw: 5 }, -0.3); ellipse(c, px - 4, py - 14, 16, 12, 'rgba(240,200,190,0.9)', { stroke: null }, -0.3); }
  c.restore();
}
