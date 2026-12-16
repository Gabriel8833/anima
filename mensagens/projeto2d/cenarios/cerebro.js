// CÉREBRO — cérebro neon, rede neural, olho em close, retina com ponto cego, padrão com lacuna, ilusões de ótica e efeitos de falha.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';

export const W = 1080, H = 1920;
const FONTE = '"Inter", sans-serif';

// ---------- instantâneo da tela (para falhas e para o quebra-cabeça) ----------
let snapCv = null;
export function instantaneo(st) { const cv = st.canvas; if (!snapCv || snapCv.width !== cv.width) { snapCv = document.createElement('canvas'); snapCv.width = cv.width; snapCv.height = cv.height; } const x = snapCv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(cv, 0, 0); return snapCv; }
// falha digital: faixas horizontais deslocadas + separação de cor
export function falha(st, k, seed = 1) {
  if (k <= 0.01) return; const s = instantaneo(st), c = st.c, sc = st.scale, r = rng(seed);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const n = 3 + Math.floor(k * 9);
  for (let i = 0; i < n; i++) { const y = r() * s.height, h = (10 + r() * 120) * sc * k, dx = (r() - 0.5) * 160 * sc * k; c.drawImage(s, 0, y, s.width, h, dx, y, s.width, h); }
  c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35 * k; c.filter = 'none';
  c.drawImage(s, 8 * sc * k, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.25 * k; c.fillStyle = '#ff2a6a'; c.fillRect(0, 0, s.width, s.height);
  c.restore();
  c.save(); c.globalAlpha = 0.5 * k; for (let i = 0; i < 4; i++) { c.fillStyle = ['#00f0ff', '#ff2ad0', '#ffffff', '#00ff9a'][i]; c.fillRect(0, r() * H, W, 2 + r() * 6); } c.restore();
}
// linhas de varredura (imagem "congelada")
export function varredura(st, k, t) { if (k <= 0.01) return; const c = st.c; c.save(); c.globalAlpha = 0.18 * k; c.fillStyle = '#000'; for (let y = (t * 60) % 6; y < H; y += 6) c.fillRect(0, y, W, 2); c.restore(); }

// ---------- o cérebro (vista lateral estilizada, frente para a esquerda) ----------
function contorno(cc) {
  cc.moveTo(-360, 80); cc.bezierCurveTo(-440, -100, -330, -300, -120, -310); cc.bezierCurveTo(80, -335, 330, -260, 390, -90);
  cc.bezierCurveTo(425, 10, 405, 110, 330, 140); cc.bezierCurveTo(250, 175, 170, 160, 110, 175); cc.bezierCurveTo(40, 205, -60, 200, -120, 170);
  cc.bezierCurveTo(-220, 190, -320, 160, -360, 80); cc.closePath();
}
export function cerebro(c, x, y, s, t, { brilho = 1, pulso = 0, cor = '#ff5ad8', cor2 = '#5ae8ff', alpha = 1, nos = true } = {}) {
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); const k = s * (1 + pulso * 0.06); c.scale(k, k);
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 0, -40, 700, cor, 0.35 * brilho + pulso * 0.4); glow(c, 60, -60, 420, cor2, 0.25 * brilho); c.restore();
  // tronco e cerebelo
  shape(c, cc => { cc.moveTo(120, 150); cc.quadraticCurveTo(150, 260, 140, 380); cc.lineTo(200, 380); cc.quadraticCurveTo(205, 250, 200, 150); cc.closePath(); }, '#2a1a44', { stroke: cor2, lw: 6 });
  c.save(); c.beginPath(); c.ellipse(290, 185, 125, 72, 0.15, 0, TAU); c.fillStyle = '#2e1a4a'; c.fill(); c.lineWidth = 6; c.strokeStyle = cor2; c.stroke(); c.clip(); for (let i = -4; i < 5; i++) line(c, [[170, 185 + i * 16], [410, 175 + i * 18]], 'rgba(120,230,255,0.45)', 4); c.restore();
  // hemisfério com dobras
  const g = c.createLinearGradient(-400, -300, 400, 200); g.addColorStop(0, '#3a1a5a'); g.addColorStop(1, '#1e1238');
  c.save(); c.beginPath(); contorno(c); c.fillStyle = g; c.fill(); c.clip();
  const r = rng(7); c.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const y0 = -300 + i * 19 + r() * 10, ph = r() * TAU, amp = 18 + r() * 14, f = 0.018 + r() * 0.012; c.beginPath(); for (let xx = -440; xx <= 440; xx += 10) { const yy = y0 + Math.sin(xx * f + ph) * amp + Math.sin(xx * 0.05 + i) * 6; if (xx === -440) c.moveTo(xx, yy); else c.lineTo(xx, yy); } c.strokeStyle = i % 3 ? 'rgba(255,120,220,0.45)' : 'rgba(120,230,255,0.4)'; c.lineWidth = 7; c.stroke(); }
  // sulcos principais
  c.beginPath(); c.moveTo(-250, 70); c.bezierCurveTo(-100, 20, 60, 30, 220, -30); c.strokeStyle = cor; c.lineWidth = 10; c.stroke();
  c.beginPath(); c.moveTo(-20, -320); c.bezierCurveTo(10, -200, -40, -100, 20, 10); c.strokeStyle = cor2; c.lineWidth = 9; c.stroke();
  // pulsos de luz pelas dobras
  if (nos) { const rr = rng(11); for (let i = 0; i < 24; i++) { const px = -340 + rr() * 700, py = -280 + rr() * 430, kk = Math.pow(0.5 + 0.5 * Math.sin(t * (2 + rr() * 3) + i * 1.7), 6); circle(c, px, py, 6 + kk * 10, kk > 0.5 ? '#ffffff' : (i % 2 ? cor : cor2), { stroke: null, alpha: 0.4 + 0.6 * kk }); } }
  c.restore();
  c.beginPath(); contorno(c); c.lineWidth = 10; c.strokeStyle = cor; c.stroke();
  c.restore();
}
export const NOS_CEREBRO = (() => { const r = rng(21), out = []; for (let i = 0; i < 40; i++) out.push([-320 + r() * 640, -260 + r() * 400]); return out; })();

