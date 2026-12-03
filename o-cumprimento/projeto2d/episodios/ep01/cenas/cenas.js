// "O cumprimento" — comédia 2D vertical
import { lerp, clamp, sstep, win, easeInOut, easeOut, easeBack, impulse, rng, TAU } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud } from '../../../motor/desenho.js';
import { ze, outro, figurante, celular2 } from '../../../personagens/elenco.js';
import { W, H, CH, MX, ruaCidade, carrosRua, mercadoDentro, gondola, pilhaCestas, cesta, cestaMao, telaCelular, relogioGira, portaMercado } from '../../../cenarios/cumprimento.js';

const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.2;
const WT = (id, f) => { const [a, b] = S(id); return a + (b - a) * f; };
const B = [0, ini('2c'), ini('3a'), ini('4a'), ini('5a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.2, o = 0) => (((t + o) % f) < 0.1 ? 1 : 0);
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
const rigido = P => { P.ik(-1, -50, -70); P.ik(1, 50, -70); };
function pose(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisc(t, 3.2 + o * 0.3, o); P.squash = Math.sin(t * 2 + o) * 0.012; return P; }
function anda(P, t, vel = 7, amp = 22) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function andaE(P, t, vel = 7) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * 22, -88); }   // anda com a mão direita ocupada
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
const fala = (P, t, o = 0, v = 1) => { const k = Math.sin(t * 15 * v + o) + Math.sin(t * 8.3 * v + o); P.boca = k > 0.5 ? 'grito' : k > -0.4 ? 'aberta' : 'meia'; };
const faixa = (P, x, lane, t, o = 0) => { pose(P, x, CH + 90 + lane * 80, t, o); P.s = 1 + lane * 0.06; return P; };
const cel = P => { P.maoD = celular2(1); P.ik(1, 34, -168); };
const triste = P => { P.exp = 'normal'; P.sobA = [-0.32, 0.32]; P.sob = [-4, -4]; };
// gente passando ao fundo
function fundo(c, gente, t, { y = CH + 20, s = 0.8 } = {}) { gente.forEach((Q, i) => { const sp = (i % 2 ? 1 : -1) * (110 + i * 18), x = ((t * sp + i * 640) % 3400 + 3400) % 3400 - 1100; pose(Q, x, y, t, i); Q.s = s; anda(Q, t + i, 6, 16); Q.olhar = [sp > 0 ? 1 : -1, 0]; Q.boca = i % 3 ? 'reta' : 'sorriso'; Q.draw(c, t); }); }
function suor(c, P, t, a = 1) { if (a <= 0.01) return; const [hx, hy] = P.cabeca(); for (let k = 0; k < 3; k++) { const q = (t * 1.2 + k / 3) % 1, x = hx + (k - 1) * 70 * P.s + 20, y = hy - 60 * P.s + q * 120; c.save(); c.globalAlpha = a * (1 - q); shape(c, cc => { cc.moveTo(x, y - 18); cc.quadraticCurveTo(x + 13, y + 4, x, y + 10); cc.quadraticCurveTo(x - 13, y + 4, x, y - 18); }, '#8fd8ff', { lw: 3 }); c.restore(); } }
function gotas(c, P, t, a = 1) { if (a <= 0.01) return; const [hx, hy] = P.cabeca(); for (let k = 0; k < 6; k++) { const q = (t * 1.6 + k / 6) % 1, an = -Math.PI / 2 + (k - 2.5) * 0.5, x = hx + Math.cos(an) * (90 + q * 160), y = hy + Math.sin(an) * (90 + q * 120) + q * q * 160; c.save(); c.globalAlpha = a * (1 - q); shape(c, cc => { cc.moveTo(x, y - 16); cc.quadraticCurveTo(x + 11, y + 3, x, y + 9); cc.quadraticCurveTo(x - 11, y + 3, x, y - 16); }, '#8fd8ff', { lw: 3 }); c.restore(); } }
function choqueLinhas(c, P, a = 1, r0 = 150, r1 = 230) { if (a <= 0.01) return; const [hx, hy] = P.cabeca(); c.save(); c.globalAlpha = a; for (let k = 0; k < 12; k++) { const an = k / 12 * TAU; line(c, [[hx + Math.cos(an) * r0, hy + Math.sin(an) * r0], [hx + Math.cos(an) * r1, hy + Math.sin(an) * r1]], '#2b1f2a', 6); } c.restore(); }
function exclama(c, x, y, a, s = 1) { if (a <= 0.01) return; const k = easeBack(clamp(a)); c.save(); c.translate(x, y); c.scale(k * s, k * s); rrect(c, -14, -90, 28, 70, 12, '#e2302a', { lw: 5 }); circle(c, 0, 0, 15, '#e2302a', { lw: 5 }); c.restore(); }
function linhasVel(c, x, y, dir, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha = a; for (let k = 0; k < 4; k++) line(c, [[x - dir * (60 + k * 10), y - 120 + k * 50], [x - dir * (160 + k * 20), y - 120 + k * 50]], '#2b1f2a', 5); c.restore(); }
function nota(c, x, y, s, a = 1) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); ellipse(c, 0, 0, 16, 12, '#2b1f2a', { stroke: null }, -0.4); line(c, [[14, -2], [14, -60]], '#2b1f2a', 5); line(c, [[14, -60], [36, -50]], '#2b1f2a', 5); c.restore(); }
function assobio(c, P, t, a = 1) { const [hx, hy] = P.cabeca(); for (let k = 0; k < 2; k++) nota(c, hx + 90 + k * 40, hy - 40 - ((t * 70 + k * 50) % 130), 0.8, a * 0.75); }
function coracao(c, P, t, a = 1, f = 9) { if (a <= 0.01) return; const [x, y] = P.toWorld(-24, -175); const b = Math.pow(Math.abs(Math.sin(t * f * 0.5)), 6), k = (0.55 + 0.45 * b) * P.s; c.save(); c.globalAlpha *= a; c.translate(x - b * 10, y); c.scale(k, k); shape(c, cc => { cc.moveTo(0, 22); cc.bezierCurveTo(-46, -6, -30, -46, 0, -24); cc.bezierCurveTo(30, -46, 46, -6, 0, 22); cc.closePath(); }, '#e2302a', { lw: 5 }); ellipse(c, -14, -18, 7, 4, 'rgba(255,255,255,0.7)', { stroke: null }, -0.6); c.restore(); if (b > 0.5) for (const s of [-1, 1]) line(c, [[x + s * 40, y - 30], [x + s * 56, y - 44]], '#2b1f2a', 4, a); }
function desenhaPar(c, A, Bp, t) { [A, Bp].sort((p, q) => p.y - q.y).forEach(P => P.draw(c, t)); }
// câmera que põe o ponto (fx,fy) do mundo no ponto (rx,ry) da tela
const camEm = (st, fx, fy, z, rx = 540, ry = 960, rot = 0, shk = [0, 0]) => st.setCam(fx - (rx - 540) / z, fy - (ry - 960) / z, z, rot, shk);
// tela dividida: cada parte = [x, y, w, h, fn]
function split(st, partes) { const c = st.c; for (const [x, y, w, h, fn] of partes) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(x + w / 2, y + h / 2); c.restore(); } for (const [x, y, w, h] of partes.slice(1)) { const vert = x > 0; c.save(); c.fillStyle = '#ffffff'; if (vert) c.fillRect(x - 7, 0, 14, H); else c.fillRect(0, y - 7, W, 14); c.fillStyle = '#2b1f2a'; if (vert) c.fillRect(x - 2, 0, 4, H); else c.fillRect(0, y - 2, W, 4); c.restore(); } }
function feixe(st, t, a, P) { if (a <= 0.01) return; const c = st.c, k = st.cam, z = k.zoom; const [px, py] = P.cabeca(); const sx = (px - k.x) * z + 540, sy = (py - k.y) * z + 960;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45 * a; const g = c.createLinearGradient(0, 0, 0, sy + 300); g.addColorStop(0, '#fff2b0'); g.addColorStop(1, 'rgba(255,230,150,0.2)'); c.fillStyle = g; c.beginPath(); c.moveTo(sx - 90, -50); c.lineTo(sx + 90, -50); c.lineTo(sx + 230 * z, sy + 260 * z); c.lineTo(sx - 230 * z, sy + 260 * z); c.closePath(); c.fill(); c.restore();
  for (let i = 0; i < 6; i++) cloud(c, sx + (i - 2.5) * 220 + (i < 3 ? -1 : 1) * a * 120, 60 + (i % 2) * 70, 120, '#ffffff', { seed: i + 2, stroke: '#2b1f2a', lw: 4, alpha: a });
  glow(c, sx, 40, 260, '#fff6c8', a); for (let k2 = 0; k2 < 10; k2++) sparkle(c, sx + Math.sin(k2 * 2.1 + t) * 120 * z, ((k2 * 140 + t * 300) % (sy + 100)), 10, '#fff8d0', a); }
