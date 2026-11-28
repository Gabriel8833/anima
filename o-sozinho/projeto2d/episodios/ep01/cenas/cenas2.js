// Blocos 4–6: memórias de exclusão, solitude × isolamento, a própria companhia
import { lerp, clamp, sstep, win, mix, rng } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, poly, shape, cloud, sparkle } from '../../../motor/desenho.js';
import { caioS, caioCrianca, crianca, amigoRafa, amigaNina, isolado, figurante, celular2, livroMao, canecaMao, copo, lapis } from '../../../personagens/elenco.js';
import { FL, ceu, terraco, beirada, salaFesta, quartoC, cama, escrivaninha, cadeira, planta, cafeDentro, mesaCafe, xicara, cozinhaC, panela, tabua, parque, bancoP, quartoEscuro, predioFachada, ruaCidade, quente, frio, memoria, bateria, notas, coracao } from '../../../cenarios/sozinho.js';
import { quadra, foto } from '../../../cenarios/lugares.js';
import { cachorro } from '../../../cenarios/rua.js';
import { tercos, corte, pose, anda, fala, ri, sentado, silhueta, tomadas, ease, mov, metade, divisoria, fones, topo } from './comum.js';

const cena = (inicio, fim, criar) => ({ inicio, fim, criar });
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
// celular grande na tela (chamada / mensagens)
function telaCel(c, x, y, s, t, modo, a = 1) {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
  rrect(c, -150, -290, 300, 580, 34, '#16161c', { lw: 6 }); c.save(); c.beginPath(); c.roundRect(-134, -270, 268, 540, 22); c.clip();
  if (modo === 'chamada') { c.fillStyle = '#2a3a5a'; c.fillRect(-134, -270, 268, 540); const p = 1 + Math.sin(t * 6) * 0.06; circle(c, 0, -90, 70 * p, 'rgba(255,255,255,0.15)', { stroke: null }); circle(c, 0, -90, 56, '#8a5a3c', { lw: 4 }); for (let i = 0; i < 8; i++) { const an = Math.PI * (1 + i / 7); circle(c, Math.cos(an) * 52, -96 + Math.sin(an) * 52, 16, '#141010', { stroke: null }); } for (const s of [-1, 1]) circle(c, s * 18, -92, 5, '#2b1f2a', { stroke: null }); shape(c, c => { c.moveTo(-14, -70); c.quadraticCurveTo(0, -60, 14, -70); }, null, { lw: 4 }); circle(c, -70, 170, 36, '#e2473a', { lw: 4 }); circle(c, 70, 170, 36 * p, '#35c068', { lw: 4 }); }
  else { c.fillStyle = '#e8ecf2'; c.fillRect(-134, -270, 268, 540); const n = Math.floor(clamp(t / 0.9, 0, 6)); for (let i = 0; i < n; i++) { rrect(c, -110 + (i % 2) * 30, -230 + i * 74, 190, 54, 18, i % 2 ? '#bfe0ff' : '#ffffff', { lw: 3 }); for (let k = 0; k < 3; k++) circle(c, -70 + (i % 2) * 30 + k * 24, -203 + i * 74, 6, '#9aa0aa', { stroke: null }); } }
  c.restore(); c.restore();
}
function cavalete(c, x, y, pinta, t) { line(c, [[x - 110, y], [x, y - 520], [x + 110, y]], '#8a5a3a', 12); line(c, [[x, y - 520], [x, y]], '#8a5a3a', 10); rrect(c, x - 150, y - 480, 300, 240, 6, '#fffaf0', { lw: 6 }); c.save(); c.beginPath(); c.rect(x - 140, y - 470, 280 * clamp(pinta), 220); c.clip(); vgrad2(c, x - 140, y - 470, 280, 220); circle(c, x + 60, y - 410, 30, '#f4a040', { stroke: null }); poly(c, [[x - 140, y - 260], [x - 60, y - 380], [x, y - 320], [x + 70, y - 400], [x + 140, y - 260]], '#5a9a6a', { stroke: null }); c.restore(); rrect(c, x - 160, y - 240, 320, 18, 4, '#8a5a3a', { lw: 4 }); }
function vgrad2(c, x, y, w, h) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#7ab8e8'); g.addColorStop(1, '#f8d8a8'); c.fillStyle = g; c.fillRect(x, y, w, h); }
function pombos(c, x0, y, t, n = 5, come = 1) { for (let i = 0; i < n; i++) { const x = x0 + i * 60 + Math.sin(i * 3) * 20, b = come * Math.max(0, Math.sin(t * 5 + i * 1.7)) * 10; ellipse(c, x, y - 18, 26, 18, '#8a8a98', { lw: 4 }); circle(c, x + 20, y - 34 + b, 12, '#7a7a88', { lw: 3 }); poly(c, [[x + 30, y - 34 + b], [x + 40, y - 30 + b], [x + 30, y - 28 + b]], '#e8a040', { lw: 2 }); circle(c, x + 23, y - 37 + b, 2.5, '#1a1a1e', { stroke: null }); line(c, [[x - 4, y - 2], [x - 4, y + 6]], '#e8a040', 3); line(c, [[x + 6, y - 2], [x + 6, y + 6]], '#e8a040', 3); } }
function fotoSo(c, x, y, s, rot, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -150, -170, 300, 340, 6, '#f6f0e2', { lw: 5 }); c.save(); c.beginPath(); c.rect(-128, -148, 256, 240); c.clip(); c.fillStyle = '#d8c8a8'; c.fillRect(-128, -148, 256, 240); for (let i = 0; i < 3; i++) { const px = -90 + i * 46; rrect(c, px - 16, -10, 32, 44, 10, ['#d8302a', '#f4d03a', '#5ab0e8'][i], { lw: 3 }); circle(c, px, -32, 18, ['#e6b48e', '#8a5a3c', '#f2cdb0'][i], { lw: 3 }); } rrect(c, 70, 2, 30, 40, 10, '#3a5aa0', { lw: 3 }); circle(c, 85, -18, 16, '#c8946a', { lw: 3 }); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.45; c.fillStyle = '#c8a070'; c.fillRect(-128, -148, 256, 240); c.restore(); c.restore(); }

