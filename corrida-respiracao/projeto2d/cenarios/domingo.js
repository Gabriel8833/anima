// DOMINGO À NOITE — rua ao anoitecer, quarto à noite (TV, janela, relógio), vista da janela, fachada com a janela acesa, praia das lembranças.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { casa as casaRua, poste, fios } from './bairro.js';
import { skyline, carro, relogioParede } from './infancia.js';
import { despertador, bicicleta } from './rua.js';
export { bicicleta, relogioParede, despertador };

export const W = 1080, H = 1920, CHAO = 1700;
export const QN = { cama0: 120, cama1: 960, colchao: 1500, travX: 250, criado: 10, tv: 1200, jan: 1720, janY: 560, janW: 480, janH: 640, mesa: 2420, relX: 560, relY: 640 };

// ---------- céu de domingo: k = 0 fim de tarde (azul-roxo com faixa laranja) → 1 noite ----------
export function ceuD(c, x, y, w, h, t, k = 0, { lua = true } = {}) {
  vgrad(c, x, y, w, h, [[0, mix('#2a3a78', '#060a22', k)], [0.45, mix('#5a4a98', '#141a40', k)], [0.78, mix('#c8708a', '#2a2450', k)], [1, mix('#f8a868', '#3a2e58', k)]]);
  const r = rng(11); for (let i = 0; i < 80; i++) circle(c, x + r() * w, y + r() * h * 0.7, 1.2 + r() * 2, '#ffffff', { stroke: null, alpha: sstep(0.2, 0.8, k) * (0.3 + 0.6 * Math.abs(Math.sin(t * 0.8 + i))) });
  if (lua) { const lx = x + w * 0.72, ly = y + h * 0.2; glow(c, lx, ly, 220, '#c8d8ff', 0.25 + 0.25 * k); circle(c, lx, ly, 38, '#f4f0dc', { stroke: null, alpha: 0.6 + 0.4 * k }); circle(c, lx + 14, ly - 8, 34, mix('#3a3e78', '#0c1030', k), { stroke: null, alpha: 0.9 }); }
  for (let i = 0; i < 3; i++) cloud(c, x + ((i * 420 + t * 6) % (w + 600)) - 300, y + h * (0.35 + i * 0.12), 1.5, mix('#8a6aa8', '#22264a', k), { seed: i + 3, alpha: 0.55 });
}
function arvoreV(c, x, y, s, t, k) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [6, -260]], mix('#4a3428', '#1a1418', k * 0.6), 26); const sw = Math.sin(t * 0.9 + x) * 10; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; circle(c, Math.cos(a) * 90 + sw * (1 + Math.sin(a)) * 0.6 + Math.sin(t * 1.7 + i) * 4, -320 + Math.sin(a) * 70, 80, mix(['#3a6a5a', '#4a7a62', '#2f5a50'][i % 3], '#141a2a', 0.5 + k * 0.3), { lw: 4 }); } circle(c, sw * 0.6, -330, 90, mix('#4a7a62', '#141a2a', 0.5 + k * 0.3), { lw: 4 }); c.restore(); }

