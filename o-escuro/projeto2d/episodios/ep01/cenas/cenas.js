// POR QUE CORREMOS QUANDO APAGAMOS A LUZ? — comédia (60 s exatos). Planos sincronizados fala a fala com tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeIn, easeBack, TAU, shake, impulse, mix, rng } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, limb, glow, vgrad, poly, shape, cloud } from '../../../motor/desenho.js';
import { telaDe, interruptor, corredor, corredorFundo, chaoMadeira, rodaPernas, poeira, linhasVelocidade, pista, faixaChegada, tiroLargada, cadeiraRoupas, sombraMonstro,
  salaCerebro, mesaControle, botaoAlerta, olhosEscuro, noitePre, lanca, quarto, cama, mochila, sombraMochila, casulo, copoAgua, gotasSuor, linhasSusto, COR, QUARTO, SALA, CHAO, portaCasa } from '../../../cenarios/escuro.js';
import { rapazE, ancestralE, criancaE, vovoE, operadorE, calmoE } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L['n' + n].inicio, E = n => L['n' + n].fim;
function pal(n, i0) { const f = L['n' + n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const P = rapazE(), A = ancestralE(), K = criancaE(), V = vovoE(), C = calmoE(), OP = [0, 1, 2, 3].map(operadorE);
const TODOS = [P, A, K, V, C, ...OP];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; Q.walk = null; Q.mareja = 0; Q.suor = 0; Q.pupila = 1; Q.headTilt = 0; Q.rostoX = 0; Q.squash = 0; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.6, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 3.6, o); Q.headY = Math.sin(t * 1.6 + o) * 2.5; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
function anda(Q, t, dir = 1, vel = 5) { Q.flip = dir; Q.walk = t * vel; const s = Math.sin(t * vel); Q.ik(-1, -50 + s * 30, -100); Q.ik(1, 50 - s * 30, -100); }
// corrida desesperada: pernas em roda, tronco inclinado, braços girando
function corre(Q, t, dir = 1, { turbo = 1, olhaTras = 0 } = {}) {
  Q.flip = dir; Q.lean = -0.2; Q.walk = t * 26; Q.semPernas = turbo > 0.5;
  const s = Math.sin(t * 26); Q.ik(-1, -120 + s * 90, -230 - Math.abs(s) * 60, false); Q.ik(1, 120 - s * 90, -230 - Math.abs(s) * 60, false);
  Q.exp = 'medo'; Q.boca = 'grito'; Q.olhoTam = 1.45; Q.pupila = 0.4; Q.suor = 1; Q.headY = Math.sin(t * 26) * 5;
  if (olhaTras) { Q.rostoX = -24; Q.olhar = [-1, 0]; Q.headTilt = 0.1; }
}
function desenhaCorre(c, Q, t, turbo = 1) { if (turbo > 0.5) rodaPernas(c, Q, t, 1); Q.draw(c, t); poeira(c, Q.x - Q.flip * 60, Q.y - 20, t, turbo, -Q.flip, Q.s); gotasSuor(c, ...Q.cabeca(), t, 0.8, Q.s); }
// mão grande (close no interruptor)
function maoGrande(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); limb(c, [[0, 360], [0, 60]], 74, '#fbf7ef'); rrect(c, -64, 300, 128, 120, 20, '#e0a43a', { lw: 6 }); ellipse(c, 0, 0, 56, 62, '#fbf7ef', { lw: 6 }); ellipse(c, -56, 10, 18, 34, '#fbf7ef', { lw: 5 }, -0.5); rrect(c, -14, -130, 30, 110, 14, '#fbf7ef', { lw: 5 }); for (let k = 0; k < 3; k++) ellipse(c, 10 + k * 18, -54, 11, 20, '#fbf7ef', { lw: 4 }); c.restore(); }
function fundoEscuro(st, cor0 = '#0c1226', cor1 = '#05070e') { st.mundo(c => vgrad(c, -2000, -2000, 5000, 6000, [[0, cor0], [1, cor1]])); }
function closeRosto(st, Q, t, z, { dy = 40, cor = '#7a9ad8', fundo = ['#0c1226', '#05070e'], shk = [0, 0] } = {}) {
  const [hx, hy] = Q.cabeca(); cam(st, hx, hy + dy, z, 0, shk);
  st.mundo(c => { vgrad(c, hx - 1200, hy - 1600, 2400, 3400, [[0, fundo[0]], [1, fundo[1]]]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 140, hy - 60, 520, cor, 0.35); c.restore(); Q.draw(c, t); });
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzCfg = 'casa') => SH.push({ a, fn, luzCfg });
const SW = pal(1, 5) - 0.15;   // "apaga a luz" (fala 1)

