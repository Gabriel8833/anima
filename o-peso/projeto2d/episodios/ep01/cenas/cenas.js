// O PESO DE SER HOMEM — cenas 1 a 8
import { clamp, lerp, sstep, win, easeOut, easeInOut, TAU, rng } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../../../motor/desenho.js';
import { CHAO, PS, cozinhaNoite, loja, onibus, bancoOnibus, portaCasa, banheiro, praca, bancoPraca, boleto, calculadora, nota, envelope, xicara, consoleVG, cadernos, fundoInsert, maosCalejadas, tenisGasto, carteiraFoto, tinta, luz } from '../../../cenarios/peso.js';
import { QN, quartoNoite, fotoMini } from '../../../cenarios/domingo.js';
import { SL, salaEla } from '../../../cenarios/ela.js';
import { paiP, paiJovem, filhoP, pedestre, criancaD, maeH } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const P = paiP(), JV = paiJovem(), FI = filhoP(), FOTO_FI = filhoP(), MAE = maeH();
const PAS = [pedestre(0), pedestre(1), pedestre(2), pedestre(3), pedestre(4)], KS = [criancaD(0), criancaD(1), criancaD(3)];
for (const Q of [P, JV, FI, FOTO_FI, MAE, ...PAS, ...KS]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; return Q; }; }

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
// o pai cansado: olhar baixo, pálpebra pesada
function cansado(Q, t) { Q.palp = 0.3; Q.exp = 'preocupado'; Q.boca = 'reta'; Q.headY += 4; }
QN.colchao = 1545;   // cama mais baixa, na altura do joelho dele
const CAMA_Y = QN.colchao - 6;
function naCama(Q, x, t, o = 0) { base(Q, 0, 0, t, o); sentado(Q, x, CAMA_Y, CHAO + 10 - CAMA_Y); Q.headY = respira(t + o); return Q; }
function maoNaCabeca(Q, intens = 1) { const [hx, hy] = Q.cabeca(), r = 70 * Q.s; Q.frente = [true, true]; maoEm(Q, -1, hx - r * 0.75, lerp(Q.y - 150 * Q.s, hy - r * 0.3, intens)); maoEm(Q, 1, hx + r * 0.75, lerp(Q.y - 150 * Q.s, hy - r * 0.3, intens)); }

// ---------- a foto antiga: ele jovem, sorrindo, de mochila, na frente das montanhas ----------
function fotoJovem(c, x, y, w, h, t) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, [[0, '#7ab8e8'], [0.7, '#e8f0f4'], [1, '#f4e0b0']]);
  poly(c, [[x, y + h * 0.75], [x + w * 0.28, y + h * 0.35], [x + w * 0.5, y + h * 0.62], [x + w * 0.75, y + h * 0.3], [x + w, y + h * 0.65], [x + w, y + h], [x, y + h]], '#7a8ab0', { stroke: null });
  poly(c, [[x + w * 0.2, y + h * 0.43], [x + w * 0.28, y + h * 0.35], [x + w * 0.36, y + h * 0.44]], '#fbf8f0', { stroke: null });
  rrect(c, x, y + h * 0.8, w, h * 0.2, 0, '#6aa85a', { stroke: null });
  const k = w / 640; base(JV, 0, 0, t, 0); JV.x = x + w * 0.5; JV.y = y + h * 1.06; JV.s = 1.55 * k; JV.boca = 'aberta'; JV.exp = 'feliz'; JV.bracos(2.4, 0.2, 2.4, 0.2); JV.headTilt = 0.08; JV.piscar = 0;
  c.save(); c.translate(JV.x, JV.y - 230 * JV.s); rrect(c, -100 * JV.s, -10 * JV.s, 200 * JV.s, 160 * JV.s, 30 * JV.s, '#2a6a8a', { lw: 4 }); c.restore();
  JV.draw(c, t);
  c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.5; c.fillStyle = '#ffb060'; c.fillRect(x, y, w, h); c.restore();
  rrect(c, x, y, w, h, 4, null, { stroke: '#fbf8f0', lw: 26 });
}
const fotoMao = (c, side) => { c.save(); c.translate(side * 10, -50); c.rotate(-0.1 * side); rrect(c, -46, -36, 92, 70, 3, '#fbf8f0', { lw: 3 }); rrect(c, -38, -28, 76, 46, 1, '#8ab8e0', { stroke: null }); poly(c, [[-38, 18], [-10, -10], [10, 6], [38, -14], [38, 18]], '#7a8ab0', { stroke: null }); c.restore(); };

