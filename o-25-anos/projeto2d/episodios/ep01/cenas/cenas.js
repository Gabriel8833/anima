// 25 ANOS — animação emocional vertical (cenas 1 a 6)
import { clamp, lerp, sstep, win, kf, easeOut, easeIn, easeInOut, shake, noise1, TAU, rng } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { rua, primeiroPlano, camadaDesf, PE, luzSol } from '../../../cenarios/calcada.js';
import { QT, quarto, mesa, cadeiraMesa, coberta, gradeNoite, gradeManha, feixes, poeira, celularClose, relogioParede, janela } from '../../../cenarios/vida.js';
import { jovem, nucaJovem, pedestre, celular2 } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const P = jovem();
const PEDS = Array.from({ length: 10 }, (_, i) => pedestre(i));
const CAMA_X = 520, SENTA_Y = QT.colchao + 156, DEITA_Y = QT.colchao - 45;

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [t0, fn] of lista) if (t >= t0) r = fn; return r; };
const perna = (px, py, jx = null, jy = null, r = 0) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r });
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };
// câmera centrada num ponto de uma camada com paralaxe p, com zoom efetivo z
function camCamada(st, p, x, y, z) { st.setCam(540 + (x - 540) / p, 960 + (y - 960) / p, 1 + (z - 1) / p); }
const respira = t => Math.sin(t * 1.6) * 2;
const pisca = (t, f = 4.3, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function sentado(P, x, yAssento, pes = 140) {   // sentado de frente, pés no chão a "pes" abaixo do assento
  P.x = x; P.y = yAssento + 156; P.semSombra = true; P.walk = null;
  P.pernas = [perna(-44, pes - 156 - 6, -40, -118), perna(44, pes - 156 - 6, 40, -118)];
}
function cansado(P) { P.palp = 0.3; P.sob = [-3, -3]; P.sobA = [-0.18, 0.18]; P.blush = 0.05; }
function triste(P, k = 1) { P.palp = 0.3 + 0.15 * k; P.sob = [-5 * k, -5 * k]; P.sobA = [-0.32 * k, 0.32 * k]; P.boca = k > 0.5 ? 'triste' : 'reta'; }
function cobertaDeitado(c, t, u = 0) {
  const y = QT.colchao, a = 380, b = QT.camaX1 + 14, dy = Math.sin(t * 1.6) * 3;
  shape(c, cc => { cc.moveTo(a, y + 70); cc.lineTo(a - 10, y - 90 + dy); cc.quadraticCurveTo(a + 120, y - 130 + dy, a + 260, y - 100); cc.quadraticCurveTo(b - 80, y - 80, b, y - 40); cc.lineTo(b + 6, y + 90); cc.closePath(); }, '#4a6aa8', { lw: 6 });
  line(c, [[a + 10, y - 80 + dy], [a + 10, y + 60]], 'rgba(255,255,255,0.2)', 10);
}
function deitado(P, t) { P.x = 600; P.y = DEITA_Y; P.lean = -Math.PI / 2; P.semSombra = true; P.walk = null; P.bracos(0.1, 0.1, 0.1, 0.1); }

// =============== CENA 1 — o medo do futuro (madrugada) ===============
const T_ROSTO1 = L['1b'].inicio - 0.2, T_RELOGIO = L['1c'].inicio - 0.15, T_LAPSO = F('1c', 0.45);
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.25, criar: st => ({ desenhar(t) {
  P.reset(); sentado(P, CAMA_X, QT.colchao); cansado(P);
  P.ik(1, 26, -214); P.ik(-1, -8, -200); P.maoD = celular2(1);
  P.olhar = [0.1, -0.9]; P.rostoX = 2; P.headY = -4 + respira(t); P.headTilt = -0.03; P.piscar = pisca(t);
  const fase = corta(t, [[0, 'teto'], [T_ROSTO1, 'rosto'], [T_RELOGIO, 'relogio'], [T_LAPSO, 'lapso']]);
  let hora = 0, rel = 0.12 + t * 0.0004, desf = 1;
  if (fase === 'rosto') { const u = (t - T_ROSTO1) / (T_RELOGIO - T_ROSTO1); P.olhar = [lerp(0.1, -0.2, sstep(0.55, 0.8, u)), lerp(-0.9, 0.5, sstep(0.55, 0.8, u))]; if (u > 0.6) triste(P, sstep(0.6, 0.9, u)); }
  if (fase === 'relogio') { const u = t - T_RELOGIO; rel = 0.12 + u * u * 0.05; desf = 0; }
  if (fase === 'lapso') {   // o tempo corre: dias e noites passando pela janela, ele imóvel
    const u = t - T_LAPSO; hora = 0.5 + 0.5 * Math.sin(u * u * 0.9 - Math.PI / 2); rel = 0.12 + (t - T_RELOGIO) ** 2 * 0.05; triste(P, 1); P.olhar = [0.2, 0.4];
  }
  if (fase === 'teto') st.setCam(CAMA_X + 120, 1250, lerp(1.35, 1.9, easeInOut(clamp(t / T_ROSTO1))));
  else if (fase === 'rosto') { const [hx, hy] = P.cabeca(); st.setCam(hx + 10, hy + 40, lerp(3.4, 4.0, (t - T_ROSTO1) / 5), lerp(0.02, -0.01, (t - T_ROSTO1) / 5)); }
  else if (fase === 'relogio') camCamada(st, 0.85, 380, 730, lerp(5.2, 6.0, (t - T_RELOGIO) / 3));
  else st.setCam(CAMA_X + 260, 1240, lerp(1.25, 1.1, clamp((t - T_LAPSO) / 3)));
  quarto(st, t, { hora, relogio: rel, desf, extra: c => { if (fase !== 'relogio') P.draw(c, t); },
    frente: fase === 'teto' || fase === 'lapso' ? c => { rrect(c, -200, 1500, 260, 400, 30, '#3a3442', { stroke: null }); circle(c, 1400, 1850, 160, '#2e5a3a', { stroke: null }); } : null });
  const [hx, hy] = P.cabeca(), cel = tela(st, ...P.mao(1));
  const dia = fase === 'lapso' ? hora : 0;
  gradeNoite(st, 1 - dia * 0.85, { cel: [cel[0], cel[1] - 60 * st.cam.zoom, 150 * st.cam.zoom], celA: fase === 'relogio' ? 0 : 1 });
  if (dia > 0.05) { gradeManha(st, dia * 0.6, tela(st, 1470, 900)); feixes(st, ...tela(st, 1300, 700), 0.55 + Math.sin(t * 3) * 0.3, dia, t); }
} }) };

