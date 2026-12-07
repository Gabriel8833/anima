// ENTROSA NÃO — cenas 1 a 8 (comédia)
import { clamp, lerp, sstep, win, easeOut, easeInOut, TAU, rng, shake } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { CHAO, tinta, luz, desatura, malaMao, lencoMao, celularE, copoMao, telaCelular, fotoMoldura, caixaoFundo, caixaoFrente, vela, coroaFlores, abajurCabeca, pedacoAlma, racha, FU, funeral, palco, inferno, vapor } from '../../../cenarios/entrosa.js';
import { SL, salaEla } from '../../../cenarios/ela.js';
import { zeE, debochado, amigaE, amigoE } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
// tempo de cada palavra da frase (proporcional ao tamanho das palavras)
function pal(id, i0, i1) { const f = L[id], ws = f.texto.split(' '), pesos = ws.map(w => w.length + 2), tot = pesos.reduce((a, b) => a + b, 0); let acc = 0; const pos = pesos.map(p => { const a = acc; acc += p; return a / tot; }); const fim = i1 + 1 < ws.length ? pos[i1 + 1] : 1; return [lerp(f.inicio, f.fim, pos[i0]), lerp(f.inicio, f.fim, fim)]; }
const W = 1080, H = 1920;
const cam = (st, x, y, z) => st.setCam(x, y, z * 1.45);

const ZE = zeE(), DB = debochado(), AM = amigaE(), AG = amigoE(), ZE_FOTO = zeE(), ZE_MINI = zeE(), DB_MINI = debochado();
for (const Q of [ZE, DB, AM, AG, ZE_FOTO, ZE_MINI, DB_MINI]) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.semBracos = false; Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; Q.opaco = 0; return Q; }; }

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const corta = (t, lista) => { let r = null; for (const [a, v] of lista) if (t >= a) r = v; return r; };
const dentro = (t, [a, b]) => t >= a && t < b;
function anda(Q, t, vel = 6) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.2, 0.3, 0.15 - sw * 0.2, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); return Q; }
function maoEm(Q, side, wx, wy, dn = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dn); }
// boca falando (lip-sync aproximado: ~8 sílabas por segundo)
const SIL = ['aberta', 'meia', 'o', 'meia', 'aberta', 'reta', 'meia', 'o'];
function fala(Q, t, a, b, fechada = 'reta', forte = false) { if (t < a || t > b) return false; const i = Math.floor((t - a) * 8.5); Q.boca = forte ? (i % 3 === 2 ? 'aberta' : 'grito') : SIL[i % SIL.length]; if (b - t < 0.08) Q.boca = fechada; return true; }
// papo descontraído entre os amigos (cada um fala num trecho)
function papo(Q, t, o, ri = 0) { const k = Math.sin(t * 1.1 + o * 2.1) + Math.sin(t * 2.3 + o) * 0.4; Q.boca = 'sorriso'; if (k > 0.5) Q.boca = SIL[Math.floor(t * 8 + o) % 8]; if (ri > 0) { Q.exp = 'feliz'; Q.boca = 'aberta'; Q.jump = Math.abs(Math.sin(t * 13 + o)) * 10 * ri; Q.headTilt = Math.sin(t * 6 + o) * 0.06 * ri; } }
// palma da mão levantada ("entrosa não")
const palma = (c, side) => { c.save(); c.rotate(side * -0.2); ellipse(c, 0, -6, 24, 28, '#fbf7ef', { lw: 4 }); for (let i = 0; i < 4; i++) rrect(c, -20 + i * 11, -58, 10, 34, 5, '#fbf7ef', { lw: 3 }); rrect(c, side * 20, -18, 24, 12, 6, '#fbf7ef', { lw: 3 }); c.restore(); };
const dedo = (c, side) => { rrect(c, -6, -46, 12, 34, 6, '#fbf7ef', { lw: 3 }); };
const aponta = (c, side) => { c.save(); c.rotate(side * -1.4); rrect(c, -6, -50, 12, 38, 6, '#fbf7ef', { lw: 3 }); c.restore(); };
const caneca = (c, side) => { c.save(); c.translate(side * 4, -16); rrect(c, -18, -30, 36, 44, 6, '#e8e0d0', { lw: 4 }); shape(c, cc => cc.arc(side * 22, -8, 10, -1.4, 1.4), null, { stroke: '#2b1f2a', lw: 4 }); c.restore(); };
const florMao = (c) => { line(c, [[0, 0], [0, -70]], '#4a7a4a', 5); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ellipse(c, Math.cos(a) * 12, -76 + Math.sin(a) * 12, 10, 7, '#f6f2ea', { lw: 2 }); } circle(c, 0, -76, 6, '#e8c060', { stroke: null }); };

