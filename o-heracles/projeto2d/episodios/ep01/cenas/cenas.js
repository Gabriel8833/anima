// HÉRACLES — animação épica vertical (cenas 1 a 6)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, TAU, rng, shake } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle, cloud } from '../../../motor/desenho.js';
import { CHAO, cidadeTempestade, olimpo, trono, casa, cavalinho, delfos, estradaTochas, caverna, leao, pantano, hidra, submundo, cerbero, ceuAtlas, esferaCeu, ruinas, penhasco,
  templo, chama, braseiro, estrelas, brasas, clarao, tinta, luz, raio, explosao, fumaca, magicCircle } from '../../../cenarios/grecia.js';
import { heracles, clava, tocha, corrente, cavalinhoMao, zeus, raioMao, hera, megara, filhoH, atlas } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const HE = heracles(), ZE = zeus(), HR = hera(), ME = megara(), F0 = filhoH(0), F1 = filhoH(1), AT = atlas();
for (const Q of [HE, ZE, HR, ME, F0, F1, AT]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; return Q; }; }

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [a, fn] of lista) if (t >= a) r = fn; return r; };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const perna = (px, py, jx = null, jy = null, r = 0) => ({ p: [px, py], j: jx == null ? null : [jx, jy], r });
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };
const respira = t => Math.sin(t * 1.6) * 2;
const pisca = (t, f = 4.3, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function anda(Q, x, y, t, vel = 7) { Q.x = x; Q.y = y; Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.22, 0.3, 0.2 - sw * 0.22, 0.3); }
function sentado(Q, x, yAssento, pes = 140) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; Q.pernas = [perna(-44, pes - 156 - 6, -40, -118), perna(44, pes - 156 - 6, 40, -118)]; }
function ajoelhado(Q, x) { Q.x = x; Q.y = CHAO + 66; Q.semSombra = true; Q.pernas = [perna(-74, -50, -44, -60), perna(70, -58, 46, -60)]; }
function serio(Q, k = 1) { Q.sob = [-4 * k, -4 * k]; Q.sobA = [0.3 * k, -0.3 * k]; Q.boca = 'reta'; Q.palp = 0.2; }
function triste(Q, k = 1) { Q.palp = 0.3 + 0.15 * k; Q.sob = [-5 * k, -5 * k]; Q.sobA = [-0.32 * k, 0.32 * k]; Q.boca = k > 0.5 ? 'triste' : 'reta'; }
function lagrima(c, Q, p, side = 1, a = 1) { if (p <= 0 || a <= 0.01) return; const [ex, ey] = Q.olhoMundo(side), s = Q.s * (Q.d.cab || 1), x0 = ex + side * 4 * s, y0 = ey + 22 * s, y = y0 + easeOut(clamp(p)) * 92 * s, x = x0 + side * Math.sin(p * 3) * 6 * s;
  c.save(); c.globalAlpha *= a; line(c, [[x0, y0], [x, y]], 'rgba(170,215,255,0.7)', 4 * s); shape(c, cc => { cc.moveTo(x, y - 9 * s); cc.quadraticCurveTo(x + 6 * s, y + 2 * s, x, y + 6 * s); cc.quadraticCurveTo(x - 6 * s, y + 2 * s, x, y - 9 * s); }, '#bfe4ff', { lw: 2 }); c.restore(); }
function olhosBrilham(c, Q, cor, a) { if (a <= 0.01) return; for (const s of [-1, 1]) { const [x, y] = Q.olhoMundo(s); glow(c, x, y, 60 * Q.s, cor, a); circle(c, x, y, 10 * Q.s, '#ffffff', { stroke: null, alpha: a }); } }
function silhueta(c, fn) { c.save(); c.filter = 'brightness(0.05)'; fn(); c.restore(); }
function camShake(st, k) { const [a, b] = shake(st.t || 0, k); return [a, b]; }

