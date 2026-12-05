// ZERO DIGNIDADE — comédia vertical no shopping (cenas 1 a 6)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, easeBack, TAU, rng, shake } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, speedLines } from '../../../motor/desenho.js';
import { balaoPensamento } from '../../../motor/extras.js';
import { CHAO, XBANCO, corredor, banco, splat, poca, copoCaido, tinta, luz, linhasImpacto, pessoaFundo } from '../../../cenarios/shopping.js';
import { cara, criancaS, casalEle, casalEla, senhora, funcionario, bolsa, rodo, burger, burgerMao, copoMao, copoRefri } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const P = cara(), P2 = cara(), CR = criancaS(), CE = casalEle(), CA = casalEla(), SE = senhora(), FU = funcionario();
for (const Q of [P, P2, CR, CE, CA, SE, FU]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; return Q; }; }

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [a, fn] of lista) if (t >= a) r = fn; return r; };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.7, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
function anda(Q, t, vel = 8) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.22, 0.3, 0.2 - sw * 0.22, 0.3); }
const cabeca = Q => Q.cabeca();
function naCabeca(st, Q, zoom, dx = 0, dy = 0, rot = 0, shk = [0, 0]) { const [hx, hy] = Q.cabeca(); st.setCam(hx + dx, hy + dy, zoom, rot, shk); }
const tremor = (t, a) => shake(t, a, 30);

// ---------- linha do tempo do protagonista ----------
const C2 = { escorrega: F('2a', 0.3), agarra: F('2a', 0.3) + 0.55, lento: F('2a', 0.3) + 1.45, toca: L['2a'].fim + 0.05, vira: F('2b', 0.74), pqp: L['2c'].inicio - 0.05 };
const xAnda = t => -560 + 118 * Math.min(t, C2.escorrega);
const XS = xAnda(C2.escorrega);                 // onde ele para
const XB = XS + 150, YB = CHAO + 34;            // onde o hambúrguer cai
const XP = XS - 330, YP = CHAO + 26;            // poça de refrigerante (o copo cai na hora do susto)
const ESC = F('5a', 0.45);                      // quando ele pisa na poça
const olhamP = x => XS - x;

