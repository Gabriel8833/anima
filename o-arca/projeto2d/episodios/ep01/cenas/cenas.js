// ARCA — comédia absurda (~61 s): o rapaz que tenta adotar um ecossistema inteiro
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, star5 } from '../../../motor/desenho.js';
import { CHAO, tinta, luz, desatura, centro } from '../../../cenarios/mog.js';
import { casa, sofa } from '../../../cenarios/casa.js';
import { cao, caoRosto, gato, gatoRosto, pombo, bicho, camaLuxo, tigelaLuxo, mesaJantar, velas, pratoChique, tag, placaArca, moldSonho, luzDivina, fachadaCasa, FC } from '../../../cenarios/bichos.js';
import { jovemM, maeFam } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;

// ---------- elenco ----------
const HE = jovemM(4);       // o protagonista (camiseta azul, roupa casual)
const FA = maeFam();        // a família
for (const Q of [HE, FA]) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; return Q; }; }
const C1 = { cor: '#d8964a' }, C2 = { cor: '#f4f0e8', mancha: '#2b1f2a', orelhaCor: '#2b1f2a', orelhaPe: true };
const GATO1 = { cor: '#f0a040', listra: '#c8702a' }, GATO2 = { cor: '#9a9aa8', listra: '#6a6a78', barriga: '#e8e8f0' };

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
const respira = t => Math.sin(t * 1.4) * 2.5;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = respira(t + o); Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
function anda(Q, t, vel = 7, amp = 30) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.ik(-1, -58 + sw * amp, -96); Q.ik(1, 58 - sw * amp, -96); }
function agacha(Q, k) { if (k <= 0.001) return; const d = 80 * k, hy = (Q.d.barra ?? -36) - 30; Q.y += d * Q.s; Q.pernas = [-1, 1].map(sd => ({ p: [sd * (40 + 34 * k), -d - 4], j: [sd * (40 + 62 * k), (hy - d) / 2 - 22 * k] })); }
function cam(st, x, y, z, rot = 0, shk = [0, 0]) { st.setCam(x, y, z, rot, shk); }
const cabeca = Q => Q.cabeca();
function lagrimas(c, Q, t, k, jato = 0) {   // lágrimas dramáticas (jato = chafariz de desenho animado)
  if (k <= 0.01) return;
  for (const s of [-1, 1]) { const [ex, ey] = Q.olhoMundo(s); c.save(); c.globalAlpha *= k;
    if (jato) for (let i = 0; i < 8; i++) { const u = (t * 2.2 + i / 8) % 1; circle(c, ex + s * u * 160 * Q.s, ey + 10 + (-90 * u + 260 * u * u) * Q.s, (12 - u * 5) * Q.s, '#8ac8ff', { lw: 2 }); }
    else { const u = (t * 0.9 + (s > 0 ? 0.5 : 0)) % 1; shape(c, cc => { const x = ex + s * 10, yy = ey + 20 + u * 90 * Q.s; cc.moveTo(x, yy - 12); cc.quadraticCurveTo(x + 9, yy + 6, x, yy + 9); cc.quadraticCurveTo(x - 9, yy + 6, x, yy - 12); }, '#8ac8ff', { lw: 3 }); }
    c.restore(); }
}
function coracoes(c, x, y, t, a = 1, n = 5) { if (a <= 0.01) return; for (let i = 0; i < n; i++) { const r = rng(i + 7), u = (t * 0.6 + r()) % 1; c.save(); c.globalAlpha *= a * (1 - u); c.translate(x + (r() - 0.5) * 260 + Math.sin(t * 3 + i) * 20, y - u * 260); c.scale(0.6 + r() * 0.5, 0.6 + r() * 0.5); shape(c, cc => { cc.moveTo(0, 10); cc.bezierCurveTo(-30, -14, -16, -40, 0, -24); cc.bezierCurveTo(16, -40, 30, -14, 0, 10); }, '#ff5a7a', { lw: 4 }); c.restore(); } }
function linhasDrama(st, t, a, cor = '#ffffff') {   // linhas de impacto ao redor da tela
  if (a <= 0.01) return; const c = st.c; c.save(); c.globalAlpha = a * 0.75; const r = rng(Math.floor(t * 12));
  for (let i = 0; i < 40; i++) { const an = r() * TAU, r0 = 420 + r() * 200; c.strokeStyle = cor; c.lineWidth = 3 + r() * 6; c.beginPath(); c.moveTo(W / 2 + Math.cos(an) * r0, H / 2 + Math.sin(an) * r0 * 1.6); c.lineTo(W / 2 + Math.cos(an) * 1400, H / 2 + Math.sin(an) * 2200); c.stroke(); }
  c.restore();
}
function holofote(st, x, y, a) { if (a <= 0.01) return; const c = st.c; c.save(); const g = c.createRadialGradient(x, y, 80, x, y, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,6,20,${0.85 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function notas(c, x, y, t, a = 1) { if (a <= 0.01) return; for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; c.save(); c.globalAlpha *= a * (1 - u); c.translate(x + i * 30 + Math.sin(t * 4 + i) * 14, y - u * 160); line(c, [[0, 0], [0, -34]], '#2b1f2a', 5); ellipse(c, -8, 2, 11, 8, '#2b1f2a', { stroke: null }); line(c, [[0, -34], [14, -24]], '#2b1f2a', 5); c.restore(); } }
const caoNoColo = (o = {}) => (c, s, t) => cao(c, -s * 10, 70, t, { s: 0.62, pose: 'sentado', flip: s > 0 ? -1 : 1, lingua: 1, ...o });
const sacola = (c) => { line(c, [[-14, 0], [-20, 40]], '#c8c0b0', 4); line(c, [[14, 0], [20, 40]], '#c8c0b0', 4); rrect(c, -46, 36, 92, 100, 8, '#f4f0e6', { lw: 4 }); circle(c, -16, 34, 16, '#e2473a', { lw: 3 }); line(c, [[12, 36], [22, 4]], '#3a9a4a', 6); };

// rua com o rapaz e o que mais aparecer
function rua(st, t, cv, extra, k = 0) { cam(st, ...cv); centro(st, t, { k, extra }); }

// =============================== CENA 1 — O PRIMEIRO CONTATO (0–10,3) ===============================
const S1 = { para: pal('1b', 8), rostoCao: pal('1b', 9) + 0.15, pronto: I('1c'), acabou: pal('1c', 1) };
const CAO_X = 1400;
export const c1 = { inicio: 0, fim: I('2a') - 0.2, criar: st => ({ desenhar(t) {
  if (t >= S1.rostoCao && t < S1.pronto) {   // close lento no rosto do cachorro, olhar triste
    const k = prog(t, S1.rostoCao, S1.pronto);
    const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#b8c8d8'], [1, '#8a7a7a']]); glow(c, W / 2, H * 0.45, 700, '#fff0d0', 0.5);
    caoRosto(c, W / 2, H * 0.47, lerp(1.7, 2.1, easeInOut(k)), t, { ...C1, grande: 1, triste: 1, olhar: [0, -0.3], lagrima: sstep(0.3, 0.7, k) });
    desatura(st, 0.25); st.vignette(0.5);
    return;
  }
  const xa = Math.min(t, S1.para) * 165 - 200;    // anda tranquilo até ver o cachorro
  base(HE, xa, 1760, t, 1);
  if (t < S1.para) { anda(HE, t, 7.5); HE.boca = 'sorriso'; HE.olhar = [0.4, -0.2]; HE.rostoX = 6; }
  else { HE.olhar = [1, 0.6]; HE.rostoX = 18; HE.exp = 'choque'; HE.boca = 'o'; HE.olhoTam = 1.3; HE.lean = -0.08 * Math.exp(-(t - S1.para) * 4); }
  if (t >= S1.pronto) {   // "Pronto. Sua vida acabou."
    const ac = t > S1.acabou;
    HE.exp = 'preocupado'; HE.boca = ac ? 'triste' : 'tremendo'; HE.mareja = 1; HE.olhoTam = 1.45; HE.tremor = 0.6; HE.olhar = [0.9, 0.4]; HE.rostoX = 14;
    if (ac) { HE.ik(-1, 20, -200); HE.ik(1, 50, -190); HE.frente = [true, true]; HE.lean = -0.12; HE.headTilt = -0.15; }
  }
  const [hx, hy] = HE.cabeca();
  let cv;
  if (t < S1.para) cv = [xa + 120, 1420, 1.25];
  else if (t < S1.pronto) { const k = easeInOut(prog(t, S1.para, S1.rostoCao)); cv = [lerp(xa + 120, (xa + CAO_X) / 2, k), lerp(1420, 1550, k), lerp(1.25, 1.5, k), 0, shake(t, impulse(t, S1.para, 1, 0.3))]; }
  else if (t < S1.acabou) { const k = easeOut(prog(t, S1.pronto, S1.pronto + 0.25)); cv = [hx + 18, hy - 6, lerp(3.2, 6.5, k), 0, shake(t, 0.25)]; }
  else { const k = easeOut(prog(t, S1.acabou, S1.acabou + 0.3)); cv = [hx, hy + 60, lerp(4.5, 2.6, k), -0.06, shake(t, impulse(t, S1.acabou, 2.5, 0.4))]; }
  rua(st, t, cv, c => {
    cao(c, CAO_X, 1745, t, { ...C1, pose: 'deitado', flip: -1, triste: 1, grande: t > S1.para ? 1 : 0.4, olhar: [0.5, -0.6], rabo: 0.1 });
    HE.draw(c, t);
    if (t < S1.para) notas(c, hx + 90, hy - 80, t, 0.9);
    if (t >= S1.pronto) lagrimas(c, HE, t, sstep(S1.pronto, S1.pronto + 0.3, t), t > S1.acabou ? 1 : 0);
  });
  if (t >= S1.pronto) { desatura(st, 0.55); tinta(st, '#4a5a9a', 0.25); linhasDrama(st, t, t > S1.acabou ? 0.6 : 0.3); holofote(st, W / 2, H * 0.45, 0.8); }
  if (t > S1.para && t < S1.pronto) st.overlay('#ffffff', impulse(t, S1.para, 0.5, 0.15));
} }) };

// =============================== CENA 2 — A ADOÇÃO IMAGINÁRIA (10,3–20,4) ===============================
const S2 = { coit: pal('2a', 6), casa: pal('2a', 7), sonho: I('2b') - 0.05, nome: pal('2b', 6) - 0.1, cama: pal('2b', 9) - 0.05, racao: pal('2b', 13) - 0.05, volta: E('2b') + 0.05 };
const NOMES = [['THOR', '#e2473a', -0.15], ['PAÇOCA', '#f4a030', 0.12], ['BISCOITO', '#3a8ad8', -0.08], ['MEL', '#e86a9a', 0.18], ['SR. FOFURA', '#35a868', -0.1], ['BOB', '#8a5cc7', 0.1]];
export const c2 = { inicio: c1.fim, fim: I('3a') - 0.2, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < S2.sonho) {
    // ajoelhado ao lado do cachorro
    base(HE, 1180, 1760, t, 1); agacha(HE, 1); HE.olhar = [1, 0.5]; HE.rostoX = 16; HE.mareja = 1; HE.exp = 'preocupado'; HE.boca = 'triste'; HE.ik(-1, 30, -200); HE.frente = [true, false];
    HE.ik(1, 150, -80);   // faz carinho
    if (t > S2.coit) { HE.boca = 'tremendo'; HE.aperta = 0.5; HE.tremor = 0.5; HE.headTilt = 0.12; }
    let turn = 0; if (t > S2.casa) { turn = Math.sin((t - S2.casa) * 9); HE.rostoX = 22 * turn; HE.olhar = [turn, 0]; HE.exp = 'choque'; HE.boca = 'o'; HE.aperta = 0; HE.tremor = 0; HE.headTilt = 0; }
    const [hx, hy] = HE.cabeca();
    const zz = t > S2.coit && t < S2.casa ? 3.4 : 2.0;
    rua(st, t, [t > S2.coit && t < S2.casa ? hx + 30 : 1300, t > S2.coit && t < S2.casa ? hy + 30 : 1500, zz, 0, shake(t, impulse(t, S2.coit, 1.2, 0.3))], cc => {
      cao(cc, CAO_X, 1745, t, { ...C1, pose: 'deitado', flip: -1, triste: 1, grande: 1, olhar: [-0.6, -0.8], rabo: 0.3 + 0.3 * Math.sin(t) });
      HE.draw(cc, t); lagrimas(cc, HE, t, 1, t > S2.coit && t < S2.casa ? 1 : 0);
      if (t > S2.casa) for (const sd of [-1, 1]) sparkle(cc, hx + sd * 150, hy - 40 + Math.sin(t * 9) * 10, 18, '#ffffff', 0.9);
    });
    desatura(st, 0.35); tinta(st, '#6a7ab8', 0.15);
    return;
  }
  if (t >= S2.volta) { st.overlay('#ffffff', 1); return; }
  // ---- imaginação ----
  const fase = t < S2.cama ? 0 : t < S2.racao ? 1 : 2;
  const quad = [S2.sonho, S2.cama, S2.racao][fase], kq = t - quad;
  if (fase === 0) {
    // ele (no sonho) segurando o cachorro no alto, nomes pipocando
    cam(st, 540, 1240, 1.15 + kq * 0.03, Math.sin(t * 2) * 0.02);
    st.camada(0.2, cc => { vgrad(cc, -900, -400, 3000, 3000, [[0, '#ffd8f0'], [1, '#c8e8ff']]); for (let i = 0; i < 10; i++) circle(cc, -200 + i * 160, 600 + Math.sin(i * 2) * 400, 50 + i % 3 * 20, 'rgba(255,255,255,0.6)', { stroke: null }); });
    st.mundo(cc => {
      vgrad(cc, -900, 1740, 3000, 600, [[0, '#f8e8f8'], [1, '#e8d8f8']]);
      base(HE, 540, 1760, t, 1); HE.exp = 'feliz'; HE.boca = 'aberta'; HE.ik(-1, -60, -420); HE.ik(1, 60, -420); HE.jump = Math.abs(Math.sin(t * 6)) * 20;
      const [hx, hy] = HE.cabeca();
      cao(cc, 540, hy - 120 - HE.jump * 0, t, { ...C1, pose: 'pe', s: 1.0, lingua: 1, rabo: 1.5, olhar: [0, 0], roupa: '#e2473a', coroa: 1 });
      HE.draw(cc, t);
      coracoes(cc, 540, hy - 200, t, 0.8, 6);
    });
    if (t > S2.nome) NOMES.forEach(([n, cor, rot], i) => { const t0 = S2.nome + i * 0.22, k = easeBack(prog(t, t0, t0 + 0.25)); tag(c, [260, 800, 300, 780, 540, 250][i], [330, 420, 1460, 1380, 560, 1180][i] + Math.sin(t * 3 + i) * 8, n, { fundo: cor, rot: rot + Math.sin(t * 2 + i) * 0.04, k, tam: 60 }); });
  } else if (fase === 1) {
    // cama de luxo enorme, cachorro de roupinha dormindo
    cam(st, 540, 1300, lerp(1.25, 1.4, prog(t, S2.cama, S2.racao)));
    st.camada(0.4, cc => { vgrad(cc, -900, -400, 3000, 3000, [[0, '#6a4a8a'], [1, '#a87ab8']]); for (let i = 0; i < 12; i++) sparkle(cc, -100 + i * 120, 500 + (i * 137 % 600), 12, '#fff8d0', 0.6 + 0.4 * Math.sin(t * 4 + i)); });
    st.mundo(cc => {
      vgrad(cc, -900, 1700, 3000, 600, [[0, '#8a5a3a'], [1, '#6a4028']]);
      camaLuxo(cc, 540, 1720, 1.1, t);
      cao(cc, 520, 1470, t, { ...C1, pose: 'deitado', s: 1.1, piscar: 1, roupa: '#3a8ad8', rabo: 0.2, coroa: 1 });
      for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; circle(cc, 660 + u * 80, 1360 - u * 180, 10 + u * 16, null, { stroke: '#ffffff', lw: 4, alpha: 1 - u }); }
    });
  } else {
    // a ração: prato de luxo; ele calcula o lugar exato
    cam(st, 660, 1380, 1.35, 0, shake(t, impulse(t, S2.racao + 0.6, 0.6, 0.2)));
    st.camada(0.4, cc => vgrad(cc, -900, -400, 3000, 3000, [[0, '#fff0c8'], [1, '#f8d8a8']]));
    st.mundo(cc => {
      vgrad(cc, -900, 1700, 3000, 600, [[0, '#d8b88a'], [1, '#b8946a']]);
      for (let x = -400; x < 1600; x += 120) line(cc, [[x, 1700], [x + (x - 540) * 0.4, 2300]], 'rgba(90,50,20,0.15)', 4);
      const bx = 760 + (t < S2.racao + 0.6 ? Math.sin((t - S2.racao) * 12) * 120 * (1 - prog(t, S2.racao, S2.racao + 0.6)) : 0);
      // linhas de medida tracejadas até o prato
      cc.save(); cc.setLineDash([16, 12]); line(cc, [[400, 1840], [bx, 1840]], '#e2473a', 5); line(cc, [[bx, 1600], [bx, 1860]], '#e2473a', 5); cc.restore();
      base(HE, 390, 1760, t, 1); HE.exp = 'normal'; HE.aperta = 0.6; HE.boca = 'bico'; HE.olhar = [1, 0.5]; HE.rostoX = 16; HE.ik(1, 130, -290); HE.ik(-1, -40, -250); HE.headTilt = 0.1;
      HE.maoD = (c2_, s) => { c2_.save(); c2_.rotate(-0.3); rrect(c2_, -18, -60, 36, 56, 6, '#3a3a44', { lw: 3 }); for (let i = 0; i < 6; i++) rrect(c2_, -12 + (i % 2) * 14, -46 + Math.floor(i / 2) * 14, 10, 8, 2, '#f4c430', { stroke: null }); c2_.restore(); };
      HE.draw(cc, t);
      tigelaLuxo(cc, bx, 1800, 0.9, t, 1);
      cao(cc, bx - 230, 1810, t, { ...C1, pose: 'sentado', s: 1, lingua: 1, rabo: 1.6, olhar: [0.6, 0.4], roupa: '#e86a9a', gravata: '#f4c430' });
      if (t > S2.racao + 0.6) { sparkle(cc, bx, 1680, 30 * win(t, S2.racao + 0.6, S2.racao + 0.7, S2.racao + 0.9, S2.racao + 1.2), '#fff6a0', 1); }
    });
  }
  moldSonho(st, t, 1);
  st.overlay('#ffffff', win(t, quad - 0.02, quad, quad + 0.02, quad + 0.18) * 0.8);
} }) };

