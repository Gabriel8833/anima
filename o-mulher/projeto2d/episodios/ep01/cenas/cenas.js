// O PESO DE SER MULHER — cenas 1 a 7
import { clamp, lerp, sstep, win, easeOut, easeInOut, TAU, rng } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../../../motor/desenho.js';
import { CHAO, MU, escritorio, cozinhaCasa, hallDentro, celularMesa, caderno, fotoSonho, celularOrelha, celularMao, bolsaOmbro, vestido, jaqueta, sapatoSalto, tinta, luz } from '../../../cenarios/mulher.js';
import { PS, banheiro, cozinhaNoite, fundoInsert } from '../../../cenarios/peso.js';
import { QN, quartoNoite, ruaDomingo, praiaSol, cobertaQ } from '../../../cenarios/domingo.js';
import { relogioParede } from '../../../cenarios/infancia.js';
import { mulherM, mulherTeen, mulherMadura, filhoP, pedestre } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const M = mulherM(), TEEN = mulherTeen(), VELHA = mulherMadura(), FOTO_M = mulherM(), FI = filhoP(), HOMEM = pedestre(2);
for (const Q of [M, TEEN, VELHA, FOTO_M, FI, HOMEM]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; return Q; }; }
const ROUPA = M.d.roupa, SOMBRA = M.d.roupaSombra;
QN.colchao = 1545;

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const corta = (t, lista) => { let r = null; for (const [a, v] of lista) if (t >= a) r = v; return r; };
function anda(Q, t, vel = 6) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.18, 0.3, 0.15 - sw * 0.18, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); return Q; }
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
const meio = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function lagrimas(c, Q, t, k) { if (k <= 0.01) return; const [hx, hy] = Q.cabeca(), s = Q.s * (Q.d.cab || 1); for (const sd of [-1, 1]) { const u = ((t * 0.35 + (sd > 0 ? 0.5 : 0)) % 1); c.save(); c.globalAlpha = k * (1 - u * 0.6); ellipse(c, hx + sd * 28 * s, hy + (14 + u * 60) * s, 5 * s, 8 * s, 'rgba(160,210,255,0.9)', { lw: 2 }); c.restore(); } }
const CAMA_Y = QN.colchao - 6;
function noChao(Q, x, t) { base(Q, x, 0, t, 1); Q.y = CHAO + 30 + 140 * Q.s; Q.semSombra = true; Q.pernas = [perna(-56, -150, -70, -222), perna(56, -150, 70, -222)]; return Q; }   // sentada no chão, joelhos dobrados
function deitada(Q, t) { Q.reset(); Q.lean = -Math.PI / 2; Q.x = QN.travX + 296 * Q.s; Q.y = QN.colchao - 52; Q.semSombra = true; Q.semPernas = true; Q.piscar = pisca(t, 5.2); Q.headY = respira(t) * 0.5; Q.ik(1, 40, -170); Q.ik(-1, -30, -160); return Q; }