// estado do hambúrguer no mundo (null = na mão)
function burgerMundo(t) {
  if (t < C2.escorrega) return null;
  if (t < C2.agarra) return null;
  if (t < C2.lento) {   // malabarismo desesperado
    const u = prog(t, C2.agarra, C2.lento);
    return { x: XS + 50 + Math.sin(u * TAU * 1.5) * 70, y: CHAO - 220 - Math.abs(Math.sin(u * Math.PI * 2.5)) * 150 * (1 - u * 0.4), r: u * 5, s: 0.8 };
  }
  if (t < C2.toca) {   // câmera lenta: gira no ar
    const u = prog(t, C2.lento, C2.toca), x0 = XS + 50 + Math.sin(TAU * 1.5) * 70, y0 = CHAO - 220;
    return { x: lerp(x0, XB, easeOut(u)), y: lerp(y0, YB - 62, easeIn(u)), r: 5 + u * TAU * 1.6, s: 0.8 };
  }
  if (t < C2.vira) {   // cai de lado e fica se equilibrando na borda...
    const u = t - C2.toca; const a = Math.PI / 2 + Math.sin(u * 9) * 0.35 * Math.exp(-u * 1.2) + sstep(0.6, 1, prog(t, C2.toca, C2.vira)) * 0.2;
    return { chao: true, x: XB, y: YB, r: a, s: 0.8, molho: 0 };
  }
  const u = prog(t, C2.vira, C2.vira + 0.25);   // ...e tomba com o molho para baixo
  return { chao: true, x: XB, y: YB, r: lerp(Math.PI / 2 + 0.2, Math.PI, easeIn(u)), s: 0.8, molho: sstep(0.8, 1, u) * (1 + 0.2 * sstep(1, 2, (t - C2.vira) / 0.6)), pulo: u >= 1 ? Math.max(0, Math.sin((t - C2.vira - 0.25) * 18) * 8 * Math.exp(-(t - C2.vira - 0.25) * 6)) : 0 };
}
function desenhaBurger(c, b) {
  if (!b) return;
  if (b.chao) {
    if (b.molho > 0) splat(c, b.x, b.y + 2, b.molho * 0.7, 4);
    const ext = (Math.abs(Math.sin(b.r)) * 64 + Math.abs(Math.cos(b.r)) * 50) * b.s;
    ellipse(c, b.x, b.y + 4, 60 * b.s, 10 * b.s, 'rgba(0,0,0,0.2)', { stroke: null });
    c.save(); c.translate(b.x, b.y - ext - (b.pulo || 0)); c.rotate(b.r); c.translate(0, 12 * b.s); burger(c, b.s); c.restore();
  } else { ellipse(c, b.x, CHAO + 30, 50, 8, 'rgba(0,0,0,0.15)', { stroke: null }); c.save(); c.translate(b.x, b.y); c.rotate(b.r); burger(c, b.s); c.restore(); }
}
// copo caindo no susto + poça
function copoMundo(c, t) {
  const t0 = C2.pqp + 0.1; if (t < t0) return;
  const u = prog(t, t0, t0 + 0.5);
  if (u < 1) { const x = lerp(XS - 60, XP + 60, u), y = lerp(CHAO - 190, YP - 20, easeIn(u)); c.save(); c.translate(x, y); c.rotate(u * 2.2); copoRefri(c, 0.75); c.restore(); return; }
  poca(c, XP, YP, Math.min(1, 0.6 + (t - t0 - 0.5) * 0.8));
  copoCaido(c, XP + 120, YP + 6, 0.75);
}
// pose padrão do protagonista
function poseP(t, { x = XS, mao = true, copoNaMao = true } = {}) {
  P.reset(); P.x = x; P.y = CHAO; P.piscar = pisca(t); P.blush = 0.14;
  if (mao) { P.maoD = burgerMao(0.1, 0.8); P.ik(1, 64, -196); }
  if (copoNaMao) { P.maoE = copoMao(0.75); P.ik(-1, -66, -186); }
}
function mastiga(t) { return Math.sin(t * 11) > 0 ? 'sorriso' : 'meia'; }
// gotas pingando de um ponto (mundo)
function pinga(c, x, y, t, k = 1, n = 3) { for (let i = 0; i < n; i++) { const u = (t * 1.6 + i / n) % 1; c.save(); c.globalAlpha = k * (1 - u); ellipse(c, x + (i - 1) * 14, y + u * 60, 5, 8, '#7a3a1a', { lw: 2 }); c.restore(); } }
// respingos de refrigerante
function respingos(c, x, y, dt) { if (dt < 0 || dt > 1.2) return; const r = rng(9); for (let i = 0; i < 18; i++) { const a = -Math.PI * (0.1 + r() * 0.8), v = 300 + r() * 500, px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + 900 * dt * dt; c.save(); c.globalAlpha = clamp(1.2 - dt); circle(c, px, py, 6 + r() * 8, '#6a3218', { lw: 2 }); c.restore(); } }
// tênis molhado: mancha escura no pé esquerdo
function tenisMolhado(c, Q, k = 1) { const [fx, fy] = Q.toWorld(Q.pernas ? Q.pernas[0].p[0] : -22, Q.pernas ? Q.pernas[0].p[1] : -6); c.save(); c.globalAlpha = 0.55 * k; ellipse(c, fx - 4, fy - 6, 22 * Q.s, 10 * Q.s, '#5a2a14', { stroke: null }); c.restore(); return [fx, fy]; }
// figurantes em volta encarando (cenas 3 e 4)
function figurantes(c, t, { alvo = XS, rindo = 1 } = {}) {
  const ol = x => clamp((alvo - x) / 400, -1, 1);
  CE.reset(); CE.x = XS - 560; CE.y = CHAO - 20; CE.olhar = [ol(CE.x), 0.2]; CE.rostoX = 10; CE.boca = 'o'; CE.piscar = pisca(t, 4.1);
  CA.reset(); CA.x = XS - 420; CA.y = CHAO - 14; CA.olhar = [ol(CA.x), 0.2]; CA.rostoX = 10; CA.boca = 'o'; CA.ik(1, 10, -262); CA.frente = [false, true]; CA.piscar = pisca(t, 3.6, 1);
  CR.reset(); CR.x = XS + 400; CR.y = CHAO - 10; CR.olhar = [ol(CR.x), 0.3]; CR.rostoX = -10; CR.exp = 'feliz'; CR.boca = 'aberta'; CR.headY = Math.abs(Math.sin(t * 16)) * -6 * rindo; CR.ik(-1, -150, -250); CR.frente = [true, false];
  SE.reset(); SE.x = XS + 640; SE.y = CHAO - 24; SE.olhar = [ol(SE.x), 0.1]; SE.rostoX = -10; SE.palp = 0.38; SE.sob = [2, -10]; SE.sobA = [0.15, 0.35]; SE.boca = 'bico'; SE.maoE = bolsa(); SE.ik(-1, -50, -170); SE.headTilt = Math.sin(t * 2.2) * 0.06;
  for (const Q of [CE, CA, SE, CR]) Q.draw(c, t);
}

