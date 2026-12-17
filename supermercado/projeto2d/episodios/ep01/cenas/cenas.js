// E SE VOCÊ FICASSE 7 DIAS PRESO NUM SUPERMERCADO? — aventura cômica infantil, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, speedLines, sparkle, star5, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/supermercado.js';
import { PISO, RODAPE } from '../../../cenarios/supermercado.js';
import { camadaDesf } from '../../../cenarios/calcada.js';
import { teoM, funcM } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;
const PELE = '#fbf7ef';

// ---------- elenco ----------
const TEO = teoM(), FU = funcM();
const TODOS = [TEO, FU];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombra = false; P.semSombraProj = false; P.sob = [0, 0]; P.sobA = [0, 0]; P.palp = 0; P.olhoTam = P.olhoTamBase ?? 1; P.brilhoOlhos = 0; return P; }; }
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
function corre(P, x, t, { vel = 16, dir = 1, y = PISO, o = 0 } = {}) {   // corrida com braços balançando alto
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  P.ik(-1, -40 + s * 60, -190 + Math.abs(s) * 30); P.ik(1, 40 - s * 60, -190 + Math.abs(s) * 30); P.lean = 0.12 * dir;
  return P;
}
// sentado no chão com os joelhos para cima
function sentaChao(P, x, t, o = 0) {
  base(P, x, PISO + 108, t, o); P.semSombra = true;
  P.pernas = [{ p: [-112, -146], j: [-82, -232] }, { p: [112, -146], j: [82, -232] }];
  return P;
}
function deitado(P, X, Y, t, o = 0) {
  base(P, X, Y, t, o); P.lean = -Math.PI / 2; P.semSombra = true; P.semSombraProj = true; P.headTilt = 1.25;
  P.pernas = [{ p: [-16, 0], j: [-18, -80] }, { p: [16, 0], j: [18, -80] }]; P.bracos(0.12, 0.05);
  return P;
}
function sombra(c, x, y, rx, a = 0.25) { ellipse(c, x, y, rx, rx * 0.16, `rgba(30,20,40,${a})`, { stroke: null }); }
function fade(st, a, cor = '#000') { if (a <= 0) return; st.camada(0, c => { c.save(); c.globalAlpha = clamp(a); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function flashB(st, t, a, d = 0.18, cor = '#ffffff', k0 = 0.7) { const k = Math.max(1 - prog(t, a, a + d), 0) * (t >= a ? 1 : 0); if (k > 0) st.camada(0, c => { c.save(); c.globalAlpha = k0 * k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function falando(P, t, on) { if (on) P.boca = Math.sin(t * 22) > 0 ? 'aberta' : 'meia'; }
const sobUma = (P, k = 1) => { P.sob = [0, -16 * k]; P.sobA = [0, 0.25 * k]; };
// sala com o cômodo (fundo desfocado + chão) e um extra no mundo
const sala = (st, t, R, o, extra, desf = 1.2, frente = null) => A.sala(st, t, R, { desf, o, extra, frente });
// linhas de velocidade em tela
function velocidade(st, t, k, cor = 'rgba(255,255,255,0.85)') { if (k <= 0.01) return; st.camada(0, c => speedLines(c, 540, 960, 40, 420, 1300, 0.55 * k, t, cor)); }
// estrelinhas de tontura
function tontura(c, x, y, t, r = 70) { for (let k = 0; k < 4; k++) { const a = t * 5 + k * TAU / 4; star5(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.35, 13, '#f4c430', { lw: 3 }); } }

// ---------- pose base do Teo: susto com o chocolate (abre e fecha o vídeo — loop) ----------
function teoSusto(P, x, t, k = 1) {
  base(P, x, PISO, t, 0.7); P.piscar = 0;
  P.ik(-1, -24, -150, true); P.ik(1, 26, -156, true); P.frente = [true, true]; P.maoD = A.chocoMao;
  P.exp = 'medo'; P.boca = 'o'; P.olhoTam = 1.22; P.suor = 1; P.tremor = 0.25 * k; P.sob = [0, -12]; P.headTilt = -0.04; P.olhar = [0, 0];
  return P;
}
const SUSTO_CAM = [540, 1388, 4.3];
function susto(st, t, z = 0, k = 1) {
  cam(st, SUSTO_CAM[0], SUSTO_CAM[1] - z * 30, SUSTO_CAM[2] + z);
  camadaDesf(st, 1, 9, c => A.corredorGigante(c, t));
  st.mundo(c => { sombra(c, 540, PISO, 110); teoSusto(TEO, 540, t, k).draw(c, t); });
}

// ---------- inserto: marca do dia no papelão ----------
function marcaPonta(i, k) { const g = Math.floor(i / 5), j = i % 5, ox = -220 + g * 300; return j < 4 ? [ox + j * 46 + 4 * k, lerp(-100, 110, k)] : [lerp(ox - 30, ox + 180, k), lerp(80, -60, k)]; }
function insertoDia(st, t, a, b, n, n0 = n - 1) {
  const u = prog(t, a, b);
  cam(st, 540, 1200, 1.4);
  sala(st, t, A.MERCADO, { cat: 'mix' }, null, 7);
  st.overlay('#140c18', 0.3);
  const nm = n - n0, per = Math.min(0.42, (b - a - 0.15) / nm);
  let feitas = n0, kk = 1;
  for (let i = 0; i < nm; i++) { const ki = prog(t, a + 0.08 + i * per, a + 0.08 + (i + 1) * per - 0.06); if (ki > 0) { feitas = n0 + i + 1; kk = easeInOut(ki); } }
  if (feitas === n0) { feitas = n0 + 1; kk = 0; }
  st.camada(0, c => {
    const s = 1.25 + u * 0.08, cx = 540, cy = 900 + Math.sin(u * 3) * 6;
    A.papelaoMarcas(c, cx, cy, s, feitas, kk, t);
    const [px, py] = marcaPonta(feitas - 1, kk), X = cx + px * s, Y = cy + py * s;
    // canetão + mão
    c.save(); c.translate(X, Y); c.rotate(-0.5); rrect(c, -14, -150, 28, 150, 8, '#2a2a30', { lw: 4 }); rrect(c, -14, -150, 28, 34, 6, '#e2473a', { lw: 4 });
    ellipse(c, 0, -110, 60, 50, PELE, { lw: 5 }); for (let k = 0; k < 3; k++) ellipse(c, -40, -140 + k * 30, 20, 16, PELE, { lw: 4 }); c.restore();
  });
  st.vignette(0.35);
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'mercado') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — susto, revelação do supermercado gigante =================
const R0 = pal('n1', 7);
shot(0, (st, t, u, a, b) => {
  if (t < R0) { susto(st, t, 0.12 * prog(t, 0, R0)); return; }
  const k = easeInOut(prog(t, R0, R0 + 1.25)), z = lerp(4.42, 0.46, k);
  cam(st, 540, lerp(1386, 1180, k), z, shake(t, 0.25 * (1 - k)));
  camadaDesf(st, 1, lerp(9, 0, k), c => A.corredorGigante(c, t));
  st.mundo(c => {
    sombra(c, 540, PISO, 110);
    const P = teoSusto(TEO, 540, t, 1 - k * 0.6);
    const v = prog(t, R0 + 1.0, b);
    if (v > 0) { P.ik(-1, -60, -150); P.ik(1, 60, -150); P.frente = [false, false]; P.maoD = A.chocoMao; P.olhar = [v < 0.5 ? -1 : 1, 0]; P.rostoX = v < 0.5 ? -10 : 10; P.boca = 'reta'; P.exp = 'preocupado'; P.olhoTam = 1.05; P.tremor = 0; }
    P.draw(c, t);
  });
});
// ele percebe que está sozinho: sorriso enorme
shot(E('n1') + 0.15, (st, t, u, a, b) => {
  cam(st, 540, lerp(1400, 1380, u), lerp(2.9, 3.2, u));
  sala(st, t, A.MERCADO, { cat: 'doce', placa: 'doce' }, c => {
    const P = base(TEO, 540, PISO, t, 0.4); P.maoD = A.chocoMao; P.ik(1, 60, -170); P.ik(-1, -60, -150);
    const k = easeBack(prog(t, a + 0.15, a + 0.45)); P.exp = k > 0.3 ? 'feliz' : 'normal'; P.boca = k > 0.3 ? 'aberta' : 'reta'; P.olhoTam = 1 + 0.25 * k; P.squash = -0.04 * k; P.headTilt = 0.06 * k; P.brilhoOlhos = 0.35 * k;
    P.draw(c, t);
    if (k > 0.3) for (let i = 0; i < 4; i++) sparkle(c, 540 + Math.cos(i * 1.7 + t * 3) * 140, 1360 + Math.sin(i * 2.3 + t * 3) * 90, 20, '#fff6c0', 0.9);
  }, 2.5);
});
shot(I('n2') - 0.15, (st, t, u, a, b) => insertoDia(st, t, a, b, 1), 'insert');
// paraíso: pula de braços para cima, câmera baixa, produtos brilhando
shot(pal('n2', 3), (st, t, u, a, b) => {
  const k = prog(t, a, a + 0.5), pulo = Math.abs(Math.sin((t - a) * 6)) * 120;
  cam(st, 540 + lerp(-60, 60, u), lerp(1220, 1180, u), lerp(1.45, 1.6, u), [0, 0], lerp(-0.04, 0.03, u));
  sala(st, t, A.MERCADO, { cat: 'doce', placa: 'doce' }, c => {
    sombra(c, 540, PISO, 110 - pulo * 0.3);
    const P = base(TEO, 540, PISO, t); P.jump = pulo; P.bracos(2.7, 0.2, 2.7, 0.2); P.maoD = A.chocoMao; P.exp = 'feliz'; P.boca = 'aberta'; P.olhoTam = 1.2; P.brilhoOlhos = 0.4; P.squash = pulo < 20 ? 0.08 : -0.05;
    P.pernas = pulo > 30 ? [{ p: [-50, -20], j: [-60, -80] }, { p: [50, -20], j: [60, -80] }] : null;
    P.draw(c, t);
    // chuva de doces
    const r = rng(5); for (let i = 0; i < 14; i++) { const x = 140 + r() * 800, y0 = 600 + r() * 200, f = ((t - a) * (0.7 + r() * 0.5) + r()) % 1.4; const y = y0 + f * 900; if (i % 3 === 0) A.chocolate(c, x, y, 0.5, f * 6 + i); else if (i % 3 === 1) A.refri(c, x, y, 0.45, -f * 5, i % 2 ? '#2f7fe0' : '#e2302a'); else A.pizzaFatia(c, x, y, 0.45, f * 4); }
  }, 1.3);
  velocidade(st, t, 0.35 * (1 - k));
}, 'feliz');

// ================= CENA 2 — corrida com o carrinho, pega tudo, quase perde o controle =================
const ITENS = [pal('n3', 0) + 0.15, pal('n3', 1) + 0.15, pal('n3', 2) + 0.15];
shot(I('n3') - 0.15, (st, t, u, a, b) => {
  const x = lerp(-200, 1500, (t - a) / (b - a)), cx = x + 140;
  cam(st, cx, 1340, 1.5, shake(t, 0.15));
  sala(st, t, A.MERCADO, { cat: 'mix', placa: 'doce', seed: 3 }, c => {
    sombra(c, x + 200, PISO, 190);
    const P = corre(TEO, x, t, { vel: 20 }); P.ik(-1, 110, -190); P.ik(1, 130, -184); P.lean = 0.22; P.exp = 'feliz'; P.boca = 'aberta'; P.olhar = [0.6, 0];
    const n = ITENS.filter(tt => t > tt + 0.25).length;
    // item voando da prateleira para o cesto
    ITENS.forEach((tt, i) => { const v = prog(t, tt - 0.2, tt + 0.25); if (v > 0 && v < 1) { const fx = lerp(x + 420, x + 220, v), fy = lerp(1250, PISO - 300 * 0.95, v) - Math.sin(v * Math.PI) * 160; [A.chocolate, A.pizzaFatia, A.refri][i](c, fx, fy, 0.7, v * 8); } });
    P.draw(c, t);
    A.carrinhoM(c, x + 230, PISO, 0.95, { t, itens: n * 2, rodaVel: 30 });
  }, 1.5);
  velocidade(st, t, 0.5);
}, 'feliz');
// quase perde o controle: carrinho derrapa, ele é arrastado no ar
shot(pal('n3', 3), (st, t, u, a, b) => {
  const k = easeInOut(u), x = lerp(300, 760, k);
  cam(st, lerp(420, 640, k), 1360, lerp(1.9, 1.75, u), shake(t, 0.6), Math.sin(t * 18) * 0.03);
  sala(st, t, A.MERCADO, { cat: 'mix', seed: 3 }, c => {
    sombra(c, x + 150, PISO, 190);
    const w = Math.sin(t * 16) * 0.12;
    A.carrinhoM(c, x + 230, PISO, 0.95, { t, itens: 6, rodaVel: 40, tilt: w });
    const P = base(TEO, x, PISO, t); P.lean = Math.PI * 0.38; P.jump = 60 + Math.sin(t * 20) * 14; P.ik(-1, 150, -196); P.ik(1, 170, -190); P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.3; P.pernas = [{ p: [-90, -40 + Math.sin(t * 30) * 30], j: [-50, -90] }, { p: [-110, -70 - Math.sin(t * 30) * 30], j: [-60, -110] }];
    P.draw(c, t);
  }, 1.5);
  velocidade(st, t, 0.6);
}, 'feliz');
// sequência de degustação (close)
shot(pal('n3', 5) - 0.05, (st, t, u, a, b) => {
  const i = Math.min(2, Math.floor(u * 3)), v = (u * 3) % 1;
  cam(st, 540, 1395, lerp(3.6, 3.9, v), [0, 0], [-0.03, 0.03, -0.02][i]);
  sala(st, t, A.MERCADO, { cat: ['doce', 'mix', 'bebida'][i], seed: i }, c => {
    const P = base(TEO, 540 + [0, 30, -30][i], PISO, t); P.flip = [1, -1, 1][i];
    P.ik(1, 40, -176 + Math.sin(t * 18) * 6, true); P.frente = [false, true]; P.maoD = [A.chocoMao, A.pizzaMao, A.refriMao][i];
    const mast = Math.sin(t * 26) > 0; P.exp = 'fechado'; P.boca = v < 0.3 ? 'aberta' : (mast ? 'sorriso' : 'bico'); P.squash = mast ? 0.03 : -0.02; P.blush = 0.9; P.headTilt = [0.1, -0.1, 0.12][i];
    P.draw(c, t);
    for (let k = 0; k < 3; k++) { const hh = (t * 1.2 + k / 3) % 1; c.save(); c.globalAlpha = 1 - hh; shape(c, cc => { const x = 600 + k * 30, y = 1320 - hh * 120; cc.moveTo(x, y + 10); cc.bezierCurveTo(x - 16, y - 6, x - 6, y - 18, x, y - 6); cc.bezierCurveTo(x + 6, y - 18, x + 16, y - 6, x, y + 10); }, '#ff5a7a', { lw: 2 }); c.restore(); }
  }, 3);
  flashB(st, t, a + (b - a) / 3, 0.1, '#fff', 0.35); flashB(st, t, a + 2 * (b - a) / 3, 0.1, '#fff', 0.35);
}, 'feliz');

// ================= CENA 3 — fortaleza de caixas de biscoito =================
const FORT = A.fortalezaPlano(540, 4), FX = 540, TOPO_F = PISO - 4 * 82;
shot(I('n4') - 0.2, (st, t, u, a, b) => insertoDia(st, t, a, b, 2), 'insert');
const B0 = pal('n4', 3), B1 = E('n4') - 0.45;
shot(B0, (st, t, u, a, b) => {   // construção acelerada
  const k = prog(t, a, b - 0.1);
  cam(st, 540, lerp(1330, 1290, u), lerp(1.25, 1.1, u));
  sala(st, t, A.MERCADO, { cat: 'bisc', placa: 'bisc', vazio: k * 0.8 }, c => {
    sombra(c, FX, PISO, 340);
    A.fortaleza(c, FORT, k, 0, t, FX);
    // Teo correndo de um lado para o outro carregando caixas
    const ph = (t - a) * 2.2, x = 540 + Math.sin(ph * Math.PI) * 420, dir = Math.cos(ph * Math.PI) > 0 ? 1 : -1;
    const P = corre(TEO, x, t, { vel: 22, dir }); P.ik(-1, -30, -280, true); P.ik(1, 30, -284, true); P.frente = [true, true]; P.exp = 'feliz'; P.boca = 'sorriso'; P.lean = 0.08 * dir;
    P.draw(c, t); A.caixaBisc(c, x, PISO - 222 - 50, 0.8, 0, '#f08a30');
  }, 1.2);
  velocidade(st, t, 0.25);
});
shot(B1, (st, t, u, a, b) => {   // rei no topo com a bandeira
  cam(st, 540, lerp(1180, 1160, u), lerp(1.55, 1.7, u), [0, 0], 0.02);
  sala(st, t, A.MERCADO, { cat: 'bisc', placa: 'bisc', vazio: 0.8 }, c => {
    A.fortaleza(c, FORT, 1, 0, t, FX);
    A.bandeira(c, FX + 258, PISO - 410, t, 0.9);
    const P = base(TEO, FX, TOPO_F + 2, t); P.semSombra = true; P.bracos(2.6, 0.3, 2.7, 0.2); P.exp = 'feliz'; P.boca = 'aberta'; P.jump = Math.abs(Math.sin((t - a) * 7)) * 30; P.brilhoOlhos = 0.3;
    P.draw(c, t); const [hx, hy] = P.cabeca(); A.coroa(c, hx, hy - 50, 0.75);
    for (let i = 0; i < 10; i++) { const r = rng(i + 3), f = ((t - a) * 0.8 + r()) % 1; rrect(c, 140 + r() * 800, 700 + f * 700, 14, 22, 3, ['#e2302a', '#f4c430', '#2f7fe0', '#35a868'][i % 4], { stroke: null }); }
  }, 1.3);
}, 'feliz');
// uma caixa escorrega (close na base)
const D1 = pal('n5', 1) + 0.05;
shot(D1, (st, t, u, a, b) => {
  const k = easeIn(prog(t, a + 0.1, b));
  cam(st, FX - 180, PISO - 60, 3.0, shake(t, 0.2 * k));
  sala(st, t, A.MERCADO, { cat: 'bisc', vazio: 0.8 }, c => {
    for (let i = 0; i < FORT.length; i++) { const bx = FORT[i]; if (i === 1) A.caixaBisc(c, bx.x - k * 90, bx.y, 1, -k * 0.25, bx.cor); else A.caixaBisc(c, bx.x + (i < 6 ? 0 : Math.sin(t * 30) * 4 * k), bx.y, 1, 0, bx.cor); }
    if (k > 0.2) for (let i = 0; i < 3; i++) line(c, [[FX - 260 + i * 20, PISO - 130], [FX - 280 + i * 20, PISO - 160]], OUT, 4);
  }, 2);
});
// desaba! (geral com tremor)
const D2 = pal('n5', 2);
shot(D2, (st, t, u, a, b) => {
  const q = easeIn(prog(t, a + 0.05, a + 1.0));
  cam(st, 540, lerp(1240, 1320, q), lerp(1.25, 1.35, q), shake(t, 1.3 * q * (1 - prog(t, a + 1.0, b))));
  sala(st, t, A.MERCADO, { cat: 'bisc', vazio: 0.8 }, c => {
    sombra(c, FX, PISO, 340);
    const f = prog(t, a, a + 0.7);
    if (f < 1) { const P = base(TEO, FX + f * 40, lerp(TOPO_F + 2, PISO - 30, easeIn(f)), t); P.semSombra = true; P.bracos(2.8, 0.1); P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.35; P.lean = f * 1.8; P.draw(c, t); }
    A.fortaleza(c, FORT, 1, q, t, FX);
    if (q > 0.95) { const r = rng(4); for (let i = 0; i < 10; i++) circle(c, FX - 400 + r() * 800, PISO - r() * 60, 18 + r() * 30, 'rgba(230,220,200,0.5)', { stroke: null }); }
  }, 1.2);
});
// só os pés para fora da pilha
shot(pal('n5', 6) + 0.1, (st, t, u, a, b) => {
  cam(st, FX, PISO - 140, lerp(2.4, 2.6, u));
  sala(st, t, A.MERCADO, { cat: 'bisc', vazio: 0.8 }, c => {
    A.fortaleza(c, FORT, 1, 1, t, FX);
    for (const s of [-1, 1]) { const w = Math.sin(t * 9 + s) * 0.18; c.save(); c.translate(FX + s * 26, PISO - 200); c.rotate(w + s * 0.12); limb(c, [[0, 60], [0, -70]], 14, PELE); ellipse(c, 0, -80, 26, 15, '#e2473a'); line(c, [[-20, -70], [20, -70]], '#f4f4ee', 4); c.restore(); }
    A.caixaBisc(c, FX + 10, PISO - 120, 1, 0.1, '#f4c430');
  }, 2);
}, 'feliz');

// ================= CENA 4 — banho de mangueira na jardinagem =================
shot(I('n6') - 0.2, (st, t, u, a, b) => insertoDia(st, t, a, b, 3), 'insert');
const RX = 820, RY = 1180;   // carretel da mangueira
const G0 = pal('n6', 3), G1 = pal('n6', 12) - 0.1;
shot(G0, (st, t, u, a, b) => {   // chega com a toalha, acha a mangueira
  const k = prog(t, a, a + 2.2), x = lerp(120, 620, easeOut(k));
  cam(st, lerp(380, 640, u), 1320, lerp(1.3, 1.45, u));
  sala(st, t, A.JARDIM, {}, c => {
    A.sacoTerra(c, 150, PISO, 1); A.regador(c, 980, PISO, 1.1); A.carretel(c, RX, RY, 1);
    sombra(c, x, PISO, 110);
    const P = k < 1 ? anda(TEO, x, t, { vel: 9 }) : base(TEO, x, PISO, t);
    P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [1, -0.2];
    const pega = prog(t, a + 2.3, b);
    if (pega > 0) { P.ik(1, 120, -200); P.maoD = A.bicoMao; P.boca = 'aberta'; P.brilhoOlhos = 0.3; }
    P.draw(c, t);
    // toalha no pescoço
    const [hx, hy] = P.cabeca(); shape(c, cc => { cc.moveTo(hx - 40, hy + 50); cc.quadraticCurveTo(hx, hy + 80, hx + 40, hy + 50); cc.lineTo(hx + 34, hy + 130); cc.lineTo(hx + 14, hy + 128); cc.lineTo(hx + 20, hy + 70); cc.quadraticCurveTo(hx, hy + 76, hx - 20, hy + 70); cc.closePath(); }, '#e85a9a', { lw: 4 });
    const [mx, my] = P.mao(1); A.mangueira(c, RX, RY, pega > 0 ? mx : RX + 10, pega > 0 ? my : RY + 60, t);
  }, 1.4);
}, 'jardim');
shot(G1, (st, t, u, a, b) => {   // banho feliz, água caindo
  cam(st, 560, lerp(1340, 1320, u), lerp(2.2, 2.4, u));
  sala(st, t, A.JARDIM, { molhado: 0.5 }, c => {
    A.carretel(c, RX + 120, RY, 1);
    sombra(c, 540, PISO, 110);
    const P = base(TEO, 540, PISO, t); P.ik(1, 30, -380, false); P.maoD = A.bicoMao; P.ik(-1, -50, -250 + Math.sin(t * 14) * 30); P.exp = 'fechado'; P.boca = Math.sin(t * 6) > 0 ? 'aberta' : 'sorriso'; P.headTilt = -0.15; P.squash = Math.sin(t * 12) * 0.02;
    P.draw(c, t);
    const [mx, my] = P.mao(1); A.mangueira(c, RX + 120, RY, mx, my, t);
    A.chuveiro(c, 540, my - 20, t, 1); A.respingos(c, 540, PISO - 10, t, 1);
    for (let i = 0; i < 6; i++) { const r = rng(i + 7), f = ((t - a) * 0.5 + r()) % 1; circle(c, 420 + r() * 240, 1300 - f * 300, 10 + r() * 10, 'rgba(255,255,255,0.35)', { stroke: 'rgba(160,210,255,0.9)', lw: 2 }); }
  }, 2);
}, 'jardim');
// a pressão aumenta: mangueira chicoteia
shot(I('n7') - 0.1, (st, t, u, a, b) => {
  const p = easeIn(u);
  cam(st, 560, 1340, lerp(2.3, 1.9, u), shake(t, 0.3 + p * 0.9));
  sala(st, t, A.JARDIM, { molhado: 1 }, c => {
    A.carretel(c, RX + 120, RY, 1);
    sombra(c, 540 - p * 60, PISO, 110);
    const P = base(TEO, 540 - p * 60, PISO, t); P.ik(1, 130, -260 + Math.sin(t * 30) * 30 * p, true); P.ik(-1, 110, -250 + Math.sin(t * 30) * 30 * p, true); P.frente = [true, true]; P.maoD = A.bicoMao; P.lean = -0.25 * p; P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.3; P.suor = 1;
    P.draw(c, t);
    const [mx, my] = P.mao(1); A.mangueira(c, RX + 120, RY, mx, my, t, p);
    A.jato(c, mx + 10, my - 10, -0.2 + Math.sin(t * 22) * 0.5 * p, 0.4 + p * 0.6, t, 3);
  }, 1.6);
}, 'jardim');
// desliza pelo corredor, molhando tudo
shot(pal('n7', 3), (st, t, u, a, b) => {
  const x = lerp(200, 2400, (t - a) / (b - a) * 0.95);
  cam(st, x + 80, 1420, 1.55, shake(t, 0.35), -0.02);
  sala(st, t, A.MERCADO, { cat: 'mix', placa: 'massa', molhado: 1, seed: 6, agua: 1 }, c => {
    for (let k = 0; k < 6; k++) A.respingos(c, x - 140 - k * 60, PISO - 20, t + k * 0.13, 1, k);
    const P = deitado(TEO, x, PISO - 34, t); P.ik(1, -40, -240); P.maoD = A.bicoMao; P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.25;
    luz({ dir: -1, tintaA: 0.07 }); P.draw(c, t); luz({ dir: 1, tintaA: 0.1 });
    const [mx, my] = P.mao(1);
    A.jato(c, mx, my, Math.PI + 0.05 + Math.sin(t * 10) * 0.08, 0.9, t, 5);
    A.jato(c, mx, my, -2.2 + Math.sin(t * 7) * 0.4, 0.7, t, 6);
  }, 1.3);
  velocidade(st, t, 0.45, 'rgba(200,235,255,0.9)');
}, 'mercado');

// ================= CENA 5 — corrida de carrinhos e a batida no macarrão =================
shot(I('n8') - 0.2, (st, t, u, a, b) => insertoDia(st, t, a, b, 4), 'insert');
function teoNoCarrinho(c, x, t, { tilt = 0, exp = 'raiva', boca = 'sorriso', cs = 1, voo = 0 } = {}) {
  const P = base(TEO, x - 10, PISO - 150 * cs - 4 - voo, t); P.semSombra = true; P.lean = tilt;
  P.ik(-1, 70, -200, true); P.ik(1, 96, -204, true); P.frente = [true, true]; P.exp = exp; P.boca = boca; P.olhar = [0.8, 0];
  P.pernas = [{ p: [-20, 0], j: [-24, -60] }, { p: [20, 0], j: [24, -60] }];
  P.draw(c, t);
  // volante (tampa de panela) entre as mãos
  const [ax, ay] = P.mao(-1), [bx, by] = P.mao(1), vx = (ax + bx) / 2, vy = (ay + by) / 2;
  c.save(); c.translate(vx, vy); c.rotate(Math.sin(t * 6) * 0.4); ellipse(c, 0, 0, 22, 44, '#2a2a30', { lw: 4 }); ellipse(c, 0, 0, 12, 30, null, { stroke: '#8a8e96', lw: 4 }); line(c, [[0, -30], [0, 30]], '#8a8e96', 4); c.restore();
  A.carrinhoM(c, x, PISO, cs, { t, itens: 0, rodaVel: 50, tilt: 0 });
}
function bandeiraXadrez(c, x, y, t, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [0, 260]], '#5a4a3a', 8); const w = Math.sin(t * 12) * 12; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x0 = i * 30, y0 = j * 30 + Math.sin(t * 12 + i * 0.8) * 8 * (i / 6); rrect(c, x0, y0, 30, 30, 0, (i + j) % 2 ? '#ffffff' : '#1a1a1e', { stroke: null }); } rrect(c, 0, w * 0, 180, 120, 0, null, { stroke: OUT, lw: 4 }); c.restore(); }
shot(pal('n8', 3), (st, t, u, a, b) => {   // close: segura o volante, imagina a corrida
  cam(st, 560, 1260, lerp(2.4, 2.8, u), shake(t, 0.18));
  sala(st, t, A.MERCADO, { cat: 'bebida', placa: 'bebida', seed: 8 }, c => {
    teoNoCarrinho(c, 540, t);
    const [hx, hy] = TEO.cabeca(); rrect(c, hx - 64, hy - 30, 128, 32, 14, '#2f7fe0', { lw: 4 }); for (const s of [-1, 1]) circle(c, hx + s * 28, hy - 14, 20, 'rgba(190,230,255,0.8)', { lw: 4 });
  }, 2.5);
  const k = prog(t, pal('n8', 6) - 0.15, pal('n8', 6) + 0.25);
  st.camada(0, c => { if (k > 0) { bandeiraXadrez(c, 820, lerp(-300, 240, easeBack(k)), t, 1.3); } for (const s of [-1, 1]) for (let j = 0; j < 14; j++) rrect(c, s < 0 ? 0 : W - 36, j * 140 - ((t * 600) % 140), 36, 70, 0, j % 2 ? '#ffffff' : '#e2302a', { stroke: null, alpha: 0.85 }); });
}, 'feliz');
shot(pal('n8', 7), (st, t, u, a, b) => {   // perseguição: câmera colada no carrinho
  const x = lerp(0, 1900, (t - a) / (b - a));
  cam(st, x + 140, 1330, 1.35, shake(t, 0.4), Math.sin(t * 3) * 0.03);
  sala(st, t, A.MERCADO, { cat: 'mix', seed: 2 }, c => { sombra(c, x, PISO, 200); teoNoCarrinho(c, x, t, { tilt: -0.1 }); for (let i = 0; i < 5; i++) line(c, [[x - 260 - i * 30, PISO - 30 - i * 30], [x - 520 - i * 50, PISO - 30 - i * 30]], 'rgba(255,255,255,0.8)', 5); });
  velocidade(st, t, 0.8);
}, 'feliz');
// curva exagerada → batida na pilha de macarrão
const PX = 900, BT = pal('n9', 2);
shot(I('n9') - 0.1, (st, t, u, a, b) => {
  const k = prog(t, a, BT), x = lerp(100, PX - 240, easeIn(k));
  cam(st, lerp(360, 640, k), 1300, lerp(1.25, 1.4, k), shake(t, 0.4), lerp(0, 0.06, k));
  sala(st, t, A.MERCADO, { cat: 'massa', placa: 'massa', seed: 9 }, c => {
    A.pilhaMacarrao(c, PX, PISO, t, 0);
    sombra(c, x, PISO, 200);
    teoNoCarrinho(c, x, t, { tilt: -0.22 * Math.sin(k * Math.PI), exp: 'choque', boca: k > 0.6 ? 'grito' : 'sorriso' });
    for (let i = 0; i < 6; i++) { const r = rng(i); circle(c, x - 110 + r() * 30, PISO - 4 - r() * 20, 6, '#ffe060', { stroke: null }); }
  }, 1.3);
  velocidade(st, t, 0.7);
}, 'feliz');
const SLO = pal('n9', 3), SLO1 = E('n9') - 0.55;
shot(BT, (st, t, u, a, b) => {   // impacto + câmera lenta com os pacotes voando
  const vel = t < a + 0.12 ? 1 : 0.18, e = t < a + 0.12 ? (t - a) * 1.6 : 0.19 + (t - a - 0.12) * 0.17;
  cam(st, 760, lerp(1180, 1100, u), lerp(1.3, 1.45, u), shake(t, t < a + 0.4 ? 1.6 : 0.1), 0.04);
  sala(st, t, A.MERCADO, { cat: 'massa', placa: 'massa', seed: 9 }, c => {
    A.carrinhoM(c, PX - 160, PISO, 1, { t, tilt: -0.6 + e * 0.5, rodaVel: 4 });
    const P = base(TEO, PX - 120 + e * 260, PISO - 180 - Math.sin(Math.min(1, e * 1.6) * Math.PI) * 360, t); P.semSombra = true; P.lean = 0.6 + e * 4; P.bracos(2.6, 0.4, 2.2, 0.2); P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1.4;
    P.pernas = [{ p: [-60, -30], j: [-40, -90] }, { p: [60, -10], j: [40, -80] }];
    P.draw(c, t);
    A.pilhaMacarrao(c, PX, PISO, t, e);
  }, 1.3);
  flashB(st, t, a, 0.18, '#fff8e0', 0.8);
  if (t > a + 0.12) st.camada(0, c => { c.save(); c.globalAlpha = 0.12; c.fillStyle = '#2a3a6a'; c.fillRect(0, 0, W, H); c.restore(); });
}, 'drama');
shot(SLO1, (st, t, u, a, b) => {   // sentado, tonto, pacote na cabeça
  cam(st, 540, lerp(1460, 1440, u), lerp(2.6, 2.8, u));
  sala(st, t, A.MERCADO, { cat: 'massa', seed: 9 }, c => {
    const r = rng(8); for (let i = 0; i < 9; i++) A.macarrao(c, 200 + r() * 700, PISO - 20 + r() * 40, 0.8, r() * 3);
    sombra(c, 540, PISO, 150);
    const P = sentaChao(TEO, 540, t); P.bracos(0.4, 0.2); P.exp = 'fechado'; P.boca = 'torto'; P.headTilt = Math.sin(t * 4) * 0.12; P.piscar = 0;
    P.draw(c, t); const [hx, hy] = P.cabeca(); A.macarrao(c, hx + 6, hy - 70, 0.8, 0.2 + Math.sin(t * 4) * 0.1); tontura(c, hx, hy - 60, t, 80);
    const qx = lerp(1000, 700, easeOut(prog(t, a, a + 0.6))); A.macarrao(c, qx, lerp(700, PISO - 40, easeIn(prog(t, a, a + 0.6))), 0.8, t * 6);
  }, 2);
}, 'feliz');

// ================= CENA 6 — conversando com o totem de promoção =================
shot(I('n10') - 0.2, (st, t, u, a, b) => insertoDia(st, t, a, b, 5), 'insert');
const TX = 700;
function cenaTotem(c, t, P) { A.totemPromo(c, TX, PISO, 0.56, t); return P; }
shot(pal('n10', 3), (st, t, u, a, b) => {
  cam(st, 600, lerp(1380, 1360, u), lerp(1.75, 1.9, u));
  sala(st, t, A.MERCADO, { cat: 'mix', seed: 12, vazio: 0.5, luz: 0.7 }, c => {
    sombra(c, TX, PISO, 90); sombra(c, 420, PISO, 140);
    cenaTotem(c, t);
    const P = sentaChao(TEO, 420, t); P.olhar = [1, -0.4]; P.rostoX = 12; P.exp = 'feliz'; falando(P, t, true); const g = Math.sin(t * 5);
    P.ik(1, 110 + g * 20, -250 + g * 30); P.ik(-1, -60, -200); P.headTilt = g * 0.06;
    P.draw(c, t); A.chocolate(c, 330, PISO - 10, 0.5, 1.4, 1); A.refri(c, 260, PISO - 50, 0.5, 0);
  }, 1.5);
}, 'promo');
shot(pal('n10', 9) - 0.1, (st, t, u, a, b) => {   // zoom lento no rosto sério
  cam(st, 470, 1430, lerp(2.7, 3.6, easeInOut(u)));
  sala(st, t, A.MERCADO, { cat: 'mix', seed: 12, vazio: 0.5, luz: 0.7 }, c => {
    cenaTotem(c, t);
    const P = sentaChao(TEO, 420, t); P.olhar = [1, -0.3]; P.rostoX = 12; P.exp = 'normal'; P.boca = 'reta'; P.sob = [0, 4]; falando(P, t, Math.sin(t * 3) > 0.3); P.headTilt = Math.sin(t * 7) * 0.06 + 0.04; P.ik(1, 60, -250, true); P.ik(-1, 20, -230, true); P.frente = [true, true];
    P.draw(c, t);
  }, 2.2);
  st.vignette(0.3);
}, 'promo');
shot(pal('n10', 11) + 0.15, (st, t, u, a, b) => {   // percebe que fala sozinho: olha em volta, envergonhado
  cam(st, 470, 1440, 3.0);
  sala(st, t, A.MERCADO, { cat: 'mix', seed: 12, vazio: 0.5, luz: 0.7 }, c => {
    cenaTotem(c, t);
    const P = sentaChao(TEO, 420, t); const v = prog(t, a, b), lado = v < 0.45 ? -1 : 1;
    P.olhar = [lado, 0]; P.rostoX = lado * 14; P.exp = 'preocupado'; P.boca = 'forcado'; P.blush = 1.2; P.vermelho = 0.35; P.suor = 1; P.ik(1, 40, -280, true); P.frente = [false, true];
    P.draw(c, t);
  }, 2.2);
}, 'promo');

// ================= CENA 7 — dia 7: as portas abrem, corre e se esconde no cereal =================
shot(I('n11') - 0.15, (st, t, u, a, b) => insertoDia(st, t, a, b, 7, 5), 'insert');
const PA = pal('n11', 6);
shot(pal('n11', 4), (st, t, u, a, b) => {
  const ab = easeInOut(prog(t, PA, PA + 1.1));
  cam(st, 540, lerp(1150, 1120, u), lerp(1.05, 1.2, u), shake(t, 0.15 * ab));
  sala(st, t, A.ENTRADA, { abre: ab }, c => {
    sombra(c, 540, PISO + 200, 110);
    const P = base(TEO, 540, PISO + 200, t); P.flip = 1; P.olhar = [0, -0.6]; P.exp = ab > 0.05 ? 'choque' : 'normal'; P.boca = ab > 0.05 ? 'o' : 'reta'; P.maoD = A.chocoMao; P.ik(1, 60, -150); P.ik(-1, -60, -150); P.olhoTam = 1 + ab * 0.3;
    P.draw(c, t);
  }, 1.2);
  if (ab > 0) st.camada(0, c => glow(c, 540, 800, 900, '#fff6d0', 0.35 * ab));
}, 'portas');
shot(pal('n11', 8) - 0.05, (st, t, u, a, b) => {   // olhos arregalados (close)
  const k = easeBack(prog(t, a, a + 0.35));
  cam(st, 540, 1392, lerp(4.0, 4.6, u), shake(t, 0.15));
  sala(st, t, A.MERCADO, { cat: 'mix' }, c => {
    const P = base(TEO, 540, PISO, t); P.piscar = 0; P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 1 + 0.5 * k; P.suor = 1; P.tremor = 0.3; P.jump = 10 * k; P.headY = -8 * k; P.maoD = A.chocoMao; P.ik(1, 60, -150);
    P.draw(c, t);
  }, 3);
  st.camada(0, c => glow(c, 900, 600, 700, '#fff6d0', 0.4));
}, 'portas');
// corre derrubando pacotes
const CX = 1500;
shot(I('n12') - 0.1, (st, t, u, a, b) => {
  const x = lerp(-150, 1250, (t - a) / (b - a));
  cam(st, x + 120, 1330, 1.5, shake(t, 0.35));
  sala(st, t, A.MERCADO, { cat: 'mix', seed: 14 }, c => {
    // pacotes caindo das prateleiras quando ele passa
    for (let i = 0; i < 10; i++) { const px = -100 + i * 150, tp = a + (px + 150) / 1400 * (b - a), f = prog(t, tp, tp + 0.5); const y = lerp(1230 + (i % 3) * 60, PISO - 30, easeIn(f)), q = [A.caixaBisc, A.macarrao, A.refri][i % 3]; if (f < 1) q(c, px + f * 60, y, 0.6, f * 4 * (i % 2 ? 1 : -1)); else q(c, px + 60, PISO - 20, 0.6, i % 2 ? 1.5 : -1.5); }
    sombra(c, x, PISO, 110);
    const P = corre(TEO, x, t, { vel: 24 }); P.exp = 'medo'; P.boca = 'grito'; P.olhar = [-0.8, 0]; P.rostoX = -10; P.suor = 1; P.olhoTam = 1.2;
    P.draw(c, t);
  }, 1.4);
  velocidade(st, t, 0.5);
}, 'portas');
const MG = pal('n12', 6);
shot(pal('n12', 5), (st, t, u, a, b) => {   // mergulha na caixa gigante de cereal
  const k = prog(t, a, a + 0.65), e = easeIn(k);
  cam(st, CX - 60, lerp(1200, 1240, u), 1.25, shake(t, impulse(t, a + 0.65, 1.2, 0.3)));
  sala(st, t, A.MERCADO, { cat: 'cereal', placa: 'cereal', seed: 15 }, c => {
    sombra(c, CX, PISO, 210);
    if (k < 1) { const P = base(TEO, lerp(CX - 520, CX, e), lerp(PISO, PISO - 560, Math.sin(k * Math.PI * 0.9)) + (k > 0.8 ? (k - 0.8) * 1500 : 0), t); P.semSombra = true; P.lean = lerp(0.3, 2.6, e); P.bracos(2.9, 0.1); P.exp = 'medo'; P.boca = 'grito'; P.draw(c, t); }
    const bal = impulse(t, a + 0.65, 1, 0.4);
    c.save(); c.translate(CX, PISO); c.rotate(Math.sin(t * 30) * 0.05 * bal); c.translate(-CX, -PISO);
    A.cerealGigante(c, CX, PISO, 1, t, { tampa: k < 1 ? 1 : 1 - prog(t, a + 0.8, a + 1.2) });
    c.restore();
    if (t > a + 0.65 && t < a + 1.2) { const r = rng(3); for (let i = 0; i < 12; i++) { const f = prog(t, a + 0.65, a + 1.2); circle(c, CX + (r() - 0.5) * 300 * (1 + f), PISO - 570 - f * 200 * r() + f * f * 300, 12, i % 2 ? '#e2302a' : '#f08a30', { lw: 3 }); } }
  }, 1.3);
}, 'portas');
shot(pal('n12', 10), (st, t, u, a, b) => {   // a caixa anda sozinha
  const pulos = Math.max(0, Math.sin((t - a) * 9)), x = CX + Math.floor((t - a) * 3) * 18;
  cam(st, CX, lerp(1260, 1240, u), lerp(1.4, 1.55, u));
  sala(st, t, A.MERCADO, { cat: 'cereal', placa: 'cereal', seed: 15 }, c => {
    sombra(c, x, PISO, 210 - pulos * 30);
    c.save(); c.translate(0, -pulos * 30); A.cerealGigante(c, x, PISO, 1, t, {}); c.restore();
    if (pulos > 0.95) for (const s of [-1, 1]) line(c, [[x + s * 190, PISO - 10], [x + s * 240, PISO - 30]], OUT, 5);
  }, 1.3);
}, 'portas');

// ================= CENA 8 — o funcionário e o cereal que respira =================
shot(I('n13') - 0.1, (st, t, u, a, b) => {   // ele se aproxima, desconfiado
  const k = prog(t, a, b - 0.5), x = lerp(2300, CX + 380, easeOut(k));
  cam(st, lerp(CX + 300, CX + 160, u), 1240, lerp(1.2, 1.35, u));
  sala(st, t, A.MERCADO, { cat: 'cereal', placa: 'cereal', seed: 15 }, c => {
    sombra(c, CX, PISO, 210); A.cerealGigante(c, CX, PISO, 1, t, { resp: 0.4 });
    sombra(c, x, PISO, 150);
    const P = k < 1 ? anda(FU, x, t, { vel: 7, dir: -1 }) : base(FU, x, PISO, t); P.flip = -1; P.olhar = [-1, 0]; P.rostoX = -10; P.exp = 'normal'; P.boca = 'lado'; sobUma(P, 1);
    if (k >= 1) { P.ik(-1, -30, -230, true); P.headTilt = -0.12; P.lean = -0.06; }
    P.draw(c, t);
  }, 1.3);
}, 'mercado');
shot(I('n14') - 0.1, (st, t, u, a, b) => {   // "Ué… por que esse cereal está respirando?"
  cam(st, lerp(CX + 240, CX + 220, u), 1260, lerp(2.0, 2.2, u));
  sala(st, t, A.MERCADO, { cat: 'cereal', seed: 15 }, c => {
    const P = base(FU, CX + 380, PISO, t); P.flip = -1; P.olhar = [-1, 0.3]; P.rostoX = -12; P.lean = -0.1; P.headTilt = -0.12; sobUma(P, 1.2); falando(P, t, t > pal('n14', 0) && t < E('n14'));
    if (t < pal('n14', 1)) P.boca = 'o'; P.ik(-1, 10, -240, true); P.ik(1, 40, -150);
    P.draw(c, t);
    A.cerealGigante(c, CX, PISO, 1, t, { resp: 1 });
  }, 1.8);
}, 'mercado');
shot(pal('n14', 6) - 0.05, (st, t, u, a, b) => {   // a caixa respira forte e pula; ele recua
  const pulo = impulse(t, a + 0.5, 50, 0.25);
  cam(st, CX + 160, 1240, lerp(1.6, 1.7, u), shake(t, pulo * 0.01));
  sala(st, t, A.MERCADO, { cat: 'cereal', seed: 15 }, c => {
    sombra(c, CX, PISO, 210);
    c.save(); c.translate(0, -pulo); A.cerealGigante(c, CX, PISO, 1, t, { resp: 2.5 }); c.restore();
    const r = prog(t, a + 0.5, a + 0.8), P = base(FU, CX + 380 + r * 70, PISO, t); P.flip = -1; P.olhar = [-1, 0]; P.exp = r > 0 ? 'choque' : 'preocupado'; P.boca = r > 0 ? 'grito' : 'reta'; P.lean = 0.15 * r; P.bracos(0.4 + r * 1.8, 0.3); P.jump = Math.sin(r * Math.PI) * 50; P.olhoTam = 0.9 + r * 0.4;
    sombra(c, P.x, PISO, 150); P.draw(c, t);
  }, 1.6);
}, 'mercado');
const OLH = pal('n15', 9) - 0.05;
shot(E('n14') + 0.25, (st, t, u, a, b) => {   // close extremo: olhos assustados no buraco da caixa
  const v = prog(t, a, b), ol = v < 0.25 ? [-1, 0] : v < 0.5 ? [1, 0] : v < 0.7 ? [-1, -0.3] : [0, 0];
  cam(st, CX + 80, PISO - 405, lerp(4.2, 5.4, easeInOut(v)), shake(t, 0.05));
  sala(st, t, A.MERCADO, { cat: 'cereal', seed: 15 }, c => {
    A.cerealGigante(c, CX, PISO, 1, t, { resp: 0.8, olhos: 1, olhar: ol, medo: v > 0.7 ? 1 : 0.6 });
    if (v > 0.7) for (const s of [-1, 1]) ellipse(c, CX + 80 + s * 60, PISO - 440, 6, 10, 'rgba(140,200,255,0.9)', { stroke: null });
  }, 2.5);
  st.vignette(0.45);
}, 'drama');
// final = mesmo enquadramento e expressão do começo (loop)
shot(OLH, (st, t, u, a, b) => { susto(st, t, -0.35 * (1 - easeOut(u)), 1); });

// ---------- luz e grade por plano ----------
const LUZES = {
  mercado: { dir: 1, sombra: 0.26, tinta: '#f4fbff', tintaA: 0.08, aro: 'rgba(240,250,255,0.85)', aroA: 0.5, topo: 0.28, proj: { a: 0.26, dx: -0.3, comp: 0.2, blur: 8 } },
  feliz: { dir: 1, sombra: 0.24, tinta: '#fff6e0', tintaA: 0.1, aro: 'rgba(255,240,200,0.9)', aroA: 0.6, topo: 0.3, proj: { a: 0.26, dx: -0.4, comp: 0.2, blur: 8 } },
  jardim: { dir: -1, sombra: 0.24, tinta: '#f0fff0', tintaA: 0.1, aro: 'rgba(220,255,230,0.85)', aroA: 0.5, topo: 0.26, proj: { a: 0.24, dx: 0.3, comp: 0.2, blur: 8 } },
  promo: { dir: 1, sombra: 0.34, tinta: '#ffe8c8', tintaA: 0.14, aro: 'rgba(255,220,170,0.9)', aroA: 0.6, topo: 0.15, proj: { a: 0.3, dx: -0.5, comp: 0.24, blur: 9 } },
  portas: { dir: 1, sombra: 0.3, tinta: '#fff4d0', tintaA: 0.14, aro: 'rgba(255,245,200,1)', aroA: 0.9, topo: 0.3, proj: { a: 0.32, dx: -0.6, comp: 0.3, blur: 8 } },
  drama: { dir: 1, sombra: 0.36, tinta: '#fff4e0', tintaA: 0.1, aro: 'rgba(255,245,225,1)', aroA: 0.9, topo: 0.35, proj: { a: 0.36, dx: 0, comp: 0.2, blur: 6 } },
  insert: { dir: 1, sombra: 0.2, tinta: '#ffffff', tintaA: 0.05, aro: 'rgba(255,255,255,0.6)', aroA: 0.2, topo: 0.1, proj: { a: 0, dx: 0.3, comp: 0.2, blur: 8 } },
};
const GR = {
  mercado: { bloom: 0.32, quente: 0.04, frio: 0.03, contraste: 0.12, poeira: 0.15 },
  feliz: { bloom: 0.36, quente: 0.1, frio: 0, contraste: 0.13, poeira: 0.25 },
  jardim: { bloom: 0.32, quente: 0.04, frio: 0.04, contraste: 0.12, poeira: 0.2 },
  promo: { bloom: 0.3, quente: 0.12, frio: 0.02, contraste: 0.15, poeira: 0.3 },
  portas: { bloom: 0.42, quente: 0.1, frio: 0, contraste: 0.14, poeira: 0.35 },
  drama: { bloom: 0.4, quente: 0.04, frio: 0.06, contraste: 0.18, poeira: 0.3 },
  insert: { bloom: 0.24, quente: 0.08, frio: 0, contraste: 0.1, poeira: 0.1 },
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
const lim = [0, I('n4') - 0.2, I('n6') - 0.2, I('n8') - 0.2, I('n11') - 0.15, I('n13') - 0.1, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
