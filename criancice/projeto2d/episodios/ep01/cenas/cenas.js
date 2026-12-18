// COISAS QUE VOCÊ FAZIA QUANDO CRIANÇA… E AINDA FAZ — humor cotidiano, cortes rápidos.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, star5, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/criancice.js';
import { PISO, CH } from '../../../cenarios/criancice.js';
import { nandoD, nandoKid, carolD, maeH } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const V = A.V, QT = V.QT;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const NA = nandoD(), KID = nandoKid(), CA = carolD(), MAE = maeH();
const TODOS = [NA, KID, CA, MAE];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.semSombra = false; P.semPernas = false; P.balanco = 0; P.sob = [0, 0]; P.sobA = [0, 0]; P.veia = 0; P.vermelho = 0; P.olhoTam = P.olhoTamBase ?? 1; P.sorrisoW = 1; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.4, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };
const respira = t => Math.sin(t * 1.6) * 2;
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.4, o); P.olhar = [0, 0]; return P; }
function anda(P, x, y, t, { vel = 8, dir = 1, o = 0 } = {}) { base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk); P.bracos(0.2 + s * 0.25, 0.3, 0.2 - s * 0.25, 0.3); return P; }
function corre(P, x, y, t, { vel = 18, dir = 1, o = 0 } = {}) { anda(P, x, y, t, { vel, dir, o }); const s = Math.sin(P.walk); P.bracos(1.0 + s * 0.8, 1.5, 1.0 - s * 0.8, 1.5); P.jump = Math.abs(s) * 18; P.lean = 0.14; return P; }
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r: 0 });
function sofaSenta(P, x, b = 0) { P.x = x; P.y = A.SOFA_TOPO + 40 - ((P.d.barra ?? -36) - 30) * P.s; P.semSombra = true; P.walk = null; P.semPernas = true; P.balanco = b; }
// pernas de quem está sentado, de frente: joelhos na borda do assento, canelas até o chão
function pernasSofa(c, P) { const d = P.d, w = (d.pernaW ?? 18) * P.s * 1.15; for (const sd of [-1, 1]) { const b = sd > 0 ? P.balanco : 0, kx = P.x + sd * 40 * P.s, ky = A.SOFA_TOPO + 30 - b * 0.6, fx = P.x + sd * 46 * P.s, fy = PISO - 10 - b; ellipse(c, kx, ky, w * 1.3, w * 1.1, d.perna || '#3a3048', { lw: 5 }); line(c, [[kx, ky], [fx, fy]], OUT, w * 2 + 10); line(c, [[kx, ky], [fx, fy]], d.perna || '#3a3048', w * 2); ellipse(c, fx + sd * 6, fy + 4, 26 * P.s, 13 * P.s, d.sapato || '#2b2230', { lw: 5 }); } }
function sentado(P, x, yAssento, pes = 140) { P.x = x; P.y = yAssento + 156; P.semSombra = true; P.walk = null; P.pernas = [perna(-44, pes - 162, -40, -118), perna(44, pes - 162, 40, -118)]; }
const sobUma = (P, k = 1) => { P.sob = [0, -16 * k]; P.sobA = [0, 0.25 * k]; };
const sombra = (c, x, y, rx, a = 0.25) => ellipse(c, x, y, rx, rx * 0.16, `rgba(20,15,30,${a})`, { stroke: null });
const ombros = (P, k = 1) => { P.ik(-1, lerp(-60, -150, k), lerp(-140, -240, k)); P.ik(1, lerp(60, 150, k), lerp(-140, -240, k)); P.headY = -6 * k; P.headTilt = 0.08 * k; };
function vinheta(st, a) { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
// escuridão em tela, com um "buraco" de luz opcional (coordenadas de mundo)
function escuro(st, k, furo = null) {
  if (k <= 0.01) return; st.camada(0, c => { c.save(); c.globalAlpha = k;
    if (furo) { const [sx, sy] = tela(st, furo[0], furo[1]), r = furo[2] * st.cam.zoom; const g = c.createRadialGradient(sx, sy, r * 0.3, sx, sy, r); g.addColorStop(0, 'rgba(6,8,22,0)'); g.addColorStop(1, 'rgba(6,8,22,0.88)'); c.fillStyle = g; }
    else c.fillStyle = 'rgba(6,8,22,0.88)';
    c.fillRect(0, 0, W, H); c.restore(); });
}
function riscos(c, x, y, w, h, t, n = 8, cor = 'rgba(255,255,255,0.5)') { for (let i = 0; i < n; i++) { const r = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, yy = y - h / 2 + r * h, ph = ((t * 3 + r * 5) % 1), xx = x + w / 2 - ph * w; line(c, [[xx, yy], [xx + w * 0.35, yy]], cor, 6); } }
function poof(c, x, y, k, s = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; circle(c, x + Math.cos(a) * 120 * k * s, y + Math.sin(a) * 90 * k * s, (40 - 30 * k) * s, '#ffffff', { lw: 4, alpha: 1 - k }); } star5(c, x, y, 60 * (1 - k) * s, '#ffe070', { lw: 4 }); }

