// Cenários 16:9 de "O garoto que nasceu com a magia proibida" (fantasia medieval)
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle, rune, magicCircle, rays } from '../motor/desenho.js';
import { casa, castelo, arvore, cerca } from './medieval.js';
import { estante, livro } from './objetos.js';

export const W = 1920, H = 1080, CH = 940;
const X0 = -2000, XW = 6000;
export const ROXO = '#a040ff', ROXO2 = '#5a1a9a';

// ---------- o símbolo proibido ----------
export function simbolo(c, x, y, r, t, a = 1, cor = '#c070ff') {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y);
  glow(c, 0, 0, r * 1.8, '#8a30e0', 0.6);
  c.strokeStyle = cor; c.lineWidth = Math.max(2, r * 0.035); c.shadowColor = cor; c.shadowBlur = r * 0.2;
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.82, 0, TAU); c.stroke();
  c.save(); c.rotate(t * 0.3); c.beginPath(); for (let k = 0; k < 3; k++) { const an = -Math.PI / 2 + k * TAU / 3; k ? c.lineTo(Math.cos(an) * r * 0.82, Math.sin(an) * r * 0.82) : c.moveTo(Math.cos(an) * r * 0.82, Math.sin(an) * r * 0.82); } c.closePath(); c.stroke(); c.restore();
  c.save(); c.rotate(-t * 0.3 + Math.PI); c.beginPath(); for (let k = 0; k < 3; k++) { const an = -Math.PI / 2 + k * TAU / 3; k ? c.lineTo(Math.cos(an) * r * 0.82, Math.sin(an) * r * 0.82) : c.moveTo(Math.cos(an) * r * 0.82, Math.sin(an) * r * 0.82); } c.closePath(); c.stroke(); c.restore();
  // olho central
  c.beginPath(); c.moveTo(-r * 0.3, 0); c.quadraticCurveTo(0, -r * 0.22, r * 0.3, 0); c.quadraticCurveTo(0, r * 0.22, -r * 0.3, 0); c.stroke(); c.fillStyle = cor; c.beginPath(); c.arc(0, 0, r * 0.08, 0, TAU); c.fill();
  c.shadowBlur = 0; for (let k = 0; k < 12; k++) { const an = k / 12 * TAU + t * 0.15; rune(c, Math.cos(an) * r * 0.91, Math.sin(an) * r * 0.91, r * 0.05, k + 3, cor, 1, Math.max(2, r * 0.018)); }
  c.restore();
}
// energia da magia proibida: aura roxa escura, partículas negras, runas flutuando, distorção
export function magiaRoxa(c, x, y, r, t, a = 1, { runas = true } = {}) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a;
  glow(c, x, y, r * 1.6, '#5a10a0', 0.9); glow(c, x, y, r * 0.8, '#c070ff', 0.7);
  for (let k = 0; k < 3; k++) { const q = ((t * 0.7 + k / 3) % 1); c.strokeStyle = `rgba(200,140,255,${0.5 * (1 - q)})`; c.lineWidth = 3; c.beginPath(); for (let j = 0; j <= 40; j++) { const an = j / 40 * TAU, rr = r * (0.4 + q * 1.1) + Math.sin(an * 6 + t * 5) * 8; j ? c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.9) : c.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.9); } c.closePath(); c.stroke(); }
  const r2 = rng(7); for (let i = 0; i < 40; i++) { const an = r2() * TAU + t * (0.5 + r2()), d = r * (0.3 + ((t * 0.4 + r2()) % 1) * 1.1), px = x + Math.cos(an) * d, py = y + Math.sin(an) * d * 0.9; c.fillStyle = i % 3 ? '#0a0410' : '#d8a8ff'; c.beginPath(); c.arc(px, py, 2 + r2() * 4, 0, TAU); c.fill(); }
  if (runas) for (let k = 0; k < 6; k++) { const an = k / 6 * TAU + t * 0.6; rune(c, x + Math.cos(an) * r * 0.95, y + Math.sin(an) * r * 0.8, r * 0.09, k + 11, '#d8a8ff', 0.9, 3); }
  c.restore();
}

