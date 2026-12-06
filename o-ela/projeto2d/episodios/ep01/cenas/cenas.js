// ELA — romântico e nostálgico (cenas 1 a 6)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, TAU, rng } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, line, glow } from '../../../motor/desenho.js';
import { CHAO, SL, HOR, salaEla, ruaArvores, cafe, porDoSol, batatas, batataMao, copoSuco, mantaSofa, luz, tinta } from '../../../cenarios/ela.js';
import { eleR, elaR } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);

const H = eleR(), E = elaR();
for (const Q of [H, E]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; Q.wink = false; Q.semSombra = false; Q.semPernas = false; return Q; }; }

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const fala = (t, v = 9) => ['meia', 'sorriso', 'aberta', 'reta', 'meia', 'sorriso'][Math.floor(t * v) % 6];
function anda(Q, t, vel = 6) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.18, 0.3, 0.15 - sw * 0.18, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); return Q; }
function naCabeca(st, Q, zoom, dx = 0, dy = 0, rot = 0) { const [hx, hy] = Q.cabeca(); st.setCam(hx + dx, hy + dy, zoom, rot); }
// leva a mão a um ponto do mundo, respeitando a inclinação do corpo
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
// centro real da cabeça (o headTilt gira a cabeça em torno do pescoço)
function cabecaReal(Q) { const kc = Q.d.cab || 1, [px, py] = Q.toWorld(0, -300 + 65 + Q.headY), a = Q.lean + Q.headTilt, d = 65 * kc * Q.s * Q.flip; return [px + Math.sin(a) * d, py - Math.cos(a) * d]; }
const meio = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// mecha enrolada no dedo
function cachinho(c, x, y, t) { c.save(); c.translate(x, y); shape(c, cc => { for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU * 1.6 + t * 5, r = 4 + i * 0.6; i ? cc.lineTo(Math.cos(a) * r, Math.sin(a) * r + i * 1.4) : cc.moveTo(Math.cos(a) * r, Math.sin(a) * r); } }, null, { stroke: '#4e2e1c', lw: 6 }); c.restore(); }
function coracaoLuz(st, x, y, k) { luz(st, x, y, 420, '#ffcf90', k); }

