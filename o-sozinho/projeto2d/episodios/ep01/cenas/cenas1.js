// Blocos 1–3: abertura no terraço, a festa e o cansaço, timidez × introversão
import { lerp, clamp, sstep, win, mix } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle } from '../../../motor/desenho.js';
import { caioS, amigoRafa, amigaNina, timida, figurante, celular2, livroMao, canecaMao } from '../../../personagens/elenco.js';
import { FL, ceu, terraco, beirada, terracoFesta, salaFesta, sofaFesta, mesaPetiscos, quartoC, cama, escrivaninha, planta, cafeDentro, mesaCafe, xicara, ruaCidade, quente, frio, bateria, notas, coracao, pensamento } from '../../../cenarios/sozinho.js';
import { tercos, corte, pose, anda, fala, ri, sentado, silhueta, tomadas, ease, mov, metade, divisoria, fones, topo } from './comum.js';

const cena = (inicio, fim, criar) => ({ inicio, fim, criar });
// Caio sentado de costas na beirada (só o corpo; as pernas ficam do outro lado)
function costasBeirada(c, P, x, y, t, s = 1) { pose(P, x, 0, t); P.s = s; P.semPernas = true; P.y = y + 150 * s; P.ik(-1, -96, -150); P.ik(1, 96, -150); P.vento = 1; P.draw(c, t); }
// grupo dançando/conversando (figurantes)
function galera(c, lista, t, y, s = 1, { danca = 1 } = {}) {
  lista.forEach((P, i) => {
    pose(P, P._x, y, t, i * 1.7); P.s = s * (P._s || 1);
    const k = (i % 3);
    if (k === 0 && danca) { P.jump = Math.abs(Math.sin(t * 4.2 + i)) * 18 * s; P.ik(-1, -110, -330 + Math.sin(t * 8.4 + i) * 30); P.ik(1, 110, -330 - Math.sin(t * 8.4 + i) * 30); P.exp = 'feliz'; P.boca = 'sorriso'; }
    else if (k === 1) { fala(P, t, i); P.ik(-1, -58, -86); P.ik(1, 90 + Math.sin(t * 3 + i) * 20, -230); P.olhar = [i % 2 ? 1 : -1, 0]; }
    else { if (Math.sin(t * 1.3 + i) > 0.2) ri(P, t, i); else P.boca = 'sorriso'; P.ik(-1, -58, -86); P.ik(1, 60, -96); P.olhar = [i % 2 ? -1 : 1, 0]; }
    P.draw(c, t);
  });
}
const fig = (n, x0, dx, s0 = 1) => Array.from({ length: n }, (_, i) => { const P = figurante(i + 1); P._x = x0 + i * dx; P._s = s0 * (0.94 + (i % 3) * 0.05); return P; });

