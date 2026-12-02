// "A dança do corredor" — comédia 2D vertical
import { lerp, clamp, sstep, win, easeInOut, easeOut, easeBack, impulse, rng, TAU } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud } from '../../../motor/desenho.js';
import { ze, outro, figurante } from '../../../personagens/elenco.js';
import { W, H, CH, corredor } from '../../../cenarios/musica.js';

const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.2;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.2, o = 0) => (((t + o) % f) < 0.1 ? 1 : 0);
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
function pose(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisc(t, 3.2 + o * 0.3, o); P.squash = Math.sin(t * 2 + o) * 0.012; return P; }
function anda(P, t, vel = 7, amp = 22) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
const fala = (P, t, o = 0, v = 1) => { const k = Math.sin(t * 15 * v + o) + Math.sin(t * 8.3 * v + o); P.boca = k > 0.5 ? 'grito' : k > -0.4 ? 'aberta' : 'meia'; };
// faixa de profundidade: -1 (para trás) / +1 (para a frente da câmera)
const faixa = (P, x, lane, t, o = 0) => { pose(P, x, CH + 40 + lane * 80, t, o); P.s = 1 + lane * 0.08; return P; };
// gente passando ao fundo
function fundo(c, gente, t, olham = 0) { gente.forEach((Q, i) => { const sp = (i % 2 ? 1 : -1) * (120 + i * 20), x = ((t * sp + i * 500) % 2600 + 2600) % 2600 - 700; pose(Q, x, CH - 60, t, i); Q.s = 0.78; const para = olham > 0.5 && i < 3; if (!para) anda(Q, t + i, 6, 16); else baixo(Q); Q.olhar = para ? [i % 2 ? -1 : 1, 0.2] : [sp > 0 ? 1 : -1, 0]; Q.boca = para ? 'o' : 'reta'; Q.exp = para ? 'choque' : 'normal'; Q.alpha = 0.92; Q.draw(c, t); }); }
// X de erro
function erro(c, x, y, s, a) { if (a <= 0.01) return; const k = easeBack(clamp(a)); c.save(); c.translate(x, y); c.scale(k * s, k * s); circle(c, 0, 0, 90, '#e2302a', { lw: 8 }); line(c, [[-44, -44], [44, 44]], '#ffffff', 22); line(c, [[44, -44], [-44, 44]], '#ffffff', 22); c.restore(); }
function suor(c, P, t, a = 1) { if (a <= 0.01) return; const [hx, hy] = P.cabeca(); for (let k = 0; k < 3; k++) { const q = (t * 1.2 + k / 3) % 1, x = hx + (k - 1) * 70 * P.s + 20, y = hy - 60 * P.s + q * 120; c.save(); c.globalAlpha = a * (1 - q); shape(c, cc => { cc.moveTo(x, y - 18); cc.quadraticCurveTo(x + 13, y + 4, x, y + 10); cc.quadraticCurveTo(x - 13, y + 4, x, y - 18); }, '#8fd8ff', { lw: 3 }); c.restore(); } }
function vapor(c, P, t, a = 1) { if (a <= 0.01) return; const [hx, hy] = P.cabeca(); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const q = (t * 2 + k / 3) % 1; cloud(c, hx + s * (90 + q * 80) * P.s, hy - 20 - q * 140, 18 + q * 30, `rgba(255,255,255,${0.85 * a * (1 - q)})`, { seed: k + 2, stroke: '#2b1f2a', lw: 3 }); } }
function linhasVel(c, x, y, dir, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; for (let k = 0; k < 4; k++) line(c, [[x - dir * (60 + k * 10), y - 120 + k * 50], [x - dir * (160 + k * 20), y - 120 + k * 50]], '#2b1f2a', 5); c.restore(); }
function nota(c, x, y, s, a = 1) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); ellipse(c, 0, 0, 16, 12, '#2b1f2a', { stroke: null }, -0.4); line(c, [[14, -2], [14, -60]], '#2b1f2a', 5); line(c, [[14, -60], [36, -50]], '#2b1f2a', 5); c.restore(); }
function desenhaPar(c, A, Bp, t) { [A, Bp].sort((p, q) => p.y - q.y).forEach(P => P.draw(c, t)); }
const PX = 420, OX = 660;  // posições frente a frente

