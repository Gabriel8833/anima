// TRÊS TIPOS DE PESSOAS QUANDO RECEBEM UMA MENSAGEM — comédia cotidiana, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/mensagens.js';
import { PISO, RODAPE, SOFA_TOPO, MESA_TOPO, PIA_TOPO } from '../../../cenarios/mensagens.js';
import { caioM, tiagoM, juca } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;
const PELE = '#fbf7ef';

// ---------- elenco ----------
const C = caioM(), TG = tiagoM(), J = juca();
const TODOS = [C, TG, J];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombraProj = false; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.aperta = 0; P.olhoTam = P.olhoTamBase; return P; }; }
const rJ = J.reset.bind(J); J.reset = () => { rJ(); J.palp = 0.3; return J; };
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

// ================= personagens nos cômodos =================
const SX = 400, TVX = 900;
function salaCaio(c, t, { modo = 'tv', lata = null, o = 0 } = {}) {
  A.sofa(c, SX, '#3a6a8a', 600);
  senta(C, SX, t, 1); C.exp = 'normal'; C.boca = 'sorriso'; C.olhar = [1, 0]; C.rostoX = 10;
  if (modo === 'tv') { C.ik(-1, -60, -150, true); C.ik(1, 60, -150, true); }
  C.draw(c, t);
  A.sofaFrente(c, SX, '#3a6a8a', 600);
  rrect(c, 620, PISO - 130, 220, 20, 6, '#6a4a30', { lw: 4 }); for (const lx of [630, 810]) rrect(c, lx, PISO - 110, 16, 110, 4, '#5a3a24', { lw: 3 });   // mesinha
  if (lata !== false) A.refri(c, lata?.x ?? 700, lata?.y ?? PISO - 130, 0.8, lata?.rot ?? 0);
  A.tv(c, TVX + 60, PISO, t, 0.8);
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'casa') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — a mensagem chega =================
const VIB0 = 0.7, PEGA = 1.05, BATE = 1.55;
shot(0, (st, t, u, a, b) => {   // Caio no sofá vendo TV; vibra → pega na hora, digita, o cotovelo derruba o refri e ele segura sem olhar
  const kPega = easeOut(prog(t, PEGA - 0.05, PEGA + 0.15)), queda = prog(t, BATE, BATE + 0.35), pega = t > BATE + 0.3;
  cam(st, lerp(520, 560, u), 1300, lerp(1.55, 1.7, u), shake(t, impulse(t, BATE, 0.03, 0.3)));
  A.sala(st, t, A.SALA_C, { desf: 1, extra: c => {
    A.sofa(c, SX, '#3a6a8a', 600);
    senta(C, SX, t, 1); C.boca = 'sorriso'; C.olhar = [1, 0]; C.rostoX = 10;
    if (t < PEGA) { C.ik(-1, -60, -150, true); C.ik(1, 60, -150, true); if (t > VIB0) { C.olhar = [-0.6, 0.8]; C.rostoX = -6; C.exp = 'choque'; C.boca = 'o'; } }
    else { digita(C, t, 1.4, 0); C.exp = 'feliz'; C.boca = 'aberta'; if (pega) { C.ik(1, 150, -180, false); C.frente = [true, false]; C.maoD = null; C.maoE = A.celMao(1); C.olhar = [-0.2, 0.9]; } }
    C.draw(c, t);
    if (t < PEGA) A.celDeitado(c, SX - 150, SOFA_TOPO + 4, 0.6, t, { on: t > VIB0 ? 1 : 0, vibra: t > VIB0 ? 1 : 0 });
    A.sofaFrente(c, SX, '#3a6a8a', 600);
    rrect(c, 520, SOFA_TOPO - 30, 0, 0, 0, null, { stroke: null });
    // lata no braço do sofá: cai e é salva
    const lx = SX + 300, ly = SOFA_TOPO - 120;
    if (!pega) { A.refri(c, lx + 40 * queda, ly + 200 * queda * queda, 0.8, queda * 1.2); A.respingo(c, lx + 20, ly - 60, prog(t, BATE + 0.05, BATE + 0.5), t); }
    else { const [mx, my] = C.mao(1); A.refri(c, mx, my + 40, 0.8, 0.2); }
    A.tv(c, TVX + 60, PISO, t, 0.8);
  } });
}, 'tv');
shot(2.35, (st, t, u, a, b) => {   // Tiago na escrivaninha: o celular acende, ele congela
  cam(st, lerp(560, 580, u), 1330, lerp(1.9, 2.0, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.3, o: { hora: 15 }, extra: c => { A.cadeiraEsc(c, 540, 0.85); senta(TG, 540, t, 2); TG.ik(-1, -60, -124, true); TG.ik(1, 60, -124, true); TG.frente = [true, true]; TG.olhar = [0.8, 0.9]; TG.rostoX = 6; TG.exp = 'preocupado'; TG.boca = 'reta'; TG.olhoTam = 1.15; TG.draw(c, t); A.escrivaninha(c, 600, 560, t); A.celDeitado(c, 700, A.ESCRIVA_TOPO, 0.55, t, { on: 1, vibra: t < a + 0.5 ? 1 : 0 }); } });
}, 'quarto');
shot(3.15, (st, t, u, a, b) => {   // Juca deitado: o celular vibra na barriga; só os olhos se mexem
  cam(st, lerp(420, 400, u), 1340, lerp(1.9, 2.0, u));
  A.sala(st, t, A.SALA_J, { desf: 1.3, o: { noite: 0 }, extra: c => salaJuca(c, t, { cel: 'barriga', on: 1, vibra: 1, olhar: t > a + 0.4 ? [0.6, 0.6] : [0, -0.4] }) });
}, 'dia');

