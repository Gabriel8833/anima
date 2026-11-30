// Capítulos 4–5: a comparação com os outros, a sensação de estar ficando para trás
import { lerp, clamp, sstep, win, rng, mix, easeOut, TAU } from '../../../motor/base.js';
import { glow, circle, line, rrect, ellipse, sparkle, shape, poly, cloud, vgrad } from '../../../motor/desenho.js';
import { theo, figurante, celular2 } from '../../../personagens/elenco.js';
import { FL, quartoC, cama, parque, ruaCidade, feed, coracao } from '../../../cenarios/sozinho.js';
import { post } from '../../../cenarios/infancia.js';
import { W, H, chuvaAr, neblina, relogio, estacao, corredorPortas, palco, cortinas, escadaria, degrau, noite, lembranca, particulas } from '../../../cenarios/desperdicio.js';
import { S, tP, ini, pose, baixo, anda, fala, ri, cansado, sentado, silhueta, tomadas, ease, mov, metade, divisoria, topo, cena } from './comum.js';
import { quartoNoite, theoCama } from './cenasA.js';

// ícones simples
export const IC = {
  trofeu: c => { rrect(c, -30, -40, 60, 50, 10, '#e8c040', { lw: 4 }); shape(c, cc => cc.arc(-30, -20, 16, Math.PI / 2, Math.PI * 1.5), null, { lw: 4 }); shape(c, cc => cc.arc(30, -20, 16, -Math.PI / 2, Math.PI / 2), null, { lw: 4 }); rrect(c, -8, 10, 16, 20, 3, '#c8a030', { lw: 3 }); rrect(c, -26, 28, 52, 12, 4, '#8a6a30', { lw: 3 }); },
  coracao: c => coracao(c, 0, 0, 0.9, '#d8506a'),
  dinheiro: c => { ellipse(c, 0, 8, 34, 32, '#8ab06a', { lw: 4 }); rrect(c, -12, -34, 24, 14, 4, '#6a8a4a', { lw: 3 }); c.font = '900 34px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2b1f2a'; c.fillText('$', 0, 10); },
  casa: c => { rrect(c, -30, -6, 60, 44, 4, '#e0c890', { lw: 4 }); poly(c, [[-40, -4], [0, -40], [40, -4]], '#c85a4a', { lw: 4 }); rrect(c, -8, 14, 16, 24, 2, '#7a4a2a', { stroke: null }); },
  pergunta: c => { c.font = '900 70px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#2b1f2a'; c.strokeText('?', 0, 4); c.fillStyle = '#c8d0e8'; c.fillText('?', 0, 4); },
  haltere: c => { line(c, [[-34, 0], [34, 0]], '#8a8e9a', 8); for (const s of [-1, 1]) rrect(c, s * 34 - 8, -22, 16, 44, 4, '#4a4e5a', { lw: 3 }); },
  medalha: c => { poly(c, [[-14, -40], [0, -10], [14, -40]], '#4a6ad0', { lw: 3 }); circle(c, 0, 10, 24, '#e8c040', { lw: 4 }); },
};
function icone(c, nome, x, y, s = 1, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 56, 'rgba(30,34,50,0.75)', { stroke: '#8a92b0', lw: 3 }); IC[nome](c); c.restore(); }
function guardaChuva(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-150, 0); cc.quadraticCurveTo(0, -150, 150, 0); for (let k = 3; k >= -3; k--) cc.quadraticCurveTo(k * 50 + 25, -18, k * 50, 0); cc.closePath(); }, '#5a3a5a', { lw: 5 }); line(c, [[0, -70], [0, 150]], '#2b1f2a', 5); c.restore(); }

