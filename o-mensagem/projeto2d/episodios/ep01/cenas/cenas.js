// A ÚLTIMA MENSAGEM — animação emocional vertical (cenas 1 a 7)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, TAU, rng } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { rua, PE } from '../../../cenarios/calcada.js';
import { CHAO, QL, SALA, GAR, cidadeNatal, quartel, cozinha, sala, garagem, estrada, onibusLado, telaMensagem, fotoFamilia, fotoPai, carta, mochila, bicicleta, noite, quente, memoria, luzVela } from '../../../cenarios/natal.js';
import { lucasSoldado, lucasMenino, pai, maeLucas, celular2 } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const P = lucasSoldado(), K = lucasMenino(), PAI = pai(), MAE = maeLucas();
for (const Q of [P, K, PAI, MAE]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; return Q; }; }

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null, t0 = 0; for (const [a, fn] of lista) if (t >= a) { r = fn; t0 = a; } return r; };
const desde = (t, lista) => { let t0 = 0; for (const [a] of lista) if (t >= a) t0 = a; return t - t0; };
const perna = (px, py, jx = null, jy = null, r = 0) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r });
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };
const respira = t => Math.sin(t * 1.6) * 2;
const pisca = (t, f = 4.3, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
const prog = (t, a, b) => clamp((t - a) / (b - a));
function sentado(Q, x, yAssento, pes = 140) {
  Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null;
  Q.pernas = [perna(-44, pes - 156 - 6, -40, -118), perna(44, pes - 156 - 6, 40, -118)];
}
function anda(Q, x, y, t, vel = 8) { Q.x = x; Q.y = y; Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.25, 0.3, 0.2 - sw * 0.25, 0.3); }
function triste(Q, k = 1) { Q.palp = 0.3 + 0.15 * k; Q.sob = [-5 * k, -5 * k]; Q.sobA = [-0.32 * k, 0.32 * k]; Q.boca = k > 0.5 ? 'triste' : 'reta'; }
function preocupado(Q, k = 1) { Q.sob = [-7 * k, -7 * k]; Q.sobA = [0.3 * k, -0.3 * k]; Q.boca = 'preocupado'; }
// lágrima escorrendo pelo rosto (prog 0→1, em ciclo)
function lagrima(c, Q, p, side = 1, a = 1) { if (p <= 0 || a <= 0.01) return; const [ex, ey] = Q.olhoMundo(side), s = Q.s * (Q.d.cab || 1), x0 = ex + side * 4 * s, y0 = ey + 22 * s, y = y0 + easeOut(clamp(p)) * 92 * s, x = x0 + side * Math.sin(p * 3) * 6 * s;
  c.save(); c.globalAlpha *= a; line(c, [[x0, y0], [x, y]], 'rgba(170,215,255,0.7)', 4 * s); shape(c, cc => { cc.moveTo(x, y - 9 * s); cc.quadraticCurveTo(x + 6 * s, y + 2 * s, x, y + 6 * s); cc.quadraticCurveTo(x - 6 * s, y + 2 * s, x, y - 9 * s); }, '#bfe4ff', { lw: 2 }); c.restore(); }
