// MÃE — casa brasileira simples (quarto, sala, cozinha), fachada com janela, caixa de mercado e objetos.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, cloud } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
// pontos importantes da casa (mundo)
export const CASA = { cama: -1500, comoda: -880, gavetaY: 1500, armario: -520, armTopo: 820, portaQ: -250, sofa: 260, janela: 560, estante: 900, portaRua: 1400, batente: 1720, mesa: 2250, fogao: 2750, pia: 3050, geladeira: 3330 };

// ---------- céu visto pela janela ----------
export function ceuJanela(c, x, y, w, h, t, clima = 'dia') {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const ceus = { dia: [[0, '#5aa8e8'], [1, '#bfe4fa']], quente: [[0, '#f0b050'], [1, '#ffe6a0']], tarde: [[0, '#6a7ab0'], [0.6, '#f0a070'], [1, '#ffd090']], noite: [[0, '#060a20'], [1, '#22285a']], chuva: [[0, '#4a5060'], [1, '#8a909a']] };
  vgrad(c, x, y, w, h, ceus[clima] || ceus.dia);
  if (clima === 'noite') { const r = rng(5); for (let i = 0; i < 20; i++) circle(c, x + r() * w, y + r() * h, 2, '#fff', { stroke: null, alpha: 0.5 + 0.5 * Math.sin(t + i) }); circle(c, x + w * 0.7, y + h * 0.25, 22, '#f4f0dc', { stroke: null }); }
  else if (clima === 'chuva') { for (let i = 0; i < 30; i++) { const xx = x + ((i * 37 + t * 600) % w), yy = y + ((i * 53 + t * 900) % h); line(c, [[xx, yy], [xx - 6, yy + 24]], 'rgba(220,230,255,0.6)', 2); } }
  else { cloud(c, x + w * 0.3 + Math.sin(t * 0.2) * 20, y + h * 0.3, 0.9, '#ffffff', { seed: 2, alpha: 0.9 }); if (clima === 'quente') glow(c, x + w * 0.75, y + h * 0.25, 160, '#fff6c0', 0.9); }
  // telhados do vizinho
  rrect(c, x - 20, y + h * 0.7, w + 40, h * 0.4, 0, clima === 'noite' ? '#1a1e30' : '#e8a080', { stroke: null }); poly(c, [[x - 20, y + h * 0.72], [x + w * 0.4, y + h * 0.58], [x + w + 20, y + h * 0.72]], clima === 'noite' ? '#2a1e24' : '#a8483a', { stroke: null });
  c.restore();
}
function janela(c, x, y, w, h, t, clima, cortina = 0) {
  rrect(c, x - 22, y - 22, w + 44, h + 44, 6, '#f2ece0', { lw: 5 });
  ceuJanela(c, x, y, w, h, t, clima);
  line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#f2ece0', 10); line(c, [[x, y + h * 0.5], [x + w, y + h * 0.5]], '#f2ece0', 8);
  for (let k = 1; k < 6; k++) line(c, [[x + k * w / 6, y], [x + k * w / 6, y + h]], 'rgba(40,40,50,0.5)', 3);   // grade
  rrect(c, x - 34, y + h + 14, w + 68, 18, 4, '#e8e0d0', { lw: 4 });
  for (const s of [-1, 1]) { const cx = s < 0 ? x - 60 : x + w + 10; shape(c, cc => { cc.moveTo(cx, y - 40); cc.lineTo(cx + 50, y - 40); cc.quadraticCurveTo(cx + 50 - s * 20, y + h * 0.6, cx + 50 - s * 10 + (s < 0 ? 0 : 0), y + h + 40); cc.lineTo(cx, y + h + 40); cc.closePath(); }, '#e86a5a', { lw: 4 }); }
  line(c, [[x - 80, y - 44], [x + w + 80, y - 44]], '#6a4a34', 8);
}
function quadro(c, x, y, w, h, cor, tipo = 0) { rrect(c, x, y, w, h, 4, '#6a4a34', { lw: 4 }); rrect(c, x + 10, y + 10, w - 20, h - 20, 2, cor, { stroke: null }); if (tipo === 0) { circle(c, x + w * 0.38, y + h * 0.55, h * 0.16, '#fbf7ef', { lw: 3 }); circle(c, x + w * 0.64, y + h * 0.62, h * 0.11, '#fbf7ef', { lw: 3 }); } else { poly(c, [[x + 14, y + h - 14], [x + w * 0.4, y + h * 0.4], [x + w * 0.6, y + h * 0.7], [x + w * 0.8, y + h * 0.35], [x + w - 14, y + h - 14]], '#4a8a4a', { lw: 3 }); circle(c, x + w * 0.75, y + h * 0.25, 10, '#f4d040', { stroke: null }); } }
function planta(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.3; shape(c, cc => { cc.moveTo(0, -70); cc.quadraticCurveTo(Math.cos(a) * 90, -70 + Math.sin(a) * 140, Math.cos(a) * 140, -70 + Math.sin(a) * 200 + 60); cc.quadraticCurveTo(Math.cos(a) * 60, -70 + Math.sin(a) * 90, 0, -70); }, ['#3a8a42', '#4aa04a', '#2f7a3a'][i % 3], { lw: 4 }); } shape(c, cc => { cc.moveTo(-50, -80); cc.lineTo(50, -80); cc.lineTo(38, 0); cc.lineTo(-38, 0); cc.closePath(); }, '#c86a3a', { lw: 5 }); c.restore(); }