export function bloco1() {
  const [a, b, c3, d] = tercos(1);
  const C = () => caioS();
  return [
    // 1.1 — o céu do fim de tarde desce até o terraço; ele, sozinho, olhando a cidade
    cena(a, b, st => { const P = C(), m = corte(1, 1 / 6); return { desenhar(t) { tomadas(t, [
      [a, u => { const k = ease(u, 0.5, m - a - 0.3); st.setCam(lerp(1000, 1180, k), lerp(-320, 640, k), lerp(1.0, 1.45, k));
        ceu(st, t, { fase: 'por', sol: 0.3, passaros: 1 });
        st.mundo(c => { glow(c, 1180, 760, 300, '#ffc070', 0.5); silhueta(c, () => { costasBeirada(c, P, 1180, 900, t); beirada(c, -1400, 3400, 910); }); }); }],
      [m, u => { const k = ease(u, 0, b - m); st.setCam(lerp(960, 990, k), lerp(720, 640, k), lerp(1.3, 2.0, k));
        ceu(st, t, { fase: 'por', sol: 0.3, base: 700 }); terraco(st, t, { fase: 'por' });
        st.mundo(c => { beirada(c, -1400, 3400, 900); pose(P, 980, 0, t); P.vento = 1; P.ik(-1, -112, -142); P.ik(1, 112, -142); P.olhar = [Math.sin(u * 0.3) * 0.4 - 0.2, -0.1]; P.boca = 'sorriso'; P.palp = 0.15; sentado(c, P, 900, null, t, { balanca: 0.4 }); glow(c, 760, 560, 380, '#ffb070', 0.35); });
        quente(st, 0.7); }],
    ]); } }; }),
    // 1.2 — do outro lado, um terraço cheio de gente rindo junto
    cena(b, c3, st => { const P = C(), G = fig(7, 250, 230), g2 = fig(6, 1180, 120, 0.42), m = corte(1, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const k = ease(u, 0, m - b); st.setCam(lerp(500, 1500, k), 520, 1.3);
        ceu(st, t, { fase: 'por', sol: 0.22, base: 780 });
        st.mundo(c => { terracoFesta(c, -200, 760, 2400, t); galera(c, G, t, 740, 0.95); });
        quente(st, 0.8); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(960, lerp(560, 520, k), lerp(1.0, 1.1, k));
        ceu(st, t, { fase: 'por', sol: 0.2, base: 700 });
        st.mundo(c => { terracoFesta(c, 1100, 640, 820, t); galera(c, g2, t, 628, 1); silhueta(c, () => { costasBeirada(c, P, 430, 960, t, 1.6); beirada(c, -1400, 3400, 980); }); });
        quente(st, 0.5); }],
    ]); } }; }),
    // 1.3 — ele em paz: fecha os olhos, respira; a câmera se afasta e a cidade acende
    cena(c3, d, st => { const P = C(), m = corte(1, 5 / 6); return { desenhar(t) { const dusk = sstep(c3, d, t); tomadas(t, [
      [c3, u => { const k = ease(u, 0, m - c3);
        pose(P, 980, 1040, t); P.vento = 1; P.ik(-1, -112, -142); P.ik(1, 112, -142); const fecha = win(u, 2, 3.2, 7.5, 8.5); P.exp = fecha > 0.5 ? 'fechado' : 'normal'; P.boca = 'sorriso'; P.squash = Math.sin(t * 1.2) * 0.02; P.olhar = [0.2, -0.2];
        const [hx, hy] = P.cabeca(); st.setCam(hx, lerp(hy + 70, hy + 40, k), lerp(2.6, 3.1, k));
        ceu(st, t, { fase: 'por', sol: lerp(0.2, 0.05, dusk), base: 700 }); terraco(st, t, { fase: 'por', luz: dusk });
        st.mundo(c => { beirada(c, -1400, 3400, 900); sentado(c, P, 900, null, t); });
        st.overlay('#2a2a6a', dusk * 0.25); quente(st, 0.6); }],
      [m, u => { const k = ease(u, 0, d - m); st.setCam(lerp(1180, 960, k), lerp(820, 380, k), lerp(2.2, 0.8, k));
        ceu(st, t, { fase: 'por', sol: 0.05, passaros: 0.6 });
        st.mundo(c => { terracoFesta(c, 1700, 700, 700, t, 1); glow(c, 1180, 760, 260, '#ffc070', 0.4); silhueta(c, () => { costasBeirada(c, P, 1180, 900, t); beirada(c, -1400, 1500, 910); }); });
        st.overlay('#1a2050', 0.15 + dusk * 0.2); }],
    ]); } }; }),
  ];
}