const chorando = (c, Q, t, a = 1) => { lagrima(c, Q, (t * 0.55) % 1, 1, a); lagrima(c, Q, (t * 0.48 + 0.5) % 1, -1, a); };
// abraço de lado: F (filho) e M (mãe) à direita, com os braços dela na frente
function abracoLado(c, Fi, M, t, aperta = 1) { M.semBracos = true; Fi.ik(1, 150, -210); Fi.ik(-1, -58, -90); Fi.draw(c, t); M.draw(c, t); M.semBracos = false; M.ik(-1, -150 - 10 * aperta, -200 + Math.sin(t * 2) * 4, true); M.ik(1, -105, -150); M.frente = [true, true]; M.drawArms(c, t); }
// objetos nas mãos
const fotoMao = (c) => fotoFamilia(c, 0, -40, 0.34, 0);
const cartaMao = (rot = 0.05) => (c, s) => carta(c, -s * 20, -40, 0.34, rot * s);
const retratoMao = (c) => fotoPai(c, 0, 10, 0.5, { fita: false });
const roupaMao = (c) => { rrect(c, -40, -40, 80, 44, 8, '#56643a', { lw: 4 }); line(c, [[-30, -20], [30, -20]], '#3a4428', 3); };
const mochilaMao = (c) => mochila(c, 0, 90, 0.7);
function banquinho(c, x, y) { rrect(c, x - 60, y, 120, 20, 6, '#8a6242', { lw: 4 }); for (const s of [-1, 1]) line(c, [[x + s * 40, y + 20], [x + s * 56, CHAO + 4]], '#6a4a34', 9); }
// fundo de tela do celular em close (bokeh desfocado)
function fundoCel(c, t, cores = ['#3a5aa0', '#6a4a9a', '#c8a050'], base = ['#0c1024', '#1a2040']) {
  vgrad(c, 0, 0, W, H, [[0, base[0]], [1, base[1]]]);
  for (let i = 0; i < 12; i++) { const r = rng(i + 4); glow(c, r() * W + Math.sin(t * 0.3 + i) * 20, r() * H, 70 + r() * 140, cores[i % cores.length], 0.35); }
}
function luzCel(st, Q, k = 1) { if (k <= 0.01) return; const [x, y] = tela(st, ...Q.mao(1)); const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y - 60 * st.cam.zoom, 0, x, y, 320 * st.cam.zoom); g.addColorStop(0, `rgba(170,210,255,${0.35 * k})`); g.addColorStop(1, 'rgba(170,210,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }
function lampada(st, x, y, k = 1) { quente(st, k * 0.6, tela(st, x, y)); }

// =============== CENA 1 — Natal longe de casa ===============
const T_QUARTEL = 2.7;
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  if (t < T_QUARTEL) {   // cidade iluminada na noite de Natal, a câmera desce do céu até a praça
    const u = easeInOut(prog(t, 0, T_QUARTEL));
    st.setCam(540 + u * 20, lerp(820, 1180, u), lerp(1.0, 1.12, u));
    cidadeNatal(st, t, { desf: 1 });
    quente(st, 0.35, tela(st, 540, 1300));
    return;
  }
  // alojamento vazio: Lucas sozinho no banco olhando a foto da família
  const u = prog(t, T_QUARTEL, c1.fim);
  P.reset(); sentado(P, 540, QL.banco); P.headY = 6 + respira(t); P.headTilt = 0.05;
  P.ik(1, 30, -168); P.ik(-1, -30, -168); P.maoD = fotoMao; P.frente = [true, true];
  P.olhar = [0, 0.95]; P.piscar = pisca(t, 3.8); triste(P, 0.55); P.boca = u > 0.55 ? 'reta' : 'triste'; P.mareja = 0.3 * sstep(0.4, 1, u);
  st.setCam(lerp(620, 560, easeInOut(u)), lerp(1380, 1420, u), lerp(1.15, 2.3, easeInOut(u)));
  quartel(st, t, { extra: c => P.draw(c, t) });
  noite(st, 0.32); lampada(st, 540, 1300, 1);
} }) };