// =============== CENA 1 — o espelho e as expectativas ===============
const C1 = { olhos: 4.2, idades: L['1b'].inicio, teen: F('1b', 0.0), jovem: F('1b', 0.33), velha: F('1b', 0.66) };
export const c1 = { inicio: 0, fim: L['1c'].inicio - 0.4, criar: st => ({ desenhar(t) {
  let Q = M, idade = 'hoje';
  if (t >= C1.idades) { idade = t < C1.jovem ? 'teen' : t < C1.velha ? 'jovem' : 'velha'; Q = idade === 'teen' ? TEEN : idade === 'velha' ? VELHA : M; }
  base(Q, 540, CHAO - 350, t, 1); Q.olhar = [0, 0]; Q.boca = 'reta'; Q.palp = 0.1;
  if (Q === M) M.coque = false;
  const [hx, hy] = Q.cabeca(), r = 70 * Q.s;
  let mancha = 0;
  if (idade === 'hoje') {
    const u = prog(t, 0, C1.idades);
    if (u < 0.3) { Q.frente = [true, true]; const k = Math.sin(t * 3); maoEm(Q, -1, hx - r * 0.95, hy - r * 0.3 + k * 10); maoEm(Q, 1, hx + r * 0.95, hy - r * 0.2 - k * 10); Q.olhar = [0, -0.3]; }
    else if (u < 0.62) { Q.frente = [false, true]; maoEm(Q, 1, hx + r * 0.5, hy + r * 0.3); Q.olhar = [0.4, 0.2]; Q.rostoX = 6; Q.boca = 'lado'; mancha = 1 - sstep(0.4, 0.6, u); }
    else { Q.ik(-1, -60, -150); Q.ik(1, 60, -150); Q.olhar = [0, 0]; Q.palp = 0.2; Q.exp = 'preocupado'; Q.boca = 'reta'; }
  } else {
    const v = idade === 'teen' ? prog(t, C1.teen, C1.jovem) : idade === 'jovem' ? prog(t, C1.jovem, C1.velha) : prog(t, C1.velha, c1.fim);
    Q.frente = [true, false]; maoEm(Q, -1, hx - r * 0.9, hy - r * 0.2 + Math.sin(t * 4) * 8); Q.ik(1, 50, -150);
    Q.olhar = [0, 0.1]; Q.boca = idade === 'teen' ? 'lado' : 'reta'; Q.exp = idade === 'velha' ? 'preocupado' : 'normal'; Q.palp = 0.15 + 0.1 * v;
  }
  const reflexo = c => { Q.draw(c, t); if (mancha > 0) { const [x, y] = Q.cabeca(); circle(c, x + 34 * Q.s, y + 24 * Q.s, 5, '#d87a7a', { stroke: null, alpha: mancha }); } };
  if (t < C1.olhos) { const u = easeInOut(prog(t, 0, C1.olhos)); st.setCam(lerp(560, hx, u), lerp(1180, hy + 40, u), lerp(1.25, 2.2, u)); }
  else if (t < C1.idades) { const u = easeInOut(prog(t, C1.olhos, C1.idades)); st.setCam(hx, hy - 6, lerp(2.6, 3.6, u)); }
  else st.setCam(hx, hy + 60, 2.1 + 0.15 * Math.sin((t - C1.idades) * 0.8));
  banheiro(st, t, { reflexo, agua: 0 });
} }) };

