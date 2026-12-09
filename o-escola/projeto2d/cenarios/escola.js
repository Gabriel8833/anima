// ESCOLA — lembrança dourada: sala de aula com janelões, corredor, pátio, rua no pôr do sol e telhado.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
export { camadaDesf };

export const W = 1080, H = 1920, CHAO = 1700;
export const SA = { jan: [-640, 330, 1180, 720], quadro: [700, 740, 900, 440], relogio: [1150, 560], carteira: CHAO - 250, assento: CHAO - 150 };

export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// partículas de poeira dourada flutuando na luz
export function poeiraLuz(c, x, y, w, h, t, a = 1, n = 40, seed = 5) { const r = rng(seed); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const px = x + ((r() * w + t * (10 + r() * 14)) % w), py = y + ((r() * h - t * (6 + r() * 10)) % h + h) % h, k = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.8 + i)); circle(c, px, py, 2 + r() * 3.5, '#fff0c0', { stroke: null, alpha: a * k * 0.8 }); } c.restore(); }
// feixe de luz diagonal
export function feixe(c, x0, x1, y0, dx, y1, a = 0.25, cor = 'rgba(255,214,150,1)') { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1 + dx, y1); c.lineTo(x0 + dx, y1); c.closePath(); c.fill(); c.restore(); }

// ---------- céu de fim de tarde ----------
function nuvemTarde(c, x, y, s, seed, quente = 1) {
  const r = rng(seed), b = [];
  for (let i = 0; i < 7; i++) { const u = i / 6; b.push([x + (u - 0.5) * s * 2.6 + (r() - 0.5) * s * 0.3, y - Math.sin(u * Math.PI) * s * 0.5 + (r() - 0.5) * s * 0.2, s * (0.4 + Math.sin(u * Math.PI) * 0.4 + r() * 0.12)]); }
  const draw = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); for (const [bx, by, br] of b) { c.moveTo(bx + dx + br * k, by + dy); c.arc(bx + dx, by + dy, br * k, 0, TAU); } c.fill(); };
  draw(0, s * 0.12, 1, mix('#c88a9a', '#b07a98', 1 - quente));
  draw(-s * 0.04, -s * 0.01, 0.94, mix('#f4b08a', '#ffc89a', quente));
  draw(-s * 0.1, -s * 0.09, 0.7, '#ffe2b8');
}
// céu (x,y,w,h), sol em (sx, sy); t move as nuvens; fim = 0..1 escurece para o crepúsculo
export function ceuTarde(c, x, y, w, h, t, { sx = null, sy = null, fim = 0, nuvens = 1, seed = 4, vel = 14 } = {}) {
  vgrad(c, x, y, w, h, [[0, mix('#e8906a', '#5a5aa0', fim)], [0.45, mix('#f6b878', '#e07a6a', fim)], [0.8, mix('#ffd89a', '#f4a060', fim)], [1, mix('#ffe8b8', '#ffc078', fim)]]);
  if (sx != null) { glow(c, sx, sy, 900, '#ffd890', 0.55); glow(c, sx, sy, 300, '#fff4d0', 0.9); circle(c, sx, sy, 70, '#fff6dc', { stroke: null }); }
  if (nuvens) { const r = rng(seed); for (let i = 0; i < 9; i++) { const nx = x + ((r() * (w + 800) + t * vel * (0.6 + r() * 0.8)) % (w + 800)) - 400, ny = y + 80 + r() * h * 0.55, s = 70 + r() * 110; nuvemTarde(c, nx, ny, s, i + seed, 1 - fim * 0.6); } }
}
// galhos e folhas balançando (silhueta suave na frente da janela)
export function galhos(c, x, y, s, t, seed = 1, cor = ['#6a8a4a', '#7a9a52', '#5a7a44', '#8aa858']) {
  const r = rng(seed); c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t * 1.1 + seed) * 12, sw2 = Math.sin(t * 1.9 + seed * 2) * 6;
  line(c, [[-300, -40], [-120, -10 + sw * 0.3], [60, 30 + sw * 0.6]], '#5a4030', 18);
  for (let i = 0; i < 26; i++) { const u = r(), bx = lerp(-260, 120, u) + sw * u + sw2, by = lerp(-60, 40, u) + (r() - 0.5) * 120 + sw * u * 0.5; c.save(); c.translate(bx, by); c.rotate(r() * TAU + Math.sin(t * 2.4 + i) * 0.25); ellipse(c, 0, 0, 26 + r() * 10, 12, cor[i % cor.length], { lw: 3 }); c.restore(); }
  c.restore();
}