// =============== CENA 2 — a mensagem desconhecida ===============
const C2 = { pega: F('2a', 0.15), tela: F('2a', 0.45), msg: L['2b'].inicio + 0.1, janela: F('2b', 0.42), olho: L['2c'].inicio - 0.1, rosto: F('2c', 0.5), liga: L['2d'].inicio - 0.1, baixa: F('2d', 0.62) };
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'vibra'], [C2.tela, 'tela'], [C2.msg, 'msg'], [C2.janela, 'janela'], [C2.olho, 'olho'], [C2.rosto, 'rosto'], [C2.liga, 'liga']]);
  if (fase === 'tela' || fase === 'msg') {
    const c = st.c; fundoCel(c, t);
    const u = fase === 'tela' ? prog(t, C2.tela, C2.msg) : prog(t, C2.msg, C2.janela);
    const s = fase === 'tela' ? lerp(1.12, 1.18, u) : lerp(1.2, 1.3, easeOut(u));
    if (fase === 'tela') telaMensagem(c, W / 2, 950, s, t, { msgs: 0, nova: sstep(0.05, 0.25, u) * (1 - sstep(0.75, 0.9, u)), digitando: sstep(0.8, 0.95, u), vibra: u < 0.3 ? 1 : 0 });
    else telaMensagem(c, W / 2, 950 + u * 40, s, t, { msgs: sstep(0, 0.2, u) });
    glow(c, W / 2, 900, 900, '#8ac0ff', 0.12);
    return;
  }
  P.reset(); P.piscar = pisca(t, 4);
  if (fase === 'vibra') {   // o celular acende no banco; ele pega
    sentado(P, 540, QL.banco); P.headY = 6 + respira(t);
    const pegou = t > C2.pega + 0.6;
    P.ik(-1, -30, -166); P.maoE = fotoMao; P.frente = [true, false];
    if (!pegou) { const k = sstep(C2.pega, C2.pega + 0.6, t); P.ik(1, lerp(40, 150, k), lerp(-180, -150, k)); P.olhar = [0.8, 0.7]; P.rostoX = 10; }
    else { P.ik(1, 44, -176); P.maoD = celular2(1); P.frente = [true, true]; P.olhar = [0.1, 0.8]; P.exp = 'preocupado'; P.boca = 'reta'; }
    st.setCam(600, 1400, lerp(2.0, 2.4, prog(t, c2.inicio, C2.tela)));
    quartel(st, t, { celBanco: pegou ? 0 : 2, extra: c => P.draw(c, t) });
    noite(st, 0.32); lampada(st, 540, 1300, 1); if (pegou) luzCel(st, P);
    return;
  }
  if (fase === 'janela') {   // "Olhe para o céu": ele vai até a janela e olha a estrela
    const u = prog(t, C2.janela, C2.olho), chega = sstep(0, 0.35, u);
    if (chega < 1) anda(P, lerp(740, 900, chega), CHAO, t, 7); else { P.x = 900; P.y = CHAO; }
    if (chega >= 1) P.bracos(0.12, 0.15, 0.12, 0.15);
    P.ik(1, 30, -190); P.maoD = celular2(0.6);
    P.olhar = [0.3, -1]; P.rostoX = 6; P.rostoY = -6; P.headTilt = -0.04; P.exp = u > 0.4 ? 'normal' : 'preocupado'; P.boca = 'reta'; P.mareja = 0.5 * sstep(0.5, 0.9, u);
    st.setCam(lerp(880, 930, u), lerp(1300, 1220, easeInOut(u)), lerp(1.8, 2.3, easeInOut(u)));
    quartel(st, t, { ceu: sstep(0.35, 0.8, u), extra: c => P.draw(c, t) });
    noite(st, 0.28);
    const c = st.c, [sx, sy] = tela(st, QL.janX + QL.janW * 0.66, QL.janY + QL.janH * 0.28); c.save(); c.globalCompositeOperation = 'screen'; glow(c, sx, sy, 300, '#cfe0ff', 0.4 * sstep(0.35, 0.8, u)); c.restore();
    return;
  }
  if (fase === 'olho') {   // close no olho, com a estrela refletida
    const u = prog(t, C2.olho, C2.rosto);
    P.x = 900; P.y = CHAO; P.olhar = [0.3, -1]; P.rostoX = 6; P.rostoY = -6; P.headTilt = -0.04; P.mareja = 0.6 + 0.3 * u; P.boca = 'reta';
    P.piscar = (u > 0.55 && u < 0.6) ? 1 : 0;
    const [ox, oy] = P.olhoMundo(1);
    st.setCam(ox + 6, oy + 10, lerp(7.5, 9.5, easeInOut(u)));
    quartel(st, t, { ceu: 1, desf: 2, extra: c => P.draw(c, t) });
    noite(st, 0.22);
    const c = st.c, [ex, ey] = tela(st, ox + 0.3 * 7 * P.s - 6, oy - 6 - 8); if (!P.piscar) { c.save(); c.globalCompositeOperation = 'screen'; sparkle(c, ex, ey, 26 + Math.sin(t * 5) * 4, '#ffffff', 0.9); glow(c, ex, ey, 90, '#cfe0ff', 0.5); c.restore(); }
    return;
  }
  if (fase === 'rosto') {   // ele reconhece o jeito do pai escrever
    const u = prog(t, C2.rosto, C2.liga);
    P.x = 900; P.y = CHAO; P.bracos(0.12, 0.15, 0.12, 0.15); P.ik(1, 44, -176); P.maoD = celular2(1); P.frente = [false, true];
    P.olhar = [0.05, lerp(-0.3, 0.8, sstep(0, 0.3, u))]; P.mareja = 0.7; P.boca = u > 0.35 ? 'sorriso' : 'reta'; P.sorrisoW = 0.6; P.blush = 0.25; P.headY = 4 + respira(t);
    const [hx, hy] = P.cabeca(); st.setCam(hx - 10, hy + 70, lerp(3.4, 3.9, easeInOut(u)), 0.01);
    quartel(st, t, { ceu: 1, desf: 1.6, extra: c => P.draw(c, t) });
    noite(st, 0.25); luzCel(st, P, 1);
    return;
  }
  // "havia algo estranho": ele liga para o pai, ninguém atende
  const u = prog(t, C2.liga, c2.fim), baixou = sstep(C2.baixa, C2.baixa + 0.5, t);
  sentado(P, 540, QL.banco); P.headY = 4 + respira(t);
  P.ik(-1, -26, -180); P.frente = [false, true];
  if (baixou < 0.5) { P.ik(1, 84, -296); P.maoD = celular2(0); P.olhar = [-0.7, 0.1]; P.rostoX = -8; }
  else { P.ik(1, 44, -176); P.maoD = celular2(1); P.olhar = [0.1, 0.85]; }
  preocupado(P, 0.6 + 0.4 * u); P.exp = 'preocupado';
  st.setCam(lerp(600, 560, u), lerp(1380, 1400, u), lerp(2.2, 3.0, easeInOut(u)));
  quartel(st, t, { extra: c => P.draw(c, t) });
  noite(st, 0.36); lampada(st, 540, 1300, 0.9); if (baixou > 0.5) luzCel(st, P, 0.9);
} }) };

