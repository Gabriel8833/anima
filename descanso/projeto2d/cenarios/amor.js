// UMA VIDA INTEIRA — objetos e cenários do curta romântico (reaproveita os cenários quentes da casa)
export * from './criancice.js';
export * as E from './ela.js';
export * as PS from './peso.js';
export * as MU from './mulher.js';
export * as LG from './lugar.js';
export * as LS from './lugares.js';
export * as DO from './domingo.js';
export * as B from './bairro.js';
export * as PX from './proximo.js';
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { SL, tinta as tintaE } from './ela.js';
const W = 1080, H = 1920;

// ---------- bicicleta vista de lado (x = centro, y = chão); pedal = ângulo do pedivela ----------
export const BIKE = { selim: [-40, -250], guidao: [120, -300], pedal: [10, -96], r: 96 };
export function bicicleta(c, x, y, s, t, { cor = '#d8463a', giro = 0, flip = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  const r = BIKE.r, rodas = [[-150, -r], [160, -r]];
  for (const [rx, ry] of rodas) { circle(c, rx, ry, r, null, { stroke: '#2a2228', lw: 12 }); circle(c, rx, ry, r - 10, null, { stroke: '#8a8a92', lw: 3 }); for (let k = 0; k < 8; k++) { const a = giro + k / 8 * TAU; line(c, [[rx, ry], [rx + Math.cos(a) * (r - 12), ry + Math.sin(a) * (r - 12)]], 'rgba(200,200,210,0.7)', 2); } circle(c, rx, ry, 9, '#b8b8c0', { lw: 3 }); }
  const [px, py] = BIKE.pedal;
  line(c, [[-150, -r], [px, py], [BIKE.selim[0] + 4, BIKE.selim[1] + 30], [-150, -r]], cor, 12);
  line(c, [[px, py], [110, -250], [BIKE.selim[0] + 4, BIKE.selim[1] + 30]], cor, 12); line(c, [[110, -250], [160, -r]], cor, 12);
  line(c, [[110, -250], [118, -300]], '#2a2228', 9); line(c, [[100, -304], [146, -300]], '#2a2228', 11);
  rrect(c, BIKE.selim[0] - 38, BIKE.selim[1] - 6, 76, 16, 8, '#2a2228', { stroke: null }); line(c, [[BIKE.selim[0], BIKE.selim[1] + 8], [BIKE.selim[0] + 4, BIKE.selim[1] + 30]], '#2a2228', 8);
  circle(c, px, py, 20, null, { stroke: '#2a2228', lw: 6 });
  for (const sg of [0, Math.PI]) { const a = giro * 0.6 + sg; line(c, [[px, py], [px + Math.cos(a) * 46, py + Math.sin(a) * 46]], '#3a3a40', 8); }
  rrect(c, 150, -330, 40, 30, 8, '#f2efe6', { lw: 3 });   // cestinha
  c.restore();
}
export function pedalPos(x, y, s, giro, lado, flip = 1) { const a = giro * 0.6 + (lado > 0 ? 0 : Math.PI); return [x + (BIKE.pedal[0] + Math.cos(a) * 46) * s * flip, y + (BIKE.pedal[1] + Math.sin(a) * 46) * s]; }

// ---------- objetos pequenos ----------
export function mochila(c, P, cor = '#e8b040') { const [bx, by] = P.toWorld(-58, -190); rrect(c, bx - 40 * P.s, by - 60 * P.s, 80 * P.s, 120 * P.s, 18 * P.s, cor, { lw: 4 }); rrect(c, bx - 28 * P.s, by + 10 * P.s, 56 * P.s, 34 * P.s, 8 * P.s, mix(cor, '#000', 0.15), { lw: 3 }); }
export const biscoitoMao = (metade = 0) => (c, s) => { c.save(); c.translate(0, -24); if (metade) { shape(c, cc => { cc.arc(0, 0, 26, -Math.PI / 2, Math.PI / 2); cc.closePath(); }, '#d8a05a', { lw: 4 }); } else circle(c, 0, 0, 26, '#d8a05a', { lw: 4 }); for (const [x, y] of [[-8, -8], [10, 4], [-4, 12]]) if (!metade || x > -2) circle(c, x, y, 4, '#5a3220', { stroke: null }); c.restore(); };
export function livroAberto(c, x, y, s = 1, cor = '#5a8ac8') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-110, 0); cc.lineTo(-110, -16); cc.quadraticCurveTo(-55, -30, 0, -14); cc.quadraticCurveTo(55, -30, 110, -16); cc.lineTo(110, 0); cc.quadraticCurveTo(55, -12, 0, 4); cc.quadraticCurveTo(-55, -12, -110, 0); cc.closePath(); }, '#fbf6ea', { lw: 4 }); line(c, [[0, -14], [0, 4]], 'rgba(0,0,0,0.25)', 3); for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) line(c, [[sd * 20, -16 + k * 5 - 0], [sd * 90, -20 + k * 5]], 'rgba(90,90,110,0.35)', 2); rrect(c, -114, 0, 228, 8, 3, cor, { lw: 3 }); c.restore(); }
export function lapisMesa(c, x, y, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); rrect(c, -40, -5, 80, 10, 3, '#f4c430', { lw: 3 }); poly(c, [[40, -5], [54, 0], [40, 5]], '#f2d8b0', { lw: 2 }); c.restore(); }
export function caixaMudanca(c, x, y, s = 1, aberta = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -100, -150, 200, 150, 6, '#c89a5a', { lw: 5 }); rrect(c, -100, -150, 200, 26, 4, '#b8884a', { lw: 4 }); line(c, [[0, -150], [0, -124]], '#e8d8b0', 18); if (aberta) for (const sd of [-1, 1]) poly(c, [[sd * 100, -150], [sd * 120, -200 * aberta], [sd * 10, -170 * aberta], [0, -150]], '#d4a868', { lw: 4 }); c.restore(); }
export function panela(c, x, y, s = 1, t = 0, fumaca = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -90, -80, 180, 80, 16, '#3a3a44', { lw: 5 }); rrect(c, -100, -92, 200, 18, 8, '#4a4a54', { lw: 4 }); line(c, [[90, -60], [170, -66]], '#2a2a30', 12); c.restore(); if (fumaca > 0) for (let i = 0; i < 6; i++) { const u = (t * 0.7 + i / 6) % 1; circle(c, x + Math.sin(u * 6 + i) * 30 * s, y - 100 * s - u * 380 * s, (30 + u * 60) * s, '#8a8a90', { stroke: null, alpha: fumaca * (1 - u) * 0.75 }); } }
export function vaporLeve(c, x, y, t, k = 1) { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = k * Math.sin(u * Math.PI) * 0.6; shape(c, cc => { cc.moveTo(x + (i - 1) * 24, y - u * 120); cc.quadraticCurveTo(x + (i - 1) * 24 + 20, y - 40 - u * 120, x + (i - 1) * 24, y - 80 - u * 120); }, null, { stroke: '#ffffff', lw: 6 }); c.restore(); } }
export function coracaoLuz(c, x, y, s, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(0, 30); cc.bezierCurveTo(-60, -10, -40, -60, 0, -30); cc.bezierCurveTo(40, -60, 60, -10, 0, 30); cc.closePath(); }, '#ff8a7a', { stroke: null }); c.restore(); }
export function particulasLuz(c, x, y, w, h, t, a = 1, n = 30, seed = 3) { const r = rng(seed); for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + ((r() * h - t * (12 + r() * 20)) % h + h) % h, k = 0.4 + 0.6 * Math.sin(t * 1.5 + i); circle(c, px + Math.sin(t * 0.6 + i) * 20, py, 2 + r() * 4, '#fff0c0', { stroke: null, alpha: a * k * 0.7 }); } }

