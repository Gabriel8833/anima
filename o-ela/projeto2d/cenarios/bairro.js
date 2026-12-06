// TÊNIS NO FIO — rua de bairro brasileiro: casas, muros, calçada, postes, fiação e o par de tênis pendurado.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, cloud } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
export const POSTES = [-1500, 300, 2100, 3900];
export const FIOS = [{ y: 610, sag: 60 }, { y: 660, sag: 80 }, { y: 720, sag: 90 }, { y: 790, sag: 70 }];
export const TENIS_X = 1180, TENIS_FIO = 1;
export function fioY(x, i) { const f = FIOS[i]; let a = POSTES[0], b = POSTES[1]; for (let k = 0; k < POSTES.length - 1; k++) if (x >= POSTES[k] && x <= POSTES[k + 1]) { a = POSTES[k]; b = POSTES[k + 1]; } const u = (x - a) / (b - a); return f.y + f.sag * 4 * u * (1 - u); }
export const pontoTenis = () => [TENIS_X, fioY(TENIS_X, TENIS_FIO)];

// ---------- céu por hora do dia: 0 tarde, 1 noite, 2 dourado, 3 dia claro ----------
const CEUS = [
  [[0, '#3a5a9a'], [0.45, '#e89a7a'], [0.7, '#f8c888'], [1, '#f0a868']],
  [[0, '#05081a'], [0.6, '#141e3e'], [1, '#2a2a4a']],
  [[0, '#6a7ab0'], [0.5, '#f0b070'], [0.75, '#ffd890'], [1, '#f8c070']],
  [[0, '#4a9ae0'], [0.6, '#9ad0f4'], [1, '#e8f4fa']],
];
export function ceu(st, t, hora = 0) {
  st.camada(0.04, c => {
    vgrad(c, -3000, -1600, 8000, 4400, CEUS[hora]);
    if (hora === 1) { const r = rng(3); for (let i = 0; i < 90; i++) circle(c, -1500 + r() * 4500, -600 + r() * 1500, 1.5 + r() * 2, '#ffffff', { stroke: null, alpha: 0.3 + 0.5 * Math.abs(Math.sin(t + i)) }); circle(c, 800, 200, 46, '#f4f0dc', { stroke: null }); glow(c, 800, 200, 200, '#c8d8ff', 0.4); }
    else if (hora === 3) { circle(c, 900, 150, 80, '#fffbe0', { stroke: null }); glow(c, 900, 150, 400, '#fff6c0', 0.5); for (let i = 0; i < 6; i++) cloud(c, -600 + i * 520 + t * 8, 300 + (i % 2) * 140, 1.6, '#ffffff', { seed: i, alpha: 0.9 }); }
    else { const sx = hora === 2 ? 700 : 300, sy = hora === 2 ? 1150 : 1250; circle(c, sx, sy, 110, '#fff0c0', { stroke: null, alpha: 0.95 }); glow(c, sx, sy, 600, '#ffc070', 0.55); for (let i = 0; i < 5; i++) cloud(c, -800 + i * 600 + t * 5, 500 + (i % 2) * 150, 2, hora === 2 ? '#ffd8a8' : '#f4a888', { seed: i + 4, alpha: 0.7 }); }
  });
}

// ---------- casas ----------
const CORES = ['#e8907a', '#8ac8b0', '#f0cc6a', '#8aa8d8', '#e8b0c8', '#c8d88a', '#f0a860', '#b8a0d0'];
function telhado(c, x, y, w) { poly(c, [[x - 30, y], [x + w * 0.18, y - 110], [x + w * 0.82, y - 110], [x + w + 30, y]], '#a8483a', { lw: 5 }); for (let k = 1; k < 5; k++) line(c, [[x - 30 + k * 6, y - k * 22], [x + w + 30 - k * 6, y - k * 22]], 'rgba(60,20,10,0.3)', 3); for (let k = 0; k < w / 34; k++) line(c, [[x + k * 34, y], [x + w * 0.18 + k * 34 * 0.64, y - 110]], 'rgba(60,20,10,0.18)', 3); }
function janela(c, x, y, w, h, luz = 0, cortina = -1) { rrect(c, x - 8, y - 8, w + 16, h + 16, 4, '#f4ece0', { lw: 4 }); rrect(c, x, y, w, h, 2, luz ? mix('#3a4a6a', '#ffd890', luz) : '#3a4a6a', { lw: 3 }); if (luz) glow(c, x + w / 2, y + h / 2, w, '#ffd890', 0.5 * luz); for (let k = 1; k < 5; k++) line(c, [[x + k * w / 5, y], [x + k * w / 5, y + h]], '#2a2a30', 4); line(c, [[x, y + h / 2], [x + w, y + h / 2]], '#2a2a30', 4); if (luz && cortina >= 0) { if (cortina < 0.8) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); circle(c, x + w * 0.5, y + h * 0.6, w * 0.22, '#1a1420', { stroke: null }); rrect(c, x + w * 0.2, y + h * 0.75, w * 0.6, h * 0.4, 20, '#1a1420', { stroke: null }); c.restore(); } for (const sd of [0, 1]) { const cw = w * 0.5 * clamp(0.15 + cortina); rrect(c, sd ? x + w - cw : x, y, cw, h, 2, '#c8a0b8', { lw: 3 }); } }
  rrect(c, x - 12, y + h + 6, w + 24, 12, 3, '#d8d0c0', { lw: 3 }); }