// ---------- rede de neurônios com sinais luminosos ----------
export function rede(c, cx, cy, t, { n = 34, raio = 900, seed = 5, a = 1, cor = '#5ae8ff', cor2 = '#ff5ad8', vel = 1 } = {}) {
  if (a <= 0.01) return; const r = rng(seed), nos = [];
  for (let i = 0; i < n; i++) { const an = r() * TAU, d = Math.sqrt(r()) * raio; nos.push([cx + Math.cos(an) * d + Math.sin(t * 0.4 + i) * 12, cy + Math.sin(an) * d * 1.4 + Math.cos(t * 0.3 + i) * 12]); }
  c.save(); c.globalAlpha *= a;
  const lig = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = Math.hypot(nos[i][0] - nos[j][0], nos[i][1] - nos[j][1]); if (d < raio * 0.42) lig.push([i, j, d]); }
  for (const [i, j] of lig) { const [x0, y0] = nos[i], [x1, y1] = nos[j], mx = (x0 + x1) / 2 + (y1 - y0) * 0.15, my = (y0 + y1) / 2 - (x1 - x0) * 0.15; shape(c, cc => { cc.moveTo(x0, y0); cc.quadraticCurveTo(mx, my, x1, y1); }, null, { stroke: 'rgba(120,200,255,0.18)', lw: 4 }); }
  c.globalCompositeOperation = 'screen';
  lig.forEach(([i, j], k) => { if (k % 3) return; const u = ((t * 0.6 * vel + k * 0.137) % 1), [x0, y0] = nos[i], [x1, y1] = nos[j], mx = (x0 + x1) / 2 + (y1 - y0) * 0.15, my = (y0 + y1) / 2 - (x1 - x0) * 0.15; const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1; glow(c, px, py, 60, k % 2 ? cor : cor2, 0.9); circle(c, px, py, 6, '#ffffff', { stroke: null }); });
  for (const [x, y] of nos) { glow(c, x, y, 50, cor, 0.5); circle(c, x, y, 10, '#d8f8ff', { stroke: null }); }
  c.restore();
}

