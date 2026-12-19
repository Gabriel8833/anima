// "Pessoas que querem atenção, mas não sabem pedir" — cômodos extras, imagens de meme e tela bloqueada.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { PISO, RODAPE, janela, quadroParede, piso, rodape, relogio, abajur, planta } from './ansiedade.js';
export * from './mensagens.js';

// ================== APARTAMENTO DO BRUNO (parede vinho, relógio grande, porta) ==================
// o.hora (h decimal), o.foco 0..1 (luz teatral)
export const APTO_B = {
  fundo(c, x0, x1, t, o = {}) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#5a3446'], [1, '#7a4a5a']]);
    for (let X = Math.floor(x0 / 140) * 140; X < x1; X += 140) line(c, [[X, -600], [X, RODAPE]], 'rgba(255,255,255,0.035)', 30);
    // porta
    rrect(c, 820, 900, 230, 580, 6, '#e8dcc8', { lw: 5 }); rrect(c, 840, 920, 190, 560, 4, '#c8a87a', { lw: 4 }); for (const y of [960, 1220]) rrect(c, 864, y, 142, 200, 6, null, { stroke: 'rgba(0,0,0,0.18)', lw: 4 }); circle(c, 1000, 1200, 12, '#e8c860', { lw: 3 });
    // relógio grande
    const hr = o.hora ?? 21; relogio(c, 330, 1000, 78, Math.floor(hr), (hr % 1) * 60, { corpo: '#f6f0e4', aro: '#2a1a22' });
    quadroParede(c, 600, 1060, 160, 210, 3, '#2a1a22');
    rrect(c, 40, 1180, 180, 18, 4, '#3a2430', { lw: 3 }); for (let k = 0; k < 4; k++) rrect(c, 56 + k * 36, 1110 + (k % 2) * 14, 28, 70 - (k % 2) * 14, 3, ['#f4c430', '#3aa070', '#2f6ad8', '#e8e4dc'][k], { lw: 3 });
    rodape(c, x0, x1, '#2a1820');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#7a5a48', '#4a3228'); ellipse(c, 480, PISO + 70, 460, 80, '#3a5a6a', { lw: 4 }); ellipse(c, 480, PISO + 70, 380, 60, null, { stroke: 'rgba(255,255,255,0.18)', lw: 5 }); },
};

// ================== IMAGENS DENTRO DO CHAT ==================
// meme: gato de olhos arregalados
export function imgGato(c, x, y, w, h, t) {
  vgrad(c, x, y, w, h, [[0, '#f0d8b0'], [1, '#d8b080']]);
  const cx = x + w / 2, cy = y + h * 0.58;
  for (const sd of [-1, 1]) poly(c, [[cx + sd * 30, cy - 50], [cx + sd * 74, cy - 96], [cx + sd * 78, cy - 30]], '#a8a8b0', { lw: 3 });
  ellipse(c, cx, cy, 80, 64, '#b8b8c0', { lw: 3 });
  for (const sd of [-1, 1]) { circle(c, cx + sd * 30, cy - 10, 20, '#ffffff', { lw: 3 }); circle(c, cx + sd * 30, cy - 8, 8, '#1a1a20', { stroke: null }); }
  poly(c, [[cx - 7, cy + 14], [cx + 7, cy + 14], [cx, cy + 22]], '#f08aa0', { lw: 2 });
  ellipse(c, cx, cy + 40, 12, 10, '#8e1f2a', { lw: 2.5 });
  for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) line(c, [[cx + sd * 40, cy + 18 + k * 10], [cx + sd * 88, cy + 12 + k * 18]], OUT, 2);
}
// vídeo: cachorro com botão de play e barrinha de progresso
export function imgCachorro(c, x, y, w, h, t, tocando = 0) {
  vgrad(c, x, y, w, h, [[0, '#8ac8e8'], [0.65, '#c8e8f8'], [0.66, '#7ac060'], [1, '#5aa048']]);
  const cx = x + w / 2 + (tocando ? Math.sin(t * 8) * 18 : 0), cy = y + h * 0.56 - (tocando ? Math.abs(Math.sin(t * 8)) * 14 : 0);
  ellipse(c, cx, cy + 20, 56, 40, '#d89a5a', { lw: 3 });
  circle(c, cx, cy - 26, 38, '#e8b070', { lw: 3 });
  for (const sd of [-1, 1]) ellipse(c, cx + sd * 34, cy - 22, 14, 26, '#8a5a30', { lw: 3 }, sd * 0.3);
  for (const sd of [-1, 1]) circle(c, cx + sd * 13, cy - 32, 5, '#1a1a20', { stroke: null });
  ellipse(c, cx, cy - 16, 9, 7, '#1a1a20', { stroke: null }); ellipse(c, cx, cy - 2, 7, 10, '#f08aa0', { lw: 2 });
  if (!tocando) { circle(c, x + w / 2, y + h / 2, 34, 'rgba(0,0,0,0.45)', { stroke: null }); poly(c, [[x + w / 2 - 10, y + h / 2 - 16], [x + w / 2 + 18, y + h / 2], [x + w / 2 - 10, y + h / 2 + 16]], '#ffffff', { stroke: null }); }
  rrect(c, x + 12, y + h - 18, w - 24, 6, 3, 'rgba(255,255,255,0.5)', { stroke: null }); rrect(c, x + 12, y + h - 18, (w - 24) * (tocando ? (t * 0.2) % 1 : 0.02), 6, 3, '#e2473a', { stroke: null });
}
export const imgCachorroTocando = (c, x, y, w, h, t) => imgCachorro(c, x, y, w, h, t, 1);
// imagem aleatória: um abacaxi de óculos escuros na praia
export function imgAbacaxi(c, x, y, w, h, t) {
  vgrad(c, x, y, w, h, [[0, '#ff9a6a'], [0.6, '#ffd08a'], [0.61, '#f0d8a0'], [1, '#e8c888']]);
  circle(c, x + w * 0.8, y + h * 0.25, 26, '#fff2b0', { stroke: null });
  const cx = x + w * 0.45, cy = y + h * 0.62;
  for (let k = -2; k <= 2; k++) poly(c, [[cx + k * 10 - 8, cy - 50], [cx + k * 22, cy - 110 + Math.abs(k) * 16], [cx + k * 10 + 8, cy - 50]], '#3aa050', { lw: 2.5 });
  ellipse(c, cx, cy, 42, 58, '#e8a830', { lw: 3 });
  for (let k = -2; k <= 2; k++) line(c, [[cx - 36, cy + k * 18 - 10], [cx + 36, cy + k * 18 + 10]], 'rgba(120,70,10,0.35)', 2);
  rrect(c, cx - 36, cy - 22, 30, 16, 6, '#1a1a20', { stroke: null }); rrect(c, cx + 6, cy - 22, 30, 16, 6, '#1a1a20', { stroke: null }); line(c, [[cx - 6, cy - 16], [cx + 6, cy - 16]], '#1a1a20', 3);
  shape(c, cc => { cc.moveTo(cx - 14, cy + 10); cc.quadraticCurveTo(cx, cy + 22, cx + 14, cy + 10); }, null, { stroke: OUT, lw: 3 });
}
export const IMGS = [imgGato, imgCachorro, imgAbacaxi];

