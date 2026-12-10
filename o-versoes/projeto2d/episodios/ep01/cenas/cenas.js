// VERSÕES — cenas 1 a 5 (60 s, curta indie; cortes no compasso de 125 BPM)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { CHAO, tinta, luz, desatura, telaDe, centro, CI, brilhos, celularMao } from '../../../cenarios/mog.js';
import { quartoLucas, QL } from '../../../cenarios/pensar.js';
import { casa, CASA } from '../../../cenarios/casa.js';
import { geladeira } from '../../../cenarios/vo.js';
import { cafe, SL } from '../../../cenarios/ela.js';
import { rapaz, jovemM, pedestre, coroa } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;
export const BEAT = 60 / 125, BAR = BEAT * 4;
const nb = x => Math.round(x / BEAT) * BEAT;           // encaixa um tempo na batida mais próxima
const pulso = (t, k = 1) => Math.pow(1 - ((t % BEAT) / BEAT), 3) * k;   // "bate" a cada batida

// ---------- elenco ----------
const HE = rapaz();                                   // o protagonista (o mesmo em todas as cenas)
const V = [0, 1, 2, 3, 4, 5].map(() => rapaz());       // as versões dele
const AM = [jovemM(0), jovemM(1), pedestre(1)];       // os amigos
const ES = pedestre(4), CO = pedestre(3);             // o desconhecido e o conhecido da rua
const TODOS = [HE, ...V, ...AM, ES, CO];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; Q.opaco = 0; Q.lean = 0; Q.pernas = null; Q.flip = 1; return Q; }; }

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
function ri(Q, t, o = 0) { Q.exp = 'feliz'; Q.boca = 'aberta'; Q.headY += Math.abs(Math.sin(t * 14 + o)) * 8; }
function cam(st, x, y, z, rot = 0, shk = [0, 0]) { st.setCam(x, y, z, rot, shk); }
const descalco = Q => { Q.d.sapato = '#fbf7ef'; Q.d.sola = null; };
const colher = (c) => { line(c, [[0, 0], [0, -70]], '#c8c8d0', 7); ellipse(c, 0, -80, 12, 18, '#d8d8e0', { lw: 3 }); };
const pote = (c) => { rrect(c, -26, -50, 52, 52, 10, '#f6e6c4', { lw: 4 }); rrect(c, -28, -56, 56, 12, 4, '#e2473a', { lw: 3 }); };
// ícone de "carregando" (sem texto)
function carregando(c, x, y, t, a = 1, r = 46) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; circle(c, x, y, r + 16, 'rgba(255,255,255,0.92)', { lw: 4 }); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, k = ((i - Math.floor(t * 10)) % 8 + 8) % 8; circle(c, x + Math.cos(an) * r * 0.62, y + Math.sin(an) * r * 0.62, 7, `rgba(40,40,60,${0.15 + 0.85 * (1 - k / 8)})`, { stroke: null }); } c.restore(); }
// balão de fala com rabiscos (sem letras)
function balaoRabisco(c, x, y, w, h, t, a = 1, cauda = -1, cor = '#ffffff') { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a); rrect(c, -w / 2, -h / 2, w, h, h / 2, cor, { lw: 5 }); poly(c, [[cauda * w * 0.2, h / 2 - 4], [cauda * w * 0.32, h / 2 + 40], [cauda * w * 0.05, h / 2 - 4]], cor, { lw: 5 }); poly(c, [[cauda * w * 0.2 - 2, h / 2 - 8], [cauda * w * 0.05 + 2, h / 2 - 8], [cauda * w * 0.16, h / 2 + 6]], cor, { stroke: null });
  c.strokeStyle = '#3a3048'; c.lineWidth = 6; c.lineCap = 'round'; for (let k = 0; k < 2; k++) { c.beginPath(); for (let s = 0; s <= w * 0.6; s += 6) { const yy = -h * 0.14 + k * h * 0.3 + Math.sin(s * 0.18 + t * 6 + k) * 7; if (s === 0) c.moveTo(-w * 0.3 + s, yy); else c.lineTo(-w * 0.3 + s, yy); } c.stroke(); } c.restore(); }
function suorGotas(c, Q, t, a = 1) { if (a <= 0.01) return; const [hx, hy] = Q.cabeca(); for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.save(); c.globalAlpha = a * (1 - u); shape(c, cc => { const x = hx + (i - 1) * 70, y = hy - 90 + u * 120; cc.moveTo(x, y - 18); cc.quadraticCurveTo(x + 12, y, x, y + 8); cc.quadraticCurveTo(x - 12, y, x, y - 18); }, '#8fd8ff', { lw: 3 }); c.restore(); } }
function linhasVel(c, x0, x1, y0, y1, t, a = 0.5, n = 14) { const r = rng(5); c.save(); c.globalAlpha = a; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, r()), x = x0 + ((r() * (x1 - x0) - t * 900) % (x1 - x0) + (x1 - x0)) % (x1 - x0); line(c, [[x, y], [x + 120 + r() * 120, y]], 'rgba(255,255,255,0.8)', 4); } c.restore(); }
// grade indie: cor por ambiente
function grade(st, cor, k, modo = 'soft-light') { tinta(st, cor, k, modo); }