// =============== CENA 1 — os sonhos que ficaram para trás ===============
const C1 = { foto: 3.4, rosto: 6.0, contas: 7.5 };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  if (t < C1.contas) {
    naCama(P, 520, t, 2); P.olhar = [0.1, 0.9]; P.boca = 'reta'; P.palp = 0.2; P.headTilt = 0.05; P.maoD = fotoMao; P.maoE = null;
    P.ik(1, 20, -200); P.ik(-1, -14, -190);
    if (t >= C1.foto && t < C1.rosto) {   // a foto em tela cheia
      const u = prog(t, C1.foto, C1.rosto);
      st.setCam(540, 960, 1); quartoNoite(st, t, { k: 1, tv: 0, abajur: 0.5, desf: 3, extra: c => P.draw(c, t) });
      const c = st.c; c.save(); c.globalAlpha = 0.55; c.fillStyle = '#05060e'; c.fillRect(0, 0, W, H); c.restore();
      c.save(); c.translate(540, 900); c.rotate(-0.04 + u * 0.02); c.scale(lerp(1, 1.08, u), lerp(1, 1.08, u)); fotoJovem(c, -320, -420, 640, 760, t); c.restore();
      return;
    }
    const [hx, hy] = P.cabeca();
    if (t < C1.foto) { const u = easeInOut(prog(t, 0, C1.foto)); st.setCam(lerp(620, hx + 20, u), lerp(1250, hy + 120, u), lerp(1.05, 1.7, u)); }
    else { const u = prog(t, C1.rosto, C1.contas); if (u < 0.45) { P.boca = 'sorriso'; P.sorrisoW = 0.5; } else { P.olhar = [0, 1]; P.palp = 0.45; P.headY += 14 * sstep(0.45, 0.9, u); P.headTilt = -0.06; P.exp = 'preocupado'; } st.setCam(hx + 10, hy + 40, lerp(2.3, 2.6, u)); }
    quartoNoite(st, t, { k: 1, tv: 0, abajur: 0.5, hora: [23, 10], extra: c => P.draw(c, t) });
    st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; const [hx, hy] = P.cabeca(); glow(c, hx, hy, 300, '#ffc880', 0.25); c.restore(); });
    return;
  }
  // anos depois: a mesa da cozinha cheia de contas
  const u = prog(t, C1.contas, c1.fim);
  base(P, 0, 0, t, 2); sentado(P, 540, PS.seat, CHAO - PS.seat); cansado(P, t); P.olhar = [0, 1]; maoNaCabeca(P, 0.85);
  const [hx, hy] = P.cabeca(); st.setCam(540, lerp(hy + 150, hy + 110, u), lerp(1.55, 1.75, u));
  cozinhaNoite(st, t, { extra: c => P.draw(c, t), mesa: c => { const y = PS.mesa; for (const [x, r] of [[300, -0.2], [420, 0.1], [700, 0.15], [800, -0.1], [600, 0.3], [250, 0.4]]) boleto(c, x, y + 4, r, 0.9); calculadora(c, 860, y + 10, 0.9); xicara(c, 200, y + 14, 0.9); P.drawArms(c, t); } });
} }) };

