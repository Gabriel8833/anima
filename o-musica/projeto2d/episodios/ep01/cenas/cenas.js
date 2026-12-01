// "Por que uma música consegue trazer uma lembrança de muitos anos atrás?" — curta 2D vertical
import { lerp, clamp, sstep, win, easeInOut, easeOut, rng } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, limb, sparkle, shape } from '../../../motor/desenho.js';
import { lucas, lucasCrianca, lucasAdolescente, figurante, crianca, celular2 } from '../../../personagens/elenco.js';
import { W, H, CH, quartoM, camaM, corredor, fragmento, nota, bordaMemoria, azulado } from '../../../cenarios/musica.js';
import { quintal } from '../../../cenarios/lugares.js';
import { ruaLado, memoria, poeiraLuz, GY } from '../../../cenarios/lugar.js';

const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.3;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), ini('6a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.8, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 3.8 + o * 0.3, o); P.squash = Math.sin(t * 1.6 + o) * 0.012; return P; }
function anda(P, t, vel = 6, amp = 20) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function ri(P, t, o = 0) { P.exp = 'feliz'; P.boca = 'aberta'; P.squash = Math.sin(t * 14 + o) * 0.025; }
function sentado(c, P, assento, chao, t) { P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t); const s = P.s; for (const k of [-1, 1]) { limb(c, [[P.x + k * 36 * s, assento + 30 * s], [P.x + k * 40 * s, chao - 20 * s]], 26 * s, P.d.perna); ellipse(c, P.x + k * 48 * s, chao - 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 }); } P.drawArms(c, t); }
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
// fones: põe (0..1) e tira o lado direito (0..1)
function fones(c, P, poe = 1, tira = 0) { if (poe <= 0.01) return; const [hx, hy] = P.cabeca(), s = P.s, r = 74 * s * (P.d.cab || 1), dy = (1 - poe) * 180 * s; c.save(); c.globalAlpha *= clamp(poe * 2); c.lineCap = 'round'; c.strokeStyle = '#2b1f2a'; c.lineWidth = 16 * s; c.beginPath(); c.arc(hx, hy + 6 * s + dy, r + 12 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.strokeStyle = '#3a3a48'; c.lineWidth = 9 * s; c.stroke();
  for (const k of [-1, 1]) { const off = k > 0 ? tira : 0; c.save(); c.translate(hx + k * (r + 6 * s) + k * off * 50 * s, hy + 10 * s + dy + off * 60 * s); c.rotate(k * off * 0.6); c.beginPath(); c.roundRect(-17 * s, -32 * s, 34 * s, 64 * s, 12 * s); c.fillStyle = '#3a3a48'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#2b1f2a'; c.stroke(); c.fillStyle = '#e8a040'; c.fillRect(-6 * s, -16 * s, 12 * s, 32 * s); c.restore(); } c.restore(); }
function notas(c, x, y, t, a = 1, n = 4) { for (let i = 0; i < n; i++) { const q = (t * 0.45 + i / n) % 1; nota(c, x + Math.sin(q * 6 + i) * 50 + (i - n / 2) * 30, y - q * 300, 0.9, '#ffe8b0', a * Math.sin(q * Math.PI)); } }
function folhas(c, t, a = 1) { const r = rng(5); for (let i = 0; i < 24; i++) { const x0 = r() * 1400 - 160, sp = 40 + r() * 50, y = ((t * sp + r() * 1900) % 1900) - 100, x = x0 + Math.sin(t * 1.3 + i) * 60; c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(t * 2 + i); ellipse(c, 0, 0, 14, 7, ['#7ac05a', '#e8b040', '#5aa04a'][i % 3], { lw: 2 }); c.restore(); } }
const SX = 360, ASS = CH - 190;  // Lucas sentado na cama

// ================= 1. O GATILHO =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const P = lucas(), tFone = 1.6, tPlay = 3.0, tReconhece = 4.3;
    return { desenhar(t) {
      const poe = ease(t, tFone, tFone + 1.0), rec = ease(t, tReconhece, tReconhece + 0.8);
      pose(P, SX, 0, t); P.ik(-1, -90, -140);
      if (t < tFone) { P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -150); P.olhar = [0.1, 0.8]; P.palp = 0.3; P.boca = 'reta'; }
      else if (t < tPlay) { P.ik(1, lerp(40, 80, poe), lerp(-150, -300, win(t, tFone, tFone + 0.5, tFone + 0.8, tFone + 1.2))); P.ik(-1, lerp(-90, -80, poe), lerp(-140, -300, win(t, tFone, tFone + 0.5, tFone + 0.8, tFone + 1.2))); P.olhar = [0, 0.3]; P.palp = 0.2; }
      else { P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -150); P.olhar = rec > 0.5 ? [0.2, -0.3] : [0.1, 0.8]; P.palp = rec > 0.5 ? 0 : 0.3; P.olhoTam = 1 + rec * 0.15; P.sob = [-8 * rec, -8 * rec]; P.boca = rec > 0.5 ? 'o' : 'reta'; }
      P.y = ASS + 140; const [hx, hy] = P.cabeca(), k = ease(t, 0.5, B[1]);
      st.setCam(lerp(540, hx + 20, k), lerp(1150, hy + 60, k), lerp(1.05, 2.8, k));
      quartoM(st, t, { fase: 'azul', luz: 0.1 }); st.mundo(c => { camaM(c, 300); sentado(c, P, ASS, CH, t); fones(c, P, poe); if (t > tPlay) notas(c, hx + 140, hy - 40, t, ease(t, tPlay, tPlay + 1)); if (t < tPlay + 0.4) glow(c, hx + 40, hy + 120, 180, '#9fd0ff', 0.4); if (rec > 0) glow(c, hx, hy, 260, '#ffd8a0', 0.25 * rec); });
      azulado(st, 0.8);
    } };
  },
};

