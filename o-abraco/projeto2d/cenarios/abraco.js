// Cenários de "O último abraço": ônibus por dentro, entrada da casa da mãe, fotografia antiga, tela de chamada.
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';
import { skyline, relogioParede } from './infancia.js';

export const W = 1080, H = 1920;
const X0 = -1600, XW = 4400;

// ---------- ônibus por dentro (janela com a cidade passando) ----------
export const BUS = { chao: 1720, assento: 1420, jx: 40, jy: 640, jw: 1000, jh: 640 };
export function onibus(st, t, { frio = 0.4 } = {}) {
  const { jx, jy, jw, jh } = BUS;
  st.mundo(c => {
    // lá fora
    c.save(); c.beginPath(); c.roundRect(jx, jy, jw, jh, 30); c.clip();
    vgrad(c, jx, jy, jw, jh, [[0, mix('#9cc8e8', '#8aa0c0', frio)], [1, mix('#f4e4c8', '#c8ccd8', frio)]]);
    glow(c, jx + jw * 0.8, jy + 80, 260, '#fff4d8', 0.6);
    for (let i = 0; i < 3; i++) cloud(c, jx + ((i * 420 - t * 40) % 1400 + 1400) % 1400 - 200, jy + 70 + i * 40, 50, 'rgba(255,255,255,0.8)', { seed: i + 2 });
    const off = (t * 140) % 900; c.save(); c.translate(-off, 0); skyline(c, jx - 200, jy + jh - 60, 2600, t, { noite: 0, cor: mix('#8a9ab8', '#7a86a0', frio), seed: 4, escala: 0.8 }); c.restore();
    const off2 = (t * 520) % 700; for (let k = -1; k < 4; k++) { const x = jx + k * 700 - off2 + 700; circle(c, x, jy + jh - 150, 110, mix('#5aa06a', '#5a7a6a', frio), { lw: 5 }); circle(c, x - 70, jy + jh - 110, 80, mix('#4a9060', '#4a6a5a', frio), { lw: 5 }); rrect(c, x - 14, jy + jh - 80, 28, 120, 6, '#6a4a3a', { lw: 4 }); }
    const off3 = (t * 1100) % 900; for (let k = -1; k < 3; k++) { const x = jx + k * 900 - off3 + 900; rrect(c, x, jy - 20, 22, jh + 40, 6, '#3a3e48', { lw: 4 }); }
    c.restore();
    // reflexo no vidro
    c.save(); c.globalAlpha = 0.12; c.fillStyle = '#ffffff'; for (const dx of [0.2, 0.62]) { c.beginPath(); c.moveTo(jx + jw * dx, jy); c.lineTo(jx + jw * dx + 120, jy); c.lineTo(jx + jw * dx - 60, jy + jh); c.lineTo(jx + jw * dx - 180, jy + jh); c.fill(); } c.restore();
    // parede do ônibus com a janela recortada
    shape(c, cc => { cc.rect(X0, -400, XW, 2600); cc.roundRect(jx, jy, jw, jh, 30); }, mix('#d8d4cc', '#b8bcc8', frio), { lw: 6, rule: 'evenodd' });
    rrect(c, jx - 14, jy - 14, jw + 28, jh + 28, 40, null, { stroke: '#4a4e58', lw: 14 });
    line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#4a4e58', 12);
    rrect(c, X0, jy + jh + 40, XW, 30, 4, mix('#9a968e', '#8a8e9a', frio), { lw: 5 });
    vgrad(c, X0, jy + jh + 70, XW, 900, [[0, mix('#b8b2a6', '#9aa0ac', frio)], [1, mix('#8a8478', '#6a7080', frio)]]);
    // teto, barra e alças balançando
    rrect(c, X0, jy - 180, XW, 24, 10, '#c8c8d0', { lw: 5 });
    for (let k = 0; k < 6; k++) { const x = -100 + k * 260, a = Math.sin(t * 1.6 + k) * 0.12; c.save(); c.translate(x, jy - 168); c.rotate(a); line(c, [[0, 0], [0, 90]], '#5a5e68', 6); shape(c, cc => cc.ellipse(0, 112, 18, 24, 0, 0, TAU), null, { stroke: '#e8c040', lw: 8 }); c.restore(); }
    rrect(c, X0, BUS.chao, XW, 600, 0, '#5a5e68', { lw: 6 });
  });
}
// encosto do banco da frente (primeiro plano)
export function bancoFrente(c, x, y) { rrect(c, x - 230, y, 460, 280, 40, '#2f5aa8', { lw: 7 }); rrect(c, x - 200, y + 24, 400, 40, 16, '#3f6ac0', { stroke: null }); rrect(c, x - 250, y - 20, 500, 40, 18, '#c8c8d0', { lw: 6 }); }
export function bancoAtras(c, x, y) { rrect(c, x - 190, y - 300, 380, 320, 40, '#2f5aa8', { lw: 7 }); rrect(c, x - 220, y - 10, 440, 70, 20, '#2a4e98', { lw: 6 }); }