// =============================== CENA 1 — EM CASA: O ANIMAL SELVAGEM (0–13,44) ===============================
const GX = CASA.geladeira;   // geladeira (abre)
const C1 = { abre: nb(2.0), selv: nb(pal('1b', 5)), pes: nb(I('1c')), conversa: nb(pal('1c', 2)), fecha: nb(pal('1c', 5)), volta: nb(pal('1c', 5)) + BEAT * 2, decima: nb(pal('1c', 5)) + BEAT * 2, nada: nb(pal('1c', 12)) };
export const c1 = { inicio: 0, fim: BAR * 7, criar: st => ({ desenhar(t) {
  base(HE, 0, 0, t, 1); descalco(HE); HE.y = 1710;
  let gel = 0, cv, comida = false;
  if (t < C1.abre) {   // os pés descalços arrastando no piso, câmera sobe até ele
    const u = prog(t, 0, C1.abre); HE.x = lerp(GX - 900, GX - 330, u); anda(HE, t, 6); HE.olhar = [1, 0]; HE.palp = 0.4; HE.boca = 'reta';
    cv = [HE.x + 40, lerp(1660, 1380, easeInOut(u)), lerp(3.0, 1.6, easeInOut(u))];
  } else if (t < C1.pes) {   // comendo direto da geladeira, de colher, como um bicho
    HE.x = GX - 300; gel = easeOut(prog(t, C1.abre, C1.abre + 0.3)); comida = true;
    HE.olhar = [1, 0.2]; HE.rostoX = 10; HE.frente = [true, true];
    const [hx, hy] = HE.cabeca(), mexe = Math.sin(t * 16);
    HE.maoE = pote; maoEm(HE, -1, hx + 70, hy + 160); HE.maoD = colher; maoEm(HE, 1, hx + 30 + mexe * 20, hy + 80 + Math.abs(mexe) * 50);
    HE.boca = mexe > 0 ? 'aberta' : 'reta'; HE.exp = 'feliz';
    if (t > C1.selv) { HE.lean = 0.18; HE.headTilt = 0.15; HE.exp = 'raiva'; HE.boca = Math.sin(t * 22) > 0 ? 'aberta' : 'dentes'; HE.headY += Math.abs(Math.sin(t * 22)) * 8; HE.olhoTam *= 1.15; }
    cv = t < C1.selv ? [HE.x + 120, 1300, lerp(1.6, 1.75, prog(t, C1.abre, C1.selv))] : [HE.x + 60, 1270, 2.2 + pulso(t, 0.06)];
  } else if (t < C1.conversa) {   // close nos pés descalços batendo no piso (no ritmo)
    HE.x = GX - 600 + (t - C1.pes) * 200; anda(HE, t, 7.85); HE.olhar = [1, 0];
    cv = [HE.x, 1690, 3.4];
  } else if (t < C1.fecha) {   // conversando sozinho, gesticulando como num palco
    HE.x = GX - 520; HE.olhar = [-0.2, -0.3]; HE.rostoX = -4; fala(HE, t, C1.conversa, C1.fecha - 0.1); HE.exp = 'feliz';
    const g = Math.sin(t * 7); HE.bracos(1.6 + g * 0.8, 0.5, 2.2 - g * 0.6, 0.9); HE.headTilt = g * 0.12; HE.maoD = colher;
    if (Math.floor((t - C1.conversa) / BEAT) % 2) { HE.exp = 'raiva'; HE.bracos(2.6, 0.2, 0.3, 1.6); }
    cv = [HE.x + 40, 1300, 1.9 + pulso(t, 0.05)];
  } else if (t < C1.decima) {   // fecha, dá dois passos... e volta
    const v = prog(t, C1.fecha, C1.volta); comida = false;
    if (t < C1.fecha + BEAT) { HE.x = GX - 300; gel = 1 - prog(t, C1.fecha, C1.fecha + 0.3); HE.olhar = [1, 0]; HE.boca = 'reta'; }
    else { HE.x = GX - 300 - easeInOut(prog(t, C1.fecha + BEAT, C1.volta)) * 220; anda(HE, t, 7.85); HE.olhar = [-1, 0]; HE.rostoX = -10; }
    cv = [GX - 380, 1320, 1.5];
  } else {   // a décima vez: abre de novo com esperança... é a mesma coisa
    const k = Math.floor((t - C1.decima) / BEAT);
    HE.x = GX - 300 + (k < 3 ? [0, -30, 20][k] : 0); gel = k < 3 ? (k % 2 ? 0.2 : 1) : 1; HE.olhar = [1, 0]; HE.rostoX = 10; HE.frente = [false, true]; maoEm(HE, 1, GX + 60, 1300);
    HE.exp = 'feliz'; HE.olhoTam *= 1.25; HE.boca = 'sorriso'; HE.sorrisoW = 1.3;
    if (t > C1.nada) { HE.exp = 'normal'; HE.olhoTam = HE.olhoTamBase; HE.palp = 0.55; HE.boca = 'reta'; HE.olhar = [0, 0]; HE.rostoX = 0; }
    cv = t < C1.nada ? [GX - 220 + k * 20, 1290 - k * 30, 1.6 + k * 0.15] : [HE.x, 1260, 2.6];
  }
  cam(st, cv[0], cv[1], cv[2], Math.sin(t * 0.5) * 0.012);
  casa(st, t, { hora: 'noite', fogo: 0, extra: c => {
    geladeira(c, GX, CHAO + 10, gel, t);
    if (gel > 0.3) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, GX - 120, 1200, 520, '#bfe6ff', 0.55 * gel); c.restore(); }
    HE.draw(c, t);
  } });
  grade(st, '#ff9a5a', 0.28);
  luz(st, W * 0.9, H * 0.5, 900, '#7ac8ff', 0.18 * gel);
  if (t > C1.nada) { const c = st.c; c.save(); c.globalAlpha = sstep(C1.nada, C1.nada + 0.3, t) * 0.8; c.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const x = 720 + i * 60 + Math.sin(t * 3 + i) * 4; ellipse(c, x, 760 - i * 40, 10, 10, 'rgba(255,255,255,0.9)', { stroke: null }); } c.restore(); }   // grilo: reticência visual
} }) };

