// O SEGURANÇA DO MUSEU — suspense (~6,5 min). Planos sincronizados fala a fala com tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, shake, impulse, mix, rng } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, limb, glow, vgrad, poly, shape } from '../../../motor/desenho.js';
import { telaDe, textoT, relogio, radioObj, lanternaObj, crachaObj, chavesObj, caneca, folhaRegras, estatua, sarcofago, armadura, quadro, busto, dinossauro, cameraSeg, pegadas, portaSala17, galeriaFundo, chaoMarmore, galeria, fachada, salaSeguranca, mesaSeg, teclado, cctv, escuridao, fotoAntiga, recorteJornal, anotacao, SALA, CHAO } from '../../../cenarios/museu.js';
import { seguranca, costasSeg, diretor, meninaBranca } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L['n' + n].inicio, E = n => L['n' + n].fim;
function pal(n, i0) { const f = L['n' + n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const P = seguranca(), G = diretor(), M = meninaBranca(), D = seguranca();
const TODOS = [P, G, M, D];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Q.d = { ...d0 }; Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; Q.walk = null; Q.semCracha = false; Q.mareja = 0; Q.suor = 0; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = Math.sin(t * 1.6 + o) * 2.5; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
const respira = (t, k = 1) => [Math.sin(t * 1.3) * 6 * k, Math.cos(t * 0.9) * 5 * k];   // câmera na mão
function medo(Q, k = 1) { Q.exp = 'medo'; Q.boca = 'tremendo'; Q.olhoTam = 1 + 0.3 * k; Q.suor = k; }
function comLanterna(Q, side = 1, ang = 0) { Q.ik(side, side * 120, -200, false); Q.frente = side > 0 ? [Q.frente[0], true] : [true, Q.frente[1]]; const it = (c) => lanternaObj(c, 0, -10, 0.55, -Math.PI / 2 + side * (Math.PI / 2 + ang), 1); if (side > 0) Q.maoD = it; else Q.maoE = it; }
function fachoDe(st, Q, side, ang, alc = 1000, ab = 0.36, forca = 1) { const [mx, my] = Q.mao(side); const [sx, sy] = telaDe(st, mx, my); return { x: sx, y: sy, ang, alc, abertura: ab, forca }; }
// mão grande para os planos de detalhe
function maoGrande(c, x, y, s = 1, rot = 0, manga = '#1e2a48') { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); limb(c, [[0, 300], [0, 60]], 74, manga); rrect(c, -46, 40, 92, 30, 10, mix(manga, '#000', 0.2), { lw: 5 }); ellipse(c, 0, 0, 56, 60, '#fbf7ef', { lw: 6 }); ellipse(c, -54, 6, 18, 34, '#fbf7ef', { lw: 5 }, -0.5); for (let k = 0; k < 4; k++) ellipse(c, -30 + k * 20, -56, 12, 22, '#fbf7ef', { lw: 4 }); c.restore(); }
// close de relógio de parede
function planoRelogio(st, t, a, b, h, m, s0, { noite = 1, vermelho = 0 } = {}) {
  const u = prog(t, a, b), sec = s0 + Math.floor((t - a)), tick = (t - a) % 1 < 0.12;
  cam(st, 540, 900, lerp(1.0, 1.18, u));
  st.mundo(c => { vgrad(c, -500, -300, 2100, 2600, [[0, mix('#3a3040', '#0a0c14', noite)], [1, mix('#2a2430', '#06080c', noite)]]); for (let y = -300; y < 2300; y += 140) line(c, [[-500, y], [1600, y]], 'rgba(0,0,0,0.2)', 3);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 900, 700, vermelho ? '#ff3040' : '#8aa8d8', 0.25 + vermelho * 0.2); c.restore();
    relogio(c, 540, 900 + (tick ? 2 : 0), 330, h, m, sec % 60, { luz: 1 }); });
}
// câmera de segurança em tela cheia mostrando uma galeria
function vista(c, t, tipo, cx, cy, z, { noite = 1, extra = null, x = 0, y = 0, w = W, h = H } = {}) { c.save(); c.translate(x + w / 2, y + h / 2); c.scale(z * w / W, z * w / W); c.translate(-cx, -cy); galeriaFundo(c, t, tipo, { noite }); chaoMarmore(c, t, { noite, cor: tipo === 'sala17' ? '#6a6058' : '#d8d0c0' }); extra?.(c); c.restore(); }
function cctvTela(st, t, tipo, cx, cy, z, o = {}) { st.camada(0, c => cctv(c, 0, 0, W, H, t, cc => vista(cc, t, tipo, cx, cy, z, o), { ruido: o.ruido ?? 0.12, glitch: o.glitch ?? 0 })); }
// imagens dos 9 monitores
function telasPadrao(t, { estatuaVira = -1, menina = 0, sala17 = 0, fig = null } = {}) {
  return (c, i, x, y, w, h) => {
    const tipos = ['saguao', 'egito', 'principal', 'pinturas', 'sala17', 'armaduras', 'dino', 'esculturas', 'principal'];
    const tp = tipos[i];
    cctv(c, x, y, w, h, t + i, cc => vista(cc, t, tp, i === 1 ? 0 : 400 + i * 50, 1200, 0.5, { x, y, w, h, noite: 0.9, extra: c2 => {
      if (i === 1) estatua(c2, 0, CHAO - 10, 1.0, { vira: estatuaVira });
      if (i === 2 && menina > 0) { base(M, lerp(-200, 1400, menina), 1730, t, 7); M.walk = t * 3; M.olhar = [0, 0]; M.boca = 'reta'; M.draw(c2, t); }
      if (i === 4 && fig) fig(c2);
    } }), { ruido: 0.1, rec: i % 3 === 0 });
  };
}
// fala tremendo: sem diálogos audíveis; só a boca mexendo
const tremeFala = (Q, t) => { Q.boca = Math.sin(t * 18) > 0 ? 'aberta' : 'meia'; };

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn) => SH.push({ a, fn });

