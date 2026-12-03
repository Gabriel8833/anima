// O PÉ VIRADO — esquete cômica vertical (cenas 1 a 7)
import { clamp, lerp, sstep, win, kf, easeOut, easeIn, easeBack, easeInOut, shake, impulse, noise1, TAU, rng } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, speedLines, sparkle, star5 } from '../../../motor/desenho.js';
import { balaoPensamento, tontura } from '../../../motor/extras.js';
import { cerebroP, interrogacao } from '../../../cenarios/base.js';
import { rua, primeiroPlano, PE, FUNDO, BURACO, BURACO2, placa } from '../../../cenarios/calcada.js';
import { rapaz, pedestre, celular2 } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);   // instante dentro de uma fala
const W = 1080, H = 1920;

const P = rapaz(), MOCA = pedestre(1), GHOST = rapaz();
const PEDS = [0, 2, 3, 4, 5, 6].map(i => pedestre(i));
const MOCA_X = 3320;
const VEL = 230, X0 = BURACO - VEL * 6.42;     // ele chega na placa levantada em t ≈ 6,42
const xAndando = t => X0 + VEL * t;

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [t0, fn] of lista) if (t >= t0) r = fn; return r; };
function camMeio(st, x, { z = 2.2, dy = 0, rot = 0, shk = [0, 0] } = {}) { st.setCam(x + 30, PE - 245 + dy, z, rot, shk); }
function camRosto(st, z = 5.2, { dx = 0, dy = 12, rot = 0, shk = [0, 0] } = {}) { const [hx, hy] = P.cabeca(); st.setCam(hx + dx, hy + dy, z, rot, shk); }
function pedestresFundo(t) {
  return c => PEDS.forEach((Q, i) => {
    Q.reset(); const dir = i % 2 ? -1 : 1, span = 9000;
    Q.x = ((i * 1500 + dir * 70 * t) % span + span) % span - 1000; Q.y = FUNDO - 120; Q.s *= 0.78; Q.flip = dir; Q.walk = t * 7 + i;
    Q.olhar = [dir * 0.8, 0]; Q.rostoX = dir * 10; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.2, 0.2, 0.2 - sw * 0.2, 0.2); Q.draw(c, t);
  });
}
function moca(c, t, { olha = 0, celular = 1, sobr = 0, feliz = 0 } = {}) {
  const M = MOCA; M.reset(); M.x = MOCA_X; M.y = FUNDO + 75; M.s *= 0.95;
  M.olhar = [lerp(0.3, -1, olha), lerp(0.9, 0, olha)]; M.rostoX = -8 * olha;
  M.ik(1, 30, -250 + 30 * (1 - celular)); M.maoD = celular > 0.5 ? celular2(1) : null; M.bracos(0.12, 0.1, M.bracoD.a, M.bracoD.b);
  M.piscar = (t % 3.7) < 0.12 ? 1 : 0; M.boca = feliz ? 'sorriso' : 'reta';
  if (sobr) { M.sob = [0, -10 * sobr]; M.sobA = [0, -0.25 * sobr]; }
  M.draw(c, t);
}
function pombo(c, x, y, t, olhar = 1) {
  c.save(); c.translate(x, y); const bob = Math.abs(Math.sin(t * 3)) * 3;
  ellipse(c, 0, -30, 46, 30, '#8a8f9e', { lw: 5 }); ellipse(c, 8, -36, 30, 18, '#a8adbc', { stroke: null });
  shape(c, cc => { cc.moveTo(-40, -36); cc.lineTo(-74, -50); cc.lineTo(-70, -24); cc.closePath(); }, '#6a6f7e', { lw: 4 });
  circle(c, 34, -72 - bob, 24, '#7a8090', { lw: 5 }); ellipse(c, 30, -52 - bob, 16, 8, '#5aa890', { stroke: null, alpha: 0.6 });
  poly(c, [[54, -72 - bob], [72, -66 - bob], [54, -62 - bob]], '#e8a84a', { lw: 3 });
  circle(c, 40, -78 - bob, 10, '#ffffff', { lw: 3 }); circle(c, 40 + olhar * 3, -78 - bob, 5, '#e85a2a', { stroke: null }); circle(c, 40 + olhar * 3, -78 - bob, 2.4, '#111', { stroke: null });
  line(c, [[30, -92 - bob], [50, -86 - bob]], OUT, 4);   // sobrancelha julgadora
  for (const s of [-8, 8]) line(c, [[s, -2], [s, 4]], '#e8a84a', 4);
  c.restore();
}
function rolaMato(c, x, y, r, t) {   // bolinha de mato seco rolando
  c.save(); c.translate(x, y); c.rotate(t * 6);
  const q = rng(3); c.strokeStyle = '#7a5a2a'; c.lineWidth = 4;
  for (let i = 0; i < 14; i++) { c.beginPath(); c.arc((q() - 0.5) * r * 0.4, (q() - 0.5) * r * 0.4, r * (0.5 + q() * 0.5), q() * TAU, q() * TAU + 2.5); c.stroke(); }
  c.restore();
}
function balaoNada(c, P, t, a) {
  const [hx, hy] = P.cabeca();
  balaoPensamento(c, hx + 70, hy - 215, 92, t, a, cc => { line(cc, [[-90, 38], [90, 38]], '#b89a6a', 4); rolaMato(cc, lerp(-80, 80, ((t * 0.45) % 1)), 18 - Math.abs(Math.sin(t * 7)) * 12, 18, t); });
}
// pose de caminhada normal
function andar(P, t, x, { vel = 1, dir = 1 } = {}) {
  P.x = x; P.y = PE; P.walk = t * 9.5 * vel; P.flip = 1; const sw = Math.sin(P.walk);
  P.bracos(0.22 + sw * 0.3, 0.35, 0.22 - sw * 0.3, 0.35); P.olhar = [0.55 * dir, 0]; P.rostoX = 10 * dir; P.lean = 0.03 * dir;
}
// pernas personalizadas (coordenadas locais: quadris em ±18,-156; pés no chão em y≈-10)
const perna = (px, py, jx = null, jy = null, r = 0, vira = 0) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r, vira });
function pernasCaos(t, k = 1) {
  const n = (s) => noise1(t * 7 + s) * k;
  return [perna(-30 + n(1) * 60, -10 + Math.min(0, n(2)) * 50, -44 + n(3) * 70, -84, n(4) * 0.6), perna(30 + n(5) * 60, -10 + Math.min(0, n(6)) * 50, 46 + n(7) * 70, -84, n(8) * 0.6)];
}
function hélice(c, P, t, a) {
  if (a <= 0.01) return;
  const [sx, sy] = P.toWorld(46, -212), R = 150 * P.s;
  c.save(); c.globalAlpha = 0.45 * a; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(sx, sy, R, 0, TAU); c.fill(); c.restore();
  for (let k = 0; k < 3; k++) { const a0 = -t * 26 - k * 0.5; c.save(); c.globalAlpha = a * (0.7 - k * 0.2); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(sx, sy, R * (0.85 - k * 0.08), a0, a0 + 1.4); c.stroke(); c.restore(); }
}
function linhasVento(c, x, y, t, a, n = 6) {
  if (a <= 0.01) return;
  for (let i = 0; i < n; i++) { const u = (t * 3 + i / n) % 1, yy = y - 280 + i * 70; line(c, [[x - 200 + u * 60, yy], [x - 320 + u * 60, yy]], '#ffffff', 6, a * Math.sin(u * Math.PI)); }
}
function estrelaImpacto(c, x, y, s, a, cor = '#ffe14a') {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  shape(c, cc => { for (let i = 0; i <= 16; i++) { const an = i / 16 * TAU, r = i % 2 ? 40 : 100; cc.lineTo(Math.cos(an) * r, Math.sin(an) * r * 0.7); } cc.closePath(); }, cor, { lw: 6 });
  c.restore();
}
function cena(st, t, o = {}) {
  rua(st, t, { desf: o.desf ?? 1, placas: o.placas ?? [{ x: BURACO }, { x: BURACO2, cara: o.cara ?? 0 }], pedestres: pedestresFundo(t),
    extrasFundo: c => { moca(c, t, o.moca || {}); o.fundo?.(c); } });
}
function desenhaP(st, t, extra) { st.mundo(c => { P.draw(c, t); extra?.(c); }); }

