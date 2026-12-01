// Capítulos 6–8: o despertar, a verdade sobre a magia, o começo de uma lenda
import { lerp, clamp, sstep, win, rng, mix, easeOut, easeIn, TAU, impulse } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud, vgrad, rune, magicCircle } from '../../../motor/desenho.js';
import { escudo, feixe, explosao, onda } from '../../../motor/efeitos.js';
import { kael, roxo, marcas, edric, cajado, aldran, guarda, lanca, maeK, paiK, figuraEncapuzada } from '../../../personagens/elenco.js';
import { arvore } from '../../../cenarios/medieval.js';
import { W, H, CH, simbolo, magiaRoxa, ceu, vilarejo, fogoChama, pergaminho, pedra, torreAntiga, mapa, casteloEsquecido, caminhoMontanhas, casaPedra, frioF, quenteF, roxoF, distorcao } from '../../../cenarios/fantasia.js';
import { S, tP, ini, pose, baixo, anda, sentado, silhueta, tomadas, ease, mov, cena, DURACAO } from './comum.js';
import { elemento, fundoMistico, kaelEmPe } from './cenasA.js';
import { bolaFogo } from './cenasB.js';

function edricPose(E, x, y, t, o = {}) { pose(E, x, y, t, 3); E.maoD = cajado(0.6); E.ik(1, 60, -150); E.ik(-1, -58, -86); E.olhar = [0, 0.1]; E.boca = 'reta'; E.palp = 0.15; Object.assign(E, o); return E; }
// Kael flutuando com a magia desperta
function kaelDesperto(P, x, y, t, o = {}) { pose(P, x, y - 30 - Math.sin(t * 2) * 8, t); P.ik(-1, -110, -150); P.ik(1, 110, -150); P.exp = 'determinado'; P.boca = 'reta'; P.olhar = [0, 0]; P.vento = 1; roxo(P, 1); Object.assign(P, o); return P; }
function ajoelhado(c, P, x, chao, t) { P.semPernas = true; P.y = chao - 130 + 140 * P.s; P.x = x; P.draw(c, t); const s = P.s; for (const k of [-1, 1]) { ellipse(c, x + k * 40 * s, chao - 40 * s, 34 * s, 40 * s, P.d.perna, { lw: 5 }); ellipse(c, x + k * 40 * s + k * 30 * s, chao - 8 * s, 50 * s, 16 * s, P.d.perna, { lw: 4 }); } P.drawArms(c, t); }

