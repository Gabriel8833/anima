// "Respiração na corrida" — pista de corrida no parque (dia ↔ pôr do sol), com camadas infinitas em paralaxe,
// e os objetos explicativos: pulmões de gravata com malas, coração acelerado, velocímetro, diagrama das vias aéreas.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, limb } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920;
export const PISO = 1600;                 // linha dos pés na pista
const BORDA = 1470, BORDA2 = 1740;        // limites da pista

// faixa de x do mundo visível numa camada de paralaxe p
function faixa(st, p, m = 600) {
  const k = st.cam, z = 1 + (k.zoom - 1) * p, xc = 540 + (k.x - 540) * p, h = 540 / z + m;
  return [xc - h, xc + h];
}
const cor = (a, b, u) => mix(a, b, clamp(u));

// ---------- céu ----------
function ceu(st, t, por) {
  st.camada(0, c => {
    vgrad(c, -300, -300, 1700, 2500, [[0, cor('#3f86d8', '#2e2a62', por)], [0.45, cor('#6eaee8', '#8a3f78', por)], [0.72, cor('#b4dcf4', '#e8704a', por)], [1, cor('#f6ead0', '#ffc46a', por)]]);
    // sol
    const sx = lerp(900, 380, por), sy = lerp(160, 520, por), sr = lerp(70, 130, por);
    glow(c, sx, sy, lerp(700, 1300, por), cor('#fff2c8', '#ff9a40', por), lerp(0.55, 0.85, por));
    circle(c, sx, sy, sr, cor('#fffbea', '#ffe08a', por), { stroke: null });
    glow(c, sx, sy, sr * 1.6, '#ffffff', lerp(0.5, 0.35, por));
    // nuvens alongadas
    const r = rng(8);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 640 + r() * 300 + t * 12) % 5200) - 1800, y = 100 + r() * 800, w = 220 + r() * 220;
      const base = cor('#ffffff', '#ff9a8a', por), somb = cor('#c4d4ea', '#7a3a6a', por);
      c.save(); c.globalAlpha = lerp(0.85, 0.75, por);
      ellipse(c, x, y + 14, w, 34, somb, { stroke: null }); ellipse(c, x - 30, y, w * 0.8, 40, base, { stroke: null }); ellipse(c, x + w * 0.35, y - 18, w * 0.42, 34, base, { stroke: null });
      c.restore();
    }
  });
}
// ---------- prédios distantes ----------
function cidade(c, x0, x1, por) {
  const y = 1300;
  for (let i = Math.floor(x0 / 300) - 1; i < x1 / 300 + 1; i++) {
    const r = rng(1000 + i * 7), x = i * 300 + r() * 60, w = 200 + r() * 120, h = 380 + r() * 620, lado = 40 + r() * 30;
    const base = ['#d8c8b8', '#c4d0dc', '#e4d4b8', '#cdbcc8', '#b8c8c8'][((i % 5) + 5) % 5];
    const cb = cor(base, mix('#3a2a5a', base, 0.25), por);
    poly(c, [[x + w, y - h], [x + w + lado, y - h + 20], [x + w + lado, y], [x + w, y]], mix(cb, '#1a1430', 0.35), { stroke: null });
    rrect(c, x, y - h, w, h + 10, 0, cb, { stroke: null });
    vgrad(c, x, y - h, w, h, [[0, por > 0.5 ? 'rgba(255,170,90,0.35)' : 'rgba(255,240,210,0.3)'], [1, 'rgba(0,0,0,0)']]);
    for (let yy = y - h + 36; yy < y - 50; yy += 70) for (let k = 0; k < 3; k++) { const acesa = r() < 0.12 + por * 0.35; rrect(c, x + 20 + k * (w - 40) / 3, yy, (w - 70) / 3, 36, 3, acesa ? (por > 0.4 ? '#ffd48a' : '#fff4c8') : (por > 0.5 ? 'rgba(40,30,70,0.6)' : 'rgba(80,100,140,0.45)'), { stroke: null }); }
  }
}
// ---------- árvores e postes ----------
function arvore(c, x, y, s, seed, por) {
  const r = rng(seed);
  shape(c, cc => { cc.moveTo(x - 16 * s, y); cc.quadraticCurveTo(x - 8 * s, y - 200 * s, x - 20 * s, y - 340 * s); cc.lineTo(x + 18 * s, y - 340 * s); cc.quadraticCurveTo(x + 10 * s, y - 200 * s, x + 18 * s, y); cc.closePath(); }, cor('#6a4a3a', '#3a2430', por), { stroke: null });
  const tufos = []; for (let i = 0; i < 15; i++) { const a = r() * TAU, d = r() * 140 * s; tufos.push([x + Math.cos(a) * d * 1.2, y - 400 * s + Math.sin(a) * d * 0.8, (58 + r() * 48) * s, r()]); }
  const p = [cor('#3a7038', '#3a2a48', por), cor('#62a046', '#6a4a52', por), cor('#a2d468', '#e89a5a', por)];
  for (const [bx, by, br] of tufos) circle(c, bx + 10 * s, by + 14 * s, br, p[0], { stroke: null });
  for (const [bx, by, br] of tufos) circle(c, bx - 4 * s, by - 2 * s, br * 0.86, p[1], { stroke: null });
  for (const [bx, by, br, q] of tufos) if (q > 0.45) circle(c, bx + (por > 0.5 ? 18 : -16) * s, by - 16 * s, br * 0.5, p[2], { stroke: null });
}
function poste(c, x, y, por) {
  rrect(c, x - 9, y - 640, 18, 640, 6, cor('#4a5266', '#2a2438', por), { lw: 5 });
  shape(c, cc => { cc.moveTo(x, y - 630); cc.quadraticCurveTo(x + 8, y - 700, x + 90, y - 690); }, null, { stroke: cor('#4a5266', '#2a2438', por), lw: 12 });
  rrect(c, x + 60, y - 700, 70, 22, 8, cor('#3a4254', '#2a2438', por), { lw: 4 });
  if (por > 0.5) { glow(c, x + 95, y - 670, 160, '#ffd08a', (por - 0.5) * 1.2); circle(c, x + 95, y - 676, 12, '#fff2c8', { stroke: null }); }
}
function banco(c, x, y, por) {
  const m = cor('#c07a3a', '#7a3a3a', por);
  rrect(c, x - 120, y - 140, 240, 20, 6, m, { lw: 5 }); rrect(c, x - 120, y - 104, 240, 20, 6, m, { lw: 5 });
  rrect(c, x - 130, y - 66, 260, 22, 6, mix(m, '#ffffff', 0.12), { lw: 5 });
  for (const s of [-1, 1]) rrect(c, x + s * 100 - 7, y - 140, 14, 140, 4, '#3a3a44', { lw: 4 });
}
// ---------- pista ----------
function pista(c, x0, x1, t, por) {
  // grama do fundo
  vgrad(c, x0, 1290, x1 - x0, BORDA - 1290 + 20, [[0, cor('#5a9a44', '#4a4a3a', por)], [1, cor('#7ab856', '#8a6a3a', por)]]);
  const r0 = rng(3); for (let i = 0; i < 90; i++) { const x = x0 + r0() * (x1 - x0), y = 1320 + r0() * 140; line(c, [[x, y], [x + 4, y - 16]], cor('#4a8a3a', '#5a4a3a', por), 4); }
  // meio-fio do fundo
  rrect(c, x0, BORDA - 10, x1 - x0, 20, 0, cor('#e4ddd0', '#d8a890', por), { stroke: null });
  // pista (terracota) com faixas
  vgrad(c, x0, BORDA + 10, x1 - x0, BORDA2 - BORDA - 10, [[0, cor('#c25c44', '#a24a4a', por)], [1, cor('#d8735a', '#d0704a', por)]]);
  const r = rng(11); for (let i = 0; i < (x1 - x0) / 9; i++) { const x = x0 + r() * (x1 - x0), y = BORDA + 20 + r() * (BORDA2 - BORDA - 30); ellipse(c, x, y, 3 + r() * 3, 2, r() < 0.5 ? 'rgba(255,220,200,0.25)' : 'rgba(60,20,20,0.18)', { stroke: null }); }
  for (const y of [BORDA + 40, PISO + 70]) rrect(c, x0, y, x1 - x0, 7, 0, 'rgba(255,250,240,0.85)', { stroke: null });
  // reflexo de luz na pista
  vgrad(c, x0, BORDA + 10, x1 - x0, 90, [[0, por > 0.5 ? 'rgba(255,190,110,0.25)' : 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]);
  // borda da frente e grama
  rrect(c, x0, BORDA2, x1 - x0, 22, 0, cor('#e4ddd0', '#d8a890', por), { stroke: null });
  vgrad(c, x0, BORDA2 + 22, x1 - x0, 700, [[0, cor('#6aac4a', '#7a6a3a', por)], [1, cor('#3f7a34', '#3a3028', por)]]);
}
function primeiroPlano(st, t, desf, por) {
  const [x0, x1] = faixa(st, 1.35, 900);
  camadaDesf(st, 1.35, 9 * desf, c => {
    for (let i = Math.floor(x0 / 360); i < x1 / 360; i++) {
      const r = rng(500 + i), x = i * 360 + r() * 140, y = 2010 + r() * 70;
      for (let k = 0; k < 8; k++) { const a = -Math.PI / 2 + (k - 3.5) * 0.2 + Math.sin(t * 1.3 + i) * 0.05; line(c, [[x + k * 9, y], [x + k * 9 + Math.cos(a) * 150, y + Math.sin(a) * (120 + r() * 70)]], k % 2 ? cor('#4a8a34', '#4a3a2a', por) : cor('#8ac850', '#c88a4a', por), 13); }
    }
  });
}
// cenário completo. por: 0 dia → 1 pôr do sol. extra(c) desenha no plano da pista (personagens).
export function parque(st, t, { por = 0, desf = 1, extra = null, frente = true, fundoExtra = null, tc = null } = {}) {
  ceu(st, tc ?? t, por);
  { const [x0, x1] = faixa(st, 0.15, 1400); camadaDesf(st, 0.15, 8 * desf, c => cidade(c, x0, x1, por)); }
  { const [x0, x1] = faixa(st, 0.45, 900); camadaDesf(st, 0.45, 4.5 * desf, c => {
    for (let i = Math.floor(x0 / 420); i < x1 / 420 + 1; i++) { const r = rng(200 + i); arvore(c, i * 420 + r() * 120, 1330, 1.05 + r() * 0.3, 300 + i, por); }
    for (let i = Math.floor(x0 / 1500); i < x1 / 1500 + 1; i++) poste(c, i * 1500 + 700, 1340, por);
    fundoExtra?.(c);
  }); }
  const [x0, x1] = faixa(st, 1, 700);
  st.mundo(c => {
    pista(c, x0, x1, t, por);
    for (let i = Math.floor(x0 / 2600); i < x1 / 2600 + 1; i++) banco(c, i * 2600 + 1900, BORDA - 6, por);
    extra?.(c);
  });
  if (frente) primeiroPlano(st, t, desf, por);
}
// poeirinha no pé quando pisa
export function poeiraPe(c, x, y, dt, s = 1) {
  if (dt < 0 || dt > 0.45) return; const u = dt / 0.45;
  for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5) * Math.PI; c.save(); c.globalAlpha = (1 - u) * 0.6; circle(c, x + Math.cos(a) * 60 * u * s, y + Math.sin(a) * 26 * u * s - 6, (8 + 12 * u) * s, '#f0d8c8', { stroke: null }); c.restore(); }
}
// linhas de velocidade
export function linhasVel(c, x, y, n, comp, t, a = 1, dir = -1, esp = 46) {
  c.save(); c.globalAlpha = a;
  for (let i = 0; i < n; i++) { const r = rng(i + 40), off = ((t * 3 + r()) % 1) * comp * 0.6, yy = y + (i - n / 2) * esp + r() * 20; line(c, [[x + dir * (60 + off), yy], [x + dir * (60 + off + comp * (0.4 + r() * 0.6)), yy]], 'rgba(255,255,255,0.85)', 5 + r() * 4); }
  c.restore();
}

