// DOMINGO À NOITE — cinematográfico e nostálgico (cenas 1 a 8)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, TAU, rng, shake } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../../../motor/desenho.js';
import { CHAO, QN, ruaDomingo, quartoNoite, cobertaQ, travesseiroQ, fachadaNoite, praiaSol, tintaD, luzD, lembranca, fotoMini, bicicleta, relogioParede, despertador, mochilaD, vistaJanela } from '../../../cenarios/domingo.js';
import { rua as ruaB } from '../../../cenarios/bairro.js';
import { bolaDesenho } from '../../../cenarios/rua.js';
import { cozinha, COZ, cadeiraF, pratoVo, vapor } from '../../../cenarios/vo.js';
import { jovemD, criancaD, amigoD, pedestre, vovo, maeH } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const J = jovemD(), PED = pedestre(4), KS = [criancaD(0), criancaD(1), criancaD(3)], AS = [amigoD(0), amigoD(1), amigoD(3)], VO = vovo(), MA = maeH(), PA = pedestre(0);
for (const Q of [J, PED, ...KS, ...AS, VO, MA, PA]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; return Q; }; }

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [a, fn] of lista) if (t >= a) r = fn; return r; };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
function anda(Q, t, vel = 8) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.25, 0.3, 0.2 - sw * 0.25, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-58, py, -72, -132), perna(58, py, 72, -132)]; }
function base(Q, x, t, o = 0) { Q.reset(); Q.x = x; Q.y = CHAO; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); return Q; }
function naCabeca(st, Q, zoom, dx = 0, dy = 0, rot = 0) { const [hx, hy] = Q.cabeca(); st.setCam(hx + dx, hy + dy, zoom, rot); }
function maoEm(Q, side, wx, wy) { Q.ik(side, (wx - Q.x) / Q.s, (wy - Q.y) / Q.s); }
// deitado de barriga pra cima, cabeça no travesseiro (o corpo gira -90°: o "pra cima" dele é o teto)
const CAB_Y = QN.colchao - 52;
function deitado(Q, t) { Q.reset(); Q.lean = -Math.PI / 2; Q.x = QN.travX + 296 * Q.s; Q.y = CAB_Y; Q.semSombra = true; Q.semPernas = true; Q.piscar = pisca(t, 5.2); Q.headY = respira(t) * 0.5; Q.olhar = [1, 0]; Q.rostoX = 6; Q.ik(1, 40, -170); Q.ik(-1, -30, -160); Q.frente = [true, true]; return Q; }
const celularDeitado = (luz = 1) => (c, s, t) => { c.save(); c.rotate(Math.PI / 2); rrect(c, -34, -70, 68, 120, 10, '#16161c', { lw: 4 }); c.restore(); };
function luzCelular(st, Q, k = 1) { const [hx, hy] = Q.cabeca(); st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy - 60, 220, '#a8d0ff', 0.55 * k); c.restore(); }); }

// =============== CENA 1 — a rua no domingo ao anoitecer ===============
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, 0, c1.fim);
  base(PED, lerp(-80, 260, u), t, 2); anda(PED, t, 4.2); PED.y = 1660; PED.olhar = [1, 0.2]; PED.rostoX = 8; PED.maoE = (c) => { line(c, [[-10, 0], [-14, 40]], '#c8c0b0', 4); rrect(c, -36, 36, 50, 70, 8, '#d8d0c0', { lw: 3 }); };
  st.setCam(lerp(250, 420, easeInOut(u)), lerp(1180, 1260, easeInOut(u)), lerp(0.95, 1.12, easeInOut(u)));
  ruaDomingo(st, t, { k: lerp(0.15, 0.35, u), acende: lerp(0.15, 0.4, u), carros: [], extra: c => PED.draw(c, t),
    frente: c => { for (let i = 0; i < 3; i++) { const x = -300 + i * 700, sw = Math.sin(t * 0.8 + i) * 16; for (let k = 0; k < 6; k++) circle(c, x + k * 60 + sw, 2050 - Math.abs(k - 2.5) * 30, 70, '#1a2236', { stroke: null }); } } });
} }) };

