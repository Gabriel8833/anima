// Capítulos 1–2: a magia apagada da história, o nascimento proibido, a vida de Kael
import { lerp, clamp, sstep, win, rng, mix, easeOut, TAU } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud, vgrad, rune, magicCircle } from '../../../motor/desenho.js';
import { escudo, onda, feixe } from '../../../motor/efeitos.js';
import { kael, roxo, marcas, edric, paiK, maeK, bebe, figurante } from '../../../personagens/elenco.js';
import { casa, arvore } from '../../../cenarios/medieval.js';
import { W, H, CH, simbolo, magiaRoxa, ceu, chuva, relampago, reino, casaPedra, quartoPedra, camaPais, berco, salaCristal, pergaminho, vilarejo, fogoChama, frioF, quenteF, roxoF, distorcao } from '../../../cenarios/fantasia.js';
import { S, tP, ini, pose, baixo, anda, fala, ri, sentado, silhueta, tomadas, ease, mov, cena } from './comum.js';

export const lenha = () => (c) => { for (let i = 0; i < 3; i++) { c.save(); c.translate(-10 + i * 4, -40 - i * 18); c.rotate(-0.1 + i * 0.08); rrect(c, -60, -10, 120, 20, 8, '#8a5a32', { lw: 3 }); circle(c, 60, 0, 9, '#c8a070', { lw: 2 }); c.restore(); } };
export const balde = () => (c) => { line(c, [[-24, -10], [0, -40], [24, -10]], '#5a3a22', 4); shape(c, cc => { cc.moveTo(-28, -10); cc.lineTo(28, -10); cc.lineTo(22, 40); cc.lineTo(-22, 40); cc.closePath(); }, '#8a6a42', { lw: 3 }); };
// elementos (ícones de magia comum)
export function elemento(c, tipo, x, y, r, t, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y);
  if (tipo === 'fogo') { glow(c, 0, 0, r * 2, '#ff8020', 0.6); for (let k = 0; k < 3; k++) shape(c, cc => { const s = 1 - k * 0.28; cc.moveTo(-r * 0.6 * s, r * 0.5); cc.quadraticCurveTo(-r * 0.6 * s, -r * 0.3, 0, -r * (1.1 + Math.sin(t * 9 + k) * 0.12) * s); cc.quadraticCurveTo(r * 0.6 * s, -r * 0.3, r * 0.6 * s, r * 0.5); cc.closePath(); }, ['#ff5a1a', '#ff9a2a', '#ffe060'][k], { lw: k ? 0.01 : 3, stroke: k ? null : '#5a1a0a' }); }
  if (tipo === 'agua') { glow(c, 0, 0, r * 2, '#40a0ff', 0.5); circle(c, 0, 0, r * (1 + Math.sin(t * 4) * 0.05), '#5ab8ff', { lw: 3, stroke: '#1a4a8a' }); ellipse(c, -r * 0.3, -r * 0.35, r * 0.25, r * 0.12, 'rgba(255,255,255,0.7)', { stroke: null }, -0.5); }
  if (tipo === 'vento') { c.strokeStyle = '#d8f0ff'; c.lineWidth = 5; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, (k - 1) * r * 0.45, r * (0.5 + k * 0.15), t * 4 + k, t * 4 + k + 4); c.stroke(); } }
  if (tipo === 'cura') { glow(c, 0, 0, r * 2, '#60ffa0', 0.6); for (let k = 0; k < 6; k++) { const an = t * 2 + k; sparkle(c, Math.cos(an) * r * 0.7, Math.sin(an) * r * 0.7, r * 0.25, '#c0ffd8', 0.9); } }
  c.restore(); }