// ============ CENA 1 — 0:00–0:12 ============
shot(0, (st, t, u, a, b) => {   // caminha tranquilo pelo corredor iluminado, assobiando
  const x = lerp(-260, 420, prog(t, a, b)); base(P, x, 1730, t, 1); anda(P, t, 1, 4); P.boca = 'bico'; P.palp = 0.35; P.olhar = [0.4, -0.3]; P.headTilt = Math.sin(t * 2) * 0.06;
  P.ik(-1, -40, -150); P.frente = [true, false];
  cam(st, x + 90, 1360, 1.45, 0);
  corredor(st, t, { esc: 0, extra: c => { P.draw(c, t); for (let i = 0; i < 3; i++) { const v = (t * 0.8 + i / 3) % 1; const [hx, hy] = P.cabeca(); c.save(); c.globalAlpha = 1 - v; c.translate(hx + 90 + v * 80, hy - 40 - v * 120); c.rotate(0.3); circle(c, 0, 0, 10, '#2a2a34', { stroke: null }); line(c, [[10, 0], [10, -40]], '#2a2a34', 5); c.restore(); } } });
});
shot(SW, (st, t, u, a, b) => {   // close: o dedo apaga o interruptor
  const k = easeOut(prog(t, a, a + 0.3)), on = t < a + 0.32;
  cam(st, COR.inter, 1080, 2.6, 0, on ? [0, 0] : shake(t, impulse(t, a + 0.32, 0.5, 0.2)));
  st.mundo(c => { corredorFundo(c, t, { esc: on ? 0 : 1 }); maoGrande(c, COR.inter + 30, lerp(1300, 1080, k) + (on ? 0 : 30), 0.75, 0.05); });
}, t => t < SW + 0.32 ? 'casa' : 'escuro');
shot(pal(1, 7) + 0.1, (st, t, u, a, b) => {   // olhos arregalam, pupilas encolhem
  base(P, 540, 1730, t, 1); P.piscar = 0; const k = sstep(a, a + 0.25, t);
  P.exp = k > 0.5 ? 'choque' : 'normal'; P.olhoTam = lerp(1, 1.6, k); P.pupila = lerp(1, 0.32, k); P.boca = k > 0.5 ? 'o' : 'reta'; P.headY = -10 * k;
  closeRosto(st, P, t, lerp(2.4, 3.2, easeOut(k)), { shk: shake(t, 0.15 * k) });
  st.mundo(c => { const [hx, hy] = P.cabeca(); linhasSusto(c, hx, hy - 20, 1, t, k); });
}, 'escuro');
shot(pal(1, 9) - 0.1, (st, t, u, a, b) => {   // dispara: pernas de atleta olímpico (câmera baixa nas pernas)
  const k = prog(t, a, b), x = lerp(300, 2400, easeIn(k));
  base(P, x, 1730, t, 1); corre(P, t, 1);
  cam(st, x - 40, lerp(1580, 1420, k), lerp(2.2, 1.35, easeOut(k)), 0, shake(t, 0.12));
  corredor(st, t, { esc: 1, desf: 1.6, extra: c => { linhasVelocidade(c, x - 1400, x - 200, 1100, 1800, t, 0.8); desenhaCorre(c, P, t); } });
}, 'escuro');
// fala 2: andando tranquilamente... apaga a luz... 100 metros rasos
shot(I(2), (st, t, u, a, b) => {   // de novo: passeio tranquilo, coçando a barriga e bocejando
  const x = lerp(0, 380, u); base(P, x, 1730, t, 1); anda(P, t, 1, 3.4); P.ik(-1, -20, -150, true); P.frente = [true, false];
  if (u > 0.5) { P.boca = 'aberta'; P.exp = 'fechado'; P.ik(1, 30, -300, true); P.frente = [true, true]; } else { P.boca = 'sorriso'; P.palp = 0.4; }
  cam(st, x + 60, 1400, 1.7);
  corredor(st, t, { esc: 0, extra: c => P.draw(c, t) });
});
shot(pal(2, 5), (st, t, u, a, b) => {   // clique: escuro. Congela... olha de lado
  const off = pal(2, 7) - 0.1, esc = t > off ? 1 : 0;
  base(P, 470, 1730, t, 1); P.ik(1, 110, -330, false); P.olhar = [0, 0];
  if (esc) { P.exp = 'medo'; P.olhoTam = 1.4; P.pupila = 0.4; P.boca = 'tremendo'; P.olhar = [Math.sin(t * 3) > 0 ? -1 : 1, 0]; P.piscar = 0; P.tremor = 0.4; }
  cam(st, 470, 1380, lerp(1.6, 1.9, u));
  corredor(st, t, { esc, extra: c => P.draw(c, t) });
}, t => t < pal(2, 7) - 0.1 ? 'casa' : 'escuro');
shot(pal(2, 9), (st, t, u, a, b) => {   // competição de 100 metros rasos: pista, largada, tiro, chegada
  const tl = pal(2, 13), k = prog(t, tl, b), x = t < tl ? 200 : lerp(200, 4200, easeIn(k));
  base(P, x, 1730, t, 1);
  if (t < tl) { P.y = 1730; P.pernas = [{ p: [-90, 0], j: [-60, -70] }, { p: [80, 0], j: [70, -90] }]; P.lean = -0.35; P.ik(-1, -40, 20, false); P.ik(1, 40, 20, false); P.exp = 'raiva'; P.boca = 'reta'; P.aperta = 0.5; P.olhar = [1, 0]; }
  else corre(P, t, 1);
  cam(st, t < tl ? 300 : x + 160, 1440, t < tl ? 1.4 : 1.1, 0, t < tl ? [0, 0] : shake(t, 0.1));
  corredor(st, t, { esc: 1, extra: c => { pista(c, t, -600, 5000); tiroLargada(c, 700, 1150, t, t > tl - 0.05 ? prog(t, tl - 0.05, tl + 0.8) : 0); faixaChegada(c, 3200, t, 1, x > 3200 ? clamp((x - 3200) / 300) : 0); linhasVelocidade(c, x - 1300, x - 200, 1100, 1800, t, t > tl ? 0.8 : 0); if (t < tl) P.draw(c, t); else desenhaCorre(c, P, t); } });
}, 'escuro');

