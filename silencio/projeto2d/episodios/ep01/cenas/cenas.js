// NEM TODO MUNDO PRECISA SABER QUE VOCÊ ESTÁ VENCENDO — série adulta, tom reflexivo e elegante.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, speedLines, sparkle, star5, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/silencio.js';
import { PISO } from '../../../cenarios/silencio.js';
import { rua as ruaB, CHAO } from '../../../cenarios/bairro.js';
import { gutoD, marcosD, nandoD, feD, carolD, leoD } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const V = A.V, QT = V.QT;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const NA = nandoD(), GU = gutoD(), MA = marcosD(), FE = feD(), CA = carolD(), LE = leoD();
const TODOS = [NA, GU, MA, FE, CA, LE];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombra = false; P.sob = [0, 0]; P.sobA = [0, 0]; P.wink = false; P.tremeSorriso = 0; P.sorrisoW = 1; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.6, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };
const respira = t => Math.sin(t * 1.6) * 2;
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.6, o); P.olhar = [0, 0]; return P; }
function anda(P, x, y, t, { vel = 7, dir = 1, o = 0 } = {}) { base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk); P.bracos(0.2 + s * 0.22, 0.3, 0.2 - s * 0.22, 0.3); return P; }
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r: 0 });
function sentado(P, x, yAssento, pes = 140) { P.x = x; P.y = yAssento + 156; P.semSombra = true; P.walk = null; P.pernas = [perna(-44, pes - 162, -40, -118), perna(44, pes - 162, 40, -118)]; }
function senta(P, x, t, o = 0) { base(P, x, PISO, t, o); P.pernas = [{ p: [-58, 0], j: [-56, -150] }, { p: [58, 0], j: [56, -150] }]; return P; }
const falando = (P, t, on) => { if (on) P.boca = Math.sin(t * 20) > 0 ? 'aberta' : 'meia'; };
const sobUma = (P, k = 1) => { P.sob = [0, -16 * k]; P.sobA = [0, 0.25 * k]; };
const sombra = (c, x, y, rx, a = 0.25) => ellipse(c, x, y, rx, rx * 0.16, `rgba(30,20,40,${a})`, { stroke: null });
const cruza = P => { P.ik(-1, 50, -172, true); P.ik(1, -50, -176, true); P.frente = [true, true]; };
function vinheta(st, a) { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function fadePreto(st, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = k; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }); }
function luzCel(st, P, k = 1) { const [mx, my] = P.mao(1); const [sx, sy] = tela(st, mx, my - 40); const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(sx, sy, 0, sx, sy, 340 * st.cam.zoom / 2); g.addColorStop(0, `rgba(150,200,255,${0.45 * k})`); g.addColorStop(1, 'rgba(150,200,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function luminaria(st, k = 0.32) { const [lx, ly] = tela(st, QT.mesaX1 - 150, QT.mesaY - 140); const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(lx, ly, 0, lx, ly, 320 * st.cam.zoom); g.addColorStop(0, `rgba(255,190,110,${k})`); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }

// ---------- quarto do Nando ----------
const CAMA_X = 520, MX = -370, CELX = -470;
function naCama(P, t) { base(P, CAMA_X, 0, t, 1); sentado(P, CAMA_X, QT.colchao); P.headY = respira(t); P.ik(1, 34, -168, true); P.ik(-1, -26, -160, true); P.frente = [true, true]; P.maoD = A.celMao(1); P.olhar = [0, 0.9]; return P; }
function quartoCama(st, t, { hora = 0.08, desf = 1.4, fn = null, extra = null, noite = 0.6, cel = 1 } = {}) {
  naCama(NA, t); fn?.(NA);
  V.quarto(st, t, { hora, desf, relogio: 0.95, extra: c => { NA.draw(c, t); extra?.(c); } });
  V.gradeNoite(st, noite);
  if (cel) luzCel(st, NA, cel);
}
function naMesa(P, t) { base(P, MX, 0, t, 2); sentado(P, MX, QT.mesaY + 30, 110); P.headY = respira(t); P.ik(1, 60, -190, true); P.ik(-1, -50, -190, true); P.olhar = [0.2, 0.9]; return P; }
function quartoMesa(st, t, { hora = 0, desf = 1.4, fn = null, nb = 1, cofre = 3, cal = 0, voa = 0, graf = 0, cel = 'virado', noite = 0.75, manha = 0, lum = 0.3, frente = null } = {}) {
  naMesa(NA, t); fn?.(NA);
  V.quarto(st, t, { hora, desf, semMesa: true, relogio: 0.95 + hora * 0.3, extra: c => {
    A.calendario(c, -400, 1130, 0.8, cal, t, { voa });
    V.cadeiraMesa(c, MX); NA.draw(c, t); V.mesa(c, t, { notebook: nb, cofre, luminaria: 1, contas: 0 });
    if (nb && graf) A.grafico(c, QT.mesaX1 - 190, QT.mesaY - 140, 140, 92, graf, t);
    if (cel === 'virado') A.celVirado(c, CELX, QT.mesaY - 2, 0.6);
    NA.drawArms?.(c, t);
  }, frente });
  V.gradeNoite(st, noite); if (manha) V.gradeManha(st, manha, tela(st, QT.janX + QT.janW * 0.55, 900));
  if (lum) luminaria(st, lum);
  if (nb) { const [nx, ny] = tela(st, QT.mesaX1 - 120, QT.mesaY - 95); glow(st.c, nx, ny, 200 * st.cam.zoom, '#7ab8ff', 0.22); }
}

// ---------- cafeteria (grupo em pé) ----------
const NX = 300, CX = 560, MAX = 790;
function cafeGrupo(st, t, { na = null, ca = null, ma = null, desf = 1.2, mundo = null } = {}) {
  A.sala(st, t, A.CAFE, { desf, extra: c => {
    A.mesaLanche(c, 1020, 360); A.xicara(c, 1000, A.MESA_L - 4, 0.8, t);
    base(CA, CX, PISO, t, 5); CA.olhar = [-1, 0]; CA.rostoX = -8; CA.flip = -1; CA.exp = 'feliz'; CA.boca = 'sorriso'; CA.ik(-1, -60, -140); CA.ik(1, 60, -140); ca?.(CA);
    base(MA, MAX, PISO, t, 3); MA.olhar = [-1, 0]; MA.rostoX = -10; MA.flip = -1; MA.exp = 'feliz'; MA.boca = 'sorriso'; MA.ik(-1, -60, -140); MA.ik(1, 60, -140); ma?.(MA);
    base(NA, NX, PISO, t, 1); NA.olhar = [1, 0]; NA.rostoX = 10; NA.exp = 'feliz'; NA.boca = 'sorriso'; NA.ik(-1, -60, -140); NA.ik(1, 60, -140); na?.(NA);
    for (const P of [MA, CA, NA]) { sombra(c, P.x, PISO, 120); P.draw(c, t); }
    mundo?.(c);
  } });
}

// ---------- praça (encontro de amigos) ----------
const PN = 360, PG = 640, PL = 860;
function pracaGrupo(st, t, { na = null, gu = null, le = null, desf = 1.2, mundo = null } = {}) {
  A.sala(st, t, A.PRACA, { desf, extra: c => {
    A.banco(c, 1000);
    base(LE, PL, PISO, t, 2); LE.flip = -1; LE.olhar = [-1, 0]; LE.rostoX = -10; LE.ik(-1, -60, -140); LE.ik(1, 60, -140); LE.palp = 0.3; le?.(LE);
    base(GU, PG, PISO, t, 4); GU.flip = -1; GU.olhar = [-1, 0]; GU.rostoX = -10; GU.ik(-1, -60, -140); GU.ik(1, 60, -140); gu?.(GU);
    base(NA, PN, PISO, t, 1); NA.olhar = [1, 0]; NA.rostoX = 10; NA.exp = 'feliz'; NA.boca = 'sorriso'; NA.ik(-1, -60, -140); NA.ik(1, 60, -140); na?.(NA);
    for (const P of [LE, GU, NA]) { sombra(c, P.x, PISO, 120); P.draw(c, t); }
    mundo?.(c);
  } });
}
// close dos pés na praça (tela)
function pesClose(st, t, fn) {
  cam(st, 560, PISO - 60, 3.2);
  A.sala(st, t, A.PRACA, { desf: 5 });
  st.camada(0, c => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,20,30,0.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H); fn(c); });
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'quarto') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — O AVISO =================
shot(0, (st, t, u, a, b) => {   // sozinho no quarto, olha para a câmera com o celular na mão
  cam(st, CAMA_X, lerp(1420, 1400, u), lerp(2.0, 2.4, easeInOut(u)));
  quartoCama(st, t, { fn: P => { P.olhar = [0, 0]; P.boca = 'reta'; P.palp = 0.15; if (u > 0.55) { P.boca = 'sorriso'; } } });
  vinheta(st, 0.35);
});
const DIG = pal('n1', 6);
shot(DIG - 0.1, (st, t, u, a, b) => {   // tela: digitando o anúncio da conquista
  cam(st, CAMA_X, 1400, 1.4);
  V.quarto(st, t, { hora: 0.08, desf: 8 }); V.gradeNoite(st, 0.85);
  st.camada(0, c => { const k = clamp((t - a) / (b - a)); A.rascunho(c, 540, 960, 1.45, t, { digita: k * 0.85, polegar: [-60 + Math.sin(t * 16) * 30, 240 + Math.abs(Math.sin(t * 13)) * 20] }); });
}, 'tela');
shot(pal('n1', 11) - 0.1, (st, t, u, a, b) => {   // close: sorri enquanto digita, luz da tela no rosto
  cam(st, CAMA_X + 10, lerp(1370, 1360, u), lerp(3.2, 3.5, u), [0, 0], -0.02);
  quartoCama(st, t, { desf: 2.4, fn: P => { P.boca = 'sorriso'; P.exp = 'feliz'; P.ik(1, 34 + Math.sin(t * 18) * 4, -168, true); } });
  vinheta(st, 0.4);
});
shot(I('n2') - 0.15, (st, t, u, a, b) => {   // o polegar para em cima de "publicar"
  const recua = prog(t, a + 1.0, a + 1.6);
  cam(st, CAMA_X, 1400, 1.4);
  V.quarto(st, t, { hora: 0.08, desf: 8 }); V.gradeNoite(st, 0.85);
  st.camada(0, c => A.rascunho(c, 540, 960, lerp(1.45, 1.6, u), t, { digita: 1, botao: 1, polegar: [lerp(-20, 0, easeOut(prog(t, a, a + 0.6))) + recua * 120, lerp(420, 330, easeOut(prog(t, a, a + 0.6))) + recua * 160] }));
  vinheta(st, 0.3);
}, 'tela');
shot(pal('n2', 4) - 0.05, (st, t, u, a, b) => {   // ele pensa… câmera se aproxima devagar
  cam(st, CAMA_X, lerp(1370, 1340, u), lerp(3.0, 4.8, easeInOut(u)));
  quartoCama(st, t, { desf: 2.8, fn: P => { P.boca = 'reta'; P.palp = 0.25; P.olhar = [lerp(0, -0.5, prog(t, a + 0.8, a + 1.4)), lerp(0.9, 0.3, prog(t, a + 0.8, a + 1.4))]; P.headTilt = -0.04; P.sob = [-3, -2]; } });
  vinheta(st, 0.5);
});

