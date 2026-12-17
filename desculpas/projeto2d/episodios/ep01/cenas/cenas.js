// TIPOS DE PESSOAS QUANDO QUEREM PEDIR DESCULPAS — comédia cotidiana, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/desculpas.js';
import { PISO, RODAPE, SOFA_TOPO, MESA_TOPO } from '../../../cenarios/desculpas.js';
import { gutoD, marcosD, nandoD, feD, carolD, leoD, biaD, pedestre, canecaMao } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;
const PELE = '#fbf7ef';

// ---------- elenco ----------
const GU = gutoD(), MA = marcosD(), NA = nandoD(), FE = feD(), CA = carolD(), LE = leoD(), BI = biaD();
const TODOS = [GU, MA, NA, FE, CA, LE, BI];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombraProj = false; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.sob = [0, 0]; P.sobA = [0, 0]; P.veia = 0; P.aperta = 0; P.olhoTam = P.olhoTamBase; return P; }; }
const rB = BI.reset.bind(BI); BI.reset = () => { rB(); BI.coque = true; return BI; };
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.3, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.3, o); P.olhar = [0, 0]; return P; }
function bracoSo(P, c, t, side) { c.save(); c.translate(P.x, P.y - P.jump + P.bob()); c.rotate(P.lean); c.scale(P.s * P.flip, P.s * (1 - P.squash)); P.desenharBraco(c, side, t); c.restore(); }
function anda(P, x, t, { vel = 8, dir = 1, y = PISO, o = 0, bracos = 1 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  if (bracos) { P.ik(-1, -50 + s * 28, -112); P.ik(1, 50 - s * 28, -112); }
  return P;
}
function senta(P, x, t, o = 0, quica = 0, y = PISO) {
  base(P, x, y, t, o); const q = Math.abs(Math.sin(t * 22)) * 20 * quica;
  P.pernas = [{ p: [-58, 0], j: [-56, -150] }, { p: [58, -q], j: [56, -150 - q * 0.6] }];
  return P;
}
// deitado de lado (cabeça à esquerda, rosto para a câmera)
function deitado(P, X, Y, t, o = 0) {
  base(P, X, Y, t, o); P.lean = -Math.PI / 2; P.semSombra = true; P.semSombraProj = true; P.headTilt = 1.25;
  P.pernas = [{ p: [-16, 0], j: [-18, -80] }, { p: [16, 0], j: [18, -80] }]; P.bracos(0.12, 0.05);
  return P;
}
// digitando com as duas mãos no celular à frente do peito (rápido = 1)
function digita(P, t, vel = 1, alto = 0, on = 1) {
  const w1 = Math.sin(t * 30 * vel) * 5 * vel, w2 = Math.sin(t * 30 * vel + 1.7) * 5 * vel;
  P.ik(-1, -22, -164 - alto + w1, true); P.ik(1, 20, -168 - alto + w2, true); P.frente = [true, true];
  P.maoD = A.celMao(on); P.olhar = [0, 0.9]; P.headTilt = 0.04;
}
// texto sendo digitado/apagado entre t0 e t1
function digitado(txt, t, t0, t1, apaga = 0, t2 = 0, t3 = 0) {
  let n = Math.floor(txt.length * prog(t, t0, t1));
  if (apaga && t > t2) n = Math.floor(txt.length * (1 - prog(t, t2, t3)));
  return txt.slice(0, n);
}
// polegar por cima da tela (coordenadas locais do celular)
function polegar(c, cx, cy, s, kx, ky, lado = 1) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  ellipse(c, lado * 300, 640, 130, 170, PELE, { lw: 6 }, lado * -0.4);
  limb(c, [[lado * 250, 560], [lerp(lado * 240, kx, 0.45), lerp(540, ky, 0.45)], [kx + lado * 12, ky + 28]], 48, PELE, { lw: 6 });
  ellipse(c, kx + lado * 6, ky + 10, 20, 14, 'rgba(240,200,190,0.9)', { stroke: null }, -0.4 * lado);
  c.restore();
}
function maoEsq(c, cx, cy, s) { c.save(); c.translate(cx, cy); c.scale(s, s); ellipse(c, -300, 260, 90, 260, PELE, { lw: 6 }); for (let k = 0; k < 3; k++) ellipse(c, -238, 40 + k * 64, 30, 24, PELE, { lw: 5 }); c.restore(); }
// plano fechado da tela, com o cômodo desfocado atrás
function closeTela(st, t, R, o, opts, { x = 540, y = 960, s = 1.5, rot = 0, tecla = null, mao = 1, fundoCam = [540, 1250, 1.3], escuro = 0.35, ofs = {} } = {}) {
  cam(st, ...fundoCam);
  A.sala(st, t, R, { desf: 5, o: ofs, extra: c => o?.(c) });
  st.overlay('#0a0810', escuro);
  st.camada(0, c => { c.save(); c.translate(x, y); c.rotate(rot); c.translate(-x, -y);
    if (mao) maoEsq(c, x, y, s);
    A.telaChat(c, x, y, s, { t, ...opts, tecla: tecla?.id ?? -1 });
    if (mao && tecla) polegar(c, x, y, s, tecla.x, tecla.y); else if (mao) polegar(c, x, y, s, 120, 200);
    c.restore(); });
}
// alvo do polegar enquanto digita (tecla muda a cada caractere)
function teclaDe(n, sobe = 0) { const r = rng(n * 13 + 5), row = Math.floor(r() * 3), k = Math.floor(r() * (row === 0 ? 10 : row === 1 ? 9 : 7)), [kx] = A.TECLA(row, k); return { id: row * 10 + k, x: kx, y: 148 + 18 + row * 70 + 28 - sobe }; }
const ENVIAR = { id: -1, x: 172, y: 448 - 300 - 90 + 44 };

// ================= ajudantes de cena =================
function celSofa(c, x, t, { on = 0, vibra = 0, s = 0.9 } = {}) {
  c.save(); c.translate(x + (vibra ? Math.sin(t * 70) * 4 : 0), SOFA_TOPO + 6); c.rotate(-0.42); c.scale(s, s);
  if (on) glow(c, 0, -60, 150, '#9ad8ff', 0.6);
  rrect(c, -30, -118, 60, 118, 10, '#18181e', { lw: 4 }); rrect(c, -24, -110, 48, 102, 6, on ? '#bfe4ff' : '#2a3040', { stroke: null });
  if (!on) line(c, [[-14, -100], [6, -30]], 'rgba(255,255,255,0.12)', 6);
  c.restore();
}
function fade(st, a) { if (a <= 0) return; st.camada(0, c => { c.save(); c.globalAlpha = clamp(a); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }); }
function flash(st, t, a, b) { const k = Math.max(1 - prog(t, a, a + 0.12), 0); if (k > 0) st.camada(0, c => { c.save(); c.globalAlpha = 0.25 * k; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }); }
const sobUma = (P, k = 1) => { P.sob = [0, -16 * k]; P.sobA = [0, 0.25 * k]; };   // levanta uma sobrancelha
function fala(c, P, txt, k, dx = 40, dy = -120, lado = 1, tam = 40) { const [hx, hy] = P.cabeca(); A.falaBalao(c, hx + dx, hy + dy, txt, k, { lado, tam }); }
function falando(P, t, on) { if (on) P.boca = Math.sin(t * 22) > 0 ? 'aberta' : 'meia'; }