const espiao = (st, a) => { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.35 * a; c.fillStyle = '#4a7aa0'; c.fillRect(0, 0, W, H); c.restore(); };
const cinza = (st, a) => { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); };

// ================= 1. O ENCONTRO (rua movimentada) =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 0].map(figurante), [a2] = S('2a'), [b2] = S('2b'), tRev = 3.0, tSplit = a2 - 0.1;
    const zX = t => -200 + t * 100, oX = t => 1700 - t * 100;
    return { desenhar(t) { tomadas(t, [
      // andando tranquilo, assobiando
      [0, u => { const x = zX(t); camEm(st, x + 80, 1330, 1.5); ruaCidade(st, t);
        st.mundo(c => { fundo(c, G, t); faixa(Z, x, 0, t); anda(Z, t, 6.5, 18); Z.olhar = [0.6, -0.1]; Z.boca = 'bico'; Z.headTilt = Math.sin(t * 3) * 0.05; Z.draw(c, t); assobio(c, Z, t); }); carrosRua(st, t); }],
      // a câmera revela o conhecido vindo na direção contrária
      [tRev, u => { const x = zX(t), ox = oX(t); camEm(st, lerp(x + 80, (x + ox) / 2, ease(u, 0, 1.2)), 1330, lerp(1.5, 0.8, ease(u, 0, 1.2))); ruaCidade(st, t);
        st.mundo(c => { fundo(c, G, t); faixa(Z, x, 0, t); anda(Z, t, 6.5, 18); Z.olhar = [0.6, -0.1]; Z.boca = 'bico'; faixa(O, ox, 0, t, 2); anda(O, t, 6.5, 18); O.olhar = [-0.6, 0]; O.boca = 'sorriso'; desenhaPar(c, Z, O, t); assobio(c, Z, t); }); carrosRua(st, t); }],
      // tela dividida: a câmera aproxima devagar os rostos
      [tSplit, u => { const x = zX(t), ox = oX(t), reconhece = t > b2, z = lerp(2.2, 4.0, ease(t, tSplit, b2)) + (reconhece ? impulse(t, b2, 0.8, 0.35) : 0);
        const zePose = () => { faixa(Z, x, 0, t); Z.olhar = [1, 0]; if (!reconhece) { anda(Z, t, 6.5, 18); Z.boca = 'sorriso'; if (t > a2 + 0.5) { Z.palp = 0.42; Z.aperta = 0.35; Z.headTilt = 0.08; Z.boca = 'reta'; } } else { rigido(Z); Z.exp = 'choque'; Z.olhoTam = 1.45; Z.pupila = 0.55; Z.boca = 'tremendo'; Z.squash = -0.04; Z.tremor = 0.25; } };
        const oPose = () => { faixa(O, ox, 0, t, 2); O.olhar = [-1, 0]; if (!reconhece) { anda(O, t, 6.5, 18); O.boca = 'sorriso'; } else { rigido(O); O.exp = 'choque'; O.olhoTam = 1.45; O.pupila = 0.55; O.boca = 'tremendo'; O.squash = -0.04; O.tremor = 0.25; } };
        zePose(); oPose();
        split(st, [[0, 0, W, H / 2, (rx, ry) => { const [hx, hy] = Z.cabeca(); camEm(st, hx, hy + 10, z, rx, ry); ruaCidade(st, t, { carros: false }); st.mundo(c => { Z.draw(c, t); if (reconhece) { choqueLinhas(c, Z, 1 - clamp((t - b2) / 0.8)); exclama(c, hx + 120, hy - 80, clamp((t - b2) / 0.2), 0.8); } }); }],
                   [0, H / 2, W, H / 2, (rx, ry) => { const [hx, hy] = O.cabeca(); camEm(st, hx, hy + 10, z, rx, ry); ruaCidade(st, t, { carros: false }); st.mundo(c => { O.draw(c, t); if (reconhece) { choqueLinhas(c, O, 1 - clamp((t - b2) / 0.8)); exclama(c, hx - 120, hy - 80, clamp((t - b2) / 0.2), 0.8); } }); }]]);
        st.overlay('#ffffff', win(t, b2 - 0.05, b2, b2 + 0.02, b2 + 0.2) * 0.7); }],
    ]); } };
  },
};