// ================= CENA 2 — NEM TODO SORRISO É SINCERO =================
const MUDA = pal('n3', 11);
shot(I('n3') - 0.1, (st, t, u, a, b) => {   // conta do emprego novo; os dois sorriem
  const k = prog(t, a + 0.2, a + 0.6);
  cam(st, lerp(520, 560, u), lerp(1300, 1290, u), lerp(1.55, 1.65, u));
  cafeGrupo(st, t, { na: P => { falando(P, t, true); P.ik(1, 140 + Math.sin(t * 5) * 30, -230 - Math.abs(Math.sin(t * 5)) * 40); P.exp = 'feliz'; },
    ca: P => { P.ik(-1, -10, -220 + Math.abs(Math.sin(t * 12)) * 16, true); P.ik(1, 10, -220 + Math.abs(Math.sin(t * 12 + 1)) * 16, true); P.frente = [true, true]; P.boca = 'aberta'; },
    ma: P => { P.boca = 'sorriso'; P.ik(-1, -90, -260); },
    mundo: c => { const [hx, hy] = NA.cabeca(); A.balaoIcone(c, hx + 40, hy - 230, 0.7, k, cc => A.icMala(cc, 1.1)); } });
}, 'cafe');
shot(pal('n3', 5) - 0.05, (st, t, u, a, b) => {   // dois sorrisos de parabéns
  cam(st, lerp(680, 670, u), 1240, lerp(2.3, 2.45, u));
  cafeGrupo(st, t, { desf: 1.8, ca: P => { P.boca = 'aberta'; P.ik(-1, -10, -220 + Math.abs(Math.sin(t * 12)) * 16, true); P.ik(1, 10, -220 + Math.abs(Math.sin(t * 12 + 1)) * 16, true); P.frente = [true, true]; },
    ma: P => { P.sorrisoW = 1.25; P.ik(-1, -110, -250); P.bracoE = null; } });
}, 'cafe');
shot(MUDA - 0.1, (st, t, u, a, b) => {   // close: o sorriso do Marcos se desfaz, braços cruzados
  const m = easeInOut(prog(t, a + 0.2, a + 0.9));
  cam(st, MAX - 10, lerp(1240, 1230, u), lerp(3.2, 3.8, u));
  cafeGrupo(st, t, { desf: 2.4, ma: P => { if (m < 0.5) { P.boca = 'sorriso'; P.ik(-1, -110, lerp(-250, -150, m * 2)); } else { P.boca = 'reta'; P.exp = 'normal'; cruza(P); P.palp = 0.3 * m; sobUma(P, 0.6 * m); P.headTilt = 0.05 * m; } } });
  vinheta(st, 0.4);
}, 'cafe');
shot(I('n4') - 0.15, (st, t, u, a, b) => {   // Nando: "estou ganhando bem"
  const k = prog(t, pal('n4', 6) - 0.2, pal('n4', 6) + 0.2);
  cam(st, NX + 40, lerp(1240, 1225, u), lerp(2.6, 2.8, u), [0, 0], -0.02);
  cafeGrupo(st, t, { desf: 2, na: P => { falando(P, t, t < pal('n4', 8)); P.ik(1, 150 + Math.sin(t * 5) * 30, -240 - Math.abs(Math.sin(t * 5)) * 30); P.exp = 'feliz'; },
    mundo: c => { const [hx, hy] = NA.cabeca(); A.balaoIcone(c, hx + 120, hy - 200, 0.65, k, cc => A.icDinheiro(cc, 1.1)); } });
}, 'cafe');
const OLHA = pal('n4', 9);
shot(OLHA - 0.1, (st, t, u, a, b) => {   // close nos olhos: alguém começa a olhar diferente
  cam(st, MAX - 6, lerp(1262, 1258, u), lerp(5.6, 6.2, u));
  cafeGrupo(st, t, { desf: 3, ma: P => { cruza(P); P.exp = 'normal'; P.boca = 'reta'; P.palp = 0.42; sobUma(P, 0.9); P.olhar = [lerp(-0.2, -1, prog(t, a + 0.2, a + 0.6)), 0.1]; P.piscar = 0; } });
  vinheta(st, 0.55);
}, 'drama');
shot(pal('n4', 12) - 0.05, (st, t, u, a, b) => {   // plano aberto: ele ri com a Carol, o Marcos encara
  cam(st, lerp(600, 560, u), 1300, lerp(1.7, 1.6, u));
  cafeGrupo(st, t, { desf: 1.4, na: P => { P.boca = 'aberta'; P.exp = 'feliz'; P.ik(1, 90, -200); },
    ca: P => { P.boca = 'aberta'; P.exp = 'feliz'; P.ik(-1, -20, -230, true); P.frente = [true, false]; },
    ma: P => { cruza(P); P.exp = 'normal'; P.boca = 'reta'; P.palp = 0.4; sobUma(P, 0.8); P.olhar = [-1, 0]; } });
  vinheta(st, 0.35);
}, 'cafe');

