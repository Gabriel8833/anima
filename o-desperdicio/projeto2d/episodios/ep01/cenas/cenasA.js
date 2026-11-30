// Capítulos 1–3: o sentimento, a rotina interminável, por que o tempo passa tão rápido
import { lerp, clamp, sstep, win, rng, mix, easeOut } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud, vgrad } from '../../../motor/desenho.js';
import { theo, theoCrianca, theoAdolescente, crianca, figurante, celular2, livroMao, canecaMao } from '../../../personagens/elenco.js';
import { FL, quartoC, cama, escrivaninha, cadeira, planta, parque, ruaCidade, quente, memoria, pensamento } from '../../../cenarios/sozinho.js';
import { foto, caixaLembrancas } from '../../../cenarios/lugares.js';
import { W, H, janelaChuvaFrente, chuvaAr, neblina, relogio, calendario, camaTopo, cobertorTopo, banheiro, escritorio, mesaPC, quadroPlanos, estradaNeblina, orbe, ICONES, noite, lembranca, particulas } from '../../../cenarios/desperdicio.js';
import { S, tP, ini, pose, baixo, anda, fala, ri, cansado, sentado, silhueta, tomadas, ease, mov, metade, divisoria, topo, cena } from './comum.js';

// ---------- conjuntos reaproveitados ----------
export function quartoNoite(st, t, { luz = 0.04, fora = 'chuvaNoite', relogioH = null, farol = true } = {}) {
  quartoC(st, t, { luz, fora });
  st.mundo(c => {
    if (relogioH != null) relogio(c, 980, 260, 70, relogioH, { tic: Math.floor(t) % 60 });
    if (farol) { const q = ((t * 0.09) % 1); if (q < 0.35) { const x = lerp(-600, 2400, q / 0.35); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.07; c.fillStyle = '#c8d4ff'; c.beginPath(); c.moveTo(x, -200); c.lineTo(x + 260, -200); c.lineTo(x + 60, FL); c.lineTo(x - 200, FL); c.fill(); c.restore(); } }
  });
}
export function theoCama(c, P, t, x = 960, o = {}) { pose(P, x, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); cansado(P, t); Object.assign(P, o); sentado(c, P, FL - 200, FL, t); }
const deitadoTopo = (P, t, o = {}) => c => { pose(P, 960, 760, t); P.semPernas = true; baixo(P); cansado(P, t); P.olhar = [0, -0.1]; P.palp = 0.25; Object.assign(P, o); P.draw(c, t); cobertorTopo(c, t, 640, 0.1); };

