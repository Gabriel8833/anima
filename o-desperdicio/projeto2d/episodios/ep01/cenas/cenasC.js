// Capítulos 6–7: o medo do arrependimento; talvez você ainda tenha tempo
import { lerp, clamp, sstep, win, rng, mix, easeOut, TAU } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud, vgrad } from '../../../motor/desenho.js';
import { theo, theoVelho, figurante, maeFam, paiFam, celular2, canecaMao } from '../../../personagens/elenco.js';
import { FL, ceu, quartoC, cama, escrivaninha, cadeira, planta, parque, bancoP, arvoreP, cafeDentro, mesaCafe, xicara, salaJantar, mesaJantar, ruaCidade, cozinhaC, pensamento, coracao } from '../../../cenarios/sozinho.js';
import { foto } from '../../../cenarios/lugares.js';
import { W, H, chuvaAr, neblina, relogio, quadroPlanos, pista, barreira, noite, lembranca, particulas, janelaChuvaFrente } from '../../../cenarios/desperdicio.js';
import { S, tP, ini, pose, baixo, anda, fala, ri, cansado, sentado, silhueta, tomadas, ease, mov, metade, divisoria, topo, cena, DURACAO } from './comum.js';
import { quartoNoite, theoCama } from './cenasA.js';

function violao(c, x, y, rot = -0.25, poeira = 0, brilho = 0) { c.save(); c.translate(x, y); c.rotate(rot); ellipse(c, 0, -110, 76, 96, '#8a5a3a', { lw: 5 }); ellipse(c, 0, -40, 90, 80, '#8a5a3a', { lw: 5 }); circle(c, 0, -80, 22, '#2a1a10', { stroke: null }); rrect(c, -12, -440, 24, 330, 4, '#5a3a20', { lw: 4 }); for (let k = -2; k <= 2; k++) line(c, [[k * 4, -430], [k * 4, -40]], '#d8d8e0', 1.5); if (poeira > 0) { c.globalAlpha = 0.45 * poeira; ellipse(c, 0, -80, 84, 120, '#9aa0b0', { stroke: null }); } c.restore(); if (brilho > 0) glow(c, x, y - 120, 260, '#ffd8a0', 0.5 * brilho); }
function abraco(c, A, B, t) { B.semBracos = true; A.draw(c, t); B.draw(c, t); B.semBracos = false; B.ik(-1, -150, -200, true); B.ik(1, -100, -140); B.frente = [true, true]; B.drawArms(c, t); }

