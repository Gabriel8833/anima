// BOXE — "E se você começasse a praticar boxe hoje?" (~61 s, curiosidade esportiva)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, limb, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { camadaDesf } from '../../../cenarios/calcada.js';
import { calendario } from '../../../cenarios/shape.js';
import { cerebro } from '../../../cenarios/cerebro.js';
import { boxeGym, saco, luva, manopla, luvaSolta, bastaoMao, protetor, corda, coracao, pulmoes, raioX, brilhoMusculo, nervos, cranio, nuvemEstresse, dor, impactoEstrela, linhasVel, setaPe, alvoFoco, fraseFinal } from '../../../cenarios/boxe.js';
import { jovemM, pedestre, treinadorBoxe } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;

// ---------- elenco ----------
const P = jovemM(1), TR = treinadorBoxe(), OP = jovemM(2), B1 = pedestre(0), B2 = jovemM(4);
for (const Q of [P, TR, OP, B1, B2]) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Q.d = { ...d0 }; Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; return Q; }; }
iluminarElenco(P, TR, OP, B1, B2);
const LV = '#d8302a', LV2 = '#2a5ab0';

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = Math.sin(t * 1.6 + o) * 2.5; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
function guarda(Q, k = 1, cair = 0) { const y = lerp(-236, -170, cair); Q.ik(-1, lerp(-58, -84, k), lerp(-96, y, k), true); Q.ik(1, lerp(58, 80, k), lerp(-96, y - 4, k), true); Q.frente = [true, true]; }
function soco(Q, side, u, alto = 0) { if (u <= 0.001) return; const gx = side * 82, gy = -236; Q.ik(side, lerp(gx, side * 232, u), lerp(gy, -262 - alto * 40, u), false); }
const punho = (t, t0, d = 0.32) => { const u = (t - t0) / d; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); };
function luvas(Q, cor = LV) { Q.maoD = luva(cor); Q.maoE = luva(cor); }
function agacha(Q, k) { if (k <= 0.001) return; const d = 80 * k, hy = (Q.d.barra ?? -36) - 30; Q.y += d * Q.s; Q.pernas = [-1, 1].map(sd => ({ p: [sd * (40 + 34 * k), -d - 4], j: [sd * (40 + 62 * k), (hy - d) / 2 - 22 * k] })); }
function pes(Q, t, vel, amp = 30) { const a = Math.sin(t * vel); Q.x += a * amp; Q.pernas = [-1, 1].map(sd => ({ p: [sd * 50 + a * 6 * sd, -4 - Math.max(0, Math.sin(t * vel + (sd > 0 ? 0 : Math.PI))) * 12], j: [sd * 46, -70] })); }
function cam(st, x, y, z, rot = 0, shk = [0, 0]) { st.setCam(x, y, z, rot, shk); }
function balanco(t, hits, amp = 0.12) { let a = 0; for (const [h, k] of hits) if (t > h) a += amp * k * Math.exp(-(t - h) * 2.2) * Math.sin((t - h) * 7); return a; }
function suor(c, Q, t, k = 1, n = 5) { if (k <= 0.01) return; const [hx, hy] = Q.cabeca(), r = 74 * Q.s * (Q.d.cab || 1); for (let i = 0; i < n; i++) { const u = (t * 1.3 + i / n) % 1, sd = i % 2 ? 1 : -1, x = hx + sd * (r * 0.8 + u * 90), y = hy - r * 0.4 - Math.sin(u * Math.PI) * 60 + u * 80; c.save(); c.globalAlpha *= k * (1 - u); shape(c, cc => { cc.moveTo(x, y - 12); cc.quadraticCurveTo(x + 8, y + 4, x, y + 8); cc.quadraticCurveTo(x - 8, y + 4, x, y - 12); }, '#bfe4ff', { lw: 3 }); c.restore(); } }
function rastro(c, Q, t, n, dx, a) { if (a <= 0.01) return; const x0 = Q.x; for (let i = n; i >= 1; i--) { Q.x = x0 - dx * i; Q.alpha = a * (1 - i / (n + 1)) * 0.5; Q.draw(c, t); } Q.x = x0; Q.alpha = 1; }
const fundoBoxers = (cc, t, hitsA, hitsB) => {   // lutadores ao fundo, nos sacos
  for (const [Q, x, o, hits] of [[B1, 1500, 0.7, hitsA], [B2, 2150, 0.2, hitsB]]) { base(Q, x - 330, 1700, t, o); guarda(Q); luvas(Q, o > 0.5 ? '#2a2a30' : '#e0a030'); const ph = (t + o) % 1.2; soco(Q, 1, punho(ph, 0.1, 0.28)); soco(Q, -1, punho(ph, 0.55, 0.28)); Q.s = 0.95; Q.draw(cc, t); saco(cc, x, t, { ang: Math.sin((t + o) * 5) * 0.05 + 0.03, cor: o > 0.5 ? '#3a3a44' : '#a8302a' }); }
};