// =============== CENA 1 — a caminhada tranquila ===============
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.11, criar: st => ({ desenhar(t) {
  P.reset(); const x = xAndando(t); andar(P, t, x);
  P.boca = t > 1.0 ? 'bico' : 'sorriso'; P.palp = 0.32; P.headTilt = Math.sin(t * 4.75) * 0.05;
  camMeio(st, x, { z: kf(t, [[0, 1.6], [2.2, 2.2]], easeInOut), dy: kf(t, [[0, -120], [2.2, 0]]) });
  cena(st, t);
  desenhaP(st, t, c => {
    if (P.boca === 'bico') for (let i = 0; i < 2; i++) { const u = (t * 0.8 + i / 2) % 1, [hx, hy] = P.cabeca(); c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(hx + 70 + u * 80, hy + 10 - u * 120); c.font = '900 46px Inter'; c.fillStyle = '#ffffff'; c.strokeStyle = OUT; c.lineWidth = 8; c.strokeText('♪', 0, 0); c.fillText('♪', 0, 0); c.restore(); }
    balaoNada(c, P, t, sstep(F('1a', 0.55), F('1a', 0.7), t) * (1 - sstep(L['1a'].fim + 0.1, L['1a'].fim + 0.3, t)));
  });
  primeiroPlano(st, t);
} }) };