// ---------- relógio analógico (sem números) ----------
export function relogio(c, x, y, r, h, m, { aro = '#5a4a3a' } = {}) {
  circle(c, x, y, r, aro, { lw: 5 }); circle(c, x, y, r * 0.84, '#fbf5e8', { lw: 3 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; line(c, [[x + Math.sin(a) * r * 0.68, y - Math.cos(a) * r * 0.68], [x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78]], '#3a3030', k % 3 ? 3 : 6); }
  const ah = ((h % 12) + m / 60) / 12 * TAU, am = m / 60 * TAU;
  line(c, [[x, y], [x + Math.sin(ah) * r * 0.45, y - Math.cos(ah) * r * 0.45]], '#2a2020', r * 0.09);
  line(c, [[x, y], [x + Math.sin(am) * r * 0.66, y - Math.cos(am) * r * 0.66]], '#2a2020', r * 0.06);
  circle(c, x, y, r * 0.07, '#c83a2a', { stroke: null });
}

// ---------- carteira escolar ----------
export function carteira(c, x, y = CHAO, s = 1, { cadeira = true, frente = false, cadernos = true, mesa = true } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (cadeira && !frente) { rrect(c, -150, -360, 120, 150, 14, '#c88a54', { lw: 4 }); line(c, [[-140, -210], [-140, 0]], '#5a5a62', 8); line(c, [[-40, -150], [-40, 0]], '#5a5a62', 8); rrect(c, -170, -160, 160, 22, 8, '#c88a54', { lw: 4 }); line(c, [[-140, -360], [-140, -150]], '#5a5a62', 8); }
  if (!mesa) { c.restore(); return; }
  rrect(c, 10, -260, 260, 26, 6, '#d89a5e', { lw: 4 }); rrect(c, 24, -234, 232, 70, 4, '#6a6a72', { lw: 3 });
  line(c, [[40, -164], [40, 0]], '#5a5a62', 9); line(c, [[240, -164], [240, 0]], '#5a5a62', 9); line(c, [[40, -40], [240, -40]], '#5a5a62', 6);
  if (cadernos) { rrect(c, 60, -280, 110, 20, 3, '#e8e2d2', { lw: 3 }); rrect(c, 180, -276, 50, 14, 3, '#3a6ab0', { lw: 3 }); }
  c.restore();
}

// ---------- quadro com rabiscos de giz (sem letras): giz 0..1 é quanto o professor já escreveu ----------
function quadro(c, t, giz = 1) {
  const [x, y, w, h] = SA.quadro;
  rrect(c, x - 18, y - 18, w + 36, h + 36, 8, '#8a6a4a', { lw: 5 }); rrect(c, x, y, w, h, 4, '#2f5446', { lw: 4 });
  c.save(); c.globalAlpha = 0.12; for (let i = 0; i < 6; i++) ellipse(c, x + 100 + i * 140, y + 120 + (i % 2) * 180, 110, 40, '#e8f0e8', { stroke: null }); c.restore();
  // linhas de "escrita" onduladas, revelando com giz
  const L = [[60, 70, 560], [60, 130, 420], [60, 190, 620], [60, 290, 300], [60, 350, 380]], tot = L.length;
  c.save(); c.strokeStyle = 'rgba(245,245,235,0.85)'; c.lineWidth = 5; c.lineCap = 'round';
  L.forEach(([lx, ly, lw], i) => { const k = clamp(giz * tot - i); if (k <= 0) return; c.beginPath(); for (let s = 0; s <= lw * k; s += 8) { const yy = y + ly + Math.sin(s * 0.11 + i) * 9 + Math.sin(s * 0.31) * 4; if (s === 0) c.moveTo(x + lx + s, yy); else c.lineTo(x + lx + s, yy); if (s % 64 > 48) { c.stroke(); c.beginPath(); } } c.stroke(); });
  // diagrama: círculo e triângulo
  const kd = clamp(giz * 1.6 - 0.6); if (kd > 0) { c.beginPath(); c.arc(x + 720, y + 170, 90, 0, TAU * kd); c.stroke(); c.beginPath(); c.moveTo(x + 650, y + 400); c.lineTo(x + 650 + 160 * kd, y + 400); c.lineTo(x + 650 + 160 * kd, y + 400 - 110 * kd); c.closePath(); c.stroke(); }
  c.restore();
  rrect(c, x, y + h + 18, w, 14, 3, '#7a5a3a', { lw: 3 }); rrect(c, x + 120, y + h + 8, 40, 12, 4, '#f4f2ea', { stroke: null }); rrect(c, x + 600, y + h + 10, 70, 18, 4, '#5a5a6a', { lw: 2 });
}

// ---------- sala de aula: janelões à esquerda, quadro à direita ----------
// vazia: 0..1 (sala arrumada ao entardecer), giz: quadro, hora: [h,m] do relógio, fim: crepúsculo
export function salaAula(st, t, { extra = null, frente = null, desf = 1, giz = 0.4, hora = [16, 20], fim = 0, carteirasFundo = true } = {}) {
  st.camada(0.15, c => ceuTarde(c, -1600, -900, 4400, 2700, t, { sx: -40, sy: 820, fim, seed: 4 }));
  camadaDesf(st, 0.7, 2 * desf, c => {
    // prédios e árvores lá fora
    for (let i = 0; i < 6; i++) { const hx = -1200 + i * 330, hh = 300 + (i * 71) % 200; rrect(c, hx, 1150 - hh, 260, hh + 400, 4, mix(['#e0a888', '#d09890', '#e8b890', '#c8a0a0'][i % 4], '#b08aa0', 0.25 + fim * 0.4), { lw: 3 }); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) rrect(c, hx + 30 + q * 76, 1180 - hh + r * 80, 40, 46, 2, 'rgba(255,236,190,0.6)', { stroke: null }); }
  });
  camadaDesf(st, 0.85, 1.2 * desf, c => { galhos(c, -380, 470, 1.4, t, 2); galhos(c, 60, 400, 1.1, t, 5); });
  st.mundo(c => {
    const [jx, jy, jw, jh] = SA.jan;
    // parede com recorte das janelas
    c.save(); c.beginPath(); c.rect(-2000, -800, 5200, CHAO + 800); c.rect(jx + jw, jy, -jw, jh); c.clip('evenodd');
    vgrad(c, -2000, -800, 5200, CHAO + 800, [[0, '#d8b48a'], [0.6, '#ecd2aa'], [1, '#e2c49a']]); c.restore();
    rrect(c, -2000, CHAO - 120, 5200, 120, 0, '#b88a5e', { lw: 4 });
    // caixilhos
    rrect(c, jx - 20, jy - 20, jw + 40, 20, 3, '#f4ece0', { lw: 4 }); rrect(c, jx - 20, jy + jh, jw + 40, 30, 3, '#f4ece0', { lw: 4 });
    for (let k = 0; k <= 3; k++) rrect(c, jx - 10 + k * jw / 3, jy, 20, jh, 3, '#f4ece0', { lw: 4 });
    line(c, [[jx, jy + jh * 0.42], [jx + jw, jy + jh * 0.42]], '#f4ece0', 12);
    // cortinas presas balançando
    for (const cx of [jx - 70, jx + jw + 30]) { const sw = Math.sin(t * 1.3 + cx) * 10; shape(c, cc => { cc.moveTo(cx, jy - 30); cc.lineTo(cx + 60, jy - 30); cc.quadraticCurveTo(cx + 70 + sw, jy + jh * 0.6, cx + 50 + sw * 1.5, jy + jh + 60); cc.lineTo(cx + 6 + sw, jy + jh + 60); cc.quadraticCurveTo(cx - 6, jy + jh * 0.5, cx, jy - 30); cc.closePath(); }, '#f2e4c8', { lw: 4 }); }
    quadro(c, t, giz); relogio(c, ...SA.relogio, 62, hora[0], hora[1]);
    // cartazes sem letras
    rrect(c, 1660, 520, 160, 210, 6, '#f6d27a', { lw: 4 }); circle(c, 1740, 600, 40, '#e2775c', { lw: 3 }); rrect(c, 1690, 670, 100, 12, 4, 'rgba(0,0,0,0.2)', { stroke: null });
    // piso de madeira
    vgrad(c, -2000, CHAO, 5200, 600, [[0, '#b07a4e'], [1, '#8a5a3a']]); for (let k = 0; k < 6; k++) line(c, [[-2000, CHAO + 30 + k * 50], [3200, CHAO + 30 + k * 50]], 'rgba(60,30,10,0.18)', 3);
    if (carteirasFundo) for (const x of [-700, 1350, 1800]) carteira(c, x, CHAO - 40, 0.82, { cadernos: false });
    extra?.(c);
  });
  // feixes de sol entrando pelas janelas
  st.mundo(c => { const [jx, jy, jw, jh] = SA.jan; for (let k = 0; k < 3; k++) feixe(c, jx + k * jw / 3 + 20, jx + (k + 1) * jw / 3 - 20, jy, 900, CHAO + 200, 0.2 * (1 - fim * 0.5)); poeiraLuz(c, jx, jy, jw + 900, 1300, t, 0.9, 50, 3); });
  tinta(st, '#ffcf96', 0.18);
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- corredor com armários e luz entrando ----------
export function corredor(st, t, { extra = null, frente = null, desf = 1, fim = 0 } = {}) {
  st.camada(0.2, c => ceuTarde(c, -1800, -900, 6000, 2600, t, { sx: 1200, sy: 600, fim, seed: 7 }));
  st.mundo(c => {
    // parede alta com janelas na parte de cima
    c.save(); c.beginPath(); c.rect(-3000, -800, 9000, CHAO + 800); for (let k = -6; k < 10; k++) c.rect(k * 420 + 310, 330, -260, 380); c.clip('evenodd');
    vgrad(c, -3000, -800, 9000, CHAO + 800, [[0, '#cdb08e'], [0.55, '#e6cfaa'], [1, '#dcc29c']]); c.restore();
    for (let k = -6; k < 10; k++) { const x = k * 420 + 50; rrect(c, x - 10, 320, 280, 20, 3, '#f2eadc', { lw: 3 }); rrect(c, x - 10, 710, 280, 24, 3, '#f2eadc', { lw: 3 }); line(c, [[x + 130, 330], [x + 130, 710]], '#f2eadc', 10); }
    // armários
    for (let k = -20; k < 34; k++) { const x = k * 130; rrect(c, x, 960, 124, CHAO - 980, 6, k % 5 === 2 ? '#7a9ab8' : '#8aaac4', { lw: 4 }); for (const yy of [1010, 1060]) line(c, [[x + 30, yy], [x + 94, yy]], 'rgba(30,40,60,0.35)', 5); rrect(c, x + 100, 1240, 10, 40, 4, '#5a6a7a', { stroke: null }); }
    rrect(c, -3000, 940, 9000, 20, 0, '#6a7a8a', { lw: 3 });
    // piso brilhante
    vgrad(c, -3000, CHAO, 9000, 600, [[0, '#c8a888'], [1, '#a8886a']]); for (let k = -8; k < 14; k++) line(c, [[k * 420, CHAO], [k * 420 - 200, CHAO + 600]], 'rgba(80,50,30,0.14)', 4);
    extra?.(c);
  });
  // a luz das janelas atravessa em diagonal até o chão
  st.mundo(c => { for (let k = -6; k < 10; k++) feixe(c, k * 420 + 60, k * 420 + 300, 340, 420, CHAO + 300, 0.18 * (1 - fim * 0.4)); poeiraLuz(c, -1200, 300, 3600, 1400, t, 0.8, 60, 8); });
  tinta(st, '#ffc890', 0.2);
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- pátio: prédio da escola com relógio, árvore grande e bancos ----------
export const PT = { banco: CHAO - 120, relogio: [540, 520] };
export function patio(st, t, { extra = null, frente = null, desf = 1, hora = [10, 20] } = {}) {
  st.camada(0.15, c => ceuTarde(c, -1600, -900, 4400, 2400, t, { sx: 1300, sy: 300, seed: 11, fim: 0 }));
  camadaDesf(st, 0.55, 2.2 * desf, c => {
    // prédio da escola
    rrect(c, -900, 260, 2900, 1200, 6, '#e8c8a0', { lw: 5 }); rrect(c, -920, 230, 2940, 40, 4, '#b8724a', { lw: 4 });
    for (let r = 0; r < 3; r++) for (let q = 0; q < 12; q++) { if (r === 0 && q >= 5 && q <= 6) continue; rrect(c, -840 + q * 240, 380 + r * 300, 170, 190, 4, '#f6e4c4', { lw: 4 }); vgrad(c, -830 + q * 240, 390 + r * 300, 150, 170, [[0, '#ffd89a'], [1, '#f0b878']]); line(c, [[-755 + q * 240, 390 + r * 300], [-755 + q * 240, 560 + r * 300]], '#f6e4c4', 6); }
    relogio(c, ...PT.relogio, 110, hora[0], hora[1], { aro: '#7a5a3a' });
  });
  st.mundo(c => {
    vgrad(c, -1600, CHAO - 260, 4400, 900, [[0, '#d8b890'], [1, '#c09a72']]);
    for (let k = -8; k < 14; k++) line(c, [[k * 240, CHAO - 260], [k * 240 - 80, CHAO + 600]], 'rgba(120,80,50,0.12)', 3);
    // árvore grande com folhas balançando
    const ax = -260, sw = Math.sin(t * 0.9) * 12; line(c, [[ax, CHAO - 120], [ax + 10, CHAO - 700]], '#6a4a34', 46); line(c, [[ax + 6, CHAO - 560], [ax + 160, CHAO - 760]], '#6a4a34', 22);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; circle(c, ax + Math.cos(a) * 260 + sw * (1 + Math.sin(a)), CHAO - 880 + Math.sin(a) * 170, 130, ['#7aa860', '#8ab868', '#6a9858', '#a0b868'][i % 4], { lw: 4 }); }
    circle(c, ax + sw, CHAO - 900, 180, '#8ab868', { lw: 4 });
    // banco comprido
    const by = PT.banco; rrect(c, -100, by, 1280, 34, 8, '#a8724a', { lw: 5 }); for (const x of [0, 1080]) rrect(c, x, by + 34, 30, 120, 4, '#5a5a62', { lw: 4 });
    extra?.(c);
  });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1200, 600, 900, '#ffd8a0', 0.35); c.restore(); poeiraLuz(c, -400, 300, 1900, 1300, t, 0.6, 30, 12); });
  tinta(st, '#ffd0a0', 0.14);
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- rua de volta para casa: sol se pondo atrás dos prédios ----------
export function ruaVolta(st, t, { extra = null, frente = null, desf = 1, sol = 0.3 } = {}) {
  st.camada(0.1, c => ceuTarde(c, -2000, -900, 5000, 2600, t, { sx: 700, sy: lerp(900, 1050, sol), fim: sol * 0.5, seed: 21, vel: 10 }));
  camadaDesf(st, 0.3, 3 * desf, c => { for (let i = 0; i < 14; i++) { const hx = -1600 + i * 300, hh = 380 + (i * 97) % 340; rrect(c, hx, 1250 - hh, 240, hh + 500, 2, mix('#b07a8a', '#8a6a90', 0.3 + sol * 0.4), { stroke: null }); for (let r = 0; r < hh / 70; r++) for (let q = 0; q < 3; q++) if ((r + q + i) % 3) rrect(c, hx + 30 + q * 70, 1280 - hh + r * 70, 30, 34, 2, 'rgba(255,220,160,0.5)', { stroke: null }); } });
  camadaDesf(st, 0.6, 1.4 * desf, c => {
    for (let i = 0; i < 9; i++) { const hx = -1500 + i * 520, hh = 520 + (i * 61) % 260; rrect(c, hx, 1450 - hh, 440, hh + 300, 4, mix(['#e0a080', '#d0948a', '#e8b088'][i % 3], '#a07888', 0.25 + sol * 0.3), { lw: 4 }); for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) rrect(c, hx + 40 + q * 100, 1500 - hh + r * 100, 50, 60, 3, mix('#fff0c8', '#ffcf80', sol), { lw: 2 }); }
    // fios de poste
    for (let i = 0; i < 6; i++) { const px = -1400 + i * 800; rrect(c, px, 600, 26, 1000, 4, '#5a4a4a', { lw: 3 }); rrect(c, px - 70, 640, 166, 14, 3, '#5a4a4a', { lw: 3 }); }
    for (const yy of [650, 690]) shape(c, cc => { cc.moveTo(-1500, yy); for (let i = 0; i < 6; i++) cc.quadraticCurveTo(-1400 + i * 800 + 400, yy + 70, -1400 + (i + 1) * 800 + 13, yy); }, null, { stroke: 'rgba(40,30,40,0.6)', lw: 4 });
  });
  st.mundo(c => {
    vgrad(c, -2000, CHAO - 80, 6000, 140, [[0, '#d8b8a0'], [1, '#c8a890']]); for (let k = -20; k < 50; k++) line(c, [[k * 120, CHAO - 80], [k * 120, CHAO + 60]], 'rgba(90,60,50,0.2)', 3);
    rrect(c, -2000, CHAO + 60, 6000, 20, 0, '#9a8a8a', { lw: 3 }); vgrad(c, -2000, CHAO + 80, 6000, 600, [[0, '#6a5a6a'], [1, '#4a3a4a']]);
    extra?.(c);
  });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 700, 1150, 1100, '#ffb070', 0.4); c.restore(); });
  tinta(st, '#ffb880', 0.15 + sol * 0.08);
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}
// pedrinha da calçada
export function pedrinha(c, x, y, rot = 0, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, cc => { cc.moveTo(-14, 4); cc.quadraticCurveTo(-16, -10, -2, -12); cc.quadraticCurveTo(14, -12, 15, 0); cc.quadraticCurveTo(12, 10, 0, 10); cc.quadraticCurveTo(-12, 10, -14, 4); cc.closePath(); }, '#a89a8a', { lw: 3 }); c.restore(); }