// ================= NANDO: sala (abertura e final) e quarto =================
const NX = 420, SOFA_N = '#c07a48';
function salaNando(c, t, { fn = null, cel = null } = {}) {
  A.sofa(c, NX, SOFA_N, 600);
  senta(NA, NX, t, 1); digita(NA, t, 0, 10); NA.boca = 'reta'; NA.exp = 'normal';
  fn?.(NA); NA.draw(c, t);
  if (cel) celSofa(c, cel.x ?? 590, t, cel);
  A.sofaFrente(c, NX, SOFA_N, 600); A.planta(c, 970, 0.8);
}
const fundoNando = c => { A.sofa(c, NX, SOFA_N, 600); A.sofaFrente(c, NX, SOFA_N, 600); A.planta(c, 970, 0.8); };
function camaNando(c, t, { fn = null, cel = null } = {}) {
  A.planta(c, 960, 0.8); A.camaT(c, -260, 220);
  deitado(NA, 140, 1410, t, 1); NA.ik(1, 150, -225, false); NA.maoD = A.celMao(1); NA.olhar = [0.2, -0.9]; NA.exp = 'normal'; NA.boca = 'reta';
  fn?.(NA);
  luz({ dir: -1, tintaA: 0.07 }); NA.draw(c, t); luz({ dir: -1, tintaA: 0.14 });
  if (cel) A.celDeitado(c, cel.x ?? 260, 1404, 0.55, t, cel);
  A.cadeiraEsc(c, 760, 0.85); A.escrivaninha(c, 760, 400, t);
}
const fundoQuarto = c => { A.planta(c, 960, 0.8); A.camaT(c, -260, 220); A.cadeiraEsc(c, 760, 0.85); A.escrivaninha(c, 760, 400, 0); };
const BRIGA = [{ lado: -1, w: 300 }, { lado: 1, w: 260, lido: 1 }, { lado: -1, w: 340 }, { lado: -1, w: 180 }];

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'casa') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — "Me desculpa"… apaga =================
shot(0, (st, t, u, a, b) => {   // no sofá, encarando o celular, cara fechada
  cam(st, lerp(440, 420, u), lerp(1250, 1220, u), lerp(1.7, 2.05, easeInOut(u)));
  A.sala(st, t, A.SALA_C, { desf: 1.3, extra: c => salaNando(c, t, { fn: P => { P.exp = 'raiva'; P.boca = 'torto'; P.olhar = [0, 0.9]; P.sob = [3, 3]; } }) });
  fade(st, 1 - prog(t, 0, 0.35));
}, 'noite');
const D0 = pal('n1', 3) - 0.1, MD = 'Me desculpa';
shot(D0, (st, t, u, a, b) => {   // tela: digita "Me desculpa", apaga, digita de novo, apaga de novo
  const d = (b - a - 0.1) / 4, t1 = a + 0.1;
  let inp = '';
  if (t < t1 + d) inp = digitado(MD, t, t1, t1 + d - 0.05);
  else if (t < t1 + 2 * d) inp = digitado(MD, t, 0, 1, 1, t1 + d, t1 + 2 * d - 0.1);
  else if (t < t1 + 3 * d) inp = digitado(MD, t, t1 + 2 * d, t1 + 3 * d - 0.05);
  else inp = digitado(MD, t, 0, 1, 1, t1 + 3 * d, b - 0.1);
  const apagando = (t > t1 + d && t < t1 + 2 * d) || t > t1 + 3 * d;
  closeTela(st, t, A.SALA_C, fundoNando, { msgs: BRIGA, input: inp, contato: '#4a7a4a' }, { s: lerp(1.5, 1.58, u), tecla: apagando ? { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 } : teclaDe(inp.length), fundoCam: [420, 1220, 1.8] });
}, 'tela');
shot(pal('n1', 9) - 0.05, (st, t, u, a, b) => {   // zoom rápido no rosto: respira fundo
  const r = Math.sin(prog(t, a + 0.15, b) * Math.PI), z = easeOut(prog(t, a, a + 0.3));
  base(NA, NX, PISO, t, 1); const [hx, hy] = NA.cabeca();
  cam(st, hx, lerp(hy + 200, hy + 30, z), lerp(1.9, 3.0, z));
  A.sala(st, t, A.SALA_C, { desf: 2, extra: c => salaNando(c, t, { fn: P => { P.squash = -0.05 * r; P.piscar = r > 0.4 ? 1 : 0; P.boca = r > 0.3 ? 'bico' : 'reta'; P.exp = 'preocupado'; P.olhar = [0, 0.9]; P.headTilt = -0.06 * r; } }) });
}, 'noite');
const TRAVA = pal('n1', 11) + 0.1;
shot(pal('n1', 11) - 0.1, (st, t, u, a, b) => {   // bloqueia o celular, joga do lado, cruza os braços: indiferente
  const k = prog(t, TRAVA, TRAVA + 0.3);
  cam(st, lerp(460, 470, u), 1260, lerp(1.6, 1.68, u));
  A.sala(st, t, A.SALA_C, { desf: 1.2, extra: c => salaNando(c, t, { cel: k >= 1 ? { x: 590 } : null, fn: P => {
    if (k <= 0) { P.olhar = [0, 0.9]; P.maoD = A.celMao(t < TRAVA ? 1 : 0); P.boca = 'reta'; }
    else if (k < 1) { P.ik(1, lerp(40, 150, k), lerp(-200, -150, k), false); P.ik(-1, -50, -150, true); P.maoD = A.celMao(0); P.frente = [true, false]; }
    else { P.ik(-1, 40, -168, true); P.ik(1, -40, -158, true); P.frente = [true, true]; P.maoD = null; P.olhar = [-0.9, -0.3]; P.rostoX = -10; P.headTilt = -0.12; P.boca = 'bico'; P.exp = 'normal'; P.palp = 0.35; } } }) });
}, 'noite');