// ---------- chuva na janela da sala (mesma camada da parede da salaEla) ----------
export function chuvaJanela(st, t, k = 1) {
  if (k <= 0.01) return; const { janX: jx, janY: jy, janW: jw, janH: jh } = SL;
  st.camada(0.94, c => { c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip(); c.globalAlpha = k;
    vgrad(c, jx, jy, jw, jh, [[0, '#1c2438'], [1, '#2e3a52']]);
    for (let i = 0; i < 6; i++) rrect(c, jx + 20 + i * 95, jy + jh - 200 - (i % 3) * 60, 70, 260, 2, '#141a28', { stroke: null });
    for (let i = 0; i < 6; i++) circle(c, jx + 60 + i * 90, jy + jh - 150 - (i % 2) * 90, 8, '#ffd890', { stroke: null, alpha: 0.6 });
    const r = rng(9); for (let i = 0; i < 90; i++) { const x = jx + r() * jw, sp = 900 + r() * 500, y = jy + ((r() * jh + t * sp) % (jh + 80)) - 40; line(c, [[x, y], [x - 6, y + 40]], 'rgba(190,210,240,0.45)', 2); }
    for (let i = 0; i < 40; i++) { const x = jx + r() * jw, y0 = r() * jh, y = jy + ((y0 + t * (20 + r() * 40)) % jh); ellipse(c, x, y, 5, 7, 'rgba(220,235,255,0.5)', { stroke: 'rgba(120,140,170,0.5)', lw: 1.5 }); }
    c.restore();
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#e6dccc', 14); line(c, [[jx, jy + jh * 0.4], [jx + jw, jy + jh * 0.4]], '#e6dccc', 12);
  });
}