// ================= CENA 3 — OS COMENTÁRIOS =================
const MEH = pal('n5', 5);
shot(I('n5') - 0.2, (st, t, u, a, b) => {   // na praça, mostra o caderno de planos
  cam(st, lerp(560, 600, u), 1290, lerp(1.6, 1.7, u));
  pracaGrupo(st, t, { na: P => { falando(P, t, true); P.ik(1, 140, -250, true); P.maoD = A.cadernoMao; P.frente = [false, true]; P.exp = 'feliz'; },
    gu: P => { P.olhar = [-1, 0.3]; P.boca = 'reta'; }, le: P => { P.olhar = [-1, 0.2]; P.boca = 'lado'; } });
}, 'praca');
shot(MEH - 0.1, (st, t, u, a, b) => {   // tentando desanimar: "meh" e risadinha
  const k = prog(t, a + 0.1, a + 0.4);
  cam(st, lerp(760, 740, u), 1230, lerp(2.2, 2.35, u));
  pracaGrupo(st, t, { desf: 1.8, na: P => { P.ik(1, 140, -230, true); P.maoD = A.cadernoMao; P.frente = [false, true]; },
    gu: P => { P.boca = 'aberta'; P.exp = 'fechado'; P.ik(-1, -30, -150, true); P.ik(1, 30, -150, true); P.frente = [true, true]; P.headTilt = Math.sin(t * 14) * 0.05; P.headY = Math.abs(Math.sin(t * 14)) * 6; },
    le: P => { P.boca = 'lado'; P.palp = 0.45; P.headTilt = Math.sin(t * 6) * 0.1; P.rostoX = -10 + Math.sin(t * 6) * 8; P.ik(1, 90, -250); },
    mundo: c => { const [hx, hy] = LE.cabeca(); A.balaoIcone(c, hx + 40, hy - 210, 0.55, k, cc => A.maoMeh(cc, 0, 10, 1.3, t)); } });
}, 'praca');
shot(pal('n5', 9) - 0.05, (st, t, u, a, b) => {   // close: o entusiasmo dele baixa
  const m = prog(t, a, a + 0.8);
  cam(st, PN + 20, lerp(1235, 1225, u), lerp(3.0, 3.3, u));
  pracaGrupo(st, t, { desf: 2.4, na: P => { P.ik(1, lerp(140, 100, m), lerp(-230, -170, m), true); P.maoD = A.cadernoMao; P.frente = [false, true]; P.exp = 'normal'; P.boca = 'reta'; P.olhar = [lerp(1, 0.3, m), lerp(0, 0.7, m)]; P.headY = 6 * m; } });
  vinheta(st, 0.35);
}, 'praca');
const TEN = I('n6') - 0.1;
shot(TEN, (st, t, u, a, b) => {   // close nos pés: o tênis novo entra em cena
  const e = easeOut(prog(t, a, a + 0.6));
  pesClose(st, t, c => A.peClose(c, lerp(-300, 400, e), 1780, 1.5, { brilho: prog(t, a + 0.5, a + 0.8), t, calca: '#4a4a52' }));
}, 'praca');
shot(pal('n6', 3) - 0.05, (st, t, u, a, b) => {   // o Guto olha o tênis e debocha
  cam(st, PG - 30, lerp(1230, 1220, u), lerp(2.9, 3.1, u));
  pracaGrupo(st, t, { desf: 2.4, gu: P => { P.olhar = [-0.8, 0.9]; P.boca = 'lado'; sobUma(P, 1.3); P.palp = 0.3; P.headTilt = 0.1; P.ik(1, -10, -200, true); P.frente = [false, true]; } });
  vinheta(st, 0.3);
}, 'praca');
shot(pal('n6', 5) - 0.05, (st, t, u, a, b) => {   // o Léo compara o próprio tênis
  const e = easeOut(prog(t, a, a + 0.5)), lev = Math.max(0, Math.sin((t - a - 0.6) * 5)) * prog(t, a + 0.6, a + 0.7);
  pesClose(st, t, c => { A.peClose(c, 300, 1780, 1.5, { t, brilho: 0.4 }); A.peClose(c, lerp(1500, 800, e), 1780 - lev * 30, 1.5, { flip: -1, cor: '#b8b0a0', listra: '#6a6a6a', gasto: 1, calca: '#2e3a30', ang: -lev * 0.12 }); });
}, 'praca');
shot(pal('n6', 7) - 0.05, (st, t, u, a, b) => {   // "é brincadeira": risadas, ele sorri amarelo
  cam(st, lerp(600, 580, u), 1270, lerp(1.85, 1.95, u));
  pracaGrupo(st, t, { desf: 1.6, na: P => { P.boca = 'forcado'; P.exp = 'normal'; P.olhar = [0.4, 0.6]; P.headY = 4; },
    gu: P => { P.boca = 'aberta'; P.exp = 'fechado'; P.ik(-1, -170, -230 + Math.abs(Math.sin(t * 9)) * 20, true); P.frente = [true, false]; P.lean = -0.06; },
    le: P => { P.boca = 'lado'; sobUma(P, 1); P.olhar = [-1, 0.7]; } });
}, 'praca');