// ================= CAPÍTULO 4 =================
export const capitulo4 = () => [
  // 4.1 — começamos a olhar a vida dos outros: o celular acende no escuro
  cena('p23s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p23s1'), pega = ease(u, 1.2, 2.2);
    pose(P, 960, FL - 60, t); P.ik(-1, -100, -140); P.ik(1, lerp(100, 40, pega), lerp(-140, -150, pega)); if (pega > 0.5) { P.maoD = celular2(1); P.frente = [false, true]; } cansado(P, t); P.olhar = pega > 0.5 ? [0.1, 0.8] : [0.6, 0.4];
    const [hx, hy] = P.cabeca(); st.setCam(lerp(960, hx, ease(u, 0, 4)), lerp(560, hy + 80, ease(u, 0, 4)), lerp(1.3, 2.4, ease(u, 0, 4.5)));
    quartoNoite(st, t, { relogioH: 1.3 }); st.mundo(c => { cama(c, 960); sentado(c, P, FL - 200, FL, t); if (pega > 0.5) glow(c, hx + 20, hy + 90, 300, '#8ab8ff', 0.5 * pega); }); noite(st, 0.85); } }; }),
  // 4.2 — viajando, comprando uma casa, um relacionamento, um emprego, um sonho
  cena('p24s1', st => { const ps = [{ tipo: 'viagem', nome: 'bia.mar', texto: '', curtidas: 1284 }, { tipo: 'casa', nome: 'leo_r', texto: '', curtidas: 932 }, { tipo: 'formatura', nome: 'duda', texto: '', curtidas: 2210 }, { tipo: 'carro', nome: 'gui.s', texto: '', curtidas: 1567 }, { tipo: 'moto', nome: 'mel', texto: '', curtidas: 760 }];
    const marcas = ['viajando', 'casa', 'relacionamento', 'emprego', 'sonho'].map(w => tP('p24s1', w)); return { desenhar(t) { const c = st.c; st.setCam(960, 540, 1);
    vgrad(c, 0, 0, W, H, [[0, '#0a0c16'], [1, '#141828']]); let rol = 0; marcas.forEach((m, i) => { rol = lerp(rol, i * 500, ease(t, m - 0.4, m + 0.3)); });
    c.save(); feed(c, 960, 540, 1.12, t, rol, ps, post); c.restore();
    if (t > marcas[2] - 0.2 && t < marcas[3]) { for (let i = 0; i < 6; i++) { const q = ((t * 0.6 + i / 6) % 1); coracao(c, 1260 + Math.sin(i * 2 + t) * 40, 900 - q * 600, 0.5, '#d8506a', Math.sin(q * Math.PI)); } }
    ellipse(c, 1180, 1000 - Math.abs(Math.sin(t * 1.8)) * 50, 70, 110, '#d6ab88', { lw: 6 }, -0.4); glow(c, 960, 540, 700, '#6a8ad8', 0.15); noite(st, 0.25); } }; }),
  // 4.3 — começamos a comparar: todo mundo sobe a escada, menos nós
  cena('p25s1', st => { const P = theo(), G = [1, 2, 3, 4, 5, 6].map(figurante); return { desenhar(t) { const u = t - ini('p25s1');
    st.setCam(lerp(900, 1050, ease(u, 0, 9)), lerp(640, 560, ease(u, 0, 9)), lerp(1.0, 1.1, ease(u, 0, 9))); escadaria(st, t);
    st.mundo(c => { G.forEach((Q, i) => { const f = ((u * 0.9 + i * 2.2) % 13), k = Math.floor(f), fr = f - k, [x0, y0] = degrau(k), [x1, y1] = degrau(k + 1), x = lerp(x0, x1, fr), y = lerp(y0, y1, fr) - Math.sin(fr * Math.PI) * 20; pose(Q, x, y, t, i); anda(Q, t + i, 8); Q.olhar = [1, -0.3]; Q.boca = 'sorriso'; c.save(); c.filter = 'saturate(0.5) brightness(0.8)'; Q.draw(c, t); c.restore(); });
      pose(P, 240, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); cansado(P, t); P.olhar = [0.8, -0.6]; sentado(c, P, FL - 90, FL + 60, t); neblina(c, t, 0.5, 700); });
    noite(st, 0.6); } }; }),
  // 4.4 — alguém da nossa idade já conquistou... outra pessoa encontrou o amor
  cena('p27s1', st => { const P = theo(), A = figurante(2), B1 = figurante(1), B2 = figurante(4), m = S('p27s2')[0] - 0.3; return { desenhar(t) { tomadas(t, [
    [ini('p27s1'), u => {
      metade(st, -1, 980, 640, 1.5, () => { quartoC(st, t, { luz: 0.9, fora: 'dia' }); st.mundo(c => { pose(A, 980, FL, t, 2); A.ik(-1, -58, -86); A.ik(1, 130, -380 + Math.sin(t * 6) * 10); A.maoD = cc => { circle(cc, 0, -10, 12, '#e8c040', { lw: 3 }); line(cc, [[0, 0], [0, 30]], '#e8c040', 5); }; A.exp = 'feliz'; A.boca = 'aberta'; A.draw(c, t); for (let i = 0; i < 6; i++) sparkle(c, 980 + Math.cos(t + i) * 200, 520 + Math.sin(t * 1.3 + i) * 140, 14, '#fff2b0', 0.7); }); lembranca(st, 0.2); });
      metade(st, 1, 960, 620, 1.6, () => { quartoNoite(st, t, { relogioH: 1.5 }); st.mundo(c => { cama(c, 960); theoCama(c, P, t, 960, { olhar: [-0.6, 0.3] }); }); noite(st, 0.85); });
      divisoria(st.c, 0.8); }],
    [m, u => { const x = lerp(1150, 80, u / (ini('p28s1') - m)); st.setCam(lerp(1100, 900, ease(u, 0, 8)), 620, 1.3); ruaCidade(st, t, { fase: 'chuva' });
      st.mundo(c => { [[B1, -70], [B2, 70]].forEach(([Q, d], i) => { pose(Q, x + d, 1000, t, i); anda(Q, t + i, 5); Q.olhar = [i ? -1 : 1, 0]; Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.draw(c, t); }); guardaChuva(c, x, 600, 1.1); coracao(c, x, 520 + Math.sin(t * 2) * 10, 0.4, '#d8506a', 0.8);
        pose(P, 1480, 1060, t); P.s = 1.1; baixo(P); cansado(P, t); P.olhar = [-0.7, 0.6]; P.palp = 0.45; P.draw(c, t); });
      chuvaAr(st.c, t, 0.9); noite(st, 0.6); }],
  ]); } }; }),
  // 4.5 — bastidores × melhores momentos: o palco e o que existe atrás dele
  cena('p28s1', st => { const A = figurante(3), P = theo(), tB = tP('p29s1', 'bastidores') - 0.2; return { desenhar(t) { const u = t - ini('p28s1'), abre = ease(t, tB, tB + 2.2);
    st.setCam(lerp(960, 960, abre), lerp(520, 560, abre), lerp(1.4, 1.0, abre)); palco(st, t, abre);
    st.mundo(c => { // atrás do palco: a mesma pessoa, cansada; e ele, sozinho
      pose(A, 960, 900, t, 3); A.ik(-1, -58, -86); A.ik(1, 120, -300); if (abre < 0.5) { A.exp = 'feliz'; A.boca = 'sorriso'; A.olhar = [0, 0]; } else { A.ik(1, 58, -86); A.exp = 'fechado'; A.boca = 'reta'; A.squash = -0.03; }
      if (abre > 0.3) { c.save(); c.globalAlpha = abre; pose(P, 1420, 0, t); P.ik(-1, -100, -140); P.ik(1, 100, -140); cansado(P, t); P.olhar = [-0.8, 0.3]; sentado(c, P, 760, 900, t); for (let k = 0; k < 4; k++) rrect(c, 420 + k * 60, 860 - k * 8, 130, 18, 3, '#d8d8e0', { lw: 3 }); c.restore(); }
      A.draw(c, t);
      cortinas(c, 1 - abre * 0.1, t); c.save(); c.globalAlpha = abre; c.fillStyle = 'rgba(10,10,20,0.35)'; c.fillRect(-200, -200, 2400, 1300); c.restore(); });
    if (abre < 0.4 && (u % 2.4) < 0.15) st.overlay('#ffffff', 0.5); noite(st, 0.4 + abre * 0.4); } }; }),
  // 4.6 — o que não aparece nas fotos: noites difíceis, inseguranças, contas, dúvidas, problemas
  cena('p30s1', st => { const Q = [1, 2, 3, 5, 6].map(figurante), marcas = ['noites', 'inseguranças', 'contas', 'dúvidas', 'problemas'].map(w => tP('p30s1', w)); return { desenhar(t) { const c = st.c; st.setCam(960, 540, 1); vgrad(c, 0, 0, W, H, [[0, '#10121e'], [1, '#1e2234']]);
    line(c, [[0, 160], [W, 200]], '#6a6e80', 3);
    marcas.forEach((m, i) => { const x = 220 + i * 370, y = 190 + i * 8 + Math.sin(t + i) * 6, vira = ease(t, m - 0.3, m + 0.5), sx = Math.cos(vira * Math.PI); c.save(); c.translate(x, y); line(c, [[0, -30], [0, 30]], '#8a8e9a', 3); c.translate(0, 30); c.scale(Math.abs(sx), 1); rrect(c, -150, 0, 300, 340, 6, '#e8e6e0', { lw: 4 }); c.save(); c.beginPath(); c.rect(-130, 20, 260, 240); c.clip();
      if (sx > 0) { vgrad(c, -130, 20, 260, 240, [[0, ['#8ad0f0', '#f0c890', '#f0a0b0', '#a0e0b0', '#c8b0f0'][i]], [1, '#f8f0e0']]); pose(Q[i], 0, 260, t, i); Q[i].s = 0.6; baixo(Q[i]); Q[i].exp = 'feliz'; Q[i].boca = 'sorriso'; Q[i].ik(1, 120, -300); Q[i].draw(c, t); }
      else { c.scale(-1, 1); vgrad(c, -130, 20, 260, 240, [[0, '#1a1e2e'], [1, '#2a2e40']]); pose(Q[i], 0, 260, t, i); Q[i].s = 0.6; baixo(Q[i]); Q[i].exp = 'preocupado'; Q[i].boca = 'reta'; Q[i].palp = 0.4;
        if (i === 0) { Q[i].maoD = celular2(1); Q[i].frente = [false, true]; Q[i].ik(1, 40, -170); circle(c, 90, 60, 22, '#e8e4d0', { stroke: null }); }
        if (i === 1) { Q[i].olhar = [0, 0.6]; }
        if (i === 2) { for (let k = 0; k < 5; k++) { rrect(c, 40 + (k % 2) * 10, 220 - k * 14, 80, 12, 2, '#e8e0e0', { lw: 2 }); } circle(c, 100, 150, 14, '#c84a4a', { stroke: null }); }
        Q[i].draw(c, t); if (i === 3) { c.font = '900 50px Inter, sans-serif'; c.fillStyle = '#c8d0e8'; c.fillText('?', 60, 90); c.fillText('?', -90, 120); } if (i === 4) cloud(c, 0, 60, 60, '#5a6070', { seed: 2 }); }
      c.restore(); c.restore(); });
    noite(st, 0.35); } }; }),
];

