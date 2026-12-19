// "O pé virado" — calçada urbana ensolarada com visual 2.5D: camadas com paralaxe, desfoque de profundidade,
// luz quente de fim de tarde, sombras longas e chão em perspectiva.
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';

export const W = 1080, H = 1920;
export const PE = 1520;            // linha dos pés na calçada (mundo)
export const FUNDO = 1370, MEIO_FIO = 1700;
export const BURACO = 2600, BURACO2 = 9400;   // placas levantadas

// ---------- camada desfocada (profundidade de campo) ----------
let OFF = null;
function off(st) { if (!OFF || OFF.width !== st.canvas.width) { OFF = document.createElement('canvas'); OFF.width = st.canvas.width; OFF.height = st.canvas.height; } return OFF; }
export function camadaDesf(st, p, blur, fn) {
  if (blur <= 0.3) return st.camada(p, fn);
  const cv = off(st), x = cv.getContext('2d'), k = st.cam, z = 1 + (k.zoom - 1) * p;
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
  x.setTransform(st.scale, 0, 0, st.scale, 0, 0);
  x.save(); x.translate(W / 2 + k.shk[0] * 12, H / 2 + k.shk[1] * 12); x.rotate(k.rot * p + k.shk[0] * 0.004); x.scale(z, z);
  x.translate(-(540 + (k.x - 540) * p), -(960 + (k.y - 960) * p)); fn(x); x.restore();
  const c = st.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = `blur(${blur * st.scale}px)`; c.drawImage(cv, 0, 0); c.restore();
}

// ---------- céu com nuvens volumosas ----------
function nuvem3d(c, x, y, s, seed) {
  const r = rng(seed), b = [];
  for (let i = 0; i < 7; i++) { const u = i / 6; b.push([x + (u - 0.5) * s * 2.6 + (r() - 0.5) * s * 0.3, y - Math.sin(u * Math.PI) * s * 0.55 + (r() - 0.5) * s * 0.2, s * (0.4 + Math.sin(u * Math.PI) * 0.42 + r() * 0.12)]); }
  const draw = (dx, dy, k, col) => { c.fillStyle = col; c.beginPath(); for (const [bx, by, br] of b) { c.moveTo(bx + dx + br * k, by + dy); c.arc(bx + dx, by + dy, br * k, 0, TAU); } c.fill(); };
  draw(0, s * 0.12, 1, '#b9c9e2');           // base sombreada
  draw(-s * 0.06, -s * 0.02, 0.93, '#eef3fb');
  draw(-s * 0.12, -s * 0.1, 0.72, '#ffffff'); // topo iluminado
  c.save(); c.globalAlpha = 0.35; draw(s * 0.1, -s * 0.12, 0.45, '#fff2d6'); c.restore();
}
export function ceu(st, t, { sol = 1 } = {}) {
  st.camada(0.04, c => {
    vgrad(c, -3000, -2400, 9000, 4600, [[0, '#2f6fc8'], [0.45, '#5ea2e6'], [0.75, '#a9d2f2'], [1, '#f6e8c8']]);
    glow(c, 960, 160, 700, '#fff0c0', 0.55 * sol); glow(c, 960, 160, 220, '#ffffff', 0.7 * sol);
    for (let i = 0; i < 6; i++) nuvem3d(c, ((i * 760 + t * 10) % 4800) - 1600, 120 + (i % 3) * 190, 120 + (i % 2) * 50, i + 4);
  });
}