// =============================== CENA 2 — NA RUA: O EMPRESÁRIO OCUPADO (13,44–23,04) ===============================
const C2 = { endireita: nb(pal('2a', 3)), seria: nb(I('2b')), reuniao: nb(pal('2b', 5)), conhecido: nb(pal('2b', 13)), celular: nb(pal('2b', 15)) };
export const c2 = { inicio: BAR * 7, fim: BAR * 12, criar: st => ({ desenhar(t) {
  base(HE, 0, 0, t, 1); HE.y = 1730;
  const x0 = (t - c2.inicio) * 260;
  HE.x = 300 + x0;
  if (t < C2.endireita) {   // sai de casa ainda largado, curvado
    anda(HE, t, 5); HE.lean = 0.1; HE.headY += 14; HE.palp = 0.5; HE.boca = 'reta'; HE.olhar = [0, 0.4];
  } else {   // estala as costas e vira "outra pessoa": postura reta, cara séria, passo de reunião
    anda(HE, t, 7.85 * 1.2); const sw = Math.sin(HE.walk); HE.bracos(0.1 + sw * 0.5, 0.1, 0.1 - sw * 0.5, 0.1); HE.olhar = [1, 0]; HE.rostoX = 10; HE.exp = 'raiva'; HE.palp = 0.25; HE.boca = 'reta'; HE.headTilt = -0.05;
    if (t < C2.endireita + BEAT) { HE.y -= 18 * (1 - prog(t, C2.endireita, C2.endireita + BEAT)); }
    if (t > C2.reuniao && t < C2.conhecido) { const b = Math.floor((t - C2.reuniao) / BEAT) % 4; if (b === 0) { HE.frente = [true, false]; maoEm(HE, -1, HE.x + 10, 1500); HE.olhar = [0.2, 0.8]; } }   // olha o relógio no pulso
    if (t > C2.conhecido && t < C2.celular) { HE.olhar = [1, -0.6]; HE.rostoX = 12; HE.olhoTam *= 1.2; HE.exp = 'choque'; HE.boca = 'o'; }
    if (t > C2.celular) { HE.frente = [true, true]; HE.maoD = celularMao(1); const [hx, hy] = HE.cabeca(); maoEm(HE, 1, hx + 50, hy + 140); maoEm(HE, -1, hx + 10, hy + 150); HE.olhar = [0.5, 0.9]; HE.rostoX = 8; HE.exp = 'preocupado'; HE.boca = 'reta'; HE.suor = 1; HE.headTilt = 0.1; }
  }
  // o conhecido do outro lado da rua acenando
  base(CO, HE.x + 330 - Math.max(0, t - C2.conhecido) * 60, CI.rua0 - 8, t, 3); CO.s *= 0.62; CO.olhar = [-1, 0]; CO.rostoX = -10; CO.exp = 'feliz'; CO.boca = 'aberta';
  CO.bracos(0.2, 0.3, 2.6 + Math.sin(t * 12) * 0.3, 0.3);
  if (t > C2.celular + BEAT * 2) { const k = prog(t, C2.celular + BEAT * 2, c2.fim); CO.bracos(0.2, 0.3, lerp(2.6, 0.4, easeInOut(k)), 0.3); CO.exp = 'preocupado'; CO.boca = 'reta'; }
  let cv;
  if (t < C2.endireita) cv = [HE.x, 1400, 1.5];
  else if (t < C2.conhecido) cv = [HE.x + 120, 1360, 1.3 + pulso(t, 0.03)];
  else if (t < C2.celular) { const [hx, hy] = HE.cabeca(); cv = [hx + 30, hy + 20, 3.2]; }   // close nos olhos que veem o conhecido
  else cv = [HE.x + 260, 1320, 1.15];
  cam(st, cv[0], cv[1], cv[2]);
  centro(st, t, { k: 0, atras: c => { if (t > C2.conhecido - BEAT * 2) CO.draw(c, t); }, extra: c => { HE.draw(c, t); if (t > C2.reuniao && t < C2.conhecido) linhasVel(c, HE.x - 800, HE.x - 150, 1250, 1700, t, 0.35); } });
  grade(st, '#6aa8d8', 0.3);
} }) };

