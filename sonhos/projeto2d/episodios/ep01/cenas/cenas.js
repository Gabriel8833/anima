// E SE OS SEUS SONHOS FOSSEM LEMBRANÇAS DE OUTRA VERSÃO SUA? — mistério psicológico / ficção científica. Loop perfeito: o último quadro é o primeiro.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/sonhos.js';
import { CH, PREDIO_X } from '../../../cenarios/sonhos.js';
import { sonhadorS, elaR, pedestre } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const V = A.V, QT = V.QT;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco: o sonhador, a outra versão (idêntica), a mulher desconhecida, um pedestre ----------
const SO = sonhadorS(), S2 = sonhadorS(), ELA = elaR(), PED = pedestre(3);
const TODOS = [SO, S2, ELA, PED];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.semSombra = false; P.sob = [0, 0]; P.sobA = [0, 0]; P.olhoTam = P.olhoTamBase ?? 1; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.8, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function camCamada(st, p, x, y, z, rot = 0) { st.setCam(540 + (x - 540) / p, 960 + (y - 960) / p, 1 + (z - 1) / p, rot); }
const respira = t => Math.sin(t * 1.4) * 2.5;
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.8, o); P.olhar = [0, 0]; return P; }
function anda(P, x, y, t, { vel = 7, dir = 1, o = 0 } = {}) { base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk); P.bracos(0.2 + s * 0.22, 0.3, 0.2 - s * 0.22, 0.3); return P; }
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r: 0 });
const sombra = (c, x, y, rx, a = 0.25) => ellipse(c, x, y, rx, rx * 0.16, `rgba(10,10,30,${a})`, { stroke: null });
const triste = (P, k = 1) => { P.palp = 0.3 + 0.15 * k; P.sob = [-5 * k, -5 * k]; P.sobA = [-0.32 * k, 0.32 * k]; P.boca = k > 0.5 ? 'triste' : 'reta'; };
function vinheta(st, a) { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 320, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function tinta(st, cor, k, modo = 'multiply') { if (k <= 0.01) return; const c = st.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = modo; c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, st.canvas.width, st.canvas.height); c.restore(); }
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };

// ---------- quarto ----------
const CAMA_X = 520, DEITA_Y = QT.colchao - 45;
function deitado(P, t) { base(P, 600, DEITA_Y, t, 1); P.lean = -Math.PI / 2; P.semSombra = true; P.bracos(0.1, 0.1, 0.1, 0.1); P.headY = respira(t); return P; }
function coberta(c, t) {
  const y = QT.colchao, a = 380, b = QT.camaX1 + 14, dy = Math.sin(t * 1.4) * 3;
  shape(c, cc => { cc.moveTo(a, y + 70); cc.lineTo(a - 10, y - 90 + dy); cc.quadraticCurveTo(a + 120, y - 130 + dy, a + 260, y - 100); cc.quadraticCurveTo(b - 80, y - 80, b, y - 40); cc.lineTo(b + 6, y + 90); cc.closePath(); }, '#2a3450', { lw: 6 });
  line(c, [[a + 10, y - 80 + dy], [a + 10, y + 60]], 'rgba(255,255,255,0.12)', 10);
}
function sentado(P, x, yAssento, pes = 140) { P.x = x; P.y = yAssento + 156; P.semSombra = true; P.walk = null; P.pernas = [perna(-44, pes - 162, -40, -118), perna(44, pes - 162, 40, -118)]; }
function noite(st, k = 0.95) { V.gradeNoite(st, k); tinta(st, '#0a0e22', 0.25 * k); }
function quartoDeitado(st, t, { fn = null, desf = 1.2, relogio = 0.12, extra = null, escuro = 1 } = {}) {
  deitado(SO, t); SO.exp = 'fechado'; SO.boca = 'reta'; fn?.(SO);
  V.quarto(st, t, { hora: 0, desf, relogio, coberta: 'arrumada', semMesa: true, extra: c => { SO.draw(c, t); coberta(c, t); extra?.(c); } });
  noite(st, escuro);
}
// close extremo do rosto dormindo (enquadramento do primeiro quadro = último quadro)
const ROT = Math.PI / 2;
function rostoDormindo(st, t, z, { lag = 0, abre = 0, escuro = 1, olhar = [0, 0], palp = 0, suor = 0 } = {}) {
  deitado(SO, t); SO.exp = abre > 0.5 ? 'normal' : 'fechado'; SO.boca = 'reta'; SO.olhar = olhar; SO.palp = palp; SO.suor = suor;
  const [hx, hy] = SO.cabeca();
  cam(st, hx, hy + 6, z, [0, 0], ROT);
  V.quarto(st, t, { hora: 0, desf: 2.5, coberta: 'arrumada', semMesa: true, extra: c => { SO.draw(c, t); coberta(c, t); } });
  noite(st, escuro);
  st.camada(0, c => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(120,160,255,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  if (lag > 0) st.camada(0, c => A.lagrima(c, 540 + LAG_DX * z / Z0, 960 + LAG_DY * z / Z0, lag, z / Z0 * 1.6));
  vinheta(st, 0.6);
}
const Z0 = 7.5, LAG_DX = -290, LAG_DY = -110;   // posição do olho na tela, no enquadramento inicial

// ---------- personagem flutuando ----------
function flutua(P, x, y, t, o = 0) { base(P, x, y + Math.sin(t * 1.1 + o) * 24, t, o); P.pernas = [perna(-34, -10, -48, -120), perna(40, -40, 56, -140)]; P.lean = Math.sin(t * 0.7 + o) * 0.08; P.bracos(0.7 + Math.sin(t + o) * 0.1, 0.5, 0.6 + Math.sin(t * 1.2 + o) * 0.1, 0.5); P.semSombra = true; P.headTilt = Math.sin(t * 0.6) * 0.05; return P; }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'noite') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — A PERGUNTA =================
const TUNEL = pal('n1', 3), FLUT = pal('n1', 8), VIDRO = pal('n1', 12) - 0.05, PORTA = I('n2') - 0.15, CIDADE = I('n3') - 0.3;
shot(0, (st, t, u, a, b) => {   // close extremo nos olhos fechados (primeiro quadro)
  rostoDormindo(st, t, lerp(Z0, Z0 * 1.35, easeIn(u)));
  chapa(st, '#000', sstep(0.6, 1, u) * 0.9);
}, 'noite');
shot(TUNEL, (st, t, u, a, b) => {   // a câmera atravessa o escuro…
  cam(st, 540, 960, lerp(0.6, 1.4, easeIn(u)), [0, 0], u * 0.4);
  A.vazio(st, t, { tunel: 1 - u * 0.6, desf: 1.6 });
  chapa(st, '#000', (1 - prog(t, a, a + 0.5)) * 0.9);
}, 'vazio');
shot(FLUT, (st, t, u, a, b) => {   // …e entra no mundo das portas: ele flutua
  cam(st, lerp(500, 580, u), lerp(1060, 1000, u), lerp(1.3, 1.6, easeInOut(u)), [0, 0], Math.sin(t * 0.4) * 0.06);
  A.vazio(st, t, { desf: 1.2 });
  st.mundo(c => { flutua(SO, 540, 1300, t); SO.exp = 'normal'; SO.boca = 'reta'; SO.olhar = [Math.sin(t * 0.8) * 0.7, -0.4]; SO.olhoTam = 1.1; glow(c, 540, 1100, 360, '#8ab0ff', 0.25); SO.draw(c, t); });
}, 'vazio');
shot(VIDRO, (st, t, u, a, b) => {   // dois iguais, um de cada lado do vidro
  cam(st, 540, lerp(1150, 1130, u), lerp(1.75, 1.95, u));
  A.vazio(st, t, { desf: 2 });
  st.mundo(c => {
    glow(c, 330, 1150, 420, '#4a8aff', 0.35); glow(c, 750, 1150, 420, '#ff5ab0', 0.3);
    flutua(SO, 380, 1400, t, 0); SO.olhar = [1, 0]; SO.rostoX = 12; SO.boca = 'o'; SO.olhoTam = 1.15; SO.lean = 0; SO.ik(1, 118, -240, true); SO.frente = [false, true];
    flutua(S2, 700, 1400, t, 0); S2.flip = -1; S2.olhar = [-1, 0]; S2.rostoX = -12; S2.boca = 'o'; S2.olhoTam = 1.15; S2.lean = 0; S2.ik(1, 118, -240, true); S2.frente = [false, true];
    SO.draw(c, t); S2.draw(c, t); A.vidro(c, 540, 700, 1500, t);
  });
}, 'vazio');
shot(PORTA, (st, t, u, a, b) => {   // uma porta se abre — a câmera mergulha na luz
  const ab = easeOut(prog(t, a, a + 0.6));
  cam(st, 540, 1000, lerp(1.2, 6, easeIn(prog(t, a + 0.4, b))));
  A.vazio(st, t, { desf: 1.4 });
  st.mundo(c => A.portaLuz(c, 540, 1000, 1.1, ab, t));
  chapa(st, '#ffffff', sstep(b - 0.35, b, t));
}, 'vazio');

// ================= CENA 2 — SONHOS ESTRANHOS (cidade azul) =================
const xC = t => 150 + (t - CIDADE) * 130;
const ENC = pal('n3', 11) - 0.1, ELX = 980, MAO = pal('n3', 18) - 0.1, ACORDA = pal('n3', 23) - 0.15, SAUD = pal('n3', 26) - 0.1;
shot(CIDADE, (st, t, u, a, b) => {   // cidade desconhecida, prédios gigantes, luz azul
  const x = xC(t);
  cam(st, x + 80, lerp(1300, 1360, u), lerp(1.25, 1.5, u), [0, 0], -0.03 + u * 0.03);
  A.cidade(st, t, { modo: 'azul', extra: c => { anda(SO, x, CH, t, { vel: 6.5 }); SO.olhar = [0.4, -1]; SO.rostoX = 8; SO.boca = 'o'; SO.olhoTam = 1.1; sombra(c, x, CH, 110); SO.draw(c, t); } });
  chapa(st, '#ffffff', 1 - prog(t, a, a + 0.4));
}, 'azul');
shot(pal('n3', 7) - 0.1, (st, t, u, a, b) => {   // contra-plongée: ele olha os prédios gigantes
  const x = xC(t);
  cam(st, x + 30, lerp(1500, 1450, u), lerp(2.2, 2.4, u), [0, 0], 0.05);
  A.cidade(st, t, { modo: 'azul', desf: 1.6, extra: c => { anda(SO, x, CH, t, { vel: 6.5 }); SO.olhar = [0.2, -1]; SO.rostoX = 4; SO.boca = 'o'; SO.headTilt = -0.12; SO.olhoTam = 1.15; SO.draw(c, t); } });
}, 'azul');
shot(ENC, (st, t, u, a, b) => {   // uma desconhecida que parece conhecê-lo
  const x = Math.min(xC(t), ELX - 260), para = xC(t) >= ELX - 260;
  cam(st, lerp(x + 120, 850, u), 1290, lerp(1.6, 1.8, u));
  A.cidade(st, t, { modo: 'azul', desf: 1.4, extra: c => {
    if (!para) anda(SO, x, CH, t, { vel: 6.5 }); else base(SO, x, CH, t, 1);
    SO.olhar = [1, 0]; SO.rostoX = 10; SO.boca = 'reta'; SO.sob = [-4, 4]; SO.sobA = [0.2, -0.1];
    base(ELA, ELX, CH, t, 4); ELA.flip = -1; ELA.olhar = [-1, 0]; ELA.rostoX = -10; ELA.boca = 'sorriso'; ELA.exp = 'feliz'; ELA.ik(-1, -60, -140); ELA.ik(1, 60, -140);
    sombra(c, x, CH, 110); sombra(c, ELX, CH, 100); ELA.draw(c, t); SO.draw(c, t);
    glow(c, ELX, CH - 260, 260, '#bfe8ff', 0.2);
  } });
}, 'azul');
shot(pal('n3', 15) - 0.05, (st, t, u, a, b) => {   // close: o sorriso dela
  cam(st, ELX - 10, lerp(1385, 1375, u), lerp(3.4, 3.7, u), [0, 0], 0.02);
  A.cidade(st, t, { modo: 'azul', desf: 2.6, extra: c => { base(ELA, ELX, CH, t, 4); ELA.flip = -1; ELA.olhar = [-0.6, 0]; ELA.rostoX = -6; ELA.boca = 'sorriso'; ELA.exp = 'feliz'; ELA.headTilt = 0.08; ELA.ik(-1, -60, -140); ELA.ik(1, 60, -140); ELA.draw(c, t); } });
  vinheta(st, 0.4);
}, 'azul');
shot(MAO, (st, t, u, a, b) => {   // ela segura a mão dele
  const k = easeInOut(prog(t, a, a + 0.8)), x = ELX - 260;
  cam(st, lerp(ELX - 130, ELX - 140, u), lerp(1500, 1480, u), lerp(2.6, 3.0, u));
  A.cidade(st, t, { modo: 'azul', desf: 2, extra: c => {
    base(SO, x, CH, t, 1); SO.olhar = [1, 0.4]; SO.rostoX = 10; SO.boca = 'reta'; SO.ik(1, lerp(60, 120, k), lerp(-140, -170, k));
    base(ELA, ELX, CH, t, 4); ELA.flip = -1; ELA.olhar = [-1, 0.3]; ELA.rostoX = -10; ELA.boca = 'sorriso'; ELA.exp = 'feliz'; ELA.ik(1, lerp(60, 140, k), lerp(-140, -172, k)); ELA.ik(-1, -60, -140);
    ELA.draw(c, t); SO.draw(c, t);
    if (k > 0.7) { const [mx, my] = SO.mao(1); glow(c, mx + 10, my, 120, '#bfe8ff', 0.5 * (k - 0.7) / 0.3); for (let i = 0; i < 5; i++) sparkle(c, mx + Math.cos(t * 2 + i) * 60, my - 30 + Math.sin(t * 3 + i) * 40, 10, '#ffffff', 0.8); }
  } });
}, 'azul');
shot(ACORDA - 0.35, (st, t, u, a, b) => {   // a lembrança se interrompe (glitch)
  const x = ELX - 260;
  cam(st, ELX - 130, 1300, lerp(1.8, 1.4, u), shake(t, u * 1.5));
  A.cidade(st, t, { modo: 'azul', desf: 1.6, extra: c => { base(SO, x, CH, t, 1); SO.olhar = [1, 0]; SO.rostoX = 10; SO.ik(1, 120, -170); base(ELA, ELX, CH, t, 4); ELA.flip = -1; ELA.olhar = [-1, 0]; ELA.boca = 'sorriso'; ELA.exp = 'feliz'; ELA.ik(1, 140, -172); ELA.alpha = 1 - u * 0.8; ELA.draw(c, t); SO.draw(c, t); } });
  A.glitch(st, t, 0.4 + u, 2);
  chapa(st, '#ffffff', sstep(0.8, 1, u) * 0.8);
}, 'azul');
shot(ACORDA, (st, t, u, a, b) => {   // acorda assustado na cama
  const im = impulse(t, a, 1, 0.4);
  cam(st, CAMA_X, lerp(1430, 1420, u), lerp(2.3, 2.5, u), shake(t, im * 1.6));
  base(SO, CAMA_X, 0, t, 1); sentado(SO, CAMA_X, QT.colchao); SO.exp = 'medo'; SO.boca = 'o'; SO.suor = 0.8; SO.olhoTam = 1.3; SO.jump = im * 30; SO.ik(-1, -110, -120); SO.ik(1, 110, -120); SO.olhar = [0.5, -0.2]; SO.headY = Math.sin(t * 9) * 3;
  V.quarto(st, t, { hora: 0, desf: 1.6, coberta: 'baguncada', semMesa: true, extra: c => SO.draw(c, t) });
  noite(st, 0.9);
  A.glitch(st, t, 1 - prog(t, a, a + 0.35), 3);
  chapa(st, '#ffffff', (1 - prog(t, a, a + 0.15)) * 0.8);
}, 'noite');
shot(SAUD, (st, t, u, a, b) => {   // saudade: olha para a mão que ela segurou
  cam(st, CAMA_X + 30, lerp(1395, 1385, u), lerp(3.0, 3.4, u), [0, 0], -0.02);
  base(SO, CAMA_X, 0, t, 1); sentado(SO, CAMA_X, QT.colchao); triste(SO, 0.8); SO.ik(1, 110, -250, true); SO.frente = [false, true]; SO.ik(-1, -110, -120); SO.olhar = [0.6, 0.2]; SO.rostoX = 8; SO.headY = respira(t);
  V.quarto(st, t, { hora: 0, desf: 2.4, coberta: 'baguncada', semMesa: true, extra: c => { SO.draw(c, t); const [mx, my] = SO.mao(1); const f = 1 - u; glow(c, mx, my, 100, '#bfe8ff', 0.4 * f); for (let i = 0; i < 4; i++) sparkle(c, mx + Math.cos(t + i * 1.6) * 50, my - 40 - (t - a) * 30 - i * 10, 8 * f, '#bfe8ff', f); } });
  noite(st, 0.9);
  vinheta(st, 0.45);
}, 'noite');

// ================= CENA 3 — OUTRA REALIDADE (cidade rosa) =================
const R0 = I('n4') - 0.25, xR = t => 150 + (t - R0) * 130;
shot(R0, (st, t, u, a, b) => {   // outra realidade: o mesmo enquadramento, outro mundo
  const x = xR(t);
  cam(st, x + 80, lerp(1300, 1360, u), lerp(1.25, 1.5, u), [0, 0], 0.03 - u * 0.03);
  A.cidade(st, t, { modo: 'rosa', extra: c => { anda(S2, x, CH, t, { vel: 6.5 }); S2.olhar = [1, -0.3]; S2.rostoX = 8; S2.boca = 'reta'; sombra(c, x, CH, 110); S2.draw(c, t); } });
  A.glitch(st, t, 1 - prog(t, a, a + 0.4), 4);
}, 'rosa');
shot(pal('n4', 6) - 0.05, (st, t, u, a, b) => {   // "uma versão sua": close, rosto idêntico
  const x = xR(t);
  cam(st, x + 10, lerp(1385, 1378, u), lerp(3.4, 3.7, u));
  A.cidade(st, t, { modo: 'rosa', desf: 2.6, extra: c => { anda(S2, x, CH, t, { vel: 6.5 }); S2.olhar = [0.6, 0]; S2.rostoX = 6; S2.boca = 'sorriso'; S2.draw(c, t); } });
  vinheta(st, 0.35);
}, 'rosa');
shot(pal('n4', 10) - 0.05, (st, t, u, a, b) => {   // vivendo exatamente aquilo: de mãos dadas, rindo
  const x = 420 + (t - a) * 90;
  cam(st, x + 90, 1300, lerp(1.7, 1.8, u));
  A.cidade(st, t, { modo: 'rosa', desf: 1.4, extra: c => {
    anda(S2, x, CH, t, { vel: 6 }); S2.exp = 'feliz'; S2.boca = 'aberta'; S2.olhar = [1, 0]; S2.rostoX = 10; S2.ik(1, 90, -150);
    anda(ELA, x + 190, CH, t, { vel: 6, o: 1.5 }); ELA.exp = 'feliz'; ELA.boca = 'aberta'; ELA.olhar = [-1, 0]; ELA.rostoX = -8; ELA.ik(-1, -90, -150);
    sombra(c, x, CH, 110); sombra(c, x + 190, CH, 100); S2.draw(c, t); ELA.draw(c, t);
  } });
}, 'rosa');
shot(I('n5') - 0.15, (st, t, u, a, b) => {   // enquanto você dorme…
  cam(st, lerp(340, 360, u), lerp(1420, 1440, u), lerp(1.9, 2.2, u));
  quartoDeitado(st, t, { desf: 1.4 });
  vinheta(st, 0.5);
}, 'noite');
const VIT = pal('n5', 4) - 0.1, VX = 900, VY = 1230, VW = 300, VH = 330, SX = 760;
shot(VIT, (st, t, u, a, b) => {   // ela vive a vida dela… e o reflexo está errado (de olhos fechados)
  const k = prog(t, a + 1.0, a + 1.4);
  cam(st, lerp(SX + 60, SX + 100, u), lerp(1330, 1320, u), lerp(2.0, 2.3, easeInOut(u)));
  A.cidade(st, t, { modo: 'rosa', desf: 1.8, extra: c => {
    A.vitrine(c, VX, VY, VW, VH, cc => { base(SO, VX + 150, CH, t, 9); SO.flip = -1; SO.exp = 'fechado'; SO.boca = 'reta'; SO.alpha = 0.85; SO.draw(cc, t); });
    base(S2, SX, CH, t, 2); S2.olhar = [1, 0]; S2.rostoX = 12; S2.exp = k > 0 ? 'choque' : 'normal'; S2.boca = k > 0 ? 'o' : 'reta'; S2.olhoTam = 1 + 0.3 * k; S2.lean = -0.06 * k; S2.ik(-1, -60, -140); S2.ik(1, 60, -140);
    sombra(c, SX, CH, 110); S2.draw(c, t);
  } });
}, 'rosa');
// cortes alternados: as duas vidas conectadas
const ALT = pal('n5', 10) - 0.1, FIOS = pal('n5', 14) - 0.1;
shot(ALT, (st, t, u, a, b) => {
  const n = Math.floor(u * 4), f = (u * 4) % 1;
  if (n % 2 === 0) rostoDormindo(st, t, 4.4 + f * 0.3, { escuro: 0.9 });
  else { const x = 700; cam(st, x, 1380, 4.4 + f * 0.3); A.cidade(st, t, { modo: 'rosa', desf: 3, extra: c => { base(S2, x, CH, t, 2); S2.olhar = [0, 0]; S2.boca = 'reta'; S2.olhoTam = 1.2; S2.piscar = 0; S2.draw(c, t); } }); vinheta(st, 0.5); }
  A.glitch(st, t, f < 0.2 ? 0.8 : 0.1, 5);
}, 'noite');
shot(FIOS, (st, t, u, a, b) => {   // as lembranças chegam até você (fios de luz da janela até a cabeça)
  cam(st, lerp(760, 680, u), lerp(1260, 1340, u), lerp(1.3, 1.7, easeInOut(u)));
  quartoDeitado(st, t, { desf: 1.2, extra: c => { const [hx, hy] = SO.cabeca(); const jx = QT.janX + 200, jy = QT.janY + 300;
    for (let i = 0; i < 3; i++) A.fio(c, [[jx, jy + i * 60], [jx - 300, jy - 100 + i * 80], [hx + 260, hy - 200 - i * 40], [hx, hy]], t + i * 0.7, ['#ff9ad0', '#bfe8ff', '#ffd0a0'][i], prog(t, a + i * 0.25, a + 0.6 + i * 0.25)); } });
  vinheta(st, 0.4);
}, 'noite');

// ================= CENA 4 — O DÉJÀ-VU (rua real, de dia) =================
const D0 = I('n6') - 0.25, PARA = I('n7') - 0.15, xD = t => Math.min(PREDIO_X - 120, 300 + (t - D0) * 140);
shot(D0, (st, t, u, a, b) => {   // acordado, andando pela rua
  const x = xD(t);
  cam(st, x + 60, lerp(1320, 1300, u), lerp(1.5, 1.6, u));
  A.cidade(st, t, { modo: 'real', extra: c => { anda(SO, x, CH, t, { vel: 7 }); SO.olhar = [1, 0.2]; SO.rostoX = 10; SO.boca = 'reta'; sombra(c, x, CH, 110); SO.draw(c, t); } });
  chapa(st, '#ffffff', (1 - prog(t, a, a + 0.3)) * 0.6);
}, 'dia');
shot(PARA, (st, t, u, a, b) => {   // para diante do prédio
  const x = PREDIO_X - 120;
  cam(st, lerp(PREDIO_X - 60, PREDIO_X, u), lerp(1250, 1150, easeInOut(u)), lerp(1.7, 1.25, easeInOut(u)));
  A.cidade(st, t, { modo: 'real', desf: 1.2, extra: c => { base(SO, x, CH, t, 1); SO.olhar = [0.5, -0.9]; SO.rostoX = 8; SO.boca = 'reta'; SO.sob = [-3, 4]; sombra(c, x, CH, 110); SO.draw(c, t); } });
}, 'dia');
// cena que "se repete": pedestre, carro e folha, com o fantasma do sonho chegando antes e se alinhando
const DV = pal('n7', 5) - 0.1;
function cenaRepete(c, t, a, x, { ped = 1, carro = 1 } = {}) {
  const pp = tt => 2000 - (tt - a) * 260, cc = tt => -900 + (tt - a - 0.8) * 1500;
  const des = tt => { if (ped) { anda(PED, pp(tt), CH + 10, tt, { vel: 7, dir: -1, o: 2 }); PED.olhar = [-1, 0]; sombra(c, PED.x, CH + 10, 100); PED.draw(c, tt); } if (carro) A.carroS(c, cc(tt), 2010, '#c8443a', tt); };
  const off = 0.55 * (1 - prog(t, a + 0.4, a + 1.6));
  A.fantasma(c, 0.45 * (off > 0.02 ? 1 : 0), cc2 => { const sv = c; des(t + off); });
  des(t);
}
shot(DV, (st, t, u, a, b) => {   // uma pessoa passa, um carro aparece — exatamente como no sonho
  const x = PREDIO_X - 120;
  cam(st, lerp(PREDIO_X + 80, PREDIO_X + 160, u), 1450, 1.15);
  A.cidade(st, t, { modo: 'real', desf: 1, extra: c => { base(SO, x, CH, t, 1); SO.olhar = [1, 0]; SO.rostoX = 10; SO.boca = 'reta'; SO.olhoTam = 1.15; sombra(c, x, CH, 110); SO.draw(c, t); cenaRepete(c, t, a, x); } });
  tinta(st, '#7aa0ff', 0.12 * Math.abs(Math.sin(t * 3)), 'soft-light');
}, 'dia');
const FOLHA = pal('n7', 13) - 0.1;
shot(FOLHA, (st, t, u, a, b) => {   // a folha cai — o sonho se sobrepõe à realidade
  const fx = PREDIO_X - 60, fy = 1080;
  cam(st, fx + 40, lerp(1250, 1400, u), 2.8);
  A.cidade(st, t, { modo: 'real', desf: 2.4, extra: c => {
    const [x, y, r] = A.folhaPos(fx, fy, u); const off = 0.18 * (1 - sstep(0.3, 0.8, u)); const [gx, gy, gr] = A.folhaPos(fx, fy, Math.min(1, u + off));
    if (off > 0.01) { c.save(); c.globalAlpha = 0.5; A.folhaS(c, gx, gy, gr, 1.4, '#7ad0ff'); c.restore(); }
    A.folhaS(c, x, y, r, 1.4);
  } });
  vinheta(st, 0.3);
}, 'dia');
shot(pal('n7', 17) - 0.1, (st, t, u, a, b) => {   // o rosto dele, e a cidade do sonho por cima
  const x = PREDIO_X - 120, k = sstep(0.1, 0.7, u) * 0.45;
  cam(st, x + 10, lerp(1390, 1380, u), lerp(3.2, 3.8, u));
  A.cidade(st, t, { modo: 'real', desf: 2.6, extra: c => { base(SO, x, CH, t, 1); SO.olhar = [0.4, 0]; SO.rostoX = 8; SO.boca = 'o'; SO.olhoTam = 1.3; SO.piscar = 0; SO.sob = [-6, -6]; SO.draw(c, t); } });
  const c = st.c; c.save(); c.globalAlpha = k; A.cidade(st, t + 0.5, { modo: 'azul', desf: 3 }); c.restore();
  A.glitch(st, t, k * 0.8, 6);
  vinheta(st, 0.4);
}, 'dia');

// ================= CENA 5 — A REVELAÇÃO =================
shot(I('n8') - 0.2, (st, t, u, a, b) => {   // deitado, aparentemente acordado
  cam(st, lerp(380, 340, u), lerp(1420, 1440, u), lerp(1.9, 2.3, u));
  quartoDeitado(st, t, { desf: 1.4, fn: P => { P.exp = 'normal'; P.olhar = [0, -1]; P.boca = 'reta'; P.piscar = pisca(t, 2.4); } });
  vinheta(st, 0.55);
}, 'noite');
const REL = pal('n8', 3) - 0.1;
shot(REL, (st, t, u, a, b) => {   // o relógio enlouquece (ponteiros girando sozinhos)
  const ang = 0.12 + (t - a) * 0.8 + Math.floor((t - a) * 6) * 0.09 * Math.sin(t * 13);
  camCamada(st, 0.85, 380, 730, lerp(3.2, 3.8, u), Math.sin(t * 2) * 0.04);
  V.quarto(st, t, { hora: 0, desf: 0.2, relogio: ang, semMesa: true });
  noite(st, 0.8);
  st.camada(0, c => glow(c, 540, 960, 500, '#9ab8ff', 0.15));
  A.glitch(st, t, 0.15, 7);
  vinheta(st, 0.6);
}, 'noite');
shot(I('n9') - 0.1, (st, t, u, a, b) => {   // a câmera se aproxima do rosto
  rostoDormindo(st, t, lerp(3.0, 4.6, easeInOut(u)), { abre: 1, olhar: [Math.sin(t * 5) * 0.6, -0.4], palp: 0, suor: 0.5, escuro: 0.95 });
}, 'noite');
// espelho: ele se mexe, o reflexo fica parado
const EX = -330, EY = 1040, EW = 300, EH = 560, PX = -640, T_REF = pal('n9', 4) - 0.1;
function quartoEspelho(st, t, a, { fn = null, desf = 1.2, olhaRef = 0 } = {}) {
  base(SO, PX, QT.chao, t, 1); fn?.(SO);
  V.quarto(st, t, { hora: 0, desf, relogio: 0.12, semMesa: true, extra: c => {
    A.espelho(c, EX, EY, EW, EH, cc => { base(S2, EX + 20, QT.chao, a, 1); S2.flip = -1; S2.piscar = 0; S2.olhar = [lerp(-1, 0, olhaRef), 0]; S2.rostoX = lerp(-10, 0, olhaRef); S2.boca = 'reta'; S2.ik(-1, -60, -140); S2.ik(1, 60, -140); S2.alpha = 0.92; S2.draw(cc, a); }, t);
    sombra(c, PX, QT.chao, 110); SO.draw(c, t);
  } });
  noite(st, 0.9);
}
shot(T_REF, (st, t, u, a, b) => {   // ele se mexe; o reflexo não
  cam(st, lerp(-500, -480, u), lerp(1330, 1320, u), lerp(1.9, 2.1, u));
  quartoEspelho(st, t, a, { fn: P => { P.olhar = [1, 0]; P.rostoX = 10; P.headTilt = Math.sin((t - a) * 3) * 0.12; P.ik(1, 120 + Math.sin((t - a) * 6) * 50, -250 - Math.abs(Math.sin((t - a) * 6)) * 40); P.boca = 'reta'; P.sob = [-3, 3]; } });
  vinheta(st, 0.55);
}, 'noite');
shot(I('n10') - 0.1, (st, t, u, a, b) => {   // close no espelho: o reflexo, imóvel, vira os olhos para nós
  cam(st, EX + 20, lerp(1385, 1375, u), lerp(3.2, 3.6, u));
  quartoEspelho(st, t, T_REF, { desf: 2, olhaRef: sstep(0.45, 0.8, u), fn: P => { P.olhar = [1, 0]; P.ik(1, 130 + Math.sin((t - a) * 6) * 40, -260); } });
  vinheta(st, 0.6);
}, 'noite');
shot(pal('n10', 4) - 0.05, (st, t, u, a, b) => {   // recua com medo
  const im = impulse(t, a + 0.1, 1, 0.4), rec = easeOut(prog(t, a, a + 0.5));
  cam(st, -500, 1320, lerp(2.2, 1.9, u), shake(t, im * 1.2));
  quartoEspelho(st, t, T_REF, { olhaRef: 1, fn: P => { P.x = PX - 60 * rec; P.exp = 'medo'; P.boca = 'o'; P.olhoTam = 1.35; P.suor = 0.8; P.lean = -0.1 * rec; P.ik(-1, -80, -260, true); P.ik(1, 80, -260, true); P.frente = [true, true]; P.olhar = [1, 0]; } });
  A.glitch(st, t, im * 0.8, 8);
  vinheta(st, 0.6);
}, 'noite');

// ================= CENA 6 — O LOOPING =================
const FECHA = I('n12') - 0.1, PRETO = E('n12') - 0.15, VOLTA = E('n12') + 0.45, FIM = DUR - 0.12;
shot(I('n11') - 0.2, (st, t, u, a, b) => {   // de volta à cama; portas aparecem no quarto
  const fl = pal('n11', 6) - 0.1, n = t > fl && t < fl + 0.75 ? Math.floor((t - fl) / 0.25) : -1;
  if (n === 0) { cam(st, 540, 1000, 1.3); A.vazio(st, t, { desf: 1 }); st.mundo(c => { flutua(SO, 540, 1300, t); SO.draw(c, t); }); A.glitch(st, t, 0.7, 9); return; }
  if (n === 1) { cam(st, 540, 1150, 1.8); A.vazio(st, t, { desf: 2 }); st.mundo(c => { flutua(SO, 380, 1400, t); SO.olhar = [1, 0]; flutua(S2, 700, 1400, t); S2.flip = -1; S2.olhar = [-1, 0]; SO.draw(c, t); S2.draw(c, t); A.vidro(c, 540, 700, 1500, t); }); A.glitch(st, t, 0.7, 10); return; }
  if (n === 2) { cam(st, 900, 1300, 1.5); A.cidade(st, t, { modo: 'azul', extra: c => { anda(SO, 900, CH, t); SO.draw(c, t); } }); A.glitch(st, t, 0.7, 11); return; }
  cam(st, lerp(480, 350, u), lerp(1360, 1420, u), lerp(1.5, 2.1, easeInOut(u)));
  quartoDeitado(st, t, { desf: 1.4, fn: P => { P.exp = 'normal'; P.olhar = [0, -1]; P.palp = 0.25 + 0.2 * u; }, extra: c => { const k = prog(t, a + 0.3, a + 1.6); c.save(); c.globalAlpha = 0.5 * k; A.porta(c, 300, 900 + Math.sin(t) * 20, 0.6, { rot: -0.2, t }); A.porta(c, 820, 820 + Math.sin(t + 1) * 20, 0.5, { rot: 0.25, aberta: 0.3, t }); c.restore(); } });
  vinheta(st, 0.55);
}, 'noite');
shot(FECHA, (st, t, u, a, b) => {   // "como vai saber que realmente acordou?" — fecha os olhos
  const k = easeInOut(prog(t, a + 0.3, b - 0.2));
  rostoDormindo(st, t, lerp(3.6, Z0, easeInOut(u)), { abre: k < 0.85 ? 1 : 0, palp: k * 0.9, olhar: [0, -0.3], escuro: 1 });
}, 'noite');
shot(PRETO, (st, t, u, a, b) => { chapa(st, '#000', 1); }, 'noite');
shot(VOLTA, (st, t, u, a, b) => {   // o mesmo enquadramento do início… agora com uma lágrima
  rostoDormindo(st, 0, Z0, { lag: easeInOut(prog(t, a + 0.2, b - 0.1)) });
  chapa(st, '#000', 1 - prog(t, a, a + 0.5));
}, 'noite');
shot(FIM, (st, t, u, a, b) => {   // corte seco para o primeiro quadro (loop)
  rostoDormindo(st, 0, Z0);
}, 'noite');

// ---------- luz e grade ----------
const LUZES = {
  noite: { dir: 1, sombra: 0.4, tinta: '#8aa8ff', tintaA: 0.22, aro: 'rgba(140,180,255,1)', aroA: 0.9, topo: 0.08, proj: { a: 0.2, dx: -0.4, comp: 0.26, blur: 10 } },
  vazio: { dir: 1, sombra: 0.36, tinta: '#b8a0ff', tintaA: 0.22, aro: 'rgba(180,200,255,1)', aroA: 1, topo: 0.15, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  azul: { dir: 1, sombra: 0.38, tinta: '#8ad0ff', tintaA: 0.24, aro: 'rgba(140,220,255,1)', aroA: 1, topo: 0.2, proj: { a: 0.3, dx: -0.5, comp: 0.3, blur: 10 } },
  rosa: { dir: -1, sombra: 0.36, tinta: '#ffa0a0', tintaA: 0.22, aro: 'rgba(255,170,130,1)', aroA: 1, topo: 0.2, proj: { a: 0.3, dx: 0.6, comp: 0.3, blur: 10 } },
  dia: { dir: 1, sombra: 0.3, tinta: '#f0f0e8', tintaA: 0.08, aro: 'rgba(255,250,230,0.9)', aroA: 0.6, topo: 0.25, proj: { a: 0.3, dx: -0.5, comp: 0.3, blur: 8 } },
};
const GR = {
  noite: { bloom: 0.36, quente: 0, frio: 0.18, contraste: 0.2, poeira: 0.05 },
  vazio: { bloom: 0.5, quente: 0, frio: 0.1, contraste: 0.18, poeira: 0.2 },
  azul: { bloom: 0.5, quente: 0, frio: 0.16, contraste: 0.18, poeira: 0.2 },
  rosa: { bloom: 0.5, quente: 0.16, frio: 0, contraste: 0.18, poeira: 0.2 },
  dia: { bloom: 0.25, quente: 0.02, frio: 0.04, contraste: 0.12, poeira: 0.15 },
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
const lim = [0, CIDADE, R0, D0, I('n8') - 0.2, I('n11') - 0.2, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
