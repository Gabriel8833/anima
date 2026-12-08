// E SE OS PENSAMENTOS APARECESSEM ESCRITOS ACIMA DAS CABEÇAS? — cenas 1 a 8 (9:30)
import { clamp, lerp, sstep, win, easeOut, easeInOut, TAU, rng, shake } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../../../motor/desenho.js';
import { CHAO, CI, RE, RS, SM, QL, tinta, luz, desatura, telaDe, bolha, centro, elevador, reuniao, restaurante, frenteCasa, salaMae, fotoAntiga, quartoLucas, janelaCidade, vela, prato, taca, cafeMao, celularP, sacola, pastaMao, desenhoMao, colherMao, panela, carrinhoPipoca, balao, mochilaCostas } from '../../../cenarios/pensar.js';
import { onibus, bancoOnibus, banheiro, praca, bancoPraca, PS } from '../../../cenarios/peso.js';
import { cozinhaCasa, MU } from '../../../cenarios/mulher.js';
import { cafe, ruaArvores, SL } from '../../../cenarios/ela.js';
import { lucasP, lucasMeninoP, maeL, maeJovemL, chefeP, motoristaP, padeiraP, ternoP, pedestre, elaR, mulherMadura, mulherM, filhoP, debochado, amigaE, amigoE } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;

// ---------- elenco ----------
const LU = lucasP(), MA = elaR(), MAE = maeL(), MAEJ = maeJovemL(), LUK = lucasMeninoP(), FMJ = maeJovemL(), FLK = lucasMeninoP(), CH = chefeP(), MO = motoristaP(), PA = padeiraP(), TE = ternoP();
const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => pedestre(i));
const SEN = mulherMadura(), MAE2 = mulherM(), FI = filhoP(), AM1 = amigoE(), AM2 = debochado(), AJ = amigaE();
const TODOS = [LU, MA, MAE, MAEJ, LUK, CH, MO, PA, TE, ...P, SEN, MAE2, FI, AM1, AM2, AJ];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.semBracos = false; Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; Q.opaco = 0; Q.lean = 0; return Q; }; }
const SEN_reset = SEN.reset; SEN.reset = () => { SEN_reset(); SEN.coque = true; SEN.d.roupa = '#8a6aa8'; return SEN; };

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const corta = (t, lista) => { let r = lista[0][1]; for (const [a, v] of lista) if (t >= a) r = v; return r; };
const dentro = (t, a, b) => t >= a && t < b;
function anda(Q, t, vel = 6, o = 0) { Q.walk = t * vel + o; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.2, 0.3, 0.15 - sw * 0.2, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); Q.ik(-1, -55, -150); Q.ik(1, 55, -150); return Q; }
function maoEm(Q, side, wx, wy, dn = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dn); }
const SIL = ['aberta', 'meia', 'o', 'meia', 'aberta', 'reta', 'meia', 'o'];
function fala(Q, t, a, b, fechada = 'sorriso') { if (t < a || t > b) return false; const i = Math.floor((t - a) * 7.5); Q.boca = SIL[i % SIL.length]; if (b - t < 0.1) Q.boca = fechada; return true; }
function papo(Q, t, o) { const k = Math.sin(t * 1.1 + o * 2.1) + Math.sin(t * 2.3 + o) * 0.4; if (k > 0.6) Q.boca = SIL[Math.floor(t * 7 + o) % 8]; }
// pensamento acima da cabeça (texto legível, em espaço de tela)
function pens(st, t, Q, txt, a, b, o = {}) {
  if (t < a || t > b) return;
  const [hx, hy] = o.pos || Q.cabeca(), top = o.pos ? hy : hy - 76 * Q.s * (Q.d.cab || 1);
  let sx, sy; if (o.p != null) { const k = st.cam, z = 1 + (k.zoom - 1) * o.p; sx = W / 2 + (hx - (540 + (k.x - 540) * o.p)) * z; sy = H / 2 + (top - (960 + (k.y - 960) * o.p)) * z; } else [sx, sy] = telaDe(st, hx, top);
  let tx = txt; if (o.digita) { const n = Math.floor(txt.length * prog(t, o.digita[0], o.digita[1])); tx = txt.slice(0, n); if (!tx) return; }
  const k = o.digita ? 1 : sstep(a, a + 0.45, t), sai = o.fumaca ? sstep(b - o.fumaca, b, t) : sstep(b - 0.4, b, t);
  bolha(st, sx, sy, tx, { k, sai, t, seed: o.seed ?? (hx * 0.01), dx: o.dx || 0, tema: o.tema || 'claro', desf: o.desf || 0, escala: o.escala || 1, larg: o.larg || 600, alt: o.alt ?? 70 });
}
// multidão andando na calçada (volta ao início para nunca acabar)
function multidao(lista, t, cx) { for (const w of lista) { const span = 2600, x = cx - 1300 + (((w.x0 + w.v * t) % span) + span) % span; base(w.Q, x, w.y, t, w.o); anda(w.Q, t, Math.abs(w.v) / 26 + 3, w.o); w.Q.olhar = [Math.sign(w.v) * 0.8, 0]; w.Q.rostoX = Math.sign(w.v) * 8; if (w.item) w.Q.maoD = w.item; if (w.mod) w.mod(w.Q, t); } return lista.map(w => w.Q).sort((a, b) => a.y - b.y); }
const choro = (Q, k) => { Q.mareja = k; };

