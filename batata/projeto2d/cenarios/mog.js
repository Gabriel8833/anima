// MOGGADO — quarto dos anos 2000 com computador de tubo e fórum, fórum de musculação / imageboard, academia,
// padaria por dentro, letreiros de tela, barra de autoestima e objetos (régua, trena, paquímetro, teodolito, espelho, pão).
import { TAU, lerp, clamp, mix, rng, sstep, easeBack, easeOut } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
export { CHAO, tinta, luz, desatura, telaDe, centro, CI } from './pensar.js';
import { CHAO } from './pensar.js';

export const W = 1080, H = 1920;
const FONTE = '"Inter", sans-serif';
const scr = (st, fn) => st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; fn(c); c.restore(); });

// ================= letreiros de tela =================
// texto grande com contorno grosso, entra com "pop" e treme de leve
export function letreiro(st, t, a, b, txt, { y = 430, tam = 170, cor = '#ffffff', contorno = '#0c0a0e', rot = -0.05, larg = 980, sombra = true, sai = 0.25, linhas = null } = {}) {
  if (t < a || t > b) return;
  const c = st.c, u = clamp((t - a) / 0.22), pop = 0.4 + 0.6 * easeBack(u), al = 1 - sstep(b - sai, b, t);
  const ls = linhas || [txt];
  c.save(); c.globalAlpha = al; c.font = `900 ${tam}px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const wmax = Math.max(...ls.map(l => c.measureText(l).width)), k = Math.min(1, larg / wmax);
  const tr = Math.sin(t * 40) * 3 * (1 - u);
  c.translate(W / 2 + tr, y); c.rotate(rot); c.scale(pop * k, pop * k);
  ls.forEach((l, i) => { const yy = (i - (ls.length - 1) / 2) * tam * 1.05;
    if (sombra) { c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowOffsetY = 14; }
    c.lineWidth = tam * 0.24; c.strokeStyle = contorno; c.strokeText(l, 0, yy); c.shadowColor = 'transparent';
    c.fillStyle = Array.isArray(cor) ? cor[i % cor.length] : cor; c.fillText(l, 0, yy); });
  c.restore();
}
// carimbo vermelho (MOGGADO): entra grande e "bate" na tela
export function carimbo(st, t, a, b, txt, { y = 520, tam = 190, rot = -0.12 } = {}) {
  if (t < a || t > b) return;
  const c = st.c, u = clamp((t - a) / 0.18), s = lerp(2.6, 1, easeOut(u)), al = Math.min(u * 1.5, 1) * (1 - sstep(b - 0.25, b, t));
  c.save(); c.globalAlpha = al; c.translate(W / 2, y); c.rotate(rot); c.scale(s, s);
  c.font = `900 ${tam}px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const w = c.measureText(txt).width + 80, h = tam * 1.25;
  c.lineWidth = 26; c.strokeStyle = '#0c0a0e'; c.strokeRect(-w / 2, -h / 2, w, h);
  c.lineWidth = 16; c.strokeStyle = '#e8202a'; c.strokeRect(-w / 2, -h / 2, w, h);
  c.lineWidth = tam * 0.22; c.strokeStyle = '#0c0a0e'; c.strokeText(txt, 0, 6); c.fillStyle = '#e8202a'; c.fillText(txt, 0, 6);
  c.restore();
}
// barra de autoestima (100% → 0%)
export function barraAutoestima(st, t, a, b, v, { y = 300 } = {}) {
  if (t < a || t > b) return;
  const c = st.c, k = sstep(a, a + 0.3, t) * (1 - sstep(b - 0.3, b, t)), x0 = 110, w = 860, h = 92;
  c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * -60);
  rrect(c, x0 - 24, y - 120, w + 48, h + 150, 34, '#16213a', { stroke: '#0c0a0e', lw: 8 });
  c.font = `900 56px ${FONTE}`; c.textBaseline = 'middle'; c.fillStyle = '#ffd21f'; c.textAlign = 'left'; c.fillText('AUTOESTIMA', x0 + 6, y - 58);
  c.textAlign = 'right'; c.fillStyle = '#ffffff'; c.fillText(`${Math.round(v * 100)}%`, x0 + w - 6, y - 58);
  rrect(c, x0, y, w, h, 24, '#0a0e18', { stroke: '#ffffff', lw: 5 });
  const cor = v > 0.6 ? '#3ad06a' : v > 0.3 ? '#f4c430' : '#e8302a';
  if (v > 0.005) rrect(c, x0 + 8, y + 8, Math.max(30, (w - 16) * v), h - 16, 18, cor, { stroke: null });
  if (v < 0.25) { c.globalAlpha = k * (0.5 + 0.5 * Math.sin(t * 20)); rrect(c, x0, y, w, h, 24, null, { stroke: '#ff3030', lw: 8 }); }
  c.restore();
}
// cartão AMOG = Alpha Male Of the Group (cada letra vira a palavra)
export function cartaoAmog(st, t, a, b, { y = 560 } = {}) {
  if (t < a || t > b) return;
  const c = st.c, k = sstep(a, a + 0.3, t) * (1 - sstep(b - 0.3, b, t));
  const pal = [['A', 'lpha'], ['M', 'ale'], ['O', 'f the'], ['G', 'roup']];
  c.save(); c.globalAlpha = k; c.translate(W / 2, y); c.scale(0.95 + 0.15 * k, 0.95 + 0.15 * k);
  rrect(c, -440, -330, 880, 660, 40, '#16213a', { stroke: '#0c0a0e', lw: 10 }); rrect(c, -420, -310, 840, 620, 30, null, { stroke: '#ffd21f', lw: 5 });
  c.textBaseline = 'middle'; c.lineJoin = 'round';
  pal.forEach(([l, r], i) => { const u = sstep(a + 0.25 + i * 0.32, a + 0.5 + i * 0.32, t), yy = -225 + i * 150;
    c.font = `900 130px ${FONTE}`; c.textAlign = 'left'; c.fillStyle = '#ffd21f'; c.fillText(l, -360, yy);
    const lw = c.measureText(l).width; c.font = `900 104px ${FONTE}`; c.save(); c.globalAlpha *= u; c.fillStyle = '#ffffff'; c.fillText(r, -360 + lw + 6 + (1 - u) * 40, yy + 6); c.restore(); });
  c.restore();
}

