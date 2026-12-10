// Cenários verticais (1080×1920) de "A estranha sensação de visitar um lugar da infância"
// p = 0 presente (cores neutras, cidade crescida)  ·  p = 1 passado (cores quentes, saturadas)
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';
import { skyline, carro } from './infancia.js';

export const W = 1080, H = 1920, GY = 1560;
const X0 = -1400, XW = 4000;
const CASAS0 = ['#b8b0a4', '#a8b4b8', '#c0b4a0', '#9ca8a0', '#b4a8b0', '#bcb8a8', '#a4acb8', '#b8aca0'];
const CASAS1 = ['#f2c060', '#7ac0e8', '#f08a6a', '#8ad08a', '#e8a0c8', '#f4e08a', '#a0a8f0', '#f0b080'];

export function ceuTarde(st, t, p = 0, { horiz = GY - 200 } = {}) {
  st.camada(0.1, c => {
    vgrad(c, X0, -1200, XW, horiz + 1300, [[0, mix('#7c8eb0', '#4a9ae0', p)], [0.65, mix('#c8b8b0', '#ffc890', p)], [1, mix('#f0d0b0', '#ffe8a8', p)]]);
    glow(c, 820, horiz - 260, 520, mix('#f0d8b8', '#ffe090', p), 0.7); circle(c, 820, horiz - 260, 70, mix('#fff0d8', '#fff6c0', p), { stroke: null });
  });
  st.camada(0.18, c => { for (let i = 0; i < 4; i++) cloud(c, ((t * 10 + i * 520) % 2300) - 600, 220 + i * 140, 90, mix('#e6e0e2', '#fff8ec', p), { seed: i + 3, alpha: 0.75 }); });
}