// ================= CAPÍTULO 6 =================
export const capitulo6 = () => [
  // 6.1 — preocupados com um futuro perfeito, esquecemos o presente (a família ri na sala ao lado)
  cena('p41s1', st => { const P = theo(), M = maeFam(), Pa = paiFam(); return { desenhar(t) { const u = t - ini('p41s1');
    st.setCam(lerp(1000, 820, ease(u, 0, 9)), 580, lerp(1.4, 1.15, ease(u, 0, 9))); quartoC(st, t, { luz: 0.12, fora: 'chuvaNoite' });
    st.mundo(c => { // porta aberta para a sala iluminada
      rrect(c, 180, 360, 360, 580, 6, '#2a2430', { lw: 6 }); c.save(); c.beginPath(); c.rect(190, 370, 340, 570); c.clip(); vgrad(c, 190, 370, 340, 570, [[0, '#7a6a5a'], [1, '#5a4a40']]); glow(c, 360, 500, 300, '#ffd8a0', 0.6); for (const [Q, x, o] of [[M, 290, 1], [Pa, 440, 2]]) { pose(Q, x, 1040, t, o); Q.s = 0.7; baixo(Q); ri(Q, t, o); Q.draw(c, t); } c.restore();
      cadeira(c, 1250, FL); pose(P, 1250, 0, t); P.ik(1, 30 + Math.sin(t * 5) * 8, -96); P.ik(-1, -40, -92); cansado(P, t); P.olhar = [0, 0.9]; sentado(c, P, FL - 230, FL, t); escrivaninha(c, 1250, FL + 120, t, { lamp: 1, tela: 1, nbx: 250 }); c.save(); c.translate(1230, FL - 186); rrect(c, -110, -12, 220, 16, 3, '#9ab0d0', { lw: 3 }); c.restore(); });
    noite(st, 0.65); } }; }),
  // 6.2 — a conversa, a tarde comum, a refeição em família, a caminhada, a risada
  cena('p42s1', st => { const P = theo(), M = maeFam(), Pa = paiFam(), A = figurante(2), B = figurante(5), [a2] = S('p42s2'), [a3] = S('p42s3'), [a4] = S('p42s4'), [a5] = S('p42s5'); return { desenhar(t) { tomadas(t, [
    [ini('p42s1'), u => { st.setCam(960, 560, 1.6); cozinhaC(st, t, { luz: 0.5 }); st.mundo(c => { for (const [Q, x, o] of [[M, 760, 1], [P, 1160, 0]]) { pose(Q, x, FL - 130, t, o); Q.semPernas = true; baixo(Q); } fala(M, t, 1); M.olhar = [1, 0]; M.ik(1, 120, -240); P.olhar = [-1, 0]; P.boca = 'sorriso'; P.palp = 0.15; M.draw(c, t); P.draw(c, t); rrect(c, 560, FL - 160, 800, 30, 8, '#a87a4a', { lw: 5 }); xicara(c, 860, FL - 160, t); xicara(c, 1060, FL - 160, t); }); lembranca(st, 0.35); noite(st, 0.3); }],
    [a2 - 0.3, u => { st.setCam(lerp(900, 980, u / 3), 560, 1.4); quartoC(st, t, { luz: 0.85, fora: 'tarde' }); st.mundo(c => { rrect(c, 700, FL - 230, 500, 70, 26, '#5a6a8a', { lw: 6 }); pose(P, 950, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); P.exp = 'fechado'; P.boca = 'sorriso'; P.squash = Math.sin(t * 1.1) * 0.02; sentado(c, P, FL - 230, FL, t); particulas(c, t, 0.4, '#fff2d0'); }); lembranca(st, 0.4); noite(st, 0.2); }],
    [a3 - 0.3, u => { st.setCam(1000, 600, 1.3); salaJantar(st, t); st.mundo(c => { for (const [Q, x, o] of [[Pa, 640, 2], [P, 1000, 0], [M, 1360, 1]]) { pose(Q, x, FL - 133, t, o); Q.semPernas = true; baixo(Q); } fala(Pa, t, 2); Pa.ik(1, 150, -280); P.boca = 'sorriso'; P.olhar = [-1, 0]; ri(M, t, 1); [Pa, P, M].forEach(Q => Q.draw(c, t)); mesaJantar(c, 1000, 700, t); }); lembranca(st, 0.35); noite(st, 0.3); }],
    [a4 - 0.3, u => { const x = lerp(400, 1100, u / 3); st.setCam(x + 80, 680, 1.3); parque(st, t, { fase: 'tarde', folhas: 0.8 }); st.mundo(c => { pose(P, x, 1060, t); anda(P, t, 4, 12); P.olhar = [0.6, -0.5]; P.boca = 'sorriso'; P.palp = 0.1; P.vento = 1; P.draw(c, t); }); lembranca(st, 0.35); noite(st, 0.3); }],
    [a5 - 0.3, u => { st.setCam(960, 600, 1.5); cafeDentro(st, t, { fase: 'tarde' }); st.mundo(c => { for (const [Q, x, o] of [[A, 760, 1], [P, 1000, 0], [B, 1240, 2]]) { pose(Q, x, FL - 130, t, o); Q.semPernas = true; baixo(Q); ri(Q, t, o); Q.ik(-1, -30, -250); } [A, B, P].forEach(Q => Q.draw(c, t)); mesaCafe(c, 1000, FL); }); lembranca(st, 0.35); noite(st, 0.3); }],
  ]); } }; }),
  // 6.3 — naquele momento tudo parece comum... daqui a alguns anos, você daria tudo por mais cinco minutos
  cena('p43s1', st => { const V = theoVelho(), m = S('p44s1')[0] - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p43s1'), u => { st.setCam(960, 540, lerp(1.0, 1.6, ease(u, 0.8, 3))); const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#1a1c28'], [1, '#2a2c3c']]); foto(c, 960, 540, lerp(2.6, 1.4, ease(u, 0.3, 2.5)), t, { rot: lerp(0, -0.06, ease(u, 0.3, 2.5)), sepia: 0.6 }); particulas(c, t, 0.4, '#fff0d0'); noite(st, 0.3); }],
    [m, u => { pose(V, 1300, FL, t); V.ik(-1, -30, -200); V.ik(1, 30, -202); V.frente = [true, true]; V.olhar = [-0.2, 0.8]; V.exp = 'normal'; V.boca = 'reta'; V.palp = 0.35; const [hx, hy] = V.cabeca(), k = ease(u, 0, ini('p45s1') - m);
      st.setCam(lerp(1150, hx, k), lerp(560, hy + 80, k), lerp(1.3, 2.6, k)); quartoC(st, t, { luz: 0.3, fora: 'chuva' }); st.mundo(c => { relogio(c, 760, 260, 70, 5 + u * 0.02, { tic: u * 8 }); V.draw(c, t); const [mx, my] = V.mao(1); foto(c, mx - 20, my - 40, 0.28, t, { rot: -0.1, sepia: 0.7, brilho: 0.2 }); if (u > 5) { const [ex, ey] = V.olhoMundo(1); ellipse(c, ex + 2, ey + 12 + ease(u, 5, 7) * 20, 4, 7, 'rgba(190,220,255,0.85)', { lw: 2 }); } }); noite(st, 0.6); }],
  ]); } }; }),
  // 6.4 — o medo de se arrepender: a sombra na parede envelhece
  cena('p45s1', st => { const P = theo(), V = theoVelho(); return { desenhar(t) { const u = t - ini('p45s1'), vira = ease(t, S('p46s1')[0] - 0.4, S('p46s1')[0] + 1.6);
    st.setCam(lerp(960, 900, ease(u, 0, 8)), lerp(560, 520, ease(u, 0, 8)), lerp(1.2, 1.5, ease(u, 0, 8))); quartoNoite(st, t, { relogioH: 3.8, farol: false });
    st.mundo(c => { c.save(); c.globalAlpha = 0.55; c.translate(260, 0); c.scale(1.35, 1.35); c.translate(-760, -320); c.filter = 'brightness(0) blur(3px)'; pose(V, 960, FL, t); V.ik(-1, -58, -86); V.ik(1, 58, -86); V.lean = -0.06; c.globalAlpha = 0.55 * vira; V.draw(c, t); c.globalAlpha = 0.55 * (1 - vira); pose(P, 960, FL, t); baixo(P); P.draw(c, t); c.restore();
      cama(c, 1100); theoCama(c, P, t, 1100, { olhar: [-0.7, -0.2], palp: 0.35 }); glow(c, 1700, 400, 600, '#8aa0d8', 0.12); });
    noite(st, 0.8); } }; }),
  // 6.5 — daqui a vinte anos: preocupado demais com coisas que nem eram tão importantes
  cena('p47s1', st => { const V = theoVelho(); return { desenhar(t) { const u = t - ini('p47s1'), voa = ease(u, 6, 10);
    st.setCam(lerp(800, 1100, ease(u, 0, 11)), 580, lerp(1.2, 1.4, ease(u, 0, 11))); quartoC(st, t, { luz: 0.25, fora: 'chuva' });
    st.mundo(c => { cadeira(c, 1050, FL); escrivaninha(c, 1050, FL + 120, t, { lamp: 0, tela: 0, nbx: 250 }); const r = rng(9); for (let i = 0; i < 24; i++) { const bx = 820 + r() * 460, by = FL - 190 - Math.floor(i / 4) * 10, vx = (r() - 0.3) * 900, vy = -300 - r() * 400; const x = bx + vx * voa, y = by + vy * voa + 400 * voa * voa; c.save(); c.globalAlpha = 1 - voa * 0.9; c.translate(x, y); c.rotate(voa * (r() - 0.5) * 8); rrect(c, -60, -8, 120, 16, 2, '#d8d8e0', { lw: 2 }); c.restore(); }
      pose(V, mov(u, 0, 4, 400, 760), FL, t); if (u < 4) anda(V, t, 3, 10); else baixo(V); V.olhar = [1, 0.4]; V.palp = 0.35; V.boca = 'reta'; V.draw(c, t); });
    noite(st, 0.6); } }; }),
  // 6.6 — deixou de visitar alguém, adiou uma viagem, não disse o que sentia, esperou coragem
  cena('p48s1', st => { const V = theoVelho(), marcas = ['visitar', 'adiou', 'não disse', 'passou tempo'].map(w => tP('p48s1', w)); return { desenhar(t) { let k = 0; marcas.forEach((m, i) => { if (t > m - 0.3) k = i; }); const q = t - marcas[k] + 0.3;
    if (k === 0) { st.setCam(lerp(900, 980, ease(q, 0, 3)), 600, 1.35); salaJantar(st, t); st.mundo(c => { pose(V, 700, FL - 133, t); V.semPernas = true; baixo(V); V.olhar = [1, 0]; V.palp = 0.35; V.draw(c, t); cadeira(c, 1260, FL); c.save(); c.translate(1260, FL - 420); shape(c, cc => { cc.moveTo(-90, 0); cc.quadraticCurveTo(0, 60, 90, 0); cc.lineTo(80, 120); cc.lineTo(-80, 120); cc.closePath(); }, '#8a6a9a', { lw: 4 }); c.restore(); mesaJantar(c, 980, 700, t * 0); }); }
    else if (k === 1) { st.setCam(lerp(700, 760, ease(q, 0, 3)), 420, 2.2); quartoC(st, t, { luz: 0.25, fora: 'chuva' }); st.mundo(c => { quadroPlanos(c, 730, 400, t, 0.8); c.save(); c.globalAlpha = 0.5; c.fillStyle = '#c8b080'; c.fillRect(760, 470, 240, 110); c.restore(); }); }
    else if (k === 2) { const P = V; pose(P, 960, 0, t); P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -170); P.ik(-1, -60, -150); P.olhar = [0.1, 0.8]; P.palp = 0.3; P.boca = 'reta'; const [hx, hy] = [960, FL - 90 - 210]; st.setCam(960, 520, 2.0); quartoC(st, t, { luz: 0.08, fora: 'chuvaNoite' }); st.mundo(c => { cama(c, 960); sentado(c, P, FL - 200, FL, t); }); const c = st.c; rrect(c, 1300, 300, 420, 120, 20, '#3a4a6a', { lw: 4 }); for (let i = 0; i < 3; i++) rrect(c, 1330, 330 + i * 26, 300 - i * 60, 12, 5, '#c8d0e8', { stroke: null }); const cursor = Math.sin(t * 6) > 0; if (cursor) rrect(c, 1640 - 60 * 2, 382, 4, 22, 1, '#ffffff', { stroke: null }); }
    else { st.setCam(lerp(900, 1000, ease(q, 0, 4)), 600, 1.2); const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#10121c'], [1, '#1e2030']]); st.mundo(cc => { rrect(cc, 860, 300, 260, 640, 6, '#3a3e52', { lw: 6 }); glow(cc, 990, 940, 260, '#ffe0b0', 0.35); cc.fillStyle = 'rgba(255,224,176,0.5)'; cc.fillRect(860, 936, 260, 6); pose(V, 640, FL, t); baixo(V); V.olhar = [1, 0]; V.palp = 0.4; V.ik(1, lerp(58, 140, win(q, 1, 1.8, 3, 3.8)), lerp(-86, -220, win(q, 1, 1.8, 3, 3.8))); V.draw(cc, t); }); }
    noite(st, 0.6); } }; }),
  // 6.7 — nem tudo depende de nós: dificuldades financeiras, responsabilidades, problemas familiares
  cena('p49s1', st => { const A = figurante(1), B = figurante(3), C = figurante(4), D = maeFam(true), [b0] = S('p50s1'); return { desenhar(t) { const u = t - ini('p49s1'), c = st.c;
    if (t < b0 - 0.3) { st.setCam(960, 560, lerp(1.0, 1.15, u / 5)); ruaCidade(st, t, { fase: 'chuva' }); st.mundo(cc => { for (let i = 0; i < 5; i++) { const Q = figurante(i + 1); pose(Q, 400 + i * 280, 1000 + (i % 2) * 20, t, i); baixo(Q); Q.palp = 0.4; Q.olhar = [0, 0.6]; cc.save(); cc.filter = 'saturate(0.3)'; Q.draw(cc, t); cc.restore(); } }); chuvaAr(c, t, 0.8); noite(st, 0.6); return; }
    st.setCam(960, 540, 1);
    const quadro = (i, fn) => { const x = 20 + i * 633; c.save(); c.beginPath(); c.roundRect(x, 140, 613, 800, 14); c.clip(); c.translate(x + 306, 540); c.scale(0.62, 0.62); c.translate(-960, -620); fn(); c.restore(); rrect(c, x, 140, 613, 800, 14, null, { stroke: '#4a4e60', lw: 4 }); };
    vgrad(c, 0, 0, W, H, [[0, '#0c0e16'], [1, '#161a26']]);
    quadro(0, () => { vgrad(c, -400, -200, 2800, 1600, [[0, '#2a2e3a'], [1, '#3a3e4a']]); rrect(c, 600, FL - 160, 720, 30, 6, '#6a5a4a', { lw: 4 }); pose(A, 960, FL - 130, t, 1); A.semPernas = true; A.ik(1, 40, -150 + Math.sin(t * 4) * 6); A.ik(-1, -40, -150); A.olhar = [0, 0.9]; A.palp = 0.3; A.draw(c, t); for (let k = 0; k < 5; k++) circle(c, 860 + k * 40, FL - 170, 12, '#b0a070', { lw: 2 }); });
    quadro(1, () => { vgrad(c, -400, -200, 2800, 1600, [[0, '#2a2e3a'], [1, '#3a3e4a']]); rrect(c, 520, FL - 260, 520, 120, 20, '#e8e4f0', { lw: 5 }); pose(D, 700, FL - 90, t, 2); D.semPernas = true; D.exp = 'fechado'; D.boca = 'reta'; D.draw(c, t); pose(B, 1250, FL, t, 3); B.ik(-1, -200, -180); B.ik(1, 58, -86); B.olhar = [-1, 0.4]; B.palp = 0.3; B.boca = 'reta'; B.draw(c, t); });
    quadro(2, () => { vgrad(c, -400, -200, 2800, 1600, [[0, '#14182a'], [1, '#262a3c']]); rrect(c, 300, 300, 1400, 600, 30, '#3a4258', { lw: 6 }); for (let k = 0; k < 4; k++) rrect(c, 360 + k * 330, 360, 280, 200, 10, '#1e2234', { lw: 4 }); pose(C, 960, FL - 60, t, 4); C.semPernas = true; baixo(C); C.exp = 'fechado'; C.boca = 'reta'; C.headTilt = 0.15 + Math.sin(t * 2) * 0.03; C.draw(c, t); });
    noite(st, 0.5); } }; }),
  // 6.8 — nem todo mundo tem as mesmas oportunidades: largadas diferentes, obstáculos diferentes
  cena('p51s1', st => { const R = [1, 2, 3, 4].map(figurante), P = theo(); return { desenhar(t) { const u = t - ini('p51s1');
    st.setCam(lerp(700, 1100, ease(u, 0, 11)), 600, 1.0); pista(st, t);
    st.mundo(c => { R.forEach((Q, i) => { const y = 720 + i * 90 + 40, start = [600, 300, 100, -100][i], bar = [0, 1, 2, 3][i]; for (let k = 0; k < bar; k++) barreira(c, 700 + k * 380, y, 90); const x = start + u * 70 * (1 + (3 - i) * 0.12); pose(Q, x, y, t, i); Q.s = 0.62; anda(Q, t, 8); Q.olhar = [1, 0]; Q.boca = 'reta'; c.save(); c.filter = 'saturate(0.4)'; Q.draw(c, t); c.restore(); });
      pose(P, 1500, 640, t); P.s = 0.75; baixo(P); cansado(P, t); P.olhar = [-1, 0.4]; P.draw(c, t); });
    noite(st, 0.5); } }; }),
  // 6.9 — reconhecer os limites × abandonar o que nos faz sentir vivos (o violão empoeirado)
  cena('p53s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p53s1'), limpa = ease(u, 4.5, 7.5);
    pose(P, 960, FL - 60, t); P.ik(-1, -100, -140); P.ik(1, lerp(100, 220, ease(u, 3, 4.5)), lerp(-140, -170 + Math.sin(t * 6) * 10 * limpa, ease(u, 3, 4.5))); cansado(P, t); P.olhar = [0.8, 0.5]; P.palp = 0.2;
    st.setCam(lerp(960, 1080, ease(u, 0, 10)), lerp(560, 620, ease(u, 0, 10)), lerp(1.3, 1.8, ease(u, 0, 10))); quartoC(st, t, { luz: 0.12, fora: 'chuvaNoite' });
    st.mundo(c => { cama(c, 960); violao(c, 1240, FL, -0.25, 1 - limpa, limpa); sentado(c, P, FL - 200, FL, t); });
    noite(st, 0.7 - limpa * 0.2); } }; }),
];