// ---------- telhado: céu enorme, cidade no horizonte e o sol desaparecendo ----------
export const TH = { borda: CHAO - 40, horiz: 1420 };
export function telhado(st, t, { extra = null, frente = null, desf = 1, por = 0 } = {}) {
  const sy = lerp(1240, 1450, por);
  st.camada(0.08, c => ceuTarde(c, -6000, -5000, 13000, 8000, t, { sx: 1500, sy, fim: por * 0.7, seed: 31, vel: 9 }));
  camadaDesf(st, 0.25, 2.5 * desf, c => { for (let i = 0; i < 40; i++) { const hx = -4000 + i * 230, hh = 120 + (i * 97) % 260; rrect(c, hx, TH.horiz - hh, 200, hh + 3000, 2, mix('#a86a7a', '#5a4a6a', por), { stroke: null }); for (let r = 0; r < hh / 60; r++) if ((r + i) % 2) rrect(c, hx + 40, TH.horiz - hh + 20 + r * 60, 26, 26, 2, 'rgba(255,220,160,0.4)', { stroke: null }); } });
  st.mundo(c => {
    // laje do telhado
    vgrad(c, -5000, TH.borda, 12000, 4000, [[0, '#c8a08a'], [1, '#8a6a6a']]); rrect(c, -5000, TH.borda - 14, 12000, 28, 4, '#d8b8a0', { lw: 4 });
    // grade de proteção atrás dele
    for (let k = -30; k < 40; k++) line(c, [[k * 70, TH.borda - 14], [k * 70, TH.borda - 400]], 'rgba(70,60,70,0.55)', 6);
    for (const yy of [TH.borda - 400, TH.borda - 210]) line(c, [[-2100, yy], [2800, yy]], 'rgba(70,60,70,0.7)', 10);
    // caixa d'água
    rrect(c, -900, TH.borda - 520, 360, 506, 10, '#b8a0a0', { lw: 5 }); rrect(c, -920, TH.borda - 540, 400, 40, 8, '#9a8a8a', { lw: 4 });
    extra?.(c);
  });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1500, sy, 1400, '#ffb070', 0.45 * (1 - por * 0.5)); c.restore(); poeiraLuz(c, -1200, 400, 3400, 1400, t, 0.5, 30, 14); });
  tinta(st, '#ffb880', 0.14);
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- tom de lembrança: vazamentos de luz e bordas suaves ----------
export function memoria(st, t, k = 1) {
  if (k <= 0.01) return; const c = st.c;
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35 * k;
  const g = c.createLinearGradient(0, 0, W, H * 0.4); g.addColorStop(0, 'rgba(255,170,90,0.9)'); g.addColorStop(0.35, 'rgba(255,170,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const x = W * (0.8 + 0.15 * Math.sin(t * 0.3)), g2 = c.createRadialGradient(x, H * 0.15, 0, x, H * 0.15, 700); g2.addColorStop(0, 'rgba(255,210,140,0.8)'); g2.addColorStop(1, 'rgba(255,210,140,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H);
  c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.25 * k; c.fillStyle = '#d8a060'; c.fillRect(0, 0, W, H); c.restore();
}