// =============== CENA 1 — o homem, o Olimpo, o nome ===============
const C1 = { olimpo: L['1b'].inicio - 0.1, nome: L['1c'].inicio - 0.15 };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[0, 'cidade'], [C1.olimpo, 'olimpo'], [C1.nome, 'nome']]);
  if (fase === 'olimpo') {   // Zeus no trono, Hera ao lado olhando com raiva
    const u = prog(t, C1.olimpo, C1.nome), v = easeInOut(sstep(0.35, 0.8, u));
    ZE.reset(); sentado(ZE, 360, 1580); ZE.ik(1, 70, -260); ZE.maoD = raioMao(); ZE.ik(-1, -40, -190); ZE.olhar = [0.2, 0.9]; ZE.boca = 'sorriso'; ZE.headY = respira(t); ZE.piscar = pisca(t, 4);
    HR.reset(); HR.x = 760; HR.y = 1720; HR.ik(1, -30, -190, true); HR.ik(-1, 30, -180, true); HR.frente = [true, true]; HR.olhar = [-0.9, lerp(0.2, 0.7, v)]; HR.rostoX = -10; HR.exp = 'raiva'; HR.boca = 'torto'; HR.headTilt = -0.05; HR.sob = [-8, -8]; HR.sobA = [-0.4, 0.4];
    st.setCam(lerp(380, 740, v), lerp(1380, 1330, v), lerp(1.9, 2.5, v));
    olimpo(st, t, { hera: v });
    st.mundo(c => { trono(c, 360, 1720); ZE.draw(c, t); if (v > 0.2) { c.save(); c.globalAlpha = v; glow(c, 760, 1400, 260, '#9a3ad8', 0.5); c.restore(); } HR.draw(c, t); olhosBrilham(c, HR, '#c060ff', v * 0.5); });
    st.camada(1.3, c => { for (let i = 0; i < 4; i++) cloud(c, -300 + i * 500, 2050, 3, '#fff4ea', { seed: i + 20, alpha: 0.85 }); });
    tinta(st, '#5a2a8a', 0.25 * v);
    return;
  }
  const fl = clarao(t, 3.1, 1.2);
  HE.reset(); HE.piscar = pisca(t, 4.5); serio(HE); HE.exp = 'raiva';
  if (fase === 'cidade') {   // cidade grega na tempestade; ele caminha em direção à câmera
    const u = easeInOut(prog(t, 0, C1.olimpo));
    HE.x = 540; HE.y = 1730; HE.walk = t * 6; const sw = Math.sin(HE.walk); HE.bracos(0.2 + sw * 0.2, 0.3, 0.3, 0.4); HE.maoD = clava(-0.2);
    st.setCam(540, lerp(950, 1420, u), lerp(1.0, 1.75, u));
  } else {   // "Seu nome era Héracles": plano heroico, clava no ombro
    const u = easeInOut(prog(t, C1.nome, c1.fim));
    HE.x = 540; HE.y = 1730; HE.bracos(0.15, 0.2, 0.15, 0.2); HE.ik(1, 64, -262); HE.maoD = clava(0.35); HE.frente = [false, true]; HE.capaVento = 1;
    const [hx, hy] = HE.cabeca(); st.setCam(hx, lerp(hy + 260, hy + 60, u), lerp(1.9, 3.6, u), lerp(0.03, 0, u));
  }
  cidadeTempestade(st, t, { flash: fl, desf: fase === 'nome' ? 1.8 : 1 });
  st.mundo(c => HE.draw(c, t));
  tinta(st, '#5a4a8a', 0.28); luz(st, ...tela(st, 160, 1500), 600 * st.cam.zoom, 'rgba(255,140,60,0.6)', 0.7); luz(st, ...tela(st, 940, 1500), 600 * st.cam.zoom, 'rgba(255,140,60,0.6)', 0.7);
  if (fase === 'cidade') st.overlay('#2a2028', 0.75 * (1 - sstep(0.2, 2.0, t)));
  st.overlay('#e8ecff', fl * 0.35);
} }) };

