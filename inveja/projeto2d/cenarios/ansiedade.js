// "Ansiedade: cada um reage de um jeito" — seis cômodos com luz própria, um prédio em corte que junta todos,
// e metáforas visuais: balões de pensamento, estômago que fecha, cérebro de recompensa, notificações-monstro, portas da decisão.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, star5, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920;
export const PISO = 1620;          // pés no chão do cômodo
export const RODAPE = 1480;        // encontro parede/chão

export function faixa(st, p, m = 600) {
  const k = st.cam, z = 1 + (k.zoom - 1) * p, xc = 540 + (k.x - 540) * p, h = 540 / z + m;
  return [xc - h, xc + h];
}
export function piso(c, x0, x1, c1, c2, tabua = true) {
  vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, c1], [1, c2]]);
  if (tabua) for (let y = RODAPE + 26, k = 0; y < 2500; y += 26 + k * 12, k++) line(c, [[x0, y], [x1, y]], 'rgba(0,0,0,0.16)', 3);
  vgrad(c, x0, RODAPE, x1 - x0, 60, [[0, 'rgba(0,0,0,0.3)'], [1, 'rgba(0,0,0,0)']]);
}
export function rodape(c, x0, x1, cor) { rrect(c, x0, RODAPE - 26, x1 - x0, 26, 0, cor, { stroke: null }); }
export function quadroParede(c, x, y, w, h, seed, moldura = '#6a4a30') {
  const r = rng(seed); rrect(c, x - w / 2, y - h / 2, w, h, 4, moldura, { lw: 5 });
  vgrad(c, x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, [[0, ['#9ad0e8', '#f4c08a', '#b8e0a8'][seed % 3]], [1, ['#4a8ab8', '#d8705a', '#5a9a6a'][seed % 3]]]);
  shape(c, cc => { cc.moveTo(x - w / 2 + 12, y + h / 2 - 12); cc.lineTo(x - w / 6, y - h / 8 + r() * 20); cc.lineTo(x + w / 10, y + h / 10); cc.lineTo(x + w / 4, y - h / 6); cc.lineTo(x + w / 2 - 12, y + h / 2 - 12); cc.closePath(); }, 'rgba(0,0,0,0.25)', { stroke: null });
}
// relógio analógico sem números (só marcações)
export function relogio(c, x, y, r, h, m, { corpo = '#f4efe6', aro = '#3a3a44' } = {}) {
  circle(c, x, y, r + 8, aro, { lw: 5 }); circle(c, x, y, r, corpo, { lw: 3 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, l = k % 3 ? 0.1 : 0.2; line(c, [[x + Math.sin(a) * r * (0.86 - l), y - Math.cos(a) * r * (0.86 - l)], [x + Math.sin(a) * r * 0.86, y - Math.cos(a) * r * 0.86]], '#2a2a30', k % 3 ? 3 : 6); }
  const ah = (h % 12 + m / 60) / 12 * TAU, am = m / 60 * TAU;
  line(c, [[x, y], [x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5]], '#1a1a20', 9);
  line(c, [[x, y], [x + Math.sin(am) * r * 0.75, y - Math.cos(am) * r * 0.75]], '#1a1a20', 6);
  circle(c, x, y, 7, '#e2473a', { lw: 3 });
}
export function despertador(c, x, y, s, h, m, t, toca = 0) {
  c.save(); c.translate(x + (toca ? Math.sin(t * 60) * 4 : 0), y); c.scale(s, s);
  for (const sd of [-1, 1]) { circle(c, sd * 46, -128, 22, '#d8d0c0', { lw: 4 }); line(c, [[sd * 30, -26], [sd * 46, 0]], OUT, 7); }
  relogio(c, 0, -70, 62, h, m, { corpo: '#fbf6ea', aro: '#c8403a' });
  c.restore();
}
export function abajur(c, x, y, s, aceso = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (aceso > 0) glow(c, 0, -150, 300, '#ffd890', 0.7 * aceso);
  ellipse(c, 0, -4, 50, 12, '#5a4a3a', { lw: 4 }); line(c, [[0, -6], [0, -120]], '#5a4a3a', 9);
  poly(c, [[-62, -110], [62, -110], [38, -200], [-38, -200]], aceso ? '#ffe8b0' : '#c8b8a0', { lw: 5 });
  c.restore();
}
export function criado(c, x, s = 1, cor = '#7a5236') {   // criado-mudo
  c.save(); c.translate(x, PISO); c.scale(s, s);
  rrect(c, -100, -240, 200, 240, 10, cor, { lw: 5 }); rrect(c, -84, -200, 168, 76, 6, mix(cor, '#ffffff', 0.08), { stroke: 'rgba(0,0,0,0.3)', lw: 3 }); circle(c, 0, -162, 8, '#d8b860', { lw: 3 });
  rrect(c, -84, -110, 168, 76, 6, mix(cor, '#ffffff', 0.08), { stroke: 'rgba(0,0,0,0.3)', lw: 3 }); circle(c, 0, -72, 8, '#d8b860', { lw: 3 });
  c.restore();
}
export function janela(c, x, y, w, h, { noite = 1, cortina = '#3a3a6a', fechada = 0, t = 0 } = {}) {
  rrect(c, x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28, 6, '#e8e0d0', { lw: 5 });
  vgrad(c, x - w / 2, y - h / 2, w, h, noite ? [[0, '#0e1638'], [1, '#2a3a78']] : [[0, '#9ad8f8'], [1, '#f8e4b0']]);
  if (noite) { const r = rng(4); for (let i = 0; i < 14; i++) { const sx = x - w / 2 + r() * w, sy = y - h / 2 + r() * h * 0.7; circle(c, sx, sy, 2 + r() * 2.5, '#fff8e0', { stroke: null, alpha: 0.5 + 0.5 * Math.sin(t * 2 + i) }); }
    circle(c, x + w * 0.2, y - h * 0.22, 34, '#fff6d8', { stroke: null }); circle(c, x + w * 0.2 + 14, y - h * 0.22 - 8, 30, '#1a2450', { stroke: null }); glow(c, x + w * 0.2, y - h * 0.22, 120, '#e8f0ff', 0.4); }
  line(c, [[x, y - h / 2], [x, y + h / 2]], '#e8e0d0', 10); line(c, [[x - w / 2, y], [x + w / 2, y]], '#e8e0d0', 10);
  const f = clamp(fechada), cw = lerp(w * 0.22, w * 0.55, f);
  for (const sd of [-1, 1]) shape(c, cc => { const ex = x + sd * (w / 2 + 40), ix = ex - sd * cw; cc.moveTo(ex, y - h / 2 - 50); cc.lineTo(ix, y - h / 2 - 50); cc.quadraticCurveTo(ix - sd * 20, y, ix + sd * 10, y + h / 2 + 60); cc.lineTo(ex, y + h / 2 + 60); cc.closePath(); }, cortina, { lw: 5 });
  rrect(c, x - w / 2 - 70, y - h / 2 - 62, w + 140, 16, 8, '#8a7a6a', { lw: 4 });
}

// ================== 1. QUARTO À NOITE (insone) ==================
export const QUARTO = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#141a3a'], [0.7, '#263464'], [1, '#1e2850']]);
    for (let X = Math.floor(x0 / 120) * 120; X < x1; X += 120) line(c, [[X, -600], [X, RODAPE]], 'rgba(255,255,255,0.035)', 30);
    janela(c, 820, 1020, 260, 340, { noite: 1, cortina: '#3a4a8a', t });
    c.save(); c.globalAlpha = 0.16; poly(c, [[690, 850], [950, 850], [700, RODAPE + 200], [300, RODAPE + 200]], '#cfe0ff', { stroke: null }); c.restore();
    relogio(c, 380, 860, 64, 3, 0, { corpo: '#e8ecf6', aro: '#2a2e48' });
    quadroParede(c, 120, 900, 150, 190, 0, '#4a3a5a');
    rodape(c, x0, x1, '#141a34');
  },
  chao(c, x0, x1, t) { piso(c, x0, x1, '#3a3450', '#241f38'); },
};
// cama de lado (cabeceira à esquerda). Colchão em y = topo
export const CAMA_TOPO = 1440;
export function camaLado(c, x0 = 170, x1 = 960) {
  rrect(c, x0 - 40, CAMA_TOPO - 260, 50, 300 + (PISO - CAMA_TOPO), 12, '#5a3a5a', { lw: 5 });
  rrect(c, x0, CAMA_TOPO + 40, x1 - x0, PISO - CAMA_TOPO - 40, 6, '#4a2e4a', { lw: 5 });
  rrect(c, x0, CAMA_TOPO, x1 - x0, 60, 18, '#e8ecf6', { lw: 5 });
  rrect(c, x0 + 10, CAMA_TOPO - 66, 190, 76, 34, '#f8f8fc', { lw: 5 });
}
export function edredom(c, x0, x1, alto = 90, cor = '#5a7ad0', t = 0, mexe = 0) {
  const w = Math.sin(t * 9) * 10 * mexe;
  shape(c, cc => { cc.moveTo(x0, CAMA_TOPO + 66); cc.lineTo(x0, CAMA_TOPO - alto * 0.55 + w); cc.quadraticCurveTo(x0 + (x1 - x0) * 0.3, CAMA_TOPO - alto - w, x0 + (x1 - x0) * 0.62, CAMA_TOPO - alto * 0.7 + w); cc.quadraticCurveTo(x1 - 40, CAMA_TOPO - alto * 0.6, x1 + 14, CAMA_TOPO - 10); cc.lineTo(x1 + 20, CAMA_TOPO + 90); cc.lineTo(x0, CAMA_TOPO + 90); cc.closePath(); }, cor, { lw: 5 });
  for (let k = 1; k < 5; k++) { const xx = x0 + (x1 - x0) * k / 5; line(c, [[xx, CAMA_TOPO - alto * 0.6], [xx + 10, CAMA_TOPO + 80]], 'rgba(255,255,255,0.16)', 6); }
}
// vista de cima da cama (close dos olhos às 3h)
export function lencolCima(c, x0, x1, y0, y1) {
  vgrad(c, x0, y0, x1 - x0, y1 - y0, [[0, '#2a3a70'], [1, '#1a2450']]);
  for (let X = Math.floor(x0 / 90) * 90; X < x1; X += 90) line(c, [[X, y0], [X + 40, y1]], 'rgba(255,255,255,0.04)', 3);
}
export function travesseiroCima(c, x, y) { rrect(c, x - 240, y - 110, 480, 220, 70, '#e8ecf8', { lw: 6 }); shape(c, cc => { cc.moveTo(x - 160, y - 40); cc.quadraticCurveTo(x, y - 70, x + 160, y - 40); }, null, { stroke: 'rgba(60,70,120,0.2)', lw: 5 }); }
export function edredomCima(c, x, y, w, t) {
  shape(c, cc => { cc.moveTo(x - w, y); cc.quadraticCurveTo(x, y - 40 + Math.sin(t * 2) * 6, x + w, y); cc.lineTo(x + w + 40, y + 900); cc.lineTo(x - w - 40, y + 900); cc.closePath(); }, '#5a7ad0', { lw: 6 });
  rrect(c, x - w - 10, y - 6, 2 * w + 20, 50, 20, '#f2f4fb', { lw: 5 });
  for (let k = -2; k <= 2; k++) line(c, [[x + k * w * 0.4, y + 80], [x + k * w * 0.46, y + 900]], 'rgba(255,255,255,0.14)', 8);
}