// ============ CENA 1 — A CONTRATAÇÃO ============
shot(0, (st, t, u, a, b) => {   // sobrevoo da fachada ao anoitecer
  const k = easeInOut(prog(t, 0, b));
  cam(st, lerp(560, 500, k), lerp(-500, 1180, k), lerp(0.42, 0.9, k));
  const px = lerp(1500, 520, prog(t, 1.5, b)), py = lerp(1560, 1250, prog(t, 3.0, b));
  base(P, px, py, t, 1); P.s = 0.42; P.walk = t * 6;
  fachada(st, t, { extra: c => P.draw(c, t) });
});
shot(I(2) - 0.2, (st, t, u, a, b) => {   // ele olha o prédio gigante, impressionado
  base(P, 540, 1730, t, 1); P.olhar = [0.1, -1]; P.olhoTam = 1.15; P.boca = 'o'; P.headTilt = Math.sin(t) * 0.03;
  P.ik(1, 60, -230, true); P.frente = [false, true]; P.maoD = (c) => { c.save(); c.rotate(-0.2); rrect(c, -40, -110, 80, 100, 3, '#f6f2e6', { lw: 4 }); for (let k = 0; k < 4; k++) line(c, [[-28, -90 + k * 18], [28, -90 + k * 18]], 'rgba(40,40,60,0.4)', 4); c.restore(); };
  if (u > 0.55) { P.boca = 'sorriso'; P.olhar = [0, 0.3]; }
  cam(st, 540, lerp(1250, 1330, u), lerp(1.55, 1.75, u), 0, respira(t, 0.15));
  st.camada(0.2, c => { vgrad(c, -1500, -1500, 4000, 4000, [[0, '#2a2a5a'], [0.6, '#c86a5a'], [1, '#f8b070']]); });
  st.camada(0.6, c => { c.save(); c.filter = 'blur(6px)'; for (let i = 0; i < 6; i++) { rrect(c, -500 + i * 380, -300, 110, 2200, 4, '#e8dcc4', { lw: 5 }); } rrect(c, -800, -500, 3000, 300, 0, '#d8c8a8', { lw: 5 }); c.restore(); });
  st.mundo(c => { vgrad(c, -1500, CHAO, 4000, 900, [[0, '#b8a890'], [1, '#6a5a50']]); P.draw(c, t); });
});
shot(I(3) - 0.2, (st, t, u, a, b) => {   // saguão: ele entra; o diretor espera
  const x = lerp(-250, 380, easeOut(prog(t, a, a + 3.2)));
  base(P, x, 1730, t, 1); if (t < a + 3.2) P.walk = t * 6; P.olhar = [Math.sin(t * 0.8) * 0.8, -0.6]; P.boca = 'o';
  base(G, 900, 1730, t, 4); G.ik(-1, -30, -130); G.ik(1, 30, -130); G.olhar = [-0.8, 0]; G.boca = 'reta';
  cam(st, lerp(300, 640, u), 1300, lerp(0.9, 1.1, u));
  galeria(st, t, 'saguao', { extra: c => { P.draw(c, t); G.draw(c, t); } });
});
shot(I(4), (st, t, u, a, b) => {   // "Mas existe um detalhe": close no diretor, a luz pisca
  base(G, 540, 1730, t, 4); G.olhar = [0, 0]; G.boca = 'reta'; G.exp = 'raiva'; G.aperta = 0.35 * u;
  const [hx, hy] = G.cabeca(); cam(st, hx, hy + 60, lerp(2.4, 2.8, u));
  galeria(st, t, 'saguao', { noite: 0.4, extra: c => G.draw(c, t) });
  st.overlay('#000', (Math.sin(t * 40) > 0.6 && u > 0.3 && u < 0.6) ? 0.45 : 0);
});
shot(I(5), (st, t, u, a, b) => {   // entrega da folha de regras
  if (u < 0.6) {
    base(G, 680, 1730, t, 4); G.flip = -1; const k = easeInOut(prog(u, 0.1, 0.45));
    G.ik(-1, lerp(-50, -150, k), lerp(-120, -210, k), false); G.maoE = (c) => folhaRegras(c, 0, -60, 0.18, t, {});
    G.olhar = [-0.6, 0.2]; G.boca = 'reta';
    base(P, 400, 1730, t, 1); P.olhar = [0.8, 0.3]; P.boca = 'sorriso'; P.ik(1, lerp(60, 130, k), lerp(-100, -200, k), false);
    cam(st, 540, 1350, lerp(1.45, 1.65, u));
    galeria(st, t, 'saguao', { extra: c => { P.draw(c, t); G.draw(c, t); } });
  } else {
    cam(st, 540, 960, 1);
    st.mundo(c => { vgrad(c, 0, 0, W, H, [[0, '#2a2420'], [1, '#14100c']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 900, 800, '#ffd890', 0.35); c.restore();
      const k = easeOut(prog(u, 0.6, 0.85)); folhaRegras(c, 540, lerp(1300, 920, k), 1.5, t, { rot: lerp(0.2, -0.03, k) }); maoGrande(c, 300, lerp(1700, 1300, k), 1.2, 0.4); maoGrande(c, 800, lerp(1750, 1330, k), 1.2, -0.4); });
  }
});
// as três regras: a folha com a regra destacada e, logo depois, a "visão"
function planoRegra(i, visao) { return (st, t, u, a, b) => {
  if (t < a + 1.3) { cam(st, 540, 960, lerp(1.25, 1.45, prog(t, a, a + 1.3))); st.mundo(c => { vgrad(c, 0, 0, W, H, [[0, '#2a2420'], [1, '#14100c']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 900, 800, '#ffd890', 0.35); c.restore(); folhaRegras(c, 540, 960 + (1 - i) * 180 * 1.5, 1.5, t, { destaque: i, rot: -0.03 }); }); return; }
  visao(st, t, prog(t, a + 1.3, b), a + 1.3, b);
  st.overlay('#0a1a3a', 0.18); st.overlay('#fff', win(t, a + 1.25, a + 1.3, a + 1.3, a + 1.5) * 0.7);
}; }
shot(I(6) - 0.1, planoRegra(0, (st, t, u) => {   // ala egípcia à meia-noite: a tampa do sarcófago se mexe
  cam(st, 300, 1250, lerp(1.1, 1.4, u), 0.03);
  galeria(st, t, 'egito', { noite: 0.9, extraFundo: c => relogio(c, 380, 160, 90, 12, 0, 0), extra: c => {} });
  st.mundo(c => sarcofago(c, 0, CHAO - 10, 1.05, 0.25 * sstep(0.3, 0.9, u)));
  escuridao(st, 0.75, [{ x: 520, y: 760, raio: 700, forca: 0.9 }]);
}));
shot(I(7) - 0.1, planoRegra(1, (st, t, u) => {   // chamando seu nome numa exposição escura
  base(P, 540, 1730, t, 1); P.semCracha = true; P.headTilt = Math.sin(u * 6) * 0.1;
  cam(st, 540, 1300, lerp(1.2, 1.45, u));
  galeria(st, t, 'pinturas', { noite: 0.95, extra: c => { P.draw(c, t); costasSeg(c, P); for (let k = 0; k < 4; k++) { const v = (t * 0.7 + k / 4) % 1; c.save(); c.globalAlpha = (1 - v) * 0.6; c.strokeStyle = '#b8d0ff'; c.lineWidth = 6; c.beginPath(); c.arc(1300, 1100, 80 + v * 600, Math.PI * 0.75, Math.PI * 1.25); c.stroke(); c.restore(); } } });
  escuridao(st, 0.8, [{ ...telaDeObj(st, 540, 1300), raio: 650, forca: 0.8 }]);
}));
function telaDeObj(st, x, y) { const [sx, sy] = telaDe(st, x, y); return { x: sx, y: sy }; }
shot(I(8) - 0.1, planoRegra(2, (st, t, u) => {   // a estátua fora do lugar; a mão hesita e recua
  cam(st, 540, 1250, lerp(1.15, 1.35, u), -0.04);
  galeria(st, t, 'egito', { noite: 0.85, extra: c => { rrect(c, -260, CHAO - 120, 240, 110, 6, '#9a8a6a', { lw: 5 }); estatua(c, 620, CHAO + 60, 0.95, { vira: 0.3 }); } });
  st.camada(0, c => { const k = win(u, 0.15, 0.5, 0.65, 0.95); maoGrande(c, lerp(1300, 860, k), 1350, 1.3, -0.9, '#1e2a48'); });
  escuridao(st, 0.7, [{ x: 620, y: 1000, raio: 800, forca: 0.9 }]);
}));
shot(I(9), (st, t, u, a, b) => {   // ele acha ridículo: ri, dobra a folha; o diretor não ri
  base(P, 420, 1730, t, 1); base(G, 760, 1730, t, 4); G.flip = -1; G.olhar = [-0.7, 0]; G.boca = 'reta'; G.exp = 'raiva'; G.aperta = 0.3;
  if (t < I(10)) { P.exp = 'feliz'; P.boca = 'aberta'; P.jump = Math.abs(Math.sin(t * 10)) * 6; P.ik(1, 70, -230, true); P.frente = [false, true]; P.maoD = (c) => folhaRegras(c, 0, -60, 0.16, t, {}); P.lean = Math.sin(t * 9) * 0.03; }
  else { P.boca = 'lado'; P.olhar = [-0.8, -0.3]; P.ik(-1, -150, -250, false); P.ik(1, 40, -150); }
  cam(st, t < I(10) ? 560 : lerp(560, 200, easeInOut(prog(t, I(10), I(11)))), 1330, t < I(10) ? 1.5 : 1.3);
  galeria(st, t, 'saguao', { extra: c => { busto(c, -40, CHAO - 10, 1.0); P.draw(c, t); G.draw(c, t); } });
});
shot(I(11), (st, t, u, a, b) => {   // "Pelo menos era isso que você pensava": o diretor na sombra; os olhos da estátua brilham ao fundo
  base(G, 540, 1730, t, 4); G.olhar = [0, 0]; G.boca = 'reta'; G.exp = 'normal'; G.palp = 0.3;
  const [hx, hy] = G.cabeca(); cam(st, hx - 80, hy + 40, lerp(2.0, 2.6, easeInOut(u)));
  galeria(st, t, 'egito', { noite: 0.6, extraFundo: c => estatua(c, 140, CHAO - 10, 1.1, { vira: 0, brilhoOlho: sstep(0.5, 0.9, u) }), extra: c => G.draw(c, t) });
  escuridao(st, 0.6, [{ x: 640, y: 900, raio: 700 }]);
});

// ============ CENA 2 — O PRIMEIRO TURNO ============
shot(I(12) - 0.4, (st, t, u, a, b) => {   // relógio: 11 da noite; o diretor vai embora
  if (u < 0.45) { planoRelogio(st, t, a, a + (b - a) * 0.45, 23, 0, 0, { noite: 0.5 }); return; }
  base(G, lerp(700, 1500, prog(u, 0.5, 1)), 1730, t, 4); G.walk = t * 5; G.flip = 1; G.olhar = [1, 0];
  base(P, 360, 1730, t, 1); P.olhar = [1, 0]; P.boca = 'reta'; P.ik(1, 150, -330, false);
  cam(st, 700, 1350, 1.2);
  galeria(st, t, 'saguao', { noite: 0.35, extra: c => { P.draw(c, t); G.draw(c, t); } });
});
shot(I(13), (st, t, u, a, b) => {   // detalhes: chaves, rádio, lanterna, crachá; a salinha de monitoramento
  const f = Math.min(3, Math.floor(u * 4)), uu = (u * 4) % 1;
  if (f < 3) {
    cam(st, 540, 960, lerp(1.0, 1.15, uu));
    st.mundo(c => { vgrad(c, 0, 0, W, H, [[0, '#3a3430'], [1, '#1a1612']]); for (let k = 0; k < 9; k++) line(c, [[0, 200 + k * 200], [W, 200 + k * 200]], 'rgba(0,0,0,0.2)', 6); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 900, 700, '#ffd890', 0.3); c.restore();
      if (f === 0) { chavesObj(c, 540, lerp(500, 760, easeOut(uu)), 2.6, t); maoGrande(c, 540, lerp(500, 760, easeOut(uu)) - 120, 1.3, Math.PI); }
      else if (f === 1) { radioObj(c, 540, 1150, 3.2, t, { led: uu > 0.4 ? 1 : 0 }); }
      else { lanternaObj(c, 260, 980, 3.4, -0.1, uu > 0.35); crachaObj(c, 820, 1380, 1.3, 0.15); if (uu > 0.35) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 800, 940, 500, '#fff2c8', 0.6); c.restore(); } } });
    return;
  }
  base(P, lerp(1500, 900, easeOut(uu)), 1730, t, 1); P.walk = t * 5; P.olhar = [-1, 0]; P.boca = 'reta';
  cam(st, 620, 1250, lerp(0.85, 0.95, uu));
  salaSeguranca(st, t, { telas: telasPadrao(t), hora: [23, 4, 0], extra: c => { P.draw(c, t); mesaSeg(c, 540, 1560, 1500); teclado(c, 540, 1560); caneca(c, 200, 1560, 0.8, t, 0); radioObj(c, 860, 1560, 0.9, t); } });
});
// O museu é gigantesco: travellings pelas alas
const S13 = { pint: pal(14, 7) - 0.2, arm: pal(14, 9) - 0.1, dino: pal(14, 11) - 0.1, egito: pal(14, 16) - 0.1 };
shot(I(14), (st, t, u, a, b) => {
  const seg = t < S13.pint ? 0 : t < S13.arm ? 1 : t < S13.dino ? 2 : t < S13.egito ? 3 : 4;
  const t0 = [a, S13.pint, S13.arm, S13.dino, S13.egito][seg], t1 = [S13.pint, S13.arm, S13.dino, S13.egito, b][seg], k = prog(t, t0, t1);
  const tipo = ['saguao', 'pinturas', 'armaduras', 'dino', 'egito'][seg];
  const zoom = [0.48, 1.0, 1.05, 0.62, 0.95][seg], cx = lerp([-400, -600, 600, -200, 900][seg], [900, 700, -500, 800, -300][seg], easeInOut(k));
  base(P, cx + (seg % 2 ? 60 : -60), 1730, t, 1); P.walk = t * 5; P.flip = seg % 2 ? -1 : 1; P.olhar = [0, -0.6];
  cam(st, cx, [1100, 1300, 1300, 1000, 1300][seg], zoom);
  galeria(st, t, tipo, { noite: 0.15, extra: c => P.draw(c, t) });
});
shot(I(15), (st, t, u, a, b) => {   // tudo parece normal: ronda, olha o relógio de pulso
  const x = lerp(-200, 900, u); base(P, x, 1730, t, 1); P.walk = t * 5;
  if (u > 0.5 && u < 0.85) { P.walk = null; P.ik(-1, -20, -250, true); P.frente = [true, false]; P.olhar = [-0.5, 0.8]; P.boca = 'reta'; }
  cam(st, x + 80, 1330, 1.35, 0, respira(t, 0.2));
  galeria(st, t, 'principal', { noite: 0.2, extra: c => P.draw(c, t) });
});
shot(I(16), (st, t, u, a, b) => {   // verifica as portas e olha as câmeras
  base(P, 480, 1730, t, 1);
  if (u < 0.55) { P.ik(1, 170, -150, false); P.olhar = [1, 0.3]; P.tremor = Math.sin(t * 30) > 0 ? 0.3 : 0; P.rostoX = 10; }
  else if (u < 0.8) { P.olhar = [0.6, -1]; P.boca = 'reta'; }
  if (u > 0.8) { st.camada(0, c => cctv(c, 0, 0, W, H, t, cc => vista(cc, t, 'principal', 480, 1300, 0.75, { noite: 0.3, extra: c2 => P.draw(c2, t) }))); return; }
  cam(st, 600, 1320, 1.5);
  galeria(st, t, 'principal', { noite: 0.25, extraFundo: c => { rrect(c, 720, 840, 380, 860, 6, '#4a3020', { lw: 5 }); circle(c, 760, 1300, 14, '#c8a84a', { lw: 3 }); cameraSeg(c, 300, 200, 1.4, 0.4); }, extra: c => P.draw(c, t) });
});
shot(I(17), (st, t, u, a, b) => {   // meia-noite: as luzes se apagam em sequência
  if (u < 0.3) { planoRelogio(st, t, a, a + (b - a) * 0.3, 0, 0, 0, { noite: 0.7 }); return; }
  const k = prog(u, 0.35, 0.95);
  base(P, 540, 1730, t, 1); P.olhar = [0, -0.8]; P.boca = 'o'; P.olhoTam = 1.15;
  cam(st, 540, 1250, lerp(0.7, 0.9, k));
  galeria(st, t, 'principal', { noite: 0.2 + 0.7 * k, extra: c => P.draw(c, t) });
  // painéis de luz apagando do fundo para a frente
  for (let i = 0; i < 4; i++) st.overlay('#000', 0);
  escuridao(st, 0.9 * sstep(0.35, 0.9, u), [{ x: 540, y: 1300, raio: lerp(1400, 500, k), forca: 0.9 }]);
});
shot(I(18), (st, t, u, a, b) => {   // pausa na sala de segurança: senta e serve café
  base(P, 540, 1730, t, 1); P.y = 1700; P.pernas = [-1, 1].map(sd => ({ p: [sd * 70, 40], j: [sd * 92, -30] })); P.ik(1, 90, -200, true); P.frente = [false, true]; P.maoD = (c) => caneca(c, 0, 20, 0.6, t, 1); P.olhar = [0, 0.5]; P.boca = 'sorriso'; P.exp = 'normal';
  if (u > 0.5) { P.ik(1, 40, -250, true); P.exp = 'fechado'; }
  cam(st, 540, 1350, lerp(1.4, 1.6, u));
  salaSeguranca(st, t, { telas: telasPadrao(t), hora: [0, 10, 0], extra: c => { P.draw(c, t); mesaSeg(c, 540, 1600, 1500); teclado(c, 760, 1600); radioObj(c, 300, 1600, 0.9, t); } });
});

