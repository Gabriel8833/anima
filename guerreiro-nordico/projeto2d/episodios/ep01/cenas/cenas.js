// O GUERREIRO — saga nórdica cinematográfica, planos sincronizados com a narração de tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad } from '../../../motor/desenho.js';
import { CHAO, BANCO, LAR_X, PORTA_X, fiorde, navioVela, navioCasco, salao, camaPeles, cobertorPele, vila, fachada, batentes, batalha, colina, pradaria, bafo, cavalinho, tumulo, nevando, chuva, flecha, lama, casaLonga, chama, fumaca, estandarte } from '../../../cenarios/nordico.js';
import { halvar, maeG, companheiro, guerreiroGen, criancaG, espada, escudo } from '../../../personagens/elenco.js';
import { correr } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, raios } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { const f = L[n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const HV = halvar(), M = maeG(), C = companheiro(), K = criancaG();
const A1 = guerreiroGen({ tunica: '#4a5a7a', barba: '#3a2a1a', elmo: '#8a8e98' }), A2 = guerreiroGen({ tunica: '#6a5a3a', barba: '#7a5a3a', elmo: '#7a7e88', s: 0.98 });
const E1 = guerreiroGen({ tunica: '#7a2a26', barba: '#1e1612', elmo: '#5a5e66', s: 1.02 }), E2 = guerreiroGen({ tunica: '#2a2a32', barba: '#5a3a20', elmo: '#6a6e76' }), E3 = guerreiroGen({ tunica: '#5a2a3a', barba: '#2a1e18', elmo: '#4e5258', s: 1.04 });
const TODOS = [HV, M, C, K, A1, A2, E1, E2, E3];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.semSombraProj = false; P.headY = 0; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.6, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.6, o); P.olhar = [0.4, 0]; P.rostoX = 6; return P; }
function anda(P, x, t, { vel = 7, dir = 1, y = CHAO, o = 0, bracos = 1 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  if (bracos) { P.ik(-1, -50 + s * 26, -112); P.ik(1, 50 - s * 26, -112); }
  return P;
}
function agacha(P, x, chao, t, k = 1, o = 0) { base(P, x, chao + 70 * k, t, o); const g = -70 * k; P.pernas = [{ p: [-46, g], j: [-74, g - 50 - 20 * (1 - k)] }, { p: [46, g], j: [74, g - 50 - 20 * (1 - k)] }]; return P; }
// mundo → coordenadas locais do personagem
function local(P, wx, wy) { const dx = wx - P.x, dy = wy - (P.y - P.jump + P.bob()), ca = Math.cos(P.lean), sa = Math.sin(P.lean); return [(dx * ca + dy * sa) / (P.s * P.flip), (-dx * sa + dy * ca) / (P.s * (1 - P.squash))]; }
const boca = P => P.toWorld(P.rostoX * 0.9, -258);
const ESP = (o = {}) => espada(o), ESC = (o = {}) => escudo(o);
const ESC_H = { c1: '#2f5a6a', c2: '#e2d6b8' }, ESC_C = { c1: '#3f6a4a', c2: '#c8a040' }, ESC_E = [{ c1: '#7a2a26', c2: '#2a2a32' }, { c1: '#2a2a32', c2: '#c8c0a8' }, { c1: '#5a2a3a', c2: '#d8ccb0' }];
function bracoSo(P, c, t, side) { c.save(); c.translate(P.x, P.y - P.jump + P.bob()); c.rotate(P.lean); c.scale(P.s * P.flip, P.s * (1 - P.squash)); P.desenharBraco(c, side, t); c.restore(); }
let TMP = null;
function misturar(st, fnA, fnB, u) {   // u = 0 só A, 1 só B
  if (u <= 0.001) return fnA(); if (u >= 0.999) return fnB();
  fnA(); const cv = st.canvas;
  if (!TMP || TMP.width !== cv.width) { TMP = document.createElement('canvas'); TMP.width = cv.width; TMP.height = cv.height; }
  const x = TMP.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TMP.width, TMP.height); x.drawImage(cv, 0, 0);
  fnB(); const c = st.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - u; c.drawImage(TMP, 0, 0); c.restore();
}
function nevoa(st, y0, a = 0.35, cor = '230,234,238') { st.camada(0, c => { const g = c.createLinearGradient(0, y0 - 500, 0, y0 + 300); g.addColorStop(0, `rgba(${cor},0)`); g.addColorStop(0.6, `rgba(${cor},${a})`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.fillRect(0, 0, W, H); }); }
function memoriaFiltro(st, k = 1) { const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.5 * k; c.fillStyle = '#ffb060'; c.fillRect(0, 0, W, H); c.restore(); const g = c.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(255,240,220,0)'); g.addColorStop(1, `rgba(255,236,210,${0.45 * k})`); c.save(); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }

// guerreiro com escudo e espada (pose de guarda). lado: 1 = olhando para a direita
function guarda(P, x, t, { dir = 1, y = CHAO, esc = ESC_H, ang = 1.9, o = 0 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.olhar = [0.8, 0]; P.rostoX = 10;
  const r = Math.sin(t * 2 + o) * 4;
  P.ik(-1, 40, -170 + r, true); P.maoE = ESC({ ...esc, perfil: 0.55 });
  P.ik(1, 70, -150 - r, false); P.maoD = ESP({ ang });
  P.pernas = [{ p: [-40, 0], j: [-34, -78] }, { p: [56, 0], j: [50, -80] }];
  return P;
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'mar') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — O MAR NÓRDICO =================
const xNavio = t => 300 + 34 * t;
shot(0, (st, t, u) => {   // paisagem gigantesca: montanhas geladas, mar agitado, um navio pequeno
  const x = xNavio(t);
  cam(st, x + 120, lerp(1080, 1130, u), lerp(0.62, 0.8, easeInOut(u)));
  fiorde(st, t, { extra: c => { navioVela(c, x, 1430, 0.42, t); navioCasco(c, x, 1430, 0.42, t, { tripulacao: 1 }); } });
  nevando(st, t, { n: 50, a: 0.6, vel: 0.6, grande: 0 });
});
shot(pal('n1', 4), (st, t, u) => {   // a câmera se aproxima: vela estufada, remos, espuma
  const x = xNavio(t);
  cam(st, x - 60 + 90 * u, lerp(1060, 1040, u), lerp(0.98, 1.1, u), shake(t, 0.01));
  fiorde(st, t, { desf: 1.1, extra: c => { navioVela(c, x, 1450, 1, t); navioCasco(c, x, 1450, 1, t, { tripulacao: 1 }); for (let i = 0; i < 8; i++) { const v = (t * 0.9 + i / 8) % 1; circle(c, x + 470 + v * 90, 1420 - Math.sin(v * Math.PI) * 120, 10 + 10 * v, '#f2f6f8', { stroke: null, alpha: 1 - v }); } } });
  nevando(st, t, { n: 60, a: 0.7, vel: 0.8 });
});
function tripulacao(c, t, x, y, s, lista) {   // personagens em pé no convés, presos ao balanço do navio
  const bob = Math.sin(t * 1.3) * 8, rot = Math.sin(t * 1.05) * 0.022;
  for (const [P, lx, o] of lista) { P.x = x + lx * s; P.y = y + bob - 40 * s + lx * s * rot; P.lean = rot; P.semSombraProj = true; P.draw(c, t); }
}
shot(pal('n1', 8), (st, t, u, a, b) => {   // rostos marcados pelo frio, em silêncio
  const x = 520, y = 1520, s = 1.6;
  base(A1, 0, 0, t, 1); A1.olhar = [-0.3, 0.2]; A1.rostoX = -6; A1.palp = 0.35; A1.boca = 'reta'; A1.ik(-1, -50, -120); A1.ik(1, 50, -120);
  base(C, 0, 0, t, 2); C.olhar = [0.2, 0.3]; C.palp = 0.3; C.boca = 'reta'; C.ik(-1, -50, -120); C.ik(1, 50, -120);
  base(HV, 0, 0, t, 0); HV.olhar = [0.6, -0.1]; HV.rostoX = 8; HV.palp = 0.3; HV.vento = 0.5; HV.ik(-1, -50, -120); HV.ik(1, 50, -120);
  A1.s = 1.0; C.s = 1.06; HV.s = 1.04;
  const px = lerp(x - 300, x + 120, easeInOut(u));
  cam(st, px, 1080, 2.0);
  fiorde(st, t, { desf: 1.6, extra: c => {
    navioVela(c, x, y, s, t);
    tripulacao(c, t, x, y, s, [[A1, -220, 1], [C, -40, 2], [HV, 150, 0]]);
    for (const [P, o] of [[A1, 0.3], [C, 1.1], [HV, 0.7]]) { const [mx, my] = boca(P); bafo(c, mx, my, t + o, { dir: P === A1 ? -1 : 1, per: 2.6 }); }
    navioCasco(c, x, y, s, t);
  } });
  nevando(st, t, { n: 80, a: 0.8, vel: 0.9, vento: 80 });
}, 'mar');
shot(pal('n1', 11), (st, t, u) => {   // close do protagonista: olhos azuis cansados, cicatriz, neve no cabelo
  const x = 520, y = 1520, s = 1.6;
  base(HV, 0, 0, t, 0); HV.olhar = [0.5, -0.05]; HV.rostoX = 8; HV.palp = lerp(0.3, 0.4, u); HV.vento = 0.6; HV.boca = 'reta'; HV.ik(-1, -50, -120); HV.ik(1, 50, -120); HV.s = 1.04;
  base(C, 0, 0, t, 2); C.olhar = [0.2, 0.3]; C.palp = 0.3; C.ik(-1, -50, -120); C.ik(1, 50, -120); C.s = 1.06;
  const bob = Math.sin(t * 1.3) * 8;
  cam(st, x + 150 * s + 10, y + bob - 40 * s - 300 * 1.04 + 20, lerp(3.4, 3.8, u), [0, 0], 0.01);
  fiorde(st, t, { desf: 2.4, extra: c => { navioVela(c, x, y, s, t); tripulacao(c, t, x, y, s, [[C, -40, 2], [HV, 150, 0]]); const [mx, my] = boca(HV); bafo(c, mx, my, t, { per: 2.4, a: 0.7 }); navioCasco(c, x, y, s, t); } });
  nevando(st, t, { n: 70, a: 0.8, vel: 0.7, vento: 60 });
}, 'mar');

// ================= CENA 2 — A MANHÃ CONGELANTE NA VILA =================
const CX0 = 140, CX1 = 760, HX = 500;   // cama de peles; quadril dele
function acordar(P, t, k) {   // k: 0 deitado → 1 sentado
  const Lr = lerp(Math.PI / 2, 0, easeInOut(k)), s = P.s, hx = HX, hy = lerp(BANCO - 96, BANCO - 18, easeInOut(k));
  P.lean = Lr; P.x = hx - 148 * s * Math.sin(Lr); P.y = hy + 148 * s * Math.cos(Lr);
  const pe0 = [[hx - 300, hy + 6], [hx - 160, hy - 8]], pe1 = [[hx - 170, CHAO - 8], [hx - 150, BANCO - 6]];
  const pe2 = [[hx - 250, hy + 22], [hx - 150, hy + 8]], pe3 = [[hx - 80, CHAO - 8], [hx - 100, BANCO + 4]];
  const e = easeInOut(clamp((k - 0.3) / 0.7));
  const ja = [lerp(pe0[1][0], pe1[1][0], e), lerp(pe0[1][1], pe1[1][1], e)], pa = [lerp(pe0[0][0], pe1[0][0], e), lerp(pe0[0][1], pe1[0][1], e)];
  const jb = [lerp(pe2[1][0], pe3[1][0], e), lerp(pe2[1][1], pe3[1][1], e)], pb = [lerp(pe2[0][0], pe3[0][0], e), lerp(pe2[0][1], pe3[0][1], e)];
  P.pernas = [{ p: local(P, ...pa), j: local(P, ...ja), r: Lr }, { p: local(P, ...pb), j: local(P, ...jb), r: Lr }];
}
shot(I('n2') - 0.1, (st, t, u, a, b) => {   // acorda na cama de peles: abre os olhos, vapor da respiração, senta
  const ab = sstep(a + 0.25, a + 0.4, t), k = prog(t, a + 0.75, a + 1.35);
  luz({ ...LUZES.salao, dir: 1, sombra: 0.35 });
  base(HV, 0, 0, t, 0); HV.armadura = 0; HV.manto = 0; HV.bainha = 0; HV.semSombraProj = true;
  acordar(HV, t, k); HV.piscar = 0; HV.exp = ab < 0.5 ? 'fechado' : 'normal'; HV.palp = lerp(0.55, 0.25, ab); HV.olhar = [-0.2, -0.6]; HV.rostoX = 0;
  HV.ik(-1, -60, -130, true); HV.ik(1, 60, -130, true); if (k > 0.6) { HV.ik(1, 30, -276 + Math.sin(t * 6) * 6, true); HV.olhar = [0.3, 0.4]; }
  const [hx, hy] = HV.cabeca();
  cam(st, lerp(hx - 40, HX - 40, easeInOut(k)), lerp(hy + 30, 1360, easeInOut(k)), lerp(2.6, 1.85, easeInOut(k)));
  salao(st, t, { fogo: 0.55, extra: c => { camaPeles(c, CX0, CX1); HV.draw(c, t); cobertorPele(c, CX0 + 20, lerp(CX1 - 150, CX0 + 260, easeInOut(k)), lerp(BANCO - 60, BANCO - 10, k), lerp(1, 0.4, k)); const [mx, my] = boca(HV); bafo(c, mx, my, t, { dir: 1, per: 1.6, a: 0.65 }); } });
}, 'salao');
shot(pal('n2', 4) - 0.05, (st, t, u, a, b) => {   // calça as botas: amarra as tiras de couro
  agacha(HV, 300, CHAO, t, 1); HV.armadura = 0; HV.manto = 0; HV.bainha = 0; HV.olhar = [-0.5, 1]; HV.palp = 0.3; HV.rostoX = -6;
  const puxa = Math.sin((t - a) * 14) * 10;
  HV.ik(-1, -40, -96 + puxa, false); HV.ik(1, -6, -100 - puxa, true);
  const [fx, fy] = HV.toWorld(-46, -70);
  cam(st, fx + 40, fy - 40, lerp(3.6, 3.9, u));
  salao(st, t, { fogo: 0.6, desf: 1.4, extra: c => { HV.draw(c, t); for (let k = 0; k < 4; k++) line(c, [[fx - 30, fy - 30 - k * 18], [fx + 26, fy - 40 - k * 18 + (k % 2 ? 8 : -8)]], '#2a1a10', 5); const [hx, hy] = HV.mao(-1); line(c, [[fx + 10, fy - 90], [hx, hy]], '#3a2616', 4); } });
}, 'salao');
shot(pal('n2', 6), (st, t, u, a, b) => {   // prende a espada na cintura
  base(HV, 300, CHAO, t, 0); HV.armadura = 0; HV.manto = 0; HV.bainha = t > a + 0.35 ? 1 : 0; HV.olhar = [0, 1]; HV.rostoX = 0; HV.palp = 0.35;
  if (t < a + 0.35) { HV.ik(-1, -30, -154 + Math.sin(t * 20) * 4, true); HV.ik(1, 20, -150, true); } else { HV.ik(-1, -30, -150, true); HV.ik(1, -38, -206, true); }
  const [wx, wy] = HV.toWorld(-10, -160);
  cam(st, wx - 20, wy + 10, lerp(2.7, 2.9, u), shake(t, impulse(t, a + 0.35, 0.05, 0.15)));
  salao(st, t, { fogo: 0.6, desf: 1.4, extra: c => HV.draw(c, t) });
}, 'salao');
shot(pal('n2', 8), (st, t, u, a, b) => {   // veste a cota de malha e prende o manto de pele
  const k = easeInOut(prog(t, a, a + 0.55));
  base(HV, 300, CHAO, t, 0); HV.armadura = k; HV.manto = t > a + 0.7 ? 1 : 0; HV.bainha = 1; HV.olhar = [0.2, 0.2]; HV.palp = 0.3; HV.capaVento = t > a + 0.7 ? lerp(1, 0.3, prog(t, a + 0.7, a + 1.1)) : 0.3;
  if (k < 1) { HV.ik(-1, lerp(-60, -70, k), lerp(-380, -140, k), false); HV.ik(1, lerp(60, 70, k), lerp(-380, -140, k), false); }
  else if (t < a + 0.7) { HV.ik(-1, -60, -150); HV.ik(1, 60, -150); }
  else { HV.ik(1, 30, -224, true); HV.ik(-1, 10, -226, true); HV.olhar = [0.4, 0.5]; HV.rostoX = 8; }
  cam(st, 300, lerp(1430, 1400, u), lerp(1.75, 1.95, u));
  salao(st, t, { fogo: 0.65, desf: 1.3, porta: 0.6, extra: c => HV.draw(c, t) });
}, 'salao');
const PX = PORTA_X;
shot(pal('n2', 10) - 0.05, (st, t, u, a, b) => {   // sai pela porta; a mãe surge atrás, preocupada; ele não olha para trás
  const x = PX + 40 + 300 * (t - a);
  const ma = sstep(a + 0.3, a + 0.7, t);
  base(M, PX - 10, CHAO, t, 3); M.exp = 'preocupado'; M.olhar = [1, 0]; M.rostoX = 12; M.ik(-1, -100, -230, false); M.ik(1, 40, -170, true); M.boca = 'triste'; M.mareja = 0.3;
  anda(HV, x, t, { vel: 7 }); HV.olhar = [1, 0]; HV.rostoX = 12; HV.palp = 0.3; HV.vento = 0.4;
  cam(st, PX + 330 + 80 * u, 1300, 1.25);
  vila(st, t, { pegadas: Array.from({ length: 8 }, (_, i) => [PX + 120 + i * 90, CHAO + (i % 2) * 14]), extra: c => { fachada(c, t); M.draw(c, t); batentes(c); HV.draw(c, t); const [mx, my] = boca(HV); bafo(c, mx, my, t, { per: 1.9 }); } });
  nevando(st, t, { n: 80, a: 0.8, vel: 0.8, vento: 60 });
}, 'manha');
shot(I('n3') - 0.05, (st, t, u, a, b) => {   // close da mãe na porta; ao fundo, ele vai embora sem olhar para trás
  base(M, PX - 10, CHAO, t, 3); M.exp = 'preocupado'; M.olhar = [1, 0.1]; M.rostoX = 12; M.ik(-1, -100, -230, false); M.ik(1, 30, -200, true); M.boca = 'triste'; M.mareja = lerp(0.4, 0.8, u); M.palp = 0.15;
  const [hx, hy] = M.cabeca();
  cam(st, hx + 160, hy + 60, lerp(2.3, 2.5, u));
  vila(st, t, { desf: 1.2, extra: c => { anda(HV, PX + 300 + 50 * (t - a), t, { vel: 6, y: CHAO - 190 }); HV.s = 0.4; HV.olhar = [1, 0]; HV.alpha = 0.92; HV.draw(c, t); fachada(c, t); M.draw(c, t); batentes(c); } });
  nevando(st, t, { n: 70, a: 0.8, vel: 0.7, vento: 50 });
}, 'manha');
shot(pal('n3', 4) - 0.05, (st, t, u, a, b) => {   // o frio cortando o rosto: vento, neve, olhos apertados
  const x = 1400 + 150 * (t - a);
  anda(HV, x, t, { vel: 6.5 }); HV.vento = 1; HV.palp = 0.42; HV.aperta = 0.3; HV.olhar = [1, 0.1]; HV.rostoX = 12; HV.exp = 'raiva'; HV.boca = 'reta'; HV.headTilt = -0.06;
  const [hx, hy] = HV.cabeca();
  cam(st, hx + 40, hy + 40, lerp(2.9, 3.2, u), shake(t, 0.006));
  vila(st, t, { desf: 1.5, extra: c => { HV.draw(c, t); const [mx, my] = boca(HV); bafo(c, mx, my, t, { per: 1.5, a: 0.75 }); } });
  nevando(st, t, { n: 130, a: 1, vel: 1.6, vento: -420 });
}, 'manha');

// ================= CENA 3 — A BATALHA =================
const BX = 0;
shot(pal('n3', 8), (st, t, u, a, b) => {   // na linha de batalha, aperta a correia do escudo e firma a espada
  guarda(A1, BX - 260, t, { o: 1, esc: { c1: '#962c24', c2: '#e2d6b8' } }); A1.y = CHAO - 30; A1.s = 0.96;
  guarda(A2, BX + 280, t, { o: 2, esc: { c1: '#c8a040', c2: '#2f5a6a' } }); A2.y = CHAO - 30;
  guarda(HV, BX, t, { o: 0 }); HV.exp = 'preocupado'; HV.palp = 0.2; HV.olhar = [0.6, -0.1]; HV.vento = 0.4;
  if (t < a + 0.6) { HV.ik(1, 34, -176 + Math.sin(t * 22) * 6, true); HV.maoD = null; HV.olhar = [0.2, 0.7]; HV.rostoX = 2; }
  const [hx, hy] = HV.cabeca();
  cam(st, hx + 30, hy + 120, lerp(2.0, 2.2, u));
  batalha(st, t, { desf: 1.4, extra: c => { A1.draw(c, t); A2.draw(c, t); HV.draw(c, t); const [mx, my] = boca(HV); bafo(c, mx, my, t, { per: 1.2, a: 0.6 }); } });
  nevoa(st, 1500, 0.4);
}, 'batalha');
shot(pal('n3', 11) - 0.05, (st, t, u, a, b) => {   // a carga: correndo pela lama, grito de guerra
  const v = 760, x = BX + v * (t - a), ph = (t - a) * 13;
  correr(HV.reset(), ph, { k: 1.5, lean: 0.14, braco: 0.6 }); HV.x = x; HV.y = CHAO; HV.piscar = 0; HV.ik(1, 110, -300, false); HV.maoD = ESP({ ang: 0.8 }); HV.ik(-1, 60, -190, true); HV.maoE = ESC({ ...ESC_H, perfil: 0.55 }); HV.exp = 'raiva'; HV.boca = 'grito'; HV.olhar = [1, 0]; HV.rostoX = 12; HV.vento = 1; HV.sujo = 0.5;
  correr(A1.reset(), ph + 1.3, { k: 1.4, lean: 0.12 }); A1.x = x - 300; A1.y = CHAO - 40; A1.ik(1, 110, -290, false); A1.maoD = ESP({ ang: 0.7 }); A1.boca = 'grito'; A1.exp = 'raiva'; A1.olhar = [1, 0];
  correr(A2.reset(), ph + 2.6, { k: 1.4, lean: 0.12 }); A2.x = x + 260; A2.y = CHAO - 60; A2.s = 0.95; A2.ik(-1, 60, -190, true); A2.maoE = ESC({ c1: '#c8a040', c2: '#2f5a6a', perfil: 0.55 }); A2.boca = 'grito'; A2.exp = 'raiva';
  cam(st, x + 60, 1320, 1.6, shake(t, 0.05));
  batalha(st, t, { desf: 1.3, extra: c => { A2.draw(c, t); A1.draw(c, t); HV.draw(c, t); for (let k = 0; k < 4; k++) { const tk = a + k * 0.24; lama(c, BX + v * (tk - a) + 20, CHAO, t - tk, 1); lama(c, BX + v * (tk - a) - 280, CHAO - 40, t - tk - 0.1, 0.9); } } });
}, 'batalha');
shot(pal('n3', 15) - 0.05, (st, t, u, a, b) => {   // flechas atravessando o céu; ele ergue o escudo
  const x = BX + 1200;
  base(HV, x, CHAO, t, 0); HV.ik(-1, -10, -420, false); HV.maoE = ESC({ ...ESC_H, perfil: 1, ang: 0, flechas: t > a + 0.5 ? 2 : 0 }); HV.frente = [true, false]; HV.ik(1, 80, -140); HV.maoD = ESP({ ang: 2.4 }); HV.exp = 'medo'; HV.olhar = [0, -1]; HV.rostoX = 0; HV.boca = 'aberta';
  HV.pernas = [{ p: [-50, 0], j: [-46, -80] }, { p: [56, 0], j: [50, -80] }];
  cam(st, x + 40, 1020, 1.05, shake(t, impulse(t, a + 0.5, 0.08, 0.2)), 0.04);
  batalha(st, t, { desf: 1.2, extra: c => {
    HV.draw(c, t);
    const r = rng(5);
    for (let i = 0; i < 46; i++) { const t0 = a - 0.6 + r() * 0.9, v = (t - t0) / 1.1; if (v < 0 || v > 1) continue; const x0 = x + 900 + r() * 500, y0 = -100 + r() * 700, x1 = x - 900 - r() * 500, y1 = 700 + r() * 800, px = lerp(x0, x1, v), py = lerp(y0, y1, v) - Math.sin(v * Math.PI) * 300, ang = Math.atan2(y1 - y0 - Math.cos(v * Math.PI) * 300 * Math.PI, x1 - x0); flecha(c, px, py, ang, 1.6 + r() * 1.4, 0.95); }
  } });
}, 'batalha');
shot(pal('n3', 17), (st, t, u, a, b) => {   // as linhas se chocam: escudos batendo, ele golpeia o inimigo
  const choque = a + 0.3, golpe = a + 0.7;
  const avA = Math.min(t - a, 0.3) * 600, avE = Math.min(t - a, 0.3) * 600;
  guarda(A1, BX - 240 + avA, t, { o: 1, esc: { c1: '#962c24', c2: '#e2d6b8' } }); A1.y = CHAO - 40; A1.exp = 'raiva'; A1.boca = 'grito';
  guarda(HV, BX - 20 + avA, t, { o: 0 }); HV.exp = 'raiva'; HV.boca = 'grito'; HV.vento = 0.6; HV.sujo = 0.6;
  const sw = easeOut(prog(t, golpe, golpe + 0.22));
  if (t > choque) { HV.ik(1, lerp(-10, 170, sw), lerp(-400, -170, sw), false); HV.maoD = ESP({ ang: lerp(-0.5, 2.1, sw) }); HV.lean = lerp(-0.06, 0.12, sw); }
  for (const [P, dx, o, e] of [[E1, 360, 4, 0], [E2, 640, 5, 1], [E3, 120, 6, 2]]) { guarda(P, BX + dx - avE, t, { dir: -1, o, esc: ESC_E[e] }); P.exp = 'raiva'; P.boca = 'grito'; P.olhar = [1, 0]; P.y = CHAO - (P === E3 ? -30 : 30); }
  const queda = easeIn(prog(t, golpe + 0.12, golpe + 0.6)); E1.lean = -0.9 * queda; E1.x += 120 * queda; E1.exp = queda > 0 ? 'choque' : 'raiva'; E1.boca = queda > 0 ? 'o' : 'grito'; E1.maoD = queda > 0.3 ? null : E1.maoD;
  E3.alpha = 0;
  cam(st, BX + 220, 1330, lerp(1.45, 1.6, u), shake(t, impulse(t, choque, 0.14, 0.25) + impulse(t, golpe + 0.12, 0.1, 0.2) + 0.015));
  batalha(st, t, { desf: 1.3, extra: c => { E2.draw(c, t); A1.draw(c, t); E1.draw(c, t); HV.draw(c, t);
    if (t > choque && t < choque + 0.2) { const k = prog(t, choque, choque + 0.2); glow(c, BX + 180, 1430, 260 * (1 - k), '#fff0c0', 0.9 * (1 - k)); for (let i = 0; i < 10; i++) { const an = i / 10 * TAU; line(c, [[BX + 180 + Math.cos(an) * 40, 1430 + Math.sin(an) * 40], [BX + 180 + Math.cos(an) * (80 + 160 * k), 1430 + Math.sin(an) * (80 + 160 * k)]], '#fff4d0', 5, 1 - k); } }
    if (t > golpe + 0.12) { const k = prog(t, golpe + 0.12, golpe + 0.6), [ex, ey] = E1.toWorld(0, -220); for (let i = 0; i < 6; i++) circle(c, ex - 30 + i * 18 + k * 60, ey - 40 + k * k * 200 - Math.sin(i) * 30, 7 - i * 0.6, '#6a1c16', { stroke: null, alpha: 1 - k }); }
    lama(c, BX + 180, CHAO, t - choque, 1.2); } });
}, 'batalha');
shot(E('n3') - 0.15, (st, t, u, a, b) => {   // close: medo e raiva, respiração ofegante
  guarda(HV, BX, t, { o: 0 }); HV.exp = 'raiva'; HV.boca = Math.sin(t * 9) > 0 ? 'aberta' : 'meia'; HV.sujo = 1; HV.olhar = [0.9, -0.1]; HV.rostoX = 12; HV.vento = 0.6; HV.suor = 0.5; HV.sob = [4, 4]; HV.headY = Math.sin(t * 9) * 3;
  const [hx, hy] = HV.cabeca();
  cam(st, hx + 20, hy + 30, lerp(3.2, 3.5, u), shake(t, 0.02));
  batalha(st, t, { desf: 2, extra: c => { HV.draw(c, t); ellipse(c, hx + 40, hy + 20, 5, 7, '#6a1c16', { stroke: null }); const [mx, my] = boca(HV); bafo(c, mx, my, t, { per: 0.7, a: 0.5 }); } });
}, 'batalha');

// ================= CENA 4 — GLÓRIA, VINGANÇA, NADA A PERDER =================
shot(I('n4') - 0.1, (st, t, u, a, b) => {   // glória: no alto da colina ao pôr do sol, espada erguida
  const k = easeBack(prog(t, a + 0.1, a + 0.5));
  base(HV, 0, CHAO, t, 0); HV.ik(1, 40, lerp(-200, -460, k), false); HV.maoD = ESP({ ang: lerp(1.2, 0.05, k), sangue: 0.6 }); HV.ik(-1, -80, -130); HV.maoE = ESC({ ...ESC_H, perfil: 0.6, flechas: 2 }); HV.exp = 'normal'; HV.boca = 'aberta'; HV.olhar = [0.3, -0.6]; HV.rostoX = 4; HV.vento = 0.8; HV.sujo = 0.6;
  HV.pernas = [{ p: [-50, 0], j: [-46, -80] }, { p: [56, 0], j: [50, -80] }];
  const al = [[A1, -330, 1, -40], [A2, 320, 2, -30], [C, 560, 3, -60]];
  cam(st, 60, lerp(1290, 1250, u), lerp(1.25, 1.4, u), [0, 0], -0.02);
  colina(st, t, { extra: c => { estandarte(c, -520, CHAO - 40, t, '#962c24', 640);
    for (const [P, dx, o, dy] of al) { base(P, dx, CHAO + dy + 40, t, o); P.s *= 0.92; P.ik(1, 40, -420 + Math.sin(t * 8 + o) * 30, false); P.maoD = ESP({ ang: 0.1 }); P.ik(-1, -60, -150); P.boca = 'aberta'; P.exp = 'feliz'; P.olhar = [dx < 0 ? 1 : -1, -0.4]; P.draw(c, t); }
    HV.draw(c, t); } });
}, 'gloria');
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // vingança: o companheiro é atingido e cai; ele grita de raiva
  const hit = a + 0.45, gr = a + 0.85;
  const q = easeIn(prog(t, hit + 0.05, hit + 0.6));
  guarda(C, 260, t, { o: 2, esc: ESC_C }); C.exp = t > hit ? 'choque' : 'raiva'; C.boca = t > hit ? 'o' : 'grito'; C.lean = -1.35 * q; C.x = 260 + 60 * q; C.olhar = [0.6, -0.4]; if (q > 0.2) { C.maoD = null; C.ik(1, 120, -300, false); }
  guarda(HV, -40, t, { o: 0 }); HV.sujo = 0.8; HV.vento = 0.6;
  if (t > hit) { HV.olhar = [0.9, 0.3]; HV.exp = 'choque'; HV.boca = 'o'; }
  if (t > gr) { HV.exp = 'raiva'; HV.boca = 'grito'; HV.veia = 1; HV.olhar = [-0.2, -0.3]; HV.rostoX = 0; HV.headTilt = -0.12; HV.ik(1, 80, -430, false); HV.maoD = ESP({ ang: 0.2, sangue: 0.8 }); }
  const z = t > gr ? lerp(1.9, 2.4, easeOut(prog(t, gr, b))) : 1.6;
  const [hx, hy] = HV.cabeca();
  cam(st, t > gr ? hx + 30 : 120, t > gr ? hy + 110 : 1330, z, shake(t, impulse(t, gr, 0.08, 0.4) + 0.01));
  batalha(st, t, { ceuT: 'sangue', desf: 1.3, extra: c => { C.draw(c, t); HV.draw(c, t);
    if (t > hit - 0.15) { const v = clamp((t - (hit - 0.15)) / 0.15), [cx, cy] = C.toWorld(0, -200); if (v < 1) flecha(c, lerp(cx + 700, cx, v), lerp(cy - 260, cy, v), Math.atan2(260, -700), 1.3); else { c.save(); c.translate(cx, cy); c.rotate(C.lean); flecha(c, 40, 0, Math.PI + 0.35, 1.1); c.restore(); } } } });
  st.overlay('#a01a10', 0.12 + 0.12 * sstep(gr, gr + 0.3, t));
}, 'vinganca');
const PCX = 260;   // onde o companheiro está caído, sentado na neve
shot(I('n6') - 0.1, (st, t, u, a, b) => {   // nada a perder: segura o amigo ferido nos braços, na neve
  const solta = pal('n6', 5), k = sstep(solta, solta + 0.6, t);
  // amigo sentado no chão, recostado nos braços dele
  base(C, 0, 0, t, 2); C.semSombraProj = true; C.piscar = 0;
  const Lc = 0.5 + 0.12 * k, hx = PCX, hy = CHAO - 26;
  C.lean = Lc; C.x = hx - 148 * C.s * Math.sin(Lc); C.y = hy + 148 * C.s * Math.cos(Lc);
  C.pernas = [{ p: local(C, PCX - 250, CHAO - 6), j: local(C, PCX - 130, CHAO - 70) }, { p: local(C, PCX - 210, CHAO + 10), j: local(C, PCX - 100, CHAO - 40) }];
  C.exp = k > 0.5 ? 'fechado' : 'normal'; C.palp = lerp(0.5, 1, k); C.olhar = [0.7, -0.8]; C.rostoX = 8; C.boca = k > 0.5 ? 'reta' : 'sorriso'; C.headTilt = lerp(-0.1, 0.35, k); C.headY = 8 * k;
  C.ik(-1, -50, -150, true);
  const [ax, ay] = C.toWorld(0, 0);
  C.ik(1, ...local(C, lerp(PCX + 150, PCX - 60, easeIn(k)), lerp(CHAO - 330, CHAO - 4, easeIn(k))), false);
  // ele ajoelhado atrás, abraçando o amigo
  agacha(HV, PCX + 210, CHAO - 40, t, 0.95); HV.flip = -1; HV.lean = -0.08; HV.sujo = 1; HV.mareja = lerp(0.6, 1, k); HV.exp = 'preocupado'; HV.boca = k > 0.5 ? 'tremendo' : 'aberta'; HV.olhar = [0.6, 0.8]; HV.rostoX = 8; HV.headTilt = -0.12; HV.headY = 10; HV.tremor = 0.22 * k; HV.vento = 0.3; HV.semSombraProj = true;
  HV.ik(-1, ...local(HV, ...C.toWorld(-10, -165)), true); HV.ik(1, ...local(HV, ...C.toWorld(40, -140)), true);
  const [cx, cy] = C.cabeca(), [qx, qy] = HV.cabeca();
  cam(st, (qx + cx) / 2 + 10, (qy + cy) / 2 + 150, lerp(1.9, 2.15, u));
  batalha(st, t, { ceuT: 'neve', neve: 1, tropas: 0, desf: 1.5, extra: c => { HV.draw(c, t); C.draw(c, t); bracoSo(HV, c, t, -1); bracoSo(HV, c, t, 1); } });
  nevando(st, t, { n: 90, a: 0.85, vel: 0.5, vento: 20 });
}, 'neve');
shot(pal('n6', 6) - 0.05, (st, t, u, a, b) => {   // os anos passam no rosto dele: envelhece, estações correndo
  const v = easeInOut(prog(t, a + 0.15, b - 0.25));
  base(HV, 0, CHAO, t, 0); HV.idade = v; HV.olhar = [0.2, 0.1]; HV.rostoX = 2; HV.palp = lerp(0.2, 0.42, v); HV.exp = 'normal'; HV.boca = 'reta'; HV.vento = 0.3 + 0.3 * Math.sin(t * 2); HV.sujo = 0.3; HV.ik(-1, -50, -120); HV.ik(1, 50, -120);
  const [hx, hy] = HV.cabeca();
  cam(st, hx, hy + 40, lerp(2.9, 3.3, u));
  const fase = (t - a) * 1.6, est = [['#6a9a50', '#a8d080'], ['#c87a3a', '#f0b070'], ['#7a8aa0', '#dfe6ee']];
  const i0 = Math.floor(fase) % 3, i1 = (i0 + 1) % 3, f = fase % 1;
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, mix(est[i0][1], est[i1][1], f)], [1, mix(est[i0][0], est[i1][0], f)]]); c.save(); c.filter = 'blur(30px)'; const r = rng(4); for (let q = 0; q < 14; q++) { const bx = (r() * W + t * (40 + r() * 80)) % (W + 300) - 150, by = r() * H; c.globalAlpha = 0.25 + 0.2 * r(); c.fillStyle = q % 2 ? '#ffffff' : mix(est[i0][1], '#ffffff', 0.5); c.beginPath(); c.arc(bx, by, 60 + r() * 120, 0, TAU); c.fill(); } c.restore(); const dia = 0.5 + 0.5 * Math.sin(t * 7); c.fillStyle = `rgba(10,14,30,${0.4 * (1 - dia)})`; c.fillRect(0, 0, W, H); raios(c, W * (0.5 + 0.5 * Math.sin(t * 3.5)), -100, 0.3 * Math.cos(t * 3.5), 0.2, 2400, 'rgba(255,240,210,0.2)', dia); });
  st.mundo(c => { const r = rng(9); for (let i = 0; i < 40; i++) { const sp = 300 + r() * 400, y = (r() * 2000 + t * sp) % 2200 + hy - 1100, x = hx - 600 + r() * 1200 + Math.sin(t * 2 + i) * 40; const cor = i0 === 1 ? '#e8902a' : i0 === 2 ? '#ffffff' : '#a8d070'; c.save(); c.translate(x, y); c.rotate(t * 3 + i); ellipse(c, 0, 0, i0 === 2 ? 6 : 14, i0 === 2 ? 6 : 7, cor, { stroke: null }); c.restore(); } HV.draw(c, t); });
}, 'tempo');

