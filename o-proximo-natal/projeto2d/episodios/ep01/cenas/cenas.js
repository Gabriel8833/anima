// NO PRÓXIMO NATAL — melancólico (56 s exatos). Planos sincronizados fala a fala com tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeInOut, TAU } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, vgrad, limb, shape } from '../../../motor/desenho.js';
import { rua, RUA, escritorio, ESC, relogio, celularFoto, salaJantar, CEIA, cadeira, salaArvore, bebe, janelaoFogos, entrada, cozinhaNoite,
  predio, PREDIO, sacada, ceuNoite, ceuFogos, skyline, arvoreNatal, cordaLuzes, bokeh, flashFogos } from '../../../cenarios/proximo.js';
import { camadaDesf } from '../../../cenarios/calcada.js';
import { paiP, mulherM, filhoP, senhora, lucasP, funcionario, pedestre, maeL, zeE, amigaE, criancaD, paiJovem, maeJovemL, vovoE, vovo, eleR, elaR,
  jovemD, nucaJovem, maeH, filhoM, canecaMao, celular2 } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, raios } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L['n' + n].inicio, E = n => L['n' + n].fim;
function pal(n, i0) { const f = L['n' + n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco (cabeças brancas) ----------
const PAI = paiP(), MAE = mulherM(), KID = filhoP(), SRA = senhora(), WK = lucasP(), CLN = funcionario(), COL = pedestre(2);
const VIU = maeL(), FI3 = zeE(), NOR = amigaE(), K3a = criancaD(0), K3b = criancaD(1);
const PJ = paiJovem(), MJ = maeJovemL(), VO = vovoE(), VA = vovo(), ELE = eleR(), ELA = elaR();
const JOV = jovemD(), MH = maeH(), FM = filhoM();
const TODOS = [PAI, MAE, KID, SRA, WK, CLN, COL, VIU, FI3, NOR, K3a, K3b, PJ, MJ, VO, VA, ELE, ELA, JOV, MH, FM];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; Q.walk = null; Q.mareja = 0; Q.suor = 0; Q.pupila = 1; Q.headTilt = 0; Q.rostoX = 0; Q.squash = 0; Q.semSombra = false; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function base(Q, x, y, t, o = 0, k = 1) { Q.reset(); Q.x = x; Q.y = y; Q.s *= k; Q.piscar = pisca(t, 4.2, o); Q.headY = Math.sin(t * 1.3 + o) * 2.5; Q.ik(-1, -50, -100); Q.ik(1, 50, -100); return Q; }
const cam = (st, x, y, z, rot = 0) => st.setCam(x, y, z, rot);
// câmera centrada num ponto de uma camada com paralaxe p (zoom efetivo zf nessa camada)
const camP = (st, x, y, zf, p) => st.setCam(540 + (x - 540) / p, 960 + (y - 960) / p, 1 + (zf - 1) / p);
const plano = (Q, c, t) => { Q.semSombra = true; Q._drawPlano(c, t); };   // figura pequena (dentro de janela), sem iluminação extra
const D = (Q, c, t) => { if (c) Q.draw(c, t); };
const respira = (Q, t, o = 0) => { Q.headY = Math.sin(t * 1.1 + o) * 3; };
function nuca(c, Q, cor = '#1c1820') { const [hx, hy] = Q.cabeca(), r = 74 * Q.s * (Q.d.cab || 1); for (const sd of [-1, 1]) ellipse(c, hx + sd * r * 0.97, hy + 8 * Q.s, 10 * Q.s, 17 * Q.s, '#fbf7ef', { lw: 4 }); circle(c, hx, hy - 3 * Q.s, r + 3 * Q.s, cor, { lw: 5 }); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.13); shape(c, cc => { cc.moveTo(hx + Math.cos(a - 0.12) * r, hy + Math.sin(a - 0.12) * r); cc.lineTo(hx + Math.cos(a) * (r + 22 * Q.s), hy + Math.sin(a) * (r + 22 * Q.s)); cc.lineTo(hx + Math.cos(a + 0.12) * r, hy + Math.sin(a + 0.12) * r); cc.closePath(); }, cor, { stroke: null }); } ellipse(c, hx - r * 0.3, hy - r * 0.5, r * 0.3, r * 0.1, 'rgba(200,210,255,0.18)', { stroke: null }, -0.4); }
// rosto marejado: brilho úmido + lágrima que escorre
function lagrima(c, Q, t, a, k = 1) { if (a <= 0.01) return; const [hx, hy] = Q.cabeca(), s = Q.s; const u = (t * 0.25) % 1;
  c.save(); c.globalAlpha = a; shape(c, cc => { cc.moveTo(hx - 30 * s * Q.flip, hy - 2 * s); cc.quadraticCurveTo(hx - 34 * s * Q.flip, hy + (10 + u * 50) * s, hx - 30 * s * Q.flip, hy + (14 + u * 56) * s * k); }, null, { stroke: 'rgba(200,230,255,0.85)', lw: 4 * s });
  circle(c, hx - 30 * s * Q.flip, hy + (16 + u * 56) * s * k, 4.5 * s, 'rgba(220,240,255,0.95)', { stroke: null }); c.restore(); }
// luz colorida dos fogos sobre a cena
function luzFogos(st, f, cor = '#c8a8ff') { if (f > 0.02) { const c = st.c; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.14 * f; c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); } }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzCfg = 'noite') => SH.push({ a, fn, luzCfg });