// =============================== CENA 1 — O MUNDO SEM SEGREDOS (0–70) ===============================
const C1 = { desce: 13.0, onibus: I('1c') - 0.6, padaria: I('1d') - 0.4, terno: I('1e') - 0.4, todos: I('1f') - 0.3, lucas: I('1g') - 0.5, estranho: F('1h', 0.55) };
const RUA1 = [
  { Q: P[0], x0: 100, v: 95, y: 1690, o: 1 }, { Q: P[1], x0: 700, v: -80, y: 1720, o: 2 }, { Q: P[2], x0: 1300, v: 110, y: 1660, o: 3, item: sacola },
  { Q: P[3], x0: 1900, v: -100, y: 1740, o: 4 }, { Q: P[4], x0: 400, v: -70, y: 1650, o: 5 }, { Q: P[5], x0: 2300, v: 85, y: 1710, o: 6 }, { Q: P[6], x0: 1000, v: 120, y: 1760, o: 7, item: pastaMao },
];
function c1Rua(st, t, cx, { onibusX = null, extra = null, lista = RUA1, frente = null } = {}) {
  const gente = multidao(lista, t, cx);
  centro(st, t, { k: 0.05, onibus: onibusX == null ? null : { x: onibusX, dentro: c => { c.save(); c.beginPath(); c.rect(430, -360, 110, 200); c.clip(); base(MO, 485, -120, t, 2); MO.s = 0.62; MO.boca = 'sorriso'; MO.sorrisoW = 1.1; MO.olhar = [0.6, 0]; MO.draw(c, t); c.restore(); } }, extra: c => { for (const Q of gente) Q.draw(c, t); extra?.(c); }, frente });
  return gente;
}
export const c1 = { inicio: 0, fim: 70, criar: st => ({ desenhar(t) {
  if (t < C1.onibus) {   // a cidade acordando: do alto até a calçada cheia de gente
    const u = easeInOut(prog(t, 0, C1.desce)), cx = 600 + t * 18;
    st.setCam(cx, lerp(820, 1430, u), lerp(0.62, 1.25, u));
    const g = c1Rua(st, t, cx, { onibusX: 2200 - t * 120 });
    const by = [P[2], P[5], P[6]];
    pens(st, t, by[0], 'Esqueci o nome dela. De novo.', 7.4, 12.6, { dx: -60 });
    pens(st, t, by[1], 'Tô atrasado. Muito atrasado.', 8.6, 13.4, { dx: 40 });
    pens(st, t, by[2], 'Esse pombo está me encarando.', 9.8, 13.8, {});
    return;
  }
  if (t < C1.padaria) {   // o ônibus para; o motorista sorri e pensa no sapato
    const u = prog(t, C1.onibus, C1.padaria), bx = lerp(1500, 800, easeOut(sstep(0, 0.25, u)));
    const cx = lerp(1120, 1260, u);
    st.setCam(cx, lerp(1300, 1280, u), lerp(1.35, 1.6, sstep(0.3, 0.7, u)));
    c1Rua(st, t, cx, { onibusX: bx, lista: RUA1.slice(0, 4) });
    // cabeça do motorista no mundo: janela da frente do ônibus
    pens(st, t, MO, 'Só quero chegar em casa e tirar esse sapato.', I('1c') + 3.8, C1.padaria - 0.2, { pos: [bx + 485, CI.rua1 - 10 - 330], dx: -80 });
    return;
  }
  if (t < C1.terno) {   // a padaria: ela agradece sorrindo; o cliente pede pão moreninho
    const u = prog(t, C1.padaria, C1.terno), cx = 769;
    base(PA, cx + 60, 1640, t, 2); PA.boca = 'sorriso'; PA.sorrisoW = 1.2; PA.olhar = [-0.8, 0]; PA.rostoX = -8; PA.maoD = sacola; maoEm(PA, 1, cx - 20, 1440);
    if (t > F('1d', 0.55)) { PA.boca = 'forcado'; PA.sorrisoW = 0.9; PA.palp = 0.25; }
    base(P[7], cx - 170, 1690, t, 3); P[7].olhar = [1, 0]; P[7].rostoX = 8; P[7].boca = 'sorriso'; fala(P[7], t, F('1d', 0.1), F('1d', 0.3));
    const fila = [P[8], P[9]]; fila.forEach((Q, i) => { base(Q, cx - 330 - i * 150, 1700 + i * 10, t, 4 + i); Q.olhar = [1, 0]; Q.rostoX = 8; });
    st.setCam(lerp(cx - 40, cx, u), 1420, lerp(1.4, 1.55, u));
    centro(st, t, { k: 0.05, extra: c => { for (const Q of [...fila, P[7], PA]) Q.draw(c, t); } });
    pens(st, t, P[7], 'Vou pedir bem moreninho.', F('1d', 0.15), F('1d', 0.55), { dx: -40 });
    pens(st, t, PA, 'Se pedirem pão bem moreninho de novo, eu desisto da profissão.', F('1d', 0.45), C1.terno - 0.1, { dx: 40, larg: 520 });
    return;
  }
  if (t < C1.todos) {   // o homem de terno, apressado e importante, pensa no ferro de passar
    const u = prog(t, C1.terno, C1.todos), x = lerp(200, 1500, u);
    base(TE, x, 1700, t, 1); anda(TE, t, 8); TE.maoD = pastaMao; TE.exp = 'normal'; TE.boca = 'reta'; TE.sob = [6, 6]; TE.olhar = [1, 0]; TE.rostoX = 10;
    if (t > F('1e', 0.6)) { TE.exp = 'preocupado'; TE.boca = 'o'; TE.olhar = [0, -0.3]; TE.rostoX = 0; TE.suor = 1; }
    const [hx, hy] = TE.cabeca();
    st.setCam(hx + 60, hy + 300, 1.45);
    const g = multidao(RUA1.slice(4), t, hx);
    centro(st, t, { k: 0.05, extra: c => { for (const Q of g) Q.draw(c, t); TE.draw(c, t); } });
    pens(st, t, TE, 'Será que eu deixei o ferro de passar ligado?', F('1e', 0.5), C1.todos - 0.1, {});
    return;
  }
  if (t < C1.lucas) {   // por fora tranquilos, por dentro uma pequena guerra: todos pensando ao mesmo tempo
    const u = prog(t, C1.todos, C1.lucas), cx = 900 + u * 200;
    st.setCam(cx, 1400, lerp(1.0, 0.92, u));
    const g = c1Rua(st, t, cx, { onibusX: 2400 - (t - C1.todos) * 200 });
    const frases = ['Ninguém viu eu tropeçar. Certeza.', 'Hoje eu volto pra academia.', 'Finge que não viu o ex.', 'Será que essa calça encolheu?', 'Que vontade de voltar pra cama.', 'Eu deveria ter ficado em casa.', 'Ele leu e não respondeu.'];
    RUA1.forEach((w, i) => pens(st, t, w.Q, frases[i], C1.todos + 0.3 + i * 0.55, C1.lucas - 0.3, { escala: 0.82, larg: 420, seed: i * 2 }));
    return;
  }
  // Lucas: fone no ouvido, café na mão... e algo estranho no ar
  const u = prog(t, C1.lucas, c1.fim), parar = sstep(C1.estranho - 0.6, C1.estranho, t);
  const xl = 600 + Math.min(t - C1.lucas, C1.estranho - C1.lucas) * 70;
  base(LU, xl, 1700, t, 1); LU.fone = true; LU.maoD = cafeMao; maoEm(LU, 1, xl + 60, 1520); LU.boca = 'sorriso'; LU.olhar = [1, 0]; LU.rostoX = 8;
  if (parar < 1) anda(LU, t, 6); if (parar > 0) { LU.walk = null; LU.maoD = cafeMao; maoEm(LU, 1, xl + 60, 1520); }
  if (t > C1.estranho) { const v = t - C1.estranho; LU.boca = 'reta'; LU.exp = 'normal'; LU.sob = [-4, 4]; LU.sobA = [0.1, -0.15]; LU.olhar = [Math.sin(v * 1.6) * 0.9, -0.2]; LU.rostoX = Math.sin(v * 1.6) * 10; LU.fone = v < 1.2; if (v > 0.6 && v < 1.6) { LU.frente = [true, false]; maoEm(LU, -1, LU.cabeca()[0] - 70, LU.cabeca()[1] + 10); } }
  const [hx, hy] = LU.cabeca();
  const g = multidao(RUA1, t, hx);
  st.setCam(lerp(hx + 80, hx, u), lerp(hy + 420, hy + 160, u), lerp(1.3, 2.3, easeInOut(u)));
  centro(st, t, { k: 0.05, extra: c => { for (const Q of g) if (Q.y < 1700) Q.draw(c, t); LU.draw(c, t); }, frente: c => { for (const Q of g) if (Q.y >= 1700) Q.draw(c, t); } });
  // um brilho de letras tremeluzindo no ar, que ele quase percebe
  if (t > C1.estranho) st.mundo(c => { for (let i = 0; i < 14; i++) { const r = rng(i); const x = hx - 500 + r() * 1000, y = hy - 300 + r() * 500 - ((t * 20 + i * 30) % 200); c.save(); c.globalAlpha = 0.5 * Math.abs(Math.sin(t * 2 + i)); c.font = '700 26px Inter, sans-serif'; c.fillStyle = '#fffbe8'; c.fillText(['a', 'e', '?', 's', 'o', 'm', 'r'][i % 7], x, y); c.restore(); } });
} }) };

// =============================== CENA 2 — A DESCOBERTA (70–120) ===============================
const PO = CI.ponto;
const C2 = { olha: pal('2a', 14), esfrega: I('2c'), denovo: F('2c', 0.45), outras: I('2d'), so: I('2e'), olhos: I('2f'), sorri: I('2g'), onibus: F('2g', 0.45) };
function ponto(t) {
  base(SEN, PO - 200, 1690, t, 2); SEN.maoD = sacola; SEN.olhar = [0.2, 0.3]; SEN.boca = 'reta'; SEN.exp = 'preocupado';
  base(P[0], PO + 360, 1720, t, 3); P[0].maoD = celularP(1); P[0].ik(1, 30, -200); P[0].olhar = [0, 1]; P[0].boca = 'reta';
  base(P[2], PO + 640, 1680, t, 4); P[2].d.extraFrente = null; P[2].olhar = [-0.5, 0.2]; P[2].boca = 'reta'; P[2].maoE = c => rrect(c, -50, -80, 100, 100, 8, '#e2473a', { lw: 4 });
  base(P[5], PO - 640, 1700, t, 5); base(P[4], PO - 520, 1710, t, 6); P[5].olhar = [1, 0]; P[5].rostoX = 10; P[5].exp = 'raiva'; P[5].boca = 'bico'; P[4].olhar = [-1, 0]; P[4].rostoX = -10; P[4].exp = 'preocupado'; P[4].boca = 'reta'; papo(P[5], t, 1);
  return [P[5], P[4], SEN, P[0], P[2]];
}
export const c2 = { inicio: 70, fim: 120, criar: st => ({ desenhar(t) {
  const gente = ponto(t);
  base(LU, PO + 120, 1700, t, 1); LU.fone = false; LU.olhar = [0, 1]; LU.maoD = celularP(1); LU.ik(1, 30, -200); LU.boca = 'reta';
  let cam;
  if (t < C2.olha) { const u = prog(t, c2.inicio, C2.olha); LU.x = lerp(PO + 600, PO + 120, easeOut(sstep(0, 0.4, u))); if (u < 0.4) anda(LU, t, 6); cam = [lerp(PO + 300, PO + 60, u), 1420, lerp(1.1, 1.25, u)]; }
  else if (t < C2.esfrega) { const u = prog(t, C2.olha, C2.esfrega); LU.maoD = celularP(0.6); LU.olhar = [-1, -0.6]; LU.rostoX = -10; LU.exp = u > 0.25 ? 'choque' : 'normal'; LU.boca = u > 0.3 ? 'o' : 'reta'; const [hx, hy] = SEN.cabeca(); cam = [lerp(PO, hx + 120, easeInOut(u)), lerp(1420, hy + 200, easeInOut(u)), lerp(1.25, 1.75, easeInOut(u))]; }
  else if (t < C2.outras) {   // esfrega os olhos, olha de novo (close nos olhos)
    LU.maoD = null; LU.frente = [true, true]; const [hx, hy] = LU.cabeca();
    if (t < C2.denovo) { const k = Math.sin(t * 14) * 8; maoEm(LU, -1, hx - 28 + k, hy - 8); maoEm(LU, 1, hx + 28 - k, hy - 8); LU.exp = 'fechado'; LU.boca = 'torto'; cam = [hx, hy + 60, 2.6]; }
    else { const u = prog(t, C2.denovo, C2.outras); LU.ik(-1, -55, -150); LU.ik(1, 55, -150); LU.exp = 'choque'; LU.olhoTam *= 1.2; LU.pupila = 0.7; LU.olhar = [-1, -0.6]; LU.rostoX = -10; LU.boca = 'o'; cam = [hx - 10, hy - 4, lerp(3.4, 4.2, u)]; }
  } else if (t < C2.so) {   // vieram outras: o estudante, o entregador, o casal
    const u = prog(t, C2.outras, C2.so); LU.exp = 'choque'; LU.boca = 'o'; const v = u < 0.33 ? 1 : u < 0.66 ? 0.6 : -1; LU.olhar = [v, -0.4]; LU.rostoX = v * 10; LU.maoD = null;
    cam = [lerp(PO + 300, PO - 200, easeInOut(u)), 1380, 1.05];
  } else if (t < C2.olhos) { const u = prog(t, C2.so, C2.olhos); LU.exp = 'preocupado'; LU.boca = 'reta'; LU.olhar = [Math.sin(t * 2.5), -0.1]; LU.rostoX = Math.sin(t * 2.5) * 10; LU.maoD = null; cam = [PO + 40, 1400, lerp(1.0, 1.2, u)]; }
  else if (t < C2.sorri) { const u = prog(t, C2.olhos, C2.sorri), [hx, hy] = LU.cabeca(); LU.maoD = null; LU.exp = 'choque'; LU.olhoTam *= lerp(1.0, 1.25, u); LU.boca = 'aberta'; LU.olhar = [0, 0]; cam = [hx, hy, lerp(2.2, 4.5, easeInOut(u))]; }
  else { const u = prog(t, C2.sorri, c2.fim), [hx, hy] = LU.cabeca(); LU.maoD = null; LU.boca = 'sorriso'; LU.sorrisoW = 1.3; LU.palp = 0.2; LU.olhar = [-0.6, -0.4]; LU.rostoX = -8; LU.sob = [-6, 2]; LU.sobA = [0, -0.2]; cam = [lerp(hx, PO + 200, easeInOut(u)), lerp(hy + 40, 1400, easeInOut(u)), lerp(3.0, 1.15, easeInOut(u))]; }
  st.setCam(...cam);
  const onib = t > C2.onibus ? { x: lerp(2600, PO + 400, easeOut(prog(t, C2.onibus, c2.fim - 0.5))) } : null;
  centro(st, t, { k: 0.08, ponto: true, onibus: onib, extra: c => { for (const Q of gente) Q.draw(c, t); LU.draw(c, t); } });
  if (t > C2.olhos && t < C2.sorri) st.mundo(c => { const [hx, hy] = LU.cabeca(); c.save(); c.globalCompositeOperation = 'screen'; for (const s of [-1, 1]) glow(c, hx + s * 26, hy - 8, 40, '#a8d8ff', 0.6 * sstep(C2.olhos, C2.olhos + 2, t)); c.restore(); });
  const fim = c2.fim - 0.3;
  pens(st, t, SEN, 'Será que eu desliguei o gás?', pal('2b', 9), fim, { dx: 30 });
  if (t > C2.outras - 0.5) {
    pens(st, t, P[0], 'Não estudei nada pra prova.', pal('2d', 7), fim, { escala: 0.85, larg: 400 });
    pens(st, t, P[2], 'Ainda faltam um monte de entregas.', pal('2d', 9), fim, { escala: 0.85, larg: 380, dx: -20, alt: 250 });
    pens(st, t, P[5], 'Ele nem lembrou do nosso aniversário.', pal('2d', 11), fim, { escala: 0.85, larg: 400, dx: -160, alt: 290 });
    pens(st, t, P[4], 'Por que ela tá brava comigo?', pal('2d', 13), fim, { escala: 0.85, larg: 360, dx: -60, alt: 175 });
  }
} }) };

