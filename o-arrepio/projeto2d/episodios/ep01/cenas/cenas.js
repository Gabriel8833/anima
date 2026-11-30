// "Por que nossa pele fica arrepiada quando ouvimos uma música emocionante?" — curta 2D vertical
import { lerp, clamp, sstep, win, easeInOut, easeOut, easeBack, impulse, rng, mix } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, limb, cloud, vgrad } from '../../../motor/desenho.js';
import { davi20, ancestral, figurante, celular2 } from '../../../personagens/elenco.js';
import { CH, quarto, cama, salaCerebro, SALA, botao } from '../../../cenarios/fingir.js';
import { W, H, bracoClose, corte, florestaFria, neve, palavraImpacto } from '../../../cenarios/arrepio.js';

const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.25;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.4, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 3.4, o); P.squash = Math.sin(t * 1.8 + o) * 0.012; return P; }
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
// palavra no tempo da narração (distribuída por letras dentro da fala)
const tPalavra = (id, palavra) => { const f = tempos.narracao.find(n => n.id === id), i = f.texto.indexOf(palavra); return f.inicio + (f.fim - f.inicio) * (i / f.texto.length); };
function sentado(c, P, assento, chao, t) { P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t); const s = P.s; for (const k of [-1, 1]) { limb(c, [[P.x + k * 36 * s, assento + 30 * s], [P.x + k * 40 * s, chao - 20 * s]], 26 * s, P.d.perna); ellipse(c, P.x + k * 48 * s, chao - 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 }); } P.drawArms(c, t); }
function fones(c, P, cor = '#2a2a30') { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1); c.save(); c.lineCap = 'round'; c.strokeStyle = '#2b1f2a'; c.lineWidth = 16 * P.s; c.beginPath(); c.arc(hx, hy + 6 * P.s, r + 12 * P.s, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.strokeStyle = cor; c.lineWidth = 9 * P.s; c.stroke(); c.restore(); for (const s of [-1, 1]) { c.save(); c.translate(hx + s * (r + 6 * P.s), hy + 10 * P.s); c.beginPath(); c.roundRect(-17 * P.s, -32 * P.s, 34 * P.s, 64 * P.s, 12 * P.s); c.fillStyle = cor; c.fill(); c.lineWidth = 5; c.strokeStyle = '#2b1f2a'; c.stroke(); c.fillStyle = '#2f9a8a'; c.fillRect(-6 * P.s, -18 * P.s, 12 * P.s, 36 * P.s); c.restore(); } }
function notas(c, x, y, t, a = 1, cor = '#ffe8a0') { if (a <= 0.01) return; for (let i = 0; i < 5; i++) { const u = (t * 0.45 + i / 5) % 1, xx = x + Math.sin(u * 6 + i) * 60 + (i - 2) * 40, yy = y - u * 320; c.save(); c.globalAlpha = a * Math.sin(u * Math.PI); ellipse(c, xx, yy, 14, 10, cor, { lw: 3 }, -0.4); line(c, [[xx + 12, yy - 2], [xx + 12, yy - 52]], cor, 4); if (i % 2) line(c, [[xx + 12, yy - 52], [xx + 32, yy - 44]], cor, 4); c.restore(); } }
function quente(st, a) { const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.4 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
// Davi sentado na beirada da cama, curtindo a música
function daviSentado(c, P, t, { fecha = 0, sente = 0, olhaBraco = 0, admira = 0 } = {}) {
  pose(P, 760, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); P.boca = 'sorriso';
  P.headTilt = Math.sin(t * 2.0) * 0.05 * (1 - olhaBraco);
  if (fecha > 0.5) { P.exp = 'fechado'; P.sob = [-8 * sente, -8 * sente]; P.sobA = [0.25 * sente, -0.25 * sente]; P.boca = sente > 0.5 ? 'meia' : 'sorriso'; P.squash = Math.sin(t * 1.3) * 0.02; }
  if (olhaBraco > 0) { P.ik(-1, lerp(-100, -200, olhaBraco), lerp(-140, -230, olhaBraco)); P.olhar = [-1, 0.5]; P.exp = admira ? 'normal' : 'choque'; P.olhoTam = admira ? 1.05 : 1.25; P.boca = admira ? 'sorriso' : 'o'; P.sob = [-10, -10]; P.headTilt = -0.06; }
  sentado(c, P, 1450, CH, t); fones(c, P);
  if (olhaBraco > 0.5) { const [mx, my] = P.mao(-1); for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.35; line(c, [[mx + 30 + i * 12, my + 20 + i * 6], [mx + 30 + i * 12, my + 4 + i * 6]], '#3a2a20', 3); } }
}

