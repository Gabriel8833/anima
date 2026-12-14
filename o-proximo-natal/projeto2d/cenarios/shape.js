// SHAPE — quarto escuro, espelho, luz fria do presente e luz quente das lembranças, objetos da passagem do tempo.
import { clamp, lerp, TAU, rng, mix } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, limb, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { halter } from './mog.js';

export const W = 1080, H = 1920, CHAO = 1700;

// ---------- tons ----------
export function frio(st, k = 1) {   // presente: frio, acinzentado
  if (k <= 0.01) return; const c = st.c;
  c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.45 * k; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.42 * k; c.fillStyle = '#5a6a90'; c.fillRect(0, 0, W, H); c.restore();
}
export function quente(st, k = 1) {   // lembrança: dourado, com halo
  if (k <= 0.01) return; const c = st.c;
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.55 * k; c.fillStyle = '#ffb050'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.18 * k; const g = c.createRadialGradient(W * 0.5, H * 0.35, 50, W * 0.5, H * 0.35, H * 0.8); g.addColorStop(0, '#ffd8a0'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
// bordas "de memória": vinheta clara e desfocada nas bordas
export function bordaMemoria(st, k = 1) {
  if (k <= 0.01) return; const c = st.c; c.save();
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(255,230,190,0)'); g.addColorStop(1, `rgba(255,230,190,${0.55 * k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
// partículas de poeira flutuando na luz
export function poeiraLuz(c, x0, x1, y0, y1, t, a = 1, n = 40, cor = '#e8f0ff', seed = 3) {
  if (a <= 0.01) return; const r = rng(seed); c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0), sp = 0.2 + r() * 0.5, x = bx + Math.sin(t * sp + i) * 30, y = by + Math.cos(t * sp * 0.7 + i) * 24; circle(c, x, y, 1.5 + r() * 2.5, cor, { stroke: null, alpha: a * (0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))) }); }
  c.restore();
}