// ================== 2. JANTAR (sem fome) ==================
export const MESA_TOPO = 1545;
export const JANTAR = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#7a4a2a'], [0.6, '#c88a4a'], [1, '#a8683a']]);
    rrect(c, x0, RODAPE - 430, x1 - x0, 14, 0, '#6a3a1e', { stroke: null });
    for (let X = Math.floor(x0 / 70) * 70; X < x1; X += 70) line(c, [[X, RODAPE - 416], [X, RODAPE]], 'rgba(60,30,10,0.18)', 4);
    quadroParede(c, 200, 1080, 200, 150, 1, '#4a2a14'); quadroParede(c, 890, 1100, 150, 190, 2, '#4a2a14');
    rodape(c, x0, x1, '#4a2a16');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#7a5034', '#4a2e1e'); },
  luz(c, t) {   // luminária pendente quente
    line(c, [[540, -400], [540, 1010]], '#2a1a10', 5);
    glow(c, 540, 1110, 560, '#ffcf80', 0.55);
    c.save(); c.globalAlpha = 0.14; poly(c, [[460, 1080], [620, 1080], [980, PISO + 60], [100, PISO + 60]], '#ffe0a0', { stroke: null }); c.restore();
    shape(c, cc => { cc.moveTo(470, 1080); cc.quadraticCurveTo(476, 1012, 540, 1008); cc.quadraticCurveTo(604, 1012, 610, 1080); cc.closePath(); }, '#2a4a3a', { lw: 5 });
    ellipse(c, 540, 1080, 70, 11, '#fff2c8', { lw: 4 });
  },
};
export function cadeira(c, x, cor = '#6a3a1e', s = 1) {
  c.save(); c.translate(x, PISO); c.scale(s, s);
  rrect(c, -90, -380, 180, 34, 12, cor, { lw: 5 }); for (const sd of [-1, 1]) rrect(c, sd * 78 - 10, -380, 20, 380, 6, cor, { lw: 4 });
  rrect(c, -60, -330, 120, 20, 6, mix(cor, '#000', 0.15), { lw: 3 });
  c.restore();
}
export function mesa(c, x0, x1, { toalha = '#f2ead8', cor = '#7a4a26' } = {}) {
  for (const x of [x0 + 40, x1 - 40]) rrect(c, x - 14, MESA_TOPO, 28, PISO + 40 - MESA_TOPO, 6, cor, { lw: 4 });
  shape(c, cc => { cc.moveTo(x0 - 20, MESA_TOPO); cc.lineTo(x1 + 20, MESA_TOPO); cc.lineTo(x1 + 40, MESA_TOPO + 110); cc.quadraticCurveTo((x0 + x1) / 2, MESA_TOPO + 130, x0 - 40, MESA_TOPO + 110); cc.closePath(); }, toalha, { lw: 5 });
  for (let k = 0; k < 8; k++) { const xx = lerp(x0, x1, (k + 0.5) / 8); line(c, [[xx, MESA_TOPO + 6], [xx + (xx - (x0 + x1) / 2) * 0.05, MESA_TOPO + 116]], 'rgba(180,60,60,0.25)', 8); }
  ellipse(c, (x0 + x1) / 2, MESA_TOPO, (x1 - x0) / 2 + 20, 16, mix(toalha, '#ffffff', 0.3), { lw: 4 });
}
// prato cheio, vista levemente de cima. k = 0..1 quanto foi comido (aqui quase nada)
export function pratoCheio(c, x, y, s = 1, t = 0, vapor = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 8, 170, 46, 'rgba(0,0,0,0.2)', { stroke: null });
  ellipse(c, 0, 0, 160, 42, '#fbfbf6', { lw: 5 }); ellipse(c, 0, -2, 118, 30, '#f0f0ea', { stroke: 'rgba(0,0,0,0.1)', lw: 3 });
  shape(c, cc => { cc.moveTo(-100, -4); cc.quadraticCurveTo(-80, -64, -30, -60); cc.quadraticCurveTo(0, -46, -6, -6); cc.closePath(); }, '#fbf6e0', { lw: 4 });   // arroz
  for (let i = 0; i < 9; i++) ellipse(c, -80 + i * 8, -20 - (i % 3) * 12, 5, 3, '#fffef6', { stroke: null });
  shape(c, cc => { cc.moveTo(0, -8); cc.quadraticCurveTo(20, -70, 80, -54); cc.quadraticCurveTo(110, -30, 90, -6); cc.closePath(); }, '#a8582a', { lw: 4 });   // bife
  line(c, [[30, -40], [70, -30]], 'rgba(60,20,0,0.4)', 4);
  for (const [bx, by] of [[-40, -6], [-14, 0], [56, -2]]) { line(c, [[bx, by], [bx + 4, by - 18]], '#3a8a3a', 7); circle(c, bx + 4, by - 26, 14, '#4ab04a', { lw: 3 }); }  // brócolis
  for (const [cx, cy] of [[100, -12], [116, -2]]) ellipse(c, cx, cy, 12, 7, '#f08a2a', { lw: 3 });   // cenoura
  for (let i = 0; i < 3 && vapor > 0; i++) { const u = (t * 0.6 + i / 3) % 1; c.save(); c.globalAlpha = (1 - u) * 0.5 * vapor; shape(c, cc => { cc.moveTo(-40 + i * 40, -70 - u * 90); cc.quadraticCurveTo(-20 + i * 40, -100 - u * 90, -40 + i * 40, -130 - u * 90); }, null, { stroke: '#ffffff', lw: 6 }); c.restore(); }
  c.restore();
}
export const garfo = (c, s) => { c.save(); c.rotate(0.6 * s); rrect(c, -4, -70, 8, 76, 3, '#c8ccd4', { lw: 2.5 }); for (let k = -1; k <= 1; k++) line(c, [[k * 6, -70], [k * 6, -92]], '#c8ccd4', 4); c.restore(); };
// estômago (ícone) que se contrai: k 0 normal → 1 fechado com nó
export function estomago(c, x, y, s, k, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const sq = 1 - 0.45 * k, tr = Math.sin(t * 30) * 3 * k;
  c.save(); c.translate(tr, 0); c.scale(sq, 1);
  shape(c, cc => { cc.moveTo(-34, -130); cc.lineTo(-30, -70); cc.quadraticCurveTo(-100, -50, -96, 20); cc.quadraticCurveTo(-90, 96, 0, 96); cc.quadraticCurveTo(70, 96, 60, 130); cc.lineTo(90, 130); cc.quadraticCurveTo(110, 70, 100, 10); cc.quadraticCurveTo(90, -80, 10, -70); cc.lineTo(2, -130); cc.closePath(); }, mix('#f48aa0', '#d8506a', k), { lw: 6 });
  shape(c, cc => { cc.moveTo(-60, 10); cc.quadraticCurveTo(-40, 60, 30, 50); }, null, { stroke: 'rgba(120,20,40,0.35)', lw: 5 });
  ellipse(c, -50, -20, 18, 10, 'rgba(255,255,255,0.35)', { stroke: null }, -0.6);
  c.restore();
  if (k > 0.3) { const a = clamp((k - 0.3) / 0.4); c.save(); c.globalAlpha = a; rrect(c, -110 * sq, 4, 220 * sq, 22, 8, '#c8a06a', { lw: 4 }); circle(c, 0, 15, 16, '#b88a50', { lw: 4 }); for (const sd of [-1, 1]) line(c, [[sd * 8, 26], [sd * 22, 56]], '#b88a50', 8); c.restore(); }
  for (let i = 0; i < 4 && k > 0.1; i++) { const a = i / 4 * TAU + 0.4, r = 140 + Math.sin(t * 12 + i) * 8; c.save(); c.globalAlpha = k; c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.8); c.rotate(a); poly(c, [[-14, -30], [6, -4], [-4, -2], [14, 30], [-8, 2], [2, 0]], '#ffd84a', { lw: 3 }); c.restore(); }
  c.restore();
}