// cômoda com gavetas (abre = 0..1 na gaveta de cima)
export function comoda(c, x, y, abre = 0, t = 0) {
  rrect(c, x - 170, y - 330, 340, 330, 8, '#b8864e', { lw: 5 });
  for (let k = 0; k < 3; k++) { const gy = y - 310 + k * 100; if (k === 0 && abre > 0) continue; rrect(c, x - 150, gy, 300, 86, 6, '#c8965e', { lw: 4 }); rrect(c, x - 30, gy + 36, 60, 14, 6, '#5a3a24', { lw: 3 }); }
  if (abre > 0) { const gy = y - 310 + abre * 40; rrect(c, x - 150, y - 310, 300, 86, 4, '#3a2a1e', { stroke: null }); rrect(c, x - 166, gy, 332, 96, 6, '#c8965e', { lw: 4 }); for (const [dx, cor] of [[-100, '#e2473a'], [-40, '#2f7fe0'], [30, '#f4c430'], [90, '#8a5ad8']]) ellipse(c, x + dx, gy + 8, 36, 14, cor, { lw: 3 }); rrect(c, x - 30, gy + 44, 60, 14, 6, '#5a3a24', { lw: 3 }); }
  rrect(c, x - 186, y - 346, 372, 22, 6, '#a07444', { lw: 4 });
  rrect(c, x + 40, y - 420, 70, 74, 6, '#e8e2d6', { lw: 4 }); rrect(c, x + 50, y - 410, 50, 54, 2, '#8ac0e0', { stroke: null });   // porta-retrato
}
export function cama(c, x, y, { coberto = 1, crianca = false } = {}) {
  const w = crianca ? 520 : 640;
  rrect(c, x - w / 2 - 20, y - 380, 60, 380, 10, '#8a5a34', { lw: 5 });
  rrect(c, x - w / 2, y - 200, w, 120, 14, '#f2ece0', { lw: 5 });
  rrect(c, x - w / 2 + 20, y - 236, 170, 60, 26, '#ffffff', { lw: 4 });
  if (coberto) rrect(c, x - w / 2 + 120, y - 214, w - 110, 130, 30, crianca ? '#5aa0e0' : '#3a6aa8', { lw: 5 });
  rrect(c, x - w / 2, y - 80, w, 30, 6, '#8a5a34', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * (w / 2 - 20) - 12, y - 50, 24, 50, 4, '#6a4424', { lw: 4 });
}
export function armario(c, x, y) {
  rrect(c, x - 170, y - 880, 340, 880, 8, '#a8784a', { lw: 5 }); line(c, [[x, y - 870], [x, y - 20]], OUT, 5);
  for (const s of [-1, 1]) rrect(c, x + s * 26 - 6, y - 500, 12, 80, 5, '#5a3a24', { lw: 3 });
  for (const [dx, w, h, cor] of [[-110, 120, 90, '#c8a070'], [20, 150, 60, '#7a5a9a'], [-20, 60, 40, '#e2473a']]) rrect(c, x + dx, y - 880 - h, w, h, 4, cor, { lw: 4 });   // caixas em cima
}
export function sofa(c, x, y, cor = '#5a7aa8') { rrect(c, x - 330, y - 300, 660, 170, 40, cor, { lw: 6 }); rrect(c, x - 360, y - 170, 720, 150, 30, mix(cor, '#ffffff', 0.12), { lw: 6 }); for (const s of [-1, 1]) rrect(c, x + s * 330 - 40, y - 240, 80, 220, 30, mix(cor, '#000', 0.1), { lw: 6 }); for (const s of [-1, 1]) rrect(c, x + s * 280 - 10, y - 24, 20, 24, 4, '#4a3020', { lw: 3 }); }
function estante(c, x, y, vaso = 1) { rrect(c, x - 180, y - 560, 360, 560, 6, '#8a5a34', { lw: 5 }); for (let k = 1; k < 4; k++) rrect(c, x - 170, y - 560 + k * 130, 340, 14, 3, '#6a4424', { stroke: null }); for (const [dx, dy, w, h, cor] of [[-150, 120, 40, 110, '#e2473a'], [-104, 120, 34, 110, '#2f7fe0'], [-64, 120, 40, 110, '#f4c430'], [60, 260, 90, 100, '#fbf7ef'], [-140, 390, 110, 100, '#3a3a44']]) rrect(c, x + dx, y - 560 + dy + 10 - h + 110, w, h, 3, cor, { lw: 3 }); if (vaso) vasoFlor(c, x + 90, y - 560 + 130, 1); }
export function vasoFlor(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (const [a, cor] of [[-0.4, '#e86a8a'], [0, '#f4c430'], [0.4, '#e2473a']]) { line(c, [[0, -60], [Math.sin(a) * 60, -120]], '#3a8a42', 4); circle(c, Math.sin(a) * 60, -126, 14, cor, { lw: 3 }); } shape(c, cc => { cc.moveTo(-26, -70); cc.quadraticCurveTo(-46, -30, -24, 0); cc.lineTo(24, 0); cc.quadraticCurveTo(46, -30, 26, -70); cc.closePath(); }, '#3aa0b8', { lw: 4 }); line(c, [[-30, -40], [30, -40]], '#ffffff', 4); c.restore(); }
export function cacos(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (const [dx, dy, r] of [[-30, 0, 0.3], [10, -6, -0.5], [36, 4, 1.1], [-8, 10, 2]]) { c.save(); c.translate(dx, dy); c.rotate(r); poly(c, [[-16, -10], [14, -14], [18, 8], [-10, 12]], '#3aa0b8', { lw: 3 }); c.restore(); } c.restore(); }
function porta(c, x, aberta = 0, cor = '#8a5a34', ext = 'dia', t = 0) {
  rrect(c, x - 170, 900, 340, CHAO - 900, 4, '#f2ece0', { lw: 6 });
  c.save(); c.beginPath(); c.rect(x - 150, 920, 300, CHAO - 920); c.clip();
  if (aberta > 0) { vgrad(c, x - 150, 920, 300, CHAO - 920, ext === 'noite' ? [[0, '#0a1030'], [1, '#1a2040']] : [[0, '#8ac8f0'], [0.6, '#d8ecf8'], [1, '#c8c0b0']]); }
  const pw = 300 * (1 - aberta * 0.85); rrect(c, x - 150, 920, pw, CHAO - 920, 2, cor, { lw: 5 }); for (const yy of [990, 1290]) rrect(c, x - 130, yy, Math.max(0, pw - 40), 220, 4, null, { stroke: 'rgba(0,0,0,0.25)', lw: 4 }); circle(c, x - 150 + pw - 30, 1330, 12, '#e8c860', { lw: 3 });
  c.restore();
}
function batente(c, x, marcas = 0) { rrect(c, x - 140, 880, 280, CHAO - 880, 4, '#f2ece0', { lw: 6 }); rrect(c, x - 120, 900, 240, CHAO - 900, 2, '#3a2a24', { stroke: null, alpha: 0.35 }); if (marcas > 0) { const ys = [1420, 1300, 1170, 1060]; ys.forEach((y, i) => { if (marcas > i) { line(c, [[x + 120, y], [x + 150, y]], '#d83a3a', 5); } }); } }
// fogão, pia, geladeira, mesa
function fogao(c, x, y, t, fogo = 1) { rrect(c, x - 180, y - 380, 360, 380, 10, '#f2f2ec', { lw: 5 }); rrect(c, x - 150, y - 300, 300, 220, 8, '#3a3a44', { lw: 4 }); rrect(c, x - 186, y - 400, 372, 26, 6, '#d8d8d0', { lw: 4 }); for (const dx of [-90, 90]) { ellipse(c, dx + x, y - 400, 50, 12, '#2a2a30', { lw: 3 }); if (fogo) for (let k = 0; k < 5; k++) ellipse(c, x + dx - 30 + k * 15, y - 408 - Math.abs(Math.sin(t * 20 + k)) * 6, 5, 9, '#4a9aff', { stroke: null, alpha: 0.8 * fogo }); }
  rrect(c, x - 150, y - 480, 120, 80, 10, '#c8c8d0', { lw: 4 }); line(c, [[x - 150, y - 470], [x - 180, y - 470]], '#3a3a44', 6); if (fogo) for (let k = 0; k < 3; k++) { const u = (t * 0.4 + k / 3) % 1; c.save(); c.globalAlpha = 0.5 * (1 - u); circle(c, x - 90 + Math.sin(t * 2 + k) * 14, y - 500 - u * 160, 16 + u * 20, '#ffffff', { stroke: null }); c.restore(); }
  rrect(c, x + 30, y - 470, 130, 70, 10, '#e2473a', { lw: 4 }); }
