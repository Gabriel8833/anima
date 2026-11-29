// "A estranha sensação de visitar um lugar da infância" — curta 2D vertical
import { lerp, clamp, sstep, win, easeInOut, rng } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, limb, sparkle } from '../../../motor/desenho.js';
import { lucas, lucasCrianca, costasLucas, crianca, velha } from '../../../personagens/elenco.js';
import { GY, W, H, ruaLado, ruaPersp, escola, casaParente, praca, balanco, BAL, memoria, neutro, quente, poeiraLuz, pipa } from '../../../cenarios/lugar.js';
import { cachorro, bicicleta } from '../../../cenarios/rua.js';

const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.3;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), ini('6a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.6, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
function pose(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisc(t, 3.6 + o * 0.3, o); P.squash = Math.sin(t * 1.8 + o) * 0.012; return P; }
function anda(P, t, vel = 6.5, amp = 22) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function sentado(c, P, assento, t, balanca = 0) { P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t); const s = P.s; for (const k of [-1, 1]) { const sw = Math.sin(t * 2.2 + k * 1.3) * 18 * balanca; const pe = [P.x + k * 40 * s + sw, assento + 290 * s]; limb(c, [[P.x + k * 36 * s, assento + 30 * s], pe], 26 * s, P.d.perna); ellipse(c, pe[0] + k * 8 * s, pe[1] + 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 }); } P.drawArms(c, t); }
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
const CH = GY + 60;   // altura dos pés na calçada
const RUA = GY + 270; // altura dos pés no meio da rua

// crianças jogando bola (a = transparência, tt = tempo da brincadeira — permite câmera lenta)
function brincadeira(c, kids, tt, a = 1, x0 = 0) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha = a;
  const xs = [80, 380, 700, 1000].map(x => x + x0), fase = (tt * 0.55) % 1, de = Math.floor(tt * 0.55) % 3, para = (de + 1) % 3;
  kids.forEach((K, i) => {
    const corre = Math.sin(tt * 1.3 + i * 2) * 60; pose(K, xs[i] + corre, RUA + (i % 2) * 40, tt, i);
    if (i === 3) { K.ik(-1, -60, -90); K.ik(1, 120, -380 + Math.sin(tt * 3) * 20); K.olhar = [-0.5, -1]; K.boca = 'sorriso'; K.exp = 'feliz'; }
    else { anda(K, tt + i, 9, 26); K.jump = Math.abs(Math.sin(tt * 4.5 + i)) * 16; K.exp = Math.sin(tt * 1.7 + i) > 0 ? 'feliz' : 'normal'; K.boca = Math.sin(tt * 2.1 + i) > 0.2 ? 'aberta' : 'sorriso'; K.olhar = [(i === de ? 1 : -1) * 0.8, -0.2]; }
    K.draw(c, tt);
  });
  // bola em arco entre as crianças
  const pa = kids[de], pb = kids[para], bx = lerp(pa.x, pb.x, fase), by = lerp(pa.y, pb.y, fase) - 20 - Math.sin(fase * Math.PI) * 260;
  ellipse(c, bx, lerp(pa.y, pb.y, fase) + 6, 26, 7, 'rgba(0,0,0,0.2)', { stroke: null });
  c.save(); c.translate(bx, by); c.rotate(tt * 6); circle(c, 0, 0, 26, '#f6f2ea', { lw: 4 }); for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2; circle(c, Math.cos(an) * 14, Math.sin(an) * 14, 6, '#2b1f2a', { stroke: null }); } c.restore();
  c.restore();
}
const KIDS = () => [crianca(1), crianca(3), crianca(4), crianca(6)];

// ================= 1. O RETORNO =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const L = lucas(), m = 3.5;
    return { desenhar(t) { tomadas(t, [
      [0, u => { st.setCam(540, 960, 1);
        ruaPersp(st.c, t, u * 1.35, 0);
        st.camada(0, c => { pose(L, 540, 1830, t); L.s = 1.55; anda(L, t, 6, 18); L.headTilt = win(u, 1.6, 2.0, 2.4, 2.8) * 0.12 - win(u, 2.6, 3.0, 3.2, 3.5) * 0.12; L.draw(c, t); costasLucas(c, L); });
        neutro(st, 0.6); }],
      [m, u => { pose(L, 540, CH, t); baixo(L); const k = ease(u, 0.2, B[1] - m); L.olhar = u < 0.8 ? [-0.9, 0] : u < 1.5 ? [0.9, 0] : [0.2, -0.8]; L.exp = 'normal'; L.boca = u > 1.5 ? 'o' : 'reta'; L.headY = u > 1.5 ? -4 : 0; L.vento = 0.5;
        const [hx, hy] = L.cabeca(); st.setCam(hx, lerp(hy + 160, hy + 50, k), lerp(2.6, 3.8, k));
        ruaLado(st, t, { p: 0 }); st.mundo(c => L.draw(c, t)); neutro(st, 0.6); }],
    ]); } };
  },
};

