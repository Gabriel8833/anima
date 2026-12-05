// ZERO DIGNIDADE — corredor de shopping: claraboia, galeria de cima, praça de alimentação, vitrines, piso brilhante.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { burger, copoRefri } from '../personagens/elenco.js';

export const W = 1080, H = 1920, CHAO = 1700, PAREDE = 1560;
export const XQUEDA = 1000;      // onde o hambúrguer cai
export const XBANCO = 3300;      // banco do final

// ---------- fundo: teto com claraboia e galeria do andar de cima ----------
function teto(c, t) {
  vgrad(c, -4000, -800, 12000, 1500, [[0, '#cfe0ec'], [0.6, '#f2ece0'], [1, '#e8dcc8']]);
  vgrad(c, -4000, 690, 12000, 2400, [[0, '#e8dcc8'], [0.4, '#d8c8b0'], [1, '#c8b89e']]);
  for (let x = -4000; x < 8000; x += 420) { poly(c, [[x, -200], [x + 380, -200], [x + 330, 260], [x + 50, 260]], '#bfe0f4', { stroke: '#8a9aa8', lw: 6 }); line(c, [[x + 190, -200], [x + 190, 260]], '#8a9aa8', 4); }
  for (let x = -4000; x < 8000; x += 420) glow(c, x + 190, 200, 260, '#ffffff', 0.35);
  rrect(c, -4000, 260, 12000, 40, 0, '#d8d0c4', { lw: 5 });
  // galeria de cima: lojas pequenas com toldos coloridos e guarda-corpo de vidro
  const r = rng(11), cores = ['#e2473a', '#2f7fe0', '#35a868', '#f4c430', '#8a5ad8', '#f07a2a', '#e86aa0'];
  for (let x = -4000, i = 0; x < 8000; x += 360, i++) {
    rrect(c, x + 10, 330, 340, 300, 4, '#f4eee4', { lw: 4 });
    rrect(c, x + 40, 400, 280, 230, 4, mix('#bfe0f4', '#ffffff', 0.2), { lw: 4 });
    rrect(c, x + 30, 330, 300, 50, 6, cores[i % cores.length], { lw: 4 });
    for (let k = 0; k < 3; k++) rrect(c, x + 70 + k * 80, 470 + (k % 2) * 20, 50, 140 - (k % 2) * 20, 6, cores[(i + k + 2) % cores.length], { lw: 3, alpha: 0.8 });
    if (r() < 0.5) { const bx = x + 180; line(c, [[bx, 300], [bx, 360]], '#8a8a92', 3); }
  }
  rrect(c, -4000, 630, 12000, 30, 0, '#c8c0b4', { lw: 5 });
  c.save(); c.globalAlpha = 0.35; rrect(c, -4000, 560, 12000, 70, 0, '#d8f0ff', { stroke: null }); c.restore();
  line(c, [[-4000, 560], [8000, 560]], '#a8b0b8', 6);
  // faixas penduradas (só cores, sem texto)
  for (let x = -3600, i = 0; x < 8000; x += 1400, i++) { const sw = Math.sin(t * 0.8 + i) * 4; line(c, [[x, 300], [x, 680]], '#8a8a92', 3); line(c, [[x + 160, 300], [x + 160, 680]], '#8a8a92', 3); rrect(c, x - 10 + sw, 680, 180, 300, 8, cores[(i * 3) % cores.length], { lw: 4 }); circle(c, x + 80 + sw, 800, 46, '#ffffff', { stroke: null, alpha: 0.5 }); poly(c, [[x - 10 + sw, 980], [x + 80 + sw, 1030], [x + 170 + sw, 980]], cores[(i * 3) % cores.length], { lw: 4 }); }
}
// ---------- meio: praça de alimentação ao fundo ----------
function iconeQuiosque(c, x, y, tipo) {
  circle(c, x, y, 52, '#fffaf0', { lw: 4 });
  if (tipo === 0) { c.save(); c.translate(x, y + 6); burger(c, 0.55, 0); c.restore(); }
  else if (tipo === 1) { poly(c, [[x - 34, y - 26], [x + 34, y - 26], [x, y + 34]], '#f6c030', { lw: 4 }); for (const [dx, dy] of [[-12, -12], [10, -14], [0, 6]]) circle(c, x + dx, y + dy, 6, '#d83a2a', { stroke: null }); line(c, [[x - 34, y - 26], [x + 34, y - 26]], '#d89a4a', 8); }
  else if (tipo === 2) { poly(c, [[x - 20, y], [x + 20, y], [x, y + 40]], '#d89a4a', { lw: 4 }); circle(c, x, y - 10, 22, '#f2a0c0', { lw: 4 }); circle(c, x, y - 32, 16, '#fff0e0', { lw: 4 }); }
  else { c.save(); c.translate(x, y + 30); copoRefri(c, 0.5); c.restore(); }
}
function pracaAlimentacao(c, t, gente) {
  const cores = ['#e2473a', '#f4c430', '#35a868', '#2f7fe0', '#f07a2a'];
  for (let x = -3800, i = 0; x < 8000; x += 760, i++) {
    rrect(c, x, 900, 640, 520, 6, '#f6f0e6', { lw: 5 });
    rrect(c, x - 10, 880, 660, 90, 10, cores[i % 5], { lw: 5 });
    for (let k = 0; k < 8; k++) poly(c, [[x - 10 + k * 82, 970], [x + 31 + k * 82, 1010], [x + 72 + k * 82, 970]], k % 2 ? cores[i % 5] : '#ffffff', { lw: 3 });
    iconeQuiosque(c, x + 320, 925, i % 4);
    rrect(c, x + 40, 1060, 560, 200, 6, '#3a3036', { lw: 4 });
    for (let k = 0; k < 3; k++) rrect(c, x + 70 + k * 180, 1080, 150, 90, 6, mix(cores[(i + k) % 5], '#ffffff', 0.4), { lw: 3 });
    rrect(c, x + 20, 1270, 600, 150, 6, '#d8c8b0', { lw: 5 });
  }
  // mesas e cadeiras
  for (let x = -3700, i = 0; x < 8000; x += 420, i++) {
    const y = 1500; rrect(c, x - 90, y - 70, 180, 18, 6, '#f2f2ec', { lw: 4 }); line(c, [[x, y - 52], [x, y]], '#8a8a92', 8); line(c, [[x - 40, y], [x + 40, y]], '#8a8a92', 6);
    for (const s of [-1, 1]) { rrect(c, x + s * 140 - 30, y - 50, 60, 10, 4, cores[i % 5], { lw: 3 }); line(c, [[x + s * 140 - 24, y - 40], [x + s * 140 - 24, y]], '#8a8a92', 4); line(c, [[x + s * 140 + 24, y - 40], [x + s * 140 + 24, y]], '#8a8a92', 4); rrect(c, x + s * 140 + s * 22 - 6, y - 120, 12, 76, 4, cores[i % 5], { lw: 3 }); }
    if (gente && i % 2 === 0) for (const s of [-1, 1]) pessoaFundo(c, x + s * 140, y - 40, 0.42, i * 2 + (s > 0 ? 1 : 0), t, 0, true);
  }
}
// ---------- pessoas do fundo (figurinhas simples) ----------
const ROUPAS = ['#e2473a', '#2f7fe0', '#35a868', '#f4c430', '#8a5ad8', '#f07a2a', '#2fb5a5', '#3a3a48', '#d86aa0', '#7a5a3e'];
const CABELOS = ['#1e140e', '#4a2e1a', '#cfcfd6', '#6a3a1a', '#141216', '#a8743a'];
export function pessoaFundo(c, x, y, s, i, t, vel = 0, sentado = false, olha = null) {
  const r = rng(i * 7 + 3); const roupa = ROUPAS[i % ROUPAS.length], cab = CABELOS[(i * 3) % CABELOS.length], ph = t * 8 * Math.sign(vel || 1) + i;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (!sentado) for (const sd of [-1, 1]) { const a = vel ? Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 0.35 : 0; line(c, [[sd * 16, -150], [sd * 16 + Math.sin(a) * 150, -Math.cos(a) * 4]], '#3a3a4a', 18); ellipse(c, sd * 16 + Math.sin(a) * 150 + 6, -4, 18, 9, '#2a2a30', { lw: 3 }); }
  rrect(c, -50, -300, 100, 160, 30, roupa, { lw: 5 });
  for (const sd of [-1, 1]) { const a = vel ? Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * 0.4 : 0.1; line(c, [[sd * 44, -280], [sd * 54 + Math.sin(a) * 90 * sd, -280 + Math.cos(a) * 110]], roupa, 20); }
  if (r() < 0.35) rrect(c, 40, -200, 46, 56, 8, ROUPAS[(i + 4) % ROUPAS.length], { lw: 4 });   // sacola
  const hx = olha != null ? olha * 8 : 0;
  circle(c, 0, -370, 66, '#fbf7ef', { lw: 5 });
  shape(c, cc => { cc.moveTo(-66, -370); cc.quadraticCurveTo(-70, -446, 0, -448); cc.quadraticCurveTo(70, -446, 66, -370); cc.quadraticCurveTo(40, -410, 0, -412); cc.quadraticCurveTo(-40, -410, -66, -370); cc.closePath(); }, cab, { lw: 5 });
  if (olha != null || r() < 0.9) for (const sd of [-1, 1]) { ellipse(c, sd * 22 + hx, -366, 10, 13, '#ffffff', { lw: 3 }); circle(c, sd * 22 + hx * 1.6, -364, 5, OUT, { stroke: null }); }
  line(c, [[-10 + hx, -332], [10 + hx, -332]], OUT, 4);
  c.restore();
}
// ---------- vitrines na parede do corredor ----------
function vitrine(c, x, w, i, t) {
  const y0 = 1000, cores = ['#e2473a', '#2f7fe0', '#35a868', '#f4c430', '#8a5ad8', '#e86aa0', '#f07a2a'];
  const cor = cores[i % cores.length];
  rrect(c, x, y0, w, PAREDE - y0, 4, '#3a3440', { lw: 6 });
  rrect(c, x + 16, y0 + 90, w - 32, PAREDE - y0 - 100, 4, '#f8f4ec', { lw: 4 });
  rrect(c, x - 6, y0, w + 12, 80, 8, cor, { lw: 5 });   // letreiro só com cor e um símbolo
  const sx = x + w / 2;
  if (i % 3 === 0) star(c, sx, y0 + 40, 22, '#ffffff'); else if (i % 3 === 1) circle(c, sx, y0 + 40, 22, '#ffffff', { lw: 3 }); else poly(c, [[sx - 24, y0 + 58], [sx, y0 + 20], [sx + 24, y0 + 58]], '#ffffff', { lw: 3 });
  const tipo = i % 4, bx = x + 40, by = PAREDE - 10;
  if (tipo === 0) for (let k = 0; k < 2; k++) manequim(c, bx + 80 + k * (w - 200), by, cores[(i + k + 1) % cores.length]);
  else if (tipo === 1) for (let r = 0; r < 3; r++) { rrect(c, x + 30, by - 140 - r * 160, w - 60, 10, 3, '#c8c0b4', { lw: 3 }); for (let k = 0; k < 4; k++) ellipse(c, x + 80 + k * (w - 120) / 4, by - 160 - r * 160, 34, 16, cores[(i + k + r) % cores.length], { lw: 3 }); }
  else if (tipo === 2) for (let k = 0; k < 5; k++) { const hx = x + 60 + k * (w - 100) / 5; line(c, [[hx, y0 + 120], [hx, y0 + 170]], '#8a8a92', 3); rrect(c, hx - 34, y0 + 170, 68, 140 + (k % 2) * 40, 12, cores[(i + k) % cores.length], { lw: 3 }); }
  else { for (let k = 0; k < 3; k++) { rrect(c, x + 50 + k * (w - 100) / 3, by - 260, (w - 140) / 3, 250, 8, '#e8e2d6', { lw: 3 }); rrect(c, x + 70 + k * (w - 100) / 3, by - 230, (w - 180) / 3, 90, 6, cores[(i + k + 3) % cores.length], { lw: 3 }); } }
  // reflexo no vidro
  c.save(); c.globalAlpha = 0.25; poly(c, [[x + 40, y0 + 90], [x + 140, y0 + 90], [x + 40, PAREDE - 120]], '#ffffff', { stroke: null }); poly(c, [[x + 190, y0 + 90], [x + 230, y0 + 90], [x + 70, PAREDE - 10], [x + 30, PAREDE - 10]], '#ffffff', { stroke: null }); c.restore();
  glow(c, sx, y0 + 300, w * 0.6, '#fff6d8', 0.25);
}
function star(c, x, y, r, cor) { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } poly(c, p, cor, { lw: 3 }); }
function manequim(c, x, y, cor) { line(c, [[x, y], [x, y - 120]], '#8a8a92', 6); line(c, [[x - 40, y], [x + 40, y]], '#8a8a92', 6); shape(c, cc => { cc.moveTo(x - 50, y - 360); cc.quadraticCurveTo(x, y - 380, x + 50, y - 360); cc.lineTo(x + 70, y - 120); cc.lineTo(x - 70, y - 120); cc.closePath(); }, cor, { lw: 4 }); circle(c, x, y - 410, 44, '#ece6dc', { lw: 4 }); }
function vaso(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28; shape(c, cc => { cc.moveTo(0, -90); cc.quadraticCurveTo(Math.cos(a) * 120, -90 + Math.sin(a) * 160, Math.cos(a) * 190, -90 + Math.sin(a) * 260 + 80); cc.quadraticCurveTo(Math.cos(a) * 80, -90 + Math.sin(a) * 120, 0, -90); }, ['#3a8a42', '#4aa04a', '#2f7a3a'][i % 3], { lw: 4 }); } shape(c, cc => { cc.moveTo(-70, -100); cc.lineTo(70, -100); cc.lineTo(54, 0); cc.lineTo(-54, 0); cc.closePath(); }, '#e8e0d0', { lw: 5 }); rrect(c, -76, -110, 152, 20, 6, '#d8d0c0', { lw: 4 }); c.restore(); }
export function pilar(c, x) { rrect(c, x - 70, 300, 140, PAREDE + 30 - 300, 6, '#f2ece2', { lw: 5 }); rrect(c, x - 70, 300, 30, PAREDE + 30 - 300, 0, 'rgba(0,0,0,0.06)', { stroke: null }); rrect(c, x - 84, PAREDE - 20, 168, 50, 6, '#d8d0c4', { lw: 5 }); }
export function banco(c, x, y = CHAO) { rrect(c, x - 230, y - 150, 460, 34, 10, '#9a6a3e', { lw: 5 }); rrect(c, x - 230, y - 250, 460, 26, 10, '#9a6a3e', { lw: 5 }); for (const s of [-1, 1]) { rrect(c, x + s * 190 - 12, y - 260, 24, 260, 6, '#5a5a62', { lw: 4 }); } line(c, [[x - 220, y - 132], [x + 220, y - 132]], 'rgba(0,0,0,0.2)', 4); }

