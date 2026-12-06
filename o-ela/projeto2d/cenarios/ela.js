// ELA — sala ao entardecer (janela com banco, sofá, raios de sol), rua arborizada, café, estrada no pôr do sol.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { casa as casaRua } from './bairro.js';
import { cadeiraF } from './vo.js';
export { cadeiraF };

export const W = 1080, H = 1920, CHAO = 1700;
export const SL = { janX: 120, janY: 760, janW: 560, janH: 660, banco: CHAO - 120, sofa0: 860, sofa1: 1960, assento: CHAO - 118, encosto: CHAO - 360, mesa: 520, cafe: CHAO - 150, cafeSeat: CHAO - 128 };

export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// poeira dourada flutuando no ar (coordenadas do mundo)
export function poeira(c, x, y, w, h, t, a = 1, n = 40, seed = 5) { const r = rng(seed); for (let i = 0; i < n; i++) { const px = x + ((r() * w + t * (8 + r() * 10)) % w), py = y + ((r() * h - t * (6 + r() * 8)) % h + h) % h; circle(c, px, py, 1.5 + r() * 2.5, '#fff2c8', { stroke: null, alpha: a * (0.3 + 0.5 * Math.abs(Math.sin(t * 0.9 + i))) }); } }
function folhagem(c, x, y, r, t, cores, seed = 1, k = 1) { const rr = rng(seed); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, sw = Math.sin(t * 0.8 + x * 0.01 + i) * 6 * k; circle(c, x + Math.cos(a) * r * 0.8 + sw, y + Math.sin(a) * r * 0.55, r * (0.5 + rr() * 0.2), cores[i % cores.length], { lw: 4 }); } circle(c, x, y - r * 0.1, r * 0.7, cores[0], { lw: 4 }); }