// =============================== CENA 3 — COM OS AMIGOS / COM UM DESCONHECIDO (23,04–31,68) ===============================
const C3 = { imita: nb(pal('3a', 3)), cai: nb(pal('3a', 6)), estranho: nb(I('3b') - 0.1), mao: nb(pal('3b', 4)), trava: nb(pal('3b', 8)) };
export const c3 = { inicio: BAR * 12, fim: BAR * 16.5, criar: st => ({ desenhar(t) {
  const est = t > C3.estranho;
  // amigos na mesa do café
  const seat = SL.cafeSeat;
  const amigos = [[AM[0], 160, 2], [AM[1], 960, 3]].map(([Q, x, o]) => { base(Q, 0, 0, t, o); sentado(Q, x, seat, CHAO - seat); Q.olhar = [x < 500 ? 1 : -1, -0.2]; Q.rostoX = x < 500 ? 8 : -8; if (!est) { ri(Q, t, o); Q.lean = Math.sin(t * 6 + o) * 0.08; Q.bracos(0.8, 1.2, 0.8, 1.2); Q.mareja = 1; } else { Q.exp = 'normal'; Q.boca = 'reta'; Q.olhar = [x < 500 ? 1 : -1, 0]; } return Q; });
  base(HE, 520, 1730, t, 1);
  if (!est) {
    if (t < C3.imita) { ri(HE, t, 1); HE.bracos(1.2, 0.8, 1.2, 0.8); }
    else if (t < C3.cai) {   // imitando "o empresário ocupado" da rua
      const b = Math.floor((t - C3.imita) / BEAT) % 2; HE.exp = 'raiva'; HE.palp = 0.3; HE.boca = 'reta'; HE.headTilt = -0.12; HE.y -= b * 14; HE.bracos(0.1 + (b ? 0.6 : -0.6), 0.1, 0.1 - (b ? 0.6 : -0.6), 0.1); HE.olhar = [1, 0];
      HE.x = 520 + Math.sin((t - C3.imita) * Math.PI / BEAT) * 30;
    } else {   // ri tanto que quase cai
      ri(HE, t, 2); HE.lean = Math.sin(t * 9) * 0.12 + 0.18; HE.bracos(0.4, 1.6, 2.3, 0.4); HE.headTilt = 0.2; HE.frente = [true, false]; maoEm(HE, -1, HE.x + 40, 1520); HE.mareja = 1;
      if (t > C3.cai + BEAT * 3) { HE.lean = 0.38; HE.y = 1730; }
    }
    const [dx] = [Math.sin(t * 0.8) * 20];
    cam(st, 520 + dx, 1330, lerp(1.25, 1.4, prog(t, c3.inicio, C3.estranho)), Math.sin(t * 0.7) * 0.02);
  } else {   // aparece um desconhecido: ele trava
    HE.x = 480; HE.olhar = [1, 0]; HE.rostoX = 10;
    base(ES, lerp(1300, 760, easeOut(prog(t, C3.estranho, C3.estranho + 0.5))), 1730, t, 4); ES.olhar = [-1, 0]; ES.rostoX = -10; ES.boca = 'sorriso';
    if (t > C3.mao) { ES.frente = [true, false]; maoEm(ES, -1, ES.x - 140, 1470); fala(ES, t, C3.mao, C3.mao + 0.8, 'sorriso'); }
    HE.boca = 'reta'; HE.olhoTam *= 1.1;
    if (t > C3.mao) { HE.frente = [false, true]; maoEm(HE, 1, ES.x - 150 + Math.sin(t * 40) * 6, 1475); HE.tremor = 0.6; }
    if (t > C3.trava) { HE.boca = 'forcado'; HE.sorrisoW = 1.5; HE.tremeSorriso = 1; HE.exp = 'medo'; HE.olhoTam *= 1.25; HE.suor = 1; HE.vermelho = 0.5; }
    const [hx, hy] = HE.cabeca(), k = easeInOut(prog(t, C3.trava, C3.trava + BEAT * 2));
    cam(st, lerp(640, hx + 20, k), lerp(1320, hy + 60, k), lerp(1.35, 2.5, k));
  }
  cafe(st, t, { extra: c => { for (const Q of amigos) Q.draw(c, t); if (est) ES.draw(c, t); HE.draw(c, t); if (est && t > C3.trava) { const [hx, hy] = HE.cabeca(); carregando(c, hx + 150, hy - 140, t, sstep(C3.trava, C3.trava + 0.2, t)); suorGotas(c, HE, t); } },
    mesa: c => { for (const Q of amigos) Q.drawArms(c, t); } });
  if (est) { desatura(st, 0.55 * sstep(C3.estranho, C3.estranho + BEAT, t)); grade(st, '#8a9ab8', 0.25); } else grade(st, '#ffb060', 0.3);
  if (!est) { const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; glow(c, W / 2, H * 0.35, 700, '#ffd080', pulso(t, 0.18)); c.restore(); }
} }) };