// ---------- quarto escuro com luar ----------
export const QS = { espelho: [540, 1850], janela: [-420, 520, 520, 700], cama: -700, guarda: 1450 };
export function quarto(st, t, { lua = 1, abajur = 0, extraFundo = null, extra = null, desf = 1 } = {}) {
  camadaDesf(st, 0.9, 2 * desf, c => {
    vgrad(c, -1800, -200, 4400, CHAO + 200, [[0, '#1a2034'], [1, '#2a3048']]);
    for (let x = -1800; x < 2600; x += 160) line(c, [[x, -200], [x, CHAO]], 'rgba(0,0,0,0.12)', 3);
    const [jx, jy, jw, jh] = QS.janela;
    rrect(c, jx - 20, jy - 20, jw + 40, jh + 40, 6, '#3a4058', { lw: 6 });
    vgrad(c, jx, jy, jw, jh, [[0, '#0e1630'], [1, '#2a3a68']]);
    circle(c, jx + jw * 0.7, jy + 150, 54, '#e8eef8', { stroke: null }); glow(c, jx + jw * 0.7, jy + 150, 200, '#c8d8ff', 0.5 * lua);
    for (let i = 0; i < 4; i++) rrect(c, jx + 40 + i * 120, jy + jh - 120 - (i % 2) * 60, 80, 120 + (i % 2) * 60, 2, '#0a0e1c', { stroke: null });
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#3a4058', 10); line(c, [[jx, jy + jh / 2], [jx + jw, jy + jh / 2]], '#3a4058', 10);
    // cortina
    shape(c, cc => { cc.moveTo(jx - 60, jy - 40); cc.quadraticCurveTo(jx + 40, jy + 300, jx - 20, jy + jh + 80); cc.lineTo(jx - 120, jy + jh + 80); cc.lineTo(jx - 120, jy - 40); cc.closePath(); }, '#2a2a40', { lw: 5 });
    // quadro com foto antiga (silhueta flexionando, sem texto)
    rrect(c, 900, 560, 240, 300, 6, '#5a4630', { lw: 6 }); rrect(c, 920, 580, 200, 260, 2, '#3a3020', { stroke: null }); circle(c, 1020, 660, 26, '#1a1610', { stroke: null }); poly(c, [[985, 700], [1055, 700], [1045, 800], [995, 800]], '#1a1610', { stroke: null }); for (const s of [-1, 1]) line(c, [[1020 + s * 34, 708], [1020 + s * 70, 690], [1020 + s * 66, 650]], '#1a1610', 16);
    // guarda-roupa
    rrect(c, QS.guarda - 220, 700, 440, CHAO - 700, 8, '#3a3446', { lw: 6 }); line(c, [[QS.guarda, 710], [QS.guarda, CHAO]], '#2a2436', 6); for (const s of [-1, 1]) circle(c, QS.guarda + s * 30, 1200, 10, '#8a8090', { lw: 3 });
    extraFundo?.(c);
  });
  st.mundo(c => {
    vgrad(c, -1800, CHAO, 4400, 800, [[0, '#2a2a3a'], [1, '#1a1a26']]);
    for (let x = -1800; x < 2600; x += 140) line(c, [[x, CHAO], [x + (x - 540) * 0.5, CHAO + 700]], 'rgba(0,0,0,0.2)', 4);
    // cama
    rrect(c, QS.cama - 380, CHAO - 300, 60, 300, 8, '#3a3040', { lw: 5 }); rrect(c, QS.cama - 340, CHAO - 170, 760, 130, 20, '#4a5068', { lw: 5 }); rrect(c, QS.cama - 320, CHAO - 210, 200, 60, 20, '#8a90a8', { lw: 4 });
    // halteres esquecidos no canto
    halter(c, 1180, CHAO + 30, 1.1); halter(c, 1290, CHAO + 40, 1.1);
    extra?.(c);
  });
  // feixe de luar entrando pela janela
  const c = st.c; const k = st.cam;
  if (lua > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.16 * lua; const [jx, jy, jw, jh] = QS.janela; const sx = (x, y) => [W / 2 + (x - k.x) * k.zoom * 0.95, H / 2 + (y - k.y) * k.zoom * 0.95]; const p1 = sx(jx, jy), p2 = sx(jx + jw, jy), p3 = sx(jx + jw + 900, CHAO + 300), p4 = sx(jx + 500, CHAO + 300); c.fillStyle = '#a8c0ff'; c.beginPath(); c.moveTo(...p1); c.lineTo(...p2); c.lineTo(...p3); c.lineTo(...p4); c.closePath(); c.fill(); c.restore(); }
  if (abajur > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = abajur; const g = c.createRadialGradient(W * 0.15, H * 0.6, 20, W * 0.15, H * 0.6, 900); g.addColorStop(0, 'rgba(255,190,120,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
}

// moldura do espelho (no mundo) e reflexos do vidro (na tela)
export function molduraEspelho(c, x, y0, y1, w) {
  c.save(); c.lineWidth = 34; c.strokeStyle = '#7a6650'; c.strokeRect(x - w / 2, y0, w, y1 - y0); c.lineWidth = 8; c.strokeStyle = '#b8a080'; c.strokeRect(x - w / 2 - 14, y0 - 14, w + 28, y1 - y0 + 28); c.restore();
}
export function vidro(st, a = 1, t = 0) {
  if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen';
  for (const [x, w, al] of [[120, 160, 0.06], [330, 60, 0.05], [760, 220, 0.045]]) { c.globalAlpha = al * a; c.fillStyle = '#d8e4ff'; c.beginPath(); c.moveTo(x + t * 4, 0); c.lineTo(x + w + t * 4, 0); c.lineTo(x + w - 500 + t * 4, H); c.lineTo(x - 500 + t * 4, H); c.closePath(); c.fill(); }
  c.restore();
}

// ---------- objetos ----------
export const halterMao = (s = 0.9, rot = 0) => (c, side) => { c.save(); c.rotate(rot * side); halter(c, 0, -4, s); c.restore(); };
export const toalhaMao = () => (c, side) => { c.save(); c.rotate(-0.2 * side); shape(c, cc => { cc.moveTo(-14, -10); cc.quadraticCurveTo(-30, 60, -18, 130); cc.lineTo(22, 130); cc.quadraticCurveTo(14, 60, 20, -10); cc.closePath(); }, '#e8e4dc', { lw: 4 }); for (let k = 0; k < 3; k++) line(c, [[-20, 100 + k * 8], [18, 100 + k * 8]], '#c8c0b0', 2); c.restore(); };
// a regata antiga segurada na frente do corpo (fica larga)
export function regataSegura(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-70, 0); cc.lineTo(-40, -10); cc.quadraticCurveTo(0, 40, 40, -10); cc.lineTo(70, 0); cc.quadraticCurveTo(90, 60, 110, 90); cc.lineTo(120, 330); cc.quadraticCurveTo(0, 350, -120, 330); cc.lineTo(-110, 90); cc.quadraticCurveTo(-90, 60, -70, 0); cc.closePath(); }, '#1e1e24', { lw: 5 });
  for (const k of [-1, 1]) line(c, [[k * 60, 140], [k * 70, 300]], 'rgba(255,255,255,0.08)', 6);
  c.restore();
}
// calendário sem números: quadradinhos, folhas voando
export function calendario(c, x, y, s, t, u = 0, marcados = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -220, -280, 440, 520, 14, '#e8e4dc', { lw: 6 }); rrect(c, -220, -280, 440, 90, 14, '#8a3a3a', { lw: 6 });
  for (const k of [-1, 1]) { rrect(c, k * 120 - 10, -310, 20, 60, 8, '#5a5a62', { lw: 3 }); }
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const bx = -190 + i * 56, by = -160 + j * 76; rrect(c, bx, by, 44, 60, 4, '#f6f2ea', { lw: 2.5 }); if (j * 7 + i < marcados) { line(c, [[bx + 8, by + 10], [bx + 36, by + 50]], '#a83a3a', 4); line(c, [[bx + 36, by + 10], [bx + 8, by + 50]], '#a83a3a', 4); } }
  // folha que vira
  if (u > 0 && u < 1) { c.save(); c.translate(0, -230); c.rotate(-u * 1.6); c.translate(u * 160, -u * 260); c.globalAlpha = 1 - u * 0.6; rrect(c, -220, 0, 440, 470, 10, '#f2eee6', { lw: 5 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) rrect(c, -190 + i * 56, 70 + j * 76, 44, 60, 4, null, { stroke: 'rgba(0,0,0,0.3)', lw: 2 }); c.restore(); }
  c.restore();
}
export function tenis(c, x, y, s = 1, flip = 1, cor = '#e8e4dc') {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  shape(c, cc => { cc.moveTo(-90, 0); cc.lineTo(-90, -50); cc.quadraticCurveTo(-60, -80, -20, -70); cc.lineTo(20, -40); cc.quadraticCurveTo(80, -36, 96, -10); cc.lineTo(96, 0); cc.closePath(); }, cor, { lw: 5 });
  rrect(c, -94, -12, 194, 18, 8, '#e2473a', { lw: 4 });
  for (let k = 0; k < 3; k++) line(c, [[-30 + k * 16, -62 + k * 6], [-6 + k * 16, -56 + k * 6]], OUT, 3);
  c.restore();
}
export function teia(c, x, y, s = 1, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.strokeStyle = 'rgba(230,230,240,0.55)'; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const an = Math.PI / 2 + i / 5 * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * -160, Math.sin(an) * 160); c.stroke(); }
  for (let r = 30; r < 160; r += 30) { c.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 2 + i / 5 * Math.PI / 2; const px = Math.cos(an) * -r, py = Math.sin(an) * r; i ? c.quadraticCurveTo(px * 0.9 + 6, py * 0.9 + 6, px, py) : c.moveTo(px, py); } c.stroke(); }
  c.restore();
}
// camada de poeira sobre um objeto
export function poeiraSobre(c, x, y, w, k) { if (k <= 0.01) return; c.save(); c.globalAlpha = 0.7 * k; const r = rng(9); for (let i = 0; i < 60; i++) circle(c, x - w / 2 + r() * w, y + r() * 10 - 6, 2 + r() * 3, '#b8b4ac', { stroke: null }); c.restore(); }

