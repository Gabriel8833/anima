// PESSOAS QUE QUEREM ATENÇÃO, MAS NÃO SABEM PEDIR — comédia cotidiana, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/atencao.js';
import { PISO, RODAPE, SOFA_TOPO, MESA_TOPO } from '../../../cenarios/atencao.js';
import { andreA, duduM, lipeT, brunoD } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;
const PELE = '#fbf7ef';

// ---------- elenco ----------
const AN = andreA(), DU = duduM(), LI = lipeT(), BR = brunoD();
const TODOS = [AN, DU, LI, BR];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombraProj = false; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.aperta = 0; P.olhoTam = P.olhoTamBase; return P; }; }
const rL = LI.reset.bind(LI); LI.reset = () => { rL(); LI.palp = 0.3; return LI; };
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

// ================= cômodos de cada um =================
// celular largado no sofá, encostado na almofada (dá pra ver a tela)
function celSofa(c, x, t, { on = 0, vibra = 0, s = 0.9 } = {}) {
  c.save(); c.translate(x + (vibra ? Math.sin(t * 70) * 4 : 0), SOFA_TOPO + 6); c.rotate(-0.42); c.scale(s, s);
  if (on) glow(c, 0, -60, 150, '#9ad8ff', 0.6);
  rrect(c, -30, -118, 60, 118, 10, '#18181e', { lw: 4 }); rrect(c, -24, -110, 48, 102, 6, on ? '#bfe4ff' : '#2a3040', { stroke: null });
  if (on) { rrect(c, -18, -96, 36, 18, 5, '#ffffff', { stroke: null }); circle(c, -10, -87, 5, '#8a5cc7', { stroke: null }); }
  else line(c, [[-14, -100], [6, -30]], 'rgba(255,255,255,0.12)', 6);
  c.restore();
  if (vibra) for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) shape(c, cc => cc.arc(x - 20, SOFA_TOPO - 40, 60 + k * 20, sd > 0 ? -0.6 : Math.PI - 0.6, sd > 0 ? 0.4 : Math.PI + 0.4), null, { stroke: 'rgba(255,255,255,0.55)', lw: 4 });
}
const AX = 400, SOFA_A = '#7a6a8a';
// André no sofá (sala azul, abajur aceso)
function salaAndre(c, t, { pose = 'segura', cel = null, quica = 0, fn = null } = {}) {
  A.sofa(c, AX, SOFA_A, 600);
  senta(AN, AX, t, 1, quica); AN.boca = 'reta'; AN.exp = 'normal';
  if (pose === 'segura') { digita(AN, t, 0, 10); }
  if (pose === 'digita') { digita(AN, t, 1, 10); }
  fn?.(AN);
  AN.draw(c, t);
  if (cel) celSofa(c, cel.x ?? 560, t, { on: cel.on ?? 0, vibra: cel.vibra ?? 0 });
  A.sofaFrente(c, AX, SOFA_A, 600);
  A.planta(c, 960, 0.8);
}
const fundoAndre = c => { A.sofa(c, AX, SOFA_A, 600); A.sofaFrente(c, AX, SOFA_A, 600); A.planta(c, 960, 0.8); };
// Dudu deitado na cama
function camaDudu(c, t, { fn = null } = {}) {
  A.planta(c, 960, 0.8); A.camaT(c, -260, 220);
  deitado(DU, 140, 1410, t, 2); DU.ik(1, 110, -250, false); DU.maoD = A.celMao(1); DU.olhar = [0.2, -0.9]; DU.exp = 'normal'; DU.boca = 'sorriso';
  fn?.(DU);
  luz({ dir: -1, tintaA: 0.07 }); DU.draw(c, t); luz({ dir: 1, tintaA: 0.12 }); A.cadeiraEsc(c, 760, 0.85); A.escrivaninha(c, 760, 400, t);
}
const fundoDudu = c => { A.planta(c, 960, 0.8); A.camaT(c, -260, 220); A.cadeiraEsc(c, 760, 0.85); A.escrivaninha(c, 760, 400, 0); };
// Lipe no sofá ao entardecer
const LX = 400, SOFA_L = '#5a6a7a', DUSK = 0.55;
function salaLipe(c, t, { fn = null, cel = { x: 620, on: 0 } } = {}) {
  A.sofa(c, LX, SOFA_L, 560);
  senta(LI, LX, t, 3); LI.olhar = [0.1, 1]; LI.headTilt = 0.05; LI.exp = 'normal'; LI.palp = 0.45; LI.boca = 'triste';
  LI.ik(-1, -54, -112, true); LI.ik(1, 54, -112, true); LI.frente = [true, true];
  const sus = Math.max(0, Math.sin(t * 0.9)); LI.squash = 0.02 * sus;
  fn?.(LI);
  LI.draw(c, t);
  if (cel) celSofa(c, cel.x, t, { on: cel.on ?? 0, vibra: cel.vibra ?? 0 });
  A.sofaFrente(c, LX, SOFA_L, 560);
}
const fundoLipe = c => { A.sofa(c, LX, SOFA_L, 560); A.sofaFrente(c, LX, SOFA_L, 560); };
// Bruno no apartamento
const BX = 470, SOFA_B = '#3a6a6a';
const fundoBruno = c => { A.sofa(c, BX, SOFA_B, 520); A.sofaFrente(c, BX, SOFA_B, 520); };
function luzTeatral(st, a, x = 540, y = 900) { if (a <= 0) return; st.camada(0, c => { c.save(); const g = c.createRadialGradient(x, y, 120, x, y, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(5,2,8,${0.75 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function fade(st, a) { if (a <= 0) return; st.camada(0, c => { c.save(); c.globalAlpha = clamp(a); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }); }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'andre') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — o "oi" =================
const P1 = pal('n1', 2) - 0.1;
shot(0, (st, t, u, a, b) => {   // André no sofá, celular nas mãos, mordendo o lábio; a perna não para
  cam(st, lerp(420, 400, u), lerp(1240, 1210, u), lerp(1.75, 2.1, easeInOut(u)));
  A.sala(st, t, A.SALA_C, { desf: 1.3, extra: c => salaAndre(c, t, { quica: 0.4, fn: P => { P.boca = 'torto'; P.olhar = [0.1, 0.9]; P.exp = 'preocupado'; } }) });
  fade(st, 1 - prog(t, 0, 0.35));
});
const OI1 = P1 + 0.25, APG = P1 + 0.75, OI2 = P1 + 1.35;
shot(P1, (st, t, u, a, b) => {   // tela: abre a conversa, digita "oi"… apaga… digita de novo
  let inp = t < APG ? digitado('oi', t, OI1, OI1 + 0.2) : t < APG + 0.25 ? digitado('oi', t, 0, 1, 1, APG, APG + 0.2) : digitado('oi', t, OI2, OI2 + 0.2);
  if (t > APG && t < OI2) inp = t < APG + 0.2 ? 'oi'.slice(0, Math.ceil(2 * (1 - prog(t, APG, APG + 0.2)))) : '';
  const tec = t < APG ? teclaDe(inp.length + 2) : t < OI2 - 0.1 ? { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 } : teclaDe(inp.length + 2);
  closeTela(st, t, A.SALA_C, fundoAndre, { msgs: [], input: inp, contato: '#3aa0e8' }, { s: lerp(1.5, 1.56, u), tecla: tec, fundoCam: [400, 1230, 1.8] });
}, 'tela');
const RESP = pal('n1', 7) - 0.05;
shot(RESP, (st, t, u, a, b) => {   // respira fundo, fecha os olhos… coragem
  const r = Math.sin(prog(t, a, b - 0.2) * Math.PI);
  base(AN, AX, PISO, t, 1); const [hx, hy] = AN.cabeca();
  cam(st, hx + 20, hy + 40, lerp(2.5, 2.7, u));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => salaAndre(c, t, { fn: P => { P.squash = -0.05 * r; P.olhar = [0, r > 0.5 ? -0.6 : 0.9]; P.piscar = r > 0.4 ? 1 : 0; P.boca = r > 0.3 ? 'bico' : 'reta'; P.headTilt = -0.06 * r; } }) });
});
const ENV1 = pal('n1', 10) + 0.15;
shot(pal('n1', 10) - 0.1, (st, t, u, a, b) => {   // aperta enviar: "oi"
  const msgs = [{ lado: 1, txt: 'oi', k: prog(t, ENV1, ENV1 + 0.15) }];
  closeTela(st, t, A.SALA_C, fundoAndre, { msgs, input: t < ENV1 ? 'oi' : '', contato: '#3aa0e8' }, { s: 1.56, tecla: t < ENV1 + 0.2 ? ENVIAR : { id: -1, x: 120, y: 200 }, fundoCam: [400, 1230, 1.8] });
}, 'tela');

// ================= CENA 2 — "nada não" =================
const VIB_A = pal('n2', 8) - 0.25;
shot(I('n2') - 0.15, (st, t, u, a, b) => {   // espera: a câmera chega no rosto; sem piscar; vibra → pulo
  base(AN, AX, PISO, t, 1); const [hx, hy] = AN.cabeca(); const pulo = impulse(t, VIB_A, 0.02, 0.25);
  cam(st, lerp(hx + 10, hx, u), lerp(hy + 140, hy + 30, easeInOut(u)), lerp(1.9, 3.0, easeInOut(u)), shake(t, pulo * 1.5));
  A.sala(st, t, A.SALA_C, { desf: 2, extra: c => salaAndre(c, t, { quica: t < VIB_A ? 0.5 : 0, fn: P => { P.olhar = [0, 0.9]; P.piscar = 0; P.olhoTam = lerp(1.0, 1.2, u); P.boca = 'tremendo'; P.exp = 'preocupado'; if (t > VIB_A) { P.exp = 'choque'; P.boca = 'o'; P.jump = 30 * Math.sin(prog(t, VIB_A, VIB_A + 0.3) * Math.PI); P.olhoTam = 1.35; } } }) });
});
const FALA = pal('n2', 9) - 0.05;
shot(pal('n2', 8) - 0.1, (st, t, u, a, b) => {   // tela: "Fala" — na hora
  closeTela(st, t, A.SALA_C, fundoAndre, { msgs: [{ lado: 1, txt: 'oi', lido: 1 }, { lado: -1, txt: 'Fala', k: prog(t, FALA, FALA + 0.15) }], input: '', contato: '#3aa0e8' }, { s: 1.56, tecla: { id: -1, x: 60, y: 40 }, fundoCam: [400, 1230, 1.8] });
}, 'tela');
shot(pal('n2', 10) - 0.05, (st, t, u, a, b) => {   // pânico: e agora? olhos indo e vindo
  base(AN, AX, PISO, t, 1); const [hx, hy] = AN.cabeca();
  cam(st, hx - 30, hy + 20, lerp(2.7, 2.85, u));
  A.sala(st, t, A.SALA_C, { desf: 2, extra: c => salaAndre(c, t, { fn: P => { P.olhar = [Math.sin(t * 9) * 0.8, 0.3]; P.rostoX = 4 * Math.sin(t * 9); P.exp = 'medo'; P.boca = 'torto'; P.suor = 1; P.olhoTam = 1.15; } }) });
});
const NADA0 = pal('n2', 12), NADA_E = I('n3') + 0.05;
shot(NADA0 - 0.05, (st, t, u, a, b) => {   // digita umas letras… apaga… "Nada não" → enviar
  const m1 = NADA0 + 0.35, m2 = m1 + 0.2, m3 = NADA_E - 0.2;
  let inp = t < m1 ? 120 * prog(t, NADA0, m1) : t < m2 ? 120 * (1 - prog(t, m1, m2)) : null;
  if (inp === null) inp = t < NADA_E ? digitado('Nada não', t, m2 + 0.05, m3) : '';
  if (typeof inp === 'number' && inp < 2) inp = '';
  const msgs = [{ lado: 1, txt: 'oi', lido: 1 }, { lado: -1, txt: 'Fala' }, { lado: 1, txt: 'Nada não', k: prog(t, NADA_E, NADA_E + 0.15) }];
  const tec = t > m3 ? ENVIAR : (t > m1 && t < m2) ? { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 } : teclaDe(Math.floor(t * 14));
  closeTela(st, t, A.SALA_C, fundoAndre, { msgs, input: inp, contato: '#3aa0e8' }, { s: 1.56, rot: 0.02, tecla: tec, fundoCam: [400, 1230, 1.8] });
}, 'tela');
const JOGA = pal('n3', 1) - 0.05;
shot(JOGA, (st, t, u, a, b) => {   // joga o celular no sofá e cruza os braços, fingindo que nem liga
  const k = prog(t, a + 0.15, a + 0.55), voa = k > 0 && k < 1;
  cam(st, lerp(470, 480, u), 1290, lerp(1.6, 1.68, u));
  A.sala(st, t, A.SALA_C, { desf: 1.2, extra: c => {
    A.sofa(c, AX, SOFA_A, 600);
    senta(AN, AX, t, 1);
    if (k <= 0) { digita(AN, t, 0, 10); AN.olhar = [0, 0.9]; AN.boca = 'reta'; }
    else if (k < 1) { AN.ik(1, lerp(40, 150, k), lerp(-200, -260, k), false); AN.ik(-1, -50, -150, true); AN.olhar = [0.8, 0.2]; AN.boca = 'reta'; }
    else { AN.ik(-1, 40, -168, true); AN.ik(1, -40, -158, true); AN.frente = [true, true]; AN.olhar = [-0.8, -0.2]; AN.rostoX = -8; AN.boca = 'bico'; AN.headTilt = -0.08; }
    AN.draw(c, t);
    const [mx, my] = AN.mao(1);
    if (voa) { const x = lerp(mx, 560, k), y = lerp(my, SOFA_TOPO, k) - Math.sin(k * Math.PI) * 120; c.save(); c.translate(x, y); c.rotate(k * 7); A.celMao(1)(c, 1, t); c.restore(); }
    if (k >= 1) celSofa(c, 560, t);
    A.sofaFrente(c, AX, SOFA_A, 600); A.planta(c, 960, 0.8);
  } });
});
shot(pal('n3', 4), (st, t, u, a, b) => {   // de canto de olho: o rosto virado, os olhos grudados no celular
  base(AN, AX, PISO, t, 1); const [hx, hy] = AN.cabeca(); const esp = Math.sin(t * 2.6);
  cam(st, lerp(hx + 140, hx + 120, u), hy + 60, lerp(2.2, 2.35, u));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => salaAndre(c, t, { pose: 'nada', cel: { x: 560, on: 0 }, fn: P => { P.ik(-1, 40, -168, true); P.ik(1, -40, -158, true); P.frente = [true, true]; P.rostoX = -10; P.headTilt = -0.06; P.olhar = [esp > -0.3 ? 1 : -0.6, 0.7]; P.boca = 'bico'; P.lean = esp > -0.3 ? 0.05 : 0; } }) });
});

// ================= CENA 3 — memes =================
shot(I('n4') - 0.25, (st, t, u, a, b) => {   // Dudu deitado rolando a tela e rindo sozinho
  cam(st, lerp(-20, -40, u), lerp(1270, 1250, u), lerp(1.9, 2.1, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.3, o: { hora: 20, noite: 0.7 }, extra: c => camaDudu(c, t, { fn: P => { const ri = t > a + 0.6; P.boca = ri ? 'aberta' : 'sorriso'; P.exp = ri ? 'feliz' : 'normal'; if (ri) P.y += Math.sin(t * 30) * 3; } }) });
}, 'quarto');
const V1 = pal('n4', 6), M1 = pal('n4', 7), Q1 = pal('n4', 9) + 0.1;
shot(pal('n4', 5) - 0.05, (st, t, u, a, b) => {   // tela: manda o vídeo, o meme, a imagem aleatória
  const msgs = [{ lado: 1, img: A.imgCachorro, k: prog(t, V1, V1 + 0.15) }, { lado: 1, img: A.imgGato, k: prog(t, M1, M1 + 0.15) }, { lado: 1, img: A.imgAbacaxi, k: prog(t, Q1, Q1 + 0.15) }];
  const perto = [V1, M1, Q1].some(x => t > x - 0.25 && t < x + 0.05);
  closeTela(st, t, A.QUARTO_T, fundoDudu, { msgs, input: '', contato: '#e2a040' }, { s: lerp(1.5, 1.56, u), tecla: perto ? ENVIAR : { id: -1, x: 80, y: 140 }, fundoCam: [-20, 1260, 1.8], ofs: { hora: 20, noite: 0.7 }, escuro: 0.5 });
}, 'tela');
shot(pal('n4', 11) - 0.05, (st, t, u, a, b) => {   // do outro lado: o celular do amigo em cima da mesa, notificação em cima de notificação
  const n = 2 + 8 * prog(t, a + 0.1, b - 0.1);
  cam(st, 540, 1300, 1.4);
  A.sala(st, t, A.COZINHA, { desf: 5, extra: c => {} });
  st.overlay('#0a0810', 0.3);
  st.camada(0, c => { const vib = Math.sin(t * 70) * 5 * (((n % 1) < 0.3) ? 1 : 0); A.telaBloqueio(c, 540 + vib, 980, lerp(1.4, 1.48, u), { n, t, cor: '#e2a040' }); });
}, 'tela');
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // nem olha o vídeo: os olhos grudados no topo da conversa, esperando
  deitado(DU, 140, 1410, t, 2); const [hx, hy] = DU.cabeca();
  cam(st, hx + 60, hy - 10, lerp(2.6, 2.75, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.8, o: { hora: 20, noite: 0.7 }, extra: c => camaDudu(c, t, { fn: P => { P.olhar = [0.3, -1]; P.piscar = 0; P.boca = 'bico'; P.exp = 'normal'; P.olhoTam = 1.12; P.pernas = [{ p: [-16, 0], j: [-18, -80] }, { p: [16 + Math.sin(t * 12) * 20, 0], j: [18, -80] }]; } }) });
}, 'quarto');
const DIG = pal('n5', 8);
shot(pal('n5', 7) - 0.05, (st, t, u, a, b) => {   // o cachorro dançando no vídeo… e o polegar batucando ao lado, impaciente
  const msgs = [{ lado: 1, img: A.imgGato }, { lado: 1, img: A.imgAbacaxi }, { lado: 1, img: A.imgCachorroTocando }];
  closeTela(st, t, A.QUARTO_T, fundoDudu, { msgs, input: '', contato: '#e2a040', digitando: t > DIG ? 1 : 0, teclado: 0 }, { y: 800, s: 1.5, tecla: { id: -1, x: 150 + Math.sin(t * 14) * 10, y: 360 - Math.abs(Math.sin(t * 14)) * 30 }, fundoCam: [-20, 1260, 1.8], ofs: { hora: 20, noite: 0.7 }, escuro: 0.5 });
}, 'tela');
const RI = I('n6') + 0.1;
shot(I('n6') - 0.1, (st, t, u, a, b) => {   // o amigo responde com risada
  const msgs = [{ lado: 1, img: A.imgAbacaxi }, { lado: 1, img: A.imgCachorroTocando }, { lado: -1, icone: 'risada', k: prog(t, RI, RI + 0.15) }];
  closeTela(st, t, A.QUARTO_T, fundoDudu, { msgs, input: '', contato: '#e2a040', digitando: t < RI ? 1 : 0, teclado: 0 }, { y: 800, s: 1.5, tecla: { id: -1, x: 150, y: 360 }, fundoCam: [-20, 1260, 1.8], ofs: { hora: 20, noite: 0.7 }, escuro: 0.5 });
}, 'tela');
shot(pal('n6', 2) - 0.05, (st, t, u, a, b) => {   // sorriso de orelha a orelha, chuta o ar… e já volta a procurar mais
  const vol = t > b - 0.5;
  cam(st, lerp(0, 20, u), lerp(1250, 1240, u), lerp(2.1, 2.2, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.4, o: { hora: 20, noite: 0.7 }, extra: c => camaDudu(c, t, { fn: P => { P.exp = 'feliz'; P.boca = vol ? 'sorriso' : 'aberta'; P.olhar = [0.2, -0.9]; if (!vol) { const ch = Math.sin(t * 22) * 30; P.pernas = [{ p: [-16 + ch, -20], j: [-18, -80] }, { p: [16 - ch, -20], j: [18, -80] }]; P.y -= 6 + Math.abs(Math.sin(t * 22)) * 6; } } }) });
}, 'quarto');

