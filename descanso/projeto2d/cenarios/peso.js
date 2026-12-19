// O PESO DE SER HOMEM — cozinha à noite com as contas, loja, ônibus, porta de casa, banheiro com espelho, praça no fim da tarde, inserts de detalhe.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { skyline } from './infancia.js';
import { fotoMini } from './domingo.js';

export const W = 1080, H = 1920, CHAO = 1700;
export const PS = { mesa: CHAO - 150, seat: CHAO - 128, esp: [300, 820, 480, 600], pia: CHAO - 240, porta: 640 };

export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
const scr = (st, fn) => st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; fn(c); c.restore(); });

// ---------- papéis: boletos (só linhas, sem texto), envelope, dinheiro, calculadora ----------
export function boleto(c, x, y, rot = 0, s = 1, cor = '#f4f2ea') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -70, -46, 140, 92, 4, cor, { lw: 3 }); for (let k = 0; k < 4; k++) line(c, [[-56, -30 + k * 14], [k % 2 ? 20 : 44, -30 + k * 14]], 'rgba(60,60,80,0.35)', 3); for (let k = 0; k < 18; k++) line(c, [[-56 + k * 6, 26], [-56 + k * 6, 38]], 'rgba(30,30,40,0.6)', k % 3 ? 2 : 4); rrect(c, 30, -40, 32, 14, 3, '#e2473a', { stroke: null, alpha: 0.6 }); c.restore(); }
export function calculadora(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -40, -60, 80, 110, 10, '#3a3a44', { lw: 4 }); rrect(c, -30, -50, 60, 24, 3, '#9ab0a0', { stroke: null }); for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) rrect(c, -28 + q * 20, -18 + r * 16, 16, 12, 3, '#d8d8e0', { stroke: null }); c.restore(); }
export function nota(c, x, y, rot = 0, s = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -50, -24, 100, 48, 4, '#8ac0a0', { lw: 3 }); circle(c, 0, 0, 14, '#a8d8b8', { stroke: null }); rrect(c, -42, -16, 14, 32, 2, 'rgba(255,255,255,0.3)', { stroke: null }); c.restore(); }
export function envelope(c, x, y, s = 1, aberto = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -90, -55, 180, 110, 6, '#e8dcc0', { lw: 4 }); poly(c, [[-90, -55], [0, lerp(-10, -120, aberto)], [90, -55]], '#d8ccb0', { lw: 4 }); c.restore(); }
export function xicara(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -26, -52, 52, 50, 10, '#e8e4dc', { lw: 4 }); shape(c, cc => cc.arc(30, -30, 13, -1.3, 1.3), null, { lw: 5 }); ellipse(c, 0, -50, 20, 5, '#4a2e1e', { stroke: null }); c.restore(); }

