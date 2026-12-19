// "Três tipos de pessoas quando recebem uma mensagem" — cômodos do dia a dia e a tela do celular (chat).
import { TAU, lerp, clamp, mix, rng, sstep, easeOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../motor/desenho.js';
import { PISO, RODAPE, janela, quadroParede, piso, rodape, relogio, abajur, planta } from './ansiedade.js';
export * from './ansiedade.js';

// ================== SALA DO CAIO (noite, TV) ==================
export const SALA_C = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#2a3a5a'], [1, '#3e5070']]);
    for (let X = Math.floor(x0 / 200) * 200; X < x1; X += 200) line(c, [[X, -600], [X, RODAPE]], 'rgba(255,255,255,0.04)', 8);
    quadroParede(c, 280, 1040, 240, 170, 0, '#2a1a14'); quadroParede(c, 560, 1060, 120, 150, 2, '#2a1a14');
    abajur(c, 60, 1310, 1, 1); rrect(c, 0, 1310, 120, 170, 8, '#4a3a3a', { lw: 4 });
    rodape(c, x0, x1, '#1e2638');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#6a5040', '#3a2a22'); ellipse(c, 420, PISO + 60, 520, 90, '#a84a3a', { lw: 4 }); ellipse(c, 420, PISO + 60, 440, 70, null, { stroke: 'rgba(255,230,200,0.3)', lw: 5 }); },
};
// ================== SALA DO JUCA (janela grande: dia → noite; luzes de viatura) ==================
// o.noite 0..1, o.viatura 0..1
export const SALA_J = {
  fundo(c, x0, x1, t, o = {}) {
    const n = o.noite ?? 0;
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, mix('#c8b48a', '#2a2a3e', n)], [1, mix('#b09a72', '#3a3448', n)]]);
    // janela grande com o céu
    const wx = 760, wy = 1000, w = 360, h = 400;
    rrect(c, wx - w / 2 - 16, wy - h / 2 - 16, w + 32, h + 32, 6, '#ece4d4', { lw: 5 });
    vgrad(c, wx - w / 2, wy - h / 2, w, h, [[0, mix('#8acaf0', '#0e1636', n)], [1, mix('#f6e2b0', '#2a3466', n)]]);
    if (n < 0.5) { circle(c, wx - 90, wy - 110, 36, '#fff2b0', { stroke: null, alpha: 1 - 2 * n }); }
    else { circle(c, wx + 90, wy - 110, 28, '#fff6d8', { stroke: null, alpha: 2 * n - 1 }); const r = rng(3); for (let i = 0; i < 10; i++) circle(c, wx - w / 2 + r() * w, wy - h / 2 + r() * h * 0.6, 2.5, '#fff8e0', { stroke: null, alpha: (2 * n - 1) * 0.8 }); }
    // prédios lá fora
    for (let i = 0; i < 5; i++) { const bx = wx - w / 2 + i * 76, bh = 80 + (i * 37) % 90; rrect(c, bx, wy + h / 2 - bh, 66, bh, 2, mix('#8a9ab0', '#1a1e30', n), { stroke: null }); for (let k = 0; k < 3; k++) rrect(c, bx + 10 + (k % 2) * 26, wy + h / 2 - bh + 16 + k * 22, 14, 12, 2, n > 0.5 ? '#f8d890' : '#c8d8e8', { stroke: null }); }
    if ((o.viatura ?? 0) > 0) { const v = o.viatura, f = Math.sin(t * 16) > 0; c.save(); c.globalAlpha = v; vgrad(c, wx - w / 2, wy - h / 2, w, h, [[0, 'rgba(0,0,0,0)'], [1, f ? 'rgba(255,40,40,0.55)' : 'rgba(40,90,255,0.55)']]); c.restore(); }
    line(c, [[wx, wy - h / 2], [wx, wy + h / 2]], '#ece4d4', 10); line(c, [[wx - w / 2, wy], [wx + w / 2, wy]], '#ece4d4', 10);
    for (const sd of [-1, 1]) shape(c, cc => { const ex = wx + sd * (w / 2 + 50), ix = ex - sd * 90; cc.moveTo(ex, wy - h / 2 - 40); cc.lineTo(ix, wy - h / 2 - 40); cc.quadraticCurveTo(ix - sd * 14, wy, ix + sd * 8, wy + h / 2 + 50); cc.lineTo(ex, wy + h / 2 + 50); cc.closePath(); }, mix('#c8503a', '#5a2a2a', n), { lw: 5 });
    // luz do sol entrando
    if (n < 0.8) { c.save(); c.globalAlpha = 0.16 * (1 - n); poly(c, [[wx - w / 2, wy - h / 2], [wx + w / 2, wy - h / 2], [wx + 60, RODAPE + 200], [wx - 600, RODAPE + 200]], '#fff0c0', { stroke: null }); c.restore(); }
    quadroParede(c, 260, 1040, 220, 160, 1, '#3a2a1e');
    rodape(c, x0, x1, mix('#6a5a40', '#1e1a24', n));
  },
  chao(c, x0, x1, t, o = {}) { const n = o.noite ?? 0; piso(c, x0, x1, mix('#9a7a5a', '#3a3040', n), mix('#6a5040', '#1e1a24', n)); },
};
// ================== QUARTO DO TIAGO (janela: dia → fim de tarde → noite; relógio) ==================
export const QUARTO_T = {
  fundo(c, x0, x1, t, o = {}) {
    const n = o.noite ?? 0;
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, mix('#a8c0d0', '#2a3048', n)], [1, mix('#c8d4dc', '#3a4058', n)]]);
    janela(c, 820, 1010, 240, 300, { noite: n > 0.5 ? 1 : 0, cortina: '#5a7a9a', t });
    if (n > 0.2 && n < 0.8) { c.save(); c.globalAlpha = 0.5 * Math.sin((n - 0.2) / 0.6 * Math.PI); rrect(c, 700, 860, 240, 300, 0, '#ff9a50', { stroke: null }); c.restore(); }
    // prateleira com livros e pôster
    rrect(c, 140, 960, 300, 22, 5, '#7a5a3a', { lw: 4 }); { const r = rng(5); let X = 150; while (X < 420) { const w = 22 + r() * 16, h = 60 + r() * 40; rrect(c, X, 960 - h, w, h, 3, ['#e2473a', '#f4c430', '#3aa070', '#8a5cc7', '#2f6ad8'][Math.floor(r() * 5)], { lw: 3 }); X += w + 4; } }
    rrect(c, 180, 1030, 200, 150, 6, '#2a3a5a', { lw: 5 }); circle(c, 280, 1100, 44, '#f4c430', { stroke: null }); poly(c, [[190, 1170], [260, 1110], [310, 1150], [370, 1090], [370, 1170]], '#3aa070', { stroke: null });
    const hr = o.hora ?? 15; relogio(c, 470, 990, 50, Math.floor(hr), (hr % 1) * 60, { corpo: '#f4f2ea', aro: '#2a3a5a' });
    rodape(c, x0, x1, mix('#7a8a9a', '#1e2230', n));
  },
  chao(c, x0, x1, t, o = {}) { const n = o.noite ?? 0; piso(c, x0, x1, mix('#b08a64', '#3a3040', n), mix('#7a5a40', '#1e1a24', n)); ellipse(c, 560, PISO + 70, 380, 70, mix('#5a7aa8', '#2a3048', n), { lw: 4 }); },
};
export function camaT(c, x0 = -260, x1 = 200, n = 0) {
  const y = 1470; rrect(c, x0, y - 10, x1 - x0, PISO - y + 10, 8, '#5a4a6a', { lw: 5 }); rrect(c, x0, y - 60, x1 - x0, 60, 18, '#e8ecf4', { lw: 5 });
  shape(c, cc => { cc.moveTo(x0 + 120, y - 50); cc.quadraticCurveTo(x0 + 200, y - 90, x1 + 10, y - 60); cc.lineTo(x1 + 10, y + 40); cc.lineTo(x0 + 120, y + 40); cc.closePath(); }, '#e8a040', { lw: 5 });
}
// ================== BANHEIRO (Caio escovando os dentes) ==================
export const BANHEIRO = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#cfe6ea'], [1, '#e2f0f0']]);
    for (let y = 1120; y < RODAPE; y += 60) for (let X = Math.floor(x0 / 60) * 60; X < x1; X += 60) rrect(c, X + 2, y + 2, 56, 56, 4, (X / 60 + y / 60) % 2 ? '#a8d4dc' : '#b8dce2', { stroke: 'rgba(0,0,0,0.08)', lw: 2 });
    // espelho com reflexo
    rrect(c, 360, 860, 360, 300, 20, '#e8e4dc', { lw: 6 }); vgrad(c, 376, 876, 328, 268, [[0, '#d8eef4'], [1, '#a8c8d4']]);
    for (const k of [0, 1]) line(c, [[420 + k * 60, 900], [520 + k * 60, 1100]], 'rgba(255,255,255,0.5)', 14);
    rrect(c, 820, 900, 30, 260, 6, '#c8c0b0', { lw: 4 }); rrect(c, 800, 1150, 70, 30, 6, '#c8c0b0', { lw: 4 });   // toalheiro
    shape(c, cc => { cc.moveTo(790, 940); cc.lineTo(880, 940); cc.lineTo(870, 1140); cc.lineTo(800, 1140); cc.closePath(); }, '#f08aa0', { lw: 4 });
    rodape(c, x0, x1, '#8ab0b8');
  },
  chao(c, x0, x1) { vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#dcd8d0'], [1, '#b0aca4']]); for (let X = Math.floor(x0 / 120) * 120; X < x1; X += 120) line(c, [[X, RODAPE], [X + (X - 540) * 0.5, 2400]], 'rgba(0,0,0,0.1)', 3); for (const y of [RODAPE + 60, RODAPE + 160, RODAPE + 320]) line(c, [[x0, y], [x1, y]], 'rgba(0,0,0,0.1)', 3); },
};
export const PIA_TOPO = 1500;
export function pia(c, x) {
  rrect(c, x - 80, PIA_TOPO + 10, 160, PISO - PIA_TOPO, 10, '#f4f2ee', { lw: 5 });
  rrect(c, x - 220, PIA_TOPO - 20, 440, 40, 14, '#f8f6f2', { lw: 5 }); ellipse(c, x, PIA_TOPO - 6, 150, 18, '#dce8ec', { lw: 4 });
  line(c, [[x + 140, PIA_TOPO - 20], [x + 140, PIA_TOPO - 70], [x + 100, PIA_TOPO - 70]], '#b8c0c8', 12);
  rrect(c, x - 190, PIA_TOPO - 90, 40, 70, 8, '#3ab0c8', { lw: 4 }); line(c, [[x - 180, PIA_TOPO - 90], [x - 176, PIA_TOPO - 140]], '#e2473a', 6); line(c, [[x - 164, PIA_TOPO - 90], [x - 160, PIA_TOPO - 136]], '#3aa070', 6);
}
// ================== CAFÉ (os três na mesa) ==================
export const CAFE = {
  fundo(c, x0, x1, t) {
    vgrad(c, x0, -600, x1 - x0, RODAPE + 600, [[0, '#5a3426'], [1, '#8a4a32']]);
    for (let y = 760; y < RODAPE - 300; y += 34) for (let X = Math.floor(x0 / 80) * 80 + ((y / 34) % 2) * 40; X < x1; X += 80) rrect(c, X + 2, y + 2, 76, 30, 2, null, { stroke: 'rgba(30,10,5,0.25)', lw: 2 });
    rrect(c, x0, RODAPE - 300, x1 - x0, 300, 0, '#3a2a22', { stroke: null }); for (let X = Math.floor(x0 / 90) * 90; X < x1; X += 90) line(c, [[X, RODAPE - 300], [X, RODAPE]], 'rgba(0,0,0,0.25)', 3);
    for (const lx of [200, 540, 880]) { line(c, [[lx, -400], [lx, 960]], '#1a1010', 4); shape(c, cc => { cc.moveTo(lx - 50, 1010); cc.lineTo(lx - 30, 960); cc.lineTo(lx + 30, 960); cc.lineTo(lx + 50, 1010); cc.closePath(); }, '#2a2a2a', { lw: 4 }); circle(c, lx, 1014, 14, '#fff2c0', { stroke: null }); glow(c, lx, 1040, 300, '#ffcf80', 0.5); }
    quadroParede(c, 360, 1110, 140, 110, 1, '#1a1010'); quadroParede(c, 720, 1100, 160, 120, 2, '#1a1010');
    rodape(c, x0, x1, '#1e1410');
  },
  chao(c, x0, x1) { piso(c, x0, x1, '#6a4a34', '#3a2618'); },
};