// Juca no sofá
const JX = 560, JY = SOFA_TOPO - 46;
function salaJuca(c, t, { cel = 'barriga', on = 0, vibra = 0, olhar = [0, -0.3], segura = 0, controle = 0, sentado = 0, pizza = 0, o = 0 } = {}) {
  A.sofa(c, 400, '#a8643a', 560);
  if (!sentado) { deitado(J, JX, JY, t, 3); J.s = 1.02; J.olhar = olhar; J.boca = 'reta'; J.exp = 'normal';
    if (segura) { J.ik(1, 120, -250, false); J.maoD = A.celMao(on); J.frente = [false, true]; }
    if (controle) { J.ik(-1, -30, -170, true); J.maoE = A.controle; }
    J.draw(c, t);
    if (cel === 'barriga') A.celDeitado(c, JX - 160, JY - 56, 0.5, t, { on, vibra });
  } else { senta(J, 400, t, 3); J.lean = -0.12; J.olhar = olhar; J.rostoX = 8; J.boca = 'reta'; J.ik(-1, -50, -150, true); J.ik(1, 60, -140, true); J.draw(c, t); }
  if (cel === 'lado') A.celDeitado(c, 660, SOFA_TOPO + 6, 0.5, t, { on, vibra });
  A.sofaFrente(c, 400, '#a8643a', 560);
  if (pizza) { A.caixaPizza(c, 760, PISO - 130, 0.9, 1); }
  rrect(c, 680, PISO - 130, 260, 20, 6, '#5a3a24', { lw: 4 }); for (const lx of [690, 910]) rrect(c, lx, PISO - 110, 16, 110, 4, '#4a2e1c', { lw: 3 });
  if (pizza > 0) A.caixaPizza(c, 800, PISO - 130, 0.8, 1);
  A.tv(c, 1000, PISO, t, 0.8);
}

// ================= CENA 2 — o que responde na hora =================
shot(I('n2') - 0.15, (st, t, u, a, b) => {   // digitando num ritmo absurdo, sorriso de orelha a orelha
  cam(st, lerp(430, 400, u), lerp(1260, 1240, u), lerp(2.0, 2.2, u));
  A.sala(st, t, A.SALA_C, { desf: 1.4, extra: c => { A.sofa(c, SX, '#3a6a8a', 600); senta(C, SX, t, 1, 0.6); digita(C, t, 1.5); C.exp = 'feliz'; C.boca = 'aberta'; C.draw(c, t); A.sofaFrente(c, SX, '#3a6a8a', 600); } });
}, 'tv');
const P2 = pal('n2', 5);
shot(P2, (st, t, u, a, b) => {   // tela: chega mensagem, a resposta sai na mesma hora — e de novo
  const t1 = a + 0.25, msgs = [{ lado: -1, w: 200, k: prog(t, t1, t1 + 0.15) }, { lado: 1, w: 260, k: prog(t, t1 + 0.3, t1 + 0.45), lido: 1 }, { lado: -1, w: 160, k: prog(t, t1 + 1.1, t1 + 1.25) }, { lado: 1, w: 230, k: prog(t, t1 + 1.35, t1 + 1.5), lido: 1 }, { lado: 1, w: 140, k: prog(t, t1 + 1.6, t1 + 1.75), lido: 1 }];
  const n = Math.floor(t * 18);
  closeTela(st, t, A.SALA_C, null, { msgs, input: '', contato: '#f4a040', digitando: 0 }, { s: lerp(1.5, 1.56, u), tecla: teclaDe(n), fundoCam: [400, 1250, 1.8] });
}, 'tela');