// =============== CENA 2 — o pé vira ===============
const T_PISA = 6.42, T_VIRA = F('2b', 0.32), T_ROSTO = F('2b', 0.5);
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.11, criar: st => ({ desenhar(t) {
  P.reset();
  const xs = xAndando(Math.min(t, T_PISA));
  andar(P, Math.min(t, T_PISA), xs);
  P.boca = 'bico'; P.palp = 0.32;
  const sh = (t > T_VIRA ? shake(t, impulse(t, T_VIRA, 1.4, 0.5)) : [0, 0]);
  const fase = corta(t, [[c2.inicio, 'anda'], [F('2a', 0.62), 'pe'], [T_ROSTO, 'rosto']]);
  if (fase !== 'anda') {   // pé descendo em câmera lenta sobre a placa
    P.walk = null; const u = clamp((t - F('2a', 0.62)) / (T_PISA - F('2a', 0.62)));
    P.pernas = [perna(-22, -10), perna(lerp(60, 26, easeOut(u)), lerp(-70, -12, easeIn(u)), 40, -90, lerp(-0.4, 0.12, u), 0)];
    if (t > T_VIRA) { const v = easeOut(clamp((t - T_VIRA) / 0.1)); P.pernas[1] = perna(34, -8, 40 + v * 20, -84, 0.12, v); P.lean = -0.12 * v; P.bracos(0.8 * v + 0.2, 0.3, 1.2 * v + 0.2, 0.2); }
    P.boca = t > T_VIRA ? 'o' : 'bico';
  }
  if (fase === 'anda') camMeio(st, xs, { z: lerp(2.2, 2.5, sstep(c2.inicio, F('2a', 0.6), t)) });
  else if (fase === 'pe') { const [fx] = P.toWorld(30, 0); st.setCam(fx - 10, PE - 40, lerp(5.6, 6.6, sstep(F('2a', 0.62), T_VIRA, t)), 0, sh); }
  if (fase === 'rosto') {
    P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.45; P.pupila = 0.4; P.olhar = [0, -0.2]; P.rostoX = 0; P.tremor = 0.6; P.suor = 1; P.headY = -6;
    camRosto(st, lerp(4.4, 5.6, easeOut(clamp((t - T_ROSTO) / 0.25))), { shk: shake(t, 0.5) });
  }
  cena(st, t, { desf: fase === 'pe' ? 1.8 : 1 });
  desenhaP(st, t, c => {
    if (fase === 'pe') { const [fx, fy] = P.toWorld(34, -4); const d = t - T_VIRA; if (d > 0 && d < 0.6) { estrelaImpacto(c, fx + 30, fy - 10, 0.6 + d, 1 - d / 0.6); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; line(c, [[fx + Math.cos(an) * (40 + d * 200), fy + Math.sin(an) * (30 + d * 140)], [fx + Math.cos(an) * (70 + d * 260), fy + Math.sin(an) * (50 + d * 180)]], '#ffffff', 6, 1 - d / 0.6); } } }
  });
  if (fase === 'rosto') { const [hx, hy] = P.cabeca(); st.camada(0, c => speedLines(c, 540, 900, 70, 470, 1400, 0.65, t, '#ffffff')); }
  primeiroPlano(st, t, fase === 'pe' ? 0.6 : 1);
  if (fase === 'pe') st.overlay('#ffffff', win(t, T_VIRA - 0.02, T_VIRA, T_VIRA, T_VIRA + 0.18) * 0.8);
} }) };

// =============== CENA 3 — a luta pela sobrevivência ===============
const T_PERNA = F('3b', 0.0), T_HEL = F('3b', 0.17), T_NEY = F('3b', 0.47), T_FIM3 = L['3b'].fim;
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.1, criar: st => ({ desenhar(t) {
  P.reset(); const x0 = BURACO + 12;
  P.x = x0 + noise1(t * 1.6) * 50; P.y = PE; P.walk = null;
  P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.3; P.suor = 1; P.pupila = 0.6;
  const n = s => noise1(t * 9 + s);
  P.olhar = [n(11), n(12) * 0.6];
  let camZ = 2.3, camRot = 0, camDy = 0, shk = shake(t, 0.25);
  let hel = 0, vento = 0;
  if (t < T_PERNA) {   // corpo "esquece como funciona"
    P.lean = Math.sin(t * 7) * 0.3; P.pernas = pernasCaos(t, 1);
    P.bracos(1.4 + n(1) * 1.2, 0.6 + n(2), 1.4 + n(3) * 1.2, 0.6 + n(4)); P.headTilt = n(5) * 0.3;
    if (t > F('3a', 0.7)) { P.exp = 'choque'; P.pupila = 0.3; P.boca = 'tremendo'; }
    camZ = kf(t, [[c3.inicio, 2.0], [F('3a', 0.7), 2.4], [T_PERNA, 2.6]]); camRot = n(9) * 0.05;
  } else if (t < T_HEL) {   // a perna vai pra um lado
    const u = easeBack(clamp((t - T_PERNA) / 0.25));
    P.lean = 0.35 * u; P.pernas = [perna(lerp(-22, -210, u), lerp(-10, -150, u), lerp(-40, -120, u), lerp(-84, -150, u), -0.9 * u), perna(24, -10, 40, -84)];
    P.bracos(1.9, 0.5, 2.3 + n(1) * 0.4, 0.3); P.boca = 'grito'; P.headTilt = -0.25 * u;
    camZ = 2.6 + 0.3 * u; shk = shake(t, impulse(t, T_PERNA + 0.1, 1.2, 0.3) + 0.2);
  } else if (t < T_NEY) {   // braço hélice
    const u = clamp((t - T_HEL) / 0.3); hel = u; vento = u;
    P.bracoD = { a: 2.4 + (t - T_HEL) * 26, b: 0 }; P.bracoE = { a: 1.6 + n(1) * 0.6, b: 0.6 + n(2) * 0.4 };
    P.jump = (28 + Math.sin(t * 20) * 8) * u; P.lean = -0.1 + Math.sin(t * 5) * 0.08;
    P.pernas = [perna(-36 + n(3) * 20, -14, -60, -80), perna(40 + n(4) * 20, -4 + n(5) * 10, 60, -84)];
    P.exp = 'choque'; P.boca = 'grito'; P.olhar = [0.9, -0.5]; P.pupila = 0.4;
    camZ = 2.4; camDy = -30 * u; camRot = Math.sin(t * 3) * 0.03;
  } else {   // movimentos que nem o Neymar faria
    const k = t - T_NEY, seg = Math.floor(k / 0.75), u = (k % 0.75) / 0.75;
    P.exp = seg % 2 ? 'medo' : 'choque'; P.boca = seg % 2 ? 'grito' : 'o';
    if (seg === 0) { P.flip = Math.floor(k / 0.12) % 2 ? -1 : 1; P.pernas = [perna(-22, -10), perna(30, -110, 70, -110)]; P.jump = Math.abs(Math.sin(k * 12)) * 40; P.bracos(2.6, 0.4, 2.6, 0.4); camZ = 2.2; camRot = 0.06; }
    else if (seg === 1) { P.lean = -TAU * easeInOut(u); P.jump = Math.sin(u * Math.PI) * 140; P.pernas = [perna(-90, -60, -70, -110), perna(90, -60, 70, -110)]; P.bracos(2.8, 0.2, 2.8, 0.2); camZ = 1.9; camRot = -0.05; camDy = -60; }
    else if (seg === 2) { const sw = Math.sin(k * 14); P.pernas = [perna(-20 + sw * 70, -10, -50 - sw * 30, -84), perna(20 - sw * 70, -10, 50 + sw * 30, -84)]; P.lean = sw * 0.25; P.bracos(1.2 + sw, 0.9, 1.2 - sw, 0.9); camZ = 2.8; camRot = -0.07; }
    else if (seg === 3) { P.squash = 0.18 * Math.abs(Math.sin(k * 10)); P.pernas = [perna(-120, -10, -90, -60), perna(120, -10, 90, -60)]; P.bracos(0.4, 1.6, 0.4, 1.6); P.headTilt = Math.sin(k * 16) * 0.3; camZ = 2.5; camRot = 0.05; }
    else if (seg === 4) { P.lean = Math.sin(k * 9) * 0.5; P.pernas = pernasCaos(t, 1.6); P.bracos(2.2 + n(1), 0.4, 0.3 + n(2), 1.6); P.tremor = 1; camZ = 2.1; camRot = -0.04; }
    else { // escorrega pra trás: quase horizontal
      const v = easeOut(clamp((t - (T_NEY + 3.75)) / 0.4)); P.lean = -1.15 * v; P.pernas = [perna(-22, -10, -34, -84), perna(lerp(24, 160, v), lerp(-10, -150, v), 90, -120, -0.6 * v)]; P.bracos(2.4, 0.3, 2.9, 0.2); P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.5; P.pupila = 0.3;
      camZ = 2.4 + 0.4 * v; }
    shk = shake(t, 0.35 + impulse(t, T_NEY + seg * 0.75, 1, 0.25));
  }
  camMeio(st, x0, { z: camZ, rot: camRot, dy: camDy, shk });
  cena(st, t);
  desenhaP(st, t, c => { hélice(c, P, t, hel); linhasVento(c, P.x, PE, t, vento); if (t < T_PERNA && t > F('3a', 0.7)) { const [hx, hy] = P.cabeca(); tontura(c, hx, hy - 100, t, 1); } });
  primeiroPlano(st, t);
  for (const a of [T_PERNA, T_HEL, T_NEY]) st.overlay('#ffffff', win(t, a - 0.04, a, a, a + 0.12) * 0.45);
} }) };

