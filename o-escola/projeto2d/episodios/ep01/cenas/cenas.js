// ESCOLA — cenas 1 a 7 (~62 s, nostálgico, fim de tarde)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../../../motor/desenho.js';
import { CHAO, SA, PT, TH, tinta, luz, salaAula, corredor, patio, ruaVolta, telhado, carteira, relogio, pedrinha, poeiraLuz, ceuTarde, memoria, camadaDesf } from '../../../cenarios/escola.js';
import { estudante, protagonistaE, escritorM } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;

// ---------- elenco ----------
const PR = protagonistaE();
const AM = estudante({ cab: '#6a3a1a', estilo: 'bagunca', frouxa: 1, olho: 1.1 });   // o amigo engraçado
const GA = estudante({ cab: '#3a2414', estilo: 'gala', longo: true, s: 0.95 });
const GB = estudante({ cab: '#b4542a', estilo: 'rabo', s: 0.93 });
const BO = estudante({ cab: '#141010', estilo: 'cacheado', s: 1.02 });
const CL = [estudante({ cab: '#4a2e1a', estilo: 'bagunca', s: 0.97 }), estudante({ cab: '#1a1210', estilo: 'gala', longo: true, s: 0.94 }), estudante({ cab: '#8a5a2a', estilo: 'gala', s: 1.0 }), estudante({ cab: '#2a1a10', estilo: 'rabo', s: 0.92 })];
const PF = escritorM();
const TODOS = [PR, AM, GA, GB, BO, ...CL, PF];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; Q.opaco = 0; Q.lean = 0; Q.pernas = null; Q.flip = 1; return Q; }; }

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
function anda(Q, t, vel = 6, o = 0) { Q.walk = t * vel + o; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.25, 0.3, 0.15 - sw * 0.25, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); Q.ik(-1, -55, -150); Q.ik(1, 55, -150); return Q; }
function maoEm(Q, side, wx, wy, dn = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dn); }
const SIL = ['aberta', 'meia', 'o', 'meia', 'aberta', 'reta', 'meia', 'o'];
function papo(Q, t, o) { const k = Math.sin(t * 1.3 + o * 2.1) + Math.sin(t * 2.3 + o) * 0.4; if (k > 0.5) Q.boca = SIL[Math.floor(t * 8 + o) % 8]; }
function ri(Q, t, o = 0) { Q.exp = 'feliz'; Q.boca = 'aberta'; Q.headY += Math.abs(Math.sin(t * 13 + o)) * 7; }
function sorri(Q) { Q.boca = 'sorriso'; Q.sorrisoW = 1.1; }
function cam(st, x, y, z) { st.setCam(x, y, z, 0, [0, 0]); }
// deriva suave da câmera (respiração de câmera na mão)
const deriva = (t, a = 6) => [Math.sin(t * 0.7) * a, Math.sin(t * 0.53 + 1) * a * 0.7];
// sentado no chão com os joelhos para cima
function noChao(Q, x, chao) { Q.x = x; Q.y = chao + 150 * Q.s; Q.semSombra = true; Q.walk = null; Q.pernas = [perna(100, -150, 50, -250), perna(130, -146, 84, -236)]; }
// luz do sol batendo em parte do rosto
function solRosto(c, Q, a = 0.6, lado = -1) { const [hx, hy] = Q.cabeca(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + lado * 50 * Q.s, hy - 10, 150 * Q.s, '#ffc870', a); c.restore(); }