// ================= 1. O ENCONTRO =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 6].map(figurante), [b0] = S('1b'), tAp = b0 + 1.2;
    return { desenhar(t) { tomadas(t, [
      // Zé andando de boa (com cortes rápidos pro "mesmo lado")
      [0, u => { const x = lerp(-200, 900, u / (b0 - 0.2)); st.setCam(x + 60, 1240, 1.5); corredor(st, t);
        st.mundo(c => { fundo(c, G, t); faixa(Z, x, 0, t); anda(Z, t, 6.5, 18); Z.olhar = [1, -0.1]; Z.boca = 'sorriso'; Z.exp = (u % 5) < 0.4 ? 'fechado' : 'normal'; Z.draw(c, t); for (let k = 0; k < 2; k++) nota(c, x + 100 + k * 40, 1090 - ((t * 60 + k * 50) % 120), 0.8, 0.7); }); }],
      // aparece um sujeito vindo na direção contrária
      [b0 - 0.2, u => { const T = B[1] - b0 + 0.2, zx = mov(u, 0, T, 120, PX), ox = mov(u, 0.3, T, 1300, OX); st.setCam(lerp(540, 540, 0), 1260, lerp(1.25, 1.45, ease(u, 1, T)));
        corredor(st, t); st.mundo(c => { fundo(c, G, t); faixa(Z, zx, 0, t); if (u < T - 0.2) anda(Z, t, 6.5, 18); else baixo(Z); Z.olhar = [1, 0]; Z.exp = u > T - 0.8 ? 'choque' : 'normal'; Z.boca = u > T - 0.8 ? 'o' : 'sorriso'; faixa(O, ox, 0, t, 2); if (u < T - 0.2) anda(O, t, 6.5, 18); else baixo(O); O.olhar = [-1, 0]; O.boca = 'reta'; desenhaPar(c, Z, O, t); }); st.overlay('#000', win(u, T - 0.4, T - 0.3, T - 0.2, T) * 0.3); }],
    ]); } };
  },
};

// ================= 2. A PRIMEIRA TENTATIVA =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 6].map(figurante), marcas = ['2a', '2b', '2c', '2d'].map(id => S(id)[0]);
    return { desenhar(t) { const u = t - B[1];
      const zLane = mov(t, marcas[0], marcas[0] + 0.35, 0, 1) - (t > marcas[2] ? ease(t, marcas[2], marcas[2] + 0.35) * 2 : 0);
      const oLane = mov(t, marcas[1], marcas[1] + 0.3, 0, 1) - (t > marcas[3] ? ease(t, marcas[3], marcas[3] + 0.3) * 2 : 0);
      const parados = (t > marcas[1] + 0.3 && t < marcas[2]) || t > marcas[3] + 0.3;
      const zoom = parados ? 1 : 0;
      st.setCam(540, lerp(1260, 1150, zoom), lerp(1.45, 2.0, zoom), 0, [impulse(t, marcas[1] + 0.3, 0.5, 0.3) + impulse(t, marcas[3] + 0.3, 0.6, 0.3), 0]);
      corredor(st, t); st.mundo(c => { fundo(c, G, t); faixa(Z, PX, zLane, t); faixa(O, OX, oLane, t, 2);
        for (const [P, o] of [[Z, 0], [O, 2]]) { baixo(P); P.olhar = [o ? -1 : 1, 0]; if (parados) { P.exp = o ? 'normal' : 'choque'; P.boca = o ? 'reta' : 'o'; P.olhoTam = o ? 1 : 1.2; P.headTilt = (o ? -1 : 1) * 0.08; } else { P.boca = 'reta'; } }
        if (!parados) { linhasVel(c, Z.x, Z.y - 200, zLane > 0 ? 1 : -1, win(u % 2.4, 0, 0.1, 0.3, 0.5)); }
        desenhaPar(c, Z, O, t);
        erro(c, 540, 820, 1, win(t, marcas[1] + 0.3, marcas[1] + 0.5, marcas[1] + 1.1, marcas[1] + 1.3) + win(t, marcas[3] + 0.3, marcas[3] + 0.5, marcas[3] + 1.0, marcas[3] + 1.2)); }); } };
  },
};