// "Você nem termina de enviar e ela já respondeu"
const ENVIA = pal('n3', 4), RESP = pal('n3', 5) + 0.1;
shot(I('n3') - 0.1, (st, t, u, a, b) => {   // celular de quem manda: aperta enviar… a resposta já está lá
  const inp = t < ENVIA ? 230 * prog(t, a + 0.1, ENVIA - 0.15) : 0;
  const msgs = [{ lado: 1, w: 240, k: prog(t, ENVIA, ENVIA + 0.12), lido: t > RESP - 0.1 ? 1 : 0 }, { lado: -1, w: 200, k: prog(t, RESP, RESP + 0.12) }, { lado: -1, w: 250, k: prog(t, RESP + 0.5, RESP + 0.62) }];
  const tec = t < ENVIA - 0.15 ? teclaDe(Math.floor(inp / 12)) : ENVIAR;
  closeTela(st, t, A.COZINHA, null, { msgs, input: inp, contato: '#e2473a', digitando: t > ENVIA + 0.05 && t < RESP ? 1 : 0 }, { s: 1.5, rot: lerp(-0.03, 0.0, u), tecla: tec, fundoCam: [540, 1200, 1.4], ofs: {} });
}, 'tela');
shot(pal('n3', 7) + 0.05, (st, t, u, a, b) => {   // do outro lado: Caio já apertou enviar, satisfeito
  cam(st, lerp(400, 410, u), 1200, lerp(2.5, 2.6, u));
  A.sala(st, t, A.SALA_C, { desf: 1.6, extra: c => { A.sofa(c, SX, '#3a6a8a', 600); senta(C, SX, t, 1); digita(C, t, 0.3); C.exp = 'feliz'; C.boca = 'sorriso'; C.olhar = [0.3, 0.6]; C.headTilt = 0.1; C.draw(c, t); A.sofaFrente(c, SX, '#3a6a8a', 600); } });
}, 'tv');

// "Às vezes, parece que estava segurando o celular esperando…"
const CHEGA = pal('n4', 11);
shot(I('n4') - 0.1, (st, t, u, a, b) => {   // segura o celular com as duas mãos, colado no rosto, sem piscar
  cam(st, lerp(400, 400, u), lerp(1230, 1210, u), lerp(1.7, 2.4, easeInOut(u)));
  A.sala(st, t, A.SALA_C, { desf: 1.4, extra: c => { A.sofa(c, SX, '#3a6a8a', 600); senta(C, SX, t, 1, 0.35); digita(C, t, 0, 25); C.olhar = [0, 0.5]; C.piscar = 0; C.olhoTam = 1.2; C.exp = 'normal'; C.boca = 'reta'; C.headTilt = 0;
    const sw = Math.max(0, Math.sin(t * 2.2)); C.ik(1, 20, -190 + sw * 12, true); C.draw(c, t); A.sofaFrente(c, SX, '#3a6a8a', 600); A.tv(c, TVX + 60, PISO, t, 0.8); } });
}, 'tv');
shot(CHEGA - 0.05, (st, t, u, a, b) => {   // vibra: o rosto acende e os dedos disparam
  const k = easeOut(prog(t, a, a + 0.25));
  cam(st, 400, 1190, lerp(2.6, 2.4, u), shake(t, impulse(t, a + 0.05, 0.03, 0.25)));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => { A.sofa(c, SX, '#3a6a8a', 600); senta(C, SX, t, 1); digita(C, t, 1.8, 25); C.exp = 'feliz'; C.boca = 'aberta'; C.olhoTam = 1 + 0.25 * k; C.jump = 8 * Math.sin(prog(t, a, a + 0.3) * Math.PI); C.draw(c, t); A.sofaFrente(c, SX, '#3a6a8a', 600); } });
}, 'tv');

