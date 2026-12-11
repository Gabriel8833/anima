// SHAPE — curta melancólico (~62 s): a saudade de uma versão de si mesmo.
// Cortes no pulso da trilha (meio-tempo de ~75 BPM: 0,8 s por batida) — a faixa original entra na edição.
import { clamp, lerp, sstep, win, easeOut, easeInOut, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, limb, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { centro, desatura, tinta, academia, halter } from '../../../cenarios/mog.js';
import { camadaDesf } from '../../../cenarios/calcada.js';
import { frio, quente, bordaMemoria, poeiraLuz, quarto, molduraEspelho, vidro, halterMao, toalhaMao, regataSegura, calendario, tenis, teia, poeiraSobre, academiaLonge, polaroid, ruaNoite } from '../../../cenarios/shape.js';
import { shapeAntes, shapeAgora, jovemM, pedestre } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;
export const BEAT = 0.8;

// ---------- elenco ----------
const A = shapeAntes(), N = shapeAgora();
const G = [jovemM(0), jovemM(2), pedestre(3)];
for (const Q of [A, N, ...G]) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Q.d = { ...d0 }; Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; return Q; }; }

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.14 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = Math.sin(t * 1.1 + o) * 2.5; Q.ik(-1, -(Q.d.ombro ?? 46) - 14, -96); Q.ik(1, (Q.d.ombro ?? 46) + 14, -96); return Q; }
function cam(st, x, y, z, rot = 0, shk = [0, 0]) { st.setCam(x, y, z, rot, shk); }
function sentado(c, P, x, assento, chao, t) {   // sentado de frente num banco
  P.semPernas = true; P.x = x; P.y = assento + 140 * P.s; const s = P.s;
  for (const k of [-1, 1]) { limb(c, [[x + k * 36 * s, assento + 30 * s], [x + k * 44 * s, chao - 20 * s]], (P.d.pernaW ?? 18) * 1.3 * s, P.d.perna); ellipse(c, x + k * 52 * s, chao - 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, x + k * 34 * s, assento + 22 * s, 28 * s, 22 * s, P.d.perna, { lw: 5 }); }
  P.draw(c, t);
}
function gotas(c, Q, t, k = 1, n = 3) {   // gotas de suor escorrendo pelo rosto
  if (k <= 0.01) return; const [hx, hy] = Q.cabeca(), r = 74 * Q.s * (Q.d.cab || 1);
  for (let i = 0; i < n; i++) { const u = (t * 0.35 + i / n) % 1, sx = i % 2 ? 1 : -1, x = hx + sx * r * (0.55 + 0.1 * i), y = hy - r * 0.3 + u * r * 1.1; c.save(); c.globalAlpha *= k * (u < 0.85 ? 1 : (1 - u) / 0.15); shape(c, cc => { cc.moveTo(x, y - 14); cc.quadraticCurveTo(x + 9, y + 4, x, y + 8); cc.quadraticCurveTo(x - 9, y + 4, x, y - 14); }, '#bfe4ff', { lw: 3 }); circle(c, x - 2, y - 1, 2.5, '#fff', { stroke: null }); c.restore(); }
}
function veias(c, Q, side, a = 1) {   // veias saltadas no antebraço e no bíceps
  if (a <= 0.01) return; const { S, E: El, H: Hd } = Q.armPts(side); const w = (p) => Q.toWorld(p[0], p[1]);
  const seg = (p0, p1, n, amp) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u), dx = p1[1] - p0[1], dy = -(p1[0] - p0[0]), l = Math.hypot(dx, dy) || 1; pts.push(w([x + dx / l * Math.sin(u * 9) * amp + dx / l * 4, y + dy / l * Math.sin(u * 9) * amp + dy / l * 4])); } return pts; };
  c.save(); c.globalAlpha *= a; line(c, seg(El, Hd, 10, 4), 'rgba(120,150,190,0.85)', 3.5 * Q.s); line(c, seg([lerp(S[0], El[0], 0.3), lerp(S[1], El[1], 0.3)], El, 8, 3), 'rgba(120,150,190,0.7)', 3 * Q.s); c.restore();
}
const fadeIO = (t, a, b, d = 0.35) => win(t, a, a + d, b - d, b);