// =============== CENA 3 — a bicicleta ===============
const C3 = { pega: F('3a', 0.55), tela: L['3b'].inicio - 0.1, flash: F('3b', 0.38), sorri: L['3c'].inicio - 0.05 };
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c3.inicio, 'dia'], [C3.tela, 'tela'], [C3.flash, 'flash'], [C3.sorri, 'sorri']]);
  if (fase === 'tela') {
    const c = st.c, u = prog(t, C3.tela, C3.flash); fundoCel(c, t, ['#e0c070', '#8ab0e0', '#f0e0b0'], ['#3a4a5a', '#5a6a70']);
    telaMensagem(c, W / 2, 960 - u * 60, lerp(1.2, 1.28, u), t, { msgs: 1 + sstep(0.05, 0.3, u) });
    return;
  }
  if (fase === 'flash') {   // lembrança: o pai consertando a bicicleta, Lucas pequeno sorrindo
    const u = prog(t, C3.flash, C3.sorri);
    PAI.reset(); sentado(PAI, 650, 1580, 110); PAI.headY = respira(t);
    const gira = Math.sin(t * 6) * 8; PAI.ik(1, 110, -190 + gira); PAI.ik(-1, 90, -160); PAI.frente = [true, true];
    PAI.olhar = u < 0.45 ? [0.9, 0.3] : [-0.9, 0.2]; PAI.rostoX = u < 0.45 ? 10 : -10; PAI.boca = 'sorriso'; PAI.blush = 0.25;
    K.reset(); K.x = 440; K.y = CHAO; K.bracos(0.4, 1.2, 0.4, 1.2); K.ik(1, 20, -170); K.ik(-1, -20, -170); K.frente = [true, true];
    K.olhar = [0.8, 0.2]; K.rostoX = 8; K.boca = 'sorriso'; K.exp = 'feliz'; K.jump = Math.abs(Math.sin(t * 5)) * 8; K.blush = 0.4;
    st.setCam(lerp(680, 720, u), lerp(1440, 1460, u), lerp(1.6, 1.8, easeInOut(u)));
    garagem(st, t, { dia: 1, bikeVirada: true, extra: c => { banquinho(c, 650, 1580); PAI.draw(c, t); K.draw(c, t); } });
    quente(st, 0.8, tela(st, 1200, 700)); memoria(st, 1);
    return;
  }
  P.reset(); sentado(P, 540, QL.banco); P.headY = 4 + respira(t); P.piscar = pisca(t, 3.9);
  if (fase === 'dia') {   // dias depois, de dia no alojamento; o celular vibra no banco
    const pegou = t > C3.pega + 0.5, k = sstep(C3.pega, C3.pega + 0.5, t);
    P.ik(-1, -30, -166); P.maoE = fotoMao; P.frente = [true, !pegou ? false : true];
    if (!pegou) { P.ik(1, lerp(40, 150, k), lerp(-180, -150, k)); P.olhar = t > L['3a'].inicio + 0.3 ? [0.8, 0.7] : [0, 0.9]; P.rostoX = t > L['3a'].inicio + 0.3 ? 10 : 0; P.boca = 'reta'; }
    else { P.ik(1, 44, -176); P.maoD = celular2(1); P.olhar = [0.1, 0.8]; P.boca = 'sorriso'; P.sorrisoW = 0.5; }
    st.setCam(lerp(700, 620, prog(t, c3.inicio, C3.tela)), 1360, lerp(1.4, 2.1, easeInOut(prog(t, c3.inicio, C3.tela))));
    quartel(st, t, { dia: 1, celBanco: pegou ? 0 : (t > L['3a'].inicio + 0.2 ? 2 : 1), extra: c => P.draw(c, t) });
    quente(st, 0.7, tela(st, QL.janX + 200, QL.janY + 100));
    return;
  }
  // ele sorri, sem imaginar... (a luz do dia esfria devagar, a câmera se afasta)
  const u = prog(t, C3.sorri, c3.fim);
  P.ik(-1, -30, -166); P.maoE = fotoMao; P.ik(1, 44, -176); P.maoD = celular2(1); P.frente = [true, true];
  P.olhar = [0.1, 0.8]; P.boca = 'sorriso'; P.sorrisoW = 0.8; P.blush = 0.35; P.exp = 'feliz';
  if (u > 0.6) { P.exp = 'normal'; P.olhar = [0.1, 0.8]; P.sorrisoW = 0.6; }
  const [hx, hy] = P.cabeca();
  st.setCam(lerp(hx + 10, 600, easeInOut(u)), lerp(hy + 60, 1380, easeInOut(u)), lerp(3.4, 1.6, easeInOut(u)));
  quartel(st, t, { dia: 1, extra: c => P.draw(c, t) });
  quente(st, 0.7 * (1 - u * 0.8), tela(st, QL.janX + 200, QL.janY + 100)); noite(st, 0.32 * sstep(0.35, 1, u));
} }) };

