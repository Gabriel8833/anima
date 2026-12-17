// TIPOS DE PESSOAS QUE SENTEM INVEJA DE VOCÊ — série animada adulta, humor irônico, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, speedLines, sparkle, star5, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/inveja.js';
import { PISO, RODAPE } from '../../../cenarios/inveja.js';
import { gutoD, marcosD, nandoD, feD, carolD, leoD, biaD, canecaMao } from '../../../personagens/elenco.js';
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
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombra = false; P.semSombraProj = false; P.sob = [0, 0]; P.sobA = [0, 0]; P.wink = false; P.tremeSorriso = 0; P.sorrisoW = 1; return P; }; }
const rB = BI.reset.bind(BI); BI.reset = () => { rB(); BI.coque = true; return BI; };
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.3, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.3, o); P.olhar = [0, 0]; return P; }
function anda(P, x, t, { vel = 8, dir = 1, y = PISO, o = 0, bracos = 1 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  if (bracos) { P.ik(-1, -50 + s * 28, -112); P.ik(1, 50 - s * 28, -112); }
  return P;
}
function senta(P, x, t, o = 0) { base(P, x, PISO, t, o); P.pernas = [{ p: [-58, 0], j: [-56, -150] }, { p: [58, 0], j: [56, -150] }]; return P; }
function flashB(st, t, a, d = 0.18, cor = '#ffffff', k0 = 0.7) { const k = Math.max(1 - prog(t, a, a + d), 0) * (t >= a ? 1 : 0); if (k > 0) st.camada(0, c => { c.save(); c.globalAlpha = k0 * k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function falando(P, t, on) { if (on) P.boca = Math.sin(t * 22) > 0 ? 'aberta' : 'meia'; }
const sobUma = (P, k = 1) => { P.sob = [0, -16 * k]; P.sobA = [0, 0.25 * k]; };
function sombra(c, x, y, rx, a = 0.25) { ellipse(c, x, y, rx, rx * 0.16, `rgba(30,20,40,${a})`, { stroke: null }); }
function gesto(P, t, k = 1, o = 0) { const g = Math.sin(t * 5 + o); P.ik(1, 120 + g * 30 * k, -200 - Math.abs(g) * 40 * k); P.ik(-1, -90, -150 + g * 10); }
const twitch = (t, a) => t > a && ((t - a) % 0.7) < 0.12;
function vinheta(st, a, cor = 'rgba(0,0,0,1)') { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }

// ---------- cafeteria: mesa entre dois personagens ----------
const LX = 330, RX = 750, MX = 540;
function cafe(st, t, { esq = null, dir = null, Pe = NA, Pd = GU, mesa = null, desf = 1.2, o = {} } = {}) {
  A.sala(st, t, A.CAFE, { desf, o, extra: c => {
    A.cadeira(c, LX, '#3a2418'); A.cadeira(c, RX, '#3a2418');
    senta(Pe, LX, t, 1); Pe.olhar = [1, 0]; Pe.rostoX = 10; Pe.ik(-1, 70, -150, true); Pe.ik(1, 150, -150, true); Pe.frente = [true, true]; esq?.(Pe); Pe.draw(c, t);
    senta(Pd, RX, t, 3); Pd.flip = -1; Pd.olhar = [-1, 0]; Pd.rostoX = -10; Pd.ik(-1, -70, -150, true); Pd.ik(1, 150, -150, true); Pd.frente = [true, true]; dir?.(Pd); Pd.draw(c, t);
    A.mesaLanche(c, MX, 440);
    A.xicara(c, MX - 110, A.MESA_L - 4, 0.8, t); A.xicara(c, MX + 120, A.MESA_L - 4, 0.8, t + 1);
    mesa?.(c);
    Pe.drawArms(c, t); Pd.drawArms(c, t);
  } });
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'cafe') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — abertura na cafeteria =================
shot(0, (st, t, u, a, b) => {   // dois amigos: Nando conta a conquista, Guto sorri forçado
  cam(st, 540, lerp(1330, 1320, u), lerp(1.55, 1.7, u));
  cafe(st, t, { esq: P => { P.exp = 'feliz'; falando(P, t, true); gesto(P, t); P.maoD = A.crachaMao; P.frente = [false, false]; }, dir: P => { P.exp = 'feliz'; P.boca = 'forcado'; P.tremeSorriso = 1; P.wink = twitch(t, 3); } });
});
shot(pal('n1', 5), (st, t, u, a, b) => {   // close no Nando empolgado
  cam(st, LX + 30, lerp(1250, 1240, u), lerp(2.7, 2.9, u), [0, 0], -0.02);
  cafe(st, t, { desf: 2, esq: P => { P.exp = 'feliz'; falando(P, t, true); gesto(P, t, 1.4); P.maoD = A.crachaMao; P.frente = [false, false]; P.headTilt = Math.sin(t * 4) * 0.06; }, dir: P => { P.boca = 'forcado'; } });
});
const TW = pal('n1', 10);
shot(pal('n1', 10) - 0.1, (st, t, u, a, b) => {   // aproxima devagar do Guto: olho começa a tremer
  cam(st, RX - 20, lerp(1250, 1235, u), lerp(2.4, 3.6, easeInOut(u)));
  cafe(st, t, { desf: 2.2, esq: P => { falando(P, t, true); gesto(P, t); }, dir: P => { P.exp = 'feliz'; P.boca = 'forcado'; P.sorrisoW = 1.2; P.tremeSorriso = 1; P.piscar = 0; P.wink = twitch(t, a + 0.6); P.veia = prog(t, b - 1.2, b - 0.4); P.olhar = [-1, 0]; } });
}, 'cafe');

// ================= CENA 2 — o competidor silencioso =================
shot(I('n2') - 0.2, (st, t, u, a, b) => {   // Marcos: gole de café, sorriso superior
  cam(st, RX - 30, lerp(1240, 1230, u), lerp(2.5, 2.8, u), [0, 0], 0.02);
  cafe(st, t, { Pe: NA, Pd: MA, desf: 2, dir: P => { P.ik(1, 60, -190, true); sobUma(P, 1); P.boca = 'lado'; P.olhar = [-0.4, 0]; P.palp = 0.35; P.headTilt = -0.08; }, mesa: c => { const [mx, my] = MA.mao(1); A.xicara(c, mx, my + 6, 0.8, t); } });
}, 'cafe');
const C1 = pal('n3', 1), C2 = pal('n3', 7);
shot(I('n3') - 0.1, (st, t, u, a, b) => {   // conquista vs conquista maior (balões com troféus)
  const k1 = prog(t, C1, C1 + 0.4), k2 = prog(t, C2, C2 + 0.4);
  cam(st, MX, lerp(1180, 1160, u), lerp(1.4, 1.5, u));
  cafe(st, t, { Pe: NA, Pd: MA, desf: 1.4, esq: P => { P.exp = 'feliz'; falando(P, t, t < C2); gesto(P, t); P.frente = [false, true]; if (k2 > 0.5) { P.exp = 'preocupado'; P.boca = 'reta'; P.headY = 8; } }, dir: P => { P.boca = 'reta'; P.palp = 0.3; if (t > C2 - 0.1) { falando(P, t, true); P.bracos(0.5, 0.3, 2.2, 0.3); sobUma(P, 1); P.frente = [false, false]; } } });
  st.mundo(c => {
    const [hx, hy] = NA.cabeca(), [mx, my] = MA.cabeca();
    A.balaoIcone(c, hx + 40 - k2 * 160, hy - 210 + k2 * 40, 0.75 * (1 - 0.4 * k2), k1, cc => A.trofeu(cc, 0, 60, 0.7));
    A.balaoIcone(c, mx - 20, hy - 330, 1.25, k2, cc => { A.trofeu(cc, 0, 80, 1.15, '#f4c430'); star5(cc, -100, -50, 16, '#f4c430', { lw: 3 }); star5(cc, 100, -40, 14, '#f4c430', { lw: 3 }); }, { lado: -1 });
  });
}, 'cafe');
const CEL = pal('n4', 0) - 0.1, CRUZA = pal('n4', 3), BATE = pal('n4', 5);
shot(CEL, (st, t, u, a, b) => {   // Nando mostra o celular novo
  const k = easeBack(prog(t, a, a + 0.4));
  cam(st, lerp(MX - 80, MX - 40, u), 1220, lerp(1.9, 2.05, u));
  cafe(st, t, { Pe: NA, Pd: MA, desf: 1.8, esq: P => { P.exp = 'feliz'; P.boca = 'aberta'; P.ik(1, lerp(150, 230, k), lerp(-150, -250, k), true); P.maoD = A.celNovoMao(1); P.brilhoOlhos = 0.2; }, dir: P => { P.boca = 'reta'; P.olhar = [-1, 0.2]; sobUma(P, 0.6); } });
  st.mundo(c => { const [mx, my] = NA.mao(1); for (let i = 0; i < 3; i++) sparkle(c, mx + Math.cos(t * 4 + i * 2) * 70, my - 60 + Math.sin(t * 4 + i * 2) * 50, 18, '#ffffff', 0.9); });
}, 'cafe');
shot(CRUZA, (st, t, u, a, b) => {   // Marcos cruza os braços… e bate um celular gigante na mesa
  const bate = t > BATE, im = impulse(t, BATE, 1, 0.35);
  cam(st, lerp(MX + 60, MX + 20, u), 1240, lerp(1.7, 1.85, u), shake(t, im * 1.4));
  cafe(st, t, { Pe: NA, Pd: MA, desf: 1.6,
    esq: P => { P.ik(1, 200, -220, true); P.maoD = A.celNovoMao(0.4); P.exp = bate ? 'choque' : 'feliz'; P.boca = bate ? 'o' : 'sorriso'; P.olhoTam = bate ? 1.3 : 1; P.jump = im * 20; },
    dir: P => { if (!bate && t < BATE - 0.35) { P.ik(-1, 40, -210, true); P.ik(1, -40, -214, true); P.boca = 'lado'; sobUma(P, 1); P.palp = 0.3; } else if (!bate) { P.ik(1, -60, -260, true); P.maoD = A.celMarcosMao; P.boca = 'sorriso'; sobUma(P, 1.2); } else { P.ik(1, -170, -152, true); P.boca = 'sorriso'; sobUma(P, 1.2); P.palp = 0.35; P.headTilt = -0.1; } },
    mesa: c => { if (bate) A.celGigante(c, MX + 20, A.MESA_L - 6 - im * 30, 0.9, t, 1); } });
  if (bate) st.mundo(c => { for (let i = 0; i < 6; i++) { const a2 = i / 6 * Math.PI + Math.PI; line(c, [[MX + 20 + Math.cos(a2) * 220, A.MESA_L - 30 + Math.sin(a2) * 70], [MX + 20 + Math.cos(a2) * (260 + im * 60), A.MESA_L - 30 + Math.sin(a2) * (90 + im * 30)]], '#ffffff', 6); } });
}, 'cafe');
shot(pal('n4', 6) - 0.05, (st, t, u, a, b) => {   // zoom dramático no celular
  cam(st, MX, 1300, 1.2);
  A.sala(st, t, A.CAFE, { desf: 9 });
  st.overlay('#120814', 0.35);
  st.camada(0, c => { A.celGiganteClose(c, 540, 960, lerp(1.0, 1.25, easeOut(u)), t); const g = prog(t, a + 0.1, a + 0.5); if (g > 0 && g < 1) line(c, [[lerp(200, 900, g), 520], [lerp(100, 800, g), 1400]], 'rgba(255,255,255,0.7)', 50); sparkle(c, 760, 560, 60 * Math.abs(Math.sin(t * 6)), '#ffffff', 1); });
  vinheta(st, 0.5);
}, 'drama');
shot(E('n4') - 0.15, (st, t, u, a, b) => {   // close: expressão competitiva
  cam(st, RX - 10, 1225, lerp(3.4, 3.9, u));
  cafe(st, t, { Pe: NA, Pd: MA, desf: 2.4, dir: P => { P.ik(1, -170, -152, true); P.boca = 'sorriso'; P.sorrisoW = 1.2; sobUma(P, 1.4); P.palp = 0.4; P.headTilt = -0.12; P.olhar = [-1, 0]; }, mesa: c => A.celGigante(c, MX + 20, A.MESA_L - 6, 0.9, t, 1) });
  vinheta(st, 0.35);
}, 'drama');
const PROMO = pal('n5', 2);
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // "Foi promovido?" — Nando com o crachá novo, confete
  cam(st, LX + 20, 1230, lerp(2.4, 2.6, u));
  cafe(st, t, { Pe: NA, Pd: MA, desf: 2, esq: P => { P.exp = 'feliz'; P.boca = 'aberta'; P.ik(1, 140, -300, true); P.maoD = A.crachaMao; P.bracoE = { a: 2.4, b: 0.3 }; P.frente = [false, true]; P.jump = Math.abs(Math.sin(t * 7)) * 12; } });
  st.mundo(c => A.confete(c, LX - 400, LX + 400, 900, 1600, t, a));
}, 'feliz');
shot(PROMO, (st, t, u, a, b) => {   // Marcos já "pensava em abrir uma empresa"
  const k = prog(t, pal('n5', 5) - 0.2, pal('n5', 5) + 0.3);
  cam(st, lerp(RX - 60, RX - 100, u), lerp(1150, 1120, u), lerp(1.9, 2.0, u));
  cafe(st, t, { Pe: NA, Pd: MA, desf: 1.8, esq: P => { P.maoD = A.crachaMao; P.ik(1, 200, -200, true); P.exp = 'preocupado'; P.boca = 'reta'; }, dir: P => { falando(P, t, t < E('n5')); P.ik(1, -10, -250, true); P.ik(-1, 10, -252, true); P.frente = [true, true]; sobUma(P, 1); P.headTilt = -0.12; P.olhar = [-0.6, -0.4]; }, mesa: c => A.celGigante(c, MX + 20, A.MESA_L - 6, 0.9, t, 0.6) });
  st.mundo(c => { const [hx, hy] = MA.cabeca(); A.balaoIcone(c, hx + 30, hy - 330, 1.05, k, cc => { A.predio(cc, 0, 100, 0.55, t); }, { pens: 1, lado: -1 }); });
}, 'cafe');

// ================= CENA 3 — o desmerecedor (praça) =================
const LEX = 700, CAX = 380;
function praca(st, t, { le = null, ca = null, desf = 1.2, mundo = null } = {}) {
  A.sala(st, t, A.PRACA, { desf, extra: c => {
    A.banco(c, 900);
    if (ca) { ca(CA); sombra(c, CA.x, PISO, 120); CA.draw(c, t); }
    if (le) { le(LE); sombra(c, LE.x, PISO, 120); LE.draw(c, t); }
    mundo?.(c);
  } });
}
const leTedio = (P, t) => { base(P, LEX, PISO, t, 2); P.flip = -1; P.palp = 0.5; P.boca = 'lado'; P.ik(-1, -60, -140); P.ik(1, 60, -140); P.olhar = [-0.6, 0]; P.lean = -0.04; P.headTilt = 0.06; };
shot(I('n6') - 0.2, (st, t, u, a, b) => {   // Léo, entediado, chiclete
  const bol = ((t - a) % 1.4) / 1.4;
  cam(st, LEX - 20, lerp(1230, 1220, u), lerp(2.5, 2.8, u));
  praca(st, t, { desf: 2, le: P => { leTedio(P, t); P.olhar = [0, 0]; P.boca = 'bico'; P.rostoX = 0; } });
  st.mundo(c => { const [hx, hy] = LE.cabeca(); circle(c, hx - 4, hy + 34, 6 + bol * 30, 'rgba(255,150,190,0.9)', { lw: 3 }); });
}, 'praca');
const DEF = pal('n7', 7);
shot(I('n7') - 0.1, (st, t, u, a, b) => {   // Carol chega feliz; Léo procura defeito com lupa
  const k = prog(t, a, a + 1.2), lu = prog(t, DEF - 0.3, DEF + 0.2);
  cam(st, lerp(500, 560, u), 1280, lerp(1.45, 1.6, u));
  praca(st, t, { ca: P => { if (k < 1) anda(P, lerp(-50, CAX, easeOut(k)), t, { vel: 9, o: 5 }); else base(P, CAX, PISO, t, 5); P.exp = 'feliz'; P.boca = 'aberta'; P.olhar = [1, 0]; P.rostoX = 10; if (k >= 1) { falando(P, t, true); P.bracos(2.3, 0.4, 2.4, 0.4); P.jump = Math.abs(Math.sin(t * 6)) * 14; } },
    le: P => { leTedio(P, t); if (lu > 0) { P.ik(1, 70, -230, true); P.maoD = A.lupaMao; P.lean = -0.12 * lu; P.olhar = [-1, 0.2]; P.headTilt = -0.1; sobUma(P, 1); } } });
}, 'praca');
const PROVA = pal('n8', 0), FACIL = pal('n8', 4), NOVO = pal('n8', 6), NAO = pal('n8', 9);
shot(PROVA - 0.1, (st, t, u, a, b) => {   // close Carol: passou na prova!
  cam(st, CAX + 10, lerp(1210, 1195, u), lerp(2.6, 2.9, u), [0, 0], -0.02);
  praca(st, t, { desf: 2.2, ca: P => { base(P, CAX, PISO, t, 5); P.exp = 'feliz'; P.boca = 'aberta'; P.ik(1, 110, -300, true); P.maoD = A.provaOkMao; P.bracoE = { a: 2.6, b: 0.3 }; P.frente = [false, true]; P.jump = Math.abs(Math.sin(t * 8)) * 16; P.brilhoOlhos = 0.25; } });
  st.mundo(c => A.confete(c, CAX - 300, CAX + 300, 900, 1500, t, a, 16));
}, 'praca');
shot(FACIL - 0.05, (st, t, u, a, b) => {   // close Léo: "foi fácil" (tédio absoluto)
  cam(st, LEX - 10, 1225, lerp(2.9, 3.2, u), [0, 0], 0.02);
  praca(st, t, { desf: 2.4, le: P => { leTedio(P, t); P.boca = t < pal('n8', 6) - 0.1 ? 'meia' : 'lado'; P.palp = 0.55; P.olhar = [-0.3, -0.5]; P.bracos(0.9, 1.3, 0.9, 1.3); } });
  st.mundo(c => { const [hx, hy] = LE.cabeca(); A.balaoIcone(c, hx - 150, hy - 200, 0.55, prog(t, a, a + 0.3), cc => A.maoMeh(cc, 0, 10, 1.3, t), { lado: 1 }); });
}, 'praca');
shot(NOVO - 0.05, (st, t, u, a, b) => {   // Carol mostra o tênis novo, orgulhosa
  cam(st, CAX + 30, 1240, lerp(2.4, 2.6, u));
  praca(st, t, { desf: 2.2, ca: P => { base(P, CAX, PISO, t, 5); P.exp = 'feliz'; P.boca = 'sorriso'; P.ik(1, 150, -230, true); P.ik(-1, 100, -226, true); P.maoD = A.caixaTenis; P.frente = [true, true]; P.olhar = [1, 0]; P.rostoX = 10; P.headTilt = 0.08; } });
}, 'praca');
shot(NAO - 0.05, (st, t, u, a, b) => {   // dois planos: ele boceja, o sorriso dela murcha
  const meio = a + (b - a) * 0.5;
  if (t < meio) {
    cam(st, LEX - 10, 1225, 3.0);
    praca(st, t, { desf: 2.4, le: P => { leTedio(P, t); P.boca = 'grito'; P.exp = 'fechado'; P.ik(1, -10, -300, true); P.frente = [false, true]; P.headTilt = -0.12; } });
  } else {
    cam(st, CAX + 10, 1215, 2.9);
    praca(st, t, { desf: 2.4, ca: P => { base(P, CAX, PISO, t, 5); P.exp = 'preocupado'; P.boca = 'reta'; P.ik(1, 120, -180, true); P.maoD = A.caixaTenis; P.olhar = [1, 0]; P.rostoX = 10; P.headY = 6; } });
  }
}, 'praca');
const INC = pal('n9', 4);
shot(I('n9') - 0.1, (st, t, u, a, b) => {   // ela vai embora feliz; o sucesso dela incomoda ele
  const k = prog(t, a, b), am = prog(t, INC, INC + 0.4);
  cam(st, lerp(560, LEX - 40, easeInOut(u)), lerp(1280, 1225, u), lerp(1.5, 2.6, easeInOut(u)));
  praca(st, t, { desf: 1.6, ca: P => { anda(P, lerp(CAX, -300, k), t, { vel: 9, dir: -1, o: 5 }); P.exp = 'feliz'; P.boca = 'sorriso'; },
    le: P => { leTedio(P, t); P.olhar = [-1, 0]; P.palp = 0.2; P.exp = am > 0 ? 'raiva' : 'normal'; P.boca = am > 0 ? 'torto' : 'reta'; P.veia = am; P.ik(1, 40, -200, true); P.maoD = am > 0.5 ? null : A.copoMao; } ,
    mundo: c => { if (am > 0.5) { const [mx, my] = LE.mao(1); c.save(); c.translate(mx, my - 20); c.scale(1, 0.4); A.copoMao(c, 1); c.restore(); for (let i = 0; i < 5; i++) circle(c, mx - 20 + i * 10, my - 20 + Math.sin(i) * 10, 5, '#8a5a32', { stroke: null }); } } });
}, 'praca');

// ================= CENA 4 — o falso apoiador (escritório) =================
const GX = 470, NX = 620;
function escritorio(st, t, { gu = null, na = null, fe = null, desf = 1.2, mundo = null } = {}) {
  A.sala(st, t, A.ESCRITORIO, { desf, extra: c => {
    A.planta(c, 980, 0.9);
    if (fe) { fe(FE); sombra(c, FE.x, PISO, 120); FE.draw(c, t); }
    if (na) { na(NA); sombra(c, NA.x, PISO, 120); NA.draw(c, t); }
    if (gu) { gu(GU); sombra(c, GU.x, PISO, 120); GU.draw(c, t); }
    mundo?.(c);
  } });
}
shot(I('n10') - 0.2, (st, t, u, a, b) => {   // Guto: sorrisão de propaganda
  cam(st, GX + 10, lerp(1220, 1210, u), lerp(2.6, 2.9, u));
  escritorio(st, t, { desf: 2, gu: P => { base(P, GX, PISO, t, 1); P.exp = 'feliz'; P.boca = 'sorriso'; P.sorrisoW = 1.35; P.ik(1, 110, -260); P.ik(-1, -110, -260); P.olhar = [0, 0]; } });
  st.mundo(c => { const [hx, hy] = GU.cabeca(); sparkle(c, hx + 20, hy + 40, 26 * Math.abs(Math.sin((t - a) * 5)), '#ffffff', 1); });
}, 'escrit');
shot(I('n11') - 0.1, (st, t, u, a, b) => {   // abraço, tapinhas, comemoração
  const tap = Math.abs(Math.sin(t * 10));
  cam(st, (GX + NX) / 2, lerp(1260, 1240, u), lerp(1.9, 2.1, u));
  escritorio(st, t, { desf: 1.6,
    na: P => { base(P, NX, PISO, t, 2); P.flip = -1; P.exp = 'feliz'; P.boca = 'aberta'; P.ik(1, 70, -220); P.ik(-1, -70, -200); P.olhar = [-1, 0]; P.maoD = A.crachaMao; },
    gu: P => { base(P, GX + 40, PISO, t, 1); P.exp = 'feliz'; P.boca = 'aberta'; P.olhar = [1, 0]; P.rostoX = 10; P.ik(1, 170, -250 + tap * 20, true); P.ik(-1, 150, -200, true); P.frente = [true, true]; P.lean = 0.08; },
    mundo: c => A.confete(c, GX - 300, NX + 300, 850, 1550, t, a, 18) });
}, 'escrit');
const SAI = pal('n12', 3), VIRA = SAI + 0.15, FOFOCA = pal('n12', 6) - 0.2;
shot(I('n12') - 0.1, (st, t, u, a, b) => {   // Nando sai; o sorriso some e ele revira os olhos
  const k = prog(t, a, VIRA), vira = t > VIRA, im = impulse(t, VIRA, 1, 0.3);
  cam(st, lerp(GX + 80, GX + 20, u), 1230, vira ? 2.8 : 2.0, shake(t, im * 0.6));
  escritorio(st, t, { desf: 1.8,
    na: P => { anda(P, lerp(NX, NX + 700, easeIn(k)), t, { vel: 8, o: 2 }); P.exp = 'feliz'; P.boca = 'sorriso'; P.maoD = A.crachaMao; },
    gu: P => { base(P, GX, PISO, t, 1); if (!vira) { P.exp = 'feliz'; P.boca = 'sorriso'; P.sorrisoW = 1.3; P.bracoD = { a: 2.6 + Math.sin(t * 12) * 0.25, b: 0.2 }; P.olhar = [1, 0]; P.rostoX = 10; } else { P.exp = 'raiva'; P.boca = 'torto'; P.olhar = [0.4, -1]; P.piscar = 0; P.headTilt = -0.12; P.ik(-1, -60, -140); P.ik(1, 60, -140); P.palp = 0.3; } } });
  flashB(st, t, VIRA, 0.12, '#ffffff', 0.5);
}, 'escrit');
shot(FOFOCA, (st, t, u, a, b) => {   // cochicha com o Fê: "será que ele merece?"
  const k = prog(t, a + 0.2, a + 0.6), inc = Math.sin(t * 3) * 0.35;
  cam(st, lerp(GX - 20, GX - 60, u), lerp(1200, 1180, u), lerp(1.8, 1.95, u));
  escritorio(st, t, { desf: 1.6,
    fe: P => { base(P, GX - 230, PISO, t, 4); P.olhar = [1, 0]; P.rostoX = 10; P.boca = 'reta'; sobUma(P, prog(t, a + 1.2, a + 1.8)); P.ik(1, 60, -200, true); P.maoD = canecaMao(); },
    gu: P => { base(P, GX, PISO, t, 1); P.flip = -1; P.lean = -0.12; P.olhar = [-1, 0]; P.rostoX = -10; falando(P, t, true); P.ik(1, 130, -210 + Math.sin(t * 6) * 20, true); P.frente = [false, true]; sobUma(P, 1); P.exp = 'raiva'; } ,
    mundo: c => { const [hx, hy] = GU.cabeca(); A.balaoIcone(c, hx - 60, hy - 250, 0.85, k, cc => { A.balanca(cc, 0, 30, 0.75, inc); A.sinalInterrog(cc, 100, -20, 0.6); }, { pens: 1, lado: 1 }); } });
}, 'escrit');

// ================= CENA 5 — o observador (sofá, à noite) =================
const BX = 460;
function salaBia(st, t, fn, desf = 1.2) {
  A.sala(st, t, A.SALA_C, { desf, extra: c => {
    A.sofa(c, BX, '#6a5a8a', 640);
    base(BI, BX - 40, PISO, t, 6); BI.pernas = [{ p: [-58, 0], j: [-56, -150] }, { p: [58, 0], j: [56, -150] }];
    BI.ik(-1, -20, -176, true); BI.ik(1, 24, -182, true); BI.frente = [true, true]; BI.maoD = A.celMao(1); BI.olhar = [0, 0.9]; BI.boca = 'reta'; BI.palp = 0.25;
    fn?.(BI); BI.draw(c, t);
    A.sofaFrente(c, BX, '#6a5a8a', 640);
    const [mx, my] = BI.mao(1); glow(c, mx, my - 40, 260, '#9ad8ff', 0.35);
  } });
}
shot(I('n13') - 0.2, (st, t, u, a, b) => {   // Bia no sofá, luz do celular no rosto
  cam(st, BX - 40, lerp(1260, 1240, u), lerp(1.7, 2.3, easeInOut(u)));
  salaBia(st, t, P => { P.olhar = [0, 0.9]; }, 1.4);
  st.overlay('#06081a', 0.25);
}, 'noite');
function telaBia(st, t, posts, rol, extra = {}) {
  cam(st, BX, 1250, 1.3);
  A.sala(st, t, A.SALA_C, { desf: 8 });
  st.overlay('#06081a', 0.55);
  st.camada(0, c => A.telaFeed(c, 540, 960, 1.55, { posts, rol, t, ...extra }));
}
function closeBia(st, t, u, { ol = [0, 0.9], tam = 1.2, z = 3.6 } = {}) {
  cam(st, BX - 40, 1230, lerp(z, z + 0.4, u));
  salaBia(st, t, P => { P.olhar = ol; P.olhoTam = tam; P.piscar = 0; P.palp = 0.1; P.sob = [0, -6]; }, 2.5);
  st.overlay('#06081a', 0.2);
}
const F = [I('n14') - 0.1, pal('n14', 4), pal('n14', 8), pal('n14', 10), pal('n14', 12), pal('n14', 15), E('n14') - 0.25];
shot(F[0], (st, t, u) => telaBia(st, t, ['praia', 'compras'], easeInOut(u) * 640), 'tela');
shot(F[1], (st, t, u) => closeBia(st, t, u, { ol: [Math.sin(t * 6) * 0.6, 0.8], tam: 1.25 }), 'noite');
shot(F[2], (st, t, u) => telaBia(st, t, ['compras', 'trofeu'], 640 * easeOut(u)), 'tela');
shot(F[3], (st, t, u) => closeBia(st, t, u, { ol: [0, 0.9 - u * 1.6], tam: 1.45, z: 4.2 }), 'noite');
shot(F[4], (st, t, u) => telaBia(st, t, ['trofeu', 'mapa'], 640 * easeOut(u)), 'tela');
shot(F[5], (st, t, u) => telaBia(st, t, ['mapa', 'mudanca'], 640 * easeOut(u)), 'tela');
shot(F[6], (st, t, u) => closeBia(st, t, u, { ol: [Math.sin(t * 14), 0.9], tam: 1.55, z: 5.0 }), 'noite');
const CUR = pal('n15', 2);
shot(I('n15') - 0.1, (st, t, u, a, b) => {   // o polegar paira sobre o coração… e desiste
  const p = prog(t, a, CUR), v = prog(t, CUR + 0.2, b);
  const px = lerp(150, -180, easeInOut(p)) + v * 260, py = lerp(400, 230, easeInOut(p)) + v * 160;
  telaBia(st, t, ['mudanca'], 0, { polegar: [px, py] });
}, 'tela');
shot(pal('n15', 3), (st, t, u, a, b) => {   // cara de nada, bloqueia o celular
  const off = t > b - 0.6;
  cam(st, BX - 40, 1240, lerp(2.8, 3.1, u));
  A.sala(st, t, A.SALA_C, { desf: 2.4, extra: c => {
    A.sofa(c, BX, '#6a5a8a', 640);
    base(BI, BX - 40, PISO, t, 6); BI.pernas = [{ p: [-58, 0], j: [-56, -150] }, { p: [58, 0], j: [56, -150] }]; BI.ik(1, 24, off ? -150 : -182, true); BI.ik(-1, -20, -170, true); BI.frente = [true, true]; BI.maoD = A.celMao(off ? 0 : 1); BI.olhar = [0, off ? 0 : 0.9]; BI.boca = 'reta'; BI.palp = 0.45; BI.headTilt = off ? -0.06 : 0;
    BI.draw(c, t); A.sofaFrente(c, BX, '#6a5a8a', 640);
  } });
  st.overlay('#06081a', off ? 0.45 : 0.25);
}, 'noite');

// ================= CENA 6 — a reflexão e o fechamento =================
const CRIT = I('n16') - 0.2, SIL = pal('n16', 10);
shot(CRIT, (st, t, u, a, b) => {   // crítica sincera: Fê ajeita a gola do Nando; os dois riem
  const aj = prog(t, a + 1.2, a + 2.4), ok = t > a + 2.6;
  cam(st, 540, lerp(1240, 1220, u), lerp(1.9, 2.1, u));
  A.sala(st, t, A.PRACA, { desf: 1.6, extra: c => {
    A.banco(c, 900);
    base(FE, 420, PISO, t, 4); FE.olhar = [1, 0]; FE.rostoX = 10; FE.exp = 'feliz'; FE.boca = ok ? 'aberta' : 'sorriso'; if (aj > 0 && !ok) { FE.ik(1, 190, -250 + Math.sin(t * 10) * 10, true); FE.frente = [false, true]; } else if (ok) { FE.ik(1, 110, -290); } else { FE.ik(1, 150, -230); }
    sombra(c, 420, PISO, 120); FE.draw(c, t);
    base(NA, 650, PISO, t, 2); NA.flip = -1; NA.olhar = [-1, aj > 0 && !ok ? 0.8 : 0]; NA.exp = 'feliz'; NA.boca = ok ? 'aberta' : 'sorriso'; NA.ik(-1, -60, -150); NA.ik(1, 60, -150); if (ok) NA.bracoD = { a: 2.4, b: 0.6 };
    sombra(c, 650, PISO, 120); NA.draw(c, t);
  } });
}, 'praca');
shot(SIL, (st, t, u, a, b) => {   // silêncio que não é ressentimento: Carol lendo, sorri e faz joinha
  const ok = prog(t, b - 1.2, b - 0.8);
  cam(st, 470, lerp(1270, 1250, u), lerp(2.3, 2.5, u));
  A.sala(st, t, A.PRACA, { desf: 2, extra: c => {
    A.banco(c, 520);
    senta(CA, 470, t, 5); CA.ik(-1, -10, -190, true); CA.ik(1, 30, -194, true); CA.frente = [true, true]; CA.olhar = [0, 0.8]; CA.boca = 'sorriso'; CA.palp = 0.15;
    if (ok > 0) { CA.olhar = [1, 0]; CA.rostoX = 10; CA.ik(1, 140, -250); CA.frente = [true, false]; CA.exp = 'feliz'; }
    CA.draw(c, t);
    const [mx, my] = CA.mao(-1); rrect(c, mx - 50, my - 70, 100, 70, 6, '#2f7fe0', { lw: 4 }); line(c, [[mx, my - 70], [mx, my]], '#1a4a9a', 4);
    if (ok > 0) { const [hx, hy] = CA.mao(1); c.save(); c.translate(hx, hy); c.scale(ok, ok); rrect(c, -14, -50, 24, 40, 10, PELE, { lw: 4 }); c.restore(); }
  } });
}, 'praca');
// os quatro tipos, cada um no seu canto (tela dividida), câmera se afastando
function painel(c, x, y, w, h, z, t, cor1, cor2, desenha) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, [[0, cor1], [1, cor2]]);
  c.translate(x + w / 2, y + h * 0.62); c.scale(z, z); desenha(c); c.restore();
  rrect(c, x, y, w, h, 0, null, { stroke: '#0a0a10', lw: 10 });
}
shot(I('n17') - 0.15, (st, t, u, a, b) => {
  const z = lerp(1.6, 1.15, easeInOut(u)), esc = prog(t, pal('n17', 10), pal('n17', 15));
  cam(st, 540, 960, 1);
  st.camada(0, c => {
    c.fillStyle = '#0a0a10'; c.fillRect(0, 0, W, H);
    const g = 1.0;
    painel(c, 0, 0, 540, 960, z, t, '#8a4a32', '#5a3426', cc => {   // Marcos e o celular gigante
      const P = base(MA, -40, 230, t, 3); P.ik(1, 140, -105, true); P.ik(-1, -60, -105, true); P.frente = [true, true]; sobUma(P, 1.2); P.boca = 'sorriso'; P.palp = 0.35; P.headTilt = -0.08; P.olhar = [0.4, 0]; P.draw(cc, t);
      rrect(cc, -260, 120, 520, 26, 8, '#f4f0e8', { lw: 5 }); A.celGigante(cc, 60, 120, 0.6, t, 1); P.drawArms(cc, t);
    });
    painel(c, 540, 0, 540, 960, z, t, '#8ac8f0', '#d8eed0', cc => {   // Léo com a lupa
      const P = base(LE, 0, 230, t, 2); P.ik(1, 90, -240, true); P.maoD = A.lupaMao; P.palp = 0.5; P.boca = 'lado'; P.olhar = [1, 0.2]; sobUma(P, 1); P.draw(cc, t);
    });
    painel(c, 0, 960, 540, 960, z, t, '#7a9a5a', '#4a6a3a', cc => {   // Guto revirando os olhos
      const P = base(GU, 0, 230, t, 1); P.exp = 'raiva'; P.boca = 'torto'; P.olhar = [0.4, -1]; P.piscar = 0; P.palp = 0.3; P.ik(-1, -60, -140); P.ik(1, 60, -140); P.draw(cc, t);
    });
    painel(c, 540, 960, 540, 960, z, t, '#2a3a5a', '#1a2238', cc => {   // Bia rolando o feed
      const P = base(BI, 0, 230, t, 6); P.ik(-1, -20, -180, true); P.ik(1, 24, -186, true); P.frente = [true, true]; P.maoD = A.celMao(1); P.olhar = [Math.sin(t * 5) * 0.4, 0.9]; P.olhoTam = 1.3; P.palp = 0.1; P.draw(cc, t); const [mx, my] = P.mao(1); glow(cc, mx, my - 40, 200, '#9ad8ff', 0.4);
    });
    if (esc > 0) { c.save(); c.globalAlpha = 0.35 * esc; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.restore(); }
  });
}, 'tela');
shot(I('n18') - 0.2, (st, t, u, a, b) => {   // Guto olha para a câmera e levanta uma sobrancelha
  const so = easeOut(prog(t, pal('n18', 5), pal('n18', 5) + 0.4));
  cam(st, RX + 30, lerp(1230, 1220, u), lerp(2.6, 3.3, easeInOut(u)));
  cafe(st, t, { desf: 2.6, Pe: NA, Pd: GU, esq: P => { P.alpha = 0; }, dir: P => { P.olhar = [0, 0]; P.rostoX = 0; P.boca = 'lado'; P.ik(1, -40, -150, true); P.ik(-1, -150, -150, true); sobUma(P, 1.3 * so); P.palp = 0.15 * so; P.headTilt = -0.05 * so; }, });
  vinheta(st, 0.3);
}, 'cafe');