// posições na sala
const YP = CHAO + 70, XDB = 1060, XAM = 1240, XAG = 1410, XZE = 860;
function amigos(t, { ri = 0, olhaZe = 0, semDB = false } = {}) {
  base(AM, XAM, YP + 10, t, 2); papo(AM, t, 1, ri); AM.olhar = [olhaZe ? -1 : -0.6, 0]; AM.rostoX = -8; AM.ik(-1, -50, -150); AM.ik(1, 60, -140);
  base(AG, XAG, YP + 20, t, 3); papo(AG, t, 2.5, ri); AG.olhar = [-1, 0]; AG.rostoX = -10; AG.maoD = copoMao; AG.ik(1, 40, -190); AG.ik(-1, -60, -150);
  if (!semDB) { base(DB, XDB, YP, t, 4); papo(DB, t, 4, ri); DB.olhar = [olhaZe ? -1 : 0.8, 0]; DB.rostoX = olhaZe ? -10 : 8; DB.ik(-1, -60, -150); DB.ik(1, 60, -150); }
}
const salaFesta = (st, t, o = {}) => salaEla(st, t, { sol: 0.55, abajur: 0.7, ...o });

// =============== CENA 1 — o gancho: "ENTROSA NÃO" ===============
const C1 = { quer: F('1a', 0.35), en: pal('1a', 16, 17), close: L['1b'].inicio - 0.15, alma: F('1b', 0.35) };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  amigos(t, { olhaZe: 0 });
  base(ZE, XZE, YP - 10, t, 1); ZE.exp = 'normal'; ZE.boca = 'sorriso'; ZE.olhar = [1, 0]; ZE.rostoX = 10; ZE.lean = 0.05; ZE.ik(-1, -50, -150); ZE.ik(1, 50, -150);
  if (t > C1.quer) { ZE.olhoTam *= 1.1; ZE.maoD = dedo; ZE.ik(1, 60, -330); ZE.boca = 'aberta'; }
  if (t > C1.en[0] - 0.25) { DB.olhar = [-1, 0]; DB.rostoX = -10; DB.palp = 0.4; DB.sob = [0, -8]; DB.boca = 'lado'; DB.frente = [true, false]; DB.maoE = palma; maoEm(DB, -1, DB.x - 170, DB.y - 330); fala(DB, t, C1.en[0], C1.en[1], 'lado'); }
  if (t > C1.en[0] + 0.15) { ZE.exp = 'choque'; ZE.boca = 'o'; ZE.olhar = [0.4, 0]; ZE.maoD = null; ZE.ik(1, 50, -150); ZE.lean = -0.04; }
  let ex = null, cv = null;
  if (t < C1.en[0]) { const u = easeInOut(prog(t, 0, C1.en[0])); cv = [lerp(1160, 1020, u), lerp(1480, 1450, u), lerp(1.0, 1.15, u)]; }
  else if (t < C1.close) { const u = easeOut(prog(t, C1.en[0] + 0.1, C1.en[0] + 0.5)); const [hx, hy] = ZE.cabeca(); cv = [lerp(1020, hx + 40, u), lerp(1450, hy + 120, u), lerp(1.15, 2.0, u)]; }
  else {   // "CARALHO, irmão..." — arrancaram um pedaço da alma
    const u = prog(t, C1.alma, c1.fim); ZE.exp = 'choque'; ZE.boca = t < C1.alma ? 'grito' : 'tremendo'; ZE.olhar = [0, 0]; ZE.rostoX = 0; ZE.squash = 0.06 * sstep(0, 0.6, u); ZE.opaco = sstep(0.2, 0.8, u); ZE.pupila = lerp(1, 0.6, u); ZE.suor = 1;
    if (t > C1.alma + 0.8) { ZE.exp = 'preocupado'; ZE.palp = 0.3; }
    const [hx, hy] = ZE.cabeca(); const sh = t < C1.alma ? shake(t, 0.8) : [0, 0];
    cv = [hx + 100 + sh[0] * 10, hy + 220 + sh[1] * 10, lerp(1.7, 1.55, u)];
    ex = c => { const [cx, cy] = ZE.toWorld(0, -180), v = easeOut(u); pedacoAlma(c, lerp(cx, cx - 200, v), lerp(cy, cy - 420, v), lerp(0.9, 1.8, v), t, sstep(0, 0.1, u) * (1 - sstep(0.85, 1, u))); if (u > 0.05) { c.save(); c.globalAlpha = 0.7 * sstep(0.05, 0.3, u); shape(c, cc => { cc.moveTo(cx - 22, cy - 18); cc.lineTo(cx - 6, cy - 30); cc.lineTo(cx + 8, cy - 14); cc.lineTo(cx + 24, cy - 26); cc.lineTo(cx + 20, cy + 16); cc.lineTo(cx - 18, cy + 18); cc.closePath(); }, '#2a2030', { stroke: null }); c.restore(); } };
  }
  cam(st, ...cv);
  salaFesta(st, t, { extra: c => { for (const Q of [AG, AM, DB, ZE]) Q.draw(c, t); ex?.(c); } });
  if (t > C1.close) desatura(st, 0.5 * sstep(C1.alma, C1.alma + 1.2, t));
} }) };