// ============ CENA 2 — a sombra monstruosa (12–15,8) ============
const REV = pal(3, 9) - 0.15;
shot(I(3), (st, t, u, a, b) => {   // corre olhando para trás; sombra enorme atrás dele
  const x = lerp(600, 1700, prog(t, a, REV)); base(P, x, 1730, t, 1); corre(P, t, 1, { olhaTras: 1 });
  cam(st, x - 200, 1250, 0.95, 0, shake(t, 0.08));
  corredor(st, t, { esc: 1, extraFundo: c => sombraMonstro(c, x - 750, CHAO - 40, 1.15 + Math.sin(t * 2) * 0.04, t, 1), extra: c => desenhaCorre(c, P, t) });
}, 'escuro');
shot(REV, (st, t, u, a, b) => {   // revelação: era só a cadeira com roupas
  const k = easeInOut(prog(t, a, a + 0.8));
  cam(st, lerp(600, 380, k), lerp(1100, 1350, k), lerp(0.9, 1.6, k));
  corredor(st, t, { esc: 1, extraFundo: c => sombraMonstro(c, 260, CHAO - 40, 1.15, t, 1 - k, 1 - k), extra: c => { cadeiraRoupas(c, 380, CHAO + 10, 1.0, 0.5); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 380, 1300, 500, '#9ab8ff', 0.3 * k); c.restore(); } });
  if (t > a + 0.8) st.overlay('#ffffff', 0);
}, 'escuro');