// ================== PULMÕES (com gravata, mala e pernas) ==================
const ROSA = '#f2919e', ROSA_C = '#ffc2ca', ROSA_E = '#c85a6e';
function lobo(c) {   // lobo direito (espelhe com scale(-1,1) para o esquerdo); origem no centro
  c.moveTo(-6, -128); c.bezierCurveTo(60, -140, 96, -40, 92, 40); c.bezierCurveTo(90, 110, 60, 140, 10, 132);
  c.bezierCurveTo(-30, 128, -44, 110, -40, 80); c.bezierCurveTo(-20, 60, -22, 30, -30, 10); c.bezierCurveTo(-38, -40, -40, -110, -6, -128); c.closePath();
}
export function gravata(c, x, y, s = 1, cor1 = '#2a3a8a', cor2 = '#f4c430', balanco = 0, frouxa = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(balanco + frouxa * 0.25);
  poly(c, [[-12, -8], [12, -8], [8, 10], [-8, 10]], cor1, { lw: 3 });
  shape(c, cc => { cc.moveTo(-8, 10); cc.lineTo(8, 10); cc.lineTo(16, 96); cc.lineTo(0, 118); cc.lineTo(-16, 96); cc.closePath(); }, cor1, { lw: 3 });
  c.save(); c.beginPath(); c.moveTo(-8, 10); c.lineTo(8, 10); c.lineTo(16, 96); c.lineTo(0, 118); c.lineTo(-16, 96); c.closePath(); c.clip();
  for (let k = 0; k < 6; k++) line(c, [[-30, 10 + k * 22], [30, -10 + k * 22]], cor2, 5); c.restore();
  if (frouxa > 0) line(c, [[-14, -10], [-30, -24]], '#f6f2ea', 4);
  c.restore();
}
export function mala(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shape(c, cc => cc.roundRect(-14, -16, 28, 18, 7), null, { stroke: '#5a3a22', lw: 6 });
  rrect(c, -48, 0, 96, 66, 10, '#9a6234', { lw: 4 });
  rrect(c, -48, 26, 96, 8, 0, '#7a4a24', { stroke: null });
  for (const k of [-1, 1]) rrect(c, k * 30 - 6, -2, 12, 70, 3, '#5a3a22', { stroke: null });
  line(c, [[-44, 6], [-10, 6]], 'rgba(255,255,255,0.25)', 3);
  c.restore();
}
// um pulmão (lado -1 esquerdo da tela, 1 direito). infla: 0.8..1.25. anda: fase da caminhada (null = parado)
export function pulmao(c, x, y, s, t, { lado = 1, infla = 1, exp = 'serio', olhar = [0, 0], gravataK = 1, malaK = 0, anda = null, pernas = 0, suor = 0, boca = null, aponta = 0, frouxa = 0, piscar = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = anda != null ? -Math.abs(Math.sin(anda)) * 10 : 0; c.translate(0, bob);
  // pernas
  if (pernas > 0) for (const k of [-1, 1]) {
    const ph = anda != null ? Math.sin(anda + (k > 0 ? Math.PI : 0)) : 0;
    const fx = k * 22 + ph * 26, fy = 230 - Math.max(0, -Math.cos(anda ?? 0) * k) * 0;
    limb(c, [[k * 22, 118], [fx * 0.9, 176], [fx, fy - Math.max(0, ph) * 14]], 10, ROSA_E, { lw: 4 });
    ellipse(c, fx + 10, fy - Math.max(0, ph) * 14 + 2, 20, 9, '#1a1a20', { lw: 3 });
  }
  c.save(); c.scale(lado * infla, infla);
  shape(c, lobo, ROSA, { lw: 6 });
  c.save(); c.beginPath(); lobo(c); c.clip();
  ellipse(c, 30, -60, 30, 60, ROSA_C, { stroke: null, alpha: 0.7 }, -0.3);
  ellipse(c, -20, 100, 120, 50, 'rgba(160,50,80,0.25)', { stroke: null });
  for (const [a, b] of [[[-10, -90], [20, -20]], [[20, -20], [50, 40]], [[20, -20], [-4, 60]], [[50, 40], [40, 100]]]) line(c, [a, b], 'rgba(170,60,90,0.45)', 5);
  c.restore();
  c.restore();
  // rosto (sempre "de frente", sem espelhar o texto do rosto)
  const fx = lado * 30 + olhar[0] * 5, fy = -20 + olhar[1] * 4;
  for (const k of [-1, 1]) {
    const ex = fx + k * 18;
    if (piscar > 0.5) { line(c, [[ex - 9, fy], [ex + 9, fy]], OUT, 4); continue; }
    ellipse(c, ex, fy, 11, 13, '#ffffff', { lw: 3.5 });
    circle(c, ex + olhar[0] * 4, fy + olhar[1] * 4, 5.5, '#1a1014', { stroke: null });
    let a = 0, dy = 0; if (exp === 'raiva' || exp === 'serio') a = k * (exp === 'raiva' ? 0.45 : 0.2); if (exp === 'cansado') { a = -k * 0.35; dy = -4; } if (exp === 'feliz') dy = -6;
    c.save(); c.translate(ex, fy - 20 + dy); c.rotate(a); line(c, [[-10, 0], [10, 0]], OUT, 5); c.restore();
  }
  const bm = boca ?? (exp === 'feliz' ? 'sorriso' : exp === 'cansado' ? 'aberta' : 'reta');
  const my = fy + 30;
  if (bm === 'sorriso') shape(c, cc => { cc.moveTo(fx - 12, my - 2); cc.quadraticCurveTo(fx, my + 10, fx + 12, my - 2); }, null, { lw: 4 });
  else if (bm === 'reta') line(c, [[fx - 8, my], [fx + 8, my]], OUT, 4);
  else if (bm === 'bufa') { shape(c, cc => { cc.moveTo(fx - 10, my + 4); cc.quadraticCurveTo(fx, my - 6, fx + 10, my + 4); }, null, { lw: 4 }); }
  else ellipse(c, fx, my + 3, bm === 'grito' ? 12 : 8, bm === 'grito' ? 14 : 9, '#8e1f2a', { lw: 3.5 });
  if (suor > 0) { c.save(); c.globalAlpha = suor; for (const k of [0, 1]) { const u = (t * 1.6 + k * 0.5) % 1; shape(c, cc => { const sx = lado * 96 - k * lado * 40, sy = -70 + u * 80; cc.moveTo(sx, sy - 12); cc.quadraticCurveTo(sx + 9, sy + 4, sx, sy + 7); cc.quadraticCurveTo(sx - 9, sy + 4, sx, sy - 12); }, '#8fd8ff', { lw: 3 }); } c.restore(); }
  // gravata
  if (gravataK > 0) gravata(c, lado * 8, -112, 0.8 * gravataK, '#2a3a8a', '#f4c430', anda != null ? Math.sin(anda) * 0.15 : Math.sin(t * 2) * 0.04, frouxa);
  // braço com mala / apontando
  if (malaK > 0) { const hx = lado * 118, hy = 70 + (anda != null ? Math.sin(anda) * 6 : 0); line(c, [[lado * 82, 20], [lado * 106, 50], [hx, hy]], ROSA_E, 8); mala(c, hx, hy + 14, 0.8 * malaK, (anda != null ? Math.sin(anda) * 0.1 : 0)); }
  if (aponta > 0) { const ang = lerp(0.9, -0.3, aponta); const ex = -lado * 70, ey = 10; const hx = ex - lado * Math.cos(ang) * 90, hy = ey - Math.sin(ang) * 90; line(c, [[ex, ey], [hx, hy]], ROSA_E, 8); circle(c, hx, hy, 9, ROSA, { lw: 3 }); line(c, [[hx, hy], [hx - lado * 18 * Math.cos(ang), hy - 18 * Math.sin(ang)]], ROSA_E, 5); }
  c.restore();
}
// traqueia + brônquios ligando os dois lobos (dentro do peito)
export function traqueia(c, x, y, s, gx = 115) {
  c.save(); c.translate(x, y); c.scale(s, s);
  limb(c, [[0, -230], [0, -120]], 26, '#f0d8dc', { lw: 5 });
  for (let k = 0; k < 6; k++) line(c, [[-11, -220 + k * 18], [11, -220 + k * 18]], 'rgba(160,110,120,0.6)', 3);
  for (const k of [-1, 1]) limb(c, [[0, -122], [k * 40, -96], [k * gx * 0.55, -70]], 18, '#f0d8dc', { lw: 5 });
  c.restore();
}

// ================== CORAÇÃO ==================
function coracaoForma(c) { c.moveTo(0, 60); c.bezierCurveTo(-110, -10, -80, -110, -2, -70); c.bezierCurveTo(80, -110, 110, -10, 0, 60); c.closePath(); }
export function coracao(c, x, y, s, t, { bpm = 80, exp = 'normal', suor = 0, linhas = 0 } = {}) {
  const ph = (t * bpm / 60) % 1, pulso = ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) : ph > 0.22 && ph < 0.34 ? 0.55 * Math.sin((ph - 0.22) / 0.12 * Math.PI) : 0;
  const k = 1 + 0.16 * pulso;
  if (linhas > 0) { c.save(); c.globalAlpha = linhas * (0.4 + 0.6 * pulso); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3; line(c, [[x + Math.cos(a) * 130 * s, y + Math.sin(a) * 120 * s], [x + Math.cos(a) * (180 + 40 * pulso) * s, y + Math.sin(a) * (170 + 40 * pulso) * s]], '#fff0f0', 7 * s); } c.restore(); }
  glow(c, x, y, 200 * s, '#ff4a5a', 0.35 + 0.4 * pulso);
  c.save(); c.translate(x, y); c.scale(s * k, s * k);
  shape(c, coracaoForma, '#e2323e', { lw: 6 });
  c.save(); c.beginPath(); coracaoForma(c); c.clip(); ellipse(c, -40, -56, 26, 16, 'rgba(255,255,255,0.45)', { stroke: null }, -0.5); ellipse(c, 30, 40, 90, 40, 'rgba(120,0,20,0.3)', { stroke: null }); c.restore();
  // aorta
  limb(c, [[10, -66], [14, -110], [44, -116]], 20, '#d02a38', { lw: 5 });
  const olhoT = exp === 'panico' ? 1.3 : 1;
  for (const q of [-1, 1]) { ellipse(c, q * 24, -20, 12 * olhoT, 14 * olhoT, '#ffffff', { lw: 3.5 }); circle(c, q * 24, -18, exp === 'panico' ? 4 : 6, '#1a1014', { stroke: null }); c.save(); c.translate(q * 24, -42); c.rotate(exp === 'panico' ? -q * 0.35 : 0); line(c, [[-10, 0], [10, 0]], OUT, 5); c.restore(); }
  if (exp === 'panico') ellipse(c, 0, 18, 12, 14, '#5a0a14', { lw: 3.5 }); else shape(c, cc => { cc.moveTo(-12, 12); cc.quadraticCurveTo(0, 22, 12, 12); }, null, { lw: 4 });
  if (suor > 0) { c.save(); c.globalAlpha = suor; for (const q of [-1, 1]) { const u = (t * 2 + (q + 1) * 0.3) % 1; shape(c, cc => { const sx = q * 84, sy = -60 + u * 60; cc.moveTo(sx, sy - 14); cc.quadraticCurveTo(sx + 10, sy + 4, sx, sy + 8); cc.quadraticCurveTo(sx - 10, sy + 4, sx, sy - 14); }, '#8fd8ff', { lw: 3 }); } c.restore(); }
  c.restore();
}