// ---------- a vista da janela: rua em fim de tarde ----------
function vistaTarde(c, x, y, w, h, t, sol = 1) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, [[0, mix('#5a6aa8', '#8aa8d8', sol)], [0.5, mix('#c88a9a', '#f4c890', sol)], [1, mix('#e8a070', '#ffe0a0', sol)]]);
  glow(c, x + w * 0.8, y + h * 0.55, 260, '#fff0c0', 0.8 * sol);
  for (let i = 0; i < 4; i++) { const hx = x - 40 + i * 170, hh = 260 + (i * 61) % 120; rrect(c, hx, y + h - hh, 150, hh, 2, mix(['#d8a080', '#c89a8a', '#e0b890', '#b89aa0'][i], '#7a6a8a', 0.3), { lw: 3 }); for (let r = 0; r < 3; r++) rrect(c, hx + 24 + (r % 2) * 60, y + h - hh + 30 + r * 70, 36, 40, 2, 'rgba(255,240,200,0.6)', { stroke: null }); }
  for (let i = 0; i < 3; i++) folhagem(c, x + 60 + i * 230, y + h * 0.62, 110, t, ['#6a9a5a', '#7aaa62', '#5a8a52'], i + 3);
  c.restore();
}
// ---------- a sala/quarto aconchegante no fim da tarde ----------
// sol: 1 tarde dourada → 0 anoitecendo; abajur: 0..1
export function salaEla(st, t, { desf = 1, sol = 1, abajur = 0, extra = null, atras = null, frente = null } = {}) {
  const { janX: jx, janY: jy, janW: jw, janH: jh } = SL;
  camadaDesf(st, 0.94, 1.6 * desf, c => {
    vgrad(c, -1400, 0, 4600, CHAO, [[0, '#e8c8a8'], [1, '#f0d4b0']]);
    rrect(c, -1400, CHAO - 140, 4600, 140, 0, '#e0b896', { stroke: null }); line(c, [[-1400, CHAO - 140], [3200, CHAO - 140]], '#c89a78', 6);
    // janela grande com cortina de voal
    rrect(c, jx - 30, jy - 30, jw + 60, jh + 60, 6, '#f6eee2', { lw: 5 });
    vistaTarde(c, jx, jy, jw, jh, t, sol);
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#f6eee2', 14); line(c, [[jx, jy + jh * 0.4], [jx + jw, jy + jh * 0.4]], '#f6eee2', 12);
    for (const [a, b] of [[0.08, 0.3], [0.56, 0.72]]) shape(c, cc => { cc.moveTo(jx + jw * a, jy + jh); cc.lineTo(jx + jw * (a + 0.1), jy + jh); cc.lineTo(jx + jw * (b + 0.1), jy); cc.lineTo(jx + jw * b, jy); cc.closePath(); }, 'rgba(255,255,255,0.14)', { stroke: null });
    for (const s of [-1, 1]) { const cx = s < 0 ? jx - 110 : jx + jw + 20, sw = Math.sin(t * 0.9 + s) * 14 + Math.sin(t * 2.1) * 5; shape(c, cc => { cc.moveTo(cx, jy - 70); cc.lineTo(cx + 90, jy - 70); cc.bezierCurveTo(cx + 90 + sw, jy + jh * 0.4, cx + 96 + sw * 1.4, jy + jh * 0.8, cx + 90 + sw * 1.6, jy + jh + 90); cc.lineTo(cx + sw * 1.4, jy + jh + 90); cc.bezierCurveTo(cx + sw, jy + jh * 0.7, cx + sw * 0.3, jy + jh * 0.3, cx, jy - 70); cc.closePath(); }, 'rgba(255,248,236,0.78)', { lw: 4 }); }
    line(c, [[jx - 150, jy - 74], [jx + jw + 150, jy - 74]], '#8a6a52', 8);
    // quadros, prateleira com livros e plantinhas, varal de luzinhas
    for (const [x, y, w, h, cor] of [[1080, 560, 200, 260, '#c8806a'], [1320, 620, 150, 190, '#7a9ab0'], [1520, 540, 170, 230, '#d8b060']]) { rrect(c, x, y, w, h, 4, '#8a6a52', { lw: 4 }); rrect(c, x + 12, y + 12, w - 24, h - 24, 2, cor, { stroke: null }); circle(c, x + w * 0.62, y + h * 0.35, h * 0.12, '#fff0c8', { stroke: null, alpha: 0.8 }); poly(c, [[x + 12, y + h - 12], [x + w * 0.4, y + h * 0.5], [x + w - 12, y + h - 12]], mix(cor, '#5a3a2a', 0.3), { stroke: null }); }
    rrect(c, 1900, 760, 420, 18, 4, '#9a7458', { lw: 4 }); for (let i = 0; i < 7; i++) rrect(c, 1920 + i * 30, 650, 24, 110, 3, ['#c86a5a', '#6a8aa8', '#d8b060', '#8a6aa8', '#6aa88a', '#c88a5a', '#e8e0d0'][i], { lw: 3 });
    rrect(c, 2160, 690, 80, 70, 12, '#d88a6a', { lw: 3 }); for (let i = 0; i < 5; i++) shape(c, cc => { cc.moveTo(2200, 690); cc.quadraticCurveTo(2180 + i * 14 - 20, 640, 2160 + i * 22 - 30, 700 + (i % 2) * 60); }, null, { stroke: '#5a9a5a', lw: 8 });
    shape(c, cc => { cc.moveTo(900, 380); cc.quadraticCurveTo(1500, 500, 2300, 380); }, null, { stroke: '#8a6a52', lw: 3 }); for (let i = 0; i < 14; i++) { const u = i / 13, xx = lerp(900, 2300, u), yy = 380 + Math.sin(u * Math.PI) * 60 + 10; circle(c, xx, yy, 8, '#ffe0a0', { stroke: null, alpha: 0.7 + 0.3 * Math.sin(t * 1.5 + i) }); }
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4600, 700, [[0, '#b07a52'], [1, '#8a5a3a']]); for (let x = -1400; x < 3400; x += 150) line(c, [[x, CHAO], [x + (x - 540) * 0.45, CHAO + 700]], 'rgba(60,30,10,0.18)', 3);
    ellipse(c, 1400, CHAO + 120, 620, 70, '#e8c8a0', { lw: 4 }); ellipse(c, 1400, CHAO + 120, 520, 52, null, { stroke: 'rgba(160,100,70,0.4)', lw: 5 });
    // banco da janela com almofadas
    rrect(c, 60, SL.banco, 680, CHAO - SL.banco + 10, 8, '#e8dcc8', { lw: 5 }); rrect(c, 60, SL.banco - 24, 680, 44, 18, '#d88a6a', { lw: 5 }); rrect(c, 100, SL.banco + 40, 260, 60, 8, '#dccfb8', { lw: 3 }); rrect(c, 440, SL.banco + 40, 260, 60, 8, '#dccfb8', { lw: 3 });
    rrect(c, 80, SL.banco - 120, 120, 100, 34, '#f4d890', { lw: 4 });
    // planta grande no vaso
    rrect(c, 760, CHAO - 170, 120, 170, 16, '#d8b498', { lw: 5 }); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32, sw = Math.sin(t * 0.8 + i) * 0.04; c.save(); c.translate(820, CHAO - 170); c.rotate(a + Math.PI / 2 + sw); ellipse(c, 0, -170, 44, 130, ['#5a9a5a', '#4a8a52', '#6aaa62'][i % 3], { lw: 4 }); line(c, [[0, -40], [0, -290]], 'rgba(0,0,0,0.15)', 3); c.restore(); }
    // luminária de chão
    line(c, [[2120, CHAO], [2120, CHAO - 700]], '#5a4a3a', 10); ellipse(c, 2120, CHAO, 70, 14, '#5a4a3a', { lw: 4 }); poly(c, [[2040, CHAO - 700], [2200, CHAO - 700], [2170, CHAO - 820], [2070, CHAO - 820]], mix('#e8d8b8', '#fff0c0', abajur), { lw: 4 });
    atras?.(c);
    sofa(c);
    extra?.(c);
  });
  // a luz: tarde dourada entrando pela janela (raios, manchas no chão), abajur à noite
  tinta(st, mix('#9a7ab8', '#ffd8a8', sol), lerp(0.42, 0.2, sol));
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 5; i++) { const x0 = jx + 40 + i * 110, a = sol * (0.10 + 0.05 * Math.sin(t * 0.6 + i * 1.7)); shape(c, cc => { cc.moveTo(x0, jy + 40); cc.lineTo(x0 + 70, jy + 40); cc.lineTo(x0 + 900, CHAO + 300); cc.lineTo(x0 + 620, CHAO + 300); cc.closePath(); }, `rgba(255,214,150,${a})`, { stroke: null }); }
    glow(c, jx + jw * 0.7, jy + jh * 0.5, 520, '#ffcf88', 0.45 * sol); glow(c, 1300, CHAO + 120, 600, '#ffc070', 0.3 * sol);
    glow(c, 2120, CHAO - 760, 420, '#ffc870', 0.7 * abajur); glow(c, 1500, CHAO - 300, 900, '#ff9a50', 0.25 * abajur);
    poeira(c, jx + 100, jy, 1400, 1300, t, 0.6 * sol + 0.2);
    c.restore(); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}
