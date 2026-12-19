// DESCANSO SAGRADO — comédia: a posição perfeita na cama e o irmão gritando da sala pra perguntar do controle
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, star5, rays } from '../../../motor/desenho.js';
import * as E from '../../../cenarios/ela.js';
import * as QT from '../../../cenarios/quarto.js';
import { maoClose } from '../../../cenarios/lugares.js';
import { caio, beto } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const SL = E.SL;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, F = n => L[n].fim;
const pal = (n, i) => tempoPalavra(L[n], i);
const W = 1080, H = 1920, DUR = T.duracao, CHAO = 1700;

// ---------- elenco ----------
const PELE = '#fbf7ef';
const C = caio(), B = beto();
for (const P of [C, B]) { P.d.pele = PELE; if (P.d.mangaCurta) P.d.manga = PELE; }
const RUA = { roupa: C.d.roupa, sombra: C.d.roupaSombra, manga: C.d.manga, curta: C.d.mangaCurta, perna: C.d.perna };
function veste(P, pij) { if (pij) Object.assign(P.d, { roupa: '#8a9ae0', roupaSombra: '#6a7ac0', manga: '#8a9ae0', mangaCurta: false, perna: '#8a9ae0', sapato: '#f2a0b0' }); else Object.assign(P.d, { roupa: RUA.roupa, roupaSombra: RUA.sombra, manga: RUA.manga, mangaCurta: RUA.curta, perna: RUA.perna, sapato: '#f7f7f2' }); }
const TODOS = [C, B];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s, o0 = P.olhoTam ?? 1; P.reset = () => { r(); P.s = s0; P.olhoTam = o0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.tremor = 0; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.exp = 'normal'; P.boca = 'sorriso'; P.blush = 0.3; P.vento = 0; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.14 ? 1 : 0;
const respira = t => Math.sin(t * 1.3) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const fala = (t, v = 10) => ['meia', 'grito', 'aberta', 'reta', 'meia', 'aberta'][Math.floor(t * v) % 6];
const grita = (t, v = 12) => ['grito', 'aberta', 'grito', 'dentes'][Math.floor(t * v) % 4];
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = respira(t + o); Q.olhar = [0, 0]; return Q; }
function anda(Q, t, vel = 7) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.18, 0.3, 0.15 - sw * 0.18, 0.3); return Q; }
function sentado(Q, x, yA, pes) { Q.x = x; Q.y = yA + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function noSofa(Q, x, t, o) { base(Q, 0, 0, t, o); sentado(Q, x, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); Q.ik(-1, -70, -140); Q.ik(1, 70, -140); return Q; }
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
function cabecaReal(Q) { const kc = Q.d.cab || 1, [px, py] = Q.toWorld(0, -300 + 65 + Q.headY), a = Q.lean + Q.headTilt, d = 65 * kc * Q.s * Q.flip; return [px + Math.sin(a) * d, py - Math.cos(a) * d]; }
const raio = Q => 74 * Q.s * (Q.d.cab || 1);
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function tinge(st, cor, k, modo = 'multiply') { if (k > 0.01) st.camada(0, c => { c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function vinheta(st, a, cor = 'rgba(6,4,20,1)') { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function flash(st, t, a, d = 0.2, cor = '#ffffff', k = 0.8) { if (t < a) return; chapa(st, cor, (1 - prog(t, a, a + d)) * k); }
const punch = (t, a, d = 0.25) => easeOut(prog(t, a, a + d));

// ---------- efeitos ----------
function ondas(c, x, y, t, k = 1, cor = '#ffffff', n = 4, r0 = 60, alc = 900) { if (k <= 0) return; for (let i = 0; i < n; i++) { const ph = (t * 1.8 + i / n) % 1; shape(c, cc => { cc.arc(x, y, r0 + ph * alc, -0.9, 0.9); }, null, { stroke: cor, lw: 14 * (1 - ph) + 3, alpha: k * (1 - ph) }); shape(c, cc => { cc.arc(x, y, r0 + ph * alc, Math.PI - 0.9, Math.PI + 0.9); }, null, { stroke: cor, lw: 14 * (1 - ph) + 3, alpha: k * (1 - ph) }); } }
function zzz(c, x, y, t, a = 1, s = 1) { if (a <= 0) return; for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1, xx = x + ph * 90 * s + Math.sin(t * 2 + i) * 14, yy = y - ph * 220 * s, k = (0.5 + ph * 0.7) * s; c.save(); c.globalAlpha *= a * Math.sin(ph * Math.PI); line(c, [[xx - 16 * k, yy - 16 * k], [xx + 16 * k, yy - 16 * k], [xx - 16 * k, yy + 16 * k], [xx + 16 * k, yy + 16 * k]], '#e8ecff', 7 * k); c.restore(); } }
function bateria(c, x, y, s, k, t) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -80, -40, 160, 80, 14, 'rgba(20,20,30,0.7)', { stroke: '#fbf7ef', lw: 7 }); rrect(c, 82, -16, 16, 32, 5, '#fbf7ef', { stroke: null }); const cor = k > 0.5 ? '#5ad05a' : k > 0.25 ? '#f4c430' : '#e2473a'; rrect(c, -66, -26, 132 * clamp(k), 52, 6, cor, { stroke: null }); if (k < 0.25 && Math.sin(t * 10) > 0) glow(c, 0, 0, 120, '#e2473a', 0.4); c.restore(); }
function aviao(c, x, y, s, rot = 0, cor = '#fbf7ef') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); shape(c, cc => { cc.moveTo(0, -60); cc.quadraticCurveTo(10, -50, 10, -20); cc.lineTo(60, 10); cc.lineTo(60, 24); cc.lineTo(10, 10); cc.lineTo(8, 40); cc.lineTo(24, 54); cc.lineTo(24, 62); cc.lineTo(0, 54); cc.lineTo(-24, 62); cc.lineTo(-24, 54); cc.lineTo(-8, 40); cc.lineTo(-10, 10); cc.lineTo(-60, 24); cc.lineTo(-60, 10); cc.lineTo(-10, -20); cc.quadraticCurveTo(-10, -50, 0, -60); cc.closePath(); }, cor, { lw: 4 }); c.restore(); }
// a alma: um fantasminha com a cara dele (asinhas de avião opcionais)
function alma(c, x, y, t, a = 1, { asas = 0, olhos = 'fechado', s = 1, aureola = 0, tchau = 0 } = {}) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y + Math.sin(t * 2.5) * 10); c.scale(s, s);
  glow(c, 0, -20, 220, '#dfe8ff', 0.5);
  if (asas > 0) for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); shape(c, cc => { cc.moveTo(40, 0); cc.lineTo(150 * asas, -10); cc.lineTo(150 * asas, 14); cc.lineTo(40, 36); cc.closePath(); }, 'rgba(240,244,255,0.9)', { lw: 4 }); c.restore(); }
  shape(c, cc => { cc.moveTo(-70, 0); cc.arc(0, -10, 70, Math.PI, 0); cc.lineTo(70, 90); for (let i = 0; i <= 6; i++) cc.lineTo(70 - i * (140 / 6), 90 + (i % 2 ? -18 : 0) + Math.sin(t * 6 + i) * 6); cc.closePath(); }, 'rgba(240,244,255,0.88)', { lw: 5 });
  if (olhos === 'fechado') for (const sx of [-1, 1]) shape(c, cc => { cc.moveTo(sx * 26 - 12, -16); cc.quadraticCurveTo(sx * 26, -6, sx * 26 + 12, -16); }, null, { lw: 5 });
  else if (olhos === 'x') for (const sx of [-1, 1]) { line(c, [[sx * 26 - 10, -26], [sx * 26 + 10, -6]], '#1e1414', 5); line(c, [[sx * 26 + 10, -26], [sx * 26 - 10, -6]], '#1e1414', 5); }
  else for (const sx of [-1, 1]) circle(c, sx * 26, -14, 10, '#1e1414', { stroke: null });
  shape(c, cc => { cc.moveTo(-12, 16); cc.quadraticCurveTo(0, 26, 12, 16); }, null, { lw: 4 });
  for (const sx of [-1, 1]) ellipse(c, sx * 44, 6, 10, 6, '#ffb0c0', { stroke: null, alpha: 0.7 });
  if (aureola > 0) { c.save(); c.globalAlpha *= aureola; ellipse(c, 0, -104, 52, 13, null, { stroke: '#f4d040', lw: 9 }); glow(c, 0, -104, 90, '#fff2a0', 0.6); c.restore(); }
  if (tchau > 0) { const a2 = Math.sin(t * 10) * 0.4; c.save(); c.translate(70, 20); c.rotate(-0.8 + a2); shape(c, cc => { cc.ellipse(30, 0, 34, 16, 0, 0, TAU); }, 'rgba(240,244,255,0.9)', { lw: 4 }); c.restore(); }
  c.restore();
}
// o sono: uma nuvenzinha sonolenta de malinha na mão
function sono(c, x, y, t, s = 1, { mala = 1, puf = 0 } = {}) {
  if (puf >= 1) return; c.save(); c.translate(x, y); c.scale(s * (1 + puf * 0.6), s * (1 + puf * 0.6)); c.globalAlpha *= 1 - puf;
  for (const [dx, dy, r] of [[-50, 0, 50], [0, -30, 62], [50, 0, 50], [0, 20, 54]]) circle(c, dx, dy, r, '#eef0ff', { stroke: null });
  shape(c, cc => { cc.arc(0, -10, 82, Math.PI * 0.9, Math.PI * 2.1); }, null, { lw: 5 });
  for (const sx of [-1, 1]) shape(c, cc => { cc.moveTo(sx * 24 - 12, -8); cc.quadraticCurveTo(sx * 24, 2, sx * 24 + 12, -8); }, null, { lw: 5 });
  ellipse(c, 0, 24, 8, 6, '#1e1414', { stroke: null }); line(c, [[-30, 60], [-36, 100]], '#1e1414', 6); line(c, [[30, 60], [36, 100]], '#1e1414', 6);
  if (mala) { line(c, [[70, 20], [96, 60]], '#1e1414', 6); rrect(c, 80, 60, 64, 48, 8, '#c8784a', { lw: 4 }); rrect(c, 100, 52, 24, 10, 4, null, { stroke: '#1e1414', lw: 4 }); }
  c.restore();
  if (puf > 0) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; circle(c, x + Math.cos(a) * 160 * puf * s, y + Math.sin(a) * 120 * puf * s, 26 * (1 - puf) * s, '#eef0ff', { stroke: null, alpha: 1 - puf }); }
}
function vapor(c, x, y, t, k = 1, cor = '#ffffff') { if (k <= 0) return; for (let i = 0; i < 5; i++) { const ph = (t * 1.6 + i / 5) % 1; circle(c, x + Math.sin(t * 3 + i) * 20 * ph, y - ph * 220, 20 + ph * 50, cor, { stroke: null, alpha: k * 0.7 * (1 - ph) }); } }
function exclama(c, x, y, k, cor = '#e2473a') { if (k <= 0) return; const s = 0.6 + 0.4 * easeBack(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 2); rrect(c, -14, -110, 28, 76, 12, cor, { lw: 5 }); circle(c, 0, -10, 15, cor, { lw: 5 }); c.restore(); }
function interroga(c, x, y, k, cor = '#3a8ad8') { if (k <= 0) return; const s = 0.6 + 0.4 * easeBack(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 2); shape(c, cc => { cc.arc(0, -70, 34, Math.PI, Math.PI * 2.25); }, null, { stroke: cor, lw: 22 }); line(c, [[18, -44], [0, -30], [0, -16]], cor, 22); circle(c, 0, 22, 13, cor, { stroke: null }); c.restore(); }
function olheiras(c, Q, k = 1) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.translate(hx, hy); c.rotate(Q.lean + Q.headTilt); for (const sx of [-1, 1]) shape(c, cc => { cc.moveTo(sx * r * 0.38 - r * 0.2, r * 0.25); cc.quadraticCurveTo(sx * r * 0.38, r * 0.4, sx * r * 0.38 + r * 0.2, r * 0.25); }, null, { stroke: 'rgba(110,70,140,0.75)', lw: 6 * k }); c.restore(); }
function baba(c, Q, t, k = 1) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.translate(hx, hy); c.rotate(Q.lean + Q.headTilt); const l = 30 + 20 * Math.sin(t * 2); shape(c, cc => { cc.moveTo(r * 0.14, r * 0.5); cc.quadraticCurveTo(r * 0.2, r * 0.5 + l, r * 0.14, r * 0.5 + l + 10); cc.quadraticCurveTo(r * 0.08, r * 0.5 + l, r * 0.14, r * 0.5); }, 'rgba(170,220,255,0.85)', { lw: 3, alpha: k }); c.restore(); }
function olhosX(c, Q) { const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.translate(hx, hy); c.rotate(Q.lean + Q.headTilt); for (const sx of [-1, 1]) { circle(c, sx * r * 0.38, -r * 0.1, r * 0.3, PELE, { stroke: null }); line(c, [[sx * r * 0.38 - 16, -r * 0.1 - 16], [sx * r * 0.38 + 16, -r * 0.1 + 16]], '#1e1414', 7); line(c, [[sx * r * 0.38 + 16, -r * 0.1 - 16], [sx * r * 0.38 - 16, -r * 0.1 + 16]], '#1e1414', 7); } c.restore(); }
function vermelho(c, Q, k) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.globalAlpha *= 0.55 * k; c.fillStyle = '#e0302a'; c.beginPath(); c.arc(hx, hy, r * 0.98, 0, TAU); c.fill(); c.restore(); }

