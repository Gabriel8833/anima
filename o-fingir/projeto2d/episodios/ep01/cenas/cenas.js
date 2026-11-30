// "Por que fingimos estar dormindo quando alguém entra no quarto?" — curta 2D vertical
import { lerp, clamp, sstep, win, easeInOut, easeOut, easeBack, impulse, rng } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly } from '../../../motor/desenho.js';
import { bento, maeFam, figurante, celular2 } from '../../../personagens/elenco.js';
import { W, H, CH, PIV, CABECA, PORTA, CADEIRA, quarto, cama, travesseiro, cobertor, macaneta, camiseta, teia, calendario, salaCerebro, SALA, botao, iconPergunta, iconConversa, iconInterrompe } from '../../../cenarios/fingir.js';

const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.25;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.4, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
const ROT = -Math.PI / 2;  // câmera girada: rosto deitado fica de pé
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
function anda(P, t, vel = 6, amp = 20) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 3.4, o); return P; }

// ---- Bento deitado ----
function deitadoBase(P, t, { resp = 0, vira = 0 } = {}) { P.reset(); P.semPernas = true; P.semBracos = false; P.piscar = pisc(t); P.squash = Math.sin(t * (1.6 + resp)) * (0.008 + resp * 0.02); P._vira = vira; P.ik(-1, -56, -100); P.ik(1, 56, -100); return P; }
function trans(c, P) { c.translate(PIV[0], PIV[1] + (P._vira || 0) * 10); c.rotate(Math.PI / 2 + (P._vira || 0) * 0.22); c.translate(0, 126); P.x = 0; P.y = 0; }
function desenhaBento(c, P, t, { ate = 850, resp = 0, bracosFora = false, extra = null, esc = null } = {}) {
  travesseiro(c); if (esc) celularEscondido(c);
  c.save(); trans(c, P); P.semBracos = bracosFora; P.draw(c, t); if (extra) extra(c); c.restore();
  cobertor(c, t, ate, resp);
  if (bracosFora) { c.save(); trans(c, P); P.semBracos = false; P.drawArms(c, t); c.restore(); }
}
// ponto do rosto em coordenadas do mundo (para a câmera)
const rosto = (dx = 0, dy = 0) => [CABECA[0] + dy, CABECA[1] - dx];
function celularEscondido(c) { rrect(c, 1028, 1462, 40, 14, 4, '#16161c', { lw: 3 }); }

// ================= 1. O FLAGRANTE =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const P = bento(), T1 = 3.6, T2 = 5.0, T3 = 6.1;
    return { desenhar(t) {
      const gira = win(t, T1 + 0.2, T1 + 0.8, 99, 99) * 0.9 + Math.sin(t * 3) * 0.05 * (t > T1 ? 1 : 0), abre = ease(t, T3 - 0.2, B[1]) * 0.35;
      const cena = (cc) => { quarto(st, t, { porta: abre }); st.mundo(c => { cama(c); deitadoBase(P, t); P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 70, -172); P.ik(-1, -40, -210); P.olhar = [0.1, 0.9]; P.exp = 'feliz'; P.boca = Math.sin(t * 2.4) > 0.3 ? 'aberta' : 'sorriso'; P.squash += Math.max(0, Math.sin(t * 9)) * 0.02 * (Math.sin(t * 2.4) > 0.3);
        if (t > T2) { P.exp = 'normal'; P.boca = 'reta'; P.olhar = [0, 1]; P.rostoY = 0; P.olhoTam = 1; } // olhos de lado (para a porta, à esquerda = baixo no corpo deitado)
        if (t > T3) { P.exp = 'choque'; P.olhoTam = lerp(1, 1.5, ease(t, T3, T3 + 0.25)); P.boca = 'o'; P.olhar = [0, 1]; }
        desenhaBento(c, P, t, { bracosFora: true }); const [hx, hy] = CABECA; glow(c, hx - 60, hy, 220, '#9fd0ff', 0.6); }); };
      tomadas(t, [
        [0, u => { const k = ease(u, 0, T1); st.setCam(lerp(560, 760, k), lerp(1300, 1420, k), lerp(0.95, 1.6, k), 0); cena(); st.overlay('#0a0e30', 0.15); }],
        // a maçaneta começa a girar...
        [T1, u => { st.setCam(PORTA.x + PORTA.w - 30, 1350, 3.2); quarto(st, t, { porta: 0 }); st.mundo(c => macaneta(c, PORTA.x + PORTA.w - 30, 1350, 0.8, gira)); st.overlay('#0a0e30', 0.2); }],
        // ...ele percebe pelo canto do olho
        [T2, u => { const [x, y] = rosto(0, 10); st.setCam(x, y, lerp(3.0, 3.3, u), ROT); cena(); }],
        // a porta abre: olhos enormes + zoom rápido
        [T3, u => { const [x, y] = rosto(0, 0), z = lerp(2.6, 4.6, easeOut(clamp(u / 0.35))); st.setCam(x, y, z, ROT, [Math.sin(t * 50) * 0.4 * (u < 0.4), 0]); cena(); st.overlay('#ffd890', win(u, 0, 0.05, 0.1, 0.3) * 0.25); }],
      ]);
    } };
  },
};

