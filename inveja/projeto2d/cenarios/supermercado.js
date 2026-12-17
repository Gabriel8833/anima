// "7 dias preso num supermercado" — corredores, gôndolas, carrinho, fortaleza de biscoito, mangueira, macarrão, cereal gigante, portas automáticas.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, star5 } from '../motor/desenho.js';
import { PISO, RODAPE } from './ansiedade.js';
export * from './desculpas.js';

const CORES = ['#e2302a', '#f4c430', '#2f7fe0', '#35a868', '#f08a30', '#8a5cc7', '#f2f2ec', '#e85a9a'];
const pick = (r, a) => a[Math.floor(r() * a.length)];

// ---------- produtos (ícones, sem texto) ----------
export function chocolate(c, x, y, s = 1, rot = 0, mordido = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -26, -60, 52, 120, 6, '#6a3a22', { lw: 4 });
  for (let j = 0; j < 3; j++) rrect(c, -18, -52 + j * 22, 36, 18, 3, '#7e4a2e', { stroke: 'rgba(0,0,0,0.25)', lw: 2 });
  rrect(c, -30, -6, 60, 70, 6, '#8a3ac0', { lw: 4 }); rrect(c, -30, 12, 60, 14, 0, '#f4c430', { stroke: null });
  circle(c, 0, 40, 12, '#f4c430', { lw: 3 });
  if (mordido) for (let k = 0; k < 2; k++) circle(c, -12 + k * 22, -62, 14, '#fbf7ef', { stroke: null });
  c.restore();
}
export function pizzaFatia(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  poly(c, [[-46, -40], [46, -40], [0, 70]], '#f4c060', { lw: 4 }); rrect(c, -52, -54, 104, 20, 10, '#c8803a', { lw: 4 });
  for (const [a, b] of [[-16, -16], [14, -8], [0, 20]]) circle(c, a, b, 9, '#d8342a', { lw: 2.5 });
  c.restore();
}
export function refri(c, x, y, s = 1, rot = 0, cor = '#e2302a') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-10, -86); cc.lineTo(10, -86); cc.quadraticCurveTo(10, -56, 26, -40); cc.lineTo(26, 50); cc.quadraticCurveTo(26, 60, 16, 60); cc.lineTo(-16, 60); cc.quadraticCurveTo(-26, 60, -26, 50); cc.lineTo(-26, -40); cc.quadraticCurveTo(-10, -56, -10, -86); cc.closePath(); }, '#3a1a14', { lw: 4 });
  rrect(c, -27, -10, 54, 34, 4, cor, { lw: 3 }); rrect(c, -12, -98, 24, 14, 3, cor, { lw: 3 });
  line(c, [[-14, -34], [-14, 44]], 'rgba(255,255,255,0.35)', 6);
  c.restore();
}
export function caixaBisc(c, x, y, s = 1, rot = 0, cor = '#2f7fe0') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -60, -80, 120, 80, 6, cor, { lw: 4 }); rrect(c, -60, -80, 120, 14, 4, mix(cor, '#ffffff', 0.3), { lw: 3 });
  circle(c, -14, -34, 20, '#d8a05a', { lw: 3 }); for (const [a, b] of [[-20, -40], [-8, -30], [-16, -26]]) circle(c, a, b, 3.5, '#6a3a22', { stroke: null });
  circle(c, 20, -38, 16, '#d8a05a', { lw: 3 });
  c.restore();
}
export function macarrao(c, x, y, s = 1, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-34, -60); cc.lineTo(34, -60); cc.lineTo(40, 50); cc.quadraticCurveTo(0, 62, -40, 50); cc.closePath(); }, 'rgba(240,248,255,0.85)', { lw: 4 });
  for (let k = 0; k < 6; k++) line(c, [[-24 + k * 9, -40], [-28 + k * 10, 40]], '#f0c040', 6);
  rrect(c, -36, -70, 72, 16, 4, '#2f7fe0', { lw: 3 }); rrect(c, -26, -6, 52, 26, 6, '#2f7fe0', { lw: 3 });
  c.restore();
}
function garrafa(c, x, y, h, cor) { rrect(c, x - 12, y - h, 24, h, 8, cor, { lw: 3 }); rrect(c, x - 5, y - h - 14, 10, 16, 2, '#f2f2ec', { lw: 2 }); rrect(c, x - 12, y - h * 0.6, 24, h * 0.25, 2, 'rgba(255,255,255,0.7)', { stroke: null }); }
function caixaProd(c, x, y, w, h, cor) { rrect(c, x, y - h, w, h, 4, cor, { lw: 3 }); rrect(c, x + 4, y - h * 0.62, w - 8, h * 0.26, 2, 'rgba(255,255,255,0.72)', { stroke: null }); }
function vaso(c, x, y, s, r) { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-30, -50], [30, -50], [22, 0], [-22, 0]], '#c8643a', { lw: 3 }); for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -50); c.rotate((i - 2) * 0.45); ellipse(c, 0, -40, 14, 40, i % 2 ? '#3a9a4a' : '#4ab05a', { lw: 3 }); c.restore(); } if (r() < 0.5) circle(c, 0, -90, 12, pick(r, ['#e85a9a', '#f4c430', '#e2302a']), { lw: 3 }); c.restore(); }