// =============== CENA 1 — passeio tranquilo ===============
const C1 = { morde: 1.5, mao: F('1a', 0.6), feliz: L['1b'].inicio - 0.1 };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.15, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[0, 'anda'], [C1.mao, 'mao'], [C1.feliz, 'feliz']]);
  const x = xAnda(t);
  poseP(t, { x }); anda(P, t, 8); P.maoD = burgerMao(0.1, 0.8); P.ik(1, 64, -196 + Math.sin(P.walk) * 6); P.ik(-1, -66, -186 - Math.sin(P.walk) * 6);
  P.boca = mastiga(t); P.exp = 'normal';
  let frente = null;
  if (fase === 'anda') {   // andando pelo shopping, comendo, olhando as vitrines
    const mord = win(t, C1.morde - 0.3, C1.morde, C1.morde + 0.25, C1.morde + 0.55);
    if (mord > 0) { P.ik(1, lerp(64, 22, mord), lerp(-196, -262, mord)); P.frente = [false, true]; P.boca = mord > 0.7 ? 'aberta' : 'sorriso'; }
    P.olhar = t < 2.6 ? [-0.7, -0.4] : [0.2, 0]; P.rostoX = t < 2.6 ? -10 : 4;
    st.setCam(x + 60, 1440, 1.8);
    frente = c => { for (const px of [-900, 200]) { rrect(c, px - 80, 0, 160, 2400, 8, '#f2ece2', { lw: 6 }); } };
  } else if (fase === 'mao') {   // "...até que sua mão resolve parar de funcionar": a mão treme sozinha
    const u = prog(t, C1.mao, C1.feliz), tr = sstep(0.15, 0.4, u);
    P.ik(1, 64 + tremor(t, 8 * tr)[0], -196 + tremor(t, 8 * tr)[1]); P.maoD = burgerMao(0.1 + Math.sin(t * 40) * 0.12 * tr, 0.8);
    const [mx, my] = P.mao(1); st.setCam(mx - 20, my - 30, lerp(3.6, 4.4, easeOut(u)), 0.03 * tr, tremor(t, 0.15 * tr));
  } else {   // "o cara tava lá... todo feliz, sem preocupação nenhuma com a vida"
    const u = prog(t, C1.feliz, c1.fim);
    const gole = win(u, 0.22, 0.3, 0.42, 0.5); if (gole > 0) { P.ik(-1, lerp(-66, -14, gole), lerp(-186, -250, gole)); P.frente = [true, false]; P.boca = 'bico'; }
    if (u > 0.55) { P.exp = 'feliz'; P.boca = 'sorriso'; P.jump = Math.abs(Math.sin(t * 8)) * 16 * sstep(0.55, 0.65, u); P.headTilt = Math.sin(t * 4) * 0.08; }
    st.setCam(x + 40, lerp(1250, 1380, easeInOut(u)), lerp(0.95, 1.35, easeInOut(u)));
  }
  corredor(st, t, { desf: fase === 'mao' ? 1.6 : 1, extra: c => P.draw(c, t), frente });
  tinta(st, '#fff2d8', 0.22, 'soft-light'); luz(st, 540, 300, 900, 'rgba(255,250,230,0.5)', 0.4);
} }) };