// =============== CENA 2 — a aproximação e a humilhação ===============
const C2 = { para: L['2a'].inicio + 1.4, escuta: F('2a', 0.24), ideia: F('2a', 0.5), manda: F('2a', 0.72), db: L['2b'].inicio - 0.1, en: [L['2c'].inicio, L['2c'].fim], zoom: L['2c'].fim - 0.45, congela: L['2c'].fim + 0.35 };
function cena2(st, t, congelado = 0) {
  amigos(t, { olhaZe: t > C2.manda ? 1 : 0 });
  const xz = lerp(260, XZE, easeOut(prog(t, c2.inicio, C2.para)));
  base(ZE, xz, YP - 10, t, 1); ZE.exp = 'feliz'; ZE.boca = 'sorriso'; ZE.sorrisoW = 1.2; ZE.olhar = [1, 0]; ZE.rostoX = 10;
  let brilho = 0;
  if (t < C2.para) { anda(ZE, t, 7); ZE.jump = Math.abs(Math.sin(t * 7)) * 18; }
  else if (t < C2.ideia) { ZE.exp = 'normal'; ZE.lean = 0.08; ZE.headY += Math.sin(t * 7) * 6; ZE.olhoTam *= 1.05; ZE.ik(-1, -50, -150); ZE.ik(1, 60, -140); }
  else if (t < C2.manda) { ZE.exp = 'normal'; ZE.olhoTam *= 1.25; ZE.pupila = 1.3; ZE.boca = 'aberta'; ZE.sob = [-8, -8]; ZE.maoD = dedo; ZE.ik(1, 70, -340); ZE.ik(-1, -50, -150); brilho = sstep(C2.ideia, C2.ideia + 0.3, t); }
  else { ZE.exp = 'normal'; ZE.olhoTam *= 1.1; ZE.ik(-1, -110 - Math.sin(t * 9) * 30, -250 + Math.cos(t * 7) * 20); ZE.ik(1, 110 + Math.sin(t * 8) * 30, -250); ZE.jump = Math.abs(Math.sin(t * 9)) * 6; fala(ZE, t, C2.manda, C2.db + 0.1, 'aberta'); }
  if (t > C2.db) { ZE.boca = 'aberta'; ZE.jump = 0; DB.olhar = [-1, 0]; DB.rostoX = -10; DB.palp = 0.45; DB.sob = [0, -10]; DB.sobA = [0.15, -0.2]; DB.boca = 'lado'; DB.headTilt = -0.06; AM.boca = 'reta'; AG.boca = 'reta'; AM.olhar = [-1, 0]; AG.olhar = [-1, 0]; }
  if (t > C2.en[0] - 0.3) { DB.frente = [true, false]; DB.maoE = palma; maoEm(DB, -1, DB.x - 190, DB.y - 340); fala(DB, t, C2.en[0], C2.en[1], 'lado'); }
  if (t > C2.zoom) { ZE.exp = 'choque'; ZE.boca = 'o'; ZE.olhar = [0.3, 0]; ZE.ik(-1, -60, -170); ZE.ik(1, 60, -170); ZE.olhoTam *= 1.05; }
  let cv;
  if (t < C2.db) { const u = easeInOut(prog(t, c2.inicio, C2.db)); cv = [lerp(900, 1020, u), 1450, lerp(1.05, 1.12, u)]; }
  else if (t < C2.zoom) { const u = easeInOut(prog(t, C2.db, C2.en[0])); const [dx, dy] = DB.cabeca(); cv = [lerp(1020, dx - 60, u), lerp(1450, dy + 160, u), lerp(1.12, 2.1, u)]; }
  else { const u = easeOut(prog(t, C2.zoom, C2.zoom + 0.25)); const [dx, dy] = DB.cabeca(), [hx, hy] = ZE.cabeca(); cv = [lerp(dx - 60, hx + 10, u), lerp(dy + 160, hy + 30, u), lerp(2.1, 3.0 + congelado * 0.5, u)]; }
  cam(st, ...cv);
  salaFesta(st, t, { extra: c => { for (const Q of [AG, AM, DB, ZE]) Q.draw(c, t); if (brilho > 0) { const [hx, hy] = ZE.cabeca(); glow(c, hx + 90, hy - 140, 120, '#fff0a0', brilho); circle(c, hx + 90, hy - 140, 26, '#fff4b0', { lw: 4, alpha: brilho }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t; line(c, [[hx + 90 + Math.cos(a) * 40, hy - 140 + Math.sin(a) * 40], [hx + 90 + Math.cos(a) * 64, hy - 140 + Math.sin(a) * 64]], `rgba(255,220,80,${brilho})`, 6); } } } });
}
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  if (t < C2.congela) { cena2(st, t); return; }
  // CONGELA A IMAGEM: "Pronto. Acabou."
  const u = prog(t, C2.congela, c2.fim);
  cena2(st, C2.congela, easeOut(u) * 0.6);
  desatura(st, 0.85); tinta(st, '#8a8aa0', 0.25);
  st.overlay('#ffffff', 0.8 * (1 - sstep(0, 0.12, u)));
  racha(st.c, 600, 820, sstep(0.02, 0.2, u), 5);
} }) };