// ================= 2. MODO SOBREVIVÊNCIA =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const P = bento(), M = maeFam(), G = [figurante(1), figurante(2), figurante(3), figurante(4)];
    const [b0] = S('2b'), [c0, c1f] = S('2c'), tBrain = b0 - 0.15, tVolta = c0 - 0.1, tBtn = b0 + 1.3;
    const tBloq = c0 + 0.5, tOlhos = c0 + 1.5, tVira = c0 + 2.4, tCob = c0 + 3.0, tResp = c0 + 3.7;
    return { desenhar(t) { tomadas(t, [
      // nem estava fazendo nada de errado: a tela mostra um vídeo de gatinho
      [B[1], u => { const T = tBrain - B[1];
        if (u < T * 0.45) { st.setCam(540, 960, 1); const c = st.c; c.fillStyle = '#0e1430'; c.fillRect(0, 0, W, H); rrect(c, 290, 520, 500, 900, 50, '#16161c', { lw: 8 }); c.save(); c.beginPath(); c.roundRect(314, 560, 452, 820, 30); c.clip(); c.fillStyle = '#ffe8c8'; c.fillRect(314, 560, 452, 820);
          const b = Math.sin(u * 8) * 10; circle(c, 540, 980 + b, 130, '#f4a040', { lw: 6 }); poly(c, [[440, 900 + b], [450, 800 + b], [500, 870 + b]], '#f4a040', { lw: 6 }); poly(c, [[640, 900 + b], [630, 800 + b], [580, 870 + b]], '#f4a040', { lw: 6 }); for (const s of [-1, 1]) { ellipse(c, 540 + s * 45, 960 + b, 16, 22, '#2b1f2a', { stroke: null }); circle(c, 546 + s * 45, 952 + b, 5, '#ffffff', { stroke: null }); } shape(c, cc => { cc.moveTo(520, 1010 + b); cc.quadraticCurveTo(540, 1030 + b, 560, 1010 + b); }, null, { lw: 5 });
          for (let k = 0; k < 4; k++) { const q = (u * 0.8 + k / 4) % 1; ellipse(c, 380 + k * 100, 1300 - q * 300, 18, 16, '#ff7090', { stroke: null }); } c.restore();
          st.overlay('#000', 0); return; }
        const [x, y] = rosto(-30, 0); st.setCam(x, y, 2.6, ROT); quarto(st, t, { porta: 0.4 }); st.mundo(c => { cama(c); deitadoBase(P, t); P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 70, -172); P.ik(-1, -40, -210); P.exp = 'preocupado'; P.boca = 'tremendo'; P.olhar = [0, 1]; P.suor = 0.8; desenhaBento(c, P, t, { bracosFora: true }); glow(c, CABECA[0] - 60, CABECA[1], 200, '#9fd0ff', 0.5); }); }],
      // dentro do cérebro: alarme e o botão MODO SONO
      [tBrain, u => { const ap = win(t, tBtn - 0.1, tBtn, tBtn + 0.5, tBtn + 0.7), alarme = t > tBtn ? 1 : 0.2; st.setCam(540, lerp(1100, 1180, ease(u, 0, tVolta - tBrain)), lerp(1.25, 1.1, ease(u, 0, 0.6)), 0, [Math.sin(t * 40) * 0.3 * alarme * (t - tBtn < 0.6 ? 1 : 0.2), 0]);
        salaCerebro(st, t, { alarme });
        st.mundo(c => { botao(c, 540, SALA.mesa - 40, 'MODO SONO', ap, t);
          G.forEach((F, i) => { const corre = t > tBtn; const x = corre ? ((i % 2 ? -1 : 1) * (t - tBtn) * 420 + [180, 900, 360, 720][i] + 2000) % 1400 - 160 : [180, 900, 360, 720][i]; pose(F, i === 0 && !corre ? 400 : x, SALA.chao + 20 - (i % 2) * 10, t, i); F.s = 0.85;
            if (i === 0 && !corre) { F.ik(1, 150, -260 + (1 - ap) * -80); F.ik(-1, -58, -86); F.exp = 'determinado'; F.boca = 'grito'; F.olhar = [1, 0.4]; }
            else if (corre) { anda(F, t + i, 14, 30); F.ik(-1, -110, -380); F.ik(1, 110, -380); F.exp = 'choque'; F.boca = 'grito'; F.jump = Math.abs(Math.sin(t * 7 + i)) * 20; }
            else { F.exp = 'medo'; F.boca = 'o'; F.olhar = [Math.sin(t * 6 + i), 0]; F.ik(-1, -58, -86); F.ik(1, 58, -86); }
            F.draw(c, t); }); });
        st.overlay('#ffffff', (1 - sstep(0, 0.3, u)) * 0.9); }],
      // de volta: bloqueia, esconde, fecha os olhos, vira, cobre até o pescoço, controla a respiração
      [tVolta, u => { const bloq = t > tBloq, escondeu = t > tBloq + 0.6, olhos = t > tOlhos, vira = ease(t, tVira, tVira + 0.35), cob = ease(t, tCob, tCob + 0.4), resp = t > tResp ? 1 : 0;
        const wide = t > tResp + 0.8;
        if (!wide) { const [x, y] = rosto(-60, 0); st.setCam(x, y, lerp(2.2, 2.6, ease(u, 0, 3)), ROT, [impulse(t, tVira, 0.6, 0.25), 0]); }
        else { const k = ease(t, tResp + 0.8, B[2]); st.setCam(lerp(640, 560, k), lerp(1380, 1340, k), lerp(1.4, 1.0, k), 0); }
        quarto(st, t, { porta: lerp(0.4, 0.75, ease(t, tVolta, B[2])) });
        st.mundo(c => {
          if (wide) { const sombra = ease(t, tResp + 1.2, B[2]); c.save(); c.globalAlpha = sombra; pose(M, PORTA.x + 150, CH, t); M.ik(-1, -58, -86); M.ik(1, 58, -86); c.filter = 'brightness(0.15)'; M.draw(c, t); c.restore(); }
          cama(c); deitadoBase(P, t, { resp, vira });
          if (!escondeu) { P.maoD = celular2(bloq ? 0 : 1); P.frente = [false, true]; const g = ease(t, tBloq, tBloq + 0.6); P.ik(1, lerp(28, 120, g), lerp(-236, -330, g)); P.ik(-1, -40, -210); }
          else { P.ik(1, 56, -100); P.ik(-1, -56, -100); }
          P.exp = olhos ? 'fechado' : 'choque'; P.aperta = olhos ? 1 : 0; P.boca = olhos ? 'reta' : 'o'; P.olhoTam = olhos ? 1 : 1.4; P.rostoX = vira * 14; P.sob = olhos ? [6, 6] : [-8, -8];
          desenhaBento(c, P, t, { ate: lerp(850, 905, cob), resp: resp * 0.3, bracosFora: !escondeu || cob < 0.5 });
          if (escondeu) celularEscondido(c);
          if (!bloq) glow(c, CABECA[0] - 60, CABECA[1], 200, '#9fd0ff', 0.5);
          if (resp && !wide) { const q = Math.sin(t * 1.6); c.save(); c.globalAlpha = 0.6; ellipse(c, 840, 1330 - q * 10, 30 + q * 6, 10, '#ffffff', { stroke: null }); c.restore(); }
        });
        st.overlay('#ffffff', (1 - sstep(0, 0.25, u)) * 0.8); }],
    ]); } };
  },
};