// ============ CENA 1 — cidade na noite de Natal (0 – I(2)) ============
const [J1x, J1y, J1w, J1h] = RUA.j1, [J2x, J2y, J2w, J2h] = RUA.j2;
// janela 1: família montando a árvore (pai ergue o filho para pôr a estrela; mãe desenrola o pisca-pisca)
function familiaArvore(c, t, ilum = false) {
  const k = 0.5, yb = J1y + J1h + 40, d = (Q, cc) => ilum ? Q.draw(cc, t) : plano(Q, cc, t);
  arvoreNatal(c, J1x + 205, yb - 20, 0.62, t, 1);
  base(MAE, J1x + 60, yb, t, 0.5, k); MAE.ik(-1, -40, -230, true); MAE.ik(1, 70, -190, true); MAE.frente = [true, true]; MAE.boca = 'sorriso'; MAE.olhar = [0.6, -0.2]; MAE.headTilt = 0.08;
  d(MAE, c); cordaLuzes(c, ...MAE.mao(-1), ...MAE.mao(1), t, 6, 18, 2, 0.6);
  const ergue = 0.5 + 0.5 * Math.sin(t * 1.4);
  base(PAI, J1x + 150, yb, t, 1.2, k); PAI.ik(-1, -50, -330 - 40 * ergue, false); PAI.ik(1, 50, -330 - 40 * ergue, false); PAI.exp = 'feliz'; PAI.boca = 'aberta'; PAI.olhar = [0.4, -1];
  base(KID, J1x + 150, yb - 150 - 22 * ergue, t, 2, k); KID.ik(1, 80, -290, false); KID.boca = 'aberta'; KID.exp = 'feliz'; KID.headTilt = 0.1;
  d(PAI, c); d(KID, c);
  const [hx, hy] = KID.mao(1); shape(c, cc => { for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? 5 : 12; cc.lineTo(hx + Math.cos(a) * rr, hy - 6 + Math.sin(a) * rr); } cc.closePath(); }, '#ffd23a', { lw: 2 }); glow(c, hx, hy - 6, 40, '#ffe080', 0.7);
}
// janela 2: pessoa sozinha com a caneca, olhando a rua
function pedestreSacolas(c, t, x0 = -200) {
  const x = x0 + t * 70; base(COL, x, 1640, t, 3, 1.0); COL.walk = t * 4.2; COL.ik(-1, -60, -60, false); COL.ik(1, 60, -60, false); COL.boca = 'sorriso'; COL.olhar = [1, 0]; COL.draw(c, t);
  for (const sd of [-1, 1]) { const [mx, my] = COL.mao(sd); rrect(c, mx - 32, my + 8, 64, 74, 6, sd < 0 ? '#b83a3a' : '#3a7a5a', { lw: 4 }); shape(c, cc => cc.arc(mx, my + 10, 18, Math.PI, TAU), null, { lw: 4 }); line(c, [[mx - 32, my + 40], [mx + 32, my + 40]], '#e8c860', 6); }
}
function sozinhaCafe(c, t, ilum = false) {
  const k = 0.62, yb = J2y + J2h + 70;
  glow(c, J2x + 40, J2y + 60, 160, '#c8d0e8', 0.25);
  base(SRA, J2x + 125, yb, t, 0.7, k); SRA.ik(1, 40, -205 + Math.sin(t * 0.8) * 8, true); SRA.frente = [false, true]; SRA.maoD = canecaMao(); SRA.olhar = [0.2, 0.5]; SRA.palp = 0.35; SRA.boca = 'reta'; respira(SRA, t);
  SRA.ik(-1, -10, -200, true); SRA.frente = [true, true];
  ilum ? SRA.draw(c, t) : plano(SRA, c, t);
  // vidro embaçado pela respiração
  const u = 0.5 + 0.5 * Math.sin(t * 1.1); c.save(); c.globalAlpha = 0.16 + 0.1 * u; ellipse(c, J2x + 125, J2y + 170, 70 + 20 * u, 46 + 10 * u, '#dfe8ff', { stroke: null }); c.restore();
}
shot(0, (st, t, u, a, b) => {   // panorâmica lenta pela rua iluminada
  const k = easeInOut(u); cam(st, lerp(200, 980, k), lerp(980, 1120, k), lerp(0.78, 0.9, k));
  rua(st, t, { desf: 1, in1: c => familiaArvore(c, t), in2: c => sozinhaCafe(c, t), extra: c => pedestreSacolas(c, t, 150) });
});
shot(pal(1, 5), (st, t, u, a, b) => {   // aproxima da janela 1: família montando a árvore
  const k = easeOut(u); cam(st, J1x + J1w / 2 + lerp(-40, 0, k), J1y + J1h / 2 + 10, lerp(2.7, 3.2, k));
  rua(st, t, { desf: 1.4, in1: c => familiaArvore(c, t, true), in2: c => sozinhaCafe(c, t) });
}, 'janela');
shot(pal(1, 12), (st, t, u, a, b) => {   // janela 2: alguém sozinho com o café, olhando a rua
  const k = easeOut(u); cam(st, J2x + J2w / 2 + lerp(30, 0, k), J2y + J2h / 2 + 10, lerp(3.0, 3.5, k));
  rua(st, t, { desf: 1.4, in1: c => familiaArvore(c, t), in2: c => sozinhaCafe(c, t, true), extra: c => pedestreSacolas(c, t, 150) });
}, 'janelaFria');