function geladeira(c, x, y) { rrect(c, x - 160, y - 820, 320, 820, 20, '#f2f2ec', { lw: 5 }); line(c, [[x - 160, y - 560], [x + 160, y - 560]], OUT, 5); for (const yy of [y - 700, y - 400]) rrect(c, x + 110, yy, 16, 110, 6, '#c8c8d0', { lw: 3 }); for (const [dx, dy, cor] of [[-80, -760, '#e2473a'], [-20, -740, '#f4c430'], [-60, -680, '#2f7fe0']]) rrect(c, x + dx, y + dy, 34, 34, 6, cor, { lw: 3 }); rrect(c, x - 110, y - 500, 120, 150, 3, '#fbf7ef', { lw: 3 }); }
function pia(c, x, y) { rrect(c, x - 220, y - 360, 440, 360, 8, '#b8864e', { lw: 5 }); rrect(c, x - 240, y - 380, 480, 30, 6, '#d8d8d0', { lw: 4 }); ellipse(c, x, y - 380, 120, 16, '#a8a8b0', { lw: 3 }); line(c, [[x + 60, y - 380], [x + 60, y - 470], [x + 10, y - 470]], '#c8c8d0', 10); for (let k = 0; k < 3; k++) rrect(c, x - 200 + k * 140, y - 330, 120, 300, 6, '#c8965e', { lw: 3 }); }
export function mesaCozinha(c, x, y, cadeiras = true) { if (cadeiras) for (const s of [-1, 1]) { rrect(c, x + s * 330 - 70, y - 470, 24, 470, 6, '#8a5a34', { lw: 4 }); rrect(c, x + s * 330 - 60, y - 200, 140, 22, 6, '#9a6a3e', { lw: 4 }); } rrect(c, x - 300, y - 300, 600, 28, 8, '#c8965e', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * 250 - 12, y - 272, 24, 272, 4, '#8a5a34', { lw: 4 }); ellipse(c, x, y - 312, 260, 10, '#f2e8d8', { stroke: null, alpha: 0.5 }); }