// =============== CENA 2 — as escolhas ===============
const C2 = { solta: F('2a', 0.48), escolar: F('2a', 0.62), aluguel: L['2b'].inicio - 0.3, postal: F('2b', 0.05), envelope: F('2b', 0.5), onibus: L['2c'].inicio - 0.3, porta: F('2c', 0.62) };
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'loja'], [C2.aluguel, 'aluguel'], [C2.onibus, 'onibus'], [C2.porta, 'porta']]);
  if (fase === 'loja') {
    const u = prog(t, c2.inicio, C2.aluguel);
    if (t < C2.escolar) {   // segura a caixa do videogame, olha, suspira e devolve
      base(P, 300, CHAO, t, 2); P.olhar = [0, 1]; P.rostoX = 2; P.boca = 'sorriso'; P.sorrisoW = 0.5; P.palp = 0.15;
      const solta = sstep(C2.solta - 0.2, C2.solta + 0.5, t), alvo = meio([P.x, P.y - 150 * P.s], [P.x - 120, P.y - 330], solta);
      P.frente = [true, true]; maoEm(P, -1, alvo[0] - 70, alvo[1]); maoEm(P, 1, alvo[0] + 70, alvo[1]);
      if (t > C2.solta - 0.6) { P.boca = 'reta'; P.exp = 'preocupado'; P.olhar = [-0.3, 0.6]; }
      const box = c => consoleVG(c, alvo[0], alvo[1] + 40, 0.55);
      const [hx, hy] = P.cabeca();
      st.setCam(lerp(hx, hx - 40, u * 2), hy + 140, lerp(1.9, 2.1, u));
      loja(st, t, { extra: c => { if (solta >= 1) consoleVG(c, P.x - 120, P.y - 290, 0.55); P.draw(c, t); if (solta < 1) box(c); P.drawArms(c, t); } });
      return;
    }
    // vai para o material escolar e pega os cadernos para o filho
    const v = prog(t, C2.escolar, C2.aluguel), x = lerp(500, 1150, sstep(0, 0.45, v));
    base(P, x, CHAO, t, 2); if (v < 0.45) anda(P, t, 6); P.olhar = [1, -0.2]; P.boca = 'reta'; P.palp = 0.2;
    if (v > 0.5) { const p = meio([P.x + 140, P.y - 300], [P.x, P.y - 160 * P.s], sstep(0.5, 0.75, v)); P.frente = [true, true]; maoEm(P, -1, p[0] - 60, p[1]); maoEm(P, 1, p[0] + 60, p[1]); P.olhar = [0, 0.8]; if (v > 0.8) { P.boca = 'sorriso'; P.sorrisoW = 0.6; } }
    const [hx, hy] = P.cabeca();
    st.setCam(lerp(hx - 60, hx, v), hy + 160, lerp(1.6, 1.85, v));
    loja(st, t, { extra: c => { P.draw(c, t); if (v > 0.5) { const [mx, my] = meio(P.mao(-1), P.mao(1)); cadernos(c, mx, my + 20, 0.7); P.drawArms(c, t); } } });
    return;
  }
  if (fase === 'aluguel') {   // olha o cartão-postal da praia; depois põe o dinheiro do aluguel no envelope
    const u = prog(t, C2.aluguel, C2.onibus);
    base(P, 0, 0, t, 2); sentado(P, 540, PS.seat, CHAO - PS.seat); P.palp = 0.2; P.boca = 'reta';
    P.ik(-1, -60, -110); P.ik(1, 60, -110);
    const [hx, hy] = P.cabeca();
    if (t < C2.envelope) { P.olhar = [1, -0.9]; P.rostoX = 12; P.headTilt = 0.08; const v = prog(t, C2.postal, C2.envelope); if (v > 0.5) { P.boca = 'sorriso'; P.sorrisoW = 0.4; }
      st.setCam(lerp(860, 700, v), lerp(830, hy - 20, easeInOut(v)), lerp(2.6, 1.9, easeInOut(v))); }
    else { const v = prog(t, C2.envelope, C2.onibus); P.olhar = [0, 1]; P.exp = 'preocupado'; P.palp = 0.35; const k = (t * 2.2) % 1; maoEm(P, 1, lerp(700, 560, k), PS.mesa - 20 - Math.sin(k * Math.PI) * 30); maoEm(P, -1, 470, PS.mesa - 10);
      st.setCam(540, lerp(hy + 150, hy + 120, v), lerp(1.8, 2.0, v)); }
    cozinhaNoite(st, t, { extra: c => P.draw(c, t), mesa: c => { const y = PS.mesa; envelope(c, 520, y + 8, 0.8, 1); for (let k = 0; k < 3; k++) nota(c, 720 + k * 14, y + 4 - k * 6, 0.1 * k, 0.9); if (t > C2.envelope) { const [mx, my] = P.mao(1); nota(c, mx, my + 10, -0.2, 0.8); } boleto(c, 300, y + 4, -0.2, 0.9); P.drawArms(c, t); } });
    return;
  }
  if (fase === 'onibus') {   // ônibus lotado: exausto, olhando a cidade passar
    const u = prog(t, C2.onibus, C2.porta);
    base(P, 0, 0, t, 2); sentado(P, 540, CHAO - 128, 128); cansado(P, t); P.olhar = [-1, -0.2]; P.rostoX = -12; P.headTilt = -0.12 + Math.sin(t * 3) * 0.015; P.palp = 0.4; P.ik(-1, -40, -130); P.ik(1, 30, -140);
    P.maoD = (c, s) => { rrect(c, -30, -10, 60, 40, 10, '#3a3a44', { lw: 3 }); };
    const ps = [[180, 0], [880, 1], [1160, 3]];
    for (const [x, i] of ps) { const Q = PAS[i]; base(Q, x, CHAO + 30, t + i, i); Q.olhar = [i % 2 ? -1 : 1, 0.3]; Q.boca = 'reta'; Q.palp = 0.3; Q.ik(1, 40, -400); Q.lean = Math.sin(t * 2.2 + i) * 0.03; }
    const [hx, hy] = P.cabeca();
    st.setCam(lerp(560, hx, u), lerp(1300, hy + 60, easeInOut(u)), lerp(1.25, 2.0, easeInOut(u)));
    onibus(st, t, { extra: c => { bancoOnibus(c, 540, CHAO - 90, 1.1); P.draw(c, t); for (const [x, i] of ps) PAS[i].draw(c, t); } });
    st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; const f = (t * 0.9) % 1; glow(c, lerp(1300, -200, f), hy, 260, '#ffc070', 0.35 * Math.sin(f * Math.PI)); c.restore(); });
    return;
  }
  // chega em casa: caminha cansado até a porta e abre; a luz quente escapa
  const u = prog(t, C2.porta, c2.fim);
  base(P, lerp(260, 560, sstep(0, 0.55, u)), CHAO + 20, t, 2); if (u < 0.55) anda(P, t, 4.2); cansado(P, t); P.olhar = [0.6, 0.6];
  P.maoE = (c, s) => { c.save(); c.translate(-20, 10); rrect(c, -40, 0, 80, 100, 18, '#3a4a5a', { lw: 4 }); c.restore(); };
  const abre = sstep(0.6, 0.95, u); if (u > 0.55) { P.frente = [false, true]; maoEm(P, 1, PS.porta - 130 + 230 * (1 - abre * 0.82) - 26, CHAO - 260); P.olhar = [1, 0]; P.boca = 'reta'; }
  const [hx, hy] = P.cabeca();
  st.setCam(lerp(420, 560, u), lerp(1350, 1300, u), lerp(1.2, 1.35, u));
  portaCasa(st, t, { abre, extra: c => P.draw(c, t) });
} }) };