// ============ CENA 3 — A ESTÁTUA ============
function salaDeCostas(st, t, u, { zoomIn = 0, alvo = 1, estatuaVira = -1, menina = 0, apagadas = 0, escuro = 0, fig = null, hora = [0, 30, 0], beber = 0, levanta = 0 } = {}) {
  // câmera atrás do segurança, de frente para a parede de monitores
  const [mx, my] = SALA.mon[alvo];
  base(P, 540, 1900, t, 1); P.semCracha = true; P.s = 1.25; P.y = 1980 - levanta * 120; if (beber) { P.ik(1, 40, -260, true); }
  cam(st, lerp(540, mx + SALA.mw / 2, zoomIn), lerp(900, my + SALA.mh / 2, zoomIn), lerp(0.82, 3.6, easeInOut(zoomIn)));
  salaSeguranca(st, t, { telas: telasPadrao(t, { estatuaVira, menina, fig }), apagadas, escuro, hora, desf: 0.3, extra: c => { mesaSeg(c, 540, 1450, 1600, { escuro }); teclado(c, 540, 1450); radioObj(c, 120, 1450, 0.9, t, { led: 0.3 }); caneca(c, 960, 1450, 0.8, t, 1 - escuro); if (zoomIn < 0.6) { P.draw(c, t); costasSeg(c, P); } } });
}
shot(I(19), (st, t, u, a, b) => {   // tomando café; algo estranho num monitor
  salaDeCostas(st, t, u, { zoomIn: sstep(0.55, 1, u) * 0.75, alvo: 1, estatuaVira: 0, beber: u < 0.4 });
});
shot(I(20), (st, t, u, a, b) => {   // a estátua olha direto para a câmera
  cctvTela(st, t, 'egito', 0, 1100, lerp(0.95, 1.15, u), { extra: c => estatua(c, 0, CHAO - 10, 1.0, { vira: 0 }) });
});
shot(I(21), (st, t, u, a, b) => {   // ele aproxima a imagem
  if (u < 0.45) { base(P, 540, 1730, t, 1); P.olhar = [0, -0.2]; P.boca = 'reta'; P.lean = 0.1; P.aperta = 0.3; P.ik(1, 120, -150, false); const [hx, hy] = P.cabeca(); cam(st, hx, hy + 120, 2.2);
    st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 600, '#7aa8d8', 0.5); c.restore(); P.draw(c, t); }); return; }
  cctvTela(st, t, 'egito', 0, lerp(1100, 1080, u), lerp(1.15, 3.2, easeInOut(prog(u, 0.45, 1))), { extra: c => estatua(c, 0, CHAO - 10, 1.0, { vira: 0 }) });
});
shot(I(22), (st, t, u, a, b) => {   // escultura de mais de três mil anos
  cctvTela(st, t, 'egito', 0, lerp(1080, 1050, u), lerp(3.2, 3.8, u), { extra: c => estatua(c, 0, CHAO - 10, 1.0, { vira: 0 }), glitch: win(u, 0.4, 0.45, 0.5, 0.55) });
});
shot(I(23), (st, t, u, a, b) => {   // lembrança (minutos antes): ele passou pela estátua, que olhava para o lado
  const k = prog(t, a, I(24));
  base(P, lerp(-300, 700, t < I(24) ? k : 1), 1730, t, 1); if (t < I(24)) P.walk = t * 5; P.olhar = [1, 0];
  const close = t > I(24);
  cam(st, close ? 0 : lerp(0, 600, k), close ? 1080 : 1300, close ? lerp(1.9, 2.2, prog(t, I(24), b)) : 1.15);
  galeria(st, t, 'egito', { noite: 0.15, extra: c => { estatua(c, 0, CHAO - 10, 1.0, { vira: -1 }); if (!close) P.draw(c, t); } });
  st.overlay('#d8a860', 0.22); st.vignette(0.5);
});
shot(I(25), (st, t, u, a, b) => {   // antes x agora (tela dividida)
  const d = easeOut(prog(u, 0, 0.3));
  st.camada(0, c => {
    c.save(); c.beginPath(); c.rect(0, 0, W / 2, H); c.clip(); cctv(c, 0, 0, W, H, t, cc => vista(cc, t, 'egito', -260, 1080, 2.0, { noite: 0.6, extra: c2 => estatua(c2, 0, CHAO - 10, 1.0, { vira: -1 }) }), { rec: false }); c.restore();
    c.save(); c.beginPath(); c.rect(W / 2, 0, W / 2, H); c.clip(); c.translate(lerp(W / 2, 0, d), 0); cctv(c, 0, 0, W, H, t, cc => vista(cc, t, 'egito', 260, 1080, 2.0, { noite: 0.9, extra: c2 => estatua(c2, 0, CHAO - 10, 1.0, { vira: 0 }) })); c.restore();
    line(c, [[W / 2, 0], [W / 2, H]], '#e8fff0', 8);
  });
});
shot(I(26), (st, t, u, a, b) => {   // deve ser problema na câmera: bate no monitor, esfrega os olhos
  base(P, 540, 1730, t, 1); P.olhar = [0, -0.1]; P.boca = 'lado';
  if (u < 0.5) { P.ik(1, 130, -330 + Math.abs(Math.sin(t * 12)) * 30, false); } else { P.ik(1, 30, -300, true); P.ik(-1, -30, -300, true); P.frente = [true, true]; P.exp = 'fechado'; }
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 150, 1.9);
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#7aa8d8', 0.5); c.restore(); P.draw(c, t); });
});
shot(I(27), (st, t, u, a, b) => {   // levanta, pega a lanterna e decide conferir
  const lev = easeInOut(prog(u, 0, 0.35));
  base(P, lerp(540, 1300, prog(u, 0.6, 1)), 1730, t, 1); P.y = lerp(1700, 1730, lev); if (lev < 1) P.pernas = [-1, 1].map(sd => ({ p: [sd * lerp(70, 22, lev), lerp(40, -4, lev)], j: [sd * lerp(92, 30, lev), lerp(-30, -60, lev)] }));
  if (u > 0.35) { comLanterna(P, 1, 0); P.olhar = [1, 0]; } if (u > 0.6) P.walk = t * 6;
  cam(st, lerp(560, 900, prog(u, 0.5, 1)), 1300, 1.25);
  salaSeguranca(st, t, { telas: telasPadrao(t, { estatuaVira: 0 }), hora: [0, 34, 0], extra: c => { P.draw(c, t); mesaSeg(c, 340, 1600, 1100); } });
  if (u > 0.4 && u < 0.46) st.overlay('#fff', 0.25);
});
function corredorCostas(st, t, u, tipo, { noite = 0.95, ecos = 0, pegadasK = 0, radioLed = 0, vel = 1 } = {}) {   // câmera de perseguição, atrás dele
  base(P, 540, 1760, t, 1); P.semCracha = true; P.s = 1.2; P.walk = t * 5 * vel; P.ik(1, 90, -230, true); P.frente = [false, true];
  const sway = Math.sin(t * 5 * vel) * 8;
  cam(st, 540 + sway, 1320, 1.35, Math.sin(t * 2.5) * 0.01);
  const fundoZ = (t * 140 * vel) % 760;
  st.camada(0.6, c => { c.save(); c.translate(540, 1100); const z = 0.55 + (fundoZ / 760) * 0.12; c.scale(z, z); c.translate(-540, -1100); c.filter = 'blur(3px)'; galeriaFundo(c, t, tipo, { noite }); c.restore(); });
  st.mundo(c => { chaoMarmore(c, t, { noite }); if (pegadasK > 0) pegadas(c, Array.from({ length: 10 }, (_, i) => [540 + (i % 2 ? 30 : -30) + Math.sin(i) * 20, 1880 - i * 30, 0, i % 2 ? 1 : -1]), t, pegadasK);
    for (let k = 0; k < 3; k++) if (ecos > 0) { const v = (t * 0.9 + k / 3) % 1; c.save(); c.globalAlpha = ecos * (1 - v) * 0.5; c.strokeStyle = '#a8c0e8'; c.lineWidth = 4; c.beginPath(); c.ellipse(540, 1770, 60 + v * 500, (60 + v * 500) * 0.18, 0, 0, TAU); c.stroke(); c.restore(); }
    P.draw(c, t); costasSeg(c, P); if (radioLed) { const [rx, ry] = P.toWorld(-40, -230); circle(c, rx, ry, 6, '#ff4040', { stroke: null }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, rx, ry, 40, '#ff4040', 0.8 * (0.5 + 0.5 * Math.sin(t * 6))); c.restore(); } });
  const [mx, my] = P.mao(1), [sx, sy] = telaDe(st, mx, my);
  escuridao(st, 0.82, [{ x: sx, y: sy - 40, ang: -Math.PI / 2 - 0.12 + Math.sin(t * 1.3) * 0.08, alc: 1300, abertura: 0.3 }]);
}
shot(I(28), (st, t, u, a, b) => corredorCostas(st, t, u, 'principal', { ecos: t > I(29) ? 1 : 0 }));
shot(I(30), (st, t, u, a, b) => {   // chega à exposição: o facho varre e encontra a estátua no lugar
  base(P, -380, 1730, t, 1); comLanterna(P, 1, -0.1); P.olhar = [1, -0.4]; P.boca = 'reta'; P.walk = u < 0.3 ? t * 5 : null;
  cam(st, lerp(-200, 120, easeInOut(u)), 1250, 1.15);
  galeria(st, t, 'egito', { noite: 0.95, extra: c => { estatua(c, 300, CHAO - 10, 1.0, { vira: -1 }); P.draw(c, t); } });
  escuridao(st, 0.84, [fachoDe(st, P, 1, lerp(-0.6, -0.25, easeInOut(prog(u, 0.2, 0.8))), 1300, 0.28)]);
});
shot(I(31), (st, t, u, a, b) => {   // algo diferente: a cabeça virada para a porta
  const vira = t < I(32) ? -1 : lerp(-1, 0.8, 1);   // já está virada quando o facho sobe até o rosto
  const sobe = easeInOut(prog(t, a, I(32) + 0.6));
  cam(st, lerp(0, 40, u), lerp(1500, 1040, sobe), lerp(1.6, 2.6, u), -0.05 * u);
  galeria(st, t, 'egito', { noite: 0.97, extraFundo: c => { rrect(c, 900, 840, 380, 860, 6, '#2a1c14', { lw: 5 }); }, extra: c => estatua(c, 0, CHAO - 10, 1.0, { vira: t < I(32) ? -1 : 0.85 }) });
  const [sx, sy] = telaDe(st, 0, lerp(1500, 1040, sobe));
  escuridao(st, 0.95, [{ x: sx, y: sy, raio: 420, forca: 1 }]);
});
shot(I(33), (st, t, u, a, b) => {   // arrepio; volta depressa (e ao fundo os olhos brilham)
  base(P, 540, 1730, t, 1); comLanterna(P, 1, -0.2); medo(P, 1); P.tremor = u < 0.5 ? 0.7 : 0; P.olhar = [0.8, -0.3];
  if (u > 0.5) { P.flip = -1; P.walk = t * 8; P.x = lerp(540, -200, prog(u, 0.5, 1)); }
  const [hx, hy] = P.cabeca(); cam(st, u < 0.5 ? hx : 400, u < 0.5 ? hy + 140 : 1300, u < 0.5 ? 2.0 : 1.2);
  galeria(st, t, 'egito', { noite: 0.95, extra: c => { estatua(c, 1150, CHAO - 10, 1.0, { vira: -0.6, brilhoOlho: u > 0.75 ? 0.8 : 0 }); P.draw(c, t); for (let k = 0; k < 6; k++) if (u < 0.5) line(c, [[hx - 110 + k * 44, hy - 110 - (k % 2) * 16], [hx - 100 + k * 44, hy - 130 - (k % 2) * 16]], '#e8f0ff', 4); } });
  escuridao(st, 0.92, [fachoDe(st, P, 1, P.flip < 0 ? Math.PI + 0.1 : -0.1, 1200, 0.3)]);
});