// ================= CAPÍTULO 1 =================
export const capitulo1 = () => [
  // 1.1 — noite de chuva: ele sentado na beirada da cama, olhando pela janela
  cena(0, st => { const P = theo(); return { desenhar(t) { const k = ease(t, 0.5, ini('p02s1'));
    pose(P, 960, FL - 60, t); const [hx, hy] = P.cabeca(); st.setCam(lerp(960, hx, k), lerp(560, hy + 60, k), lerp(1.0, 2.3, k));
    quartoNoite(st, t, { relogioH: 2.78 + t / 3600 });
    st.mundo(c => { cama(c, 960); theoCama(c, P, t, 960, { olhar: [0.1, -0.15], palp: 0.3 }); });
    noite(st, 0.8); janelaChuvaFrente(st.c, t, lerp(0.9, 0.45, k), { moldura: k < 0.35 }); } }; }),
  // 1.2 — acorda, olha o teto... e o mesmo dia de novo
  cena('p02s1', st => { const P = theo(), F = figurante(2), G = [figurante(1), figurante(3), figurante(4), figurante(5)];
    const tL = S('p02s2')[0], tMesmas = tP('p02s2', 'faz as'), tRot = tP('p02s2', 'segue'), tConv = tP('p02s2', 'conversa'), tDeit = tP('p02s2', 'quando'), tEsp = tP('p02s2', 'esperando');
    return { desenhar(t) { tomadas(t, [
      [ini('p02s1'), u => { st.setCam(960, lerp(620, 600, ease(u, 0, 7)), lerp(1.9, 2.3, ease(u, 0, 7))); camaTopo(st, t, deitadoTopo(P, t, { piscar: (u % 3.6) < 0.18 ? 1 : 0, olhar: [0, -0.2] }), { luz: lerp(0.05, 0.3, ease(u, 0, 6)) }); st.mundo(c => { rrect(c, 1420, 340, 140, 70, 10, '#1a1c24', { lw: 4 }); c.font = '800 44px Inter, sans-serif'; c.fillStyle = '#9ad0ff'; c.textAlign = 'center'; c.fillText('6:30', 1490, 392); }); noite(st, 0.6); }],
      [tL - 0.2, u => { st.setCam(960, lerp(640, 600, u), 1.4); quartoC(st, t, { luz: 0.3, fora: 'chuva' }); st.mundo(c => { cama(c, 700); const lev = ease(u, 0.2, 1.0); if (lev < 1) { pose(P, 700, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); cansado(P, t); P.lean = lev * 0.1; sentado(c, P, FL - 200 - lev * 60, FL, t); } else { pose(P, mov(u, 1.0, 1.6, 700, 860), FL, t); anda(P, t, 5); cansado(P, t); P.draw(c, t); } }); noite(st, 0.6); }],
      [tMesmas, u => { pose(P, 960, FL + 120, t); P.ik(1, 40 + Math.sin(t * 14) * 14, -220); P.ik(-1, -58, -86); P.frente = [false, true]; P.maoD = (c, s) => { rrect(c, -6, -70, 12, 64, 4, '#c8d4e8', { lw: 3 }); }; cansado(P, t); P.olhar = [0, 0.1]; const [hx, hy] = P.cabeca(); st.setCam(hx, hy + 80, 2.0);
        banheiro(st, t, c => { c.save(); c.translate(960, 0); c.scale(-1, 1); c.translate(-960, 0); c.globalAlpha = 0.75; P.y = FL - 260; P.s = 0.8; P.draw(c, t); c.restore(); P.y = FL + 120; P.s = 1; }, { luz: 0.35 }); st.mundo(c => P.draw(c, t)); noite(st, 0.5); }],
      [tRot, u => { const x = lerp(400, 1500, u / (tConv - tRot)); st.setCam(x, 640, 1.35); ruaCidade(st, t, { fase: 'chuva' }); st.mundo(c => { G.forEach((Q, i) => { const xx = ((t * (420 + i * 60) * (i % 2 ? 1 : -1) + i * 700) % 3200 + 3200) % 3200 - 800; pose(Q, xx, 1000 + (i % 2) * 30, t, i); anda(Q, t + i, 9); Q.olhar = [i % 2 ? 1 : -1, 0.3]; c.save(); c.filter = 'blur(2px) brightness(0.55)'; Q.draw(c, t); c.restore(); }); pose(P, x, 990, t); anda(P, t, 4.2, 14); cansado(P, t); P.olhar = [0, 0.6]; P.draw(c, t); }); chuvaAr(st.c, t, 0.8); noite(st, 0.6); }],
      [tConv, u => { st.setCam(980, 620, 1.6); escritorio(st, t); st.mundo(c => { pose(F, 1220, FL, t, 2); baixo(F); fala(F, t, 2); F.ik(1, 140, -250 + Math.sin(t * 3) * 20); F.olhar = [-1, 0]; F.draw(c, t); pose(P, 840, FL, t); baixo(P); cansado(P, t); P.olhar = [1, 0]; P.headY = Math.sin(t * 3) > 0.6 ? 6 : 0; P.boca = 'reta'; P.draw(c, t); }); noite(st, 0.6); }],
      [tDeit, u => { st.setCam(960, 600, 2.2); camaTopo(st, t, deitadoTopo(P, t, { olhar: [0, -0.2], palp: 0.15 }), { luz: 0.04 }); noite(st, 0.85); }],
      [tEsp, u => { st.setCam(960, 540, 1); const c = st.c; c.fillStyle = '#0c0e16'; c.fillRect(0, 0, W, H); relogio(c, 960, 520, 320, 11 + u * 1.4, { tic: u * 40 }); particulas(c, t, 0.35); }],
    ]); } }; }),
  // 1.3 — o pensamento estranho: será que estou vivendo?
  cena('p03s1', st => { const P = theo(), m = ini('p04s1'); return { desenhar(t) { tomadas(t, [
    [ini('p03s1'), u => { st.setCam(lerp(1300, 1400, ease(u, 0, 5)), 520, lerp(1.2, 1.4, ease(u, 0, 5))); quartoNoite(st, t, { relogioH: 3.1 });
      st.mundo(c => silhueta(c, () => { pose(P, 1460, FL, t); baixo(P); P.ik(1, 30, -170); P.ik(-1, -30, -168); P.headY = 4; P.draw(c, t); }, 'brightness(0.08)')); noite(st, 0.7); }],
    [m, u => { pose(P, 960, FL - 60, t); const [hx, hy] = P.cabeca(), k = ease(u, 0, ini('p05s1') - m); st.setCam(hx, hy + 20, lerp(3.0, 4.2, k));
      quartoNoite(st, t, { relogioH: 3.1 }); st.mundo(c => { cama(c, 960); theoCama(c, P, t, 960, { olhar: [0.15, -0.1], palp: lerp(0.3, 0.2, k), sob: [-3, -3] }); glow(c, hx + 60, hy - 40, 300, '#8aa0d8', 0.15); }); noite(st, 0.8); janelaChuvaFrente(st.c, t, 0.35, { moldura: false }); }],
  ]); } }; }),
];