// =============== CENA 3 — as contas antes de dormir ===============
const C3 = { cel: F('3a', 0.18), relogio: F('3a', 0.42), angustia: F('3a', 0.55), sorri: F('3a', 0.74) };
function telaNotificacoes(st, t, k) {
  const c = st.c, sw = 560, sh = 1040, x = (W - sw) / 2, y = 380 + Math.sin(t * 0.8) * 6;
  c.save(); c.globalAlpha = 0.6; c.fillStyle = '#05060e'; c.fillRect(0, 0, W, H); c.restore();
  rrect(c, x - 20, y - 20, sw + 40, sh + 40, 56, '#14141a', { lw: 6 }); c.save(); c.beginPath(); c.roundRect(x, y, sw, sh, 38); c.clip(); vgrad(c, x, y, sw, sh, [[0, '#1a1e34'], [1, '#2a2440']]);
  const n = Math.min(6, Math.floor(prog(t, C3.cel, C3.relogio) * 7.5));
  for (let i = 0; i < n; i++) { const yy = y + 80 + i * 150, a = sstep(0, 0.25, prog(t, C3.cel + i * 0.45, C3.cel + i * 0.45 + 0.4)); c.save(); c.globalAlpha = a; c.translate((1 - a) * 60, 0); rrect(c, x + 26, yy, sw - 52, 126, 22, 'rgba(240,240,250,0.92)', { stroke: null }); rrect(c, x + 46, yy + 24, 76, 76, 18, ['#e2473a', '#f08a3a', '#3a8ad8', '#e2473a', '#35a868', '#8a5cc7'][i], { stroke: null }); envelopeIcone(c, x + 84, yy + 62); for (let q = 0; q < 2; q++) rrect(c, x + 142, yy + 34 + q * 34, q ? 200 : 300, 18, 9, 'rgba(60,60,80,0.35)', { stroke: null }); circle(c, x + sw - 60, yy + 30, 12, '#e2473a', { stroke: null }); c.restore(); }
  c.restore();
  const g = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 900); g.addColorStop(0, 'rgba(130,160,230,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function envelopeIcone(c, x, y) { rrect(c, x - 24, y - 16, 48, 32, 4, '#fbf8f0', { stroke: null }); line(c, [[x - 24, y - 16], [x, y + 2], [x + 24, y - 16]], 'rgba(0,0,0,0.4)', 3); }
const celularMao = (c, side) => { c.save(); c.translate(side * 6, -40); rrect(c, -30, -54, 60, 108, 10, '#16161c', { lw: 4 }); rrect(c, -24, -46, 48, 90, 4, '#8ab0e8', { stroke: null }); c.restore(); };
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  if (t >= C3.cel && t < C3.relogio) { st.setCam(540, 960, 1); quartoNoite(st, t, { k: 1, tv: 0, abajur: 0.15, desf: 3 }); telaNotificacoes(st, t); return; }
  if (t >= C3.relogio && t < C3.angustia) {   // o relógio correndo
    const u = prog(t, C3.relogio, C3.angustia), min = 10 + u * 200;
    st.setCam(QN.relX, QN.relY, 3.2); quartoNoite(st, t, { k: 1, tv: 0, abajur: 0.15, hora: [23 + Math.floor(min / 60), min % 60] }); return;
  }
  naCama(P, 560, t, 2); const [hx, hy] = P.cabeca();
  if (t < C3.cel) { const u = prog(t, c3.inicio, C3.cel); cansado(P, t); P.olhar = [0, 1]; maoNaCabeca(P, 1); P.headY += 10; st.setCam(lerp(640, hx, u), lerp(1250, hy + 120, u), lerp(1.15, 1.6, easeInOut(u))); }
  else if (t < C3.sorri) { const u = prog(t, C3.angustia, C3.sorri); P.exp = 'preocupado'; P.boca = 'tremendo'; P.palp = 0.15; P.olhar = [0, 0.6]; P.mareja = 0.4 * u; P.maoD = celularMao; P.ik(1, 30, -220); P.ik(-1, -20, -180); st.setCam(hx + 10, hy + 50, lerp(2.2, 2.6, u)); }
  else { const u = prog(t, C3.sorri, c3.fim); P.exp = 'preocupado'; P.boca = 'forcado'; P.sorrisoW = 0.55; P.palp = 0.25; P.olhar = [-0.4, 0]; P.rostoX = -6; P.mareja = 0.35; P.ik(1, 40, -150); P.ik(-1, -40, -150); st.setCam(hx, hy + 40, lerp(2.6, 2.8, u)); }
  quartoNoite(st, t, { k: 1, tv: 0, abajur: 0.15, hora: [1, 40], extra: c => P.draw(c, t) });
  if (t > C3.angustia) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 30, hy + 60, 260, '#8ab0ff', 0.45); c.restore(); });
} }) };