// ============ CENA 2 — trabalhando na noite de Natal (I(2) – I(3)) ============
function trabalhador(c, t, { olhaRel = 0, digita = 1, celular = 0, sorri = 0, olhaJan = 0 } = {}) {
  base(WK, ESC.mesaX - 70, 1560, t, 0.3); respira(WK, t);
  const j = Math.sin(t * 22) * 6 * digita;
  WK.ik(-1, -40, -180 + j, true); WK.ik(1, 60, -180 - j, true); WK.frente = [true, true];
  WK.olhar = [0.5, 0.2]; WK.palp = 0.45; WK.boca = 'reta';   if (olhaRel) { WK.olhar = [1, -1]; WK.palp = 0.2; WK.headTilt = -0.06; }
  if (olhaJan) { WK.olhar = [-1, -0.6]; WK.rostoX = -10; WK.palp = 0.15; }
  if (celular) { WK.ik(1, 30, -185, true); WK.ik(-1, -20, -180, true); WK.maoD = celular2(1); WK.olhar = [0, 0.6]; WK.palp = 0.3; WK.boca = sorri > 0.5 ? 'sorriso' : 'reta'; WK.mareja = 0.5 * sorri; }
  D(WK, c, t);
}
function fundoEscritorio(c, t) {   // poucas pessoas: o faxineiro ao fundo e uma colega indo embora
  base(CLN, -560 + Math.sin(t * 0.6) * 40, 1640, t, 2, 0.85); CLN.ik(-1, -30, -150, true); CLN.ik(1, 40, -120, true); CLN.frente = [true, true]; CLN.olhar = [0.3, 0.8]; CLN.palp = 0.4; CLN.draw(c, t);
  rrect(c, CLN.x - 20, CLN.y - 140, 10, 140, 3, '#c8a040', { stroke: null }); rrect(c, CLN.x - 60, CLN.y - 10, 90, 14, 4, '#3a6ab8', { stroke: null });
  const xc = 1900 - ((t * 60) % 900); base(COL, xc, 1660, t, 3, 0.9); COL.flip = -1; COL.walk = t * 4; COL.ik(1, 50, -160, true); COL.frente = [false, true]; COL.boca = 'sorriso'; COL.olhar = [-1, 0]; COL.draw(c, t);
}
shot(I(2), (st, t, u, a, b) => {   // plano geral: escritório quase vazio, só uma mesa acesa
  cam(st, lerp(560, 520, u), lerp(1200, 1260, u), lerp(1.3, 1.45, easeOut(u)));
  escritorio(st, t, { desf: 0.8, fundo: c => fundoEscritorio(c, t), extra: c => trabalhador(c, t) });
}, 'escritorio');
shot(pal(2, 3), (st, t, u, a, b) => {   // relógio analógico na parede (ponteiro anda devagar)
  camP(st, ESC.relX - 20, ESC.relY + 40, lerp(3.2, 3.5, u), 0.85);
  escritorio(st, t, { desf: 0, hora: [21, 58 + u * 1.5 - t * 0.05], extra: c => trabalhador(c, t, { olhaRel: 1, digita: 0 }) });
}, 'escritorio');
shot(pal(2, 6), (st, t, u, a, b) => {   // o celular: foto da família
  cam(st, ESC.mesaX - 60, 1250, 2.4); escritorio(st, t, { desf: 3.5, extra: c => trabalhador(c, t, { celular: 1, digita: 0 }) });
  st.camada(0, c => { const k = easeOut(prog(t, a, a + 0.5)); celularFoto(c, 540, lerp(1180, 1000, k), 1.05, t, { foto: { pessoas: 3 }, polegar: [lerp(150, 60, Math.sin(t * 1.5) * 0.5 + 0.5), 370], deslize: 0 }); });
}, 'celular');
shot(pal(2, 10) - 0.1, (st, t, u, a, b) => {   // sorriso discreto, olhos brilhando
  trabalhador(null, t, { celular: 1, sorri: 1, digita: 0 });
  const [hx, hy] = WK.cabeca(); cam(st, hx + 20, hy + 60, lerp(2.7, 3.0, u));
  escritorio(st, t, { desf: 3, extra: c => { trabalhador(c, t, { celular: 1, sorri: u > 0.15 ? 1 : 0, digita: 0 }); glow(c, hx, hy + 40, 260, '#bcd4ff', 0.3); } });
}, 'celular');