// ================= 3. O TESTE DE RESISTÊNCIA =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const P = bento(), M = maeFam(), [b0] = S('3b'), [c0] = S('3c'), tCoce = c0 + 0.6, tSuor = c0 + 2.2, tOlho = c0 + 3.4;
    const corpo = (t, o = {}) => { deitadoBase(P, t, { resp: 0.2, vira: 1 }); P.exp = 'fechado'; P.aperta = 1; P.boca = 'reta'; P.rostoX = 14; P.sob = [6, 6]; Object.assign(P, o); };
    return { desenhar(t) { tomadas(t, [
      // ela entra e caminha até a cama
      [B[2], u => { const x = mov(u, 0.2, b0 - B[2] - 0.3, PORTA.x + 150, 420), k = ease(u, 0, b0 - B[2]); st.setCam(lerp(520, 640, k), lerp(1440, 1400, k), lerp(1.05, 1.3, k), 0);
        quarto(st, t, { porta: 0.75 }); st.mundo(c => { cama(c); corpo(t); desenhaBento(c, P, t, { ate: 905 }); celularEscondido(c); pose(M, x, CH + 30, t, 1); M.s = 1.12; if (u < b0 - B[2] - 0.3) anda(M, t, 5, 16); else { M.ik(-1, -58, -86); M.ik(1, 58, -86); } M.olhar = [1, 0.4]; M.boca = 'reta'; M.draw(c, t); }); st.overlay('#0a0e30', 0.15); }],
      // o negócio fica sério: ela se inclina sobre a cama
      [b0 - 0.1, u => { const k = ease(u, 0, c0 - b0); st.setCam(lerp(640, 720, k), lerp(1380, 1400, k), lerp(1.5, 2.0, k), lerp(0, ROT * 0.12, k));
        quarto(st, t, { porta: 0.75 }); st.mundo(c => { cama(c); corpo(t); desenhaBento(c, P, t, { ate: 905 }); celularEscondido(c); pose(M, 420, CH + 30, t, 1); M.s = 1.12; M.lean = 0.22 * ease(u, 0, 1); M.ik(-1, -58, -86); M.ik(1, 90, -150); M.olhar = [1, 0.7]; M.exp = 'normal'; M.boca = 'reta'; M.draw(c, t); }); st.overlay('#000', 0.15 * k); }],
      // coceira no nariz, suor, pálpebra tremendo
      [c0 - 0.1, u => { const coca = win(t, tCoce, tCoce + 0.3, tSuor + 0.4, tSuor + 0.8), sz = ease(t, tSuor, tSuor + 2.2), olho = t > tOlho;
        const [x, y] = olho ? rosto(-4, 28) : rosto(0, 16); st.setCam(x, y, olho ? lerp(5.2, 7.0, ease(t, tOlho, B[3])) : lerp(3.6, 4.0, ease(u, 0, tOlho - c0)), ROT, [Math.sin(t * 60) * 0.12 * coca, 0]);
        quarto(st, t, { porta: 0.75, escuro: 0.4 }); st.mundo(c => { cama(c); corpo(t, { tremor: 0 });
          if (coca > 0.3) { P.boca = 'tremendo'; P.sob = [10, -4]; P.rostoY = Math.sin(t * 50) * 1.5; }
          desenhaBento(c, P, t, { ate: 905, extra: cc => { // nariz coçando, gota de suor, pálpebra
            const fx = 14, nx = fx * 1.15 * 0.95, ny = -300 + 65 - 65 * 0.95 + 16;
            if (coca > 0) { for (let k = 0; k < 3; k++) { const a = -0.8 + k * 0.8, r = 26 + Math.sin(t * 20 + k) * 4; line(cc, [[nx + Math.cos(a) * r, ny + 8 + Math.sin(a) * r], [nx + Math.cos(a) * (r + 14), ny + 8 + Math.sin(a) * (r + 14)]], '#e2473a', 4, coca); } }
            if (sz > 0) { const gy = -360 + sz * 70; shapeGota(cc, 40, gy, 1); }
            if (olho) { for (const s of [-1, 1]) { const ox = s * 28 + 14, oy = -300 + 65 - 65 * 0.95 - 8, tr = Math.sin(t * 70) * 3; line(cc, [[ox - 16, oy + tr], [ox + 16, oy - tr]], '#2b1f2a', 3, 0.6); } }
          } }); celularEscondido(c); });
        st.overlay('#2a0a10', 0.25 + 0.1 * Math.sin(t * 4)); }],
    ]); } };
  },
};
function shapeGota(c, x, y, a) { c.save(); c.globalAlpha = a; c.beginPath(); c.moveTo(x, y - 18); c.quadraticCurveTo(x + 14, y + 4, x, y + 10); c.quadraticCurveTo(x - 14, y + 4, x, y - 18); c.fillStyle = '#8fd8ff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#2b1f2a'; c.stroke(); c.restore(); }