// uma gôndola cheia; cat: 'mix'|'doce'|'bisc'|'massa'|'cereal'|'bebida'|'jardim'; vazio 0..1 tira produtos
export function gondolaM(c, x, w, topo, seed, cat = 'mix', { vazio = 0, molhado = 0, piso = PISO } = {}) {
  rrect(c, x, topo, w, piso - topo + 6, 6, '#eef0f4', { lw: 6 });
  rrect(c, x + 10, topo + 10, w - 20, piso - topo - 20, 4, '#d8dce6', { stroke: null });
  const r = rng(seed), n = 5, dh = (piso - topo - 60) / n;
  for (let j = 0; j < n; j++) {
    const y = topo + 40 + (j + 1) * dh;
    let px = x + 18;
    while (px < x + w - 60) {
      const c2 = cat === 'mix' ? pick(r, ['doce', 'bisc', 'massa', 'cereal', 'bebida']) : cat;
      const cor = pick(r, CORES), skip = r() < vazio;
      let pw = 44;
      if (c2 === 'bebida') { pw = 34; if (!skip) garrafa(c, px + 17, y - 12, dh * (0.5 + r() * 0.2), cor); }
      else if (c2 === 'massa') { pw = 60; if (!skip) macarrao(c, px + 30, y - 12 - dh * 0.32, dh * 0.0062 + 0.1); }
      else if (c2 === 'doce') { pw = 40; if (!skip) chocolate(c, px + 20, y - 12 - dh * 0.3, dh * 0.0045 + 0.05); }
      else if (c2 === 'bisc') { pw = 74; if (!skip) caixaBisc(c, px + 37, y - 12, 0.6, 0, cor); }
      else if (c2 === 'jardim') { pw = 70; if (!skip) vaso(c, px + 35, y - 12, 0.9, r); }
      else { pw = 48 + Math.floor(r() * 2) * 10; if (!skip) caixaProd(c, px, y - 12, pw, dh * (0.55 + r() * 0.3), cor); }
      px += pw + 6;
    }
    rrect(c, x + 6, y - 12, w - 12, 18, 3, '#c8ccd8', { lw: 4 });
    for (let k = 0; k < 3; k++) rrect(c, x + 30 + k * (w - 60) / 3, y - 8, 32, 12, 2, '#ffe860', { lw: 2 });
    if (molhado) for (let k = 0; k < 4; k++) { const dx = x + 40 + k * (w - 80) / 3, dy = y + 6 + ((r() * 30) | 0); ellipse(c, dx, dy, 5, 9, 'rgba(120,190,255,0.8)', { stroke: null }); }
  }
}
// placa de seção pendurada (só ícone)
export function placaSecao(c, x, y, cat, t = 0) {
  const sw = Math.sin(t * 1.5 + x) * 0.04; c.save(); c.translate(x, y); c.rotate(sw);
  line(c, [[-70, -120], [-70, 0]], '#7a7e88', 4); line(c, [[70, -120], [70, 0]], '#7a7e88', 4);
  rrect(c, -110, 0, 220, 110, 14, cat === 'jardim' ? '#35a868' : cat === 'massa' ? '#f08a30' : cat === 'doce' ? '#8a3ac0' : cat === 'cereal' ? '#e2302a' : '#2f7fe0', { lw: 5 });
  if (cat === 'doce') chocolate(c, 0, 56, 0.6, 0.4);
  else if (cat === 'massa') macarrao(c, 0, 58, 0.6, -0.2);
  else if (cat === 'jardim') vaso(c, 0, 92, 0.8, rng(3));
  else if (cat === 'bisc') caixaBisc(c, 0, 90, 0.8, 0, '#f4c430');
  else if (cat === 'cereal') { rrect(c, -26, 20, 52, 74, 4, '#f4c430', { lw: 3 }); circle(c, 0, 52, 14, '#e2302a', { lw: 3 }); }
  else refri(c, 0, 66, 0.55);
  c.restore();
}
// teto com luminárias
function teto(c, x0, x1, t, luz = 1) {
  vgrad(c, x0, -900, x1 - x0, 1200, [[0, '#cfd4dc'], [1, '#e8ecf0']]);
  for (let X = Math.floor(x0 / 360) * 360; X < x1; X += 360) { rrect(c, X - 120, 120, 240, 26, 6, '#ffffff', { lw: 4 }); glow(c, X, 160, 300, '#fffbe8', 0.4 * luz); }
}

