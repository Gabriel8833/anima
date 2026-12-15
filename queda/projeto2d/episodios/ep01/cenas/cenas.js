// COMO REAGIR A UMA QUEDA — animação educativa (comédia adulta), planos sincronizados com a narração de tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, OUT } from '../../../motor/desenho.js';
import { corredor, treino, PISO, MAT, poca, placaMolhado, bolha, hamburguer, cama, cobertor, bracoAnatomico, alerta, raioDor, tontura, ossoIcone, telefoneMao, plasticoBolha, capacete, medidor, marca } from '../../../cenarios/queda.js';
import { lucasQ, amigaQ } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { const f = L[n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const Q = lucasQ(), AM = amigaQ(), LM = lucasQ(), AM2 = amigaQ();   // LM/AM2: versões pequenas dentro das lembranças
const TODOS = [Q, AM, LM, AM2];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombraProj = false; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.3, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.3, o); P.olhar = [0.5, 0]; P.rostoX = 8; return P; }
// caminhada para o lado (flip 1 = direita)
function anda(P, x, t, { vel = 8, dir = 1, y = PISO, o = 0, bracos = 1 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  if (bracos) { P.ik(-1, -50 + s * 28, -112); P.ik(1, 50 - s * 28, -112); }
  return P;
}
// braços girando desesperados
function moinho(P, t, vel = 18, amp = 95) { for (const sd of [-1, 1]) { const w = t * vel + (sd > 0 ? Math.PI : 0); P.ik(sd, sd * 70 + Math.cos(w) * amp, -250 + Math.sin(w) * amp, false); } }
// agachado: origem abaixo do chão, pés no chão
function agacha(P, x, chao, t, k = 1, o = 0) { base(P, x, chao + 70 * k, t, o); const g = -70 * k; P.pernas = [{ p: [-46, g], j: [-74, g - 50 - 20 * (1 - k)] }, { p: [46, g], j: [74, g - 50 - 20 * (1 - k)] }]; return P; }
// mãos protegendo a cabeça
function protegeCabeca(P, k = 1) { P.ik(-1, lerp(-50, -80, k), lerp(-130, -336, k), false); P.ik(1, lerp(50, 80, k), lerp(-130, -336, k), false); P.frente = [false, false]; }
// queda controlada de lado sobre o colchão. u: 0 agachado → 1 deitado. Retorna pontos de contato
function quedaControlada(P, x, t, u) {
  const k1 = easeInOut(clamp(u / 0.3)), k2 = easeInOut(clamp((u - 0.25) / 0.6));
  agacha(P, x, MAT, t, 0.6 + 0.4 * k1);
  P.y = lerp(MAT + 70, MAT - 56, k2); P.x = x + 110 * k2; P.lean = -1.5 * k2;
  if (k2 > 0) P.pernas = [{ p: [lerp(-46, 10, k2), lerp(-70, -10, k2)], j: [lerp(-74, 60, k2), lerp(-140, -100, k2)] }, { p: [lerp(46, 40, k2), lerp(-70, -4, k2)], j: [lerp(74, 100, k2), lerp(-140, -90, k2)] }];
  protegeCabeca(P, 1); P.headTilt = 0.34 * k2; P.headY = 8 * (1 - k2);
  P.exp = 'normal'; P.boca = 'reta'; P.palp = 0.25; P.olhar = [0.4, 0.4];
  P.semSombraProj = k2 > 0.2;
}
function ondas(c, pts, t0, t, cor = '#5ad8ff', n = 2) {
  for (const [px, py, d] of pts) for (let k = 0; k < n; k++) { const v = clamp((t - t0 - (d || 0) - k * 0.18) / 0.7); if (v <= 0 || v >= 1) continue; c.save(); c.globalAlpha = 1 - v; ellipse(c, px, py, 30 + v * 110, 10 + v * 36, null, { stroke: cor, lw: 7 }); c.restore(); }
}
function metade(st, lado, fn) { const c = st.c; c.save(); c.beginPath(); c.rect(lado < 0 ? 0 : 540, 0, 540, H); c.clip(); fn(); c.restore(); }

// ---------- lembranças ----------
function memVergonha(c, r, t) {
  vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#ffd2dc'], [1, '#f4a8b8']]);
  rrect(c, -r, r * 0.55, 2 * r, r, 0, '#c8a0a8', { stroke: null });
  base(AM2, 70, r * 0.6, t, 1); AM2.s = 0.42; AM2.semSombraProj = true; AM2.flip = 1; AM2.ik(1, 70, -330 + Math.sin(t * 12) * 20, false); AM2.olhar = [1, -0.2]; AM2.rostoX = 12; AM2.boca = 'sorriso'; AM2.draw(c, t);
  base(LM, -70, r * 0.6, t, 2); LM.s = 0.42; LM.semSombraProj = true; LM.ik(-1, -70, -330 + Math.sin(t * 12) * 20, false); LM.boca = 'sorriso'; LM.olhar = [0.6, 0]; LM.vermelho = sstep(0.3, 0.9, Math.sin(t * 0.8) * 0.5 + 0.5); LM.draw(c, t);
}
function memComida(c, r, t) {
  vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#ffe8b0'], [1, '#f6c06a']]);
  glow(c, 0, 0, r, '#fff6d0', 0.6);
  hamburguer(c, 30, 20, 0.72, t);
  base(LM, -110, r * 1.1, t, 3); LM.s = 0.5; LM.semSombraProj = true; LM.exp = 'feliz'; LM.boca = 'aberta'; LM.olhar = [1, 0]; LM.rostoX = 12; LM.draw(c, t);
}
function memSono(c, r, t) {
  vgrad(c, -r, -r, 2 * r, 2 * r, [[0, '#2a3a6a'], [1, '#4a5a9a']]);
  circle(c, r * 0.45, -r * 0.5, 34, '#fff6d0', { stroke: null }); glow(c, r * 0.45, -r * 0.5, 90, '#fff6d0', 0.5);
  cama(c, 0, r * 0.45, 0.48);
  base(LM, 90, r * 0.36, t, 4); LM.s = 0.42; LM.semSombraProj = true; LM.lean = -Math.PI / 2; LM.exp = 'fechado'; LM.boca = 'aberta'; LM.headTilt = -0.1; LM.draw(c, t);
  cobertor(c, -10, r * 0.44, 0.48);
  const u = (t * 0.7) % 1; circle(c, -46, r * 0.2 - 8, 6 + 14 * u, 'rgba(200,230,255,0.6)', { stroke: '#ffffff', lw: 2 });
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'corr') => SH.push({ a, fn, luzKey });
const PX = 820;                       // poça do escorregão
const ESC = pal('n1', 2) - 0.12;      // pisa na poça ("escorregou")
const xAnda = t => 220 + 300 * Math.min(t, ESC);

// ================= 1. O ESCORREGÃO =================
shot(0, (st, t, u, a, b) => {   // anda tranquilo pelo corredor, assobiando
  const x = xAnda(t);
  cam(st, x + 120, 1350, lerp(1.55, 1.7, u));
  corredor(st, t, { desf: 1, extra: c => { poca(c, PX, PISO + 6, t); anda(Q, x, t, { vel: 8 }); Q.boca = 'bico'; Q.olhar = [0.5, -0.6]; Q.headTilt = Math.sin(t * 4) * 0.05; Q.draw(c, t);
    for (let k = 0; k < 3; k++) { const v = (t * 0.8 + k / 3) % 1, [hx, hy] = Q.cabeca(); c.save(); c.globalAlpha = 1 - v; shape(c, cc => { const nx = hx + 90 + v * 80, ny = hy + 10 - v * 120; cc.ellipse(nx, ny, 10, 8, -0.4, 0, TAU); cc.moveTo(nx + 9, ny); cc.lineTo(nx + 9, ny - 40); cc.lineTo(nx + 24, ny - 34); }, '#3a2414', { stroke: '#3a2414', lw: 4 }); c.restore(); } } });
});
function escorrega(P, t, k) {   // k: 0..1 o pé dianteiro dispara pra frente e pra cima
  P.pernas = [{ p: [-30, 0], j: [lerp(-22, -50, k), -76] }, { p: [lerp(40, 170, k), lerp(0, -170, k)], j: [lerp(30, 120, k), lerp(-80, -150, k)] }];
  P.lean = lerp(0, -0.35, k);
}
shot(ESC - 0.06, (st, t, u, a, b) => {   // câmera no chão: o tênis pisa na poça e dispara
  const k = easeIn(prog(t, ESC, ESC + 0.4)), x = xAnda(t);
  base(Q, x, PISO, t, 0); if (t < ESC) { Q.walk = t * 8; } else escorrega(Q, t, k);
  Q.exp = t > ESC + 0.1 ? 'choque' : 'normal';
  cam(st, PX - 50, 1560, 4.2, shake(t, impulse(t, ESC + 0.05, 0.25, 0.25)), -0.04);
  corredor(st, t, { desf: 1.8, extra: c => { poca(c, PX, PISO + 6, t, { respingo: prog(t, ESC, ESC + 0.6) }); Q.draw(c, t);
    if (t > ESC) for (let i = 0; i < 5; i++) line(c, [[x - 40 - i * 30, PISO - 10 - i * 8], [x - 160 - i * 30, PISO - 10 - i * 8]], 'rgba(255,255,255,0.8)', 5); } });
}, 'corr');
shot(pal('n1', 3), (st, t, u, a, b) => {   // braços girando desesperados tentando recuperar o equilíbrio
  const x = xAnda(t) + 20 * Math.sin(t * 7);
  base(Q, x, PISO, t, 0); escorrega(Q, t, 1); Q.pernas[1].p[1] = -170 + Math.sin(t * 9) * 30; Q.jump = Math.abs(Math.sin(t * 9)) * 16;
  Q.lean = -0.3 + Math.sin(t * 8) * 0.14; moinho(Q, t, 20, 100);
  Q.exp = 'choque'; Q.olhoTam = 1.45; Q.pupila = 0.4; Q.boca = 'grito'; Q.suor = 1; Q.gotas = 1;
  cam(st, x - 20, 1300, lerp(1.7, 1.9, u), shake(t, 0.04));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, PX, PISO + 6, t); Q.draw(c, t); } });
});
shot(pal('n1', 6) - 0.05, (st, t, u, a, b) => {   // zoom dramático nos olhos arregalados
  const x = xAnda(t);
  base(Q, x, PISO, t, 0); escorrega(Q, t, 1); Q.lean = -0.32; moinho(Q, t, 20, 100);
  Q.exp = 'choque'; Q.olhoTam = 1.55 + 0.05 * Math.sin(t * 30); Q.pupila = 0.3; Q.boca = 'grito'; Q.olhar = [0, -0.1]; Q.rostoX = 0; Q.piscar = 0;
  const [ox, oy] = Q.olhoMundo(1), [ox2, oy2] = Q.olhoMundo(-1);
  cam(st, (ox + ox2) / 2, (oy + oy2) / 2, lerp(5.5, 7.5, easeIn(u)), shake(t, 0.01), lerp(0, 0.08, u));
  corredor(st, t, { desf: 3, extra: c => Q.draw(c, t) });
  st.overlay('#ffffff', 0.25 * (1 - prog(t, a, a + 0.15)));
});