export function bloco4() {
  const [a, b, c3, d] = tercos(4);
  return [
    // 4.1 — infância: escolha de times; ele fica por último
    cena(a, b, st => { const K = caioCrianca(), cap = [crianca(1), crianca(4)], kids = [0, 2, 3, 5, 6, 7].map(crianca), m = corte(4, 0.2); const ordem = [0, 3, 1, 4, 2, 5]; return { desenhar(t) { tomadas(t, [
      [a, u => { const k = ease(u, 0, m - a); st.setCam(lerp(560, 600, k), lerp(1330, 1360, k), lerp(0.95, 1.15, k));
        quadra(st, t, { frio: 0.2 });
        st.mundo(c => {
          cap.forEach((P, i) => { pose(P, i ? 1150 : 0, 1700, t, i); baixo(P); P.ik(i ? -1 : 1, (i ? -1 : 1) * 130, -250 + Math.sin(t * 3 + i) * 20); P.olhar = [i ? -1 : 1, 0]; P.boca = 'sorriso'; P.draw(c, t); });
          kids.forEach((P, i) => { const j = ordem.indexOf(i), tp = 1.2 + j * 1.4, lado = j % 2, n = Math.floor(j / 2), fx = lado ? 1260 + n * 110 : -110 - n * 110, x0 = [260, 360, 460, 720, 820, 920][i]; const g = ease(u, tp, tp + 0.9); pose(P, lerp(x0, fx, g), 1700, t, i * 0.7); if (g > 0 && g < 1) anda(P, t, 9); else baixo(P); P.exp = g > 0.5 ? 'feliz' : 'normal'; P.boca = 'sorriso'; P.olhar = [lado ? 1 : -1, 0]; P.draw(c, t); });
          pose(K, 590, 1700, t); baixo(K); const so = u > 1.2 + 6 * 1.4; K.olhar = so ? [0, 0.8] : [Math.sin(t * 2) > 0 ? 1 : -1, 0]; K.exp = so ? 'preocupado' : 'normal'; K.boca = so ? 'triste' : 'reta'; K.draw(c, t); });
        memoria(st, 0.9); }],
      [m, u => { pose(K, 590, 1700, t); baixo(K); K.olhar = [0, 0.8]; K.exp = 'preocupado'; K.boca = 'triste'; K.headY = 6; K.ik(1, 30, -150); K.ik(-1, -30, -150, true); const [hx, hy] = K.cabeca(), k = ease(u, 0, b - m); st.setCam(hx, lerp(hy + 120, hy + 50, k), lerp(1.8, 2.6, k));
        quadra(st, t, { frio: 0.4 }); st.mundo(c => { for (const [x, o] of [[180, 1], [1000, 2]]) { const P = crianca(o + 3); pose(P, x, 1700, t, o); ri(P, t, o); baixo(P); c.save(); c.filter = 'blur(6px)'; P.draw(c, t); c.restore(); } K.draw(c, t); });
        memoria(st, 1); }],
    ]); } }; }),
    // 4.2 — adolescência: os amigos vão embora sem ele; na festa, fica no canto
    cena(b, c3, st => { const P = caioS(), am = [figurante(1), figurante(2), figurante(3)], G = Array.from({ length: 5 }, (_, i) => { const Q = figurante(i + 2); Q._x = 900 + i * 210; return Q; }), m = corte(4, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const k = ease(u, 0, m - b); st.setCam(lerp(900, 1150, k), 650, 1.35);
        ruaCidade(st, t, { fase: 'tarde' });
        st.mundo(c => { am.forEach((Q, i) => { const x = mov(u, 0.8, m - b, 1100 + i * 150, 2300 + i * 150); pose(Q, x, 980, t, i); if (u > 0.8) anda(Q, t + i, 7); else baixo(Q); if (Math.sin(t * 1.5 + i) > 0) ri(Q, t, i); else fala(Q, t, i); Q.olhar = [1, 0]; if (i === 2 && u > 3 && u < 4.5) Q.olhar = [-1, 0]; Q.draw(c, t); });
          pose(P, 820, 980, t); P.s = 0.9; P.y = 980; baixo(P); const levanta = win(u, 0.4, 1.0, 2.2, 3.2); P.ik(1, lerp(58, 110, levanta), lerp(-86, -360, levanta)); P.olhar = [1, 0]; P.exp = u > 3 ? 'preocupado' : 'normal'; P.boca = u > 3 ? 'triste' : 'meia'; P.draw(c, t); });
        memoria(st, 0.85); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(lerp(700, 560, k), lerp(640, 680, k), lerp(1.3, 1.9, k));
        salaFesta(st, t);
        st.mundo(c => { galeraLonge(c, G, t); pose(P, 420, FL, t); P.s = 0.9; P.y = FL; baixo(P); P.maoD = copo(P.d.pele); P.ik(1, 50, -190); P.olhar = [1, 0.1]; P.exp = 'preocupado'; P.boca = 'reta'; if (u > 4) { P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -190); P.olhar = [0.2, 0.7]; } P.draw(c, t); });
        memoria(st, 0.85); }],
    ]); } }; }),
    // 4.3 — hoje: as lembranças voltam como fotos; ele respira e deixa ir
    cena(c3, d, st => { const P = caioS(), m = corte(4, 5 / 6); return { desenhar(t) { tomadas(t, [
      [c3, u => { const T = m - c3, k = ease(u, 0, T); st.setCam(lerp(1200, 1100, k), lerp(560, 600, k), lerp(1.2, 1.5, k));
        quartoC(st, t, { luz: 0.5 });
        st.mundo(c => { pose(P, 1300, FL, t); baixo(P); P.olhar = [0, -0.3]; P.exp = u > T - 3 ? 'fechado' : 'normal'; P.boca = 'reta'; P.draw(c, t);
          const fotos = [[760, 300, -0.2], [1720, 280, 0.15], [900, 700, 0.1], [1640, 720, -0.12]];
          fotos.forEach(([x, y, r], i) => { const ap = ease(u, 0.8 + i * 0.9, 1.6 + i * 0.9) * (1 - ease(u, T - 2.2, T - 0.6)); const yy = y + Math.sin(t * 0.8 + i) * 12; c.save(); c.globalAlpha = ap; if (i % 2) fotoSo(c, x, yy, 0.55, r, 1); else foto(c, x, yy, 0.55, t, { rot: r, sepia: 0.6 }); c.restore(); }); });
        memoria(st, 0.35); }],
      [m, u => { pose(P, 1300, FL, t); baixo(P); P.ik(-1, -20, -230); P.ik(1, 20, -232); P.frente = [true, true]; const [hx, hy] = P.cabeca(), k = ease(u, 0, d - m); st.setCam(hx, hy + 60, lerp(2.4, 2.9, k)); P.exp = u < 3 ? 'fechado' : 'normal'; P.boca = u > 3.5 ? 'sorriso' : 'reta'; P.olhar = [0.4, -0.2]; P.squash = Math.sin(t * 1.1) * 0.03;
        quartoC(st, t, { luz: lerp(0.5, 0.7, k) }); st.mundo(c => { P.draw(c, t); glow(c, hx + 300, hy - 100, 500, '#ffd890', 0.3 * k); });
        quente(st, 0.4 + 0.4 * k); }],
    ]); } }; }),
  ];
}
function galeraLonge(c, G, t) { G.forEach((Q, i) => { pose(Q, Q._x, FL - 40, t, i); Q.s = 0.8; Q.y = FL - 40; Q.jump = Math.abs(Math.sin(t * 4 + i)) * 14; Q.ik(-1, -100, -320 + Math.sin(t * 8 + i) * 30); Q.ik(1, 100, -320 - Math.sin(t * 8 + i) * 30); Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.draw(c, t); }); }

