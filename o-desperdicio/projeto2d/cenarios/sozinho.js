// Cenários 16:9 do episódio longo "Por que algumas pessoas preferem ficar sozinhas?"
// Convenção: quadro 1920×1080, câmera padrão (960,540). Chão dos interiores em FL.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, limb, sparkle } from '../motor/desenho.js';
import { skyline } from './infancia.js';

export const FL = 940;
const X0 = -1400, XW = 4800;

// ---------- céu por fase do dia ----------
const PAL = {
  por:    { top: '#3a3a78', mid: '#e0708a', hor: '#ffc070', sol: '#fff0b0', noite: 0.35, pred: ['#7a5a8a', '#5a3a6a', '#3a2440'] },
  nascer: { top: '#5a7ac8', mid: '#f0a8b0', hor: '#ffe0a0', sol: '#fff6d0', noite: 0.1, pred: ['#9a9ac0', '#6a6a98', '#40406a'] },
  dia:    { top: '#4aa0e8', mid: '#9ad4f4', hor: '#e0f4fc', sol: '#fffbe0', noite: 0, pred: ['#a8b8d0', '#8496b4', '#5a6a8a'] },
  tarde:  { top: '#5a8ad8', mid: '#f0c890', hor: '#ffe6b0', sol: '#fff2c0', noite: 0.05, pred: ['#b0a0a8', '#8a7a8a', '#5a4a5a'] },
  noite:  { top: '#0a0e24', mid: '#1a2048', hor: '#3a3a6a', sol: '#e8eeff', noite: 1, pred: ['#2a2c4a', '#1a1c34', '#0e1020'] },
  chuvaNoite: { top: '#0c1020', mid: '#1a2034', hor: '#283048', sol: '#c8ccd4', noite: 1, pred: ['#1e2436', '#161a2a', '#0e111c'] },
  chuva:  { top: '#4a5260', mid: '#6a7280', hor: '#8a909a', sol: '#c8ccd4', noite: 0.4, pred: ['#5a6070', '#454a58', '#30343e'] },
};
export function ceu(st, t, { fase = 'por', sol = 0.5, base = 760, nuvens = true, passaros = 0 } = {}) {
  const P = PAL[fase];
  st.camada(0.08, c => {
    vgrad(c, X0, -900, XW, base + 1000, [[0, P.top], [0.62, P.mid], [1, P.hor]]);
    if (fase === 'noite') { const r = rng(9); for (let i = 0; i < 120; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r()) + i)); c.fillStyle = '#ffffff'; c.fillRect(-600 + r() * 3100, -300 + r() * 700, 3, 3); } c.globalAlpha = 1; circle(c, 1500, 160, 60, '#f2f0e0', { stroke: null }); glow(c, 1500, 160, 260, '#c8d0ff', 0.5); }
    else if (!fase.startsWith('chuva')) { const sy = lerp(base + 60, 120, sol); glow(c, 1160, sy, 700, P.hor, 0.9); circle(c, 1160, sy, 90, P.sol, { stroke: null }); glow(c, 1160, sy, 240, '#ffffff', 0.6); }
  });
  if (nuvens) st.camada(0.15, c => { for (let i = 0; i < 6; i++) cloud(c, ((t * 9 + i * 640) % 3800) - 1100, 60 + (i % 3) * 110, 70 + (i % 2) * 30, fase === 'noite' ? 'rgba(80,90,140,0.35)' : fase === 'chuvaNoite' ? 'rgba(36,42,58,0.9)' : fase === 'chuva' ? 'rgba(90,96,108,0.85)' : 'rgba(255,240,235,0.55)', { seed: i + 2 }); });
  if (passaros > 0) st.camada(0.2, c => { for (let i = 0; i < 7; i++) { const x = ((t * 60 + i * 90) % 2600) - 400, y = 200 + Math.sin(i * 2.3) * 60 + Math.sin(t + i) * 10, b = Math.sin(t * 9 + i) * 10; c.globalAlpha = passaros; line(c, [[x - 16, y - b], [x, y], [x + 16, y - b]], '#2a2030', 4); } c.globalAlpha = 1; });
  // prédios em 3 camadas de paralaxe
  st.camada(0.3, c => skyline(c, X0, base, XW, t, { noite: P.noite, cor: P.pred[0], seed: 3, escala: 1.0 }));
  st.camada(0.5, c => skyline(c, X0, base + 90, XW, t, { noite: P.noite, cor: P.pred[1], seed: 7, escala: 1.3 }));
  st.camada(0.7, c => skyline(c, X0, base + 200, XW, t, { noite: P.noite, cor: P.pred[2], seed: 11, escala: 1.7 }));
  return P;
}

