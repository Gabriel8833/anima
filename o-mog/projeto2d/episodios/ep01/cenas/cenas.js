// MOGGADO — cenas 1 a 6 (~65 s, humor)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { CHAO, tinta, luz, desatura, telaDe, centro, CI, letreiro, carimbo, barraAutoestima, cartaoAmog, QZ, quarto2000, forum, academia, halter, PD, padaria, balcao,
  regua, trenaMao, paquimetro, espelhoMao, paoMao, sacoPao, celularMao, teodolito, auraDerrota, brilhos } from '../../../cenarios/mog.js';
import { banheiro, PS } from '../../../cenarios/peso.js';
import { comumM, galaM, fisicM, baixinhoM, nerdM, jovemM, pedestre, padeiraP } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;

// ---------- elenco ----------
const PR = comumM(), GA = galaM(), MD = galaM('#b8283a', '#3a2414'), FS = fisicM(), BX = baixinhoM(), NR = nerdM(), PA = padeiraP();
const J = [0, 1, 2, 3, 4].map(i => jovemM(i));
const P = [0, 1, 2, 3, 4, 5].map(i => pedestre(i));
const TODOS = [PR, GA, MD, FS, BX, NR, PA, ...J, ...P];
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
const SIL = ['aberta', 'meia', 'o', 'meia', 'aberta', 'reta', 'meia', 'o'];
function fala(Q, t, a, b, fechada = 'reta') { if (t < a || t > b) return false; const i = Math.floor((t - a) * 8); Q.boca = SIL[i % SIL.length]; if (b - t < 0.1) Q.boca = fechada; return true; }
function papo(Q, t, o) { const k = Math.sin(t * 1.3 + o * 2.1) + Math.sin(t * 2.3 + o) * 0.4; if (k > 0.5) Q.boca = SIL[Math.floor(t * 8 + o) % 8]; }
function ri(Q, t) { Q.exp = 'feliz'; Q.boca = 'aberta'; Q.headY += Math.abs(Math.sin(t * 14)) * 8; }
// flex de bíceps (os dois braços para cima)
function flex(Q, k = 1, t = 0) { const p = Math.sin(t * 9) * 0.06; Q.bracos(lerp(0.15, 1.6, k) + p, lerp(0.3, -1.35, k), lerp(0.15, 1.6, k) - p, lerp(0.3, -1.35, k)); }
function cam(st, x, y, z, shk = [0, 0]) { st.setCam(x, y, z, 0, shk); }
const sombraChao = (c, x, y, r) => { c.save(); c.globalAlpha = 0.28; c.fillStyle = '#1a1424'; c.beginPath(); c.ellipse(x, y, r, r * 0.16, 0, 0, TAU); c.fill(); c.restore(); };
// linhas de velocidade em volta (tela)
function linhasVel(st, t, a = 1, cor = '#ffffff') { if (a <= 0.01) return; const c = st.c, r = rng(Math.floor(t * 20)); c.save(); c.globalAlpha = a; for (let i = 0; i < 40; i++) { const an = r() * TAU, r0 = 520 + r() * 200, r1 = r0 + 300 + r() * 500; line(c, [[W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0], [W / 2 + Math.cos(an) * r1, H / 2 + Math.sin(an) * r1]], cor, 4 + r() * 6); } c.restore(); }
// borda de "imaginação" (nuvem em volta da tela)
function bordaSonho(st, t, a) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(W / 2, H / 2, 380 + 20 * Math.sin(t * 3), W / 2, H / 2, 1100); g.addColorStop(0, 'rgba(246,240,255,0)'); g.addColorStop(0.55, 'rgba(246,240,255,0.55)'); g.addColorStop(1, 'rgba(246,240,255,1)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; c.globalAlpha = a * 0.5 * (1 - u); circle(c, W / 2 + 330 + 60 * Math.sin(i), 260 + 40 * i, 20 + 30 * u, '#ffffff', { lw: 4 }); } c.restore(); }
// corações voando (tela)
function coracoes(st, t, a, x, y, n = 8) { if (a <= 0.01) return; const c = st.c; for (let i = 0; i < n; i++) { const u = ((t * 0.7 + i / n) % 1), xx = x + Math.sin(i * 2.3 + t * 2) * 120, yy = y - u * 500; c.save(); c.globalAlpha = a * (1 - u); c.translate(xx, yy); c.scale(1 + u, 1 + u); shape(c, cc => { cc.moveTo(0, 12); cc.bezierCurveTo(-30, -10, -14, -34, 0, -16); cc.bezierCurveTo(14, -34, 30, -10, 0, 12); }, '#ff4a6a', { lw: 4 }); c.restore(); } }

// =============================== CENA 1 — MOGGADO (0–10,85) ===============================
const C1 = { ve: pal('1a', 4), comenta: pal('1a', 9), mog: pal('1a', 14), b: I('1b'), bonito: pal('1b', 9), derrota: pal('1b', 12) };
export const c1 = { inicio: 0, fim: I('2a'), criar: st => ({ desenhar(t) {
  // o protagonista anda feliz; o galã chega em câmera lenta
  const xPR = lerp(-180, 470, easeOut(prog(t, 0, C1.ve + 0.3)));
  base(PR, xPR, 1700, t, 1); PR.boca = 'bico'; PR.olhar = [1, -0.1]; PR.rostoX = 8; if (t < C1.ve + 0.3) anda(PR, t, 7);
  const xGA = lerp(1500, 800, easeOut(prog(t, 1.0, C1.comenta + 0.4)));
  base(GA, xGA, 1720, t, 2); GA.vento = 1; GA.boca = 'sorriso'; GA.palp = 0.3; GA.olhar = [-0.6, 0.2]; GA.rostoX = -8; if (t < C1.comenta + 0.4) anda(GA, t, 2.6);
  base(P[0], 150, 1730, t, 3); base(P[1], 20, 1700, t, 4); P[0].olhar = [1, 0]; P[1].olhar = [1, 0]; P[0].rostoX = 8; P[1].rostoX = 8;
  const choque = t > C1.ve;
  if (choque) { PR.walk = null; PR.boca = 'reta'; PR.olhar = [1, -0.6]; PR.exp = 'normal'; }
  if (t > C1.comenta) { P[0].frente = [false, true]; maoEm(P[0], 1, PR.x - 60, 1400); ri(P[0], t); P[1].exp = 'feliz'; P[1].boca = 'sorriso'; P[1].frente = [false, true]; maoEm(P[1], 1, P[1].x + 40, P[1].cabeca()[1] + 60); }
  const mog = t > C1.mog;
  if (mog) { PR.exp = 'choque'; PR.boca = 'o'; PR.olhoTam *= 1.25; PR.pupila = 0.5; PR.suor = 1; PR.tremor = 0.3; }
  if (t > C1.b) { const v = prog(t, C1.b, C1.derrota); PR.s = lerp(1, 0.78, easeOut(v)); PR.exp = 'preocupado'; PR.boca = 'triste'; PR.mareja = 0.8; PR.palp = 0.3; PR.olhar = [0.8, -1]; PR.headY += 10 * v; PR.tremor = 0.1;
    GA.olhar = [-1, 0.5]; GA.boca = 'sorriso'; GA.sorrisoW = 1.3; if (t > C1.bonito - 0.6) flex(GA, sstep(C1.bonito - 0.6, C1.bonito, t), t); }
  if (t > C1.derrota) { const v = easeBack(prog(t, C1.derrota, C1.derrota + 0.5)); PR.lean = -1.45 * clamp(v); PR.exp = 'fechado'; PR.boca = 'o'; PR.mareja = 0; PR.y = 1700 - 20 * v; PR.semSombra = true; }
  // câmera
  let cv, shk = [0, 0];
  if (t < C1.ve) cv = [PR.x + 180, 1400, 1.3];
  else if (t < C1.mog) { const v = easeInOut(prog(t, C1.ve, C1.ve + 1.2)); cv = [lerp(PR.x + 180, 640, v), lerp(1400, 1320, v), lerp(1.3, 1.05, v)]; }
  else if (t < C1.b) { const [hx, hy] = PR.cabeca(), v = easeOut(prog(t, C1.mog, C1.mog + 0.35)); cv = [lerp(640, hx, v), lerp(1320, hy + 20, v), lerp(1.05, 3.0, v)]; shk = shake(t, impulse(t, C1.mog, 1.6, 0.5)); }
  else { const v = easeInOut(prog(t, C1.b, C1.b + 0.9)), [hx, hy] = PR.cabeca(); cv = [lerp(hx, 650, v), lerp(hy + 20, 1330, v), lerp(3.0, 1.15, v)]; shk = shake(t, impulse(t, C1.derrota + 0.3, 1.2, 0.4)); }
  cam(st, cv[0], cv[1], cv[2], shk);
  centro(st, t, { k: mog ? 0.25 : 0, extra: c => {
    if (mog && t < C1.derrota + 1) { const [hx, hy] = PR.cabeca(); auraDerrota(c, PR.x, hy + 100, 260 * PR.s, t, sstep(C1.mog, C1.mog + 0.3, t)); }
    glow(c, GA.x, GA.cabeca()[1] + 120, 360, '#fff2c0', 0.35 * sstep(1.0, 2.5, t));
    for (const Q of [P[1], P[0], GA, PR]) Q.draw(c, t);
    if (t > C1.derrota) sombraChao(c, PR.x - 120, 1704, 150);
    brilhos(c, GA.x, GA.cabeca()[1], t, sstep(1.2, 2.2, t), 6, 170);
    if (t > C1.bonito - 0.3) { const [hx, hy] = GA.cabeca(); sparkle(c, hx + 6, hy + 46, 30 * win(t, C1.bonito - 0.3, C1.bonito, C1.bonito + 0.5, C1.bonito + 0.9), '#ffffff', 1); }
  } });
  if (mog) desatura(st, 0.6 * sstep(C1.mog, C1.mog + 0.3, t));
  linhasVel(st, t, win(t, C1.mog, C1.mog + 0.05, C1.mog + 0.5, C1.mog + 1.0) * 0.7);
  carimbo(st, t, C1.mog + 0.05, C1.b + 1.4, 'MOGGADO', { y: 470 });
  if (t > C1.derrota + 0.3) st.overlay('#3a1a5a', 0.25 * sstep(C1.derrota + 0.3, C1.derrota + 0.8, t));
} }) };

// =============================== CENA 2 — O FÓRUM DOS ANOS 2000 (10,85–26,5) ===============================
const C2 = { sala: I('2a') + 1.1, mog: pal('2b', 2), amog: pal('2b', 10), card: pal('2b', 11), alfa: pal('2b', 18), comun: I('2c') - 0.2, digita: F('2c', 0.55) };
const TELA = [QZ.tela[0] + QZ.tela[2] / 2, QZ.tela[1] + QZ.tela[3] / 2];
export const c2 = { inicio: I('2a'), fim: I('3a') - 0.4, criar: st => ({ desenhar(t) {
  const seat = QZ.mesa + 40, alfa = t > C2.alfa && t < E('2b') + 0.3;
  base(NR, 0, 0, t, 2);
  if (!alfa) { sentado(NR, 900, seat, CHAO - seat); NR.olhar = [-1, -0.2]; NR.rostoX = -12; NR.exp = 'normal'; NR.boca = 'reta'; NR.frente = [true, true];
    const fr = t > C2.digita ? 22 : 12, k = Math.sin(t * fr) * 14, k2 = Math.sin(t * fr + 2) * 14;
    maoEm(NR, -1, 640 + k, QZ.mesa - 30 - Math.abs(k)); maoEm(NR, 1, 720 - k2, QZ.mesa - 30 - Math.abs(k2));
    if (t > C2.mog && t < C2.card) { NR.exp = 'raiva'; NR.boca = 'torto'; }
    if (t > C2.comun) { NR.exp = 'raiva'; NR.boca = 'torto'; NR.suor = t > C2.digita ? 1 : 0; NR.tremor = t > C2.digita ? 0.25 : 0; }
  } else { const v = prog(t, C2.alfa, C2.alfa + 0.5); NR.x = 860; NR.y = CHAO - 150 * easeOut(v); NR.semSombra = v > 0.1; flex(NR, easeBack(v), t); NR.exp = 'feliz'; NR.boca = 'aberta'; NR.olhar = [0, -0.3]; NR.headY -= 6; }
  let cv;
  if (t < C2.sala) { const v = prog(t, c2.inicio, C2.sala); cv = [lerp(700, 660, v), lerp(1250, 1240, v), lerp(1.3, 1.6, v)]; }
  else if (t < C2.mog) { const v = easeInOut(prog(t, C2.sala, C2.mog)); cv = [lerp(660, TELA[0], v), lerp(1240, TELA[1], v), lerp(1.6, 2.6, v)]; }
  else if (t < C2.alfa) cv = [TELA[0], TELA[1], lerp(2.6, 2.9, prog(t, C2.mog, C2.alfa))];
  else if (alfa) { const v = easeOut(prog(t, C2.alfa, C2.alfa + 0.4)); cv = [lerp(TELA[0], 820, v), lerp(TELA[1], 1300, v), lerp(2.9, 1.35, v)]; }
  else if (t < C2.digita) { const v = easeInOut(prog(t, E('2b') + 0.3, E('2b') + 1.0)); cv = [TELA[0], TELA[1], lerp(2.2, 2.6, v)]; }
  else { const v = easeOut(prog(t, C2.digita, C2.digita + 0.5)); cv = [lerp(TELA[0], 660, v), lerp(TELA[1], 1240, v), lerp(2.6, 1.6, v)]; }
  const shk = t > C2.digita ? shake(t, 0.25, 30) : shake(t, impulse(t, C2.amog, 0.8, 0.3));
  cam(st, cv[0], cv[1], cv[2], shk);
  const tela = (c, x, y, w, h) => forum(c, x, y, w, h, t, { tema: 'seducao', amog: sstep(C2.mog, C2.amog, t) * (t < C2.comun ? 1 : 0), destaque: win(t, C2.amog, C2.amog + 0.2, C2.card + 0.4, C2.card + 0.8), rolar: t > C2.comun ? (t - C2.comun) * 260 : 0 });
  quarto2000(st, t, { tela, extra: c => {
    // cadeira gamer
    if (!alfa) { rrect(c, 820, seat - 300, 170, 320, 30, '#2a2a34', { lw: 5 }); rrect(c, 800, seat, 210, 34, 10, '#2a2a34', { lw: 5 }); line(c, [[905, seat + 34], [905, CHAO - 30]], '#5a5a62', 12); line(c, [[840, CHAO - 20], [970, CHAO - 20]], '#5a5a62', 10); }
    else { rrect(c, 760, CHAO - 150, 200, 34, 10, '#2a2a34', { lw: 5 }); line(c, [[860, CHAO - 116], [860, CHAO - 20]], '#5a5a62', 12); }
    NR.draw(c, t);
    if (t > C2.digita) { const r = rng(Math.floor(t * 12)); for (let i = 0; i < 6; i++) { const u = (t * 3 + i / 6) % 1, x = 460 + r() * 280, y = QZ.mesa - 30 - u * 260; c.save(); c.globalAlpha = 1 - u; c.translate(x, y); c.rotate(u * 6 + i); rrect(c, -14, -10, 28, 20, 4, '#e2d8bc', { lw: 3 }); c.restore(); } }
    if (alfa) { const [hx, hy] = NR.cabeca(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 420, '#ffd070', 0.6); c.restore(); }
  } });
  // rebobinando (de onde veio?)
  if (t < C2.sala) { const k = 1 - sstep(C2.sala - 0.5, C2.sala, t), c = st.c, r = rng(Math.floor(t * 24)); tinta(st, '#c8a070', 0.5 * k, 'color'); c.save(); c.globalAlpha = 0.5 * k; for (let i = 0; i < 6; i++) { const y = r() * H; c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(0, y, W, 6 + r() * 20); } c.restore();
    c.save(); c.globalAlpha = k; c.translate(W / 2, 640); for (const dx of [-60, 40]) poly(c, [[dx + 60, -60], [dx + 60, 60], [dx - 40, 0]], '#ffffff', { lw: 8 }); c.restore(); }
  if (t > C2.comun && t < C2.digita) { const c = st.c; for (let i = 0; i < 6; i++) { const a = C2.comun + 0.2 + i * 0.35; if (t < a) continue; const u = sstep(a, a + 0.25, t), x = [260, 800, 340, 760, 220, 860][i], y = [560, 640, 1320, 1240, 940, 980][i]; c.save(); c.translate(x, y); c.scale(u, u); rrect(c, -90, -60, 180, 110, 24, '#ffffff', { lw: 6 }); poly(c, [[-30, 48], [-10, 48], [-40, 80]], '#ffffff', { lw: 6 });
    if (i % 3 === 0) shape(c, cc => { cc.moveTo(0, 26); cc.bezierCurveTo(-46, -4, -22, -46, 0, -18); cc.bezierCurveTo(22, -46, 46, -4, 0, 26); }, '#ff4a6a', { lw: 4 });
    else if (i % 3 === 1) { line(c, [[-40, 20], [-10, -10], [10, -36]], '#fbf7ef', 22); line(c, [[-40, 20], [-10, -10], [10, -36]], null, 0); circle(c, 8, -32, 20, '#fbf7ef', { lw: 4 }); line(c, [[-50, 24], [-6, -10]], '#2b1f2a', 4); }
    else for (const dx of [-36, 0, 36]) circle(c, dx, -4, 11, '#5a6a8a', { stroke: null }); c.restore(); } }
  cartaoAmog(st, t, C2.card, C2.alfa + 0.1, { y: 640 });
} }) };

// =============================== CENA 3 — FÓRUNS DE MUSCULAÇÃO E A ACADEMIA (26,5–39,8) ===============================
const C3 = { chan: pal('3a', 11), gym: I('3b') - 0.3, alto: pal('3b', 9), bonito: pal('3b', 10), musc: pal('3b', 12), olha: pal('3b', 13), cima: pal('3b', 15), senta: pal('3b', 17), fig: pal('3b', 20) };
function postFoto(c, x, y, w, h, t, chan) { rrect(c, x, y, w, h, 4, chan ? '#f8eee8' : '#ffffff', { stroke: chan ? '#d9bfb7' : '#c0c0c8', lw: 3 }); rrect(c, x + 10, y + 10, w * 0.55, h - 20, 2, '#3a3e48', { stroke: null });
  const cx = x + 10 + w * 0.275, cy = y + h - 14; if (chan) { c.save(); c.fillStyle = '#fbf7ef'; c.beginPath(); c.arc(cx - 40, cy - 90, 14, 0, TAU); c.fill(); c.fillRect(cx - 52, cy - 76, 24, 60); c.beginPath(); c.arc(cx + 20, cy - 150, 20, 0, TAU); c.fill(); c.fillRect(cx - 10, cy - 128, 62, 112); c.restore(); }
  else { const k = 1 + 0.08 * Math.sin(t * 6); c.save(); c.fillStyle = '#fbf7ef'; c.beginPath(); c.arc(cx, cy - 140, 18, 0, TAU); c.fill(); c.fillRect(cx - 34, cy - 118, 68, 70); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * 52, cy - 130, 22 * k, 14 * k, s * 0.6, 0, TAU); c.fill(); } c.fillRect(cx - 24, cy - 48, 48, 40); c.restore(); }
  for (let k = 0; k < 4; k++) rrect(c, x + w * 0.62, y + 16 + k * 22, w * 0.32 * (k % 2 ? 0.7 : 1), 10, 3, '#a8a8b0', { stroke: null }); }