// ---------- a rua do bairro no domingo à noite: luzes acendendo uma a uma ----------
// k: escurecer (0..1), acende: 0..1 quantas casas acenderam, carros: [[x, flip]], pessoa: fn(c)
export function ruaDomingo(st, t, { k = 0.3, acende = 0.5, desf = 1, carros = [], extra = null, frente = null } = {}) {
  st.camada(0.04, c => ceuD(c, -2500, -1400, 6500, 3000, t, k));
  camadaDesf(st, 0.3, 5 * desf, c => { skyline(c, -2500, 1300, 6500, t, { noite: 0.4 + 0.6 * acende, cor: mix('#2a2a50', '#0e1024', k), seed: 7, escala: 1.2 }); });
  const casas = [];
  camadaDesf(st, 0.82, 1.6 * desf, c => { let x = -2600, i = 0; while (x < 5000) { const w = 420 + (i * 97) % 160, h = 470 + (i * 53) % 160; const lz = sstep((i * 0.37) % 1 * 0.8, (i * 0.37) % 1 * 0.8 + 0.12, acende); casaRua(c, x, w, h, i, { luzes: lz, t, cortina: 0.9 }); casas.push([x, w, h, lz]); x += w + 60; i++; } });
  st.mundo(c => {
    vgrad(c, -4000, 1600, 11000, 140, [[0, '#a8a4a8'], [1, '#8a8690']]); for (let x = -4000; x < 7000; x += 120) line(c, [[x, 1600], [x - 30, 1740]], 'rgba(0,0,0,0.12)', 3);
    rrect(c, -4000, 1738, 11000, 26, 0, '#c8c4c8', { lw: 4 }); vgrad(c, -4000, 1764, 11000, 1200, [[0, '#3a3a48'], [1, '#22222c']]);
    for (let x = -4000; x < 7000; x += 360) rrect(c, x, 2020, 180, 14, 4, '#d8c870', { stroke: null, alpha: 0.5 });
    for (let k2 = 0; k2 < 6; k2++) arvoreV(c, -1800 + k2 * 1250, 1680, 1, t, k);
    for (const x of [-1500, 300, 2100, 3900]) poste(c, x, { luz: sstep(0.1, 0.4, acende), t });
    fios(c, t);
    for (const [cx, fl] of carros) { carro(c, cx, 1930, 1.1, { cor: '#5a6a8a', flip: fl, farol: 1 }); }
    extra?.(c);
  });
  // noite: escurece tudo e devolve as luzes (janelas, postes, faróis)
  tintaD(st, mix('#8a7ab8', '#3a3a7a', k), 0.45 + 0.25 * k);
  st.camada(0.82, c => { c.save(); c.globalCompositeOperation = 'screen'; for (const [x, w, h, lz] of casas) if (lz > 0.05) glow(c, x + w * 0.29, 1600 - h + 70 + h * 0.15, w * 0.5, '#ffb860', 0.5 * lz); c.restore(); });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; for (const x of [-1500, 300, 2100, 3900]) { glow(c, x + 160, 900, 260, '#ffc070', 0.6 * sstep(0.1, 0.4, acende)); shape(c, cc => { cc.moveTo(x + 140, 890); cc.lineTo(x + 180, 890); cc.lineTo(x + 320, 1700); cc.lineTo(x, 1700); cc.closePath(); }, 'rgba(255,200,120,0.10)', { stroke: null, alpha: sstep(0.1, 0.4, acende) }); }
    for (const [cx, fl] of carros) { const fx = cx + fl * 230 * 1.1; shape(c, cc => { cc.moveTo(fx, 1830); cc.lineTo(fx + fl * 700, 1760); cc.lineTo(fx + fl * 700, 1960); cc.closePath(); }, 'rgba(255,240,190,0.25)', { stroke: null }); glow(c, fx, 1830, 90, '#fff0c0', 0.8); glow(c, cx - fl * 240, 1840, 60, '#ff4030', 0.6); }
    c.restore(); });
  if (frente) camadaDesf(st, 1.35, 9 * desf, frente);
}

