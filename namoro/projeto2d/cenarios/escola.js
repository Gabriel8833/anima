// "Tipos de alunos na hora da prova" — sala de aula, carteiras, folhas de prova (sem texto), relógio, ventilador, moldura, palco de ciência.
import { TAU, lerp, clamp, mix, rng, sstep, easeOut } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, star5 } from '../motor/desenho.js';
import { PISO, RODAPE, relogio } from './ansiedade.js';
export * from './supermercado.js';

export const MESA_Y = PISO - 88;          // tampo das carteiras
export const PROF_MESA_Y = PISO - 205;     // mesa do professor

// ---------- giz no quadro (só formas) ----------
function giz(c, x, y, t) {
  c.save(); c.globalAlpha *= 0.85;
  const g = '#eef4ea';
  shape(c, cc => { cc.moveTo(x, y + 120); cc.lineTo(x + 90, y); cc.lineTo(x + 180, y + 120); cc.closePath(); }, null, { stroke: g, lw: 5 });
  circle(c, x + 300, y + 60, 60, null, { stroke: g, lw: 5 });
  line(c, [[x + 240, y + 60], [x + 360, y + 60]], g, 4);
  for (let k = 0; k < 3; k++) { const yy = y + 200 + k * 60; line(c, [[x, yy], [x + 40, yy]], g, 5); line(c, [[x + 20, yy - 20], [x + 20, yy + 20]], g, 5); shape(c, cc => { cc.moveTo(x + 70, yy); for (let i = 0; i < 6; i++) cc.quadraticCurveTo(x + 90 + i * 40, yy - 18 * (i % 2 ? -1 : 1), x + 110 + i * 40, yy); }, null, { stroke: g, lw: 4 }); }
  shape(c, cc => { cc.moveTo(x + 420, y + 260); cc.quadraticCurveTo(x + 500, y + 100, x + 580, y + 260); }, null, { stroke: g, lw: 5 });
  line(c, [[x + 400, y + 280], [x + 600, y + 280]], g, 4); line(c, [[x + 420, y + 300], [x + 420, y + 100]], g, 4);
  c.restore();
}
export function quadro(c, x, y, w, h, t) {
  rrect(c, x - 20, y - 20, w + 40, h + 40, 10, '#b07a48', { lw: 6 });
  vgrad(c, x, y, w, h, [[0, '#2e5a44'], [1, '#244a38']]);
  rrect(c, x, y, w, h, 4, null, { lw: 4 });
  giz(c, x + 60, y + 60, t);
  rrect(c, x + w * 0.2, y + h + 14, w * 0.6, 18, 4, '#9a6a3e', { lw: 4 });
  rrect(c, x + w * 0.3, y + h + 2, 60, 14, 4, '#f4f4ee', { lw: 3 }); rrect(c, x + w * 0.3 + 90, y + h + 2, 30, 12, 3, '#f4c430', { lw: 3 });
}
export function janelaSala(c, x, y, w, h, t, luz = 1) {
  rrect(c, x - 14, y - 14, w + 28, h + 28, 8, '#f4f4ee', { lw: 6 });
  vgrad(c, x, y, w, h, [[0, '#6ab8ee'], [1, '#d8eef8']]);
  for (let i = 0; i < 3; i++) { const cx = x + ((i * 230 + t * 14) % (w + 200)) - 100, cy = y + 60 + i * 50; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (const [dx, r] of [[0, 34], [36, 44], [76, 30]]) circle(c, cx + dx, cy, r, '#ffffff', { stroke: null }); c.restore(); }
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < 3; i++) circle(c, x + 60 + i * 140, y + h + 20, 90, '#4a9a4a', { stroke: null }); c.restore();
  line(c, [[x + w / 2, y], [x + w / 2, y + h]], '#f4f4ee', 12); line(c, [[x, y + h / 2], [x + w, y + h / 2]], '#f4f4ee', 10);
  if (luz) glow(c, x + w / 2, y + h / 2, w, '#fff8d8', 0.25 * luz);
}
export function ventilador(c, x, y, t, vel = 1, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  line(c, [[0, -300], [0, -40]], '#5a5e68', 8);
  const a = t * 9 * vel;
  for (let k = 0; k < 3; k++) { const b = a + k * TAU / 3; c.save(); c.scale(1, 0.28); c.rotate(b); rrect(c, 20, -26, 220, 52, 26, '#c8b48a', { lw: 5 }); c.restore(); }
  ellipse(c, 0, 0, 46, 22, '#8a8e96', { lw: 5 });
  c.restore();
}
export function lampadaTeto(c, x, y, acesa = 1, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[-90, -200], [-90, 0]], '#5a5e68', 4); line(c, [[90, -200], [90, 0]], '#5a5e68', 4); rrect(c, -150, 0, 300, 30, 10, '#f4f4ee', { lw: 5 }); if (acesa) { rrect(c, -130, 26, 260, 14, 6, '#fffbe0', { stroke: null }); glow(c, 0, 50, 260, '#fff8d0', 0.4 * acesa); } c.restore(); }
function poster(c, x, y, tipo) {
  rrect(c, x - 90, y - 120, 180, 240, 6, tipo === 0 ? '#f4c430' : tipo === 1 ? '#5ab0e8' : '#e85a9a', { lw: 5 });
  if (tipo === 0) { circle(c, x, y, 60, '#2f7fe0', { lw: 4 }); shape(c, cc => { cc.moveTo(x - 30, y - 40); cc.quadraticCurveTo(x - 10, y - 10, x - 40, y + 20); cc.quadraticCurveTo(x, y + 30, x + 10, y - 10); cc.closePath(); }, '#35a868', { lw: 3 }); shape(c, cc => { cc.moveTo(x + 20, y + 10); cc.quadraticCurveTo(x + 50, y + 20, x + 30, y + 46); cc.closePath(); }, '#35a868', { lw: 3 }); }
  else if (tipo === 1) atomo(c, x, y, 0.9, 0);
  else { for (let k = 0; k < 3; k++) rrect(c, x - 60 + k * 44, y + 40 - k * 40, 34, 40 + k * 40, 4, ['#35a868', '#f4c430', '#e2302a'][k], { lw: 3 }); }
}
export function atomo(c, x, y, s = 1, t = 0, cor = '#ffffff') { c.save(); c.translate(x, y); c.scale(s, s); for (let k = 0; k < 3; k++) { c.save(); c.rotate(k * Math.PI / 3 + t * 0.6); ellipse(c, 0, 0, 70, 24, null, { stroke: cor, lw: 5 }); c.restore(); } circle(c, 0, 0, 14, '#e2302a', { lw: 3 }); c.restore(); }

