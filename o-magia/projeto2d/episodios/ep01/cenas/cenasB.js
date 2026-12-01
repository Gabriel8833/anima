// Capítulos 3–5: o teste dos cristais, o mestre e o segredo, a primeira ameaça
import { lerp, clamp, sstep, win, rng, mix, easeOut, easeIn, TAU, impulse } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud, vgrad, rune, magicCircle } from '../../../motor/desenho.js';
import { escudo, feixe, explosao } from '../../../motor/efeitos.js';
import { kael, roxo, marcas, edric, cajado, aldran, guarda, lanca, figurante } from '../../../personagens/elenco.js';
import { castelo, arvore } from '../../../cenarios/medieval.js';
import { livro } from '../../../cenarios/objetos.js';
import { W, H, CH, simbolo, magiaRoxa, ceu, salao, cristal, pedestal, salaEscondida, floresta, pedra, vilarejo, fogoChama, pergaminho, frioF, quenteF, roxoF, distorcao } from '../../../cenarios/fantasia.js';
import { S, tP, ini, pose, baixo, anda, fala, ri, sentado, tomadas, ease, mov, cena } from './comum.js';
import { elemento, fundoMistico, kaelEmPe, multidao, gente } from './cenasA.js';

export function bolaFogo(c, x, y, r, t, a = 1) { if (a <= 0.01 || r <= 1) return; c.save(); c.globalAlpha *= a; glow(c, x, y, r * 3, '#ff6a10', 0.8); circle(c, x, y, r, '#ff7a20', { stroke: '#7a1a0a', lw: 4 }); for (let k = 0; k < 8; k++) { const an = t * 4 + k * TAU / 8, rr = r * (0.55 + 0.2 * Math.sin(t * 7 + k)); shape(c, cc => { cc.moveTo(x + Math.cos(an) * rr * 0.3, y + Math.sin(an) * rr * 0.3); cc.quadraticCurveTo(x + Math.cos(an + 0.6) * rr * 1.2, y + Math.sin(an + 0.6) * rr * 1.2, x + Math.cos(an + 1.0) * rr * 0.7, y + Math.sin(an + 1.0) * rr * 0.7); cc.closePath(); }, '#ffd040', { stroke: null, alpha: 0.85 }); } circle(c, x, y, r * 0.45, '#fff2b0', { stroke: null }); c.restore(); }
function edricPose(E, x, y, t, o = {}) { pose(E, x, y, t, 3); E.maoD = cajado(0.6); E.ik(1, 60, -150); E.ik(-1, -58, -86); E.olhar = [0, 0.1]; E.boca = 'reta'; E.palp = 0.15; Object.assign(E, o); return E; }
const fileira = (n, x0, dx) => Array.from({ length: n }, (_, i) => { const Q = i % 3 === 2 ? guarda(i) : figurante(i + 1); Q._x = x0 + i * dx; return Q; });
const CRX = [400, 680, 960, 1240, 1520];
function cristais(c, t, { brilhos = [0.4, 0.4, 0.4, 0.4, 0.4], cores = ['#ff7a40', '#5ab8ff', '#7ad0ff', '#60e0a0', '#e0e0ff'], apagadoCentro = 0, racha = 0 } = {}) { CRX.forEach((x, i) => { pedestal(c, x, CH, 0.8); cristal(c, x, CH - 104, 0.55, t, { brilho: brilhos[i], cor: cores[i], apagado: i === 2 ? apagadoCentro : 0, racha: i === 2 ? racha : 0 }); }); }