export function bloco2() {
  const [a, b, c3, d] = tercos(2);
  return [
    // 2.1 — ele gosta de estar com os amigos: chega na festa, cumprimenta, ri
    cena(a, b, st => { const P = caioS(), R = amigoRafa(), N = amigaNina(), G = fig(5, 1150, 190), m = corte(2, 1 / 6); return { desenhar(t) { tomadas(t, [
      [a, u => { const x = mov(u, 0, 4.5, -350, 620), andando = u < 4.5; st.setCam(lerp(380, 860, ease(u, 0, 5)), 640, 1.45);
        salaFesta(st, t);
        st.mundo(c => { mesaPetiscos(c, 180); sofaFesta(c, 1700, FL - 10, '#3a5a8a'); galera(c, G, t, FL, 0.95);
          pose(N, 900, FL, t, 2); N.ik(-1, -58, -86); if (u > 3.6) { N.ik(1, 110, -400 + Math.sin(t * 10) * 20); N.exp = 'feliz'; N.boca = 'aberta'; } else { N.ik(1, 58, -86); fala(N, t, 3); } N.olhar = [-1, 0]; N.draw(c, t);
          for (const [Q, dx, o] of [[R, -170, 1], [P, 0, 0]]) { pose(Q, x + dx, FL, t, o); if (andando) anda(Q, t + o, 7); else { Q.ik(-1, -58, -86); Q.ik(1, 58, -86); } Q.olhar = [1, 0]; Q.boca = 'sorriso'; }
          if (!andando) { P.ik(1, 120, -390 + Math.sin(t * 9) * 16); P.exp = 'feliz'; ri(R, t, 1); }
          R.draw(c, t); P.draw(c, t); }); }],
      [m, u => { const k = ease(u, 0, b - m); st.setCam(lerp(900, 1000, k), 650, lerp(1.7, 1.9, k));
        salaFesta(st, t);
        st.mundo(c => { galera(c, fig(3, 250, 280), t, FL - 80, 0.68);
          const roda = [[R, 720, 1], [N, 1240, 2], [P, 980, 0]];
          for (const [Q, x, o] of roda) { pose(Q, x, FL, t, o); Q.ik(-1, -58, -86); Q.ik(1, 58, -86); }
          const fase = Math.floor(u / 3) % 2;
          if (fase === 0) { fala(P, t); P.ik(1, 140, -260 + Math.sin(t * 5) * 30); P.ik(-1, -120, -240); P.olhar = [Math.sin(t) > 0 ? 1 : -1, 0]; R.olhar = [1, 0]; N.olhar = [-1, 0]; R.boca = N.boca = 'sorriso'; }
          else { ri(R, t, 1); ri(N, t, 2); ri(P, t, 0); R.ik(1, 70, -200); N.ik(-1, -80, -210); }
          R.draw(c, t); N.draw(c, t); P.draw(c, t); });
        quente(st, 0.5); }],
    ]); } }; }),
    // 2.2 — com o tempo, a energia vai acabando: barulho, luzes, bateria social baixa; sai para respirar
    cena(b, c3, st => { const P = caioS(), G = fig(6, 380, 260), m = corte(2, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const T = m - b, nivel = lerp(1, 0.15, ease(u, 0.8, T - 1)), k = ease(u, 0, T);
        pose(P, 1000, FL + 60, t); P.ik(-1, -58, -86); P.ik(1, 62, -96); P.olhar = [Math.sin(t * 1.7) * 0.8, 0];
        if (nivel > 0.6) { P.boca = 'sorriso'; } else if (nivel > 0.3) { P.boca = 'reta'; P.palp = 0.3; } else { P.boca = 'reta'; P.palp = 0.5; P.exp = 'preocupado'; P.squash = -0.02; }
        { const [hx, hy] = P.cabeca(); st.setCam(lerp(1000, hx, k), lerp(600, hy + 90, k), lerp(1.4, 2.4, k)); }
        salaFesta(st, t, { cansa: k * 0.7 });
        st.mundo(c => { galera(c, G, t, FL - 30, 0.9);
          P.draw(c, t); const [x, y] = topo(P); bateria(c, x, y - 70, 0.9, nivel, t);
          c.save(); c.globalAlpha = 0.25 * k; for (let i = 0; i < 3; i++) { const r = ((t * 0.9 + i / 3) % 1); circle(c, x, y + 120, 140 + r * 420, null, { stroke: '#ffffff', lw: 4 }); } c.restore();
        });
        quente(st, 0.3 * (1 - k)); }],
      [m, u => { const k = ease(u, 0, c3 - m); st.setCam(lerp(900, 980, k), lerp(600, 640, k), lerp(1.4, 1.8, k));
        ceu(st, t, { fase: 'noite', base: 820 });
        st.mundo(c => {
          rrect(c, -800, 200, 1400, 760, 0, '#3a3044', { lw: 6 }); rrect(c, 260, 360, 260, 580, 6, mix('#ff70a0', '#ffd060', (Math.sin(t * 3) + 1) / 2), { lw: 6 }); glow(c, 390, 650, 400, '#ff90c0', 0.4 + 0.15 * Math.sin(t * 6));
          rrect(c, -800, 940, 3800, 600, 0, '#4a4458', { lw: 6 });
          const x = mov(u, 0, 2.5, 400, 1000); pose(P, x, FL, t); if (u < 2.5) anda(P, t, 6); else { P.ik(-1, -58, -86); P.ik(1, 58, -86); }
          P.palp = u < 3.5 ? 0.4 : 0.15; P.exp = u > 3.5 ? 'fechado' : 'normal'; P.boca = u > 4.5 ? 'sorriso' : 'reta'; P.squash = u > 3.5 ? Math.sin(t * 1.2) * 0.03 : 0; P.draw(c, t);
          rrect(c, -800, 760, 3800, 18, 6, '#c8c8d0', { lw: 4 }); for (let xx = -780; xx < 3000; xx += 70) line(c, [[xx, 778], [xx, 940]], '#c8c8d0', 6); });
        frio(st, 0.25); }],
    ]); } }; }),
    // 2.3 — em casa: silêncio, abajur, fones; a bateria enche de novo
    cena(c3, d, st => { const P = caioS(), m = corte(2, 5 / 6); return { desenhar(t) { tomadas(t, [
      [c3, u => { const T = m - c3, lamp = sstep(1.6, 2.4, u), senta = u > 4.2, k = ease(u, 0, T);
        quartoC(st, t, { luz: 0.05 + lamp * 0.1 });
        st.mundo(c => { cama(c, 140); escrivaninha(c, 1250, FL, t, { lamp, tela: 0 }); planta(c, 1700, FL, 1, t);
          if (!senta) { const x = mov(u, 0, 4.2, 1900, 360); pose(P, x, FL, t); if (u < 1.4 || u > 2.6) anda(P, t, 5); else { P.ik(-1, -58, -86); P.ik(1, 130, -260); } P.palp = 0.4; P.exp = 'preocupado'; P.draw(c, t); }
          else { pose(P, 360, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); P.palp = 0.3; P.squash = -0.03 * ease(u, 4.2, 5) + Math.sin(t * 1.2) * 0.02; P.exp = 'fechado'; P.boca = 'reta'; sentado(c, P, FL - 200, FL, t); }
          const [x, y] = topo(P); bateria(c, x, y - 60, 0.8, lerp(0.15, 0.4, ease(u, 5, T)), t); });
        st.setCam(lerp(960, 640, k), lerp(560, 640, k), lerp(1.0, 1.5, k)); st.overlay('#0a0e24', 0.35 * (1 - lamp)); quente(st, lamp * 0.6); }],
      [m, u => { const k = ease(u, 0, d - m), niv = lerp(0.4, 1, ease(u, 0.5, d - m - 2));
        pose(P, 360, FL - 60, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); P.exp = 'fechado'; P.boca = 'sorriso'; P.headTilt = Math.sin(t * 2) * 0.05; P.squash = Math.sin(t * 1.2) * 0.02;
        const [hx, hy] = P.cabeca(); st.setCam(hx + 40, lerp(hy + 80, hy + 40, k), lerp(2.0, 2.6, k));
        quartoC(st, t, { luz: 0.15 });
        st.mundo(c => { cama(c, 140); escrivaninha(c, 1250, FL, t, { lamp: 1, tela: 0 });
          sentado(c, P, FL - 200, FL, t); fones(c, P);
          notas(c, hx + 120, hy - 40, t, 0.9, '#ffe8a0'); const [x, y] = topo(P); bateria(c, x, y - 70, 0.7, niv, t); if (niv > 0.95) glow(c, x, y - 70, 140, '#35c068', 0.5 * Math.sin(u * 3) ** 2); });
        quente(st, 0.8); }],
    ]); } }; }),
  ];
}