// ---------- cenários ----------
// quarto escuro com a cama; porta à direita (o irmão aparece nela no final)
const DEITA = [720, 1452];
function quarto(st, t, extra, { luzK = 0.35, porta = 0, naPorta = null, cobre = 'deitado', x0 = 520, desf = 1, travesseiro = true, torta = 0, frente = null } = {}) {
  QT.quarto(st, t, { escuro: 0.6 });
  st.mundo(c => {
    // porta à direita (sobre a cômoda)
    rrect(c, 1140, 680, 360, 1020, 8, '#3a2e52', { lw: 6 });
    c.save(); c.beginPath(); c.rect(1160, 700, 320, 1000); c.clip(); vgrad(c, 1160, 700, 320, 1000, [[0, '#ffe0a0'], [1, '#ffb870']]); naPorta?.(c);
    c.save(); c.translate(1160, 700); c.transform(1 - porta * 0.75, porta * 0.12, 0, 1, 0, 0); rrect(c, 0, 0, 320, 1000, 4, '#6a5488', { lw: 6 }); circle(c, 280, 520, 14, '#d8b040', { lw: 3 }); c.restore(); c.restore();
    if (porta > 0.05) glow(c, 1300, 1300, 600 * porta, '#ffc880', 0.3 * porta);
    QT.criadoMudo(c, t, { luz: luzK, celular: true });
    QT.cama(c, t);
    if (travesseiro) QT.travesseiro(c, 430, 1452, 0, 1.05);
    extra?.(c);
    if (cobre) { c.save(); if (torta) { c.translate(700, 1500); c.rotate(-0.22 * torta); c.translate(-700 + 80 * torta, -1500); } QT.cobertor(c, t, cobre, x0); c.restore(); }
    frente?.(c);
  });
  if (luzK > 0) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 190, 1270, 700, '#ffb870', 0.25 * luzK); c.restore(); });
}
function deitado(Q, t, { x = DEITA[0], y = DEITA[1] } = {}) { base(Q, x, y, t, 0); Q.lean = -Math.PI / 2; Q.semSombra = true; Q.headY = 0; return Q; }
// sala com o irmão no sofá e a TV (fora de quadro, à esquerda) ligada
const XB = 1300, CONTROLE = [1560, SL.assento - 8];
function sala(st, t, extra, { desf = 1, controle = true, tv = 1, frente = null } = {}) {
  E.salaEla(st, t, { sol: 0.15, abajur: 0.8, desf, extra: c => { if (controle) { c.save(); c.translate(CONTROLE[0], CONTROLE[1]); c.rotate(0.2); rrect(c, -50, -14, 100, 28, 10, '#2a2a34', { lw: 4 }); circle(c, -28, 0, 6, '#e2473a', { stroke: null }); for (let i = 0; i < 3; i++) circle(c, -4 + i * 16, 0, 4, '#8a8a9a', { stroke: null }); c.restore(); } extra?.(c); }, frente });
  if (tv > 0) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 600, 1300, 900, mix('#6a9aff', '#9a6aff', 0.5 + 0.5 * Math.sin(t * 3)), 0.32 * tv); c.restore(); });
}
// o irmão gritando do sofá, mãos em concha
function irmaoGrita(c, t, k = 1, { pe = false } = {}) {
  if (pe) { base(B, XB, CHAO, t, 1); B.lean = -0.12; } else { noSofa(B, XB, t, 1); B.lean = -0.06; }
  B.exp = k > 1.2 ? 'raiva' : 'determinado'; B.boca = grita(t); B.olhar = [-0.6, -0.2]; B.rostoX = -8; B.headY = Math.sin(t * 30) * 3;
  const [hx, hy] = cabecaReal(B), r = raio(B); maoEm(B, 1, hx - r * 0.6, hy + r * 0.5, true); maoEm(B, -1, hx + r * 0.7, hy + r * 0.4, true);
  if (k > 1.2) B.vermelho = 0.6;
  B.draw(c, t); ondas(c, hx - r, hy + r * 0.3, t, 1, '#ffffff', 4, 60, 700 * k);
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'noite') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — "deveria ser crime" e o deitar =================
shot(0, (st, t, u) => {   // o quarto escuro, luzes de sirene varrendo as paredes, a cama esperando
  cam(st, 700, lerp(1240, 1320, u), lerp(1.0, 1.3, easeInOut(u)));
  quarto(st, t, null, { cobre: 'sentado', luzK: 0.2 });
  st.camada(0, c => { c.save(); c.globalCompositeOperation = 'screen'; const k = Math.sin(t * 6); glow(c, k > 0 ? 200 : 880, 500, 900, k > 0 ? '#ff2a3a' : '#2a6aff', 0.6 * Math.abs(k)); c.restore(); });
  vinheta(st, 0.55);
}, 'noite');
const PLOFT = pal('n2', 3) + 0.05;
shot(I('n2') - 0.3, (st, t, u, a) => {   // entra se arrastando e cai de cara na cama
  veste(C, false);
  const vem = prog(t, a, PLOFT - 0.35), cai = easeIn(prog(t, PLOFT - 0.35, PLOFT)), q = impulse(t, PLOFT, 1, 0.25);
  base(C, lerp(1050, 760, vem), CHAO, t, 0); C.flip = -1; if (vem < 1) anda(C, t, 4); C.exp = 'fechado'; C.boca = 'triste'; C.headTilt = 0.2; C.bracos(0.1, 0.1, 0.1, 0.1);
  if (cai > 0) { C.lean = -cai * (Math.PI / 2 - 0.02); C.y = lerp(CHAO, DEITA[1] + 40, cai) - q * 30; C.semSombra = true; C.boca = 'o'; }
  cam(st, 700, 1320, lerp(1.2, 1.35, u), 0, shake(t, 0.6 * q));
  quarto(st, t, cai > 0.3 ? c => C.draw(c, t) : null, { cobre: 'sentado', luzK: 0.3, frente: cai > 0.3 ? null : c => C.draw(c, t) });
  if (t > PLOFT) st.mundo(c => { for (let i = 0; i < 8; i++) { const ph = prog(t, PLOFT, PLOFT + 0.7); circle(c, 500 + i * 70, 1440 - ph * 120 * Math.abs(Math.sin(i * 3)), 14 * (1 - ph), '#e8e4f6', { stroke: null, alpha: 1 - ph }); } });
  vinheta(st, 0.45);
}, 'noite');