// ---------- rua antiga vista de lado ----------
export function ruaLado(st, t, { p = 0, esc = 1, criancas = null, pipa = null } = {}) {
  ceuTarde(st, t, p);
  // prédios novos ao fundo (só no presente) / morros e árvores (passado)
  st.camada(0.35, c => {
    c.save(); c.globalAlpha = 1 - p; skyline(c, X0, GY - 120, XW, t, { noite: 0.15, cor: '#8a92a6', seed: 21, escala: 2.0 }); c.restore();
    c.save(); c.globalAlpha = p; for (let k = 0; k < 9; k++) circle(c, -800 + k * 380, GY - 160, 260, k % 2 ? '#7ab86a' : '#6aa85a', { stroke: null }); c.restore();
  });
  if (pipa) st.camada(0.4, c => pipa(c));
  st.mundo(c => {
    c.save(); c.translate(540, GY); c.scale(esc, esc); c.translate(-540, -GY);
    for (let i = 0; i < 8; i++) casa(c, -1000 + i * 400, i, t, p);
    // poste
    line(c, [[150, GY], [150, GY - 760]], mix('#5a5a62', '#4a4a52', p), 14); line(c, [[150, GY - 740], [250, GY - 760]], '#4a4a52', 8); rrect(c, 230, GY - 780, 60, 26, 8, '#3a3a42', { lw: 4 }); line(c, [[150, GY - 700], [-1400, GY - 640]], '#2a2a30', 3); line(c, [[150, GY - 700], [2600, GY - 660]], '#2a2a30', 3);
    // árvore grande (a mesma nos dois tempos)
    arvore(c, 860, GY + 10, t, p);
    c.restore();
    // calçada, meio-fio e rua
    vgrad(c, X0, GY, XW, 90, [[0, mix('#c8c4bc', '#e8dcc0', p)], [1, mix('#b0aca4', '#d8ccb0', p)]]);
    for (let x = X0; x < X0 + XW; x += 90) line(c, [[x, GY], [x - 20, GY + 90]], 'rgba(0,0,0,0.08)', 3);
    rrect(c, X0, GY + 86, XW, 22, 3, mix('#d8d4cc', '#f0e8d0', p), { lw: 4 });
    vgrad(c, X0, GY + 108, XW, 700, [[0, mix('#5c5c64', '#b89a78', p)], [1, mix('#4a4a52', '#a08060', p)]]);
    // paralelepípedos do passado aparecendo
    if (p > 0.01) { c.save(); c.globalAlpha = p; c.strokeStyle = 'rgba(80,50,30,0.35)'; c.lineWidth = 3; for (let y = GY + 130; y < GY + 800; y += 42) for (let x = X0 + ((y / 42) % 2) * 30; x < X0 + XW; x += 60) { c.strokeRect(x, y, 56, 38); } c.restore(); }
    // remendos do asfalto atual
    c.save(); c.globalAlpha = 1 - p; for (const [x, y, w] of [[-200, GY + 200, 260], [700, GY + 300, 180], [1500, GY + 180, 220]]) ellipse(c, x, y, w, 30, '#45454c', { stroke: null }); c.restore();
    // amarelinha de giz (passado)
    if (p > 0.01) { c.save(); c.globalAlpha = p * 0.9; for (let k = 0; k < 6; k++) { const x = 160 + k * 80; c.strokeStyle = '#ffffff'; c.lineWidth = 5; if (k === 2 || k === 4) { c.strokeRect(x, GY + 160, 80, 50); c.strokeRect(x, GY + 210, 80, 50); } else c.strokeRect(x, GY + 185, 80, 50); } c.restore(); }
    // carro estacionado (presente)
    if (p < 0.99) { c.save(); c.globalAlpha = 1 - p; carro(c, 1500, GY + 120, 1.0, { cor: '#7a8494', flip: -1 }); c.restore(); }
    if (criancas) criancas(c);
  });
}
function casa(c, x, i, t, p) {
  const w = 380, h = 380 + ((i * 53) % 140), cor = mix(CASAS0[i % 8], CASAS1[i % 8], p), y = GY - h;
  rrect(c, x, y, w, h, 2, cor, { lw: 6 });
  if (i % 2) poly(c, [[x - 20, y + 4], [x + w / 2, y - 120], [x + w + 20, y + 4]], mix('#8a6a5a', '#c8584a', p), { lw: 6 });
  else rrect(c, x - 14, y - 30, w + 28, 36, 4, mix('#9a948c', '#e8e0d0', p), { lw: 5 });
  if (i % 8 === 3) { // mercadinho / portão de enrolar
    rrect(c, x + 40, y + h - 300, w - 80, 300, 4, '#3a3028', { lw: 5 });
    c.save(); c.globalAlpha = p; for (let k = 0; k < 4; k++) rrect(c, x + 60 + k * 70, y + h - 90, 60, 50, 4, '#a87a42', { lw: 3 }); for (let k = 0; k < 12; k++) circle(c, x + 76 + (k % 4) * 70 + (k > 7 ? 10 : 0), y + h - 100 - Math.floor(k / 4) * 6, 14, ['#e2473a', '#f4c430', '#35a868'][k % 3], { lw: 2 }); for (let k = 0; k < 6; k++) shape(c, c => { c.moveTo(x + 20 + k * 57, y + h - 310); c.lineTo(x + 77 + k * 57, y + h - 310); c.lineTo(x + 77 + k * 57, y + h - 260); c.quadraticCurveTo(x + 48 + k * 57, y + h - 240, x + 20 + k * 57, y + h - 260); c.closePath(); }, k % 2 ? '#ffffff' : '#e2473a', { lw: 3 }); c.restore();
    c.save(); c.globalAlpha = 1 - p; rrect(c, x + 40, y + h - 300, w - 80, 300, 4, '#8a8c90', { lw: 5 }); for (let k = 1; k < 12; k++) line(c, [[x + 44, y + h - 300 + k * 25], [x + w - 44, y + h - 300 + k * 25]], 'rgba(0,0,0,0.18)', 3); c.strokeStyle = '#4a6ad0'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 80, y + h - 120); c.bezierCurveTo(x + 140, y + h - 200, x + 200, y + h - 40, x + 290, y + h - 150); c.stroke(); c.strokeStyle = '#d04a8a'; c.beginPath(); c.arc(x + 160, y + h - 170, 30, 0.4, 5.5); c.stroke(); c.restore();
    return;
  }
  // porta e janelas
  rrect(c, x + w / 2 - 50, y + h - 190, 100, 190, 4, mix('#6a5a4a', '#8a4a2a', p), { lw: 5 }); circle(c, x + w / 2 + 30, y + h - 95, 6, '#e8c040', { stroke: null });
  for (const s of [-1, 1]) { const jx = x + w / 2 + s * 120 - 45, jy = y + 60; rrect(c, jx, jy, 90, 100, 4, mix('#9aa8b4', '#bfe6f6', p), { lw: 5 }); line(c, [[jx + 45, jy], [jx + 45, jy + 100]], '#f2efe6', 5); if (p < 0.5 && (i + (s > 0)) % 3 === 0) { for (let k = 1; k < 5; k++) line(c, [[jx, jy + k * 20], [jx + 90, jy + k * 20]], '#4a4a52', 3); } if (p > 0.5 && (i + (s > 0)) % 2 === 0) for (let k = 0; k < 3; k++) circle(c, jx + 20 + k * 25, jy + 104, 12, ['#e2473a', '#f4c430', '#e888c0'][k], { lw: 2 }); }
  if (p < 0.6 && i % 4 === 1) { c.save(); c.globalAlpha = 1 - p; rrect(c, x + w - 120, y + 190, 90, 56, 4, '#e8e8ea', { lw: 4 }); for (let k = 0; k < 4; k++) line(c, [[x + w - 110, y + 202 + k * 11], [x + w - 40, y + 202 + k * 11]], '#9a9aa4', 2); c.restore(); }
  if (i % 8 === 5) { c.save(); c.globalAlpha = 0.25 + 0.75 * p; c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.beginPath(); c.arc(x + 70, y + h - 230, 26, 0, TAU); c.stroke(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; c.beginPath(); c.moveTo(x + 70 + Math.cos(a) * 34, y + h - 230 + Math.sin(a) * 34); c.lineTo(x + 70 + Math.cos(a) * 48, y + h - 230 + Math.sin(a) * 48); c.stroke(); } for (const dx of [40, 100]) { c.beginPath(); c.arc(x + dx, y + h - 120, 12, 0, TAU); c.moveTo(x + dx, y + h - 108); c.lineTo(x + dx, y + h - 70); c.moveTo(x + dx - 18, y + h - 96); c.lineTo(x + dx + 18, y + h - 96); c.moveTo(x + dx, y + h - 70); c.lineTo(x + dx - 12, y + h - 46); c.moveTo(x + dx, y + h - 70); c.lineTo(x + dx + 12, y + h - 46); c.stroke(); } c.restore(); }
}
export function arvore(c, x, y, t, p = 0) { rrect(c, x - 36, y - 420, 72, 420, 14, mix('#6a5040', '#7a5030', p), { lw: 6 }); line(c, [[x, y - 300], [x + 120, y - 420]], mix('#6a5040', '#7a5030', p), 22); for (const [dx, dy, r] of [[-130, -470, 150], [120, -500, 160], [0, -620, 170], [-40, -400, 130], [160, -380, 120]]) circle(c, x + dx + Math.sin(t * 1.3 + dx) * 6, y + dy, r, mix(['#5a8a5a', '#6a9a64', '#4f7f52', '#62905c', '#58885a'][(dx + 300) % 5], ['#3aaa4a', '#4aba54', '#2f9a42', '#46b052', '#40a84c'][(dx + 300) % 5], p), { lw: 6 }); }
export function pipa(c, x, y, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; const ox = Math.sin(t * 1.2) * 30, oy = Math.cos(t * 1.7) * 20; c.translate(x + ox, y + oy); c.rotate(Math.sin(t * 1.5) * 0.15); poly(c, [[0, -70], [50, 0], [0, 80], [-50, 0]], '#e2473a', { lw: 4 }); poly(c, [[0, -70], [50, 0], [0, 0]], '#f4c430', { stroke: null }); line(c, [[0, -70], [0, 80]], '#2b1f2a', 3); line(c, [[-50, 0], [50, 0]], '#2b1f2a', 3); shape(c, c => { c.moveTo(0, 80); for (let k = 1; k < 8; k++) c.lineTo(Math.sin(t * 4 + k) * 20, 80 + k * 30); }, null, { lw: 3 }); for (let k = 1; k < 8; k += 2) ellipse(c, Math.sin(t * 4 + k) * 20, 80 + k * 30, 12, 6, ['#35a868', '#2f7fe0'][k % 2], { stroke: null }); line(c, [[0, 0], [-400, 1200]], 'rgba(255,255,255,0.5)', 2); c.restore(); }

