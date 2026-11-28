// Blocos 7–10: conexão, redes sociais, equilíbrio e o nascer do sol
import { lerp, clamp, sstep, win, mix, rng } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, poly, shape, cloud, sparkle } from '../../../motor/desenho.js';
import { caioS, amigoRafa, amigaNina, figurante, paiFam, maeFam, celular2, livroMao, canecaMao } from '../../../personagens/elenco.js';
import { FL, ceu, terraco, beirada, quartoC, cama, escrivaninha, planta, cafeDentro, mesaCafe, xicara, parque, bancoP, salaJantar, mesaJantar, ruaCidade, feed, quente, frio, notas, coracao, bateria } from '../../../cenarios/sozinho.js';
import { post } from '../../../cenarios/infancia.js';
import { tercos, corte, pose, anda, fala, ri, sentado, silhueta, tomadas, ease, mov, metade, divisoria, fones, topo, DURACAO } from './comum.js';

const cena = (inicio, fim, criar) => ({ inicio, fim, criar });
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
function canga(c, x, y, w = 760) { ellipse(c, x, y, w / 2, 70, '#e2575c', { lw: 6 }); c.save(); c.beginPath(); c.ellipse(x, y, w / 2 - 4, 66, 0, 0, Math.PI * 2); c.clip(); for (let k = -6; k < 7; k++) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + k * 70, y - 80, 30, 160); } c.restore(); }
function cesta(c, x, y) { rrect(c, x - 60, y - 70, 120, 70, 10, '#c8925a', { lw: 5 }); shape(c, c => c.arc(x, y - 70, 50, Math.PI, 0), null, { lw: 6, stroke: '#8a5a2a' }); circle(c, x - 20, y - 74, 16, '#e2473a', { lw: 3 }); circle(c, x + 18, y - 76, 14, '#f4c430', { lw: 3 }); }
// moldura de "post" perfeito
function moldura(c, x, y, w, h, t) { const x0 = x - w / 2, y0 = y - h / 2; c.save(); c.beginPath(); c.roundRect(x0, y0, w, h, 26); c.rect(x0 + 24, y0 + 96, w - 48, h - 200); c.fillStyle = '#ffffff'; c.fill('evenodd'); c.lineWidth = 6; c.strokeStyle = '#2b1f2a'; c.beginPath(); c.roundRect(x0, y0, w, h, 26); c.stroke(); c.strokeRect(x0 + 24, y0 + 96, w - 48, h - 200); c.restore(); circle(c, x0 + 56, y0 + 48, 24, '#d9a37a', { lw: 3 }); rrect(c, x0 + 96, y0 + 38, 160, 18, 9, '#d8d8e0', { stroke: null }); for (let i = 0; i < 3; i++) sparkle(c, x0 + 120 + i * 150 + Math.sin(t * 2 + i) * 10, y0 + 200 + (i % 2) * 300, 18 + 6 * Math.sin(t * 4 + i), '#fff4b0'); const p = 0.45 + 0.06 * Math.abs(Math.sin(t * 3)); coracao(c, x0 + 56, y0 + h - 52, p, '#e8405a'); rrect(c, x0 + 96, y0 + h - 62, 120, 18, 9, '#d8d8e0', { stroke: null }); }
function balanca(c, x, y, s, inc, t) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[0, 0], [0, 260]], '#5a4a3a', 14); rrect(c, -90, 250, 180, 30, 8, '#7a5a3a', { lw: 5 }); c.save(); c.rotate(inc); line(c, [[-260, 0], [260, 0]], '#5a4a3a', 12); for (const s2 of [-1, 1]) { const px = s2 * 240; c.save(); c.translate(px, 0); c.rotate(-inc); line(c, [[0, 0], [-60, 120]], '#5a4a3a', 4); line(c, [[0, 0], [60, 120]], '#5a4a3a', 4); ellipse(c, 0, 124, 90, 18, '#c8a060', { lw: 5 }); if (s2 < 0) { for (let i = 0; i < 3; i++) { circle(c, -40 + i * 40, 84, 18, ['#8a5a3c', '#f0c8a8', '#c8946a'][i], { lw: 3 }); rrect(c, -56 + i * 40, 100, 32, 22, 8, ['#d8743a', '#3aa58a', '#1f2a48'][i], { lw: 3 }); } } else { circle(c, -20, 76, 30, '#f2f0e0', { lw: 4 }); circle(c, -8, 70, 26, '#c8a060', { stroke: null }); shape(c, c => c.arc(36, 70, 26, Math.PI, 0), null, { lw: 6 }); rrect(c, 4, 70, 14, 30, 5, '#2a2a30', { lw: 3 }); rrect(c, 54, 70, 14, 30, 5, '#2a2a30', { lw: 3 }); } c.restore(); } c.restore(); circle(c, 0, 0, 16, '#c8a060', { lw: 4 }); c.restore(); }