// ================= 2. AS MEMÓRIAS =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const K = KIDS(), V = velha(), esc = [crianca(2), crianca(5), crianca(7)], d = (B[2] - B[1]) / 3, t1 = B[1] + d, t2 = B[1] + 2 * d;
    return { desenhar(t) { tomadas(t, [
      [B[1], u => { st.setCam(lerp(400, 700, u / d), 1500, 1.15); ruaLado(st, t, { p: 1, criancas: c => brincadeira(c, K, t, 1) }); }],
      [t1, u => { st.setCam(lerp(380, 700, u / d), 1260, 1.0); escola(st, t); st.mundo(c => esc.forEach((P, i) => { const x = lerp(-100 + i * 170, 1200 + i * 170, (u + i * 0.3) / 3); pose(P, x, GY + 120, t, i); anda(P, t + i, 9, 26); P.exp = 'feliz'; P.boca = 'aberta'; P.olhar = [1, 0]; P.draw(c, t); })); }],
      [t2, u => { st.setCam(lerp(420, 640, u / (B[2] - t2)), 1250, lerp(1.0, 1.15, u / (B[2] - t2))); casaParente(st, t); st.mundo(c => { pose(V, 300, GY - 40, t); V.ik(-1, -58, -86); V.ik(1, 130, -380 + Math.sin(t * 8) * 22); V.exp = 'feliz'; V.boca = 'sorriso'; V.draw(c, t); }); }],
    ]);
      memoria(st, 1); poeiraLuz(st.c, t, 0.8);
      for (const a of [t1, t2]) st.overlay('#fff4dc', win(t, a - 0.25, a, a, a + 0.3) * 0.75);
      st.overlay('#fff4dc', (1 - sstep(B[1], B[1] + 0.5, t)) * 0.8);
    } };
  },
};

// ================= 3. TUDO PARECE MENOR =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const L = lucas(), K = lucasCrianca(), [b0] = S('3b'), [, c1f] = S('3c'), tA = b0 - 0.2, tTroca = S('3c')[0] - 0.1, tC = c1f + 0.1;
    return { desenhar(t) { tomadas(t, [
      // olha ao redor, tudo diferente
      [B[2], u => { const x = mov(u, 0, tA - B[2], 380, 640); pose(L, x, CH, t); if (u < tA - B[2] - 0.8) anda(L, t, 4.5, 14); else baixo(L); L.olhar = [Math.sin(u * 1.4) * 0.9, -0.2]; L.boca = 'reta'; L.exp = 'normal';
        st.setCam(x + 60, 1300, 1.45); ruaLado(st, t, { p: 0 }); st.mundo(c => L.draw(c, t)); neutro(st, 0.6); }],
      // a criança corre por uma rua enorme...
      [tA, u => { const x = mov(u, 0, tTroca - tA, -150, 900); st.setCam(x + 120, GY - 60, 1.3); ruaLado(st, t, { p: 1, esc: 1.6 });
        st.mundo(c => { pose(K, x, CH, t); anda(K, t, 11, 30); K.lean = 0.08; K.exp = 'feliz'; K.boca = 'aberta'; K.olhar = [1, -0.3]; K.vento = 1; K.draw(c, t); }); memoria(st, 0.9); }],
      // ...o adulto atravessa o mesmo caminho em poucos passos
      [tTroca, u => { const T = tC - tTroca, k = ease(u, 0, T), x = mov(u, 0.2, T, 380, 760); st.setCam(lerp(700, 560, k), lerp(1380, 1300, k), lerp(1.35, 1.25, k)); ruaLado(st, t, { p: lerp(0.4, 0, k), esc: lerp(1.6, 0.85, ease(u, 0, 0.8)) });
        st.mundo(c => { pose(L, x, CH, t); if (u > 0.2 && u < T) anda(L, t, 5, 16); else baixo(L); L.olhar = [0.6, -0.4]; L.boca = 'reta'; L.draw(c, t); }); neutro(st, 0.5 * k); st.overlay('#fff4dc', (1 - sstep(0, 0.35, u)) * 0.7); }],
      // olha para os prédios e sorri de leve
      [tC, u => { const T = B[3] - tC, k = ease(u, 0, T); pose(L, 760, CH, t); baixo(L); L.olhar = [-0.2, -1]; L.headY = -6; L.boca = u > 1.6 ? 'sorriso' : 'reta'; L.exp = 'normal'; L.vento = 0.6;
        const [hx, hy] = L.cabeca(); st.setCam(lerp(hx, 700, k), lerp(hy + 60, 1080, k), lerp(3.6, 1.15, k)); ruaLado(st, t, { p: 0, esc: 0.85 }); st.mundo(c => L.draw(c, t)); neutro(st, 0.5); }],
    ]); } };
  },
};