// =============== CENA 4 — a ligação da mãe ===============
const C4 = { atende: F('4a', 0.27), mae: F('4a', 0.48), arruma: F('4a', 0.69), onibus: F('4a', 0.83) };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'chamada'], [C4.atende, 'atende'], [C4.mae, 'mae'], [C4.arruma, 'arruma'], [C4.onibus, 'onibus']]);
  if (fase === 'chamada') { const c = st.c, u = prog(t, c4.inicio, C4.atende); fundoCel(c, t, ['#3a4a8a', '#5a3a6a'], ['#06080f', '#14182a']); telaMensagem(c, W / 2, 960, lerp(1.15, 1.22, u), t, { chamada: 1, vibra: 1 }); return; }
  if (fase === 'atende') {   // ele atende, preocupado
    const u = prog(t, C4.atende, C4.mae);
    P.reset(); sentado(P, 540, QL.banco); P.ik(1, 84, -296); P.maoD = celular2(0); P.frente = [false, true]; P.ik(-1, -26, -180);
    P.olhar = [-0.3, 0.3]; P.exp = 'preocupado'; preocupado(P, 1); P.boca = u > 0.4 ? 'choque' : 'preocupado'; P.headY = -4;
    const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 60, lerp(3.0, 3.5, u));
    quartel(st, t, { desf: 1.5, extra: c => P.draw(c, t) }); noite(st, 0.4); lampada(st, 540, 1300, 0.8);
    return;
  }
  if (fase === 'mae') {   // a mãe chorando na cozinha
    const u = prog(t, C4.mae, C4.arruma);
    MAE.reset(); MAE.x = 360; MAE.y = CHAO; MAE.ik(1, 70, -298); MAE.maoD = celular2(0); MAE.ik(-1, -6, -262); MAE.frente = [true, true];
    MAE.olhar = [0, 0.6]; MAE.exp = 'preocupado'; triste(MAE, 1); MAE.boca = 'tremendo'; MAE.mareja = 1; MAE.headY = Math.sin(t * 9) * 2 + 6; MAE.headTilt = -0.06;
    const [hx, hy] = MAE.cabeca(); st.setCam(hx + 20, hy + 90, lerp(2.6, 3.0, u), -0.01);
    cozinha(st, t, { atras: c => { MAE.draw(c, t); chorando(c, MAE, t); } });
    noite(st, 0.35); quente(st, 0.5, tela(st, 540, 360));
    return;
  }
  if (fase === 'arruma') {   // arruma a mochila às pressas
    P.reset(); P.x = 420; P.y = CHAO; const e = Math.sin(t * 16);
    P.ik(1, 170, -250 + e * 18); P.ik(-1, 140, -230 - e * 12); P.frente = [true, true]; P.maoD = roupaMao; P.olhar = [0.8, 0.8]; P.rostoX = 10; P.exp = 'preocupado'; preocupado(P, 1);
    st.setCam(520, 1440, 2.2, 0.02);
    quartel(st, t, { extra: c => { P.draw(c, t); mochila(c, 620, QL.banco, 1, 0.6 + 0.4 * prog(t, C4.arruma, C4.onibus)); } }); noite(st, 0.4); lampada(st, 540, 1300, 0.8);
    return;
  }
  // a viagem de volta: ônibus na estrada à noite, ele na janela
  const u = prog(t, C4.onibus, c4.fim), bx = 4000 + t * 900;
  P.reset(); P.s = 0.55; P.x = -8; P.y = -70; P.olhar = [0.2, 0.3]; P.exp = 'preocupado'; preocupado(P, 1); P.semSombra = true; P.semBracos = true; P.headY = Math.sin(t * 9) * 2;
  st.setCam(bx - 8, lerp(1430, 1380, u), lerp(1.9, 1.5, easeInOut(u)));
  estrada(st, t, { extra: c => onibusLado(c, bx, 1660, t, cc => { cc.save(); cc.beginPath(); cc.rect(-65, -300, 115, 130); cc.clip(); P.draw(cc, t); cc.restore(); }) });
  noite(st, 0.25);
} }) };