// ================= CENA 2 — "E aí, beleza?" =================
const GX = 300;
function lanchonete(c, t, { guto = null, carol = null, figs = 1 } = {}) {
  // fundo vivo: atendente atrás do balcão e gente passando
  if (figs) { const at = FIGS[0]; base(at, 900, BALC_Y, t, 7); at.s = 0.8; at.ik(-1, -50, -150, true); at.ik(1, 50 + Math.sin(t * 3) * 20, -170, true); at.olhar = [-0.5, 0.4]; at.boca = 'sorriso'; at.draw(c, t); A.balcao(c, 700, 1300);
    const px = 1400 - ((t * 110) % 1000); anda(FIGS[1], px, t, { vel: 8, dir: -1, y: 1520, o: 2 }); FIGS[1].s = 0.76; FIGS[1].maoD = A.copoMao; FIGS[1].draw(c, t); }
  A.cadeira(c, GX, '#c8302a', 1);
  if (guto) { guto(GU); GU.draw(c, t); }
  A.mesaLanche(c, GX + 180, 360); A.bandeja(c, GX + 220, A.MESA_L - 6);
  if (carol) { carol(CA); CA.draw(c, t); }
}
const FIGS = [pedestre(2), pedestre(5)]; iluminarElenco(...FIGS);
const BALC_Y = 1430;
const fundoLanche = c => { A.balcao(c, 700, 1300); A.cadeira(c, GX, '#c8302a', 1); A.mesaLanche(c, GX + 180, 360); };
const ENTRA = I('n2') + 0.3;
shot(I('n2') - 0.1, (st, t, u, a, b) => {   // lanchonete: Guto beliscando a batata; a porta abre, Carol entra
  const k = prog(t, ENTRA, b + 1.2);
  cam(st, lerp(560, 600, u), 1270, lerp(1.25, 1.35, u));
  A.sala(st, t, A.LANCHONETE, { desf: 1, extra: c => lanchonete(c, t, {
    guto: P => { senta(P, GX, t, 1); P.ik(-1, 60, -160, true); P.ik(1, 140 + Math.sin(t * 4) * 10, -150, true); P.frente = [true, true]; P.olhar = [0.6, 0.5]; P.boca = 'sorriso'; if (t > ENTRA + 0.3) { P.olhar = [1, -0.1]; P.exp = 'choque'; P.boca = 'o'; P.olhoTam = 1.25; } },
    carol: P => { anda(P, lerp(960, 760, easeOut(k)), t, { vel: 7, dir: -1, o: 5 }); P.olhar = [-0.3, 0]; P.boca = 'reta'; } }) });
}, 'lanche');
shot(pal('n2', 4), (st, t, u, a, b) => {   // nervoso: ajeita o boné, a gola, senta reto
  base(GU, GX, PISO, t, 1); const [hx, hy] = GU.cabeca(); const ph = Math.floor((t - a) / 0.45) % 3;
  cam(st, hx + 40, hy + 90, lerp(2.4, 2.55, u), shake(t, impulse(t, a, 0.012, 0.2)));
  A.sala(st, t, A.LANCHONETE, { desf: 2, extra: c => lanchonete(c, t, { guto: P => { senta(P, GX, t, 1, 0.5); P.exp = 'medo'; P.boca = 'tremendo'; P.suor = 1; P.olhar = [Math.sin(t * 8), 0];
    if (ph === 0) { P.ik(1, 40, -330, true); P.ik(-1, -40, -330, true); } else if (ph === 1) { P.ik(1, 24, -236, true); P.ik(-1, -24, -236, true); } else { P.ik(1, 60, -170, true); P.ik(-1, -60, -170, true); P.squash = -0.04; }
    P.frente = [true, true]; } }) });
}, 'lanche');
const BEL = pal('n2', 11) - 0.05;
shot(pal('n2', 8) - 0.05, (st, t, u, a, b) => {   // ela chega perto; ele se levanta meio sem jeito
  const lv = easeOut(prog(t, a + 0.1, a + 0.5));
  cam(st, lerp(520, 540, u), 1220, lerp(1.45, 1.5, u));
  A.sala(st, t, A.LANCHONETE, { desf: 1.2, extra: c => lanchonete(c, t, {
    guto: P => { if (lv < 1) senta(P, GX, t, 1); else base(P, GX + 20, PISO, t, 1); P.jump = lv < 1 ? lv * 30 : 0; P.ik(-1, -60, -130, true); P.ik(1, 60, -130, true); P.olhar = [1, 0]; P.rostoX = 8; P.exp = 'medo'; P.boca = 'reta'; P.suor = 1; },
    carol: P => { base(P, 760, PISO, t, 5); P.flip = -1; P.olhar = [-1, 0]; P.rostoX = -8; P.boca = 'reta'; P.ik(-1, -40, -110, true); P.ik(1, 40, -110, true); } }) });
}, 'lanche');
shot(BEL, (st, t, u, a, b) => {   // sorrisão exagerado, mão acenando: "E aí, beleza?"
  base(GU, GX + 20, PISO, t, 1); const [hx, hy] = GU.cabeca();
  cam(st, hx + 90, hy + 30, lerp(2.3, 2.45, u));
  A.sala(st, t, A.LANCHONETE, { desf: 1.8, extra: c => { lanchonete(c, t, { guto: P => { base(P, GX + 20, PISO, t, 1); P.exp = 'feliz'; P.boca = 'forcado'; P.sorrisoW = 1.25; P.tremeSorriso = 1; P.suor = 1; P.olhar = [1, 0]; P.rostoX = 6; const w = Math.sin(t * 14); P.ik(1, 70 + w * 20, -330, false); P.ik(-1, -50, -140, true); } }); fala(c, GU, 'E aí, beleza?', prog(t, a + 0.05, a + 0.3), -30, -110); } });
}, 'lanche');
shot(E('n2') + 0.25, (st, t, u, a, b) => {   // Carol: incredulidade. Uma sobrancelha sobe devagar. Silêncio.
  base(CA, 760, PISO, t, 5); CA.flip = -1; const [hx, hy] = CA.cabeca();
  cam(st, hx - 20, hy + 40, lerp(2.6, 2.9, u));
  A.sala(st, t, A.LANCHONETE, { desf: 2.2, extra: c => lanchonete(c, t, { carol: P => { base(P, 760, PISO, t, 5); P.flip = -1; P.olhar = [-0.6, 0]; P.boca = 'reta'; P.palp = 0.35; P.piscar = 0; sobUma(P, easeOut(prog(t, a + 0.3, a + 1.2))); P.ik(-1, -30, -170, true); P.ik(1, 30, -175, true); P.frente = [true, true]; } }) });
}, 'lanche');
const SUGA = pal('n4', 2);
shot(I('n4') - 0.1, (st, t, u, a, b) => {   // pega o copo e "bebe"… o copo está vazio; o canudo ronca
  base(GU, GX + 20, PISO, t, 1); const [hx, hy] = GU.cabeca(); const k = easeOut(prog(t, a + 0.1, a + 0.5));
  cam(st, hx + 30, hy + 60, lerp(2.5, 2.6, u));
  A.sala(st, t, A.LANCHONETE, { desf: 1.8, extra: c => lanchonete(c, t, { guto: P => { base(P, GX + 20, PISO, t, 1); P.ik(1, lerp(120, 40, k), lerp(-150, -165, k), true); P.frente = [false, true]; P.maoD = A.copoMao; P.ik(-1, -50, -130, true);
    P.olhar = [Math.sin(t * 5) > 0 ? 1 : 0.2, 0]; P.boca = k > 0.8 ? 'bico' : 'reta'; P.exp = 'normal'; P.suor = 1; P.squash = k > 0.8 ? 0.02 * Math.sin(t * 18) : 0; } }) });
}, 'lanche');
shot(pal('n4', 6) - 0.05, (st, t, u, a, b) => {   // plano aberto: ela encara; ele olha dentro do copo vazio
  cam(st, lerp(560, 540, u), 1230, lerp(1.45, 1.55, u));
  A.sala(st, t, A.LANCHONETE, { desf: 1.1, extra: c => lanchonete(c, t, {
    guto: P => { base(P, GX + 20, PISO, t, 1); P.ik(1, 50, -200, true); P.frente = [false, true]; P.maoD = A.copoMao; P.ik(-1, -50, -130, true); P.olhar = [0.3, -0.8]; P.boca = 'lado'; P.headTilt = -0.1; P.suor = 1; },
    carol: P => { base(P, 760, PISO, t, 5); P.flip = -1; P.olhar = [-1, 0]; P.rostoX = -8; P.boca = 'reta'; P.palp = 0.4; sobUma(P); P.ik(-1, -30, -170, true); P.ik(1, 30, -175, true); P.frente = [true, true]; } }) });
}, 'lanche');