export const MERCADO = {
  // o: { cat: categoria da parede, vazio, molhado, placa }
  fundo(c, x0, x1, t, o = {}) {
    teto(c, x0, x1, t, o.luz ?? 1);
    rrect(c, x0, 300, x1 - x0, 80, 0, '#2f9a58', { stroke: null }); rrect(c, x0, 380, x1 - x0, 14, 0, '#f4c430', { stroke: null });
    let k = 0;
    for (let X = Math.floor((x0 - 600) / 560) * 560; X < x1 + 600; X += 560, k++) gondolaM(c, X, 520, 500, Math.abs(X / 560 | 0) + 11 + (o.seed || 0), o.cat || 'mix', { vazio: o.vazio || 0, molhado: o.molhado || 0, piso: RODAPE + 10 });
    if (o.placa) for (let X = Math.floor(x0 / 1120) * 1120 + 280; X < x1; X += 1120) placaSecao(c, X, 120, o.placa, t);
  },
  chao(c, x0, x1, t, o = {}) {
    vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#e6e2da'], [1, '#c4beb2']]);
    for (let X = Math.floor(x0 / 140) * 140; X < x1; X += 140) line(c, [[X, RODAPE], [X + (X - 540) * 0.6, 2400]], 'rgba(0,0,0,0.06)', 3);
    for (let y = RODAPE + 60; y < 2400; y += 90) line(c, [[x0, y], [x1, y]], 'rgba(0,0,0,0.05)', 3);
    // reflexo das luzes no piso
    for (let X = Math.floor(x0 / 360) * 360; X < x1; X += 360) ellipse(c, X, RODAPE + 160, 120, 18, 'rgba(255,255,255,0.35)', { stroke: null });
    if (o.agua) { const r = rng(9); for (let i = 0; i < 18; i++) { const px = x0 + r() * (x1 - x0), py = RODAPE + 60 + r() * 500, k = o.agua; ellipse(c, px, py, (60 + r() * 140) * k, (12 + r() * 20) * k, 'rgba(140,200,255,0.55)', { stroke: 'rgba(255,255,255,0.6)', lw: 2 }); } }
  },
};

// corredor em perspectiva (revelação do supermercado gigante) — desenhado em coordenadas de mundo
export function corredorGigante(c, t, cx = 540, hy = 1240) {
  c.fillStyle = '#e4e6ec'; c.fillRect(-6000, -5000, 13000, 12000);
  vgrad(c, -4000, -3000, 9000, hy + 3000, [[0, '#c8ced8'], [1, '#eef0f4']]);
  // luzes do teto convergindo
  for (let k = 1; k < 14; k++) { const z = 1 / (k * 0.55), y = hy - 2600 * z; for (const s of [-1, 0, 1]) { rrect(c, cx + s * 900 * z - 160 * z, y, 320 * z, 30 * z, 6 * z, '#ffffff', { stroke: null }); glow(c, cx + s * 900 * z, y + 20 * z, 260 * z, '#fffbe8', 0.25); } }
  // gôndolas laterais em fatias
  for (let k = 16; k >= 1; k--) {
    const z0 = 1 / (k * 0.5), z1 = 1 / ((k + 1) * 0.5);
    for (const s of [-1, 1]) {
      const xa = cx + s * 1500 * z0, xb = cx + s * 1500 * z1, top0 = hy - 2200 * z0, top1 = hy - 2200 * z1, bot0 = hy + 900 * z0, bot1 = hy + 900 * z1;
      poly(c, [[xa, top0], [xb, top1], [xb, bot1], [xa, bot0]], k % 2 ? '#eef0f4' : '#e2e6ee', { lw: 3 });
      const r = rng(k * 7 + (s > 0 ? 3 : 0));
      for (let j = 0; j < 5; j++) { const u0 = (j + 0.2) / 5.4, u1 = (j + 1) / 5.4; const y0a = lerp(top0, bot0, u0), y1a = lerp(top0, bot0, u1), y0b = lerp(top1, bot1, u0), y1b = lerp(top1, bot1, u1);
        poly(c, [[xa, y0a], [xb, y0b], [xb, y1b], [xa, y1a]], pick(r, CORES), { stroke: 'rgba(0,0,0,0.2)', lw: 2 });
        line(c, [[xa, y1a], [xb, y1b]], '#b8bcc8', Math.max(2, 10 * z0)); }
    }
  }
  // chão
  poly(c, [[cx - 5000, hy + 3000], [cx + 5000, hy + 3000], [cx, hy]], '#d8d2c6', { stroke: null });
  for (let k = 1; k < 30; k++) { const z = 1 / (k * 0.5), y = hy + 900 * z; line(c, [[cx - 1500 * z, y], [cx + 1500 * z, y]], 'rgba(0,0,0,0.06)', 3); }
  glow(c, cx, hy - 40, 420, '#ffffff', 0.5);
}

