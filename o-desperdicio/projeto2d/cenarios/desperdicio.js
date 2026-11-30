// Cenários 16:9 de "Por que às vezes sentimos que estamos desperdiçando nossa própria vida?"
// Paleta fria: azul escuro, cinza, roxo acinzentado. Chão dos interiores em FL.
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, limb, sparkle } from '../motor/desenho.js';
import { skyline } from './infancia.js';

export const W = 1920, H = 1080, FL = 940;
const X0 = -1600, XW = 5200;

// ---------- vidro com chuva na frente da câmera (espaço de tela) ----------
export function janelaChuvaFrente(c, t, a = 1, { moldura = true } = {}) {
  if (a <= 0.01) return; c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(120,140,180,0.08)'; c.fillRect(0, 0, W, H);
  const r = rng(11);
  for (let i = 0; i < 70; i++) { const x = r() * W, sp = 40 + r() * 140, y = ((r() * H * 1.4 + t * sp) % (H * 1.4)) - 200, len = 30 + r() * 90; c.strokeStyle = 'rgba(200,215,240,0.35)'; c.lineWidth = 2 + r() * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.sin(y * 0.02) * 6, y + len / 2, x + 2, y + len); c.stroke(); c.fillStyle = 'rgba(220,230,250,0.45)'; c.beginPath(); c.ellipse(x + 2, y + len, 4, 6, 0, 0, TAU); c.fill(); }
  for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H; c.fillStyle = `rgba(220,230,255,${0.12 + r() * 0.2})`; c.beginPath(); c.arc(x, y, 1.5 + r() * 3, 0, TAU); c.fill(); }
  if (moldura) { c.fillStyle = '#0c0e16'; c.fillRect(0, 0, W, 40); c.fillRect(0, H - 40, W, 40); c.fillRect(0, 0, 40, H); c.fillRect(W - 40, 0, 40, H); c.fillRect(W / 2 - 14, 0, 28, H); c.fillRect(0, H / 2 - 12, W, 24); }
  c.restore();
}
// chuva caindo no ar (exteriores)
export function chuvaAr(c, t, a = 1, n = 160) { if (a <= 0.01) return; const r = rng(5); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(190,205,235,0.45)'; c.lineWidth = 2; for (let i = 0; i < n; i++) { const x0 = r() * (W + 400) - 200, sp = 900 + r() * 600, y = ((r() * H + t * sp) % (H + 100)) - 50, x = x0 - (y * 0.15); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 34); c.stroke(); } c.restore(); }
export function neblina(c, t, a = 0.5, y0 = 600) { if (a <= 0.01) return; for (let i = 0; i < 8; i++) cloud(c, ((t * (10 + i * 3) + i * 600) % 3400) - 900, y0 + (i % 4) * 90, 260 + (i % 3) * 60, `rgba(150,160,190,${0.18 * a})`, { seed: i + 20 }); }

// ---------- relógio de parede ----------
export function relogio(c, x, y, r, horas, { cor = '#2a2e3c', tic = 0 } = {}) {
  circle(c, x, y, r, cor, { lw: 6 }); circle(c, x, y, r * 0.86, '#d8dce6', { lw: 3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(c, [[x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]], '#2b1f2a', i % 3 ? 3 : 6); }
  const ah = (horas / 12) * TAU - Math.PI / 2, am = (horas % 1) * TAU - Math.PI / 2, as = tic * TAU / 60 - Math.PI / 2;
  line(c, [[x, y], [x + Math.cos(ah) * r * 0.45, y + Math.sin(ah) * r * 0.45]], '#2b1f2a', 8); line(c, [[x, y], [x + Math.cos(am) * r * 0.68, y + Math.sin(am) * r * 0.68]], '#2b1f2a', 5);
  line(c, [[x, y], [x + Math.cos(as) * r * 0.72, y + Math.sin(as) * r * 0.72]], '#b8404a', 2); circle(c, x, y, 6, '#2b1f2a', { stroke: null });
}
// calendário de mesa/parede: rotulo discreto (mês) e folha virando (vira 0..1)
export function calendario(c, x, y, s, rotulo, vira = 0, prox = '') {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -110, -130, 220, 250, 10, '#d8dce6', { lw: 5 }); rrect(c, -110, -130, 220, 56, 10, '#5a6688', { lw: 5 });
  c.font = '800 34px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#eef0f6'; c.fillText(vira > 0.5 ? prox : rotulo, 0, -102);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) rrect(c, -92 + i * 26, -58 + j * 32, 20, 22, 3, (i + j * 7) % 9 === 0 ? '#9aa6c4' : '#eef0f6', { stroke: null });
  if (vira > 0.02 && vira < 0.98) { c.save(); c.translate(0, -74); c.scale(1, Math.cos(vira * Math.PI)); rrect(c, -110, 0, 220, 194, 6, '#eef0f6', { lw: 4 }); c.restore(); }
  for (const s2 of [-1, 1]) circle(c, s2 * 60, -130, 10, '#3a3e4a', { lw: 3 });
  c.restore();
}