// ================= 2. A VIDA PASSANDO DIANTE DOS OLHOS (câmera lenta) =================
const LENTO = pal('n1', 8);
function caindo(P, x0, t, u) {   // u: 0..1 durante a câmera lenta
  const h = lerp(40, 150, easeOut(u));
  base(P, x0 + 80 * u, PISO - h, t, 0);
  P.lean = lerp(-0.5, -1.22, easeInOut(u));
  P.pernas = [{ p: [60, -20], j: [20, -90] }, { p: [170, -150], j: [110, -140] }];
  moinho(P, t * 0.15, 20, 100);
  P.exp = 'choque'; P.olhoTam = 1.4; P.pupila = 0.45; P.boca = 'grito'; P.mareja = sstep(0.2, 0.7, u); P.suor = 1; P.olhar = [0.2, -0.6];
}
shot(LENTO, (st, t, u, a, b) => {   // em câmera lenta: lembranças passam em bolhas
  const v = prog(t, LENTO, pal('n1', 13) + 0.2);
  caindo(Q, xAnda(ESC) + 60, t, v * 0.7);
  const [hx, hy] = Q.cabeca();
  cam(st, hx + 60, hy - 180, lerp(1.5, 1.65, u), [0, 0], lerp(-0.03, 0.03, u));
  corredor(st, t, { desf: 1.6, extra: c => { poca(c, PX, PISO + 6, t); Q.draw(c, t);
    for (let i = 0; i < 6; i++) { const g = (t * 0.4 + i / 6) % 1; c.save(); c.globalAlpha = (1 - g) * 0.8; circle(c, hx + 60 + i * 10, hy + 30 - g * 200, 7, '#aee0ff', { lw: 2 }); c.restore(); }
    const ap = (tt) => easeBack(prog(t, tt, tt + 0.45));
    bolha(c, hx - 170, hy - 330, 140, ap(pal('n1', 9)), (cc, r) => memVergonha(cc, r, t));
    bolha(c, hx + 140, hy - 470, 140, ap(pal('n1', 11)), (cc, r) => memComida(cc, r, t));
    bolha(c, hx + 330, hy - 210, 140, ap(pal('n1', 12) + 0.2), (cc, r) => memSono(cc, r, t));
  } });
  st.overlay('#1a2a4a', 0.12);
}, 'lento');
shot(pal('n1', 13) + 0.2, (st, t, u, a, b) => {   // close do desespero absoluto em câmera lenta
  caindo(Q, xAnda(ESC) + 60, t, lerp(0.7, 0.82, u)); Q.boca = 'grito'; Q.mareja = 1; Q.olhoTam = 1.5; Q.tremor = 0.4;
  const [hx, hy] = Q.cabeca();
  cam(st, hx + 20, hy + 20, lerp(3.1, 3.5, u), [0, 0], 0.05);
  corredor(st, t, { desf: 2.6, extra: c => { Q.draw(c, t); for (let i = 0; i < 5; i++) { const g = (t * 0.35 + i / 5) % 1; c.save(); c.globalAlpha = (1 - g); circle(c, hx + (i - 2) * 30, hy + 10 - g * 160, 9, '#aee0ff', { lw: 3 }); c.restore(); } } });
  st.overlay('#1a2a4a', 0.12);
}, 'lento');
shot(I('n2') - 0.15, (st, t, u, a, b) => {   // "Pois é...": imagem congela a um palmo do chão
  caindo(Q, xAnda(ESC) + 60, a, 1); Q.y = PISO - 60; Q.lean = -1.36; Q.boca = 'grito'; Q.mareja = 1; Q.olhoTam = 1.5;
  const [hx, hy] = Q.cabeca();
  cam(st, hx + 120, hy + 40, lerp(1.9, 2.15, u), [0, 0], -0.04);
  corredor(st, a, { desf: 1.6, extra: c => { poca(c, PX, PISO + 6, a); Q.draw(c, a); } });
  const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,0.85)'; c.fillRect(0, 0, W, H); c.restore();
  st.overlay('#ffffff', 0.5 * (1 - prog(t, a, a + 0.12)));
}, 'corr');