// =============================== CENA 3 — O PROBLEMA AUMENTA (20,4–29,7) ===============================
const S3 = { outro: I('3a') + 0.35, deses: I('3b') + 0.3, abraca: pal('3b', 6), gato: I('3c') - 0.1, missao: I('3d'), ceu: pal('3d', 2), sonho: E('3d') - 0.75 };
const X3 = 600;
export const c3 = { inicio: c2.fim, fim: I('4a') - 0.2, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t >= S3.sonho) {   // montagem rápida: todos juntos no sofá
    cam(st, 540, 1380, 1.35 + (t - S3.sonho) * 0.1);
    st.camada(0.4, cc => vgrad(cc, -900, -400, 3000, 3000, [[0, '#ffe0f0'], [1, '#e8c8f8']]));
    st.mundo(cc => {
      vgrad(cc, -900, 1700, 3000, 600, [[0, '#c8a8d8'], [1, '#a888c8']]);
      sofa(cc, 540, 1720, '#e86a7a');
      base(HE, 540, 1640, t, 1); HE.semPernas = true; HE.exp = 'feliz'; HE.boca = 'aberta'; HE.ik(-1, -180, -170); HE.ik(1, 180, -170);
      HE.draw(cc, t);
      cao(cc, 330, 1560, t, { ...C1, pose: 'deitado', s: 0.8, piscar: 1, rabo: 0.6 });
      cao(cc, 760, 1560, t, { ...C2, pose: 'deitado', s: 0.8, flip: -1, piscar: 1, rabo: 0.6 });
      gato(cc, 540, 1320, t, { ...GATO1, pose: 'deitado', s: 0.8, ronrona: 1 });
      coracoes(cc, 540, 1300, t, 1, 7);
    });
    moldSonho(st, t, 1);
    st.overlay('#ffffff', win(t, S3.sonho - 0.02, S3.sonho, S3.sonho + 0.02, S3.sonho + 0.18) * 0.8);
    return;
  }
  // rua: ele com o primeiro cachorro do lado
  base(HE, X3, 1760, t, 1); HE.boca = 'sorriso'; HE.olhar = [-0.5, 0.4];
  let cv = [X3 + 120, 1430, 1.3];
  const c2x = X3 + 420, c2v = sstep(S3.outro - 0.2, S3.outro + 0.15, t);
  if (t > S3.outro) { HE.exp = 'choque'; HE.boca = 'aberta'; HE.olhoTam = 1.5; HE.olhar = [1, 0.4]; HE.rostoX = 18; const k = easeOut(prog(t, S3.outro, S3.outro + 0.2)); const [hx, hy] = HE.cabeca(); cv = [lerp(X3 + 120, hx + 20, k), lerp(1430, hy, k), lerp(1.3, 3.4, k), 0, shake(t, impulse(t, S3.outro, 1.5, 0.3))]; }
  if (t > S3.deses) { HE.exp = 'preocupado'; HE.boca = 'grito'; HE.ik(-1, -66, -330); HE.ik(1, 66, -330); HE.frente = [true, true]; HE.tremor = 1; HE.olhoTam = 1.3; HE.mareja = 1; cv = [X3 + 180, 1450, 1.7, Math.sin(t * 20) * 0.01, shake(t, 0.25)]; }
  if (t > S3.abraca) { HE.reset(); base(HE, c2x - 150, 1760, t, 1); agacha(HE, 1); HE.exp = 'fechado'; HE.boca = 'sorriso'; HE.mareja = 0; HE.ik(-1, 120, -60); HE.ik(1, 230, -60); HE.frente = [true, true]; HE.headTilt = 0.2; cv = [c2x - 60, 1560, 2.1]; }
  if (t > S3.gato) { // whip-pan para o gato
    const k = easeInOut(prog(t, S3.gato, S3.gato + 0.35));
    cv = [lerp(c2x - 60, 1500, k), lerp(1560, 1450, k), lerp(2.1, 1.6, k), 0, shake(t, impulse(t, S3.gato, 1, 0.2))];
    HE.olhar = [1, 0]; HE.exp = 'choque'; HE.boca = 'o';
  }
  if (t > S3.missao) { HE.reset(); base(HE, c2x - 150, 1760, t, 1); const look = t < S3.ceu ? Math.sin((t - S3.missao) * 8) : 0; HE.olhar = t < S3.ceu ? [look, 0] : [0, -1]; HE.rostoX = t < S3.ceu ? look * 20 : 0; HE.exp = t < S3.ceu ? 'normal' : 'choque'; HE.boca = t < S3.ceu ? 'reta' : 'o';
    if (t > S3.ceu) { HE.ik(-1, -150, -380); HE.ik(1, 150, -380); HE.mareja = 0.8; HE.headTilt = 0; HE.jump = sstep(S3.ceu, S3.ceu + 0.5, t) * 40; }
    const [hx, hy] = HE.cabeca(); cv = t < S3.ceu ? [c2x + 200, 1500, 1.5] : [hx, hy - 200 * prog(t, S3.ceu, S3.sonho), lerp(2.2, 1.6, prog(t, S3.ceu, S3.sonho))];
  }
  rua(st, t, cv, cc => {
    cao(cc, X3 - 240, 1780, t, { ...C1, pose: 'sentado', lingua: 1, rabo: 1.3, olhar: [0.6, -0.4] });
    if (c2v > 0) cao(cc, c2x, 1770, t, { ...C2, pose: t > S3.abraca ? 'sentado' : 'deitado', flip: -1, triste: t > S3.abraca ? 0 : 1, grande: 1, olhar: [-0.5, -0.5], alpha: c2v, lingua: t > S3.abraca ? 1 : 0, rabo: t > S3.abraca ? 1.5 : 0.2 });
    if (t > S3.gato - 0.6) { const k = easeOut(prog(t, S3.gato - 0.6, S3.gato + 0.2)); gato(cc, lerp(2100, 1560, k), 1765, t, { ...GATO1, pose: k < 1 ? 'anda' : 'sentado', flip: -1, olhar: [-0.6, 0], rabo: 1 }); }
    HE.draw(cc, t);
    if (t > S3.abraca && t < S3.gato) coracoes(cc, c2x - 80, 1500, t, 1, 5);
  });
  if (t > S3.deses && t < S3.abraca) linhasDrama(st, t, 0.5);
  if (t > S3.ceu) { luzDivina(st, W / 2, sstep(S3.ceu - 0.1, S3.ceu + 0.3, t), t); }
} }) };