// =============================== CENA 1 — O ALUNO NA JANELA (0–6,6) ===============================
const DX = 220;   // carteira dele (perto da janela)
export const c1 = { inicio: 0, fim: I('2a') - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, 0, c1.fim);
  base(PR, 0, 0, t, 1); sentado(PR, DX - 90, CHAO - 150, 150); PR.olhar = [-0.8, -0.7]; PR.rostoX = -8; PR.headTilt = -0.05; PR.palp = 0.15; PR.vento = 0.35; PR.boca = 'reta';
  PR.frente = [true, false]; { const [hx, hy] = PR.cabeca(); maoEm(PR, -1, hx + 20, hy + 95); } maoEm(PR, 1, DX + 90, CHAO - 270);
  if (t > E('1a') - 1.2) { PR.boca = 'sorriso'; PR.sorrisoW = 0.5; }
  // colegas conversando ao fundo
  const fundo = [[CL[0], 860, 2], [CL[1], 1130, 3], [CL[2], 1400, 4]].map(([Q, x, o]) => { base(Q, 0, 0, t, o); sentado(Q, x - 90, CHAO - 150, 150); Q.olhar = [o === 3 ? -1 : 1, 0]; papo(Q, t, o); if (Math.sin(t * 0.9 + o) > 0.6) ri(Q, t, o); maoEm(Q, -1, x + 50, CHAO - 270); maoEm(Q, 1, x + 120, CHAO - 270); return [Q, x]; });
  const [hx, hy] = PR.cabeca(), [dx, dy] = deriva(t);
  cam(st, lerp(560, hx + 40, easeInOut(u)) + dx, lerp(1250, hy + 120, easeInOut(u)) + dy, lerp(0.95, 2.25, easeInOut(u)));
  salaAula(st, t, { giz: 0.55, hora: [16, 10], extra: c => {
    for (const [Q, x] of fundo) { carteira(c, x, CHAO, 1, { mesa: false }); Q.draw(c, t); carteira(c, x, CHAO, 1, { cadeira: false, frente: true }); }
    carteira(c, DX, CHAO, 1, { mesa: false }); PR.draw(c, t); carteira(c, DX, CHAO, 1, { cadeira: false, frente: true }); solRosto(c, PR, 0.7);
  } });
} }) };

// =============================== CENA 2 — O CORREDOR E O AMIGO (6,6–17,7) ===============================
const C2 = { piada: pal('2a', 5), risada: pal('2a', 9), amigo: pal('2a', 15), faz: pal('2a', 19), rir: pal('2a', 21) };
export const c2 = { inicio: I('2a') - 0.3, fim: I('3a') - 0.3, criar: st => ({ desenhar(t) {
  if (t < C2.amigo - 0.2) {   // o grupo andando e rindo pelo corredor
    const x0 = (t - c2.inicio) * 150;
    base(GA, x0 + 80, 1700, t, 1); anda(GA, t, 6, 0.5); GA.olhar = [1, 0]; GA.vento = 0.4;
    base(PR, x0 + 300, 1720, t, 2); anda(PR, t, 6); PR.olhar = [1, 0]; PR.vento = 0.4;
    base(BO, x0 + 520, 1710, t, 3); anda(BO, t, 6, 1.2); BO.olhar = [-0.6, 0];
    base(AM, x0 + 760, 1730, t, 4); anda(AM, t, 6, 2); AM.olhar = [-1, 0]; AM.rostoX = -10;   // andando de costas, contando piada
    papo(AM, t, 4); AM.bracos(1.0 + Math.sin(t * 6) * 0.5, 0.6, 0.9 - Math.sin(t * 6) * 0.5, 0.7);
    for (const [Q, o] of [[GA, 1], [PR, 2], [BO, 3]]) { Q.olhar = [1, -0.1]; sorri(Q); papo(Q, t, o + 7); }
    if (t > C2.piada) { AM.exp = 'feliz'; AM.boca = 'aberta'; AM.bracos(2.4, 0.4, 2.3, 0.5); AM.headTilt = 0.2; }
    if (t > C2.risada) { for (const [Q, o] of [[GA, 1], [PR, 2], [BO, 3], [AM, 4]]) { ri(Q, t, o); Q.lean = Math.sin(t * 5 + o) * 0.04 - 0.03; } BO.bracos(0.6, 1.4, 0.2, 0.3); maoEm(BO, -1, BO.x - 30, 1420); GA.frente = [true, false]; { const [hx, hy] = GA.cabeca(); maoEm(GA, -1, hx + 10, hy + 70); } }
    const [dx, dy] = deriva(t, 8);
    cam(st, x0 + 420 + dx, 1330 + dy, lerp(1.25, 1.4, prog(t, c2.inicio, C2.amigo)));
    corredor(st, t, { extra: c => { for (const Q of [GA, PR, BO, AM]) Q.draw(c, t); } });
    return;
  }
  // close nos dois: ele cabisbaixo no armário, o amigo faz careta e ele cai na risada
  const k = prog(t, C2.amigo - 0.2, c2.fim);
  base(PR, 500, 1720, t, 2); PR.olhar = [0, 0.8]; PR.exp = 'preocupado'; PR.boca = 'triste'; PR.palp = 0.35; PR.lean = -0.05; PR.headTilt = 0.06;
  base(AM, lerp(1100, 760, easeOut(prog(t, C2.amigo - 0.2, C2.amigo + 0.5))), 1730, t, 4); AM.olhar = [-1, 0.2]; AM.rostoX = -12; AM.boca = 'sorriso';
  if (t > C2.faz) { AM.exp = 'feliz'; AM.boca = 'bico'; AM.aperta = 1; AM.olhoTam *= 1.3; AM.headTilt = Math.sin(t * 9) * 0.25; AM.frente = [true, true]; const [hx, hy] = AM.cabeca(); maoEm(AM, -1, hx - 70, hy + 10); maoEm(AM, 1, hx + 70, hy + 10); AM.headY += Math.sin(t * 14) * 6; PR.olhar = [1, 0]; PR.rostoX = 8; PR.exp = 'normal'; PR.boca = 'reta'; PR.palp = 0; }
  if (t > C2.rir) { ri(PR, t, 1); PR.headTilt = -0.1; PR.lean = -0.08; PR.frente = [true, false]; maoEm(PR, -1, PR.x + 30, 1450); ri(AM, t, 3); AM.aperta = 0; AM.headTilt = 0; AM.frente = [false, false]; AM.bracos(0.4, 0.3, 2.2, 0.4); }
  const [dx, dy] = deriva(t, 5);
  cam(st, lerp(560, 640, k) + dx, 1360 + dy, lerp(1.8, 2.0, k));
  corredor(st, t, { extra: c => { PR.draw(c, t); AM.draw(c, t); } });
} }) };