// ---------- terraço do Caio: beirada + caixa d'água ----------
export function terraco(st, t, { fase = 'por', luz = 1 } = {}) {
  const P = PAL[fase];
  st.mundo(c => {
    // caixa d'água e porta da escada ao fundo
    rrect(c, 120, 520, 300, 260, 10, mix('#7a7a88', P.pred[1], 0.5), { lw: 6 });
    rrect(c, 160, 440, 220, 90, 40, mix('#8a8a98', P.pred[1], 0.5), { lw: 6 });
    for (const x of [150, 390]) line(c, [[x, 780], [x, 900]], '#3a3440', 10);
    rrect(c, 1500, 560, 260, 380, 6, mix('#9a8a80', P.pred[1], 0.4), { lw: 6 }); rrect(c, 1560, 660, 120, 280, 4, mix('#5a4a48', P.pred[2], 0.3), { lw: 5 });
    line(c, [[1700, 560], [1700, 320], [1660, 340], [1740, 300]], '#3a3440', 6);
    // varal de lâmpadas
    for (let k = 0; k < 14; k++) { const x = 380 + k * 82, y = 560 + Math.sin(k / 13 * Math.PI) * 70; circle(c, x, y, 9, '#fff0b0', { lw: 3 }); glow(c, x, y, 50, '#ffd880', 0.6 * luz); }
    shape(c, c => { c.moveTo(380, 560); for (let k = 0; k < 14; k++) c.lineTo(380 + k * 82, 560 + Math.sin(k / 13 * Math.PI) * 70); }, null, { lw: 3, stroke: '#2a2030' });
    // piso do terraço
    vgrad(c, X0, 900, XW, 900, [[0, mix('#a89a90', P.pred[0], 0.35)], [1, mix('#7a6e68', P.pred[2], 0.35)]]);
    for (let x = X0; x < X0 + XW; x += 160) line(c, [[x, 900], [x - 120, 1800]], 'rgba(0,0,0,0.08)', 3);
    // planta e cadeira de praia
    rrect(c, 1880, 820, 80, 90, 8, '#b0603a', { lw: 5 }); for (let k = 0; k < 5; k++) ellipse(c, 1920 + (k - 2) * 18, 780 - Math.abs(k - 2) * -10, 14, 46, '#3a8a4a', { lw: 4 }, (k - 2) * 0.35);
  });
}
// beirada onde ele senta (primeiro plano, vista da cidade)
export function beirada(c, x0 = -1400, x1 = 3400, y = 900) { rrect(c, x0, y, x1 - x0, 46, 4, '#c8b8a8', { lw: 6 }); rrect(c, x0, y + 46, x1 - x0, 700, 0, '#8a7a72', { lw: 6 }); for (let x = x0; x < x1; x += 140) line(c, [[x, y + 46], [x, y + 700]], 'rgba(0,0,0,0.1)', 3); }

// terraço vizinho com festa (figurantes vêm de fora, aqui só cenário)
export function terracoFesta(c, x, y, w, t, luz = 1) {
  rrect(c, x, y, w, 900, 4, '#6a5060', { lw: 5 });
  for (let k = 0; k < 4; k++) for (let j = 0; j < Math.floor(w / 120); j++) rrect(c, x + 30 + j * 120, y + 80 + k * 160, 60, 90, 3, k % 2 ? '#ffd890' : '#3a3048', { stroke: null });
  rrect(c, x - 10, y - 40, w + 20, 40, 4, '#8a7080', { lw: 5 });
  for (let k = 0; k <= 16; k++) { const xx = x + k * w / 16, yy = y - 220 + Math.sin(k / 16 * Math.PI) * 60; glow(c, xx, yy, 40, ['#ffd060', '#ff70a0', '#70d0ff'][k % 3], 0.8 * luz); circle(c, xx, yy, 6, '#fff6d0', { stroke: null }); }
  line(c, [[x, y - 220], [x, y - 40]], '#2a2030', 5); line(c, [[x + w, y - 220], [x + w, y - 40]], '#2a2030', 5);
}