// ---------- vista de cima: deitado na cama olhando o teto ----------
export function camaTopo(st, t, desenha, { luz = 0.1 } = {}) {
  st.mundo(c => {
    c.fillStyle = mix('#14161f', '#4a4e60', luz); c.fillRect(X0, -1000, XW, 3000);
    for (let x = X0; x < X0 + XW; x += 140) line(c, [[x, -1000], [x, 2000]], 'rgba(0,0,0,0.25)', 3);
    rrect(c, 560, -120, 800, 1400, 30, mix('#2a2e3e', '#7a8098', luz), { lw: 8 });
    rrect(c, 600, -80, 720, 1320, 24, mix('#3a3f52', '#c8ccd8', luz), { lw: 5 });
    rrect(c, 700, 370, 520, 220, 60, mix('#4a5064', '#e2e4ec', luz), { lw: 6 });
    rrect(c, 1380, 300, 220, 220, 12, mix('#2a2420', '#7a6a58', luz), { lw: 6 });
    desenha(c);
  });
}
export function cobertorTopo(c, t, y = 650, luz = 0.1) { const o = Math.sin(t * 1.2) * 4; shape(c, cc => { cc.moveTo(600, y + o); cc.quadraticCurveTo(960, y - 30 + o, 1320, y + o); cc.lineTo(1320, 1260); cc.lineTo(600, 1260); cc.closePath(); }, mix('#2a3448', '#6a7898', luz), { lw: 6 }); c.save(); c.globalAlpha = 0.18; for (let k = 0; k < 5; k++) line(c, [[660 + k * 130, y + 40], [640 + k * 130, 1240]], '#ffffff', 5); c.restore(); }

// ---------- banheiro com espelho ----------
export function banheiro(st, t, reflexo, { luz = 0.4 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, mix('#1e2230', '#6a7488', luz)], [1, mix('#262a38', '#7a8498', luz)]]);
    for (let y = 300; y < FL; y += 60) for (let x = -600; x < 2600; x += 60) rrect(c, x + (y / 60 % 2) * 30, y, 56, 56, 3, mix('#2a3040', '#8a96aa', luz), { lw: 2 });
    rrect(c, 660, 40, 600, 520, 16, '#5a6070', { lw: 8 });
    c.save(); c.beginPath(); c.roundRect(680, 60, 560, 480, 10); c.clip(); vgrad(c, 680, 60, 560, 480, [[0, mix('#283040', '#8a98b0', luz)], [1, mix('#1e2432', '#7a88a0', luz)]]); if (reflexo) reflexo(c); c.save(); c.globalAlpha = 0.15; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(700, 60); c.lineTo(820, 60); c.lineTo(700, 300); c.fill(); c.restore(); c.restore();
    rrect(c, 760, 610, 400, 60, 14, mix('#8a90a0', '#e0e4ec', luz), { lw: 6 }); rrect(c, 820, 670, 280, 270, 6, mix('#4a5060', '#a8aebb', luz), { lw: 6 }); line(c, [[960, 610], [960, 570], [1000, 570]], '#9aa0ae', 8);
    vgrad(c, X0, FL, XW, 800, [[0, mix('#1a1d28', '#5a6070', luz)], [1, '#14161e']]);
    glow(c, 960, 0, 500, '#c8d4ff', 0.2 + luz * 0.3);
  });
}