// ================= CENA 3 — "Foi mal se você se sentiu assim" =================
const MX = 520;
function cozinhaMarcos(c, t, fn) { A.geladeira(c, 870, t, 0); base(MA, MX, PISO, t, 2); digita(MA, t, 1, 0); MA.exp = 'raiva'; MA.boca = 'torto'; fn?.(MA); MA.draw(c, t); }
const fundoMarcos = c => A.geladeira(c, 870, 0, 0);
shot(I('n5') - 0.25, (st, t, u, a, b) => {   // discutindo por mensagem, digitando com raiva
  cam(st, lerp(560, 540, u), lerp(1280, 1260, u), lerp(2.2, 2.45, u));
  A.sala(st, t, A.COZINHA, { desf: 1.2, extra: c => cozinhaMarcos(c, t, P => { digita(P, t, 1.6, 0); P.sob = [6, 6]; P.boca = Math.sin(t * 9) > 0 ? 'torto' : 'reta'; P.jump = Math.abs(Math.sin(t * 15)) * 3; }) });
}, 'cozinha');
shot(pal('n5', 5) - 0.05, (st, t, u, a, b) => {   // tela: o texto muda várias vezes (cresce, apaga, reescreve)
  const ciclo = 0.55, k = ((t - a) % ciclo) / ciclo, n = Math.floor((t - a) / ciclo), alvo = [260, 140, 280, 90, 200][n % 5];
  const inp = k < 0.6 ? alvo * (k / 0.6) : alvo * (1 - (k - 0.6) / 0.4);
  closeTela(st, t, A.COZINHA, fundoMarcos, { msgs: [{ lado: -1, w: 320 }, { lado: 1, w: 200, lido: 1 }, { lado: -1, w: 280 }, { lado: -1, w: 160 }], input: inp > 2 ? inp : '', contato: '#4a7a4a' }, { s: 1.54, rot: 0.02, tecla: k < 0.6 ? teclaDe(Math.floor(t * 15)) : { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 }, fundoCam: [540, 1200, 1.8] });
}, 'tela');
const FM = 'Foi mal se você se sentiu assim.', ENV_M = E('n6') + 0.05;
shot(I('n6') - 0.1, (st, t, u, a, b) => {   // escreve a "desculpa" palavra por palavra e envia
  const inp = t < ENV_M ? digitado(FM, t, I('n6'), E('n6') - 0.15) : '';
  const msgs = [{ lado: -1, w: 320 }, { lado: 1, w: 200, lido: 1 }, { lado: -1, w: 280 }, { lado: -1, w: 160 }, { lado: 1, txt: FM, k: prog(t, ENV_M, ENV_M + 0.15) }];
  closeTela(st, t, A.COZINHA, fundoMarcos, { msgs, input: inp, contato: '#4a7a4a' }, { s: lerp(1.54, 1.6, u), tecla: t > ENV_M - 0.15 ? ENVIAR : teclaDe(inp.length), fundoCam: [540, 1200, 1.8] });
}, 'tela');
// Léo lê no sofá
const LX = 420, SOFA_LE = '#8a5a3a';
function salaLeo(c, t, fn) { A.sofa(c, LX, SOFA_LE, 560); senta(LE, LX, t, 6); digita(LE, t, 0, -30); LE.olhar = [0, 0.9]; LE.boca = 'reta'; fn?.(LE); LE.draw(c, t); A.sofaFrente(c, LX, SOFA_LE, 560); }
shot(ENV_M + 0.25, (st, t, u, a, b) => {   // Léo lê… levanta uma sobrancelha bem devagar
  base(LE, LX, PISO, t, 6); const [hx, hy] = LE.cabeca();
  cam(st, lerp(hx + 20, hx + 10, u), lerp(hy + 130, hy + 50, u), lerp(2.0, 2.6, easeInOut(u)));
  A.sala(st, t, A.SALA_J, { desf: 1.6, o: { noite: 0.1 }, extra: c => salaLeo(c, t, P => { sobUma(P, easeInOut(prog(t, a + 0.6, b - 0.3))); P.palp = 0.3 * prog(t, a + 0.6, b); P.boca = t > b - 0.8 ? 'lado' : 'reta'; P.piscar = 0; }) });
}, 'dia');
shot(pal('n7', 6) - 0.05, (st, t, u, a, b) => {   // a ficha cai: segunda ofensa. Queixo caído, depois a veia
  base(LE, LX, PISO, t, 6); const [hx, hy] = LE.cabeca(); const k = prog(t, a, a + 0.25), r = prog(t, a + 0.9, a + 1.1);
  cam(st, hx, hy + 30, lerp(3.0, 3.1, u), shake(t, impulse(t, a + 0.9, 0.015, 0.25)));
  A.sala(st, t, A.SALA_J, { desf: 2.2, o: { noite: 0.1 }, extra: c => salaLeo(c, t, P => { if (r < 1) { P.exp = 'choque'; P.boca = 'o'; P.olhoTam = 1.2 + 0.1 * k; } else { P.exp = 'raiva'; P.boca = 'torto'; P.veia = 1; P.vermelho = 0.5; } P.olhar = [0, 0.4]; P.piscar = 0; }) });
}, 'dia');
shot(pal('n7', 11) - 0.05, (st, t, u, a, b) => {   // Marcos satisfeito: missão cumprida, guarda o celular e toma um café
  const g = easeOut(prog(t, a + 0.3, a + 0.7)), cafe = t > a + 1.0;
  cam(st, lerp(540, 520, u), 1270, lerp(2.3, 2.45, u));
  A.sala(st, t, A.COZINHA, { desf: 1.2, extra: c => cozinhaMarcos(c, t, P => { P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0.3, -0.3]; P.headTilt = 0.08;
    if (!cafe) { P.ik(1, lerp(20, 70, g), lerp(-168, -110, g), true); P.ik(-1, -22, -164, true); P.maoD = g < 0.9 ? A.celMao(1) : null; P.frente = [true, g < 0.9]; }
    else { P.ik(1, 20, -250, true); P.frente = [false, true]; P.maoD = canecaMao(); P.ik(-1, -60, -110, true); P.olhar = [0.3, 0.2]; P.piscar = 1; } }) });
}, 'cozinha');