// =============== CENA 3 — a morte da autoestima ===============
const C3 = { some: L['3a'].inicio, demissao: F('3a', 0.3), existir: F('3a', 0.7) };
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, c3.inicio, c3.fim);
  amigos(t, {});
  base(ZE, XZE, YP - 10, t, 1); ZE.exp = 'normal'; ZE.olhar = [0, 0.2]; ZE.ik(-1, -60, -150); ZE.ik(1, 60, -150);
  const v = prog(t, C3.some, C3.demissao); ZE.boca = v < 0.35 ? 'sorriso' : v < 0.7 ? 'reta' : 'triste'; ZE.sorrisoW = 1 - v; ZE.opaco = sstep(0.3, 1, v); ZE.pupila = lerp(1, 0.55, v); ZE.palp = lerp(0, 0.35, v);
  if (t > C3.existir) { ZE.alpha = lerp(1, 0.55, sstep(C3.existir, C3.existir + 1.2, t)); ZE.palp = 0.45; ZE.squash = 0.05; }
  // a autoestima pede demissão: um Zé pequenininho sai do corpo com a mala
  const m = prog(t, C3.demissao, C3.existir + 0.8);
  if (m > 0 && m < 1) { const [cx, cy] = ZE.toWorld(0, -170); base(ZE_MINI, lerp(cx, cx + 520, sstep(0.15, 1, m)), lerp(cy + 70, YP - 4, sstep(0, 0.2, m)), t, 2); ZE_MINI.s = 0.24; ZE_MINI.alpha = sstep(0, 0.08, m) * 0.95; ZE_MINI.maoE = malaMao; ZE_MINI.ik(-1, -40, -110); if (m > 0.15) anda(ZE_MINI, t, 10); ZE_MINI.exp = 'raiva'; ZE_MINI.boca = 'bico'; ZE_MINI.olhar = [1, 0]; ZE_MINI.rostoX = 10; if (m > 0.55 && m < 0.75) { ZE_MINI.maoD = lencoMao; ZE_MINI.ik(1, 60, -330); ZE_MINI.olhar = [-1, 0]; ZE_MINI.exp = 'normal'; ZE_MINI.boca = 'reta'; } }
  const [hx, hy] = ZE.cabeca();
  cam(st, lerp(hx + 20, hx + 150, sstep(0.25, 0.6, u)), lerp(hy + 60, hy + 250, sstep(0.25, 0.6, u)), lerp(2.6, 1.6, easeInOut(sstep(0.22, 0.6, u))));
  salaFesta(st, t, { sol: lerp(0.55, 0.2, u), abajur: 0.3, extra: c => { for (const Q of [AG, AM, DB, ZE]) Q.draw(c, t); if (m > 0 && m < 1) ZE_MINI.draw(c, t); } });
  tinta(st, '#4a4a6a', 0.45 * sstep(0, 0.5, u)); desatura(st, 0.45 * u);
  st.overlay('#000', 0.25 * u);
} }) };