// ---------- piso ----------
function piso(c) {
  vgrad(c, -4000, PAREDE, 12000, 1000, [[0, '#e8dcc8'], [0.3, '#f2eadc'], [1, '#d8ccb6']]);
  for (let y = PAREDE + 40, k = 0; y < 2600; y += 60 + k * 22, k++) line(c, [[-4000, y], [8000, y]], 'rgba(120,100,70,0.18)', 3);
  for (let x = -4000; x < 8000; x += 260) line(c, [[x, PAREDE], [x + (x - 540) * 0.6, 2600]], 'rgba(120,100,70,0.14)', 3);
  for (let x = -4000; x < 8000; x += 900) { c.save(); c.globalAlpha = 0.25; ellipse(c, x, PAREDE + 160, 220, 40, '#ffffff', { stroke: null }); c.restore(); }
}

// ---------- molho e refrigerante no chão ----------
export function splat(c, x, y, k, seed = 2) {   // molho espalhado (vermelho e amarelo)
  if (k <= 0.01) return; const r = rng(seed);
  c.save(); c.translate(x, y); c.scale(k, k * 0.42);
  for (const [cor, rr] of [['#c8281e', 1], ['#f2b020', 0.6]]) { c.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, q = rr * (90 + r() * 50); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = cor; c.fill(); c.lineWidth = 4; c.strokeStyle = OUT; c.stroke(); }
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = 150 + r() * 70; circle(c, Math.cos(a) * d, Math.sin(a) * d, 10 + r() * 10, i % 2 ? '#c8281e' : '#f2b020', { lw: 3 }); }
  c.restore();
}
export function hamburguerVirado(c, x, y, s = 1, molho = 1) {   // caído com o molho para baixo (pão de cima no chão)
  splat(c, x, y - 4, molho * s * 0.9, 4);
  c.save(); c.translate(x, y - 34 * s); c.rotate(Math.PI); burger(c, s); c.restore();
}
export function poca(c, x, y, k, gelo = true) {   // poça de refrigerante com gelo
  if (k <= 0.01) return;
  c.save(); c.globalAlpha = 0.85; ellipse(c, x, y, 190 * k, 44 * k, '#5a2a14', { lw: 4 }); c.globalAlpha = 0.5; ellipse(c, x - 40 * k, y - 10 * k, 70 * k, 12 * k, '#ffffff', { stroke: null }); c.restore();
  if (gelo) for (const [dx, dy, a] of [[-60, -6, 0.3], [30, 8, -0.4], [80, -10, 0.8]]) { c.save(); c.translate(x + dx * k, y + dy * k); c.rotate(a); rrect(c, -12, -10, 24, 20, 5, 'rgba(230,248,255,0.9)', { lw: 3 }); c.restore(); }
}
export function copoCaido(c, x, y, s = 1) { c.save(); c.translate(x, y - 24 * s); c.rotate(Math.PI / 2 + 0.1); copoRefri(c, s, false); c.restore(); rrect(c, x + 110 * s, y - 14 * s, 76 * s, 14 * s, 6, '#f2f2ec', { lw: 3 }); }