export function bloco7() {
  const [a, b, c3, d] = tercos(7);
  return [
    // 7.1 — mesmo quem gosta de ficar só precisa de gente: café com o amigo
    cena(a, b, st => { const P = caioS(), R = amigoRafa(), m = corte(7, 0.18); return { desenhar(t) { tomadas(t, [
      [a, u => { const k = ease(u, 0, m - a); st.setCam(lerp(1000, 1060, k), lerp(620, 640, k), lerp(1.3, 1.55, k));
        cafeDentro(st, t, { fase: 'tarde' });
        st.mundo(c => { for (const [Q, x, o] of [[R, 820, 1], [P, 1240, 0]]) { pose(Q, x, FL - 130, t, o); Q.semPernas = true; baixo(Q); }
          R.olhar = [1, 0]; P.olhar = [-1, 0]; if ((u % 6) < 3.2) { fala(R, t, 1); R.ik(1, 150, -290 + Math.sin(t * 4) * 30); P.boca = 'sorriso'; P.maoD = canecaMao(); P.frente = [false, true]; P.ik(1, 30, -150); } else { ri(P, t); ri(R, t, 1); R.ik(-1, -40, -280); }
          R.draw(c, t); P.draw(c, t); mesaCafe(c, 1030, FL); xicara(c, 950, FL - 266, t); });
        quente(st, 0.6); }],
      [m, u => { const k = ease(u, 0, b - m); st.setCam(lerp(1030, 1040, k), lerp(560, 540, k), lerp(2.0, 2.3, k));
        cafeDentro(st, t, { fase: 'tarde' });
        st.mundo(c => { for (const [Q, x, o] of [[R, 860, 1], [P, 1200, 0]]) { pose(Q, x, FL - 130, t, o); Q.semPernas = true; baixo(Q); }
          R.maoD = celular2(1); R.frente = [false, true]; R.ik(1, 140, -260); R.olhar = [1, 0.3]; P.olhar = [-0.6, 0.4];
          if (u > 1.5) { ri(P, t); ri(R, t, 1); P.ik(-1, -20, -290); } else { P.boca = 'o'; R.boca = 'sorriso'; }
          R.draw(c, t); P.draw(c, t); mesaCafe(c, 1030, FL); xicara(c, 950, FL - 266, t); xicara(c, 1110, FL - 266, t); });
        quente(st, 0.6); }],
    ]); } }; }),
    // 7.2 — família: chegar em casa, jantar, risadas
    cena(b, c3, st => { const P = caioS(), M = maeFam(), Pa = paiFam(), m = corte(7, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const k = ease(u, 0, m - b); st.setCam(lerp(760, 980, k), 640, lerp(1.4, 1.6, k));
        salaJantar(st, t);
        st.mundo(c => { const x = mov(u, 0, 3, 200, 860), chegou = u > 3;
          pose(M, 1120, FL, t, 1); pose(Pa, 1360, FL, t, 2); baixo(M); baixo(Pa); M.olhar = [-1, 0]; Pa.olhar = [-1, 0]; M.boca = 'sorriso'; Pa.boca = 'sorriso';
          if (!chegou) { M.ik(-1, -130, -380 + Math.sin(t * 9) * 20); Pa.ik(-1, -120, -360 + Math.sin(t * 8) * 16); } else { M.exp = 'feliz'; M.ik(-1, -170, -250); M.ik(1, 40, -250); ri(Pa, t, 2); Pa.ik(-1, -150, -260); }
          pose(P, x, FL, t); if (!chegou) anda(P, t, 6.5); else { baixo(P); P.ik(1, 140, -250); P.exp = 'feliz'; P.boca = 'sorriso'; } P.olhar = [1, 0];
          Pa.draw(c, t); P.draw(c, t); M.draw(c, t); });
        quente(st, 0.6); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(lerp(900, 1000, k), lerp(600, 620, k), lerp(1.25, 1.5, k));
        salaJantar(st, t);
        st.mundo(c => { const lugares = [[Pa, 640, 2], [P, 1000, 0], [M, 1360, 1]]; for (const [Q, x, o] of lugares) { pose(Q, x, FL - 133, t, o); Q.semPernas = true; baixo(Q); }
          const conta = (u % 7) < 4; if (conta) { fala(Pa, t, 2); Pa.ik(1, 160, -300 + Math.sin(t * 4) * 40); P.olhar = [-1, 0]; M.olhar = [-1, 0]; P.boca = M.boca = 'sorriso'; } else { ri(Pa, t, 2); ri(P, t); ri(M, t, 1); M.ik(-1, -40, -270); }
          for (const [Q] of lugares) Q.draw(c, t); mesaJantar(c, 1000, 700, t); });
        quente(st, 0.7); }],
    ]); } }; }),
    // 7.3 — piquenique com os amigos no fim de tarde; uma foto juntos
    cena(c3, d, st => { const P = caioS(), R = amigoRafa(), N = amigaNina(), m = corte(7, 0.82); return { desenhar(t) { tomadas(t, [
      [c3, u => { const T = m - c3, k = ease(u, 0, T), selfie = u > T - 3.5, flash = win(u, T - 1.2, T - 1.1, T - 1.0, T - 0.7);
        st.setCam(lerp(900, 980, k), lerp(760, 720, k), lerp(1.35, 1.7, k));
        parque(st, t, { fase: 'por', folhas: 0.5 });
        st.mundo(c => { canga(c, 980, 1110); cesta(c, 1380, 1100);
          const roda = [[R, 760, 1], [P, 980, 0], [N, 1200, 2]];
          for (const [Q, x, o] of roda) { pose(Q, x, 0, t, o); Q.ik(-1, -100, -140); Q.ik(1, 100, -140); }
          if (!selfie) { if ((u % 6) < 3) { fala(N, t, 2); N.ik(1, 130, -260); R.olhar = P.olhar = [1, 0]; R.boca = P.boca = 'sorriso'; } else { ri(R, t, 1); ri(P, t); ri(N, t, 2); } }
          else { P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 120, -420); for (const [Q] of roda) { Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.olhar = [0.2, -0.4]; } R.ik(1, 150, -260); N.ik(-1, -150, -260); R.ik(-1, -130, -380); }
          for (const [Q, x] of roda) sentado(c, Q, 1000, 1090, t); });
        quente(st, 0.8); st.overlay('#ffffff', flash * 0.8); }],
      [m, u => { const k = ease(u, 0, d - m); st.setCam(lerp(980, 960, k), lerp(720, 520, k), lerp(1.6, 1.0, k));
        parque(st, t, { fase: 'por', folhas: 0.3 });
        st.mundo(c => { canga(c, 980, 1110); const roda = [[R, 760, 1], [P, 980, 0], [N, 1200, 2]]; for (const [Q, x, o] of roda) { pose(Q, x, 0, t, o); Q.ik(-1, -100, -140); Q.ik(1, 100, -140); Q.olhar = [0.3, -0.5]; Q.boca = 'sorriso'; } R.ik(1, 170, -230); P.ik(-1, -170, -230); P.ik(1, 170, -230); N.ik(-1, -170, -230); for (const [Q] of roda) sentado(c, Q, 1000, 1090, t); });
        quente(st, 0.9); }],
    ]); } }; }),
  ];
}