// =============== CENA 2 — o hambúrguer cai ===============
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'tranq'], [C2.escorrega, 'escorrega'], [C2.agarra, 'agarra'], [C2.lento, 'lento'], [C2.toca, 'chao'], [C2.pqp, 'pqp']]);
  const b = burgerMundo(t);
  poseP(t, { x: xAnda(t), copoNaMao: t < C2.pqp + 0.1 });
  let desf = 1, slow = 0, flash = 0, impacto = 0;
  if (fase === 'tranq') { anda(P, t, 8); P.maoD = burgerMao(0.1, 0.8); P.ik(1, 64, -196); P.ik(-1, -66, -186); P.boca = mastiga(t); P.olhar = [0.3, -0.2]; st.setCam(P.x + 30, 1400, 1.6); }
  else if (fase === 'escorrega') {   // o hambúrguer escorrega devagar da mão...
    const u = prog(t, C2.escorrega, C2.agarra);
    P.maoD = (c, side) => { c.save(); c.translate(side * (6 + u * 40), -26 + u * 50); c.rotate(0.1 + u * 1.2); burger(c, 0.8); c.restore(); };
    P.exp = u > 0.35 ? 'choque' : 'normal'; P.olhar = [0.5, 0.8]; P.rostoY = 6; P.boca = u > 0.35 ? 'o' : 'meia';
    naCabeca(st, P, lerp(1.9, 2.3, u), 40, 160);
  } else if (fase === 'agarra') {   // ...e ele tenta agarrar desesperado
    P.maoD = null; P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.25; P.suor = 1;
    const lx = (b.x - P.x), ly = (b.y - P.y); P.ik(1, lx + 20, ly + 20); P.ik(-1, Math.min(lx - 40, -20), ly + 30 + Math.sin(t * 30) * 20); P.frente = [true, true];
    P.olhar = [clamp(lx / 80, -1, 1), clamp((ly + 300) / 120, -1, 1)]; P.lean = Math.sin(t * 14) * 0.06; P.jump = Math.abs(Math.sin(t * 12)) * 12;
    st.setCam(P.x + 30, 1440, 1.9, 0, tremor(t, 0.15));
  } else if (fase === 'lento') {   // câmera lenta: o hambúrguer girando no ar
    slow = 1; desf = 1.8; P.maoD = null; P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.3; P.suor = 1;
    P.ik(1, (b.x - P.x) * 0.8, Math.min(-120, b.y - P.y)); P.ik(-1, -40, -330); P.frente = [true, true]; P.olhar = [0.4, 1]; P.rostoY = 8;
    const u = prog(t, C2.lento, C2.toca); st.setCam(lerp(b.x - 60, XB, u), lerp(b.y - 140, YB - 220, u), lerp(2.2, 2.8, u), lerp(0, -0.06, u));
  } else if (fase === 'chao') {   // na borda... e tomba com o molho virado para baixo
    P.maoD = null; P.exp = 'choque'; P.boca = 'aberta'; P.olhar = [0.4, 1]; P.rostoY = 10; P.ik(1, 50, -170); P.ik(-1, -60, -160);
    const u = prog(t, C2.toca, C2.vira + 0.6); st.setCam(XB - 30, lerp(YB - 140, YB - 110, u), lerp(3.0, 3.6, easeInOut(u)));
    impacto = win(t, C2.vira + 0.2, C2.vira + 0.25, C2.vira + 0.35, C2.vira + 0.7);
  } else {   // "PUTA QUE PARIU!" — zoom repentino no rosto
    const u = prog(t, C2.pqp, c2.fim);
    P.maoD = null; P.exp = 'choque'; P.olhoTam = 1.55; P.pupila = 0.6; P.boca = 'grito'; P.vermelho = 0.35; P.suor = 1; P.ik(1, 70, -330); P.ik(-1, -70, -330); P.frente = [true, true]; P.tremor = 0.6;
    naCabeca(st, P, lerp(4.2, 3.6, easeOut(u)), 0, 20, 0.04, tremor(t, 0.5 * (1 - u * 0.5)));
    flash = win(t, C2.pqp, C2.pqp + 0.02, C2.pqp + 0.05, C2.pqp + 0.2); impacto = 1 - u * 0.4;
  }
  corredor(st, t, { desf, extra: c => { copoMundo(c, t); P.draw(c, t); desenhaBurger(c, b); } });
  tinta(st, '#fff2d8', 0.2, 'soft-light');
  if (slow) { tinta(st, '#8aa0c8', 0.25, 'multiply'); speedLines(st.c, 540, 960, 30, 520, 1300, 0.25, t * 0.2); }
  if (fase === 'chao') { const c = st.c; tinta(st, '#2a2030', 0.12); }
  linhasImpacto(st, impacto * 0.55, t);
  st.overlay('#ffffff', flash * 0.85);
} }) };