// ---------- cozinha à noite: luminária pendente sobre a mesa, janela escura, cartão-postal da praia na parede ----------
export function cozinhaNoite(st, t, { desf = 1, lamp = 1, quente = 0, extra = null, mesa = null, frente = null, postal = 1 } = {}) {
  camadaDesf(st, 0.9, 2.2 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#3a4058'], [1, '#4a4e66']]);
    for (let x = -1400; x < 2600; x += 90) for (let y = 1150; y < CHAO; y += 90) rrect(c, x + 3, y + 3, 84, 84, 4, '#525872', { stroke: null });
    rrect(c, -1400, 1130, 4000, 20, 0, '#2e3248', { stroke: null });
    // janela escura com a cidade
    rrect(c, -380, 520, 420, 520, 4, '#2a2e44', { lw: 5 }); c.save(); c.beginPath(); c.rect(-366, 534, 392, 492); c.clip(); vgrad(c, -366, 534, 392, 492, [[0, '#0a0e22'], [1, '#1a2040']]); skyline(c, -400, 1030, 480, t, { noite: 1, cor: '#0e1226', seed: 3, escala: 0.6 }); c.restore(); line(c, [[-170, 534], [-170, 1026]], '#2a2e44', 10);
    // geladeira e armário
    rrect(c, 1300, 760, 360, 940, 20, '#c8ccd8', { lw: 5 }); line(c, [[1300, 1100], [1660, 1100]], '#8a8ea0', 5); rrect(c, 1320, 900, 16, 120, 6, '#8a8ea0', { stroke: null });
    rrect(c, 1340, 1160, 120, 90, 4, '#f4c430', { lw: 3 }); rrect(c, 1480, 1180, 90, 110, 4, '#fbf8f0', { lw: 3 }); for (let k = 0; k < 4; k++) circle(c, 1500 + (k % 2) * 40, 1210 + Math.floor(k / 2) * 40, 10, ['#e2473a', '#2f7fe0', '#35a868', '#f4c430'][k], { stroke: null });   // desenhos do filho na geladeira
    rrect(c, 100, 300, 900, 260, 8, '#5a5068', { lw: 5 }); line(c, [[550, 300], [550, 560]], '#3a3448', 5);
    // cartão-postal da praia (a viagem que ele planejava), preso com fita
    if (postal) { c.save(); c.translate(860, 820); c.rotate(0.06); rrect(c, -110, -80, 220, 160, 4, '#fbf8f0', { lw: 4 }); fotoMini(c, -100, -70, 200, 140, 2, t); rrect(c, -30, -92, 60, 22, 2, 'rgba(240,230,200,0.8)', { stroke: null }); c.restore(); }
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#3a3448'], [1, '#262234']]); extra?.(c);
    const y = PS.mesa; rrect(c, -100, y, 1280, 40, 12, '#8a6a52', { lw: 5 }); rrect(c, -60, y + 40, 1200, 28, 6, '#6a4e3c', { lw: 4 }); for (const x of [60, 980]) rrect(c, x, y + 68, 40, CHAO - y, 4, '#5a4030', { lw: 4 });
    // luminária pendente
    line(c, [[540, -600], [540, 700]], '#1a1a22', 4); shape(c, cc => { cc.moveTo(400, 800); cc.quadraticCurveTo(540, 640, 680, 800); cc.closePath(); }, '#2a3a3a', { lw: 5 }); ellipse(c, 540, 802, 50, 12, mix('#a8a8a8', '#fff0c0', lamp), { stroke: null });
    mesa?.(c); });
  tinta(st, mix('#5a6aa8', '#c89a70', quente), 0.38);
  scr(st, c => { shape(c, cc => { cc.moveTo(470, 800); cc.lineTo(610, 800); cc.lineTo(1100, PS.mesa + 40); cc.lineTo(-20, PS.mesa + 40); cc.closePath(); }, `rgba(255,220,150,${0.12 * lamp})`, { stroke: null }); glow(c, 540, 820, 700, '#ffd090', 0.55 * lamp); glow(c, -170, 780, 300, '#6a8ad8', 0.25); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- loja: corredor de videogames (esquerda) e material escolar (direita), luz fria fluorescente ----------
function caixaJogo(c, x, y, i) { const cores = ['#2a2a3a', '#3a2a4a', '#1a3a4a', '#4a2a2a']; rrect(c, x, y, 110, 150, 6, cores[i % 4], { lw: 4 }); rrect(c, x + 10, y + 12, 90, 80, 4, ['#3a6ad8', '#e2473a', '#35a868', '#f4c430'][i % 4], { stroke: null, alpha: 0.8 }); ellipse(c, x + 55, y + 118, 28, 14, '#d8d8e0', { lw: 3 }); for (const s of [-1, 1]) circle(c, x + 55 + s * 14, y + 118, 5, '#3a3a44', { stroke: null }); }
export function consoleVG(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -120, -170, 240, 170, 10, '#1e1e28', { lw: 5 }); rrect(c, -100, -150, 200, 100, 6, '#3a5ad8', { stroke: null }); ellipse(c, 0, -100, 60, 30, '#e8e8f0', { lw: 4 }); for (const s2 of [-1, 1]) circle(c, s2 * 30, -100, 10, '#2a2a34', { stroke: null }); rrect(c, -100, -40, 200, 26, 4, '#e8e8f0', { stroke: null, alpha: 0.2 }); c.restore(); }
export function cadernos(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let k = 0; k < 3; k++) { rrect(c, -70 + k * 8, -120 + k * 10, 120, 150, 6, ['#e2473a', '#3a8ad8', '#35a868'][k], { lw: 4 }); line(c, [[-60 + k * 8, -116 + k * 10], [-60 + k * 8, 26 + k * 10]], 'rgba(255,255,255,0.5)', 5); } rrect(c, -80, 40, 170, 34, 14, '#f4c430', { lw: 4 }); line(c, [[-60, 57], [60, 57]], '#e2473a', 4); c.restore(); }
export function loja(st, t, { desf = 1, extra = null, frente = null } = {}) {
  camadaDesf(st, 0.9, 2 * desf, c => {
    vgrad(c, -1400, 0, 4400, CHAO, [[0, '#c8ccd4'], [1, '#d8dce2']]);
    for (const x of [-400, 400, 1200, 2000]) { rrect(c, x - 200, 220, 400, 26, 8, '#f4f8ff', { lw: 4 }); }
    // prateleiras de videogames
    for (let r = 0; r < 4; r++) { const y = 560 + r * 260; rrect(c, -900, y + 160, 1350, 20, 3, '#8a8e9a', { lw: 4 }); for (let k = 0; k < 10; k++) caixaJogo(c, -880 + k * 132, y, k + r); for (let k = 0; k < 10; k += 3) rrect(c, -850 + k * 132, y + 182, 50, 22, 3, '#f4d040', { lw: 2 }); }
    rrect(c, -920, 520, 1390, 30, 4, '#2a3a8a', { lw: 4 });
    // prateleiras de material escolar
    for (let r = 0; r < 4; r++) { const y = 560 + r * 260; rrect(c, 650, y + 160, 1400, 20, 3, '#8a8e9a', { lw: 4 }); for (let k = 0; k < 11; k++) { const cor = ['#e2473a', '#3a8ad8', '#35a868', '#f4c430', '#8a5cc7', '#f08a3a'][(k + r) % 6]; if (r === 3) { rrect(c, 670 + k * 125, y + 20, 100, 140, 30, cor, { lw: 4 }); rrect(c, 690 + k * 125, y + 80, 60, 50, 10, mix(cor, '#000', 0.2), { lw: 3 }); } else rrect(c, 670 + k * 125, y + 10 + (k % 2) * 10, 100, 150 - (k % 2) * 10, 6, cor, { lw: 4 }); } }
    rrect(c, 630, 520, 1440, 30, 4, '#e2473a', { lw: 4 });
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4400, 600, [[0, '#d0d4dc'], [1, '#b0b4c0']]); for (let x = -1400; x < 3000; x += 200) line(c, [[x, CHAO], [x + (x - 540) * 0.5, CHAO + 600]], 'rgba(0,0,0,0.08)', 3); extra?.(c); });
  tinta(st, '#a8b4d8', 0.22);
  scr(st, c => { for (const x of [-400, 400, 1200, 2000]) glow(c, x, 240, 500, '#e8f0ff', 0.35 * (0.9 + 0.1 * Math.sin(t * 40 + x))); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}

// ---------- ônibus lotado ao anoitecer: a cidade passando pela janela ----------
export function onibus(st, t, { desf = 1, extra = null, frente = null, vel = 1 } = {}) {
  const jy = 640, jh = 520, sx = -(t * 260 * vel);
  camadaDesf(st, 0.92, 1.4 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#5a6278'], [1, '#6a7088']]);
    // janelas: a cidade passando
    c.save(); c.beginPath(); for (let k = -2; k < 5; k++) c.rect(-400 + k * 560, jy, 500, jh); c.clip();
    vgrad(c, -1400, jy, 4000, jh, [[0, '#3a3a78'], [0.6, '#b8607a'], [1, '#f0a070']]);
    c.save(); c.translate(((sx * 0.3) % 1600 + 1600) % 1600 - 1600, 0); skyline(c, -1400, jy + jh - 40, 5000, t, { noite: 0.8, cor: '#1e2040', seed: 6, escala: 0.9 }); c.restore();
    c.save(); c.translate((sx % 900 + 900) % 900 - 900, 0); for (let k = 0; k < 8; k++) { const x = -1400 + k * 900; rrect(c, x + 300, jy + 60, 20, jh, 4, '#2a2a3a', { stroke: null }); glow(c, x + 310, jy + 80, 90, '#ffc070', 0.8); } c.restore();
    c.restore();
    for (let k = -2; k < 5; k++) { rrect(c, -400 + k * 560, jy, 500, jh, 10, null, { stroke: '#3a3e50', lw: 14 }); line(c, [[-400 + k * 560, jy + jh * 0.35], [100 + k * 560, jy + jh * 0.35]], '#3a3e50', 8); }
    // barras e alças balançando
    line(c, [[-1400, 470], [2600, 470]], '#c8ccd4', 12); for (let k = 0; k < 12; k++) { const x = -1000 + k * 300, sw = Math.sin(t * 2.2 + k) * 0.12; c.save(); c.translate(x, 470); c.rotate(sw); line(c, [[0, 0], [0, 90]], '#3a3a44', 6); circle(c, 0, 110, 22, null, { stroke: '#3a3a44', lw: 7 }); c.restore(); }
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#3a3e4c'], [1, '#2a2e3a']]); extra?.(c); });
  tinta(st, '#7a7ab8', 0.3);
  scr(st, c => { for (let k = 0; k < 4; k++) glow(c, -200 + k * 560, 420, 400, '#c8d8ff', 0.25 * (0.92 + 0.08 * Math.sin(t * 30 + k))); glow(c, 540, jy + jh * 0.7, 900, '#ff9a6a', 0.18); });
  if (frente) camadaDesf(st, 1.3, 8 * desf, frente);
}
// banco do ônibus (encosto alto)
export function bancoOnibus(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -100, -300, 200, 260, 30, '#2a4a7a', { lw: 5 }); rrect(c, -90, -290, 180, 40, 14, '#3a5a8a', { stroke: null }); rrect(c, -110, -40, 220, 44, 14, '#2a4a7a', { lw: 5 }); rrect(c, -10, 4, 20, 140, 4, '#8a8e9a', { lw: 3 }); c.restore(); }

// ---------- a porta de casa à noite: abre e a luz quente escapa ----------
export function portaCasa(st, t, { abre = 0, extra = null, frente = null } = {}) {
  const px = PS.porta, pw = 260, ph = 520;
  st.camada(0.05, c => { vgrad(c, -2000, -1400, 5000, 3000, [[0, '#0a0e24'], [1, '#1e2244']]); });
  camadaDesf(st, 0.92, 1.2, c => {
    rrect(c, -1400, 500, 4000, CHAO - 500, 0, '#4a5068', { lw: 5 }); for (let y = 540; y < CHAO; y += 60) line(c, [[-1400, y], [2600, y]], 'rgba(0,0,0,0.08)', 3);
    // interior quente atrás da porta
    rrect(c, px - pw / 2, CHAO - ph, pw, ph, 2, '#ffcf8a', { stroke: null }); glow(c, px, CHAO - ph / 2, 300, '#ffe0a0', 0.6 * abre);
    // a porta girando (fica mais estreita)
    const w = pw * (1 - abre * 0.82); rrect(c, px - pw / 2, CHAO - ph, w, ph, 3, '#5a3a2a', { lw: 5 }); if (w > 40) { rrect(c, px - pw / 2 + 24, CHAO - ph + 40, w - 48, 180, 3, '#6a4a34', { lw: 3 }); circle(c, px - pw / 2 + w - 26, CHAO - ph / 2, 9, '#c8a860', { lw: 3 }); }
    rrect(c, px - pw / 2 - 26, CHAO - ph - 26, pw + 52, 26, 3, '#e8e0d0', { lw: 4 }); for (const s of [-1, 1]) rrect(c, px + s * (pw / 2 + 13) - 13, CHAO - ph, 26, ph, 3, '#e8e0d0', { lw: 4 });
    // luminária da entrada, vaso, janelinha escura
    rrect(c, px + 220, CHAO - ph + 40, 40, 60, 10, '#3a3a44', { lw: 4 }); rrect(c, px - 520, 820, 300, 300, 4, '#1a1e34', { lw: 5 }); line(c, [[px - 370, 820], [px - 370, 1120]], '#4a5068', 8);
    rrect(c, px + 320, CHAO - 140, 120, 140, 14, '#8a5a40', { lw: 4 }); for (let i = 0; i < 6; i++) ellipse(c, px + 380 + Math.cos(i) * 40, CHAO - 200 + Math.sin(i * 2) * 20, 30, 50, '#3a6a4a', { lw: 3 }, i);
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#5a5a6a'], [1, '#3a3a48']]); rrect(c, px - 160, CHAO, 320, 40, 6, '#6a4a3a', { lw: 4 }); extra?.(c); });
  tinta(st, '#4a4a90', 0.42);
  scr(st, c => { glow(c, px + 240, CHAO - ph + 90, 260, '#ffc070', 0.7); if (abre > 0) { glow(c, px, CHAO - ph / 2, 500, '#ffc070', 0.6 * abre); shape(c, cc => { cc.moveTo(px - pw / 2, CHAO); cc.lineTo(px + pw / 2, CHAO); cc.lineTo(px + pw, CHAO + 400); cc.lineTo(px - pw, CHAO + 400); cc.closePath(); }, `rgba(255,200,120,${0.25 * abre})`, { stroke: null }); } });
  if (frente) camadaDesf(st, 1.3, 8, frente);
}

// ---------- banheiro: espelho com o reflexo dele, pia com água correndo, luz fria ----------
export function banheiro(st, t, { reflexo = null, agua = 0, extra = null, frente = null } = {}) {
  const [ex, ey, ew, eh] = PS.esp;
  camadaDesf(st, 0.94, 1.2, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#a8b4b8'], [1, '#b8c4c8']]);
    for (let x = -1400; x < 2600; x += 110) for (let y = 0; y < CHAO; y += 110) rrect(c, x + 4, y + 4, 102, 102, 6, '#c4d0d2', { stroke: null });
    rrect(c, ex - 70, ey - 90, ew + 140, 40, 12, '#e8ecf0', { lw: 4 });
    rrect(c, ex - 24, ey - 24, ew + 48, eh + 48, 10, '#8a9298', { lw: 5 });
    c.save(); c.beginPath(); c.rect(ex, ey, ew, eh); c.clip(); vgrad(c, ex, ey, ew, eh, [[0, '#8a9aa4'], [1, '#a4b4bc']]);
    for (let x = ex - 220; x < ex + ew + 220; x += 110) for (let y = ey - 200; y < ey + eh; y += 110) rrect(c, x + 4, y + 4, 102, 102, 6, '#9aaab2', { stroke: null });
    reflexo?.(c);
    shape(c, cc => { cc.moveTo(ex + 40, ey + eh); cc.lineTo(ex + 120, ey + eh); cc.lineTo(ex + 260, ey); cc.lineTo(ex + 180, ey); cc.closePath(); }, 'rgba(255,255,255,0.12)', { stroke: null });
    c.restore();
    // toalha pendurada, escova de dentes
    rrect(c, ex + ew + 120, ey + 60, 160, 300, 20, '#6a8ab0', { lw: 4 }); line(c, [[ex + ew + 100, ey + 60], [ex + ew + 300, ey + 60]], '#8a9298', 8);
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4000, 600, [[0, '#8a949a'], [1, '#6a7278']]);
    extra?.(c);
    // pia e bancada
    const py = PS.pia; rrect(c, -100, py, 1280, 50, 10, '#e8ecef', { lw: 5 }); rrect(c, -60, py + 50, 1200, CHAO - py - 40, 6, '#7a6a5a', { lw: 5 }); ellipse(c, 540, py + 10, 180, 26, '#d0d8dc', { lw: 4 });
    rrect(c, 520, py - 80, 40, 80, 8, '#c8ccd4', { lw: 4 }); rrect(c, 520, py - 90, 90, 24, 8, '#c8ccd4', { lw: 4 });
    if (agua > 0) { c.save(); c.globalAlpha = agua; line(c, [[598, py - 66], [598 + Math.sin(t * 30) * 2, py + 6]], 'rgba(200,230,255,0.85)', 10); for (let i = 0; i < 4; i++) circle(c, 598 + Math.sin(t * 9 + i) * 30, py + 6 - Math.abs(Math.sin(t * 7 + i)) * 20, 5, 'rgba(220,240,255,0.8)', { stroke: null }); c.restore(); }
    rrect(c, 120, py - 120, 50, 120, 10, '#e8d0a0', { lw: 3 }); rrect(c, 880, py - 60, 90, 60, 8, '#f4f2ea', { lw: 3 });
  });
  tinta(st, '#7a8ab8', 0.3);
  scr(st, c => { glow(c, ex + ew / 2, ey - 70, 500, '#e8f4ff', 0.45 * (0.95 + 0.05 * Math.sin(t * 50))); });
  if (frente) camadaDesf(st, 1.35, 10, frente);
}

// ---------- praça no fim da tarde ----------
function arvoreP(c, x, y, s, t, seed = 1, k = 0) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [8, -300]], '#4a3430', 30); const sw = Math.sin(t * 0.8 + x * 0.003) * 10, r = rng(seed); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; circle(c, Math.cos(a) * 110 + sw * (1 + Math.sin(a)) * 0.6, -380 + Math.sin(a) * 85, 86 + r() * 20, mix(['#6a8a5a', '#7a9a62', '#5a7a52'][i % 3], '#3a3050', k), { lw: 4 }); } circle(c, sw * 0.6, -390, 100, mix('#7a9a62', '#3a3050', k), { lw: 4 }); c.restore(); }
export function bancoPraca(c, x, y) { for (const s of [-1, 1]) rrect(c, x + s * 170 - 12, y - 60, 24, 60 + (CHAO - y), 4, '#2a2a30', { lw: 4 }); for (let k = 0; k < 3; k++) rrect(c, x - 210, y - 20 + k * 0, 420, 18, 4, '#9a6a44', { lw: 4 }); rrect(c, x - 210, y - 230, 420, 24, 4, '#9a6a44', { lw: 4 }); rrect(c, x - 210, y - 180, 420, 24, 4, '#9a6a44', { lw: 4 }); for (const s of [-1, 1]) line(c, [[x + s * 180, y - 230], [x + s * 180, y]], '#2a2a30', 10); }
export function postePraca(c, x, t, aceso = 0) { rrect(c, x - 12, 900, 24, CHAO - 900, 4, '#2a2a34', { lw: 4 }); shape(c, cc => { cc.moveTo(x - 40, 900); cc.lineTo(x + 40, 900); cc.lineTo(x + 26, 830); cc.lineTo(x - 26, 830); cc.closePath(); }, mix('#4a4a54', '#ffe0a0', aceso), { lw: 4 }); }
export function praca(st, t, { k = 0, aceso = 0, desf = 1, extra = null, frente = null } = {}) {
  st.camada(0.05, c => { vgrad(c, -2500, -1400, 6500, 3000, [[0, mix('#5a5aa0', '#1a1a44', k)], [0.55, mix('#e0889a', '#5a3a6a', k)], [1, mix('#ffc888', '#c06a5a', k)]]); glow(c, 900, 1150, 600, '#ffd090', 0.7 * (1 - k)); circle(c, 900, 1150 + k * 200, 110, '#fff0c0', { stroke: null, alpha: 1 - k }); for (let i = 0; i < 3; i++) cloud(c, -400 + i * 900 + t * 8, 400 + i * 120, 1.6, mix('#f4a8a0', '#4a3a6a', k), { seed: i + 2, alpha: 0.7 }); });
  camadaDesf(st, 0.3, 5 * desf, c => skyline(c, -2500, 1350, 6500, t, { noite: 0.2 + 0.6 * k, cor: mix('#6a4a6a', '#1a1a34', k), seed: 8, escala: 1.1 }));
  camadaDesf(st, 0.65, 3 * desf, c => { for (let i = 0; i < 10; i++) arvoreP(c, -1800 + i * 500, 1500, 0.8, t, i + 30, 0.3 + k * 0.3); });
  st.mundo(c => {
    vgrad(c, -4000, 1560, 11000, 1400, [[0, '#8aa070'], [1, '#6a8058']]);
    shape(c, cc => { cc.moveTo(-4000, 1640); cc.lineTo(7000, 1640); cc.lineTo(7000, 1900); cc.lineTo(-4000, 1900); cc.closePath(); }, '#c8b8a0', { lw: 4 });
    for (let x = -4000; x < 7000; x += 160) line(c, [[x, 1640], [x - 40, 1900]], 'rgba(90,60,40,0.12)', 3);
    for (let i = 0; i < 6; i++) arvoreP(c, -1400 + i * 900, 1600, 1.1, t, i + 1, k * 0.4);
    for (const x of [-700, 1700]) postePraca(c, x, t, aceso);
    extra?.(c);
  });
  tinta(st, mix('#ffc8a0', '#6a6aa8', k), 0.25 + 0.15 * k);
  scr(st, c => { glow(c, 900, 1150, 1200, '#ffb070', 0.35 * (1 - k)); for (const x of [-700, 1700]) glow(c, x, 860, 260, '#ffd090', 0.8 * aceso); });
  if (frente) camadaDesf(st, 1.35, 9 * desf, frente);
}

