// VÓ — cozinha de casa de vó (azulejo, piso vermelho, armários verde-menta, geladeira de ímãs, mesa com toalha xadrez) e objetos.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
export const COZ = { porta: -620, cristaleira: -120, mesa: 540, pia: 1320, fogao: 1880, geladeira: 2380, MESA_Y: CHAO + 10 - 214, SEAT: CHAO + 10 - 112 };

// ---------- janela com cortininha de renda ----------
function janela(c, x, y, w, h, t, hora) {
  rrect(c, x - 18, y - 18, w + 36, h + 36, 6, '#f6f0e4', { lw: 5 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, hora === 'tarde' ? [[0, '#f0a070'], [1, '#ffe0a0']] : [[0, '#7ac0f0'], [1, '#d8f0ff']]);
  cloud(c, x + w * 0.3 + Math.sin(t * 0.2) * 14, y + h * 0.3, 0.6, '#ffffff', { seed: 4, alpha: 0.9 });
  for (let i = 0; i < 5; i++) circle(c, x + 30 + i * 70, y + h - 30 + Math.sin(i) * 10, 50, ['#4aa04a', '#3a8a42'][i % 2], { stroke: null });   // quintal
  c.restore();
  line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#f6f0e4', 10);
  for (const s of [0, 1]) { const cx = x + s * w / 2; shape(c, cc => { cc.moveTo(cx, y); cc.lineTo(cx + w / 2, y); cc.lineTo(cx + w / 2, y + h * 0.32); for (let k = 0; k <= 8; k++) cc.lineTo(cx + w / 2 - k * w / 16, y + h * 0.32 + (k % 2 ? 12 : 0)); cc.closePath(); }, 'rgba(255,255,255,0.85)', { lw: 3 }); }
  rrect(c, x - 30, y + h + 12, w + 60, 18, 4, '#e8dcc8', { lw: 4 });
  for (const [dx, cor] of [[40, '#e2473a'], [w - 60, '#f4c430']]) { rrect(c, x + dx - 20, y + h - 30, 40, 42, 6, '#c86a3a', { lw: 3 }); circle(c, x + dx, y + h - 46, 20, cor, { lw: 3 }); circle(c, x + dx - 14, y + h - 40, 12, '#3a8a42', { lw: 3 }); }
}
function relogio(c, x, y, t) { circle(c, x, y, 62, '#f6f0e4', { lw: 6 }); circle(c, x, y, 50, '#fffaf0', { lw: 3 }); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; line(c, [[x + Math.cos(a) * 40, y + Math.sin(a) * 40], [x + Math.cos(a) * 46, y + Math.sin(a) * 46]], OUT, 3); } const a1 = t * 0.05 - Math.PI / 2, a2 = t * 0.6 - Math.PI / 2; line(c, [[x, y], [x + Math.cos(a1) * 26, y + Math.sin(a1) * 26]], OUT, 5); line(c, [[x, y], [x + Math.cos(a2) * 38, y + Math.sin(a2) * 38]], '#c83a3a', 3); circle(c, x, y, 5, OUT, { stroke: null }); }
function pratoParede(c, x, y, r, cor) { circle(c, x, y, r, '#fbf8f0', { lw: 4 }); circle(c, x, y, r * 0.7, null, { stroke: cor, lw: 4 }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; circle(c, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, 4, cor, { stroke: null }); } circle(c, x, y, r * 0.3, cor, { stroke: null, alpha: 0.5 }); }
function armarioAlto(c, x, y, n = 3) { for (let k = 0; k < n; k++) { rrect(c, x + k * 170, y, 160, 240, 8, '#8ed0b8', { lw: 5 }); rrect(c, x + k * 170 + 16, y + 16, 128, 208, 4, null, { stroke: 'rgba(0,0,0,0.18)', lw: 4 }); circle(c, x + k * 170 + (k % 2 ? 26 : 134), y + 130, 8, '#e8c860', { lw: 3 }); } rrect(c, x - 10, y + 236, n * 170 + 10, 14, 4, '#6ab098', { lw: 4 }); }
function cristaleira(c, x, y) {
  rrect(c, x - 200, y - 900, 400, 900, 8, '#a8744a', { lw: 5 });
  rrect(c, x - 176, y - 876, 352, 470, 4, '#d8eef0', { lw: 4 }); line(c, [[x, y - 876], [x, y - 406]], OUT, 4);
  for (const yy of [y - 720, y - 560]) rrect(c, x - 176, yy, 352, 10, 2, '#a8744a', { stroke: null });
  for (let k = 0; k < 5; k++) pratoParede(c, x - 140 + k * 70, y - 780, 30, ['#2f7fe0', '#e2473a', '#35a868'][k % 3]);
  for (let k = 0; k < 6; k++) { const xx = x - 150 + k * 56; shape(c, cc => { cc.moveTo(xx, y - 640); cc.lineTo(xx + 34, y - 640); cc.lineTo(xx + 28, y - 572); cc.lineTo(xx + 6, y - 572); cc.closePath(); }, 'rgba(255,255,255,0.75)', { lw: 3 }); }
  for (let k = 0; k < 4; k++) { const xx = x - 140 + k * 80; rrect(c, xx, y - 500, 50, 80, 14, ['#e8a0b0', '#a0c8e8', '#f4d890', '#b8e0a8'][k], { lw: 3 }); }
  ellipse(c, x - 120, y - 860, 10, 4, 'rgba(255,255,255,0.7)', { stroke: null });
  for (let k = 0; k < 2; k++) { rrect(c, x - 180 + k * 180, y - 390, 176, 370, 6, '#b8845a', { lw: 4 }); circle(c, x - 20 + k * 40, y - 210, 9, '#e8c860', { lw: 3 }); }
  rrect(c, x - 220, y - 924, 440, 30, 6, '#8a5a34', { lw: 5 });
  // paninho de crochê e uma imagem com flor em cima
  shape(c, cc => { cc.moveTo(x - 120, y - 924); cc.lineTo(x + 120, y - 924); for (let k = 0; k <= 10; k++) cc.lineTo(x + 120 - k * 24, y - 904 + (k % 2 ? 14 : 0)); cc.closePath(); }, '#fbf8f0', { lw: 3 });
  rrect(c, x - 30, y - 1010, 60, 86, 6, '#3aa0b8', { lw: 4 }); for (const [a, cor] of [[-0.4, '#e86a8a'], [0, '#f4c430'], [0.4, '#e2473a']]) { line(c, [[x, y - 1010], [x + Math.sin(a) * 50, y - 1070]], '#3a8a42', 4); circle(c, x + Math.sin(a) * 50, y - 1076, 14, cor, { lw: 3 }); }
}
function portaRua(c, x, abre = 0, hora = 'dia') {
  rrect(c, x - 170, 900, 340, CHAO - 900, 4, '#f6f0e4', { lw: 6 });
  c.save(); c.beginPath(); c.rect(x - 150, 920, 300, CHAO - 920); c.clip();
  vgrad(c, x - 150, 920, 300, CHAO - 920, hora === 'tarde' ? [[0, '#f0a070'], [0.6, '#ffe0a0'], [1, '#c8b090']] : [[0, '#8ac8f0'], [0.6, '#e0f2fa'], [1, '#c8c0b0']]);
  for (let i = 0; i < 3; i++) circle(c, x - 120 + i * 120, 1500, 70, '#4aa04a', { stroke: null });
  const pw = 300 * (1 - abre * 0.85); rrect(c, x - 150, 920, pw, CHAO - 920, 2, '#5a8a6a', { lw: 5 });
  for (const yy of [960, 1300]) rrect(c, x - 126, yy, Math.max(0, pw - 50), 280, 4, null, { stroke: 'rgba(0,0,0,0.22)', lw: 4 });
  if (pw > 60) { c.save(); c.beginPath(); c.rect(x - 150, 920, pw, 300); c.clip(); for (let k = 0; k < 4; k++) line(c, [[x - 130 + k * 70, 960], [x - 130 + k * 70, 1220]], '#2a3a30', 5); c.restore(); }
  circle(c, x - 150 + pw - 30, 1330, 12, '#e8c860', { lw: 3 });
  c.restore();
}
// ---------- fogão, pia com filtro de barro, geladeira de ímãs ----------
function fogao(c, x, y, t, fogo = 1) {
  rrect(c, x - 200, y - 400, 400, 400, 12, '#f6f4ee', { lw: 5 }); rrect(c, x - 166, y - 300, 332, 220, 8, '#3a3a44', { lw: 4 }); rrect(c, x - 140, y - 280, 280, 40, 6, 'rgba(255,255,255,0.15)', { stroke: null });
  for (let k = 0; k < 4; k++) circle(c, x - 120 + k * 80, y - 340, 12, '#d8d8d0', { lw: 3 });
  rrect(c, x - 206, y - 420, 412, 26, 6, '#d8d8d0', { lw: 4 });
  // panelas: a de pressão e a grande de feijão
  rrect(c, x - 180, y - 520, 150, 100, 18, '#c8c8d0', { lw: 4 }); rrect(c, x - 186, y - 534, 162, 20, 8, '#a8a8b0', { lw: 4 }); rrect(c, x - 116, y - 560, 20, 26, 4, '#3a3a44', { lw: 3 }); line(c, [[x - 30, y - 520], [x + 20, y - 530]], '#3a3a44', 10);
  rrect(c, x + 20, y - 510, 170, 90, 12, '#e2473a', { lw: 4 }); ellipse(c, x + 105, y - 512, 86, 14, '#c8302a', { lw: 4 }); circle(c, x + 105, y - 528, 12, '#3a3a44', { lw: 3 });
  if (fogo) for (let k = 0; k < 4; k++) { const u = (t * 0.45 + k / 4) % 1; c.save(); c.globalAlpha = 0.5 * (1 - u) * fogo; circle(c, x + (k % 2 ? 105 : -105) + Math.sin(t * 2 + k) * 14, y - 560 - u * 180, 16 + u * 22, '#ffffff', { stroke: null }); c.restore(); }
}
function pia(c, x, y) {
  rrect(c, x - 260, y - 360, 520, 360, 8, '#8ed0b8', { lw: 5 }); for (let k = 0; k < 3; k++) { rrect(c, x - 240 + k * 166, y - 330, 150, 300, 6, '#a0dcc6', { lw: 3 }); circle(c, x - 240 + k * 166 + 75, y - 300, 7, '#e8c860', { lw: 3 }); }
  rrect(c, x - 280, y - 384, 560, 30, 6, '#e8e4dc', { lw: 4 }); line(c, [[x + 40, y - 384], [x + 40, y - 470], [x - 10, y - 470]], '#c8c8d0', 10);
  // escorredor com pratos e o filtro de barro
  rrect(c, x - 250, y - 470, 170, 86, 8, null, { stroke: '#c8c8d0', lw: 5 }); for (let k = 0; k < 4; k++) ellipse(c, x - 230 + k * 40, y - 450, 14, 40, '#fbf8f0', { lw: 3 }, 0.2);
  shape(c, cc => { cc.moveTo(x + 110, y - 384); cc.quadraticCurveTo(x + 76, y - 470, x + 120, y - 560); cc.lineTo(x + 220, y - 560); cc.quadraticCurveTo(x + 264, y - 470, x + 230, y - 384); cc.closePath(); }, '#c8784a', { lw: 5 });
  rrect(c, x + 116, y - 650, 108, 100, 20, '#c8784a', { lw: 5 }); ellipse(c, x + 170, y - 652, 56, 12, '#a85a34', { lw: 4 }); line(c, [[x + 150, y - 470], [x + 130, y - 470]], '#e8e4dc', 8);
}
function imas(c, x, y, n) { const r = rng(9); const cores = ['#e2473a', '#f4c430', '#2f7fe0', '#35a868', '#e86a8a', '#f07a2a', '#8a5ad8']; for (let i = 0; i < n; i++) { const xx = x - 110 + r() * 200, yy = y + r() * 600, cor = cores[i % 7], tipo = i % 4; c.save(); c.translate(xx, yy); c.rotate((r() - 0.5) * 0.5); if (tipo === 0) circle(c, 0, 0, 16, cor, { lw: 3 }); else if (tipo === 1) rrect(c, -16, -12, 32, 24, 5, cor, { lw: 3 }); else if (tipo === 2) { circle(c, 0, 0, 14, cor, { lw: 3 }); circle(c, 0, -14, 7, '#3a8a42', { stroke: null }); } else { rrect(c, -22, -30, 44, 56, 3, '#fbf8f0', { lw: 3 }); rrect(c, -16, -24, 32, 30, 2, mix(cor, '#ffffff', 0.4), { stroke: null }); } c.restore(); } }
export function geladeira(c, x, y, abre = 0, t = 0, dentro = null) {
  // porta abre para a direita, mostrando prateleiras cheias de potes
  rrect(c, x - 170, y - 880, 340, 880, 26, '#f6f4ee', { lw: 5 });
  if (abre > 0) {
    rrect(c, x - 150, y - 860, 300, 840, 14, '#e8f4fa', { lw: 4 }); glow(c, x, y - 600, 300, '#ffffff', 0.7 * abre);
    for (const yy of [y - 700, y - 520, y - 340]) rrect(c, x - 150, yy, 300, 8, 2, '#c8d8e0', { stroke: null });
    const cores = ['#e2473a', '#f4c430', '#35a868', '#fbf8f0', '#2f7fe0', '#e86a8a'];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const px = x - 130 + k * 70, py = y - 700 + r * 180 - 4; rrect(c, px, py - 60, 56, 60, 8, mix(cores[(r * 3 + k) % 6], '#ffffff', 0.35), { lw: 3 }); rrect(c, px - 3, py - 68, 62, 12, 4, cores[(r + k) % 6], { lw: 3 }); }
    dentro?.(c);
    const pw = 340 * (1 - abre); c.save(); c.translate(x + 170, 0); c.scale(-1 + abre * 0.2, 1); rrect(c, 0, y - 880, Math.max(30, 340 * (1 - abre * 0.82)), 880, 26, '#ecebe4', { lw: 5 }); c.restore();
  } else {
    line(c, [[x - 170, y - 600], [x + 170, y - 600]], OUT, 5); for (const yy of [y - 760, y - 460]) rrect(c, x + 120, yy, 16, 110, 6, '#c8c8d0', { lw: 3 });
    imas(c, x, y - 840, 22);
  }
}
// ---------- mesa com toalha xadrez e cadeiras de madeira ----------
export function cadeira(c, x, y, lado = -1) { rrect(c, x + lado * 70 - 12, y - 360, 24, 360, 6, '#8a5a34', { lw: 4 }); for (const yy of [y - 340, y - 270]) rrect(c, x + lado * 70 - 12, yy, 24, 16, 4, '#9a6a3e', { lw: 3 }); rrect(c, x - 80, y - 130, 160, 24, 6, '#9a6a3e', { lw: 4 }); rrect(c, x - lado * 66 - 10, y - 110, 20, 110, 4, '#8a5a34', { lw: 4 }); }
export function mesaVo(c, x, y, { w = 640 } = {}) {
  const top = y - 214;
  for (const s of [-1, 1]) rrect(c, x + s * (w / 2 - 40) - 14, top, 28, 214, 4, '#8a5a34', { lw: 4 });
  const toalha = cc => { cc.moveTo(x - w / 2 - 20, top); cc.lineTo(x + w / 2 + 20, top); cc.lineTo(x + w / 2 + 36, top + 100); cc.quadraticCurveTo(x, top + 112, x - w / 2 - 36, top + 100); cc.closePath(); };
  shape(c, toalha, '#fbf6ee');
  c.save(); c.beginPath(); toalha(c); c.clip(); c.globalAlpha = 0.75;
  for (let k = -12; k < 14; k++) rrect(c, x + k * 30, top - 10, 15, 160, 0, 'rgba(226,71,58,0.55)', { stroke: null });
  for (let j = 0; j < 6; j++) rrect(c, x - w, top + 6 + j * 30, w * 2, 15, 0, 'rgba(226,71,58,0.55)', { stroke: null });
  c.restore(); shape(c, toalha, null, { lw: 5 });
  rrect(c, x - w / 2 - 20, top - 14, w + 40, 18, 8, '#fbf6ee', { lw: 4 });
}
// tudo o que a vó deixou na mesa (frutas, garrafa térmica, pão)
export function mesaPosta(c, x, y) {
  const top = y - 228;
  rrect(c, x + 180, top - 150, 54, 150, 14, '#e2473a', { lw: 4 }); rrect(c, x + 186, top - 172, 42, 26, 6, '#3a3a44', { lw: 3 });   // garrafa térmica
  ellipse(c, x + 60, top - 10, 80, 18, '#c8a070', { lw: 4 }); circle(c, x + 30, top - 34, 24, '#e2473a', { lw: 3 }); circle(c, x + 80, top - 36, 22, '#f07a2a', { lw: 3 }); shape(c, cc => { cc.moveTo(x + 20, top - 50); cc.quadraticCurveTo(x + 70, top - 90, x + 120, top - 44); cc.quadraticCurveTo(x + 70, top - 66, x + 20, top - 50); }, '#f4d040', { lw: 3 });
}
export function pilhaPratos(c, x, y, n = 4) { for (let k = 0; k < n; k++) { ellipse(c, x + (k % 2) * 6, y - k * 16, 100 - k * 4, 20, '#fbf8f0', { lw: 4 }); } for (let k = 0; k < 5; k++) circle(c, x - 40 + k * 18, y - n * 16 + 4, 4, '#e8dcc0', { stroke: null }); line(c, [[x + 40, y - n * 16 - 2], [x + 100, y - n * 16 - 30]], '#c8c8d0', 6); }
export function pratoVo(c, x, y, k = 1, s = 0.8) {   // prato com arroz, feijão, frango, salada; k = quanto de comida
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, 0, 140, 30, '#fbf8f0', { lw: 5 }); circle(c, 0, 0, 0, null);
  if (k > 0.01) {
    const h = 30 + 220 * k;
    shape(c, cc => { cc.moveTo(-110, -6); cc.quadraticCurveTo(-90, -h * 0.9, 0, -h); cc.quadraticCurveTo(90, -h * 0.9, 110, -6); cc.closePath(); }, '#fbf7ef', { lw: 4 });
    for (let i = 0; i < 16; i++) ellipse(c, -70 + (i * 37) % 140, -10 - ((i * 53) % Math.max(10, h - 30)), 5, 3, '#e8e2d0', { stroke: null });
    shape(c, cc => { cc.moveTo(-100, -6); cc.quadraticCurveTo(-60, -h * 0.55, 10, -h * 0.42); cc.quadraticCurveTo(-20, -8, -100, -6); cc.closePath(); }, '#5a2e1a', { lw: 4 });
    ellipse(c, 50, -h * 0.5, 44, 26, '#d8903a', { lw: 4 }, -0.3); line(c, [[80, -h * 0.5 - 10], [104, -h * 0.5 - 28]], '#fbf3e0', 8);
    for (const [dx, dy, cor] of [[60, -h * 0.78, '#4aa04a'], [-30, -h * 0.88, '#e2473a'], [80, -26, '#f4a030']]) circle(c, dx, dy, 14, cor, { lw: 3 });
  }
  c.restore();
}
export function vapor(c, x, y, t, k = 1, n = 3) { for (let i = 0; i < n; i++) { const u = (t * 0.5 + i / n) % 1; c.save(); c.globalAlpha = 0.5 * k * (1 - u); circle(c, x + Math.sin(t * 2 + i) * 16 + (i - (n - 1) / 2) * 30, y - u * 150, 14 + u * 18, '#ffffff', { stroke: null }); c.restore(); } }

