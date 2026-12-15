// RESPIRAÇÃO NA CORRIDA — animação educativa (comédia adulta), planos sincronizados com a narração de tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, OUT } from '../../../motor/desenho.js';
import { parque, PISO, poeiraPe, linhasVel, pulmao, traqueia, coracao, velocimetro, diagramaAr, ondaResp, mala } from '../../../cenarios/corrida.js';
import { corredorR, amigoR, correr } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { const f = L[n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const R = corredorR(), A = amigoR();
const TODOS = [R, A];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; Q.walk = null; Q.mareja = 0; Q.suor = 0; Q.pupila = 1; Q.headTilt = 0; Q.rostoX = 0; Q.squash = 0; Q.veia = 0; Q.vermelho = 0; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.3, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 3.3, o); Q.olhar = [0.6, 0]; Q.rostoX = 10; return Q; }
const VEL = (k, vel, s = 1) => 41 * k * vel * s;      // velocidade no chão para o ciclo de corrida
// corredor correndo: posição x0 + v·(t − a)
function corre(Q, x, t, { vel = 10, k = 0.8, lean = 0.08, o = 0, braco = 1, y = PISO, s = null } = {}) { base(Q, x, y, t, o); if (s) Q.s = s; correr(Q, t * vel + o, { k, lean, braco }); return Q; }
// poeira em cada pisada (o apoio começa quando a fase do pé passa por 0)
function pisadas(c, Q, t, vel, s = 1, o = 0) { for (const side of [-1, 1]) { const p = t * vel + o + (side > 0 ? Math.PI : 0), dt = (((p % TAU) + TAU) % TAU) / vel; poeiraPe(c, Q.toWorld(Q.pernas[side < 0 ? 0 : 1].p[0], 0)[0], PISO + 6, dt, s); } }
// respiração ofegante (boca abre e fecha rápido)
function ofega(Q, t, f = 9, forte = 1) { const s = Math.sin(t * f); Q.boca = s > 0.2 ? (forte > 0.6 ? 'grito' : 'aberta') : s > -0.5 ? 'aberta' : 'meia'; }
// dublagem
function labios(Q, t, n, { forte = 0 } = {}) {
  const f = L[n]; if (t < f.inicio || t > f.fim) return false;
  const u = t - f.inicio, k = Math.sin(u * 17) + 0.7 * Math.sin(u * 10.3 + 1);
  Q.boca = forte ? (k > 0.2 ? 'grito' : 'aberta') : (k > 0.7 ? 'aberta' : k > -0.4 ? 'meia' : 'reta');
  return true;
}
// polegar para cima
const joinha = (pele = '#fbf7ef') => (c, s) => { c.save(); rrect(c, -10, -46, 20, 38, 10, pele, { lw: 4 }); rrect(c, -16, -12, 32, 28, 10, pele, { lw: 4 }); c.restore(); };
// janela de "raio-x" presa ao peito do personagem (coordenadas do mundo)
function raioX(c, Q, r, t, fn, { a = 1, dy = -190 } = {}) {
  if (a <= 0.01) return;
  const [x, y] = Q.toWorld(0, dy);
  c.save(); c.globalAlpha *= a;
  glow(c, x, y, r * 1.6, '#5ad8ff', 0.35);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  const g = c.createRadialGradient(x, y, r * 0.1, x, y, r); g.addColorStop(0, '#1c4a6a'); g.addColorStop(1, '#081624'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  for (let k = -6; k <= 6; k++) { line(c, [[x - r, y + k * r / 6], [x + r, y + k * r / 6]], 'rgba(120,220,255,0.08)', 2); line(c, [[x + k * r / 6, y - r], [x + k * r / 6, y + r]], 'rgba(120,220,255,0.08)', 2); }
  // costelas
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(x + s * 14, y - r * 0.55 + k * r * 0.24); cc.quadraticCurveTo(x + s * r * 0.9, y - r * 0.6 + k * r * 0.24, x + s * r * 0.85, y - r * 0.25 + k * r * 0.26); }, null, { stroke: 'rgba(200,240,255,0.18)', lw: 10 });
  fn(c, x, y);
  c.restore();
  circle(c, x, y, r, null, { stroke: '#9fe8ff', lw: 6 });
  c.restore();
}
// balão de fala sem texto: baforadas de cansaço (quebra = 0..1 se despedaça)
function balao(c, x, y, s, t, { quebra = 0, conteudo = 'bafo' } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (quebra <= 0) {
    shape(c, cc => { cc.ellipse(0, 0, 150, 96, 0, 0, TAU); }, '#ffffff', { lw: 6 });
    shape(c, cc => { cc.moveTo(-70, 70); cc.lineTo(-120, 150); cc.lineTo(-20, 86); }, '#ffffff', { lw: 6 }); ellipse(c, -50, 74, 40, 14, '#ffffff', { stroke: null });
    if (conteudo === 'bafo') for (let i = 0; i < 3; i++) { const u = (t * 2.4 + i / 3) % 1; c.save(); c.globalAlpha = 1 - u; circle(c, -70 + i * 70, 10 - u * 30, 18 + u * 16, '#cfd8e4', { stroke: '#9aa4b4', lw: 3 }); c.restore(); }
  } else {
    const r = rng(9);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, px = Math.cos(a) * 90, py = Math.sin(a) * 56, d = quebra * quebra; c.save(); c.translate(px + px * d * 0.6, py + d * 900 * (0.6 + r() * 0.6)); c.rotate(d * (r() - 0.5) * 6); poly(c, [[-40, -30], [40 - r() * 20, -36], [46, 30], [-30 + r() * 20, 40]], '#ffffff', { lw: 5 }); c.restore(); }
  }
  c.restore();
}
// indicador de passos (sem texto): 2 bolinhas azuis = inspira, 2 laranjas = expira
function passos4(c, x, y, i, k = 1) {
  for (let j = 0; j < 4; j++) { const on = j === i, col = j < 2 ? '#5ad8ff' : '#ffa040', rr = on ? 34 : 22; if (on) glow(c, x + (j - 1.5) * 110, y, 90, col, 0.8 * k); circle(c, x + (j - 1.5) * 110, y, rr, on ? col : mix(col, '#1a2030', 0.55), { stroke: '#ffffff', lw: on ? 6 : 3, alpha: k }); }
}
// ar entrando (azul) / saindo (morno) pela boca e nariz
function arFluxo(c, Q, t, { entra = 1, sai = 0, nariz = 1, boca = 1, k = 1 } = {}) {
  const [hx, hy] = Q.cabeca(), s = Q.s * 0.94, fl = Q.flip;
  const alvos = []; if (nariz) alvos.push([hx + fl * 14 * s, hy + 20 * s]); if (boca) alvos.push([hx + fl * 12 * s, hy + 44 * s]);
  for (const [ax, ay] of alvos) for (let i = 0; i < 7; i++) {
    const u = (t * 1.6 + i / 7) % 1;
    if (entra > 0) { const px = lerp(ax + fl * 300 * s, ax, u), py = ay + Math.sin(u * 7 + i) * 18 * s * (1 - u); c.save(); c.globalAlpha = entra * k * Math.min(1, u * 4) * 0.9; circle(c, px, py, 7 * s, '#bff0ff', { stroke: null }); glow(c, px, py, 20 * s, '#9fe4ff', 0.5); c.restore(); }
    if (sai > 0) { const px = lerp(ax, ax + fl * 260 * s, u), py = ay + 20 * s * u + Math.sin(u * 6 + i) * 14 * s; c.save(); c.globalAlpha = sai * k * (1 - u) * 0.7; circle(c, px, py, (8 + 16 * u) * s, '#ffe2c4', { stroke: null }); c.restore(); }
  }
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'dia') => SH.push({ a, fn, luzKey });