export function bloco5() {
  const [a, b, c3, d] = tercos(5);
  return [
    // 5.1 — solitude (escolha, leveza) × isolamento (fuga, peso)
    cena(a, b, st => { const P = caioS(), I = isolado(), m = corte(5, 0.18); return { desenhar(t) { tomadas(t, [
      [a, u => {
        metade(st, -1, 980, 620, 1.5, () => { quartoC(st, t, { luz: 0.9 }); st.mundo(c => { planta(c, 1400, FL, 1.1, t); cavalete(c, 1180, FL, ease(u, 0.5, 9), t); pose(P, 900, FL, t); baixo(P); P.maoD = lapis(); P.ik(1, 160 + Math.sin(t * 3) * 30, -330 + Math.cos(t * 3) * 30); P.olhar = [1, -0.2]; P.boca = 'sorriso'; P.draw(c, t); notas(c, 860, 520, t, 0.7, '#ffd060'); }); quente(st, 0.5); });
        metade(st, 1, 960, 640, 1.5, () => { quartoEscuro(st, t, { luzCel: 0.8 }); st.mundo(c => { pose(I, 960, 0, t, 1); I.maoD = celular2(1); I.frente = [false, true]; I.ik(1, 36, -140); I.ik(-1, -60, -150); I.olhar = [0.2, 0.7]; I.exp = 'preocupado'; I.boca = 'reta'; I.palp = 0.5; rrect(c, 760, FL - 190, 400, 70, 16, '#3a3e4a', { lw: 6 }); sentado(c, I, FL - 200, FL, t); glow(c, 990, 640, 160, '#bfe0ff', 0.5); }); frio(st, 0.8); });
        divisoria(st.c); }],
      [m, u => { const k = ease(u, 0, b - m); pose(I, 960, FL - 60, t, 1); I.maoD = celular2(1); I.frente = [false, true]; I.ik(1, 36, -140); I.ik(-1, -60, -150); I.olhar = [0.2, 0.7]; I.exp = 'preocupado'; I.palp = 0.5;
        const vira = u > 6; if (vira) { I.ik(1, 110, -150); I.maoD = null; I.frente = [false, false]; I.olhar = [-0.6, 0.3]; I.exp = 'fechado'; }
        st.setCam(lerp(1000, 1060, k), 560, lerp(1.6, 1.9, k));
        quartoEscuro(st, t, { luzCel: vira ? 0 : 1 });
        st.mundo(c => { rrect(c, 760, FL - 190, 400, 70, 16, '#3a3e4a', { lw: 6 }); sentado(c, I, FL - 200, FL, t); if (vira) rrect(c, 1150, FL - 200, 70, 16, 4, '#16161c', { lw: 3 }); });
        telaCel(st.c, 1500, 540, 0.95, u, 'msgs', vira ? 0 : ease(u, 0.3, 0.8));
        frio(st, 0.85); }],
    ]); } }; }),
    // 5.2 — a diferença: ele atende o amigo e sai; o outro continua no escuro
    cena(b, c3, st => { const P = caioS(), R = amigoRafa(), m = corte(5, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const k = ease(u, 0, m - b); st.setCam(lerp(900, 980, k), 600, lerp(1.5, 1.8, k));
        quartoC(st, t, { luz: 0.8 });
        st.mundo(c => { planta(c, 1500, FL, 1.1, t); cavalete(c, 1300, FL, 1, t); pose(P, 900, FL, t); baixo(P); const atende = u > 2.2;
          if (!atende) { P.olhar = [1, 0.4]; P.boca = 'o'; } else { P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 64, -296); fala(P, t); P.exp = 'feliz'; if (u > 6) { P.ik(-1, -130, -330); P.boca = 'sorriso'; } }
          P.draw(c, t); });
        telaCel(st.c, 1520, 520, 0.8, t, 'chamada', 1 - ease(u, 2.0, 2.4));
        quente(st, 0.4); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(lerp(960, 1180, k), lerp(380, 640, k), lerp(0.9, 1.25, k));
        ceu(st, t, { fase: 'tarde', base: 900 });
        st.mundo(c => { predioFachada(c, 240, -40, 4, 4, t, { luzes: [0.6, 0.2, 0.7, 0.3, 0.8, 0.05, 0.4, 0.6, 0.3, 0.7, 0.2, 0.5, 0.6, 0.4, 0.8, 0.3] });
          // janela do isolado: chuva particular e luz fria
          c.save(); c.beginPath(); c.rect(560, 220, 220, 180); c.clip(); c.fillStyle = '#2a3040'; c.fillRect(560, 220, 220, 180); c.strokeStyle = 'rgba(200,215,240,0.6)'; c.lineWidth = 2; for (let i = 0; i < 25; i++) { const r = rng(i), x = 560 + r() * 220, y = 220 + ((r() * 180 + t * 600) % 180); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 18); c.stroke(); } const I = isolado(); pose(I, 670, 520, t, 1); I.s = 0.5; I.y = 520; baixo(I); I.exp = 'preocupado'; I.draw(c, t); c.restore(); cloud(c, 670, 200, 70, '#5a6070', { seed: 3 });
          rrect(c, -800, 980, 3600, 600, 0, '#c8c0b8', { lw: 5 }); rrect(c, 1040, 760, 160, 220, 6, '#5a3a2a', { lw: 5 });
          const x = mov(u, 1, 4.5, 1120, 1560); pose(P, x, 990, t); P.s = 0.8; P.y = 990; if (u > 1 && u < 4.5) anda(P, t, 7); else baixo(P); P.boca = 'sorriso'; P.olhar = [1, 0]; pose(R, 1700, 990, t, 1); R.s = 0.8; R.y = 990; baixo(R); if (u > 4) { R.ik(-1, -110, -330 + Math.sin(t * 10) * 16); ri(R, t, 1); P.exp = 'feliz'; } R.olhar = [-1, 0]; P.draw(c, t); R.draw(c, t); });
        quente(st, 0.3); }],
    ]); } }; }),
    // 5.3 — escolher ficar só é liberdade; isolar-se é prisão — e sempre dá para abrir a janela
    cena(c3, d, st => { const P = caioS(), I = isolado(), m = corte(5, 0.82); return { desenhar(t) { tomadas(t, [
      [c3, u => { const k = ease(u, 0, m - c3); st.setCam(lerp(980, 1000, k), lerp(700, 620, k), lerp(1.2, 1.7, k));
        ceu(st, t, { fase: 'dia', base: 700, passaros: 1 }); terraco(st, t, { fase: 'dia', luz: 0 });
        st.mundo(c => { beirada(c, -1400, 3400, 900); pose(P, 980, 0, t); P.vento = 1; P.maoE = livroMao(); P.frente = [true, false]; P.ik(-1, 10, -150); P.ik(1, 112, -142); P.olhar = [Math.sin(u * 0.5) * 0.6, -0.5]; P.boca = 'sorriso'; sentado(c, P, 900, null, t, { balanca: 0.5 }); });
        quente(st, 0.3); }],
      [m, u => { const k = ease(u, 0, d - m), luz = ease(u, 2.5, 5);
        pose(I, 1300, FL, t, 1); baixo(I); I.olhar = [0.3, -0.3]; I.exp = luz > 0.5 ? 'normal' : 'preocupado'; I.boca = luz > 0.7 ? 'sorriso' : 'reta'; if (u > 1.2) { I.maoD = celular2(1); I.frente = [false, true]; I.ik(1, 40, -160); I.olhar = [0.1, 0.7]; }
        st.setCam(lerp(1250, 1300, k), 600, lerp(1.6, 2.0, k));
        quartoEscuro(st, t, { luzCel: u > 1.2 ? 1 : 0 });
        st.mundo(c => { if (luz > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = luz * 0.35; c.fillStyle = '#fff2c0'; c.beginPath(); c.moveTo(1100, 180); c.lineTo(1620, 180); c.lineTo(1500, 1300); c.lineTo(800, 1300); c.fill(); c.restore(); } I.draw(c, t); const [hx, hy] = I.cabeca(); if (u > 1.2) glow(c, hx + 40, hy + 80, 150, '#bfe0ff', 0.6); });
        frio(st, 0.8 * (1 - luz * 0.6)); }],
    ]); } }; }),
  ];
}