// fundo místico (para explicações visuais)
export function fundoMistico(st, t, cor = '#1e1236') { const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#08060e'], [1, cor]]); const r = rng(3); for (let i = 0; i < 60; i++) { const x = r() * W, y = ((r() * H - t * (8 + r() * 14)) % H + H) % H; sparkle(c, x, y, 3 + r() * 5, '#b090e0', 0.3 + 0.4 * Math.abs(Math.sin(t + i))); } }
// Kael em pé
export function kaelEmPe(P, x, y, t, o = {}) { pose(P, x, y, t); baixo(P); P.palp = 0.1; P.olhar = [0, 0.2]; Object.assign(P, o); return P; }
export function multidao(c, lista, t, y, { s = 0.85, ri: rindo = false, olhar = [0, 0], recua = 0, alpha = 1 } = {}) { lista.forEach((Q, i) => { pose(Q, Q._x - recua * (Q._x > 960 ? -1 : 1) * 60, y + (i % 2) * 24, t, i); Q.s = s * (0.95 + (i % 3) * 0.04); baixo(Q); Q.olhar = olhar; if (rindo && i % 3 !== 2) { ri(Q, t, i); Q.ik(-1, -40, -220 + Math.sin(t * 10 + i) * 6); } Q.alpha = alpha; Q.draw(c, t); }); }
export const gente = (n, x0, dx, base = 1) => Array.from({ length: n }, (_, i) => { const Q = figurante(i + base); Q._x = x0 + i * dx; return Q; });

// ================= CAPÍTULO 1 =================
export const capitulo1 = () => [
  // 1.1 — o reino visto de cima; "há mil anos..."
  cena(0, st => ({ desenhar(t) { const k = ease(t, 0, ini('p02s1')); st.setCam(lerp(900, 1100, k), lerp(-200, 560, k), lerp(0.9, 1.25, k)); reino(st, t, { fase: 'tarde' }); st.camada(0.95, c => { for (let i = 0; i < 4; i++) cloud(c, 300 + i * 500 - k * 1200, 200 + (i % 2) * 300 - k * 300, 300, `rgba(255,240,230,${0.7 * (1 - k)})`, { seed: i }); }); quenteF(st, 0.4); } })),
  // 1.2 — não era fogo, água ou vento... era algo muito mais perigoso
  cena('p02s1', st => ({ desenhar(t) { const c = st.c, u = t - ini('p02s1'), tP2 = S('p02s2')[0]; st.setCam(960, 540, 1); fundoMistico(st, t);
    ['fogo', 'agua', 'vento'].forEach((e, i) => { const a = ease(u, 0.3 + i * 0.6, 0.8 + i * 0.6) * (1 - ease(t, tP2 - 0.4, tP2)); const x = 560 + i * 400; elemento(c, e, x, 520, 90, t, a); if (a > 0.5) { c.save(); c.globalAlpha = a * ease(u, 1 + i * 0.6, 1.4 + i * 0.6); line(c, [[x - 110, 420], [x + 110, 620]], '#c84a4a', 12); c.restore(); } });
    if (t > tP2 - 0.4) { const k = ease(t, tP2 - 0.4, tP2 + 1); magiaRoxa(c, 960, 520, 220 * k, t, k); simbolo(c, 960, 520, 150 * k, t, k * 0.8); }
    roxoF(st, 0.2); } })),
  // 1.3 — alterar qualquer feitiço, destruir barreiras, controlar a essência da magia
  cena('p03s1', st => ({ desenhar(t) { const c = st.c, u = t - ini('p03s1'), tA = tP('p03s1', 'alterar'), tB = tP('p03s1', 'destruir'), tC = tP('p03s1', 'controlar'); st.setCam(960, 540, 1); fundoMistico(st, t);
    if (t < tB) { const q = clamp((t - tA + 0.3) / 1.6), x = lerp(240, 900, q); feixe(c, 240, 540, x, 540, '#58b4ff', 1, t, 34); magiaRoxa(c, 1100, 540, 160, t, 1); if (q > 0.95) { const q2 = clamp((t - tA - 1.3) / 1.2); feixe(c, 1100, 540, lerp(1100, 1760, q2), 540, '#b050ff', 1, t, 50); } }
    else if (t < tC) { const q = clamp((t - tB) / 1.8); escudo(c, 1300, 540, 220, t, 1 - ease(q, 0.6, 1), q > 0.4 ? tB + 0.7 : 99, Math.PI); feixe(c, 200, 540, lerp(200, 1100, ease(q, 0, 0.5)), 540, '#b050ff', 1, t, 50); if (q > 0.6) { const r = rng(4); for (let i = 0; i < 20; i++) { const an = r() * TAU, d = (q - 0.6) * 1400 * r(); poly(c, [[1300 + Math.cos(an) * d, 540 + Math.sin(an) * d], [1320 + Math.cos(an) * d, 530 + Math.sin(an) * d], [1310 + Math.cos(an) * d, 560 + Math.sin(an) * d]], '#9ad8ff', { lw: 2, alpha: 1 - q }); } } }
    else { const q = clamp((t - tC) / 3); magicCircle(c, 960, 540, 320, mix('#6ac8ff', '#b050ff', q), 0.9, t * (1 + q * 3), 3, 1); magiaRoxa(c, 960, 540, 140 + q * 60, t, q); for (let i = 0; i < 4; i++) { const an = t * (1 + q * 4) + i * Math.PI / 2; elemento(c, ['fogo', 'agua', 'vento', 'cura'][i], 960 + Math.cos(an) * 360, 540 + Math.sin(an) * 360, 50, t, 1); } }
    roxoF(st, 0.25); } })),
  // 1.4 — consumidos pelo próprio poder
  cena('p04s1', st => ({ desenhar(t) { const u = t - ini('p04s1'); st.setCam(960, 540, lerp(1, 1.12, ease(u, 0, 4))); pergaminho(st.c, t, 'feiticeiro', 1); const c = st.c; const k = ease(u, 0.8, 4); magiaRoxa(c, 960, 640, 260 * k, t, k); c.save(); c.globalAlpha = k * 0.85; c.fillStyle = '#1a0a24'; c.beginPath(); c.ellipse(960, 640, 220 * k, 300 * k, 0, 0, TAU); c.fill(); c.restore(); } })),
  // 1.5 — uma guerra que destruiu reinos inteiros; o juramento
  cena('p05s1', st => ({ desenhar(t) { const u = t - ini('p05s1'), tR = tP('p05s1', 'reinos') - 0.3, tJ = tP('p05s1', 'os sobreviventes') - 0.3; st.setCam(960, 540, lerp(1.05, 1, ease(u, 0, 3)));
    if (t < tR) pergaminho(st.c, t, 'guerra', ease(u, 0, 3)); else if (t < tJ) pergaminho(st.c, t, 'cidades', ease(t, tR, tJ)); else pergaminho(st.c, t, 'juramento', ease(t, tJ, tJ + 2)); } })),
  // 1.6 — livros queimados, símbolos apagados, suspeitos condenados
  cena('p06s1', st => ({ desenhar(t) { const [b] = S('p06s2'), [c0] = S('p06s3'); st.setCam(960, 540, 1); if (t < b - 0.2) pergaminho(st.c, t, 'fogueira', 1); else if (t < c0 - 0.2) pergaminho(st.c, t, 'simbolos', ease(t, b - 0.2, b + 1.6)); else pergaminho(st.c, t, 'condenado', 1); } })),
  // 1.7 — séculos depois, um vilarejo cercado por montanhas
  cena('p07s1', st => ({ desenhar(t) { const u = t - ini('p07s1'), k = ease(u, 0, 9.5); st.setCam(lerp(900, 640, k), lerp(300, 820, k), lerp(0.9, 2.2, k)); reino(st, t, { fase: 'noite' }); st.mundo(c => { casaPedra(c, 640, 960, 0.35, t, 1); }); frioF(st, 0.5); } })),
  // 1.8 — a tempestade, os ventos, os animais fugindo da floresta
  cena('p08s1', st => ({ desenhar(t) { const u = t - ini('p08s1'), [b] = S('p08s2'), raioT = [ini('p08s1') + 1.2, b + 0.8, b + 3.6], fl = raioT.reduce((m, r0) => Math.max(m, t - r0 > 0 && t - r0 < 0.3 ? 1 - (t - r0) / 0.3 : 0), 0);
    st.setCam(lerp(900, 1000, ease(u, 0, 9)), 560, 1.1); ceu(st, t, 'tempestade', { base: 700, raio: fl * 0.6 }); st.camada(0.3, c => { for (let i = 0; i < 14; i++) { const x = -800 + i * 300, b2 = Math.sin(t * 3 + i) * 0.15; c.save(); c.translate(x, 760); c.rotate(b2); rrect(c, -20, -300, 40, 300, 6, '#1e1a1a', { stroke: null }); circle(c, 0, -320, 120, '#122018', { stroke: null }); c.restore(); } });
    st.mundo(c => { vgrad(c, -2000, 760, 6000, 1000, [[0, '#1a2420'], [1, '#0e1410']]); casaPedra(c, 1500, 900, 0.7, t, 1);
      if (t > b) { for (let i = 0; i < 4; i++) { const x = lerp(-200, 2200, ((t - b) * 0.25 + i * 0.2) % 1), y = 880 + Math.abs(Math.sin(t * 9 + i)) * -40; c.save(); c.translate(x, y); ellipse(c, 0, -60, 80, 40, '#5a4030', { lw: 4 }); circle(c, 70, -100, 26, '#5a4030', { lw: 3 }); line(c, [[60, -124], [50, -170]], '#3a2818', 4); line(c, [[80, -124], [96, -170]], '#3a2818', 4); for (const dx of [-50, -20, 30, 60]) line(c, [[dx, -30], [dx + Math.sin(t * 18 + dx) * 20, 10]], '#3a2818', 6); c.restore(); } for (let i = 0; i < 8; i++) { const q = ((t - b) * 0.4 + i / 8) % 1, x = lerp(-100, 2100, q), y = 300 + Math.sin(i * 2) * 80 - q * 200, bt = Math.sin(t * 12 + i) * 12; line(c, [[x - 18, y - bt], [x, y], [x + 18, y - bt]], '#0a0a10', 4); } } });
    chuva(st.c, t, 1, 0.45); raioT.forEach(r0 => relampago(st.c, t, r0, 700 + (r0 * 37) % 900)); frioF(st, 0.6); st.overlay('#c8d0ff', fl * 0.3); } })),
  // 1.9 — o bebê abre os olhos: luz roxa
  cena('p09s1', st => { const M = maeK(); return { desenhar(t) { const u = t - ini('p09s1'), abre = tP('p09s1', 'abriu') + 0.2, rx = ease(t, abre + 0.6, abre + 2.2);
    pose(M, 520, 0, t); M.semPernas = true; M.ik(-1, 40, -180, true); M.ik(1, -20, -170); M.frente = [true, true]; M.palp = 0.3; M.boca = 'sorriso'; M.olhar = [0.3, 0.8]; M.exp = rx > 0.5 ? 'choque' : 'normal'; if (rx > 0.5) M.boca = 'o';
    const [mx, my] = [530, CH - 240]; st.setCam(lerp(700, mx + 30, ease(u, 0, 2.5)), lerp(600, my - 20, ease(u, 0, 2.5)), lerp(1.3, 3.2, ease(u, 0, abre - ini('p09s1') + 0.5)) - rx * 1.4);
    quartoPedra(st, t, { velas: 1, roxo: rx * 0.6 }); st.mundo(c => { camaPais(c, 500); M.y = CH - 230 + 140; M.draw(c, t); bebe(c, mx, my, 0.8, t, t > abre ? 1 : 0, rx > 0 ? 1 : 0); if (t > abre) magiaRoxa(c, mx - 30, my - 10, 60 + rx * 500, t, clamp((t - abre) * 2), { runas: rx > 0.5 }); });
    quenteF(st, 0.6 * (1 - rx)); roxoF(st, rx); } }; }),
  // 1.10 — velas apagam, móveis flutuam, um símbolo aparece no teto
  cena('p10s1', st => { const M = maeK(), Pa = paiK(); return { desenhar(t) { const u = t - ini('p10s1'), [b] = S('p10s2'), apaga = ease(t, S('p10s1')[0] + 0.2, S('p10s1')[0] + 1.0), flut = ease(t, b, b + 2), simb = ease(t, tP('p10s2', 'símbolo'), tP('p10s2', 'símbolo') + 1.5);
    st.setCam(lerp(960, 960, 0), lerp(640, 200, ease(t, tP('p10s2', 'símbolo') - 0.5, tP('p10s2', 'símbolo') + 2)), lerp(1.15, 1.25, ease(u, 0, 8)), 0, [Math.sin(t * 30) * 0.15 * flut, 0]);
    quartoPedra(st, t, { velas: 1 - apaga, roxo: 0.5 + 0.5 * simb, flutua: flut, raio: Math.sin(t * 2) > 0.95 ? 0.6 : 0 }); st.mundo(c => { camaPais(c, 500); pose(M, 520, CH - 90, t, 1); M.semPernas = true; M.ik(-1, 40, -180, true); M.ik(1, -20, -170); M.frente = [true, true]; M.exp = 'choque'; M.boca = 'o'; M.olhar = [0.4, -0.8]; M.draw(c, t); bebe(c, 530, CH - 240, 0.8, t, 1, 1); pose(Pa, 1500, CH, t, 2); Pa.ik(-1, -120, -300); Pa.ik(1, 120, -300); Pa.exp = 'medo'; Pa.boca = 'aberta'; Pa.olhar = [-0.3, -0.9]; Pa.draw(c, t); magiaRoxa(c, 500, CH - 260, 220, t, 0.7); });
    roxoF(st, 0.7); distorcao(st, 0.4 * flut, t); } }; }),
  // 1.11 — os pais não entendem... e, num castelo distante, um cristal racha
  cena('p11s1', st => { const M = maeK(), Pa = paiK(), tC = S('p12s1')[0] - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p11s1'), u => { st.setCam(lerp(900, 1000, ease(u, 0, 4)), 640, lerp(1.6, 1.9, ease(u, 0, 4))); quartoPedra(st, t, { velas: 0, roxo: lerp(0.5, 0.15, ease(u, 0, 3)) }); st.mundo(c => { camaPais(c, 760); pose(M, 780, CH - 90, t, 1); M.semPernas = true; M.ik(-1, 40, -180, true); M.ik(1, -20, -170); M.frente = [true, true]; M.exp = 'preocupado'; M.boca = 'reta'; M.olhar = [0.3, 0.8]; M.draw(c, t); bebe(c, 790, CH - 240, 0.8, t, 1, 0.4); pose(Pa, 1160, CH, t, 2); Pa.ik(-1, -170, -240); Pa.ik(1, 58, -86); Pa.exp = 'preocupado'; Pa.boca = 'reta'; Pa.olhar = [-1, 0.5]; Pa.draw(c, t); }); frioF(st, 0.4); roxoF(st, 0.3); }],
    [tC, u => { st.setCam(960, lerp(620, 560, ease(u, 0, 4)), lerp(1.0, 1.4, ease(u, 0, 4)), 0, [Math.sin(t * 40) * 0.2 * win(u, 0.8, 1, 1.4, 2), 0]); salaCristal(st, t, { racha: ease(u, 0.8, 3) }); frioF(st, 0.5); }],
  ]); } }; }),
];