// ================= 1. OS PULMÕES PEDINDO DEMISSÃO =================
shot(0, (st, t, u, a, b) => {   // plano aberto: ele corre tranquilo, manhã no parque
  const x = 200 + VEL(0.75, 9.5) * t;
  cam(st, x + 60 - 40 * u, lerp(1330, 1390, u), lerp(1.3, 1.5, u));
  parque(st, t, { por: 0.08, desf: 1, extra: c => { corre(R, x, t, { vel: 9.5, k: 0.75, lean: 0.06 }); R.boca = 'sorriso'; R.olhar = [0.8, -0.1]; R.draw(c, t); } });
});
shot(pal('n1', 4), (st, t, u, a, b) => {   // "e, em poucos minutos": tênis de perto; o céu e o sol correm (o tempo passa)
  const x = 200 + VEL(0.75, 9.5) * t, sv = lerp(0.7, 0.55, u);
  cam(st, x + 40, 1500, 2.4, [0, 0], -0.03);
  parque(st, t, { por: lerp(0.05, 0.3, u), tc: t * 25, desf: 1.6, extra: c => { corre(R, x, t, { vel: 9.5, k: sv, lean: 0.05 }); R.gotas = sstep(0.4, 0.8, u); R.suor = R.gotas; R.draw(c, t);
    pisadas(c, R, t, 9.5, 0.9); } });
});
shot(pal('n1', 8), (st, t, u, a, b) => {   // "parece que...": o rosto vai de sorriso a exausto
  const x = 200 + VEL(0.6, 8) * t;
  corre(R, x, t, { vel: 8, k: 0.62, lean: lerp(0.06, 0.18, u) });
  const k = sstep(0.1, 0.6, u); R.suor = k; R.gotas = k; R.vermelho = 0.5 * k; R.olhoTam = lerp(1.02, 1.3, k); R.pupila = lerp(1, 0.6, k); R.exp = k > 0.3 ? 'preocupado' : 'normal';
  if (k > 0.3) ofega(R, t, 12, 1); else R.boca = 'sorriso'; R.lingua = sstep(0.6, 0.9, u) * 0.6; R.olhar = [0.5, 0.1];
  const [hx, hy] = R.cabeca(); cam(st, hx + 20, hy + 60, lerp(2.4, 2.9, u), shake(t, 0.02 * k));
  parque(st, t, { por: 0.3, desf: 2, extra: c => R.draw(c, t) });
}, 'dia');
shot(pal('n1', 11), (st, t, u, a, b) => {   // "pulmões estão pedindo demissão?": raio-x — pulmões de gravata fazendo as malas
  const x = 200 + VEL(0.6, 8) * t;
  corre(R, x, t, { vel: 8, k: 0.6, lean: 0.14 }); R.suor = 1; R.gotas = 1; R.vermelho = 0.5; ofega(R, t, 12, 1); R.olhoTam = 1.3; R.exp = 'preocupado';
  const [cx, cy] = R.toWorld(0, -190); cam(st, cx + 10, cy - 10, lerp(2.7, 3.2, u));
  const dem = pal('n1', 14);
  parque(st, t, { por: 0.3, desf: 2.2, extra: c => { R.draw(c, t);
    raioX(c, R, 150, t, (cc, x0, y0) => {
      const m = easeBack(prog(t, dem - 0.35, dem + 0.1));
      traqueia(cc, x0, y0 + 84, 0.46);
      for (const k of [-1, 1]) pulmao(cc, x0 + k * 58, y0 + 80, 0.46, t, { lado: k, infla: 1 + 0.08 * Math.sin(t * 12), exp: 'raiva', olhar: [-k * 0.6, -0.2], malaK: m, suor: 0.8 });
    }, { a: easeOut(prog(t, a, a + 0.25)) });
  } });
});
const POP = I('n1') + 0.15 + (E('n1') - I('n1'));   // ~ fim da pergunta
shot(E('n1') - 0.05, (st, t, u, a, b) => {   // POP! os pulmões saltam do peito com as malas
  const tp = a + 0.25, xs = 200 + VEL(0.6, 8) * a;   // ele freia
  const x = xs + 80 * easeOut(prog(t, a, a + 0.4));
  base(R, x, PISO, t, 0); correr(R, a * 8 + Math.min(t - a, 0.3) * 8, { k: 0.6 * (1 - prog(t, a, a + 0.4)), lean: 0.12 * (1 - prog(t, a, a + 0.5)) });
  const pop = t > tp; R.exp = pop ? 'choque' : 'preocupado'; R.olhoTam = pop ? 1.45 : 1.3; R.pupila = pop ? 0.45 : 0.7; R.boca = pop ? 'o' : 'aberta'; R.suor = 1; R.squash = pop ? 0.06 * Math.exp(-(t - tp) * 6) : 0;
  R.ik(-1, -70, -150 + (pop ? -60 : 0), true); R.ik(1, 70, -150 + (pop ? -60 : 0), true);
  const k = impulse(t, tp, 0.35, 0.25);
  cam(st, x + 160, 1360, 1.75, shake(t, k));
  parque(st, t, { por: 0.3, desf: 1.3, extra: c => {
    R.draw(c, t);
    const [cx, cy] = R.toWorld(0, -190);
    if (pop) { const v = prog(t, tp, tp + 0.55); for (const kk of [-1, 1]) { const tx = x + 200 + (kk + 1) * 120, px = lerp(cx, tx, easeOut(v)), py = lerp(cy, PISO - 230 * 0.42, v) - Math.sin(v * Math.PI) * 260; pulmao(c, px, py, 0.42, t, { lado: kk, exp: 'raiva', malaK: 1, pernas: v > 0.8 ? 1 : 0, olhar: [1, 0], anda: v > 0.95 ? (t - tp) * 9 : null }); }
      const f = prog(t, tp, tp + 0.25); if (f < 1) { c.save(); c.globalAlpha = 1 - f; for (let i = 0; i < 10; i++) { const ang = i / 10 * TAU; line(c, [[cx + Math.cos(ang) * 40 * (1 + f * 3), cy + Math.sin(ang) * 40 * (1 + f * 3)], [cx + Math.cos(ang) * 90 * (1 + f * 3), cy + Math.sin(ang) * 90 * (1 + f * 3)]], '#ffffff', 10); } glow(c, cx, cy, 200, '#ffffff', 1 - f); c.restore(); } }
  } });
});
shot(pal('n2', 1), (st, t, u, a, b) => {   // "Talvez...": sem pulmões — língua de fora, olhos saltados, desesperado
  base(R, 600, PISO, t, 0); R.lean = 0.2; R.ik(-1, -30, -40, true); R.ik(1, 40, -46, true); R.pernas = [{ p: [-50, 0], j: [-20, -84] }, { p: [50, 0], j: [70, -80] }];
  R.exp = 'choque'; R.olhoTam = 1.5 + 0.08 * Math.sin(t * 30); R.pupila = 0.35; R.boca = 'grito'; R.lingua = 1; R.suor = 1; R.gotas = 1; R.vermelho = 0.3; R.tremor = 1.2; R.olhar = [0.4, 0.2];
  const [hx, hy] = R.cabeca(); cam(st, hx, hy + 40, lerp(3.0, 3.4, u), shake(t, 0.03));
  parque(st, t, { por: 0.3, desf: 2.4, extra: c => { R.draw(c, t); // peito "murcho"
    const [cx, cy] = R.toWorld(0, -185); c.save(); c.globalAlpha = 0.25; ellipse(c, cx, cy, 40, 30, '#1a1424', { stroke: null }); c.restore(); } });
});
shot(pal('n2', 4), (st, t, u, a, b) => {   // "...cometendo alguns erros": os pulmões vão embora; um aponta o dedo pra ele
  const x0 = 700, ls = (t - a);
  cam(st, lerp(760, 820, u), 1430, 1.65, [0, 0], 0.01);
  parque(st, t, { por: 0.3, desf: 1.4, extra: c => {
    // ele ajoelhado ao fundo, estendendo a mão
    base(R, 520, PISO + 70, t, 0); R.pernas = [{ p: [-90, -70], j: [20, -76] }, { p: [-50, -72], j: [56, -80] }]; R.ik(1, 150, -250 + Math.sin(t * 3) * 10, false); R.ik(-1, -40, -90, true);
    R.exp = 'preocupado'; R.mareja = 1; R.boca = 'triste'; R.lingua = 0.4; R.olhar = [1, -0.1]; R.suor = 1; R.draw(c, t);
    for (const k of [-1, 1]) { const vira = k > 0 && ls > 0.6 && ls < 1.6; const px = x0 + 150 + (k + 1) * 95 + ls * 150 - (k > 0 ? clamp(ls - 0.6, 0, 1) * 150 : 0);
      pulmao(c, px, PISO - 230 * 0.62, 0.62, t, { lado: k, exp: 'raiva', malaK: 1, pernas: 1, anda: vira ? null : t * 9 + k, olhar: vira ? [-1, 0] : [1, 0], aponta: vira ? easeOut(prog(ls, 0.6, 0.9)) : 0 }); }
  } });
});

