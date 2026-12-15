// O MUSEU QUE APAGOU UM FUNCIONÁRIO DA HISTÓRIA — PARTE 2 (~6 min). Planos sincronizados fala a fala com tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, shake, impulse, mix, rng } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, limb, glow, vgrad, poly, shape } from '../../../motor/desenho.js';
import { telaDe, textoT, relogio, radioObj, lanternaObj, portaSala17, galeriaFundo, chaoMarmore, galeria, salaSeguranca, salaFundo, salaChao, mesaSeg, teclado, cctv, escuridao, fotoAntiga, recorteJornal, anotacao, SALA, CHAO, caneca, crachaObj } from '../../../cenarios/museu.js';
import { piscaF, fluorescente, estante, arquivoFundo, chaoArquivo, arquivo, estantesFrente, mesaArq, cadeira, crt, videocassete, fitaVHS, pasta, etiquetaNome, fotoFunc, relatorio, carimboTxt, planta, contrato, relogioPulso, carteira, jaqueta, vitrine, vulto, portaMetal, escada, balcao, mochila, recepcaoFundo, vhs } from '../../../cenarios/arquivo.js';
import { seguranca, costasSeg } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L['n' + n].inicio, E = n => L['n' + n].fim;
function pal(n, i0) { const f = L['n' + n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;
const HORA = [3, 33];

// ---------- elenco: o segurança (P), o segurança de 1984 (D) e o novo segurança (N) ----------
const P = seguranca(), D = seguranca(), N = seguranca();
const TODOS = [P, D, N];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Q.d = { ...d0 }; Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; Q.walk = null; Q.semCracha = false; Q.mareja = 0; Q.suor = 0; Q.semSombraProj = false; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = Math.sin(t * 1.6 + o) * 2.5; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
const respira = (t, k = 1) => [Math.sin(t * 1.3) * 6 * k, Math.cos(t * 0.9) * 5 * k];
function medo(Q, k = 1) { Q.exp = 'medo'; Q.boca = 'tremendo'; Q.olhoTam = 1 + 0.3 * k; Q.suor = k; }
function cansado(Q) { Q.palp = 0.25; Q.suor = 0.6; }
function sentado(Q, y = 1730) { Q.y = y - 40; Q.pernas = [-1, 1].map(sd => ({ p: [sd * 70, 40], j: [sd * 92, -30] })); }
function agachado(Q, y = 1730) { Q.y = y + 95; Q.pernas = [-1, 1].map(sd => ({ p: [sd * 62, -95], j: [sd * 105, -150] })); }
function comLanterna(Q, side = 1, ang = 0, acesa = 1) { Q.ik(side, side * 120, -200, false); Q.frente = side > 0 ? [Q.frente[0], true] : [true, Q.frente[1]]; const it = (c) => lanternaObj(c, 0, -10, 0.55, -Math.PI / 2 + side * (Math.PI / 2 + ang), acesa); if (side > 0) Q.maoD = it; else Q.maoE = it; }
function fachoDe(st, Q, side, ang, alc = 1000, ab = 0.36, forca = 1) { const [mx, my] = Q.mao(side); const [sx, sy] = telaDe(st, mx, my); return { x: sx, y: sy, ang, alc, abertura: ab, forca }; }
function telaDeObj(st, x, y) { const [sx, sy] = telaDe(st, x, y); return { x: sx, y: sy }; }
const pastaMao = (c) => { c.save(); c.rotate(-0.1); rrect(c, -70, -40, 140, 110, 6, '#d8b878', { lw: 4 }); rrect(c, -62, -32, 124, 6, 2, '#f0e8d0', { stroke: null }); c.restore(); };
function abracaPasta(Q) { Q.ik(-1, -30, -175, true); Q.ik(1, 30, -170, true); Q.frente = [true, true]; Q.maoD = pastaMao; }
// rádio preso ao peito do uniforme
function radioPeito(c, Q, t, led = 0) { const [rx, ry] = Q.toWorld(-42 * Q.flip, -150); radioObj(c, rx, ry, 0.36 * Q.s, t, { led }); if (led > 0.5) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, rx, ry - 40 * Q.s, 160 * Q.s, '#8af0a0', 0.35 * led); c.restore(); } }
// mão grande para os planos de detalhe
function maoGrande(c, x, y, s = 1, rot = 0, manga = '#1e2a48') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); limb(c, [[0, 300], [0, 60]], 74, manga); rrect(c, -46, 40, 92, 30, 10, mix(manga, '#000', 0.2), { lw: 5 }); ellipse(c, 0, 0, 56, 60, '#fbf7ef', { lw: 6 }); ellipse(c, -54, 6, 18, 34, '#fbf7ef', { lw: 5 }, -0.5); for (let k = 0; k < 4; k++) ellipse(c, -30 + k * 20, -56, 12, 22, '#fbf7ef', { lw: 4 }); c.restore(); }
function maoAponta(c, x, y, s = 1, rot = 0, manga = '#1e2a48') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); limb(c, [[0, 300], [0, 60]], 74, manga); rrect(c, -46, 40, 92, 30, 10, mix(manga, '#000', 0.2), { lw: 5 }); ellipse(c, 0, 0, 52, 56, '#fbf7ef', { lw: 6 }); rrect(c, -10, -130, 24, 100, 12, '#fbf7ef', { lw: 5 }); ellipse(c, -50, 4, 16, 30, '#fbf7ef', { lw: 5 }, -0.5); c.restore(); }
const flick = (st, t, k = 0.45, i = 0, f = 1) => st.overlay('#000', (1 - piscaF(t, i, f)) * k);
const seg = (u, n) => Math.min(n - 1, Math.floor(u * n));
// pessoa dentro de uma foto (retrato de busto); o = propriedades extras
function retrato(Q, t, w, h, o = {}) { return c => { base(Q, 0, 0, t, 3); Q.s = w * 0.2 / 74; Q.y = -h * 0.1 + 300 * Q.s; Q.semSombraProj = true; Q.olhar = [0, 0]; Q.boca = 'reta'; Q.exp = 'normal'; Q.piscar = 0; Q.headY = 0; Object.assign(Q, o); Q.draw(c, t); }; }

// close de rosto com o arquivo desfocado atrás
function rostoArq(st, t, setup, { z = 2.4, dy = 40, escuro = 0.25, x = 540, led = 0, lanterna = 0.7, cx = 0 } = {}) {
  base(P, x, 1730, t, 1); cansado(P); setup?.(P);
  const [hx, hy] = P.cabeca(); cam(st, hx + cx, hy + dy, z, 0, respira(t, 0.12));
  arquivo(st, t, { desf: 2.5, escuro, extra: c => { P.draw(c, t); radioPeito(c, P, t, led); if (lanterna > 0) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 40, hy + 260, 420, '#fff0c8', 0.3 * lanterna); c.restore(); } } });
}
// close de rosto na sala de segurança
function rostoSala(st, t, setup, { z = 2.4, dy = 40, escuro = 0.55, apagadas = 0, led = 0, telas = null } = {}) {
  base(P, 540, 1730, t, 1); cansado(P); setup?.(P);
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + dy, z, 0, respira(t, 0.12));
  salaSeguranca(st, t, { telas: telas ?? telasVazias(t), apagadas, escuro, hora: [HORA[0], HORA[1], 0], desf: 2.5, extra: c => { P.draw(c, t); radioPeito(c, P, t, led); } });
}
// tampo da mesa visto de cima (documentos), com o facho da lanterna e as falhas da lâmpada
function mesaTopo(st, t, z, cx, cy, fn, { escuro = 0.4, foco = null, f = 1, raio = 950 } = {}) {
  cam(st, cx, cy, z, 0, respira(t, 0.06));
  st.mundo(c => { vgrad(c, -2000, -2000, 5000, 6000, [[0, '#4e5256'], [1, '#2c3034']]); const R = rng(4); for (let i = 0; i < 60; i++) { const x = -1500 + R() * 4000, y = -1500 + R() * 5000; line(c, [[x, y], [x + 80 + R() * 200, y + (R() - 0.5) * 30]], 'rgba(255,255,255,0.05)', 3); } fn(c); });
  const fo = foco ?? { x: 540 + Math.sin(t * 0.7) * 50, y: 900 + Math.cos(t * 0.5) * 70 };
  escuridao(st, escuro, [{ x: fo.x, y: fo.y, raio, forca: 1 }]);
  flick(st, t, 0.3, 2, f);
}
// corredor do museu com câmera atrás dele, correndo; a lanterna balança
function corredorCorre(st, t, tipo, { vel = 2, balanco = 1, noite = 0.97 } = {}) {
  base(P, 540, 1760, t, 1); P.semCracha = true; P.s = 1.2; P.walk = t * 5 * vel; P.ik(1, 90, -230, true); P.frente = [false, true]; P.ik(-1, -80 + Math.sin(t * 5 * vel) * 40, -150, false);
  const sway = Math.sin(t * 5 * vel) * 14;
  cam(st, 540 + sway, 1320 + Math.abs(Math.sin(t * 5 * vel)) * 10, 1.35, Math.sin(t * 2.5) * 0.015);
  const fundoZ = (t * 140 * vel) % 760;
  st.camada(0.6, c => { c.save(); c.translate(540, 1100); const z = 0.55 + (fundoZ / 760) * 0.12; c.scale(z, z); c.translate(-540, -1100); galeriaFundo(c, t, tipo, { noite }); c.restore(); });
  st.mundo(c => { chaoMarmore(c, t, { noite }); P.draw(c, t); costasSeg(c, P);
    // sombras das pilastras varrendo as paredes
    for (let k = 0; k < 2; k++) { const v = ((t * 0.8 * vel + k * 0.5) % 1); c.save(); c.globalAlpha = 0.5 * Math.sin(v * Math.PI); c.fillStyle = '#000'; const x0 = k ? lerp(1200, 2200, v) : lerp(-120, -1100, v); poly(c, [[x0, 200], [x0 + (k ? 160 : -160), 200], [x0 + (k ? 420 : -420), 1700], [x0 + (k ? 200 : -200), 1700]], '#000', { stroke: null }); c.restore(); } });
  const [mx, my] = P.mao(1), [sx, sy] = telaDe(st, mx, my);
  escuridao(st, 0.84, [{ x: sx, y: sy - 40, ang: -Math.PI / 2 - 0.12 + Math.sin(t * 6 * vel) * 0.3 * balanco, alc: 1300, abertura: 0.3 }]);
}
// imagens dos 9 monitores da sala de segurança
function telasVazias(t, { todasN = 0, recep = null } = {}) {
  const tipos = ['saguao', 'egito', 'principal', 'pinturas', 'sala17', 'armaduras', 'dino', 'esculturas', 'principal'];
  return (c, i, x, y, w, h) => cctv(c, x, y, w, h, t + i, cc => {
    if (todasN > 0 && (i * 0.11 < todasN)) { cc.save(); cc.translate(x + w / 2, y + h / 2); cc.scale(w / W * 2.4, w / W * 2.4); cc.translate(-540, -1370); vgrad(cc, -500, 0, 2100, 2400, [[0, '#3a3a3a'], [1, '#1a1a1a']]); base(N, 540, 1730, t, 5); N.olhar = [0, 0]; N.boca = 'reta'; N.piscar = 0; N.draw(cc, t); cc.restore(); return; }
    cc.save(); cc.translate(x + w / 2, y + h / 2); const z = 0.5 * w / W; cc.scale(z, z); cc.translate(-(i === 0 ? 640 : 400 + i * 50), -1200);
    if (i === 0) { recepcaoFundo(cc, t, { noite: 0.85 }); if (recep) recep(cc); else balcao(cc, 640, 1700, 1000); } else { galeriaFundo(cc, t, tipos[i], { noite: 0.9 }); chaoMarmore(cc, t, { noite: 0.9 }); }
    cc.restore();
  }, { ruido: 0.1, rec: i % 3 === 0 });
}
// vista da câmera do arquivo (alta, de frente para a mesa): ele sentado e, atrás da cadeira, a figura
function vistaArq(c, t, { fig = 0, aponta = 0, figX = 690, pEle = 1, olharP = [0, 0] } = {}) {
  c.save(); c.translate(540, 960); c.scale(0.95, 0.95); c.translate(-600, -1250);
  arquivoFundo(c, t, { pisca: 0.6 }); chaoArquivo(c, t);
  if (fig > 0) vulto(c, figX, 1690, 0.95, t, { aponta, alpha: fig, cabeca: 0.15, borrao: 0 });
  cadeira(c, 540, 1730, 1.05);
  if (pEle) { base(P, 540, 1730, t, 1); sentado(P); P.semSombraProj = true; P.olhar = olharP; P.boca = 'reta'; P.ik(-1, -90, -150, true); P.ik(1, 90, -150, true); P.frente = [true, true]; P.draw(c, t); }
  mesaArq(c, 540, 1600, 1100, { gaveta: 0 });
  if (aponta > 0.85) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 930, 1700, 220, '#e8fff0', (aponta - 0.85) * 4 * (0.6 + 0.4 * Math.sin(t * 9))); c.restore(); }
  crt(c, 220, 1600, 230, 180, (cc, x, y, w, h) => { cc.fillStyle = '#1a2a22'; cc.fillRect(x, y, w, h); }, { cor: '#b8b4a0' });
  c.restore();
}
// cena gravada em 1984: a sala de segurança vista por uma câmera no alto
const S84 = { cadX: 400, porta: SALA.porta };
function cena1984(c, t, { vcx = 700, vcy = 1160, vz = 0.6, porta = 0, sala17 = 0, sentadoK = 1, anda = 0, vira = 0, aponta = 0, some = 0, olharPorta = 0, rostoP = 0, susto = 0 } = {}) {
  c.save(); c.translate(540, 960); c.scale(vz, vz); c.translate(-vcx, -vcy);
  salaFundo(c, t, { telas: (cc, i, x, y, w, h) => { cc.fillStyle = i % 2 ? '#3a4a44' : '#2a3a34'; cc.fillRect(x, y, w, h); }, apagadas: 0, escuro: 0.25, portaAbre: porta, hora: [HORA[0], HORA[1], Math.floor(t) % 60] });
  // corredor visto pela porta aberta, com a Sala 17 lá no fundo
  const px = S84.porta, vx = px, vy = 1180;
  if (porta > 0.05) {
    c.save(); c.beginPath(); c.rect(px - 200, 580, 400, 1120); c.clip();
    vgrad(c, px - 200, 580, 400, 1120, [[0, '#14161c'], [1, '#08090c']]);
    for (const [a, b] of [[px - 200, 580], [px + 200, 580], [px - 200, 1700], [px + 200, 1700]]) line(c, [[a, b], [lerp(a, vx, 0.82), lerp(b, vy, 0.82)]], 'rgba(255,255,255,0.12)', 3);
    for (let k = 1; k < 5; k++) { const f = 1 - Math.pow(0.62, k); rrect(c, lerp(px - 200, vx, f), lerp(580, vy, f), lerp(400, 0, f), lerp(1120, 0, f), 0, null, { stroke: 'rgba(255,255,255,0.08)', lw: 3 }); }
    if (sala17 > 0) { c.save(); c.globalAlpha = sala17; portaSala17(c, vx, vy + 110, 0.3, t, { abre: 1, luz: 1, placa: true }); c.restore(); }
    c.restore();
  }
  salaChao(c, 0.25);
  cadeira(c, S84.cadX, 1700, 1.0);
  // o funcionário
  if (some < 1) {
    let x = S84.cadX, y = 1730, s = 1.02, dentro = false;
    const levanta = 1 - sentadoK;
    if (anda > 0) { const a1 = clamp(anda / 0.35); x = lerp(S84.cadX, px, easeInOut(a1)); if (anda > 0.35) { dentro = true; const a2 = easeInOut(clamp((anda - 0.35) / 0.65)); x = px; y = lerp(1700, vy + 110, a2); s = lerp(1.0, 0.3, a2); } }
    base(D, x, y, t, 2); D.s = s; D.semSombraProj = true; D.alpha = 1 - some;
    if (sentadoK > 0.5 && anda <= 0) sentado(D, 1730);
    else if (anda > 0 && anda < 1) D.walk = t * 4.5;
    D.olhar = [olharPorta, 0.1]; D.exp = 'preocupado'; D.boca = 'reta'; D.palp = 0.1;
    if (susto) medo(D, susto);
    if (rostoP > 0) { medo(D, 1); cansado(D); D.mareja = 0.5; D.olhar = [0, 0]; D.piscar = P.piscar; }
    if (aponta > 0) { D.ik(1, lerp(58, 150, aponta), lerp(-96, -250, aponta), true); D.frente = [false, true]; D.maoD = aponta > 0.6 ? (cc => { cc.save(); cc.rotate(-0.9); rrect(cc, -6, -50, 14, 46, 7, '#fbf7ef', { lw: 3 }); cc.restore(); }) : null; }
    if (dentro) { c.save(); c.beginPath(); c.rect(px - 200, 580, 400, 1120); c.clip(); }
    D.draw(c, t); if (dentro && vira < 0.5) costasSeg(c, D);
    if (dentro) c.restore();
  }
  c.restore();
}
function telaVHS(st, t, z, cx, cy, o = {}, v = {}) { cam(st, cx, cy, z); st.mundo(c => vhs(c, 0, 0, W, H, t, cc => cena1984(cc, t, o), { osd: '1984', ruido: 0.1, ...v })); }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, lz = null) => SH.push({ a, fn, lz });