// =============== CENA 4 — o constrangimento ===============
const T_PARA = L['4a'].inicio + 0.05, T_OLHA = L['4b'].inicio, T_ALGUEM = F('4b', 0.5);
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.12, criar: st => ({ desenhar(t) {
  P.reset(); P.x = BURACO + 12; P.y = PE;
  const fase = corta(t, [[c4.inicio, 'pose'], [T_OLHA, 'olha'], [T_ALGUEM, 'moca'], [F('4b', 0.72), 'pombo'], [F('4b', 0.9), 'vergonha']]);
  // recupera o equilíbrio numa pose absurda e fica imóvel
  const desce = sstep(F('4a', 0.62), F('4a', 0.95), t);
  P.pernas = [perna(-22, -10), perna(lerp(70, 24, desce), lerp(-120, -10, desce), lerp(80, 40, desce), lerp(-140, -84, desce), lerp(-0.5, 0, desce))];
  P.bracos(lerp(1.62, 0.15, desce), 0.05, lerp(1.62, 0.15, desce), 0.05); P.lean = lerp(-0.18, 0, desce);
  P.exp = 'choque'; P.boca = 'o'; P.olhoTam = lerp(1.35, 1.1, desce); P.pupila = 0.5; P.tremor = 0.12 * (1 - desce);
  if (fase !== 'pose') {
    P.exp = 'normal'; P.olhoTam = 1.1; P.pupila = 0.8; P.boca = 'reta'; P.suor = 1; P.tremor = 0;
    const u = (t - T_OLHA) / (T_ALGUEM - T_OLHA), lado = kf(u, [[0, 0], [0.12, 0], [0.42, -1], [0.55, -1], [0.85, 1], [1, 1]]);
    P.olhar = [lado, 0]; P.rostoX = lado * 16; P.headTilt = lado * 0.06; P.sob = [-6, -6];
  }
  if (fase === 'vergonha') { const v = sstep(F('4b', 0.9), F('4b', 1), t); P.olhar = [0, 0.6]; P.rostoX = 0; P.palp = 0.45 * v; P.vermelho = v; P.blush = 1; P.boca = 'torto'; P.sobA = [-0.3, 0.3]; P.sob = [-4, -4]; P.squash = 0.06 * v; P.headY = 8 * v; P.bracos(0.1, 0.6, 0.1, 0.6); }
  const breath = Math.sin(t * 3) * 0.02;
  if (fase === 'pose') camMeio(st, P.x, { z: kf(t, [[c4.inicio, 2.2], [F('4a', 0.6), 2.5], [T_OLHA, 2.7]]) + breath });
  else if (fase === 'olha' || fase === 'vergonha') camRosto(st, fase === 'olha' ? lerp(3.6, 4.4, clamp((t - T_OLHA) / 1.5)) : 4.6, { dy: 40 });
  else if (fase === 'moca') st.setCam(MOCA_X, FUNDO - 170, 2.6);
  else st.setCam(BURACO + 100 + 115, FUNDO - 830, 3.6);
  cena(st, t, { moca: { olha: 0, celular: 1 }, desf: fase === 'moca' || fase === 'pombo' ? 0.5 : 1 });
  desenhaP(st, t, c => {
    if (fase === 'pombo') pombo(c, BURACO + 100 + 110, FUNDO - 805, t, -1);
  });
  if (fase !== 'pombo') primeiroPlano(st, t);
} }) };