// =============================== CENA 1 — O ESPELHO (0–8,0) ===============================
const S1 = { desce: 0.3, torso: 4.0, espelho: pal('1b', 3), vira: pal('1b', 4), volta: E('1b') - 0.25, memo: 7.2 };
export const c1 = { inicio: 0, fim: 8.0, criar: st => ({ desenhar(t) {
  const m = win(t, S1.vira, S1.vira + 0.45, S1.volta - 0.35, S1.volta);   // o reflexo vira a versão antiga
  const mem = sstep(S1.memo, 8.0, t);                                       // e mergulha na lembrança
  const mm = Math.max(m, mem);
  base(N, 540, 1830, t, 1); N.olhar = [0, lerp(-0.1, 0.7, sstep(0.8, 3.6, t))]; N.exp = 'preocupado'; N.boca = 'reta'; N.palp = 0.3; N.headTilt = -0.04;
  if (t > S1.espelho) { N.olhar = [0, -0.05]; N.palp = 0.2; }
  base(A, 540, 1830, t, 1); A.olhar = [0, -0.05]; A.boca = 'sorriso'; A.headTilt = 0.04;
  A.alpha = mm; N.alpha = 1 - mm;
  const [hx, hy] = N.cabeca();
  const kd = easeInOut(prog(t, S1.desce, S1.torso)), kp = easeInOut(prog(t, S1.torso, S1.memo));
  let cv = [540, lerp(hy + 10, hy + 230, kd), lerp(3.0, 2.0, kd)];
  if (t > S1.torso) cv = [540, lerp(hy + 230, 1300, kp), lerp(2.0, 1.25, kp)];
  if (t > S1.memo) cv = [540, lerp(1300, hy + 120, easeInOut(mem)), lerp(1.25, 2.2, easeInOut(mem))];
  cam(st, ...cv);
  quarto(st, t, { lua: 1, extra: c => { A.draw(c, t); N.draw(c, t); if (m > 0.01) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1300, 520, '#ffc070', 0.35 * m); c.restore(); } molduraEspelho(c, 540, 900, 1960, 700); } });
  frio(st, 1 - mm * 0.85); quente(st, mm); vidro(st, 1 - mem, t);
  poeiraLuz(st.c, 0, W, 0, H, t, 0.6, 36);
} }) };