// ================= CENA 4 — esperando o outro tomar iniciativa =================
shot(I('n8') - 0.25, (st, t, u, a, b) => {   // noite, deitado: celular no peito, olhos no teto… e no celular, e no teto
  const olha = Math.floor((t - a) / 0.7) % 2;
  cam(st, lerp(-20, -40, u), lerp(1270, 1250, u), lerp(1.9, 2.1, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.3, o: { hora: 23, noite: 1 }, extra: c => camaNando(c, t, { fn: P => { P.olhar = olha ? [0.2, -0.9] : [-0.6, -0.3]; P.boca = 'reta'; P.exp = 'normal'; if (!olha) { P.ik(1, 60, -170, true); P.frente = [false, true]; } } }) });
}, 'noite');
shot(pal('n8', 6) - 0.05, (st, t, u, a, b) => {   // tela bloqueada: nenhuma notificação
  cam(st, 540, 1300, 1.4);
  A.sala(st, t, A.QUARTO_T, { desf: 5, o: { hora: 23, noite: 1 }, extra: fundoQuarto });
  st.overlay('#0a0810', 0.5);
  st.camada(0, c => { maoEsq(c, 540, 960, 1.5); A.telaBloqueio(c, 540, 960, lerp(1.5, 1.56, u), { n: 0, t, cor: '#4a7a4a' }); polegar(c, 540, 960, 1.5, 120, 330); });
}, 'tela');
shot(pal('n8', 9) - 0.05, (st, t, u, a, b) => {   // close: suspiro, bico
  deitado(NA, 140, 1410, t, 1); const [hx, hy] = NA.cabeca();
  cam(st, hx + 60, hy - 10, lerp(2.6, 2.75, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.8, o: { hora: 23, noite: 1 }, extra: c => camaNando(c, t, { fn: P => { P.boca = 'bico'; P.palp = 0.4; P.squash = 0.03 * Math.sin(prog(t, a, b) * Math.PI); } }) });
}, 'noite');
shot(I('n9') - 0.1, (st, t, u, a, b) => {   // o dia passa: manhã, tarde, noite — sempre de olho no celular
  const k = prog(t, a, b), n = Math.floor(k * 5.99), nt = 0.5 + 0.5 * Math.cos(k * TAU), hr = lerp(7, 23, k);
  const poses = ['cama', 'senta', 'cama', 'mesa', 'cama', 'senta'][n];
  cam(st, poses === 'cama' ? -20 : 520, 1300, poses === 'cama' ? 1.8 : 1.45);
  A.sala(st, t, A.QUARTO_T, { desf: 1, o: { hora: hr, noite: nt }, extra: c => {
    if (poses === 'cama') camaNando(c, t, { fn: P => { P.olhar = [0.2, -0.9]; } });
    else { A.planta(c, 960, 0.8); A.camaT(c, -260, 220); A.cadeiraEsc(c, 760, 0.85); if (poses === 'senta') { base(NA, 520, PISO, t, 1); digita(NA, t, 0.3, 20); NA.boca = 'reta'; NA.olhar = [0, 0.9]; NA.draw(c, t); A.escrivaninha(c, 760, 400, t); } else { A.escrivaninha(c, 760, 400, t); senta(NA, 760, t, 1); digita(NA, t, 0, 20); NA.olhar = [0, 0.9]; NA.boca = 'torto'; NA.draw(c, t); } } } });
  st.camada(0, c => { c.save(); c.globalAlpha = 0.25 * (1 - ((k * 6) % 1)); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); });
}, 'quarto');
const POST = pal('n9', 8), CURTE = pal('n9', 10);
shot(pal('n9', 6) - 0.05, (st, t, u, a, b) => {   // entra no perfil, abre uma foto, o polegar quase curte…
  const ab = easeOut(prog(t, POST, POST + 0.2)), hov = Math.sin(t * 7);
  const tec = t < POST ? { x: -130, y: -60 } : t < CURTE ? { x: lerp(-60, -180, prog(t, POST, CURTE)), y: 160 } : { x: -180 + hov * 10, y: 150 - Math.abs(hov) * 26 };
  cam(st, -20, 1260, 1.8);
  A.sala(st, t, A.QUARTO_T, { desf: 5, o: { hora: 23, noite: 1 }, extra: fundoQuarto });
  st.overlay('#0a0810', 0.5);
  st.camada(0, c => { maoEsq(c, 540, 960, 1.5); A.telaPerfil(c, 540, 960, lerp(1.5, 1.56, u), { t, aberto: ab, rolagem: t < POST ? lerp(0, 120, prog(t, a, POST)) : 120, cor: '#4a7a4a' }); polegar(c, 540, 960, 1.5, tec.x, tec.y); });
}, 'tela');
const ESC_N = pal('n9', 11);
shot(ESC_N - 0.05, (st, t, u, a, b) => {   // começa a escrever… para… apaga
  const m = lerp(a, b, 0.55), inp = t < m ? 160 * prog(t, a + 0.1, m - 0.15) : 160 * (1 - prog(t, m + 0.15, m + 0.4));
  closeTela(st, t, A.QUARTO_T, fundoQuarto, { msgs: BRIGA, input: inp > 2 ? inp : '', contato: '#4a7a4a' }, { s: 1.55, tecla: t < m - 0.15 ? teclaDe(Math.floor(t * 15)) : t < m + 0.15 ? { id: -1, x: 80, y: 60 } : { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 }, fundoCam: [-20, 1260, 1.8], ofs: { hora: 23.5, noite: 1 }, escuro: 0.5 });
}, 'tela');
shot(pal('n9', 14) - 0.1, (st, t, u, a, b) => {   // joga o celular de lado, fecha os olhos… e pega de novo na hora
  const jog = prog(t, a, a + 0.25), pega = t > a + 0.85;
  cam(st, lerp(20, 0, u), 1270, lerp(1.75, 1.85, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.2, o: { hora: 0.3, noite: 1 }, extra: c => camaNando(c, t, { cel: !pega && jog >= 1 ? { x: 290, on: 0 } : null, fn: P => {
    if (pega) { P.olhar = [0.2, -0.9]; P.olhoTam = 1.15; P.boca = 'reta'; }
    else if (jog < 1) { P.ik(1, lerp(110, 200, jog), lerp(-250, -120, jog), false); P.maoD = A.celMao(1); }
    else { P.maoD = null; P.ik(1, 40, -150, true); P.piscar = 1; P.boca = 'bico'; P.squash = 0.02; } } }) });
}, 'noite');