// =============== CENA 4 — o sorriso falso ===============
const C4 = { fala: pal('4a', 8, 10) };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, c4.inicio, c4.fim);
  amigos(t, {});
  base(ZE, XZE, YP - 10, t, 1); ZE.exp = 'normal'; ZE.boca = 'forcado'; ZE.tremeSorriso = 1; ZE.sorrisoW = 1.1; ZE.tremor = 0.35; ZE.suor = 1; ZE.olhar = [1, 0]; ZE.rostoX = 8; ZE.palp = 0.15; ZE.sob = [-10, -10]; ZE.sobA = [-0.25, 0.25]; ZE.olhoTam *= 1.08;
  ZE.headY += Math.abs(Math.sin(t * 11)) * -5; ZE.ik(-1, -60, -160); ZE.ik(1, 55, -170);
  if (fala(ZE, t, C4.fala[0], C4.fala[1], 'forcado')) { if (ZE.boca === 'reta') ZE.boca = 'forcado'; ZE.maoD = null; ZE.ik(1, 110, -250 + Math.sin(t * 9) * 14); }
  const [hx, hy] = ZE.cabeca(), z = dentro(t, C4.fala) ? 2.4 : 1.25;
  const k = sstep(C4.fala[0] - 0.4, C4.fala[0], t);
  cam(st, lerp(1080, hx + 20, k), lerp(1470, hy + 60, k), lerp(lerp(1.05, 1.2, u), z, k));
  salaFesta(st, t, { sol: 0.35, abajur: 0.6, extra: c => { for (const Q of [AG, AM, DB, ZE]) Q.draw(c, t); } });
  desatura(st, 0.2);
} }) };

// =============== CENA 5 — o funeral, todo mundo ri, o palco ===============
const C5 = { ri: L['5b'].inicio - 0.2, palco: L['5c'].inicio - 0.05 };
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.35, criar: st => ({ desenhar(t) {
  if (t < C5.ri) {   // o funeral da autoestima
    const u = prog(t, c5.inicio, C5.ri);
    base(ZE, 0, 0, t, 1); ZE.s = 0.9; ZE.lean = -Math.PI / 2; ZE.x = FU.cx + 130 + 296 * ZE.s; ZE.y = FU.cy + 26; ZE.semSombra = true; ZE.semPernas = true; ZE.exp = 'fechado'; ZE.boca = 'reta'; ZE.headY = 0; ZE.frente = [true, true]; ZE.ik(-1, 40, -190, true); ZE.ik(1, -30, -180, true); ZE.maoD = florMao;
    const fot = c => { base(ZE_FOTO, 0, 0, t, 0); ZE_FOTO.s = 1.0; ZE_FOTO.x = 225; ZE_FOTO.y = CHAO - 270; ZE_FOTO.exp = 'feliz'; ZE_FOTO.boca = 'sorriso'; ZE_FOTO.sorrisoW = 1.3; ZE_FOTO.blush = 0.5; ZE_FOTO.bracos(0.6, 0.3, 2.6, 0.3); ZE_FOTO.draw(c, t); };
    // os amigos lá no fundo, conversando e rindo sem perceber
    const fundo = c => { for (const [Q, x, o] of [[DB, 1020, 4], [AM, 1110, 1], [AG, 1190, 2.5]]) { base(Q, x, CHAO - 290, t, o); Q.s *= 0.36; papo(Q, t, o, 0.6); Q.olhar = [0, 0]; Q.ik(-1, -50, -150); Q.ik(1, 50, -150); Q.alpha = 0.9; Q.draw(c, t); } };
    st.setCam(lerp(470, 540, u), lerp(1420, 1400, u), lerp(1.35, 1.55, easeInOut(u)));
    funeral(st, t, { atras: fundo, extra: c => {
      line(c, [[150, CHAO - 400], [110, CHAO]], '#4a3424', 10); line(c, [[300, CHAO - 400], [340, CHAO]], '#4a3424', 10); line(c, [[225, CHAO - 400], [225, CHAO - 60]], '#4a3424', 8);
      fotoMoldura(c, 90, CHAO - 740, 270, 330, fot);
      coroaFlores(c, 880, CHAO - 260, 70);
      caixaoFundo(c, FU.cx, FU.cy, FU.cw); ZE.draw(c, t); caixaoFrente(c, FU.cx, FU.cy, FU.cw);
      vela(c, 80, CHAO + 40, t, 1.1); vela(c, 970, CHAO + 60, t, 1.2);
    } });
    return;
  }
  if (t < C5.palco) {   // e todo mundo ri
    const u = prog(t, C5.ri, C5.palco);
    amigos(t, { ri: 1 }); DB.frente = [true, false]; DB.maoE = aponta; maoEm(DB, -1, DB.x - 160, DB.y - 250); DB.olhar = [-1, 0]; DB.rostoX = -10;
    base(ZE, XZE, YP - 10, t, 1); ZE.boca = 'forcado'; ZE.tremeSorriso = 1; ZE.sorrisoW = 0.9; ZE.suor = 1; ZE.tremor = 0.4; ZE.exp = 'preocupado'; ZE.olhar = [1, 0]; ZE.rostoX = 8; ZE.s *= lerp(1, 0.9, u); ZE.ik(-1, -50, -150); ZE.ik(1, 50, -150);
    const sh = shake(t, 0.3);
    cam(st, lerp(1120, 1080, u) + sh[0] * 6, 1460 + sh[1] * 6, lerp(1.0, 1.12, u));
    salaFesta(st, t, { sol: 0.45, abajur: 0.7, extra: c => { for (const Q of [AG, AM, DB, ZE]) Q.draw(c, t); } });
    return;
  }
  // PORRA! — vira um evento público: o palco com holofote e a plateia rindo
  const u = prog(t, C5.palco, c5.fim);
  base(ZE, 540, CHAO, t, 1); ZE.s = 1.05; ZE.exp = 'choque'; ZE.boca = t < C5.palco + 0.7 ? 'grito' : 'tremendo'; ZE.olhar = [0, 0]; ZE.suor = 1; ZE.tremor = 0.3; ZE.bracos(1.9 + Math.sin(t * 10) * 0.2, 0.3, 1.9 - Math.sin(t * 10) * 0.2, 0.3); ZE.olhoTam *= 1.15;
  if (t > C5.palco + 0.7) { ZE.exp = 'preocupado'; ZE.bracos(0.3, 1.2, 0.3, 1.2); ZE.headY += 10; }
  const sh = t < C5.palco + 0.7 ? shake(t, 1) : [0, 0];
  st.setCam(540 + sh[0] * 12, lerp(1420, 1460, u) + sh[1] * 12, lerp(2.1, 1.75, easeOut(u)));
  palco(st, t, { extra: c => ZE.draw(c, t) });
} }) };