// ---------- varanda da casa no fim de tarde ----------
export const VR = { chao: 1700, banco: 1520, x0: 200, x1: 900 };
export function varanda(st, t, { desf = 1, extra = null, frente = null, sol = 1 } = {}) {
  st.camada(0.12, c => { vgrad(c, -1600, -1200, 4300, 2900, [[0, '#6a4a7a'], [0.35, '#d87a6a'], [0.62, '#f8b070'], [0.82, '#ffd890'], [1, '#ffeec8']]);
    glow(c, 760, 1150, 700, '#ffd090', 0.8); circle(c, 760, 1150, 110, '#fff2cc', { stroke: null });
    for (let i = 0; i < 4; i++) cloud(c, -700 + i * 700 + t * 5, 380 + (i % 2) * 150, 1.6, mix('#f4a888', '#c87898', i % 2), { seed: i + 3, alpha: 0.65 }); });
  camadaDesf(st, 0.35, 3 * desf, c => { shape(c, cc => { cc.moveTo(-1600, 1300); for (let x = -1600; x <= 2800; x += 100) cc.lineTo(x, 1180 - Math.sin(x * 0.004) * 60 - Math.sin(x * 0.013) * 20); cc.lineTo(2800, 1400); cc.lineTo(-1600, 1400); cc.closePath(); }, '#c87a78', { stroke: null });
    shape(c, cc => { cc.moveTo(-1600, 1400); for (let x = -1600; x <= 2800; x += 100) cc.lineTo(x, 1270 - Math.sin(x * 0.006 + 2) * 40); cc.lineTo(2800, 1500); cc.lineTo(-1600, 1500); cc.closePath(); }, '#b8805a', { stroke: null });
    vgrad(c, -1600, 1300, 4400, 500, [[0, '#d8a050'], [1, '#c08a48']]); });
  st.mundo(c => {
    // piso de tábuas
    vgrad(c, -1400, VR.chao - 30, 4000, 700, [[0, '#a8704a'], [1, '#7a4a30']]); for (let y = VR.chao; y < VR.chao + 700; y += 46) line(c, [[-1400, y], [2600, y]], 'rgba(60,30,10,0.25)', 3);
    // guarda-corpo de madeira
    rrect(c, -1400, 1280, 4000, 26, 6, '#8a5a3a', { lw: 5 }); rrect(c, -1400, 1580, 4000, 20, 4, '#7a4a30', { lw: 4 });
    for (let x = -1380; x < 2600; x += 70) rrect(c, x, 1306, 22, 274, 4, '#9a6a44', { lw: 3 });
    // pilares e beiral com trepadeira e luzinhas
    for (const x of [-260, 1340]) rrect(c, x - 30, 0, 60, VR.chao, 6, '#8a5a3a', { lw: 5 });
    rrect(c, -1400, 0, 4000, 120, 0, '#6a4028', { lw: 5 });
    shape(c, cc => { cc.moveTo(-300, 140); cc.quadraticCurveTo(540, 260, 1380, 140); }, null, { stroke: '#4a3020', lw: 3 }); for (let i = 0; i < 16; i++) { const u = i / 15, x = lerp(-300, 1380, u), y = 140 + Math.sin(u * Math.PI) * 120 + 12; circle(c, x, y, 9, '#ffe2a0', { stroke: null, alpha: 0.75 + 0.25 * Math.sin(t * 1.4 + i) }); }
    for (let i = 0; i < 9; i++) { const sw = Math.sin(t * 0.8 + i) * 6; circle(c, -260 + sw + (i % 2) * 30, 160 + i * 80, 34, ['#5a9a5a', '#6aaa62', '#4a8a52'][i % 3], { lw: 3 }); }
    // vaso de flores
    rrect(c, 1080, VR.chao - 130, 120, 130, 14, '#c86a4a', { lw: 4 }); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35; line(c, [[1140, VR.chao - 130], [1140 + Math.cos(a) * 120, VR.chao - 130 + Math.sin(a) * 120]], '#4a8a4a', 6); circle(c, 1140 + Math.cos(a) * 124, VR.chao - 130 + Math.sin(a) * 124, 16, ['#f4c430', '#f08a8a', '#ffffff'][i % 3], { lw: 3 }); }
    // banco de varanda (encosto atrás dos personagens)
    rrect(c, VR.x0, VR.banco - 260, VR.x1 - VR.x0, 240, 20, '#7a4a30', { lw: 5 }); for (let k = 0; k < 4; k++) line(c, [[VR.x0 + 20, VR.banco - 230 + k * 56], [VR.x1 - 20, VR.banco - 230 + k * 56]], 'rgba(40,20,10,0.35)', 4);
    rrect(c, VR.x0 + 40, VR.banco - 200, 260, 170, 40, '#e8c890', { lw: 4 }); rrect(c, VR.x1 - 300, VR.banco - 200, 260, 170, 40, '#d88a6a', { lw: 4 });
    rrect(c, VR.x0 - 20, VR.banco, VR.x1 - VR.x0 + 40, 40, 10, '#8a5a3a', { lw: 5 });
    extra?.(c);
    // braços do banco e pés (na frente)
    for (const x of [VR.x0 - 40, VR.x1 - 10]) { rrect(c, x, VR.banco - 120, 50, 140, 12, '#8a5a3a', { lw: 5 }); rrect(c, x + 10, VR.banco + 40, 30, VR.chao - VR.banco - 40, 4, '#6a4028', { lw: 4 }); }
  });
  tintaE(st, '#ffc890', 0.18 * sol);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 760, 1150, 1100, '#ffb060', 0.4 * sol); particulasLuz(c, -200, 300, 1600, 1300, t, 0.8); c.restore(); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- o banco no alto da colina, diante do pôr do sol enorme ----------