// ---------- inserts de detalhe (em tela cheia) ----------
// fundo desfocado quente/frio para os closes
export function fundoInsert(c, t, cor1 = '#4a5068', cor2 = '#2a2e40') { vgrad(c, 0, 0, W, H, [[0, cor1], [1, cor2]]); for (let i = 0; i < 9; i++) { const r = rng(i + 3); c.save(); c.globalAlpha = 0.18; circle(c, r() * W, r() * H, 80 + r() * 120, '#ffd0a0', { stroke: null }); c.restore(); } }
// mãos calejadas (close): duas mãos abertas, palmas para cima, com calos, um curativo
export function maosCalejadas(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 170, 0); c.scale(sd, 1); c.rotate(0.15 + Math.sin(t * 1.2) * 0.02);
    rrect(c, -110, 60, 220, 400, 60, '#6f7d74', { lw: 6 });   // manga/pulso
    shape(c, cc => { cc.moveTo(-120, 80); cc.quadraticCurveTo(-150, -60, -100, -120); cc.lineTo(110, -120); cc.quadraticCurveTo(150, -40, 120, 80); cc.closePath(); }, '#fbf7ef', { lw: 6 });
    for (let k = 0; k < 4; k++) rrect(c, -100 + k * 52, -300 + Math.abs(k - 1.5) * 26, 46, 200, 23, '#fbf7ef', { lw: 6 });
    rrect(c, -190, -140, 46, 150, 23, '#fbf7ef', { lw: 6 }, -0.6);
    for (const [cx, cy] of [[-70, -70], [-10, -76], [50, -70], [-30, 20]]) ellipse(c, cx, cy, 22, 14, '#e8d4bc', { stroke: 'rgba(120,80,60,0.45)', lw: 3 });   // calos
    for (let k = 0; k < 3; k++) line(c, [[-70 + k * 30, -10 + k * 8], [10 + k * 30, 30 + k * 6]], 'rgba(120,80,60,0.3)', 3);
    if (sd > 0) { c.save(); c.translate(26, -240); c.rotate(0.2); rrect(c, -30, -16, 60, 32, 10, '#e8c8a0', { lw: 3 }); for (let q = 0; q < 6; q++) circle(c, -10 + (q % 3) * 10, -6 + Math.floor(q / 3) * 12, 2, 'rgba(120,80,60,0.5)', { stroke: null }); c.restore(); }
    c.restore(); }
  c.restore(); }