// ================= 2. COMEÇANDO RÁPIDO DEMAIS =================
const LARG = 3000, ESTOURO = pal('n3', 2) + 0.2;
shot(I('n3') - 0.25, (st, t, u, a, b) => {   // "Primeiro:" agachado na linha de largada, olhar de final olímpica
  base(R, LARG, PISO + 50, t, 0); R.lean = 0.32; R.pernas = [{ p: [-120, -36], j: [-40, -100] }, { p: [40, -52], j: [96, -120] }];
  R.ik(-1, 70, -60, false); R.ik(1, 120, -56, false); R.exp = 'raiva'; R.palp = 0.3; R.olhoTam = 0.95; R.olhar = [1, -0.4]; R.rostoX = 16; R.boca = 'reta'; R.veia = sstep(a + 0.4, a + 0.8, t); R.headTilt = -0.08; R.suor = 0.6;
  const [hx, hy] = R.toWorld(0, -120); cam(st, hx - 10, hy - 20, lerp(2.0, 2.3, u), [0, 0], -0.04);
  parque(st, t, { por: 0.15, desf: 1.6, extra: c => { rrect(c, LARG + 60, 1480, 12, 260, 0, '#ffffff', { stroke: null }); R.draw(c, t); } });
  st.overlay('#000', 0.15 * (1 - u));
});
shot(ESTOURO, (st, t, u, a, b) => {   // explosão de largada: poeira, câmera treme
  const v = VEL(1.7, 20), x = LARG + v * Math.pow(t - a, 1.3);
  corre(R, x, t, { vel: 20, k: 1.7 * sstep(a, a + 0.25, t) + 0.2, lean: 0.3 }); R.exp = 'raiva'; R.boca = 'grito'; R.bochecha = 0.4; R.veia = 1; R.olhar = [1, 0];
  cam(st, lerp(LARG + 180, x + 120, 0.65), 1380, 1.65, shake(t, impulse(t, a, 0.3, 0.3)));
  parque(st, t, { por: 0.15, desf: 1.6, extra: c => { rrect(c, LARG + 60, 1480, 12, 260, 0, '#ffffff', { stroke: null });
    for (let i = 0; i < 12; i++) { const ff = prog(t, a, a + 0.8), ang = Math.PI + (i / 11) * Math.PI * 0.6; c.save(); c.globalAlpha = (1 - ff) * 0.8; circle(c, LARG + Math.cos(ang) * 200 * ff, PISO + Math.sin(ang) * 120 * ff, 20 + 50 * ff, '#f0d8c8', { stroke: null }); c.restore(); }
    R.draw(c, t); linhasVel(c, x - 80, 1330, 7, 500, t, 0.8); } });
});
shot(pal('n3', 6), (st, t, u, a, b) => {   // "...logo no começo": sprint de final olímpica, bochechas balançando
  const x = 6000 + VEL(1.7, 21) * t;
  corre(R, x, t, { vel: 21, k: 1.7, lean: 0.28 }); R.exp = 'raiva'; R.boca = 'grito'; R.bochecha = 0.6; R.veia = 1; R.olhar = [1, 0]; R.gotas = 0.7; R.rostoX = 12 + Math.sin(t * 40) * 4;
  cam(st, x + 90, 1350, lerp(1.9, 2.2, u), shake(t, 0.05));
  parque(st, t, { por: 0.15, desf: 2.6, extra: c => { R.draw(c, t); linhasVel(c, x - 90, 1300, 9, 600, t, 0.9); } });
});
shot(I('n4'), (st, t, u, a, b) => {   // "Quando você ultrapassa seu condicionamento": velocímetro estoura o vermelho
  const x = 9000 + VEL(1.7, 21) * t;
  cam(st, x + 100, 1350, 1.6, shake(t, 0.02 + 0.05 * sstep(0.6, 1, u)));
  parque(st, t, { por: 0.15, desf: 4, extra: c => { corre(R, x, t, { vel: 21, k: 1.7, lean: 0.28 }); R.exp = 'raiva'; R.boca = 'grito'; R.alpha = 0.6; R.draw(c, t); } });
  st.overlay('#0a0c14', 0.35);
  st.camada(0, c => { const v = lerp(0.3, 0.98, easeInOut(prog(t, a + 0.2, b - 0.3))); velocimetro(c, 540, 900, 330, v, t, { tremor: sstep(0.7, 0.9, v) * 3, fumaca: sstep(0.85, 1, v) }); });
});
shot(pal('n4', 5), (st, t, u, a, b) => {   // "seu corpo precisa de mais oxigênio": rosto suado, boca escancarada
  const x = 12000 + VEL(1.4, 18) * t;
  corre(R, x, t, { vel: 18, k: 1.4, lean: 0.24 }); R.exp = 'preocupado'; ofega(R, t, 16, 1); R.lingua = 0.5; R.suor = 1; R.gotas = 1; R.vermelho = 0.7; R.olhoTam = 1.35; R.pupila = 0.55; R.olhar = [0.4, -0.2];
  const [hx, hy] = R.cabeca(); cam(st, hx + 10, hy + 30, lerp(3.3, 3.7, u), shake(t, 0.03));
  parque(st, t, { por: 0.15, desf: 3, extra: c => { R.draw(c, t); for (let i = 0; i < 8; i++) { const v = (t * 2.2 + i / 8) % 1; circle(c, hx - 60 - v * 260, hy - 40 + i * 10 + v * v * 120, 7, '#8fd8ff', { lw: 3, alpha: 1 - v }); } } });
});
shot(pal('n4', 11), (st, t, u, a, b) => {   // "e sua respiração acelera": raio-x — coração disparado e pulmões bufando
  const x = 15000 + VEL(1.4, 18) * t;
  corre(R, x, t, { vel: 18, k: 1.4, lean: 0.2 }); R.exp = 'preocupado'; ofega(R, t, 16, 1); R.suor = 1; R.vermelho = 0.6;
  const [cx, cy] = R.toWorld(0, -190); cam(st, cx + 10, cy, lerp(3.0, 3.4, u), shake(t, 0.02));
  parque(st, t, { por: 0.15, desf: 3, extra: c => { R.draw(c, t);
    raioX(c, R, 160, t, (cc, x0, y0) => {
      traqueia(cc, x0, y0 + 74, 0.38);
      for (const k of [-1, 1]) pulmao(cc, x0 + k * 50, y0 + 70, 0.38, t, { lado: k, infla: 1 + 0.16 * Math.sin(t * 22), exp: 'cansado', frouxa: 1, suor: 1, olhar: [0, 0.2] });
      coracao(cc, x0 + 6, y0 + 46, 0.34, t, { bpm: 230, exp: 'panico', suor: 1, linhas: 1 });
    });
  } });
});