// ---------- prédios distantes (caixas com face iluminada e lateral na sombra) ----------
function predios(c) {
  const r = rng(21);
  for (let i = 0; i < 34; i++) {
    const x = -2600 + i * 330 + r() * 80, h = 500 + r() * 700, w = 240 + r() * 120, y = FUNDO - 120, lado = 50 + r() * 30;
    const cor = ['#e8c9a8', '#d8b494', '#c9d4dc', '#efd8b4', '#d9a98a'][i % 5];
    poly(c, [[x + w, y - h], [x + w + lado, y - h + 26], [x + w + lado, y], [x + w, y]], mix(cor, '#5a4a7a', 0.38), { stroke: null });
    rrect(c, x, y - h, w, h + 10, 0, cor, { stroke: null });
    vgrad(c, x, y - h, w, h, [[0, 'rgba(255,236,190,0.35)'], [1, 'rgba(255,236,190,0)']]);
    for (let yy = y - h + 40; yy < y - 60; yy += 80) for (let k = 0; k < 3; k++) rrect(c, x + 24 + k * (w - 48) / 3, yy, (w - 80) / 3, 42, 3, r() < 0.2 ? '#fff4c8' : 'rgba(70,90,130,0.45)', { stroke: null });
    rrect(c, x - 6, y - h - 12, w + 12, 14, 2, mix(cor, '#ffffff', 0.25), { stroke: null });
  }
}
// ---------- árvore de copa pintada ----------
export function arvore(c, x, y, s, seed, outono = 0.35) {
  const r = rng(seed);
  shape(c, cc => { cc.moveTo(x - 16 * s, y); cc.quadraticCurveTo(x - 8 * s, y - 220 * s, x - 22 * s, y - 380 * s); cc.lineTo(x + 18 * s, y - 380 * s); cc.quadraticCurveTo(x + 10 * s, y - 220 * s, x + 18 * s, y); cc.closePath(); }, '#6a4a3a', { stroke: null });
  line(c, [[x, y - 300 * s], [x + 70 * s, y - 380 * s]], '#6a4a3a', 12 * s);
  const tufos = []; for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * 150 * s; tufos.push([x + Math.cos(a) * d * 1.2, y - 430 * s + Math.sin(a) * d * 0.8, (60 + r() * 50) * s, r()]); }
  const base = r() < outono ? ['#c8722a', '#e8a43a', '#f6cf5a'] : ['#3f7a3a', '#6aa84a', '#a8d86a'];
  for (const [bx, by, br] of tufos) circle(c, bx + 10 * s, by + 14 * s, br, base[0], { stroke: null });
  for (const [bx, by, br] of tufos) circle(c, bx - 4 * s, by - 2 * s, br * 0.86, base[1], { stroke: null });
  for (const [bx, by, br, q] of tufos) if (q > 0.45) circle(c, bx - 16 * s, by - 16 * s, br * 0.5, base[2], { stroke: null });
}
export function poste(c, x, y, aceso = 0) {
  rrect(c, x - 10, y - 760, 20, 760, 6, '#4a5266', { lw: 5 });
  rrect(c, x - 18, y - 60, 36, 60, 6, '#3a4254', { lw: 5 });
  shape(c, cc => { cc.moveTo(x, y - 740); cc.quadraticCurveTo(x + 10, y - 820, x + 110, y - 810); }, null, { stroke: '#4a5266', lw: 14 });
  shape(c, cc => { cc.moveTo(x + 70, y - 816); cc.lineTo(x + 150, y - 816); cc.lineTo(x + 136, y - 790); cc.lineTo(x + 84, y - 790); cc.closePath(); }, '#3a4254', { lw: 5 });
  line(c, [[x - 6, y - 700], [x - 6, y - 80]], 'rgba(255,230,180,0.35)', 5);
}
function banco(c, x, y) {
  rrect(c, x - 130, y - 150, 260, 22, 6, '#c07a3a', { lw: 5 }); rrect(c, x - 130, y - 110, 260, 22, 6, '#c07a3a', { lw: 5 });
  rrect(c, x - 140, y - 70, 280, 24, 6, '#d08a44', { lw: 5 });
  for (const s of [-1, 1]) rrect(c, x + s * 110 - 8, y - 150, 16, 150, 4, '#3a3a44', { lw: 4 });
}
function grade(c, x0, x1, y) {
  line(c, [[x0, y - 120], [x1, y - 120]], '#3a4a42', 10); line(c, [[x0, y - 30], [x1, y - 30]], '#3a4a42', 10);
  for (let x = x0; x < x1; x += 38) line(c, [[x, y], [x, y - 140]], '#3a4a42', 6);
}
function arbustos(c, x0, x1, y, seed) {
  const r = rng(seed);
  for (let x = x0; x < x1; x += 70) { const s = 50 + r() * 40; circle(c, x, y - s * 0.4, s, '#4a8a3c', { stroke: null }); circle(c, x - 10, y - s * 0.6, s * 0.7, '#7ab84e', { stroke: null }); }
}