// montagem: escovando os dentes / almoço / atravessando a sala
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // escova os dentes com uma mão, responde com a outra
  const esp = sstep(a + 0.3, a + 0.8, t);
  cam(st, lerp(560, 540, u), 1260, lerp(1.9, 2.05, u));
  A.sala(st, t, A.BANHEIRO, { desf: 1.4, extra: c => { base(C, 540, PISO, t, 1); C.boca = 'aberta'; C.olhar = [0.4, 0.9]; C.headTilt = 0.06;
    const w = Math.sin(t * 22); C.ik(-1, -16 + w * 8, -262, true); C.maoE = A.escova; C.ik(1, 30, -200 + Math.sin(t * 30) * 4, true); C.maoD = A.celMao(1); C.frente = [true, true];
    C.draw(c, t); const [bx, by] = C.toWorld(C.rostoX * 0.9, -262); A.espuma(c, bx, by + 6, 1, t, esp);
    const go = prog(t, a + 1.2, a + 1.8); if (go > 0 && go < 1) circle(c, bx + 18, by + 20 + go * 120, 8, '#ffffff', { stroke: 'rgba(150,200,220,0.8)', lw: 2 });
    A.pia(c, 540); } });
}, 'banho');
shot(pal('n5', 9) - 0.05, (st, t, u, a, b) => {   // almoço: garfo parado no ar, a comida cai, ele nem vê
  const cai = prog(t, a + 0.7, a + 1.2);
  cam(st, lerp(520, 560, u), 1360, lerp(1.75, 1.85, u));
  A.sala(st, t, A.COZINHA, { desf: 1.2, extra: c => { A.cadeira(c, 540, '#6a4a30', 1); senta(C, 540, t, 1); C.olhar = [0.5, 0.9]; C.boca = 'sorriso'; C.exp = 'feliz';
    C.ik(-1, -40, -230, true); C.maoE = A.garfo; C.ik(1, 40, -190 + Math.sin(t * 30) * 4, true); C.maoD = A.celMao(1); C.frente = [true, true];
    C.draw(c, t); A.mesa(c, 250, 830, { toalha: '#e8f0f4' }); A.pratoCheio(c, 540, MESA_TOPO - 6, 0.6, t);
    const [gx, gy] = C.mao(-1); if (cai < 1) circle(c, gx - 6, gy - 60 + cai * cai * (MESA_TOPO - gy + 40), 12, '#4ab04a', { lw: 3 }); else circle(c, gx - 30, MESA_TOPO + 6, 12, '#4ab04a', { lw: 3 }); } });
}, 'cozinha');
shot(pal('n5', 14), (st, t, u, a, b) => {   // atravessa a sala digitando, desvia de tudo sem tirar os olhos da tela
  const x = lerp(-60, 1100, u), dv = Math.exp(-((x - 640) ** 2) / 8000);
  cam(st, x + 40, 1320, 1.6, [0, 0], 0.01);
  A.sala(st, t, A.SALA_C, { desf: 1.2, extra: c => { A.sofa(c, SX, '#3a6a8a', 600); A.sofaFrente(c, SX, '#3a6a8a', 600);
    rrect(c, 620, PISO - 130, 220, 20, 6, '#6a4a30', { lw: 4 }); for (const lx of [630, 810]) rrect(c, lx, PISO - 110, 16, 110, 4, '#5a3a24', { lw: 3 });
    anda(C, x, t, { vel: 9 }); digita(C, t, 1.1); C.y = PISO + 40 * dv * 0; C.jump = 70 * dv; if (dv > 0.3) C.pernas = [{ p: [-40, -20], j: [-50, -80] }, { p: [60, -40], j: [50, -100] }]; C.boca = 'sorriso'; C.exp = 'feliz';
    C.draw(c, t); A.refri(c, 700, PISO - 130, 0.8, 0); } });
}, 'tv');