// ================= 2. A FUGA DO CUMPRIMENTO =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 0].map(figurante), [c0] = S('2c'), [d0, d1] = S('2d'), [e0] = S('2e'), [f0, f1] = S('2f');
    const tSaca = c0 + 0.75, tCel = d0 - 0.1, tUrg = WT('2d', 0.17), tReac = tUrg + 1.0, tCeu = WT('2d', 0.43), tChao = WT('2d', 0.565), tVit = WT('2d', 0.65), tMenos = WT('2d', 0.78);
    // ação "de disfarce" para o personagem P (k = qual ação)
    const disfarce = (P, k, t, o) => {
      if (k === 'cel') { cel(P); P.olhar = [0.1, 0.9]; P.headTilt = 0.06 * (o ? -1 : 1); P.palp = 0.15; P.boca = 'reta'; }
      if (k === 'ceu') { baixo(P); P.olhar = [0.3 * (o ? -1 : 1), -1]; P.headY = -6; P.boca = 'bico'; P.ik(-1, -60, -110); }
      if (k === 'vit') { P.olhar = [o ? 0.8 : -0.8, -0.5]; P.ik(-1, -78, -348 + Math.sin(t * 16) * 12); P.ik(1, 58, -86); P.boca = 'sorriso'; P.headTilt = (o ? 1 : -1) * 0.12; }
      if (k === 'chao') { baixo(P); P.olhar = [0, 1]; P.headY = 8; P.boca = 'reta'; }
    };
    return { desenhar(t) { tomadas(t, [
      // "atuação": os dois sacam o celular ao mesmo tempo
      [B[1], u => { const zx = 330 + Math.max(0, t - tSaca) * 30, ox = 930 - Math.max(0, t - tSaca) * 30; camEm(st, 630, 1330, 1.05, 540, 960, Math.sin(t * 1.5) * 0.04); ruaCidade(st, t);
        st.mundo(c => { fundo(c, G, t); faixa(Z, zx, 0, t); faixa(O, ox, 0, t, 2);
          for (const [P, o] of [[Z, 0], [O, 1]]) { P.olhar = [o ? -1 : 1, 0]; if (t < tSaca) { rigido(P); P.exp = 'choque'; P.olhoTam = 1.3; P.boca = 'tremendo'; P.tremor = 0.15; } else { cel(P); andaE(P, t, 4); P.olhar = [0, 0.9]; P.boca = 'reta'; P.palp = 0.1; } }
          desenhaPar(c, Z, O, t); for (const [P, d] of [[Z, 1], [O, -1]]) linhasVel(c, P.x + d * 120, P.y - 140, -d, win(t, tSaca - 0.05, tSaca, tSaca + 0.25, tSaca + 0.45)); coracao(c, Z, t, t > tSaca ? 1 : 0); coracao(c, O, t, t > tSaca ? 1 : 0); }); carrosRua(st, t); espiao(st, sstep(tSaca - 0.2, tSaca + 0.3, t) * 0.6); }],
      // olha pro celular (médio)
      [tCel, u => { faixa(Z, 300 + (t - tSaca) * 30, 0, t); cel(Z); andaE(Z, t, 4); Z.olhar = [Math.sin(t * 5) > 0.6 ? 1 : 0.1, 0.9]; Z.boca = 'reta'; const [hx, hy] = Z.cabeca(); camEm(st, hx, hy + 150, 2.6); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t); Z.draw(c, t); }); carrosRua(st, t); }],
      // a mensagem "urgente" (tela sem texto legível)
      [tUrg, u => { faixa(Z, 300, 0, t); const [hx, hy] = Z.cabeca(); camEm(st, hx, hy, 2.6); ruaCidade(st, t, { carros: false }); st.mundo(c => fundo(c, G, t)); st.overlay('#000', 0.35); telaCelular(st.c, 540 + Math.sin(t * 30) * 3, 1000, 1.25 * (1 + 0.03 * u), t, { urgente: 1, digita: u > 0.25 ? 1 : 0 }); }],
      // reação exagerada de quem recebeu uma bomba
      [tReac, u => { faixa(Z, 330, 0, t); cel(Z); Z.olhar = [0, 0.8]; Z.exp = 'choque'; Z.olhoTam = 1.3; Z.boca = 'o'; Z.ik(-1, -70, -300); Z.headY = Math.sin(t * 14) * 6; const [hx, hy] = Z.cabeca(); camEm(st, hx, hy + 120, 3.0); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t); Z.draw(c, t); }); }],
      // olha pro céu (câmera baixa)
      [tCeu, u => { faixa(Z, 360, 0, t); disfarce(Z, 'ceu', t, 0); const [hx, hy] = Z.cabeca(); camEm(st, hx, hy - u * 40, 1.0, 540, 1560); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t); Z.draw(c, t); assobio(c, Z, t); for (let k = 0; k < 3; k++) { const bx = 200 + ((t * 160 + k * 300) % 900), by = 700 + k * 60; line(c, [[bx - 20, by], [bx, by + 10 * Math.sin(t * 12 + k)], [bx + 20, by]], '#2b1f2a', 4); } }); }],
      // pro chão (chuta uma pedrinha)
      [tChao, u => { faixa(Z, 380, 0, t); disfarce(Z, 'chao', t, 0); const [hx, hy] = Z.cabeca(); camEm(st, hx + 40, hy + 220, 2.1); ruaCidade(st, t); st.mundo(c => { Z.draw(c, t); circle(c, 470 + u * 220, CH + 120 - Math.sin(clamp(u * 2) * Math.PI) * 50, 10, '#8a8478', { lw: 3 }); }); }],
      // pra qualquer porra: a vitrine e o cabelo
      [tVit, u => { faixa(Z, 330, -1, t); disfarce(Z, 'vit', t, 0); const [hx, hy] = Z.cabeca(); camEm(st, hx - 120, hy + 150, 1.9); ruaCidade(st, t); st.mundo(c => { Z.draw(c, t); sparkle(c, hx - 320, hy - 40, 16, '#ffffff', Math.abs(Math.sin(t * 5))); }); }],
      // menos pra cara da pessoa
      [tMenos, u => { const zx = 380 + u * 60, ox = 900 - u * 60; camEm(st, 640, 1330, 1.2); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t, { s: 0.7, y: CH + 10 }); faixa(Z, zx, 0.6, t); faixa(O, ox, 0.6, t, 2); cel(Z); andaE(Z, t, 4); cel(O); andaE(O, t, 4);
          const olhos = [[-1, -0.6], [0, -1], [-1, 0.5], [0, 1], [-1, 0]]; Z.olhar = olhos[Math.floor(t * 6) % olhos.length]; Z.olhoTam = 1.2; Z.suor = 1; Z.boca = 'tremendo'; O.olhar = [0.3, 0.9]; O.boca = 'reta';
          desenhaPar(c, Z, O, t); suor(c, Z, t); const [h1x, h1y] = Z.cabeca(), [h2x] = O.cabeca(); c.save(); c.setLineDash([16, 14]); line(c, [[h1x + 90, h1y], [h2x - 90, h1y]], '#e2302a', 5, 0.8); c.restore(); circle(c, (h1x + h2x) / 2, h1y, 40, null, { stroke: '#e2302a', lw: 8 }); line(c, [[(h1x + h2x) / 2 - 28, h1y + 28], [(h1x + h2x) / 2 + 28, h1y - 28]], '#e2302a', 8); }); carrosRua(st, t); }],
      // e ela está fazendo exatamente a mesma coisa: cortes rápidos alternados
      [e0 - 0.1, u => { const seq = ['cel', 'cel', 'ceu', 'ceu', 'vit', 'vit', 'chao'], d = 0.42, k = Math.floor(u / d);
        if (k < seq.length) { const P = k % 2 ? Z : O, o = k % 2 ? 0 : 1; faixa(P, 540, 0, t, o * 2); disfarce(P, seq[k], t, o); const [hx, hy] = P.cabeca(); const dz = impulse(u, k * d, 0.3, 0.2); camEm(st, hx, hy + (seq[k] === 'ceu' ? 60 : 130), 2.7 + dz, 540, 960, (k % 2 ? 1 : -1) * 0.04); ruaCidade(st, t); st.mundo(c => { P.draw(c, t); if (seq[k] === 'ceu') assobio(c, P, t); }); }
        else split(st, [[0, 0, W / 2, H, (rx, ry) => { faixa(O, 540, 0, t, 2); disfarce(O, 'vit', t, 1); O.olhar = [0.9, -0.4]; const [hx, hy] = O.cabeca(); camEm(st, hx, hy + 120, 2.4, rx, ry); ruaCidade(st, t); st.mundo(c => O.draw(c, t)); }],
                        [W / 2, 0, W / 2, H, (rx, ry) => { faixa(Z, 540, 0, t); disfarce(Z, 'vit', t, 0); Z.olhar = [-0.9, -0.4]; const [hx, hy] = Z.cabeca(); camEm(st, hx, hy + 120, 2.4, rx, ry); ruaCidade(st, t); st.mundo(c => Z.draw(c, t)); }]]);
        st.overlay('#ffffff', win(u % d, 0, 0.02, 0.04, 0.12) * 0.35); }],
      // dois agentes secretos se cruzando
      [f0 - 0.15, u => { const T = f1 - f0 + 0.6, m = ease(u, 0.2, T), zx = lerp(250, 830, m), ox = lerp(830, 250, m), cruz = u > 0.2 + T * 0.5;
        camEm(st, 540, 1330, 1.5); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t, { s: 0.7, y: CH + 10 });
          faixa(Z, zx, -1, t); faixa(O, ox, 0.6, t, 2);
          for (const [P, d] of [[Z, 1], [O, -1]]) { P.walk = t * 3.2; P.ik(-1, -100, -215 + Math.sin(t * 6.4) * 25); P.ik(1, 100, -215 - Math.sin(t * 6.4) * 25); P.jump = Math.abs(Math.sin(t * 3.2)) * 26; P.lean = d * 0.05; P.olhar = [cruz ? d : -d, 0]; P.boca = 'reta'; P.palp = 0.35; P.suor = 1; P.olhoTam = 1.1; }
          // holofotes de espionagem
          c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const sx = 540 + Math.sin(t * 1.7 + k * 2) * 420; c.globalAlpha = 0.16; c.fillStyle = '#fff6c0'; c.beginPath(); c.moveTo(sx + (k ? 300 : -300), 300); c.lineTo(sx + 160, CH + 200); c.lineTo(sx - 160, CH + 200); c.closePath(); c.fill(); } c.restore();
          desenhaPar(c, Z, O, t); coracao(c, Z, t, 1, 12); coracao(c, O, t, 1, 12); suor(c, Z, t); suor(c, O, t);
          c.save(); c.globalAlpha = 0.5; c.setLineDash([10, 16]); line(c, [[zx - 260, CH + 30], [zx - 60, CH + 30]], '#ffffff', 5); line(c, [[ox + 60, CH + 170], [ox + 260, CH + 170]], '#ffffff', 5); c.restore(); });
        carrosRua(st, t, 0.4); espiao(st, 1); st.c.save(); st.c.fillStyle = '#000'; st.c.fillRect(0, 0, W, 150); st.c.fillRect(0, H - 150, W, 150); st.c.restore(); }],
    ]); } };
  },
};