// ============ CENA 3 — a ceia e a cadeira vazia (I(3) – I(5)) ============
const MY = 1500;   // pés de quem está sentado atrás da mesa
function familiaCeia(c, t, { ri = 1, viuva = 'olha', mar = 0, tremer = 0, lag = 0, lagK = 1 } = {}) {
  const r = (Q, x, y, o, k = 1) => { base(Q, x, y, t, o, k); Q.exp = ri ? 'feliz' : 'normal'; Q.boca = ri && Math.sin(t * 3 + o * 2) > -0.3 ? 'aberta' : 'sorriso'; Q.headY = Math.abs(Math.sin(t * 5 + o)) * -6 * ri; Q.headTilt = Math.sin(t * 1.2 + o) * 0.06; };
  r(K3a, -300, 1400, 0.2); K3a.ik(1, 60, -260, false); D(K3a, c, t);
  r(NOR, 100, MY, 1.1); NOR.ik(1, 50, -190, true); NOR.frente = [false, true]; NOR.olhar = [1, 0]; D(NOR, c, t);
  r(FI3, 320, MY, 2.3); FI3.ik(-1, -80, -230, false); FI3.olhar = [-1, 0]; D(FI3, c, t);
  r(K3b, 560, 1400, 3.1); K3b.ik(-1, -70, -250, false); K3b.ik(1, 70, -250, false); D(K3b, c, t);
  base(VIU, 1180, MY, t, 4); respira(VIU, t, 1); VIU.ik(-1, -70, -125, true); VIU.ik(1, 70, -125, true); VIU.frente = [true, true];
  if (viuva === 'olha') { VIU.olhar = [-1, 0.25]; VIU.rostoX = -8; VIU.palp = 0.4; VIU.boca = 'triste'; }
  else if (viuva === 'forca') { VIU.olhar = [-0.3, 0]; VIU.boca = 'sorriso'; VIU.palp = 0.35; }
  VIU.mareja = mar; if (tremer) VIU.boca = 'tremendo';
  D(VIU, c, t); if (c) lagrima(c, VIU, t, lag, lagK);
}
shot(I(3), (st, t, u, a, b) => {   // travelling pela mesa: rostos felizes
  cam(st, lerp(-380, 620, easeInOut(u)), 1230, 1.75);
  salaJantar(st, t, { desf: 1.2, atras: c => familiaCeia(c, t) });
}, 'ceia');
shot(pal(3, 6), (st, t, u, a, b) => {   // ...até chegar na cadeira vazia e parar
  const k = easeInOut(u); cam(st, lerp(620, CEIA.cadeiraX, k), lerp(1230, 1260, k), lerp(1.75, 2.1, k));
  salaJantar(st, t, { desf: 1.2, atras: c => familiaCeia(c, t, { ri: 1 }) });
}, 'ceia');
shot(I(4), (st, t, u, a, b) => {   // close: a cadeira vazia, o casaco no encosto, o prato intocado
  cam(st, CEIA.cadeiraX + lerp(-20, 10, u), 1250, lerp(2.9, 3.2, u));
  salaJantar(st, t, { desf: 2.2, atras: c => familiaCeia(c, t, { ri: 1 }) });
  st.mundo(c => { c.save(); c.globalAlpha = 0.9; ellipse(c, CEIA.cadeiraX - 30, CEIA.mesaY + 14, 26, 9, null, { stroke: '#2a2a30', lw: 4 }); ellipse(c, CEIA.cadeiraX + 30, CEIA.mesaY + 14, 26, 9, null, { stroke: '#2a2a30', lw: 4 }); line(c, [[CEIA.cadeiraX - 4, CEIA.mesaY + 14], [CEIA.cadeiraX + 4, CEIA.mesaY + 14]], '#2a2a30', 4); c.restore(); });
}, 'ceia');
shot(pal(4, 5), (st, t, u, a, b) => {   // ela olha para a cadeira, em silêncio; os olhos enchem d'água
  familiaCeia(null, t); const [hx, hy] = VIU.cabeca();
  cam(st, hx - 40, hy + 70, lerp(2.6, 2.95, u));
  salaJantar(st, t, { desf: 2.4, atras: c => familiaCeia(c, t, { viuva: 'olha', mar: sstep(0.1, 0.7, u), tremer: u > 0.55, lag: sstep(0.6, 0.9, u), lagK: u }) });
}, 'ceiaFria');
shot(pal(4, 10), (st, t, u, a, b) => {   // plano geral: todos riem; ela tenta sorrir, a cadeira continua vazia
  cam(st, lerp(780, 820, u), 1220, lerp(1.08, 1.14, u));
  salaJantar(st, t, { desf: 1.0, atras: c => familiaCeia(c, t, { viuva: u < 0.45 ? 'forca' : 'olha', mar: 0.7 }) });
  camadaDesf(st, 1.35, 9, c => { c.save(); c.globalAlpha = 0.85; cadeira(c, 1500, 2050, 1.6, { casaco: 0 }); c.restore(); });
}, 'ceia');