// ---------- a casa inteira (fundo + chão + móveis) ----------
// opções: hora ('dia','tarde','noite','quente'), clima da janela, gaveta (0..1), portaRua (0..1), marcas (alturas no batente), vaso na estante
export function casa(st, t, { desf = 1, hora = 'dia', clima = null, gaveta = 0, portaRua = 0, marcas = 0, vaso = 1, fogo = 1, extraFundo = null, extra = null, frente = null } = {}) {
  const ceuJ = clima || (hora === 'noite' ? 'noite' : hora === 'tarde' ? 'tarde' : hora === 'quente' ? 'quente' : 'dia');
  camadaDesf(st, 0.94, 2.2 * desf, c => {
    // paredes por cômodo
    vgrad(c, -2600, 200, 1800 + 520, CHAO, [[0, '#a8c8d8'], [1, '#90b4c8']]);   // quarto azul
    vgrad(c, -300, 200, 2020, CHAO, [[0, '#f0d8a8'], [1, '#e0c490']]);           // sala amarela
    vgrad(c, 1720, 200, 2400, CHAO, [[0, '#f2ece0'], [1, '#e2d8c8']]);           // cozinha
    for (let y = 1180; y < 1560; y += 56) for (let x = 1860; x < 4100; x += 56) rrect(c, x + ((y / 56) % 2) * 28, y, 52, 52, 2, '#d8ecee', { lw: 2, stroke: 'rgba(0,0,0,0.12)' });
    for (const x of [-2600, -300, 1720, 4100]) rrect(c, x - 6, 200, 12, CHAO - 200, 0, 'rgba(0,0,0,0.12)', { stroke: null });
    rrect(c, -2600, CHAO - 40, 6700, 40, 0, '#8a6a4a', { stroke: null });
    janela(c, -1700, 780, 380, 360, t, ceuJ); quadro(c, -1100, 820, 160, 200, '#e2a040', 1);
    janela(c, CASA.janela - 190, 760, 380, 420, t, ceuJ); quadro(c, -120, 860, 200, 160, '#8ac0e0', 0); quadro(c, 120, 900, 130, 110, '#e88aa0', 0);
    janela(c, 2950, 760, 300, 300, t, ceuJ);
    for (let k = 0; k < 4; k++) rrect(c, 1900 + k * 170, 560, 160, 230, 6, '#b8864e', { lw: 4 });   // armários de parede
    porta(c, CASA.portaRua, portaRua, '#8a5a34', hora === 'noite' ? 'noite' : 'dia', t); batente(c, CASA.batente, marcas);
    rrect(c, CASA.portaQ - 140, 880, 280, CHAO - 880, 4, '#f2ece0', { lw: 6 }); rrect(c, CASA.portaQ - 120, 900, 240, CHAO - 900, 2, '#3a2a24', { stroke: null, alpha: 0.35 });
    // luminária
    for (const lx of [-1300, 560, 2500]) { line(c, [[lx, 200], [lx, 420]], '#3a3a3a', 4); shape(c, cc => { cc.moveTo(lx - 80, 500); cc.lineTo(lx + 80, 500); cc.lineTo(lx + 40, 420); cc.lineTo(lx - 40, 420); cc.closePath(); }, '#f4e6c8', { lw: 4 }); if (hora === 'noite') glow(c, lx, 540, 420, '#ffd890', 0.6); }
    extraFundo?.(c);
  });
  st.mundo(c => {
    vgrad(c, -2600, CHAO, 6700, 700, [[0, '#b88a5a'], [1, '#8a6440']]);
    for (let x = -2600; x < 4100; x += 140) line(c, [[x, CHAO], [x + (x - 540) * 0.5, CHAO + 600]], 'rgba(60,30,10,0.18)', 4);
    rrect(c, -2600, 1900, 6700, 10, 0, 'rgba(0,0,0,0.06)', { stroke: null });
    // quarto
    cama(c, CASA.cama, CHAO + 10); comoda(c, CASA.comoda, CHAO + 10, gaveta, t); armario(c, CASA.armario, CHAO + 10);
    // sala
    sofa(c, CASA.sofa, CHAO + 10); estante(c, CASA.estante, CHAO + 10, vaso); planta(c, 1180, CHAO + 10, 1); ellipse(c, 560, CHAO + 90, 420, 60, '#c8584a', { stroke: null, alpha: 0.55 });
    // cozinha
    mesaCozinha(c, CASA.mesa, CHAO + 10); fogao(c, CASA.fogao, CHAO + 10, t, fogo); pia(c, CASA.pia, CHAO + 10); geladeira(c, CASA.geladeira, CHAO + 10);
    extra?.(c);
  });
  if (frente) camadaDesf(st, 1.35, 10 * desf, frente);
}