// ============ CENA 4 — A VOZ NO RÁDIO ============
function closeRadio(st, t, u, { led = 0, ondas = 0, mao = 0, giro = 0, glitch = 0 } = {}) {
  cam(st, 540, 1000, lerp(1.0, 1.15, u), 0, respira(t, 0.1));
  st.mundo(c => { vgrad(c, -400, -200, 1900, 2400, [[0, '#0c1018'], [1, '#05070a']]); rrect(c, -400, 1350, 1900, 900, 0, '#2a2420', { lw: 6 }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1000, 700, '#4a7ab0', 0.4); c.restore();
    radioObj(c, 540, 1350, 3.2, t, { led, ondas }); caneca(c, 1000, 1350, 1.4, t, 0.4);
    if (mao > 0) { c.save(); c.translate(540 - 80, 1350 - 3.2 * 154); c.rotate(giro); maoGrande(c, 0, 0, 1.1, 0.3); c.restore(); } });
  if (glitch > 0 && Math.sin(t * 50) > 0.3) st.overlay('#9ac8a8', glitch * 0.12);
}
shot(I(34), (st, t, u, a, b) => {   // 1h47; o rádio chia
  if (u < 0.4) { planoRelogio(st, t, a, a + (b - a) * 0.4, 1, 47, 10, { noite: 1 }); return; }
  closeRadio(st, t, prog(u, 0.4, 1), { led: 0.5 + 0.5 * Math.sin(t * 30), ondas: 0.9, glitch: 1 });
});
shot(I(35), (st, t, u, a, b) => {   // ajusta a frequência... uma respiração
  closeRadio(st, t, u, { led: 0.8, ondas: 0.4 + 0.5 * Math.max(0, Math.sin(t * 1.6)), mao: 1, giro: Math.sin(t * 2) * 0.3 });
});
shot(I(36), (st, t, u, a, b) => {   // pronunciam seu nome: o rosto muda
  base(P, 540, 1730, t, 1); P.olhar = [-0.3, 0.4]; P.boca = 'reta';
  const k = sstep(0.35, 0.6, u); if (k > 0) { P.exp = 'choque'; P.olhoTam = 1 + 0.5 * k; P.boca = 'o'; P.olhar = [0, 0]; }
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 30, lerp(2.4, 3.2, easeInOut(u)));
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 200, hy + 100, 500, '#ff4040', 0.25 * (0.5 + 0.5 * Math.sin(t * 6))); glow(c, hx - 200, hy, 600, '#7aa8d8', 0.4); c.restore(); P.draw(c, t); });
});
shot(I(37), (st, t, u, a, b) => {   // congela; ninguém deveria estar ali
  base(P, 540, 1730, t, 1); medo(P, 0.8); P.olhar = [0, 0]; P.piscar = 0; P.headY = 0;
  cam(st, 540, 1380, lerp(1.6, 1.85, u), 0.02 * u);
  salaSeguranca(st, t, { telas: telasPadrao(t, { estatuaVira: 0.85 }), hora: [1, 48, 0], escuro: 0.5, desf: 1.4, extra: c => { P.draw(c, t); mesaSeg(c, 540, 1620, 1500, { escuro: 0.5 }); caneca(c, 300, 1620, 0.8, t, 1); radioObj(c, 820, 1620, 0.9, t, { led: 1 }); } });
});
shot(I(39), (st, t, u, a, b) => {   // olha para a porta. Nada.
  if (t < I(40) - 0.1) { base(P, 300, 1730, t, 1); medo(P, 0.7); P.olhar = [1, 0]; P.rostoX = 16 * easeOut(u * 2); P.flip = 1; const [hx, hy] = P.cabeca(); cam(st, hx + 300, hy + 200, 1.7);
    salaSeguranca(st, t, { telas: telasPadrao(t), hora: [1, 48, 30], escuro: 0.55, extra: c => P.draw(c, t) }); return; }
  cam(st, SALA.porta, 1150, lerp(1.4, 1.6, prog(t, I(40) - 0.1, b)), 0, respira(t, 0.2));
  salaSeguranca(st, t, { telas: telasPadrao(t), hora: [1, 48, 40], escuro: 0.6, luzPorta: 0.15 });
});
shot(I(41), (st, t, u, a, b) => {   // tenta a central: só estática
  base(P, 540, 1730, t, 1); medo(P, 0.6); P.ik(1, 120, -250, true); P.frente = [false, true]; P.maoD = (c) => radioObj(c, 0, 40, 0.45, t, { led: 1 }); if (u < 0.6) tremeFala(P, t); else { P.boca = 'tremendo'; P.olhar = [0.5, 0.5]; }
  const [hx, hy] = P.cabeca(); cam(st, hx + 40, hy + 120, 2.1);
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 600, '#7aa8d8', 0.4); c.restore(); P.draw(c, t); });
});
const S42 = { cheia: I(42) + 1.8 };
shot(I(42), (st, t, u, a, b) => {   // uma pessoa no corredor principal: uma menina de vestido branco, descalça
  if (t < S42.cheia) { salaDeCostas(st, t, u, { zoomIn: easeInOut(prog(t, a, S42.cheia)) * 0.85, alvo: 2, menina: prog(t, a, I(46)) * 0.6, escuro: 0.4 }); return; }
  const k = prog(t, a, I(46)), close = t > I(44);
  cctvTela(st, t, 'principal', close ? lerp(-100, 700, k) * 0.6 + 120 : 540, close ? 1350 : 1200, close ? 1.6 : 0.75, { extra: c => { base(M, lerp(-200, 1400, k * 0.6), 1730, t, 7); M.walk = t * 2.4; M.olhar = [0, 0]; M.boca = 'reta'; M.draw(c, t); }, glitch: win(t, I(43), I(43) + 0.1, I(43) + 0.2, I(43) + 0.3) });
});
shot(I(45), (st, t, u, a, b) => {   // avisa pelo rádio sobre uma possível invasora
  base(P, 540, 1730, t, 1); P.exp = 'choque'; P.olhoTam = 1.2; P.ik(1, 120, -250, true); P.frente = [false, true]; P.maoD = (c) => radioObj(c, 0, 40, 0.45, t, { led: 1 }); tremeFala(P, t); P.ik(-1, -170, -200, false); P.lean = 0.06;
  cam(st, 560, 1330, 1.55, 0, respira(t, 0.4));
  salaSeguranca(st, t, { telas: telasPadrao(t, { menina: 0.7 + u * 0.05 }), hora: [1, 52, 0], escuro: 0.45, extra: c => { P.draw(c, t); mesaSeg(c, 540, 1620, 1500, { escuro: 0.45 }); } });
});
shot(I(46), (st, t, u, a, b) => {   // ... a menina desapareceu
  if (u < 0.55) { cctvTela(st, t, 'principal', 640, 1300, 1.3, { glitch: win(u, 0.05, 0.1, 0.18, 0.25), extra: c => { if (u < 0.12) { base(M, 640, 1730, t, 7); M.olhar = [0, 0]; M.boca = 'reta'; M.alpha = 0.6; M.draw(c, t); } } }); return; }
  base(P, 540, 1730, t, 1); P.exp = 'choque'; P.olhoTam = 1.35; P.boca = 'o'; P.lean = 0.12; P.olhar = [0, -0.3];
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 60, lerp(2.2, 2.6, prog(u, 0.55, 1)));
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#7ac8a8', 0.45); c.restore(); P.draw(c, t); });
});