// ================= CENA 4 — EXPOR DEMAIS =================
shot(I('n7') - 0.2, (st, t, u, a, b) => {   // de volta ao quarto: posta tudo
  cam(st, lerp(CAMA_X - 40, CAMA_X, u), lerp(1440, 1400, u), lerp(1.8, 2.2, u));
  quartoCama(st, t, { fn: P => { P.boca = 'sorriso'; P.ik(1, 34 + Math.sin(t * 18) * 4, -168, true); } });
});
function feedNotif(st, t, a, b, post, tipos) {
  cam(st, CAMA_X, 1400, 1.4);
  V.quarto(st, t, { hora: 0.08, desf: 8 }); V.gradeNoite(st, 0.85);
  const u = prog(t, a, b);
  st.camada(0, c => {
    A.telaFeed(c, 540, 960 + (1 - easeOut(prog(t, a, a + 0.35))) * 120, 1.35, { posts: [post], t, coracao: 1 });
    tipos.forEach((tp, i) => { const r = rng(i * 7 + post.length); const k = prog(t, a + 0.25 + i * 0.22, a + 0.5 + i * 0.22); A.notif(c, 150 + r() * 780, 300 + r() * 1300, 1.0 + r() * 0.3, tp, k); });
  });
}
const M = [I('n8') - 0.05, pal('n8', 4), pal('n8', 7)];
shot(M[0], (st, t, u, a, b) => feedNotif(st, t, a, b, 'dinheiro', ['coracao', 'olho', 'interrog', 'coment']), 'tela');
shot(M[1], (st, t, u, a, b) => feedNotif(st, t, a, b, 'praia', ['coment', 'baixo', 'olho', 'risada']), 'tela');
shot(M[2], (st, t, u, a, b) => feedNotif(st, t, a, b, 'caderno', ['meh', 'interrog', 'baixo', 'coment', 'olho']), 'tela');
const ATR = pal('n8', 10) - 0.1;
shot(ATR, (st, t, u, a, b) => {   // as opiniões cercam a cabeça dele
  cam(st, CAMA_X, 1360, lerp(2.4, 2.8, u), [Math.sin(t * 40) * 3, 0], Math.sin(t * 0.8) * 0.02);
  quartoCama(st, t, { desf: 2.4, fn: P => { P.boca = 'tremendo'; P.exp = 'preocupado'; P.suor = 0.6; P.olhar = [Math.sin(t * 9) * 0.9, Math.cos(t * 7) * 0.5]; P.olhoTam = 1.1; },
    extra: c => { const [hx, hy] = NA.cabeca(); const tipos = ['coracao', 'coment', 'olho', 'baixo', 'interrog', 'meh', 'risada', 'coment']; tipos.forEach((tp, i) => { const ang = i / tipos.length * TAU + t * 0.9, r = 230 + 30 * Math.sin(t * 2 + i); A.notif(c, hx + Math.cos(ang) * r, hy - 40 + Math.sin(ang) * r * 0.8, 0.45, tp, prog(t, a + i * 0.1, a + 0.3 + i * 0.1)); }); } });
  vinheta(st, 0.5);
}, 'quarto');
const PARA = I('n9') - 0.1, VIRA = pal('n9', 5);
shot(PARA, (st, t, u, a, b) => {   // ele para, respira e abaixa o celular
  const k = easeInOut(prog(t, a + 0.3, a + 1.6));
  cam(st, CAMA_X, lerp(1330, 1360, u), lerp(2.6, 2.3, u));
  quartoCama(st, t, { desf: 2, cel: 1 - k * 0.6, fn: P => { P.ik(1, lerp(34, 70, k), lerp(-168, -150, k), true); P.ik(-1, lerp(-26, -60, k), lerp(-160, -150, k), true); P.olhar = [0, lerp(0.9, -0.2, k)]; P.boca = 'reta'; P.exp = k > 0.3 && k < 0.7 ? 'fechado' : 'normal'; P.headY = respira(t) - 6 * Math.sin(k * Math.PI); },
    extra: c => { const [hx, hy] = NA.cabeca(); ['coracao', 'coment', 'olho', 'baixo'].forEach((tp, i) => { const ang = i / 4 * TAU + t * 0.6; A.notif(c, hx + Math.cos(ang) * 260, hy - 40 + Math.sin(ang) * 200, 0.45, tp, 1 - k * 1.4); }); } });
  vinheta(st, 0.4);
});
shot(VIRA - 0.1, (st, t, u, a, b) => {   // insert: deixa o celular virado para baixo na mesa
  const k = easeInOut(prog(t, a, a + 0.8)), vib = t > a + 1.2 && t < a + 1.6 ? 1 : 0;
  cam(st, CELX + 60, QT.mesaY - 40, 4.6);
  V.quarto(st, t, { hora: 0.08, desf: 3, semMesa: true, extra: c => {
    V.mesa(c, t, { notebook: 0, cofre: 3, contas: 0 });
    const x = CELX, y = lerp(QT.mesaY - 120, QT.mesaY - 2, k);
    if (k < 0.6) { c.save(); c.translate(x, y); rrect(c, -36, -70, 72, 140, 12, '#16161c', { lw: 4 }); rrect(c, -30, -62, 60, 124, 8, '#9ad8ff', { stroke: null, alpha: 0.9 - k }); c.restore(); }
    else A.celVirado(c, x, QT.mesaY - 2, 0.6, vib, t);
    const [mx, my] = [x + 40, y - 10 - (k > 0.9 ? (k - 0.9) * 600 : 0)]; ellipse(c, mx + 40, my + 20, 70, 44, '#fbf7ef', { lw: 5 }); rrect(c, mx + 60, my - 10, 200, 70, 30, '#2f5aa8', { lw: 5 });
  } });
  V.gradeNoite(st, 0.7); luminaria(st, 0.35);
}, 'quarto');
shot(pal('n9', 11) - 0.1, (st, t, u, a, b) => {   // na janela, olhando a cidade em silêncio
  cam(st, lerp(1300, 1330, u), lerp(1330, 1310, u), lerp(2.1, 2.3, u));
  base(NA, 1180, QT.chao, t, 1); NA.olhar = [1, -0.2]; NA.rostoX = 12; NA.boca = 'reta'; NA.headY = respira(t); NA.ik(-1, -50, -150); NA.ik(1, 60, -150); NA.palp = 0.15;
  V.quarto(st, t, { hora: 0.1, desf: 1.6, extra: c => { sombra(c, 1180, QT.chao, 120); NA.draw(c, t); } });
  V.gradeNoite(st, 0.65);
  vinheta(st, 0.4);
});