// =============== CENA 2 — ser tudo ao mesmo tempo ===============
const C2 = { mao: F('1c', 0.45), casa: F('2a', 0.08), cozinha: F('2a', 0.3), filho: F('2a', 0.56), relogio: F('2a', 0.82) };
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'trabalho'], [C2.casa, 'casa'], [C2.cozinha, 'cozinha'], [C2.filho, 'filho'], [C2.relogio, 'relogio']]);
  if (fase === 'trabalho') {   // digitando; o celular vibra; quase levanta a mão para falar e desiste
    const u = prog(t, c2.inicio, C2.casa);
    base(M, 0, 0, t, 1); M.coque = true; sentado(M, 480, MU.seat, CHAO - MU.seat); M.olhar = [1, 0.3]; M.rostoX = 10; M.boca = 'reta';
    const dig = Math.sin(t * 18) * 6; M.frente = [true, true]; maoEm(M, -1, 600, MU.mesa - 20 + dig); maoEm(M, 1, 700, MU.mesa - 20 - dig);
    const vib = t > c2.inicio + 0.6 && t < C2.mao ? Math.sin(t * 60) * 3 : 0;
    if (t > c2.inicio + 1.0 && t < C2.mao - 0.3) { M.olhar = [-0.6, 0.9]; M.rostoX = -6; }
    if (t > C2.mao) { const v = win(t, C2.mao, C2.mao + 0.4, C2.mao + 1.2, C2.mao + 1.8); maoEm(M, 1, lerp(700, 560, v), lerp(MU.mesa - 20, M.y - 380, v)); M.olhar = [-0.2, -0.3]; M.boca = v > 0.5 ? 'o' : 'reta'; if (t > C2.mao + 1.3) { M.boca = 'reta'; M.exp = 'preocupado'; M.olhar = [0.6, 0.5]; } }
    const [hx, hy] = M.cabeca();
    st.setCam(lerp(560, hx + 40, u), hy + 160, lerp(1.6, 1.85, u));
    escritorio(st, t, { k: 0.4, extra: c => M.draw(c, t), mesa: c => { celularMesa(c, 300 + vib, MU.mesa + 2, t > c2.inicio + 0.6 && t < C2.mao + 1 ? 1 : 0, t); M.drawArms(c, t); } });
    return;
  }
  if (fase === 'casa') {   // chega em casa: louça na pia, cesto de roupa; solta o ar
    const u = prog(t, C2.casa, C2.cozinha);
    base(M, lerp(-100, 520, sstep(0, 0.5, u)), CHAO + 40, t, 1); M.coque = true; if (u < 0.5) anda(M, t, 5); M.maoE = bolsaOmbro; M.olhar = [-0.8, -0.1]; M.rostoX = -8;
    if (u > 0.5) { M.olhar = [1, 0.4]; M.rostoX = 10; M.exp = 'preocupado'; M.boca = 'o'; M.headY += 6; }
    st.setCam(lerp(420, 700, u), 1280, lerp(1.2, 1.35, u));
    cozinhaCasa(st, t, { fogo: 0, extra: c => M.draw(c, t) });
    return;
  }
  if (fase === 'cozinha') {   // cozinhando com o celular no ombro, respondendo alguém
    const u = prog(t, C2.cozinha, C2.filho);
    base(M, 820, CHAO + 40, t, 1); M.coque = true; M.maoE = celularOrelha; M.frente = [true, false]; const [hx, hy] = M.cabeca(); maoEm(M, -1, hx - 64, hy + 10);
    const mexe = Math.sin(t * 6); maoEm(M, 1, 900 + mexe * 24, MU.balcao + 20 + Math.cos(t * 6) * 8); M.olhar = [0.2, 0.8]; M.boca = Math.floor(t * 6) % 3 ? 'meia' : 'reta'; M.palp = 0.2;
    st.setCam(lerp(840, hx, u), lerp(1300, hy + 120, u), lerp(1.5, 1.8, u));
    cozinhaCasa(st, t, { fogo: 1, extra: c => { M.draw(c, t); const [mx, my] = M.mao(1); line(c, [[mx, my], [mx + 40, my - 50]], '#a87a4a', 8); } });
    return;
  }
  if (fase === 'filho') {   // ajuda o filho na lição; as coisas dela ficam para depois
    const u = prog(t, C2.filho, C2.relogio);
    base(FI, 0, 0, t, 3); sentado(FI, 420, MU.seat + 40, CHAO - MU.seat - 40); FI.olhar = [0.4, 1]; FI.boca = 'bico'; FI.maoD = (c) => line(c, [[0, 0], [10, -60]], '#f4c430', 6); FI.ik(1, 40, -110); FI.ik(-1, -40, -110);
    base(M, 680, CHAO + 30, t, 1); M.coque = true; M.lean = -0.18; M.olhar = [-0.8, 0.7]; M.rostoX = -10; M.boca = 'meia'; M.frente = [true, false]; maoEm(M, -1, 470, PS.mesa - 10); M.ik(1, 40, -150);
    if (u > 0.5) { M.boca = 'sorriso'; M.sorrisoW = 0.7; FI.exp = 'feliz'; FI.boca = 'sorriso'; }
    const [hx, hy] = M.cabeca();
    st.setCam(lerp(560, 580, u), lerp(1300, 1260, u), lerp(1.35, 1.55, u));
    cozinhaNoite(st, t, { postal: 0, lamp: 1, quente: 0.6, extra: c => { FI.draw(c, t); M.draw(c, t); }, mesa: c => { const y = PS.mesa; rrect(c, 330, y - 6, 220, 16, 3, '#fbf8f0', { lw: 3 }); for (let k = 0; k < 3; k++) line(c, [[345, y + k * 4 - 2], [520, y + k * 4 - 2]], 'rgba(60,60,120,0.3)', 2); rrect(c, 820, y - 40, 160, 40, 6, '#5a7a9a', { lw: 3 }); rrect(c, 830, y - 70, 140, 30, 6, '#c86a5a', { lw: 3 }); FI.drawArms(c, t); M.drawArms(c, t); } });
    return;
  }
  // o relógio correndo
  const u = prog(t, C2.relogio, c2.fim), min = 30 + u * 300; st.setCam(540, 960, 1);
  const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#3a3e58'], [1, '#2a2e44']]); relogioParede(c, 540, 900, 19 + Math.floor(min / 60), min % 60, lerp(260, 300, u)); tinta(st, '#8a90c0', 0.2);
} }) };