// ================== 3a. COZINHA (come) ==================
export const COZINHA = {
  fundo(c, x0, x1, t, o = {}) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#1a3a44'], [1, '#2e5a64']]);
    for (let y = 1170; y < RODAPE - 160; y += 50) for (let X = Math.floor(x0 / 60) * 60; X < x1; X += 60) rrect(c, X + 3, y + 3, 54, 44, 4, (X / 60 + y / 60) % 2 ? '#4a8a92' : '#447e86', { stroke: 'rgba(0,0,0,0.12)', lw: 2 });
    // armários e bancada
    for (let X = 40; X < 640; X += 200) rrect(c, X, 960, 190, 200, 8, '#e8dcc8', { lw: 5 });
    rrect(c, 20, RODAPE - 160, 640, 26, 6, '#5a4a40', { lw: 5 }); rrect(c, 30, RODAPE - 134, 620, 134, 4, '#d8ccb8', { lw: 5 });
    for (let X = 40; X < 640; X += 205) { rrect(c, X + 6, RODAPE - 124, 190, 110, 6, '#e8dcc8', { stroke: 'rgba(0,0,0,0.3)', lw: 3 }); rrect(c, X + 80, RODAPE - 114, 40, 10, 4, '#8a7a6a', { stroke: null }); }
    // fruteira e pote na bancada
    ellipse(c, 180, RODAPE - 172, 70, 16, '#8a5a3a', { lw: 4 }); for (const [fx, cor] of [[150, '#e2473a'], [190, '#f4c430'], [214, '#4ab04a']]) circle(c, fx, RODAPE - 196, 24, cor, { lw: 4 });
    rrect(c, 420, RODAPE - 246, 64, 86, 12, '#c8e0e8', { lw: 4 });
    rodape(c, x0, x1, '#183038');
  },
  chao(c, x0, x1) { vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#d8d4cc'], [1, '#a8a49c']]); for (let X = Math.floor(x0 / 160) * 160; X < x1; X += 160) line(c, [[X, RODAPE], [X + (X - 540) * 0.6, 2400]], 'rgba(0,0,0,0.12)', 3); for (const y of [RODAPE + 50, RODAPE + 140, RODAPE + 280, RODAPE + 480]) line(c, [[x0, y], [x1, y]], 'rgba(0,0,0,0.12)', 3); },
};
// geladeira: x = centro; abre = 0..1 (porta gira para a direita, luz fria sai de dentro)
export function geladeira(c, x, t, abre = 0, { prateleiras = true, faltando = 0 } = {}) {
  const x0 = x - 130, x1 = x + 130, y0 = PISO - 450, y1 = PISO - 10;
  if (abre > 0.02) { glow(c, x, y0 + 300, 520, '#e8f6ff', 0.75 * abre); c.save(); c.globalAlpha = 0.2 * abre; poly(c, [[x0, y0 + 40], [x1, y0 + 40], [x1 + 400, PISO + 300], [x0 - 300, PISO + 300]], '#e8f8ff', { stroke: null }); c.restore(); }
  rrect(c, x0, y0, 260, y1 - y0, 20, '#e8eef2', { lw: 6 });
  if (abre > 0.02) {
    rrect(c, x0 + 16, y0 + 16, 228, y1 - y0 - 32, 10, '#f4fbff', { lw: 4 });
    if (prateleiras) { const r = rng(7); let n = 0;
      for (const sy of [y0 + 130, y0 + 250, y0 + 370]) { line(c, [[x0 + 22, sy], [x1 - 22, sy]], '#b8d0dc', 6);
        for (let k = 0; k < 3; k++) { if (n++ < faltando) continue; const px = x0 + 56 + k * 74, cor = ['#e2473a', '#f4c430', '#4ab0e8', '#8a5cc7', '#f08a2a', '#3ad06a', '#e86aa0', '#f4f0e0', '#c8643a'][(n + k) % 9];
          if (k === 1) rrect(c, px - 26, sy - 56, 52, 56, 8, cor, { lw: 4 }); else { rrect(c, px - 15, sy - 80, 30, 80, 9, cor, { lw: 4 }); rrect(c, px - 8, sy - 94, 16, 15, 4, '#f4f4f0', { lw: 3 }); } } } }
    // porta aberta (em perspectiva, para a direita)
    const k = abre, px = x1 + 200 * Math.sin(k * 1.4) * 0.9, ex = lerp(x1, px, 1);
    shape(c, cc => { cc.moveTo(x1, y0); cc.lineTo(ex, y0 - 30 * k); cc.lineTo(ex, y1 + 30 * k); cc.lineTo(x1, y1); cc.closePath(); }, '#dce4ea', { lw: 6 });
    for (const yy of [0.3, 0.55, 0.8]) line(c, [[x1 + 14, lerp(y0, y1, yy)], [ex - 14, lerp(y0 - 20 * k, y1 + 20 * k, yy)]], '#a8c0cc', 6);
  } else {
    line(c, [[x0 + 6, y0 + 150], [x1 - 6, y0 + 150]], 'rgba(0,0,0,0.3)', 4);
    rrect(c, x0 + 22, y0 + 50, 14, 80, 6, '#9aa4ac', { lw: 3 }); rrect(c, x0 + 22, y0 + 180, 14, 110, 6, '#9aa4ac', { lw: 3 });
    circle(c, x + 50, y0 + 230, 15, '#e2473a', { lw: 3 }); rrect(c, x - 10, y0 + 280, 60, 44, 4, '#f6d860', { lw: 3 }, 0.1);   // ímãs
  }
}
// petiscos
export function salgadinho(c, x, y, s, rot = 0, cor = '#e2473a') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, cc => { cc.moveTo(-50, -70); cc.lineTo(50, -70); cc.quadraticCurveTo(62, 0, 50, 70); cc.lineTo(-50, 70); cc.quadraticCurveTo(-62, 0, -50, -70); cc.closePath(); }, cor, { lw: 5 }); for (let k = -3; k <= 3; k++) line(c, [[-44 + k * 2, -70], [-40 + k * 14, -60]], 'rgba(255,255,255,0.4)', 3); circle(c, 0, 4, 26, '#f6d860', { lw: 4 }); ellipse(c, -4, 0, 12, 8, '#e8a030', { stroke: null }); c.restore(); }
export function biscoito(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); circle(c, 0, 0, 40, '#d8a05a', { lw: 4 }); for (const [a, b] of [[-14, -12], [12, -6], [-4, 14], [18, 16], [-20, 8]]) circle(c, a, b, 6, '#5a3018', { stroke: null }); c.restore(); }
export function rosquinha(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); circle(c, 0, 0, 44, '#d8a05a', { lw: 4 }); shape(c, cc => { cc.arc(0, 0, 40, 0, TAU); cc.moveTo(16, 0); cc.arc(0, 0, 16, 0, TAU, true); }, '#f48ab8', { stroke: null, rule: 'evenodd' }); circle(c, 0, 0, 14, '#2a1a1a', { lw: 4 }); for (let i = 0; i < 8; i++) { const a = i * 0.8; line(c, [[Math.cos(a) * 28, Math.sin(a) * 28], [Math.cos(a) * 28 + 6, Math.sin(a) * 28 + 3]], ['#f4f0e0', '#4ab0e8', '#f4c430'][i % 3], 4); } c.restore(); }
export function sorvete(c, x, y, s, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); poly(c, [[-46, -40], [46, -40], [38, 50], [-38, 50]], '#f4f0e8', { lw: 4 }); rrect(c, -50, -56, 100, 20, 6, '#8a5a3a', { lw: 4 }); ellipse(c, 0, -10, 30, 14, '#f48ab8', { stroke: null }); c.restore(); }
export const PETISCOS = [salgadinho, biscoito, rosquinha, sorvete];