// ============ CENA 3 — central de controle do cérebro (15,8–25,7) ============
const BR1 = pal(4, 4), BR2 = pal(4, 9);
function operadores(c, t, modo, alarme) {
  const X = [140, 400, 680, 940];
  OP.forEach((Q, i) => {
    base(Q, X[i], 1560, t, i * 1.3); Q.olhar = [0, -0.6];
    if (modo === 'calmo') { if (i === 0) { Q.ik(1, 60, -230, true); Q.frente = [false, true]; Q.maoD = (cc) => { rrect(cc, -22, -44, 44, 44, 8, '#f2efe6', { lw: 4 }); }; Q.palp = 0.4; Q.boca = 'sorriso'; } else if (i === 2) { Q.ik(-1, -100, -330, false); Q.ik(1, 100, -330, false); Q.exp = 'fechado'; Q.boca = 'aberta'; } else { Q.boca = 'sorriso'; Q.palp = 0.3; } }
    else if (modo === 'escuro') { Q.exp = 'preocupado'; Q.olhoTam = 1.3; Q.pupila = 0.6; Q.boca = 'tremendo'; Q.ik(-1, -150 + Math.sin(t * 4 + i) * 40, -200, false); Q.ik(1, 150 + Math.sin(t * 4.5 + i) * 40, -220, false); Q.olhar = [Math.sin(t * 3 + i), 0]; }
    else { Q.exp = 'medo'; Q.boca = 'grito'; Q.olhoTam = 1.5; Q.pupila = 0.4; Q.suor = 1; Q.jump = Math.abs(Math.sin(t * 14 + i)) * 40; Q.ik(-1, -120, -380 + Math.sin(t * 20 + i) * 30, false); Q.ik(1, 120, -380 + Math.cos(t * 20 + i) * 30, false); Q.x += Math.sin(t * 9 + i * 2) * 40; Q.tremor = 0.6; }
    if (modo === 'panico' && i === 1) { Q.x = 520; Q.jump = 0; Q.ik(1, 80, -60 - 140 * Math.max(0, Math.sin(t * 9)), false); Q.ik(-1, -110, -380, false); }
    Q.draw(c, t);
  });
}
shot(I(4), (st, t, u, a, b) => {   // zoom para dentro da cabeça -> central de controle (todos tranquilos)
  if (t < a + 0.45) { base(P, 540, 1730, t, 1); corre(P, t, 1); P.semPernas = false; const k = easeIn(prog(t, a, a + 0.45)); closeRosto(st, P, t, lerp(2.2, 9, k), { dy: -40 }); return; }
  const tap = prog(t, a + 0.45, BR1);
  cam(st, 540, 1000, lerp(0.95, 1.05, tap));
  salaCerebro(st, t, { apagado: 0 }); st.mundo(c => { operadores(c, t, 'calmo', 0); mesaControle(c, t); });
}, t => t < I(4) + 0.45 ? 'escuro' : 'cerebro');
shot(BR1, (st, t, u, a, b) => {   // "Está escuro, não consigo enxergar direito": a central apaga
  const ap = sstep(a, a + 0.3, t);
  cam(st, 540, 1080, lerp(1.05, 1.2, u), 0, shake(t, 0.04));
  salaCerebro(st, t, { apagado: ap, telas: [c => { c.fillStyle = '#05070c'; c.fillRect(-140, -100, 280, 200); }, null, null] }); st.mundo(c => { operadores(c, t, 'escuro', 0); mesaControle(c, t); });
  st.overlay('#000010', 0.35 * ap);
}, 'cerebroEscuro');
shot(BR2, (st, t, u, a, b) => {   // "TEM ALGUMA COISA ATRÁS DE MIM!": botão ALERTA! e pânico total
  const ap = sstep(a + 0.15, a + 0.35, t);
  const z = t < a + 0.9 ? 2.1 : 1.0, cx = t < a + 0.9 ? 540 : 540, cy = t < a + 0.9 ? 1250 : 1000;
  cam(st, cx, cy, z, 0, shake(t, 0.06 + ap * 0.2));
  salaCerebro(st, t, { alarme: ap, apagado: 0.3, central: c => { olhosEscuro(c, [[-160, -40, 1.4], [40, 30, 1.1], [190, -60, 1.3]], t, ap, '#ff4040'); } });
  st.mundo(c => { operadores(c, t, 'panico', ap); mesaControle(c, t); botaoAlerta(c, 520, SALA.mesa - 10, ap, t); });
}, 'alarme');
shot(I(5), (st, t, u, a, b) => {   // "Mas por que fazemos isso?": congela a corrida (pausa cômica)
  base(P, 540, 1730, t, 1); corre(P, a + 0.05, 1); P.piscar = 0; P.headY = 0;
  cam(st, lerp(540, 600, u), 1380, lerp(1.45, 1.6, u), lerp(0, -0.03, u));
  corredor(st, a, { esc: 1, extra: c => desenhaCorre(c, P, a + 0.05) });
  const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'hsl(0,0%,50%)'; c.globalAlpha = 0.85; c.fillRect(0, 0, W, H); c.restore();
  c.save(); for (const sd of [-1, 1]) rrect(c, 540 + sd * 40 - 18, 200, 36, 110, 6, 'rgba(255,255,255,0.85)', { stroke: null }); c.restore();
}, 'escuro');
shot(I(6), (st, t, u, a, b) => {   // instinto de sobrevivência: na imaginação, predadores escondidos no escuro
  cam(st, 540, lerp(980, 950, u), lerp(1.55, 1.9, easeInOut(u)));
  salaCerebro(st, t, { apagado: 0.2, central: c => { vgrad(c, -290, -170, 580, 340, [[0, '#050a14'], [1, '#0e1a20']]); for (let i = 0; i < 6; i++) cloud(c, -280 + i * 110, 120, 0.7, '#0a1a12', { stroke: null, seed: i + 1 }); olhosEscuro(c, [[-200, 60, 0.9], [-40, 90, 1.1], [130, 50, 0.8], [230, 100, 1.0]], t, sstep(a, a + 1.2, t)); } });
  st.mundo(c => { operadores(c, t, 'escuro', 0); mesaControle(c, t); });
}, 'cerebroEscuro');