// tênis gasto (close): sola descolando, arranhões, cadarço remendado
export function tenisGasto(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s);
  for (const sd of [-1, 1]) { c.save(); c.translate(sd * 220, sd * 40); c.scale(sd, 1);
    shape(c, cc => { cc.moveTo(-260, 40); cc.quadraticCurveTo(-270, -80, -160, -110); cc.lineTo(-20, -150); cc.quadraticCurveTo(80, -200, 160, -120); cc.quadraticCurveTo(260, -60, 250, 40); cc.closePath(); }, '#7a6650', { lw: 7 });
    shape(c, cc => { cc.moveTo(-262, 40); cc.lineTo(250, 40); cc.quadraticCurveTo(250, 80, 210, 84); cc.lineTo(-40, 84); cc.lineTo(-60, 66); cc.lineTo(-120, 84); cc.lineTo(-240, 84); cc.quadraticCurveTo(-266, 70, -262, 40); cc.closePath(); }, '#d8ccb8', { lw: 7 });   // sola descolando
    for (let k = 0; k < 4; k++) line(c, [[-90 + k * 36, -136 + k * 4], [-60 + k * 36, -100 + k * 4]], '#e8e0d0', 6);
    for (const [a, b] of [[[60, -40], [120, -20]], [[-200, -30], [-150, -50]], [[100, 0], [170, -10]]]) line(c, [a, b], 'rgba(40,30,20,0.4)', 4);
    rrect(c, -230, -20, 60, 30, 6, '#5a4a3a', { stroke: null, alpha: 0.6 });
    c.restore(); }
  c.restore(); }
// carteira aberta com a foto da família
export function carteiraFoto(c, x, y, s, t, desenhaFamilia) { c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -380, -260, 760, 520, 40, '#4a3226', { lw: 7 }); line(c, [[0, -250], [0, 250]], '#3a241a', 8);
  for (let k = 0; k < 3; k++) rrect(c, 40, -200 + k * 90, 300, 60, 10, '#5a3e30', { lw: 4 });
  rrect(c, -350, -220, 320, 420, 12, '#3a241a', { lw: 4 }); c.save(); c.beginPath(); c.rect(-330, -200, 280, 380); c.clip(); vgrad(c, -330, -200, 280, 380, [[0, '#8ac0e8'], [1, '#f4e0b0']]); rrect(c, -330, 80, 280, 120, 0, '#7ab070', { stroke: null }); desenhaFamilia?.(c); c.restore();
  rrect(c, -330, -200, 280, 380, 8, 'rgba(255,255,255,0.12)', { stroke: 'rgba(255,255,255,0.4)', lw: 4 });
  for (let k = 0; k < 2; k++) rrect(c, 120 - k * 30, 120 + k * 20, 200, 90, 6, '#8ac0a0', { lw: 3 });
  c.restore(); }