// ================= 4. A EXPLICAÇÃO PSICOLÓGICA =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const G = [figurante(1), figurante(2), figurante(3), figurante(5)], [b0] = S('4b'), [c0] = S('4c');
    const m1 = b0 + 1.2, m2 = b0 + 2.0, m3 = b0 + 2.8, tBtn = c0 + 0.6, tEsc = c0 + 3.0;
    return { desenhar(t) {
      const telas = [t > m1 ? iconPergunta(t) : null, t > m2 ? iconConversa(t) : null, t > m3 ? iconInterrompe(t) : null];
      const central = t < tBtn + 0.3 ? (c => { c.font = '900 200px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd040'; c.save(); c.scale(1 + Math.sin(t * 5) * 0.05, 1 + Math.sin(t * 5) * 0.05); c.fillText('?', 0, 0); c.restore(); })
        : (c => { const ops = [['fala', -190], ['explica', 0], ['zzz', 190]]; const cur = t < tEsc ? Math.floor((t - tBtn) * 3) % 3 : 2; ops.forEach(([k, x], i) => { const sel = i === cur, ok = t > tEsc && i === 2; rrect(c, x - 80, -80, 160, 160, 20, ok ? '#35c068' : sel ? '#3a6a9a' : '#1e3a5a', { lw: 5 }); c.save(); c.translate(x, 0);
            if (k === 'fala') { rrect(c, -50, -40, 100, 60, 18, '#ffffff', { lw: 4 }); poly(c, [[-20, 20], [-34, 44], [0, 20]], '#ffffff', { lw: 4 }); }
            else if (k === 'explica') { rrect(c, -40, -55, 80, 100, 6, '#f6f2ea', { lw: 4 }); for (let j = 0; j < 4; j++) line(c, [[-26, -35 + j * 20], [26, -35 + j * 20]], '#9aa0aa', 4); }
            else { c.font = '900 64px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText('Zzz', 0, 4); }
            c.restore(); if (ok) { line(c, [[x + 40, 70], [x + 60, 95], [x + 100, 40]], '#ffffff', 10); } }); });
      const ap = win(t, tBtn - 0.1, tBtn, tBtn + 0.5, tBtn + 0.7), festa = t > tEsc + 0.4;
      tomadas(t, [
        [B[3], u => { const z = u < 0.5 ? lerp(4, 1.2, easeOut(u / 0.5)) : lerp(1.2, 1.05, ease(u, 0.5, c0 - B[3])); st.setCam(540, lerp(900, 1050, ease(u, 0.5, 3)), z);
          salaCerebro(st, t, { telas, central }); st.mundo(c => { botao(c, 760, SALA.mesa - 40, 'EVITAR INTERAÇÃO', 0, t, '#2f8fd0'); trabalhadores(c, G, t, { coça: true }); }); st.overlay('#ffffff', (1 - sstep(0, 0.35, u)) * 0.85); }],
        [c0 - 0.1, u => { st.setCam(lerp(700, 560, ease(u, 0, 1.5)), lerp(1250, 1050, ease(u, 1.5, 3)), lerp(1.5, 1.05, ease(u, 1.5, 3)));
          salaCerebro(st, t, { telas, central }); st.mundo(c => { botao(c, 760, SALA.mesa - 40, 'EVITAR INTERAÇÃO', ap, t, '#2f8fd0'); trabalhadores(c, G, t, { aperta: t < tEsc ? ap : 0, festa }); }); }],
      ]);
    } };
  },
};
function trabalhadores(c, G, t, { coça = false, aperta = 0, festa = false } = {}) {
  const xs = [760, 200, 470, 960];
  G.forEach((F, i) => { pose(F, xs[i] + (i ? Math.sin(t * 0.8 + i) * 40 : 0), SALA.chao + 20, t, i); F.s = 0.85;
    if (festa) { F.jump = Math.abs(Math.sin(t * 6 + i)) * 30; F.ik(-1, -110, -380); F.ik(1, 110, -380); F.exp = 'feliz'; F.boca = 'aberta'; }
    else if (i === 0) { F.ik(-1, -58, -86); F.ik(1, lerp(110, 60, aperta), lerp(-300, -240, aperta)); F.olhar = [0, 0.6]; F.exp = 'determinado'; F.boca = 'reta'; F.y = SALA.chao + 20; F.x = 640; }
    else if (coça) { F.ik(-1, -58, -86); F.ik(1, 40, -330); F.olhar = [Math.sin(t * 2 + i) * 0.5, -0.8]; F.exp = 'preocupado'; F.boca = 'torto'; }
    else { F.ik(-1, -80, -250); F.ik(1, 80, -250); F.olhar = [0, -0.8]; F.exp = 'normal'; F.boca = 'o'; }
    F.draw(c, t); });
}