export const c3 = { inicio: I('3a') - 0.4, fim: I('4a') - 0.2, criar: st => ({ desenhar(t) {
  if (t < C3.gym) {   // o fórum de musculação e o imageboard
    const chan = t > C3.chan, u = prog(t, c3.inicio, C3.gym);
    cam(st, TELA[0], TELA[1], lerp(2.3, 2.9, u), shake(t, impulse(t, C3.chan, 1.2, 0.25)));
    quarto2000(st, t, { tela: (c, x, y, w, h) => { forum(c, x, y, w, h, t, { tema: chan ? 'chan' : 'musculacao', rolar: (t - c3.inicio) * 90 }); postFoto(c, x + 14, y + 60 + (chan ? 0 : 6), w - 28, 170, t, chan); } });
    if (Math.abs(t - C3.chan) < 0.15) { const c = st.c, r = rng(Math.floor(t * 30)); c.save(); for (let i = 0; i < 8; i++) { c.fillStyle = ['rgba(255,0,80,0.4)', 'rgba(0,255,200,0.4)'][i % 2]; c.fillRect(0, r() * H, W, 20 + r() * 60); } c.restore(); }
    return;
  }
  // academia: o baixinho e o fisiculturista lado a lado
  base(FS, 700, 1720, t, 2); base(BX, 380, 1730, t, 1);
  FS.olhar = [0, -0.2]; FS.boca = 'reta'; FS.palp = 0.25; BX.olhar = [1, -0.8]; BX.rostoX = 8; BX.boca = 'reta';
  const v0 = easeOut(prog(t, C3.gym, C3.gym + 0.6)); FS.x = lerp(1400, 700, v0); BX.x = lerp(-300, 380, v0);
  if (t > C3.bonito) { FS.boca = 'sorriso'; FS.sorrisoW = 1.2; FS.olhar = [-0.5, 0.2]; }
  if (t > C3.musc) { const k = sstep(C3.musc, C3.musc + 0.35, t); flex(FS, easeBack(k), t); FS.d.biceps = 1.15 + 0.35 * k + 0.06 * Math.sin(t * 9); FS.veia = k; FS.exp = 'raiva'; FS.boca = 'grito'; FS.tremor = 0.2 * k; }
  if (t > C3.olha) { BX.olhar = [0, 1]; BX.rostoX = 0; BX.bracos(0.7, 0.2, 0.7, 0.2); BX.exp = 'preocupado'; }
  if (t > C3.cima) { BX.olhar = [1, -1]; BX.rostoX = 10; BX.bracos(0.15, 0.1, 0.15, 0.1); BX.boca = 'tremendo'; BX.mareja = 0.7; }
  const sen = sstep(C3.senta, C3.senta + 1.6, t);
  if (sen > 0) { BX.semSombra = true; BX.y = 1730 + 150 * BX.s * sen; BX.pernas = [perna(-30, lerp(0, -150, sen), -40 - 30 * sen, lerp(-80, -250, sen)), perna(30, lerp(0, -150, sen), 40 + 30 * sen, lerp(-80, -250, sen))];
    BX.frente = [true, true]; BX.ik(-1, lerp(-55, -40, sen), lerp(-150, -230, sen)); BX.ik(1, lerp(55, 40, sen), lerp(-150, -230, sen)); BX.headY += 40 * sen; BX.lean = 0.25 * sen; BX.olhar = [0, 1]; BX.palp = 0.4 * sen; BX.boca = 'triste'; }
  const fig = sstep(C3.fig, C3.fig + 0.6, t);
  let cv;
  if (t < C3.alto) cv = [lerp(560, 580, v0), 1420, 1.3];
  else if (t < C3.olha) { const v = easeInOut(prog(t, C3.alto, C3.musc)), [fx, fy] = FS.cabeca(); cv = [lerp(560, fx, v), lerp(1480, fy + 300, v), lerp(1.3, 1.45, v)]; }
  else if (t < C3.senta) { const [bx, by] = BX.cabeca(); cv = [bx + 120, by - 40, 2.0]; }
  else { const v = easeInOut(prog(t, C3.senta, C3.senta + 1.4)); cv = [lerp(500, 560, v), lerp(1400, 1360, v), lerp(1.7, 1.2, v)]; }
  cam(st, cv[0], cv[1], cv[2], shake(t, impulse(t, C3.musc, 1.0, 0.4)));
  academia(st, t, { extra: c => { if (fig > 0) { c.save(); c.globalAlpha = 1 - 0.45 * fig; c.filter = `grayscale(${fig}) blur(${3 * fig}px)`; BX.draw(c, t); c.restore(); } else BX.draw(c, t); if (sen > 0) sombraChao(c, BX.x, 1734, 90); FS.draw(c, t);
    if (t > C3.musc) { const [hx, hy] = FS.cabeca(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, FS.x, hy + 200, 520, '#ffd070', 0.45 * sstep(C3.musc, C3.musc + 0.4, t)); c.restore(); }
    if (t > C3.bonito - 0.2) { const [hx, hy] = FS.cabeca(); sparkle(c, hx + 8, hy + 38 * FS.s, 34 * win(t, C3.bonito - 0.2, C3.bonito + 0.1, C3.bonito + 0.6, C3.bonito + 1.0), '#ffffff', 1); }
    if (t > C3.alto && t < C3.musc) { const [bx, by] = BX.cabeca(), [fx, fy] = FS.cabeca(), x = 560, k = sstep(C3.alto, C3.alto + 0.4, t); c.save(); c.globalAlpha = k; line(c, [[x - 30, by - 70], [x + 30, by - 70]], '#ffd21f', 8); line(c, [[x - 30, fy - 90 * FS.s], [x + 30, fy - 90 * FS.s]], '#ffd21f', 8); line(c, [[x, by - 70], [x, lerp(by - 70, fy - 90 * FS.s, k)]], '#ffd21f', 6); c.restore(); }
  } });
  if (fig > 0) tinta(st, '#9aa0b0', 0.0);
} }) };