export function sofa(c) {
  const { sofa0: a, sofa1: b, assento: y, encosto: e } = SL;
  rrect(c, a, e, b - a, y - e + 30, 36, '#c8704e', { lw: 5 });   // encosto
  for (let k = 0; k < 3; k++) rrect(c, a + 60 + k * ((b - a - 120) / 3), e + 24, (b - a - 120) / 3 - 10, y - e - 24, 28, '#d47e5a', { lw: 4 });
  rrect(c, a + 20, y - 20, b - a - 40, 64, 22, '#d8865e', { lw: 5 });   // assento
  for (const s of [a - 50, b - 70]) rrect(c, s, y - 110, 120, 200, 36, '#c06a48', { lw: 5 });   // braços
  rrect(c, a, y + 40, b - a, 58, 10, '#a85a3e', { lw: 5 }); for (const s of [a + 30, b - 50]) rrect(c, s, y + 98, 20, CHAO - y - 98 + 4, 4, '#5a3a2a', { lw: 3 });
  rrect(c, b - 320, e + 40, 170, 130, 36, '#f4e2c0', { lw: 4 });
}
export function mantaSofa(c, x0, x1, y) { shape(c, cc => { cc.moveTo(x0, y + 10); cc.quadraticCurveTo((x0 + x1) / 2, y - 30, x1, y); cc.quadraticCurveTo(x1 + 30, y + 40, x1 + 10, y + 70); for (let k = 0; k <= 6; k++) { const xx = lerp(x1 + 10, x0 - 10, k / 6); cc.quadraticCurveTo(xx + (x1 - x0) / 12, y + 96, xx, y + 78 + (k % 2) * 10); } cc.quadraticCurveTo(x0 - 30, y + 40, x0, y + 10); cc.closePath(); }, '#e8d4b0', { lw: 5 }); for (let k = 1; k < 4; k++) shape(c, cc => { cc.moveTo(x0 + 10, y + 10 + k * 18); cc.quadraticCurveTo((x0 + x1) / 2, y - 20 + k * 22, x1 - 10, y + 6 + k * 18); }, null, { stroke: 'rgba(200,110,80,0.55)', lw: 6 }); }