// ---------- ícones de informação visual (sem letras) ----------
export function icone(c, tipo, x, y, s = 1, t = 0, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  const brilho = (cor) => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 0, 0, 120, cor, 0.6); c.restore(); };
  if (tipo === 'rosto') { brilho('#ffd27a'); circle(c, 0, 0, 48, '#fbf7ef', { lw: 5 }); circle(c, -16, -6, 7, '#2a1a2a', { stroke: null }); circle(c, 16, -6, 7, '#2a1a2a', { stroke: null }); shape(c, cc => { cc.moveTo(-16, 18); cc.quadraticCurveTo(0, 30, 16, 18); }, null, { lw: 5 }); shape(c, cc => { cc.moveTo(-48, -10); cc.quadraticCurveTo(-40, -60, 0, -58); cc.quadraticCurveTo(40, -60, 48, -10); cc.quadraticCurveTo(20, -36, -48, -10); cc.closePath(); }, '#4a2e1a', { lw: 4 }); }
  if (tipo === 'carro') { brilho('#ff6a5a'); rrect(c, -70, -20, 140, 40, 14, '#e2473a', { lw: 5 }); shape(c, cc => { cc.moveTo(-40, -20); cc.lineTo(-20, -48); cc.lineTo(30, -48); cc.lineTo(48, -20); cc.closePath(); }, '#e2473a', { lw: 5 }); rrect(c, -14, -42, 36, 18, 3, '#bfe6ff', { stroke: null }); for (const s2 of [-1, 1]) circle(c, s2 * 40, 22, 16, '#2a2a30', { lw: 4 }); }
  if (tipo === 'placa') { brilho('#7ae8ff'); line(c, [[0, 10], [0, 80]], '#9aa0aa', 8); rrect(c, -56, -50, 112, 64, 8, '#2a8a5a', { lw: 5 }); poly(c, [[-30, -18], [16, -18], [16, -32], [38, -12], [16, 8], [16, -6], [-30, -6]], '#fbf7ef', { stroke: null }); }
  if (tipo === 'arvore') { brilho('#7aff9a'); rrect(c, -10, 0, 20, 60, 4, '#7a5030', { lw: 4 }); for (const [dx, dy, rr] of [[-26, -20, 34], [26, -20, 34], [0, -50, 40]]) circle(c, dx, dy, rr, '#4aa860', { lw: 4 }); }
  if (tipo === 'cor') { brilho('#ff5ad8'); for (let i = 0; i < 3; i++) { const an = i / 3 * TAU + t * 1.5; circle(c, Math.cos(an) * 26, Math.sin(an) * 26, 26, ['#ff5ad8', '#ffd21f', '#5ae8ff'][i], { lw: 4, alpha: 0.9 }); } }
  if (tipo === 'movimento') { brilho('#ffffff'); circle(c, 24, 0, 26, '#f4c430', { lw: 4 }); for (let i = 0; i < 3; i++) line(c, [[-70 + i * 6, -20 + i * 20], [-14, -20 + i * 20]], 'rgba(255,255,255,0.85)', 6); }
  c.restore();
}
// explosão de partículas (informação descartada)
export function particulas(c, x, y, dt, cor = '#7ae8ff', n = 18, seed = 1) { if (dt < 0 || dt > 1) return; const r = rng(seed); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const an = r() * TAU, v = 80 + r() * 220; circle(c, x + Math.cos(an) * v * dt, y + Math.sin(an) * v * dt + 60 * dt * dt, (1 - dt) * (3 + r() * 5), cor, { stroke: null, alpha: 1 - dt }); } c.restore(); }