// =============================== CENA 3 — O PODER MAIS INCONVENIENTE DO MUNDO (120–190) ===============================
const C3 = { onibus: c2.fim, elevador: I('3c') - 0.4, cheiro: pal('3c', 13), reuniao: I('3d') - 0.4, triste: I('3i') };
export const c3 = { inicio: 120, fim: 190, criar: st => ({ desenhar(t) {
  if (t < C3.elevador) {   // no ônibus: o rapaz cantarola e se imagina num estádio
    const u = prog(t, c3.inicio, C3.elevador), sway = Math.sin(t * 1.3) * 0.03;
    base(LU, 380, 1740, t, 1); LU.lean = sway; LU.frente = [true, false]; maoEm(LU, -1, 300, 1180); LU.maoE = null; LU.boca = 'sorriso'; LU.sorrisoW = 1.2; LU.olhar = [1, -0.3]; LU.rostoX = 10; LU.palp = 0.15;
    base(P[2], 760, 1730, t, 2); P[2].lean = sway; P[2].d.extraFrente = null; P[2].frente = [false, true]; maoEm(P[2], 1, 840, 1180); P[2].exp = 'fechado'; P[2].headTilt = Math.sin(t * 4) * 0.08; P[2].boca = Math.floor(t * 4) % 2 ? 'o' : 'meia'; P[2].headY += Math.sin(t * 8) * 5;
    for (const [Q, x, o] of [[P[3], 1100, 3], [P[8], 40, 4]]) { base(Q, x, 1720, t, o); Q.lean = sway; Q.olhar = [0, 0.8]; }
    if (t > I('3b') + 6) { P[2].ik(-1, -80, -330); P[2].bracos(2.6, 0.3, P[2].bracoD.a, P[2].bracoD.b); P[2].frente = [false, true]; }
    st.setCam(lerp(560, 640, u), 1300, lerp(1.25, 1.45, u));
    onibus(st, t, { extra: c => { for (const Q of [P[8], LU, P[2], P[3]]) Q.draw(c, t); } });
    pens(st, t, P[2], 'Obrigado, estádio lotado!!! Vocês são demais!', I('3b') + 2.2, C3.elevador - 0.2, { dx: 40 });
    // a fantasia: holofotes coloridos varrendo o ônibus
    if (t > I('3b') + 2.2) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; const k = sstep(I('3b') + 2.2, I('3b') + 3.5, t) * (1 - sstep(C3.elevador - 1, C3.elevador, t)); for (let i = 0; i < 3; i++) { const a = Math.sin(t * 1.4 + i * 2) * 0.5; shape(c, cc => { cc.moveTo(760, 600); cc.lineTo(760 + Math.sin(a - 0.12) * 1600, 600 + Math.cos(a - 0.12) * 1600); cc.lineTo(760 + Math.sin(a + 0.12) * 1600, 600 + Math.cos(a + 0.12) * 1600); cc.closePath(); }, ['rgba(255,80,160,', 'rgba(80,180,255,', 'rgba(255,220,80,'][i] + (0.22 * k) + ')', { stroke: null }); } c.restore(); });
    return;
  }
  if (t < C3.reuniao) {   // o elevador: silêncio absoluto... e três pessoas pensando a mesma coisa
    const u = prog(t, C3.elevador, C3.reuniao), ch = t > C3.cheiro;
    const gente = [[P[1], 230, 1], [TE, 470, 2], [LU, 690, 3], [P[3], 900, 4]];
    for (const [Q, x, o] of gente) { base(Q, x, 1740, t, o); Q.boca = 'reta'; Q.olhar = [0, -0.6]; Q.ik(-1, -40, -140); Q.ik(1, 40, -140); }
    if (ch) { for (const Q of [P[1], TE, P[3]]) { Q.palp = 0.3; Q.olhar = [Math.sin(t * 3 + Q.x) * 0.9, 0]; Q.rostoX = Math.sin(t * 3 + Q.x) * 8; Q.boca = 'torto'; Q.exp = 'preocupado'; }
      LU.boca = 'bico'; LU.blush = 0.6; LU.olhar = [0, -1]; LU.frente = [true, false]; const [hx, hy] = LU.cabeca(); maoEm(LU, -1, hx, hy + 40); LU.tremor = 0.2; }
    st.setCam(lerp(560, 580, u), lerp(1420, 1380, u), lerp(1.25, 1.4, u));
    elevador(st, t, { extra: c => { for (const [Q] of gente) Q.draw(c, t); } });
    if (ch) [P[1], TE, P[3]].forEach((Q, i) => pens(st, t, Q, 'Quem foi que soltou isso?', C3.cheiro + i * 0.35, C3.reuniao - 0.2, { escala: 0.82, larg: 300, alt: 60 + (i % 2) * 150, seed: i }));
    return;
  }
  // a reunião: "somos uma família"
  const u = prog(t, C3.reuniao, c3.fim);
  base(CH, 620, 1700, t, 1); CH.boca = 'sorriso'; CH.sorrisoW = 1.2; CH.bracos(0.75 + Math.sin(t * 2) * 0.1, 0.5, 0.75 - Math.sin(t * 2) * 0.1, 0.5); fala(CH, t, I('3d') + 2, E('3d'));
  const seat = RE.mesa + 35, pes = CHAO - seat;
  const mesa = [[P[3], 140, 2], [LU, 360, 1], [P[0], 860, 3], [P[6], 1060, 4]];
  for (const [Q, x, o] of mesa) { base(Q, 0, 0, t, o); sentado(Q, x, seat, pes); Q.olhar = [x < 620 ? 1 : -1, -0.3]; Q.rostoX = x < 620 ? 8 : -8; Q.frente = [true, true]; maoEm(Q, -1, x - 60, RE.mesa + 6); maoEm(Q, 1, x + 60, RE.mesa + 6); }
  LU.boca = 'sorriso';
  if (t > I('3f') - 0.2 && t < E('3f')) { P[3].ik(-1, 10 + Math.abs(Math.sin(t * 10)) * 12, -190); P[3].ik(1, -10 - Math.abs(Math.sin(t * 10)) * 12, -190); P[3].boca = 'sorriso'; P[3].sorrisoW = 1.2; }
  P[0].headY += Math.abs(Math.sin(t * 5)) * 10; P[0].boca = 'sorriso'; P[0].olhoTam *= 1.05;   // o estagiário concorda com tudo
  if (t > I('3h') && t < C3.triste) { LU.boca = 'bico'; LU.blush = 0.6; LU.tremor = 0.25; const [hx, hy] = LU.cabeca(); LU.frente = [true, false]; maoEm(LU, -1, hx, hy + 36); LU.palp = 0.3; LU.olhar = [0, 0.5]; }
  if (t > C3.triste) { LU.boca = 'reta'; LU.exp = 'preocupado'; LU.olhar = [1, -0.2]; P[6].exp = 'preocupado'; P[6].boca = 'reta'; P[6].olhar = [0.2, 0.8]; P[6].rostoX = 0; P[6].palp = 0.3; }
  let cam;
  const fase = corta(t, [[C3.reuniao, 'chefe'], [I('3f') - 0.3, 'colega'], [I('3g') - 0.3, 'estag'], [I('3h') - 0.2, 'lucas'], [C3.triste, 'triste']]);
  if (fase === 'chefe') { const [hx, hy] = CH.cabeca(); const v = prog(t, C3.reuniao, I('3f') - 0.3); cam = [lerp(600, hx, v), lerp(1380, hy + 250, v), lerp(1.0, 1.7, easeInOut(v))]; }
  else if (fase === 'colega') { const [hx, hy] = P[3].cabeca(); cam = [hx + 80, hy + 150, 1.8]; }
  else if (fase === 'estag') { const [hx, hy] = P[0].cabeca(); cam = [hx - 40, hy + 160, 1.8]; }
  else if (fase === 'lucas') { const [hx, hy] = LU.cabeca(); cam = [hx + 60, hy + 120, 2.2]; }
  else { const v = prog(t, C3.triste, c3.fim); const [hx, hy] = P[6].cabeca(); cam = [lerp(600, hx - 40, easeInOut(v)), lerp(1380, hy + 160, easeInOut(v)), lerp(1.0, 1.9, easeInOut(v))]; }
  st.setCam(...cam);
  reuniao(st, t, { barras: sstep(C3.reuniao, C3.reuniao + 2, t), extra: c => CH.draw(c, t), pessoas: c => { for (const [Q] of mesa) Q.draw(c, t); }, mesa: c => { for (const x of [180, 400, 900, 1100]) { rrect(c, x - 40, RE.mesa - 10, 80, 10, 2, '#fbfaf4', { lw: 2 }); } } });
  if (fase === 'triste') desatura(st, 0.25 * prog(t, C3.triste, c3.fim));
  pens(st, t, CH, 'Se eles soubessem quanto eu ganho...', pal('3e', 5), E('3e') + 0.4, { dx: 40 });
  pens(st, t, P[3], 'Eu teria feito muito melhor.', pal('3f', 3), E('3f') + 0.3, { dx: 60 });
  pens(st, t, P[0], 'Almoço... almoço... almoço...', pal('3g', 5), E('3g') + 0.3, { dx: -40 });
  pens(st, t, P[6], 'Se ele falar "sinergia" mais uma vez, eu grito.', I('3h') + 0.6, E('3h') - 0.6, { dx: -60, escala: 0.9, larg: 460 });
  pens(st, t, P[6], 'Ninguém aqui sabe que eu chorei no banheiro hoje.', C3.triste + 2.5, c3.fim - 0.2, { dx: -60, tema: 'escuro' });
} }) };