// =============== CENA 4 — o espelho do banheiro ===============
const C4 = { lava: L['4a'].inicio + 0.2, respira: F('4a', 0.55), olha: L['4b'].inicio - 0.1, firme: F('4b', 0.5) };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const u = prog(t, c4.inicio, c4.fim);
  // o reflexo (de frente, dentro do espelho)
  base(P, 540, CHAO - 250, t, 2); P.s = 0.95; cansado(P, t); P.olhar = [0, 0.2];
  const lav = t < C4.respira ? win(t, C4.lava, C4.lava + 0.35, C4.respira - 0.6, C4.respira - 0.2) : 0, ciclo = Math.sin((t - C4.lava) * 4);
  const [hx, hy] = P.cabeca();
  if (lav > 0) { P.frente = [true, true]; P.exp = 'fechado'; maoEm(P, -1, hx - 30, lerp(P.y - 150, hy + 20 + ciclo * 14, lav)); maoEm(P, 1, hx + 30, lerp(P.y - 150, hy + 20 + ciclo * 14, lav)); }
  else { P.ik(-1, -70, -150); P.ik(1, 70, -150); }
  if (t >= C4.respira && t < C4.olha) { const v = prog(t, C4.respira, C4.olha); P.exp = 'fechado'; P.boca = 'o'; P.headY -= 10 * Math.sin(v * Math.PI); P.headTilt = -0.05 * Math.sin(v * Math.PI); }
  if (t >= C4.olha) { P.exp = 'preocupado'; P.palp = 0.15; P.olhar = [0, 0]; P.boca = 'reta'; P.mareja = 0.25; if (t > C4.firme) { P.exp = 'normal'; P.palp = 0.1; P.mareja = 0; P.sob = [2, 2]; } }
  const molhado = sstep(C4.lava, C4.respira, t);
  const reflexo = c => { P.draw(c, t); if (molhado > 0) for (let i = 0; i < 5; i++) { const r = rng(i + 4), dy = ((t * 0.4 + r()) % 1) * 60; circle(c, hx - 50 + r() * 100, hy - 20 + r() * 70 + dy, 5, 'rgba(200,230,255,0.85)', { stroke: null, alpha: molhado }); } };
  // ele de costas, desfocado em primeiro plano
  const costas = c => { base(P, 840, CHAO + 420, t, 2); P.s = 1.55; P.costas = true; P.semSombra = true; if (lav > 0) { P.ik(-1, -40, -330); P.ik(1, 40, -330); } else { P.ik(-1, -80, -180); P.ik(1, 80, -180); } P.draw(c, t); P.costas = false; };
  st.setCam(lerp(600, 560, u), lerp(1200, 1110, easeInOut(u)), lerp(1.25, 1.6, easeInOut(u)));
  banheiro(st, t, { reflexo, agua: t < C4.firme ? 1 : 1 - sstep(C4.firme, C4.firme + 0.3, t), frente: costas });
} }) };