// ================== 3b. SALA COM TV (come) ==================
export const SOFA_TOPO = 1470;   // assento
export const SALA = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#2a1830'], [1, '#4a2a4a']]);
    for (let X = Math.floor(x0 / 160) * 160; X < x1; X += 160) { line(c, [[X, -600], [X, RODAPE]], 'rgba(255,200,240,0.05)', 6); }
    quadroParede(c, 300, 900, 260, 180, 1, '#2a1420');
    abajur(c, 80, 1300, 1.0, 1);
    rrect(c, 20, 1300, 120, 180, 8, '#5a3a3a', { lw: 4 });
    rodape(c, x0, x1, '#1e1020');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#5a3a4a', '#2e1a2a', false); ellipse(c, 420, PISO + 60, 520, 90, '#7a4a6a', { lw: 4 }); ellipse(c, 420, PISO + 60, 440, 70, null, { stroke: 'rgba(255,220,240,0.25)', lw: 5 }); },
};
export function sofa(c, x, cor = '#7a3a4a', w = 560) {
  const x0 = x - w / 2, x1 = x + w / 2;
  rrect(c, x0, SOFA_TOPO - 240, w, 250, 40, mix(cor, '#000', 0.12), { lw: 6 });
  for (let k = 0; k < 2; k++) rrect(c, x0 + 40 + k * (w - 80) / 2, SOFA_TOPO - 200, (w - 80) / 2, 190, 26, cor, { lw: 4 });
  rrect(c, x0 + 20, SOFA_TOPO, w - 40, 110, 22, mix(cor, '#ffffff', 0.06), { lw: 5 });
}
export function sofaFrente(c, x, cor = '#7a3a4a', w = 560) {
  const x0 = x - w / 2, x1 = x + w / 2;
  for (const sd of [x0 - 30, x1 - 50]) rrect(c, sd, SOFA_TOPO - 120, 80, 260, 30, mix(cor, '#000', 0.05), { lw: 6 });
  for (const sd of [x0 + 10, x1 - 30]) rrect(c, sd, PISO - 30, 20, 40, 4, '#2a1a1a', { stroke: null });
}
// TV vista de lado/3-4 com brilho azul que pisca
export function tv(c, x, y, t, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const fl = 0.6 + 0.25 * Math.sin(t * 7) + 0.15 * Math.sin(t * 19);
  glow(c, -60, -200, 700, '#7ab8ff', 0.55 * fl);
  rrect(c, -150, -30, 300, 60, 8, '#3a2a2a', { lw: 5 });
  line(c, [[0, -30], [0, -80]], '#1a1a20', 18);
  poly(c, [[-170, -400], [150, -360], [150, -100], [-170, -80]], '#141418', { lw: 6 });
  poly(c, [[-152, -382], [134, -346], [134, -114], [-152, -98]], mix('#5a9ae8', '#b8e0ff', fl - 0.4), { stroke: null });
  c.restore();
}
// cérebro (ícone) com recompensa: estrela + coração; brilho = 0..1
export function cerebro(c, x, y, s, brilho, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (brilho > 0) glow(c, 0, 0, 220, '#ffe080', brilho * 0.8);
  shape(c, cc => { cc.moveTo(-90, 30); cc.quadraticCurveTo(-120, -40, -60, -70); cc.quadraticCurveTo(-30, -110, 20, -90); cc.quadraticCurveTo(80, -100, 100, -40); cc.quadraticCurveTo(130, 20, 80, 50); cc.quadraticCurveTo(40, 80, 0, 60); cc.quadraticCurveTo(-50, 80, -90, 30); cc.closePath(); }, '#f4a0b8', { lw: 6 });
  for (const p of [[[-60, -50], [-30, -20], [-50, 20]], [[0, -80], [10, -30], [-10, 30]], [[50, -60], [40, -10], [70, 20]]]) shape(c, cc => { cc.moveTo(...p[0]); cc.quadraticCurveTo(...p[1], ...p[2]); }, null, { stroke: '#c8607a', lw: 5 });
  if (brilho > 0) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.8, r = 150 + 20 * Math.sin(t * 5 + i); sparkle(c, Math.cos(a) * r, Math.sin(a) * r * 0.8, 18 * brilho, '#fff6c0', brilho); }
    c.save(); c.globalAlpha = brilho; star5(c, 120, -110, 34, '#ffd84a', { lw: 4 }); coracao(c, -130, -100, 1.0, '#ff5a7a'); c.restore(); }
  c.restore();
}
export function coracao(c, x, y, s, cor = '#ff5a7a') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(0, 30); cc.bezierCurveTo(-60, -10, -34, -60, 0, -30); cc.bezierCurveTo(34, -60, 60, -10, 0, 30); cc.closePath(); }, cor, { lw: 4 }); c.restore(); }