// =============================== CENA 4 — QUANDO A VERDADE COMEÇA A MACHUCAR (190–255) ===============================
const C4 = { lucas: I('4g') - 0.2, ultima: pal('4i', 15) };
export const c4 = { inicio: 190, fim: 255, criar: st => ({ desenhar(t) {
  const u = prog(t, c4.inicio, c4.fim), frio = sstep(I('4c'), I('4i'), t);
  const seat = RS.mesa + 14, pes = CHAO - seat;
  base(MA, 0, 0, t, 2); sentado(MA, 700, seat, pes); MA.olhar = [-1, 0]; MA.rostoX = -10; MA.boca = 'sorriso'; MA.frente = [true, true]; MA.ik(-1, -40, -120); MA.ik(1, 40, -120);
  base(LU, 0, 0, t, 1); sentado(LU, 380, seat, pes); LU.olhar = [1, 0]; LU.rostoX = 10; LU.boca = 'sorriso'; LU.frente = [true, true]; LU.ik(-1, -40, -120); LU.ik(1, 40, -120);
  if (t < I('4c')) { fala(MA, t, I('4b') + 0.5, E('4b') + 2); if (Math.sin(t * 0.7) > 0.4) { MA.exp = 'feliz'; MA.boca = 'aberta'; } if (t > F('4b', 0.6) && t < F('4b', 0.85)) { const [hx, hy] = MA.cabeca(); maoEm(MA, 1, hx + 60, hy - 30); MA.frente = [true, false]; } }
  else { papo(MA, t, 1); MA.boca = MA.boca === 'sorriso' ? 'reta' : MA.boca; LU.olhar = [0.6, -1]; LU.rostoX = 6; LU.boca = 'reta'; }
  if (t > I('4d')) { MA.boca = 'reta'; MA.olhar = [-0.6, 0.6]; MA.palp = 0.2; LU.exp = 'preocupado'; }
  if (t > I('4h')) { LU.exp = 'normal'; LU.boca = 'forcado'; LU.sorrisoW = 0.45; LU.olhar = [Math.sin(t * 1.3) > 0 ? 0.7 : 0.5, Math.sin(t * 1.3) > 0 ? -1 : 0]; if (Math.floor(t * 0.8) % 3 === 0) fala(LU, t, Math.floor(t * 0.8) / 0.8, Math.floor(t * 0.8) / 0.8 + 0.5, 'reta'); }
  if (t > I('4i')) { MA.olhar = [0, 1]; MA.rostoX = 0; MA.palp = 0.35; MA.boca = 'triste'; choro(MA, sstep(I('4i'), C4.ultima, t) * 0.7); }
  let cam;
  if (t < I('4c')) { const v = prog(t, c4.inicio, I('4c')); cam = [lerp(540, 600, v), lerp(1350, 1320, v), lerp(0.9, 1.5, easeInOut(v))]; }
  else if (t < C4.lucas) { const [hx, hy] = MA.cabeca(); const v = prog(t, I('4c'), C4.lucas); cam = [lerp(560, hx, v), lerp(1320, hy + 60, v), lerp(1.5, 2.1, easeInOut(v))]; }
  else if (t < I('4i')) { const [hx, hy] = LU.cabeca(); const v = prog(t, C4.lucas, I('4i')); cam = [hx + 30, hy + 60, lerp(2.4, 2.8, v)]; }
  else { const v = prog(t, I('4i'), c4.fim), [hx, hy] = MA.cabeca(); cam = [lerp(560, hx, easeInOut(v)), lerp(1320, hy + 120, easeInOut(v)), lerp(1.4, 2.2, easeInOut(v))]; }
  st.setCam(...cam);
  restaurante(st, t, { frio, extra: c => { LU.draw(c, t); MA.draw(c, t); }, mesa: c => { const y = RS.mesa; prato(c, 400, y + 4, 1 - 0.4 * frio); prato(c, 700, y + 4, 1); taca(c, 520, y + 4); taca(c, 600, y + 4, '#d8c070'); vela(c, 560, y + 2, t, 1); LU.drawArms(c, t); MA.drawArms(c, t); } });
  desatura(st, 0.3 * frio);
  pens(st, t, MA, 'Será que ele ainda gosta de mim como antes?', I('4d'), E('4d') + 0.4, { dx: 40 });
  pens(st, t, MA, 'Ele anda tão distante...', I('4e'), E('4e') + 0.2, { dx: 60 });
  pens(st, t, MA, 'Talvez eu esteja exagerando de novo.', I('4f'), E('4f') + 0.6, { dx: 40 });
  pens(st, t, MA, 'Acho que estou perdendo ele.', C4.ultima, c4.fim - 0.2, { dx: 40, tema: 'escuro' });
} }) };