// ---------- carrinho de compras (perfil, frente para +x) ----------
export function carrinhoM(c, x, y, s = 1, { t = 0, itens = 0, rodaVel = 0, tilt = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s);
  // itens no cesto
  const it = [[-60, -250, 'choco'], [10, -260, 'pizza'], [70, -250, 'refri'], [-20, -280, 'bisc'], [40, -290, 'choco'], [-80, -280, 'refri']];
  for (let k = 0; k < Math.min(itens, it.length); k++) { const [ix, iy, q] = it[k]; if (q === 'choco') chocolate(c, ix, iy, 0.7, 0.5); else if (q === 'pizza') { rrect(c, ix - 50, iy - 10, 100, 24, 4, '#e2302a', { lw: 3 }); circle(c, ix, iy + 2, 8, '#f4c430', { stroke: null }); } else if (q === 'refri') refri(c, ix, iy, 0.7, -0.2); else caixaBisc(c, ix, iy + 20, 0.6, 0.1, '#35a868'); }
  // cesto aramado
  const cesto = cc => { cc.moveTo(-150, -300); cc.lineTo(130, -300); cc.lineTo(100, -150); cc.lineTo(-120, -150); cc.closePath(); };
  shape(c, cesto, 'rgba(200,210,225,0.25)', { stroke: '#5a6070', lw: 6 });
  for (let k = 1; k < 9; k++) line(c, [[-150 + k * 31, -300], [-120 + k * 24.5, -150]], '#7a8090', 3);
  for (let j = 1; j < 4; j++) line(c, [[-150 + j * 7.5, -300 + j * 37.5], [130 - j * 7.5, -300 + j * 37.5]], '#7a8090', 3);
  rrect(c, -154, -306, 288, 10, 4, '#e2302a', { lw: 3 });
  // alça
  line(c, [[-150, -300], [-190, -350]], '#5a6070', 7); rrect(c, -206, -362, 40, 18, 8, '#e2302a', { lw: 3 });
  // chassi
  line(c, [[-120, -150], [-110, -40], [100, -40], [100, -150]], '#5a6070', 7);
  line(c, [[-110, -40], [-110, -12]], '#5a6070', 6); line(c, [[90, -40], [90, -12]], '#5a6070', 6);
  for (const wx of [-110, 90]) { circle(c, wx, 0, 16, '#2a2a30', { lw: 3 }); c.save(); c.translate(wx, 0); c.rotate(t * rodaVel); line(c, [[-10, 0], [10, 0]], '#8a8e96', 3); c.restore(); }
  c.restore();
}