// =============================== CENA 4 — PERDA TOTAL DO CONTROLE (29,7–36,2) ===============================
const S4 = { pombo: I('4a') - 0.1, abaixa: I('4b') - 0.1, mao: pal('4b', 2), jantar: E('4b') - 0.45, eco: I('4c') - 0.05, inteiro: pal('4c', 7) };
const PX = 900;
const DESFILE = (() => { const r = rng(44), out = []; const tipos = ['cao', 'gato', 'pombo', 'cao', 'gato', 'bicho', 'cao', 'pombo', 'gato', 'cao', 'pombo', 'cao', 'gato', 'cao', 'pombo', 'gato', 'cao', 'pombo', 'gato', 'cao', 'pombo', 'gato', 'cao', 'cao']; [...tipos, ...tipos].forEach((tp, i) => out.push({ tp, dx: -240 - Math.floor(i / 2) * 230 - r() * 80, dy: (i % 2) * 110 + r() * 20, cor: ['#d8964a', '#f4f0e8', '#5a4030', '#e8c890', '#2a2a30', '#b86a3a'][i % 6], gc: [GATO1, GATO2, { cor: '#2a2a30', listra: '#1a1a20' }][i % 3], fase: r() * 6, voa: tp === 'pombo' && i % 2 })); return out; })();
export const c4 = { inicio: c3.fim, fim: I('5a') - 0.2, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t >= S4.jantar && t < S4.eco) {   // imaginação: o pombo de gravata no jantar
    cam(st, 540, 1330, 1.9 + (t - S4.jantar) * 0.2);
    st.camada(0.4, cc => { vgrad(cc, -900, -400, 3000, 3000, [[0, '#3a2a4a'], [1, '#6a4a5a']]); glow(cc, 540, 1100, 600, '#ffd890', 0.4); });
    st.mundo(cc => {
      vgrad(cc, -900, 1700, 3000, 600, [[0, '#5a3a2a'], [1, '#3a2418']]);
      rrect(cc, 470, 1080, 180, 320, 30, '#8a2a3a', { lw: 6 }); rrect(cc, 490, 1100, 140, 280, 24, '#a83a4a', { stroke: null });
      pombo(cc, 560, 1450, t, { pose: 'sentado', s: 2.2, gravata: '#e2473a', guardanapo: 1, olhar: [-0.5, 0], flip: -1 });
      mesaJantar(cc, 540, 1720, 1);
      pratoChique(cc, 470, 1385, 1); velas(cc, 760, 1390, t);
      rrect(cc, 300, 1340, 10, 50, 3, '#c8c8d0', { stroke: null });
    });
    moldSonho(st, t, 1);
    st.overlay('#ffffff', win(t, S4.jantar - 0.02, S4.jantar, S4.jantar + 0.02, S4.jantar + 0.16) * 0.8);
    return;
  }
  if (t >= S4.eco) {   // ECOSSISTEMA: zoom out com o desfile de bichos
    const k = easeOut(prog(t, S4.eco, S4.eco + 0.35)), k2 = easeOut(prog(t, S4.inteiro, S4.inteiro + 0.3));
    const xa = 900 + (t - S4.eco) * 200;
    base(HE, xa, 1770, t, 1); anda(HE, t, 8, 0); HE.ik(-1, -130, -380); HE.ik(1, 130, -380); HE.exp = 'feliz'; HE.boca = 'aberta';
    cam(st, xa - 420 * k - 360 * k2, 1600 - 120 * k2, lerp(1.6, 0.9, k) * lerp(1, 0.66, k2), 0, shake(t, impulse(t, S4.eco, 2, 0.3) + impulse(t, S4.inteiro, 2.5, 0.3)));
    centro(st, t, { extra: cc => {
      for (const d of DESFILE) { const x = xa + d.dx, y = 1790 + d.dy;
        if (d.tp === 'cao') cao(cc, x, y, t, { cor: d.cor, pose: 'anda', lingua: 1, rabo: 1.2, fase: d.fase, s: 0.95 });
        else if (d.tp === 'gato') gato(cc, x, y, t, { ...d.gc, pose: 'anda', fase: d.fase });
        else if (d.tp === 'bicho') bicho(cc, x, y, t, { anda: 1, fase: d.fase });
        else pombo(cc, x, d.voa ? 1450 + Math.sin(t * 3 + d.fase) * 60 : y, t, { pose: d.voa ? 'voa' : 'anda', fase: d.fase, s: 1.1 }); }
      HE.draw(cc, t);
    } });
    return;
  }
  // o pombo chega, ele se abaixa e oferece a mão como numa apresentação formal
  base(HE, 560, 1760, t, 1); HE.olhar = [1, 0.5]; HE.rostoX = 14; HE.boca = 'sorriso';
  const pxw = lerp(1300, PX, easeOut(prog(t, S4.pombo, S4.abaixa)));
  let cv = [760, 1500, 1.5];
  if (t > S4.pombo) { HE.exp = 'choque'; HE.boca = 'o'; cv = [760, lerp(1500, 1600, prog(t, S4.pombo, S4.abaixa)), lerp(1.5, 1.9, easeInOut(prog(t, S4.pombo, S4.abaixa)))]; }
  if (t > S4.abaixa) { const k = easeInOut(prog(t, S4.abaixa, S4.abaixa + 0.9)); agacha(HE, k); HE.exp = 'normal'; HE.boca = 'sorriso'; HE.palp = 0.3; HE.ik(1, lerp(58, 200, k), lerp(-96, 20, k)); HE.ik(-1, -30, -200); HE.frente = [true, false]; HE.headTilt = 0.15 * k; HE.mareja = 0.6; cv = [lerp(760, 740, k), 1600, lerp(1.9, 2.0, k)]; }
  rua(st, t, cv, cc => {
    cao(cc, 280, 1780, t, { ...C1, pose: 'sentado', lingua: 1, rabo: 1, olhar: [0.8, 0] });
    cao(cc, 150, 1790, t, { ...C2, pose: 'sentado', lingua: 1, rabo: 1, olhar: [0.8, 0], fase: 2 });
    gato(cc, 400, 1775, t, { ...GATO1, pose: 'sentado', olhar: [0.6, 0], fase: 1 });
    HE.draw(cc, t);
    const anda4 = t < S4.abaixa - 0.1;
    pombo(cc, pxw, 1765, t, { pose: anda4 ? 'anda' : 'pe', flip: -1, triste: t > S4.mao ? 0 : 1, s: 1.3, olhar: [-0.6, -0.3], asa: t > S4.mao ? Math.sin(t * 6) * 0.2 : 0 });
  });
} }) };