// ================= CENA 2 — o ritual =================
shot(I('n3') - 0.1, (st, t, u, a) => {   // o dia de sofrimento: chuva particular em cima dele
  veste(C, false); base(C, lerp(300, 780, u), CHAO, t, 0); anda(C, t, 4); C.exp = 'preocupado'; C.boca = 'triste'; C.headTilt = 0.15; C.lean = 0.12; C.olhar = [0.4, 0.6];
  cam(st, C.x + 40, 1330, 1.5);
  st.camada(0.3, c => { vgrad(c, -1000, -400, 3200, 2600, [[0, '#6a6e7a'], [1, '#9a9ea8']]); for (let i = 0; i < 9; i++) rrect(c, -400 + i * 260, 900 - (i % 3) * 140, 220, 1200, 4, '#7a7e88', { stroke: null }); });
  st.mundo(c => { rrect(c, -800, CHAO, 3000, 600, 0, '#5a5e66', { stroke: null }); C.draw(c, t); const [hx, hy] = cabecaReal(C); for (const [dx, dy, r] of [[-60, 0, 60], [0, -30, 76], [60, 0, 60]]) circle(c, hx + dx, hy - 260 + dy, r, '#5a5e6a', { stroke: null }); for (let i = 0; i < 12; i++) { const ph = (t * 2.5 + i / 12) % 1; line(c, [[hx - 90 + (i * 17) % 180, hy - 220 + ph * 300], [hx - 94 + (i * 17) % 180, hy - 190 + ph * 300]], '#9ac8ff', 5, 1 - ph * 0.5); } });
  tinge(st, '#9a9aa8', 0.3, 'saturation');
  vinheta(st, 0.4);
}, 'cinza');
shot(pal('n3', 7) - 0.1, (st, t, u, a) => {   // o banho: vapor, olhos fechados de felicidade
  veste(C, false); base(C, 540, 2000, t, 0); C.exp = 'fechado'; C.boca = 'sorriso'; C.blush = 0.8; C.headTilt = Math.sin(t * 2) * 0.08; C.semPernas = true; C.d.roupa = PELE; C.d.manga = PELE; C.d.roupaSombra = '#e8e0d4';
  const [hx, hy] = cabecaReal(C); const es = Math.sin(t * 9) * 14; maoEm(C, -1, hx - 50 + es, hy - 70, true); maoEm(C, 1, hx + 50 - es, hy - 70, true);
  cam(st, 540, hy + 80, lerp(2.0, 2.2, u));
  st.mundo(c => { for (let x = -200; x < 1300; x += 90) for (let y = 600; y < 2400; y += 90) rrect(c, x + 3, y + 3, 84, 84, 6, ((x + y) / 90) % 2 ? '#bfe0e8' : '#cfeaf0', { stroke: '#a8ccd8', lw: 3 }); line(c, [[740, 900], [740, 1050], [640, 1100]], '#a8a8b8', 14); ellipse(c, 620, 1110, 60, 22, '#c8c8d4', { lw: 5 }); for (let i = 0; i < 14; i++) { const ph = (t * 3 + i / 14) % 1; line(c, [[580 + (i * 9) % 90, 1130 + ph * 600], [576 + (i * 9) % 90, 1170 + ph * 600]], '#8ad0ff', 5, 1 - ph * 0.4); } C.draw(c, t); for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; circle(c, hx - 140 + i * 56, hy + 200 - ph * 400, 14 + (i % 3) * 6, null, { stroke: 'rgba(255,255,255,0.8)', lw: 4, alpha: 1 - ph }); } });
  st.camada(0.8, c => vapor(c, 540, 1500, t, 1, '#ffffff'));
  veste(C, false);
}, 'casa');
shot(pal('n3', 11) - 0.1, (st, t, u, a) => {   // o pijama: espreguiça, brilhinhos de conforto
  veste(C, true); base(C, 560, CHAO, t, 0); const esp = Math.sin((t - a) * 3); C.exp = 'fechado'; C.boca = 'aberta'; C.bracos(2.8 + esp * 0.1, 0.2, 2.8 - esp * 0.1, 0.2); C.jump = Math.abs(esp) * 10; C.blush = 0.7;
  cam(st, 600, 1380, lerp(1.6, 1.75, u));
  quarto(st, t, c => { C.draw(c, t); for (let i = 0; i < 8; i++) sparkle(c, 560 + Math.cos(t * 2 + i) * 220, 1300 + Math.sin(t * 2.4 + i * 1.3) * 260, 14, '#fff2c0', 1); }, { cobre: 'sentado', luzK: 0.6 });
  vinheta(st, 0.35);
}, 'casa');
shot(pal('n3', 15) - 0.1, (st, t, u, a) => {   // a mão pega o celular no criado-mudo
  const k = easeInOut(prog(t, a, a + 0.6));
  cam(st, 540, 960, lerp(1, 1.08, u));
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#2a2a48'], [1, '#3a2e40']]); rrect(c, -100, 1200, 1300, 900, 20, '#8a5a3a', { lw: 8 }); const px = lerp(620, 540, k), py = lerp(1200, 900, k); c.save(); c.translate(px, py); c.rotate(lerp(0, -0.2, k)); rrect(c, -110, -200, 220, 400, 30, '#1a1a22', { lw: 7 }); rrect(c, -94, -180, 188, 360, 18, '#9ad0ff', { stroke: null }); glow(c, 0, 0, 400, '#9ad0ff', 0.5); c.restore(); c.save(); c.translate(lerp(900, px + 130, k), lerp(1500, py + 140, k)); c.rotate(-0.6); rrect(c, -90, 120, 180, 900, 40, '#8a9ae0', { lw: 7 }); c.restore(); maoClose(c, lerp(900, px + 130, k), lerp(1500, py + 140, k), 1.2, -0.6, PELE); });
  vinheta(st, 0.4);
}, 'noite');
const PERFEITA = pal('n3', 22);
shot(pal('n3', 18) - 0.05, (st, t, u, a) => {   // procura a posição... e encontra a PERFEITA
  veste(C, true); const pose = t < PERFEITA ? Math.floor((t - a) * 4) % 3 : 3, ok = sstep(PERFEITA, PERFEITA + 0.2, t);
  deitado(C, t); C.exp = ok ? 'fechado' : 'preocupado'; C.boca = ok ? 'sorriso' : 'reta'; C.blush = 0.4 + 0.5 * ok; C.maoD = ok ? null : null;
  if (pose === 0) { C.bracos(2.8, 0.2, 2.8, 0.2); } else if (pose === 1) { C.bracos(1.4, 0.3, 0.2, 0.2); C.headTilt = 0.3; } else if (pose === 2) { C.bracos(0.6, 2.4, 0.6, 2.4); C.headTilt = -0.3; } else { C.bracos(2.6, 2.2, 0.5, 1.2); C.headTilt = 0.1; }
  cam(st, 640, 1380, lerp(1.45, 1.6, u), 0, shake(t, 0.2 * (1 - ok)));
  quarto(st, t, c => { C.draw(c, t); }, { cobre: 'deitado', luzK: 0.5 });
  if (ok > 0) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(560, 300); cc.lineTo(740, 300); cc.lineTo(1040, 1500); cc.lineTo(300, 1500); cc.closePath(); }, `rgba(255,240,180,${0.35 * ok})`, { stroke: null }); glow(c, 640, 1420, 500, '#fff0b0', 0.5 * ok); c.restore(); for (let i = 0; i < 10; i++) sparkle(c, 640 + Math.cos(t * 1.5 + i * 0.63) * 380, 1380 + Math.sin(t * 1.8 + i) * 160, 16, '#ffffff', ok); star5(c, 640, 1150 - 20 * easeBack(ok), 40 * ok, '#f4c430', { lw: 5 }); });
  flash(st, t, PERFEITA, 0.2, '#fff6d0', 0.7);
  vinheta(st, 0.4);
}, 'noite');