// ================= CAPÍTULO 3 =================
export const capitulo3 = () => [
  // 3.1 — a cerimônia no grande castelo
  cena('p19s1', st => { const G = gente(8, -200, 260, 1); return { desenhar(t) { const u = t - ini('p19s1'); st.setCam(960, lerp(700, 380, ease(u, 0, 7)), lerp(1.1, 0.85, ease(u, 0, 7))); ceu(st, t, 'dia', { base: 760 });
    st.mundo(c => { vgrad(c, -2000, 760, 6000, 1000, [[0, '#7a9a5a'], [1, '#4a6a3a']]); castelo(c, 960, 860, 1.45, { t, bandeira: '#2a4aa8' }); rrect(c, 760, 860, 400, 600, 0, '#b8a888', { lw: 4 }); G.forEach((Q, i) => { const x = lerp(Q._x, 960, clamp(u / 8)), y = 1000 + (i % 3) * 30; pose(Q, x + (i - 4) * 40, y, t, i); Q.s = 0.7; anda(Q, t + i, 6); Q.olhar = [i < 4 ? 1 : -1, -0.4]; Q.boca = 'sorriso'; Q.draw(c, t); }); });
    quenteF(st, 0.4); } }; }),
  // 3.2 — jovens diante dos cristais; o príncipe Aldran mostra seu fogo
  cena('p20s1', st => { const J = figurante(3), A = aldran(), G = fileira(7, 160, 260), [b0] = S('p20s2'); return { desenhar(t) { tomadas(t, [
    [ini('p20s1'), u => { const toque = ease(u, 2.2, 3); st.setCam(lerp(760, 960, ease(u, 0, 4)), 560, 1.15); salao(st, t); st.mundo(c => { multidao(c, G, t, 1160, { s: 0.95 }); cristais(c, t, { brilhos: [0.3, 0.3, 0.3 + toque * 0.9, 0.3, 0.3], cores: ['#ff7a40', '#5ab8ff', '#60e0a0', '#e0e0ff', '#ffd040'] }); pose(J, 960, CH + 40, t, 3); J.ik(1, 40, -300); J.ik(-1, -58, -86); J.frente = [false, false]; J.olhar = [0, -0.6]; J.exp = toque > 0.5 ? 'feliz' : 'normal'; J.boca = toque > 0.5 ? 'aberta' : 'reta'; J.draw(c, t); }); quenteF(st, 0.4); }],
    [b0 - 0.3, u => { const k = ease(u, 0.3, 2.5); pose(A, 960, CH, t); A.ik(-1, -130, -380); A.ik(1, 130, -380); A.olhar = [0, -0.7]; A.exp = 'malicia'; A.boca = 'lado'; const [hx, hy] = A.cabeca(); st.setCam(960, lerp(hy + 60, hy - 120, k), lerp(2.0, 1.3, k)); salao(st, t); st.mundo(c => { A.draw(c, t); bolaFogo(c, 960, hy - 260, 30 + 140 * k, t); }); st.overlay('#ff8030', 0.12 * k); quenteF(st, 0.6); }],
  ]); } }; }),
  // 3.3 — a vez de Kael: nada acontece
  cena('p21s1', st => { const P = kael(), [b0] = S('p22s1'); return { desenhar(t) { tomadas(t, [
    [ini('p21s1'), u => { const x = mov(u, 0, 2.2, 600, 900), toque = u > 2.6; pose(P, x, CH + 40, t); if (u < 2.2) anda(P, t, 4, 10); else { P.ik(-1, -58, -86); P.ik(1, toque ? 40 : 58, toque ? -300 : -86); } P.olhar = [0.2, -0.4]; P.exp = 'preocupado'; P.boca = 'tremendo'; P.suor = 0.6; P.palp = 0.1; st.setCam(lerp(760, 960, ease(u, 0, 3)), 620, 1.45); salao(st, t); st.mundo(c => { cristais(c, t, { apagadoCentro: 0.9 }); P.draw(c, t); }); }],
    [b0 - 0.3, u => { st.setCam(960, CH - 280, lerp(2.4, 2.8, ease(u, 0, 3))); salao(st, t); st.mundo(c => { cristais(c, t, { apagadoCentro: 1 }); ellipse(c, 960, CH - 200, 40, 30, '#e2b48e', { lw: 5 }); }); frioF(st, 0.3); }],
  ]); } }; }),
  // 3.4 — risadas: "apenas mais um garoto sem talento"
  cena('p23s1', st => { const P = kael(), A = aldran(), G = fileira(7, 160, 260), [b0] = S('p23s2'); return { desenhar(t) { tomadas(t, [
    [ini('p23s1'), u => { st.setCam(960, 620, 1.1); salao(st, t); st.mundo(c => { cristais(c, t, { apagadoCentro: 1 }); multidao(c, G, t, 1160, { s: 0.95, ri: true }); }); }],
    [b0 - 0.3, u => { kaelEmPe(P, 760, CH + 40, t, { olhar: [0, 0.9], exp: 'preocupado', boca: 'triste', blush: 0.8, palp: 0.3 }); pose(A, 1240, CH + 40, t, 2); baixo(A); A.ik(-1, -20, -280); A.olhar = [-1, 0]; A.exp = 'malicia'; A.boca = 'lado'; st.setCam(lerp(900, 1000, ease(u, 0, 5)), 620, 1.7); salao(st, t); st.mundo(c => { cristais(c, t, { apagadoCentro: 1 }); A.draw(c, t); P.draw(c, t); }); }],
  ]); } }; }),
  // 3.5 — o chão treme; uma rachadura... depois outra
  cena('p24s1', st => { const P = kael(), [r1] = S('p25s1'), [r2] = S('p26s1'); return { desenhar(t) { const u = t - ini('p24s1'), tremor = ease(t, S('p24s1')[0] + 1.5, S('p24s1')[1]); const racha = t < r1 ? 0 : t < r2 ? 0.25 + ease(t, r1, r1 + 0.6) * 0.15 : 0.55 + ease(t, r2, r2 + 0.5) * 0.2;
    kaelEmPe(P, 960, CH + 40, t, { olhar: [0, -0.4], exp: 'choque', boca: 'o' }); P.ik(1, 40, -300); P.tremor = tremor * 0.5;
    st.setCam(960, lerp(620, CH - 240, ease(t, r1 - 0.5, r1)), lerp(1.5, 2.8, ease(t, r1 - 0.5, r1)), 0, [Math.sin(t * 50) * tremor * 0.4, Math.cos(t * 43) * tremor * 0.3]); salao(st, t, { escuro: tremor * 0.3 }); st.mundo(c => { cristais(c, t, { apagadoCentro: 1 - racha * 0.6, racha }); P.draw(c, t); if (racha > 0) glow(c, 960, CH - 280, 200, '#b050ff', racha * 0.6); for (let i = 0; i < 10; i++) { const r = rng(i), q = ((t * 1.5 + r()) % 1); circle(c, 400 + r() * 1100, -100 + q * 1100, 4 + r() * 4, '#8a8090', { stroke: null }); } }); roxoF(st, racha * 0.4); } }; }),
  // 3.6 — a explosão de energia roxa toma o salão
  cena('p27s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p27s1'), ex = ease(u, 0.6, 2.2);
    kaelEmPe(P, 960, CH + 40, t, { olhar: [0, -0.3], exp: 'medo', boca: 'aberta', vento: 1 }); P.ik(1, 140, -200); P.ik(-1, -140, -200); P.lean = -0.05 * ex;
    st.setCam(960, lerp(CH - 240, 560, ex), lerp(2.6, 1.1, ex), 0, [Math.sin(t * 60) * 0.5 * win(u, 0.5, 0.8, 1.6, 2.5), 0]); salao(st, t, { escuro: 0.4 + ex * 0.5, raioRoxo: ex }); st.mundo(c => { cristais(c, t, { apagadoCentro: 0, racha: 1, cores: ['#ff7a40', '#5ab8ff', '#c070ff', '#60e0a0', '#e0e0ff'] }); P.draw(c, t); magiaRoxa(c, 960, CH - 300, 120 + ex * 900, t, clamp(u * 2)); simbolo(c, 960, CH - 300, 120 + ex * 260, t, ex * 0.8); });
    roxoF(st, ex); distorcao(st, ex * 0.6, t); st.overlay('#e0c0ff', win(u, 0.5, 0.65, 0.8, 1.3) * 0.7); } }; }),
  // 3.7 — janelas se partem, guardas derrubados, todos os cristais brilham; lanças apontadas
  cena('p28s1', st => { const P = kael(), Gs = [guarda(0), guarda(1), guarda(2), guarda(3)], tLan = S('p28s1')[1] - 1.5; return { desenhar(t) { const u = t - ini('p28s1'), ap = t > tLan;
    st.setCam(lerp(960, 960, 0), lerp(400, 600, ease(u, 0, 4)), lerp(0.85, 1.15, ease(u, 0, 8))); salao(st, t, { escuro: 0.75, quebra: clamp(u / 2.2), raioRoxo: 0.6 });
    st.mundo(c => { cristais(c, t, { brilhos: [1.2, 1.2, 1.2, 1.2, 1.2], cores: ['#c070ff', '#c070ff', '#c070ff', '#c070ff', '#c070ff'], racha: 1 }); kaelEmPe(P, 960, CH + 40, t, { olhar: [Math.sin(t * 2) * 0.8, 0], exp: 'medo', boca: 'o' }); P.draw(c, t); magiaRoxa(c, 960, CH - 300, 300, t, 0.6);
      Gs.forEach((Gd, i) => { const lado = i < 2 ? -1 : 1, x0 = 960 + lado * (420 + (i % 2) * 260); const voa = ap ? 0 : clamp((u - 0.6) / 1.2), x = x0 + lado * voa * 300 * (1 - ease(u, 2.5, 3.6)); pose(Gd, x, CH + 60 + (i % 2) * 20, t, i); Gd.maoD = lanca(); Gd.flip = -lado; Gd.lean = ap ? 0 : lado * 1.3 * win(u, 0.6, 1.0, 2.6, 3.6); if (ap) { Gd.ik(1, 140, -230); Gd.ik(-1, -40, -200); Gd.exp = 'raiva'; Gd.boca = 'reta'; } else { Gd.exp = 'choque'; Gd.boca = 'aberta'; } Gd.draw(c, t); }); });
    roxoF(st, 0.5); } }; }),
  // 3.8 — Edric imóvel: ele conhece aquele símbolo, o mesmo dos registros proibidos
  cena('p29s1', st => { const E = edric(), [b0] = S('p30s1'), [c0] = S('p31s1'); return { desenhar(t) { tomadas(t, [
    [ini('p29s1'), u => { edricPose(E, 960, CH, t, { exp: 'choque', boca: 'o', olhar: [0, -0.2], olhoTam: 1.2 }); const [hx, hy] = E.cabeca(); st.setCam(hx, hy + 60, lerp(1.6, 2.8, ease(u, 0, 5))); salao(st, t, { escuro: 0.7, raioRoxo: 0.5 }); st.mundo(c => { E.draw(c, t); glow(c, hx, hy, 300, '#b050ff', 0.3); }); roxoF(st, 0.4); }],
    [b0 - 0.3, u => { st.setCam(960, 540, 1); const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#0a0612'], [1, '#1e1030']]); simbolo(c, 960, 540, lerp(120, 300, ease(u, 0, 2)), t, ease(u, 0, 0.6)); roxoF(st, 0.3); }],
    [c0 - 0.3, u => { st.setCam(960, CH - 300, lerp(1.6, 2.2, ease(u, 0, 6))); salaEscondida(st, t, { simb: 0 }); st.mundo(c => { livro(c, 960, CH - 300, 1.0, t, { brilho: 0.9, cor: '#c070ff', flutuar: true, simbolo: 1 }); simbolo(c, 960, CH - 480, 90, t, ease(u, 0.5, 1.5)); }); quenteF(st, 0.2); roxoF(st, 0.3); }],
  ]); } }; }),
];

// ================= CAPÍTULO 4 =================
export const capitulo4 = () => [
  // 4.1 — Edric tira Kael do salão e o leva a uma sala escondida
  cena('p32s1', st => { const P = kael(), E = edric(); return { desenhar(t) { const u = t - ini('p32s1'), x = lerp(-200, 2000, u / 7.5); st.setCam(x + 100, 620, 1.35); salao(st, t, { escuro: 0.65 });
    st.mundo(c => { for (let k = 0; k < 6; k++) { const tx = -600 + k * 600; line(c, [[tx, 380], [tx, 460]], '#3a2a20', 10); fogoChama(c, tx, 360, 0.3, t, k, 1); } edricPose(E, x + 140, CH + 40, t, { exp: 'determinado', olhar: [1, 0] }); anda(E, t, 6, 12); E.ik(1, 60, -150); E.ik(-1, -170, -200); E.draw(c, t); pose(P, x - 70, CH + 40, t); anda(P, t, 7, 14); P.ik(1, 150, -200); P.olhar = [0.6, -0.2]; P.exp = 'preocupado'; P.boca = 'o'; P.draw(c, t); });
    frioF(st, 0.4); } }; }),
  // 4.2 — a revelação: ele não era incapaz... possuía a magia proibida
  cena('p33s1', st => { const P = kael(), E = edric(), tMP = S('p36s1')[0]; return { desenhar(t) { const u = t - ini('p33s1'), simb = ease(t, tMP - 0.3, tMP + 1.2);
    edricPose(E, 1220, CH + 40, t, { olhar: [-1, 0.1], exp: 'normal', boca: (u % 4) < 2.4 ? 'meia' : 'reta' }); E.maoD = cajado(0.6 + simb * 0.4); kaelEmPe(P, 720, CH + 40, t, { olhar: [1, -0.1], exp: t > S('p35s1')[0] ? 'choque' : 'normal', boca: t > S('p35s1')[0] ? 'o' : 'reta' });
    st.setCam(lerp(960, 960, 0), lerp(600, 680, simb), lerp(1.35, 1.15, simb)); salaEscondida(st, t, { simb }); st.mundo(c => { E.draw(c, t); P.draw(c, t); }); quenteF(st, 0.35); roxoF(st, simb * 0.4); } }; }),
  // 4.3 — Kael fica confuso
  cena('p37s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p37s1'); kaelEmPe(P, 960, CH + 40, t, { olhar: [Math.sin(u * 1.4) * 0.6, 0.6], exp: 'preocupado', boca: 'torto' }); P.ik(1, 60 + 20 * Math.sin(u * 2), -330); P.ik(-1, lerp(-58, 30, ease(u, 3, 4)), lerp(-86, -200, ease(u, 3, 4))); const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 90, lerp(2.2, 2.6, ease(u, 0, 6))); salaEscondida(st, t, { simb: 0.4 }); st.mundo(c => P.draw(c, t)); quenteF(st, 0.3); } }; }),
  // 4.4 — a energia diferente: absorve, modifica e devolve feitiços
  cena('p38s1', st => { const tAb = tP('p39s2', 'absorver'), tMod = tP('p39s2', 'modificar'), tTr = tP('p39s2', 'transformar'); return { desenhar(t) { const c = st.c, u = t - ini('p38s1'); st.setCam(960, 540, 1); fundoMistico(st, t);
    if (t < tAb - 0.3) { ['fogo', 'agua', 'vento', 'cura'].forEach((e, i) => elemento(c, e, 360 + i * 400, 560, 70, t, 1)); magiaRoxa(c, 960, 560, 160, t, ease(u, 3, 5)); c.save(); c.globalAlpha = ease(u, 3, 5); simbolo(c, 960, 560, 110, t, 1); c.restore(); }
    else if (t < tMod - 0.2) { const q = clamp((t - tAb + 0.3) / 1.6); feixe(c, 160, 560, lerp(160, 1000, q), 560, '#58b4ff', 1 - ease(q, 0.8, 1), t, 40); magiaRoxa(c, 1100, 560, 170 + q * 40, t, 1); }
    else if (t < tTr - 0.2) { const q = clamp((t - tMod + 0.2) / 1.5); elemento(c, 'fogo', 960, 560, 90, t, 1 - q); magiaRoxa(c, 960, 560, 90 + q * 90, t, q); magicCircle(c, 960, 560, 260, mix('#ff8030', '#b050ff', q), 0.8, t * 2, 5, 1); }
    else { const q = clamp((t - tTr + 0.2) / 2.2); magiaRoxa(c, 760, 560, 160, t, 1); feixe(c, 840, 560, lerp(840, 1760, q), 560, '#b050ff', 1, t, 70); if (q > 0.9) for (let i = 0; i < 12; i++) sparkle(c, 1760 + Math.cos(i) * 80, 560 + Math.sin(i * 1.7) * 80, 16, '#e0b0ff', 1); }
    roxoF(st, 0.2); } }; }),
  // 4.5 — o problema: quanto mais usa, mais difícil controlar as emoções
  cena('p40s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p40s1'), raiva = (Math.sin(u * 2.2) + 1) / 2 * ease(u, 1.5, 4);
    kaelEmPe(P, 960, CH + 40, t, { olhar: [0, 0.2], exp: raiva > 0.5 ? 'raiva' : 'preocupado', boca: raiva > 0.5 ? 'dentes' : 'reta' }); roxo(P, raiva > 0.6 ? raiva : 0); const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 120, 2.0);
    const c0 = st.c; fundoMistico(st, t, '#2a1240'); st.mundo(c => { magiaRoxa(c, hx, hy + 120, 160 + raiva * 260, t, 0.4 + raiva * 0.6); P.draw(c, t); marcas(c, P, raiva > 0.6 ? raiva : 0, t); });
    distorcao(st, raiva * 0.5, t); } }; }),
  // 4.6 — decide treinar: semanas numa floresta distante
  cena('p42s1', st => { const P = kael(), E = edric(), tF = S('p43s1')[0] - 0.3; return { desenhar(t) { const u = t - ini('p42s1');
    if (t < tF) { kaelEmPe(P, 960, CH + 40, t, { olhar: [0.2, -0.3], exp: 'determinado', boca: 'reta' }); P.ik(1, 30, -180); P.frente = [false, true]; const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 80, 2.4); salaEscondida(st, t, { simb: 0.2 }); st.mundo(c => P.draw(c, t)); quenteF(st, 0.3); return; }
    const q = t - tF, x = lerp(200, 1600, q / 6), dias = Math.floor(q * 1.2) % 3; st.setCam(x + 100, 620, 1.25); floresta(st, t, { fase: ['dia', 'tarde', 'noite'][dias] }); st.mundo(c => { edricPose(E, x + 180, 1000, t, { olhar: [1, 0] }); anda(E, t, 5, 10); E.ik(1, 60, -150); E.draw(c, t); pose(P, x, 1000, t); anda(P, t, 6, 14); P.olhar = [1, 0]; P.draw(c, t); }); } }; }),
  // 4.7 — pequenas pedras flutuando
  cena('p44s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p44s1'); kaelEmPe(P, 900, 1000, t, { olhar: [0.6, 0.4], exp: 'determinado', boca: 'reta' }); P.ik(1, 150, -220); roxo(P, 0); st.setCam(lerp(1000, 1080, ease(u, 0, 4)), 820, 1.8); floresta(st, t);
    st.mundo(c => { P.draw(c, t); for (let i = 0; i < 5; i++) { const sobe = ease(u, 0.5 + i * 0.3, 1.8 + i * 0.3) * (80 + i * 18), x = 1100 + i * 50; pedra(c, x, 1010 - sobe + Math.sin(t * 2 + i) * 6, 0.5 + (i % 2) * 0.2); if (sobe > 5) glow(c, x, 1010 - sobe, 40, '#b050ff', 0.5); } magiaRoxa(c, 1200, 920, 90, t, 0.4, { runas: false }); }); quenteF(st, 0.3); } }; }),
  // 4.8 — árvores inteiras se erguem; barreiras de energia
  cena('p44s2', st => { const P = kael(), tB = tP('p44s2', 'barreiras') - 0.3; return { desenhar(t) { const u = t - ini('p44s2'); kaelEmPe(P, 760, 1000, t, { olhar: [0.6, -0.4], exp: 'determinado', boca: 'aberta' }); P.ik(1, 150, -330); P.ik(-1, -150, -330); roxo(P, 0.7);
    st.setCam(980, 640, 1.15); floresta(st, t); st.mundo(c => { if (t < tB) { const sobe = ease(u, 0.3, 2.5); c.save(); c.translate(1300, 1000 - sobe * 320); c.rotate(Math.sin(t * 1.5) * 0.15 * sobe); arvore(c, 0, 0, 2.0, '#3a7a44'); c.restore(); magiaRoxa(c, 1300, 1000 - sobe * 320, 200, t, sobe * 0.6, { runas: false }); }
      else { escudo(c, 760, 860, 330, t, ease(t, tB, tB + 0.8), 99); c.save(); c.globalCompositeOperation = 'hue'; c.globalAlpha = 0.9; c.fillStyle = '#a040ff'; c.beginPath(); c.arc(760, 860, 340, 0, TAU); c.fill(); c.restore(); }
      P.draw(c, t); marcas(c, P, 0.5, t); }); roxoF(st, 0.2); } }; }),
  // 4.9 — raiva ou medo: a magia explode e destrói o terreno
  cena('p45s1', st => { const P = kael(), E = edric(), tEx = tP('p45s1', 'reagia'); return { desenhar(t) { const u = t - ini('p45s1'), ex = clamp((t - tEx) / 1.4);
    kaelEmPe(P, 1100, 1000, t, { olhar: [0, 0.3], exp: 'raiva', boca: 'dentes', vento: ex }); roxo(P, 1); P.ik(1, 140, -300); P.ik(-1, -140, -300);
    st.setCam(lerp(1100, 1000, ease(u, 0, 2)), lerp(760, 620, ex), lerp(2.0, 1.05, ex), 0, [Math.sin(t * 60) * 0.6 * win(ex, 0, 0.1, 0.5, 1), 0]); floresta(st, t, { dano: ease(ex, 0.3, 1) });
    st.mundo(c => { edricPose(E, 300, 1000, t, { exp: 'choque', boca: 'o', olhar: [1, 0] }); E.ik(1, 150, -300); E.maoD = cajado(1); E.draw(c, t); if (ex > 0) escudo(c, 300, 840, 240, t, 0.9, 99); P.draw(c, t); marcas(c, P, 1, t); if (ex > 0) { explosao(c, 1100, 840, 2.4, ex * 1.2, ['#f0d0ff', '#b050ff', '#3a0a6a']); magiaRoxa(c, 1100, 840, 200 + ex * 900, t, 1 - ex * 0.5); } });
    roxoF(st, 0.4 + ex * 0.4); distorcao(st, ex * 0.6, t); st.overlay('#f0e0ff', win(ex, 0, 0.05, 0.1, 0.4) * 0.8); } }; }),
  // 4.10 — Edric percebe: ele precisa aprender a controlar a si mesmo
  cena('p46s1', st => { const P = kael(), E = edric(); return { desenhar(t) { const u = t - ini('p46s1'), calma = ease(u, 4, 10);
    st.setCam(lerp(1000, 960, ease(u, 0, 8)), lerp(700, 760, ease(u, 0, 8)), lerp(1.3, 1.7, ease(u, 0, 12))); floresta(st, t, { fase: 'tarde', dano: 1 });
    st.mundo(c => { pose(P, 960, 0, t); P.ik(-1, -40, -120); P.ik(1, 40, -122); P.frente = [true, true]; P.exp = calma > 0.3 ? 'fechado' : 'preocupado'; P.boca = 'reta'; P.squash = Math.sin(t * 1.0) * 0.03; magiaRoxa(c, 960, 860, lerp(200, 80, calma), t, lerp(0.6, 0.2, calma), { runas: false }); sentado(c, P, 900, 1000, t);
      edricPose(E, 1200, 1000, t, { olhar: [-1, 0.5], exp: 'normal', boca: 'reta' }); if (u > 6) E.ik(-1, -180, -230); E.draw(c, t); });
    quenteF(st, 0.6); } }; }),
];