// ================= 3. O DESTINO DESGRAÇADO =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 0].map(figurante), [a0] = S('3a'), [b0, b1] = S('3b'), [c0, c1] = S('3c'), [d0, d1] = S('3d');
    const tCeu = a0 + 1.0, tRel = b0 + 0.05, tPorta = tRel + 0.8, tDentro = tPorta + 1.05, tEsq = c0 - 0.4, tOlhos = d0 - 0.05, tCai = d0 + 0.75, GX = 760;
    return { desenhar(t) { tomadas(t, [
      // alívio: passou!
      [B[2], u => { faixa(Z, 420 + u * 60, 0, t); andaE(Z, t, 5); Z.maoD = null; Z.ik(1, 40, -340); Z.exp = 'fechado'; Z.boca = 'aberta'; Z.squash = -0.02 * Math.sin(t * 3); const [hx, hy] = Z.cabeca(); camEm(st, hx, hy + 140, 2.3); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t); Z.draw(c, t); cloud(c, hx + 110, hy + 40 - u * 30, 30 + u * 20, '#ffffff', { seed: 3, stroke: '#2b1f2a', lw: 3, alpha: 0.85 * (1 - clamp(u)) }); }); }],
      // ...mas lá de cima, o destino aponta pra ele
      [tCeu, u => { faixa(Z, 540, 0, t); baixo(Z); Z.olhar = [0, -1]; Z.boca = 'o'; Z.exp = 'choque'; camEm(st, 540, lerp(-200, 1050, ease(u, 0.15, 1.2)), lerp(0.7, 1.05, ease(u, 0.15, 1.2))); ruaCidade(st, t); st.mundo(c => { fundo(c, G, t); Z.draw(c, t); }); feixe(st, t, sstep(0, 0.4, u), Z); st.overlay('#5a3a8a', 0.12 * sstep(0.6, 1.2, u)); }],
      // cinco minutos depois (relógio girando)
      [tRel, u => { ruaCidade(st, t); st.overlay('#2b1f2a', 0.75); relogioGira(st.c, 540, 960, 300, clamp(u / 0.8)); }],
      // entra no mercado
      [tPorta, u => { const abre = win(u, 0.15, 0.4, 0.8, 1.05), zx = lerp(560, MX, ease(u, 0, 0.85)); camEm(st, MX - 120, 1300, 1.3); ruaCidade(st, t, { abre });
        st.mundo(c => { fundo(c, G, t); faixa(Z, zx, -1, t); anda(Z, t, 6.5, 18); Z.olhar = [1, -0.2]; Z.boca = 'sorriso'; Z.alpha = 1 - sstep(0.75, 1.0, u); Z.draw(c, t); }); carrosRua(st, t); }],
      // lá dentro: pega a cestinha e passeia tranquilo
      [tDentro, u => { const zx = lerp(-120, 330, ease(u, 0, 1.2)); camEm(st, zx + 140, 1320, 1.7); mercadoDentro(st, t);
        st.mundo(c => { pilhaCestas(c, 40, CH + 60); faixa(Z, zx, 0, t); if (u < 0.45) { anda(Z, t, 6.5, 18); } else { andaE(Z, t, 6); Z.maoD = cestaMao; Z.ik(1, 70, -120); } Z.olhar = [0.8, -0.4]; Z.boca = 'bico'; Z.draw(c, t); assobio(c, Z, t); }); }],
      // vira a esquina da gôndola... E QUEM TÁ LÁ?
      [tEsq, u => { const tSai = c1 - 0.3, zx = Math.min(lerp(180, 480, clamp(u / 1.25)), 480), ox = mov(t, tSai, tSai + 0.3, 1060, 800), para = t > tSai + 0.2;
        camEm(st, lerp(500, 640, ease(u, 0, 1.2)), 1320, lerp(1.4, 1.75, ease(u, 0, 1.5))); mercadoDentro(st, t);
        st.mundo(c => { faixa(O, ox, 0, t, 2); O.ik(-1, -60, -88); O.ik(1, 140, -300); O.olhar = para ? [-1, 0] : [0.8, -0.5]; O.boca = para ? 'o' : 'reta'; if (para) { O.exp = 'choque'; O.olhoTam = 1.4; } O.draw(c, t);
          faixa(Z, zx, 0, t); Z.maoD = cestaMao; if (!para) { andaE(Z, t, 6); Z.ik(1, 70, -120); Z.boca = 'bico'; Z.olhar = [1, -0.3]; } else { Z.ik(1, 70, -120); Z.ik(-1, -58, -86); Z.exp = 'choque'; Z.olhoTam = 1.4; Z.boca = 'o'; Z.olhar = [1, 0]; } Z.draw(c, t); if (!para) assobio(c, Z, t);
          gondola(c, 1010, CH + 200); if (para) { choqueLinhas(c, Z, 1 - clamp((t - tSai - 0.2) / 0.6)); exclama(c, 400, 1050, clamp((t - tSai - 0.2) / 0.2)); exclama(c, 880, 1050, clamp((t - tSai - 0.25) / 0.2)); } });
        st.overlay('#ffffff', win(t, tSai + 0.15, tSai + 0.2, tSai + 0.22, tSai + 0.4) * 0.6); }],
      // zoom dramático nos olhos dos dois
      [tOlhos, u => { const zz = lerp(7, 9.5, easeOut(clamp(u / 0.7))), sh = [Math.sin(t * 70) * 0.4, Math.cos(t * 60) * 0.3];
        faixa(Z, 480, 0, t); faixa(O, 800, 0, t, 2);
        for (const P of [Z, O]) { P.exp = 'choque'; P.olhoTam = 1.5; P.pupila = 0.35; P.piscar = 0; P.boca = 'o'; }
        Z.olhar = [1, 0]; O.olhar = [-1, 0];
        split(st, [[0, 0, W, H / 2, (rx, ry) => { const [ex, ey] = Z.olhoMundo(1); camEm(st, ex - 30, ey, zz, rx, ry, 0, sh); mercadoDentro(st, t); st.mundo(c => Z.draw(c, t)); }],
                   [0, H / 2, W, H / 2, (rx, ry) => { const [ex, ey] = O.olhoMundo(-1); camEm(st, ex + 30, ey, zz, rx, ry, 0, sh); mercadoDentro(st, t); st.mundo(c => O.draw(c, t)); }]]);
        st.overlay('#e2302a', 0.12 + 0.08 * Math.sin(t * 30)); st.overlay('#ffffff', win(u, 0, 0.02, 0.05, 0.2) * 0.7); }],
      // a cestinha cai em câmera lenta... silêncio
      [tCai, u => { const q = u * 0.35;
        faixa(Z, 480, 0, t); faixa(O, 800, 0, t, 2);
        for (const P of [Z, O]) { rigido(P); P.exp = 'choque'; P.olhoTam = 1.35; P.pupila = 0.5; P.piscar = 0; P.boca = 'tremendo'; P.squash = 0; }
        Z.olhar = [1, 0]; O.olhar = [-1, 0]; Z.ik(1, 72, -110 + q * 30);
        const [mx, my] = Z.mao(1); camEm(st, 610, lerp(1330, 1400, q), lerp(1.8, 2.1, q)); mercadoDentro(st, t);
        st.mundo(c => { desenhaPar(c, Z, O, t); cesta(c, mx + q * 20, my + 66 + q * q * 900, 0.9, q * 0.8, true); gondola(c, 1010 + 200, CH + 200); });
        cinza(st, 0.75); }],
    ]); } };
  },
};