// ============ CENA 4 — ancestral pré-histórico (26–37) ============
const OLHOS = pal(7, 8) - 0.2;
shot(I(7), (st, t, u, a, b) => {   // caminhando à noite com a lança, despreocupado
  const x = lerp(-300, 300, prog(t, a, OLHOS)); base(A, x, 1730, t, 3); anda(A, t, 1, 3.6); A.ik(1, 90, -230, true); A.frente = [false, true]; A.maoD = (c) => lanca(c, 0.9); A.boca = 'sorriso'; A.olhar = [0.6, -0.2];
  cam(st, x + 100, 1420, 1.75);
  noitePre(st, t, { olhos: 0, extra: c => A.draw(c, t) });
}, 'pre');
shot(OLHOS, (st, t, u, a, b) => {   // percebe olhos brilhando nos arbustos
  const k = prog(t, a, b);
  if (k < 0.55) { base(A, 300, 1730, t, 3); A.ik(1, 90, -230, true); A.frente = [false, true]; A.maoD = (c) => lanca(c, 0.9); A.exp = 'medo'; A.olhoTam = 1.4; A.pupila = 0.45; A.boca = 'tremendo'; A.suor = 1; A.olhar = [1, 0]; A.tremor = 0.5; A.piscar = 0; closeRosto(st, A, t, lerp(2.2, 2.6, k), { cor: '#8aa8e8', fundo: ['#16224a', '#05070e'] }); return; }
  cam(st, 640, 1480, lerp(1.4, 1.7, k));
  noitePre(st, t, { olhos: sstep(0.55, 0.8, k) });
}, 'pre');
const LIGA = pal(8, 6) - 0.1;
shot(I(8), (st, t, u, a, b) => {   // foge desesperado
  const x = lerp(400, 2600, prog(t, a, LIGA)); base(A, x, 1730, t, 3); corre(A, t, 1, { olhaTras: 1 }); A.maoD = null;
  cam(st, x - 80, 1380, 1.2, 0, shake(t, 0.1));
  noitePre(st, t, { olhos: 1, desf: 1.6, extra: c => { linhasVelocidade(c, x - 1300, x - 200, 1100, 1800, t, 0.6); desenhaCorre(c, A, t); olhosEscuro(c, [[x - 600, 1450, 1.3], [x - 900, 1500, 1.1]], t, 1, '#ffd040'); } });
}, 'pre');
shot(LIGA, (st, t, u, a, b) => {   // transição: ancestral -> rapaz moderno, mesma corrida (cortina diagonal)
  const k = easeInOut(prog(t, a, a + 1.0)), dx = lerp(1400, -500, k);
  const c = st.c;
  // metade 1: rapaz moderno no corredor
  base(P, 540, 1730, t, 1); corre(P, t, 1); cam(st, 540, 1380, 1.3, 0, shake(t, 0.08));
  corredor(st, t, { esc: 1, extra: cc => { linhasVelocidade(cc, -800, 300, 1100, 1800, t, 0.6); desenhaCorre(cc, P, t); } });
  if (k < 1) { c.save(); c.beginPath(); c.moveTo(dx, 0); c.lineTo(dx + 1600, 0); c.lineTo(dx + 1600, H); c.lineTo(dx - 500, H); c.closePath(); c.clip();
    luz(LUZES.pre); base(A, 540, 1730, t, 3); corre(A, t, 1); noitePre(st, t, { olhos: 1, extra: cc => desenhaCorre(cc, A, t) }); luz(LUZES.escuro); c.restore();
    line(c, [[dx, 0], [dx - 500, H]], '#ffffff', 10); }
  // estado de alerta: luz vermelha pulsando
  const al = sstep(pal(8, 18), pal(8, 18) + 0.3, t); if (al > 0) st.overlay('#ff2030', al * (0.12 + 0.1 * Math.sin(t * 12)));
}, 'escuro');