// =============== CENA 2 — a comparação (feed no celular) ===============
const swipe = (t, t0) => easeInOut(clamp((t - t0) / 0.45));
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const passos = [F('2a', 0.24), F('2a', 0.47), F('2a', 0.7)], rol = passos.reduce((s, a) => s + swipe(t, a - 0.25), 0);
  const fase = corta(t, [[c2.inicio, 'tela'], [F('2a', 0.36), 'rosto'], [F('2a', 0.56), 'tela'], [L['2b'].inicio, 'rostoFinal']]);
  if (fase === 'tela') {
    const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#0c1024'], [1, '#1a2040']]);
    for (let i = 0; i < 9; i++) { const r = rng(i + 2); glow(c, r() * W, r() * H, 80 + r() * 120, ['#3a5aa0', '#6a4a9a', '#2a6a8a'][i % 3], 0.35); }
    const nPasso = passos.findIndex(a => t < a + 0.2), pol = nPasso >= 0 && t > passos[nPasso] - 0.45 ? 1 - Math.abs((t - passos[nPasso] + 0.1) / 0.35) : 0;
    const drift = Math.sin(t * 0.8) * 10;
    celularClose(c, W / 2 + drift, 930 + Math.sin(t * 0.6) * 8, 1.38, t, rol, { brilho: 1, polegar: [160, 250 - clamp(pol) * 260], pele: '#fbf7ef' });
    glow(c, W / 2, 930, 900, '#8ac0ff', 0.15);
    return;
  }
  // rosto iluminado pelo celular, cada vez mais triste
  P.reset(); sentado(P, CAMA_X, QT.colchao); cansado(P);
  P.ik(1, 30, -228); P.ik(-1, -10, -214); P.maoD = celular2(1);
  P.olhar = [0.15, 0.85]; P.headY = 4 + respira(t); P.headTilt = 0.05; P.piscar = pisca(t, 3.6);
  let z = 4.0;
  if (fase === 'rosto') { triste(P, 0.5); z = lerp(3.8, 4.2, (t - F('2a', 0.36)) / 1.2); }
  else {
    const u = clamp((t - L['2b'].inicio) / (L['2b'].fim - L['2b'].inicio));
    triste(P, 1); z = lerp(3.4, 4.6, easeInOut(u));
    const baixa = sstep(0.5, 0.75, u); P.ik(1, lerp(30, 40, baixa), lerp(-228, -150, baixa)); P.ik(-1, lerp(-10, -40, baixa), lerp(-214, -160, baixa));
    P.olhar = [lerp(0.15, -0.1, baixa), lerp(0.85, 0.2, baixa)]; P.headY = 4 + 10 * baixa + respira(t); P.palp = lerp(0.45, 0.5, baixa);
    if (u > 0.8) { P.olhar = [0, -0.2]; P.palp = 0.35; }   // olha para o nada
  }
  const [hx, hy] = P.cabeca(); st.setCam(hx + 6, hy + 46, z, -0.015);
  quarto(st, t, { hora: 0, desf: 1.6, extra: c => P.draw(c, t) });
  const cel = tela(st, ...P.mao(1)), baixou = fase === 'rostoFinal' ? sstep(F('2b', 0.5), F('2b', 0.75), t) : 0;
  gradeNoite(st, 1, { cel: [cel[0], cel[1] - 70 * st.cam.zoom, 160 * st.cam.zoom], celA: 1 - baixou * 0.6 });
} }) };