// ================= 3. NARIZ E BOCA =================
function narizSo(Q, t) { Q.boca = 'reta'; Q.bochecha = 0.9; Q.vermelho = 0.55 + 0.1 * Math.sin(t * 6); Q.narina = 0.6 + 0.4 * Math.abs(Math.sin(t * 9)); Q.exp = 'raiva'; Q.olhoTam = 1.15; Q.suor = 1; Q.gotas = 0.8; Q.olhar = [0.5, 0]; }
function natural(Q, t) { const s = Math.sin(t * 4.5); Q.boca = s > 0 ? 'meia' : 'reta'; Q.exp = 'normal'; Q.palp = 0.15; Q.olhar = [0.6, -0.1]; Q.narina = 0.2; }
shot(I('n5') - 0.2, (st, t, u, a, b) => {   // "Segundo": só pelo nariz — boca selada, bochecha estufada, narinas abrindo
  const x = 20000 + VEL(1.0, 12) * t;
  corre(R, x, t, { vel: 12, k: 1.0, lean: 0.12 }); narizSo(R, t); R.tremor = 0.4;
  const [hx, hy] = R.cabeca(); cam(st, hx + 10, hy + 20, lerp(3.6, 4.0, u));
  parque(st, t, { por: 0.12, desf: 3, extra: c => { R.draw(c, t); arFluxo(c, R, t, { entra: 0.6, boca: 0, k: 0.6 }); } });
});
function metade(st, lado, fn) { const c = st.c; c.save(); c.beginPath(); c.rect(lado < 0 ? 0 : 540, 0, 540, H); c.clip(); fn(); c.restore(); }
shot(pal('n5', 4), (st, t, u, a, b) => {   // tela dividida: só nariz (sofrendo) × nariz e boca (tranquilo)
  const x = 24000 + VEL(1.0, 12) * t;
  metade(st, -1, () => { cam(st, x + 270 / 1.9 - 30, 1420, 1.9); parque(st, t, { por: 0.12, desf: 1.8, extra: c => { corre(R, x, t, { vel: 12, k: 1.0, lean: 0.14 }); narizSo(R, t); R.tremor = 0.5; R.draw(c, t); arFluxo(c, R, t, { entra: 0.6, boca: 0, k: 0.5 }); } }); });
  metade(st, 1, () => { cam(st, x + 60 - 270 / 1.9 - 30, 1420, 1.9); parque(st, t + 3, { por: 0.12, desf: 1.8, extra: c => { corre(R, x + 60, t, { vel: 12, k: 1.0, lean: 0.1, o: 1.2 }); natural(R, t); R.draw(c, t); arFluxo(c, R, t, { entra: 1, k: 1 }); } }); });
  st.camada(0, c => { rrect(c, 534, 0, 12, H, 0, '#ffffff', { stroke: null }); glow(c, 540, 960, 300, '#ffffff', 0.15); });
});
shot(I('n6'), (st, t, u, a, b) => {   // "Durante uma corrida mais intensa": o do lado direito ultrapassa e dá de ombros
  const x = 30000 + VEL(1.25, 15) * t;
  metade(st, -1, () => { cam(st, x + 270 / 1.7 - 30, 1420, 1.7); parque(st, t, { por: 0.12, desf: 2, extra: c => { corre(R, x - 120 * u, t, { vel: 13, k: 1.05, lean: 0.16 }); narizSo(R, t); R.vermelho = 0.8; R.olhoTam = 1.3; R.tremor = 0.8; R.draw(c, t); arFluxo(c, R, t, { entra: 0.5, boca: 0, k: 0.4 }); } }); });
  metade(st, 1, () => { cam(st, x - 270 / 1.7 + 10, 1420, 1.7); parque(st, t + 3, { por: 0.12, desf: 2, extra: c => { corre(R, x + 120 * u, t, { vel: 15, k: 1.25, lean: 0.14, o: 1.2 }); natural(R, t); R.boca = Math.sin(t * 7) > 0 ? 'aberta' : 'meia'; R.olhar = [-0.7, 0]; if (u > 0.55) { R.olhar = [-0.8, 0]; R.palp = 0.35; } R.draw(c, t); arFluxo(c, R, t, { entra: 1, sai: 0.6 }); } }); });
  st.camada(0, c => rrect(c, 534, 0, 12, H, 0, '#ffffff', { stroke: null }));
});
shot(pal('n6', 5), (st, t, u, a, b) => {   // "respirar pela boca também é normal": diagrama — ar pelo nariz e pela boca até os pulmões
  cam(st, 560, lerp(940, 980, u), lerp(1.0, 1.06, u));
  st.mundo(c => {
    const g = c.createLinearGradient(0, -400, 0, 2400); g.addColorStop(0, '#163a5a'); g.addColorStop(1, '#08121e'); c.fillStyle = g; c.fillRect(-800, -800, 2700, 3500);
    for (let k = -10; k <= 30; k++) { line(c, [[-800, k * 100], [1900, k * 100]], 'rgba(120,220,255,0.06)', 2); line(c, [[k * 100, -800], [k * 100, 2700]], 'rgba(120,220,255,0.06)', 2); }
    glow(c, 560, 1000, 900, '#3ab0e8', 0.2);
    const ab = 0.4 + 0.6 * Math.abs(Math.sin(t * 3));
    diagramaAr(c, 400, 420, 1.0, t, { bocaAberta: ab, infla: 1 + 0.1 * Math.sin(t * 3), boca: sstep(a + 0.4, a + 0.9, t), nariz: 1 });
  });
}, 'escuro');