// ---------- calçada em perspectiva ----------
function calcada(c, camx, t) {
  // faixa de grama entre o fundo e a calçada
  vgrad(c, -3000, FUNDO - 60, 16000, 80, [[0, '#6aa84a'], [1, '#4f8a3a']]);
  // piso (placas de concreto) — as juntas convergem para a câmera, simulando o plano do chão
  vgrad(c, -3000, FUNDO, 16000, MEIO_FIO - FUNDO, [[0, '#cbbfb0'], [1, '#e6dccd']]);
  const fx = y => (y - PE) / (MEIO_FIO - PE);
  const sk = X => [X + (X - camx) * -0.22, X + (X - camx) * 0.14];
  c.strokeStyle = 'rgba(110,95,85,0.45)'; c.lineWidth = 4;
  for (let X = Math.floor((camx - 2600) / 240) * 240; X < camx + 2600; X += 240) { const [a, b] = sk(X); c.beginPath(); c.moveTo(a, FUNDO); c.lineTo(b, MEIO_FIO); c.stroke(); }
  for (const y of [FUNDO + 70, FUNDO + 170, FUNDO + 300]) { c.beginPath(); c.moveTo(-3000, y); c.lineTo(13000, y); c.stroke(); }
  // manchas e folhas secas
  const r = rng(77);
  for (let i = 0; i < 160; i++) { const x = -2000 + r() * 14000, y = FUNDO + 20 + r() * (MEIO_FIO - FUNDO - 40); ellipse(c, x, y, 10 + r() * 8, 5, ['#d8742a', '#e8a43a', '#b8562a'][i % 3], { stroke: null }, r() * 3); }
  // meio-fio e asfalto
  rrect(c, -3000, MEIO_FIO, 16000, 46, 0, '#d8d2c8', { stroke: null });
  vgrad(c, -3000, MEIO_FIO, 16000, 46, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(0,0,0,0.12)']]);
  vgrad(c, -3000, MEIO_FIO + 46, 16000, 900, [[0, '#5a5862'], [1, '#3a3842']]);
}
// placa levantada (o "inimigo"): lev 0..1 de altura, cara = 0..1 (rosto debochado no fim)
export function placa(c, x, lev = 1, cara = 0, t = 0) {
  const y = PE + 10, h = 18 * lev;
  poly(c, [[x - 120, y + 30], [x + 110, y + 30], [x + 130, y - 8 - h], [x - 100, y - 8 - h * 0.2]], '#bdb1a2', { stroke: 'rgba(90,70,60,0.6)', lw: 4 });
  poly(c, [[x - 100, y - 8 - h * 0.2], [x + 130, y - 8 - h], [x + 130, y + 4 - h * 0.4], [x - 100, y - 2]], '#a8998a', { stroke: 'rgba(90,70,60,0.6)', lw: 4 });
  line(c, [[x - 60, y + 6], [x - 20, y - 2], [x + 10, y + 10], [x + 50, y]], 'rgba(70,55,50,0.7)', 4);
  if (cara > 0.01) {
    c.save(); c.globalAlpha *= cara; const fx = x + 20, fy = y + 8;
    for (const s of [-1, 1]) { line(c, [[fx + s * 34 - 12, fy - 8 + (s > 0 ? -6 : 0)], [fx + s * 34 + 12, fy - 8 + (s > 0 ? 0 : -6)]], OUT, 5); ellipse(c, fx + s * 34, fy + 2, 7, 5, OUT, { stroke: null }); }
    shape(c, cc => { cc.moveTo(fx - 26, fy + 14); cc.quadraticCurveTo(fx + 4, fy + 26, fx + 30, fy + 8); }, null, { lw: 5 });
    c.restore();
  }
}
// pedestres desfocados ao fundo (desenhados pela cena, que conhece os personagens)
export function rua(st, t, { camx = st.cam.x, desf = 1, pedestres = null, extrasFundo = null, frente = true, placas = [] } = {}) {
  ceu(st, t);
  camadaDesf(st, 0.22, 9 * desf, c => predios(c));
  camadaDesf(st, 0.5, 5 * desf, c => {
    for (let i = 0; i < 26; i++) arvore(c, -1600 + i * 560 + (i % 3) * 90, FUNDO - 40, 1.15 + (i % 2) * 0.25, i + 9, 0.45);
    arbustos(c, -2400, 9000, FUNDO - 40, 4);
    pedestres?.(c);
  });
  st.mundo(c => {
    calcada(c, camx, t);
    grade(c, -2400, 13000, FUNDO - 30);
    for (let x = -1200; x < 13000; x += 1300) poste(c, x, FUNDO + 10);
    banco(c, 5200, FUNDO + 30);
    for (const p of placas) placa(c, p.x, p.lev ?? 1, p.cara ?? 0, t);
    extrasFundo?.(c);
  });
}
// primeiro plano desfocado: folhas e capim na frente da câmera
export function primeiroPlano(st, t, desf = 1) {
  camadaDesf(st, 1.35, 9 * desf, c => {
    const r = rng(5);
    for (let i = 0; i < 40; i++) { const x = -2000 + i * 380 + r() * 120, y = 1990 + r() * 60; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.22 + Math.sin(t * 1.3 + i) * 0.05; line(c, [[x + k * 8, y], [x + k * 8 + Math.cos(a) * 140, y + Math.sin(a) * (110 + r() * 60)]], k % 2 ? '#5a9a3a' : '#8ac850', 12); } }
    for (let i = 0; i < 24; i++) ellipse(c, -1800 + i * 520 + r() * 200, 1880 + r() * 40, 30, 14, ['#d8742a', '#e8a43a'][i % 2], { stroke: null }, r() * 3);
  });
}
// correção de cor cinematográfica: luz quente vinda da direita + bloom
export function luzSol(st, k = 1) {
  const c = st.c; c.save();
  c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.55 * k;
  const g = c.createLinearGradient(W, 0, 0, H); g.addColorStop(0, '#ffd27a'); g.addColorStop(0.6, '#f0a868'); g.addColorStop(1, '#5a4a8a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.22 * k;
  const r = c.createRadialGradient(W * 0.95, H * 0.05, 0, W * 0.95, H * 0.05, H * 0.7); r.addColorStop(0, '#ffe9b0'); r.addColorStop(1, 'rgba(255,233,176,0)');
  c.fillStyle = r; c.fillRect(0, 0, W, H);
  c.restore();
}
