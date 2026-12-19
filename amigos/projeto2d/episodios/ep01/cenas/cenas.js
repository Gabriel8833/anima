// AMIGOS DE TELA — nostálgico: um jogador solitário, um desconhecido numa partida aleatória, o grupo, o vazio
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, star5 } from '../../../motor/desenho.js';
import * as G from '../../../cenarios/gamer.js';
import * as DO from '../../../cenarios/domingo.js';
import { base as corpo, vini } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const { GJ, PE, BORDA, OUTRO, QG } = G;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, F = n => L[n].fim;
const pal = (n, i) => tempoPalavra(L[n], i);
const W = 1080, H = 1920, DUR = T.duracao, CHAO = 1700;

// ---------- avatares do jogo (cabelos/chapéus próprios) e pessoas reais ----------
const PELE = '#fbf7ef';
const espetado = (cor, faixa = null) => (c) => {
  shape(c, cc => { cc.moveTo(-82, 10); cc.lineTo(-96, -36); cc.lineTo(-80, -46); cc.lineTo(-94, -84); cc.lineTo(-54, -80); cc.lineTo(-52, -118); cc.lineTo(-18, -92); cc.lineTo(6, -126); cc.lineTo(26, -92); cc.lineTo(66, -110); cc.lineTo(60, -70); cc.lineTo(96, -60); cc.lineTo(82, 10); cc.lineTo(66, -34); cc.lineTo(40, -40); cc.lineTo(28, -60); cc.lineTo(8, -40); cc.lineTo(-14, -60); cc.lineTo(-30, -38); cc.lineTo(-58, -50); cc.closePath(); }, cor);
  if (faixa) { shape(c, cc => { cc.moveTo(-80, -40); cc.quadraticCurveTo(0, -76, 80, -40); cc.lineTo(78, -18); cc.quadraticCurveTo(0, -54, -78, -18); cc.closePath(); }, faixa); shape(c, cc => { cc.moveTo(-78, -30); cc.quadraticCurveTo(-120, -10, -130, 30); cc.quadraticCurveTo(-110, 0, -84, -14); cc.closePath(); }, faixa); }
};
const gorroGato = (cor, dentro) => (c) => {
  for (const s of [-1, 1]) { poly(c, [[s * 34, -84], [s * 76, -150], [s * 84, -50]], cor, { lw: 5 }); poly(c, [[s * 48, -88], [s * 72, -128], [s * 76, -70]], dentro, { stroke: null }); }
  shape(c, cc => { cc.moveTo(-84, -4); cc.quadraticCurveTo(-90, -104, 0, -106); cc.quadraticCurveTo(90, -104, 84, -4); cc.quadraticCurveTo(0, -40, -84, -4); cc.closePath(); }, cor);
  shape(c, cc => { cc.moveTo(-86, -6); cc.quadraticCurveTo(0, -46, 86, -6); cc.lineTo(84, 12); cc.quadraticCurveTo(0, -26, -84, 12); cc.closePath(); }, '#e8c8a0');
  for (const s of [-1, 1]) line(c, [[s * 60, -60], [s * 30, -68]], 'rgba(0,0,0,0.25)', 4);
};
const chapeuMago = (cor) => (c, p, t) => { shape(c, cc => { cc.moveTo(-110, -40); cc.quadraticCurveTo(0, -70, 110, -40); cc.quadraticCurveTo(0, -20, -110, -40); cc.closePath(); }, cor); shape(c, cc => { cc.moveTo(-70, -50); cc.quadraticCurveTo(-20, -150, 30 + Math.sin(t * 2) * 10, -230); cc.quadraticCurveTo(40, -140, 70, -50); cc.closePath(); }, cor); star5(c, 0, -110, 18, '#f4c430', { lw: 3 }); };
const elmo = (cor) => (c, p, t) => { shape(c, cc => { cc.moveTo(-86, 10); cc.quadraticCurveTo(-92, -104, 0, -108); cc.quadraticCurveTo(92, -104, 86, 10); cc.lineTo(70, 10); cc.quadraticCurveTo(66, -50, 0, -56); cc.quadraticCurveTo(-66, -50, -70, 10); cc.closePath(); }, cor); line(c, [[0, -108], [0, -56]], 'rgba(0,0,0,0.25)', 6); shape(c, cc => { cc.moveTo(0, -104); cc.quadraticCurveTo(50 + Math.sin(t * 4) * 8, -170, 100, -130); cc.quadraticCurveTo(50, -120, 0, -104); }, '#e2473a'); };
const cachos = (cor) => (c) => { for (let i = 0; i < 11; i++) { const a = Math.PI * (1.0 + i * 0.1); circle(c, Math.cos(a) * 78, -6 + Math.sin(a) * 78, 25, cor, { lw: 4 }); } for (const [x, y] of [[-34, -64], [0, -76], [34, -64]]) circle(c, x, y, 24, cor, { lw: 4 }); };
const capuz = (cor) => (c) => shape(c, cc => { cc.moveTo(-60, -232); cc.quadraticCurveTo(0, -200, 60, -232); }, null, { stroke: mix(cor, '#000000', 0.3), lw: 8 });
const AV = corpo({ pele: PELE, roupa: '#3a7ad8', perna: '#2a3050', sapato: '#6a4a2a', olhos: '#3a2a1e', sob: '#1c140e', curta: false, cabeloFrente: espetado('#1c140e', '#e2473a'), extra: c => { c.save(); c.rotate(0.5); rrect(c, -10, -330, 20, 200, 6, '#9aa4b8', { lw: 4 }); rrect(c, -30, -150, 60, 14, 5, '#f4c430', { lw: 3 }); c.restore(); } });
const AM = corpo({ pele: PELE, roupa: '#f08a2a', perna: '#3a3a4a', sapato: '#f2f2ec', olhos: '#3a2a1e', sob: '#3a2414', curta: false, cabeloFrente: gorroGato('#f4e4c8', '#ff9ab0'), extra: capuz('#f08a2a') });
const AC = corpo({ pele: PELE, roupa: '#8a5cc7', perna: '#4a3a6a', sapato: '#2a2030', olhos: '#3a2a1e', sob: '#e8e8ec', curta: false, cabeloFrente: chapeuMago('#6a3ab0') });
const AD = corpo({ pele: PELE, roupa: '#3aa860', perna: '#2a4a3a', sapato: '#5a3a2a', olhos: '#3a2a1e', sob: '#2a1a10', curta: false, cabeloFrente: elmo('#a8b0c0') });
const J = vini();                                   // o jogador, na vida real
const JA = corpo({ pele: '#e8b890', roupa: '#f08a2a', perna: '#3a3a4a', sapato: '#f2f2ec', olhos: '#2a1610', sob: '#2a1a10', curta: false, cabeloFrente: cachos('#2a1a10'), extra: capuz('#f08a2a') });   // o amigo, em outra cidade
const COR = new Map([[AV, '#4a9aff'], [AM, '#ff9a3a'], [AC, '#b07aff'], [AD, '#5ae07a']]);
const TODOS = [AV, AM, AC, AD, J, JA];
for (const P of TODOS) { const r = P.reset.bind(P); P.reset = () => { r(); P.s = (P === J || P === JA) ? 1.05 : 0.9; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.tremor = 0; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.exp = 'normal'; P.boca = 'sorriso'; P.blush = 0.35; return P; }; }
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
function pula(Q, t, f = 3, alt = 120) { Q.jump = Math.abs(Math.sin(t * f * Math.PI)) * alt; Q.bracos(2.6, 0.3, 2.6, 0.3); Q.exp = 'feliz'; Q.boca = 'aberta'; return Q; }
function ri(Q, t, o = 0) { Q.exp = 'fechado'; Q.boca = 'aberta'; Q.headY = Math.sin(t * 22 + o) * 6; Q.lean = Math.sin(t * 3 + o) * 0.08 - 0.05; Q.bracos(0.5, 1.6, 0.5, 1.6); Q.blush = 0.7; return Q; }
function acena(Q, t, side = 1) { const a = Math.sin(t * 12) * 0.35; if (side > 0) Q.bracos(0.2, 0.2, 2.6 + a, 0.4); else Q.bracos(2.6 + a, 0.4, 0.2, 0.2); return Q; }
function sentado(Q, x, yA, pes) { Q.x = x; Q.y = yA + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
function cabecaReal(Q) { const kc = Q.d.cab || 1, [px, py] = Q.toWorld(0, -300 + 65 + Q.headY), a = Q.lean + Q.headTilt, d = 65 * kc * Q.s * Q.flip; return [px + Math.sin(a) * d, py - Math.cos(a) * d]; }
const meio = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function vinheta(st, a, cor = 'rgba(4,4,16,1)') { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 420, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function brilhos(c, x, y, t, a = 1, r = 120, n = 6, cor = '#fff2c0') { if (a <= 0.01) return; for (let k = 0; k < n; k++) sparkle(c, x + Math.cos(t * 1.3 + k * 1.05) * r, y + Math.sin(t * 1.7 + k * 1.3) * r * 0.6, 10 + 6 * Math.sin(t * 3 + k), cor, a); }
// desenha avatar com marcador colorido sobre a cabeça
function desenhaAv(c, P, t, { marca = 1, vida = null } = {}) { P.draw(c, t); const [hx, hy] = P.cabeca(); if (marca > 0) G.marcador(c, hx, hy - 150 * P.s, COR.get(P), t, marca * P.alpha); if (vida != null) G.barraVida(c, hx, hy - 220 * P.s, vida, '#5ad05a', P.alpha); }
// avatar se desfazendo em pixels (k 0..1)
function dissolve(c, P, t, k, cor) { P.alpha = 1 - easeIn(k); desenhaAv(c, P, t, { marca: 1 - k }); if (k <= 0 || k >= 1) return; for (let i = 0; i < 40; i++) { const hx = P.x + (Math.sin(i * 12.9) * 0.5) * 180 * P.s, hy0 = P.y - (i / 40) * 380 * P.s, up = k * (200 + 300 * Math.abs(Math.sin(i * 7.7))); const s = 16 * (1 - k); rrect(c, hx - s / 2 + Math.sin(i + t * 3) * 20 * k, hy0 - up - s / 2, s, s, 2, i % 3 ? cor : '#ffffff', { stroke: null, alpha: clamp(1.4 - k) }); } }
// sumiço com glitch
function glitchSome(c, P, t, k) { if (k >= 1) return; if (k <= 0) return desenhaAv(c, P, t); const j = Math.floor(t * 30); for (const [dx, cor] of [[-14, 'rgba(255,40,80,0.6)'], [14, 'rgba(40,220,255,0.6)']]) { c.save(); c.translate(dx * (1 + Math.sin(j)), 0); c.globalAlpha = 0.6 * (1 - k); P.draw(c, t); c.restore(); } if (Math.sin(j * 3.1) > -0.3) { P.alpha = 1 - k; desenhaAv(c, P, t); } for (let i = 0; i < 6; i++) rrect(c, P.x - 140 + ((i * 53 + j * 37) % 280), P.y - 360 * P.s + ((i * 71 + j * 13) % 340), 60 + (i * 17) % 80, 10, 0, i % 2 ? '#ff2a6a' : '#2ae0ff', { stroke: null, alpha: 0.8 * (1 - k) }); }
// raio de luz de entrada no jogo
function entraLuz(c, x, t, a, cor = '#bfe8ff') { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; glow(c, x, GJ - 200, 400, cor, 0.6); rrect(c, x - 60, -1000, 120, GJ + 1000, 60, cor, { stroke: null, alpha: 0.45 }); rrect(c, x - 24, -1000, 48, GJ + 1000, 24, '#ffffff', { stroke: null, alpha: 0.7 }); for (let i = 0; i < 8; i++) sparkle(c, x + Math.sin(i * 2 + t * 3) * 120, GJ - 60 - ((t * 300 + i * 90) % 500), 14, '#ffffff', a); c.restore(); }
function flash(st, t, a, d = 0.25, cor = '#ffffff') { chapa(st, cor, (1 - prog(t, a, a + d)) * 0.9); }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'jogo') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — o quarto escuro =================
// tela: o avatar sozinho na fogueira, à noite no jogo
const telaSozinho = (t, extra = null, o = {}) => (c, x, y, w, h) => G.telaJogo(c, x, y, w, h, t, { hh: 1.7, fogo: 1, ...o, extra: cc => { base(AV, PE - 140, GJ, t, 0); AV.olhar = [0.4, 0.2]; AV.exp = 'normal'; AV.boca = 'reta'; AV.flip = 1; desenhaAv(cc, AV, t); extra?.(cc); } });
shot(0, (st, t, u) => {   // plano aberto: ele de costas, sozinho, só a luz do monitor
  cam(st, 540, lerp(1150, 1100, u), lerp(0.92, 1.12, easeInOut(u)));
  G.quartoGamer(st, t, { tela: telaSozinho(t), extra: c => G.costasGamer(c, 540, 1560, 0.95, t, { inclina: Math.sin(t * 0.8) * 0.02 }) });
  vinheta(st, 0.55);
}, 'quarto');
shot(2.2, (st, t, u, a) => {   // de frente: rosto iluminado pela tela, entediado, queixo na mão
  base(J, 560, 1720, t, 1); J.olhar = [0, 0.15]; J.exp = 'normal'; J.boca = 'reta'; J.blush = 0.05; J.headTilt = -0.1; J.lean = -0.04; J.piscar = pisca(t, 2.6, 0.5);
  const [hx, hy] = cabecaReal(J);
  cam(st, 545, hy + lerp(80, 60, u), lerp(2.45, 2.65, u));
  G.quartoFrente(st, t, { extra: c => { maoEm(J, 1, hx + 40, hy + 110, true); J.ik(-1, -60, -120); J.draw(c, t); G.headset(c, J); }, frente: c => G.monitorCostas(c, 160, 1830, 760, 400) });
  vinheta(st, 0.55);
}, 'telaRosto');
shot(4.4, (st, t, u) => {   // por cima do ombro: na tela, o avatar dele parado sozinho na fogueira
  cam(st, 520, 1020, lerp(1.6, 1.85, easeInOut(u)));
  G.quartoGamer(st, t, { tela: telaSozinho(t), extra: c => G.costasGamer(c, 870, 1560, 1.0, t) });
  vinheta(st, 0.5);
}, 'quarto');
const ENTRA = pal('n2', 4);   // "partida": o desconhecido cai do céu num raio de luz
const MERGULHO = I('n3') - 0.9, CENA2 = I('n3') - 0.1;
shot(I('n2') - 0.5, (st, t, u, a) => {   // a tela de perto; a câmera atravessa o monitor
  const k = easeIn(prog(t, MERGULHO, CENA2)), z = Math.exp(lerp(Math.log(1.95), Math.log(7), k));
  cam(st, 540, lerp(1010, 1005, k), z);
  const ent = prog(t, ENTRA, ENTRA + 0.6);
  G.quartoGamer(st, t, { luzTela: 1 + k, tela: telaSozinho(t, cc => {
    entraLuz(cc, PE + 160, t, Math.sin(clamp(ent * 1.3) * Math.PI), '#ffc890');
    if (ent > 0.35) { base(AM, PE + 160, GJ, t, 2); AM.flip = -1; AM.olhar = [-1, 0]; AM.squash = 0.15 * (1 - prog(t, ENTRA + 0.25, ENTRA + 0.5)); AM.jump = 300 * (1 - easeOut(prog(t, ENTRA + 0.2, ENTRA + 0.4))); acena(AM, t, 1); desenhaAv(cc, AM, t); }
  }) });
  chapa(st, '#e8f4ff', sstep(CENA2 - 0.35, CENA2, t));
}, 'quarto');

// ================= CENA 2 — dentro do jogo =================
function fogo2(c, t, xa, xb, ex = {}) {
  base(AV, xa, GJ, t, 0); base(AM, xb, GJ, t, 2); AM.flip = -1; AV.olhar = [1, 0]; AV.rostoX = 10; AM.olhar = [-1, 0]; AM.rostoX = -10;
  Object.assign(AV, ex.av || {}); Object.assign(AM, ex.am || {});
}
shot(CENA2, (st, t, u, a) => {   // emerge da tela: o desconhecido acena, ele acena de volta, tímido
  const z = Math.exp(lerp(Math.log(2.9), Math.log(1.9), easeOut(prog(t, a, a + 1.2))));
  cam(st, PE + 20, lerp(GJ - 320, GJ - 260, easeOut(u)), z);
  const volta = sstep(pal('n3', 2), pal('n3', 3), t);
  G.jogo(st, t, { h: 1.7, extra: c => {
    fogo2(c, t, PE - 140, PE + 160); acena(AM, t, 1); AM.exp = 'feliz'; AM.boca = 'aberta';
    AV.exp = volta > 0.5 ? 'normal' : 'choque'; AV.boca = volta > 0.5 ? 'sorriso' : 'o'; AV.blush = 0.5; if (volta > 0) { AV.bracos(0.2, 0.2, 0.2 + 2.3 * volta + Math.sin(t * 10) * 0.2 * volta, 0.4); }
    desenhaAv(c, AV, t); desenhaAv(c, AM, t);
    G.balao(c, PE + 210, GJ - 360, prog(t, a + 0.2, a + 0.6), 'oi', t, '#ff9a3a', -1); G.balao(c, PE - 190, GJ - 360, prog(t, pal('n3', 3), pal('n3', 3) + 0.4), 'oi', t, '#4a9aff');
  } });
  flash(st, t, a, 0.4, '#e8f4ff');
  vinheta(st, 0.35);
}, 'noiteJogo');
shot(pal('n3', 6) - 0.1, (st, t, u, a) => {   // começam a conversar: balões com ícones alternados
  cam(st, PE + 30, GJ - 250, lerp(2.3, 2.5, u), Math.sin(t * 0.6) * 0.015);
  G.jogo(st, t, { h: 1.7, desf: 2, extra: c => {
    fogo2(c, t, PE - 110, PE + 160); const lado = Math.floor((t - a) * 2.2) % 2;
    AV.boca = lado ? fala(t) : 'sorriso'; AM.boca = lado ? 'sorriso' : fala(t); AV.exp = AM.exp = 'normal'; AM.headTilt = lado ? 0.1 : 0; AV.bracos(0.3, 0.5, lado ? 0.9 + Math.sin(t * 8) * 0.3 : 0.3, 1.2); AM.bracos(0.3, 0.5, lado ? 0.3 : 0.9 + Math.sin(t * 8) * 0.3, 1.2);
    desenhaAv(c, AV, t); desenhaAv(c, AM, t);
    const ic = ['pergunta', 'controle', 'espada', 'coracao'];
    for (let i = 0; i < 4; i++) { const ta = a + 0.1 + i * 0.45, k = prog(t, ta, ta + 0.25) * (1 - prog(t, ta + 0.8, ta + 1)); G.balao(c, i % 2 ? PE + 210 : PE - 160, GJ - 380 - (i % 2) * 20, k, ic[i], t, i % 2 ? '#ff9a3a' : '#4a9aff', i % 2 ? -1 : 1); }
  } });
  vinheta(st, 0.35);
}, 'noiteJogo');
function risada(st, t, u) {   // dão risada: quase caem de tanto rir
  cam(st, PE + 30, GJ - 240, lerp(2.5, 2.8, u), 0, shake(t, 0.12));
  G.jogo(st, t, { h: 1.7, desf: 2, extra: c => {
    fogo2(c, t, PE - 100, PE + 150); ri(AV, t, 0); ri(AM, t, 1.3); AM.lean = -AM.lean - 0.1; desenhaAv(c, AV, t); desenhaAv(c, AM, t);
    G.balao(c, PE + 25, GJ - 450, 1, 'riso', t, '#ffd04a');
    for (let i = 0; i < 5; i++) { const k = ((t * 1.2 + i / 5) % 1); G.icone(c, 'riso', PE - 260 + i * 130, GJ - 300 - k * 260, 0.55 * (1 - k * 0.5), t); }
  } });
  vinheta(st, 0.3);
}
shot(pal('n3', 10) - 0.1, (st, t, u) => risada(st, t, u), 'noiteJogo');
// correm juntos pegando moedas até o precipício
const xCorre = t => lerp(PE - 300, BORDA - 80, prog(t, pal('n3', 12) - 0.1, pal('n3', 16)));
shot(pal('n3', 12) - 0.1, (st, t, u, a) => {   // passam horas jogando: correndo lado a lado
  const x = xCorre(t);
  cam(st, x + 160, GJ - 260, 1.75, 0);
  G.jogo(st, t, { h: 0.2, extra: c => {
    base(AM, x + 170, GJ, t, 2); corre(AM, t, 15); AM.exp = 'feliz'; AM.boca = 'aberta'; desenhaAv(c, AM, t);
    base(AV, x, GJ, t, 0); corre(AV, t + 0.3, 15); AV.exp = 'determinado'; AV.boca = 'aberta'; desenhaAv(c, AV, t);
    for (let i = 0; i < 6; i++) { const mx = PE + i * 180; if (mx > x + 60) G.moeda(c, mx, GJ - 230, t); else if (mx > x - 60) brilhos(c, mx, GJ - 230, t, 1, 50, 4, '#ffe070'); }
  } });
  vinheta(st, 0.25);
}, 'jogo');
// o pulo sobre o vão: ele não alcança, fica pendurado, o amigo segura a mão
const PULO = pal('n3', 16), AGARRA = pal('n3', 17) + 0.1, PUXA = pal('n3', 18) + 0.15;
function pulo(c, t) {
  const ka = prog(t, PULO - 0.35, PULO + 0.35), kv = prog(t, PULO, PULO + 0.6);
  // amigo: pula primeiro e chega do outro lado
  const ax = lerp(BORDA - 40, OUTRO + 140, easeInOut(ka)), ay = GJ - Math.sin(ka * Math.PI) * 330;
  base(AM, ax, ay, t, 2); if (ka < 1) { AM.bracos(2.4, 0.3, 2.4, 0.3); AM.exp = 'determinado'; AM.boca = 'aberta'; } else { AM.flip = -1; AM.olhar = [-1, 0.6]; AM.exp = 'choque'; AM.boca = 'o'; }
  // ele: pulo curto, bate na beirada
  let vx = lerp(BORDA - 140, OUTRO - 10, easeOut(kv)), vy = GJ - Math.sin(kv * Math.PI * 0.75) * 260 + sstep(0.7, 1, kv) * 230;
  base(AV, vx, vy, t, 0); AV.bracos(2.6, 0.2, 2.6, 0.2); AV.exp = kv > 0.6 ? 'medo' : 'determinado'; AV.boca = kv > 0.6 ? 'grito' : 'aberta';
  return kv;
}
shot(PULO - 0.45, (st, t, u, a) => {   // o vão
  pulo({}, t);
  cam(st, lerp(BORDA - 40, (BORDA + OUTRO) / 2, easeInOut(u)), GJ - 160, 1.5);
  G.jogo(st, t, { h: 0.2, extra: c => { const kv = pulo(c, t); if (prog(t, PULO - 0.35, PULO + 0.35) >= 1) { AM.lean = 0.35; maoEm(AM, 1, OUTRO + 10, GJ - 10, true); } desenhaAv(c, AM, t); if (kv >= 1) { AV.y = GJ + 300 * AV.s + Math.sin(t * 6) * 4; maoEm(AV, 1, OUTRO + 14, GJ - 6, true); maoEm(AV, -1, OUTRO - 40, GJ + 40, true); AV.tremor = 0.6; AV.suor = 1; } desenhaAv(c, AV, t); } });
  vinheta(st, 0.3);
}, 'jogo');
shot(AGARRA - 0.15, (st, t, u, a) => {   // close: a mão segura a mão — e puxa
  const k = easeInOut(prog(t, PUXA, PUXA + 0.6));
  cam(st, OUTRO + 30, lerp(GJ - 40, GJ - 120, k), lerp(2.9, 2.4, k), 0, shake(t, 0.25 * (1 - k)));
  G.jogo(st, t, { h: 0.2, desf: 2, extra: c => {
    base(AM, OUTRO + 150, GJ, t, 2); AM.flip = -1; AM.lean = lerp(0.5, -0.15, k); AM.exp = 'determinado'; AM.boca = 'dentes'; AM.olhar = [-1, 0.8 * (1 - k)];
    base(AV, lerp(OUTRO - 6, OUTRO + 30, k), lerp(GJ + 300 * 0.9, GJ, k) + Math.sin(t * 6) * 3 * (1 - k), t, 0); AV.exp = k > 0.8 ? 'feliz' : 'medo'; AV.boca = k > 0.8 ? 'aberta' : 'tremendo'; AV.olhar = [0.6, -0.8]; AV.rostoX = 10;
    const mao = [lerp(OUTRO + 20, OUTRO + 60, k), lerp(GJ - 30, GJ - 220, k)];
    maoEm(AV, 1, mao[0], mao[1], true); AV.ik(-1, -60, -130); maoEm(AM, 1, mao[0] + 10, mao[1] - 6, true); AM.ik(-1, -40, -150);
    if (k < 0.5) AV.semSombra = true;
    desenhaAv(c, AV, t, { marca: k }); desenhaAv(c, AM, t, { marca: k });
    glow(c, mao[0], mao[1], 120, '#fff2c0', 0.5); if (k > 0.9) brilhos(c, mao[0], mao[1], t, 1, 80, 5);
  } });
  vinheta(st, 0.3);
}, 'jogo');
function comemora(st, t, u, a) {   // do outro lado: comemoram pulando, toca aqui
  const hi = (t - a) % 1.2 < 0.3;
  cam(st, OUTRO + 220, GJ - 250, lerp(1.85, 2.05, u));
  G.jogo(st, t, { h: 0.2, extra: c => {
    base(AV, OUTRO + 110, GJ, t, 0); pula(AV, t, 2.4, 110); AV.olhar = [1, 0]; AV.rostoX = 10;
    base(AM, OUTRO + 330, GJ, t + 0.2, 2); pula(AM, t + 0.2, 2.4, 110); AM.flip = -1; AM.olhar = [-1, 0];
    if (hi) { maoEm(AV, 1, OUTRO + 220, GJ - 420 - AV.jump, true); maoEm(AM, 1, OUTRO + 222, GJ - 420 - AM.jump, true); }
    desenhaAv(c, AV, t); desenhaAv(c, AM, t); if (hi) { glow(c, OUTRO + 220, GJ - 430, 140, '#fff2c0', 0.7); brilhos(c, OUTRO + 220, GJ - 430, t, 1, 90, 6); }
    for (let i = 0; i < 26; i++) { const k = ((t - a) * 0.7 + i / 26) % 1, x = OUTRO - 200 + (i * 97) % 820, y = GJ - 900 + k * 900; rrect(c, x + Math.sin(t * 3 + i) * 30, y, 18, 10, 2, ['#ff5a6a', '#f4c430', '#4ac8ff', '#5ad05a'][i % 4], { stroke: null, alpha: 1 - k }); }
  } });
  vinheta(st, 0.25);
}
shot(PUXA + 0.7, comemora, 'jogo');
// "Vai entrar hoje?" — na vida real, o chat pisca na tela e ele sorri
function vaiEntrar(st, t, u, a) {
  base(J, 560, 1720, t, 1); J.olhar = [0, 0.15]; J.exp = 'feliz'; J.boca = 'aberta'; J.blush = 0.25; J.headTilt = 0.06;
  const [hx, hy] = cabecaReal(J), k = prog(t, a + 0.2, a + 0.6);
  cam(st, 545, hy + lerp(80, 60, u), lerp(2.45, 2.6, u));
  G.quartoFrente(st, t, { cor: '#ffb070', dia: 0.12, extra: c => { J.ik(1, 70, -110); J.ik(-1, -70, -110); J.draw(c, t); G.headset(c, J); }, frente: c => G.monitorCostas(c, 160, 1830, 760, 400, '#ffb070') });
  st.camada(0, c => { c.save(); const s = 0.6 + 0.4 * easeBack(clamp(k)); c.translate(540, 520); c.scale(s, s); c.globalAlpha = clamp(k * 2); rrect(c, -260, -110, 520, 200, 50, 'rgba(14,18,34,0.92)', { stroke: '#ff9a3a', lw: 6 }); G.rostinho(c, -150, -10, 54, '#ff9a3a', 1, (cc, x, y, r) => { for (const sx of [-1, 1]) poly(cc, [[x + sx * r * 0.4, y - r * 0.7], [x + sx * r * 0.95, y - r * 1.4], [x + sx * r * 1.0, y - r * 0.4]], '#f4e4c8', { lw: 3 }); }); G.icone(c, 'controle', 30, -10, 1.3, t); G.icone(c, 'pergunta', 160, -10, 1.3, t); c.restore(); });
  vinheta(st, 0.45);
}
shot(pal('n3', 24) - 0.15, vaiEntrar, 'telaQuente');

// ================= CENA 3 — montagem da amizade =================
shot(I('n4') - 0.1, (st, t, u, a) => {   // piadas internas: dança ridícula, ele finge desmaiar
  const caiu = sstep(pal('n4', 4) - 0.2, pal('n4', 4) + 0.1, t);
  cam(st, PE + 40, GJ - 230, lerp(2.2, 2.45, u), Math.sin(t * 1.4) * 0.02);
  G.jogo(st, t, { h: 0.6, desf: 2, extra: c => {
    base(AM, PE + 170, GJ, t, 2); AM.flip = -1; AM.olhar = [-1, 0.3]; const dz = Math.floor(t * 4) % 2; AM.bracos(dz ? 2.8 : 0.4, 0.2, dz ? 0.4 : 2.8, 0.2); AM.lean = (dz ? 0.15 : -0.15); AM.jump = Math.abs(Math.sin(t * 8)) * 30; AM.exp = 'malicia'; AM.boca = 'sorrisoMal';
    if (caiu > 0) { ri(AM, t, 1); AM.flip = -1; }
    base(AV, PE - 90, GJ, t, 0); AV.lean = -caiu * (Math.PI / 2 - 0.05); AV.exp = caiu > 0.5 ? 'fechado' : 'feliz'; AV.boca = caiu > 0.5 ? 'o' : 'aberta'; AV.bracos(0.3 + 2 * caiu, 0.2, 0.3 + 2 * caiu, 0.2); if (caiu < 0.5) { const d2 = Math.floor(t * 4 + 1) % 2; AV.bracos(d2 ? 2.8 : 0.4, 0.2, d2 ? 0.4 : 2.8, 0.2); AV.jump = Math.abs(Math.sin(t * 8 + 1)) * 30; }
    desenhaAv(c, AV, t, { marca: 1 - caiu }); desenhaAv(c, AM, t);
    if (caiu > 0.9) { for (let i = 0; i < 3; i++) star5(c, PE - 300 + Math.cos(t * 5 + i * 2.1) * 50, GJ - 100 + Math.sin(t * 5 + i * 2.1) * 20, 14, '#f4c430', { lw: 3 }); G.balao(c, PE + 230, GJ - 420, prog(t, pal('n4', 5), pal('n4', 5) + 0.3), 'riso', t, '#ff9a3a', -1); }
  } });
  vinheta(st, 0.3);
}, 'jogoTarde');
shot(pal('n4', 4) + 0.6, (st, t, u, a) => {   // construindo juntos uma casinha de blocos
  const k = prog(t, a, pal('n4', 7) + 0.1), bx = PE - 650;
  cam(st, bx + 60, GJ - 330, lerp(1.6, 1.75, u));
  G.jogo(st, t, { h: 0.65, extra: c => {
    G.construcao(c, bx, GJ, k, t);
    base(AV, bx - 360, GJ, t, 0); AV.olhar = [1, -0.4]; AV.rostoX = 10; AV.exp = 'determinado'; AV.boca = 'sorriso'; AV.maoD = G.blocoMao('#b8844a'); maoEm(AV, 1, bx - 290, GJ - 330 - Math.abs(Math.sin(t * 6)) * 40); desenhaAv(c, AV, t);
    base(AM, bx + 360, GJ, t, 2); AM.flip = -1; AM.olhar = [-1, -0.4]; AM.exp = 'feliz'; AM.boca = 'aberta'; AM.maoD = G.blocoMao('#c89a5a'); maoEm(AM, 1, bx + 290, GJ - 360 - Math.abs(Math.sin(t * 6 + 1)) * 40); AM.jump = Math.abs(Math.sin(t * 6)) * 20; desenhaAv(c, AM, t);
  } });
  vinheta(st, 0.3);
}, 'jogoTarde');
const GOLPE = pal('n4', 9) + 0.2, VENCE = pal('n4', 10) + 0.05;
shot(pal('n4', 7) - 0.1, (st, t, u, a) => {   // a partida impossível: o slime chefão
  const hit = impulse(t, GOLPE, 1, 0.18) + impulse(t, GOLPE + 0.35, 1, 0.18), vence = prog(t, VENCE, VENCE + 0.4);
  cam(st, lerp(PE + 260, PE + 320, u), GJ - 330, lerp(1.35, 1.5, u), -0.03, shake(t, 0.25 + 0.8 * hit));
  G.jogo(st, t, { h: 1.0, extra: c => {
    if (vence < 1) G.slime(c, PE + 620, GJ, 1.15 * (1 - 0.6 * vence), t, { hit: hit > 0.3 ? 1 : 0, vida: lerp(0.6, 0.05, prog(t, a, VENCE)), raiva: 1 }); else { glow(c, PE + 620, GJ - 200, 400, '#c89aff', 0.6 * (1 - prog(t, VENCE + 0.4, VENCE + 1.2))); for (let i = 0; i < 14; i++) { const kk = prog(t, VENCE + 0.4, VENCE + 1.4), an = i / 14 * TAU; G.moeda(c, PE + 620 + Math.cos(an) * 300 * kk, GJ - 200 + Math.sin(an) * 200 * kk - 100 * kk, t, 0.9); } }
    const salta = sstep(GOLPE - 0.5, GOLPE - 0.1, t) * (1 - sstep(GOLPE + 0.5, GOLPE + 0.9, t));
    base(AV, lerp(PE - 40, PE + 300, salta), GJ, t, 0); AV.jump = Math.sin(salta * Math.PI) * 260; AV.exp = 'determinado'; AV.boca = 'grito'; AV.maoD = G.espadaMao(-0.6 - salta * 1.4, hit); AV.bracos(0.4, 0.3, 1.2 + salta * 1.6, 0.4); AV.olhar = [1, 0]; AV.rostoX = 10;
    base(AM, PE + 60, GJ, t, 2); AM.maoD = G.varinhaMao(); AM.bracos(0.4, 0.3, 2.3 + Math.sin(t * 9) * 0.2, 0.3); AM.exp = 'determinado'; AM.boca = 'aberta'; AM.olhar = [1, -0.2]; AM.rostoX = 10;
    desenhaAv(c, AM, t, { vida: 0.7 }); desenhaAv(c, AV, t, { vida: 0.45 });
    const [mx, my] = AM.mao(1); for (let i = 0; i < 5; i++) { const kk = ((t * 1.4 + i / 5) % 1); G.icone(c, 'coracao', lerp(mx, AV.x, kk), lerp(my - 60, AV.y - 300, kk) - Math.sin(kk * Math.PI) * 80, 0.5, t); }
    if (vence > 0) { base(AV, PE + 300, GJ, t, 0); }
  } });
  if (vence > 0) chapa(st, '#ffffff', (1 - prog(t, VENCE, VENCE + 0.3)) * 0.7);
  vinheta(st, 0.3);
}, 'chefe');
// madrugada: o relógio gira, o céu do jogo vira noite, ele boceja e continua
const MADRU = pal('n4', 12) - 0.1;
shot(MADRU, (st, t, u, a) => {
  const k = prog(t, a, pal('n4', 16)), hr = 22 + 5 * easeInOut(k), mi = (hr % 1) * 60;
  cam(st, 560, lerp(780, 860, u), lerp(1.35, 1.5, u));
  G.quartoGamer(st, t, { horas: Math.floor(hr), minutos: mi, tela: (c, x, y, w, h) => G.telaJogo(c, x, y, w, h, t, { hh: lerp(0.5, 2, k), extra: cc => { base(AV, PE - 140, GJ, t, 0); base(AM, PE + 140, GJ, t, 2); AM.flip = -1; corre(AV, t, 10); corre(AM, t + 0.3, 10); AV.x += Math.sin(t * 2) * 80; AM.x += Math.sin(t * 2 + 1) * 80; desenhaAv(cc, AV, t); desenhaAv(cc, AM, t); } }), extra: c => G.costasGamer(c, 860, 1560, 1.0, t, { inclina: -0.05 * Math.sin(t * 1.5) }) });
  st.camada(0.95, c => { for (let i = 0; i < 3; i++) { const kk = ((t - a) * 0.8 + i / 3) % 1; c.save(); c.globalAlpha = 0.5 * Math.sin(kk * Math.PI); G.icone(c, 'lua', 640 + 120 + kk * 120, 410 - kk * 100, 0.6, t); c.restore(); } });
  vinheta(st, 0.5);
}, 'quarto');
shot(pal('n4', 16) - 0.1, (st, t, u, a) => {   // "só mais uma": olheiras, boceja... e sorri de novo
  const boc = sstep(a, a + 0.3, t) * (1 - sstep(a + 0.7, a + 0.9, t));
  base(J, 560, 1720, t, 1); J.olhar = [0, 0.2]; J.exp = boc > 0.5 ? 'fechado' : 'feliz'; J.boca = boc > 0.5 ? 'grito' : 'sorriso'; J.headTilt = -0.05 + 0.1 * boc; J.blush = 0.1;
  cam(st, 545, cabecaReal(J)[1] + 70, lerp(2.45, 2.65, u));
  G.quartoFrente(st, t, { extra: c => { if (boc > 0.3) { const [hx, hy] = cabecaReal(J); maoEm(J, -1, hx - 20, hy + 80, true); } else J.ik(-1, -70, -110); J.ik(1, 70, -110); J.draw(c, t); G.headset(c, J); if (boc > 0) G.icone(c, 'zzz', 700, 1000, 1, t); }, frente: c => G.monitorCostas(c, 160, 1830, 760, 400) });
  st.camada(0, c => { const k2 = prog(t, a + 0.9, a + 1.2); if (k2 > 0) G.balao(c, 820, 700, k2, 'controle', t, '#ff9a3a', -1); });
  vinheta(st, 0.5);
}, 'telaRosto');
function beirada(st, t, u, a, { h = 2, so = false, v = 0, z = [1.7, 1.85], tom = null } = {}) {   // sentados na beira do precipício, sob as estrelas
  cam(st, BORDA - 160 + Math.sin(t * 0.3) * 30, GJ - 120, lerp(z[0], z[1], easeInOut(u)));
  G.jogo(st, t, { h, v, fogo: so ? 0 : 1, mato: v, tom, extra: c => {
    base(AV, BORDA - 270, GJ, t, 0); sentado(AV, BORDA - 270, GJ, 150); AV.olhar = so ? [1, -0.3] : [0.6, -0.4]; AV.rostoX = 10; AV.exp = 'normal'; AV.boca = so ? 'reta' : 'sorriso'; AV.ik(-1, -80, -150); AV.ik(1, 80, -150);
    if (!so) { base(AM, BORDA - 90, GJ, t, 2); sentado(AM, BORDA - 90, GJ, 140); AM.olhar = [-0.5, -0.4]; AM.rostoX = -6; AM.exp = 'feliz'; AM.boca = 'sorriso'; AM.ik(-1, -80, -150); AM.ik(1, 80, -150); AM.headTilt = -0.12; desenhaAv(c, AM, t, { marca: 0.6 }); }
    desenhaAv(c, AV, t, { marca: 0.6 });
  } });
  vinheta(st, 0.4);
}
shot(I('n5') - 0.3, (st, t, u, a) => beirada(st, t, u, a), 'noiteJogo');

// ================= CENA (n6) — cidades diferentes =================
shot(I('n6') - 0.1, (st, t, u, a) => {   // o mapa: dois pontos longe, ligados por uma linha
  const k = prog(t, pal('n6', 3), pal('n6', 6) + 0.2);
  cam(st, 540, 960, 1);
  st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#0a0e24'], [1, '#1a2448']]); for (let i = 0; i < 60; i++) circle(c, (i * 173) % W, (i * 311) % H, 2, '#ffffff', { stroke: null, alpha: 0.3 + 0.3 * Math.sin(t * 2 + i) }); c.save(); c.translate(540, 980); const z = lerp(1, 1.12, easeInOut(u)); c.scale(z, z); c.rotate(-0.04 + 0.04 * u); G.mapa(c, 0, 0, 900, k, t); c.restore(); });
  vinheta(st, 0.4);
}, 'mapa');
// tela dividida: os dois rindo ao mesmo tempo, cada um no seu quarto
shot(pal('n6', 6) + 0.25, (st, t, u, a) => {
  const sep = easeOut(prog(t, a, a + 0.4));
  const c0 = st.c;
  for (const [y0, P, janela, cor] of [[0, J, 'cidade', '#6a9aff'], [960, JA, 'campo', '#ffb070']]) {
    c0.save(); c0.beginPath(); c0.rect(0, y0 + (y0 ? (1 - sep) * 960 : 0), W, 960); c0.clip();
    base(P, 560, 1720, t, P === J ? 1 : 2); ri(P, t, P === J ? 0 : 1); P.lean = 0; P.headTilt = Math.sin(t * 3) * 0.06;
    const hy = cabecaReal(P)[1];
    cam(st, 545, hy + (y0 ? -218 : 218), 2.2);
    G.quartoFrente(st, t, { cor, parede: P === J ? '#1a2036' : '#2a1e2e', extra: c => { P.draw(c, t); G.headset(c, P, P === J ? '#2a2a34' : '#e8e8ec', P === J ? '#4ac8ff' : '#ff9a3a'); }, frente: c => G.monitorCostas(c, 160, 1830, 760, 400, cor) });
    c0.restore();
  }
  st.camada(0, c => { rrect(c, -10, 952 + (1 - sep) * 960, W + 20, 16, 0, '#fbf7ef', { stroke: null }); });
  vinheta(st, 0.35);
}, 'telaRosto');
function grupo(st, t, u, a, { h = 1.7, gira = 1 } = {}) {   // o grupo todo na fogueira: rindo, dançando
  const ang = Math.sin((t - a) * 0.5) * gira;
  cam(st, PE + ang * 120, GJ - 240, lerp(1.6, 1.8, u), ang * 0.03);
  G.jogo(st, t, { h, extra: c => {
    const pos = [[AC, PE - 330, 3], [AV, PE - 140, 0], [AM, PE + 150, 2], [AD, PE + 340, 4]];
    for (const [P, x, o] of pos) { base(P, x + ang * 30 * (x > PE ? 1 : -1), GJ, t, o); if (x > PE) P.flip = -1; P.olhar = [x > PE ? -0.5 : 0.5, 0]; }
    ri(AV, t, 0); AM.exp = 'feliz'; AM.boca = 'aberta'; acena(AM, t, 1); AM.jump = Math.abs(Math.sin(t * 6)) * 40;
    AC.maoD = G.varinhaMao(); AC.bracos(0.3, 0.3, 2.5 + Math.sin(t * 4) * 0.3, 0.3); AC.exp = 'feliz'; AC.boca = 'aberta';
    const dz = Math.floor(t * 3) % 2; AD.bracos(dz ? 2.8 : 0.5, 0.2, dz ? 0.5 : 2.8, 0.2); AD.exp = 'fechado'; AD.boca = 'aberta'; AD.lean = dz ? 0.1 : -0.1;
    for (const [P] of pos) desenhaAv(c, P, t);
    const [wx, wy] = AC.mao(1); for (let i = 0; i < 6; i++) { const kk = ((t * 0.8 + i / 6) % 1); sparkle(c, wx + Math.sin(i * 2 + t) * 120 * kk, wy - 40 - kk * 300, 12, ['#ffe070', '#ff8ae0', '#8ae8ff'][i % 3], 1 - kk); }
  } });
  vinheta(st, 0.3);
}
shot(pal('n6', 7) + 0.05, grupo, 'noiteJogo');

// ================= CENA 4 — o tempo passa, o grupo esvazia =================
const SAI1 = pal('n7', 6), SAI2 = pal('n7', 11);
function grupoSaindo(c, t, h) {
  const k1 = prog(t, SAI1, SAI1 + 1.0), k2 = prog(t, SAI2 - 0.1, SAI2 + 0.35);
  for (const [P, x, o] of [[AC, PE - 330, 3], [AV, PE - 140, 0], [AM, PE + 150, 2], [AD, PE + 340, 4]]) { base(P, x, GJ, t, o); if (x > PE) P.flip = -1; P.olhar = [x > PE ? -0.4 : 0.4, 0]; P.exp = 'normal'; P.boca = 'sorriso'; }
  if (t > SAI1) { AV.olhar = [-1, 0]; AV.rostoX = -10; AV.boca = 'reta'; AV.exp = 'preocupado'; }
  if (t > SAI2) { AV.olhar = [1, 0]; AV.rostoX = 10; AM.olhar = [1, 0]; AM.flip = 1; AM.exp = 'preocupado'; AM.boca = 'reta'; }
  dissolve(c, AC, t, k1, '#b07aff'); desenhaAv(c, AV, t); desenhaAv(c, AM, t); glitchSome(c, AD, t, k2);
}
shot(I('n7') - 0.2, (st, t, u, a) => {   // "o tempo passa": o céu gira rápido (dia, noite, dia)
  const hh = 1 + Math.sin((t - a) * 2.4) * 0.95;
  cam(st, PE, GJ - 300, lerp(1.25, 1.35, u));
  G.jogo(st, t * (1 + 3 * sstep(a, a + 0.5, t)), { h: hh, extra: c => grupoSaindo(c, t, hh) });
  vinheta(st, 0.35);
}, 'jogoTarde');
shot(SAI1 - 0.35, (st, t, u, a) => {   // um para de jogar: se desfaz em pixels
  cam(st, PE - 220, GJ - 240, lerp(2.0, 2.2, u));
  G.jogo(st, t, { h: 1.3, desf: 2, v: 0.2 * u, extra: c => grupoSaindo(c, t, 1.3) });
  vinheta(st, 0.4);
}, 'jogoTarde');
shot(SAI2 - 0.6, (st, t, u, a) => {   // outro some sem avisar (glitch); os dois se olham
  cam(st, PE + 120, GJ - 240, lerp(2.0, 2.15, u), 0, shake(t, 0.3 * impulse(t, SAI2, 1, 0.3)));
  G.jogo(st, t, { h: 1.5, desf: 2, v: 0.25 + 0.15 * u, extra: c => grupoSaindo(c, t, 1.5) });
  vinheta(st, 0.4);
}, 'vazio');
// a lista de amigos: um por um, as bolinhas ficam cinza
const LISTA = pal('n7', 14) - 0.1;
const OFF = [pal('n7', 15), pal('n7', 17), pal('n7', 19), pal('n7', 21), pal('n7', 24)];
shot(LISTA, (st, t, u, a) => {
  cam(st, PE, GJ - 300, 1.3);
  G.jogo(st, t, { h: 1.8, desf: 4, v: 0.6, fogo: 0.4 });
  const amigos = [['#b07aff', 230, (c, x, y, r) => poly(c, [[x - r * 0.7, y - r * 0.6], [x + r * 0.1, y - r * 1.6], [x + r * 0.7, y - r * 0.6]], '#6a3ab0', { lw: 3 })], ['#5ae07a', 300, null], ['#e2473a', 200, null], ['#f4c430', 270, null], ['#ff9a3a', 250, (c, x, y, r) => { for (const sx of [-1, 1]) poly(c, [[x + sx * r * 0.4, y - r * 0.7], [x + sx * r * 0.95, y - r * 1.4], [x + sx * r * 1.0, y - r * 0.4]], '#f4e4c8', { lw: 3 }); }]];
  st.camada(0, c => { c.save(); c.fillStyle = 'rgba(6,8,20,0.45)'; c.fillRect(0, 0, W, H); c.restore(); const z = lerp(1.25, 1.45, easeInOut(u)); G.listaAmigos(c, 540, 960 - (110 + 5 * 130) * z / 2, z, amigos.map(([cor, nome, ac], i) => ({ cor, nome, ac, on: 1 - sstep(OFF[i] - 0.1, OFF[i] + 0.15, t) })), t, { destaque: 4 }); });
  vinheta(st, 0.5);
}, 'vazio');
shot(pal('n7', 23) + 0.05, (st, t, u, a) => {   // os dois últimos: o amigo acena tchau e some devagar; ele fica
  const k = prog(t, a + 0.35, F('n7') + 0.3);
  cam(st, PE + 20, GJ - 260, lerp(2.0, 1.75, u));
  G.jogo(st, t, { h: 1.9, desf: 2, v: 0.55 + 0.3 * u, fogo: 1 - u, extra: c => {
    base(AV, PE - 140, GJ, t, 0); AV.olhar = [1, 0.1]; AV.rostoX = 10; AV.exp = 'preocupado'; AV.boca = 'triste'; desenhaAv(c, AV, t);
    base(AM, PE + 160, GJ, t, 2); AM.flip = -1; AM.olhar = [-1, 0.2]; AM.exp = 'preocupado'; AM.boca = 'sorriso'; acena(AM, t * 0.6, 1); dissolve(c, AM, t, k, '#ff9a3a');
  } });
  chapa(st, '#000000', sstep(F('n7') + 0.1, I('n8') - 0.05, t));
  vinheta(st, 0.5);
}, 'vazio');

// ================= CENA 5 — anos depois, ele volta =================
const MERG2 = pal('n8', 6) - 0.2, CENA5 = I('n9') - 0.35;
shot(I('n8') - 0.2, (st, t, u, a) => {   // o quarto de novo (LED apagado, poeira); ele liga o jogo e a câmera mergulha
  const k = easeIn(prog(t, MERG2, CENA5)), z = Math.exp(lerp(Math.log(1.0), Math.log(7), k)), liga = sstep(a + 0.6, a + 1.2, t);
  cam(st, lerp(540, 540, k), lerp(1120, 1005, k), lerp(1, 1.15, easeInOut(prog(t, a, MERG2))) * z);
  G.quartoGamer(st, t, { led: 0, luzTela: liga * (1 + k), parede: '#1c1e2a', tela: liga > 0.05 ? (c, x, y, w, h) => { G.telaJogo(c, x, y, w, h, t, { hh: 1.2, v: 1, fogo: 0 }); c.save(); c.globalAlpha = 1 - liga; c.fillStyle = '#000'; c.fillRect(x, y, w, h); c.restore(); } : null, extra: c => { if (k < 0.3) G.costasGamer(c, 540, 1560, 0.95, t, { inclina: 0.03 }); for (let i = 0; i < 20; i++) { const kk = ((t * 0.05 + i / 20) % 1); circle(c, 100 + (i * 97) % 900, 600 + kk * 900, 3, '#c8c8d8', { stroke: null, alpha: 0.4 * Math.sin(kk * Math.PI) }); } } });
  chapa(st, '#000000', 1 - prog(t, a, a + 0.4));
  chapa(st, '#e8eef8', sstep(CENA5 - 0.3, CENA5, t));
  vinheta(st, 0.6);
}, 'quartoVazio');
shot(CENA5, (st, t, u, a) => {   // ninguém está lá: ele aparece no ponto de encontro abandonado e olha em volta
  const ent = prog(t, a, a + 0.7), olha = Math.sin((t - a - 0.8) * 2.2);
  cam(st, PE - 60, lerp(GJ - 300, GJ - 260, u), lerp(1.45, 1.65, easeInOut(u)));
  G.jogo(st, t, { h: 1.2, v: 1, fogo: 0, mato: 1, extra: c => {
    entraLuz(c, PE - 140, t, Math.sin(clamp(ent * 1.2) * Math.PI));
    if (ent > 0.35) { base(AV, PE - 140, GJ, t, 0); AV.olhar = t > a + 0.8 ? [olha, 0] : [0, 0]; AV.rostoX = AV.olhar[0] * 12; AV.exp = 'preocupado'; AV.boca = t > a + 1.6 ? 'triste' : 'reta'; AV.alpha = clamp((ent - 0.35) * 3); desenhaAv(c, AV, t); }
    for (let i = 0; i < 10; i++) { const kk = ((t * 0.25 + i / 10) % 1); ellipse(c, PE - 900 + kk * 2000, GJ - 600 + Math.sin(kk * 9 + i) * 120 + i * 40, 14, 7, '#a89a7a', { stroke: null, alpha: 0.7 }, kk * 12); }
  } });
  flash(st, t, a, 0.4, '#e8eef8');
  vinheta(st, 0.45);
}, 'vazio');
shot(pal('n9', 3) + 0.15, (st, t, u, a) => {   // o lugar vazio: troncos sem ninguém, estandarte rasgado, fogueira apagada
  cam(st, lerp(PE - 380, PE + 260, easeInOut(u)), GJ - 170, 2.1);
  G.jogo(st, t, { h: 1.2, v: 1, fogo: 0, mato: 1, desf: 1.5, extra: c => { for (let i = 0; i < 10; i++) { const kk = ((t * 0.3 + i / 10) % 1); ellipse(c, PE - 900 + kk * 2000, GJ - 260 + Math.sin(kk * 9 + i) * 80, 14, 7, '#a89a7a', { stroke: null, alpha: 0.7 }, kk * 12); } } });
  vinheta(st, 0.5);
}, 'vazio');
shot(pal('n10', 2) - 0.1, (st, t, u, a) => {   // close no avatar: o olhar baixa
  cam(st, PE - 130, GJ - 290, lerp(2.9, 3.2, u));
  G.jogo(st, t, { h: 1.2, v: 1, fogo: 0, mato: 1, desf: 3, extra: c => { base(AV, PE - 140, GJ, t, 0); AV.olhar = [0.2, lerp(0, 0.8, sstep(a + 0.4, a + 1.2, t))]; AV.exp = 'preocupado'; AV.boca = 'triste'; AV.headTilt = 0.06; desenhaAv(c, AV, t, { marca: 0.5 }); } });
  vinheta(st, 0.5);
}, 'vazio');
shot(pal('n10', 5) + 0.05, (st, t, u, a) => {   // e na vida real, o rosto dele na luz da tela
  base(J, 560, 1720, t, 1); J.olhar = [0, 0.3]; J.exp = 'preocupado'; J.boca = 'triste'; J.blush = 0.05; J.headTilt = -0.04;
  cam(st, 545, cabecaReal(J)[1] + lerp(70, 50, u), lerp(2.55, 2.8, u));
  G.quartoFrente(st, t, { parede: '#1c1e2a', extra: c => { J.ik(1, 70, -110); J.ik(-1, -70, -110); J.draw(c, t); G.headset(c, J); const [hx, hy] = cabecaReal(J); const kk = prog(t, a + 0.6, a + 1.6); if (kk > 0) { const yy = hy + 10 + kk * 60; shape(c, cc => { cc.moveTo(hx + 36, yy - 12); cc.quadraticCurveTo(hx + 44, yy + 4, hx + 36, yy + 8); cc.quadraticCurveTo(hx + 28, yy + 4, hx + 36, yy - 12); }, 'rgba(180,220,255,0.9)', { lw: 3 }); } }, frente: c => G.monitorCostas(c, 160, 1830, 760, 400) });
  vinheta(st, 0.55);
}, 'telaRosto');

// ================= CENA 6 — lembranças e o horizonte =================
const MEM = [I('n11') + 0.15, pal('n11', 4) - 0.05, pal('n11', 6), pal('n11', 9), pal('n11', 11)];
shot(I('n11') - 0.5, (st, t, u, a) => beirada(st, t, u, a, { h: 1.05, so: true, v: 0.5, z: [1.9, 2.1] }), 'poente');
// flashes: cada lembrança é um plano antigo, quente e desbotado
const flashes = [
  [(st, t) => { const tt = AGARRA + 0.55 + (t - MEM[0]) * 0.6; SH.find(s => s.a === AGARRA - 0.15).fn(st, tt, 0.5, AGARRA - 0.15); }],
  [(st, t) => risada(st, t, 0.5)],
  [(st, t) => comemora(st, t, 0.5, MEM[2])],
  [(st, t) => grupo(st, t, 0.5, MEM[3])],
  [(st, t) => { base(AM, 0, 0, t, 2); const a2 = CENA2 + 0.8 + (t - MEM[4]) * 0.5; SH.find(s => s.a === CENA2).fn(st, a2, 0.8, CENA2); }],
];
MEM.forEach((m, i) => shot(m, (st, t, u, a) => { flashes[i][0](st, t); DO.lembranca(st, t, 1); vinheta(st, 0.55, 'rgba(40,20,0,1)'); flash(st, t, a, 0.3, '#fff4e0'); }, 'memoria'));
const AFASTA = pal('n11', 13) - 0.1, FRASE = F('n11') + 0.4;
shot(AFASTA, (st, t, u, a) => {   // a câmera se afasta: ele, pequeno, olhando o horizonte do jogo
  const k = easeInOut(prog(t, a, DUR - 0.8)), z = Math.exp(lerp(Math.log(2.0), Math.log(0.55), k));
  cam(st, lerp(BORDA - 230, BORDA + 100, k), lerp(GJ - 170, GJ - 500, k), z);
  G.jogo(st, t, { h: lerp(1.0, 1.25, k), v: 0.4, fogo: 0, mato: 1, extra: c => { base(AV, BORDA - 270, GJ, t, 0); sentado(AV, BORDA - 270, GJ, 150); AV.olhar = [1, -0.3]; AV.rostoX = 12; AV.exp = 'normal'; AV.boca = 'sorriso'; AV.ik(-1, -80, -150); AV.ik(1, 80, -150); desenhaAv(c, AV, t, { marca: 0.5 }); for (let i = 0; i < 12; i++) { const kk = ((t * 0.2 + i / 12) % 1); circle(c, BORDA - 1200 + kk * 2600, GJ - 900 + Math.sin(kk * 7 + i) * 200, 5, '#ffe0a0', { stroke: null, alpha: 0.6 * Math.sin(kk * Math.PI) }); } } });
  flash(st, t, a, 0.35, '#fff4e0');
  vinheta(st, 0.35 + 0.2 * k);
  const f1 = sstep(FRASE, FRASE + 0.8, t), f2 = sstep(FRASE + 1.4, FRASE + 2.2, t), sai = 1 - sstep(DUR - 1.0, DUR - 0.3, t);
  st.camada(0, c => { c.save(); c.globalAlpha = 0.45 * f1 * sai; const g = c.createLinearGradient(0, 560, 0, 1260); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(10,8,24,0.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 560, W, 700); c.restore();
    G.frase(c, ['Algumas amizades', 'nunca saíram da tela…'], f1 * sai, { y: 700, tam: 74 }); G.frase(c, ['mas deixaram saudade', 'na vida real.'], f2 * sai, { y: 960, tam: 74, cor: '#ffd8a0' }); });
  chapa(st, '#000000', sstep(DUR - 0.9, DUR - 0.05, t));
}, 'poente');

// ---------- luz e grade ----------
const LUZES = {
  quarto: { dir: -1, sombra: 0.42, tinta: '#6a7ad8', tintaA: 0.3, aro: 'rgba(120,170,255,1)', aroA: 0.9, topo: 0.1, proj: { a: 0.2, dx: 0.3, comp: 0.2, blur: 10 } },
  quartoVazio: { dir: -1, sombra: 0.45, tinta: '#5a6080', tintaA: 0.32, aro: 'rgba(140,160,200,1)', aroA: 0.6, topo: 0.08, proj: { a: 0.2, dx: 0.3, comp: 0.2, blur: 10 } },
  telaRosto: { dir: 1, sombra: 0.3, tinta: '#7a9aff', tintaA: 0.34, aro: 'rgba(255,120,220,1)', aroA: 0.85, topo: 0.05, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  telaQuente: { dir: 1, sombra: 0.26, tinta: '#ffb880', tintaA: 0.26, aro: 'rgba(120,180,255,1)', aroA: 0.8, topo: 0.1, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  jogo: { dir: 1, sombra: 0.24, tinta: '#fff0d8', tintaA: 0.08, aro: 'rgba(255,250,220,1)', aroA: 0.7, topo: 0.28, proj: { a: 0.3, dx: -0.5, comp: 0.26, blur: 8 } },
  jogoTarde: { dir: 1, sombra: 0.3, tinta: '#ffc890', tintaA: 0.18, aro: 'rgba(255,200,130,1)', aroA: 0.9, topo: 0.25, proj: { a: 0.3, dx: -0.6, comp: 0.3, blur: 9 } },
  chefe: { dir: 1, sombra: 0.34, tinta: '#d8a0ff', tintaA: 0.18, aro: 'rgba(220,160,255,1)', aroA: 1, topo: 0.25, proj: { a: 0.3, dx: -0.5, comp: 0.3, blur: 9 } },
  noiteJogo: { dir: -1, sombra: 0.36, tinta: '#8a90e8', tintaA: 0.2, aro: 'rgba(255,170,90,1)', aroA: 1, topo: 0.12, proj: { a: 0.25, dx: 0.4, comp: 0.26, blur: 10 } },
  vazio: { dir: 1, sombra: 0.3, tinta: '#9aa0b8', tintaA: 0.26, aro: 'rgba(200,210,230,1)', aroA: 0.5, topo: 0.15, proj: { a: 0.25, dx: -0.4, comp: 0.26, blur: 9 } },
  poente: { dir: 1, sombra: 0.4, tinta: '#ffb070', tintaA: 0.24, aro: 'rgba(255,180,110,1)', aroA: 1, topo: 0.3, proj: { a: 0.3, dx: 0, comp: 0.4, blur: 10 } },
  memoria: { dir: 1, sombra: 0.24, tinta: '#ffc890', tintaA: 0.22, aro: 'rgba(255,214,160,1)', aroA: 0.9, topo: 0.25, proj: { a: 0.25, dx: -0.5, comp: 0.26, blur: 9 } },
  mapa: { dir: 1, sombra: 0.2, tinta: '#ffffff', tintaA: 0, aro: 'rgba(255,255,255,1)', aroA: 0, topo: 0, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
};
const GR = {
  quarto: { bloom: 0.5, quente: 0, frio: 0.22, contraste: 0.16, poeira: 0.12 },
  quartoVazio: { bloom: 0.4, quente: 0, frio: 0.26, contraste: 0.14, poeira: 0.3 },
  telaRosto: { bloom: 0.5, quente: 0, frio: 0.2, contraste: 0.14, poeira: 0.1 },
  telaQuente: { bloom: 0.45, quente: 0.16, frio: 0, contraste: 0.1, poeira: 0.15 },
  jogo: { bloom: 0.38, quente: 0.06, frio: 0, contraste: 0.12, poeira: 0.1 },
  jogoTarde: { bloom: 0.42, quente: 0.16, frio: 0, contraste: 0.12, poeira: 0.2 },
  chefe: { bloom: 0.5, quente: 0.04, frio: 0.06, contraste: 0.16, poeira: 0.15 },
  noiteJogo: { bloom: 0.5, quente: 0.08, frio: 0.1, contraste: 0.14, poeira: 0.12 },
  vazio: { bloom: 0.3, quente: 0, frio: 0.2, contraste: 0.08, poeira: 0.35 },
  poente: { bloom: 0.5, quente: 0.22, frio: 0, contraste: 0.12, poeira: 0.3 },
  memoria: { bloom: 0.55, quente: 0.26, frio: 0, contraste: 0.06, poeira: 0.45 },
  mapa: { bloom: 0.45, quente: 0.04, frio: 0.08, contraste: 0.1, poeira: 0.1 },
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
const lim = [0, CENA2, I('n4') - 0.1, I('n6') - 0.1, I('n7') - 0.2, I('n8') - 0.2, I('n11') - 0.5, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