// ================= sala de treino =================
const GX = 0;
shot(pal('n2', 2) + 0.1, (st, t, u, a, b) => {   // "mas existe uma coisa que você pode fazer": na sala de treino, confiante
  const k = easeBack(prog(t, a, a + 0.4));
  base(Q, GX, MAT, t, 0); Q.ik(-1, -60, -160, true); Q.ik(1, 60, -160, true); Q.olhar = [0, 0]; Q.rostoX = 0; Q.boca = 'sorriso'; Q.exp = 'normal';
  if (t > pal('n2', 7)) { Q.ik(1, 90, -290, false); Q.maoD = (c) => rrect(c, -6, -44, 12, 34, 6, '#fbf7ef', { lw: 3 }); }
  cam(st, GX, lerp(1320, 1300, u), lerp(1.5, 1.7, u) * (0.9 + 0.1 * k));
  treino(st, t, { extra: c => Q.draw(c, t) });
  st.overlay('#ffffff', 0.6 * (1 - prog(t, a, a + 0.2)));
}, 'treino');
shot(pal('n2', 10) - 0.1, (st, t, u, a, b) => {   // "para diminuir o risco de se machucar": medidor de risco desce
  base(Q, GX + 140, MAT, t, 0); Q.olhar = [-0.8, -0.3]; Q.rostoX = -10; Q.ik(-1, -110, -230, false); Q.boca = 'sorriso';
  const nv = lerp(0.88, 0.42, easeInOut(prog(t, pal('n2', 11), pal('n2', 13) + 0.2)));
  if (t > pal('n2', 14)) { Q.exp = 'feliz'; }
  cam(st, GX - 40, 1290, 1.75);
  treino(st, t, { extra: c => { Q.draw(c, t); medidor(c, GX - 200, 1420, 420, nv, t); } });
}, 'treino');