// ================= CENA 3 — o que pensa demais =================
function quartoTiago(c, t, { pose = 'mesa', cel = 1, o = 0, olhar = [0.1, 0.9], exp = 'preocupado', boca = 'reta' } = {}) {
  A.planta(c, 960, 0.8); A.camaT(c, -260, 220);
  if (pose === 'mesa') { A.cadeiraEsc(c, 560, 0.85); senta(TG, 560, t, 2); digita(TG, t, 0.25, 30); TG.olhar = olhar; TG.exp = exp; TG.boca = boca; TG.draw(c, t); A.escrivaninha(c, 620, 560, t); }
  if (pose === 'pe') { base(TG, 600, PISO, t, 2); digita(TG, t, 0.2, 30); TG.olhar = olhar; TG.exp = exp; TG.boca = boca; TG.draw(c, t); A.cadeiraEsc(c, 760, 0.85); A.escrivaninha(c, 760, 400, t); }
  if (pose === 'cama') { deitado(TG, 140, 1410, t, 2); TG.ik(1, 110, -250, false); TG.maoD = A.celMao(1); TG.olhar = [0.2, -0.9]; TG.exp = exp; TG.boca = boca; TG.draw(c, t); A.cadeiraEsc(c, 760, 0.85); A.escrivaninha(c, 760, 400, t); }
}
shot(I('n6') - 0.2, (st, t, u, a, b) => {   // tarde: o celular vibra, ele pega com cuidado e lê
  const pega = t > a + 0.9;
  cam(st, lerp(600, 560, u), 1320, lerp(1.6, 1.75, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1, o: { hora: 15 }, extra: c => { A.planta(c, 960, 0.8); A.camaT(c, -260, 220); A.cadeiraEsc(c, 560, 0.85); senta(TG, 560, t, 2);
    if (pega) { digita(TG, t, 0, 30); TG.exp = 'preocupado'; TG.olhoTam = 1.1; } else { TG.ik(-1, -60, -124, true); TG.ik(1, 60, -124, true); TG.frente = [true, true]; TG.olhar = [0.8, 0.9]; TG.rostoX = 6; }
    TG.boca = 'reta'; TG.draw(c, t); A.escrivaninha(c, 620, 560, t); if (!pega) A.celDeitado(c, 720, A.ESCRIVA_TOPO, 0.55, t, { on: 1, vibra: t > a + 0.2 ? 1 : 0 }); } });
}, 'quarto');
const MSG_T = { lado: -1, txt: 'E aí, beleza?' };
shot(pal('n6', 4) - 0.05, (st, t, u, a, b) => {   // a tela: "E aí, beleza?" — o polegar fica pairando
  const k = prog(t, a + 0.15, a + 0.35), hov = Math.sin(t * 2) * 30;
  closeTela(st, t, A.QUARTO_T, null, { msgs: [{ ...MSG_T, k }], input: '', contato: '#3aa070' }, { s: lerp(1.5, 1.58, u), tecla: { id: -1, x: 60 + hov, y: 40 }, fundoCam: [560, 1260, 1.8], ofs: { hora: 15 } });
}, 'tela');
shot(pal('n6', 9) - 0.05, (st, t, u, a, b) => {   // encara a tela imóvel; o relógio atrás corre meia hora
  const hr = lerp(15, 15.5, prog(t, a, b));
  base(TG, 560, PISO, t, 2); const [hx, hy] = TG.cabeca();
  cam(st, hx - 60, hy - 40, lerp(2.0, 2.15, u));
  A.sala(st, t, A.QUARTO_T, { desf: 0.6, o: { hora: hr }, extra: c => { A.cadeiraEsc(c, 560, 0.85); senta(TG, 560, t, 2); digita(TG, t, 0, 30); TG.olhar = [0, 0.9]; TG.piscar = 0; TG.exp = 'preocupado'; TG.boca = 'reta'; TG.draw(c, t); } });
}, 'quarto');
// "Ela escreve, apaga, pensa, escreve de novo..."
const ESC1 = pal('n7', 1), APG1 = pal('n7', 2), PENSA = pal('n7', 3), ESC2 = pal('n7', 4), FIM2 = pal('n7', 7);
shot(I('n7') - 0.1, (st, t, u, a, b) => {   // digita "Tudo sim"… apaga
  const inp = digitado('Tudo sim', t, a + 0.05, APG1 - 0.15, 1, APG1, PENSA - 0.15);
  closeTela(st, t, A.QUARTO_T, null, { msgs: [MSG_T], input: inp, contato: '#3aa070' }, { s: 1.55, tecla: t < APG1 ? teclaDe(inp.length) : { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 }, fundoCam: [560, 1260, 1.8], ofs: { hora: 15.5 } });
}, 'tela');
shot(PENSA - 0.1, (st, t, u, a, b) => {   // pensa: mão no queixo, olhos indo e vindo; o relógio corre atrás
  const hr = lerp(15.6, 17.5, prog(t, a, b));
  base(TG, 560, PISO, t, 2); const [hx, hy] = TG.cabeca();
  cam(st, hx + 40, hy + 10, lerp(2.4, 2.5, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.6, o: { hora: hr, noite: 0.2 * u }, extra: c => { A.cadeiraEsc(c, 560, 0.85); senta(TG, 560, t, 2); TG.ik(-1, -20, -190, true); TG.maoE = A.celMao(1); TG.ik(1, 16, -236, true); TG.frente = [true, true];
    TG.olhar = [Math.sin(t * 3.4), -0.4]; TG.rostoX = 6 * Math.sin(t * 3.4); TG.exp = 'preocupado'; TG.boca = 'lado'; TG.headTilt = 0.08; TG.draw(c, t); } });
}, 'quarto');
shot(ESC2 - 0.05, (st, t, u, a, b) => {   // escreve "Tudo e você?"… apaga de novo
  const mid = lerp(ESC2, FIM2, 0.65), inp = digitado('Tudo e você?', t, a + 0.05, mid - 0.1, 1, mid, FIM2 - 0.1);
  closeTela(st, t, A.QUARTO_T, null, { msgs: [MSG_T], input: inp, contato: '#3aa070' }, { s: 1.55, rot: 0.02, tecla: t < mid ? teclaDe(inp.length + 3) : { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 }, fundoCam: [560, 1260, 1.8], ofs: { hora: 17.5, noite: 0.3 } });
}, 'tela');
const ENV_T = pal('n7', 13) + 0.05;
shot(FIM2 - 0.05, (st, t, u, a, b) => {   // passagem de tempo: muda de lugar, de posição, a tarde vira noite
  const k = prog(t, a, b), n = Math.floor(k * 4.99), poses = ['mesa', 'pe', 'cama', 'mesa', 'pe'], nt = clamp(0.3 + k * 0.8);
  cam(st, (poses[n] === 'cama' ? 60 : 520) + (n % 2) * 40, 1300, 1.45 + (n % 3) * 0.06);
  A.sala(st, t, A.QUARTO_T, { desf: 1, o: { hora: lerp(17.5, 21.5, k), noite: nt }, extra: c => quartoTiago(c, t, { pose: poses[n], olhar: [n % 2 ? -0.4 : 0.2, 0.8], exp: 'preocupado', boca: n % 2 ? 'lado' : 'reta' }) });
  st.camada(0, c => { c.save(); c.globalAlpha = 0.25 * (1 - ((k * 5) % 1)); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); });
}, 'quarto');
shot(pal('n7', 11) - 0.05, (st, t, u, a, b) => {   // finalmente: "Tudo sim kkk" → enviar
  const inp = t < ENV_T ? digitado('Tudo sim kkk', t, a + 0.05, ENV_T - 0.2) : '';
  const msgs = [MSG_T, { lado: 1, txt: 'Tudo sim kkk', k: prog(t, ENV_T, ENV_T + 0.15) }];
  closeTela(st, t, A.QUARTO_T, null, { msgs, input: inp, contato: '#3aa070' }, { s: 1.55, tecla: t < ENV_T - 0.2 ? teclaDe(inp.length + 9) : ENVIAR, fundoCam: [560, 1260, 1.8], ofs: { hora: 22, noite: 1 } });
}, 'tela');
// "pessoas que pensam demais na maneira como serão interpretadas"
const LIDO = pal('n8', 6);
shot(I('n8') - 0.1, (st, t, u, a, b) => {   // noite, deitado: relendo a própria mensagem
  cam(st, lerp(-20, -40, u), lerp(1260, 1240, u), lerp(2.0, 2.2, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.4, o: { hora: 23, noite: 1 }, extra: c => quartoTiago(c, t, { pose: 'cama', exp: 'preocupado', boca: 'tremendo' }) });
}, 'noite');
shot(LIDO - 0.1, (st, t, u, a, b) => {   // visualizou… "digitando"… parou. Nada.
  const dig = t > a + 0.5 && t < b - 0.6 ? 1 : 0;
  closeTela(st, t, A.QUARTO_T, null, { msgs: [MSG_T, { lado: 1, txt: 'Tudo sim kkk', lido: t > a + 0.25 ? 1 : 0 }], input: '', contato: '#3aa070', digitando: dig }, { s: 1.5, rot: -0.04, mao: 1, tecla: { id: -1, x: 110, y: 150 }, fundoCam: [-20, 1240, 1.8], escuro: 0.55, ofs: { hora: 23, noite: 1 } });
}, 'tela');