// ============ CENA 4 — o bebê e o novo amor (I(5) – I(7)) ============
function familiaBebe(c, t, { boceja = 0, dedo = 0 } = {}) {
  base(PJ, 360, 1650, t, 0.4); PJ.headTilt = 0.1; PJ.olhar = [1, 0.6]; PJ.boca = 'sorriso'; PJ.palp = 0.2; PJ.ik(1, 150, -200 + dedo * 10, true); PJ.frente = [false, true]; D(PJ, c, t);
  base(MJ, 640, 1650, t, 1.1); MJ.headTilt = -0.12; MJ.olhar = [-0.4, 0.9]; MJ.boca = 'sorriso'; MJ.palp = 0.15; MJ.ik(-1, -60, -170, true); MJ.ik(1, 60, -150, true); MJ.frente = [true, true]; D(MJ, c, t);
  if (c) bebe(c, MJ.x - 10, MJ.y - 175, 0.62, t, { boceja, mao: dedo, rot: 0.1 + Math.sin(t * 1.4) * 0.03 });
}
function avos(c, t, { emo = 0 } = {}) {
  base(VO, 250, 1480, t, 2.2); VO.lean = 0.08; VO.olhar = [1, 0.8]; VO.exp = emo ? 'feliz' : 'normal'; VO.boca = 'sorriso'; VO.mareja = emo * 0.8;
  if (emo) { VO.ik(-1, -30, -300, true); VO.frente = [true, false]; } VO.draw(c, t);
  base(VA, 800, 1480, t, 3.4); VA.lean = -0.08; VA.olhar = [-1, 0.8]; VA.exp = emo ? 'feliz' : 'normal'; VA.boca = 'sorriso'; VA.ik(1, 20, -220, true); VA.ik(-1, -20, -230, true); VA.frente = [true, true]; VA.mareja = emo * 0.6; VA.draw(c, t);
}
shot(I(5), (st, t, u, a, b) => {   // outra casa: árvore acesa, família em volta do recém-nascido
  cam(st, lerp(700, 560, easeOut(u)), lerp(1250, 1320, u), lerp(1.0, 1.3, easeOut(u)));
  salaArvore(st, t, { fundo: c => avos(c, t), atras: c => familiaBebe(c, t) });
}, 'sala');
shot(I(6), (st, t, u, a, b) => {   // close no bebê: boceja e segura o dedo do pai
  familiaBebe(null, t); cam(st, MJ.x - 40, MJ.y - 190, lerp(3.2, 3.5, u));
  salaArvore(st, t, { desf: 2.2, fundo: c => avos(c, t), atras: c => familiaBebe(c, t, { boceja: win(u, 0.15, 0.3, 0.45, 0.6), dedo: sstep(0.55, 0.8, u) }) });
}, 'sala');
shot(pal(6, 9), (st, t, u, a, b) => {   // alguém encontrou um novo amor: casal de mãos dadas perto da árvore
  cam(st, lerp(1180, 1240, u), 1330, lerp(1.9, 2.1, u));
  salaArvore(st, t, { desf: 1.6, sofa: false, atras: c => {
    base(ELE, 1160, 1700, t, 0.5); ELE.ik(1, 80, -130, false); ELE.olhar = [1, -0.2]; ELE.boca = 'sorriso'; ELE.palp = 0.25; ELE.headTilt = 0.05; ELE.draw(c, t);
    const k = sstep(0.2, 0.6, u); base(ELA, 1330, 1700, t, 1.5); ELA.lean = -0.1 * k; ELA.headTilt = -0.14 * k; ELA.ik(-1, -90, -130, false); ELA.exp = k > 0.5 ? 'feliz' : 'normal'; ELA.boca = 'sorriso'; ELA.olhar = [-1, 0]; ELA.blush = 0.5; ELA.draw(c, t);
  } });
}, 'sala');
shot(pal(6, 14), (st, t, u, a, b) => {   // os avós emocionados; a câmera abre e mostra todos juntos
  const p0 = easeInOut(sstep(0, 0.4, u)), k = easeInOut(sstep(0.45, 1, u)); cam(st, lerp(lerp(260, 800, p0), 540, k), lerp(1180, 1300, k), lerp(2.3, 1.05, k));
  salaArvore(st, t, { desf: lerp(1.8, 0.8, k), fundo: c => avos(c, t, { emo: 1 }), atras: c => familiaBebe(c, t) });
}, 'sala');