// ============ CENA 5 — A SALA 17 ============
shot(I(47), (st, t, u, a, b) => {   // algo muito errado; decide verificar
  base(P, 540, 1730, t, 1); medo(P, 0.6); P.olhar = [Math.sin(t * 1.3), 0];
  if (t > I(48)) { comLanterna(P, 1, 0); P.boca = 'reta'; P.exp = 'raiva'; P.aperta = 0.3; }
  cam(st, 560, lerp(1400, 1330, u), lerp(1.7, 1.45, u));
  salaSeguranca(st, t, { telas: telasPadrao(t), hora: [1, 55, 0], escuro: 0.5, extra: c => P.draw(c, t) });
});
shot(I(49), (st, t, u, a, b) => corredorCostas(st, t, u, 'principal', { radioLed: 1 }));
shot(I(50), (st, t, u, a, b) => {   // pegadas molhadas perto das pinturas
  base(P, 300, 1730, t, 1); comLanterna(P, 1, 0.5); P.olhar = [0.6, 1]; P.boca = 'o'; P.lean = 0.08;
  cam(st, lerp(600, 760, u), 1500, lerp(1.25, 1.5, u));
  const pts = Array.from({ length: 14 }, (_, i) => [520 + i * 90, 1790 - Math.sin(i * 0.7) * 20, 1.57, i % 2 ? 1 : -1]);
  galeria(st, t, 'pinturas', { noite: 0.95, extra: c => { pegadas(c, pts, t, prog(u, 0.25, 0.9)); P.draw(c, t); } });
  escuridao(st, 0.84, [fachoDe(st, P, 1, 0.45, 1200, 0.32)]);
});
shot(I(51), (st, t, u, a, b) => {   // as pegadas seguem até uma porta trancada
  const x = lerp(400, 2200, easeInOut(u));
  cam(st, x, 1450, 1.15);
  const pts = Array.from({ length: 30 }, (_, i) => [520 + i * 90, 1790 - Math.sin(i * 0.7) * 20, 1.57, i % 2 ? 1 : -1]);
  galeria(st, t, 'pinturas', { noite: 0.95, extraFundo: c => portaSala17(c, 3300, CHAO, 1.0, t, { placa: true }), extra: c => pegadas(c, pts, t, 1) });
  const [sx, sy] = telaDe(st, x - 400, 1700);
  escuridao(st, 0.84, [{ x: sx, y: sy, ang: -0.25, alc: 1400, abertura: 0.3 }]);
});
shot(I(52), (st, t, u, a, b) => {   // a placa: SALA 17 — ACESSO PROIBIDO
  cam(st, 0, lerp(-450, -580, u), lerp(1.8, 2.5, easeInOut(u)));
  st.mundo(c => { vgrad(c, -1200, -1500, 2400, 3000, [[0, '#1a1410'], [1, '#0a0806']]); portaSala17(c, 0, 0, 1.0, t, {}); });
  const [sx, sy] = telaDe(st, 0, -580);
  escuridao(st, 0.9, [{ x: sx, y: sy, raio: 520, forca: 1 }]);
});
shot(I(54), (st, t, u, a, b) => {   // a maçaneta gira devagar... trancada
  const gira = t < I(55) ? easeInOut(prog(t, a + 0.2, I(55) - 0.1)) : Math.abs(Math.sin(t * 25)) * 0.3;
  cam(st, 160, -420, 2.6, 0, t > I(55) ? shake(t, 0.25) : [0, 0]);
  st.mundo(c => { vgrad(c, -1200, -1500, 2400, 3000, [[0, '#1a1410'], [1, '#0a0806']]); portaSala17(c, 0, 0, 1.0, t, { macaneta: gira }); c.save(); c.translate(160, -420); c.rotate(-gira * 0.6); maoGrande(c, 20, 30, 0.6, 0.3); c.restore(); });
  escuridao(st, 0.88, [{ ...telaDeObj(st, 160, -420), raio: 520, forca: 1 }]);
});
shot(I(56), (st, t, u, a, b) => {   // luz saindo por baixo da porta (plano baixo)
  cam(st, 0, lerp(-200, -60, u), lerp(1.4, 1.9, u));
  st.mundo(c => { vgrad(c, -1200, -1500, 2400, 3000, [[0, '#1a1410'], [1, '#0a0806']]); vgrad(c, -1200, 0, 2400, 600, [[0, '#2a2420'], [1, '#120e0c']]); portaSala17(c, 0, 0, 1.0, t, { luz: sstep(0.35, 0.6, u) * (0.85 + 0.15 * Math.sin(t * 20)) }); });
  escuridao(st, 0.85, [{ ...telaDeObj(st, 0, 50), raio: 560, forca: 0.9 * sstep(0.35, 0.6, u) }]);
});
shot(I(58), (st, t, u, a, b) => {   // encosta o ouvido; sombras de pés passando
  if (t < I(59) + 1.2) {
    base(P, 250, 1730, t, 1); P.flip = 1; P.rostoX = 22; P.headTilt = 0.25; P.lean = 0.12; P.olhar = [1, 0.4]; P.exp = 'medo'; P.boca = 'reta'; P.ik(1, 170, -300, false); comLanterna(P, -1, 0.4);
    cam(st, 560, 1250, 1.45);
    st.mundo(c => { vgrad(c, -1200, -500, 3400, 3000, [[0, '#1a1410'], [1, '#0a0806']]); chaoMarmore(c, t, { noite: 0.95 }); portaSala17(c, 720, CHAO, 1.0, t, { luz: 0.9, sombras: t > I(59) ? 1 : 0 }); P.draw(c, t); });
    escuridao(st, 0.88, [{ ...telaDeObj(st, 560, 1500), raio: 700, forca: 0.9 }]); return;
  }
  cam(st, 0, -20, 2.3);
  st.mundo(c => { vgrad(c, -1200, -1500, 2400, 3000, [[0, '#1a1410'], [1, '#0a0806']]); vgrad(c, -1200, 0, 2400, 600, [[0, '#2a2420'], [1, '#120e0c']]); portaSala17(c, 0, 0, 1.0, t, { luz: 1, sombras: 1 }); });
  escuridao(st, 0.8, [{ ...telaDeObj(st, 0, 40), raio: 520 }]);
});
shot(I(60), (st, t, u, a, b) => {   // não faz sentido: ele recua; a luz se apaga de repente
  base(P, 540, 1730, t, 1); medo(P, 1); P.olhar = [0, 0]; P.lean = -0.05 * u; comLanterna(P, 1, -0.3);
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 140, lerp(1.9, 2.2, u), 0, shake(t, 0.08));
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#120e0c'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy + 500, 700, '#ffe2a0', u > 0.85 ? 0 : 0.35); c.restore(); P.draw(c, t); });
});