// =============== CENA 5 — o filho na sala; depois o vazio ===============
const C5 = { corre: c4.fim + 0.3, abraco: F('5a', 0.25), sai: F('5a', 0.85), vazio: L['5b'].inicio };
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  base(P, 0, 0, t, 2); sentado(P, 1250, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); P.ik(-1, -50, -150); P.ik(1, 50, -150);
  P.olhar = [1, 0.2]; P.rostoX = 10; P.boca = 'sorriso'; P.sorrisoW = 0.9; P.palp = 0.25;
  base(FI, 0, CHAO + 20, t, 1); let fiOn = true;
  if (t < C5.abraco) { const v = prog(t, C5.corre, C5.abraco); FI.x = lerp(1900, 1340, easeOut(v)); anda(FI, t, 12); FI.boca = 'aberta'; FI.exp = 'feliz'; FI.bracos(2.2, 0.3, 2.2, 0.3); FI.jump = Math.abs(Math.sin(t * 6)) * 10; P.bracos(0.6, 0.2, 1.4, 0.3); P.boca = 'aberta'; P.exp = 'feliz'; }
  else if (t < C5.sai) { FI.x = 1290; FI.jump = 70; FI.exp = 'fechado'; FI.boca = 'sorriso'; FI.frente = [true, true]; const [hx, hy] = P.cabeca(); maoEm(FI, -1, hx - 50, hy + 60); maoEm(FI, 1, hx + 60, hy + 70); FI.headTilt = -0.15;
    P.exp = 'fechado'; P.boca = 'sorriso'; P.sorrisoW = 1.1; P.headTilt = 0.1; P.frente = [true, true]; maoEm(P, -1, FI.x - 40, FI.y - FI.jump - 120); maoEm(P, 1, FI.x + 40, FI.y - FI.jump - 130); }
  else if (t < C5.vazio) { const v = prog(t, C5.sai, C5.vazio); FI.x = lerp(1180, 300, v); anda(FI, t, 12); FI.flip = -1; FI.exp = 'feliz'; FI.boca = 'sorriso'; P.olhar = [-1, 0.2]; P.rostoX = -10; P.boca = 'sorriso'; P.sorrisoW = 0.6; if (v > 0.95) fiOn = false; }
  else { fiOn = false; const v = prog(t, C5.vazio, c5.fim); P.olhar = [0, 0.3]; P.rostoX = 0; P.boca = 'reta'; P.exp = 'preocupado'; P.palp = lerp(0.25, 0.45, v); P.mareja = 0.3 * v; P.headY += 6 * v; }
  const [hx, hy] = P.cabeca();
  if (t < C5.vazio) st.setCam(lerp(hx, 1300, 0.3), hy + 140, lerp(1.6, 1.75, prog(t, c5.inicio, C5.vazio)));
  else { const v = prog(t, C5.vazio, c5.fim); st.setCam(hx, lerp(hy + 120, hy + 40, easeInOut(v)), lerp(1.75, 2.6, easeInOut(v))); }
  const frio = sstep(C5.vazio - 0.5, c5.fim, t);
  salaEla(st, t, { sol: 0.15, abajur: lerp(0.9, 0.4, frio), extra: c => { P.draw(c, t); if (fiOn) FI.draw(c, t); if (t >= C5.abraco && t < C5.sai) P.drawArms(c, t); } });
  tinta(st, '#5a6ab0', 0.4 * frio);
} }) };