// =============== CENA 2 — deitado, olhando o teto (21h30) ===============
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, c2.inicio, c2.fim);
  deitado(J, t); J.boca = 'reta'; J.palp = 0.15;
  const [hx, hy] = J.cabeca();
  st.setCam(lerp(700, hx + 120, easeInOut(u)), lerp(1080, hy - 30, easeInOut(u)), lerp(0.92, 1.9, easeInOut(u)));
  quartoNoite(st, t, { k: 0.85, extra: c => { J.draw(c, t); cobertaQ(c, QN.travX + 150); } });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 60, hy, 260, '#4a8ae8', 0.35); c.restore(); });
} }) };

// =============== CENA 3 — a rua pela janela; ele observa em silêncio ===============
const C3 = { ele: F('3a', 0.45) };
export const c3 = { inicio: c2.fim, fim: L['3b'].inicio - 0.35, criar: st => ({ desenhar(t) {
  const u = prog(t, c3.inicio, c3.fim), acende = lerp(0.3, 1, sstep(0.05, 0.6, u)), k = lerp(0.6, 0.92, u);
  if (t < C3.ele) {   // a vista: as luzes acendendo uma a uma, um carro passando lá embaixo
    const v = prog(t, c3.inicio, C3.ele);
    st.setCam(QN.jan, QN.janY + QN.janH * 0.5, lerp(2.0, 2.25, v));
    quartoNoite(st, t, { k, acende, vento: 0.4, carroT: v });
    return;
  }
  // ele de pé perto da janela, o rosto iluminado pela rua
  const v = prog(t, C3.ele, c3.fim);
  base(J, QN.jan - 330, t); J.olhar = [1, -0.2]; J.rostoX = 14; J.boca = 'reta'; J.palp = 0.2; J.ik(1, 50, -160); J.ik(-1, -40, -150); J.headTilt = 0.04;
  st.setCam(lerp(QN.jan - 180, QN.jan - 260, v), 1180, lerp(1.5, 1.75, easeInOut(v)));
  quartoNoite(st, t, { k, acende, vento: 0.4, carroT: null, extra: c => J.draw(c, t) });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; const [hx, hy] = J.cabeca(); glow(c, hx + 60, hy, 240, '#9a9ae8', 0.35); c.restore(); });
} }) };

// =============== CENA 3B — deitado com os fones; o vazio ===============
const C3B = { vazio: L['3c'].inicio - 0.2, despede: L['3d'].inicio - 0.35 };
export const c3b = { inicio: c3.fim, fim: L['4a'].inicio - 0.35, criar: st => ({ desenhar(t) {
  if (t < C3B.despede) {
    deitado(J, t); J.fones = true; J.boca = 'reta'; J.palp = 0.25;
    const ph = Math.sin(t * 4.4); J.ik(1, 40 + Math.max(0, ph) * 10, -170);   // dedo batucando no ritmo
    const [hx, hy] = J.cabeca();
    if (t < C3B.vazio) { const u = prog(t, c3b.inicio, C3B.vazio); J.boca = u > 0.4 ? 'sorriso' : 'reta'; J.sorrisoW = 0.6; st.setCam(hx + 60, hy - 20, lerp(2.6, 2.3, u), -0.03); }
    else { const u = prog(t, C3B.vazio, C3B.despede); J.palp = 0.35; J.exp = 'normal'; st.setCam(lerp(hx + 80, 800, easeInOut(u)), lerp(hy - 20, 1050, easeInOut(u)), lerp(2.3, 0.85, easeInOut(u))); }
    quartoNoite(st, t, { k: 0.95, extra: c => { J.draw(c, t); cobertaQ(c, QN.travX + 150); } });
    st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 60, hy, 240, '#4a8ae8', 0.3); c.restore(); });
    return;
  }
  // "como se o domingo estivesse se despedindo": a última faixa de luz some atrás dos telhados
  const u = prog(t, C3B.despede, c3b.fim);
  st.setCam(lerp(700, 640, u), lerp(700, 900, easeInOut(u)), 1.05);
  ruaDomingo(st, t, { k: lerp(0.55, 1, u), acende: 1, extra: c => { for (let i = 0; i < 5; i++) { const bx = 300 + i * 70 + (t - C3B.despede) * 120, by = 380 + Math.sin(i * 2) * 40; shape(c, cc => { cc.moveTo(bx - 18, by); cc.quadraticCurveTo(bx - 8, by - 10 - Math.sin(t * 6 + i) * 6, bx, by); cc.quadraticCurveTo(bx + 8, by - 10 - Math.sin(t * 6 + i) * 6, bx + 18, by); }, null, { stroke: '#1a1a2a', lw: 4 }); } } });
} }) };