// ---------- fachada da casa com a mãe na janela (exterior) ----------
export function fachada(st, t, { clima = 'chuva', personagem = null } = {}) {
  st.camada(0.1, c => vgrad(c, -2000, -1000, 5000, 4000, clima === 'chuva' ? [[0, '#4a5060'], [1, '#8a909a']] : [[0, '#5aa8e8'], [1, '#bfe4fa']]));
  st.mundo(c => {
    rrect(c, -1500, 300, 4000, 2000, 0, '#e8b878', { stroke: null });
    for (let y = 340; y < 2000; y += 70) line(c, [[-1500, y], [2500, y]], 'rgba(120,70,30,0.08)', 3);
    const x = 300, y = 900, w = 480, h = 520;
    rrect(c, x - 30, y - 30, w + 60, h + 60, 6, '#f2ece0', { lw: 6 });
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); vgrad(c, x, y, w, h, [[0, '#6a5040'], [1, '#4a3428']]); glow(c, x + w / 2, y + h * 0.4, 400, '#ffd890', 0.5); personagem?.(c); c.restore();
    for (let k = 1; k < 7; k++) line(c, [[x + k * w / 7, y], [x + k * w / 7, y + h]], '#2a2a30', 6); line(c, [[x, y + h / 2], [x + w, y + h / 2]], '#2a2a30', 6); rrect(c, x, y, w, h, 2, null, { stroke: '#2a2a30', lw: 8 });
    rrect(c, x - 50, y + h + 30, w + 100, 24, 4, '#e8e0d0', { lw: 5 });
    for (let i = 0; i < 6; i++) circle(c, x - 20 + i * 100, y + h + 20, 34, ['#3a8a42', '#4aa04a'][i % 2], { lw: 3 });
    poly(c, [[-1500, 300], [2500, 300], [2500, 200], [-1500, 200]], '#a8483a', { lw: 5 });
  });
}