// =============== CENA 1 — a sala no fim da tarde: o olhar e o sorriso ===============
const C1 = { b: L['1b'].inicio - 0.2, c: F('1c', 0.22), d: F('1c', 0.55) };
const XE = 540, XH = 990;
function poseC1(t) {
  base(E, 0, 0, t, 1); sentado(E, XE, SL.banco - 26, CHAO + 30 - (SL.banco - 26)); E.headY = respira(t + 1);
  base(H, 0, 0, t, 3); sentado(H, XH, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); H.headY = respira(t + 3);
  // ela: olhando a rua pela janela, enrolando o cabelo no dedo
  const enr = t < C1.d + 0.6 ? 1 : 1 - sstep(C1.d + 0.6, C1.d + 1.2, t);
  E.olhar = [-1, -0.35]; E.rostoX = -12; E.headTilt = -0.06; E.boca = 'reta'; E.sorrisoW = 0.6;
  const a = t * 4.2; E.frente = [true, false];
  maoEm(E, -1, lerp(E.x + 40, E.x - 78 * E.s + Math.cos(a) * 6, enr), lerp(E.y - 150, E.y - 268 * E.s + Math.sin(a) * 6, enr)); E.ik(1, 30, -150);
  // ele: espia de canto de olho, com um sorriso pequeno
  H.olhar = [-1, 0.1]; H.rostoX = -10; H.boca = 'sorriso'; H.sorrisoW = 0.5; H.ik(-1, -30, -150); H.ik(1, 40, -150); H.headTilt = -0.03;
  if (t >= C1.c - 0.6) { const v = sstep(C1.c - 0.6, C1.c, t); E.olhar = [lerp(-1, 1, v), lerp(-0.35, 0.05, v)]; E.rostoX = lerp(-12, 12, v); E.headTilt = lerp(-0.06, 0.08, v); }
  if (t >= C1.c) { E.boca = 'sorriso'; E.sorrisoW = 1.2; E.blush = 0.45; if (t > C1.c + 0.5 && t < C1.d + 0.3) E.exp = 'feliz'; }
  if (t >= C1.d) { const v = sstep(C1.d, C1.d + 0.5, t); H.olhar = [lerp(-1, 0.7, v), lerp(0.1, 0.6, v)]; H.rostoX = lerp(-10, 8, v); H.headTilt = lerp(-0.03, 0.1, v); H.blush = 0.14 + 0.4 * v; H.boca = 'sorriso'; H.sorrisoW = 0.9; H.headY += 4 * v; }
  const twirl = c => { if (enr > 0.3) { const [mx, my] = E.mao(-1); cachinho(c, mx, my + 6, t); } };
  return twirl;
}
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const twirl = poseC1(t);
  const [ex, ey] = E.cabeca(), [hx, hy] = H.cabeca();
  if (t < C1.b) { const u = easeInOut(prog(t, 0, C1.b)); st.setCam(lerp(770, 765, u), lerp(1260, 1230, u), lerp(1.3, 1.55, u)); }
  else if (t < C1.c - 0.7) { const u = prog(t, C1.b, C1.c - 0.7); st.setCam(hx - 60, hy + 40, lerp(2.0, 2.25, easeInOut(u))); }
  else if (t < C1.d - 0.1) { const u = prog(t, C1.c - 0.7, C1.d - 0.1); st.setCam(ex + 40, ey + 40, lerp(2.2, 2.45, easeInOut(u))); }
  else { const u = prog(t, C1.d - 0.1, c1.fim); st.setCam(lerp(ex, hx, 0.5), lerp(ey, hy, 0.5) + 60, lerp(1.6, 1.85, easeInOut(u))); }
  salaEla(st, t, { sol: 1, extra: c => { E.draw(c, t); twirl(c); H.draw(c, t); } });
} }) };