// =============== CENA 4 — o celular e as fotos antigas ===============
const C4 = { pega: F('4a', 0.0), tela: F('4a', 0.2), abre: F('4a', 0.45), passa: F('4a', 0.68), rosto: F('4a', 0.82) };
function telaCelular(st, t) {
  const c = st.c, sw = 640, sh = 1180, x = (W - sw) / 2, y = 330 + Math.sin(t * 0.8) * 6;
  c.save(); c.globalAlpha = 0.6; c.fillStyle = '#05060e'; c.fillRect(0, 0, W, H); c.restore();
  const g = c.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 900); g.addColorStop(0, 'rgba(120,160,230,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  rrect(c, x - 22, y - 22, sw + 44, sh + 44, 60, '#14141a', { lw: 6 }); c.save(); c.beginPath(); c.roundRect(x, y, sw, sh, 40); c.clip();
  vgrad(c, x, y, sw, sh, [[0, '#101018'], [1, '#181824']]);
  const abre = sstep(C4.abre, C4.abre + 0.45, t), scroll = easeInOut(prog(t, C4.tela, C4.abre - 0.3)) * 420, troca = easeInOut(sstep(C4.passa, C4.passa + 0.5, t));
  if (abre < 1) for (let i = 0; i < 18; i++) { const col = i % 3, row = Math.floor(i / 3), tw = (sw - 40) / 3, tx = x + 10 + col * (tw + 10), ty = y + 40 + row * (tw + 10) - scroll; fotoMini(c, tx, ty, tw, tw, (i * 7) % 5 + (i % 2), t); }
  if (abre > 0) {   // a foto aberta: amigos juntos no pôr do sol; depois, a família na mesa
    const s = lerp(0.3, 1, easeOut(abre)), fw = sw * s, fh = sw * 1.25 * s, fx = x + (sw - fw) / 2 - troca * sw, fy = y + (sh - fh) / 2;
    c.globalAlpha = abre; fotoMini(c, fx, fy, fw, fh, 2, t); if (troca > 0) fotoMini(c, fx + sw, fy, fw, fh, 3, t); c.globalAlpha = 1;
  }
  c.restore();
  // a mão segurando e o polegar
  const px = x + sw * 0.62 + (t > C4.abre - 0.4 && t < C4.abre ? 0 : 40), py = y + sh * 0.55 + (t > C4.passa && t < C4.passa + 0.5 ? -sstep(C4.passa, C4.passa + 0.5, t) * 0 : 0);
  const pxs = t > C4.passa && t < C4.passa + 0.5 ? lerp(x + sw * 0.8, x + sw * 0.2, sstep(C4.passa, C4.passa + 0.5, t)) : (t < C4.abre ? x + sw * 0.55 : x + sw + 60);
  shape(c, cc => { cc.moveTo(x - 60, y + sh + 260); cc.quadraticCurveTo(x - 40, y + sh * 0.6, x + 20, y + sh * 0.7); cc.lineTo(x + sw - 20, y + sh * 0.72); cc.quadraticCurveTo(x + sw + 60, y + sh * 0.8, x + sw + 80, y + sh + 260); cc.closePath(); }, '#8a909c', { lw: 6, alpha: 0.0 });
  circle(c, x - 10, y + sh * 0.75, 60, '#fbf7ef', { lw: 5 }); circle(c, x + sw + 10, y + sh * 0.78, 60, '#fbf7ef', { lw: 5 });
  rrect(c, x - 80, y + sh * 0.78, 140, 500, 50, '#8a909c', { lw: 5 }); rrect(c, x + sw - 60, y + sh * 0.8, 140, 500, 50, '#8a909c', { lw: 5 });
  if (t < C4.abre + 0.2 || (t > C4.passa - 0.1 && t < C4.passa + 0.6)) { const tap = t < C4.abre + 0.2 ? win(t, C4.abre - 0.4, C4.abre - 0.25, C4.abre - 0.1, C4.abre) : 0; ellipse(c, pxs, y + sh * 0.6 + tap * 10, 46, 58, '#fbf7ef', { lw: 5 }); if (tap > 0.5) circle(c, pxs, y + sh * 0.6 - 20, 40, null, { stroke: 'rgba(255,255,255,0.5)', lw: 4 }); }
}
export const c4 = { inicio: c3b.fim, fim: L['5a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'pega'], [C4.tela, 'tela'], [C4.rosto, 'rosto']]);
  deitado(J, t); J.boca = 'reta';
  if (fase === 'pega') {   // estica o braço até o criado-mudo e traz o celular pra cima do rosto
    const u = prog(t, c4.inicio, C4.tela), [hx, hy] = J.cabeca();
    if (u < 0.45) { maoEm(J, 1, lerp(hx + 20, QN.criado + 10, sstep(0, 0.45, u)), lerp(hy - 80, CHAO - 280, sstep(0, 0.45, u))); }
    else { J.maoD = celularDeitado(); J.ik(1, lerp(-40, 170, sstep(0.45, 1, u)), lerp(-120, -300, sstep(0.45, 1, u))); }
    st.setCam(lerp(QN.travX + 60, QN.travX + 120, u), 1340, 1.8);
    quartoNoite(st, t, { k: 0.95, celular: u < 0.45, extra: c => { J.draw(c, t); cobertaQ(c, QN.travX + 150); } });
    if (u > 0.45) luzCelular(st, J, sstep(0.45, 0.8, u));
    return;
  }
  if (fase === 'tela') {   // a galeria: as fotos antigas
    J.maoD = celularDeitado(); J.ik(1, 170, -300); const [hx, hy] = J.cabeca(); st.setCam(hx + 100, hy, 3.2);
    quartoNoite(st, t, { k: 0.95, celular: false, desf: 3, extra: c => { J.draw(c, t); cobertaQ(c, QN.travX + 150); } });
    telaCelular(st, t);
    return;
  }
  // o rosto iluminado pelo celular: um sorriso pequeno... e os olhos marejando
  const u = prog(t, C4.rosto, c4.fim);
  J.maoD = celularDeitado(); J.ik(1, 170, -300); J.olhar = [1, 0]; J.boca = u < 0.5 ? 'sorriso' : 'reta'; J.sorrisoW = 0.55; J.mareja = sstep(0.35, 0.9, u) * 0.8; J.palp = 0.2;
  const [hx, hy] = J.cabeca(); st.setCam(hx + 20, hy, lerp(3.4, 3.8, u), -Math.PI / 2 * 0);
  quartoNoite(st, t, { k: 0.95, celular: false, extra: c => { J.draw(c, t); cobertaQ(c, QN.travX + 150); } });
  luzCelular(st, J, 1);
} }) };