// =============== CENA 3 — a pressão (mesa de estudos) ===============
const MX = -370;
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const b = [L['3a'].inicio, F('3a', 0.17), F('3a', 0.3), F('3a', 0.45), F('3a', 0.62), F('3a', 0.84)];
  const fase = corta(t, [[c3.inicio, 'estuda'], [b[1], 'trabalha'], [b[2], 'dinheiro'], [b[3], 'caminho'], [b[4], 'relogio'], [b[5], 'cansado']]);
  P.reset(); sentado(P, MX, QT.mesaY + 30, 110); cansado(P); P.piscar = pisca(t, 3.9); P.headY = respira(t);
  let notebook = 0, cofre = 3, cam = [MX, 1380, 2.4, 0];
  const orb = (t - c3.inicio) * 0.06;   // "órbita" lenta
  if (fase === 'estuda') { const e = Math.sin(t * 9); P.ik(1, 50 + e * 10, -186); P.ik(-1, -40, -190); P.olhar = [0.2, 1]; P.headY = 10; cam = [MX + 40, 1420, 3.0, 0.02]; }
  else if (fase === 'trabalha') { notebook = 1; cofre = 0; const e = Math.sin(t * 24); P.ik(1, 170, -196 + e * 4); P.ik(-1, 110, -194 - e * 4); P.olhar = [0.9, 0.3]; P.rostoX = 12; cam = [MX + 110, 1390, 2.5, -0.02]; }
  else if (fase === 'dinheiro') { const u = (t - b[2]) / (b[3] - b[2]); cofre = 3 + Math.floor(u * 3); P.ik(1, 6, -230 + 30 * Math.abs(Math.sin(u * 9))); P.ik(-1, -50, -190); P.olhar = [0, 0.9]; triste(P, 0.4); cam = [MX + 10, 1430, 3.2, 0.01]; }
  else if (fase === 'caminho') { P.ik(1, 26, -290); P.frente = [false, true]; P.ik(-1, -50, -190); P.olhar = [-0.6, -0.7]; P.rostoX = -8; P.sob = [-6, -2]; cam = [MX - 10, 1400, 2.9, 0.02]; }
  else if (fase === 'relogio') { P.olhar = [1, -0.9]; P.rostoX = 14; P.headTilt = 0.08; triste(P, 0.7); P.ik(1, 60, -186); P.ik(-1, -50, -190); cam = [MX + 380, 1180, 1.4, 0]; }
  else { const u = clamp((t - b[5]) / 1.2); P.frente = [true, true]; P.ik(-1, lerp(-60, -40, u), lerp(-190, -300, u)); P.ik(1, lerp(60, 40, u), lerp(-190, -300, u)); P.exp = u > 0.5 ? 'fechado' : 'normal'; triste(P, 1); P.headY = 12 * u + respira(t); cam = [MX, 1380, lerp(2.4, 3.0, easeInOut(clamp((t - b[5]) / 2))), -0.02]; }
  st.setCam(cam[0] + Math.sin(orb * 6) * 40, cam[1], cam[2] + orb * 0.3, cam[3]);
  quarto(st, t, { hora: 0, semMesa: true, relogio: 0.125 + (t - c3.inicio) * 0.004,
    extra: c => { cadeiraMesa(c, MX); P.draw(c, t); mesa(c, t, { notebook, cofre, luminaria: 1 }); if (P.frente[1] && fase === 'caminho') { const [mx, my] = P.mao(1); line(c, [[mx, my], [mx + 6, my - 50]], '#f4c430', 8); } },
    frente: c => { const x0 = MX + 260 - (t - c3.inicio) * 30; rrect(c, x0, 1300, 60, 500, 20, '#2a2a34', { stroke: null }); } });
  // luz da luminária quente num quarto frio
  const lum = tela(st, QT.mesaX1 - 150, QT.mesaY - 200);
  gradeNoite(st, 0.8);
  const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(lum[0], lum[1] + 60 * st.cam.zoom, 0, lum[0], lum[1] + 60 * st.cam.zoom, 300 * st.cam.zoom); g.addColorStop(0, 'rgba(255,190,110,0.32)'); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  if (notebook) { const nb = tela(st, QT.mesaX1 - 120, QT.mesaY - 95); glow(st.c, nb[0], nb[1], 200 * st.cam.zoom, '#7ab8ff', 0.25); }
} }) };