// =============== CENA 3 — o medo que acompanha ===============
const C3 = { olha: F('3a', 0.35), homem: F('3a', 0.55), aperta: L['3b'].inicio, porta: F('3b', 0.32), roupa: F('3b', 0.62) };
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  if (t < C3.porta) {
    const u = prog(t, c3.inicio, C3.porta), rapida = t > C3.aperta ? 1 : 0;
    const x = 300 + (t - c3.inicio) * 110 + Math.max(0, t - C3.aperta) * 90;
    base(M, x, CHAO - 40, t, 1); M.coque = false; anda(M, t, rapida ? 8 : 5.5); M.maoE = bolsaOmbro; M.frente = [true, false]; maoEm(M, -1, x - 20, M.y - 150); M.olhar = [1, 0.1]; M.rostoX = 10; M.boca = 'reta';
    const olhando = win(t, C3.olha, C3.olha + 0.3, C3.olha + 1.3, C3.olha + 1.6) + win(t, C3.aperta + 1.5, C3.aperta + 1.8, C3.aperta + 2.6, C3.aperta + 2.9);
    if (olhando > 0.3) { M.olhar = [-1, 0]; M.rostoX = -14; M.headTilt = -0.06; M.exp = 'preocupado'; }
    if (t > C3.aperta) { M.maoD = celularMao(1); M.ik(1, 40, -190); M.exp = 'preocupado'; M.boca = 'reta'; }
    base(HOMEM, x - 640 + Math.max(0, t - C3.homem) * 30, CHAO - 120, t, 4); HOMEM.s *= 0.8; anda(HOMEM, t, 5); HOMEM.alpha = sstep(C3.homem, C3.homem + 0.8, t); HOMEM.olhar = [1, 0.3]; HOMEM.boca = 'reta';
    const [hx, hy] = M.cabeca();
    st.setCam(hx - lerp(60, 260, sstep(C3.homem - 0.5, C3.homem + 1, t)), hy + 220, lerp(1.45, 1.3, u));
    ruaDomingo(st, t, { k: 1, acende: 1, extra: c => { HOMEM.draw(c, t); M.draw(c, t); } });
    tinta(st, '#3a3a6a', 0.25);
    return;
  }
  if (t < C3.roupa) {   // tranca a porta e solta o ar, encostada
    const u = prog(t, C3.porta, C3.roupa);
    base(M, MU.porta - 20, CHAO + 30, t, 1); M.maoE = bolsaOmbro;
    if (u < 0.4) { M.olhar = [1, 0]; M.rostoX = 12; M.exp = 'preocupado'; M.frente = [false, true]; maoEm(M, 1, MU.porta + 140 - 40, CHAO - 280 - 50); }
    else { const v = prog(u, 0.4, 1); M.exp = 'fechado'; M.boca = v < 0.5 ? 'o' : 'reta'; M.headTilt = 0.1; M.headY -= 8 * Math.sin(v * Math.PI); M.ik(1, 60, -150); M.lean = -0.04; }
    const [hx, hy] = M.cabeca();
    st.setCam(lerp(hx + 80, hx, u), hy + 80, lerp(1.9, 2.3, u));
    hallDentro(st, t, { tranca: sstep(0.1, 0.35, u), extra: c => M.draw(c, t) });
    return;
  }
  // diante do espelho do quarto, segura um vestido, hesita e troca pela jaqueta
  const u = prog(t, C3.roupa, c3.fim);
  base(M, 560, CHAO + 30, t, 1); M.coque = false; M.frente = [true, true]; maoEm(M, -1, 500, M.y - 190); maoEm(M, 1, 620, M.y - 190);
  M.olhar = [0, 0.6]; M.boca = 'lado'; if (u > 0.4) { M.exp = 'preocupado'; M.boca = 'reta'; M.olhar = [0.6, 0.2]; }
  const troca = sstep(0.55, 0.8, u);
  const [hx, hy] = M.cabeca();
  st.setCam(560, hy + 160, lerp(1.6, 1.8, u));
  quartoNoite(st, t, { k: 0.95, tv: 0, abajur: 0.8, celular: false, extra: c => { M.draw(c, t); const [mx, my] = meio(M.mao(-1), M.mao(1)); if (troca < 0.5) vestido(c, mx, my + 190, 1, '#c84a5a'); else jaqueta(c, mx, my + 190, 1); M.drawArms(c, t); } });
} }) };