// =============== CENA 2 — a rua arborizada: a história engraçada, o cabelo, o olhar ===============
const C2 = { cab: F('2a', 0.2), ri: F('2a', 0.4), olha: F('2a', 0.62) };
const PARA = C2.cab - 0.4;
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.4, criar: st => ({ desenhar(t) {
  const tw = Math.min(t, PARA) - c2.inicio, x0 = 200 + tw * 150, vel = t < PARA ? 1 : 0;
  base(E, x0, CHAO - 20, t, 1); base(H, x0 + 190, CHAO - 20, t, 3); E.s = 0.93;
  if (vel) { anda(E, t, 6.5); anda(H, t + 0.3, 6.5); }
  E.olhar = [1, -0.2]; E.rostoX = 12; E.headTilt = 0.05; H.olhar = [-1, 0.1]; H.rostoX = -10; H.boca = 'sorriso'; H.sorrisoW = 0.8;
  if (t < C2.cab) { E.boca = fala(t); E.exp = Math.floor(t * 1.3) % 3 === 0 ? 'feliz' : 'normal'; if (vel) { const g = Math.sin(t * 5); E.bracos(0.3, 0.3, 0.9 + g * 0.3, 1.1 + g * 0.2); } }
  else if (t < C2.ri) { // para e arruma o cabelo com as duas mãos; o vento leve
    const v = sstep(C2.cab - 0.3, C2.cab + 0.3, t), w = Math.sin(t * 3) * 8;
    E.boca = 'sorriso'; E.sorrisoW = 0.8; E.olhar = [0.2, -0.5]; E.rostoX = 4; E.headTilt = lerp(0.05, -0.12, v); E.frente = [true, true]; E.vento = 0.8;
    E.ik(-1, lerp(-30, -84, v), lerp(-150, -300 + w, v)); E.ik(1, lerp(30, 84, v), lerp(-150, -320 - w, v));
    H.olhar = [-1, -0.1]; H.boca = 'sorriso'; H.sorrisoW = 1; H.blush = 0.3; H.headTilt = -0.06; H.ik(-1, -30, -150); H.ik(1, 30, -150);
  } else if (t < C2.olha) { // ri das próprias piadas
    const k = Math.sin(t * 14) * 3; E.exp = 'feliz'; E.boca = 'aberta'; E.headTilt = 0.18 + Math.sin(t * 7) * 0.03; E.headY += k; E.blush = 0.5; E.frente = [false, true]; maoEm(E, 1, E.cabeca()[0] + 10, E.cabeca()[1] + 40 * E.s); E.ik(-1, -10, -170); E.lean = 0.04;
    H.boca = 'sorriso'; H.sorrisoW = 1.2; H.exp = 'feliz'; H.ik(-1, -30, -150); H.ik(1, 30, -150);
  } else { // olha pra ele em silêncio, com um meio sorriso; ele fica bobo
    const v = sstep(C2.olha, C2.olha + 0.5, t); E.boca = 'lado'; E.olhar = [1, 0]; E.rostoX = 14; E.headTilt = 0.12; E.blush = 0.35; E.sob = [-3, -3]; E.ik(-1, -20, -150); E.ik(1, 20, -150); E.vento = 0.5;
    H.olhar = [-1, 0]; H.boca = t > C2.olha + 1.6 ? 'sorriso' : 'reta'; H.sorrisoW = 0.7; H.palp = 0.15; H.blush = 0.2 + 0.3 * v; H.ik(-1, -30, -150); H.ik(1, 30, -150);
  }
  const [ex, ey] = E.cabeca(), [hx, hy] = H.cabeca();
  if (t < PARA) st.setCam(lerp(ex, hx, 0.5) + 30, ey + 220, lerp(1.15, 1.25, prog(t, c2.inicio, PARA)));
  else if (t < C2.ri) { const u = prog(t, PARA, C2.ri); st.setCam(lerp(lerp(ex, hx, 0.5), ex + 40, easeInOut(u)), lerp(ey + 160, ey + 60, easeInOut(u)), lerp(1.3, 2.1, easeInOut(u))); }
  else if (t < C2.olha) st.setCam(ex + 20, ey + 40, lerp(2.3, 2.5, prog(t, C2.ri, C2.olha)));
  else { const u = prog(t, C2.olha, c2.fim); st.setCam(lerp(ex, hx, 0.55), lerp(ey, hy, 0.5) + 50, lerp(2.0, 2.2, easeInOut(u))); }
  ruaArvores(st, t, { extra: c => { E.draw(c, t); H.draw(c, t); } });
} }) };