// =============== CENA 5 — lembranças ===============
const C5 = [c4.fim, F('5a', 0.45), L['5b'].inicio - 0.1, F('5b', 0.5), L['6a'].inicio - 0.35];
function rider(Q, bx, by, t, gira) {   // em cima da bicicleta, pedalando
  Q.reset(); const s = 1; Q.x = bx - 30; Q.y = by - 166 + 156 * Q.s; Q.semSombra = true; Q.walk = null;
  const cx = bx - 20, cy = by - 60; const pe = s2 => [cx + Math.cos(gira + s2 * Math.PI) * 34, cy + Math.sin(gira + s2 * Math.PI) * 34];
  const [p0x, p0y] = pe(0), [p1x, p1y] = pe(1);
  Q.pernas = [perna((p0x - Q.x) / Q.s, (p0y - Q.y) / Q.s, (p0x + 40 - Q.x) / Q.s, (p0y - 80 - Q.y) / Q.s), perna((p1x - Q.x) / Q.s, (p1y - Q.y) / Q.s, (p1x + 40 - Q.x) / Q.s, (p1y - 80 - Q.y) / Q.s)];
  maoEm(Q, 1, bx + 70, by - 190); maoEm(Q, -1, bx + 40, by - 194); Q.frente = [true, true];
}
export const c5 = { inicio: c4.fim, fim: C5[4], criar: st => ({ desenhar(t) {
  const i = C5.findIndex((a, k) => t >= a && t < (C5[k + 1] ?? 1e9)), u = prog(t, C5[i], C5[i + 1]);
  if (i === 0) {   // crianças brincando na rua à tarde
    const X0 = lerp(200, 520, u);
    KS.forEach((K, k) => { base(K, X0 - 160 + k * 190 + Math.sin(t * 2 + k) * 30, t, k); anda(K, t + k, 13); K.jump = Math.abs(Math.sin(t * 6.5 + k)) * 20; K.exp = 'feliz'; K.boca = 'aberta'; K.olhar = [1, 0.3]; K.y = 1690; });
    st.setCam(X0 + 60, 1340, 1.35);
    ruaB(st, t, { hora: 2, tenis: false, extra: c => { KS.forEach(K => K.draw(c, t)); const bx = X0 + 300 + Math.sin(t * 3) * 40; bolaDesenho(c, bx, 1660 - Math.abs(Math.sin(t * 5)) * 90, 30, t * 6); } });
  } else if (i === 1) {   // a família reunida na mesa
    const X = COZ.mesa;
    const pos = [[X - 200, VO], [X + 10, MA], [X + 220, PA]];
    pos.forEach(([x, Q], k) => { base(Q, x, t, k); Q.exp = 'feliz'; Q.boca = Math.sin(t * 7 + k * 2) > 0.2 ? 'aberta' : 'sorriso'; Q.headTilt = Math.sin(t * 3 + k) * 0.06; Q.olhar = [k === 0 ? 1 : -0.5, 0.3]; Q.blush = 0.4; Q.ik(1, 60, -190 - Math.max(0, Math.sin(t * 5 + k)) * 30); });
    base(KS[1], 0, t, 3); sentado(KS[1], X - 410, COZ.SEAT - 40, 70); KS[1].exp = 'feliz'; KS[1].boca = 'aberta'; KS[1].olhar = [1, -0.3]; KS[1].rostoX = 10;
    st.setCam(lerp(X - 120, X - 40, u), 1440, lerp(1.25, 1.35, u));
    cozinha(st, t, { hora: 'tarde', atras: c => pos.forEach(([, Q]) => Q.draw(c, t)), extra: c => { pratoVo(c, X - 120, COZ.MESA_Y - 4, 0.35, 0.6); pratoVo(c, X + 120, COZ.MESA_Y - 4, 0.3, 0.6); vapor(c, X, COZ.MESA_Y - 90, t, 0.8); cadeiraF(c, X - 410, CHAO + 10); KS[1].draw(c, t); } });
  } else if (i === 2) {   // amigos de bicicleta
    const X0 = lerp(0, 700, u);
    st.setCam(X0 + 300, 1400, 1.2);
    ruaB(st, t, { hora: 2, tenis: false, extra: c => { AS.forEach((A, k) => { const bx = X0 + k * 300 - Math.sin(t * 1.4 + k) * 40, by = 1700 + (k % 2) * 30, g = t * 7 + k; bicicleta(c, bx, by, t, { gira: g, cor: ['#e2473a', '#2f7fe0', '#35a868'][k], s: 0.9 }); rider(A, bx, by, t, g); A.exp = 'feliz'; A.boca = k === 1 ? 'aberta' : 'sorriso'; A.olhar = [k === 0 ? 1 : -1, 0]; A.rostoX = k === 0 ? 10 : -10; A.headY = Math.sin(t * 7 + k) * 3; A.draw(c, t); }); } });
  } else {   // o pôr do sol de verão: os três sentados na areia
    st.setCam(540, lerp(1260, 1300, u), lerp(1.05, 1.2, easeInOut(u)));
    praiaSol(st, t, { extra: c => { AS.forEach((A, k) => { base(A, 260 + k * 280, t, k); sentado(A, 260 + k * 280, 1660, 40); A.exp = k === 1 ? 'fechado' : 'feliz'; A.boca = Math.sin(t * 5 + k) > 0.3 ? 'aberta' : 'sorriso'; A.olhar = [k === 0 ? 1 : -1, -0.2]; A.headTilt = k === 0 ? 0.18 : k === 2 ? -0.1 : 0; A.ik(1, 40, -170); A.ik(-1, -40, -170); A.d.extraTras = null; c.save(); A.draw(c, t); c.restore(); }); } });
    tintaD(st, '#ff9a60', 0.25, 'soft-light');
  }
  lembranca(st, t, 1);
} }) };