// ---------- escritório (open space à noite) ----------
export function escritorio(st, t, { luz = 0.25 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, '#1a1e2c'], [1, '#262a3a']]);
    for (let k = 0; k < 4; k++) { const x = -200 + k * 620; rrect(c, x, 80, 480, 360, 6, '#0e1220', { lw: 6 }); c.save(); c.beginPath(); c.rect(x, 80, 480, 360); c.clip(); skyline(c, x - 40, 440, 560, t, { noite: 1, cor: '#141828', seed: 30 + k, escala: 0.8 }); c.restore(); }
    for (let k = 0; k < 10; k++) { const x = -400 + k * 330; line(c, [[x, -600], [x + 60, 40]], 'rgba(200,210,255,0.06)', 30); }
    vgrad(c, X0, FL, XW, 800, [[0, '#2a2e3a'], [1, '#1a1c26']]);
    for (let k = 0; k < 4; k++) mesaPC(c, -300 + k * 700, FL, t, 0.6);
  });
}
export function mesaPC(c, x, y, t, tela = 1) {
  rrect(c, x - 260, y - 300, 520, 26, 6, '#4a4e5c', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * 230 - 10, y - 274, 20, 274, 3, '#3a3e4a', { lw: 4 });
  rrect(c, x - 140, y - 520, 280, 190, 10, '#1a1c24', { lw: 6 }); rrect(c, x - 124, y - 504, 248, 158, 4, mix('#1a2030', '#8ab0d8', tela), { stroke: null }); for (let k = 0; k < 5; k++) rrect(c, x - 104, y - 484 + k * 28, 120 + (k * 37) % 90, 10, 4, 'rgba(30,40,60,0.45)', { stroke: null }); rrect(c, x - 20, y - 330, 40, 30, 3, '#2a2c34', { lw: 3 });
  if (tela > 0) glow(c, x, y - 420, 300, '#8ab0e8', 0.35 * tela);
}

// ---------- estação movimentada ----------
export function estacao(st, t, { trem = -1, luz = 0.3 } = {}) {
  st.camada(0.5, c => {
    vgrad(c, X0, -800, XW, 1800, [[0, '#141826'], [1, '#2a3044']]);
    for (let k = -3; k < 8; k++) { const x = k * 520; shape(c, cc => { cc.moveTo(x, 700); cc.lineTo(x, 160); cc.quadraticCurveTo(x + 260, -120, x + 520, 160); }, null, { stroke: '#3a4058', lw: 16 }); for (let j = 0; j < 5; j++) line(c, [[x + j * 104, 160 - Math.sin(j / 5 * Math.PI) * 220], [x + j * 104, 700]], 'rgba(120,130,170,0.15)', 4); }
    // painel de partidas
    rrect(c, 640, 120, 640, 220, 10, '#0c0e14', { lw: 6 }); for (let j = 0; j < 5; j++) { rrect(c, 670, 150 + j * 36, 200, 20, 3, '#c8a840', { stroke: null }); rrect(c, 900, 150 + j * 36, 280, 20, 3, 'rgba(200,170,70,0.5)', { stroke: null }); rrect(c, 1200, 150 + j * 36, 50, 20, 3, (Math.floor(t * 2 + j) % 3 === 0) ? '#e8c860' : '#8a7a40', { stroke: null }); }
    for (let k = 0; k < 6; k++) { const x = -400 + k * 560; glow(c, x, 60, 260, '#c8d4ff', 0.25); circle(c, x, 60, 18, '#e8ecf8', { stroke: null }); }
  });
  st.mundo(c => {
    if (trem >= 0) { const x = lerp(-3000, 3600, trem); rrect(c, x, 560, 2600, 330, 30, '#4a5268', { lw: 8 }); for (let k = 0; k < 14; k++) rrect(c, x + 60 + k * 180, 620, 130, 110, 10, '#c8d0e0', { lw: 4 }); rrect(c, x, 800, 2600, 30, 0, '#b04a4a', { stroke: null }); }
    vgrad(c, X0, 880, XW, 900, [[0, '#4a4e5c'], [1, '#2a2c36']]); rrect(c, X0, 880, XW, 26, 0, '#c8b040', { stroke: null });
    for (let x = X0; x < X0 + XW; x += 200) line(c, [[x, 906], [x - 140, 1800]], 'rgba(0,0,0,0.18)', 3);
  });
}