// =============== CENA 3 — todo mundo está olhando ===============
const C3 = { olhos: L['3b'].inicio, revela: F('3b', 0.4), crianca: L['3c'].inicio - 0.1, casal: F('3c', 0.25), senhora: F('3c', 0.48), func: F('3c', 0.84), camera: L['3d'].inicio - 0.1 };
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c3.inicio, 'parado'], [C3.olhos, 'olhos'], [C3.revela, 'revela'], [C3.crianca, 'crianca'], [C3.casal, 'casal'], [C3.senhora, 'senhora'], [C3.func, 'func'], [C3.camera, 'camera']]);
  const b = burgerMundo(t);
  poseP(t, { mao: false, copoNaMao: false }); P.olhar = [0.45, 1]; P.rostoY = 8; P.headTilt = 0.04; P.boca = 'meia'; P.pupila = 0.55; P.suor = 0.8; P.piscar = 0;
  P.ik(1, 50, -160); P.ik(-1, -54, -156);
  let figs = true, olham = olhamP, desf = 1, tremCam = [0, 0], extraTop = null;
  if (fase === 'parado') {   // imóvel, olhando o chão sem acreditar
    const u = prog(t, c3.inicio, C3.olhos); P.palp = (t % 1.6) < 0.08 ? 0.5 : 0; P.tremor = 0.15;
    st.setCam(XS + 70, lerp(1500, 1470, u), lerp(1.55, 2.05, easeInOut(u)));
  } else if (fase === 'olhos') {   // só os olhos se mexem: ele percebe
    const u = prog(t, C3.olhos, C3.revela); P.olhar = [u < 0.45 ? -1 : 1, 0]; P.rostoY = 0; P.headTilt = 0; P.sob = [-6 * u, -6 * u]; P.suor = 1;
    naCabeca(st, P, 3.2, 0, 30);
  } else if (fase === 'revela') {   // a câmera abre e mostra umas quinze pessoas encarando
    const u = easeOut(prog(t, C3.revela, C3.crianca)); P.olhar = [Math.sin(t * 3), 0]; P.rostoY = 0; P.headTilt = 0; P.pupila = 0.5; P.suor = 1;
    st.setCam(XS + 60, lerp(1380, 1330, u), lerp(2.6, 0.82, u), 0);
  } else if (fase === 'crianca') {   // a criança rindo e apontando
    st.setCam(XS + 380, CHAO - 210, 2.5); desf = 1.3;
  } else if (fase === 'casal') {   // o casal para de conversar e encara
    st.setCam(XS - 490, CHAO - 330, 2.2); desf = 1.3;
  } else if (fase === 'senhora') {   // a senhora com cara de julgamento
    SE.reset(); SE.x = XS + 640; SE.y = CHAO - 24; const [hx, hy] = SE.cabeca(); st.setCam(hx - 10, hy + 40, lerp(3.3, 3.8, prog(t, C3.senhora, C3.func))); desf = 1.3;
  } else if (fase === 'func') {   // o funcionário da limpeza observando de longe
    st.setCam(XS - 1250, CHAO - 260, 1.8); desf = 1.4;
  } else {   // "CARALHO, NÃO BASTA PERDER O LANCHE..." — olha direto para a câmera, indignado
    const u = prog(t, C3.camera, c3.fim);
    P.olhar = [0, 0.1]; P.rostoY = 0; P.headTilt = Math.sin(t * 9) * 0.04 * sstep(0.2, 0.3, u); P.exp = 'raiva'; P.boca = Math.sin(t * 13) > -0.2 ? 'grito' : 'aberta'; P.pupila = 1; P.suor = 0.6;
    P.veia = sstep(0.1, 0.3, u); P.vermelho = sstep(0.3, 0.9, u) * 0.6; const ab = sstep(0, 0.15, u); P.ik(1, lerp(50, 140, ab), lerp(-160, -200, ab) + Math.sin(t * 9) * 10); P.ik(-1, lerp(-54, -140, ab), lerp(-156, -200, ab) - Math.sin(t * 9) * 10);
    const z = lerp(2.2, 2.9, easeInOut(sstep(0.6, 1, u))); naCabeca(st, P, z, 0, 120 / z * 1.4, 0, tremor(t, 0.18 * sstep(0.1, 0.2, u)));
  }
  corredor(st, t, { desf, olham, extra: c => {
    copoMundo(c, t);
    if (fase === 'func' || fase === 'revela') { FU.reset(); FU.x = XS - 1250; FU.y = CHAO - 40; FU.maoD = rodo(); FU.ik(1, 40, -180); FU.olhar = [1, 0.2]; FU.rostoX = 10; FU.sob = [-8, -14]; FU.boca = 'reta'; FU.piscar = pisca(t, 3); FU.lean = -0.05; FU.draw(c, t); }
    if (figs) figurantes(c, t);
    P.draw(c, t); desenhaBurger(c, b);
  } });
  tinta(st, '#fff2d8', 0.18, 'soft-light');
  if (fase === 'camera') { st.vignette(0.35); luz(st, 540, 760, 700, 'rgba(255,80,60,0.25)', 0.6); }
} }) };