// ================= 5. O FINAL HUMILHANTE =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const P = bento(), M = maeFam(), [b0] = S('5b'), [c0, c1f] = S('5c');
    const tVai = b0 + 1.0, tPega = b0 + 3.2, tSai = b0 + 4.0, tFecha = c0 - 0.1, tOlho = c1f + 0.3, tRelaxa = tOlho + 1.0, tCel = tRelaxa + 0.8, tFim = B[5] - 1.2;
    return { desenhar(t) {
      const fecha = ease(t, tSai + 1.0, tFecha);
      tomadas(t, [
        // ela está ao lado da cama... e vai até a cadeira, pega a camiseta e sai
        [B[4], u => { let x = 420; if (t > tVai) x = mov(t, tVai, tPega - 0.2, 420, CADEIRA.x + 120); if (t > tSai) x = mov(t, tSai, tFecha - 0.3, CADEIRA.x + 120, PORTA.x + 60); const k = ease(u, 0, 2);
          st.setCam(lerp(700, 520, k), lerp(1420, 1420, k), lerp(1.3, 0.95, k), 0);
          quarto(st, t, { porta: lerp(0.75, 0, fecha) });
          st.mundo(c => { const pegou = t > tPega; if (!pegou) camiseta(c, CADEIRA.x - 50, CH - 330, 0.8, 0.2);
            pose(M, x, CH + 30, t, 1); M.s = 1.12; M.lean = t < tVai ? 0.15 * (1 - ease(t, tVai - 0.6, tVai)) : 0; const anda_ = (t > tVai && t < tPega - 0.2) || (t > tSai && t < tFecha - 0.3); if (anda_) anda(M, t, 5, 16); else { M.ik(-1, -58, -86); M.ik(1, 58, -86); }
            if (t > tPega - 0.5 && t < tPega + 0.3) M.ik(-1, -150, -150); M.olhar = t < tVai ? [1, 0.5] : [-1, 0]; M.boca = pegou ? 'sorriso' : 'reta';
            if (pegou) { M.maoE = (cc) => camiseta(cc, 0, -40, 0.5, -0.3); M.frente = [true, false]; M.ik(-1, -70, -200); }
            M.alpha = 1 - ease(t, tFecha - 0.5, tFecha);
            cama(c); deitadoBase(P, t, { resp: 0.15, vira: 1 }); P.exp = 'fechado'; P.aperta = 1; P.rostoX = 14; P.boca = 'reta'; desenhaBento(c, P, t, { ate: 905 }); celularEscondido(c); M.draw(c, t); });
          st.overlay('#0a0e30', 0.12); }],
        // "em coma há três dias": teias, poeira, calendário
        [tFecha, u => { const T = tOlho - tFecha, k = ease(u, 0, T); st.setCam(lerp(760, 860, k), lerp(1380, 1420, k), lerp(1.4, 2.0, k), 0);
          quarto(st, t, { porta: 0, escuro: 0.2 });
          st.mundo(c => { calendario(c, 900, 1250, clamp((u - 0.4) * 1.2, 0, 3), t); cama(c); deitadoBase(P, t, { resp: 0, vira: 1 }); P.squash = 0; P.exp = 'fechado'; P.aperta = 1; P.rostoX = 14; P.boca = 'reta'; desenhaBento(c, P, t, { ate: 905 }); celularEscondido(c);
            teia(c, 1030, 1150, 1.1, ease(u, 0.5, 2.5)); teia(c, 520, 1380, 0.6, ease(u, 1.2, 3)); const r = rng(3); for (let i = 0; i < 30; i++) { const px = 520 + r() * 520, py = 1300 + ((r() * 300 + t * 20) % 300); sparkle(c, px, py, 4, '#e8e0d0', 0.5 * ease(u, 0.5, 2)); } });
          st.overlay('#806040', 0.12 * k); }],
        // abre um olho... ninguém. Alívio. Celular de volta.
        [tOlho, u => { const relaxa = t > tRelaxa, cel = t > tCel, [x, y] = rosto(-20, 0);
          st.setCam(x, y, cel ? lerp(2.6, 3.2, ease(t, tCel, tFim)) : 2.8, ROT, [impulse(t, tFim + 0.2, 0.5, 0.3), 0]);
          quarto(st, t, { porta: 0 });
          st.mundo(c => { cama(c); deitadoBase(P, t, { resp: 0, vira: relaxa ? 1 - ease(t, tRelaxa, tRelaxa + 0.5) : 1 });
            if (!relaxa) { P.exp = 'normal'; P.wink = true; P.olhar = [Math.sin(u * 4) * 0.8, 0.6]; P.rostoX = 14; P.boca = 'reta'; }
            else if (!cel) { P.exp = 'fechado'; P.boca = 'aberta'; P.squash = -0.06 * win(t, tRelaxa, tRelaxa + 0.3, tRelaxa + 0.5, tRelaxa + 0.8); }
            else { P.exp = 'feliz'; P.boca = 'sorriso'; P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 70, -172); P.ik(-1, -40, -210); P.olhar = [0.1, 0.9]; }
            desenhaBento(c, P, t, { ate: relaxa ? 850 : 905, bracosFora: cel }); if (!cel) celularEscondido(c); if (cel) glow(c, CABECA[0] - 60, CABECA[1], 220, '#9fd0ff', 0.6);
            if (t > tFim) { const q = clamp((t - tFim) / 0.6); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; sparkle(c, CABECA[0] + Math.cos(a) * 140 * easeBack(q), CABECA[1] + Math.sin(a) * 140 * easeBack(q), 16, '#ffe060', 1 - q * 0.6); } }
          }); }],
      ]);
    } };
  },
};