// ---------- casa da mãe: entrada com porta ----------
export const CASA = { chao: 1640, px: 760, pw: 250, ph: 560 };
export function casaEntrada(st, t, { abre = 0, luz = 1, hora = [7, 40] } = {}) {
  const { chao, px, pw, ph } = CASA;
  st.mundo(c => {
    vgrad(c, X0, -400, XW, chao + 400, [[0, '#f0d8b0'], [1, '#e8c898']]);
    for (let x = X0; x < X0 + XW; x += 90) line(c, [[x, -400], [x, chao - 300]], 'rgba(160,110,60,0.08)', 4);
    rrect(c, X0, chao - 300, XW, 300, 0, '#c8946a', { lw: 5 }); rrect(c, X0, chao - 316, XW, 22, 4, '#a8744a', { lw: 4 });
    for (let x = X0; x < X0 + XW; x += 150) line(c, [[x, chao - 290], [x, chao - 10]], 'rgba(0,0,0,0.08)', 4);
    // janela com cortina e luz da manhã
    const wx = -120, wy = 640;
    rrect(c, wx - 12, wy - 12, 344, 444, 8, '#fff6e6', { lw: 6 }); vgrad(c, wx, wy, 320, 420, [[0, '#bfe2f4'], [1, '#fff0cc']]); circle(c, wx + 220, wy + 120, 60, '#fff8d8', { stroke: null }); line(c, [[wx + 160, wy], [wx + 160, wy + 420]], '#fff6e6', 10); line(c, [[wx, wy + 210], [wx + 320, wy + 210]], '#fff6e6', 10);
    for (const s of [0, 1]) shape(c, cc => { const x = s ? wx + 300 : wx - 60; cc.moveTo(x, wy - 40); cc.lineTo(x + 80, wy - 40); cc.quadraticCurveTo(x + 50 + Math.sin(t + s) * 6, wy + 240, x + 80, wy + 470); cc.lineTo(x, wy + 470); cc.closePath(); }, '#d86a5a', { lw: 5 });
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.16 * luz; c.fillStyle = '#ffd890'; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 320, wy); c.lineTo(wx + 820, chao + 200); c.lineTo(wx + 300, chao + 200); c.fill(); c.restore();
    // relógio de parede e porta-retratos
    relogioParede(c, 300, 560, hora[0], hora[1] + t * 0.3, 70);
    for (const [x, y, w, h, cor] of [[220, 760, 120, 150, '#e8b070'], [380, 720, 150, 110, '#9ac0a0'], [370, 860, 110, 120, '#e89a8a']]) { rrect(c, x, y, w, h, 4, '#7a4a2a', { lw: 5 }); rrect(c, x + 12, y + 12, w - 24, h - 24, 2, cor, { stroke: null }); circle(c, x + w / 2, y + h / 2 - 6, Math.min(w, h) * 0.16, '#f2d8b8', { stroke: null }); }
    // aparador com planta e chaves
    rrect(c, 160, chao - 260, 380, 24, 6, '#8a5a3a', { lw: 5 }); for (const x of [180, 500]) rrect(c, x, chao - 236, 22, 236, 4, '#7a4a2a', { lw: 4 });
    rrect(c, 200, chao - 330, 70, 70, 10, '#d87a5a', { lw: 4 }); for (let k = 0; k < 5; k++) ellipse(c, 235 + (k - 2) * 16, chao - 370 - Math.abs(k - 2) * -8, 12, 40, '#4a9a5a', { lw: 3 }, (k - 2) * 0.35);
    ellipse(c, 440, chao - 270, 34, 10, '#c8c0b0', { lw: 3 });
    // cabideiro
    line(c, [[1180, chao], [1180, chao - 620]], '#6a4428', 12); for (const s of [-1, 1]) line(c, [[1180, chao - 580], [1180 + s * 40, chao - 620]], '#6a4428', 8);
    shape(c, cc => { cc.moveTo(1150, chao - 600); cc.lineTo(1210, chao - 600); cc.lineTo(1230, chao - 360); cc.lineTo(1130, chao - 360); cc.closePath(); }, '#7a5a4a', { lw: 5 });
    // porta: lá fora + folha abrindo
    rrect(c, px - 22, chao - ph - 22, pw + 44, ph + 22, 6, '#f6ece0', { lw: 6 });
    c.save(); c.beginPath(); c.rect(px, chao - ph, pw, ph); c.clip();
    vgrad(c, px, chao - ph, pw, ph, [[0, '#bfe2f4'], [0.6, '#f4f0dc'], [1, '#c8c0a8']]); circle(c, px + 60, chao - ph + 260, 90, '#6aaa6a', { lw: 4 }); rrect(c, px + 50, chao - ph + 320, 20, 160, 4, '#6a4a3a', { lw: 3 }); rrect(c, px, chao - 80, pw, 80, 0, '#b8b0a0', { stroke: null });
    c.restore();
    if (abre > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.2 * clamp(abre * 2); c.fillStyle = '#fff0c8'; c.beginPath(); c.moveTo(px, chao - ph); c.lineTo(px + pw, chao - ph); c.lineTo(px + pw + 200, chao + 300); c.lineTo(px - 300, chao + 300); c.fill(); c.restore(); }
    const fw = pw * Math.cos(clamp(abre) * 1.35);   // folha girando na dobradiça direita
    rrect(c, px + pw - fw, chao - ph, fw, ph, 4, '#8a5a3a', { lw: 6 });
    if (fw > 40) { rrect(c, px + pw - fw + fw * 0.12, chao - ph + 40, fw * 0.76, 200, 4, '#9a6a44', { lw: 4 }); rrect(c, px + pw - fw + fw * 0.12, chao - ph + 290, fw * 0.76, 220, 4, '#9a6a44', { lw: 4 }); circle(c, px + pw - fw + fw * 0.14, chao - ph / 2, 10, '#e8c040', { lw: 3 }); }
    // chão de taco e tapete
    vgrad(c, X0, chao, XW, 700, [[0, '#a8744a'], [1, '#8a5a3a']]); for (let x = X0; x < X0 + XW; x += 110) line(c, [[x, chao], [x - 80, chao + 700]], 'rgba(0,0,0,0.12)', 3);
    ellipse(c, 560, chao + 120, 420, 60, '#c8604a', { lw: 5 }); ellipse(c, 560, chao + 120, 340, 42, null, { stroke: '#e8c070', lw: 5 });
  });
}