// =============================== CENA 2 — A LEMBRANÇA: TREINO (8,0–16,0) ===============================
const S2 = { rosto: 9.2, fim2a: E('2a') + 0.05, orgulho: pal('2b', 2) - 0.2, veia: pal('2b', 6) - 0.1, suor: pal('2b', 10) - 0.1 };
export const c2 = { inicio: 8.0, fim: 16.0, criar: st => ({ desenhar(t) {
  const c = st.c;
  base(A, 540, 1760, t, 1); A.maoD = halterMao(0.95); A.maoE = halterMao(0.95);
  let cv;
  if (t < S2.orgulho) {   // rosca: repetições no pulso da música, a última é a mais difícil
    const fase = (t - 8.0) / 1.6, ult = t > S2.rosto + 0.4;
    const rep = ult ? 0.5 - 0.5 * Math.cos(Math.min(1, (t - (S2.rosto + 0.4)) / 1.0) * Math.PI) : 0.5 - 0.5 * Math.cos(fase * TAU);
    const alt = ult ? rep * 0.82 + Math.sin(t * 40) * 0.02 : rep;
    for (const s of [-1, 1]) { const u = s > 0 ? alt : (ult ? alt : 0.5 - 0.5 * Math.cos(fase * TAU + Math.PI)); A.ik(s, s * lerp(96, 70, u), lerp(-96, -262, u), true); }
    A.d.biceps = 1.1 + alt * 0.3; A.exp = 'raiva'; A.aperta = 0.35 + alt * 0.3; A.boca = alt > 0.6 ? 'dentes' : 'reta'; A.suor = 1; A.tremor = ult ? 0.35 : 0;
    const [hx, hy] = A.cabeca(), [mx, my] = A.mao(1);
    cv = t < S2.rosto ? [lerp(mx, 600, 0.3), lerp(my, 1500, 0.4) - 40, 2.6, 0.04 * Math.sin(t), shake(t, 0.04)] : [hx + 10, hy + 40, 3.1, -0.03, shake(t, 0.06 + (ult ? 0.08 : 0))];
    if (t > S2.fim2a - 0.4) { A.exp = 'fechado'; A.boca = 'aberta'; }
  } else if (t < S2.veia) {   // pose: orgulho de cada músculo
    const k = easeOut(prog(t, S2.orgulho, S2.orgulho + 0.5));
    for (const s of [-1, 1]) A.ik(s, s * lerp(96, 150, k), lerp(-96, -330, k), true);
    A.maoD = null; A.maoE = null; A.d.biceps = lerp(1.1, 1.45, k); A.exp = 'normal'; A.boca = 'sorriso'; A.olhar = [0.3, 0]; A.headTilt = 0.05; A.suor = 0.7;
    cv = [540, lerp(1420, 1380, prog(t, S2.orgulho, S2.veia)), lerp(1.7, 1.9, prog(t, S2.orgulho, S2.veia)), lerp(-0.04, 0.03, prog(t, S2.orgulho, S2.veia))];
  } else if (t < S2.suor) {   // veia saltada: close no braço apertando o halter
    const k = prog(t, S2.veia, S2.suor);
    A.ik(1, 86, lerp(-200, -250, 0.5 + 0.5 * Math.sin(k * Math.PI)), true); A.d.biceps = 1.4; A.exp = 'raiva'; A.aperta = 0.5; A.boca = 'dentes';
    const { E: El } = A.armPts(1), [ex, ey] = A.toWorld(El[0], El[1]);
    cv = [ex - 10, ey - 10, lerp(4.2, 4.6, k), 0.1];
  } else {   // a gota de suor
    A.exp = 'fechado'; A.boca = 'aberta'; A.suor = 0; A.ik(1, 80, -240, true); A.ik(-1, -80, -240, true); A.d.biceps = 1.3;
    const [hx, hy] = A.cabeca(); cv = [hx + 50, hy + 10, lerp(4.4, 4.9, prog(t, S2.suor, 16.0)), 0];
  }
  cam(st, ...cv);
  academia(st, t, { desf: 1.2, extra: cc => {
    A.draw(cc, t);
    if (t > S2.veia && t < S2.suor) veias(cc, A, 1, sstep(S2.veia, S2.veia + 0.3, t));
    if (t > S2.orgulho && t < S2.veia) { veias(cc, A, 1, 0.6); veias(cc, A, -1, 0.6); }
    gotas(cc, A, t, t > S2.suor ? 1 : 0.8, t > S2.suor ? 2 : 3);
  } });
  quente(st, 1); bordaMemoria(st, 0.5);
  poeiraLuz(c, 0, W, 0, H, t, 0.8, 30, '#ffe0b0', 5);
  st.overlay('#fff0d8', fadeIO(t, 8.0, 8.5, 0.5) * 0.5);
} }) };