// ================= 2. A PRIMEIRA LEMBRANÇA =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const P = lucas(), K = lucasCrianca(), tEntra = B[1] + 1.5;
    return { desenhar(t) { tomadas(t, [
      // mergulho na pupila
      [B[1], u => { pose(P, SX, ASS + 140, t); P.ik(-1, -90, -140); P.ik(1, 40, -150); P.maoD = celular2(1); P.frente = [false, true]; P.olhar = [0.2, -0.3]; P.olhoTam = 1.15; P.sob = [-8, -8]; P.boca = 'o'; P.piscar = 0; const [ox, oy] = P.olhoMundo(1), k = easeOut(clamp(u / 1.5));
        st.setCam(lerp(ox - 60, ox, k), lerp(oy + 40, oy, k), lerp(2.8, 40, k * k)); quartoM(st, t, { fase: 'azul', luz: 0.1 }); st.mundo(c => { camaM(c, 300); sentado(c, P, ASS, CH, t); fones(c, P, 1); }); azulado(st, 0.8); st.overlay('#ffe0a0', ease(u, 1.0, 1.5)); }],
      // o quintal ensolarado da infância
      [tEntra, u => { const x = lerp(-100, 1100, (u * 0.17) % 1.2); st.setCam(lerp(420, 640, ease(u, 0, 6)), lerp(1380, 1340, ease(u, 0, 6)), 1.2); quintal(st, t * 0.6, { sol: 1 });
        st.mundo(c => { pose(K, x, 1640, t * 0.7); anda(K, t * 0.7, 10, 28); K.jump = Math.abs(Math.sin(t * 0.7 * 5)) * 18; K.exp = 'feliz'; K.boca = 'aberta'; K.olhar = [1, -0.3]; K.vento = 1; K.ik(1, 140, -330); K.draw(c, t); folhas(c, t * 0.6, 0.9); });
        memoria(st, 0.9); poeiraLuz(st.c, t * 0.5, 0.7); st.overlay('#ffe0a0', 1 - ease(u, 0, 0.6)); }],
    ]); } };
  },
};

