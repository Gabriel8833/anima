// "O último abraço que você não sabia que seria o último" — curta 2D vertical
import { TAU, lerp, clamp, sstep, win, easeInOut, easeOut, rng, mix } from '../../../motor/base.js';
import { glow, sparkle, circle, line, rrect, ellipse, shape, cloud, poly, limb, vgrad } from '../../../motor/desenho.js';
import { filhoA, costasFilhoA, maeA, filhoMenino } from '../../../personagens/elenco.js';
import { Q, quarto, cama, travesseiro, criadoMudo } from '../../../cenarios/quarto.js';
import { relogioParede } from '../../../cenarios/infancia.js';
import { BUS, onibus, bancoFrente, bancoAtras, CASA, casaEntrada, fotoAntiga, telaChamada, celularCama, raiosJanela, particulas } from '../../../cenarios/abraco.js';

const W = 1080, H = 1920, CC = CASA.chao;
const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.3;
const WT = (id, f) => { const [a, b] = S(id); return a + (b - a) * f; };
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), ini('6a'), ini('7a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.8, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
const triste = P => { P.exp = 'normal'; P.sobA = [-0.32, 0.32]; P.sob = [-4, -4]; };
function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 3.8 + o * 0.3, o); P.squash = Math.sin(t * 1.6 + o) * 0.012; return P; }
function anda(P, t, vel = 5, amp = 16) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
function sentado(c, P, assento, chao, t) { P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t); const s = P.s; for (const k of [-1, 1]) { limb(c, [[P.x + k * 36 * s, assento + 30 * s], [P.x + k * 40 * s, chao - 20 * s]], 26 * s, P.d.perna); ellipse(c, P.x + k * 48 * s, chao - 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 }); } P.drawArms(c, t); }
const fala = (P, t, o = 0, v = 1) => { const k = Math.sin(t * 12 * v + o) + Math.sin(t * 7.1 * v + o); P.boca = k > 0.6 ? 'aberta' : k > -0.4 ? 'meia' : 'sorriso'; };
function frio(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.5 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.32 * a; c.fillStyle = '#6a7ab0'; c.fillRect(0, 0, W, H); c.restore(); }
function quente(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.45 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
function memoria(st, a = 1) { if (a <= 0.01) return; const c = st.c, g = c.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.62); g.addColorStop(0, 'rgba(255,220,160,0)'); g.addColorStop(1, `rgba(255,210,150,${0.85 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function sepia(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.7 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.35 * a; c.fillStyle = '#d8a868'; c.fillRect(0, 0, W, H); c.restore(); }
// lágrima escorrendo pelo rosto (prog 0→1)
function lagrima(c, P, prog, side = 1, a = 1) { if (prog <= 0 || a <= 0.01) return; const [ex, ey] = P.olhoMundo(side), s = P.s * (P.d.cab || 1), x0 = ex + side * 4 * s, y0 = ey + 22 * s, y = y0 + easeOut(clamp(prog)) * 92 * s, x = x0 + side * Math.sin(prog * 3) * 6 * s;
  c.save(); c.globalAlpha *= a; line(c, [[x0, y0], [x, y]], 'rgba(170,215,255,0.7)', 4 * s); shape(c, cc => { cc.moveTo(x, y - 9 * s); cc.quadraticCurveTo(x + 6 * s, y + 2 * s, x, y + 6 * s); cc.quadraticCurveTo(x - 6 * s, y + 2 * s, x, y - 9 * s); }, '#bfe4ff', { lw: 2 }); c.restore(); }
// quarto do filho
const RX = 620, RY = Q.colchao + 140;
function quartoCena(st, t, desenha, { escuro = 0.6, celular = false } = {}) { quarto(st, t, { escuro }); st.mundo(c => { criadoMudo(c, t, { luz: 0, celular }); cama(c, t); travesseiro(c, 440, 1452); desenha(c); }); }
function pernas(c, R) { for (const s of [-1, 1]) { limb(c, [[R.x + s * 36, Q.colchao + 30], [R.x + s * 40, Q.chao - 20]], 26, R.d.perna); ellipse(c, R.x + s * 48, Q.chao - 10, 28, 14, R.d.sapato, { lw: 4 }); ellipse(c, R.x + s * 34, Q.colchao + 22, 27, 22, R.d.perna, { lw: 5 }); } R.drawArms(c, R.t || 0); }
function naCama(P, t, x = RX) { P.reset(); P.semPernas = true; P.semBracos = false; P.x = x; P.y = RY; P.piscar = pisc(t); P.squash = Math.sin(t * 1.4) * 0.015; P.ik(-1, -80, -140); P.ik(1, 80, -140); return P; }
// abraço de lado: A (filho) atrás, B (mãe) com os braços na frente
function abracoLado(c, F, M, t, aperta = 1) { M.semBracos = true; F.ik(1, 150, -210); F.ik(-1, -58, -90); F.draw(c, t); M.draw(c, t); M.semBracos = false; M.ik(-1, -150 - 10 * aperta, -200 + Math.sin(t * 2) * 4, true); M.ik(1, -105, -150); M.frente = [true, true]; M.drawArms(c, t); }
// abraço visto pelas costas dele: o rosto dela no ombro, as mãos dela nas costas
function abracoCostas(c, F, M, t, { olhosM = 'fechado', apertoMao = 1 } = {}) {
  M.exp = olhosM; M.boca = 'sorriso'; M.headTilt = 0.12; M.semBracos = true; M.draw(c, t); M.semBracos = false;
  F.semBracos = true; F.mochila = 0; F.draw(c, t); F.semBracos = false; costasFilhoA(c, F);
  const [bx, by] = F.toWorld(0, -150); rrect(c, bx - 62 * F.s, by - 50 * F.s, 124 * F.s, 130 * F.s, 24, '#1c1c22', { lw: 5 }); rrect(c, bx - 40 * F.s, by + 10 * F.s, 80 * F.s, 44 * F.s, 10, '#2a2a32', { lw: 3 });
  for (const [lx, ly, s] of [[-52, -226, -1], [46, -206, 1]]) { const p = Math.sin(t * 2.2 + s) * 3 * apertoMao; const [x, y] = F.toWorld(lx, ly + p); ellipse(c, x, y, 26 * F.s, 20 * F.s, M.d.pele, { lw: 4 }, s * 0.3); for (let k = 0; k < 3; k++) line(c, [[x - 14 * F.s + k * 12 * F.s, y - 14 * F.s], [x - 12 * F.s + k * 12 * F.s, y - 30 * F.s]], '#2b1f2a', 3); }
}
// fachada da casa vista da rua
function casaFora(st, t, { abre = 1 } = {}) {
  st.camada(0.2, c => { vgrad(c, -1600, -800, 4400, 2600, [[0, '#8cc4ec'], [1, '#fbe8c8']]); glow(c, 900, 300, 400, '#fff4d0', 0.7); for (let i = 0; i < 4; i++) cloud(c, ((i * 560 + t * 12) % 2600) - 700, 200 + (i % 2) * 140, 80, 'rgba(255,255,255,0.9)', { seed: i + 1 }); });
  st.mundo(c => {
    rrect(c, 80, 760, 960, 900, 6, '#f2d48a', { lw: 6 }); poly(c, [[40, 790], [560, 470], [1080, 790]], '#c8604a', { lw: 6 });
    rrect(c, 160, 960, 260, 240, 6, '#fff6e6', { lw: 6 }); vgrad(c, 172, 972, 236, 216, [[0, '#ffe4a8'], [1, '#f4c070']]); line(c, [[290, 972], [290, 1188]], '#fff6e6', 8);
    rrect(c, 580, 1080, 260, 560, 6, '#f6ece0', { lw: 6 }); vgrad(c, 596, 1096, 228, 544, [[0, '#ffd890'], [1, '#e8a860']]);   // porta aberta: interior quente
    const fw = 228 * Math.cos(clamp(abre) * 1.35); rrect(c, 596, 1096, fw, 544, 4, '#8a5a3a', { lw: 5 });
    rrect(c, 540, 1640, 340, 40, 4, '#c8b8a8', { lw: 5 });
    for (const x of [140, 960]) { rrect(c, x - 50, 1560, 100, 90, 10, '#c8704a', { lw: 4 }); for (let k = 0; k < 5; k++) circle(c, x - 40 + k * 20, 1540 - (k % 2) * 20, 28, '#4a9a5a', { lw: 3 }); }
    vgrad(c, -1600, 1680, 4400, 800, [[0, '#c8c0b0'], [1, '#a8a090']]); rrect(c, -1600, 1880, 4400, 30, 0, '#8a8478', { lw: 4 });
  });
}

// ================= 1. A PERGUNTA (ônibus) =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const F = filhoA();
    return { desenhar(t) {
      pose(F, 700, 0, t); F.olhar = [-0.85, -0.15]; F.palp = 0.3 + 0.1 * Math.sin(t * 0.8); F.boca = 'reta'; F.headTilt = -0.06; F.ik(-1, -70, -140); F.ik(1, 70, -140); F.piscar = pisc(t, 4.6);
      const bob = Math.sin(t * 7) * 3 + Math.sin(t * 2.3) * 4;
      F.y = 0; const tmp = F; tmp.semPernas = true; tmp.y = BUS.assento + 140 + bob;
      const [hx, hy] = F.cabeca(), k = ease(t, 0.2, B[1]);
      st.setCam(lerp(600, hx - 40, k), lerp(1240, hy + 40, k), lerp(1.45, 4.2, k), Math.sin(t * 1.3) * 0.006);
      onibus(st, t, { frio: 0.35 });
      st.mundo(c => { bancoAtras(c, 700, BUS.assento + 120); sentado(c, F, BUS.assento + bob, BUS.chao, t); bancoFrente(c, 700, BUS.assento + 60); });
      // luzes da rua passando pelo rosto
      const c = st.c; c.save(); c.globalCompositeOperation = 'lighter'; const q = (t * 0.9) % 1; c.globalAlpha = 0.12 * Math.sin(q * Math.PI); c.fillStyle = '#fff2d0'; c.beginPath(); c.moveTo(W * (1.2 - q * 1.6), 0); c.lineTo(W * (1.5 - q * 1.6), 0); c.lineTo(W * (0.9 - q * 1.6), H); c.lineTo(W * (0.6 - q * 1.6), H); c.fill(); c.restore();
      frio(st, 0.35);
    } };
  },
};

// ================= 2. A DESPEDIDA (pressa) =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const F = filhoA(), M = maeA(), [a0] = S('2a'), [b0, b1] = S('2b'), tMochila = a0 + 0.2, tRelogio = a0 + 1.4, tMae = b0 - 0.1, tVolta = b0 + 2.0, tAnda = b1 - 0.6;
    const mae = (u, t) => { pose(M, 860, CC, t, 2); M.olhar = [-1, 0]; M.boca = 'sorriso'; M.headTilt = -0.06; M.ik(-1, -70, -120); M.ik(1, 58, -86); return M; };
    return { desenhar(t) { tomadas(t, [
      // põe a mochila e olha o relógio, com pressa
      [B[1], u => { pose(F, 400, CC, t); F.mochila = t > tMochila + 0.6 ? 1 : 0; F.olhar = [0.2, 0.3]; F.boca = 'reta';
        if (t < tMochila + 0.7) { const q = clamp((t - tMochila) / 0.7); F.ik(1, 70, lerp(-90, -250, q)); F.ik(-1, -70, lerp(-90, -250, q)); F.headTilt = 0.05; }
        else if (t > tRelogio) { F.ik(-1, -20, -210); F.ik(1, 58, -86); F.olhar = [-0.5, 0.8]; triste(F); F.sobA = [-0.2, 0.2]; F.headY = 6; }
        else baixo(F);
        mae(u, t); M.ik(-1, -60, -130); M.ik(1, -10, -150);
        st.setCam(lerp(660, 620, ease(u, 0, 2.5)), 1340, lerp(1.55, 1.85, ease(u, 0, 2.5)));
        casaEntrada(st, t); st.mundo(c => { M.draw(c, t); F.draw(c, t); if (t > tRelogio) { const [wx, wy] = F.mao(-1); circle(c, wx, wy - 4, 12, '#e8e0d0', { lw: 3 }); line(c, [[wx, wy - 4], [wx + Math.cos(t * 6) * 8, wy - 4 + Math.sin(t * 6) * 8]], '#2b1f2a', 2); } });
        quente(st, 0.35); }],
      // a mãe pede um abraço
      [tMae, u => { mae(u, t); const ab = ease(u, 0.4, 1.2); M.ik(-1, lerp(-70, -165, ab), lerp(-120, -230, ab)); M.ik(1, lerp(58, 165, ab), lerp(-86, -230, ab)); M.headTilt = -0.1; M.palp = 0.1; if (u > 0.2 && u < 1.6) fala(M, t, 1, 0.8);
        const [hx, hy] = M.cabeca(); st.setCam(hx - 30, hy + 200, lerp(3.4, 3.9, ease(u, 0, 2))); casaEntrada(st, t); st.mundo(c => M.draw(c, t)); quente(st, 0.45); }],
      // ele olha o relógio de novo, suspira... e vai até ela
      [tVolta, u => { pose(F, lerp(400, 560, ease(t, tAnda, tAnda + 0.7)), CC, t); F.mochila = 1; F.olhar = [0.9, 0]; mae(u, t); M.ik(-1, -165, -230); M.ik(1, 165, -230);
        if (t < tAnda) { F.ik(-1, -20, -210); F.ik(1, 58, -86); F.olhar = u < 0.7 ? [-0.5, 0.8] : [0.9, 0]; F.boca = u < 0.7 ? 'reta' : 'sorriso'; F.palp = u < 0.7 ? 0.35 : 0.1; F.squash = -0.03 * win(u, 0.2, 0.4, 0.5, 0.7); }
        else { anda(F, t, 5); F.boca = 'sorriso'; }
        st.setCam(680, 1330, 1.7); casaEntrada(st, t); st.mundo(c => { M.draw(c, t); F.draw(c, t); }); quente(st, 0.45); }],
    ]); } };
  },
};

// ================= 3. O ÚLTIMO ABRAÇO =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const F = filhoA(), M = maeA(), [a0] = S('3a'), [b0, b1] = S('3b'), [c0] = S('3c'), tCostas = a0 + 2.0, tSolta = b0 + 0.5, tMae = c0 - 0.15;
    return { desenhar(t) { tomadas(t, [
      // ele sorri e abraça a mãe (a câmera gira devagar)
      [B[2], u => { const j = ease(u, 0.3, 1.1); pose(F, lerp(560, 650, j), CC, t); F.mochila = 1; F.olhar = [1, -0.1]; F.boca = 'sorriso'; F.exp = j > 0.8 ? 'fechado' : 'normal'; F.lean = 0.06 * j;
        pose(M, 790, CC, t, 2); M.olhar = [-1, -0.1]; M.exp = j > 0.7 ? 'fechado' : 'normal'; M.boca = 'sorriso'; M.lean = -0.14 * j; M.headTilt = -0.1;
        st.setCam(lerp(700, 730, ease(u, 0, 2.3)), 1260, lerp(2.0, 2.35, ease(u, 0, 2.3)), lerp(-0.035, 0.02, ease(u, 0, 2.3)));
        casaEntrada(st, t); st.mundo(c => { if (j < 0.6) { M.ik(-1, -165, -230); M.ik(1, 165, -230); baixo(F); M.draw(c, t); F.draw(c, t); } else abracoLado(c, F, M, t); particulas(c, 400, 900, 700, 600, t, 0.6); }); quente(st, 0.75); }],
      // pelas costas: as mãos dela segurando ele com carinho
      [tCostas, u => { pose(M, 640, CC, t, 2); M.s = 0.97; pose(F, 540, CC + 20, t); F.s = 1.04;
        const [fx, fy] = F.cabeca(); st.setCam(lerp(fx + 20, fx + 70, ease(u, 0, 2)), fy + 170, lerp(3.0, 3.4, ease(u, 0, 2)), lerp(0.03, -0.02, ease(u, 0, 2)));
        casaEntrada(st, t); st.mundo(c => { abracoCostas(c, F, M, t); particulas(c, 300, 800, 700, 600, t, 0.7); }); quente(st, 0.85); }],
      // "Depois a gente se vê, mãe."
      [tSolta, u => { pose(F, 560, CC, t); F.mochila = 1; F.olhar = [0.9, -0.05]; F.ik(1, 150, -180); F.ik(-1, -58, -88); F.headTilt = 0.05; if (t > b0 + 0.6 && t < b1) fala(F, t, 0, 0.9); else F.boca = 'sorriso';
        pose(M, 770, CC, t, 2); M.olhar = [-1, -0.1]; M.boca = 'sorriso'; M.ik(-1, -130, -190); M.ik(1, 58, -86);
        const [hx, hy] = F.cabeca(); st.setCam(hx + 90, hy + 150, lerp(3.4, 3.8, ease(u, 0, 2)), 0.01); casaEntrada(st, t); st.mundo(c => { M.draw(c, t); F.draw(c, t); }); quente(st, 0.75); }],
      // ela responde com um sorriso
      [tMae, u => { pose(M, 780, CC, t, 2); M.olhar = [-0.7, -0.1]; M.boca = 'sorriso'; M.exp = 'normal'; M.palp = lerp(0, 0.25, ease(u, 0.3, 1)); M.headTilt = -0.08 - 0.04 * ease(u, 0, 1.5); M.blush = 0.35; M.ik(-1, -58, -86); M.ik(1, 58, -86);
        const [hx, hy] = M.cabeca(); st.setCam(hx - 20, hy + 40, lerp(5.2, 5.8, ease(u, 0, 2))); casaEntrada(st, t); st.mundo(c => { M.draw(c, t); glow(c, hx - 160, hy - 120, 260, '#ffd890', 0.35); particulas(c, hx - 300, hy - 300, 600, 600, t, 0.6); }); quente(st, 0.9); memoria(st, 0.25); }],
    ]); } };
  },
};

// ================= 4. A SAÍDA (a porta se fecha) =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const F = filhoA(), M = maeA(), [a0, a1] = S('4a'), tFora = a0 + 2.4, tPorta = a0 + 4.6;
    return { desenhar(t) { tomadas(t, [
      // ele vai até a porta e sai; ela acena
      [B[3], u => { const abre = ease(u, 0.6, 1.3), x = mov(u, 0, 2.0, 600, 900);
        pose(F, x, CC, t); F.mochila = 1; F.olhar = [1, 0]; F.boca = 'sorriso'; if (u < 2.0) anda(F, t, 5); else baixo(F); F.alpha = 1 - sstep(1.7, 2.3, u); F.s = lerp(1, 0.9, ease(u, 1.5, 2.3));
        pose(M, mov(u, 0.3, 1.6, 800, 640), CC, t, 2); M.olhar = [1, -0.05]; M.boca = 'sorriso'; M.ik(-1, -58, -86); M.ik(1, 150 + Math.sin(t * 9) * 30, -410); if (u < 1.6) anda(M, t, 4);
        st.setCam(740, 1300, 1.5); casaEntrada(st, t, { abre }); st.mundo(c => { F.draw(c, t); M.draw(c, t); }); quente(st, 0.5); }],
      // lá fora: ela acena da porta, ele responde rápido sem olhar
      [tFora, u => { pose(M, 710, 1645, t, 2); M.s = 0.8; M.olhar = [-0.6, 0]; M.boca = 'sorriso'; M.ik(-1, -58, -86); M.ik(1, 140 + Math.sin(t * 8) * 30, -400);
        pose(F, mov(u, 0, 2.4, 620, 220), 1800, t); F.mochila = 1; anda(F, t, 5.5); F.olhar = [-0.6, 0.6]; F.boca = 'reta'; if (u > 0.7 && u < 1.2) { F.ik(1, 120, -390); } F.ik(-1, -30, -170); F.maoE = (c) => { rrect(c, -14, -50, 28, 50, 5, '#16161c', { lw: 3 }); };
        st.setCam(lerp(560, 480, ease(u, 0, 2.4)), 1340, 1.25); casaFora(st, t, { abre: 1 }); st.mundo(c => { M.draw(c, t); F.draw(c, t); }); quente(st, 0.3); }],
      // dentro: a porta se fecha lentamente
      [tPorta, u => { const abre = 1 - ease(u, 0.2, 1.9), fria = sstep(1.0, 2.2, u);
        pose(M, 760, CC, t, 2); M.olhar = [0.9, 0]; M.boca = u < 0.8 ? 'sorriso' : 'reta'; M.palp = lerp(0, 0.3, ease(u, 0.8, 1.8)); M.ik(1, lerp(150, 100, ease(u, 0, 1)), lerp(-300, -180, ease(u, 0, 1))); M.ik(-1, -58, -86); M.headTilt = 0.06;
        const [hx, hy] = M.cabeca(); st.setCam(lerp(840, hx + 60, ease(u, 0, 2)), lerp(1300, hy + 180, ease(u, 0, 2)), lerp(1.7, 2.3, ease(u, 0, 2.2)));
        casaEntrada(st, t, { abre, luz: 1 - fria }); st.mundo(c => M.draw(c, t)); quente(st, 0.5 * (1 - fria)); frio(st, fria * 0.6); }],
    ]); } };
  },
};

// ================= 5. A LIGAÇÃO =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const F = filhoA(), [a0, a1] = S('5a'), [b0, b1] = S('5b'), tToca = a0 + 0.3, tPega = a0 + 1.4, tTela = tToca + 0.25, tVolta = tToca + 1.0;
    return { desenhar(t) {
      const ouvido = t > tPega + 0.5, choque = sstep(a1 + 0.1, a1 + 0.5, t), tristeza = sstep(b0 + 0.3, b1 + 0.2, t), baixa = ease(t, b0 + 0.4, b1 + 0.4);
      if (t > tTela && t < tVolta) { st.setCam(540, 960, 1); quartoCena(st, t, () => {}, { escuro: 0.8 }); st.overlay('#0a0e1a', 0.55); telaChamada(st.c, W / 2, H / 2, 1.1, t); frio(st, 0.6); return; }
      naCama(F, t); F.olhar = [0.2, 0.6]; F.palp = 0.3; F.boca = 'reta';
      if (t < tPega) { F.ik(-1, -80, -140); F.ik(1, 80, -140); if (t > tToca) F.olhar = [0.8, 0.9]; }
      else if (!ouvido) { F.ik(1, lerp(150, 64, clamp((t - tPega) / 0.5)), lerp(-60, -285, clamp((t - tPega) / 0.5))); F.olhar = [0.5, 0.2]; }
      else { F.ik(1, lerp(64, 110, baixa), lerp(-285, -110, baixa)); F.ik(-1, -80, -140);
        F.exp = 'normal'; F.olhar = [0.4 - choque * 0.4, lerp(0, 0.5, baixa)]; F.sob = [-6, 2]; F.sobA = [0, 0.15]; F.headTilt = 0.1 * (1 - choque);
        if (choque > 0.2) { F.olhoTam = lerp(0.88, 1.15, choque) - tristeza * 0.15; F.pupila = lerp(1, 0.6, choque); F.boca = 'o'; F.sob = [-10, -10]; F.sobA = [0, 0]; F.piscar = 0; }
        if (tristeza > 0.3) { triste(F); F.boca = 'triste'; F.mareja = tristeza; F.headY = 10 * baixa; F.palp = 0.3 * tristeza; } }
      F.maoD = t > tPega ? (c) => { rrect(c, -16, -56, 32, 60, 6, '#16161c', { lw: 3 }); } : null; F.frente = [false, true];
      const [hx, hy] = F.cabeca(), z = t < tPega ? lerp(1.5, 1.7, ease(t, B[4], tPega)) : lerp(3.2, 6.0, ease(t, tPega, B[5]));
      st.setCam(t < tPega ? 640 : hx, t < tPega ? 1290 : hy + lerp(110, 50, ease(t, tPega, B[5])), z);
      quartoCena(st, t, c => { if (t < tPega) celularCama(c, RX + 190, Q.colchao + 10, t, t > tToca ? 1 : 0); F.draw(c, t); pernas(c, F); }, { escuro: 0.75 });
      frio(st, 0.65 + 0.3 * tristeza); st.vignette(0.3 * tristeza);
    } };
  },
};

// ================= 6. A LEMBRANÇA =================
export const c6 = {
  inicio: B[5], fim: B[6],
  criar(st) {
    const F = filhoA(), M = maeA(), Mj = maeA(true), Fk = filhoMenino(), Fm = filhoA(), Mm = maeA(), [a0, a1] = S('6a'), [b0] = S('6b'), [c0] = S('6c'), [d0, d1] = S('6d'), [e0, e1] = S('6e');
    const tPega = a0 + 0.6, tRosto = a0 + 2.3, tFoto = b0 - 0.05, tMem = b0 + 1.6, tVoltar = d0 - 0.1, tRelogio = e0 - 0.15;
    const foto = (s) => (c) => fotoAntiga(c, 0, -30, s, 0, Mj, Fk, { rot: -0.1 });
    return { desenhar(t) { tomadas(t, [
      // ele pega uma fotografia antiga na gaveta
      [B[5], u => { naCama(F, t); triste(F); F.mareja = 0.6; F.boca = 'triste'; const q = ease(u, 0.6, 1.6);
        F.ik(-1, lerp(-80, -220, win(u, 0.3, 0.9, 1.4, 2)), lerp(-140, -100, q)); F.ik(1, 50, -190); F.olhar = [lerp(-0.8, 0.1, q), 0.7]; F.headY = 6;
        if (u > 1.4) { F.maoE = foto(0.22); F.ik(-1, -24, -100); F.frente = [true, false]; }
        st.setCam(560, 1300, lerp(1.7, 2.0, ease(u, 0, 2.5))); quartoCena(st, t, c => { F.draw(c, t); pernas(c, F); }, { escuro: 0.8 }); frio(st, 0.75); }],
      // os olhos ficam marejados
      [tRosto, u => { naCama(F, t); triste(F); F.mareja = lerp(0.6, 1, ease(u, 0, 2)); F.boca = 'triste'; F.olhar = [0, 0.75]; F.headY = 10; F.maoE = foto(0.22); F.ik(-1, -24, -100); F.frente = [true, false]; F.ik(1, 40, -110);
        const [hx, hy] = F.cabeca(); st.setCam(hx, hy + 110, lerp(3.8, 4.4, ease(u, 0, 2.5))); quartoCena(st, t, c => { F.draw(c, t); }, { escuro: 0.8 }); frio(st, 0.75); }],
      // a câmera entra na fotografia...
      [tFoto, u => { st.setCam(540, 960, 1); quartoCena(st, t, () => {}, { escuro: 0.9 }); st.overlay('#0a0e1a', 0.6); const z = lerp(2.4, 5.5, easeInOut(clamp(u / 1.8)));
        st.camada(0, c => { fotoAntiga(c, W / 2 + Math.sin(t * 2) * 3, H / 2 + 120, z * 0.5, t, Mj, Fk, { sepia: lerp(0.45, 0.1, ease(u, 0.8, 1.7)) }); for (const s of [-1, 1]) ellipse(c, W / 2 + s * 200 * z * 0.5, H / 2 + 220 * z * 0.5, 50 * z * 0.5, 70 * z * 0.5, F.d.pele, { lw: 5 }); });
        st.overlay('#fff0d0', sstep(1.1, 1.65, u)); }],
      // a lembrança: o abraço, agora mais demorado... e o "eu te amo" que não foi dito
      [tMem, u => { pose(Fm, 650, CC, t); Fm.mochila = 1; Fm.exp = 'fechado'; Fm.boca = 'sorriso'; Fm.lean = 0.06; pose(Mm, 790, CC, t, 2); Mm.exp = 'fechado'; Mm.boca = 'sorriso'; Mm.lean = -0.14; Mm.headTilt = -0.1;
        if (t > c0 + 0.4 && t < c0 + 2.2) { Fm.boca = Math.sin(t * 6) > 0 ? 'meia' : 'sorriso'; Mm.blush = 0.5; }
        st.setCam(lerp(700, 740, ease(u, 0, 5)), lerp(1250, 1220, ease(u, 0, 5)), lerp(2.3, 2.8, ease(u, 0, 5)), lerp(-0.04, 0.03, ease(u, 0, 5)));
        casaEntrada(st, t * 0.4); st.mundo(c => { abracoLado(c, Fm, Mm, t * 0.5, 1.4); particulas(c, 350, 800, 800, 700, t, 1); if (t > c0 + 1.2) { const [hx, hy] = Mm.cabeca(); for (let k = 0; k < 5; k++) sparkle(c, hx + Math.cos(k * 1.3 + t) * 140, hy - 100 + Math.sin(k * 2 + t) * 80, 10, '#fff2c0', ease(t, c0 + 1.2, c0 + 2)); } });
        quente(st, 1); memoria(st, 0.6); st.overlay('#fff0d0', 1 - sstep(0, 0.5, u)); }],
      // queria voltar: ele estende a mão para a lembrança, que se afasta
      [tVoltar, u => { naCama(F, t); triste(F); F.mareja = 1; F.boca = 'triste'; F.lean = -0.05 * ease(u, 0, 1.5); F.ik(-1, lerp(-90, -170, ease(u, 0.2, 1.4)), lerp(-150, -340, ease(u, 0.2, 1.4))); F.ik(1, 60, -170); F.olhar = [-0.7, -0.6];
        const [hx, hy] = F.cabeca(), mx = hx - 190 - u * 30, my = hy - 230 - u * 40, r = lerp(160, 90, ease(u, 0.6, 3.2)), a = 1 - sstep(2.6, 3.4, u);
        st.setCam(hx - 120, hy - 60, 2.1); quartoCena(st, t, c => { F.draw(c, t); pernas(c, F);
          if (a > 0.01) { c.save(); c.globalAlpha = a; glow(c, mx, my, r * 2.2, '#ffd890', 0.7); c.beginPath(); c.ellipse(mx, my, r, r * 1.25, 0, 0, TAU); c.save(); c.clip(); vgrad(c, mx - r, my - r * 1.3, 2 * r, 2.6 * r, [[0, '#ffe0b0'], [1, '#e8a870']]); c.translate(mx, my + r * 0.9); c.scale(r / 260, r / 260); pose(Mm, 70, 0, t, 2); Mm.exp = 'fechado'; Mm.boca = 'sorriso'; Mm.lean = -0.14; Mm.headTilt = -0.1; pose(Fm, -70, 0, t); Fm.mochila = 1; Fm.exp = 'fechado'; Fm.boca = 'sorriso'; Fm.lean = 0.06; abracoLado(c, Fm, Mm, t * 0.5); c.restore(); shape(c, cc => cc.ellipse(mx, my, r, r * 1.25, 0, 0, TAU), null, { stroke: '#fff0c8', lw: 6 }); particulas(c, mx - r, my - r, 2 * r, 2 * r, t, a); c.restore(); } }, { escuro: 0.85 });
        frio(st, 0.7); }],
      // mas o tempo não volta
      [tRelogio, u => { st.setCam(540, 960, 1); st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#2a3450'], [1, '#141a30']]); const s = lerp(4.6, 4.1, ease(u, 0, 2)); c.save(); c.translate(W / 2, H / 2); c.scale(s, s); relogioParede(c, 0, 0, 10, 20 + (t - tRelogio) * 0.8, 90); const ang = -Math.PI / 2 + Math.floor((t - tRelogio) * 1) * TAU / 60; line(c, [[0, 0], [Math.cos(ang) * 70, Math.sin(ang) * 70]], '#c8302a', 2.5); c.restore(); particulas(c, 0, 0, W, H, t, 0.5 * (1 - sstep(0.5, 2, u)), '#ffe0a0', 20); });
        frio(st, 0.6); st.vignette(0.5); }],
    ]); } };
  },
};

// ================= 7. FINAL =================
export const c7 = {
  inicio: B[6], fim: B[7],
  criar(st) {
    const F = filhoA(), Mj = maeA(true), Fk = filhoMenino(), Fm = filhoA(), Mm = maeA(), [a0, a1] = S('7a'), [b0] = S('7b'), [c0] = S('7c'), [d0] = S('7d'), tCongela = WT('7a', 0.5), tFinal = b0 - 0.3;
    const peito = (P) => { P.ik(-1, -24, -128); P.ik(1, 30, -138); P.maoE = (c) => fotoAntiga(c, 24, -30, 0.2, 0, Mj, Fk, { rot: 0.05 }); P.frente = [true, true]; };
    return { desenhar(t) { tomadas(t, [
      // a foto contra o peito, uma lágrima escorre
      [B[6], u => { naCama(F, t); triste(F); peito(F); F.exp = u > 0.6 ? 'fechado' : 'normal'; F.boca = 'triste'; F.mareja = 1; F.headY = 8; F.headTilt = -0.06; F.olhar = [0, 0.6];
        const [hx, hy] = F.cabeca(); st.setCam(hx, hy + 110, lerp(3.6, 4.6, ease(u, 0, 4.5))); quartoCena(st, t, c => { F.draw(c, t); lagrima(c, F, (u - 1.0) / 3.2, 1); lagrima(c, F, (u - 2.6) / 3, -1, 0.8); }, { escuro: 0.8 }); frio(st, 0.65); }],
      // o abraço vira lembrança: congela, perde a cor, vira fotografia
      [tCongela, u => { const T = tFinal - tCongela, cong = ease(u, 0.3, 2.6), foto = ease(u, 1.8, T - 0.3), tt = lerp(t * 0.5, tCongela * 0.5 + 0.6, cong);
        st.setCam(540, 960, 1); st.camada(0, c => { vgrad(c, 0, 0, W, H, [[0, '#1a2034'], [1, '#0e1220']]); });
        const s = lerp(1, 0.5, foto), c = st.c; c.save(); c.translate(W / 2, H / 2); c.rotate(-0.04 * foto); c.scale(s, s); c.translate(-W / 2, -H / 2);
        if (foto > 0.01) { c.save(); c.globalAlpha = foto; c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 40; rrect(c, -50, -50, W + 100, H + 260, 8, '#f6f0e2', { stroke: '#2b1f2a', lw: 6 / s }); c.restore(); }
        c.beginPath(); c.rect(0, 0, W, H); c.clip();
        st.setCam(720, 1230, 2.5); casaEntrada(st, tt);
        st.mundo(cc => { pose(Fm, 650, CC, tt); Fm.mochila = 1; Fm.exp = 'fechado'; Fm.boca = 'sorriso'; Fm.lean = 0.06; pose(Mm, 790, CC, tt, 2); Mm.exp = 'fechado'; Mm.boca = 'sorriso'; Mm.lean = -0.14; Mm.headTilt = -0.1; Fm.piscar = 0; Mm.piscar = 0; abracoLado(cc, Fm, Mm, tt); particulas(cc, 350, 800, 800, 700, tt, 1 - cong); });
        quente(st, 1 - cong * 0.6); memoria(st, 0.5 * (1 - cong)); sepia(st, cong);
        c.restore(); st.vignette(0.4); }],
      // a luz da janela entra; a câmera se afasta devagar
      [tFinal, u => { naCama(F, t); triste(F); peito(F); F.exp = 'fechado'; F.boca = 'triste'; F.headY = 8; F.headTilt = -0.06; F.squash = Math.sin(t * 1.1) * 0.02;
        const k = ease(t, tFinal, tempos.duracao - 1), luz = sstep(tFinal, c0 + 1, t);
        st.setCam(lerp(RX, 560, k), lerp(1260, 1150, k), lerp(2.3, 0.95, k));
        quartoCena(st, t, c => { glow(c, 620, 780, 700, '#dfe6ff', 0.35 * luz); F.draw(c, t); pernas(c, F); lagrima(c, F, 1, 1, 0.8); particulas(c, 300, 500, 800, 1200, t, 0.6 * luz, '#ffe8b0'); }, { escuro: lerp(0.8, 0.45, luz) });
        frio(st, lerp(0.6, 0.25, luz)); quente(st, 0.2 * luz); const k2 = st.cam; raiosJanela(st, (620 - k2.x) * k2.zoom + 540 - 150, (500 - k2.y) * k2.zoom + 960, luz, '#e8eeff'); }],
    ]); } };
  },
};
