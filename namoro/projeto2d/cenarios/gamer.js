// AMIGOS DE TELA — quarto gamer à noite, mundo de jogo multiplayer original (ilhas, fogueira do ponto de encontro,
// precipício, slime chefão), HUD sem texto (marcadores, lista de amigos com bolinhas de status, balões com ícones).
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, star5 } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
export { relogio } from './proximo.js';
export { camadaDesf };
const W = 1080, H = 1920;
const mix3 = (arr, h) => { const i = clamp(Math.floor(h), 0, arr.length - 2), u = clamp(h - i); return mix(arr[i], arr[i + 1], u); };
const hash = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const scr = (st, fn, p = 1) => st.camada(p, c => { c.save(); c.globalCompositeOperation = 'screen'; fn(c); c.restore(); });

// ======================================================================
// MUNDO DO JOGO
// ======================================================================
export const GJ = 1600, PE = 540, BORDA = 1760, OUTRO = 2180;
// h: 0 dia, 1 pôr do sol, 2 madrugada | v: 0 vivo, 1 vazio/abandonado
export function ceuJogo(c, t, h = 0, v = 0) {
  const topo = mix3(['#4aa8f0', '#6a5ab8', '#0c1030'], h), meio = mix3(['#8fd4ff', '#ff9a6a', '#1e2456'], h), baixo = mix3(['#d8f4ff', '#ffd08a', '#3a3a72'], h);
  vgrad(c, -3000, -1200, 9000, 4200, [[0, mix(topo, '#6a7488', v * 0.6)], [0.55, mix(meio, '#8a8e9a', v * 0.6)], [1, mix(baixo, '#a8a8b0', v * 0.6)]]);
  // estrelas
  const ea = sstep(1.2, 1.9, h);
  if (ea > 0) for (let i = 0; i < 160; i++) { const x = -1500 + hash(i) * 4200, y = -600 + hash(i + 50) * 1700, k = 0.5 + 0.5 * Math.sin(t * 2 + i); circle(c, x, y, 2 + hash(i + 9) * 3, '#ffffff', { stroke: null, alpha: ea * (0.4 + 0.6 * k) }); }
  // sol desce, lua sobe
  const sy = lerp(300, 1250, clamp(h / 1.3)), sa = 1 - sstep(1.1, 1.5, h);
  if (sa > 0) { glow(c, 760, sy, 700, h > 0.5 ? '#ffb070' : '#fff6c8', 0.6 * sa); circle(c, 760, sy, 120, h > 0.5 ? '#ffd890' : '#fff8d8', { stroke: null, alpha: sa }); }
  const la = sstep(1.4, 2, h); if (la > 0) { glow(c, 300, 260, 420, '#c8d8ff', 0.35 * la); circle(c, 300, 260, 80, '#eef2ff', { stroke: null, alpha: la }); circle(c, 330, 245, 72, topo, { stroke: null, alpha: la }); }
  // nuvens fofas que andam
  for (let i = 0; i < 7; i++) {
    const x = ((i * 520 + t * (14 + i * 3)) % 3600) - 1400, y = 160 + hash(i + 3) * 700, s = 0.7 + hash(i) * 0.8;
    const cor = mix3(['#ffffff', '#ffc8b0', '#3a4070'], h);
    for (const [dx, dy, r] of [[0, 0, 80], [80, -30, 100], [170, 0, 80], [90, 30, 70]]) circle(c, x + dx * s, y + dy * s, r * s, mix(cor, '#9a9aa4', v * 0.5), { stroke: null, alpha: 0.85 });
  }
}
// ilhas flutuantes distantes com cachoeiras
export function ilhasLonge(c, t, h = 0, v = 0) {
  const verde = mix(mix3(['#6ad070', '#c88a6a', '#2a4060'], h), '#8a9098', v * 0.6), pedra = mix(mix3(['#9a7a6a', '#8a5a5a', '#22263e'], h), '#6a6a72', v * 0.5);
  for (const [x, y, s] of [[-300, 900, 0.8], [260, 620, 0.55], [980, 780, 1], [1500, 560, 0.6], [1900, 960, 0.9]]) {
    const b = Math.sin(t * 0.6 + x) * 12;
    c.save(); c.translate(x, y + b); c.scale(s, s);
    poly(c, [[-220, 0], [220, 0], [140, 90], [60, 260], [0, 330], [-50, 230], [-150, 100]], pedra, { stroke: null });
    rrect(c, -230, -30, 460, 50, 24, verde, { stroke: null });
    for (const [tx, th] of [[-120, 150], [-40, 210], [90, 170]]) { rrect(c, tx - 10, -30 - th * 0.5, 20, th * 0.5, 4, pedra, { stroke: null }); circle(c, tx, -30 - th * 0.6, th * 0.32, mix(verde, '#000000', 0.12), { stroke: null }); }
    if (x % 2 === 0 || s > 0.8) { const k = (t * 1.5) % 1; rrect(c, 150, 0, 30, 360, 10, mix3(['#bfeaff', '#ffd8c0', '#4a5a8a'], h), { stroke: null, alpha: 0.7 }); for (let i = 0; i < 4; i++) line(c, [[158, ((k + i / 4) % 1) * 340], [158, ((k + i / 4) % 1) * 340 + 40]], '#ffffff', 4, 0.6); }
    c.restore();
  }
}
// montanhas em degraus (cara de jogo)
export function montanhas(c, t, h = 0, v = 0) {
  for (const [y0, cor0, seed] of [[1250, ['#7ab8d8', '#b87a8a', '#1e2848'], 3], [1400, ['#5aa88a', '#a8604a', '#18203a'], 7]]) {
    const cor = mix(mix3(cor0, h), '#7a7e8a', v * 0.6); const pts = [[-1800, 1900]]; let y = y0;
    for (let x = -1800; x <= 3400; x += 80) { y = y0 - 260 * Math.abs(Math.sin(x * 0.0021 + seed)) - 120 * hash(Math.floor(x / 80) + seed) ; pts.push([x, y]); pts.push([x + 80, y]); }
    pts.push([3400, 1900]); poly(c, pts, cor, { stroke: null });
  }
}
export function arvoreBloco(c, x, y, s, t, h = 0, v = 0, cor = '#3ab84a') {
  const folha = mix(mix3([cor, '#d8784a', '#1e4a3a'], h), '#7a8070', v * 0.6), tronco = mix(mix3(['#8a5a3a', '#7a4a3a', '#2a2030'], h), '#5a5a60', v * 0.4);
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -22, -200, 44, 200, 6, tronco, { lw: 5 });
  const sw = Math.sin(t * 1.2 + x) * 6;
  for (const [dx, dy, w] of [[-90, -330, 180], [-130, -260, 120], [10, -270, 130], [-60, -420, 130]]) rrect(c, dx + sw, dy, w, w * 0.8, 14, folha, { lw: 5 });
  rrect(c, -50 + sw, -400, 50, 30, 8, mix(folha, '#ffffff', 0.25), { stroke: null });
  c.restore();
}
// fogueira animada (acesa 0..1); quando apagada solta só fumacinha
export function fogueira(c, x, y, t, acesa = 1) {
  for (const a of [-0.4, 0.4, 0]) { c.save(); c.translate(x, y - 14); c.rotate(a); rrect(c, -70, -12, 140, 24, 10, acesa > 0.2 ? '#7a4a2a' : '#4a4040', { lw: 5 }); c.restore(); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ellipse(c, x + Math.cos(a) * 92, y + Math.sin(a) * 14, 22, 14, '#8a8a92', { lw: 4 }); }
  if (acesa > 0.02) {
    c.save(); c.globalAlpha *= acesa;
    glow(c, x, y - 80, 420, '#ff9a40', 0.55);
    for (const [cor, s] of [['#ff6a2a', 1], ['#ffb43a', 0.7], ['#fff2a0', 0.4]]) shape(c, cc => { const f = Math.sin(t * 9) * 10, f2 = Math.cos(t * 7) * 8; cc.moveTo(x - 60 * s, y - 20); cc.quadraticCurveTo(x - 70 * s + f2, y - 110 * s, x - 10 * s + f, y - 200 * s); cc.quadraticCurveTo(x + 10 * s, y - 120 * s, x + 26 * s + f2, y - 160 * s); cc.quadraticCurveTo(x + 70 * s, y - 90 * s, x + 60 * s, y - 20); cc.closePath(); }, cor, { stroke: null });
    for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1; circle(c, x + Math.sin(i * 3 + t * 2) * 40 * k, y - 120 - k * 300, 6 * (1 - k), '#ffd070', { stroke: null, alpha: 1 - k }); }
    c.restore();
  }
  if (acesa < 0.6) for (let i = 0; i < 4; i++) { const k = (t * 0.25 + i / 4) % 1; circle(c, x + Math.sin(t + i * 2) * 30 * k, y - 40 - k * 260, 20 + 40 * k, '#9a9aa4', { stroke: null, alpha: 0.35 * (1 - k) * (1 - acesa) }); }
}
// estandarte com emblema (escudo + estrela, sem texto)
export function estandarte(c, x, y, t, v = 0) {
  line(c, [[x, y], [x, y - 460]], '#5a3a2a', 12);
  const cor = mix('#e2473a', '#7a6a6a', v * 0.7), f = Math.sin(t * 3) * 14 * (1 - v * 0.7);
  shape(c, cc => { cc.moveTo(x, y - 450); cc.quadraticCurveTo(x + 90, y - 460 + f, x + 180, y - 440); cc.lineTo(x + 170 + f * 0.5, y - 250); cc.lineTo(x + 90, y - 290 + f); cc.lineTo(x, y - 260); cc.closePath(); }, cor);
  shape(c, cc => { cc.moveTo(x + 60, y - 410); cc.lineTo(x + 130, y - 410); cc.lineTo(x + 128, y - 350); cc.quadraticCurveTo(x + 95, y - 315, x + 62, y - 350); cc.closePath(); }, mix('#f4c430', '#9a9a8a', v * 0.6), { lw: 4 });
  star5(c, x + 95, y - 372, 18, '#ffffff', { stroke: null });
}
export function barraca(c, x, y, v = 0) { poly(c, [[x - 150, y], [x, y - 220], [x + 150, y]], mix('#3a8ad8', '#6a6e7a', v * 0.6), { lw: 5 }); poly(c, [[x - 40, y], [x, y - 150], [x + 40, y]], '#1a2030', { lw: 4 }); line(c, [[x, y - 220], [x, y - 260]], '#5a3a2a', 6); }
export function tronco(c, x, y, w = 200) { rrect(c, x - w / 2, y - 50, w, 50, 24, '#9a6a42', { lw: 5 }); ellipse(c, x + w / 2 - 6, y - 25, 18, 24, '#d8a870', { lw: 4 }); line(c, [[x - w / 2 + 30, y - 32], [x + w / 2 - 50, y - 32]], '#7a4a2a', 3); }
export function moeda(c, x, y, t, s = 1) { const k = Math.abs(Math.cos(t * 4 + x)); ellipse(c, x, y + Math.sin(t * 3 + x) * 10, 26 * s * Math.max(0.15, k), 26 * s, '#f4c430', { lw: 4 }); glow(c, x, y, 60 * s, '#ffe070', 0.4); }
export function cristal(c, x, y, t, cor = '#7ae8ff', s = 1) { const b = Math.sin(t * 2 + x) * 14; c.save(); c.translate(x, y + b); c.scale(s, s); glow(c, 0, 0, 160, cor, 0.5); poly(c, [[0, -70], [36, 0], [0, 70], [-36, 0]], cor, { lw: 5 }); poly(c, [[0, -70], [12, 0], [0, 70], [-8, 0]], '#ffffff', { stroke: null, alpha: 0.4 }); c.restore(); }
// chão em blocos (grama + terra), com o vão do precipício entre BORDA e OUTRO
export function chaoJogo(c, t, { h = 0, v = 0, x0 = -1600, x1 = 3800, vao = true, mato = 0 } = {}) {
  const grama = mix(mix3(['#5ad05a', '#c8a050', '#2a5a4a'], h), '#7a8a78', v * 0.55), grama2 = mix(grama, '#000000', 0.18);
  const terra = mix(mix3(['#b8784a', '#9a5a3a', '#2e2434'], h), '#6a6062', v * 0.5), terra2 = mix(terra, '#000000', 0.2);
  const trechos = vao ? [[x0, BORDA], [OUTRO, x1]] : [[x0, x1]];
  for (const [a, b] of trechos) {
    rrect(c, a, GJ, b - a, 900, 0, terra, { lw: 6 });
    for (let x = Math.ceil(a / 100) * 100; x < b; x += 100) for (let y = GJ + 60; y < GJ + 900; y += 100) { rrect(c, x + 6, y + 6, 88, 88, 6, ((x / 100 + y / 100) % 2) ? terra2 : terra, { stroke: null, alpha: 0.7 }); if (hash(x * 3 + y) > 0.75) rrect(c, x + 30, y + 30, 18, 18, 3, '#8a8a92', { stroke: null, alpha: 0.6 }); }
    rrect(c, a, GJ - 14, b - a, 74, 10, grama, { lw: 6 });
    for (let x = a + 20; x < b - 20; x += 50) poly(c, [[x, GJ + 58], [x + 25, GJ + 86], [x + 50, GJ + 58]], grama2, { stroke: null });
    for (let x = a + 30; x < b; x += 36) { const sw = Math.sin(t * 2 + x * 0.05) * 5, hh = 18 + hash(x) * 22 + mato * 50 * hash(x + 7); line(c, [[x, GJ - 10], [x + sw, GJ - 10 - hh]], grama2, 5); }
  }
  if (vao) for (const [x, s] of [[BORDA + 120, 1], [BORDA + 280, 0.6]]) { const b = Math.sin(t * 1.4 + x) * 16; rrect(c, x - 50 * s, GJ + 160 + b, 100 * s, 70 * s, 10, terra, { lw: 5 }); rrect(c, x - 50 * s, GJ + 150 + b, 100 * s, 24 * s, 8, grama, { lw: 4 }); }
}
// ponto de encontro: fogueira, troncos, barraca, estandarte, árvores, cristais e moedas
export function pontoEncontro(c, t, { h = 0, v = 0, fogo = 1 } = {}) {
  arvoreBloco(c, PE + 420, GJ, 1.25, t, h, v); arvoreBloco(c, PE - 470, GJ, 1.05, t, h, v, '#4ac85a');
  barraca(c, PE + 230, GJ - 4, v); estandarte(c, PE - 260, GJ, t, v);
  tronco(c, PE - 200, GJ + 6, 190); tronco(c, PE + 190, GJ + 10, 170);
  fogueira(c, PE, GJ + 4, t, fogo);
  if (v < 0.5) { for (const [x, y] of [[PE - 620, GJ - 260], [PE + 700, GJ - 330], [PE + 980, GJ - 220]]) moeda(c, x, y, t); cristal(c, PE + 1050, GJ - 520, t, '#ff8ae0', 0.8); }
  for (const [x, cor] of [[PE - 760, '#ff6a8a'], [PE - 330, '#ffd04a'], [PE + 600, '#8a7aff'], [PE + 860, '#ff6a8a']]) { line(c, [[x, GJ - 8], [x, GJ - 50]], '#3a8a3a', 5); circle(c, x, GJ - 58, 14, mix(cor, '#8a8a90', v * 0.7), { lw: 4 }); }
}
// HUD/Efeitos do mundo: lanterninhas e vagalumes à noite
export function vagalumes(c, t, a = 1, cx = PE, cy = GJ - 400) { if (a <= 0) return; for (let i = 0; i < 18; i++) { const x = cx + Math.sin(t * 0.5 + i * 2.3) * 700, y = cy + Math.cos(t * 0.4 + i * 1.7) * 300; glow(c, x, y, 30, '#d8ff8a', 0.6 * a * (0.5 + 0.5 * Math.sin(t * 3 + i))); circle(c, x, y, 4, '#f8ffd0', { stroke: null, alpha: a }); } }
// cena completa do jogo em camadas com parallax
export function jogo(st, t, { h = 0, v = 0, desf = 1, fogo = 1, extra = null, frente = null, vao = true, mato = 0, tom = null } = {}) {
  st.camada(0.04, c => ceuJogo(c, t, h, v));
  camadaDesf(st, 0.25, 2.2 * desf, c => ilhasLonge(c, t, h, v));
  camadaDesf(st, 0.5, 1.4 * desf, c => montanhas(c, t, h, v));
  st.mundo(c => {
    chaoJogo(c, t, { h, v, vao, mato }); pontoEncontro(c, t, { h, v, fogo });
    arvoreBloco(c, OUTRO + 400, GJ, 1.1, t, h, v); cristal(c, OUTRO + 200, GJ - 420, t, '#7ae8ff', 0.9);
    vagalumes(c, t, sstep(1.3, 2, h) * (1 - v));
    extra?.(c);
  });
  if (h > 1) st.camada(0, c => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = mix('#ffffff', '#5a62a8', sstep(1, 2, h) * 0.55); c.fillRect(0, 0, W, H); c.restore(); });
  if (fogo > 0.1 && h > 1) scr(st, c => glow(c, PE, GJ - 120, 900, '#ff9a40', 0.32 * fogo * sstep(1, 2, h)));
  if (v > 0) st.camada(0, c => { c.save(); c.globalAlpha = 0.18 * v; c.fillStyle = '#9aa0b0'; c.fillRect(0, 0, W, H); c.restore(); });
  if (tom) st.camada(0, c => { c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.6; c.fillStyle = tom; c.fillRect(0, 0, W, H); c.restore(); });
  if (frente) camadaDesf(st, 1.35, 7, frente);
}
// a mesma cena desenhada dentro de um retângulo (tela do monitor)
export function telaJogo(c, x, y, w, h, t, { hh = 0, v = 0, fogo = 1, extra = null, cx = PE, cy = GJ - 320, z = 1, hud = null } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.translate(x + w / 2, y + h / 2); const k = w / 1300 * z; c.scale(k, k); c.translate(-cx, -cy);
  ceuJogo(c, t, hh, v); ilhasLonge(c, t, hh, v); montanhas(c, t, hh, v); chaoJogo(c, t, { h: hh, v }); pontoEncontro(c, t, { h: hh, v, fogo }); vagalumes(c, t, sstep(1.3, 2, hh) * (1 - v)); extra?.(c);
  if (hh > 1) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = mix('#ffffff', '#5a62a8', sstep(1, 2, hh) * 0.55); c.fillRect(-3000, -2000, 9000, 6000); c.restore(); }
  c.restore();
  if (hud) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); hud(c, x, y, w, h); c.restore(); }
}

