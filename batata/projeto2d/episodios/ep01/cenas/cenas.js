// SÓ UM PEDACINHO — comédia: o amigo que "só vai experimentar" uma batatinha e acaba com o prato inteiro
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, star5, rays } from '../../../motor/desenho.js';
import * as E from '../../../cenarios/ela.js';
import { cao, caoRosto } from '../../../cenarios/bichos.js';
import { maoClose } from '../../../cenarios/lugares.js';
import { relogio } from '../../../cenarios/proximo.js';
import { caio, amigaNina } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const SL = E.SL;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, F = n => L[n].fim;
const pal = (n, i) => tempoPalavra(L[n], i);
const W = 1080, H = 1920, DUR = T.duracao, CHAO = 1700;

// ---------- elenco ----------
const PELE = '#fbf7ef';
const C = caio(), N = amigaNina();
for (const P of [C, N]) { P.d.pele = PELE; if (P.d.mangaCurta) P.d.manga = PELE; }
const TODOS = [C, N];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s, o0 = P.olhoTam ?? 1; P.reset = () => { r(); P.s = s0; P.olhoTam = o0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.tremor = 0; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.exp = 'normal'; P.boca = 'sorriso'; P.blush = 0.3; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.14 ? 1 : 0;
const respira = t => Math.sin(t * 1.3) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const fala = (t, v = 10) => ['meia', 'sorriso', 'aberta', 'reta', 'meia', 'aberta'][Math.floor(t * v) % 6];
const mastiga = (t, v = 9) => (Math.floor(t * v) % 2) ? 'reta' : 'meia';
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = respira(t + o); Q.olhar = [0, 0]; return Q; }
function anda(Q, t, vel = 7) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.18, 0.3, 0.15 - sw * 0.18, 0.3); return Q; }
function sentado(Q, x, yA, pes) { Q.x = x; Q.y = yA + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function noSofa(Q, x, t, o) { base(Q, 0, 0, t, o); sentado(Q, x, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); Q.ik(-1, -70, -140); Q.ik(1, 70, -140); return Q; }
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
function cabecaReal(Q) { const kc = Q.d.cab || 1, [px, py] = Q.toWorld(0, -300 + 65 + Q.headY), a = Q.lean + Q.headTilt, d = 65 * kc * Q.s * Q.flip; return [px + Math.sin(a) * d, py - Math.cos(a) * d]; }
const raio = Q => 74 * Q.s * (Q.d.cab || 1);
const boca = Q => { const [hx, hy] = cabecaReal(Q), r = raio(Q); return [hx + (Q.olhar[0] * 8 + Q.rostoX) * Q.s * (Q.d.cab || 1) * 0.7, hy + r * 0.78]; };
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function vinheta(st, a, cor = 'rgba(20,8,0,1)') { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function flash(st, t, a, d = 0.2, cor = '#ffffff', k = 0.8) { if (t < a) return; chapa(st, cor, (1 - prog(t, a, a + d)) * k); }
const punch = (t, a, d = 0.25) => easeOut(prog(t, a, a + d));

// ---------- objetos e efeitos de rosto ----------
const PRATO = [1395, SL.assento - 2];
const prato = (c, k, x = PRATO[0], y = PRATO[1], s = 0.72) => E.batatas(c, x, y, k, s, 7);
const batata = (c, x, y, rot = 0, s = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -7, -30, 14, 60, 3, '#f4c84a', { lw: 3 }); line(c, [[-2, -24], [-2, 20]], 'rgba(255,255,255,0.4)', 3); c.restore(); };
const batataMao = (rot = -0.5) => (c, side) => { c.save(); c.rotate(rot * side); rrect(c, -6, -56, 12, 50, 3, '#f4c84a', { lw: 3 }); c.restore(); };
function bochechas(c, Q, k) { if (k <= 0.02) return; const [hx, hy] = cabecaReal(Q), r = raio(Q), off = (Q.olhar[0] * 8 + Q.rostoX) * Q.s * 0.6; for (const s of [-1, 1]) ellipse(c, hx + off + s * r * 0.48, hy + r * 0.74, r * 0.34 * k, r * 0.28 * k, PELE, { lw: 4 }); for (const s of [-1, 1]) ellipse(c, hx + off + s * r * 0.5, hy + r * 0.68, r * 0.13 * k, r * 0.07 * k, '#ff9aa8', { stroke: null, alpha: 0.7 }); line(c, [[hx + off - r * 0.08, hy + r * 0.8], [hx + off + r * 0.08, hy + r * 0.8]], '#1e1414', 4); }
function migalhas(c, Q, k, seed = 2) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); for (let i = 0; i < Math.round(14 * k); i++) { const a = Math.sin(i * 12.3 + seed) * 0.9, d = 0.45 + 0.4 * Math.abs(Math.sin(i * 7.1)); circle(c, hx + Math.sin(a * 3 + i) * r * 0.7, hy + r * (0.6 + d * 0.5) + (i > 8 ? r * 0.9 : 0), 3 + (i % 3), '#e8b840', { stroke: null }); } }
function voaMigalha(c, x, y, t, k = 1, n = 10) { if (k <= 0) return; for (let i = 0; i < n; i++) { const ph = (t * 3 + i / n) % 1, a = -Math.PI / 2 + Math.sin(i * 5.7) * 1.4; circle(c, x + Math.cos(a) * 160 * ph, y + Math.sin(a) * 120 * ph + 200 * ph * ph, 5 * (1 - ph * 0.5), i % 2 ? '#f4c84a' : '#d89a30', { stroke: null, alpha: k * (1 - ph) }); } }
function batataBoca(c, Q, k = 1, rot = 0.25) { if (k <= 0) return; const [mx, my] = boca(Q); c.save(); c.translate(mx, my); c.rotate(rot); rrect(c, -7, 0, 14, 70 * k, 3, '#f4c84a', { lw: 3 }); c.restore(); }
function aureola(c, Q, t, a = 1) { if (a <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.globalAlpha *= a; glow(c, hx, hy - r * 1.3, r * 1.4, '#fff2a0', 0.7); ellipse(c, hx, hy - r * 1.3 + Math.sin(t * 3) * 4, r * 0.7, r * 0.18, null, { stroke: '#f4d040', lw: 9 }); for (let i = 0; i < 5; i++) sparkle(c, hx + Math.cos(t * 2 + i * 1.3) * r * 1.3, hy + Math.sin(t * 2.3 + i) * r * 0.9, 10, '#fff6c0', a); c.restore(); }
function suor(c, Q, t, k = 1) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); for (let i = 0; i < 2; i++) { const ph = (t * 1.5 + i * 0.5) % 1, x = hx + (i ? -1 : 1) * r * 0.95, y = hy - r * 0.4 + ph * r * 0.8; shape(c, cc => { cc.moveTo(x, y - 18); cc.quadraticCurveTo(x + 12, y + 4, x, y + 8); cc.quadraticCurveTo(x - 12, y + 4, x, y - 18); }, '#9ad8ff', { lw: 3, alpha: k * (1 - ph * 0.6) }); } }
function exclama(c, x, y, k, cor = '#e2473a') { if (k <= 0) return; const s = 0.6 + 0.4 * easeBack(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 2); rrect(c, -14, -110, 28, 76, 12, cor, { lw: 5 }); circle(c, 0, -10, 15, cor, { lw: 5 }); c.restore(); }
function interroga(c, x, y, k, cor = '#e2473a') { if (k <= 0) return; const s = 0.6 + 0.4 * easeBack(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 2); shape(c, cc => { cc.arc(0, -70, 34, Math.PI, Math.PI * 2.25); }, null, { stroke: cor, lw: 22 }); line(c, [[18, -44], [0, -30], [0, -16]], cor, 22); circle(c, 0, 22, 13, cor, { stroke: null }); c.restore(); }
function pensa(c, x, y, k, t) { if (k <= 0) return; c.save(); c.translate(x, y); const s = 0.5 + 0.5 * easeBack(clamp(k)); c.scale(s, s); c.globalAlpha *= clamp(k * 2); circle(c, -120, 130, 16, '#ffffff', { lw: 4 }); circle(c, -80, 80, 26, '#ffffff', { lw: 4 }); for (const [dx, dy, r] of [[0, -40, 90], [-80, -10, 70], [80, -10, 74], [-40, 30, 70], [50, 30, 70]]) circle(c, dx, dy, r, '#ffffff', { stroke: null }); shape(c, cc => { cc.arc(0, -40, 92, Math.PI * 0.95, Math.PI * 2.05); }, null, { lw: 5 }); batata(c, 0, -10, 0.4 + Math.sin(t * 4) * 0.1, 0.55); for (const s2 of [-1, 1]) line(c, [[s2 * 40, -60], [s2 * 22, -60]], '#e2473a', 6); c.restore(); }
// lugar onde ele está sentado e onde ela senta
const XC = 1215, XN = 1590;
// a sala com o cachorro dormindo no tapete
function sala(st, t, extra, { desf = 1, cao2 = {}, frente = null } = {}) {
  E.salaEla(st, t, { sol: 0.85, desf, extra: c => { extra?.(c); }, atras: null, frente });
  st.mundo(c => cao(c, 1420, CHAO + 128, t, { pose: 'deitado', s: 0.85, cor: '#d8964a', piscar: 1, rabo: 0.2, ...cao2 }));
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'casa') => SH.push({ a, fn, luzKey });
// ela comendo (ciclo prato → boca)
function elaCome(t, k = 1, o = {}) {
  noSofa(N, XN, t, 1); N.flip = -1; N.olhar = o.olhar ?? [0.2, 0.1]; N.exp = 'feliz'; N.boca = 'sorriso';
  const ph = (t * 0.75) % 1, sobe = ph < 0.5 ? easeInOut(ph * 2) : 1 - easeInOut((ph - 0.5) * 2);
  const [mx, my] = boca(N); N.maoD = ph > 0.08 && ph < 0.55 ? batataMao(-0.3) : null;
  maoEm(N, 1, lerp(PRATO[0] + 40, mx - 6, sobe), lerp(PRATO[1] - 20, my + 10, sobe), true);
  if (ph > 0.45 && ph < 0.95) N.boca = mastiga(t);
  return lerp(PRATO[0] + 40, mx - 6, sobe);
}
const KP = t => 1 - 0.55 * prog(t, I('n4'), F('n8'));   // quanta batata sobra no prato

