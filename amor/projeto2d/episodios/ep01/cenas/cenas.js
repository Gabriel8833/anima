// UMA VIDA INTEIRA — romântico, nostálgico: Teo e Lia da infância à velhice (cortes sincronizados com a narração)
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, star5, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/amor.js';
import { teoV, liaV } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const { E, B, LG, MU, PS, LS, DO } = A, SL = E.SL, VR = A.VR, CL = A.CL;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, F = n => L[n].fim;
const pal = (n, i) => tempoPalavra(L[n], i);
const W = 1080, H = 1920, DUR = T.duracao, CHAO = 1700, GY = 1560;

// ---------- elenco: as mesmas duas pessoas em quatro idades ----------
const TK = teoV('kid'), LK = liaV('kid'), TT = teoV('teen'), LT = liaV('teen'), TA = teoV('adulto'), LA = liaV('adulto'), TV = teoV('velho'), LV = liaV('velho');
const TODOS = [TK, LK, TT, LT, TA, LA, TV, LV];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.tremor = 0; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.exp = 'normal'; P.boca = 'sorriso'; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.14 ? 1 : 0;
const respira = t => Math.sin(t * 1.3) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const fala = (t, v = 9) => ['meia', 'sorriso', 'aberta', 'reta', 'meia', 'aberta'][Math.floor(t * v) % 6];
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = respira(t + o); Q.olhar = [0, 0]; return Q; }
function anda(Q, t, vel = 6) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.18, 0.3, 0.15 - sw * 0.18, 0.3); return Q; }
function corre(Q, t, vel = 15) { Q.walk = t * vel; const s = Math.sin(Q.walk); Q.bracos(0.9 + s * 0.7, 1.4, 0.9 - s * 0.7, 1.4); Q.jump = Math.abs(s) * 16; Q.lean = 0.12; return Q; }
function sentado(Q, x, yA, pes) { Q.x = x; Q.y = yA + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
function cabecaReal(Q) { const kc = Q.d.cab || 1, [px, py] = Q.toWorld(0, -300 + 65 + Q.headY), a = Q.lean + Q.headTilt, d = 65 * kc * Q.s * Q.flip; return [px + Math.sin(a) * d, py - Math.cos(a) * d]; }
const meio = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function vinheta(st, a) { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 420, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,8,0,1)'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
// passagem do tempo: clarão quente com vazamento de luz
function vazaLuz(st, k, lado = 1) { if (k <= 0.01) return; st.camada(0, c => { c.save(); c.globalCompositeOperation = 'screen'; const x = lado > 0 ? W * 0.85 : W * 0.15, g = c.createRadialGradient(x, 500, 0, x, 500, 1300); g.addColorStop(0, `rgba(255,200,120,${0.95 * k})`); g.addColorStop(0.5, `rgba(255,140,80,${0.5 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
const lembra = (st, t, a = 1) => DO.lembranca(st, t, a);
function abracoLado(c, F, M, t, aperta = 1) { M.semBracos = true; F.ik(1, 150, -210); F.ik(-1, -58, -90); F.draw(c, t); M.draw(c, t); M.semBracos = false; M.ik(-1, -150 - 10 * aperta, -200 + Math.sin(t * 2) * 4, true); M.ik(1, -105, -150); M.frente = [true, true]; M.drawArms(c, t); }
function lagrima(c, x, y, k) { if (k <= 0) return; const yy = y + k * 70; shape(c, cc => { cc.moveTo(x, yy - 14); cc.quadraticCurveTo(x + 9, yy + 4, x, yy + 9); cc.quadraticCurveTo(x - 9, yy + 4, x, yy - 14); }, 'rgba(180,220,255,0.9)', { lw: 3 }); line(c, [[x, y - 6], [x, yy - 10]], 'rgba(200,230,255,0.45)', 4); }
function brilhos(c, x, y, t, a = 1, r = 120, n = 6) { if (a <= 0.01) return; for (let k = 0; k < n; k++) sparkle(c, x + Math.cos(t * 1.3 + k * 1.05) * r, y + Math.sin(t * 1.7 + k * 1.3) * r * 0.6, 10 + 6 * Math.sin(t * 3 + k), '#fff2c0', a); }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'sol') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — duas crianças no pôr do sol =================
const xL = t => -60 + t * 330, xT = t => xL(t) - 230 + Math.sin(t * 3) * 18;
function correndo(c, t) {
  base(TK, xT(t), CHAO, t, 2); corre(TK, t, 15); TK.olhar = [1, -0.1]; TK.rostoX = 10; TK.boca = 'aberta'; TK.ik(1, 160, -250, true); TK.vento = 1; TK.draw(c, t);
  base(LK, xL(t), CHAO, t, 1); corre(LK, t + 0.3, 15); LK.olhar = [-1, 0]; LK.rostoX = -12; LK.exp = 'feliz'; LK.boca = 'aberta'; LK.vento = 1; LK.headTilt = -0.1; LK.draw(c, t);
}
shot(0, (st, t, u) => {   // a menina corre na frente, o menino tenta alcançar
  cam(st, xL(t) - 90, lerp(1470, 1450, u), lerp(1.3, 1.4, u));
  B.rua(st, t, { hora: 0, tenis: false, extra: c => correndo(c, t) });
  vinheta(st, 0.25);
}, 'sol');
shot(2.0, (st, t, u) => {   // de perto, câmera acompanhando: ela olha para trás rindo
  cam(st, xL(t) - 120, 1520, 2.4, Math.sin(t * 2) * 0.01);
  B.rua(st, t, { hora: 0, tenis: false, desf: 2, extra: c => correndo(c, t) });
  vinheta(st, 0.3);
}, 'sol');
const QUEDA = 3.6 + 0.75;
shot(3.6, (st, t, u, a) => {   // caem na grama e começam a rir
  const kL = easeIn(prog(t, QUEDA, QUEDA + 0.4)), kT = easeIn(prog(t, QUEDA + 0.15, QUEDA + 0.55)), x0 = lerp(-120, 420, prog(t, a, QUEDA)) + 40 * kL;
  cam(st, 470, lerp(1420, 1460, u), lerp(1.6, 1.8, u), 0, shake(t, 0.5 * impulse(t, QUEDA + 0.45, 1, 0.25)));
  LG.praca(st, t, { sol: 0.25 });
  st.mundo(c => {
    const xt = lerp(-330, 300, prog(t, a, QUEDA + 0.15)) + 40 * kT;
    for (const [P, x, k, o, y] of [[LK, x0, kL, 1, GY], [TK, xt, kT, 2, GY + 50]]) {
      base(P, x, y - 50 * P.s * k, t, o); if (k < 1) corre(P, t + o, 15 * (1 - k)); P.lean = lerp(0.12, -Math.PI / 2 + 0.08, k); P.semSombra = k > 0.5;
      P.exp = 'feliz'; P.boca = 'aberta'; P.vento = 1; if (k >= 1) { P.headY = Math.sin(t * 18 + o) * 5; P.bracos(1.6, 0.4, 1.6, 0.4); }
      P.draw(c, t);
    }
    for (let i = 0; i < 10; i++) { const k = prog(t, QUEDA + 0.4, QUEDA + 1.3), aa = i / 10 * Math.PI; if (k > 0 && k < 1) line(c, [[430 + Math.cos(aa) * 160 * k, GY - Math.sin(aa) * 120 * k], [436 + Math.cos(aa) * 160 * k, GY - 22 - Math.sin(aa) * 120 * k]], '#7aa860', 6); }
  });
  vinheta(st, 0.25);
}, 'sol');
// vista de cima: os dois deitados na grama, rindo (a câmera gira e deixa os rostos de pé)
function gramaTopo(c, t) { vgrad(c, -1500, -1500, 4000, 4000, [[0, '#8ab060'], [1, '#6a9a4a']]); const r = rng(3); for (let i = 0; i < 260; i++) { const x = -600 + r() * 2200, y = 300 + r() * 1500, sw = Math.sin(t * 1.5 + i) * 4; line(c, [[x, y], [x + 8 + sw, y - 26]], i % 2 ? '#a8c870' : '#5a8a3a', 5); } for (let i = 0; i < 40; i++) { const x = -400 + r() * 1900, y = 400 + r() * 1300; for (let k = 0; k < 5; k++) circle(c, x + Math.cos(k * 1.26) * 9, y + Math.sin(k * 1.26) * 9, 6, i % 3 ? '#ffffff' : '#f6cf4a', { stroke: null }); circle(c, x, y, 5, '#e8a040', { stroke: null }); } glow(c, 900, 600, 900, '#ffc070', 0.35); }
shot(5.4, (st, t, u, a) => {
  const [hx, hy] = [430, 1070], ol = sstep(a + 1.3, a + 1.6, t);
  cam(st, hx, hy, lerp(2.5, 2.9, easeOut(u)), Math.PI / 2 + Math.sin(t * 0.5) * 0.03);
  st.mundo(c => { gramaTopo(c, t);
    for (const [P, y, o, side] of [[LK, 990, 1, -1], [TK, 1160, 2, 1]]) { base(P, 600, y, t, o); P.lean = -Math.PI / 2; P.semSombra = true; P.exp = ol > 0.5 ? 'normal' : 'feliz'; P.boca = ol > 0.5 ? 'sorriso' : 'aberta'; P.headY = (1 - ol) * Math.sin(t * 16 + o) * 6; P.bracos(1.4, 0.3, 1.4, 0.3); P.olhar = [side * ol, 0]; P.rostoX = side * 10 * ol; P.blush = 0.3 + 0.3 * ol; P.draw(c, t); }
    for (let i = 0; i < 6; i++) { const k = (t * 0.2 + i / 6) % 1; ellipse(c, 300 + i * 70 + Math.sin(t + i) * 40, 700 + k * 800, 8, 5, '#ffe0f0', { stroke: null, alpha: 1 - k }, t + i); }
  });
  vinheta(st, 0.3);
}, 'sol');

// ================= CENA 2 — crescendo juntos =================
shot(I('n2') - 0.15, (st, t, u, a) => {   // o primeiro "oi": ela estende a mão, ele aceita, tímido
  const k = easeOut(prog(t, a + 0.3, a + 0.8)), seg = sstep(a + 0.9, a + 1.3, t), mx = 560, my = GY - 150;
  cam(st, 560, lerp(GY - 230, GY - 245, u), lerp(2.3, 2.6, u));
  LG.praca(st, t, { sol: 0.25 });
  st.mundo(c => {
    base(TK, 650, GY, t, 2); TK.flip = -1; TK.olhar = [-0.6, 0.5 * (1 - seg)]; TK.rostoX = -8; TK.blush = 0.5; TK.boca = seg > 0.5 ? 'sorriso' : 'reta'; TK.ik(-1, -30, -150); if (seg > 0) maoEm(TK, 1, lerp(620, mx + 6, seg), lerp(GY - 110, my, seg), true); else TK.ik(1, -40, -160, true); TK.draw(c, t);
    base(LK, 470, GY, t, 1); LK.olhar = [1, -0.1]; LK.rostoX = 10; LK.boca = 'sorriso'; LK.exp = 'normal'; LK.blush = 0.35; LK.headTilt = 0.08; maoEm(LK, 1, lerp(500, mx, k), lerp(GY - 110, my, k), true); LK.draw(c, t);
    if (seg > 0.9) brilhos(c, mx, my - 30, t, 0.8, 70, 4);
  });
  vinheta(st, 0.25);
}, 'sol');
shot(I('n3') - 0.05, (st, t, u, a) => {   // a caminho da escola, de mochila
  const x = 300 + (t - a) * 170;
  cam(st, x + 80, 1500, 1.9);
  E.ruaArvores(st, t, { extra: c => {
    base(TK, x - 40, CHAO + 10, t, 2); anda(TK, t, 7); TK.olhar = [1, 0]; TK.rostoX = 10; TK.boca = fala(t, 8); TK.ik(-1, -40, -220); A.mochila(c, TK, '#e2473a'); TK.draw(c, t);
    base(LK, x + 150, CHAO, t, 1); anda(LK, t + 0.4, 7); LK.olhar = [-1, 0]; LK.rostoX = -10; LK.exp = 'feliz'; LK.boca = 'aberta'; LK.ik(1, 40, -220); A.mochila(c, LK, '#7a5ac8'); LK.draw(c, t);
  } });
}, 'dia');
shot(pal('n3', 2) - 0.05, (st, t, u, a) => {   // dividindo o lanche no banco da janela
  const parte = sstep(a + 0.35, a + 0.6, t), da = sstep(a + 0.6, a + 1.0, t);
  cam(st, 420, SL.banco - 210, lerp(2.3, 2.5, u));
  E.salaEla(st, t, { sol: 1, extra: c => {
    base(TK, 0, 0, t, 2); sentado(TK, 540, SL.banco - 26, CHAO + 30 - (SL.banco - 26)); TK.flip = -1; TK.olhar = [-1, 0.2]; TK.rostoX = -8; TK.boca = da > 0.5 ? 'aberta' : 'o'; TK.exp = da > 0.8 ? 'feliz' : 'normal';
    if (da > 0) { maoEm(TK, 1, lerp(500, 440, da), SL.banco - 160, true); if (da > 0.9) TK.maoD = A.biscoitoMao(1); } TK.draw(c, t);
    base(LK, 0, 0, t, 1); sentado(LK, 330, SL.banco - 26, CHAO + 30 - (SL.banco - 26)); LK.olhar = [1, 0.2]; LK.rostoX = 8; LK.boca = 'sorriso';
    maoEm(LK, 1, lerp(370, 440, da), SL.banco - 150 - 20 * parte, true); LK.maoD = da < 0.9 ? A.biscoitoMao(parte > 0.5 ? 1 : 0) : null; maoEm(LK, -1, 360, SL.banco - 130, true); LK.maoE = parte > 0.5 ? A.biscoitoMao(1) : null; LK.draw(c, t);
  } });
}, 'casa');
shot(pal('n3', 6) - 0.05, (st, t, u, a) => {   // adolescentes estudando: ele cochila, ela cutuca e ri
  const cut = sstep(a + 0.9, a + 1.05, t), acorda = impulse(t, a + 1.05, 1, 0.3);
  cam(st, 540, SL.cafe - 260, lerp(1.9, 2.05, u));
  E.cafe(st, t, { extra: c => {
    for (const x of [360, 740]) { rrect(c, x - 90, SL.cafeSeat - 230, 180, 60, 20, '#5a3a2a', { lw: 4 }); for (const s of [-1, 1]) rrect(c, x + s * 80 - 10, SL.cafeSeat - 190, 20, 400, 6, '#5a3a2a', { lw: 4 }); }
    base(TT, 0, 0, t, 2); sentado(TT, 360, SL.cafeSeat, CHAO - SL.cafeSeat); TT.exp = cut > 0.5 ? 'choque' : 'fechado'; TT.boca = cut > 0.5 ? 'o' : 'meia'; TT.headTilt = 0.35 * (1 - cut); TT.headY = 18 * (1 - cut) + Math.sin(t * 2) * 3; TT.jump = acorda * 20; TT.ik(-1, -40, -150, true); TT.ik(1, 50, -150, true); TT.frente = [true, true]; TT.draw(c, t);
    base(LT, 0, 0, t, 1); sentado(LT, 740, SL.cafeSeat, CHAO - SL.cafeSeat); LT.flip = -1; LT.olhar = [-1, 0.3]; LT.rostoX = -10; LT.exp = cut > 0.5 ? 'feliz' : 'normal'; LT.boca = cut > 0.5 ? 'aberta' : 'sorriso';
    const cutX = lerp(600, 450, sstep(a + 0.5, a + 0.95, t)); maoEm(LT, 1, cutX, SL.cafe - 120, true); LT.maoD = (c2, s) => A.lapisMesa(c2, 0, -20, -0.6); maoEm(LT, -1, 700, SL.cafe - 30, true); LT.frente = [true, true]; LT.draw(c, t);
  }, mesa: c => { A.livroAberto(c, 360, SL.cafe - 2, 1); A.livroAberto(c, 740, SL.cafe - 2, 1, '#d8664e'); A.lapisMesa(c, 520, SL.cafe - 8, 0.3); for (let k = 0; k < 3; k++) rrect(c, 560 + k * 6, SL.cafe - 30 - k * 22, 140, 22, 4, ['#5a8ac8', '#e8b040', '#6aa86a'][k], { lw: 3 }); } });
  if (t < a + 0.9) st.mundo(c => { const [hx, hy] = cabecaReal(TT); for (let k = 0; k < 3; k++) { const v = (t * 0.6 + k / 3) % 1; ellipse(c, hx + 60 + v * 60, hy - 60 - v * 90, 10 + v * 12, 7 + v * 8, null, { stroke: `rgba(255,255,255,${1 - v})`, lw: 4 }); } });
  vazaLuz(st, 1 - prog(t, a, a + 0.45), 1);
}, 'casa');
shot(pal('n3', 10) - 0.1, (st, t, u, a) => {   // de bicicleta: ele pedala, ela na garupa
  const bx = 120 + (t - a) * 560, s = 0.95, giro = (t - a) * 14, by = CHAO;
  cam(st, bx + 40, 1450, 1.55, Math.sin(t * 3) * 0.008);
  B.rua(st, t, { hora: 2, tenis: false, desf: 1.5, extra: c => {
    const sx = bx + A.BIKE.selim[0] * s, sy = by + A.BIKE.selim[1] * s;
    base(LT, bx - 150 * s, sy + 40 + 142 * LT.s, t, 1); LT.vento = 1.2; LT.pernas = [perna(-20, -30, 30, -110), perna(20, -40, 50, -120)]; LT.semSombra = true; LT.exp = 'feliz'; LT.boca = 'aberta'; LT.headTilt = 0.1;
    base(TT, sx + 14, sy + 154 * TT.s, t, 2); TT.lean = 0.14; TT.semSombra = true; TT.vento = 1; TT.boca = 'aberta'; TT.exp = 'feliz';
    const [gx, gy] = [bx + A.BIKE.guidao[0] * s, by + A.BIKE.guidao[1] * s];
    maoEm(LT, 1, TT.x - 30, TT.y - 120 * TT.s, true); maoEm(LT, -1, TT.x - 40, TT.y - 110 * TT.s); LT.frente = [true, false]; LT.draw(c, t);
    A.bicicleta(c, bx, by, s, t, { giro, cor: '#d8463a' });
    const pe = sd => { const [px, py] = A.pedalPos(bx, by, s, giro, sd); const lx = (px - TT.x) / TT.s, ly = (py - TT.y) / TT.s; return perna(lx, ly, lx * 0.4 + 70, (ly - 154) * 0.5 - 30); };
    TT.pernas = [pe(-1), pe(1)]; maoEm(TT, 1, gx, gy, true); maoEm(TT, -1, gx - 14, gy + 6); TT.draw(c, t);
    for (let i = 0; i < 6; i++) { const ph = (t * 3 + i * 0.17) % 1; line(c, [[bx - 260 - ph * 300, 1350 + i * 40], [bx - 160 - ph * 300, 1350 + i * 40]], 'rgba(255,240,210,0.5)', 5); }
  } });
  vazaLuz(st, 0.4 + 0.2 * Math.sin(t * 3), -1);
}, 'sol');
const BEIJO = pal('n3', 13) + 0.55;
shot(pal('n3', 13) - 0.1, (st, t, u, a) => {   // o primeiro beijo na estrada dourada
  const k = easeInOut(prog(t, a + 0.15, BEIJO)), bj = sstep(BEIJO - 0.1, BEIJO + 0.1, t);
  base(TT, lerp(420, 476, k), 1560, t, 2); TT.lean = 0.1 * k; TT.headTilt = 0.16 * k; TT.olhar = [1, 0]; TT.rostoX = 12; TT.blush = 0.3 + 0.4 * k; TT.exp = bj > 0.5 ? 'fechado' : 'normal'; TT.boca = 'sorriso';
  base(LT, lerp(676, 616, k), 1560, t, 1); LT.flip = -1; LT.lean = -0.1 * k; LT.headTilt = 0.16 * k; LT.olhar = [-1, -0.1]; LT.rostoX = -12; LT.blush = 0.4 + 0.4 * k; LT.exp = bj > 0.5 ? 'fechado' : 'normal'; LT.boca = 'sorriso'; LT.vento = 0.6;
  const [ha, hb] = [cabecaReal(TT), cabecaReal(LT)], m = meio(ha, hb);
  cam(st, m[0], m[1] + 20, lerp(2.2, 2.7, easeOut(u)), lerp(-0.04, 0.04, u));
  E.porDoSol(st, t, { avanco: 0, vento: 0.7, extra: c => {
    maoEm(TT, 1, lerp(550, 590, k), 1560 - 150 * LT.s, true); TT.ik(-1, -40, -150); TT.draw(c, t);
    maoEm(LT, 1, lerp(550, 510, k), 1560 - 230 * TT.s, true); LT.ik(-1, -40, -150); LT.draw(c, t);
    if (bj > 0) { A.coracaoLuz(c, m[0], m[1] - 140 - (t - BEIJO) * 40, 0.9 + 0.2 * Math.sin(t * 6), 0.7 * bj * (1 - prog(t, BEIJO + 0.8, BEIJO + 1.6))); brilhos(c, m[0], m[1] - 40, t, bj, 150, 7); }
  } });
  vinheta(st, 0.3);
}, 'sol');

// ================= CENA 3 — "aí vocês crescem": o abraço com a câmera girando =================
shot(I('n4') - 0.15, (st, t, u, a) => {
  const ang = lerp(-1, 1, easeInOut(u)), gira = sstep(a, a + 0.6, t);
  base(TA, 500 + ang * 10, 1560, t, 2); TA.olhar = [1, 0]; TA.exp = 'fechado'; TA.boca = 'sorriso'; TA.lean = 0.05; TA.vento = 0.6;
  base(LA, 625 - ang * 10, 1560, t, 1); LA.flip = -1; LA.exp = 'fechado'; LA.boca = 'sorriso'; LA.lean = -0.1; LA.headTilt = -0.12; LA.vento = 1;
  const [ha] = [cabecaReal(LA)];
  cam(st, 560 + ang * 200, ha[1] + 90, lerp(1.9, 2.2, u), ang * 0.05);
  E.porDoSol(st, t, { avanco: ang * 0.3, vento: 1, extra: c => { abracoLado(c, TA, LA, t, 1); brilhos(c, 560, ha[1] - 60, t, 0.7, 200, 8); } });
  chapa(st, '#fff4dc', 0.9 * (1 - prog(t, a, a + 0.5)));
  vinheta(st, 0.3);
}, 'sol');

// ================= CENA 4 — as dificuldades da vida adulta =================
const noite = (st, t, extra, { k = 1, sol = 0.12, abajur = 0.9 } = {}) => { E.salaEla(st, t, { sol, abajur, extra }); A.chuvaJanela(st, t, k); E.tinta(st, '#4a4a88', 0.5 * (1 - sol) / 0.88); E.luz(st, 900, 900, 900, '#ffb870', 0.25 * abajur); };
function mesinha(c, x, y, t, cai = 1) { rrect(c, x - 220, y, 440, 26, 8, '#8a5a3a', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * 190 - 10, y + 26, 20, CHAO - y - 20, 4, '#6a4028', { lw: 4 }); PS.boleto(c, x - 90, y - 6, -0.15, 0.7); PS.boleto(c, x + 10, y - 10, 0.1, 0.7); PS.envelope(c, x + 120, y - 20, 0.5, 1); PS.calculadora(c, x - 170, y - 40, 0.5); if (cai < 1) PS.boleto(c, x + 60, y - 10 - (1 - easeIn(cai)) * 500, 0.3 + cai, 0.7); }
const MX = 1180, MY = CHAO - 170;
shot(I('n5') - 0.1, (st, t, u) => {   // chuva lá fora: ele com as contas na mão, ela preocupada
  cam(st, 960, 1300, lerp(1.4, 1.55, u));
  noite(st, t, c => {
    base(TA, 0, 0, t, 2); sentado(TA, 1010, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); TA.exp = 'preocupado'; TA.boca = 'triste'; TA.olhar = [0.3, 1]; TA.headY = 8; maoEm(TA, -1, 960, SL.assento - 330, true); maoEm(TA, 1, 1100, MY - 30, true); TA.maoD = (c2, s) => PS.boleto(c2, 0, -30, 0.2, 0.6); TA.frente = [true, true]; TA.draw(c, t);
    base(LA, 1330, CHAO, t, 1); LA.flip = -1; LA.exp = 'preocupado'; LA.boca = 'reta'; LA.olhar = [-1, 0.3]; LA.rostoX = -10; LA.ik(1, -60, -180, true); LA.ik(-1, 60, -180, true); LA.frente = [true, true]; LA.draw(c, t);
    mesinha(c, MX, MY, t);
  });
  vinheta(st, 0.4);
}, 'noite');
shot(pal('n5', 2) - 0.25, (st, t, u, a) => {   // a discussão
  const g = Math.sin(t * 7), tom = impulse(t, a + 0.25, 1, 0.3);
  cam(st, 960, 1260, lerp(1.9, 2.05, u), 0, shake(t, 0.15 + tom * 0.4));
  noite(st, t, c => {
    base(TA, 790, CHAO, t, 2); TA.exp = 'raiva'; TA.boca = fala(t, 10); TA.olhar = [1, 0]; TA.rostoX = 12; TA.ik(1, 150 + g * 20, -230, true); TA.ik(-1, -110, -230); TA.frente = [false, true]; TA.lean = 0.05; TA.draw(c, t);
    base(LA, 1140, CHAO, t, 1); LA.flip = -1; LA.exp = 'raiva'; LA.boca = fala(t + 0.4, 10); LA.olhar = [-1, 0]; LA.rostoX = -12; LA.ik(1, 140, -300 + g * 30, true); LA.frente = [false, true]; LA.ik(-1, -60, -150); LA.draw(c, t);
  });
  vinheta(st, 0.45);
}, 'noite');
shot(pal('n5', 3) - 0.05, (st, t, u, a) => {   // problemas financeiros: as contas se acumulam
  const cai = prog(t, a + 0.4, a + 0.75), emp = sstep(a + 0.1, a + 0.6, t);
  cam(st, MX - 10, MY - 40, lerp(3.0, 3.3, u), 0.02);
  noite(st, t, c => { mesinha(c, MX, MY, t, cai); LS.maoClose(c, MX - 210 + emp * 30, MY - 90, 0.5, 0.9, '#fbf7ef', 0); });
  vinheta(st, 0.5);
}, 'noite');
shot(pal('n5', 5) - 0.1, (st, t, u, a) => {   // mudanças: caixas, cansaço
  const x = lerp(1500, 1100, prog(t, a, a + 1.4));
  cam(st, 1080, 1330, lerp(1.45, 1.55, u));
  noite(st, t, c => {
    for (const [cx, cy, s] of [[1420, CHAO + 20, 1], [1440, CHAO - 130, 0.9], [800, CHAO + 30, 1.1]]) A.caixaMudanca(c, cx, cy, s);
    base(LA, 840, CHAO, t, 1); LA.lean = 0.25; LA.exp = 'preocupado'; LA.boca = 'reta'; LA.olhar = [0, 1]; LA.suor = 0.6; maoEm(LA, 1, 880, CHAO - 150, true); maoEm(LA, -1, 770, CHAO - 150, true); LA.frente = [true, true]; LA.draw(c, t);
    base(TA, x, CHAO, t, 2); anda(TA, t, 4); TA.flip = -1; TA.exp = 'preocupado'; TA.boca = 'triste'; TA.suor = 0.8; TA.lean = -0.05;
    TA.ik(1, -10, -200, true); TA.ik(-1, 120, -200, true); TA.frente = [true, true]; TA.draw(c, t); const [bx, by] = TA.toWorld(50, -170); A.caixaMudanca(c, bx, by + 70, 0.9);
  });
  vinheta(st, 0.45);
}, 'noite');
shot(pal('n5', 7) - 0.15, (st, t, u) => {   // o silêncio: cada um num canto do sofá
  cam(st, 1300, 1290, lerp(0.95, 1.05, u));
  noite(st, t, c => {
    base(TA, 0, 0, t, 2); sentado(TA, 1010, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); TA.flip = -1; TA.olhar = [-1, 0.8]; TA.rostoX = -8; TA.exp = 'preocupado'; TA.boca = 'reta'; TA.ik(-1, -50, -150, true); TA.ik(1, 50, -150, true); TA.frente = [true, true]; TA.draw(c, t);
    base(LA, 0, 0, t, 1); sentado(LA, 1760, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); LA.olhar = [1, 0.6]; LA.rostoX = 8; LA.exp = 'preocupado'; LA.boca = 'triste'; LA.ik(-1, -70, -140); LA.ik(1, 70, -140); LA.draw(c, t);
  });
  vinheta(st, 0.5);
}, 'noite');
shot(pal('n5', 12) + 0.1, (st, t, u, a) => {   // close: a lágrima dela
  base(LA, 0, 0, t, 1); sentado(LA, 1760, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); LA.olhar = [0.6, 0.7]; LA.rostoX = 6; LA.exp = 'preocupado'; LA.boca = 'triste'; LA.ik(-1, -70, -140); LA.ik(1, 70, -140);
  const [hx, hy] = cabecaReal(LA);
  cam(st, hx - 30, hy + 40, lerp(3.4, 3.8, u));
  noite(st, t, c => { LA.draw(c, t); lagrima(c, hx + 30 * LA.s, hy + 10, prog(t, a + 0.3, a + 1.2)); }, { k: 1 });
  vinheta(st, 0.55);
}, 'noite');

// ================= CENA 4b — mesmo assim, continuam escolhendo um ao outro =================
const MAO = [1410, SL.assento - 6];
shot(I('n6') - 0.1, (st, t, u, a) => {   // ele estende a mão pelo sofá; ela segura
  const vai = easeInOut(prog(t, a + 0.2, a + 1.2)), vem = easeInOut(prog(t, a + 1.0, a + 1.7));
  cam(st, 1410, lerp(1420, 1390, u), lerp(1.55, 1.8, u));
  noite(st, t, c => {
    base(TA, 0, 0, t, 2); sentado(TA, 1170, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); TA.olhar = [1, 0.3]; TA.rostoX = 10; TA.exp = 'preocupado'; TA.boca = 'reta'; maoEm(TA, 1, lerp(1080, MAO[0] - 10, vai), lerp(SL.assento - 60, MAO[1], vai), true); TA.ik(-1, -50, -150, true); TA.frente = [true, true]; TA.draw(c, t);
    base(LA, 0, 0, t, 1); sentado(LA, lerp(1720, 1640, vem), SL.assento - 16, CHAO + 30 - (SL.assento - 16)); LA.flip = -1; LA.olhar = [-1, 0.4 * (1 - vem)]; LA.rostoX = -10; LA.exp = 'preocupado'; LA.boca = vem > 0.6 ? 'sorriso' : 'triste'; maoEm(LA, 1, lerp(1670, MAO[0] + 14, vem), lerp(SL.assento - 70, MAO[1] - 4, vem), true); LA.ik(-1, -50, -160, true); LA.frente = [true, true]; LA.draw(c, t);
    if (vem > 0.9) { glow(c, MAO[0], MAO[1], 160, '#ffd8a0', 0.6); brilhos(c, MAO[0], MAO[1] - 40, t, sstep(a + 1.6, a + 1.9, t), 70, 4); }
  }, { k: 1 - 0.4 * vem });
  vinheta(st, 0.45);
}, 'noite');
const ABRACA = pal('n6', 8) - 0.2;
shot(pal('n6', 5) - 0.1, (st, t, u, a) => {   // conversam, ela sorri, o abraço; a chuva para e o sol volta
  const ab = easeInOut(prog(t, ABRACA, ABRACA + 0.6)), dia = sstep(ABRACA, F('n6') + 0.3, t);
  base(TA, 0, 0, t, 2); sentado(TA, 1210 + 40 * ab, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); TA.olhar = [1, 0]; TA.rostoX = 10; TA.boca = t < ABRACA ? fala(t, 8) : 'sorriso'; TA.exp = ab > 0.7 ? 'fechado' : 'normal'; TA.headTilt = 0.12 * ab;
  base(LA, 0, 0, t, 1); sentado(LA, 1560 - 90 * ab, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); LA.flip = -1; LA.olhar = [-1, 0]; LA.rostoX = -10; LA.boca = 'sorriso'; LA.exp = ab > 0.6 ? 'fechado' : 'normal'; LA.lean = -0.18 * ab; LA.headTilt = 0.3 * ab; LA.blush = 0.4;
  const [ha, hb] = [cabecaReal(TA), cabecaReal(LA)], m = meio(ha, hb);
  cam(st, m[0], m[1] + 110, lerp(2.0, 2.4, easeInOut(u)));
  noite(st, t, c => {
    if (ab < 0.5) { maoEm(TA, 1, MAO[0] - 10, MAO[1], true); maoEm(LA, 1, MAO[0] + 14, MAO[1] - 4, true); TA.ik(-1, -50, -150, true); LA.ik(-1, -50, -160, true); TA.frente = LA.frente = [true, true]; TA.draw(c, t); LA.draw(c, t); }
    else { LA.semBracos = true; TA.ik(-1, -50, -150, true); maoEm(TA, 1, LA.x + 20, LA.y - 230 * LA.s); TA.draw(c, t); LA.draw(c, t); LA.semBracos = false; maoEm(LA, 1, TA.x + 10, TA.y - 250 * TA.s, true); maoEm(LA, -1, TA.x + 60, TA.y - 180 * TA.s, true); LA.frente = [true, true]; LA.drawArms(c, t); brilhos(c, m[0], m[1] - 80, t, ab, 160, 7); }
  }, { k: 1 - dia, sol: lerp(0.12, 1, dia), abajur: 0.9 * (1 - dia) });
  vinheta(st, 0.4 - 0.15 * dia);
}, 'casa');

// ================= CENA 5 — quem viu você crescer (lembranças) e a vida a dois =================
shot(I('n7') - 0.15, (st, t, u) => {   // ela olha para ele com carinho
  base(LA, 0, 0, t, 1); sentado(LA, 1470, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); LA.flip = -1; LA.olhar = [-1, -0.1]; LA.rostoX = -10; LA.boca = 'sorriso'; LA.blush = 0.45; LA.headTilt = 0.12; LA.ik(1, 70, -140); LA.ik(-1, -70, -140);
  const [hx, hy] = cabecaReal(LA);
  cam(st, hx - 40, hy + 60, lerp(3.3, 3.6, u));
  E.salaEla(st, t, { sol: 1, desf: 2, extra: c => LA.draw(c, t) });
  vinheta(st, 0.3);
}, 'casa');
shot(pal('n7', 3) - 0.15, (st, t, u, a) => {   // lembrança: ele criança, banguela
  base(TK, 540, GY, t, 2); TK.exp = 'feliz'; TK.boca = 'aberta'; TK.banguela = true; TK.ik(1, 150, -260, true); TK.ik(-1, -150, -250, true); TK.headY = Math.sin(t * 14) * 3; TK.vento = 0.5;
  const [hx, hy] = cabecaReal(TK);
  cam(st, hx, hy + 70, lerp(3.3, 3.7, u), Math.sin(t) * 0.02);
  LG.praca(st, t, { sol: 0.25 }); st.mundo(c => TK.draw(c, t));
  lembra(st, t, 1); vazaLuz(st, 1 - prog(t, a, a + 0.5), 1); vinheta(st, 0.35);
}, 'memoria');
function cabTigela(c) { shape(c, cc => { cc.moveTo(-88, 16); cc.quadraticCurveTo(-96, -110, 0, -112); cc.quadraticCurveTo(96, -110, 88, 16); cc.lineTo(88, -14); cc.lineTo(-88, -14); cc.closePath(); }, '#7a4a28', { lw: 5 }); line(c, [[-86, -14], [86, -14]], '#5a3218', 5); for (let x = -70; x <= 70; x += 20) line(c, [[x, -40], [x + 4, -16]], 'rgba(0,0,0,0.12)', 3); }
shot(pal('n7', 7) - 0.15, (st, t, u, a) => {   // lembrança: o corte de cabelo "estranho" da adolescência
  cam(st, 570, 1300, lerp(2.3, 2.5, u));
  E.ruaArvores(st, t, { desf: 2, extra: c => {
    base(TT, 470, CHAO, t, 2); TT.olhar = [0.6, 0]; TT.boca = 'torto'; TT.blush = 0.6; TT.ik(1, 110, -360); TT.headTilt = -0.06; const cf = TT.d.cabeloFrente; TT.d.cabeloFrente = cabTigela; TT.draw(c, t); TT.d.cabeloFrente = cf;
    base(LT, 690, CHAO, t, 1); LT.flip = -1; LT.exp = 'feliz'; LT.boca = 'aberta'; LT.headY = Math.sin(t * 16) * 4; LT.ik(1, 120, -230, true); LT.ik(-1, 40, -160, true); LT.frente = [true, true]; LT.draw(c, t);
  } });
  lembra(st, t, 1); vinheta(st, 0.35);
}, 'memoria');
shot(pal('n7', 11) - 0.1, (st, t, u, a) => {   // lembrança: deitados na grama, cheios de sonhos, apontando as estrelas
  cam(st, 540, lerp(1330, 1300, u), lerp(1.45, 1.55, u));
  A.gramaNoite(st, t, { extra: c => {
    shape(c, cc => { cc.moveTo(-1500, 2600); cc.lineTo(-1500, 1720); cc.quadraticCurveTo(540, 1560, 2500, 1720); cc.lineTo(2500, 2600); cc.closePath(); }, '#2a3a3a', { stroke: null }); const r = rng(4); for (let i = 0; i < 80; i++) { const x = -300 + r() * 1700, y = 1660 + r() * 80; line(c, [[x, y], [x + 4, y - 22]], '#3a5a4a', 4); }
    base(TT, 880, 1640 - 56 * TT.s, t, 2); TT.lean = -Math.PI / 2; TT.semSombra = true; TT.olhar = [0, -1]; TT.boca = 'sorriso'; maoEm(TT, 1, 700, 1260, true); TT.draw(c, t);
    base(LT, 200, 1640 - 56 * LT.s, t, 1); LT.lean = Math.PI / 2; LT.flip = -1; LT.semSombra = true; LT.olhar = [0, -1]; LT.boca = 'sorriso'; LT.blush = 0.4; LT.draw(c, t);
  } });
  lembra(st, t, 0.6); vinheta(st, 0.35);
}, 'estrelas');
const FUMA = pal('n7', 14) - 0.15;
shot(FUMA, (st, t, u, a) => {   // "sem saber nada da vida": a primeira comida queimada, os dois rindo
  const ri = sstep(a + 1.1, a + 1.4, t);
  cam(st, 720, 1290, lerp(1.75, 1.95, u));
  MU.cozinhaCasa(st, t, { fogo: 0, extra: c => {
    A.panela(c, 826, MU.MU.balcao - 4, 0.8, t, 1);
    base(TA, 920, CHAO, t, 2); TA.flip = -1; TA.olhar = [-1, -0.4 * (1 - ri)]; TA.rostoX = -10; TA.exp = ri > 0.5 ? 'feliz' : 'choque'; TA.boca = 'aberta'; TA.ik(1, -80 + Math.sin(t * 22) * 40, -290, true); TA.ik(-1, -30, -170); TA.frente = [false, true]; TA.headY = ri * Math.sin(t * 15) * 5; TA.draw(c, t);
    base(LA, 520, CHAO, t, 1); LA.olhar = [1, 0]; LA.rostoX = 10; LA.exp = ri > 0.3 ? 'feliz' : 'choque'; LA.boca = 'aberta'; LA.ik(1, 40, -150, true); LA.ik(-1, -20, -270, true); LA.frente = [true, true]; LA.headY = ri * Math.sin(t * 16) * 6; LA.draw(c, t);
  } });
  vinheta(st, 0.3);
}, 'cozinha');
shot(I('n8') - 0.1, (st, t, u, a) => {   // dançando na cozinha… e envelhecendo ao lado um do outro
  const g = sstep(a + 0.2, DUR, t) * 0 + sstep(a + 0.2, I('n9') - 0.3, t), gira = Math.cos((t - a) * 2.6), sway = Math.sin(t * 2.6) * 24;
  for (const P of [TA, LA]) { P.reset(); }
  base(TA, 600 + sway, CHAO, t, 2); TA.olhar = [1, -0.1]; TA.rostoX = 10; TA.boca = 'sorriso'; TA.exp = 'feliz'; TA.branco = g; TA.velhice = g * 0.9; TA.lean = Math.sin(t * 2.6) * 0.05;
  base(LA, 760 + sway, CHAO, t, 1); LA.flip = gira > -0.6 ? -1 : 1; LA.olhar = [-1, -0.1]; LA.rostoX = -10; LA.boca = 'aberta'; LA.exp = 'feliz'; LA.vento = 1; LA.branco = g; LA.velhice = g * 0.9; LA.lean = -Math.sin(t * 2.6) * 0.06;
  const m = meio(cabecaReal(TA), cabecaReal(LA));
  cam(st, lerp(640, 720, u) + sway * 0.5, m[1] + 160, lerp(2.0, 2.25, u), lerp(0.04, -0.04, u));
  MU.cozinhaCasa(st, t, { fogo: 1, desf: 1.6, extra: c => {
    const mao = [680 + sway, CHAO - 250 * TA.s];
    maoEm(TA, 1, mao[0], mao[1], true); maoEm(TA, -1, LA.x - 30, LA.y - 170 * LA.s); TA.draw(c, t);
    maoEm(LA, LA.flip < 0 ? 1 : -1, mao[0] + 6, mao[1] - 4, true); maoEm(LA, LA.flip < 0 ? -1 : 1, TA.x + 30, TA.y - 240 * TA.s); LA.draw(c, t);
    brilhos(c, m[0], m[1] - 120, t, 0.6, 220, 8);
  } });
  vinheta(st, 0.3);
}, 'cozinha');

// ================= CENA 6 — velhinhos na varanda, olhando fotografias =================
const fotoCriancas = t => (c, w, h) => { A.fundoFoto(['#f8b070', '#ffe0a8', '#9ab86a'])(c, w, h); c.save(); c.translate(0, h / 2 + 30 * w / 280); c.scale(w / 280, w / 280); rrect(c, -200, -70, 400, 120, 0, '#8ab060', { stroke: null }); for (const [P, x, o] of [[TK, -55, 2], [LK, 55, 1]]) { base(P, x, 0, t, o); P.exp = 'feliz'; P.boca = 'aberta'; P.semSombra = true; P.s = 0.62; P.ik(1, 120, -250, true); P.draw(c, t); } c.restore(); };
const fotoBeijo = t => (c, w, h) => { A.fundoFoto(['#c86a8a', '#f8a868', '#ffd890'])(c, w, h); circle(c, 0, -10, 46, '#fff2c8', { stroke: null }); c.save(); c.translate(0, h / 2 - 10); base(TT, -38, 0, t, 2); TT.s = 0.5; TT.semSombra = true; TT.exp = 'fechado'; TT.headTilt = 0.16; TT.lean = 0.1; TT.draw(c, t); base(LT, 38, 0, t, 1); LT.s = 0.47; LT.flip = -1; LT.semSombra = true; LT.exp = 'fechado'; LT.headTilt = 0.16; LT.lean = -0.1; LT.draw(c, t); c.restore(); };
const fotoCasamento = t => (c, w, h) => { A.fundoFoto(['#f4ead6', '#e8d0b0'])(c, w, h); for (let i = 0; i < 8; i++) circle(c, -110 + i * 32, -110 + (i % 2) * 20, 10, ['#f08a8a', '#ffffff', '#f6cf4a'][i % 3], { stroke: null }); c.save(); c.translate(0, h / 2 - 10); base(TA, -40, 0, t, 2); TA.s = 0.45; TA.semSombra = true; TA.exp = 'feliz'; TA.draw(c, t); base(LA, 40, 0, t, 1); LA.s = 0.42; LA.flip = -1; LA.semSombra = true; LA.exp = 'feliz'; LA.boca = 'aberta'; LA.draw(c, t); c.restore(); };
const XTV = 400, XLV = 700;
function velhinhos(t, { tomb = 0 } = {}) {
  base(TV, 0, 0, t, 2); sentado(TV, XTV, VR.banco - 20, VR.chao + 10 - (VR.banco - 20)); TV.olhar = [0.4, 0.7]; TV.rostoX = 6; TV.boca = 'sorriso'; TV.headTilt = 0.05;
  base(LV, 0, 0, t, 1); sentado(LV, XLV, VR.banco - 20, VR.chao + 10 - (VR.banco - 20)); LV.olhar = [-0.4, 0.7]; LV.rostoX = -6; LV.boca = 'sorriso'; LV.lean = -0.12 * tomb; LV.headTilt = -0.3 * tomb; LV.x -= 30 * tomb;
}
const ALB = [550, VR.banco - 90];
shot(I('n9') - 0.15, (st, t, u, a) => {   // a varanda no fim de tarde
  velhinhos(t);
  cam(st, 550, lerp(1330, 1300, u), lerp(1.2, 1.45, easeInOut(u)));
  A.varanda(st, t, { extra: c => { maoEm(TV, 1, ALB[0] - 110, ALB[1] + 10, true); maoEm(TV, -1, XTV - 60, VR.banco - 80); TV.frente = [false, true]; TV.draw(c, t); maoEm(LV, 1, ALB[0] + 110, ALB[1] + 10, true); maoEm(LV, -1, XLV + 60, VR.banco - 80); LV.frente = [false, true]; LV.draw(c, t); A.album(c, ALB[0], ALB[1], 0.32, t, [fotoCriancas(t), fotoBeijo(t)]); TV.drawArms(c, t); LV.drawArms(c, t); } });
  vazaLuz(st, 1 - prog(t, a, a + 0.6), 1); vinheta(st, 0.3);
}, 'sol');
shot(pal('n9', 9) - 0.1, (st, t, u, a) => {   // o álbum: as fotos de uma vida, a página virando
  const vira = prog(t, a + 0.7, a + 1.2), fotos = vira < 0.5 ? [fotoCriancas(t), fotoBeijo(t)] : [fotoCasamento(t), fotoCriancas(t)];
  velhinhos(t);
  cam(st, ALB[0], ALB[1] - 10, lerp(2.9, 3.2, u), -0.03);
  A.varanda(st, t, { desf: 2, extra: c => { A.album(c, ALB[0], ALB[1], 0.32, t, fotos, { vira }); LS.maoClose(c, ALB[0] + 150 - vira * 230, ALB[1] + 70 - Math.sin(vira * Math.PI) * 40, 0.32, -0.5, '#fbf7ef', 1); LS.maoClose(c, ALB[0] - 150, ALB[1] + 80, 0.32, 0.4, '#fbf7ef', 1); } });
  vinheta(st, 0.4);
}, 'sol');
shot(pal('n9', 13) - 0.1, (st, t, u, a) => {   // rostos sorrindo; ela encosta a cabeça no ombro dele
  const tomb = easeInOut(prog(t, a + 0.3, a + 1.4));
  velhinhos(t, { tomb }); TV.olhar = [0.8, 0.2 * (1 - tomb)]; TV.rostoX = 10; LV.exp = tomb > 0.6 ? 'fechado' : 'normal'; TV.exp = 'normal'; TV.blush = 0.3; LV.blush = 0.35;
  const m = meio(cabecaReal(TV), cabecaReal(LV));
  cam(st, m[0], m[1] + 90, lerp(2.3, 3.0, easeInOut(u)));
  A.varanda(st, t, { desf: 1.8, extra: c => { maoEm(TV, 1, ALB[0] - 60, VR.banco - 60, true); maoEm(LV, 1, ALB[0] + 60, VR.banco - 60, true); TV.ik(-1, -60, -150); LV.ik(-1, -60, -150); TV.draw(c, t); LV.draw(c, t); brilhos(c, m[0], m[1] - 90, t, tomb, 160, 6); } });
  vinheta(st, 0.3);
}, 'sol');

// ================= CENA 7 — o banco diante do pôr do sol: a câmera se afasta =================
const XB1 = 470, XB2 = 620, MAOB = [545, CL.banco - 40];
function noBanco(t, costas = true) {
  base(TV, 0, 0, t, 2); sentado(TV, XB1, CL.banco - 16, CL.chao + 10 - (CL.banco - 16)); TV.costas = costas;
  base(LV, 0, 0, t, 1); sentado(LV, XB2, CL.banco - 16, CL.chao + 10 - (CL.banco - 16)); LV.costas = costas;
  if (costas) { LV.headTilt = -0.28; LV.lean = -0.08; LV.x -= 14; maoEm(TV, -1, MAOB[0], MAOB[1]); maoEm(LV, 1, MAOB[0] + 4, MAOB[1] - 2); TV.ik(1, 60, -150); LV.ik(-1, -60, -150); }
}
function maosDadas(c, x, y, t) {
  LS.maoClose(c, x - 40, y + 20, 0.9, 1.25, '#fbf7ef', 1);
  LS.maoClose(c, x + 40, y - 10, 0.9, -1.35, '#f8f2e8', 1);
  circle(c, x + 8, y - 30, 10, null, { stroke: '#e8c040', lw: 6 }); glow(c, x + 8, y - 30, 40, '#ffe080', 0.6 + 0.3 * Math.sin(t * 3));
}
shot(I('n10') - 0.15, (st, t, u, a) => {   // as mãos enrugadas entrelaçadas, banhadas de dourado
  cam(st, 540, CL.banco - 60, lerp(3.0, 3.3, u), 0.04);
  A.colinaSol(st, t, { desf: 3, extra: c => { maosDadas(c, 540, CL.banco - 60, t); } });
  vazaLuz(st, 1 - prog(t, a, a + 0.6), -1); vinheta(st, 0.35);
}, 'sol');
shot(pal('n10', 5) - 0.1, (st, t, u) => {   // de costas, sentados, de mãos dadas diante do sol enorme
  noBanco(t, true);
  cam(st, 545, lerp(1280, 1260, u), lerp(1.7, 1.85, u), Math.sin(t * 0.4) * 0.01);
  A.colinaSol(st, t, { extra: c => { TV.draw(c, t); LV.draw(c, t); } });
  vinheta(st, 0.3);
}, 'contraluz');
shot(I('n11') - 0.1, (st, t, u, a) => {   // contraplano: ela olha para ele, ele sorri de volta
  noBanco(t, false); const ol = sstep(a + 0.5, a + 1.0, t);
  TV.olhar = [ol, 0]; TV.rostoX = 10 * ol; TV.boca = 'sorriso'; TV.blush = 0.25; LV.olhar = [-1, -0.1]; LV.rostoX = -10; LV.boca = 'sorriso'; LV.blush = 0.3; LV.headTilt = 0.1; TV.ik(-1, -70, -140); LV.ik(1, 70, -140); maoEm(TV, 1, MAOB[0] - 4, MAOB[1] + 20); maoEm(LV, -1, MAOB[0] + 4, MAOB[1] + 18);
  const m = meio(cabecaReal(TV), cabecaReal(LV));
  cam(st, m[0], m[1] + 100, lerp(2.5, 2.8, u));
  A.colinaSol(st, t, { desf: 4, extra: c => { TV.draw(c, t); LV.draw(c, t); brilhos(c, m[0], m[1] - 100, t, ol, 180, 6); } });
  vinheta(st, 0.3);
}, 'sol');
const AFASTA = pal('n11', 4) - 0.1, FOTO = pal('n12', 8);
shot(AFASTA, (st, t, u, a) => {   // a câmera se afasta devagar: os dois pequenos diante da paisagem imensa
  noBanco(t, true);
  const k = easeInOut(prog(t, a, FOTO + 1.5)), z = Math.exp(lerp(Math.log(1.75), Math.log(0.3), k));
  cam(st, 545, lerp(1270, 1150, k), z);
  A.colinaSol(st, t, { desce: k, extra: c => { TV.draw(c, t); LV.draw(c, t); } });
  // a fotografia deles crianças aparece por um instante
  const fa = sstep(FOTO, FOTO + 0.8, t) * (1 - sstep(DUR - 1.6, DUR - 0.9, t));
  if (fa > 0) st.camada(0, c => { c.save(); c.globalAlpha = fa; c.translate(540, 860 + (1 - fa) * 40); c.scale(lerp(0.94, 1, fa), lerp(0.94, 1, fa)); glow(c, 0, 0, 520, '#ffe0a0', 0.5); A.fotoMold(c, 0, 0, 560, 600, -0.05, fotoCriancas(t * 0.5), { sepia: 0.22, borda: 28 }); c.restore(); });
  vinheta(st, 0.3 + 0.2 * k);
  chapa(st, '#000000', sstep(DUR - 1.1, DUR - 0.1, t));
}, 'contraluz');

// ---------- luz e grade ----------
const LUZES = {
  sol: { dir: 1, sombra: 0.28, tinta: '#ffc890', tintaA: 0.18, aro: 'rgba(255,200,130,1)', aroA: 0.9, topo: 0.22, proj: { a: 0.3, dx: -0.6, comp: 0.3, blur: 9 } },
  contraluz: { dir: 1, sombra: 0.42, tinta: '#ffb070', tintaA: 0.26, aro: 'rgba(255,190,110,1)', aroA: 1, topo: 0.35, proj: { a: 0.3, dx: 0, comp: 0.4, blur: 10 } },
  dia: { dir: 1, sombra: 0.26, tinta: '#ffe8c8', tintaA: 0.12, aro: 'rgba(255,236,200,0.95)', aroA: 0.7, topo: 0.25, proj: { a: 0.3, dx: -0.5, comp: 0.28, blur: 8 } },
  casa: { dir: -1, sombra: 0.28, tinta: '#ffd8a8', tintaA: 0.16, aro: 'rgba(255,214,160,1)', aroA: 0.85, topo: 0.25, proj: { a: 0.3, dx: 0.4, comp: 0.24, blur: 8 } },
  noite: { dir: -1, sombra: 0.4, tinta: '#8a90c8', tintaA: 0.2, aro: 'rgba(255,200,140,1)', aroA: 0.75, topo: 0.1, proj: { a: 0.25, dx: 0.4, comp: 0.26, blur: 10 } },
  cozinha: { dir: 1, sombra: 0.3, tinta: '#ffd8a8', tintaA: 0.16, aro: 'rgba(255,214,160,1)', aroA: 0.85, topo: 0.25, proj: { a: 0.3, dx: -0.4, comp: 0.24, blur: 8 } },
  memoria: { dir: 1, sombra: 0.24, tinta: '#ffc890', tintaA: 0.22, aro: 'rgba(255,214,160,1)', aroA: 0.9, topo: 0.25, proj: { a: 0.25, dx: -0.5, comp: 0.26, blur: 9 } },
  estrelas: { dir: 1, sombra: 0.4, tinta: '#8aa0e8', tintaA: 0.22, aro: 'rgba(190,210,255,1)', aroA: 0.9, topo: 0.15, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
};
const GR = {
  sol: { bloom: 0.42, quente: 0.2, frio: 0, contraste: 0.1, poeira: 0.35 },
  contraluz: { bloom: 0.5, quente: 0.24, frio: 0, contraste: 0.12, poeira: 0.35 },
  dia: { bloom: 0.34, quente: 0.14, frio: 0, contraste: 0.1, poeira: 0.3 },
  casa: { bloom: 0.38, quente: 0.18, frio: 0, contraste: 0.1, poeira: 0.3 },
  noite: { bloom: 0.36, quente: 0, frio: 0.18, contraste: 0.18, poeira: 0.1 },
  cozinha: { bloom: 0.4, quente: 0.2, frio: 0, contraste: 0.1, poeira: 0.25 },
  memoria: { bloom: 0.5, quente: 0.24, frio: 0, contraste: 0.06, poeira: 0.45 },
  estrelas: { bloom: 0.5, quente: 0.04, frio: 0.12, contraste: 0.14, poeira: 0.1 },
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
const lim = [0, I('n2') - 0.15, I('n4') - 0.15, I('n5') - 0.1, I('n7') - 0.15, I('n9') - 0.15, I('n10') - 0.15, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