// ================== 4. ESCRITÓRIO (inquieto) ==================
export const ESCRIVA_TOPO = 1500;
export const ESCRITORIO = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#4a6a3a'], [1, '#7a9a5a']]);
    // janela com persiana: listras de sol de fim de tarde
    rrect(c, 660, 860, 330, 400, 6, '#f8d890', { lw: 6 }); for (let y = 878; y < 1256; y += 32) rrect(c, 666, y, 318, 15, 3, '#e8c070', { stroke: 'rgba(0,0,0,0.2)', lw: 2 });
    c.save(); c.globalAlpha = 0.18; for (let k = 0; k < 7; k++) poly(c, [[660, 890 + k * 52], [990, 890 + k * 52], [520 - k * 20, RODAPE + 200 + k * 30], [80 - k * 30, RODAPE + 200 + k * 30]].map(([a, b], i) => i < 2 ? [a, b] : [a, b - 20]), '#ffd890', { stroke: null }); c.restore();
    // estante com livros e quadro de avisos
    rrect(c, 60, 900, 380, 26, 6, '#6a4a2a', { lw: 4 }); { const r = rng(11); let X = 70; while (X < 420) { const w = 24 + r() * 20, h = 80 + r() * 40; rrect(c, X, 900 - h, w, h, 3, ['#e2473a', '#2f6ad8', '#f4c430', '#3aa070', '#8a5cc7'][Math.floor(r() * 5)], { lw: 3 }); X += w + 4; } }
    rrect(c, 120, 990, 300, 200, 8, '#c89a62', { lw: 5 }); for (const [px, py, cor, rt] of [[170, 1040, '#f6e870', -0.1], [270, 1030, '#9ad0f0', 0.08], [360, 1060, '#f4a0a0', -0.05], [210, 1130, '#f4f0e0', 0.1], [320, 1140, '#b8f0a8', -0.08]]) { rrect(c, px - 40, py - 34, 80, 68, 3, cor, { stroke: 'rgba(0,0,0,0.25)', lw: 2 }, rt); circle(c, px, py - 28, 5, '#e2473a', { stroke: null }); }
    relogio(c, 545, 1000, 46, 4, 50, { corpo: '#f4f2e8', aro: '#3a4a2a' });
    rodape(c, x0, x1, '#3a4a2a');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#8a6a4a', '#5a4030'); },
};
export function escrivaninha(c, x, w = 640, t = 0) {
  const x0 = x - w / 2, x1 = x + w / 2;
  rrect(c, x0, ESCRIVA_TOPO, w, 30, 6, '#8a5a34', { lw: 5 });
  for (const lx of [x0 + 20, x1 - 50]) rrect(c, lx, ESCRIVA_TOPO + 30, 30, PISO + 20 - ESCRIVA_TOPO - 30, 4, '#6a4426', { lw: 4 });
  rrect(c, x1 - 230, ESCRIVA_TOPO + 30, 180, 150, 6, '#7a4e2c', { lw: 4 });
}
export function itensMesa(c, x, t, { tela = 1 } = {}) {
  // notebook (vista frontal, tela para o personagem: vemos a traseira)
  poly(c, [[x - 150, ESCRIVA_TOPO], [x + 150, ESCRIVA_TOPO], [x + 130, ESCRIVA_TOPO - 200], [x - 130, ESCRIVA_TOPO - 200]], '#c8ccd4', { lw: 5 }); circle(c, x, ESCRIVA_TOPO - 100, 18, '#e8ecf0', { stroke: null });
  if (tela) glow(c, x, ESCRIVA_TOPO - 250, 260, '#bfe4ff', 0.25);
  // caneca e papéis
  rrect(c, x + 200, ESCRIVA_TOPO - 80, 60, 80, 10, '#e2473a', { lw: 4 }); shape(c, cc => cc.arc(x + 262, ESCRIVA_TOPO - 40, 22, -1.2, 1.2), null, { lw: 7 });
  for (let k = 0; k < 3; k++) rrect(c, x - 300 + k * 8, ESCRIVA_TOPO - 12 - k * 5, 110, 14, 2, '#f8f6f0', { lw: 3 }, -0.06 + k * 0.05);
  // planta
  rrect(c, x - 300, ESCRIVA_TOPO - 270, 0, 0, 0, null, { stroke: null });
}
export function cadeiraEsc(c, x, s = 1) { c.save(); c.translate(x, PISO); c.scale(s, s); rrect(c, -110, -560, 220, 280, 40, '#2a2e3a', { lw: 6 }); rrect(c, -120, -300, 240, 50, 20, '#3a3e4a', { lw: 5 }); line(c, [[0, -250], [0, -60]], '#1a1a20', 18); for (const sd of [-1, 0, 1]) { line(c, [[0, -60], [sd * 120, -10]], '#1a1a20', 12); circle(c, sd * 120, -8, 14, '#1a1a20', { stroke: null }); } c.restore(); }
// linhas de tensão (zigue-zague) perto de um ponto
export function tensao(c, x, y, s, t, a = 1, cor = '#ffffff') {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  for (let i = 0; i < 4; i++) { const ang = -Math.PI / 2 + (i - 1.5) * 0.55, r0 = 60 + 10 * Math.sin(t * 20 + i); const pts = []; for (let k = 0; k < 6; k++) { const r = r0 + k * 16, o = (k % 2 ? 1 : -1) * 9; pts.push([Math.cos(ang) * r + Math.cos(ang + Math.PI / 2) * o, Math.sin(ang) * r + Math.sin(ang + Math.PI / 2) * o]); } line(c, pts, cor, 6); }
  c.restore();
}
export function mola(c, x, y, s, t, k = 1, cor = '#e8e8f0') {   // mola comprimida e vibrando
  c.save(); c.translate(x, y); c.scale(s, s); const pts = [], n = 14, h = 140 * (0.5 + 0.5 * k) + Math.sin(t * 30) * 8;
  for (let i = 0; i <= n; i++) pts.push([(i % 2 ? 40 : -40) * (i === 0 || i === n ? 0 : 1), -i / n * h]);
  line(c, pts, cor, 9); c.restore();
}
export function planta(c, x, s = 1) { c.save(); c.translate(x, PISO); c.scale(s, s); poly(c, [[-60, -130], [60, -130], [46, 0], [-46, 0]], '#c8643a', { lw: 5 }); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32; shape(c, cc => { cc.moveTo(0, -130); cc.quadraticCurveTo(Math.cos(a) * 120 - 30, -130 + Math.sin(a) * 200, Math.cos(a) * 160, -130 + Math.sin(a) * 260); cc.quadraticCurveTo(Math.cos(a) * 60 + 30, -130 + Math.sin(a) * 140, 0, -130); cc.closePath(); }, i % 2 ? '#3a9a4a' : '#4ab05a', { lw: 4 }); } c.restore(); }

