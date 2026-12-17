// "Tipos de pessoas quando querem pedir desculpas" — lanchonete, praça, banheiro com espelho, perfil e balão de fala.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut, easeBack } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { PISO, RODAPE, janela, quadroParede, piso, rodape, relogio, planta } from './ansiedade.js';
export * from './atencao.js';

// ================== LANCHONETE ==================
export const BALCAO_TOPO = 1330;
function hamb(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-40, 0); cc.quadraticCurveTo(-40, -40, 0, -42); cc.quadraticCurveTo(40, -40, 40, 0); cc.closePath(); }, '#e0a050', { lw: 3 }); rrect(c, -44, 0, 88, 10, 4, '#4ab04a', { stroke: null }); rrect(c, -42, 10, 84, 14, 5, '#7a3a1e', { lw: 3 }); rrect(c, -40, 24, 80, 12, 5, '#e0a050', { lw: 3 }); for (const [a, b] of [[-14, -26], [6, -30], [20, -20]]) ellipse(c, a, b, 3, 2, '#fff4d0', { stroke: null }); c.restore(); }
function batata(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); for (let k = -3; k <= 3; k++) rrect(c, k * 9 - 4, -50 + Math.abs(k) * 4, 8, 50, 2, '#f4c430', { lw: 2 }); poly(c, [[-34, -20], [34, -20], [26, 30], [-26, 30]], '#e2473a', { lw: 3 }); c.restore(); }
function bebida(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-24, -40], [24, -40], [18, 30], [-18, 30]], '#f4f0e8', { lw: 3 }); rrect(c, -26, -48, 52, 10, 4, '#e2473a', { lw: 3 }); line(c, [[6, -48], [14, -78]], '#3ab0c8', 6); c.restore(); }
export const LANCHONETE = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#f0d27a'], [1, '#e8b85a']]);
    // faixa de azulejo
    for (let X = Math.floor(x0 / 50) * 50; X < x1; X += 50) for (let y = 1150; y < RODAPE; y += 50) rrect(c, X + 2, y + 2, 46, 46, 3, ((X + y) / 50) % 2 ? '#f4f0e6' : '#e2473a', { stroke: 'rgba(0,0,0,0.08)', lw: 2 });
    // quadro de menu (só figuras)
    rrect(c, 60, 720, 560, 260, 12, '#2a2226', { lw: 6 });
    for (let k = 0; k < 3; k++) { const mx = 150 + k * 180; rrect(c, mx - 70, 750, 140, 190, 10, '#3a3036', { stroke: 'rgba(255,255,255,0.15)', lw: 2 }); [hamb, batata, bebida][k](c, mx, 860, 1.1); circle(c, mx, 925, 10, '#f4c430', { stroke: null }); }
    for (const lx of [190, 520]) { line(c, [[lx, -400], [lx, 660]], '#1a1a1a', 4); shape(c, cc => { cc.moveTo(lx - 46, 700); cc.lineTo(lx - 26, 660); cc.lineTo(lx + 26, 660); cc.lineTo(lx + 46, 700); cc.closePath(); }, '#e2473a', { lw: 4 }); glow(c, lx, 730, 260, '#fff0c0', 0.5); }
    // porta de vidro à direita
    rrect(c, 760, 860, 280, 620, 6, '#c8ccd4', { lw: 6 }); vgrad(c, 776, 876, 248, 588, [[0, '#a8d8f0'], [1, '#e0f0f8']]);
    for (const k of [0, 1]) line(c, [[800 + k * 70, 900], [900 + k * 70, 1100]], 'rgba(255,255,255,0.6)', 14);
    rrect(c, 790, 1150, 16, 90, 6, '#8a8e96', { lw: 3 });
    rodape(c, x0, x1, '#a83228');
  },
  chao(c, x0, x1) { vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#e8e4dc'], [1, '#bcb6ac']]); for (let X = Math.floor(x0 / 120) * 120; X < x1; X += 120) for (let y = RODAPE; y < 2300; y += 80) rrect(c, X + (y / 80 % 2) * 60, y, 60, 40, 0, 'rgba(0,0,0,0.06)', { stroke: null }); },
};
export function balcao(c, x0, x1) { rrect(c, x0, BALCAO_TOPO, x1 - x0, 30, 6, '#5a3a2a', { lw: 5 }); rrect(c, x0 + 10, BALCAO_TOPO + 30, x1 - x0 - 20, PISO - BALCAO_TOPO - 30, 6, '#e2473a', { lw: 5 }); for (let X = x0 + 40; X < x1 - 20; X += 120) rrect(c, X, BALCAO_TOPO + 80, 80, 8, 4, 'rgba(255,255,255,0.5)', { stroke: null }); }
export const MESA_L = 1480;
export function mesaLanche(c, x, w = 420) { ellipse(c, x, MESA_L, w / 2, 26, '#f4f0e8', { lw: 5 }); rrect(c, x - 14, MESA_L + 20, 28, PISO - MESA_L - 20, 4, '#8a8e96', { lw: 4 }); ellipse(c, x, PISO, 80, 14, '#8a8e96', { lw: 4 }); }
export function bandeja(c, x, y) { rrect(c, x - 90, y - 12, 180, 14, 5, '#e2473a', { lw: 3 }); batata(c, x - 40, y - 12, 0.6); hamb(c, x + 40, y - 30, 0.55); }
// copo com canudo na mão (maoD/maoE)
export const copoMao = (c, s) => { c.save(); c.rotate(-0.1 * s); c.scale(0.7, 0.7); poly(c, [[-22, -84], [22, -84], [17, 0], [-17, 0]], '#f4f0e8', { lw: 3.5 }); rrect(c, -24, -92, 48, 10, 4, '#e2473a', { lw: 3 }); line(c, [[6, -92], [12, -124]], '#3ab0c8', 6); c.restore(); };
// ================== PRAÇA ==================
export const PRACA = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#8ac8f0'], [1, '#e8f0f0']]);
    for (let i = -4; i < 14; i++) { const bx = i * 150, bh = 300 + ((i * 97) % 260 + 260) % 260; rrect(c, bx, RODAPE - 260 - bh, 130, bh + 40, 4, i % 2 ? '#c8b8a8' : '#b0a8b8', { stroke: 'rgba(0,0,0,0.15)', lw: 3 }); for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) rrect(c, bx + 20 + j * 56, RODAPE - 230 - bh + k * 70, 36, 40, 3, '#e8f0f8', { stroke: null, alpha: 0.7 }); }
    for (const tx of [-200, 300, 840, 1300]) { rrect(c, tx - 16, RODAPE - 330, 32, 330, 6, '#7a5a3a', { lw: 4 }); for (const [dx, dy, r] of [[0, -420, 130], [-90, -350, 100], [90, -350, 100]]) circle(c, tx + dx, RODAPE + dy, r, '#4a9a4a', { lw: 5 }); }
    rrect(c, x0, RODAPE - 70, x1 - x0, 70, 0, '#8aba6a', { stroke: null });
    rodape(c, x0, x1, '#6a8a5a');
  },
  chao(c, x0, x1) { vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#d8d0c0'], [1, '#b0a898']]); for (let X = Math.floor(x0 / 140) * 140; X < x1; X += 140) line(c, [[X, RODAPE], [X + (X - 540) * 0.6, 2400]], 'rgba(0,0,0,0.1)', 3); for (const y of [RODAPE + 70, RODAPE + 190]) line(c, [[x0, y], [x1, y]], 'rgba(0,0,0,0.1)', 3); },
};
export function banco(c, x) { rrect(c, x - 200, 1470, 400, 24, 6, '#a8743a', { lw: 4 }); rrect(c, x - 200, 1360, 400, 22, 6, '#a8743a', { lw: 4 }); for (const sx of [x - 170, x + 150]) rrect(c, sx, 1494, 20, PISO - 1494, 4, '#3a3a40', { lw: 3 }); }
// ================== BANHEIRO VISTO "DE DENTRO DO ESPELHO" ==================
export const BANHO2 = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#cfe6ea'], [1, '#e2f0f0']]);
    for (let y = 1000; y < RODAPE; y += 60) for (let X = Math.floor(x0 / 60) * 60; X < x1; X += 60) rrect(c, X + 2, y + 2, 56, 56, 4, (X / 60 + y / 60) % 2 ? '#a8d4dc' : '#b8dce2', { stroke: 'rgba(0,0,0,0.08)', lw: 2 });
    rrect(c, 720, 820, 260, 660, 6, '#f4f0e8', { lw: 5 }); circle(c, 940, 1170, 12, '#c8c0b0', { lw: 3 });   // porta
    shape(c, cc => { cc.moveTo(60, 780); cc.lineTo(360, 780); cc.quadraticCurveTo(330, 1100, 360, 1480); cc.lineTo(60, 1480); cc.quadraticCurveTo(90, 1100, 60, 780); cc.closePath(); }, '#f0a0b0', { lw: 5 });   // cortina do box
    for (let k = 0; k < 6; k++) line(c, [[90 + k * 46, 800], [86 + k * 46, 1460]], 'rgba(0,0,0,0.08)', 4);
    line(c, [[40, 770], [380, 770]], '#c8c0b0', 10);
    rrect(c, 470, 960, 26, 220, 6, '#c8c0b0', { lw: 4 }); shape(c, cc => { cc.moveTo(440, 990); cc.lineTo(530, 990); cc.lineTo(520, 1170); cc.lineTo(450, 1170); cc.closePath(); }, '#7ab8e8', { lw: 4 });
    rodape(c, x0, x1, '#8ab0b8');
  },
  chao(c, x0, x1) { vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#dcd8d0'], [1, '#b0aca4']]); },
};
// moldura do espelho (em coordenadas de tela) + borda da pia embaixo
export function molduraEspelho(c, W, H, t) {
  c.save(); c.fillStyle = '#e8e0d2'; c.beginPath(); c.rect(0, 0, W, H); c.roundRect(70, 140, W - 140, H - 470, 40); c.fill('evenodd');
  c.strokeStyle = OUT; c.lineWidth = 8; c.beginPath(); c.roundRect(70, 140, W - 140, H - 470, 40); c.stroke();
  c.globalAlpha = 0.18; c.strokeStyle = '#ffffff'; c.lineWidth = 30; for (const k of [0, 1]) { c.beginPath(); c.moveTo(140 + k * 90, 220); c.lineTo(300 + k * 90, 520); c.stroke(); } c.globalAlpha = 1;
  rrect(c, -20, H - 300, W + 40, 60, 20, '#f8f6f2', { lw: 6 }); rrect(c, -20, H - 240, W + 40, 260, 0, '#e8e4dc', { lw: 6 });
  rrect(c, 140, H - 360, 50, 60, 10, '#3ab0c8', { lw: 4 }); line(c, [[W - 220, H - 300], [W - 220, H - 370], [W - 270, H - 370]], '#b8c0c8', 16);
  c.restore();
}
// ================== BALÃO DE FALA (texto pedido pelo usuário) ==================
export function falaBalao(c, x, y, txt, k = 1, { lado = 1, tam = 40, rabo = null } = {}) {
  if (k <= 0.01) return;
  c.save(); c.font = `700 ${tam}px "Inter", sans-serif`; const w = c.measureText(txt).width + 60, h = tam + 44;
  const e = easeBack(clamp(k * 1.4)); c.translate(x, y); c.scale(e, e); c.globalAlpha *= clamp(k * 3);
  const bx = lado > 0 ? -30 : -w + 30;
  shape(c, cc => { cc.roundRect(bx, -h, w, h, h / 2); }, '#ffffff', { lw: 5 });
  shape(c, cc => { cc.moveTo(-4, -6); cc.lineTo(rabo ? rabo[0] : 10 * lado, rabo ? rabo[1] : 44); cc.lineTo(26 * lado, -6); }, '#ffffff', { lw: 5 });
  rrect(c, bx + 6 + (lado > 0 ? 0 : 0), -10, w - 12, 8, 4, '#ffffff', { stroke: null });
  c.fillStyle = '#1a1a20'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(txt, bx + 30, -h / 2 + 2);
  c.restore();
}
// ================== TELA DE PERFIL (rede social, sem texto) ==================
export function telaPerfil(c, cx, cy, s, { t = 0, aberto = 0, curtir = 0, rolagem = 0, cor = '#3ab060' } = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  glow(c, 0, 0, 640, '#bfe4ff', 0.22);
  rrect(c, -240, -470, 480, 940, 56, '#111116', { lw: 6 });
  c.save(); c.beginPath(); c.roundRect(-218, -448, 436, 896, 40); c.clip();
  rrect(c, -220, -450, 440, 900, 0, '#ffffff', { stroke: null });
  c.save(); c.translate(0, -rolagem);
  circle(c, -130, -330, 64, cor, { lw: 4 }); circle(c, -130, -350, 24, '#fbf7ef', { stroke: null }); ellipse(c, -130, -300, 36, 20, '#fbf7ef', { stroke: null });
  for (let k = 0; k < 3; k++) { rrect(c, -20 + k * 76, -370, 50, 18, 6, 'rgba(0,0,0,0.6)', { stroke: null }); rrect(c, -24 + k * 76, -340, 58, 10, 5, 'rgba(0,0,0,0.25)', { stroke: null }); }
  rrect(c, -190, -240, 220, 14, 7, 'rgba(0,0,0,0.55)', { stroke: null }); rrect(c, -190, -214, 300, 10, 5, 'rgba(0,0,0,0.2)', { stroke: null });
  rrect(c, -190, -180, 380, 50, 12, '#e8ecf0', { stroke: null });
  const cores = [['#ffb070', '#ffe0a0'], ['#8ac8f0', '#e0f0f8'], ['#a8d878', '#e8f8c8'], ['#f0a0c0', '#fde0ea'], ['#b0a0e8', '#e8e0ff'], ['#f4c430', '#fff0b0']];
  for (let i = 0; i < 9; i++) { const gx = -216 + (i % 3) * 145, gy = -110 + Math.floor(i / 3) * 145, [c1, c2] = cores[i % 6]; vgrad(c, gx, gy, 141, 141, [[0, c1], [1, c2]]); if (i % 2 === 0) { circle(c, gx + 70, gy + 60, 26, '#fbf7ef', { lw: 3 }); rrect(c, gx + 40, gy + 90, 60, 50, 20, cor, { lw: 3 }); } else { circle(c, gx + 100, gy + 40, 18, '#fff6c0', { stroke: null }); poly(c, [[gx, gy + 141], [gx + 60, gy + 70], [gx + 100, gy + 110], [gx + 141, gy + 80], [gx + 141, gy + 141]], 'rgba(60,120,80,0.6)', { stroke: null }); } }
  c.restore();
  if (aberto > 0) { c.save(); c.globalAlpha = aberto; rrect(c, -220, -450, 440, 900, 0, '#ffffff', { stroke: null });
    circle(c, -170, -390, 26, cor, { lw: 3 }); rrect(c, -130, -400, 120, 14, 7, 'rgba(0,0,0,0.55)', { stroke: null });
    vgrad(c, -218, -350, 436, 436, [[0, '#ffb070'], [1, '#ffe0a0']]); circle(c, 120, -270, 40, '#fff6c0', { stroke: null }); circle(c, 0, -170, 60, '#fbf7ef', { lw: 4 }); for (const sd of [-1, 1]) circle(c, sd * 20, -180, 7, OUT, { stroke: null }); shape(c, cc => cc.arc(0, -160, 22, 0.2, Math.PI - 0.2), null, { stroke: OUT, lw: 4 }); rrect(c, -80, -110, 160, 200, 50, cor, { lw: 4 });
    const hx = -180, hy = 130, cheio = curtir > 0.5; shape(c, cc => { cc.moveTo(hx, hy + 14); cc.bezierCurveTo(hx - 30, hy - 8, hx - 14, hy - 30, hx, hy - 14); cc.bezierCurveTo(hx + 14, hy - 30, hx + 30, hy - 8, hx, hy + 14); cc.closePath(); }, cheio ? '#e2473a' : null, { stroke: cheio ? '#e2473a' : OUT, lw: 4 });
    shape(c, cc => { cc.roundRect(-130, hy - 22, 44, 36, 10); cc.moveTo(-122, hy + 14); cc.lineTo(-126, hy + 26); cc.lineTo(-112, hy + 14); }, null, { stroke: OUT, lw: 4 });
    poly(c, [[-60, hy - 16], [-20, hy - 2], [-60, hy + 12], [-52, hy - 2]], null, { stroke: OUT, lw: 4 });
    rrect(c, -190, hy + 50, 300, 12, 6, 'rgba(0,0,0,0.5)', { stroke: null }); rrect(c, -190, hy + 76, 220, 10, 5, 'rgba(0,0,0,0.2)', { stroke: null });
    c.restore(); }
  c.restore(); c.restore();
}