// =============== CENA 3 — o café: ela rouba a batata dele ===============
const C3 = { pega: c2.fim + 0.5, ind: F('3a', 0.55), faz: L['3b'].inicio - 0.1, riem: F('3b', 0.55) };
const XE3 = 380, XH3 = 720;
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  base(E, 0, 0, t, 1); sentado(E, XE3, SL.cafeSeat, CHAO - SL.cafeSeat); base(H, 0, 0, t, 3); sentado(H, XH3, SL.cafeSeat, CHAO - SL.cafeSeat);
  const mesaY = SL.cafe - 6, prato = [XH3 - 110, mesaY + 6];
  E.olhar = [1, 0.2]; E.rostoX = 10; E.boca = 'sorriso'; E.sorrisoW = 0.7; H.olhar = [-1, 0]; H.rostoX = -8; H.boca = fala(t, 7); H.exp = 'normal';
  E.ik(-1, -50, -110); H.ik(-1, -60, -110); H.ik(1, 60, -100);
  let roubou = 0;
  if (t < C3.ind) { // estica o braço discretamente, pega a batata e leva à boca
    const u = prog(t, C3.pega, C3.ind), ida = sstep(0, 0.35, u), volta = sstep(0.4, 0.8, u); roubou = u > 0.38 ? 1 : 0;
    const [ex, ey] = E.cabeca(), alvo = meio([E.x + 40, E.y - 120 * E.s], prato, ida), boca = [ex + 18, ey + 36 * E.s];
    const p = meio(alvo, boca, volta); maoEm(E, 1, p[0], p[1] - 10); E.frente = [false, true]; if (roubou) E.maoD = batataMao;
    E.olhar = u < 0.4 ? [1, 0.6] : [0.6, -0.3]; E.boca = u < 0.4 ? 'bico' : (u < 0.85 ? 'o' : 'meia'); H.olhar = [1, 0.2]; H.rostoX = 10;
    if (u > 0.85) { E.maoD = null; E.boca = 'sorriso'; E.exp = 'feliz'; }
  } else if (t < C3.faz) { // ele, indignado de brincadeira
    const v = sstep(C3.ind, C3.ind + 0.3, t); H.exp = 'choque'; H.boca = 'o'; H.olhar = [-1, 0.1]; H.headTilt = -0.08 * v; H.ik(-1, lerp(-60, -100, v), lerp(-110, -210, v)); H.ik(1, lerp(60, 100, v), lerp(-100, -210, v));
    if (t > C3.ind + 0.9) { H.exp = 'raiva'; H.boca = 'torto'; }
    E.exp = 'normal'; E.boca = 'meia'; E.olhar = [1, 0]; E.rostoX = 12; E.sob = [-4, -4];
  } else if (t < C3.riem) { // ela ri e faz uma careta para provocar
    const v = prog(t, C3.faz, C3.riem);
    if (v < 0.35) { E.exp = 'feliz'; E.boca = 'aberta'; E.headTilt = 0.12; E.headY += Math.sin(t * 14) * 3; }
    else { E.wink = true; E.boca = 'bico'; E.headTilt = -0.14; E.rostoX = 14; E.olhar = [1, 0]; E.blush = 0.5; E.sob = [2, -8]; E.frente = [false, true]; const [ex, ey] = E.cabeca(); maoEm(E, 1, ex + 50, ey - 10); }
    H.exp = 'raiva'; H.boca = 'torto'; H.olhar = [-1, 0]; H.ik(-1, -100, -200); H.ik(1, 100, -200);
    if (v > 0.6) { H.exp = 'normal'; H.boca = 'tremendo'; H.ik(-1, -60, -110); H.ik(1, 60, -100); }
  } else { // os dois caem na risada
    E.exp = 'feliz'; E.boca = 'aberta'; E.lean = 0.12; E.headTilt = 0.2; E.headY += Math.sin(t * 13) * 3; E.blush = 0.5;
    H.exp = 'feliz'; H.boca = 'aberta'; H.headTilt = -0.12; H.headY += Math.sin(t * 12 + 1) * 3; H.ik(-1, -40, -160); H.blush = 0.3;
  }
  const [ex, ey] = E.cabeca(), [hx, hy] = H.cabeca();
  if (t < C3.ind) { const u = prog(t, c3.inicio, C3.ind); st.setCam(lerp(560, 540, u), lerp(1270, 1290, u), lerp(1.4, 1.55, easeInOut(u))); }
  else if (t < C3.faz) st.setCam(hx - 30, hy + 50, lerp(2.3, 2.5, prog(t, C3.ind, C3.faz)));
  else if (t < C3.riem) st.setCam(ex + 30, ey + 50, lerp(2.3, 2.5, prog(t, C3.faz, C3.riem)));
  else st.setCam(lerp(ex, hx, 0.5), lerp(ey, hy, 0.5) + 90, lerp(1.6, 1.75, prog(t, C3.riem, c3.fim)));
  const k = t < C3.pega + (C3.ind - C3.pega) * 0.38 ? 1 : 0.86;
  cafe(st, t, {
    extra: c => { for (const x of [XE3, XH3]) { rrect(c, x - 90, SL.cafeSeat - 230, 180, 60, 20, '#5a3a2a', { lw: 4 }); for (const s of [-1, 1]) rrect(c, x + s * 80 - 10, SL.cafeSeat - 190, 20, 400, 6, '#5a3a2a', { lw: 4 }); } E.draw(c, t); H.draw(c, t); },
    mesa: c => { batatas(c, prato[0], prato[1], k, 0.75, 3); copoSuco(c, XE3 - 130, mesaY + 10, 0.8, '#f4a040'); copoSuco(c, XH3 + 150, mesaY + 10, 0.8, '#d8504a'); E.drawArms(c, t); H.drawArms(c, t); },
  });
} }) };