// =============== CENA 5 — o disfarce (andando "normalmente") ===============
const XD = BURACO + 12, VD = 150;
const xDisfarce = t => XD + VD * Math.max(0, t - L['5a'].inicio + 0.1);
function andarDuro(P, t, x) {
  P.x = x; P.y = PE; P.walk = t * 8; P.flip = 1; P.lean = 0; P.bracos(0.06, 0, 0.06, 0); P.olhar = [0.6, 0]; P.rostoX = 10;
  P.headTilt = 0; P.boca = 'bico'; P.palp = 0.15; P.suor = 1;
}
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.1, criar: st => ({ desenhar(t) {
  P.reset(); const x = xDisfarce(t); andarDuro(P, t, x);
  const a0 = L['5a'].inicio;
  if (t < a0 + 0.9) { const u = Math.sin((t - a0) * 14); P.ik(-1, -40, -150 + u * 8); P.ik(1, 40, -150 + u * 8); P.olhar = [0, 0.8]; P.rostoX = 0; }   // ajeita a camisa
  else { P.ik(1, 34, -238); P.maoD = celular2(1); P.olhar = [0.4, 1]; P.headTilt = 0.08; P.sob = [-8, -8]; }    // finge mexer no celular
  camMeio(st, x, { z: 2.3 });
  cena(st, t);
  desenhaP(st, t, c => { const [hx, hy] = P.cabeca(); for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i / 2) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.translate(hx + 60 + u * 80, hy + 20 - u * 120); c.font = '900 46px Inter'; c.fillStyle = '#ffffff'; c.strokeStyle = OUT; c.lineWidth = 8; c.strokeText('♪', 0, 0); c.fillText('♪', 0, 0); c.restore(); } });
  primeiroPlano(st, t);
} }) };