// ---------- a cozinha inteira ----------
export function cozinha(st, t, { desf = 1, hora = 'dia', geladeira: gel = 0, dentroGel = null, porta = 0, fogo = 1, mesa = true, extraFundo = null, atras = null, extra = null, frente = null } = {}) {
  camadaDesf(st, 0.94, 2.2 * desf, c => {
    vgrad(c, -1600, 100, 5000, CHAO, [[0, '#f6e6c4'], [1, '#ecd8b0']]);
    // meia parede de azulejo com florzinha
    for (let y = 1180; y < CHAO; y += 60) for (let x = -1600; x < 3400; x += 60) { rrect(c, x, y, 58, 58, 2, '#f2f6f2', { lw: 2, stroke: 'rgba(0,0,0,0.12)' }); if (((x / 60) + (y / 60)) % 3 === 0) { for (let k = 0; k < 4; k++) circle(c, x + 29 + Math.cos(k * Math.PI / 2) * 8, y + 29 + Math.sin(k * Math.PI / 2) * 8, 5, '#6ab0d8', { stroke: null }); circle(c, x + 29, y + 29, 4, '#f4c430', { stroke: null }); } }
    rrect(c, -1600, 1166, 5000, 16, 0, '#6ab098', { stroke: null });
    janela(c, COZ.pia - 190, 700, 380, 380, t, hora);
    armarioAlto(c, COZ.fogao - 240, 560, 3);
    relogio(c, COZ.mesa - 100, 760, t);
    for (const [dx, cor] of [[120, '#2f7fe0'], [250, '#e2473a'], [380, '#35a868']]) pratoParede(c, COZ.mesa + dx - 60, 760 + (dx === 250 ? -40 : 20), 48, cor);
    // calendário de parede (só figura, sem texto) e penduricalhos
    rrect(c, COZ.geladeira + 220, 760, 150, 220, 4, '#fbf8f0', { lw: 4 }); rrect(c, COZ.geladeira + 232, 772, 126, 90, 2, '#8ac0e0', { stroke: null }); poly(c, [[COZ.geladeira + 232, 862], [COZ.geladeira + 290, 800], [COZ.geladeira + 358, 862]], '#4a8a4a', { stroke: null }); for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) rrect(c, COZ.geladeira + 236 + k * 24, 878 + r * 24, 18, 16, 2, '#e8e2d6', { stroke: null });
    for (let k = 0; k < 3; k++) { line(c, [[COZ.pia + 300 + k * 40, 1000], [COZ.pia + 300 + k * 40, 1060]], '#8a5a34', 3); ellipse(c, COZ.pia + 300 + k * 40, 1090, 16, 30, ['#e2473a', '#f4c430', '#fbf8f0'][k], { lw: 3 }); }   // pano de prato e alho pendurados
    portaRua(c, COZ.porta, porta, hora);
    // luminária
    for (const lx of [COZ.mesa, COZ.fogao]) { line(c, [[lx, 100], [lx, 380]], '#3a3a3a', 4); shape(c, cc => { cc.moveTo(lx - 90, 470); cc.lineTo(lx + 90, 470); cc.lineTo(lx + 44, 380); cc.lineTo(lx - 44, 380); cc.closePath(); }, '#f4c890', { lw: 4 }); glow(c, lx, 500, 360, '#ffd890', hora === 'tarde' ? 0.5 : 0.3); }
    extraFundo?.(c);
  });
  st.mundo(c => {
    // piso vermelhão com rejunte
    vgrad(c, -1600, CHAO, 5000, 700, [[0, '#c0504a'], [1, '#9a3a34']]);
    for (let x = -1600; x < 3400; x += 150) line(c, [[x, CHAO], [x + (x - 540) * 0.6, CHAO + 600]], 'rgba(60,10,10,0.25)', 4);
    for (const y of [CHAO + 40, CHAO + 110, CHAO + 210]) line(c, [[-1600, y], [3400, y]], 'rgba(60,10,10,0.2)', 4);
    ellipse(c, COZ.mesa, CHAO + 80, 460, 50, 'rgba(0,0,0,0.15)', { stroke: null });
    cristaleira(c, COZ.cristaleira, CHAO + 10);
    fogao(c, COZ.fogao, CHAO + 10, t, fogo); pia(c, COZ.pia, CHAO + 10); geladeira(c, COZ.geladeira, CHAO + 10, gel, t, dentroGel);
    atras?.(c);
    if (mesa) { cadeira(c, COZ.mesa + 380, CHAO + 10, 1); mesaVo(c, COZ.mesa, CHAO + 10); mesaPosta(c, COZ.mesa, CHAO + 10); }
    extra?.(c);
  });
  if (frente) camadaDesf(st, 1.35, 10 * desf, frente);
}