// ---------- chuva e frio ----------
export function chuva(c, x0, x1, y0, y1, t, k = 1, seed = 3) { if (k <= 0.01) return; const r = rng(seed); c.save(); c.globalAlpha = k; for (let i = 0; i < 160; i++) { const x = x0 + r() * (x1 - x0), v = 1400 + r() * 500, y = y0 + ((r() * (y1 - y0) + t * v) % (y1 - y0)); line(c, [[x, y], [x - 8, y + 40]], 'rgba(200,220,255,0.8)', 3); } c.restore(); }
export function nuvemChuva(c, x, y, s, t) { cloud(c, x, y, s, '#5a6070', { stroke: OUT, seed: 7 }); cloud(c, x + 40 * s, y - 30 * s, s * 0.7, '#6a7080', { stroke: null, seed: 3 }); }
export function respingoChao(c, x0, x1, y, t, k = 1) { if (k <= 0.01) return; const r = rng(4); for (let i = 0; i < 20; i++) { const x = x0 + r() * (x1 - x0), u = (t * 3 + r()) % 1; c.save(); c.globalAlpha = k * (1 - u); ellipse(c, x, y + r() * 30, 8 + u * 18, 3 + u * 5, null, { stroke: 'rgba(220,235,255,0.9)', lw: 2 }); c.restore(); } }