// ---------- céu ----------
const CEUS = {
  noite: ['#0a0c1e', '#1a1e3a', '#2a2e52'], tempestade: ['#06070e', '#141826', '#262c3e'], dia: ['#5aa0d8', '#a8d0ec', '#f0e4c8'],
  tarde: ['#4a6aa8', '#e0a080', '#ffd8a0'], amanhecer: ['#3a4a8a', '#d890a0', '#ffd8a8'], misterio: ['#0c0818', '#1e1236', '#3a1e5a'],
};
export function ceu(st, t, fase = 'dia', { base = 760, raio = 0, estrelas = 0 } = {}) {
  const P = CEUS[fase];
  st.camada(0.08, c => { vgrad(c, X0, -1200, XW, base + 1300, [[0, P[0]], [0.6, P[1]], [1, P[2]]]);
    if (estrelas > 0) { const r = rng(4); for (let i = 0; i < 140; i++) { c.globalAlpha = estrelas * (0.3 + 0.7 * Math.abs(Math.sin(t * (0.4 + r()) + i))); c.fillStyle = '#ffffff'; c.fillRect(-800 + r() * 3600, -500 + r() * 1100, 3, 3); } c.globalAlpha = 1; }
    if (fase === 'dia' || fase === 'tarde' || fase === 'amanhecer') { const sy = fase === 'amanhecer' ? base - 120 : 200; glow(c, 1500, sy, 600, P[2], 0.8); circle(c, 1500, sy, 80, '#fff6d8', { stroke: null }); }
    if (raio > 0) { c.save(); c.globalAlpha = raio; c.fillStyle = '#c8d0ff'; c.fillRect(X0, -1200, XW, base + 1300); c.restore(); } });
  st.camada(0.14, c => { const cor = fase === 'tempestade' ? '#1a1e2c' : fase === 'noite' || fase === 'misterio' ? 'rgba(50,40,80,0.6)' : 'rgba(255,245,235,0.6)'; for (let i = 0; i < 8; i++) cloud(c, ((t * (fase === 'tempestade' ? 60 : 12) + i * 520) % 4200) - 1200, 80 + (i % 3) * 120, 130 + (i % 2) * 60, cor, { seed: i + 3 }); });
}
export function chuva(c, t, a = 1, vento = 0.25) { if (a <= 0.01) return; const r = rng(9); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(180,195,230,0.55)'; c.lineWidth = 2; for (let i = 0; i < 220; i++) { const x0 = r() * (W + 600) - 300, sp = 1100 + r() * 600, y = ((r() * H + t * sp) % (H + 120)) - 60, x = x0 - y * vento; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 40 * vento, y + 40); c.stroke(); } c.restore(); }
export function relampago(c, t, t0, x = 1300) { const dt = t - t0; if (dt < 0 || dt > 0.35) return; c.save(); c.globalAlpha = dt < 0.08 ? 1 : 1 - (dt - 0.08) / 0.27; c.strokeStyle = '#e8ecff'; c.lineWidth = 5; c.shadowColor = '#aab8ff'; c.shadowBlur = 30; const r = rng(Math.floor(t0 * 10)); let px = x, py = -50; c.beginPath(); c.moveTo(px, py); while (py < 600) { px += (r() - 0.5) * 120; py += 60 + r() * 50; c.lineTo(px, py); } c.stroke(); c.restore(); }

// ---------- montanhas e reino visto de cima ----------
export function montanhas(c, base, cor, alt, seed, neve = '#e8ecf4') { const r = rng(seed); shape(c, cc => { cc.moveTo(X0, base + 400); let x = X0; cc.lineTo(x, base); while (x < X0 + XW) { const w = 300 + r() * 400, h = alt * (0.6 + r() * 0.6); cc.lineTo(x + w / 2, base - h); cc.lineTo(x + w, base - r() * 80); x += w; } cc.lineTo(X0 + XW, base + 400); cc.closePath(); }, cor, { lw: 4 }); if (neve) { const r2 = rng(seed); let x = X0; while (x < X0 + XW) { const w = 300 + r2() * 400, h = alt * (0.6 + r2() * 0.6); r2(); poly(c, [[x + w / 2 - w * 0.12, base - h + h * 0.22], [x + w / 2, base - h], [x + w / 2 + w * 0.12, base - h + h * 0.22], [x + w / 2, base - h + h * 0.14]], neve, { lw: 3 }); x += w; } } }
export function reino(st, t, { fase = 'dia', raio = 0 } = {}) {
  const noite = fase !== 'dia' && fase !== 'tarde';
  ceu(st, t, fase, { base: 640, raio, estrelas: fase === 'noite' ? 1 : 0 });
  st.camada(0.25, c => montanhas(c, 620, noite ? '#2a3048' : '#8a9ab8', 420, 3));
  st.camada(0.45, c => { montanhas(c, 760, noite ? '#1e2438' : '#6a7a98', 300, 7, noite ? '#9aa4bc' : '#f2f4f8'); castelo(c, 1380, 700, 0.55, { parede: noite ? '#5a6070' : '#d8ccb8', telhado: '#3b4fa8', janelas: noite ? '#ffd36a' : '#ffe9a8', t }); });
  st.mundo(c => {
    vgrad(c, X0, 800, XW, 1200, [[0, noite ? '#1c2a24' : '#5a9a5a'], [1, noite ? '#121a16' : '#3a7a40']]);
    shape(c, cc => { cc.moveTo(-600, 1400); cc.bezierCurveTo(200, 1100, 600, 1000, 900, 880); cc.lineTo(960, 890); cc.bezierCurveTo(700, 1010, 400, 1150, -300, 1400); cc.closePath(); }, noite ? '#2a3a5a' : '#6ab0d8', { lw: 3 });
    for (let i = 0; i < 14; i++) { const r = rng(i + 30), x = 200 + r() * 1500, y = 880 + r() * 180, s = 0.12 + (y - 880) / 1800; casa(c, x, y, 360 * s, 260 * s, { parede: noite ? '#6a6a7a' : '#e8dcc4', viga: '#5a3a22', telhado: noite ? '#5a3a3a' : '#b8553a', fumaca: false, t, seed: i, porta: false }); if (noite) glow(c, x, y - 60 * s, 40, '#ffc060', 0.5); }
    for (let i = 0; i < 26; i++) { const r = rng(i + 90); arvore(c, -400 + r() * 2800, 860 + r() * 260, 0.25 + r() * 0.2, noite ? '#1e3a2a' : '#3f8f4f'); }
  });
}

// ---------- casa de pedra (exterior) e quarto ----------
export function casaPedra(c, x, base, s, t, luz = 1) {
  c.save(); c.translate(x, base); c.scale(s, s);
  rrect(c, -260, -300, 520, 300, 6, '#6a6a72', { lw: 6 }); const r = rng(3); for (let k = 0; k < 30; k++) rrect(c, -250 + r() * 460, -290 + r() * 260, 40 + r() * 40, 24, 6, '#7a7a84', { lw: 2 });
  poly(c, [[-300, -296], [0, -470], [300, -296]], '#4a3a34', { lw: 6 }); rrect(c, 120, -470, 60, 110, 4, '#5a5a62', { lw: 5 });
  rrect(c, -60, -190, 120, 190, 6, '#3a2a20', { lw: 5 }); rrect(c, 110, -220, 110, 100, 6, mix('#1a1a24', '#ffc860', luz), { lw: 5 }); line(c, [[165, -220], [165, -120]], '#3a2a20', 5);
  if (luz > 0) glow(c, 165, -170, 160, '#ffc060', 0.5 * luz);
  c.restore();
}
const pedraParede = (c, x0, y0, w, h, cor = '#4a4650') => { c.fillStyle = cor; c.fillRect(x0, y0, w, h); const r = rng(12); for (let y = y0; y < y0 + h; y += 54) for (let x = x0 + ((y / 54) % 2) * 40; x < x0 + w; x += 96) rrect(c, x, y, 90, 48, 8, mix(cor, '#ffffff', 0.04 + r() * 0.05), { stroke: 'rgba(0,0,0,0.35)', lw: 3 }); };
export function velaSimples(c, x, y, s, t, acesa = 1, i = 0) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -12, -60, 24, 60, 5, '#f2e8d0', { lw: 3 }); if (acesa > 0.05) { const f = 1 + 0.12 * Math.sin(t * 14 + i); glow(c, 0, -80, 110 * acesa, '#ffb848', 0.7 * acesa); c.save(); c.globalAlpha = acesa; shape(c, cc => { cc.moveTo(0, -96 * f); cc.quadraticCurveTo(12, -72, 0, -64); cc.quadraticCurveTo(-12, -72, 0, -96 * f); }, '#ffc040', { lw: 2 }); c.restore(); } else { for (let k = 0; k < 3; k++) { const q = (t * 0.5 + k / 3) % 1; c.globalAlpha = 0.4 * (1 - q); cloud(c, Math.sin(t + k) * 8, -70 - q * 90, 8 + q * 14, '#b0a8c0', { seed: k }); } c.globalAlpha = 1; } c.restore(); }
export function quartoPedra(st, t, { velas = 1, roxo = 0, flutua = 0, raio = 0 } = {}) {
  st.mundo(c => {
    pedraParede(c, X0, -800, XW, 1800, '#3e3a44');
    for (let k = -2; k < 6; k++) rrect(c, k * 420, -40, 60, 60, 4, '#3a2a20', { lw: 4 }); rrect(c, X0, -60, XW, 40, 2, '#4a3426', { lw: 4 });
    // janela com tempestade
    rrect(c, 1340, 160, 300, 340, 10, '#2a2220', { lw: 8 }); c.save(); c.beginPath(); c.rect(1356, 176, 268, 308); c.clip(); vgrad(c, 1356, 176, 268, 308, [[0, '#06070e'], [1, '#1e2232']]); if (raio > 0) { c.fillStyle = `rgba(200,210,255,${raio})`; c.fillRect(1356, 176, 268, 308); } const r = rng(3); c.strokeStyle = 'rgba(180,195,230,0.6)'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { const x = 1356 + r() * 268, y = 176 + ((r() * 308 + t * 900) % 308); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 26); c.stroke(); } c.restore(); line(c, [[1490, 176], [1490, 484]], '#2a2220', 8); line(c, [[1356, 330], [1624, 330]], '#2a2220', 8);
    vgrad(c, X0, CH, XW, 800, [[0, '#4a3a30'], [1, '#2a2018']]); for (let x = X0; x < X0 + XW; x += 160) line(c, [[x, CH], [x - 60, CH + 800]], 'rgba(0,0,0,0.25)', 3);
    // prateleira com potes (flutuam)
    rrect(c, 260, 330, 360, 20, 4, '#5a3a24', { lw: 4 }); for (let k = 0; k < 5; k++) { const fy = -flutua * (30 + Math.sin(t * 2 + k) * 20 + k * 12); c.save(); c.translate(290 + k * 70, 330 + fy); c.rotate(flutua * Math.sin(t + k) * 0.4); rrect(c, -22, -60, 44, 60, 10, ['#8a5a3a', '#6a7a5a', '#9a7a4a', '#5a6a7a', '#8a6a5a'][k], { lw: 3 }); c.restore(); }
    // mesa e cadeira (flutuam)
    const fm = -flutua * (60 + Math.sin(t * 1.5) * 20); c.save(); c.translate(0, fm); c.translate(1120, CH - 220); c.rotate(flutua * 0.08 * Math.sin(t)); rrect(c, -160, 0, 320, 26, 6, '#6a4a2a', { lw: 5 }); for (const s of [-1, 1]) rrect(c, s * 130 - 10, 26, 20, 194, 4, '#5a3a20', { lw: 4 }); c.restore();
    const fc = -flutua * (90 + Math.sin(t * 1.8 + 1) * 30); c.save(); c.translate(860, CH + fc); c.rotate(flutua * -0.3); rrect(c, -50, -240, 14, 240, 4, '#5a3a20', { lw: 4 }); rrect(c, -60, -120, 120, 18, 4, '#6a4a2a', { lw: 4 }); rrect(c, 36, -120, 14, 120, 4, '#5a3a20', { lw: 4 }); c.restore();
    for (let k = 0; k < 3; k++) velaSimples(c, 1060 + k * 60, CH - 220 + fm, 0.9, t, velas, k);
    if (roxo > 0) { simbolo(c, 960, 40, 190 * (0.5 + 0.5 * roxo), t, roxo); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.25 * roxo; c.fillStyle = '#7020c0'; c.fillRect(X0, -800, XW, 2600); c.restore(); }
  });
}
export function camaPais(c, x, y = CH) { rrect(c, x - 300, y - 300, 40, 300, 8, '#5a3a24', { lw: 6 }); rrect(c, x - 280, y - 170, 560, 110, 14, '#6a4a2a', { lw: 6 }); rrect(c, x - 270, y - 220, 540, 70, 22, '#d8ccb0', { lw: 5 }); rrect(c, x - 250, y - 270, 150, 70, 26, '#eee6d4', { lw: 4 }); }
export function berco(c, x, y, t, flutua = 0) { c.save(); c.translate(x, y - flutua * 40); shape(c, cc => { cc.moveTo(-130, -160); cc.lineTo(130, -160); cc.quadraticCurveTo(140, -40, 0, -30); cc.quadraticCurveTo(-140, -40, -130, -160); cc.closePath(); }, '#8a6a42', { lw: 5 }); for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 120, -40); cc.quadraticCurveTo(s * 60, 20, 0, 20); }, null, { stroke: '#6a4a2a', lw: 6 }); c.restore(); }