// =============================== CENA 1 — O PRIMEIRO DIA (0–10,7) ===============================
const S1 = { entra: 0, olha: 1.6, confia: pal('1a', 7) - 0.2, aulas: I('2a'), socos: pal('2a', 6), erra: pal('2a', 8), trein: pal('2a', 10) };
const PX1 = 620, SX1 = PX1 + 330;
export const c1 = { inicio: 0, fim: 10.7, criar: st => ({ desenhar(t) {
  const c = st.c;
  let cv;
  if (t < S1.aulas) {
    const xa = lerp(-200, PX1, easeOut(prog(t, 0, S1.olha + 0.4)));
    base(P, xa, 1730, t, 1);
    if (t < S1.olha + 0.4) { P.walk = t * 6; P.olhar = [0.8, -0.3]; P.boca = 'o'; P.exp = 'choque'; P.olhoTam = 1.2; }
    else if (t < S1.confia) { P.olhar = [1, -0.2]; P.rostoX = 14; P.boca = 'sorriso'; P.exp = 'normal'; }
    else { guarda(P, easeOut(prog(t, S1.confia, S1.confia + 0.3))); luvas(P); P.boca = 'lado'; P.exp = 'raiva'; P.aperta = 0.2; P.olhar = [0, 0]; P.headTilt = 0.08; P.jump = Math.abs(Math.sin(t * 6)) * 10; }
    const [hx, hy] = P.cabeca();
    cv = t < S1.olha ? [xa + 300, 1360, 1.0] : t < S1.confia ? [lerp(xa + 300, 1100, prog(t, S1.olha, S1.confia)), 1320, lerp(1.0, 0.85, prog(t, S1.olha, S1.confia))] : [hx + 20, hy + 120, lerp(1.9, 2.4, prog(t, S1.confia, S1.aulas)), 0, shake(t, impulse(t, S1.confia, 0.6, 0.2))];
  } else {
    // primeiros socos: desajeitados; o saco mal se mexe; o treinador corrige
    base(P, PX1, 1730, t, 1); luvas(P); guarda(P, 1, t < S1.trein ? 0.35 : 0);
    const ph = t - S1.aulas;
    let sw = 0, leanP = 0;
    if (t < S1.trein) {
      soco(P, 1, punho(t, S1.aulas + 0.3, 0.55) * 0.8, -1.5); soco(P, -1, punho(t, S1.aulas + 1.1, 0.55) * 0.7, 1);
      const er = punho(t, S1.erra, 0.7); if (er > 0) { P.ik(1, lerp(30, 300, er), -320 + er * 60, false); leanP = 0.22 * er; P.exp = 'choque'; P.boca = 'o'; }
      else { P.exp = 'raiva'; P.aperta = 0.4; P.boca = 'dentes'; }
      P.lean = leanP + Math.sin(ph * 9) * 0.03; P.olhar = [1, 0]; P.rostoX = 10;
      if (t > S1.erra + 0.5) { P.exp = 'preocupado'; P.boca = 'tremendo'; P.lean = -0.08 + Math.sin(t * 6) * 0.05; }
    } else {
      const k = easeInOut(prog(t, S1.trein, S1.trein + 0.7)); P.exp = 'normal'; P.boca = 'reta'; P.olhar = [1, -0.2]; P.rostoX = 12; guarda(P, 1, lerp(0.35, 0, k));
    }
    if (t > S1.trein) { base(TR, PX1 + 260, 1730, t, 3); TR.olhar = [-1, 0.2]; TR.rostoX = -14; TR.boca = 'reta'; TR.ik(-1, -170, -250, false); TR.ik(1, -60, -150); const nod = Math.sin(t * 5) * 0.04; TR.headTilt = nod; }
    const hits = [[S1.aulas + 0.45, 0.25], [S1.aulas + 1.3, 0.15]];
    sw = balanco(t, hits);
    cv = t < S1.erra ? [PX1 + 170, 1460, 1.55] : t < S1.trein ? [PX1 + 140, 1470, 1.75, 0, shake(t, impulse(t, S1.erra + 0.2, 0.6, 0.3))] : [PX1 + 140, 1500, lerp(1.75, 1.6, prog(t, S1.trein, 10.7))];
    cam(st, ...cv);
    boxeGym(st, t, { extra: cc => { fundoBoxers(cc, t, [], []); if (t < S1.trein) saco(cc, SX1, t, { ang: sw }); P.draw(cc, t); if (t > S1.trein) { TR.draw(cc, t); const k = prog(t, S1.trein + 0.6, S1.trein + 1.4); setaPe(cc, PX1 - 140, 1760, PX1 - 70, 1745, k); setaPe(cc, PX1 + 140, 1760, PX1 + 80, 1745, k); } suor(cc, P, t, t > S1.erra ? 0.6 : 0, 3); } });
    return;
  }
  cam(st, ...cv);
  boxeGym(st, t, { extra: cc => { fundoBoxers(cc, t, [], []); saco(cc, SX1, t, { ang: Math.sin(t * 1.3) * 0.02 }); P.draw(cc, t); } });
} }) };