// ---------- vista da janela (recortada no retângulo): prédios, casas, uma TV piscando lá longe, carro passando ----------
export function vistaJanela(c, x, y, w, h, t, { k = 0.8, acende = 1, carroT = null, ceu = true } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  ceuD(c, x - 40, y - 40, w + 80, h * 0.9, t, k, { lua: true });
  skyline(c, x - 60, y + h * 0.62, w + 120, t, { noite: acende, cor: '#121632', seed: 4, escala: 0.8 });
  // prédio perto com janelas (uma delas com TV azul piscando)
  const px = x + w * 0.62, py = y + h * 0.36; rrect(c, px, py, w * 0.42, h, 2, '#1c2040', { stroke: null });
  for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) { const wx = px + 18 + q * 56, wy = py + 24 + r * 70, on = ((r * 3 + q) * 7) % 5 < 2 && acende > (r * 3 + q) / 20; rrect(c, wx, wy, 38, 44, 2, on ? '#ffc878' : '#0e1228', { stroke: null }); if (r === 2 && q === 1) { const f = 0.5 + 0.5 * Math.sin(t * 7) * Math.sin(t * 2.3); rrect(c, wx, wy, 38, 44, 2, mix('#3a6ad8', '#a8d0ff', f), { stroke: null }); glow(c, wx + 19, wy + 22, 50, '#8ab8ff', 0.5); } }
  // rua lá embaixo
  rrect(c, x - 20, y + h * 0.86, w + 40, h, 0, '#1a1a26', { stroke: null });
  if (carroT !== null) { const cx = lerp(x - 200, x + w + 200, carroT); rrect(c, cx - 50, y + h * 0.9, 100, 26, 8, '#4a5068', { stroke: null }); glow(c, cx + 52, y + h * 0.91, 50, '#fff0c0', 0.9); glow(c, cx - 52, y + h * 0.92, 24, '#ff4030', 0.7); }
  for (let i = 0; i < 3; i++) { const lx = x + 60 + i * 200; glow(c, lx, y + h * 0.86, 70, '#ffc070', 0.5); }
  c.restore();
}
// ---------- o quarto à noite ----------
function janelaQ(c, t, { k = 0.8, acende = 1, vento = 0.3, carroT = null } = {}) {
  const { jan: x0, janY: y, janW: w, janH: h } = QN, x = x0 - w / 2;
  rrect(c, x - 26, y - 26, w + 52, h + 52, 6, '#3a3a58', { lw: 5 });
  vistaJanela(c, x, y, w, h, t, { k, acende, carroT });
  line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#3a3a58', 12); line(c, [[x, y + h * 0.42], [x + w, y + h * 0.42]], '#3a3a58', 10);
  for (const [a, b] of [[0.1, 0.35], [0.55, 0.75]]) shape(c, cc => { cc.moveTo(x + w * a, y + h); cc.lineTo(x + w * (a + 0.12), y + h); cc.lineTo(x + w * (b + 0.12), y); cc.lineTo(x + w * b, y); cc.closePath(); }, 'rgba(255,255,255,0.06)', { stroke: null });   // reflexo no vidro
  rrect(c, x - 40, y + h + 22, w + 80, 22, 4, '#4a4a68', { lw: 4 });
  // cortinas balançando com o vento
  for (const s of [-1, 1]) { const cx = s < 0 ? x - 70 : x + w + 10, sw = Math.sin(t * 1.3 + s) * 30 * vento + Math.sin(t * 2.9) * 10 * vento; shape(c, cc => { cc.moveTo(cx, y - 60); cc.lineTo(cx + 60, y - 60); cc.bezierCurveTo(cx + 60 + sw * (s < 0 ? 1 : -0.4), y + h * 0.3, cx + 60 + sw * 1.4, y + h * 0.7, cx + 60 + sw * 1.8 - (s > 0 ? 30 : 0), y + h + 60); cc.lineTo(cx + sw * 1.6, y + h + 60); cc.bezierCurveTo(cx + sw, y + h * 0.7, cx + sw * 0.4, y + h * 0.3, cx, y - 60); cc.closePath(); }, '#6a5a8a', { lw: 4 }); }
  line(c, [[x - 110, y - 64], [x + w + 110, y - 64]], '#2a2a3a', 8);
}
function tvQ(c, t, on = 1) {
  const x = QN.tv; rrect(c, x - 200, CHAO - 300, 400, 300, 8, '#3a2e3a', { lw: 5 }); for (const yy of [CHAO - 240, CHAO - 140]) rrect(c, x - 180, yy, 360, 80, 6, '#4a3a48', { lw: 3 });
  rrect(c, x - 170, CHAO - 560, 340, 220, 8, '#14141a', { lw: 5 }); rrect(c, x - 20, CHAO - 340, 40, 40, 4, '#14141a', { lw: 3 });
  if (on) { const f = 0.5 + 0.5 * Math.sin(t * 5) * Math.sin(t * 1.7 + 1); rrect(c, x - 156, CHAO - 546, 312, 192, 4, mix('#2a5ab8', '#8ac0ff', f), { stroke: null }); circle(c, x - 50 + Math.sin(t) * 40, CHAO - 460, 40, mix('#5a8ae0', '#c8e0ff', 1 - f), { stroke: null, alpha: 0.6 }); rrect(c, x - 140, CHAO - 400, 200, 30, 4, 'rgba(20,40,80,0.4)', { stroke: null }); }
}
function camaQ(c) {
  const { cama0: a, cama1: b, colchao: y } = QN;
  rrect(c, a - 40, y - 380, 60, 380 + (CHAO - y), 10, '#4a3a4a', { lw: 5 });
  rrect(c, a, y, b - a, 100, 14, '#c8c4d8', { lw: 5 }); rrect(c, a, y + 100, b - a, 60, 6, '#4a3a4a', { lw: 5 }); for (const s of [a + 30, b - 30]) rrect(c, s - 12, y + 160, 24, CHAO - y - 150, 4, '#3a2e3a', { lw: 4 });
}
export function travesseiroQ(c) { rrect(c, QN.travX - 110, QN.colchao - 50, 220, 70, 30, '#e8e4f0', { lw: 5 }); }
export function cobertaQ(c, x0 = 400, x1 = QN.cama1 + 20) { const y = QN.colchao; shape(c, cc => { cc.moveTo(x0, y - 40); cc.quadraticCurveTo(x0 + 120, y - 90, x0 + 300, y - 70); cc.quadraticCurveTo(x1 - 100, y - 70, x1, y - 40); cc.lineTo(x1 + 10, y + 120); cc.quadraticCurveTo((x0 + x1) / 2, y + 140, x0 - 20, y + 110); cc.closePath(); }, '#4a5a9a', { lw: 5 }); for (let k = 0; k < 4; k++) line(c, [[x0 + 80 + k * 120, y - 50], [x0 + 60 + k * 120, y + 110]], 'rgba(0,0,0,0.12)', 4); }
function criadoQ(c, t, { celular = true, abajur = 0.4 } = {}) {
  const x = QN.criado; rrect(c, x - 90, CHAO - 260, 180, 260, 8, '#4a3a4a', { lw: 5 }); rrect(c, x - 74, CHAO - 230, 148, 80, 6, '#5a4a58', { lw: 3 });
  rrect(c, x - 60, CHAO - 300, 14, 40, 3, '#c8c0b0', { stroke: null }); shape(c, cc => { cc.moveTo(x - 100, CHAO - 380); cc.lineTo(x - 10, CHAO - 380); cc.lineTo(x - 30, CHAO - 300); cc.lineTo(x - 80, CHAO - 300); cc.closePath(); }, mix('#8a7a6a', '#ffe0a8', abajur), { lw: 4 });
  despertador(c, x + 40, CHAO - 262, t, 0);
  if (celular) rrect(c, x - 10, CHAO - 270, 60, 12, 4, '#16161c', { lw: 3 });
}
function mesaQ(c, t, { mochila = 1, zip = 1 } = {}) {
  const x = QN.mesa; rrect(c, x - 300, CHAO - 330, 600, 30, 6, '#5a4a5a', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * 270 - 14, CHAO - 300, 28, 300, 4, '#4a3a4a', { lw: 4 });
  rrect(c, x - 220, CHAO - 470, 200, 140, 8, '#2a2a34', { lw: 4 }); rrect(c, x - 206, CHAO - 456, 172, 104, 3, '#1a1e2a', { stroke: null });   // notebook fechado/desligado
  for (let k = 0; k < 4; k++) rrect(c, x + 60 + k * 34, CHAO - 470 + (k % 2) * 10, 28, 140 - (k % 2) * 10, 3, ['#8a5a5a', '#5a7a9a', '#8a8a5a', '#6a5a8a'][k], { lw: 3 });
  // cadeira com a mochila pronta para segunda-feira
  const cx = x + 40; rrect(c, cx - 90, CHAO - 520, 24, 520, 6, '#2e2e3a', { lw: 4 }); rrect(c, cx - 90, CHAO - 200, 200, 24, 6, '#3a3a48', { lw: 4 }); rrect(c, cx + 86, CHAO - 180, 22, 180, 4, '#2e2e3a', { lw: 4 });
  if (mochila) mochilaD(c, cx - 30, CHAO - 210, zip);
}
export function mochilaD(c, x, y, zip = 1, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -80, -230, 160, 230, 40, '#2a4a6a', { lw: 5 }); rrect(c, -60, -110, 120, 90, 20, '#24405e', { lw: 4 }); line(c, [[-50, -200], [50, -200]], '#e8c860', 3); rrect(c, -6 + lerp(-40, 40, zip), -206, 14, 14, 3, '#e8c860', { lw: 2 }); rrect(c, -30, -250, 60, 30, 14, null, { stroke: '#1a2a3a', lw: 8 }); rrect(c, -40, -150, 80, 30, 6, '#fbf8f0', { lw: 3, alpha: 0.9 }); c.restore(); }
export function quartoNoite(st, t, { desf = 1, k = 0.85, acende = 1, tv = 1, vento = 0.3, carroT = null, abajur = 0.3, celular = true, mochila = 1, zip = 1, hora = [21, 30], extra = null, frente = null, luzTv = 1 } = {}) {
  camadaDesf(st, 0.94, 1.6 * desf, c => {
    vgrad(c, -1200, 0, 4400, CHAO, [[0, '#2e3058'], [1, '#3a3a66']]);
    rrect(c, -1200, CHAO - 120, 4400, 120, 0, '#2a2a4a', { stroke: null });
    janelaQ(c, t, { k, acende, vento, carroT });
    relogioParede(c, QN.relX, QN.relY, hora[0], hora[1], 70);
    for (const [x, y, w, h, cor] of [[-480, 640, 220, 300, '#6a4a7a'], [-180, 720, 160, 200, '#3a6a7a']]) { rrect(c, x, y, w, h, 4, '#2a2232', { lw: 4 }); rrect(c, x + 12, y + 12, w - 24, h - 24, 2, cor, { stroke: null }); circle(c, x + w * 0.6, y + h * 0.35, h * 0.12, '#f4d890', { stroke: null, alpha: 0.7 }); poly(c, [[x + 12, y + h - 12], [x + w * 0.4, y + h * 0.5], [x + w - 12, y + h - 12]], mix(cor, '#000', 0.3), { stroke: null }); }
    rrect(c, 900, 760, 360, 18, 4, '#4a3a4a', { lw: 4 }); for (let i = 0; i < 6; i++) rrect(c, 920 + i * 30, 650, 24, 110, 3, ['#8a5a5a', '#5a7a9a', '#8a8a5a', '#6a5a8a', '#5a8a7a', '#9a6a4a'][i], { lw: 3 }); rrect(c, 1130, 690, 70, 70, 10, '#5a4a6a', { lw: 3 }); for (let i = 0; i < 4; i++) circle(c, 1150 + i * 10, 680 - (i % 2) * 14, 18, '#3a7a5a', { lw: 3 });
    // varal de luzinhas
    shape(c, cc => { cc.moveTo(-700, 420); cc.quadraticCurveTo(300, 560, 1300, 420); }, null, { stroke: '#2a2a3a', lw: 3 }); for (let i = 0; i < 14; i++) { const u = i / 13, xx = lerp(-700, 1300, u), yy = 420 + Math.sin(u * Math.PI) * 140 * 0.5 + 10; circle(c, xx, yy, 8, '#ffd890', { stroke: null, alpha: 0.6 + 0.4 * Math.sin(t * 1.5 + i) }); }
  });
  st.mundo(c => {
    vgrad(c, -1200, CHAO, 4400, 600, [[0, '#4a3e52'], [1, '#2e2636']]); for (let x = -1200; x < 3200; x += 130) line(c, [[x, CHAO], [x + (x - 540) * 0.5, CHAO + 600]], 'rgba(0,0,0,0.2)', 3);
    ellipse(c, QN.tv - 600, CHAO + 110, 420, 50, '#5a4a6a', { stroke: null, alpha: 0.6 });   // tapete
    camaQ(c); travesseiroQ(c); criadoQ(c, t, { celular, abajur }); tvQ(c, t, tv); mesaQ(c, t, { mochila, zip });
    extra?.(c);
  });
  // escurece e devolve as luzes: TV azul, poste pela janela, abajur
  tintaD(st, '#5a5aa0', 0.42);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen';
    if (tv && luzTv) { const f = 0.75 + 0.25 * Math.sin(t * 5) * Math.sin(t * 1.7 + 1); glow(c, QN.tv, CHAO - 450, 700, '#4a8ae8', 0.55 * f * luzTv); glow(c, QN.tv - 500, CHAO - 250, 500, '#3a6ad0', 0.3 * f * luzTv); }
    glow(c, QN.jan, QN.janY + QN.janH * 0.6, 600, '#8a8ad8', 0.25); shape(c, cc => { cc.moveTo(QN.jan - 240, QN.janY + QN.janH); cc.lineTo(QN.jan + 240, QN.janY + QN.janH); cc.lineTo(QN.jan - 100, CHAO + 200); cc.lineTo(QN.jan - 800, CHAO + 200); cc.closePath(); }, 'rgba(150,150,230,0.10)', { stroke: null });
    if (abajur > 0) glow(c, QN.criado - 55, CHAO - 330, 380, '#ffc880', 0.6 * abajur);
    glow(c, 300, 480, 700, '#ffd890', 0.12);
    c.restore(); });
  if (frente) camadaDesf(st, 1.35, 10 * desf, frente);
}

