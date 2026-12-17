// TIPOS DE ALUNOS NA HORA DA PROVA — comédia escolar, planos sincronizados com tempos.json.
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, limb, speedLines, sparkle, star5, OUT } from '../../../motor/desenho.js';
import * as A from '../../../cenarios/escola.js';
import { PISO, RODAPE, MESA_Y, PROF_MESA_Y } from '../../../cenarios/escola.js';
import { daviP, rafaP, nicoP, liaP, betoP, jucaP, colegaP, profP } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, E = n => L[n].fim;
function pal(n, i0) { return tempoPalavra(L[n], i0); }
const W = 1080, H = 1920, DUR = T.duracao;
const PELE = '#fbf7ef';

// ---------- elenco ----------
const DA = daviP(), RA = rafaP(), NI = nicoP(), LI = liaP(), BE = betoP(), JU = jucaP(), PR = profP();
const C1 = colegaP(0), C2 = colegaP(1), C3 = colegaP(2);
const TODOS = [DA, RA, NI, LI, BE, JU, PR, C1, C2, C3];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s; P.reset = () => { r(); P.s = s0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.tremor = 0; P.walk = null; P.mareja = 0; P.suor = 0; P.pupila = 1; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.veia = 0; P.vermelho = 0; P.semSombra = false; P.semSombraProj = false; P.sob = [0, 0]; P.sobA = [0, 0]; P.brilhoOlhos = 0; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.3, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
function base(P, x, y, t, o = 0) { P.reset(); P.x = x; P.y = y; P.piscar = pisca(t, 3.3, o); P.olhar = [0, 0]; return P; }
function anda(P, x, t, { vel = 8, dir = 1, y = PISO, o = 0, bracos = 1 } = {}) {
  base(P, x, y, t, o); P.flip = dir; P.walk = t * vel + o; const s = Math.sin(P.walk);
  if (bracos) { P.ik(-1, -50 + s * 28, -112); P.ik(1, 50 - s * 28, -112); }
  return P;
}
function sombra(c, x, y, rx, a = 0.25) { ellipse(c, x, y, rx, rx * 0.16, `rgba(30,20,40,${a})`, { stroke: null }); }
function flashB(st, t, a, d = 0.18, cor = '#ffffff', k0 = 0.7) { const k = Math.max(1 - prog(t, a, a + d), 0) * (t >= a ? 1 : 0); if (k > 0) st.camada(0, c => { c.save(); c.globalAlpha = k0 * k; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function falando(P, t, on) { if (on) P.boca = Math.sin(t * 22) > 0 ? 'aberta' : 'meia'; }
const sobUma = (P, k = 1) => { P.sob = [0, -16 * k]; P.sobA = [0, 0.25 * k]; };
const sala = (st, t, o, extra, desf = 1.2, frente = null) => A.sala(st, t, A.SALA_AULA, { desf, o, extra, frente });
function velocidade(st, t, k, cor = 'rgba(255,255,255,0.85)') { if (k <= 0.01) return; st.camada(0, c => speedLines(c, 540, 960, 40, 420, 1300, 0.55 * k, t, cor)); }
function vinhetaCor(st, cor, a) { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 400, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }

// ---------- a turma (uma fileira de carteiras) ----------
const X = { c1: -1300, ju: -900, li: -500, ra: -100, da: 300, ni: 700, be: 1100, c2: 1500 };
const ROW = [['c1', C1], ['ju', JU], ['li', LI], ['ra', RA], ['da', DA], ['ni', NI], ['be', BE], ['c2', C2]];
const PX = 2050;   // mesa do professor
const PRX = PX + 170;   // onde o professor fica (ao lado da mesa)
// pose padrão: sentado, mãos no tampo, olhando a folha (escrevendo)
function sentado(P, x, t, o = 0, escreve = 1) {
  base(P, x, PISO, t, o); P.pernas = [{ p: [-40, 0], j: [-56, -150] }, { p: [40, 0], j: [56, -150] }];
  const w = Math.sin(t * 16 + o) * 6 * escreve;
  P.ik(-1, -84, -122); P.ik(1, 76 + w, -124 + Math.abs(w) * 0.3); if (escreve) P.maoD = A.lapisMao;
  P.olhar = [0, 0.85]; P.headTilt = Math.sin(t * 1.3 + o) * 0.03; P.boca = 'reta';
  return P;
}
// desenha a fileira; mods: { chave: (P) => {} }, mesa: { chave: opts }, so: lista de chaves visíveis
function turma(c, t, { mods = {}, mesa = {}, folhas = null, sombras = 1 } = {}) {
  ROW.forEach(([k, P], i) => {
    const x = X[k];
    if (sombras) sombra(c, x, PISO, 200, 0.2);
    A.cadeira(c, x);
    sentado(P, x, t, i * 0.7, 1);
    mods[k]?.(P, x);
    if (P.alpha > 0) P.draw(c, t);
    A.carteira(c, x, t, { folha: folhas ? folhas(k, i) : 1, ...(mesa[k] || {}) });
    if (P.alpha > 0 && !P.semBracos) P.drawArms(c, t);
  });
}
// ---------- Davi em close (abre e fecha o vídeo: loop) ----------
const DAVI_CAM = [300, 1402, 3.7];
function daviPanico(P, k = 1) {   // k = intensidade do pânico
  P.olhoTam = 1 + 0.55 * k; P.exp = 'medo'; P.boca = k > 0.5 ? 'tremendo' : 'reta'; P.suor = k > 0.3 ? 1 : 0; P.tremor = 0.45 * k; P.olhar = [0, 0.75]; P.piscar = 0; P.sob = [0, -14 * k]; P.sobA = [0.2 * k, 0];
  P.ik(-1, -96, -126, true); P.ik(1, 96, -126, true); P.maoD = null;
}
function gotas(c, P, t, k = 1, n = 4) { if (k <= 0) return; const [hx, hy] = P.cabeca(); for (let i = 0; i < n; i++) { const f = ((t * 0.9) + i / n) % 1, s = i % 2 ? 1 : -1; ellipse(c, hx + s * (36 + i * 4), hy - 10 + f * 70, 5, 8, 'rgba(140,200,255,0.9)', { stroke: 'rgba(40,90,160,0.6)', lw: 1.5 }); } }
function closeDavi(st, t, k, z = 0) {
  cam(st, DAVI_CAM[0], DAVI_CAM[1] - z * 20, DAVI_CAM[2] + z);
  sala(st, t, {}, c => turma(c, t, { mods: { da: (P) => daviPanico(P, k) } }), 3);
  st.mundo(c => gotas(c, DA, t, k));
}

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'aula') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — a sala recebendo a prova =================
const W0 = 0.75, Z1 = pal('n1', 9) - 0.05;
shot(0, (st, t) => closeDavi(st, t, 1), 'aula');
shot(W0, (st, t, u, a, b) => {   // recua rápido e atravessa as carteiras; folhas caindo em cada mesa
  const k = easeInOut(prog(t, a, a + 0.5)), x = lerp(X.da, X.c1 + 200, k) + easeInOut(prog(t, a + 0.5, b)) * (X.da - X.c1 - 200);
  cam(st, x, lerp(1402, 1300, k), lerp(3.4, 1.35, k), shake(t, 0.1), Math.sin(t * 2) * 0.02);
  sala(st, t, {}, c => {
    turma(c, t, { folhas: (key) => { const tc = a + 0.5 + (X[key] - X.c1) / (X.da - X.c1) * (b - a - 0.7); return t > tc + 0.3 ? 1 : 0; },
      mods: Object.fromEntries(ROW.map(([key]) => [key, (P) => { const tc = a + 0.5 + (X[key] - X.c1) / (X.da - X.c1) * (b - a - 0.7); P.maoD = null; P.olhar = t > tc + 0.3 ? [0, 0.85] : [0.4, -0.4]; if (t > tc + 0.3 && t < tc + 0.9) { P.exp = 'preocupado'; P.boca = 'o'; } }])) });
    ROW.forEach(([key]) => { const tc = a + 0.5 + (X[key] - X.c1) / (X.da - X.c1) * (b - a - 0.7), f = prog(t, tc - 0.3, tc + 0.3); if (f > 0 && f < 1) { c.save(); c.translate(X[key] + Math.sin(f * 9) * 40, lerp(800, MESA_Y - 20, f)); c.rotate(Math.sin(f * 7) * 0.6); rrect(c, -60, -76, 120, 152, 4, '#ffffff', { lw: 3 }); c.restore(); } });
  }, 1.2);
  velocidade(st, t, 0.5 * (1 - prog(t, a, a + 0.6)));
}, 'aula');
shot(Z1, (st, t, u, a, b) => {   // close: notícia terrível (zoom dramático)
  const k = easeOut(prog(t, a, a + 0.25));
  cam(st, X.da, lerp(1440, 1402, k), lerp(2.2, 3.7, k) + u * 0.3, shake(t, 0.3 * (1 - k)));
  sala(st, t, {}, c => turma(c, t, { mods: { da: (P) => { daviPanico(P, 0.5 + 0.5 * k); P.boca = 'o'; } } }), 3);
  flashB(st, t, a, 0.15, '#ffffff', 0.6);
  vinhetaCor(st, 'rgba(120,0,20,1)', 0.35 * k);
}, 'drama');

// ================= CENA 2 — o desesperado =================
shot(I('n2') - 0.2, (st, t, u, a, b) => {   // apresentação: tremendo
  cam(st, X.da, lerp(1420, 1410, u), lerp(2.4, 2.7, u), shake(t, 0.08), -0.02);
  sala(st, t, {}, c => turma(c, t, { mods: { da: (P) => { daviPanico(P, 0.7); P.olhar = [0, 0]; P.boca = 'forcado'; P.tremeSorriso = 1; } }, mesa: { da: { tremor: 1 } } }), 2);
  st.mundo(c => gotas(c, DA, t, 0.7, 3));
}, 'aula');
const OLHA = pal('n3', 4), SUA = pal('n3', 9);
shot(I('n3') - 0.1, (st, t, u, a, b) => {   // olhos crescendo, suor escorrendo
  const k = easeBack(prog(t, OLHA - 0.1, OLHA + 0.3)), sw = prog(t, SUA - 0.3, b);
  cam(st, X.da, lerp(1405, 1395, u), lerp(3.2, 4.0, easeInOut(u)), shake(t, 0.06 + sw * 0.2));
  sala(st, t, {}, c => {
    turma(c, t, { mods: { da: (P) => { daviPanico(P, 0.4 + 0.6 * k); P.olhoTam = 1 + 0.75 * k; P.tremor = 0.2 + sw * 0.6; } }, mesa: { da: { tremor: sw } } });
    gotas(c, DA, t, sw, 8);
    if (sw > 0) { const [hx, hy] = DA.cabeca(); for (const s of [-1, 1]) line(c, [[hx + s * 46, hy + 10], [hx + s * 48, hy + 40 + sw * 50]], 'rgba(140,200,255,0.8)', 5); }
  }, 3);
}, 'aula');
const BOMBA = pal('n3', 10) - 0.05, REL = pal('n3', 13) + 0.1;
shot(BOMBA, (st, t, u, a, b) => {   // mão com lápis = desarmando uma bomba
  const ap = easeInOut(prog(t, a + 0.2, b)), tr = Math.sin(t * 40) * 6;
  cam(st, X.da, 1300, 1.2);
  sala(st, t, {}, null, 8);
  st.overlay('#1a0a10', 0.4);
  st.camada(0, c => {
    A.bombaFios(c, 540, 1500, 1.25, t, 1);
    A.folhaProva(c, 540, 820, 1.15, { sel: 7 });
    A.maoLapisClose(c, lerp(760, 470, ap) + tr, lerp(980, 870, ap) + tr * 0.6, 1.4, -0.15);
    if (Math.sin(t * 14) > 0) glow(c, 540, 960, 900, '#ff2020', 0.12);
  });
  vinhetaCor(st, 'rgba(160,0,10,1)', 0.5);
}, 'drama');
shot(REL, (st, t, u, a, b) => {   // aproxima do relógio (tique-taque)
  cam(st, 540, 960, 1);
  sala(st, t, {}, null, 7);
  st.overlay('#140c18', 0.3);
  st.camada(0, c => { const s = lerp(3.2, 4.0, u); A.relogio(c, 540, 900, 95 * s, 10, 42 + (t - a) * 3); });
  st.vignette(0.4);
}, 'aula');
shot(E('n3') - 0.05, (st, t, u, a, b) => {   // de volta ao rosto: pânico total, lápis quebra
  cam(st, X.da, 1400, lerp(3.8, 4.3, u), shake(t, 0.35));
  sala(st, t, {}, c => { turma(c, t, { mods: { da: (P) => { daviPanico(P, 1); P.boca = 'grito'; P.olhoTam = 1.75; P.olhar = [0, 0]; } }, mesa: { da: { tremor: 1 } } }); gotas(c, DA, t, 1, 8); }, 3);
  vinhetaCor(st, 'rgba(120,0,20,1)', 0.3);
}, 'drama');

// ================= CENA 3 — o confiante =================
shot(I('n4') - 0.2, (st, t, u, a, b) => {   // apresentação: sorriso convencido, brilho no dente
  cam(st, X.ra, lerp(1410, 1400, u), lerp(2.5, 2.9, u), [0, 0], 0.02);
  sala(st, t, {}, c => {
    turma(c, t, { mods: { ra: (P) => { P.olhar = [0, 0]; P.exp = 'feliz'; P.boca = 'sorriso'; sobUma(P, 0.8); P.headTilt = -0.1; P.maoD = null; P.ik(1, 50, -250, true); } } });
    const [hx, hy] = RA.cabeca(); const k = Math.max(0, Math.sin((t - a) * 5)); sparkle(c, hx + 18, hy + 28, 22 * k, '#ffffff', 1); sparkle(c, hx - 40, hy - 70, 18, '#fff6c0', 0.8);
  }, 2);
}, 'aula');
const MAO = pal('n5', 5);
shot(I('n5') - 0.1, (st, t, u, a, b) => {   // escreve rapidíssimo e levanta a mão
  const ma = prog(t, MAO - 0.2, MAO + 0.1);
  cam(st, X.ra, 1420, lerp(2.3, 2.1, u), shake(t, 0.1 * (1 - ma)));
  sala(st, t, {}, c => {
    turma(c, t, { mods: { ra: (P) => { P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0, 0.8]; if (ma <= 0) { const w = Math.sin(t * 60) * 26; P.ik(1, 30 + w, -124, true); } else { P.bracoD = { a: lerp(0.4, 2.9, easeBack(ma)), b: 0.15 }; P.frente = [true, false]; P.maoD = null; P.olhar = [0, 0]; sobUma(P, 1); } } } });
    if (ma <= 0) for (let i = 0; i < 5; i++) { const r = rng(i + Math.floor(t * 20)); circle(c, X.ra + 30 + r() * 80, MESA_Y - 40 - r() * 40, 8 + r() * 10, 'rgba(200,200,210,0.6)', { stroke: null }); }
  }, 2);
  velocidade(st, t, 0.5 * (1 - ma));
}, 'aula');
const ENT = pal('n5', 7);
shot(pal('n5', 6), (st, t, u, a, b) => {   // anda como campeão e entrega a prova
  const k = prog(t, a, ENT + 0.1), x = lerp(PRX - 760, PRX - 300, easeOut(k));
  cam(st, lerp(PRX - 420, PRX - 200, u), 1330, lerp(1.35, 1.45, u));
  sala(st, t, {}, c => {
    sombra(c, PRX, PISO, 160);
    const P = base(PR, PRX, PISO, t); P.olhar = [-1, 0]; P.rostoX = -10; P.exp = 'normal'; P.boca = 'reta'; sobUma(P, 0.6);
    const pega = t > ENT + 0.15; if (pega) { P.ik(-1, -90, -200); P.maoE = A.provaMao; }
    P.draw(c, t); A.mesaProf(c, PX - 160, t, { pilha: 0.6 });
    sombra(c, x, PISO, 110);
    const R = k < 1 ? anda(RA, x, t, { vel: 5 }) : base(RA, x, PISO, t); R.flip = 1; R.exp = 'feliz'; R.boca = 'sorriso'; R.headTilt = -0.12; R.lean = -0.08; sobUma(R, 0.7); R.walk = k < 1 ? (t - a) * 5 : null;
    if (!pega) { R.ik(1, 120, -230); R.maoD = A.provaMao; } else R.bracos(0.2, 0.1, 2.6, 0.3);
    R.draw(c, t);
    for (let i = 0; i < 14; i++) { const r = rng(i + 5), f = ((t - a) * 0.7 + r()) % 1; rrect(c, x - 400 + r() * 800, 900 + f * 700, 14, 22, 3, ['#e2302a', '#f4c430', '#2f7fe0', '#35a868'][i % 4], { stroke: null }); }
  }, 1.4);
  st.camada(0, c => glow(c, 540, 700, 700, '#fff6d0', 0.25));
}, 'campeao');
shot(I('n6') - 0.2, (st, t, u, a, b) => {   // close da prova: o verso está em branco (três páginas)
  cam(st, PX, 1300, 1.3);
  sala(st, t, {}, null, 8);
  st.overlay('#140c18', 0.25);
  const pv = prog(t, a + 0.15, pal('n6', 5) + 0.25);
  st.camada(0, c => {
    for (let p = 2; p >= 0; p--) { const f = clamp(pv * 3 - p); if (f >= 1) continue; c.save(); c.translate(540, 900); c.scale(Math.cos(f * Math.PI) , 1); A.folhaProva(c, 0, 0, 1.15, { verso: 1 }); c.restore(); }
    A.folhaProva(c, 540, 900, 1.15, { verso: 1 });
    c.save(); c.translate(540, 900); c.scale(Math.cos(Math.min(1, pv * 3) * Math.PI), 1); A.folhaProva(c, 0, 0, 1.15, { verso: pv > 0.17 ? 1 : 0, marcas: [1, 3, 0, 2, 4] }); c.restore();
    for (const s of [-1, 1]) ellipse(c, 540 + s * 330, 1100, 70, 110, PELE, { lw: 6 }, s * 0.3);
  });
}, 'aula');
shot(pal('n6', 5), (st, t, u, a, b) => {   // ele para, olha para trás: choque
  const k = easeBack(prog(t, a, a + 0.35));
  cam(st, PX - 500, 1400, lerp(2.6, 3.0, u), shake(t, 0.3 * k));
  sala(st, t, {}, c => {
    sombra(c, PX - 520, PISO, 110);
    const R = base(RA, PX - 520, PISO, t); R.flip = -1; R.olhar = [1, 0]; R.rostoX = 12; R.exp = 'choque'; R.boca = 'grito'; R.olhoTam = 1 + 0.5 * k; R.suor = 1; R.bracos(0.6 + k * 1.4, 0.3); R.jump = Math.sin(prog(t, a, a + 0.35) * Math.PI) * 40;
    R.draw(c, t);
  }, 2);
}, 'aula');

// ================= CENA 4 — o chutador profissional =================
shot(I('n7') - 0.2, (st, t, u, a, b) => {   // analisando, óculos brilham
  cam(st, X.ni, lerp(1415, 1405, u), lerp(2.6, 3.0, u));
  sala(st, t, {}, c => {
    turma(c, t, { mods: { ni: (P) => { P.exp = 'raiva'; P.boca = 'reta'; P.olhar = [0, 0.6]; P.sob = [4, 6]; P.maoD = null; P.ik(1, 20, -232, true); P.headTilt = 0.06; } } });
    const [hx, hy] = NI.cabeca(), g = Math.max(0, Math.sin((t - a) * 4)); sparkle(c, hx - 30, hy - 20, 26 * g, '#ffffff', 1); sparkle(c, hx + 22, hy - 16, 20 * g, '#ffffff', 1);
  }, 2);
}, 'aula');
const MARCA = pal('n8', 5);
shot(I('n8') - 0.1, (st, t, u, a, b) => {   // fecha os olhos, lápis para o alto… e marca com confiança absurda
  const up = easeOut(prog(t, a, a + 0.5)), dn = easeIn(prog(t, MARCA - 0.15, MARCA + 0.05));
  cam(st, X.ni, lerp(1380, 1400, dn), lerp(2.3, 2.6, u), shake(t, impulse(t, MARCA + 0.05, 1, 0.3)));
  sala(st, t, {}, c => {
    turma(c, t, { mods: { ni: (P) => { P.exp = 'fechado'; P.boca = dn > 0.9 ? 'sorriso' : 'bico'; P.maoD = A.lapisMao; P.ik(1, lerp(lerp(40, 60, up), 40, dn), lerp(lerp(-124, -390, up), -126, dn), dn > 0.5); P.frente = [true, dn > 0.5]; P.headTilt = -0.12 * up * (1 - dn); } } });
    if (up > 0.9 && dn < 0.1) { const [mx, my] = NI.mao(1); glow(c, mx, my - 80, 120, '#fff6c0', 0.6); sparkle(c, mx, my - 90, 30, '#ffffff', 1); }
  }, 2);
  if (dn > 0.99) flashB(st, t, MARCA + 0.05, 0.15, '#ffffff', 0.5);
}, 'aula');
const COMP = pal('n8', 9), REV = E('n8') - 0.95;
shot(COMP, (st, t, u, a, b) => {   // competição científica imaginária
  cam(st, 540, 960, 1);
  st.camada(0, c => {
    A.palcoCiencia(c, W, H, t);
    const P = base(NI, 540, 1330, t); P.s = 0.74 * 1.5; P.semSombra = true; P.exp = 'feliz'; P.boca = 'sorriso'; P.headTilt = -0.08; P.bracos(2.6, 0.3, 2.7, 0.2); P.maoD = (cc, s2, tt) => A.trofeu(cc, 0, 10, 0.8); P.jump = Math.abs(Math.sin((t - a) * 4)) * 20;
    P.draw(c, t); const [hx, hy] = P.cabeca(); A.medalha(c, hx, hy + 150, 1.2);
    for (let i = 0; i < 24; i++) { const r = rng(i + 9), f = ((t - a) * 0.6 + r()) % 1; rrect(c, r() * W, f * H, 16, 26, 3, ['#e2302a', '#f4c430', '#2f7fe0', '#35a868', '#e85a9a'][i % 5], { stroke: null }); }
  });
  flashB(st, t, a, 0.2, '#ffffff', 0.7);
}, 'palco');
shot(REV, (st, t, u, a, b) => {   // a revelação: tudo marcado na mesma letra
  const n = Math.min(5, Math.floor(prog(t, a + 0.1, b - 0.3) * 5) + (t > a + 0.1 ? 1 : 0));
  cam(st, X.ni, 1300, 1.2);
  sala(st, t, {}, null, 8);
  st.overlay('#140c18', 0.2);
  st.camada(0, c => {
    const s = lerp(1.25, 1.15, u);
    A.folhaProva(c, 540, 900, s, { marcas: [0, 1, 2, 3, 4].map(q => q < n ? 2 : -1) });
    const q = Math.max(0, n - 1); A.maoLapisClose(c, 540 + (-190 + 2 * 92) * s + 6, 900 + (-200 + q * 116 + 54) * s - 10, 1.2, -0.1);
    if (n >= 5) { c.save(); c.globalAlpha = prog(t, b - 0.4, b - 0.2); rrect(c, 540 + (2 * 92 - 190 - 30) * s, 900 + (-200 + 54 - 34) * s, 60 * s, (4 * 116 + 68) * s, 30, null, { stroke: '#e2302a', lw: 8 }); c.restore(); }
  });
}, 'aula');

// ================= CENA 5 — a que olha para o teto =================
const OLHA_T = [pal('n9', 3), pal('n9', 6), pal('n9', 8)];
shot(I('n9') - 0.2, (st, t, u, a, b) => {   // olha teto, janela, lâmpada
  const i = t < OLHA_T[1] ? 0 : t < OLHA_T[2] ? 1 : 2;
  cam(st, X.li, lerp(1410, 1380, u), lerp(2.5, 2.8, u), [0, 0], [0.03, -0.04, 0.03][i]);
  sala(st, t, {}, c => turma(c, t, { mods: { li: (P) => { P.maoD = A.lapisMao; P.ik(1, 30, -250, true); P.exp = 'normal'; P.boca = i === 2 ? 'o' : 'lado'; P.olhar = [[0.2, -1], [-1, -0.5], [0.8, -1]][i]; P.rostoX = [2, -12, 10][i]; P.headTilt = [-0.12, 0.1, -0.15][i]; P.headY = -6; } } }), 2);
}, 'aula');
shot(pal('n9', 6) + 0.15, (st, t, u, a, b) => {   // ponto de vista: teto com lâmpada e ventilador
  cam(st, lerp(-300, 300, u), lerp(420, 380, u), 1.5, [0, 0], 0.04);
  sala(st, t, {}, null, 1.5);
}, 'aula');
const LUZC = I('n10') - 0.1, ESC = pal('n10', 6);
shot(LUZC, (st, t, u, a, b) => {   // a resposta desce do céu
  const k = easeOut(prog(t, a, a + 0.6)), d = prog(t, a + 0.2, b);
  cam(st, X.li, lerp(1360, 1390, u), lerp(2.2, 2.6, u));
  sala(st, t, { escuro: 0.5 }, c => {
    turma(c, t, { mods: { li: (P) => { P.maoD = null; P.bracos(2.4, 0.4, 2.4, 0.4); P.exp = 'feliz'; P.boca = 'aberta'; P.olhar = [0, -1]; P.headTilt = -0.06; P.brilhoOlhos = 0.5 * k; P.olhoTam = 1.2; } } });
    A.feixeCeu(c, X.li, 900, PISO, 260, k);
    A.ideiaDescendo(c, X.li, lerp(1000, 1220, easeOut(d)), 0.7, t, k);
  }, 2);
  st.overlay('#100818', 0.25 * (1 - k * 0.5));
}, 'ceu');
shot(ESC, (st, t, u, a, b) => {   // escreve orgulhosa
  cam(st, X.li, 1410, lerp(2.7, 3.0, u));
  sala(st, t, {}, c => turma(c, t, { mods: { li: (P) => { const w = Math.sin(t * 22) * 14; P.ik(1, 30 + w, -124, true); P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0, 0.85]; P.headTilt = 0.1; P.blush = 0.8; } } }), 2);
}, 'aula');
shot(E('n10') - 0.3, (st, t, u, a, b) => {   // revela: só escreveu o nome
  const nm = prog(t, a, a + 0.5);
  cam(st, X.li, 1300, 1.2);
  sala(st, t, {}, null, 8);
  st.overlay('#140c18', 0.2);
  st.camada(0, c => { const s = lerp(2.0, 1.15, easeInOut(prog(t, a + 0.5, b))), cy = lerp(1330, 900, easeInOut(prog(t, a + 0.5, b))); A.folhaProva(c, 540, cy, s, { nome: nm, coracao: prog(t, a + 0.4, a + 0.6) }); });
}, 'aula');

// ================= CENA 6 — o dorminhoco =================
const TERM = pal('n11', 6), DORME = pal('n11', 8), RONCA = pal('n11', 11), PROFA = pal('n11', 15) - 0.1;
function betoDorme(P, t, k = 1) { P.maoD = null; P.ik(-1, 30, -128, true); P.ik(1, -30, -132, true); P.frente = [true, true]; P.exp = 'fechado'; P.headY = 92 * k; P.headTilt = Math.sin(t * 2.2) * 0.12 * k; P.boca = Math.sin(t * 2.2) > 0 ? 'o' : 'meia'; P.piscar = 0; }
function bolhaRonco(c, P, t, k = 1) { const [hx, hy] = P.cabeca(), f = (Math.sin(t * 2.2) + 1) / 2; circle(c, hx + 16, hy + 26, (10 + f * 26) * k, 'rgba(200,230,255,0.55)', { stroke: 'rgba(120,170,220,0.8)', lw: 2 }); }
function ondasRonco(c, x, y, t, k = 1) { for (let i = 0; i < 4; i++) { const f = ((t * 1.6) + i / 4) % 1; c.save(); c.globalAlpha = (1 - f) * k; c.beginPath(); c.arc(x, y, 40 + f * 520 * k, -0.9, 0.9); c.strokeStyle = '#ffffff'; c.lineWidth = 10 * (1 - f) + 2; c.stroke(); c.beginPath(); c.arc(x, y, 40 + f * 520 * k, Math.PI - 0.9, Math.PI + 0.9); c.stroke(); c.restore(); } }
shot(I('n11') - 0.2, (st, t, u, a, b) => {   // termina, espreguiça, cruza os braços e apaga
  const tm = t > TERM, dm = prog(t, DORME - 0.4, DORME);
  cam(st, X.be, lerp(1415, 1425, u), lerp(2.5, 2.8, u));
  sala(st, t, {}, c => {
    turma(c, t, { mods: { be: (P) => { if (!tm) { P.palp = 0.55; return; } if (dm <= 0) { P.maoD = null; P.bracos(2.8, 0.5, 2.8, 0.5); P.boca = 'o'; P.exp = 'fechado'; P.headTilt = 0.15; P.frente = [false, false]; } else { betoDorme(P, t, dm); } } }, mesa: { be: { lapis: tm ? 1 : 0 } } });
    if (dm >= 1) bolhaRonco(c, BE, t, 1);
  }, 2);
}, 'aula');
shot(RONCA, (st, t, u, a, b) => {   // ronco: lápis vibrando nas outras mesas, ventilador
  const k = easeOut(prog(t, a, a + 0.4));
  cam(st, lerp(X.be - 80, X.be, u), 1340, lerp(1.45, 1.6, u), shake(t, 0.25 * k));
  sala(st, t, {}, c => {
    turma(c, t, { mods: { be: (P) => betoDorme(P, t), ni: (P) => { P.maoD = null; P.olhar = [1, 0]; P.rostoX = 12; P.exp = 'preocupado'; P.boca = 'tremendo'; P.ik(-1, -50, -250, true); P.ik(1, 50, -250, true); }, c2: (P) => { P.olhar = [-1, 0]; P.rostoX = -12; P.exp = 'raiva'; P.boca = 'torto'; P.maoD = null; P.ik(-1, -64, -296, true); P.ik(1, 64, -296, true); } },
      mesa: { ni: { lapis: 1, rolar: 1 }, c2: { lapis: 1, rolar: 1 }, be: { lapis: 1, rolar: 1, tremor: 0.6 } } });
    const [hx, hy] = BE.cabeca(); ondasRonco(c, hx, hy + 20, t, k); bolhaRonco(c, BE, t, 1.3);
  }, 1.4);
}, 'aula');
shot(PROFA, (st, t, u, a, b) => {   // o professor olha assustado
  const k = easeBack(prog(t, a, a + 0.3));
  cam(st, PRX - 60, lerp(1300, 1280, u), lerp(1.9, 2.2, u), shake(t, 0.15));
  sala(st, t, {}, c => {
    const P = base(PR, PRX, PISO, t); P.olhar = [-1, 0]; P.rostoX = -14; P.exp = 'choque'; P.boca = 'grito'; P.olhoTam = 0.86 + 0.5 * k; P.jump = 20 * k; P.bracos(0.6 + k * 1.2, 0.4); P.maoD = A.provaMao;
    P.draw(c, t); A.mesaProf(c, PX - 160, t, { pilha: 1 });
    ondasRonco(c, PRX - 700, 1300, t, 0.6);
  }, 2);
}, 'aula');

// ================= CENA 7 — "Professor, é pra entregar?" =================
shot(I('n12') - 0.15, (st, t, u, a, b) => {   // suspense: a luz cai, câmera desliza pela turma
  cam(st, lerp(X.ra, X.ju + 100, easeInOut(u)), 1360, lerp(1.6, 1.9, u));
  sala(st, t, { escuro: 0.7, vent: 0.3 }, c => turma(c, t, { mods: { ju: (P) => { P.olhar = [0, 0]; P.boca = 'reta'; P.maoD = null; const r = prog(t, b - 1.0, b); P.bracoD = { a: lerp(0.4, 2.9, easeInOut(r)), b: 0.15 }; P.frente = [true, false]; } } }), 1.6);
  st.overlay('#0a0614', 0.45);
  st.camada(0, c => glow(c, 540 - 120, 760, 520, '#fff2c8', 0.18));
}, 'drama');
const PERG = pal('n13', 4);
shot(I('n13') - 0.1, (st, t, u, a, b) => {   // Juca, de mão levantada, pergunta com toda inocência
  cam(st, X.ju, lerp(1380, 1370, u), lerp(2.4, 2.7, u));
  sala(st, t, {}, c => turma(c, t, { mods: { ju: (P) => { P.maoD = null; P.bracoD = { a: 2.95, b: 0.1 }; P.frente = [true, false]; P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0.6, 0]; P.rostoX = 8; P.headTilt = 0.08; P.blush = 0.6; falando(P, t, t > PERG && t < E('n13')); P.olhoTam = 1.15; } } }), 2);
}, 'aula');
shot(E('n13') - 0.1, (st, t, u, a, b) => {   // o professor se vira lentamente
  const v = easeInOut(prog(t, a, b - 0.1));
  cam(st, PRX - 60, lerp(1300, 1280, u), lerp(1.9, 2.3, u));
  sala(st, t, {}, c => {
    const P = base(PR, PRX, PISO, t); P.olhar = [lerp(1, -1, v), lerp(0.8, 0, v)]; P.rostoX = lerp(14, -12, v); P.headTilt = lerp(0.1, -0.05, v); P.exp = 'normal'; P.boca = 'reta'; P.maoD = A.lapisMao; P.ik(1, 70, -220, true); P.piscar = 0;
    P.draw(c, t); A.mesaProf(c, PX - 160, t, { pilha: 1 });
  }, 2);
}, 'aula');
const RESP = pal('n14', 4) - 0.1;
shot(I('n14') - 0.25, (st, t, u, a, b) => {   // close: incredulidade absoluta (olho tremendo)
  cam(st, PRX - 8, 1300, lerp(3.4, 4.1, easeInOut(u)));
  sala(st, t, {}, c => {
    const P = base(PR, PRX, PISO, t); P.olhar = [-0.5, 0]; P.rostoX = -6; P.exp = 'normal'; P.boca = 'reta'; P.piscar = 0; P.sob = [0, -10]; P.sobA = [0, 0.25]; P.veia = prog(t, a + 0.4, a + 0.8); P.olhoTam = 0.9 + Math.sin(t * 50) * 0.04;
    P.draw(c, t); A.mesaProf(c, PX - 160, t, { pilha: 1 });
  }, 2.5);
  st.vignette(0.35);
}, 'drama');
shot(RESP, (st, t, u, a, b) => {   // "Não, é pra levar pra casa e emoldurar!" — aponta a pilha e oferece a moldura
  const mo = easeBack(prog(t, pal('n14', 10) - 0.2, pal('n14', 11)));
  cam(st, PRX - 160, lerp(1330, 1310, u), lerp(1.6, 1.8, u));
  sala(st, t, {}, c => {
    const P = base(PR, PRX, PISO, t); P.olhar = [-0.6, 0]; P.rostoX = -8; P.exp = 'feliz'; P.boca = 'forcado'; sobUma(P, 1); P.headTilt = -0.06; falando(P, t, t < E('n14') && Math.sin(t * 3) > -0.6);
    if (mo <= 0) { P.ik(-1, -150, -190); P.ik(1, 80, -150); } else { P.ik(-1, -200, -250, true); P.ik(1, -30, -250, true); P.frente = [true, true]; P.headTilt = 0.1; }
    P.draw(c, t); A.mesaProf(c, PX - 160, t, { pilha: 1 });
    if (mo > 0) { const [ax, ay] = P.mao(-1), [bx, by] = P.mao(1), mx = (ax + bx) / 2 - 40, my = (ay + by) / 2 - 40; c.save(); c.translate(mx, my); c.scale(mo, mo); A.moldura(c, 0, 0, 190, 250, t); A.folhaProva(c, 0, 0, 0.32, { marcas: [1, 3, 0, 2, 4] }); c.restore(); for (let i = 0; i < 4; i++) sparkle(c, mx + Math.cos(t * 3 + i * 1.6) * 180, my + Math.sin(t * 3 + i * 1.6) * 200, 20, '#fff6c0', mo); if (mo >= 0.99) P.drawArms?.(c, t); }
  }, 2);
}, 'aula');