// =============================== CENA 5 — A ARCA DE NOÉ (36,2–42,7) ===============================
const S5 = { porta: I('5a') + 0.15, cao: pal('5a', 6) - 0.1, gatos: pal('5a', 7) - 0.1, pombo: pal('5a', 10) - 0.1, bicho: pal('5a', 13) - 0.1, nemsabe: pal('5a', 16) };
const MESA = 700;
function sala(st, t, { porta = 0, cv, extra }) {
  cam(st, ...cv);
  casa(st, t, { portaRua: porta, extra: cc => {
    // mesinha de centro (um bicho mora embaixo)
    for (const k of [-1, 1]) rrect(cc, MESA + k * 150 - 10, 1630, 20, 110, 4, '#7a4a2a', { lw: 4 });
    extra(cc);
    rrect(cc, MESA - 190, 1610, 380, 30, 8, '#a86a3a', { lw: 5 });
    rrect(cc, MESA - 30, 1580, 60, 30, 6, '#5ab0e8', { lw: 3 });
  } });
}
function bichosSala(cc, t, { s5 = 1 } = {}) {
  // cachorro correndo de um lado para o outro
  const ucao = ((t - S5.cao) * 0.55) % 2, xc = ucao < 1 ? lerp(-200, 1600, ucao) : lerp(1600, -200, ucao - 1);
  if (t > S5.cao) cao(cc, xc, 1860, t, { ...C1, pose: 'corre', flip: ucao < 1 ? 1 : -1, lingua: 1, rabo: 2, vel: 20, s: 1.05 });
  cao(cc, 1150, 1830, t, { ...C2, pose: 'sentado', flip: -1, lingua: 1, rabo: 1.5, fase: 2 });
  // dois gatos pulam no sofá
  [[GATO1, 120, 0], [GATO2, 400, 0.25]].forEach(([G, sx, d], i) => { const t0 = S5.gatos + d, k = prog(t, t0, t0 + 0.45); if (t < t0) return; const x = lerp(i ? 1000 : -300, sx, k), y = lerp(1800, 1550, k) - Math.sin(k * Math.PI) * 280; gato(cc, x, y, t, { ...G, pose: k < 1 ? 'pula' : 'sentado', flip: i ? -1 : 1, olhar: [i ? -0.5 : 0.5, 0], fase: i * 2 }); });
  // pombo voando em círculos
  if (t > S5.pombo) { const a = (t - S5.pombo) * 2.4; pombo(cc, 600 + Math.cos(a) * 520, 1080 + Math.sin(a * 1.3) * 200, t, { pose: 'voa', flip: Math.sin(a) > 0 ? -1 : 1, s: 1.2 }); }
}
export const c5 = { inicio: c4.fim, fim: I('6a') - 0.2, criar: st => ({ desenhar(t) {
  const pa = easeOut(prog(t, S5.porta, S5.porta + 0.2));
  const xe = lerp(1400, 900, easeOut(prog(t, S5.porta + 0.1, S5.porta + 0.8)));
  base(HE, xe, 1790, t, 1); HE.exp = 'feliz'; HE.boca = 'aberta'; HE.ik(-1, -150, -360); HE.ik(1, 150, -360);
  if (t < S5.porta + 0.8) { anda(HE, t, 9, 0); HE.ik(-1, -150, -360); HE.ik(1, 150, -360); }
  if (t > S5.bicho) { HE.exp = 'normal'; HE.boca = 'o'; HE.olhar = [-1, 0.8]; HE.rostoX = -16; HE.headTilt = -0.2; HE.ik(-1, -50, -240); HE.ik(1, 60, -300); }
  if (t > S5.nemsabe) { HE.exp = 'feliz'; HE.boca = 'sorriso'; HE.headTilt = 0; HE.ik(-1, -70, -150); HE.ik(1, 70, -150); HE.lean = 0; HE.d = { ...HE.d }; HE.jump = 0; }
  let cv = [lerp(1150, 800, easeInOut(prog(t, S5.porta, S5.cao))), 1450, 1.2, 0, shake(t, impulse(t, S5.porta, 2.5, 0.3))];
  if (t > S5.bicho && t < S5.nemsabe) cv = [MESA, 1700, 2.3];
  sala(st, t, { porta: pa, cv, extra: cc => {
    bichosSala(cc, t);
    if (t > S5.bicho) { const k = prog(t, S5.bicho, S5.bicho + 0.6); bicho(cc, MESA + lerp(0, 40, k), 1735, t, { s: 0.8, olhar: [0.6, -0.3], alpha: 1, espia: 1 }); }
    HE.draw(cc, t);
    if (t > S5.nemsabe) { for (let i = 0; i < 6; i++) sparkle(cc, xe + Math.cos(t * 2 + i) * 180, 1420 + Math.sin(t * 3 + i) * 120, 18, '#fff4a0', 0.8); }
  } });
  if (t > S5.bicho && t < S5.nemsabe) st.overlay('#000', 0);
  st.overlay('#ffffff', impulse(t, S5.porta, 0.6, 0.12));
} }) };