export const SALA_AULA = {
  fundo(c, x0, x1, t, o = {}) {
    const esc = o.escuro || 0;
    vgrad(c, x0, -900, x1 - x0, RODAPE + 900, [[0, '#f4e4b8'], [1, '#ecd8a4']]);
    rrect(c, x0, RODAPE - 360, x1 - x0, 360, 0, '#7ab89a', { stroke: null }); line(c, [[x0, RODAPE - 360], [x1, RODAPE - 360]], '#5a9a7a', 10);
    // teto
    rrect(c, x0, -900, x1 - x0, 1180, 0, '#f6f0e2', { stroke: null }); line(c, [[x0, 280], [x1, 280]], '#d8ccb0', 8);
    for (const lx of [-900, -100, 700, 1500, 2300]) lampadaTeto(c, lx, 250, 1 - esc, 0.9);
    janelaSala(c, -1560, 560, 560, 520, t, 1 - esc);
    janelaSala(c, -860, 560, 560, 520, t, 1 - esc);
    poster(c, -120, 760, 0); poster(c, 160, 760, 1);
    relogio(c, 560, 640, 90, 10, (t * 4) % 60);
    poster(c, 960, 760, 2);
    quadro(c, 1320, 520, 1200, 620, t);
    ventilador(c, 880, 320, t, o.vent ?? 1, 0.8);
    rodapeSala(c, x0, x1);
  },
  chao(c, x0, x1, t, o = {}) {
    vgrad(c, x0, RODAPE, x1 - x0, 1000, [[0, '#c8a070'], [1, '#a87a4a']]);
    for (let y = RODAPE + 40; y < 2400; y += 70) line(c, [[x0, y], [x1, y]], 'rgba(90,50,20,0.15)', 3);
    for (let X = Math.floor(x0 / 260) * 260; X < x1; X += 260) line(c, [[X, RODAPE], [X + (X - 540) * 0.4, 2400]], 'rgba(90,50,20,0.08)', 3);
  },
};
function rodapeSala(c, x0, x1) { rrect(c, x0, RODAPE - 26, x1 - x0, 26, 0, '#5a9a7a', { stroke: null }); }