// ============ CENA 5 — montagem (I(7) – I(9)) ============
shot(I(7), (st, t, u, a, b) => {   // jovem sozinho vendo os fogos pela janela
  cam(st, 560, lerp(1080, 1040, u), lerp(1.08, 1.22, u));
  janelaoFogos(st, t, { extra: (c, f) => { base(JOV, 660, 1980, t, 0.8, 1.6); JOV.ik(1, 60, -300, false); JOV.ik(-1, -50, -120, false); respira(JOV, t); JOV.draw(c, t); nuca(c, JOV); }, frente: (st2, f) => luzFogos(st2, f) });
}, 'fogos');
shot(pal(7, 4), (st, t, u, a, b) => {   // um homem trabalhando enquanto a cidade comemora
  cam(st, lerp(600, 560, u), 1060, lerp(1.15, 1.25, u));
  const ol = win(u, 0.25, 0.35, 0.65, 0.78);
  escritorio(st, t, { desf: 1.2, fogos: 1, hora: [23, 59], extra: c => trabalhador(c, t, { digita: 1 - ol, olhaJan: ol > 0.5 }) });
  luzFogos(st, flashFogos(t, 4) * 0.7);
}, 'escritorioFogos');
shot(I(8), (st, t, u, a, b) => {   // alguns estão felizes: foto de família com temporizador (flash)
  cam(st, 560, 1330, lerp(1.6, 1.75, u));
  const fl = pal(8, 2) - 0.15;
  salaArvore(st, t, { desf: 1.4, sofa: false, atras: c => {
    const pose = t > fl;
    base(PAI, 420, 1700, t, 0.3); PAI.ik(1, 110, -300, true); PAI.frente = [false, true]; PAI.exp = pose ? 'feliz' : 'normal'; PAI.boca = pose ? 'aberta' : 'sorriso'; PAI.lean = 0.06;
    base(MAE, 640, 1700, t, 1.3); MAE.ik(-1, -90, -300, true); MAE.frente = [true, false]; MAE.exp = pose ? 'feliz' : 'normal'; MAE.boca = pose ? 'aberta' : 'sorriso'; MAE.lean = -0.06;
    base(KID, 530, 1700, t, 2.1); KID.jump = pose ? Math.abs(Math.sin(t * 9)) * 40 : 0; KID.ik(-1, -80, -300, false); KID.ik(1, 80, -300, false); KID.exp = 'feliz'; KID.boca = 'aberta';
    PAI.draw(c, t); MAE.draw(c, t); KID.draw(c, t);
  } });
  st.camada(1.3, c => { rrect(c, 470, 1820, 140, 240, 18, '#121216', { lw: 5 }); circle(c, 540, 1860, 10, t < fl && (t * 4) % 1 < 0.5 ? '#ff3a3a' : '#3a1a1a', { stroke: null }); });
  st.overlay('#ffffff', win(t, fl, fl + 0.02, fl + 0.06, fl + 0.4) * 0.85);
}, 'sala');
shot(pal(8, 3), (st, t, u, a, b) => {   // outros tentando ser fortes: mãe abraça o filho que chegou
  cam(st, lerp(560, 600, u), 1280, lerp(1.75, 1.95, u));
  entrada(st, t, { extra: c => {
    const sw = Math.sin(t * 1.3) * 0.03;
    base(FM, 660, 1760, t, 0.6); FM.flip = -1; FM.lean = -0.1 + sw; FM.headTilt = 0.12; FM.ik(-1, -40, -110, false); FM.ik(1, 170, -250, true); FM.frente = [true, true]; FM.exp = 'fechado'; FM.boca = 'reta';
    base(MH, 470, 1760, t, 1.6); MH.lean = 0.12 + sw; MH.headTilt = 0.16; MH.ik(1, 150, -260, true); MH.ik(-1, 60, -250, true); MH.frente = [true, true]; MH.exp = 'fechado'; MH.boca = 'tremendo'; MH.mareja = 0.9;
    MH.draw(c, t); FM.draw(c, t); lagrima(c, MH, t, 0.9);
    const [mx, my] = MH.mao(1); circle(c, mx + 10, my, 16, '#fbf7ef', { lw: 4 });
  } });
}, 'entrada');
shot(pal(8, 9), (st, t, u, a, b) => {   // ...voltar no tempo: fotos antigas no celular
  camP(st, 600, 1250, 1.8, 0.8); cozinhaNoite(st, t, { desf: 4 });
  st.camada(0, c => celularFoto(c, 540, 980, 1.08, t, { brilho: 0.9, foto: { velho: true, sepia: 1, fundo: 'campo' }, polegar: null, deslize: easeInOut(sstep(0.5, 0.75, u)) }));
}, 'celular');
shot(pal(8, 15), (st, t, u, a, b) => {   // por mais cinco minutos: o rosto iluminado pelo celular
  cam(st, 560, lerp(1430, 1410, u), lerp(1.55, 1.7, u));
  cozinhaNoite(st, t, { desf: 3, extra: c => { base(VIU, 560, 1900, t, 0.5, 1.8); VIU.ik(1, 20, -180, true); VIU.ik(-1, -20, -170, true); VIU.frente = [true, true]; VIU.maoD = celular2(1); VIU.olhar = [0, 0.7]; VIU.palp = 0.3; VIU.boca = u > 0.4 ? 'sorriso' : 'tremendo'; VIU.mareja = 1; VIU.draw(c, t); lagrima(c, VIU, t, 1, 0.8 + u); const [mx, my] = VIU.mao(1); glow(c, mx, my - 60, 420, '#bcd4ff', 0.4); rrect(c, -200, 1640, 1500, 60, 8, '#4a5266', { lw: 5 }); rrect(c, -200, 1700, 1500, 400, 0, '#2a3040', { stroke: null }); ellipse(c, 300, 1630, 46, 12, '#e8e4dc', { lw: 4 }); rrect(c, 270, 1570, 60, 64, 10, '#e8e4dc', { lw: 4 }); } });
}, 'celular');