// ================== PROPS ==================
export function refri(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -24, -84, 48, 84, 10, '#e2473a', { lw: 4 }); rrect(c, -20, -92, 40, 12, 5, '#c8ccd4', { lw: 3 }); shape(c, cc => { cc.moveTo(-24, -50); cc.quadraticCurveTo(0, -30, 24, -56); }, null, { stroke: '#ffffff', lw: 5 }); c.restore(); }
export function respingo(c, x, y, k, t) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 7), d = 30 + 120 * k; c.save(); c.globalAlpha = 1 - k; circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d + k * k * 90, 8 - 4 * k, '#8a3a1e', { lw: 2 }); c.restore(); } }
// celular pequeno na mão (maoD/maoE): tela acesa
export const celMao = (on = 1, cor = '#9ad8ff') => (c, s, t) => { c.save(); c.rotate(-0.15 * s); if (on) glow(c, 0, -30, 70, cor, 0.5 * on); rrect(c, -20, -70, 40, 74, 8, '#18181e', { lw: 4 }); rrect(c, -15, -64, 30, 60, 4, on ? mix('#2a3040', cor, on) : '#2a3040', { stroke: null }); c.restore(); };
// celular deitado numa superfície (vista frontal-baixa); on = tela acesa; vibra
export function celDeitado(c, x, y, s, t, { on = 0, vibra = 0, cor = '#9ad8ff' } = {}) {
  c.save(); c.translate(x + (vibra ? Math.sin(t * 70) * 4 * vibra : 0), y); c.scale(s, s);
  if (on > 0) { glow(c, 0, -30, 160, cor, 0.6 * on); c.save(); c.globalAlpha = 0.25 * on; poly(c, [[-60, -6], [60, -6], [120, -260], [-120, -260]], cor, { stroke: null }); c.restore(); }
  shape(c, cc => { cc.moveTo(-70, 0); cc.lineTo(70, 0); cc.lineTo(56, -22); cc.lineTo(-56, -22); cc.closePath(); }, '#18181e', { lw: 4 });
  if (on > 0) shape(c, cc => { cc.moveTo(-60, -3); cc.lineTo(60, -3); cc.lineTo(50, -19); cc.lineTo(-50, -19); cc.closePath(); }, mix('#2a3040', cor, on), { stroke: null });
  if (vibra) for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) shape(c, cc => cc.arc(0, -10, 80 + k * 22, sd > 0 ? -0.5 : Math.PI - 0.5, sd > 0 ? 0.3 : Math.PI + 0.3), null, { stroke: `rgba(255,255,255,${0.5 * vibra})`, lw: 4 });
  c.restore();
}
export function escova(c, s) { c.save(); c.rotate(-1.2 * s); rrect(c, -5, -70, 10, 90, 4, '#3ab0c8', { lw: 3 }); rrect(c, -7, -92, 14, 26, 3, '#f4f4f0', { lw: 2.5 }); c.restore(); }
export function espuma(c, x, y, s, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let i = 0; i < 7; i++) circle(c, x + (i - 3) * 9 * s + Math.sin(t * 9 + i) * 2, y + (i % 2) * 6 * s, (8 + (i % 3) * 3) * s, '#ffffff', { stroke: 'rgba(150,200,220,0.8)', lw: 2 }); c.restore(); }
export function controle(c, s) { c.save(); c.rotate(0.3 * s); rrect(c, -12, -60, 24, 70, 8, '#2a2a30', { lw: 3 }); circle(c, 0, -46, 5, '#e2473a', { stroke: null }); c.restore(); }
export function caixaPizza(c, x, y, s = 1, aberta = 0) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-120, 0); cc.lineTo(120, 0); cc.lineTo(100, -30); cc.lineTo(-100, -30); cc.closePath(); }, '#d8b07a', { lw: 4 }); if (aberta) { shape(c, cc => { cc.moveTo(-100, -30); cc.lineTo(100, -30); cc.lineTo(110, -140); cc.lineTo(-110, -140); cc.closePath(); }, '#e4c08a', { lw: 4 }); ellipse(c, 0, -16, 80, 10, '#e8a040', { lw: 3 }); } c.restore(); }
export function xicara(c, x, y, s = 1, t = 0) { c.save(); c.translate(x, y); c.scale(s, s); ellipse(c, 0, 0, 50, 10, '#f4f0e8', { lw: 3 }); rrect(c, -30, -50, 60, 48, 12, '#f4f0e8', { lw: 4 }); shape(c, cc => cc.arc(32, -28, 14, -1.3, 1.3), null, { lw: 6 }); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; c.save(); c.globalAlpha = (1 - u) * 0.6; shape(c, cc => { cc.moveTo(-8 + i * 16, -56 - u * 50); cc.quadraticCurveTo(4 + i * 16, -76 - u * 50, -8 + i * 16, -96 - u * 50); }, null, { stroke: '#ffffff', lw: 4 }); c.restore(); } c.restore(); }

