// ANSIEDADE: CADA UM REAGE DE UM JEITO — comédia adulta, seis personagens, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, speedLines, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/ansiedade.js';
import { PISO, RODAPE, CAMA_TOPO, MESA_TOPO, SOFA_TOPO, ESCRIVA_TOPO } from '../../../cenarios/ansiedade.js';
import { insone, semFome, comilao, inquieto, evita, trava, dedos, batuca } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;
const PELE = '#fbf7ef';

// ---------- elenco ----------
const B = insone(), C = semFome(), D = comilao(), TE = inquieto(), N = evita(), O = trava();
const TODOS = [B, C, D, TE, N, O];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombraProj = false; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.palp = 0; P.aperta = 0; P.olhoTam = P.olhoTamBase; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.3, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.3, o); P.olhar = [0, 0]; return P; }
function bracoSo(P, c, t, side) { c.save(); c.translate(P.x, P.y - P.jump + P.bob()); c.rotate(P.lean); c.scale(P.s * P.flip, P.s * (1 - P.squash)); P.desenharBraco(c, side, t); c.restore(); }
function local(P, wx, wy) { const dx = wx - P.x, dy = wy - (P.y - P.jump + P.bob()), ca = Math.cos(P.lean), sa = Math.sin(P.lean); return [(dx * ca + dy * sa) / (P.s * P.flip), (-dx * sa + dy * ca) / (P.s * (1 - P.squash))]; }
function anda(P, x, t, { vel = 8, dir = 1, y = PISO, o = 0, bracos = 1 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  if (bracos) { P.ik(-1, -50 + s * 28, -112); P.ik(1, 50 - s * 28, -112); }
  return P;
}
// sentado de frente (quadril na altura do assento)
function senta(P, x, t, o = 0, quica = 0, y = PISO) {
  base(P, x, y, t, o);
  const q = [Math.abs(Math.sin(t * 26)) * 26 * quica, Math.abs(Math.sin(t * 26 + 1.6)) * 26 * quica * 0.0];
  P.pernas = [{ p: [-58, -q[1]], j: [-56, -150 - q[1] * 0.6] }, { p: [58, -q[0]], j: [56, -150 - q[0] * 0.6] }];
  return P;
}
// deitado de lado na cama (cabeça à esquerda, rosto virado para a câmera)
function deitado(P, X, Y, t, o = 0) {
  base(P, X, Y, t, o); P.lean = -Math.PI / 2; P.semSombra = true; P.semSombraProj = true; P.headTilt = 1.25;
  P.pernas = [{ p: [-16, 0], j: [-18, -80] }, { p: [16, 0], j: [18, -80] }]; P.bracos(0.12, 0.05);
  return P;
}
let TMP = null;
function misturar(st, fnA, fnB, u) {
  if (u <= 0.001) return fnA(); if (u >= 0.999) return fnB();
  fnA(); const cv = st.canvas;
  if (!TMP || TMP.width !== cv.width) { TMP = document.createElement('canvas'); TMP.width = cv.width; TMP.height = cv.height; }
  const x = TMP.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TMP.width, TMP.height); x.drawImage(cv, 0, 0);
  fnB(); const c = st.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - u; c.drawImage(TMP, 0, 0); c.restore();
}
// título na parte de cima (texto pedido no roteiro)
function titulo(st, linhas, a, { y = 230, size = 74 } = {}) {
  if (a <= 0.01) return;
  st.camada(0, c => { const g = c.createLinearGradient(0, 0, 0, y + linhas.length * size + 160); g.addColorStop(0, `rgba(6,4,14,${0.6 * a})`); g.addColorStop(1, 'rgba(6,4,14,0)'); c.fillStyle = g; c.fillRect(0, 0, W, y + linhas.length * size + 160); });
  linhas.forEach((s, i) => { const u = clamp(a * 1.4 - i * 0.18); st.text(s, W / 2, y + i * size * 1.18 + (1 - easeOut(u)) * 30, { size, weight: 800, alpha: u, lw: size * 0.16, stroke: 'rgba(14,10,20,0.9)' }); });
}
function linhasVel(st, a, cor = 'rgba(255,255,255,0.55)', dir = 1) {   // rastro de movimento rápido (tela)
  if (a <= 0.01) return; st.camada(0, c => { const r = rng(17); c.save(); c.globalAlpha = a; for (let i = 0; i < 26; i++) { const y = r() * H, x = r() * W, l = 200 + r() * 500; line(c, [[x, y], [x - dir * l, y]], cor, 3 + r() * 6); } c.restore(); });
}

