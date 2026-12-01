// "Por que algumas pessoas só percebem nosso valor quando nos perdem?" — curta 2D vertical
import { TAU, lerp, clamp, sstep, win, easeInOut, easeOut, rng, mix } from '../../../motor/base.js';
import { glow, sparkle, circle, line, rrect, ellipse, shape, cloud, poly, limb, vgrad } from '../../../motor/desenho.js';
import { raul, lia, costasRaul, celularMao } from '../../../personagens/elenco.js';
import { bairro, ruaChao, ruaFrente, telaConversa, cafeFachada, salaCasa, sofaCasa } from '../../../cenarios/lugares.js';
import { Q, quarto, cama, travesseiro, cobertor, criadoMudo } from '../../../cenarios/quarto.js';

const W = 1080, H = 1920, CH = 1770;
const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const S = id => { const f = tempos.narracao.find(n => n.id === id); return [f.inicio, f.fim]; };
const ini = id => S(id)[0] - 0.3;
const B = [0, ini('2a'), ini('3a'), ini('4a'), ini('5a'), ini('6a'), ini('7a'), tempos.duracao];
const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
const pisc = (t, f = 3.8, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); };
function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 3.8 + o * 0.3, o); P.squash = Math.sin(t * 1.6 + o) * 0.012; return P; }
function anda(P, t, vel = 5, amp = 16) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; return lista[k][1](t - lista[k][0], t); }
function sentado(c, P, assento, chao, t) { P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t); const s = P.s; for (const k of [-1, 1]) { limb(c, [[P.x + k * 36 * s, assento + 30 * s], [P.x + k * 40 * s, chao - 20 * s]], 26 * s, P.d.perna); ellipse(c, P.x + k * 48 * s, chao - 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 }); } P.drawArms(c, t); }
function frio(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.5 * a; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.32 * a; c.fillStyle = '#6a7ab0'; c.fillRect(0, 0, W, H); c.restore(); }
function quente(st, a = 1) { if (a <= 0.01) return; const c = st.c; c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.45 * a; c.fillStyle = '#ffa850'; c.fillRect(0, 0, W, H); c.restore(); }
function chuva(c, t, a = 1) { const r = rng(9); c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(190,205,235,0.5)'; c.lineWidth = 2; for (let i = 0; i < 180; i++) { const x0 = r() * (W + 300) - 150, sp = 1000 + r() * 500, y = ((r() * H + t * sp) % (H + 100)) - 50, x = x0 - y * 0.12; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y + 40); c.stroke(); } c.restore(); }
// quarto escuro de cada um
const RX = 690, RY = Q.colchao + 140;
function quartoCena(st, t, desenha, { escuro = 0.6 } = {}) { quarto(st, t, { escuro }); st.mundo(c => { criadoMudo(c, t, { luz: 0, celular: false }); cama(c, t); travesseiro(c, 440, 1452); desenha(c); }); }
function pernas(c, R) { for (const s of [-1, 1]) { limb(c, [[R.x + s * 36, Q.colchao + 30], [R.x + s * 40, Q.chao - 20]], 26, R.d.perna); ellipse(c, R.x + s * 48, Q.chao - 10, 28, 14, R.d.sapato, { lw: 4 }); ellipse(c, R.x + s * 34, Q.colchao + 22, 27, 22, R.d.perna, { lw: 5 }); } R.drawArms(c, R.t || 0); }
function naCama(P, t, x = RX) { P.reset(); P.semPernas = true; P.semBracos = false; P.x = x; P.y = RY; P.piscar = pisc(t); P.squash = Math.sin(t * 1.6) * 0.015; P.ik(-1, -80, -140); P.ik(1, 80, -140); return P; }
// tela do celular com notificações dele empilhando (ignoradas)
function notificacoes(c, x, y, s, n, t) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -170, -320, 340, 640, 36, '#16161c', { lw: 6 }); c.save(); c.beginPath(); c.roundRect(-152, -300, 304, 600, 24); c.clip(); vgrad(c, -152, -300, 304, 600, [[0, '#2a3450'], [1, '#1a2034']]); for (let i = 0; i < n; i++) { const yy = -260 + i * 92, ap = clamp((t * 3 - i)); c.save(); c.globalAlpha = ap; rrect(c, -136, yy, 272, 76, 16, 'rgba(240,244,255,0.92)', { stroke: null }); circle(c, -100, yy + 38, 22, '#e0b896', { lw: 2 }); rrect(c, -66, yy + 20, 150, 12, 5, '#7a8090', { stroke: null }); rrect(c, -66, yy + 42, 110, 10, 5, '#b0b6c4', { stroke: null }); c.restore(); } c.restore(); c.restore(); }
// foto dos dois
function fotoCasal(c, x, y, s, rot, t, a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(s, s); rrect(c, -140, -160, 280, 320, 6, '#f2eee4', { lw: 5 }); c.save(); c.beginPath(); c.rect(-120, -140, 240, 220); c.clip(); vgrad(c, -120, -140, 240, 220, [[0, '#f0c890'], [1, '#e8a870']]); circle(c, 60, -80, 36, '#fff2c0', { stroke: null }); for (const [px, pele, roupa, cab] of [[-44, '#e0b896', '#6a7280', '#2a1e1a'], [44, '#f0c8a8', '#e0a030', '#7a3a1a']]) { circle(c, px, -10, 38, pele, { lw: 3 }); shape(c, cc => cc.arc(px, -18, 38, Math.PI * 1.1, Math.PI * 1.9), cab, { lw: 3 }); rrect(c, px - 34, 28, 68, 70, 14, roupa, { lw: 3 }); shape(c, cc => { cc.moveTo(px - 14, 4); cc.quadraticCurveTo(px, 16, px + 14, 4); }, null, { lw: 3 }); } c.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.25; c.fillStyle = '#c8a070'; c.fillRect(-120, -140, 240, 220); c.restore(); c.restore(); }
// poste aceso
function poste(c, x, y, t) { line(c, [[x, y], [x, y - 760]], '#2a2a34', 14); line(c, [[x, y - 740], [x + 90, y - 760]], '#2a2a34', 8); rrect(c, x + 70, y - 780, 60, 26, 8, '#2a2a34', { lw: 4 }); glow(c, x + 100, y - 760, 340, '#ffd890', 0.55); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.12; c.fillStyle = '#ffd890'; c.beginPath(); c.moveTo(x + 80, y - 760); c.lineTo(x + 120, y - 760); c.lineTo(x + 300, y + 20); c.lineTo(x - 100, y + 20); c.fill(); c.restore(); ellipse(c, x + 100, y + 20, 200, 30, 'rgba(255,220,150,0.18)', { stroke: null }); }
function ruaNoite(st, t) { bairro(st, t, { sol: 0 }); ruaChao(st, t, 0); st.camada(0, c => { c.fillStyle = 'rgba(8,10,26,0.55)'; c.fillRect(0, 0, W, H); }); }

