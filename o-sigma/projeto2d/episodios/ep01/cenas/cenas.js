// SIGMA — cenas 1 a 6 (~62 s, humor irônico)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { CHAO, tinta, luz, desatura, telaDe, centro, CI, letreiro, QZ, quarto2000, forum, academia, halter, brilhos } from '../../../cenarios/mog.js';
import { quartoLucas, QL } from '../../../cenarios/pensar.js';
import { banheiro, onibus, bancoOnibus, PS } from '../../../cenarios/peso.js';
import { cafe, SL } from '../../../cenarios/ela.js';
import { comumM, galaM, fisicM, jovemM, pedestre, sigmaM, executivoM, escritorM, betaM, coroa, comEscuros } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, FONTE = '"Inter", sans-serif';

// ---------- elenco ----------
const SG = sigmaM(), EX = executivoM(), EW = escritorM(), AL = galaM(), BE = betaM(), FS = fisicM(), CF = comEscuros(comumM()), US = jovemM(1);
const J = [0, 1, 2, 3, 4].map(i => jovemM(i));
const P = [0, 1, 2, 3, 4, 5, 6, 7].map(i => pedestre(i));
const TODOS = [SG, EX, EW, AL, BE, FS, CF, US, ...J, ...P];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; Q.opaco = 0; Q.lean = 0; Q.pernas = null; return Q; }; }

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const corta = (t, lista) => { let r = lista[0][1]; for (const [a, v] of lista) if (t >= a) r = v; return r; };
function anda(Q, t, vel = 6, o = 0) { Q.walk = t * vel + o; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.25, 0.3, 0.15 - sw * 0.25, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); Q.ik(-1, -55, -150); Q.ik(1, 55, -150); return Q; }
function maoEm(Q, side, wx, wy, dn = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dn); }
// braços cruzados no peito
function cruza(Q) { Q.frente = [true, true]; Q.ik(-1, 38, -196, true); Q.ik(1, -38, -186, true); }
function flex(Q, k = 1, t = 0) { const p = Math.sin(t * 9) * 0.06; Q.bracos(lerp(0.15, 1.6, k) + p, lerp(0.3, -1.35, k), lerp(0.15, 1.6, k) - p, lerp(0.3, -1.35, k)); }
function cam(st, x, y, z, shk = [0, 0]) { st.setCam(x, y, z, 0, shk); }
// faixas pretas de cinema
function cinema(st, k) { if (k <= 0.01) return; const c = st.c, h = 190 * k; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }
// grade "phonk": contraste, tons frios e vinheta forte
function phonk(st, k) { if (k <= 0.01) return; desatura(st, 0.55 * k); tinta(st, '#5a6a9a', 0.25 * k); st.vignette(0.6 * k); }
function confete(st, t, t0, n = 60) { const dt = t - t0; if (dt < 0 || dt > 2.2) return; const c = st.c, r = rng(7); for (let i = 0; i < n; i++) { const vx = (r() - 0.5) * 1600, vy = -900 - r() * 900, x = W / 2 + vx * dt, y = 1000 + vy * dt + 900 * dt * dt; c.save(); c.globalAlpha = 1 - sstep(1.6, 2.2, dt); c.translate(x, y); c.rotate(dt * 8 + i); c.fillStyle = ['#ffd21f', '#e2473a', '#3a8ad8', '#3ad06a', '#c85ad8'][i % 5]; c.fillRect(-12, -6, 24, 12); c.restore(); } }
// cartão de comentário (tela)
function comentario(st, t, a, txt, y, { cor = '#ffd21f', lado = 1 } = {}) { if (t < a) return; const c = st.c, u = easeBack(clamp((t - a) / 0.3)), x = lado > 0 ? lerp(W + 400, W / 2, u) : lerp(-400, W / 2, u);
  c.save(); c.translate(x, y); c.rotate(-0.03 * lado); let fs = 64; c.font = `900 ${fs}px ${FONTE}`; if (c.measureText(txt).width > 780) { fs = Math.floor(64 * 780 / c.measureText(txt).width); c.font = `900 ${fs}px ${FONTE}`; } const w = c.measureText(txt).width + 170;
  rrect(c, -w / 2, -66, w, 132, 40, '#16213a', { stroke: '#0c0a0e', lw: 8 }); circle(c, -w / 2 + 70, 0, 38, ['#e2473a', '#3a8ad8', '#3ad06a'][Math.floor(y) % 3], { lw: 4 }); circle(c, -w / 2 + 70, -6, 14, '#fbf7ef', { stroke: null });
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = cor; c.fillText(txt, -w / 2 + 125, 4); c.restore(); }
function auraDourada(c, x, y, r, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'screen'; glow(c, x, y, r * 1.3, '#ffc830', 0.7); for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + t * 0.6, rr = r * (0.85 + 0.2 * Math.sin(t * 5 + i * 1.9)); shape(c, cc => { cc.moveTo(x + Math.cos(an) * r * 0.4, y + Math.sin(an) * r * 0.5); cc.quadraticCurveTo(x + Math.cos(an + 0.25) * rr, y + Math.sin(an + 0.25) * rr - 60, x + Math.cos(an + 0.1) * rr * 1.1, y + Math.sin(an + 0.1) * rr * 1.1 - 120); }, null, { stroke: 'rgba(255,210,80,0.7)', lw: 16 }); } c.restore(); }
function interrogacoes(st, t, x, y, a) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalAlpha = a; c.font = `900 120px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const yy = y - 40 * i - Math.abs(Math.sin(t * 5 + i)) * 20, xx = x + (i - 1) * 110; c.lineWidth = 22; c.strokeStyle = '#0c0a0e'; c.strokeText('?', xx, yy); c.fillStyle = '#ffffff'; c.fillText('?', xx, yy); } c.restore(); }

// =============================== CENA 1 — O SIGMA EM CÂMERA LENTA (0–11) ===============================
const C1 = { phonk: pal('1a', 19), b: I('1b'), sigma: pal('1b', 4) };
export const c1 = { inicio: 0, fim: I('2a'), criar: st => ({ desenhar(t) {
  const x = lerp(160, 620, prog(t, 0, C1.b + 1));
  base(SG, x, 1720, t, 1); anda(SG, t, 2.2); SG.vento = 1; SG.escuros = 1; SG.olhar = [1, -0.5]; SG.rostoX = 10; SG.boca = 'reta'; SG.headTilt = -0.06; SG.bracos(0.12 + Math.sin(SG.walk) * 0.12, 0.2, 0.12 - Math.sin(SG.walk) * 0.12, 0.2);
  // gente normal passando rápido (o contraste com a câmera lenta)
  const gente = [[P[0], 1500, -260, 1760, 2], [P[1], -500, 300, 1700, 3], [P[2], 1900, -320, 1745, 4]].map(([Q, x0, v, y, o]) => { base(Q, x0 + v * t, y, t, o); anda(Q, t, 9, o); Q.olhar = [Math.sign(v) * 0.8, 0]; return Q; });
  const ph = t > C1.phonk;
  if (ph) { SG.reflexoOculos = 0.4 + 0.6 * win(t, C1.phonk, C1.phonk + 0.2, C1.phonk + 0.5, C1.phonk + 0.8); SG.headTilt = -0.1; }
  if (t > C1.b) { SG.boca = 'lado'; }
  let cv;
  if (t < 3) cv = [x + 60, 1500, lerp(1.1, 1.3, t / 3)];
  else if (!ph) { const v = easeInOut(prog(t, 3, C1.phonk)), [hx, hy] = SG.cabeca(); cv = [lerp(x + 60, hx, v), lerp(1500, hy + 260, v), lerp(1.3, 1.9, v)]; }
  else { const [hx, hy] = SG.cabeca(), v = easeOut(prog(t, C1.phonk, C1.phonk + 0.3)); cv = [hx, lerp(hy + 260, hy + 60, v), lerp(1.9, 3.0, v) + 0.25 * prog(t, C1.phonk, c1.fim)]; }
  cam(st, cv[0], cv[1], cv[2], shake(t, impulse(t, C1.phonk, 1.6, 0.4) + impulse(t, C1.sigma, 1.4, 0.4)));
  centro(st, t, { k: 0.35, extra: c => { for (const Q of gente) Q.draw(c, t); SG.draw(c, t); } });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1400, 900, 900, '#ffb060', 0.5); c.restore(); });
  // vento: folhas e poeira passando
  { const c = st.c, r = rng(3); for (let i = 0; i < 14; i++) { const u = ((t * 0.35 + r()) % 1), yy = 300 + r() * 1300; c.save(); c.globalAlpha = 0.6; c.translate(lerp(-100, W + 100, u), yy + Math.sin(t * 3 + i) * 30); c.rotate(t * 4 + i); ellipse(c, 0, 0, 16, 7, i % 2 ? '#c8803a' : '#e8c890', { stroke: null }); c.restore(); } }
  phonk(st, sstep(C1.phonk, C1.phonk + 0.15, t));
  cinema(st, 1);
  confete(st, t, C1.b);
  letreiro(st, t, C1.sigma, c1.fim + 0.2, 'SIGMA', { y: 560, tam: 260, cor: '#ffffff', rot: 0, sai: 0.01 });
} }) };

// =============================== CENA 2 — 2010: ALPHA, BETA E SIGMA (11–26) ===============================
const C2 = { sala: I('2a') + 1.0, tela: pal('2b', 6), palco: pal('2b', 12), indep: pal('2b', 14), mist: pal('2b', 15), aprov: pal('2b', 18), coroa: pal('2b', 21), multidao: I('2c') - 0.2 };
const TELA = [QZ.tela[0] + QZ.tela[2] / 2, QZ.tela[1] + QZ.tela[3] / 2];
function telaClasses(c, x, y, w, h, t) { c.fillStyle = '#0a1a10'; c.fillRect(x, y, w, h); c.save(); c.font = `900 40px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['ALPHA', 'BETA', 'SIGMA'].forEach((s, i) => { const a = C2.tela + 0.2 + i * 0.45, k = sstep(a, a + 0.15, t); if (k <= 0) return; c.globalAlpha = k; const yy = y + 70 + i * 80; c.fillStyle = i === 2 ? '#ffd21f' : '#5aff8a'; c.fillText(s, x + w / 2, yy); line(c, [[x + 50, yy + 30], [x + w - 50, yy + 30]], 'rgba(90,255,138,0.3)', 2); });
  c.restore(); if (Math.floor(t * 3) % 2) { c.fillStyle = '#5aff8a'; c.fillRect(x + 20, y + h - 40, 16, 26); } }