// =============== CENA 4 — os sonhos adiados ===============
const C4 = { foto: c3.fim + 0.2, rosto: F('4a', 0.62), caderno: L['4b'].inicio - 0.3, fecha: F('4b', 0.45), teto: F('4b', 0.7) };
const fotoMaoM = (c, side) => { c.save(); c.translate(side * 10, -50); rrect(c, -46, -36, 92, 70, 3, '#fbf8f0', { lw: 3 }); rrect(c, -38, -28, 76, 46, 1, '#f8b88a', { stroke: null }); circle(c, -20, -16, 8, '#e2473a', { stroke: null }); c.restore(); };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  if (t < C4.rosto) {   // a foto em tela cheia: ela sorrindo no lugar que sempre quis conhecer
    const u = prog(t, C4.foto, C4.rosto); st.setCam(540, 960, 1);
    quartoNoite(st, t, { k: 0.5, tv: 0, abajur: 0.6, desf: 3 });
    const c = st.c; c.save(); c.globalAlpha = 0.5; c.fillStyle = '#0a0812'; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.translate(540, 900); c.rotate(0.03); c.scale(lerp(1, 1.08, u), lerp(1, 1.08, u));
    fotoSonho(c, -320, -420, 640, 780, t, cc => { base(FOTO_M, 0, 470, t, 0); FOTO_M.s = 1.5; FOTO_M.boca = 'aberta'; FOTO_M.exp = 'feliz'; FOTO_M.bracos(2.3, 0.2, 2.3, 0.2); FOTO_M.vento = 0.8; FOTO_M.d.roupa = '#e8a040'; FOTO_M.d.roupaSombra = '#c88020'; FOTO_M.draw(cc, t); });
    // o dedo passando pela foto
    const d = sstep(0.4, 0.95, u); ellipse(c, lerp(-200, 120, d), lerp(200, 120, d), 40, 50, '#fbf7ef', { lw: 5, alpha: sstep(0.3, 0.45, u) });
    c.restore(); return;
  }
  if (t >= C4.caderno && t < C4.teto) {   // o caderno de planos (visto de cima): fecha
    const u = prog(t, C4.caderno, C4.teto); st.setCam(540, 960, 1);
    const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#c8c4d8'], [1, '#a8a4c0']]); for (let k = 0; k < 6; k++) line(c, [[0, 300 + k * 260], [W, 340 + k * 260]], 'rgba(120,110,150,0.25)', 6);
    caderno(c, 540, 960, 2.4 + 0.15 * u, t < C4.fecha ? 1 : 0);
    const m = t < C4.fecha ? [lerp(820, 700, u * 2), 1100] : [700, 1060]; ellipse(c, m[0], m[1], 60, 76, '#fbf7ef', { lw: 6 });
    tinta(st, '#8a7ab0', 0.18); return;
  }
  base(M, 0, 0, t, 1); sentado(M, 560, CAMA_Y, CHAO + 10 - CAMA_Y); M.coque = false; M.ik(-1, -40, -160); M.ik(1, 40, -170); M.maoD = fotoMaoM;
  const [hx, hy] = M.cabeca();
  if (t < C4.caderno) { const u = prog(t, C4.rosto, C4.caderno); M.olhar = [0, 0.9]; M.boca = 'sorriso'; M.sorrisoW = 0.5; M.palp = 0.25; M.mareja = 0.25 * u; st.setCam(hx, hy + 40, lerp(2.3, 2.6, u)); }
  else { const u = prog(t, C4.teto, c4.fim); M.maoD = null; M.olhar = [0.2, -1]; M.rostoX = 4; M.headTilt = 0.06; M.boca = 'reta'; M.palp = 0.1; M.mareja = 0.3; M.headY -= 8; st.setCam(hx, lerp(hy + 60, hy, u), lerp(2.0, 2.3, u)); }
  quartoNoite(st, t, { k: 0.5, tv: 0, abajur: 0.6, celular: false, extra: c => M.draw(c, t) });
} }) };