// =============== CENA 2 — a loucura enviada por Hera ===============
const C2 = { familia: F('2a', 0.5), loucura: L['2b'].inicio - 0.1, sombras: F('2b', 0.45), dor: L['2c'].inicio - 0.15 };
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'hera'], [C2.familia, 'familia'], [C2.loucura, 'loucura'], [C2.sombras, 'sombras'], [C2.dor, 'dor']]);
  if (fase === 'hera') {   // Hera gigante no céu lança a loucura sobre a casa
    const u = prog(t, c2.inicio, C2.familia), k = sstep(0.25, 0.7, u);
    st.setCam(540, lerp(900, 1100, easeInOut(u)), lerp(1.0, 1.15, u));
    st.camada(0.05, c => { vgrad(c, -2000, -1200, 5000, 3600, [[0, '#0a0618'], [0.6, '#2a1450'], [1, '#4a2a5a']]); estrelas(c, -1500, -800, 4000, 1400, t, 120); });
    st.camada(0.25, c => {
      HR.reset(); HR.s = 3.2; HR.x = 540; HR.y = 1700; HR.ik(1, 110, -300 + 20 * Math.sin(t * 3)); HR.ik(-1, -110, -300 - 20 * Math.sin(t * 3)); HR.frente = [true, true]; HR.olhar = [0, 1]; HR.exp = 'raiva'; HR.boca = 'torto'; HR.sob = [-8, -8]; HR.sobA = [-0.4, 0.4];
      c.save(); c.globalAlpha = 0.92; HR.draw(c, t); c.restore(); olhosBrilham(c, HR, '#c060ff', 0.8);
      for (let i = 0; i < 5; i++) cloud(c, -600 + i * 450, 1250 + (i % 2) * 60, 3, '#1a1030', { seed: i });
      magicCircle(c, 540, 820, 240 + 40 * k, '#d07aff', k, t, 3, 0.4);
    });
    st.mundo(c => {
      vgrad(c, -1500, 1500, 4000, 800, [[0, '#2a1e30'], [1, '#100a14']]);
      templo(c, 540, 1560, 0.75, '#6a5a7a', 6); rrect(c, 380, 1380, 80, 90, 6, '#ffb860', { lw: 4 });
      if (k > 0.05) { c.save(); c.globalAlpha = k; c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(540, 300, 540, 1500); g.addColorStop(0, 'rgba(210,120,255,0.9)'); g.addColorStop(1, 'rgba(160,60,255,0.2)'); c.fillStyle = g; c.beginPath(); c.moveTo(480, 900); c.lineTo(600, 900); c.lineTo(820, 1520); c.lineTo(260, 1520); c.fill(); c.restore(); for (let i = 0; i < 20; i++) { const r = rng(i), y = 400 + ((t * 600 + r() * 1100) % 1100); sparkle(c, 400 + r() * 280 + (y - 400) * (r() - 0.5) * 0.4, y, 12, '#f0c0ff', k); } }
    });
    return;
  }
  if (fase === 'familia' || fase === 'sombras') {
    const fam = fase === 'familia', u = fam ? prog(t, C2.familia, C2.loucura) : prog(t, C2.sombras, C2.dor);
    const roxo = fam ? sstep(0.45, 1, u) : 1;
    ME.reset(); ME.x = 300; ME.y = CHAO + 20; ME.olhar = [0.8, 0.2]; ME.rostoX = 10; ME.boca = 'sorriso'; ME.ik(-1, -20, -180, true); ME.ik(1, 40, -170); ME.piscar = pisca(t, 4);
    F0.reset(); F0.x = 470; F0.y = CHAO + 30; F0.boca = 'sorriso'; F0.exp = 'feliz'; F0.olhar = [0.8, -0.2]; F0.rostoX = 10; F0.jump = Math.abs(Math.sin(t * 5)) * 14 * (1 - roxo); F0.bracos(0.5, 1.6, 0.5, 1.6);
    F1.reset(); F1.x = 590; F1.y = CHAO + 34; F1.boca = 'sorriso'; F1.exp = 'feliz'; F1.olhar = [0.8, -0.4]; F1.rostoX = 10; F1.maoD = cavalinhoMao(); F1.ik(1, 60, -200);
    HE.reset(); HE.x = 800; HE.y = CHAO + 20; HE.olhar = [-0.8, 0.3]; HE.rostoX = -10; HE.boca = 'sorriso'; HE.piscar = pisca(t, 4.2); HE.ik(-1, -90, -200); HE.ik(1, 40, -160);
    if (roxo > 0.3) { for (const Q of [ME, F0, F1]) { Q.exp = 'medo'; Q.boca = 'medo'; Q.jump = 0; } HE.exp = 'raiva'; HE.boca = 'reta'; HE.olhar = [-0.3, 0.1]; HE.sob = [-6, -6]; HE.sobA = [0.35, -0.35]; HE.tremor = roxo; }
    if (fam) st.setCam(lerp(520, 640, easeInOut(u)), 1420, lerp(1.35, 1.9, easeInOut(u)));
    else st.setCam(560 + shake(t, 6)[0], 1380 + shake(t, 6)[1], lerp(1.5, 1.3, u));
    casa(st, t, { roxo, extra: c => {
      if (fam) { ME.draw(c, t); F0.draw(c, t); F1.draw(c, t); HE.draw(c, t); olhosBrilham(c, HE, '#c060ff', roxo * 0.9); return; }
      // a loucura: só sombras roxas; a família some em partículas, uma a uma (sem violência explícita)
      const some = [sstep(0.1, 0.4, u), sstep(0.3, 0.6, u), sstep(0.5, 0.8, u)];
      [ME, F0, F1].forEach((Q, i) => { Q.alpha = 1 - some[i]; silhueta(c, () => Q.draw(c, t)); const [qx, qy] = Q.cabeca(); for (let k = 0; k < 14; k++) { const r = rng(i * 20 + k), p = some[i]; if (p > 0 && p < 1) sparkle(c, qx + (r() - 0.5) * 160, qy - p * 300 * r() + r() * 260, 10, '#e0a0ff', Math.sin(p * Math.PI)); } });
      HE.x = 820; silhueta(c, () => HE.draw(c, t)); olhosBrilham(c, HE, '#d070ff', 1);
    } });
    tinta(st, '#6a2a9a', 0.45 * roxo + (fam ? 0 : 0.2)); if (!fam) st.overlay('#d8a0ff', 0.25 * Math.max(0, Math.sin(t * 9)) ** 6);
    luz(st, ...tela(st, 120, CHAO - 120), 500 * st.cam.zoom, 'rgba(255,160,80,0.7)', 1 - roxo * 0.7);
    return;
  }
  if (fase === 'loucura') {   // close: os olhos acendem em roxo, ele segura a cabeça
    const u = prog(t, C2.loucura, C2.sombras);
    HE.reset(); HE.x = 800; HE.y = CHAO + 20; HE.ik(1, 70, -330); HE.ik(-1, -70, -330); HE.frente = [true, true]; HE.exp = 'raiva'; HE.boca = u > 0.35 ? 'choque' : 'forcado'; HE.tremor = 1.5; HE.headTilt = Math.sin(t * 7) * 0.06;
    const [hx, hy] = HE.cabeca(), [a, b] = shake(t, 8 * u);
    st.setCam(hx + a, hy + 70 + b, lerp(3.0, 3.8, easeIn(u)), Math.sin(t * 3) * 0.03);
    casa(st, t, { roxo: 1, desf: 2, extra: c => { HE.draw(c, t); olhosBrilham(c, HE, '#d070ff', 1); magicCircle(c, hx, hy, 160 + u * 80, '#d07aff', 0.7, t * 2, 5, 0.35); } });
    tinta(st, '#5a1a8a', 0.5); st.overlay('#ffffff', win(t, C2.sombras - 0.2, C2.sombras - 0.05, C2.sombras, C2.sombras + 0.1) * 0.8);
    return;
  }
  // "restou apenas a dor": a casa vazia, ele de joelhos segurando o cavalinho de madeira
  const u = prog(t, C2.dor, c2.fim);
  HE.reset(); ajoelhado(HE, 560); HE.ik(1, 20, -190); HE.ik(-1, -24, -186); HE.maoD = cavalinhoMao(); HE.frente = [true, true]; HE.olhar = [0, 1]; HE.headY = 14 + respira(t); triste(HE, 1); HE.mareja = 1; HE.boca = 'tremendo'; HE.capaVento = 0.1;
  const [hx, hy] = HE.cabeca(); st.setCam(lerp(hx, 560, easeInOut(u)), lerp(hy + 90, 1420, easeInOut(u)), lerp(3.2, 1.6, easeInOut(u)));
  casa(st, t, { vazio: 1, extra: c => { HE.draw(c, t); lagrima(c, HE, (t * 0.5) % 1, 1); lagrima(c, HE, (t * 0.45 + 0.5) % 1, -1); } });
  tinta(st, '#7a8ab8', 0.45); tinta(st, '#cfd8ff', 0.12, 'screen');
} }) };