// ================= CENA 3 — modo avião =================
// close de cima: a câmera gira e deixa o rosto deitado de pé
function closeDeitado(st, t, z, ajuste = () => {}, { extra = null, frente = null, x0 = 520 } = {}) {
  veste(C, true); deitado(C, t); ajuste(C); const [hx, hy] = cabecaReal(C);
  cam(st, hx + 10, hy, z, Math.PI / 2, st._shk || [0, 0]);
  quarto(st, t, c => { C.draw(c, t); extra?.(c, hx, hy); }, { cobre: 'deitado', x0, luzK: 0.35 });
  if (frente) st.camada(0, frente);
  return [hx, hy];
}
shot(I('n4') - 0.1, (st, t, u, a) => {   // corpo desligando: a bateria esvaziando
  closeDeitado(st, t, lerp(2.6, 2.9, u), Q => { Q.exp = 'normal'; Q.boca = 'sorriso'; Q.olhoTam = 0.8; Q.piscar = 0; Q.blush = 0.5; }, { frente: c => bateria(c, 540, 560, 1.6, lerp(0.9, 0.12, prog(t, a + 0.3, pal('n4', 5))), t) });
  vinheta(st, 0.45);
}, 'noite');
shot(pal('n4', 5) - 0.1, (st, t, u, a) => {   // os olhos fechando, pesados
  const fecha = prog(t, a + 0.2, pal('n4', 8) + 0.3);
  closeDeitado(st, t, lerp(3.6, 4.2, u), Q => { Q.exp = fecha > 0.7 ? 'fechado' : 'normal'; Q.olhoTam = lerp(0.85, 0.45, fecha); Q.piscar = (t * 3) % 1 < 0.2 * fecha ? 1 : 0; Q.boca = 'meia'; });
  vinheta(st, 0.5 + 0.2 * prog(t, a, pal('n4', 8)));
}, 'noite');
const ALMA = pal('n4', 10);
shot(pal('n4', 9) - 0.1, (st, t, u, a) => {   // a alma sai do corpo com asinhas de avião
  veste(C, true); deitado(C, t); C.exp = 'fechado'; C.boca = 'meia'; const [hx, hy] = cabecaReal(C), k = easeOut(prog(t, ALMA, ALMA + 1.4)), asa = sstep(pal('n4', 14), pal('n4', 15), t);
  cam(st, 640, lerp(1380, 1280, u), lerp(1.5, 1.4, u));
  quarto(st, t, c => { C.draw(c, t); alma(c, hx + 60 + k * 120, hy - 40 - k * 320, t, prog(t, ALMA, ALMA + 0.4), { asas: asa, s: 0.9 }); if (asa > 0) aviao(c, hx + 300 + k * 160, hy - 520 - k * 100, 0.9 * asa, 0.8); zzz(c, hx + 40, hy - 100, t, 1, 0.9); }, { cobre: 'deitado', luzK: 0.3 });
  vinheta(st, 0.5);
}, 'noite');
shot(I('n5') - 0.1, (st, t, u, a) => {   // "Até que...": silêncio total, a câmera vai até a porta
  veste(C, true); deitado(C, t); C.exp = 'fechado'; C.boca = 'meia'; const [hx, hy] = cabecaReal(C);
  cam(st, lerp(700, 980, easeInOut(u)), 1300, lerp(1.2, 1.5, u));
  quarto(st, t, c => { C.draw(c, t); alma(c, hx + 180, hy - 360, t, 1, { asas: 1, s: 0.9 }); zzz(c, hx + 40, hy - 100, t, 1, 0.9); }, { cobre: 'deitado', luzK: 0.3 });
  vinheta(st, 0.6);
}, 'noite');