// ---------- fachada no fim: a casa com só uma janela acesa, a rua em silêncio ----------
export function fachadaNoite(st, t, { acesa = 1, k = 1, dentro = null } = {}) {
  st.camada(0.04, c => ceuD(c, -2500, -1400, 6500, 3000, t, k));
  camadaDesf(st, 0.3, 4, c => skyline(c, -2500, 1250, 6500, t, { noite: 0.5, cor: '#0c0e22', seed: 9, escala: 1.1 }));
  camadaDesf(st, 0.8, 1.5, c => { let x = -2600, i = 3; while (x < 5000) { const w = 440 + (i * 97) % 140, h = 480 + (i * 53) % 140; if (x + w < -60 || x > 1140) casaRua(c, x, w, h, i, { luzes: i % 4 === 0 ? 0.6 : 0, t }); x += w + 60; i++; } });
  st.mundo(c => {
    // sobrado: a janela do quarto dele no andar de cima
    rrect(c, 40, 540, 1000, 1080, 4, '#4a5a7a', { lw: 6 }); poly(c, [[0, 540], [540, 300], [1080, 540]], '#6a3a3a', { lw: 6 });
    rrect(c, 40, 1080, 1000, 18, 0, '#3a4a68', { stroke: null });
    const jx = 340, jy = 640, jw = 400, jh = 340;
    rrect(c, jx - 18, jy - 18, jw + 36, jh + 36, 4, '#e8e0d0', { lw: 5 });
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip(); vgrad(c, jx, jy, jw, jh, [[0, mix('#1a1a2a', '#ffc070', acesa)], [1, mix('#141420', '#e89a50', acesa)]]); dentro?.(c, jx, jy, jw, jh); c.restore();
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#e8e0d0', 8); line(c, [[jx, jy + jh * 0.42], [jx + jw, jy + jh * 0.42]], '#e8e0d0', 6);
    for (const s of [0, 1]) { const sw = Math.sin(t * 1.3 + s) * 10; shape(c, cc => { const cx = s ? jx + jw - 70 : jx; cc.moveTo(cx, jy); cc.lineTo(cx + 70, jy); cc.quadraticCurveTo(cx + 70 + sw, jy + jh / 2, cx + 60 + sw * 1.5, jy + jh); cc.lineTo(cx + sw, jy + jh); cc.closePath(); }, mix('#3a3050', '#e8a070', acesa * 0.6), { lw: 3 }); }
    rrect(c, jx - 30, jy + jh + 18, jw + 60, 18, 3, '#d8d0c0', { lw: 4 });
    for (const xx of [140, 760]) { rrect(c, xx, 1200, 180, 220, 3, '#1e2436', { lw: 4 }); line(c, [[xx + 90, 1200], [xx + 90, 1420]], '#2a3048', 4); }
    rrect(c, 470, 1260, 140, 360, 4, '#3a2a2a', { lw: 5 }); circle(c, 590, 1450, 8, '#c8a860', { stroke: null });
    // muro, calçada, rua
    rrect(c, -200, 1440, 1480, 200, 2, '#5a6a8a', { lw: 5 }); for (let k2 = 1; k2 < 12; k2++) line(c, [[-200 + k2 * 120, 1440], [-200 + k2 * 120, 1640]], 'rgba(0,0,0,0.12)', 3);
    vgrad(c, -3000, 1640, 8000, 100, [[0, '#8a8698'], [1, '#6a6678']]); vgrad(c, -3000, 1740, 8000, 1000, [[0, '#2a2a38'], [1, '#14141c']]);
    arvoreV(c, -260, 1680, 1.1, t, 1); arvoreV(c, 1360, 1680, 1.05, t, 1); poste(c, 1180, { luz: 1, t });
  });
  tintaD(st, '#3a3a80', 0.55);
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 810, 520, '#ffb060', 0.65 * acesa); shape(c, cc => { cc.moveTo(340, 1016); cc.lineTo(740, 1016); cc.lineTo(820, 1440); cc.lineTo(260, 1440); cc.closePath(); }, 'rgba(255,190,110,0.10)', { stroke: null, alpha: acesa }); glow(c, 1340, 890, 280, '#ffc070', 0.6); c.restore(); });
}