// ================== 5. QUARTO ESCURO (evita) ==================
export const ESCURO = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#1a1024'], [1, '#2e1a3a']]);
    janela(c, 260, 980, 240, 320, { noite: 1, cortina: '#4a2a5a', fechada: 1, t });
    // cordão de luzinhas
    for (let i = 0; i < 12; i++) { const x = 520 + i * 44, y = 760 + Math.sin(i * 0.7) * 24 + i * 4; circle(c, x, y, 7, ['#ffd27a', '#ff9ad0', '#9ad8ff'][i % 3], { stroke: null }); glow(c, x, y, 30, '#ffd8a0', 0.35); }
    shape(c, cc => { for (let i = 0; i < 12; i++) { const x = 520 + i * 44, y = 760 + Math.sin(i * 0.7) * 24 + i * 4; i ? cc.lineTo(x, y) : cc.moveTo(x, y); } }, null, { stroke: 'rgba(20,10,20,0.6)', lw: 2 });
    quadroParede(c, 800, 960, 140, 180, 2, '#2a1a30');
    rodape(c, x0, x1, '#140a1a');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#3a2a40', '#1e1424'); },
};
// celular grande pousado (vista de frente, em pé no apoio); notificacoes = nº de ícones; virado = 0..1 (tela pra baixo)
export function celular(c, x, y, s, t, { n = 0, vibra = 0, virado = 0 } = {}) {
  c.save(); c.translate(x + (vibra ? Math.sin(t * 70) * 5 * vibra : 0), y); c.scale(s, s);
  if (virado < 1) glow(c, 0, -150, 360, '#b89aff', 0.6 * (1 - virado));
  c.save(); c.scale(1, 1 - virado * 0.85);
  rrect(c, -90, -320, 180, 320, 24, '#16141c', { lw: 6 });
  if (virado < 0.5) { vgrad(c, -76, -300, 152, 284, [[0, '#4a3a8a'], [1, '#8a5ab8']]);
    for (let i = 0; i < Math.min(n, 5); i++) { const yy = -280 + i * 54; rrect(c, -68, yy, 136, 44, 10, 'rgba(255,255,255,0.85)', { stroke: null }); circle(c, -46, yy + 22, 13, ['#3ad06a', '#2f6ad8', '#e2473a', '#f4c430', '#8a5cc7'][i % 5], { stroke: null }); for (const w of [0, 1]) line(c, [[-26, yy + 15 + w * 14], [40 - w * 30, yy + 15 + w * 14]], 'rgba(40,40,60,0.4)', 5); } }
  else { rrect(c, -50, -250, 34, 34, 8, '#2a2830', { stroke: null }); }
  c.restore();
  if (vibra) for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) shape(c, cc => cc.arc(0, -160, 120 + k * 26, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.5 : Math.PI + 0.5), null, { stroke: `rgba(220,200,255,${0.6 * vibra})`, lw: 5 });
  c.restore();
}
// ícones de notificação (sem texto): 0 balão de conversa, 1 telefone, 2 calendário, 3 envelope
export function icNotif(c, x, y, s, tipo, a = 1, badge = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  circle(c, 0, 0, 60, ['#3ad06a', '#2f9ae8', '#f4f0e8', '#f4c430'][tipo], { lw: 5 });
  if (tipo === 0) { shape(c, cc => { cc.ellipse(0, -4, 34, 26, 0, 0, TAU); cc.moveTo(-18, 16); cc.lineTo(-26, 34); cc.lineTo(-4, 20); }, '#ffffff', { lw: 4 }); for (let k = -1; k <= 1; k++) circle(c, k * 13, -4, 5, '#3ad06a', { stroke: null }); }
  if (tipo === 1) shape(c, cc => { cc.moveTo(-30, -22); cc.quadraticCurveTo(-34, -36, -20, -36); cc.lineTo(-10, -18); cc.lineTo(-18, -8); cc.quadraticCurveTo(-6, 14, 10, 20); cc.lineTo(20, 10); cc.lineTo(36, 22); cc.quadraticCurveTo(36, 36, 22, 34); cc.quadraticCurveTo(-20, 26, -30, -22); cc.closePath(); }, '#ffffff', { lw: 4 });
  if (tipo === 2) { rrect(c, -32, -28, 64, 58, 6, '#ffffff', { lw: 4 }); rrect(c, -32, -28, 64, 16, 4, '#e2473a', { lw: 4 }); for (let i = 0; i < 6; i++) rrect(c, -22 + (i % 3) * 16, -4 + Math.floor(i / 3) * 14, 10, 8, 2, '#a8acb8', { stroke: null }); }
  if (tipo === 3) { rrect(c, -34, -22, 68, 46, 4, '#ffffff', { lw: 4 }); line(c, [[-34, -22], [0, 6], [34, -22]], OUT, 4); }
  if (badge) { circle(c, 44, -44, 20, '#e2473a', { lw: 4 }); circle(c, 44, -44, 6, '#ffffff', { stroke: null }); }
  c.restore();
}
// notificação-monstro: m = 0 ícone → 1 monstro; boca abre; tipo colore
export function monstroNotif(c, x, y, s, tipo, m, t, o = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const cor = ['#3ad06a', '#2f9ae8', '#e8e0d0', '#f4c430'][tipo], esc = mix(cor, '#1a0a20', 0.35), bob = Math.sin(t * 4 + o) * 10 * m;
  if (m < 0.5) { icNotif(c, 0, 0, 1 + m, tipo, 1); c.restore(); return; }
  const k = clamp((m - 0.5) / 0.5);
  c.translate(0, bob);
  glow(c, 0, 0, 260, mix(cor, '#ff3a6a', 0.5), 0.35 * k);
  // bracinhos
  for (const sd of [-1, 1]) { const w = Math.sin(t * 6 + sd + o) * 0.4; line(c, [[sd * 90, 20], [sd * (150 + 20 * w), -30 + 40 * w], [sd * 170, -70 + 30 * w]], esc, 22); for (let f = -1; f <= 1; f++) line(c, [[sd * 170, -70 + 30 * w], [sd * (180 + f * 6), -100 + 30 * w + f * 10]], esc, 10); }
  // corpo em forma de balão
  shape(c, cc => { cc.moveTo(-110, 40); cc.quadraticCurveTo(-130, -110, 0, -120); cc.quadraticCurveTo(130, -110, 110, 40); cc.quadraticCurveTo(90, 110, 0, 110); cc.lineTo(-40, 160); cc.lineTo(-40, 104); cc.quadraticCurveTo(-100, 90, -110, 40); cc.closePath(); }, cor, { lw: 7 });
  // olhos bravos
  for (const sd of [-1, 1]) { ellipse(c, sd * 40, -40, 26, 30, '#ffffff', { lw: 5 }); circle(c, sd * 34, -32, 12, '#1a0a14', { stroke: null }); line(c, [[sd * 70, -84], [sd * 12, -64]], OUT, 9); }
  // boca com dentes
  const ab = 0.5 + 0.5 * Math.sin(t * 5 + o);
  shape(c, cc => { cc.moveTo(-60, 20); cc.quadraticCurveTo(0, 20 + 70 * ab, 60, 20); cc.closePath(); }, '#5a0a1a', { lw: 5 });
  for (let i = 0; i < 5; i++) poly(c, [[-50 + i * 25, 22], [-38 + i * 25, 22], [-44 + i * 25, 22 + 18]], '#ffffff', { lw: 2 });
  // badge
  circle(c, 96, -96, 30, '#e2473a', { lw: 5 }); circle(c, 96, -96, 9, '#ffffff', { stroke: null });
  c.restore();
}
// cobertor-esconderijo: um "montinho" com olhos espiando; k = 0..1 cobre
export function montinho(c, x, y, s, t, k = 1, olhos = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const br = 1 + Math.sin(t * 2.2) * 0.02;
  c.save(); c.scale(1, br);
  shape(c, cc => { cc.moveTo(-230, 0); cc.quadraticCurveTo(-240, -200, -60, -250); cc.quadraticCurveTo(120, -280, 200, -150); cc.quadraticCurveTo(250, -60, 240, 0); cc.closePath(); }, '#7a5aa8', { lw: 6 });
  for (let i = 0; i < 5; i++) shape(c, cc => { cc.moveTo(-180 + i * 90, -10); cc.quadraticCurveTo(-170 + i * 90, -140, -120 + i * 90, -220 + Math.abs(i - 2) * 30); }, null, { stroke: 'rgba(255,255,255,0.14)', lw: 7 });
  c.restore();
  if (olhos > 0.01) { c.save(); c.globalAlpha *= olhos; shape(c, cc => { cc.ellipse(-30, -150, 70, 30, 0, 0, TAU); }, '#0e0814', { lw: 4 }); for (const sd of [-1, 1]) { ellipse(c, -30 + sd * 26, -150, 14, 16, '#ffffff', { stroke: null }); circle(c, -30 + sd * 26 + 4, -146, 6, '#1a0a14', { stroke: null }); } c.restore(); }
  c.restore();
}
export function poltrona(c, x, cor = '#4a3a6a') { rrect(c, x - 220, SOFA_TOPO - 260, 440, 280, 50, mix(cor, '#000', 0.1), { lw: 6 }); rrect(c, x - 180, SOFA_TOPO - 200, 360, 200, 30, cor, { lw: 4 }); rrect(c, x - 200, SOFA_TOPO, 400, 110, 26, mix(cor, '#ffffff', 0.06), { lw: 5 }); }
export function poltronaFrente(c, x, cor = '#4a3a6a') { for (const sx of [x - 250, x + 170]) rrect(c, sx, SOFA_TOPO - 130, 80, 270, 34, mix(cor, '#000', 0.04), { lw: 6 }); }