// ================= CAPÍTULO 7 =================
export const capitulo7 = () => [
  // 7.1 — você não precisa mudar toda a sua vida amanhã (o dia começa a clarear)
  cena('p54s1', st => { const P = theo(), [b0] = S('p55s1'); return { desenhar(t) { const u = t - ini('p54s1'), luz = lerp(0.06, 0.3, ease(u, 0, 12)), nega = ease(t, b0 + 3, b0 + 5);
    pose(P, 1100, FL, t); baixo(P); cansado(P, t); P.olhar = [0.4, -0.5]; P.palp = 0.2; P.headTilt = t > b0 + 3 && t < b0 + 4.5 ? Math.sin(t * 7) * 0.06 : 0;
    const [hx, hy] = P.cabeca(); st.setCam(lerp(1200, 1150, ease(u, 0, 10)), lerp(560, hy + 40, ease(u, 0, 10)), lerp(1.2, 1.9, ease(u, 0, 10)));
    quartoC(st, t, { luz, fora: luz > 0.2 ? 'nascer' : 'chuvaNoite' });
    st.mundo(c => { P.draw(c, t); const a = ease(t, b0 - 0.2, b0 + 0.8) * (1 - nega); pensamento(c, hx - 330, hy - 190, 190, a, cc => { rrect(cc, -120, -30, 80, 60, 8, '#6a4a3a', { lw: 3 }); line(cc, [[-100, -30], [-100, -44], [-60, -44], [-60, -30]], '#2b1f2a', 3); poly(cc, [[-10, 0], [70, -10], [86, 0], [70, 10]], '#d8dce6', { lw: 2 }); poly(cc, [[30, -4], [50, -40], [60, -4]], '#d8dce6', { lw: 2 }); rrect(cc, 100, -40, 50, 66, 3, '#f2efe6', { lw: 2 }); }); });
    noite(st, 0.5 - luz * 0.6); } }; }),
  // 7.2 — começar menor: ligar para alguém, voltar a tocar, sair sem o celular, dar atenção a quem está ao lado
  cena('p56s1', st => { const P = theo(), M = maeFam(true), A = figurante(2), [a1] = S('p57s1'), [a2] = S('p57s2'), [a3] = S('p57s3'), [a4] = S('p57s4'); return { desenhar(t) { tomadas(t, [
    [ini('p56s1'), u => { pose(P, 1100, FL, t); baixo(P); P.olhar = [0.2, -0.3]; P.palp = 0.15; P.exp = u > 1.5 && u < 3 ? 'fechado' : 'normal'; P.squash = -0.03 * win(u, 1.5, 2.2, 2.6, 3.2); const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 60, 2.2); quartoC(st, t, { luz: 0.35, fora: 'nascer' }); st.mundo(c => P.draw(c, t)); noite(st, 0.3); }],
    [a1 - 0.3, u => {
      metade(st, -1, 1000, 620, 1.7, () => { quartoC(st, t, { luz: 0.4, fora: 'nascer' }); st.mundo(c => { pose(P, 1000, FL, t); baixo(P); P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 64, -296); P.olhar = [0.3, 0]; P.boca = u > 1 ? 'sorriso' : 'reta'; P.palp = 0.15; P.draw(c, t); }); noite(st, 0.3); });
      metade(st, 1, 960, 620, 1.7, () => { cozinhaC(st, t, { luz: 0.8 }); st.mundo(c => { pose(M, 960, FL, t, 2); baixo(M); M.maoD = celular2(1); M.frente = [false, true]; M.ik(1, 64, -296); M.exp = 'feliz'; fala(M, t, 2); M.draw(c, t); }); lembranca(st, 0.2); noite(st, 0.25); });
      divisoria(st.c, 0.7); }],
    [a2 - 0.3, u => { pose(P, 960, 0, t); P.ik(-1, -60, -170); P.ik(1, 70 + Math.sin(t * 9) * 10, -120); P.frente = [true, true]; P.olhar = [0.4, 0.6]; P.exp = u > 1 ? 'fechado' : 'normal'; P.boca = 'sorriso'; P.palp = 0; st.setCam(960, 620, 1.7); quartoC(st, t, { luz: 0.5, fora: 'nascer' }); st.mundo(c => { cama(c, 960); P.semPernas = true; P.y = FL - 60; P.semBracos = true; P.draw(c, t); violao(c, 970, FL - 40, -1.0, 0, 0.6); P.semBracos = false; P.drawArms(c, t); for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI) * 0.8; ellipse(c, 1100 + i * 40, 560 - q * 200, 12, 9, '#ffe8b0', { lw: 3 }, -0.4); line(c, [[1110 + i * 40, 558 - q * 200], [1110 + i * 40, 520 - q * 200]], '#ffe8b0', 4); c.restore(); } }); noite(st, 0.25); }],
    [a3 - 0.3, u => { st.setCam(lerp(700, 1000, ease(u, 0, 4)), 600, 1.5); quartoC(st, t, { luz: 0.6, fora: 'nascer' }); st.mundo(c => { rrect(c, 360, FL - 300, 300, 26, 6, '#8a6a4a', { lw: 4 }); for (const s of [-1, 1]) rrect(c, 510 + s * 130 - 8, FL - 274, 16, 274, 3, '#6a4a3a', { lw: 3 }); const sol = ease(u, 0.4, 1.2); rrect(c, lerp(700, 520, sol), lerp(FL - 400, FL - 314, sol), 40, 72, 7, '#16161c', { lw: 3 }); pose(P, mov(u, 1.4, 4, 760, 1500), FL, t); if (u > 1.4) anda(P, t, 5); else { P.ik(1, lerp(140, 58, sol), lerp(-200, -86, sol)); P.ik(-1, -58, -86); } P.olhar = u > 1.4 ? [1, 0] : [-0.8, 0.6]; P.palp = 0.1; P.boca = 'reta'; P.draw(c, t); }); noite(st, 0.25); }],
    [a4 - 0.3, u => { st.setCam(700, 760, 1.8); parque(st, t, { fase: 'nascer', folhas: 0.5 }); st.mundo(c => { bancoP(c, 640, 900); for (const [Q, x, o] of [[A, 540, 2], [P, 740, 0]]) { pose(Q, x, 0, t, o); Q.ik(-1, -90, -140); Q.ik(1, 90, -140); } fala(A, t, 2); A.olhar = [1, 0]; P.olhar = [-1, 0]; P.boca = 'sorriso'; P.headY = Math.sin(t * 2.4) > 0.7 ? 5 : 0; P.palp = 0; for (const [Q, x, o] of [[A, 540, 2], [P, 740, 0]]) { Q.x = x; sentado(c, Q, 790, 1050, t); } bancoP(c, 640, 900); }); lembranca(st, 0.15); noite(st, 0.2); }],
  ]); } }; }),
  // 7.3 — perceber que você está aqui, neste momento
  cena('p58s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p58s1');
    pose(P, 1000, FL, t); P.ik(-1, -10, -200); P.ik(1, 58, -86); P.frente = [true, false]; P.exp = u > 2 && u < 6 ? 'fechado' : 'normal'; P.boca = 'reta'; P.palp = 0.1; P.olhar = [0.3, -0.2]; P.squash = Math.sin(t * 0.9) * 0.03;
    const [hx, hy] = P.cabeca(); st.setCam(hx + 40, hy + 100, lerp(2.0, 2.6, ease(u, 0, 9))); quartoC(st, t, { luz: 0.55, fora: 'nascer' });
    st.mundo(c => { P.draw(c, t); particulas(c, t, 0.6, '#fff0d0'); }); noite(st, 0.2); } }; }),
  // 7.4 — a ironia: esperar o futuro e depois sentir saudade do passado que estava vivendo
  cena('p59s1', st => { const P = theo(), tPas = tP('p59s1', 'sentir saudade') - 0.3; return { desenhar(t) { const u = t - ini('p59s1'), c = st.c; st.setCam(960, 540, 1);
    vgrad(c, 0, 0, W, H, [[0, '#1a1e2c'], [1, '#2a2e3e']]);
    // janela do futuro (neblina) e janela do passado (lembranças quentes)
    rrect(c, 140, 180, 520, 560, 14, '#4a4e60', { lw: 8 }); c.save(); c.beginPath(); c.rect(160, 200, 480, 520); c.clip(); vgrad(c, 160, 200, 480, 520, [[0, '#6a7088'], [1, '#9aa0b4']]); neblina(c, t, 1.4, 260); c.restore();
    rrect(c, 1260, 180, 520, 560, 14, '#4a4e60', { lw: 8 }); c.save(); c.beginPath(); c.rect(1280, 200, 480, 520); c.clip(); vgrad(c, 1280, 200, 480, 520, [[0, '#e8c890'], [1, '#c89a6a']]); foto(c, 1520, 460, 0.9, t, { sepia: 0.5, brilho: ease(t, tPas, tPas + 1) * 0.5 }); c.restore();
    pose(P, 960, 1060, t); P.s = 1.35; baixo(P); cansado(P, t); P.olhar = t < tPas ? [-1, -0.2] : t < tPas + 4 ? [1, -0.2] : [0, 0]; P.draw(c, t);
    glow(c, 1520, 460, 300, '#ffd8a0', 0.25 * ease(t, tPas, tPas + 1)); noite(st, 0.35); } }; }),
  // 7.5 — talvez você não esteja desperdiçando sua vida; talvez esteja apenas cansado
  cena('p60s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p60s1'), chuva = 1 - ease(u, 2, 12);
    pose(P, 960, FL - 60, t); const [hx, hy] = P.cabeca(); st.setCam(lerp(960, hx, ease(u, 0, 10)), lerp(560, hy + 60, ease(u, 0, 10)), lerp(1.0, 2.1, ease(u, 0, 12)));
    quartoC(st, t, { luz: lerp(0.3, 0.5, ease(u, 0, 12)), fora: chuva > 0.5 ? 'chuva' : 'nascer' });
    st.mundo(c => { cama(c, 960); theoCama(c, P, t, 960, { olhar: [0.2, -0.1], palp: lerp(0.35, 0.15, ease(u, 6, 12)), boca: u > 10 ? 'sorriso' : 'reta' }); });
    noite(st, 0.4 * chuva); janelaChuvaFrente(st.c, t, 0.35 * chuva, { moldura: false }); } }; }),
  // 7.6 — tudo bem não ter tudo resolvido: ele abre a janela; o sol nasce; um novo caminho
  cena('p62s1', st => { const P = theo(), [b0] = S('p63s1'), m = b0 - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p62s1'), u => { const ab = ease(u, 0.8, 2.4); pose(P, 1460, FL, t); baixo(P); P.ik(-1, lerp(-58, -130, ab), lerp(-86, -380, ab)); P.ik(1, lerp(58, 130, ab), lerp(-86, -380, ab)); P.olhar = [0, -0.6]; P.palp = 0.1; P.boca = u > 2.5 ? 'sorriso' : 'reta'; P.vento = ab;
      st.setCam(lerp(1300, 1460, ease(u, 0, 4)), lerp(520, 480, ease(u, 0, 4)), lerp(1.2, 1.5, ease(u, 0, 4))); quartoC(st, t, { luz: lerp(0.45, 0.9, ab), fora: 'nascer' }); st.mundo(c => { silhueta(c, () => P.draw(c, t), `brightness(${lerp(0.4, 0.9, ab)})`); glow(c, 1460, 380, 600, '#ffe0a0', 0.4 * ab); }); noite(st, 0.15); }],
    [m, u => { const T = ini('p64s1') - m, x = lerp(200, 1200, u / T), vira = ease(u, T * 0.55, T * 0.75); st.setCam(x + 200, 560, 1.15); ceu(st, t, { fase: 'nascer', sol: 0.35, base: 760, passaros: 0.8 });
      st.mundo(c => { vgrad(c, -1600, 760, 5200, 900, [[0, '#7a8a7a'], [1, '#4a5a4a']]); shape(c, cc => { cc.moveTo(-1600, 1000); cc.lineTo(1100, 1000); cc.lineTo(2600, 1000); cc.lineTo(2600, 1080); cc.lineTo(-1600, 1080); cc.closePath(); }, '#b8aa90', { lw: 4 }); shape(c, cc => { cc.moveTo(1100, 1000); cc.quadraticCurveTo(1500, 900, 2400, 820); cc.lineTo(2440, 860); cc.quadraticCurveTo(1560, 950, 1160, 1040); cc.closePath(); }, '#c8ba9a', { lw: 4 });
        pose(P, x, 1040 - vira * 80, t); anda(P, t, 4.5, 14); P.olhar = [1, -0.3 - vira * 0.3]; P.palp = 0.05; P.boca = 'reta'; P.vento = 0.7; P.draw(c, t); });
      noite(st, 0.15); }],
  ]); } }; }),
  // 7.7 — a vida não precisa de um roteiro perfeito: o que já existe ao redor
  cena('p64s1', st => { const P = theo(), G = [figurante(1), figurante(3), figurante(6)], V = figurante(4); return { desenhar(t) { const u = t - ini('p64s1'), x = lerp(-200, 2300, u / 19), cor = ease(u, 2, 16);
    st.setCam(x + 120, 640, 1.3); ruaCidade(st, t, { fase: 'nascer' });
    st.mundo(c => { for (const ax of [800, 1900]) arvoreP(c, ax, 900, t * 1.6); G.forEach((Q, i) => { pose(Q, 900 + i * 170, 990, t, i); if (i === 1) fala(Q, t, i); else ri(Q, t, i); Q.olhar = [i === 0 ? 1 : -1, 0]; Q.draw(c, t); }); pose(V, 1700, 990, t, 5); baixo(V); V.ik(1, 130, -380 + Math.sin(t * 7) * 18); V.exp = 'feliz'; V.boca = 'sorriso'; V.olhar = [-1, 0]; V.draw(c, t);
      pose(P, x, 995, t); anda(P, t, 4.4, 14); P.olhar = [Math.sin(u * 0.6) * 0.8, -0.2]; P.palp = 0.05; P.boca = Math.abs(x - 1700) < 250 ? 'sorriso' : 'reta'; if (Math.abs(x - 1700) < 250) P.ik(1, 120, -360); P.draw(c, t); });
    noite(st, 0.35 * (1 - cor)); quente(st, 0.3 * cor); } }; }),
  // 7.8 — quantos momentos você realmente esteve presente para viver (um abraço)
  cena('p66s1', st => { const P = theo(), M = maeFam(true); return { desenhar(t) { const u = t - ini('p66s1'), junto = ease(u, 1.2, 3.5);
    pose(P, lerp(700, 900, junto), FL, t); baixo(P); P.olhar = [1, 0]; P.boca = 'sorriso'; P.palp = 0.1; P.exp = junto > 0.9 ? 'fechado' : 'normal'; if (junto < 1 && u > 1.2) anda(P, t, 5);
    pose(M, 1020, FL, t, 2); baixo(M); M.olhar = [-1, 0]; M.exp = junto > 0.9 ? 'fechado' : 'feliz'; M.boca = 'sorriso'; if (junto < 0.9) { M.ik(-1, -150, -260); M.ik(1, 150, -260); }
    const [hx, hy] = M.cabeca(); st.setCam(lerp(900, 960, junto), lerp(640, hy + 120, ease(u, 3, 10)), lerp(1.3, 2.0, ease(u, 3, 10)));
    salaJantar(st, t); st.mundo(c => { if (junto > 0.9) abraco(c, P, M, t); else { P.draw(c, t); M.draw(c, t); } particulas(c, t, 0.4, '#fff0d0'); }); quente(st, 0.35); noite(st, 0.15); } }; }),
  // 7.9 — parar por alguns instantes, olhar ao redor... e começar a viver a vida que está acontecendo agora
  cena('p68s1', st => { const P = theo(), tOl = S('p69s1')[0] - 0.3, tVi = S('p70s1')[0] - 0.3; return { desenhar(t) { const u = t - ini('p68s1');
    const para = t > ini('p68s1') + 4 && t < tVi + 1, x = t < tVi + 1 ? mov(u, 0, 4, 600, 960) : mov(t, tVi + 1, tVi + 12, 960, 2200);
    pose(P, x, 1060, t); if (para) { baixo(P); P.olhar = t > tOl ? [Math.sin((t - tOl) * 1.2) * 0.9, -0.3] : [0, -0.2]; P.exp = t > tOl - 3 && t < tOl ? 'fechado' : 'normal'; P.squash = Math.sin(t * 0.9) * 0.03; } else anda(P, t, 4, 12); P.palp = 0; P.boca = t > tVi ? 'sorriso' : 'reta'; P.vento = 0.6;
    const fin = ease(t, tVi + 2, DURACAO - 2);
    st.setCam(lerp(x, 1500, fin), lerp(700, 420, fin) + (t > tOl && t < tVi ? Math.sin((t - tOl) * 0.8) * 30 : 0), lerp(1.5, 0.8, fin), t > tOl && t < tVi ? Math.sin((t - tOl) * 0.7) * 0.02 : 0);
    parque(st, t, { fase: 'nascer', folhas: 0.6 }); st.mundo(c => { glow(c, 2200, 620, 900, '#ffe0a0', 0.35 + fin * 0.3); P.draw(c, t); particulas(c, t, 0.4, '#fff2d0'); });
    quente(st, 0.35 + fin * 0.2); } }; }),
];
function quente(st, a) { const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.35 * a; c.fillStyle = '#ffb060'; c.fillRect(0, 0, W, H); c.restore(); }