// fachada de academia vista de longe (some na distância)
export function academiaLonge(c, x, y, s, t, acesa = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -360, -520, 720, 520, 6, '#3a3e4a', { lw: 6 });
  rrect(c, -330, -420, 660, 300, 4, '#1a1a22', { lw: 5 });
  c.save(); c.beginPath(); c.rect(-330, -420, 660, 300); c.clip(); vgrad(c, -330, -420, 660, 300, [[0, '#6a5030'], [1, '#3a2a1a']]); glow(c, 0, -280, 400, '#ffc070', 0.5 * acesa);
  for (let i = 0; i < 3; i++) { const px = -200 + i * 200, up = Math.sin(t * 3 + i * 2) * 20; circle(c, px, -270, 22, '#1a1410', { stroke: null }); rrect(c, px - 24, -248, 48, 90, 10, '#1a1410', { stroke: null }); line(c, [[px - 24, -240], [px - 50, -230 - up], [px - 50, -270 - up]], '#1a1410', 12); line(c, [[px + 24, -240], [px + 50, -230 - up], [px + 50, -270 - up]], '#1a1410', 12); line(c, [[px - 70, -270 - up], [px + 70, -270 - up]], '#1a1410', 6); }
  c.restore();
  for (let k = 1; k < 4; k++) line(c, [[-330 + k * 165, -420], [-330 + k * 165, -120]], '#2a2a34', 6);
  // ícone de halter no letreiro (sem letras)
  rrect(c, -160, -500, 320, 60, 8, '#e2473a', { lw: 4 }); halter(c, 0, -470, 1.3);
  rrect(c, -80, -110, 160, 110, 4, '#2a2a34', { lw: 5 });
  c.restore();
}