// ============ CENA 1 — A DECISÃO ============
shot(0, (st, t, u, a, b) => {   // continua de onde parou: a porta da sala de segurança se abre devagar
  const ab = 0.2 * easeInOut(prog(t, 0.3, b));
  base(P, 1000, 1860, t, 1); P.s = 1.25; medo(P, 1); cansado(P); P.olhar = [1, 0]; P.lean = -0.06; P.ik(-1, -70, -170, true); P.ik(1, 80, -160, true); P.frente = [true, true];
  cam(st, lerp(1060, 1150, u), 1180, lerp(1.1, 1.22, u), 0, respira(t, 0.3));
  salaSeguranca(st, t, { telas: telasVazias(t), escuro: 0.6, macaneta: sstep(0, 0.3, u), portaAbre: ab, luzPorta: 0.15 * u, hora: [HORA[0], 0, 0], extra: c => { mesaSeg(c, 160, 1450, 900, { escuro: 0.5 }); P.draw(c, t); radioPeito(c, P, t); } });
}, 'sala');
shot(I(1), (st, t, u, a, b) => rostoSala(st, t, Q => {   // ele decide: olha a porta, os monitores... e decide
  const f = seg(u, 3); if (f === 0) { medo(Q, 1); Q.olhar = [1, 0]; } else if (f === 1) { medo(Q, 0.8); Q.olhar = [-0.7, -0.6]; } else { Q.exp = 'raiva'; Q.boca = 'reta'; Q.olhar = [0.9, 0]; Q.suor = 1; }
}, { z: lerp(2.2, 2.6, u) }), 'sala');
const S2 = { bate: pal(2, 10), grava: pal(2, 14) };
shot(I(2), (st, t, u, a, b) => {   // arrasta a mesa pesada contra a porta
  const raw = prog(t, a, S2.bate), k = easeInOut(raw) + Math.sin(raw * 22) * 0.01;
  const mx = lerp(560, 1240, k);
  base(P, mx - 330, 1730, t, 1); P.exp = 'raiva'; P.boca = 'grito'; P.suor = 1; P.olhar = [1, 0.2]; P.lean = 0.22 + Math.sin(t * 9) * 0.03; P.walk = raw < 1 ? t * 3.5 : null;
  P.ik(1, 150, -150, true); P.ik(-1, 120, -175, true); P.frente = [true, true];
  cam(st, mx - 120, 1300, 1.05, 0, shake(t, 0.25 + impulse(t, S2.bate - 0.15, 0.6, 0.4)));
  salaSeguranca(st, t, { telas: telasVazias(t), escuro: 0.6, portaAbre: 0.2 * (1 - sstep(0.75, 1, raw)), hora: [HORA[0], 0, 4], extra: c => {
    c.save(); c.translate(mx, 1730); rrect(c, -200, -400, 400, 40, 6, '#5a3a24', { lw: 6 }); rrect(c, -190, -360, 380, 300, 4, '#4a2e1c', { lw: 5 }); for (const sd of [-1, 1]) rrect(c, sd * 175 - 14, -60, 28, 60, 3, '#3a2216', { lw: 4 }); line(c, [[-180, -350], [180, -350]], 'rgba(255,255,255,0.12)', 4); c.restore();
    for (let k2 = 0; k2 < 4; k2++) { const v = ((t * 3 + k2 / 4) % 1); c.save(); c.globalAlpha = 0.3 * (1 - v) * (raw < 1 ? 1 : 0); ellipse(c, mx - 200 - v * 160, 1726, 30 + v * 50, 8, '#c8ccd2', { stroke: null }); c.restore(); }
    P.draw(c, t); radioPeito(c, P, t); } });
}, 'sala');
shot(S2.bate, (st, t, u, a, b) => {   // esforço, suor e medo; pega a lanterna
  if (u < 0.55) { rostoSala(st, t, Q => { Q.exp = 'raiva'; Q.boca = Math.sin(t * 7) > 0 ? 'grito' : 'aberta'; Q.suor = 1; Q.olhar = [0.6, 0]; Q.headY = Math.sin(t * 10) * 5; Q.lean = 0.1; }, { z: 2.7, escuro: 0.65 }); return; }
  const k = easeOut(prog(u, 0.55, 0.85));
  cam(st, 540, 1050, 1.6, 0, respira(t, 0.2));
  st.mundo(c => { vgrad(c, -500, -300, 2100, 2600, [[0, '#141a24'], [1, '#080a10']]); rrect(c, -500, 1150, 2100, 900, 0, '#3a3430', { lw: 6 }); line(c, [[-500, 1160], [1600, 1160]], 'rgba(255,255,255,0.12)', 4); caneca(c, 900, 1150, 1.2, t, 0); lanternaObj(c, 540 + k * 30, 1110 - k * 260, 1.6, -0.3 * k, 0); maoGrande(c, lerp(760, 590, easeOut(prog(u, 0.55, 0.7))), lerp(1500, 1150, easeOut(prog(u, 0.55, 0.7))) - k * 260, 1.3, -0.5); });
}, 'sala');
shot(S2.grava, (st, t, u) => corredorCorre(st, t, 'principal', { vel: 2.1 }), 'corr');
const S3 = { porta: pal(3, 8) };
shot(I(3), (st, t, u, a, b) => {   // desce a escada para o arquivo subterrâneo
  const k = prog(t, a, S3.porta);
  base(P, lerp(820, 560, k), lerp(980, 2080, k), t, 1); P.s = lerp(0.55, 1.3, k); P.walk = t * 4.5; comLanterna(P, 1, 0.35); medo(P, 0.6); P.olhar = [0.2, 0.6];
  cam(st, lerp(760, 560, k), lerp(1080, 1500, k), 1.0, 0, shake(t, 0.18));
  st.mundo(c => { escada(c, t); P.draw(c, t); radioPeito(c, P, t); });
  escuridao(st, 0.62, [fachoDe(st, P, 1, 0.55 + Math.sin(t * 4) * 0.08, 1100, 0.32), { ...telaDeObj(st, P.x, P.y - 200 * P.s), raio: 520, forca: 0.8 }, { ...telaDeObj(st, 540, 300), raio: 600, forca: piscaF(t, 3, 1.5) * 0.8 }]);
}, 'corr');
shot(S3.porta, (st, t, u, a, b) => {   // a porta de metal do arquivo
  const ab = easeInOut(prog(u, 0.25, 0.9));
  base(P, 540, 1900, t, 1); P.s = 1.3; P.semCracha = true; P.ik(1, 110, -330, true); P.ik(-1, -60, -330, true); P.frente = [true, true]; P.lean = 0.04 * ab; P.y = 1900 - ab * 60;
  cam(st, 540, 1280, lerp(1.0, 1.18, u), 0, respira(t, 0.2));
  st.mundo(c => { vgrad(c, -600, -200, 2300, 2400, [[0, '#262a28'], [1, '#121412']]); for (let y = -200; y < 1700; y += 160) line(c, [[-600, y], [1700, y]], 'rgba(0,0,0,0.2)', 3); chaoArquivo(c, t); portaMetal(c, 540, 1700, 1.0, t, { abre: ab }); P.draw(c, t); costasSeg(c, P); });
  escuridao(st, 0.75, [{ ...telaDeObj(st, 540, 1200), raio: 800, forca: 0.6 + ab * 0.3 }]);
}, 'corr');