// =============== CENA 6 — a praça no fim da tarde ===============
const C6 = { cabeca: F('6a', 0.32), maos: F('6a', 0.52), tenis: F('6a', 0.68), carteira: F('6a', 0.82), levanta: L['6b'].inicio - 0.3, longe: L['6c'].inicio };
const BX = 540, BANCO = CHAO - 110;
const familias = [[0, 3, 0, 1], [1, 4, 1, -1], [2, 2, 2, 1]];
export const c6 = { inicio: c5.fim, fim: L['7a'].inicio - 0.45, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'banco'], [C6.maos, 'maos'], [C6.tenis, 'tenis'], [C6.carteira, 'carteira'], [C6.levanta, 'banco2']]);
  const k = sstep(c6.inicio, c6.fim, t) * 0.75, aceso = sstep(C6.longe, C6.longe + 2, t);
  if (fase === 'maos' || fase === 'tenis' || fase === 'carteira') {
    const c = st.c, u = prog(t, ...(fase === 'maos' ? [C6.maos, C6.tenis] : fase === 'tenis' ? [C6.tenis, C6.carteira] : [C6.carteira, C6.levanta]));
    fundoInsert(c, t, '#c88a6a', '#4a3a48');
    if (fase === 'maos') maosCalejadas(c, 540, 1080, lerp(1.25, 1.35, u), t);
    else if (fase === 'tenis') tenisGasto(c, 540, 1060, lerp(1.0, 1.08, u), t);
    else carteiraFoto(c, 540, 960, lerp(1.15, 1.3, u), t, cc => { for (const [Q, x, s] of [[P, -250, 0.62], [MAE, -150, 0.58], [FOTO_FI, -195, 0.44]]) { base(Q, x, 220, 0, 0); Q.s = s; Q.boca = 'sorriso'; Q.exp = 'feliz'; Q.ik(-1, -40, -150); Q.ik(1, 40, -150); Q.piscar = 0; Q.headY = 0; Q.draw(cc, 0); } });
    tinta(st, '#ffc8a0', 0.18);
    return;
  }
  base(P, 0, 0, t, 2); sentado(P, BX, BANCO - 20, CHAO - BANCO + 20); P.ik(-1, -60, -130); P.ik(1, 60, -130); cansado(P, t); P.olhar = [0.8, 0.1]; P.rostoX = 8;
  const passa = c => { for (const [a, m, ki, dir] of familias) { const per = 11, f = (((t + a * 3.7) / per) % 1), x = dir > 0 ? lerp(-900, 2000, f) : lerp(2000, -900, f), Q = PAS[m], K = KS[ki]; base(Q, x, CHAO + 330, t + a, a); Q.s *= 1.15; anda(Q, t + a, 5); Q.flip = dir; Q.olhar = [dir, 0]; Q.boca = 'sorriso'; base(K, x + dir * 130, CHAO + 330, t + a, a + 1); K.s *= 1.15; anda(K, t + a, 7); K.flip = dir; K.boca = 'aberta'; K.exp = 'feliz'; maoEm(Q, -dir, x + dir * 75, CHAO + 330 - 150); Q.draw(c, t); K.draw(c, t); } };
  if (fase === 'banco') {
    const u = prog(t, c6.inicio, C6.maos);
    if (t > C6.cabeca) { const v = prog(t, C6.cabeca, C6.maos); P.olhar = [0, 1]; P.headY += 14 * sstep(0, 0.3, v); P.palp = 0.5; P.frente = [false, true]; const [hx, hy] = P.cabeca(); maoEm(P, 1, hx + lerp(40, -10, sstep(0.3, 0.9, v)), hy + lerp(40, 10, sstep(0.3, 0.9, v))); P.exp = 'fechado'; }
    const [hx, hy] = P.cabeca();
    st.setCam(lerp(560, hx, easeInOut(u)), lerp(1300, hy + 90, easeInOut(u)), lerp(1.1, 2.0, easeInOut(u)));
  } else {
    const u = prog(t, C6.levanta, c6.fim);
    P.olhar = [0.3, -0.6]; P.rostoX = 4; P.palp = 0.15; P.exp = 'normal'; P.boca = 'reta'; P.headTilt = 0.05; P.mareja = 0.3;
    const [hx, hy] = P.cabeca();
    if (t < C6.longe) st.setCam(hx + 20, hy + 60, lerp(2.2, 2.4, prog(t, C6.levanta, C6.longe)));
    else { const v = easeInOut(prog(t, C6.longe, c6.fim)); st.setCam(lerp(hx + 20, 600, v), lerp(hy + 60, 1150, v), lerp(2.4, 0.95, v)); }
  }
  praca(st, t, { k, aceso, extra: c => { bancoPraca(c, BX, BANCO); P.draw(c, t); }, frente: c => { if (fase === 'banco' || t > C6.longe) passa(c); } });
} }) };