// ================= CENA 8 — "E você?" (montagem) e volta ao desesperado (loop) =================
const MONT = [['ra', (P) => { P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0, 0]; sobUma(P, 0.8); P.headTilt = -0.1; }],
  ['ni', (P) => { P.exp = 'fechado'; P.boca = 'sorriso'; P.ik(1, 50, -380, false); P.maoD = A.lapisMao; P.frente = [true, false]; }],
  ['li', (P) => { P.olhar = [0.3, -1]; P.headTilt = -0.15; P.boca = 'o'; }],
  ['be', (P, t) => betoDorme(P, t)],
  ['ju', (P) => { P.bracoD = { a: 2.95, b: 0.1 }; P.frente = [true, false]; P.exp = 'feliz'; P.boca = 'sorriso'; P.olhar = [0, 0]; P.maoD = null; }]];
const M0 = I('n15') - 0.15, FIM_D = pal('n15', 5) - 0.1, dM = (FIM_D - M0) / MONT.length;
MONT.forEach(([k, fn], i) => shot(M0 + i * dM, (st, t, u, a, b) => {
  cam(st, X[k], lerp(1405, 1395, u) + (k === 'be' ? 20 : 0), lerp(2.9, 3.2, u), [0, 0], i % 2 ? 0.03 : -0.03);
  sala(st, t, {}, c => { turma(c, t, { mods: { [k]: (P) => fn(P, t) } }); if (k === 'be') bolhaRonco(c, BE, t); }, 2.5);
  flashB(st, t, a, 0.1, '#ffffff', 0.45);
}, 'aula'));
shot(FIM_D, (st, t, u, a, b) => {   // de volta ao desesperado: mesmo enquadramento do início
  const k = easeInOut(u);
  closeDavi(st, t, lerp(0.2, 1, k), 0.5 * (1 - k));
  flashB(st, t, a, 0.1, '#ffffff', 0.45);
}, 'aula');