// ============ CENA 2 — A PASTA COM SEU NOME ============
shot(I(4), (st, t, u, a, b) => {   // o arquivo subterrâneo: as lâmpadas acendem uma a uma
  const on = sstep(0.05, 0.6, u);
  base(P, lerp(-80, 260, easeOut(u)), 1730, t, 1); P.s = 0.95; P.walk = u < 0.95 ? t * 4 : null; comLanterna(P, 1, -0.2); medo(P, 0.5); P.olhar = [0.5, -0.6];
  cam(st, lerp(300, 760, easeInOut(u)), 1060, lerp(0.6, 0.7, u));
  arquivo(st, t, { escuro: 0.65 - on * 0.45, luzes: on, extra: c => { P.draw(c, t); radioPeito(c, P, t); } });
}, 'arq');
shot(I(5), (st, t, u, a, b) => {   // corredores estreitos, lâmpadas piscando
  base(P, 540, 1760, t, 1); P.semCracha = true; P.s = 1.2; P.walk = t * 3.4; comLanterna(P, 1, -0.1);
  cam(st, 540 + Math.sin(t * 3.4) * 6, 1320, 1.3);
  const z = 0.6 + ((t * 30) % 200) / 2000;
  st.camada(0.6, c => { c.save(); c.translate(540, 1150); c.scale(z, z); c.translate(-540, -1150); arquivoFundo(c, t, { pisca: 1.6 }); c.restore(); });
  st.mundo(c => { chaoArquivo(c, t); P.draw(c, t); costasSeg(c, P); });
  const dx = (t * 260) % 900;
  st.camada(1.25, c => { estante(c, -900 - dx * 0.2, 2100, 700, 2600, 5, { escuro: 0.55 }); estante(c, 1300 + dx * 0.2, 2100, 700, 2600, 6, { escuro: 0.55 }); });
  const [mx, my] = P.mao(1), [sx, sy] = telaDe(st, mx, my);
  escuridao(st, 0.45 + (1 - piscaF(t, 1, 1.6)) * 0.3, [{ x: sx, y: sy - 40, ang: -Math.PI / 2 - 0.1, alc: 1300, abertura: 0.32 }]);
}, 'arq');
shot(I(6), (st, t, u, a, b) => {   // centenas de pastas, fotografias e registros
  const x = lerp(180, 900, u);
  base(P, x, 1730, t, 1); P.walk = t * 3; comLanterna(P, 1, -0.55 + Math.sin(t * 1.4) * 0.15); P.olhar = [0.8, -0.5]; P.boca = 'reta'; cansado(P);
  cam(st, x + 180, 1250, 1.25);
  arquivo(st, t, { escuro: 0.35, extra: c => { P.draw(c, t); radioPeito(c, P, t); }, frente: estantesFrente([lerp(-200, -700, u), lerp(1500, 1000, u)], 0.6) });
  escuridao(st, 0.45, [fachoDe(st, P, 1, -0.5 + Math.sin(t * 1.4) * 0.15, 1200, 0.32)]);
}, 'arq');
shot(I(7), (st, t, u, a, b) => {   // procura o homem desaparecido: passa as pastas uma a uma
  if (u < 0.45) {
    base(P, 520, 1730, t, 1); comLanterna(P, -1, 0.5); P.ik(1, 110, -360 + Math.sin(t * 6) * 20, true); P.frente = [true, true]; P.olhar = [0.6, -0.8]; P.boca = 'reta'; cansado(P);
    const [hx, hy] = P.cabeca(); cam(st, hx + 60, hy + 160, 1.7, 0, respira(t, 0.1));
    arquivo(st, t, { escuro: 0.35, desf: 1.6, extra: c => { P.draw(c, t); radioPeito(c, P, t); } });
    escuridao(st, 0.4, [{ ...telaDeObj(st, 700, 1250), raio: 700, forca: 0.9 }]);
    return;
  }
  const v = prog(u, 0.45, 1), atual = Math.floor(v * 14);
  mesaTopo(st, t, 1.0, 540, 960, c => {
    rrect(c, 60, 700, 960, 1100, 10, '#8a6e48', { lw: 6 });
    for (let i = 0; i < 14; i++) { const y = 760 + i * 60, tomb = i < atual ? 1 : i === atual ? (v * 14) % 1 : 0; c.save(); c.translate(540, y + 220); c.transform(1, 0, 0, 1 - tomb * 0.75, 0, 0); rrect(c, -420, -220, 840, 200, 6, ['#d8b878', '#c8a868', '#d8c8a0'][i % 3], { lw: 4 }); rrect(c, -380 + (i % 4) * 190, -250, 150, 40, 8, ['#d8b878', '#c8a868', '#d8c8a0'][i % 3], { lw: 4 }); line(c, [[-360 + (i % 4) * 190, -232], [-270 + (i % 4) * 190, -232]], 'rgba(30,30,50,0.5)', 5); c.restore(); }
    maoGrande(c, lerp(300, 780, (v * 14) % 1), 760 + atual * 60 + 300, 1.2, -0.2);
  }, { escuro: 0.45, raio: 800 });
}, 'arq');
shot(I(8), (st, t, u, a, b) => rostoArq(st, t, Q => {   // algo fez o sangue gelar
  Q.olhar = [0.2, 0.7]; Q.piscar = 0; Q.olhoTam = lerp(1, 1.45, sstep(0.25, 0.45, u)); Q.boca = u > 0.35 ? 'o' : 'reta'; Q.exp = u > 0.35 ? 'medo' : 'normal'; Q.headY = -sstep(0.25, 0.4, u) * 8;
}, { z: lerp(2.2, 3.0, easeInOut(u)), escuro: 0.4 }), 'arq');
shot(I(9), (st, t, u, a, b) => {   // uma pasta com o próprio nome (a mesma foto do crachá)
  if (u < 0.62) {
    const k = easeOut(prog(u, 0, 0.5));
    mesaTopo(st, t, lerp(1.3, 1.7, u), 540, 900, c => { pasta(c, 540, lerp(1400, 1000, k), 1.3, { capa: cc => etiquetaNome(cc, 0, -70, 1.05, { k: 1 }) }); maoGrande(c, 300, lerp(1800, 1400, k), 1.1, 0.5); }, { escuro: 0.5, raio: 700 });
    return;
  }
  // o crachá no peito: o mesmo rosto da etiqueta
  base(P, 540, 1730, t, 1); P.olhar = [0, 0.8]; medo(P, 0.5);
  const [bx, by] = P.toWorld(31, -184); cam(st, bx - 10, by + 10, lerp(5.2, 5.8, prog(u, 0.62, 1)), 0, respira(t, 0.05));
  arquivo(st, t, { desf: 3, escuro: 0.45, extra: c => { P.draw(c, t); radioPeito(c, P, t); c.save(); c.globalCompositeOperation = 'screen'; glow(c, bx, by, 120, '#fff0c8', 0.35); c.restore(); } });
}, 'arq');
const fotoD = (w, h) => retrato(D, 0, w, h);
const conteudoPasta = (t, pag = 0) => c => { if (pag < 1) { relatorio(c, 40, 10, 480, 400, { seed: 3, ano: '1984' }); fotoFunc(c, -40, -30, 260, 300, retrato(D, t, 260, 300), { rot: -0.05, ano: '1984' }); line(c, [[-60, -200], [-60, -150]], '#9aa0a8', 10); } };
shot(I(10), (st, t, u, a, b) => {   // abre devagar
  const ab = easeInOut(prog(u, 0.1, 0.95));
  mesaTopo(st, t, 1.15, 540 - ab * 160, 960, c => { pasta(c, 540, 960, 1.25, { abre: ab, capa: cc => etiquetaNome(cc, 0, -70, 1.05), dentro: conteudoPasta(t) }); maoGrande(c, lerp(260, -140, ab), lerp(1380, 1180, ab), 1.1, lerp(0.6, 1.2, ab)); maoGrande(c, 900, 1400, 1.1, -0.4); }, { escuro: 0.5, raio: 800 });
}, 'foto');
shot(I(11), (st, t, u, a, b) => {   // a fotografia antiga: o mesmo uniforme
  mesaTopo(st, t, lerp(1.4, 2.3, easeInOut(u)), lerp(470, 490, u), lerp(1000, 960, u), c => { pasta(c, 540, 960, 1.25, { abre: 1, dentro: conteudoPasta(t) }); }, { escuro: 0.45, raio: 900 });
}, 'foto');
shot(I(12), (st, t, u, a, b) => {   // o rosto idêntico: foto / reação, foto / reação
  const f = seg(u, 4) % 2;
  if (f === 0) mesaTopo(st, t, lerp(3.4, 3.8, u), 490, 880, c => pasta(c, 540, 960, 1.25, { abre: 1, dentro: conteudoPasta(t) }), { escuro: 0.4, raio: 1000 });
  else rostoArq(st, t, Q => { medo(Q, 1); Q.olhar = [0, 0.4]; Q.piscar = 0; Q.olhoTam = 1.4; }, { z: 2.9, dy: 20, escuro: 0.45 });
}, 'foto');
shot(I(13), (st, t, u, a, b) => {   // 1984 escrito embaixo; a câmera avança até a foto encher a tela
  const k = easeInOut(u);
  mesaTopo(st, t, lerp(3.2, 2.2, sstep(0, 0.35, u)) + sstep(0.5, 1, u) * 1.6, 490, lerp(1180, 900, sstep(0.35, 0.8, u)), c => pasta(c, 540, 960, 1.25, { abre: 1, dentro: conteudoPasta(t) }), { escuro: 0.4, raio: 1000 });
  void k;
}, 'foto');
shot(I(14), (st, t, u, a, b) => {   // vira a página
  const vr = easeInOut(prog(u, 0.1, 0.8));
  mesaTopo(st, t, 1.5, 540, 960, c => {
    relatorio(c, 560, 960, 640, 820, { seed: 7, ano: '1984', foto: cc => fotoFunc(cc, 0, 0, 150, 180, retrato(D, t, 150, 180), { borda: 1 }) });
    c.save(); c.translate(540, 960 - 410); c.scale(1, Math.cos(vr * Math.PI)); c.translate(-540, -(960 - 410));
    if (vr < 0.5) fotoFunc(c, 520, 900, 420, 500, retrato(D, t, 420, 500), { ano: '1984' }); else rrect(c, 220, 550, 640, 820, 2, '#e8dcbc', { lw: 4 });
    c.restore();
    maoGrande(c, lerp(400, 600, vr), lerp(1500, 700, vr), 1.1, -0.2);
  }, { escuro: 0.45 });
}, 'foto');
const relat1 = (t, nota = 0) => c => { relatorio(c, 540, 960, 760, 1000, { seed: 7, ano: '1984', foto: cc => fotoFunc(cc, 0, 0, 170, 200, retrato(D, t, 170, 200)) }); if (nota > 0) anotacao(c, ['Ele sempre volta quando', 'alguém ocupa seu lugar.'], 210, 1280, 50, nota, { cor: '#1a1a4a', rot: -0.04 }); };
shot(I(15), (st, t, u, a, b) => {   // o relatório sobre o funcionário desaparecido
  mesaTopo(st, t, lerp(1.25, 1.55, u), 540, lerp(820, 900, u), relat1(t, 0), { escuro: 0.6, raio: 620, foco: { x: lerp(300, 760, (Math.sin(t * 0.9) + 1) / 2), y: lerp(600, 1100, u) } });
}, 'foto');
shot(I(16), (st, t, u, a, b) => {   // lembrança em sépia: o segurança de 1984 ouve alguém chamar seu nome
  base(D, 540, 1730, t, 2); D.exp = 'preocupado'; D.boca = 'tremendo'; D.olhar = [Math.sin(t * 1.3) > 0 ? 1 : -1, -0.2]; D.headTilt = Math.sin(t * 1.3) * 0.08; comLanterna(D, 1, -0.2);
  if (u > 0.55) { D.ik(-1, -80, -300, true); D.ik(1, 80, -300, true); D.frente = [true, true]; D.maoD = null; medo(D, 1); }
  cam(st, 540, 1330, lerp(1.7, 2.0, u), 0, respira(t, 0.2));
  galeria(st, t, 'pinturas', { noite: 0.9, extra: c => { D.draw(c, t); for (const px of [-200, 1300]) for (let k = 0; k < 4; k++) { const v = (t * 0.7 + k / 4) % 1; c.save(); c.globalAlpha = (1 - v) * 0.5; c.strokeStyle = '#e8d0a0'; c.lineWidth = 6; c.beginPath(); c.arc(px, 1100, 80 + v * 600, px < 0 ? -0.6 : Math.PI - 0.6, px < 0 ? 0.6 : Math.PI + 0.6); c.stroke(); c.restore(); } } });
  st.overlay('#5a3a14', 0.3); escuridao(st, 0.55, [{ ...telaDeObj(st, 540, 1300), raio: 700, forca: 0.9 }], { cor: '20,12,4' });
}, 'sepia');
shot(I(17), (st, t, u, a, b) => {   // no final do documento, escrito à mão
  mesaTopo(st, t, lerp(1.5, 1.9, u), 600, lerp(1000, 1260, easeInOut(u)), relat1(t, 1), { escuro: 0.82, raio: 520, foco: { x: lerp(560, 520, u), y: lerp(500, 980, easeInOut(u)) } });
}, 'foto');
shot(I(18), (st, t, u, a, b) => {   // "Ele sempre volta quando alguém ocupa seu lugar."
  mesaTopo(st, t, lerp(1.18, 1.3, u), 520, 1320, relat1(t, 1), { escuro: 0.7, raio: 760, foco: { x: 540, y: 960 }, f: 2 });
}, 'foto');