// =============== CENA 7 — o abraço ===============
const C7 = { entra: F('7a', 0.2), abraca: F('7a', 0.55), fecha: F('7a', 0.75), longe: L['7b'].inicio - 0.3 };
export const c7 = { inicio: c6.fim, fim: T.final, criar: st => ({ desenhar(t) {
  naCama(P, 640, t, 2); cansado(P, t); P.olhar = [0, 1]; P.ik(-1, -50, -140); P.ik(1, 50, -140);
  base(FI, 0, CHAO + 20, t, 1); let fi = true, abr = false;
  if (t < C7.entra) fi = false;
  else if (t < C7.abraca) { const v = prog(t, C7.entra, C7.abraca); FI.x = lerp(-200, 560, easeOut(v)); anda(FI, t, 10); FI.olhar = [1, -0.2]; FI.boca = 'reta'; FI.exp = 'preocupado'; if (v > 0.5) { P.olhar = [-1, 0.2]; P.rostoX = -8; P.exp = 'normal'; P.palp = 0.1; } }
  else { abr = true; FI.x = 575; FI.jump = 80; FI.exp = 'fechado'; FI.boca = 'sorriso'; FI.headTilt = -0.2; FI.frente = [true, true]; const [hx, hy] = P.cabeca(); maoEm(FI, -1, hx - 60, hy + 50); maoEm(FI, 1, hx + 70, hy + 60);
    const v = prog(t, C7.abraca, C7.fecha); if (v < 1) { P.exp = 'choque'; P.boca = 'o'; P.olhar = [-0.6, 0.6]; } else { P.exp = 'fechado'; P.boca = 'tremendo'; P.headTilt = 0.18; P.mareja = 0.5; }
    P.frente = [true, true]; maoEm(P, -1, FI.x - 50, FI.y - FI.jump - 110); maoEm(P, 1, FI.x + 40, FI.y - FI.jump - 140); if (t > C7.longe) P.boca = 'sorriso'; }
  const [hx, hy] = P.cabeca();
  if (t < C7.abraca) st.setCam(lerp(560, hx, 0.6), hy + 160, lerp(1.4, 1.6, prog(t, c7.inicio, C7.abraca)));
  else if (t < C7.longe) st.setCam(hx - 20, hy + 70, lerp(2.1, 2.4, prog(t, C7.abraca, C7.longe)));
  else { const v = easeInOut(prog(t, C7.longe, c7.fim)); st.setCam(lerp(hx - 20, 700, v), lerp(hy + 70, 1150, v), lerp(2.4, 1.0, v)); }
  quartoNoite(st, t, { k: 1, tv: 0, abajur: 1, celular: false, hora: [21, 50], extra: c => { P.draw(c, t); if (fi) FI.draw(c, t); if (abr) P.drawArms(c, t); } });
  tinta(st, '#ffb070', 0.3, 'soft-light');
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy + 80, 500, '#ffc080', 0.35); glow(c, QN.criado - 55, CHAO - 330, 600, '#ffb060', 0.5); c.restore(); });
} }) };

// =============== CENA 8 — tela escura com a frase final ===============
export const c8 = { inicio: T.final, fim: T.duracao + 0.1, criar: st => ({ desenhar(t) {
  const c = st.c; c.fillStyle = '#060608'; c.fillRect(0, 0, W, H);
  const a = sstep(T.final + 0.6, T.final + 1.8, t) * (1 - sstep(T.duracao - 0.9, T.duracao - 0.1, t));
  st.text('Quem cuida de todo mundo', 540, 900, { size: 64, weight: 700, fill: '#f4efe6', stroke: null, shadow: false, alpha: a });
  st.text('também precisa ser cuidado.', 540, 990, { size: 64, weight: 700, fill: '#f4c46a', stroke: null, shadow: false, alpha: sstep(T.final + 1.2, T.final + 2.4, t) * (1 - sstep(T.duracao - 0.9, T.duracao - 0.1, t)) });
} }) };