// ================= 3. A DANÇA DOS IDIOTAS =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 6].map(figurante), [a0] = S('3a'), [b0] = S('3b'), [c0] = S('3c'), [d0] = S('3d'), [e0] = S('3e'), [f0] = S('3f');
    return { desenhar(t) { const u = t - B[2];
      let lane = 0, zx = PX, ox = OX, zoom = 1.45, cy = 1260, slow = 1, laneO = 0;
      if (t < b0) { lane = mov(t, a0, a0 + 0.3, -1, 1); laneO = mov(t, a0 + 0.15, a0 + 0.45, -1, 1); }
      else if (t < c0) { lane = 1; laneO = 1; zoom = 2.3; cy = 1100; }
      else if (t < d0) { const k = Math.sin((t - c0) * 3.2); lane = k; laneO = k; zoom = 1.4; }  // valsa
      else if (t < e0) { const q = (t - d0) * 0.35; lane = Math.sin(q * 2.2) ; laneO = lane; slow = 0.3; zoom = lerp(1.6, 2.6, ease(t, d0, d0 + 2)); cy = 1120; }  // câmera lenta: 4ª tentativa
      else if (t < f0) { lane = 1; laneO = 1; zoom = 1.6; }  // silêncio constrangedor
      else { const k = Math.sin((t - f0) * 9); lane = Math.sign(k) * Math.min(1, Math.abs(k) * 2); laneO = lane; zoom = lerp(1.4, 1.0, ease(t, f0, f0 + 2)); cy = lerp(1260, 1200, ease(t, f0, f0 + 2)); }
      st.setCam(540, cy, zoom, (t > c0 && t < d0) ? Math.sin((t - c0) * 3.2) * 0.04 : 0, [t > b0 && t < c0 ? Math.sin(t * 50) * 0.4 : 0, 0]);
      corredor(st, t); st.mundo(c => { fundo(c, G, t * slow, t > f0 ? 1 : 0); faixa(Z, zx, lane, t * slow); faixa(O, ox, laneO, t * slow, 2); baixo(Z); baixo(O); Z.olhar = [1, 0]; O.olhar = [-1, 0];
        if (t < b0) { Z.exp = 'normal'; Z.boca = 'reta'; }
        else if (t < c0) { Z.exp = 'raiva'; fala(Z, t, 0, 1.3); Z.vermelho = 0.8; Z.ik(1, 120, -300 + Math.sin(t * 20) * 20); Z.ik(-1, -120, -300 - Math.sin(t * 20) * 20); O.exp = 'choque'; O.boca = 'o'; }
        else if (t < d0) { Z.ik(1, 140, -260); Z.ik(-1, -60, -200); O.ik(-1, -140, -260); O.ik(1, 60, -200); Z.exp = 'fechado'; Z.boca = 'reta'; O.exp = 'fechado'; O.boca = 'reta'; }
        else if (t < e0) { Z.exp = 'normal'; Z.olhoTam = 1.25; Z.boca = 'sorriso'; Z.palp = 0.35; Z.blush = 0.9; O.exp = 'normal'; O.boca = 'reta'; O.olhoTam = 1.15; }
        else if (t < f0) { Z.exp = 'normal'; Z.boca = 'tremendo'; Z.olhoTam = 1.25; Z.suor = 1; O.boca = 'reta'; O.exp = 'normal'; }
        else { Z.exp = 'choque'; Z.boca = 'tremendo'; Z.olhoTam = 1.3; Z.suor = 1; O.exp = 'normal'; O.boca = 'sorriso'; O.ik(-1, -150, -160); }
        desenhaPar(c, Z, O, t * slow);
        if (t > c0 && t < d0) for (let k = 0; k < 4; k++) nota(c, 380 + k * 110, 760 - ((t * 80 + k * 40) % 200), 1, 0.85);
        if (t > d0 && t < e0) { const [hx, hy] = Z.cabeca(); const a = ease(t, d0 + 1.5, d0 + 2.2); c.save(); c.globalAlpha = a; for (let k = 0; k < 3; k++) circle(c, hx - 100 - k * 22, hy - 80 - k * 30, 10 + k * 6, '#ffffff', { lw: 4 }); cloud(c, hx - 220, hy - 260, 90, '#ffffff', { stroke: '#2b1f2a', lw: 5, seed: 4 }); for (const [dx, cor] of [[-30, '#f4c430'], [20, '#e8e8f0']]) circle(c, hx - 220 + dx, hy - 270, 32, null, { stroke: cor, lw: 12 }); sparkle(c, hx - 170, hy - 310, 14, '#ffe060', 1); c.restore(); for (let k = 0; k < 4; k++) sparkle(c, 540 + Math.cos(t + k) * 260, 900 + Math.sin(t * 1.3 + k) * 120, 12, '#ff9ac0', 0.7); }
        if (t > e0 && t < f0) { const r = rng(2); for (let k = 0; k < 3; k++) circle(c, 500 + k * 40, 760, 10, '#2b1f2a', { stroke: null, alpha: clamp(Math.sin(t * 4 - k * 0.8) + 0.3) }); }
        suor(c, Z, t, t > e0 ? 1 : 0); });
      st.overlay('#ff3020', t > b0 && t < c0 ? 0.08 : 0); if (slow < 1) st.overlay('#ffb0d0', 0.08); } };
  },
};