// ================= 4. TUDO VOLTA POR UM INSTANTE =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const L = lucas(), K = KIDS(), [b0] = S('4b'), m = b0 - 0.15;
    return { desenhar(t) { const p = ease(t, B[3] + 0.6, B[3] + 4.6), a = ease(t, B[3] + 2, B[3] + 5);
      tomadas(t, [
        [B[3], u => { st.setCam(lerp(540, 600, ease(u, 0, m - B[3])), lerp(1380, 1420, ease(u, 0, m - B[3])), lerp(0.95, 1.1, ease(u, 0, m - B[3])));
          ruaLado(st, t, { p, pipa: c => pipa(c, 300, 600, t, p), criancas: c => { brincadeira(c, K, t * 0.8, a, 150); pose(L, -120, CH, t); baixo(L); L.olhar = [1, 0.3]; L.boca = a > 0.6 ? 'sorriso' : 'o'; L.exp = 'normal'; L.draw(c, t); } });
          neutro(st, 0.6 * (1 - p)); memoria(st, 0.7 * p); poeiraLuz(st.c, t, p * 0.8); }],
        // câmera lenta nas brincadeiras, ele em primeiro plano
        [m, u => { const tt = m * 0.8 + u * 0.3, k = ease(u, 0, B[4] - m); st.setCam(lerp(560, 640, k), lerp(1560, 1600, k), lerp(1.35, 1.5, k));
          ruaLado(st, t, { p: 1, pipa: c => pipa(c, 300, 600, t * 0.4, 1), criancas: c => { cachorro(c, lerp(1300, 900, k), RUA + 120, tt, { anda: 1, flip: -1, s: 0.7 }); brincadeira(c, K, tt, 1, 150); pose(L, 120, RUA + 380, t); L.s = 1.35; baixo(L); L.olhar = [1, -0.3]; L.boca = 'sorriso'; L.exp = 'normal'; L.vento = 0.6; L.draw(c, t); } });
          memoria(st, 0.75); poeiraLuz(st.c, t * 0.4, 0.8); }],
      ]); } };
  },
};

// ================= 5. A REALIDADE =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const L = lucas(), K = KIDS(), [b0] = S('5b'), m = b0 + 0.6;
    return { desenhar(t) { const p = 1 - ease(t, B[4] + 0.6, b0 + 0.4), a = 1 - ease(t, B[4] + 0.4, B[4] + 3.2);
      tomadas(t, [
        [B[4], u => { pose(L, 300, CH, t); baixo(L); L.olhar = [1, 0.4]; L.boca = a > 0.5 ? 'sorriso' : 'reta'; L.exp = a < 0.4 ? 'preocupado' : 'normal'; L.palp = (1 - a) * 0.3;
          st.setCam(lerp(520, 420, ease(u, 0, m - B[4])), 1420, lerp(1.2, 1.5, ease(u, 0, m - B[4])));
          ruaLado(st, t, { p, pipa: c => pipa(c, 300, 600, t * 0.4, p), criancas: c => { brincadeira(c, K, B[4] * 0.8 + u * 0.3, a, 150); L.draw(c, t); } });
          neutro(st, 0.7 * (1 - p)); memoria(st, 0.6 * p); poeiraLuz(st.c, t, p * 0.6); }],
        // câmera se afasta: ele pequeno na rua vazia
        [m, u => { const k = ease(u, 0, B[5] - m); pose(L, 300, CH, t); baixo(L); L.olhar = [0.8, 0.2]; L.exp = 'preocupado'; L.boca = 'reta'; L.palp = 0.3; L.vento = 0.8; const [hx, hy] = L.cabeca();
          st.setCam(lerp(hx + 40, 560, k), lerp(hy + 140, 1200, k), lerp(2.2, 0.62, k));
          ruaLado(st, t, { p: 0 }); st.mundo(c => { L.draw(c, t); for (let i = 0; i < 6; i++) { const r = rng(i), x = ((t * 140 + r() * 2000) % 2600) - 700, y = GY - 600 + r() * 700 + Math.sin(t * 2 + i) * 40; c.save(); c.translate(x, y); c.rotate(t * 3 + i); ellipse(c, 0, 0, 14, 7, '#9a8a5a', { lw: 2 }); c.restore(); } });
          neutro(st, 0.8); }],
      ]); } };
  },
};