// =============== CENA 6 — sentado perto da janela ===============
export const c6 = { inicio: c5.fim, fim: L['7a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, c6.inicio, c6.fim), SX = QN.jan - 360;
  base(J, SX, t); sentado(J, SX, CHAO + 10 - 140, 140); J.olhar = [1, -0.3]; J.rostoX = 14; J.boca = 'reta'; J.palp = 0.25; J.ik(1, 64, -150); J.ik(-1, -60, -146); J.headTilt = 0.05 + Math.sin(t * 0.6) * 0.02;
  st.setCam(lerp(QN.jan - 120, QN.jan - 250, easeInOut(u)), lerp(1250, 1300, u), lerp(1.2, 1.7, easeInOut(u)));
  quartoNoite(st, t, { k: 1, vento: 1, extra: c => { rrect(c, SX - 110, CHAO + 10 - 140, 220, 30, 10, '#4a3a5a', { lw: 4 }); for (const s of [-1, 1]) rrect(c, SX + s * 90 - 10, CHAO + 10 - 120, 20, 120, 4, '#3a2e48', { lw: 4 }); J.draw(c, t); } });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; const [hx, hy] = J.cabeca(); glow(c, hx + 70, hy, 260, '#a8a8f0', 0.35); c.restore(); });
} }) };