// =============== CENA 6 — o caos interior ===============
const T_CORACAO = F('6a', 0.13), T_ALMA = F('6a', 0.45), T_ESCOLHAS = F('6a', 0.66);
function coracao(c, x, y, s, t) {
  const bpm = 6.5, ph = (t * bpm) % 1, beat = Math.exp(-ph * 7) * 0.22;
  c.save(); c.translate(x, y); c.scale(s * (1 + beat), s * (1 + beat * 0.8));
  for (const [ax, ay, bx, by] of [[-40, -150, -70, -260], [30, -150, 40, -270], [80, -130, 160, -220]]) { line(c, [[ax, ay], [bx, by]], '#2b1f2a', 52); line(c, [[ax, ay], [bx, by]], ax > 50 ? '#4a7ad8' : '#d83a4a', 38); }
  shape(c, cc => { cc.moveTo(0, 210); cc.bezierCurveTo(-260, 40, -230, -200, -40, -160); cc.quadraticCurveTo(0, -150, 10, -110); cc.quadraticCurveTo(30, -170, 90, -170); cc.bezierCurveTo(250, -160, 240, 60, 0, 210); cc.closePath(); }, '#e03a4a', { lw: 10 });
  shape(c, cc => { cc.moveTo(-150, -60); cc.quadraticCurveTo(-140, -140, -70, -140); }, null, { stroke: '#ff9aa4', lw: 22 });
  line(c, [[-30, -100], [-10, 0], [-60, 90]], '#a8202e', 8); line(c, [[60, -110], [40, -20], [90, 60]], '#a8202e', 8);
  c.restore();
  return beat;
}
function velocimetro(c, x, y, r, t, v) {
  shape(c, cc => cc.arc(x, y, r, Math.PI, TAU), '#1c1828', { lw: 8 });
  for (let i = 0; i <= 20; i++) { const an = Math.PI + i / 20 * Math.PI, r0 = i % 5 ? r * 0.82 : r * 0.72; line(c, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * r * 0.94, y + Math.sin(an) * r * 0.94]], i > 15 ? '#ff4a3a' : '#ffffff', i % 5 ? 4 : 8); }
  shape(c, cc => cc.arc(x, y, r * 0.94, Math.PI * 1.8, TAU), null, { stroke: '#ff3a2a', lw: 16 });
  const an = Math.PI + clamp(v) * Math.PI + Math.sin(t * 60) * 0.04 * v;
  line(c, [[x, y], [x + Math.cos(an) * r * 0.86, y + Math.sin(an) * r * 0.86]], '#ffd21f', 12); circle(c, x, y, 22, '#ffd21f', { lw: 6 });
}
function fundoInterior(st, t, cor1, cor2, sirene = 0) {
  const c = st.c, g = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, H * 0.7); g.addColorStop(0, cor1); g.addColorStop(1, cor2);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (sirene > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(W / 2, 340); c.rotate(t * 7); for (const s of [0, Math.PI]) { const gg = c.createLinearGradient(0, 0, 1400, 0); gg.addColorStop(0, `rgba(255,40,30,${0.55 * sirene})`); gg.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = gg; c.save(); c.rotate(s); c.beginPath(); c.moveTo(0, 0); c.lineTo(1400, -260); c.lineTo(1400, 260); c.closePath(); c.fill(); c.restore(); } c.restore();
    rrect(c, W / 2 - 60, 290, 120, 90, 30, '#ff3a2a', { lw: 6 }); glow(c, W / 2, 330, 160, '#ff3a2a', 0.8 * (0.6 + 0.4 * Math.sin(t * 20))); rrect(c, W / 2 - 90, 370, 180, 30, 8, '#3a3a44', { lw: 6 }); }
}
export const c6 = { inicio: c5.fim, fim: L['5b'].inicio - 0.1, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'real'], [T_CORACAO, 'coracao'], [T_ALMA, 'alma'], [T_ESCOLHAS, 'cerebro'], [F('6a', 0.8), 'rosto'], [F('6a', 0.9), 'cerebro2']]);
  P.reset(); const x = xDisfarce(t); andarDuro(P, t, x); P.ik(1, 34, -238); P.maoD = celular2(1); P.olhar = [0.4, 1]; P.headTilt = 0.08;
  const c = st.c;
  if (fase === 'coracao') {
    fundoInterior(st, t, '#7a1a2a', '#1a0610');
    const beat = coracao(c, W / 2 + shake(t, 6)[0], 820, 1.45, t);
    st.overlay('#ff2030', beat * 0.6);
    velocimetro(c, W / 2, 1640, 300, t, sstep(T_CORACAO, T_CORACAO + 0.9, t) * 1.02);
    speedLines(c, W / 2, 820, 50, 520, 1300, 0.35, t, '#ffb0b8');
    return;
  }
  if (fase === 'cerebro' || fase === 'cerebro2') {
    fundoInterior(st, t, '#3a1a5a', '#0c0618', 1);
    const k = fase === 'cerebro2' ? 1.3 : 1;
    for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + t * 1.5 * k, r = 380 + Math.sin(t * 3 + i) * 40; interrogacao(c, W / 2 + Math.cos(an) * r, 980 + Math.sin(an) * r * 1.15, 0.7 + (i % 3) * 0.2, 0.9, Math.sin(t * 4 + i) * 0.4, ['#ffd21f', '#ffffff', '#7ad8ff'][i % 3]); }
    cerebroP(c, W / 2, 1000, 1.55 * (1 + Math.sin(t * 9) * 0.03), t, { olhar: [Math.sin(t * 11), Math.cos(t * 7) * 0.5], tam: 1.25, pupila: 0.5, aflito: true, boca: 'grito', suor: 1, tremor: k,
      maoE: [-290 + Math.sin(t * 13) * 30, -150], maoD: [290 + Math.cos(t * 12) * 30, -150] });
    st.overlay('#ff2020', (0.5 + 0.5 * Math.sin(t * 20)) * 0.12 * k);
    return;
  }
  if (fase === 'alma') {
    camMeio(st, x, { z: 1.9, dy: -150 });
  } else if (fase === 'rosto') {
    P.boca = 'forcado'; P.sorrisoW = 1.1; P.tremeSorriso = 1; P.suor = 1; P.olhar = [0, 0]; P.rostoX = 0; P.headTilt = 0; P.olhoTam = 1.15; P.pupila = 0.45; P.tremor = 0.25; P.maoD = null; P.bracos(0.06, 0, 0.06, 0);
    camRosto(st, 4.6, { dy: 30 });
  } else camMeio(st, x, { z: lerp(2.3, 3.6, easeIn(sstep(c6.inicio, T_CORACAO, t))), dy: -60 * sstep(c6.inicio, T_CORACAO, t) });
  cena(st, t);
  desenhaP(st, t, cc => {
    if (fase === 'alma') {   // a alma sai pela cabeça
      const u = clamp((t - T_ALMA) / (T_ESCOLHAS - T_ALMA)); GHOST.reset(); Object.assign(GHOST, { x: P.x + Math.sin(t * 3) * 30, y: PE - 60 - easeOut(u) * 520, s: 0.95, semPernas: true, alpha: 0.55 * sstep(0, 0.15, u), exp: 'choque', boca: 'o', olhoTam: 1.3, olhar: [0, -0.6] });
      GHOST.bracos(2.5 + Math.sin(t * 8) * 0.3, 0.3, 2.5 - Math.sin(t * 8) * 0.3, 0.3);
      cc.save(); cc.filter = 'grayscale(1) brightness(1.7)'; GHOST.draw(cc, t);
      cc.globalAlpha = GHOST.alpha; cc.fillStyle = '#ffffff'; cc.beginPath(); const gx = GHOST.x, gy = GHOST.y; cc.moveTo(gx - 60, gy - 40); for (let i = 0; i <= 6; i++) cc.quadraticCurveTo(gx - 60 + i * 20 + 10, gy + 30 + (i % 2) * 30, gx - 60 + (i + 1) * 20, gy - 20 + Math.sin(t * 6 + i) * 10); cc.lineTo(gx + 60, gy - 120); cc.lineTo(gx - 60, gy - 120); cc.fill(); cc.restore();
      line(cc, [P.cabeca().map((v, i) => v - (i ? 70 : 0)), [GHOST.x, GHOST.y - 20]], 'rgba(255,255,255,0.6)', 6);
    }
  });
  primeiroPlano(st, t);
  for (const a of [T_CORACAO, T_ALMA, T_ESCOLHAS, F('6a', 0.8), F('6a', 0.9)]) st.overlay('#ffffff', win(t, a - 0.03, a, a, a + 0.12) * 0.5);
} }) };