// ============ CENA 6 — O ARQUIVO ANTIGO ============
shot(I(62), (st, t, u, a, b) => {   // volta correndo; liga o computador
  if (u < 0.45) { const x = lerp(1500, -200, prog(u, 0, 0.45)); base(P, x, 1730, t, 1); P.flip = -1; P.walk = t * 11; P.lean = -0.1; medo(P, 0.8); comLanterna(P, -1, 0.1);
    cam(st, x + 60, 1300, 1.2); galeria(st, t, 'principal', { noite: 0.95, extra: c => P.draw(c, t) }); escuridao(st, 0.9, [fachoDe(st, P, -1, Math.PI, 1100, 0.3)]); return; }
  base(P, 540, 1730, t, 1); P.olhar = [0, -0.2]; P.boca = 'reta'; P.ik(1, 120, -170, false); P.ik(-1, -120, -170, false);
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 150, 1.9);
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#d8e8ff', 0.45 * sstep(0.55, 0.7, u)); c.restore(); P.draw(c, t); });
});
function telaPC(st, t, z, cx, cy, desenha) {
  cam(st, cx, cy, z, 0, respira(t, 0.08));
  st.mundo(c => { vgrad(c, -1000, -1000, 3000, 4000, [[0, '#1a2a3a'], [1, '#0a1420']]); for (let y = -1000; y < 3000; y += 8) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(-1000, y, 3000, 2); } desenha(c); });
  st.overlay('#9ac8ff', 0.04);
}
shot(I(63), (st, t, u, a, b) => {   // procura nos arquivos digitais: pastas, fotos antigas do museu
  telaPC(st, t, lerp(0.95, 1.1, u), 540, 960, c => {
    for (let i = 0; i < 12; i++) { const x = 160 + (i % 4) * 250, y = 300 + Math.floor(i / 4) * 220, on = Math.floor(u * 10) % 12 === i; rrect(c, x - 70, y - 50, 140, 100, 10, on ? '#f4d03a' : '#d8a840', { lw: 4 }); rrect(c, x - 70, y - 66, 60, 24, 6, on ? '#f4d03a' : '#d8a840', { lw: 4 }); }
    const k = easeOut(prog(u, 0.45, 0.8)); fotoAntiga(c, 360, lerp(2200, 1240, k), 420, 300, 0, { rot: -0.06 }); fotoAntiga(c, 760, lerp(2400, 1380, easeOut(prog(u, 0.6, 0.95))), 380, 280, 1, { rot: 0.08 });
  });
});
shot(I(64), (st, t, u, a, b) => {   // 42 anos atrás: recorte de jornal sobre a exposição noturna
  telaPC(st, t, lerp(1.1, 1.5, easeInOut(u)), 540, 1000, c => { recorteJornal(c, 540, 1000, 820, 1000, { rot: -0.03, seed: 4 }); fotoAntiga(c, 360, 1140, 300, 240, 1, { rot: 0.05 }); });
});
shot(I(65), (st, t, u, a, b) => {   // um funcionário desapareceu; nenhum corpo
  telaPC(st, t, lerp(1.3, 1.9, easeInOut(u)), 540, 920, c => {
    fotoAntiga(c, 540, 900, 520, 620, 2, { rot: 0.02 });
    const k = sstep(0.1, 0.4, u); c.save(); c.strokeStyle = '#d8202a'; c.lineWidth = 12; c.beginPath(); c.ellipse(540, 860, 300, 360, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.restore();
    if (t > I(66)) { c.save(); c.globalAlpha = sstep(I(66), I(66) + 0.6, t); c.setLineDash([16, 12]); line(c, [[540, 1500], [540, 1500]], '#fff', 1); rrect(c, 300, 1330, 480, 300, 10, 'rgba(10,20,30,0.85)', { stroke: '#e8f0ff', lw: 5 }); c.setLineDash([12, 10]); shape(c, cc => { cc.arc(540, 1420, 50, 0, TAU); cc.moveTo(460, 1600); cc.quadraticCurveTo(540, 1450, 620, 1600); }, null, { stroke: '#e8f0ff', lw: 6 }); c.restore(); }
  });
});
shot(I(67), (st, t, u, a, b) => {   // o relatório: visto pela última vez perto da ala egípcia
  telaPC(st, t, lerp(1.0, 1.25, u), 540, 960, c => {
    rrect(c, 140, 260, 800, 1400, 6, '#e8dcb8', { lw: 5 }); vgrad(c, 140, 260, 800, 1400, [[0, 'rgba(255,255,255,0.1)'], [1, 'rgba(140,100,40,0.25)']]);
    for (let k = 0; k < 8; k++) line(c, [[200, 360 + k * 46], [200 + 560 + Math.sin(k * 3) * 120, 360 + k * 46]], 'rgba(40,30,20,0.5)', 7);
    // planta do museu com a ala egípcia marcada
    rrect(c, 220, 760, 640, 440, 4, null, { stroke: '#3a2a20', lw: 5 }); for (const [x, y, w, h] of [[220, 760, 220, 200], [440, 760, 200, 200], [640, 760, 220, 200], [220, 960, 320, 240], [540, 960, 320, 240]]) rrect(c, x, y, w, h, 2, null, { stroke: '#3a2a20', lw: 4 });
    poly(c, [[300, 1120], [340, 1040], [380, 1120]], '#d8b060', { lw: 3 });
    const k = sstep(0.3, 0.6, u); c.save(); c.strokeStyle = '#c8202a'; c.lineWidth = 10; c.beginPath(); c.ellipse(380, 1080, 170, 120, 0, 0, TAU * k); c.stroke(); c.restore();
    for (let k2 = 0; k2 < 3; k2++) line(c, [[200, 1290 + k2 * 46], [700 - k2 * 80, 1290 + k2 * 46]], 'rgba(40,30,20,0.5)', 7);
  });
});
shot(I(68), (st, t, u, a, b) => {   // a anotação escrita à mão
  if (t > I(69) + 2.6) { base(P, 540, 1730, t, 1); P.exp = 'choque'; P.olhoTam = 1.3; P.boca = 'reta'; P.piscar = 0; P.headY = 0; const [hx, hy] = P.cabeca(); cam(st, hx, hy + 40, 2.6);
    st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#d8e8ff', 0.4); c.restore(); P.draw(c, t); }); return; }
  const z = lerp(1.0, 1.55, easeInOut(prog(t, a, I(69)))), cy = lerp(960, 1400, easeInOut(prog(t, a, I(69))));
  telaPC(st, t, z, 520, cy, c => {
    rrect(c, 140, 260, 800, 1400, 6, '#e8dcb8', { lw: 5 }); vgrad(c, 140, 260, 800, 1400, [[0, 'rgba(255,255,255,0.1)'], [1, 'rgba(140,100,40,0.25)']]);
    for (let k = 0; k < 14; k++) line(c, [[200, 360 + k * 56], [200 + 560 + Math.sin(k * 3) * 120, 360 + k * 56]], 'rgba(40,30,20,0.45)', 7);
    anotacao(c, ['NUNCA DEIXEM A PORTA', 'DA SALA 17 ABERTA', 'DEPOIS DA MEIA-NOITE.'], 210, 1330, 46, sstep(I(69) - 0.4, I(69) + 2.4, t), { cor: '#8a1a1a' });
  });
});

// ============ CENA 7 — A REVELAÇÃO ============
shot(I(70), (st, t, u, a, b) => {   // desespero: mãos na cabeça
  base(P, 540, 1730, t, 1); medo(P, 1); P.ik(-1, -70, -350, true); P.ik(1, 70, -350, true); P.frente = [true, true]; P.headY = Math.sin(t * 5) * 4; P.mareja = 0.5;
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 120, lerp(1.9, 2.2, u), 0, shake(t, 0.12));
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#7aa8d8', 0.4); c.restore(); P.draw(c, t); });
});
shot(I(71), (st, t, u, a, b) => planoRelogio(st, t, a, b, 2, 59, 52, { noite: 1, vermelho: 0.3 }));
shot(I(73), (st, t, u, a, b) => {   // todas as câmeras desligam ao mesmo tempo
  salaDeCostas(st, t, u, { apagadas: sstep(0.1, 0.35, u) * 0.999, escuro: sstep(0.1, 0.5, u) * 0.85, alvo: 4, hora: [2, 59, 59] });
  if (u > 0.1 && u < 0.14) st.overlay('#fff', 0.3);
});
shot(I(74), (st, t, u, a, b) => {   // só uma continua: a da Sala 17
  salaDeCostas(st, t, u, { apagadas: 0.999, escuro: 0.88, alvo: 4, zoomIn: easeInOut(prog(t, I(75), b)) * 0.95, fig: c => { portaSala17(c, 1100, CHAO, 1, t, { abre: 1, placa: false }); } });
});
// Sala 17 vista pela câmera: porta aberta, alguém sentado
function sala17Cam(st, t, z, cy, { levanta = 0, sorri = 0, olha = 1, cx = 540, glitch = 0 } = {}) {
  cctvTela(st, t, 'sala17', cx, cy, z, { noite: 0.6, glitch, ruido: 0.16, extra: c => {
    portaSala17(c, 1300, CHAO, 1.0, t, { abre: 1, placa: false });
    rrect(c, 300, 1460, 480, 30, 6, '#4a3a2a', { lw: 5 }); for (const sd of [-1, 1]) rrect(c, 540 + sd * 200 - 10, 1490, 20, 240, 3, '#3a2a20', { lw: 3 });
    base(D, 540, 1730, t, 9); const sent = 1 - levanta;
    D.y = 1730 - 40 * sent; if (sent > 0.05) D.pernas = [-1, 1].map(sd => ({ p: [sd * lerp(26, 70, sent), lerp(-4, 40, sent)], j: [sd * lerp(30, 92, sent), lerp(-60, -30, sent)] }));
    D.olhar = [0, olha > 0.5 ? 0 : 0.8]; D.headTilt = (1 - olha) * 0.3; D.boca = sorri > 0.5 ? 'forcado' : 'reta'; D.sorrisoW = 0.9 + sorri * 0.4; D.exp = 'normal'; D.piscar = 0; D.pupila = 0.7;
    D.draw(c, t);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1200, 600, '#ffe8b0', 0.25); c.restore();
  } });
}
shot(I(76), (st, t, u, a, b) => sala17Cam(st, t, lerp(0.7, 0.95, u), 1300, { olha: 0 }));
shot(I(78), (st, t, u, a, b) => {   // alguém sentado: mesmo uniforme, mesma roupa, mesmo crachá, olhando para a câmera
  const seg = t < I(79) ? 0 : t < I(81) ? 1 : t < I(82) ? 2 : 3;
  const z = [lerp(0.95, 1.4, u * 3), 1.9, 3.6, 3.0][seg], cy = [1320, 1500, 1520, 1360][seg], cx = [540, 540, 575, 540][seg];
  sala17Cam(st, t, z, cy, { cx, olha: seg === 3 ? sstep(I(82), I(82) + 1.2, t) : 0, glitch: win(t, I(79) - 0.05, I(79), I(79), I(79) + 0.15) });
});
shot(I(83), (st, t, u, a, b) => {   // o coração acelera
  const bpm = lerp(1.6, 3.2, u), bt = (t * bpm) % 1, pul = Math.exp(-bt * 8);
  base(P, 540, 1730, t, 1); medo(P, 1); P.olhoTam = 1.4; P.piscar = 0; P.mareja = 0.6;
  const [hx, hy] = P.cabeca(); cam(st, hx, hy + 30, 3.0 + pul * 0.08);
  st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#9ab8d8', 0.4); c.restore(); P.draw(c, t); });
  st.overlay('#a0101a', pul * 0.25);
});
shot(I(84), (st, t, u, a, b) => sala17Cam(st, t, lerp(1.5, 1.8, u), lerp(1400, 1300, u), { levanta: easeInOut(prog(t, I(85), b)), olha: 1, glitch: win(u, 0.2, 0.25, 0.3, 0.35) }));
shot(I(86), (st, t, u, a, b) => {   // o rádio anuncia uma mensagem automática
  closeRadio(st, t, u, { led: 1, ondas: 1, glitch: 1 });
  st.overlay('#a0101a', 0.12 + 0.1 * Math.sin(t * 8));
});
shot(I(88), (st, t, u, a, b) => {   // ele olha a tela: a figura em pé, olhando; agora sorrindo
  sala17Cam(st, t, lerp(2.0, 2.9, easeInOut(u)), lerp(1400, 1380, u), { levanta: 1, olha: 1, sorri: t > I(90) ? 1 : 0, glitch: win(t, I(90) - 0.1, I(90), I(90) + 0.05, I(90) + 0.2) });
});
shot(I(90) + 1.0, (st, t, u, a, b) => {   // recua da cadeira
  const k = easeOut(prog(u, 0, 0.4));
  base(P, lerp(540, 380, k), 1730, t, 1); P.y = 1700; P.pernas = [-1, 1].map(sd => ({ p: [sd * 70, 40], j: [sd * 92, -30] })); medo(P, 1); P.olhoTam = 1.5; P.boca = 'grito'; P.lean = -0.18 * k; P.ik(-1, -160, -300, false); P.ik(1, 160, -300, false);
  cam(st, 520, 1340, 1.5, 0, shake(t, impulse(t, a, 0.8, 0.4)));
  salaSeguranca(st, t, { apagadas: 0.999, escuro: 0.9, hora: [2, 59, 59], extra: c => { P.draw(c, t); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 900, 1300, 700, '#9ac8a8', 0.5); c.restore(); } });
});

