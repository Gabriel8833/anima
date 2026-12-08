// E SE OS PENSAMENTOS APARECESSEM? — cidade (avenida, ponto de ônibus, ônibus de lado), elevador, sala de reunião,
// restaurante à noite, casa da mãe (fachada com portão, sala com fotos antigas), quarto do Lucas, janela sobre a cidade,
// e o balão de pensamento (texto legível que acompanha a cabeça, em espaço de tela).
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { skyline } from './infancia.js';

export const W = 1080, H = 1920, CHAO = 1700;
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = clamp(k); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
export function desatura(st, k) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = clamp(k); c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); }
const scr = (st, fn) => st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; fn(c); c.restore(); });

// ================= o balão de pensamento =================
// mundo → tela (camada p = 1)
export function telaDe(st, wx, wy) { const k = st.cam; return [W / 2 + (wx - k.x) * k.zoom + k.shk[0] * 12, H / 2 + (wy - k.y) * k.zoom + k.shk[1] * 12]; }
const FONTE = '"Inter", sans-serif';
function quebra(c, txt, larg) { const ws = txt.split(' '), ls = []; let l = ''; for (const w of ws) { const n = l ? l + ' ' + w : w; if (c.measureText(n).width > larg && l) { ls.push(l); l = w; } else l = n; } if (l) ls.push(l); return ls; }
// k: 0..1 entrada; sai: 0..1 saída (dissolve como fumaça); desf: desfoque (ele decide não ler); cor: tema
export function bolha(st, sx, sy, txt, { k = 1, sai = 0, desf = 0, tam = 36, larg = 600, t = 0, seed = 1, tema = 'claro', dx = 0, alt = 70, escala = 1 } = {}) {
  const a = clamp(k) * (1 - clamp(sai)); if (a <= 0.01) return;
  const c = st.c; c.save();
  const tm = tam * escala; c.font = `700 ${tm}px ${FONTE}`;
  const ls = quebra(c, txt, larg * escala), lh = tm * 1.22;
  const tw = Math.max(...ls.map(l => c.measureText(l).width)), bw = tw + 52 * escala, bh = ls.length * lh + 34 * escala;
  const bob = Math.sin(t * 1.6 + seed) * 6 - sai * 60;
  let bx = sx + dx - bw / 2; bx = clamp(bx, 24, W - 24 - bw);
  const by = sy - alt * escala - bh + bob, esc = lerp(0.6, 1, Math.sqrt(clamp(k))) * (1 + sai * 0.1);
  c.translate(bx + bw / 2, by + bh); c.scale(esc, esc); c.translate(-(bx + bw / 2), -(by + bh));
  if (desf > 0.01 || sai > 0.01) c.filter = `blur(${(desf * 10 + sai * 12).toFixed(1)}px)`;
  c.globalAlpha = a;
  const fundo = tema === 'escuro' ? 'rgba(24,22,34,0.88)' : tema === 'dourado' ? 'rgba(255,246,222,0.95)' : 'rgba(252,250,246,0.94)';
  const borda = tema === 'escuro' ? 'rgba(200,190,255,0.55)' : 'rgba(43,31,42,0.85)';
  const corTx = tema === 'escuro' ? '#ece8ff' : '#2b1f2a';
  // bolinhas até a cabeça
  for (let i = 0; i < 3; i++) { const u = (i + 1) / 4; circle(c, lerp(bx + bw / 2, sx, u * 0.9), lerp(by + bh + 6, sy - 6, u), (9 - i * 2.5) * escala, fundo, { stroke: borda, lw: 3 }); }
  c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  rrect(c, bx, by, bw, bh, Math.min(38, bh / 2) * escala, fundo, { stroke: borda, lw: 4 });
  c.shadowColor = 'transparent';
  c.fillStyle = corTx; c.textAlign = 'center'; c.textBaseline = 'middle';
  ls.forEach((l, i) => c.fillText(l, bx + bw / 2, by + 17 * escala + lh * (i + 0.5)));
  c.restore();
}