// ---------- caixa de supermercado (trabalho da mãe) ----------
export function mercado(st, t, { extra = null, desf = 1 } = {}) {
  camadaDesf(st, 0.8, 5 * desf, c => {
    vgrad(c, -1500, 0, 4000, CHAO, [[0, '#e8eef2'], [1, '#d8dee2']]);
    const cores = ['#e2473a', '#f4c430', '#35a868', '#2f7fe0', '#f07a2a', '#8a5ad8'];
    for (let g = 0; g < 6; g++) { const gx = -1300 + g * 520; rrect(c, gx, 700, 440, 900, 6, '#c8ccd2', { lw: 5 }); for (let r = 0; r < 5; r++) { rrect(c, gx + 10, 760 + r * 170, 420, 12, 3, '#9aa0a8', { stroke: null }); for (let k = 0; k < 7; k++) rrect(c, gx + 20 + k * 58, 690 + r * 170, 48, 70, 4, cores[(g + r + k) % 6], { lw: 3 }); } }
    for (let k = 0; k < 6; k++) { rrect(c, -1500 + k * 700, 300, 400, 30, 10, '#ffffff', { stroke: null, alpha: 0.9 }); glow(c, -1300 + k * 700, 330, 300, '#ffffff', 0.4); }
  });
  st.mundo(c => {
    vgrad(c, -1500, CHAO, 4000, 600, [[0, '#d8d4cc'], [1, '#b8b4ac']]);
    for (let x = -1500; x < 2500; x += 160) line(c, [[x, CHAO], [x + (x - 540) * 0.5, CHAO + 500]], 'rgba(0,0,0,0.08)', 3);
    extra?.(c);
  });
}
export function balcaoCaixa(c, x, y, t, vel = 1) {
  rrect(c, x - 420, y - 330, 840, 330, 10, '#3a3a48', { lw: 5 });
  rrect(c, x - 440, y - 350, 880, 30, 8, '#5a5a68', { lw: 4 });
  rrect(c, x - 400, y - 362, 520, 16, 6, '#1e1e24', { stroke: null });
  const cores = ['#e2473a', '#f4c430', '#35a868', '#2f7fe0'];
  for (let k = 0; k < 4; k++) { const px = x - 380 + ((k * 140 + t * 120 * vel) % 520); rrect(c, px, y - 420, 70, 60, 6, cores[k], { lw: 3 }); }
  rrect(c, x + 180, y - 480, 200, 130, 8, '#2a2a34', { lw: 4 }); rrect(c, x + 196, y - 466, 168, 70, 4, '#4ad8a0', { stroke: null, alpha: 0.8 });
  line(c, [[x + 280, y - 350], [x + 280, y - 520]], '#8a8a92', 6); circle(c, x + 280, y - 540, 26, '#f4c430', { lw: 4 });
}