// ---------- objetos ----------
export const panelaMao = (fumega = 1) => (c, side, t) => { c.save(); c.translate(side * 90, -20); rrect(c, -80, -60, 160, 110, 16, '#e2473a', { lw: 4 }); ellipse(c, 0, -60, 82, 14, '#5a2e1a', { lw: 4 }); line(c, [[-side * 80, -40], [-side * 110, -46]], '#3a3a44', 12); for (const s of [-1, 1]) if (s === side) rrect(c, s * 80 - 10, -40, 20, 14, 4, '#3a3a44', { lw: 3 }); if (fumega) vapor(c, 0, -70, t, fumega); c.restore(); };
export const conchaMao = (cheia = 1) => (c, side) => { c.save(); c.rotate(-0.4 * side); line(c, [[0, 10], [0, -90]], '#c8c8d0', 8); ellipse(c, 0, -100, 30, 20, '#c8c8d0', { lw: 4 }); if (cheia) ellipse(c, 0, -106, 24, 10, '#5a2e1a', { stroke: null }); c.restore(); };
export const guardanapoMao = () => (c, side) => { c.save(); c.rotate(0.3 * side); poly(c, [[-22, -30], [22, -36], [26, 10], [-18, 14]], '#fbf8f0', { lw: 3 }); line(c, [[-14, -20], [16, -24]], 'rgba(226,71,58,0.6)', 3); c.restore(); };
export const colherMao = () => (c, side) => { c.save(); c.rotate(-0.6 * side); line(c, [[0, 0], [0, -70]], '#c8c8d0', 6); ellipse(c, 0, -80, 12, 16, '#c8c8d0', { lw: 3 }); c.restore(); };
// pote de sorvete antigo (faixas coloridas, sem texto) — abre = 0..1 tampa levantando; com feijão dentro
export function poteSorvete(c, x, y, abre = 0, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-74, -96); cc.lineTo(74, -96); cc.lineTo(62, 0); cc.lineTo(-62, 0); cc.closePath(); }, '#fbf8f0', { lw: 4 });
  for (const [yy, cor] of [[-70, '#8a4a2a'], [-52, '#f4a0b8'], [-34, '#f4e0a8']]) shape(c, cc => { cc.moveTo(-72 + (yy + 96) * 0.12, yy); cc.lineTo(72 - (yy + 96) * 0.12, yy); cc.lineTo(70 - (yy + 110) * 0.12, yy + 14); cc.lineTo(-70 + (yy + 110) * 0.12, yy + 14); cc.closePath(); }, cor, { stroke: null });
  circle(c, 30, -50, 14, '#fbf8f0', { lw: 3 }); circle(c, 30, -60, 10, '#f4a0b8', { lw: 3 });
  shape(c, cc => { cc.moveTo(-74, -96); cc.lineTo(74, -96); cc.lineTo(62, 0); cc.lineTo(-62, 0); cc.closePath(); }, null, { lw: 4 });
  if (abre > 0) { ellipse(c, 0, -96, 72, 14, '#3a1a0e', { lw: 4 }); for (let i = 0; i < 9; i++) ellipse(c, -48 + (i * 23) % 96, -98 + (i % 3) * 4, 7, 4, '#6a3420', { stroke: null }); }
  c.save(); c.translate(-74 - abre * 60, -96 - abre * 40); c.rotate(-abre * 0.45); rrect(c, -6, -14, 156, 18, 6, '#f4a0b8', { lw: 4 }); c.restore();
  c.restore();
}
export const poteMao = (abre = 0, s = 0.9) => (c, side) => { c.save(); c.translate(side * 50, 10); poteSorvete(c, 0, 0, abre, s); c.restore(); };
export function mosca(c, x, y, t) { const a = t * 9, xx = x + Math.cos(a) * 60, yy = y + Math.sin(a * 1.3) * 30; c.save(); c.translate(xx, yy); for (const s of [-1, 1]) ellipse(c, s * 8, -6, 8, 5, 'rgba(220,235,255,0.8)', { lw: 2 }, s * (0.4 + Math.sin(t * 80) * 0.3)); circle(c, 0, 0, 6, '#2a2a30', { stroke: null }); c.restore(); for (let k = 1; k < 4; k++) { const b = a - k * 0.25; circle(c, x + Math.cos(b) * 60, y + Math.sin(b * 1.3) * 30, 2, 'rgba(0,0,0,0.3)', { stroke: null }); } }
export function cheiroRuim(c, x, y, t, k = 1) { if (k <= 0.01) return; for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.save(); c.globalAlpha = k * (1 - u) * 0.8; shape(c, cc => { const bx = x + (i - 1) * 40, by = y - u * 140; cc.moveTo(bx, by); cc.bezierCurveTo(bx - 20, by - 20, bx + 20, by - 40, bx, by - 60); }, null, { stroke: '#8ab04a', lw: 6 }); c.restore(); } }
// sacolas e potes que a vó manda levar
export function sacola(c, x, y, cor = '#fbf8f0', conteudo = 0, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (const k of [-1, 1]) line(c, [[k * 30, -110], [k * 22, -150], [k * 6, -110]], mix(cor, '#000', 0.2), 6); shape(c, cc => { cc.moveTo(-60, -116); cc.lineTo(60, -116); cc.lineTo(50, 0); cc.lineTo(-50, 0); cc.closePath(); }, cor, { lw: 4 });
  const cs = [['#f4d040', '#35a868', '#e2473a'], ['#e2473a', '#f07a2a', '#fbf8f0'], ['#35a868', '#8a4a2a', '#f4a0b8']][conteudo % 3]; circle(c, -24, -120, 22, cs[0], { lw: 3 }); rrect(c, 0, -150, 34, 48, 6, cs[1], { lw: 3 }); circle(c, 30, -116, 16, cs[2], { lw: 3 }); c.restore(); }