// ============ CENA 5 — corredor de terror, 8 ou 80, copo d'água, cama (37–52) ============
shot(I(9), (st, t, u, a, b) => {   // o corredor de cinco metros vira filme de terror (efeito vertigo)
  const k = easeInOut(u), x = lerp(0, 600, u);
  base(P, x, 1730, t, 1); corre(P, t, 1); P.s = 1;
  cam(st, x + 200, 1300, lerp(1.6, 0.75, k), Math.sin(t * 2) * 0.03 * k);
  corredor(st, t, { esc: 1, terror: k, torto: k, desf: lerp(1, 2.5, k), extraFundo: c => { olhosEscuro(c, [[1600, 700, 1.0], [2600, 1200, 1.2], [3600, 600, 0.9]], t, sstep(0.4, 0.8, u), '#ff4040'); }, extra: c => desenhaCorre(c, P, t) });
  st.overlay('#300810', 0.25 * k);
}, 'terror');
const OITENTA = pal(10, 7) - 0.1;
shot(I(10), (st, t, u, a, b) => {   // 8 anos: criança correndo
  const x = lerp(0, 1800, prog(t, a, OITENTA)); base(K, x, 1730, t, 5); corre(K, t, 1);
  cam(st, x + 40, 1540, 2.1, 0, shake(t, 0.08));
  corredor(st, t, { esc: 1, extra: c => { linhasVelocidade(c, x - 1100, x - 150, 1200, 1800, t, 0.6); desenhaCorre(c, K, t); } });
}, 'escuro');
shot(OITENTA, (st, t, u, a, b) => {   // 80 anos: vovô disparando com a bengala no alto
  const x = lerp(0, 1800, prog(t, a, b)); base(V, x, 1730, t, 6); corre(V, t, 1); V.ik(1, 140, -420, false); V.frente = [false, true]; V.maoD = (c) => { c.save(); c.rotate(0.3); rrect(c, -7, -40, 14, 300, 6, '#6a4a2a', { lw: 4 }); shape(c, cc => cc.arc(-30, -40, 30, Math.PI, TAU), null, { stroke: '#6a4a2a', lw: 14 }); c.restore(); };
  cam(st, x + 40, 1420, 1.8, 0, shake(t, 0.08));
  corredor(st, t, { esc: 1, extra: c => { linhasVelocidade(c, x - 1100, x - 150, 1100, 1800, t, 0.6); desenhaCorre(c, V, t); } });
}, 'escuro');
const REAL = pal(11, 6) - 0.1;
shot(I(11), (st, t, u, a, b) => {   // o que deveria ser: um adulto calmo indo beber água
  const x = lerp(200, 520, prog(t, a, REAL)); base(P, x, 1730, t, 1); anda(P, t, 1, 3); P.ik(1, 90, -230, true); P.frente = [false, true]; P.maoD = copoAgua; P.boca = 'sorriso'; P.palp = 0.35; P.olhar = [0.4, 0];
  cam(st, x + 60, 1400, 1.7);
  corredor(st, t, { esc: 0, extra: c => P.draw(c, t) });
  st.overlay('#d8b070', 0.12);
});
shot(REAL, (st, t, u, a, b) => {   // ... a realidade: correndo com o copo, água voando
  const x = lerp(0, 1900, prog(t, a, b)); base(P, x, 1730, t, 1); corre(P, t, 1); P.ik(1, 150, -330 + Math.sin(t * 26) * 40, false); P.frente = [false, true]; P.maoD = copoAgua;
  cam(st, x + 40, 1380, 1.35, 0, shake(t, 0.1));
  corredor(st, t, { esc: 1, extra: c => { linhasVelocidade(c, x - 1200, x - 200, 1100, 1800, t, 0.7); desenhaCorre(c, P, t); const [mx, my] = P.mao(1); for (let i = 0; i < 9; i++) { const v = (t * 2.5 + i / 9) % 1; c.save(); c.globalAlpha = 1 - v; ellipse(c, mx - v * 360, my - 60 - Math.sin(v * 3) * 120 + v * v * 200, 14, 18, '#7ac0f4', { lw: 3 }); c.restore(); } } });
}, 'escuro');
const PULO = pal(12, 5) - 0.1;
shot(I(12), (st, t, u, a, b) => {   // presa em fuga: entra no quarto e salta na cama
  const k = prog(t, a, PULO), salta = sstep(0.45, 1, k), x = lerp(-300, 520, easeOut(k));
  base(P, x, 1730 - Math.sin(salta * Math.PI) * 420 - salta * 80, t, 1); corre(P, t, 1, { turbo: salta > 0 ? 0 : 1 }); if (salta > 0) { P.semPernas = false; P.lean = lerp(-0.2, -1.2, salta); P.ik(-1, -60, -420, false); P.ik(1, 60, -420, false); P.pernas = [{ p: [-60, -10], j: [-90, -60] }, { p: [60, -10], j: [100, -70] }]; }
  cam(st, 420, 1380, 1.1, 0, shake(t, 0.06));
  quarto(st, t, { esc: 1, extraFundo: c => portaCasa(c, QUARTO.porta - 700, CHAO, 0.9, { abre: 1 }), extra: c => { cama(c, QUARTO.cama, CHAO, 0.5); mochila(c, QUARTO.cadeira, 1260, 1, 0.6); if (salta <= 0) desenhaCorre(c, P, t); else P.draw(c, t); } });
}, 'quarto');
shot(PULO, (st, t, u, a, b) => {   // casulo de cobertor + sombra de demônio na parede... que é só a mochila
  const rv = sstep(pal(12, 9), pal(12, 9) + 0.5, t), enrola = easeOut(prog(t, a, a + 0.6));
  cam(st, lerp(700, 860, rv), lerp(1150, 1300, rv), lerp(0.95, 1.2, rv), 0, shake(t, 0.05 * (1 - rv)));
  quarto(st, t, { esc: 1, extraFundo: c => sombraMochila(c, 900, lerp(980, 1020, rv), lerp(1.7, 1.0, rv), t, 1 - rv), extra: c => {
    cama(c, QUARTO.cama, CHAO, 0.5); mochila(c, QUARTO.cadeira, 1260, 1, 0.6);
    base(P, QUARTO.cama + 150, CHAO - 250, t, 1); P.semPernas = true; P.lean = 0; P.exp = 'medo'; P.olhoTam = 1.5; P.pupila = 0.4; P.boca = 'tremendo'; P.olhar = [1, -0.5]; P.tremor = 0.6; P.piscar = 0; P.s = 0.9;
    if (enrola < 1) { P.alpha = 1; P.draw(c, t); }
    casulo(c, QUARTO.cama + 20, CHAO - 240, t, { k: enrola, resp: 1, esc: 1 });
    if (enrola >= 1) { const [hx, hy] = [QUARTO.cama + 230, CHAO - 330]; ellipse(c, hx, hy, 70, 60, '#fbf7ef', { lw: 5 }); for (const sd of [-1, 1]) { circle(c, hx + sd * 24, hy - 4, 15, '#ffffff', { lw: 4 }); circle(c, hx + sd * 24 + 6, hy - 4, 5, '#140c10', { stroke: null }); } shape(c, cc => { cc.arc(hx, hy - 10, 74, Math.PI * 1.05, Math.PI * 1.95); }, '#3a8a7a', { lw: 5 }); }
  } });
}, 'quarto');