export const CL = { banco: 1500, chao: 1620, x: 540, sol: [540, 1000] };
export function colinaSol(st, t, { desf = 1, extra = null, sol = 1, desce = 0 } = {}) {
  const [sx, sy0] = CL.sol, sy = sy0 + desce * 120;
  st.camada(0.08, c => { vgrad(c, -5000, -4000, 11000, 7000, [[0, '#3a2a5a'], [0.3, '#8a4a7a'], [0.5, '#e07a6a'], [0.62, '#f8a868'], [0.72, '#ffd088'], [0.8, '#ffe8b8'], [1, '#ffe8b8']]);
    glow(c, sx, sy, 1400, '#ff9a50', 0.55); circle(c, sx, sy, 230, '#ffc870', { stroke: null }); circle(c, sx, sy, 190, '#ffe2a0', { stroke: null }); glow(c, sx, sy, 330, '#fff0c8', 0.55);
    for (let i = 0; i < 7; i++) cloud(c, -2600 + i * 900 + t * 4, 300 + (i % 3) * 170, 2.4, mix('#f4a888', '#b86a8a', (i % 3) / 2), { seed: i + 11, alpha: 0.6 });
    for (let i = 0; i < 6; i++) { const bx = -200 + i * 70 + t * 30, by = 640 + Math.sin(i * 2) * 40; shape(c, cc => { cc.moveTo(bx - 14, by); cc.quadraticCurveTo(bx - 6, by - 8 - Math.sin(t * 6 + i) * 5, bx, by); cc.quadraticCurveTo(bx + 6, by - 8 - Math.sin(t * 6 + i) * 5, bx + 14, by); }, null, { stroke: '#5a3a4a', lw: 3 }); } });
  camadaDesf(st, 0.2, 2 * desf, c => { for (const [y, cor, amp, f] of [[1290, '#c87890', 70, 0.0021], [1340, '#b8708a', 50, 0.0034], [1390, '#a86a7a', 40, 0.005]]) shape(c, cc => { cc.moveTo(-6000, y + 300); for (let x = -6000; x <= 7000; x += 120) cc.lineTo(x, y - Math.sin(x * f + y) * amp - Math.sin(x * f * 3) * amp * 0.3); cc.lineTo(7000, y + 3000); cc.lineTo(-6000, y + 3000); cc.closePath(); }, cor, { stroke: null }); });
  camadaDesf(st, 0.5, 1.4 * desf, c => { shape(c, cc => { cc.moveTo(-5000, 1700); for (let x = -5000; x <= 6000; x += 100) cc.lineTo(x, 1460 - Math.sin(x * 0.0016 + 1) * 90); cc.lineTo(6000, 4000); cc.lineTo(-5000, 4000); cc.closePath(); }, '#9a6a5a', { stroke: null }); glow(c, sx, 1400, 1200, '#ffb070', 0.25); });
  st.mundo(c => {
    // o topo da colina de grama dourada
    shape(c, cc => { cc.moveTo(-6000, 2600); cc.lineTo(-6000, 2100); cc.quadraticCurveTo(-1800, 1660, CL.x - 300, CL.chao); cc.quadraticCurveTo(CL.x, CL.chao - 20, CL.x + 400, CL.chao); cc.quadraticCurveTo(2800, 1700, 7000, 2200); cc.lineTo(7000, 6000); cc.lineTo(-6000, 6000); cc.closePath(); }, '#c8904a', { stroke: null });
    vgrad(c, -6000, CL.chao + 40, 13000, 3000, [[0, 'rgba(120,70,40,0)'], [1, 'rgba(90,50,30,0.6)']]);
    const r = rng(5); for (let i = 0; i < 160; i++) { const x = CL.x - 1400 + r() * 2800, y = CL.chao - 10 + Math.abs(x - CL.x) * 0.05 + r() * 120, h = 20 + r() * 40, sw = Math.sin(t * 1.6 + x * 0.01) * h * 0.3; line(c, [[x, y], [x + sw, y - h]], i % 3 ? '#e0a858' : '#b87a3a', 4); }
    // árvore solitária ao lado
    const tx = CL.x + 560; line(c, [[tx, CL.chao + 10], [tx - 20, CL.chao - 520]], '#5a3a2a', 40); line(c, [[tx - 14, CL.chao - 380], [tx + 120, CL.chao - 560]], '#5a3a2a', 18); line(c, [[tx - 16, CL.chao - 440], [tx - 160, CL.chao - 600]], '#5a3a2a', 16);
    const rr = rng(8); for (let i = 0; i < 18; i++) { const a = rr() * TAU, d = rr() * 0.9, sw = Math.sin(t * 0.7 + i) * 8; circle(c, tx - 20 + Math.cos(a) * 190 * d + sw, CL.chao - 640 + Math.sin(a) * 110 * d, 90 + rr() * 40, ['#c87a4a', '#d8905a', '#b86a3a'][i % 3], { lw: 4 }); }
    for (let i = 0; i < 5; i++) { const u = ((t * 0.12 + i * 0.2) % 1); ellipse(c, tx - 200 + u * 500 + Math.sin(t + i) * 40, CL.chao - 600 + u * 640, 9, 5, '#d8905a', { stroke: null, alpha: 1 - u }, t * 3 + i); }
    // banco de madeira (encosto atrás)
    rrect(c, CL.x - 260, CL.banco - 200, 520, 30, 8, '#6a4430', { lw: 5 }); rrect(c, CL.x - 260, CL.banco - 140, 520, 30, 8, '#6a4430', { lw: 5 }); rrect(c, CL.x - 280, CL.banco, 560, 30, 8, '#7a5038', { lw: 5 });
    extra?.(c);
    for (const s of [-1, 1]) { rrect(c, CL.x + s * 230 - 12, CL.banco + 30, 24, CL.chao - CL.banco - 20, 4, '#4a3020', { lw: 4 }); rrect(c, CL.x + s * 250 - 12, CL.banco - 220, 24, 250, 4, '#4a3020', { lw: 4 }); }
  });
  tintaE(st, '#ffc890', 0.16 * sol);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, sx, sy, 2200, '#ffb060', 0.22 * sol); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.3 + Math.sin(t * 0.25) * 0.02; shape(c, cc => { cc.moveTo(sx, sy); cc.lineTo(sx + Math.cos(a - 0.05) * 4000, sy + Math.sin(a - 0.05) * 4000); cc.lineTo(sx + Math.cos(a + 0.05) * 4000, sy + Math.sin(a + 0.05) * 4000); cc.closePath(); }, 'rgba(255,220,160,0.06)', { stroke: null }); } particulasLuz(c, -400, 600, 1900, 1200, t, 0.7, 40, 7); c.restore(); });
}