// ---------- olho em close extremo ----------
export function olhoGrande(c, x, y, r, t, { pupila = 0.36, iris = '#3a8a7a', olhar = [0, 0], piscar = 0, veias = 1 } = {}) {
  c.save(); c.translate(x, y);
  // pele ao redor
  vgrad(c, -r * 2.2, -r * 1.6, r * 4.4, r * 3.2, [[0, '#e8d6cc'], [1, '#d4bcb0']]);
  const ab = 1 - piscar;
  c.save(); c.beginPath(); c.moveTo(-r * 1.55, 0); c.bezierCurveTo(-r * 0.8, -r * 1.05 * ab, r * 0.8, -r * 1.05 * ab, r * 1.55, 0); c.bezierCurveTo(r * 0.8, r * 0.85 * ab, -r * 0.8, r * 0.85 * ab, -r * 1.55, 0); c.closePath(); c.clip();
  const gs = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.6); gs.addColorStop(0, '#fbf8f4'); gs.addColorStop(1, '#e2cfc8'); c.fillStyle = gs; c.fillRect(-r * 2, -r * 2, r * 4, r * 4);
  if (veias) { const rv = rng(3); for (let i = 0; i < 9; i++) { const an = rv() * TAU, x0 = Math.cos(an) * r * 1.5, y0 = Math.sin(an) * r * 1.0; shape(c, cc => { cc.moveTo(x0, y0); cc.quadraticCurveTo(x0 * 0.8 + (rv() - 0.5) * 40, y0 * 0.8 + (rv() - 0.5) * 40, x0 * 0.62, y0 * 0.62); }, null, { stroke: 'rgba(200,60,60,0.35)', lw: 3 }); } }
  const ix = olhar[0] * r * 0.25, iy = olhar[1] * r * 0.18, ri = r * 0.62;
  const gi = c.createRadialGradient(ix, iy, ri * 0.2, ix, iy, ri); gi.addColorStop(0, mix(iris, '#ffe08a', 0.5)); gi.addColorStop(0.55, iris); gi.addColorStop(1, mix(iris, '#000000', 0.55)); c.fillStyle = gi; c.beginPath(); c.arc(ix, iy, ri, 0, TAU); c.fill();
  for (let i = 0; i < 64; i++) { const an = i / 64 * TAU; line(c, [[ix + Math.cos(an) * ri * pupila * 1.1, iy + Math.sin(an) * ri * pupila * 1.1], [ix + Math.cos(an + 0.05) * ri * 0.95, iy + Math.sin(an + 0.05) * ri * 0.95]], i % 2 ? 'rgba(255,240,200,0.25)' : 'rgba(0,30,30,0.25)', 3); }
  c.beginPath(); c.arc(ix, iy, ri, 0, TAU); c.lineWidth = 8; c.strokeStyle = 'rgba(0,20,20,0.6)'; c.stroke();
  circle(c, ix, iy, ri * pupila, '#05060a', { stroke: null });
  ellipse(c, ix - ri * 0.35, iy - ri * 0.4, ri * 0.2, ri * 0.13, 'rgba(255,255,255,0.9)', { stroke: null }, -0.5); circle(c, ix + ri * 0.3, iy + ri * 0.3, ri * 0.06, 'rgba(255,255,255,0.7)', { stroke: null });
  c.restore();
  // pálpebras e cílios
  c.beginPath(); c.moveTo(-r * 1.55, 0); c.bezierCurveTo(-r * 0.8, -r * 1.05 * ab, r * 0.8, -r * 1.05 * ab, r * 1.55, 0); c.lineWidth = 10; c.strokeStyle = '#3a2420'; c.stroke();
  for (let i = 1; i < 12; i++) { const u = i / 12, px = lerp(-r * 1.4, r * 1.4, u), py = -Math.sin(u * Math.PI) * r * 0.98 * ab; line(c, [[px, py], [px + (u - 0.5) * 40, py - 50 - Math.sin(u * Math.PI) * 20]], '#2a1814', 6); }
  shape(c, cc => { cc.moveTo(-r * 1.55, 0); cc.bezierCurveTo(-r * 0.8, r * 0.85 * ab, r * 0.8, r * 0.85 * ab, r * 1.55, 0); }, null, { stroke: 'rgba(120,70,60,0.6)', lw: 6 });
  c.restore();
}