// ================= 4. O DIÁLOGO =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 6].map(figurante), [a0] = S('4a'), [b0] = S('4b'), [c0] = S('4c'), [d0] = S('4d'), [e0, e1] = S('4e');
    return { desenhar(t) {
      const close = (P, o) => { const [hx, hy] = P.cabeca(); st.setCam(hx + (o ? -20 : 20), hy + 70, 5.6, 0, [t > e0 ? Math.sin(t * 60) * 0.6 : 0, t > e0 ? Math.cos(t * 55) * 0.4 : 0]); };
      faixa(Z, PX, 1, t); faixa(O, OX, 1, t, 2); baixo(Z); baixo(O); Z.olhar = [1, 0]; O.olhar = [-1, 0];
      let quem = 'dois';
      if (t < b0) { Z.ik(-1, -130, -380); Z.ik(1, 130, -380); Z.exp = 'raiva'; Z.boca = 'reta'; Z.olhoTam = 1.1; }
      else if (t < c0) { quem = 'ze'; fala(Z, t, 0, 1.2); Z.exp = 'raiva'; Z.ik(1, 160 + Math.sin(t * 9) * 30, -260 + Math.cos(t * 9) * 30); Z.ik(-1, -150, -230); }
      else if (t < d0) { quem = 'outro'; O.exp = 'normal'; O.boca = 'reta'; O.olhar = [-1, 0.2]; }
      else if (t < e0 - 0.2) { quem = 'outro'; fala(O, t, 2, 0.8); O.exp = 'feliz'; O.ik(-1, -160, -170); }
      else { quem = Math.floor((t - e0) / 0.35) % 2 ? 'outro' : 'ze'; Z.exp = 'raiva'; fala(Z, t, 0, 1.6); Z.vermelho = 1; Z.tremor = 0.6; Z.olhoTam = 1.3; Z.ik(1, 140, -380); Z.ik(-1, -140, -380); O.exp = 'choque'; O.boca = 'o'; O.lean = 0.12; }
      if (quem === 'ze') close(Z, 0); else if (quem === 'outro') close(O, 1); else st.setCam(540, 1180, 1.8);
      corredor(st, t); st.mundo(c => { fundo(c, G, t, 1); desenhaPar(c, Z, O, t); if (t > e0) vapor(c, Z, t, 1); if (t > e0 - 0.2 && quem === 'ze') { for (let k = 0; k < 10; k++) { const an = k / 10 * TAU; const [hx, hy] = Z.cabeca(); line(c, [[hx + Math.cos(an) * 180, hy + Math.sin(an) * 180], [hx + Math.cos(an) * 260, hy + Math.sin(an) * 260]], '#2b1f2a', 6); } } });
      if (t > e0) st.overlay('#ff2010', 0.12 + 0.06 * Math.sin(t * 30)); } };
  },
};