// ================= quarto dos anos 2000 =================
export const QZ = { mesa: CHAO - 330, tela: [260, 1050, 336, 270] };
export function quarto2000(st, t, { tela = null, extra = null, frente = null, noite = 1 } = {}) {
  camadaDesf(st, 0.9, 2.2, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#3a4268'], [1, '#4a4a6a']]);
    for (let x = -1400; x < 2600; x += 140) line(c, [[x, 0], [x, CHAO]], 'rgba(0,0,0,0.12)', 4);
    // pôsteres sem texto (formas)
    rrect(c, -200, 380, 300, 420, 6, '#3a5a8a', { lw: 5 }); poly(c, [[-160, 760], [-50, 520], [60, 760]], '#e2473a', { stroke: null }); circle(c, -50, 470, 40, '#f4c430', { stroke: null });
    rrect(c, 980, 340, 340, 260, 6, '#1e1e24', { lw: 5 }); for (let i = 0; i < 5; i++) circle(c, 1040 + i * 56, 470, 18, ['#3ad06a', '#e2473a', '#f4c430', '#3a8ad8', '#8a5cc7'][i], { stroke: null });
    // janela à noite com persiana
    rrect(c, 1300, 300, 420, 560, 6, '#e8e4dc', { lw: 5 }); vgrad(c, 1316, 316, 388, 528, [[0, '#0e1230'], [1, '#2a2a52']]); for (let y = 320; y < 840; y += 34) line(c, [[1316, y], [1704, y]], 'rgba(200,200,210,0.55)', 8);
    // estante com CDs
    rrect(c, -600, 900, 300, 26, 4, '#6a4a32', { lw: 4 }); for (let i = 0; i < 9; i++) rrect(c, -590 + i * 30, 820, 24, 80, 2, ['#e2473a', '#3a8ad8', '#f4c430', '#35a868', '#8a5cc7'][i % 5], { lw: 2 });
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4000, 600, [[0, '#4a3a3a'], [1, '#3a2c2c']]);
    // mesa
    const y = QZ.mesa; rrect(c, -300, y, 1080, 34, 6, '#8a6a4a', { lw: 5 }); line(c, [[-260, y + 34], [-260, CHAO]], '#6a4a32', 18); line(c, [[740, y + 34], [740, CHAO]], '#6a4a32', 18);
    // gabinete bege embaixo
    rrect(c, -200, y + 60, 190, 270, 8, '#ddd4bc', { lw: 5 }); for (let i = 0; i < 3; i++) rrect(c, -180, y + 90 + i * 40, 150, 26, 3, '#c8bea4', { lw: 3 }); circle(c, -105, y + 240, 14, '#3ad06a', { lw: 3 });
    // monitor de tubo
    const [sx, sy, sw, sh] = QZ.tela;
    rrect(c, sx - 30, sy + sh + 20, sw + 60, 30, 8, '#d4caae', { lw: 5 }); poly(c, [[sx + 40, sy + sh + 20], [sx + sw - 40, sy + sh + 20], [sx + sw - 70, sy + sh - 30], [sx + 70, sy + sh - 30]], '#c8bea4', { lw: 5 });
    rrect(c, sx - 44, sy - 40, sw + 88, sh + 84, 26, '#e2d8bc', { lw: 6 }); rrect(c, sx - 10, sy - 8, sw + 20, sh + 16, 16, '#3a3a40', { lw: 4 });
    c.save(); c.beginPath(); c.roundRect(sx, sy, sw, sh, 12); c.clip(); (tela || forum)(c, sx, sy, sw, sh, t); c.restore();
    for (let i = 0; i < sh; i += 5) line(c, [[sx, sy + i], [sx + sw, sy + i]], 'rgba(0,0,0,0.08)', 2);
    ellipse(c, sx + sw * 0.3, sy + sh * 0.25, sw * 0.28, sh * 0.12, 'rgba(255,255,255,0.12)', { stroke: null }, -0.3);
    circle(c, sx + sw + 24, sy + sh + 30, 8, '#3ad06a', { lw: 2 });
    // teclado e mouse
    poly(c, [[400, y + 2], [740, y + 2], [756, y - 26], [384, y - 26]], '#e2d8bc', { lw: 5 }); for (let i = 0; i < 9; i++) rrect(c, 404 + i * 37, y - 22, 29, 16, 3, '#cfc5a8', { stroke: null });
    // latinha de refri e copo de miojo
    rrect(c, 80, y - 80, 50, 80, 8, '#e2473a', { lw: 4 }); rrect(c, -40, y - 90, 70, 90, 10, '#f4ecd8', { lw: 4 }); line(c, [[-20, y - 90], [12, y - 140]], '#c8a050', 5);
    extra?.(c);
  });
  scr(st, c => glow(c, QZ.tela[0] + QZ.tela[2] / 2, QZ.tela[1] + QZ.tela[3] / 2, 700, '#6aa0ff', 0.45 * noite));
  if (frente) camadaDesf(st, 1.3, 8, frente);
}
// fórum antigo: cabeçalho azul, posts com avatar e linhas cinza; opções: amog (0..1 digitado), tema
export function forum(c, x, y, w, h, t, { amog = 0, tema = 'seducao', rolar = 0, destaque = 0 } = {}) {
  const cores = { seducao: ['#e8ecf4', '#2a4a8a', '#c8d0e0'], musculacao: ['#ececec', '#8a1a1a', '#d0d0d0'], chan: ['#f0e0d6', '#800000', '#d9bfb7'] }[tema];
  c.fillStyle = cores[0]; c.fillRect(x, y, w, h);
  rrect(c, x, y, w, 40, 0, cores[1], { stroke: null });
  if (tema === 'musculacao') { line(c, [[x + 16, y + 20], [x + 50, y + 20]], '#ffffff', 5); for (const s of [0, 1]) rrect(c, x + 10 + s * 34, y + 8, 8, 24, 2, '#ffffff', { stroke: null }); }
  else if (tema === 'chan') { circle(c, x + 26, y + 20, 11, '#3ad06a', { stroke: null }); }
  else { circle(c, x + 24, y + 20, 10, '#f4c430', { stroke: null }); }
  for (let i = 0; i < 3; i++) rrect(c, x + 70 + i * 66, y + 14, 54, 12, 3, 'rgba(255,255,255,0.6)', { stroke: null });
  const r = rng(tema.length * 3);
  for (let i = 0; i < 7; i++) {
    const py = y + 52 + i * 76 - (rolar % 76) - Math.floor(rolar / 76) * 0;
    if (py > y + h) break;
    rrect(c, x + 8, py, w - 16, 68, 4, 'rgba(255,255,255,0.65)', { stroke: cores[2], lw: 2 });
    rrect(c, x + 16, py + 8, 48, 52, 4, ['#8aa0c8', '#c88a8a', '#8ac8a0', '#c8b88a'][i % 4], { stroke: null }); circle(c, x + 40, py + 26, 11, '#fbf7ef', { stroke: null });
    if (tema === 'musculacao' && i % 2 === 0) { ellipse(c, x + 40, py + 50, 22, 10, '#fbf7ef', { stroke: null }); }
    for (let k = 0; k < 3; k++) rrect(c, x + 76, py + 12 + k * 17, (w - 110) * (0.5 + 0.5 * r()), 9, 3, k === 0 ? cores[1] : '#a8a8b0', { stroke: null, alpha: k === 0 ? 0.7 : 1 });
  }
  if (amog > 0) {   // o post com AMOG sendo digitado
    const py = y + 120; rrect(c, x + 8, py, w - 16, 120, 4, '#fffbe0', { stroke: '#e8b020', lw: 4 });
    c.save(); c.font = `900 78px ${FONTE}`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#16213a';
    const txt = 'AMOG'.slice(0, Math.ceil(4 * clamp(amog))); c.fillText(txt, x + 40, py + 62);
    if (Math.floor(t * 3) % 2 === 0) { const ww = c.measureText(txt).width; c.fillRect(x + 44 + ww, py + 30, 8, 64); }
    c.restore();
    if (destaque > 0) { c.save(); c.globalAlpha = destaque; glow(c, x + 130, py + 62, 160, '#ffd21f', 0.6); c.restore(); }
  }
}