// =============================== CENA 5 — O PIOR LUGAR DO MUNDO (255–325) ===============================
const C5 = { sala: F('5b', 0.38), porta: I('5c') - 0.2, cozinha: I('5d') - 0.3, olha: pal('5e', 3), frase: I('5f'), lembra: I('5g') - 0.6, volta: I('5h') + 1.2 };
function fotosParede(c, t) {
  fotoAntiga(c, 260, 440, 200, 260, (cc, w, h) => { base(FMJ, w / 2, h + 120, t, 0); FMJ.s = 0.6; FMJ.boca = 'sorriso'; FMJ.exp = 'feliz'; FMJ.ik(-1, 20, -160); FMJ.ik(1, -20, -170); FMJ.semSombra = true; FMJ.draw(cc, t); circle(cc, w / 2, h - 30, 26, '#fbf7ef', { lw: 3 }); }, -0.04);
  fotoAntiga(c, 540, 400, 240, 200, (cc, w, h) => { base(FLK, w / 2, h + 40, t, 0); FLK.s = 0.42; FLK.boca = 'aberta'; FLK.exp = 'feliz'; FLK.bracos(2.4, 0.2, 2.4, 0.2); FLK.semSombra = true; FLK.draw(cc, t); }, 0.03);
  fotoAntiga(c, 860, 460, 180, 230, (cc, w, h) => { base(FLK, w / 2 - 30, h + 20, t, 0); FLK.s = 0.38; FLK.boca = 'sorriso'; FLK.semSombra = true; FLK.maoD = desenhoMao; FLK.ik(1, 40, -200); FLK.draw(cc, t); }, -0.02);
  fotoAntiga(c, 1100, 420, 260, 190, (cc, w, h) => { for (const [Q, x, s] of [[FMJ, w * 0.35, 0.42], [FLK, w * 0.68, 0.32]]) { base(Q, x, h + 60, t, 0); Q.s = s; Q.boca = 'sorriso'; Q.semSombra = true; Q.draw(cc, t); } }, 0.05);
}
export const c5 = { inicio: 255, fim: 325, criar: st => ({ desenhar(t) {
  if (t < C5.sala) {   // chega na casa da mãe: o portão que range
    const u = prog(t, c5.inicio, C5.sala);
    base(LU, lerp(-200, 560, sstep(0, 0.75, u)), 1760, t, 1); if (u < 0.75) anda(LU, t, 5.5); LU.boca = 'sorriso'; LU.olhar = [1, -0.2]; LU.rostoX = 8; LU.maoD = sacola;
    if (u > 0.55) { LU.frente = [false, true]; maoEm(LU, 1, 600, 1500); }
    st.setCam(lerp(300, 560, u), 1380, lerp(1.0, 1.2, u));
    frenteCasa(st, t, { portao: sstep(0.55, 0.85, u), extra: c => LU.draw(c, t) });
    return;
  }
  if (t < C5.porta) {   // as fotos antigas, o sofá com a capa de crochê (a câmera passeia)
    const u = easeInOut(prog(t, C5.sala, C5.porta)); st.setCam(lerp(380, 1180, u), lerp(700, 1200, u), lerp(1.6, 1.15, u));
    salaMae(st, t, { fotos: c => fotosParede(c, t) });
    return;
  }
  if (t < C5.cozinha) {   // ela abre a porta com aquele sorriso e o abraça
    const u = prog(t, C5.porta, C5.cozinha), ab = sstep(0.4, 0.75, u);
    base(MAE, 550, 1700, t, 2); MAE.boca = 'aberta'; MAE.exp = 'feliz'; MAE.blush = 0.5; MAE.alpha = sstep(0.05, 0.25, u);
    base(LU, lerp(860, 700, ab), 1720, t, 1); LU.boca = 'sorriso'; LU.sorrisoW = 1.2; LU.olhar = [-1, 0]; LU.rostoX = -10; LU.maoD = sacola;
    if (ab > 0) { MAE.frente = [true, true]; maoEm(MAE, -1, LU.x - 30, 1500); maoEm(MAE, 1, LU.x + 60, 1480); LU.frente = [true, false]; maoEm(LU, -1, MAE.x - 40, 1470); MAE.exp = 'fechado'; MAE.boca = 'sorriso'; LU.exp = 'fechado'; LU.headTilt = -0.12; MAE.headTilt = 0.1; MAE.lean = 0.08; }
    else MAE.bracos(1.7, 0.3, 1.7, 0.3);
    st.setCam(lerp(680, 640, u), 1300, lerp(1.4, 1.75, u));
    frenteCasa(st, t, { portao: 1, porta: sstep(0, 0.2, u), extra: c => { MAE.draw(c, t); LU.draw(c, t); } });
    return;
  }
  if (t < C5.lembra) {   // a cozinha: o prato favorito, as novidades do bairro... e a frase
    const u = prog(t, C5.cozinha, C5.lembra), y = MU.balcao, pausa = sstep(C5.frase, C5.frase + 1.5, t);
    base(MAE, 840, 1700, t, 2); MAE.avental = true; MAE.frente = [false, true]; MAE.maoD = colherMao; const mx = Math.sin(t * lerp(5, 1.2, pausa)) * 26; { const [hx, hy] = MAE.cabeca(); maoEm(MAE, 1, MAE.x - 90 + mx, hy + 230); }
    MAE.olhar = [-1, 0]; MAE.rostoX = -10; MAE.boca = 'sorriso'; if (t < C5.olha) fala(MAE, t, I('5d') + 0.4, E('5d')); MAE.headY += Math.sin(t * 3) * 3;
    base(LU, 380, 1720, t, 1); LU.olhar = [1, 0]; LU.rostoX = 10; LU.boca = 'sorriso'; 
    if (t > I('5e') && t < C5.olha) { LU.exp = 'feliz'; LU.boca = 'aberta'; LU.jump = Math.abs(Math.sin(t * 9)) * 6; }
    if (t > C5.olha) { LU.olhar = [0.9, -1]; LU.rostoX = 8; LU.boca = 'reta'; LU.exp = 'normal'; LU.olhoTam *= 1.05; }
    if (t > C5.frase + 1) { LU.mareja = sstep(C5.frase + 1, C5.lembra, t) * 0.8; LU.palp = 0.15; }
    let cam;
    if (t < C5.frase) { const v = prog(t, C5.cozinha, C5.frase); cam = [lerp(640, 620, v), lerp(1340, 1300, v), lerp(1.2, 1.35, v)]; }
    else { const v = easeInOut(prog(t, C5.frase + 1.2, C5.lembra)); const [hx, hy] = LU.cabeca(); cam = [lerp(620, hx + 20, v), lerp(1300, hy + 40, v), lerp(1.35, 2.9, v)]; }
    st.setCam(...cam);
    cozinhaCasa(st, t, { fogo: 1, dia: 1, extra: c => { MAE.draw(c, t); LU.draw(c, t); } });
    tinta(st, '#ffc890', 0.35, 'soft-light'); luz(st, 540, 500, 900, '#ffd090', 0.25);
    pens(st, t, MAE, 'Ele está mais magrinho...', F('5d', 0.4), F('5d', 0.72), { dx: 30, escala: 0.9 });
    pens(st, t, MAE, 'Fiz do jeitinho que ele gosta.', F('5d', 0.76), E('5d') + 0.3, { dx: 30, escala: 0.9 });
    pens(st, t, MAE, 'Queria que ele ainda fosse aquele menino que me contava tudo.', C5.frase, C5.lembra + 0.3, { dx: -60, tema: 'dourado', larg: 560, escala: 1.3 });
    return;
  }
  if (t < C5.volta) {   // a lembrança: ele chegando da escola correndo, falando sem parar
    const u = prog(t, C5.lembra, C5.volta);
    base(MAEJ, 1050, 1720, t, 2); MAEJ.boca = 'sorriso'; MAEJ.exp = u > 0.45 ? 'feliz' : 'normal'; MAEJ.olhar = [-1, 0.6]; MAEJ.rostoX = -10;
    const xk = lerp(-100, 860, easeOut(sstep(0, 0.35, u)));
    base(LUK, xk, 1740, t, 1); LUK.olhar = [1, -0.5]; LUK.rostoX = 10; if (u < 0.35) { anda(LUK, t, 11); LUK.jump = Math.abs(Math.sin(t * 11)) * 16; } fala(LUK, t, lerp(C5.lembra, C5.volta, 0.2), lerp(C5.lembra, C5.volta, 0.75), 'sorriso');
    if (u > 0.4) { LUK.maoD = desenhoMao; LUK.frente = [false, true]; LUK.ik(1, 60, -290); LUK.jump = Math.abs(Math.sin(t * 6)) * 8; MAEJ.frente = [true, false]; maoEm(MAEJ, -1, xk + 30, 1460); }
    if (u > 0.78) { MAEJ.frente = [true, true]; maoEm(MAEJ, -1, xk - 40, 1560); maoEm(MAEJ, 1, xk + 50, 1540); MAEJ.lean = -0.1; MAEJ.exp = 'fechado'; LUK.exp = 'feliz'; LUK.boca = 'aberta'; }
    st.setCam(lerp(760, 920, u), 1360, lerp(1.35, 1.6, u));
    salaMae(st, t, { sol: 1.2, fotos: c => fotosParede(c, t), extra: c => { MAEJ.draw(c, t); LUK.draw(c, t); } });
    tinta(st, '#e8b878', 0.4, 'color'); st.overlay('#fff4e0', 0.12); st.vignette(0.6);
    return;
  }
  // volta ao presente: o almoço servido, ele com os olhos marejados
  const u = prog(t, C5.volta, c5.fim), seat = PS.mesa + 14, pes = CHAO - seat;
  base(LU, 0, 0, t, 1); sentado(LU, 420, seat, pes); LU.frente = [true, true]; LU.ik(-1, -30, -120); LU.ik(1, 30, -120); LU.olhar = [1, -0.3]; LU.rostoX = 10; LU.mareja = 0.8; LU.boca = 'reta'; LU.palp = 0.2;
  base(MAE, lerp(820, 720, sstep(0, 0.3, u)), 1700, t, 2); MAE.avental = true; MAE.olhar = [-1, 0.5]; MAE.rostoX = -10; MAE.boca = 'sorriso'; MAE.frente = [true, false]; maoEm(MAE, -1, lerp(640, 470, sstep(0.1, 0.4, u)), PS.mesa - 10); papo(MAE, t, 2);
  if (u > 0.6) { LU.boca = 'sorriso'; LU.sorrisoW = 0.6; }
  st.setCam(lerp(600, 560, u), lerp(1340, 1360, u), lerp(1.55, 1.3, easeInOut(u)));
  salaMae(st, t, { fotos: c => fotosParede(c, t), extra: c => { LU.draw(c, t); MAE.draw(c, t); const y = PS.mesa; rrect(c, 140, y, 900, 34, 10, '#f4ecd8', { lw: 5 }); shape(c, cc => { cc.moveTo(150, y + 30); cc.lineTo(1030, y + 30); cc.lineTo(1010, y + 160); cc.lineTo(170, y + 160); cc.closePath(); }, '#e8c8a8', { lw: 4 }); for (let i = 0; i < 8; i++) line(c, [[180 + i * 110, y + 34], [190 + i * 110, y + 160]], 'rgba(200,100,80,0.3)', 6); prato(c, lerp(620, 440, sstep(0.1, 0.4, u)), y + 2, 1); panela(c, 820, y + 4, t, 0.8); LU.drawArms(c, t); MAE.drawArms(c, t); } });
} }) };