// ================= CENA 5 — A VILA DESTRUÍDA =================
const VX = 0;
const velho = (P) => { P.idade = 1; P.palp = 0.38; P.sujo = 0.2; P.vento = 0.25; };
shot(I('n7') - 0.1, (st, t, u, a, b) => {   // mais velho, caminha sozinho pela vila destruída; a neve cai devagar
  const x = VX + 90 * (t - a);
  anda(HV, x, t, { vel: 4.6 }); velho(HV); HV.lean = 0.05; HV.olhar = [0.8, 0.3]; HV.rostoX = 8;
  cam(st, x + 160, lerp(1240, 1260, u), lerp(1.02, 1.12, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.15, extra: c => { casaLonga(c, VX + 700, CHAO - 80, 0.9, t, { destruida: 1, seed: 4 }); HV.draw(c, t); } });
  nevando(st, t, { n: 60, a: 0.8, vel: 0.35, vento: 10 });
}, 'neve');
shot(pal('n7', 4), (st, t, u, a, b) => {   // de perto: olha em volta, devagar
  const x = VX + 400 + 80 * (t - a);
  anda(HV, x, t, { vel: 4.4 }); velho(HV); HV.lean = 0.05; const o = Math.sin((t - a) * 1.6); HV.olhar = [o, 0.2]; HV.rostoX = 10 * o;
  const [hx, hy] = HV.cabeca();
  cam(st, hx + 60, hy + 150, lerp(1.9, 2.05, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.15, desf: 1.3, extra: c => { HV.draw(c, t); const [mx, my] = boca(HV); bafo(c, mx, my, t, { per: 2.4, a: 0.5 }); } });
  nevando(st, t, { n: 60, a: 0.8, vel: 0.35, vento: 10 });
}, 'neve');
const TX = 1400;
shot(I('n8') - 0.1, (st, t, u, a, b) => {   // "ver seus amigos morrerem": túmulos de pedra com espadas e escudos
  const x = Math.min(TX - 60 + 70 * (t - a), TX + 40);
  if (t - a < 1.4) anda(HV, x, t, { vel: 4.2 }); else base(HV, x, CHAO, t, 0);
  velho(HV); HV.olhar = [-0.3, 0.9]; HV.rostoX = -4; HV.exp = 'preocupado'; HV.boca = 'triste'; HV.headTilt = 0.08; HV.headY = 6;
  cam(st, TX + 20, lerp(1450, 1430, u), lerp(1.5, 1.62, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.2, desf: 1.3, extra: c => { tumulo(c, TX - 420, CHAO - 30, 0.7, 3, 'escudo'); HV.draw(c, t); tumulo(c, TX - 260, CHAO + 150, 1.0, 1, 'espada'); tumulo(c, TX + 330, CHAO + 120, 0.95, 2, 'espada'); tumulo(c, TX + 40, CHAO + 260, 1.15, 5, 'escudo'); } });
  nevando(st, t, { n: 60, a: 0.8, vel: 0.35, vento: 10 });
}, 'neve');
const CASA_X = 2600;
function cenaCasa(st, t, u, destr) {
  base(HV, CASA_X - 520, CHAO + 30, t, 0); velho(HV); HV.olhar = [1, -0.3]; HV.rostoX = 10; HV.exp = 'preocupado'; HV.boca = 'reta'; HV.ik(-1, -50, -120); HV.ik(1, 50, -120);
  cam(st, CASA_X - 240, lerp(1300, 1280, u), lerp(1.12, 1.24, u));
  vila(st, t, { ceuT: destr ? 'neve' : 'manha', destruida: destr, cinza: destr ? 0.2 : 0, extra: c => { casaLonga(c, CASA_X, CHAO - 40, 1.3, t, { destruida: destr, seed: 8 }); HV.draw(c, t); } });
  nevando(st, t, { n: 60, a: 0.8, vel: 0.35, vento: 10 });
}
shot(pal('n8', 4), (st, t, u, a, b) => {   // "sua vila desaparecer": a casa inteira se desfaz em ruína queimada
  misturar(st, () => { luz(LUZES.manha); cenaCasa(st, t, u, 0); }, () => { luz(LUZES.neve); cenaCasa(st, t, u, 1); }, easeInOut(prog(t, a + 0.15, a + 0.85)));
}, 'neve');
const BRX = 3600;
shot(pal('n8', 6) + 0.4, (st, t, u, a, b) => {   // encontra um cavalinho de madeira meio enterrado na neve e o tira dali
  const pega = a + 0.4, k = easeInOut(prog(t, pega, pega + 0.6));
  agacha(HV, BRX + 170, CHAO, t, 1); velho(HV); HV.flip = -1; HV.olhar = [0.6, 0.9]; HV.rostoX = 6; HV.exp = 'preocupado'; HV.boca = 'reta';
  const tx = BRX - 20, ty = CHAO + 40 - 150 * k;
  const ch = lerp(0.85, 0, sstep(pega - 0.1, pega + 0.5, t));
  HV.ik(1, ...local(HV, tx + 10, ty - 60), true);
  if (t > pega + 0.5) HV.ik(-1, ...local(HV, tx - 30 + Math.sin(t * 16) * 26, ty - 90), true); else HV.ik(-1, -60, -110);
  cam(st, BRX + 40, lerp(CHAO - 120, CHAO - 190, k), lerp(2.5, 2.7, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.2, desf: 1.6, extra: c => {
    HV.draw(c, t); cavalinho(c, tx, ty, 0.9, lerp(-0.3, 0, k), 0);
    shape(c, cc => { cc.moveTo(tx - 150, CHAO + 50); cc.quadraticCurveTo(tx - 70, CHAO + 50 - 110 * ch, tx, CHAO + 46 - 100 * ch); cc.quadraticCurveTo(tx + 80, CHAO + 50 - 120 * ch, tx + 150, CHAO + 50); cc.closePath(); }, '#eef2f8', { lw: 4 });
    bracoSo(HV, c, t, 1); if (t > pega + 0.5) bracoSo(HV, c, t, -1);
    if (t > pega && t < pega + 0.6) { const v = prog(t, pega, pega + 0.6); for (let i = 0; i < 10; i++) circle(c, tx - 90 + i * 20, CHAO - v * 90 + v * v * 140, 7, '#eef2f8', { stroke: null, alpha: 1 - v }); }
  } });
  nevando(st, t, { n: 50, a: 0.7, vel: 0.35, vento: 10 });
}, 'neve');
function lembranca(st, t, u) {   // a vida antiga: a vila viva, a criança correndo com o cavalinho, ele jovem sorrindo
  const kx = 300 + 160 * Math.sin((t) * 1.3);
  base(K, kx, CHAO, t, 5); K.walk = t * 11; K.ik(1, 70, -260 + Math.sin(t * 11) * 14, false); K.maoD = (c) => cavalinho(c, 0, 30, 0.6, 0.1 * Math.sin(t * 11)); K.exp = 'feliz'; K.boca = 'aberta'; K.flip = Math.cos(t * 1.3) > 0 ? 1 : -1;
  agacha(HV, 40, CHAO, t, 0.8); HV.armadura = 0; HV.manto = 0; HV.bainha = 0; HV.idade = 0; HV.exp = 'feliz'; HV.boca = 'sorriso'; HV.olhar = [1, 0.2]; HV.ik(-1, -120, -230, false); HV.ik(1, 140, -250, false); HV.vento = 0.3;
  base(M, -380, CHAO - 60, t, 3); M.s = 0.88; M.boca = 'sorriso'; M.olhar = [1, 0]; M.ik(-1, -50, -130); M.ik(1, 60, -230 + Math.sin(t * 6) * 20, false);
  cam(st, 60, 1330, lerp(1.5, 1.6, u));
  vila(st, t, { ceuT: 'manha', sol: { x: 820, y: 420, r: 60, cor: '#fffbe8', halo: '#ffe0a0', ha: 0.8 }, extra: c => { M.draw(c, t); HV.draw(c, t); K.draw(c, t); } });
  memoriaFiltro(st, 1);
}
shot(pal('n8', 10) - 0.05, (st, t, u, a, b) => {   // lembrança da vida antiga (transição suave para o passado e de volta)
  const ida = easeInOut(prog(t, a, a + 0.3)), volta = easeInOut(prog(t, b - 0.25, b));
  const velhoCena = () => { luz(LUZES.neve); agacha(HV, BRX + 120, CHAO, t, 1); velho(HV); HV.flip = -1; HV.ik(1, ...local(HV, BRX - 10, CHAO - 170), true); HV.maoD = null; HV.olhar = [0.6, 0.3]; HV.rostoX = 6; HV.exp = 'preocupado'; HV.mareja = 0.6; const [hx, hy] = HV.cabeca(); cam(st, hx + 20, hy + 60, 2.6); vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.2, desf: 1.6, extra: c => { HV.draw(c, t); cavalinho(c, BRX - 20, CHAO - 110, 0.9, 0, 0); } }); };
  misturar(st, velhoCena, () => { luz(LUZES.memoria); lembranca(st, t, u); }, ida * (1 - volta));
}, 'memoria');
shot(pal('n8', 14) - 0.05, (st, t, u, a, b) => {   // a mesma espada: a mão velha aperta o cabo
  base(HV, 0, CHAO, t, 0); velho(HV); HV.ik(1, 60, -120, false); HV.maoD = ESP({ ang: Math.PI - 0.1, sangue: 0.7 }); HV.ik(-1, -50, -120); HV.tremor = 0.15; HV.bainha = 0;
  const [mx, my] = HV.mao(1);
  cam(st, mx, my - 30, lerp(3.4, 3.7, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.2, desf: 2, extra: c => { HV.draw(c, t); for (let k = 0; k < 3; k++) line(c, [[mx - 16 + k * 14, my - 10], [mx - 14 + k * 14, my + 12]], 'rgba(60,40,30,0.5)', 2); } });
  nevando(st, t, { n: 50, a: 0.7, vel: 0.35, vento: 10 });
}, 'neve');
shot(pal('n8', 16), (st, t, u, a, b) => {   // close nos olhos tristes, o cavalinho na mão
  base(HV, 0, CHAO, t, 0); velho(HV); HV.ik(1, 60, -120, false); HV.maoD = ESP({ ang: Math.PI - 0.1, sangue: 0.7 }); HV.ik(-1, -10, -230, true); HV.maoE = (c) => cavalinho(c, 0, 40, 0.7, 0.2); HV.bainha = 0;
  HV.exp = 'preocupado'; HV.mareja = lerp(0.5, 1, u); HV.olhar = [-0.2, 0.6]; HV.rostoX = -2; HV.palp = 0.45; HV.boca = 'triste';
  const [hx, hy] = HV.cabeca();
  cam(st, hx, hy + 60, lerp(2.6, 2.9, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.2, desf: 2, extra: c => { HV.draw(c, t); const [bx, by] = boca(HV); bafo(c, bx, by, t, { per: 2.6, a: 0.45 }); } });
  nevando(st, t, { n: 50, a: 0.7, vel: 0.35, vento: 10 });
}, 'neve');