// ================= CENA 4 — "ÔÔÔ, VEM AQUI!" =================
shot(I('n6') - 0.1, (st, t, u, a) => {   // o irmão gritando do sofá
  const [hx, hy] = [XB, SL.assento - 260];
  cam(st, XB - 80, hy + 60, lerp(2.1, 2.4, u), 0, shake(t, 0.25));
  sala(st, t, c => irmaoGrita(c, t, 1), { desf: 2 });
  vinheta(st, 0.35);
}, 'sala');
const ACORDA = F('n6') - 0.4;
shot(ACORDA, (st, t, u, a) => {   // a onda bate no quarto: a alma volta pro corpo, olhos arregalados
  const k = easeIn(prog(t, a, a + 0.35)), abre = sstep(a + 0.3, a + 0.4, t);
  st._shk = shake(t, 0.7 * (1 - prog(t, a + 0.3, a + 1)));
  closeDeitado(st, t, 2.6, Q => { Q.exp = abre ? 'choque' : 'fechado'; Q.olhoTam = abre ? 1.6 : 0.8; Q.boca = abre ? 'o' : 'meia'; Q.piscar = 0; }, { extra: (c, hx, hy) => { alma(c, lerp(hx + 260, hx, k), lerp(hy - 340, hy, k), t, 1 - sstep(a + 0.3, a + 0.4, t), { asas: 1 - k, olhos: 'aberto', s: 0.8 }); ondas(c, hx - 900, hy, t, 1, '#ffffff', 4, 200, 900); if (abre) exclama(c, hx - 200, hy - 160, prog(t, a + 0.35, a + 0.6)); } });
  st._shk = null;
  flash(st, t, a + 0.3, 0.2, '#ffffff', 0.6);
  vinheta(st, 0.4);
}, 'noite');
shot(I('n7') - 0.1, (st, t, u, a) => {   // ele ignora: travesseiro em cima da cabeça, apertando
  veste(C, true); deitado(C, t); C.exp = 'raiva'; C.boca = 'dentes'; const [hx, hy] = cabecaReal(C), k = easeOut(prog(t, a, a + 0.4));
  maoEm(C, 1, hx + 20, hy - 120 * k + 40, true); maoEm(C, -1, hx + 20, hy + 120 * k - 40, true);
  cam(st, hx + 120, hy, 2.4, Math.PI / 2);
  quarto(st, t, c => { C.draw(c, t); QT.travesseiro(c, lerp(430, hx + 10, k), lerp(1452, hy, k), lerp(0, Math.PI / 2, k), lerp(1.05, 1.25, k)); }, { cobre: 'deitado', luzK: 0.35, travesseiro: false });
  vinheta(st, 0.45);
}, 'noite');
shot(I('n8') - 0.1, (st, t, u, a) => {   // o irmão em pé, mais alto, vermelho
  cam(st, XB - 60, SL.assento - 360, lerp(1.9, 2.3, u), -0.06, shake(t, 0.5));
  sala(st, t, c => irmaoGrita(c, t, 1.6, { pe: true }), { desf: 2 });
  vinheta(st, 0.35);
}, 'sala');
shot(pal('n8', 3) - 0.05, (st, t, u, a) => {   // o grito explode no quarto: travesseiro voa, quadros tortos
  veste(C, true); deitado(C, t); C.exp = 'choque'; C.olhoTam = 1.7; C.boca = 'grito'; C.vento = 1; C.tremor = 0.8; const [hx, hy] = cabecaReal(C), k = easeOut(prog(t, a, a + 0.5));
  cam(st, 700, 1300, lerp(1.35, 1.25, u), Math.sin(t * 20) * 0.03, shake(t, 0.9));
  quarto(st, t, c => { C.draw(c, t); QT.travesseiro(c, lerp(hx + 10, -200, k), lerp(hy, hy - 700, k), k * 6, 1.25); ondas(c, 1400, 1200, t, 1, '#ffffff', 5, 200, 1400); for (let i = 0; i < 8; i++) { const ph = (t * 3 + i / 8) % 1; line(c, [[1100 - ph * 1200, 900 + i * 90], [1250 - ph * 1200, 900 + i * 90]], 'rgba(255,255,255,0.6)', 6); } }, { cobre: 'deitado', luzK: 0.35, travesseiro: false, porta: 0.15 + 0.1 * Math.sin(t * 30) });
  vinheta(st, 0.4);
}, 'noite');

// ================= CENA 5 — o zumbi =================
shot(I('n9') - 0.1, (st, t, u, a) => {   // levanta devagar, duro como um zumbi
  veste(C, true); const k = easeInOut(prog(t, a + 0.3, a + 1.6));
  deitado(C, t); C.lean = lerp(-Math.PI / 2, 0, k); C.x = lerp(DEITA[0], 900, k); C.y = lerp(DEITA[1], CHAO, k); C.exp = 'fechado'; C.boca = 'meia'; C.bracos(1.5, 0, 1.5, 0); C.headTilt = 0.15;
  cam(st, 760, lerp(1360, 1300, k), 1.35, 0);
  quarto(st, t, c => { C.draw(c, t); olheiras(c, C, 1); baba(c, C, t, k); }, { cobre: 'sentado', luzK: 0.35 });
  tinge(st, '#8ab08a', 0.25);
  vinheta(st, 0.5);
}, 'noite');
const ZUMBI = pal('n9', 5) - 0.1;
function zumbi(Q, t, x) { veste(Q, true); base(Q, x, CHAO, t, 0); Q.walk = t * 3; const bal = Math.sin(t * 3); Q.bracos(0.12 + bal * 0.12, 0.05, 0.12 - bal * 0.12, 0.05); Q.exp = 'fechado'; Q.boca = 'meia'; Q.headTilt = 0.45 + Math.sin(t * 1.5) * 0.1; Q.lean = 0.14 + bal * 0.05; Q.headY = 18; return Q; }
shot(ZUMBI, (st, t, u, a) => {   // pela sala, braços pra frente, arrastando os pés
  const x = lerp(260, 820, prog(t, a, I('n10') + 0.4));
  zumbi(C, t, x);
  cam(st, x + 120, 1380, 1.45);
  sala(st, t, c => { C.draw(c, t); olheiras(c, C, 1); baba(c, C, t, 1); B.reset(); }, { tv: 0.6 });
  tinge(st, '#8ab08a', 0.3);
  vinheta(st, 0.45);
}, 'sala');
shot(pal('n9', 7) - 0.1, (st, t, u, a) => {   // close nos pés arrastando o chinelo
  const x = lerp(260, 820, prog(t, ZUMBI, I('n10') + 0.4));
  zumbi(C, t, x);
  cam(st, x + 30, CHAO - 90, 4.4);
  sala(st, t, c => { C.draw(c, t); for (let i = 0; i < 6; i++) { const ph = (t * 1.5 + i / 6) % 1; circle(c, x - 80 - ph * 120, CHAO + 6 - ph * 30, 10 * (1 - ph), '#c8a888', { stroke: null, alpha: 1 - ph }); } }, { tv: 0.6, desf: 2 });
  tinge(st, '#8ab08a', 0.3);
  vinheta(st, 0.4);
}, 'sala');
shot(pal('n9', 9) - 0.1, (st, t, u, a) => {   // zumbi de frente, babando
  const x = lerp(260, 820, prog(t, ZUMBI, I('n10') + 0.4));
  zumbi(C, t, x); const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy + 120, lerp(2.4, 2.7, u));
  sala(st, t, c => { C.draw(c, t); olheiras(c, C, 1.2); baba(c, C, t, 1); }, { tv: 0.6, desf: 2 });
  tinge(st, '#8ab08a', 0.32);
  vinheta(st, 0.45);
}, 'sala');