// ================== VELOCÍMETRO (sem números) ==================
// val 0..1; zona confortável = verde (até ~0.48), amarelo, vermelho (acima de 0.7)
export function velocimetro(c, x, y, r, val, t, { tremor = 0, fumaca = 0, marca = 0.45 } = {}) {
  const A0 = Math.PI * 0.82, A1 = Math.PI * 2.18, ang = v => lerp(A0, A1, clamp(v, -0.05, 1.08));
  c.save(); c.translate(x, y);
  circle(c, 0, 10, r * 1.12, 'rgba(0,0,0,0.35)', { stroke: null });
  circle(c, 0, 0, r * 1.1, '#2a2e3a', { lw: 7 });
  circle(c, 0, 0, r * 0.98, '#141820', { stroke: '#4a5262', lw: 4 });
  const zonas = [[0, 0.48, '#3ad06a'], [0.48, 0.7, '#f4c430'], [0.7, 1, '#ff3a3a']];
  for (const [a, b, col] of zonas) { c.save(); c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = r * 0.16; c.beginPath(); c.arc(0, 0, r * 0.8, ang(a), ang(b)); c.stroke(); c.restore(); }
  if (val > 0.7) glow(c, 0, 0, r * 1.1, '#ff2a2a', clamp((val - 0.7) * 3) * (0.5 + 0.3 * Math.sin(t * 20)));
  for (let i = 0; i <= 20; i++) { const a = ang(i / 20), l = i % 5 ? 0.08 : 0.15; line(c, [[Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62], [Math.cos(a) * r * (0.62 - l), Math.sin(a) * r * (0.62 - l)]], '#e8e8f0', i % 5 ? 3 : 6); }
  // marcador do ritmo confortável (triângulo)
  { const a = ang(marca); poly(c, [[Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96], [Math.cos(a + 0.08) * r * 1.08, Math.sin(a + 0.08) * r * 1.08], [Math.cos(a - 0.08) * r * 1.08, Math.sin(a - 0.08) * r * 1.08]], '#ffffff', { lw: 3 }); }
  const v = val + (tremor ? Math.sin(t * 47) * 0.02 * tremor + Math.sin(t * 31) * 0.015 * tremor : 0), a = ang(v);
  c.save(); c.rotate(a); shape(c, cc => { cc.moveTo(-r * 0.12, -7); cc.lineTo(r * 0.78, 0); cc.lineTo(-r * 0.12, 7); cc.closePath(); }, '#ff5a3a', { lw: 3 }); c.restore();
  circle(c, 0, 0, r * 0.1, '#e8e8f0', { lw: 4 });
  // vidro
  c.save(); c.beginPath(); c.arc(0, 0, r * 0.98, 0, TAU); c.clip(); ellipse(c, -r * 0.3, -r * 0.5, r * 0.7, r * 0.3, 'rgba(255,255,255,0.08)', { stroke: null }, -0.4); c.restore();
  if (fumaca > 0) for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; c.save(); c.globalAlpha = (1 - u) * 0.5 * fumaca; circle(c, r * 0.6 + Math.sin(u * 8 + i) * 30, -r * 0.8 - u * r * 1.4, r * (0.12 + u * 0.3), '#8a8a92', { stroke: null }); c.restore(); }
  c.restore();
}