// ---------- fotografia antiga (mãe jovem + filho criança) ----------
export function fotoAntiga(c, x, y, s, t, M, F, { rot = 0, sepia = 0.45, vivo = 0, a = 1 } = {}) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 20; rrect(c, -170, -200, 340, 400, 6, '#f6f0e2', { lw: 5 }); c.restore();
  c.save(); c.beginPath(); c.rect(-146, -176, 292, 300); c.clip();
  vgrad(c, -146, -176, 292, 300, [[0, '#a8d4ec'], [0.7, '#f4e8c4'], [1, '#9ac07a']]); circle(c, 90, -120, 40, '#fff4c8', { stroke: null }); rrect(c, -146, 80, 292, 60, 0, '#7aaa5a', { stroke: null });
  const tt = vivo ? t : 0;
  M.reset(); M.x = -30; M.y = 120; M.s = 0.5; M.exp = 'feliz'; M.boca = 'sorriso'; M.olhar = [0.3, 0.2]; M.ik(1, 120, -140); M.ik(-1, -58, -86); M.draw(c, tt);
  F.reset(); F.x = 62; F.y = 124; F.s = 0.36; F.exp = 'feliz'; F.boca = 'aberta'; F.olhar = [-0.3, -0.3]; F.draw(c, tt);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = sepia; c.fillStyle = '#d8a868'; c.fillRect(-146, -176, 292, 300);
  c.restore();
  c.save(); c.globalAlpha *= 0.25; for (let k = 0; k < 4; k++) line(c, [[-160 + k * 90, -190], [-140 + k * 90, 190]], 'rgba(120,90,50,0.3)', 2); c.restore();
  c.restore();
}