// ================= CENA 4 — "tá tudo bem" =================
shot(I('n7') - 0.3, (st, t, u, a, b) => {   // entardecer: sentado no sofá olhando para o chão
  cam(st, lerp(560, 480, easeInOut(u)), lerp(1300, 1270, u), lerp(1.3, 1.55, easeInOut(u)));
  A.sala(st, t, A.SALA_J, { desf: 1, o: { noite: DUSK }, extra: c => salaLipe(c, t) });
}, 'dusk');
shot(pal('n7', 5) - 0.05, (st, t, u, a, b) => {   // espera alguém perceber: os olhos vão até o celular… e voltam pro chão
  base(LI, LX, PISO, t, 3); const [hx, hy] = LI.cabeca(); const v = prog(t, a + 0.5, a + 0.8) * (1 - prog(t, b - 0.7, b - 0.4));
  cam(st, hx + 70, hy + 60, lerp(2.3, 2.45, u));
  A.sala(st, t, A.SALA_J, { desf: 1.8, o: { noite: DUSK }, extra: c => salaLipe(c, t, { fn: P => { P.olhar = [lerp(0.1, 1, v), lerp(1, 0.6, v)]; P.rostoX = 6 * v; } }) });
}, 'dusk');
const BUZZ_L = I('n8') - 0.3;
shot(pal('n7', 10) - 0.05, (st, t, u, a, b) => {   // o celular apagado no sofá; os dedos chegam perto… e recuam
  const dd = Math.sin(prog(t, a + 0.2, b - 0.2) * Math.PI);
  cam(st, lerp(530, 540, u), SOFA_TOPO - 160, lerp(2.15, 2.25, u));
  A.sala(st, t, A.SALA_J, { desf: 2, o: { noite: DUSK }, extra: c => salaLipe(c, t, { cel: { x: 620, on: t > BUZZ_L ? 1 : 0, vibra: t > BUZZ_L ? 1 : 0 }, fn: P => { P.ik(1, lerp(54, 170, dd), lerp(-112, -40, dd), true); } }) });
}, 'dusk');
const TB = pal('n8', 2), L0 = TB + 0.3, L1 = pal('n8', 5), DEL0 = pal('n8', 6) - 0.15, DEL1 = DEL0 + 0.25, SIM1 = pal('n8', 7) + 0.05, ENV_L = SIM1 + 0.15;
shot(I('n8') - 0.1, (st, t, u, a, b) => {   // "Tá tudo bem?" — escreve um textão sincero… para… apaga tudo… "Tá sim"
  let inp = '';
  if (t > L0 && t < DEL0) inp = 280 * prog(t, L0, L1);
  else if (t >= DEL0 && t < DEL1) inp = 280 * (1 - prog(t, DEL0, DEL1));
  else if (t >= DEL1 && t < ENV_L) inp = digitado('Tá sim', t, DEL1 + 0.05, SIM1);
  if (typeof inp === 'number' && inp < 2) inp = '';
  const msgs = [{ lado: -1, txt: 'Tá tudo bem?', k: prog(t, TB, TB + 0.15) }, { lado: 1, txt: 'Tá sim', k: prog(t, ENV_L, ENV_L + 0.15) }];
  const tec = t < L0 ? { id: -1, x: 80, y: 120 } : t < L1 ? teclaDe(Math.floor(t * 15)) : t < DEL0 ? { id: -1, x: 60, y: 60 } : t < DEL1 ? { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 } : t < SIM1 ? teclaDe(Math.floor(t * 15)) : ENVIAR;
  closeTela(st, t, A.SALA_J, fundoLipe, { msgs, input: inp, contato: '#8a5cc7' }, { s: lerp(1.52, 1.58, u), tecla: tec, fundoCam: [400, 1250, 1.8], ofs: { noite: DUSK } });
}, 'tela');
shot(ENV_L + 0.35, (st, t, u, a, b) => {   // larga o celular do lado e volta a olhar pro nada; o sorriso forçado se desfaz
  const k = prog(t, a, a + 0.5);
  base(LI, LX, PISO, t, 3); const [hx, hy] = LI.cabeca();
  cam(st, lerp(hx + 40, hx + 30, u), hy + 80, lerp(2.0, 2.15, u));
  A.sala(st, t, A.SALA_J, { desf: 1.6, o: { noite: DUSK + 0.05 }, extra: c => salaLipe(c, t, { cel: { x: 620, on: 0 }, fn: P => { P.olhar = [0, 0.4]; P.boca = k < 0.6 ? 'forcado' : 'triste'; P.sorrisoW = 0.7 * (1 - k); P.palp = 0.5; } }) });
}, 'dusk');