// =============== CENA 4 — tentando disfarçar ===============
const C4 = { arruma: F('4a', 0.3), acena: F('4a', 0.55), assobia: F('4a', 0.76), pensa: L['4b'].inicio - 0.1, balao: F('4b', 0.27), grito: F('4b', 0.4), paz: F('4b', 0.72), estoura: L['4b'].fim + 0.05 };
function desenhaMini(c, t, chora) {   // ele mesmo, em miniatura, surtando dentro do balão
  P2.reset(); P2.x = 0; P2.y = 150; P2.s = 0.52; P2.exp = 'raiva'; P2.boca = 'grito'; P2.vermelho = 1; P2.veia = 1; P2.olhoTam = 1.2; P2.tremor = 1;
  P2.ik(1, 110 + Math.sin(t * 20) * 20, -330); P2.ik(-1, -110 - Math.sin(t * 20) * 20, -330); P2.jump = Math.abs(Math.sin(t * 14)) * 20;
  if (chora) { P2.mareja = 1; P2.exp = 'medo'; P2.veia = 0; P2.ik(1, 60, -320); P2.ik(-1, -60, -320); P2.frente = [true, true]; }
  P2.draw(c, t);
  glow(c, 0, -40, 160, '#ff3a20', 0.35);
}
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'ri'], [C4.arruma, 'arruma'], [C4.acena, 'acena'], [C4.assobia, 'assobia'], [C4.pensa, 'pensa']]);
  const b = burgerMundo(t);
  poseP(t, { mao: false, copoNaMao: false }); P.boca = 'forcado'; P.tremeSorriso = 1; P.sorrisoW = 1.05; P.pupila = 0.55; P.suor = 0.9; P.olhar = [Math.sin(t * 5) > 0 ? 0.8 : -0.8, 0]; P.blush = 0.5;
  P.ik(1, 50, -160); P.ik(-1, -54, -156);
  let balao = 0, chora = false, pausa = 0;
  if (fase === 'ri') {   // risadinha falsa
    P.headY = -Math.abs(Math.sin(t * 14)) * 6; P.ik(1, 40, -260); P.frente = [false, true];
    st.setCam(XS + 30, 1440, 1.8);
  } else if (fase === 'arruma') {   // ajeita a camiseta
    const v = Math.sin(t * 10) * 8; P.ik(1, 46, -128 + v); P.ik(-1, -46, -128 - v); P.olhar = [-0.6, 0.3];
    st.setCam(XS + 20, 1460, 1.9);
  } else if (fase === 'acena') {   // gesto de "não foi nada"
    P.ik(1, 110 + Math.sin(t * 12) * 34, -230); P.ik(-1, -60, -150); P.headTilt = -0.08;
    st.setCam(XS + 40, 1440, 1.85);
  } else if (fase === 'assobia') {   // assobiando, como se nada tivesse acontecido
    P.boca = 'bico'; P.tremeSorriso = 0; P.ik(1, 40, -140); P.ik(-1, -40, -140); P.olhar = [Math.sin(t * 3), -0.6]; P.headTilt = Math.sin(t * 3) * 0.06;
    const u = prog(t, C4.assobia, C4.pensa); st.setCam(XS + 40, lerp(1420, 1360, u), lerp(1.7, 1.05, easeInOut(u)));
  } else {   // por dentro: o surto
    const u = prog(t, C4.pensa, c4.fim);
    balao = sstep(C4.balao - 0.1, C4.balao + 0.15, t) * (1 - sstep(C4.estoura, C4.estoura + 0.12, t)); chora = t > C4.paz;
    pausa = sstep(C4.estoura, C4.estoura + 0.1, t);
    P.sorrisoW = 1.15; if (pausa > 0) { P.olhar = [0, 0]; P.tremeSorriso = 0; P.palp = (t - C4.estoura) % 0.5 < 0.08 ? 0.6 : 0; }
    const [hx, hy] = P.cabeca(); st.setCam(hx + 110 * (1 - pausa), hy - 70 * (1 - pausa) + 30 * pausa, lerp(2.0, 3.0, pausa), 0, t > C4.grito && t < C4.estoura ? tremor(t, 0.12) : [0, 0]);
  }
  corredor(st, t, { olham: olhamP, desf: fase === 'pensa' ? 1.4 : 1, extra: c => {
    copoMundo(c, t); figurantes(c, t, { rindo: 0.4 });
    P.draw(c, t); desenhaBurger(c, b);
    if (balao > 0) { const [hx, hy] = P.cabeca(), sh = t > C4.grito ? tremor(t, 6) : [0, 0]; balaoPensamento(c, hx + 200 + sh[0], hy - 270 + sh[1], 185, t, balao, cc => desenhaMini(cc, t, chora)); }
  } });
  tinta(st, '#fff2d8', 0.18, 'soft-light');
  if (balao > 0 && t > C4.grito) luz(st, 760, 560, 500, 'rgba(255,60,30,0.6)', balao * 0.5);
} }) };