// ================= 5. O FINAL =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 6].map(figurante), [a0] = S('5a'), [b0] = S('5b'), [c0] = S('5c'), tOlha = b0 + 1.0, tQuase = tOlha + 0.9, tFoge = tQuase + 0.6, tParede = c0 + 1.4, tCam = c0 + 2.9;
    return { desenhar(t) { tomadas(t, [
      // passam, ele olha pra trás, o outro também, quase recomeça, foge
      [B[4], u => { let zx = mov(t, a0, a0 + 1.8, PX, 900), ox = mov(t, a0, a0 + 1.8, OX, 140), zl = mov(t, a0, a0 + 0.4, 0, 1), ol = mov(t, a0, a0 + 0.4, 0, -1);
        if (t > b0) { zx = mov(t, b0, b0 + 1, 900, 1250); ox = mov(t, b0, b0 + 1, 140, -200); }
        const olha = t > tOlha, quase = win(t, tQuase, tQuase + 0.2, tQuase + 0.4, tFoge), foge = t > tFoge;
        if (foge) zx = lerp(1250, 2400, clamp((t - tFoge) / 1.6));
        st.setCam(lerp(540, (zx + ox) / 2, ease(t, b0, b0 + 1)), 1200, lerp(1.4, 1.0, ease(t, b0, b0 + 1)));
        corredor(st, t); st.mundo(c => { fundo(c, G, t); faixa(Z, zx, zl - quase * 0.6, t); faixa(O, ox, ol - quase * 0.6, t, 2);
          if ((t > a0 && t < a0 + 1.8) || (t > b0 && t < b0 + 1)) { anda(Z, t, 6.5); anda(O, t, 6.5); } else if (foge) { anda(Z, t, 14, 30); Z.lean = 0.12; } else { baixo(Z); baixo(O); }
          Z.olhar = olha ? [-1, 0] : [1, 0]; O.olhar = olha ? [1, 0] : [-1, 0]; Z.boca = t < b0 ? 'sorriso' : 'reta'; Z.palp = t > b0 && !olha ? 0.4 : 0; if (quase > 0.3 || foge) { Z.exp = 'choque'; Z.olhoTam = 1.4; Z.boca = 'grito'; O.exp = 'choque'; O.boca = 'o'; }
          desenhaPar(c, Z, O, t); if (foge) linhasVel(c, Z.x, Z.y - 200, 1, 1); }); }],
      // atravessar a parede...
      [tParede, u => { st.setCam(540, 1180, 1.6); corredor(st, t); st.mundo(c => { const O2 = figurante(3); pose(O2, lerp(1300, 900, ease(u, 0, 1.2)), CH + 40, t, 3); anda(O2, t, 6); O2.olhar = [-1, 0]; O2.draw(c, t); faixa(Z, 420, -1, t); Z.ik(-1, -120, -330); Z.ik(1, 120, -330); Z.exp = 'fechado'; Z.boca = 'tremendo'; Z.squash = -0.05; Z.alpha = 1 - ease(u, 0.6, 1.4) * 0.6; Z.draw(c, t); for (let k = 0; k < 6; k++) sparkle(c, 420 + Math.cos(k + t * 3) * 130, 1200 + Math.sin(k * 2 + t * 3) * 160, 12, '#ffffff', ease(u, 0.6, 1.2)); }); }],
      // olhar de trauma direto pra câmera
      [tCam, u => { faixa(Z, 540, 1, t); baixo(Z); Z.olhar = [0, 0]; Z.exp = 'choque'; Z.olhoTam = 1.35; Z.boca = 'reta'; Z.piscar = 0; Z.tremor = 0.15; const [hx, hy] = Z.cabeca(); st.setCam(hx, hy + 40, lerp(6.0, 7.0, ease(u, 0, 2.5)));
        corredor(st, t); st.mundo(c => { Z.draw(c, t); const [ex, ey] = Z.olhoMundo(1); if (Math.sin(t * 18) > 0.4) line(c, [[ex - 20, ey - 40], [ex + 20, ey - 46]], '#2b1f2a', 4); }); st.overlay('#000', 0.08); }],
    ]); } };
  },
};