// ---------- cristal gigante ----------
export function cristal(c, x, y, s, t, { racha = 0, brilho = 0.5, cor = '#7ad0ff', apagado = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const corV = mix(cor, '#3a4050', apagado);
  if (brilho > 0 && apagado < 0.9) glow(c, 0, -160, 320, corV, brilho * (1 - apagado));
  poly(c, [[0, -360], [90, -230], [80, -40], [0, 0], [-80, -40], [-90, -230]], corV, { lw: 6 });
  poly(c, [[0, -360], [30, -230], [24, -40], [0, 0], [-20, -40], [-34, -230]], mix(corV, '#ffffff', 0.35), { stroke: null, alpha: 0.6 });
  if (racha > 0) { c.save(); c.strokeStyle = '#1a0a2a'; c.lineWidth = 5; const r = rng(5); const n = Math.ceil(racha * 6); for (let k = 0; k < n; k++) { let px = (r() - 0.5) * 60, py = -60 - r() * 260; c.beginPath(); c.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (r() - 0.5) * 60; py += (r() - 0.5) * 70; c.lineTo(px, py); } c.stroke(); if (racha > 0.5) { c.save(); c.strokeStyle = '#d0a0ff'; c.lineWidth = 2; c.shadowColor = '#b050ff'; c.shadowBlur = 14; c.stroke(); c.restore(); } } c.restore(); }
  c.restore();
}
export function pedestal(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -110, -40, 220, 40, 8, '#8a8a96', { lw: 5 }); rrect(c, -80, -110, 160, 70, 6, '#9a9aa6', { lw: 5 }); rrect(c, -100, -130, 200, 24, 6, '#aaaab6', { lw: 4 }); c.restore(); }
export function salaCristal(st, t, { racha = 0 } = {}) {
  st.mundo(c => { pedraParede(c, X0, -800, XW, 1800, '#262a3a'); for (const x of [300, 1620]) { rrect(c, x - 60, -200, 120, 1200, 10, '#343a4e', { lw: 6 }); } vgrad(c, X0, CH, XW, 800, [[0, '#2a2e3e'], [1, '#14161e']]); magicCircle(c, 960, CH + 40, 380, '#6ac8ff', 0.4, t, 4, 0.25); pedestal(c, 960, CH, 1.4); cristal(c, 960, CH - 160, 1.6, t, { racha, brilho: 0.6 + 0.3 * Math.sin(t * 3) }); });
}