// =============================== CENA 4 — SOZINHO: A MENTE VIRA UM UNIVERSO (31,68–42,24) ===============================
const C4 = { universo: nb(pal('4a', 6)), conversa: nb(pal('4b', 1)), cenario: nb(pal('4b', 3)), discute: nb(pal('4b', 5)), ganha: nb(pal('4b', 8)) };
const DEITA = { x: 760, y: QL.colchao - 46 };
function deitado(Q, t) { Q.x = DEITA.x; Q.y = DEITA.y; Q.lean = -Math.PI / 2; Q.semSombra = true; Q.walk = null; Q.bracos(0.1, 0.1, 0.1, 0.1); }
// as versões imaginárias (cada uma com acessório e personalidade)
function versao(c, Q, tipo, x, y, t, a = 1, o = 0, s = 0.8) {
  if (a <= 0.01) return; base(Q, x, y + Math.sin(t * 1.6 + o) * 14, t, o); Q.s *= s; Q.alpha = a; Q.semSombra = true;
  c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y - 200 * s, 300 * s, ['#c89aff', '#7ac8ff', '#ff9ac8', '#ffd27a', '#8affc8', '#ff8a6a'][o % 6], 0.5 * a); c.restore();
  if (tipo === 'debate') { c.save(); c.globalAlpha = a; rrect(c, x - 110 * s, y - 170 * s, 220 * s, 170 * s, 10, '#4a3a6a', { lw: 4 }); rrect(c, x - 130 * s, y - 190 * s, 260 * s, 30 * s, 6, '#6a5a8a', { lw: 4 }); c.restore(); Q.exp = 'raiva'; Q.boca = SIL[Math.floor(t * 9) % 8]; Q.bracos(0.2, 0.2, 2.3 + Math.sin(t * 8) * 0.2, 0.2); Q.olhar = [0.4, 0]; }
  if (tipo === 'discurso') { Q.exp = 'feliz'; Q.boca = 'aberta'; Q.bracos(2.5, 0.3, 2.5, 0.3); Q.headTilt = -0.15; Q.olhar = [0, -0.6]; }
  if (tipo === 'heroi') { c.save(); c.globalAlpha = a; const [sx, sy] = Q.toWorld(0, -230); shape(c, cc => { cc.moveTo(sx - 40 * s, sy); cc.lineTo(sx + 40 * s, sy); cc.quadraticCurveTo(sx + 160 * s + Math.sin(t * 6) * 30 * s, sy + 120 * s, sx + 200 * s, sy + 220 * s); cc.lineTo(sx - 40 * s, sy + 180 * s); cc.closePath(); }, '#e2473a', { lw: 4 }); c.restore(); Q.lean = 0.3; Q.bracos(2.9, 0, 0.3, 0.3); Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.olhar = [1, -0.4]; }
  if (tipo === 'conversa') { Q.boca = SIL[Math.floor(t * 8 + o) % 8]; Q.bracos(0.9 + Math.sin(t * 5) * 0.5, 0.6, 0.6, 0.6); Q.olhar = [o % 2 ? -1 : 1, 0]; Q.rostoX = o % 2 ? -10 : 10; }
  if (tipo === 'vence') { Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.sorrisoW = 1.4; Q.bracos(2.7, 0.3, 2.7, 0.3); Q.headY += Math.abs(Math.sin(t * 10)) * 10; }
  if (tipo === 'chorao') { Q.exp = 'preocupado'; Q.boca = 'triste'; Q.mareja = 1; Q.olhar = [-1, 0.3]; Q.bracos(0.3, 1.5, 0.3, 1.5); }
  Q.draw(c, t);
  if (tipo === 'vence') { const [hx, hy] = Q.cabeca(); coroa(c, hx, hy - 110 * s, s, a); }
}
function universo(c, cx, cy, t, a) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(cx, cy, 0, cx, cy, 2400); g.addColorStop(0, '#5a3a8a'); g.addColorStop(0.5, '#2a1a4a'); g.addColorStop(1, '#0e0a1e'); c.fillStyle = g; c.fillRect(cx - 4000, cy - 4000, 8000, 8000);
  const r = rng(3); for (let i = 0; i < 160; i++) { const x = cx + (r() - 0.5) * 4000, y = cy + (r() - 0.5) * 4000, k = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); circle(c, x, y, 2 + r() * 4, '#fff6dc', { stroke: null, alpha: k }); }
  for (let i = 0; i < 4; i++) { c.save(); c.translate(cx, cy); c.rotate(t * 0.15 + i * 1.6); ellipse(c, 0, 0, 900 + i * 300, 300 + i * 80, null, { stroke: `rgba(200,160,255,${0.25 - i * 0.04})`, lw: 6 }); c.restore(); }
  for (const [px, py, pr, cor] of [[-700, -600, 90, '#f4a05a'], [800, -300, 60, '#7ac8ff'], [-500, 700, 120, '#e86a8a'], [900, 800, 70, '#8ae0a0']]) { circle(c, cx + px + Math.sin(t * 0.5 + px) * 30, cy + py, pr, cor, { lw: 4 }); ellipse(c, cx + px + Math.sin(t * 0.5 + px) * 30, cy + py, pr * 1.7, pr * 0.35, null, { stroke: 'rgba(255,255,255,0.6)', lw: 4 }); }
  c.restore(); }