// ---------- cenários ----------
const SALA = (st, t, extra, desf = 1.2) => A.sala(st, t, A.SALA_C, { desf, extra });
const SW = 160, SWY = 1250, PORTA_LUZ = 1700;   // interruptor e porta iluminada no fim do corredor
function portaClara(c, t) { rrect(c, PORTA_LUZ - 150, 900, 300, PISO - 900, 4, '#2a2030', { lw: 6 }); vgrad(c, PORTA_LUZ - 130, 920, 260, PISO - 920, [[0, '#fff2c8'], [1, '#ffd890']]); glow(c, PORTA_LUZ, 1250, 420, '#ffe0a0', 0.6); }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'casa') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — introdução =================
const VIRA = pal('n1', 8) - 0.1, OLHA = pal('n1', 13) - 0.1, xK = t => -150 + t * 260;
shot(0, (st, t, u, a, b) => {   // o Nando criança correndo pela sala
  const x = xK(t);
  cam(st, x + 80, lerp(1380, 1400, u), lerp(1.9, 2.0, u));
  SALA(st, t, c => { corre(KID, x, PISO, t, { vel: 16 }); KID.exp = 'feliz'; KID.boca = 'aberta'; KID.olhar = [1, 0]; KID.rostoX = 10; sombra(c, x, PISO, 80); KID.draw(c, t); });
}, 'casa');
shot(VIRA, (st, t, u, a, b) => {   // transição: o menino vira adulto no meio da corrida
  const x = xK(t), k = prog(t, a, a + 0.45), freia = easeOut(prog(t, a + 0.3, b));
  const xa = x + 40 * freia;
  cam(st, xa + 60, lerp(1340, 1300, u), lerp(1.8, 1.7, u), shake(t, impulse(t, a + 0.22, 1, 0.3)), (1 - k) * 0.3 * (k > 0 ? 1 : 0));
  SALA(st, t, c => {
    if (k < 0.5) { corre(KID, x, PISO, t, { vel: 16 }); KID.exp = 'feliz'; KID.boca = 'aberta'; KID.olhar = [1, 0]; KID.squash = k; sombra(c, x, PISO, 80); KID.draw(c, t); }
    else { const P = freia < 1 ? corre(NA, xa, PISO, t, { vel: 16 * (1 - freia) + 2 }) : base(NA, xa, PISO, t, 1); P.lean = 0.14 * (1 - freia); P.olhar = [1, 0]; P.rostoX = 10; P.exp = 'feliz'; P.boca = 'aberta'; sombra(c, xa, PISO, 110); P.draw(c, t); }
    poof(c, x, PISO - 220, prog(t, a + 0.1, a + 0.7), 1.3);
  });
  chapa(st, '#ffffff', (1 - Math.abs(k - 0.5) * 2) * 0.7);
}, 'casa');
shot(OLHA, (st, t, u, a, b) => {   // ele olha para a câmera: descobriu um segredo
  const x = xK(VIRA) + 40;
  cam(st, x + 10, lerp(1270, 1250, u), lerp(3.0, 3.5, easeOut(u)));
  SALA(st, t, c => { base(NA, x, PISO, t, 1); NA.olhar = [0, 0]; NA.boca = 'o'; NA.olhoTam = 1.3; sobUma(NA, 1.2); NA.ik(1, 40, -250, true); NA.frente = [false, true]; NA.ik(-1, -60, -140); NA.draw(c, t); }, 2.2);
  vinheta(st, 0.3);
}, 'casa');

// ================= CENA 2 — correndo da escuridão =================
const APAGA = pal('n2', 5), FUGA = pal('n3', 10) - 0.1, CHEGA = pal('n3', 19), xF = t => 260 + easeIn(prog(t, FUGA, CHEGA)) * (PORTA_LUZ - 200 - 260);
shot(I('n2') - 0.25, (st, t, u, a, b) => {   // apaga a luz da sala
  const off = t > APAGA;
  cam(st, lerp(300, 280, u), 1330, lerp(2.2, 2.4, u));
  SALA(st, t, c => { A.interruptor(c, SW, SWY, off ? 0 : 1); base(NA, 300, PISO, t, 1); NA.flip = -1; NA.olhar = [-1, -0.2]; NA.rostoX = -10; NA.ik(1, 140, -310, true); NA.boca = 'reta'; if (off) { NA.exp = 'normal'; NA.olhoTam = 1.3; NA.olhar = [-0.3, 0]; } sombra(c, 300, PISO, 110); NA.draw(c, t); });
  escuro(st, off ? 1 : 0);
  if (off) st.camada(0, c => { const [hx, hy] = tela(st, ...NA.cabeca()); for (const s of [-1, 1]) { circle(c, hx + s * 26 * st.cam.zoom / 2.3, hy, 12, '#ffffff', { stroke: null }); } });
}, 'casa');
shot(I('n3') - 0.1, (st, t, u, a, b) => {   // no escuro: olha por cima do ombro, suando
  cam(st, 300, lerp(1260, 1250, u), lerp(3.0, 3.4, u), shake(t, 0.08));
  SALA(st, t, c => { base(NA, 300, PISO, t, 1); NA.flip = 1; NA.olhar = [-1, 0]; NA.rostoX = -6; NA.olhoTam = 1.35; NA.boca = 'tremendo'; NA.suor = 0.8; NA.headTilt = -0.1; NA.tremor = 0.4; NA.draw(c, t); }, 2.4);
  escuro(st, 0.92);
  st.camada(0, c => { const [hx, hy] = tela(st, ...NA.cabeca()); glow(c, hx, hy, 260, '#9ab0ff', 0.25); });
}, 'escuro');
shot(FUGA, (st, t, u, a, b) => {   // corre desesperado pelo corredor; a sombra-monstro atrás
  const x = xF(t), cheg = t > CHEGA, m = cheg ? 0 : sstep(FUGA, FUGA + 0.8, t);
  const mx = x - 360 + Math.sin(t * 5) * 30;
  cam(st, Math.min(x - 60, PORTA_LUZ - 380), lerp(1300, 1330, u), 1.6, shake(t, 0.15));
  SALA(st, t, c => {
    portaClara(c, t);
    if (!cheg) { corre(NA, x, PISO, t, { vel: 24 }); NA.exp = 'medo'; NA.boca = 'grito'; NA.olhoTam = 1.4; NA.suor = 1; NA.olhar = [1, 0]; NA.rostoX = 10; }
    else { base(NA, x, PISO, t, 1); NA.lean = -0.08; NA.exp = 'fechado'; NA.boca = 'aberta'; NA.headY = Math.sin(t * 12) * 5; NA.suor = 0.8; NA.ik(-1, -150, -200); NA.ik(1, 60, -140); }
    sombra(c, x, PISO, 110); NA.draw(c, t);
    if (cheg) poof(c, x - 380, PISO - 260, prog(t, CHEGA, CHEGA + 0.5), 1.6);
    if (!cheg) riscos(c, x - 260, PISO - 260, 360, 360, t, 10, 'rgba(180,200,255,0.55)');
  });
  escuro(st, 1, [PORTA_LUZ - 100, 1250, 700]);
  if (!cheg) st.mundo(c => { c.save(); c.globalAlpha = 0.85; A.sombraMonstro(c, mx, PISO, 0.85 + 0.35 * sstep(FUGA + 1, pal('n3', 17), t), t, m); c.restore(); glow(c, mx, PISO - 420, 300, '#ff3040', 0.18 * m); });
}, 'escuro');