// ================== TELA DO CELULAR (chat) ==================
// desenhada em coordenadas de tela (camada 0): cx, cy = centro; s = escala.
// msgs: [{ lado: 1 (eu) | -1 (outro), txt?: string, w?: largura quando sem texto, k?: 0..1 entrada, icone?: 'ligacao' }]
export function telaChat(c, cx, cy, s, { msgs = [], input = '', cursor = true, digitando = 0, t = 0, contato = '#f4a040', teclado = 1, tecla = -1, lido = 0, brilho = 1 } = {}) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  glow(c, 0, 0, 640, '#bfe4ff', 0.22 * brilho);
  rrect(c, -240, -470, 480, 940, 56, '#111116', { lw: 6 });
  c.save(); shape(c, cc => cc.roundRect(-218, -448, 436, 896, 40), '#ece5dd', { stroke: null }); c.beginPath(); c.roundRect(-218, -448, 436, 896, 40); c.clip();
  // papel de parede sutil
  for (let i = 0; i < 18; i++) { const r = rng(i + 2); circle(c, -200 + r() * 400, -400 + r() * 800, 10 + r() * 14, 'rgba(0,0,0,0.03)', { stroke: null }); }
  // topo
  rrect(c, -220, -450, 440, 110, 0, '#2a7a6a', { stroke: null }); circle(c, -150, -385, 30, contato, { lw: 3 }); circle(c, -150, -394, 11, '#fbf7ef', { stroke: null }); ellipse(c, -150, -370, 18, 10, '#fbf7ef', { stroke: null });
  rrect(c, -104, -404, 150, 18, 9, 'rgba(255,255,255,0.85)', { stroke: null }); rrect(c, -104, -376, 90, 12, 6, 'rgba(255,255,255,0.45)', { stroke: null });
  // área do teclado
  const kb = teclado ? 300 : 0, baseY = 448 - kb - 90;
  // mensagens (de baixo pra cima)
  c.font = '600 30px "Inter", sans-serif'; c.textBaseline = 'middle';
  let y = baseY - 10;
  if (digitando > 0.01) { y -= 64; c.save(); c.globalAlpha = digitando; rrect(c, -200, y, 110, 54, 22, '#ffffff', { stroke: 'rgba(0,0,0,0.08)', lw: 2 }); for (let k = 0; k < 3; k++) circle(c, -172 + k * 26, y + 27 - Math.max(0, Math.sin(t * 9 - k)) * 6, 7, '#9aa0a8', { stroke: null }); c.restore(); y -= 12; }
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i], k = m.k ?? 1; if (k <= 0) continue;
    let fs = 30; if (m.txt != null) { const mw = c.measureText(m.txt).width; if (mw + 44 > 400) fs = Math.floor(30 * 356 / mw); }
    const w = m.img ? 290 : m.txt != null ? Math.min(400, c.measureText(m.txt).width * fs / 30 + 44) : (m.icone ? 200 : (m.w || 220)), h = m.img ? 230 : 60;
    y -= h * easeOut(k);
    c.save(); c.globalAlpha *= clamp(k * 2);
    const x = m.lado > 0 ? 200 - w : -200;
    rrect(c, x, y, w, h - 8, 20, m.lado > 0 ? '#d4f8c4' : '#ffffff', { stroke: 'rgba(0,0,0,0.08)', lw: 2 });
    if (m.img) { c.save(); c.beginPath(); c.roundRect(x + 8, y + 8, w - 16, h - 24, 14); c.clip(); m.img(c, x + 8, y + 8, w - 16, h - 24, t); c.restore(); }
    else if (m.txt != null) { c.save(); c.font = `600 ${fs}px "Inter", sans-serif`; c.fillStyle = '#1a1a20'; c.textAlign = 'left'; c.fillText(m.txt, x + 22, y + 26); c.restore(); }
    else if (m.icone === 'risada') { for (let q = 0; q < 3; q++) { const ex = x + 34 + q * 56, ey = y + 26; circle(c, ex, ey, 21, '#f8c830', { lw: 2.5 }); for (const sd of [-1, 1]) shape(c, cc => { cc.moveTo(ex + sd * 12, ey - 8); cc.lineTo(ex + sd * 5, ey - 4); cc.lineTo(ex + sd * 12, ey); }, null, { stroke: OUT, lw: 2.5 }); shape(c, cc => { cc.moveTo(ex - 11, ey + 3); cc.quadraticCurveTo(ex, ey + 20, ex + 11, ey + 3); cc.closePath(); }, '#8e1f2a', { lw: 2 }); for (const sd of [-1, 1]) ellipse(c, ex + sd * 20, ey - 2, 5, 8, '#6ac8ff', { stroke: null }); } }
    else if (m.icone === 'ligacao') { circle(c, x + 36, y + 26, 18, '#e2473a', { stroke: null }); shape(c, cc => { cc.moveTo(x + 26, y + 20); cc.quadraticCurveTo(x + 36, y + 12, x + 46, y + 20); cc.lineTo(x + 44, y + 28); cc.lineTo(x + 38, y + 24); cc.lineTo(x + 34, y + 24); cc.lineTo(x + 28, y + 28); cc.closePath(); }, '#ffffff', { stroke: null }); rrect(c, x + 66, y + 18, 100, 14, 7, 'rgba(0,0,0,0.25)', { stroke: null }); }
    else if (m.icone === '?') { c.fillStyle = '#1a1a20'; c.textAlign = 'left'; c.fillText('???', x + 22, y + 26); }
    else { const r = rng(i * 7 + 3); rrect(c, x + 20, y + 18, (w - 40) * (0.6 + r() * 0.4), 16, 8, 'rgba(0,0,0,0.22)', { stroke: null }); }
    if (m.lado > 0) { const cor = (m.lido ?? lido) ? '#3aa0e8' : '#9aa0a8'; for (const d of [0, 10]) line(c, [[x + w - 40 + d, y + 40], [x + w - 34 + d, y + 46], [x + w - 24 + d, y + 34]], cor, 3); }
    c.restore(); y -= 12;
  }
  // caixa de texto
  rrect(c, -205, baseY + 12, 330, 64, 32, '#ffffff', { stroke: 'rgba(0,0,0,0.1)', lw: 2 });
  c.save(); c.beginPath(); c.rect(-195, baseY + 12, 312, 64); c.clip();
  let tw = 0; if (typeof input === 'number') { tw = Math.min(input, 280); if (tw > 1) rrect(c, -180, baseY + 36, tw, 16, 8, 'rgba(0,0,0,0.25)', { stroke: null }); } else { c.fillStyle = '#1a1a20'; c.textAlign = 'left'; tw = c.measureText(input).width; const sc = Math.min(0, 270 - tw); c.fillText(input, -180 + sc, baseY + 45); tw += sc; }
  if (cursor && Math.sin(t * 8) > -0.2) line(c, [[-178 + tw, baseY + 26], [-178 + tw, baseY + 64]], '#2a7a6a', 3);
  c.restore();
  circle(c, 172, baseY + 44, 32, '#2a9a7a', { stroke: null }); poly(c, [[158, baseY + 30], [190, baseY + 44], [158, baseY + 58], [164, baseY + 44]], '#ffffff', { stroke: null });
  // teclado (sem letras)
  if (teclado) { const ky = 448 - kb; rrect(c, -220, ky, 440, kb, 0, '#d4d6dc', { stroke: null });
    for (let r = 0; r < 4; r++) { const n = [10, 9, 7, 3][r], kw = r < 3 ? 38 : [80, 190, 80], off = r === 1 ? 21 : r === 2 ? 63 : 0;
      for (let k = 0; k < n; k++) { const w = Array.isArray(kw) ? kw[k] : kw, x = r < 3 ? -208 + off + k * 42 : [-208, -110, 92][k], id = r * 10 + k; rrect(c, x, ky + 18 + r * 70, w, 56, 8, id === tecla ? '#9aa4b4' : '#ffffff', { stroke: 'rgba(0,0,0,0.12)', lw: 2 }); } } }
  c.restore();
  c.restore();
}
export const TECLA = (r, k) => [-208 + (r === 1 ? 21 : r === 2 ? 63 : 0) + k * 42 + 19, r];   // centro x de uma tecla (linha r)