// ================== 6. AS DUAS PORTAS (trava) ==================
export const PORTAS = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#0e2a34'], [0.6, '#1e4a54'], [1, '#2a5a60']]);
    for (let i = 0; i < 8; i++) { c.save(); c.globalAlpha = 0.05; circle(c, 540 + Math.sin(i * 2.3) * 500, 700 + i * 90, 160 + i * 30, '#9ae8f0', { stroke: null }); c.restore(); }
    for (const [x, cor, luzc] of [[290, '#c8503a', '#ffb070'], [790, '#3a6ac8', '#9ad0ff']]) portaDecisao(c, x, cor, luzc, t);
    rodape(c, x0, x1, '#0e2028');
  },
  chao(c, x0, x1) {
    vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#1a3a44'], [1, '#0a1a20']]);
    for (const [x, cor] of [[290, '#ffb070'], [790, '#9ad0ff']]) { c.save(); c.globalAlpha = 0.25; poly(c, [[x - 110, RODAPE], [x + 110, RODAPE], [x + 260, 2200], [x - 260, 2200]], cor, { stroke: null }); c.restore(); }
    for (const y of [RODAPE + 60, RODAPE + 160, RODAPE + 320]) line(c, [[x0, y], [x1, y]], 'rgba(150,230,240,0.08)', 3);
  },
};
function portaDecisao(c, x, cor, luzc, t) {
  glow(c, x, RODAPE - 230, 320, luzc, 0.35 + 0.05 * Math.sin(t * 2 + x));
  rrect(c, x - 116, RODAPE - 476, 232, 476, 10, '#d8d0c4', { lw: 6 });
  rrect(c, x - 98, RODAPE - 458, 196, 458, 6, cor, { lw: 5 });
  for (const yy of [RODAPE - 430, RODAPE - 230]) rrect(c, x - 74, yy, 148, 170, 6, mix(cor, '#ffffff', 0.12), { stroke: 'rgba(0,0,0,0.25)', lw: 3 });
  circle(c, x + 70, RODAPE - 240, 12, '#e8c860', { lw: 3 });
  rrect(c, x - 98, RODAPE - 8, 196, 8, 0, luzc, { stroke: null }); glow(c, x, RODAPE, 160, luzc, 0.5);
}
// ícones de pensamentos da decisão (sem texto): 0 interrogação, 1 balança, 2 relógio, 3 moeda, 4 ✓, 5 ✗, 6 seta, 7 nuvem
export function icDecisao(c, x, y, s, tipo, a = 1, t = 0) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  circle(c, 0, 0, 54, 'rgba(250,250,255,0.92)', { lw: 4 });
  if (tipo === 0) { shape(c, cc => { cc.moveTo(-18, -14); cc.quadraticCurveTo(-18, -36, 2, -36); cc.quadraticCurveTo(22, -36, 22, -16); cc.quadraticCurveTo(22, -2, 4, 6); cc.lineTo(4, 14); }, null, { stroke: '#2a3a8a', lw: 9 }); circle(c, 4, 30, 6, '#2a3a8a', { stroke: null }); }
  if (tipo === 1) { line(c, [[0, -34], [0, 30]], '#5a4a3a', 6); line(c, [[-30, -20], [30, -26]], '#5a4a3a', 6); for (const [sx, sy] of [[-30, -20], [30, -26]]) shape(c, cc => { cc.moveTo(sx - 16, sy + 20); cc.quadraticCurveTo(sx, sy + 34, sx + 16, sy + 20); cc.closePath(); }, '#e8c860', { lw: 3 }); rrect(c, -18, 28, 36, 8, 3, '#5a4a3a', { stroke: null }); }
  if (tipo === 2) relogio(c, 0, 0, 30, (t * 3) % 12, (t * 40) % 60, { corpo: '#ffffff', aro: '#2a3a8a' });
  if (tipo === 3) { circle(c, 0, 0, 32, '#f4c430', { lw: 4 }); circle(c, 0, 0, 22, null, { stroke: '#c8961a', lw: 4 }); }
  if (tipo === 4) line(c, [[-24, 2], [-6, 22], [26, -18]], '#3ad06a', 11);
  if (tipo === 5) { line(c, [[-20, -20], [20, 20]], '#e2473a', 11); line(c, [[20, -20], [-20, 20]], '#e2473a', 11); }
  if (tipo === 6) { const r = (t * 2) % TAU; c.save(); c.rotate(r); line(c, [[-24, 0], [22, 0]], '#2a3a8a', 9); poly(c, [[28, 0], [8, -16], [8, 16]], '#2a3a8a', { stroke: null }); c.restore(); }
  if (tipo === 7) { for (const [cx, cy, r] of [[-14, 4, 18], [6, -6, 22], [24, 6, 16]]) circle(c, cx, cy, r, '#8a98b0', { stroke: null }); line(c, [[0, 22], [-8, 38], [6, 36], [-2, 52]], '#f4c430', 5); }
  c.restore();
}
// ícone de "carregando" (círculo girando) acima da cabeça
export function carregando(c, x, y, s, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU, f = ((i / 8 - t * 1.2) % 1 + 1) % 1; circle(c, Math.cos(ang) * 40, Math.sin(ang) * 40, 11, `rgba(255,255,255,${0.25 + 0.75 * f})`, { stroke: OUT, lw: 3 }); } c.restore(); }
// gelo: cristais e brilho frio em volta de um corpo (congelado)
export function gelo(c, x, y, s, k, t) {
  if (k <= 0.01) return; c.save(); c.globalAlpha *= k; c.translate(x, y); c.scale(s, s);
  glow(c, 0, -180, 320, '#bfefff', 0.4);
  const r = rng(21); for (let i = 0; i < 14; i++) { const px = (r() - 0.5) * 300, py = -r() * 420, sz = 10 + r() * 16; c.save(); c.translate(px, py); c.rotate(t * 0.5 + i); for (let k2 = 0; k2 < 3; k2++) { c.rotate(Math.PI / 3); line(c, [[-sz, 0], [sz, 0]], 'rgba(230,250,255,0.9)', 3); } c.restore(); }
  c.restore();
}