// =============== CENA 4 — a sensação de estar atrasado ===============
const T_CIDADE = F('4a', 0.42), XC = 3000;
function paginas(c, x0, y0, t, a = 1) {   // folhas de calendário voando (sem números)
  const r = rng(12);
  for (let i = 0; i < 14; i++) { const s = r(), u = ((t * (0.35 + s * 0.3) + r()) % 1); const x = x0 + 700 - u * 1500, y = y0 - 300 + r() * 500 - Math.sin(u * 6 + i) * 60 - u * 200;
    c.save(); c.globalAlpha = a * Math.sin(u * Math.PI); c.translate(x, y); c.rotate(u * 6 + i); c.scale(0.8, 0.8);
    rrect(c, -40, -50, 80, 100, 4, '#f6f2ea', { lw: 3 }); rrect(c, -40, -50, 80, 22, 4, '#d84a3a', { stroke: null });
    for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) rrect(c, -32 + j * 17, -20 + k * 20, 12, 12, 2, '#d8d2c8', { stroke: null }); c.restore(); }
}
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.25, criar: st => ({ desenhar(t) {
  if (t < T_CIDADE) {   // deitado à noite, olhos abertos
    P.reset(); deitado(P, t); cansado(P); P.olhar = [0, -1]; P.piscar = pisca(t, 3.2, 0.6); triste(P, 0.6); P.boca = 'reta';
    const u = (t - c4.inicio) / (T_CIDADE - c4.inicio);
    st.setCam(lerp(420, 330, easeInOut(u)), lerp(1380, 1400, u), lerp(2.2, 3.1, easeInOut(u)), 0.03 * u);
    quarto(st, t, { hora: 0, relogio: 0.13, extra: c => { P.draw(c, t); cobertaDeitado(c, t); } });
    gradeNoite(st, 0.9);
    const c = st.c, [hx, hy] = tela(st, ...P.cabeca()); glow(c, hx, hy, 240 * st.cam.zoom * 0.5, '#6a8ad8', 0.18);
    return;
  }
  // cidade: todos avançam rápido, ele quase parado; dias e noites passando
  const u = t - T_CIDADE;
  P.reset(); P.x = XC + u * 30; P.y = PE; P.walk = t * 2.5; const sw = Math.sin(P.walk); P.bracos(0.12 + sw * 0.08, 0.2, 0.12 - sw * 0.08, 0.2); triste(P, 0.8); cansado(P); P.olhar = [0, 0.3]; P.piscar = pisca(t, 3);
  if (u > 2.2) { P.walk = null; P.olhar = [-0.8, -0.1]; P.rostoX = -10; }
  const ciclo = 0.5 + 0.5 * Math.sin(u * 3.2);
  st.setCam(P.x + 20, PE - 260 + u * 6, lerp(2.0, 1.55, easeOut(clamp(u / 4))), 0);
  rua(st, t * 6, { placas: [], desf: 1.2, pedestres: c => PEDS.slice(0, 5).forEach((Q, i) => { Q.reset(); const d = i % 2 ? -1 : 1; Q.x = XC + ((d * 900 * t + i * 700) % 3000 + 3000) % 3000 - 1500; Q.y = 1250; Q.s *= 0.75; Q.flip = d; Q.walk = t * 18 + i; Q.draw(c, t); }) });
  st.mundo(c => {
    const multidao = (fila, y, s, alfa) => PEDS.forEach((Q, i) => { if ((i + fila) % 2) return; const d = (i + fila) % 4 < 2 ? 1 : -1, base = XC + (((d * 1100 * t + i * 520 + fila * 260) % 2600) + 2600) % 2600 - 1300;
      for (let g = 3; g >= 0; g--) { Q.reset(); Q.x = base - d * g * 45; Q.y = y; Q.s *= s; Q.flip = d; Q.walk = t * 20 + i; Q.alpha = g ? alfa * 0.18 * (4 - g) : alfa; Q.olhar = [d * 0.8, 0]; Q.rostoX = d * 10; const k = Math.sin(Q.walk); Q.bracos(0.2 + k * 0.3, 0.3, 0.2 - k * 0.3, 0.3); Q.draw(c, t); } });
    multidao(0, PE - 70, 0.9, 1);
    P.draw(c, t);
  });
  camadaDesf(st, 1.15, 7, c => PEDS.forEach((Q, i) => { if (i % 3) return; const d = i % 2 ? 1 : -1, base = XC + (((d * 1500 * t + i * 800) % 3000) + 3000) % 3000 - 1500; Q.reset(); Q.x = base; Q.y = PE + 160; Q.s *= 1.15; Q.flip = d; Q.walk = t * 22; Q.draw(c, t); }));
  st.mundo(c => paginas(c, P.x, PE - 420, t, sstep(T_CIDADE + 0.6, T_CIDADE + 1.2, t)));
  primeiroPlano(st, t * 3, 1);
  // ciclos de dia e noite passando rápido
  const c = st.c; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.55 * (1 - ciclo); c.fillStyle = '#2a3a7a'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.45; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore();
  st.overlay('#ffffff', win(t, T_CIDADE - 0.05, T_CIDADE, T_CIDADE, T_CIDADE + 0.25) * 0.5);
} }) };