// ============ CENA 6 — Ano Novo: janelas, fogos e o céu (I(9) – fim) ============
const PX = (i) => PREDIO.x + (i % PREDIO.cols) * PREDIO.gx, PY = (i) => PREDIO.y + Math.floor(i / PREDIO.cols) * PREDIO.gy;
const JV = 13;   // janela da sacada dela
function historias(t, ilum = -1) {
  return (i, x, y, w, h) => {
    const k = 0.5, yb = y + h + 46, d = (Q, c) => (i === ilum ? Q.draw(c, t) : plano(Q, c, t));
    if (i === 1) return c => { base(ELE, x + 90, yb, t, 0.2, k); ELE.ik(1, 90, -240, true); ELE.frente = [false, true]; ELE.exp = 'feliz'; ELE.boca = 'sorriso'; base(ELA, x + 145, yb, t, 1, k); ELA.ik(-1, -90, -240, true); ELA.frente = [true, false]; ELA.exp = 'feliz'; ELA.headTilt = -0.2; ELA.lean = -0.1; d(ELE, c); d(ELA, c); };
    if (i === 4) return c => { const j = Math.abs(Math.sin(t * 7)) * 18; base(PAI, x + 60, yb, t, 0.4, k); PAI.jump = j; PAI.ik(-1, -70, -330, false); PAI.ik(1, 70, -330, false); PAI.exp = 'feliz'; PAI.boca = 'aberta';
      base(KID, x + 120, yb - 10, t, 1.2, k); KID.jump = Math.abs(Math.sin(t * 7 + 1)) * 22; KID.ik(-1, -70, -300, false); KID.ik(1, 70, -300, false); KID.exp = 'feliz'; KID.boca = 'aberta';
      base(MAE, x + 175, yb, t, 2, k); MAE.jump = Math.abs(Math.sin(t * 7 + 2)) * 18; MAE.ik(1, 70, -330, false); MAE.exp = 'feliz'; MAE.boca = 'aberta'; d(PAI, c); d(MAE, c); d(KID, c); };
    if (i === 6) return c => { base(SRA, x + 115, yb, t, 0.9, k); SRA.ik(1, 70, -290, false); SRA.maoD = canecaMao(); SRA.olhar = [-1, 0]; SRA.boca = 'sorriso'; SRA.palp = 0.3; d(SRA, c); rrect(c, x + 20, y + 120, 50, 60, 3, '#c8b088', { lw: 2 }); };
    if (i === 9) return c => { for (const [Q, dx, o] of [[K3a, 80, 0], [K3b, 150, 1]]) { base(Q, x + dx, yb - 40, t, o, k); Q.ik(-1, -50, -330, false); Q.ik(1, 50, -330, false); Q.boca = 'o'; Q.olhar = [0, -1]; Q.olhoTam = 1.2; d(Q, c); } };
    if (i === 10) return c => { base(JOV, x + 115, yb, t, 0.5, k); JOV.ik(1, 40, -280, true); JOV.frente = [false, true]; JOV.maoD = celular2(1); JOV.boca = 'aberta'; JOV.exp = 'feliz'; d(JOV, c); };
    if (i === 15) return c => { base(PJ, x + 85, yb, t, 0.2, k); PJ.ik(1, 90, -200, true); PJ.frente = [false, true]; PJ.boca = 'sorriso'; base(MJ, x + 150, yb, t, 0.9, k); MJ.ik(-1, -40, -170, true); MJ.ik(1, 50, -150, true); MJ.frente = [true, true]; MJ.boca = 'sorriso'; d(PJ, c); d(MJ, c); bebe(c, MJ.x - 6, MJ.y - 88, 0.3, t, { rot: 0.1 }); };
    if (i === 18) return c => { const sw = Math.sin(t * 1.6); base(VO, x + 95 + sw * 8, yb, t, 0.3, k); VO.lean = 0.06 + sw * 0.05; VO.ik(1, 80, -250, true); VO.frente = [false, true]; VO.exp = 'feliz'; VO.boca = 'sorriso'; base(VA, x + 150 + sw * 8, yb, t, 1.4, k); VA.lean = -0.06 + sw * 0.05; VA.ik(-1, -80, -260, true); VA.frente = [true, false]; VA.exp = 'feliz'; VA.boca = 'sorriso'; VA.headTilt = -0.15; d(VO, c); d(VA, c); };
    if (i === 21) return c => { base(FI3, x + 80, yb, t, 0.2, k); FI3.ik(1, 70, -300, false); FI3.exp = 'feliz'; FI3.boca = 'aberta'; base(NOR, x + 150, yb, t, 1.1, k); NOR.ik(-1, -70, -300, false); NOR.exp = 'feliz'; NOR.boca = 'aberta'; d(FI3, c); d(NOR, c); for (const Q of [FI3, NOR]) { const [mx, my] = Q.mao(Q === FI3 ? 1 : -1); rrect(c, mx - 5, my - 26, 10, 26, 3, 'rgba(240,220,160,0.9)', { lw: 1.5 }); } };
    if (i === JV) return c => { c.fillStyle = 'rgba(255,220,160,0.25)'; c.fillRect(x, y, w, h); };
    return null;
  };
}
function elaNaSacada(c, t, k = 0.5) {
  const x = PX(JV) + PREDIO.jw / 2, y = PY(JV) + PREDIO.jh + 108;
  base(VIU, x, y, t, 0.7, k); VIU.headY = -6; VIU.olhar = [0.2, -1]; VIU.palp = 0.15; VIU.mareja = 0.9; VIU.boca = 'sorriso'; VIU.ik(-1, -50, -150, true); VIU.ik(1, 50, -150, true); VIU.frente = [true, true]; VIU.draw(c, t);
  const P = PREDIO, xx = PX(JV); line(c, [[xx - 40, P.y + Math.floor(JV / P.cols) * P.gy + P.jh + 110], [xx + P.jw + 40, P.y + Math.floor(JV / P.cols) * P.gy + P.jh + 110]], '#5a5a72', 8);
  for (let q = 0; q < 8; q++) line(c, [[xx - 30 + q * ((P.jw + 60) / 7), PY(JV) + P.jh + 46], [xx - 30 + q * ((P.jw + 60) / 7), PY(JV) + P.jh + 110]], '#5a5a72', 5);
  rrect(c, xx - 40, PY(JV) + P.jh + 30, P.jw + 80, 16, 3, '#5a5a72', { stroke: null });
}
shot(I(9), (st, t, u, a, b) => {   // fogos do Ano Novo: a câmera sobe pela fachada, cada janela uma história
  cam(st, lerp(420, 520, u), lerp(1500, 700, easeInOut(u)), 1.4);
  const f = predio(st, t, { hist: historias(t) }); st.mundo(c => elaNaSacada(c, t)); luzFogos(st, f);
}, 'fogos');
shot(pal(9, 5) + 0.1, (st, t, u, a, b) => {   // ...quem ama por perto: o casal de idosos dança devagar
  cam(st, PX(18) + PREDIO.jw / 2, PY(18) + PREDIO.jh / 2 + 10, lerp(3.3, 3.6, u));
  const f = predio(st, t, { hist: historias(t, 18), desf: 1.5 }); luzFogos(st, f);
}, 'janela');
shot(E(9) + 0.25, (st, t, u, a, b) => {   // ela na sacada, olhando o céu: sorriso discreto, olhos marejados
  st.camada(0.1, c => ceuNoite(c, -1500, -1400, 5000, 3600, t, { lua: null }));
  let f = 0; camadaDesf(st, 0.35, 2, c => { f = ceuFogos(c, t, { dx: -100, dy: -100, esc: 1.5 }); skyline(c, -1400, 2400, 1500, t, { seed: 21, alt: 600 }); });
  cam(st, 540, lerp(1520, 1490, u), lerp(1.75, 1.9, u));
  st.mundo(c => { base(VIU, 560, 2250, t, 0.7, 2.0); VIU.headY = -8 + Math.sin(t * 0.9) * 3; VIU.olhar = [0.15, -1]; VIU.palp = 0.12; VIU.mareja = 0.95; VIU.boca = u > 0.25 ? 'sorriso' : 'reta'; VIU.ik(-1, -60, -150, true); VIU.ik(1, 60, -150, true); VIU.frente = [true, true]; VIU.draw(c, t); lagrima(c, VIU, t, sstep(0.3, 0.6, u), 1);
    sacada(c, -400, 1500, 1980, t); });
  luzFogos(st, f, '#ffc8a0');
}, 'fogosRosto');
shot(pal(10, 5), (st, t, u, a, b) => {   // a câmera se afasta: ela pequena na sacada, a cidade iluminada pelos fogos
  const k = easeInOut(u), x = PX(JV) + PREDIO.jw / 2, y = PY(JV) + PREDIO.jh;
  cam(st, lerp(x, 540, k), lerp(y - 40, 880, k), lerp(3.0, 0.62, k));
  const f = predio(st, t, { hist: historias(t), desf: lerp(2, 0.6, k) }); st.mundo(c => elaNaSacada(c, t)); luzFogos(st, f);
}, 'fogos');