// =============================== CENA 3 — A LESÃO E O TEMPO (16,0–25,6) ===============================
const S3 = { dor: pal('3a', 3) - 0.15, senta: 18.0, cal: 19.2, ten: 20.8, hal: 22.4, longe: 24.0 };
export const c3 = { inicio: 16.0, fim: 25.6, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < S3.cal) {
    base(A, 540, 1760, t, 1);
    let cv, cai = null;
    if (t < S3.senta) {   // desenvolvimento pesado... e a lesão
      const pre = t < S3.dor, ph = (t - 16.0) / 1.6;
      const up = pre ? 0.5 - 0.5 * Math.cos(ph * TAU) : 0;
      for (const s of [-1, 1]) A.ik(s, s * 110, lerp(-250, -400, up), true);
      A.maoD = halterMao(1.05); A.maoE = halterMao(1.05); A.exp = 'raiva'; A.aperta = 0.4; A.boca = 'dentes'; A.suor = 0.8; A.d.biceps = 1.25;
      if (!pre) { const k = prog(t, S3.dor, S3.dor + 0.5); A.maoD = null; A.maoE = null; A.ik(-1, 50, -230, true); A.ik(1, 110, lerp(-250, -120, k)); A.frente = [true, false]; A.exp = 'fechado'; A.boca = 'triste'; A.headTilt = 0.18 * k; A.lean = 0.06 * k; A.tremor = 0.4 * (1 - k); cai = k; }
      const [hx, hy] = A.cabeca();
      cv = pre ? [540, 1450, 1.8, 0, shake(t, 0.05)] : [hx + 60, hy + 80, lerp(2.4, 2.7, prog(t, S3.dor, S3.senta)), 0, shake(t, impulse(t, S3.dor, 1.2, 0.35))];
    } else {   // sentado no banco, cabeça baixa
      const k = prog(t, S3.senta, S3.cal);
      A.ik(-1, 60, -220, true); A.ik(1, 70, -120); A.frente = [true, false]; A.exp = 'preocupado'; A.olhar = [0, 1]; A.palp = 0.45; A.headTilt = 0.12; A.boca = 'triste';
      cv = [560, 1400, lerp(1.55, 1.75, k)];
    }
    cam(st, ...cv);
    academia(st, t, { desf: 1.2, extra: cc => {
      if (t >= S3.senta) { rrect(cc, 300, 1620, 480, 40, 12, '#1e1e24', { lw: 4 }); for (const x of [340, 740]) line(cc, [[x, 1660], [x, 1780]], '#5a5a62', 12); sentado(cc, A, 540, 1600, 1790, t); halter(cc, 820, 1770, 1.2); halter(cc, 920, 1780, 1.2); }
      else { A.draw(cc, t);
        if (cai != null) { for (const [s, dx] of [[-1, -150], [1, 170]]) { const g = Math.min(1, cai * 1.4), y = lerp(1760 - 400, 1770, g * g), b = g >= 1 ? Math.abs(Math.sin((cai - 0.71) * 18)) * 30 * Math.max(0, 1 - (cai - 0.71) * 3) : 0; halter(cc, 540 + dx * (0.6 + g * 0.4), y - b, 1.2); }
          const [sx, sy] = A.toWorld(80, -215); cc.save(); cc.globalCompositeOperation = 'screen'; glow(cc, sx, sy, 160, '#ff3020', 0.8 * win(t, S3.dor, S3.dor + 0.08, S3.dor + 0.4, S3.dor + 1.4)); cc.restore(); }
      }
    } });
    const dk = sstep(S3.dor, S3.dor + 1.2, t);
    quente(st, 1 - dk); frio(st, dk * 0.9); if (t > S3.dor) st.overlay('#ff2010', impulse(t, S3.dor, 0.25, 0.25));
    return;
  }
  // ---- passagem do tempo: um plano por compasso ----
  st.setCam(540, 960, 1);
  if (t < S3.ten) {   // calendário: folhas que caem, dias riscados
    const u = (t - S3.cal) / 0.8;
    vgrad(c, 0, 0, W, H, [[0, '#2a3044'], [1, '#1a1e2c']]);
    calendario(c, W / 2, H * 0.46, 1.5 + (t - S3.cal) * 0.06, t, u % 1, 8 + Math.floor(u) * 12);
  } else if (t < S3.hal) {   // o tênis esquecido embaixo da cama
    const k = prog(t, S3.ten, S3.hal);
    vgrad(c, 0, 0, W, H, [[0, '#14161e'], [0.62, '#20222c'], [1, '#2a2a34']]);
    rrect(c, -40, 520, W + 80, 120, 10, '#3a3a4a', { lw: 5 }); rrect(c, -40, 640, W + 80, 30, 0, '#14141c', { stroke: null });
    c.save(); c.translate(W / 2, H * 0.6); c.scale(2.7 + k * 0.2, 2.7 + k * 0.2); tenis(c, -60, 40, 1, 1); tenis(c, 120, 52, 1, -1, '#d8d4cc'); poeiraSobre(c, 30, -30, 300, 0.6 + k * 0.4); teia(c, 300, -230, 0.9, 0.8); c.restore();
    poeiraLuz(c, 0, W, 600, H, t, 0.5, 30, '#c8d0e0', 8);
  } else if (t < S3.longe) {   // halteres acumulando poeira
    const k = prog(t, S3.hal, S3.longe);
    vgrad(c, 0, 0, W, H, [[0, '#1a1c26'], [1, '#2a2c38']]);
    c.save(); c.translate(W / 2, H * 0.56); c.scale(4.2 - k * 0.3, 4.2 - k * 0.3); halter(c, -90, 0, 1.6); halter(c, 70, 22, 1.6); poeiraSobre(c, -90, -40, 130, 0.3 + k * 0.7); poeiraSobre(c, 70, -18, 130, 0.3 + k * 0.7); teia(c, 190, -150, 0.7, k); c.restore();
    poeiraLuz(c, 0, W, 0, H, t, 0.8, 50, '#d8e0f0', 4);
  } else {   // a academia ficando cada vez mais longe... e some
    const k = easeInOut(prog(t, S3.longe, 25.6));
    vgrad(c, 0, 0, W, H, [[0, '#0e1428'], [0.6, '#1e2640'], [1, '#2a2e40']]);
    vgrad(c, 0, 1300, W, 620, [[0, '#2a2e3a'], [1, '#1a1c24']]);
    c.save(); c.globalAlpha = 1 - sstep(0.55, 1, k); academiaLonge(c, W / 2, 1310, lerp(1.05, 0.35, k), t, 1 - k); c.restore();
  }
  frio(st, 1);
} }) };