export function bloco6() {
  const [a, b, c3, d] = tercos(6);
  return [
    // 6.1 — estudar sozinho, no próprio ritmo: a luz da janela passa do dia para a noite
    cena(a, b, st => { const P = caioS(), m = corte(6, 0.2); return { desenhar(t) { const luz = lerp(0.95, 0.12, sstep(a, b, t)); tomadas(t, [
      [a, u => { const k = ease(u, 0, m - a); st.setCam(lerp(1000, 1180, k), lerp(600, 640, k), lerp(1.2, 1.6, k));
        quartoC(st, t, { luz });
        st.mundo(c => { cadeira(c, 1250, FL); pose(P, 1250, 0, t); P.maoD = lapis(); P.frente = [true, true]; P.ik(1, 30 + Math.sin(t * 6) * 10, -96); P.ik(-1, -40, -92); P.olhar = [-0.2, 0.9]; P.boca = 'reta'; P.palp = 0.2; sentado(c, P, FL - 230, FL, t); escrivaninha(c, 1250, FL + 120, t, { lamp: luz < 0.5 ? 1 : 0, tela: 1, nbx: 250 }); c.save(); c.translate(1230, FL - 186); c.rotate(-0.08); rrect(c, -80, -14, 160, 18, 3, '#fffaf0', { lw: 4 }); c.restore(); planta(c, 1720, FL, 1, t); });
        quente(st, 0.3); }],
      [m, u => { const k = ease(u, 0, b - m); st.setCam(lerp(960, 1000, k), lerp(560, 540, k), lerp(1, 1.1, k));
        // detalhe: caderno, mão escrevendo
        st.mundo(c => { c.fillStyle = '#c89a5a'; c.fillRect(-400, -200, 2800, 1500); for (let x = -400; x < 2400; x += 120) line(c, [[x, -200], [x + 60, 1300]], 'rgba(120,80,40,0.15)', 6);
          c.save(); c.translate(960, 560); c.rotate(-0.06); rrect(c, -520, -330, 1040, 660, 12, '#fffaf0', { lw: 6 }); line(c, [[0, -330], [0, 330]], '#d8d0c0', 4); for (let y = -270; y < 320; y += 52) { line(c, [[-490, y], [-30, y]], '#bcd4ea', 3); line(c, [[30, y], [490, y]], '#bcd4ea', 3); }
          const linhas = Math.floor(u * 1.4); for (let i = 0; i < Math.min(linhas, 10); i++) { const y = -282 + i * 52, w = (i === linhas - 1 ? (u * 1.4) % 1 : 1) * (380 - (i % 3) * 60); line(c, [[-470, y], [-470 + w, y]], '#3a4a7a', 5); }
          circle(c, 260, -150, 70, null, { stroke: '#e2473a', lw: 5 }); line(c, [[200, 60], [440, 60]], '#3a4a7a', 5); line(c, [[200, 120], [400, 120]], '#3a4a7a', 5);
          const i = Math.min(linhas, 9), px = -470 + ((u * 1.4) % 1) * 360, py = -282 + i * 52; rrect(c, px - 10, py - 200, 24, 200, 4, '#f4c430', { lw: 4 }); ellipse(c, px + 40, py - 120, 70, 60, P.d.pele, { lw: 5 }); rrect(c, px + 40, py - 120, 360, 120, 40, P.d.roupa, { lw: 6 });
          c.restore(); });
        st.overlay('#ffd890', 0.08); }],
    ]); } }; }),
    // 6.2 — caminhar com os próprios pensamentos: parque, fones, um cachorro, pombos
    cena(b, c3, st => { const P = caioS(), m = corte(6, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const T = m - b, x = lerp(-300, 1800, u / T); st.setCam(x + 80, 640, 1.45);
        parque(st, t, { fase: 'tarde' });
        st.mundo(c => { const dx = lerp(2200, -400, clamp((u - 2) / 6)); cachorro(c, dx, 1060, t, { anda: 1, flip: -1, s: 0.8 });
          pose(P, x, 1050, t); anda(P, t, 6); P.olhar = [u > 3 && u < 6 ? 0.8 : 0.2, -0.2]; P.boca = 'sorriso'; P.exp = u > 3.5 && u < 5 ? 'feliz' : 'normal'; P.draw(c, t); fones(c, P); const [hx, hy] = P.cabeca(); notas(c, hx + 90, hy - 30, t, 0.7); });
        quente(st, 0.5); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(lerp(640, 700, k), lerp(720, 760, k), lerp(1.6, 2.0, k));
        parque(st, t, { fase: 'tarde' });
        st.mundo(c => { pose(P, 640, 0, t); P.ik(-1, -100, -150); P.ik(1, 150 + Math.sin(t * 2) * 10, -160 + Math.abs(Math.sin(t * 2)) * -40); P.olhar = [0.8, 0.6]; P.boca = 'sorriso'; sentado(c, P, 780, 1050, t); bancoP(c, 640, 900); for (let i = 0; i < 6; i++) { const r = rng(i + 9), u2 = ((t * 0.8 + r()) % 1); circle(c, 830 + i * 30 + u2 * 60, 900 + u2 * 140, 5, '#e8c890', { stroke: null }); } pombos(c, 880, 1080, t, 5); });
        quente(st, 0.5); }],
    ]); } }; }),
    // 6.3 — cozinhar para si e ler no café: a própria companhia
    cena(c3, d, st => { const P = caioS(), m = corte(6, 0.8); return { desenhar(t) { tomadas(t, [
      [c3, u => { const T = m - c3, k = ease(u, 0, T); st.setCam(lerp(900, 1000, k), lerp(560, 600, k), lerp(1.35, 1.7, k));
        cozinhaC(st, t);
        st.mundo(c => { pose(P, 880, FL + 30, t); baixo(P); const prova = u > T * 0.6; const cut = Math.abs(Math.sin(t * 9));
          if (!prova) { P.ik(-1, -70, -300); P.ik(1, 60, -300 - cut * 40); P.olhar = [0, 0.8]; P.boca = 'reta'; P.frente = [true, true]; }
          else { P.ik(1, 40, -330); P.frente = [false, true]; P.exp = u > T * 0.6 + 1 ? 'feliz' : 'normal'; P.boca = 'sorriso'; P.olhar = [0, -0.2]; }
          P.draw(c, t); tabua(c, 850, 640, clamp(u / (T * 0.6))); if (!prova) rrect(c, 900, 640 - 120 - cut * 40, 12, 90, 3, '#c8c8d0', { lw: 3 }); panela(c, 1160, 612, t); if (prova) { const [mx, my] = P.mao(1); line(c, [[mx - 10, my], [mx - 50, my + 60]], '#c89a5a', 8); sparkle(c, mx - 20, my - 60, 18 * Math.abs(Math.sin(t * 4)), '#ffe060'); } });
        quente(st, 0.5); }],
      [m, u => { const k = ease(u, 0, d - m); st.setCam(lerp(1100, 1180, k), lerp(600, 560, k), lerp(1.5, 1.8, k));
        cafeDentro(st, t, { fase: 'tarde' });
        st.mundo(c => { pose(P, 1200, FL - 130, t); P.semPernas = true; P.maoE = livroMao(); P.frente = [true, false]; P.ik(-1, 0, -290); P.ik(1, 90, -220); P.olhar = [-0.2, 0.7]; P.boca = 'sorriso'; P.draw(c, t); mesaCafe(c, 1200, FL); xicara(c, 1300, FL - 266, t); });
        quente(st, 0.6); }],
    ]); } }; }),
  ];
}