// ================= cidade: avenida com prédios, lojas, rua e calçada =================
export const CI = { predio: 1380, rua0: 1380, rua1: 1560, calcada: 1560, ponto: 760 };
function predio(c, x, w, h, cor, r, acesas) { const y0 = CI.predio - h; rrect(c, x, y0, w, h + 10, 4, cor, { lw: 4 }); const jw = 46, jh = 58, nx = Math.floor((w - 30) / 74), ny = Math.floor((h - 260) / 96);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const lit = r() < acesas; rrect(c, x + 22 + i * 74, y0 + 30 + j * 96, jw, jh, 3, lit ? '#ffe0a0' : mix(cor, '#1a2030', 0.45), { stroke: 'rgba(0,0,0,0.25)', lw: 2 }); } }
function loja(c, x, w, tipo, t) {
  const y = CI.predio - 230; rrect(c, x, y, w, 230, 2, '#e8e0d4', { lw: 4 });
  // toldo listrado
  const cor = { padaria: '#d8604a', banca: '#3a7ab0', cafe: '#3a7a5a', farmacia: '#2fa58a' }[tipo] || '#a86a9a';
  shape(c, cc => { cc.moveTo(x - 10, y + 10); cc.lineTo(x + w + 10, y + 10); cc.lineTo(x + w + 30, y + 80); cc.lineTo(x - 30, y + 80); cc.closePath(); }, '#f6f2ea', { lw: 4 });
  c.save(); c.beginPath(); c.moveTo(x - 10, y + 10); c.lineTo(x + w + 10, y + 10); c.lineTo(x + w + 30, y + 80); c.lineTo(x - 30, y + 80); c.closePath(); c.clip(); for (let k = 0; k < w / 40 + 2; k += 2) poly(c, [[x - 30 + k * 40, y], [x + 10 + k * 40, y], [x + 10 + k * 40, y + 90], [x - 30 + k * 40, y + 90]], cor, { stroke: null }); c.restore();
  for (let k = 0; k <= w / 60; k++) { const xx = x - 30 + k * 60 + 30; shape(c, cc => cc.arc(xx, y + 80, 30, 0, Math.PI), cor, { lw: 3 }); }
  // vitrine
  rrect(c, x + 20, y + 110, w - 140, 110, 4, '#a8c8d8', { lw: 4 }); rrect(c, x + w - 100, y + 100, 80, 130, 4, '#6a4a3a', { lw: 4 });
  if (tipo === 'padaria') for (let k = 0; k < 5; k++) { ellipse(c, x + 60 + k * ((w - 180) / 5), y + 190, 26, 14, '#d89a4a', { lw: 3 }); line(c, [[x + 50 + k * ((w - 180) / 5), y + 186], [x + 66 + k * ((w - 180) / 5), y + 192]], '#a86a2a', 3); }
  if (tipo === 'cafe') for (let k = 0; k < 4; k++) { rrect(c, x + 50 + k * 70, y + 170, 36, 40, 6, '#f6f2ea', { lw: 3 }); }
  if (tipo === 'banca') for (let k = 0; k < 6; k++) rrect(c, x + 34 + k * ((w - 180) / 6), y + 124, 40, 56, 2, ['#e2473a', '#f4c430', '#3a8ad8', '#8a5cc7', '#35a868', '#f07a34'][k], { lw: 2 });
  if (tipo === 'farmacia') { rrect(c, x + w / 2 - 50, y + 140, 100, 30, 4, '#2fa58a', { stroke: null }); rrect(c, x + w / 2 - 15, y + 105, 30, 100, 4, '#2fa58a', { stroke: null }); }
}
export function onibusLado(c, x, yb, t, { s = 1, cor = '#e2a030', dentro = null, dir = 1 } = {}) {
  c.save(); c.translate(x, yb); c.scale(s * dir, s);
  rrect(c, -560, -400, 1120, 360, 34, cor, { lw: 6 }); rrect(c, -560, -120, 1120, 50, 0, mix(cor, '#000', 0.2), { stroke: null });
  for (let k = 0; k < 6; k++) rrect(c, -420 + k * 150, -350, 128, 140, 10, '#3a4a6a', { lw: 4 });
  rrect(c, 430, -360, 110, 200, 14, '#4a6a8a', { lw: 4 });   // para-brisa do motorista
  c.save(); c.beginPath(); for (let k = 0; k < 6; k++) c.rect(-420 + k * 150, -350, 128, 140); c.clip(); for (let k = 0; k < 6; k++) if (k % 2 === 0 || k === 5) { circle(c, -356 + k * 150, -260, 34, 'rgba(240,236,228,0.7)', { stroke: null }); ellipse(c, -356 + k * 150, -190, 50, 40, 'rgba(60,70,100,0.7)', { stroke: null }); } c.restore();
  dentro?.(c);
  rrect(c, -500, -330, 60, 250, 6, '#3a4a6a', { lw: 4 }); // porta
  for (const wx of [-360, 330]) { circle(c, wx, -40, 62, '#22222a', { lw: 5 }); circle(c, wx, -40, 26, '#8a8a94', { lw: 3 }); line(c, [[wx, -40], [wx + Math.cos(t * 8) * 22, -40 + Math.sin(t * 8) * 22]], '#5a5a64', 4); }
  glow(c, 560, -90, 60, '#fff0b0', 0.6); c.restore();
}
export function centro(st, t, { k = 0, desf = 1, ponto = false, onibus = null, extra = null, atras = null, frente = null, seed = 3 } = {}) {
  const r = rng(seed);
  st.camada(0.08, c => { vgrad(c, -2600, -1600, 6500, 3600, [[0, mix('#8ab4e0', '#1a1a44', k)], [0.6, mix('#cfe2f0', '#4a3a6a', k)], [1, mix('#f8e0c0', '#c06a5a', k)]]); for (let i = 0; i < 5; i++) { const x = -1500 + ((i * 900 + t * 12) % 4500); for (const [dx, dy, rr] of [[0, 0, 70], [80, -30, 90], [170, 0, 70]]) circle(c, x + dx, 300 + (i % 3) * 120 + dy, rr, `rgba(255,255,255,${0.75 * (1 - k)})`, { stroke: null }); } });
  camadaDesf(st, 0.3, 5 * desf, c => skyline(c, -2600, 1250, 6800, t, { noite: 0.15 + 0.7 * k, cor: mix('#7a8aa8', '#1a1a34', k), seed: 11, escala: 1.25 }));
  camadaDesf(st, 0.7, 1.8 * desf, c => {
    const rr = rng(seed + 4); const cores = ['#c8a890', '#a8b8c8', '#d8c8a8', '#b89a8a', '#9aa8b0', '#e0c8b0'];
    for (let i = 0; i < 12; i++) { const x = -1600 + i * 420; predio(c, x, 400, 700 + (i * 137 % 5) * 140, cores[i % cores.length], rr, 0.08 + 0.6 * k); }
    const tipos = ['padaria', 'banca', 'cafe', 'farmacia', 'loja'];
    for (let i = 0; i < 12; i++) loja(c, -1600 + i * 420 + 10, 380, tipos[i % 5], t);
  });
  st.mundo(c => {
    // rua (atrás da calçada) e meio-fio
    vgrad(c, -3000, CI.rua0, 8000, CI.rua1 - CI.rua0, [[0, '#4a4c58'], [1, '#3a3c48']]);
    for (let x = -3000; x < 5000; x += 220) rrect(c, x - ((t * 0) % 220), (CI.rua0 + CI.rua1) / 2 - 6, 110, 12, 4, '#e8e0c8', { stroke: null });
    atras?.(c);
    if (onibus) onibusLado(c, onibus.x, CI.rua1 - 10, t, onibus);
    rrect(c, -3000, CI.calcada - 14, 8000, 26, 0, '#b8b4ac', { lw: 4 });
    vgrad(c, -3000, CI.calcada + 12, 8000, 600, [[0, '#d8d0c4'], [1, '#c4bcb0']]);
    for (let x = -3000; x < 5000; x += 160) line(c, [[x, CI.calcada + 12], [x - 60, CI.calcada + 600]], 'rgba(120,100,80,0.15)', 3);
    for (const x of [-900, 300, 1500, 2700]) { line(c, [[x, CI.calcada], [x, 700]], '#3a3a44', 14); shape(c, cc => { cc.moveTo(x, 700); cc.quadraticCurveTo(x + 60, 660, x + 140, 690); }, null, { stroke: '#3a3a44', lw: 10 }); ellipse(c, x + 140, 698, 40, 14, '#e8e4d8', { lw: 3 }); }
    if (ponto) { const x = CI.ponto; line(c, [[x - 220, CI.calcada + 40], [x - 220, 1090]], '#5a6070', 12); line(c, [[x + 220, CI.calcada + 40], [x + 220, 1090]], '#5a6070', 12); rrect(c, x - 260, 1060, 520, 40, 10, '#3a7ab0', { lw: 5 }); rrect(c, x - 200, 1110, 400, 360, 6, 'rgba(200,225,240,0.35)', { stroke: '#5a6070', lw: 4 }); rrect(c, x - 180, CI.calcada - 110, 360, 30, 8, '#8a6a4a', { lw: 4 }); for (const s of [-1, 1]) line(c, [[x + s * 160, CI.calcada - 80], [x + s * 160, CI.calcada + 30]], '#5a6070', 8); rrect(c, x + 230, 900, 70, 70, 35, '#3a7ab0', { lw: 4 }); ellipse(c, x + 265, 935, 22, 14, '#f6f2ea', { stroke: null }); }
    extra?.(c);
  });
  tinta(st, mix('#fff0d8', '#5a5aa0', k), 0.12 + 0.3 * k);
  scr(st, c => { glow(c, 1400, 500, 1400, '#ffe0b0', 0.25 * (1 - k)); });
  if (frente) camadaDesf(st, 1.35, 9 * desf, frente);
}