// ================= personagens em cada cômodo (coordenadas do cômodo) =================
// 0 BETO na cama
const BX = 617, BY = CAMA_TOPO - 62;
function poseBeto(t, { olhos = 1, o = 0 } = {}) {
  deitado(B, BX, BY, t, o); B.s = 1.15;
  B.olhoTam = lerp(0.9, 1.4, olhos); B.pupila = lerp(1, 0.55, olhos); B.olhar = [0.2, -0.9]; B.piscar = olhos < 0.1 ? 1 : pisca(t, 4.1, o);
  B.exp = olhos > 0.5 ? 'preocupado' : 'normal'; B.boca = olhos > 0.5 ? 'reta' : 'sorriso';
  return B;
}
function quartoBeto(c, t, { olhos = 1, extra = null, x0 = -300, x1 = 1400 } = {}) {
  A.camaLado(c, 170, 760); A.despertador(c, 80, 1384, 0.5, 3, 0, t);
  poseBeto(t, { olhos }); luz({ dir: -1, tintaA: 0.07 }); B.draw(c, t); luz({ dir: 1, tintaA: 0.16 });
  A.edredom(c, 390, 770, 110, '#5a7ad0', t, 0);
  extra?.(c);
}
// 1 CLARA na mesa
const CX = 540;
function poseClara(t, { empurra = 0, garfoMexe = 1 } = {}) {
  senta(C, CX, t, 1); C.exp = 'preocupado'; C.boca = 'triste'; C.olhar = [0, 0.8]; C.palp = 0.25;
  C.ik(-1, -70, -84, true); C.ik(1, lerp(40 + Math.sin(t * 3) * 14 * garfoMexe, 20, empurra), lerp(-92, -60, empurra), true); C.frente = [true, true];
  C.maoD = empurra > 0.5 ? null : A.garfo;
  return C;
}
function salaClara(c, t, { empurra = 0, k = 0, o = {} } = {}) {
  A.cadeira(c, CX, '#6a3a1e', 1.0);
  poseClara(t, { empurra }); C.draw(c, t);
  A.mesa(c, 250, 830);
  A.pratoCheio(c, CX + 20 + 130 * easeInOut(empurra), MESA_TOPO - 6, 0.62, t);
  rrect(c, 760, MESA_TOPO - 90, 46, 86, 8, 'rgba(200,230,255,0.6)', { lw: 4 });
}
// 2 DUDU na cozinha
const GX = 760;
function cozinhaDudu(c, t, { abre = 1, pega = 0, faltando = 0, pilha = 0, comendo = 0, o = 0 } = {}) {
  A.geladeira(c, GX, t, abre, { faltando });
  base(D, 470, PISO, t, 2); D.olhar = [1, -0.1]; D.rostoX = 10; D.exp = 'normal'; D.boca = 'aberta';
  if (pega) { const w = Math.sin(t * 14); D.ik(1, 150 + 30 * w, -210 + 20 * w, false); D.ik(-1, -10, -170, true); D.frente = [true, false]; }
  else if (comendo) { D.ik(1, 22, -262 + Math.abs(Math.sin(t * 9)) * 30, true); D.frente = [false, true]; D.maoD = (cc) => A.biscoito(cc, 0, -10, 0.5); D.boca = Math.sin(t * 9) > 0 ? 'aberta' : 'reta'; }
  D.draw(c, t);
  for (let i = 0; i < pilha; i++) { const f = A.PETISCOS[i % 4]; f(c, 470 + (i % 2 ? 24 : -18), PISO - 160 - i * 46, 0.55, (i % 3 - 1) * 0.3); }
}
// 3 TETO no escritório
function escritorioTeto(c, t, { modo = 'anda', x = 540, dir = 1, o = 0 } = {}) {
  A.planta(c, 120, 0.8); A.cadeiraEsc(c, 660, 0.85);
  if (modo === 'anda') { anda(TE, x, t, { vel: 13, dir }); TE.exp = 'preocupado'; TE.boca = 'tremendo'; TE.olhar = [dir, 0.3]; TE.rostoX = 8 * dir; TE.ik(-1, -14, -170, true); TE.ik(1, 14, -170, true); TE.maoD = dedos(PELE, Math.PI * 0.75, 1); TE.maoE = dedos(PELE, Math.PI * 0.75, 1); TE.frente = [true, true]; }
  TE.draw(c, t);
  A.escrivaninha(c, 640, 520, t); A.itensMesa(c, 790, t);
}
// 4 NINA na poltrona
const NX = 450;
function quartoNina(c, t, { capuz = 1, n = 3, vibra = 1, esconde = 0, virado = 0, o = 0 } = {}) {
  A.poltrona(c, NX, '#4a3a6a');
  const k = easeInOut(clamp(esconde * 2));
  if (k < 1) { senta(N, NX, t, 4, 0, PISO + 90 * k); N.capuz = capuz > 0.5; N.exp = 'preocupado'; N.olhar = [1, 0.3]; N.rostoX = 8; N.boca = 'triste'; N.ik(-1, -40, -130, true); N.ik(1, 40, -130, true); N.frente = [true, true]; N.draw(c, t); }
  A.poltronaFrente(c, NX, '#4a3a6a');
  if (esconde >= 0.55) A.montinho(c, NX + 10, SOFA_TOPO + 50, 0.9, t, 1, clamp((esconde - 0.6) * 3));
  if (esconde > 0 && esconde < 0.55) { const u = easeIn(clamp(esconde / 0.55)); c.save(); c.translate(0, lerp(-700, 0, u)); A.montinho(c, NX + 10, SOFA_TOPO + 50, 0.9, t, 1, 0); c.restore(); }
  A.criado(c, 820, 0.9);
  A.celular(c, 820, PISO - 216, 0.42, t, { n, vibra, virado });
}
// 5 SEU OTÁVIO entre as portas
const OX = 540;
function poseOtavio(t, { congela = 0, o = 0 } = {}) {
  const tt = congela > 0.5 ? Math.min(t, 1e9) : t;
  base(O, OX, PISO, t, 5);
  const lado = Math.sin(tt * 2.6), q = 1 - congela;
  O.olhar = [lado * q, -0.2]; O.rostoX = 10 * lado * q; O.headTilt = 0.06 * lado * q; O.exp = 'preocupado'; O.boca = congela > 0.5 ? 'o' : 'tremendo';
  O.ik(-1, -34, -150, true); O.ik(1, 24, -236, true); O.frente = [false, true]; O.maoD = (cc) => circle(cc, 0, 0, 13, PELE, { lw: 3 });
  if (congela > 0.5) { O.piscar = 0; O.olhoTam = 1.2; O.pupila = 0.5; }
  return O;
}
function portasOtavio(c, t, { congela = 0, n = 10, vel = 1, tf = 0 } = {}) {
  poseOtavio(t, { congela }); O.draw(c, t);
  const [hx, hy] = O.cabeca();
  iconesOrbita(c, hx, hy - 30, t, n, vel, congela > 0.5 ? tf : null, 1);
  if (congela > 0) { A.gelo(c, OX, PISO, 1, congela, t); A.carregando(c, hx, hy - 190, 1, t, congela); }
}
// pensamentos que orbitam a cabeça: n ícones; tf = instante congelado
function iconesOrbita(c, hx, hy, t, n, vel = 1, tf = null, esc = 1) {
  const tt = tf ?? t;
  for (let i = 0; i < n; i++) {
    const r0 = 200 + (i % 4) * 70, a = i * 2.39996 + tt * vel * (0.6 + (i % 3) * 0.25) * (i % 2 ? 1 : -1);
    A.icDecisao(c, hx + Math.cos(a) * r0 * 1.2, hy + Math.sin(a) * r0 * 0.6 - 130, (0.55 + (i % 3) * 0.12) * esc, i % 8, clamp(n - i), tt);
  }
}
// células do prédio (estado "do dia a dia" de cada um)
const CEL = [
  (c, t) => { A.comodo(c, A.QUARTO, t); quartoBeto(c, t, { olhos: 1, extra: cc => { const [hx, hy] = B.cabeca(); A.pensamento(cc, hx + 180, hy - 220, 110, 1, A.icConta, { hx: hx + 30, hy: hy - 70, t }); } }); },
  (c, t) => { A.comodo(c, A.JANTAR, t); A.JANTAR.luz(c, t); salaClara(c, t, { empurra: 0 }); },
  (c, t) => { A.comodo(c, A.COZINHA, t); cozinhaDudu(c, t, { abre: 1, comendo: 1, faltando: 4 }); },
  (c, t) => { A.comodo(c, A.ESCRITORIO, t); const v = Math.sin(t * 1.6); escritorioTeto(c, t, { x: 540 + 260 * v, dir: Math.cos(t * 1.6) > 0 ? 1 : -1 }); },
  (c, t) => { A.comodo(c, A.ESCURO, t); quartoNina(c, t, { capuz: 1, n: 4, vibra: 1 }); },
  (c, t) => { A.comodo(c, A.PORTAS, t); portasOtavio(c, t, { n: 12, vel: 1 }); },
];
// cena do prédio inteiro; foco i = célula em destaque (para olhar); acenos etc.
function predioCena(st, t, { celulas = CEL, icones = 0, destaque = -1, aurora = 0 } = {}) {
  { const [x0, x1] = A.faixa(st, 0.3, 1200); st.camada(0.3, c => A.predioFundo(c, t, x0 - 1500, x1 + 1500)); }
  if (aurora > 0) st.camada(0.3, c => { c.save(); c.globalAlpha = aurora; vgrad(c, -2000, 600, 5000, 1400, [[0, 'rgba(255,170,120,0)'], [1, 'rgba(255,170,120,0.55)']]); c.restore(); });
  { const [x0, x1] = A.faixa(st, 0.6, 1400); st.camada(0.6, c => A.predioVizinhos(c, t, x0 - 600, x1 + 600)); }
  st.mundo(c => {
    A.predio(c, t, celulas);
    if (destaque >= 0) { const [cx, cy] = A.celCentro(destaque), w = A.CEL.w * A.CEL.k, h = A.CEL.h * A.CEL.k; glow(c, cx, cy, 340, '#fff2c0', 0.35); rrect(c, cx - w / 2 - 8, cy - h / 2 - 8, w + 16, h + 16, 6, null, { stroke: '#fff2c0', lw: 8 }); }
    if (icones > 0) for (let i = 0; i < 6; i++) {
      const [cx, cy] = A.celCentro(i), a = clamp(icones * 6 - i * 0.6), y = cy - 150 + Math.sin(t * 2 + i) * 6;
      if (a <= 0) continue; c.save(); c.globalAlpha = clamp(a); circle(c, cx + 150, y, 54, 'rgba(255,255,255,0.9)', { lw: 4 });
      if (i === 0) A.sonoBloqueado(c, cx + 150, y, 0.55, 1, t);
      if (i === 1) A.estomago(c, cx + 150, y + 6, 0.32, 0.8, t);
      if (i === 2) A.cerebro(c, cx + 150, y + 4, 0.36, 0.4, t);
      if (i === 3) A.mola(c, cx + 150, y + 36, 0.45, t, 0.6, '#3aa05a');
      if (i === 4) A.icNotif(c, cx + 150, y, 0.8, 0, 1);
      if (i === 5) A.carregando(c, cx + 150, y, 0.9, t, 1);
      c.restore();
    }
  });
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'neutra') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — passadas rápidas pelos cômodos do prédio =================
const ABRE = [0, 0.95, 1.9, 2.85, 3.8, 4.6];
const ORDEM = [0, 1, 2, 3, 4, 5];
shot(0, (st, t, u, a, b) => {
  let i = 0; while (i + 1 < ABRE.length && ABRE[i + 1] <= t) i++;
  const [x1, y1] = A.celCentro(ORDEM[i]), j = Math.min(i + 1, 5), [x2, y2] = A.celCentro(ORDEM[j]);
  const t0 = ABRE[i], t1 = ABRE[j] ?? b, wp = i < 5 ? clamp((t - (t1 - 0.2)) / 0.2) : 0, k = easeInOut(wp);
  const drift = (t - t0) * 14;
  cam(st, lerp(x1, x2, k) + drift, lerp(y1, y2, k) + 10, lerp(2.35, 2.05, Math.sin(k * Math.PI)), shake(t, 0.02 * Math.sin(k * Math.PI)), 0.02 * Math.sin(k * Math.PI) * (i % 2 ? 1 : -1));
  predioCena(st, t);
  linhasVel(st, Math.sin(k * Math.PI) * 0.8, 'rgba(255,255,255,0.4)', x2 > x1 ? 1 : -1);
  titulo(st, ['A ansiedade não é igual', 'para todo mundo.'], sstep(0.25, 0.7, t) * (1 - sstep(b - 0.4, b - 0.05, t)));
}, 'neutra');