// =============================== CENA 2 — O SOFRIMENTO (10,7–16,1) ===============================
const S2 = { bracos: 10.7, pernas: pal('2b', 4) - 0.1, guarda: pal('2b', 7) - 0.1 };
export const c2 = { inicio: 10.7, fim: 16.1, criar: st => ({ desenhar(t) {
  let cv, ex = null;
  base(P, 540, 1730, t, 1); luvas(P);
  if (t < S2.pernas) {   // braços cansados: a guarda vai caindo
    const k = prog(t, S2.bracos, S2.pernas), cai = Math.min(1, (k % 0.5) * 2.4);
    guarda(P, 1, cai); P.tremor = 0.4 + cai * 0.6; P.exp = 'preocupado'; P.boca = 'aberta'; P.aperta = 0.2; P.olhar = [0, 0.4];
    const [hx, hy] = P.cabeca(); cv = [hx, hy + 140, 2.2, 0];
  } else if (t < S2.guarda) {   // corda: pernas queimando
    const ph = ((t - S2.pernas) * 1.9) % 1; P.maoD = null; P.maoE = null; P.ik(-1, -110, -150); P.ik(1, 110, -150); P.jump = Math.max(0, Math.sin(ph * TAU + 0.6)) * 34; P.exp = 'raiva'; P.aperta = 0.5; P.boca = 'dentes'; P.tremor = 0.3;
    P.pernas = [-1, 1].map(sd => ({ p: [sd * 30 + Math.sin(t * 50) * 3, -4], j: [sd * 40, -70] }));
    ex = ph; cv = [540, 1560, 1.55, 0, shake(t, 0.05)];
  } else {   // movimentação com a guarda alta: sofrimento total
    guarda(P, 1, 0.12 + Math.sin(t * 4) * 0.05); pes(P, t, 6, 70); P.tremor = 0.8; P.exp = 'fechado'; P.boca = 'grito'; P.lean = Math.sin(t * 6) * 0.05;
    const [hx, hy] = P.cabeca(); cv = [540, lerp(1420, hy + 60, prog(t, S2.guarda, 16.1)), lerp(1.6, 2.4, easeInOut(prog(t, S2.guarda, 16.1)))];
  }
  cam(st, ...cv);
  boxeGym(st, t, { extra: cc => {
    if (ex != null) corda(cc, P, ex, true);
    P.draw(cc, t);
    if (ex != null) { corda(cc, P, ex, false); brilhoMusculo(cc, P.toWorld(-22, -90), P.toWorld(-28, -10), 26, t, 0.7); brilhoMusculo(cc, P.toWorld(22, -90), P.toWorld(28, -10), 26, t, 0.7); }
    if (t < S2.pernas) { brilhoMusculo(cc, P.toWorld(-46, -212), P.mao(-1), 26, t, 0.5); brilhoMusculo(cc, P.toWorld(46, -212), P.mao(1), 26, t, 0.5); }
    suor(cc, P, t, 1, 6);
  } });
} }) };