// ============ CENA 3 — ALGUÉM NO CORREDOR ============
const BAT = [I(19) + 0.2, I(19) + 0.8, I(19) + 1.4];
const batida = t => Math.max(...BAT.map(k => impulse(t, k, 0.5, 0.25)));
shot(I(19), (st, t, u, a, b) => {   // três batidas na porta do arquivo
  const bt = batida(t);
  if (t < BAT[2] + 0.5 || u < 0.6) {
    const close = BAT.findIndex(k => t >= k && t < k + 0.6) === 1;
    if (close) { rostoArq(st, t, Q => { medo(Q, 1); Q.piscar = 0; Q.olhar = [-1, 0]; Q.olhoTam = 1.45; Q.boca = 'reta'; }, { z: 2.8, escuro: 0.4 }); return; }
    cam(st, 540, 1180, 0.82, 0, shake(t, bt * 1.2));
    st.camada(0.86, c => { arquivoFundo(c, t, { pisca: 1.2 }); });
    st.mundo(c => { chaoArquivo(c, t); portaMetal(c, 540, 1700, 0.85, t, { treme: bt }); const R = rng(Math.floor(t * 20)); for (let i = 0; i < 40 * bt; i++) circle(c, 300 + R() * 480, 900 + R() * 800, 2 + R() * 3, 'rgba(200,200,190,0.6)', { stroke: null }); });
    st.camada(1.3, estantesFrente([-160, 1240], 0.6));
    escuridao(st, 0.5, [{ ...telaDeObj(st, 540, 1300), raio: 800, forca: 0.8 }]);
    return;
  }
  rostoArq(st, t, Q => { medo(Q, 1); Q.piscar = 0; Q.olhar = [-1, 0]; Q.olhoTam = 1.5; Q.boca = 'reta'; Q.tremor = 0.5; abracaPasta(Q); }, { z: 2.2, escuro: 0.45 });
}, 'arq');
shot(I(20), (st, t, u, a, b) => {   // apaga a lanterna e se esconde atrás de uma estante
  if (u < 0.35) {
    const off = t > a + (b - a) * 0.2;
    cam(st, 540, 1000, 1.7, 0, respira(t, 0.1));
    st.mundo(c => { vgrad(c, -500, -300, 2100, 2600, [[0, '#0c100e'], [1, '#050606']]); lanternaObj(c, 380, 1000, 2.4, -0.15, off ? 0 : 1); maoGrande(c, 520, 1120, 1.3, -0.2); if (!off) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 760, 940, 500, '#fff0c8', 0.5); c.restore(); } maoAponta(c, 470, 1040, 0.6, -1.2); });
    if (off) st.overlay('#000', 0.35);
    return;
  }
  const k = easeOut(prog(u, 0.35, 0.75));
  base(P, lerp(700, 430, k), 1730, t, 1); agachado(P); abracaPasta(P); medo(P, 1); P.olhar = [1, 0]; P.boca = 'reta'; P.lean = -0.05;
  cam(st, 500, 1450, 1.5, 0, respira(t, 0.2));
  arquivo(st, t, { escuro: 0.55, luzes: 0.5, extra: c => { P.draw(c, t); radioPeito(c, P, t); estante(c, 620, 1760, 520, 1500, 21, { escuro: 0.75 }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 380, 1350, 420, '#6a8ab8', 0.35); c.restore(); } });
  escuridao(st, 0.45, [{ ...telaDeObj(st, 430, 1450), raio: 560, forca: 0.7 }]);
}, 'escuro');
// o vulto no corredor visto do esconderijo
function corredorVulto(st, t, { x = 540, anda = 0, cab = 0.28, olhos = 0, z = 0.9, cy = 1150, cx = 540, sombra = 1 } = {}) {
  cam(st, cx, cy, z, 0, respira(t, 0.15));
  arquivo(st, t, { escuro: 0.5, luzes: 0.75, extraFundo: c => {
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1150, 900, '#9ab8b0', 0.45); c.restore();
    // sombra alongada na parede
    c.save(); c.translate(x + 260, 1640); c.transform(1, 0, -0.35, 1.35, 0, 0); c.translate(-(x + 260), -1640); vulto(c, x + 260, 1640, 1.0, t, { alpha: 0.5 * sombra, anda, cabeca: cab }); c.restore();
  }, extra: c => { c.save(); c.translate(x, 1700); c.scale(1, -0.18); vulto(c, 0, 0, 1.0, t, { alpha: 0.35 * sombra, anda, cabeca: cab }); c.restore(); vulto(c, x, 1700, 1.0, t, { anda, cabeca: cab, olhos }); }, frente: c => { estante(c, -700, 2300, 700, 3000, 9, { escuro: 0.85 }); estante(c, 1450, 2300, 700, 3000, 11, { escuro: 0.85 }); } });
  flick(st, t, 0.35, 5, 1.4);
}
const passoArt = (t, a) => { const q = (t - a) * 0.55; return Math.floor(q) + Math.pow(easeInOut(q % 1), 2.2); };
shot(I(21), (st, t, u, a, b) => {   // uma sombra atravessa o corredor, lenta e artificial
  const p = passoArt(t, a); corredorVulto(st, t, { x: 40 + p * 300, anda: p * Math.PI, z: 0.85 });
}, 'escuro');
const VPARA = 40 + passoArt(I(22), I(21)) * 300;
shot(I(22), (st, t, u, a, b) => {   // ela para... e observa
  if (u < 0.5) { corredorVulto(st, t, { x: VPARA, cab: 0.28 - sstep(0.1, 0.5, u) * 0.4, z: lerp(0.9, 1.05, u), cx: VPARA + 120 }); return; }
  rostoArq(st, t, Q => { agachado(Q); abracaPasta(Q); medo(Q, 1); Q.boca = 'reta'; Q.piscar = 0; Q.olhar = [1, 0]; Q.olhoTam = 1.5; Q.headY = 0; }, { z: 2.6, escuro: 0.75, lanterna: 0 });
}, 'escuro');
shot(I(23), (st, t, u, a, b) => {   // parecia saber exatamente onde ele estava
  if (u < 0.7) { corredorVulto(st, t, { x: VPARA, cab: lerp(-0.12, 0.5, easeInOut(prog(u, 0, 0.5))), olhos: sstep(0.35, 0.6, u), z: lerp(1.1, 2.0, easeInOut(u)), cx: VPARA + 20, cy: lerp(1150, 760, easeInOut(u)) }); return; }
  rostoArq(st, t, Q => { agachado(Q); abracaPasta(Q); medo(Q, 1); Q.boca = 'reta'; Q.piscar = 0; Q.olhar = [1, 0]; Q.olhoTam = 1.55; Q.tremor = 0.8; Q.mareja = 0.4; }, { z: 3.6, dy: -10, escuro: 0.78, lanterna: 0 });
}, 'escuro');
shot(I(24), (st, t, u, a, b) => {   // os passos desaparecem; a luz volta; ele solta o ar
  const p = passoArt(t, a);
  if (u < 0.45) { corredorVulto(st, t, { x: VPARA + p * 380, anda: p * Math.PI, sombra: 1 - u * 2, z: 0.85 }); return; }
  const v = prog(u, 0.45, 1);
  base(P, 430, 1730, t, 1); agachado(P); abracaPasta(P); P.exp = 'preocupado'; P.boca = v > 0.4 ? 'aberta' : 'reta'; P.olhar = [1, -0.2]; P.headY = Math.sin(v * Math.PI) * 10; P.suor = 1; P.y += v * 20;
  cam(st, 500, 1450, 1.5);
  arquivo(st, t, { escuro: lerp(0.5, 0.3, v), luzes: lerp(0.4, 1, v), extra: c => { P.draw(c, t); radioPeito(c, P, t); estante(c, 620, 1760, 520, 1500, 21, { escuro: 0.7 }); } });
}, 'arq');