// ---------- fortaleza de caixas ----------
// lista de caixas (x, y base, cor); construída de baixo para cima
export function fortalezaPlano(x0 = 360, n = 4) {
  const L = []; const cores = ['#2f7fe0', '#e2302a', '#f4c430', '#35a868', '#f08a30', '#8a5cc7'];
  let i = 0;
  for (let row = 0; row < n; row++) { const m = n + 1 - row; for (let k = 0; k < m; k++) L.push({ x: x0 + (k - (m - 1) / 2) * 124, y: PISO - row * 82, cor: cores[(i++ * 7 + row) % cores.length], row, k }); }
  // torres
  for (const s of [-1, 1]) for (let j = 0; j < 2; j++) L.push({ x: x0 + s * (n * 124 / 2 + 10), y: PISO - (n - 2 + j) * 82 - 82, cor: cores[(j + (s > 0 ? 2 : 0)) % cores.length], row: n + j, torre: 1 });
  return L;
}
// desenha a fortaleza; constr 0..1 = quantas caixas já postas; queda 0..1 = desabando sobre xAlvo
export function fortaleza(c, L, constr, queda, t, xAlvo = 360) {
  const N = Math.floor(L.length * constr + 0.0001);
  for (let i = 0; i < N; i++) {
    const b = L[i]; let { x, y } = b, rot = 0;
    if (queda > 0) { const r = rng(i * 5 + 1), d = clamp((queda - r() * 0.25) / 0.75); const e = d * d;
      x = lerp(b.x, xAlvo + (r() - 0.5) * 360, e); y = lerp(b.y, PISO - (r() * 3 | 0) * 50 - (i % 3) * 10, e) - Math.sin(d * Math.PI) * 120 * r(); rot = e * (r() - 0.5) * 2.4; }
    caixaBisc(c, x, y, 1, rot, b.cor);
  }
}
export function bandeira(c, x, y, t, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [0, -170]], '#5a4a3a', 6); const w = Math.sin(t * 8) * 8; shape(c, cc => { cc.moveTo(0, -170); cc.quadraticCurveTo(50, -180 + w, 100, -160); cc.quadraticCurveTo(50, -140 - w, 0, -120); cc.closePath(); }, '#e2302a', { lw: 4 }); star5(c, 42, -146, 13, '#f4c430', { lw: 2 }); c.restore(); }
export const coroa = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-50, 0], [-56, -56], [-26, -26], [0, -66], [26, -26], [56, -56], [50, 0]], '#f4c430', { lw: 4 }); for (const k of [-30, 0, 30]) circle(c, k, -10, 7, '#e2302a', { lw: 2 }); c.restore(); };