// ================= academia =================
export const AC = { espelho: [-200, 420, 1500, 900] };
export function academia(st, t, { extra = null, frente = null, desf = 1 } = {}) {
  camadaDesf(st, 0.88, 2.4 * desf, c => {
    vgrad(c, -1600, 0, 4400, CHAO, [[0, '#3a3e48'], [1, '#4a4e58']]);
    for (let x = -1600; x < 2800; x += 300) rrect(c, x, 0, 18, CHAO, 0, 'rgba(0,0,0,0.18)', { stroke: null });
    // faixa amarela e preta na parede
    for (let x = -1600; x < 2800; x += 80) poly(c, [[x, 1200], [x + 40, 1200], [x + 80, 1240], [x + 40, 1240]], '#f4c430', { stroke: null });
    // espelho grande
    const [ex, ey, ew, eh] = AC.espelho; rrect(c, ex, ey, ew, 760, 6, '#9ab0c0', { lw: 6 }); for (let i = 0; i < 4; i++) shape(c, cc => { cc.moveTo(ex + 100 + i * 380, ey + 760); cc.lineTo(ex + 260 + i * 380, ey); cc.lineTo(ex + 330 + i * 380, ey); cc.lineTo(ex + 170 + i * 380, ey + 760); cc.closePath(); }, 'rgba(255,255,255,0.14)', { stroke: null });
    // pôster de silhueta flexionando (sem texto)
    rrect(c, 1450, 360, 300, 420, 6, '#e2473a', { lw: 5 }); circle(c, 1600, 480, 40, '#1e1e24', { stroke: null }); poly(c, [[1530, 540], [1670, 540], [1640, 700], [1560, 700]], '#1e1e24', { stroke: null }); for (const s of [-1, 1]) { line(c, [[1600 + s * 70, 550], [1600 + s * 120, 500], [1600 + s * 100, 450]], '#1e1e24', 24); circle(c, 1600 + s * 112, 512, 22, '#1e1e24', { stroke: null }); }
    // luzes
    for (let x = -1200; x < 2600; x += 500) { rrect(c, x, 120, 260, 26, 10, '#f6f6ee', { lw: 4 }); }
  });
  st.mundo(c => {
    vgrad(c, -1600, CHAO, 4400, 600, [[0, '#2a2a30'], [1, '#1e1e24']]);
    for (let x = -1600; x < 2800; x += 200) line(c, [[x, CHAO], [x - 80, CHAO + 600]], 'rgba(255,255,255,0.05)', 4);
    // rack de halteres
    rrect(c, 1300, CHAO - 260, 600, 20, 4, '#3a3a44', { lw: 4 }); rrect(c, 1300, CHAO - 120, 600, 20, 4, '#3a3a44', { lw: 4 }); for (const yy of [CHAO - 260, CHAO - 120]) for (let i = 0; i < 6; i++) halter(c, 1350 + i * 100, yy - 18, 0.7 + i * 0.06);
    // supino ao fundo
    rrect(c, -900, CHAO - 120, 400, 40, 10, '#1e1e24', { lw: 4 }); line(c, [[-860, CHAO - 80], [-860, CHAO]], '#5a5a62', 12); line(c, [[-540, CHAO - 80], [-540, CHAO]], '#5a5a62', 12); line(c, [[-980, CHAO - 420], [-980, CHAO]], '#5a5a62', 14); line(c, [[-420, CHAO - 420], [-420, CHAO]], '#5a5a62', 14); line(c, [[-1060, CHAO - 380], [-340, CHAO - 380]], '#c8c8d0', 10); for (const s of [-1, 1]) rrect(c, -700 + s * 330 - 18, CHAO - 450, 36, 140, 8, '#1e1e24', { lw: 4 });
    extra?.(c);
  });
  scr(st, c => { for (let x = -1200; x < 2600; x += 500) glow(c, x + 130, 150, 380, '#f0f4ff', 0.25); });
  if (frente) camadaDesf(st, 1.3, 9, frente);
}
export function halter(c, x, y, s = 1) { line(c, [[x - 34 * s, y], [x + 34 * s, y]], '#9a9aa4', 8 * s); for (const k of [-1, 1]) rrect(c, x + k * 34 * s - 14 * s, y - 24 * s, 28 * s, 48 * s, 6 * s, '#2a2a30', { lw: 3 }); }