// ---------- retina (fundo do olho) com disco óptico ----------
export const RET = { disco: [230, 40], macula: [-120, 30] };
export function retina(c, x, y, r, t, { marca = 0 } = {}) {
  c.save(); c.translate(x, y);
  const g = c.createRadialGradient(0, 0, r * 0.1, 0, 0, r); g.addColorStop(0, '#e8783a'); g.addColorStop(0.7, '#c8442a'); g.addColorStop(1, '#5a1010'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  const [dx, dy] = RET.disco, [mx, my] = RET.macula;
  // mácula
  c.save(); const gm = c.createRadialGradient(mx, my, 0, mx, my, 140); gm.addColorStop(0, 'rgba(90,20,10,0.75)'); gm.addColorStop(1, 'rgba(90,20,10,0)'); c.fillStyle = gm; c.fillRect(mx - 160, my - 160, 320, 320); c.restore();
  // vasos saindo do disco óptico
  const rv = rng(4);
  const ramo = (x0, y0, an, comp, lw, n) => { if (n <= 0 || lw < 1.5) return; const x1 = x0 + Math.cos(an) * comp, y1 = y0 + Math.sin(an) * comp, mx2 = (x0 + x1) / 2 + (rv() - 0.5) * comp * 0.3, my2 = (y0 + y1) / 2 + (rv() - 0.5) * comp * 0.3; shape(c, cc => { cc.moveTo(x0, y0); cc.quadraticCurveTo(mx2, my2, x1, y1); }, null, { stroke: '#8a1a1a', lw }); ramo(x1, y1, an + 0.35 + (rv() - 0.5) * 0.3, comp * 0.75, lw * 0.72, n - 1); ramo(x1, y1, an - 0.35 + (rv() - 0.5) * 0.3, comp * 0.75, lw * 0.72, n - 1); };
  for (const an of [-2.4, -2.0, 2.1, 2.6, -0.6, 0.7]) ramo(dx, dy, an, 150, 14, 5);
  // disco óptico (onde o nervo sai: sem fotorreceptores)
  const gd = c.createRadialGradient(dx, dy, 0, dx, dy, 80); gd.addColorStop(0, '#fff6d0'); gd.addColorStop(0.7, '#f4d090'); gd.addColorStop(1, 'rgba(240,180,110,0)'); c.fillStyle = gd; c.beginPath(); c.arc(dx, dy, 80, 0, TAU); c.fill();
  if (marca > 0) { c.save(); c.globalAlpha = marca; c.setLineDash([16, 12]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(dx, dy, 110 + Math.sin(t * 5) * 8, 0, TAU); c.lineWidth = 7; c.strokeStyle = '#5ae8ff'; c.stroke(); c.restore(); }
  c.restore();
}

// ---------- padrão geométrico com lacuna (ponto cego) ----------
// buraco: centro e raio; preenche: 0 = lacuna visível, 1 = o cérebro completou; revela: mostra o contorno da parte "inventada"
export function padraoLacuna(c, x, y, w, h, t, { hx, hy, hr = 120, preenche = 0, revela = 0 } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#0a0c1a'; c.fillRect(x, y, w, h);
  const desenha = (alpha = 1, tint = null) => { c.save(); c.globalAlpha *= alpha; const p = 90; for (let yy = y - p; yy < y + h + p; yy += p) for (let xx = x - p; xx < x + w + p; xx += p) { const odd = Math.round((yy - y) / p) % 2, px = xx + (odd ? p / 2 : 0); poly(c, [[px, yy - 34], [px + 34, yy], [px, yy + 34], [px - 34, yy]], tint || ((Math.round((xx - x) / p) + odd) % 2 ? '#ffd21f' : '#ff5ad8'), { stroke: '#0a0c1a', lw: 4 }); } for (let yy = y; yy < y + h; yy += p) line(c, [[x, yy], [x + w, yy]], 'rgba(90,232,255,0.35)', 3); c.restore(); };
  // fora do buraco
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.arc(hx, hy, hr, 0, TAU, true); c.clip(); desenha(); c.restore();
  // dentro do buraco: vazio, depois o cérebro completa varrendo de cima para baixo
  c.save(); c.beginPath(); c.arc(hx, hy, hr, 0, TAU); c.clip(); c.fillStyle = '#000'; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
  if (preenche > 0) { const lim = hy - hr + hr * 2 * preenche; c.save(); c.beginPath(); c.rect(hx - hr, hy - hr, hr * 2, lim - (hy - hr)); c.clip(); desenha(); c.restore(); if (preenche < 1) { line(c, [[hx - hr, lim], [hx + hr, lim]], '#5ae8ff', 6); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, lim, hr, '#5ae8ff', 0.6); c.restore(); } }
  if (revela > 0) { c.save(); c.globalAlpha = revela * 0.35; c.fillStyle = '#5ae8ff'; c.fillRect(hx - hr, hy - hr, hr * 2, hr * 2); c.restore(); }
  c.restore();
  const contornoA = clamp((1 - preenche) + revela); if (contornoA > 0.01) { c.save(); c.globalAlpha = contornoA; c.setLineDash([18, 12]); c.lineDashOffset = -t * 50; c.beginPath(); c.arc(hx, hy, hr + 6, 0, TAU); c.lineWidth = 7; c.strokeStyle = revela > 0 ? '#5ae8ff' : '#ff3a5a'; c.stroke(); c.restore(); }
  c.restore();
}

// ---------- vaso de Rubin (duas leituras da mesma figura) ----------
// leitura: 0 = vaso (claro sobre escuro), 1 = rostos (claros sobre escuro)
export function vasoRubin(c, x, y, s, t, leitura = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const perfil = (cc, sd) => { cc.moveTo(sd * 300, -380); cc.lineTo(sd * 120, -380); cc.bezierCurveTo(sd * 110, -330, sd * 150, -300, sd * 130, -260); cc.bezierCurveTo(sd * 70, -240, sd * 60, -200, sd * 90, -170);
    cc.bezierCurveTo(sd * 40, -150, sd * 40, -120, sd * 80, -100); cc.bezierCurveTo(sd * 60, -70, sd * 70, -40, sd * 100, -30); cc.bezierCurveTo(sd * 70, 40, sd * 90, 110, sd * 60, 160); cc.bezierCurveTo(sd * 90, 230, sd * 150, 300, sd * 150, 380); cc.lineTo(sd * 300, 380); cc.closePath(); };
  const claro = '#f4efe6', escuro = '#141022';
  const vaso = mix(escuro, claro, 1 - leitura), rostos = mix(claro, escuro, 1 - leitura);
  rrect(c, -300, -380, 600, 760, 8, vaso, { stroke: null });
  for (const sd of [-1, 1]) shape(c, cc => perfil(cc, sd), rostos, { stroke: null });
  c.save(); c.globalCompositeOperation = 'screen'; if (leitura > 0.5) { for (const sd of [-1, 1]) glow(c, sd * 200, -100, 260, '#5ae8ff', 0.25 * leitura); } else glow(c, 0, 0, 300, '#ffd27a', 0.25 * (1 - leitura)); c.restore();
  rrect(c, -320, -400, 640, 800, 10, null, { stroke: '#c8a060', lw: 14 });
  c.restore();
}

// ---------- ilusão de Müller-Lyer (as duas linhas têm o mesmo tamanho) ----------
export function mullerLyer(c, x, y, s, t, { mede = 0, a = 1 } = {}) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  const L = 300, seta = (px, py, dir) => { line(c, [[px, py], [px + dir * 60, py - 50]], '#f4efe6', 12); line(c, [[px, py], [px + dir * 60, py + 50]], '#f4efe6', 12); };
  line(c, [[-L, -140], [L, -140]], '#f4efe6', 12); seta(-L, -140, 1); seta(L, -140, -1);
  line(c, [[-L, 140], [L, 140]], '#f4efe6', 12); seta(-L, 140, -1); seta(L, 140, 1);
  if (mede > 0) { c.save(); c.globalAlpha *= mede; c.setLineDash([16, 12]); for (const sx of [-L, L]) line(c, [[sx, -260], [sx, 260]], '#5ae8ff', 6); c.restore(); }
  c.restore();
}