// ---------- jardinagem e água ----------
export const JARDIM = {
  fundo(c, x0, x1, t, o = {}) {
    teto(c, x0, x1, t);
    vgrad(c, x0, 380, x1 - x0, RODAPE - 380, [[0, '#cfe8c8'], [1, '#b8dcb0']]);
    rrect(c, x0, 300, x1 - x0, 80, 0, '#35a868', { stroke: null });
    for (let X = Math.floor((x0 - 600) / 560) * 560; X < x1 + 600; X += 560) gondolaM(c, X, 520, 640, Math.abs(X / 560 | 0) + 31, 'jardim', { molhado: o.molhado || 0, piso: RODAPE + 10 });
    for (let X = Math.floor(x0 / 1120) * 1120 + 280; X < x1; X += 1120) placaSecao(c, X, 120, 'jardim', t);
  },
  chao(c, x0, x1, t, o) { MERCADO.chao(c, x0, x1, t, o); },
};
export function sacoTerra(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-70, 0); cc.lineTo(-60, -110); cc.quadraticCurveTo(0, -126, 60, -110); cc.lineTo(70, 0); cc.closePath(); }, '#6a4a2a', { lw: 4 }); vaso(c, 0, -20, 0.7, rng(5)); c.restore(); }
export function regador(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -40, -70, 80, 70, 10, '#2f7fe0', { lw: 4 }); line(c, [[40, -50], [90, -100]], '#2f7fe0', 10); shape(c, cc => { cc.arc(-10, -80, 30, Math.PI, 0); }, null, { stroke: '#2f7fe0', lw: 8 }); c.restore(); }
export function carretel(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 70, '#35a868', { lw: 5 }); circle(c, 0, 0, 48, '#2a8a40', { lw: 4 }); for (let k = 0; k < 5; k++) circle(c, 0, 0, 48 - k * 6, null, { stroke: '#4ac060', lw: 3 }); circle(c, 0, 0, 10, '#d8dce6', { lw: 3 }); c.restore(); }
// mangueira de (x0,y0) até a mão (x1,y1), com "chicote" pela pressão
export function mangueira(c, x0, y0, x1, y1, t, chicote = 0) {
  const mx = (x0 + x1) / 2 + Math.sin(t * 14) * 60 * chicote, my = Math.max(y0, y1) + 80 + Math.cos(t * 11) * 40 * chicote;
  shape(c, cc => { cc.moveTo(x0, y0); cc.quadraticCurveTo(mx, my, x1, y1); }, null, { stroke: OUT, lw: 22 });
  shape(c, cc => { cc.moveTo(x0, y0); cc.quadraticCurveTo(mx, my, x1, y1); }, null, { stroke: '#35a868', lw: 14 });
}
export const bicoMao = (c, s) => { c.save(); c.rotate(-0.6 * s); rrect(c, -12, -40, 24, 50, 6, '#f4c430', { lw: 4 }); rrect(c, -8, -56, 16, 18, 4, '#2a2a30', { lw: 3 }); c.restore(); };
// jato d'água a partir de (x,y) em direção ang; força 0..1
export function jato(c, x, y, ang, forca, t, seed = 1) {
  if (forca <= 0.01) return; const r = rng(seed), L = 300 + forca * 700;
  c.save(); c.globalAlpha *= 0.85;
  for (let i = 0; i < 60; i++) { const u = ((i / 60) + t * 2.2) % 1, sp = (r() - 0.5) * (0.25 + forca * 0.2), d = u * L, g = u * u * 260 * (1.2 - forca);
    const px = x + Math.cos(ang + sp) * d, py = y + Math.sin(ang + sp) * d + g, rr = (5 + r() * 9) * (0.6 + u);
    ellipse(c, px, py, rr, rr * 0.8, i % 3 ? 'rgba(140,205,255,0.85)' : 'rgba(235,248,255,0.95)', { stroke: null }); }
  c.restore();
}
export function chuveiro(c, x, y, t, k = 1) {   // água caindo de cima (banho)
  if (k <= 0) return; const r = rng(4); c.save(); c.globalAlpha *= 0.8 * k;
  for (let i = 0; i < 50; i++) { const ox = (r() - 0.5) * 180, u = (r() + t * 2.6) % 1; ellipse(c, x + ox * (0.4 + u), y + u * 360, 5, 14, i % 2 ? 'rgba(140,205,255,0.9)' : 'rgba(235,248,255,0.95)', { stroke: null }); }
  c.restore();
}
export function respingos(c, x, y, t, k = 1, seed = 2) { if (k <= 0) return; const r = rng(seed); for (let i = 0; i < 16; i++) { const a = -Math.PI * r(), u = (r() + t * 3) % 1, d = u * 160 * k; circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7 + u * u * 80, (8 - u * 6) * k, 'rgba(160,215,255,0.9)', { stroke: null }); } }

// ---------- macarrão empilhado ----------
export function pilhaMacarrao(c, x, y, t, explode = 0, seed = 3) {
  const r = rng(seed);
  for (let row = 0; row < 6; row++) for (let k = 0; k <= 5 - row; k++) {
    const bx = x + (k - (5 - row) / 2) * 76, by = y - row * 104;
    if (explode <= 0) { macarrao(c, bx, by - 58, 0.92, 0); continue; }
    const vx = (r() - 0.35) * 1400, vy = -(500 + r() * 900), ro = (r() - 0.5) * 9, e = explode;
    macarrao(c, bx + vx * e, by - 58 + vy * e + 1400 * e * e, 0.92, ro * e);
  }
}