// =============== CENA 7 — amanhã começa tudo de novo ===============
const C7 = [c6.fim, F('7a', 0.3), F('7a', 0.55), F('7a', 0.78), L['8a'].inicio - 0.35];
export const c7 = { inicio: c6.fim, fim: C7[4], criar: st => ({ desenhar(t) {
  const i = C7.findIndex((a, k) => t >= a && t < (C7[k + 1] ?? 1e9)), u = prog(t, C7[i], C7[i + 1]);
  if (i === 0) {   // o relógio correndo
    const min = 30 + easeIn(u) * 140; st.setCam(QN.relX, QN.relY, lerp(3.6, 3.9, u), 0);
    quartoNoite(st, t, { k: 1, hora: [21 + Math.floor(min / 60), min % 60] });
  } else if (i === 1) {   // a mochila pronta para segunda-feira (o zíper fechando)
    const zip = easeInOut(sstep(0.1, 0.8, u)), mx = QN.mesa + 10, my = CHAO - 210;
    st.setCam(mx, my - 130, lerp(2.6, 2.9, u));
    quartoNoite(st, t, { k: 1, zip, extra: c => { const zx = mx - 6 + lerp(-40, 40, zip), zy = my - 200; rrect(c, zx + 10, zy - 30, 300, 70, 30, '#8a909c', { lw: 5 }); circle(c, zx + 10, zy, 26, '#fbf7ef', { lw: 4 }); } });
  } else if (i === 2) {   // o despertador: programado para cedo
    const x = QN.criado + 40, y = CHAO - 262, aperta = win(u, 0.3, 0.45, 0.6, 0.75);
    st.setCam(x, y - 60, lerp(3.4, 3.6, u));
    quartoNoite(st, t, { k: 1, abajur: 0.6, extra: c => { const fy = y - 140 + aperta * 40; rrect(c, x - 10, fy - 230, 70, 240, 30, '#8a909c', { lw: 5 }); ellipse(c, x + 6, fy, 22, 30, '#fbf7ef', { lw: 4 }); if (aperta > 0.8) circle(c, x, y - 90, 30, null, { stroke: '#ffe46a', lw: 4 }); } });
  } else {   // ele olha pra tudo isso... e volta a olhar a janela
    const SX = QN.jan - 360;
    base(J, SX, t); sentado(J, SX, CHAO + 10 - 140, 140); J.palp = 0.3; J.boca = 'reta'; J.ik(1, 64, -150); J.ik(-1, -60, -146);
    const k = easeInOut(sstep(0.35, 0.8, u)); J.olhar = [lerp(-1, 1, k), lerp(0.2, -0.3, k)]; J.rostoX = lerp(-14, 14, k);
    naCabeca(st, J, 2.6, 30, 60);
    quartoNoite(st, t, { k: 1, vento: 0.8, extra: c => { rrect(c, SX - 110, CHAO + 10 - 140, 220, 30, 10, '#4a3a5a', { lw: 4 }); J.draw(c, t); } });
    st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; const [hx, hy] = J.cabeca(); glow(c, hx + 70, hy, 260, '#a8a8f0', 0.35); c.restore(); });
  }
} }) };