// =============== CENA 4 — deitados no sofá, conversando sobre nada ===============
const C4 = { olha: F('4a', 0.5), volta: F('4a', 0.85) };
function poseC4(t) {
  const hh = [SL.sofa0 + 150, SL.assento - 170];
  base(H, 0, 0, t, 3); H.lean = -1.3; H.headTilt = 0.85; H.semSombra = true; H.headY = respira(t + 3) * 0.5;
  { const [cx, cy] = H.cabeca(); H.x += hh[0] - cx; H.y += hh[1] - cy; }
  H.olhar = [0.7, 0.6]; H.rostoX = 6; H.boca = Math.floor(t * 0.7) % 2 ? fala(t, 6) : 'sorriso'; H.sorrisoW = 0.8;
  const peito = H.toWorld(10, -190);
  base(E, 0, 0, t, 1); E.lean = -1.42; E.headTilt = 0.95; E.semSombra = true; E.s = 0.93; E.ik(-1, -10, -140); E.ik(1, 20, -150); E.headY = respira(t) * 0.5;
  { const [cx, cy] = E.cabeca(); E.x += peito[0] + 70 - cx; E.y += peito[1] - 40 - cy; }
  E.olhar = [0.3, 0.5]; E.boca = Math.floor(t * 0.7) % 2 ? 'sorriso' : fala(t, 7); E.sorrisoW = 0.8; E.blush = 0.35;
  if (t > C4.olha && t < C4.volta) { const v = win(t, C4.olha, C4.olha + 0.5, C4.volta - 0.4, C4.volta); E.headTilt -= 0.25 * v; E.x -= 6 * v; E.y -= 26 * v; E.olhar = [lerp(0.3, -0.9, v), lerp(0.5, -0.5, v)]; E.rostoX = -10 * v; E.boca = 'sorriso'; E.sorrisoW = 1.2; E.exp = v > 0.6 ? 'feliz' : 'normal'; H.boca = 'sorriso'; H.sorrisoW = 1.1; H.olhar = [0.9, 0.5]; }
  const [ex, ey] = cabecaReal(E), r = 74 * E.d.cab * E.s, net = E.lean + E.headTilt, up = [Math.sin(net), -Math.cos(net)], a = Math.sin(t * 1.6) * 0.45;
  const ang = Math.atan2(up[1], up[0]) + 0.6 + a * 0.35, topo = [ex + Math.cos(ang) * r * 1.12, ey + Math.sin(ang) * r * 1.12];
  maoEm(H, 1, topo[0], topo[1]); const costas = E.toWorld(0, -160); maoEm(H, -1, costas[0], costas[1] - 10);
  MAO4 = [ex + Math.cos(ang) * r * 0.98, ey + Math.sin(ang) * r * 0.98];
  return [hh, [ex, ey]];
}
let MAO4 = [0, 0];
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const [[hx, hy], [ex, ey]] = poseC4(t), u = prog(t, c4.inicio, c4.fim);
  st.setCam(lerp(hx, ex, 0.5) + lerp(60, 20, u), lerp(hy, ey, 0.5) + lerp(10, -10, u), lerp(2.1, 2.4, easeInOut(u)), -0.02);
  salaEla(st, t, { sol: 1, extra: c => { H.draw(c, t); E.draw(c, t); ellipse(c, MAO4[0], MAO4[1], 17, 15, '#fbf7ef', { lw: 5 }); } });
  luz(st, 260, 520, 900, '#ffcf88', 0.25);
} }) };