// ======================================================================
// SLIME CHEFÃO e ESPADA
// ======================================================================
export function slime(c, x, y, s, t, { cor = '#8a4ad8', raiva = 1, hit = 0, vida = 1 } = {}) {
  const sq = Math.sin(t * 5) * 0.06, hk = hit * Math.sin(t * 60) * 10;
  c.save(); c.translate(x + hk, y); c.scale(s * (1 + sq), s * (1 - sq));
  glow(c, 0, -160, 380, cor, 0.35);
  shape(c, cc => { cc.moveTo(-230, 0); cc.quadraticCurveTo(-250, -300, 0, -330); cc.quadraticCurveTo(250, -300, 230, 0); cc.closePath(); }, hit > 0.5 ? '#ffffff' : cor, { lw: 7 });
  ellipse(c, -90, -230, 50, 26, '#ffffff', { stroke: null, alpha: 0.35 }, -0.4);
  for (const sx of [-1, 1]) { ellipse(c, sx * 70, -170, 40, 50, '#ffffff', { lw: 5 }); circle(c, sx * 62, -160, 20, '#1a1020', { stroke: null }); line(c, [[sx * 120, -240], [sx * 30, -210 + raiva * 10]], '#1a1020', 10); }
  shape(c, cc => { cc.moveTo(-70, -80); cc.quadraticCurveTo(0, -110, 70, -80); cc.lineTo(50, -60); cc.lineTo(30, -80); cc.lineTo(10, -60); cc.lineTo(-10, -80); cc.lineTo(-30, -60); cc.lineTo(-50, -80); cc.closePath(); }, '#2a1030', { lw: 4 });
  poly(c, [[-60, -320], [-30, -400], [0, -330], [30, -410], [60, -320]], '#f4c430', { lw: 5 });
  c.restore();
  // barra de vida do chefão
  rrect(c, x - 200 * s, y - 420 * s, 400 * s, 26 * s, 10, '#2a1a24', { lw: 4 }); rrect(c, x - 196 * s, y - 416 * s, 392 * s * clamp(vida), 18 * s, 8, '#ff4a5a', { stroke: null });
}
export const espadaMao = (ang = -0.6, brilho = 0) => (c, side) => { c.save(); c.rotate(ang * side); rrect(c, -8, -10, 16, 40, 4, '#6a3a2a', { lw: 3 }); rrect(c, -30, -18, 60, 14, 5, '#f4c430', { lw: 3 }); poly(c, [[-12, -18], [12, -18], [10, -170], [0, -196], [-10, -170]], '#e8f2ff', { lw: 4 }); if (brilho > 0) glow(c, 0, -110, 120, '#bfe8ff', 0.6 * brilho); c.restore(); };
export const varinhaMao = () => (c, side) => { c.save(); c.rotate(-0.4 * side); rrect(c, -6, -130, 12, 140, 5, '#7a4a2a', { lw: 3 }); star5(c, 0, -142, 20, '#ffe070', { lw: 3 }); glow(c, 0, -142, 60, '#ffe070', 0.6); c.restore(); };
export const blocoMao = (cor = '#c8783a') => (c) => { rrect(c, -30, -50, 60, 60, 6, cor, { lw: 4 }); rrect(c, -30, -50, 60, 18, 6, '#5ad05a', { lw: 3 }); };
// casinha de blocos que vai sendo construída (k 0..1)
export function construcao(c, x, y, k, t) {
  const blocos = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) if (!(r < 2 && i === 2)) blocos.push([x - 250 + i * 100, y - 100 - r * 100, r]);
  for (let i = 0; i < 4; i++) blocos.push([x - 200 + i * 100, y - 500, 4]); blocos.push([x - 100, y - 600, 5]); blocos.push([x, y - 600, 5]);
  const n = Math.floor(k * blocos.length), f = k * blocos.length - n;
  blocos.slice(0, n + 1).forEach(([bx, by, r], i) => { const u = i < n ? 1 : f, dy = (1 - u) * -120; c.save(); c.globalAlpha *= u; rrect(c, bx + 4, by + dy, 92, 92, 8, r >= 4 ? '#d84a3a' : (r % 2 ? '#c89a5a' : '#b8844a'), { lw: 5 }); if (r < 4) line(c, [[bx + 14, by + dy + 46], [bx + 82, by + dy + 46]], 'rgba(0,0,0,0.2)', 4); c.restore(); if (i === n && u < 1) for (let s = 0; s < 4; s++) sparkle(c, bx + 50 + Math.cos(s * 1.6) * 70 * u, by + 46 + Math.sin(s * 1.6) * 70 * u, 12, '#fff2a0', 1 - u); });
  if (k > 0.98) { rrect(c, x - 40, y - 200, 80, 120, 0, '#4a2a1a', { lw: 4 }); glow(c, x, y - 300, 300, '#ffe0a0', 0.3); }
}