// =============================== CENA 4 — MEMES, TIKTOK E LOOKSMAXXING (39,8–45,4) ===============================
const C4 = { a: I('4a') - 0.2, b: I('4a') + 1.3, c: I('4a') + 2.6, d: I('4a') + 3.8 };
function rosto(c, Q, x, y, s, t) { base(Q, 0, 0, t, 1); Q.s = s; Q.x = x; Q.y = y + 300 * s; Q.semSombra = true; Q.draw(c, t); return Q; }
export const c4 = { inicio: I('4a') - 0.2, fim: I('5a') - 1.45, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[C4.a, 'feed'], [C4.b, 'espelho'], [C4.c, 'academia'], [C4.d, 'mede']]);
  if (fase === 'feed') {   // o feed: rosto contra rosto, mandíbula contra mandíbula
    const u = prog(t, C4.a, C4.b), sw = easeInOut(sstep(0.5, 0.62, u)), c = st.c;
    vgrad(c, 0, 0, W, H, [[0, '#1a1a2a'], [1, '#2a2040']]);
    c.save(); c.translate(W / 2, H / 2 + 40); c.rotate(Math.sin(t * 2) * 0.02); c.scale(0.98 + 0.04 * u, 0.98 + 0.04 * u);
    rrect(c, -380, -800, 760, 1600, 80, '#111116', { lw: 8 }); c.beginPath(); c.roundRect(-350, -770, 700, 1540, 60); c.clip();
    for (const [k, off] of [[0, -sw * 1540], [1, 1540 - sw * 1540]]) { c.save(); c.translate(0, off); c.beginPath(); c.rect(-350, k ? -770 : -770, 700, 1540); c.clip();
      vgrad(c, -350, -770, 700, 770, [[0, k ? '#3a6ad8' : '#e2473a'], [1, k ? '#2a4aa8' : '#a82a2a']]); vgrad(c, -350, 0, 700, 770, [[0, '#2fb5a5'], [1, '#1f7a74']]);
      const A = k ? J[2] : J[0], B = k ? FS : GA;
      c.save(); c.beginPath(); c.rect(-350, -770, 700, 770); c.clip(); rosto(c, A, 0, -400, 2.4, t); c.restore();
      c.save(); c.beginPath(); c.rect(-350, 0, 700, 770); c.clip(); rosto(c, B, 0, 370, 2.4, t); c.restore();
      if (k) { for (const yy of [-400, 370]) { c.save(); c.globalAlpha = 0.9; c.setLineDash([16, 10]); rrect(c, -190, yy + 50, 380, 190, 50, null, { stroke: '#ffd21f', lw: 9 }); c.restore(); } }
      c.save(); c.translate(250, 0); c.scale(1.6, 1.6); poly(c, [[-30, -40], [20, -40], [0, -5], [40, -5], [-20, 60], [0, 15], [-40, 15]], '#ffd21f', { lw: 5 }); c.restore();
      c.restore(); }
    for (let i = 0; i < 4; i++) circle(c, 290, -200 + i * 130, 34, 'rgba(255,255,255,0.85)', { lw: 4 });
    c.restore();
    coracoes(st, t, 1, W / 2 + 290, H / 2 + 300, 7);
    const dedo = u > 0.42 && u < 0.66; if (dedo) { const y = lerp(1500, 900, sstep(0.45, 0.62, u)); circle(c, W / 2 + 60, y, 70, '#fbf7ef', { lw: 6 }); }
    return;
  }
  if (fase === 'espelho') {   // régua no maxilar diante do espelho
    const u = prog(t, C4.b, C4.c); let cab = [540, 900];
    const reflexo = c => { base(J[1], 540, 1500, t, 1); J[1].s *= 1.6; J[1].exp = 'normal'; J[1].aperta = 0.5; J[1].boca = 'reta'; J[1].olhar = [0, 0.4]; J[1].maoD = regua(0.15, 240, '#f4c430'); J[1].frente = [false, true]; const [hx, hy] = J[1].cabeca(); maoEm(J[1], 1, hx + 125, hy + 150 + Math.sin(t * 8) * 6); J[1].queixo = 0.2; J[1].draw(c, t); cab = J[1].cabeca(); };
    cam(st, 540, lerp(1060, 1020, u), lerp(1.9, 2.15, u));
    banheiro(st, t, { reflexo, agua: 0 });
    return;
  }
  if (fase === 'academia') {   // o cara que leva um espelho para a academia
    const u = prog(t, C4.c, C4.d);
    base(J[3], lerp(-100, 420, easeOut(sstep(0, 0.5, u))), 1720, t, 3); if (u < 0.5) anda(J[3], t, 7); J[3].maoD = espelhoMao(340); J[3].frente = [false, true]; maoEm(J[3], 1, J[3].x + 150, 1500); maoEm(J[3], -1, J[3].x + 110, 1440);
    J[3].olhar = [1, -0.2]; J[3].rostoX = 10; J[3].boca = 'sorriso'; J[3].exp = 'feliz'; if (u > 0.55) { J[3].palp = 0.2; J[3].exp = 'normal'; J[3].boca = 'bico'; J[3].headTilt = 0.15; }
    base(FS, 900, 1720, t, 2); FS.olhar = [-1, 0]; FS.rostoX = -10; FS.exp = 'choque'; FS.boca = 'o'; FS.frente = [true, true]; FS.ik(-1, -40, -260); FS.ik(1, 40, -260); FS.maoD = c => halter(c, 0, 0, 1.2);
    cam(st, 600, 1340, 1.15, shake(t, impulse(t, C4.c, 0.8, 0.3)));
    academia(st, t, { extra: c => { FS.draw(c, t); J[3].draw(c, t); } });
    return;
  }
  // medindo tudo: altura costas com costas, paquímetro na mandíbula, trena
  const u = prog(t, C4.d, c4.fim);
  base(J[0], 380, 1720, t, 1); base(J[4], 560, 1720, t, 2); base(J[2], 760, 1730, t, 3);
  J[0].olhar = [1, -0.3]; J[4].olhar = [-1, -0.3]; J[0].exp = 'raiva'; J[4].exp = 'raiva'; J[0].boca = 'torto'; J[4].boca = 'torto'; J[0].headY -= 14; J[4].headY -= 14; J[0].frente = [false, true]; maoEm(J[0], 1, 470, J[0].cabeca()[1] - 90); J[0].maoD = regua(1.57, 200, '#f4c430');
  J[2].maoD = paquimetro(0.5 + 0.3 * Math.sin(t * 6)); J[2].frente = [true, true]; maoEm(J[2], 1, 650, J[4].cabeca()[1] + 120); J[2].olhar = [-1, 0.2]; J[2].rostoX = -10; J[2].aperta = 0.5; J[2].boca = 'bico'; J[2].maoE = trenaMao(160, 3.1); maoEm(J[2], -1, 760, 1520);
  cam(st, 600, 1360 - 40 * u, lerp(1.8, 1.3, easeOut(u)));
  centro(st, t, { extra: c => { for (const Q of [J[0], J[4], J[2]]) Q.draw(c, t); } });
} }) };