// =============================== CENA 4 — O CORPO QUE SUMIU (25,6–37,6) ===============================
const S4 = { braco: 25.6, forca: I('4b') - 0.1, roupa: I('4c') - 0.1, foto: I('4d') - 0.1, compara: 35.2 };
export const c4 = { inicio: 25.6, fim: 37.6, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t >= S4.compara) {   // as duas versões lado a lado: memória (quente) × presente (frio)
    const k = prog(t, S4.compara, 37.6), dv = lerp(W * 0.04, W * 0.5, easeOut(sstep(0, 0.35, k))), apaga = sstep(0.75, 1, k);
    cam(st, 540, 1480, 1.7 + k * 0.1);
    const lado = (x0, x1, fn) => { c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, H); c.clip(); fn(); c.restore(); };
    lado(0, dv, () => { vgrad(c, 0, 0, W, H, [[0, '#6a4a2a'], [1, '#3a2a1a']]); glow(c, W * 0.25, H * 0.42, 600, '#ffc070', 0.45); st.mundo(cc => { base(A, 380, 1800, t, 1); A.boca = 'sorriso'; A.olhar = [0.6, 0]; A.alpha = 1 - apaga; A.draw(cc, t); }); });
    lado(dv, W, () => { vgrad(c, 0, 0, W, H, [[0, '#1e2638'], [1, '#121620']]); st.mundo(cc => { base(N, 700, 1800, t, 2); N.boca = 'reta'; N.exp = 'preocupado'; N.olhar = [-0.6, 0]; N.palp = 0.3; N.draw(cc, t); }); });
    c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,230,200,0.6)'; c.fillRect(dv - 2, 0, 4, H); glow(c, dv, H * 0.45, 200, '#ffe0c0', 0.25); c.restore();
    frio(st, 0.25); poeiraLuz(c, 0, W, 0, H, t, 0.5, 30, '#ffe8c8', 11);
    return;
  }
  base(N, 540, 1800, t, 2); N.exp = 'preocupado'; N.palp = 0.25; N.boca = 'reta';
  let cv, ghost = 0;
  if (t < S4.forca) {   // olha os próprios braços; o fantasma do braço antigo encolhe
    const k = prog(t, S4.braco, S4.forca);
    N.ik(1, 20, -250, true); N.ik(-1, -70, -130); N.frente = [false, true]; N.olhar = [0.5, 0.7]; N.rostoX = 6;
    base(A, 540, 1800, t, 2); A.ik(1, 20, -250, true); A.ik(-1, -94, -130); A.frente = [false, true]; ghost = (1 - sstep(0.15, 0.95, k)) * 0.45;
    const [mx, my] = N.mao(1); cv = [mx + 20, my - 20, lerp(2.6, 2.9, k)];
  } else if (t < S4.roupa) {   // tenta levantar o peso: o braço treme e desiste
    const k = prog(t, S4.forca, S4.roupa);
    const sobe = k < 0.55 ? easeOut(k / 0.55) * 0.45 : lerp(0.45, 0, easeInOut((k - 0.55) / 0.45));
    N.ik(1, lerp(74, 70, sobe), lerp(-96, -230, sobe), true); N.maoD = halterMao(0.95); N.tremor = k < 0.6 ? 0.7 : 0; N.exp = k < 0.6 ? 'raiva' : 'preocupado'; N.aperta = k < 0.6 ? 0.5 : 0; N.boca = k < 0.6 ? 'dentes' : 'triste'; N.olhar = [0.3, 0.6];
    const [hx, hy] = N.cabeca(); cv = [hx + 40, hy + 160, 2.1];
  } else if (t < S4.foto) {   // a regata antiga, agora larga demais
    const k = prog(t, S4.roupa, S4.foto);
    N.ik(1, 92, -262); N.ik(-1, -92, -262); N.frente = [true, true]; N.olhar = [0, 1]; N.palp = 0.4; N.headTilt = 0.06;
    cv = [540, lerp(1480, 1460, k), lerp(1.9, 2.05, k)];
  } else {   // a foto antiga
    const k = prog(t, S4.foto, S4.compara);
    N.ik(1, 30, -230, true); N.ik(-1, -30, -230, true); N.frente = [true, true]; N.olhar = [0, 1]; N.palp = 0.3; N.mareja = sstep(0.4, 0.9, k) * 0.8;
    const [mx, my] = N.mao(1); cv = [lerp(mx - 20, 540, 0), my - 40, lerp(3.2, 3.6, k)];
  }
  cam(st, ...cv);
  quarto(st, t, { lua: 0.8, abajur: 0.35, extra: cc => {
    if (ghost > 0.01) { A.alpha = ghost; A.draw(cc, t); }
    N.draw(cc, t);
    if (t >= S4.roupa && t < S4.foto) { const [sx, sy] = N.toWorld(0, -262); regataSegura(cc, sx, sy - 6, N.s * 0.95); N.drawArms(cc, t); }
    if (t >= S4.foto) { const [mx, my] = N.mao(1), [ml] = N.mao(-1); polaroid(cc, (mx + ml) / 2, my - 70, 0.42, -0.05, p => { vgrad(p, -128, -148, 256, 256, [[0, '#d89a50'], [1, '#8a5a2a']]); glow(p, 0, -40, 200, '#ffe0a0', 0.6); const k2 = 0.5; base(A, 0, 210, 0, 1); A.s = 0.55; for (const s of [-1, 1]) A.ik(s, s * 150, -330, true); A.d.biceps = 1.45; A.boca = 'sorriso'; A.draw(p, 0); }); N.drawArms(cc, t); }
  } });
  if (ghost > 0.01) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, W * 0.55, H * 0.5, 600, '#ffb060', ghost * 0.5); c.restore(); }
  frio(st, 0.9);
  if (t >= S4.foto) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, W / 2, H * 0.45, 500, '#ffc070', 0.25); c.restore(); }
} }) };