// =============== CENA 5 — a reflexão (nascer do sol) ===============
const BX = 1470, BANCO_Y = 1400, T_FORA = L['5b'].inicio - 0.25, T_LARGO = F('5c', 0.82);
function banqueta(c) { rrect(c, BX - 90, BANCO_Y, 180, 30, 8, '#8a6242', { lw: 5 }); for (const s of [-1, 1]) line(c, [[BX + s * 70, BANCO_Y + 30], [BX + s * 84, QT.chao]], '#6a4a34', 12); }
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.25, criar: st => ({ desenhar(t) {
  const hora = lerp(0.18, 0.85, sstep(c5.inicio, T_LARGO + 0.6, t));
  const fase = corta(t, [[c5.inicio, 'costas'], [T_FORA, 'fora'], [T_LARGO, 'largo']]);
  P.reset(); sentado(P, BX, BANCO_Y, QT.chao - BANCO_Y); P.bracos(0.22, 0.7, 0.22, 0.7); P.headY = respira(t); P.piscar = pisca(t, 4.6);
  const calma = sstep(L['5b'].inicio, F('5c', 0.6), t);
  if (fase === 'fora') {
    // câmera "do lado de fora" da janela: o sol bate no rosto dele
    triste(P, 1 - calma); cansado(P); P.palp = lerp(0.45, 0.12, calma); P.sob = [lerp(-5, 0, calma), lerp(-5, 0, calma)]; P.sobA = [lerp(-0.32, 0, calma), lerp(0.32, 0, calma)];
    P.olhar = [0, lerp(0.3, -0.2, calma)]; P.boca = calma > 0.7 ? 'sorriso' : calma > 0.3 ? 'reta' : 'triste'; P.blush = 0.25 * calma;
    if (t > F('5c', 0.55) && t < F('5c', 0.72)) P.exp = 'fechado';   // fecha os olhos e respira
    const [hx, hy] = P.cabeca(); st.setCam(hx + lerp(30, 0, calma), hy + 90, lerp(2.8, 3.5, easeInOut(clamp((t - T_FORA) / (T_LARGO - T_FORA)))), 0);
    quarto(st, t, { hora: 0.3, desf: 2.2, relogio: 0.25, extra: c => { banqueta(c); P.draw(c, t); } });
    const k = sstep(T_FORA, T_LARGO, t);
    gradeNoite(st, lerp(0.75, 0, k)); gradeManha(st, lerp(0.35, 1, k), [W * 0.5, -200]);
    const c = st.c, [fx, fy] = tela(st, hx, hy);
    c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(fx, fy, 0, fx, fy, 520); g.addColorStop(0, `rgba(255,200,120,${0.45 * k})`); g.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    // moldura da janela em primeiro plano (desfocada)
    camadaDesf(st, 0, 6, cc => { cc.fillStyle = '#d8cfc2'; cc.fillRect(0, 0, 70, H); cc.fillRect(W - 70, 0, 70, H); cc.fillRect(0, 0, W, 60); cc.fillRect(0, H - 360, W, 360); cc.fillRect(W * 0.8, 0, 28, H - 360); cc.fillStyle = '#c4bab0'; cc.fillRect(0, H - 380, W, 30); });
    const r = st.c; r.save(); r.globalAlpha = 0.12; r.fillStyle = '#ffffff'; r.beginPath(); r.moveTo(160, 60); r.lineTo(300, 60); r.lineTo(80, H - 360); r.lineTo(-60, H - 360); r.fill(); r.restore();
    poeira(st, t, k);
    return;
  }
  // de costas, olhando a janela
  P.olhar = [0, -0.6];
  const largo = fase === 'largo';
  if (!largo) st.setCam(lerp(BX - 60, BX, (t - c5.inicio) / 3.5), lerp(1160, 1100, (t - c5.inicio) / 3.5), lerp(2.05, 2.3, (t - c5.inicio) / 3.5), 0);
  else st.setCam(lerp(1150, 1050, (t - T_LARGO) / 2), 1180, lerp(1.25, 1.1, (t - T_LARGO) / 2), 0);
  quarto(st, t, { hora, relogio: 0.25, extra: c => { banqueta(c); P.draw(c, t); nucaJovem(c, P); } });
  if (!largo) { gradeNoite(st, 0.8 - hora * 0.6); gradeManha(st, hora * 0.5, tela(st, QT.janX + QT.janW * 0.55, 1100)); }
  else { gradeNoite(st, 0.1); gradeManha(st, 0.95, tela(st, QT.janX + QT.janW * 0.55, 900)); feixes(st, ...tela(st, QT.janX + 200, 700), 0.7, 1, t); poeira(st, t, 1); }
} }) };