// ================= 6. A FRASE FINAL: O BALANÇO =================
export const c6 = {
  inicio: B[5], fim: B[6],
  criar(st) {
    const L = lucas(), K = lucasCrianca(), [b0] = S('6b'), [c0] = S('6c'), tB = b0 - 0.2, tC = c0 - 0.1, tD = c0 + 2.6;
    const vazio = t => [Math.sin(t * 1.1) * 0.06, Math.sin(t * 0.9 + 1) * 0.04];
    return { desenhar(t) { tomadas(t, [
      // ele chega perto do balanço vazio
      [B[5], u => { const T = tB - B[5], x = mov(u, 0, 2.4, -120, 130); pose(L, x, GY + 160, t); if (u < 2.4) anda(L, t, 5, 16); else baixo(L); L.olhar = [1, -0.2]; L.boca = 'reta'; L.vento = 0.6;
        st.setCam(lerp(380, 380, u / T), lerp(1340, 1300, u / T), lerp(1.15, 1.35, ease(u, 0, T))); praca(st, t, { sol: 0.3 }); st.mundo(c => { balanco(c, t, vazio(t)); L.draw(c, t); }); quente(st, 0.4); }],
      // a lembrança: ele criança no mesmo balanço, rindo
      [tB, u => { const ang = Math.sin(u * 2.3) * 0.55 * ease(u, 0, 0.6); st.setCam(540, lerp(1250, 1200, ease(u, 0, tC - tB)), 1.25); praca(st, t, { sol: 0.45 });
        st.mundo(c => balanco(c, t, [ang, Math.sin(t * 0.9) * 0.04], [cc => { pose(K, 0, 0, t); K.ik(-1, -92, -230); K.ik(1, 92, -230); K.exp = 'feliz'; K.boca = 'aberta'; K.vento = 1; K.olhar = [0, -0.3]; sentado(cc, K, BAL.len - 16, t, 1); }, null]));
        memoria(st, 1); poeiraLuz(st.c, t, 0.8); st.overlay('#fff4dc', (1 - sstep(0, 0.45, u)) * 0.85); }],
      // de volta ao adulto: sorriso discreto, olhos emocionados
      [tC, u => { const T = tD - tC, k = ease(u, 0, T); pose(L, 130, GY + 160, t); baixo(L); L.olhar = [0.9, -0.3]; L.boca = 'sorriso'; L.palp = 0.15; L.vento = 0.6; L.brilhoOlhos = 0; const [hx, hy] = L.cabeca();
        st.setCam(hx + 30, hy + 30, lerp(4.2, 5.0, k)); praca(st, t, { sol: 0.3 }); st.mundo(c => { balanco(c, t, vazio(t)); L.draw(c, t); const [ex, ey] = L.olhoMundo(1); const lag = ease(u, 1.2, 2.6); if (lag > 0) { ellipse(c, ex + 4, ey + 10 + lag * 26, 5, 8, 'rgba(190,230,255,0.85)', { lw: 2 }); sparkle(c, ex - 2, ey - 6, 7, '#ffffff', 0.8); } });
        st.overlay('#fff4dc', (1 - sstep(0, 0.4, u)) * 0.6); quente(st, 0.5); }],
      // a praça inteira no pôr do sol
      [tD, u => { const k = ease(u, 0, B[6] - tD); pose(L, 130, GY + 160, t); baixo(L); L.olhar = [0.9, -0.2]; L.boca = 'sorriso';
        st.setCam(lerp(420, 540, k), lerp(1300, 1050, k), lerp(1.2, 0.75, k)); praca(st, t, { sol: lerp(0.3, 0.15, k) }); st.mundo(c => { balanco(c, t, vazio(t)); L.draw(c, t); }); quente(st, 0.6); }],
    ]); } };
  },
};