// ================= CENA 4 — o que visualiza e esquece =================
shot(I('n9') - 0.2, (st, t, u, a, b) => {   // dia: vibra, ele pega com preguiça e lê
  const seg = t > a + 0.9;
  cam(st, lerp(420, 380, u), 1330, lerp(1.7, 1.85, u));
  A.sala(st, t, A.SALA_J, { desf: 1.2, o: { noite: 0 }, extra: c => salaJuca(c, t, { cel: seg ? 'nada' : 'barriga', on: 1, vibra: seg ? 0 : 1, segura: seg ? 1 : 0, olhar: seg ? [0.8, -0.2] : [0.5, 0.6] }) });
}, 'dia');
shot(I('n10') - 0.1, (st, t, u, a, b) => {   // tela: abre, lê, polegar paira… e desiste
  const desce = easeIn(prog(t, pal('n10', 5) - 0.3, b));
  closeTela(st, t, A.SALA_J, null, { msgs: [{ lado: -1, w: 260 }, { lado: -1, w: 180 }], input: '', contato: '#8a5cc7' }, { y: lerp(960, 1750, desce), rot: lerp(0, 0.25, desce), s: 1.5, tecla: { id: -1, x: 40 + Math.sin(t * 1.5) * 40, y: 60 }, fundoCam: [400, 1300, 1.7], ofs: { noite: 0 } });
}, 'tela');
shot(pal('n10', 7) - 0.05, (st, t, u, a, b) => {   // larga o celular do lado e pega o controle
  cam(st, lerp(500, 600, u), 1300, lerp(1.45, 1.4, u));
  A.sala(st, t, A.SALA_J, { desf: 1, o: { noite: 0.05 }, extra: c => salaJuca(c, t, { cel: 'lado', on: 0, controle: 1, olhar: [1, -0.1] }) });
}, 'tv');
// "Quando percebe, já se passaram dois dias..."
const PEGA_J = pal('n11', 7);
shot(I('n11') - 0.1, (st, t, u, a, b) => {   // passagem de tempo: dia, noite, dia, noite; o celular piscando do lado
  const k = prog(t, a, b), ciclo = k * 2, nt = 0.5 - 0.5 * Math.cos(ciclo * TAU), n = Math.floor(k * 6);
  cam(st, 560, 1300, 1.35);
  A.sala(st, t, A.SALA_J, { desf: 1, o: { noite: nt }, extra: c => salaJuca(c, t, { cel: 'lado', on: Math.sin(t * 6) > 0.3 ? 1 : 0, vibra: Math.sin(t * 6) > 0.3 ? 1 : 0, controle: n % 2 ? 0 : 1, sentado: n % 3 === 1, olhar: [1, -0.1], pizza: n >= 2 }) });
  st.camada(0, c => { c.save(); c.globalAlpha = 0.2 * (1 - ((k * 6) % 1)); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); });
}, 'tv');
shot(PEGA_J - 0.05, (st, t, u, a, b) => {   // pega o celular: mensagens, "???", ligações perdidas
  const base0 = a + 0.1, msgs = [{ lado: -1, w: 260 }, { lado: -1, w: 180 }, { lado: -1, icone: '?', k: prog(t, base0, base0 + 0.1) }, { lado: -1, icone: 'ligacao', k: prog(t, base0 + 0.35, base0 + 0.45) }, { lado: -1, icone: '?', k: prog(t, base0 + 0.6, base0 + 0.7) }, { lado: -1, icone: 'ligacao', k: prog(t, base0 + 0.85, base0 + 0.95) }, { lado: -1, icone: 'ligacao', k: prog(t, base0 + 1.05, base0 + 1.15) }];
  closeTela(st, t, A.SALA_J, null, { msgs, input: '', contato: '#8a5cc7', teclado: 0 }, { s: 1.5, tecla: { id: -1, x: 100, y: 300 }, fundoCam: [400, 1300, 1.7], ofs: { noite: 1 } });
}, 'tela');
const POL = pal('n11', 13);
shot(pal('n11', 12) - 0.05, (st, t, u, a, b) => {   // luzes de viatura pela janela: ele arregala os olhos
  const v = sstep(a, a + 0.3, t), f = Math.sin(t * 16) > 0;
  cam(st, lerp(480, 500, u), lerp(1240, 1220, u), lerp(1.55, 1.7, u));
  A.sala(st, t, A.SALA_J, { desf: 1.1, o: { noite: 1, viatura: v }, extra: c => { salaJuca(c, t, { cel: 'nada', segura: 1, on: 1, olhar: [1, -0.3] }); J.olhoTam = 1.3; J.palp = 0; J.exp = 'choque'; J.boca = 'o'; } });
  st.camada(0, c => { c.save(); c.globalAlpha = 0.18 * v; c.fillStyle = f ? '#ff2a2a' : '#2a5aff'; c.fillRect(0, 0, W, H); c.restore(); });
}, 'noite');
// "Isso pode acontecer por distração..."
shot(I('n12') - 0.1, (st, t, u, a, b) => {   // close: encara a conversa, pensa, não sabe o que dizer
  deitado(J, JX, JY, t, 3); const [hx, hy] = J.cabeca();
  cam(st, hx + 60, hy - 40, lerp(2.6, 2.75, u));
  A.sala(st, t, A.SALA_J, { desf: 1.8, o: { noite: 1 }, extra: c => { salaJuca(c, t, { cel: 'nada', segura: 1, on: 1, olhar: t < a + 1.6 ? [0.9, -0.2] : [0, -1] }); } });
}, 'noite');
const TRAVA = pal('n12', 8);
shot(pal('n12', 7) - 0.05, (st, t, u, a, b) => {   // tela: polegar no botão lateral → tela apagada
  const off = sstep(TRAVA, TRAVA + 0.1, t);
  closeTela(st, t, A.SALA_J, null, { msgs: [{ lado: -1, w: 260 }, { lado: -1, w: 180 }, { lado: -1, icone: '?' }, { lado: -1, icone: 'ligacao' }, { lado: -1, icone: '?' }, { lado: -1, icone: 'ligacao' }, { lado: -1, icone: 'ligacao' }], input: '', contato: '#8a5cc7', teclado: 0, brilho: 1 - off }, { s: 1.5, mao: 1, tecla: { id: -1, x: 220, y: lerp(-60, -150, prog(t, a, TRAVA)) }, fundoCam: [400, 1300, 1.7], ofs: { noite: 1 } });
  st.camada(0, c => { if (off > 0) { c.save(); c.globalAlpha = off; c.beginPath(); c.roundRect(540 - 327, 960 - 672, 654, 1344, 60); c.fillStyle = '#060608'; c.fill(); c.restore(); } });
}, 'tela');
shot(pal('n12', 10) - 0.05, (st, t, u, a, b) => {   // larga o celular e volta para a TV como se nada tivesse acontecido
  const k = prog(t, a, a + 0.8);
  cam(st, lerp(520, 560, u), 1300, lerp(1.6, 1.5, u));
  A.sala(st, t, A.SALA_J, { desf: 1.1, o: { noite: 1 }, extra: c => salaJuca(c, t, { cel: k > 0.5 ? 'lado' : 'nada', segura: k < 0.5 ? 1 : 0, on: 0, controle: k > 0.5 ? 1 : 0, olhar: k > 0.5 ? [1, -0.1] : [0.3, -0.6] }) });
}, 'tv');