// ---------- sala de festa ----------
export function salaFesta(st, t, { luz = 1, cansa = 0 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, mix('#4a2a5a', '#3a3448', cansa)], [1, mix('#7a3a6a', '#4a4458', cansa)]]);
    // janelas com a noite
    for (const x of [-300, 1700]) { rrect(c, x, 180, 420, 440, 8, '#141a3a', { lw: 8 }); c.save(); c.beginPath(); c.rect(x, 180, 420, 440); c.clip(); skyline(c, x - 40, 620, 520, t, { noite: 1, cor: '#0a0c1a', seed: x > 0 ? 4 : 8, escala: 0.6 }); c.restore(); line(c, [[x + 210, 180], [x + 210, 620]], '#3a2a3a', 8); }
    // quadros, prateleira, caixa de som
    rrect(c, 420, 220, 220, 160, 6, '#f0c060', { lw: 6 }); rrect(c, 440, 240, 180, 120, 4, '#e2575c', { stroke: null }); circle(c, 530, 300, 34, '#ffe0a0', { stroke: null });
    rrect(c, 1180, 250, 260, 120, 6, '#5ab0e8', { lw: 6 }); poly(c, [[1200, 350], [1270, 280], [1330, 330], [1380, 290], [1420, 350]], '#35a868', { lw: 4 });
    rrect(c, 820, 620, 140, 300, 14, '#1e1e26', { lw: 6 }); for (const [yy, r] of [[700, 40], [830, 56]]) { const p = 1 + Math.abs(Math.sin(t * 8.4)) * 0.08 * luz; circle(c, 890, yy, r * p, '#3a3a48', { lw: 4 }); circle(c, 890, yy, r * 0.35, '#5a5a6a', { stroke: null }); }
    // varal de luzes coloridas
    shape(c, c => { c.moveTo(-500, 100); c.quadraticCurveTo(960, 260, 2400, 100); }, null, { lw: 3, stroke: '#1a1020' });
    for (let k = 0; k < 30; k++) { const u = k / 29, x = lerp(-500, 2400, u), y = lerp(100, 100, u) + 2 * u * (1 - u) * 160 + 4; const on = 0.6 + 0.4 * Math.sin(t * 4 + k); circle(c, x, y + 10, 9, ['#ffd060', '#ff70a0', '#70d0ff', '#a0ff90'][k % 4], { lw: 3 }); glow(c, x, y + 10, 60, ['#ffd060', '#ff70a0', '#70d0ff', '#a0ff90'][k % 4], on * 0.7 * luz); }
    // piso
    vgrad(c, X0, FL, XW, 900, [[0, '#6a4a3a'], [1, '#4a3428']]);
    for (let x = X0; x < X0 + XW; x += 120) line(c, [[x, FL], [x - 200, FL + 900]], 'rgba(0,0,0,0.12)', 3);
    ellipse(c, 960, FL + 120, 700, 90, mix('#c84a6a', '#6a5a6a', cansa), { lw: 5 });
  });
  // focos de luz girando
  st.camada(0.9, c => { if (luz <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const a = Math.sin(t * 0.9 + k * 2) * 0.6, col = ['rgba(255,80,160,', 'rgba(80,180,255,', 'rgba(255,220,80,'][k]; c.save(); c.translate(300 + k * 660, -80); c.rotate(a); const g = c.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, col + (0.28 * luz) + ')'); g.addColorStop(1, col + '0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(260, 1200); c.lineTo(-260, 1200); c.fill(); c.restore(); } c.restore(); });
}
export function sofaFesta(c, x, y = FL - 10, cor = '#3a5a8a') { rrect(c, x - 340, y - 250, 680, 170, 40, cor, { lw: 6 }); rrect(c, x - 360, y - 120, 720, 130, 26, mix(cor, '#ffffff', 0.12), { lw: 6 }); for (const s of [-1, 1]) rrect(c, x + s * 360 - 46, y - 190, 92, 200, 30, mix(cor, '#000000', 0.1), { lw: 6 }); }
export function mesaPetiscos(c, x, y = FL) { rrect(c, x - 180, y - 160, 360, 24, 6, '#c89a5a', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * 150 - 10, y - 136, 20, 136, 4, '#a87a42', { lw: 4 }); ellipse(c, x - 70, y - 168, 60, 14, '#f2efe6', { lw: 4 }); for (let k = 0; k < 6; k++) circle(c, x - 100 + k * 12, y - 178, 9, '#f0b040', { lw: 2 }); for (const dx of [40, 90, 130]) rrect(c, x + dx - 14, y - 220, 28, 56, 6, ['#e2473a', '#35a868', '#2f7fe0'][dx % 3], { lw: 4 }); }

// ---------- quarto do Caio ----------
// luz: 0 noite (abajur), 0.5 fim de tarde, 1 manhã
export function quartoC(st, t, { luz = 0.5, fora = null } = {}) {
  const dia = clamp(luz), noite = 1 - dia;
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, mix('#2a3050', '#c8d8e0', dia)], [1, mix('#3a4060', '#e0e8e4', dia)]]);
    // janela grande
    const jx = 1180, jy = 160, jw = 560, jh = 520;
    rrect(c, jx - 16, jy - 16, jw + 32, jh + 32, 10, '#f2efe6', { lw: 6 });
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip();
    const fase = fora || (luz < 0.25 ? 'noite' : luz < 0.7 ? 'por' : 'dia'), P = PAL[fase];
    vgrad(c, jx, jy, jw, jh, [[0, P.top], [0.7, P.mid], [1, P.hor]]);
    if (fase !== 'noite' && !fase.startsWith('chuva')) { circle(c, jx + jw * 0.7, jy + jh * 0.45, 46, P.sol, { stroke: null }); glow(c, jx + jw * 0.7, jy + jh * 0.45, 200, P.hor, 0.6); }
    else if (fase === 'noite') circle(c, jx + jw * 0.75, jy + 90, 30, '#f2f0e0', { stroke: null });
    skyline(c, jx - 60, jy + jh, jw + 120, t, { noite: P.noite, cor: P.pred[1], seed: 6, escala: 0.8 });
    if (fase.startsWith('chuva')) { c.strokeStyle = 'rgba(220,230,255,0.6)'; c.lineWidth = 2; for (let i = 0; i < 70; i++) { const r = rng(i), x = jx + r() * jw, y = jy + ((r() * jh + t * 900) % jh); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 30); c.stroke(); } }
    c.restore();
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#f2efe6', 12); line(c, [[jx, jy + jh / 2], [jx + jw, jy + jh / 2]], '#f2efe6', 12);
    // cortina
    for (const s of [0, 1]) shape(c, c => { const x = s ? jx + jw + 10 : jx - 110; c.moveTo(x, jy - 40); c.lineTo(x + 100, jy - 40); c.quadraticCurveTo(x + 70 + Math.sin(t) * 6, jy + 300, x + 100, jy + jh + 80); c.lineTo(x, jy + jh + 80); c.closePath(); }, mix('#3a5a7a', '#7aa0c0', dia), { lw: 5 });
    // prateleira com livros e fone
    rrect(c, 300, 300, 420, 22, 4, '#a87a4a', { lw: 5 });
    const r = rng(2); let bx = 320; for (let k = 0; k < 9; k++) { const w = 26 + r() * 18, h = 80 + r() * 40; rrect(c, bx, 300 - h, w, h, 3, ['#e2575c', '#2f7fe0', '#f4c430', '#35a868', '#8a5cc7'][k % 5], { lw: 3 }); bx += w + 4; }
    shape(c, c => c.arc(640, 250, 36, Math.PI, 0), null, { lw: 8, stroke: '#2a2a30' }); for (const s of [-1, 1]) rrect(c, 640 + s * 36 - 12, 244, 24, 40, 8, '#2a2a30', { lw: 3 });
    // pôster (desenho de montanha)
    rrect(c, 360, 420, 260, 190, 6, '#f2efe6', { lw: 5 }); poly(c, [[380, 590], [460, 470], [520, 540], [560, 500], [600, 590]], '#5a8ab0', { lw: 4 }); circle(c, 560, 460, 18, '#f4a040', { stroke: null });
    // piso + tapete
    vgrad(c, X0, FL, XW, 900, [[0, mix('#5a4a40', '#c8a882', dia)], [1, mix('#3a3028', '#a88a68', dia)]]);
    for (let x = X0; x < X0 + XW; x += 140) line(c, [[x, FL], [x - 160, FL + 900]], 'rgba(0,0,0,0.1)', 3);
    ellipse(c, 960, FL + 110, 520, 70, mix('#5a4a6a', '#d89a8a', dia), { lw: 5 });
    // raios de sol pela janela
    if (dia > 0.5) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (dia - 0.5) * 0.5; c.fillStyle = '#fff2c0'; c.beginPath(); c.moveTo(jx, jy); c.lineTo(jx + jw, jy); c.lineTo(jx + jw - 500, FL + 300); c.lineTo(jx - 600, FL + 300); c.fill(); c.restore(); }
  });
}
export function cama(c, x = -60, y = FL) { rrect(c, x - 360, y - 330, 40, 330, 8, '#8a5a3a', { lw: 6 }); rrect(c, x - 340, y - 170, 720, 120, 14, '#a87a4a', { lw: 6 }); rrect(c, x - 330, y - 230, 700, 80, 24, '#e8ecf2', { lw: 6 }); rrect(c, x - 300, y - 290, 180, 80, 30, '#f8f8f4', { lw: 5 }); shape(c, c => { c.moveTo(x - 100, y - 236); c.quadraticCurveTo(x + 100, y - 260, x + 370, y - 230); c.lineTo(x + 370, y - 150); c.lineTo(x - 100, y - 150); c.closePath(); }, '#3a6a9a', { lw: 6 }); for (const s of [-1, 1]) rrect(c, x + s * 320 - 14, y - 50, 28, 50, 4, '#6a4a2a', { lw: 4 }); }
export function escrivaninha(c, x, y = FL, t = 0, { lamp = 1, tela = 1, nbx = 0 } = {}) {
  const X = x; x = X + nbx;
  rrect(c, X - 300, y - 300, 600, 30, 6, '#c89a5a', { lw: 6 }); for (const s of [-1, 1]) rrect(c, X + s * 270 - 14, y - 270, 28, 270, 4, '#a87a42', { lw: 5 });
  // notebook
  poly(c, [[x - 150, y - 300], [x - 120, y - 470], [x + 110, y - 470], [x + 140, y - 300]], '#4a4a58', { lw: 5 }); poly(c, [[x - 134, y - 310], [x - 108, y - 456], [x + 98, y - 456], [x + 124, y - 310]], tela > 0 ? '#bfe0ff' : '#2a3040', { lw: 3 });
  if (tela > 0) { for (let k = 0; k < 5; k++) rrect(c, x - 90 + k * 4, y - 430 + k * 24, 140 - k * 14, 10, 4, 'rgba(60,90,140,0.5)', { stroke: null }); glow(c, x, y - 380, 220, '#bfe0ff', 0.35 * tela); }
  rrect(c, x - 170, y - 312, 340, 14, 6, '#5a5a68', { lw: 4 }); x = X;
  // livros e caneca
  rrect(c, x + 170, y - 340, 100, 40, 4, '#e2575c', { lw: 4 }); rrect(c, x + 176, y - 368, 90, 28, 4, '#35a868', { lw: 4 });
  rrect(c, x - 270, y - 360, 50, 60, 8, '#f2efe6', { lw: 4 });
  // abajur
  line(c, [[x - 230, y - 300], [x - 230, y - 470], [x - 160, y - 530]], '#2a2a30', 8); poly(c, [[x - 200, y - 560], [x - 110, y - 520], [x - 150, y - 470], [x - 220, y - 500]], '#f4c430', { lw: 5 });
  if (lamp > 0) { glow(c, x - 150, y - 480, 360, '#ffd880', 0.55 * lamp); }
}
export function cadeira(c, x, y = FL) { rrect(c, x - 90, y - 420, 180, 200, 30, '#3a3a48', { lw: 6 }); rrect(c, x - 110, y - 230, 220, 40, 14, '#4a4a5a', { lw: 6 }); line(c, [[x, y - 190], [x, y - 40]], '#2a2a30', 12); line(c, [[x - 90, y - 10], [x, y - 40], [x + 90, y - 10]], '#2a2a30', 10); }
export function planta(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.32 + Math.sin(t * 1.5 + k) * 0.03; ellipse(c, Math.cos(a) * 90, -60 + Math.sin(a) * 90, 22, 60, '#3a9a5a', { lw: 4 }, a + Math.PI / 2); } rrect(c, -60, -60, 120, 70, 10, '#c86a3a', { lw: 5 }); c.restore(); }