// =============================== CENA 5 — A ACADEMIA PELO VIDRO (37,6–50,4) ===============================
const S5 = { vidro: 41.2, para: 42.2, sonho: 45.6, acorda: 48.4 };
export const c5 = { inicio: 37.6, fim: 50.4, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < S5.vidro || t >= S5.acorda) {   // a rua, de noite; ele anda devagar, olhando para baixo
    const t0 = t < S5.vidro ? 37.6 : S5.acorda, xa = (t < S5.vidro ? 200 : 900) + (t - t0) * 95;
    base(N, xa, 1760, t, 2); N.walk = t * 4.2; N.ik(-1, -60, -100); N.ik(1, 60, -100); N.olhar = [0.2, t < S5.vidro ? 0.5 : 1]; N.palp = 0.35; N.exp = 'preocupado'; N.headTilt = t < S5.vidro ? 0.02 : 0.1;
    const cv = t < S5.vidro ? [xa + 40, 1380, lerp(1.35, 1.45, prog(t, 37.6, S5.vidro))] : [1060, 1400, 1.3];
    cam(st, ...cv);
    centro(st, t, { k: 0.75, extra: cc => N.draw(cc, t) });
    frio(st, 1); st.vignette(0.35);
    return;
  }
  if (t < S5.sonho) {   // de dentro da academia: ele lá fora, parado diante do vidro
    const k = prog(t, S5.vidro, S5.sonho), xa = lerp(300, 540, easeOut(prog(t, S5.vidro, S5.para)));
    base(N, xa, 1760, t, 2); if (t < S5.para) { N.walk = t * 4.2; } N.olhar = [0, -0.1]; N.exp = 'preocupado'; N.palp = 0.2; N.mareja = sstep(S5.para + 1, S5.sonho, t) * 0.7; N.boca = 'reta';
    const [hx, hy] = N.cabeca();
    cam(st, lerp(540, hx, k * 0.6), lerp(1350, hy + 120, k), lerp(1.0, 1.9, easeInOut(k)));
    st.camada(0.8, cc => { ruaNoite(cc, t); });
    st.mundo(cc => { N.draw(cc, t); });
    frio(st, 1);
    // o vidro: reflexo quente do interior
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.5; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,190,110,0.15)'); g.addColorStop(1, 'rgba(255,170,90,0.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    st.mundo(cc => { for (const x of [-560, 1640]) rrect(cc, x - 20, -400, 40, 2600, 0, '#1a1a22', { stroke: null }); rrect(cc, -1400, 1860, 4000, 60, 0, '#1a1a22', { stroke: null }); });
    vidro(st, 1, t);
    // primeiro plano: pessoas treinando (desfocadas, luz quente)
    camadaDesf(st, 1.5, 10, cc => {
      [[G[0], 80, 0], [G[1], 1060, 1.3]].forEach(([Q, x, o]) => { base(Q, x, 2060, t, o); const u = 0.5 - 0.5 * Math.cos((t + o) * TAU / 1.6); for (const s of [-1, 1]) Q.ik(s, s * lerp(80, 64, u), lerp(-96, -260, u), true); Q.maoD = halterMao(0.95); Q.maoE = halterMao(0.95); Q.d = { ...Q.d }; Q.draw(cc, t); });
    });
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 100, H * 0.6, 600, '#ffb060', 0.25); glow(c, W - 100, H * 0.62, 600, '#ffb060', 0.25); c.restore();
    return;
  }
  // a imaginação: de novo lá dentro, treinando e sorrindo
  const k = prog(t, S5.sonho, S5.acorda), tr = t > 47.0;
  base(A, 540, 1760, t, 1); A.suor = 0.7;
  if (!tr) { const u = 0.5 - 0.5 * Math.cos((t - S5.sonho) * TAU / 0.8); for (const s of [-1, 1]) A.ik(s, s * 110, lerp(-250, -400, u), true); A.maoD = halterMao(1.05); A.maoE = halterMao(1.05); A.exp = 'raiva'; A.aperta = 0.35; A.boca = 'dentes'; A.d.biceps = 1.3; }
  else { A.ik(1, 40, -280, true); A.maoD = toalhaMao(); A.exp = 'feliz'; A.boca = 'sorriso'; A.headTilt = -0.06; A.olhar = [0.3, -0.2]; }
  const [hx, hy] = A.cabeca();
  cam(st, lerp(560, hx, k), lerp(1420, hy + 80, k), lerp(1.55, 2.6, easeInOut(k)), Math.sin(t * 1.4) * 0.025, shake(t, tr ? 0 : 0.05));
  academia(st, t, { desf: 1.2, extra: cc => { A.draw(cc, t); gotas(cc, A, t, 0.8, 3); } });
  quente(st, 1); bordaMemoria(st, 0.8);
  poeiraLuz(c, 0, W, 0, H, t, 0.8, 30, '#ffe0b0', 5);
  st.overlay('#fff0d8', fadeIO(t, S5.sonho, S5.sonho + 0.6, 0.6) * 0.6);
  st.overlay('#ffffff', sstep(S5.acorda - 0.45, S5.acorda, t) * 0.7);
} }) };