// =============== CENA 5 — a segunda desgraça ===============
const C5 = { olha: F('5a', 0.2), esc: ESC, tenis: F('5a', 0.82), pronto: L['5b'].inicio - 0.05, fodeu: F('5b', 0.27), dia: F('5b', 0.5) };
const xSai = t => XS - 155 * (Math.min(t, ESC) - c4fim());
function c4fim() { return L['5a'].inicio - 0.2; }
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c5.inicio, 'sai'], [C5.olha, 'olha'], [C5.esc, 'esc'], [C5.tenis, 'tenis'], [C5.pronto, 'pronto'], [C5.fodeu, 'fodeu'], [C5.dia, 'dia']]);
  const b = burgerMundo(t), x = xSai(t);
  poseP(t, { x, mao: false, copoNaMao: false }); P.flip = 1; P.boca = 'reta'; P.pupila = 0.7; P.suor = 0.7;
  let assusta = 0, molhado = sstep(C5.esc, C5.esc + 0.3, t);
  if (fase === 'sai' || fase === 'olha') {   // sai andando rápido... e olha para trás
    anda(P, t, 12); P.exp = 'preocupado'; P.boca = 'reta';
    if (fase === 'olha') { P.olhar = [1, -0.1]; P.rostoX = 14; P.headTilt = -0.1; P.sob = [-4, -4]; }
    st.setCam(x - 60, 1440, 1.55);
  } else if (fase === 'esc') {   // pisa no refrigerante: escorrega, gira os braços, quase cai de costas
    const k = prog(t, C5.esc, C5.tenis), w = t * 20, dec = 1 - sstep(0.6, 1, k);
    const slide = easeOut(sstep(0, 0.35, k)) * 150;
    P.pernas = [{ p: [-30 - slide, -6 - Math.sin(k * Math.PI) * 50 * dec], j: [-34 - slide * 0.5, -90] }, { p: [30, -6] }];
    P.lean = (Math.sin(k * 16) * 0.32 + 0.15) * dec; P.jump = Math.abs(Math.sin(k * 9)) * 30 * dec;
    P.ik(1, 70 + Math.cos(w) * 80, -250 + Math.sin(w) * 90); P.ik(-1, -70 - Math.cos(w + 1.6) * 80, -250 + Math.sin(w + 1.6) * 90);
    P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.3; P.suor = 1;
    assusta = sstep(0, 0.2, k);
    st.setCam(x + 40, 1420, 1.35, 0, tremor(t, 0.12 * dec));
  } else if (fase === 'tenis') {   // ...e o tênis encharcado
    P.pernas = [{ p: [-180, -6 - sstep(0.3, 1, prog(t, C5.tenis, C5.pronto)) * 30], j: [-110, -90] }, { p: [30, -6] }]; P.exp = 'preocupado'; P.olhar = [-0.3, 1]; P.ik(1, 60, -160); P.ik(-1, -80, -170);
    const [fx, fy] = P.toWorld(-180, -6); st.setCam(fx + 10, fy - 50, 3.6);
  } else {   // PRONTO! FODEU! O DIA JÁ FOI PRO CARALHO!
    P.pernas = [{ p: [-180, -6], j: [-110, -90] }, { p: [30, -6] }];
    if (fase === 'pronto') { P.exp = 'choque'; P.boca = 'aberta'; P.ik(1, 60, -170); P.ik(-1, -60, -170); naCabeca(st, P, 2.1, 0, 200); }
    else if (fase === 'fodeu') { P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.35; P.vermelho = 0.5; P.mareja = 0.6; P.ik(1, 70, -330); P.ik(-1, -70, -330); P.frente = [true, true]; naCabeca(st, P, 3.6, 0, 20, -0.04, tremor(t, 0.35)); }
    else { const u = prog(t, C5.dia, c5.fim); P.exp = 'preocupado'; P.boca = 'triste'; P.headY = 14; P.olhar = [0, 1]; P.rostoY = 10; P.palp = 0.35; P.squash = 0.04; P.ik(1, 40, -110); P.ik(-1, -40, -110); st.setCam(x, lerp(1380, 1300, u), lerp(2.0, 1.0, easeOut(u)), lerp(0, 0.04, u)); }
  }
  corredor(st, t, { olham: fase === 'sai' ? null : (xx => x - xx), desf: fase === 'tenis' ? 1.8 : 1, extra: c => {
    copoMundo(c, t); desenhaBurger(c, b);
    // o casal perto da saída leva um susto com os respingos
    CE.reset(); CE.x = XP - 330; CE.y = CHAO - 10; CA.reset(); CA.x = XP - 470; CA.y = CHAO - 16;
    for (const Q of [CE, CA]) { Q.olhar = [1, 0.3]; Q.rostoX = 10; Q.piscar = pisca(t, 3.4, Q.x); if (assusta > 0) { Q.exp = 'choque'; Q.boca = 'o'; Q.jump = Math.abs(Math.sin((t - C5.esc) * 10)) * 30 * (1 - sstep(0.6, 1.2, t - C5.esc)); Q.lean = -0.12 * assusta; Q.ik(1, 60, -300); Q.ik(-1, -60, -300); } Q.draw(c, t); }
    P.draw(c, t);
    if (molhado > 0) { const [fx, fy] = tenisMolhado(c, P, molhado); if (t > C5.tenis) pinga(c, fx, fy - 4, t, 1); }
    respingos(c, XP, YP - 10, t - C5.esc - 0.1);
  } });
  tinta(st, '#fff2d8', 0.15, 'soft-light');
  if (fase === 'dia') { const u = prog(t, C5.dia, c5.fim); tinta(st, '#3a3a5a', 0.35 * u); st.vignette(0.5 * u); }
  if (fase === 'fodeu') linhasImpacto(st, 0.45, t);
} }) };