// =============== CENA 6 — o final (manhã) ===============
const t6 = [L['6a'].inicio - 0.25, F('6a', 0.22), F('6a', 0.55), F('6a', 0.88), F('6b', 0.32)];
export const c6 = { inicio: c5.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[t6[0], 'acorda'], [t6[1], 'arruma'], [t6[2], 'tenis'], [t6[3], 'porta'], [t6[4], 'rua']]);
  P.reset(); P.piscar = pisca(t, 4.1);
  let cob = 'baguncada', cobU = 0, porta = 0, cam;
  if (fase === 'acorda') {
    const u = (t - t6[0]) / (t6[1] - t6[0]);
    if (u < 0.55) { deitado(P, t); P.exp = u < 0.25 ? 'fechado' : 'normal'; P.olhar = [0, -1]; P.palp = 0.25; cam = [420, 1440, 2.6, 0]; }
    else { sentado(P, CAMA_X, QT.colchao); const v = sstep(0.55, 0.85, u); P.bracos(lerp(0.3, 2.9, v), 0.3, lerp(0.3, 2.9, v), 0.3); P.exp = v > 0.3 && v < 0.95 ? 'fechado' : 'normal'; P.boca = v > 0.3 && v < 0.95 ? 'aberta' : 'sorriso'; cam = [CAMA_X + 60, 1380, 2.3, 0]; }
  } else if (fase === 'arruma') {
    const u = (t - t6[1]) / (t6[2] - t6[1]); cobU = easeInOut(clamp(u * 1.2));
    P.x = lerp(380, 760, easeInOut(u)); P.y = QT.chao + 20; P.walk = null; P.pernas = [perna(-26, -10), perna(26, -10)];
    P.ik(-1, -70, -160 + Math.sin(u * 12) * 10); P.ik(1, 70, -160 - Math.sin(u * 12) * 10); P.olhar = [0.3, 0.9]; P.boca = 'reta'; cam = [lerp(440, 700, u), 1430, 2.0, 0];
  } else if (fase === 'tenis') {
    const u = (t - t6[2]) / (t6[3] - t6[2]); cob = 'arrumada';
    sentado(P, CAMA_X + 200, QT.colchao); P.squash = 0.1; P.headY = 24; P.ik(-1, -44, -60 + Math.sin(t * 14) * 6); P.ik(1, 44, -60 - Math.sin(t * 14) * 6); P.olhar = [0, 1];
    cam = u < 0.55 ? [CAMA_X + 200, QT.chao - 70, 4.2, 0] : [CAMA_X + 200, 1420, 2.4, 0];
    if (u >= 0.55) { P.squash = 0; P.headY = 0; P.bracos(0.2, 0.3, 0.2, 0.3); P.olhar = [0.8, -0.1]; P.rostoX = 12; P.boca = 'sorriso'; P.sob = [-2, -2]; }
  } else if (fase === 'porta') {
    const u = (t - t6[3]) / (t6[4] - t6[3]); cob = 'arrumada'; porta = sstep(0.15, 0.6, u);
    P.x = lerp(900, QT.portaX + 30, easeIn(u)); P.y = QT.chao + 20; P.walk = t * 8; const sw = Math.sin(P.walk); P.bracos(0.2 + sw * 0.25, 0.3, 0.2 - sw * 0.25, 0.3); P.olhar = [0.7, 0]; P.rostoX = 12; P.boca = 'sorriso';
    P.alpha = 1 - sstep(0.8, 1, u); cam = [lerp(1200, 1600, u), 1380, 1.7, 0];
  }
  if (fase !== 'rua') {
    st.setCam(...cam);
    quarto(st, t, { hora: 1, coberta: cob, cobU, porta, relogio: 0.3 + t * 0.0003, extra: c => { if (P.lean) { P.draw(c, t); cobertaDeitado(c, t); } else P.draw(c, t); } });
    gradeManha(st, 1, tela(st, QT.janX + 200, 800)); feixes(st, ...tela(st, QT.janX + 200, 700), 0.75, 0.8, t); poeira(st, t, 0.7);
    if (porta > 0) { const [px, py] = tela(st, QT.portaX, 1300); glow(st.c, px, py, 700 * porta, '#fff0c0', 0.6 * porta); }
    return;
  }
  // rua de manhã: ele caminha em direção à luz; plano aberto no final
  const u = t - t6[4], x = 1600 + u * 210;
  P.x = x; P.y = PE; P.walk = t * 9; const sw = Math.sin(P.walk); P.bracos(0.22 + sw * 0.28, 0.35, 0.22 - sw * 0.28, 0.35); P.olhar = [0.7, -0.1]; P.rostoX = 12; P.boca = 'sorriso'; P.lean = 0.03;
  const abre = easeInOut(clamp((u - 1.4) / 3.2));
  st.setCam(x + lerp(40, 260, abre), lerp(PE - 250, PE - 560, abre), lerp(2.2, 0.95, abre), 0);
  rua(st, t, { placas: [], pedestres: c => PEDS.slice(5, 8).forEach((Q, i) => { Q.reset(); Q.x = x + 600 + i * 900 - u * 40; Q.y = 1250; Q.s *= 0.75; Q.flip = -1; Q.walk = t * 6 + i; Q.draw(c, t); }) });
  st.mundo(c => P.draw(c, t));
  primeiroPlano(st, t, 1 - abre * 0.5);
  luzSol(st, 1.2); gradeManha(st, 0.7, [W * 0.95, 300]);
  const c = st.c; glow(c, W * 0.95, 320, 700, '#fff0c0', 0.5 + 0.2 * abre);
  for (let i = 1; i <= 4; i++) { const fx = lerp(W * 0.95, W * 0.2, i / 5), fy = lerp(320, 1500, i / 5); circle(c, fx, fy, 20 + i * 14, '#fff0c8', { stroke: null, alpha: 0.08 }); }
  st.overlay('#ffffff', win(t, t6[4] - 0.05, t6[4], t6[4], t6[4] + 0.4) * 0.6);
} }) };