// ================= CENA 3 — as linhas do chão =================
const C3 = I('n4') - 0.25, LX0 = 200;
// caminhada em "pulinhos" de ladrilho em ladrilho
function pulinhos(P, t, t0, { vel = 1.6, salto = 30 } = {}) {
  const ph = (t - t0) * vel, n = Math.floor(ph), f = ph - n;
  const x = LX0 + n * A.LADO + easeInOut(f) * A.LADO + A.LADO / 2;
  base(P, x, CH, t, 1); P.jump = Math.sin(f * Math.PI) * salto; P.walk = ph * Math.PI; P.bracos(1.3, 0.2, 1.3, 0.2); P.olhar = [0.6, 1]; P.rostoX = 8; P.boca = 'reta';
  return x;
}
function calcada(st, t, extra, { desf = 1, aviso = null } = {}) { A.cidade(st, t, { modo: 'real', desf, extra: c => { A.pisoLinhas(c, -1500, 4000, 1650, 1790, { aviso, t }); extra?.(c); } }); }
shot(C3, (st, t, u, a, b) => {   // na calçada, só pisa dentro dos ladrilhos
  const x = pulinhos(NA, t, a);
  cam(st, x + 60, lerp(1420, 1440, u), 1.7);
  calcada(st, t, c => { pulinhos(NA, t, a); sombra(c, x, CH, 110); NA.draw(c, t); });
}, 'dia');
shot(pal('n4', 5) - 0.05, (st, t, u, a, b) => {   // vista de cima: os pés escolhendo o ladrilho
  const ph = (t - a) * 2.2, n = Math.floor(ph), f = ph - n, ofs = (t - a) * 420;
  cam(st, 540, 960, 1);
  st.camada(0, c => { A.ladrilhosTopo(c, 540, 960, 1, ofs, { t });
    const L2 = 240; for (let k = 0; k < 2; k++) { const lado = (n + k) % 2 ? 1 : -1, ativo = k === 0, y = 960 + (ativo ? lerp(300, 0, easeInOut(f)) : 0) - (k === 1 ? 0 : 0); c.save(); if (ativo) { c.translate(0, -Math.sin(f * Math.PI) * 30); } A.tenisTopo(c, 540 + lado * 150, ativo ? y : 960 + L2 * 0.1, 1.9 + (ativo ? Math.sin(f * Math.PI) * 0.3 : 0), 0); c.restore(); }
  });
  vinheta(st, 0.3);
}, 'dia');
const QUASE = pal('n5', 8) - 0.1, PULO = pal('n5', 11) - 0.1, VIDA = pal('n5', 16) - 0.1;
const vidas = (st, t, piscaU, dy = 0) => st.camada(0, c => { for (let i = 0; i < 3; i++) A.coracaoPixel(c, 360 + i * 180, 300 + dy + Math.sin(t * 6 + i) * 6 * (piscaU < 0 ? 1 : 0), 1.6, 1, i === 2 && piscaU >= 0 ? Math.abs(Math.sin(t * 16)) : 0); });
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // equilibrando, braços abertos, olhos no chão
  const x0 = pulinhos(NA, t, a - 3.7, { vel: 1.4 });
  cam(st, x0 + 20, 1330, lerp(2.2, 2.4, u), [0, 0], Math.sin(t * 2) * 0.02);
  calcada(st, t, c => { const x = pulinhos(NA, t, a - 3.7, { vel: 1.4 }); NA.bracos(1.5, 0.1, 1.5, 0.1); NA.lean = Math.sin(t * 3) * 0.06; NA.boca = 'bico'; sobUma(NA, 0.6); sombra(c, x, CH, 110); NA.draw(c, t); }, { desf: 1.4 });
}, 'dia');
const QX = LX0 + 9 * A.LADO + 60;
shot(QUASE, (st, t, u, a, b) => {   // quase pisa na linha! — a linha fica vermelha e um coração pisca
  const linha = LX0 + 10 * A.LADO, k = easeOut(prog(t, a, a + 0.4));
  cam(st, linha - 60, lerp(1420, 1450, u), lerp(2.4, 2.6, u), shake(t, 0.2 * k));
  calcada(st, t, c => {
    base(NA, QX, CH, t, 1); NA.pernas = [perna(-30, 0), perna(lerp(30, 70, k), -lerp(10, 60, k), 60, -140)]; NA.olhar = [0.5, 1]; NA.exp = 'medo'; NA.boca = 'grito'; NA.olhoTam = 1.4; NA.suor = 0.8; NA.bracos(2.4, 0.3, 2.0, 0.3); NA.lean = -0.1 * k; NA.draw(c, t);
  }, { desf: 1.8, aviso: linha });
  vidas(st, t, 1);
}, 'dia');
shot(PULO, (st, t, u, a, b) => {   // salto absurdo por cima da linha (câmera lenta)
  const k = prog(t, a, a + 1.3), x = lerp(QX, QX + 3 * A.LADO, easeInOut(k)), y = CH - Math.sin(k * Math.PI) * 520;
  cam(st, x + 30, lerp(1400, 1250, Math.sin(k * Math.PI)), 1.5);
  calcada(st, t, c => {
    base(NA, x, y, t, 1); NA.lean = k < 1 ? -k * TAU : 0; NA.pernas = k < 1 ? [perna(-40, -60, -50, -150), perna(40, -80, 50, -160)] : null; NA.exp = k < 1 ? 'choque' : 'feliz'; NA.boca = k < 1 ? 'grito' : 'aberta'; NA.bracos(2.6, 0.3, 2.6, 0.3);
    if (k >= 1) { NA.ik(1, 90, -330, true); NA.frente = [false, true]; NA.ik(-1, -60, -140); }
    sombra(c, x, CH, 110 * (1 - 0.5 * Math.sin(k * Math.PI))); NA.draw(c, t);
    if (k < 1) for (let i = 0; i < 4; i++) sparkle(c, x - 120 - i * 50, y - 200 + i * 30, 20, '#ffffff', 0.8);
  }, { desf: 1.2, aviso: LX0 + 10 * A.LADO });
}, 'dia');
shot(VIDA, (st, t, u, a, b) => {   // as 3 vidas continuam lá: alívio
  const x = QX + 3 * A.LADO; base(NA, x, CH, t, 1); const [hx0, hy0] = NA.cabeca();
  cam(st, x, hy0 + 60, lerp(3.0, 3.2, u));
  calcada(st, t, c => { base(NA, x, CH, t, 1); NA.exp = 'fechado'; NA.boca = 'sorriso'; NA.ik(1, 40, -230, true); NA.frente = [false, true]; NA.headY = -4; NA.draw(c, t);
  }, { desf: 2.2 });
  vidas(st, t, -1); if (t < a + 0.6) st.camada(0, c => sparkle(c, 720, 300, 60, '#ffffff', 1));
}, 'dia');