// ---------- corredor de portas na neblina ----------
export function corredorPortas(st, t, abertas = [], { n = 7 } = {}) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, '#1a1c2a'], [1, '#2e3044']]);
    vgrad(c, X0, FL, XW, 800, [[0, '#3a3c4e'], [1, '#1e2030']]);
    for (let k = 0; k < n; k++) { const x = -60 + k * 340, a = clamp(abertas[k] || 0);
      rrect(c, x - 10, 380, 220, 570, 6, '#5a5e72', { lw: 6 });
      if (a > 0) { vgrad(c, x, 390, 200, 550, [[0, '#f2e4c0'], [1, '#c8b890']]); glow(c, x + 100, 660, 260, '#ffe8c0', 0.5 * a); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.18 * a; c.fillStyle = '#ffe8c0'; c.beginPath(); c.moveTo(x, FL); c.lineTo(x + 200, FL); c.lineTo(x + 300, FL + 260); c.lineTo(x - 100, FL + 260); c.fill(); c.restore(); }
      const fw = 200 * Math.cos(a * 1.3); poly(c, [[x, 390], [x + fw, 390 + 20 * a], [x + fw, 940 - 20 * a], [x, 940]], '#3a3e52', { lw: 5 }); if (fw > 40) circle(c, x + fw - 24, 680, 10, '#c8b040', { lw: 3 });
    }
  });
}

// ---------- quadro de planos (cortiça) ----------
export function quadroPlanos(c, x, y, t, poeira = 0.5) {
  rrect(c, x - 330, y - 230, 660, 460, 10, '#6a5440', { lw: 8 }); rrect(c, x - 310, y - 210, 620, 420, 6, '#a08060', { stroke: null });
  // mapa com alfinetes (lugares)
  c.save(); c.translate(x - 160, y - 60); c.rotate(-0.05); rrect(c, -130, -110, 260, 180, 4, '#c8d8d0', { lw: 4 }); shape(c, cc => { cc.moveTo(-100, -60); cc.quadraticCurveTo(-40, -100, 20, -50); cc.quadraticCurveTo(80, -20, 100, 30); cc.quadraticCurveTo(20, 50, -60, 30); cc.closePath(); }, '#9ab88a', { lw: 3 }); for (const [px, py] of [[-50, -30], [40, -10], [70, 30]]) { circle(c, px, py, 9, '#c84a4a', { lw: 2 }); line(c, [[px, py], [px + 6, py + 16]], '#3a3a3a', 2); } c.restore();
  // foto com amigos (pessoas)
  c.save(); c.translate(x + 150, y - 90); c.rotate(0.08); rrect(c, -100, -90, 200, 170, 4, '#eeeae0', { lw: 4 }); rrect(c, -86, -76, 172, 120, 2, '#7a8aa8', { stroke: null }); for (let i = 0; i < 3; i++) { circle(c, -50 + i * 50, -30, 18, ['#d6ab88', '#c8906a', '#f0c8a8'][i], { lw: 2 }); rrect(c, -64 + i * 50, -12, 28, 50, 8, ['#2e3342', '#7a5a8a', '#4a7a8a'][i], { lw: 2 }); } c.restore();
  // bilhete de viagem e anotações sem texto
  c.save(); c.translate(x + 140, y + 120); c.rotate(-0.1); rrect(c, -110, -40, 220, 80, 6, '#e0c890', { lw: 4 }); line(c, [[40, -40], [40, 40]], '#a08050', 3); for (let k = 0; k < 3; k++) line(c, [[-90, -16 + k * 16], [20 - k * 20, -16 + k * 16]], '#8a6a40', 3); c.restore();
  for (const [px, py, r] of [[x - 220, y + 140, 0.1], [x - 60, y + 130, -0.12]]) { c.save(); c.translate(px, py); c.rotate(r); rrect(c, -60, -50, 120, 100, 3, '#e8e090', { lw: 3 }); for (let k = 0; k < 3; k++) line(c, [[-40, -20 + k * 20], [40 - k * 10, -20 + k * 20]], '#8a8050', 3); c.restore(); }
  if (poeira > 0) { c.save(); c.globalAlpha = poeira * 0.4; c.fillStyle = '#9aa0b0'; c.fillRect(x - 310, y - 210, 620, 420); c.restore(); }
}

