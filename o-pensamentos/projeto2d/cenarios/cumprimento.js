// Cenários verticais de "O cumprimento": rua comercial movimentada (dia) e mercadinho (fachada e corredores).
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';
import { carro } from './infancia.js';

export const W = 1080, H = 1920, CH = 1560;
const X0 = -2600, XW = 7600;
export const MX = 1120;   // centro da porta do mercado na rua

// ---------- céu e prédios ao fundo (paralaxe) ----------
function ceuDia(st, t, { raio = 0 } = {}) {
  st.camada(0.2, c => {
    vgrad(c, X0, -3000, XW, CH + 3000, [[0, '#3c8ee0'], [0.55, '#8cc8f2'], [1, '#e6f2f4']]);
    glow(c, 1500, -300, 520, '#fff6d0', 0.6);
    for (let i = 0; i < 7; i++) cloud(c, ((i * 640 + t * 14) % 4800) - 1800, -500 + (i % 3) * 230, 90 + (i % 2) * 40, '#ffffff', { seed: i + 3, alpha: 0.95 });
    if (raio > 0) {   // nuvens se abrindo + feixe dourado
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.55 * raio; c.fillStyle = '#ffe9a0';
      c.beginPath(); c.moveTo(420, -900); c.lineTo(660, -900); c.lineTo(880, CH + 400); c.lineTo(200, CH + 400); c.closePath(); c.fill(); c.restore();
      glow(c, 540, -820, 420, '#fff2b8', raio);
      for (let k = 0; k < 10; k++) sparkle(c, 330 + ((k * 97) % 420), -600 + ((k * 211 + t * 160) % 1900), 12, '#fff8d0', raio * (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + k))));
    }
  });
  st.camada(0.45, c => {
    const r = rng(11);
    for (let i = 0; i < 26; i++) { const x = -2400 + i * 300 + r() * 60, h = 700 + r() * 900, w = 220 + r() * 120;
      rrect(c, x, CH - 300 - h, w, h + 400, 4, mix('#9ab4d0', '#c4d2e2', r()), { stroke: 'rgba(60,70,100,0.35)', lw: 3 });
      for (let y = CH - 260 - h; y < CH - 360; y += 90) for (let k = 0; k < 3; k++) rrect(c, x + 26 + k * (w - 52) / 3, y, (w - 80) / 3, 46, 3, 'rgba(255,255,255,0.35)', { stroke: null }); }
  });
}