// ================= CENA 6 — "onde está o controle?" =================
shot(I('n10') - 0.1, (st, t, u, a) => {   // chega na sala: o irmão, todo tranquilo no sofá
  const x = lerp(820, 940, easeOut(prog(t, a, a + 1)));
  zumbi(C, t, x); C.bracos(0.2, 0.1, 0.2, 0.1); C.lean = 0.05;
  noSofa(B, XB, t, 1); B.exp = 'feliz'; B.boca = t > pal('n10', 5) ? fala(t, 8) : 'sorriso'; B.olhar = [-1, -0.3]; B.rostoX = -10; B.ik(-1, -80, -150); B.ik(1, 90, -150);
  cam(st, 1150, 1380, lerp(1.4, 1.55, u));
  sala(st, t, c => { B.draw(c, t); C.draw(c, t); olheiras(c, C, 1); });
  vinheta(st, 0.35);
}, 'sala');
shot(I('n11') - 0.1, (st, t, u, a) => {   // close no irmão: a pergunta, com a maior inocência
  noSofa(B, XB, t, 1); B.exp = 'normal'; B.boca = t < F('n11') ? fala(t, 9) : 'sorriso'; B.olhar = [-1, -0.4]; B.rostoX = -10; B.headTilt = -0.1; B.bracos(1.2, 1.8, 1.2, 1.8);
  const [hx, hy] = cabecaReal(B);
  cam(st, hx + 80, hy + 140, lerp(2.3, 2.5, u));
  sala(st, t, c => { B.draw(c, t); interroga(c, hx + 160, hy - 110, prog(t, pal('n11', 5), pal('n11', 5) + 0.3)); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'sala');
const SILENCIO = F('n11') + 0.1;
shot(SILENCIO, (st, t, u, a) => {   // "...": olhar vazio, olho tremendo, ficando vermelho
  zumbi(C, t, 940); C.bracos(0.2, 0.1, 0.2, 0.1); C.lean = 0; C.headTilt = 0; C.exp = 'normal'; C.olhoTam = 0.75; C.boca = 'reta'; C.piscar = 0; C.olhar = [0.3, 0];
  const [hx, hy] = cabecaReal(C), tic = Math.sin(t * 40) > 0.6 && (t * 2) % 1 < 0.4;
  cam(st, hx, hy + 30, lerp(2.6, 3.6, easeIn(u)));
  sala(st, t, c => { C.draw(c, t); vermelho(c, C, prog(t, a + 0.6, I('n12'))); olheiras(c, C, 1); if (tic) { const r = raio(C); line(c, [[hx + r * 0.2, hy - r * 0.5], [hx + r * 0.6, hy - r * 0.55]], '#1e1414', 6); } }, { desf: 3 });
  vinheta(st, 0.5);
}, 'sala');
const EXPLODE = I('n12') - 0.05;
shot(EXPLODE, (st, t, u, a) => {   // "IRMÃO?!": explosão, fumaça saindo das orelhas
  zumbi(C, t, 940); C.bracos(1.4, 2.4, 1.4, 2.4); C.lean = 0; C.headTilt = 0; C.exp = 'raiva'; C.olhoTam = 1.2; C.boca = 'grito'; C.headY = Math.sin(t * 40) * 4; C.tremor = 1;
  const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy + 80, lerp(2.0, 2.3, punch(t, a, 0.15)), 0, shake(t, 1.2));
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#ff5a2a'], [1, '#c81a1a']]); rays(c, 540, 900, t * 1.4, 18, 1500, 0.09, '#ffd04a', 0.5, t); for (let i = 0; i < 12; i++) { const ph = (t * 2 + i / 12) % 1; shape(c, cc => { const x = (i * 97) % 1080, y = 1920 - ph * 900; cc.moveTo(x - 50, y); cc.quadraticCurveTo(x, y - 160, x + 50, y); cc.closePath(); }, '#ffb030', { stroke: null, alpha: 0.7 * (1 - ph) }); } });
  st.mundo(c => { C.draw(c, t); vermelho(c, C, 1); const r = raio(C); vapor(c, hx - r * 1.05, hy - r * 0.1, t * 2, 1); vapor(c, hx + r * 1.05, hy - r * 0.1, t * 2 + 0.5, 1); });
  flash(st, t, a, 0.15, '#ffffff', 0.7);
}, 'raiva');
shot(I('n13') - 0.05, (st, t, u, a) => {   // a bronca: ele gigante, o irmão encolhendo no sofá
  zumbi(C, t, 980); C.lean = -0.05; C.headTilt = 0; C.exp = 'raiva'; C.boca = grita(t, 10); C.olhoTam = 1.1; const g = Math.sin(t * 7); C.bracos(1.6 + g * 0.8, 0.6, 1.6 - g * 0.8, 0.6); C.s = 1.25; C.tremor = 0.4;
  noSofa(B, XB + 40, t, 1); B.exp = 'medo'; B.boca = 'tremendo'; B.olhar = [-1, -0.6]; B.rostoX = -10; B.s = 0.85; B.lean = 0.2; B.suor = 1;
  cam(st, 1170, 1300, lerp(1.2, 1.3, u), -0.06, shake(t, 0.4));
  sala(st, t, c => { B.draw(c, t); C.draw(c, t); vermelho(c, C, 0.8); ondas(c, cabecaReal(C)[0] + 90, cabecaReal(C)[1] + 40, t, 0.8, '#ffffff', 3, 60, 500); });
  vinheta(st, 0.35);
}, 'sala');
const SAGRADO = pal('n13', 5) - 0.1;
shot(SAGRADO, (st, t, u, a) => {   // "DESCANSO SAGRADO": a cama no céu, com luz divina
  cam(st, 640, 1380, lerp(1.35, 1.5, u));
  quarto(st, t, c => { glow(c, 640, 1400, 700, '#fff6c0', 0.8); for (let i = 0; i < 12; i++) sparkle(c, 640 + Math.cos(t + i * 0.52) * 420, 1300 + Math.sin(t * 1.3 + i) * 220, 16, '#ffffff', 1); }, { cobre: 'sentado', luzK: 1 });
  st.camada(0, c => { c.save(); c.globalCompositeOperation = 'screen'; rays(c, 540, 300, t * 0.3, 14, 1700, 0.08, '#fff2c0', 0.6, t); shape(c, cc => { cc.moveTo(380, 0); cc.lineTo(700, 0); cc.lineTo(1000, 1920); cc.lineTo(80, 1920); cc.closePath(); }, 'rgba(255,245,200,0.35)', { stroke: null }); c.restore(); for (const sx of [-1, 1]) { c.save(); c.translate(540 + sx * 420, 700 + Math.sin(t * 3 + sx) * 20); c.scale(sx, 1); shape(c, cc => { cc.moveTo(0, 0); cc.quadraticCurveTo(-120, -80, -200, 10); cc.quadraticCurveTo(-130, 0, -150, 60); cc.quadraticCurveTo(-80, 30, -90, 100); cc.quadraticCurveTo(-20, 50, 0, 0); cc.closePath(); }, '#ffffff', { lw: 5 }); c.restore(); } });
  flash(st, t, a, 0.2, '#fff6d0', 0.6);
}, 'divino');
const CONT = pal('n13', 8) - 0.1;
shot(CONT, (st, t, u, a) => {   // ...e o controle estava do lado dele o tempo todo
  zumbi(C, t, 980); C.lean = 0; C.headTilt = 0; C.exp = 'raiva'; C.boca = grita(t, 10); C.bracos(0.2, 0.1, 1.5, 0.05); maoEm(C, 1, CONTROLE[0] - 160, CONTROLE[1] - 260);
  noSofa(B, XB, t, 1); const viu = sstep(F('n13') - 0.3, F('n13'), t); B.exp = viu ? 'normal' : 'medo'; B.boca = viu ? 'sorrisoMal' : 'tremendo'; B.olhar = viu ? [1, 0.7] : [-1, -0.6]; B.rostoX = viu ? 10 : -10; B.blush = viu; B.suor = 1;
  const z = lerp(1.5, 2.3, easeOut(prog(t, a, a + 0.3)));
  cam(st, lerp(1200, 1420, easeOut(prog(t, a, a + 0.3))), lerp(1300, CONTROLE[1] - 180, easeOut(prog(t, a, a + 0.3))), z, 0, shake(t, 0.3 * impulse(t, a + 0.3, 1, 0.2)));
  sala(st, t, c => { B.draw(c, t); C.draw(c, t); c.save(); c.globalCompositeOperation = 'screen'; glow(c, CONTROLE[0], CONTROLE[1], 160, '#fff0a0', 0.6 + 0.3 * Math.sin(t * 10)); c.restore(); exclama(c, CONTROLE[0] + 90, CONTROLE[1] - 90, prog(t, a + 0.3, a + 0.5)); });
  vinheta(st, 0.4);
}, 'sala');

// ================= CENA 7 — de volta pra cama =================
shot(I('n14') - 0.15, (st, t, u, a) => {   // volta arrastado, derrotado, com a nuvem de chuva
  veste(C, true); base(C, lerp(1050, 820, u), CHAO, t, 0); C.flip = -1; anda(C, t, 3); C.exp = 'preocupado'; C.boca = 'triste'; C.headTilt = 0.25; C.lean = -0.08; C.bracos(0.05, 0, 0.05, 0);
  cam(st, 780, 1330, lerp(1.35, 1.45, u));
  quarto(st, t, null, { cobre: 'sentado', luzK: 0.3, frente: c => { C.draw(c, t); olheiras(c, C, 1); const [hx, hy] = cabecaReal(C); for (const [dx, dy, r] of [[-50, 0, 50], [0, -26, 62], [50, 0, 50]]) circle(c, hx + dx, hy - 220 + dy, r, '#5a5e6a', { stroke: null }); for (let i = 0; i < 10; i++) { const ph = (t * 2.5 + i / 10) % 1; line(c, [[hx - 70 + (i * 15) % 140, hy - 190 + ph * 260], [hx - 72 + (i * 15) % 140, hy - 164 + ph * 260]], '#9ac8ff', 5, 1 - ph * 0.5); } } });
  vinheta(st, 0.5);
}, 'noite');
shot(I('n15') - 0.1, (st, t, u, a) => {   // a posição não é mais a mesma: vira, desvira, nada dá certo
  veste(C, true); const pose = Math.floor((t - a) * 3.5) % 4;
  deitado(C, t); C.exp = 'raiva'; C.boca = pose % 2 ? 'dentes' : 'tremendo'; C.olhoTam = 1.2;
  if (pose === 0) C.bracos(2.8, 0.2, 2.8, 0.2); else if (pose === 1) { C.bracos(1.4, 0.3, 0.2, 0.2); C.headTilt = 0.4; } else if (pose === 2) { C.bracos(0.6, 2.4, 0.6, 2.4); C.headTilt = -0.4; } else { C.lean = -Math.PI / 2 + 0.25; C.bracos(2, 1, 0.3, 0.2); }
  cam(st, 640, 1380, 1.5 + 0.12 * pose, (pose - 1.5) * 0.04, shake(t, 0.25));
  quarto(st, t, c => { C.draw(c, t); }, { cobre: 'deitado', luzK: 0.35, torta: 0.5 });
  vinheta(st, 0.45);
}, 'noite');
shot(I('n16') - 0.1, (st, t, u, a) => {   // o travesseiro gelado
  veste(C, true); deitado(C, t); C.exp = 'medo'; C.boca = 'tremendo'; C.tremor = 1; C.olhoTam = 1.2; const [hx, hy] = cabecaReal(C);
  cam(st, hx + 10, hy, lerp(2.7, 3.0, u), Math.PI / 2);
  quarto(st, t, c => { C.draw(c, t); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 430, 1452, 220, '#8ad8ff', 0.6); c.restore(); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 0.3; c.save(); c.translate(430 + Math.cos(an) * 150, 1452 + Math.sin(an) * 70); c.rotate(an); for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); line(c, [[-16, 0], [16, 0]], '#dff4ff', 4); } c.restore(); } }, { cobre: 'deitado', luzK: 0.2 });
  tinge(st, '#9ac8ff', 0.35);
  vinheta(st, 0.4, 'rgba(0,20,60,1)');
}, 'frio');
shot(pal('n16', 4) - 0.1, (st, t, u, a) => {   // a coberta torta: o pé de fora, gelado
  veste(C, true); deitado(C, t); C.exp = 'raiva'; C.boca = 'reta';
  cam(st, 760, 1420, lerp(1.6, 1.75, u), -0.06);
  quarto(st, t, c => { C.draw(c, t); }, { cobre: 'deitado', luzK: 0.3, torta: 0.45, frente: c => { const w = Math.sin(t * 30) * 3; for (const dx of [0, 46]) { ellipse(c, 1060 + dx + w, 1478 - dx * 0.3, 34, 22, PELE, { lw: 5 }); for (let k = 0; k < 4; k++) circle(c, 1084 + dx + w, 1462 - dx * 0.3 + k * 10, 6, PELE, { lw: 3 }); } } });
  st.mundo(c => { for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; line(c, [[1000 + i * 20, 1420 - ph * 80], [1010 + i * 20, 1400 - ph * 80]], '#9ad8ff', 5, 1 - ph); } });
  vinheta(st, 0.4);
}, 'noite');
const PUF = pal('n16', 12);
shot(pal('n16', 9) - 0.1, (st, t, u, a) => {   // o sono pega a malinha e pula pela janela — PUF
  veste(C, true); deitado(C, t); C.exp = 'choque'; C.boca = 'o'; C.olhoTam = 1.3; C.olhar = [0.6, -0.8]; const [hx, hy] = cabecaReal(C);
  const k = prog(t, a, PUF), sx = lerp(hx + 80, 620, k), sy = lerp(hy - 220, 820, k) - Math.sin(k * Math.PI) * 120;
  cam(st, 640, 1200, lerp(1.3, 1.4, u));
  quarto(st, t, c => { C.draw(c, t); sono(c, sx, sy, t, 0.9, { puf: prog(t, PUF, PUF + 0.35) }); }, { cobre: 'deitado', luzK: 0.3 });
  vinheta(st, 0.45);
}, 'noite');
shot(PUF + 0.4, (st, t, u, a) => {   // acordado, olhos vermelhos arregalados pro teto
  closeDeitado(st, t, lerp(3.0, 3.4, u), Q => { Q.exp = 'normal'; Q.olhoTam = 1.75; Q.boca = 'reta'; Q.piscar = 0; Q.olhar = [0, 0]; }, { extra: (c, hx, hy) => { const r = raio(C); for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) line(c, [[hx + r * 0.2, hy + sx * r * 0.38 + (k - 1) * 10], [hx + r * 0.05, hy + sx * r * 0.32 + (k - 1) * 6]], 'rgba(220,40,40,0.6)', 3); } });
  vinheta(st, 0.5);
}, 'noite');