// =============== CENA 5 — a fotografia ao lado da vela ===============
const C5 = { ve: F('5a', 0.42), foto: F('5a', 0.62), mae: L['5b'].inicio - 0.25, abraca: F('5b', 0.18), close: F('5b', 0.5), prog: L['5c'].inicio - 0.1, cel: F('5c', 0.5) };
const XL = 640, XM = 810;
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c5.inicio, 'chega'], [C5.ve, 've'], [C5.foto, 'foto'], [C5.mae, 'mae'], [C5.abraca, 'abraco'], [C5.prog, 'programa'], [C5.cel, 'cel']]);
  const velaXY = [SALA.aparX + 90 * 0.8 - 0, SALA.aparY - 110 * 0.8];
  if (fase === 'programa') {   // lembrança: o pai, sozinho na cozinha, digitando as mensagens com carinho
    const u = prog(t, C5.prog, C5.cel), e = Math.sin(t * 18);
    PAI.reset(); sentado(PAI, 360, 1450, 250); PAI.semPernas = true; PAI.ik(1, 34 + e * 4, -150); PAI.ik(-1, -26, -146); PAI.maoD = celular2(1); PAI.frente = [true, true];
    PAI.olhar = [0.1, 0.9]; PAI.boca = 'sorriso'; PAI.sorrisoW = 0.6; PAI.headY = 6; PAI.headTilt = 0.04; PAI.palp = 0.3;
    const [hx, hy] = PAI.cabeca(); st.setCam(lerp(hx + 10, hx - 10, u), hy + 120, lerp(2.2, 2.6, easeInOut(u)));
    cozinha(st, t, { atras: c => PAI.draw(c, t) });
    noite(st, 0.45); luzCel(st, PAI, 1.2); memoria(st, 1);
    return;
  }
  const porta = sstep(c5.inicio, c5.inicio + 0.7, t);
  P.reset(); P.piscar = pisca(t, 4.2); let maeOn = false, abraco = false, mochilaChao = false;
  let fita = t >= C5.mae;
  if (fase === 'chega') {
    const u = prog(t, c5.inicio + 0.3, C5.ve); if (u <= 0) { P.x = SALA.portaX + 40; P.y = CHAO; } else if (u < 1) anda(P, lerp(SALA.portaX + 40, XL, easeInOut(u)), CHAO, t, 7); else { P.x = XL; P.y = CHAO; }
    P.ik(-1, -60, -150); P.maoE = mochilaMao; P.olhar = [0.6, 0.2]; P.rostoX = 8; P.exp = 'preocupado'; preocupado(P, 0.7);
    st.setCam(lerp(-200, 440, easeInOut(prog(t, c5.inicio, C5.ve))), 1350, 1.35);
  } else if (fase === 've' || fase === 'foto') {
    P.x = XL; P.y = CHAO; P.ik(-1, -60, -150); P.maoE = mochilaMao; P.olhar = [-1, 0.4]; P.rostoX = -12; P.exp = 'preocupado'; preocupado(P, 1); P.boca = 'reta';
    if (fase === 've') { const u = prog(t, C5.ve, C5.foto); st.setCam(lerp(560, 500, u), lerp(1380, 1360, u), lerp(1.8, 2.2, easeInOut(u))); }
    else { const u = prog(t, C5.foto, C5.mae); st.setCam(lerp(330, 300, u), lerp(1330, 1340, u), lerp(3.0, 3.6, easeInOut(u))); }
  } else if (fase === 'mae') {   // a mãe se aproxima, chorando
    const u = prog(t, C5.mae, C5.abraca);
    P.x = XL; P.y = CHAO; P.olhar = [0.9, 0.2]; P.rostoX = 10; P.exp = 'preocupado'; preocupado(P, 1); P.boca = 'reta'; mochilaChao = true; P.bracos(0.12, 0.15, 0.12, 0.15);
    maeOn = true; MAE.reset(); anda(MAE, lerp(1150, XM, easeOut(u)), CHAO, t, 6); MAE.olhar = [-0.9, 0.3]; MAE.rostoX = -10; triste(MAE, 1); MAE.boca = 'tremendo'; MAE.mareja = 1;
    st.setCam(lerp(760, 740, u), 1380, 1.7);
  } else if (fase === 'abraco' || fase === 'cel') {
    P.x = XL; P.y = CHAO; mochilaChao = true; maeOn = true; abraco = fase === 'abraco';
    MAE.reset(); MAE.x = XM; MAE.y = CHAO; MAE.exp = 'fechado'; triste(MAE, 1); MAE.boca = 'tremendo'; MAE.headTilt = -0.12; MAE.headY = 6 + Math.sin(t * 8) * 2;
    if (abraco) {
      const u = prog(t, C5.abraca, C5.prog);
      P.exp = 'choque'; P.boca = 'choque'; P.olhar = [0, 0.1]; P.pupila = 0.7; P.mareja = sstep(0.3, 0.9, u) * 0.8;
      if (t < C5.close) st.setCam(lerp(730, 720, u), lerp(1380, 1360, u), lerp(1.9, 2.3, u));
      else { const [hx, hy] = P.cabeca(); st.setCam(hx + 30, hy + 50, lerp(3.4, 4.2, easeInOut(prog(t, C5.close, C5.prog)))); }
    } else {   // ele olha as mensagens de novo, entendendo
      const u = prog(t, C5.cel, c5.fim);
      P.ik(1, 44, -176); P.maoD = celular2(1); P.ik(-1, -26, -196); P.frente = [true, true]; P.olhar = [0.1, 0.85]; triste(P, 1); P.mareja = 1; P.boca = 'tremendo';
      MAE.ik(-1, -150, -220, true); MAE.frente = [true, false]; MAE.exp = 'normal'; MAE.olhar = [-0.6, 0.6]; MAE.rostoX = -10; MAE.mareja = 1;
      const [hx, hy] = P.cabeca(); st.setCam(hx + 40, hy + 80, lerp(2.8, 3.3, easeInOut(u)));
    }
  }
  sala(st, t, { fita, extra: c => {
    if (mochilaChao) mochila(c, XL - 120, CHAO + 30, 0.8);
    if (abraco) { abracoLado(c, P, MAE, t); chorando(c, MAE, t); if (P.mareja > 0.6) lagrima(c, P, (t - C5.close) * 0.5, 1, 0.9); }
    else { if (maeOn) { MAE.draw(c, t); chorando(c, MAE, t, 0.8); } P.draw(c, t); if (fase === 'cel') chorando(c, P, t, 0.9); }
  } });
  noite(st, 0.42); const [vx, vy] = tela(st, ...velaXY); luzVela(st, vx, vy, 1, t);
  if (fase === 'cel') luzCel(st, P, 0.9);
} }) };