const POSTS = [{ tipo: 'viagem', nome: 'bia.mar', texto: '', curtidas: 1284 }, { tipo: 'carro', nome: 'leo_r', texto: '', curtidas: 932 }, { tipo: 'casa', nome: 'duda', texto: '', curtidas: 2210 }, { tipo: 'formatura', nome: 'gui.s', texto: '', curtidas: 1567 }, { tipo: 'moto', nome: 'mel', texto: '', curtidas: 760 }, { tipo: 'viagem', nome: 'tati', texto: '', curtidas: 3021 }, { tipo: 'casa', nome: 'nando', texto: '', curtidas: 845 }];
export function bloco8() {
  const [a, b, c3, d] = tercos(8);
  return [
    // 8.1 — rolando o feed à noite: vidas perfeitas
    cena(a, b, st => { const P = caioS(), m = corte(8, 0.16); return { desenhar(t) { tomadas(t, [
      [a, u => { pose(P, 700, FL - 60, t); P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -150); P.ik(-1, -100, -140); P.olhar = [0.1, 0.8]; P.boca = 'reta'; P.palp = 0.3; const [hx, hy] = P.cabeca(), k = ease(u, 0, m - a); st.setCam(lerp(900, hx + 60, k), lerp(600, hy + 90, k), lerp(1.3, 2.3, k));
        quartoC(st, t, { luz: 0.02 });
        st.mundo(c => { cama(c, 700); sentado(c, P, FL - 200, FL, t); glow(c, hx + 30, hy + 80, 260, '#bfe0ff', 0.55); });
        st.overlay('#0a0e24', 0.35); }],
      [m, u => { st.setCam(960, 540, 1); st.c.fillStyle = '#0e1226'; st.c.fillRect(0, 0, 1920, 1080);
        const c = st.c, rol = u * 160 + Math.sin(u * 2) * 20; feed(c, 960, 560, 1.1, t, rol, POSTS, post);
        for (let i = 0; i < 6; i++) { const q = ((u * 0.5 + i / 6) % 1); coracao(c, 1300 + Math.sin(i * 2 + u) * 60, 900 - q * 700, 0.5, '#e8405a', Math.sin(q * Math.PI)); coracao(c, 600 - Math.sin(i * 3 + u) * 60, 950 - q * 760, 0.4, '#e8405a', Math.sin(q * Math.PI) * 0.8); }
        ellipse(c, 1180, 980 - Math.abs(Math.sin(u * 2.2)) * 60, 70, 110, P.d.pele, { lw: 6 }, -0.4); }],
    ]); } }; }),
    // 8.2 — o post × a vida real
    cena(b, c3, st => { const A = figurante(1), B = figurante(2), m = corte(8, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => {
        metade(st, -1, 960, 620, 1.6, () => { ceu(st, t, { fase: 'dia', base: 820 }); st.mundo(c => { c.fillStyle = '#f0e0a0'; c.fillRect(-600, 900, 3000, 900); pose(A, 960, 1000, t, 1); A.exp = 'feliz'; A.boca = 'sorriso'; A.ik(-1, -58, -86); A.ik(1, 140, -380); A.draw(c, t); }); st.camada(0, c => moldura(c, 480, 540, 820, 980, t)); });
        metade(st, 1, 960, 640, 1.6, () => { quartoC(st, t, { luz: 0.1 }); st.mundo(c => { pose(A, 960, 0, t, 1); A.ik(-1, -100, -140); A.ik(1, 100, -140); A.exp = 'preocupado'; A.boca = 'triste'; A.palp = 0.5; A.squash = -0.03; rrect(c, 760, FL - 220, 400, 70, 20, '#4a4a6a', { lw: 6 }); sentado(c, A, FL - 220, FL, t); for (let i = 0; i < 5; i++) rrect(c, 640 + i * 150, FL + 30 + (i % 2) * 40, 90, 30, 8, ['#d84a4a', '#4a8ad0', '#f0d050', '#5ab070', '#9a5ab0'][i], { lw: 3 }); }); frio(st, 0.6); });
        divisoria(st.c); }],
      [m, u => {
        metade(st, -1, 960, 600, 1.7, () => { cafeDentro(st, t); st.mundo(c => { pose(B, 960, FL, t, 2); B.exp = 'feliz'; B.boca = 'sorriso'; B.maoD = canecaMao(); B.frente = [false, true]; B.ik(1, 40, -160); B.ik(-1, -58, -86); B.draw(c, t); }); st.camada(0, c => moldura(c, 480, 540, 820, 980, t)); });
        metade(st, 1, 960, 620, 1.6, () => { quartoC(st, t, { luz: 0.6 }); st.mundo(c => { escrivaninha(c, 960, FL + 140, t, { lamp: 1, tela: 1, nbx: 260 }); pose(B, 900, FL, t, 2); B.ik(-1, -60, -330); B.ik(1, 60, -330); B.exp = 'fechado'; B.boca = 'reta'; B.squash = Math.sin(t * 1.2) * 0.03; B.draw(c, t); for (let i = 0; i < 6; i++) { c.save(); c.translate(1150 + (i % 3) * 60, FL - 170 - Math.floor(i / 3) * 40); c.rotate((i - 2) * 0.2); rrect(c, -40, -26, 80, 52, 4, '#fffaf0', { lw: 3 }); c.restore(); } }); frio(st, 0.5); });
        divisoria(st.c); }],
    ]); } }; }),
    // 8.3 — ele larga o celular e abre a cortina: a vida real também é bonita
    cena(c3, d, st => { const P = caioS(), m = corte(8, 0.8); return { desenhar(t) { tomadas(t, [
      [c3, u => { const T = m - c3, larga = u > 2.4, abre = ease(u, 5, 7.5), k = ease(u, 0, T);
        st.setCam(lerp(800, 1200, k), lerp(620, 600, k), lerp(1.6, 1.4, k));
        quartoC(st, t, { luz: lerp(0.05, 0.95, abre) });
        st.mundo(c => { cama(c, 500);
          if (u < 4.6) { pose(P, 700, FL - 60, t); P.ik(-1, -100, -140); if (!larga) { P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -150); P.olhar = [0.1, 0.8]; } else { P.ik(1, lerp(40, 180, ease(u, 2.4, 3.2)), lerp(-196, -120, ease(u, 2.4, 3.2))); P.olhar = [-0.3, -0.3]; P.exp = u > 3.4 ? 'normal' : 'fechado'; } P.boca = 'reta'; sentado(c, P, FL - 200, FL, t); }
          else { const x = mov(u, 4.6, 5.4, 700, 1180); pose(P, x, FL, t); if (u < 5.4) anda(P, t, 6); else { P.ik(-1, -130, -380); P.ik(1, 130, -380); P.exp = 'feliz'; P.boca = 'sorriso'; } }
          if (larga) rrect(c, 900, FL - 210, 70, 14, 4, '#16161c', { lw: 3 });
          if (u >= 4.6) P.draw(c, t); });
        st.overlay('#0a0e24', 0.3 * (1 - abre)); quente(st, abre * 0.5); }],
      [m, u => { const k = ease(u, 0, d - m); st.setCam(lerp(1100, 1200, k), lerp(600, 640, k), lerp(1.6, 1.9, k));
        quartoC(st, t, { luz: 1 });
        st.mundo(c => { planta(c, 1420, FL, 1.3, t); pose(P, 1150, FL, t); P.maoE = canecaMao(); P.frente = [true, false]; P.ik(-1, -30, -170); const rega = ease(u, 1.5, 2.5) * (1 - ease(u, 5, 6)); P.ik(1, lerp(58, 230, rega), lerp(-86, -260, rega)); P.olhar = [rega > 0.5 ? 1 : 0.3, 0.3]; P.boca = 'sorriso'; P.draw(c, t);
          if (rega > 0.6) { const [mx, my] = P.mao(1); rrect(c, mx - 30, my - 30, 70, 50, 10, '#4aa0e8', { lw: 4 }); for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; circle(c, mx + 50 + q * 40, my + q * 160, 5, '#8ad0ff', { stroke: null }); } } });
        quente(st, 0.6); }],
    ]); } }; }),
  ];
}