// =============================== CENA 6 — O SEGREDO QUE NINGUÉM DEVERIA CONHECER (325–395) ===============================
const C6 = { rua: I('6a') - 0.7, quarto: I('6c') - 0.3, sobrecarga: I('6d') - 0.3, espelho: I('6e') - 0.4, letras: [I('6h') - 3.0, I('6h') + 3.5] };
const MURMURIO = ['Ele sumiu de novo.', 'Será que ele tá bem?', 'Preciso pagar o aluguel.', 'Ninguém me liga.', 'Por que ele não responde?', 'Que barulho é esse?', 'Eu não aguento mais.', 'Será que fiz algo errado?', 'Amanhã tem tudo de novo.', 'Ele nem atende mais.'];
export const c6 = { inicio: 325, fim: 395, criar: st => ({ desenhar(t) {
  if (t < C6.quarto) {   // voltando para casa: as frases não param
    const u = prog(t, C6.rua, C6.quarto), x = 400 + (t - C6.rua) * 40;
    base(LU, x, 1720, t, 1); anda(LU, t, 4); LU.fone = true; LU.olhar = [0.3, 0.9]; LU.boca = 'reta'; LU.palp = 0.3; LU.exp = 'preocupado';
    if (t > I('6b') + 3) { LU.walk = null; LU.frente = [true, true]; const [hx, hy] = LU.cabeca(); maoEm(LU, -1, hx - 72, hy + 6); maoEm(LU, 1, hx + 72, hy + 6); LU.exp = 'fechado'; LU.tremor = 0.15; }
    const [hx, hy] = LU.cabeca();
    const g = multidao(RUA1, t, hx);
    st.setCam(hx, hy + lerp(400, 200, u), lerp(1.2, 1.9, easeInOut(u)));
    centro(st, t, { k: 0.65, extra: c => { for (const Q of g) if (Q.y < 1720) Q.draw(c, t); LU.draw(c, t); }, frente: c => { for (const Q of g) if (Q.y >= 1720) Q.draw(c, t); } });
    g.forEach((Q, i) => pens(st, t, Q, MURMURIO[i], I('6b') + i * 0.6, C6.quarto - 0.2, { escala: lerp(0.75, 1, prog(t, I('6b'), C6.quarto)), larg: 380, tema: 'escuro', seed: i }));
    return;
  }
  if (t < C6.espelho) {   // o quarto: cortinas fechadas, mensagens ignoradas, os dias passando
    const u = prog(t, C6.quarto, C6.espelho), dias = (t - C6.quarto) / 4.5, dia = 0.5 + 0.5 * Math.sin(dias * TAU), d = Math.floor(dias);
    const pose = d % 3; base(LU, 0, 0, t, 1); LU.costas = false; LU.palp = 0.35; LU.opaco = 0.4; LU.boca = 'reta'; LU.olhar = [0, 0.6];
    if (t < C6.quarto + 2.2) { base(LU, lerp(QL.jan + 100, QL.jan + 220, prog(t, C6.quarto, C6.quarto + 2.2)), 1720, t, 1); LU.costas = true; LU.ik(-1, -120, -330); LU.ik(1, 120, -330); }
    else if (pose === 0 || t > C6.sobrecarga) { sentado(LU, 520, QL.colchao + 10, CHAO - QL.colchao - 10); LU.frente = [true, true]; LU.ik(-1, -20, -130); LU.ik(1, 20, -130); LU.lean = 0.06; LU.headY += 10; }
    else if (pose === 1) { sentado(LU, 1560, QL.mesa + 10, CHAO - QL.mesa - 10); LU.olhar = [0.2, 0.4]; LU.palp = 0.45; }
    else { LU.lean = -Math.PI / 2; LU.x = QL.cama0 + 60 + 296 * LU.s; LU.y = QL.colchao - 40; LU.semPernas = true; LU.semSombra = true; LU.olhar = [0, -1]; LU.ik(1, 40, -190); LU.ik(-1, -30, -170); }
    const cort = t < C6.quarto + 2.2 ? sstep(C6.quarto + 0.3, C6.quarto + 2, t) : 1;
    const zap = Math.floor(t * 1.3) % 3 === 0 ? 1 : 0;
    st.setCam(lerp(1100, 700, sstep(0, 0.25, u)), lerp(1250, 1300, u), lerp(1.0, 1.25, u));
    quartoLucas(st, t, { dia, cortina: 0.0 + cort, bagunca: sstep(0.1, 0.6, u), tela: 0.3, extra: c => { LU.draw(c, t); c.save(); c.translate(780, QL.colchao + 6); rrect(c, -34, -14, 68, 22, 6, '#16161c', { lw: 3 }); if (zap) { glow(c, 0, -10, 70, '#a8c8ff', 0.9); } c.restore(); } });
    if (t > C6.sobrecarga) { const v = prog(t, C6.sobrecarga, C6.espelho); MURMURIO.forEach((m, i) => { const r = rng(i * 7), a = C6.sobrecarga + i * 0.6; const px = 150 + r() * 780, py = 300 + r() * 900 + Math.sin(t * 0.7 + i) * 30; if (t > a) bolha(st, px, py, m, { k: sstep(a, a + 0.5, t), sai: sstep(C6.espelho - 0.8, C6.espelho, t), t, seed: i, tema: 'escuro', escala: lerp(0.7, 1.05, v), larg: 380, alt: 0 }); }); st.overlay('#0a0a18', 0.25 * v); }
    return;
  }
  // o espelho na madrugada: o próprio pensamento
  const u = prog(t, C6.espelho, c6.fim);
  let cabR = [540, 900];
  const reflexo = c => { base(LU, 540, 1500, t, 1); LU.s *= 1.6; LU.olhar = [0, 0]; LU.boca = 'reta'; LU.palp = 0.25; LU.opaco = 0.3; LU.exp = 'normal';
    if (t > I('6f')) { LU.olhar = [0, -1]; LU.olhoTam *= 1.05; } if (t > C6.letras[0]) { LU.olhar = [0, -1]; LU.exp = 'normal'; LU.olhoTam *= 1.12; LU.boca = 'o'; LU.opaco = 0; } if (t > C6.letras[1] + 3) { LU.mareja = 0.7; LU.boca = 'reta'; LU.olhar = [0, -0.6]; }
    LU.draw(c, t); cabR = LU.cabeca(); };
  const costas = c => { base(LU, 820, CHAO + 420, t, 1); LU.s = 1.55; LU.costas = true; LU.semSombra = true; LU.draw(c, t); LU.costas = false; };
  st.setCam(lerp(560, 540, u), lerp(1080, 1020, u), lerp(1.4, 2.0, easeInOut(u)));
  banheiro(st, t, { reflexo, agua: 0, frente: costas });
  tinta(st, '#2a3a6a', 0.45); st.overlay('#000010', 0.15);
  // o pensamento dele aparece letra por letra, acima do reflexo (camada do espelho, p = 0.94)
  const pos = [cabR[0], cabR[1] - 230];
  pens(st, t, LU, 'E se o problema nunca foi o que os outros pensam... mas o que eu não falo?', C6.letras[0], c6.fim - 0.3, { pos, p: 0.94, digita: C6.letras, tema: 'escuro', larg: 560 });
} }) };