// ---------- cozinha ----------
export function cozinhaC(st, t, { luz = 1 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, mix('#3a4a50', '#e8f0e4', luz)], [1, mix('#4a5a60', '#f2f4ea', luz)]]);
    for (let y = 380; y < 640; y += 40) for (let x = 200; x < 1800; x += 60) rrect(c, x + ((y / 40) % 2) * 30, y, 56, 36, 3, mix('#5a7a80', '#cfe6e0', luz), { lw: 2 });
    for (let k = 0; k < 4; k++) rrect(c, 220 + k * 220, 100, 200, 240, 8, '#e8d8b8', { lw: 5 });
    rrect(c, 1320, 120, 380, 260, 8, '#f2efe6', { lw: 6 }); vgrad(c, 1336, 136, 348, 228, [[0, '#9ad4f4'], [1, '#e0f4fc']]); line(c, [[1510, 136], [1510, 364]], '#f2efe6', 10);
    planta(c, 1420, 400, 0.6, t);
    // bancada
    rrect(c, 140, 640, 1700, 40, 6, '#d8d0c4', { lw: 6 }); rrect(c, 160, 680, 1660, 260, 4, '#c8a878', { lw: 6 });
    for (let k = 0; k < 6; k++) { rrect(c, 180 + k * 276, 700, 256, 220, 6, '#d8b888', { lw: 4 }); circle(c, 300 + k * 276, 760, 8, '#7a5a3a', { stroke: null }); }
    // fogão
    rrect(c, 980, 610, 360, 34, 6, '#2a2a30', { lw: 5 }); for (const dx of [70, 270]) ellipse(c, 980 + dx, 612, 50, 10, '#4a4a52', { lw: 3 });
    vgrad(c, X0, FL, XW, 900, [[0, '#b8a890'], [1, '#988870']]);
    for (let x = X0; x < X0 + XW; x += 110) line(c, [[x, FL], [x, FL + 900]], 'rgba(0,0,0,0.08)', 3);
  });
}
export function panela(c, x, y, t, chiado = 1) { rrect(c, x - 100, y - 70, 200, 70, 12, '#4a4a58', { lw: 5 }); line(c, [[x + 100, y - 50], [x + 200, y - 60]], '#2a2a30', 12); ellipse(c, x, y - 70, 96, 14, '#e8a040', { lw: 3 }); for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; cloud(c, x - 40 + i * 26 + Math.sin(t * 2 + i) * 10, y - 100 - u * 200, 18 + u * 26, `rgba(255,255,255,${0.5 * (1 - u) * chiado})`, { seed: i }); } }
export function tabua(c, x, y, corte = 0) { rrect(c, x - 130, y - 24, 260, 24, 6, '#c8925a', { lw: 4 }); for (let k = 0; k < 5; k++) circle(c, x - 80 + k * 26 + (k < corte * 5 ? 0 : 0), y - 38, 14, k < corte * 5 ? '#e2473a' : '#f07a40', { lw: 3 }); ellipse(c, x + 80, y - 40, 30, 22, '#4aa05a', { lw: 3 }); }