// ---------- estrada na neblina (versões que ficam para trás) ----------
export function estradaNeblina(st, t) {
  st.camada(0.2, c => { vgrad(c, X0, -800, XW, 1900, [[0, '#2a2e40'], [0.7, '#5a6078'], [1, '#7a8098']]); });
  st.camada(0.4, c => { for (let k = 0; k < 16; k++) { const x = -900 + k * 300; c.globalAlpha = 0.5; line(c, [[x, 700], [x, 380 + (k % 3) * 40]], '#3a3e50', 14); for (let j = 0; j < 3; j++) circle(c, x + (j - 1) * 30, 380 + (k % 3) * 40 + j * 20, 50, '#3a3e50', { stroke: null }); c.globalAlpha = 1; } });
  st.mundo(c => { vgrad(c, X0, 700, XW, 1200, [[0, '#6a7088'], [1, '#3a3e50']]); shape(c, cc => { cc.moveTo(X0, 980); cc.lineTo(X0 + XW, 980); cc.lineTo(X0 + XW, 1100); cc.lineTo(X0, 1100); cc.closePath(); }, '#4a4e60', { lw: 4 }); for (let x = X0; x < X0 + XW; x += 220) rrect(c, x, 1030, 110, 10, 4, 'rgba(220,220,230,0.5)', { stroke: null }); });
}

// ---------- palco e bastidores ----------
export function palco(st, t, abre = 0) {
  st.mundo(c => {
    vgrad(c, X0, -600, XW, 1600, [[0, '#0e0e16'], [1, '#1a1a26']]);
    // bastidores (atrás): bagunça, contas, cadeira
    rrect(c, 300, 200, 1320, 740, 4, '#1e2030', { lw: 6 }); for (let k = 0; k < 6; k++) rrect(c, 360 + k * 200, 300 + (k % 2) * 30, 150, 90, 4, '#2a2e40', { lw: 3 });
    // palco
    rrect(c, -200, 900, 2320, 60, 4, '#4a3428', { lw: 6 }); vgrad(c, X0, 960, XW, 800, [[0, '#2a1e18'], [1, '#120c0a']]);
    // holofote
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.25 * (1 - abre * 0.7); c.fillStyle = '#fff0c8'; c.beginPath(); c.moveTo(900, -200); c.lineTo(1020, -200); c.lineTo(1260, 960); c.lineTo(660, 960); c.fill(); c.restore();
  });
}
export function cortinas(c, abre, t) { const w = lerp(1000, 120, abre); for (const s of [-1, 1]) { const x = s < 0 ? -200 : 2120 - w; shape(c, cc => { cc.moveTo(x, -200); cc.lineTo(x + w, -200); for (let k = 0; k <= 8; k++) cc.lineTo(x + w - (s < 0 ? 0 : 0) + Math.sin(k + t) * 8 * (k % 2 ? 1 : -1), -200 + k * 150); cc.lineTo(x, 1000); cc.closePath(); }, '#6a1e2a', { lw: 6 }); c.save(); c.globalAlpha = 0.3; for (let k = 0; k < 6; k++) line(c, [[x + k * w / 6, -200], [x + k * w / 6 + 10, 1000]], '#2a0a10', 8); c.restore(); } rrect(c, -200, -220, 2320, 120, 4, '#5a1824', { lw: 6 }); }

// ---------- escadaria (todos sobem, ele sentado no primeiro degrau) ----------
export function escadaria(st, t) {
  st.camada(0.2, c => { vgrad(c, X0, -900, XW, 2000, [[0, '#1e2234'], [1, '#4a5068']]); neblina(c, t, 0.7, 300); });
  st.mundo(c => { vgrad(c, X0, FL, XW, 800, [[0, '#3a3e50'], [1, '#1e2030']]); for (let k = 0; k < 16; k++) { const x = 300 + k * 110, y = FL - k * 70; rrect(c, x, y - 70, 3000, 70, 2, mix('#5a6078', '#9aa0b8', k / 16), { lw: 4 }); } });
}
export const degrau = k => [300 + k * 110 + 55, FL - k * 70 - 70];