// ---------- fachadas ----------
const FACH = ['#e8a87c', '#9cc4a8', '#f0d58a', '#c8a8d8', '#e89a9a', '#a8c4e8', '#f2c4a0', '#b4d8c4'];
const TOLDO = [['#d8473c', '#fff6ea'], ['#2f7fe0', '#ffffff'], ['#35a868', '#f6f2e0'], ['#f4a020', '#fff4dc'], ['#8a5cc7', '#f4eefa']];
function vitrine(c, x, y, w, h, tipo, t) {
  rrect(c, x - 10, y - 10, w + 20, h + 20, 6, '#3a3a44', { lw: 5 });
  vgrad(c, x, y, w, h, [[0, '#d8eef6'], [1, '#a8cee0']]);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const r = rng(tipo * 7 + 1);
  if (tipo === 0) { for (let k = 0; k < 2; k++) { const mx = x + w * (0.3 + k * 0.4), my = y + h - 20;   // manequins
      rrect(c, mx - 6, my - 70, 12, 70, 3, '#5a5a62', { lw: 3 }); shape(c, cc => { cc.moveTo(mx - 50, my - 250); cc.lineTo(mx + 50, my - 250); cc.lineTo(mx + 40, my - 80); cc.lineTo(mx - 40, my - 80); cc.closePath(); }, k ? '#e2575c' : '#f4c430', { lw: 4 }); circle(c, mx, my - 285, 30, '#f0e6dc', { lw: 4 }); } }
  else if (tipo === 1) { for (let j = 0; j < 3; j++) { rrect(c, x + 10, y + 90 + j * 110, w - 20, 10, 2, '#8a6a4a', { lw: 3 }); for (let k = 0; k < 4; k++) shape(c, cc => { const sx = x + 30 + k * (w - 60) / 4, sy = y + 88 + j * 110; cc.moveTo(sx, sy); cc.lineTo(sx + 50, sy); cc.quadraticCurveTo(sx + 52, sy - 22, sx + 26, sy - 26); cc.lineTo(sx + 6, sy - 40); cc.closePath(); }, ['#f2f2ec', '#e2575c', '#2f7fe0', '#2a2a30'][(j + k) % 4], { lw: 3 }); } }
  else if (tipo === 2) { for (let j = 0; j < 3; j++) { rrect(c, x + 10, y + 110 + j * 100, w - 20, 10, 2, '#a87a4a', { lw: 3 }); for (let k = 0; k < 4; k++) ellipse(c, x + 50 + k * (w - 80) / 4, y + 92 + j * 100, 32, 18, ['#d8a050', '#c88a3a', '#e8b870'][(j + k) % 3], { lw: 3 }); } }
  else { for (let k = 0; k < 6; k++) { const px = x + 30 + (k % 3) * (w - 60) / 3, py = y + 60 + Math.floor(k / 3) * 160; rrect(c, px, py, 70, 120, 10, '#2a2a34', { lw: 3 }); rrect(c, px + 7, py + 8, 56, 96, 4, ['#6ac0f0', '#f0a0c0', '#a0e0a0'][k % 3], { stroke: null }); } }
  c.globalAlpha = 0.35; c.fillStyle = '#ffffff'; for (const dx of [0.15, 0.55]) { c.beginPath(); c.moveTo(x + w * dx, y); c.lineTo(x + w * dx + 60, y); c.lineTo(x + w * dx - 80, y + h); c.lineTo(x + w * dx - 140, y + h); c.fill(); }
  c.restore();
}
function toldo(c, x, y, w, [a, b]) {
  const n = Math.round(w / 60);
  for (let k = 0; k < n; k++) poly(c, [[x + k * w / n, y], [x + (k + 1) * w / n, y], [x + (k + 1) * w / n + 10, y + 90], [x + k * w / n + 10, y + 90]], k % 2 ? b : a, { lw: 4 });
  for (let k = 0; k < n; k++) shape(c, cc => cc.arc(x + (k + 0.5) * w / n + 10, y + 90, w / n / 2, 0, Math.PI), k % 2 ? b : a, { lw: 4 });
}
export function portaMercado(c, abre = 0) {
  const x = MX, y = CH;
  rrect(c, x - 230, y - 480, 460, 480, 4, '#2a3a32', { lw: 6 });
  c.save(); c.beginPath(); c.rect(x - 220, y - 470, 440, 470); c.clip();
  vgrad(c, x - 220, y - 470, 440, 470, [[0, '#fff4d0'], [1, '#e8dcb0']]);
  for (let k = 0; k < 3; k++) { rrect(c, x - 200 + k * 140, y - 380, 110, 380, 4, '#c8b890', { lw: 3 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) rrect(c, x - 194 + k * 140 + i * 34, y - 370 + j * 90, 28, 40, 3, ['#e2575c', '#f4c430', '#35a868', '#2f7fe0'][(i + j + k) % 4], { lw: 2 }); }
  const a = clamp(abre) * 220;
  for (const s of [-1, 1]) { const px = x + s * (110 + a) - 110; c.globalAlpha = 0.6; rrect(c, px, y - 470, 220, 470, 2, '#bfe3f0', { stroke: '#4a5a62', lw: 5 }); c.globalAlpha = 0.5; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(px + 40, y - 470); c.lineTo(px + 90, y - 470); c.lineTo(px + 10, y); c.lineTo(px - 40, y); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
function fachadaMercado(c, x0, t, abre) {
  rrect(c, x0, CH - 1500, 1120, 1520, 4, '#f2efe6', { lw: 6 });
  for (let y = CH - 1420; y < CH - 760; y += 200) for (let k = 0; k < 5; k++) { rrect(c, x0 + 70 + k * 200, y, 120, 140, 6, '#bfe3f0', { lw: 5 }); line(c, [[x0 + 130 + k * 200, y], [x0 + 130 + k * 200, y + 140]], '#2b1f2a', 4); }
  rrect(c, x0 - 20, CH - 720, 1160, 150, 10, '#2f9a58', { lw: 6 });   // placa (só ícones)
  const cx = x0 + 560, cy = CH - 645;
  rrect(c, cx - 150, cy - 30, 120, 60, 8, '#ffffff', { lw: 4 }); circle(c, cx - 130, cy + 44, 12, '#2b1f2a'); circle(c, cx - 50, cy + 44, 12, '#2b1f2a'); line(c, [[cx - 190, cy - 50], [cx - 150, cy - 30]], '#2b1f2a', 6);
  circle(c, cx + 60, cy, 46, '#e2302a', { lw: 5 }); line(c, [[cx + 60, cy - 44], [cx + 66, cy - 66]], '#5a3a1a', 6); ellipse(c, cx + 86, cy - 60, 18, 9, '#35a868', { lw: 3 }, -0.4);
  circle(c, cx + 170, cy + 4, 38, '#f4a020', { lw: 5 });
  toldo(c, x0 - 10, CH - 570, 1140, ['#2f9a58', '#ffffff']);
  portaMercado(c, abre);
  for (const s of [-1, 1]) { const bx = MX + s * 340; rrect(c, bx - 90, CH - 130, 180, 130, 6, '#c89a5a', { lw: 5 }); const r = rng(s + 5); for (let k = 0; k < 9; k++) circle(c, bx - 64 + (k % 5) * 32, CH - 140 - Math.floor(k / 5) * 26, 20, s > 0 ? ['#e2302a', '#f4a020'][k % 2] : ['#f4d030', '#35a868'][k % 2], { lw: 3 }); }
}
export function ruaCidade(st, t, { abre = 0, raio = 0, carros = true } = {}) {
  ceuDia(st, t, { raio });
  st.mundo(c => {
    for (let i = -5; i < 9; i++) {
      const x0 = i * 560;
      if (i === 1 || i === 2) continue;
      const top = CH - 1500 - ((i * 37 + 50) % 3) * 160;
      rrect(c, x0, top, 560, CH - top + 20, 4, FACH[(i + 8) % FACH.length], { lw: 6 });
      for (let y = top + 90; y < CH - 760; y += 190) for (let k = 0; k < 3; k++) { rrect(c, x0 + 60 + k * 160, y, 110, 130, 6, '#cfe8f4', { lw: 5 }); line(c, [[x0 + 60 + k * 160, y + 65], [x0 + 170 + k * 160, y + 65]], '#2b1f2a', 3); rrect(c, x0 + 52 + k * 160, y + 130, 126, 12, 3, '#f6f2ea', { lw: 3 }); }
      rrect(c, x0, CH - 700, 560, 30, 2, mix(FACH[(i + 8) % FACH.length], '#000000', 0.15), { lw: 4 });
      vitrine(c, x0 + 40, CH - 470, 330, 400, ((i % 4) + 4) % 4, t);
      rrect(c, x0 + 410, CH - 450, 120, 450, 6, '#6a4a3a', { lw: 5 }); rrect(c, x0 + 425, CH - 430, 90, 190, 4, '#bfe3f0', { lw: 3 }); circle(c, x0 + 505, CH - 220, 7, '#e8c040', { lw: 3 });
      toldo(c, x0 + 20, CH - 600, 370, TOLDO[((i % 5) + 5) % 5]);
    }
    fachadaMercado(c, 560, t, abre);
    // postes
    for (let k = -3; k < 6; k++) { const x = k * 1120 + 260; rrect(c, x - 12, CH - 980, 24, 1000, 8, '#3a4048', { lw: 4 }); line(c, [[x, CH - 970], [x + 90, CH - 1000]], '#3a4048', 10); ellipse(c, x + 100, CH - 990, 40, 16, '#f6f2d8', { lw: 4 }); }
    // calçada, meio-fio e rua
    vgrad(c, X0, CH, XW, 230, [[0, '#d6d0c4'], [1, '#bcb4a6']]);
    for (let x = X0; x < X0 + XW; x += 150) line(c, [[x, CH], [x - 40, CH + 226]], 'rgba(0,0,0,0.1)', 3);
    line(c, [[X0, CH + 110], [X0 + XW, CH + 110]], 'rgba(0,0,0,0.08)', 3);
    rrect(c, X0, CH + 224, XW, 28, 0, '#9a948a', { lw: 4 });
    vgrad(c, X0, CH + 252, XW, 900, [[0, '#55565e'], [1, '#3e3f46']]);
    for (let x = X0; x < X0 + XW; x += 260) rrect(c, x, CH + 560, 150, 18, 4, '#f2f0e6', { stroke: null });
  });
}
// carros passando na faixa da frente (desenhar DEPOIS dos personagens)
export function carrosRua(st, t, vel = 1) {
  st.mundo(c => {
    const lista = [[-1, '#e2302a', 0], [1, '#2f7fe0', 1700], [-1, '#f4c430', 3300], [1, '#35a868', 900]];
    for (const [d, cor, o] of lista) { const x = d > 0 ? ((t * 520 * vel + o) % 6000) - 2400 : 3600 - ((t * 460 * vel + o) % 6000); carro(c, x, d > 0 ? CH + 700 : CH + 520, 1.05, { cor, flip: d }); }
  });
}

// ---------- mercado por dentro ----------
const PROD = ['#e2302a', '#f4c430', '#2f7fe0', '#35a868', '#f08a30', '#8a5cc7', '#f2f2ec', '#e85a9a'];
function prateleira(c, x, w, topo, seed, cheio = 1) {
  rrect(c, x, topo, w, CH - topo + 10, 6, '#e8e8ee', { lw: 6 });
  const r = rng(seed), n = 5, dh = (CH - topo - 40) / n;
  for (let j = 0; j < n; j++) {
    const y = topo + 30 + (j + 1) * dh;
    let px = x + 16;
    while (px < x + w - 50) { const pw = 34 + Math.floor(r() * 3) * 10, ph = dh * (0.45 + r() * 0.35), cor = PROD[Math.floor(r() * PROD.length)];
      if (r() < 0.5) rrect(c, px, y - ph - 12, pw, ph, 4, cor, { lw: 3 }); else { rrect(c, px + 4, y - ph - 12, pw - 8, ph, 10, cor, { lw: 3 }); rrect(c, px + pw / 2 - 6, y - ph - 26, 12, 16, 3, '#f2f2ec', { lw: 2 }); }
      rrect(c, px + 4, y - ph * 0.6 - 12, pw - 8, ph * 0.25, 2, 'rgba(255,255,255,0.7)', { stroke: null });
      px += pw + 6; }
    rrect(c, x + 6, y - 12, w - 12, 18, 3, '#c8c8d2', { lw: 4 });
    for (let k = 0; k < 4; k++) rrect(c, x + 30 + k * (w - 60) / 4, y - 8, 30, 12, 2, '#ffe860', { lw: 2 });
  }
}
export function mercadoDentro(st, t, { luz = 1 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -1600, XW, CH + 1600, [[0, '#f4f0e4'], [1, '#ece4d0']]);
    rrect(c, X0, CH - 1120, XW, 70, 0, '#2f9a58', { stroke: null });
    for (let k = -6; k < 10; k++) { const x = k * 420; rrect(c, x - 140, CH - 1400, 280, 30, 8, '#ffffff', { lw: 4 }); glow(c, x, CH - 1360, 260, '#fffbe8', 0.35 * luz); line(c, [[x, CH - 1370], [x, CH - 1300]], '#5a5a62', 3); }
    for (let k = -4; k < 7; k++) { const x = k * 760 + 200; rrect(c, x - 70, CH - 1290, 140, 90, 8, '#2f9a58', { lw: 4 }); c.save(); c.font = '900 56px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText(String(((k + 10) % 9) + 1), x, CH - 1244); c.restore(); }
    for (let k = -5; k < 8; k++) prateleira(c, k * 520 - 250, 500, CH - 980, k + 40);
    vgrad(c, X0, CH, XW, 900, [[0, '#e0dcd4'], [1, '#c8c2b6']]);
    for (let x = X0; x < X0 + XW; x += 160) line(c, [[x, CH], [x - 100, CH + 900]], 'rgba(0,0,0,0.07)', 3);
    for (let y = CH + 80; y < CH + 900; y += 120) line(c, [[X0, y], [X0 + XW, y]], 'rgba(0,0,0,0.06)', 3);
  });
}
// ponta de gôndola em primeiro plano (esconde quem está atrás)
export function gondola(c, x, y = CH + 200, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -170, -1000, 340, 1000, 8, '#f2f2f6', { lw: 7 });
  rrect(c, -190, -1080, 380, 110, 10, '#e2302a', { lw: 6 }); for (let k = 0; k < 3; k++) star(c, -110 + k * 110, -1025, 26);
  const r = rng(77);
  for (let j = 0; j < 4; j++) { const yy = -820 + j * 210; for (let k = 0; k < 5; k++) { const cor = PROD[Math.floor(r() * PROD.length)]; rrect(c, -150 + k * 60, yy - 120, 50, 120, 8, cor, { lw: 3 }); rrect(c, -142 + k * 60, yy - 80, 34, 24, 2, 'rgba(255,255,255,0.75)', { stroke: null }); } rrect(c, -160, yy, 320, 18, 3, '#c8c8d2', { lw: 4 }); }
  for (let k = 0; k < 4; k++) for (let i = 0; i <= k; i++) circle(c, -90 + i * 60 + (3 - k) * 30 - 20, -40 - (3 - k) * 50, 26, '#f08a30', { lw: 3 });
  c.restore();
}
function star(c, x, y, r) { const p = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } poly(c, p, '#ffe860', { lw: 3 }); }
export function pilhaCestas(c, x, y) { for (let k = 0; k < 6; k++) cesta(c, x, y - k * 14, 1.1, 0, false); }