// ================= 3. NÃO FIQUE RÍGIDO =================
function rigido(P, x, t, { escorrega = 1 } = {}) {   // corpo duro como tábua, balança feito poste
  base(P, x, PISO, t, 0); const w = Math.sin(t * 5);
  P.lean = w * 0.3; P.pernas = [{ p: [-22 + w * 30 * escorrega, 0] }, { p: [22 + w * 50 * escorrega, 0] }];
  P.exp = 'choque'; P.olhoTam = 1.35; P.pupila = 0.5; P.boca = 'tremendo'; P.suor = 1; P.tremor = 0.6;
}
shot(I('n3') - 0.2, (st, t, u, a, b) => {   // "não tente ficar completamente rígido": duro feito tábua
  rigido(Q, PX, t); Q.ik(-1, -54, -96); Q.ik(1, 54, -96);
  cam(st, PX, 1360, lerp(1.7, 1.85, u));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, PX, PISO + 6, t); Q.draw(c, t); marca(c, PX + 260, 1050, 1.1, false, easeBack(prog(t, pal('n3', 5), pal('n3', 5) + 0.3))); } });
});
shot(pal('n3', 6) + 0.05, (st, t, u, a, b) => {   // tela dividida: rígido esticando os braços pra trás × joelhos dobrados
  metade(st, -1, () => { cam(st, PX + 270 / 1.6, 1380, 1.6); corredor(st, t, { desf: 1.4, extra: c => { poca(c, PX, PISO + 6, t); rigido(Q, PX, t); Q.lean = Math.sin(t * 6) * 0.35; for (const sd of [-1, 1]) { const w = t * 16 + (sd > 0 ? 1 : 0); Q.ik(sd, sd * 40 - 90 * Q.flip + Math.cos(w) * 50, -220 + Math.sin(w) * 60, false); } Q.boca = 'grito'; Q.draw(c, t); marca(c, PX, 1020, 0.8, false, easeBack(prog(t, a + 0.2, a + 0.5))); } }); });
  metade(st, 1, () => { cam(st, PX - 270 / 1.6, 1380, 1.6); corredor(st, t, { desf: 1.4, extra: c => { poca(c, PX, PISO + 6, t); agacha(Q, PX, PISO, t, 0.75); Q.lean = Math.sin(t * 3) * 0.04; Q.ik(-1, -110, -200, false); Q.ik(1, 110, -200, false); Q.exp = 'normal'; Q.boca = 'reta'; Q.palp = 0.2; Q.olhar = [0, 0.3]; Q.rostoX = 0; Q.draw(c, t); marca(c, PX, 1020, 0.8, true, easeBack(prog(t, pal('n3', 14), pal('n3', 14) + 0.3))); } }); });
  st.camada(0, c => rrect(c, 534, 0, 12, H, 0, '#ffffff', { stroke: null }));
});
// ================= 3b. DOBRAR OS JOELHOS, BAIXAR O CENTRO DE GRAVIDADE, PROTEGER A CABEÇA =================
shot(I('n4') - 0.1, (st, t, u, a, b) => {   // "Se perceber que vai cair": desequilibra no colchão
  base(Q, GX, MAT, t, 0); const w = Math.sin((t - a) * 7) * sstep(a, a + 0.4, t);
  Q.lean = w * 0.16; Q.pernas = [{ p: [-30 + w * 20, 0], j: [-26, -80] }, { p: [40 + w * 40, -20 * Math.max(0, w)], j: [40, -80] }]; Q.ik(-1, -110, -250 + w * 30, false); Q.ik(1, 110, -250 - w * 30, false);
  Q.exp = 'preocupado'; Q.olhoTam = 1.25; Q.boca = 'o'; Q.olhar = [0, 0.5];
  cam(st, GX, 1300, lerp(1.75, 1.9, u), shake(t, 0.01));
  treino(st, t, { extra: c => { Q.draw(c, t); const [hx, hy] = Q.cabeca(); alerta(c, hx + 120, hy - 150, 0.35, t, easeBack(prog(t, pal('n4', 3), pal('n4', 3) + 0.3))); } });
}, 'treino');
shot(pal('n4', 5) + 0.1, (st, t, u, a, b) => {   // "dobrar os joelhos": close nas pernas, setas curvas
  const k = easeInOut(prog(t, a + 0.1, a + 0.7));
  agacha(Q, GX, MAT, t, k); Q.ik(-1, -110, -200, false); Q.ik(1, 110, -200, false);
  cam(st, GX, MAT - 130, 2.6);
  treino(st, t, { extra: c => { Q.draw(c, t);
    for (const sd of [-1, 1]) { const [kx, ky] = Q.toWorld(Q.pernas[sd < 0 ? 0 : 1].j[0], Q.pernas[sd < 0 ? 0 : 1].j[1]); c.save(); c.globalAlpha = k; glow(c, kx, ky, 60, '#5ad8ff', 0.8); shape(c, cc => cc.arc(kx + sd * 10, ky, 70, sd > 0 ? -1.4 : Math.PI + 1.4 - 1.6, sd > 0 ? 0.2 : Math.PI + 1.4), null, { stroke: '#5ad8ff', lw: 9 }); c.restore(); } } });
}, 'treino');
shot(pal('n4', 9) - 0.05, (st, t, u, a, b) => {   // "baixar o centro de gravidade": ponto no quadril desce; silhueta alta ao fundo
  const k = 0.75 + 0.25 * easeInOut(prog(t, a, a + 0.8));
  cam(st, GX, 1330, 1.7);
  treino(st, t, { extra: c => {
    base(Q, GX, MAT, t, 0); Q.alpha = 0.25; Q.ik(-1, -110, -230, false); Q.ik(1, 110, -230, false); Q.semSombraProj = true; Q.draw(c, t);
    const [gx0, gy0] = Q.toWorld(0, -150);
    agacha(Q, GX, MAT, t, k); Q.ik(-1, -120, -200, false); Q.ik(1, 120, -200, false); Q.exp = 'normal'; Q.palp = 0.2; Q.olhar = [0, 0.2]; Q.rostoX = 0; Q.draw(c, t);
    const [gx, gy] = Q.toWorld(0, -150), v = easeInOut(prog(t, a, a + 0.8)), cy = lerp(gy0, gy, v);
    glow(c, gx, cy, 90, '#ffd040', 0.9); circle(c, gx, cy, 22, '#ffd040', { stroke: '#ffffff', lw: 5 });
    line(c, [[gx + 110, gy0], [gx + 110, gy]], '#ffd040', 10); poly(c, [[gx + 86, gy - 10], [gx + 134, gy - 10], [gx + 110, gy + 24]], '#ffd040', { stroke: null });
    line(c, [[gx - 220, MAT - 2], [gx + 220, MAT - 2]], 'rgba(255,255,255,0.5)', 4);
  } });
}, 'treino');
shot(pal('n4', 14) - 0.05, (st, t, u, a, b) => {   // "e proteger a cabeça": braços envolvem a cabeça, escudo
  const k = easeOut(prog(t, a, a + 0.4));
  agacha(Q, GX, MAT, t, 1); protegeCabeca(Q, k); Q.headY = 10 * k; Q.exp = 'normal'; Q.palp = 0.3; Q.boca = 'reta'; Q.olhar = [0, 0.4]; Q.rostoX = 0;
  const [hx, hy] = Q.cabeca(); cam(st, hx, hy + 90, lerp(2.2, 2.45, u));
  treino(st, t, { extra: c => { Q.draw(c, t); c.save(); c.globalAlpha = k; glow(c, hx, hy, 220, '#5ad8ff', 0.4); circle(c, hx, hy, 150 + Math.sin(t * 6) * 5, null, { stroke: '#5ad8ff', lw: 8 }); c.restore(); marca(c, hx + 190, hy - 150, 0.6, true, easeBack(prog(t, a + 0.4, a + 0.7))); } });
}, 'treino');