// ================= CENA 1 — a mentira =================
shot(0, (st, t, u) => {   // a sala: ela comendo batata frita, ele do lado
  cam(st, 1400, lerp(1420, 1400, u), lerp(1.05, 1.25, easeInOut(u)));
  sala(st, t, c => { elaCome(t); noSofa(C, XC, t, 0); C.olhar = [0.8, 0.3]; C.rostoX = 8; C.boca = 'reta'; C.draw(c, t); N.draw(c, t); prato(c, 1); });
  vinheta(st, 0.25);
}, 'casa');
shot(2.6, (st, t, u) => {   // os olhos dele seguem cada batata
  const hx = elaCome(t); noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.olhar = [clamp((hx - cx) / 220, -1, 1), clamp((N.mao(1)[1] - cy) / 160, -1, 1)]; C.rostoX = C.olhar[0] * 8; C.headTilt = C.olhar[0] * 0.08; C.boca = 'o'; C.olhoTam = 1.15;
  cam(st, cx + 80, cy + 70, lerp(2.3, 2.7, easeInOut(u)));
  sala(st, t, c => { C.draw(c, t); N.draw(c, t); prato(c, 1); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');
shot(I('n2') - 0.1, (st, t, u, a) => {   // close extremo: os olhos indo e voltando
  const hx = elaCome(t); noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.olhar = [clamp((hx - cx) / 200, -1, 1), 0.2]; C.rostoX = C.olhar[0] * 6; C.boca = 'o'; C.olhoTam = 1.35; C.suor = 0.6;
  cam(st, cx, cy - 10, lerp(5.2, 5.8, u));
  sala(st, t, c => { C.draw(c, t); }, { desf: 3 });
  vinheta(st, 0.45);
}, 'casa');
shot(pal('n2', 5) - 0.1, (st, t, u, a) => {   // a comida brilha como um tesouro
  cam(st, PRATO[0], PRATO[1] - 40, lerp(3.4, 4.0, u), Math.sin(t) * 0.02);
  sala(st, t, c => { elaCome(t); N.draw(c, t); glow(c, PRATO[0], PRATO[1] - 30, 260, '#fff0a0', 0.7); rays(c, PRATO[0], PRATO[1] - 30, t * 0.4, 12, 320, 0.12, '#fff2b0', 0.35, t); prato(c, 1); for (let i = 0; i < 6; i++) sparkle(c, PRATO[0] + Math.cos(t * 2 + i) * 110, PRATO[1] - 40 + Math.sin(t * 2.4 + i) * 40, 10, '#ffffff', 1); }, { desf: 2.5 });
  vinheta(st, 0.4);
}, 'extase');
shot(pal('n2', 8) - 0.05, (st, t, u, a) => {   // "só um pedacinho": dedinhos fazendo "pouquinho", cara de anjo
  elaCome(t); noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.olhar = [0.3, -0.5]; C.rostoX = 4; C.boca = t > I('n3') ? fala(t) : 'sorriso'; C.exp = 'normal'; C.blush = 0.7; C.headTilt = 0.12;
  maoEm(C, 1, cx + 150, cy + 60 + Math.sin(t * 6) * 6, true);
  cam(st, cx + 70, cy + 40, lerp(2.4, 2.6, u));
  sala(st, t, c => { C.draw(c, t); N.draw(c, t); prato(c, 1); const [mx, my] = C.mao(1); line(c, [[mx - 18, my - 28], [mx - 6, my - 40]], '#1e1414', 4); line(c, [[mx + 4, my - 40], [mx + 16, my - 28]], '#1e1414', 4); pensa(c, cx + 190, cy - 140, prog(t, a + 0.2, a + 0.5), t); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');

// ================= CENA 2 — o efeito dominó =================
// close da mão: entra devagar e pega UMA batata
function maoPega(st, t, a, { dur = 0.9, k = 1, rapido = 0, cor = '#2c78dc' } = {}) {
  const u = prog(t, a, a + dur), vai = u < 0.6 ? easeInOut(u / 0.6) : 1 - easeIn((u - 0.6) / 0.4);
  st.camada(0, c => {
    vgrad(c, 0, 0, W, H, [[0, '#d88a5e'], [1, '#c06a48']]);
    for (let i = 0; i < 4; i++) rrect(c, -60 + i * 300, 300, 280, 900, 60, '#d47e5a', { lw: 6 });
    c.save(); c.translate(540, 1240); c.scale(4.2, 4.2); E.batatas(c, 0, 0, k, 1, 7); c.restore();
    const hx = lerp(-240, 470, vai), hy = lerp(1500, 1120, vai);
    c.save(); c.translate(hx, hy); c.rotate(0.9); rrect(c, -95, 120, 190, 900, 40, cor, { lw: 7 }); c.restore();
    maoClose(c, hx, hy, 1.15, 0.9, PELE);
    if (u > 0.55) { c.save(); c.translate(hx + 30, hy - 120); c.rotate(-0.3); c.scale(4, 4); rrect(c, -6, -46, 12, 50, 3, '#f4c84a', { lw: 3 }); c.restore(); }
    if (rapido > 0) for (let i = 0; i < 5; i++) line(c, [[hx - 300 - i * 40, hy + 80 + i * 40], [hx - 120 - i * 40, hy + 30 + i * 40]], 'rgba(255,255,255,0.7)', 10, rapido);
  });
}
shot(I('n4') - 0.05, (st, t, u, a) => { cam(st, 540, 960, 1); maoPega(st, t, a + 0.1, { dur: 1.6 }); vinheta(st, 0.35); }, 'casa');
shot(pal('n4', 4) - 0.1, (st, t, u, a) => {   // a batata na mão e a inocência mais falsa do mundo
  elaCome(t, 1, { olhar: [-0.3, 0.2] }); noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.olhar = [0, -0.2]; C.exp = 'normal'; C.boca = 'sorriso'; C.olhoTam = 1.45; C.blush = 0.9; C.headTilt = -0.1; C.maoD = batataMao(-0.2);
  maoEm(C, 1, cx + 70, cy + 120, true);
  cam(st, cx + 30, cy + 40, lerp(2.7, 3.0, u));
  sala(st, t, c => { C.draw(c, t); aureola(c, C, t, prog(t, a + 0.2, a + 0.5)); }, { desf: 3 });
  vinheta(st, 0.3);
}, 'casa');
const NOSSA = pal('n5', 2);
shot(I('n5') - 0.1, (st, t, u, a) => {   // mastiga... e "NOSSA": êxtase absurdo
  const ex = punch(t, NOSSA - 0.1, 0.25); noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.boca = ex > 0.5 ? 'aberta' : mastiga(t); C.olhoTam = lerp(1, 1.8, ex); C.exp = ex > 0.5 ? 'feliz' : 'normal'; C.blush = 0.4 + 0.6 * ex; C.headY = ex * Math.sin(t * 20) * 4;
  C.ik(-1, -70, -140); if (ex > 0.5) { C.bracos(0.4, 0.2, 2.7 + Math.sin(t * 12) * 0.2, 0.3); } else maoEm(C, 1, cx + 60, cy + 120, true);
  cam(st, cx, cy + 30 - ex * 20, lerp(2.8, 3.3, ex), Math.sin(t * 7) * 0.04 * ex, shake(t, 0.6 * impulse(t, NOSSA, 1, 0.3)));
  if (ex > 0.3) {
    st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#ffb830'], [1, '#ff7a3a']]); rays(c, 540, 820, t * 0.8, 18, 1500, 0.09, '#fff2b0', 0.55, t); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + t * 1.6; batata(c, 540 + Math.cos(an) * 420, 820 + Math.sin(an) * 520, an + t * 3, 3); } for (let i = 0; i < 10; i++) sparkle(c, 540 + Math.cos(i * 2.3 + t) * 460, 820 + Math.sin(i * 1.9 + t) * 700, 20, '#ffffff', 1); });
    st.mundo(c => { C.draw(c, t); for (let i = 0; i < 6; i++) { const ph = (t * 1.2 + i / 6) % 1; E.batatas; sparkle(c, cx + Math.cos(i * 1.04) * raio(C) * (1.1 + ph * 0.6), cy + Math.sin(i * 1.04) * raio(C) * (1.1 + ph * 0.6), 16, '#ffffff', 1 - ph); } });
  } else sala(st, t, c => { C.draw(c, t); }, { desf: 3 });
  flash(st, t, NOSSA - 0.1, 0.2, '#fff6d0');
  vinheta(st, 0.25);
}, 'extase');
shot(I('n6') - 0.05, (st, t, u, a) => { cam(st, 540, 960, lerp(1, 1.08, u)); maoPega(st, t, a, { dur: 0.75, k: 0.85, rapido: 0.4 }); flash(st, t, a, 0.12); }, 'casa');
shot(I('n7') - 0.05, (st, t, u, a) => { cam(st, 540, 960, 1.1, -0.05); maoPega(st, t, a, { dur: 0.5, k: 0.78, rapido: 0.8 }); flash(st, t, a, 0.12); }, 'casa');
shot(pal('n7', 2) - 0.05, (st, t, u, a) => { cam(st, 540, 960, 1.2, 0.06); maoPega(st, t, a, { dur: 0.4, k: 0.72, rapido: 1 }); flash(st, t, a, 0.12); }, 'casa');

// ================= CENA 3 — o ladrão de comida =================
const SAI = I('n8'), ESPIA = SAI + 0.9, FRENESI = pal('n8', 4) - 0.2;
shot(SAI - 0.15, (st, t, u, a) => {   // ela levanta e sai; ele olha pros lados como num crime
  const sai = prog(t, a + 0.1, a + 1.1);
  cam(st, lerp(1400, 1330, u), 1420, lerp(1.15, 1.3, u), t > ESPIA ? -0.05 : 0);
  sala(st, t, c => {
    if (sai < 1) { base(N, lerp(XN, 2300, easeIn(sai)), CHAO, t, 1); anda(N, t, 8); N.olhar = [1, 0]; N.rostoX = 10; N.boca = 'sorriso'; N.draw(c, t); }
    noSofa(C, XC, t, 0); const esp = t > ESPIA; C.exp = esp ? 'malicia' : 'normal'; C.boca = esp ? 'sorrisoMal' : 'sorriso'; C.olhar = esp ? [Math.sign(Math.sin((t - ESPIA) * 5)), 0] : [1, 0]; C.rostoX = C.olhar[0] * 10; C.lean = esp ? 0.08 : 0; C.headY = esp ? 6 : 0;
    C.draw(c, t); prato(c, KP(t));
  });
  if (t > ESPIA) st.camada(0, c => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#7a7ab0'; c.globalAlpha = 0.45; c.fillRect(0, 0, W, H); c.restore(); });
  vinheta(st, t > ESPIA ? 0.6 : 0.25);
}, 'casa');
function frenesi(st, t, a, z) {   // come desesperado: duas mãos, bochechas, migalhas voando
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C), [mx, my] = boca(C);
  const ph = (t * 4.5) % 1, dir = ph < 0.5 ? easeInOut(ph * 2) : 1 - easeInOut((ph - 0.5) * 2), ph2 = (ph + 0.5) % 1, esq = ph2 < 0.5 ? easeInOut(ph2 * 2) : 1 - easeInOut((ph2 - 0.5) * 2);
  C.lean = 0.12; C.exp = 'determinado'; C.boca = mastiga(t, 16); C.olhoTam = 1.2; C.headY = Math.sin(t * 30) * 4;
  C.maoD = batataMao(-0.4); C.maoE = batataMao(-0.4); maoEm(C, 1, lerp(PRATO[0], mx + 10, dir), lerp(PRATO[1] - 10, my, dir), true); maoEm(C, -1, lerp(PRATO[0] - 30, mx - 10, esq), lerp(PRATO[1] - 10, my, esq), true);
  cam(st, lerp(cx, PRATO[0], 0.35), cy + 140, z, Math.sin(t * 9) * 0.03, shake(t, 0.35));
  sala(st, t, c => { C.draw(c, t); bochechas(c, C, 0.5 + 0.5 * prog(t, FRENESI, FRENESI + 1.5)); migalhas(c, C, prog(t, FRENESI, FRENESI + 1.5)); voaMigalha(c, mx, my, t, 1, 14); prato(c, KP(t)); }, { desf: 2 });
  st.camada(0.2, c => { for (let i = 0; i < 8; i++) { const ph3 = (t * 2 + i / 8) % 1; line(c, [[-100 + ph3 * 1500, 300 + i * 190], [100 + ph3 * 1500, 300 + i * 190]], 'rgba(255,255,255,0.35)', 6); } });
}
shot(FRENESI, (st, t, u, a) => { frenesi(st, t, a, 2.0); flash(st, t, a, 0.12); }, 'casa');
shot(FRENESI + 0.6, (st, t, u, a) => { frenesi(st, t, a, 3.0); flash(st, t, a, 0.12); }, 'casa');
shot(FRENESI + 1.2, (st, t, u, a) => { frenesi(st, t, a, 2.4); flash(st, t, a, 0.12); }, 'casa');
const CONTA = pal('n8', 8) - 0.15;
shot(CONTA, (st, t, u, a) => {   // "como se tivesse pago metade da conta": a conta rasgada ao meio
  const rasga = easeOut(prog(t, pal('n8', 9), pal('n8', 9) + 0.4));
  cam(st, 540, 960, lerp(1, 1.1, u));
  st.camada(0, c => {
    vgrad(c, 0, 0, W, H, [[0, '#f4c870'], [1, '#e89a50']]); rays(c, 540, 900, t * 0.5, 14, 1400, 0.08, '#fff2c0', 0.4, t);
    for (const s of [-1, 1]) { c.save(); c.translate(540 + s * rasga * 140, 900 + rasga * 30); c.rotate(s * rasga * 0.18); c.beginPath(); if (s < 0) c.rect(-400, -700, 400, 1400); else c.rect(0, -700, 400, 1400); c.clip();
      shape(c, cc => { cc.moveTo(-250, -560); cc.lineTo(250, -560); cc.lineTo(250, 520); for (let i = 0; i <= 10; i++) cc.lineTo(250 - i * 50, 520 + (i % 2 ? 30 : 0)); cc.closePath(); }, '#fffdf6', { lw: 6 });
      batata(c, 0, -440, 0.4, 1.6); for (let i = 0; i < 7; i++) { rrect(c, -190, -320 + i * 90, 240, 22, 8, '#c8c0b0', { stroke: null }); rrect(c, 110, -320 + i * 90, 80, 22, 8, '#c8c0b0', { stroke: null }); } rrect(c, -190, 360, 380, 36, 10, '#8a8070', { stroke: null });
      for (let y = -560; y < 540; y += 40) line(c, [[0, y], [0, y + 20]], '#e2473a', 6, 1 - rasga);
      c.restore(); }
    c.save(); c.translate(540 + 190 + rasga * 140, 1350); c.rotate(-0.2); maoClose(c, 0, 0, 1.3, -0.4, PELE); c.restore();
  });
  flash(st, t, a, 0.15);
  vinheta(st, 0.3);
}, 'extase');

// ================= CENA 3b — ela voltando: congela =================
const PASSOS = [pal('n9', 2), pal('n9', 4), pal('n9', 5) + 0.15], CHEGA = pal('n9', 6) - 0.1;
shot(I('n9') - 0.1, (st, t, u, a) => {
  const gole = prog(t, CHEGA + 0.15, CHEGA + 0.45), n = PASSOS.filter(p => t > p).length;
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.lean = 0.12 * (1 - gole); C.exp = gole > 0.5 ? 'normal' : 'choque'; C.boca = gole > 0.9 ? 'o' : 'reta'; C.olhar = [1, 0]; C.rostoX = 10; C.olhoTam = 1.5 - 0.4 * gole; C.tremor = 0.4 * (1 - gole);
  if (gole < 0.5) { maoEm(C, 1, PRATO[0] - 10, PRATO[1] - 20, true); C.maoD = batataMao(-0.2); } else { C.ik(1, 70, -140); C.headTilt = -0.1; C.olhar = [0.2, -0.6]; C.rostoX = 0; }
  const z = lerp(2.0, 2.4, prog(t, a, CHEGA)) + 0.25 * PASSOS.reduce((s, p) => s + impulse(t, p, 1, 0.2), 0);
  cam(st, cx + 150, cy + 140, z, 0, shake(t, 0.5 * PASSOS.reduce((s, p) => s + impulse(t, p, 1, 0.15), 0)));
  sala(st, t, c => {
    if (t > CHEGA - 0.3) { base(N, lerp(2050, 1800, easeOut(prog(t, CHEGA - 0.3, CHEGA + 0.5))), CHAO, t, 1); N.flip = -1; anda(N, t * (1 - prog(t, CHEGA, CHEGA + 0.5)), 7); N.olhar = [-1, 0]; N.rostoX = -10; N.draw(c, t); }
    else glow(c, 2050, CHAO - 300, 500, '#2a1a10', 0.3 * n);
    C.draw(c, t); bochechas(c, C, 1 - gole); migalhas(c, C, 1); suor(c, C, t, 1 - gole); prato(c, KP(t));
    if (gole > 0.9) for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1; circle(c, cx + 60 + ph * 60, cy + 10 - ph * 80, 5, '#1e1414', { stroke: null, alpha: 1 - ph }); }
    exclama(c, cx, cy - raio(C) * 1.6, prog(t, PASSOS[0], PASSOS[0] + 0.25) * (1 - gole));
    if (gole > 0 && gole < 1) { const [mx, my] = boca(C); circle(c, mx, my + raio(C) * (0.5 + gole * 0.6), 18 * (1 - gole), PELE, { lw: 4 }); }
  });
  vinheta(st, 0.4 - 0.2 * gole);
}, 'casa');

// ================= CENA 4 — a negação =================
const OFERECE = I('n10') - 0.15;
shot(OFERECE, (st, t, u, a) => {   // "Você quer?": ela oferece o prato, toda gentil
  noSofa(N, XN, t, 1); N.flip = -1; N.olhar = [-1, 0]; N.rostoX = -10; N.exp = 'feliz'; N.boca = t < F('n10') ? fala(t) : 'sorriso'; N.headTilt = -0.1; N.lean = -0.08;
  const pr = [lerp(PRATO[0] + 60, PRATO[0] - 20, easeOut(prog(t, a, a + 0.5))), PRATO[1] - 100];
  maoEm(N, 1, pr[0] + 60, pr[1] + 10, true); maoEm(N, -1, pr[0] + 130, pr[1] + 14);
  noSofa(C, XC, t, 0); C.olhar = [1, 0.4]; C.rostoX = 8; C.boca = 'reta'; C.exp = 'normal'; C.suor = 0.5;
  cam(st, 1410, 1330, lerp(1.9, 2.1, u));
  sala(st, t, c => { C.draw(c, t); N.draw(c, t); prato(c, KP(t), pr[0], pr[1], 0.72); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');
shot(I('n11') + 0.6, (st, t, u, a) => {   // "Não, imagina!": balança a cabeça e as mãos
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C), nao = Math.sin((t - a) * 16);
  C.rostoX = nao * 14; C.olhar = [nao * 0.6, 0]; C.headTilt = nao * 0.06; C.exp = 'fechado'; C.boca = t > pal('n11', 3) - 0.1 ? fala(t, 12) : 'sorriso'; C.blush = 0.6;
  C.bracos(1.6, 1.7 + nao * 0.3, 1.6, 1.7 - nao * 0.3); C.maoD = null;
  cam(st, cx + 20, cy + 90, lerp(2.6, 2.85, u));
  sala(st, t, c => { C.draw(c, t); }, { desf: 3 });
  vinheta(st, 0.3);
}, 'casa');
shot(I('n12') - 0.15, (st, t, u, a) => {   // beliscando escondido: olha pro teto assobiando, a mão vai sozinha por trás
  noSofa(N, XN, t, 1); N.flip = -1; N.olhar = [0.4, -0.2]; N.rostoX = 6; N.exp = 'feliz'; N.boca = mastiga(t, 7); N.ik(1, 70, -140);
  noSofa(C, XC, t, 0); C.olhar = [-0.3, -0.9]; C.rostoX = -4; C.boca = 'o'; C.exp = 'normal'; C.headTilt = -0.12;
  const ph = (t - a) / 0.75 % 1, vai = ph < 0.5 ? easeInOut(ph * 2) : 1 - easeInOut((ph - 0.5) * 2), [mx, my] = boca(C);
  C.maoD = ph > 0.5 ? batataMao(-0.2) : null; maoEm(C, 1, lerp(XC + 80, PRATO[0] + 10, vai), lerp(SL.assento - 30, PRATO[1] - 10, vai) - Math.sin(vai * Math.PI) * 50, true);
  cam(st, 1340, 1370, lerp(1.7, 1.85, u));
  sala(st, t, c => { C.draw(c, t); N.draw(c, t); prato(c, KP(t) - 0.05 * u); for (let i = 0; i < 3; i++) { const p2 = (t * 0.8 + i / 3) % 1; c.save(); c.globalAlpha = 1 - p2; const x = mx - 30 - p2 * 80, y = my - 40 - p2 * 120; shape(c, cc => { cc.ellipse(x, y, 12, 9, -0.4, 0, TAU); }, '#1e1414', { stroke: null }); line(c, [[x + 10, y], [x + 10, y - 40], [x + 26, y - 30]], '#1e1414', 4); c.restore(); } }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');

// ================= CENA 5 — o crime perfeito =================
const ULT = pal('n13', 8) - 0.1;
shot(I('n13') - 0.15, (st, t, u, a) => {   // ela sai de novo; sobra UMA batata
  const sai = prog(t, a + 0.2, a + 1.3);
  cam(st, 1400, 1420, lerp(1.15, 1.3, u));
  sala(st, t, c => { if (sai < 1) { base(N, lerp(XN, 2300, easeIn(sai)), CHAO, t, 1); anda(N, t, 8); N.olhar = [1, 0]; N.rostoX = 10; N.draw(c, t); } noSofa(C, XC, t, 0); C.olhar = [1, 0.3]; C.rostoX = 8; C.boca = 'reta'; C.draw(c, t); prato(c, 0.08); });
  vinheta(st, 0.3);
}, 'casa');
shot(pal('n13', 4) - 0.1, (st, t, u, a) => {   // o último pedaço sob um holofote dramático
  cam(st, PRATO[0], PRATO[1] - 30, lerp(3.6, 4.6, easeInOut(u)));
  sala(st, t, c => { prato(c, 0.08); }, { desf: 3 });
  st.camada(0, c => { c.save(); const g = c.createRadialGradient(540, 900, 120, 540, 900, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,20,0.85)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(PRATO[0] - 30, PRATO[1] - 700); cc.lineTo(PRATO[0] + 30, PRATO[1] - 700); cc.lineTo(PRATO[0] + 120, PRATO[1]); cc.lineTo(PRATO[0] - 120, PRATO[1]); cc.closePath(); }, 'rgba(255,240,190,0.3)', { stroke: null }); glow(c, PRATO[0], PRATO[1] - 20, 160, '#fff0b0', 0.7); c.restore(); });
}, 'suspense');
shot(pal('n13', 5) + 0.1, (st, t, u, a) => {   // os olhos dele, estreitos, épicos
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C); C.exp = 'determinado'; C.olhar = [1, 0.5]; C.rostoX = 10; C.boca = 'reta'; C.piscar = 0;
  cam(st, cx + 6, cy - 6, lerp(5.6, 6.2, u), -0.12);
  sala(st, t, c => C.draw(c, t), { desf: 3 });
  st.camada(0, c => { c.save(); c.fillStyle = 'rgba(10,6,20,0.85)'; c.fillRect(0, 0, W, 560); c.fillRect(0, 1360, W, 560); c.restore(); });
  vinheta(st, 0.5);
}, 'suspense');
shot(ULT, (st, t, u, a) => { cam(st, 540, 960, lerp(1, 1.12, u)); maoPega(st, t, a, { dur: 1.1, k: 0.08 }); st.camada(0, c => { c.save(); const g = c.createRadialGradient(540, 1100, 200, 540, 1100, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,6,20,0.75)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }, 'suspense');
const PARA = I('n14');
shot(pal('n13', 10) - 0.1, (st, t, u, a) => {   // come, limpa as mãos, cruza os braços: "vou parar"
  const lim = prog(t, PARA + 0.2, PARA + 0.8), cruza = sstep(PARA + 0.8, PARA + 1.1, t);
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.boca = t < PARA ? mastiga(t) : (t < F('n14') ? fala(t) : 'sorriso'); C.exp = t > PARA + 0.8 ? 'fechado' : 'normal'; C.headY += cruza * Math.sin(t * 10) * 5;
  if (cruza > 0.5) { C.bracos(1.2, 2.6, 1.2, 2.6); C.frente = [true, true]; } else if (lim > 0) { const bate = Math.sin(t * 30) * 20; maoEm(C, 1, cx + 30 + bate, cy + 240, true); maoEm(C, -1, cx - 30 - bate, cy + 250, true); } else maoEm(C, 1, cx + 50, cy + 110, true);
  cam(st, cx + 20, cy + 110, lerp(2.3, 2.5, u));
  sala(st, t, c => { C.draw(c, t); if (lim > 0 && lim < 1) for (let i = 0; i < 6; i++) { const ph = (t * 4 + i / 6) % 1; circle(c, cx + Math.sin(i * 3) * 50, cy + 250 + ph * 160, 5, '#e8b840', { stroke: null, alpha: 1 - ph }); } aureola(c, C, t, sstep(PARA + 1.0, PARA + 1.3, t)); prato(c, 0); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');
// cinco segundos depois: o relógio
shot(I('n15') - 0.1, (st, t, u, a) => {
  const seg = Math.min(5, Math.floor((t - a) / 0.14));
  cam(st, 540, 960, lerp(1.05, 1.15, u));
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#e8c8a8'], [1, '#f0d4b0']]); relogio(c, 540, 900, 300, 10, 12 + seg * (60 / 60) * 0); c.save(); const an = (seg * 6 + 300) / 360 * TAU - Math.PI / 2; line(c, [[540, 900], [540 + Math.cos(an) * 270, 900 + Math.sin(an) * 270]], '#e2473a', 6); c.restore(); });
  vinheta(st, 0.35);
}, 'casa');
// a mão com vontade própria
const MAO0 = pal('n15', 3) - 0.3, SEGURA = pal('n15', 6) - 0.1, ESCAPA = pal('n15', 8);
function maoSozinha(t) {
  const anda2 = easeInOut(prog(t, MAO0, MAO0 + 0.8)), wig = Math.sin(t * 22) * 14;
  let alvo = [lerp(XC + 80, PRATO[0] + 10, anda2) + wig * 0.3, lerp(SL.assento - 40, PRATO[1] - 16, anda2) - Math.abs(Math.sin(t * 11)) * 30];
  const seg = sstep(SEGURA, SEGURA + 0.2, t) * (1 - sstep(ESCAPA, ESCAPA + 0.15, t));
  if (seg > 0) { const puxa = Math.sin(t * 9) * 0.5 + 0.5; alvo = [lerp(alvo[0], XC + 160, seg * puxa), lerp(alvo[1], SL.assento - 120, seg * puxa)]; }
  if (t > ESCAPA) alvo = [PRATO[0] + Math.sin(t * 14) * 40, PRATO[1] - 18 - Math.abs(Math.sin(t * 16)) * 26];
  return { alvo, seg };
}
function cenaMao(st, t, u, a, z, foco) {
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C), { alvo, seg } = maoSozinha(t);
  const viu = sstep(MAO0 + 0.6, MAO0 + 0.8, t);
  C.olhar = viu > 0.5 ? [0.8, 0.6] : [-0.6, -0.5]; C.rostoX = viu > 0.5 ? 8 : -6; C.exp = viu > 0.5 ? (seg > 0.5 ? 'raiva' : 'choque') : 'fechado'; C.boca = viu > 0.5 ? (seg > 0.5 ? 'dentes' : 'grito') : 'sorriso'; C.olhoTam = 1 + 0.4 * viu; C.lean = 0.1 * seg; C.tremor = seg * 0.5; C.suor = viu;
  maoEm(C, 1, alvo[0], alvo[1], true); if (seg > 0) maoEm(C, -1, alvo[0] - 20, alvo[1] + 14, true); else C.ik(-1, -70, -140);
  if (viu < 0.5) { C.bracos(1.2, 2.6, C.bracoD.a, C.bracoD.b); }
  const fx = foco === 'mao' ? alvo[0] : lerp(cx, alvo[0], 0.4), fy = foco === 'mao' ? alvo[1] - 40 : cy + 120;
  cam(st, fx, fy, z, 0, shake(t, 0.3 * seg));
  sala(st, t, c => { C.draw(c, t); prato(c, 0); const [hx, hy] = C.mao(1); if (t > ESCAPA) for (let i = 0; i < 4; i++) line(c, [[hx - 40 + i * 26, hy - 50 - Math.abs(Math.sin(t * 16 + i)) * 20], [hx - 46 + i * 26, hy - 70 - Math.abs(Math.sin(t * 16 + i)) * 20]], '#1e1414', 4); }, { desf: 2 });
  vinheta(st, 0.3);
}
shot(MAO0 - 0.25, (st, t, u, a) => cenaMao(st, t, u, a, lerp(1.9, 2.1, u), 'meio'), 'casa');
shot(SEGURA - 0.05, (st, t, u, a) => cenaMao(st, t, u, a, lerp(2.7, 2.9, u), 'mao'), 'casa');
shot(ESCAPA + 0.1, (st, t, u, a) => cenaMao(st, t, u, a, lerp(2.3, 2.5, u), 'meio'), 'casa');

// ================= CENA 6 — quem comeu tudo? =================
const VOLTA = pal('n16', 4) - 0.2;
shot(I('n16') - 0.15, (st, t, u, a) => {   // ela volta com um copo de suco, feliz... e para
  const vem = easeOut(prog(t, a, VOLTA + 0.2));
  noSofa(C, XC, t, 0); C.olhar = [1, 0]; C.rostoX = 10; C.boca = 'reta'; C.exp = 'choque'; C.suor = 1; maoEm(C, 1, PRATO[0] - 30, PRATO[1] - 20, true);
  base(N, lerp(2250, 1720, vem), CHAO, t, 1); N.flip = -1; if (vem < 1) anda(N, t, 7); N.olhar = [-1, 0.2]; N.rostoX = -10; N.exp = vem > 0.95 ? 'choque' : 'feliz'; N.boca = vem > 0.95 ? 'o' : 'sorriso'; maoEm(N, 1, N.x - 90, CHAO - 260, true);
  cam(st, lerp(1500, 1460, u), 1400, lerp(1.25, 1.35, u));
  sala(st, t, c => { C.draw(c, t); bochechas(c, C, 1); migalhas(c, C, 1); prato(c, 0); N.draw(c, t); const [gx, gy] = N.mao(1); E.copoSuco(c, gx, gy + 20, 0.7); });
  vinheta(st, 0.3);
}, 'casa');
shot(pal('n16', 6) - 0.1, (st, t, u, a) => {   // zoom no prato vazio (só migalha)
  cam(st, PRATO[0], PRATO[1] - 20, lerp(2.2, 4.4, easeOut(prog(t, a, a + 0.35))), 0, shake(t, 0.4 * impulse(t, a + 0.35, 1, 0.2)));
  sala(st, t, c => { prato(c, 0); for (let i = 0; i < 6; i++) circle(c, PRATO[0] - 50 + i * 20, PRATO[1] - 6 + Math.sin(i * 3) * 6, 4, '#e8b840', { stroke: null }); }, { desf: 2 });
  vinheta(st, 0.45);
}, 'suspense');
shot(pal('n16', 7) + 0.05, (st, t, u, a) => {   // ela: "quem comeu TUDO?"
  base(N, 1720, CHAO, t, 1); N.flip = -1; const [nx, ny] = cabecaReal(N);
  N.olhar = [-1, 0.2]; N.rostoX = -10; N.exp = 'raiva'; N.boca = t < F('n16') ? fala(t, 12) : 'aberta'; N.headY = Math.sin(t * 14) * 3; N.bracos(0.9, 2.4, 0.9, 2.4);
  cam(st, nx - 30, ny + 80, lerp(2.6, 2.9, u), 0, shake(t, 0.15));
  sala(st, t, c => { N.draw(c, t); interroga(c, nx + 110, ny - 120, prog(t, a + 0.1, a + 0.4)); }, { desf: 3 });
  vinheta(st, 0.35);
}, 'casa');
const BOCHECHA = I('n17') - 0.1;
shot(BOCHECHA, (st, t, u, a) => {   // ele: bochechas enormes, migalhas, batata pra fora, suando
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.olhar = [Math.sin(t * 6) > 0 ? 1 : -0.6, 0]; C.rostoX = C.olhar[0] * 6; C.exp = 'medo'; C.boca = 'reta'; C.olhoTam = 1.3; C.tremor = 0.3; C.ik(1, 70, -140);
  cam(st, cx, cy + 50, lerp(3.0, 3.3, u));
  sala(st, t, c => { C.draw(c, t); bochechas(c, C, 1.25); migalhas(c, C, 1.2); batataBoca(c, C, 1, 0.35); suor(c, C, t, 1); ellipse(c, cx + raio(C) * 0.55, cy + raio(C) * 0.05, 14, 8, '#e2473a', { stroke: null, alpha: 0.8 }); }, { desf: 3 });
  vinheta(st, 0.35);
}, 'casa');
const UE = I('n18') - 0.1, APONTA = pal('n18', 2) - 0.15;
shot(UE, (st, t, u, a) => {   // "Ué, também não sei!": dá de ombros e aponta pro cachorro
  const ap = easeOut(prog(t, APONTA, APONTA + 0.2));
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C);
  C.exp = 'normal'; C.boca = 'reta'; C.olhoTam = 1.3; C.olhar = ap > 0.5 ? [0.6, 0.8] : [0, -0.3]; C.rostoX = ap * 8; C.headY = (1 - ap) * -10;
  if (ap < 0.5) C.bracos(1.4, 2.2, 1.4, 2.2); else { maoEm(C, 1, 1400, CHAO - 10, false); C.ik(-1, -70, -140); }
  base(N, 1720, CHAO, t, 1); N.flip = -1; N.olhar = [-1, 0.2]; N.rostoX = -10; N.exp = 'raiva'; N.boca = 'reta'; N.bracos(0.9, 2.4, 0.9, 2.4);
  cam(st, 1420, lerp(1430, 1460, ap), lerp(1.45, 1.6, u));
  sala(st, t, c => { C.draw(c, t); bochechas(c, C, 1.25); migalhas(c, C, 1.2); batataBoca(c, C, 1, 0.35); prato(c, 0); N.draw(c, t); });
  vinheta(st, 0.3);
}, 'casa');
shot(pal('n18', 2) + 0.35, (st, t, u, a) => {   // o cachorro acorda: "EU?!"
  const acorda = punch(t, a + 0.05, 0.2);
  cam(st, 540, 960, lerp(1, 1.1, u), 0, shake(t, 0.4 * impulse(t, a + 0.1, 1, 0.25)));
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#c89a70'], [1, '#a8784e']]); ellipse(c, 540, 1500, 700, 260, '#e8c8a0', { lw: 5 }); caoRosto(c, 540, 1080, 3.2 + acorda * 0.35, t, { grande: acorda, triste: 0, olhar: [0, 0], piscar: acorda > 0.2 ? 0 : 1 }); exclama(c, 840, 520, acorda); interroga(c, 240, 540, acorda, '#3a8ad8'); });
  vinheta(st, 0.35);
}, 'casa');
const FIM = F('n18') - 0.15, SUGA = FIM + 1.6;
shot(FIM, (st, t, u, a) => {   // zoom dramático: a cara mais absurda — e a batata é sugada como espaguete
  noSofa(C, XC, t, 0); const [cx, cy] = cabecaReal(C), z = lerp(2.4, 6.0, easeOut(prog(t, a, a + 0.35)));
  const suga = prog(t, SUGA, SUGA + 0.35), sorri = sstep(SUGA + 0.35, SUGA + 0.5, t);
  C.olhar = [0, 0]; C.rostoX = 0; C.olhoTam = 1.75 + 0.05 * Math.sin(t * 20); C.exp = sorri > 0.5 ? 'feliz' : 'normal'; C.boca = sorri > 0.5 ? 'dentes' : 'reta'; C.piscar = 0; C.blush = 0.8; C.headTilt = 0.06 * Math.sin(t * 3);
  cam(st, cx, cy + 20, z, Math.sin(t * 2) * 0.03, shake(t, 0.5 * impulse(t, a + 0.3, 1, 0.3) + 0.15 * impulse(t, SUGA + 0.35, 1, 0.2)));
  sala(st, t, c => { C.draw(c, t); bochechas(c, C, 1.25 * (1 - 0.5 * sorri)); migalhas(c, C, 1.2); batataBoca(c, C, 1 - suga, 0.35 - suga * 0.3); if (sorri > 0.5) { sparkle(c, cx - raio(C) * 0.3, cy + raio(C) * 0.42, 14, '#ffffff', 1); } }, { desf: 3 });
  st.camada(0, c => { rays(c, 540, 900, t * 0.6, 16, 1400, 0.05, '#ffffff', 0.12 * prog(t, a, a + 0.4), t); });
  flash(st, t, a + 0.3, 0.18, '#ffffff', 0.6);
  vinheta(st, 0.45);
}, 'casa');

// ---------- luz e grade ----------
const LUZES = {
  casa: { dir: -1, sombra: 0.28, tinta: '#ffd8a8', tintaA: 0.16, aro: 'rgba(255,214,160,1)', aroA: 0.85, topo: 0.25, proj: { a: 0.3, dx: 0.4, comp: 0.24, blur: 8 } },
  extase: { dir: 1, sombra: 0.2, tinta: '#ffe0a0', tintaA: 0.14, aro: 'rgba(255,240,180,1)', aroA: 1, topo: 0.3, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  suspense: { dir: 1, sombra: 0.45, tinta: '#a8a0d8', tintaA: 0.22, aro: 'rgba(255,230,180,1)', aroA: 1, topo: 0.35, proj: { a: 0.2, dx: 0, comp: 0.3, blur: 10 } },
};
const GR = {
  casa: { bloom: 0.36, quente: 0.16, frio: 0, contraste: 0.12, poeira: 0.2 },
  extase: { bloom: 0.5, quente: 0.2, frio: 0, contraste: 0.12, poeira: 0.2 },
  suspense: { bloom: 0.45, quente: 0, frio: 0.18, contraste: 0.2, poeira: 0.15 },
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
const lim = [0, I('n4') - 0.05, SAI - 0.15, OFERECE, I('n13') - 0.15, I('n16') - 0.15, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