// ---------- fragmento de memória (cartão luminoso com uma mini cena) ----------
export function memoriaCartao(c, x, y, s, t, tipo, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(Math.sin(t + x) * 0.08); c.scale(s, s);
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, 0, 0, 200, '#ffd27a', 0.5); c.restore();
  rrect(c, -110, -80, 220, 160, 16, 'rgba(255,240,210,0.16)', { stroke: 'rgba(255,220,150,0.9)', lw: 5 });
  if (tipo === 'vaso') { shape(c, cc => { cc.moveTo(-26, -50); cc.lineTo(26, -50); cc.bezierCurveTo(10, -20, 50, 20, 30, 50); cc.lineTo(-30, 50); cc.bezierCurveTo(-50, 20, -10, -20, -26, -50); cc.closePath(); }, '#e2775c', { lw: 4 }); for (const dx of [-12, 8]) circle(c, dx, -64, 12, '#f4c430', { lw: 3 }); }
  if (tipo === 'conversa') { for (const sd of [-1, 1]) { circle(c, sd * 46, -6, 32, '#fbf7ef', { lw: 4 }); circle(c, sd * 46 - sd * 10, -10, 5, '#2a1a2a', { stroke: null }); } }
  if (tipo === 'casa') { poly(c, [[-60, -6], [0, -60], [60, -6]], '#e2473a', { lw: 4 }); rrect(c, -46, -6, 92, 60, 4, '#f4e2c0', { lw: 4 }); rrect(c, -12, 20, 24, 34, 3, '#8a5a34', { lw: 3 }); }
  if (tipo === 'sol') { circle(c, 0, 0, 34, '#ffd21f', { lw: 4 }); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t; line(c, [[Math.cos(an) * 46, Math.sin(an) * 46], [Math.cos(an) * 62, Math.sin(an) * 62]], '#ffd21f', 6); } }
  if (tipo === 'cachorro') { ellipse(c, 0, 10, 54, 30, '#c8904a', { lw: 4 }); circle(c, 48, -20, 24, '#c8904a', { lw: 4 }); ellipse(c, 40, -42, 10, 18, '#8a5a2a', { lw: 3 }); circle(c, 54, -24, 4, '#2a1a1a', { stroke: null }); }
  c.restore();
}

// ---------- a frase final (exigida pelo roteiro) ----------
export function fraseFinal(st, t, a0, linhas = ['VOCÊ NÃO VÊ TUDO.', 'SEU CÉREBRO DECIDE', 'O QUE MOSTRAR.']) {
  if (t < a0) return; const c = st.c, u = clamp((t - a0) / 0.6);
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 96px ${FONTE}`;
  linhas.forEach((l, i) => { const yy = 860 + (i - 1) * 120 + (i === 0 ? -40 : 0), k = clamp((t - a0 - i * 0.35) / 0.5); if (k <= 0) return; const gl = (1 - k) * 18;
    c.globalAlpha = k; c.fillStyle = 'rgba(255,40,140,0.8)'; c.fillText(l, W / 2 - gl - 3, yy); c.fillStyle = 'rgba(40,230,255,0.8)'; c.fillText(l, W / 2 + gl + 3, yy); c.fillStyle = i === 0 ? '#ffffff' : '#e8e4f8'; c.fillText(l, W / 2, yy); });
  c.restore();
}