// ================= CAPÍTULO 5 =================
export const capitulo5 = () => [
  // 5.1 — continuamos nos cobrando: sucesso, a pessoa certa, dinheiro, futuro, quem somos
  cena('p31s1', st => { const P = theo(), G = [1, 2, 3, 4, 5, 6, 1, 3].map(figurante), marcas = ['sucesso', 'pessoa certa', 'dinheiro', 'futuro', 'quem'].map(w => tP('p32s1', w)), nomes = ['trofeu', 'coracao', 'dinheiro', 'casa', 'pergunta']; return { desenhar(t) { const u = t - ini('p31s1'), x = mov(u, 0, 5, 300, 960);
    st.setCam(lerp(700, 960, ease(u, 0, 5)), lerp(640, 560, ease(u, 3, 9)), lerp(1.2, 1.5, ease(u, 3, 10))); estacao(st, t);
    st.mundo(c => { G.forEach((Q, i) => { const sp = (i % 2 ? 1 : -1) * (520 + i * 40), xx = ((t * sp + i * 600) % 3600 + 3600) % 3600 - 900; pose(Q, xx, 960 + (i % 3) * 40, t, i); anda(Q, t * 1.6 + i, 9); Q.olhar = [sp > 0 ? 1 : -1, 0]; c.save(); c.filter = 'blur(2px) saturate(0.4) brightness(0.6)'; Q.draw(c, t); c.restore(); });
      pose(P, x, 980, t); if (u < 5) anda(P, t, 4.5, 14); else baixo(P); cansado(P, t); P.olhar = [0, 0.3]; P.draw(c, t); const [hx, hy] = P.cabeca();
      marcas.forEach((m, i) => { const a = ease(t, m - 0.2, m + 0.4), an = -Math.PI / 2 + (i - 2) * 0.62 + Math.sin(t * 0.6 + i) * 0.05; icone(c, nomes[i], hx + Math.cos(an) * 230, hy - 30 + Math.sin(an) * 170, 0.75, a); }); });
    noite(st, 0.6); } }; }),
  // 5.2 — um relógio invisível dizendo que estamos atrasados... atrasados em relação a quê?
  cena('p33s1', st => { const P = theo(), G = [1, 2, 3, 4, 5, 6].map(figurante), tQ = S('p34s1')[0]; return { desenhar(t) { const u = t - ini('p33s1'), apar = ease(u, 0.5, 2.5) * (1 - 0.7 * ease(t, tQ + 1.2, tQ + 3));
    st.setCam(960, lerp(560, 460, ease(u, 0, 6)), lerp(1.2, 0.95, ease(u, 0, 6))); estacao(st, t);
    st.camada(0.6, c => { c.save(); c.globalAlpha = 0.55 * apar; const gl = t > tQ ? Math.sin(t * 40) * 6 * (1 - ease(t, tQ, tQ + 2)) : 0; relogio(c, 960 + gl, 200, 260, u * 0.9, { cor: '#3a4058', tic: u * 30 }); c.restore(); });
    st.mundo(c => { G.forEach((Q, i) => { const sp = (i % 2 ? 1 : -1) * (600 + i * 50), xx = ((t * sp + i * 600) % 3600 + 3600) % 3600 - 900; pose(Q, xx, 960 + (i % 3) * 40, t, i); anda(Q, t * 1.8 + i, 10); c.save(); c.filter = 'blur(2px) saturate(0.4) brightness(0.6)'; Q.draw(c, t); c.restore(); });
      pose(P, 960, 980, t); baixo(P); cansado(P, t); P.olhar = [0, -1]; P.headY = -6; if (t > tQ) { P.headTilt = 0.12 * ease(t, tQ, tQ + 0.8); P.olhar = [0.2, -0.6]; } P.draw(c, t); });
    noite(st, 0.6); } }; }),
  // 5.3 — quem decidiu? quem estabeleceu a ordem correta? — portas: todos atravessam, ele hesita
  cena('p35s1', st => { const P = theo(), G = [1, 2, 3, 4, 5].map(figurante); return { desenhar(t) { const u = t - ini('p35s1'), ab = [0, 0, 0, 0, 0, 0, 0];
    G.forEach((Q, i) => { const t0 = 0.6 + i * 2.0; ab[[0, 2, 4, 5, 1][i]] = win(u, t0 + 0.8, t0 + 1.2, t0 + 1.8, t0 + 2.2); });
    st.setCam(lerp(900, 1100, ease(u, 0, 10)), 600, lerp(1.0, 1.2, ease(u, 0, 10))); corredorPortas(st, t, ab);
    st.mundo(c => { G.forEach((Q, i) => { const t0 = 0.6 + i * 2.0, porta = [0, 2, 4, 5, 1][i], px = -60 + porta * 340 + 100, q = clamp((u - t0) / 1.6); if (q <= 0 || q >= 1) return; pose(Q, lerp(px - 500, px, Math.min(1, q * 1.3)), FL + 20, t, i); anda(Q, t, 8); Q.alpha = 1 - ease(q, 0.8, 1); Q.olhar = [1, 0]; c.save(); c.filter = 'saturate(0.4) brightness(0.75)'; Q.draw(c, t); c.restore(); });
      pose(P, -60 + 3 * 340 + 100, FL + 20, t); baixo(P); cansado(P, t); P.olhar = [0, -0.2]; const mao = win(u % 5, 1, 2, 3, 4); P.ik(1, lerp(58, 150, mao), lerp(-86, -230, mao)); P.draw(c, t); neblina(c, t, 0.6, 760); });
    noite(st, 0.6); } }; }),
  // 5.4 — talvez o problema seja acreditar que a vida só terá valor quando... (trens partindo)
  cena('p37s1', st => { const P = theo(); return { desenhar(t) { const u = t - ini('p37s1'), tr = (u * 0.18) % 1;
    st.setCam(lerp(960, 1000, ease(u, 0, 12)), lerp(540, 600, ease(u, 0, 12)), lerp(0.85, 1.25, ease(u, 0, 12))); estacao(st, t, { trem: tr });
    st.mundo(c => { pose(P, 1000, 980, t); baixo(P); cansado(P, t); P.olhar = [Math.sin(u * 0.4) * 0.6, 0.1]; P.palp = 0.4; P.vento = tr > 0.3 && tr < 0.7 ? 1 : 0.2; P.draw(c, t); });
    noite(st, 0.65); } }; }),
  // 5.5 — quando tivermos mais dinheiro, o corpo, alguém, provar algo... o alvo sempre se afasta
  cena('p39s1', st => { const P = theo(), marcas = ['p39s1', 'p39s2', 'p39s3', 'p39s4'].map(id => S(id)[0]), nomes = ['dinheiro', 'haltere', 'coracao', 'medalha']; return { desenhar(t) { const u = t - ini('p39s1'), x = 300 + u * 120;
    st.setCam(x + 300, 600, 1.15); estradaNeb(st, t);
    st.mundo(c => { let k = 0; marcas.forEach((m, i) => { if (t > m - 0.3) k = i; }); const q = t - marcas[k] + 0.3, gx = x + 700 + q * 60; glow(c, gx, 520, 220, '#e8d8a0', 0.5); icone(c, nomes[k], gx, 520 + Math.sin(t * 2) * 10, 1.1, ease(q, 0, 0.5));
      pose(P, x, 990, t); anda(P, t, 4.5, 14); cansado(P, t); P.olhar = [1, -0.3]; P.ik(1, 58 + 90 * win(q, 0.5, 1.2, 2.2, 3), -86 - 160 * win(q, 0.5, 1.2, 2.2, 3)); P.draw(c, t); neblina(c, t, 0.6, 780); });
    noite(st, 0.55); } }; }),
  // 5.6 — e deixamos de perceber o que já está acontecendo
  cena('p40s1', st => { const P = theo(), A = figurante(2), K = [figurante(5), figurante(6)]; return { desenhar(t) { const u = t - ini('p40s1'), x = lerp(200, 1500, u / 9);
    st.setCam(x + 100, 680, 1.3); parque(st, t, { fase: 'por', folhas: 0.6 });
    st.mundo(c => { pose(A, x - 520, 1060, t, 2); baixo(A); A.ik(1, 140, -390 + Math.sin(t * 8) * 20); A.exp = 'feliz'; A.boca = 'aberta'; A.olhar = [1, -0.2]; A.draw(c, t); K.forEach((Q, i) => { pose(Q, x + 500 + i * 160, 1080, t, i); ri(Q, t, i); Q.ik(-1, -80, -260); Q.ik(1, 80, -260); Q.draw(c, t); });
      c.save(); c.filter = 'saturate(0.15) brightness(0.8)'; pose(P, x, 1060, t); anda(P, t, 4.2, 10); P.maoD = celular2(1); P.frente = [false, true]; P.ik(1, 40, -170); cansado(P, t); P.olhar = [0, 1]; P.draw(c, t); c.restore(); glow(c, x, 760, 160, '#8ab8ff', 0.3); });
    noite(st, 0.25); } }; }),
];
function estradaNeb(st, t) { st.camada(0.2, c => vgrad(c, -1600, -800, 5200, 1900, [[0, '#262a3c'], [0.7, '#545a72'], [1, '#727890']])); st.mundo(c => { vgrad(c, -1600, 980, 6000, 900, [[0, '#4a4e60'], [1, '#2a2c38']]); for (let x = -1600; x < 6000; x += 220) rrect(c, x, 1030, 110, 10, 4, 'rgba(220,220,230,0.4)', { stroke: null }); }); }