// ================= 1. A SENSAÇÃO =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const P = davi20(), m = 5.9;
    return { desenhar(t) { tomadas(t, [
      [0, u => { const fecha = ease(u, 2.6, 3.8), sente = ease(u, 3.8, 5); pose(P, 760, 1590, t); const k = ease(u, 0.4, m); const hy = 1590 - 260; st.setCam(lerp(640, 760, k), lerp(1380, hy + 20, k), lerp(1.1, 2.6, k), 0);
        quarto(st, t, { porta: 0 }); st.mundo(c => { cama(c); glow(c, 960, 900, 600, '#ffcf80', 0.25); daviSentado(c, P, t, { fecha, sente }); const [hx, hy2] = P.cabeca(); notas(c, hx + 150, hy2 - 40, t, ease(u, 0.6, 1.4)); notas(c, hx - 170, hy2 - 10, t + 1.3, ease(u, 0.6, 1.4) * 0.7, '#bfe0ff'); }); quente(st, 0.5 + 0.3 * sente); }],
      [m, u => { st.setCam(540, 960, 1); const onda = (u - 0.2) / 2.4; bracoClose(st.c, t, x => clamp((onda - x) * 5), { onda }); }],
    ]); } };
  },
};

// ================= 2. O QUE ESTÁ ACONTECENDO? =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const [b0] = S('2b'), tF = tPalavra('2b', 'frisson') - 0.1, tDesce = b0 - 0.2;
    return { desenhar(t) {
      const c = st.c; st.setCam(540, 960, 1);
      if (t < tDesce) {
        // pele super ampliada: pelos levantando um por um, com carinhas
        const u = t - B[1]; vgrad(c, 0, 0, W, H, [[0, '#2c3466'], [1, '#3a4380']]);
        shape(c, cc => { cc.moveTo(-20, 1120); for (let x = -20; x <= 1100; x += 60) cc.quadraticCurveTo(x + 30, 1100 + Math.sin(x) * 8, x + 60, 1120); cc.lineTo(1100, 2000); cc.lineTo(-20, 2000); cc.closePath(); }, '#e8b48a', { lw: 8 });
        for (let i = 0; i < 6; i++) { const x = 110 + i * 170, a = easeBack(clamp((u - 0.25 - i * 0.28) / 0.35)), an = lerp(-0.15, -Math.PI / 2 + (i % 2 ? 0.1 : -0.1), a), len = 330;
          ellipse(c, x, 1124, 46 * (0.5 + a * 0.6), 20 + a * 26, mix('#e8b48a', '#f6d0b0', a), { lw: 5 });
          const tx = x + Math.cos(an) * len, ty = 1110 + Math.sin(an) * len; line(c, [[x, 1110], [tx, ty]], '#3a2a20', 16);
          if (a > 0.6) { const fx = x + Math.cos(an) * len * 0.62, fy = 1110 + Math.sin(an) * len * 0.62; for (const s of [-1, 1]) { circle(c, fx + s * 13, fy, 10, '#ffffff', { lw: 3 }); circle(c, fx + s * 13, fy + 2, 4, '#2b1f2a', { stroke: null }); } shape(c, cc => { cc.moveTo(fx - 10, fy + 22); cc.quadraticCurveTo(fx, fy + (i % 2 ? 32 : 16), fx + 10, fy + 22); }, null, { lw: 4 }); }
          if (a > 0.1 && a < 0.9) for (let k = 0; k < 3; k++) line(c, [[tx - 30 + k * 30, ty - 30], [tx - 36 + k * 30, ty - 60]], '#ffe060', 4, 1 - a); }
        st.overlay('#ffffff', (1 - sstep(B[1], B[1] + 0.25, t)) * 0.6);
        return;
      }
      // a câmera atravessa a pele: músculos eretores levantando os pelos
      const u = t - tDesce, desce = easeOut(clamp(u / 0.9));
      c.save(); c.translate(0, lerp(600, 0, desce));
      corte(c, t, k => ease(t, tDesce + 1.0 + k * 0.45, tDesce + 1.5 + k * 0.45));
      c.restore();
      palavraImpacto(c, 'FRISSON', 540, 420, clamp((t - tF) / 0.35) + (t > tF + 0.35 ? 1 : 0) * 0, t);
      if (t > tF && t < tF + 0.12) st.overlay('#ffffff', 0.5);
    } };
  },
};