// =============== CENA 3 — ele se levanta ===============
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const u = prog(t, c3.inicio, c3.fim), sobe = easeInOut(sstep(0.1, 0.6, u));
  HE.reset(); if (sobe < 1) { ajoelhado(HE, 560); HE.y = lerp(CHAO + 66, CHAO + 20, sobe); HE.pernas = sobe > 0.5 ? null : HE.pernas; } else { HE.x = 560; HE.y = CHAO + 20; }
  HE.semSombra = false; HE.ik(1, lerp(110, 70, sobe), lerp(-60, -190, sobe)); HE.maoD = clava(lerp(1.2, -0.2, sobe)); HE.ik(-1, -50, -170);
  HE.olhar = [0, lerp(0.8, -0.1, sobe)]; serio(HE, sobe); HE.exp = sobe > 0.8 ? 'raiva' : 'normal'; HE.capaVento = 0.6;
  st.setCam(lerp(580, 560, u), lerp(1500, 1380, easeInOut(u)), lerp(1.4, 2.2, easeInOut(u)), lerp(-0.02, 0.02, u));
  casa(st, t, { vazio: 1, extra: c => HE.draw(c, t) });
  tinta(st, '#7a8ab8', 0.35 * (1 - u)); luz(st, ...tela(st, 920, 900), 900 * st.cam.zoom, 'rgba(255,200,120,0.8)', 0.4 + 0.5 * u);
} }) };