// ================= 4. SINCRONIZANDO RESPIRAÇÃO E PASSOS =================
shot(I('n7') - 0.2, (st, t, u, a, b) => {   // "Terceiro: ritmo confortável" — trote leve, sorriso, luz dourada
  const x = 40000 + VEL(0.8, 9) * t;
  corre(R, x, t, { vel: 9, k: 0.8, lean: 0.07 }); natural(R, t); R.boca = 'sorriso'; R.olhar = [0.8, -0.1];
  cam(st, x + 40, lerp(1340, 1300, u), lerp(1.75, 1.95, u));
  parque(st, t, { por: 0.35, desf: 1.5, extra: c => R.draw(c, t) });
}, 'tarde');
const PASSO = 0.36, VP = Math.PI / PASSO;   // um passo a cada 0,36 s (ciclo de corrida = 2 passos)
shot(pal('n7', 7), (st, t, u, a, b) => {   // "...padrão que acompanhe seus passos": câmera no chão, pisadas no ritmo + onda
  const x = 45000 + VEL(0.85, VP) * t;
  corre(R, x, t, { vel: VP, k: 0.85, lean: 0.08 }); natural(R, t);
  cam(st, x + 30, 1520, 2.5, [0, 0], 0.02);
  parque(st, t, { por: 0.35, desf: 2, extra: c => { R.draw(c, t);
    pisadas(c, R, t, VP, 1.2); } });
  st.camada(0, c => ondaResp(c, -40, 1120, 760, 90, t, { fase: (t * VP / Math.PI) * 1 - 0.5 + 0 * u, a: sstep(a, a + 0.5, t) }));
}, 'tarde');
// passo atual 0..3 (inspira 0,1 · expira 2,3)
const passoN = t => Math.floor(t / PASSO) % 4;
shot(I('n8') - 0.1, (st, t, u, a, b) => {   // "inspirar por dois passos e expirar por dois": raio-x enche e esvazia + 4 bolinhas
  const x = 50000 + VEL(0.85, VP) * t, n = passoN(t), fase = ((t / PASSO) % 4) / 4, inf = fase < 0.5 ? easeInOut(fase * 2) : 1 - easeInOut((fase - 0.5) * 2);
  corre(R, x, t, { vel: VP, k: 0.85, lean: 0.08 }); natural(R, t); R.boca = n < 2 ? 'meia' : 'aberta';
  const [cx, cy] = R.toWorld(0, -230); cam(st, cx + 20, cy + 40, 2.25);
  parque(st, t, { por: 0.38, desf: 2.2, extra: c => { R.draw(c, t); arFluxo(c, R, t, { entra: n < 2 ? 1 : 0, sai: n >= 2 ? 1 : 0 });
    raioX(c, R, 118, t, (cc, x0, y0) => { traqueia(cc, x0, y0 + 56, 0.29); for (const k of [-1, 1]) pulmao(cc, x0 + k * 38, y0 + 52, 0.29, t, { lado: k, infla: 0.86 + 0.3 * inf, exp: 'feliz' }); });
  } });
  st.camada(0, c => passos4(c, 540, 1600, n, sstep(a, a + 0.3, t)));
}, 'tarde');
shot(pal('n8', 6), (st, t, u, a, b) => {   // "e expirar por dois": pés de perto batendo no ritmo das bolinhas
  const x = 55000 + VEL(0.85, VP) * t, n = passoN(t);
  corre(R, x, t, { vel: VP, k: 0.85, lean: 0.08 });
  cam(st, x + 20, 1500, 2.9, [0, 0], -0.02);
  parque(st, t, { por: 0.4, desf: 2.4, extra: c => { R.draw(c, t);
    pisadas(c, R, t, VP, 1.3); } });
  st.camada(0, c => { ondaResp(c, -40, 1120, 620, 80, t, { fase: t / PASSO - 0.5, a: 0.9, cor1: n < 2 ? '#9fe4ff' : '#ffb060' }); passos4(c, 540, 1600, n); });
}, 'tarde');
shot(I('n9') - 0.05, (st, t, u, a, b) => {   // "Mas não precisa forçar essa contagem": vira robô contando… depois relaxa
  const solta = pal('n9', 4), rel = sstep(solta, solta + 0.4, t), x = 60000 + VEL(0.85, VP) * t;
  corre(R, x, t, { vel: VP, k: lerp(0.5, 0.8, rel), lean: lerp(-0.02, 0.08, rel), braco: lerp(0.3, 1, rel) });
  if (rel < 0.5) { R.exp = 'raiva'; R.olhoTam = 1.25; R.pupila = 0.5; R.boca = 'tremendo'; R.olhar = [Math.sin(t * 18) * 0.6, 0.2]; R.veia = 1; R.tremor = 0.6; R.ik(1, 60, -330 + Math.sin(t * VP) * 10, false); }
  else { R.exp = 'feliz'; R.boca = 'sorriso'; R.headTilt = Math.sin(t * 4) * 0.06; R.ik(1, 110, -250, false); R.ik(-1, -110, -250, false); }
  const [hx, hy] = R.cabeca(); cam(st, hx + 20, hy + 130, lerp(2.0, 2.2, u));
  parque(st, t, { por: 0.42, desf: 2, extra: c => { R.draw(c, t);
    if (rel < 1) { c.save(); c.globalAlpha = 1 - rel; for (let i = 0; i < 8; i++) { const ang = t * 4 + i / 8 * TAU, col = i % 4 < 2 ? '#5ad8ff' : '#ffa040'; circle(c, hx + Math.cos(ang) * 150, hy - 40 + Math.sin(ang) * 60, 20, col, { stroke: '#ffffff', lw: 3 }); } c.restore(); }
  } });
}, 'tarde');