export function bloco3() {
  const [a, b, c3, d] = tercos(3);
  return [
    // 3.1 — timidez × introversão: ela quer chegar e não consegue; ele conversa tranquilo
    cena(a, b, st => { const T = timida(), P = caioS(), R = amigoRafa(), G = fig(3, 1500, 170), G2 = fig(3, 300, 170), m = corte(3, 1 / 6); return { desenhar(t) { tomadas(t, [
      [a, u => {
        metade(st, -1, 900, 650, 1.5, () => { salaFesta(st, t, { cansa: 0.3 }); st.mundo(c => { galera(c, G, t, FL, 1, { danca: 0 });
          const tenta = win(u % 6, 1, 2, 3, 4.2); pose(T, lerp(820, 960, tenta), FL, t, 1); T.ik(-1, -56, -96); T.ik(1, lerp(60, 120, tenta), lerp(-160, -330, tenta)); T.olhar = [1, 0.2]; T.exp = 'preocupado'; T.boca = tenta > 0.5 ? 'meia' : 'tremendo'; T.blush = 0.6; T.suor = tenta; T.draw(c, t);
          const [hx, hy] = T.cabeca(); coracao(c, hx - 130, hy + 160, 0.6 + Math.abs(Math.sin(t * 9)) * 0.25, '#e2475a', 0.9); }); frio(st, 0.3); });
        metade(st, 1, 1000, 650, 1.5, () => { salaFesta(st, t); st.mundo(c => { galera(c, G2, t, FL, 1, { danca: 0 }); pose(P, 1000, FL, t); pose(R, 1200, FL, t, 2); R.olhar = [-1, 0]; P.olhar = [1, 0];
          if (Math.floor(u / 2.5) % 2) { fala(P, t); P.ik(1, 130, -250 + Math.sin(t * 4) * 30); P.ik(-1, -58, -86); R.boca = 'sorriso'; R.ik(-1, -58, -86); R.ik(1, 58, -86); } else { ri(R, t, 1); P.exp = 'feliz'; P.boca = 'sorriso'; P.ik(-1, -58, -86); P.ik(1, 58, -86); R.ik(-1, -58, -86); R.ik(1, 58, -86); }
          R.draw(c, t); P.draw(c, t); }); quente(st, 0.4); });
        divisoria(st.c); }],
      [m, u => { const k = ease(u, 0, b - m);
        pose(T, 960, FL, t, 1); T.ik(-1, -50, -200); T.ik(1, 50, -205); T.olhar = [0.6, 0.4]; T.exp = 'medo'; T.boca = 'tremendo'; T.blush = 0.7; T.suor = 0.8; T.tremor = 0.4;
        const [hx, hy] = T.cabeca(); st.setCam(hx + 120, lerp(hy + 60, hy, k), lerp(2.2, 2.6, k));
        salaFesta(st, t, { cansa: 0.4 });
        st.mundo(c => { T.draw(c, t);
          pensamento(c, hx + 330, hy - 170, 210, ease(u, 1, 2), c => { for (let i = 0; i < 5; i++) { const x = -150 + i * 75, y = Math.sin(i) * 20; circle(c, x, y, 30, ['#d9a37a', '#f0c8a8', '#8a5a3c', '#e8b892', '#c8906a'][i], { lw: 4 }); for (const s of [-1, 1]) circle(c, x + s * 10, y - 4, 4, '#2b1f2a', { stroke: null }); line(c, [[x - 10, y + 12], [x + 10, y + 8]], '#2b1f2a', 3); } }, -1); });
        frio(st, 0.45); }],
    ]); } }; }),
    // 3.2 — ele não é tímido: conversa, faz piada no café; depois volta sozinho, tranquilo
    cena(b, c3, st => { const P = caioS(), R = amigoRafa(), N = amigaNina(), m = corte(3, 0.5); return { desenhar(t) { tomadas(t, [
      [b, u => { const k = ease(u, 0, m - b); st.setCam(lerp(900, 1000, k), 640, lerp(1.4, 1.7, k));
        cafeDentro(st, t);
        st.mundo(c => { mesaCafe(c, 1000, FL); xicara(c, 920, FL - 266, t); xicara(c, 1080, FL - 266, t);
          for (const [Q, x, o] of [[R, 700, 1], [P, 1000, 0], [N, 1300, 2]]) { pose(Q, x, FL - 130, t, o); Q.ik(-1, -58, -86); Q.ik(1, 58, -86); Q.semPernas = true; }
          const conta = (u % 7) < 4.4; if (conta) { fala(P, t); P.ik(1, 150, -300 + Math.sin(t * 4) * 40); P.ik(-1, -140, -280); R.olhar = [1, 0]; N.olhar = [-1, 0]; R.boca = 'sorriso'; N.boca = 'sorriso'; } else { ri(P, t); ri(R, t, 1); ri(N, t, 2); N.ik(-1, -40, -280); }
          R.draw(c, t); N.draw(c, t); P.draw(c, t); mesaCafe(c, 1000, FL); xicara(c, 920, FL - 266, t); xicara(c, 1080, FL - 266, t); });
        quente(st, 0.6); }],
      [m, u => { const x = lerp(-200, 2200, (u) / (c3 - m)); st.setCam(x + 60, 640, 1.5);
        ruaCidade(st, t, { fase: 'tarde' });
        st.mundo(c => { pose(P, x, 980, t); anda(P, t, 6.5); P.exp = 'normal'; P.boca = 'sorriso'; P.olhar = [1, -0.2]; P.draw(c, t); fones(c, P); const [hx, hy] = P.cabeca(); notas(c, hx + 90, hy - 30, t, 0.8); });
        quente(st, 0.5); }],
    ]); } }; }),
    // 3.3 — o que recarrega cada um: ela com medo do julgamento, ele só precisa de silêncio
    cena(c3, d, st => { const T = timida(), P = caioS(), m = corte(3, 5 / 6); return { desenhar(t) { tomadas(t, [
      [c3, u => {
        metade(st, -1, 980, 640, 1.6, () => { quartoC(st, t, { luz: 0.1 }); st.mundo(c => { cama(c, 980); pose(T, 980, 0, t, 1); T.maoD = celular2(1); T.frente = [false, true]; T.ik(1, 40, -140); T.ik(-1, -58, -90); T.olhar = [0.2, 0.7]; T.exp = 'preocupado'; T.boca = 'triste'; T.palp = 0.3; sentado(c, T, FL - 200, FL, t); const [hx, hy] = T.cabeca(); glow(c, hx + 30, hy + 60, 160, '#bfe0ff', 0.5);
          pensamento(c, hx + 200, hy - 200, 150, ease(u, 1, 2), c => { for (let i = 0; i < 3; i++) { circle(c, -60 + i * 60, 0, 26, ['#d9a37a', '#f0c8a8', '#8a5a3c'][i], { lw: 4 }); } line(c, [[-110, 40], [110, -40]], '#e2473a', 8); }); }); frio(st, 0.45); });
        metade(st, 1, 1000, 620, 1.6, () => { quartoC(st, t, { luz: 0.75 }); st.mundo(c => { planta(c, 1300, FL, 1.1, t); pose(P, 1000, 0, t); P.maoE = livroMao(); P.frente = [true, false]; P.ik(-1, 10, -150); P.ik(1, 60, -90); P.olhar = [-0.2, 0.7]; P.boca = 'sorriso'; P.palp = 0.2; rrect(c, 820, FL - 230, 360, 60, 20, '#c86a4a', { lw: 6 }); sentado(c, P, FL - 210, FL, t); const [x, y] = topo(P); bateria(c, x + 160, y - 30, 0.7, lerp(0.3, 1, ease(u, 0.5, m - c3 - 1)), t); }); quente(st, 0.5); });
        divisoria(st.c); }],
      [m, u => { const k = ease(u, 0, d - m); st.setCam(lerp(900, 1050, k), lerp(600, 640, k), lerp(1.2, 1.6, k));
        quartoC(st, t, { luz: 0.85 });
        st.mundo(c => { planta(c, 1500, FL, 1.2, t); escrivaninha(c, 300, FL, t, { lamp: 0, tela: 0 }); pose(P, 1050, 0, t); P.maoD = canecaMao(); P.frente = [false, true]; P.ik(1, 46, -180 + Math.sin(u * 0.8) * 10); P.ik(-1, -60, -90); P.olhar = [0.6, -0.3]; P.boca = 'sorriso'; P.exp = u > 3 && u < 5 ? 'fechado' : 'normal'; rrect(c, 870, FL - 230, 360, 60, 20, '#c86a4a', { lw: 6 }); sentado(c, P, FL - 210, FL, t); });
        quente(st, 0.6); }],
    ]); } }; }),
  ];
}