// ---------- luz e grade por plano ----------
const LUZES = {
  cafe: { dir: -1, sombra: 0.3, tinta: '#ffd8a0', tintaA: 0.16, aro: 'rgba(255,214,150,0.95)', aroA: 0.7, topo: 0.3, proj: { a: 0.3, dx: 0.2, comp: 0.2, blur: 8 } },
  feliz: { dir: -1, sombra: 0.26, tinta: '#fff0c8', tintaA: 0.14, aro: 'rgba(255,236,180,1)', aroA: 0.8, topo: 0.35, proj: { a: 0.28, dx: 0.2, comp: 0.2, blur: 8 } },
  drama: { dir: 1, sombra: 0.4, tinta: '#f0d8ff', tintaA: 0.12, aro: 'rgba(230,200,255,1)', aroA: 0.9, topo: 0.3, proj: { a: 0.4, dx: 0, comp: 0.2, blur: 6 } },
  praca: { dir: 1, sombra: 0.26, tinta: '#fff4dc', tintaA: 0.1, aro: 'rgba(255,240,200,0.9)', aroA: 0.6, topo: 0.2, proj: { a: 0.3, dx: -0.6, comp: 0.25, blur: 8 } },
  escrit: { dir: 1, sombra: 0.28, tinta: '#fff0d0', tintaA: 0.12, aro: 'rgba(255,230,180,0.9)', aroA: 0.6, topo: 0.18, proj: { a: 0.3, dx: -0.5, comp: 0.24, blur: 8 } },
  noite: { dir: 1, sombra: 0.34, tinta: '#a8c8ff', tintaA: 0.2, aro: 'rgba(150,200,255,1)', aroA: 0.9, topo: 0.1, proj: { a: 0.26, dx: -0.4, comp: 0.26, blur: 9 } },
  tela: { dir: 1, sombra: 0.2, tinta: '#ffffff', tintaA: 0.05, aro: 'rgba(255,255,255,0.6)', aroA: 0.2, topo: 0.1, proj: { a: 0, dx: 0.3, comp: 0.2, blur: 8 } },
};
const GR = {
  cafe: { bloom: 0.32, quente: 0.14, frio: 0, contraste: 0.13, poeira: 0.3 },
  feliz: { bloom: 0.4, quente: 0.14, frio: 0, contraste: 0.13, poeira: 0.35 },
  drama: { bloom: 0.42, quente: 0.02, frio: 0.08, contraste: 0.2, poeira: 0.3 },
  praca: { bloom: 0.3, quente: 0.08, frio: 0.02, contraste: 0.12, poeira: 0.3 },
  escrit: { bloom: 0.3, quente: 0.1, frio: 0, contraste: 0.12, poeira: 0.3 },
  noite: { bloom: 0.36, quente: 0, frio: 0.12, contraste: 0.15, poeira: 0.1 },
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
const lim = [0, I('n2') - 0.2, I('n6') - 0.2, I('n10') - 0.2, I('n13') - 0.2, I('n16') - 0.2, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