// ================= 5. TESTE DA CONVERSA =================
const DUO = 70000;
function amigo(c, x, t, { fala = null, olha = -1, k = 0.85, vel = 10, ri = 0 } = {}) {
  corre(A, x, t, { vel, k, lean: 0.07, o: 2.1, y: PISO - 70, s: 0.94 }); A.exp = 'normal'; A.boca = ri ? (Math.sin(t * 14) > 0 ? 'aberta' : 'sorriso') : 'sorriso'; A.olhar = [olha * 0.7, 0]; A.rostoX = olha * 10;
  if (fala) labios(A, t, fala); A.draw(c, t);
}
shot(I('a1') - 0.3, (st, t, u, a, b) => {   // o amigo encosta do lado, de boa: "E aí, como tá o treino?"
  const x = DUO + VEL(1.3, 15) * t, ax = x - 420 + 230 * easeOut(prog(t, a, a + 0.8));
  cam(st, x - 60, 1330, lerp(1.6, 1.75, u));
  parque(st, t, { por: 0.45, desf: 1.5, extra: c => {
    amigo(c, ax, t, { fala: 'a1', olha: 1, k: 1.0, vel: 12 });
    corre(R, x, t, { vel: 15, k: 1.3, lean: 0.2 }); R.exp = 'preocupado'; ofega(R, t, 14, 1); R.suor = 1; R.gotas = 0.8; R.vermelho = 0.5; R.olhar = [-0.6, 0]; R.rostoX = -4; R.draw(c, t);
  } });
}, 'tarde');
shot(I('c1') - 0.05, (st, t, u, a, b) => {   // "Tá... ah... tá...": não consegue responder
  const x = DUO + VEL(1.3, 15) * t;
  corre(R, x, t, { vel: 15, k: 1.3, lean: 0.2 }); R.exp = 'preocupado'; R.suor = 1; R.gotas = 1; R.vermelho = 0.75; R.olhoTam = 1.35; R.pupila = 0.55; R.olhar = [-0.5, 0]; R.rostoX = -6;
  const fala = labios(R, t, 'c1', { forte: 1 }); if (!fala) ofega(R, t, 14, 1); R.lingua = Math.sin(t * 7) > 0.3 ? 0.7 : 0.2;
  const [hx, hy] = R.cabeca(); cam(st, hx - 30, hy + 10, lerp(2.9, 3.2, u), shake(t, 0.02));
  parque(st, t, { por: 0.45, desf: 2.4, extra: c => { R.draw(c, t); balao(c, hx - 130, hy - 190, 0.5 * easeBack(prog(t, a + 0.2, a + 0.5)), t); } });
}, 'tarde');
shot(I('n10') - 0.1, (st, t, u, a, b) => {   // "E aqui vai uma dica importante:" câmera lenta, o amigo levanta a sobrancelha
  const tl = a + (t - a) * 0.18, x = DUO + VEL(1.3, 15) * tl;
  cam(st, x - 100, 1310, lerp(1.8, 2.1, easeInOut(u)), [0, 0], lerp(0, -0.03, u));
  parque(st, tl, { por: 0.45, desf: 2, extra: c => {
    corre(A, x - 190, tl, { vel: 12, k: 1.0, lean: 0.07, o: 2.1, y: PISO - 70, s: 0.94 }); A.olhar = [0.8, 0]; A.rostoX = 10; A.boca = 'lado'; A.sob = [-10, 4]; A.sobA = [0.1, -0.3]; A.draw(c, tl);
    corre(R, x, tl, { vel: 15, k: 1.3, lean: 0.2 }); R.exp = 'preocupado'; R.boca = 'grito'; R.lingua = 0.8; R.suor = 1; R.gotas = 1; R.vermelho = 0.75; R.olhoTam = 1.35; R.olhar = [-0.5, 0]; R.draw(c, tl);
  } });
  st.overlay('#1a2238', 0.18);
}, 'tarde');
shot(pal('n10', 6), (st, t, u, a, b) => {   // "se você não consegue falar uma frase curta enquanto corre": o balão se despedaça
  const x = DUO + 8000 + VEL(1.3, 15) * t;
  corre(R, x, t, { vel: 15, k: 1.3, lean: 0.2 }); R.exp = 'preocupado'; R.suor = 1; R.gotas = 1; R.vermelho = 0.75; R.olhoTam = 1.3; R.olhar = [-0.3, -0.3];
  const q = sstep(pal('n10', 12), pal('n10', 12) + 0.6, t); if (q > 0) { R.boca = 'o'; R.olhoTam = 1.45; R.pupila = 0.5; R.exp = 'choque'; } else labios(R, t, 'n10', { forte: 1 });
  const [hx, hy] = R.cabeca(); cam(st, hx - 80, hy - 60, 2.4);
  parque(st, t, { por: 0.45, desf: 2.4, extra: c => { R.draw(c, t); balao(c, hx - 150, hy - 220, 0.6 * easeBack(prog(t, a, a + 0.3)), t, { quebra: q, conteudo: 'bafo' }); } });
}, 'tarde');
shot(pal('n10', 15), (st, t, u, a, b) => {   // "provavelmente está correndo rápido demais": velocímetro sobre ele, no vermelho
  const x = DUO + 14000 + VEL(1.45, 17) * t;
  cam(st, x + 30, 1180, 1.45, shake(t, 0.015));
  parque(st, t, { por: 0.48, desf: 1.6, extra: c => {
    corre(A, x - 230, t, { vel: 12, k: 1.0, lean: 0.07, o: 2.1, y: PISO - 70, s: 0.94 }); A.olhar = [1, 0]; A.boca = 'reta'; A.draw(c, t);
    corre(R, x, t, { vel: 17, k: 1.45, lean: 0.22 }); R.exp = 'preocupado'; ofega(R, t, 15, 1); R.suor = 1; R.gotas = 1; R.vermelho = 0.7; R.draw(c, t);
    const [hx, hy] = R.cabeca(); velocimetro(c, hx + 10, hy - 330, 150, 0.9 + 0.04 * Math.sin(t * 3), t, { tremor: 2.5, fumaca: 0.8 }); line(c, [[hx + 10, hy - 180], [hx + 10, hy - 110]], 'rgba(255,255,255,0.5)', 4);
  } });
}, 'tarde');
const FREIA = I('n11');
shot(FREIA - 0.1, (st, t, u, a, b) => {   // "Diminua o ritmo": freia, a agulha volta pro verde
  const d = easeOut(prog(t, a, a + 1.0)), kk = lerp(1.45, 0.75, d), vv = lerp(17, 9, d);
  const x = DUO + 20000 + VEL(1.45, 17) * (t - a) * lerp(1, 0.6, d);
  cam(st, x + 40, 1180, 1.5);
  parque(st, t, { por: 0.5, desf: 1.6, extra: c => {
    corre(R, x, a * 17 / vv + (t - a), { vel: vv, k: kk, lean: lerp(0.22, 0.06, d) }); R.exp = d > 0.6 ? 'normal' : 'preocupado'; ofega(R, t, lerp(15, 6, d), 1 - d); R.suor = 1 - d * 0.5; R.vermelho = 0.7 * (1 - d);
    R.draw(c, t); if (d < 0.6) poeiraPe(c, R.x + 40, PISO + 4, (t - a) % 0.3, 1.3);
    const [hx, hy] = R.cabeca(); velocimetro(c, hx + 10, hy - 330, 150, lerp(0.92, 0.38, d), t, { tremor: 2 * (1 - d), fumaca: 0.8 * (1 - d) });
  } });
}, 'tarde');
shot(pal('n11', 3), (st, t, u, a, b) => {   // "recupere o fôlego": respira fundo, alívio
  const x = DUO + 26000 + VEL(0.75, 9) * t, inh = win(t, a, a + 0.6, a + 0.9, a + 1.3);
  corre(R, x, t, { vel: 9, k: 0.75, lean: 0.06 }); R.exp = inh > 0.3 ? 'fechado' : 'feliz'; R.boca = inh > 0.3 ? 'o' : 'sorriso'; R.headTilt = -0.08 * inh; R.headY = -6 * inh; R.suor = 0.3; R.squash = -0.03 * inh;
  const [hx, hy] = R.cabeca(); cam(st, hx + 10, hy + 70, lerp(2.6, 2.9, u));
  parque(st, t, { por: 0.52, desf: 2.4, extra: c => { R.draw(c, t); arFluxo(c, R, t, { entra: inh, sai: sstep(a + 1.1, a + 1.4, t), boca: 1, k: 1 }); c.save(); c.globalAlpha = inh * 0.6; glow(c, hx, hy + 200, 260, '#bff0ff', 0.5); c.restore(); } });
}, 'tarde');
shot(pal('n11', 6), (st, t, u, a, b) => {   // "e aumente a intensidade aos poucos": agulha sobe devagar até a marca
  const x = DUO + 30000 + VEL(0.85, 10) * t;
  cam(st, x - 40, 1220, lerp(1.35, 1.45, u));
  parque(st, t, { por: 0.55, desf: 1.4, extra: c => {
    amigo(c, x - 220, t, { olha: 1, k: 0.85, vel: 10 });
    corre(R, x, t, { vel: 10, k: lerp(0.75, 0.9, u), lean: 0.08 }); R.exp = 'normal'; R.boca = 'sorriso'; R.olhar = [0.8, -0.1]; R.draw(c, t);
    const [hx, hy] = R.cabeca(); velocimetro(c, hx + 10, hy - 320, 130, lerp(0.3, 0.46, easeInOut(u)), t);
  } });
}, 'tarde');
shot(I('c2') - 0.1, (st, t, u, a, b) => {   // "Agora sim. Tá tranquilo!" conversa normal + toca a mão do amigo
  const x = DUO + 34000 + VEL(0.85, 10) * t, toque = sstep(E('c2') - 0.1, E('c2') + 0.2, t);
  cam(st, x - 90, 1330, lerp(1.9, 2.05, u));
  parque(st, t, { por: 0.58, desf: 1.8, extra: c => {
    corre(A, x - 200, t, { vel: 10, k: 0.85, lean: 0.06, o: 2.1, y: PISO - 70, s: 0.94 }); A.olhar = [0.8, 0]; A.rostoX = 10; A.boca = t > E('c2') ? 'aberta' : 'sorriso'; A.exp = t > E('c2') ? 'feliz' : 'normal'; if (toque > 0) A.ik(1, lerp(60, 120, toque), lerp(-150, -250, toque), false); A.draw(c, t);
    corre(R, x, t, { vel: 10, k: 0.85, lean: 0.06 }); R.olhar = [-0.7, 0]; R.rostoX = -8; R.exp = 'normal'; if (!labios(R, t, 'c2')) R.boca = 'sorriso'; if (t > E('c2')) R.exp = 'feliz'; if (toque > 0) R.ik(-1, lerp(-60, -110, toque), lerp(-150, -250, toque), false); R.draw(c, t);
    if (toque > 0.9) { const [mx, my] = R.mao(-1); c.save(); c.globalAlpha = 1 - prog(t, E('c2') + 0.2, E('c2') + 0.6); for (let i = 0; i < 8; i++) { const ang = i / 8 * TAU; line(c, [[mx + Math.cos(ang) * 30, my + Math.sin(ang) * 30], [mx + Math.cos(ang) * 60, my + Math.sin(ang) * 60]], '#fff6c8', 6); } c.restore(); }
  } });
}, 'tarde');