// ================= CENA 5 — MUDANÇA DE POSTURA =================
shot(I('n10') - 0.2, (st, t, u, a, b) => {   // trabalhando à noite, celular virado
  const e = Math.sin(t * 24);
  cam(st, lerp(MX + 160, MX + 120, u), 1400, lerp(2.3, 2.5, u), [0, 0], -0.02);
  quartoMesa(st, t, { hora: 0.02, cal: 0.15, fn: P => { P.ik(1, 170, -196 + e * 4, true); P.ik(-1, 110, -194 - e * 4, true); P.frente = [true, true]; P.olhar = [0.9, 0.3]; P.rostoX = 12; P.boca = 'reta'; } });
}, 'quarto');
shot(pal('n10', 3), (st, t, u, a, b) => {   // estudando de madrugada; o calendário avança
  const e = Math.sin(t * 9);
  cam(st, lerp(MX - 40, MX - 10, u), 1330, lerp(2.0, 2.15, u));
  quartoMesa(st, t, { hora: 0.35, nb: 0, cal: lerp(0.3, 0.45, u), voa: prog(t, a + 0.3, a + 1.2), noite: 0.5, manha: 0.25, fn: P => { P.ik(1, 50 + e * 10, -186, true); P.ik(-1, -40, -190, true); P.frente = [true, true]; P.olhar = [0.2, 1]; P.headY = 8; P.boca = 'reta'; } });
}, 'quarto');
const CORRE = pal('n10', 6) - 0.05;
shot(CORRE, (st, t, u, a, b) => {   // treinando: corrida de manhã pelo bairro
  const x = 300 + (t - a) * 420;
  cam(st, x + 60, lerp(1440, 1460, u), 1.8);
  ruaB(st, t, { hora: 3, tenis: false, extra: c => { anda(NA, x, CHAO, t, { vel: 15 }); NA.bracos(0.9 + Math.sin(NA.walk) * 0.5, 1.6, 0.9 - Math.sin(NA.walk) * 0.5, 1.6); NA.jump = Math.abs(Math.sin(NA.walk)) * 14; NA.lean = 0.08; NA.suor = 0.5; NA.boca = 'meia'; NA.olhar = [1, 0]; NA.rostoX = 12; sombra(c, x, CHAO, 110); NA.draw(c, t); } });
}, 'rua');
const RES = pal('n10', 9) - 0.05;
shot(RES, (st, t, u, a, b) => {   // de dia: cofrinho cheio, gráfico subindo, calendário marcado
  cam(st, lerp(MX + 160, MX + 200, u), lerp(1400, 1390, u), lerp(2.4, 2.7, u));
  quartoMesa(st, t, { hora: 0.95, cal: 0.85, cofre: lerp(5, 9, u), graf: lerp(0.4, 1, easeOut(u)), noite: 0, manha: 0.8, lum: 0, fn: P => { P.ik(1, 170, -196, true); P.ik(-1, 110, -194, true); P.frente = [true, true]; P.olhar = [0.9, 0.3]; P.rostoX = 12; P.boca = 'sorriso'; P.exp = 'feliz'; } });
  V.feixes(st, ...tela(st, QT.janX + 200, 700), 0.7, 0.6, t);
}, 'dia');