// =============== CENA 6 — o final ===============
const C6 = { tenis: F('6a', 0.38), longe: F('6a', 0.78), pede: L['6b'].inicio - 0.1, cartao: L['6b'].fim + 0.15 };
export const c6 = { inicio: c5.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'banco'], [C6.tenis, 'tenis'], [C6.longe, 'longe'], [C6.longe + 1.0, 'volta'], [C6.pede, 'pede']]);
  // sentado no banco, derrotado
  const SEAT = CHAO - 90; P.reset(); P.x = XBANCO; P.y = SEAT + 156; P.pernas = [{ p: [-50, CHAO - P.y - 2], j: [-46, -146] }, { p: [50, CHAO - P.y - 2], j: [46, -146] }];
  P.exp = 'preocupado'; P.boca = 'triste'; P.palp = 0.4; P.olhar = [0, 1]; P.rostoY = 10; P.headY = 12; P.squash = 0.05; P.ik(1, 24, -150); P.ik(-1, -24, -150); P.piscar = pisca(t, 4.5); P.blush = 0.1; P.semSombra = true;
  let longe = false;
  if (fase === 'banco') { const u = prog(t, c6.inicio, C6.tenis); st.setCam(XBANCO, lerp(1330, 1360, u), lerp(1.15, 1.45, easeInOut(u))); }
  else if (fase === 'tenis') { P.olhar = [-0.4, 1]; const [fx, fy] = P.toWorld(...P.pernas[0].p); st.setCam(fx + 60, fy - 150, 2.6); }
  else if (fase === 'longe') { longe = true; st.setCam(XB - 40, CHAO - 120, 2.4); }
  else if (fase === 'volta') { P.olhar = [-1, 0.2]; P.rostoX = -12; P.rostoY = 0; P.headY = 6; P.palp = 0.3; naCabeca(st, P, 2.4, -20, 90); }
  else {   // olha para a câmera pedindo ajuda
    const u = prog(t, C6.pede, c6.fim); const vira = sstep(0, 0.12, u);
    P.olhar = [lerp(-1, 0, vira), lerp(0.2, 0, vira)]; P.rostoX = lerp(-12, 0, vira); P.rostoY = 0; P.headY = lerp(6, 2, vira); P.palp = 0.1; P.mareja = sstep(0.15, 0.4, u); P.boca = 'tremendo'; P.sob = [-6, -6];
    P.ik(1, 90, -210 + Math.sin(t * 2) * 4); P.ik(-1, -90, -210); P.frente = [false, false];
    naCabeca(st, P, lerp(2.0, 3.0, easeInOut(sstep(0, 0.6, u))), 0, 110);
  }
  corredor(st, t, { desf: longe ? 1.3 : 1, gente: 1, extra: c => {
    if (longe) {   // lá longe: o hambúrguer virado no chão e o funcionário passando o rodo em volta
      desenhaBurger(c, burgerMundo(t)); FU.reset(); FU.x = XB + 220 + Math.sin(t * 3) * 30; FU.y = CHAO; FU.maoD = rodo(); FU.ik(1, -20 + Math.sin(t * 3) * 30, -170); FU.boca = 'bico'; FU.olhar = [-0.6, 1]; FU.rostoX = -8; FU.draw(c, t);
      return;
    }
    banco(c, XBANCO, CHAO + 60); ellipse(c, XBANCO, CHAO + 8, 170, 22, 'rgba(26,20,36,0.25)', { stroke: null });
    P.draw(c, t);
    const [fx, fy] = tenisMolhado(c, P, 1); pinga(c, fx, fy - 4, t, 0.9, 2);
  } });
  tinta(st, '#c8d0e8', 0.18, 'multiply'); tinta(st, '#fff2d8', 0.12, 'soft-light');
  // cartão final: a frase
  if (t >= C6.cartao) {
    const k = t - C6.cartao; st.overlay('#0c0a10', 0.62 * sstep(0, 0.4, k));
    const linhas = [['30 REAIS DE HAMBÚRGUER,', '#ffffff', 0], ['10 DE REFRIGERANTE', '#ffffff', 0.45], ['E ZERO DIGNIDADE.', '#ffd21f', 0.9]];
    linhas.forEach(([s, cor, d], i) => { const a = sstep(d, d + 0.2, k); st.text(s, W / 2, 780 + i * 150, { size: i === 2 ? 108 : 84, fill: cor, alpha: a, scale: 0.7 + 0.3 * easeBack(clamp((k - d) / 0.3)), lw: 20 }); });
  }
} }) };