// =============== CENA 5 (cont.) — passos tortos, a moça e o replay ===============
const T_P1 = F('5b', 0.5), DP = 0.62, T_PENSA = F('5c', 0.42), T_IRMAO = L['5d'].inicio, T_CALCADA = F('5d', 0.62);
function passosTortos(P, t) {
  const k = t - T_P1, i = Math.floor(k / DP), u = (k % DP) / DP;
  if (k < 0 || i > 2) return false;
  if (i === 0) { P.pernas = [perna(-22, -10), perna(30 + 30 * u, -10 - 150 * Math.sin(u * Math.PI), 70, -100 - 80 * Math.sin(u * Math.PI))]; P.bracos(0.2, 1.6, 1.1, 0.4); P.lean = -0.08; }
  else if (i === 1) { const s = Math.sin(u * Math.PI); P.pernas = [perna(-22 + 70 * s, -10, -40, -84), perna(22 - 80 * s, -10 - 20 * s, 40, -90)]; P.lean = 0.15 * s; P.bracos(0.9, 0.2, 0.2, 1.4); P.headTilt = 0.15 * s; }
  else { const s = Math.sin(u * TAU); P.pernas = [perna(-60, -10, -20, -84), perna(60, -10 - 40 * Math.max(0, s), 20, -84)]; P.lean = 0.2 * s; P.squash = 0.06; P.bracos(0.5 + s * 0.4, 0.5, 0.5 - s * 0.4, 0.5); }
  return true;
}
export const c8 = { inicio: c6.fim, fim: L['7a'].inicio - 0.12, criar: st => ({ desenhar(t) {
  P.reset();
  const xs = xDisfarce(c6.fim) + 140 * Math.max(0, Math.min(t, T_P1 + 3 * DP) - c8.inicio);
  andarDuro(P, t, xs); P.boca = 'bico'; P.palp = 0.2; P.olhar = [0.7, 0]; P.rostoX = 12;
  const torto = passosTortos(P, t);
  if (!torto && t > T_P1) { P.walk = null; P.pernas = [perna(-26, -10), perna(30, -10, 50, -84)]; P.ik(-1, -60, -150); P.ik(1, 60, -150); P.olhar = [-0.8, 0]; P.rostoX = -10; P.boca = 'lado'; }
  const fase = corta(t, [[c8.inicio, 'passos'], [L['5c'].inicio, 'moca'], [T_IRMAO, 'replay'], [T_CALCADA, 'longe']]);
  if (fase === 'replay') {   // replay da quase-queda, dessaturado e com marcação
    P.reset(); P.x = BURACO + 12; P.y = PE; P.lean = -1.15; P.pernas = [perna(-22, -10, -34, -84), perna(160, -150, 90, -120, -0.6)]; P.bracos(2.4, 0.3, 2.9, 0.2); P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.5; P.pupila = 0.3;
    const [hx, hy] = P.cabeca(); st.setCam(lerp(P.x - 80, hx, 0.5), PE - 150, lerp(2.0, 2.6, clamp((t - T_IRMAO) / 2.3)), 0, shake(t, impulse(t, T_IRMAO, 1, 0.3)));
    cena(st, t, { moca: { olha: 0, celular: 1 } }); desenhaP(st, t);
    const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.globalAlpha = 0.85; c.fillRect(0, 0, W, H); c.restore();
    st.overlay('#203048', 0.18);
    st.mundo(cc => { const r = 150 + Math.sin(t * 6) * 6, u = clamp((t - T_IRMAO - 0.3) / 0.6); cc.save(); cc.strokeStyle = '#ff3030'; cc.lineWidth = 12; cc.lineCap = 'round'; cc.beginPath(); cc.ellipse(hx, hy + 60, r, r * 0.8, -0.3, -1.2, -1.2 + TAU * u); cc.stroke(); cc.restore();
      if (u >= 1) { const v = clamp((t - T_IRMAO - 0.9) / 0.4), ax = hx - 20, y0 = hy + 90, y1 = lerp(y0, PE - 8, v);
        line(cc, [[ax, y0], [ax, y1]], '#ffd21f', 10);
        if (v >= 1) { line(cc, [[ax - 18, y0 + 20], [ax, y0], [ax + 18, y0 + 20]], '#ffd21f', 8); line(cc, [[ax - 18, y1 - 20], [ax, y1], [ax + 18, y1 - 20]], '#ffd21f', 8); } } });
    c.save(); c.globalAlpha = 0.08; c.fillStyle = '#000'; for (let y = (t * 120) % 8; y < H; y += 8) c.fillRect(0, y, W, 3); c.restore();
    c.save(); c.fillStyle = '#ff3030'; c.globalAlpha = (Math.sin(t * 8) > 0) ? 1 : 0.2; c.beginPath(); c.arc(90, 120, 22, 0, TAU); c.fill(); c.restore();
    st.overlay('#ffffff', win(t, T_IRMAO - 0.03, T_IRMAO, T_IRMAO, T_IRMAO + 0.2) * 0.8);
    return;
  }
  const passo = torto ? Math.floor((t - T_P1) / DP) : -1;
  if (fase === 'passos') camMeio(st, xs, { z: 2.1 + (passo >= 0 ? 0.15 * (passo + 1) * easeOut(clamp(((t - T_P1) % DP) / 0.15)) : 0), rot: passo >= 0 ? [0.04, -0.05, 0.06][passo] : 0 });
  else if (fase === 'moca') st.setCam(MOCA_X - 40, FUNDO - 190, 2.7);
  else st.setCam(xs, PE - 330, lerp(1.3, 1.08, easeOut(clamp((t - T_CALCADA) / 0.5))), 0, shake(t, impulse(t, T_CALCADA, 1.4, 0.4)));
  const olhaMoca = fase === 'moca' ? 1 : sstep(T_P1, T_P1 + 0.6, t);
  cena(st, t, { moca: { olha: olhaMoca, celular: fase === 'moca' ? 1 - sstep(L['5c'].inicio, L['5c'].inicio + 0.3, t) : 1 - olhaMoca, sobr: fase === 'moca' ? 1 : 0 } });
  desenhaP(st, t, c => {
    if (fase === 'moca') { const [mx, my] = MOCA.cabeca(); balaoPensamento(c, mx + 40, my - 260, 130, t, sstep(T_PENSA, T_PENSA + 0.25, t), cc => {
      cc.save(); cc.scale(0.42, 0.42); const Q = rapaz(); Q.reset(); Q.x = 0; Q.y = 160; Q.walk = null; passosTortos(Q, T_P1 + ((t * 1.1) % (3 * DP))); Q.boca = 'sorriso'; Q.palp = 0.2; Q.draw(cc, t); cc.restore();
      for (let i = 0; i < 4; i++) sparkle(cc, -100 + i * 66, -60 + (i % 2) * 40, 14, '#ffd21f', 0.6 + 0.4 * Math.sin(t * 6 + i)); }); }
  });
  primeiroPlano(st, t, fase === 'longe' ? 0.6 : 1);
  st.overlay('#ffffff', win(t, L['5c'].inicio - 0.03, L['5c'].inicio, L['5c'].inicio, L['5c'].inicio + 0.12) * 0.4);
} }) };