// ---------- carteira e cadeira ----------
export function cadeira(c, x) {   // encosto atrás do aluno
  rrect(c, x - 70, PISO - 215, 140, 90, 14, '#2f7fe0', { lw: 5 });
  line(c, [[x - 60, PISO - 125], [x - 60, PISO]], '#6a6e78', 6); line(c, [[x + 60, PISO - 125], [x + 60, PISO]], '#6a6e78', 6);
}
// tampo + frente (desenhar DEPOIS do aluno); folha: {marcas, vira, tremor}
export function carteira(c, x, t, { folha = 1, lapis = 0, tremor = 0, rolar = 0 } = {}) {
  const j = tremor ? Math.sin(t * 60) * 3 * tremor : 0;
  // tampo em perspectiva
  poly(c, [[x - 150, MESA_Y - 34], [x + 150, MESA_Y - 34], [x + 170, MESA_Y], [x - 170, MESA_Y]], '#e0b070', { lw: 5 });
  rrect(c, x - 170, MESA_Y, 340, 22, 4, '#b8864a', { lw: 5 });
  if (folha) poly(c, [[x - 72 + j, MESA_Y - 30], [x + 62 + j, MESA_Y - 32], [x + 80 + j, MESA_Y - 4], [x - 84 + j, MESA_Y - 2]], '#ffffff', { lw: 3 });
  if (folha) for (let k = 0; k < 3; k++) line(c, [[x - 60 + j, MESA_Y - 24 + k * 7], [x + 50 + j, MESA_Y - 24 + k * 7]], 'rgba(80,90,120,0.35)', 2);
  if (lapis) { c.save(); c.translate(x + 110 + j * 2 + (rolar ? Math.sin(t * 50) * 6 : 0), MESA_Y - 18 + (rolar ? -Math.abs(Math.sin(t * 40)) * 10 : 0)); c.rotate(0.2 + (rolar ? Math.sin(t * 45) * 0.3 : 0)); rrect(c, -40, -6, 80, 12, 3, '#f4c430', { lw: 3 }); poly(c, [[40, -6], [54, 0], [40, 6]], '#f0d0a0', { lw: 2 }); rrect(c, -48, -6, 10, 12, 2, '#e85a9a', { lw: 2 }); c.restore(); }
  // frente / pernas
  rrect(c, x - 150, MESA_Y + 22, 300, 44, 6, '#2f7fe0', { lw: 5 });
  line(c, [[x - 140, MESA_Y + 66], [x - 140, PISO]], '#6a6e78', 7); line(c, [[x + 140, MESA_Y + 66], [x + 140, PISO]], '#6a6e78', 7);
}
export function mesaProf(c, x, t, { pilha = 1 } = {}) {
  if (pilha) pilhaProvas(c, x + 150, PROF_MESA_Y - 2, pilha);
  rrect(c, x - 260, PROF_MESA_Y, 520, 34, 6, '#8a5a32', { lw: 6 });
  rrect(c, x - 240, PROF_MESA_Y + 34, 480, PISO - PROF_MESA_Y - 34, 6, '#a06a3a', { lw: 6 });
  rrect(c, x - 200, PROF_MESA_Y + 70, 160, 80, 6, '#8a5a32', { lw: 4 }); circle(c, x - 120, PROF_MESA_Y + 110, 8, '#e8c040', { lw: 2 });
  // maçã e caneca
  circle(c, x - 170, PROF_MESA_Y - 26, 26, '#e2302a', { lw: 4 }); line(c, [[x - 170, PROF_MESA_Y - 52], [x - 164, PROF_MESA_Y - 66]], '#5a3a20', 4);
}
export function pilhaProvas(c, x, y, n = 1) { const k = Math.round(8 * n); for (let i = 0; i < k; i++) { const r = rng(i + 3), dx = (r() - 0.5) * 10; rrect(c, x - 80 + dx, y - 6 - i * 7, 160, 8, 2, i % 2 ? '#ffffff' : '#f2f2ea', { lw: 2.5 }); } }