// ---------- rua arborizada e tranquila, fim de tarde ----------
function arvore(c, x, y, s, t, seed = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [8, -300]], '#6a4a34', 30); line(c, [[4, -200], [-60, -300]], '#6a4a34', 14); const sw = Math.sin(t * 0.8 + x * 0.003) * 10, r = rng(seed); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; circle(c, Math.cos(a) * 110 + sw * (1 + Math.sin(a)) * 0.6, -380 + Math.sin(a) * 85, 86 + r() * 20, ['#7aa860', '#8ab868', '#6a9858', '#a0c070'][i % 4], { lw: 4 }); } circle(c, sw * 0.6, -390, 100, '#8ab868', { lw: 4 }); for (let i = 0; i < 6; i++) circle(c, -60 + r() * 140 + sw, -430 + r() * 90, 14 + r() * 10, '#e8e090', { stroke: null, alpha: 0.45 }); c.restore(); }
export function ruaArvores(st, t, { desf = 1, extra = null, frente = null, folhas = 1 } = {}) {
  st.camada(0.05, c => { vgrad(c, -2500, -1400, 6500, 3000, [[0, '#8ab0d8'], [0.55, '#f4c8a0'], [1, '#ffe2a8']]); glow(c, 1500, 700, 600, '#fff0c0', 0.8); for (let i = 0; i < 3; i++) cloud(c, -400 + i * 900 + t * 8, 300 + i * 120, 1.6, '#fff4e4', { seed: i + 2, alpha: 0.75 }); });
  camadaDesf(st, 0.55, 4 * desf, c => { for (let i = 0; i < 12; i++) folhagem(c, -1800 + i * 420, 1240 + (i % 3) * 30, 160, t, ['#8ab070', '#9ac078', '#7aa068'], i + 20, 0.6); });
  camadaDesf(st, 0.8, 1.5 * desf, c => { let x = -2600, i = 0; while (x < 5000) { const w = 420 + (i * 97) % 160, h = 470 + (i * 53) % 160; casaRua(c, x, w, h, i + 3, { luzes: 0, t, cortina: 0.9 }); x += w + 70; i++; } });
  st.mundo(c => {
    vgrad(c, -4000, 1600, 11000, 140, [[0, '#e0d0c0'], [1, '#d0bca8']]); for (let x = -4000; x < 7000; x += 120) line(c, [[x, 1600], [x - 30, 1740]], 'rgba(90,60,40,0.12)', 3);
    rrect(c, -4000, 1738, 11000, 26, 0, '#efe4d4', { lw: 4 }); vgrad(c, -4000, 1764, 11000, 1200, [[0, '#8a7a78'], [1, '#6a5a5a']]);
    for (let k = 0; k < 9; k++) arvore(c, -2200 + k * 900, 1690, 1.1, t, k + 1);
    // sombra das folhas na calçada
    c.save(); c.globalAlpha = 0.12; for (let k = 0; k < 40; k++) { const r = rng(k + 9)(); ellipse(c, -2400 + k * 210 + Math.sin(t * 0.8 + k) * 8, 1650 + (k % 3) * 25, 60 + r * 40, 14, '#3a2a20', { stroke: null }); } c.restore();
    extra?.(c);
  });
  tinta(st, '#ffd8a8', 0.18);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; for (let k = 0; k < 7; k++) { const x = -1200 + k * 900; shape(c, cc => { cc.moveTo(x + 200, 900); cc.lineTo(x + 280, 900); cc.lineTo(x + 520, 1760); cc.lineTo(x + 360, 1760); cc.closePath(); }, 'rgba(255,220,150,0.10)', { stroke: null }); } poeira(c, -1500, 600, 5000, 1300, t, 0.6, 80, 7); c.restore(); });
  if (folhas) st.mundo(c => { for (let i = 0; i < 14; i++) { const r = rng(i + 40), sx = r() * 3600 - 1400, u = ((t * (0.05 + r() * 0.04)) + r()) % 1, fx = sx + Math.sin(t * 1.4 + i) * 60 + u * 300, fy = 400 + u * 1400; c.save(); c.translate(fx, fy); c.rotate(t * 2 + i); ellipse(c, 0, 0, 14, 7, ['#e8a040', '#c87a3a', '#a8b858'][i % 3], { lw: 2, alpha: 0.9 }); c.restore(); } });
  if (frente) camadaDesf(st, 1.35, 9 * desf, frente);
}