// ================= elevador =================
export function elevador(st, t, { extra = null, frente = null, sobe = 1 } = {}) {
  camadaDesf(st, 0.95, 1.2, c => {
    vgrad(c, 0, 0, 1080, CHAO, [[0, '#b8bcc4'], [1, '#9a9ea8']]);
    for (let x = 60; x < 1080; x += 240) rrect(c, x, 220, 200, CHAO - 260, 6, '#c8ccd4', { stroke: 'rgba(0,0,0,0.18)', lw: 3 });
    rrect(c, 40, 140, 1000, 40, 4, '#8a8e98', { lw: 3 });
    rrect(c, 900, 700, 100, 300, 12, '#7a7e88', { lw: 4 }); for (let j = 0; j < 5; j++) circle(c, 950, 740 + j * 52, 16, j === 2 ? '#ffd870' : '#d8dce4', { lw: 3 });
    // indicador: setinha subindo
    rrect(c, 440, 40, 200, 80, 10, '#1a1a22', { lw: 4 }); const y = 80 - ((t * sobe * 1.5) % 1) * 30 + 15; poly(c, [[540, y - 20], [520, y], [560, y]], '#ff7a50', { stroke: null });
    rrect(c, 40, 1200, 1000, 14, 7, '#d8dce4', { lw: 3 });
  });
  st.mundo(c => { vgrad(c, -200, CHAO, 1500, 400, [[0, '#6a6e78'], [1, '#5a5e68']]); extra?.(c); });
  scr(st, c => glow(c, 540, 160, 700, '#fff8e0', 0.4));
  tinta(st, '#c8d0e0', 0.15);
  if (frente) camadaDesf(st, 1.3, 8, frente);
}

// ================= sala de reunião =================
export const RE = { mesa: CHAO - 140 };
export function reuniao(st, t, { extra = null, mesa = null, pessoas = null, frente = null, barras = 1 } = {}) {
  camadaDesf(st, 0.9, 1.8, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#e8ecf0'], [1, '#d8dce4']]);
    // parede de vidro com a cidade
    rrect(c, -1400, 260, 1500, 1000, 0, '#a8c8e8', { lw: 4 }); skyline(c, -1400, 1180, 1500, t, { noite: 0.05, cor: '#7a90b0', seed: 21, escala: 0.9 }); for (let x = -1400; x < 100; x += 250) line(c, [[x, 260], [x, 1260]], '#d8dce4', 10);
    // tela com gráfico de barras (sem números)
    rrect(c, 300, 360, 680, 420, 10, '#20242e', { lw: 5 }); rrect(c, 320, 380, 640, 380, 4, '#f6f8fc', { stroke: null });
    for (let i = 0; i < 6; i++) { const h = (80 + ((i * 53) % 5) * 50 + i * 20) * clamp(barras); rrect(c, 360 + i * 98, 730 - h, 60, h, 4, ['#3a7ab0', '#2fa58a', '#f4c430', '#e2775c', '#8a5cc7', '#3a7ab0'][i], { stroke: null }); }
    line(c, [[350, 732], [940, 732]], '#2a2a30', 4); shape(c, cc => { cc.moveTo(380, 680); cc.lineTo(520, 600); cc.lineTo(660, 640); cc.lineTo(900, 450); }, null, { stroke: '#e2473a', lw: 6 });
    rrect(c, 1100, 400, 300, 400, 8, '#e8d8b8', { lw: 4 }); for (let i = 0; i < 4; i++) rrect(c, 1130 + (i % 2) * 130, 440 + Math.floor(i / 2) * 170, 110, 130, 4, ['#f4c430', '#e8a0b0', '#a8d8a0', '#8ab0e8'][i], { lw: 2 });
    for (const x of [1550, 1800]) { rrect(c, x - 60, CHAO - 170, 120, 170, 12, '#e8e0d0', { lw: 4 }); for (let i = 0; i < 5; i++) ellipse(c, x + (i - 2) * 26, CHAO - 260 - (i % 2) * 40, 26, 70, '#4a8a52', { lw: 3 }); }
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#8a8e98'], [1, '#6a6e78']]); extra?.(c); pessoas?.(c);
    const y = RE.mesa; rrect(c, -600, y, 2400, 40, 12, '#e8e4dc', { lw: 5 }); rrect(c, -560, y + 40, 2320, 200, 0, '#c8c4bc', { lw: 4 }); mesa?.(c); });
  scr(st, c => { glow(c, -600, 700, 1300, '#fff4e0', 0.35); glow(c, 640, 570, 500, '#e8f0ff', 0.3); });
  if (frente) camadaDesf(st, 1.3, 8, frente);
}