// ================= CENA 8 — "só mais uma coisinha" =================
shot(I('n17') - 0.1, (st, t, u, a) => {   // finalmente deita de novo: paz, a alma já saindo
  const k = prog(t, a + 0.6, F('n17') + 0.4);
  closeDeitado(st, t, lerp(2.3, 2.7, u), Q => { Q.exp = 'fechado'; Q.boca = 'sorriso'; Q.blush = 0.6; }, { extra: (c, hx, hy) => { alma(c, hx - 60 * k, hy - 30 - 40 * k, t, k * 0.9, { asas: k, s: 0.7 }); } });
  vinheta(st, 0.5);
}, 'noite');
const PORTA = I('n18') - 0.15;
shot(PORTA, (st, t, u, a) => {   // a porta abre: o irmão espia, sorridente, dedinho pra cima
  const ab = easeOut(prog(t, a, a + 0.3));
  veste(C, true); deitado(C, t); C.exp = t > a + 0.6 ? 'choque' : 'fechado'; C.boca = t > a + 0.6 ? 'o' : 'sorriso'; C.olhoTam = t > a + 0.6 ? 1.6 : 1;
  cam(st, 1150, 1260, lerp(1.4, 1.5, u), 0, shake(t, 0.3));
  quarto(st, t, c => { C.draw(c, t); }, { cobre: 'deitado', luzK: 0.3, porta: ab, naPorta: c => { base(B, 1330, CHAO, t, 1); B.flip = -1; B.lean = -0.2; B.exp = 'feliz'; B.boca = grita(t, 10); B.olhar = [-1, 0]; B.rostoX = -10; B.ik(-1, -60, -150); maoEm(B, 1, 1260, 1000 + Math.sin(t * 8) * 10, true); B.draw(c, t); const [hx, hy] = cabecaReal(B); ondas(c, hx - 100, hy + 40, t, 1, '#ffffff', 3, 40, 600); } });
  vinheta(st, 0.4);
}, 'noite');
const NAO = I('n19') - 0.1;
shot(NAO, (st, t, u, a) => {   // "NÃO!": o grito pro teto
  st._shk = shake(t, 1.1);
  closeDeitado(st, t, lerp(2.6, 3.4, punch(t, a, 0.2)), Q => { Q.exp = 'raiva'; Q.olhoTam = 1.3; Q.boca = 'grito'; Q.tremor = 1; Q.piscar = 0; }, { extra: (c, hx, hy) => { ondas(c, hx - 100, hy, t * 1.5, 1, '#ffffff', 4, 140, 800); vermelho(c, C, 0.8); } });
  st._shk = null;
  flash(st, t, a, 0.15, '#ffffff', 0.6);
  vinheta(st, 0.4, 'rgba(60,0,0,1)');
}, 'noite');
const MORRE = I('n20') - 0.1;
shot(MORRE, (st, t, u, a) => {   // "AGORA EU MORRI!": olhos de X, a alma sobe com auréola e dá tchau
  veste(C, true); deitado(C, t); C.exp = 'normal'; C.boca = t < F('n20') ? grita(t, 10) : 'o'; C.bracos(1.8, 0.1, 1.8, 0.1); C.headTilt = 0.25; const [hx, hy] = cabecaReal(C), k = easeOut(prog(t, F('n20') - 0.2, DUR - 0.5)), dead = t > F('n20') - 0.2;
  cam(st, lerp(720, 860, k), lerp(1350, 1200, k), lerp(1.45, 0.98, k), 0, shake(t, 0.5 * (1 - prog(t, a, a + 1))));
  quarto(st, t, c => {
    C.draw(c, t); if (dead) olhosX(c, C);
    alma(c, hx + 40, lerp(hy - 60, hy - 700, k), t, prog(t, F('n20') - 0.2, F('n20') + 0.2), { olhos: 'x', aureola: sstep(F('n20') + 0.3, F('n20') + 0.7, t), tchau: sstep(F('n20') + 0.8, F('n20') + 1.0, t), s: 1 });
    if (dead) { c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(hx - 40, 200); cc.lineTo(hx + 160, 200); cc.lineTo(hx + 320, 1500); cc.lineTo(hx - 200, 1500); cc.closePath(); }, `rgba(255,245,200,${0.3 * k})`, { stroke: null }); c.restore(); }
  }, { cobre: 'deitado', luzK: 0.3, porta: 1, naPorta: c => { base(B, 1330, CHAO, t, 1); B.flip = -1; B.lean = -0.1; B.exp = 'choque'; B.boca = 'o'; B.olhar = [-1, 0.3]; B.rostoX = -10; B.ik(-1, -60, -150); B.ik(1, -60, -150); B.draw(c, t); const [bx, by] = cabecaReal(B); interroga(c, bx + 10, by - 150, prog(t, F('n20') + 0.6, F('n20') + 0.9)); } });
  flash(st, t, F('n20') - 0.2, 0.2, '#ffffff', 0.5);
  vinheta(st, 0.45);
  chapa(st, '#000000', sstep(DUR - 0.5, DUR - 0.05, t));
}, 'noite');