// ================= CENA 4 — banco de trás =================
const C4 = I('n6') - 0.25, RETRO = pal('n6', 4) - 0.1, MEDO = pal('n6', 9) - 0.1, GIRA = I('n7') - 0.1, VAZIO = pal('n7', 3) - 0.1, VAIQUE = pal('n7', 7) - 0.1;
function motorista(P, t, { vira = 0 } = {}) {
  base(P, A.BANCO_F, 0, t, 1); sentado(P, A.BANCO_F, 1400, 100); P.pernas = [perna(60, -60, 40, -140), perna(100, -60, 80, -140)];
  if (vira > 0.5) { P.flip = -1; P.olhar = [-1, 0]; P.rostoX = -12; P.lean = -0.12; P.ik(1, 120, -200); P.ik(-1, -160, -260, true); }
  else { P.olhar = [1, 0]; P.rostoX = 10; P.ik(1, 225, -275, true); P.ik(-1, 215, -245, true); P.frente = [true, true]; }
  return P;
}
function carro(st, t, fn, { retro = null, desf = 1 } = {}) {
  A.carroDentro(st, t, { desf, retrovisor: retro, giro: Math.sin(t * 0.8) * 0.08, extra: c => { fn?.(NA); NA.draw(c, t); A.bancoFrente(c); } });
}
shot(C4, (st, t, u, a, b) => {   // dirigindo sozinho à noite
  motorista(NA, t);
  cam(st, lerp(560, 600, u), 1250, lerp(1.6, 1.75, u));
  carro(st, t, P => { motorista(P, t); P.boca = 'reta'; P.palp = 0.15; });
}, 'carro');
shot(RETRO, (st, t, u, a, b) => {   // o retrovisor: os próprios olhos, desconfiados
  cam(st, 880, 1071, lerp(5.4, 5.9, u));
  carro(st, t, P => motorista(P, t), { retro: c => { const k = prog(t, a + 0.4, a + 0.8); for (const s of [-1, 1]) { ellipse(c, 880 + s * 30, 1072, 16, lerp(12, 16, k), '#fbf7ef', { lw: 3 }); circle(c, 880 + s * 30 + lerp(0, -6, k), 1072, lerp(5, 7, k), '#2a1a10', { stroke: null }); line(c, [[880 + s * 30 - 16, 1054 - k * 4], [880 + s * 30 + 16, 1056 - (s > 0 ? k * 6 : 0)]], '#6a4428', 4); } } });
}, 'carro');
shot(MEDO, (st, t, u, a, b) => {   // close: medo crescendo, os olhos indo para trás
  cam(st, A.BANCO_F + 20, lerp(1255, 1245, u), lerp(3.2, 3.6, u), shake(t, 0.06));
  carro(st, t, P => { motorista(P, t); P.olhar = [lerp(0.4, -1, prog(t, a + 0.3, b)), -0.1]; P.olhoTam = 1.3; P.suor = 0.7; P.boca = 'tremendo'; P.palp = 0; }, { desf: 1.6 });
}, 'carro');
shot(GIRA, (st, t, u, a, b) => {   // vira de uma vez para o banco de trás
  const im = impulse(t, a, 1, 0.3);
  cam(st, lerp(560, 420, easeOut(u)), 1250, 1.6, shake(t, im * 1.2));
  carro(st, t, P => { motorista(P, t, { vira: 1 }); P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.45; P.suor = 1; }, {});
  st.mundo(c => riscos(c, 500, 1150, 400, 300, t, 8, 'rgba(255,255,255,0.4)'));
}, 'carro');
shot(VAZIO, (st, t, u, a, b) => {   // …não tem absolutamente ninguém
  cam(st, lerp(A.BANCO_T + 40, A.BANCO_T, u), lerp(1290, 1300, u), lerp(2.4, 2.6, u));
  carro(st, t, P => { motorista(P, t, { vira: 1 }); P.alpha = 0; }, { desf: 1.4 });
  st.mundo(c => { const sw = Math.sin(t * 2.4) * 0.3; c.save(); c.translate(880, 1106); c.rotate(sw); line(c, [[0, 0], [0, 50]], '#e8e4dc', 3); poly(c, [[0, 50], [-26, 110], [26, 110]], '#3ad06a', { lw: 3 }); c.restore(); });
}, 'carro');
shot(VAIQUE, (st, t, u, a, b) => {   // "mas vai que, né?": volta desconfiado e trava as portas
  const trava = prog(t, a + 0.9, a + 1.2);
  cam(st, A.BANCO_F + 30, lerp(1255, 1250, u), lerp(2.9, 3.2, u));
  carro(st, t, P => { motorista(P, t); P.olhar = [-1, 0]; P.rostoX = 4; P.palp = 0.45; sobUma(P, 1); P.boca = 'lado'; if (trava > 0) { P.ik(-1, lerp(200, 120, trava), lerp(-270, -330, trava), true); } }, { desf: 1.6 });
  if (trava > 0.9) st.mundo(c => { const [mx, my] = NA.mao(-1); sparkle(c, mx, my - 30, 24, '#ffffff', 1); });
}, 'carro');