// ---------- rua em perspectiva (vista por trás do personagem) ----------
export function ruaPersp(c, t, camZ, p = 0) {
  const VX = 540, VY = 880, F = 900, EYE = 1.7;
  const pr = (X, Y, Z) => { const d = Math.max(0.4, Z - camZ); return [VX + X * F / d, VY + (EYE - Y) * F / d]; };
  vgrad(c, 0, 0, W, VY + 10, [[0, mix('#7c8eb0', '#4a9ae0', p)], [0.7, mix('#d0bcb0', '#ffc890', p)], [1, mix('#f2d4b0', '#ffe8a8', p)]]);
  glow(c, VX, VY - 40, 420, mix('#f8dcc0', '#ffe090', p), 0.8); circle(c, VX, VY - 60, 54, '#fff4dc', { stroke: null });
  // prédios distantes no fim da rua
  c.save(); c.globalAlpha = 1 - p * 0.8; skyline(c, VX - 220, VY + 2, 440, t, { noite: 0, cor: '#9aa0b2', seed: 4, escala: 0.6 }); c.restore();
  vgrad(c, 0, VY, W, H - VY, [[0, mix('#7a7a82', '#c8a680', p)], [1, mix('#4a4a52', '#9a7a58', p)]]);
  // calçadas
  for (const s of [-1, 1]) { const a = pr(s * 3.6, 0, camZ + 0.6), b = pr(s * 3.6, 0, camZ + 200), a2 = pr(s * 6, 0, camZ + 0.6), b2 = pr(s * 6, 0, camZ + 200); poly(c, [a, b, b2, a2], mix('#bcb8b0', '#e8dcc0', p), { lw: 4 }); }
  // casas (de trás para frente)
  const casas = []; for (let k = 0; k < 18; k++) for (const s of [-1, 1]) casas.push([s, k * 7 + (s > 0 ? 3 : 0), k]);
  casas.sort((A, B) => B[1] - A[1]);
  for (const [s, z0, k] of casas) {
    const z1 = z0 + 6.4; if (z1 - camZ < 0.7 || z0 - camZ > 130) continue;
    const zz0 = Math.max(z0, camZ + 0.6), h = 4.6 + ((k * 7 + (s > 0 ? 3 : 0)) % 5) * 0.5, X = s * 6, i = k + (s > 0 ? 4 : 0);
    const cor = mix(CASAS0[i % 8], CASAS1[i % 8], p), sombra = mix(cor, '#000000', 0.12);
    poly(c, [pr(X, 0, zz0), pr(X, h, zz0), pr(X, h, z1), pr(X, 0, z1)], sombra, { lw: 4 });
    poly(c, [pr(X, h, zz0), pr(X, h + 0.5, zz0), pr(X, h + 0.5, z1), pr(X, h, z1)], mix('#9a948c', '#c8584a', p), { lw: 3 });
    // porta e janela
    const pz = z0 + 2.6; if (pz > camZ + 0.7) { poly(c, [pr(X, 0, pz), pr(X, 2.1, pz), pr(X, 2.1, pz + 1.0), pr(X, 0, pz + 1.0)], mix('#6a5a4a', '#8a4a2a', p), { lw: 3 }); }
    for (const jz of [z0 + 0.8, z0 + 4.4]) if (jz > camZ + 0.7) poly(c, [pr(X, 2.6, jz), pr(X, 3.8, jz), pr(X, 3.8, jz + 1.1), pr(X, 2.6, jz + 1.1)], mix('#9aa8b4', '#bfe6f6', p), { lw: 3 });
  }
  // postes
  for (let k = 0; k < 9; k++) { const z = k * 16 + 5; if (z - camZ < 1) continue; const a = pr(-3.9, 0, z), b = pr(-3.9, 6, z); line(c, [a, b], '#4a4a52', Math.max(2, 60 / (z - camZ))); }
}