// ================= 4. O CUMPRIMENTO FALSO =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const Z = ze(), O = outro(), [a0] = S('4a'), [b0, b1] = S('4b'), [c0, c1] = S('4c'), [d0, d1] = S('4d'), [e0, e1] = S('4e');
    const ZX = 480, OX = 800, tSorri = b0 + 0.9, tOi = c0 - 0.15, tIrmao = d0 - 0.15, tMao = e0 - 0.2, tForca = e1 - 1.0;
    const parado = (P, o) => { const x = o ? OX : ZX; faixa(P, x, 0, 0, o * 2); P.olhar = [o ? -1 : 1, 0]; P.piscar = 0; };
    return { desenhar(t) { tomadas(t, [
      // a cestinha bate no chão: não tem escapatória (prateleiras se fechando)
      [B[3], u => { parado(Z, 0); parado(O, 1); for (const P of [Z, O]) { rigido(P); P.exp = 'choque'; P.olhoTam = 1.3; P.boca = 'tremendo'; P.tremor = 0.1; }
        const fecha = ease(u, 0.3, 1.4); camEm(st, 640, 1340, lerp(2.0, 2.4, fecha), 540, 960, 0, [impulse(u, 0.25, 0.8, 0.25), 0]); mercadoDentro(st, t);
        st.mundo(c => { desenhaPar(c, Z, O, t); const qy = Math.min(u * 4, 1); cesta(c, 520, CH + 150 - Math.abs(Math.sin(clamp((u - 0.25) * 6) * Math.PI)) * 30 * (1 - clamp(u - 0.25)), 0.9, 0.8 - clamp(u * 3) * 0.6, true, 0); for (let k = 0; k < 3; k++) circle(c, 520 + (k - 1) * 30 + clamp(u - 0.25) * (k - 1) * 260, CH + 170 - Math.abs(Math.sin(clamp(u - 0.25) * 9 + k)) * 30 * (1 - clamp(u - 0.25)), 18, ['#f08a30', '#e2302a', '#35a868'][k], { lw: 3 });
          gondola(c, lerp(-100, 360, fecha), CH + 260, 1.1); gondola(c, lerp(1400, 960, fecha), CH + 260, 1.1); });
        st.vignette(0.5 * fecha); cinza(st, 0.75 * (1 - clamp(u / 0.4))); }],
      // se olham... e nasce o sorriso falso
      [b0 - 0.1, u => { parado(Z, 0); parado(O, 1); const forc = sstep(tSorri, tSorri + 0.7, t);
        for (const [P, o] of [[Z, 0], [O, 1]]) { baixo(P); P.boca = forc > 0.3 ? 'forcado' : 'tremendo'; P.sorrisoW = 0.7 + forc * 0.5; P.tremeSorriso = 1; P.olhoTam = 1.2; P.palp = forc * 0.15; P.aperta = Math.sin(t * 9 + o) > 0.85 ? 0.6 : 0; P.suor = forc; P.blush = 0.6; P.ik(-1, -60, -90); }
        Z.squash = -0.02 * forc; camEm(st, 640, 1300, lerp(1.9, 2.2, ease(u, 0, 3))); mercadoDentro(st, t); st.mundo(c => { desenhaPar(c, Z, O, t); suor(c, Z, t, forc); suor(c, O, t, forc); }); }],
      // "Ôôô, quanto tempo!" — aceno exageradamente animado
      [tOi, u => { parado(Z, 0); parado(O, 1);
        for (const [P, o] of [[Z, 0], [O, 1]]) { const d = o ? -1 : 1, w = Math.sin(t * 13 + o); P.ik(d, d * (120 + w * 50), -420 + Math.abs(w) * 20); P.ik(-d, -d * 90, -200); P.boca = (Math.floor(t * 7 + o) % 2) ? 'aberta' : 'grito'; P.exp = 'feliz'; P.lean = -d * 0.07 - d * 0.03 * Math.sin(t * 6); P.jump = Math.abs(Math.sin(t * 6 + o)) * 18; P.blush = 0.8; }
        camEm(st, 640, 1260, lerp(1.7, 1.9, u / 2)); mercadoDentro(st, t);
        st.mundo(c => { for (let k = 0; k < 12; k++) sparkle(c, 640 + Math.cos(k * 2.3 + t * 2) * (260 + (k % 3) * 60), 1080 + Math.sin(k * 1.7 + t * 2.5) * 220, 14 + (k % 3) * 4, ['#ffe060', '#ff9ac0', '#ffffff'][k % 3], 0.9); desenhaPar(c, Z, O, t); });
        st.overlay('#ffb0d0', 0.1); }],
      // "IRMÃO, EU TE VI HÁ CINCO MINUTOS!" — o grito interno atrás do sorriso
      [tIrmao, u => { const dz = (d1 - d0 + 0.15) * 0.62, P = u < dz ? Z : O, o = u < dz ? 0 : 1; parado(P, o); baixo(P); P.boca = 'forcado'; P.sorrisoW = 1.3; P.tremeSorriso = 1; P.olhoTam = 1.25; P.aperta = Math.sin(t * 25) > 0.2 ? 0.55 : 0.1; P.veia = 1; P.vermelho = 0.35 + 0.2 * Math.sin(t * 12); P.tremor = 0.2; P.suor = 1; P.olhar = [o ? -0.5 : 0.5, 0];
        const [hx, hy] = P.cabeca(); camEm(st, hx, hy + 40, lerp(4.2, 5.6, easeOut(clamp((o ? u - dz : u) / 0.5))), 540, 960, 0, [Math.sin(t * 60) * 0.5, Math.cos(t * 50) * 0.4]); mercadoDentro(st, t);
        st.mundo(c => { P.draw(c, t); suor(c, P, t); }); st.overlay('#e2302a', 0.14 + 0.08 * Math.sin(t * 24)); }],
      // o aperto de mão desajeitado (e longo demais)
      [tMao, u => { parado(Z, 0); parado(O, 1); const fase = u < 0.75 ? 0 : u < 1.45 ? 1 : 2, aperto = fase === 2, forca = t > tForca;
        for (const [P, o] of [[Z, 0], [O, 1]]) { P.boca = 'forcado'; P.sorrisoW = 1.15; P.tremeSorriso = 1; P.olhoTam = 1.2; P.suor = 1; P.blush = 0.7; P.olhar = [o ? -1 : 1, Math.sin(t * 3) * 0.3]; }
        const mao = (P, d) => P.ik(d, d * 150, -160), abraco = (P, d) => { P.ik(-1, -170, -250); P.ik(1, 170, -250); };
        if (fase === 0) { mao(Z, 1); Z.ik(-1, -58, -86); abraco(O, -1); }
        else if (fase === 1) { abraco(Z, 1); mao(O, -1); O.ik(1, 58, -86); }
        else { const sh = Math.sin(t * 15) * (forca ? 40 : 28); Z.ik(1, 160, -160 + sh); O.ik(-1, -160, -160 + sh); Z.ik(-1, -58, -86); O.ik(1, 58, -86); Z.squash = Math.sin(t * 15) * 0.02; O.squash = -Math.sin(t * 15) * 0.02; }
        if (forca) { Z.tremor = 0.35; Z.vermelho = 0.45; Z.veia = 0.8; Z.lean = 0.04; Z.aperta = 0.4; }
        const z = forca ? lerp(1.75, 3.3, ease(t, tForca, tForca + 0.8)) : 1.75, [hx, hy] = Z.cabeca();
        camEm(st, forca ? lerp(640, hx + 60, ease(t, tForca, tForca + 0.8)) : 640, forca ? lerp(1290, hy + 120, ease(t, tForca, tForca + 0.8)) : 1290, z, 540, 960, 0, [forca ? Math.sin(t * 40) * 0.3 : 0, 0]); mercadoDentro(st, t);
        st.mundo(c => { desenhaPar(c, Z, O, t); if (aperto) { gotas(c, Z, t); gotas(c, O, t + 0.3); const [mx, my] = Z.mao(1); for (let k = 0; k < 3; k++) line(c, [[mx - 30 + k * 30, my - 50], [mx - 30 + k * 30, my - 80]], '#2b1f2a', 4, 0.6); } else { const [m1x, m1y] = Z.mao(1); exclama(c, 640, 1000, clamp(((u % 0.75)) / 0.2) * 0.8, 0.7); } }); }],
    ]); } };
  },
};