// ================= CENA 5 — o ensaio no espelho =================
const FEX = 540;
function espelho(st, t, fn, { zoom = 2.5, dx = 0, dy = 0, balao = 0 } = {}) {
  base(FE, FEX, PISO, t, 4); const [hx, hy] = FE.cabeca();
  cam(st, hx + dx, hy + 170 + dy, zoom);
  A.sala(st, t, A.BANHO2, { desf: 1.5, extra: c => { base(FE, FEX, PISO, t, 4); FE.boca = 'reta'; fn(FE, c); } });
  st.camada(0, c => { A.molduraEspelho(c, W, H, t); if (balao > 0) A.falaBalao(c, 130, 330, 'Eu queria te pedir desculpas...', balao, { lado: 1, tam: 52, rabo: [300, 70] }); });
}
const ENS = pal('n10', 2);
shot(I('n10') - 0.25, (st, t, u, a, b) => {   // diante do espelho: ajeita a camisa, pigarreia, ensaia
  espelho(st, t, (P, c) => { const ajeita = t < ENS; if (ajeita) { P.ik(1, 30, -236, true); P.ik(-1, -30, -236, true); P.frente = [true, true]; P.olhar = [0, 0.6]; P.boca = 'reta'; }
    else { P.ik(1, 50, -190 + Math.sin(t * 6) * 12, true); P.ik(-1, -30, -200, true); P.frente = [true, true]; P.olhar = [0, 0]; P.exp = 'preocupado'; falando(P, t, true); P.headTilt = 0.04 * Math.sin(t * 3); }
    P.draw(c, t); }, { zoom: lerp(2.45, 2.65, u), balao: prog(t, ENS, ENS + 0.25) });
}, 'banho');
shot(pal('n10', 7) - 0.05, (st, t, u, a, b) => {   // trava, balança a cabeça, respira fundo
  const r = Math.sin(prog(t, a + 0.2, b) * Math.PI);
  espelho(st, t, (P, c) => { P.exp = 'preocupado'; P.boca = 'torto'; P.rostoX = 10 * Math.sin(t * 12) * (1 - prog(t, a, a + 0.6)); P.olhar = [0, -0.3]; P.ik(1, 20, -300, true); P.frente = [false, true]; P.squash = -0.04 * r; P.piscar = r > 0.6 ? 1 : 0; P.draw(c, t); }, { zoom: 3.3, dy: -60 });
}, 'banho');
const V0 = pal('n10', 10) - 0.05, VD = (I('n11') - 0.1 - V0) / 4;
for (let i = 0; i < 4; i++) shot(V0 + i * VD, (st, t, u, a, b) => {   // "umas vinte vezes": cada tentativa um jeito diferente
  espelho(st, t, (P, c) => { P.exp = ['normal', 'preocupado', 'feliz', 'preocupado'][i]; falando(P, t, true); P.frente = [true, true];
    if (i === 0) { P.ik(1, 60, -300, true); P.ik(-1, -40, -180, true); }              // dedo pra cima
    if (i === 1) { P.ik(1, 10, -200, true); P.ik(-1, -10, -200, true); P.mareja = 0.6; }   // mãos no peito
    if (i === 2) { P.ik(1, 140, -240, false); P.ik(-1, -140, -240, false); P.frente = [false, false]; }   // braços abertos
    if (i === 3) { P.lean = 0.2; P.ik(1, 40, -120, true); P.ik(-1, -40, -120, true); P.headTilt = 0.2; }   // reverência
    P.draw(c, t); }, { zoom: [2.5, 2.9, 2.2, 2.6][i], dx: [-30, 30, 0, -20][i], balao: i % 2 ? 1 : prog(t, a, a + 0.2) });
}, 'banho');
// a praça: encontra a Bia
const FPX = 360, BPX = 720;
function praca(c, t, { fe = null, bia = null } = {}) { A.banco(c, 900); if (bia) { bia(BI); BI.draw(c, t); } if (fe) { fe(FE); FE.draw(c, t); } }
shot(I('n11') - 0.1, (st, t, u, a, b) => {   // andando na praça, ensaiando baixinho… e ela aparece. Congela.
  const vem = easeOut(prog(t, a, a + 0.9)), para = t > a + 0.9;
  cam(st, lerp(500, 540, u), 1220, lerp(1.35, 1.45, u));
  A.sala(st, t, A.PRACA, { desf: 1, extra: c => praca(c, t, {
    fe: P => { if (!para) { anda(P, lerp(160, FPX, vem), t, { vel: 8, o: 4 }); P.boca = Math.sin(t * 20) > 0 ? 'meia' : 'reta'; P.olhar = [0, 0.5]; } else { base(P, FPX, PISO, t, 4); P.exp = 'choque'; P.olhoTam = 1.3; P.boca = 'o'; P.olhar = [1, 0]; P.ik(-1, -40, -110, true); P.ik(1, 40, -110, true); P.jump = 12 * Math.sin(prog(t, a + 0.9, a + 1.1) * Math.PI); } },
    bia: P => { anda(P, lerp(1060, BPX, vem), t, { vel: 7, dir: -1, o: 6 }); if (para) { base(P, BPX, PISO, t, 6); P.flip = -1; } P.olhar = [-1, 0]; P.boca = 'reta'; } }) });
}, 'praca');
shot(pal('n11', 5) - 0.05, (st, t, u, a, b) => {   // a testa começa a suar; sorriso tremendo
  base(FE, FPX, PISO, t, 4); const [hx, hy] = FE.cabeca();
  cam(st, hx, hy + 20, lerp(2.9, 3.2, u), shake(t, 0.004));
  A.sala(st, t, A.PRACA, { desf: 2.2, extra: c => praca(c, t, { fe: P => { base(P, FPX, PISO, t, 4); P.exp = 'medo'; P.boca = 'forcado'; P.sorrisoW = 0.8; P.tremeSorriso = 1; P.suor = 1; P.olhar = [Math.sin(t * 10) > 0 ? 1 : 0.4, 0]; P.vermelho = 0.3; } }) });
}, 'praca');
const VOCE = pal('n11', 7) - 0.05;
shot(VOCE, (st, t, u, a, b) => {   // dedinhos de arma: "Você tá diferente, hein?"
  cam(st, lerp(540, 520, u), 1180, lerp(1.6, 1.7, u));
  A.sala(st, t, A.PRACA, { desf: 1.1, extra: c => { praca(c, t, {
    fe: P => { base(P, FPX, PISO, t, 4); P.exp = 'feliz'; P.boca = 'aberta'; P.suor = 1; P.olhar = [1, 0]; P.rostoX = 8; const b2 = Math.sin(t * 10) * 8; P.ik(1, 130, -170 + b2, true); P.ik(-1, 80, -158 - b2, true); P.frente = [true, true]; P.lean = 0.05; },
    bia: P => { base(P, BPX, PISO, t, 6); P.flip = -1; P.olhar = [-1, 0]; P.rostoX = -8; P.boca = 'reta'; P.ik(-1, -40, -110, true); P.ik(1, 40, -110, true); } }); fala(c, FE, 'Você tá diferente, hein?', prog(t, a + 0.05, a + 0.3), -70, -100, 1, 36); } });
}, 'praca');
const SIL = E('n11') + 0.05, SIL2 = SIL + 0.65;
shot(SIL, (st, t, u, a, b) => {   // zoom constrangedor: ela, em silêncio
  base(BI, BPX, PISO, t, 6); BI.flip = -1; const [hx, hy] = BI.cabeca();
  cam(st, hx, hy + 20, lerp(2.6, 3.3, u));
  A.sala(st, t, A.PRACA, { desf: 2.2, extra: c => praca(c, t, { bia: P => { base(P, BPX, PISO, t, 6); P.flip = -1; P.olhar = [-1, 0]; P.boca = 'reta'; P.palp = 0.45; P.piscar = 0; P.ik(-1, -30, -170, true); P.ik(1, 30, -175, true); P.frente = [true, true]; } }) });
}, 'praca');
shot(SIL2, (st, t, u, a, b) => {   // zoom constrangedor: ele, sorriso congelado, uma gota de suor
  base(FE, FPX, PISO, t, 4); const [hx, hy] = FE.cabeca();
  cam(st, hx, hy + 20, lerp(2.6, 3.4, u));
  A.sala(st, t, A.PRACA, { desf: 2.2, extra: c => praca(c, t, { fe: P => { base(P, FPX, PISO, t, 4); P.exp = 'feliz'; P.boca = 'forcado'; P.sorrisoW = 1.1; P.suor = 1; P.olhar = [1, 0]; P.piscar = 0; P.ik(1, 110, -220, true); P.ik(-1, 60, -200, true); P.frente = [true, true]; } }) });
}, 'praca');