// =============================== CENA 7 — O ÚLTIMO PENSAMENTO (395–515) ===============================
const BX = 560, BANCO = CHAO - 110;
const C7 = { praca: I('7b') - 0.3, naoLe: F('7d', 0.55), fala: I('7e'), ela: F('7g', 0.4), riem: I('7i'), maos: I('7j') - 0.3, aconteceu: I('7k') + 0.6, todos: I('7m') - 0.2, ceu: I('7n') - 0.2, olha: I('7o') - 0.2, mae: F('7q', 0.42) };
function banco(t) {
  base(MA, 0, 0, t, 2); sentado(MA, BX + 110, BANCO - 20, CHAO - BANCO + 20); MA.ik(-1, -30, -130); MA.ik(1, 30, -130); MA.olhar = [0.2, 0.3]; MA.boca = 'reta';
  base(LU, 0, 0, t, 1); sentado(LU, BX - 110, BANCO - 20, CHAO - BANCO + 20); LU.ik(-1, -30, -130); LU.ik(1, 30, -130); LU.olhar = [0.2, 0.3]; LU.boca = 'reta';
}
const PRACA = [{ Q: P[1], x0: 0, v: 60, y: 1900, o: 1 }, { Q: P[4], x0: 900, v: -70, y: 1920, o: 2 }, { Q: P[7], x0: 1700, v: 50, y: 1890, o: 3 }];
export const c7 = { inicio: 395, fim: 515, criar: st => ({ desenhar(t) {
  if (t < C7.praca) {   // de manhã: abre a cortina e manda a mensagem
    const u = prog(t, c7.inicio, C7.praca);
    base(LU, 0, 0, t, 1); sentado(LU, 520, QL.colchao + 10, CHAO - QL.colchao - 10); LU.maoD = celularP(1); LU.frente = [false, true]; LU.ik(1, 20, -200); LU.olhar = [0, 1]; LU.boca = 'reta'; LU.exp = 'normal'; LU.palp = 0.1;
    if (u > 0.6) { LU.boca = 'sorriso'; LU.sorrisoW = 0.5; LU.olhar = [0.6, -0.4]; LU.ik(1, 40, -150); }
    const [hx, hy] = LU.cabeca();
    st.setCam(lerp(900, hx + 80, u), lerp(1200, hy + 120, u), lerp(1.0, 1.9, easeInOut(u)));
    quartoLucas(st, t, { dia: 1, cortina: 1 - sstep(0, 0.3, u), bagunca: 0.6, extra: c => LU.draw(c, t) });
    if (u > 0.3) st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy + 120, 200, '#a8c8ff', 0.5); c.restore(); });
    return;
  }
  if (t < C7.maos) {   // na praça: silêncio, as frases nervosas dela, ele decide não ler, e eles conversam
    banco(t);
    const g = multidao(PRACA, t, 560);
    if (t < C7.praca + 2.5) { LU.reset(); base(LU, lerp(-150, BX - 110, prog(t, C7.praca, C7.praca + 2.4)), 1760, t, 1); anda(LU, t, 5); LU.olhar = [1, 0]; LU.rostoX = 10; LU.boca = 'reta'; MA.olhar = [-1, 0]; MA.rostoX = -10; }
    if (t > C7.naoLe && t < C7.fala) { LU.exp = 'fechado'; LU.headY += Math.sin(t * 4) * 3; LU.boca = 'reta'; }
    if (t > C7.fala) { LU.olhar = [1, 0]; LU.rostoX = 10; MA.olhar = [-1, 0]; MA.rostoX = -10; LU.boca = 'reta'; if (t < I('7g')) { fala(LU, t, I('7e') + 1.5, E('7f'), 'reta'); LU.frente = [false, true]; LU.ik(1, 60 + Math.sin(t * 3) * 20, -200); MA.exp = t > F('7f', 0.6) ? 'choque' : 'normal'; MA.boca = t > F('7f', 0.6) ? 'o' : 'reta'; } }
    if (t > I('7g')) { MA.exp = 'normal'; MA.palp = 0.2; MA.mareja = sstep(I('7h'), E('7h'), t) * 0.7; fala(MA, t, C7.ela, E('7h'), 'reta'); LU.mareja = 0.3; }
    if (t > C7.riem) { MA.exp = 'feliz'; LU.exp = 'feliz'; MA.boca = 'aberta'; LU.boca = 'aberta'; if (t > F('7i', 0.45)) { MA.exp = 'normal'; LU.exp = 'normal'; MA.boca = 'sorriso'; LU.boca = 'sorriso'; MA.mareja = 0.8; LU.mareja = 0.7; MA.frente = [true, false]; const [hx, hy] = MA.cabeca(); maoEm(MA, -1, hx - 30, hy + 10); MA.headTilt = -0.12; LU.headTilt = 0.1; } }
    let cam;
    if (t < I('7d')) { const v = prog(t, C7.praca, I('7d')); cam = [560, lerp(1300, 1380, v), lerp(0.95, 1.25, easeInOut(v))]; }
    else if (t < C7.fala) { const [hx, hy] = MA.cabeca(); const v = prog(t, I('7d'), C7.fala); cam = [lerp(560, hx - 80, v), lerp(1380, hy + 150, v), lerp(1.25, 1.7, easeInOut(v))]; }
    else if (t < I('7g')) { const [hx, hy] = LU.cabeca(); cam = [hx + 80, hy + 120, lerp(1.9, 2.1, prog(t, C7.fala, I('7g')))]; }
    else if (t < C7.riem) { const [hx, hy] = MA.cabeca(); cam = [hx - 80, hy + 120, lerp(1.9, 2.15, prog(t, I('7g'), C7.riem))]; }
    else { const v = prog(t, C7.riem, C7.maos); cam = [560, lerp(1340, 1320, v), lerp(1.45, 1.6, v)]; }
    st.setCam(...cam);
    praca(st, t, { k: 0, extra: c => { carrinhoPipoca(c, 1350, CHAO, t); bancoPraca(c, BX, BANCO); LU.draw(c, t); MA.draw(c, t); }, frente: c => { for (const Q of g) Q.draw(c, t); } });
    const ds = sstep(C7.naoLe, C7.naoLe + 1.5, t);
    if (t > I('7d') - 0.2 && t < C7.fala + 0.5) { const fr = ['Fala alguma coisa...', 'E se ele quiser terminar?', 'Respira.', 'Será que eu fiz algo errado?']; fr.forEach((f, i) => { const a = I('7d') + i * 1.6; pens(st, t, MA, f, a, Math.min(a + 2.6, C7.fala + 0.5), { dx: 40 - i * 30, desf: ds, seed: i }); }); }
    return;
  }
  if (t < C7.todos) {   // ele segura a mão dela... e as frases dela viram fumaça
    const u = prog(t, C7.maos, C7.todos);
    if (t < C7.aconteceu) {   // close nas mãos: a dele encontra a dela no banco
      const v = easeInOut(prog(t, C7.maos, C7.maos + 1.6));
      banco(t); MA.olhar = [-0.6, 0.8]; MA.rostoX = -6; LU.olhar = [0.6, 0.8]; LU.rostoX = 6; MA.boca = 'reta'; LU.boca = 'reta'; MA.frente = [true, false]; LU.frente = [false, true];
      maoEm(MA, -1, BX + 10, BANCO - 40); maoEm(LU, 1, lerp(BX - 90, BX + 6, v), lerp(BANCO - 60, BANCO - 36, v));
      st.setCam(BX, BANCO - 60, 2.6);
      praca(st, t, { desf: 3, extra: c => { bancoPraca(c, BX, BANCO); LU.draw(c, t); MA.draw(c, t); } });
      return;
    }
    banco(t); MA.olhar = [-1, 0]; MA.rostoX = -10; LU.olhar = [1, 0]; LU.rostoX = 10; MA.boca = 'sorriso'; LU.boca = 'sorriso'; MA.frente = [true, false]; LU.frente = [false, true]; maoEm(MA, -1, BX + 10, BANCO - 40); maoEm(LU, 1, BX + 6, BANCO - 36); MA.mareja = 0.4;
    const [hx, hy] = MA.cabeca();
    st.setCam(lerp(hx - 60, 560, u), lerp(hy + 120, 1300, u), lerp(1.9, 1.3, easeInOut(u)));
    praca(st, t, { k: 0, extra: c => { carrinhoPipoca(c, 1350, CHAO, t); bancoPraca(c, BX, BANCO); LU.draw(c, t); MA.draw(c, t); } });
    pens(st, t, MA, 'Ele voltou.', C7.aconteceu, E('7l'), { dx: 40, fumaca: 3.5, tema: 'dourado' });
    return;
  }
  if (t < C7.mae) {   // as frases da praça somem uma por uma, o céu fica limpo; ele só observa
    banco(t); LU.olhar = [Math.sin(t * 0.4) * 0.8, -0.2]; LU.rostoX = Math.sin(t * 0.4) * 8; LU.boca = 'sorriso'; MA.headTilt = -0.15; MA.olhar = [0.3, 0.2]; MA.boca = 'sorriso'; MA.exp = t > I('7p') ? 'fechado' : 'normal';
    const pip = P[9]; base(pip, 1500, 1720, t, 3); pip.olhar = [-1, 0]; pip.boca = 'sorriso';
    base(SEN, -250, 0, t, 4); sentado(SEN, -250, BANCO - 20, CHAO - BANCO + 20); SEN.olhar = [1, -0.4]; SEN.boca = 'sorriso'; SEN.exp = 'feliz';
    const kids = [[FI, 150], [LUK, 300]]; kids.forEach(([Q, x], i) => { base(Q, x + Math.sin(t * 1.5 + i * 2) * 120, 1800, t, i); anda(Q, t, 9, i); Q.jump = Math.abs(Math.sin(t * 6 + i)) * 30; Q.exp = 'feliz'; Q.boca = 'aberta'; Q.maoD = i ? null : (c => balao(c, 0, -280, '#e2473a', t)); });
    const g = multidao(PRACA, t, 560);
    const u = prog(t, C7.todos, C7.mae);
    let cam;
    if (t < C7.ceu) cam = [lerp(700, 500, u * 2), 1340, 0.85];
    else if (t < C7.olha) { const v = prog(t, C7.ceu, C7.olha); cam = [560, lerp(1300, 820, easeInOut(sstep(0, 0.4, v))), lerp(0.85, 0.7, v)]; }
    else { const v = prog(t, C7.olha, C7.mae); const [hx, hy] = LU.cabeca(); cam = [lerp(560, hx + 120, easeInOut(sstep(0, 0.3, v))), lerp(820, hy + 200, easeInOut(sstep(0, 0.3, v))), lerp(0.7, 1.5, easeInOut(sstep(0, 0.3, v)))]; if (v > 0.25) { LU.olhar = [Math.sin(t * 0.5), 0]; LU.rostoX = Math.sin(t * 0.5) * 10; } }
    st.setCam(...cam);
    praca(st, t, { k: 0, extra: c => { bancoPraca(c, -250, BANCO); SEN.draw(c, t); carrinhoPipoca(c, 1350, CHAO, t); pip.draw(c, t); bancoPraca(c, BX, BANCO); LU.draw(c, t); MA.draw(c, t); for (const [Q] of kids) Q.draw(c, t); }, frente: c => { for (const Q of g) Q.draw(c, t); } });
    const s0 = I('7m');
    pens(st, t, pip, 'Hoje está vendendo bem!', C7.todos, pal('7m', 6) + 2.2, { fumaca: 2.2, escala: 0.85, larg: 360 });
    pens(st, t, FI, 'Mais alto! Mais alto!', C7.todos + 0.4, pal('7m', 8) + 2.2, { fumaca: 2.2, escala: 0.85, larg: 360 });
    pens(st, t, SEN, 'Que tarde bonita.', C7.todos + 0.8, pal('7m', 10) + 2.2, { fumaca: 2.2, escala: 0.85, larg: 360 });
    // o céu da cidade: dezenas de frases subindo e se desfazendo
    if (t > C7.ceu - 1 && t < C7.olha + 1) { const v = prog(t, C7.ceu - 1, C7.olha + 1); for (let i = 0; i < 18; i++) { const r = rng(i + 50), px = 80 + r() * 920, py = 200 + r() * 900 - v * 300; bolha(st, px, py, ['Será?', 'Tomara.', 'Tô com fome.', 'Saudade.', 'Que dia!', 'Vai dar certo.', 'Hmm...', 'Ai, ai.', 'Será que chove?'][i % 9], { k: 1, sai: sstep(0.15 + i * 0.035, 0.45 + i * 0.03, v), t, seed: i, escala: 0.7, alt: 0 }); } st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 60; i++) { const r = rng(i + 300); circle(c, r() * 1600 - 300, 1400 - ((t * 60 + r() * 1400) % 1400), 4, `rgba(255,250,220,${0.6 * win(v, 0.1, 0.3, 0.8, 1)})`, { stroke: null }); } c.restore(); }); }
    return;
  }
  // ele liga para a mãe e conta tudo; ela ri, chora e promete o prato favorito
  const u = prog(t, C7.mae, c7.fim);
  if (u < 0.4) { banco(t); LU.maoD = celularP(0.8); LU.frente = [false, true]; const [hx, hy] = LU.cabeca(); maoEm(LU, 1, hx + 64, hy + 10); fala(LU, t, C7.mae, c7.fim, 'sorriso'); MA.headTilt = -0.2; MA.lean = -0.08; MA.exp = 'fechado'; MA.boca = 'sorriso'; st.setCam(hx + 80, hy + 140, 1.9); praca(st, t, { k: 0.3, extra: c => { bancoPraca(c, BX, BANCO); LU.draw(c, t); MA.draw(c, t); } }); return; }
  base(MAE, 900, 1720, t, 2); MAE.maoD = celularP(0.8); MAE.frente = [false, true]; const [mx, my] = MAE.cabeca(); maoEm(MAE, 1, mx + 64, my + 10); MAE.exp = 'feliz'; MAE.boca = 'aberta'; MAE.mareja = 0.9; MAE.blush = 0.5;
  if (u > 0.7) { MAE.exp = 'normal'; MAE.boca = 'sorriso'; MAE.frente = [true, true]; maoEm(MAE, -1, mx - 30, my + 14); }
  st.setCam(mx - 60, my + 160, lerp(1.7, 1.9, u));
  salaMae(st, t, { fotos: c => fotosParede(c, t), extra: c => MAE.draw(c, t) });
} }) };
function limb(c, pts, w, cor) { c.save(); c.lineCap = 'round'; c.strokeStyle = '#2b1f2a'; c.lineWidth = w + 8; c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.stroke(); c.strokeStyle = cor; c.lineWidth = w; c.stroke(); c.restore(); }