// ---------- parque ----------
export function parque(st, t, { fase = 'dia', folhas = 1 } = {}) {
  const P = ceu(st, t, { fase, base: 640, passaros: 0.8 });
  st.camada(0.6, c => { for (let k = 0; k < 14; k++) { const x = -1200 + k * 320; cloud(c, x, 600 - (k % 3) * 30, 110, mix('#3a7a4a', P.pred[1], 0.35), { seed: k }); } });
  st.mundo(c => {
    vgrad(c, X0, 660, XW, 1200, [[0, mix('#7ac06a', P.hor, 0.15)], [1, '#4a9a4a']]);
    // caminho
    shape(c, c => { c.moveTo(X0, 980); c.quadraticCurveTo(960, 860, X0 + XW, 980); c.lineTo(X0 + XW, 1120); c.quadraticCurveTo(960, 1000, X0, 1120); c.closePath(); }, '#e0c898', { lw: 5 });
    // postes e banco
    for (const x of [-400, 1500, 3200]) { line(c, [[x, 900], [x, 520]], '#2a3a30', 10); rrect(c, x - 26, 490, 52, 40, 10, '#2a3a30', { lw: 4 }); circle(c, x, 520, 12, '#fff2c0', { stroke: null }); }
    bancoP(c, 640, 900);
    // árvores do meio
    for (const x of [-700, 160, 1260, 2300, 3000]) arvoreP(c, x, 880, t);
    // folhas caindo
    if (folhas > 0) { const r = rng(5); for (let i = 0; i < 26; i++) { const x0 = -400 + r() * 2800, sp = 40 + r() * 50, y = ((t * sp + r() * 1200) % 1200) - 100, x = x0 + Math.sin(t * 1.4 + i) * 60; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.globalAlpha = folhas; ellipse(c, 0, 0, 12, 6, ['#e8a040', '#d0603a', '#f0c050'][i % 3], { lw: 2 }); c.restore(); } }
  });
  return P;
}
export function arvoreP(c, x, y, t) { rrect(c, x - 24, y - 260, 48, 270, 10, '#7a5030', { lw: 5 }); for (const [dx, dy, r] of [[-80, -300, 110], [70, -320, 120], [0, -420, 130], [-20, -260, 100]]) circle(c, x + dx + Math.sin(t + dx) * 4, y + dy, r, ['#3a9a4a', '#4aaa54', '#2f8a42', '#46a052'][(dx + 300) % 4], { lw: 5 }); }
export function bancoP(c, x, y) { rrect(c, x - 200, y - 120, 400, 24, 6, '#a86a3a', { lw: 5 }); rrect(c, x - 200, y - 70, 400, 26, 6, '#a86a3a', { lw: 5 }); for (const s of [-1, 1]) { line(c, [[x + s * 170, y - 96], [x + s * 170, y]], '#2a2a30', 10); } }