// ================= CENA 6 — todos querem resolver =================
const Q0 = I('n12') + 0.6, QD = (pal('n13', 2) - Q0) / 4;
shot(Q0, (st, t, u, a, b) => {   // Guto na lanchonete, olhando o celular
  base(GU, GX, PISO, t, 1); const [hx, hy] = GU.cabeca();
  cam(st, hx + 40, hy + 110, lerp(2.2, 2.3, u));
  A.sala(st, t, A.LANCHONETE, { desf: 1.8, extra: c => lanchonete(c, t, { guto: P => { senta(P, GX, t, 1); digita(P, t, 0, 0); P.exp = 'preocupado'; P.boca = 'torto'; } }) });
}, 'lanche');
shot(Q0 + QD, (st, t, u, a, b) => {   // Marcos na cozinha: o sorriso some
  base(MA, MX, PISO, t, 2); const [hx, hy] = MA.cabeca();
  cam(st, hx, hy + 110, lerp(2.2, 2.3, u));
  A.sala(st, t, A.COZINHA, { desf: 1.8, extra: c => cozinhaMarcos(c, t, P => { digita(P, t, 0, 0); P.exp = 'preocupado'; P.boca = 'reta'; }) });
}, 'cozinha');
shot(Q0 + 2 * QD, (st, t, u, a, b) => {   // Fê no banco da praça
  cam(st, lerp(880, 890, u), 1240, lerp(2.0, 2.1, u));
  A.sala(st, t, A.PRACA, { desf: 1.6, extra: c => { A.banco(c, 900); senta(FE, 900, t, 4, 0, 1494 + 120); digita(FE, t, 0, 0); FE.exp = 'preocupado'; FE.boca = 'tremendo'; FE.draw(c, t); } });
}, 'praca');
shot(Q0 + 3 * QD, (st, t, u, a, b) => {   // Nando no sofá
  base(NA, NX, PISO, t, 1); const [hx, hy] = NA.cabeca();
  cam(st, hx, hy + 110, lerp(2.2, 2.3, u));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => salaNando(c, t, { fn: P => { P.exp = 'preocupado'; P.olhar = [0, 0.9]; } }) });
}, 'noite');
shot(pal('n13', 2) - 0.05, (st, t, u, a, b) => {   // orgulho x vontade: o queixo sobe… e desce… morde o lábio
  base(NA, NX, PISO, t, 1); const [hx, hy] = NA.cabeca(); const ph = Math.floor((t - a) / 0.6) % 2;
  cam(st, hx, hy + 60, lerp(2.5, 2.7, u));
  A.sala(st, t, A.SALA_C, { desf: 2, extra: c => salaNando(c, t, { fn: P => { if (ph) { P.headTilt = -0.12; P.olhar = [-0.8, -0.3]; P.rostoX = -8; P.boca = 'bico'; P.exp = 'normal'; P.palp = 0.35; } else { P.olhar = [0, 0.9]; P.boca = 'tremendo'; P.exp = 'preocupado'; } } }) });
}, 'noite');
const MDE = 'Me desculpa, eu errei.', DG0 = pal('n13', 8), DG1 = pal('n13', 13), ENV_N = pal('n13', 17);
shot(DG0 - 0.05, (st, t, u, a, b) => {   // finalmente: "Me desculpa, eu errei." … o polegar treme… envia
  const inp = t < ENV_N ? digitado(MDE, t, DG0, DG1) : '';
  const msgs = [...BRIGA, { lado: 1, txt: MDE, k: prog(t, ENV_N, ENV_N + 0.15) }];
  const tec = t < DG1 ? teclaDe(inp.length) : t < ENV_N - 0.15 ? { id: -1, x: 172 + Math.sin(t * 40) * 6, y: 150 + Math.sin(t * 33) * 6 } : t < ENV_N + 0.2 ? ENVIAR : { id: -1, x: 110, y: 200 };
  closeTela(st, t, A.SALA_C, fundoNando, { msgs, input: inp, contato: '#4a7a4a' }, { s: lerp(1.52, 1.6, u), tecla: tec, fundoCam: [420, 1220, 1.8] });
}, 'tela');
shot(pal('n13', 18) + 0.15, (st, t, u, a, b) => {   // solta o ar, aliviado
  base(NA, NX, PISO, t, 1); const [hx, hy] = NA.cabeca(); const k = prog(t, a, a + 0.6);
  cam(st, hx, hy + 80, lerp(2.3, 2.2, u));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => salaNando(c, t, { fn: P => { P.squash = 0.05 * Math.sin(k * Math.PI); P.piscar = k < 0.8 ? 1 : 0; P.boca = k < 0.8 ? 'o' : 'sorriso'; P.exp = 'normal'; P.olhar = [0, 0.9]; P.lean = -0.04 * k; } }) });
}, 'noite');
shot(E('n13') + 0.4, (st, t, u, a, b) => {   // e agora? esperando a resposta: rói a unha, perna quicando, olho arregalado
  base(NA, NX, PISO, t, 1); const [hx, hy] = NA.cabeca();
  cam(st, hx, lerp(hy + 140, hy + 40, easeInOut(u)), lerp(2.0, 2.9, easeInOut(u)));
  A.sala(st, t, A.SALA_C, { desf: 2, extra: c => salaNando(c, t, { fn: P => { senta(P, NX, t, 1, 0.8); P.ik(-1, -14, -214 + Math.sin(t * 30) * 3, true); P.ik(1, 40, -170, true); P.maoD = A.celMao(1); P.frente = [true, true]; P.olhar = [0.4, 0.8]; P.olhoTam = 1.3; P.piscar = 0; P.exp = 'medo'; P.boca = 'tremendo'; P.suor = 1; } }) });
  fade(st, prog(t, DUR - 0.45, DUR - 0.05));
}, 'noite');