// ================= CENA 5 — o drama dos dez minutos =================
const H0 = 21;
shot(I('n9') - 0.25, (st, t, u, a, b) => {   // manda a mensagem
  const E1 = a + 0.4;
  closeTela(st, t, A.APTO_B, fundoBruno, { msgs: [{ lado: 1, w: 240, k: prog(t, E1, E1 + 0.15) }], input: t < E1 ? 220 : '', contato: '#3ab060' }, { s: 1.54, tecla: t < E1 + 0.2 ? ENVIAR : { id: -1, x: 120, y: 200 }, fundoCam: [470, 1250, 1.7], ofs: { hora: H0 } });
}, 'tela');
shot(pal('n9', 3) - 0.05, (st, t, u, a, b) => {   // olha o relógio… o celular… o relógio
  const ph = Math.floor((t - a) / 0.45) % 2;
  cam(st, lerp(470, 450, u), 1180, lerp(1.45, 1.55, u));
  A.sala(st, t, A.APTO_B, { desf: 1, o: { hora: H0 + 0.01 * u }, extra: c => { fundoBruno(c); base(BR, 640, PISO, t, 4); digita(BR, t, 0, 0); BR.exp = 'preocupado'; BR.boca = 'reta';
    if (ph === 0) { BR.olhar = [-1, -0.8]; BR.rostoX = -10; BR.headTilt = -0.1; } else { BR.olhar = [0, 0.9]; BR.rostoX = 0; }
    BR.draw(c, t); } });
}, 'bruno');
const DZ = pal('n9', 11);
shot(pal('n9', 7) - 0.05, (st, t, u, a, b) => {   // anda de um lado pro outro: abre a conversa, fecha, abre…
  const per = 1.3, ph = ((t - a) % per) / per, dir = Math.floor((t - a) / per) % 2 ? -1 : 1, x = dir > 0 ? lerp(200, 760, ph) : lerp(760, 200, ph);
  const hr = H0 + lerp(0.02, 0.14, prog(t, a, b));
  cam(st, 480, 1230, 1.3);
  A.sala(st, t, A.APTO_B, { desf: 1, o: { hora: hr }, extra: c => { fundoBruno(c); anda(BR, x, t, { vel: 10, dir, o: 4 });
    const olha = Math.sin(t * 4.5) > 0; if (olha) { digita(BR, t, 0, 10); BR.exp = 'preocupado'; BR.boca = 'triste'; } else { BR.ik(1, 40, -110, true); BR.maoD = A.celMao(0); BR.ik(-1, -40, -260, true); BR.frente = [true, true]; BR.olhar = [0, -0.6]; BR.exp = 'preocupado'; BR.boca = 'o'; }
    BR.draw(c, t); } });
}, 'bruno');
shot(DZ - 0.05, (st, t, u, a, b) => {   // para no meio da sala, abre o celular de novo: nada. Bufa.
  base(BR, 560, PISO, t, 4); const [hx, hy] = BR.cabeca();
  cam(st, hx - 20, hy + 120, lerp(2.0, 2.15, u));
  A.sala(st, t, A.APTO_B, { desf: 1.6, o: { hora: H0 + 0.15 }, extra: c => { fundoBruno(c); base(BR, 560, PISO, t, 4); digita(BR, t, 0, 20); BR.exp = 'raiva'; BR.boca = 'torto'; BR.squash = 0.03 * Math.sin(t * 6); BR.draw(c, t); } });
}, 'bruno');
const DEZ = pal('n9', 14) - 0.05, DEZ2 = I('n10') + 0.3;
shot(DEZ, (st, t, u, a, b) => {   // close no relógio: o ponteiro já passou dos dez minutos
  const m = lerp(2, 10, easeInOut(prog(t, a, b - 0.15)));
  cam(st, 330, 1000, lerp(3.0, 3.5, u), shake(t, impulse(t, b - 0.15, 0.03, 0.3)));
  A.sala(st, t, A.APTO_B, { desf: 0.3, o: { hora: H0 + m / 60 } });
}, 'bruno');
shot(DEZ2, (st, t, u, a, b) => {   // o rosto: choque
  base(BR, 560, PISO, t, 4); const [hx, hy] = BR.cabeca();
  cam(st, hx, hy + 20, lerp(3.0, 3.3, u), shake(t, impulse(t, a + 0.05, 0.02, 0.25)));
  A.sala(st, t, A.APTO_B, { desf: 2, o: { hora: H0 + 10 / 60 }, extra: c => { fundoBruno(c); base(BR, 560, PISO, t, 4); digita(BR, t, 0, -40); BR.exp = 'choque'; BR.boca = 'grito'; BR.olhoTam = 1.4; BR.piscar = 0; BR.draw(c, t); } });
}, 'bruno');
const VIB_B = E('n11') - 0.3;
shot(I('n11') - 0.1, (st, t, u, a, b) => {   // mão no peito, olhar pro teto… e desaba no sofá: esquecido pela humanidade
  const cai = easeInOut(prog(t, a + 1.3, a + 2.0)), lu = sstep(a, a + 0.6, t);
  cam(st, lerp(540, 510, u), lerp(1120, 1180, u), lerp(2.0, 2.4, easeInOut(u)));
  A.sala(st, t, A.APTO_B, { desf: 1.2, o: { hora: H0 + 0.18 }, extra: c => { A.sofa(c, BX, SOFA_B, 520);
    if (cai <= 0) base(BR, 560, PISO, t, 4);
    else { senta(BR, lerp(560, BX + 40, cai), t, 4); BR.jump = 90 * (1 - cai); BR.lean = -0.1 * cai; BR.headTilt = -0.15 - 0.1 * cai; }
    BR.ik(1, 6, -190, true); BR.frente = [false, true]; BR.ik(-1, cai > 0.5 ? -20 : -110, cai > 0.5 ? -300 : -250, cai > 0.5);
    BR.olhar = [0, -1]; if (cai <= 0) BR.headTilt = -0.15; BR.exp = 'preocupado'; BR.boca = 'triste'; BR.mareja = 0.8; BR.palp = 0.25;
    BR.draw(c, t); A.sofaFrente(c, BX, SOFA_B, 520);
    celSofa(c, BX + 170, t, { on: t > VIB_B ? 1 : 0, vibra: t > VIB_B ? 1 : 0 }); } });
  luzTeatral(st, lu * (t > VIB_B ? 1 - prog(t, VIB_B, VIB_B + 0.15) : 1), 560, 760);
}, 'drama');
shot(E('n11') + 0.05, (st, t, u, a, b) => {   // vibrou: senta num pulo, sorrisão, como se nada tivesse acontecido
  cam(st, lerp(560, 570, u), 1200, lerp(1.9, 2.0, u));
  A.sala(st, t, A.APTO_B, { desf: 1.4, o: { hora: H0 + 0.19 }, extra: c => { A.sofa(c, BX, SOFA_B, 520); senta(BR, BX + 40, t, 4); digita(BR, t, 1.6, 10); BR.exp = 'feliz'; BR.boca = 'aberta'; BR.jump = 20 * Math.sin(prog(t, a, a + 0.25) * Math.PI); BR.draw(c, t); A.sofaFrente(c, BX, SOFA_B, 520); } });
}, 'bruno');