// ================= CENA 5 — os três na mesa =================
const MX = [270, 540, 810];
function mesaTres(c, t, { olhamCamera = 0, cai = 0 } = {}) {
  for (const x of MX) A.cadeira(c, x, '#5a3a24', 1);
  // Caio: responde no meio da conversa
  senta(C, MX[0], t, 1); digita(C, t, 1.3, -10); C.olhar = [0.9, 0.2]; C.rostoX = 8; C.exp = 'feliz'; C.boca = Math.sin(t * 5) > 0 ? 'aberta' : 'sorriso';
  // Tiago: digita… apaga… preocupado
  senta(TG, MX[1], t, 2); digita(TG, t, Math.sin(t * 1.3) > 0 ? 0.5 : 0, -10); TG.exp = 'preocupado'; TG.boca = 'lado';
  // Juca: apalpa os bolsos procurando o celular
  senta(J, MX[2], t, 3); const w = Math.sin(t * 6); J.ik(-1, -76, -150 + w * 14, true); J.ik(1, 80, -150 - w * 14, true); J.olhar = [Math.sin(t * 2.2), 0.6]; J.rostoX = 6 * Math.sin(t * 2.2); J.exp = 'preocupado'; J.boca = 'reta';
  if (olhamCamera > 0) for (const [i, P] of [[0, C], [1, TG], [2, J]]) { const v = clamp(olhamCamera * 3 - i * 0.4); if (v > 0.5) { P.olhar = [0, 0]; P.rostoX = 0; P.headTilt = 0; } }
  if (olhamCamera > 0.5) { C.exp = 'feliz'; C.boca = 'sorriso'; TG.boca = 'forcado'; TG.sorrisoW = 0.8; J.exp = 'normal'; J.boca = 'reta'; J.palp = 0.35; J.ik(-1, -70, -84, true); J.ik(1, 70, -84, true); }
  A.celDeitado(c, MX[2] + 40, SOFA_TOPO + 6, 0.45, t, { on: 1, vibra: Math.sin(t * 3) > 0 ? 1 : 0 });   // está embaixo dele
  C.draw(c, t); TG.draw(c, t); J.draw(c, t);
  A.mesa(c, 120, 960, { toalha: '#efe6d2' });
  A.xicara(c, 360, MESA_TOPO - 4, 0.8, t); A.xicara(c, 620, MESA_TOPO - 4, 0.8, t); A.xicara(c, 880, MESA_TOPO - 4, 0.8, t);
}
shot(I('n13') - 0.25, (st, t, u, a, b) => {   // a mesa: cada um no seu mundinho
  cam(st, lerp(600, 520, easeInOut(u)), 1330, lerp(1.25, 1.35, u));
  A.sala(st, t, A.CAFE, { desf: 1, extra: c => mesaTres(c, t) });
}, 'cafe');
shot(pal('n13', 6) - 0.05, (st, t, u, a, b) => {   // close: o celular do Juca vibrando embaixo dele, e ele procurando
  senta(J, MX[2], t, 3); const [hx, hy] = J.cabeca();
  cam(st, MX[2] - 20, lerp(1330, 1300, u), lerp(2.3, 2.45, u));
  A.sala(st, t, A.CAFE, { desf: 1.6, extra: c => { mesaTres(c, t); } });
}, 'cafe');
shot(I('n14') - 0.1, (st, t, u, a, b) => {   // os três olham para a câmera
  const v = prog(t, pal('n14', 4), pal('n14', 8));
  cam(st, 540, lerp(1320, 1290, easeInOut(u)), lerp(1.3, 1.55, easeInOut(u)));
  A.sala(st, t, A.CAFE, { desf: 1, extra: c => mesaTres(c, t, { olhamCamera: v }) });
}, 'cafe');

// ---------- luz e cor por ambiente ----------
const LUZES = {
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
const lim = [0, I('n2') - 0.15, I('n6') - 0.2, I('n9') - 0.2, I('n13') - 0.25, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