// ---------- céu noturno estrelado com grama (os dois deitados sonhando) ----------
export function gramaNoite(st, t, { extra = null } = {}) {
  st.camada(0.3, c => { vgrad(c, -1600, -1200, 4300, 3400, [[0, '#0a0c22'], [0.6, '#1c2048'], [1, '#3a3060']]);
    const r = rng(12); for (let i = 0; i < 220; i++) { const x = -1600 + r() * 4300, y = -1200 + r() * 3000, k = 0.5 + 0.5 * Math.sin(t * (1 + r() * 2) + i); circle(c, x, y, 1.5 + r() * 3, '#ffffff', { stroke: null, alpha: 0.4 + 0.6 * k }); }
    for (let i = 0; i < 5; i++) sparkle(c, -200 + i * 380, -300 + (i % 2) * 500, 26, '#fff8e0', 0.8 + 0.2 * Math.sin(t * 2 + i));
    const u = (t * 0.25) % 1; if (u < 0.3) line(c, [[1400 - u * 2500, -400 + u * 900], [1400 - u * 2500 + 160, -400 + u * 900 - 60]], `rgba(255,255,255,${1 - u / 0.3})`, 4); });
  st.mundo(c => { vgrad(c, -1600, -1200, 4300, 3400, [[0, 'rgba(30,50,40,0)'], [1, 'rgba(30,50,40,0)']]); extra?.(c); });
}