// =============== CENA 4 — os doze trabalhos ===============
const C4 = { leao: L['4b'].inicio - 0.1, hidra: L['4c'].inicio - 0.1, cerbero: L['4d'].inicio - 0.1, atlas: L['4e'].inicio - 0.1, segura: F('4e', 0.38) };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'tochas'], [C4.leao, 'leao'], [C4.hidra, 'hidra'], [C4.cerbero, 'cerbero'], [C4.atlas, 'atlas']]);
  HE.reset(); HE.piscar = pisca(t, 4.5); serio(HE); HE.exp = 'raiva'; HE.capaVento = 0.8;
  if (fase === 'tochas') {   // doze tochas acendem ao longo da estrada
    const u = prog(t, c4.inicio, C4.leao);
    anda(HE, lerp(330, 470, u), 2060, t, 6); HE.maoD = clava(-0.2);
    st.setCam(540, lerp(1700, 1560, easeInOut(u)), lerp(1.0, 0.92, u));
    estradaTochas(st, t, Math.floor(sstep(0.05, 0.85, u) * 12.99));
    st.mundo(c => HE.draw(c, t));
    luz(st, W / 2, H * 0.5, 900, 'rgba(255,170,90,0.5)', 0.6);
    return;
  }
  if (fase === 'leao') {   // o Leão de Nemeia
    const u = prog(t, C4.leao, C4.hidra), pulo = sstep(0.32, 0.55, u), caiu = u > 0.62;
    const lx = caiu ? 640 : lerp(820, 470, pulo), ly = CHAO + 20 - Math.sin(pulo * Math.PI) * 220 * (caiu ? 0 : 1);
    HE.x = caiu ? 300 : 280; HE.y = CHAO + 20; HE.olhar = [0.9, 0]; HE.rostoX = 10;
    if (!caiu) { HE.ik(1, 90, -360 + pulo * 120); HE.maoD = clava(0.4); HE.ik(-1, 80, -200); HE.boca = u > 0.3 ? 'choque' : 'reta'; }
    else { HE.ik(1, 40, -400); HE.maoD = clava(0.1); HE.ik(-1, -60, -170); HE.boca = 'reta'; HE.exp = 'normal'; }
    const imp = win(u, 0.5, 0.55, 0.58, 0.7), [a, b] = shake(t, 14 * imp);
    st.setCam(lerp(560, 480, u) + a, 1450 + b, lerp(1.25, 1.5, u));
    caverna(st, t, { extra: c => { leao(c, lx, ly, 0.85, t, { rugido: caiu ? 0 : Math.max(win(u, 0, 0.1, 0.25, 0.32), pulo), salto: caiu ? 0 : pulo, caido: caiu ? 1 : 0 }); HE.draw(c, t); if (imp > 0) explosao(c, 430, CHAO - 260, 1.2, (u - 0.52) * 3, ['#fff6c0', '#ffd060', '#e08a2a'], { fumaca: false }); } });
    luz(st, ...tela(st, 600, 1000), 1000 * st.cam.zoom, 'rgba(255,210,130,0.6)', 0.6); st.overlay('#fff4d0', imp * 0.5);
    return;
  }
  if (fase === 'hidra') {   // a Hidra de Lerna: cabeças que se multiplicam, fogo nos cortes
    const u = prog(t, C4.hidra, C4.cerbero);
    const n = u < 0.55 ? 5 : 7, corte = u < 0.3 ? -1 : u < 0.55 ? 2 : u > 0.78 ? 3 : -1, fogo = u > 0.78 ? 1 : 0;
    const golpe = Math.sin(u * TAU * 3);
    HE.x = 230; HE.y = CHAO + 20; HE.olhar = [0.8, -0.6]; HE.rostoX = 10; HE.ik(1, 100 + golpe * 40, -330 + golpe * 60); HE.maoD = clava(0.6 + golpe * 0.4); HE.ik(-1, -80, -260); HE.maoE = tocha(); HE.boca = 'forcado';
    const multi = win(u, 0.52, 0.56, 0.6, 0.7), [a, b] = shake(t, 8 * (multi + fogo * 0.5));
    st.setCam(lerp(480, 560, u) + a, lerp(1350, 1250, u) + b, lerp(1.05, 0.95, u));
    pantano(st, t, { extra: c => { hidra(c, 700, CHAO + 40, 0.72, t, { n, corte, fogo, ataque: Math.max(0, Math.sin(u * TAU * 2)) * 0.6 }); HE.draw(c, t); if (fogo) explosao(c, 690, CHAO - 260, 1.1, (u - 0.78) * 4); } });
    st.overlay('#9aff9a', multi * 0.25); luz(st, ...tela(st, ...HE.mao(-1)), 500 * st.cam.zoom, 'rgba(255,170,70,0.7)', 0.7);
    return;
  }
  if (fase === 'cerbero') {   // Cérbero, o cão do submundo, acorrentado e acalmado
    const u = prog(t, C4.cerbero, C4.atlas), joga = sstep(0.35, 0.6, u), calmo = sstep(0.6, 0.85, u);
    HE.x = lerp(230, 320, sstep(0, 0.35, u)); HE.y = CHAO + 20; HE.olhar = [0.9, 0]; HE.rostoX = 10; HE.ik(1, 140, -240 + (1 - joga) * 40); HE.maoD = corrente(); HE.ik(-1, -60, -170); HE.maoE = clava(-0.3); HE.boca = calmo > 0.5 ? 'reta' : 'forcado';
    st.setCam(lerp(520, 560, u), 1420, lerp(1.2, 1.35, u));
    submundo(st, t, { extra: c => {
      cerbero(c, 760, CHAO + 20, 0.82, t, { latido: (1 - calmo) * Math.abs(Math.sin(t * 7)), calmo });
      HE.draw(c, t);
      if (joga > 0) { const [mx, my] = HE.mao(1), alvo = [lerp(mx, 590, joga), lerp(my, 1420, joga)]; for (let k = 0; k < 18; k++) { const p = k / 17; ellipse(c, lerp(mx, alvo[0], p), lerp(my, alvo[1], p) + Math.sin(p * Math.PI) * 40 * (1 - calmo), 10, 15, null, { stroke: '#b8c0cc', lw: 5 }, p * 2); } }
    } });
    luz(st, ...tela(st, 760, 1400), 600 * st.cam.zoom, `rgba(255,60,40,0.5)`, 0.6 * (1 - calmo));
    return;
  }
  // Atlas: Héracles segura o céu nas costas
  const u = prog(t, C4.atlas, c4.fim), segura = t > C4.segura;
  AT.reset(); AT.s = 2.2; AT.x = segura ? lerp(300, -500, easeOut(prog(t, C4.segura, c4.fim))) : 470; AT.y = 1700;
  if (!segura) { AT.ik(1, 60, -420); AT.ik(-1, -60, -420); AT.frente = [true, true]; AT.exp = 'fechado'; AT.boca = 'forcado'; AT.squash = 0.05; }
  else { anda(AT, AT.x, 1700, t, 4); AT.olhar = [-0.8, 0]; AT.boca = 'sorriso'; }
  HE.reset(); serio(HE);
  if (!segura) { anda(HE, lerp(1000, 860, sstep(0, 0.6, prog(t, C4.atlas, C4.segura))), 1700, t, 6); HE.olhar = [-0.6, -1]; HE.maoD = clava(-0.2); HE.exp = 'normal'; }
  else { HE.x = 600; HE.y = 1700; HE.ik(1, 70, -400); HE.ik(-1, -70, -400); HE.frente = [true, true]; HE.squash = 0.08 + Math.sin(t * 20) * 0.006; HE.boca = 'forcado'; HE.exp = 'raiva'; HE.tremor = 0.6; HE.olhar = [0, 0.3]; HE.capaVento = 0.3; }
  const k = segura ? easeInOut(prog(t, C4.segura, c4.fim)) : 0;
  if (!segura) st.setCam(720, 1150, 0.95); else st.setCam(600, lerp(1250, 1000, k), lerp(1.5, 0.62, k));
  ceuAtlas(st, t, { giro: t * 0.05, extra: c => {
    const esf = segura ? [600, 1700 - 300 * HE.s * 0.92 - 230, 230] : [470, 1700 - 300 * 2.2 - 330, 340];
    if (segura) AT.draw(c, t); else HE.draw(c, t);
    esferaCeu(c, esf[0], esf[1], esf[2], t);
    if (segura) HE.draw(c, t); else AT.draw(c, t);
  } });
  luz(st, ...tela(st, 600, 900), 900 * st.cam.zoom, 'rgba(140,170,255,0.5)', 0.5);
} }) };