// ============ CENA 8 — A ESCOLHA ============
shot(I(91), (st, t, u, a, b) => {   // poucos segundos: cortes alternados rápidos
  const f = Math.floor(u * 6) % 3;
  if (f === 0) { base(P, 540, 1730, t, 1); medo(P, 1); P.olhoTam = 1.35; const [hx, hy] = P.cabeca(); cam(st, hx, hy + 40, 2.8); st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx, hy, 700, '#9ac8a8', 0.45); c.restore(); P.draw(c, t); }); }
  else if (f === 1) sala17Cam(st, t, 2.6, 1380, { levanta: 1, sorri: 1 });
  else planoRelogio(st, t, a, b, 2, 59, 59, { vermelho: 0.4 });
});
shot(I(92), (st, t, u, a, b) => {   // opção 1 (imaginada): ir até a Sala 17 aberta
  const x = lerp(0, 2300, easeInOut(u));
  base(P, x - 150, 1760, t, 1); P.semCracha = true; P.s = 1.15; P.walk = t * 4; comLanterna(P, 1, -0.2);
  cam(st, x + 200, 1350, 1.0);
  galeria(st, t, 'pinturas', { noite: 0.95, extraFundo: c => portaSala17(c, 2700, CHAO, 1.0, t, { abre: 1, luz: 1, placa: true }), extra: c => P.draw(c, t) });
  escuridao(st, 0.9, [fachoDe(st, P, 1, -0.15, 1300, 0.3), { ...telaDeObj(st, 2700, 1300), raio: 700, forca: 0.9 }]);
  st.overlay('#0a1a3a', 0.15);
});
shot(I(93), (st, t, u, a, b) => {   // opção 2 (imaginada): os arquivos secretos
  telaPC(st, t, lerp(1.0, 1.35, u), 540, 960, c => {
    for (let i = 0; i < 9; i++) { const x = 200 + (i % 3) * 340, y = 500 + Math.floor(i / 3) * 360; rrect(c, x - 110, y - 80, 220, 160, 10, i === 4 ? '#c8202a' : '#5a6a7a', { lw: 4 }); rrect(c, x - 110, y - 104, 90, 34, 8, i === 4 ? '#c8202a' : '#5a6a7a', { lw: 4 }); if (i === 4) { rrect(c, x - 30, y - 30, 60, 50, 8, '#f2f2ea', { lw: 4 }); shape(c, cc => { cc.arc(x, y - 30, 22, Math.PI, TAU); }, null, { stroke: '#f2f2ea', lw: 8 }); } }
    const k = easeOut(prog(u, 0.4, 0.8)); fotoAntiga(c, 540, lerp(2400, 1500, k), 360, 300, 2, { rot: -0.05 });
  });
});
shot(I(94), (st, t, u, a, b) => planoRelogio(st, t, a, b, 3, 0, 0, { noite: 1, vermelho: 0.5 }));
shot(I(95), (st, t, u, a, b) => {   // a porta da sala de segurança começa a abrir
  const gira = easeInOut(prog(u, 0, 0.45)), abre = easeInOut(prog(u, 0.45, 1)) * 0.35;
  base(P, 700, 1760, t, 1); P.semCracha = true; P.s = 1.25; P.lean = -0.05;
  cam(st, lerp(1300, SALA.porta, u), 1180, lerp(1.2, 1.55, u), 0, respira(t, 0.3));
  salaSeguranca(st, t, { apagadas: 0.999, escuro: 0.9, macaneta: gira, portaAbre: abre, luzPorta: 0.3, hora: [3, 0, 2], extra: c => { P.draw(c, t); costasSeg(c, P); } });
});
shot(I(96), (st, t, u, a, b) => {   // rosto / figura / porta da Sala 17 / relógio — e a tela escurece
  const f = Math.floor(u * 8) % 4;
  if (f === 0) { base(P, 540, 1730, t, 1); medo(P, 1); P.olhoTam = 1.45; const [hx, hy] = P.cabeca(); cam(st, hx, hy + 40, 3.0); st.mundo(c => { vgrad(c, -800, 0, 2600, 2400, [[0, '#0c1018'], [1, '#05070a']]); P.draw(c, t); }); }
  else if (f === 1) sala17Cam(st, t, 3.0, 1360, { levanta: 1, sorri: 1 });
  else if (f === 2) { cam(st, 0, -400, 1.2); st.mundo(c => { vgrad(c, -1200, -1500, 2400, 3000, [[0, '#1a1410'], [1, '#0a0806']]); portaSala17(c, 0, 0, 1.0, t, { abre: 1, luz: 1 }); }); }
  else planoRelogio(st, t, a, b, 3, 0, 1, { vermelho: 0.6 });
  st.overlay('#000', sstep(0.75, 1, u));
});
// tela final: opções e chamada para a parte 2
shot(I(97), (st, t, u, a, b) => {
  cam(st, 540, 960, 1); st.mundo(c => { c.fillStyle = '#030305'; c.fillRect(-500, -500, 2100, 2900); });
  const c = st.c, o1 = easeBack(prog(t, I(98) - 0.1, I(98) + 0.3)), o2 = easeBack(prog(t, I(99) - 0.1, I(99) + 0.3)), fim = sstep(I(101), I(101) + 0.4, t);
  textoT(c, 'O QUE VOCÊ FARIA?', W / 2, 460, { size: 82, cor: '#ffffff', peso: 900, contorno: '#000', lw: 10, sombra: 30 });
  for (const [k, y, n, a1, a2, cor] of [[o1, 820, '1', 'ENTRAR NA', 'SALA 17.', '#e8b040'], [o2, 1120, '2', 'INVESTIGAR OS', 'ARQUIVOS SECRETOS.', '#6ab0f0']]) {
    if (k <= 0.01) continue;
    c.save(); c.globalAlpha = clamp(k); c.translate(W / 2, y); c.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
    rrect(c, -470, -120, 940, 240, 24, 'rgba(20,22,30,0.92)', { stroke: cor, lw: 6 });
    circle(c, -360, 0, 76, cor, { lw: 6 }); textoT(c, n, -360, 6, { size: 104, cor: '#111', peso: 900 });
    textoT(c, `—  ${a1}`, -250, -36, { size: 64, alinhar: 'left', peso: 900 }); textoT(c, a2, -190, 42, { size: 64, alinhar: 'left', peso: 900, cor });
    c.restore();
  }
  if (fim > 0) { c.save(); c.globalAlpha = fim; textoT(c, 'VOCÊ DECIDE O QUE', W / 2, 1460, { size: 70, peso: 900, contorno: '#000', lw: 8 }); textoT(c, 'ACONTECE NA PARTE 2.', W / 2, 1550, { size: 70, peso: 900, cor: '#e8b040', contorno: '#000', lw: 8 }); c.restore(); }
});