// =============== CENA 5 — o cansaço invisível ===============
const C5 = { sapato: c4.fim + 0.2, solta: F('5a', 0.55), chora: L['5b'].inicio - 0.2, limpa: F('5b', 0.75), cel: L['5c'].inicio - 0.3, deita: F('5c', 0.5) };
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const sol = 1 - sstep(c5.inicio, c5.fim, t);
  if (t < C5.deita) {
    noChao(M, 560, t); M.coque = t < C5.solta + 0.3; M.palp = 0.3; M.boca = 'reta'; M.exp = 'normal'; M.olhar = [0, 0.4];
    let tiraSapato = 0;
    if (t < C5.solta) { tiraSapato = sstep(C5.sapato, C5.sapato + 1.2, t); M.frente = [true, true]; maoEm(M, -1, lerp(M.x - 80, M.x - 140, tiraSapato), M.y - 150 * M.s - 10); M.olhar = [-0.5, 0.9]; M.ik(1, 70, -220); }
    else if (t < C5.chora) { const v = prog(t, C5.solta, C5.chora), [hx, hy] = M.cabeca(); M.frente = [true, true]; maoEm(M, -1, hx - 50, lerp(hy - 80, hy + 20, v)); maoEm(M, 1, hx + 50, lerp(hy - 80, hy + 20, v)); M.exp = 'fechado'; M.grisalho = 0; }
    else if (t < C5.cel) { const v = prog(t, C5.chora, C5.cel); M.exp = 'preocupado'; M.boca = 'tremendo'; M.palp = 0.35; M.mareja = 1; M.olhar = [0, 0.6]; M.headY += 8;
      if (t > C5.limpa) { const [hx, hy] = M.cabeca(); M.frente = [false, true]; maoEm(M, 1, hx + 30 - Math.sin(t * 5) * 14, hy + 10); M.boca = 'reta'; } else M.ik(1, 70, -220); M.ik(-1, -70, -220); }
    else { const v = prog(t, C5.cel, C5.deita); M.maoD = celularMao(1); M.ik(1, 20, -230); M.ik(-1, -70, -220); M.olhar = [0, 1]; M.mareja = 0.5; M.palp = 0.3; M.exp = 'preocupado'; M.boca = 'reta'; }
    const [hx, hy] = M.cabeca();
    if (t < C5.chora) st.setCam(lerp(600, hx, prog(t, c5.inicio, C5.chora)), lerp(1450, hy + 120, prog(t, c5.inicio, C5.chora)), lerp(1.4, 2.1, easeInOut(prog(t, c5.inicio, C5.chora))));
    else st.setCam(hx, hy + 50, lerp(2.4, 2.7, prog(t, C5.chora, C5.deita)));
    quartoNoite(st, t, { k: lerp(0.05, 0.4, 1 - sol), tv: 0, abajur: 0, celular: false, mochila: 0, extra: c => { M.draw(c, t); sapatoSalto(c, M.x - 90 - tiraSapato * 120, CHAO + 40, 1.1, -0.3); sapatoSalto(c, M.x + 120 + tiraSapato * 30, CHAO + 50, 1.1, 0.2); lagrimas(c, M, t, t > C5.chora + 0.4 && t < C5.cel + 1 ? 1 : 0); } });
    if (t > C5.cel) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy + 40, 280, '#8ab0ff', 0.4); c.restore(); });
    tinta(st, '#ffb070', 0.25 * sol, 'soft-light');
    return;
  }
  // deitada na cama, olhando a janela enquanto a luz do fim da tarde desaparece
  const u = prog(t, C5.deita, c5.fim);
  deitada(M, t); M.olhar = [0.2, 1]; M.rostoX = 0; M.palp = 0.35; M.boca = 'reta'; M.mareja = 0.3; M.coque = false;
  const [hx, hy] = M.cabeca();
  st.setCam(lerp(hx + 150, hx + 320, u), lerp(hy - 20, hy - 140, u), lerp(1.35, 1.1, easeInOut(u)));
  quartoNoite(st, t, { k: lerp(0.15, 0.9, u), tv: 0, abajur: 0, celular: false, mochila: 0, extra: c => { M.draw(c, t); cobertaQ(c, QN.travX + 160); } });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, QN.jan, QN.janY + 300, 700, '#ffa860', 0.4 * (1 - u)); c.restore(); });
} }) };