// ================= 1. ESPERANDO UMA MENSAGEM =================
export const c1 = {
  inicio: B[0], fim: B[1],
  criar(st) {
    const R = raul(), tTela = 2.6, tFim = 5.0;
    return { desenhar(t) {
      if (t > tTela && t < tFim) { st.setCam(540, 960, 1); quartoCena(st, t, () => {}, { escuro: 0.85 }); st.overlay('#0a0e1a', 0.6); const q = t - tTela, apaga = sstep(1.5, 2.1, q); telaConversa(st.c, W / 2, H / 2 + 40, 1.15, t, { rolagem: 80, digitando: 1, texto: clamp(q / 1.2) * (1 - apaga) }); ellipse(st.c, W / 2 + 230 - (q < 1.2 ? Math.abs(Math.sin(t * 14)) * 30 : 0), H / 2 + 600, 70, 110, '#e0b896', { lw: 6 }, -0.4); frio(st, 0.7); return; }
      const k = ease(t, 0.3, B[1]); st.setCam(lerp(600, 690, k), lerp(1280, 1230, k), lerp(1.6, 2.7, k));
      quartoCena(st, t, c => { naCama(R, t); R.maoD = celularMao(1); R.frente = [false, true]; R.ik(1, 50, -150); R.olhar = [0.2, 0.7]; R.palp = 0.35; R.boca = 'reta'; if (t > tFim) { R.exp = 'fechado'; R.squash = -0.04 * win(t, tFim, tFim + 0.4, tFim + 0.8, tFim + 1.3); R.boca = 'o'; } R.draw(c, t); pernas(c, R); const [hx, hy] = R.mao(1); glow(c, hx, hy - 40, 240, '#bfe0ff', 0.55); }, { escuro: 0.85 });
      frio(st, 0.8);
    } };
  },
};