// ================= CENA 6 — VALEU A PENA? =================
shot(I('n9') - 0.1, (st, t, u, a, b) => {   // olha a espada coberta de sangue seco
  const k = easeInOut(prog(t, a, a + 0.6));
  base(HV, 0, CHAO, t, 0); velho(HV); HV.bainha = 0; HV.ik(1, lerp(60, 80, k), lerp(-120, -210, k), true); HV.maoD = ESP({ ang: lerp(Math.PI - 0.1, -0.08, k), sangue: 1 }); HV.ik(-1, -50, -120);
  HV.olhar = [0.9, -0.4]; HV.rostoX = 10; HV.exp = 'preocupado'; HV.palp = 0.4; HV.boca = 'reta'; HV.headTilt = -0.05;
  const [hx, hy] = HV.cabeca();
  cam(st, hx + 50, hy + 10, lerp(2.5, 2.75, u));
  vila(st, t, { ceuT: 'neve', destruida: 1, cinza: 0.2, desf: 2, extra: c => HV.draw(c, t) });
  nevando(st, t, { n: 50, a: 0.7, vel: 0.35, vento: 10 });
}, 'neve');
const solY = t => lerp(980, 640, easeOut(prog(t, I('n10') - 0.4, E('n10') + 1.5)));
function alvoradaCena(st, t, extra, desf = 1) {
  vila(st, t, { ceuT: 'alvorada', destruida: 1, cinza: 0.05, desf, sol: { x: 700, y: solY(t) - (st.cam.y - 1300) * 0.0, r: 70, cor: '#fff4d8', halo: '#ffb070', ha: 0.9, wx: 540 + (st.cam.x - 540) * 0.16 + 160 }, extra });
}
shot(I('n10') - 0.1, (st, t, u, a, b) => {   // olha o horizonte: o sol começa a nascer
  base(HV, 0, CHAO, t, 0); velho(HV); HV.bainha = 0; HV.ik(1, 60, -120, false); HV.maoD = ESP({ ang: Math.PI - 0.1, sangue: 1 }); HV.ik(-1, -50, -120); HV.olhar = [1, -0.5]; HV.rostoX = 12; HV.palp = 0.3; HV.vento = 0.3;
  cam(st, 260 + 30 * u, 1300, lerp(1.5, 1.6, u));
  alvoradaCena(st, t, c => HV.draw(c, t));
  st.camada(0, c => raios(c, 700, solY(t) - 80, -0.9, 0.2, 1600, 'rgba(255,200,140,0.2)', 1));
  nevando(st, t, { n: 40, a: 0.6, vel: 0.3, vento: 10 });
}, 'alvorada');
shot(pal('n10', 4), (st, t, u, a, b) => {   // o rosto iluminado pela alvorada
  base(HV, 0, CHAO, t, 0); velho(HV); HV.bainha = 0; HV.ik(1, 60, -120, false); HV.maoD = ESP({ ang: Math.PI - 0.1, sangue: 1 }); HV.ik(-1, -50, -120); HV.olhar = [1, -0.4]; HV.rostoX = 12; HV.palp = lerp(0.3, 0.45, u); HV.mareja = 0.8; HV.vento = 0.35; HV.boca = 'reta';
  const [hx, hy] = HV.cabeca();
  cam(st, hx - 20, hy + 40, lerp(3.0, 3.25, u));
  alvoradaCena(st, t, c => { HV.draw(c, t); const [bx, by] = boca(HV); bafo(c, bx, by, t + 0.6, { per: 2.8, a: 0.5 }); }, 2);
}, 'alvorada');
const SOLTA = E('n10') + 0.05;
shot(E('n10') - 0.3, (st, t, u, a, b) => {   // lentamente, solta a espada na neve
  const k = prog(t, SOLTA, SOLTA + 1.1), q = easeIn(k);
  base(HV, 0, CHAO, t, 0); velho(HV); HV.bainha = 0; HV.ik(-1, -50, -120); HV.olhar = [0.2, 0.9];
  const [mx, my] = (() => { HV.ik(1, 60, -120, false); return HV.mao(1); })();
  if (t < SOLTA) HV.maoD = ESP({ ang: Math.PI - 0.1, sangue: 1 }); else HV.ik(1, 64, -116 + 6 * sstep(SOLTA, SOLTA + 0.2, t), false);
  cam(st, mx - 40, lerp(my + 40, CHAO - 120, easeInOut(prog(t, SOLTA + 0.2, SOLTA + 1.2))), lerp(2.2, 2.6, u));
  alvoradaCena(st, t, c => { HV.draw(c, t);
    if (t >= SOLTA) { const yy = lerp(my, CHAO + 40, q), ang = lerp(Math.PI - 0.1, Math.PI / 2 + 0.25, q); if (k < 1) { c.save(); c.translate(mx, yy); espada({ ang, sangue: 1 })(c, 1, t); c.restore(); } else { c.save(); c.translate(mx - 10, CHAO + 46); espada({ ang: Math.PI / 2 + 0.25, sangue: 1 })(c, 1, t); c.restore(); ellipse(c, mx + 40, CHAO + 64, 160, 18, '#eef2f8', { stroke: null, alpha: 0.85 }); }
      if (k >= 1) { const v = prog(t, SOLTA + 1.1, SOLTA + 1.8); for (let i = 0; i < 14; i++) { const an = -Math.PI * (0.05 + 0.9 * i / 13); circle(c, mx + 40 + Math.cos(an) * 200 * v, CHAO + 50 + Math.sin(an) * 90 * v + v * v * 60, 9 - 5 * v, '#f4f8fc', { stroke: null, alpha: 1 - v }); } } }
  }, 2);
}, 'alvorada');