// ---------- totem de promoção (papelão com pessoa sorrindo) ----------
export function totemPromo(c, x, y, s = 1, t = 0, bal = 0) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3) * 0.01 + bal); c.scale(s, s);
  // estrela de promoção atrás
  const p = []; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, rr = k % 2 ? 150 : 190; p.push([Math.cos(a) * rr, -560 + Math.sin(a) * rr]); } poly(c, p, '#f4c430', { lw: 5 });
  // pé de papelão
  poly(c, [[-40, 0], [40, 0], [20, -60], [-20, -60]], '#c89a6a', { lw: 4 });
  // corpo plano (silhueta recortada)
  shape(c, cc => { cc.moveTo(-90, -40); cc.lineTo(-100, -330); cc.quadraticCurveTo(-96, -380, -40, -390); cc.lineTo(40, -390); cc.quadraticCurveTo(96, -380, 100, -330); cc.lineTo(90, -40); cc.closePath(); }, '#e2302a', { lw: 5 });
  rrect(c, -70, -200, 140, 26, 8, '#ffffff', { stroke: null });
  // braço com joinha
  line(c, [[90, -340], [150, -420]], '#f6dcc0', 22); line(c, [[90, -340], [150, -420]], OUT, 4, 0.0);
  circle(c, 156, -436, 26, '#f6dcc0', { lw: 4 }); rrect(c, 148, -488, 18, 40, 8, '#f6dcc0', { lw: 4 });
  // cabeça
  circle(c, 0, -480, 92, '#f6dcc0', { lw: 5 });
  shape(c, cc => { cc.moveTo(-92, -490); cc.quadraticCurveTo(-90, -590, 0, -588); cc.quadraticCurveTo(90, -590, 92, -490); cc.quadraticCurveTo(40, -540, -30, -530); cc.quadraticCurveTo(-70, -526, -92, -490); cc.closePath(); }, '#3a2414', { lw: 5 });
  for (const sx of [-1, 1]) { shape(c, cc => { cc.moveTo(sx * 34 - 16, -488); cc.quadraticCurveTo(sx * 34, -506, sx * 34 + 16, -488); }, null, { lw: 6 }); circle(c, sx * 56, -452, 13, 'rgba(255,120,120,0.45)', { stroke: null }); }
  shape(c, cc => { cc.moveTo(-50, -446); cc.quadraticCurveTo(0, -380, 50, -446); cc.closePath(); }, '#ffffff', { lw: 5 });
  // brilho do papel
  line(c, [[-60, -560], [-80, -420]], 'rgba(255,255,255,0.3)', 10);
  c.restore();
}