// ================= 6. FINAL — PÔR DO SOL =================
shot(I('n12') - 0.2, (st, t, u, a, b) => {   // "Porque correr bem não é simplesmente correr rápido...": silhueta contra o sol
  const x = 120000 + VEL(0.8, 9) * t;
  cam(st, x - 40, lerp(1330, 1300, u), lerp(1.4, 1.55, u), [0, 0], 0);
  parque(st, t, { por: 1, desf: 1.2, extra: c => { corre(R, x, t, { vel: 9, k: 0.8, lean: 0.06 }); R.boca = 'sorriso'; R.olhar = [0.8, -0.1]; R.palp = 0.2; R.draw(c, t); } });
}, 'por');
shot(pal('n12', 8), (st, t, u, a, b) => {   // "é saber controlar o próprio ritmo": rosto sereno, luz dourada
  const x = 125000 + VEL(0.8, 9) * t;
  corre(R, x, t, { vel: 9, k: 0.8, lean: 0.06 }); R.boca = 'sorriso'; R.exp = 'normal'; R.palp = 0.25; R.olhar = [0.8, -0.2];
  const [hx, hy] = R.cabeca(); cam(st, hx + 30, hy + 50, lerp(2.6, 2.8, u));
  parque(st, t, { por: 1, desf: 2.6, extra: c => R.draw(c, t) });
}, 'por');
shot(E('n12') - 0.55, (st, t, u, a, b) => {   // câmera se afasta; ele vira pra câmera e faz joinha
  const para = a + 0.5, d = easeOut(prog(t, a, para)), x = 130000 + VEL(0.8, 9) * (a - 0) + VEL(0.8, 9) * (t - a) * (1 - d) * 0.5;
  base(R, x, PISO, t, 0);
  if (d < 1) correr(R, t * 9, { k: 0.8 * (1 - d), lean: 0.06 * (1 - d) });
  const j = easeBack(prog(t, para, para + 0.4));
  R.rostoX = lerp(10, 0, d); R.olhar = [lerp(0.8, 0, d), lerp(-0.1, 0, d)]; R.boca = 'sorriso'; R.exp = d > 0.8 ? 'feliz' : 'normal';
  if (j > 0) { R.ik(1, lerp(60, 130, j), lerp(-150, -290, j), false); R.maoD = joinha(); R.frente = [false, true]; }
  if (t > para + 0.6) R.piscar = (t - para) % 2 < 0.15 ? 1 : 0;
  const z = lerp(2.4, 1.15, easeInOut(prog(t, a, b - 0.3)));
  cam(st, x + 20, lerp(1250, 1180, u), z);
  parque(st, t, { por: 1, desf: 1, extra: c => R.draw(c, t) });
}, 'por');