// ================= 3. O CÉREBRO ENTRA EM AÇÃO =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const G = [figurante(1), figurante(2), figurante(3), figurante(5)], tNota = B[2] + 1.0, tBtn = tPalavra('3a', 'recompensa') - 0.2, tDopa = tPalavra('3a', 'dopamina') - 0.5;
    const melodia = c => { c.strokeStyle = '#7af0ff'; c.lineWidth = 5; c.beginPath(); for (let x = -130; x <= 130; x += 6) c.lineTo(x, Math.sin(x * 0.06 + st._t * 6) * 40 * Math.sin(x * 0.012 + 1.6)); c.stroke(); for (let k = 0; k < 3; k++) { const q = (st._t * 0.6 + k / 3) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI); ellipse(c, -90 + k * 80, 60 - q * 120, 12, 9, '#ffe060', { lw: 3 }, -0.4); line(c, [[-78 + k * 80, 58 - q * 120], [-78 + k * 80, 18 - q * 120]], '#ffe060', 4); c.restore(); } };
    const cerebro = c => { const lit = clamp((st._t - tBtn) / 1.5); c.save(); c.scale(1.1, 1.1); shape(c, cc => { cc.moveTo(-200, 40); cc.bezierCurveTo(-240, -120, -60, -170, 0, -110); cc.bezierCurveTo(60, -170, 240, -120, 200, 40); cc.bezierCurveTo(180, 130, 40, 140, 0, 110); cc.bezierCurveTo(-40, 140, -180, 130, -200, 40); cc.closePath(); }, '#e890b0', { lw: 5 }); line(c, [[0, -110], [0, 110]], '#a04a70', 4);
      const nos = [[-140, -40], [-80, 40], [-40, -70], [60, -60], [120, 20], [40, 60], [150, -50], [-120, 70]]; for (let i = 0; i < nos.length; i++) for (let j = i + 1; j < nos.length; j++) if ((i + j) % 3 === 0) line(c, [nos[i], nos[j]], lit > (i / nos.length) ? '#ffe060' : 'rgba(120,40,80,0.5)', 4);
      nos.forEach(([x, y], i) => { const on = lit > i / nos.length; circle(c, x, y, 12, on ? '#fff2a0' : '#c06080', { lw: 3 }); if (on) glow(c, x, y, 50, '#ffd040', 0.7); }); c.restore(); };
    return { desenhar(t) { st._t = t; const ap = win(t, tBtn - 0.1, tBtn, tBtn + 0.5, tBtn + 0.7), u = t - B[2];
      st.setCam(lerp(540, 600, ease(u, 0, 3)), lerp(1000, 1100, ease(u, 0, 3)), u < 0.5 ? lerp(3.5, 1.2, easeOut(u / 0.5)) : lerp(1.2, 1.05, ease(u, 0.5, B[3] - B[2])));
      salaCerebro(st, t, { telas: [null, melodia, null], central: cerebro });
      st.mundo(c => {
        // conexões: luz percorrendo os cabos depois do botão
        const cabos = [[[760, 1340], [760, 1200], [980, 1200], [980, 640]], [[760, 1340], [760, 1180], [100, 1180], [100, 640]], [[760, 1340], [760, 1160], [540, 1160], [540, 1120]]];
        cabos.forEach(cb => { shape(c, cc => cb.forEach(([x, y], i) => i ? cc.lineTo(x, y) : cc.moveTo(x, y)), null, { stroke: '#4a3a5a', lw: 10 });
          if (t > tBtn) { const q = ((t - tBtn) * 0.9) % 1, seg = cb.length - 1, f = q * seg, i = Math.floor(f), fr = f - i, x = lerp(cb[i][0], cb[i + 1][0], fr), y = lerp(cb[i][1], cb[i + 1][1], fr); circle(c, x, y, 12, '#fff2a0', { stroke: null }); glow(c, x, y, 70, '#ffd040', 0.8); } });
        botao(c, 760, SALA.mesa - 40, 'RECOMPENSA', ap, t, '#e8a020');
        const xs = [760, 200, 470, 960]; G.forEach((F, i) => { pose(F, xs[i], SALA.chao + 20, t, i); F.s = 0.85;
          if (i === 0) { F.x = 640; F.ik(-1, -58, -86); F.ik(1, lerp(110, 60, ap), lerp(-300, -240, ap)); F.exp = 'determinado'; F.boca = 'reta'; F.olhar = [0.5, 0.6]; }
          else if (i === 2) { const viu = t > tNota; F.ik(-1, -58, -86); F.ik(1, viu ? 120 : 58, viu ? -380 : -86); F.olhar = [0.3, -1]; F.exp = viu ? 'choque' : 'normal'; F.boca = viu ? 'aberta' : 'reta'; if (viu && t < tNota + 1.5) { c.font = '900 90px Inter, sans-serif'; c.fillStyle = '#ffe060'; c.textAlign = 'center'; c.fillText('!', F.x + 60, SALA.chao - 330); } }
          else { F.ik(-1, -80, -250); F.ik(1, 80, -250); F.olhar = [0, -0.8]; F.exp = t > tDopa ? 'feliz' : 'normal'; F.boca = t > tDopa ? 'aberta' : 'o'; if (t > tDopa) F.jump = Math.abs(Math.sin(t * 6 + i)) * 24; }
          F.draw(c, t); });
        // dopamina: partículas luminosas
        if (t > tDopa) { const r = rng(2); for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, sp = 200 + r() * 500, q = ((t - tDopa) * 0.6 + r()) % 1, d = q * sp * 1.8; const x = 540 + Math.cos(a) * d, y = 950 + Math.sin(a) * d * 0.9; circle(c, x, y, 8 + r() * 6, '#fff2a0', { stroke: null }); glow(c, x, y, 40, '#ffc030', 0.7 * (1 - q)); } }
      });
      st.overlay('#ffffff', (1 - sstep(B[2], B[2] + 0.35, t)) * 0.8);
    } };
  },
};