// ================= CENA 2 — o insone =================
shot(I('n2') - 0.15, (st, t, u, a, b) => {   // quarto azul às 3h: ele deitado, olhos arregalados para o teto
  cam(st, lerp(640, 520, easeInOut(u)), 1250, lerp(1.28, 1.42, u));
  A.sala(st, t, A.QUARTO, { desf: 1, extra: c => quartoBeto(c, t, { olhos: 1 }) });
}, 'noite');
const FECHA = pal('n3', 3), ABRE_OLHO = pal('n3', 6);
shot(I('n3') - 0.1, (st, t, u, a, b) => {   // de cima: fecha os olhos... e eles se abrem de novo
  const pop = impulse(t, ABRE_OLHO, 0.05, 0.3), aberto = t < FECHA ? 1 : t < ABRE_OLHO ? 0 : 1;
  cam(st, 540, 1020, lerp(1.9, 2.15, u), shake(t, 0.05 * pop), lerp(-0.04, 0.03, u));
  st.mundo(c => {
    A.lencolCima(c, -400, 1500, 0, 2200); A.travesseiroCima(c, 540, 1000);
    base(B, 540, 1310, t, 0); B.semPernas = true; B.semSombraProj = true; B.semSombra = true;
    B.olhoTam = aberto ? 1.25 + 0.25 * pop : 1; B.pupila = aberto ? 0.5 : 1; B.piscar = aberto ? 0 : 1; B.exp = aberto ? 'choque' : 'normal'; B.boca = aberto ? 'o' : 'sorriso'; B.olhar = [0, 0];
    B.ik(-1, -92, -150); B.ik(1, 92, -150);
    B.draw(c, t); A.edredomCima(c, 540, 1110, 230, t); bracoSo(B, c, t, -1); bracoSo(B, c, t, 1);
    if (!aberto && t > FECHA + 0.2) for (let k = 0; k < 3; k++) { const v = ((t - FECHA) * 0.8 + k / 3) % 1; c.save(); c.globalAlpha = (1 - v) * 0.8; const zx = 680 + v * 120, zy = 880 - v * 160, zs = 16 + k * 4; line(c, [[zx - zs, zy - zs], [zx + zs, zy - zs], [zx - zs, zy + zs], [zx + zs, zy + zs]], '#e8f0ff', 6); c.restore(); }
    if (pop > 0.05) for (let k = 0; k < 8; k++) { const ang = k / 8 * TAU; c.save(); c.globalAlpha = pop; line(c, [[540 + Math.cos(ang) * 170, 990 + Math.sin(ang) * 150], [540 + Math.cos(ang) * 240, 990 + Math.sin(ang) * 210]], '#ffffff', 8); c.restore(); }
  });
  st.camada(0, c => { const g = c.createRadialGradient(W * 0.75, H * 0.2, 50, W * 0.75, H * 0.2, 900); g.addColorStop(0, 'rgba(190,210,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
}, 'cima');
// balões que se multiplicam: [t, x, y, r, conteúdo]
const BAL = (() => { const r = rng(31), out = [[pal('n3', 15), 760, 900, 150, 0], [pal('n3', 19), 330, 760, 130, 6], [pal('n3', 21), 620, 620, 140, 1], [pal('n3', 22), 900, 600, 130, 2]];
  for (let i = 0; i < 22; i++) out.push([lerp(pal('n3', 22) + 0.2, E('n3') + 0.2, i / 21), 80 + r() * 940, 380 + r() * 820, 60 + r() * 60, (i % 6)]); return out; })();
function icCal(c, r, t) { vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#fff0d8'], [1, '#f4c890']]); for (let k = 2; k >= 0; k--) { const v = ((t * 1.6) + k / 3) % 1; c.save(); c.translate(-k * 6, -k * 6 - (k === 0 ? v * 20 : 0)); c.rotate(k === 0 ? -v * 0.5 : 0); A.icNotif(c, 0, 0, r / 70, 2, k === 0 ? 1 - v * 0.5 : 1, 0); c.restore(); } }
const CONT = [...A.PENSAS, icCal];
const PERTO = (() => { const r = rng(44), out = []; for (let i = 0; i < 9; i++) { const ang = -2.9 + i * 0.36 + r() * 0.1, d = 230 + (i % 3) * 70; out.push([lerp(pal('n3', 21), E('n3') - 0.1, i / 8), Math.cos(ang) * d * 1.1 + 100, Math.sin(ang) * d - 60, 70 + r() * 30, [1, 2, 3, 4, 5, 0, 6, 1, 2][i]]); } return out; })();
function baloesPerto(c, t, hx, hy) { PERTO.forEach(([t0, dx, dy, r, k], i) => { const a = clamp((t - t0) / 0.25); A.pensamento(c, hx + dx, hy + dy, r, a, (cc, rr) => CONT[k](cc, rr, t), { hx: hx + 30, hy: hy - 60, t }); }); }
function baloes(c, t, hx, hy, ate = 99, esc = 1) {
  BAL.forEach(([t0, x, y, r, k], i) => { if (i >= ate) return; const a = clamp((t - t0) / 0.3); A.pensamento(c, x, y, r * esc, a, (cc, rr) => CONT[k](cc, rr, t), i < 4 ? { hx, hy, t } : { t }); });
}
shot(pal('n3', 14) - 0.05, (st, t, u, a, b) => {   // ângulo mais perto pelo lado da janela: as vergonhas
  poseBeto(t); const [hx, hy] = B.cabeca();
  cam(st, lerp(640, 600, u), lerp(1060, 1100, u), lerp(1.7, 1.6, u), [0, 0], 0.03);
  A.sala(st, t, A.QUARTO, { desf: 1.2, extra: c => quartoBeto(c, t, { olhos: 1, extra: cc => { B.exp = 'preocupado'; B.vermelho = 0.4 * sstep(a, a + 0.6, t); baloes(cc, t, hx + 40, hy - 70, 3); } }) });
}, 'noite');
shot(pal('n3', 9) - 0.05, (st, t, u, a, b) => {   // as lembranças começam a pipocar
  cam(st, lerp(560, 600, u), lerp(1180, 1120, u), lerp(1.3, 1.22, u));
  A.sala(st, t, A.QUARTO, { desf: 1, extra: c => quartoBeto(c, t, { olhos: 1, extra: cc => { const [hx, hy] = B.cabeca(); B.exp = 'preocupado'; baloes(cc, t, hx + 40, hy - 70, 2); } }) });
}, 'noite');
shot(pal('n3', 21) - 0.05, (st, t, u, a, b) => {   // close: problemas imaginados aparecendo em volta
  poseBeto(t); const [hx, hy] = B.cabeca();
  cam(st, hx + 110, hy - 200, lerp(1.6, 1.8, u), shake(t, 0.015), lerp(0, -0.04, u));
  A.sala(st, t, A.QUARTO, { desf: 1.6, extra: c => quartoBeto(c, t, { olhos: 1, extra: cc => { B.suor = 1; baloesPerto(cc, t, hx, hy); } }) });
}, 'noite');
shot(pal('n3', 24), (st, t, u, a, b) => {   // abre: o quarto lotado de balões, a sirene do alerta ligada, o sono bloqueado
  poseBeto(t); const [hx, hy] = B.cabeca();
  cam(st, 560, lerp(1050, 1000, u), lerp(1.3, 1.05, easeOut(u)));
  A.sala(st, t, A.QUARTO, { desf: 0.8, extra: c => quartoBeto(c, t, { olhos: 1, extra: cc => { baloes(cc, t, hx + 40, hy - 70); A.sirene(cc, hx - 10, hy - 110, 0.7, t, sstep(a + 0.1, a + 0.4, t)); A.sonoBloqueado(cc, 380, 860, 0.9, sstep(a + 0.4, a + 0.8, t), t); } }) });
}, 'noite');

// ================= CENA 2b — a que perde a fome =================
shot(E('n3') + 0.15, (st, t, u, a, b) => {   // jantar quente: prato cheio, ela só mexe a comida
  cam(st, lerp(660, 560, easeInOut(u)), 1350, lerp(1.45, 1.6, u));
  A.sala(st, t, A.JANTAR, { desf: 1, extra: c => { A.JANTAR.luz(c, t); salaClara(c, t); } });
}, 'jantar');
shot(pal('n4', 4) - 0.05, (st, t, u, a, b) => {   // close do prato: o garfo empurra o brócolis de um lado para o outro e desiste
  const px = CX + 20, py = MESA_TOPO - 6, w = Math.sin(t * 4);
  cam(st, px, py - 40, lerp(3.3, 3.6, u), [0, 0], lerp(0.02, -0.02, u));
  A.sala(st, t, A.JANTAR, { desf: 2, extra: c => { A.JANTAR.luz(c, t); A.mesa(c, 250, 830); A.pratoCheio(c, px, py, 0.62, t); const fy = py - 40 + (t > b - 0.5 ? easeIn(prog(t, b - 0.5, b - 0.2)) * 30 : 0); c.save(); c.translate(px - 20 + w * 40, fy); c.rotate(-0.5 + (t > b - 0.5 ? 0.8 : 0)); A.garfo(c, 1); c.restore(); } });
}, 'jantar');
const FECHAR = pal('n5', 3);
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // raio-x na barriga: o estômago se fecha
  const k = easeInOut(prog(t, FECHAR - 0.2, FECHAR + 0.5));
  poseClara(t, { garfoMexe: 0 }); const [bx, by] = C.toWorld(0, -176);
  cam(st, 540, lerp(1400, 1420, u), lerp(2.05, 2.2, u));
  A.sala(st, t, A.JANTAR, { desf: 1.4, extra: c => { A.JANTAR.luz(c, t); salaClara(c, t);
    poseClara(t, { garfoMexe: 0 }); C.exp = 'preocupado'; C.boca = 'triste';
    const ra = 78 * easeBack(prog(t, a + 0.1, a + 0.4)); if (ra > 1) { c.save(); circle(c, bx, by, ra + 8, '#1a3a54', { lw: 6 }); c.beginPath(); c.arc(bx, by, ra, 0, TAU); c.clip(); vgrad(c, bx - ra, by - ra, 2 * ra, 2 * ra, [[0, '#2a5a7a'], [1, '#14304a']]); A.estomago(c, bx, by, 0.42, k, t); c.restore(); }
  } });
}, 'jantar');
shot(pal('n5', 6) - 0.05, (st, t, u, a, b) => {   // inserção gráfica: estresse (raios) apertando o estômago, digestão travada
  const k = 0.6 + 0.4 * sstep(a, a + 0.6, t);
  cam(st, 540, 960, lerp(1, 1.08, u));
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#3a1a2a'], [1, '#7a3a3a']]); glow(c, 540, 960, 700, '#ffb070', 0.3); });
  st.mundo(c => {
    A.estomago(c, 540, 1000, 2.6, k, t);
    for (let i = 0; i < 3; i++) { const x = 220 + i * 320, y = 520 + (i % 2) * 60, v = clamp((t - a - i * 0.25) / 0.4); if (v <= 0) continue; c.save(); c.globalAlpha = v;
      for (const [cx, cy, r] of [[-40, 0, 50], [10, -20, 60], [60, 6, 44]]) circle(c, x + cx, y + cy, r, '#4a4a5a', { stroke: null });
      if (Math.sin(t * 9 + i * 2) > -0.3) poly(c, [[x, y + 40], [x - 30, y + 140], [x + 4, y + 130], [x - 16, y + 230], [x + 40, y + 110], [x + 8, y + 116], [x + 24, y + 40]], '#ffd84a', { lw: 4 }); c.restore(); }
    // setinha da digestão parando
    const pr = clamp((t - a) / (b - a)); c.save(); c.globalAlpha = 0.9; for (let i = 0; i < 5; i++) { const v = ((t * (1.2 - pr)) + i / 5) % 1, ang = -2.2 + v * 3; circle(c, 540 + Math.cos(ang) * 150, 1040 + Math.sin(ang) * 120, 12, '#fff2c0', { lw: 3 }); } c.restore();
  });
}, 'insert');
shot(pal('n5', 12) - 0.05, (st, t, u, a, b) => {   // "diminuir o apetite": empurra o prato, o medidor de fome esvazia
  const emp = easeInOut(prog(t, a + 0.3, a + 1.0));
  cam(st, lerp(560, 600, u), 1360, lerp(1.6, 1.5, u));
  A.sala(st, t, A.JANTAR, { desf: 1, extra: c => { A.JANTAR.luz(c, t); salaClara(c, t, { empurra: emp });
    const [hx, hy] = C.cabeca(), mx = hx + 190, my = hy - 60, nv = lerp(1, 0.1, easeInOut(prog(t, a + 0.2, b - 0.2)));
    c.save(); c.globalAlpha = sstep(a, a + 0.3, t); rrect(c, mx - 34, my - 110, 68, 220, 20, '#fbf8f0', { lw: 5 }); rrect(c, mx - 22, my + 98 - 196 * nv, 44, 196 * nv, 12, mix('#e2473a', '#3ad06a', nv), { stroke: null });
    c.save(); c.translate(mx, my - 150); line(c, [[-14, -30], [-14, 30]], '#9aa0aa', 7); for (let q = -1; q <= 1; q++) line(c, [[-14 + q * 6, -30], [-14 + q * 6, -46]], '#9aa0aa', 4); shape(c, cc => { cc.moveTo(14, 30); cc.lineTo(14, -46); cc.quadraticCurveTo(30, -20, 14, 0); }, '#9aa0aa', { lw: 3 }); c.restore(); c.restore(); } });
}, 'jantar');

// ================= CENA 3 — o que come toda hora =================
const ABRE_G = pal('n6', 3);
shot(I('n6') - 0.25, (st, t, u, a, b) => {   // cozinha escura: a geladeira abre e a luz fria invade
  const ab = easeOut(prog(t, ABRE_G - 0.1, ABRE_G + 0.3)), x = t < ABRE_G - 0.4 ? lerp(300, 470, prog(t, a, ABRE_G - 0.4)) : 470;
  cam(st, lerp(560, 620, u), 1330, lerp(1.45, 1.6, u), shake(t, impulse(t, ABRE_G, 0.02, 0.3) * 0.5));
  A.sala(st, t, A.COZINHA, { desf: 1, extra: c => { A.geladeira(c, GX, t, ab);
    if (t < ABRE_G - 0.4) { anda(D, x, t, { vel: 7 }); D.olhar = [1, 0]; D.rostoX = 10; } else { base(D, 470, PISO, t, 2); D.olhar = [1, -0.1]; D.rostoX = 10; D.exp = ab > 0.5 ? 'feliz' : 'normal'; D.boca = 'aberta'; D.olhoTam = 1.1; D.ik(1, 150, -220, false); }
    D.draw(c, t); } });
  st.overlay('#000', 0.35 * (1 - prog(t, ABRE_G - 0.1, ABRE_G + 0.2)));
}, 'cozinha');
shot(pal('n6', 5) - 0.05, (st, t, u, a, b) => {   // pega um petisco atrás do outro (cortes rápidos de câmera)
  const n = Math.floor((t - a) / 0.32), sub = n % 3;
  const cx = [560, 600, 520][sub], zz = [2.1, 2.5, 1.9][sub];
  cam(st, cx, 1340 - sub * 20, zz, shake(t, 0.02), [0.03, -0.04, 0.02][sub]);
  A.sala(st, t, A.COZINHA, { desf: 1.4, extra: c => cozinhaDudu(c, t, { abre: 1, pega: 1, faltando: Math.min(9, n + 1), pilha: Math.min(7, n + 1) }) });
}, 'cozinha');
shot(pal('n6', 8) - 0.05, (st, t, u, a, b) => {   // sai com a montanha de petiscos rumo ao sofá
  const x = lerp(460, 200, easeIn(u));
  cam(st, x + 60, 1320, 1.55, shake(t, 0.01));
  A.sala(st, t, A.COZINHA, { desf: 1, extra: c => { A.geladeira(c, GX, t, 1 - u, { faltando: 9 });
    anda(D, x, t, { vel: 12, dir: -1, bracos: 0 }); D.ik(-1, -20, -190, true); D.ik(1, 20, -190, true); D.frente = [true, true]; D.olhar = [-1, 0]; D.rostoX = -10; D.exp = 'feliz'; D.boca = 'sorriso'; D.draw(c, t);
    for (let i = 0; i < 8; i++) { const f = A.PETISCOS[i % 4]; f(c, x + (i % 2 ? 22 : -20) + Math.sin(t * 12 + i) * 6, PISO - 170 - i * 44 + D.bob(), 0.55, (i % 3 - 1) * 0.3 + Math.sin(t * 9 + i) * 0.1); } } });
  linhasVel(st, 0.35, 'rgba(255,255,255,0.3)', -1);
}, 'cozinha');
// sofá + TV
const SX = 400, TVX = 900;
function salaDudu(c, t, { comendo = 1, nuvem = 1, brilho = 0, olhoTV = 1 } = {}) {
  A.sofa(c, SX, '#7a3a4a', 600);
  senta(D, SX, t, 2); D.olhar = [olhoTV, -0.1]; D.rostoX = 10 * olhoTV; D.exp = brilho > 0.5 ? 'feliz' : 'preocupado'; D.boca = 'reta';
  const mord = comendo ? Math.max(0, Math.sin(t * 7)) : 0;
  D.ik(1, 24, lerp(-190, -262, mord), true); D.frente = [true, true]; D.ik(-1, -50, -150, true); D.maoD = (cc) => A.biscoito(cc, 0, -12, 0.42);
  if (mord > 0.7) D.boca = 'aberta';
  D.draw(c, t);
  A.salgadinho(c, SX - 70, SOFA_TOPO - 20, 0.7, -0.2); A.rosquinha(c, SX + 180, SOFA_TOPO - 10, 0.6, 0.3); A.sorvete(c, SX - 200, SOFA_TOPO - 10, 0.6, 0.1);
  A.sofaFrente(c, SX, '#7a3a4a', 600);
  A.tv(c, TVX, PISO, t, 0.8);
  const [hx, hy] = D.cabeca();
  if (nuvem > 0.01) A.pensamento(c, hx + 40, hy - 250, 120 * (0.4 + 0.6 * nuvem), nuvem, A.icFuturo, { hx: hx + 20, hy: hy - 80, t });
  if (brilho > 0.01) A.cerebro(c, hx - 10, hy - 260, 0.75, brilho, t);
}
shot(I('n7') - 0.1, (st, t, u, a, b) => {   // no sofá diante da TV, comendo com cara de preocupado
  cam(st, lerp(480, 560, easeInOut(u)), 1250, lerp(1.35, 1.45, u));
  A.sala(st, t, A.SALA, { desf: 1, extra: c => salaDudu(c, t, { nuvem: 1 }) });
}, 'tv');
const RECOMP = pal('n7', 6), TEMPOR = pal('n7', 9);
shot(pal('n7', 4) - 0.05, (st, t, u, a, b) => {   // close: mordida → o cérebro acende (conforto e recompensa), a nuvem encolhe
  const br = easeOut(prog(t, RECOMP - 0.2, RECOMP + 0.4));
  senta(D, SX, t, 2); const [hx, hy] = D.cabeca();
  cam(st, hx + 20, hy - 120, lerp(2.0, 2.15, u));
  A.sala(st, t, A.SALA, { desf: 1.6, extra: c => salaDudu(c, t, { nuvem: 1 - br, brilho: br, olhoTV: lerp(1, 0, br) }) });
}, 'tv');
shot(TEMPOR - 0.05, (st, t, u, a, b) => {   // ...temporária: o brilho apaga, a nuvem volta, ele pega outro
  const br = 1 - easeInOut(prog(t, a + 0.6, b - 0.3)), nv = 1 - br;
  cam(st, lerp(520, 470, u), 1230, lerp(1.5, 1.4, u));
  A.sala(st, t, A.SALA, { desf: 1, extra: c => salaDudu(c, t, { nuvem: nv, brilho: br }) });
}, 'tv');

// ================= CENA 4 — o inquieto =================
function tetoSentado(c, t, { quica = 1, batu = 1, roer = 0, olhar = [0, 0.6], tens = 0 } = {}) {
  A.planta(c, 120, 0.8); A.cadeiraEsc(c, 560, 0.85);
  senta(TE, 560, t, 3, quica); TE.exp = 'preocupado'; TE.boca = roer ? 'reta' : 'tremendo'; TE.olhar = olhar;
  if (roer) { TE.ik(1, 14, -262, true); TE.frente = [false, true]; TE.maoD = dedos(PELE, Math.PI * 1.1, 1, 30); TE.ik(-1, -60, -124, true); TE.maoE = batu ? batuca(PELE) : null; }
  else { TE.ik(-1, -70, -124, true); TE.ik(1, 70, -124, true); TE.maoE = batu ? batuca(PELE) : null; TE.maoD = batu ? batuca(PELE) : null; TE.frente = [true, true]; }
  TE.draw(c, t);
  A.escrivaninha(c, 600, 560, t); A.itensMesa(c, 790, t);
  const [hx, hy] = TE.cabeca();
  if (tens > 0) { A.tensao(c, hx, hy - 30, 1, t, tens, '#ffffff'); for (const sd of [-1, 1]) { const [sx, sy] = TE.toWorld(sd * 56, -226); A.mola(c, sx, sy, 0.4, t, 0.5, '#f4f0e0'); } }
}
shot(I('n8') - 0.2, (st, t, u, a, b) => {   // debaixo da mesa: a perna quicando sem parar
  cam(st, lerp(600, 570, u), lerp(1560, 1530, u), lerp(2.7, 2.5, u), shake(t, 0.008));
  A.sala(st, t, A.ESCRITORIO, { desf: 1.8, extra: c => tetoSentado(c, t, { quica: 1, batu: 1 }) });
}, 'escrit');
const LEVANTA = pal('n8', 5);
shot(LEVANTA - 0.15, (st, t, u, a, b) => {   // levanta num pulo
  const j = Math.sin(prog(t, a + 0.05, a + 0.55) * Math.PI);
  cam(st, 560, lerp(1300, 1260, u), lerp(1.55, 1.45, u), shake(t, impulse(t, a + 0.1, 0.05, 0.2)));
  A.sala(st, t, A.ESCRITORIO, { desf: 1, extra: c => { A.planta(c, 120, 0.8); A.cadeiraEsc(c, 680 + 60 * easeOut(prog(t, a, a + 0.4)), 0.85);
    base(TE, 560, PISO, t, 3); TE.jump = j * 120; TE.exp = 'choque'; TE.boca = 'o'; TE.ik(-1, -80, -330, false); TE.ik(1, 80, -330, false); if (j > 0.2) TE.pernas = [{ p: [-50, -30], j: [-60, -90] }, { p: [50, -30], j: [60, -90] }];
    TE.draw(c, t); A.escrivaninha(c, 600, 560, t); A.itensMesa(c, 790, t); } });
}, 'escrit');
shot(I('n9') - 0.05, (st, t, u, a, b) => {   // anda de um lado para o outro — a câmera segue o vaivém
  const per = 1.1, f = ((t - a) / per) % 2, ida = f < 1, v = ida ? f : 2 - f, x = lerp(200, 900, easeInOut(v)), dir = ida ? 1 : -1;
  cam(st, lerp(st.cam.x || 540, x, 1) * 0 + x, 1300, 1.7, shake(t, 0.01), dir * 0.02);
  A.sala(st, t, A.ESCRITORIO, { desf: 1.2, extra: c => { A.planta(c, 120, 0.8); A.cadeiraEsc(c, 680, 0.85); A.escrivaninha(c, 600, 560, t); A.itensMesa(c, 790, t);
    anda(TE, x, t, { vel: 14, dir }); TE.exp = 'preocupado'; TE.boca = 'tremendo'; TE.olhar = [dir, 0.3]; TE.rostoX = 8 * dir; TE.ik(-1, -14, -170, true); TE.ik(1, 14, -170, true); TE.frente = [true, true]; TE.maoD = dedos(PELE, Math.PI * 0.75, 1); TE.maoE = dedos(PELE, Math.PI * 0.75, 1);
    TE.draw(c, t); } });
  linhasVel(st, 0.18, 'rgba(255,240,200,0.3)');
}, 'escrit');
shot(pal('n9', 7) - 0.05, (st, t, u, a, b) => {   // close nas mãos: torce, estala, mexe os dedos
  base(TE, 540, PISO, t, 3); const w = Math.sin(t * 10);
  TE.ik(-1, -16 + w * 10, -160 + w * 8, true); TE.ik(1, 16 - w * 10, -160 - w * 8, true); TE.frente = [true, true]; TE.maoD = dedos(PELE, Math.PI * 0.6, 1.6, 28); TE.maoE = dedos(PELE, Math.PI * 0.6, 1.6, 26); TE.exp = 'preocupado'; TE.boca = 'tremendo';
  const [mx, my] = TE.toWorld(0, -160);
  cam(st, mx, my - 20, lerp(3.4, 3.7, u), shake(t, 0.01), lerp(-0.03, 0.03, u));
  A.sala(st, t, A.ESCRITORIO, { desf: 2.2, extra: c => { TE.draw(c, t); A.tensao(c, mx, my - 40, 0.6, t, 0.8); } });
}, 'escrit');
shot(pal('n9', 9) + 0.05, (st, t, u, a, b) => {   // rói as unhas, olho no relógio
  base(TE, 540, PISO, t, 3); TE.ik(1, 14, -262, true); TE.frente = [false, true]; TE.maoD = dedos(PELE, Math.PI * 1.1, 1, 34); TE.ik(-1, -30, -150, true);
  TE.exp = 'preocupado'; TE.olhar = [0.6, -0.8]; TE.rostoX = 6; TE.boca = 'reta'; TE.tremor = 0.4;
  const [hx, hy] = TE.cabeca();
  cam(st, hx + 10, hy + 10, lerp(2.9, 3.1, u), shake(t, 0.006));
  A.sala(st, t, A.ESCRITORIO, { desf: 2, extra: c => TE.draw(c, t) });
}, 'escrit');
shot(pal('n9', 11) - 0.05, (st, t, u, a, b) => {   // senta de novo: perna quicando, dedos batucando, ombros de mola
  cam(st, lerp(560, 590, u), lerp(1330, 1300, u), lerp(1.75, 1.85, u), shake(t, 0.008));
  A.sala(st, t, A.ESCRITORIO, { desf: 1.2, extra: c => tetoSentado(c, t, { quica: 1, batu: 1, tens: sstep(a, a + 0.3, t), olhar: [Math.sin(t * 5), 0.2] }) });
}, 'escrit');
shot(pal('n9', 14) - 0.05, (st, t, u, a, b) => {   // "fazer alguma coisa o tempo inteiro": arruma tudo numa velocidade absurda
  const n = Math.floor((t - a) / 0.28), r = rng(n + 3);
  cam(st, 560 + (r() - 0.5) * 120, 1320 + (r() - 0.5) * 60, 1.6 + r() * 0.35, shake(t, 0.02), (r() - 0.5) * 0.06);
  A.sala(st, t, A.ESCRITORIO, { desf: 1.2, extra: c => { A.planta(c, 120 + (n % 2) * 60, 0.8); A.cadeiraEsc(c, 680, 0.85); A.escrivaninha(c, 600, 560, t);
    const xs = [400, 700, 560, 300, 820], x = xs[n % 5];
    base(TE, x, PISO, t, 3); TE.exp = 'choque'; TE.boca = 'aberta'; TE.olhar = [r() - 0.5, 0.5];
    const w = Math.sin(t * 30); TE.ik(-1, -70 + w * 20, -150 - w * 40, true); TE.ik(1, 70 - w * 20, -180 + w * 40, true); TE.frente = [true, true]; TE.lean = Math.sin(t * 16) * 0.08;
    TE.draw(c, t);
    // objetos voando de lugar
    for (let i = 0; i < 5; i++) { const ox = 360 + i * 100 + Math.sin(n * 1.7 + i) * 40, oy = ESCRIVA_TOPO - 30 - Math.abs(Math.sin(t * 9 + i)) * 60; rrect(c, ox - 24, oy - 18, 48, 36, 4, ['#f8f6f0', '#e2473a', '#f4c430', '#2f6ad8', '#3aa070'][i], { lw: 3 }, Math.sin(t * 7 + i) * 0.5); }
    A.tensao(c, x, PISO - 330, 1, t, 1); } });
  linhasVel(st, 0.3, 'rgba(255,240,200,0.35)', n % 2 ? 1 : -1);
}, 'escrit');

// ================= CENA 5 — a que some =================
shot(I('n10') - 0.25, (st, t, u, a, b) => {   // quarto escuro: o celular vibra sem parar, ela só olha
  const n = Math.min(5, 1 + Math.floor((t - a) / 0.35));
  cam(st, lerp(640, 600, u), 1330, lerp(1.4, 1.5, u));
  A.sala(st, t, A.ESCURO, { desf: 1, extra: c => quartoNina(c, t, { capuz: 0, n, vibra: 1 }) });
}, 'escuro');
shot(pal('n10', 3), (st, t, u, a, b) => {   // "desaparece": puxa o capuz e afunda na poltrona
  const k = prog(t, a + 0.1, b - 0.1);
  senta(N, NX, t, 4); const [hx, hy] = N.cabeca();
  cam(st, hx + 40, hy + 40 + 40 * k, lerp(2.4, 2.6, u));
  A.sala(st, t, A.ESCURO, { desf: 1.6, extra: c => { A.poltrona(c, NX, '#4a3a6a'); senta(N, NX, t, 4, 0, PISO + 60 * easeInOut(k)); N.capuz = k > 0.3; N.exp = 'preocupado'; N.boca = 'triste'; N.olhar = [0.8, 0.6]; N.rostoX = 6;
    if (k < 0.35) { N.ik(-1, -70, -360, false); N.ik(1, 70, -360, false); } else { N.ik(-1, -40, -130, true); N.ik(1, 40, -130, true); N.frente = [true, true]; }
    N.draw(c, t); A.poltronaFrente(c, NX, '#4a3a6a'); } });
}, 'escuro');
const NT = [pal('n10', 6), pal('n10', 7), pal('n10', 9)];
shot(pal('n10', 5) - 0.05, (st, t, u, a, b) => {   // close no celular: mensagens, convites, ligações
  cam(st, 820, PISO - 290, lerp(2.6, 2.9, u), shake(t, 0.01));
  A.sala(st, t, A.ESCURO, { desf: 2, extra: c => { A.criado(c, 820, 0.9); A.celular(c, 820, PISO - 216, 0.42, t, { n: 5, vibra: 1 });
    [[0, 690, 1200], [2, 950, 1170], [1, 820, 1080]].forEach(([tp, x, y], i) => { const v = easeBack(clamp((t - NT[i]) / 0.3)); if (v > 0) A.icNotif(c, x, y - 20 * Math.sin(t * 3 + i), 0.9 * v, tp, 1); }); } });
}, 'escuro');
const MONST = [[0, 220, 1100], [2, 860, 1000], [1, 560, 860], [3, 150, 820], [0, 980, 760]];
shot(I('n11') - 0.1, (st, t, u, a, b) => {   // as notificações viram monstros e se aproximam (lento, sombrio)
  const m = easeInOut(prog(t, a + 0.2, a + 1.6));
  cam(st, lerp(540, 500, u), lerp(1180, 1220, u), lerp(1.15, 1.35, easeInOut(u)));
  A.sala(st, t, A.ESCURO, { desf: 1.2, extra: c => { quartoNina(c, t, { capuz: 1, n: 5, vibra: 1 });
    MONST.forEach(([tp, x, y], i) => { const g = easeInOut(prog(t, a + 0.3 + i * 0.15, b)), px = lerp(820, x, easeOut(clamp(m * 1.5 - i * 0.1))), py = lerp(1300, y + 200 * g, easeOut(clamp(m * 1.5 - i * 0.1))); A.monstroNotif(c, px, py, lerp(0.3, 0.95 + i * 0.08, g), tp, m, t, i); });
    senta(N, NX, t, 4); N.capuz = true; N.exp = 'medo'; N.boca = 'tremendo'; N.olhar = [0.5, -0.6]; N.tremor = 0.6; N.pupila = 0.6; } });
  st.overlay('#1a0420', 0.25 * u);
}, 'escuro');
shot(pal('n11', 6) - 0.05, (st, t, u, a, b) => {   // "fugir": vira o celular e some debaixo do cobertor; os monstros murcham
  const vira = easeInOut(prog(t, a, a + 0.4)), esc = prog(t, a + 0.35, a + 1.6), some = easeInOut(prog(t, a + 1.0, b - 0.3));
  cam(st, lerp(560, 520, u), 1300, lerp(1.45, 1.3, easeInOut(u)));
  A.sala(st, t, A.ESCURO, { desf: 1, extra: c => {
    MONST.forEach(([tp, x, y], i) => { c.save(); c.globalAlpha = 1 - some; A.monstroNotif(c, lerp(x, 820, some), y + 200 - some * 100, lerp(1.0, 0.2, some), tp, 1 - some * 0.6, t, i); c.restore(); });
    quartoNina(c, t, { capuz: 1, n: 5, vibra: 1 - vira, virado: vira, esconde: esc }); } });
}, 'escuro');

// ================= CENA 6 — o que trava =================
shot(I('n12') - 0.3, (st, t, u, a, b) => {   // diante de duas portas: pensamentos se multiplicam sobre a cabeça
  const n = Math.floor(lerp(1, 16, prog(t, a + 0.2, b)));
  cam(st, 540, lerp(1150, 1200, u), lerp(1.12, 1.25, easeInOut(u)));
  A.sala(st, t, A.PORTAS, { desf: 0.8, extra: c => portasOtavio(c, t, { n, vel: 1.2 }) });
}, 'portas');
const TRAVA = pal('n12', 7);
shot(pal('n12', 5) - 0.05, (st, t, u, a, b) => {   // close: dezenas de opções girando… e ele TRAVA
  const cg = sstep(TRAVA - 0.1, TRAVA + 0.3, t);
  poseOtavio(t); const [hx, hy] = O.cabeca();
  cam(st, hx, hy - 60, lerp(1.9, 2.15, u), shake(t, 0.01 * (1 - cg)), lerp(0.03, -0.02, u));
  A.sala(st, t, A.PORTAS, { desf: 1.6, extra: c => { poseOtavio(t, { congela: cg }); O.draw(c, t); iconesOrbita(c, hx, hy - 30, t, 30, 1.8, cg > 0.5 ? TRAVA : null, 0.9); A.gelo(c, OX, PISO, 1, cg, t); A.carregando(c, hx, hy - 170, 0.9, t, cg); } });
  st.overlay('#9ad8ff', 0.12 * cg);
}, 'portas');
shot(pal('n12', 9) - 0.05, (st, t, u, a, b) => {   // plano aberto lento: parado entre as portas, tudo suspenso no ar
  cam(st, 540, lerp(1160, 1120, u), lerp(1.3, 1.08, easeOut(u)));
  A.sala(st, t, A.PORTAS, { desf: 0.8, extra: c => portasOtavio(c, t, { congela: 1, n: 30, tf: TRAVA }) });
  st.overlay('#9ad8ff', 0.12);
}, 'portas');

// ================= CENA 7 — todos juntos; a câmera se afasta =================
shot(I('n13') - 0.3, (st, t, u, a, b) => {
  const [cx, cy] = A.celCentro(5), k = easeInOut(prog(t, a, pal('n13', 8)));
  cam(st, lerp(cx, 540, k), lerp(cy, 960, k), lerp(2.35, 0.95, k));
  predioCena(st, t);
}, 'neutra');
shot(pal('n13', 12) - 0.05, (st, t, u, a, b) => {   // "mas o corpo e a mente...": passeia andar por andar, cada um ganha seu ícone
  const k = easeInOut(u);
  cam(st, lerp(420, 660, k), lerp(560, 1360, k), lerp(1.5, 1.35, k), [0, 0], lerp(-0.02, 0.02, k));
  predioCena(st, t, { icones: prog(t, a + 0.2, b - 1.0) });
}, 'neutra');
shot(E('n13') + 0.1, (st, t, u, a, b) => {   // "E você?": cada janela se acende em sequência; o céu clareia
  const q = pal('n14', 2), seq = Math.floor((t - q) / 0.45);
  cam(st, 540, lerp(960, 900, easeInOut(u)), lerp(0.95, 0.82, easeInOut(u)));
  predioCena(st, t, { icones: 1 - prog(t, a, a + 0.6), destaque: t > q && seq < 6 ? seq : -1, aurora: sstep(E('n14') - 0.5, DUR, t) });
  titulo(st, ['A ansiedade pode ter', 'muitas formas.', 'Você não precisa', 'enfrentar tudo sozinho.'], sstep(a + 0.2, a + 1.2, t), { y: 120, size: 64 });
}, 'neutra');

// ---------- luz e cor por ambiente ----------
const LUZES = {
  neutra: { dir: 1, sombra: 0.26, tinta: '#fff0e0', tintaA: 0.1, aro: 'rgba(255,240,210,0.8)', aroA: 0.35, topo: 0.15, proj: { a: 0.25, dx: 0.3, comp: 0.2, blur: 8 } },
  noite: { dir: 1, sombra: 0.3, tinta: '#a8c0ff', tintaA: 0.16, aro: 'rgba(190,215,255,0.95)', aroA: 0.8, topo: 0.12, proj: { a: 0.25, dx: 0.6, comp: 0.25, blur: 10 } },
  cima: { dir: 1, sombra: 0.3, tinta: '#a8c0ff', tintaA: 0.2, aro: 'rgba(190,215,255,0.9)', aroA: 0.5, topo: 0.05, proj: { a: 0, dx: 0.3, comp: 0.2, blur: 8 } },
  jantar: { dir: -1, sombra: 0.3, tinta: '#ffd8a0', tintaA: 0.18, aro: 'rgba(255,214,150,0.95)', aroA: 0.7, topo: 0.3, proj: { a: 0.32, dx: 0.2, comp: 0.2, blur: 8 } },
  insert: { dir: 1, sombra: 0.2, tinta: '#ffd0a0', tintaA: 0.1, aro: 'rgba(255,220,180,0.8)', aroA: 0.4, topo: 0.1, proj: { a: 0, dx: 0.3, comp: 0.2, blur: 8 } },
  cozinha: { dir: 1, sombra: 0.38, tinta: '#d8f0ff', tintaA: 0.22, aro: 'rgba(220,245,255,0.95)', aroA: 0.85, topo: 0.1, proj: { a: 0.3, dx: -0.7, comp: 0.3, blur: 8 } },
  tv: { dir: 1, sombra: 0.4, tinta: '#8ab8ff', tintaA: 0.24, aro: 'rgba(140,190,255,0.95)', aroA: 0.9, topo: 0.08, proj: { a: 0.3, dx: -0.7, comp: 0.3, blur: 9 } },
  escrit: { dir: 1, sombra: 0.32, tinta: '#ffe0a8', tintaA: 0.18, aro: 'rgba(255,220,150,0.95)', aroA: 0.75, topo: 0.15, proj: { a: 0.32, dx: -0.6, comp: 0.26, blur: 7 } },
  escuro: { dir: 1, sombra: 0.42, tinta: '#c8a8ff', tintaA: 0.26, aro: 'rgba(200,170,255,0.95)', aroA: 0.85, topo: 0.08, proj: { a: 0.28, dx: -0.6, comp: 0.25, blur: 10 } },
  portas: { dir: -1, sombra: 0.34, tinta: '#a8e8f0', tintaA: 0.2, aro: 'rgba(255,190,140,0.9)', aroA: 0.7, topo: 0.12, proj: { a: 0.25, dx: 0.2, comp: 0.24, blur: 9 } },
};
const GR = {
  neutra: { bloom: 0.3, quente: 0.06, frio: 0.04, contraste: 0.12, poeira: 0.15 },
  noite: { bloom: 0.34, quente: 0, frio: 0.14, contraste: 0.14, poeira: 0.2 },
  cima: { bloom: 0.3, quente: 0, frio: 0.12, contraste: 0.12, poeira: 0.1 },
  jantar: { bloom: 0.32, quente: 0.16, frio: 0, contraste: 0.12, poeira: 0.35 },
  insert: { bloom: 0.3, quente: 0.1, frio: 0, contraste: 0.1, poeira: 0.1 },
  cozinha: { bloom: 0.38, quente: 0, frio: 0.1, contraste: 0.14, poeira: 0.2 },
  tv: { bloom: 0.36, quente: 0, frio: 0.1, contraste: 0.14, poeira: 0.2 },
  escrit: { bloom: 0.3, quente: 0.14, frio: 0, contraste: 0.12, poeira: 0.45 },
  escuro: { bloom: 0.4, quente: 0, frio: 0.08, contraste: 0.16, poeira: 0.1 },
  portas: { bloom: 0.34, quente: 0, frio: 0.1, contraste: 0.14, poeira: 0.25 },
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
const lim = [0, I('n2') - 0.15, E('n3') + 0.15, I('n6') - 0.25, I('n8') - 0.2, I('n10') - 0.25, I('n12') - 0.3, I('n13') - 0.3, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