// ================== BALÕES DE PENSAMENTO ==================
// balão em nuvem com bolinhas até a cabeça (hx, hy); fn desenha o conteúdo no centro (raio r)
export function pensamento(c, x, y, r, a, fn, { hx = null, hy = null, fundo = '#fbf8ff', t = 0 } = {}) {
  if (a <= 0.01) return; const k = easeOut(clamp(a));
  c.save(); c.globalAlpha *= clamp(a * 1.5);
  if (hx != null) for (let i = 0; i < 3; i++) { const u = (i + 1) / 4; circle(c, lerp(hx, x, u * 0.7), lerp(hy, y + r * 0.8, u * 0.7), (8 + i * 7) * k, fundo, { lw: 4 }); }
  c.translate(x, y); c.scale(k, k);
  shape(c, cc => { const n = 9; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, rr = r * (1 + 0.06 * Math.sin(i * 3 + t * 2)); const p0 = [Math.cos(a0) * rr, Math.sin(a0) * rr * 0.82], p1 = [Math.cos(a1) * rr, Math.sin(a1) * rr * 0.82], am = (a0 + a1) / 2; if (!i) cc.moveTo(...p0); cc.quadraticCurveTo(Math.cos(am) * rr * 1.28, Math.sin(am) * rr * 1.05, ...p1); } cc.closePath(); }, fundo, { lw: 5 });
  c.save(); c.beginPath(); c.ellipse(0, 0, r * 0.98, r * 0.8, 0, 0, TAU); c.clip(); fn?.(c, r); c.restore();
  c.restore();
}
// conteúdos dos pensamentos do insone
export function icVergonha(c, r, t) {   // carinha corada escondendo o rosto + balão de risada
  circle(c, -r * 0.18, r * 0.08, r * 0.42, '#fbf7ef', { lw: 4 });
  for (const sd of [-1, 1]) ellipse(c, -r * 0.18 + sd * r * 0.22, r * 0.18, r * 0.12, r * 0.08, '#ff7a8a', { stroke: null, alpha: 0.8 });
  for (const sd of [-1, 1]) ellipse(c, -r * 0.18 + sd * r * 0.14, r * 0.0, r * 0.16, r * 0.2, '#fbf7ef', { lw: 4 }, sd * 0.3);
  shape(c, cc => { cc.moveTo(-r * 0.3, r * 0.3); cc.quadraticCurveTo(-r * 0.18, r * 0.24, -r * 0.06, r * 0.3); }, null, { lw: 4 });
  for (let k = 0; k < 3; k++) { c.save(); c.globalAlpha *= 0.6 + 0.4 * Math.sin(t * 8 + k); line(c, [[r * 0.3, -r * 0.3 + k * r * 0.22], [r * 0.5, -r * 0.36 + k * r * 0.22]], '#e2473a', 6); c.restore(); }
  shape(c, cc => { cc.moveTo(-r * 0.62, -r * 0.4); cc.quadraticCurveTo(-r * 0.5, -r * 0.6, -r * 0.4, -r * 0.4); cc.quadraticCurveTo(-r * 0.5, -r * 0.2, -r * 0.62, -r * 0.4); }, '#8fd8ff', { lw: 3 });
}
export function icConta(c, r, t) {   // papel de conta com moeda e carimbo vermelho
  rrect(c, -r * 0.42, -r * 0.55, r * 0.84, r * 1.1, 6, '#ffffff', { lw: 4 }, -0.08);
  for (let k = 0; k < 5; k++) line(c, [[-r * 0.3, -r * 0.36 + k * r * 0.16], [r * (k % 2 ? 0.1 : 0.28), -r * 0.38 + k * r * 0.16]], 'rgba(40,40,60,0.35)', 5);
  circle(c, r * 0.3, r * 0.32, r * 0.22, '#f4c430', { lw: 4 }); circle(c, r * 0.3, r * 0.32, r * 0.13, null, { stroke: '#c8961a', lw: 4 });
  c.save(); c.translate(-r * 0.1, r * 0.2); c.rotate(-0.3); rrect(c, -r * 0.3, -r * 0.1, r * 0.6, r * 0.2, 6, null, { stroke: '#e2473a', lw: 6 }); c.restore();
}
export function icFuturo(c, r, t) {   // nuvem de tempestade com raio e chuva
  vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#c8d0e0'], [1, '#8a98b8']]);
  for (const [cx, cy, rr] of [[-r * 0.3, -r * 0.1, r * 0.3], [0, -r * 0.25, r * 0.36], [r * 0.32, -r * 0.08, r * 0.28]]) circle(c, cx, cy, rr, '#4a5270', { stroke: null });
  rrect(c, -r * 0.55, -r * 0.1, r * 1.1, r * 0.25, r * 0.12, '#4a5270', { stroke: null });
  if (Math.sin(t * 5) > -0.2) poly(c, [[0, r * 0.1], [-r * 0.14, r * 0.42], [0, r * 0.38], [-r * 0.08, r * 0.7], [r * 0.16, r * 0.3], [r * 0.02, r * 0.32], [r * 0.1, r * 0.1]], '#ffd84a', { lw: 3 });
  for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1, px = -r * 0.45 + i * r * 0.18; line(c, [[px, r * 0.2 + u * r * 0.6], [px - 6, r * 0.32 + u * r * 0.6]], '#6ab8ff', 4); }
}
export function icRelogioP(c, r, t) { vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#ffe0e0'], [1, '#f0a8a8']]); relogio(c, 0, 0, r * 0.5, 3, (t * 200) % 60, { corpo: '#ffffff', aro: '#c8403a' }); }
export function icEmprego(c, r, t) { vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#e8f0ff'], [1, '#b8c8f0']]); rrect(c, -r * 0.45, -r * 0.2, r * 0.9, r * 0.6, 8, '#8a5a34', { lw: 4 }); rrect(c, -r * 0.15, -r * 0.34, r * 0.3, r * 0.16, 4, null, { stroke: OUT, lw: 5 }); line(c, [[-r * 0.45, r * 0.02], [r * 0.45, r * 0.02]], OUT, 4); marcaX(c, r * 0.36, -r * 0.36, r * 0.18); }
export function icSaude(c, r, t) { vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#fff0f0'], [1, '#f8c8d0']]); coracao(c, 0, r * 0.05, r / 50, '#e2473a'); line(c, [[-r * 0.6, r * 0.05], [-r * 0.25, r * 0.05], [-r * 0.15, -r * 0.2], [0, r * 0.3], [r * 0.1, -r * 0.05], [r * 0.6, -r * 0.05]], '#ffffff', 6); }
function marcaX(c, x, y, s) { circle(c, x, y, s, '#e2473a', { lw: 3 }); line(c, [[x - s * 0.45, y - s * 0.45], [x + s * 0.45, y + s * 0.45]], '#ffffff', 5); line(c, [[x + s * 0.45, y - s * 0.45], [x - s * 0.45, y + s * 0.45]], '#ffffff', 5); }
export const PENSAS = [icVergonha, icConta, icFuturo, icRelogioP, icEmprego, icSaude];
// ícone "sono bloqueado": lua com Zz cortada por X
export function sonoBloqueado(c, x, y, s, a, t) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  circle(c, 0, 0, 80, '#1a2450', { lw: 5 }); shape(c, cc => { cc.arc(-6, 0, 50, 0, TAU); cc.moveTo(40, -16); cc.arc(14, -16, 44, 0, TAU, true); }, '#fff2c0', { stroke: null, rule: 'evenodd' });
  for (let k = 0; k < 2; k++) { const zx = 30 + k * 22, zy = -40 - k * 24, zs = 12 - k * 3; line(c, [[zx - zs, zy - zs], [zx + zs, zy - zs], [zx - zs, zy + zs], [zx + zs, zy + zs]], '#ffffff', 4); }
  const v = clamp(a * 1.4 - 0.4); c.save(); c.globalAlpha *= v; line(c, [[-70, -70], [70, 70]], '#e2473a', 14); line(c, [[70, -70], [-70, 70]], '#e2473a', 14); c.restore();
  c.restore();
}
// sirene de alerta (o cérebro em modo vigília)
export function sirene(c, x, y, s, t, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  const g = 0.5 + 0.5 * Math.sin(t * 14);
  glow(c, 0, -40, 260, '#ff3a2a', 0.6 * g);
  c.save(); c.globalAlpha *= 0.3 * g; for (const sd of [-1, 1]) poly(c, [[0, -50], [sd * 300, -160], [sd * 300, 60]], '#ff6a4a', { stroke: null }); c.restore();
  rrect(c, -50, -10, 100, 26, 6, '#3a3a44', { lw: 4 });
  shape(c, cc => { cc.moveTo(-40, -10); cc.lineTo(-40, -60); cc.quadraticCurveTo(0, -110, 40, -60); cc.lineTo(40, -10); cc.closePath(); }, mix('#c8201a', '#ff6a5a', g), { lw: 5 });
  ellipse(c, -12, -60, 8, 18, 'rgba(255,255,255,0.6)', { stroke: null });
  c.restore();
}

// ================== PRÉDIO EM CORTE (todos juntos) ==================
export const CEL = { w: 1040, h: 1020, cx: 540, cy: 1270, k: 0.42 };
export const CELX = [309, 771], CELY = [516, 960, 1404];
export const PREDIO = { x0: 60, x1: 1020, y0: 250, y1: 1650 };
export function celCentro(i) { return [CELX[i % 2], CELY[Math.floor(i / 2)]]; }
export function predioFundo(c, t, x0, x1) {
  vgrad(c, x0, -2400, x1 - x0, 4800, [[0, '#060a1e'], [0.5, '#141c44'], [0.85, '#2a2a5a'], [1, '#3a2a4a']]);
  const r = rng(5); for (let i = 0; i < 120; i++) { const sx = lerp(x0, x1, r()), sy = -2000 + r() * 2600; circle(c, sx, sy, 1.5 + r() * 2.5, '#fff8e0', { stroke: null, alpha: 0.3 + 0.5 * Math.abs(Math.sin(t * 1.3 + i)) }); }
  circle(c, 880, -60, 70, '#fff6d8', { stroke: null }); glow(c, 880, -60, 260, '#e8f0ff', 0.4);
}
export function predioVizinhos(c, t, x0, x1) {
  const r = rng(9);
  for (let X = Math.floor(x0 / 300) * 300; X < x1; X += 300) { if (X > -260 && X < 1100) continue; const h = 900 + r() * 900, y = 1700 - h; rrect(c, X + 10, y, 280, h + 600, 4, '#1a1e34', { stroke: null }); for (let yy = y + 60; yy < 1650; yy += 110) for (let xx = X + 40; xx < X + 260; xx += 70) if (r() > 0.45) rrect(c, xx, yy, 40, 56, 3, r() > 0.5 ? '#f8d890' : '#5a6a9a', { stroke: null, alpha: 0.8 }); }
}
export function predio(c, t, celulas, { x0 = -3000, x1 = 4000 } = {}) {
  const P = PREDIO;
  // fachada (tijolos) com recortes
  rrect(c, P.x0 - 30, P.y0 - 60, P.x1 - P.x0 + 60, 70, 8, '#5a2e26', { lw: 6 });
  vgrad(c, P.x0, P.y0, P.x1 - P.x0, P.y1 - P.y0, [[0, '#9a4a3a'], [1, '#7a3a2e']]);
  for (let y = P.y0; y < P.y1; y += 28) for (let X = P.x0 + ((y / 28) % 2) * 30; X < P.x1; X += 60) rrect(c, X + 2, y + 2, 56, 24, 2, null, { stroke: 'rgba(40,10,10,0.25)', lw: 2 });
  for (let i = 0; i < 6; i++) {
    const [cx, cy] = celCentro(i), w = CEL.w * CEL.k, h = CEL.h * CEL.k;
    c.save(); c.beginPath(); c.rect(cx - w / 2, cy - h / 2, w, h); c.clip();
    c.translate(cx, cy); c.scale(CEL.k, CEL.k); c.translate(-CEL.cx, -CEL.cy);
    celulas[i]?.(c, t);
    c.restore();
    rrect(c, cx - w / 2 - 6, cy - h / 2 - 6, w + 12, h + 12, 4, null, { stroke: '#3a1a16', lw: 10 });
    rrect(c, cx - w / 2 - 12, cy + h / 2 + 4, w + 24, 14, 3, '#c8b8a8', { lw: 4 });
  }
  // térreo e calçada
  rrect(c, P.x0 - 40, P.y1, P.x1 - P.x0 + 80, 30, 4, '#4a2a22', { lw: 5 });
  vgrad(c, x0, P.y1 + 30, x1 - x0, 900, [[0, '#3a3a48'], [1, '#1a1a24']]);
  for (const lx of [-80, 1160]) { line(c, [[lx, P.y1 + 30], [lx, P.y1 - 520]], '#2a2a30', 12); circle(c, lx, P.y1 - 530, 22, '#ffe8b0', { lw: 4 }); glow(c, lx, P.y1 - 500, 260, '#ffd890', 0.5); }
}
// desenha um cômodo inteiro (sem personagem) em coordenadas de cômodo: usado tanto no prédio quanto nos planos
export function comodo(c, R, t, x0 = -200, x1 = 1300, o = {}) { R.fundo(c, x0, x1, t, o); R.chao(c, x0, x1, t, o); }
export function sala(st, t, R, { desf = 1, extra = null, frente = null, o = {} } = {}) {
  { const [x0, x1] = faixa(st, 0.8, 900); camadaDesf(st, 0.8, 3 * desf, c => R.fundo(c, x0, x1, t, o)); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => { R.chao(c, x0, x1, t, o); extra?.(c); });
  frente?.(st);
}