export const c4 = { inicio: BAR * 16.5, fim: BAR * 22, criar: st => ({ desenhar(t) {
  base(HE, 0, 0, t, 1); deitado(HE, t); HE.olhar = [0, -1]; HE.palp = 0.15; HE.boca = 'reta';
  const uni = sstep(C4.universo, C4.universo + BAR, t);
  if (t > C4.conversa) { HE.olhar = [Math.sin(t * 1.5), -1]; HE.boca = SIL[Math.floor(t * 7) % 8]; }
  if (t > C4.ganha) { HE.exp = 'feliz'; HE.boca = 'sorriso'; HE.sorrisoW = 1.3; HE.bracos(0.1, 0.1, 2.6, 0.2); }
  const cx = 560, cy = DEITA.y - 300;
  // a câmera gira em volta dele
  const rot = lerp(-0.4, 0.4, easeInOut(prog(t, c4.inicio, c4.fim))), z = lerp(1.9, 0.95, easeInOut(prog(t, c4.inicio + BAR, C4.conversa)));
  cam(st, cx, cy + 100, z, rot);
  quartoLucas(st, t, { dia: 0, cortina: 1, bagunca: 1, extra: c => {
    universo(c, cx, cy, t, uni * 0.92);
    const fase = (a) => sstep(a, a + 0.3, t);
    versao(c, V[0], 'conversa', cx - 520, cy - 120, t, fase(C4.conversa) * uni, 1);
    versao(c, V[1], 'conversa', cx - 250, cy - 380, t, fase(C4.conversa + BEAT) * uni, 2);
    versao(c, V[2], 'heroi', cx + 420, cy - 520, t, fase(C4.cenario) * uni, 3);
    versao(c, V[3], 'debate', cx + 560, cy + 40, t, fase(C4.discute) * uni, 4);
    versao(c, V[4], 'discurso', cx - 600, cy + 380, t, fase(C4.discute + BEAT) * uni, 5);
    versao(c, V[5], 'vence', cx + 80, cy - 760, t, fase(C4.ganha) * uni, 0, 0.9);
    if (t > C4.ganha) { const r = rng(Math.floor(t * 6)); c.save(); for (let i = 0; i < 30; i++) { const u = ((t - C4.ganha) * 0.6 + i / 30) % 1; c.translate(0, 0); rrect(c, cx - 900 + r() * 1800, cy - 1100 + u * 1800, 18, 10, 2, ['#ffd21f', '#e2473a', '#3a8ad8', '#3ad06a'][i % 4], { stroke: null }); } c.restore(); }
    HE.draw(c, t);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, cx, cy + 260, 260, '#c89aff', 0.4 * uni); c.restore();
  } });
  grade(st, '#7a5ac8', 0.3);
} }) };