// ================= CAPÍTULO 6 =================
export const capitulo6 = () => [
  // 6.1 — os olhos ficam completamente roxos
  cena('p60s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p60s1'); kaelEmPe(P, 700, 1000, t, { exp: 'normal', boca: 'reta', olhar: [0, 0], olhoTam: 1.1, vento: 1 }); roxo(P, 1); P.brilhoOlhos = 0.6 + ease(u, 0, 1.5) * 0.6; const [hx, hy] = P.cabeca(); st.setCam(hx, hy, lerp(5.0, 4.2, ease(u, 0, 3)), 0, [Math.sin(t * 40) * 0.1, 0]);
    vilarejo(st, t, { fase: 'noite', fogo: 1 }); st.mundo(c => { P.draw(c, t); magiaRoxa(c, hx, hy + 40, 160, t, 0.6); }); roxoF(st, 0.5); distorcao(st, 0.3, t); } }; }),
  // 6.2 — marcas brilhantes nos braços; o fogo do príncipe é absorvido
  cena('p61s1', st => { const P = kael(), A = aldran(), tAbs = S('p62s1')[0]; return { desenhar(t) { const u = t - ini('p61s1'), some = ease(u, 2.5, tAbs - ini('p61s1') + 1.5), fim = ease(t, tAbs, tAbs + 1.5);
    kaelDesperto(P, 700, 1000, t); st.setCam(lerp(760, 900, ease(u, 0, 4)), lerp(720, 640, ease(u, 0, 4)), lerp(2.0, 1.3, ease(u, 0, 5)));
    vilarejo(st, t, { fase: 'noite', fogo: 1 }); st.mundo(c => { pose(A, 1420, 1000, t, 2); baixo(A); A.exp = 'choque'; A.boca = 'o'; A.olhar = [-1, 0]; A.draw(c, t); P.draw(c, t); marcas(c, P, ease(u, 0, 1.5), t);
      const fx = 1060, fy = 620; bolaFogo(c, fx, fy, 170 * (1 - some), t); const r = rng(5); for (let i = 0; i < 40 * (1 - fim); i++) { const q = ((t * 0.8 + r()) % 1), x = lerp(fx + (r() - 0.5) * 200, 700, q), y = lerp(fy + (r() - 0.5) * 200, 760, q); sparkle(c, x, y, 6 + r() * 6, q > 0.5 ? '#d8a8ff' : '#ffb040', 0.9 * some); }
      magiaRoxa(c, 700, 760, 140 + fim * 200, t, 0.5 + fim * 0.5); if (fim > 0) { c.save(); c.globalAlpha = 1 - fim; circle(c, 700, 760, 60 + fim * 600, null, { stroke: '#e0b8ff', lw: 8 }); c.restore(); } });
    quenteF(st, 0.6 * (1 - some)); roxoF(st, 0.3 + some * 0.4); } }; }),
  // 6.3 — Kael levanta a mão: uma onda roxa atravessa a praça
  cena('p63s1', st => { const P = kael(), A = aldran(), G = [guarda(0), guarda(1), guarda(2), guarda(3)], tO = S('p64s1')[0]; return { desenhar(t) { const u = t - ini('p63s1'), q = clamp((t - tO) / 2.2);
    kaelDesperto(P, 500, 1000, t); P.ik(1, lerp(110, 200, ease(u, 0.2, 1)), lerp(-150, -330, ease(u, 0.2, 1)));
    st.setCam(lerp(700, 1000, ease(t, tO, tO + 2)), lerp(640, 560, ease(t, tO, tO + 2)), lerp(1.4, 1.0, ease(t, tO, tO + 2)), 0, [Math.sin(t * 60) * 0.5 * win(q, 0, 0.1, 0.4, 0.8), Math.cos(t * 50) * 0.4 * win(q, 0, 0.1, 0.4, 0.8)]);
    vilarejo(st, t, { fase: 'noite', fogo: 1 });
    st.mundo(c => { if (q > 0) { for (let i = 0; i < 6; i++) { const r = rng(i + 4), x = 600 + q * (300 + i * 260); line(c, [[x - 40, 1020 + r() * 60], [x + 40, 1060 + r() * 60], [x + 80, 1030 + r() * 60]], '#1a1010', 6); } onda(c, 560, 760, 0, q * 1.2, 1700, '#b050ff', 1); }
      [A, ...G].forEach((Q, i) => { const x0 = 1150 + i * 180, voa = clamp((q * 1700 - (x0 - 560)) / 300); pose(Q, x0 + voa * 600, 1000 - Math.sin(voa * Math.PI) * 200, t, i); if (i) Q.maoD = lanca(); Q.lean = voa * 1.5; Q.exp = voa > 0 ? 'choque' : 'medo'; Q.boca = 'aberta'; Q.olhar = [-1, 0]; Q.ik(-1, -120, -300); Q.ik(1, 120, -300); Q.draw(c, t); });
      P.draw(c, t); marcas(c, P, 1, t); magiaRoxa(c, 500, 760, 220, t, 0.8); });
    roxoF(st, 0.6); distorcao(st, 0.6 * win(q, 0, 0.1, 0.3, 0.7), t); st.overlay('#e8d0ff', win(q, 0, 0.04, 0.08, 0.3) * 0.6); } }; }),
  // 6.4 — silêncio; ele descobre o verdadeiro alcance do seu poder
  cena('p65s1', st => { const P = kael(), tM = S('p66s1')[0]; return { desenhar(t) { const u = t - ini('p65s1');
    if (t < tM - 0.3) { st.setCam(960, 520, 0.9); vilarejo(st, t, { fase: 'noite', fogo: 0.6 }); st.mundo(c => { kaelDesperto(P, 500, 1000, t); P.draw(c, t); marcas(c, P, 1, t); magiaRoxa(c, 500, 760, 160, t, 0.6); for (let i = 0; i < 5; i++) { const Q = guarda(i); pose(Q, 1500 + i * 160, 1040, t, i); Q.lean = 1.5; Q.exp = 'fechado'; Q.draw(c, t); } for (let i = 0; i < 6; i++) cloud(c, 700 + i * 260, 900 - ((t * 20 + i * 40) % 200), 80, 'rgba(60,50,60,0.4)', { seed: i }); }); roxoF(st, 0.4); return; }
    kaelDesperto(P, 960, 1000, t, { exp: 'choque', boca: 'o', olhar: [0, 0.9] }); P.ik(-1, -40, -150); P.ik(1, 40, -152); P.frente = [true, true]; const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 90, lerp(2.4, 2.8, ease(t, tM, tM + 4)));
    vilarejo(st, t, { fase: 'noite', fogo: 0.6 }); st.mundo(c => { P.draw(c, t); marcas(c, P, 1, t); const [mx, my] = P.mao(1); magiaRoxa(c, mx - 30, my - 40, 70, t, 0.9); }); roxoF(st, 0.5); } }; }),
  // 6.5 — mas não conseguia controlá-lo: pedras flutuam, construções tremem, a energia cresce
  cena('p67s1', st => { const P = kael(), [a1] = S('p68s1'), [a2] = S('p68s2'), [a3] = S('p69s1'); return { desenhar(t) { const u = t - ini('p67s1'), cresce = ease(t, a2, a3 + 3), sobe = ease(t, a1, a1 + 2);
    kaelDesperto(P, 960, 1000, t, { exp: 'medo', boca: 'aberta', olhar: [Math.sin(t * 3) * 0.6, -0.2], tremor: 0.4 }); P.ik(-1, -150, -300); P.ik(1, 150, -300);
    st.setCam(960, lerp(640, 520, ease(u, 0, 10)), lerp(1.6, 0.85, ease(u, 0, 12)), Math.sin(t * 0.7) * 0.02 * cresce, [Math.sin(t * 40) * 0.25 * cresce, Math.cos(t * 37) * 0.2 * cresce]);
    vilarejo(st, t, { fase: 'noite', fogo: 0.5 });
    st.mundo(c => { magiaRoxa(c, 960, 760, 200 + cresce * 700, t, 0.6 + cresce * 0.4); const r = rng(9); for (let i = 0; i < 22; i++) { const x0 = -300 + r() * 2500, y0 = 1020 + r() * 40, ph = r() * TAU, rad = Math.hypot(x0 - 960, y0 - 760) * (1 - cresce * 0.5), an = Math.atan2(y0 - 760, x0 - 960) + cresce * t * 0.6; const x = lerp(x0, 960 + Math.cos(an) * rad, cresce), y = lerp(y0 - sobe * (80 + r() * 200) + Math.sin(t * 2 + ph) * 12, 760 + Math.sin(an) * rad * 0.6, cresce); if (i % 4 === 0) { c.save(); c.translate(x, y); c.rotate(t + i); rrect(c, -40, -20, 80, 40, 4, '#6a5a4a', { lw: 3 }); c.restore(); } else pedra(c, x, y, 0.6 + r() * 0.6); }
      P.draw(c, t); marcas(c, P, 1, t); });
    roxoF(st, 0.5 + cresce * 0.4); distorcao(st, 0.3 + cresce * 0.6, t); } }; }),
  // 6.6 — Edric corre e usa toda a sua magia: azul contra roxo
  cena('p70s1', st => { const P = kael(), E = edric(); return { desenhar(t) { const u = t - ini('p70s1'), ch = ease(u, 2.2, 3), x = mov(u, 0, 2.2, 1900, 1500);
    st.setCam(lerp(1300, 1150, ease(u, 0, 3)), 620, lerp(1.1, 1.0, ease(u, 0, 3)), 0, [Math.sin(t * 50) * 0.3 * ch, 0]); vilarejo(st, t, { fase: 'noite', fogo: 0.4 });
    st.mundo(c => { kaelDesperto(P, 760, 1000, t, { exp: 'raiva', boca: 'dentes', olhar: [1, 0] }); P.ik(1, 200, -250); magiaRoxa(c, 760, 760, 420, t, 0.9); P.draw(c, t); marcas(c, P, 1, t);
      edricPose(E, x, 1000, t, { exp: 'determinado', boca: 'dentes', olhar: [-1, 0] }); if (u < 2.2) anda(E, t, 9, 20); E.ik(1, -40, -320); E.maoD = cajado(1); E.draw(c, t);
      if (ch > 0) { const meio = lerp(1100, 1000 + Math.sin(t * 3) * 120, ch); feixe(c, x - 30, 650, meio, 680, '#58b4ff', ch, t, 60); feixe(c, 880, 700, meio, 680, '#b050ff', ch, t, 70); glow(c, meio, 680, 260, '#ffffff', 0.7 * ch); for (let i = 0; i < 14; i++) { const an = t * 6 + i; sparkle(c, meio + Math.cos(an) * 80 * Math.random(), 680 + Math.sin(an) * 80 * Math.random(), 12, i % 2 ? '#a0d8ff' : '#e0b8ff', ch); } } });
    roxoF(st, 0.4); frioF(st, 0.2 * ch); } }; }),
  // 6.7 — Kael recupera a consciência e cai de joelhos, olhando para as próprias mãos
  cena('p71s1', st => { const P = kael(), E = edric(), [b0] = S('p72s1'), [c0] = S('p73s1'); return { desenhar(t) { tomadas(t, [
    [ini('p71s1'), u => { const fecha = ease(u, 0.5, 3.5); st.setCam(1000, 620, 1.2); vilarejo(st, t, { fase: 'noite', fogo: 0.3 }); st.mundo(c => { kaelDesperto(P, 760, 1000, t, { exp: fecha > 0.6 ? 'fechado' : 'raiva', boca: 'reta' }); roxo(P, 1 - fecha); P.y += fecha * 30; P.draw(c, t); marcas(c, P, 1 - fecha, t); magiaRoxa(c, 760, 760, lerp(420, 60, fecha), t, 1 - fecha * 0.8); edricPose(E, 1300, 1000, t, { exp: 'determinado', olhar: [-1, 0] }); E.ik(1, -40, -320); E.maoD = cajado(1); E.draw(c, t); c.save(); c.globalAlpha = 0.6 * (1 - fecha * 0.6); circle(c, 760, 760, lerp(460, 220, fecha), 'rgba(90,180,255,0.12)', { stroke: '#7ad0ff', lw: 6 }); c.restore(); }); frioF(st, 0.3); }],
    [b0 - 0.3, u => { pose(P, 960, 0, t); P.ik(-1, -20, -190); P.ik(1, 20, -192); P.frente = [true, true]; P.exp = 'preocupado'; P.boca = 'tremendo'; P.olhar = [0, 0.9]; P.palp = 0.2; const [hx] = [960]; st.setCam(960, lerp(780, 820, ease(u, 0, 4)), lerp(2.0, 2.5, ease(u, 0, 4))); vilarejo(st, t, { fase: 'noite', fogo: 0.2 }); st.mundo(c => { ajoelhado(c, P, 960, 1010, t); }); frioF(st, 0.5); }],
    [c0 - 0.3, u => { st.setCam(960, lerp(620, 480, ease(u, 0, 6)), lerp(1.2, 0.8, ease(u, 0, 6))); vilarejo(st, t, { fase: 'noite', fogo: 0.25 }); st.mundo(c => { for (let i = 0; i < 8; i++) { const r = rng(i), x = r() * 2000 - 100; c.save(); c.translate(x, 1050); c.rotate((r() - 0.5) * 1.5); rrect(c, -60, -20, 120, 40, 4, '#4a3a30', { lw: 3 }); c.restore(); } ellipse(c, 960, 1060, 600, 60, '#1a1210', { stroke: null }); ajoelhado(c, (P.reset(), P.ik(-1, -20, -190), P.ik(1, 20, -192), P.frente = [true, true], P.exp = 'preocupado', P.olhar = [0, 0.9], P), 960, 1010, t); edricPose(E, 1200, 1010, t, { olhar: [-1, 0.5], exp: 'preocupado' }); E.draw(c, t); for (let i = 0; i < 6; i++) cloud(c, 300 + i * 300, 700 - ((t * 15 + i * 50) % 300), 90, 'rgba(50,46,56,0.45)', { seed: i }); }); frioF(st, 0.6); }],
  ]); } }; }),
];