// ---------- luz ----------
const LUZES = {
  dia: { dir: 1, sombra: 0.3, tinta: '#fff4e0', tintaA: 0.1, aro: 'rgba(255,240,210,0.9)', aroA: 0.55, topo: 0.16, proj: { a: 0.32, dx: 0.5, comp: 0.24, blur: 7 } },
  tarde: { dir: 1, sombra: 0.34, tinta: '#ffe2b8', tintaA: 0.16, aro: 'rgba(255,214,150,0.95)', aroA: 0.75, topo: 0.16, proj: { a: 0.36, dx: 0.9, comp: 0.3, blur: 7 } },
  por: { dir: -1, sombra: 0.5, tinta: '#ffb070', tintaA: 0.28, aro: 'rgba(255,196,120,1)', aroA: 1, topo: 0.1, proj: { a: 0.42, dx: 1.5, comp: 0.42, blur: 8 } },
  escuro: { dir: 1, sombra: 0.2, tinta: '#cfeaff', tintaA: 0.1, aro: 'rgba(160,230,255,0.8)', aroA: 0.4, topo: 0.1, proj: { a: 0, dx: 0.5, comp: 0.2, blur: 6 } },
};
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
SH.sort((p, q) => p.a - q.a);
export const CORTES = SH.map(s => s.a);
export const FINAL = E('n12') - 0.55;
const lim = [0, I('n3') - 0.25, I('n5') - 0.2, I('n7') - 0.2, I('a1') - 0.3, I('n12') - 0.2, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