// =============================== CENA 5 — A PADARIA (45,4–52,6) ===============================
const C5 = { porta: I('5a') - 0.1, olha: pal('5a', 8), si: pal('5a', 9), imag: pal('5a', 12), barra: pal('5a', 6) };
function padariaGente(t, comPA = true) {
  base(PA, 1000, 1560, t, 3); PA.olhar = [-1, 0]; PA.rostoX = -8; PA.boca = 'sorriso';
  base(P[2], 980, 1740, t, 4); P[2].olhar = [-1, -0.2]; P[2].rostoX = -10; base(P[4], 820, 1760, t, 5); P[4].olhar = [-1, 0]; P[4].rostoX = -6;
}
export const c5 = { inicio: I('5a') - 1.45, fim: I('6a') - 0.3, criar: st => ({ desenhar(t) {
  padariaGente(t);
  const xPR = lerp(-380, 520, easeOut(prog(t, c5.inicio, C5.porta - 0.2)));
  base(PR, xPR, 1720, t, 1); PR.boca = 'bico'; PR.exp = 'feliz'; PR.olhar = [1, -0.2]; PR.rostoX = 10; if (t < C5.porta - 0.3) anda(PR, t, 7);
  const md = t > C5.porta, mu = prog(t, C5.porta, C5.porta + 3.2);
  base(MD, lerp(-420, 120, easeOut(mu)), 1720, t, 2); MD.vento = 1; MD.cabeloLongo = true; MD.palp = 0.35; MD.boca = 'sorriso'; MD.olhar = [1, 0]; MD.rostoX = 8; if (mu < 1) anda(MD, t * 0.45, 5.5); MD.alpha = md ? 1 : 0;
  if (md) { for (const Q of [PA, P[2], P[4]]) { Q.olhar = [-1, -0.2]; Q.rostoX = -10; Q.exp = 'choque'; Q.boca = 'o'; Q.blush = 0.8; } PA.frente = [false, true]; maoEm(PA, 1, PA.x - 10, PA.cabeca()[1] + 80); PR.olhar = [-1, -0.2]; PR.rostoX = -10; PR.exp = 'normal'; PR.boca = 'reta'; PR.walk = null; }
  if (t > C5.olha) { PR.olhar = [0, 1]; PR.rostoX = 0; PR.bracos(0.6, 0.2, 0.6, 0.2); PR.exp = 'preocupado'; }
  if (t > C5.si) { PR.olhar = [-1, -0.3]; PR.rostoX = -10; PR.bracos(0.15, 0.1, 0.15, 0.1); PR.boca = 'tremendo'; }
  const imag = t > C5.imag;
  let cv;
  if (!md) cv = [xPR + 120, 1380, 1.5];
  else if (t < C5.olha) { const v = easeInOut(prog(t, C5.porta, C5.porta + 0.8)); cv = [lerp(640, 420, v), lerp(1380, 1340, v), lerp(1.5, 1.05, v)]; }
  else if (!imag) { const [hx, hy] = PR.cabeca(); cv = [hx, hy + 120, 2.1]; }
  else { const [hx, hy] = PR.cabeca(); cv = [hx, hy + 40, lerp(2.6, 3.1, prog(t, C5.imag, c5.fim))]; }
  cam(st, cv[0], cv[1], cv[2], shake(t, impulse(t, C5.porta, 0.5, 0.4)));
  if (imag) { const q = -0.85 * sstep(C5.imag + 0.2, E('5a') - 0.3, t); PR.queixo = q; PR.exp = 'choque'; PR.boca = 'o'; PR.olhoTam *= 1.15; PR.olhar = [0, 0.4]; PR.tremor = 0.2; }
  padaria(st, t, { porta: sstep(C5.porta - 0.2, C5.porta + 0.3, t), brilho: md ? 0.8 * (1 - 0.5 * mu) : 0, extra: c => {
    PA.draw(c, t); balcao(c, 640, 1500, t); P[4].draw(c, t); P[2].draw(c, t);
    if (md) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, MD.x, MD.cabeca()[1] + 140, 420, '#fff2c0', 0.5); c.restore(); MD.draw(c, t); brilhos(c, MD.x, MD.cabeca()[1], t, 1, 7, 190); }
    PR.draw(c, t);
  } });
  if (md && !imag) { const c = st.c, k = win(t, C5.porta, C5.porta + 0.3, C5.olha - 0.2, C5.olha); c.save(); c.globalAlpha = 0.25 * k; for (let i = 0; i < 6; i++) { c.fillStyle = '#fff6d0'; c.fillRect(0, (i * 330 + t * 60) % H, W, 30); } c.restore(); coracoes(st, t, k, 880, 900, 6); }
  if (imag) { const k = sstep(C5.imag, C5.imag + 0.3, t); tinta(st, '#8a6ac8', 0.35 * k, 'color'); bordaSonho(st, t, k); }
  barraAutoestima(st, t, C5.barra, c5.fim + 0.3, lerp(1, 0, easeInOut(prog(t, C5.si, E('5a') + 0.2))), { y: 330 });
} }) };