// ---------- luz e grade por plano ----------
const LUZES = {
  aula: { dir: -1, sombra: 0.26, tinta: '#fff4dc', tintaA: 0.1, aro: 'rgba(255,240,200,0.9)', aroA: 0.6, topo: 0.22, proj: { a: 0.26, dx: 0.4, comp: 0.2, blur: 8 } },
  campeao: { dir: 1, sombra: 0.24, tinta: '#fff6e0', tintaA: 0.12, aro: 'rgba(255,240,200,1)', aroA: 0.9, topo: 0.35, proj: { a: 0.26, dx: -0.4, comp: 0.2, blur: 8 } },
  drama: { dir: 1, sombra: 0.4, tinta: '#ffd8d0', tintaA: 0.12, aro: 'rgba(255,200,190,1)', aroA: 0.8, topo: 0.25, proj: { a: 0.4, dx: 0, comp: 0.2, blur: 6 } },
  palco: { dir: 1, sombra: 0.3, tinta: '#fff2d0', tintaA: 0.14, aro: 'rgba(255,240,190,1)', aroA: 1, topo: 0.4, proj: { a: 0, dx: 0, comp: 0.2, blur: 6 } },
  ceu: { dir: 1, sombra: 0.22, tinta: '#fff2b0', tintaA: 0.22, aro: 'rgba(255,240,170,1)', aroA: 1, topo: 0.5, proj: { a: 0.2, dx: 0, comp: 0.2, blur: 8 } },
};
const GR = {
  aula: { bloom: 0.3, quente: 0.1, frio: 0, contraste: 0.12, poeira: 0.3 },
  campeao: { bloom: 0.42, quente: 0.14, frio: 0, contraste: 0.14, poeira: 0.4 },
  drama: { bloom: 0.36, quente: 0.04, frio: 0.08, contraste: 0.2, poeira: 0.3 },
  palco: { bloom: 0.5, quente: 0.06, frio: 0.06, contraste: 0.16, poeira: 0.5 },
  ceu: { bloom: 0.55, quente: 0.16, frio: 0, contraste: 0.14, poeira: 0.6 },
};
SH.sort((p, q) => p.a - q.a);
function atual(t) { let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++; return i; }
export function grade(t) { return GR[SH[atual(t)].luzKey]; }
function desenhar(st, t) {
  const i = atual(t), s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
const lim = [0, I('n4') - 0.2, I('n7') - 0.2, I('n9') - 0.2, I('n11') - 0.2, I('n12') - 0.15, I('n15') - 0.15, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