// =============== CENA 6 — a fuga para o celular ===============
const C6 = { tela: F('6a', 0.38), rosto: F('6a', 0.72) };
function zeSofa(t) { base(ZE, 0, 0, t, 1); sentado(ZE, 1000, SL.assento, CHAO - SL.assento); }
export const c6 = { inicio: c5.fim, fim: L['7a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  if (t >= C6.tela && t < C6.rosto) {   // a tela: o polegar rolando sem ler nada
    const u = prog(t, C6.tela, C6.rosto), c = st.c; st.setCam(540, 960, 1);
    vgrad(c, 0, 0, W, H, [[0, '#2a2234'], [1, '#141018']]);
    c.save(); c.translate(540, 960); c.rotate(Math.sin(t * 2) * 0.02); c.translate(-540, -960);
    telaCelular(c, 230, 300, 620, 1240, u * 9000);
    const y = 1100 - ((t * 5) % 1) * 380; ellipse(c, 640 + Math.sin(t * 5) * 20, y, 62, 84, '#fbf7ef', { lw: 6 }); rrect(c, 600, y + 60, 90, 600, 40, '#fbf7ef', { lw: 6 });
    c.restore(); return;
  }
  amigos(t, {});
  zeSofa(t); ZE.maoD = celularE(1); ZE.frente = [true, true]; const [hx, hy] = ZE.cabeca();
  maoEm(ZE, 1, hx + 20, hy + 170); maoEm(ZE, -1, hx - 10 + Math.sin(t * 14) * 8, hy + 150 - Math.abs(Math.sin(t * 5)) * 30);
  ZE.olhar = [Math.sin(t * 7) * 0.5, 1]; ZE.palp = 0.2; ZE.suor = 1; ZE.boca = 'reta'; ZE.exp = 'normal';
  if (t >= C6.rosto) { ZE.olhar = [0.1, 1]; ZE.sob = [-6, -6]; ZE.boca = 'bico'; ZE.headY += Math.sin(t * 6) * 6; ZE.exp = 'normal'; ZE.olhoTam *= 1.1; }   // "muito importante"
  const close = t >= C6.rosto, u = prog(t, c6.inicio, C6.tela);
  cam(st, close ? hx : lerp(1250, hx + 80, u), close ? hy + 80 : lerp(1450, hy + 220, u), close ? lerp(2.6, 2.9, prog(t, C6.rosto, c6.fim)) : lerp(1.0, 1.55, easeInOut(u)));
  salaFesta(st, t, { sol: 0.3, abajur: 0.8, extra: c => { ZE.draw(c, t); }, frente: null });
  st.mundo(c => { for (const Q of [AG, AM, DB]) { Q.x += 120; Q.draw(c, t); } });
  st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy + 40, 260, '#a8c8ff', 0.45); c.restore(); });
} }) };