// ================== DIAGRAMA: cabeça de perfil, nariz + boca → traqueia → pulmões ==================
// caminhos do ar (coordenadas locais; cabeça de perfil olhando para a direita, centro em 0,0, raio 200)
const NARIZ = [[400, -6], [320, 4], [240, 14], [180, 8], [110, 2], [62, 24], [42, 80], [30, 150], [24, 230]];
const BOCA = [[400, 104], [300, 98], [200, 92], [130, 96], [74, 110], [44, 150], [30, 190], [24, 230]];
const DESCE = [[24, 230], [20, 330], [18, 420]];
function ponto(pts, u) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let s = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const k = s / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } s -= L[i]; }
  return pts[pts.length - 1];
}
function tubo(c, pts, w, col) { c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = OUT; c.lineWidth = w + 10; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); }
export function diagramaAr(c, x, y, s, t, { nariz = 1, boca = 1, bocaAberta = 1, infla = 1, fluxo = 1, felizes = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // tronco (camiseta) com corte mostrando o peito
  shape(c, cc => { cc.moveTo(-320, 1060); cc.lineTo(-300, 420); cc.quadraticCurveTo(-270, 330, -110, 326); cc.lineTo(150, 326); cc.quadraticCurveTo(300, 330, 330, 420); cc.lineTo(350, 1060); cc.closePath(); }, '#e8552e', { lw: 6 });
  shape(c, cc => { cc.moveTo(-262, 1030); cc.lineTo(-246, 440); cc.quadraticCurveTo(-220, 384, -100, 382); cc.lineTo(140, 382); cc.quadraticCurveTo(254, 384, 276, 440); cc.lineTo(290, 1030); cc.closePath(); }, '#0e2034', { stroke: '#9fe8ff', lw: 4 });
  for (let k = 0; k < 6; k++) for (const q of [-1, 1]) shape(c, cc => { cc.moveTo(16 + q * 20, 470 + k * 92); cc.quadraticCurveTo(16 + q * 250, 460 + k * 92, 16 + q * 240, 540 + k * 96); }, null, { stroke: 'rgba(200,240,255,0.14)', lw: 14 });
  // pescoço
  rrect(c, -70, 150, 160, 200, 30, '#fbf7ef', { lw: 6 });
  // cabeça de perfil (olhando para a direita)
  circle(c, 0, 0, 200, '#fbf7ef', { lw: 6 });
  shape(c, cc => { cc.moveTo(-200, 10); cc.quadraticCurveTo(-220, -170, -40, -205); cc.lineTo(-10, -240); cc.lineTo(30, -204); cc.lineTo(80, -226); cc.lineTo(100, -186); cc.quadraticCurveTo(170, -170, 180, -110); cc.quadraticCurveTo(80, -150, -60, -120); cc.quadraticCurveTo(-140, -80, -150, 40); cc.closePath(); }, '#141014', { lw: 5 });
  // cavidades (corte anatômico)
  tubo(c, NARIZ.slice(2, 7), 30, '#f6b6be');
  tubo(c, BOCA.slice(2, 6), bocaAberta > 0.3 ? 36 : 20, '#e98c98');
  tubo(c, [[62, 24], [42, 80], [30, 150], ...DESCE], 34, '#f0d0d6');
  for (let k = 0; k < 8; k++) line(c, [[6, 250 + k * 22], [36, 250 + k * 22]], 'rgba(160,110,120,0.6)', 3);
  // nariz por cima (contorno do perfil)
  shape(c, cc => { cc.moveTo(186, -60); cc.quadraticCurveTo(262, -10, 250, 22); cc.quadraticCurveTo(230, 30, 196, 24); }, 'rgba(251,247,239,0.55)', { lw: 6 });
  ellipse(c, 232, 18, 9, 6, '#2b1f2a', { stroke: null });
  // olho e sobrancelha
  ellipse(c, 120, -70, 20, 26, '#ffffff', { lw: 4 }); circle(c, 130, -68, 10, '#3a2414', { stroke: null }); circle(c, 134, -73, 3.5, '#ffffff', { stroke: null });
  line(c, [[98, -112], [142, -116]], '#141014', 8);
  // faixa de cabeça
  c.save(); c.beginPath(); c.arc(0, 0, 203, 0, TAU); c.clip(); shape(c, cc => { cc.moveTo(-230, -120); cc.quadraticCurveTo(0, -200, 230, -130); cc.lineTo(230, -96); cc.quadraticCurveTo(0, -166, -230, -86); cc.closePath(); }, '#2fc4b8', { lw: 4 }); c.restore();
  // boca de perfil (abre e fecha)
  const ab = bocaAberta;
  shape(c, cc => { cc.moveTo(190, 70); cc.quadraticCurveTo(214, 76, 200, 84 - 4 * ab); }, null, { lw: 6 });
  shape(c, cc => { cc.moveTo(200, 96 + 14 * ab); cc.quadraticCurveTo(212, 108 + 16 * ab, 186, 116 + 18 * ab); }, null, { lw: 6 });
  if (ab > 0.25) ellipse(c, 200, 92 + 5 * ab, 9, 4 + 10 * ab, '#8e1f2a', { lw: 3 });
  // pulmões no peito
  traqueia(c, 18, 700, 1.15, 120);
  for (const k of [-1, 1]) pulmao(c, 18 + k * 138, 700, 1.15 * infla, t, { lado: k, infla: 1, exp: felizes ? 'feliz' : 'serio', gravataK: 1 });
  // partículas de ar
  const part = (pts, n, vel, col, k) => { if (k <= 0) return; for (let i = 0; i < n; i++) { const u = ((t * vel + i / n) % 1); const [px, py] = ponto(pts, u); c.save(); c.globalAlpha = k * Math.min(1, u * 8, (1 - u) * 6); circle(c, px, py, 10, col, { stroke: null }); glow(c, px, py, 28, col, 0.6); c.restore(); } };
  part([...NARIZ, ...DESCE.slice(1), [18, 560], [-90, 640], [-140, 700]], 12, 0.45 * fluxo, '#9fe4ff', nariz);
  part([...BOCA, ...DESCE.slice(1), [18, 560], [110, 640], [160, 700]], 14, 0.5 * fluxo, '#bff0ff', boca);
  c.restore();
}
// onda de respiração (linha luminosa): fase em "passos"; sobe nos passos de inspirar, desce nos de expirar
export function ondaResp(c, x0, x1, y, amp, t, { passo = 0.5, fase = 0, a = 1, cor1 = '#9fe4ff' } = {}) {
  c.save(); c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
  const f = x => { const p = (x - x0) / 260 + fase; return -Math.sin(p / 4 * TAU) * amp; };
  for (const [w, col, al] of [[26, cor1, 0.25], [12, cor1, 0.6], [5, '#ffffff', 1]]) { c.globalAlpha = a * al; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 8) { const yy = y + f(x); x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  c.restore();
}