// ================= padaria por dentro =================
export const PD = { balcao: CHAO - 280, porta: -380 };
export function padaria(st, t, { extra = null, frente = null, porta = 0, desf = 1, brilho = 0 } = {}) {
  camadaDesf(st, 0.9, 2 * desf, c => {
    vgrad(c, -1600, 0, 4400, CHAO, [[0, '#f4e4c8'], [1, '#ecd8b8']]);
    for (let x = -1600; x < 2800; x += 70) for (let y = 1120; y < CHAO; y += 70) rrect(c, x + 3, y + 3, 64, 64, 4, (x / 70 + y / 70) % 2 ? '#fbf6ea' : '#f0e8d8', { stroke: 'rgba(0,0,0,0.06)', lw: 2 });
    // prateleiras de pão
    for (const yy of [520, 740, 960]) { rrect(c, 100, yy, 1100, 22, 4, '#8a5a3a', { lw: 4 }); for (let i = 0; i < 9; i++) { const x = 150 + i * 118; if ((i + yy / 220) % 3 < 1) { for (let k = 0; k < 3; k++) ellipse(c, x + 20, yy - 20 - k * 12, 50, 16, '#d8963e', { lw: 3 }, -0.15 + k * 0.1); } else { for (let k = 0; k < 3; k++) circle(c, x + k * 28, yy - 26, 22, '#e0a050', { lw: 3 }); line(c, [[x - 10, yy - 30], [x + 70, yy - 30]], 'rgba(255,255,255,0.3)', 3); } } }
    // relógio de parede (ponteiros) e lustres
    circle(c, 1400, 560, 70, '#8a5a3a', { lw: 5 }); circle(c, 1400, 560, 58, '#fbf6ea', { lw: 3 }); line(c, [[1400, 560], [1400 + Math.cos(t * 0.1) * 38, 560 + Math.sin(t * 0.1) * 38]], '#2b1f2a', 6); line(c, [[1400, 560], [1400 + Math.cos(t * 1.3) * 48, 560 + Math.sin(t * 1.3) * 48]], '#2b1f2a', 4);
    // porta de vidro com a rua clara
    const px = PD.porta; rrect(c, px - 220, 640, 440, CHAO - 640, 8, '#6a4a32', { lw: 6 }); vgrad(c, px - 200, 660, 400, CHAO - 660, [[0, '#cfe6f8'], [1, '#f8f0d8']]);
    c.save(); c.globalAlpha = 0.8; rrect(c, px - 200, 660, 400 * (1 - 0.85 * porta), CHAO - 660, 4, 'rgba(200,230,250,0.35)', { stroke: '#6a4a32', lw: 6 }); c.restore();
    if (brilho > 0) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, px, 1200, 600, '#fff6d0', brilho); c.restore(); }
  });
  st.mundo(c => {
    vgrad(c, -1600, CHAO, 4400, 600, [[0, '#c8a888'], [1, '#b0907a']]);
    for (let x = -1600; x < 2800; x += 160) line(c, [[x, CHAO], [x - 70, CHAO + 600]], 'rgba(90,60,40,0.12)', 3);
    extra?.(c);
  });
  scr(st, c => { glow(c, 500, 300, 900, '#ffe6b0', 0.3); });
  if (frente) camadaDesf(st, 1.25, 7, frente);
}
// balcão/vitrine (desenhado na frente de quem está atrás dele)
export function balcao(c, x0, x1, t) {
  const y = PD.balcao; rrect(c, x0, y, x1 - x0, 30, 8, '#f6f0e4', { lw: 5 }); rrect(c, x0 + 10, y + 30, x1 - x0 - 20, CHAO - y - 30, 6, '#a8764a', { lw: 5 });
  rrect(c, x0 + 30, y + 50, x1 - x0 - 60, 140, 6, 'rgba(220,240,250,0.6)', { stroke: '#8a6a4a', lw: 4 });
  for (let i = 0; i < Math.floor((x1 - x0 - 80) / 90); i++) { const x = x0 + 70 + i * 90; ellipse(c, x, y + 150, 34, 18, ['#e0a050', '#f4d8a0', '#c8703a', '#f0c8a8'][i % 4], { lw: 3 }); }
  line(c, [[x0 + 40, y + 70], [x0 + 140, y + 60]], 'rgba(255,255,255,0.6)', 5);
}