// ---------- o café: mesa de frente para a câmera, janela com a rua dourada atrás ----------
export function batatas(c, x, y, k = 1, s = 1, seed = 3) { c.save(); c.translate(x, y); c.scale(s, s); ellipse(c, 0, 0, 120, 24, '#fbf8f0', { lw: 4 }); const r = rng(seed), n = Math.round(14 * k); for (let i = 0; i < n; i++) { const a = -0.6 + r() * 1.2, bx = -70 + r() * 140; c.save(); c.translate(bx, -10 - r() * 14); c.rotate(a); rrect(c, -6, -46, 12, 50, 3, ['#f4c84a', '#eab840', '#f8d060'][i % 3], { lw: 3 }); c.restore(); } rrect(c, 60, -24, 40, 22, 8, '#e2473a', { lw: 3 }); c.restore(); }
export function batataMao(c, side) { c.save(); c.rotate(-0.5 * side); rrect(c, -6, -56, 12, 50, 3, '#f4c84a', { lw: 3 }); c.restore(); }
export function copoSuco(c, x, y, s = 1, cor = '#f4a040') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-34, -130); cc.lineTo(34, -130); cc.lineTo(26, 0); cc.lineTo(-26, 0); cc.closePath(); }, 'rgba(240,248,255,0.75)', { lw: 4 }); shape(c, cc => { cc.moveTo(-30, -100); cc.lineTo(30, -100); cc.lineTo(25, -6); cc.lineTo(-25, -6); cc.closePath(); }, cor, { stroke: null }); line(c, [[10, -100], [26, -170]], '#e8e4dc', 8); circle(c, -10, -80, 8, 'rgba(255,255,255,0.7)', { stroke: null }); c.restore(); }
export function cafe(st, t, { desf = 1, extra = null, mesa = null, frente = null } = {}) {
  camadaDesf(st, 0.9, 2.5 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#b87a5a'], [1, '#c88a62']]);
    for (let x = -1400; x < 2600; x += 60) line(c, [[x, 1100], [x, CHAO]], 'rgba(80,40,20,0.15)', 4);
    rrect(c, -1400, 1080, 4000, 30, 0, '#7a4a32', { lw: 4 });
    // janela grande com a rua dourada
    for (const jx of [-560, 260, 1080]) { rrect(c, jx, 300, 700, 700, 4, '#5a3a28', { lw: 5 }); vistaTarde(c, jx + 16, 316, 668, 668, t + jx, 1); line(c, [[jx + 350, 316], [jx + 350, 984]], '#5a3a28', 12); }
    // luminárias pendentes
    for (const x of [-200, 540, 1280]) { line(c, [[x, -400], [x, 220]], '#2a1a14', 4); shape(c, cc => { cc.moveTo(x - 80, 290); cc.quadraticCurveTo(x, 170, x + 80, 290); cc.closePath(); }, '#2e4a3e', { lw: 4 }); ellipse(c, x, 292, 30, 10, '#fff0c0', { stroke: null }); }
    for (const x of [-900, 1900]) { rrect(c, x - 60, CHAO - 160, 120, 160, 12, '#e8d8c0', { lw: 4 }); folhagem(c, x, CHAO - 300, 130, t, ['#5a9a5a', '#6aaa62', '#4a8a52'], x); }
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#6a4a3a'], [1, '#4a3228']]); extra?.(c);
    // a mesa redonda de madeira (frente), por cima das pernas
    const y = SL.cafe; rrect(c, -40, y, 1160, 40, 18, '#a8724a', { lw: 5 }); rrect(c, 0, y + 40, 1080, 30, 8, '#8a5a3a', { lw: 4 }); rrect(c, 500, y + 70, 80, CHAO - y, 6, '#6a4430', { lw: 4 });
    mesa?.(c); });
  tinta(st, '#ffc890', 0.16);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; for (const x of [-200, 540, 1280]) glow(c, x, 300, 380, '#ffd090', 0.6); glow(c, 540, 600, 900, '#ffb070', 0.25); poeira(c, -400, 200, 1900, 1200, t, 0.4, 40, 3); c.restore(); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- estrada no pôr do sol (vista de trás, em perspectiva; avanco = quanto andaram) ----------