// ================= CENA 7 — O CAMPO VERDE =================
const simples = (P) => { P.idade = 1; P.simples = 1; P.armadura = 0; P.manto = 0; P.bainha = 0; P.palp = 0.22; P.vento = 1; };
shot(I('n11') + 0.6, (st, t, u, a, b) => {   // caminha pelo campo verde perto do mar, sem armadura e sem espada
  const x = 120 * (t - a);
  anda(HV, x, t, { vel: 5 }); simples(HV); HV.olhar = [1, -0.2]; HV.rostoX = 10; HV.boca = 'sorriso'; HV.headTilt = -0.04;
  cam(st, x + 70, lerp(1360, 1340, u), lerp(1.85, 1.95, u));
  pradaria(st, t, { extra: c => HV.draw(c, t) });
}, 'verao');
function rostoCampo(st, t, u, { abre = 0 } = {}) {
  base(HV, 700, CHAO, t, 0); simples(HV); HV.exp = abre > 0.5 ? 'normal' : 'fechado'; HV.boca = 'sorriso'; HV.olhar = [0.7, -0.2]; HV.rostoX = 10; HV.headTilt = -0.1 + 0.03 * Math.sin(t); HV.ik(-1, -50, -120); HV.ik(1, 50, -120); HV.palp = 0.2; HV.piscar = 0;
  const [hx, hy] = HV.cabeca();
  cam(st, hx + 30, hy + 50, lerp(3.4, 3.7, u));
  pradaria(st, t, { desf: 1.8, extra: c => HV.draw(c, t) });
  st.camada(0, c => { glow(c, 900, 300, 500, '#fff6d8', 0.35); raios(c, 900, 280, 0.6, 0.18, 1600, 'rgba(255,240,200,0.18)', 1); });
}
shot(pal('n11', 7), (st, t, u) => rostoCampo(st, t, u), 'verao');   // olhos fechados, o vento no cabelo, o sol no rosto
shot(pal('n11', 11) - 0.05, (st, t, u, a, b) => {   // "derrotou centenas de homens": a batalha aparece como lembrança sobreposta
  const fant = () => { luz(LUZES.batalha); const sw = 0.5 + 0.5 * Math.sin(t * 5); guarda(HV, 0, t, { o: 0 }); HV.idade = 0.2; HV.exp = 'raiva'; HV.boca = 'grito'; HV.ik(1, lerp(-10, 170, sw), lerp(-400, -170, sw), false); HV.maoD = ESP({ ang: lerp(-0.5, 2.1, sw) }); for (const [P, dx, o, e] of [[E1, 300, 4, 0], [E2, 560, 5, 1]]) { guarda(P, dx, t, { dir: -1, o, esc: ESC_E[e] }); P.exp = 'raiva'; P.boca = 'grito'; P.olhar = [1, 0]; P.y = CHAO - 30; } cam(st, 200, 1330, 1.5, shake(t, 0.02)); batalha(st, t, { ceuT: 'sangue', desf: 1.5, extra: c => { E2.draw(c, t); E1.draw(c, t); HV.draw(c, t); } }); const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,0.7)'; c.fillRect(0, 0, W, H); c.restore(); };
  misturar(st, () => { luz(LUZES.verao); rostoCampo(st, t, prog(t, pal('n11', 7), pal('n11', 14) + 0.3)); }, fant, 0.45 * Math.sin(prog(t, a, b) * Math.PI));
}, 'verao');
shot(pal('n11', 14) + 0.3, (st, t, u) => rostoCampo(st, t, u, { abre: 1 }), 'verao');   // abre os olhos e olha o mar, em paz
shot(pal('n12', 3), (st, t, u, a, b) => {   // a espada abandonada: a neve derrete e flores nascem em volta
  const g = easeInOut(prog(t, a + 0.1, b - 0.2));
  cam(st, 1600, lerp(CHAO + 20, CHAO, u), lerp(2.6, 2.4, u));
  pradaria(st, t, { desf: 1.6, extra: c => {
    c.save(); c.translate(1560, CHAO + 30); espada({ ang: Math.PI / 2 + 0.25, sangue: 1 - g })(c, 1, t); c.restore();
    c.save(); c.globalAlpha = 1 - g; ellipse(c, 1620, CHAO + 46, 260, 40, '#eef2f8', { stroke: null }); c.restore();
    const r = rng(17); for (let i = 0; i < 22; i++) { const fx = 1600 + (r() - 0.5) * 520, fy = CHAO + 10 + r() * 90, s = easeBack(clamp((g - r() * 0.6) / 0.35)); if (s <= 0) continue; line(c, [[fx, fy], [fx + Math.sin(t * 2 + i) * 4, fy - 40 * s]], '#4e8a30', 4); circle(c, fx + Math.sin(t * 2 + i) * 4, fy - 40 * s, 10 * s, ['#f4f0e0', '#f4d040', '#e8a0c0', '#a8c8f0'][i % 4], { lw: 3 }); circle(c, fx + Math.sin(t * 2 + i) * 4, fy - 40 * s, 3.5 * s, '#e8a020', { stroke: null }); }
  } });
}, 'verao');
shot(pal('n12', 7) + 0.05, (st, t, u, a, b) => {   // encontra um motivo para continuar vivendo: respira fundo, sorri; a câmera se afasta
  const ab = easeInOut(prog(t, a + 0.4, a + 1.4)), anda0 = a + 2.6;
  const x = 900 + (t > anda0 ? 70 * (t - anda0) : 0);
  if (t > anda0) anda(HV, x, t, { vel: 4 }); else base(HV, x, CHAO, t, 0);
  simples(HV); HV.olhar = [1, -0.3]; HV.rostoX = 10; HV.boca = 'sorriso'; HV.exp = ab > 0.3 && ab < 0.9 ? 'fechado' : 'normal'; HV.piscar = 0;
  if (t <= anda0) { HV.ik(-1, lerp(-50, -150, ab * (1 - sstep(a + 1.6, a + 2.3, t))), lerp(-120, -230, ab * (1 - sstep(a + 1.6, a + 2.3, t))), false); HV.ik(1, lerp(50, 150, ab * (1 - sstep(a + 1.6, a + 2.3, t))), lerp(-120, -230, ab * (1 - sstep(a + 1.6, a + 2.3, t))), false); HV.headTilt = -0.12 * ab; }
  const z = lerp(1.8, 0.6, easeInOut(prog(t, a + 0.6, DUR - 0.4)));
  cam(st, lerp(x + 40, 1000, easeInOut(u)), lerp(1300, 1000, easeInOut(u)), z);
  pradaria(st, t, { desf: lerp(1, 0.4, u), extra: c => HV.draw(c, t) });
}, 'verao');