// ============ CENA 4 — OS OBJETOS DOS DESAPARECIDOS ============
const pastaConf = (abre = 0, dentro = null) => c => pasta(c, 540, 960, 1.3, { cor: '#c89860', abre, dentro, capa: cc => carimboTxt(cc, 'CONFIDENCIAL', 0, 20, 64, -0.12) });
shot(I(25), (st, t, u, a, b) => {   // a pasta marcada como CONFIDENCIAL
  const k = easeOut(prog(u, 0.05, 0.5));
  mesaTopo(st, t, lerp(1.1, 1.5, u), 540, 960, c => { c.save(); c.translate(0, (1 - k) * 700); pastaConf(0)(c); c.restore(); maoGrande(c, lerp(250, 300, k), 1500 + (1 - k) * 600, 1.1, 0.5); maoGrande(c, 860, 1520 + (1 - k) * 600, 1.1, -0.5); }, { escuro: 0.45, raio: 900 });
}, 'foto');
const ANOS = ['1962', '1971', '1984', '1993', '2005', '2016'];
shot(I(26), (st, t, u, a, b) => {   // relatórios de funcionários desaparecidos ao longo das décadas
  mesaTopo(st, t, lerp(0.85, 1.0, u), lerp(480, 600, u), 980, c => {
    ANOS.forEach((ano, i) => { const k = easeOut(prog(u, i * 0.12, i * 0.12 + 0.25)); if (k <= 0) return; const x = 220 + (i % 3) * 330, y = 640 + Math.floor(i / 3) * 620; relatorio(c, lerp(x + 600, x, k), y, 360, 480, { rot: (i % 2 ? 0.05 : -0.04), seed: i + 11, ano, foto: cc => fotoAntiga(cc, 0, 0, 110, 130, 2) }); });
  }, { escuro: 0.4, raio: 1100 });
}, 'foto');
shot(I(27), (st, t, u, a, b) => {   // todos trabalhavam de madrugada
  mesaTopo(st, t, 1.5, lerp(300, 800, easeInOut(u)), 900, c => {
    ANOS.forEach((ano, i) => { const x = 220 + (i % 3) * 330, y = 640 + Math.floor(i / 3) * 620; relatorio(c, x, y, 360, 480, { rot: (i % 2 ? 0.05 : -0.04), seed: i + 11, ano, foto: cc => fotoAntiga(cc, 0, 0, 110, 130, 2) }); relogio(c, x - 100, y + 150, 46 * clamp(easeBack(prog(u, i * 0.1, i * 0.1 + 0.2))), 3, 0, 0, { fundo: '#f4efe2' }); });
  }, { escuro: 0.45, raio: 900 });
}, 'foto');
shot(I(28), (st, t, u, a, b) => {   // e todos relataram a Sala 17
  mesaTopo(st, t, lerp(1.2, 1.35, u), 540, 900, c => {
    ANOS.forEach((ano, i) => { const x = 220 + (i % 3) * 330, y = 640 + Math.floor(i / 3) * 620; relatorio(c, x, y, 360, 480, { rot: (i % 2 ? 0.05 : -0.04), seed: i + 11, ano, foto: cc => fotoAntiga(cc, 0, 0, 110, 130, 2) });
      c.save(); c.translate(x, y); c.rotate(i % 2 ? 0.05 : -0.04); textoT(c, 'SALA 17', -40, 170, { size: 34, cor: '#2a2418', peso: 700, fonte: '"DejaVu Sans Mono", monospace' }); const k = clamp(prog(u, i * 0.1, i * 0.1 + 0.25)); if (k > 0) { c.strokeStyle = '#d0202a'; c.lineWidth = 6; c.beginPath(); c.ellipse(-40, 170, 110, 40, -0.05, 0, TAU * k); c.stroke(); } c.restore(); });
  }, { escuro: 0.45, raio: 1000 });
}, 'foto');
shot(I(29), (st, t, u, a, b) => rostoArq(st, t, Q => {   // a última página
  Q.olhar = [0, 0.8]; Q.exp = u < 0.5 ? 'preocupado' : 'medo'; Q.boca = u < 0.5 ? 'reta' : 'tremendo'; Q.olhoTam = lerp(1, 1.35, u); abracaPasta(Q); Q.maoD = null; Q.ik(-1, -80, -170, true); Q.ik(1, 80, -170, true);
}, { z: lerp(2.0, 2.6, u), escuro: 0.45 }), 'arq');
shot(I(30), (st, t, u, a, b) => {   // a planta original do museu: a sala não existia
  const k = easeOut(prog(u, 0, 0.45));
  mesaTopo(st, t, lerp(1.0, 1.25, u), 540, 960, c => { c.save(); c.translate(540, 960); c.scale(1, lerp(0.08, 1, k)); planta(c, 0, 0, 900, 1100, t, { sala17: 0 }); c.restore(); }, { escuro: 0.4, raio: 950, f: 1.5 });
}, 'foto');
shot(I(31), (st, t, u, a, b) => {   // construída depois de um acidente: a SALA 17 aparece; a luz pisca
  mesaTopo(st, t, lerp(1.3, 2.1, easeInOut(prog(u, 0, 0.6))), lerp(540, 700, easeInOut(prog(u, 0, 0.6))), lerp(960, 1180, easeInOut(prog(u, 0, 0.6))), c => {
    planta(c, 540, 960, 900, 1100, t, { sala17: sstep(0.1, 0.55, u) });
    const k = easeOut(prog(u, 0.7, 0.95)); if (k > 0) recorteJornal(c, lerp(1500, 830, k), 1350, 420, 520, { rot: 0.08, seed: 4 });
  }, { escuro: 0.35, raio: 1000, f: 3 });
  flick(st, t, 0.5, 9, 2.5);
}, 'foto');
// vitrines com os pertences (dentro da Sala 17, como nas fotos do dossiê)
const ITENS = (t) => [
  c => { for (let i = 0; i < 4; i++) relogioPulso(c, -180 + i * 120, -120 + (i % 2) * 30, 0.9, 3, 33 - i * 7); },
  c => { for (let i = 0; i < 3; i++) crachaObj(c, -150 + i * 150, -110, 0.7, (i - 1) * 0.1); },
  c => { fotoFunc(c, -130, -140, 150, 180, retrato(D, t, 150, 180), { rot: -0.08 }); fotoFunc(c, 70, -150, 150, 180, retrato(D, t, 150, 180), { rot: 0.06, riscado: 1 }); fotoAntiga(c, 230, -120, 110, 130, 2, { rot: -0.1 }); },
  c => { jaqueta(c, -110, -150, 0.8); jaqueta(c, 130, -150, 0.75, '#2a2a3a'); },
  c => { carteira(c, -150, -70, 0.9); carteira(c, 40, -80, 0.8); carteira(c, 200, -66, 0.85); },
];
function fileiraVitrines(st, t, cx, cy, z, { vazia = 0 } = {}) {
  cam(st, cx, cy, z, 0, respira(t, 0.08));
  st.camada(0.86, c => { galeriaFundo(c, t, 'sala17', { noite: 0.95, luzes: 0 }); });
  st.mundo(c => { chaoMarmore(c, t, { noite: 0.95, cor: '#6a6058' }); const its = ITENS(t);
    for (let i = 0; i < 6; i++) { const x = -200 + i * 620; vitrine(c, x, 1300, 520, 420, t, i < 5 ? cc => { cc.save(); cc.translate(x, 1300); its[i](cc); cc.restore(); } : null); c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, 1100, 380, i === 5 ? '#ffd890' : '#d8a090', i === 5 ? 0.25 + vazia * 0.3 : 0.22); c.restore(); } });
  st.overlay('#3a0a0a', 0.12);
}
shot(I(32), (st, t, u, a, b) => fileiraVitrines(st, t, lerp(-300, 900, u), 1150, 1.05), 'escuro');
shot(I(33), (st, t, u, a, b) => fileiraVitrines(st, t, lerp(440, 500, u), 1180, lerp(1.6, 1.85, u)), 'escuro');
const P34 = [I(34), pal(34, 1), pal(34, 2), pal(34, 3), pal(34, 5), E(34) + 0.4];
shot(I(34), (st, t, u, a, b) => {   // relógios, crachás, fotografias (um rosto riscado), roupas e carteiras
  let i = 0; while (i < 4 && t >= P34[i + 1]) i++;
  const v = prog(t, P34[i], P34[i + 1]), x = -200 + i * 620;
  fileiraVitrines(st, t, x + lerp(-40, 40, v) + (i === 2 ? 70 : 0), i === 2 ? 1150 : 1180, i === 2 ? lerp(2.6, 3.6, easeInOut(v)) : lerp(2.2, 2.45, v));
}, 'escuro');
shot(I(35), (st, t, u, a, b) => {   // como se o museu colecionasse pessoas
  if (u < 0.68) { fileiraVitrines(st, t, lerp(1600, 2700, easeInOut(prog(u, 0, 0.68))), 1150, lerp(1.2, 1.5, u), { vazia: sstep(0.3, 0.6, u) }); return; }
  rostoArq(st, t, Q => { medo(Q, 1); Q.olhar = [0, 0.3]; Q.piscar = 0; Q.olhoTam = 1.4; Q.mareja = 0.4; abracaPasta(Q); }, { z: 2.5, escuro: 0.5 });
}, 'escuro');

// ============ CENA 5 — A FIGURA NO MONITOR ============
// rádio no peito em close (fundo: o tecido do uniforme)
function closeRadioPeito(st, t, u, { led = 0, ondas = 0, glitch = 0, z = 1 } = {}) {
  cam(st, 540, 1000, lerp(1.0, 1.12, u) * z, 0, respira(t, 0.08));
  st.mundo(c => { vgrad(c, -600, -400, 2300, 2800, [[0, '#1e2a48'], [1, '#121a30']]); for (let k = 0; k < 30; k++) line(c, [[-600 + k * 90, -400], [-400 + k * 90, 2400]], 'rgba(0,0,0,0.12)', 6); line(c, [[900, -400], [900, 2400]], 'rgba(0,0,0,0.3)', 6); for (const y of [300, 900, 1500]) circle(c, 900, y, 18, '#c8ccd6', { stroke: null });
    rrect(c, 380, 1380, 320, 70, 14, '#2a2a30', { lw: 5 }); radioObj(c, 540, 1450, 3.3, t, { led, ondas });
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1000, 600, '#4a7ab0', 0.25); c.restore(); });
  escuridao(st, 0.35, [{ x: 540, y: 900, raio: 900, forca: 1 }]);
  if (glitch > 0 && Math.sin(t * 50) > 0.3) st.overlay('#9ac8a8', glitch * 0.12);
}
const ledVoz = (t, n) => (t > I(n) && t < E(n)) ? 0.55 + 0.45 * Math.abs(Math.sin(t * 17)) : 0.35;
shot(I(36), (st, t, u, a, b) => {   // o rádio preso ao uniforme liga sozinho
  if (u < 0.45) { rostoArq(st, t, Q => { Q.olhar = [-0.6, 1]; Q.exp = 'preocupado'; Q.boca = 'reta'; Q.headTilt = -0.1; }, { z: 1.7, dy: 160, cx: -40, escuro: 0.5, led: Math.sin(t * 30) > 0 ? 1 : 0.3 }); return; }
  closeRadioPeito(st, t, prog(u, 0.45, 1), { led: 0.5 + 0.5 * Math.sin(t * 30), ondas: 0.9, glitch: 1 });
}, 'arq');
shot(I(37), (st, t, u) => closeRadioPeito(st, t, u, { led: ledVoz(t, 37) > 0.4 ? ledVoz(t, 37) : 0.6, ondas: 0.8, glitch: 1, z: 1.1 }), 'arq');
shot(I(38), (st, t, u) => rostoArq(st, t, Q => { Q.olhar = [-0.5, 0.9]; medo(Q, 0.7); Q.ik(1, 60, -120, true); Q.maoD = pastaMao; }, { z: lerp(1.9, 2.3, u), dy: 100, cx: -20, escuro: 0.5, led: 1 }), 'radio');
shot(I(39), (st, t, u) => rostoArq(st, t, Q => { Q.olhar = [0, 0]; Q.exp = 'medo'; Q.boca = 'reta'; Q.piscar = 0; Q.headY = -Math.sin(prog(u, 0.4, 0.6) * Math.PI) * 6; Q.olhoTam = 1.2; }, { z: lerp(2.6, 2.8, u), escuro: 0.55, led: 0.6 }), 'radio');
shot(I(40), (st, t, u) => closeRadioPeito(st, t, u, { led: 0.9, ondas: 0.6, glitch: 0.5, z: 1.2 }), 'arq');
shot(I(41), (st, t, u, a, b) => {   // "Agora você já sabe que não é o primeiro."
  rostoArq(st, t, Q => { medo(Q, 1); Q.olhar = [0, 0.1]; Q.piscar = 0; Q.olhoTam = 1.4; Q.mareja = 0.5; }, { z: lerp(2.6, 3.4, easeInOut(u)), dy: 10, escuro: 0.6, led: ledVoz(t, 41) });
  st.overlay('#a0101a', 0.08 + 0.08 * Math.abs(Math.sin(t * 8)));
}, 'radio');
shot(I(42), (st, t, u, a, b) => {   // o rádio desliga
  closeRadioPeito(st, t, u, { led: u < 0.3 ? 0.8 : 0, ondas: u < 0.3 ? 0.4 : 0, z: 1.25 });
  if (u > 0.3) st.overlay('#000', 0.35);
}, 'arq');
// sobre o ombro: ele sentado à mesa do arquivo olhando o monitor
function ombroMonitor(st, t, u, { fig = 0, aponta = 0, z = 1.15, cx = 540, cy = 1180, figX = 690 } = {}) {
  cam(st, cx, cy, z, 0, respira(t, 0.1));
  arquivo(st, t, { desf: 1.5, escuro: 0.45, extra: c => {
    mesaArq(c, 540, 1500, 1300, { escuro: 0.3 });
    crt(c, 540, 1480, 640, 480, (cc, x, y, w, h) => cctv(cc, x, y, w, h, t, c3 => { c3.save(); c3.translate(x, y); c3.scale(w / W, w / W * 1.33); vistaArq(c3, t, { fig, aponta, figX }); c3.restore(); }, { ruido: 0.14 }), { escuro: 0.2 });
    base(P, 540, 2050, t, 1); P.s = 1.3; P.semCracha = true; sentado(P, 2050); P.draw(c, t); costasSeg(c, P);
  } });
  flick(st, t, 0.3, 4);
}
function telaArq(st, t, z, cx, cy, o = {}) { cam(st, cx, cy, z, 0, respira(t, 0.05)); st.mundo(c => cctv(c, 0, 0, W, H, t, cc => { cc.save(); cc.translate(0, 0); vistaArq(cc, t, o); cc.restore(); }, { ruido: 0.14, glitch: o.glitch ?? 0 })); }
shot(I(43), (st, t, u, a, b) => {   // o monitor do arquivo: alguém parado atrás da cadeira
  if (t < pal(43, 9)) { ombroMonitor(st, t, prog(t, a, pal(43, 9)), { z: lerp(1.0, 1.3, u) }); return; }
  const v = prog(t, pal(43, 9), b);
  telaArq(st, t, 1, 540, 960, { fig: sstep(0.05, 0.4, v) });
}, 'arq');
shot(I(44), (st, t, u, a, b) => {   // vira imediatamente
  const vira = u > 0.2;
  base(P, 540, 1730, t, 1); medo(P, 1); P.olhoTam = 1.5; P.piscar = 0;
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 60, 2.2, (vira ? -1 : 0) * 0.04 * (1 - u), shake(t, impulse(t, a + (b - a) * 0.2, 0.6, 0.4) * 1.5));
  if (vira) { const k = easeOut(prog(u, 0.2, 0.4)); P.rostoX = 34 * k; P.olhar = [1, 0]; P.headTilt = 0.12 * k; P.lean = 0.06 * k; }
  arquivo(st, t, { desf: 2.5, escuro: 0.5, extra: c => P.draw(c, t) });
  if (vira && u < 0.45) st.overlay('#fff', (0.45 - u) * 0.25);
}, 'arq');
shot(I(45), (st, t, u, a, b) => {   // não havia ninguém
  cam(st, 540, 1150, lerp(0.95, 1.15, u), 0, respira(t, 0.2));
  arquivo(st, t, { escuro: 0.4, pisca: 2, frente: estantesFrente([-300, 1380], 0.7) });
  flick(st, t, 0.5, 6, 2);
}, 'arq');
shot(I(46), (st, t, u, a, b) => {   // volta a olhar a tela: a figura continua lá
  if (u < 0.35) { rostoArq(st, t, Q => { medo(Q, 1); Q.olhar = [0, 0.3]; Q.piscar = 0; Q.olhoTam = 1.4; }, { z: 2.4, escuro: 0.45 }); st.overlay('#7ab0a0', 0.06); return; }
  telaArq(st, t, lerp(1.0, 1.3, prog(u, 0.35, 1)), 600, 860, { fig: 1, figX: 660 });
}, 'arq');
shot(I(47), (st, t, u, a, b) => {   // levanta o braço devagar e aponta a gaveta
  const ap = easeInOut(prog(t, pal(47, 3), pal(47, 9)));
  telaArq(st, t, lerp(1.3, 1.7, u), lerp(620, 700, u), lerp(860, 1020, u), { fig: 1, figX: 660, aponta: ap, glitch: win(u, 0.5, 0.55, 0.6, 0.65) });
}, 'arq');
shot(I(48), (st, t, u, a, b) => {   // abre a gaveta
  const g = easeOut(prog(u, 0.3, 0.85));
  base(P, 420, 1730, t, 1); sentado(P); medo(P, 0.8); P.olhar = [0.8, 0.8]; P.lean = 0.12; P.ik(1, 260 + g * 200, -110, true); P.frente = [false, true];
  cam(st, 640, 1450, 1.35, 0, respira(t, 0.15));
  arquivo(st, t, { escuro: 0.45, extra: c => { cadeira(c, 420, 1730, 1.0); P.draw(c, t); radioPeito(c, P, t); mesaArq(c, 640, 1480, 900, { gaveta: g }); } });
}, 'arq');
shot(I(49), (st, t, u, a, b) => {   // dentro: uma fita de vídeo antiga, coberta de poeira
  const lim = sstep(0.3, 0.95, u);
  mesaTopo(st, t, lerp(1.2, 1.4, u), 540, 960, c => { rrect(c, 40, 500, 1000, 1000, 10, '#3a3e42', { lw: 8 }); rrect(c, 70, 530, 940, 940, 6, '#262a2e', { lw: 4 }); fitaVHS(c, 540, 1000, 1.1, { rot: -0.06, poeira: 1 - lim * 0.6 }); maoGrande(c, lerp(200, 800, (Math.sin(t * 3) + 1) / 2), 1350, 1.0, -0.3); }, { escuro: 0.5, raio: 750 });
}, 'foto');
shot(I(50), (st, t, u, a, b) => {   // na etiqueta...
  mesaTopo(st, t, lerp(2.0, 2.4, u), 480, 860, c => { rrect(c, 40, 500, 1000, 1000, 10, '#3a3e42', { lw: 8 }); fitaVHS(c, 540, 1000, 1.1, { rot: -0.06, poeira: 0.4 - u * 0.3 }); }, { escuro: 0.55, raio: 700, foco: { x: lerp(300, 700, u), y: 900 } });
}, 'foto');
shot(I(51), (st, t, u, a, b) => {   // "Último turno — 1984."
  mesaTopo(st, t, lerp(2.4, 2.7, u), 520, 860, c => { rrect(c, 40, 500, 1000, 1000, 10, '#3a3e42', { lw: 8 }); fitaVHS(c, 540, 1000, 1.1, { rot: -0.06, poeira: 0.1 }); }, { escuro: 0.4, raio: 900, foco: { x: 540, y: 960 } });
}, 'foto');