// =============== CENA 6 — a carta ===============
const C6 = { pega: F('6a', 0.7), carta: L['6b'].inicio - 0.1, lembra: F('6b', 0.3), le: F('6b', 0.7), abraca: L['6c'].inicio - 0.15 };
export const c6 = { inicio: c5.fim, fim: L['7a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'garagem'], [C6.carta, 'carta'], [C6.lembra, 'lembra'], [C6.le, 'le'], [C6.abraca, 'abraca']]);
  if (fase === 'carta') {   // a carta em close, nas mãos dele (tremendo de leve)
    const c = st.c, u = prog(t, C6.carta, C6.lembra); fundoCel(c, t, ['#ffb860', '#c87a40', '#5a4a6a'], ['#1a140e', '#2a1e16']);
    const tr = Math.sin(t * 11) * 2; c.save(); c.translate(W / 2 + tr, 960 - u * 50); c.rotate(-0.03 + u * 0.02);
    for (const s of [-1, 1]) { circle(c, s * 230, 260, 48, '#fbf7ef', { lw: 5 }); }
    carta(c, 0, 0, lerp(2.6, 2.8, u), 0, 9);
    for (const s of [-1, 1]) { ellipse(c, s * 230, 320, 40, 30, '#fbf7ef', { lw: 5 }); rrect(c, s * 230 - 50, 340, 100, 200, 30, '#5f6e3e', { lw: 5 }); }
    c.restore(); quente(st, 0.7, [W / 2, 400]);
    return;
  }
  if (fase === 'lembra') {   // lembrança: o pai ensinando Lucas a andar de bicicleta
    const u = prog(t, C6.lembra, C6.le), solta = sstep(0.45, 0.6, u);
    const bx = lerp(300, 1500, easeInOut(u));
    const px = bx - lerp(210, 210 + 500 * u, solta);
    K.reset(); K.x = bx - 0.8 * 48; K.y = PE - 0.8 * 164 + 156 * K.s; K.semSombra = true;
    const a = t * 9; K.pernas = [perna(30 + Math.cos(a) * 24, -34 + Math.sin(a) * 24, 60, -110), perna(30 - Math.cos(a) * 24, -34 - Math.sin(a) * 24, 60, -110)];
    K.ik(1, 118, -186); K.ik(-1, 108, -186); K.frente = [true, true]; K.olhar = [0.9, 0]; K.rostoX = 10; K.boca = 'sorriso'; K.exp = solta > 0.5 ? 'feliz' : 'normal'; K.blush = 0.45;
    PAI.reset(); anda(PAI, px, PE, t, solta > 0.5 ? 4 : 10); PAI.olhar = [0.9, 0]; PAI.rostoX = 10; PAI.boca = 'sorriso'; PAI.blush = 0.3;
    if (solta < 0.5) { PAI.ik(1, 130, -126); PAI.frente = [false, true]; } else { PAI.walk = null; const cl = Math.abs(Math.sin(t * 9)); PAI.ik(1, 20 - cl * 14, -230); PAI.ik(-1, -20 + cl * 14, -230); PAI.frente = [true, true]; PAI.exp = 'feliz'; }
    st.setCam(lerp(bx - 80, (bx + px) / 2, solta), PE - 200, 1.5);
    rua(st, t, { frente: false });
    st.mundo(c => { PAI.draw(c, t); bicicleta(c, bx, PE, t, { gira: t * 9, cor: '#d83a3a', s: 0.8 }); K.draw(c, t); });
    memoria(st, 1);
    return;
  }
  P.reset(); P.piscar = pisca(t, 4.1);
  let envelope = 1, cam;
  if (fase === 'garagem') {   // ele entra na garagem e encontra a carta sobre a bicicleta antiga
    const u = prog(t, c6.inicio, C6.pega), k = sstep(0, 0.6, u);
    if (k < 1) anda(P, lerp(260, 700, k), CHAO, t, 7); else { P.x = 700; P.y = CHAO; P.bracos(0.12, 0.15, 0.12, 0.15); }
    P.olhar = [0.8, 0.5]; P.rostoX = 10; triste(P, 1);
    if (u > 0.75) P.ik(1, 105, lerp(-150, -200, sstep(0.75, 0.95, u)));
    if (t > C6.pega) { envelope = 0; P.ik(1, 40, -236); P.maoD = cartaMao(0); P.frente = [false, true]; P.olhar = [0.1, 0.8]; P.rostoX = 0; }
    cam = [lerp(520, 720, easeInOut(u)), 1400, lerp(1.4, 1.9, easeInOut(u))];
    st.setCam(...cam);
    garagem(st, t, { envelope, extra: c => P.draw(c, t) });
  } else {   // sentado no banquinho, lendo; depois abraça a carta e chora
    envelope = 0; sentado(P, 520, 1580, 110); P.headY = 6 + respira(t);
    if (fase === 'le') {
      const u = prog(t, C6.le, C6.abraca);
      P.ik(1, 40, -126 + Math.sin(t * 11) * 2); P.ik(-1, -40, -126); P.maoD = cartaMao(0); P.frente = [true, true];
      P.olhar = [0, 0.9]; triste(P, 1); P.mareja = 1; P.boca = 'tremendo';
      const [hx, hy] = P.cabeca(); st.setCam(hx + 20, hy + 80, lerp(3.0, 3.5, easeInOut(u)));
    } else {
      const u = prog(t, C6.abraca, c6.fim);
      P.ik(1, -10, -150, true); P.ik(-1, 14, -140, true); P.maoD = cartaMao(-0.6); P.frente = [true, true];
      P.exp = 'fechado'; triste(P, 1); P.boca = 'tremendo'; P.headY = 14 + Math.sin(t * 7) * 2; P.headTilt = 0.08; P.squash = 0.04;
      const [hx, hy] = P.cabeca(); st.setCam(lerp(hx + 20, 640, easeInOut(u)), lerp(hy + 80, 1400, easeInOut(u)), lerp(3.2, 1.6, easeInOut(u)));
    }
    garagem(st, t, { envelope: 0, extra: c => { banquinho(c, 520, 1580); P.draw(c, t); if (fase === 'le') chorando(c, P, t, 0.6); else chorando(c, P, t, 1); } });
  }
  noite(st, 0.3); quente(st, 0.8, tela(st, 540, 380));
} }) };