export function bolo(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -80, -50, 160, 50, 10, '#c8c8d0', { lw: 4 }); shape(c, cc => { cc.moveTo(-70, -50); cc.quadraticCurveTo(0, -110, 70, -50); cc.closePath(); }, '#d8904a', { lw: 4 }); shape(c, cc => { cc.moveTo(-50, -66); cc.quadraticCurveTo(0, -104, 50, -66); }, null, { stroke: '#fbf8f0', lw: 8 }); c.restore(); }
export function poteFeijao(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -50, -70, 100, 70, 10, 'rgba(240,240,240,0.9)', { lw: 4 }); rrect(c, -46, -40, 92, 36, 6, '#5a2e1a', { stroke: null }); rrect(c, -56, -82, 112, 16, 6, '#2f7fe0', { lw: 4 }); c.restore(); }
export function frutas(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let k = 0; k < 4; k++) shape(c, cc => { cc.moveTo(-60, -20 - k * 10); cc.quadraticCurveTo(0, -80 - k * 12, 60, -30 - k * 6); cc.quadraticCurveTo(0, -56 - k * 10, -60, -20 - k * 10); }, '#f4d040', { lw: 3 }); circle(c, -20, -14, 24, '#e2473a', { lw: 3 }); circle(c, 24, -12, 22, '#f07a2a', { lw: 3 }); c.restore(); }
export function misterio(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-60, 0); cc.quadraticCurveTo(-70, -50, -30, -64); cc.lineTo(-10, -84); cc.lineTo(6, -62); cc.quadraticCurveTo(64, -60, 60, 0); cc.closePath(); }, '#d8dce4', { lw: 4 }); for (const [a, b] of [[[-40, -40], [-10, -20]], [[10, -50], [40, -30]], [[-20, -10], [20, -16]]]) line(c, [a, b], 'rgba(255,255,255,0.9)', 4); c.restore(); }
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
export function memoria(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.3 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.5 * a; c.fillStyle = '#ffb060'; c.fillRect(0, 0, W, H); c.restore(); }
export function holofote(st, x, y, r, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); const g = c.createRadialGradient(x, y, r * 0.3, x, y, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,20,0.85)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
// cadeira vista de frente (desenhada antes de quem senta): encosto atrás, assento e pés dos lados
export function cadeiraF(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [-1, 1]) rrect(c, k * 96 - 12, -330, 24, 330, 6, '#8a5a34', { lw: 4 });
  rrect(c, -108, -334, 216, 40, 12, '#9a6a3e', { lw: 4 }); rrect(c, -96, -260, 192, 20, 6, '#9a6a3e', { lw: 3 });
  rrect(c, -116, -132, 232, 30, 8, '#a8784a', { lw: 4 }); rrect(c, -104, -108, 208, 12, 4, '#7a4a28', { stroke: null });
  c.restore(); }