// ---------- luz por clima ----------
const LUZES = {
  mar: { dir: 1, sombra: 0.4, tinta: '#c8d4e4', tintaA: 0.2, aro: 'rgba(220,235,255,0.9)', aroA: 0.55, topo: 0.1, proj: { a: 0, dx: 0.4, comp: 0.2, blur: 8 } },
  salao: { dir: -1, sombra: 0.55, tinta: '#ffae6a', tintaA: 0.28, aro: 'rgba(255,160,80,0.95)', aroA: 0.9, topo: 0.08, proj: { a: 0.36, dx: 0.9, comp: 0.24, blur: 9 } },
  manha: { dir: 1, sombra: 0.32, tinta: '#dbe6f2', tintaA: 0.16, aro: 'rgba(235,245,255,0.9)', aroA: 0.5, topo: 0.14, proj: { a: 0.24, dx: 0.4, comp: 0.2, blur: 10 } },
  batalha: { dir: -1, sombra: 0.45, tinta: '#c4c2bc', tintaA: 0.22, aro: 'rgba(240,228,210,0.75)', aroA: 0.45, topo: 0.1, proj: { a: 0.26, dx: 0.6, comp: 0.22, blur: 10 } },
  gloria: { dir: 1, sombra: 0.55, tinta: '#ffb070', tintaA: 0.3, aro: 'rgba(255,190,110,1)', aroA: 1, topo: 0.1, proj: { a: 0.4, dx: 1.3, comp: 0.2, blur: 8 } },
  vinganca: { dir: 1, sombra: 0.55, tinta: '#ff8a70', tintaA: 0.3, aro: 'rgba(255,120,80,0.95)', aroA: 0.75, topo: 0.06, proj: { a: 0.3, dx: 0.8, comp: 0.22, blur: 9 } },
  neve: { dir: -1, sombra: 0.36, tinta: '#c8d4e4', tintaA: 0.22, aro: 'rgba(220,232,250,0.85)', aroA: 0.45, topo: 0.12, proj: { a: 0.2, dx: 0.5, comp: 0.2, blur: 12 } },
  tempo: { dir: 1, sombra: 0.4, tinta: '#e8dcc8', tintaA: 0.18, aro: 'rgba(255,240,210,0.9)', aroA: 0.7, topo: 0.1, proj: { a: 0, dx: 0.4, comp: 0.2, blur: 8 } },
  memoria: { dir: 1, sombra: 0.22, tinta: '#ffd8a0', tintaA: 0.24, aro: 'rgba(255,230,180,1)', aroA: 0.8, topo: 0.18, proj: { a: 0.25, dx: 0.6, comp: 0.2, blur: 10 } },
  alvorada: { dir: 1, sombra: 0.6, tinta: '#ffc8a0', tintaA: 0.24, aro: 'rgba(255,196,130,1)', aroA: 1, topo: 0.06, proj: { a: 0.36, dx: 1.4, comp: 0.18, blur: 10 } },
  verao: { dir: 1, sombra: 0.3, tinta: '#fff2d8', tintaA: 0.12, aro: 'rgba(255,250,220,1)', aroA: 0.85, topo: 0.16, proj: { a: 0.32, dx: 0.7, comp: 0.24, blur: 8 } },
};
// correção de cor por trecho (usada no episódio)
const GRADES = [
  [0, { bloom: 0.22, quente: 0, frio: 0.22, contraste: 0.14, poeira: 0 }],
  [I('n2') - 0.1, { bloom: 0.3, quente: 0.18, frio: 0, contraste: 0.16, poeira: 0.35 }],
  [pal('n2', 10) - 0.05, { bloom: 0.22, quente: 0, frio: 0.2, contraste: 0.12, poeira: 0 }],
  [pal('n3', 8), { bloom: 0.18, quente: 0, frio: 0.12, contraste: 0.2, poeira: 0.2 }],
  [I('n4') - 0.1, { bloom: 0.36, quente: 0.22, frio: 0, contraste: 0.16, poeira: 0.4 }],
  [I('n5') - 0.1, { bloom: 0.24, quente: 0.1, frio: 0, contraste: 0.22, poeira: 0.3 }],
  [I('n6') - 0.1, { bloom: 0.2, quente: 0, frio: 0.26, contraste: 0.14, poeira: 0 }],
  [pal('n6', 6) - 0.05, { bloom: 0.3, quente: 0.08, frio: 0.06, contraste: 0.14, poeira: 0.2 }],
  [I('n7') - 0.1, { bloom: 0.2, quente: 0, frio: 0.24, contraste: 0.12, poeira: 0 }],
  [I('n10') - 0.1, { bloom: 0.34, quente: 0.18, frio: 0.05, contraste: 0.14, poeira: 0.15 }],
  [I('n11') + 0.6, { bloom: 0.34, quente: 0.16, frio: 0, contraste: 0.1, poeira: 0.4 }],
];
export function grade(t) { let g = GRADES[0][1]; for (const [a, v] of GRADES) if (t >= a) g = v; return g; }
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
SH.sort((p, q) => p.a - q.a);
export const CORTES = SH.map(s => s.a);
const lim = [0, I('n2') - 0.1, pal('n3', 8), I('n4') - 0.1, I('n7') - 0.1, I('n9') - 0.1, I('n11') + 0.6, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