// ================= 5. A CONCLUSÃO =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const Z = ze(), O = outro(), G = [1, 2, 3, 4, 0].map(figurante), [a0, a1] = S('5a'), [b0, b1] = S('5b');
    const tSai = a0 - 0.05, tFecha = a0 + 1.2, tMorre = tFecha + 0.35, tCam = a1 + 0.05, tZoom = b1 - 0.6;
    return { desenhar(t) { tomadas(t, [
      // sai do mercado ainda sorrindo... a porta fecha... o sorriso morre
      [B[4], u => { const abre = win(t, tSai, tSai + 0.3, tFecha, tFecha + 0.3), zx = mov(t, tSai + 0.1, tFecha + 0.2, MX + 30, MX - 340), morto = t > tMorre;
        camEm(st, lerp(MX - 160, zx, ease(t, tFecha, tMorre + 0.4)), lerp(1320, 1280, ease(t, tMorre, tCam)), lerp(1.4, 2.4, ease(t, tMorre, tCam)), 540, 960, 0, [impulse(t, tFecha + 0.3, 0.3, 0.2), 0]); ruaCidade(st, t, { abre });
        st.mundo(c => { fundo(c, G, t); faixa(Z, zx, -0.4, t); Z.maoD = null;
          if (!morto) { if (t < tFecha + 0.2) anda(Z, t, 6.5, 18); Z.boca = 'forcado'; Z.sorrisoW = 1.1; Z.tremeSorriso = 1; Z.olhar = [1, 0]; Z.ik(1, 150 + Math.sin(t * 12) * 30, -400); Z.blush = 0.6; }
          else { baixo(Z); Z.ik(1, 58, -86); Z.boca = 'reta'; Z.palp = 0.5; Z.olhoTam = 0.95; Z.olhar = [lerp(1, 0, ease(t, tMorre + 0.4, tCam)), 0]; Z.squash = -0.01; }
          Z.draw(c, t); if (morto) { const [hx, hy] = Z.cabeca(); for (let k = 0; k < 3; k++) circle(c, hx + 120, hy - 70 - k * 30, 5 + k * 2, '#2b1f2a', { stroke: null, alpha: clamp((t - tMorre - k * 0.15) / 0.2) }); } });
        carrosRua(st, t); st.overlay('#ffffff', win(t, tMorre - 0.03, tMorre, tMorre + 0.01, tMorre + 0.12) * 0.4); }],
      // olha pra câmera: arrependimento + gesto de indignação
      [tCam, u => { faixa(Z, 540, 0, t); triste(Z); Z.olhar = [0, 0]; Z.olhoTam = 1.15; const caralho = t < b0 + 1.0, fim = t > tZoom;
        if (t < b0) { baixo(Z); Z.boca = 'triste'; }
        else if (caralho) { const sh = Math.sin(t * 22) * 18; Z.ik(-1, -175, -250 + sh); Z.ik(1, 175, -250 - sh); fala(Z, t, 0, 1.3); Z.lean = Math.sin(t * 8) * 0.03; Z.vermelho = 0.3; }
        else if (!fim) { const sh = Math.sin(t * 9) * 25; Z.ik(-1, -160 - sh * 0.4, -240 + sh); Z.ik(1, 160 + sh * 0.4, -240 + sh); fala(Z, t, 1, 1); }
        else { Z.ik(-1, -150, -230); Z.ik(1, 150, -230); Z.boca = 'triste'; Z.palp = 0.25; }
        const [hx, hy] = Z.cabeca(), bal = ease(t, b0 + 0.95, b0 + 1.35), zf = easeInOut(clamp((t - tZoom) / 1.6)); const z = fim ? lerp(1.5, 6.2, zf) : lerp(2.3, 1.5, bal);
        camEm(st, hx + (fim ? lerp(60, 0, zf) : bal * 60), fim ? lerp(hy - 80, hy + 30, zf) : lerp(hy + 220, hy - 80, bal), z, 540, 960, 0, [caralho && t > b0 ? Math.sin(t * 50) * 0.4 : 0, 0]); ruaCidade(st, t);
        st.mundo(c => { fundo(c, G, t); Z.draw(c, t);
          // balão de pensamento: a cena "certa" — os dois dando oi na primeira vez
          const ab = win(t, b0 + 1.2, b0 + 1.5, tZoom - 0.1, tZoom + 0.2); if (ab > 0.01) { c.save(); c.globalAlpha = ab; for (let k = 0; k < 3; k++) circle(c, hx + 90 + k * 22, hy - 120 - k * 40, 10 + k * 6, '#ffffff', { lw: 4 }); cloud(c, hx + 160, hy - 400, 150, '#ffffff', { stroke: '#2b1f2a', lw: 5, seed: 6 });
            c.beginPath(); c.ellipse(hx + 160, hy - 400, 200, 130, 0, 0, TAU); c.clip(); c.fillStyle = '#cfe8f4'; c.fillRect(hx - 60, hy - 540, 440, 280); c.fillStyle = '#d6d0c4'; c.fillRect(hx - 60, hy - 340, 440, 100);
            const mini = [[Z, hx + 90, 0], [O, hx + 230, 1]]; for (const [P, x, o] of mini) { pose(P, x, hy - 300, t, o); P.s = 0.42; P.boca = 'sorriso'; P.exp = 'feliz'; P.olhar = [o ? -1 : 1, 0]; const d = o ? -1 : 1; P.ik(d, d * 120, -420 + Math.sin(t * 12) * 20); P.ik(-d, -d * 58, -86); P.draw(c, t); }
            c.restore(); }
        });
        if (fim) { st.vignette(0.5 * clamp((t - tZoom) / 1.2)); st.overlay('#000', 0.05); } }],
    ]); } };
  },
};