// ================= 4. QUEDA CONTROLADA NO COLCHÃO (câmera lenta) =================
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // "Se a queda for inevitável": cai de lado no colchão, braços junto ao corpo
  const v = prog(t, a + 0.1, b - 0.1);
  quedaControlada(Q, GX, t, v);
  cam(st, GX + 20, 1380, lerp(1.6, 1.85, u), [0, 0], lerp(0.03, -0.02, u));
  treino(st, t, { extra: c => { Q.draw(c, t); if (v > 0.8) ondas(c, [[Q.toWorld(0, -60)[0], MAT - 4], [Q.toWorld(0, -150)[0], MAT - 4, 0.05], [Q.toWorld(0, -230)[0], MAT - 4, 0.1]], a + 0.1 + (b - a - 0.2) * 0.85, t); } });
  st.overlay('#1a2a4a', 0.1);
}, 'treino');

// ================= 5. O ERRO DE APOIAR A MÃO ESTICADA =================
function fundoDiag(st) { st.mundo(c => { const g = c.createLinearGradient(0, -400, 0, 2400); g.addColorStop(0, '#163a5a'); g.addColorStop(1, '#08121e'); c.fillStyle = g; c.fillRect(-1500, -1500, 4000, 5000); for (let k = -15; k <= 35; k++) { line(c, [[-1500, k * 100], [2500, k * 100]], 'rgba(120,220,255,0.06)', 2); line(c, [[k * 100, -1500], [k * 100, 3500]], 'rgba(120,220,255,0.06)', 2); } }); }
shot(pal('n5', 5) - 0.1, (st, t, u, a, b) => {   // "evite apoiar todo o peso do corpo em uma mão esticada": braço anatômico
  cam(st, lerp(400, 420, u), lerp(1150, 1176, u), lerp(1.1, 1.16, u));
  fundoDiag(st);
  st.mundo(c => {
    // silhueta caindo sobre a mão
    c.save(); c.globalAlpha = 0.18; base(Q, 120, 480, t, 0); Q.lean = 0.9; Q.semSombraProj = true; Q.s = 1.3; Q.draw(c, t); c.restore();
    bracoAnatomico(c, 470, 1250, 0.95, t, { carga: sstep(pal('n5', 6), pal('n5', 9), t) });
  });
}, 'diag');
shot(I('n6') - 0.05, (st, t, u, a, b) => {   // "lesões no punho e no braço": punho pulsa vermelho; depois o antebraço
  const P = [470 + 150 * 0.95, 1250 - 40 * 0.95];
  const z = lerp(2.0, 1.45, easeInOut(prog(t, pal('n6', 6), pal('n6', 8))));
  cam(st, lerp(P[0], 390, easeInOut(prog(t, pal('n6', 6), pal('n6', 8)))), lerp(P[1] - 60, 1060, easeInOut(prog(t, pal('n6', 6), pal('n6', 8)))), z, shake(t, impulse(t, pal('n6', 3), 0.1, 0.2)));
  fundoDiag(st);
  st.mundo(c => bracoAnatomico(c, 470, 1250, 0.95, t, { carga: 1, rachado: sstep(pal('n6', 3), pal('n6', 3) + 0.2, t), braco: sstep(pal('n6', 7), pal('n6', 8), t) }));
}, 'diag');
shot(I('n7') - 0.15, (st, t, u, a, b) => {   // "distribuir o impacto pelo corpo": vários pontos de contato acendem, sem um ponto só
  const v = prog(t, a, a + 1.6), pousa = a + 1.6 * 0.85;
  quedaControlada(Q, GX, t, v);
  cam(st, GX - 10, 1420, lerp(1.75, 1.9, u));
  treino(st, t, { extra: c => { Q.draw(c, t);
    if (t > pousa) { const pts = [[Q.toWorld(0, -40)[0], MAT - 4, 0], [Q.toWorld(0, -110)[0], MAT - 4, 0.1], [Q.toWorld(0, -180)[0], MAT - 4, 0.2], [Q.toWorld(0, -250)[0], MAT - 4, 0.3]];
      for (const [px, py, d] of pts) { const on = sstep(pousa + d, pousa + d + 0.2, t); glow(c, px, py - 20, 80, '#5ad8ff', 0.7 * on); circle(c, px, py - 20, 14, '#5ad8ff', { stroke: '#ffffff', lw: 3, alpha: on }); }
      ondas(c, pts, pousa, t); ondas(c, pts, pousa + 0.9, t); } } });
}, 'treino');
shot(pal('n7', 8) - 0.05, (st, t, u, a, b) => {   // "sem atingir a cabeça ou o pescoço": cabeça levantada do colchão, queixo encolhido
  quedaControlada(Q, GX, t, 1); Q.piscar = 0;
  const [hx, hy] = Q.cabeca();
  cam(st, hx + 40, hy - 10, lerp(2.5, 2.8, u));
  treino(st, t, { extra: c => { Q.draw(c, t);
    const k = sstep(pal('n7', 10), pal('n7', 11), t); c.save(); c.globalAlpha = k; glow(c, hx, hy, 200, '#3ad06a', 0.5); circle(c, hx, hy, 120, null, { stroke: '#3ad06a', lw: 7 });
    for (let i = 0; i < 3; i++) line(c, [[hx - 60 + i * 50, MAT - 6], [hx - 60 + i * 50, hy + 82]], 'rgba(255,255,255,0.7)', 4); c.restore();
    marca(c, hx + 40, hy - 210, 0.6, true, easeBack(prog(t, pal('n7', 13), pal('n7', 13) + 0.3))); } });
}, 'treino');