// ---------- corredor completo ----------
// opções: desf (fator de desfoque), gente (pessoas passando ao fundo), extra (mundo, por cima do piso), frente (camada desfocada à frente)
export function corredor(st, t, { desf = 1, gente = 1, extra = null, frente = null, olham = null } = {}) {
  camadaDesf(st, 0.18, 9 * desf, c => teto(c, t));
  camadaDesf(st, 0.45, 6 * desf, c => pracaAlimentacao(c, t, gente));
  st.mundo(c => {
    // lojas em blocos, com vãos abertos que mostram a praça de alimentação ao fundo
    let x = -3600, i = 0; while (x < 8000) { const w = 560; rrect(c, x - 20, 960, w + 40, PAREDE - 950, 0, '#efe7da', { lw: 5 }); vitrine(c, x, w, i, t); pilar(c, x + w + 60); x += w + 640; i++; }
    piso(c);
    for (const vx of [-2200, 600, 2400, 4600]) vaso(c, vx, PAREDE + 30, 0.9);
  });
  camadaDesf(st, 1, 2.2 * desf, c => {   // gente passando (ou parada, encarando) entre a parede e a câmera
    if (!gente) return; const r = rng(21);
    for (let i = 0; i < 30; i++) { const v = (r() < 0.5 ? -1 : 1) * (70 + r() * 60), x0 = -3000 + r() * 8000, y = 1600 + r() * 50, s = 0.6 + r() * 0.1;
      const x = olham ? x0 : ((x0 + v * t + 3000) % 8000 + 8000) % 8000 - 3000;
      if (olham && Math.abs(olham(x)) < 230) continue;
      pessoaFundo(c, x, y, s, i, t, olham ? 0 : v, false, olham ? clamp(olham(x) / 300, -1, 1) : null); }
  });
  if (extra) st.mundo(extra);
  if (frente) camadaDesf(st, 1.4, 10 * desf, frente);
}

// ---------- luz ----------
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// linhas de impacto radiais (tela)
export function linhasImpacto(st, k, t, cor = '#ffffff') { if (k <= 0.01) return; const c = st.c, r = rng(Math.floor(t * 20)); c.save(); c.globalAlpha = k; c.fillStyle = cor; for (let i = 0; i < 40; i++) { const a = r() * TAU, r0 = 420 + r() * 200, r1 = 1300; c.beginPath(); c.moveTo(540 + Math.cos(a - 0.012) * r1, 960 + Math.sin(a - 0.012) * r1); c.lineTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0); c.lineTo(540 + Math.cos(a + 0.012) * r1, 960 + Math.sin(a + 0.012) * r1); c.fill(); } c.restore(); }