// ================= CENA 6 — por quê? =================
const Q0 = I('n12') - 0.3, QD = (E('n12') + 0.15 - Q0) / 4;
shot(Q0, (st, t, u, a, b) => {   // André: celular na mão, esperando
  cam(st, lerp(400, 410, u), 1230, lerp(2.0, 2.1, u));
  A.sala(st, t, A.SALA_C, { desf: 1.4, extra: c => salaAndre(c, t, { fn: P => { P.olhar = [0, 0.9]; P.boca = 'reta'; P.exp = 'preocupado'; } }) });
});
shot(Q0 + QD, (st, t, u, a, b) => {   // Dudu: rolando a tela
  cam(st, lerp(-30, -20, u), 1250, lerp(2.1, 2.2, u));
  A.sala(st, t, A.QUARTO_T, { desf: 1.4, o: { hora: 21, noite: 0.8 }, extra: c => camaDudu(c, t, { fn: P => { P.boca = 'reta'; } }) });
}, 'quarto');
shot(Q0 + 2 * QD, (st, t, u, a, b) => {   // Lipe: celular no colo
  base(LI, LX, PISO, t, 3); const [hx, hy] = LI.cabeca();
  cam(st, hx + 40, hy + 100, lerp(2.0, 2.1, u));
  A.sala(st, t, A.SALA_J, { desf: 1.5, o: { noite: 0.7 }, extra: c => salaLipe(c, t, { cel: null, fn: P => { digita(P, t, 0, 0); P.olhar = [0, 0.9]; P.boca = 'triste'; } }) });
}, 'dusk');
shot(Q0 + 3 * QD, (st, t, u, a, b) => {   // Bruno: batendo o pé
  cam(st, lerp(560, 570, u), 1220, lerp(1.9, 2.0, u));
  A.sala(st, t, A.APTO_B, { desf: 1.4, o: { hora: H0 + 0.25 }, extra: c => { fundoBruno(c); base(BR, 600, PISO, t, 4); digita(BR, t, 0, 10); BR.exp = 'preocupado'; BR.boca = 'lado'; BR.pernas = [{ p: [-30, 0], j: [-30, -110] }, { p: [30, -Math.abs(Math.sin(t * 14)) * 16], j: [30, -110] }]; BR.draw(c, t); } });
}, 'bruno');
// "medo de parecer carentes" — o polegar chega no enviar e recua, como se queimasse
const MEDO = I('n13') - 0.1;
shot(MEDO, (st, t, u, a, b) => {
  const ap = (Math.sin((t - a) * 4.2 - 1.2) + 1) / 2, rec = ap > 0.92;
  const msgs = [{ lado: 1, txt: 'oi', lido: 1 }, { lado: -1, txt: 'Fala' }, { lado: 1, txt: 'Nada não', lido: 1 }];
  closeTela(st, t, A.SALA_C, fundoAndre, { msgs, input: 260, contato: '#3aa0e8' }, { s: lerp(1.5, 1.62, u), tecla: { id: -1, x: lerp(40, 168, ap), y: lerp(200, 106, ap) }, fundoCam: [400, 1230, 1.8] });
}, 'tela');
shot(pal('n13', 4) - 0.05, (st, t, u, a, b) => {   // André morde o lábio e esconde o celular no peito
  base(AN, AX, PISO, t, 1); const [hx, hy] = AN.cabeca(); const esc = prog(t, b - 1.0, b - 0.6);
  cam(st, hx + 10, hy + 70, lerp(2.4, 2.55, u));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => salaAndre(c, t, { fn: P => { P.exp = 'preocupado'; P.boca = 'torto'; if (esc > 0) { P.ik(-1, -10, lerp(-164, -200, esc), true); P.ik(1, 10, lerp(-168, -200, esc), true); P.olhar = [-0.6, -0.2]; P.boca = 'tremendo'; P.blush = 0.5; } else P.olhar = [0, 0.9]; } }) });
});
shot(pal('n13', 8) - 0.05, (st, t, u, a, b) => {   // "de incomodar": Lipe escreve… e apaga
  const m = lerp(a, b, 0.6), inp = t < m ? 200 * prog(t, a + 0.1, m - 0.1) : 200 * (1 - prog(t, m, m + 0.25));
  closeTela(st, t, A.SALA_J, fundoLipe, { msgs: [{ lado: -1, txt: 'Tá tudo bem?' }, { lado: 1, txt: 'Tá sim', lido: 1 }], input: inp > 2 ? inp : '', contato: '#8a5cc7' }, { s: 1.55, rot: -0.02, tecla: t < m ? teclaDe(Math.floor(t * 15)) : { id: 39, x: 160, y: 148 + 18 + 2 * 70 + 28 }, fundoCam: [400, 1250, 1.8], ofs: { noite: 0.7 } });
}, 'tela');
const REJ = pal('n13', 10) - 0.05;
shot(REJ, (st, t, u, a, b) => {   // "ou de serem rejeitadas": visualizado… digitando… sumiu
  const dig = t > a + 0.6 && t < a + 1.5 ? 1 : 0;
  closeTela(st, t, A.APTO_B, fundoBruno, { msgs: [{ lado: 1, w: 240, lido: t > a + 0.3 ? 1 : 0 }], input: '', contato: '#3ab060', digitando: dig, teclado: 0 }, { y: 800, s: lerp(1.5, 1.56, u), tecla: { id: -1, x: 150, y: 470 }, fundoCam: [470, 1250, 1.7], ofs: { hora: H0 + 0.3 }, escuro: 0.5 });
}, 'tela');
// "por indiretas": mais um meme
const IND = I('n14') - 0.1, M2 = pal('n14', 3), M3 = pal('n14', 5);
shot(IND, (st, t, u, a, b) => {
  const msgs = [{ lado: -1, icone: 'risada' }, { lado: 1, img: A.imgGato, k: prog(t, M2, M2 + 0.15) }, { lado: 1, img: A.imgCachorro, k: prog(t, M3, M3 + 0.15) }];
  const perto = [M2, M3].some(x => t > x - 0.25 && t < x + 0.05);
  closeTela(st, t, A.QUARTO_T, fundoDudu, { msgs, input: '', contato: '#e2a040' }, { s: 1.54, rot: 0.02, tecla: perto ? ENVIAR : { id: -1, x: 80, y: 140 }, fundoCam: [-20, 1260, 1.8], ofs: { hora: 21, noite: 0.8 }, escuro: 0.5 });
}, 'tela');
shot(pal('n14', 6) - 0.05, (st, t, u, a, b) => {   // "em vez de pedir diretamente": André pega o celular, respira, decide
  const r = Math.sin(prog(t, a + 0.6, b - 0.1) * Math.PI);
  cam(st, lerp(420, 400, u), lerp(1250, 1200, u), lerp(1.8, 2.3, easeInOut(u)));
  A.sala(st, t, A.SALA_C, { desf: 1.4, extra: c => salaAndre(c, t, { fn: P => { P.olhar = [0, 0.9]; P.exp = r > 0.3 ? 'raiva' : 'preocupado'; P.boca = r > 0.3 ? 'reta' : 'torto'; P.squash = -0.05 * r; P.sob = [-4 * r, -4 * r]; } }) });
});