// ============ CENA 6 — final (52,4–60) ============
function rostoCasulo(c, hx, hy, t, { olhar = [0, 0], desconf = 0, ofego = 0 } = {}) {
  ellipse(c, hx, hy, 70, 62, '#fbf7ef', { lw: 5 });
  for (const sd of [-1, 1]) { const ry = lerp(16, 8, desconf); ellipse(c, hx + sd * 24, hy - 4, 15, ry, '#ffffff', { lw: 4 }); circle(c, hx + sd * 24 + olhar[0] * 6, hy - 4 + olhar[1] * 3, 5.5, '#140c10', { stroke: null }); if (desconf > 0) line(c, [[hx + sd * 24 - 18, hy - 14 - desconf * 2], [hx + sd * 24 + 16, hy - 12 + sd * desconf * 4]], '#16120e', 6); }
  if (ofego > 0) ellipse(c, hx, hy + 30, 10, 8 + Math.abs(Math.sin(t * 9)) * 6, '#b3262f', { lw: 4 }); else line(c, [[hx - 10, hy + 32], [hx + 12, hy + 30]], '#2b1f2a', 5);
  shape(c, cc => { cc.moveTo(hx - 80, hy + 10); cc.quadraticCurveTo(hx - 84, hy - 80, hx, hy - 82); cc.quadraticCurveTo(hx + 84, hy - 80, hx + 80, hy + 10); cc.quadraticCurveTo(hx + 76, hy - 40, hx + 40, hy - 52); cc.quadraticCurveTo(hx, hy - 30, hx - 40, hy - 52); cc.quadraticCurveTo(hx - 76, hy - 40, hx - 80, hy + 10); }, '#16120e', { lw: 4 });
  shape(c, cc => { cc.arc(hx, hy - 6, 86, Math.PI * 1.0, Math.PI * 2.0); cc.lineTo(hx + 100, hy + 60); cc.lineTo(hx - 100, hy + 60); }, null, { stroke: '#2a6a5e', lw: 12 });
}
const SPLIT = pal(13, 3) - 0.1, FIM = E(13);
shot(I(13), (st, t, u, a, b) => {   // deitado, recuperando o fôlego; olha sério para a câmera
  const [hx, hy] = [QUARTO.cama + 230, CHAO - 330];
  cam(st, hx - 30, hy + 60, lerp(2.2, 2.8, easeInOut(u)));
  quarto(st, t, { esc: 1, desf: 2, extra: c => { cama(c, QUARTO.cama, CHAO, 0.5); casulo(c, QUARTO.cama + 20, CHAO - 240, t, { resp: 1 - u, esc: 1 }); rostoCasulo(c, hx, hy, t, { ofego: u < 0.6 ? 1 : 0, olhar: [0, 0] }); } });
}, 'quarto');
shot(SPLIT, (st, t, u, a, b) => {   // tela dividida: correndo x andando tranquilo no escuro
  const c = st.c, s = 1, foco = t < pal(13, 7) ? -1 : 1;
  // esquerda: correndo desesperado
  c.save(); c.beginPath(); c.rect(0, 0, 540 * s, H * s); c.clip();
  luz(LUZES.escuro); { const x = lerp(-200, 1600, prog(t, a, b)); base(P, x, 1730, t, 1); corre(P, t, 1); cam(st, x + 270, 1380, 1.25, 0, shake(t, 0.08)); corredor(st, t, { esc: 1, extra: cc => { linhasVelocidade(cc, x - 1100, x - 200, 1100, 1800, t, 0.6); desenhaCorre(cc, P, t); } }); }
  if (foco > 0) st.overlay('#000', 0.45);
  c.restore();
  // direita: andando normalmente
  c.save(); c.beginPath(); c.rect(540 * s, 0, 540 * s, H * s); c.clip();
  { const x = lerp(0, 260, prog(t, a, b)); base(C, x, 1730, t, 8); anda(C, t, 1, 3); C.boca = 'sorriso'; C.palp = 0.4; C.olhar = [0.5, 0]; C.ik(-1, -30, -150); C.frente = [true, false]; cam(st, x - 270, 1380, 1.25); corredor(st, t, { esc: 1, extra: cc => C.draw(cc, t) }); }
  if (foco < 0) st.overlay('#000', 0.45);
  c.restore();
  line(c, [[540, 0], [540, H]], '#ffffff', 10);
}, 'escuro');
shot(FIM, (st, t, u, a, b) => {   // termina olhando desconfiado para a câmera
  const [hx, hy] = [QUARTO.cama + 230, CHAO - 330];
  cam(st, hx, hy + 30, lerp(2.8, 3.3, easeInOut(u)));
  quarto(st, t, { esc: 1, desf: 2, extra: c => { cama(c, QUARTO.cama, CHAO, 0.5); casulo(c, QUARTO.cama + 20, CHAO - 240, t, { resp: 0, esc: 1 }); rostoCasulo(c, hx, hy, t, { desconf: sstep(a + 0.3, a + 0.8, t), olhar: [t > a + 1.6 ? -0.8 : 0, 0] }); } });
}, 'quarto');