// ================= "não é sobre desconfiar de todo mundo" =================
shot(I('n11') - 0.2, (st, t, u, a, b) => {   // café com amigos de verdade
  const ri = Math.abs(Math.sin(t * 9));
  cam(st, lerp(560, 540, u), lerp(1300, 1290, u), lerp(1.7, 1.85, u));
  A.sala(st, t, A.CAFE, { desf: 1.4, extra: c => {
    A.cadeira(c, 330, '#3a2418'); A.cadeira(c, 750, '#3a2418');
    senta(NA, 330, t, 1); NA.olhar = [1, 0]; NA.rostoX = 10; NA.exp = 'fechado'; NA.boca = 'aberta'; NA.headY = ri * 5; NA.ik(-1, 70, -150, true); NA.ik(1, 150, -150, true); NA.frente = [true, true]; NA.draw(c, t);
    senta(FE, 750, t, 4); FE.flip = -1; FE.olhar = [-1, 0]; FE.rostoX = -10; FE.exp = 'feliz'; FE.boca = 'aberta'; FE.ik(-1, -70, -150, true); FE.ik(1, 150, -150 - ri * 30, true); FE.frente = [true, true]; FE.draw(c, t);
    base(CA, 540, PISO - 10, t, 5); CA.exp = 'feliz'; CA.boca = 'sorriso'; CA.olhar = [-0.6, 0.2]; CA.ik(1, 80, -200, true); CA.maoD = canecaCafe; CA.ik(-1, -90, -260); CA.s *= 0.9; CA.draw(c, t);
    A.mesaLanche(c, 540, 440); A.xicara(c, 430, A.MESA_L - 4, 0.8, t); A.xicara(c, 660, A.MESA_L - 4, 0.8, t + 1);
    NA.drawArms(c, t); FE.drawArms(c, t);
  } });
}, 'cafe');
function canecaCafe(c, s, t) { rrect(c, -22, -44, 44, 44, 8, '#f2efe6', { lw: 4 }); }
shot(I('n12') - 0.1, (st, t, u, a, b) => {   // à noite, sozinho: o resultado chega e ele comemora em silêncio
  const p = prog(t, a + 1.4, a + 2.0), pun = p > 0 ? Math.sin(p * Math.PI) : 0;
  cam(st, lerp(MX + 120, MX + 90, u), lerp(1390, 1370, u), lerp(2.6, 3.1, easeInOut(u)));
  quartoMesa(st, t, { hora: 0.03, cal: 1, cofre: 9, graf: 1, fn: P => { P.olhar = [0.9, 0.3]; P.rostoX = 12; P.boca = p > 0 ? 'sorriso' : 'reta'; P.exp = p > 0.3 ? 'feliz' : 'normal'; P.ik(1, lerp(170, 60, pun), lerp(-196, -260, pun), true); P.ik(-1, 110, -194, true); P.frente = [true, true]; P.sorrisoW = 1.1; } });
}, 'quarto');
shot(pal('n12', 8) - 0.05, (st, t, u, a, b) => {   // o celular vibra virado… ele não pega
  const vib = (t - a) % 1.2 < 0.4 ? 1 : 0;
  cam(st, CELX + 40, QT.mesaY - 60, 4.4);
  quartoMesa(st, t, { hora: 0.03, cal: 1, cofre: 9, graf: 1, cel: null, desf: 2, fn: P => { P.olhar = [0.9, 0.3]; P.rostoX = 12; P.ik(1, 170, -196, true); P.ik(-1, 110, -194, true); P.frente = [true, true]; } });
  st.mundo(c => A.celVirado(c, CELX, QT.mesaY - 2, 0.6, vib, t));
}, 'quarto');
shot(pal('n12', 11) - 0.1, (st, t, u, a, b) => {   // close: tranquilo, sorriso leve
  cam(st, MX + 20, lerp(1280, 1270, u), lerp(3.6, 4.0, u), [0, 0], -0.02);
  quartoMesa(st, t, { hora: 0.03, cal: 1, cofre: 9, graf: 1, desf: 2.6, fn: P => { P.olhar = [0.2, -0.1]; P.boca = 'sorriso'; P.exp = 'feliz'; P.palp = 0.1; P.ik(1, 170, -196, true); P.ik(-1, 110, -194, true); P.frente = [true, true]; P.lean = -0.04; } });
  vinheta(st, 0.35);
}, 'quarto');