// ================= CAPÍTULO 7 =================
export const capitulo7 = () => [
  // 7.1 — Edric revela a verdadeira história (amanhecer entre os escombros)
  cena('p74s1', st => { const P = kael(), E = edric(); return { desenhar(t) { const u = t - ini('p74s1'); st.setCam(lerp(1000, 960, ease(u, 0, 6)), lerp(700, 740, ease(u, 0, 6)), lerp(1.3, 1.6, ease(u, 0, 6))); vilarejo(st, t, { fase: 'amanhecer' });
    st.mundo(c => { rrect(c, 700, 880, 600, 80, 10, '#6a5a4a', { lw: 4 }); pose(P, 820, 0, t); P.ik(-1, -30, -150); P.ik(1, 30, -152); P.frente = [true, true]; P.exp = 'preocupado'; P.boca = 'reta'; P.olhar = [0.6, 0.4]; sentado(c, P, 880, 1000, t); edricPose(E, 1160, 0, t, { olhar: [-0.8, 0.2], exp: 'normal', boca: 'reta' }); E.ik(-1, -80, -150); sentado(c, E, 880, 1000, t); });
    quenteF(st, 0.4); frioF(st, 0.2); } }; }),
  // 7.2 — o primeiro usuário não era um vilão: tentou acabar com todas as guerras e proteger todas as pessoas
  cena('p75s1', st => ({ desenhar(t) { const u = t - ini('p75s1'), dome = ease(t, S('p77s1')[0], S('p77s1')[0] + 3); st.setCam(960, 540, lerp(1.05, 1.0, ease(u, 0, 4))); pergaminho(st.c, t, 'guerra', 0.3); const c = st.c;
    c.save(); c.translate(960, 880); c.scale(2, 2); c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(0, -150, 30, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-40, -110); c.lineTo(40, -110); c.lineTo(60, 0); c.lineTo(-60, 0); c.closePath(); c.fill(); c.lineWidth = 12; c.strokeStyle = '#2a1a10'; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 30, -100); c.lineTo(s * 110, -170); c.stroke(); } c.restore();
    if (dome > 0) { c.save(); c.globalAlpha = dome * 0.5; c.fillStyle = '#8ad0ff'; c.beginPath(); c.ellipse(960, 880, 900 * dome, 600 * dome, 0, Math.PI, TAU); c.fill(); c.restore(); c.save(); c.globalAlpha = dome; c.strokeStyle = '#3a7ab0'; c.lineWidth = 6; c.beginPath(); c.ellipse(960, 880, 900 * dome, 600 * dome, 0, Math.PI, TAU); c.stroke(); c.restore(); }
    glow(c, 960, 640, 300, '#fff0c0', 0.3); } })),
  // 7.3 — ao tentar controlar tudo, destruiu aquilo que desejava salvar
  cena('p78s1', st => ({ desenhar(t) { const u = t - ini('p78s1'); st.setCam(960, 540, 1); pergaminho(st.c, t, 'cidades', ease(u, 0, 4)); const c = st.c; c.save(); c.globalAlpha = 0.5 * (1 - ease(u, 0, 2)); c.strokeStyle = '#b050ff'; c.lineWidth = 8; c.beginPath(); c.ellipse(960, 880, 900, 600, 0, Math.PI, TAU); c.stroke(); c.restore(); } })),
  // 7.4 — a magia não é boa nem má: amplifica o que existe dentro de quem a usa
  cena('p79s1', st => { const P = kael(), tA = S('p80s1')[0]; return { desenhar(t) { const u = t - ini('p79s1'), c = st.c, amp = ease(t, tA, tA + 3); st.setCam(960, 540, 1); fundoMistico(st, t, '#1a1030');
    pose(P, 960, 1060, t); P.s = 1.5; baixo(P); P.olhar = [0, 0]; P.exp = 'normal'; P.boca = 'reta'; silhueta(c, cc => P.draw(cc, t), 'brightness(0.15)');
    const [hx, hy] = P.cabeca(); const peito = [hx, hy + 260]; glow(c, peito[0] - 6, peito[1], 120 + amp * 500, '#ffd890', 0.6 + amp * 0.2); glow(c, peito[0] + 6, peito[1], 120 + amp * 500, '#7a20c0', 0.6 + amp * 0.2); circle(c, peito[0], peito[1], 24 + amp * 10, '#fff0d0', { stroke: null });
    c.save(); c.globalAlpha = 0.7; c.font = '700 64px Inter, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#ffe0a0'; c.globalAlpha = 0.25 + amp * 0.5; for (let i = 0; i < 6; i++) sparkle(c, peito[0] - 300 - amp * 200 + Math.cos(t + i) * 60, peito[1] - 200 + Math.sin(t * 1.3 + i) * 120, 18, '#ffe8b0', 1); c.restore();
    magiaRoxa(c, peito[0] + 300 + amp * 200, peito[1] - 200, 80 + amp * 120, t, 0.5 + amp * 0.5, { runas: false }); } }; }),
  // 7.5 — e agora essa força está nas mãos de um garoto de dezesseis anos
  cena('p81s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p81s1'); kaelEmPe(P, 960, 1000, t, { exp: 'preocupado', boca: 'reta', olhar: [0, 0.9], palp: 0.2 }); P.ik(-1, -40, -150); P.ik(1, 40, -152); P.frente = [true, true]; const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 130, lerp(2.0, 2.8, ease(u, 0, 7)));
    vilarejo(st, t, { fase: 'amanhecer' }); st.mundo(c => { P.draw(c, t); const [mx, my] = P.mao(1); const [ex, ey] = P.mao(-1); magiaRoxa(c, (mx + ex) / 2, my - 30, 50 + Math.sin(t * 2) * 8, t, 0.6, { runas: false }); }); quenteF(st, 0.3); } }; }),
  // 7.6 — não pode abandonar esse poder; ao longe, a torre antiga brilha e o símbolo surge no céu
  cena('p82s1', st => { const P = kael(), tT = S('p83s1')[0] + 1.5; return { desenhar(t) { const u = t - ini('p82s1');
    if (t < tT) { kaelEmPe(P, 960, 1000, t, { exp: 'determinado', boca: 'reta', olhar: [0.3, -0.3], vento: 0.6 }); P.ik(-1, -20, -180); const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 120, 2.0); vilarejo(st, t, { fase: 'amanhecer' }); st.mundo(c => P.draw(c, t)); quenteF(st, 0.4); return; }
    const q = t - tT; st.setCam(960, lerp(700, 360, ease(q, 0, 4)), lerp(1.4, 0.9, ease(q, 0, 4))); ceu(st, t, 'misterio', { base: 760, estrelas: 0.6 }); st.camada(0.3, c => { simbolo(c, 1300, 120, 220, t, ease(q, 1.5, 3)); }); st.mundo(c => { vgrad(c, -2000, 760, 6000, 1000, [[0, '#1a1428'], [1, '#0c0a14']]); torreAntiga(c, 1300, 900, 0.9, t, ease(q, 0.3, 2)); });
    roxoF(st, 0.3 * ease(q, 0.3, 2)); } }; }),
];