// ---------- folha de prova vista de cima (sem texto) ----------
// marcas: lista por questão (índice 0..4 ou -1); nome 0..1 = rabisco do nome; vazio: só linhas; sel: bolinha em destaque
export function folhaProva(c, cx, cy, s, { marcas = [], nome = 0, rot = 0, verso = 0, sel = -1, coracao = 0 } = {}) {
  c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(s, s);
  c.save(); c.globalAlpha *= 0.25; rrect(c, -270, -340, 560, 760, 8, '#000000', { stroke: null }); c.restore();
  rrect(c, -280, -380, 560, 760, 8, '#ffffff', { lw: 5 });
  if (!verso) {
    rrect(c, -240, -350, 480, 34, 4, '#e8ecf4', { stroke: null });
    line(c, [[-240, -280], [100, -280]], '#9aa0b0', 3);
    if (nome > 0) { c.save(); c.beginPath(); c.rect(-240, -330, 340 * nome, 70); c.clip(); shape(c, cc => { cc.moveTo(-230, -296); for (let i = 0; i < 9; i++) cc.quadraticCurveTo(-214 + i * 36, -330 + (i % 2) * 40, -196 + i * 36, -294); }, null, { stroke: '#2a3a8a', lw: 5 }); c.restore(); if (coracao) { c.save(); c.globalAlpha *= coracao; shape(c, cc => { const x = 140, y = -300; cc.moveTo(x, y + 14); cc.bezierCurveTo(x - 24, y - 6, x - 10, y - 26, x, y - 8); cc.bezierCurveTo(x + 10, y - 26, x + 24, y - 6, x, y + 14); }, '#e85a9a', { lw: 3 }); c.restore(); } }
    for (let q = 0; q < 5; q++) {
      const y = -200 + q * 116;
      circle(c, -236, y, 12, '#c8cede', { stroke: null });
      rrect(c, -214, y - 10, 420 - (q % 3) * 60, 12, 6, '#d6dae6', { stroke: null });
      rrect(c, -214, y + 12, 300 - (q % 2) * 80, 12, 6, '#d6dae6', { stroke: null });
      for (let k = 0; k < 5; k++) { const bx = -190 + k * 92, by = y + 54; const m = marcas[q] === k; circle(c, bx, by, 18, m ? '#2a3a8a' : '#ffffff', { stroke: '#8a90a8', lw: 3 }); if (sel === q * 5 + k) circle(c, bx, by, 26, null, { stroke: '#e2302a', lw: 4 }); for (let d = 0; d < 1; d++) rrect(c, bx + 26, by - 5, 40, 10, 5, '#e6e8f0', { stroke: null }); }
    }
  } else { for (let k = 0; k < 14; k++) rrect(c, -240, -330 + k * 50, 480, 6, 3, '#eef0f6', { stroke: null }); }
  c.restore();
}
export const lapisMao = (c, s) => { c.save(); c.rotate(0.5 * s); rrect(c, -8, -110, 16, 120, 4, '#f4c430', { lw: 3 }); poly(c, [[-8, 10], [8, 10], [0, 34]], '#f0d0a0', { lw: 3 }); line(c, [[0, 26], [0, 34]], '#2a2a30', 4); rrect(c, -8, -124, 16, 16, 3, '#e85a9a', { lw: 3 }); c.restore(); };
export const provaMao = (c, s) => { c.save(); c.rotate(-0.15 * s); rrect(c, -50, -120, 100, 136, 4, '#ffffff', { lw: 4 }); for (let k = 0; k < 6; k++) rrect(c, -36, -104 + k * 20, 72 - (k % 2) * 20, 6, 3, '#d6dae6', { stroke: null }); c.restore(); };
// mão grande vista de cima segurando o lápis (close)
export function maoLapisClose(c, x, y, s, rot = 0, pele = '#fbf7ef') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -10, -240, 22, 220, 6, '#f4c430', { lw: 4 }); poly(c, [[-10, -20], [12, -20], [1, 20]], '#f0d0a0', { lw: 4 }); line(c, [[1, 10], [1, 20]], '#2a2a30', 5);
  ellipse(c, 70, -150, 100, 80, pele, { lw: 5 }, -0.5); ellipse(c, 24, -70, 30, 22, pele, { lw: 4 }); ellipse(c, 0, -110, 26, 40, pele, { lw: 4 }, 0.3);
  c.restore();
}