// =============================== CENA 3 — A EVOLUÇÃO (16,1–27,0) ===============================
const S3 = { cal: 16.1, pes: 17.5, cardio: I('3b') - 0.1, reflexo: pal('3b', 4) - 0.1, coord: pal('3b', 9) - 0.1, forca: pal('3b', 15) - 0.1 };
export const c3 = { inicio: 16.1, fim: 27.0, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < S3.pes) {   // as semanas passando
    st.setCam(540, 960, 1);
    vgrad(c, 0, 0, W, H, [[0, '#2a2030'], [1, '#3a2a2a']]);
    const u = (t - S3.cal) / 0.45; calendario(c, W / 2, H * 0.45, 1.6, t, u % 1, 6 + Math.floor(u) * 7);
    return;
  }
  base(P, 540, 1730, t, 1); luvas(P);
  let cv, extra = null, tr = false;
  if (t < S3.cardio) {   // a movimentação melhora (rastros cada vez mais limpos)
    const k = prog(t, S3.pes, S3.cardio); guarda(P); pes(P, t, 7 + k * 5, 90); P.exp = 'normal'; P.boca = 'sorriso'; P.olhar = [0.2, 0];
    extra = cc => rastro(cc, P, t, 3, Math.cos(t * (7 + k * 5)) * 30, k);
    cv = [540, 1480, 1.35, Math.sin(t) * 0.02];
  } else if (t < S3.reflexo) {   // coração e pulmões: resistência
    const ph = ((t - S3.cardio) * 2.4) % 1; P.maoD = null; P.maoE = null; P.ik(-1, -110, -150); P.ik(1, 110, -150); P.jump = Math.max(0, Math.sin(ph * TAU + 0.6)) * 30; P.exp = 'normal'; P.boca = 'sorriso'; P.pernas = [-1, 1].map(sd => ({ p: [sd * 30, -4], j: [sd * 40, -70] }));
    extra = cc => { corda(cc, P, ph, true); P.draw(cc, t); corda(cc, P, ph, false); const [cx, cy] = P.toWorld(0, -190);
      const a = sstep(S3.cardio, S3.cardio + 0.3, t); raioX(cc, cx - 250, cy - 230, 150, t, x => coracao(x, cx - 250, cy - 230, 1.05, t, 75, 1), a); raioX(cc, cx + 250, cy - 230, 150, t, x => pulmoes(x, cx + 250, cy - 210, 0.85, t, 0.45, 1), a);
      cc.save(); cc.globalAlpha = a; cc.setLineDash([10, 8]); line(cc, [[cx - 120, cy - 170], [cx - 30, cy - 20]], '#7ad8ff', 4); line(cc, [[cx + 120, cy - 170], [cx + 30, cy - 20]], '#7ad8ff', 4); cc.restore(); P.alpha = 0; };
    cv = [540, 1380, 1.25];
  } else if (t < S3.coord) {   // reflexos: o bastão passa, ele esquiva
    tr = true; const ph = ((t - S3.reflexo) / 0.7) % 1, sw = Math.sin(ph * Math.PI);
    base(TR, 900, 1730, t, 3); TR.ik(-1, -150, -300, false); TR.maoE = bastaoMao(lerp(-0.6, -Math.PI / 2 - 0.15, sw)); TR.olhar = [-1, 0]; TR.rostoX = -12;
    guarda(P); agacha(P, Math.max(0, (sw - 0.35) / 0.65)); P.exp = 'normal'; P.boca = 'reta'; P.olhar = [0.6, -0.5]; P.aperta = 0.3; P.lean = -sw * 0.08;
    extra = cc => nervos(cc, P, t, 0.9, 3);
    cv = [700, 1470, 1.45];
  } else if (t < S3.forca) {   // coordenação: combinações nas manoplas
    tr = true; base(TR, 870, 1730, t, 3); TR.ik(-1, -150, -280, false); TR.ik(1, -40, -270, false); TR.maoE = manopla(); TR.maoD = manopla(); TR.olhar = [-1, 0]; TR.rostoX = -12; TR.boca = 'sorriso';
    guarda(P); const ph = (t - S3.coord) % 0.7; soco(P, 1, punho(ph, 0, 0.22)); soco(P, -1, punho(ph, 0.3, 0.22)); P.exp = 'raiva'; P.aperta = 0.3; P.boca = 'reta'; P.olhar = [1, 0];
    extra = cc => { nervos(cc, P, t, 0.9, 4); if (punho(ph, 0, 0.22) > 0.9 || punho(ph, 0.3, 0.22) > 0.9) impactoEstrela(cc, P.x + 230, 1460, 0.5, 0.8); };
    cv = [700, 1470, 1.5];
  } else {   // força e agilidade: o saco voa
    guarda(P); const ph = (t - S3.forca) % 0.55; soco(P, 1, punho(ph, 0, 0.2)); soco(P, -1, punho(ph, 0.27, 0.2), 1); P.exp = 'raiva'; P.aperta = 0.4; P.boca = 'dentes'; P.olhar = [1, 0]; P.rostoX = 10;
    const hits = []; for (let h = S3.forca + 0.1; h < 27; h += 0.275) hits.push([h, 0.8]);
    extra = cc => { saco(cc, 870, t, { ang: balanco(t, hits, 0.12) + 0.1 * sstep(S3.forca, S3.forca + 0.5, t), amassa: punho(ph, 0.05, 0.15) }); P.draw(cc, t);
      brilhoMusculo(cc, P.toWorld(46, -212), P.mao(1), 30, t, 0.8); brilhoMusculo(cc, P.toWorld(-46, -212), P.mao(-1), 30, t, 0.8); brilhoMusculo(cc, P.toWorld(-22, -90), P.toWorld(-28, -10), 28, t, 0.6); brilhoMusculo(cc, P.toWorld(22, -90), P.toWorld(28, -10), 28, t, 0.6);
      linhasVel(cc, 300, 900, 1300, 1700, t, 0.5); P.alpha = 0; };
    cv = [660, 1440, 1.55, 0, shake(t, 0.12)];
  }
  cam(st, ...cv);
  boxeGym(st, t, { extra: cc => { if (tr) TR.draw(cc, t); extra?.(cc); if (P.alpha > 0) P.draw(cc, t); P.alpha = 1; } });
  st.overlay('#ffffff', [S3.pes, S3.cardio, S3.reflexo, S3.coord, S3.forca].reduce((a, x) => a + win(t, x - 0.02, x, x + 0.02, x + 0.15) * 0.5, 0));
} }) };