// ================= CENA 5 — fingindo dormir =================
const C5 = I('n8') - 0.25, ABRE = pal('n8', 5) - 0.2, FINGE = pal('n8', 7) - 0.1, PRENDE = I('n9') - 0.1, ATOR = pal('n9', 6) - 0.1;
const DEITA_Y = QT.colchao - 45;
function deitado(P, t) { base(P, 600, DEITA_Y, t, 1); P.lean = -Math.PI / 2; P.semSombra = true; P.bracos(0.1, 0.1, 0.1, 0.1); P.headY = respira(t); return P; }
function coberta(c, t) { const y = QT.colchao, a0 = 380, b0 = QT.camaX1 + 14, dy = Math.sin(t * 1.6) * 3; shape(c, cc => { cc.moveTo(a0, y + 70); cc.lineTo(a0 - 10, y - 90 + dy); cc.quadraticCurveTo(a0 + 120, y - 130 + dy, a0 + 260, y - 100); cc.quadraticCurveTo(b0 - 80, y - 80, b0, y - 40); cc.lineTo(b0 + 6, y + 90); cc.closePath(); }, '#4a6aa8', { lw: 6 }); }
function quarto(st, t, fn, { porta = 0, desf = 1.2, mae = null } = {}) {
  deitado(NA, t); fn?.(NA);
  V.quarto(st, t, { hora: 0, desf, porta, coberta: 'arrumada', semMesa: true, extra: c => { NA.draw(c, t); coberta(c, t); if (mae) { mae(MAE); MAE.draw(c, t); } } });
  V.gradeNoite(st, 0.7 * (1 - porta * 0.5));
}
function rostoFinge(st, t, z, fn, { porta = 0 } = {}) {
  deitado(NA, t); fn(NA);
  const [hx, hy] = NA.cabeca();
  cam(st, hx, hy, z, shake(t, NA.tremor * 0.3), Math.PI / 2);
  V.quarto(st, t, { hora: 0, desf: 2.5, porta, coberta: 'arrumada', semMesa: true, extra: c => { NA.draw(c, t); coberta(c, t); } });
  V.gradeNoite(st, 0.55);
  if (porta) st.camada(0, c => { const g = c.createLinearGradient(W, 0, 0, 0); g.addColorStop(0, 'rgba(255,220,150,0.35)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
}
shot(C5, (st, t, u, a, b) => {   // acordado na cama, jogando no celular
  cam(st, lerp(560, 520, u), 1440, lerp(2.0, 2.2, u));
  quarto(st, t, P => { P.exp = 'normal'; P.olhar = [0, -1]; P.boca = 'sorriso'; P.ik(1, 110, -150, true); P.frente = [false, true]; P.maoD = A.celMao(1); }, { desf: 1.4 });
}, 'quarto');
shot(ABRE, (st, t, u, a, b) => {   // a porta se abre: alguém entra
  const pa = easeOut(prog(t, a, a + 0.6));
  cam(st, lerp(1560, 1600, u), 1300, 2.3);
  quarto(st, t, null, { porta: pa, mae: P => { base(P, QT.portaX - 30, QT.chao, t, 3); P.flip = -1; P.olhar = [-1, 0.2]; P.rostoX = -10; P.alpha = pa; P.boca = 'reta'; P.ik(1, -20, -300, true); } });
}, 'quarto');
shot(FINGE, (st, t, u, a, b) => {   // close: olhos fechados com MUITA força
  rostoFinge(st, t, lerp(3.8, 4.4, u), P => { P.exp = 'fechado'; P.boca = 'reta'; P.sob = [-8, -8]; P.sobA = [-0.4, 0.4]; P.suor = 0.5; P.headY = 0; }, { porta: 1 });
  st.camada(0, c => { const k = prog(t, a, a + 0.3); if (k < 1) for (let i = 0; i < 6; i++) { const ang = i / 6 * TAU; line(c, [[540 + Math.cos(ang) * 300, 900 + Math.sin(ang) * 300], [540 + Math.cos(ang) * (340 + 60 * k), 900 + Math.sin(ang) * (340 + 60 * k)]], 'rgba(255,255,255,0.8)', 8); } });
}, 'quarto');
shot(PRENDE, (st, t, u, a, b) => {   // prende a respiração: fica vermelho, tremendo; a mãe se aproxima, desconfiada
  const n = Math.floor(u * 3);
  if (n === 1) { cam(st, 820, 1260, 3.0); quarto(st, t, null, { porta: 1, desf: 2, mae: P => { base(P, 820, QT.chao, t, 3); P.flip = -1; P.lean = -0.2; P.olhar = [-1, 0.6]; P.rostoX = -10; P.palp = 0.45; sobUma(P, 1.2); P.boca = 'lado'; P.ik(1, -20, -220, true); } }); return; }
  rostoFinge(st, t, lerp(4.2, 4.8, u), P => { P.exp = 'fechado'; P.boca = 'bico'; P.sob = [-8, -8]; P.sobA = [-0.4, 0.4]; P.vermelho = sstep(0, 1, u); P.blush = 0.5 + u; P.tremor = 0.3 + u * 0.6; P.squash = -0.04 * Math.sin(t * 30); P.suor = 0.9; P.headY = 0; }, { porta: 1 });
}, 'quarto');
shot(ATOR, (st, t, u, a, b) => {   // a porta fecha: abre os olhos, solta o ar — merece um troféu
  const pa = 1 - easeOut(prog(t, a, a + 0.4)), sol = prog(t, a + 0.5, a + 0.9);
  rostoFinge(st, t, lerp(3.2, 2.8, u), P => { P.exp = sol > 0 ? 'feliz' : 'fechado'; P.boca = sol > 0 ? 'aberta' : 'bico'; P.vermelho = 1 - sol; P.headY = 0; }, { porta: pa });
  st.camada(0, c => { if (sol > 0) { for (let i = 0; i < 3; i++) circle(c, 700 + i * 60 * sol, 900 - i * 20, 30 * sol, 'rgba(255,255,255,0.7)', { stroke: null, alpha: 1 - sol }); A.trofeu(c, 300, 600, easeBack(prog(t, a + 0.8, a + 1.2)) * 1.4); if (t > a + 1) for (let i = 0; i < 4; i++) sparkle(c, 300 + Math.cos(t * 3 + i * 1.6) * 110, 460 + Math.sin(t * 3 + i * 1.6) * 80, 18, '#ffe070', 1); } });
}, 'quarto');

// ================= CENA 6 — perna balançando =================
const C6 = I('n10') - 0.25, SX = 420, CX2 = 720, APONTA = I('n11') - 0.1, PARA = pal('n11', 5) - 0.05, DESC = pal('n11', 10) - 0.1, DENOVO = pal('n11', 14) - 0.1;
function sofa(st, t, { bal = 1, fnN = null, fnC = null, desf = 1.2, extra = null } = {}) {
  A.sala(st, t, A.SALA_C, { desf, extra: c => {
    A.sofa(c, 570, '#c07a48', 700);
    const b = bal * Math.abs(Math.sin(t * 38)) * 22;
    base(NA, SX, PISO, t, 1); sofaSenta(NA, SX, b); NA.olhar = [0.4, 0]; NA.rostoX = 8; NA.ik(-1, -70, -170); NA.ik(1, 70, -170); fnN?.(NA); NA.draw(c, t);
    base(CA, CX2, PISO, t, 5); sofaSenta(CA, CX2); CA.flip = -1; CA.olhar = [-0.2, 0.8]; CA.ik(-1, -30, -200, true); CA.ik(1, 30, -200, true); CA.frente = [true, true]; CA.maoD = A.cadernoMao; fnC?.(CA); CA.draw(c, t);
    A.sofaFrente(c, 570, '#c07a48', 700); pernasSofa(c, NA); pernasSofa(c, CA);
    if (bal > 0.2) { const [kx, ky] = [SX + 60, PISO - 70]; for (let i = 0; i < 3; i++) line(c, [[kx + 30, ky - 20 + i * 24], [kx + 70, ky - 20 + i * 24]], 'rgba(255,255,255,0.7)', 5); }
    extra?.(c);
  } });
}
shot(C6, (st, t, u, a, b) => {   // no sofá, a perna em velocidade absurda
  cam(st, lerp(560, 540, u), lerp(1360, 1380, u), lerp(1.7, 1.85, u));
  sofa(st, t, { fnN: P => { P.boca = 'reta'; P.olhar = [0.3, 0.6]; P.ik(1, 70, -150, true); P.frente = [false, true]; P.maoD = A.celMao(1); } });
}, 'casa');
shot(pal('n10', 3) - 0.05, (st, t, u, a, b) => {   // close na perna
  cam(st, SX + 70, lerp(PISO - 110, PISO - 130, u), lerp(4.0, 4.6, u), shake(t, 0.25));
  sofa(st, t, { desf: 2, fnN: P => { P.maoD = A.celMao(1); P.ik(1, 70, -150, true); } });
}, 'casa');
shot(APONTA, (st, t, u, a, b) => {   // a Carol aponta para a perna
  cam(st, lerp(600, 620, u), 1380, lerp(2.2, 2.4, u));
  sofa(st, t, { fnN: P => { P.maoD = A.celMao(1); P.ik(1, 70, -150, true); P.frente = [false, true]; P.boca = 'reta'; }, fnC: P => { P.maoD = null; P.ik(1, 110, -150, true); P.frente = [true, true]; P.olhar = [-1, 0.6]; P.rostoX = -10; P.exp = 'raiva'; P.boca = 'aberta'; P.ik(-1, -40, -200, true); } });
}, 'casa');
shot(PARA, (st, t, u, a, b) => {   // para na hora e olha a própria perna, confuso
  const ol = prog(t, a + 0.6, a + 1.0);
  cam(st, SX + 20, lerp(1320, 1310, u), lerp(2.8, 3.0, u));
  sofa(st, t, { bal: 0, desf: 2, fnN: P => { P.olhar = ol < 0.5 ? [0.4, 1] : [1, 0]; P.rostoX = 10; P.boca = 'o'; P.olhoTam = 1.3; sobUma(P, 1); P.headTilt = 0.1; P.ik(1, 70, -150, true); P.maoD = A.celMao(1); } });
}, 'casa');
shot(DESC, (st, t, u, a, b) => {   // close: "eu estava fazendo isso?!"
  cam(st, SX + 10, lerp(1215, 1205, u), lerp(3.4, 3.8, u));
  sofa(st, t, { bal: 0, desf: 2.6, fnN: P => { P.olhar = [0, 0]; P.rostoX = 0; P.exp = 'choque'; P.boca = 'o'; P.olhoTam = 1.45; P.ik(1, 150, -200, true); P.ik(-1, -150, -200, true); P.frente = [true, true]; } });
  vinheta(st, 0.3);
}, 'casa');
shot(DENOVO, (st, t, u, a, b) => {   // segundos depois… começa tudo de novo; a Carol desiste
  const bal = sstep(a + 0.3, b - 0.2, t);
  cam(st, lerp(560, 580, u), 1370, lerp(1.9, 1.8, u));
  sofa(st, t, { bal, fnN: P => { P.maoD = A.celMao(1); P.ik(1, 70, -150, true); P.frente = [false, true]; P.olhar = [0, -0.2]; P.boca = 'reta'; }, fnC: P => { P.maoD = null; P.ik(1, -30, -290, true); P.frente = [false, true]; P.exp = 'fechado'; P.boca = 'reta'; P.headY = 6; } });
}, 'casa');

// ================= CENA 7 — geladeira =================
const C7 = I('n12') - 0.25, GX = 760, FX = 480;
const ABERTURAS = [0, 1.2, 2.1, 2.8, 3.3, 3.7, 4.0, 4.25];   // cada abertura mais rápida
function cozinha(st, t, abre, fn, desf = 1.2) { A.sala(st, t, A.COZINHA, { desf, extra: c => { A.geladeira(c, GX, t, abre); base(NA, FX, PISO, t, 1); NA.olhar = [1, 0]; NA.rostoX = 10; NA.ik(1, GX - 130 - FX + 140, -250, true); NA.frente = [false, true]; fn?.(NA, abre); sombra(c, FX, PISO, 110); NA.draw(c, t); } }); }
shot(C7, (st, t, u, a, b) => {
  const tt = t - a, ult = ABERTURAS.length - 1;
  let i = 0; while (i + 1 < ABERTURAS.length && ABERTURAS[i + 1] <= tt) i++;
  const d = i < ult ? ABERTURAS[i + 1] - ABERTURAS[i] : (b - a) - ABERTURAS[ult], f = (tt - ABERTURAS[i]) / d;
  const abre = i < ult ? Math.sin(clamp(f) * Math.PI) : easeOut(clamp(f * 4));
  const vista = i % 3;
  if (i === ult) cam(st, FX + 140, lerp(1270, 1255, f), lerp(2.6, 3.0, f));
  else if (vista === 0) cam(st, 620, 1360, 1.75);
  else if (vista === 1) cam(st, GX - 20, 1380, 2.6, [0, 0], 0.03);
  else cam(st, FX + 20, 1270, 3.2, [0, 0], -0.03);
  cozinha(st, t, abre, (P, ab) => {
    if (i === ult) { P.exp = 'normal'; P.boca = 'triste'; P.palp = 0.45; sobUma(P, -0.6); P.headTilt = 0.1; P.olhar = [1, 0.3]; P.sob = [6, 6]; P.sobA = [0.35, -0.35]; }
    else { P.olhar = [1, ab > 0.5 ? 0.2 : 0]; P.olhoTam = 1 + 0.25 * ab; P.boca = ab > 0.5 ? 'o' : 'reta'; P.exp = 'normal'; }
  }, i === ult ? 1.8 : 1.2);
}, 'cozinha');

// ================= CENA 8 — final: adulto e criança =================
const C8 = I('n13') - 0.25, OLHAM = pal('n13', 6) - 0.1, OMBRO = pal('n13', 9) - 0.15, FIM = I('n14') - 0.1;
const AX = 380, KX0 = 820;
function finalSala(st, t, fnA, fnK, desf = 1.4) { SALA(st, t, c => { fnK(KID, c); sombra(c, KID.x, PISO - 60, 80); KID.draw(c, t); base(NA, AX, PISO, t, 1); fnA(NA); sombra(c, AX, PISO, 110); NA.draw(c, t); }, desf); }
shot(C8, (st, t, u, a, b) => {   // o adulto olha para a câmera; atrás, a criança faz as mesmas coisas
  const ph = (t - a) / (OLHAM - a);
  cam(st, lerp(560, 600, u), lerp(1300, 1310, u), lerp(1.35, 1.45, u));
  finalSala(st, t, P => { P.olhar = [0, 0]; P.boca = 'sorriso'; sobUma(P, 0.8); }, (K, c) => {
    if (ph < 0.5) { const x = lerp(960, 640, ph * 2); A.sombraMonstro(c, x + 190, PISO - 60, 0.4, t, 1); corre(K, x, PISO - 60, t, { vel: 18, dir: -1 }); K.exp = 'medo'; K.boca = 'grito'; }
    else { const f = (ph - 0.5) * 2, n = Math.floor(f * 4), g = (f * 4) % 1; base(K, lerp(640, 900, f), PISO - 60 - Math.sin(g * Math.PI) * 50, t, 2); K.bracos(1.4, 0.2, 1.4, 0.2); K.olhar = [0.5, 1]; K.boca = 'bico'; }
  });
}, 'casa');
shot(OLHAM, (st, t, u, a, b) => {   // os dois se olham
  cam(st, 600, 1300, lerp(1.9, 2.0, u));
  finalSala(st, t, P => { P.flip = 1; P.olhar = [1, -0.1]; P.rostoX = 12; P.boca = 'reta'; sobUma(P, 1); }, K => { base(K, KX0, PISO - 60, t, 2); K.flip = -1; K.olhar = [-1, 0.2]; K.rostoX = -10; K.boca = 'reta'; sobUma(K, 1); });
}, 'casa');
shot(OMBRO, (st, t, u, a, b) => {   // e dão de ombros ao mesmo tempo
  const k = easeBack(prog(t, a, a + 0.4));
  cam(st, 600, 1290, lerp(1.85, 1.95, u));
  finalSala(st, t, P => { P.olhar = [1, 0]; P.rostoX = 10; P.boca = 'lado'; ombros(P, k); }, K => { base(K, KX0, PISO - 60, t, 2); K.flip = -1; K.olhar = [-1, 0]; K.rostoX = -10; K.boca = 'lado'; ombros(K, k); });
}, 'casa');
shot(FIM, (st, t, u, a, b) => {   // "qual dessas você ainda faz?": cara engraçada para a câmera
  const z = lerp(2.6, 3.4, easeOut(prog(t, a, a + 0.5))) + (t > b - 0.35 ? (t - (b - 0.35)) * 3 : 0);
  cam(st, AX + 110, 1290, z * 0.8, shake(t, impulse(t, b - 0.35, 1, 0.2)));
  finalSala(st, t, P => { P.olhar = [0, 0]; P.boca = 'torto'; P.exp = 'normal'; P.olhoTam = 1.2; sobUma(P, 1.4); P.ik(1, 150, -190, true); P.frente = [false, true]; P.headTilt = -0.1; }, K => { base(K, AX + 220, PISO - 60, t, 2); K.olhar = [0, 0]; K.boca = 'torto'; K.exp = 'normal'; K.olhoTam = 1.2; sobUma(K, 1.4); K.ik(1, 150, -190, true); K.frente = [false, true]; K.headTilt = 0.1; }, 2);
}, 'casa');

// ---------- luz e grade ----------
const LUZES = {
  casa: { dir: -1, sombra: 0.3, tinta: '#ffe0b0', tintaA: 0.14, aro: 'rgba(255,220,170,0.95)', aroA: 0.7, topo: 0.3, proj: { a: 0.3, dx: 0.2, comp: 0.2, blur: 8 } },
  escuro: { dir: 1, sombra: 0.4, tinta: '#8aa0ff', tintaA: 0.2, aro: 'rgba(150,180,255,1)', aroA: 0.9, topo: 0.1, proj: { a: 0.2, dx: -0.4, comp: 0.26, blur: 10 } },
  dia: { dir: 1, sombra: 0.28, tinta: '#fff4dc', tintaA: 0.1, aro: 'rgba(255,240,200,0.9)', aroA: 0.6, topo: 0.22, proj: { a: 0.3, dx: -0.6, comp: 0.3, blur: 8 } },
  carro: { dir: 1, sombra: 0.4, tinta: '#ffc890', tintaA: 0.22, aro: 'rgba(255,190,120,1)', aroA: 0.9, topo: 0.1, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
  quarto: { dir: 1, sombra: 0.34, tinta: '#a8c0ff', tintaA: 0.16, aro: 'rgba(255,220,160,1)', aroA: 0.8, topo: 0.1, proj: { a: 0.2, dx: -0.4, comp: 0.26, blur: 9 } },
  cozinha: { dir: 1, sombra: 0.28, tinta: '#e8f6ff', tintaA: 0.14, aro: 'rgba(220,245,255,1)', aroA: 0.8, topo: 0.25, proj: { a: 0.3, dx: -0.4, comp: 0.24, blur: 8 } },
};
const GR = {
  casa: { bloom: 0.32, quente: 0.12, frio: 0, contraste: 0.12, poeira: 0.25 },
  escuro: { bloom: 0.36, quente: 0, frio: 0.16, contraste: 0.2, poeira: 0.05 },
  dia: { bloom: 0.3, quente: 0.08, frio: 0, contraste: 0.12, poeira: 0.3 },
  carro: { bloom: 0.45, quente: 0.06, frio: 0.08, contraste: 0.18, poeira: 0.05 },
  quarto: { bloom: 0.36, quente: 0.02, frio: 0.12, contraste: 0.15, poeira: 0.1 },
  cozinha: { bloom: 0.4, quente: 0.02, frio: 0.06, contraste: 0.12, poeira: 0.2 },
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
const lim = [0, I('n2') - 0.25, C3, C4, C5, C6, C7, C8, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