// ============ CENA 6 — A GRAVAÇÃO DE 1984 ============
shot(I(52), (st, t, u, a, b) => {   // o aparelho antigo: coloca a fita
  if (u < 0.35) {   // tira o pano de cima da TV e do videocassete
    const k = easeInOut(prog(u, 0.05, 0.3));
    cam(st, 540, 1200, 1.25, 0, respira(t, 0.12));
    arquivo(st, t, { escuro: 0.45, desf: 1.6, extra: c => { rrect(c, 200, 1400, 680, 300, 6, '#3a3e42', { lw: 6 }); crt(c, 540, 1180, 420, 320, null, { ligado: 0 }); videocassete(c, 540, 1390, 0.85, t, { led: 0 }); c.save(); c.translate(lerp(540, 1500, k), lerp(1000, 1600, k)); c.rotate(k * 0.6); shape(c, cc => { cc.moveTo(-420, -300); cc.quadraticCurveTo(0, -380, 420, -300); cc.lineTo(460, 420); cc.quadraticCurveTo(0, 380, -460, 420); cc.closePath(); }, '#8a8478', { lw: 5 }); c.restore(); } });
    return;
  }
  if (u < 0.85) {
    const k = easeInOut(prog(u, 0.4, 0.8));
    cam(st, 520, 1250, 2.0, 0, respira(t, 0.08));
    st.mundo(c => { vgrad(c, -500, -300, 2100, 2600, [[0, '#14181a'], [1, '#080a0a']]); videocassete(c, 540, 1400, 1.4, t, { fita: k }); maoGrande(c, 440, 1120 - k * 160 + 300, 1.1, 0); });
    escuridao(st, 0.35, [{ x: 540, y: 900, raio: 900, forca: 1 }]);
    return;
  }
  cam(st, 540, 960, 1.0); st.mundo(c => { vgrad(c, 0, 0, W, H, [[0, '#0a0a0a'], [1, '#050505']]); const R = rng(Math.floor(t * 24)); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.5})`; c.fillRect(R() * W, R() * H, 3, 3); } });
}, 'foto');
shot(I(53), (st, t, u, a, b) => telaVHS(st, t, lerp(1.0, 1.12, u), 540, 960, { vz: 0.68, vcx: 920 }), 'foto');
shot(I(54), (st, t, u, a, b) => telaVHS(st, t, lerp(1.1, 1.8, easeInOut(u)), lerp(540, 230, u), lerp(960, 1090, u), { vz: 0.68, vcx: 920 }), 'foto');
shot(I(55), (st, t, u, a, b) => telaVHS(st, t, lerp(1.8, 2.1, u), 230, 1090, { vz: 0.68, vcx: 920, olharPorta: Math.sin(t * 1.8) > -0.2 ? 1 : -0.2, susto: 0.4 }), 'foto');
shot(I(56), (st, t, u, a, b) => telaVHS(st, t, lerp(1.2, 1.0, u), 540, 960, { vz: 0.68, vcx: 920, olharPorta: 1, porta: easeInOut(prog(u, 0.3, 1)), susto: 1 }, { glitch: win(u, 0.25, 0.3, 0.35, 0.45) }), 'foto');
shot(I(57), (st, t, u, a, b) => telaVHS(st, t, lerp(1.0, 1.7, easeInOut(u)), lerp(540, 950, easeInOut(u)), lerp(960, 900, u), { vz: 0.68, vcx: 920, olharPorta: 1, porta: 1, sala17: sstep(0.1, 0.5, u), susto: 1 }), 'foto');
shot(I(58), (st, t, u, a, b) => telaVHS(st, t, lerp(1.0, 1.25, u), lerp(540, 800, u), 960, { vz: 0.68, vcx: 920, porta: 1, sala17: 1, sentadoK: 0, anda: easeInOut(prog(u, 0.05, 1)) * 0.98 }), 'foto');
const zFace = (vcx, vcy, vz, x, y) => [540 + (x - vcx) * vz, 960 + (y - vcy) * vz];   // ponto da cena 1984 na tela
const DFIM = (() => { const vy = 1180 + 110; return { x: SALA.porta, y: vy, cab: vy - 300 * 0.3 }; })();
shot(I(59), (st, t, u, a, b) => {   // antes de a gravação terminar, olha direto para a câmera — close: é idêntico
  const [fx, fy] = zFace(920, 1160, 0.68, DFIM.x, DFIM.cab - 10);
  const zz = u < 0.45 ? lerp(1.25, 1.6, u) : lerp(6.5, 7.6, prog(u, 0.45, 1));
  telaVHS(st, t, zz, u < 0.45 ? lerp(800, fx, u) : fx, u < 0.45 ? 960 : fy, { vz: 0.68, vcx: 920, porta: 1, sala17: 1, sentadoK: 0, anda: 1, vira: u > 0.25 ? 1 : 0 }, { tracking: 0.6 });
}, 'foto');
shot(I(60), (st, t, u, a, b) => {   // e aponta para quem está assistindo
  if (u < 0.72) { const [fx, fy] = zFace(920, 1160, 0.68, DFIM.x, DFIM.cab + 20); telaVHS(st, t, lerp(5.0, 5.6, u), fx, fy, { vz: 0.68, vcx: 920, porta: 1, sala17: 1, sentadoK: 0, anda: 1, vira: 1, aponta: easeInOut(prog(u, 0.05, 0.5)) }, { tracking: 0.6, glitch: win(u, 0.55, 0.6, 0.65, 0.72) }); return; }
  rostoArq(st, t, Q => { medo(Q, 1); Q.olhoTam = 1.55; Q.piscar = 0; Q.lean = -0.08; Q.headY = -10; }, { z: 2.6, escuro: 0.55 }); st.overlay('#8aa0c8', 0.08);
}, 'foto');
shot(I(61), (st, t, u, a, b) => {   // pausa a fita
  if (u < 0.4) { cam(st, 560, 1250, 2.2); st.mundo(c => { vgrad(c, -500, -300, 2100, 2600, [[0, '#14181a'], [1, '#080a0a']]); videocassete(c, 540, 1400, 1.4, t, { fita: 1 }); maoAponta(c, lerp(360, 330, sstep(0.1, 0.3, u)), lerp(1500, 1440, sstep(0.1, 0.3, u)), 0.8, -0.2); }); escuridao(st, 0.35, [{ x: 540, y: 960, raio: 900, forca: 1 }]); return; }
  const [fx, fy] = zFace(920, 1160, 0.68, DFIM.x, DFIM.cab + 20);
  cam(st, fx, fy, 4.0); st.mundo(c => vhs(c, 0, 0, W, H, a + (b - a) * 0.4, cc => cena1984(cc, a, { vz: 0.68, vcx: 920, porta: 1, sala17: 1, sentadoK: 0, anda: 1, vira: 1, aponta: 1 }), { osd: '1984', pausa: 1, tracking: 0 }));
}, 'foto');
shot(I(62), (st, t, u, a, b) => {   // a data no canto da tela: 42 anos atrás
  cam(st, lerp(700, 940, easeInOut(u)), lerp(1300, 1780, easeInOut(u)), lerp(1.3, 3.2, easeInOut(u)));
  st.mundo(c => vhs(c, 0, 0, W, H, a, cc => cena1984(cc, a, { vz: 0.68, vcx: 920, porta: 1, sala17: 1, sentadoK: 0, anda: 1, vira: 1, aponta: 1 }), { osd: '1984', pausa: 1, tracking: 0 }));
}, 'foto');
shot(I(63), (st, t, u, a, b) => {   // o relógio da gravação marca exatamente o mesmo horário que o dele
  const sec = Math.floor(t) % 60;
  cam(st, 540, 960, 1);
  st.camada(0, c => {
    vhs(c, 0, 0, W, H / 2 - 6, t, cc => { cc.save(); cc.translate(540, 470); cc.scale(2.7, 2.7); cc.translate(480, -420); salaFundo(cc, t, { hora: [HORA[0], HORA[1], sec], escuro: 0.2 }); cc.restore(); }, { osd: '1984', pausa: 1, tracking: 0 });
    c.fillStyle = '#000'; c.fillRect(0, H / 2 - 6, W, 12);
    c.save(); c.beginPath(); c.rect(0, H / 2 + 6, W, H / 2); c.clip(); c.translate(0, H / 2 + 6);
    vgrad(c, 0, 0, W, H / 2, [[0, '#3a403c'], [1, '#202422']]); for (let y = 0; y < H / 2; y += 160) line(c, [[0, y], [W, y]], 'rgba(0,0,0,0.2)', 3);
    relogio(c, 540, 470, 300, HORA[0], HORA[1], sec, { luz: 1 }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 300, 700, '#c8f0ff', 0.2 * piscaF(t, 3)); c.restore();
    c.restore();
  });
  st.overlay('#000', (1 - piscaF(t, 3)) * 0.25);
}, 'foto');
shot(I(64), (st, t, u, a, b) => rostoArq(st, t, Q => { medo(Q, 1); Q.olhar = [0, lerp(0.8, 0, sstep(0.2, 0.7, u))]; Q.piscar = 0; Q.olhoTam = 1.35; Q.mareja = 0.4; }, { z: lerp(2.3, 2.6, u), escuro: 0.6 }), 'arq');
shot(I(65), (st, t, u, a, b) => telaVHS(st, t, lerp(1.2, 2.3, easeInOut(u)), lerp(540, 200, u), lerp(960, 1100, u), { vz: 0.68, vcx: 920, porta: 0, olharPorta: 0 }), 'foto');
shot(I(66), (st, t, u, a, b) => {   // agora ele tem o rosto dele (o mesmo cansaço, o mesmo medo, piscando junto); interferência violenta
  const [fx, fy] = zFace(920, 1160, 0.68, S84.cadX, 1690 - 300 * 1.02);
  const f = u < 0.75 ? seg(u / 0.75, 3) % 2 : 0;
  if (f === 1) { rostoArq(st, t, Q => { medo(Q, 1); Q.mareja = 0.5; Q.olhar = [0, 0]; }, { z: 2.6, escuro: 0.6 }); return; }
  base(P, 540, 1730, t, 1);   // o piscar do segurança atual comanda o da gravação
  telaVHS(st, t, lerp(3.6, 4.4, u), fx, fy + 20, { vz: 0.68, vcx: 920, rostoP: 1 }, { glitch: sstep(0.72, 0.85, u) * 2.2, tracking: 0.8 });
  if (u > 0.8) st.overlay('#fff', (Math.sin(t * 60) > 0.4 ? 0.25 : 0) * (u - 0.8) * 5);
}, 'foto');

// ============ CENA 7 — A CLÁUSULA DO CONTRATO ============
shot(I(67), (st, t, u, a, b) => {   // arranca a fita e corre de volta
  if (u < 0.3) {
    const k = easeOut(prog(u, 0.05, 0.25));
    cam(st, 540, 1200, 1.8, 0, shake(t, 0.4));
    st.mundo(c => { vgrad(c, -500, -300, 2100, 2600, [[0, '#14181a'], [1, '#080a0a']]); videocassete(c, 540, 1400, 1.4, t, { led: 0 }); fitaVHS(c, 520 + k * 120, 1200 - k * 520, 0.75, { rot: -0.4 * k }); c.strokeStyle = '#2a2018'; c.lineWidth = 6; c.beginPath(); c.moveTo(440, 1300); c.bezierCurveTo(400, 1200 - k * 200, 700, 1100 - k * 300, 600 + k * 80, 1000 - k * 450); c.stroke(); maoGrande(c, 560 + k * 140, 1500 - k * 500, 1.2, -0.3); });
    return;
  }
  corredorCorre(st, t, 'esculturas', { vel: 2.3, balanco: 1.4 });
}, 'corr');
shot(I(68), (st, t, u, a, b) => {   // a porta ainda estava bloqueada pela mesa
  const x = lerp(-150, 520, easeOut(prog(u, 0, 0.6)));
  base(P, x, 1730, t, 1); P.walk = u < 0.6 ? t * 6 : null; comLanterna(P, 1, 0.2); medo(P, 1); P.olhar = [1, 0]; P.boca = 'aberta'; P.headY = Math.sin(t * 6) * 6;
  cam(st, lerp(700, 1150, easeInOut(u)), 1250, lerp(0.9, 1.05, u), 0, respira(t, 0.3));
  salaSeguranca(st, t, { telas: telasVazias(t), escuro: 0.55, hora: [HORA[0], HORA[1] + 6, 0], extra: c => { c.save(); c.translate(1300, 1730); rrect(c, -200, -400, 400, 40, 6, '#5a3a24', { lw: 6 }); rrect(c, -190, -360, 380, 300, 4, '#4a2e1c', { lw: 5 }); for (const sd of [-1, 1]) rrect(c, sd * 175 - 14, -60, 28, 60, 3, '#3a2216', { lw: 4 }); c.restore(); P.draw(c, t); radioPeito(c, P, t); } });
}, 'sala');
function salaCostas(st, t, { zoomIn = 0, alvo = 0, telas = null, escuro = 0.5, levanta = 0, apagadas = 0 } = {}) {
  const [mx, my] = SALA.mon[alvo];
  base(P, 540, 1900, t, 1); P.semCracha = true; P.s = 1.25; P.y = 1980 - levanta * 120;
  cam(st, lerp(540, mx + SALA.mw / 2, zoomIn), lerp(900, my + SALA.mh / 2, zoomIn), lerp(0.82, 3.6, easeInOut(zoomIn)));
  salaSeguranca(st, t, { telas: telas ?? telasVazias(t), escuro, apagadas, hora: [HORA[0], HORA[1] + 7, 0], desf: 0.3, extra: c => { mesaSeg(c, 540, 1450, 1600, { escuro }); teclado(c, 540, 1450); if (zoomIn < 0.6) { P.draw(c, t); costasSeg(c, P); } } });
}
shot(I(69), (st, t, u) => salaCostas(st, t, { zoomIn: lerp(0, 0.25, u) }), 'sala');
shot(I(70), (st, t, u, a, b) => rostoSala(st, t, Q => {   // respira fundo e tenta organizar tudo
  const r = Math.sin(prog(u, 0.1, 0.9) * Math.PI * 2); Q.exp = 'preocupado'; Q.boca = r > 0.3 ? 'o' : 'reta'; Q.headY = -r * 10; Q.palp = 0.3 + 0.3 * Math.max(0, -r);
  Q.ik(-1, -98, -318, true); Q.ik(1, 98, -318, true); Q.frente = [true, true]; if (u > 0.6) { Q.ik(-1, -58, -96); Q.ik(1, 58, -96); Q.frente = [false, false]; }
}, { z: lerp(1.6, 1.9, u), dy: 120 }), 'sala');
const docsMesa = (t, folha = 0, contr = 0) => c => { pasta(c, 540, 960, 1.25, { abre: 1, dentro: conteudoPasta(t) }); if (folha > 0) { c.save(); c.translate(lerp(420, 300, folha), lerp(1000, 1500, folha)); c.rotate(-0.08 * folha); contrato(c, 0, 0, 0.42, {}); c.restore(); } };
shot(I(71), (st, t, u, a, b) => {   // uma última folha escondida dentro da pasta
  const k = easeInOut(prog(u, 0.25, 0.9));
  mesaTopo(st, t, lerp(1.0, 1.2, u), 540, lerp(960, 1150, k), c => { docsMesa(t, k)(c); maoGrande(c, lerp(380, 260, k), lerp(1200, 1750, k), 1.1, 0.3); }, { escuro: 0.4, raio: 1000 });
}, 'foto');
shot(I(72), (st, t, u, a, b) => mesaTopo(st, t, lerp(1.15, 1.35, u), 540, lerp(600, 800, u), c => contrato(c, 540, 1000, 1.0, {}), { escuro: 0.4, raio: 1000 }), 'foto');
shot(I(73), (st, t, u, a, b) => mesaTopo(st, t, lerp(1.35, 1.6, u), lerp(540, 520, u), lerp(800, 1020, easeInOut(u)), c => contrato(c, 540, 1000, 1.0, {}), { escuro: 0.45, raio: 900 }), 'foto');
shot(I(74), (st, t, u, a, b) => {   // a cláusula marcada; o medo vira incredulidade
  if (u < 0.68) { const d = prog(t, a + 0.2, a + (b - a) * 0.66); mesaTopo(st, t, lerp(1.65, 1.8, u), 520, lerp(980, 1060, d), c => contrato(c, 540, 1000, 1.0, { destaque: d }), { escuro: 0.4, raio: 1000, foco: { x: lerp(260, 820, (d * 4) % 1), y: lerp(780, 1250, d) } }); return; }
  const v = prog(u, 0.68, 1);
  rostoSala(st, t, Q => { if (v < 0.4) { medo(Q, 1); Q.olhar = [0, 0.7]; } else { Q.exp = 'choque'; Q.boca = 'o'; Q.olhar = [0, 0]; Q.headTilt = Math.sin(t * 2.2) * 0.06; Q.olhoTam = 1.2; Q.suor = 0.7; } }, { z: 2.5 });
}, 'sala');
const fotoRecente = (t, w = 520, h = 400) => c => fotoFunc(c, 0, 0, w, h, cc => {
  vgrad(cc, -w / 2, -h / 2, w, h, [[0, '#1a2040'], [1, '#2a2a3a']]);
  cc.save(); cc.scale(w / 1300, w / 1300); cc.translate(-500, -760);
  for (let k = 0; k < 6; k++) rrect(cc, -500 + k * 20, 1300 - k * 40, 2000 - k * 40, 40, 2, mix('#a89a88', '#6a5e52', k / 6), { lw: 4 });
  rrect(cc, -400, 300, 1800, 800, 0, '#c8b898', { lw: 6 }); for (let i = 0; i < 6; i++) rrect(cc, -300 + i * 340, 380, 90, 720, 4, '#e0d4bc', { lw: 5 });
  rrect(cc, 380, 680, 240, 420, 120, '#3a2418', { lw: 6 }); cc.save(); cc.globalCompositeOperation = 'screen'; glow(cc, 500, 900, 360, '#ffcc70', 0.6); cc.restore(); rrect(cc, 400, 710, 200, 390, 100, '#f8d890', { lw: 4 });
  base(N, 500, 1180, t, 4); N.s = 0.62; N.walk = 1.1; N.semSombraProj = true; N.maoD = c4 => mochila(c4, 0, 40, 0.6); N.ik(1, 70, -90); N.draw(cc, t); costasSeg(cc, N);
  cc.restore();
}, { sepia: 0, fundo: 1 });
shot(I(75), (st, t, u, a, b) => mesaTopo(st, t, lerp(1.3, 1.5, u), 540, lerp(1050, 1500, easeInOut(u)), c => { contrato(c, 540, 1000, 1.0, { destaque: 1 }); c.save(); c.translate(540, 1620); c.rotate(-0.04); fotoRecente(t)(c); c.restore(); line(c, [[400, 1360], [400, 1460]], '#9aa0a8', 10); }, { escuro: 0.4, raio: 1000 }), 'foto');
shot(I(76), (st, t, u, a, b) => mesaTopo(st, t, lerp(2.0, 2.5, u), 540, 1620, c => { contrato(c, 540, 1000, 1.0, { destaque: 1 }); c.save(); c.translate(540, 1620); c.rotate(-0.04); fotoRecente(t)(c); c.restore(); }, { escuro: 0.35, raio: 1000 }), 'foto');
shot(I(77), (st, t, u, a, b) => { mesaTopo(st, t, lerp(4.5, 5.2, u), 540 - 8, 1620 + 8, c => { contrato(c, 540, 1000, 1.0, { destaque: 1 }); c.save(); c.translate(540, 1620); c.rotate(-0.04); fotoRecente(t)(c); c.restore(); }, { escuro: 0.3, raio: 1000 }); st.overlay('#fff', win(u, 0, 0.02, 0.05, 0.2) * 0.3); }, 'foto');

// ============ CENA 8 — O NOVO SEGURANÇA ============
const recepN = (t, { levanta = 0, olha = 0 } = {}) => c => { balcao(c, 640, 1700, 1000); base(N, 640, 1860, t, 5); N.semSombraProj = true; N.olhar = [0, lerp(0.9, 0, olha)]; N.headTilt = (1 - levanta) * 0.22; N.headY = (1 - levanta) * 14; N.boca = 'reta'; N.exp = 'normal'; N.piscar = 0; N.ik(1, 80, -110, false); N.maoD = cc => mochila(cc, 0, 120, 0.75); N.draw(c, t); };
function telaRecep(st, t, z, cx, cy, o = {}, glitch = 0) { cam(st, cx, cy, z, 0, respira(t, 0.04)); st.mundo(c => cctv(c, 0, 0, W, H, t, cc => { cc.save(); cc.translate(540, 960); cc.scale(0.62, 0.62); cc.translate(-640, -1250); recepcaoFundo(cc, t, { noite: 0.85 }); recepN(t, o)(cc); cc.restore(); }, { ruido: 0.13, glitch })); }
shot(I(78), (st, t, u, a, b) => salaCostas(st, t, { zoomIn: easeInOut(sstep(0.15, 1, u)) * 0.92, alvo: 0, levanta: sstep(0, 0.2, u), telas: telasVazias(t, { recep: recepN(t) }) }), 'sala');
shot(I(79), (st, t, u, a, b) => telaRecep(st, t, lerp(1.25, 1.6, u), 540, lerp(1000, 1080, u)), 'sala');
shot(I(80), (st, t, u, a, b) => { const k = easeInOut(prog(u, 0.15, 0.8)); const fy = 960 + (1860 - 300 * 1.02 - 1250) * 0.62; telaRecep(st, t, lerp(1.6, 3.0, easeInOut(u)), 540, lerp(1080, fy, u), { levanta: k, olha: k }); }, 'sala');
shot(I(81), (st, t, u, a, b) => {   // era exatamente igual a ele — impacto; ele recua
  if (u < 0.55) { const fy = 960 + (1860 - 300 * 1.02 - 1250) * 0.62; telaRecep(st, t, lerp(4.6, 5.2, u), 540, fy + 6, { levanta: 1, olha: 1 }, win(u, 0, 0.02, 0.06, 0.12)); st.overlay('#fff', win(u, 0, 0.01, 0.03, 0.12) * 0.45); return; }
  const v = easeOut(prog(u, 0.55, 1));
  base(P, 540, 1730, t, 1); P.s = lerp(1.02, 0.9, v); P.y = 1730 - v * 30; P.walk = v < 0.95 ? t * 3 : null; P.lean = -0.1; P.exp = 'choque'; P.boca = 'o'; P.olhoTam = 1.45; P.piscar = 0; P.ik(-1, -120, -250, true); P.ik(1, 120, -240, true); P.frente = [true, true];
  cam(st, 540, 1330, 1.5, 0, shake(t, impulse(t, a + (b - a) * 0.55, 0.5, 0.4)));
  salaSeguranca(st, t, { telas: telasVazias(t, { recep: recepN(t, { levanta: 1, olha: 1 }) }), escuro: 0.55, hora: [HORA[0], HORA[1] + 8, 0], desf: 2, extra: c => { P.draw(c, t); radioPeito(c, P, t); } });
}, 'sala');
shot(I(82), (st, t, u, a, b) => { closeRadioPeito(st, t, u, { led: 0.5 + 0.5 * Math.sin(t * 30), ondas: 0.9, glitch: 1 }); flick(st, t, 0.5, 7, 2.5); }, 'sala');
shot(I(83), (st, t, u, a, b) => {   // "Funcionário substituto localizado." — todas as telas mostram o novo segurança
  salaCostas(st, t, { zoomIn: lerp(0.1, 0.25, u), telas: telasVazias(t, { todasN: sstep(0.05, 0.9, u) }) });
  flick(st, t, 0.45, 8, 2.5);
}, 'sala');
shot(I(84), (st, t, u, a, b) => rostoSala(st, t, Q => {   // a própria voz saindo do aparelho
  medo(Q, 1); Q.olhoTam = 1.5; Q.piscar = 0; Q.olhar = [-0.6, 0.6]; Q.boca = 'reta'; Q.mareja = 0.6;
}, { z: lerp(2.2, 2.7, u), escuro: 0.7, led: 1, apagadas: 0.3 }), 'radio');
shot(I(85), (st, t, u, a, b) => {   // "Agora você pode ir embora."
  if (u < 0.55) { closeRadioPeito(st, t, u * 1.6, { led: ledVoz(t, 85), ondas: 0.8, glitch: 0.6, z: 1.2 }); flick(st, t, 0.5, 8, 3); return; }
  rostoSala(st, t, Q => { medo(Q, 1); Q.olhoTam = 1.55; Q.piscar = 0; Q.olhar = [0, 0]; Q.boca = 'reta'; Q.mareja = 0.7; Q.tremor = 0.6; }, { z: 3.0, escuro: 0.8, led: 1, apagadas: 0.5 });
  flick(st, t, 0.55, 8, 3);
}, 'radio');

// ============ CENA 9 — O GANCHO ============
shot(I(86), (st, t, u, a, b) => {   // a câmera da recepção apaga
  const off = sstep(0.35, 0.6, u), fy = 960 + (1860 - 300 * 1.02 - 1250) * 0.62;
  telaRecep(st, t, lerp(2.2, 2.0, u), 540, lerp(fy, 960, u), { levanta: 1, olha: 1 }, off > 0 && off < 1 ? 1 : 0);
  st.camada(0, c => { if (off <= 0) return; const hh = H * Math.max(0.004, 1 - off); c.fillStyle = '#000'; c.fillRect(0, 0, W, (H - hh) / 2); c.fillRect(0, (H + hh) / 2, W, (H - hh) / 2); if (off < 1) { c.fillStyle = 'rgba(230,255,240,0.8)'; c.fillRect(0, H / 2 - 3, W, 6); } else { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); } });
}, 'sala');
const abreSala17 = (t) => easeInOut(prog(t, I(87) + 0.3, I(88) + 1.5)) * 0.42;
function portaFinal(st, t, z, cy) {
  cam(st, 540, cy, z, 0, respira(t, 0.15));
  st.camada(0.86, c => { vgrad(c, -1500, -600, 3600, 2400, [[0, '#0c0a0a'], [1, '#050404']]); for (let i = -2; i < 4; i++) { rrect(c, i * 760 - 50, -500, 100, 2300, 0, '#120e0e', { stroke: null }); } });
  st.mundo(c => { chaoMarmore(c, t, { noite: 1, cor: '#6a6058' }); portaSala17(c, 540, CHAO, 1.0, t, { abre: abreSala17(t), breu: 1, placa: true }); });
  escuridao(st, 0.72, [{ ...telaDeObj(st, 540, 1250), raio: 900, forca: 0.8 }]);
}
shot(I(87), (st, t, u, a, b) => {   // a porta da Sala 17 começa a abrir sozinha
  if (u < 0.5) { portaFinal(st, t, lerp(0.7, 1.0, easeInOut(u * 2)), lerp(1250, 1200, u)); return; }
  if (u < 0.72) {   // o rosto iluminado só pela luz do rádio
    base(P, 540, 1730, t, 1); medo(P, 1); P.olhoTam = 1.5; P.piscar = 0; P.mareja = 0.7; P.ik(1, 40, -250, true); P.frente = [false, true]; P.maoD = c => radioObj(c, 0, 40, 0.5, t, { led: 1 });
    const [hx, hy] = P.cabeca(); cam(st, hx, hy + 90, 2.4, 0, respira(t, 0.1));
    st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#040406'], [1, '#020203']]); P.draw(c, t); const [mx, my] = P.mao(1); c.save(); c.globalCompositeOperation = 'screen'; glow(c, mx, my - 30, 380, '#ff3040', 0.45); glow(c, mx, my - 30, 260, '#8af0a0', 0.3); c.restore(); });
    escuridao(st, 0.8, [{ ...telaDeObj(st, ...P.mao(1)), raio: 650, forca: 1 }]);
    return;
  }
  portaFinal(st, t, lerp(1.15, 1.3, prog(u, 0.72, 1)), 1180);
}, 'escuro');
// tela final: a porta aberta, só escuridão; as duas opções
shot(I(88), (st, t, u, a, b) => {
  portaFinal(st, t, lerp(1.3, 1.45, prog(t, a, DUR)), 1180);
  const c = st.c; st.overlay('#000', 0.25 + sstep(I(89) - 0.4, I(89) + 0.4, t) * 0.4);
  const o1 = easeBack(prog(t, I(89) - 0.1, I(89) + 0.3)), o2 = easeBack(prog(t, I(90) - 0.1, I(90) + 0.3)), fim = sstep(I(91), I(91) + 0.4, t);
  for (const [k, y, n, a1, a2, cor] of [[o1, 700, '1', 'IR EMBORA', 'O NOVO SEGURANÇA ASSUME', '#e8b040'], [o2, 1040, '2', 'DESTRUIR', 'A SALA 17', '#e05050']]) {
    if (k <= 0.01) continue;
    c.save(); c.setTransform(st.scale, 0, 0, st.scale, 0, 0); c.globalAlpha = clamp(k); c.translate(W / 2, y); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
    rrect(c, -470, -120, 940, 240, 24, 'rgba(14,14,20,0.9)', { stroke: cor, lw: 6 });
    circle(c, -360, 0, 76, cor, { lw: 6 }); textoT(c, n, -360, 6, { size: 104, cor: '#111', peso: 900 });
    textoT(c, a1, -250, -36, { size: 62, alinhar: 'left', peso: 900 }); textoT(c, a2, -250, 42, { size: n === '1' ? 42 : 54, alinhar: 'left', peso: 900, cor });
    c.restore();
  }
  if (fim > 0) { c.save(); c.setTransform(st.scale, 0, 0, st.scale, 0, 0); c.globalAlpha = fim; textoT(c, 'COMENTE 1 OU 2', W / 2, 1420, { size: 84, peso: 900, contorno: '#000', lw: 10 }); c.restore(); }
}, 'escuro');

SH.sort((p, q) => p.a - q.a);
// ---------- luz por plano ----------
const LUZES = {
  sala: { dir: 1, sombra: 0.55, tinta: '#2a4a6a', tintaA: 0.25, aro: 'rgba(140,220,200,0.95)', aroA: 0.85, topo: 0.0, proj: { a: 0.2, dx: 0.4, comp: 0.3, blur: 10 } },
  corr: { dir: 1, sombra: 0.5, tinta: '#3a4a7a', tintaA: 0.22, aro: 'rgba(150,190,255,0.9)', aroA: 0.75, topo: 0.04, proj: { a: 0.4, dx: 0.6, comp: 0.3, blur: 10 } },
  arq: { dir: -1, sombra: 0.5, tinta: '#3a5a50', tintaA: 0.2, aro: 'rgba(200,245,230,0.9)', aroA: 0.6, topo: 0.14, proj: { a: 0.32, dx: 0.3, comp: 0.25, blur: 10 } },
  escuro: { dir: 1, sombra: 0.62, tinta: '#1a2a4a', tintaA: 0.32, aro: 'rgba(150,190,255,0.9)', aroA: 0.8, topo: 0, proj: { a: 0.18, dx: 0.5, comp: 0.3, blur: 12 } },
  radio: { dir: -1, sombra: 0.6, tinta: '#4a1a1a', tintaA: 0.22, aro: 'rgba(255,140,140,0.9)', aroA: 0.8, topo: 0, proj: { a: 0.1, dx: 0.4, comp: 0.3, blur: 10 } },
  sepia: { dir: 1, sombra: 0.4, tinta: '#5a3a1a', tintaA: 0.25, aro: 'rgba(255,220,160,0.9)', aroA: 0.6, topo: 0.05, proj: { a: 0.3, dx: 0.5, comp: 0.3, blur: 10 } },
  foto: { dir: -1, sombra: 0.22, tinta: '#000', tintaA: 0, aro: 'rgba(0,0,0,0)', aroA: 0, topo: 0.08, proj: { a: 0, dx: 0.4, comp: 0.3, blur: 8 } },
};
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.lz || 'arq']);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
export const FINAL = I(88);
const lim = [0, I(4) - 0.4, I(19) - 0.4, I(25) - 0.4, I(36) - 0.4, I(52) - 0.4, I(67) - 0.4, I(78) - 0.4, I(86) - 0.4, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