// =============== CENA 7 — "de boa é o caralho" ===============
const C7 = { pergunta: L['7a'].inicio, boa: L['7b'].inicio - 0.25, grito: L['7c'].inicio - 0.12, calmo: [[pal('7d', 4, 5)[0], pal('7d', 4, 5)[0] + 0.55], [pal('7d', 12, 13)[0] - 0.1, pal('7d', 12, 13)[0] + 0.4]], despejo: pal('7d', 11, 17)[0] };
function calmo(st, t, fechada = 'sorriso') {   // o rosto "de boa"
  zeSofa(t); ZE.maoD = celularE(0.6); ZE.ik(1, 40, -200); ZE.ik(-1, -40, -170); ZE.olhar = [0.4, 0]; ZE.rostoX = 6; ZE.boca = fechada; ZE.sorrisoW = 0.6; ZE.palp = 0.3; ZE.opaco = 0.6; ZE.tremor = 0.06;
  if (Math.floor(t * 3) % 4 === 0) ZE.aperta = 0.25;   // o olho tremendo
  const [hx, hy] = ZE.cabeca(); cam(st, hx, hy + 50, 2.7);
  salaFesta(st, t, { sol: 0.3, abajur: 0.8, extra: c => ZE.draw(c, t) });
}
function raiva(st, t, a, b, forte = true) {
  const sh = shake(t, 1.2);
  base(ZE, 540 + sh[0] * 8, 1850, t, 1); ZE.s = 3.2; ZE.exp = 'raiva'; ZE.boca = 'grito'; ZE.vermelho = 0.9; ZE.veia = 1; ZE.aperta = 0.35; ZE.pupila = 0.7; ZE.sob = [6, 6]; ZE.brilhoOlhos = 0.6; ZE.olhar = [0, 0]; ZE.bracos(2.5 + Math.sin(t * 14) * 0.25, 0.6, 2.5 - Math.sin(t * 14) * 0.25, 0.6);
  fala(ZE, t, a, b, 'grito', forte);
  const desp = t > C7.despejo;
  if (desp) { ZE.frente = [false, true]; ZE.maoD = aponta; maoEm(ZE, 1, 1000, 760); }
  st.setCam(540, 960, 1);
  inferno(st, t, { extra: c => {
    ZE.draw(c, t); const [hx, hy] = ZE.cabeca(); vapor(c, hx, hy - 150, t, 1);
    if (desp) { const v = prog(t, C7.despejo, L['7d'].fim); base(DB_MINI, lerp(900, 1300, v), lerp(1300, 200, v), t, 0); DB_MINI.s = lerp(0.6, 0.15, v); DB_MINI.lean = t * 9; DB_MINI.exp = 'choque'; DB_MINI.boca = 'grito'; DB_MINI.bracos(2.6, 0.2, 2.6, 0.2); DB_MINI.semSombra = true; DB_MINI.draw(c, t); }
  } });
}
export const c7 = { inicio: c6.fim, fim: L['8a'].inicio - 0.35, criar: st => ({ desenhar(t) {
  if (t < C7.boa) {   // a amiga pergunta; ele levanta os olhos do celular
    const u = prog(t, C7.pergunta, C7.boa);
    amigos(t, {}); AM.x = 1240; AM.lean = -0.12; AM.exp = 'preocupado'; AM.olhar = [-1, 0.4]; AM.rostoX = -12; fala(AM, t, C7.pergunta + 0.6, C7.boa - 0.5, 'reta'); AM.ik(-1, -90, -230);
    zeSofa(t); ZE.maoD = celularE(1); ZE.ik(1, 40, -200); ZE.ik(-1, -40, -180); ZE.olhar = [u > 0.6 ? 1 : 0.1, u > 0.6 ? 0 : 1]; ZE.rostoX = u > 0.6 ? 10 : 0; ZE.palp = 0.2; ZE.suor = 0.6; ZE.boca = 'reta';
    cam(st, lerp(1200, 1160, u), 1440, lerp(1.1, 1.25, u));
    salaFesta(st, t, { sol: 0.3, abajur: 0.8, extra: c => { ZE.draw(c, t); for (const Q of [AG, DB]) { Q.x += 220; Q.draw(c, t); } AM.draw(c, t); } });
    return;
  }
  if (t < C7.grito) { calmo(st, t); fala(ZE, t, L['7b'].inicio, L['7b'].fim, 'sorriso'); if (ZE.boca !== 'sorriso') { const [hx, hy] = ZE.cabeca(); cam(st, hx, hy + 50, 2.7); salaFesta(st, t, { sol: 0.3, abajur: 0.8, extra: c => ZE.draw(c, t) }); } return; }
  // a imaginação gritando, com flashes do rosto "de boa"
  if (C7.calmo.some(j => dentro(t, j))) { calmo(st, t); return; }
  if (t < L['7c'].fim + 0.1) raiva(st, t, L['7c'].inicio, L['7c'].fim, true);
  else raiva(st, t, L['7d'].inicio, L['7d'].fim, true);
} }) };