// ================= 4. POR QUE A PELE SE ARREPIA? =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const P = davi20(), tSinal = tPalavra('4a', 'sistema') - 0.2, tContr = tPalavra('4a', 'músculos') - 0.2, tComp = tPalavra('4a', 'levantarem') - 0.4, tOlha = S('4a')[1] - 0.6;
    return { desenhar(t) { const c = st.c;
      tomadas(t, [
        [B[3], u => { st.setCam(540, 960, 1); const a = ease(t, tContr, tContr + 0.6); corte(c, t, () => a);
          // sinal nervoso (simpático) descendo até os músculos
          const q = clamp((t - tSinal) / 1.4); if (q > 0 && q < 1.05) { shape(c, cc => { cc.moveTo(980, -20); cc.bezierCurveTo(900, 400, 1040, 700, 860, 900); cc.lineTo(160, 880); }, null, { stroke: '#ffe060', lw: 8 }); const pts = [[980, -20], [940, 400], [900, 800], [600, 890], [160, 880]], f = q * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), fr = f - i; const x = lerp(pts[i][0], pts[i + 1][0], fr), y = lerp(pts[i][1], pts[i + 1][1], fr); circle(c, x, y, 18, '#ffffff', { stroke: null }); glow(c, x, y, 120, '#ffe060', 0.9); }
          st.overlay('#ffffff', (1 - sstep(B[3], B[3] + 0.3, t)) * 0.7); }],
        // comparação: pele normal × pele arrepiada
        [tComp, u => { st.setCam(540, 960, 1); corte(c, t, () => 0, { x: 0, w: 540 }); corte(c, t, () => 1, { x: 540, w: 540 }); c.fillStyle = '#f6f2ea'; c.fillRect(534, 0, 12, H);
          for (const [x, ic] of [[270, 0], [810, 1]]) { circle(c, x, 300, 70, ic ? '#ffd040' : '#bfe0ff', { lw: 5 }); if (ic) { for (let k = 0; k < 5; k++) line(c, [[x - 40 + k * 20, 290], [x - 44 + k * 20, 250]], '#2b1f2a', 4); } else line(c, [[x - 40, 300], [x + 40, 300]], '#2b1f2a', 6); } }],
        // ele olha para o próprio braço, surpreso
        [tOlha, u => { pose(P, 760, 1590, t); const [hx, hy] = [760, 1340]; st.setCam(lerp(700, 720, ease(u, 0, 1)), lerp(1400, 1360, ease(u, 0, 1)), lerp(1.9, 2.3, ease(u, 0, 1.5)), 0);
          quarto(st, t, { porta: 0 }); st.mundo(cc => { cama(cc); daviSentado(cc, P, t, { olhaBraco: ease(u, 0, 0.5) }); }); quente(st, 0.5); st.overlay('#ffffff', (1 - sstep(0, 0.25, u)) * 0.6); }],
      ]); } };
  },
};