// =============================== CENA 4 — A MENTE (27,0–35,3) ===============================
const S4 = { mente: 27.0, chega: pal('4a', 8) - 0.1, soca: pal('4a', 14) - 0.2, foco: pal('4a', 17) - 0.1, disc: pal('4a', 21) - 0.1, conf: pal('4a', 24) - 0.25 };
export const c4 = { inicio: 27.0, fim: 35.3, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < S4.chega) {   // não é só o corpo: a câmera entra na cabeça, o cérebro acende
    base(P, 540, 1730, t, 1); P.olhar = [0, -0.4]; P.boca = 'sorriso';
    const [hx, hy] = P.cabeca(), k = easeInOut(prog(t, S4.mente, S4.chega));
    cam(st, hx, hy, lerp(2.0, 4.2, k));
    boxeGym(st, t, { extra: cc => { P.draw(cc, t); cc.save(); cc.globalAlpha = sstep(0.3, 0.7, k); cerebro(cc, hx, hy - 52, 0.105, t, { brilho: 1.2 }); cc.restore(); } });
    return;
  }
  if (t >= S4.disc && t < S4.conf) {   // disciplina: o calendário se enche de dias de treino
    st.setCam(540, 960, 1); vgrad(c, 0, 0, W, H, [[0, '#2a2030'], [1, '#3a2a2a']]);
    calendario(c, W / 2, H * 0.45, 1.6, t, 0, Math.floor(lerp(4, 35, prog(t, S4.disc, S4.conf - 0.2))));
    return;
  }
  base(P, 540, 1730, t, 1);
  let cv, extra = null, banco = false;
  if (t < S4.soca) {   // chega estressado
    const xa = lerp(1100, 540, easeOut(prog(t, S4.chega, S4.chega + 1.0))); base(P, xa, 1730, t, 1); if (t < S4.chega + 1.0) P.walk = t * 6; P.exp = 'raiva'; P.boca = 'triste'; P.aperta = 0.3; P.tremor = 0.2; P.olhar = [0, 0.3]; P.ik(-1, -40, -110); P.ik(1, 40, -110);
    extra = cc => { const [hx, hy] = P.cabeca(); nuvemEstresse(cc, hx, hy - 200, 1.1, t, 1); };
    cv = [P.x, 1400, 1.4];
  } else if (t < S4.foco) {   // descarrega no saco: a nuvem se desfaz
    const k = prog(t, S4.soca, S4.foco); luvas(P); guarda(P); const ph = (t - S4.soca) % 0.5; soco(P, 1, punho(ph, 0, 0.2)); soco(P, -1, punho(ph, 0.25, 0.2)); P.exp = 'raiva'; P.aperta = 0.4; P.boca = 'dentes'; P.olhar = [1, 0];
    const hits = []; for (let h = S4.soca + 0.1; h < S4.foco; h += 0.25) hits.push([h, 0.6]);
    extra = cc => { saco(cc, 870, t, { ang: balanco(t, hits, 0.1) }); const [hx, hy] = P.cabeca(); for (let i = 0; i < 5; i++) { const an = i / 5 * TAU; cc.save(); cc.globalAlpha = 1 - k; nuvemEstresse(cc, hx + Math.cos(an) * k * 300, hy - 200 + Math.sin(an) * k * 200 - k * 100, 0.4, t, 1); cc.restore(); } };
    cv = [660, 1450, 1.5];
  } else {   // concentração e, depois, confiança
    const conf = t >= S4.conf;
    if (!conf) { banco = true; P.exp = sstep(S4.foco, S4.foco + 0.6, t) < 1 ? 'fechado' : 'normal'; P.boca = 'reta'; P.olhar = [0, 0]; P.ik(-1, -40, -150); P.ik(1, 40, -150); }
    else { P.exp = 'normal'; P.boca = 'sorriso'; P.olhar = [0.2, -0.1]; P.ik(-1, -60, -150); P.ik(1, 60, -150); P.headTilt = -0.04; }
    const [hx, hy] = P.cabeca();
    extra = cc => { if (!conf && t > S4.foco + 0.6) alvoFoco(cc, hx, hy - 6, 70, t, sstep(S4.foco + 0.6, S4.foco + 0.9, t)); if (conf) { cc.save(); cc.globalCompositeOperation = 'screen'; glow(cc, hx, hy + 80, 500, '#ffd890', 0.4); cc.restore(); for (let i = 0; i < 6; i++) sparkle(cc, hx + Math.cos(t * 2 + i) * 220, hy + 120 + Math.sin(t * 2 + i) * 200, 16, '#fff4c0', 0.8); } };
    cv = conf ? [540, lerp(1450, 1400, prog(t, S4.conf, 35.3)), lerp(1.45, 1.6, prog(t, S4.conf, 35.3)), 0] : [hx, hy + 40, lerp(2.4, 2.8, prog(t, S4.foco, S4.disc))];
  }
  cam(st, ...cv);
  boxeGym(st, t, { extra: cc => {
    if (banco) { rrect(cc, 280, 1620, 520, 40, 12, '#1e1e24', { lw: 4 }); for (const x of [320, 760]) line(cc, [[x, 1660], [x, 1780]], '#5a5a62', 12); P.semPernas = true; P.y = 1600 + 140 * P.s; for (const k of [-1, 1]) { limb(cc, [[540 + k * 36, 1630], [540 + k * 44, 1770]], 24, P.d.perna); ellipse(cc, 540 + k * 52, 1780, 28, 14, P.d.sapato, { lw: 4 }); } }
    P.draw(cc, t); extra?.(cc);
  } });
  if (t > S4.soca && t < S4.foco) st.overlay('#ffffff', 0);
} }) };