// ======================================================================
// HUD (sem texto)
// ======================================================================
export function marcador(c, x, y, cor, t, a = 1) { if (a <= 0) return; const b = Math.sin(t * 4) * 8; c.save(); c.globalAlpha *= a; glow(c, x, y + b - 10, 60, cor, 0.5); poly(c, [[x - 24, y + b - 34], [x + 24, y + b - 34], [x, y + b]], cor, { lw: 5 }); c.restore(); }
export function barraVida(c, x, y, k, cor = '#5ad05a', a = 1) { c.save(); c.globalAlpha *= a; rrect(c, x - 70, y, 140, 18, 8, '#1a1a24', { lw: 3 }); rrect(c, x - 66, y + 3, 132 * clamp(k), 12, 6, cor, { stroke: null }); c.restore(); }
// ícones desenhados (sem letras)
export function icone(c, tipo, x, y, s = 1, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tipo === 'oi') { circle(c, 0, 6, 26, '#fbf7ef', { lw: 4 }); for (let i = 0; i < 4; i++) rrect(c, -22 + i * 14, -36 + Math.abs(i - 1.5) * 6, 11, 34, 5, '#fbf7ef', { lw: 3 }); c.save(); c.rotate(Math.sin(t * 10) * 0.3); line(c, [[34, -30], [44, -40]], '#3a8ad8', 4); line(c, [[38, -14], [52, -16]], '#3a8ad8', 4); c.restore(); }
  else if (tipo === 'riso') { circle(c, 0, 0, 36, '#ffd04a', { lw: 4 }); for (const sx of [-1, 1]) line(c, [[sx * 20, -10], [sx * 10, -4], [sx * 20, 2]], '#2a1a10', 4); shape(c, cc => { cc.moveTo(-20, 8); cc.quadraticCurveTo(0, 36, 20, 8); cc.closePath(); }, '#b3262f', { lw: 3 }); for (const sx of [-1, 1]) shape(c, cc => { cc.moveTo(sx * 30, -4); cc.quadraticCurveTo(sx * 44, 10, sx * 34, 18); cc.quadraticCurveTo(sx * 26, 10, sx * 30, -4); }, '#8fd8ff', { lw: 2 }); }
  else if (tipo === 'pergunta') { shape(c, cc => { cc.arc(0, -14, 20, Math.PI, Math.PI * 2.25); }, null, { stroke: '#fbf7ef', lw: 11 }); line(c, [[10, 2], [0, 10], [0, 18]], '#fbf7ef', 11); circle(c, 0, 36, 7, '#fbf7ef', { stroke: null }); }
  else if (tipo === 'controle') { rrect(c, -44, -22, 88, 46, 22, '#3a3a4a', { lw: 4 }); line(c, [[-26, 0], [-12, 0]], '#fbf7ef', 6); line(c, [[-19, -7], [-19, 7]], '#fbf7ef', 6); circle(c, 16, -4, 6, '#ff5a6a', { stroke: null }); circle(c, 28, 6, 6, '#5ad05a', { stroke: null }); }
  else if (tipo === 'coracao') shape(c, cc => { cc.moveTo(0, 30); cc.bezierCurveTo(-50, -4, -26, -44, 0, -18); cc.bezierCurveTo(26, -44, 50, -4, 0, 30); }, '#ff5a7a', { lw: 4 });
  else if (tipo === 'espada') { c.rotate(-0.7); poly(c, [[-6, 20], [6, 20], [5, -36], [0, -46], [-5, -36]], '#e8f2ff', { lw: 3 }); rrect(c, -18, 18, 36, 8, 3, '#f4c430', { lw: 2 }); rrect(c, -4, 26, 8, 16, 3, '#6a3a2a', { lw: 2 }); }
  else if (tipo === 'lua') { circle(c, 0, 0, 30, '#f4e4a0', { lw: 4 }); circle(c, 14, -10, 26, '#2a3060', { stroke: null }); }
  else if (tipo === 'zzz') { for (let i = 0; i < 3; i++) { const s2 = 0.6 + i * 0.25; line(c, [[-10 * s2 + i * 22, -i * 20 - 10 * s2], [10 * s2 + i * 22, -i * 20 - 10 * s2], [-10 * s2 + i * 22, -i * 20 + 10 * s2], [10 * s2 + i * 22, -i * 20 + 10 * s2]], '#fbf7ef', 5); } }
  c.restore();
}
// balão de chat do jogo com ícone (entra com pop)
export function balao(c, x, y, k, tipo, t, cor = '#ffffff', lado = 1) {
  if (k <= 0.01) return; const s = k < 1 ? 0.6 + 0.4 * Math.sin(k * Math.PI * 0.5) + 0.15 * Math.sin(k * Math.PI) : 1;
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 1.5);
  rrect(c, -80, -150, 160, 120, 34, 'rgba(20,24,40,0.82)', { stroke: cor, lw: 5 }); poly(c, [[-14 * lado, -32], [14 * lado, -32], [-24 * lado, 0]], 'rgba(20,24,40,0.82)', { stroke: null });
  icone(c, tipo, 0, -90, 1.05, t); c.restore();
}
// rosto mini de avatar para listas (círculo com cor do avatar)
export function rostinho(c, x, y, r, cor, on = 1, acessorio = null) {
  circle(c, x, y, r + 6, mix(cor, '#5a5a62', 1 - on), { stroke: null });
  circle(c, x, y + 2, r * 0.78, mix('#fbf7ef', '#9a9aa2', (1 - on) * 0.6), { lw: 3 });
  for (const s of [-1, 1]) circle(c, x + s * r * 0.26, y, r * 0.1, '#1a1a20', { stroke: null });
  if (on > 0.5) shape(c, cc => { cc.moveTo(x - r * 0.2, y + r * 0.25); cc.quadraticCurveTo(x, y + r * 0.42, x + r * 0.2, y + r * 0.25); }, null, { lw: 3 });
  else line(c, [[x - r * 0.16, y + r * 0.3], [x + r * 0.16, y + r * 0.3]], '#1a1a20', 3);
  acessorio?.(c, x, y, r);
}
// lista de amigos: cada linha = rostinho + barrinhas (nome) + bolinha de status (verde online / cinza offline)
export function listaAmigos(c, x, y, s, amigos, t, { destaque = -1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const n = amigos.length, hh = 110 + n * 130;
  rrect(c, -330, 0, 660, hh, 34, 'rgba(14,18,34,0.92)', { stroke: '#4a5a8a', lw: 5 });
  rrect(c, -330, 0, 660, 96, 34, '#26305a', { stroke: null }); rrect(c, -330, 60, 660, 36, 0, '#26305a', { stroke: null });
  circle(c, -260, 48, 22, '#fbf7ef', { stroke: null }); shape(c, cc => { cc.moveTo(-296, 90); cc.quadraticCurveTo(-260, 50, -224, 90); cc.closePath(); }, '#fbf7ef', { stroke: null });
  circle(c, -205, 34, 16, '#fbf7ef', { stroke: null, alpha: 0.6 });
  amigos.forEach((a, i) => {
    const yy = 160 + i * 130, on = clamp(a.on);
    if (i === destaque) rrect(c, -310, yy - 56, 620, 112, 22, 'rgba(255,255,255,0.08)', { stroke: null });
    rostinho(c, -240, yy, 40, a.cor, on, a.ac);
    rrect(c, -170, yy - 26, a.nome ?? 260, 22, 11, mix('#e8ecff', '#6a6e80', 1 - on), { stroke: null });
    rrect(c, -170, yy + 10, (a.nome ?? 260) * 0.55, 16, 8, mix('#8ad890', '#5a5e6e', 1 - on), { stroke: null, alpha: 0.8 });
    const dc = mix('#4ae06a', '#6a6e7a', 1 - on); if (on > 0.5) glow(c, 250, yy, 50, '#4ae06a', 0.5 * on); circle(c, 250, yy, 20, dc, { lw: 4 });
    if (on < 0.5) line(c, [[238, yy], [262, yy]], '#2a2c36', 5);
  });
  c.restore();
}
// mapa: duas cidades distantes ligadas por uma linha pontilhada (k: progresso)
export function mapa(c, x, y, w, k, t) {
  c.save(); c.translate(x, y); const s = w / 900; c.scale(s, s);
  rrect(c, -450, -560, 900, 1120, 40, '#1e3a5a', { lw: 6 });
  for (let i = 0; i < 10; i++) line(c, [[-450, -560 + i * 112], [450, -560 + i * 112]], 'rgba(255,255,255,0.05)', 3);
  shape(c, cc => { cc.moveTo(-200, -440); cc.bezierCurveTo(60, -520, 330, -380, 300, -160); cc.bezierCurveTo(380, 0, 260, 200, 160, 330); cc.bezierCurveTo(60, 470, -120, 480, -150, 330); cc.bezierCurveTo(-200, 180, -360, 100, -330, -80); cc.bezierCurveTo(-320, -250, -340, -380, -200, -440); cc.closePath(); }, '#4a9a6a', { lw: 6 });
  for (const [px, py, r] of [[-120, -200, 60], [140, 100, 80], [-40, 260, 50]]) circle(c, px, py, r, '#5aa878', { stroke: null, alpha: 0.6 });
  const A = [-170, -280], B = [180, 300];
  const u = clamp(k); for (let i = 0; i < 26; i++) { const q = i / 26; if (q > u) break; const px = lerp(A[0], B[0], q) - Math.sin(q * Math.PI) * 220, py = lerp(A[1], B[1], q); circle(c, px, py, 9, '#fff2c0', { stroke: null }); }
  for (const [[px, py], cor, d] of [[A, '#3a8ad8', 0], [B, '#f08a2a', 0.3]]) { const b = Math.sin(t * 4 + d * 9) * 8; glow(c, px, py, 120, cor, 0.5); shape(c, cc => { cc.moveTo(px, py + 4); cc.bezierCurveTo(px - 60, py - 60 + b, px - 44, py - 130 + b, px, py - 130 + b); cc.bezierCurveTo(px + 44, py - 130 + b, px + 60, py - 60 + b, px, py + 4); }, cor, { lw: 5 }); circle(c, px, py - 88 + b, 22, '#fbf7ef', { lw: 4 }); }
  c.restore();
}

// ======================================================================
// MUNDO REAL
// ======================================================================
export const QG = { chao: 1700, mesa: 1290, mon: [250, 840, 580, 330] };
// quarto escuro do jogador: mesa, monitor grande, teclado RGB, fita de LED, janela com a cidade à noite, relógio
export function quartoGamer(st, t, { tela = null, extra = null, frente = null, luzTela = 1, horas = 23, minutos = 40, led = 1, desf = 1, janela = 'cidade', parede = '#1a2036' } = {}) {
  camadaDesf(st, 0.85, 1.6 * desf, c => {
    vgrad(c, -1400, -400, 4000, 2200, [[0, mix(parede, '#000000', 0.3)], [1, parede]]);
    for (let x = -1400; x < 2600; x += 160) line(c, [[x, -400], [x, QG.chao]], 'rgba(0,0,0,0.12)', 4);
    // janela
    const [jx, jy, jw, jh] = [940, 360, 420, 560];
    rrect(c, jx - 14, jy - 14, jw + 28, jh + 28, 8, '#2a2e44', { lw: 5 });
    if (janela === 'cidade') { vgrad(c, jx, jy, jw, jh, [[0, '#0a0e28'], [1, '#26305a']]); for (let i = 0; i < 30; i++) circle(c, jx + hash(i) * jw, jy + hash(i + 4) * jh * 0.5, 2, '#ffffff', { stroke: null, alpha: 0.6 }); for (let i = 0; i < 7; i++) { const bx = jx + i * 64, bh = 160 + hash(i + 11) * 260; rrect(c, bx, jy + jh - bh, 58, bh, 0, '#141a34', { stroke: null }); for (let k = 0; k < 10; k++) if (hash(i * 13 + k) > 0.55) rrect(c, bx + 10 + (k % 3) * 16, jy + jh - bh + 20 + Math.floor(k / 3) * 30, 9, 14, 1, '#ffd88a', { stroke: null, alpha: 0.8 }); } }
    else { vgrad(c, jx, jy, jw, jh, [[0, '#101834'], [1, '#2a3a5a']]); for (let i = 0; i < 40; i++) circle(c, jx + hash(i + 2) * jw, jy + hash(i + 7) * jh * 0.6, 2, '#ffffff', { stroke: null, alpha: 0.7 }); poly(c, [[jx, jy + jh], [jx, jy + jh - 120], [jx + 140, jy + jh - 200], [jx + 300, jy + jh - 130], [jx + jw, jy + jh - 180], [jx + jw, jy + jh]], '#16243a', { stroke: null }); for (const k of [0.2, 0.6]) circle(c, jx + jw * k, jy + jh - 120, 6, '#ffd88a', { stroke: null }); }
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#2a2e44', 10); line(c, [[jx, jy + jh / 2], [jx + jw, jy + jh / 2]], '#2a2e44', 10);
    // pôsteres sem texto
    rrect(c, -300, 300, 300, 420, 6, '#2a2a4a', { lw: 5 }); circle(c, -150, 470, 80, '#f08a2a', { stroke: null, alpha: 0.85 }); poly(c, [[-270, 690], [-150, 520], [-30, 690]], '#3a8ad8', { stroke: null });
    rrect(c, 60, 260, 260, 200, 6, '#2a2a4a', { lw: 5 }); for (let i = 0; i < 4; i++) circle(c, 110 + i * 54, 360, 18, ['#5ad05a', '#ff5a6a', '#f4c430', '#3a8ad8'][i], { stroke: null });
    // prateleira com bonequinhos
    rrect(c, 420, 560, 360, 22, 4, '#3a3048', { lw: 4 }); for (const [x, cor] of [[460, '#f08a2a'], [540, '#3a8ad8'], [620, '#8a5cc7'], [700, '#5ad05a']]) { rrect(c, x - 16, 500, 32, 60, 8, cor, { lw: 3 }); circle(c, x, 488, 20, '#fbf7ef', { lw: 3 }); }
    // relógio analógico
    PXrel(c, 640, 410, 70, horas, minutos);
    // fita de LED na parede
    if (led > 0) for (let i = 0; i < 18; i++) { const x = -200 + i * 70, cor = ['#ff4ad8', '#4ac8ff', '#8a5aff'][Math.floor(i + t * 2) % 3]; circle(c, x, 760, 7, cor, { stroke: null, alpha: led }); glow(c, x, 760, 60, cor, 0.25 * led); }
  });
  st.mundo(c => {
    vgrad(c, -1400, QG.chao, 4000, 600, [[0, '#2a2236'], [1, '#1a1624']]);
    const y = QG.mesa;
    rrect(c, -360, y, 1400, 36, 6, '#2a2a36', { lw: 5 }); line(c, [[-300, y + 36], [-300, QG.chao]], '#1e1e28', 20); line(c, [[980, y + 36], [980, QG.chao]], '#1e1e28', 20);
    // gabinete com luzes
    rrect(c, 880, y - 300, 140, 300, 10, '#1e1e2a', { lw: 5 }); rrect(c, 896, y - 284, 108, 268, 6, '#141420', { stroke: null }); for (let i = 0; i < 3; i++) { const cor = ['#ff4ad8', '#4ac8ff', '#8a5aff'][(i + Math.floor(t * 2)) % 3]; circle(c, 950, y - 230 + i * 80, 30, null, { stroke: cor, lw: 5 }); glow(c, 950, y - 230 + i * 80, 60, cor, 0.3); }
    // monitor
    const [sx, sy, sw, sh] = QG.mon;
    rrect(c, sx + sw / 2 - 20, sy + sh, 40, y - sy - sh, 4, '#2a2a34', { lw: 4 }); rrect(c, sx + sw / 2 - 110, y - 16, 220, 18, 6, '#2a2a34', { lw: 4 });
    rrect(c, sx - 18, sy - 18, sw + 36, sh + 36, 14, '#111118', { lw: 6 });
    if (tela) tela(c, sx, sy, sw, sh); else { c.fillStyle = '#0a0a12'; c.fillRect(sx, sy, sw, sh); }
    ellipse(c, sx + sw * 0.25, sy + sh * 0.2, sw * 0.2, sh * 0.08, 'rgba(255,255,255,0.06)', { stroke: null }, -0.2);
    // teclado RGB e mouse
    poly(c, [[300, y + 2], [760, y + 2], [776, y - 30], [284, y - 30]], '#16161e', { lw: 5 });
    for (let i = 0; i < 12; i++) for (let r = 0; r < 2; r++) { const cor = ['#ff4ad8', '#4ac8ff', '#8a5aff', '#5affb0'][Math.floor(i / 3 + t * 1.5) % 4]; rrect(c, 296 + i * 38 + r * 8, y - 26 + r * 13, 30, 10, 3, cor, { stroke: null, alpha: 0.85 }); }
    ellipse(c, 840, y - 14, 26, 16, '#16161e', { lw: 4 }); line(c, [[828, y - 18], [852, y - 18]], '#4ac8ff', 3);
    // latinha e headset parado
    rrect(c, -120, y - 96, 54, 96, 10, '#3ad06a', { lw: 4 }); rrect(c, -120, y - 70, 54, 24, 0, '#1a1a20', { stroke: null });
    extra?.(c);
  });
  if (luzTela > 0) scr(st, c => { const [sx, sy, sw, sh] = QG.mon; glow(c, sx + sw / 2, sy + sh / 2, 900, '#6a9aff', 0.38 * luzTela); });
  if (frente) camadaDesf(st, 1.3, 8, frente);
}
import { relogio as PXrel } from './proximo.js';
// jogador de costas na cadeira gamer (cabeça + headset), x = centro, y = assento
export function costasGamer(c, x, y, s, t, { cab = '#1c140e', inclina = 0, fone = '#2a2a34' } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(inclina);
  rrect(c, -150, -520, 300, 560, 60, '#1e1e2a', { lw: 6 }); rrect(c, -110, -480, 220, 420, 40, '#e2473a', { stroke: null, alpha: 0.9 }); rrect(c, -70, -470, 140, 400, 30, '#1e1e2a', { stroke: null });
  rrect(c, -170, -40, 340, 60, 20, '#1e1e2a', { lw: 5 });
  const by = Math.sin(t * 1.3) * 3;
  shape(c, cc => { cc.moveTo(-120, -380); cc.quadraticCurveTo(0, -440, 120, -380); cc.lineTo(130, -300); cc.lineTo(-130, -300); cc.closePath(); }, '#2a2c34', { lw: 5 });
  circle(c, 0, -510 + by, 112, cab, { lw: 6 });
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.13); poly(c, [[Math.cos(a) * 100, -510 + by + Math.sin(a) * 100], [Math.cos(a + 0.1) * 140, -510 + by + Math.sin(a + 0.1) * 140], [Math.cos(a + 0.2) * 100, -510 + by + Math.sin(a + 0.2) * 100]], cab, { lw: 5 }); }
  shape(c, cc => { cc.arc(0, -510 + by, 126, Math.PI * 1.08, Math.PI * 1.92); }, null, { stroke: fone, lw: 22 });
  for (const sx of [-1, 1]) rrect(c, sx * 122 - 26, -560 + by, 52, 90, 20, fone, { lw: 5 });
  c.restore();
}
// fone de ouvido sobre a cabeça de um personagem (para o rosto de frente)
export function headset(c, P, cor = '#2a2a34', luz = '#4ac8ff') {
  const [hx, hy] = P.cabeca(), r = 74 * P.s * (P.d.cab || 1);
  c.save(); c.translate(hx, hy); c.rotate(P.lean + P.headTilt);
  shape(c, cc => { cc.arc(0, 0, r * 1.12, Math.PI * 1.05, Math.PI * 1.95); }, null, { stroke: cor, lw: 16 * P.s });
  for (const sx of [-1, 1]) { rrect(c, sx * r * 1.02 - 22 * P.s, -r * 0.15, 44 * P.s, 70 * P.s, 18 * P.s, cor, { lw: 4 }); circle(c, sx * r * 1.02, r * 0.18, 8 * P.s, luz, { stroke: null }); }
  line(c, [[-r * 1.02, r * 0.4], [-r * 0.6, r * 0.75], [-r * 0.3, r * 0.72]], cor, 7 * P.s); circle(c, -r * 0.28, r * 0.72, 9 * P.s, cor, { stroke: null });
  c.restore();
}
// fundo do quarto visto de frente (atrás do jogador): porta, cama desarrumada, varal de luzinhas — escuro
export function quartoFrente(st, t, { extra = null, frente = null, luzTela = 1, cor = '#6a9aff', desf = 1, parede = '#1a1e34', dia = 0 } = {}) {
  camadaDesf(st, 0.8, 3 * desf, c => {
    vgrad(c, -1400, -400, 4000, 2400, [[0, mix(mix(parede, '#000000', 0.3), '#c8a070', dia)], [1, mix(parede, '#e8c890', dia)]]);
    rrect(c, -200, 500, 360, 1200, 6, '#2a2438', { lw: 6 }); circle(c, 120, 1100, 14, '#c8a050', { lw: 3 });
    rrect(c, 700, 1180, 900, 140, 30, '#3a3a5a', { lw: 6 }); rrect(c, 700, 1100, 260, 110, 40, '#e8e4f0', { lw: 5, alpha: 0.85 }); shape(c, cc => { cc.moveTo(760, 1190); cc.quadraticCurveTo(1100, 1100, 1500, 1200); cc.lineTo(1500, 1320); cc.lineTo(760, 1320); cc.closePath(); }, '#5a4a8a', { lw: 5 });
    for (let i = 0; i < 14; i++) { const x = -300 + i * 120, y = 360 + Math.sin(i * 0.8) * 30, cor2 = ['#ffd88a', '#ff8ad8', '#8ad8ff'][i % 3]; circle(c, x, y, 9, cor2, { stroke: null }); glow(c, x, y, 50, cor2, 0.3); }
    rrect(c, 300, 300, 280, 380, 6, '#2a2a4a', { lw: 5 }); poly(c, [[340, 650], [440, 420], [540, 650]], '#8a5cc7', { stroke: null }); circle(c, 440, 380, 40, '#f4c430', { stroke: null });
  });
  st.mundo(c => { extra?.(c);
    rrect(c, -600, 1612, 2300, 700, 10, '#14141c', { lw: 6 }); line(c, [[-600, 1626], [1700, 1626]], '#2a2a3a', 6);
    poly(c, [[300, 1640], [780, 1640], [800, 1700], [280, 1700]], '#1a1a24', { lw: 4 });
    for (let i = 0; i < 12; i++) { const k = ['#ff4ad8', '#4ac8ff', '#8a5aff', '#5affb0'][Math.floor(i / 3 + t * 1.5) % 4]; rrect(c, 300 + i * 40, 1652, 32, 12, 3, k, { stroke: null, alpha: 0.8 }); rrect(c, 290 + i * 41, 1674, 33, 12, 3, k, { stroke: null, alpha: 0.6 }); }
    glow(c, 540, 1660, 300, '#8a5aff', 0.25); });
  if (luzTela > 0) scr(st, c => glow(c, 540, 1100, 800, cor, 0.32 * luzTela), 0);
  if (frente) camadaDesf(st, 1.3, 9, frente);
}
// parte de trás do monitor em primeiro plano (borda luminosa)
export function monitorCostas(c, x, y, w, h, cor = '#6a9aff') { glow(c, x + w / 2, y, w * 0.7, cor, 0.35); rrect(c, x, y, w, h, 20, '#0c0c14', { stroke: '#2a2a3a', lw: 6 }); }
// tela final com frase
export function frase(c, linhas, k, { y = 820, tam = 70, cor = '#fbf7ef' } = {}) {
  if (k <= 0.01) return; c.save(); c.globalAlpha = clamp(k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${tam}px "Inter", sans-serif`;
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 24;
  linhas.forEach((l, i) => { c.fillStyle = cor; c.fillText(l, 540, y + i * tam * 1.3 + (1 - clamp(k)) * 20); });
  c.restore();
}