// ================= 6. DEPOIS DA QUEDA =================
const LX = 1400;   // ele deitado no corredor (pés em LX)
function deitado(P, t, { sobe = 0 } = {}) {
  base(P, LX, PISO - 56, t, 0); P.lean = -Math.PI / 2 + sobe * 0.9; P.y = PISO - 56 + sobe * 40; P.x = LX + sobe * 20;
  P.pernas = [{ p: [-10, 0], j: [10, -80] }, { p: [40, -10], j: [60, -80] }];
  P.ik(-1, -70, -120, true); P.ik(1, 80, -150, false); P.semSombraProj = true; P.headTilt = 0.1;
}
shot(I('n8') - 0.1, (st, t, u, a, b) => {   // "não tente levantar imediatamente": ele tenta pular de pé e aparece o alerta
  const tl = pal('n8', 4), al = tl + 0.45;
  const sobe = t < al ? easeOut(prog(t, tl, tl + 0.4)) : lerp(1, 0, easeInOut(prog(t, al + 0.3, al + 1.0)));
  deitado(Q, t, { sobe }); Q.exp = t > al ? 'choque' : 'normal'; Q.boca = t > al ? 'o' : 'reta'; Q.olhar = [0.6, -0.4]; Q.olhoTam = t > al ? 1.35 : 1;
  cam(st, LX - 120, 1440, 1.9, shake(t, impulse(t, al, 0.12, 0.25)));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, LX + 260, PISO + 6, t); Q.draw(c, t); const [hx, hy] = Q.cabeca(); alerta(c, LX - 120, 1120, 0.75, t, easeBack(prog(t, al, al + 0.3))); } });
});
shot(pal('n8', 6) - 0.05, (st, t, u, a, b) => {   // dor forte, tontura, suspeita de fratura
  deitado(Q, t); Q.exp = 'preocupado'; Q.boca = 'tremendo'; Q.olhar = [0.3, -0.6]; Q.mareja = 0.5;
  cam(st, LX - 140, 1420, lerp(1.75, 1.9, u));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, LX + 260, PISO + 6, t); Q.draw(c, t); const [hx, hy] = Q.cabeca();
    raioDor(c, LX + 40, PISO - 120, 0.8, t, easeBack(prog(t, pal('n8', 8), pal('n8', 8) + 0.3)));
    tontura(c, hx, hy - 150, 0.9, t, easeBack(prog(t, pal('n8', 10), pal('n8', 10) + 0.3)));
    ossoIcone(c, LX - 90, PISO - 300, 0.8, t, easeBack(prog(t, pal('n8', 12), pal('n8', 12) + 0.3)), sstep(pal('n8', 14), pal('n8', 15), t)); } });
});
shot(E('n8') - 0.5, (st, t, u, a, b) => {   // a amiga chega, confere se ele está bem e liga pedindo ajuda; ele fica imóvel
  const chega = easeOut(prog(t, a, a + 0.7)), ajoelha = sstep(a + 0.6, a + 1.0, t), liga = sstep(a + 1.6, a + 1.9, t);
  cam(st, LX - 60, 1400, lerp(1.6, 1.75, u));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, LX + 260, PISO + 6, t);
    const ax = lerp(LX + 500, LX - 170, chega);
    if (ajoelha < 0.5) { anda(AM, ax, t, { vel: 12, dir: -1, o: 1 }); AM.exp = 'preocupado'; AM.boca = 'o'; AM.olhar = [1, 0.4]; }
    else { agacha(AM, LX - 170, PISO - 40, t, 1, 1); AM.flip = -1; AM.exp = 'preocupado'; AM.olhar = [0.8, 0.6]; AM.boca = 'meia'; AM.ik(-1, -10, -100, false);
      if (liga > 0) { AM.ik(1, 84, -286, false); AM.maoD = telefoneMao(1); AM.frente = [false, true]; AM.olhar = [-0.6, 0]; AM.boca = Math.sin(t * 14) > 0 ? 'meia' : 'reta'; } else AM.ik(1, 140, -120, false); }
    if (ajoelha < 0.5) AM.y = lerp(PISO, PISO - 40, chega);
    AM.s = 0.96; AM.draw(c, t);
    deitado(Q, t); Q.exp = 'normal'; Q.boca = 'reta'; Q.olhar = [0.8, -0.6]; if (ajoelha > 0.5) Q.olhar = [1, -0.8]; Q.draw(c, t); } });
});
// ================= a verdade: nenhuma técnica é garantia =================
shot(pal('n9', 5) - 0.05, (st, t, u, a, b) => {   // todo protegido (capacete, plástico-bolha)… e mesmo assim, uma bolha estoura
  const pop = pal('n9', 10), x = 2600 + 120 * Math.min(t - a, pop - a);
  if (t < pop) anda(Q, x, t, { vel: 5 }); else base(Q, x, PISO, t, 0);
  Q.ik(-1, -80, -130, false); Q.ik(1, 80, -130, false);
  Q.boca = t < pop ? 'sorriso' : 'torto'; Q.exp = t < pop ? 'normal' : 'preocupado'; Q.olhar = t < pop ? [0.6, -0.2] : [0, 0]; Q.rostoX = t < pop ? 10 : 0; if (t > pop + 0.6) Q.palp = 0.3;
  cam(st, x + 20, 1330, lerp(1.6, 1.85, u));
  corredor(st, t, { desf: 1.4, extra: c => { Q.draw(c, t); plasticoBolha(c, Q, t); capacete(c, Q);
    for (const sd of [-1, 1]) { const [kx, ky] = Q.toWorld(sd * 20, -50); rrect(c, kx - 22, ky - 26, 44, 46, 12, '#2a2a32', { lw: 4 }); }
    if (t > pop) { const [px, py] = Q.toWorld(60, -200), f = prog(t, pop, pop + 0.3); c.save(); c.globalAlpha = 1 - f; for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU; line(c, [[px + Math.cos(ang) * 16, py + Math.sin(ang) * 16], [px + Math.cos(ang) * (30 + 40 * f), py + Math.sin(ang) * (30 + 40 * f)]], '#ffffff', 5); } c.restore(); } } });
});