// ================= objetos (na mão: c já transladado para a mão) =================
export const regua = (ang = -0.3, comp = 260, cor = '#f4c430') => (c, s) => { c.save(); c.rotate(ang * s); rrect(c, -14, -comp, 28, comp + 20, 4, cor, { lw: 4 }); for (let i = 0; i < comp / 20; i++) line(c, [[-14, -comp + 10 + i * 20], [i % 5 ? -4 : 4, -comp + 10 + i * 20]], '#2b1f2a', 2.5); c.restore(); };
export const trenaMao = (ext = 200, ang = 0) => (c, s) => { c.save(); c.rotate(ang * s); rrect(c, -30, -34, 60, 60, 14, '#f4c430', { lw: 4 }); circle(c, 0, -4, 12, '#2a2a30', { lw: 3 }); rrect(c, 26, -14, ext * s > 0 ? ext : ext, 16, 2, '#f8e070', { lw: 3 }); for (let i = 0; i < ext / 16; i++) line(c, [[34 + i * 16, -14], [34 + i * 16, -6]], '#2b1f2a', 2); c.restore(); };
export const paquimetro = (ab = 0.5) => (c, s) => { c.save(); c.rotate(-0.2 * s); rrect(c, -10, -200, 20, 220, 3, '#c8ccd4', { lw: 3 }); poly(c, [[-10, -200], [-60, -200], [-60, -170], [-10, -180]], '#c8ccd4', { lw: 3 }); const y = -200 + 60 + ab * 100; poly(c, [[-10, y], [-60, y], [-60, y - 30], [-10, y - 20]], '#b8bcc4', { lw: 3 }); c.restore(); };
export const espelhoMao = (h = 300) => (c, s) => { c.save(); c.rotate(-0.05 * s); rrect(c, -110, -h - 20, 220, h + 40, 16, '#8a6a4a', { lw: 5 }); rrect(c, -92, -h, 184, h, 10, '#bcd4e4', { lw: 3 }); shape(c, cc => { cc.moveTo(-70, -40); cc.lineTo(-10, -h + 20); cc.lineTo(20, -h + 20); cc.lineTo(-40, -40); cc.closePath(); }, 'rgba(255,255,255,0.35)', { stroke: null }); c.restore(); };
export const paoMao = (n = 1) => (c, s) => { c.save(); c.rotate(-0.5 * s); for (let k = 0; k < n; k++) { ellipse(c, k * 14, -40 - k * 6, 26, 80, '#d8963e', { lw: 4 }); for (let i = 0; i < 3; i++) line(c, [[k * 14 - 12, -80 + i * 30 - k * 6], [k * 14 + 12, -90 + i * 30 - k * 6]], '#a8662a', 3); } c.restore(); };
export const sacoPao = () => (c, s) => { rrect(c, -50, -10, 100, 130, 6, '#e8d0a0', { lw: 4 }); for (let k = 0; k < 2; k++) ellipse(c, -16 + k * 30, -40, 16, 52, '#d8963e', { lw: 3 }, (k - 0.5) * 0.3); line(c, [[-50, 20], [50, 20]], 'rgba(0,0,0,0.12)', 4); };
export const celularMao = (luz = 1) => (c, s) => { c.save(); c.rotate(-0.15 * s); rrect(c, -26, -90, 52, 96, 9, '#16161c', { lw: 4 }); rrect(c, -20, -82, 40, 78, 4, mix('#20283a', '#8ab8ff', luz), { stroke: null }); c.restore(); };
// teodolito no tripé (equipamento de topografia)
export function teodolito(c, x, y, t, s = 1) { for (const k of [-1, 0, 1]) line(c, [[x, y - 300 * s], [x + k * 90 * s, y]], '#c8a050', 10 * s); rrect(c, x - 30 * s, y - 330 * s, 60 * s, 40 * s, 6, '#3a3a44', { lw: 4 }); rrect(c, x - 40 * s, y - 420 * s, 80 * s, 90 * s, 10, '#f4c430', { lw: 4 }); rrect(c, x - 70 * s, y - 400 * s, 60 * s, 30 * s, 8, '#2a2a30', { lw: 3 }); circle(c, x - 72 * s, y - 385 * s, 10 * s, '#8ab8ff', { lw: 2 }); }
// barra de autoestima / aura de derrota no mundo
export function auraDerrota(c, x, y, r, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let i = 0; i < 14; i++) { const an = i / 14 * TAU + t * 0.8, rr = r * (0.8 + 0.25 * Math.sin(t * 4 + i * 1.7)); shape(c, cc => { cc.moveTo(x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.5); cc.quadraticCurveTo(x + Math.cos(an + 0.2) * rr, y + Math.sin(an + 0.2) * rr - 40, x + Math.cos(an + 0.1) * rr * 1.1, y + Math.sin(an + 0.1) * rr * 1.1 - 80); }, null, { stroke: 'rgba(90,40,140,0.6)', lw: 14 }); } glow(c, x, y, r * 1.2, '#4a2080', 0.55); c.restore(); }
// brilhinhos do galã
export function brilhos(c, x, y, t, a = 1, n = 6, r = 160) { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const an = i / n * TAU + t * 1.3, k = 0.5 + 0.5 * Math.sin(t * 6 + i * 2.1); sparkle(c, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.8, 18 + 16 * k, '#fff8c0', a * k); } }