// ================= CAPÍTULO 5 =================
function trono(c, x, y) { rrect(c, x - 140, y - 520, 280, 520, 30, '#7a1a2a', { lw: 6 }); rrect(c, x - 170, y - 200, 340, 60, 14, '#d8a830', { lw: 5 }); for (const s of [-1, 1]) rrect(c, x + s * 150 - 20, y - 300, 40, 300, 10, '#d8a830', { lw: 5 }); circle(c, x, y - 470, 30, '#e8c040', { lw: 4 }); }
export const capitulo5 = () => [
  // 5.1 — o segredo se espalha: o príncipe Aldran descobre Kael
  cena('p48s1', st => { const A = aldran(), G = guarda(1), tA = S('p49s1')[0]; return { desenhar(t) { const u = t - ini('p48s1');
    if (t < tA - 0.2) { st.setCam(lerp(800, 1100, ease(u, 0, 4)), 560, 1.2); salao(st, t, { escuro: 0.6 }); st.mundo(c => { for (let i = 0; i < 4; i++) { const Q = figurante(i + 1); pose(Q, 600 + i * 220, CH + 40, t, i); baixo(Q); Q.olhar = [i % 2 ? -1 : 1, 0]; fala(Q, t, i); Q.ik(1, i % 2 ? -60 : 120, -260); Q.draw(c, t); } }); frioF(st, 0.4); return; }
    st.setCam(lerp(900, 1000, ease(u, 4, 12)), 600, lerp(1.2, 1.5, ease(u, 4, 14))); salao(st, t, { escuro: 0.55 }); st.mundo(c => { trono(c, 1000, CH); pose(A, 1000, 0, t); A.ik(-1, -100, -140); A.ik(1, 120, -260); A.olhar = [-0.6, 0.2]; A.exp = t > tP('p49s1', 'descobriu') ? 'raiva' : 'malicia'; A.boca = 'reta'; sentado(c, A, CH - 200, CH, t); const [mx, my] = A.mao(1); elemento(c, 'fogo', mx, my - 30, 28, t, 1);
      pose(G, 620, CH + 40, t, 1); G.lean = 0.25; G.ik(-1, -58, -86); G.ik(1, 140, -230); G.olhar = [1, 0.3]; G.draw(c, t); }); quenteF(st, 0.3); frioF(st, 0.3); } }; }),
  // 5.2 — uma ameaça; uma nova guerra; decide capturá-lo
  cena('p50s1', st => { const A = aldran(), tG = S('p51s1')[0], tD = S('p52s1')[0]; return { desenhar(t) { const u = t - ini('p50s1');
    if (t > tG - 0.3 && t < tD - 0.3) { st.setCam(960, 540, 1); pergaminho(st.c, t, 'guerra', ease(t, tG - 0.3, tD)); const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.6; c.fillStyle = '#ff6020'; c.fillRect(0, 0, W, H); c.restore(); return; }
    pose(A, 960, CH + 40, t); A.ik(1, 120, -300); A.ik(-1, -58, -86); A.olhar = [0.2, -0.2]; A.exp = 'raiva'; A.boca = 'reta'; const fecha = ease(t, tD + 1.5, tD + 2.2); if (t > tD) { A.ik(1, 60, -260); A.boca = 'dentes'; }
    const [hx, hy] = A.cabeca(); st.setCam(hx + 60, hy + 80, 2.2); salao(st, t, { escuro: 0.7 }); st.mundo(c => { A.draw(c, t); const [mx, my] = A.mao(1); bolaFogo(c, mx + 10, my - 30, lerp(30, 8, fecha), t); if (fecha > 0.9) for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; elemento(c, 'fogo', mx + Math.cos(an) * 80 * (t - tD - 2.2) * 3, my + Math.sin(an) * 80 * (t - tD - 2.2) * 3, 20, t, clamp(1 - (t - tD - 2.2))); } glow(c, hx + 80, hy, 400, '#ff7020', 0.3); }); quenteF(st, 0.6); } }; }),
  // 5.3 — naquela noite, soldados invadem o vilarejo
  cena('p53s1', st => { const G = [0, 1, 2, 3, 4, 5].map(guarda); return { desenhar(t) { const u = t - ini('p53s1'), x0 = lerp(-600, 600, u / 4.2); st.setCam(600, 620, 1.1); vilarejo(st, t, { fase: 'noite' });
    st.mundo(c => { G.forEach((Gd, i) => { const x = x0 + (i % 3) * 200 - Math.floor(i / 3) * 120; pose(Gd, x, 990 + Math.floor(i / 3) * 40, t, i); anda(Gd, t, 6, 10); Gd.maoD = (cc, s) => { line(cc, [[0, 0], [10, -120]], '#5a3a22', 8); fogoChama(cc, 10, -140, 0.22, t, i, 1); }; Gd.ik(1, 80, -230); Gd.exp = 'raiva'; Gd.boca = 'reta'; Gd.olhar = [1, 0]; Gd.draw(c, t); }); });
    frioF(st, 0.6); } }; }),
  // 5.4 — casas em chamas, moradores fugindo, guardas procurando
  cena('p54s1', st => { const M = [1, 2, 3, 4, 5].map(figurante), G = [guarda(1), guarda(2)]; return { desenhar(t) { const u = t - ini('p54s1'); st.setCam(lerp(500, 1300, ease(u, 0, 8)), 600, 1.15); vilarejo(st, t, { fase: 'noite', fogo: ease(u, 0, 1.5) });
    st.mundo(c => { M.forEach((Q, i) => { const x = 2400 - ((t * (300 + i * 40) + i * 500) % 3000); pose(Q, x, 1010 + (i % 2) * 30, t, i); anda(Q, t * 1.6 + i, 10, 30); Q.exp = 'medo'; Q.boca = 'aberta'; Q.olhar = [-1, 0]; Q.draw(c, t); }); G.forEach((Gd, i) => { pose(Gd, 900 + i * 500, 990, t, i); Gd.maoD = lanca(); Gd.ik(1, 60, -200); Gd.ik(-1, -58, -86); Gd.olhar = [Math.sin(t * 1.5 + i * 2), 0]; Gd.exp = 'raiva'; Gd.boca = 'reta'; Gd.draw(c, t); }); });
    quenteF(st, 0.5); st.overlay('#ff5010', 0.08 + 0.04 * Math.sin(t * 9)); } }; }),
  // 5.5 — Kael tenta escapar e encontra o príncipe no centro da praça
  cena('p55s1', st => { const P = kael(), A = aldran(), tPr = tP('p55s1', 'encontrando') - 0.3; return { desenhar(t) { const u = t - ini('p55s1');
    if (t < tPr) { const x = lerp(-100, 1400, u / (tPr - ini('p55s1'))); st.setCam(x + 120, 640, 1.4); vilarejo(st, t, { fase: 'noite', fogo: 1 }); st.mundo(c => { pose(P, x, 1000, t); anda(P, t, 11, 30); P.lean = 0.1; P.exp = 'medo'; P.boca = 'aberta'; P.olhar = [1, 0]; P.vento = 1; P.draw(c, t); }); quenteF(st, 0.5); return; }
    const q = t - tPr; st.setCam(lerp(1200, 1000, ease(q, 0, 2)), 640, lerp(1.6, 1.25, ease(q, 0, 3))); vilarejo(st, t, { fase: 'noite', fogo: 1 }); st.mundo(c => { pose(P, 700, 1000, t); baixo(P); P.exp = 'medo'; P.boca = 'o'; P.olhar = [1, 0]; P.lean = -0.06; P.draw(c, t); pose(A, 1320, 1000, t, 2); baixo(A); A.exp = 'malicia'; A.boca = 'lado'; A.olhar = [-1, 0]; A.draw(c, t); }); quenteF(st, 0.5); } }; }),
  // 5.6 — Aldran ergue as mãos: uma enorme esfera de fogo ilumina toda a região
  cena('p56s1', st => { const A = aldran(), P = kael(); return { desenhar(t) { const u = t - ini('p56s1'), k = ease(u, 0.4, 5), lum = ease(t, S('p57s1')[0], S('p57s1')[0] + 1.5);
    pose(A, 1320, 1000, t, 2); A.ik(-1, -130, -390); A.ik(1, 130, -390); A.exp = 'raiva'; A.boca = 'dentes'; A.olhar = [0, -0.6]; const [hx, hy] = A.cabeca();
    st.setCam(lerp(hx, 1000, lum), lerp(hy - 60, 500, lum), lerp(1.9, 0.9, lum)); vilarejo(st, t, { fase: 'noite', fogo: 1 }); st.mundo(c => { pose(P, 700, 1000, t); baixo(P); P.exp = 'medo'; P.boca = 'aberta'; P.olhar = [1, -0.5]; P.draw(c, t); A.draw(c, t); bolaFogo(c, 1320, hy - 140 - (40 + k * 200), 40 + k * 200, t); });
    quenteF(st, 0.6 + lum * 0.4); st.overlay('#ff9030', 0.1 + lum * 0.25); } }; }),
  // 5.7 — Kael tenta se defender... a explosão vem... algo desperta
  cena('p58s1', st => { const P = kael(), A = aldran(), tL = tP('p58s1', 'mas') + 0.5, tD = tP('p59s1', 'alguma'); return { desenhar(t) { const u = t - ini('p58s1'), voo = ease(t, tL, tD), lento = t > tD - 1 ? 0.25 : 1;
    pose(P, 700, 1000, t); P.ik(-1, -130, -300); P.ik(1, 130, -300); P.exp = u > 2.5 ? 'medo' : 'determinado'; P.boca = u > 2.5 ? 'aberta' : 'reta'; P.olhar = [1, -0.2]; P.lean = -0.08; P.suor = 0.7; P.tremor = u > 2.5 ? 0.3 : 0;
    const desp = ease(t, tD, tD + 1.0); roxo(P, desp > 0.3 ? 1 : 0);
    const fx = lerp(1320, 1040, voo), fy = lerp(440, 640, voo);
    if (t < tD - 1) st.setCam(lerp(1000, 900, ease(u, 0, 4)), 640, lerp(1.2, 1.4, ease(u, 0, 4))); else { const [hx, hy] = P.cabeca(); st.setCam(lerp(860, hx, desp), lerp(620, hy + 20, desp), lerp(1.6, 4.0, desp)); }
    vilarejo(st, t, { fase: 'noite', fogo: 1 }); st.mundo(c => { rrect(c, 280, 560, 280, 440, 6, '#4a4450', { lw: 6 }); P.draw(c, t); pose(A, 1320, 1000, t, 2); A.ik(-1, -130, -330); A.ik(1, 150, -260); A.exp = 'raiva'; A.boca = 'dentes'; A.olhar = [-1, 0]; A.draw(c, t); bolaFogo(c, fx, fy, 200 - voo * 30, t * lento); if (desp > 0) magiaRoxa(c, 700, 760, 60 + desp * 120, t, desp); });
    quenteF(st, 0.8); st.overlay('#ff9030', 0.2 * voo); roxoF(st, desp * 0.6); } }; }),
];