// =============================== CENA 6 — A FAMÍLIA DESCOBRE (42,7–48,2) ===============================
const S6 = { abre: I('6a') + 0.2, congela: pal('6a', 2), grito: pal('6a', 3) - 0.05, porra: pal('6a', 4), resp: E('6a') + 0.15, fala: I('6b') };
export const c6 = { inicio: c5.fim, fim: I('7a') - 0.2, criar: st => ({ desenhar(t) {
  const c = st.c;
  const pa = easeOut(prog(t, S6.abre, S6.abre + 0.25));
  base(FA, 1400, 1760, t, 2); FA.boca = 'sorriso'; FA.olhar = [-0.6, 0]; FA.ik(1, 70, -110); FA.maoD = sacola;
  if (t > S6.congela) { FA.exp = 'choque'; FA.boca = 'aberta'; FA.olhoTam = 1.5; FA.palp = 0; FA.maoD = null; }
  if (t > S6.grito) { FA.boca = 'grito'; FA.olhoTam = 1.85; FA.tremor = 1.2; FA.ik(-1, -70, -330); FA.ik(1, 70, -330); FA.frente = [true, true]; }
  const [fx, fy] = FA.cabeca();
  if (t < S6.resp) {
    let cv = [1250, 1450, 1.45];
    if (t > S6.congela) { const k = easeOut(prog(t, S6.congela, S6.congela + 0.2)); cv = [lerp(1250, fx, k), lerp(1450, fy + 20, k), lerp(1.45, 3.0, k), 0, shake(t, impulse(t, S6.congela, 1.2, 0.3))]; }
    if (t > S6.grito) cv = [fx, fy + 10, t > S6.porra ? 4.4 : 3.6, Math.sin(t * 30) * 0.02, shake(t, 1.4)];
    sala(st, t, { porta: pa, cv, extra: cc => {
      bichosSala(cc, t);
      bicho(cc, MESA + 40, 1735, t, { s: 0.8, olhar: [0.6, -0.3] });
      if (t > S6.congela && t < S6.grito + 0.2) { // a sacola cai, tomate rola
        const k = prog(t, S6.congela, S6.congela + 0.35); rrect(cc, 1460, lerp(1660, 1700, k), 92, 70, 8, '#f4f0e6', { lw: 4 }); circle(cc, 1500 + k * 140, lerp(1680, 1745, k), 16, '#e2473a', { lw: 3 }); }
      FA.draw(cc, t);
      if (t > S6.grito) { const a = (t - S6.grito) * 3; pombo(cc, fx + Math.cos(a) * 200, fy - 120 + Math.sin(a * 2) * 40, t, { pose: 'voa', s: 1, flip: Math.sin(a) > 0 ? -1 : 1 }); }
    } });
    if (t > S6.grito) { linhasDrama(st, t, 0.8, '#ffffff'); st.overlay('#ff2a2a', 0.12 + 0.08 * Math.sin(t * 40)); }
    return;
  }
  // ele, sereno, com um cachorro em cada braço (gato na cabeça, pombo no ombro)
  base(HE, 540, 1780, t, 1); HE.exp = t > S6.fala ? 'fechado' : 'normal'; HE.boca = 'sorriso'; HE.olhar = [0, 0];
  HE.ik(-1, -110, -190); HE.ik(1, 110, -190); HE.maoE = caoNoColo({ ...C1 }); HE.maoD = caoNoColo({ ...C2, fase: 2 });
  const k = easeOut(prog(t, S6.resp, S6.resp + 0.3));
  cam(st, 540, lerp(1420, 1440, k), lerp(2.4, 2.0, k), 0);
  st.camada(0.4, cc => { vgrad(cc, -900, -400, 3000, 3000, [[0, '#ffe8c8'], [1, '#f8c8a8']]); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.3; cc.save(); cc.globalAlpha = 0.25; cc.fillStyle = '#fff6d8'; cc.beginPath(); cc.moveTo(540, 1100); cc.lineTo(540 + Math.cos(a) * 2400, 1100 + Math.sin(a) * 2400); cc.lineTo(540 + Math.cos(a + 0.12) * 2400, 1100 + Math.sin(a + 0.12) * 2400); cc.closePath(); cc.fill(); cc.restore(); } });
  st.mundo(cc => {
    vgrad(cc, -900, 1760, 3000, 600, [[0, '#b88a5a'], [1, '#8a6440']]);
    HE.draw(cc, t);
    const [hx, hy] = HE.cabeca();
    gato(cc, hx - 10, hy - 50, t, { ...GATO2, pose: 'deitado', s: 0.62, ronrona: 1, fase: 3 });
    pombo(cc, hx + 110, hy + 120, t, { s: 0.75, flip: -1, olhar: [-0.5, 0] });
    for (let i = 0; i < 5; i++) sparkle(cc, hx + Math.cos(t * 1.5 + i * 1.3) * 230, hy + 80 + Math.sin(t * 1.5 + i * 1.3) * 160, 16, '#fff8c0', 0.8);
  });
} }) };