// =============== CENA 8 — o móvel da sala ===============
const C8 = { copo: F('8b', 0.15), abajur: F('8b', 0.72), longe: L['8b'].inicio };
export const c8 = { inicio: c7.fim, fim: T.duracao + 0.1, criar: st => ({ desenhar(t) {
  const u = prog(t, C8.longe, c8.fim), mv = sstep(C8.longe, L['8b'].fim, t);
  amigos(t, {}); AG.x = 1250; AM.x = 1450; DB.x = 1650;
  zeSofa(t); ZE.ik(1, 50, -150); ZE.ik(-1, -50, -150); ZE.olhar = [0, 0]; ZE.palp = 0.4; ZE.opaco = 1; ZE.pupila = 0.6; ZE.boca = 'reta'; ZE.exp = 'normal';
  if (t < C8.longe) { ZE.headY += 6; fala(ZE, t, L['8a'].inicio, pal('8a', 2, 2)[1], 'reta'); fala(ZE, t, pal('8a', 3, 3)[0], L['8a'].fim, 'reta'); if (dentro(t, [L['8a'].inicio, L['8a'].fim]) && ZE.boca === 'aberta') ZE.boca = 'meia'; }
  else { ZE.piscar = 0; ZE.headY = 0; ZE.palp = 0.5; fala(ZE, t, L['8b'].inicio, L['8b'].fim, 'reta'); if (ZE.boca === 'aberta') ZE.boca = 'meia'; }
  // vira parte da decoração: a cor dele puxa para a cor do sofá
  ZE.d.roupa = mix2('#2fa58a', '#c8704e', mv * 0.8); ZE.d.roupaSombra = mix2('#23806a', '#a85a3e', mv * 0.8); ZE.d.perna = mix2('#3e5f94', '#a85a3e', mv * 0.7);
  // o amigo põe o copo na cabeça dele sem perceber
  const cp = sstep(C8.copo, C8.copo + 0.8, t), sai = sstep(C8.copo + 1.0, C8.copo + 1.6, t);
  const [hx, hy] = ZE.cabeca(), topo = hy - 72 * ZE.s;
  const solta = C8.copo + 0.8; if (t > C8.copo - 0.2) { papo(AG, t, 2.5); AG.lean = -0.25 * (cp - sai); AG.olhar = [1, 0]; AG.rostoX = 8; AG.frente = [false, true]; AG.maoD = t < solta ? copoMao : null; const k = t < solta ? cp : 1 - sai; maoEm(AG, 1, lerp(AG.x + 40, hx + 30, k), lerp(AG.y - 190, topo - 10, k)); }
  const ab = sstep(C8.abajur, C8.abajur + 0.9, t);
  const z = lerp(2.0, 0.8, easeInOut(u)), cx = lerp(hx + 60, 1220, easeInOut(u)), cy = lerp(hy + 140, 1380, easeInOut(u));
  cam(st, cx, cy, t < C8.longe ? lerp(1.6, 2.0, prog(t, c8.inicio, C8.longe)) : z);
  salaFesta(st, t, { sol: 0.2, abajur: 1, extra: c => {
    ZE.draw(c, t);
    if (t >= solta) { c.save(); c.translate(hx + 30, topo + 10); copoMao(c, 1); c.restore(); }
    if (ab > 0) abajurCabeca(c, hx, lerp(topo - 900, topo + 40, easeOut(ab)), 1.0);
    for (const Q of [AG, AM, DB]) Q.draw(c, t);
    // poeirinha assentando
    if (mv > 0.3) for (let i = 0; i < 12; i++) { const k = ((t * 0.2 + i / 12) % 1); circle(c, hx - 120 + (i * 37) % 240, topo - 200 + k * 500, 3, `rgba(255,240,210,${0.5 * (1 - k)})`, { stroke: null }); }
  } });
  st.overlay('#000', sstep(T.duracao - 1.2, T.duracao, t));
} }) };
function mix2(a, b, k) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join(''); }