// =============================== CENA 3 — O INTERVALO (17,7–22,0) ===============================
const C3 = { olha: pal('3a', 4) - 0.1, relogio: pal('3a', 4) + 0.35, indig: E('3a') - 0.35 };
export const c3 = { inicio: I('3a') - 0.3, fim: I('4a') - 0.45, criar: st => ({ desenhar(t) {
  if (t > C3.relogio && t < C3.indig) {   // close no relógio do prédio: o ponteiro pula para o fim do intervalo
    const k = prog(t, C3.relogio, C3.indig), m = 28 + sstep(0.35, 0.45, k) + sstep(0.75, 0.85, k);
    cam(st, PT.relogio[0], PT.relogio[1] + 40, lerp(3.2, 3.6, k));
    patio(st, t, { hora: [10, m], desf: 0 });
    return;
  }
  const lista = [[GB, 120, 1], [BO, 380, 2], [PR, 640, 3], [AM, 900, 4]];
  for (const [Q, x, o] of lista) { base(Q, 0, 0, t, o); sentado(Q, x, PT.banco, CHAO - PT.banco); Q.olhar = [o % 2 ? 1 : -1, 0]; sorri(Q); papo(Q, t, o); }
  // dividindo o lanche: um saco de salgadinho passa de mão em mão
  const sx = lerp(160, 900, (Math.sin((t - c3.inicio) * 1.6 - 1.4) + 1) / 2);
  GB.frente = [false, true]; maoEm(GB, 1, Math.min(sx, 260), PT.banco - 120); maoEm(AM, -1, Math.max(sx, 780), PT.banco - 120);
  maoEm(BO, 1, 470, PT.banco - 170); maoEm(PR, -1, 560, PT.banco - 170); BO.maoD = c => { circle(c, 0, -10, 12, '#e8b050', { lw: 3 }); };
  if (t > C3.olha) { BO.olhar = [0.3, -1]; BO.rostoX = 0; BO.headTilt = -0.1; BO.boca = 'reta'; }
  const ind = t > C3.indig;
  if (ind) for (const [Q, , o] of lista) { Q.exp = 'raiva'; Q.boca = 'aberta'; Q.olhar = [0, -0.6]; Q.olhoTam *= 1.15; Q.headY += Math.sin(t * 20 + o) * 3; Q.bracos(2.4 + Math.sin(t * 12 + o) * 0.15, 0.5, 2.4 - Math.sin(t * 12 + o) * 0.15, 0.5); Q.frente = [false, false]; Q.maoD = null; }
  const [dx, dy] = deriva(t, 6);
  if (!ind) cam(st, 520 + dx, 1320 + dy, lerp(1.2, 1.3, prog(t, c3.inicio, C3.olha)));
  else cam(st, 520, 1300, lerp(1.0, 1.08, prog(t, C3.indig, c3.fim)));
  patio(st, t, { hora: [10, 30], extra: c => { for (const [Q] of lista) Q.draw(c, t);
    if (!ind) { c.save(); c.translate(sx, PT.banco - 150); c.rotate(Math.sin(t * 3) * 0.1); rrect(c, -30, -46, 60, 80, 8, '#e2473a', { lw: 4 }); rrect(c, -30, -46, 60, 14, 4, '#f4c430', { stroke: null }); c.restore(); }
    if (ind) { c.save(); c.globalAlpha = sstep(C3.indig, C3.indig + 0.2, t); for (const [Q] of lista) { const [hx, hy] = Q.cabeca(); for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6; line(c, [[hx + Math.sin(a) * 110, hy - 100 - Math.cos(a) * 20], [hx + Math.sin(a) * 150, hy - 140 - Math.cos(a) * 30]], '#e2473a', 7); } } c.restore(); } } });
} }) };