export const HOR = 1080;
export function porDoSol(st, t, { avanco = 0, vento = 1, extra = null } = {}) {
  const vx = 540;
  st.camada(0.15, c => {
    vgrad(c, -1600, -1600, 4300, 2700, [[0, '#4a3a7a'], [0.35, '#b8608a'], [0.62, '#f49a6a'], [0.85, '#ffc878'], [1, '#ffe8b0']]);
    glow(c, vx, HOR - 40, 900, '#ffd090', 0.9); circle(c, vx, HOR - 40, 130, '#fff2c8', { stroke: null }); glow(c, vx, HOR - 40, 260, '#fff8e0', 0.9);
    for (let i = 0; i < 4; i++) cloud(c, -900 + i * 800 + t * 6, 420 + (i % 2) * 160, 1.8, mix('#f4a888', '#c87898', i % 2), { seed: i + 7, alpha: 0.7 });
    for (let i = 0; i < 5; i++) { const bx = 200 + i * 60 + t * 40, by = 560 + Math.sin(i * 2) * 30; shape(c, cc => { cc.moveTo(bx - 14, by); cc.quadraticCurveTo(bx - 6, by - 8 - Math.sin(t * 6 + i) * 5, bx, by); cc.quadraticCurveTo(bx + 6, by - 8 - Math.sin(t * 6 + i) * 5, bx + 14, by); }, null, { stroke: '#4a2a3a', lw: 3 }); }
  });
  st.camada(0.35, c => { // colinas distantes
    shape(c, cc => { cc.moveTo(-1600, HOR + 10); for (let x = -1600; x <= 2700; x += 100) cc.lineTo(x, HOR - 60 - Math.sin(x * 0.004) * 50 - Math.sin(x * 0.011) * 20); cc.lineTo(2700, HOR + 10); cc.closePath(); }, '#b8708a', { stroke: null });
    shape(c, cc => { cc.moveTo(-1600, HOR + 20); for (let x = -1600; x <= 2700; x += 100) cc.lineTo(x, HOR - 20 - Math.sin(x * 0.006 + 2) * 30); cc.lineTo(2700, HOR + 20); cc.closePath(); }, '#c88a78', { stroke: null });
  });
  st.mundo(c => {
    // campo dourado
    vgrad(c, -2000, HOR, 5100, 2400, [[0, '#e8b060'], [0.4, '#d89a48'], [1, '#a8703a']]);
    // estrada de terra convergindo para o sol
    shape(c, cc => { cc.moveTo(vx - 14, HOR); cc.lineTo(vx + 14, HOR); cc.lineTo(vx + 900, HOR + 2400); cc.lineTo(vx - 900, HOR + 2400); cc.closePath(); }, '#e8c890', { stroke: null });
    // marcas no chão passando (perspectiva: profundidade z → y)
    for (let i = 0; i < 16; i++) { const z = ((i / 16 - avanco * 0.6) % 1 + 1) % 1, k = 1 / (0.06 + z * 2.4), y = HOR + 2400 * (1 - z) ** 3; if (y > HOR + 4) { const half = 900 * (y - HOR) / 2400; ellipse(c, vx + half * (((i * 37) % 7) / 7 - 0.5) * 1.2, y, 6 + half * 0.05, 1 + half * 0.008, 'rgba(160,110,60,0.35)', { stroke: null }); } }
    // capim balançando com o vento nas laterais
    const r = rng(4); for (let i = 0; i < 260; i++) { const zz = r(), y = HOR + 2400 * zz ** 2.2, half = 900 * (y - HOR) / 2400, side = r() < 0.5 ? -1 : 1, x = vx + side * (half + 20 + r() * 1400 * (0.2 + zz)), hgt = 14 + zz * 120, sw = Math.sin(t * 2 * vento + x * 0.01) * hgt * 0.25 * vento; line(c, [[x, y], [x + sw, y - hgt]], mix('#f8d888', '#b87a3a', r()), 2 + zz * 5); }
    // árvores dos dois lados vindo na direção da câmera
    for (let i = 0; i < 8; i++) { const z = ((i / 8 - avanco * 0.6) % 1 + 1) % 1, y = HOR + 2400 * (1 - z) ** 3, sc = 0.05 + 2.6 * (1 - z) ** 3, side = i % 2 ? 1 : -1, half = 900 * (y - HOR) / 2400; if (sc > 0.05) { c.save(); c.globalAlpha = sstep(0, 0.15, 1 - z); arvoreSol(c, vx + side * (half + 160 * sc + 120), y, sc, t, vento, i); c.restore(); } }
    extra?.(c);
  });
  // banho dourado e contraluz
  tinta(st, '#ffcf98', 0.22);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, vx, HOR - 40, 1300, '#ffb060', 0.45); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.28 + Math.sin(t * 0.3) * 0.02; shape(c, cc => { cc.moveTo(vx, HOR - 40); cc.lineTo(vx + Math.cos(a - 0.04) * 3000, HOR - 40 - Math.sin(-a + 0.04) * 3000 * -1); cc.lineTo(vx + Math.cos(a + 0.04) * 3000, HOR - 40 - Math.sin(-a - 0.04) * 3000 * -1); cc.closePath(); }, 'rgba(255,220,160,0.06)', { stroke: null }); } poeira(c, -400, 600, 1900, 1600, t, 0.7, 60, 11); c.restore(); });
}
function arvoreSol(c, x, y, s, t, vento, seed) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [6, -300]], '#5a3a3a', 28); const sw = Math.sin(t * 1.1 * vento + seed) * 16 * vento; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; circle(c, Math.cos(a) * 110 + sw * (1 + Math.sin(a)) * 0.7, -360 + Math.sin(a) * 80, 90, ['#a86a4a', '#c07a4a', '#985a48'][i % 3], { lw: 4 }); } circle(c, sw * 0.7, -370, 100, '#b8744a', { lw: 4 }); c.restore(); }