// =============== CENA 5 — monstros, gigantes e tudo pelo caminho ===============
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const u = prog(t, c5.inicio, c5.fim);
  HE.reset(); anda(HE, lerp(-150, 760, u), CHAO + 20, t, 5); HE.maoD = clava(-0.1); HE.olhar = [0.6, 0.3]; HE.rostoX = 8; serio(HE, 0.7); HE.palp = 0.35; HE.capaVento = 1; HE.piscar = pisca(t, 4);
  st.setCam(lerp(-200, 900, u), lerp(1300, 1420, u), lerp(0.85, 1.25, easeInOut(u)));
  ruinas(st, t, { extra: c => HE.draw(c, t) });
  tinta(st, '#ff8a4a', 0.25, 'soft-light');
} }) };

// =============== CENA 6 — a ironia: vencer monstros, mas não a culpa ===============
const C6 = { maos: L['6b'].inicio - 0.15, rosto: L['6c'].inicio - 0.1 };
export const c6 = { inicio: c5.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'penhasco'], [C6.maos, 'maos'], [C6.rosto, 'rosto']]);
  HE.reset(); sentado(HE, 300, 1560, 110); HE.headY = 6 + respira(t); HE.piscar = pisca(t, 4.6); HE.capaVento = 0.7;
  let escuro = 0, fantasma = 0;
  if (fase === 'penhasco') {   // sentado sozinho diante do mar, ao entardecer
    const u = prog(t, c6.inicio, C6.maos);
    HE.bracos(0.15, 0.3, 0.15, 0.3); HE.ik(1, 60, -150); HE.ik(-1, -60, -150); HE.olhar = [0.6, 0.2]; HE.rostoX = 8; triste(HE, 0.4); HE.boca = 'reta';
    st.setCam(lerp(520, 440, u), lerp(1380, 1430, u), lerp(1.0, 1.35, easeInOut(u)));
  } else if (fase === 'maos') {   // ele olha as próprias mãos; a lembrança da família aparece e se desfaz
    const u = prog(t, C6.maos, C6.rosto);
    HE.ik(1, 34, -196); HE.ik(-1, -34, -196); HE.frente = [true, true]; HE.olhar = [0, 1]; triste(HE, 0.8); HE.mareja = 0.5 * u;
    if (u > 0.75) HE.exp = 'fechado';
    fantasma = win(u, 0.1, 0.35, 0.6, 0.85);
    st.setCam(lerp(420, 380, u), lerp(1440, 1420, u), lerp(1.8, 2.3, easeInOut(u)));
  } else {   // close final: a raiva dá lugar ao cansaço e à tristeza
    const u = prog(t, C6.rosto, c6.fim);
    HE.ik(1, 60, -150); HE.ik(-1, -60, -150); HE.olhar = [lerp(0.3, 0.1, u), lerp(0.1, 0.5, u)]; triste(HE, 0.5 + 0.5 * sstep(0.2, 0.6, u)); HE.mareja = 0.8; HE.palp = lerp(0.3, 0.5, u);
    if (u < 0.15) { serio(HE, 0.6); }
    const [hx, hy] = HE.cabeca(); st.setCam(hx + 6, hy + 60, lerp(3.0, 4.3, easeInOut(u)));
    escuro = sstep(0.2, 1, u);
  }
  penhasco(st, t, { escuro, extra: c => {
    rrect(c, 180, 1560, 240, 60, 24, '#4a3e4a', { lw: 6 });
    c.save(); c.translate(480, 1610); c.rotate(1.3); clava(0)(c, 1); c.restore();
    if (fantasma > 0) { c.save(); c.globalAlpha = fantasma * 0.45; c.filter = 'sepia(1) brightness(1.2)'; ME.reset(); ME.x = 560; ME.y = 1640; ME.boca = 'sorriso'; ME.olhar = [-0.8, 0]; ME.rostoX = -10; ME.draw(c, t); F0.reset(); F0.x = 690; F0.y = 1650; F0.boca = 'sorriso'; F0.olhar = [-0.8, -0.3]; F0.draw(c, t); F1.reset(); F1.x = 790; F1.y = 1655; F1.boca = 'sorriso'; F1.olhar = [-0.8, -0.3]; F1.draw(c, t); c.restore(); glow(c, 680, 1450, 300, '#ffe0b0', fantasma * 0.3); }
    HE.draw(c, t);
    if (fase === 'rosto' && t > F('6c', 0.35)) lagrima(c, HE, (t - F('6c', 0.35)) * 0.4, 1);
  } });
  tinta(st, '#ff9a5a', 0.25 * (1 - escuro), 'soft-light'); tinta(st, '#1a1424', 0.55 * escuro);
} }) };