// ================= 3. O PASSADO =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const T = lucasAdolescente(), A = figurante(2), Bf = figurante(5);
    return { desenhar(t) { const u = t - B[2], x = lerp(0, 1500, u / (B[3] - B[2]));
      st.setCam(x + 120, 1300, 1.3); corredor(st, t * 0.7);
      st.mundo(c => { const conv = (u % 4) < 2.2; [[A, -190, 2], [T, 0, 0], [Bf, 190, 5]].forEach(([Q, dx, o]) => { pose(Q, x + dx, CH + 40, t, o); Q.s = Q === T ? Q.s : 0.86; anda(Q, t * 0.8 + o * 0.1, 6, 16); Q.olhar = [dx < 0 ? 1 : dx > 0 ? -1 : (conv ? -1 : 1), 0]; if (conv && Q === T) { const k = Math.sin(t * 11) + Math.sin(t * 6.3); Q.boca = k > 0.4 ? 'aberta' : 'sorriso'; Q.ik(1, 120, -240 + Math.sin(t * 4) * 20); } else if (!conv) ri(Q, t, o); else Q.boca = 'sorriso'; Q.draw(c, t); }); });
      memoria(st, 0.9); bordaMemoria(st, 0.9); poeiraLuz(st.c, t * 0.5, 0.6); } };
  },
};

// ================= 4. A CONEXÃO EMOCIONAL =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const P = lucas(), tipos = ['quintal', 'escola', 'viagem', 'amigo', 'quarto'], tCon = S('4b')[0];
    const pos = [[-310, -360], [300, -420], [-360, 60], [340, 40], [0, -620]];
    return { desenhar(t) { const u = t - B[3], con = ease(t, tCon, tCon + 3);
      pose(P, SX + 180, ASS + 140, t); P.x = 540; P.ik(-1, -90, -140); P.ik(1, 90, -140); P.exp = u > 0.8 ? 'fechado' : 'normal'; P.boca = 'sorriso'; P.headTilt = Math.sin(t * 1.8) * 0.06; P.squash = Math.sin(t * 1.1) * 0.02;
      const [hx, hy] = P.cabeca(); st.setCam(540, lerp(hy + 140, hy - 100, ease(u, 0, 6)), lerp(2.2, 1.25, ease(u, 0, 6)));
      quartoM(st, t, { fase: 'azul', luz: 0.15 });
      st.mundo(c => { camaM(c, 540); sentado(c, P, ASS, CH, t); fones(c, P, 1); notas(c, hx + 180, hy - 60, t, 0.8);
        tipos.forEach((tp, i) => { const fase = ((t * 0.42 + i / tipos.length) % 1), a = Math.sin(fase * Math.PI) * ease(u, 0.8 + i * 0.4, 1.6 + i * 0.4), [dx, dy] = pos[i], x = hx + dx + Math.sin(t * 0.6 + i) * 20, y = hy + dy + Math.cos(t * 0.5 + i) * 16;
          if (con > 0) { c.save(); c.globalAlpha = 0.6 * con * Math.max(a, 0.3); c.strokeStyle = '#ffd8a0'; c.lineWidth = 4; c.shadowColor = '#ffb060'; c.shadowBlur = 16; c.beginPath(); c.moveTo(hx, hy - 30); c.quadraticCurveTo((hx + x) / 2 + 40, (hy + y) / 2 - 60, x, y); c.stroke(); c.restore(); const q = (t * 0.8 + i * 0.3) % 1; sparkle(c, lerp(hx, x, q), lerp(hy - 30, y, q) - Math.sin(q * Math.PI) * 40, 10, '#fff0c0', con); }
          fragmento(c, x, y, 0.62 + 0.06 * Math.sin(t * 2 + i), t, tp, Math.max(a, con * 0.5), Math.sin(t * 0.4 + i) * 0.08); });
        glow(c, hx, hy, 300, '#ffd8a0', 0.18 + con * 0.15); });
      azulado(st, 0.6 - con * 0.3); } };
  },
};