// ---------- álbum de fotografias aberto (fotos = funções que desenham dentro de cada foto) ----------
export function fotoMold(c, x, y, w, h, rot, fn, { sepia = 0.25, borda = 16 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); rrect(c, -w / 2 - borda, -h / 2 - borda, w + borda * 2, h + borda * 2.8, 4, '#fbf6ea', { lw: 4 });
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); fn?.(c, w, h);
  if (sepia > 0) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = sepia; c.fillStyle = '#d8a870'; c.fillRect(-w / 2, -h / 2, w, h); }
  c.restore(); c.restore();
}
export function album(c, x, y, s, t, fotos = [], { vira = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -420, -260, 840, 520, 18, '#7a3a34', { lw: 6 });
  for (const sd of [-1, 1]) rrect(c, sd < 0 ? -404 : 4, -244, 400, 488, 6, '#f4ead6', { lw: 4 });
  line(c, [[0, -250], [0, 250]], 'rgba(0,0,0,0.25)', 6);
  const pos = [[-210, -10, -0.06], [200, -10, 0.05]];
  fotos.slice(0, 2).forEach((f, i) => fotoMold(c, pos[i][0], pos[i][1], 280, 300, pos[i][2], f));
  if (vira > 0 && vira < 1) { c.save(); c.scale(Math.cos(vira * Math.PI), 1); rrect(c, 4, -244, 400, 488, 6, '#efe4cc', { lw: 4 }); c.restore(); }
  c.restore();
}
// fundinhos para as fotos
export const fundoFoto = (cores) => (c, w, h) => { vgrad(c, -w / 2, -h / 2, w, h, cores.map((k, i) => [i / (cores.length - 1), k])); };