// =============== CENA 6 — ela também merece viver: a praia ao amanhecer ===============
const C6 = { close: L['6b'].inicio, longe: L['6c'].inicio - 0.2 };
export const c6 = { inicio: c5.fim, fim: T.final, criar: st => ({ desenhar(t) {
  const u = prog(t, c6.inicio, c6.fim), tw = t - c6.inicio;
  base(M, 200 + tw * 46, 1700, t, 1); M.coque = false; M.vento = 1; M.d.roupa = '#efe6d6'; M.d.roupaSombra = '#d8ccb8'; anda(M, t, 4.2); M.olhar = [1, -0.1]; M.rostoX = 10; M.boca = 'sorriso'; M.sorrisoW = 0.6; M.blush = 0.32;
  if (t > C6.close && t < C6.longe + 2) { M.exp = 'fechado'; M.headTilt = -0.1; M.olhar = [0.3, -0.6]; M.boca = 'sorriso'; M.sorrisoW = 1.0; M.bracos(0.5, 0.2, 0.5, 0.2); M.walk = null; M.x = 200 + (C6.close - c6.inicio) * 46; }
  const [hx, hy] = M.cabeca();
  if (t < C6.close) st.setCam(lerp(hx + 40, hx + 80, u), hy + 180, lerp(1.5, 1.6, prog(t, c6.inicio, C6.close)));
  else if (t < C6.longe) st.setCam(hx + 10, hy + 40, lerp(2.3, 2.6, prog(t, C6.close, C6.longe)));
  else { const v = easeInOut(prog(t, C6.longe, c6.fim)); st.setCam(lerp(hx + 10, 540, v), lerp(hy + 40, 1150, v), lerp(2.6, 0.85, v)); }
  praiaSol(st, t, { extra: c => M.draw(c, t) });
  tinta(st, '#ffd8b0', 0.15, 'soft-light');
  luz(st, 540, 1150, 900, '#ffd090', 0.25);
} }) };

// =============== CENA 7 — tela escura com a frase final ===============
export const c7 = { inicio: T.final, fim: T.duracao + 0.1, criar: st => ({ desenhar(t) {
  const c = st.c; c.fillStyle = '#070608'; c.fillRect(0, 0, W, H);
  const fim = 1 - sstep(T.duracao - 0.9, T.duracao - 0.1, t);
  st.text('Ela não precisa ser forte', 540, 900, { size: 66, weight: 700, fill: '#f4efe6', stroke: null, shadow: false, alpha: sstep(T.final + 0.5, T.final + 1.6, t) * fim });
  st.text('o tempo inteiro.', 540, 990, { size: 66, weight: 700, fill: '#f4c46a', stroke: null, shadow: false, alpha: sstep(T.final + 1.1, T.final + 2.2, t) * fim });
} }) };