// fotografia antiga (polaroid) — fn desenha a lembrança dentro
export function polaroid(c, x, y, s, rot, fn) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.save(); c.globalAlpha *= 0.35; rrect(c, -150 + 10, -170 + 14, 300, 360, 6, '#000', { stroke: null }); c.restore();
  rrect(c, -150, -170, 300, 360, 6, '#f2ece0', { lw: 5 });
  c.save(); c.beginPath(); c.rect(-128, -148, 256, 256); c.clip(); fn(c); c.restore();
  rrect(c, -128, -148, 256, 256, 2, null, { stroke: 'rgba(0,0,0,0.4)', lw: 3 });
  c.restore();
}

// rua de noite vista de dentro da academia (fundo pelo vidro)
export function ruaNoite(c, t, x0 = -1400, x1 = 2600) {
  vgrad(c, x0, -400, x1 - x0, 2400, [[0, '#101830'], [0.55, '#2a3450'], [1, '#3a4058']]);
  for (let i = 0; i < 8; i++) { const bx = x0 + i * 520; rrect(c, bx, 500 - (i % 3) * 140, 420, 1300, 4, '#1a2036', { lw: 4 }); for (let j = 0; j < 6; j++) for (let k = 0; k < 3; k++) if ((i + j + k) % 3) rrect(c, bx + 40 + k * 130, 580 - (i % 3) * 140 + j * 150, 70, 90, 3, (i * j + k) % 4 ? '#2a3250' : '#e8c070', { stroke: null }); }
  for (let i = 0; i < 6; i++) { const lx = x0 + 200 + i * 700; line(c, [[lx, 1720], [lx, 1000]], '#3a3e4a', 12); line(c, [[lx, 1000], [lx + 80, 980]], '#3a3e4a', 10); glow(c, lx + 80, 1000, 260, '#ffd8a0', 0.35); }
  vgrad(c, x0, 1700, x1 - x0, 600, [[0, '#4a4e5a'], [1, '#2a2e38']]);
}