// =============================== CENA 5 — OS PERIGOS (35,3–48,9) ===============================
const S5 = { serio: 35.3, spar: I('5b') - 0.1, golpe: pal('5b', 8) - 0.05, cerebro: pal('5b', 13) - 0.1, neuro: pal('5b', 17) - 0.1, punho: pal('5c', 2) - 0.15, ombro: pal('5c', 3) - 0.1, joelho: pal('5c', 5) - 0.1, mal: pal('5c', 6) };
export const c5 = { inicio: 35.3, fim: 48.9, criar: st => ({ desenhar(t) {
  const c = st.c;
  const ringFrente = cc => { for (const [cor, y] of [['#d8302a', 1380], ['#f2f2ea', 1500], ['#2a5ab0', 1620]]) line(cc, [[-600, y], [1700, y + 20]], cor, 14); };
  if (t < S5.spar) {   // a atmosfera muda: luzes caem, ringue vazio
    const k = prog(t, S5.serio, S5.spar);
    base(P, 540, 1730, t, 1); luvas(P); P.olhar = [-0.6, -0.4]; P.exp = 'preocupado'; P.boca = 'reta'; P.rostoX = -10;
    const [hx, hy] = P.cabeca();
    cam(st, lerp(540, hx, k), lerp(1400, hy + 60, k), lerp(1.3, 2.2, easeInOut(k)));
    boxeGym(st, t, { perigo: sstep(S5.serio, S5.serio + 0.8, t), extra: cc => P.draw(cc, t) });
    st.overlay('#200008', 0.25 * k); st.vignette(0.7);
    return;
  }
  if (t < S5.cerebro) {   // sparring (simulação): golpes repetidos na cabeça
    base(P, 420, 1730, t, 1); base(OP, 760, 1730, t, 2); luvas(P); luvas(OP, LV2); guarda(P); guarda(OP);
    OP.olhar = [-1, 0]; OP.rostoX = -12; OP.exp = 'raiva'; OP.aperta = 0.3; P.olhar = [1, 0]; P.rostoX = 12; P.exp = 'raiva'; P.aperta = 0.3; P.boca = 'reta';
    const ph = (t - S5.spar) % 0.9; soco(OP, -1, punho(ph, 0.1, 0.28), 1); soco(P, 1, punho(ph, 0.5, 0.28) * 0.6);
    let slow = 1;
    if (t > S5.golpe) { const k = prog(t, S5.golpe, S5.golpe + 0.5); soco(OP, -1, Math.max(punho(t, S5.golpe, 0.6), 0), 1.2); P.headTilt = -0.35 * easeOut(k) * (1 - sstep(S5.golpe + 0.8, S5.cerebro, t) * 0.6); P.lean = -0.1 * easeOut(k); P.exp = 'fechado'; P.boca = 'o'; guarda(P, 1, 0.6); }
    const [hx, hy] = P.cabeca();
    cam(st, t > S5.golpe ? hx + 60 : 590, t > S5.golpe ? hy + 40 : 1430, t > S5.golpe ? lerp(2.4, 2.8, prog(t, S5.golpe, S5.cerebro)) : 1.5, 0, shake(t, impulse(t, S5.golpe + 0.15, 1.5, 0.3)));
    boxeGym(st, t, { perigo: 1, extra: cc => { OP.draw(cc, t); P.draw(cc, t); if (t > S5.golpe) impactoEstrela(cc, hx + 60, hy - 10, 0.7, win(t, S5.golpe + 0.1, S5.golpe + 0.15, S5.golpe + 0.3, S5.golpe + 0.5)); } });
    camadaDesf(st, 1.25, 6, ringFrente);
    if (t > S5.golpe) { st.overlay('#ffffff', impulse(t, S5.golpe + 0.15, 0.6, 0.12)); }
    st.vignette(0.6);
    return;
  }
  if (t < S5.punho) {   // concussão: o cérebro se desloca e bate no crânio
    st.setCam(540, 960, 1);
    vgrad(c, 0, 0, W, H, [[0, '#0c1020'], [1, '#1a1428']]);
    for (let k = 0; k < H; k += 40) line(c, [[0, k], [W, k]], 'rgba(122,216,255,0.05)', 2);
    const u = t - S5.cerebro, hit = Math.sin(u * 3.2);
    const des = Math.sign(hit) * Math.pow(Math.abs(hit), 0.5), imp = Math.abs(hit) > 0.92 ? Math.sign(hit) * (Math.abs(hit) - 0.92) / 0.08 : 0;
    cranio(c, W / 2 - 20, H * 0.46, 1.65, t, { desloca: des, impacto: imp, neuro: 1, falha: t > S5.neuro ? 0.6 : 0 });
    c.save(); c.translate(W / 2 + Math.sin(u * 3.2) * 30, H * 0.46 - 520); c.globalAlpha = 0.9; for (const s of [-1, 1]) poly(c, [[s * 50, 0], [s * 130, 0], [s * 110, -24], [s * 140, 0], [s * 110, 24]], '#ff5a5a', { stroke: null }); c.restore();
    return;
  }
  // punhos, ombros e joelhos: técnica ruim, dor localizada
  base(P, 560, 1730, t, 1); luvas(P); guarda(P);
  const ph = (t - S5.punho) % 1.1; const u = punho(ph, 0.1, 0.4);
  soco(P, 1, u * 1.1, -0.5); P.lean = 0.12 * u; P.pernas = [{ p: [-60, -4], j: [-50, -70] }, { p: [80, -4], j: [30 + 40 * u, -60] }];
  P.exp = 'raiva'; P.aperta = 0.4; P.boca = 'dentes'; P.olhar = [1, 0];
  const pontos = [[S5.punho, () => P.mao(1)], [S5.ombro, () => P.toWorld(50, -215)], [S5.joelho, () => P.toWorld(30 + 40 * u, -60)]];
  let alvo = pontos[0][1](), z = 2.6;
  for (const [t0, f] of pontos) if (t > t0) alvo = f();
  if (t > S5.mal) { alvo = [P.x + 60, 1450]; z = lerp(2.6, 1.5, easeInOut(prog(t, S5.mal, S5.mal + 0.8))); }
  cam(st, alvo[0], alvo[1], z);
  boxeGym(st, t, { perigo: 1, extra: cc => { saco(cc, 890, t, { ang: Math.sin(t * 4) * 0.05, cor: '#3a3a44' }); P.draw(cc, t); for (const [t0, f] of pontos) if (t > t0) { const [x, y] = f(); dor(cc, x, y, 0.8, t, sstep(t0, t0 + 0.25, t)); } } });
  st.vignette(0.6);
} }) };