// ---------- café (interior) ----------
export function cafeDentro(st, t, { fase = 'tarde' } = {}) {
  const P = PAL[fase];
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, '#6a4a3a'], [1, '#8a6a52']]);
    for (let x = X0; x < X0 + XW; x += 60) line(c, [[x, -600], [x, FL]], 'rgba(0,0,0,0.08)', 3);
    // vitrine com a rua
    rrect(c, 900, 120, 1000, 560, 8, '#2a2020', { lw: 8 });
    c.save(); c.beginPath(); c.rect(900, 120, 1000, 560); c.clip(); vgrad(c, 900, 120, 1000, 560, [[0, P.top], [0.7, P.mid], [1, P.hor]]); skyline(c, 860, 600, 1100, t, { noite: P.noite, cor: P.pred[1], seed: 12, escala: 0.9 }); rrect(c, 900, 600, 1000, 100, 0, '#8a8a90', { stroke: null });
    for (let i = 0; i < 3; i++) { const x = ((t * 80 + i * 420) % 1400) + 760; circle(c, x, 590, 26, '#2a2030', { stroke: null }); rrect(c, x - 22, 610, 44, 80, 12, '#2a2030', { stroke: null }); }
    c.restore(); for (const x of [1233, 1566]) line(c, [[x, 120], [x, 680]], '#2a2020', 10);
    // balcão e máquina
    rrect(c, -500, 520, 1200, 40, 6, '#3a2a20', { lw: 6 }); rrect(c, -480, 560, 1160, 380, 4, '#5a3a28', { lw: 6 });
    rrect(c, 180, 360, 220, 160, 14, '#c8c8d0', { lw: 6 }); rrect(c, 220, 400, 140, 60, 6, '#3a3a48', { lw: 4 });
    for (let k = 0; k < 4; k++) rrect(c, -400 + k * 110, 200, 80, 120, 6, '#f2e6c8', { lw: 4 });
    // luminárias pendentes
    for (const x of [300, 1100, 1700]) { line(c, [[x, -400], [x, 60]], '#1a1a1e', 4); poly(c, [[x - 60, 120], [x - 30, 60], [x + 30, 60], [x + 60, 120]], '#2a2a30', { lw: 4 }); glow(c, x, 130, 260, '#ffd890', 0.55); }
    vgrad(c, X0, FL, XW, 900, [[0, '#a87a52'], [1, '#86603e']]);
    for (let x = X0; x < X0 + XW; x += 200) line(c, [[x, FL], [x - 100, FL + 900]], 'rgba(0,0,0,0.12)', 3);
  });
}
export function mesaCafe(c, x, y = FL) { ellipse(c, x, y - 260, 200, 30, '#f2efe6', { lw: 5 }); rrect(c, x - 12, y - 240, 24, 230, 4, '#2a2a30', { lw: 4 }); ellipse(c, x, y - 6, 90, 14, '#2a2a30', { lw: 4 }); }
export function xicara(c, x, y, t, vapor = 1) { rrect(c, x - 24, y - 46, 48, 46, 10, '#f2f2ec', { lw: 4 }); shape(c, c => c.arc(x + 28, y - 24, 11, -1.3, 1.3), null, { lw: 5 }); ellipse(c, x, y + 2, 40, 8, '#f2f2ec', { lw: 3 }); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; line(c, [[x - 6 + i * 12, y - 52 - u * 40], [x - 2 + i * 12 + Math.sin(t * 3 + i) * 5, y - 68 - u * 40]], '#ffffff', 4, (1 - u) * vapor); } }