// =============================== CENA 5 — TODAS AS VERSÕES SÃO VOCÊ (42,24–60) ===============================
const C5 = { roda: c4.fim, junta: nb(I('5c')), lugares: nb(I('5d')), olha: nb(E('5d') + 0.2), sai: nb(E('5d') + 1.6) };
const TIPOS = ['selvagem', 'serio', 'risada', 'travado', 'debate', 'heroi'];
function versaoLugar(c, Q, tipo, x, y, t, a, o, s = 0.9) {
  if (a <= 0.01) return; base(Q, x, y, t, o); Q.s *= s; Q.alpha = a;
  if (tipo === 'selvagem') { descalco(Q); Q.exp = 'raiva'; Q.boca = Math.sin(t * 20) > 0 ? 'aberta' : 'dentes'; Q.lean = 0.15; Q.maoD = colher; Q.frente = [true, true]; const [hx, hy] = Q.cabeca(); maoEm(Q, 1, hx + 30, hy + 90); Q.maoE = pote; maoEm(Q, -1, hx + 60, hy + 160); }
  if (tipo === 'serio') { Q.exp = 'raiva'; Q.palp = 0.25; Q.boca = 'reta'; Q.maoD = celularMao(1); Q.frente = [false, true]; const [hx, hy] = Q.cabeca(); maoEm(Q, 1, hx + 40, hy + 140); Q.olhar = [0.4, 0.9]; }
  if (tipo === 'risada') { ri(Q, t, o); Q.lean = 0.15 + Math.sin(t * 9) * 0.08; Q.bracos(0.4, 1.6, 2.3, 0.4); Q.mareja = 1; }
  if (tipo === 'travado') { Q.boca = 'forcado'; Q.sorrisoW = 1.5; Q.tremeSorriso = 1; Q.exp = 'medo'; Q.tremor = 0.5; Q.suor = 1; }
  if (tipo === 'debate') { Q.exp = 'raiva'; Q.boca = SIL[Math.floor(t * 9) % 8]; Q.bracos(0.2, 0.2, 2.3, 0.2); }
  if (tipo === 'heroi') { const [sx, sy] = Q.toWorld(0, -230); c.save(); c.globalAlpha = a; shape(c, cc => { cc.moveTo(sx - 40 * s, sy); cc.lineTo(sx + 40 * s, sy); cc.quadraticCurveTo(sx + 160 * s + Math.sin(t * 6) * 30 * s, sy + 120 * s, sx + 200 * s, sy + 220 * s); cc.lineTo(sx - 40 * s, sy + 180 * s); cc.closePath(); }, '#e2473a', { lw: 4 }); c.restore(); Q.bracos(2.9, 0, 0.3, 0.3); Q.exp = 'feliz'; Q.boca = 'sorriso'; }
  Q.draw(c, t);
  if (tipo === 'travado') { const [hx, hy] = Q.cabeca(); carregando(c, hx + 120 * s, hy - 120 * s, t, a, 36); }
}
// palco neutro: fundo cor de papel com holofotes coloridos
function palco(st, t, extra, cor = '#2a2438') {
  st.camada(0.2, c => { vgrad(c, -3000, -2000, 7000, 6000, [[0, mix(cor, '#000000', 0.2)], [1, cor]]); });
  st.mundo(c => { vgrad(c, -3000, CHAO, 7000, 2000, [[0, mix(cor, '#ffffff', 0.08)], [1, mix(cor, '#000000', 0.3)]]); extra(c); });
}
const LUGARES = ['casa', 'rua', 'cafe', 'quarto'];
export const c5 = { inicio: c4.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  base(HE, 540, 1730, t, 1); HE.olhar = [0, -0.2]; HE.boca = 'reta'; HE.palp = 0.1;
  // posições em roda e a fusão
  const n = 6, junta = easeInOut(prog(t, C5.junta, C5.junta + BAR));
  const pos = i => { const an = i / n * TAU + (t - c5.inicio) * 0.35; return [540 + Math.cos(an) * lerp(520, 0, junta), 1730 - 30 + Math.sin(an) * lerp(140, 0, junta)]; };
  const a = i => sstep(C5.roda + i * BEAT * 0.5, C5.roda + i * BEAT * 0.5 + 0.3, t) * (1 - sstep(0.75, 1, junta));
  // "cada lugar desperta uma delas": o fundo troca a cada batida e ele muda junto
  const li = t > C5.lugares && t < C5.olha ? Math.floor((t - C5.lugares) / BEAT) % 4 : -1;
  if (li >= 0) {
    const tipo = ['selvagem', 'serio', 'risada', 'debate'][li];
    if (tipo === 'selvagem') { descalco(HE); HE.exp = 'raiva'; HE.boca = 'dentes'; HE.lean = 0.15; HE.maoD = colher; HE.bracos(0.2, 0.2, 1.6, 1.2); }
    if (tipo === 'serio') { HE.exp = 'raiva'; HE.palp = 0.25; HE.boca = 'reta'; HE.maoD = celularMao(1); HE.frente = [false, true]; const [hx, hy] = HE.cabeca(); maoEm(HE, 1, hx + 40, hy + 140); HE.olhar = [0.4, 0.9]; }
    if (tipo === 'risada') { ri(HE, t, 1); HE.bracos(0.4, 1.6, 2.3, 0.4); }
    if (tipo === 'debate') { HE.olhar = [0, -1]; HE.exp = 'feliz'; HE.boca = 'sorriso'; HE.bracos(0.1, 0.1, 2.6, 0.2); }
  }
  if (t > C5.olha) { HE.olhar = [0, 0]; HE.rostoX = 0; HE.boca = 'sorriso'; HE.sorrisoW = 0.55; HE.palp = 0.15; HE.headTilt = 0.06; }
  if (t > C5.sai) { anda(HE, t, 6); HE.x = 540 + (t - C5.sai) * 230; HE.olhar = [1, 0]; HE.rostoX = 10; HE.headTilt = 0; }
  let cv;
  if (t < C5.junta) cv = [540, 1450, lerp(1.0, 0.72, easeInOut(prog(t, c5.inicio, C5.junta)))];
  else if (t < C5.olha) cv = [540, 1450, lerp(0.72, 1.15, easeInOut(prog(t, C5.junta, C5.lugares)))];
  else { const [hx, hy] = HE.cabeca(); const k = easeInOut(prog(t, C5.olha, C5.olha + BAR * 0.75)); cv = t < C5.sai ? [lerp(540, hx, k), lerp(1450, hy + 120, k), lerp(1.15, 2.0, k)] : [lerp(hx, 760, prog(t, C5.sai, c5.fim)), lerp(hy + 120, 1400, easeInOut(prog(t, C5.sai, C5.sai + BAR))), lerp(2.0, 1.2, easeInOut(prog(t, C5.sai, C5.sai + BAR)))]; }
  cam(st, cv[0], cv[1], cv[2], t < C5.junta ? Math.sin(t * 0.6) * 0.03 : 0);
  const cena = c => {
    // versões em roda (atrás e na frente dele)
    const ord = [0, 1, 2, 3, 4, 5].map(i => [i, pos(i)]).sort((p, q) => p[1][1] - q[1][1]);
    for (const [i, [x, y]] of ord) if (y < 1730) versaoLugar(c, V[i], TIPOS[i], x, y, t, a(i), i + 2, 0.82);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1500, 380, '#ffe0b0', 0.5 * junta * (1 - sstep(C5.lugares, C5.lugares + 0.3, t))); c.restore();
    HE.draw(c, t);
    for (const [i, [x, y]] of ord) if (y >= 1730) versaoLugar(c, V[i], TIPOS[i], x, y, t, a(i), i + 2, 0.82);
  };
  if (li === 0) casa(st, t, { hora: 'noite', fogo: 0, extra: c => { HE.x = CASA.geladeira - 320; geladeira(c, CASA.geladeira, CHAO + 10, 1, t); HE.draw(c, t); } });
  else if (li === 1) centro(st, t, { k: 0, extra: c => { HE.x = 540; HE.draw(c, t); } });
  else if (li === 2) cafe(st, t, { extra: c => { HE.x = 540; HE.draw(c, t); } });
  else if (li === 3) quartoLucas(st, t, { dia: 0, cortina: 1, extra: c => { HE.x = 540; HE.draw(c, t); } });
  else palco(st, t, c => {
    // holofotes coloridos girando no ritmo
    for (let i = 0; i < 5; i++) { const x = 540 + Math.sin(t * 0.8 + i * 1.3) * 700; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.16 + pulso(t, 0.08); c.fillStyle = ['#ff8a5a', '#7ac8ff', '#ffd27a', '#c89aff', '#8affc8'][i]; c.beginPath(); c.moveTo(x - 40, 0); c.lineTo(x + 40, 0); c.lineTo(x + 320, CHAO + 100); c.lineTo(x - 320, CHAO + 100); c.closePath(); c.fill(); c.restore(); }
    ellipse(c, 540, CHAO + 40, 620 * (1 - junta * 0.4), 70, 'rgba(255,240,210,0.12)', { stroke: null });
    cena(c);
  }, t > C5.olha ? '#3a2e2a' : '#2a2438');
  if (li >= 0) { const cores = ['#ff9a5a', '#6aa8d8', '#ffb060', '#7a5ac8']; grade(st, cores[li], 0.3); }
  else grade(st, '#ffc890', 0.15);
} }) };