// =============================== CENA 6 — A CONCLUSÃO (48,9–fim) ===============================
const S6 = { tecnica: 48.9, fim: I('6b') + 0.2, tira: pal('6b', 4), sorri: pal('6b', 8), frase: E('6b') + 0.25 };
export const c6 = { inicio: 48.9, fim: T.duracao, criar: st => ({ desenhar(t) {
  base(P, 520, 1730, t, 1); base(TR, 860, 1730, t, 3);
  let cv, prot = true;
  if (t < S6.fim) {   // técnica, proteção e o treinador acompanhando
    luvas(P); guarda(P); const ph = (t - S6.tecnica) % 0.8; soco(P, 1, punho(ph, 0, 0.25)); soco(P, -1, punho(ph, 0.4, 0.25)); P.exp = 'normal'; P.aperta = 0.3; P.boca = 'reta'; P.olhar = [1, 0]; P.rostoX = 10; pes(P, t, 3, 14);
    TR.ik(-1, -170, -280, false); TR.ik(1, -60, -270, false); TR.maoE = manopla(); TR.maoD = manopla(); TR.olhar = [-1, 0]; TR.rostoX = -12; TR.boca = 'sorriso'; TR.headTilt = Math.sin(t * 4) * 0.05;
    cv = [690, lerp(1450, 1430, prog(t, S6.tecnica, S6.fim)), lerp(1.4, 1.55, prog(t, S6.tecnica, S6.fim)), Math.sin(t * 0.8) * 0.015];
  } else {   // cansado, tira as luvas e sorri; o treinador aprova
    const k = prog(t, S6.tira, S6.tira + 0.6);
    P.exp = t > S6.sorri ? 'feliz' : 'fechado'; P.boca = t > S6.sorri ? 'sorriso' : 'aberta'; P.headY += Math.sin(t * 7) * 3 * (1 - sstep(S6.sorri, S6.sorri + 1, t));
    if (t < S6.tira) { luvas(P); P.ik(-1, -60, -150); P.ik(1, 60, -150); }
    else { P.maoE = luvaSolta(); P.ik(-1, lerp(-60, -90, k), -130); P.ik(1, lerp(40, 60, k), -140); prot = t < S6.tira + 0.4; }
    TR.boca = 'sorriso'; TR.exp = 'feliz'; TR.olhar = [-1, 0]; TR.ik(-1, -200, -230); TR.frente = [true, false];
    cv = [640, lerp(1420, 1460, prog(t, S6.fim, T.duracao)), lerp(1.6, 1.75, prog(t, S6.fim, T.duracao))];
  }
  cam(st, ...cv);
  boxeGym(st, t, { extra: cc => { TR.draw(cc, t); P.draw(cc, t); if (prot) protetor(cc, P, LV2); suor(cc, P, t, t > S6.fim ? 0.8 : 0.4, 3); } });
  if (t > S6.frase) { st.overlay('#0a0608', 0.7 * sstep(S6.frase, S6.frase + 0.6, t)); fraseFinal(st, t, S6.frase + 0.3); }
} }) };