// ---------- luz por plano ----------
const LUZES = {
  casa: { dir: -1, sombra: 0.34, tinta: '#ffe0b0', tintaA: 0.1, aro: 'rgba(255,220,160,0.9)', aroA: 0.7, topo: 0.16, proj: { a: 0.34, dx: 0.5, comp: 0.26, blur: 8 } },
  escuro: { dir: 1, sombra: 0.55, tinta: '#2a3a7a', tintaA: 0.42, aro: 'rgba(150,180,255,0.95)', aroA: 0.85, topo: 0.0, proj: { a: 0.4, dx: -0.7, comp: 0.3, blur: 10 } },
  cerebro: { dir: -1, sombra: 0.3, tinta: '#ffc0d0', tintaA: 0.1, aro: 'rgba(255,200,220,0.9)', aroA: 0.6, topo: 0.12, proj: { a: 0.25, dx: 0.4, comp: 0.2, blur: 8 } },
  cerebroEscuro: { dir: -1, sombra: 0.5, tinta: '#3a2a4a', tintaA: 0.35, aro: 'rgba(160,200,255,0.9)', aroA: 0.7, topo: 0, proj: { a: 0.2, dx: 0.4, comp: 0.2, blur: 8 } },
  alarme: { dir: -1, sombra: 0.45, tinta: '#ff3040', tintaA: 0.25, aro: 'rgba(255,90,90,0.95)', aroA: 0.85, topo: 0, proj: { a: 0.25, dx: 0.4, comp: 0.2, blur: 8 } },
  pre: { dir: 1, sombra: 0.55, tinta: '#2a3a6a', tintaA: 0.38, aro: 'rgba(170,200,255,0.95)', aroA: 0.85, topo: 0, proj: { a: 0.4, dx: -0.6, comp: 0.3, blur: 10 } },
  terror: { dir: 1, sombra: 0.6, tinta: '#5a1020', tintaA: 0.4, aro: 'rgba(255,90,90,0.95)', aroA: 0.85, topo: 0, proj: { a: 0.45, dx: -0.8, comp: 0.5, blur: 12 } },
  quarto: { dir: -1, sombra: 0.5, tinta: '#2a3a7a', tintaA: 0.35, aro: 'rgba(160,190,255,0.95)', aroA: 0.85, topo: 0, proj: { a: 0.35, dx: 0.6, comp: 0.3, blur: 10 } },
};

SH.sort((p, q) => p.a - q.a);
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  const lc = typeof s.luzCfg === 'function' ? s.luzCfg(t) : s.luzCfg;
  luz(LUZES[lc]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
export const ESCURO = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++; const lc = typeof SH[i].luzCfg === 'function' ? SH[i].luzCfg(t) : SH[i].luzCfg; return lc; };
const lim = [0, I(3), I(4), I(7), I(9), I(13), DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