// ================= CENA 7 — "queria conversar com você" =================
const QC0 = pal('n15', 6) - 0.1, QC1 = pal('n15', 9) + 0.25, ENV_Q = pal('n15', 10) + 0.05, BORA = pal('n15', 11);
shot(I('n15') - 0.2, (st, t, u, a, b) => {   // escreve… hesita… envia. "Bora".
  const inp = t < ENV_Q ? digitado('Queria conversar com você', t, QC0, QC1) : '';
  const hov = t > QC1 && t < ENV_Q - 0.2;
  const msgs = [{ lado: 1, txt: 'oi', lido: 1 }, { lado: -1, txt: 'Fala' }, { lado: 1, txt: 'Nada não', lido: 1 }, { lado: 1, txt: 'Queria conversar com você', k: prog(t, ENV_Q, ENV_Q + 0.15), lido: t > BORA - 0.3 ? 1 : 0 }, { lado: -1, txt: 'Bora', k: prog(t, BORA, BORA + 0.15) }];
  const tec = t < QC0 ? { id: -1, x: 60 + Math.sin(t * 3) * 30, y: 60 } : t < QC1 ? teclaDe(inp.length) : hov ? { id: -1, x: lerp(120, 160, (Math.sin(t * 6) + 1) / 2), y: 140 } : t < ENV_Q + 0.2 ? ENVIAR : { id: -1, x: 110, y: 200 };
  closeTela(st, t, A.SALA_C, fundoAndre, { msgs, input: inp, contato: '#3aa0e8', digitando: t > ENV_Q + 0.3 && t < BORA ? 1 : 0 }, { s: lerp(1.52, 1.58, u), tecla: tec, fundoCam: [400, 1230, 1.8] });
}, 'tela');
shot(BORA + 0.4, (st, t, u, a, b) => {   // alívio: solta o ar, sorriso
  base(AN, AX, PISO, t, 1); const [hx, hy] = AN.cabeca(); const k = prog(t, a, a + 0.5);
  cam(st, hx, hy + 60, lerp(2.6, 2.5, u));
  A.sala(st, t, A.SALA_C, { desf: 1.8, extra: c => salaAndre(c, t, { fn: P => { digita(P, t, 0, -45); P.olhar = [0, 0.9]; P.exp = k > 0.5 ? 'feliz' : 'normal'; P.boca = k > 0.5 ? 'sorriso' : 'o'; P.squash = 0.04 * (1 - k); P.blush = 0.45; } }) });
});
shot(I('n16') + 0.2, (st, t, u, a, b) => {   // se joga no sofá, braços abertos; a câmera se afasta
  const k = easeOut(prog(t, a, a + 0.5));
  cam(st, lerp(420, 520, easeInOut(u)), lerp(1250, 1180, easeInOut(u)), lerp(1.75, 1.05, easeInOut(u)));
  A.sala(st, t, A.SALA_C, { desf: lerp(1.2, 0.8, u), extra: c => salaAndre(c, t, { pose: 'nada', fn: P => { P.lean = -0.08 * k; P.jump = 50 * Math.sin(prog(t, a, a + 0.45) * Math.PI) + 18 * Math.max(0, Math.sin(prog(t, a + 0.45, a + 0.75) * Math.PI)); P.ik(-1, lerp(-40, -170, k), lerp(-160, -250, k), false); P.ik(1, lerp(40, 60, k), lerp(-160, -180, k), true); P.frente = [false, true]; P.maoD = A.celMao(1); P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0, -0.4]; P.headTilt = -0.12 * k;
    const ch = Math.max(0, Math.sin(t * 9)) * 18 * (1 - prog(t, a + 1, a + 2)); P.pernas = [{ p: [-58, -ch], j: [-56, -150 - ch * 0.6] }, { p: [58, -18 + ch], j: [56, -150] }]; } }) });
  fade(st, prog(t, DUR - 0.9, DUR - 0.1));
});

// ---------- luz e cor por ambiente ----------
const LUZES = {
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
const lim = [0, I('n4') - 0.25, I('n7') - 0.3, I('n9') - 0.25, I('n12') - 0.3, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