// ---------- luzes por ambiente ----------
const LUZES = {
  noite: { dir: -1, sombra: 0.45, tinta: '#3a4a8a', tintaA: 0.3, aro: 'rgba(170,190,255,0.85)', aroA: 0.6, topo: 0.04, proj: { a: 0.3, dx: 0.5, comp: 0.26, blur: 10 } },
  janela: { dir: -1, sombra: 0.3, tinta: '#ffd8a0', tintaA: 0.14, aro: 'rgba(255,220,160,0.9)', aroA: 0.6, topo: 0.14, proj: { a: 0.0, dx: 0.5, comp: 0.26, blur: 8 } },
  janelaFria: { dir: 1, sombra: 0.4, tinta: '#8a9ad0', tintaA: 0.22, aro: 'rgba(190,210,255,0.9)', aroA: 0.7, topo: 0.06, proj: { a: 0.0, dx: 0.5, comp: 0.26, blur: 8 } },
  escritorio: { dir: -1, sombra: 0.42, tinta: '#8a98c8', tintaA: 0.2, aro: 'rgba(255,214,150,0.9)', aroA: 0.75, topo: 0.08, proj: { a: 0.2, dx: 0.6, comp: 0.26, blur: 10 } },
  escritorioFogos: { dir: -1, sombra: 0.45, tinta: '#7a88c0', tintaA: 0.24, aro: 'rgba(220,190,255,0.95)', aroA: 0.8, topo: 0.06, proj: { a: 0.2, dx: 0.6, comp: 0.26, blur: 10 } },
  celular: { dir: 1, sombra: 0.5, tinta: '#6a7ab8', tintaA: 0.3, aro: 'rgba(190,215,255,0.95)', aroA: 0.8, topo: 0.0, proj: { a: 0.1, dx: 0.4, comp: 0.26, blur: 10 } },
  ceia: { dir: -1, sombra: 0.3, tinta: '#ffd89a', tintaA: 0.14, aro: 'rgba(255,214,150,0.9)', aroA: 0.65, topo: 0.16, proj: { a: 0.2, dx: 0.4, comp: 0.26, blur: 8 } },
  ceiaFria: { dir: 1, sombra: 0.38, tinta: '#c8b8a8', tintaA: 0.18, aro: 'rgba(190,205,255,0.85)', aroA: 0.65, topo: 0.1, proj: { a: 0.2, dx: 0.4, comp: 0.26, blur: 8 } },
  sala: { dir: 1, sombra: 0.28, tinta: '#ffd8a0', tintaA: 0.14, aro: 'rgba(255,214,150,0.95)', aroA: 0.75, topo: 0.16, proj: { a: 0.28, dx: 0.5, comp: 0.26, blur: 8 } },
  entrada: { dir: -1, sombra: 0.34, tinta: '#e8c898', tintaA: 0.16, aro: 'rgba(170,195,255,0.9)', aroA: 0.75, topo: 0.12, proj: { a: 0.28, dx: 0.5, comp: 0.26, blur: 8 } },
  fogos: { dir: 1, sombra: 0.5, tinta: '#4a5aa0', tintaA: 0.3, aro: 'rgba(220,190,255,0.95)', aroA: 0.85, topo: 0.04, proj: { a: 0.2, dx: -0.5, comp: 0.26, blur: 10 } },
  fogosRosto: { dir: 1, sombra: 0.42, tinta: '#5a6ab0', tintaA: 0.26, aro: 'rgba(255,210,180,0.95)', aroA: 0.9, topo: 0.06, proj: { a: 0.0, dx: -0.5, comp: 0.26, blur: 10 } },
};
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzCfg]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
export const AMBIENTE = t => { let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++; return SH[i].luzCfg; };
const lim = [0, I(2), I(3), I(5), I(7), I(9), DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