// =============================== CENA 6 — DE VOLTA AO ESPELHO (50,4–fim) ===============================
const S6 = { entra: 50.4, para: 51.8, antigo: 52.6, mao: pal('6a', 9), fecha: I('6b') - 0.1, some: I('6b') + 0.2, sumiu: E('6b') - 0.1, close: E('6b') + 0.1 };
export const c6 = { inicio: 50.4, fim: T.duracao, criar: st => ({ desenhar(t) {
  const xa = lerp(900, 540, easeOut(prog(t, S6.entra, S6.para)));
  base(N, xa, 1830, t, 2); if (t < S6.para) N.walk = t * 4; N.olhar = [0, -0.05]; N.exp = 'preocupado'; N.palp = 0.25; N.boca = 'reta';
  const ga = sstep(S6.antigo, S6.antigo + 1.4, t) * (1 - sstep(S6.some, S6.sumiu, t)) * 0.5;
  base(A, 540, 1830, t, 1); A.boca = 'sorriso'; A.olhar = [0, -0.05]; A.alpha = ga;
  if (t > S6.mao) { const k = easeInOut(prog(t, S6.mao, S6.mao + 1.2)); N.ik(1, lerp(60, 70, k), lerp(-96, -300, k), true); A.ik(1, lerp(94, 90, k), lerp(-96, -300, k), true); N.mareja = k * 0.9; }
  if (t > S6.fecha) { N.exp = 'fechado'; N.mareja = 0.9; N.headTilt = -0.05; const k = easeInOut(prog(t, S6.fecha, S6.close)); N.ik(1, lerp(70, 64, k), lerp(-300, -96, k), true); }
  if (t > S6.close) { N.exp = 'preocupado'; N.palp = 0.5; N.mareja = 1; N.olhar = [0, 0.2]; N.piscar = 0; }
  const [hx, hy] = N.cabeca();
  let cv;
  if (t < S6.antigo) cv = [lerp(700, 540, prog(t, S6.entra, S6.para)), 1320, 1.25];
  else if (t < S6.close) { const k = easeInOut(prog(t, S6.antigo, S6.close)); cv = [540, lerp(1320, hy + 80, k), lerp(1.25, 2.3, k)]; }
  else { const k = easeInOut(prog(t, S6.close, T.duracao)); cv = [hx, hy + 10, lerp(3.0, 3.7, k)]; }
  cam(st, ...cv);
  quarto(st, t, { lua: 1, extra: c => { N.draw(c, t); if (ga > 0.01) { A.draw(c, t); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1350, 520, '#ffc070', ga * 0.6); c.restore(); } molduraEspelho(c, 540, 900, 1960, 700); } });
  frio(st, 1 - ga * 0.5); if (ga > 0.01) quente(st, ga);
  vidro(st, 1, t); poeiraLuz(st.c, 0, W, 0, H, t, 0.5, 30);
} }) };