// =============================== CENA 4 — OLHANDO PELA JANELA NA AULA (22,0–27,3) ===============================
const C4 = { pan: I('4a') + 0.9, janela: pal('4a', 7), ceu: E('4a') - 1.2 };
export const c4 = { inicio: I('4a') - 0.45, fim: I('5a') - 0.3, criar: st => ({ desenhar(t) {
  const giz = 0.15 + 0.7 * prog(t, c4.inicio, C4.ceu);
  // professor escrevendo no quadro (de costas para a turma, braço levantado)
  base(PF, 1240 + Math.sin(t * 0.8) * 20, 1700, t, 5); PF.olhar = [1, -0.4]; PF.rostoX = 14; PF.frente = [false, true]; maoEm(PF, 1, PF.x + 90 + Math.sin(t * 7) * 15, 1290 + Math.sin(t * 5) * 15); PF.frente = [false, false]; PF.boca = SIL[Math.floor(t * 7) % 8];
  base(PR, 0, 0, t, 1); sentado(PR, DX - 90, CHAO - 150, 150); PR.olhar = [-0.9, -0.6]; PR.rostoX = -10; PR.palp = 0.25; PR.vento = 0.45; PR.frente = [true, false]; { const [hx, hy] = PR.cabeca(); maoEm(PR, -1, hx + 20, hy + 95); } maoEm(PR, 1, DX + 90, CHAO - 270);
  const outros = [[CL[3], 560, 2], [CL[0], 860, 3]].map(([Q, x, o]) => { base(Q, 0, 0, t, o); sentado(Q, x - 90, CHAO - 150, 150); Q.olhar = [1, -0.4]; Q.rostoX = 8; maoEm(Q, 1, x + 120, CHAO - 270); Q.maoD = c => { line(c, [[0, 0], [6, -40]], '#f4c430', 7); }; Q.headY += Math.sin(t * 3 + o) * 2; return [Q, x]; });
  let cv; const [hx, hy] = PR.cabeca(), [dx, dy] = deriva(t, 5);
  if (t < C4.pan) cv = [1150, 1150, 1.3];
  else if (t < C4.ceu) { const v = easeInOut(prog(t, C4.pan, C4.janela + 0.8)); cv = [lerp(1150, hx - 40, v), lerp(1150, hy + 60, v), lerp(1.3, 1.9, v)]; }
  else { const v = easeInOut(prog(t, C4.ceu, c4.fim)); cv = [lerp(hx - 40, -160, v), lerp(hy + 60, 560, v), lerp(1.9, 2.6, v)]; }
  cam(st, cv[0] + dx, cv[1] + dy, cv[2]);
  salaAula(st, t, { giz, hora: [14, 40 + (t - c4.inicio) * 0.6], extra: c => {
    PF.draw(c, t);
    for (const [Q, x] of outros) { carteira(c, x, CHAO, 1, { mesa: false }); Q.draw(c, t); carteira(c, x, CHAO, 1, { cadeira: false, frente: true }); }
    carteira(c, DX, CHAO, 1, { mesa: false }); PR.draw(c, t); carteira(c, DX, CHAO, 1, { cadeira: false, frente: true }); solRosto(c, PR, 0.6);
  } });
  // passarinhos cruzando o céu no fim
  if (t > C4.ceu) { const c = st.c, k = prog(t, C4.ceu, c4.fim); c.save(); c.globalAlpha = sstep(0, 0.2, k); for (let i = 0; i < 3; i++) { const x = lerp(-80, W + 80, k * 0.9 + i * 0.06), y = 520 + i * 40 + Math.sin(t * 3 + i) * 10, b = Math.sin(t * 14 + i) * 14; shape(c, cc => { cc.moveTo(x - 26, y - b); cc.quadraticCurveTo(x - 10, y - 8, x, y); cc.quadraticCurveTo(x + 10, y - 8, x + 26, y - b); }, null, { stroke: '#4a3a4a', lw: 5 }); } c.restore(); }
} }) };