// ================= CENA 6 — FINAL: pôr do sol =================
const ANDA0 = I('n13') - 0.4, BOLSO = pal('n13', 10) - 0.1;
const xAnda = t => 200 + (t - ANDA0) * 150;
function andando(P, t, { bolso = 1 } = {}) {
  anda(P, xAnda(t), CHAO, t, { vel: 7.2 }); P.olhar = [1, 0]; P.rostoX = 12; P.boca = 'sorriso'; P.palp = 0.1;
  if (bolso < 1) { const k = easeInOut(clamp(bolso)); P.ik(1, lerp(70, 40, k), lerp(-185, -130, k), true); P.frente = [false, k < 0.9]; P.maoD = k < 0.85 ? A.celMao(1 - k) : null; P.olhar = [lerp(0.4, 1, k), lerp(0.8, 0, k)]; }
  return P;
}
function porDoSol(st, t, fn, desf = 1) { ruaB(st, t, { hora: 0, tenis: false, luzes: 0.3, desf, extra: c => { fn(c); } }); st.overlay('#ff9a50', 0.08); }
shot(ANDA0, (st, t, u, a, b) => {   // caminhando ao pôr do sol, ainda olhando o celular
  cam(st, xAnda(t) + 40, 1460, 1.9);
  porDoSol(st, t, c => { andando(NA, t, { bolso: 0 }); sombra(c, NA.x, CHAO, 110); NA.draw(c, t); });
}, 'por');
shot(BOLSO, (st, t, u, a, b) => {   // guarda o celular no bolso e segue
  cam(st, xAnda(t) + 30, lerp(1440, 1420, u), lerp(2.6, 2.8, u));
  porDoSol(st, t, c => { andando(NA, t, { bolso: prog(t, a + 0.1, a + 1.0) }); sombra(c, NA.x, CHAO, 110); NA.draw(c, t); }, 1.6);
}, 'por');
shot(pal('n13', 12) - 0.05, (st, t, u, a, b) => {   // os passos, câmera baixa acompanhando
  cam(st, xAnda(t) + 20, CHAO - 70, 5.0);
  porDoSol(st, t, c => { andando(NA, t); sombra(c, NA.x, CHAO, 110); NA.draw(c, t); }, 2);
}, 'por');
shot(I('n14') - 0.3, (st, t, u, a, b) => {   // a câmera se afasta devagar
  const z = lerp(1.6, 0.85, easeInOut(u));
  cam(st, lerp(xAnda(t) + 40, xAnda(t) - 100, u), lerp(1460, 1250, easeInOut(u)), z);
  porDoSol(st, t, c => { andando(NA, t); sombra(c, NA.x, CHAO, 110); NA.draw(c, t); });
}, 'por');
shot(E('n14') + 0.25, (st, t, u, a, b) => {   // expressão tranquila final
  cam(st, xAnda(t) + 20, lerp(1435, 1430, u), lerp(3.4, 3.6, u));
  porDoSol(st, t, c => { andando(NA, t); NA.olhar = [0.9, -0.1]; NA.palp = 0.2; NA.boca = 'sorriso'; sombra(c, NA.x, CHAO, 110); NA.draw(c, t); }, 2.4);
  vinheta(st, 0.3);
}, 'por');