// ---------- luz e grade ----------
const LUZES = {
  noite: { dir: -1, sombra: 0.36, tinta: '#8a90d8', tintaA: 0.22, aro: 'rgba(255,200,140,1)', aroA: 0.8, topo: 0.1, proj: { a: 0.2, dx: 0.4, comp: 0.24, blur: 10 } },
  casa: { dir: -1, sombra: 0.28, tinta: '#ffd8a8', tintaA: 0.16, aro: 'rgba(255,214,160,1)', aroA: 0.85, topo: 0.25, proj: { a: 0.3, dx: 0.4, comp: 0.24, blur: 8 } },
  sala: { dir: 1, sombra: 0.32, tinta: '#a8a0e8', tintaA: 0.2, aro: 'rgba(140,180,255,1)', aroA: 0.95, topo: 0.12, proj: { a: 0.25, dx: -0.4, comp: 0.24, blur: 9 } },
  cinza: { dir: 1, sombra: 0.3, tinta: '#a0a4b0', tintaA: 0.3, aro: 'rgba(200,210,230,1)', aroA: 0.4, topo: 0.15, proj: { a: 0.25, dx: -0.4, comp: 0.26, blur: 9 } },
  raiva: { dir: 1, sombra: 0.3, tinta: '#ff8a5a', tintaA: 0.2, aro: 'rgba(255,220,120,1)', aroA: 1, topo: 0.3, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  divino: { dir: 1, sombra: 0.2, tinta: '#fff0c0', tintaA: 0.14, aro: 'rgba(255,245,200,1)', aroA: 1, topo: 0.4, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  frio: { dir: -1, sombra: 0.34, tinta: '#9ac8ff', tintaA: 0.3, aro: 'rgba(200,235,255,1)', aroA: 0.9, topo: 0.15, proj: { a: 0.2, dx: 0.4, comp: 0.24, blur: 10 } },
};
const GR = {
  noite: { bloom: 0.42, quente: 0, frio: 0.16, contraste: 0.14, poeira: 0.15 },
  casa: { bloom: 0.4, quente: 0.16, frio: 0, contraste: 0.1, poeira: 0.2 },
  sala: { bloom: 0.42, quente: 0.04, frio: 0.1, contraste: 0.12, poeira: 0.15 },
  cinza: { bloom: 0.25, quente: 0, frio: 0.12, contraste: 0.08, poeira: 0.3 },
  raiva: { bloom: 0.5, quente: 0.24, frio: 0, contraste: 0.18, poeira: 0.2 },
  divino: { bloom: 0.6, quente: 0.18, frio: 0, contraste: 0.06, poeira: 0.3 },
  frio: { bloom: 0.4, quente: 0, frio: 0.3, contraste: 0.12, poeira: 0.1 },
};
SH.sort((p, q) => p.a - q.a);
function atual(t) { let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++; return i; }
export function grade(t) { return GR[SH[atual(t)].luzKey]; }
function desenhar(st, t) {
  const i = atual(t), s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
const lim = [0, I('n3') - 0.1, I('n6') - 0.1, I('n9') - 0.1, I('n14') - 0.15, I('n17') - 0.1, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