export function casa(c, x, w, h, i, { luzes = 0, t = 0, cortina = -1 } = {}) {
  const y = 1600, cor = CORES[i % CORES.length], r = rng(i + 10);
  rrect(c, x, y - h, w, h, 2, cor, { lw: 5 });
  rrect(c, x, y - h, w, 18, 0, mix(cor, '#000', 0.15), { stroke: null });
  for (let k = 0; k < 6; k++) ellipse(c, x + r() * w, y - r() * h, 30 + r() * 30, 10, 'rgba(90,60,40,0.10)', { stroke: null });   // manchas de umidade
  telhado(c, x, y - h, w);
  if (r() < 0.6) { rrect(c, x + w * 0.65, y - h - 190, 90, 70, 10, '#3a7ad0', { lw: 4 }); ellipse(c, x + w * 0.65 + 45, y - h - 190, 45, 10, '#5a9ae0', { lw: 3 }); }   // caixa d'água
  if (r() < 0.5) { line(c, [[x + w * 0.3, y - h - 110], [x + w * 0.3, y - h - 260]], '#5a5a62', 4); for (let k = 0; k < 4; k++) line(c, [[x + w * 0.3 - 40 + k * 6, y - h - 230 + k * 14], [x + w * 0.3 + 40 - k * 6, y - h - 230 + k * 14]], '#5a5a62', 3); }   // antena
  janela(c, x + w * 0.14, y - h + 70, w * 0.3, h * 0.3, luzes * (r() < 0.7 ? 1 : 0), cortina);
  rrect(c, x + w * 0.58, y - h * 0.55, w * 0.22, h * 0.55, 3, '#7a5236', { lw: 4 });
  // muro com portão de grade
  const mh = 230, cm = mix(cor, '#ffffff', 0.35);
  rrect(c, x - 4, y - mh, w + 8, mh, 2, cm, { lw: 5 }); rrect(c, x - 10, y - mh - 14, w + 20, 16, 3, mix(cm, '#000', 0.1), { lw: 4 });
  const gx = x + w * 0.5, gw = w * 0.36; rrect(c, gx, y - mh + 10, gw, mh - 10, 2, null, { stroke: '#2a2a30', lw: 5 }); for (let k = 1; k < 8; k++) line(c, [[gx + k * gw / 8, y - mh + 10], [gx + k * gw / 8, y]], '#2a2a30', 4);
  for (let k = 0; k < 4; k++) ellipse(c, x + 30 + r() * w * 0.4, y - r() * mh * 0.7, 26, 12, 'rgba(60,60,40,0.10)', { stroke: null });
  if (r() < 0.6) { for (let k = 0; k < 5; k++) circle(c, x + 50 + k * 22, y - mh - 20 - Math.abs(k - 2) * 8, 26, '#4a8a3a', { lw: 3 }); }   // planta no muro
  if (r() < 0.5) { const nx = x + w * 0.1; rrect(c, nx, y - mh + 60, 70, 40, 4, '#e8e4dc', { lw: 3 }); circle(c, nx + 35, y - mh + 80, 10, '#3a3a40', { stroke: null }); }   // relógio de luz
}
function arvoreRua(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [6, -260]], '#6a4a30', 26); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; circle(c, Math.cos(a) * 90 + Math.sin(t + i) * 4, -320 + Math.sin(a) * 70, 80, ['#3a7a3a', '#4a8a42', '#2f6a34'][i % 3], { lw: 4 }); } circle(c, 0, -330, 90, '#4a8a42', { lw: 4 }); c.restore(); }
export function poste(c, x, { luz = 0, t = 0 } = {}) {
  rrect(c, x - 22, 520, 44, CHAO + 30 - 520, 6, '#a8a49a', { lw: 5 }); for (let y = 700; y < CHAO; y += 160) line(c, [[x - 18, y], [x + 18, y]], 'rgba(0,0,0,0.12)', 3);
  rrect(c, x - 110, 580, 220, 20, 4, '#8a8478', { lw: 4 });
  for (const dx of [-90, -30, 30, 90]) circle(c, x + dx, 576, 8, '#e8e4dc', { lw: 3 });
  rrect(c, x + 26, 640, 80, 110, 10, '#7a8088', { lw: 4 });   // transformador
  line(c, [[x, 900], [x + 150, 860]], '#8a8478', 10); shape(c, cc => { cc.moveTo(x + 120, 856); cc.lineTo(x + 200, 850); cc.lineTo(x + 190, 880); cc.lineTo(x + 130, 884); cc.closePath(); }, '#5a5a62', { lw: 4 });
  if (luz) { ellipse(c, x + 160, 882, 30, 8, '#fff6d0', { stroke: null }); glow(c, x + 160, 890, 160, '#ffd890', 0.8 * luz); }
  for (let k = 0; k < 3; k++) { const yy = 1000 + k * 90; line(c, [[x - 24, yy], [x - 40, yy + 30]], '#5a5a62', 3); }
}
export function fios(c, t, xa = -3000, xb = 6000) {
  for (let i = 0; i < FIOS.length; i++) { c.beginPath(); c.lineWidth = 5; c.strokeStyle = '#1e1c22'; for (let x = xa; x <= xb; x += 40) { const y = fioY(x, i) + Math.sin(t * 1.3 + x * 0.002 + i) * 2; x === xa ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  // cabo enrolado / caixa de emenda pendurada
  rrect(c, 2600, fioY(2600, 2) - 20, 40, 60, 6, '#2a2a30', { stroke: null });
}

// ---------- o par de tênis ----------
// tênis de lado (sola em y=0, calcanhar à esquerda), cor do cabedal, desgaste 0..1
export function tenisLado(c, cor = '#ece6d8', listra = '#d84a3a', gasto = 1) {
  shape(c, cc => { cc.moveTo(-86, -6); cc.quadraticCurveTo(-92, -60, -64, -76); cc.lineTo(-20, -70); cc.quadraticCurveTo(20, -60, 46, -40); cc.quadraticCurveTo(90, -30, 92, -10); cc.lineTo(90, 0); cc.lineTo(-86, 0); cc.closePath(); }, cor, { lw: 5 });
  shape(c, cc => { cc.moveTo(-60, -50); cc.quadraticCurveTo(-10, -30, 40, -48); cc.lineTo(46, -36); cc.quadraticCurveTo(-10, -18, -56, -36); cc.closePath(); }, listra, { stroke: null });
  shape(c, cc => { cc.moveTo(52, -36); cc.quadraticCurveTo(88, -28, 92, -8); cc.lineTo(54, -8); cc.closePath(); }, mix(cor, '#000', 0.08), { lw: 3 });   // biqueira
  rrect(c, -92, -14, 186, 20, 8, '#c8bea8', { lw: 5 }); for (let k = 0; k < 12; k++) line(c, [[-80 + k * 15, -4], [-74 + k * 15, 4]], 'rgba(60,40,20,0.35)', 3);
  ellipse(c, -40, -74, 26, 8, '#3a3436', { lw: 3 });   // boca do tênis
  for (let k = 0; k < 4; k++) { const x0 = -18 + k * 14, y0 = -66 + k * 7; line(c, [[x0, y0], [x0 + 12, y0 + 9]], '#f6f2ea', 4); line(c, [[x0 + 12, y0], [x0, y0 + 9]], '#f6f2ea', 4); }
  if (gasto) { c.save(); c.globalAlpha = 0.5 * gasto; ellipse(c, 70, -16, 16, 8, '#7a6a52', { stroke: null }); ellipse(c, -70, -30, 12, 18, '#8a7a62', { stroke: null }); ellipse(c, 10, -10, 22, 5, '#6a5a42', { stroke: null }); c.restore(); ellipse(c, 34, -44, 7, 4, '#2a2224', { stroke: null, alpha: gasto }); line(c, [[60, -30], [76, -24]], 'rgba(40,30,20,0.5)', 3); }
}
// um tênis pendurado: pino (px,py), comprimento do cadarço, ângulo de balanço, lado (1 ou -1)
function tenisPendurado(c, px, py, comp, ang, lado, s, cor, listra) {
  const ex = px + Math.sin(ang) * comp, ey = py + Math.cos(ang) * comp;
  shape(c, cc => { cc.moveTo(px, py); cc.quadraticCurveTo(lerp(px, ex, 0.5) + lado * 6, lerp(py, ey, 0.5), ex, ey); }, null, { stroke: '#f6f2ea', lw: 4 * s });
  c.save(); c.translate(ex, ey); c.rotate(-ang + Math.PI / 2 * 1.0); c.scale(s * lado, s); c.translate(40, 74); c.rotate(0); tenisLado(c, cor, listra); c.restore();
}
export function balanco(t, vento = 0) { return 0.1 * Math.sin(t * 1.7) + vento * 0.35 * Math.sin(t * 3.1) ; }
export function parTenis(c, px, py, t, { s = 1, vento = 0, cor = '#ece6d8', listra = '#d84a3a', ang = null } = {}) {
  const a = ang ?? balanco(t, vento);
  // nó do cadarço por cima do fio
  ellipse(c, px, py - 4 * s, 10 * s, 7 * s, '#f6f2ea', { lw: 3 });
  tenisPendurado(c, px - 8 * s, py, 150 * s, a * 0.85 - 0.3, -1, s, cor, listra);
  tenisPendurado(c, px + 8 * s, py, 115 * s, a + 0.32, 1, s, mix(cor, '#ffffff', 0.15), listra);
}

// ---------- rua completa ----------
export function rua(st, t, { hora = 0, desf = 1, vento = 0, tenis = true, luzes = 0, postesLuz = 0, extra = null, frente = null, xa = -3000, xb = 6000, extraFios = null, semCasas = false, cortina = -1 } = {}) {
  ceu(st, t, hora);
  camadaDesf(st, 0.35, 6 * desf, c => {   // bairro ao fundo, morro com casinhas
    shape(c, cc => { cc.moveTo(-3000, 1400); cc.quadraticCurveTo(-1000, 1000, 600, 1150); cc.quadraticCurveTo(2000, 1280, 5000, 1050); cc.lineTo(5000, 2400); cc.lineTo(-3000, 2400); cc.closePath(); }, hora === 1 ? '#141828' : '#a07a8a', { stroke: null });
    const r = rng(5); for (let i = 0; i < 70; i++) { const x = -2500 + r() * 7000, y = 1150 + r() * 300; rrect(c, x, y, 50 + r() * 40, 40 + r() * 30, 2, hora === 1 ? '#1e2236' : CORES[i % 8], { stroke: null, alpha: 0.8 }); if (hora === 1 && r() < 0.6) rrect(c, x + 14, y + 12, 14, 12, 1, '#ffd890', { stroke: null }); }
  });
  if (!semCasas) camadaDesf(st, 0.82, 2 * desf, c => { let x = -2600, i = 0; while (x < 6000) { const w = 420 + (i * 97) % 160, h = 470 + (i * 53) % 160; casa(c, x, w, h, i, { luzes, t, cortina }); x += w + 60; i++; } });
  st.mundo(c => {
    // calçada, meio-fio e asfalto
    vgrad(c, -4000, 1600, 11000, 140, [[0, '#c8c0b0'], [1, '#b0a898']]);
    for (let x = -4000; x < 7000; x += 120) line(c, [[x, 1600], [x - 30, 1740]], 'rgba(0,0,0,0.1)', 3);
    rrect(c, -4000, 1738, 11000, 26, 0, '#d8d4cc', { lw: 4 });
    vgrad(c, -4000, 1764, 11000, 1200, [[0, '#4a4a52'], [1, '#2a2a30']]);
    for (let x = -4000; x < 7000; x += 360) rrect(c, x, 2020, 180, 14, 4, '#e8d870', { stroke: null, alpha: 0.7 });
    for (let k = 0; k < 6; k++) { const x = -1800 + k * 1250; arvoreRua(c, x, 1680, 1, t); }
    for (const x of POSTES) poste(c, x, { luz: postesLuz, t });
    fios(c, t, xa, xb);
    extraFios?.(c);
    if (tenis) { const [px, py] = pontoTenis(); parTenis(c, px, py, t, { vento }); }
    extra?.(c);
  });
  if (frente) camadaDesf(st, 1.35, 9 * desf, frente);
}

// ---------- luz ----------
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// cone de luz do poste (coordenadas de tela)
export function cone(st, x, y, x2, y2, larg, k = 1, cor = '255,220,150') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(x, y, x, y2); g.addColorStop(0, `rgba(${cor},${0.55 * k})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x - 20, y); c.lineTo(x + 20, y); c.lineTo(x2 + larg, y2); c.lineTo(x2 - larg, y2); c.closePath(); c.fill(); c.restore(); }
export function folhas(c, x0, y0, w, h, t, k = 1, n = 18) { if (k <= 0.01) return; const r = rng(6); for (let i = 0; i < n; i++) { const u = (t * (0.25 + r() * 0.2) + r()) % 1, x = x0 + u * w, y = y0 + r() * h + Math.sin(t * 4 + i) * 30; c.save(); c.globalAlpha = k * Math.sin(u * Math.PI); c.translate(x, y); c.rotate(t * 5 + i); ellipse(c, 0, 0, 14, 7, ['#c8a040', '#8a9a3a', '#b86a2a'][i % 3], { lw: 2 }); c.restore(); } }
