// "Como reagir a uma queda" — corredor de prédio (piso brilhante, poça d'água), sala de treino com colchões,
// e objetos explicativos: placa de piso molhado, lembranças em bolhas, braço anatômico, ícones de alerta.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, limb } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920;
export const PISO = 1620;      // pés no corredor
export const MAT = 1620;       // topo do colchão na sala de treino
const RODAPE = 1460;           // encontro parede/chão

export function faixa(st, p, m = 600) {
  const k = st.cam, z = 1 + (k.zoom - 1) * p, xc = 540 + (k.x - 540) * p, h = 540 / z + m;
  return [xc - h, xc + h];
}

// ================== CORREDOR ==================
function porta(c, x, cor) {
  rrect(c, x - 130, RODAPE - 560, 260, 560, 6, '#d8d0c2', { lw: 5 });
  rrect(c, x - 108, RODAPE - 540, 216, 540, 4, cor, { lw: 4 });
  rrect(c, x - 80, RODAPE - 500, 160, 200, 6, mix(cor, '#ffffff', 0.12), { stroke: 'rgba(0,0,0,0.25)', lw: 3 });
  rrect(c, x - 80, RODAPE - 270, 160, 200, 6, mix(cor, '#ffffff', 0.12), { stroke: 'rgba(0,0,0,0.25)', lw: 3 });
  circle(c, x + 80, RODAPE - 270, 12, '#e8c860', { lw: 3 });
}
function quadro(c, x, y, seed) {
  const r = rng(seed);
  rrect(c, x - 120, y - 90, 240, 180, 6, '#b88a5a', { lw: 5 });
  rrect(c, x - 104, y - 74, 208, 148, 3, '#e4cfa8', { stroke: null });
  for (let i = 0; i < 4; i++) rrect(c, x - 92 + r() * 100, y - 64 + r() * 80, 50 + r() * 30, 40 + r() * 20, 2, ['#f4f0e0', '#f6d860', '#9ad0f0', '#f4a0a0'][i], { stroke: 'rgba(0,0,0,0.2)', lw: 2 }, (r() - 0.5) * 0.2);
}
function paredeCorredor(c, x0, x1) {
  vgrad(c, x0, -400, x1 - x0, RODAPE + 400, [[0, '#d8dee6'], [0.6, '#e8e2d6'], [1, '#d4cab8']]);
  rrect(c, x0, RODAPE - 420, x1 - x0, 14, 0, '#bfb4a2', { stroke: null });            // faixa (lambri)
  vgrad(c, x0, RODAPE - 406, x1 - x0, 406, [[0, '#b8c4cc'], [1, '#a4b0ba']]);
  for (let i = Math.floor(x0 / 900) - 1; i < x1 / 900 + 1; i++) {
    const x = i * 900;
    porta(c, x + 200, ['#7a5a40', '#5a6a8a', '#6a7a5a'][((i % 3) + 3) % 3]);
    quadro(c, x + 620, RODAPE - 760, 40 + i);
  }
  rrect(c, x0, RODAPE - 30, x1 - x0, 30, 0, '#5a5048', { stroke: null });             // rodapé
  vgrad(c, x0, RODAPE - 120, x1 - x0, 90, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.18)']]);
}
function tetoLuzes(c, x0, x1, t) {
  vgrad(c, x0, -900, x1 - x0, 700, [[0, '#bcc4cc'], [1, '#cfd4d8']]);
  for (let i = Math.floor(x0 / 700) - 1; i < x1 / 700 + 1; i++) {
    const x = i * 700 + 300;
    rrect(c, x - 140, -230, 280, 36, 8, '#fffdf2', { lw: 4 }); glow(c, x, -210, 260, '#fff6dc', 0.7);
    c.save(); c.globalAlpha = 0.12; poly(c, [[x - 140, -200], [x + 140, -200], [x + 420, RODAPE], [x - 420, RODAPE]], '#fff4d8', { stroke: null }); c.restore();
  }
}
function pisoCorredor(c, x0, x1, camx) {
  vgrad(c, x0, RODAPE, x1 - x0, 900, [[0, '#cbbfae'], [0.3, '#ddd2c0'], [1, '#c4b8a4']]);
  c.strokeStyle = 'rgba(90,75,60,0.3)'; c.lineWidth = 4;
  for (let X = Math.floor(x0 / 200) * 200; X < x1; X += 200) { c.beginPath(); c.moveTo(X + (X - camx) * -0.1, RODAPE); c.lineTo(X + (X - camx) * 0.5, 2200); c.stroke(); }
  for (const y of [RODAPE + 40, RODAPE + 110, RODAPE + 220, RODAPE + 380, RODAPE + 600]) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
  // reflexos das luzes no piso encerado
  for (let i = Math.floor(x0 / 700) - 1; i < x1 / 700 + 1; i++) { const x = i * 700 + 300; c.save(); c.globalAlpha = 0.25; ellipse(c, x, RODAPE + 90, 220, 26, '#fffaf0', { stroke: null }); c.restore(); }
}
// poça d'água; braco = 0..1 (a poça cria bracinhos querendo "abraçar")
export function poca(c, x, y, t, { s = 1, respingo = 0, braco = 0, triste = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 0, 150, 30, 'rgba(120,180,230,0.55)', { stroke: 'rgba(80,140,200,0.7)', lw: 3 });
  ellipse(c, -30, -6, 70, 9, 'rgba(255,255,255,0.6)', { stroke: null });
  for (let k = 0; k < 2; k++) { const u = (t * 0.6 + k * 0.5) % 1; c.save(); c.globalAlpha = (1 - u) * 0.5; ellipse(c, 40, 4, 20 + u * 70, 4 + u * 12, null, { stroke: '#ffffff', lw: 2 }); c.restore(); }
  if (respingo > 0 && respingo < 1) for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + 0.8 * (i / 11)), v = respingo, d = 60 + 220 * v; c.save(); c.globalAlpha = 1 - v; circle(c, Math.cos(a) * d, Math.sin(a) * d * 0.9 + v * v * 120, 9 - 4 * v, '#a8dcff', { lw: 2 }); c.restore(); }
  if (braco > 0) {
    for (const sd of [-1, 1]) {
      const b = braco, sway = Math.sin(t * 6 + sd) * 0.2;
      const p0 = [sd * 60, -6], p1 = [sd * (90 + 40 * b), -110 * b], p2 = [sd * (60 + 80 * b) + sway * 60, -200 * b - 30 * triste * -1];
      limb(c, [p0, p1, p2], 26, 'rgba(130,190,240,0.85)', { outline: 'rgba(60,120,190,0.9)', lw: 4 });
      circle(c, p2[0], p2[1], 20, 'rgba(160,210,250,0.95)', { stroke: 'rgba(60,120,190,0.9)', lw: 4 });
    }
    // olhinhos e boca
    for (const sd of [-1, 1]) { ellipse(c, sd * 22, -16, 8, 10, '#ffffff', { stroke: 'rgba(40,90,150,0.9)', lw: 3 }); circle(c, sd * 22, -14, 4, '#1a2a40', { stroke: null }); }
    shape(c, cc => { if (triste) { cc.moveTo(-14, 6); cc.quadraticCurveTo(0, -4, 14, 6); } else { cc.moveTo(-14, -2); cc.quadraticCurveTo(0, 10, 14, -2); } }, null, { stroke: 'rgba(40,90,150,0.9)', lw: 3 });
  }
  c.restore();
}
// placa amarela de piso molhado (só pictograma, sem texto)
export function placaMolhado(c, x, y, s = 1, t = 0, brilho = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (brilho > 0) glow(c, 0, -170, 260, '#ffe060', brilho);
  poly(c, [[-90, 0], [-40, -340], [40, -340], [90, 0], [62, 0], [30, -300], [-30, -300], [-62, 0]], '#f2c818', { lw: 5 });
  poly(c, [[-70, -20], [-34, -320], [34, -320], [70, -20]], '#f6d22a', { lw: 5 });
  rrect(c, -20, -356, 40, 26, 8, '#e8b810', { lw: 4 });
  // pictograma: bonequinho escorregando
  c.save(); c.translate(0, -170); c.rotate(-0.25);
  circle(c, -10, -80, 16, '#1a1a1e', { stroke: null });
  line(c, [[-6, -60], [8, -10]], '#1a1a1e', 12); line(c, [[0, -48], [-34, -66]], '#1a1a1e', 9); line(c, [[2, -42], [36, -40]], '#1a1a1e', 9);
  line(c, [[8, -10], [44, 4]], '#1a1a1e', 11); line(c, [[8, -10], [-14, 30]], '#1a1a1e', 11);
  c.restore();
  for (let k = 0; k < 3; k++) shape(c, cc => { const xx = -30 + k * 30; cc.moveTo(xx - 10, -62); cc.quadraticCurveTo(xx, -74, xx + 10, -62); }, null, { stroke: '#1a1a1e', lw: 5 });
  c.restore();
}
export function corredor(st, t, { desf = 1, extra = null, frente = null } = {}) {
  { const [x0, x1] = faixa(st, 0.75, 900); camadaDesf(st, 0.75, 3 * desf, c => { tetoLuzes(c, x0, x1, t); paredeCorredor(c, x0, x1); }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => { pisoCorredor(c, x0, x1, st.cam.x); extra?.(c); });
  frente?.(st);
}

// ================== SALA DE TREINO ==================
function paredeTreino(c, x0, x1, t) {
  vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#e6dccb'], [1, '#d6c8b0']]);
  for (let i = Math.floor(x0 / 1100) - 1; i < x1 / 1100 + 1; i++) {
    const x = i * 1100;
    // janela com luz
    rrect(c, x + 40, 160, 420, 560, 8, '#bfe2f6', { lw: 6 }); line(c, [[x + 250, 160], [x + 250, 720]], '#8a7a6a', 10); line(c, [[x + 40, 440], [x + 460, 440]], '#8a7a6a', 10);
    glow(c, x + 250, 440, 360, '#fff6dc', 0.4);
    // espaldar (barras de madeira)
    for (let k = 0; k < 4; k++) rrect(c, x + 600 + k * 110, 300, 18, RODAPE - 300, 6, '#b8864a', { lw: 4 });
    for (let k = 0; k < 11; k++) rrect(c, x + 590, 360 + k * 100, 360, 14, 6, '#c8965a', { lw: 3 });
  }
  // proteção acolchoada na parede
  for (let X = Math.floor(x0 / 240) * 240; X < x1; X += 240) rrect(c, X + 4, RODAPE - 330, 232, 330, 14, '#c8584a', { lw: 4 });
}
function raiosTreino(c, x0, x1, t) {
  for (let i = Math.floor(x0 / 1100) - 1; i < x1 / 1100 + 1; i++) { const x = i * 1100 + 250; c.save(); c.globalAlpha = 0.1 + 0.03 * Math.sin(t + i); poly(c, [[x - 210, 300], [x + 210, 300], [x + 700, 2100], [x + 100, 2100]], '#fff4d0', { stroke: null }); c.restore(); }
}
function chaoTreino(c, x0, x1, matX0 = -1e6, matX1 = 1e6) {
  vgrad(c, x0, RODAPE, x1 - x0, 900, [[0, '#c89a62'], [1, '#a87a44']]);
  for (let y = RODAPE + 30; y < 2300; y += 50) line(c, [[x0, y], [x1, y]], 'rgba(90,60,30,0.25)', 3);
  // colchões (tatame azul) com espessura
  const a = Math.max(x0, matX0), b = Math.min(x1, matX1);
  if (b > a) {
    rrect(c, a, MAT + 30, b - a, 60, 10, '#24489a', { lw: 5 });
    vgrad(c, a, MAT - 80, b - a, 112, [[0, '#6a9ae8'], [1, '#4a7ad8']]);
    shape(c, cc => cc.roundRect(a, MAT - 80, b - a, 112, 10), null, { lw: 5 });
    for (let X = Math.ceil(a / 300) * 300; X < b; X += 300) line(c, [[X, MAT - 78], [X + 14, MAT + 88]], 'rgba(20,40,90,0.45)', 4);
    vgrad(c, a, MAT - 80, b - a, 24, [[0, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  }
}
export function treino(st, t, { desf = 1, extra = null, mat = [-1e6, 1e6] } = {}) {
  { const [x0, x1] = faixa(st, 0.75, 900); camadaDesf(st, 0.75, 3.2 * desf, c => paredeTreino(c, x0, x1, t)); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => { chaoTreino(c, x0, x1, mat[0], mat[1]); extra?.(c); raiosTreino(c, x0, x1, t); });
}

// ================== LEMBRANÇAS (bolhas de pensamento) ==================
export function bolha(c, x, y, r, a, fn, { borda = '#ffffff' } = {}) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha *= clamp(a); c.translate(x, y); const k = 0.6 + 0.4 * clamp(a); c.scale(k, k);
  glow(c, 0, 0, r * 1.5, '#fff8e0', 0.5);
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); fn(c, r);
  const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,250,230,0.6)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
  circle(c, 0, 0, r, null, { stroke: borda, lw: 8 });
  c.restore();
}
export function hamburguer(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-110, 20); cc.quadraticCurveTo(-110, -90, 0, -92); cc.quadraticCurveTo(110, -90, 110, 20); cc.closePath(); }, '#e0a04a', { lw: 5 });
  for (const [sx, sy] of [[-50, -50], [0, -66], [40, -40], [70, -60], [-20, -30]]) ellipse(c, sx, sy, 6, 3, '#fff2c8', { stroke: null });
  shape(c, cc => { cc.moveTo(-124, 20); for (let i = 0; i <= 8; i++) cc.lineTo(-124 + i * 31, 20 + (i % 2) * 18); cc.lineTo(124, 10); cc.closePath(); }, '#5ab84a', { lw: 4 });
  rrect(c, -116, 22, 232, 22, 8, '#f4c430', { lw: 4 });
  rrect(c, -112, 40, 224, 34, 14, '#7a3a1e', { lw: 5 });
  rrect(c, -108, 72, 216, 40, 14, '#e0a04a', { lw: 5 });
  for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; c.save(); c.globalAlpha = (1 - u) * 0.6; shape(c, cc => { cc.moveTo(-40 + i * 40, -110 - u * 80); cc.quadraticCurveTo(-20 + i * 40, -140 - u * 80, -40 + i * 40, -170 - u * 80); }, null, { stroke: '#ffffff', lw: 6 }); c.restore(); }
  c.restore();
}
export function cama(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -260, -40, 520, 90, 12, '#8a5a3a', { lw: 5 });
  rrect(c, -280, -140, 40, 200, 10, '#7a4a2a', { lw: 5 });
  rrect(c, -236, -96, 150, 70, 30, '#f6f2ea', { lw: 5 });
  c.restore();
}
export function cobertor(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-120, -60); cc.quadraticCurveTo(40, -120, 250, -70); cc.lineTo(250, -20); cc.lineTo(-120, -20); cc.closePath(); }, '#6a8ad8', { lw: 5 }); for (let k = 0; k < 4; k++) line(c, [[-60 + k * 80, -80], [-40 + k * 80, -24]], 'rgba(255,255,255,0.35)', 5); c.restore(); }