// ---------- objetos ----------
export const controleMao = () => (c, side) => { c.save(); c.rotate(-0.3 * side); rrect(c, -14, -70, 28, 84, 10, '#2a2a34', { lw: 3 }); circle(c, 0, -52, 6, '#e2473a', { stroke: null }); for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) circle(c, -6 + j * 12, -30 + k * 14, 3.5, '#c8c8d0', { stroke: null }); c.restore(); };
export const blusaMao = (cor = '#7a5ab8') => (c, side) => { c.save(); c.translate(side * 10, -20); rrect(c, -50, -30, 100, 60, 14, cor, { lw: 4 }); line(c, [[-40, 0], [40, 0]], mix(cor, '#000', 0.25), 4); line(c, [[-30, -30], [-46, 30]], mix(cor, '#000', 0.25), 3); c.restore(); };
export const vasoMao = () => (c) => { c.save(); c.translate(0, -10); vasoFlor(c, 0, 60, 0.8); c.restore(); };
export const cacosMao = () => (c) => { cacos(c, 0, -20, 1.1); };
export const colherMao = () => (c, side) => { c.save(); c.rotate(-0.6 * side); line(c, [[0, 0], [0, -70]], '#c8c8d0', 6); ellipse(c, 0, -80, 12, 16, '#c8c8d0', { lw: 3 }); c.restore(); };
export const pratoMaoM = (s = 1) => (c) => { c.save(); c.translate(0, -16); c.scale(s, s); pratoCheio(c, 0, 0, 1); c.restore(); };
// prato com montanha de comida (arroz, feijão, carne, salada)
export function pratoCheio(c, x, y, k = 1) {
  c.save(); c.translate(x, y);
  ellipse(c, 0, 0, 150, 34, '#f6f2ea', { lw: 5 }); ellipse(c, 0, -4, 110, 22, '#e8e2d6', { stroke: null });
  const h = 60 + 160 * k;
  shape(c, cc => { cc.moveTo(-120, -6); cc.quadraticCurveTo(-90, -h * 0.9, 0, -h); cc.quadraticCurveTo(90, -h * 0.9, 120, -6); cc.closePath(); }, '#fbf7ef', { lw: 4 });   // arroz
  for (let i = 0; i < 18; i++) ellipse(c, -80 + (i * 37) % 160, -10 - ((i * 53) % Math.max(10, h - 30)), 5, 3, '#e8e2d0', { stroke: null });
  shape(c, cc => { cc.moveTo(-110, -6); cc.quadraticCurveTo(-60, -h * 0.55, 10, -h * 0.4); cc.quadraticCurveTo(-20, -10, -110, -6); cc.closePath(); }, '#5a2e1a', { lw: 4 });   // feijão
  rrect(c, 20, -h * 0.55, 90, 50, 18, '#8a4a24', { lw: 4 });   // bife
  for (const [dx, dy, cor] of [[60, -h * 0.75, '#4aa04a'], [-30, -h * 0.85, '#e2473a'], [90, -30, '#f4a030']]) circle(c, dx, dy, 16, cor, { lw: 3 });
  c.restore();
}
export function vapor(c, x, y, t, k = 1) { for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = 0.45 * k * (1 - u); circle(c, x + Math.sin(t * 2 + i) * 16 + (i - 1) * 30, y - u * 140, 14 + u * 16, '#ffffff', { stroke: null }); c.restore(); } }
export function caderno(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -90, -12, 180, 24, 4, '#fbf7ef', { lw: 3 }); for (let k = 0; k < 4; k++) line(c, [[-70, -4 + k * 4], [60 - k * 10, -4 + k * 4]], '#8aa0c8', 2); rrect(c, -96, -16, 10, 32, 3, '#2f7fe0', { lw: 2 }); c.restore(); }
export const sacolaMao = (cor = '#f4f0e6') => (c) => { line(c, [[-14, 0], [-20, 40]], '#c8c0b0', 4); line(c, [[14, 0], [20, 40]], '#c8c0b0', 4); shape(c, cc => { cc.moveTo(-40, 36); cc.lineTo(40, 36); cc.lineTo(34, 130); cc.lineTo(-34, 130); cc.closePath(); }, cor, { lw: 4 }); circle(c, -10, 30, 14, '#35a868', { lw: 3 }); rrect(c, 4, 10, 24, 40, 4, '#e2473a', { lw: 3 }); };
export const bolsaMae = () => (c) => { line(c, [[0, 0], [-10, 40]], '#5a3a2a', 4); line(c, [[0, 0], [14, 40]], '#5a3a2a', 4); rrect(c, -34, 36, 68, 52, 12, '#a85a3a', { lw: 4 }); };
export function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }
export function luz(st, x, y, r, cor, k = 1) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
export function memoria(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.35 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.45 * a; c.fillStyle = '#ffb060'; c.fillRect(0, 0, W, H); c.restore(); }