SH.sort((p, q) => p.a - q.a);
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(luzDe(t));
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
// ---------- luz por trecho ----------
const DIA = { dir: -1, sombra: 0.34, tinta: '#ffe0b0', tintaA: 0.1, aro: 'rgba(255,220,160,0.9)', aroA: 0.7, topo: 0.16, proj: { a: 0.34, dx: 0.5, comp: 0.26, blur: 8 } };
const NOITE = { dir: 1, sombra: 0.5, tinta: '#3a4a7a', tintaA: 0.22, aro: 'rgba(150,190,255,0.9)', aroA: 0.75, topo: 0.04, proj: { a: 0.4, dx: 0.6, comp: 0.3, blur: 10 } };
const MONITOR = { dir: 1, sombra: 0.55, tinta: '#2a4a6a', tintaA: 0.25, aro: 'rgba(140,220,200,0.95)', aroA: 0.85, topo: 0.0, proj: { a: 0.2, dx: 0.4, comp: 0.3, blur: 10 } };
function luzDe(t) { if (t < I(12) - 0.4) return DIA; if (t < I(18)) return { ...DIA, tinta: '#d8c8b0', tintaA: 0.14 }; if (t < I(27)) return MONITOR; return NOITE; }

const lim = [0, I(12) - 0.4, I(19), I(34), I(47), I(62), I(70), I(91), DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