// ---------- quarto escuro do isolamento (chuva na janela) ----------
export function quartoEscuro(st, t, { luzCel = 0 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, '#1a1e2a'], [1, '#262a36']]);
    const jx = 1100, jy = 180, jw = 520, jh = 500;
    rrect(c, jx - 14, jy - 14, jw + 28, jh + 28, 8, '#3a3e4a', { lw: 6 });
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip(); vgrad(c, jx, jy, jw, jh, [[0, '#3a4250'], [1, '#5a6270']]); skyline(c, jx - 40, jy + jh, jw + 80, t, { noite: 0.3, cor: '#2a2e38', seed: 14, escala: 0.8 });
    c.strokeStyle = 'rgba(200,215,240,0.55)'; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const r = rng(i + 3), x = jx + r() * jw, y = jy + ((r() * jh + t * 1000) % jh); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 28); c.stroke(); }
    for (let i = 0; i < 12; i++) { const r = rng(i + 50), x = jx + r() * jw, y = jy + ((r() * jh + t * (40 + r() * 40)) % jh); ellipse(c, x, y, 5, 8, 'rgba(220,230,250,0.5)', { stroke: null }); }
    c.restore();
    // persiana meio fechada
    for (let k = 0; k < 9; k++) rrect(c, jx - 10, jy + k * 30, jw + 20, 18, 3, '#4a4e5a', { lw: 2 });
    // pilhas de coisas
    rrect(c, 260, 760, 300, 180, 6, '#3a3a44', { lw: 5 }); for (let k = 0; k < 4; k++) rrect(c, 280 + k * 20, 700 - k * 16, 160, 40, 4, ['#4a4a5a', '#5a4a4a', '#4a5a5a'][k % 3], { lw: 3 });
    vgrad(c, X0, FL, XW, 900, [[0, '#2a2a30'], [1, '#1a1a20']]);
    if (luzCel > 0) glow(c, 960, 700, 300, '#bfe0ff', 0.4 * luzCel);
  });
}

// ---------- prédio em corte (várias janelas, interiores) ----------
export function predioFachada(c, x, y, cols, rows, t, { cw = 300, ch = 240, luzes = [] } = {}) {
  rrect(c, x - 30, y - 40, cols * cw + 60, rows * ch + 80, 6, '#8a7a7a', { lw: 6 });
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const k = j * cols + i, L = luzes[k] ?? 0.4; const wx = x + i * cw + 20, wy = y + j * ch + 20; rrect(c, wx, wy, cw - 40, ch - 60, 4, mix('#1a1e2a', '#ffd890', L), { lw: 5 }); rrect(c, wx - 8, wy + ch - 64, cw - 24, 14, 3, '#6a5a5a', { lw: 3 }); }
}

// ---------- tela do feed ----------
export function feed(c, x, y, s, t, rolagem, posts, post) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -230, -440, 460, 880, 46, '#16161c', { lw: 6 });
  c.save(); c.beginPath(); c.roundRect(-210, -410, 420, 820, 30); c.clip(); c.fillStyle = '#f2f2f6'; c.fillRect(-210, -410, 420, 820);
  posts.forEach((p, i) => post(c, 0, -170 + i * 500 - rolagem, 380, p.tipo, { nome: p.nome, texto: p.texto, curtidas: p.curtidas }));
  c.restore(); rrect(c, -50, -430, 100, 14, 7, '#2a2a30', { stroke: null });
  c.restore();
}

// ---------- sala de jantar da família ----------
export function salaJantar(st, t) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, '#e8c898'], [1, '#f2dcb0']]);
    for (let x = X0; x < X0 + XW; x += 90) line(c, [[x, 0], [x, FL]], 'rgba(160,110,60,0.12)', 6);
    rrect(c, 300, 180, 240, 300, 8, '#8a5a3a', { lw: 6 }); rrect(c, 320, 200, 200, 260, 4, '#f6e2b0', { stroke: null }); circle(c, 420, 300, 46, '#e8b892', { lw: 4 }); circle(c, 380, 380, 30, '#c8906a', { lw: 3 }); circle(c, 460, 380, 30, '#d9a37a', { lw: 3 });
    rrect(c, 1400, 160, 420, 360, 8, '#f2efe6', { lw: 6 }); vgrad(c, 1416, 176, 388, 328, [[0, '#3a3a78'], [0.7, '#e0708a'], [1, '#ffc070']]); line(c, [[1610, 176], [1610, 504]], '#f2efe6', 10);
    line(c, [[960, -400], [960, 120]], '#2a2a30', 4); poly(c, [[860, 200], [920, 120], [1000, 120], [1060, 200]], '#c8443a', { lw: 5 }); glow(c, 960, 220, 420, '#ffd890', 0.6);
    vgrad(c, X0, FL, XW, 900, [[0, '#a8784a'], [1, '#86603a']]);
  });
}
export function mesaJantar(c, x, y, t) { rrect(c, x - 520, y, 1040, 30, 8, '#a86a3a', { lw: 6 }); rrect(c, x - 500, y + 30, 1000, 22, 4, '#f2efe6', { lw: 4 }); for (const s of [-1, 1]) rrect(c, x + s * 460 - 16, y + 50, 32, 260, 4, '#7a4a2a', { lw: 5 }); for (const dx of [-360, -120, 120, 360]) { ellipse(c, x + dx, y - 6, 80, 16, '#f2f2ec', { lw: 4 }); } ellipse(c, x, y - 30, 120, 40, '#e8a040', { lw: 5 }); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; line(c, [[x - 30 + i * 30, y - 70 - u * 60], [x - 24 + i * 30 + Math.sin(t * 3 + i) * 6, y - 96 - u * 60]], '#ffffff', 4, 1 - u); } }