// ---------- cestinha ----------
export function cesta(c, x, y, s = 1, rot = 0, alca = true, cheia = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  if (cheia > 0) { rrect(c, -30, -34, 22, 40, 6, '#35a868', { lw: 3 }); circle(c, 14, -20, 18, '#f08a30', { lw: 3 }); rrect(c, 22, -40, 20, 44, 4, '#f2f2ec', { lw: 3 }); }
  shape(c, cc => { cc.moveTo(-54, -10); cc.lineTo(54, -10); cc.lineTo(44, 56); cc.lineTo(-44, 56); cc.closePath(); }, '#e2302a', { lw: 5 });
  for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) rrect(c, -36 + k * 20, 6 + j * 22, 12, 14, 3, '#a8201c', { stroke: null });
  if (alca) shape(c, cc => { cc.moveTo(-46, -10); cc.quadraticCurveTo(0, -90, 46, -10); }, null, { stroke: '#a8201c', lw: 8 });
  c.restore();
}
export const cestaMao = (c, s) => { cesta(c, 0, 66, 0.9, 0, true); };

// ---------- tela do celular em close (sem textos legíveis) ----------
export function telaCelular(c, x, y, s, t, { urgente = 1, digita = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, -40, 420, 150, 220, '#dca984', { lw: 6 }, 0.3);   // mão
  rrect(c, -230, -440, 460, 880, 56, '#16161c', { lw: 8 });
  rrect(c, -205, -400, 410, 800, 30, '#f4f6fa', { stroke: null });
  rrect(c, -205, -400, 410, 90, 30, '#2f7fe0', { stroke: null }); circle(c, -150, -355, 26, '#e8eef8', { stroke: null }); rrect(c, -110, -370, 150, 14, 7, '#e8eef8', { stroke: null }); rrect(c, -110, -346, 90, 10, 5, '#bcd2f0', { stroke: null });
  const bal = [[-1, 220], [-1, 160], [1, 250], [-1, 120], [1, 180]];
  bal.forEach(([d, w], i) => { const yy = -280 + i * 110; rrect(c, d < 0 ? -185 : 185 - w, yy, w, 70, 22, d < 0 ? '#e4e6ec' : '#7ad49a', { stroke: null }); for (let k = 0; k < 2; k++) rrect(c, (d < 0 ? -168 : 202 - w) , yy + 16 + k * 22, w * (k ? 0.5 : 0.8), 10, 5, 'rgba(0,0,0,0.22)', { stroke: null }); });
  rrect(c, -205, 230, 410, 170, 0, '#d8dce4', { stroke: null });
  for (let j = 0; j < 3; j++) for (let k = 0; k < 8; k++) { const on = digita && ((Math.floor(t * 14) + j * 3 + k * 5) % 11 === 0); rrect(c, -192 + k * 50, 246 + j * 50, 42, 40, 6, on ? '#9ab8e8' : '#ffffff', { stroke: null }); }
  if (urgente > 0) { const p = 1 + 0.2 * Math.abs(Math.sin(t * 10)); circle(c, 170, -400, 44 * p, '#e2302a', { lw: 6 }); rrect(c, 164, -430, 12, 40, 4, '#ffffff', { stroke: null }); circle(c, 170, -376, 7, '#ffffff', { stroke: null }); }
  ellipse(c, 60 + Math.sin(t * 22) * 60, 300 + Math.cos(t * 17) * 30, 46, 64, '#dca984', { lw: 6 }, -0.5);  // dedão digitando
  c.restore();
}

// ---------- relógio girando (transição "cinco minutos depois") ----------
export function relogioGira(c, x, y, r, u) {
  circle(c, x, y, r, '#fffaf0', { lw: 12 }); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; line(c, [[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], '#2b1f2a', 8); }
  const am = -Math.PI / 2 + u * TAU * 5, ah = -Math.PI / 2 + u * TAU * 5 / 12 + 1;
  line(c, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], '#2b1f2a', 16); line(c, [[x, y], [x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]], '#e2302a', 10); circle(c, x, y, 18, '#2b1f2a');
  // arco do tempo passando
  shape(c, cc => { cc.moveTo(x, y); cc.arc(x, y, r * 0.86, -Math.PI / 2, -Math.PI / 2 + (u * 5 % 1) * TAU); cc.closePath(); }, 'rgba(244,196,48,0.35)', { stroke: null });
}