// =============== CENA 8 — deitado de novo; a janela acesa na rua em silêncio ===============
const C8 = { fora: L['8c'].inicio - 0.5 };
export const c8 = { inicio: c7.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  if (t < C8.fora) {   // o pequeno sorriso, e a câmera se afasta devagar do quarto
    const u = prog(t, c8.inicio, C8.fora);
    deitado(J, t); J.boca = 'sorriso'; J.sorrisoW = 0.6; J.palp = 0.3; J.mareja = 0.3; J.exp = u > 0.55 && u < 0.7 ? 'fechado' : 'normal';
    const [hx, hy] = J.cabeca();
    st.setCam(lerp(hx + 60, 900, easeInOut(u)), lerp(hy - 20, 1080, easeInOut(u)), lerp(2.6, 0.82, easeInOut(u)));
    quartoNoite(st, t, { k: 1, tv: 0, abajur: 0.7, extra: c => { J.draw(c, t); cobertaQ(c, QN.travX + 150); } });
    return;
  }
  // lá fora: só a janela dele acesa no meio da rua silenciosa
  const u = prog(t, C8.fora, T.duracao - 1);
  st.setCam(540, lerp(820, 1150, easeInOut(u)), lerp(2.3, 0.9, easeInOut(u)));
  fachadaNoite(st, t, { acesa: 1, dentro: (c, x, y, w, h) => { rrect(c, x, y + h * 0.72, w, h * 0.3, 0, '#8a5a3a', { stroke: null }); rrect(c, x + 40, y + h * 0.6, w * 0.6, h * 0.14, 10, '#e8e0f0', { stroke: null }); circle(c, x + 90, y + h * 0.56, 34, '#fbf7ef', { stroke: null }); circle(c, x + 84, y + h * 0.53, 30, '#16131a', { stroke: null, alpha: 0.9 }); rrect(c, x + 120, y + h * 0.6, w * 0.45, h * 0.12, 16, '#4a5a9a', { stroke: null }); glow(c, x + w * 0.85, y + h * 0.5, 120, '#ffe0a0', 0.6); } });
} }) };