// =============================== CENA 5 — A VOLTA PARA CASA (27,3–35,8) ===============================
const C5 = { chuta: pal('5a', 4), devolve: pal('5a', 7), crescer: pal('5b', 4), longe: E('5b') - 0.9 };
export const c5 = { inicio: I('5a') - 0.3, fim: I('6a') - 0.2, criar: st => ({ desenhar(t) {
  const sol = prog(t, c5.inicio, c5.fim);
  if (t < C5.longe) {
    const x0 = (t - c5.inicio) * 120, mochila = (Q, cor) => { Q.d.mochila = cor; };
    const grupo = [[GA, x0 + 60, 1700, 1], [PR, x0 + 280, 1720, 2], [AM, x0 + 520, 1730, 4], [BO, x0 + 760, 1710, 3]];
    for (const [Q, x, y, o] of grupo) { base(Q, x, y, t, o); anda(Q, t, 5, o); Q.olhar = [1, 0]; Q.vento = 0.5; sorri(Q); papo(Q, t, o + 3); }
    // a pedrinha: o amigo chuta, ele devolve
    let px, py, pr = 0;
    const tc = C5.chuta, td = C5.devolve;
    if (t < tc) { px = AM.x + 60; py = 1726; }
    else if (t < td) { const k = prog(t, tc, tc + 0.9); px = lerp(AM.x + 60, PR.x + 260, 0) + lerp(0, -300, easeOut(k)) + (t - tc) * 120; py = 1726 - Math.sin(Math.min(1, k) * Math.PI) * 60; pr = k * 10; }
    else { const k = prog(t, td, td + 1.0); px = lerp(PR.x - 20, AM.x + 200, easeOut(k)); py = 1726 - Math.sin(Math.min(1, k) * Math.PI) * 80; pr = -k * 12; }
    if (t > tc && t < tc + 0.35) { AM.pernas = null; AM.walk = null; AM.lean = -0.08; AM.olhar = [-1, 0.4]; }
    if (t > tc + 0.2 && t < td) { PR.olhar = [0, 0.6]; }
    if (t > td && t < td + 0.35) { PR.walk = null; PR.lean = -0.05; PR.olhar = [1, 0.4]; PR.exp = 'feliz'; }
    if (t > td + 0.4) { ri(PR, t, 2); ri(AM, t, 4); }
    // "queria crescer logo": o amigo fica na ponta dos pés medindo a altura com a mão
    if (t > C5.crescer) { AM.walk = null; AM.y -= 26; AM.olhar = [-1, -0.2]; AM.rostoX = -10; AM.exp = 'feliz'; AM.boca = 'sorriso'; AM.frente = [false, true]; const [hx, hy] = AM.cabeca(); maoEm(AM, 1, hx - 160, hy - 40); maoEm(AM, -1, AM.x - 40, AM.y - 160);
      for (const [Q, , , o] of grupo) if (Q !== AM) { ri(Q, t, o); Q.olhar = [1, -0.3]; } }
    const [dx, dy] = deriva(t, 6);
    cam(st, x0 + 420 + dx, 1330 + dy, 1.2);
    ruaVolta(st, t, { sol, extra: c => { for (const [Q] of grupo) { Q.draw(c, t); const [mx, my] = Q.toWorld(-60, -230); } pedrinha(c, px, py, pr); for (let i = 0; i < 6; i++) pedrinha(c, x0 - 600 + i * 330, 1730 + (i % 2) * 14, i, 0.6); } });
    return;
  }
  // plano aberto: os quatro se afastam contra o sol
  const k = prog(t, C5.longe, c5.fim);
  const grupo = [[GA, 1], [PR, 2], [AM, 4], [BO, 3]].map(([Q, o], i) => { base(Q, 300 + i * 140 + k * 260, 1700 + (i % 2) * 14, t, o); Q.s *= 0.62; anda(Q, t, 5, o); Q.vento = 0.5; return Q; });
  cam(st, 640, 1100, lerp(0.75, 0.7, k));
  ruaVolta(st, t, { sol, extra: c => { for (const Q of grupo) Q.draw(c, t); } });
} }) };