// ================= FINAL =================
const FX = 4200, POCA2 = 5000, PLACA = 5260;
const xF = t => FX + 160 * (t - I('n10'));
shot(I('n10') - 0.5, (st, t, u, a, b) => {   // anda devagar, olhando o chão com desconfiança
  const x = xF(t);
  anda(Q, x, t, { vel: 5 }); Q.olhar = [0.4, 1]; Q.palp = 0.45; Q.exp = 'raiva'; Q.boca = 'lado'; Q.headY = 8; Q.lean = 0.06;
  cam(st, x + 120, 1360, lerp(1.6, 1.75, u));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, POCA2, PISO + 6, t); placaMolhado(c, PLACA, PISO + 4, 0.8, t); Q.draw(c, t); } });
});
const ABRACA = pal('n10', 6), PERCEBE = pal('n10', 9) + 0.1;
shot(ABRACA - 0.1, (st, t, u, a, b) => {   // "o chão tentar te abraçar...": a poça cria bracinhos; ele vê a placa
  const x = xF(Math.min(t, PERCEBE));
  if (t < PERCEBE) anda(Q, x, t, { vel: 5 }); else base(Q, x, PISO, t, 0);
  Q.olhar = t < PERCEBE ? [0.4, 1] : [1, -0.2]; Q.palp = t < PERCEBE ? 0.45 : 0; Q.exp = t < PERCEBE ? 'raiva' : 'choque'; Q.boca = t < PERCEBE ? 'lado' : 'o'; Q.olhoTam = t < PERCEBE ? 1 : 1.3;
  const br = easeBack(prog(t, ABRACA, ABRACA + 0.5));
  cam(st, 4990, 1420, lerp(1.3, 1.4, u));
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, POCA2, PISO + 6, t, { braco: br }); placaMolhado(c, PLACA, PISO + 4, 0.8, t, sstep(PERCEBE, PERCEBE + 0.3, t) * 0.7); Q.draw(c, t); } });
});
shot(pal('n10', 10) - 0.05, (st, t, u, a, b) => {   // "pelo menos não facilite": ele muda de caminho, a poça murcha
  const x0 = xF(PERCEBE), k = prog(t, a + 0.3, b);
  if (t < a + 0.3) { base(Q, x0, PISO, t, 0); Q.olhar = [1, -0.2]; Q.boca = 'lado'; Q.palp = 0.35; Q.ik(1, 70, -300 + Math.sin(t * 10) * 10, false); }
  else { anda(Q, x0 - 260 * k, t, { vel: 8, dir: -1 }); Q.boca = 'lado'; Q.palp = 0.3; Q.olhar = [-1, 0]; Q.rostoX = 8; Q.headTilt = 0.08; }
  cam(st, x0 + 230 - 380 * easeInOut(k), 1400, 1.3);
  corredor(st, t, { desf: 1.4, extra: c => { poca(c, POCA2, PISO + 6, t, { braco: lerp(1, 0.55, sstep(a + 0.3, a + 0.8, t)), triste: t > a + 0.4 ? 1 : 0 }); placaMolhado(c, PLACA, PISO + 4, 0.8, t); Q.draw(c, t); } });
});
shot(pal('n10', 14) - 0.1, (st, t, u, a, b) => {   // vitória exagerada: pulo com soco no ar e confete
  const x = xF(PERCEBE) - 300, j = Math.max(0, Math.sin(prog(t, a + 0.1, a + 0.9) * Math.PI));
  base(Q, x, PISO, t, 0); Q.flip = -1; Q.jump = j * 240; Q.exp = 'feliz'; Q.boca = 'aberta'; Q.olhar = [0, -0.4]; Q.rostoX = 0;
  Q.ik(-1, -70, -430, false); Q.ik(1, 70, -430, false);
  if (j > 0.1) Q.pernas = [{ p: [-60, -40], j: [-70, -100] }, { p: [80, -70], j: [60, -130] }];
  if (t > a + 1.0) { Q.ik(-1, -70, -150, true); Q.ik(1, 90, -330 + Math.sin(t * 12) * 20, false); Q.exp = 'feliz'; Q.boca = 'sorriso'; }
  const [hx, hy] = Q.cabeca();
  cam(st, x, lerp(1300, 1260, u), lerp(1.7, 1.45, easeInOut(u)), shake(t, impulse(t, a + 0.9, 0.06, 0.2)), -0.03);
  corredor(st, t, { desf: 1.6, extra: c => { Q.draw(c, t);
    const r = rng(3); for (let i = 0; i < 40; i++) { const v = clamp((t - a - 0.3) / 2.6); if (v <= 0) break; const ang = r() * TAU, sp = 200 + r() * 400; c.save(); c.translate(x + Math.cos(ang) * sp * v, 1100 + Math.sin(ang) * sp * v * 0.6 + v * v * 700); c.rotate(t * 8 + i); rrect(c, -10, -5, 20, 10, 2, ['#f4c430', '#e2473a', '#2f6ad8', '#3ad06a'][i % 4], { stroke: null }); c.restore(); } } });
});