// ---------- luz e cor por ambiente ----------
const LUZES = {
  lanche: { dir: -1, sombra: 0.24, tinta: '#fff4d8', tintaA: 0.1, aro: 'rgba(255,240,200,0.85)', aroA: 0.5, topo: 0.22, proj: { a: 0.26, dx: 0.4, comp: 0.2, blur: 8 } },
  praca: { dir: 1, sombra: 0.26, tinta: '#fff6e0', tintaA: 0.1, aro: 'rgba(255,245,215,0.9)', aroA: 0.6, topo: 0.22, proj: { a: 0.32, dx: -0.7, comp: 0.3, blur: 7 } },
  andre: { dir: -1, sombra: 0.3, tinta: '#ffe2b8', tintaA: 0.14, aro: 'rgba(255,220,170,0.9)', aroA: 0.6, topo: 0.12, proj: { a: 0.3, dx: 0.5, comp: 0.24, blur: 9 } },
  dusk: { dir: 1, sombra: 0.34, tinta: '#ffc89a', tintaA: 0.16, aro: 'rgba(255,170,120,0.95)', aroA: 0.75, topo: 0.08, proj: { a: 0.32, dx: -0.7, comp: 0.3, blur: 10 } },
  bruno: { dir: 1, sombra: 0.28, tinta: '#ffe8d0', tintaA: 0.12, aro: 'rgba(255,220,200,0.85)', aroA: 0.5, topo: 0.16, proj: { a: 0.28, dx: -0.4, comp: 0.22, blur: 8 } },
  drama: { dir: 1, sombra: 0.38, tinta: '#fff4e0', tintaA: 0.1, aro: 'rgba(255,245,225,1)', aroA: 0.9, topo: 0.4, proj: { a: 0.4, dx: 0, comp: 0.2, blur: 6 } },
  casa: { dir: 1, sombra: 0.28, tinta: '#fff0e0', tintaA: 0.1, aro: 'rgba(255,240,210,0.8)', aroA: 0.4, topo: 0.15, proj: { a: 0.28, dx: 0.4, comp: 0.22, blur: 8 } },
  tv: { dir: 1, sombra: 0.34, tinta: '#a8c8ff', tintaA: 0.16, aro: 'rgba(150,200,255,0.95)', aroA: 0.8, topo: 0.1, proj: { a: 0.28, dx: -0.6, comp: 0.26, blur: 9 } },
  quarto: { dir: 1, sombra: 0.28, tinta: '#fff0d8', tintaA: 0.12, aro: 'rgba(255,230,190,0.9)', aroA: 0.6, topo: 0.16, proj: { a: 0.3, dx: -0.5, comp: 0.24, blur: 8 } },
  noite: { dir: -1, sombra: 0.3, tinta: '#a8c0ff', tintaA: 0.14, aro: 'rgba(190,215,255,0.95)', aroA: 0.7, topo: 0.1, proj: { a: 0.2, dx: 0.5, comp: 0.25, blur: 10 } },
  dia: { dir: 1, sombra: 0.26, tinta: '#fff4dc', tintaA: 0.1, aro: 'rgba(255,240,200,0.9)', aroA: 0.6, topo: 0.2, proj: { a: 0.3, dx: -0.6, comp: 0.25, blur: 8 } },
  banho: { dir: -1, sombra: 0.22, tinta: '#e8f6ff', tintaA: 0.08, aro: 'rgba(230,250,255,0.8)', aroA: 0.4, topo: 0.25, proj: { a: 0.2, dx: 0.3, comp: 0.2, blur: 8 } },
  cozinha: { dir: 1, sombra: 0.26, tinta: '#e8f6ff', tintaA: 0.1, aro: 'rgba(230,245,255,0.9)', aroA: 0.5, topo: 0.2, proj: { a: 0.26, dx: -0.4, comp: 0.22, blur: 8 } },
  cafe: { dir: -1, sombra: 0.3, tinta: '#ffd8a0', tintaA: 0.16, aro: 'rgba(255,214,150,0.95)', aroA: 0.7, topo: 0.3, proj: { a: 0.3, dx: 0.2, comp: 0.2, blur: 8 } },
  tela: { dir: 1, sombra: 0.2, tinta: '#ffffff', tintaA: 0.05, aro: 'rgba(255,255,255,0.6)', aroA: 0.2, topo: 0.1, proj: { a: 0, dx: 0.3, comp: 0.2, blur: 8 } },
};
const GR = {
  lanche: { bloom: 0.3, quente: 0.1, frio: 0, contraste: 0.12, poeira: 0.15 },
  praca: { bloom: 0.3, quente: 0.08, frio: 0.02, contraste: 0.12, poeira: 0.3 },
  andre: { bloom: 0.32, quente: 0.1, frio: 0.02, contraste: 0.13, poeira: 0.2 },
  dusk: { bloom: 0.34, quente: 0.16, frio: 0.04, contraste: 0.14, poeira: 0.35 },
  bruno: { bloom: 0.3, quente: 0.08, frio: 0, contraste: 0.12, poeira: 0.2 },
  drama: { bloom: 0.42, quente: 0.04, frio: 0.06, contraste: 0.2, poeira: 0.4 },
  casa: { bloom: 0.28, quente: 0.08, frio: 0, contraste: 0.12, poeira: 0.2 },
  tv: { bloom: 0.34, quente: 0.02, frio: 0.08, contraste: 0.14, poeira: 0.15 },
  quarto: { bloom: 0.3, quente: 0.1, frio: 0, contraste: 0.12, poeira: 0.3 },
  noite: { bloom: 0.34, quente: 0, frio: 0.12, contraste: 0.14, poeira: 0.1 },
  dia: { bloom: 0.3, quente: 0.1, frio: 0, contraste: 0.12, poeira: 0.4 },
  banho: { bloom: 0.3, quente: 0, frio: 0.04, contraste: 0.1, poeira: 0.1 },
  cozinha: { bloom: 0.3, quente: 0.04, frio: 0.04, contraste: 0.12, poeira: 0.2 },
  cafe: { bloom: 0.32, quente: 0.14, frio: 0, contraste: 0.12, poeira: 0.3 },
  tela: { bloom: 0.22, quente: 0.02, frio: 0, contraste: 0.08, poeira: 0 },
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
const lim = [0, I('n5') - 0.25, I('n8') - 0.25, I('n10') - 0.25, I('n12') + 0.6, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