// ================= 2. JUNTOS, MAS DISTANTES =================
export const c2 = {
  inicio: B[1], fim: B[2],
  criar(st) {
    const R = raul(), L = lia(), tBaixa = S('2b')[0];
    return { desenhar(t) { const u = t - B[1], baixa = ease(t, tBaixa, tBaixa + 1.2);
      st.setCam(lerp(520, 560, ease(u, 0, 8)), lerp(1300, 1260, ease(u, 0, 8)), lerp(1.4, 1.9, ease(u, 0, 9)));
      salaCasa(st, t, { quente: 0.15 });
      st.mundo(c => { sofaCasa(c, 540, 1500);
        pose(L, 700, 0, t, 2); L.maoD = celularMao(1); L.frente = [false, true]; L.ik(1, 40, -140); L.ik(-1, -70, -140); L.olhar = [0, 0.85]; L.boca = Math.sin(t * 0.9) > 0.6 ? 'sorriso' : 'reta'; L.palp = 0.2; sentado(c, L, 1380, 1640, t); const [lx, ly] = L.mao(1); glow(c, lx, ly - 40, 180, '#bfe0ff', 0.4);
        pose(R, 380, 0, t); R.olhar = [1, 0.1]; R.palp = 0.1; R.olheira = 0;
        if (baixa < 0.5) { const fala = Math.sin(t * 9) + Math.sin(t * 5.3); R.boca = fala > 0.4 ? 'aberta' : 'sorriso'; R.ik(1, lerp(150, 210, win(u, 2.5, 3.2, 4.2, 5)), lerp(-220, -200, 0)); R.ik(-1, -80, -140); R.exp = 'feliz'; }
        else { R.ik(1, 80, -140); R.ik(-1, -80, -140); R.olhar = [0.3, 0.9]; R.headY = 8 * baixa; R.boca = 'reta'; R.palp = 0.45; R.exp = 'normal'; R.sobA = [-0.32, 0.32]; R.sob = [-4, -4]; }
        sentado(c, R, 1380, 1640, t); });
      frio(st, 0.55); } };
  },
};

// ================= 3. OS PEQUENOS GESTOS =================
export const c3 = {
  inicio: B[2], fim: B[3],
  criar(st) {
    const R = raul(), L = lia(), [b0] = S('3b'), [c0] = S('3c');
    return { desenhar(t) { tomadas(t, [
      // a surpresa: ele traz um bolinho com vela; ela mal olha
      [B[2], u => { st.setCam(600, 1280, 1.6); salaCasa(st, t, { quente: 0.2 }); st.mundo(c => { sofaCasa(c, 600, 1500); pose(L, 760, 0, t, 2); L.maoD = celularMao(1); L.frente = [false, true]; L.ik(1, 40, -180); L.ik(-1, -70, -140); L.olhar = u > 1.4 && u < 2.0 ? [-1, 0] : [0, 0.85]; L.boca = 'reta'; sentado(c, L, 1380, 1640, t);
        pose(R, 440, 0, t); const of = ease(u, 0.3, 1.2); R.ik(-1, -58, -150); R.ik(1, lerp(60, 200, of), lerp(-150, -200, of)); R.olhar = [1, 0]; R.exp = u > 2.0 ? 'normal' : 'feliz'; if (u > 2.0) { R.sobA = [-0.32, 0.32]; } R.boca = u > 2.0 ? 'reta' : 'sorriso'; R.palp = u > 2.0 ? 0.4 : 0; sentado(c, R, 1380, 1640, t); const [mx, my] = R.mao(1); rrect(c, mx - 40, my - 30, 70, 40, 8, '#e88aa8', { lw: 4 }); line(c, [[mx - 5, my - 30], [mx - 5, my - 60]], '#f2efe6', 5); ellipse(c, mx - 5, my - 68, 5, 9, '#ffb030', { stroke: null }); glow(c, mx - 5, my - 68, 60, '#ffb030', 0.7); }); frio(st, 0.5); }],
      // as mensagens dele empilhando; o celular dela vibra virado na mesa
      [b0 - 0.3, u => { st.setCam(540, 960, 1); const c = st.c; vgrad(c, 0, 0, W, H, [[0, '#0e1222'], [1, '#1a2034']]); notificacoes(c, 540, 960, 1.6, 6, u); frio(st, 0.4); }],
      // ele esperando na chuva, sempre disponível
      [c0 - 0.3, u => { st.setCam(lerp(520, 560, ease(u, 0, 3)), 1440, lerp(1.4, 1.7, ease(u, 0, 3))); ruaNoite(st, t); st.mundo(c => { cafeFachada(c, 640, 1520, t, 1); poste(c, 240, CH, t); pose(R, 520, CH, t); baixo(R); R.palp = 0.35; R.olhar = u % 2.4 < 1.2 ? [1, 0] : [-1, 0.2]; if ((u % 3) > 2) { R.maoD = celularMao(1); R.frente = [false, true]; R.ik(1, 50, -190); R.olhar = [0.2, 0.8]; } R.boca = 'reta'; R.draw(c, t); }); chuva(st.c, t, 0.9); frio(st, 0.75); }],
    ]); } };
  },
};