export function bloco9() {
  const [a, b, c3, d] = tercos(9);
  return [
    // 9.1 — manhã sozinho: café na janela e caderno
    cena(a, b, st => { const P = caioS(), m = corte(9, 0.18); return { desenhar(t) { tomadas(t, [
      [a, u => { const k = ease(u, 0, m - a); st.setCam(lerp(1300, 1400, k), lerp(560, 520, k), lerp(1.5, 1.9, k));
        quartoC(st, t, { luz: 1 });
        st.mundo(c => { pose(P, 1460, FL, t); P.maoD = canecaMao(); P.frente = [false, true]; P.ik(1, 40, lerp(-160, -215, win(u % 6, 1, 1.6, 2.6, 3.2))); P.ik(-1, -58, -86); P.olhar = [0.3, -0.6]; P.boca = 'sorriso'; P.exp = (u % 6) > 1.4 && (u % 6) < 2.8 ? 'fechado' : 'normal'; P.draw(c, t); });
        quente(st, 0.5); }],
      [m, u => { const k = ease(u, 0, b - m); st.setCam(lerp(1180, 1250, k), lerp(640, 620, k), lerp(1.6, 1.8, k));
        quartoC(st, t, { luz: 0.95 });
        st.mundo(c => { pose(P, 1250, 0, t); P.maoD = livroMao(); P.frente = [true, true]; P.ik(1, 30 + Math.sin(t * 5) * 8, -96); P.ik(-1, -40, -92); P.olhar = [0, 0.9]; P.boca = 'sorriso'; sentado(c, P, FL - 230, FL, t); escrivaninha(c, 1250, FL + 120, t, { lamp: 0, tela: 0, nbx: 250 }); xicara(c, 1050, FL - 180, t); planta(c, 1720, FL, 1, t); });
        quente(st, 0.5); }],
    ]); } }; }),
    // 9.2 — tarde com os amigos: rua e parque
    cena(b, c3, st => { const P = caioS(), R = amigoRafa(), N = amigaNina(), m = corte(9, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const x = lerp(-200, 1900, u / (m - b)); st.setCam(x + 40, 660, 1.35);
        ruaCidade(st, t, { fase: 'tarde' });
        st.mundo(c => { const roda = [[R, -200, 1], [P, 0, 0], [N, 200, 2]]; for (const [Q, dx, o] of roda) { pose(Q, x + dx, 990, t, o); anda(Q, t + o, 6.5); }
          if ((u % 5) < 2.6) { fala(N, t, 2); P.olhar = [1, 0]; R.olhar = [1, 0]; N.olhar = [-1, 0]; P.boca = R.boca = 'sorriso'; } else { ri(P, t); ri(R, t, 1); ri(N, t, 2); }
          for (const [Q] of roda) Q.draw(c, t); });
        quente(st, 0.6); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(lerp(640, 700, k), lerp(720, 740, k), lerp(1.5, 1.8, k));
        parque(st, t, { fase: 'tarde' });
        st.mundo(c => { bancoP(c, 640, 900); const roda = [[R, 480, 1], [P, 640, 0], [N, 800, 2]]; for (const [Q, x, o] of roda) { pose(Q, x, 0, t, o); Q.ik(-1, -90, -140); Q.ik(1, 90, -140); Q.s = 0.92; }
          if ((u % 6) < 3) { fala(P, t); P.ik(1, 150, -280 + Math.sin(t * 4) * 30); R.olhar = [1, 0]; N.olhar = [-1, 0]; R.boca = N.boca = 'sorriso'; } else { ri(P, t); ri(R, t, 1); ri(N, t, 2); }
          for (const [Q] of roda) sentado(c, Q, 790, 1050, t); bancoP(c, 640, 900); });
        quente(st, 0.6); }],
    ]); } }; }),
    // 9.3 — à noite, sozinho de novo, com música; o equilíbrio
    cena(c3, d, st => { const P = caioS(), m = corte(9, 0.78); return { desenhar(t) { tomadas(t, [
      [c3, u => { const k = ease(u, 0, m - c3); pose(P, 1300, FL - 50, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); P.exp = 'fechado'; P.boca = 'sorriso'; P.headTilt = Math.sin(t * 2.2) * 0.06; const [hx, hy] = P.cabeca(); st.setCam(lerp(1300, hx + 60, k), lerp(560, hy + 80, k), lerp(1.4, 2.4, k));
        quartoC(st, t, { luz: 0.04 });
        st.mundo(c => { rrect(c, 1080, FL - 220, 440, 80, 26, '#3a4a6a', { lw: 6 }); sentado(c, P, FL - 190, FL, t); fones(c, P); notas(c, hx + 120, hy - 30, t, 0.9, '#ffe8a0'); glow(c, 1460, 420, 360, '#9ab0ff', 0.25); });
        st.overlay('#0a0e24', 0.25); quente(st, 0.25); }],
      [m, u => { st.setCam(960, 540, 1); const c = st.c, g = c.createLinearGradient(0, 0, 1920, 0); g.addColorStop(0, '#ffcf8a'); g.addColorStop(0.5, '#e0a0b8'); g.addColorStop(1, '#2a3060'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
        circle(c, 260, 220, 80, '#fff2b0', { stroke: null }); glow(c, 260, 220, 260, '#fff2b0', 0.6); circle(c, 1660, 220, 60, '#f2f0e0', { stroke: null }); circle(c, 1690, 200, 52, '#2a3060', { stroke: null });
        const inc = Math.sin(u * 1.3) * 0.25 * (1 - ease(u, 2, 6)); balanca(c, 960, 360, 1.25, inc, t); }],
    ]); } }; }),
  ];
}