// ---------- tela de chamada recebida (sem textos) ----------
export function telaChamada(c, x, y, s, t, { atendida = 0 } = {}) {
  c.save(); c.translate(x + (atendida ? 0 : Math.sin(t * 50) * 4), y); c.scale(s, s);
  rrect(c, -200, -400, 400, 800, 50, '#16161c', { lw: 8 });
  c.save(); c.beginPath(); c.roundRect(-180, -370, 360, 740, 32); c.clip(); vgrad(c, -180, -370, 360, 740, [[0, '#2a3450'], [1, '#141a2c']]);
  for (let k = 0; k < 3; k++) circle(c, 0, -150, 90 + ((t * 60 + k * 40) % 120), null, { stroke: 'rgba(160,200,255,0.25)', lw: 3, alpha: atendida ? 0 : 1 });
  circle(c, 0, -150, 80, '#5a6480', { lw: 4 }); circle(c, 0, -170, 30, '#c8ccd8', { stroke: null }); shape(c, cc => cc.arc(0, -100, 52, Math.PI, 0), '#c8ccd8', { stroke: null });
  rrect(c, -90, -40, 180, 18, 9, 'rgba(255,255,255,0.7)', { stroke: null }); rrect(c, -60, -6, 120, 12, 6, 'rgba(255,255,255,0.35)', { stroke: null });
  if (!atendida) { circle(c, -100, 240, 46, '#e2302a', { lw: 4 }); circle(c, 100, 240 - Math.abs(Math.sin(t * 6)) * 10, 46, '#35b860', { lw: 4 }); }
  else { rrect(c, -60, 60, 120, 16, 8, 'rgba(120,220,140,0.8)', { stroke: null }); circle(c, 0, 240, 46, '#e2302a', { lw: 4 }); }
  c.restore(); c.restore();
}
// celular vibrando sobre a cama
export function celularCama(c, x, y, t, toca = 1) { const v = toca ? Math.sin(t * 60) * 4 : 0; c.save(); c.translate(x + v, y); rrect(c, -60, -18, 120, 30, 8, '#16161c', { lw: 4 }); rrect(c, -52, -14, 104, 20, 5, toca ? '#bfe0ff' : '#2a3040', { stroke: null }); c.restore(); if (toca) { glow(c, x, y, 140, '#bfe0ff', 0.5); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) shape(c, cc => cc.arc(x, y - 4, 80 + k * 26, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5), null, { stroke: '#bfe0ff', lw: 5, alpha: 0.4 + 0.5 * Math.abs(Math.sin(t * 8 + k)) }); } }
// raios de luz da janela (tela inteira, por cima)
export function raiosJanela(st, x, y, a, cor = '#ffe0a0') { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { c.globalAlpha = (0.07 + 0.03 * k) * a; c.fillStyle = cor; c.beginPath(); c.moveTo(x - 160 + k * 90, y); c.lineTo(x - 80 + k * 90, y); c.lineTo(x + 300 + k * 160, H + 100); c.lineTo(x + 120 + k * 120, H + 100); c.fill(); } c.restore(); }
// partículas de poeira dourada / memória
export function particulas(c, x0, y0, w, h, t, a = 1, cor = '#fff0c0', n = 30) { if (a <= 0.01) return; const r = rng(5); for (let i = 0; i < n; i++) { const x = x0 + r() * w + Math.sin(t * 0.7 + i) * 20, y = y0 + ((r() * h - t * (20 + r() * 30)) % h + h) % h; sparkle(c, x, y, 4 + r() * 6, cor, a * (0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i)))); } }