// ---------- caixa gigante de cereal ----------
export function cerealGigante(c, x, y, s = 1, t = 0, { resp = 0, olhos = 0, olhar = [0, 0], medo = 0, tampa = 0 } = {}) {
  const b = 1 + Math.sin(t * 4.2) * 0.025 * resp;
  c.save(); c.translate(x, y); c.scale(s * b, s / b);
  rrect(c, -170, -560, 340, 560, 10, '#f4c430', { lw: 7 });
  rrect(c, -170, -560, 60, 560, 0, 'rgba(0,0,0,0.12)', { stroke: null });
  // tigela com bolinhas e sol mascote (sem texto)
  ellipse(c, 10, -170, 120, 34, '#ffffff', { lw: 5 }); shape(c, cc => { cc.moveTo(-110, -170); cc.quadraticCurveTo(10, -40, 130, -170); cc.closePath(); }, '#2f7fe0', { lw: 5 });
  for (let k = 0; k < 9; k++) circle(c, -70 + (k % 5) * 34, -190 - Math.floor(k / 5) * 22, 16, k % 2 ? '#f08a30' : '#e2302a', { lw: 3 });
  // faixa vermelha com a "janela" dos olhos
  rrect(c, -170, -470, 340, 150, 0, '#e2302a', { lw: 5 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * 0.3; line(c, [[-90 + Math.cos(a) * 46, -400 + Math.sin(a) * 46], [-90 + Math.cos(a) * 66, -400 + Math.sin(a) * 66]], '#f4c430', 7); }
  circle(c, -90, -400, 38, '#f4c430', { lw: 4 }); shape(c, cc => { cc.moveTo(-110, -392); cc.quadraticCurveTo(-90, -370, -70, -392); }, null, { lw: 4 }); for (const sx of [-1, 1]) circle(c, -90 + sx * 12, -410, 4.5, OUT, { stroke: null });
  // buraco
  rrect(c, 10, -440, 140, 70, 30, '#2a1a14', { lw: 5 });
  if (olhos > 0) { c.save(); c.globalAlpha *= olhos; const k = 1 + medo * 0.35; for (const sx of [-1, 1]) { ellipse(c, 80 + sx * 28, -405, 20 * k, 24 * k, '#ffffff', { lw: 3 }); circle(c, 80 + sx * 28 + olhar[0] * 8, -405 + olhar[1] * 8, 8 / k, OUT, { stroke: null }); } c.restore(); }
  // abas de cima
  c.save(); c.translate(-170, -560); c.rotate(-tampa * 1.2); rrect(c, 0, -20, 170, 22, 4, '#e8b820', { lw: 4 }); c.restore();
  c.save(); c.translate(170, -560); c.rotate(tampa * 1.1); rrect(c, -170, -20, 170, 22, 4, '#e8b820', { lw: 4 }); c.restore();
  c.restore();
}

// ---------- portas automáticas ----------
export const ENTRADA = {
  fundo(c, x0, x1, t, o = {}) {
    teto(c, x0, x1, t);
    vgrad(c, x0, 380, x1 - x0, RODAPE - 380, [[0, '#e8ecf2'], [1, '#d8dce6']]);
    rrect(c, x0, 300, x1 - x0, 80, 0, '#2f9a58', { stroke: null });
    portasAuto(c, 540, o.abre || 0, t);
    for (const X of [-700, 1700]) gondolaM(c, X - 260, 520, 560, 51, 'mix', { piso: RODAPE + 10 });
  },
  chao(c, x0, x1, t, o = {}) { MERCADO.chao(c, x0, x1, t, o); if (o.abre) { c.save(); c.globalAlpha = 0.5 * o.abre; poly(c, [[540 - 300 * o.abre, RODAPE], [540 + 300 * o.abre, RODAPE], [540 + 700 * o.abre, 2300], [540 - 700 * o.abre, 2300]], '#fff4c8', { stroke: null }); c.restore(); } },
};
export function portasAuto(c, x, abre, t) {
  rrect(c, x - 460, 480, 920, RODAPE - 470, 8, '#8a8e96', { lw: 6 });
  // lá fora: dia claro
  vgrad(c, x - 430, 510, 860, RODAPE - 510, [[0, '#8ac8f0'], [0.7, '#f0f4f0'], [1, '#c8d8b0']]);
  if (abre > 0) glow(c, x, 1000, 700, '#fff8d0', 0.7 * abre);
  for (let i = 0; i < 4; i++) circle(c, x - 300 + i * 200, 1300, 70, '#5aaa5a', { stroke: null });
  const d = abre * 420;
  for (const s of [-1, 1]) { const px = s < 0 ? x - 430 - d : x + d; rrect(c, px, 510, 430, RODAPE - 520, 4, 'rgba(200,230,250,0.45)', { stroke: '#6a6e78', lw: 8 }); line(c, [[px + 60, 560], [px + 180, 800]], 'rgba(255,255,255,0.6)', 16); }
  rrect(c, x - 60, 440, 120, 30, 8, '#3a3a42', { lw: 4 }); circle(c, x, 455, 8, abre > 0.02 ? '#5af06a' : '#e2302a', { stroke: null }); if (abre > 0.02) glow(c, x, 455, 40, '#5af06a', 0.8);
}

// ---------- contagem dos dias (marcas num papelão) ----------
export function papelaoMarcas(c, cx, cy, s, n, kUlt = 1, t = 0) {
  c.save(); c.translate(cx, cy); c.scale(s, s); c.rotate(-0.03);
  rrect(c, -330, -200, 660, 400, 10, '#d0a070', { lw: 7 });
  for (let k = 0; k < 6; k++) line(c, [[-310, -170 + k * 70], [310, -170 + k * 70]], 'rgba(120,80,40,0.12)', 3);
  rrect(c, -330, -200, 660, 40, 0, 'rgba(120,80,40,0.2)', { stroke: null });
  const marca = (i, k) => { const g = Math.floor(i / 5), j = i % 5, ox = -220 + g * 300; if (j < 4) { const x = ox + j * 46; line(c, [[x, -100], [x + 4, lerp(-100, 110, k)]], '#2a2a30', 16); } else line(c, [[ox - 30, 80], [lerp(ox - 30, ox + 180, k), lerp(80, -60, k)]], '#2a2a30', 16); };
  for (let i = 0; i < n; i++) marca(i, i === n - 1 ? kUlt : 1);
  c.restore();
}
export const canetaoMao = (c, s) => { c.save(); c.rotate(0.5 * s); rrect(c, -12, -80, 24, 90, 6, '#2a2a30', { lw: 3 }); rrect(c, -12, -80, 24, 20, 4, '#e2302a', { lw: 3 }); c.restore(); };
export const chocoMao = (c, s) => chocolate(c, 0, -40, 0.85, -0.3 * s);
export const pizzaMao = (c, s) => pizzaFatia(c, 0, -40, 0.8, -0.6 * s);
export const refriMao = (c, s) => refri(c, 0, -40, 0.8, 0.2 * s);
export const bandeiraMao = (c, s, t) => bandeira(c, 0, 20, t, 0.9);
export const macarraoCabeca = (c, x, y, s = 1, rot = 0) => macarrao(c, x, y, s, rot);
export { PISO, RODAPE };