// ---------- luz de cada cena (personagens iluminados pelo ambiente) ----------
const QUENTE = { dir: -1, sombra: 0.34, tinta: '#ffd9a0', tintaA: 0.10, aro: 'rgba(255,222,160,0.9)', aroA: 0.75, topo: 0.16, proj: { a: 0.36, dx: 0.5, comp: 0.26, blur: 7 } };
const PERIGO = { dir: 1, sombra: 0.55, tinta: '#5a1a2a', tintaA: 0.22, aro: 'rgba(255,70,80,0.95)', aroA: 0.85, topo: 0.04, proj: { a: 0.5, dx: 0.7, comp: 0.3, blur: 9 } };
const mixLuz = (a, b, k) => k <= 0 ? a : k >= 1 ? b : { ...b, sombra: lerp(a.sombra, b.sombra, k), tintaA: lerp(a.tintaA, b.tintaA, k), topo: lerp(a.topo, b.topo, k), tinta: mix(a.tinta, b.tinta, k), aro: k < 0.5 ? a.aro : b.aro, dir: k < 0.5 ? a.dir : b.dir };
for (const [cena, f] of [[c1, () => QUENTE], [c2, () => ({ ...QUENTE, dir: 1 })], [c3, () => QUENTE], [c4, () => ({ ...QUENTE, dir: 1 })], [c5, t => mixLuz(QUENTE, PERIGO, sstep(c5.inicio + 0.2, c5.inicio + 1.2, t))], [c6, () => ({ ...QUENTE, tinta: '#ffe8c0' })]]) {
  const cr = cena.criar; cena.criar = st => { const o = cr(st), d = o.desenhar.bind(o); o.desenhar = t => { luz(f(t)); d(t); }; return o; };
}