// ================= 4. UM DIA, VOCÊ SE CANSA =================
export const c4 = {
  inicio: B[3], fim: B[4],
  criar(st) {
    const R = raul(), [b0] = S('4b'), tLarga = b0 + 0.3, tLevanta = b0 + 1.4;
    return { desenhar(t) { const u = t - B[3];
      if (t < b0 - 0.6 && u > 0.8) { st.setCam(540, 960, 1); quartoCena(st, t, () => {}, { escuro: 0.85 }); st.overlay('#0a0e1a', 0.6); telaConversa(st.c, W / 2, H / 2 + 40, 1.15, t, { rolagem: lerp(0, 260, ease(u, 0.8, b0 - B[3] - 0.6)) }); ellipse(st.c, W / 2 + 240, H / 2 + 560 - Math.sin(t * 2) * 30, 70, 110, '#e0b896', { lw: 6 }, -0.4); frio(st, 0.75); return; }
      if (t < tLevanta) { st.setCam(640, 1260, 2.1); quartoCena(st, t, c => { naCama(R, t); const larga = ease(t, tLarga - 0.4, tLarga + 0.4); if (larga < 1) { R.maoD = celularMao(1 - larga); R.frente = [false, true]; R.ik(1, lerp(50, -260, larga), lerp(-150, -230, larga)); } R.olhar = [larga > 0.3 ? -0.8 : 0.2, 0.6]; R.palp = 0.45; R.exp = 'normal'; R.sobA = [-0.32, 0.32]; R.sob = [-4, -4]; R.boca = 'reta'; R.draw(c, t); pernas(c, R); if (larga >= 1) rrect(c, 248, 1402, 50, 14, 4, '#1a1a22', { lw: 3 }); else { const [hx, hy] = R.mao(1); glow(c, hx, hy - 40, 200, '#bfe0ff', 0.5 * (1 - larga)); } }, { escuro: 0.8 }); frio(st, 0.8); return; }
      // levanta e caminha até a porta
      const q = t - tLevanta, x = mov(q, 0.4, B[4] - tLevanta, RX, -300), abre = ease(q, 1.2, 2.2);
      st.setCam(lerp(560, 120, ease(q, 0, 3)), 1320, lerp(1.6, 1.3, ease(q, 0, 3)));
      quarto(st, t, { escuro: 0.8 }); st.mundo(c => { if (abre > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3 * abre; c.fillStyle = '#ffd8a0'; c.fillRect(-560, 700, 320, 1000); c.restore(); } criadoMudo(c, t, { luz: 0, celular: true }); cama(c, t); travesseiro(c, 440, 1452); pose(R, x, Q.chao, t); if (q > 0.4) anda(R, t, 4.5, 14); else baixo(R); R.olhar = [-1, 0.3]; R.palp = 0.4; R.boca = 'reta'; R.draw(c, t); });
      frio(st, 0.8); } };
  },
};

// ================= 5. O SILÊNCIO =================
export const c5 = {
  inicio: B[4], fim: B[5],
  criar(st) {
    const L = lia(), tAbre = S('5a')[0] + 1.4, tTela = tAbre + 0.2, tVolta = tTela + 2.0;
    return { desenhar(t) { const u = t - B[4];
      if (t > tTela && t < tVolta) { st.setCam(540, 960, 1); quartoCena(st, t, () => {}, { escuro: 0.7 }); st.overlay('#0a0e1a', 0.55); telaConversa(st.c, W / 2, H / 2 + 40, 1.15, t, { rolagem: 260 }); ellipse(st.c, W / 2 + 240, H / 2 + 600, 70, 110, '#f0c8a8', { lw: 6 }, -0.4); frio(st, 0.6); return; }
      const triste = ease(t, tVolta, tVolta + 1.5); const k = ease(u, 0, 6);
      st.setCam(lerp(600, 690, k), lerp(1280, 1230, k), lerp(1.7, 2.7, k));
      quartoCena(st, t, c => { naCama(L, t); L.maoD = celularMao(1); L.frente = [false, true]; L.ik(1, 50, -150); L.olhar = [0.2, 0.7]; L.palp = 0.1; L.boca = 'reta'; if (u < 1.2) { L.exp = 'normal'; } else if (t < tVolta) { L.exp = 'normal'; L.sobA = [-0.32, 0.32]; L.sob = [-4, -4]; L.boca = 'o'; } else { L.exp = 'normal'; L.sobA = [-0.32, 0.32]; L.sob = [-4, -4]; L.boca = 'triste'; L.palp = lerp(0.1, 0.45, triste); } L.draw(c, t); pernas(c, L); const [hx, hy] = L.mao(1); glow(c, hx, hy - 40, 220, '#bfe0ff', 0.5); }, { escuro: 0.65 });
      frio(st, 0.6); } };
  },
};