// ================== TELA BLOQUEADA COM NOTIFICAÇÕES EMPILHANDO ==================
export function telaBloqueio(c, cx, cy, s, { n = 0, t = 0, cor = '#3ab060' } = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  glow(c, 0, 0, 640, '#bfe4ff', 0.22);
  rrect(c, -240, -470, 480, 940, 56, '#111116', { lw: 6 });
  c.save(); c.beginPath(); c.roundRect(-218, -448, 436, 896, 40); c.clip();
  vgrad(c, -220, -450, 440, 900, [[0, '#2a3a6a'], [1, '#6a4a8a']]);
  // relógio analógico pequeno no topo
  relogio(c, 0, -330, 52, 21, 14, { corpo: 'rgba(255,255,255,0.9)', aro: 'rgba(255,255,255,0.4)' });
  const k = Math.floor(n), f = n - k;
  for (let i = 0; i < Math.min(k + 1, 7); i++) {
    const vis = i < k ? 1 : easeOut(f), yy = -220 + (Math.min(k, 6) - i) * 92 + (i === k ? -20 * (1 - vis) : 0);
    if (vis <= 0.01) continue;
    c.save(); c.globalAlpha = vis;
    rrect(c, -196, yy, 392, 80, 20, 'rgba(255,255,255,0.88)', { stroke: null });
    circle(c, -156, yy + 40, 24, cor, { stroke: null }); circle(c, -156, yy + 34, 9, '#fbf7ef', { stroke: null }); ellipse(c, -156, yy + 52, 14, 8, '#fbf7ef', { stroke: null });
    rrect(c, -118, yy + 18, 120, 14, 7, 'rgba(0,0,0,0.5)', { stroke: null }); rrect(c, -118, yy + 44, 200 - (i * 37) % 80, 12, 6, 'rgba(0,0,0,0.22)', { stroke: null });
    // miniatura (imagem / vídeo)
    rrect(c, 126, yy + 12, 56, 56, 10, ['#f0d8b0', '#8ac8e8', '#ffd08a'][i % 3], { stroke: null });
    c.restore();
  }
  if (k > 6) { circle(c, 170, -250, 28, '#e2473a', { stroke: null }); for (let q = 0; q < 3; q++) circle(c, 158 + q * 12, -250, 3.5, '#ffffff', { stroke: null }); }
  c.restore(); c.restore();
}