// ---------- memórias: escola e casa do parente ----------
export function escola(st, t) {
  ceuTarde(st, t, 1);
  st.mundo(c => {
    rrect(c, -300, GY - 760, 1680, 760, 4, '#f0d8a0', { lw: 6 }); rrect(c, -320, GY - 800, 1720, 50, 4, '#c8584a', { lw: 6 });
    for (let k = 0; k < 6; k++) { rrect(c, -220 + k * 270, GY - 690, 170, 150, 4, '#bfe6f6', { lw: 5 }); line(c, [[-135 + k * 270, GY - 690], [-135 + k * 270, GY - 540]], '#f2efe6', 5); }
    circle(c, 540, GY - 860, 60, '#f2efe6', { lw: 6 }); line(c, [[540, GY - 860], [540, GY - 900]], '#2b1f2a', 5); line(c, [[540, GY - 860], [570, GY - 850]], '#2b1f2a', 5);
    // portão colorido
    const cores = ['#e2473a', '#f4a030', '#f4d030', '#35a868', '#2f7fe0', '#8a5cc7'];
    rrect(c, -400, GY - 330, 1880, 30, 4, '#5a5a62', { lw: 5 });
    for (let k = 0; k < 36; k++) { const x = -390 + k * 52; rrect(c, x, GY - 320, 22, 320, 6, cores[k % 6], { lw: 4 }); circle(c, x + 11, GY - 334, 14, cores[k % 6], { lw: 3 }); }
    vgrad(c, X0, GY, XW, 500, [[0, '#e8dcc0'], [1, '#c8b890']]);
    line(c, [[60, GY - 400], [60, GY - 1100]], '#9a9aa4', 10); shape(c, c => { c.moveTo(60, GY - 1100); c.quadraticCurveTo(140, GY - 1080 + Math.sin(t * 4) * 12, 220, GY - 1100); c.lineTo(220, GY - 1000); c.quadraticCurveTo(140, GY - 980 + Math.sin(t * 4 + 1) * 12, 60, GY - 1000); c.closePath(); }, '#35a868', { lw: 4 });
  });
}
export function casaParente(st, t) {
  ceuTarde(st, t, 1);
  st.mundo(c => {
    vgrad(c, X0, GY - 40, XW, 600, [[0, '#7ac86a'], [1, '#5aa84a']]);
    rrect(c, 40, GY - 640, 1000, 600, 4, '#f6e2b8', { lw: 6 }); poly(c, [[-40, GY - 630], [540, GY - 980], [1120, GY - 630]], '#c8584a', { lw: 6 });
    // varanda
    rrect(c, 0, GY - 360, 1080, 24, 4, '#a87a4a', { lw: 5 }); for (let k = 0; k < 6; k++) rrect(c, 20 + k * 200, GY - 336, 26, 300, 4, '#a87a4a', { lw: 4 }); for (let k = 0; k < 22; k++) line(c, [[20 + k * 48, GY - 200], [20 + k * 48, GY - 40]], '#c89a5a', 8); rrect(c, 0, GY - 210, 1080, 16, 4, '#a87a4a', { lw: 4 });
    rrect(c, 420, GY - 560, 240, 360, 4, '#8a4a2a', { lw: 5 }); for (const x of [140, 760]) { rrect(c, x, GY - 560, 180, 160, 4, '#bfe6f6', { lw: 5 }); line(c, [[x + 90, GY - 560], [x + 90, GY - 400]], '#f2efe6', 5); }
    // rede balançando
    const a = Math.sin(t * 1.4) * 0.08; c.save(); c.translate(820, GY - 300); c.rotate(a); shape(c, c => { c.moveTo(-160, 0); c.quadraticCurveTo(0, 150, 160, 0); c.quadraticCurveTo(0, 110, -160, 0); }, '#e2575c', { lw: 5 }); c.restore();
    for (const x of [100, 960]) { rrect(c, x - 40, GY - 120, 80, 80, 8, '#c86a3a', { lw: 4 }); for (let k = 0; k < 5; k++) ellipse(c, x + (k - 2) * 14, GY - 150, 10, 36, '#3a9a4a', { lw: 3 }, (k - 2) * 0.3); }
  });
}