// ---------- painéis históricos (ilustrações em pergaminho animadas) ----------
export function pergaminho(c, t, tipo, k = 1) {
  vgrad(c, 0, 0, W, H, [[0, '#d8c49a'], [1, '#b89a6a']]); const r = rng(2); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,80,40,${0.05 + r() * 0.08})`; c.beginPath(); c.arc(r() * W, r() * H, 20 + r() * 120, 0, TAU); c.fill(); }
  c.save(); c.strokeStyle = '#4a2e1a'; c.lineWidth = 10; c.strokeRect(60, 50, W - 120, H - 100); c.lineWidth = 3; c.strokeRect(80, 70, W - 160, H - 140); c.restore();
  const tinta = '#2a1a10';
  const homem = (x, y, s, braco = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = tinta; c.beginPath(); c.arc(0, -150, 30, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-40, -110); c.lineTo(40, -110); c.lineTo(60, 0); c.lineTo(-60, 0); c.closePath(); c.fill(); c.lineWidth = 12; c.strokeStyle = tinta; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, -100); c.lineTo(70 + braco * 20, -160 - braco * 40); c.stroke(); c.restore(); };
  if (tipo === 'feiticeiro') { homem(960, 860, 2.2, 1); line(c, [[1130, 520], [1130, 860]], tinta, 14); magiaRoxa(c, 1130, 480, 140 + Math.sin(t * 3) * 10, t, 0.9 * k); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t; rune(c, 960 + Math.cos(an) * 420, 520 + Math.sin(an) * 220, 26, i, '#6a2a9a', 0.8, 4); } }
  if (tipo === 'cidades') { for (let i = 0; i < 7; i++) { const x = 300 + i * 220, h = 300 + (i % 3) * 120, cai = clamp(k * 1.4 - i * 0.12); c.save(); c.translate(x, 880); c.rotate(cai * (i % 2 ? 0.5 : -0.5)); c.fillStyle = tinta; c.fillRect(-50, -h, 100, h); for (let j = 0; j < 3; j++) c.fillRect(-60 + j * 44, -h - 30, 30, 30); c.restore(); } magiaRoxa(c, 960, 360, 200, t, 0.7 * k, { runas: false }); for (let i = 0; i < 12; i++) { const rr = rng(i), q = (t * 0.5 + rr()) % 1; c.fillStyle = tinta; c.beginPath(); c.arc(200 + rr() * 1500, 880 - q * 500, 6 + rr() * 8, 0, TAU); c.fill(); } }
  if (tipo === 'guerra') { for (let i = 0; i < 14; i++) { const lado = i < 7 ? -1 : 1, x = 960 + lado * (160 + (i % 7) * 100) - lado * k * 120, y = 860 + (i % 2) * 30; homem(x, y, 1.0); line(c, [[x + lado * -30, y - 80], [x + lado * -30, y - 320]], tinta, 6); } for (let i = 0; i < 5; i++) { const q = (t * 0.8 + i / 5) % 1; c.save(); c.globalAlpha = 1 - q; c.fillStyle = '#7a2a1a'; c.beginPath(); c.arc(960 + Math.sin(i * 3) * 200, 600 - q * 200, 30 + q * 60, 0, TAU); c.fill(); c.restore(); } }
  if (tipo === 'juramento') { rrect(c, 560, 700, 800, 60, 10, '#6a4a2a', { lw: 5 }); for (let i = 0; i < 5; i++) { const x = 640 + i * 160; homem(x, 700, 1.2, 1); c.fillStyle = '#c8a040'; poly(c, [[x - 30, 500], [x - 20, 470], [x, 490], [x + 20, 470], [x + 30, 500]], '#c8a040', { lw: 3 }); } glow(c, 960, 520, 300, '#ffd890', 0.3 * k); }
  if (tipo === 'fogueira') { for (let i = 0; i < 9; i++) { const x = 760 + (i % 3) * 140 + Math.floor(i / 3) * 30, y = 860 - Math.floor(i / 3) * 50; rrect(c, x - 60, y - 40, 120, 40, 4, '#5a3a20', { lw: 3 }); } for (let i = 0; i < 10; i++) { const q = (t * 1.2 + i / 10) % 1; c.save(); c.globalAlpha = 1 - q; shape(c, cc => { const x = 900 + Math.sin(i * 2) * 120, y = 780 - q * 380; cc.moveTo(x - 30, y + 40); cc.quadraticCurveTo(x, y - 60 - q * 20, x + 30, y + 40); cc.closePath(); }, ['#e8702a', '#f4b030', '#c8401a'][i % 3], { lw: 2 }); c.restore(); } glow(c, 900, 700, 360, '#ff9030', 0.4); homem(400, 880, 1.4, 1); homem(1500, 880, 1.4, 1); }
  if (tipo === 'simbolos') { simbolo(c, 960, 500, 260, t, 1 - k * 0.8, '#5a2a8a'); c.save(); c.globalAlpha = k; c.strokeStyle = tinta; c.lineWidth = 22; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = clamp(k * 3 - i); if (q <= 0) continue; c.beginPath(); c.moveTo(700, 300 + i * 160); c.lineTo(700 + 520 * q, 340 + i * 160); c.stroke(); } c.restore(); }
  if (tipo === 'condenado') { homem(960, 880, 1.8); for (let i = 0; i < 6; i++) line(c, [[960 + Math.cos(i) * 80, 700 + Math.sin(i * 2) * 60], [960 + Math.cos(i) * 300, 600 + Math.sin(i * 2) * 200]], '#6a6a6a', 6); for (const x of [600, 1320]) { homem(x, 880, 1.4); line(c, [[x + 40, 780], [x + 40, 420]], tinta, 8); poly(c, [[x + 28, 420], [x + 40, 370], [x + 52, 420]], tinta, { stroke: null }); } }
  // vinheta queimada
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); g.addColorStop(0, 'rgba(60,30,10,0)'); g.addColorStop(1, 'rgba(60,30,10,0.65)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// ---------- vilarejo ----------
export function vilarejo(st, t, { fase = 'dia', fogo = 0, raio = 0 } = {}) {
  const noite = fase === 'noite' || fase === 'tempestade';
  ceu(st, t, fase, { base: 600, raio, estrelas: fase === 'noite' ? 0.6 : 0 });
  st.camada(0.3, c => montanhas(c, 560, noite ? '#22283c' : '#8a9ab8', 360, 11));
  st.camada(0.6, c => { for (let i = 0; i < 10; i++) arvore(c, -800 + i * 420, 700, 1.6, noite ? '#1a3020' : '#4a8a4a'); });
  st.mundo(c => {
    const casas = [[-700, 360, 300], [-260, 400, 340], [200, 340, 320], [680, 420, 360], [1180, 360, 300], [1620, 400, 340], [2080, 380, 320], [2560, 360, 300]];
    casas.forEach(([x, w, h], i) => { casa(c, x, 880, w, h, { parede: noite ? '#7a7280' : '#f2e6cc', viga: noite ? '#3a2a22' : '#6a4022', telhado: noite ? '#5a3a3a' : '#b8553a', fumaca: !noite, t, seed: i + 2 }); if (noite && fogo <= 0) glow(c, x, 880 - h * 0.4, 70, '#ffc060', 0.45); });
    vgrad(c, X0, 870, XW, 900, [[0, noite ? '#4a4450' : '#c8b898'], [1, noite ? '#2a2630' : '#a89878']]);
    for (let y = 900; y < 1800; y += 46) for (let x = X0 + ((y / 46) % 2) * 30; x < X0 + XW; x += 64) rrect(c, x, y, 58, 40, 8, null, { stroke: noite ? 'rgba(0,0,0,0.25)' : 'rgba(80,60,40,0.18)', lw: 2 });
    // poço
    rrect(c, 900, 900, 200, 100, 10, noite ? '#5a5a62' : '#9a9aa4', { lw: 5 }); for (const s of [-1, 1]) line(c, [[1000 + s * 90, 900], [1000 + s * 90, 760]], '#5a3a22', 10); poly(c, [[880, 770], [1000, 700], [1120, 770]], noite ? '#4a3030' : '#a8483a', { lw: 5 });
    cerca(c, -900, -500, 1010, noite ? '#4a3a2a' : '#8a5a30');
    if (fogo > 0) for (let i = 0; i < casas.length; i++) if (i % 2 === 0 || fogo > 0.6) { const [x, w, h] = casas[i]; fogoChama(c, x, 880 - h * 0.6, 1 + (i % 3) * 0.3, t, i, fogo); }
  });
  if (fogo > 0) st.camada(0.9, c => { for (let i = 0; i < 30; i++) { const r = rng(i + 70), q = (t * (0.3 + r() * 0.3) + r()) % 1; sparkle(c, r() * 2400 - 200, 900 - q * 900, 5 + r() * 6, '#ffb040', (1 - q) * fogo); } });
}
export function fogoChama(c, x, y, s, t, i = 0, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; glow(c, x, y, 220 * s, '#ff7a20', 0.6); for (let k = 0; k < 6; k++) { const q = (t * 1.6 + k / 6 + i * 0.37) % 1, xx = x + Math.sin(k * 2 + i) * 50 * s, yy = y + 40 * s - q * 200 * s, r = (60 - q * 40) * s; shape(c, cc => { cc.moveTo(xx - r * 0.7, yy + r * 0.6); cc.quadraticCurveTo(xx - r * 0.5, yy - r * 0.6, xx, yy - r * 1.4); cc.quadraticCurveTo(xx + r * 0.5, yy - r * 0.6, xx + r * 0.7, yy + r * 0.6); cc.closePath(); }, ['#ff5a1a', '#ff9a2a', '#ffd040'][k % 3], { stroke: null, alpha: 1 - q * 0.6 }); } for (let k = 0; k < 3; k++) { const q = (t * 0.4 + k / 3 + i * 0.2) % 1; cloud(c, x + Math.sin(t + k) * 40 * s, y - 160 * s - q * 300 * s, (30 + q * 50) * s, `rgba(30,24,30,${0.5 * (1 - q)})`, { seed: k + i }); } c.restore(); }

// ---------- salão do castelo ----------
export function salao(st, t, { escuro = 0, quebra = -1, raioRoxo = 0 } = {}) {
  st.mundo(c => {
    pedraParede(c, X0, -900, XW, 1900, mix('#6a6070', '#2a2238', escuro));
    // vitrais
    for (let k = 0; k < 4; k++) { const x = -200 + k * 760; rrect(c, x, -300, 260, 620, 130, '#3a3040', { lw: 8 }); c.save(); c.beginPath(); c.roundRect(x + 16, -284, 228, 588, 114); c.clip(); const cores = ['#d84a4a', '#4a7ad8', '#e8c040', '#4ab07a']; for (let j = 0; j < 12; j++) { c.fillStyle = mix(cores[(j + k) % 4], '#1a1420', escuro * 0.7); c.fillRect(x + 16 + (j % 3) * 76, -284 + Math.floor(j / 3) * 148, 76, 148); } c.restore(); line(c, [[x + 92, -284], [x + 92, 304]], '#3a3040', 6); line(c, [[x + 168, -284], [x + 168, 304]], '#3a3040', 6);
      if (quebra >= 0) { const dt = quebra; const r = rng(k + 5); for (let i = 0; i < 14; i++) { const px = x + 130 + (r() - 0.5) * 200 + (r() - 0.5) * 900 * dt, py = 0 + (r() - 0.5) * 400 + 1200 * dt * dt - 300 * dt; c.save(); c.translate(px, py); c.rotate(dt * 8 * r()); poly(c, [[-14, -10], [16, -6], [0, 18]], cores[i % 4], { lw: 2, alpha: clamp(1.4 - dt) }); c.restore(); } } }
    for (let k = 0; k < 5; k++) { const x = -560 + k * 760 + 380; rrect(c, x - 70, -900, 140, 1840, 10, mix('#7a7080', '#342c40', escuro), { lw: 6 }); rrect(c, x - 90, CH - 60, 180, 60, 6, mix('#8a8090', '#3a3248', escuro), { lw: 5 }); }
    for (const x of [-140, 1940]) { shape(c, cc => { cc.moveTo(x - 90, -400); cc.lineTo(x + 90, -400); cc.lineTo(x + 90, 220); cc.lineTo(x, 170); cc.lineTo(x - 90, 220); cc.closePath(); }, mix('#a8282a', '#4a1418', escuro), { lw: 5 }); circle(c, x, -100, 40, mix('#e8c040', '#5a4a20', escuro), { lw: 4 }); }
    vgrad(c, X0, CH, XW, 800, [[0, mix('#5a4e5a', '#1e1828', escuro)], [1, mix('#3a3440', '#100c16', escuro)]]); rrect(c, 560, CH, 800, 800, 0, mix('#8a2a2a', '#3a1018', escuro), { stroke: null });
    if (raioRoxo > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3 * raioRoxo; c.fillStyle = '#7020c0'; c.fillRect(X0, -900, XW, 2700); c.restore(); }
  });
}

// ---------- sala escondida (biblioteca secreta) ----------
export function salaEscondida(st, t, { simb = 0 } = {}) {
  st.mundo(c => { pedraParede(c, X0, -800, XW, 1800, '#2e2a36'); estante(c, 160, 160, 520, 780, 3); estante(c, 1260, 160, 520, 780, 7); vgrad(c, X0, CH, XW, 800, [[0, '#3a3028'], [1, '#1a1410']]);
    rrect(c, 760, CH - 240, 400, 30, 6, '#5a3a24', { lw: 5 }); for (const s of [-1, 1]) rrect(c, 960 + s * 170 - 10, CH - 210, 20, 210, 4, '#4a2e1a', { lw: 4 }); livro(c, 960, CH - 280, 0.7, t, { brilho: 0.4 + simb * 0.6, cor: simb > 0 ? '#c070ff' : '#7fd8ff', flutuar: false, simbolo: 0 }); for (const x of [800, 1120]) velaSimples(c, x, CH - 240, 0.8, t, 1, x);
    if (simb > 0) { c.save(); c.translate(960, CH + 90); c.scale(1, 0.3); simbolo(c, 0, 0, 340, t, simb); c.restore(); } });
}

// ---------- floresta de treino ----------
export function floresta(st, t, { dano = 0, fase = 'dia' } = {}) {
  ceu(st, t, fase, { base: 600 });
  st.camada(0.3, c => { vgrad(c, X0, 760, XW, 1600, [[0, fase === 'dia' ? '#5a8a44' : '#22301e'], [1, '#2a4a22']]); for (let i = 0; i < 16; i++) { const x = -1000 + i * 300; rrect(c, x - 20, 200, 40, 600, 6, fase === 'dia' ? '#5a6a50' : '#2a3428', { stroke: null }); circle(c, x, 240, 160, fase === 'dia' ? '#4a7a50' : '#1e3020', { stroke: null }); } });
  st.camada(0.6, c => { vgrad(c, X0, 860, XW, 1600, [[0, fase === 'dia' ? '#62944a' : '#26341f'], [1, '#2e5026']]); for (let i = 0; i < 9; i++) { const x = -800 + i * 480; rrect(c, x - 40, 100, 80, 800, 10, '#5a3e28', { lw: 6 }); for (const [dx, dy, r] of [[0, 120, 220], [-140, 200, 160], [140, 220, 170]]) circle(c, x + dx, dy, r, fase === 'dia' ? '#3a7a44' : '#1a3a24', { lw: 6 }); } for (let i = 0; i < 20; i++) { const r = rng(i), x = r() * 2600 - 300, y = ((t * (12 + r() * 10) + r() * 900) % 900) + 100; sparkle(c, x, y, 5, '#e8f8c0', 0.5); } });
  st.mundo(c => { vgrad(c, X0, 880, XW, 900, [[0, fase === 'dia' ? '#6a9a4a' : '#2a3a24'], [1, '#3a5a2a']]); for (let i = 0; i < 40; i++) { const r = rng(i + 40); line(c, [[r() * 3000 - 500, 900 + r() * 200], [r() * 3000 - 500 + 6, 880 + r() * 200]], '#4a7a3a', 4); }
    if (dano > 0) { c.save(); c.globalAlpha = dano; ellipse(c, 1100, 990, 420, 70, '#3a2a1e', { lw: 4 }); ellipse(c, 1100, 990, 300, 44, '#24180e', { stroke: null }); for (let k = 0; k < 3; k++) { c.save(); c.translate(700 + k * 420, 930); c.rotate((k - 1) * 1.3); rrect(c, -30, -400, 60, 400, 10, '#5a3e28', { lw: 5 }); c.restore(); } c.restore(); } });
}
export function pedra(c, x, y, s = 1, cor = '#8a8a90') { ellipse(c, x, y, 36 * s, 26 * s, cor, { lw: 4 }); ellipse(c, x - 10 * s, y - 8 * s, 12 * s, 6 * s, 'rgba(255,255,255,0.25)', { stroke: null }); }

// ---------- torre antiga, mapa, castelo esquecido, caminho ----------
export function torreAntiga(c, x, base, s, t, brilho = 0) { c.save(); c.translate(x, base); c.scale(s, s); rrect(c, -60, -700, 120, 700, 8, '#3a3448', { lw: 6 }); for (let k = 0; k < 6; k++) rrect(c, -20, -640 + k * 100, 40, 50, 18, brilho > 0 ? mix('#2a2238', '#c070ff', brilho) : '#2a2238', { lw: 3 }); poly(c, [[-90, -700], [0, -900], [90, -700]], '#2a2438', { lw: 6 }); if (brilho > 0) { glow(c, 0, -820, 300, '#b050ff', brilho); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.4 * brilho; c.fillStyle = '#c070ff'; c.beginPath(); c.moveTo(-20, -900); c.lineTo(20, -900); c.lineTo(80, -3000); c.lineTo(-80, -3000); c.fill(); c.restore(); } c.restore(); }
export function mapa(c, t, revela = 1, caminho = 0) {
  vgrad(c, 0, 0, W, H, [[0, '#2a1e14'], [1, '#140e0a']]); c.save(); c.translate(960, 540); c.rotate(-0.02);
  rrect(c, -820, -460, 1640, 920, 20, '#d8c49a', { lw: 8 }); c.save(); c.beginPath(); c.roundRect(-800, -440, 1600, 880, 14); c.clip();
  const r = rng(6); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(120,80,40,${0.05 + r() * 0.06})`; c.beginPath(); c.arc((r() - 0.5) * 1600, (r() - 0.5) * 880, 30 + r() * 120, 0, TAU); c.fill(); }
  const terr = [[-560, -200, '#8aa86a'], [-120, -260, '#a8b878'], [360, -160, '#98a8b8'], [-420, 180, '#c8b078'], [120, 160, '#9ab088'], [560, 220, '#b8a0a8']];
  terr.forEach(([x, y, cor], i) => { const a = clamp(revela * 6 - i); if (a <= 0) return; c.save(); c.globalAlpha = a * 0.8; shape(c, cc => { for (let k = 0; k <= 10; k++) { const an = k / 10 * TAU, rr = 200 + Math.sin(k * 3 + i) * 50; k ? cc.lineTo(x + Math.cos(an) * rr * 1.3, y + Math.sin(an) * rr) : cc.moveTo(x + Math.cos(an) * rr * 1.3, y + Math.sin(an) * rr); } cc.closePath(); }, cor, { stroke: '#5a3a20', lw: 4 }); c.restore(); });
  for (let k = 0; k < 12; k++) { const x = -700 + k * 130, y = -380 + Math.sin(k) * 20; poly(c, [[x - 30, y + 30], [x, y - 20], [x + 30, y + 30]], '#7a6a5a', { lw: 3 }); }
  const ruinas = [[-200, -40], [420, -60], [600, 320], [-560, 300]]; ruinas.forEach(([x, y], i) => { const a = clamp(revela * 5 - 2 - i * 0.5); if (a <= 0) return; c.save(); c.globalAlpha = a; for (let j = 0; j < 3; j++) rrect(c, x - 30 + j * 22, y - 30 - (j % 2) * 16, 16, 40 + (j % 2) * 16, 2, '#5a4a3a', { lw: 2 }); simbolo(c, x, y - 60, 22, t, 0.8 * a, '#8a3ac8'); c.restore(); });
  // vila e caminho pontilhado
  circle(c, -620, 300, 12, '#a8483a', { lw: 3 }); if (caminho > 0) { c.save(); c.setLineDash([14, 12]); c.strokeStyle = '#6a2a1a'; c.lineWidth = 6; c.beginPath(); const pts = [[-620, 300], [-480, 120], [-300, 40], [-200, -40], [100, -160], [420, -60]]; const n = caminho * (pts.length - 1); c.moveTo(...pts[0]); for (let i = 1; i <= Math.floor(n); i++) c.lineTo(...pts[i]); const i = Math.floor(n), f = n - i; if (i < pts.length - 1) c.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)); c.stroke(); c.restore(); }
  c.restore(); rrect(c, -820, -460, 1640, 920, 20, null, { stroke: '#4a2e1a', lw: 8 }); c.restore();
}
export function casteloEsquecido(st, t, { simb = 1 } = {}) {
  st.mundo(c => { pedraParede(c, X0, -800, XW, 1800, '#1a1622'); rrect(c, 640, 60, 640, 760, 320, '#0a0812', { lw: 10 }); c.save(); c.beginPath(); c.roundRect(660, 80, 600, 740, 300); c.clip(); vgrad(c, 660, 80, 600, 740, [[0, '#0c0818'], [1, '#2a1a44']]); const r = rng(3); for (let i = 0; i < 60; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t + i); c.fillStyle = '#ffffff'; c.fillRect(660 + r() * 600, 80 + r() * 500, 2, 2); } c.globalAlpha = 1; simbolo(c, 960, 320, 130, t, simb); montanhas(c, 820, '#0e0a18', 140, 21, null); c.restore();
    for (const x of [520, 1400]) rrect(c, x - 50, -200, 100, 1200, 8, '#221c2c', { lw: 6 }); vgrad(c, X0, CH, XW, 800, [[0, '#1e1828'], [1, '#08060c']]); for (let i = 0; i < 6; i++) { const rr = rng(i + 4); rrect(c, 300 + rr() * 1300, CH - 30 - rr() * 30, 60 + rr() * 80, 40, 6, '#2a2432', { lw: 3 }); } });
}
export function caminhoMontanhas(st, t, { fase = 'amanhecer' } = {}) {
  ceu(st, t, fase, { base: 620 });
  st.camada(0.25, c => montanhas(c, 620, '#5a6080', 460, 31));
  st.camada(0.5, c => { montanhas(c, 760, '#4a5070', 300, 33); torreAntiga(c, 2200, 760, 0.6, t, 0); });
  st.mundo(c => { vgrad(c, X0, 820, XW, 1000, [[0, '#6a7a5a'], [1, '#3a4a32']]); shape(c, cc => { cc.moveTo(-1200, 1300); cc.quadraticCurveTo(400, 960, 2600, 840); cc.lineTo(2600, 880); cc.quadraticCurveTo(500, 1040, -600, 1300); cc.closePath(); }, '#b8a888', { lw: 4 }); for (let i = 0; i < 18; i++) { const r = rng(i + 3); arvore(c, -600 + r() * 3200, 860 + r() * 220, 0.4 + r() * 0.4, '#3a6a44'); } });
}

// ---------- filtros ----------
export function frioF(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.4 * a; c.fillStyle = '#5a6aa8'; c.fillRect(0, 0, W, H); c.restore(); }
export function quenteF(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.45 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
export function roxoF(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.6 * a; c.fillStyle = '#8a30e0'; c.fillRect(0, 0, W, H); c.restore(); }
export function distorcao(st, a, t) { if (a <= 0.01) return; const c = st.c, cv = c.canvas; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const h = cv.height / 18; for (let i = 0; i < 18; i++) { const dx = Math.sin(t * 9 + i * 1.7) * 14 * a * (cv.width / 1920); c.drawImage(cv, 0, i * h, cv.width, h, dx, i * h, cv.width, h); } c.restore(); }