// ================== BRAÇO ANATÔMICO (mão esticada no chão) ==================
// carga: 0..1 (seta de peso + punho vermelho). braco: 0..1 destaca o antebraço
export function bracoAnatomico(c, x, y, s, t, { carga = 0, braco = 0, rachado = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const E = [-360, -520], P = [150, -40], M = [330, 0];   // cotovelo, punho, ponta dos dedos (chão em y=0)
  // chão
  rrect(c, -700, 0, 1400, 40, 0, '#5a6a80', { stroke: null }); line(c, [[-700, 0], [700, 0]], '#9fe8ff', 4);
  // pele (contorno translúcido)
  c.save(); c.globalAlpha = 0.85;
  limb(c, [[-560, -760], E, P], 120, 'rgba(251,247,239,0.25)', { outline: 'rgba(200,240,255,0.8)', lw: 4 });
  shape(c, cc => { cc.moveTo(P[0] - 40, P[1] - 50); cc.quadraticCurveTo(260, -60, 360, -16); cc.lineTo(360, 0); cc.lineTo(110, 0); cc.quadraticCurveTo(90, -20, P[0] - 40, P[1] + 30); cc.closePath(); }, 'rgba(251,247,239,0.25)', { stroke: 'rgba(200,240,255,0.8)', lw: 4 });
  c.restore();
  // ossos: úmero, rádio, ulna, carpos, metacarpos/falanges
  const osso = '#f4ecd6';
  limb(c, [[-560, -760], E], 34, osso, { lw: 4 });
  circle(c, E[0], E[1], 30, osso, { lw: 4 });
  const glowB = braco * (0.6 + 0.4 * Math.sin(t * 10));
  for (const d of [-22, 22]) {
    const a = [E[0] + 10, E[1] + d], b = [P[0] - 30, P[1] + d * 0.6];
    if (glowB > 0) { c.save(); c.globalAlpha = glowB; line(c, [a, b], '#ff8a3a', 46); c.restore(); }
    limb(c, [a, b], 18, osso, { lw: 4 });
  }
  for (let i = 0; i < 6; i++) circle(c, P[0] - 10 + (i % 3) * 22, P[1] - 18 + Math.floor(i / 3) * 24, 12, osso, { lw: 3 });
  for (let k = 0; k < 4; k++) limb(c, [[P[0] + 40, P[1] - 30 + k * 18], [240 + k * 6, -20 + k * 4], [330 - k * 10, -8 + k * 2]], 8, osso, { lw: 3 });
  // carga no punho
  if (carga > 0) {
    const pul = 0.6 + 0.4 * Math.sin(t * 14);
    glow(c, P[0], P[1], 220, '#ff2a2a', carga * pul);
    for (let k = 0; k < 3; k++) { const u = (t * 1.4 + k / 3) % 1; c.save(); c.globalAlpha = carga * (1 - u); circle(c, P[0], P[1], 40 + u * 160, null, { stroke: '#ff4a3a', lw: 6 }); c.restore(); }
    // seta de peso enorme descendo pelo braço
    c.save(); c.globalAlpha = carga; c.translate(-560, -760); c.rotate(Math.atan2(P[1] + 760, P[0] + 560) - Math.PI / 2);
    const L = 300, off = Math.sin(t * 8) * 10;
    poly(c, [[-40, -L - 160 + off], [40, -L - 160 + off], [40, -170 + off], [90, -170 + off], [0, -60 + off], [-90, -170 + off], [-40, -170 + off]], '#ff4a3a', { lw: 5 });
    c.restore();
  }
  if (rachado > 0) { c.save(); c.globalAlpha = rachado; line(c, [[P[0] - 40, P[1] - 50], [P[0] - 20, P[1] - 20], [P[0] - 44, P[1] + 4], [P[0] - 18, P[1] + 34]], '#ffffff', 6); c.restore(); }
  c.restore();
}

// ================== ÍCONES ==================
export function alerta(c, x, y, s, t, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  glow(c, 0, 0, 220, '#ff3a2a', 0.5 + 0.3 * Math.sin(t * 12));
  shape(c, cc => { cc.moveTo(0, -130); cc.lineTo(130, 100); cc.lineTo(-130, 100); cc.closePath(); }, '#ffcc1a', { lw: 10 });
  rrect(c, -14, -60, 28, 100, 12, '#1a1a1e', { stroke: null }); circle(c, 0, 70, 16, '#1a1a1e', { stroke: null });
  c.restore();
}
export function raioDor(c, x, y, s, t, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * (1 + 0.1 * Math.sin(t * 20)), s * (1 + 0.1 * Math.sin(t * 20)));
  glow(c, 0, 0, 120, '#ff3a2a', 0.6);
  poly(c, [[-20, -80], [30, -80], [6, -14], [40, -14], [-26, 90], [-6, 14], [-40, 14]], '#ff4a2a', { lw: 5 });
  c.restore();
}
export function tontura(c, x, y, s, t, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 4; i++) { const ang = t * 4 + i / 4 * TAU, px = Math.cos(ang) * 120, py = Math.sin(ang) * 36; poly(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const b = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 22; return [px + Math.cos(b) * r, py + Math.sin(b) * r]; }), '#ffe060', { lw: 3 }); }
  c.save(); c.rotate(t * 3); shape(c, cc => { for (let k = 0; k < 60; k++) { const b = k * 0.35, r = 4 + k * 0.9; const px = Math.cos(b) * r, py = Math.sin(b) * r * 0.5 - 70; k ? cc.lineTo(px, py) : cc.moveTo(px, py); } }, null, { stroke: '#7a5ad8', lw: 6 }); c.restore();
  c.restore();
}
export function ossoIcone(c, x, y, s, t, a = 1, quebra = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  glow(c, 0, 0, 140, '#ffffff', 0.4);
  const g = 14 * quebra;
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * g, 0); c.rotate(sd * 0.12 * quebra);
    shape(c, cc => { cc.moveTo(sd * 4, -16); cc.lineTo(sd * 80, -16); cc.arc(sd * 92, -22, 18, Math.PI * (sd > 0 ? 0.6 : 0.4), Math.PI * (sd > 0 ? 2.2 : 0.6 + 1.6), sd < 0); cc.lineTo(sd * 80, 16); cc.lineTo(sd * 4, 16); }, '#f6f0dc', { lw: 5 });
    circle(c, sd * 92, 22, 18, '#f6f0dc', { lw: 5 }); circle(c, sd * 92, -22, 18, '#f6f0dc', { lw: 5 }); rrect(c, sd > 0 ? 4 : -84, -16, 80, 32, 0, '#f6f0dc', { stroke: null });
    c.restore(); }
  line(c, [[-g, -20], [g * 0.4, -6], [-g * 0.6, 6], [g, 20]], '#e2473a', 5);
  c.restore();
}
export function telefoneMao(on = 1) { return (c, s, t) => { c.save(); c.rotate(-0.3 * s); rrect(c, -18, -64, 36, 70, 7, '#1a1a20', { lw: 4 }); rrect(c, -13, -58, 26, 56, 3, on ? '#7ad8a0' : '#2a3040', { stroke: null }); c.restore(); if (on) { for (let k = 0; k < 3; k++) { const u = (t * 1.5 + k / 3) % 1; c.save(); c.globalAlpha = 1 - u; shape(c, cc => cc.arc(0, -40, 30 + u * 50, -0.8, 0.8), null, { stroke: '#7ad8a0', lw: 4 }); c.restore(); } } }; }
// equipamento exagerado (capacete, joelheiras e plástico-bolha)
export function plasticoBolha(c, Q, t, a = 1) {
  if (a <= 0.01) return;
  const [cx, cy] = Q.toWorld(0, -170), s = Q.s;
  c.save(); c.globalAlpha *= a * 0.85;
  rrect(c, cx - 110 * s, cy - 100 * s, 220 * s, 200 * s, 40 * s, 'rgba(220,240,255,0.35)', { stroke: 'rgba(160,210,240,0.9)', lw: 4 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) circle(c, cx + (-80 + i * 40) * s, cy + (-70 + j * 36) * s, 13 * s, 'rgba(255,255,255,0.35)', { stroke: 'rgba(160,210,240,0.8)', lw: 2 });
  c.restore();
}
export function capacete(c, Q) {
  const [hx, hy] = Q.cabeca(), r = 80 * Q.s * (Q.d.cab || 1);
  shape(c, cc => { cc.arc(hx, hy - 6 * Q.s, r + 6, Math.PI * 1.02, Math.PI * 1.98); cc.closePath(); }, '#e2473a', { lw: 5 });
  ellipse(c, hx - r * 0.3, hy - r * 0.62, r * 0.3, r * 0.1, 'rgba(255,255,255,0.4)', { stroke: null }, -0.3);
  shape(c, cc => { cc.moveTo(hx - r + 4, hy - 4); cc.quadraticCurveTo(hx, hy + r * 1.1, hx + r - 4, hy - 4); }, null, { stroke: '#3a3a44', lw: 4 });
}
export function medidor(c, x, y, h, nivel, t) {   // termômetro de risco: vermelho em cima, verde embaixo
  c.save(); c.translate(x, y);
  rrect(c, -46, -h, 92, h, 46, '#1c2230', { lw: 6 });
  const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#ff3a2a'); g.addColorStop(0.5, '#f4c430'); g.addColorStop(1, '#3ad06a');
  c.save(); c.beginPath(); c.roundRect(-34, -h + 12, 68, h - 24, 34); c.clip(); c.fillStyle = g; const top = -12 - (h - 24) * nivel; c.fillRect(-34, top, 68, -12 - top + 0); c.restore();
  circle(c, 0, 20, 64, nivel > 0.6 ? '#ff3a2a' : nivel > 0.35 ? '#f4c430' : '#3ad06a', { lw: 6 });
  glow(c, 0, 20, 120, nivel > 0.6 ? '#ff3a2a' : '#3ad06a', 0.4);
  for (let k = 1; k < 5; k++) line(c, [[46, -h * k / 5], [70, -h * k / 5]], '#e8e8f0', 5);
  c.restore();
}
export function marca(c, x, y, s, ok, a = 1) {   // ✓ verde ou ✗ vermelho
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  circle(c, 0, 0, 70, ok ? '#3ad06a' : '#ff3a2a', { lw: 7 });
  if (ok) line(c, [[-34, 2], [-8, 28], [36, -26]], '#ffffff', 16); else { line(c, [[-28, -28], [28, 28]], '#ffffff', 16); line(c, [[28, -28], [-28, 28]], '#ffffff', 16); }
  c.restore();
}