// ================= restaurante à noite =================
export const RS = { mesa: CHAO - 150 };
export function restaurante(st, t, { extra = null, mesa = null, frente = null, frio = 0 } = {}) {
  camadaDesf(st, 0.9, 2.6, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#5a3a3a'], [1, '#6a4436']]);
    for (let x = -1400; x < 2600; x += 120) rrect(c, x, 1150, 110, CHAO - 1150, 3, '#4a2e28', { stroke: 'rgba(0,0,0,0.2)', lw: 2 });
    for (const jx of [-700, 160, 1020]) { rrect(c, jx, 280, 680, 760, 6, '#2a1a18', { lw: 5 }); vgrad(c, jx + 14, 294, 652, 732, [[0, '#141a34'], [1, '#2a2a4a']]); c.save(); c.beginPath(); c.rect(jx + 14, 294, 652, 732); c.clip(); skyline(c, jx - 200, 1026, 1100, t + jx, { noite: 1, cor: '#0e1228', seed: 7 + jx, escala: 0.8 }); for (let i = 0; i < 6; i++) glow(c, jx + 60 + i * 110, 980, 40, '#ffd080', 0.5); c.restore(); line(c, [[jx + 340, 294], [jx + 340, 1026]], '#2a1a18', 12); }
    for (const x of [-260, 600, 1460]) { line(c, [[x, -400], [x, 200]], '#1a1010', 4); shape(c, cc => { cc.moveTo(x - 70, 270); cc.quadraticCurveTo(x, 160, x + 70, 270); cc.closePath(); }, '#c8903a', { lw: 4 }); ellipse(c, x, 272, 26, 9, '#fff0c0', { stroke: null }); }
    // outras mesas ao fundo
    for (const x of [-500, 1650]) { rrect(c, x - 150, CHAO - 170, 300, 26, 8, '#6a3a2a', { lw: 4 }); line(c, [[x, CHAO - 144], [x, CHAO]], '#3a2018', 10); vela(c, x, CHAO - 170, t, 0.6); }
  });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#3a2420'], [1, '#2a1a18']]); extra?.(c);
    const y = RS.mesa; rrect(c, -60, y, 1200, 36, 14, '#f4ece0', { lw: 5 }); shape(c, cc => { cc.moveTo(-40, y + 30); cc.lineTo(1120, y + 30); cc.lineTo(1100, y + 200); cc.quadraticCurveTo(540, y + 230, -20, y + 200); cc.closePath(); }, '#efe6d8', { lw: 4 });
    mesa?.(c); });
  tinta(st, mix('#ffc890', '#7a8ac8', frio), 0.22 + 0.12 * frio);
  scr(st, c => { for (const x of [-260, 600, 1460]) glow(c, x, 300, 360, '#ffc070', 0.5 * (1 - 0.5 * frio)); glow(c, 540, RS.mesa - 120, 380, '#ffb050', 0.45 * (1 - 0.4 * frio)); });
  if (frente) camadaDesf(st, 1.3, 8, frente);
}
export function vela(c, x, y, t, s = 1) { rrect(c, x - 10 * s, y - 70 * s, 20 * s, 70 * s, 4, '#f4ecd8', { lw: 3 }); const f = 1 + 0.15 * Math.sin(t * 17 + x); shape(c, cc => { cc.moveTo(x, y - 70 * s - 34 * s * f); cc.quadraticCurveTo(x + 12 * s, y - 76 * s, x, y - 70 * s); cc.quadraticCurveTo(x - 12 * s, y - 76 * s, x, y - 70 * s - 34 * s * f); }, '#ffc850', { stroke: null }); glow(c, x, y - 86 * s, 80 * s, '#ffb040', 0.5); }
export function prato(c, x, y, comida = 1) { ellipse(c, x, y, 120, 30, '#fbfaf6', { lw: 4 }); ellipse(c, x, y - 2, 80, 18, '#efe8dc', { stroke: null }); if (comida > 0) { c.save(); c.globalAlpha = comida; ellipse(c, x - 20, y - 8, 40, 14, '#e8d8a0', { stroke: null }); ellipse(c, x + 26, y - 8, 34, 12, '#7a3a20', { stroke: null }); circle(c, x + 6, y - 16, 10, '#5a9a4a', { stroke: null }); c.restore(); } }
export function taca(c, x, y, cor = '#a8203a') { poly(c, [[x - 24, y - 120], [x + 24, y - 120], [x + 14, y - 70], [x - 14, y - 70]], 'rgba(230,240,255,0.5)', { lw: 3 }); poly(c, [[x - 20, y - 100], [x + 20, y - 100], [x + 13, y - 72], [x - 13, y - 72]], cor, { stroke: null }); line(c, [[x, y - 70], [x, y - 10]], 'rgba(230,240,255,0.8)', 4); ellipse(c, x, y - 8, 22, 6, 'rgba(230,240,255,0.7)', { lw: 2 }); }