// ================= 6. AS LEMBRANÇAS × ELE SOZINHO NA CHUVA =================
export const c6 = {
  inicio: B[5], fim: B[6],
  criar(st) {
    const L = lia(), R = raul(), d = (B[6] - B[5]) / 4;
    return { desenhar(t) { const u = t - B[5], m = Math.min(3, Math.floor(u / d)), q = (u - m * d) / d;
      if (m % 2 === 0) { // ela com as fotografias
        st.setCam(lerp(640, 700, q), lerp(1260, 1230, q), lerp(1.9, 2.3, q)); quartoCena(st, t, c => { naCama(L, t); L.ik(1, 30, -140); L.ik(-1, -30, -142); L.frente = [true, true]; L.olhar = [0, 0.8]; L.exp = 'normal'; L.sobA = [-0.32, 0.32]; L.sob = [-4, -4]; L.boca = 'triste'; L.palp = 0.4; L.draw(c, t); pernas(c, L); const [mx, my] = L.mao(1); fotoCasal(c, mx - 30, my - 20, 0.36, -0.08 + m * 0.06, t); if (m === 2 && q > 0.4) { const [ex, ey] = L.olhoMundo(1); ellipse(c, ex + 4, ey + 12 + (q - 0.4) * 40, 4, 7, 'rgba(200,230,255,0.9)', { lw: 2 }); } for (let k = 0; k < 3; k++) fotoCasal(c, 860 + k * 40, Q.colchao - 20, 0.3, -0.3 + k * 0.25, t, 0.9); }, { escuro: 0.6 }); frio(st, 0.55); quente(st, 0.15);
      } else { // ele caminhando sozinho sob os postes, na chuva
        const x = lerp(200, 900, q) + (m === 3 ? 300 : 0); st.setCam(x + 60, 1440, 1.45); ruaNoite(st, t); st.mundo(c => { for (let k = 0; k < 5; k++) poste(c, -200 + k * 520, CH, t); pose(R, x, CH, t); anda(R, t, 4, 12); R.olhar = [0.6, 0.6]; R.palp = 0.4; R.exp = 'normal'; R.sobA = [-0.32, 0.32]; R.sob = [-4, -4]; R.boca = 'reta'; R.draw(c, t); ellipse(c, x, CH + 6, 70, 12, 'rgba(255,220,160,0.12)', { stroke: null }); }); chuva(st.c, t, 1); frio(st, 0.7); }
      st.overlay('#000', win(q, 0, 0, 0.04, 0.12) * (m > 0 ? 0.5 : 0)); } };
  },
};

// ================= 7. A DESPEDIDA: O NASCER DO SOL =================
export const c7 = {
  inicio: B[6], fim: B[7],
  criar(st) {
    const R = raul();
    return { desenhar(t) { const u = t - B[6], T = B[7] - B[6], k = ease(u, 0, T), sol = lerp(0.35, 1, ease(u, 0, T * 0.8));
      const x = 540, y = lerp(CH + 60, CH - 60, k), s = lerp(1.0, 0.62, k);
      st.setCam(540, lerp(1400, 1100, k), lerp(1.5, 0.95, k)); bairro(st, t, { sol }); ruaChao(st, t, sol);
      st.mundo(c => { pose(R, x, y, t); R.s = s; anda(R, t, 4.2, 12); R.draw(c, t); costasRaul(c, R); ellipse(c, x, y + 10, 80 * s, 14 * s, 'rgba(0,0,0,0.2)', { stroke: null }); });
      quente(st, 0.5 * sol); frio(st, 0.35 * (1 - sol)); st.overlay('#ffe8c0', 0.08 * sol); } };
  },
};