export function bloco10() {
  const a = tercos(10)[0];
  // 10 — nascer do sol no terraço: ele se espreguiça, sorri; a câmera se afasta até o céu
  return [cena(a, DURACAO, st => { const P = caioS(); return { desenhar(t) { const u = t - a, T = DURACAO - a, k = ease(u, 5, T - 2), sol = lerp(0.18, 0.55, ease(u, 0, T));
    st.setCam(lerp(980, 960, k), lerp(640, 120, k), lerp(1.7, 0.75, k));
    ceu(st, t, { fase: 'nascer', sol, passaros: 1 }); terraco(st, t, { fase: 'nascer', luz: 0 });
    st.mundo(c => { pose(P, 980, FL + 40, t); P.vento = 1; const espr = win(u, 1.5, 2.6, 5, 6.2); P.ik(-1, lerp(-58, -130, espr), lerp(-86, -470, espr)); P.ik(1, lerp(58, 130, espr), lerp(-86, -470, espr)); P.exp = espr > 0.5 ? 'fechado' : 'normal'; P.boca = espr > 0.5 ? 'aberta' : 'sorriso'; P.olhar = [0.3, -0.4]; P.draw(c, t); glow(c, 1160, 500, 600, '#ffe0a0', 0.25); });
    quente(st, 0.6); } }; })];
}