// ================= casa da mãe =================
// fachada com portão (rangendo) e a porta abrindo
export function frenteCasa(st, t, { portao = 0, porta = 0, extra = null, frente = null } = {}) {
  st.camada(0.08, c => { vgrad(c, -2600, -1600, 6500, 3600, [[0, '#9ac0e8'], [0.7, '#f0e0c0'], [1, '#f8c890']]); glow(c, 1500, 700, 600, '#fff0c0', 0.6); });
  camadaDesf(st, 0.5, 3, c => { for (let i = 0; i < 6; i++) { const x = -1600 + i * 700; rrect(c, x, 900, 600, 500, 6, ['#e8c8a0', '#c8d8b0', '#e0b8a8'][i % 3], { lw: 4 }); poly(c, [[x - 40, 900], [x + 300, 720], [x + 640, 900]], '#b85a3a', { lw: 4 }); } });
  camadaDesf(st, 0.92, 1.2, c => {
    // a casa: muro baixo, portão, porta, janela com cortina, vaso de planta
    rrect(c, -500, 640, 2100, CHAO - 640, 8, '#f0d8b0', { lw: 5 }); poly(c, [[-560, 660], [540, 380], [1660, 660]], '#c0603e', { lw: 5 });
    rrect(c, 420, 880, 260, CHAO - 880, 10, '#8a5a3a', { lw: 5 });
    c.save(); c.translate(420, 880); c.scale(1 - 0.8 * porta, 1); rrect(c, 0, 0, 260, CHAO - 880, 10, '#a86a44', { lw: 5 }); circle(c, 220, 420, 12, '#e8c060', { lw: 3 }); c.restore();
    if (porta > 0) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 550, 1300, 380, '#ffc070', 0.7 * porta); c.restore(); }
    rrect(c, 840, 900, 360, 300, 6, '#f6f2ea', { lw: 5 }); rrect(c, 860, 920, 320, 260, 2, '#ffe0a8', { stroke: null }); shape(c, cc => { cc.moveTo(860, 920); cc.quadraticCurveTo(940, 1050, 880, 1180); cc.lineTo(860, 1180); cc.closePath(); }, '#e8a0a0', { lw: 3 }); shape(c, cc => { cc.moveTo(1180, 920); cc.quadraticCurveTo(1100, 1050, 1160, 1180); cc.lineTo(1180, 1180); cc.closePath(); }, '#e8a0a0', { lw: 3 });
    rrect(c, 830, 1200, 380, 24, 4, '#c8a888', { lw: 3 }); for (let i = 0; i < 5; i++) circle(c, 870 + i * 70, 1180, 26, ['#e2475a', '#f4c430', '#e2475a', '#f6f2ea', '#e2475a'][i], { lw: 3 });
  });
  st.mundo(c => {
    vgrad(c, -2000, CHAO, 5000, 600, [[0, '#c8b8a0'], [1, '#a89880']]);
    rrect(c, -1400, CHAO - 260, 1650, 260, 4, '#e8d0a8', { lw: 5 }); rrect(c, 850, CHAO - 260, 1600, 260, 4, '#e8d0a8', { lw: 5 });
    // portão de grade que abre (gira na dobradiça da esquerda)
    c.save(); c.translate(250, CHAO); c.scale(1 - 0.85 * portao, 1); rrect(c, 0, -330, 600, 330, 4, null, { stroke: '#3a3a44', lw: 8 }); for (let x = 40; x < 600; x += 56) line(c, [[x, -330], [x, 0]], '#3a3a44', 6); line(c, [[0, -170], [600, -170]], '#3a3a44', 6); c.restore();
    extra?.(c);
  });
  tinta(st, '#ffd8a8', 0.12);
  if (frente) camadaDesf(st, 1.3, 9, frente);
}
// sala da mãe: papel de parede, fotos antigas, sofá com capa de crochê, relógio, TV pequena, cortina, luz quente da tarde
export const SM = { sofa0: 700, sofa1: 1500, assento: CHAO - 120, mesa: CHAO - 150, seat: CHAO - 128 };
export function fotoAntiga(c, x, y, w, h, desenha, ang = 0) { c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(ang); c.translate(-w / 2, -h / 2); rrect(c, -14, -14, w + 28, h + 28, 4, '#6a4a32', { lw: 4 }); rrect(c, 0, 0, w, h, 2, '#e8d4a8', { stroke: null }); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); desenha?.(c, w, h); c.fillStyle = 'rgba(200,150,80,0.25)'; c.fillRect(0, 0, w, h); c.restore(); c.restore(); }
export function salaMae(st, t, { extra = null, frente = null, fotos = null, sol = 1, desf = 1 } = {}) {
  camadaDesf(st, 0.93, 1.6 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#f0dcb8'], [1, '#e8cca0']]);
    for (let x = -1400; x < 2600; x += 90) for (let y = 60; y < CHAO - 300; y += 120) { circle(c, x + ((y / 120) % 2) * 45, y, 10, 'rgba(200,140,90,0.25)', { stroke: null }); }
    rrect(c, -1400, CHAO - 300, 4000, 300, 0, '#c8a070', { lw: 4 }); line(c, [[-1400, CHAO - 300], [2600, CHAO - 300]], '#9a7048', 8);
    // janela com cortina de renda e a tarde lá fora
    rrect(c, -500, 420, 520, 640, 6, '#f6f2ea', { lw: 5 }); vgrad(c, -484, 436, 488, 608, [[0, '#9ac8e8'], [1, '#f8e0b0']]); line(c, [[-240, 436], [-240, 1044]], '#f6f2ea', 12);
    for (const s of [-1, 1]) { const cx = s < 0 ? -560 : -30, sw = Math.sin(t * 0.8 + s) * 10; shape(c, cc => { cc.moveTo(cx, 380); cc.lineTo(cx + 110, 380); cc.quadraticCurveTo(cx + 110 + sw, 760, cx + 100 + sw * 1.5, 1100); cc.lineTo(cx + sw, 1100); cc.quadraticCurveTo(cx + sw * 0.5, 760, cx, 380); cc.closePath(); }, 'rgba(255,250,240,0.85)', { lw: 3 }); }
    // fotos antigas na parede
    fotos?.(c);
    // relógio de parede (ponteiros) e prateleira com santinho e vasinho
    circle(c, 1650, 520, 70, '#8a5a3a', { lw: 5 }); circle(c, 1650, 520, 58, '#fbf6ea', { lw: 3 }); line(c, [[1650, 520], [1650 + Math.cos(t * 0.05) * 40, 520 + Math.sin(t * 0.05) * 40]], '#2b1f2a', 6); line(c, [[1650, 520], [1650 + Math.cos(t * 0.6) * 50, 520 + Math.sin(t * 0.6) * 50]], '#2b1f2a', 4);
    rrect(c, 1500, 820, 360, 20, 4, '#8a5a3a', { lw: 4 }); rrect(c, 1540, 740, 60, 80, 20, '#e8e0f0', { lw: 3 }); rrect(c, 1700, 760, 70, 60, 10, '#c87a5a', { lw: 3 }); for (let i = 0; i < 4; i++) ellipse(c, 1735 + (i - 1.5) * 16, 730, 10, 26, '#5a9a5a', { lw: 2 });
    // TV pequena na estante
    rrect(c, 1900, CHAO - 420, 420, 420, 6, '#8a5a3a', { lw: 5 }); rrect(c, 1960, CHAO - 640, 300, 210, 14, '#3a3a44', { lw: 5 }); rrect(c, 1980, CHAO - 620, 260, 170, 8, '#5a6a8a', { stroke: null });
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4000, 600, [[0, '#a87850'], [1, '#8a5a38']]); for (let x = -1400; x < 3000; x += 130) line(c, [[x, CHAO], [x + (x - 540) * 0.4, CHAO + 600]], 'rgba(60,30,10,0.15)', 3);
    ellipse(c, 1100, CHAO + 110, 560, 64, '#c8604a', { lw: 4 }); ellipse(c, 1100, CHAO + 110, 470, 48, null, { stroke: '#f4c430', lw: 5 });
    // sofá com a capa de crochê
    const { sofa0: a, sofa1: b, assento: y } = SM, e = y - 230;
    rrect(c, a, e, b - a, y - e + 30, 30, '#8a6a9a', { lw: 5 }); rrect(c, a + 20, y - 20, b - a - 40, 60, 20, '#9a7aaa', { lw: 5 }); for (const s of [a - 50, b - 70]) rrect(c, s, y - 110, 120, 200, 34, '#7a5a8a', { lw: 5 }); rrect(c, a, y + 40, b - a, 52, 10, '#6a4a7a', { lw: 5 }); for (const s of [a + 30, b - 50]) rrect(c, s, y + 92, 20, CHAO - y - 88, 4, '#4a3020', { lw: 3 });
    // capas de crochê (encosto) com furinhos
    for (const cx of [a + 200, (a + b) / 2, b - 200]) { shape(c, cc => { for (let i = 0; i <= 12; i++) { const ang = Math.PI + i / 12 * Math.PI, rr = 110 + (i % 2) * 14; i ? cc.lineTo(cx + Math.cos(ang) * rr, e + 40 - Math.sin(ang) * rr * 0.5) : cc.moveTo(cx + Math.cos(ang) * rr, e + 40 - Math.sin(ang) * rr * 0.5); } cc.closePath(); }, '#fbf6ea', { lw: 3 }); for (let i = 0; i < 7; i++) circle(c, cx - 75 + i * 25, e + 52 + (i % 2) * 14, 5, '#d8ccb8', { stroke: null }); }
    extra?.(c);
  });
  tinta(st, '#ffd0a0', 0.2);
  scr(st, c => { glow(c, -240, 740, 800, '#ffe0a0', 0.5 * sol); for (let i = 0; i < 4; i++) { const x0 = -460 + i * 110; shape(c, cc => { cc.moveTo(x0, 460); cc.lineTo(x0 + 70, 460); cc.lineTo(x0 + 900, CHAO + 300); cc.lineTo(x0 + 640, CHAO + 300); cc.closePath(); }, `rgba(255,214,150,${0.09 * sol})`, { stroke: null }); } });
  if (frente) camadaDesf(st, 1.3, 9, frente);
}