// ================= CAPÍTULO 2 =================
export const capitulo2 = () => [
  // 2.1 — planos que ainda não realizou: lugares, pessoas, sonhos
  cena('p05s1', st => { const P = theo(), tL = tP('p05s2', 'Lugares'), tPe = tP('p05s2', 'pessoas'), tSo = tP('p05s2', 'sonhos'); return { desenhar(t) {
    let cx = 900, cy = 460, z = 1.25; if (t > tL) { cx = 570; cy = 380; z = 2.4; } if (t > tPe) { cx = 880; cy = 360; z = 2.4; } if (t > tSo) { cx = 760; cy = 470; z = 1.9; }
    const u = t - ini('p05s1'); st.setCam(cx + Math.sin(u * 0.3) * 20, cy, z);
    quartoC(st, t, { luz: 0.25, fora: 'chuva' });
    st.mundo(c => { quadroPlanos(c, 730, 400, t, t > tSo ? 0.6 : 0.3); if (t > tSo) { const g = ease(t, tSo, tSo + 1); c.save(); c.translate(1080, FL); c.rotate(-0.25); ellipse(c, 0, -110, 70, 90, '#8a5a3a', { lw: 5 }); rrect(c, -10, -420, 20, 330, 4, '#6a4a2a', { lw: 4 }); c.globalAlpha = 0.35 * g; ellipse(c, 0, -110, 70, 90, '#9aa0b0', { stroke: null }); c.restore(); }
      pose(P, 1320, FL, t); baixo(P); cansado(P, t); P.olhar = [-1, -0.3]; if (t > tPe && t < tSo) { P.ik(-1, -200, -330); } P.draw(c, t); });
    noite(st, 0.55); } }; }),
  // 2.2 — continua adiando tudo: fecha o caderno, empurra para depois
  cena('p06s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p06s1'), fecha = ease(u, 2.2, 2.8);
    pose(P, 1250, 0, t); P.ik(1, 40, -96); P.ik(-1, -40, -92); cansado(P, t); P.olhar = [0, 0.9]; if (fecha > 0.5) { P.olhar = [-0.6, 0.2]; P.ik(1, lerp(40, 160, ease(u, 2.8, 3.6)), -100); P.palp = 0.45; }
    st.setCam(lerp(1150, 1220, ease(u, 0, 5)), 600, lerp(1.5, 1.8, ease(u, 0, 5)));
    quartoC(st, t, { luz: 0.12, fora: 'chuvaNoite' }); st.mundo(c => { cadeira(c, 1250, FL); sentado(c, P, FL - 230, FL, t); escrivaninha(c, 1250, FL + 120, t, { lamp: 1 - ease(u, 3.2, 3.8), tela: 0, nbx: 250 }); c.save(); c.translate(lerp(1230, 1330, ease(u, 2.8, 3.6)), FL - 186); if (fecha < 0.5) { rrect(c, -90, -14, 180, 18, 3, '#eeeae0', { lw: 4 }); } else { rrect(c, -50, -24, 100, 24, 4, '#4a6a8a', { lw: 4 }); } c.restore(); });
    noite(st, 0.7); } }; }),
  // 2.3 — "amanhã", "quando tiver dinheiro", "quando tiver tempo", "quando as coisas estiverem tranquilas"
  cena('p07s1', st => { const P = theo(), [a1] = S('p07s2'), [a2] = S('p07s3'), [a3] = S('p07s4'); return { desenhar(t) { tomadas(t, [
    [ini('p07s1'), u => { st.setCam(lerp(700, 760, u / 3), 700, 2.0); quartoC(st, t, { luz: 0.2, fora: 'chuva' }); st.mundo(c => { // tênis de corrida empoeirados + calendário pulando "amanhã"
      for (const s of [-1, 1]) { c.save(); c.translate(620 + s * 60, FL - 10); ellipse(c, 0, -20, 60, 26, '#c8ccd6', { lw: 5 }); rrect(c, -50, -50, 80, 34, 14, '#5a7ab0', { lw: 4 }); c.restore(); } c.save(); c.globalAlpha = 0.35; c.fillStyle = '#9aa0b0'; c.fillRect(540, FL - 70, 160, 60); c.restore();
      calendario(c, 900, 560, 0.9, 'SEG', (u * 0.9) % 1, 'SEG'); }); noite(st, 0.55); }],
    [a1 - 0.3, u => { st.setCam(960, 540, 1); const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#1a1e2c'], [1, '#2a2e3e']]); c.save(); c.translate(960, 560); c.scale(1.7, 1.7); rrect(c, -300, -160, 600, 320, 30, '#3a2e28', { lw: 8 }); rrect(c, -300, -160, 600, 120, 30, '#4a3a32', { lw: 6 }); const ab = ease(u, 0.3, 1); for (let k = 0; k < 3; k++) { c.save(); c.translate(-80 + k * 60, -60 - ab * 30); rrect(c, -40, -20, 80, 40, 4, '#7a8a7a', { lw: 3 }); c.restore(); } for (let k = 0; k < 3; k++) circle(c, 140 + k * 36, 100, 16, '#a89a6a', { lw: 3 }); c.restore(); noite(st, 0.4); }],
    [a2 - 0.3, u => { st.setCam(lerp(1300, 1400, u / 3), 440, 1.6); quartoC(st, t, { luz: 0.3, fora: 'chuva' }); st.mundo(c => { const x = lerp(1100, 1900, (u % 3) / 3); c.save(); c.translate(x, 260); c.scale(0.5, 0.5); poly(c, [[-80, 0], [80, -10], [100, 0], [80, 10]], '#d8dce6', { lw: 3 }); poly(c, [[-10, -4], [20, -60], [30, -4]], '#d8dce6', { lw: 3 }); c.restore();
      rrect(c, 1000, 500, 280, 440, 8, '#4a3a30', { lw: 6 }); c.save(); c.translate(1140, 470); rrect(c, -90, -80, 180, 90, 30, '#4a6a5a', { lw: 5 }); c.globalAlpha = 0.4; c.fillStyle = '#9aa0b0'; c.fillRect(-90, -84, 180, 20); c.restore(); }); noite(st, 0.55); }],
    [a3 - 0.3, u => { pose(P, 1180, FL - 90, t); P.maoD = canecaMao(); P.frente = [false, true]; P.ik(1, 40, -170); P.ik(-1, -40, -92); cansado(P, t); P.olhar = [0, 0.6]; P.palp = 0.45; const [hx, hy] = P.cabeca(); st.setCam(lerp(1300, hx, ease(u, 0, 3)), lerp(500, hy + 60, ease(u, 0, 3)), lerp(1.5, 2.3, ease(u, 0, 3)));
      quartoC(st, t, { luz: 0.08, fora: 'chuvaNoite' }); st.mundo(c => { c.save(); c.translate(1500, 690); c.scale(0.9, 0.9); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.35; ellipse(c, Math.cos(a) * 70, -30 + Math.sin(a) * 50 + 30, 14, 40, '#7a7a50', { lw: 3 }, a + Math.PI / 2 + 0.6); } rrect(c, -50, -10, 100, 60, 8, '#7a5a44', { lw: 4 }); c.restore(); cadeira(c, 1180, FL); sentado(c, P, FL - 230, FL, t); escrivaninha(c, 1180, FL + 120, t, { lamp: 1, tela: 1, nbx: 250 }); }); noite(st, 0.7); }],
  ]); } }; }),
  // 2.4 — a vida raramente fica tranquila: contas, avisos, responsabilidades
  cena('p08s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p08s1'), n = Math.floor(clamp(u * 1.4, 0, 14));
    pose(P, 960, 0, t); P.ik(1, 20, -230); P.ik(-1, -20, -232); P.frente = [true, true]; cansado(P, t); P.exp = 'fechado'; P.squash = Math.sin(t * 1.1) * 0.02;
    st.setCam(lerp(960, 960, 0), lerp(560, 600, ease(u, 0, 10)), lerp(1.2, 1.6, ease(u, 0, 12)));
    quartoC(st, t, { luz: 0.1, fora: 'chuvaNoite' }); st.mundo(c => { cadeira(c, 960, FL); sentado(c, P, FL - 230, FL, t); escrivaninha(c, 960, FL + 120, t, { lamp: 1, tela: 1, nbx: 260 });
      const r = rng(4); for (let i = 0; i < n; i++) { c.save(); c.translate(700 + r() * 520, FL - 190 - i * 9); c.rotate((r() - 0.5) * 0.4); rrect(c, -70, -10, 140, 18, 3, i % 3 ? '#e8e8ee' : '#e8d8d8', { lw: 3 }); c.restore(); }
      for (let i = 0; i < 4; i++) { const q = ((u * 0.5 + i / 4) % 1); c.save(); c.globalAlpha = Math.sin(q * Math.PI) * 0.9; rrect(c, 1380 + (i % 2) * 120, 520 - q * 200 - i * 40, 220, 60, 14, '#3a4258', { lw: 3 }); circle(c, 1410 + (i % 2) * 120, 550 - q * 200 - i * 40, 14, '#c84a4a', { stroke: null }); rrect(c, 1440 + (i % 2) * 120, 540 - q * 200 - i * 40, 130, 10, 4, '#9aa0b0', { stroke: null }); c.restore(); } });
    noite(st, 0.7); } }; }),
  // 2.5 — enquanto espera o momento perfeito, o tempo continua passando
  cena('p10s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p10s1'), ciclo = (Math.sin(u * 1.6) + 1) / 2;
    st.setCam(lerp(1200, 1300, ease(u, 0, 8)), 560, lerp(1.1, 1.3, ease(u, 0, 8)));
    quartoC(st, t, { luz: lerp(0.05, 0.75, ciclo), fora: ciclo > 0.5 ? 'chuva' : 'chuvaNoite' });
    st.mundo(c => { relogio(c, 860, 260, 70, u * 3.2, { tic: u * 120 }); calendario(c, 650, 480, 0.6, ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO'][Math.floor(u / 1.1) % 8], (u / 1.1) % 1, ['FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET'][Math.floor(u / 1.1) % 8]); cadeira(c, 1460, FL); pose(P, 1460, 0, t); P.ik(-1, -90, -140); P.ik(1, 90, -140); cansado(P, t); P.olhar = [-0.3, -0.4]; sentado(c, P, FL - 230, FL, t); });
    noite(st, lerp(0.8, 0.4, ciclo)); } }; }),
];