// ================= 5. O DETALHE MAIS INTERESSANTE =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const A = ancestral(), P = davi20(), tAmeaca = tPalavra('5a', 'parecer') - 0.3, [b0, b1] = S('5b'), tModerno = b0 - 0.2, tClose = b1 + 0.1, tRosto = tClose + 1.6;
    function pelos(c, P, k, t) { if (k <= 0.01) return; const pts = []; for (const s of [-1, 1]) { const { S: Sh, E, H: Hd } = P.armPts(s); for (let j = 0; j <= 4; j++) { const u = j / 4; pts.push([lerp(Sh[0], E[0], u), lerp(Sh[1], E[1], u), s]); pts.push([lerp(E[0], Hd[0], u), lerp(E[1], Hd[1], u), s]); } for (let y = -200; y <= -70; y += 26) pts.push([s * 68, y, s]); }
      pts.forEach(([lx, ly, s], i) => { const [x, y] = P.toWorld(lx, ly), [x2, y2] = P.toWorld(lx + s * (16 + k * 26), ly - 6 - k * 10 + Math.sin(t * 30 + i) * 2 * k); line(c, [[x, y], [x2, y2]], '#3a2414', 4); }); }
    return { desenhar(t) {
      tomadas(t, [
        // ancestral na floresta fria, tremendo, pelos eriçados
        [B[4], u => { const ameaca = t > tAmeaca, inc = ease(t, tAmeaca, tAmeaca + 0.6); st.setCam(lerp(540, 560, ease(u, 0, 4)), lerp(1300, 1360, ease(u, 0, 4)), lerp(1.3, 1.6, ease(u, 0, tModerno - B[4])), 0, [Math.sin(t * 40) * 0.2 * inc * (t < tAmeaca + 0.8 ? 1 : 0), 0]);
          florestaFria(st, t, { lobo: inc });
          st.mundo(c => { pose(A, 540, 1720, t); A.tremor = ameaca ? 0.3 : 0.6; A.s = 1 + 0.14 * inc; if (!ameaca) { A.ik(-1, 40, -200, true); A.ik(1, -40, -205, true); A.frente = [true, true]; A.exp = 'preocupado'; A.boca = 'tremendo'; A.olhar = [0, 0.3]; }
            else { A.ik(-1, -150, -300); A.ik(1, 150, -300); A.exp = 'raiva'; A.boca = 'grito'; A.olhar = [Math.sin(t * 3) * 0.8, 0]; }
            A.draw(c, t); pelos(c, A, ameaca ? 1 : ease(u, 0.6, 1.6) * 0.6, t); for (let k = 0; k < 3; k++) { const q = (t * 0.8 + k / 3) % 1; c.save(); c.globalAlpha = (1 - q) * 0.6 * (1 - inc); cloud(c, 560 + q * 60, 1440 - q * 80, 20 + q * 30, '#ffffff', { seed: k }); c.restore(); } });
          neve(st.c, t, 0.9); st.overlay('#9ab0d8', 0.12); }],
        // hoje: uma simples música faz tudo isso
        [tModerno, u => { pose(P, 760, 1590, t); st.setCam(lerp(760, 720, ease(u, 0, 2)), lerp(1330, 1360, ease(u, 0, 2)), lerp(2.6, 2.2, ease(u, 0, 2)), 0);
          quarto(st, t, { porta: 0 }); st.mundo(cc => { cama(cc); glow(cc, 960, 900, 600, '#ffcf80', 0.25); daviSentado(cc, P, t, { fecha: u < 1.2 ? 1 : 0, sente: 1, olhaBraco: ease(u, 1.2, 1.8), admira: 1 }); const [hx, hy] = P.cabeca(); notas(cc, hx + 150, hy - 40, t, 0.9); });
          quente(st, 0.7); st.overlay('#ffffff', (1 - sstep(0, 0.4, u)) * 0.9); }],
        // close nos pelos arrepiados
        [tClose, u => { st.setCam(540, 960, 1); bracoClose(st.c, t, () => 1, { onda: (u * 0.7) % 1.2 }); notas(st.c, 840, 700, t, 0.8); }],
        // expressão de admiração
        [tRosto, u => { pose(P, 760, 1590, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 20, lerp(4.4, 5.2, ease(u, 0, 1.6)), 0);
          quarto(st, t, { porta: 0 }); st.mundo(cc => { cama(cc); pose(P, 760, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); P.exp = 'normal'; P.olhoTam = 1.15; P.brilhoOlhos = 0; P.boca = 'sorriso'; P.sob = [-10, -10]; P.olhar = [-0.4, 0.5]; sentado(cc, P, 1450, CH, t); fones(cc, P); for (let k = 0; k < 4; k++) { const a = t * 2 + k * 1.57; sparkle(cc, hx + Math.cos(a) * 120, hy + Math.sin(a) * 90, 14, '#ffe060', 0.9); } }); quente(st, 0.7); }],
      ]);
    } };
  },
};