// ================= quarto do Lucas: cortinas fechadas, cama, escrivaninha =================
export const QL = { cama0: 80, cama1: 900, colchao: 1490, mesa: CHAO - 150, cadeira: 1500, jan: 1500 };
export function quartoLucas(st, t, { dia = 0.5, cortina = 1, extra = null, frente = null, tela = 0, desf = 1, bagunca = 0 } = {}) {
  camadaDesf(st, 0.93, 1.6 * desf, c => {
    vgrad(c, -1400, 0, 4000, CHAO, [[0, '#4a5068'], [1, '#3a4058']]);
    // janela com cortina fechada (uma fresta de luz do dia ou da rua)
    const jx = QL.jan - 100, jy = 380, jw = 640, jh = 700, abre = 1 - cortina;
    rrect(c, jx, jy, jw, jh, 6, '#e8e4dc', { lw: 5 }); vgrad(c, jx + 14, jy + 14, jw - 28, jh - 28, [[0, mix('#1a1e3a', '#9ac8f0', dia)], [1, mix('#3a3050', '#f8e0b0', dia)]]);
    for (const s of [-1, 1]) { const w = jw / 2 + 60 - abre * 220, x0 = s < 0 ? jx - 60 : jx + jw + 60 - w; rrect(c, x0, jy - 60, w, jh + 140, 10, '#3a4a7a', { lw: 4 }); for (let k = 1; k < 5; k++) line(c, [[x0 + k * w / 5, jy - 50], [x0 + k * w / 5, jy + jh + 70]], 'rgba(0,0,0,0.2)', 4); }
    line(c, [[jx - 120, jy - 70], [jx + jw + 120, jy - 70]], '#2a2a34', 8);
    // pôsteres sem texto, prateleira com livros e um violão
    rrect(c, 120, 420, 260, 340, 4, '#e2775c', { lw: 4 }); circle(c, 250, 560, 80, '#f4c430', { stroke: null }); poly(c, [[140, 740], [250, 620], [360, 740]], '#3a3a5a', { stroke: null });
    rrect(c, 440, 520, 200, 260, 4, '#3a7ab0', { lw: 4 }); for (let i = 0; i < 5; i++) circle(c, 480 + i * 30, 600 + (i % 2) * 40, 12, '#f6f2ea', { stroke: null });
    rrect(c, 2050, 700, 400, 20, 4, '#6a4a3a', { lw: 4 }); for (let i = 0; i < 8; i++) rrect(c, 2070 + i * 40, 590, 32, 110, 3, ['#c86a5a', '#6a8aa8', '#d8b060', '#8a6aa8', '#6aa88a'][i % 5], { lw: 3 });
  });
  st.mundo(c => {
    vgrad(c, -1400, CHAO, 4000, 600, [[0, '#5a4a48'], [1, '#4a3a3a']]); ellipse(c, 700, CHAO + 120, 600, 60, '#6a5a7a', { lw: 4 });
    // escrivaninha com notebook e a luz da tela
    rrect(c, 1250, QL.mesa, 600, 30, 6, '#8a6a4a', { lw: 4 }); for (const x of [1270, 1810]) rrect(c, x, QL.mesa + 30, 20, CHAO - QL.mesa - 26, 3, '#6a4a3a', { lw: 3 }); poly(c, [[1460, QL.mesa], [1700, QL.mesa], [1720, QL.mesa - 190], [1480, QL.mesa - 190]], '#2a2a34', { lw: 4 }); if (tela > 0) poly(c, [[1475, QL.mesa - 14], [1690, QL.mesa - 14], [1706, QL.mesa - 176], [1490, QL.mesa - 176]], mix('#2a2e44', '#a8c0f0', tela), { stroke: null });
    // bagunça: pratos, roupas, latas
    if (bagunca > 0) { c.save(); c.globalAlpha = clamp(bagunca); ellipse(c, 1100, CHAO + 60, 90, 22, '#6a8ab0', { lw: 3 }); ellipse(c, 1180, CHAO + 40, 70, 18, '#c86a5a', { lw: 3 }); prato(c, 1560, QL.mesa - 4, 0.4); rrect(c, 1360, QL.mesa - 60, 30, 56, 6, '#e2473a', { lw: 3 }); rrect(c, 1400, QL.mesa - 60, 30, 56, 6, '#3a8ad8', { lw: 3 }); c.restore(); }
    // a cama
    const { cama0: a, cama1: b, colchao: y } = QL; rrect(c, a - 40, y - 260, 60, 300 + (CHAO - y), 8, '#6a4a3a', { lw: 5 }); rrect(c, a, y, b - a, 60, 10, '#e8e4dc', { lw: 5 }); rrect(c, a, y + 60, b - a, CHAO - y - 50, 6, '#6a4a3a', { lw: 5 });
    rrect(c, a + 20, y - 46, 200, 60, 26, '#f4f2ec', { lw: 4 });
    extra?.(c);
  });
  tinta(st, mix('#6a6aa8', '#e8d8c0', dia * (1 - cortina * 0.6)), 0.3);
  scr(st, c => { const jx = QL.jan - 100; glow(c, jx + 320, 730, 260, mix('#8aa0ff', '#fff0c0', dia), 0.5 * (0.3 + 0.7 * (1 - cortina)) ); if (cortina > 0.5) shape(c, cc => { cc.moveTo(jx + 310, 380); cc.lineTo(jx + 330, 380); cc.lineTo(jx + 700, CHAO + 300); cc.lineTo(jx + 600, CHAO + 300); cc.closePath(); }, `rgba(255,240,200,${0.12 * dia})`, { stroke: null }); if (tela > 0) glow(c, 1590, QL.mesa - 100, 500, '#a8c0ff', 0.45 * tela); });
  if (frente) camadaDesf(st, 1.3, 9, frente);
}