// ---------- praia do pôr do sol de verão (lembrança) ----------
export function praiaSol(st, t, { extra = null } = {}) {
  st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 2600, [[0, '#5a6ac0'], [0.4, '#f08aa0'], [0.75, '#ffc070'], [1, '#ffe0a0']]); glow(c, 540, 1190, 700, '#ffd080', 0.6); circle(c, 540, 1200, 160, '#fff0b0', { stroke: null }); for (let i = 0; i < 4; i++) cloud(c, -600 + i * 600 + t * 10, 600 + (i % 2) * 160, 1.6, '#ffb8a0', { seed: i + 2, alpha: 0.6 }); for (let i = 0; i < 3; i++) { const bx = 200 + i * 160 + t * 30, by = 700 + Math.sin(i) * 60; shape(c, cc => { cc.moveTo(bx - 20, by); cc.quadraticCurveTo(bx - 10, by - 10 - Math.sin(t * 6 + i) * 6, bx, by); cc.quadraticCurveTo(bx + 10, by - 10 - Math.sin(t * 6 + i) * 6, bx + 20, by); }, null, { stroke: '#3a2a3a', lw: 4 }); } });
  st.camada(0.3, c => { vgrad(c, -2000, 1200, 5000, 400, [[0, '#e88a70'], [1, '#c86a6a']]); for (let i = 0; i < 40; i++) { const r = rng(i); const x = -1000 + r() * 3000, y = 1210 + r() * 180; rrect(c, x + Math.sin(t + i) * 10, y, 40 + r() * 60, 4, 2, '#ffe0a0', { stroke: null, alpha: 0.6 }); } rrect(c, 380, 1205, 320, 380, 0, 'rgba(255,240,180,0.25)', { stroke: null }); });
  st.mundo(c => { vgrad(c, -2000, 1560, 5000, 800, [[0, '#f0b880'], [1, '#d89a68']]); shape(c, cc => { cc.moveTo(-2000, 1560); for (let x = -2000; x <= 3000; x += 100) cc.lineTo(x, 1560 + Math.sin(x * 0.01 + t * 1.5) * 10); cc.lineTo(3000, 1530); cc.lineTo(-2000, 1530); cc.closePath(); }, 'rgba(255,250,240,0.7)', { stroke: null }); extra?.(c); });
}
export function tintaD(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luzD(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// lembrança: cor desbotada e quente, bordas claras, vazamento de luz
export function lembranca(st, t, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.3 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.55 * a; c.fillStyle = '#ffb060'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,230,200,0.55)'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H);
  const lx = W * (0.8 + 0.1 * Math.sin(t * 0.7)); const g2 = c.createRadialGradient(lx, 200, 0, lx, 200, 700); g2.addColorStop(0, 'rgba(255,150,80,0.45)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g2; c.fillRect(0, 0, W, H); c.restore(); }
// a tela do celular: galeria de fotos e uma foto aberta (desenhos simples, sem texto)
export function fotoMini(c, x, y, w, h, tipo, t = 0) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const ceus = [['#ffb070', '#ffe0a0'], ['#8ac8f0', '#e0f4ff'], ['#f08aa0', '#ffd080'], ['#6a8ad8', '#c8d8ff'], ['#ffd080', '#fff0c8']];
  vgrad(c, x, y, w, h, [[0, ceus[tipo % 5][0]], [1, ceus[tipo % 5][1]]]);
  rrect(c, x, y + h * 0.72, w, h * 0.3, 0, ['#d8a070', '#6aa85a', '#e8b080', '#5a9a5a', '#c89a6a'][tipo % 5], { stroke: null });
  if (tipo % 5 === 2) circle(c, x + w * 0.5, y + h * 0.7, w * 0.18, '#fff0b0', { stroke: null, alpha: 0.9 });
  const n = 1 + (tipo % 3), cores = ['#e2473a', '#2f7fe0', '#35a868', '#f4c430', '#8a5cc7'];
  for (let i = 0; i < n; i++) { const px = x + w * (i + 1) / (n + 1), py = y + h * 0.72; rrect(c, px - w * 0.08, py - h * 0.22, w * 0.16, h * 0.24, w * 0.05, cores[(tipo + i) % 5], { lw: 2 }); circle(c, px, py - h * 0.34, w * 0.105, ['#2a1a10', '#6a3a1a', '#141010'][i % 3], { stroke: null }); circle(c, px, py - h * 0.3, w * 0.1, '#fbf7ef', { lw: 2 }); for (const e of [-1, 1]) circle(c, px + e * w * 0.035, py - h * 0.31, w * 0.012, '#2a1a10', { stroke: null }); shape(c, cc => cc.arc(px, py - h * 0.29, w * 0.04, 0.2, Math.PI - 0.2), null, { lw: 2 }); }
  c.restore();
}