// =============================== CENA 8 — CONCLUSÃO (515–570) ===============================
const C8 = { frase: pal('8b', 10), mont: [I('8c'), I('8c') + 3.8, I('8c') + 7.4, I('8c') + 11.2, I('8e') - 0.4], janela: I('8e') - 0.4, some: I('8f') + 0.5 };
export const c8 = { inicio: 515, fim: 570.1, criar: st => ({ desenhar(t) {
  if (t < C8.mont[0] - 0.2) {   // o espelho, agora com luz quente
    const u = prog(t, c8.inicio, C8.mont[0]);
    let cabR = [540, 900];
    const reflexo = c => { base(LU, 540, 1500, t, 1); LU.s *= 1.6; LU.boca = 'sorriso'; LU.sorrisoW = 0.6; LU.olhar = [0, 0]; if (t > C8.frase) { LU.olhar = [0, -1]; LU.boca = 'sorriso'; } LU.draw(c, t); cabR = LU.cabeca(); };
    const costas = c => { base(LU, 820, CHAO + 420, t, 1); LU.s = 1.55; LU.costas = true; LU.semSombra = true; LU.draw(c, t); LU.costas = false; };
    st.setCam(540, lerp(1060, 1000, u), lerp(1.5, 1.85, easeInOut(u)));
    banheiro(st, t, { reflexo, agua: 0, frente: costas }); tinta(st, '#ffc890', 0.3, 'soft-light'); luz(st, 540, 600, 800, '#ffe0a0', 0.3);
    pens(st, t, LU, 'Tomara que amanhã eu consiga ser uma pessoa melhor.', C8.frase, C8.mont[0] - 0.4, { pos: [cabR[0], cabR[1] - 230], p: 0.94, tema: 'dourado', larg: 560 });
    return;
  }
  const m = corta(t, [[C8.mont[0] - 0.2, 0], [C8.mont[1], 1], [C8.mont[2], 2], [C8.mont[3], 3], [C8.janela, 4]]);
  if (m === 0) {   // uma mãe abraçando o filho
    const u = prog(t, C8.mont[0], C8.mont[1]); base(MAE2, 600, 1760, t, 1); base(FI, lerp(200, 470, sstep(0, 0.4, u)), 1780, t, 2); if (u < 0.4) { anda(FI, t, 10); FI.jump = Math.abs(Math.sin(t * 10)) * 14; } FI.olhar = [1, 0]; FI.boca = 'aberta'; FI.exp = 'feliz';
    if (u > 0.4) { MAE2.frente = [true, true]; maoEm(MAE2, -1, FI.x - 40, 1600); maoEm(MAE2, 1, FI.x + 50, 1580); MAE2.lean = -0.18; MAE2.exp = 'fechado'; MAE2.boca = 'sorriso'; FI.headTilt = -0.15; FI.exp = 'fechado'; FI.boca = 'sorriso'; } else { MAE2.bracos(1.6, 0.2, 1.6, 0.2); MAE2.boca = 'aberta'; MAE2.exp = 'feliz'; MAE2.olhar = [-1, 0.4]; }
    st.setCam(lerp(520, 560, u), 1420, lerp(1.4, 1.6, u)); praca(st, t, { k: 0.25, extra: c => { FI.draw(c, t); MAE2.draw(c, t); } }); return;
  }
  if (m === 1) {   // dois amigos conversando
    const u = prog(t, C8.mont[1], C8.mont[2]), seat = SL.cafeSeat, pes = CHAO - seat;
    base(AM1, 0, 0, t, 1); sentado(AM1, 380, seat, pes); AM1.olhar = [1, 0]; AM1.rostoX = 10; base(AM2, 0, 0, t, 2); sentado(AM2, 700, seat, pes); AM2.olhar = [-1, 0]; AM2.rostoX = -10; AM1.exp = 'feliz'; AM1.boca = 'aberta'; papo(AM2, t, 2); if (u > 0.5) { AM2.exp = 'feliz'; AM2.boca = 'aberta'; AM1.exp = 'normal'; AM1.boca = 'sorriso'; }
    st.setCam(540, lerp(1380, 1360, u), lerp(1.3, 1.45, u)); cafe(st, t, { extra: c => { AM1.draw(c, t); AM2.draw(c, t); } }); return;
  }
  if (m === 2) {   // alguém ajudando um desconhecido: as laranjas caídas
    const u = prog(t, C8.mont[2], C8.mont[3]);
    base(SEN, 520, 1720, t, 1); SEN.exp = u < 0.3 ? 'choque' : 'feliz'; SEN.boca = u < 0.3 ? 'o' : 'sorriso'; SEN.olhar = [1, 0.6];
    base(P[0], 780, 1740, t, 2); P[0].lean = lerp(0, -0.35, sstep(0.1, 0.35, u)) * (1 - sstep(0.7, 0.9, u)); P[0].frente = [true, true]; P[0].ik(-1, -40, -40); P[0].ik(1, 40, -40); if (u > 0.7) { P[0].maoD = sacola; P[0].ik(1, -60, -200); P[0].boca = 'sorriso'; P[0].olhar = [-1, -0.2]; }
    st.setCam(640, 1450, 1.45); centro(st, t, { k: 0.3, extra: c => { SEN.draw(c, t); P[0].draw(c, t); for (let i = 0; i < 5; i++) { const g = 1 - sstep(0.3 + i * 0.07, 0.4 + i * 0.07, u); if (g > 0.01) circle(c, 600 + i * 60 + Math.sin(i) * 30, 1770 + (i % 2) * 20, 20, '#f07a34', { lw: 3, alpha: g }); } } }); return;
  }
  if (m === 3) {   // um casal caminhando junto
    const u = prog(t, C8.mont[3], C8.mont[4]); for (const [Q, x, o] of [[AJ, 0, 1], [AM1, 170, 2]]) { base(Q, 300 + x + u * 300, 1740, t, o); anda(Q, t, 4.5, o); Q.olhar = [x ? -0.8 : 0.8, 0]; Q.rostoX = x ? -8 : 8; Q.boca = 'sorriso'; } AJ.frente = [false, true]; AM1.frente = [true, false]; maoEm(AJ, 1, 470 + u * 300, 1600); maoEm(AM1, -1, 470 + u * 300, 1600);
    st.setCam(560 + u * 300, 1400, 1.35); ruaArvores(st, t, { extra: c => { AJ.draw(c, t); AM1.draw(c, t); } }); return;
  }
  // Lucas na janela, observando a cidade; a câmera se afasta e a tela escurece
  const u = prog(t, C8.janela, c8.fim);
  base(LU, 560, 1720, t, 1); LU.costas = t < I('8e') + 1.2 || t > I('8f') + 2; LU.ik(-1, -60, -150); LU.ik(1, 60, -150); if (!LU.costas) { LU.olhar = [0.6, -0.4]; LU.rostoX = 8; LU.boca = 'sorriso'; LU.sorrisoW = 0.8; }
  st.setCam(lerp(560, 540, u), lerp(1300, 1100, u), lerp(1.6, 0.75, easeInOut(sstep(0, 0.8, u))));
  janelaCidade(st, t, { k: 1, extra: c => LU.draw(c, t) });
  st.overlay('#000', sstep(I('8f') + 3, E('8f') + 0.5, t));
} }) };
