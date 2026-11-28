// "Por que o silêncio depois de um término machuca tanto?" — curta 2D
import { TAU, lerp, clamp, sstep, win, kf, easeInOut, easeIn, easeOut, easeBack, rng, impulse } from '../../../motor/base.js';
import { glow, sparkle, circle, line, rrect, ellipse, shape, cloud, poly, limb, vgrad } from '../../../motor/desenho.js';
import { raul, lia, costasRaul, celularMao } from '../../../personagens/elenco.js';
import { bairro, ruaChao, ruaFrente, cozinhaCasa, telaConversa, cachorroSkate, cafeFachada, xicaraCafe } from '../../../cenarios/lugares.js';
import { cachorro } from '../../../cenarios/rua.js';
import { Q, quarto, cama, travesseiro, cobertor, criadoMudo } from '../../../cenarios/quarto.js';

const W = 1080, H = 1920;
const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const piscada = (t, f = 3.8, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
const respira = (P, t, o = 0, a = 0.012) => { P.squash = Math.sin(t * 1.8 + o) * a; };
const ini = id => S(id)[0] - 0.3;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), ini('6a'), tempos.duracao];
const RX = 690, RY = Q.colchao + 140;     // sentado na beirada da cama
const CH = 1770;

function frio(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.5 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.3 * a; c.fillStyle = '#7a8ab8'; c.fillRect(0, 0, W, H); c.restore(); }
function quente(st, a = 1) { if (a <= 0.01) return; const c = st.c, g = c.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.62); g.addColorStop(0, 'rgba(255,220,160,0)'); g.addColorStop(1, `rgba(255,220,160,${0.6 * a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.4 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
function anda(P, t, vel = 7) { P.walk = t * vel; P.ik(-1, -66 + Math.sin(t * vel) * 16, -150); P.ik(1, 66 - Math.sin(t * vel) * 16, -150); }
function sentadoCama(R, t) { R.reset(); R.semPernas = true; R.x = RX; R.y = RY; R.piscar = piscada(t); respira(R, t, 0, 0.015); R.ik(-1, -80, -140); R.ik(1, 80, -140); R.palp = 0.3; return R; }
function quartoCena(st, t, desenha, { escuro = 0.6, celular = false } = {}) {
  quarto(st, t, { escuro });
  st.mundo(c => { criadoMudo(c, t, { luz: 0, celular }); cama(c, t); travesseiro(c, 440, 1452); travesseiro(c, 600, 1440, 0.05, 0.9); desenha(c); });
}
function pernas(c, R, cobre = true) { for (const s of [-1, 1]) { limb(c, [[R.x + s * 40, Q.colchao + 40], [R.x + s * 44, Q.chao - 20]], 30, R.d.perna); ellipse(c, R.x + s * 52, Q.chao - 10, 30, 15, R.d.sapato, { lw: 4 }); } for (const s of [-1, 1]) { ellipse(c, R.x + s * 38, Q.colchao + 2, 44, 58, R.d.perna, { lw: 6 }); ellipse(c, R.x + s * 32, Q.colchao - 14, 14, 20, 'rgba(255,255,255,0.08)', { stroke: null }); } R.drawArms(c, R.t || 0); }

// ================= 1. O COMEÇO DO SILÊNCIO =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const R = raul();
    return {
      desenhar(t) {
        const u = easeInOut(clamp((t - 0.5) / 9.5));
        st.setCam(lerp(600, 640, u), lerp(1220, 1290, u), lerp(0.9, 2.1, u));
        quartoCena(st, t, c => {
          sentadoCama(R, t);
          R.olhar = [-1, 0.3]; R.rostoX = -6; R.boca = 'reta';
          if (t > 5.5) { R.olhar = [-0.3, 1]; R.headY = 8; R.rostoY = 6; R.rostoX = 0; R.palp = 0.5; R.exp = 'preocupado'; }
          if (t > 7.6) { const r = win(t, 7.6, 8.4, 8.8, 9.8); R.squash = -0.05 * r; R.exp = r > 0.3 ? 'fechado' : 'preocupado'; R.boca = r > 0.3 ? 'o' : 'reta'; }
          R.draw(c, t); pernas(c, R);
        });
        frio(st, 0.8);
      },
    };
  },
};

// ================= 2. O CELULAR NÃO TOCA =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const R = raul();
    return {
      desenhar(t) {
        const c = st.c, [a0, a1] = S('2a'), [b0, b1] = S('2b');
        const acende = sstep(a0 + 0.1, a0 + 0.25, t) * (1 - sstep(a0 + 2.2, a0 + 2.5, t)), pega = easeOut(clamp((t - a0 - 0.5) / 0.35)), decep = t > a0 + 1.3;
        if (t < b0 + 0.2) {
          st.setCam(lerp(700, 680, pega), lerp(1360, 1300, pega), lerp(2.0, 2.4, pega));
          quartoCena(st, t, cc => {
            sentadoCama(R, t);
            R.olhar = [0.8, 0.8]; R.boca = 'reta';
            if (pega > 0) { R.maoD = celularMao(acende); R.frente = [false, true]; R.ik(1, lerp(150, 60, pega), lerp(-90, -250, pega)); R.olhar = [0.3, 0.6]; R.exp = 'normal'; R.palp = 0; R.olhoTam = 0.95; R.sob = [-8, -8]; R.boca = 'o'; }
            if (decep) { R.exp = 'preocupado'; R.boca = 'triste'; R.palp = 0.5; R.sob = [0, 0]; R.olhoTam = 0.84; }
            R.draw(cc, t); pernas(cc, R);
            if (pega <= 0) { rrect(cc, 830, 1450, 70, 36, 6, '#16161c', { lw: 4 }); if (acende > 0) { rrect(cc, 836, 1455, 58, 26, 3, '#bfe0ff', { stroke: null }); glow(cc, 865, 1465, 120, '#bfe0ff', 0.7 * acende); } }
            if (acende > 0 && pega > 0) { const [hx, hy] = R.mao(1); glow(cc, hx, hy - 30, 140, '#bfe0ff', 0.5 * acende); }
          });
          frio(st, 0.8);
          return;
        }
        // a conversa antiga: espaço vazio onde antes chegavam mensagens
        const u = clamp((t - b0) / (B[2] - b0));
        st.setCam(540, 960, 1);
        quartoCena(st, t, () => {}, { escuro: 0.8 });
        st.overlay('#0a0e1a', 0.6);
        telaConversa(c, W / 2, H / 2 + 40, lerp(1.0, 1.25, easeInOut(u)), t, { rolagem: lerp(0, 120, easeInOut(u)) });
        // polegar parado
        ellipse(c, W / 2 + 240, H / 2 + 560, 70, 110, '#e0b896', { lw: 6 }, -0.4);
        frio(st, 0.5);
      },
    };
  },
};

// ================= 3. A VONTADE DE CONTAR =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const R = raul();
    return {
      desenhar(t) {
        const c = st.c, [a0, a1] = S('3a'), [b0, b1] = S('3b');
        const T_VE = a0 + 0.5, T_PEGA = a0 + 1.8, T_PARA = b0 - 0.2, T_GUARDA = b0 + 1.6;
        const parado = t > T_VE + 0.4 && t < T_GUARDA + 0.4;
        const x = t < T_VE + 0.4 ? lerp(160, 420, (t - B[2]) / (T_VE + 0.4 - B[2])) : t < T_GUARDA + 0.4 ? 420 : lerp(420, 900, (t - T_GUARDA - 0.4) / (B[3] - T_GUARDA - 0.4));
        const tela = t > T_PEGA + 0.4 && t < T_GUARDA - 0.3;
        if (tela) {
          // digitando... e apagando
          st.setCam(540, 960, 1);
          bairro(st, t, { sol: 0.45 }); ruaChao(st, t, 0.45);
          st.overlay('#1a2030', 0.4);
          const q = t - T_PEGA - 0.4, apaga = sstep(T_PARA + 0.6, T_PARA + 1.2, t);
          telaConversa(c, W / 2, H / 2 + 40, 1.15, t, { rolagem: 120, digitando: 1, texto: clamp(q / 1.6) * (1 - apaga) });
          ellipse(c, W / 2 + 230 - (q < 1.6 ? Math.abs(Math.sin(t * 14)) * 30 : 0), H / 2 + 600, 70, 110, '#e0b896', { lw: 6 }, -0.4);
          frio(st, 0.7);
          return;
        }
        st.setCam(x + 120, 1460, parado ? 1.9 : 1.4);
        bairro(st, t, { sol: 0.45 }); ruaChao(st, t, 0.45); ruaFrente(st, t, { sol: 0.45, traves: false, bike: false, casa: false, arvoreX: null });
        st.mundo(cc => {
          // a coisa engraçada passando
          const dx = lerp(1300, -300, clamp((t - T_VE + 0.6) / 3));
          if (t > T_VE - 0.6 && t < T_VE + 2.6) cachorroSkate(cc, dx, CH + 40, t, cachorro);
          R.reset(); R.x = x; R.y = CH; R.piscar = piscada(t); respira(R, t); R.palp = 0.3;
          if (!parado) { anda(R, t, 7); R.olhar = [1, 0.1]; R.boca = 'reta'; }
          else {
            R.ik(-1, -66, -150); R.ik(1, 66, -150); R.olhar = [0.8, 0.3]; R.exp = 'feliz'; R.boca = 'sorriso'; R.palp = 0;
            if (t > T_PEGA) { R.exp = 'normal'; R.boca = 'sorriso'; R.maoD = celularMao(1); R.frente = [false, true]; R.ik(1, 60, -250); R.olhar = [0.3, 0.7]; }
            if (t > T_GUARDA - 0.3) { R.exp = 'preocupado'; R.boca = 'reta'; R.palp = 0.45; const g = sstep(T_GUARDA - 0.3, T_GUARDA + 0.3, t); R.ik(1, lerp(60, 70, g), lerp(-250, -120, g)); if (g > 0.8) { R.maoD = null; R.frente = [false, false]; } }
          }
          R.draw(cc, t);
        });
        frio(st, 0.75);
      },
    };
  },
};

// ================= 4. AS LEMBRANÇAS =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const R = raul(), L = lia();
    return {
      desenhar(t) {
        const [a0, a1] = S('4a');
        const volta = a1 - 1.4;
        if (t < volta) {
          // lembrança quente: os dois juntos
          const u = clamp((t - B[3]) / (volta - B[3])), x = lerp(250, 650, u);
          st.setCam(x + 80, 1440, lerp(1.4, 1.7, u));
          bairro(st, t, { sol: 0.85 }); ruaChao(st, t, 0.85); ruaFrente(st, t, { sol: 0.85, traves: false, bike: false, casa: false, arvoreX: 1200 });
          st.mundo(cc => {
            const empurra = win(t, a0 + 2.8, a0 + 3.0, a0 + 3.3, a0 + 3.6);
            L.reset(); L.x = x + 150; L.y = CH; anda(L, t, 6); L.piscar = piscada(t, 3); L.exp = 'feliz'; L.boca = Math.floor(t * 4) % 3 ? 'sorriso' : 'aberta'; L.olhar = [-1, 0]; L.lean = -0.1 * empurra; if (empurra > 0) L.ik(-1, -150, -200);
            R.reset(); R.x = x - empurra * 30; R.y = CH; anda(R, t, 6); R.piscar = piscada(t, 3.4); R.exp = 'feliz'; R.boca = 'aberta'; R.olhar = [1, 0]; R.palp = 0; R.olheira = 0; R.ik(1, 130 + Math.sin(t * 4) * 30, -240 + Math.cos(t * 4) * 30); R.lean = empurra * 0.12;
            R.draw(cc, t); L.draw(cc, t);
            for (let k = 0; k < 3; k++) sparkle(cc, x + 60 + k * 50, CH - 470 - Math.abs(Math.sin(t * 3 + k)) * 20, 10, '#fff2c0', 0.5);
          });
          quente(st, 1);
          return;
        }
        // de volta ao presente frio, sozinho com o celular
        const k = sstep(volta, volta + 0.6, t);
        st.setCam(680, 1310, 2.2);
        quartoCena(st, t, cc => { sentadoCama(R, t); R.maoD = celularMao(1); R.frente = [false, true]; R.ik(1, 60, -250); R.olhar = [0.3, 0.6]; R.boca = 'sorriso'; R.palp = 0.35; R.draw(cc, t); pernas(cc, R); const [hx, hy] = R.mao(1); glow(cc, hx, hy - 40, 220, '#bfe0ff', 0.5); });
        frio(st, k);
        st.overlay('#fff4dc', 1 - k);
      },
    };
  },
};

// ================= 5. A REALIDADE =================
function deitado(c, P, t, px, py) { c.save(); c.translate(px, py); c.rotate(-Math.PI / 2); c.translate(0, 126); P.x = 0; P.y = 0; P.draw(c, t); c.restore(); }
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const R = raul();
    return {
      desenhar(t) {
        const c = st.c, [a0, a1] = S('5a'), [b0, b1] = S('5b'), [c0, c1] = S('5c');
        if (t < b0) {
          // "Mas não está." — a tela apaga
          st.setCam(680, 1310, 2.4);
          quartoCena(st, t, cc => { sentadoCama(R, t); const ap = sstep(a0 + 0.2, a0 + 0.5, t); R.maoD = celularMao(1 - ap); R.frente = [false, true]; R.ik(1, 60, lerp(-250, -180, ap)); R.olhar = [0.3, 0.6]; R.exp = 'preocupado'; R.boca = 'reta'; R.palp = 0.5; R.draw(cc, t); pernas(cc, R); });
          frio(st, 1);
          return;
        }
        const d = (B[5] - b0) / 4, m = Math.min(3, Math.floor((t - b0) / d)), q = (t - b0 - m * d) / d;
        if (m === 0) { // duas xícaras... guarda uma
          st.setCam(640, 1380, 1.6); cozinhaCasa(st, t, { quente: 0 });
          st.mundo(cc => {
            R.reset(); R.x = 520; R.y = CH; R.piscar = piscada(t); respira(R, t); R.olhar = [1, 0.8]; R.boca = 'reta'; R.palp = 0.35;
            const guarda = sstep(0.45, 0.8, q);
            R.ik(1, lerp(150, 220, guarda), lerp(-150, -330, guarda)); if (q > 0.4) { R.exp = 'preocupado'; R.palp = 0.5; }
            R.draw(cc, t);
            xicaraCafe(cc, 760, 1160, 1, t);
            if (guarda < 0.95) xicaraCafe(cc, lerp(860, 740, guarda), lerp(1160, 860, guarda), 1 - guarda, t);
          });
        } else if (m === 1) { // acorda e olha o outro lado da cama
          st.setCam(560, 1380, 1.9);
          quartoCena(st, t, cc => {
            R.reset(); R.semPernas = true; R.exp = q < 0.3 ? 'fechado' : 'normal'; R.olhar = [0, -1]; R.palp = 0.4; R.boca = 'reta'; R.ik(-1, -50, -150); R.ik(1, 50, -150);
            if (q > 0.5) { R.headTilt = 0.4; R.olhar = [1, -0.3]; R.exp = 'preocupado'; }
            deitado(cc, R, t, 600, 1425); cobertor(cc, t, 'deitado', 520);
          }, { escuro: 0.35 });
        } else if (m === 2) { // passa pelo café onde se encontravam
          const x = lerp(200, 520, q < 0.5 ? q * 2 : 1);
          st.setCam(560, 1420, 1.35);
          bairro(st, t, { sol: 0.4 }); ruaChao(st, t, 0.4);
          st.mundo(cc => { cafeFachada(cc, 640, 1520, t, 1); R.reset(); R.x = x; R.y = CH; R.piscar = piscada(t); if (q < 0.5) anda(R, t, 6); else { R.ik(-1, -66, -150); R.ik(1, 66, -150); } R.olhar = [1, -0.1]; R.boca = 'reta'; R.palp = 0.45; R.exp = 'preocupado'; R.draw(cc, t); });
        } else { // janta sozinho
          st.setCam(560, 1380, 1.6); cozinhaCasa(st, t, { quente: 0 });
          st.mundo(cc => {
            R.reset(); R.semPernas = true; R.x = 400; R.y = 1520 + 118; R.piscar = piscada(t, 4); respira(R, t); R.olhar = [0.2, 0.9]; R.boca = 'reta'; R.palp = 0.5; R.exp = 'preocupado'; R.ik(1, 90, -150 - Math.abs(Math.sin(t * 2)) * 30); R.draw(cc, t);
            rrect(cc, 160, 1520, 760, 30, 6, '#8a6a4a', { lw: 5 }); rrect(cc, 180, 1550, 720, 200, 6, '#6a4a34', { lw: 5 });
            ellipse(cc, 420, 1515, 90, 22, '#f2f2ec', { lw: 4 }); ellipse(cc, 420, 1508, 50, 10, '#c89a5a', { stroke: null });
            // cadeira vazia do outro lado
            rrect(cc, 700, 1260, 160, 260, 20, '#7a5a44', { lw: 5 });
          });
        }
        frio(st, 1);
        const tr = Math.min(...[1, 2, 3].map(k => Math.abs(t - (b0 + k * d))));
        st.overlay('#000', Math.max(0, 1 - tr / 0.2) * 0.5);
      },
    };
  },
};

// ================= 6. ENCERRAMENTO =================
export const c6 = {
  inicio: B[5], fim: B[6],
  criar(st) {
    const R = raul();
    return {
      desenhar(t) {
        const c = st.c, [a0, a1] = S('6a');
        const u = easeInOut(clamp((t - B[5]) / (a1 - B[5] + 1.5)));
        const pan = easeInOut(clamp((t - a1 - 0.2) / 2.6));
        st.setCam(lerp(lerp(760, 640, u), 330, pan), lerp(lerp(1180, 1230, u), 1300, pan), lerp(2.3, 1.0, u));
        quarto(st, t, { escuro: 0.75 });
        st.mundo(cc => {
          criadoMudo(cc, t, { luz: 0 }); cama(cc, t); travesseiro(cc, 440, 1452); travesseiro(cc, 600, 1440, 0.05, 0.9);
          // mesinha e cadeira junto à janela
          rrect(cc, 860, 1360, 200, 24, 6, '#3a3a50', { lw: 5 }); line(cc, [[960, 1384], [960, 1700]], '#3a3a50', 10);
          const larga = t > a0 + 2.6;
          if (larga) rrect(cc, 900, 1344, 54, 16, 4, '#16161c', { lw: 3 });
          R.reset(); R.semPernas = true; R.x = 760; R.y = 1640; R.piscar = 0; respira(R, t, 0, 0.015);
          const olhaCel = t > a0 + 1.0 && t < a0 + 2.6;
          if (olhaCel) { R.maoD = celularMao(1); R.frente = [false, true]; R.ik(1, 60, -240); R.olhar = [0.3, 0.6]; R.palp = 0.4; R.exp = 'preocupado'; R.boca = 'reta'; R.draw(cc, t); const [hx, hy] = R.mao(1); glow(cc, hx, hy - 40, 200, '#bfe0ff', 0.5); }
          else { R.ik(-1, -70, -150); R.ik(1, 70, -150); R.draw(cc, t); costasRaul(cc, R); }
          rrect(cc, 700, 1640, 120, 30, 6, '#3a3a50', { lw: 4 });
        });
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.12; c.fillStyle = '#ffd8a0'; c.beginPath(); c.moveTo(W * 0.4, 0); c.lineTo(W * 0.7, 0); c.lineTo(W * 0.4, H); c.lineTo(0, H); c.closePath(); c.fill(); c.restore();
        frio(st, 1);
        st.overlay('#000', sstep(B[6] - 1.4, B[6], t));
      },
    };
  },
};