// =============================== CENA 7 — FINAL ABSURDO (48,2–fim) ===============================
const S7 = { pouco: pal('7a', 9), passa: pal('7a', 10), casa: I('7b') - 0.15, placa: pal('7c', 4) - 0.1, arca: pal('7c', 5) };
function rostinhos(c, i, cx, cy, w, h, t) {
  const r = rng(i + 11), tp = i % 3;
  const y = cy + h / 2 - 20 + Math.sin(t * 3 + i) * 6;
  if (tp === 0) caoRosto(c, cx - 40, y - 60, 0.42, t, { cor: ['#d8964a', '#f4f0e8', '#5a4030', '#e8c890'][i % 4], grande: 0.4, triste: 0, feliz: (t + i) % 2 < 1 ? 1 : 0, lingua: 1 });
  else if (tp === 1) gatoRosto(c, cx + 30, y - 40, 0.75, t, { cor: ['#9a9aa8', '#f0a040', '#2a2a30'][i % 3], olhar: [Math.sin(t + i), 0] });
  else { caoRosto(c, cx + 50, y - 50, 0.36, t, { cor: '#b86a3a', grande: 0.6, triste: 0, lingua: 1 }); gatoRosto(c, cx - 70, y - 30, 0.6, t, { cor: '#f0a040' }); }
}
export const c7 = { inicio: c6.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < S7.casa) {   // a mansão lotada... e ainda acha pouco
    const k = prog(t, c7.inicio, S7.casa);
    base(HE, 540, FC.chao + 60, t, 1); HE.flip = 1; HE.boca = 'sorriso'; HE.olhar = [0, -0.8];
    if (t > S7.pouco) { HE.boca = 'torto'; HE.exp = 'normal'; HE.aperta = 0.4; HE.ik(1, 30, -250); HE.ik(-1, -10, -170); HE.frente = [false, true]; HE.headTilt = 0.12; HE.olhar = [0.3, -0.6]; }
    if (t > S7.passa) { HE.exp = 'choque'; HE.boca = 'aberta'; HE.olhoTam = 1.5; HE.olhar = [1, 0.4]; HE.rostoX = 20; HE.aperta = 0; HE.headTilt = 0; HE.ik(1, 140, -260); HE.ik(-1, -58, -96); }
    const z = lerp(0.42, 0.5, k);
    cam(st, 540, 1150, z * (t > S7.passa ? 1.25 : 1));
    fachadaCasa(st, t, { mansao: 1, janelas: (cc, i, cx, cy, w, h) => rostinhos(cc, i, cx, cy, w, h, t), extraFrente: cc => {
      HE.s = 1.3; HE.draw(cc, t);
      for (let i = 0; i < 6; i++) pombo(cc, -700 + i * 480, FC.telhado + 60 + Math.sin(i) * 10, t, { s: 1.4, fase: i, flip: i % 2 ? -1 : 1 });
      if (t > S7.passa - 0.3) cao(cc, lerp(1900, 1100, prog(t, S7.passa - 0.3, S7.casa)), FC.chao + 140, t, { cor: '#e8c890', pose: 'anda', flip: -1, s: 1.3, lingua: 1 });
      if (t > S7.passa) coracoes(cc, 760, 1300, t, 1, 4);
    } });
    return;
  }
  // a casa normal tomada por bichos; ele aparece na porta e ergue a placa
  const k = easeInOut(prog(t, S7.casa, S7.placa));
  const pl = easeBack(prog(t, S7.placa, S7.placa + 0.35));
  base(HE, 540, FC.chao, t, 1); HE.exp = 'feliz'; HE.boca = 'aberta'; HE.ik(-1, -58, -96); HE.ik(1, 58, -96);
  if (t > S7.placa) { HE.ik(-1, -120, -lerp(150, 420, pl)); HE.ik(1, 120, -lerp(150, 420, pl)); HE.jump = Math.abs(Math.sin(t * 5)) * 16 * pl; }
  const zf = t > S7.arca ? lerp(1.15, 1.32, prog(t, S7.arca, T.duracao)) : lerp(0.55, 1.0, k);
  cam(st, 540, lerp(1050, 1350, k), zf, 0, shake(t, impulse(t, S7.placa, 1.6, 0.3) + impulse(t, S7.arca, 1.2, 0.3)));
  fachadaCasa(st, t, { porta: 1, janelas: (cc, i, cx, cy, w, h) => rostinhos(cc, i + 3, cx, cy, w, h, t),
    telhado: cc => { for (let i = 0; i < 4; i++) pombo(cc, 220 + i * 170, FC.telhado + 40 - i * 10 * (i % 2), t, { s: 1.1, fase: i, flip: i % 2 ? -1 : 1, asa: Math.sin(t * 3 + i) * 0.15 }); bicho(cc, 800, FC.telhado - 190, t, { s: 0.7, flip: -1 }); gato(cc, 330, FC.telhado - 70, t, { ...GATO1, pose: 'deitado', s: 0.9, fase: 4 }); },
    dentroPorta: cc => { for (let i = 0; i < 3; i++) cao(cc, 430 + i * 90, FC.chao - 10, t, { cor: ['#5a4030', '#f4f0e8', '#d8964a'][i], pose: 'sentado', s: 0.6, lingua: 1, fase: i, flip: i % 2 ? -1 : 1 }); },
    extraFrente: cc => {
      cao(cc, 190, FC.chao + 40, t, { ...C1, pose: 'sentado', lingua: 1, rabo: 1.5 });
      cao(cc, 890, FC.chao + 40, t, { ...C2, pose: 'sentado', flip: -1, lingua: 1, rabo: 1.5, fase: 2 });
      gato(cc, 330, FC.chao + 50, t, { ...GATO2, pose: 'sentado', fase: 1 });
      bicho(cc, 760, FC.chao + 60, t, { s: 0.7, flip: -1, feliz: t > S7.arca ? 1 : 0 });
      HE.maoD = null; HE.draw(cc, t);
      if (t > S7.placa) { const [hx, hy] = HE.cabeca(); placaArca(cc, 540, hy - 60 + (1 - pl) * 300 - HE.jump * 0, lerp(0.3, 0.95, pl), t, clamp(pl * 2)); }
      // a fila de bichos esperando vaga
      if (t > S7.arca) for (let i = 0; i < 6; i++) { const x = 1180 + i * 150 - (t - S7.arca) * 60; if (i % 2) gato(cc, x, FC.chao + 150, t, { ...(i % 4 === 1 ? GATO1 : GATO2), pose: 'anda', flip: -1, fase: i, s: 0.9 }); else cao(cc, x, FC.chao + 150, t, { cor: ['#5a4030', '#e8c890', '#b86a3a'][i % 3], pose: 'anda', flip: -1, fase: i, s: 0.9, lingua: 1 }); }
    } });
  if (t > S7.placa) { for (let i = 0; i < 10; i++) { const r = rng(i + 50), u = ((t - S7.placa) * 0.6 + r()) % 1; star5(c, r() * W, H * 0.15 + u * H * 0.5, 14, ['#ffd21f', '#ff5a7a', '#5ac8ff'][i % 3], { lw: 3, alpha: 1 - u }); } }
  st.overlay('#ffffff', impulse(t, S7.casa, 0.7, 0.15));
} }) };
