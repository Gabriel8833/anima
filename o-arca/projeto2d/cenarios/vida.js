// "25 anos" — quarto do jovem (madrugada → nascer do sol), celular com o feed, mesa de estudos e efeitos de luz.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920;
export const QT = { chao: 1700, colchao: 1560, camaX0: 160, camaX1: 880, mesaY: 1530, mesaX0: -620, mesaX1: -120, janX: 1260, janY: 620, janW: 420, janH: 600, portaX: 1760 };

// céu visto pela janela: hora 0 = madrugada, 0.5 = aurora, 1 = manhã
function ceuJanela(c, x, y, w, h, hora, t) {
  const top = mix(mix('#0a1030', '#3a4a8a', clamp(hora * 2)), '#8ec4ec', clamp(hora * 2 - 1));
  const mid = mix(mix('#1a2450', '#e88a6a', clamp(hora * 2)), '#ffe2b0', clamp(hora * 2 - 1));
  vgrad(c, x - 400, y - 200, w + 800, h + 600, [[0, top], [0.7, mid], [1, mix('#2a2a50', '#ffd08a', clamp(hora * 1.5))]]);
  const sy = y + h + 80 - hora * (h * 0.9);   // sol subindo
  if (hora > 0.25) { glow(c, x + w * 0.55, sy, 420, '#ffc070', clamp((hora - 0.25) * 2)); circle(c, x + w * 0.55, sy, 70, '#fff0c8', { stroke: null, alpha: clamp((hora - 0.3) * 3) }); }
  const r = rng(9);
  if (hora < 0.5) for (let i = 0; i < 40; i++) circle(c, x - 300 + r() * (w + 600), y - 150 + r() * h * 0.6, 2 + r() * 2, '#ffffff', { stroke: null, alpha: (1 - hora * 2) * (0.5 + 0.5 * Math.sin(t * 2 + i)) });
  // prédios da cidade (silhuetas)
  for (let i = 0; i < 14; i++) { const bx = x - 380 + i * 90 + r() * 30, bh = 120 + r() * 260, by = y + h + 60 - bh;
    rrect(c, bx, by, 80 + r() * 30, bh + 200, 2, mix('#121630', '#7a6a8a', clamp(hora * 1.3)), { stroke: null });
    for (let k = 0; k < 6; k++) if (r() < 0.35) rrect(c, bx + 10 + (k % 2) * 34, by + 20 + Math.floor(k / 2) * 40, 18, 20, 2, '#ffd890', { stroke: null, alpha: clamp(1 - hora * 1.4) }); }
}
export function janela(c, t, hora, { cortina = 0.25 } = {}) {
  const { janX: x, janY: y, janW: w, janH: h } = QT;
  rrect(c, x - 26, y - 26, w + 52, h + 52, 8, '#d8cfc2', { lw: 6 });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); ceuJanela(c, x, y, w, h, hora, t); c.restore();
  line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#d8cfc2', 14); line(c, [[x, y + h * 0.45], [x + w, y + h * 0.45]], '#d8cfc2', 14);
  rrect(c, x - 60, y + h + 20, w + 120, 34, 6, '#e8e0d4', { lw: 5 });   // parapeito
  // cortinas
  for (const s of [-1, 1]) { const cx = s < 0 ? x - 30 : x + w + 30, ww = 120 + cortina * 60; shape(c, cc => { cc.moveTo(cx, y - 70); cc.lineTo(cx - s * ww, y - 70); for (let k = 0; k <= 8; k++) cc.lineTo(cx - s * ww + s * Math.sin(k + t * 0.5) * 8, y - 70 + k * (h + 170) / 8); cc.lineTo(cx, y + h + 100); cc.closePath(); }, '#5a6a9a', { lw: 5 }); for (let k = 1; k < 4; k++) line(c, [[cx - s * ww * k / 4, y - 60], [cx - s * ww * k / 4 + 6, y + h + 90]], 'rgba(0,0,0,0.18)', 5); }
  rrect(c, x - 220, y - 92, w + 440, 18, 9, '#7a6a5a', { lw: 4 });
}
export function relogioParede(c, x, y, r, ang) {   // ang = hora em "voltas" (1 = 12 h)
  circle(c, x, y, r + 10, '#2a2a34', { lw: 5 }); circle(c, x, y, r, '#f4efe4', { lw: 4 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], OUT, i % 3 ? 3 : 6); }
  const ah = ang * TAU - Math.PI / 2, am = ang * 12 * TAU - Math.PI / 2;
  line(c, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], OUT, 8); line(c, [[x, y], [x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]], OUT, 5); circle(c, x, y, 7, '#c83a3a', { stroke: null });
}
function prateleira(c, x, y) {
  rrect(c, x, y, 360, 18, 4, '#9a7250', { lw: 4 });
  const cores = ['#c84a3a', '#3a6ab0', '#e0b040', '#4a9a6a', '#7a5aa0', '#d8d0c0'];
  for (let i = 0; i < 9; i++) rrect(c, x + 14 + i * 30, y - 90 + (i % 3) * 8, 24, 90 - (i % 3) * 8, 3, cores[i % 6], { lw: 3 });
  rrect(c, x + 300, y - 70, 46, 70, 6, '#6a8a5a', { lw: 3 });
}
export function cama(c, t, { coberta = 'baguncada' } = {}) {
  const { camaX0: a, camaX1: b, colchao: y, chao } = QT;
  rrect(c, a - 40, y - 300, 60, 300 + chao - y, 12, '#6a4a34', { lw: 6 });       // cabeceira
  rrect(c, a, y + 40, b - a, chao - y - 60, 10, '#7a5a40', { lw: 6 });
  rrect(c, a, y - 10, b - a, 70, 24, '#dcd6e4', { lw: 6 });                     // colchão
  rrect(c, a + 20, y - 70, 180, 64, 30, '#f2eef6', { lw: 5 });                  // travesseiro
  for (const px of [a + 10, b - 30]) rrect(c, px, chao - 24, 24, 24, 4, '#4a3424', { lw: 4 });
}
export function coberta(c, t, modo = 'baguncada', u = 0) {
  const { camaX0: a, camaX1: b, colchao: y } = QT;
  const cor = '#4a6aa8', bag = modo === 'arrumada' ? 0 : 1 - u;
  shape(c, cc => { cc.moveTo(a + 210, y - 10 - 30 * bag); cc.quadraticCurveTo(a + 330, y - 60 * bag - 4, a + 430, y - 20 * bag); cc.quadraticCurveTo(a + 560, y - 50 * bag, b + 10, y - 6); cc.lineTo(b + 16, y + 90 + 30 * bag); cc.quadraticCurveTo(lerp(a + 500, a + 420, bag), y + 70 + 50 * bag, a + 200, y + 80); cc.closePath(); }, cor, { lw: 6 });
  line(c, [[a + 230, y + 20], [b - 10, y + 24]], 'rgba(255,255,255,0.18)', 8);
  if (bag > 0.2) for (let k = 0; k < 3; k++) line(c, [[a + 320 + k * 110, y - 20 * bag], [a + 360 + k * 110, y + 60]], 'rgba(0,0,0,0.25)', 5);
}
export function criado(c, t, { celular = false, abajur = 0 } = {}) {
  const x = 960, y = 1480;
  rrect(c, x - 70, y, 140, QT.chao - y, 8, '#8a6a4a', { lw: 5 }); rrect(c, x - 56, y + 30, 112, 70, 6, '#9a7a5a', { lw: 4 }); circle(c, x, y + 66, 7, '#d8c090', { lw: 3 });
  rrect(c, x - 12, y - 150, 24, 150, 6, '#3a3a44', { lw: 4 }); shape(c, cc => { cc.moveTo(x - 60, y - 150); cc.lineTo(x + 60, y - 150); cc.lineTo(x + 40, y - 230); cc.lineTo(x - 40, y - 230); cc.closePath(); }, '#e8dcc0', { lw: 5 });
  if (abajur > 0) glow(c, x, y - 190, 260, '#ffc070', abajur);
  if (celular) { rrect(c, x - 48, y - 18, 70, 16, 5, '#16161c', { lw: 3 }); }
}
export function mesa(c, t, { livros = 1, contas = 1, luminaria = 1, notebook = 0, cofre = 0 } = {}) {
  const { mesaX0: a, mesaX1: b, mesaY: y, chao } = QT;
  rrect(c, a, y, b - a, 30, 4, '#a87a52', { lw: 6 });
  for (const px of [a + 20, b - 44]) rrect(c, px, y + 30, 24, chao - y - 30, 4, '#8a6242', { lw: 5 });
  // pilha de livros
  const cores = ['#c84a3a', '#3a6ab0', '#e0b040', '#4a9a6a'];
  for (let i = 0; i < 4; i++) rrect(c, a - 60 + (i % 2) * 8, y - 34 - i * 30, 150, 28, 4, cores[i], { lw: 4 });
  // caderno aberto
  c.save(); c.translate(a + 330, y - 6); rrect(c, -90, -16, 180, 16, 3, '#fffaf0', { lw: 4 }); line(c, [[0, -16], [0, 0]], '#c8c0b0', 3); c.restore();
  // contas (papéis com linhas e código de barras, sem texto)
  if (contas) for (let i = 0; i < 3; i++) { c.save(); c.translate(a + 200 + i * 30, y - 4); c.rotate(-0.08 + i * 0.07); rrect(c, -50, -10, 100, 10, 2, '#f6f2ea', { lw: 3 }); c.restore(); }
  if (luminaria) { line(c, [[b - 40, y], [b - 40, y - 180], [b - 150, y - 250]], '#3a3a44', 10); shape(c, cc => { cc.moveTo(b - 190, y - 280); cc.lineTo(b - 110, y - 240); cc.lineTo(b - 150, y - 200); cc.closePath(); }, '#3a3a44', { lw: 4 }); }
  if (notebook) { rrect(c, b - 200, y - 150, 160, 112, 8, '#2a2c34', { lw: 5 }); rrect(c, b - 190, y - 140, 140, 92, 4, '#9ac8f0', { stroke: null, alpha: notebook }); rrect(c, b - 220, y - 36, 200, 32, 6, '#3a3c44', { lw: 5 }); }
  if (cofre) { shape(c, cc => { cc.moveTo(b - 170, y); cc.lineTo(b - 166, y - 110); cc.quadraticCurveTo(b - 130, y - 126, b - 94, y - 110); cc.lineTo(b - 90, y); cc.closePath(); }, 'rgba(200,230,240,0.55)', { lw: 4 }); for (let i = 0; i < Math.floor(cofre); i++) ellipse(c, b - 130 + ((i * 13) % 30) - 14, y - 10 - i * 8, 16, 5, '#e0b040', { lw: 2 }); }
}
export function cadeiraMesa(c, x) { rrect(c, x - 70, QT.mesaY + 30, 140, 24, 6, '#3a3a44', { lw: 5 }); rrect(c, x - 64, QT.mesaY - 180, 20, 210, 6, '#3a3a44', { lw: 5 }); line(c, [[x, QT.mesaY + 54], [x, QT.chao - 20]], '#3a3a44', 12); line(c, [[x - 60, QT.chao - 10], [x + 60, QT.chao - 10]], '#3a3a44', 10); }
export function porta(c, abre = 0) {
  const x = QT.portaX;
  rrect(c, x - 150, 900, 300, QT.chao - 900, 4, '#d8cfc2', { lw: 6 });
  c.save(); c.beginPath(); c.rect(x - 130, 920, 260, QT.chao - 920); c.clip();
  vgrad(c, x - 130, 920, 260, QT.chao - 920, [[0, '#fff2d0'], [1, '#ffd890']]); glow(c, x, 1300, 400, '#fff0c0', abre);
  const w = 260 * (1 - abre * 0.85); rrect(c, x - 130, 920, w, QT.chao - 920, 2, '#8a6242', { lw: 5 }); circle(c, x - 130 + w - 30, 1320, 10, '#d8c090', { lw: 3 });
  c.restore();
}
// quarto completo; hora 0..1 controla só a janela (a luz do ambiente é aplicada por gradeNoite/gradeManha)
export function quarto(st, t, { hora = 0, coberta: cob = 'baguncada', cobU = 0, notebook = 0, cofre = 0, porta: pa = 0, desf = 1, extra = null, frente = null, relogio = 0.12, semMesa = false } = {}) {
  camadaDesf(st, 0.85, 2.5 * desf, c => {   // parede ao fundo, levemente desfocada
    vgrad(c, -1400, -200, 4200, QT.chao + 200, [[0, '#cfc4d6'], [1, '#e2d6cc']]);
    rrect(c, -1400, QT.chao - 70, 4200, 70, 0, '#bfb2a6', { stroke: null });
    prateleira(c, -560, 980); prateleira(c, 300, 900);
    for (const [x, y, w, h, cor] of [[-380, 640, 170, 220, '#e88a5a'], [-180, 700, 130, 160, '#5a9ac0'], [560, 640, 200, 150, '#e8c860']]) { rrect(c, x, y, w, h, 4, '#2a2a34', { lw: 5 }); rrect(c, x + 14, y + 14, w - 28, h - 28, 2, cor, { stroke: null }); circle(c, x + w * 0.4, y + h * 0.4, w * 0.15, '#fff6e0', { stroke: null, alpha: 0.7 }); poly(c, [[x + 14, y + h - 14], [x + w * 0.45, y + h * 0.5], [x + w - 14, y + h - 14]], mix(cor, '#000000', 0.3), { stroke: null }); }
    porta(c, pa);
    relogioParede(c, 380, 730, 70, relogio);
  });
  st.mundo(c => {
    vgrad(c, -1400, QT.chao, 4200, 400, [[0, '#9a7a62'], [1, '#7a5e4a']]);
    for (let x = -1400; x < 2800; x += 140) line(c, [[x, QT.chao], [x - 80, QT.chao + 400]], 'rgba(60,40,30,0.25)', 4);
    ellipse(c, 520, QT.chao + 90, 420, 60, '#6a7aa8', { stroke: null, alpha: 0.6 });   // tapete
    janela(c, t, hora); if (!semMesa) mesa(c, t, { notebook, cofre }); cama(c, t); coberta(c, t, cob, cobU); criado(c, t, { celular: false });
    extra?.(c);
  });
  if (frente) camadaDesf(st, 1.3, 10 * desf, frente);
}
// luz: noite azul fria; manhã quente
export function gradeNoite(st, k = 1, { cel = null, celA = 1 } = {}) {
  if (k <= 0.01) return; const c = st.c;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = Math.min(1, k); c.fillStyle = '#4a5c9e'; c.fillRect(0, 0, W, H); c.restore();
  if (cel) { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(cel[0], cel[1], 0, cel[0], cel[1], cel[2]); g.addColorStop(0, `rgba(150,200,255,${0.42 * celA * Math.min(1, k)})`); g.addColorStop(0.5, `rgba(150,200,255,${0.14 * celA * Math.min(1, k)})`); g.addColorStop(1, 'rgba(140,190,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
}
export function gradeManha(st, k = 1, sol = [W, 500]) {
  if (k <= 0.01) return; const c = st.c;
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.7 * k; const g = c.createLinearGradient(sol[0], sol[1], 0, H); g.addColorStop(0, '#ffc060'); g.addColorStop(1, '#a86a5a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35 * k; const r = c.createRadialGradient(sol[0], sol[1], 0, sol[0], sol[1], H * 0.8); r.addColorStop(0, '#ffd890'); r.addColorStop(1, 'rgba(255,216,144,0)'); c.fillStyle = r; c.fillRect(0, 0, W, H); c.restore();
}
// feixes de luz atravessando o quarto a partir da janela (em coordenadas de tela)
export function feixes(st, x, y, ang, a, t) {
  if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(ang);
  for (let i = 0; i < 6; i++) { const off = (i - 2.5) * 90, w = 40 + (i % 3) * 30, al = a * (0.12 + 0.06 * Math.sin(t * 0.7 + i)); const g = c.createLinearGradient(0, 0, 0, 1600); g.addColorStop(0, `rgba(255,214,150,${al})`); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(off - w * 0.5, 0); c.lineTo(off + w * 0.5, 0); c.lineTo(off + w * 2, 1600); c.lineTo(off - w * 2, 1600); c.fill(); }
  c.restore();
}
export function poeira(st, t, a = 1, cor = '#fff0c8') { if (a <= 0.01) return; const r = rng(3); for (let i = 0; i < 40; i++) { const x = r() * W, y = ((r() * H - t * (8 + r() * 14)) % H + H) % H; circle(st.c, x + Math.sin(t + i) * 12, y, 1.5 + r() * 2.5, cor, { stroke: null, alpha: a * (0.3 + 0.5 * r()) }); } }

// ---------- celular em close (tela com o feed de conquistas, sem texto) ----------
function cartaoConquista(c, x, y, w, h, tipo, t) {
  rrect(c, x, y, w, h, 22, '#ffffff', { stroke: null });
  // cabeçalho: avatar + barras cinza
  circle(c, x + 46, y + 44, 24, ['#f4c430', '#5ab0e8', '#e2575c', '#35a868'][tipo % 4], { stroke: null }); rrect(c, x + 84, y + 30, 150, 14, 7, '#d8dce4', { stroke: null }); rrect(c, x + 84, y + 52, 90, 10, 5, '#e8ebf0', { stroke: null });
  const ix = x + 20, iy = y + 86, iw = w - 40, ih = h - 160;
  c.save(); c.beginPath(); c.roundRect(ix, iy, iw, ih, 14); c.clip();
  const ceu = [['#8ec8f0', '#e8f4fa'], ['#c8d8e8', '#eef2f6'], ['#4aa8e0', '#f8e0a0'], ['#f0c8a0', '#fbeee0']][tipo];
  vgrad(c, ix, iy, iw, ih, [[0, ceu[0]], [1, ceu[1]]]);
  const cx = ix + iw / 2, base = iy + ih;
  const boneco = (bx, by, s, cor) => { rrect(c, bx - 26 * s, by - 90 * s, 52 * s, 90 * s, 18 * s, cor, { lw: 3 }); circle(c, bx, by - 118 * s, 32 * s, '#fbf7ef', { lw: 3 }); for (const e of [-1, 1]) circle(c, bx + e * 11 * s, by - 122 * s, 4 * s, OUT, { stroke: null }); shape(c, cc => { cc.moveTo(bx - 12 * s, by - 106 * s); cc.quadraticCurveTo(bx, by - 96 * s, bx + 12 * s, by - 106 * s); }, null, { lw: 3 }); line(c, [[bx - 26 * s, by - 80 * s], [bx - 50 * s, by - 130 * s]], '#fbf7ef', 9 * s); line(c, [[bx + 26 * s, by - 80 * s], [bx + 50 * s, by - 130 * s]], '#fbf7ef', 9 * s); };
  if (tipo === 0) {   // carro novo com laço
    rrect(c, ix, base - 60, iw, 60, 0, '#9a9aa4', { stroke: null });
    shape(c, cc => { cc.moveTo(cx - 190, base - 60); cc.lineTo(cx - 190, base - 120); cc.lineTo(cx - 110, base - 130); cc.lineTo(cx - 60, base - 190); cc.lineTo(cx + 80, base - 190); cc.lineTo(cx + 130, base - 130); cc.lineTo(cx + 190, base - 120); cc.lineTo(cx + 190, base - 60); cc.closePath(); }, '#d83a3a', { lw: 5 });
    for (const wx of [cx - 110, cx + 110]) circle(c, wx, base - 58, 34, '#2a2a30', { lw: 4 });
    rrect(c, cx - 50, base - 180, 30, 50, 4, '#9ad0f0', { stroke: null }); ellipse(c, cx, base - 196, 34, 16, '#f4c430', { lw: 4 });
    boneco(cx + 220, base - 6, 0.9, '#3a6ab0');
    for (let i = 0; i < 18; i++) { const r = rng(i + 3); rrect(c, ix + r() * iw, iy + ((r() * ih + t * 60) % ih), 10, 16, 2, ['#f4c430', '#e2575c', '#5ab0e8'][i % 3], { stroke: null }); }
  } else if (tipo === 1) {   // emprego: escritório + crachá
    for (let i = 0; i < 5; i++) rrect(c, ix + 20 + i * 90, iy + 40, 70, ih - 40, 2, '#9ab0c8', { stroke: null });
    rrect(c, ix, base - 70, iw, 70, 0, '#5a6a80', { stroke: null });
    boneco(cx - 60, base - 10, 1.05, '#2a3a5a'); rrect(c, cx - 76, base - 80, 32, 40, 4, '#ffffff', { lw: 3 });
    rrect(c, cx + 60, base - 110, 110, 80, 8, '#6a4a34', { lw: 4 }); line(c, [[cx + 95, base - 110], [cx + 95, base - 126], [cx + 135, base - 126], [cx + 135, base - 110]], '#4a3424', 6);
  } else if (tipo === 2) {   // viagem: praia, avião
    circle(c, ix + iw - 90, iy + 70, 44, '#fff0a0', { stroke: null }); rrect(c, ix, base - 110, iw, 50, 0, '#2a8ad0', { stroke: null }); rrect(c, ix, base - 60, iw, 60, 0, '#f0d8a0', { stroke: null });
    shape(c, cc => { cc.moveTo(ix + 60 + (t * 40) % 300, iy + 60); cc.lineTo(ix + 140 + (t * 40) % 300, iy + 52); cc.lineTo(ix + 150 + (t * 40) % 300, iy + 60); cc.lineTo(ix + 140 + (t * 40) % 300, iy + 68); cc.closePath(); }, '#ffffff', { lw: 3 });
    line(c, [[ix + 80, base - 60], [ix + 110, base - 230]], '#8a5a3a', 10); for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.5; line(c, [[ix + 110, base - 230], [ix + 110 + Math.cos(a) * 90, base - 230 + Math.sin(a) * 50 + 30]], '#3a9a4a', 12); }
    boneco(cx + 40, base - 20, 0.95, '#f07a34'); boneco(cx + 140, base - 20, 0.85, '#e2575c');
  } else {   // família / apartamento novo com chave
    rrect(c, cx - 150, iy + 60, 300, ih - 60, 4, '#e8a87c', { lw: 4 }); poly(c, [[cx - 180, iy + 64], [cx, iy + 10], [cx + 180, iy + 64]], '#a8443a', { lw: 4 });
    rrect(c, cx - 40, base - 120, 80, 120, 4, '#6a4a34', { lw: 4 });
    boneco(cx - 190, base - 6, 0.9, '#35a868'); boneco(cx + 190, base - 6, 0.9, '#8a5cc7'); boneco(cx + 110, base - 6, 0.55, '#f4c430');
    c.save(); c.translate(cx - 100, iy + 120); c.rotate(-0.4); circle(c, 0, 0, 22, '#f4c430', { lw: 4 }); rrect(c, 18, -6, 70, 12, 3, '#f4c430', { lw: 3 }); c.restore();
  }
  c.restore();
  // ações (coração cheio, comentários) só com ícones
  shape(c, cc => { const hx = x + 46, hy = y + h - 44; cc.moveTo(hx, hy + 14); cc.bezierCurveTo(hx - 30, hy - 6, hx - 14, hy - 26, hx, hy - 10); cc.bezierCurveTo(hx + 14, hy - 26, hx + 30, hy - 6, hx, hy + 14); }, '#e2475c', { lw: 3 });
  rrect(c, x + 90, y + h - 56, 34, 26, 8, null, { stroke: '#9aa0ac', lw: 4 }); rrect(c, x + 150, y + h - 52, 120, 14, 7, '#e8ebf0', { stroke: null });
}
// celular grande na tela: rol 0.. = rolagem em "cartões"
export function celularClose(c, x, y, s, t, rol, { brilho = 1, polegar = null, pele = '#fbf7ef' } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -300, -560, 600, 1120, 70, '#121218', { lw: 8 });
  c.save(); c.beginPath(); c.roundRect(-276, -536, 552, 1072, 52); c.clip();
  vgrad(c, -276, -536, 552, 1072, [[0, '#eef1f6'], [1, '#e2e6ee']]);
  const ch = 620;
  for (let k = -1; k < 4; k++) { const i = Math.floor(rol) + k, yy = -470 + (k - (rol % 1)) * (ch + 30); if (i < 0 || i > 3) continue; cartaoConquista(c, -250, yy, 500, ch, i, t); }
  rrect(c, -276, -536, 552, 80, 0, '#ffffff', { stroke: null }); rrect(c, -230, -500, 140, 20, 10, '#d8dce4', { stroke: null }); for (let k = 0; k < 3; k++) circle(c, 150 + k * 40, -490, 12, '#d8dce4', { stroke: null });
  c.fillStyle = `rgba(0,0,0,${1 - brilho})`; c.fillRect(-276, -536, 552, 1072);
  c.restore();
  rrect(c, -60, -548, 120, 22, 11, '#121218', { stroke: null });
  if (polegar) { const [px, py] = polegar; shape(c, cc => { cc.moveTo(px - 60, py + 520); cc.lineTo(px - 50, py + 40); cc.quadraticCurveTo(px, py - 60, px + 50, py + 40); cc.lineTo(px + 60, py + 520); cc.closePath(); }, pele, { lw: 8 }); ellipse(c, px, py - 6, 30, 24, '#f2ece2', { lw: 4 }); }
  c.restore();
}