// ---------- moldura dourada ----------
export function moldura(c, x, y, w, h, t = 0) {
  rrect(c, x - w / 2 - 34, y - h / 2 - 34, w + 68, h + 68, 8, '#e8b830', { lw: 6 });
  rrect(c, x - w / 2 - 20, y - h / 2 - 20, w + 40, h + 40, 4, '#c89420', { lw: 3 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) circle(c, x + a * (w / 2 + 17), y + b * (h / 2 + 17), 14, '#f4d060', { lw: 3 });
  line(c, [[x - w / 2 - 20, y - h / 2 - 26], [x, y - h / 2 - 26]], 'rgba(255,255,255,0.6)', 5);
}

// ---------- bomba (imaginação do desesperado) ----------
export function bombaFios(c, x, y, s, t, k = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= k;
  rrect(c, -170, -90, 340, 180, 16, '#3a3a42', { lw: 6 });
  for (let i = 0; i < 3; i++) rrect(c, -150 + i * 110, -70, 80, 140, 10, '#c8443a', { lw: 4 });
  circle(c, 0, 0, 56, '#f4efe6', { lw: 5 }); const a = t * 6; line(c, [[0, 0], [Math.sin(a) * 40, -Math.cos(a) * 40]], '#e2302a', 6); circle(c, 0, 0, 7, OUT, { stroke: null });
  if (Math.sin(t * 14) > 0) { circle(c, 140, -110, 14, '#ff3a2a', { lw: 3 }); glow(c, 140, -110, 50, '#ff3a2a', 0.8); }
  for (const [cor, dy] of [['#e2302a', -40], ['#2f7fe0', 0], ['#f4c430', 40]]) shape(c, cc => { cc.moveTo(170, dy); cc.bezierCurveTo(260, dy - 80, 300, dy + 90, 380, dy + 20); }, null, { stroke: cor, lw: 10 });
  c.restore();
}

// ---------- palco de competição científica ----------
export function palcoCiencia(c, W, H, t) {
  vgrad(c, 0, 0, W, H, [[0, '#1a1438'], [1, '#3a2460']]);
  for (const [x, a] of [[160, 0.35], [920, -0.35], [540, 0]]) { c.save(); c.globalAlpha = 0.22; c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(x - 20, 0); c.lineTo(x + 20, 0); c.lineTo(540 + 260 + a * 400, 1500); c.lineTo(540 - 260 + a * 400, 1500); c.closePath(); c.fill(); c.restore(); }
  for (let i = 0; i < 6; i++) atomo(c, 120 + (i % 3) * 420 + Math.sin(t + i) * 20, 280 + Math.floor(i / 3) * 260 + Math.cos(t * 1.3 + i) * 16, 0.8, t + i, i % 2 ? '#9ad8ff' : '#f4c430');
  // foguete
  c.save(); c.translate(900, 560 - ((t * 120) % 200)); c.rotate(0.3); rrect(c, -30, -90, 60, 150, 30, '#f4f4ee', { lw: 5 }); circle(c, 0, -30, 16, '#5ab0e8', { lw: 4 }); poly(c, [[-30, 40], [-60, 80], [-30, 60]], '#e2302a', { lw: 4 }); poly(c, [[30, 40], [60, 80], [30, 60]], '#e2302a', { lw: 4 }); ellipse(c, 0, 90, 18, 34 + Math.sin(t * 30) * 8, '#f4a030', { lw: 3 }); c.restore();
  // pódio
  rrect(c, 340, 1330, 400, 300, 8, '#e8b830', { lw: 6 }); star5(c, 540, 1440, 50, '#fff6c8', { lw: 4 });
  rrect(c, 60, 1440, 280, 200, 8, '#b8bcc8', { lw: 6 }); rrect(c, 740, 1480, 280, 160, 8, '#c8804a', { lw: 6 });
  // béqueres borbulhando
  for (const [x, cor] of [[150, '#5af06a'], [930, '#e85a9a']]) { poly(c, [[x - 40, 1300], [x + 40, 1300], [x + 60, 1430], [x - 60, 1430]], 'rgba(230,240,255,0.7)', { lw: 4 }); poly(c, [[x - 46, 1360], [x + 46, 1360], [x + 58, 1428], [x - 58, 1428]], cor, { stroke: null }); for (let k = 0; k < 4; k++) { const f = (t * 1.5 + k / 4) % 1; circle(c, x - 20 + k * 14, 1300 - f * 120, 8 + k * 2, null, { stroke: cor, lw: 3, alpha: 1 - f }); } }
}
export function trofeu(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-50, -120); cc.lineTo(50, -120); cc.quadraticCurveTo(50, -40, 0, -30); cc.quadraticCurveTo(-50, -40, -50, -120); cc.closePath(); }, '#f4c430', { lw: 5 }); for (const s2 of [-1, 1]) shape(c, cc => { cc.arc(s2 * 56, -90, 22, 0, TAU); }, null, { stroke: '#f4c430', lw: 9 }); rrect(c, -10, -32, 20, 30, 3, '#e8b020', { lw: 4 }); rrect(c, -40, -4, 80, 18, 4, '#8a5a32', { lw: 4 }); c.restore(); }
export const medalha = (c, x, y, s = 1) => { line(c, [[x - 30, y - 80], [x, y]], '#2f7fe0', 10 * s); line(c, [[x + 30, y - 80], [x, y]], '#e2302a', 10 * s); circle(c, x, y + 10, 26 * s, '#f4c430', { lw: 4 }); star5(c, x, y + 10, 12 * s, '#fff6c8', { stroke: null }); };
// ideia brilhante descendo do céu
export function ideiaDescendo(c, x, y, s, t, k = 1) {
  if (k <= 0) return; c.save(); c.globalAlpha *= k;
  glow(c, x, y, 220 * s, '#fff2a0', 0.9);
  c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, -20, 50, '#fff6b0', { lw: 5 }); rrect(c, -22, 26, 44, 34, 6, '#a8acb8', { lw: 4 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; line(c, [[Math.cos(a) * 66, -20 + Math.sin(a) * 66], [Math.cos(a) * 90, -20 + Math.sin(a) * 90]], '#fff2a0', 6); } c.restore();
  c.restore();
}
export function feixeCeu(c, x, topo, base, w, k) { if (k <= 0) return; c.save(); c.globalAlpha = 0.45 * k; const g = c.createLinearGradient(0, topo, 0, base); g.addColorStop(0, 'rgba(255,240,170,1)'); g.addColorStop(1, 'rgba(255,240,170,0.2)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.3, topo); c.lineTo(x + w * 0.3, topo); c.lineTo(x + w, base); c.lineTo(x - w, base); c.closePath(); c.fill(); c.restore(); }
export { relogio, PISO, RODAPE };