// ---------- rua da cidade (fim de tarde) ----------
export function ruaCidade(st, t, { fase = 'tarde' } = {}) {
  const P = ceu(st, t, { fase, base: 560 });
  st.mundo(c => {
    const r = rng(21); let x = -1600; while (x < 3600) { const w = 300 + r() * 160, h = 380 + r() * 260, cor = ['#e8c0a0', '#c8d0d8', '#e0b0a0', '#d8d0a8'][Math.floor(r() * 4)]; rrect(c, x, 880 - h, w, h, 4, mix(cor, P.pred[0], 0.25), { lw: 6 }); for (let yy = 880 - h + 40; yy < 760; yy += 100) for (let xx = x + 30; xx < x + w - 60; xx += 90) rrect(c, xx, yy, 56, 66, 4, mix('#bfe0f0', '#ffd890', P.noite + 0.2), { lw: 3 }); rrect(c, x + w / 2 - 50, 760, 100, 120, 4, '#5a3a2a', { lw: 4 }); x += w; }
    rrect(c, -1600, 880, 5200, 70, 0, '#c8c0b8', { lw: 5 }); vgrad(c, -1600, 950, 5200, 900, [[0, '#5a5a66'], [1, '#44444e']]);
    for (let x = -1600; x < 3600; x += 260) rrect(c, x, 1020, 140, 12, 4, '#f2f2ea', { stroke: null });
    for (const x of [-200, 900, 2000, 3100]) { arvoreP(c, x, 900, t); }
  });
  return P;
}

// ---------- efeitos de cor ----------
export function frio(st, a = 1) { if (a <= 0.01) return; const c = st.c, W = 1920, H = 1080; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.55 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.3 * a; c.fillStyle = '#7a8ab8'; c.fillRect(0, 0, W, H); c.restore(); }
export function memoria(st, a = 1) { if (a <= 0.01) return; const c = st.c, W = 1920, H = 1080; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.45 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.5 * a; c.fillStyle = '#d8a060'; c.fillRect(0, 0, W, H); c.restore(); const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(255,230,190,0)'); g.addColorStop(1, `rgba(255,230,190,${0.75 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function quente(st, a = 1) { if (a <= 0.01) return; const c = st.c, W = 1920, H = 1080; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.35 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
// bateria social (ícone, sem texto)
export function bateria(c, x, y, s, nivel, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -70, -34, 140, 68, 14, '#f2f2ec', { lw: 6 }); rrect(c, 70, -14, 14, 28, 4, '#f2f2ec', { lw: 4 }); const cor = nivel > 0.6 ? '#35c068' : nivel > 0.3 ? '#f4c430' : '#e2473a'; const n = Math.ceil(clamp(nivel) * 4 - 0.001); for (let k = 0; k < 4; k++) rrect(c, -58 + k * 30, -22, 24, 44, 5, k < n ? cor : 'rgba(0,0,0,0.12)', { stroke: null }); if (nivel < 0.3 && Math.sin(t * 8) > 0) glow(c, 0, 0, 120, '#e2473a', 0.4); c.restore(); }
// notas musicais
export function notas(c, x, y, t, a = 1, cor = '#ffffff') { if (a <= 0.01) return; for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i / 4) % 1, xx = x + Math.sin(u * 6 + i) * 40 + i * 20, yy = y - u * 220; c.save(); c.globalAlpha = a * Math.sin(u * Math.PI); ellipse(c, xx, yy, 12, 9, cor, { lw: 3 }, -0.4); line(c, [[xx + 10, yy - 2], [xx + 10, yy - 46]], cor, 4); if (i % 2) line(c, [[xx + 10, yy - 46], [xx + 28, yy - 38]], cor, 4); c.restore(); } }
// coração/batimento (ícone)
export function coracao(c, x, y, s, fill = '#e2475a', a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); shape(c, c => { c.moveTo(0, 30); c.bezierCurveTo(-60, -10, -40, -60, 0, -30); c.bezierCurveTo(40, -60, 60, -10, 0, 30); }, fill, { lw: 5 }); c.restore(); }
// balão de pensamento simples com conteúdo desenhado
export function pensamento(c, x, y, r, a, fn, dx = -1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let k = 0; k < 3; k++) circle(c, x - dx * (r * 0.9 + k * 26), y + r * 0.9 + k * 30, 10 + (2 - k) * 7, '#ffffff', { lw: 4 }); cloud(c, x, y, r * 0.6, '#ffffff', { stroke: '#2b1f2a', lw: 5, seed: 4 }); c.save(); c.translate(x, y); fn(c); c.restore(); c.restore(); }