// ---------- pista com largadas diferentes ----------
export function pista(st, t) {
  st.camada(0.2, c => vgrad(c, X0, -900, XW, 2000, [[0, '#2a2e40'], [1, '#5a6078']]));
  st.mundo(c => { vgrad(c, X0, 620, XW, 1200, [[0, '#6a4a48'], [1, '#4a3634']]); for (let k = 0; k < 5; k++) line(c, [[X0, 680 + k * 90], [X0 + XW, 680 + k * 90]], 'rgba(230,230,240,0.6)', 5); });
}
export function barreira(c, x, y, h = 120) { for (const s of [-1, 1]) line(c, [[x + s * 50, y], [x + s * 50, y - h]], '#c8c8d0', 8); rrect(c, x - 70, y - h - 10, 140, 26, 4, '#e8e8ee', { lw: 4 }); rrect(c, x - 40, y - h - 10, 26, 26, 2, '#c84a4a', { stroke: null }); rrect(c, x + 14, y - h - 10, 26, 26, 2, '#c84a4a', { stroke: null }); }

// ---------- orbes de memória ----------
export function orbe(c, x, y, r, cor, a = 1, icone = null, t = 0) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; glow(c, x, y, r * 2.2, cor, 0.6); circle(c, x, y, r, mix(cor, '#ffffff', 0.25), { stroke: mix(cor, '#000000', 0.3), lw: 4 }); ellipse(c, x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.15, 'rgba(255,255,255,0.6)', { stroke: null }, -0.5); if (icone) { c.save(); c.translate(x, y); c.scale(r / 60, r / 60); icone(c, t); c.restore(); } c.restore(); }
export const ICONES = {
  bike: c => { circle(c, -22, 10, 16, null, { stroke: '#2b1f2a', lw: 5 }); circle(c, 22, 10, 16, null, { stroke: '#2b1f2a', lw: 5 }); line(c, [[-22, 10], [0, -14], [22, 10]], '#2b1f2a', 5); },
  praia: c => { circle(c, 18, -16, 14, '#ffd040', { lw: 3 }); shape(c, cc => { cc.moveTo(-40, 14); cc.quadraticCurveTo(-20, 0, 0, 14); cc.quadraticCurveTo(20, 28, 40, 14); }, null, { stroke: '#2a6ab0', lw: 6 }); },
  bolo: c => { rrect(c, -30, -6, 60, 34, 6, '#e88aa8', { lw: 4 }); line(c, [[0, -6], [0, -26]], '#2b1f2a', 4); ellipse(c, 0, -32, 5, 8, '#ffb030', { stroke: null }); },
  pipa: c => { poly(c, [[0, -34], [24, 0], [0, 30], [-24, 0]], '#e2473a', { lw: 4 }); line(c, [[0, 30], [10, 50]], '#2b1f2a', 3); },
  joaninha: c => { circle(c, 0, 4, 26, '#d8302a', { lw: 4 }); circle(c, 0, -20, 12, '#2b1f2a', { stroke: null }); line(c, [[0, -10], [0, 30]], '#2b1f2a', 3); for (const [x, y] of [[-12, 0], [12, 0], [-10, 16], [10, 16]]) circle(c, x, y, 4, '#2b1f2a', { stroke: null }); },
  neve: c => { for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI; line(c, [[-Math.cos(a) * 30, -Math.sin(a) * 30], [Math.cos(a) * 30, Math.sin(a) * 30]], '#ffffff', 5); } },
};

// ---------- filtros ----------
export function noite(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.6 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.45 * a; c.fillStyle = '#5a6a9a'; c.fillRect(0, 0, W, H); c.restore(); }
export function lembranca(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.45 * a; c.fillStyle = '#e8b070'; c.fillRect(0, 0, W, H); c.restore(); const g = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(240,225,200,0)'); g.addColorStop(1, `rgba(240,225,200,${0.6 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function particulas(c, t, a = 1, cor = '#e8ecff') { if (a <= 0.01) return; const r = rng(8); for (let i = 0; i < 50; i++) { const x = r() * W, y = ((r() * H - t * (12 + r() * 24)) % H + H) % H; sparkle(c, x + Math.sin(t * 0.7 + i) * 24, y, 4 + r() * 7, cor, a * (0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + i)))); } }