// =============== CENA 5 — ela dorme no ombro dele; ele tira a mecha do rosto dela ===============
const C5 = { mao: F('5a', 0.35), tira: F('5a', 0.6) };
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  base(H, 0, 0, t, 3); sentado(H, 1340, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); H.headY = respira(t + 3) * 0.6;
  base(E, 0, 0, t, 1); E.s = 0.93; sentado(E, 1150, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); E.lean = 0.2; E.x -= 10; E.headTilt = 0.32; E.exp = 'fechado'; E.boca = 'sorriso'; E.sorrisoW = 0.5; E.blush = 0.32; E.headY = respira(t * 0.7) * 0.8; E.mecha = 1;
  E.ik(-1, 30, -120); E.ik(1, 60, -120);
  H.olhar = [-0.9, 0.7]; H.rostoX = -10; H.headTilt = -0.16; H.boca = 'sorriso'; H.sorrisoW = 0.9; H.blush = 0.25; H.ik(1, 30, -130);
  const [ex, ey] = cabecaReal(E), r = 74 * E.d.cab * E.s;
  let alcance = 0, tira = 0;
  if (t > C5.mao) { alcance = sstep(C5.mao, C5.mao + 0.7, t); tira = sstep(C5.tira, C5.tira + 1.0, t); }
  const volta = sstep(C5.tira + 1.4, C5.tira + 2.2, t);
  E.mecha = 1 - tira;
  const p0 = [H.x - 30, H.y - 120 * H.s], p1 = [ex + r * 0.9, ey + r * 0.15], p2 = [ex + r * 1.0, ey - r * 0.55];
  const p = volta > 0 ? meio(p2, [H.x + 10, ey + r * 1.6], volta) : (tira > 0 ? meio(p1, p2, tira) : meio(p0, p1, alcance));
  maoEm(H, -1, p[0], p[1], true);
  if (t > C5.tira + 1.0) { H.exp = 'feliz'; H.sorrisoW = 1.1; }
  const u = prog(t, c5.inicio, c5.fim), [hx, hy] = H.cabeca();
  st.setCam(lerp(ex, hx, 0.45), lerp(ey, hy, 0.5) + lerp(120, 50, u), lerp(1.5, 2.3, easeInOut(u)));
  salaEla(st, t, { sol: 0.35, abajur: 0.85, extra: c => { H.semBracos = true; H.draw(c, t); E.draw(c, t); mantaSofa(c, 1060, 1440, SL.assento - 6); H.semBracos = false; H.drawArms(c, t); } });
} }) };

// =============== CENA 6 — de mãos dadas no pôr do sol, de costas; a câmera se afasta ===============
export const c6 = { inicio: c5.fim, fim: T.duracao + 0.1, criar: st => ({ desenhar(t) {
  const u = prog(t, c6.inicio, T.duracao), tt = t - c6.inicio, longe = sstep(0.45, 1, u);
  const yP = lerp(1860, 1640, longe), s = lerp(1, 0.78, longe);
  for (const [Q, x, o] of [[E, 470, 1], [H, 610, 3]]) { base(Q, x, yP, t, o); Q.costas = true; Q.vento = 1; anda(Q, t + o * 0.13, 5); Q.s *= s; Q.semSombra = false; }
  E.x = lerp(470, 540 - 70 * s, longe); H.x = lerp(610, 540 + 70 * s, longe);
  // mãos dadas: a mão direita dela na esquerda dele (de costas, os lados se invertem)
  const mx = (E.x + H.x) / 2, my = yP - 150 * s; E.frente = [false, false];
  maoEm(E, 1, mx, my); maoEm(H, -1, mx, my);
  // ela encosta a cabeça no ombro dele
  const ombro = sstep(L['6a'].inicio - 1.2, L['6a'].inicio + 0.4, t); E.headTilt = 0.3 * ombro; E.lean = 0.08 * ombro; E.x += 16 * ombro;
  const zoom = lerp(1.55, 0.74, easeInOut(sstep(0.32, 1, u))), cy = lerp(1560, 1250, easeInOut(sstep(0.32, 1, u)));
  st.setCam(540, cy, zoom);
  porDoSol(st, t, { avanco: tt * 0.08, vento: 1, extra: c => { H.draw(c, t); E.draw(c, t); ellipse(c, MAO4[0], MAO4[1], 17, 15, '#fbf7ef', { lw: 5 }); } });
  luz(st, 540, 900, 1200, '#ffc070', 0.25);
} }) };