// ================= 5. A PASSAGEM DO TEMPO =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const K = lucasCrianca(), T = lucasAdolescente(), P = lucas();
    return { desenhar(t) { const u = t - B[4], T5 = B[5] - B[4], f1 = T5 * 0.36, f2 = T5 * 0.7, x = lerp(100, 1000, u / T5);
      const fase = u < f1 ? 0 : u < f2 ? 1 : 2, flash = Math.max(win(u, f1 - 0.5, f1, f1, f1 + 0.6), win(u, f2 - 0.5, f2, f2, f2 + 0.6));
      const Q = [K, T, P][fase]; st.setCam(x + 80, fase === 2 ? GY - 120 : CH - 260, 1.25);
      if (fase === 0) quintal(st, t * 0.6, { sol: 1 }); else if (fase === 1) corredor(st, t * 0.7); else ruaLado(st, t, { p: 0.35 });
      st.mundo(c => { pose(Q, x, fase === 0 ? 1640 : fase === 1 ? CH + 40 : GY + 60, t); anda(Q, t, fase === 0 ? 9 : 6, fase === 0 ? 26 : 18); Q.exp = fase === 0 ? 'feliz' : 'normal'; Q.boca = 'sorriso'; Q.olhar = [1, fase === 2 ? 0.2 : -0.2]; Q.palp = fase === 2 ? 0.15 : 0; Q.vento = 0.7; Q.draw(c, t); if (fase === 0) folhas(c, t * 0.6, 0.6); });
      memoria(st, [0.9, 0.7, 0.35][fase]); if (fase < 2) bordaMemoria(st, 0.7); else azulado(st, 0.3); poeiraLuz(st.c, t * 0.5, [0.7, 0.5, 0.3][fase]); st.overlay('#ffe8c0', flash * 0.9); } };
  },
};

// ================= 6. O FINAL EMOCIONAL =================
export const c6 = {
  inicio: B[5], fim: B[6],
  criar(st) {
    const P = lucas(), tTira = B[5] + 0.6, tOlha = B[5] + 2.8;
    return { desenhar(t) { const u = t - B[5], tira = ease(t, tTira, tTira + 1.6), olha = ease(t, tOlha, tOlha + 1.2), k = ease(u, 5, B[6] - B[5] - 1.0);
      pose(P, 470, CH + 20, t); P.ik(-1, -58, -86); P.ik(1, lerp(58, 110, win(u, 0.4, 1.0, 2.0, 2.6)), lerp(-86, -300, win(u, 0.4, 1.0, 2.0, 2.6))); P.olhar = [lerp(0, 1, olha), lerp(0.3, -0.3, olha)]; P.headTilt = olha * 0.06; P.boca = u > 4.5 ? 'sorriso' : 'reta'; P.palp = 0.15;
      const [hx, hy] = P.cabeca(); st.setCam(lerp(hx + 80, 540, k), lerp(hy + 60, 1000, k), lerp(2.7, 0.85, k));
      quartoM(st, t, { fase: 'por', luz: 0.6 + olha * 0.3 }); st.mundo(c => { camaM(c, 120); P.draw(c, t); fones(c, P, 1, tira); const [ex, ey] = P.olhoMundo(1); if (u > 5.5) { const q = ease(u, 5.5, 7.5); ellipse(c, ex + 6, ey + 14 + q * 18, 4, 7, 'rgba(200,230,255,0.9)', { lw: 2 }); sparkle(c, ex, ey - 4, 6, '#ffffff', 0.9); } glow(c, hx + 120, hy, 320, '#ffb070', 0.3); }); poeiraLuz(st.c, t * 0.4, 0.5);
      memoria(st, 0.35); } };
  },
};