// ---------- luz ----------
const LUZES = {
  corr: { dir: 1, sombra: 0.3, tinta: '#fff4e2', tintaA: 0.12, aro: 'rgba(255,244,220,0.9)', aroA: 0.5, topo: 0.2, proj: { a: 0.3, dx: 0.3, comp: 0.22, blur: 8 } },
  lento: { dir: 1, sombra: 0.36, tinta: '#dce8ff', tintaA: 0.18, aro: 'rgba(200,230,255,0.95)', aroA: 0.8, topo: 0.15, proj: { a: 0.2, dx: 0.3, comp: 0.2, blur: 10 } },
  treino: { dir: -1, sombra: 0.32, tinta: '#ffeccc', tintaA: 0.14, aro: 'rgba(255,230,180,0.95)', aroA: 0.7, topo: 0.18, proj: { a: 0.34, dx: 0.9, comp: 0.28, blur: 7 } },
  diag: { dir: 1, sombra: 0.2, tinta: '#cfeaff', tintaA: 0.1, aro: 'rgba(160,230,255,0.8)', aroA: 0.4, topo: 0.1, proj: { a: 0, dx: 0.5, comp: 0.2, blur: 6 } },
};
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
SH.sort((p, q) => p.a - q.a);
export const CORTES = SH.map(s => s.a);
const lim = [0, LENTO, pal('n2', 2) + 0.1, I('n5') - 0.1, I('n8') - 0.1, I('n10') - 0.5, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