// ---------- praça com balanço antigo ----------
export function praca(st, t, { sol = 0.3 } = {}) {
  st.camada(0.1, c => { vgrad(c, X0, -1200, XW, GY + 1100, [[0, '#4a4a8a'], [0.55, '#e88a7a'], [0.85, '#ffc888'], [1, '#ffe2a8']]); const sy = lerp(GY - 120, GY - 700, sol); glow(c, 700, sy, 640, '#ffd090', 0.8); circle(c, 700, sy, 80, '#fff2c8', { stroke: null }); });
  st.camada(0.2, c => { for (let i = 0; i < 4; i++) cloud(c, ((t * 8 + i * 560) % 2400) - 600, 260 + i * 150, 100, 'rgba(255,220,210,0.55)', { seed: i + 5 }); for (let i = 0; i < 6; i++) { const x = ((t * 50 + i * 120) % 1800) - 300, y = 500 + Math.sin(i * 2) * 70, b = Math.sin(t * 9 + i) * 12; line(c, [[x - 18, y - b], [x, y], [x + 18, y - b]], '#3a2a40', 4); } });
  st.camada(0.4, c => { skyline(c, X0, GY - 120, XW, t, { noite: 0.3, cor: '#8a6a7a', seed: 9, escala: 1.6 }); for (let k = 0; k < 10; k++) circle(c, -700 + k * 330, GY - 120, 170, '#6a7a5a', { stroke: null }); });
  st.mundo(c => {
    vgrad(c, X0, GY - 60, XW, 900, [[0, '#9ab86a'], [1, '#6a9a4a']]);
    shape(c, c => { c.moveTo(X0, GY + 200); c.quadraticCurveTo(540, GY + 60, X0 + XW, GY + 200); c.lineTo(X0 + XW, GY + 320); c.quadraticCurveTo(540, GY + 180, X0, GY + 320); c.closePath(); }, '#e0c898', { lw: 5 });
    for (const x of [-400, 1500]) { line(c, [[x, GY], [x, GY - 620]], '#2a3a30', 12); rrect(c, x - 30, GY - 660, 60, 46, 10, '#2a3a30', { lw: 4 }); circle(c, x, GY - 630, 14, '#fff2c0', { stroke: null }); glow(c, x, GY - 630, 120, '#ffd890', 0.5); }
    arvore(c, -200, GY - 20, t, 0.6); arvore(c, 1300, GY - 30, t, 0.6);
  });
}
// estrutura do balanço; seat(i) desenha ocupante; ang = ângulo de cada assento
export const BAL = { x: 540, top: GY - 700, len: 520 };
export function balanco(c, t, angs = [0, 0], ocupante = null) {
  const { x, top, len } = BAL;
  for (const s of [-1, 1]) { line(c, [[x + s * 300, GY + 20], [x + s * 250, top]], '#c8584a', 18); line(c, [[x + s * 200, GY + 20], [x + s * 250, top]], '#c8584a', 18); }
  line(c, [[x - 270, top], [x + 270, top]], '#a8443a', 20);
  angs.forEach((a, i) => { const px = x + (i ? 110 : -110); c.save(); c.translate(px, top); c.rotate(a); line(c, [[-60, 0], [-60, len]], '#8a8a94', 4); line(c, [[60, 0], [60, len]], '#8a8a94', 4); if (ocupante && ocupante[i]) ocupante[i](c, len); rrect(c, -64, len - 6, 128, 20, 6, '#8a5a3a', { lw: 4 }); c.restore(); });
}

// ---------- filtros de cor ----------
export function memoria(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.55 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); const g = c.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.62); g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(1, `rgba(255,225,170,${0.7 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function neutro(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.35 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.12 * a; c.fillStyle = '#8a98b8'; c.fillRect(0, 0, W, H); c.restore(); }
export function quente(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.4 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
// poeira dourada flutuando (lembrança)
export function poeiraLuz(c, t, a = 1) { if (a <= 0.01) return; const r = rng(8); for (let i = 0; i < 40; i++) { const x = r() * W, y = ((r() * H - t * (20 + r() * 30)) % H + H) % H; sparkle(c, x + Math.sin(t + i) * 20, y, 6 + r() * 8, '#fff2c0', a * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)))); } }