// =============== CENA 7 — a última despedida ===============
const C7 = { poe: F('7a', 0.2), janela: F('7a', 0.45), final: F('7a', 0.85) };
export const c7 = { inicio: c6.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c7.inicio, 'arvore'], [C7.janela, 'janela'], [C7.final, 'final']]);
  P.reset(); P.piscar = pisca(t, 4.4);
  let foto2 = 0;
  if (fase === 'arvore') {   // coloca a foto do pai ao lado da árvore de Natal
    const u = prog(t, c7.inicio, C7.janela), desce = sstep(0.15, 0.6, u);
    P.x = 1040; P.y = CHAO; P.squash = 0.12 * desce; P.lean = 0.12 * desce;
    P.olhar = [0.8, 0.9]; P.rostoX = 10; triste(P, 0.7); P.mareja = 0.6; P.boca = 'reta';
    if (u < 0.62) { P.ik(1, lerp(40, 150, desce), lerp(-230, -60, desce)); P.maoD = retratoMao; P.frente = [false, true]; } else { foto2 = 1; P.ik(1, 150, -60); P.squash = 0.12 * (1 - sstep(0.62, 0.9, u)); P.lean = P.squash; }
    st.setCam(lerp(1080, 1120, u), lerp(1440, 1460, u), lerp(1.8, 2.1, easeInOut(u)));
  } else if (fase === 'janela' || fase === 'final') {   // na janela, olhando o céu
    foto2 = 1; P.x = 980; P.y = CHAO; P.bracos(0.12, 0.15, 0.12, 0.15);
    P.olhar = [0.25, -1]; P.rostoX = 4; P.rostoY = -6; P.headTilt = -0.03; P.mareja = 0.7; P.boca = 'sorriso'; P.sorrisoW = 0.5;
    if (fase === 'janela') { const u = prog(t, C7.janela, C7.final); st.setCam(lerp(990, 1000, u), lerp(1300, 1220, easeInOut(u)), lerp(2.3, 2.0, easeInOut(u))); }
    else { const u = easeInOut(prog(t, C7.final, T.duracao - 0.6)); st.setCam(lerp(1000, 1250, u), lerp(1220, 1150, u), lerp(2.0, 0.95, u)); }
  }
  sala(st, t, { foto2, bike: 1, ceu: fase === 'arvore' ? 0 : 1, extra: c => { P.draw(c, t); if (fase === 'arvore') lagrima(c, P, (t * 0.4) % 1, 1, 0.7); } });
  noite(st, 0.3); const [vx, vy] = tela(st, SALA.aparX + 72, SALA.aparY - 88); luzVela(st, vx, vy, 1, t);
  quente(st, 0.55, tela(st, SALA.arvX, 1300));
} }) };