// =============================== CENA 6 — A ESCOLA VAZIA (35,8–49,6) ===============================
const C6 = { corredor: I('6b') - 0.4, fantasma: pal('6b', 8), some: E('6b') - 0.6 };
export const c6 = { inicio: I('6a') - 0.2, fim: I('7a') - 0.4, criar: st => ({ desenhar(t) {
  if (t < C6.corredor) {   // a sala arrumada, carteiras alinhadas, luz entrando
    const k = prog(t, c6.inicio, C6.corredor);
    cam(st, lerp(-100, 1100, easeInOut(k)), 1180, lerp(1.0, 1.15, k));
    salaAula(st, t, { giz: 0, hora: [17, 20], fim: 0.25, carteirasFundo: false, extra: c => { for (let i = 0; i < 7; i++) carteira(c, -500 + i * 320, CHAO, 1, { cadernos: false }); } });
    return;
  }
  // o corredor vazio, e a lembrança deles passando como fantasmas de luz
  const k = prog(t, C6.corredor, c6.fim);
  const a = 0.45 * win(t, C6.fantasma, C6.fantasma + 0.8, C6.some, C6.some + 0.8);
  const x0 = (t - C6.fantasma) * 150;
  const grupo = [[GA, 300, 1700, 1], [PR, 520, 1720, 2], [BO, 740, 1710, 3], [AM, 980, 1730, 4]].map(([Q, x, y, o]) => { base(Q, x + x0, y, t, o); anda(Q, t, 6, o); ri(Q, t, o); Q.alpha = a; Q.semSombra = true; return Q; });
  cam(st, lerp(300, 1000, easeInOut(k)), 1240, lerp(1.0, 1.1, k));
  corredor(st, t, { fim: 0.25, extra: c => { if (a > 0.01) { c.save(); c.globalCompositeOperation = 'screen'; for (const Q of grupo) { const [hx, hy] = Q.cabeca(); glow(c, hx, hy + 150, 260, '#ffd8a0', a * 0.8); } c.restore(); for (const Q of grupo) Q.draw(c, t); } } });
} }) };

// =============================== CENA 7 — NO TELHADO, O SOL INDO EMBORA (49,6–fim) ===============================
const C7 = { ceu: E('7b') + 0.3 };
export const c7 = { inicio: I('7a') - 0.4, fim: T.duracao, criar: st => ({ desenhar(t) {
  const k = prog(t, c7.inicio, C7.ceu), por = prog(t, c7.inicio, T.duracao);
  base(PR, 0, 0, t, 1); sentado(PR, 420, TH.borda - 130, 130); PR.vento = 1.2; PR.olhar = [1, -0.2]; PR.rostoX = 12; PR.palp = 0.2; PR.boca = 'reta'; PR.headTilt = -0.04;
  maoEm(PR, -1, PR.x - 100, TH.borda - 136); maoEm(PR, 1, PR.x + 100, TH.borda - 136);
  if (t > I('7b') + 1.2) { PR.boca = 'sorriso'; PR.sorrisoW = 0.6; PR.palp = 0.3; }
  const [hx, hy] = PR.cabeca();
  let cv = [lerp(hx + 60, 900, easeInOut(k)), lerp(hy + 80, 1000, easeInOut(k)), lerp(2.3, 0.5, easeInOut(k))];
  if (t > C7.ceu) { const v = easeInOut(prog(t, C7.ceu, T.duracao - 0.5)); cv = [900, lerp(1000, 300, v), 0.5]; }
  cam(st, cv[0], cv[1], cv[2]);
  telhado(st, t, { por, extra: c => { rrect(c, -300, TH.borda - 130, 1700, 130, 6, '#d0b4a0', { lw: 5 }); rrect(c, -310, TH.borda - 146, 1720, 22, 5, '#e2c8b4', { lw: 4 }); PR.draw(c, t); solRosto(c, PR, 0.5, 1);
    // folhas e pétalas levadas pelo vento
    const r = rng(9); for (let i = 0; i < 12; i++) { const u = (t * 0.25 + r()) % 1, x = lerp(-600, 2200, u), y = 900 + r() * 900 + Math.sin(t * 2 + i) * 40; c.save(); c.translate(x, y); c.rotate(t * 3 + i); ellipse(c, 0, 0, 14, 6, i % 2 ? '#e8a060' : '#f4d090', { stroke: null }); c.restore(); } } });
} }) };

export { memoria };