// =============== CENA 7 — a segunda humilhação ===============
const T_PISA2 = F('7b', 0.16), T_CHAO = F('7b', 0.42), T_INDIG = F('7b', 0.8);
const xFeliz = t => BURACO2 - VEL * (T_PISA2 - t);
export const c9 = { inicio: c8.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const tt = Math.min(t, T_PISA2);       // congela no instante em que ele percebe
  P.reset(); const x = xFeliz(tt); andar(P, tt, x);
  P.boca = 'sorriso'; P.palp = 0.3; P.headTilt = Math.sin(tt * 4.75) * 0.05; P.jump = Math.abs(Math.sin(tt * 9.5)) * 8;
  const congelado = t >= T_PISA2;
  if (t > T_PISA2 - 0.35) { const u = clamp((t - (T_PISA2 - 0.35)) / 0.35); P.walk = null; P.jump = 0; P.pernas = [perna(-22, -10), perna(lerp(60, 30, u), lerp(-60, -16, u), 44, -90, 0.1, 0)]; P.boca = 'sorriso'; }
  const fase = corta(t, [[c9.inicio, 'feliz'], [T_PISA2, 'congela'], [T_CHAO, 'chao'], [T_INDIG, 'indignado']]);
  if (congelado) {   // dentro do congelamento só o rosto reage, bem devagar
    P.pernas = [perna(-22, -10), perna(30, -14, 52, -84, 0.25, 0.35)]; P.lean = -0.05; P.bracos(0.4, 0.3, 0.6, 0.3);
    const r = sstep(T_PISA2 + 0.2, T_PISA2 + 1.2, t); P.palp = 0.3 * (1 - r); P.olhoTam = lerp(1.08, 1.4, r); P.pupila = lerp(1, 0.35, r); P.boca = r > 0.5 ? 'o' : 'sorriso'; P.olhar = [lerp(0.55, 0, r), lerp(0, 0.6, r)]; P.rostoX = lerp(10, 0, r);
  }
  if (fase === 'indignado') { P.exp = 'raiva'; P.boca = 'triste'; P.sobA = [0.8, -0.8]; P.palp = 0.22; P.olhoTam = 1.2; P.pupila = 0.7; P.olhar = [0, 0]; P.rostoX = 0; P.veia = 1; P.vermelho = sstep(T_INDIG, T_INDIG + 0.6, t) * 0.4; P.sob = [6, 6]; P.headTilt = -0.05; }
  if (fase === 'feliz') camMeio(st, x, { z: 2.2 });
  else if (fase === 'congela') camRosto(st, lerp(2.6, 4.2, easeInOut(clamp((t - T_PISA2) / (T_CHAO - T_PISA2)))), { dy: 60 });
  else if (fase === 'chao') st.setCam(BURACO2 + 20, PE - 5, lerp(3.8, 4.4, clamp((t - T_CHAO) / 1.5)));
  else camRosto(st, lerp(4.4, 5.2, clamp((t - T_INDIG) / 1.8)), { dy: 18 });
  cena(st, tt, { cara: fase === 'chao' || fase === 'indignado' ? sstep(T_CHAO + 0.3, T_CHAO + 0.7, t) : 0, moca: { olha: 0 } });
  // luz mais baixa e dourada (cinco minutos depois)
  st.overlay('#ff9a3a', 0.08);
  desenhaP(st, tt, c => {
    balaoNada(c, P, t, sstep(F('7a', 0.72), F('7a', 0.82), t) * (1 - sstep(L['7a'].fim, L['7a'].fim + 0.25, t)));
    if (fase === 'chao') { const g = 0.5 + 0.5 * Math.sin(t * 8); sparkle(c, BURACO2 + 140, PE - 40, 22, '#ffffff', g); sparkle(c, BURACO2 - 60, PE - 30, 14, '#ffffff', 1 - g); }
  });
  if (fase !== 'chao') primeiroPlano(st, tt);
  if (congelado) {
    const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.globalAlpha = fase === 'indignado' ? 0.3 : fase === 'chao' ? 0.4 : 0.75; c.fillRect(0, 0, W, H); c.restore();
    st.overlay('#2a3a5a', 0.12);
    st.overlay('#ffffff', win(t, T_PISA2 - 0.02, T_PISA2, T_PISA2, T_PISA2 + 0.22) * 0.85);
  }
  if (fase === 'indignado') { st.camada(0, c => speedLines(c, 540, 900, 60, 480, 1400, 0.35, T_INDIG, '#ffffff')); st.overlay('#ff2020', 0.08); }
} }) };