// ---------- luz e grade por plano ----------
const LUZES = {
  quarto: { dir: 1, sombra: 0.34, tinta: '#a8c8ff', tintaA: 0.18, aro: 'rgba(150,200,255,1)', aroA: 0.85, topo: 0.12, proj: { a: 0.24, dx: -0.4, comp: 0.26, blur: 9 } },
  tela: { dir: 1, sombra: 0.2, tinta: '#ffffff', tintaA: 0.05, aro: 'rgba(255,255,255,0.6)', aroA: 0.2, topo: 0.1, proj: { a: 0, dx: 0.3, comp: 0.2, blur: 8 } },
  cafe: { dir: -1, sombra: 0.3, tinta: '#ffd8a0', tintaA: 0.16, aro: 'rgba(255,214,150,0.95)', aroA: 0.7, topo: 0.3, proj: { a: 0.3, dx: 0.2, comp: 0.2, blur: 8 } },
  drama: { dir: 1, sombra: 0.42, tinta: '#e8d0c0', tintaA: 0.12, aro: 'rgba(255,200,160,1)', aroA: 0.9, topo: 0.25, proj: { a: 0.4, dx: 0, comp: 0.2, blur: 6 } },
  praca: { dir: 1, sombra: 0.26, tinta: '#fff4dc', tintaA: 0.1, aro: 'rgba(255,240,200,0.9)', aroA: 0.6, topo: 0.2, proj: { a: 0.3, dx: -0.6, comp: 0.25, blur: 8 } },
  rua: { dir: 1, sombra: 0.26, tinta: '#fff8e0', tintaA: 0.08, aro: 'rgba(255,250,220,0.9)', aroA: 0.6, topo: 0.25, proj: { a: 0.3, dx: -0.6, comp: 0.3, blur: 8 } },
  dia: { dir: 1, sombra: 0.28, tinta: '#ffe0b0', tintaA: 0.14, aro: 'rgba(255,220,160,1)', aroA: 0.8, topo: 0.2, proj: { a: 0.3, dx: -0.5, comp: 0.3, blur: 8 } },
  por: { dir: -1, sombra: 0.36, tinta: '#ffb070', tintaA: 0.2, aro: 'rgba(255,180,110,1)', aroA: 1, topo: 0.15, proj: { a: 0.36, dx: 1.2, comp: 0.5, blur: 10 } },
};
const GR = {
  quarto: { bloom: 0.36, quente: 0, frio: 0.12, contraste: 0.15, poeira: 0.1 },
  tela: { bloom: 0.22, quente: 0.02, frio: 0, contraste: 0.08, poeira: 0 },
  cafe: { bloom: 0.32, quente: 0.14, frio: 0, contraste: 0.13, poeira: 0.3 },
  drama: { bloom: 0.36, quente: 0.04, frio: 0.06, contraste: 0.2, poeira: 0.2 },
  praca: { bloom: 0.3, quente: 0.08, frio: 0.02, contraste: 0.12, poeira: 0.3 },
  rua: { bloom: 0.32, quente: 0.06, frio: 0, contraste: 0.12, poeira: 0.3 },
  dia: { bloom: 0.4, quente: 0.14, frio: 0, contraste: 0.12, poeira: 0.5 },
  por: { bloom: 0.45, quente: 0.2, frio: 0, contraste: 0.14, poeira: 0.4 },
};
SH.sort((p, q) => p.a - q.a);
function atual(t) { let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++; return i; }
export function grade(t) { return GR[SH[atual(t)].luzKey]; }
function desenhar(st, t) {
  const i = atual(t), s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
  if (t > DUR - 1.1) fadePreto(st, sstep(DUR - 1.1, DUR - 0.1, t));
}
export const CORTES = SH.map(s => s.a);
const lim = [0, I('n3') - 0.1, I('n5') - 0.2, I('n7') - 0.2, I('n10') - 0.2, ANDA0, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
