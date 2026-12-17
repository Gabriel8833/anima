// BOXE — academia de boxe, equipamentos, órgãos (coração, pulmões, músculos, nervos) e o cérebro dentro do crânio.
import { clamp, lerp, TAU, rng, mix } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, limb, glow, vgrad, sparkle } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
const FONTE = '"Arial Black", "Helvetica Neue", Arial, sans-serif';

// ---------- academia de boxe ----------
export const BG = { ring: [-1500, -500], saco: [1250, 1700, 2150] };
export function boxeGym(st, t, { perigo = 0, extraFundo = null, extra = null, desf = 1, luzes = 1 } = {}) {
  camadaDesf(st, 0.9, 5.5 * desf, c => {
    vgrad(c, -2200, -300, 5400, CHAO + 300, [[0, mix('#5a3428', '#140c14', perigo)], [1, mix('#7a4a34', '#24141c', perigo)]]);
    // tijolos
    for (let y = -280, j = 0; y < CHAO; y += 70, j++) { line(c, [[-2200, y], [3200, y]], 'rgba(0,0,0,0.16)', 3); for (let x = -2200 + (j % 2) * 70; x < 3200; x += 140) line(c, [[x, y], [x, y + 70]], 'rgba(0,0,0,0.12)', 3); }
    // janelas altas com luz
    for (let i = 0; i < 6; i++) { const x = -1900 + i * 820; rrect(c, x, 140, 300, 260, 6, '#2a2a30', { lw: 5 }); vgrad(c, x + 10, 150, 280, 240, [[0, mix('#fff0c8', '#3a3048', perigo)], [1, mix('#f8d898', '#2a2038', perigo)]]); line(c, [[x + 150, 150], [x + 150, 390]], '#2a2a30', 6); }
    // pôsteres de luta (silhuetas, sem texto)
    for (const [x, cor] of [[-260, '#c8302a'], [520, '#2a5ab0'], [2500, '#e0a030']]) { rrect(c, x, 560, 260, 360, 6, cor, { lw: 5 }); circle(c, x + 130, 660, 34, '#1a1414', { stroke: null }); poly(c, [[x + 90, 710], [x + 170, 710], [x + 160, 860], [x + 100, 860]], '#1a1414', { stroke: null }); circle(c, x + 60, 700, 28, '#1a1414', { stroke: null }); circle(c, x + 200, 690, 28, '#1a1414', { stroke: null }); }
    // ringue ao fundo
    const [r0, r1] = BG.ring;
    rrect(c, r0, CHAO - 260, r1 - r0, 120, 4, mix('#2a4a8a', '#1a1a2a', perigo), { lw: 5 });
    for (const x of [r0, r1]) rrect(c, x - 18, CHAO - 680, 36, 560, 6, '#c8c8d0', { lw: 4 });
    [['#d8302a', 600], ['#f2f2ea', 500], ['#2a5ab0', 400]].forEach(([cor, h]) => line(c, [[r0, CHAO - h], [r1, CHAO - h + 6]], cor, 9));
    extraFundo?.(c);
  });
  // luminárias industriais (entre a parede e o chão, levemente desfocadas) com feixe de luz
  camadaDesf(st, 0.95, 2.5 * desf, c => {
    for (let i = 0; i < 6; i++) {
      const x = -1700 + i * 760, y = 260 + (i % 2) * 40, on = 1 - perigo * (i % 2 ? 1 : 0.55);
      line(c, [[x, -400], [x, y - 40]], '#1a1418', 5);
      poly(c, [[x - 70, y + 20], [x + 70, y + 20], [x + 30, y - 40], [x - 30, y - 40]], mix('#3a4a3a', '#1a1a22', perigo), { lw: 4 });
      ellipse(c, x, y + 20, 70, 12, mix('#fff2c8', '#702030', perigo), { stroke: null });
      c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y + 30, 260, mix('#ffd890', '#ff3040', perigo), 0.55 * on); c.restore();
      c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.16 * on; c.filter = 'blur(24px)';
      const g = c.createLinearGradient(0, y, 0, CHAO + 200); g.addColorStop(0, mix('#ffe2a8', '#ff4050', perigo)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - 60, y + 20); c.lineTo(x + 60, y + 20); c.lineTo(x + 420, CHAO + 200); c.lineTo(x - 420, CHAO + 200); c.closePath(); c.fill(); c.restore();
    }
  });
  st.mundo(c => {
    // piso de tábuas em perspectiva, com variação de tom e reflexo das luzes
    vgrad(c, -2200, CHAO, 5400, 800, [[0, mix('#5a3a26', '#1a1216', perigo)], [0.4, mix('#3e2818', '#140e12', perigo)], [1, mix('#22160e', '#0a070a', perigo)]]);
    const r = rng(77);
    for (let x = -2200, i = 0; x < 3200; x += 120, i++) {
      const x2 = x + (x - 540) * 0.55;
      c.save(); c.globalAlpha = 0.07 + r() * 0.08; c.fillStyle = r() > 0.5 ? '#000' : '#c89060';
      c.beginPath(); c.moveTo(x, CHAO); c.lineTo(x + 120, CHAO); c.lineTo(x2 + 120 * 1.55, CHAO + 800); c.lineTo(x2, CHAO + 800); c.closePath(); c.fill(); c.restore();
      line(c, [[x, CHAO], [x2, CHAO + 800]], 'rgba(0,0,0,0.28)', 3);
    }
    for (let k = 0; k < 6; k++) { const y = CHAO + 30 + k * k * 22; line(c, [[-2200, y], [3200, y]], 'rgba(0,0,0,0.08)', 2); }
    // poças de luz no chão
    c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { const x = -1700 + i * 760; c.save(); c.translate(x, CHAO + 150); c.scale(1, 0.22); glow(c, 0, 0, 520, mix('#ffcf88', '#a02030', perigo), 0.33 * (1 - perigo * 0.5)); c.restore(); }
    c.restore();
    // rodapé escuro (contato parede/chão)
    vgrad(c, -2200, CHAO - 30, 5400, 70, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]);
    extra?.(c);
  });
  if (luzes) { const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const g = c.createRadialGradient(W * (0.2 + i * 0.3), 0, 10, W * (0.2 + i * 0.3), 0, 900); g.addColorStop(0, `rgba(255,220,160,${0.16 * (1 - perigo)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } c.restore(); }
}

// saco de pancada pendurado (ang em radianos, pivô no teto)
export function saco(c, x, t, { ang = 0, cor = '#a8302a', topo = 520, alt = 520, amassa = 0 } = {}) {
  c.save(); c.translate(x, topo); c.rotate(ang);
  line(c, [[0, -800], [0, 0]], '#7a7a82', 6); for (const s of [-1, 1]) line(c, [[0, 0], [s * 60, 70]], '#7a7a82', 5);
  const w = 125 + amassa * 14;
  rrect(c, -w, 70, w * 2, alt, 50, cor, { lw: 6 });
  rrect(c, -w, 110, w * 2, 26, 4, mix(cor, '#000', 0.3), { stroke: null }); rrect(c, -w, 70 + alt - 70, w * 2, 26, 4, mix(cor, '#000', 0.3), { stroke: null });
  shape(c, cc => { cc.moveTo(-w + 26, 160); cc.quadraticCurveTo(-w + 14, 70 + alt / 2, -w + 26, alt - 20); }, null, { stroke: 'rgba(255,255,255,0.22)', lw: 12 });
  c.restore();
}
export const sacoPonto = (x, ang, topo = 520, alt = 520, y = 0.55) => [x + Math.sin(ang) * (70 + alt * y) * -1 * -1, topo + Math.cos(ang) * (70 + alt * y)];

// ---------- equipamentos ----------
export const luva = (cor = '#d8302a') => (c, side) => {
  c.save(); c.scale(side, 1);
  rrect(c, -24, 18, 48, 30, 8, '#f2f2ea', { lw: 4 });
  shape(c, cc => { cc.moveTo(-28, 22); cc.quadraticCurveTo(-46, -30, -12, -50); cc.quadraticCurveTo(30, -64, 40, -20); cc.quadraticCurveTo(44, 14, 26, 24); cc.closePath(); }, cor, { lw: 5 });
  shape(c, cc => { cc.moveTo(-30, 0); cc.quadraticCurveTo(-44, -18, -30, -30); }, null, { stroke: mix(cor, '#000', 0.3), lw: 5 });
  shape(c, cc => { cc.moveTo(-8, -40); cc.quadraticCurveTo(14, -50, 28, -30); }, null, { stroke: 'rgba(255,255,255,0.35)', lw: 6 });
  c.restore();
};
export const manopla = () => (c, side) => { c.save(); c.rotate(-0.4 * side); ellipse(c, 0, -20, 40, 48, '#1e1e24', { lw: 5 }); circle(c, 0, -22, 18, '#d8302a', { lw: 3 }); c.restore(); };
export const luvaSolta = (cor = '#d8302a') => (c, side) => { c.save(); c.translate(0, 30); c.rotate(0.9 * side); luva(cor)(c, side); c.restore(); };
export const bastaoMao = (ang = 0) => (c, side) => { c.save(); c.rotate(ang); rrect(c, -14, -360, 28, 360, 14, '#3ab0e0', { lw: 4 }); for (let k = 1; k < 5; k++) line(c, [[-12, -k * 70], [12, -k * 70]], 'rgba(0,0,0,0.15)', 3); c.restore(); };
// protetor de cabeça desenhado sobre a cabeça do personagem
export function protetor(c, Q, cor = '#2a5ab0') {
  const [hx, hy] = Q.cabeca(), r = 74 * Q.s * (Q.d.cab || 1);
  c.save(); c.translate(hx, hy); c.rotate(Q.headTilt || 0);
  shape(c, cc => { cc.arc(0, 0, r + 12, Math.PI * 1.06, Math.PI * 1.94); cc.arc(0, 0, r - 22, Math.PI * 1.9, Math.PI * 1.1, true); cc.closePath(); }, cor, { lw: 5 });
  for (const s of [-1, 1]) { rrect(c, s * (r - 6) - 16, -r * 0.35, 32, r * 0.95, 14, cor, { lw: 5 }); }
  shape(c, cc => { cc.moveTo(-r * 0.62, -r * 0.82); cc.quadraticCurveTo(0, -r * 1.12, r * 0.62, -r * 0.82); }, null, { stroke: 'rgba(255,255,255,0.3)', lw: 5 });
  c.restore();
}
// corda de pular: fase 0..1 por volta (0 = embaixo dos pés)
export function corda(c, Q, ph, atras) {
  const [lx, ly] = Q.mao(-1), [rx, ry] = Q.mao(1), [, py] = Q.toWorld(0, 0), [, hy] = Q.cabeca();
  const a = ph * TAU, frente = Math.cos(a) > 0;
  if (atras === frente) return;
  const yc = lerp(hy - 150 * Q.s, py + 40 * Q.s, 0.5 + 0.5 * Math.cos(a));
  c.save(); c.globalAlpha *= frente ? 1 : 0.6;
  shape(c, cc => { cc.moveTo(lx, ly); cc.bezierCurveTo(lx - 40 * Q.s, yc, rx + 40 * Q.s, yc, rx, ry); }, null, { stroke: '#2a2a30', lw: 6 });
  c.restore();
}

// ---------- órgãos (ilustrações didáticas) ----------
export function coracao(c, x, y, s, t, bpm = 80, a = 1) {
  if (a <= 0.01) return; const b = Math.pow(Math.max(0, Math.sin(t * bpm / 60 * Math.PI)), 6), k = s * (1 + b * 0.12);
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k);
  shape(c, cc => { cc.moveTo(0, 60); cc.bezierCurveTo(-90, 0, -70, -70, -20, -60); cc.quadraticCurveTo(0, -56, 0, -34); cc.quadraticCurveTo(0, -56, 20, -60); cc.bezierCurveTo(70, -70, 90, 0, 0, 60); }, '#e2384a', { lw: 6 });
  rrect(c, -16, -96, 18, 44, 8, '#c8303a', { lw: 4 }); rrect(c, 8, -90, 16, 36, 8, '#3a6ad8', { lw: 4 });
  shape(c, cc => { cc.moveTo(-40, -30); cc.quadraticCurveTo(-20, 0, 10, 30); }, null, { stroke: 'rgba(255,255,255,0.35)', lw: 6 });
  c.restore();
  if (b > 0.3) { c.save(); c.globalAlpha *= a * (b - 0.3); c.globalCompositeOperation = 'screen'; glow(c, x, y, 120 * s, '#ff5a6a', 0.8); c.restore(); }
}
export function pulmoes(c, x, y, s, t, ritmo = 0.5, a = 1) {
  if (a <= 0.01) return; const r = 1 + Math.sin(t * ritmo * TAU) * 0.08;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  line(c, [[0, -120], [0, -50]], '#e8c8d0', 14); for (const k of [-1, 1]) line(c, [[0, -50], [k * 40, -20]], '#e8c8d0', 10);
  for (const k of [-1, 1]) { c.save(); c.translate(k * 70, 20); c.scale(r, r); shape(c, cc => { cc.moveTo(-k * 20, -90); cc.quadraticCurveTo(k * 70, -100, k * 70, 20); cc.quadraticCurveTo(k * 60, 100, -k * 10, 80); cc.quadraticCurveTo(-k * 30, 0, -k * 20, -90); cc.closePath(); }, '#f09aa8', { lw: 5 }); for (let i = 0; i < 4; i++) line(c, [[-k * 10, -40 + i * 26], [k * (30 + i * 6), -30 + i * 30]], 'rgba(160,60,80,0.35)', 3); c.restore(); }
  c.restore();
}
// "raio-x" redondo mostrando um órgão sobre o peito
export function raioX(c, x, y, r, t, fn, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a;
  circle(c, x, y, r, '#0e1830', { stroke: '#7ad8ff', lw: 6 });
  c.save(); c.beginPath(); c.arc(x, y, r - 4, 0, TAU); c.clip(); for (let k = -r; k < r; k += 18) line(c, [[x - r, y + k], [x + r, y + k]], 'rgba(122,216,255,0.08)', 2); fn(c); c.restore();
  c.restore();
}
// músculo (fibras) brilhando sobre um membro
export function brilhoMusculo(c, p0, p1, w, t, a = 1, cor = '#ff7a4a') {
  if (a <= 0.01) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * (0.6 + 0.4 * Math.sin(t * 8));
  limb(c, [p0, p1], w, 'rgba(255,120,80,0.5)', { outline: 'rgba(0,0,0,0)', lw: 0 });
  for (let i = 0; i < 4; i++) { const u = (t * 1.5 + i / 4) % 1; circle(c, lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), w * 0.3, cor, { stroke: null }); }
  c.restore();
}
// sistema nervoso: do cérebro pela coluna até mãos e pés, com impulsos correndo
export function nervos(c, Q, t, a = 1, vel = 2) {
  if (a <= 0.01) return; const [hx, hy] = Q.cabeca(), w = (lx, ly) => Q.toWorld(lx, ly);
  const col = [[hx, hy], w(0, -230), w(0, -150)];
  const ramos = [[w(0, -220), Q.mao(-1)], [w(0, -220), Q.mao(1)], [w(0, -150), w(-30, -10)], [w(0, -150), w(30, -10)]];
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a;
  line(c, col, 'rgba(255,230,120,0.7)', 6); for (const [p, q] of ramos) line(c, [p, q], 'rgba(255,230,120,0.6)', 4);
  circle(c, hx, hy, 40 * Q.s, 'rgba(255,220,120,0.25)', { stroke: null });
  for (const [p, q] of [[col[0], col[2]], ...ramos]) for (let i = 0; i < 2; i++) { const u = (t * vel + i / 2) % 1; glow(c, lerp(p[0], q[0], u), lerp(p[1], q[1], u), 30, '#fff0a0', 0.9); }
  c.restore();
}

// ---------- cérebro dentro do crânio (vista lateral, didático) ----------
export function cranio(c, x, y, s, t, { desloca = 0, impacto = 0, neuro = 1, falha = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // perfil da cabeça
  shape(c, cc => { cc.moveTo(-200, 80); cc.bezierCurveTo(-240, -220, 160, -300, 220, -40); cc.quadraticCurveTo(240, 30, 260, 70); cc.quadraticCurveTo(240, 90, 230, 100); cc.quadraticCurveTo(240, 140, 220, 170); cc.quadraticCurveTo(160, 200, 120, 260); cc.lineTo(-40, 260); cc.quadraticCurveTo(-200, 220, -200, 80); cc.closePath(); }, 'rgba(240,240,250,0.12)', { stroke: '#cfe6ff', lw: 6 });
  // crânio (osso)
  shape(c, cc => { cc.moveTo(-180, 60); cc.bezierCurveTo(-210, -200, 140, -270, 200, -40); cc.quadraticCurveTo(210, 30, 160, 80); cc.quadraticCurveTo(0, 110, -180, 60); cc.closePath(); }, null, { stroke: '#f2f0e6', lw: 14 });
  // cérebro (desloca dentro do crânio)
  const dx = desloca * 34, sq = 1 - Math.abs(impacto) * 0.08;
  c.save(); c.translate(dx, 0); c.scale(sq, 1 / sq);
  shape(c, cc => { cc.moveTo(-160, 40); cc.bezierCurveTo(-190, -170, 120, -230, 170, -40); cc.quadraticCurveTo(180, 30, 120, 50); cc.quadraticCurveTo(0, 80, -160, 40); cc.closePath(); }, '#f2a8b8', { lw: 5 });
  const r = rng(4); for (let i = 0; i < 9; i++) { const px = -130 + r() * 270, py = -150 + r() * 170; shape(c, cc => { cc.moveTo(px, py); cc.quadraticCurveTo(px + 30, py - 20, px + 50, py + 10); cc.quadraticCurveTo(px + 70, py + 30, px + 90, py + 4); }, null, { stroke: '#c8708a', lw: 4 }); }
  ellipse(c, -100, 60, 60, 34, '#e898a8', { lw: 4 });
  // neurônios
  if (neuro > 0) { const rr = rng(8); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 14; i++) { const px = -120 + rr() * 250, py = -140 + rr() * 150, on = falha && rr() < falha ? (Math.sin(t * 30 + i) > 0.6 ? 0.2 : 0) : 1; circle(c, px, py, 6, '#fff0a0', { stroke: null, alpha: neuro * on * (0.5 + 0.5 * Math.sin(t * 5 + i)) }); } c.restore(); }
  c.restore();
  // onda de impacto no lado em que o cérebro bate
  if (Math.abs(impacto) > 0.05) { const sx = impacto > 0 ? 190 : -190; c.save(); c.globalCompositeOperation = 'screen'; for (let k = 0; k < 3; k++) shape(c, cc => cc.arc(sx, -60, 40 + k * 34, impacto > 0 ? -1.2 : Math.PI - 1.2, impacto > 0 ? 1.2 : Math.PI + 1.2), null, { stroke: `rgba(255,90,90,${Math.abs(impacto) * (1 - k * 0.3)})`, lw: 8 }); c.restore(); }
  c.restore();
}

// ---------- efeitos ----------
export function nuvemEstresse(c, x, y, s, t, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  for (const [dx, dy, r] of [[-60, 0, 50], [0, -24, 62], [60, 0, 48], [20, 22, 44], [-30, 24, 40]]) circle(c, dx + Math.sin(t * 6 + dx) * 3, dy, r, '#3a3a48', { lw: 5 });
  for (let i = 0; i < 3; i++) { const x0 = -50 + i * 50; line(c, [[x0, 50], [x0 - 12, 80], [x0 + 6, 84], [x0 - 8, 118]], '#f4d03a', 5); }
  for (let i = 0; i < 4; i++) { const r = rng(i + Math.floor(t * 8)); shape(c, cc => { cc.moveTo(-70 + r() * 140, -20 + r() * 30); for (let k = 0; k < 6; k++) cc.lineTo(-70 + r() * 140, -30 + r() * 50); }, null, { stroke: '#1a1a22', lw: 3 }); }
  c.restore();
}
export function dor(c, x, y, s, t, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a * (0.6 + 0.4 * Math.sin(t * 12)); glow(c, x, y, 110 * s, '#ff2a2a', 0.9); c.restore();
  c.save(); c.globalAlpha *= a; for (let i = 0; i < 6; i++) { const an = i / 6 * TAU + 0.3, r0 = 60 * s, r1 = 100 * s + Math.sin(t * 14 + i) * 8 * s; line(c, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an + 0.15) * (r0 + r1) / 2, y + Math.sin(an + 0.15) * (r0 + r1) / 2], [x + Math.cos(an) * r1, y + Math.sin(an) * r1]], '#ff4a3a', 5); } c.restore();
}
export function impactoEstrela(c, x, y, s, a = 1, cor = '#fff4c0') {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  shape(c, cc => { for (let i = 0; i <= 16; i++) { const an = i / 16 * TAU, r = i % 2 ? 40 : 100; cc.lineTo(Math.cos(an) * r, Math.sin(an) * r); } cc.closePath(); }, cor, { lw: 5 });
  c.restore();
}
export function linhasVel(c, x0, x1, y0, y1, t, a = 1, seed = 2) { if (a <= 0.01) return; const r = rng(seed + Math.floor(t * 10)); c.save(); c.globalAlpha *= a; for (let i = 0; i < 10; i++) { const y = y0 + r() * (y1 - y0), x = x0 + r() * (x1 - x0) * 0.5; line(c, [[x, y], [x + 120 + r() * 200, y]], 'rgba(255,255,255,0.7)', 4); } c.restore(); }
export function setaPe(c, x0, y0, x1, y1, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.setLineDash([14, 10]); line(c, [[x0, y0], [x1, y1]], '#7ad8ff', 6); c.setLineDash([]); const an = Math.atan2(y1 - y0, x1 - x0); poly(c, [[x1, y1], [x1 - Math.cos(an - 0.5) * 26, y1 - Math.sin(an - 0.5) * 26], [x1 - Math.cos(an + 0.5) * 26, y1 - Math.sin(an + 0.5) * 26]], '#7ad8ff', { stroke: null }); c.restore(); }
export function alvoFoco(c, x, y, r, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; for (let k = 0; k < 3; k++) { const rr = r * (1 + k * 0.5) * (1 + 0.05 * Math.sin(t * 3 + k)); circle(c, x, y, rr, null, { stroke: `rgba(122,216,255,${0.7 - k * 0.2})`, lw: 4 }); } for (const an of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) line(c, [[x + Math.cos(an) * r * 0.6, y + Math.sin(an) * r * 0.6], [x + Math.cos(an) * r * 2.2, y + Math.sin(an) * r * 2.2]], 'rgba(122,216,255,0.6)', 3); c.restore(); }

// frase final
export function fraseFinal(st, t, a0, linhas = ['Lute para evoluir,', 'não para se destruir.']) {
  if (t < a0) return; const c = st.c;
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  linhas.forEach((l, i) => { const k = clamp((t - a0 - i * 0.4) / 0.5); if (k <= 0) return; const y = 860 + i * 130, sc = 0.9 + 0.1 * k;
    c.save(); c.globalAlpha = k; c.translate(W / 2, y); c.scale(sc, sc); c.font = `900 ${i ? 84 : 92}px ${FONTE}`; c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#120c10'; c.strokeText(l, 0, 0); c.fillStyle = i ? '#ffd21f' : '#ffffff'; c.fillText(l, 0, 0); c.restore(); });
  c.restore();
}