// ================= CAPÍTULO 2 =================
export const capitulo2 = () => [
  // 2.1 — dezesseis anos se passaram: estações sobre a casa; o garoto se chamava Kael
  cena('p13s1', st => { const P = kael(), tK = S('p14s1')[0] - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p13s1'), u => { const ciclo = u * 1.6; st.setCam(960, 560, 1.15); ceu(st, t, ['dia', 'tarde', 'noite', 'amanhecer'][Math.floor(ciclo) % 4], { base: 700 }); st.mundo(c => { vgrad(c, -2000, 780, 6000, 1000, [[0, ['#6a9a4a', '#c89a4a', '#e8ecf0', '#7aa85a'][Math.floor(ciclo / 1.5) % 4]], [1, '#3a5a2a']]); casaPedra(c, 960, 900, 0.9, t, 0.4); arvore(c, 400, 900, 1.4, ['#3f8f4f', '#c8762a', '#c8d0d8', '#5aa84a'][Math.floor(ciclo / 1.5) % 4]); arvore(c, 1500, 900, 1.2, ['#3f8f4f', '#c8762a', '#c8d0d8', '#5aa84a'][Math.floor(ciclo / 1.5) % 4]); }); }],
    [tK, u => { kaelEmPe(P, 960, CH + 60, t, { olhar: [0.3, -0.1], boca: 'reta', vento: 0.5 }); const [hx, hy] = P.cabeca(); st.setCam(hx, lerp(hy + 140, hy + 50, ease(u, 0, 2)), lerp(1.8, 2.8, ease(u, 0, 2.5))); vilarejo(st, t, { fase: 'dia' }); st.mundo(c => P.draw(c, t)); quenteF(st, 0.4); }],
  ]); } }; }),
  // 2.2 — vida simples: lenha, água, ajudando os pais
  cena('p15s1', st => { const P = kael(), Pa = paiK(), tAg = tP('p15s1', 'ajudando'); return { desenhar(t) { tomadas(t, [
    [ini('p15s1'), u => { const x = lerp(300, 1300, u / (tAg - ini('p15s1'))); st.setCam(x + 100, 620, 1.35); vilarejo(st, t, { fase: 'dia' }); st.mundo(c => { pose(P, x, 980, t); anda(P, t, 5, 8); P.maoD = lenha(); P.frente = [false, true]; P.ik(1, 20, -170); P.ik(-1, -20, -172); P.exp = 'normal'; P.palp = 0.2; P.boca = 'reta'; P.olhar = [1, 0.3]; P.squash = 0.02; P.draw(c, t); }); quenteF(st, 0.4); }],
    [tAg, u => { st.setCam(1000, 640, 1.5); vilarejo(st, t, { fase: 'dia' }); st.mundo(c => { pose(P, 860, 990, t); P.maoD = balde(); P.ik(1, 90, lerp(-260, -120, Math.abs(Math.sin(u * 1.2)))); P.ik(-1, -58, -86); P.olhar = [0.5, 0.4]; P.boca = 'reta'; P.draw(c, t); pose(Pa, 1180, 990, t, 2); baixo(Pa); Pa.olhar = [-1, 0]; Pa.boca = 'sorriso'; Pa.ik(-1, -150, -220); Pa.draw(c, t); }); quenteF(st, 0.4); }],
  ]); } }; }),
  // 2.3 — os outros jovens fazem pequenos feitiços; Kael não consegue nem uma faísca
  cena('p15s2', st => { const P = kael(), G = gente(3, 600, 240, 1), tK = tP('p15s2', 'Kael') - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p15s2'), u => { st.setCam(lerp(800, 1000, ease(u, 0, 4)), 620, 1.4); vilarejo(st, t, { fase: 'dia' }); st.mundo(c => { G.forEach((Q, i) => { pose(Q, Q._x, 990, t, i); Q.s = 0.9; Q.ik(-1, -58, -86); Q.ik(1, 110, -260); Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.olhar = [0.6, -0.4]; Q.draw(c, t); const [mx, my] = Q.mao(1); elemento(c, ['fogo', 'agua', 'vento'][i], mx + 10, my - 50, 30 + Math.sin(t * 3 + i) * 4, t, 1); }); }); quenteF(st, 0.4); }],
    [tK, u => { kaelEmPe(P, 960, CH + 60, t); P.ik(1, 120, -280); P.olhar = [0.7, -0.5]; P.exp = u > 1.6 ? 'preocupado' : 'determinado'; P.boca = u > 1.6 ? 'triste' : 'reta'; const [hx, hy] = P.cabeca(); st.setCam(hx + 60, hy + 70, 2.4); vilarejo(st, t, { fase: 'dia' }); st.mundo(c => { P.draw(c, t); const [mx, my] = P.mao(1); if (Math.floor(u * 2.4) % 2 === 0 && u < 2) { for (let k = 0; k < 3; k++) line(c, [[mx + 10, my - 40], [mx + 10 + Math.cos(k * 2) * 26, my - 40 + Math.sin(k * 2) * 26]], '#9a9aa0', 3); } if (u > 2) cloud(c, mx + 10, my - 60 - (u - 2) * 20, 16, `rgba(160,160,170,${clamp(1 - (u - 2) / 2)})`, { seed: 2 }); }); quenteF(st, 0.3); }],
  ]); } }; }),
  // 2.4 — magia é uma bênção: fogo, água, cura, vento
  cena('p16s1', st => { const A = figurante(2), B = figurante(3), C = figurante(4), D = figurante(5), marcasT = ['fogo', 'água', 'curar', 'vento'].map(w => tP('p17s1', w)); return { desenhar(t) { const u = t - ini('p16s1');
    if (t < marcasT[0] - 0.3) { st.setCam(lerp(700, 1200, ease(u, 0, 7)), 560, 1.0); vilarejo(st, t, { fase: 'dia' }); st.mundo(c => { for (let i = 0; i < 5; i++) { const Q = figurante(i + 1); pose(Q, 300 + i * 300, 990, t, i); Q.ik(1, 100, -280); Q.ik(-1, -58, -86); Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.draw(c, t); const [mx, my] = Q.mao(1); elemento(c, ['fogo', 'agua', 'cura', 'vento', 'fogo'][i], mx, my - 40, 26, t, 1); } }); quenteF(st, 0.5); return; }
    let k = 0; marcasT.forEach((m, i) => { if (t > m - 0.3) k = i; }); const Q = [A, B, C, D][k], tipo = ['fogo', 'agua', 'cura', 'vento'][k];
    pose(Q, 960, CH + 40, t, k); Q.ik(1, 120, -300); Q.ik(-1, -120, -300); Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.olhar = [0, -0.6]; const [hx, hy] = Q.cabeca(); st.setCam(hx, hy + 120, 1.9); vilarejo(st, t, { fase: 'dia' });
    st.mundo(c => { Q.draw(c, t); const [mx, my] = Q.mao(1), [ex, ey] = Q.mao(-1); if (tipo === 'cura') { const F = figurante(6); c.save(); pose(F, 760, CH + 40, t, 6); baixo(F); F.ik(1, 140, -220); F.exp = 'fechado'; F.boca = 'sorriso'; F.draw(c, t); c.restore(); } elemento(c, tipo, hx, hy - 210, 70, t, 1); });
    quenteF(st, 0.5); } }; }),
  // 2.5 — Kael parecia não possuir absolutamente nada
  cena('p18s1', st => { const P = kael(); return { desenhar(t) { const u = t - ini('p18s1'); pose(P, 960, 0, t); P.ik(-1, -10, -200); P.ik(1, 10, -202); P.frente = [true, true]; P.olhar = [0, 0.9]; P.palp = 0.3; P.boca = 'triste'; const [hx, hy] = [960, 860 - 240]; st.setCam(lerp(960, 960, 0), lerp(600, 640, ease(u, 0, 5)), lerp(1.4, 1.9, ease(u, 0, 5)));
    vilarejo(st, t, { fase: 'tarde' }); st.mundo(c => { rrect(c, 760, 860, 400, 20, 4, '#8a5a30', { lw: 4 }); for (const x of [780, 1140]) rrect(c, x - 8, 860, 16, 130, 3, '#7a4a28', { lw: 3 }); sentado(c, P, 860, 990, t); }); quenteF(st, 0.6); } }; }),
];