// ================= CAPÍTULO 3 =================
export const capitulo3 = () => [
  // 3.1 — quando somos crianças, os dias duram uma eternidade (a foto vira lembrança)
  cena('p11s1', st => { const P = theo(), K = theoCrianca(), A = [crianca(1), crianca(4)], m = tP('p11s1', 'parece') - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p11s1'), u => { st.setCam(960, lerp(620, 560, ease(u, 0, 4)), lerp(1.8, 3.0, ease(u, 1.5, m - ini('p11s1')))); quartoC(st, t, { luz: 0.15, fora: 'chuva' });
      st.mundo(c => { caixaLembrancas(c, 960, FL - 30, 1); foto(c, 960, 520, lerp(0.6, 0.9, ease(u, 1, 3)), t, { rot: -0.05, sepia: 0.5, brilho: ease(u, 2, 4) * 0.5 }); }); noite(st, 0.55); }],
    [m, u => { st.setCam(lerp(700, 1000, ease(u, 0, 6)), 700, 1.35); parque(st, t * 0.6, { fase: 'tarde', folhas: 0.6 });
      st.mundo(c => { const x = lerp(400, 1300, (u * 0.12) % 1); pose(K, x, 1060, t * 0.6); anda(K, t * 0.6, 10, 28); K.exp = 'feliz'; K.boca = 'aberta'; K.olhar = [1, -0.3]; K.vento = 1; K.draw(c, t * 0.6); A.forEach((Q, i) => { pose(Q, x - 220 - i * 180, 1070 + i * 10, t * 0.6, i); anda(Q, t * 0.6 + i, 10, 28); ri(Q, t * 0.6, i); Q.draw(c, t * 0.6); });
        c.save(); const px = x + 260, py = 380 + Math.sin(t * 0.8) * 30; poly(c, [[px, py - 60], [px + 44, py], [px, py + 70], [px - 44, py]], '#d8604a', { lw: 4 }); line(c, [[px, py], [x + 40, 870]], 'rgba(255,255,255,0.6)', 2); c.restore(); });
      lembranca(st, 0.9); particulas(st.c, t, 0.5, '#fff0d0'); }],
  ]); } }; }),
  // 3.2 — a tarde na rua, as férias, os aniversários, as pequenas descobertas
  cena('p12s1', st => { const K = theoCrianca(), A = [crianca(2), crianca(5), crianca(6)], [f0] = S('p12s2'), tAn = tP('p12s2', 'aniversários'), tDe = tP('p12s2', 'cada'); return { desenhar(t) { tomadas(t, [
    [ini('p12s1'), u => { const x = lerp(-100, 1900, u / 4.5); st.setCam(x, 640, 1.3); ruaCidade(st, t, { fase: 'tarde' }); st.mundo(c => { pose(K, x, 990, t); anda(K, t, 11, 30); K.exp = 'feliz'; K.boca = 'aberta'; K.ik(1, 160, -340); K.maoD = (cc) => line(cc, [[0, 0], [10, -110]], '#8a5a3a', 8); K.olhar = [1, -0.4]; K.draw(c, t); A.forEach((Q, i) => { pose(Q, x - 200 - i * 170, 1000, t, i); anda(Q, t + i, 11, 30); ri(Q, t, i); Q.draw(c, t); }); }); lembranca(st, 0.8); }],
    [f0 - 0.3, u => { st.setCam(980, 560, 1.7); quartoC(st, t, { luz: 0.9, fora: 'dia' }); st.mundo(c => { calendario(c, 760, 430, 0.9, 'JUL', 0, ''); for (let k = 0; k < Math.min(8, Math.floor(u * 3)); k++) { const i = k % 7, j = Math.floor(k / 7); line(c, [[760 - 83 + i * 23.4, 430 - 55 + j * 29], [760 - 66 + i * 23.4, 430 - 38 + j * 29]], '#c84a4a', 4); } pose(K, 1250, FL, t); baixo(K); K.olhar = [1, -0.6]; K.exp = 'normal'; K.boca = 'reta'; K.headY = Math.sin(t * 1.5) * 4; K.draw(c, t); }); lembranca(st, 0.8); }],
    [tAn - 0.3, u => { st.setCam(960, 640, 1.6); const c = st.c; quartoC(st, t, { luz: 0.4, fora: 'noite' }); st.mundo(cc => { A.forEach((Q, i) => { pose(Q, 640 + i * 300 - (i === 1 ? 0 : 0), FL, t, i); Q.ik(-1, -60 + Math.sin(t * 9 + i) * 30, -260); Q.ik(1, 60 - Math.sin(t * 9 + i) * 30, -260); ri(Q, t, i); Q.draw(cc, t); }); pose(K, 960, FL + 40, t); baixo(K); K.exp = 'feliz'; K.boca = 'aberta'; K.draw(cc, t); rrect(cc, 820, FL - 40, 280, 40, 8, '#c89a5a', { lw: 5 }); rrect(cc, 870, FL - 120, 180, 84, 14, '#e88aa8', { lw: 5 }); for (let k = 0; k < 5; k++) { line(cc, [[890 + k * 35, FL - 120], [890 + k * 35, FL - 156]], '#f2efe6', 6); ellipse(cc, 890 + k * 35, FL - 166, 6, 10, '#ffb030', { stroke: null }); glow(cc, 890 + k * 35, FL - 166, 40, '#ffb030', 0.6); } }); lembranca(st, 0.85); }],
    [tDe - 0.3, u => { pose(K, 960, FL, t); K.ik(1, 30, -230); K.ik(-1, -40, -200); K.frente = [true, true]; K.exp = 'normal'; K.olhoTam = 1.25; K.boca = 'o'; K.olhar = [0.2, 0.8]; const [hx, hy] = K.cabeca(); st.setCam(hx, hy + 80, 3.0); parque(st, t, { fase: 'dia', folhas: 0 }); st.mundo(c => { K.draw(c, t); const [mx, my] = K.mao(1); c.save(); c.translate(mx, my - 20); c.scale(0.45, 0.45); ICONES.joaninha(c); c.restore(); sparkle(c, mx + 20, my - 50, 10, '#fff2c0', Math.abs(Math.sin(t * 3))); }); lembranca(st, 0.8); }],
  ]); } }; }),
  // 3.3 — quando crescemos tudo acelera: janeiro vira março, março vira julho...
  cena('p13s1', st => { const P = theo(), K = theoCrianca(), tJ = S('p14s1')[0], tM = S('p14s2')[0], tA = S('p14s3')[0]; return { desenhar(t) { tomadas(t, [
    [ini('p13s1'), u => { const x = lerp(-100, 1800, u / 5), cresce = ease(u, 1.2, 3.2); st.setCam(x, 640, 1.3); ruaCidade(st, t, { fase: cresce > 0.5 ? 'chuva' : 'tarde' }); st.mundo(c => { if (cresce < 1) { c.save(); c.globalAlpha = 1 - cresce; pose(K, x, 990, t); anda(K, t, 11, 30); K.exp = 'feliz'; K.boca = 'sorriso'; K.draw(c, t); c.restore(); } if (cresce > 0) { c.save(); c.globalAlpha = cresce; pose(P, x, 990, t); anda(P, t, 6, 18); cansado(P, t); P.draw(c, t); c.restore(); } for (let i = 0; i < 6; i++) { const xx = x + ((i * 400 - t * 900) % 2400) + 1200, Q = figurante(i + 1); pose(Q, xx, 1000, t, i); anda(Q, t, 12); c.save(); c.filter = 'blur(3px) brightness(0.6)'; c.globalAlpha = cresce; Q.draw(c, t); c.restore(); } }); lembranca(st, 1 - cresce); noite(st, cresce * 0.6); }],
    [tJ - 0.3, u => { const meses = ['JAN', 'MAR', 'JUL', 'DEZ'], i = t < tM - 0.2 ? 0 : t < tA - 0.2 ? 1 : t < tA + 1.6 ? 2 : 3, prox = meses[Math.min(3, i + 1)], vira = i === 0 ? ease(t, tM - 0.7, tM - 0.2) : i === 1 ? ease(t, tA - 0.7, tA - 0.2) : i === 2 ? ease(t, tA + 1.1, tA + 1.6) : 0; st.setCam(lerp(1180, 1240, ease(u, 0, 6)), 520, 1.35);
      quartoC(st, t, { luz: [0.3, 0.6, 0.9, 0.15][i], fora: ['chuva', 'dia', 'dia', 'chuvaNoite'][i] }); st.mundo(c => { calendario(c, 900, 420, 1.0, meses[i], vira, prox); pose(P, 1400, FL, t); baixo(P); cansado(P, t); P.olhar = [-1, -0.3]; P.draw(c, t); }); noite(st, 0.55); }],
  ]); } }; }),
  // 3.4 — a explicação: na infância, tudo é novo; o cérebro guarda muitas memórias
  cena('p15s1', st => { const K = theoCrianca(), m = S('p16s2')[0] - 0.3; const icons = ['bike', 'praia', 'bolo', 'pipa', 'joaninha', 'neve'], cores = ['#f0a060', '#60b0e0', '#e88aa8', '#d8604a', '#d8302a', '#c8e0ff']; return { desenhar(t) { tomadas(t, [
    [ini('p15s1'), u => { st.setCam(960, 560, lerp(1.0, 1.1, ease(u, 0, 8))); const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#1a1e30'], [1, '#2a3048']]);
      pose(K, 960, 1180, t); K.s = 1.6; baixo(K); K.exp = 'feliz'; K.boca = 'sorriso'; K.olhar = [Math.sin(t) * 0.6, -0.6]; silhueta(c, () => K.draw(c, t), 'brightness(0.35) saturate(0.4)');
      const [hx, hy] = K.cabeca(); glow(c, hx, hy - 20, 260, '#ffe0a0', 0.35);
      icons.forEach((ic, i) => { const q = clamp((u - 1 - i * 0.9) / 2.5), a = (i / icons.length) * Math.PI * 2 + t * 0.2, R = lerp(560, 160, easeOut(q)), x = hx + Math.cos(a) * R * 1.3, y = hy - 20 + Math.sin(a) * R * 0.7; orbe(c, x, y, 60, cores[i], clamp((u - 1 - i * 0.9) * 2), ICONES[ic], t); }); particulas(c, t, 0.4, '#fff0d0'); }],
    [m, u => { pose(K, 900, FL, t); K.ik(1, 30, -230); K.olhar = [0.6, -0.9]; K.exp = 'normal'; K.olhoTam = 1.2; K.boca = 'o'; const [hx, hy] = K.cabeca(); st.setCam(lerp(hx, hx + 200, ease(u, 0, 7)), lerp(hy + 40, hy - 120, ease(u, 0, 7)), 2.0);
      parque(st, t, { fase: 'dia', folhas: 0.4 }); st.mundo(c => { K.draw(c, t); for (let i = 0; i < 3; i++) { const x = hx + 260 + i * 220, y = hy - 300 - i * 30; cloud(c, x + Math.sin(t * 0.4 + i) * 20, y, 80, '#ffffff', { seed: i + 40, stroke: '#9aa0b0', lw: 3 }); } c.save(); c.translate(hx + 480, hy - 320); c.scale(0.8, 0.8); ellipse(c, 0, 0, 60, 30, 'rgba(255,255,255,0.5)', { stroke: null }); c.restore(); sparkle(c, hx + 300, hy - 340, 14, '#fff2c0', 0.8); }); lembranca(st, 0.7); }],
  ]); } }; }),
  // 3.5 — na vida adulta, os dias se parecem: o mesmo quadro repetido
  cena('p17s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p17s1'), c = st.c; st.setCam(960, 540, 1); c.fillStyle = '#0c0e16'; c.fillRect(0, 0, W, H);
    const dest = Math.floor(clamp((t - S('p17s2')[0]) / 0.9, -1, 5));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const k = j * 3 + i, x = 40 + i * 627, y = 40 + j * 510; c.save(); c.beginPath(); c.roundRect(x, y, 600, 480, 14); c.clip();
      c.translate(x + 300, y + 240); c.scale(0.42, 0.42); c.translate(-960, -620); vgrad(c, -400, -200, 2800, 1600, [[0, '#2a2e3e'], [1, '#3a3e50']]); mesaPC(c, 960, FL + 60, t, 1); pose(P, 960, FL + 170, t + k * 0.01); P.semPernas = true; P.ik(1, 50, -150 + Math.sin(t * 9) * 6); P.ik(-1, -50, -150 + Math.cos(t * 9) * 6); cansado(P, t); P.olhar = [0, -0.4]; c.save(); c.translate(0, 0); c.restore(); P.draw(c, t); relogio(c, 1400, 200, 80, 9 + k * 0.6 + u * 0.1, { tic: u * 10 }); c.restore();
      c.save(); c.globalAlpha = k === dest ? 0 : 0.35; c.fillStyle = '#0c0e16'; c.fillRect(x, y, 600, 480); c.restore(); rrect(c, x, y, 600, 480, 14, null, { stroke: k === dest ? '#c8d0e8' : '#3a3e50', lw: 5 }); }
    noite(st, 0.5); } }; }),
  // 3.6 — as experiências se misturam: muitos dias, poucas lembranças marcantes
  cena('p18s1', st => { const P = theo(), m = S('p19s1')[0] - 0.3; return { desenhar(t) { const u = t - ini('p18s1'), c = st.c; st.setCam(960, 540, 1); vgrad(c, 0, 0, W, H, [[0, '#14182a'], [1, '#22283c']]);
    pose(P, 960, 1240, t); P.s = 1.5; baixo(P); cansado(P, t); P.olhar = [0, -0.7]; silhueta(c, () => P.draw(c, t), 'brightness(0.3) saturate(0.3)');
    const r = rng(6), junta = ease(u, 2, m - ini('p18s1') + 1.5); for (let i = 0; i < 34; i++) { const a = r() * Math.PI * 2, R = 260 + r() * 300, x0 = 960 + Math.cos(a + t * 0.05) * R * 1.4, y0 = 380 + Math.sin(a + t * 0.05) * R * 0.5, x = lerp(x0, 960 + Math.sin(i) * 40, junta), y = lerp(y0, 330 + Math.cos(i) * 30, junta); orbe(c, x, y, 30 + r() * 14, '#7a8098', 0.75, null, t); }
    if (t > m) { const q = ease(t, m, m + 2); orbe(c, 640, 300, 56, '#f0a060', q, ICONES.bike, t); orbe(c, 1290, 360, 52, '#60b0e0', q * 0.9, ICONES.praia, t); orbe(c, 1100, 180, 44, '#e88aa8', q * 0.8, ICONES.bolo, t); }
    noite(st, 0.4); } }; }),
  // 3.7 — isso pode ser assustador: versões de nós que ficam para trás na neblina
  cena('p20s1', st => { const P = theo(), K = theoCrianca(), T = theoAdolescente(), J = theo(); return { desenhar(t) { const u = t - ini('p20s1'), x = lerp(500, 1900, u / 16);
    st.setCam(x - 200, 640, 1.25); estradaNeblina(st, t);
    st.mundo(c => { [[K, 300], [T, 700], [J, 1100]].forEach(([Q, qx], i) => { pose(Q, qx, 990, t, i); baixo(Q); Q.olhar = [1, 0]; Q.boca = i === 0 ? 'sorriso' : 'reta'; if (i === 2) { Q.palp = 0.1; Q.exp = 'normal'; } const a = clamp(1 - Math.max(0, x - qx - 300) / 900) * 0.75; c.save(); c.globalAlpha = a; c.filter = 'saturate(0.3) brightness(0.9)'; Q.draw(c, t); c.restore(); });
      pose(P, x, 990, t); anda(P, t, 4.2, 14); cansado(P, t); P.olhar = [1, 0.4]; if (u > 6 && u < 9) P.olhar = [-1, 0.2]; P.draw(c, t); neblina(c, t, 0.8, 760); });
    noite(st, 0.5); } }; }),
  // 3.8 — a criança, o adolescente, a pessoa cheia de planos... e ele, sozinho
  cena('p22s1', st => { const P = theo(), K = theoCrianca(), T = theoAdolescente(), J = theo(), [b0] = S('p22s2'), [c0] = S('p22s3'), tFim = S('p22s3')[1] - 1.0; return { desenhar(t) { tomadas(t, [
    [ini('p22s1'), u => { st.setCam(lerp(800, 1000, ease(u, 0, 5)), 720, 1.4); parque(st, t * 0.7, { fase: 'tarde', folhas: 0.5 }); st.mundo(c => { pose(K, lerp(600, 1300, (u * 0.15) % 1), 1060, t * 0.7); anda(K, t * 0.7, 10, 28); K.exp = 'feliz'; K.boca = 'aberta'; K.ik(1, 140, -360); K.draw(c, t * 0.7); }); lembranca(st, 0.85); }],
    [b0 - 0.3, u => { pose(T, 1300, FL, t); T.ik(-1, -58, -86); T.ik(1, 40, -230); T.frente = [false, true]; T.olhar = [-0.5, -0.6]; T.exp = 'normal'; T.boca = 'sorriso'; st.setCam(1150, 520, 1.5); quartoC(st, t, { luz: 0.6, fora: 'por' }); st.mundo(c => { T.draw(c, t); const [hx, hy] = T.cabeca(); pensamento(c, hx - 330, hy - 200, 210, ease(u, 0.4, 1.2), cc => { rrect(cc, -110, -10, 90, 70, 4, '#f0d890', { lw: 3 }); poly(cc, [[-120, -10], [-65, -60], [-10, -10]], '#c8584a', { lw: 3 }); ellipse(cc, 60, 20, 30, 40, '#8a5a3a', { lw: 3 }); rrect(cc, 54, -70, 12, 70, 3, '#6a4a2a', { lw: 2 }); poly(cc, [[-20, -70], [20, -80], [26, -74]], '#d8dce6', { lw: 2 }); }); }); lembranca(st, 0.6); }],
    [c0 - 0.3, u => { pose(J, 1300, FL, t); J.ik(-1, -200, -330); J.ik(1, 58, -86); J.olhar = [-1, -0.3]; J.exp = 'normal'; J.boca = 'sorriso'; J.palp = 0; st.setCam(lerp(900, 1050, ease(u, 0, 4)), 460, 1.4); quartoC(st, t, { luz: 0.55, fora: 'dia' }); st.mundo(c => { quadroPlanos(c, 730, 400, t, 0); J.draw(c, t); }); lembranca(st, 0.45); }],
    [tFim, u => { const k = ease(u, 0, 3); st.setCam(lerp(960, 960, k), lerp(600, 640, k), lerp(1.6, 1.15, k)); quartoNoite(st, t, { relogioH: 3.4 }); st.mundo(c => { cama(c, 960); c.save(); c.globalAlpha = (1 - k) * 0.6; pose(J, 960, FL, t); baixo(J); J.boca = 'sorriso'; J.draw(c, t); c.restore(); theoCama(c, P, t, 960, { olhar: [0, 0.5], palp: 0.4 }); }); noite(st, 0.8); janelaChuvaFrente(st.c, t, 0.3, { moldura: false }); }],
  ]); } }; }),
];