// ================= CAPÍTULO 8 =================
export const capitulo8 = () => [
  // 8.1 — na manhã seguinte, decide deixar o vilarejo
  cena('p84s1', st => { const P = kael(), M = maeK(), Pa = paiK(); return { desenhar(t) { const u = t - ini('p84s1'); st.setCam(lerp(900, 960, ease(u, 0, 4)), 640, 1.35); vilarejo(st, t, { fase: 'amanhecer' });
    st.mundo(c => { casaPedra(c, 760, 1000, 0.95, t, 0); pose(Pa, 1280, 1000, t, 2); baixo(Pa); Pa.ik(-1, -150, -220); Pa.olhar = [-1, 0]; Pa.exp = 'preocupado'; Pa.boca = 'sorriso'; Pa.draw(c, t); pose(P, 1040, 1000, t); baixo(P); P.maoE = (cc) => { rrect(cc, -40, -60, 80, 90, 14, '#7a5a3a', { lw: 4 }); }; P.olhar = [1, 0]; P.boca = 'reta'; P.palp = 0.15; P.semBracos = true; P.draw(c, t); P.semBracos = false; pose(M, 1120, 1000, t, 1); M.ik(-1, -150, -200, true); M.ik(1, -100, -140); M.frente = [true, true]; M.exp = 'fechado'; M.boca = 'sorriso'; M.semBracos = true; M.draw(c, t); M.semBracos = false; M.drawArms(c, t); P.drawArms(c, t); });
    quenteF(st, 0.5); } }; }),
  // 8.2 — a jornada até as ruínas dos primeiros feiticeiros (o mapa do reino)
  cena('p85s1', st => ({ desenhar(t) { const u = t - ini('p85s1'); st.setCam(960, 540, 1); mapa(st.c, t, ease(u, 0, 4), ease(u, 4, 9.5)); quenteF(st, 0.2); } })),
  // 8.3 — antes de partir, olha uma última vez para sua casa
  cena('p86s1', st => { const P = kael(), M = maeK(), Pa = paiK(), m = S('p86s1')[0] + 2.8; return { desenhar(t) { tomadas(t, [
    [ini('p86s1'), u => { kaelEmPe(P, 960, 1000, t, { olhar: [-0.9, 0], exp: 'normal', boca: 'triste', palp: 0.2, vento: 0.6 }); P.headTilt = -0.08; const [hx, hy] = P.cabeca(); st.setCam(hx - 40, hy + 60, lerp(2.8, 3.2, ease(u, 0, 3))); caminhoMontanhas(st, t); st.mundo(c => P.draw(c, t)); quenteF(st, 0.5); }],
    [m, u => { st.setCam(lerp(860, 760, ease(u, 0, 3)), 620, lerp(1.0, 1.2, ease(u, 0, 3))); vilarejo(st, t, { fase: 'amanhecer' }); st.mundo(c => { casaPedra(c, 760, 1000, 0.95, t, 0); for (const [Q, x, o] of [[M, 1060, 1], [Pa, 1200, 2]]) { pose(Q, x, 1000, t, o); baixo(Q); Q.ik(1, 140, -380 + Math.sin(t * 6 + o) * 16); Q.exp = 'preocupado'; Q.boca = 'sorriso'; Q.draw(c, t); } }); quenteF(st, 0.5); }],
  ]); } }; }),
  // 8.4 — a caminho das montanhas: será que algum dia vai controlar esse poder?
  cena('p87s1', st => { const P = kael(), E = edric(); return { desenhar(t) { const u = t - ini('p87s1'), x = lerp(-200, 1700, u / 15);
    st.setCam(x + 160, lerp(700, 640, ease(u, 0, 8)), lerp(1.5, 1.3, ease(u, 0, 15))); caminhoMontanhas(st, t);
    st.mundo(c => { const y = 1100 - (x + 200) * 0.06; pose(P, x, y, t); anda(P, t, 5, 12); P.maoE = (cc) => rrect(cc, -40, -60, 80, 90, 14, '#7a5a3a', { lw: 4 }); P.olhar = (u % 6) > 3.5 ? [1, -0.3] : [0.6, 0.4]; P.exp = (u % 6) > 3.5 ? 'preocupado' : 'normal'; P.boca = 'reta'; P.vento = 0.5; P.draw(c, t); edricPose(E, x + 220, y - 12, t, { olhar: (u % 6) > 4 ? [-1, 0.2] : [1, -0.1], boca: (u % 6) > 4.5 ? 'sorriso' : 'reta' }); anda(E, t, 4.5, 10); E.ik(1, 60, -150); E.draw(c, t); });
    quenteF(st, 0.45); } }; }),
  // 8.5 — o garoto "sem magia" agora carrega o poder mais temido da história
  cena('p90s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p90s1'), brilho = win(u, 3.5, 4.5, 6.5, 8); kaelEmPe(P, 960, 1000, t, { exp: 'determinado', boca: 'reta', olhar: [0.3, -0.2], vento: 0.7 }); roxo(P, brilho > 0.5 ? brilho : 0); const [hx, hy] = P.cabeca();
    st.setCam(hx, hy + 60, lerp(2.4, 3.2, ease(u, 0, 9))); caminhoMontanhas(st, t); st.mundo(c => { P.draw(c, t); marcas(c, P, brilho * 0.8, t); }); quenteF(st, 0.4); roxoF(st, brilho * 0.25); } }; }),
  // 8.6 — enquanto caminha para as montanhas... num castelo esquecido, alguém observa o símbolo
  cena('p91s1', st => { const P = kael(), E = edric(), tC = tP('p91s1', 'muito longe') - 0.3; return { desenhar(t) { const u = t - ini('p91s1');
    if (t < tC) { st.setCam(lerp(900, 1100, ease(u, 0, 5)), lerp(600, 480, ease(u, 0, 5)), lerp(1.0, 0.75, ease(u, 0, 5))); caminhoMontanhas(st, t); st.mundo(c => { const x = lerp(1300, 1500, u / 5); for (const [Q, dx] of [[P, 0], [E, 90]]) { pose(Q, x + dx, 900, t); Q.s = 0.4; anda(Q, t, 4, 10); Q.draw(c, t); } }); quenteF(st, 0.4); return; }
    const q = t - tC; st.setCam(960, lerp(560, 480, ease(q, 0, 6)), lerp(1.0, 1.25, ease(q, 0, 6))); casteloEsquecido(st, t, { simb: ease(q, 0.3, 2) }); st.mundo(c => silhueta(c, cc => figuraEncapuzada(cc, 960, 1060, 1.4, t, 0), 'brightness(0.6)')); roxoF(st, 0.3); frioF(st, 0.4); } }; }),
  // 8.7 — esperava por seu retorno havia mil anos: a figura sorri
  cena('p92s1', st => ({ desenhar(t) { const u = t - ini('p92s1'); st.setCam(960, lerp(640, 600, ease(u, 0, 4)), lerp(2.2, 2.8, ease(u, 0, 5))); casteloEsquecido(st, t, { simb: 1 }); st.mundo(c => { figuraEncapuzada(c, 960, 1060, 1.4, t, ease(u, 1.5, 3)); glow(c, 960, 640, 200, '#b050ff', 0.25); }); roxoF(st, 0.4); frioF(st, 0.4); } })),
  // 8.8 — o herdeiro da magia proibida despertou: chama roxa na mão, a câmera se afasta
  cena('p93s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p93s1'), k = ease(u, 1.5, DURACAO - ini('p93s1') - 1);
    kaelEmPe(P, 960, 1000, t, { exp: 'determinado', boca: 'reta', olhar: [0.6, -0.4], vento: 0.8 }); P.ik(1, 140, -250); const [hx, hy] = P.cabeca();
    st.setCam(lerp(hx + 80, 1100, k), lerp(hy + 100, 420, k), lerp(2.4, 0.7, k)); caminhoMontanhas(st, t, { fase: 'amanhecer' });
    st.mundo(c => { P.draw(c, t); const [mx, my] = P.mao(1); const fl = ease(u, 0.4, 1.4); magiaRoxa(c, mx + 6, my - 40, 40 * fl, t, fl, { runas: false }); c.save(); c.globalAlpha = fl; shape(c, cc => { cc.moveTo(mx - 16, my - 20); cc.quadraticCurveTo(mx - 18, my - 60, mx + 4, my - 90 - Math.sin(t * 9) * 8); cc.quadraticCurveTo(mx + 20, my - 60, mx + 18, my - 20); cc.closePath(); }, '#b050ff', { stroke: '#3a0a6a', lw: 3 }); c.restore(); });
    quenteF(st, 0.4); } }; }),
];