function palco(st, t, extra) {
  st.camada(0.2, c => { vgrad(c, -2000, -1000, 5000, 4000, [[0, '#0c0c18'], [1, '#1a1a2a']]); });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#2a2a3a'], [1, '#14141e']]); for (const [x, cor] of [[180, '#ff9a5a'], [540, '#8ab0ff'], [900, '#ffd060']]) { c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(x - 30, 0); cc.lineTo(x + 30, 0); cc.lineTo(x + 240, CHAO + 40); cc.lineTo(x - 240, CHAO + 40); cc.closePath(); }, 'rgba(255,240,200,0.12)', { stroke: null }); glow(c, x, CHAO, 260, cor, 0.35); c.restore(); } extra(c); });
}
function rotulo(st, t, a, wx, wy, txt, cor = '#ffffff') { if (t < a) return; const [sx, sy] = telaDe(st, wx, wy), c = st.c, u = easeBack(clamp((t - a) / 0.25)); c.save(); c.translate(sx, sy); c.scale(u, u); c.font = `900 70px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const w = c.measureText(txt).width + 50; rrect(c, -w / 2, -48, w, 96, 20, '#16213a', { stroke: '#0c0a0e', lw: 6 }); c.fillStyle = cor; c.fillText(txt, 0, 4); c.restore(); }
export const c2 = { inicio: I('2a'), fim: I('3a') - 0.3, criar: st => ({ desenhar(t) {
  if (t < C2.palco) {   // o escritor no computador antigo
    const seat = QZ.mesa + 40; base(EW, 0, 0, t, 2); sentado(EW, 780, seat, CHAO - seat); EW.olhar = [-1, -0.2]; EW.rostoX = -12; EW.frente = [true, true]; EW.boca = 'reta';
    const k = Math.sin(t * 14) * 12, k2 = Math.sin(t * 14 + 2) * 12; maoEm(EW, -1, 610 + k, QZ.mesa - 30 - Math.abs(k)); maoEm(EW, 1, 680 - k2, QZ.mesa - 30 - Math.abs(k2));
    if (t > C2.tela) { EW.exp = 'normal'; EW.boca = 'lado'; EW.palp = 0.2; }
    let cv; if (t < C2.sala + 0.6) cv = [660, 1240, 1.5]; else { const v = easeInOut(prog(t, C2.sala + 0.6, C2.tela)); cv = [lerp(660, TELA[0], v), lerp(1240, TELA[1], v), lerp(1.5, 2.8, v)]; }
    cam(st, cv[0], cv[1], cv[2]);
    quarto2000(st, t, { tela: (c, x, y, w, h) => t > C2.tela ? telaClasses(c, x, y, w, h, t) : forum(c, x, y, w, h, t, { rolar: (t - c2.inicio) * 60 }), extra: c => { rrect(c, 700, seat - 300, 170, 320, 30, '#5a3a2a', { lw: 5 }); rrect(c, 680, seat, 210, 34, 10, '#5a3a2a', { lw: 5 }); line(c, [[785, seat + 34], [785, CHAO - 30]], '#5a5a62', 12); EW.draw(c, t); } });
    if (t < C2.sala) { const kk = 1 - sstep(C2.sala - 0.5, C2.sala, t), c = st.c, r = rng(Math.floor(t * 24)); tinta(st, '#c8a070', 0.5 * kk, 'color'); c.save(); c.globalAlpha = 0.5 * kk; for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(0, r() * H, W, 6 + r() * 20); } c.restore(); c.save(); c.globalAlpha = kk; c.translate(W / 2, 640); for (const dx of [-60, 40]) poly(c, [[dx + 60, -60], [dx + 60, 60], [dx - 40, 0]], '#ffffff', { lw: 8 }); c.restore(); }
    return;
  }
  if (t < C2.multidao) {   // o palco: alpha, beta e o sigma sozinho
    base(AL, 180, 1720, t, 1); AL.olhar = [1, -0.2]; AL.boca = 'sorriso'; AL.sorrisoW = 1.2; flex(AL, 1, t);
    base(BE, 470, 1720, t, 2); BE.olhar = [-1, -0.5]; BE.rostoX = -8; BE.boca = 'forcado'; BE.sorrisoW = 0.8; BE.suor = 1; BE.frente = [true, true]; BE.ik(-1, -60, -190); BE.ik(1, 60, -190); BE.maoD = c => { rrect(c, -16, -40, 32, 40, 6, '#f2efe6', { lw: 3 }); }; BE.maoE = c => { rrect(c, -16, -40, 32, 40, 6, '#f2efe6', { lw: 3 }); };
    base(SG, 880, 1720, t, 3); SG.escuros = 1; cruza(SG); SG.olhar = [1, -0.3]; SG.rostoX = 12; SG.boca = 'reta'; SG.headTilt = -0.08;
    if (t > C2.aprov) { AL.bracos(0.3, 0.2, 2.2, 0.4); AL.olhar = [1, 0]; AL.boca = 'aberta'; BE.olhar = [1, 0]; BE.rostoX = 8; BE.bracos(0.8 + Math.sin(t * 12) * 0.3, 0.6, 0.8 - Math.sin(t * 12) * 0.3, 0.6); BE.frente = [false, false]; BE.maoE = null; BE.maoD = null; BE.boca = 'aberta'; SG.headTilt = -0.15; SG.rostoX = 14; }
    const v = prog(t, C2.palco, C2.multidao);
    let cv = [540, 1300, lerp(1.0, 1.1, v)];
    if (t > C2.indep && t < C2.aprov) { const [hx, hy] = SG.cabeca(); const k = easeInOut(prog(t, C2.indep, C2.indep + 0.5)); cv = [lerp(540, hx, k), lerp(1300, hy + 200, k), lerp(1.05, 1.9, k)]; }
    if (t > C2.aprov) { const k = easeInOut(prog(t, C2.aprov, C2.aprov + 0.5)); cv = [lerp(760, 540, k), lerp(1260, 1300, k), lerp(1.6, 1.05, k)]; }
    cam(st, cv[0], cv[1], cv[2], shake(t, impulse(t, C2.coroa, 0.9, 0.3)));
    palco(st, t, c => { AL.draw(c, t); BE.draw(c, t);
      if (t > C2.mist) { c.save(); c.globalAlpha = 0.5 * sstep(C2.mist, C2.mist + 0.4, t); for (let i = 0; i < 6; i++) ellipse(c, 880 + Math.sin(t * 0.8 + i) * 160, 1660 - i * 26, 260, 60, '#c8c8d8', { stroke: null }); c.restore(); }
      SG.draw(c, t); const [hx, hy] = SG.cabeca(); const k = sstep(C2.coroa, C2.coroa + 0.35, t); coroa(c, hx, hy - 120 - (1 - k) * 200, 1, k); if (k > 0) brilhos(c, hx, hy - 120, t, k, 5, 110); });
    rotulo(st, t, C2.palco + 0.2, 180, 1790, 'ALPHA'); rotulo(st, t, C2.palco + 0.45, 470, 1790, 'BETA'); rotulo(st, t, C2.palco + 0.7, 880, 1790, 'SIGMA', '#ffd21f');
    return;
  }
  // o homem que não segue a multidão
  const u = prog(t, C2.multidao, c2.fim);
  const gente = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const Q = P[i]; base(Q, 1500 + i * 180 - ((t - C2.multidao) * 380 + i * 40) % 2200, 1700 + (i % 3) * 30, t, i); anda(Q, t, 8, i); Q.olhar = [-0.8, 0]; Q.rostoX = -8; return Q; });
  base(SG, lerp(200, 720, u), 1730, t, 1); anda(SG, t, 3); SG.escuros = 1; SG.vento = 0.6; SG.olhar = [1, -0.3]; SG.rostoX = 10;
  for (const Q of gente) if (Math.abs(Q.x - SG.x) < 120) { Q.exp = 'choque'; Q.boca = 'o'; Q.lean = -0.1; }
  cam(st, lerp(400, 700, u), 1420, 1.2);
  centro(st, t, { k: 0.2, extra: c => { for (const Q of gente) if (Q.y < 1730) Q.draw(c, t); SG.draw(c, t); for (const Q of gente) if (Q.y >= 1730) Q.draw(c, t); } });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, SG.x, 1500, 300, '#ffe0a0', 0.3); c.restore(); });
} }) };

// =============================== CENA 3 — 2021: A INTERNET DESCOBRE (26–32,7) ===============================
const C3 = { acha: pal('3a', 2), comp: pal('3a', 6), mont: pal('3a', 9) };
function miniSigma(c, x, y, s, t, o = 0) { base(SG, x, y, t, o); SG.s = s; SG.escuros = 1; SG.vento = 1; anda(SG, t + o, 2.2); SG.olhar = [1, -0.5]; SG.rostoX = 10; SG.semSombra = true; SG.draw(c, t); }
function telaPost(c, w, h, t, o = 0, cor = '#2a2a3a') { vgrad(c, -w / 2, -h / 2, w, h, [[0, cor], [1, '#0a0a12']]); c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, w * 0.2, -h * 0.1, w * 0.7, '#ff8a4a', 0.5); c.restore(); miniSigma(c, -w * 0.1 + Math.sin(t + o) * 10, h * 0.32, w / 900, t, o); c.restore();
  for (let i = 0; i < 3; i++) circle(c, w / 2 - 50, -h * 0.05 + i * h * 0.12, w * 0.05, 'rgba(255,255,255,0.85)', { lw: 3 }); shape(c, cc => { const x = w / 2 - 50, y = -h * 0.05, r = w * 0.025; cc.moveTo(x, y + r); cc.bezierCurveTo(x - r * 2, y - r * 0.5, x - r, y - r * 2, x, y - r * 0.8); cc.bezierCurveTo(x + r, y - r * 2, x + r * 2, y - r * 0.5, x, y + r); }, '#ff4a6a', { stroke: null }); }
export const c3 = { inicio: I('3a') - 0.3, fim: I('4a') - 0.4, criar: st => ({ desenhar(t) {
  if (t < C3.mont) {   // à noite, no quarto: acha o post e compartilha
    const u = prog(t, c3.inicio, C3.mont);
    base(US, 0, 0, t, 1); sentado(US, 520, QL.colchao + 10, CHAO - QL.colchao - 10); US.frente = [false, true]; US.ik(1, 20, -210); US.maoD = c => { c.save(); c.rotate(-0.2); rrect(c, -22, -76, 44, 82, 8, '#16161c', { lw: 4 }); rrect(c, -17, -70, 34, 70, 4, '#8ab8ff', { stroke: null }); c.restore(); }; US.olhar = [0.3, 0.8]; US.boca = 'reta'; US.palp = 0.2;
    if (t > C3.acha) { US.exp = 'choque'; US.boca = 'aberta'; US.olhoTam *= 1.2; US.palp = 0; }
    if (t > C3.comp) { US.exp = 'feliz'; US.boca = 'sorriso'; US.sorrisoW = 1.3; }
    const [hx, hy] = US.cabeca();
    cam(st, lerp(560, hx + 40, u), lerp(1380, hy + 120, u), lerp(1.35, 2.0, easeInOut(u)));
    quartoLucas(st, t, { dia: 0, cortina: 1, extra: c => { US.draw(c, t); const [mx, my] = US.mao(1); c.save(); c.globalCompositeOperation = 'screen'; glow(c, mx, my - 40, 260, '#8ab8ff', 0.7); c.restore(); } });
    // o celular em tela cheia no momento em que ele acha o post
    if (t > C3.acha && t < C3.comp + 0.6) { const c = st.c, k = win(t, C3.acha, C3.acha + 0.25, C3.comp + 0.3, C3.comp + 0.6); c.save(); c.globalAlpha = k; c.translate(W / 2, H / 2 - 60); c.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); rrect(c, -300, -560, 600, 1120, 60, '#111116', { lw: 8 }); c.save(); c.translate(0, 0); telaPost(c, 540, 1040, t); c.restore();
      if (t > C3.comp) { const v = easeBack(clamp((t - C3.comp) / 0.25)); c.save(); c.translate(180, 380); c.scale(v, v); circle(c, 0, 0, 70, '#3ad06a', { lw: 6 }); poly(c, [[-26, 20], [20, -14], [20, 4], [36, -22], [20, -44], [20, -28], [-26, 0]], '#ffffff', { lw: 4 }); c.restore(); } c.restore(); }
    return;
  }
  // a montagem: telas se multiplicando, curtidas e compartilhamentos
  const u = prog(t, C3.mont, c3.fim), c = st.c, n = u < 0.3 ? 2 : u < 0.65 ? 3 : 4;
  vgrad(c, 0, 0, W, H, [[0, '#1a1030'], [1, '#2a1a3a']]);
  const z = lerp(1.05, 0.9, u), sz = W / n * 0.9 * z, cores = ['#3a2a4a', '#2a3a4a', '#4a2a2a', '#2a4a3a'];
  for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(n * 1.6); j++) { const k = i + j * n, x = (i + 0.5) * W / n, y = (j + 0.5) * (sz * 1.75) - (t * 120 * n) % (sz * 1.75), a = sstep(C3.mont + k * 0.04, C3.mont + k * 0.04 + 0.2, t);
    if (a <= 0) continue; c.save(); c.translate(x, y); c.scale(a, a); rrect(c, -sz * 0.42, -sz * 0.82, sz * 0.84, sz * 1.64, sz * 0.08, '#111116', { lw: 5 }); c.translate(0, 0); telaPost(c, sz * 0.76, sz * 1.5, t, k, cores[k % 4]); c.restore(); }
  for (let i = 0; i < 18; i++) { const r = rng(i * 3), uu = ((t * 0.8 + r()) % 1), x = r() * W, y = H - uu * H * 1.1; c.save(); c.globalAlpha = 1 - uu; c.translate(x, y); c.scale(1.4, 1.4); if (i % 2) shape(c, cc => { cc.moveTo(0, 12); cc.bezierCurveTo(-30, -10, -14, -34, 0, -16); cc.bezierCurveTo(14, -34, 30, -10, 0, 12); }, '#ff4a6a', { lw: 4 }); else { circle(c, 0, 0, 26, '#3ad06a', { lw: 4 }); poly(c, [[-12, 8], [8, -6], [8, 2], [16, -10], [8, -20], [8, -12], [-12, 0]], '#ffffff', { stroke: null }); } c.restore(); }
  st.vignette(0.5);
} }) };

// =============================== CENA 4 — MONTAGENS ÉPICAS E O SIGMA GRINDSET (32,7–43,8) ===============================
const C4 = { anda: pal('4a', 14), mont: pal('4a', 18), escrit: pal('4a', 18) + 1.15, grind: I('4b') - 0.1 };
function escritorio(st, t, extra) {
  st.camada(0.9, c => { vgrad(c, -1400, 0, 4000, CHAO, [[0, '#101624'], [1, '#1a2236']]); rrect(c, -200, 300, 1500, 900, 6, '#0a0e1a', { lw: 6 }); for (let i = 0; i < 14; i++) { const x = -150 + i * 110, h = 200 + (i * 97 % 5) * 90; rrect(c, x, 1200 - h, 90, h, 2, '#1e2640', { stroke: null }); for (let k = 0; k < h / 50; k++) if ((i + k) % 3) rrect(c, x + 14, 1200 - h + 20 + k * 50, 18, 22, 2, '#ffd070', { stroke: null, alpha: 0.7 }); } });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#1a1a24'], [1, '#101018']]); extra(c); });
}
export const c4 = { inicio: I('4a') - 0.4, fim: I('5a') - 0.6, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'espelho'], [C4.anda, 'anda'], [C4.mont, 'academia'], [C4.escrit, 'escritorio'], [C4.grind, 'grind']]);
  if (fase === 'espelho') {   // o executivo ajeitando a gravata no espelho
    const u = prog(t, c4.inicio, C4.anda);
    const reflexo = c => { base(EX, 540, 1520, t, 1); EX.s *= 1.6; EX.olhar = [0, 0]; EX.palp = 0.35; EX.boca = 'lado'; EX.exp = 'normal'; EX.frente = [true, true]; const [hx, hy] = EX.cabeca(); const k = Math.sin(t * 4) * 8; maoEm(EX, -1, hx - 20 + k, hy + 150); maoEm(EX, 1, hx + 20 + k, hy + 170); EX.draw(c, t); };
    cam(st, 540, lerp(1060, 1000, u), lerp(1.9, 2.3, u));
    banheiro(st, t, { reflexo });
    tinta(st, '#4a6a8a', 0.3); st.vignette(0.55); cinema(st, 1);
    return;
  }
  if (fase === 'anda') {   // caminhando devagar sob a luz de cinema
    const u = prog(t, C4.anda, C4.mont);
    base(SG, lerp(380, 560, u), 1720, t, 2); anda(SG, t, 2); SG.escuros = 1; SG.vento = 0.8; SG.olhar = [1, -0.4]; SG.rostoX = 10;
    cam(st, SG.x, 1460, lerp(1.5, 1.7, u));
    centro(st, t, { k: 1, extra: c => SG.draw(c, t) });
    st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(SG.x + 40, 300); cc.lineTo(SG.x + 140, 300); cc.lineTo(SG.x + 380, 1760); cc.lineTo(SG.x - 260, 1760); cc.closePath(); }, 'rgba(255,220,160,0.18)', { stroke: null }); glow(c, SG.x, 1400, 400, '#ff7a4a', 0.35); c.restore(); });
    phonk(st, 0.7); cinema(st, 1);
    return;
  }
  if (fase === 'academia') {   // levantando peso como se fosse o fim do mundo
    const u = prog(t, C4.mont, C4.escrit);
    base(FS, 540, 1720, t, 1); FS.frente = [true, true]; const up = Math.abs(Math.sin(t * 3)); FS.ik(-1, -150, lerp(-120, -300, up)); FS.ik(1, 150, lerp(-120, -300, up)); FS.maoD = c => halter(c, 0, 0, 1.3); FS.maoE = c => halter(c, 0, 0, 1.3); FS.exp = 'raiva'; FS.boca = 'grito'; FS.veia = 1; FS.suor = 1; FS.tremor = 0.2;
    const [hx, hy] = FS.cabeca(); cam(st, hx, hy + 180, lerp(1.4, 1.6, u), shake(t, 0.3, 20));
    academia(st, t, { extra: c => FS.draw(c, t) });
    phonk(st, 0.6); cinema(st, 1);
    letreiro(st, t, C4.mont + 0.1, C4.escrit, 'NUNCA PARE.', { y: 520, tam: 150, rot: 0, sai: 0.01 });
    return;
  }
  if (fase === 'escritorio') {   // trabalhando de madrugada no notebook
    base(J[2], 0, 0, t, 2); sentado(J[2], 540, CHAO - 160, 160); J[2].frente = [true, true]; const k = Math.sin(t * 18) * 10; J[2].ik(-1, -40 + k, -170); J[2].ik(1, 40 - k, -170); J[2].olhar = [0, 0.7]; J[2].exp = 'raiva'; J[2].boca = 'reta'; J[2].escuros = 0;
    const [hx, hy] = J[2].cabeca(); cam(st, 540, hy + 200, 1.6);
    escritorio(st, t, c => { J[2].draw(c, t); rrect(c, 300, CHAO - 170, 480, 30, 6, '#3a3a44', { lw: 5 }); poly(c, [[400, CHAO - 170], [680, CHAO - 170], [700, CHAO - 380], [380, CHAO - 380]], '#c8ccd4', { lw: 5 }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, CHAO - 280, 380, '#8ab8ff', 0.7); c.restore(); });
    phonk(st, 0.5); cinema(st, 1);
    letreiro(st, t, C4.escrit + 0.05, C4.grind, 'ELES DORMEM. VOCÊ TRABALHA.', { y: 520, tam: 110, rot: 0, sai: 0.01, linhas: ['ELES DORMEM.', 'VOCÊ TRABALHA.'] });
    return;
  }
  // o sigma grindset: amarrar o tênis como uma conquista épica
  const u = prog(t, C4.grind, c4.fim);
  base(J[4], 540, 1720, t, 3); J[4].frente = [true, true]; J[4].lean = 0.55; J[4].y = 1720; J[4].pernas = [perna(-40, 0, -70, -90), perna(40, 0, 80, -70)]; J[4].ik(-1, 50, -20); J[4].ik(1, 110, -30); J[4].olhar = [0.5, 1]; J[4].exp = 'raiva'; J[4].boca = 'reta'; J[4].headY += 10;
  if (u > 0.55) { J[4].lean = 0; J[4].pernas = null; J[4].ik(-1, -55, -150); flex(J[4], easeBack(sstep(0.55, 0.7, u)), t); J[4].olhar = [1, -0.6]; J[4].exp = 'normal'; J[4].boca = 'lado'; }
  cam(st, 540, lerp(1500, 1400, u), lerp(2.0, 1.5, easeInOut(u)), shake(t, impulse(t, C4.grind + 1.7, 1.2, 0.4)));
  centro(st, t, { k: 0.8, extra: c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1500, 600, '#ff8a3a', 0.6); c.restore(); J[4].draw(c, t); } });
  { const c = st.c, r = rng(Math.floor(t * 8)); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 20; i++) { const uu = (t * 0.5 + i / 20) % 1; glow(c, r() * W, H - uu * H, 12, '#ffa040', 0.8 * (1 - uu)); } c.restore(); }
  phonk(st, 0.5); cinema(st, 1);
  letreiro(st, t, pal('4b', 6), c4.fim + 0.2, 'SIGMA GRINDSET', { y: 500, tam: 150, rot: -0.04, cor: ['#ffd21f'], sai: 0.01 });
} }) };

// =============================== CENA 5 — O CARA DO CAFÉ (43,8–52,9) ===============================
const CHAPEU = ((cf) => (c, p, tt) => { cf(c, p, tt); poly(c, [[-40, -80], [40, -80], [0, -200]], '#e2473a', { lw: 4 }); circle(c, 0, -204, 14, '#ffd21f', { lw: 3 }); for (let k = 0; k < 3; k++) circle(c, -20 + k * 20, -120 - k * 20, 6, '#ffd21f', { stroke: null }); })(J[1].d.cabeloFrente);
const C5 = { festa: pal('5a', 6), nao: pal('5a', 7), janela: pal('5a', 10), aura: pal('5a', 14), c1: pal('5a', 16), c2: pal('5a', 18), c3: pal('5a', 21), conf: E('5a') + 0.1 };
export const c5 = { inicio: I('5a') - 0.6, fim: I('6a') - 2.6, criar: st => ({ desenhar(t) {
  const seat = SL.cafeSeat;
  base(CF, 0, 0, t, 1); sentado(CF, 420, seat, CHAO - seat); CF.frente = [false, true]; CF.olhar = [0.3, 0.6]; CF.rostoX = 4; CF.boca = 'reta'; CF.palp = 0.15;
  const gole = Math.sin(t * 0.9) > 0.5 && (t < C5.festa - 0.8 || t > C5.janela); CF.maoD = c => { rrect(c, -22, -48, 44, 48, 10, '#f2efe6', { lw: 4 }); shape(c, cc => cc.arc(26, -24, 11, -1.3, 1.3), null, { stroke: '#2b1f2a', lw: 4 }); }; { const [hx, hy] = CF.cabeca(); if (gole) maoEm(CF, 1, hx + 40, hy + 70); else maoEm(CF, 1, 560, SL.cafe - 10); }
  // o amigo chama para a festa (chapéu de festa e língua de sogra)
  const fu = prog(t, C5.festa - 0.8, C5.janela);
  base(J[1], lerp(1350, 800, easeOut(sstep(0, 0.2, fu))), 1730, t, 2); J[1].olhar = [-1, 0]; J[1].rostoX = -10; J[1].exp = 'feliz'; J[1].boca = 'aberta'; J[1].frente = [false, true]; J[1].bracos(0.2, 0.2, 2.4 + Math.sin(t * 10) * 0.2, 0.3); J[1].alpha = fu > 0 && fu < 1 ? 1 : 0;
  J[1].d.cabeloFrente = CHAPEU;
  if (fu > 0.7) { J[1].x = lerp(800, 1400, easeInOut(sstep(0.7, 1, fu))); J[1].exp = 'preocupado'; J[1].boca = 'triste'; J[1].olhar = [1, 0]; }
  if (t > C5.nao && t < C5.janela) { CF.olhar = [1, 0]; CF.rostoX = 10; CF.boca = 'reta'; CF.headTilt = Math.sin(t * 9) * 0.12; CF.frente = [true, true]; CF.ik(-1, 150 + Math.sin(t * 12) * 15, -190); }
  if (t > C5.janela) { CF.olhar = [-1, -0.4]; CF.rostoX = -10; CF.palp = 0.3; }
  const aura = sstep(C5.aura, C5.aura + 0.4, t);
  if (t > C5.conf) { CF.olhar = [0, 0]; CF.rostoX = 0; CF.exp = 'preocupado'; CF.boca = 'torto'; CF.palp = 0; CF.olhoTam *= 1.1; CF.headTilt = 0.12; CF.escuros = 0; maoEm(CF, 1, 600, SL.cafe - 140); }
  let cv; const [hx, hy] = CF.cabeca();
  if (t < C5.aura) cv = [lerp(560, 600, prog(t, c5.inicio, C5.aura)), 1340, 1.3];
  else if (t < C5.conf) { const v = easeInOut(prog(t, C5.aura, C5.aura + 0.8)); cv = [lerp(600, hx + 80, v), lerp(1340, hy + 200, v), lerp(1.3, 1.6, v)]; }
  else { const v = easeOut(prog(t, C5.conf, C5.conf + 0.3)); cv = [hx, hy + 60, lerp(1.6, 2.6, v)]; }
  cam(st, cv[0], cv[1], cv[2], shake(t, impulse(t, C5.aura, 0.8, 0.4)));
  cafe(st, t, { extra: c => { auraDourada(c, CF.x, hy + 120, 330, t, aura * (t > C5.conf ? 0.6 : 1)); CF.draw(c, t); }, mesa: c => { rrect(c, 280, SL.cafe - 20, 170, 20, 6, '#f6f2ea', { lw: 3 }); ellipse(c, 360, SL.cafe - 30, 60, 16, '#e0a050', { lw: 3 }); CF.drawArms(c, t); J[1].draw(c, t); } });
  if (aura > 0) { tinta(st, '#ffc850', 0.15 * aura, 'overlay'); }
  comentario(st, t, C5.c1, 'SIGMA!', 330, { lado: 1 });
  comentario(st, t, C5.c2, 'LOBO SOLITÁRIO!', 490, { lado: -1 });
  comentario(st, t, C5.c3, 'ELE NÃO PRECISA DE NINGUÉM!', 650, { lado: 1, cor: '#ffffff' });
  interrogacoes(st, t, W / 2, 200, sstep(C5.conf + 0.2, C5.conf + 0.5, t));
} }) };

// =============================== CENA 6 — NO ÔNIBUS: A FREADA (52,9–fim) ===============================
const C6 = { freia: I('6a') - 1.1, calma: I('6a'), so: pal('6a', 2), letr: E('6a') + 0.1 };
export const c6 = { inicio: I('6a') - 2.6, fim: T.duracao, criar: st => ({ desenhar(t) {
  const sway = Math.sin(t * 1.3) * 0.02, fr = prog(t, C6.freia, C6.freia + 0.5);
  base(CF, 0, 0, t, 1); sentado(CF, 420, CHAO - 190, 190); CF.escuros = 1; CF.lean = sway; CF.olhar = [-1, -0.3]; CF.rostoX = -12; CF.boca = 'reta'; CF.headTilt = 0.06; CF.vento = 0;
  for (const [Q, x, o] of [[P[3], 860, 2], [P[5], 1120, 3]]) { base(Q, x, 1720, t, o); Q.lean = sway; Q.olhar = [0, 0.8]; Q.frente = [false, true]; maoEm(Q, 1, x + 60, 1180); }
  let sh = [0, 0];
  if (t > C6.freia) { // a freada: ele voa para a frente, se agarra, perde a pose e os óculos
    const v = easeOut(fr), back = sstep(C6.freia + 0.7, C6.freia + 1.4, t);
    CF.pernas = null; CF.semSombra = false; CF.y = 1720; CF.x = lerp(420, 640, v) - 60 * back; CF.lean = lerp(0.9, 0.15, back) * v; CF.exp = 'choque'; CF.boca = 'grito'; CF.olhoTam *= 1.3; CF.escuros = t < C6.freia + 0.25 ? 1 : 0; CF.olhar = [1, 0.2]; CF.frente = [true, true]; maoEm(CF, 1, 760, 1150); maoEm(CF, -1, 700, 1200);
    for (const Q of [P[3], P[5]]) { Q.lean = 0.25 * (1 - back); Q.exp = 'choque'; Q.boca = 'o'; Q.olhar = [-1, 0]; }
    sh = shake(t, impulse(t, C6.freia, 2.2, 0.5));
  }
  if (t > C6.calma) { CF.exp = 'preocupado'; CF.boca = 'forcado'; CF.sorrisoW = 0.6; CF.blush = 0.9; CF.olhar = [0, 0]; CF.rostoX = 0; CF.suor = 1; CF.lean = 0.05; const [hx, hy] = CF.cabeca(); CF.frente = [true, false]; maoEm(CF, -1, hx - 50, hy - 50); for (const Q of [P[3], P[5]]) { Q.exp = 'normal'; Q.boca = 'lado'; Q.olhar = [-1, 0]; Q.palp = 0.3; } }
  let cv; const [hx, hy] = CF.cabeca();
  if (t < C6.freia) { const v = prog(t, c6.inicio, C6.freia); cv = [lerp(400, hx - 40, v), lerp(1380, hy + 80, v), lerp(1.6, 2.6, easeInOut(v))]; }
  else if (t < C6.calma) cv = [580, 1360, 1.35];
  else cv = [lerp(580, hx, sstep(C6.calma, C6.calma + 0.4, t)), lerp(1360, hy + 180, sstep(C6.calma, C6.calma + 0.4, t)), lerp(1.35, 1.9, sstep(C6.calma, C6.calma + 0.4, t))];
  cam(st, cv[0], cv[1], cv[2], sh);
  onibus(st, t, { vel: t > C6.freia ? Math.max(0, 1 - fr * 1.5) : 1, extra: c => { if (t < C6.freia) bancoOnibus(c, 420, CHAO - 150, 1.1); for (const Q of [P[5], P[3]]) Q.draw(c, t); line(c, [[760, 470], [760, CHAO]], '#c8ccd4', 14); CF.draw(c, t);
    if (t > C6.freia + 0.2) { const v = prog(t, C6.freia + 0.2, C6.freia + 1.0); c.save(); c.translate(lerp(700, 980, v), lerp(1200, 1735, easeOut(Math.min(1, v * 1.2))) - Math.abs(Math.sin(v * 8)) * 30 * (1 - v)); c.rotate(v * 7); for (const s of [-1, 1]) ellipse(c, s * 24, 0, 22, 16, '#121216', { lw: 4 }); line(c, [[-4, -4], [4, -4]], '#121216', 5); c.restore(); } } });
  if (t < C6.freia) { phonk(st, sstep(c6.inicio, c6.inicio + 0.6, t)); cinema(st, sstep(c6.inicio, c6.inicio + 0.6, t)); }
  else cinema(st, 1 - sstep(C6.freia, C6.freia + 0.15, t));
  letreiro(st, t, C6.letr, c6.fim + 1, '', { y: 560, tam: 140, larg: 1000, rot: -0.04, sai: 0.01, cor: ['#ffffff', '#ffffff', '#ffd21f'], linhas: ['ÀS VEZES VOCÊ', 'SÓ ESTÁ ESPERANDO', 'O ÔNIBUS.'] });
} }) };