// =============================== CENA 6 — IRMÃO, VOCÊ SÓ SAIU DE CASA! (52,6–fim) ===============================
const C6 = { kk: pal('6a', 6), b: I('6b'), entrega: pal('6b', 3), maxilar: pal('6b', 15), joga: E('6b') - 0.9, sai: E('6b') + 0.1, fim: T.duracao, letr: E('6b') + 0.15 };
export const c6 = { inicio: I('6a') - 0.3, fim: T.duracao, criar: st => ({ desenhar(t) {
  padariaGente(t);
  base(PR, 520, 1720, t, 1); PR.olhar = [0, 0]; PR.rostoX = 0;
  const grito = t < C6.kk, kk = t >= C6.kk && t < C6.b;
  if (grito) { PR.exp = 'raiva'; PR.veia = 1; PR.vermelho = 0.3; fala(PR, t, I('6a'), C6.kk, 'grito'); if (PR.boca === 'aberta') PR.boca = 'grito'; PR.frente = [true, true]; PR.bracos(1.2 + Math.sin(t * 10) * 0.25, 0.9, 1.2 - Math.sin(t * 10) * 0.25, 0.9); PR.tremor = 0.3; }
  if (kk) { ri(PR, t); PR.frente = [true, false]; const [hx, hy] = PR.cabeca(); maoEm(PR, -1, hx - 20, hy - 40); PR.lean = Math.sin(t * 12) * 0.04; }
  // ao fundo: todo mundo medindo mandíbula (régua, trena, paquímetro, teodolito)
  const fundo = t > C6.b - 0.2, fk = sstep(C6.b - 0.2, C6.b + 0.4, t);
  base(J[0], 1060, 1665, t, 1); J[0].maoD = regua(-1.3, 220); J[0].frente = [false, true]; { const [hx, hy] = J[0].cabeca(); maoEm(J[0], 1, hx + 130, hy + 95); } J[0].aperta = 0.5; J[0].boca = 'bico'; J[0].olhar = [0, 0.6];
  base(J[1], -120, 1665, t, 2); J[1].maoD = trenaMao(150, 0); J[1].frente = [true, true]; maoEm(J[1], 1, -90, J[1].cabeca()[1] + 140); J[1].olhar = [0, 0.8]; J[1].exp = 'raiva';
  base(J[2], 40, 1665, t, 3); J[2].maoD = paquimetro(0.4 + 0.3 * Math.sin(t * 5)); J[2].frente = [false, true]; maoEm(J[2], 1, 140, J[3].cabeca()[1] + 120); J[2].olhar = [1, 0]; J[2].aperta = 0.6; J[2].boca = 'torto';
  base(J[3], 220, 1665, t, 4); J[3].olhar = [-1, -0.4]; J[3].rostoX = -10; J[3].boca = 'reta'; J[3].headTilt = -0.15; J[3].queixo = 0.6;
  base(J[4], 690, 1665, t, 5); J[4].olhar = [1, 0]; J[4].rostoX = 8; J[4].queixo = 1; J[4].headTilt = 0.1; J[4].boca = 'sorriso';
  // entregam a régua para ele... ele joga no chão, pega o pão e vai embora
  if (t > C6.entrega && t < C6.joga) { PR.exp = 'normal'; PR.boca = 'reta'; PR.palp = 0.3; PR.olhar = [0, 0.6]; PR.maoD = regua(-0.2, 200); PR.frente = [false, true]; PR.ik(1, 70, -200); }
  if (t > C6.maxilar && t < C6.joga) { PR.olhar = [0, 0]; PR.palp = 0.45; PR.exp = 'normal'; PR.boca = 'torto'; }
  const jv = prog(t, C6.joga, C6.joga + 0.25);
  if (t >= C6.joga && t < C6.sai) { PR.exp = 'raiva'; PR.boca = 'reta'; PR.bracos(0.15, 0.1, lerp(2.2, 0.3, jv), 0.2); }
  if (t >= C6.sai) { const v = prog(t, C6.sai, C6.fim); PR.x = lerp(520, -420, easeInOut(v)); anda(PR, t, 6); PR.maoD = sacoPao(); PR.exp = 'normal'; PR.boca = 'bico'; PR.olhar = [-1, 0]; PR.rostoX = -10; PR.palp = 0.3; }
  let cv;
  if (t < C6.b) { const [hx, hy] = PR.cabeca(), v = easeOut(prog(t, c6.inicio, c6.inicio + 0.3)); cv = [hx, hy + 90, lerp(1.6, 2.4, v)]; }
  else if (t < C6.joga) { const v = easeInOut(prog(t, C6.b, C6.b + 0.8)); cv = [lerp(PR.x, 540, v), lerp(1350, 1300, v), lerp(2.4, 1.25, v)]; }
  else if (t < C6.sai) { const [hx, hy] = PR.cabeca(); cv = [hx, hy + 200, 1.6]; }
  else cv = [lerp(520, 200, prog(t, C6.sai, C6.fim)), 1300, 1.0];
  const shk = grito ? shake(t, 0.5, 26) : shake(t, impulse(t, C6.joga + 0.25, 1.2, 0.3));
  cam(st, cv[0], cv[1], cv[2], shk);
  padaria(st, t, { extra: c => {
    PA.draw(c, t); balcao(c, 640, 1500, t);
    if (fundo) { c.save(); c.globalAlpha = fk; teodolito(c, 900, 1690, t, 0.9); for (const Q of [J[3], J[2], J[4], J[0], J[1]]) Q.draw(c, t); c.restore(); }
    // a régua jogada no chão (gira e quica)
    if (t > C6.joga + 0.2) { const v = prog(t, C6.joga + 0.2, C6.joga + 0.9), x = lerp(PR.x + 60, PR.x + 260, v), y = lerp(1350, 1745, easeOut(Math.min(1, v * 1.3))) - Math.abs(Math.sin(v * 9)) * 40 * (1 - v); c.save(); c.translate(x, y); c.rotate(lerp(0.5, Math.PI * 4.5, easeOut(v))); regua(0, 200)(c, 1); c.restore(); }
    PR.draw(c, t);
  } });
  if (grito) linhasVel(st, t, 0.35, '#ffe0e0');
  letreiro(st, t, C6.letr, C6.fim + 1, '', { y: 600, tam: 200, larg: 1000, cor: ['#ffffff', '#ffd21f', '#ffffff'], linhas: ['IRMÃO,', 'VOCÊ SÓ SAIU', 'DE CASA!'], rot: -0.06, sai: 0.01 });
} }) };