// ================= janela grande sobre a cidade à noite (Lucas de costas) =================
export function janelaCidade(st, t, { k = 1, extra = null } = {}) {
  st.camada(0.15, c => { vgrad(c, -2000, -1000, 5000, 3000, [[0, mix('#f0a070', '#0e1230', k)], [0.6, mix('#f8c890', '#2a2a5a', k)], [1, mix('#ffe0b0', '#5a3a6a', k)]]); for (let i = 0; i < 60; i++) { const r = rng(i); circle(c, r() * 3000 - 1000, r() * 900 - 300, 2 + r() * 2, `rgba(255,255,255,${0.6 * k})`, { stroke: null }); } });
  camadaDesf(st, 0.35, 2.4, c => { skyline(c, -2000, 1500, 5000, t, { noite: 0.4 + 0.6 * k, cor: mix('#5a5a7a', '#141a34', k), seed: 31, escala: 1.4 }); });
  camadaDesf(st, 0.6, 1.2, c => { skyline(c, -2000, 1650, 5000, t, { noite: 0.5 + 0.5 * k, cor: mix('#4a4a6a', '#0e1228', k), seed: 33, escala: 1.0 }); for (let i = 0; i < 40; i++) { const r = rng(i + 90); const x = r() * 4000 - 1500, y = 1580 + r() * 60; glow(c, x, y, 30, ['#ffd080', '#ff8a6a', '#f0f0ff'][i % 3], 0.6); } });
  st.mundo(c => {
    // moldura da janela (por dentro), parapeito e cortinas abertas
    const x0 = -200, x1 = 1280, y0 = 260, y1 = 1500;
    c.save(); c.fillStyle = '#1a1a26'; c.beginPath(); c.rect(-3000, -3000, 7000, 7000); c.rect(x1, y0, x0 - x1, y1 - y0); c.fill('evenodd'); c.restore();
    rrect(c, x0, y0, x1 - x0, y1 - y0, 4, null, { stroke: '#2e2e3e', lw: 30 }); line(c, [[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], '#2e2e3e', 22); line(c, [[x0, y0 + 500], [x1, y0 + 500]], '#2e2e3e', 18);
    rrect(c, x0 - 80, y1, x1 - x0 + 160, 50, 6, '#4a4458', { lw: 4 });
    for (const s of [-1, 1]) { const cx = s < 0 ? x0 - 260 : x1 + 60; shape(c, cc => { cc.moveTo(cx, y0 - 120); cc.lineTo(cx + 200, y0 - 120); cc.quadraticCurveTo(cx + 220 + Math.sin(t) * 10, 900, cx + 200, 1800); cc.lineTo(cx, 1800); cc.closePath(); }, '#3a3050', { lw: 4 }); }
    extra?.(c);
  });
  scr(st, c => glow(c, 540, 1200, 900, '#ffb070', 0.15 + 0.1 * (1 - k)));
}

// ================= objetos =================
export const cafeMao = (c, side) => { c.save(); c.translate(side * 4, -10); poly(c, [[-18, -50], [18, -50], [14, 10], [-14, 10]], '#f6f2ea', { lw: 4 }); rrect(c, -20, -56, 40, 10, 4, '#3a2a20', { lw: 3 }); rrect(c, -15, -30, 30, 20, 3, '#c87a4a', { stroke: null }); c.restore(); };
export const celularP = (luzk = 1) => (c, side) => { c.save(); c.translate(side * 6, -44); rrect(c, -30, -56, 60, 112, 10, '#16161c', { lw: 4 }); rrect(c, -24, -48, 48, 94, 4, mix('#2a2e44', '#a8c8f0', luzk), { stroke: null }); c.restore(); };
export const mochilaCostas = (c) => { rrect(c, -60, -250, 120, 140, 20, '#e2a030', { lw: 4 }); };
export const sacola = (c, side) => { c.save(); c.translate(0, 40); shape(c, cc => { cc.moveTo(-14, -40); cc.quadraticCurveTo(0, -70, 14, -40); }, null, { stroke: '#8a6a4a', lw: 5 }); rrect(c, -40, -40, 80, 90, 8, '#e8d8b8', { lw: 4 }); circle(c, -14, -40, 14, '#f07a34', { lw: 3 }); circle(c, 12, -44, 12, '#5a9a4a', { lw: 3 }); c.restore(); };
export const pastaMao = (c, side) => { rrect(c, -40, -10, 80, 60, 6, '#4a3a2a', { lw: 4 }); line(c, [[-12, -10], [-12, -24], [12, -24], [12, -10]], '#2a2020', 4); };
export const desenhoMao = (c, side) => { c.save(); c.translate(side * 10, -50); c.rotate(side * 0.1); rrect(c, -50, -40, 100, 80, 3, '#fbfaf4', { lw: 3 }); circle(c, -22, -10, 14, '#f4c430', { stroke: null }); poly(c, [[-40, 30], [-10, 0], [20, 30]], '#5a9a4a', { stroke: null }); line(c, [[10, 30], [10, -6]], '#c86a5a', 4); poly(c, [[0, -6], [20, -6], [10, -20]], '#e2473a', { stroke: null }); c.restore(); };
export const colherMao = (c, side) => { line(c, [[0, 0], [side * 30, -70]], '#a8a8b0', 6); ellipse(c, side * 34, -80, 12, 16, '#c8c8d0', { lw: 3 }); };
export function panela(c, x, y, t, vapor = 1) { rrect(c, x - 90, y - 70, 180, 70, 12, '#8a8e98', { lw: 4 }); line(c, [[x + 90, y - 50], [x + 170, y - 60]], '#3a3a44', 10); for (let i = 0; i < 3; i++) { const u = ((t * 0.5 + i / 3) % 1); c.save(); c.globalAlpha = vapor * (1 - u) * 0.6; shape(c, cc => { cc.moveTo(x - 40 + i * 40, y - 80 - u * 200); cc.quadraticCurveTo(x - 10 + i * 40 + Math.sin(t * 3 + i) * 20, y - 120 - u * 200, x - 40 + i * 40, y - 160 - u * 200); }, null, { stroke: '#ffffff', lw: 10 }); c.restore(); } }
export function carrinhoPipoca(c, x, y, t) { rrect(c, x - 120, y - 300, 240, 220, 10, '#e2473a', { lw: 5 }); rrect(c, x - 100, y - 290, 200, 130, 6, 'rgba(255,250,230,0.85)', { lw: 3 }); for (let i = 0; i < 26; i++) { const r = rng(i); circle(c, x - 85 + r() * 170, y - 180 - r() * 60 - Math.abs(Math.sin(t * 6 + i)) * 10, 9, '#fff8e0', { lw: 2 }); } rrect(c, x - 140, y - 340, 280, 40, 10, '#f4c430', { lw: 4 }); for (const s of [-1, 1]) { circle(c, x + s * 90, y - 40, 40, '#2a2a30', { lw: 4 }); } line(c, [[x + 120, y - 120], [x + 200, y - 200]], '#3a3a44', 8); }
export function balao(c, x, y, cor, t) { const by = y + Math.sin(t * 1.5 + x) * 10; line(c, [[x, by + 60], [x + Math.sin(t) * 10, by + 260]], 'rgba(255,255,255,0.8)', 2); ellipse(c, x, by, 46, 56, cor, { lw: 4 }); ellipse(c, x - 14, by - 18, 10, 16, 'rgba(255,255,255,0.4)', { stroke: null }); }
