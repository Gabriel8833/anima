// O CACHORRO — comédia adulta (60 s), sem narrador. Planos e atuação sincronizados com as falas de tempos.json.
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly } from '../../../motor/desenho.js';
import { rua, PISO, GUIA, LOJA, chinelo, coco, sola, cigarro, fumaca, sacola, pombo, vira, viraRosto } from '../../../cenarios/calcadao.js';
import { camadaDesf } from '../../../cenarios/calcada.js';
import { diegoE, lojistaE, mulherMoral, celular2, bolsa } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L['d' + n].inicio, E = n => L['d' + n].fim;
function pal(n, i0) { const f = L['d' + n], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920, DUR = T.duracao;

// ---------- elenco ----------
const D = diegoE(), HM = lojistaE(), MU = mulherMoral();
const TODOS = [D, HM, MU];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; Q.walk = null; Q.mareja = 0; Q.suor = 0; Q.pupila = 1; Q.headTilt = 0; Q.rostoX = 0; Q.squash = 0; Q.veia = 0; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.4, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 3.4, o); Q.headY = Math.sin(t * 1.6 + o) * 2; Q.ik(-1, -54, -96); Q.ik(1, 54, -96); return Q; }
const cam = (st, x, y, z, shk = [0, 0], rot = 0) => st.setCam(x, y, z, rot, shk);
// dublagem: abre e fecha a boca no ritmo da fala (forte = gritando, baixo = sussurro)
function labios(Q, t, n, { forte = 0, baixo = 0 } = {}) {
  const f = L['d' + n]; if (t < f.inicio || t > f.fim) return false;
  const u = t - f.inicio, k = Math.sin(u * 17) + 0.7 * Math.sin(u * 10.3 + 1);
  Q.boca = forte ? (k > 0.2 ? 'grito' : k > -0.7 ? 'aberta' : 'meia') : baixo ? (k > 0.4 ? 'meia' : 'reta') : (k > 0.7 ? 'aberta' : k > -0.4 ? 'meia' : 'reta');
  return true;
}
// Diego numa perna só, segurando o pé sujo
function umaPerna(Q, t, { alto = 1, pula = 1 } = {}) {
  const h = Math.abs(Math.sin(t * 7)) * 14 * pula; Q.jump = h;
  Q.pernas = [{ p: [-14, 0], j: [-18, -36] }, { p: [70, -80 * alto - 20], j: [80, -40 * alto - 20] }];
}
// esfregando o tênis no meio-fio
function esfrega(Q, t, vel = 1) { const s = Math.sin(t * 14 * vel); Q.pernas = [{ p: [-30, 0], j: [-30, -36] }, { p: [80 + s * 50, GUIA - PISO + 8], j: [70 + s * 20, -30] }]; Q.lean = 0.05 + s * 0.03; Q.headY = Math.abs(s) * 4; }
function chineloMao(cor = '#3a7ad8') { return (c, s, t) => chinelo(c, 0, -60, 0.5, -0.4 * s + Math.sin(t * 30) * 0.3, cor); }
// gotinhas de cuspe na gritaria
function cuspe(c, Q, t, a) { if (a <= 0) return; const [hx, hy] = Q.cabeca(); for (let i = 0; i < 6; i++) { const u = (t * 3 + i / 6) % 1; circle(c, hx + Q.flip * (40 + u * 160), hy + 40 + (i - 3) * 10 * u + u * u * 60, 4 + (i % 2) * 2, 'rgba(210,235,255,0.9)', { stroke: null, alpha: a * (1 - u) }); } }
// linhas de tremor/raiva ao redor da cabeça
function raivaLinhas(c, Q, t, a) { if (a <= 0) return; const [hx, hy] = Q.cabeca(); for (let k = 0; k < 6; k++) { const ang = -Math.PI / 2 + (k - 2.5) * 0.4, r0 = 110 + Math.sin(t * 30 + k) * 6; c.save(); c.globalAlpha = a; line(c, [[hx + Math.cos(ang) * r0, hy + Math.sin(ang) * r0], [hx + Math.cos(ang) * (r0 + 40), hy + Math.sin(ang) * (r0 + 40)]], '#2b1f2a', 6); c.restore(); } }
// lojista fumando: traga, solta a fumaça, nunca muda de cara
function lojista(c, t, { x = LOJA.porta - 120, traga = null, fala = 0, olha = [-1, 0], cinza = 0 } = {}) {
  base(HM, x, PISO - 6, t, 0.6); HM.palp = 0.55; HM.olhar = olha; HM.boca = 'reta'; HM.headTilt = 0.04;
  const tg = traga ?? ((t % 5.2) < 1.4 ? 1 : 0);
  HM.ik(-1, -40, -150, true); HM.frente = [true, true]; HM.ik(1, tg ? 20 : 70, tg ? -270 : -150, true); HM.maoD = cigarro();
  if (cinza) HM.ik(1, 90 + Math.sin(t * 30) * 6, -170, true);
  if (fala) labios(HM, t, fala);
  HM.draw(c, t);
  const [hx, hy] = HM.cabeca(); if (!tg) fumaca(c, hx - 10, hy + 40, t, { k: 0.8, vento: -0.6 });
  const [mx, my] = HM.mao(1); fumaca(c, mx, my - 60, t * 0.7, { k: 0.35, n: 3, s: 0.5 });
}
function mulher(c, t, { x = 380, anda = 0, dir = 1, fala = 0, pose = 'julga' } = {}) {
  base(MU, x, PISO, t, 1.3); MU.flip = dir; MU.maoE = bolsa(); MU.frente = [false, false];
  if (anda) { MU.walk = t * (anda > 1 ? 11 : 6); const s = Math.sin(t * (anda > 1 ? 11 : 6)); MU.ik(-1, -50 + s * 30, -110); MU.ik(1, 50 - s * 30, -110); }
  if (pose === 'julga') { MU.exp = 'raiva'; MU.olhar = [1, 0.3]; MU.ik(1, 70, -300 + Math.sin(t * 9) * 16, true); MU.frente = [false, true]; MU.headTilt = -0.08; MU.lean = -0.04; MU.boca = 'reta'; }
  if (pose === 'choque') { MU.exp = 'choque'; MU.olhoTam = 1.4; MU.pupila = 0.5; MU.boca = 'o'; MU.ik(1, 10, -230, true); MU.ik(-1, -10, -220, true); MU.frente = [true, true]; MU.lean = -0.1 * dir; }
  if (pose === 'bufa') { MU.exp = 'raiva'; MU.boca = 'reta'; MU.headTilt = 0.15 * dir; MU.olhar = [-dir, 0]; MU.palp = 0.4; }
  if (fala) labios(MU, t, fala);
  MU.draw(c, t);
}
// rabo de chinelo etc. ficam nos cenários; o cão volta a posição da cabeça
const caoX = { sent: 960 };

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzCfg = 'dia') => SH.push({ a, fn, luzCfg });
const PASSO = 2.05, POO = 300;   // instante e lugar da pisada

// ============ 0–10: a pisada ============
const dX = t => lerp(-520, POO - 40, clamp(t / PASSO));
function diegoAndando(c, t) {
  base(D, dX(t), PISO, t, 0.2); D.flip = 1; const pis = t >= PASSO;
  D.walk = pis ? PASSO * 8 : t * 8; const s = Math.sin(D.walk); D.ik(-1, -50 + s * 26, -110); D.ik(1, 40, -180, true); D.frente = [false, true]; D.maoD = celular2(1);
  D.olhar = [0.2, 0.9]; D.palp = 0.3; D.exp = pis ? 'choque' : 'raiva'; D.boca = pis ? 'o' : 'reta'; D.headY = 6;
  D.draw(c, t);
}
shot(0, (st, t, u, a, b) => {   // anda apressado mexendo no celular, de cara fechada
  cam(st, dX(t) + 160, 1440, 1.75);
  rua(st, t, { extra: c => { coco(c, POO + 40, PISO + 4, t, { s: 1.1 }); diegoAndando(c, t); }, carroFrente: true });
});
shot(1.5, (st, t, u, a, b) => {   // câmera no chão: o tênis branco desce... SPLAT
  const k = impulse(t, PASSO, 0.35, 0.18); cam(st, POO + 30, 1610, 3.2, shake(t, k));
  rua(st, t, { desf: 2, pombos: false, extra: c => { coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: t > PASSO ? 1 : 0, vapor: t > PASSO ? 1.5 : 1 }); diegoAndando(c, t);
    if (t > PASSO) for (let i = 0; i < 8; i++) { const v = clamp((t - PASSO) * 3); const ang = Math.PI + i / 7 * Math.PI; circle(c, POO + 40 + Math.cos(ang) * 120 * v, PISO + Math.sin(ang) * 60 * v + v * v * 60, 8, '#6a4224', { stroke: null, alpha: 1 - v }); } } });
});
shot(2.45, (st, t, u, a, b) => {   // congela. Lenta compreensão. "Ah, puta que pariu..."
  base(D, POO - 40, PISO, t, 0.2); D.ik(1, 40, lerp(-180, -120, sstep(2.7, 3.2, t)), true); D.frente = [false, true]; D.maoD = celular2(1);
  const fala = labios(D, t, 1); D.exp = t < 2.8 ? 'choque' : 'fechado'; D.olhoTam = t < 2.8 ? 1.3 : 1; if (!fala) D.boca = t < 2.8 ? 'o' : 'reta';
  D.headTilt = t > 2.8 ? -0.12 : 0; D.headY = t > 2.8 ? -14 : 0; D.olhar = [0, 1];
  const [hx, hy] = D.cabeca(); cam(st, hx, hy + 70, lerp(2.5, 2.8, u));
  rua(st, t, { desf: 2.2, extra: c => D.draw(c, t) });
});
shot(4.55, (st, t, u, a, b) => {   // levanta o pé e olha a sola, pulando numa perna
  base(D, POO - 40, PISO, t, 0.2); umaPerna(D, t, { alto: easeOut(prog(t, a, a + 0.3)) }); D.ik(1, 70, -120, false); D.ik(-1, -120, -260, false); D.olhar = [0.6, 1]; D.headTilt = 0.12; D.exp = 'raiva'; D.boca = 'tremendo'; D.lean = -0.05;
  cam(st, POO - 10, 1420, 2.0);
  rua(st, t, { desf: 1.6, extra: c => { coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 }); D.draw(c, t); } });
});
shot(5.2, (st, t, u, a, b) => {   // POV: a sola. Moscas já se mudaram pra lá
  cam(st, POO, 1400, 2.4); rua(st, t, { desf: 6 });
  st.camada(0, c => { const k = easeBack(prog(t, a, a + 0.35)); sola(c, 540 + Math.sin(t * 7) * 10, 980, lerp(1.6, 2.2, k), t, { sujo: 1 }); coco(c, 560, 780, t, { s: 0.01, vapor: 0, moscas: 3 }); for (let k2 = 0; k2 < 3; k2++) { const a2 = t * (6 + k2) + k2 * 2; circle(c, 540 + Math.cos(a2) * 220, 820 + Math.sin(a2 * 1.6) * 90, 10, '#1a1a20', { stroke: null }); } });
});
function diegoReclama(c, t, n, { ceu = 0 } = {}) {
  base(D, POO - 40, PISO, t, 0.2); umaPerna(D, t, { alto: 0.8, pula: 0.6 }); D.ik(1, 70, -110, false);
  const g = Math.sin(t * 4); D.ik(-1, -130 + g * 20, -330 - ceu * 60, false); D.exp = 'raiva'; D.olhar = ceu ? [0.2, -1] : [1, 0]; D.headY = ceu ? -10 : 0; D.headTilt = Math.sin(t * 3) * 0.06;
  if (!labios(D, t, n)) D.boca = 'reta'; D.draw(c, t);
}
shot(I(2) - 0.05, (st, t, u, a, b) => {   // "Não é possível que um cachorro cagou..." (fala pro céu)
  cam(st, POO - 30, 1330, lerp(1.9, 2.05, u));
  rua(st, t, { desf: 1.6, extra: c => { coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 }); diegoReclama(c, t, 2, { ceu: 1 }); } });
});
shot(pal(2, 7), (st, t, u, a, b) => {   // "...exatamente": o cocô sob um holofote divino
  cam(st, POO + 40, 1560, lerp(3.4, 3.8, u)); rua(st, t, { desf: 3, pombos: false, extra: c => coco(c, POO + 40, PISO + 4, t, { s: 1.1, luz: easeOut(prog(t, a, a + 0.3)) }) });
  st.overlay('#fff6c8', 0.08);
});
shot(pal(2, 9) + 0.05, (st, t, u, a, b) => {   // "...onde EU vou passar" (aponta pro próprio peito)
  base(D, POO - 40, PISO, t, 0.2); umaPerna(D, t, { alto: 0.8, pula: 0.5 }); D.ik(1, 70, -110, false); D.ik(-1, -10, -200, true); D.frente = [true, false]; D.exp = 'raiva'; D.olhar = [0, 0]; D.headTilt = -0.1;
  if (!labios(D, t, 2)) D.boca = 'reta';
  const [hx, hy] = D.cabeca(); cam(st, hx, hy + 120, 2.5);
  rua(st, t, { desf: 2, extra: c => D.draw(c, t) });
});

// ============ 10–20: o lojista indiferente ============
shot(9.7, (st, t, u, a, b) => {   // na porta da loja, o homem fuma. Diego em primeiro plano, numa perna
  cam(st, lerp(1130, 1170, u), 1390, 1.32);
  rua(st, t, { extra: c => { lojista(c, t, { fala: 3, traga: t < 10.9 ? 1 : 0, olha: [-1, 0.1] }); base(D, 760, PISO, t, 0.2); umaPerna(D, t, { alto: 0.8, pula: 0.4 }); D.ik(1, 70, -110, false); D.exp = 'raiva'; D.boca = 'reta'; D.olhar = [1, 0]; D.palp = 0.2; D.draw(c, t); } });
});
shot(12.35, (st, t, u, a, b) => {   // close no Diego: encara... e responde com sarcasmo
  base(D, 760, PISO, t, 0.2); umaPerna(D, t, { alto: 0.8, pula: 0.25 }); D.ik(1, 70, -110, false);
  const deco = sstep(pal(4, 7), pal(4, 8), t);
  D.palp = t < I(4) ? 0.45 : 0.25; D.olhar = [1, 0]; D.exp = 'raiva';
  if (deco > 0) { D.ik(-1, -140, -300 + Math.sin(t * 22) * 14, false); D.exp = 'feliz'; D.headTilt = 0.1 * Math.sin(t * 6); } else D.ik(-1, -60, -150, true);
  if (!labios(D, t, 4)) D.boca = 'reta';
  const [hx, hy] = D.cabeca(); cam(st, hx + 40, hy + 120, lerp(2.4, 2.55, u));
  rua(st, t, { desf: 2, extra: c => { lojista(c, t, { traga: 0 }); D.draw(c, t); } });
});
shot(16.15, (st, t, u, a, b) => {   // ele pisca devagar, solta a fumaça... "Ah, tá." e volta a fumar
  const hx = LOJA.porta - 120, hy = PISO - 330; cam(st, hx - 30, hy + 120, lerp(2.5, 2.7, u));
  rua(st, t, { desf: 2, extra: c => { lojista(c, t, { fala: 5, traga: t < 16.5 || t > 18.3 ? 1 : 0, olha: [-1, 0] }); if (t > 18.15 && t < 18.35) HM.headY = 8; } });
  if (t > 16.5 && t < 17.3) st.mundo(c => fumaca(c, hx - 20, hy + 40, t * 1.5, { k: 1.2, vento: -1.2, n: 6, s: 1.3 }));
});
shot(18.55, (st, t, u, a, b) => {   // Diego olha pra câmera. Um pombo atravessa na frente, em close
  base(D, 760, PISO, t, 0.2); umaPerna(D, t, { alto: 0.8, pula: 0 }); D.ik(1, 70, -110, false); D.olhar = [0, 0]; D.palp = 0.5; D.boca = 'reta'; D.piscar = 0;
  const [hx, hy] = D.cabeca(); cam(st, hx, hy + 140, 2.3);
  rua(st, t, { desf: 2, extra: c => D.draw(c, t) });
  st.camada(0, c => pombo(c, lerp(-200, 1300, u), 1900, t, { s: 4, anda: 1, bica: 0 }));
});

// ============ 20–32: o cachorro ============
function cachorroChega(t) { const a = 21.0, b = 22.1; return lerp(1700, caoX.sent, easeOut(prog(t, a, b))); }
shot(20.1, (st, t, u, a, b) => {   // esfregando o tênis no meio-fio; um vira-lata chega e senta pra assistir
  cam(st, 860, 1400, 1.45);
  rua(st, t, { extra: c => { lojista(c, t); coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 });
    const cx = cachorroChega(t); vira(c, cx, PISO + 10, t, { flip: -1, s: 0.9, pose: t < 22.1 ? 'anda' : 'sentado', palp: 0.5, olhar: [1, 0.2] });
    base(D, 700, PISO, t, 0.2); esfrega(D, t); D.exp = 'raiva'; D.boca = 'tremendo'; D.olhar = [0.6, 1]; D.ik(-1, -110, -200, false); D.ik(1, 110, -200, false); D.draw(c, t); } });
});
shot(22.4, (st, t, u, a, b) => {   // close no cão: encara, inclina a cabeça devagar, sobrancelha em pé
  cam(st, caoX.sent, 1500, 2.6); rua(st, t, { desf: 5 });
  st.camada(0, c => viraRosto(c, 540, 1000, 1.9, t, { palp: 0.55, sob: sstep(22.8, 23.3, t), inclina: lerp(0, 0.18, easeInOut(prog(t, 22.6, 23.6))), olhar: [-0.4, 0] }));
});
function doisPlanos(c, t, { diego = null, cao = {} } = {}) {
  lojista(c, t); coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 });
  vira(c, caoX.sent, PISO + 10, t, { flip: -1, s: 0.9, pose: 'sentado', palp: 0.5, olhar: [1, 0.2], ...cao });
  base(D, 700, PISO, t, 0.2); diego?.(D); D.draw(c, t);
}
shot(23.85, (st, t, u, a, b) => {   // "Tá olhando o quê, desgraça? Foi você?" (aponta o tênis pro cão)
  cam(st, 880, 1420, lerp(1.95, 2.05, u));
  rua(st, t, { desf: 1.3, extra: c => doisPlanos(c, t, { diego: Q => { umaPerna(Q, t, { alto: 0.7, pula: 0.2 }); Q.ik(1, 150, -240 + Math.sin(t * 8) * 10, false); Q.ik(-1, -60, -150, true); Q.exp = 'raiva'; Q.olhar = [1, 0.4]; Q.lean = 0.06; if (!labios(Q, t, 6)) Q.boca = 'reta'; Q.veia = sstep(25, 25.5, t); } }) });
});
shot(26.3, (st, t, u, a, b) => {   // pausa... AU! (o latido sopra a câmera)
  const k = sstep(26.7, 26.8, t) * (1 - sstep(27.15, 27.35, t)); cam(st, caoX.sent, 1500, 2.6, shake(t, impulse(t, 26.72, 0.6, 0.3)));
  rua(st, t, { desf: 5 });
  st.camada(0, c => { viraRosto(c, 540, 1000, 1.9 + k * 0.15, t, { palp: k > 0 ? 0 : 0.55, sob: 1, latido: k, inclina: 0.18 * (1 - k) }); if (k > 0) for (let i = 0; i < 3; i++) { const v = ((t - 26.72) * 2.4 + i / 3) % 1; circle(c, 540, 1200, 200 + v * 600, null, { stroke: `rgba(255,255,255,${0.6 * (1 - v)})`, lw: 14 }); } });
});
shot(27.45, (st, t, u, a, b) => {   // susto (quase cai) e grita de volta
  const sus = 1 - sstep(27.45, 27.75, t);
  base(D, 700, PISO, t, 0.2); umaPerna(D, t, { alto: 0.7, pula: 0.2 }); D.ik(1, 70, -110, false);
  D.exp = sus > 0.3 ? 'choque' : 'raiva'; D.olhoTam = 1 + 0.5 * sus; D.jump = 40 * sus; D.lean = -0.15 * sus + 0.12 * (1 - sus);
  D.ik(-1, -140, -260 + Math.sin(t * 16) * 30, false); D.veia = 1 - sus; D.olhar = [1, 0.3];
  if (!labios(D, t, 7, { forte: 1 })) D.boca = sus > 0.3 ? 'o' : 'reta';
  const [hx, hy] = D.cabeca(); cam(st, hx + 80, hy + 110, 2.3, shake(t, 0.12 * (1 - sus)));
  rua(st, t, { desf: 2, extra: c => { D.draw(c, t); cuspe(c, D, t, 1 - sus); raivaLinhas(c, D, t, 1 - sus); } });
});
shot(30.4, (st, t, u, a, b) => {   // o cão boceja, nem aí. O lojista bate a cinza.
  cam(st, 880, 1420, 1.7);
  rua(st, t, { desf: 1.2, extra: c => { lojista(c, t, { cinza: t > 31.2 && t < 31.7 ? 1 : 0, traga: 0 }); coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 });
    vira(c, caoX.sent, PISO + 10, t, { flip: -1, s: 0.9, pose: 'sentado', palp: t < 31.4 ? 0.8 : 0.5, boca: t > 30.6 && t < 31.4 ? 'boceja' : 'deboche', olhar: [-1, -0.5], cabRot: t > 30.6 && t < 31.4 ? -0.3 : 0 });
    base(D, 700, PISO, t, 0.2); umaPerna(D, t, { alto: 0.7, pula: 0 }); D.ik(1, 70, -110, false); D.exp = 'raiva'; D.boca = 'tremendo'; D.olhar = [1, 0.3]; D.tremor = 0.6; D.veia = 1; D.draw(c, t); } });
});

// ============ 32–43: a moralista ============
const mX = t => lerp(-400, 170, easeOut(prog(t, 32.2, 33.2)));
shot(32.2, (st, t, u, a, b) => {   // ela chega, para, mão na cintura e dedo em riste
  cam(st, 560, 1420, 1.15);
  rua(st, t, { extra: c => { lojista(c, t); coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 });
    vira(c, caoX.sent, PISO + 10, t, { flip: -1, s: 0.9, pose: 'sentado', palp: t > 33.4 ? 0 : 0.5, boca: t > 33.4 ? 'inocente' : 'deboche', olhar: [1, -0.4], rabo: 1 });
    mulher(c, t, { x: mX(t), anda: t < 33.2 ? 1 : 0, fala: 8, pose: t < 33.2 ? 'nada' : 'julga' });
    base(D, 700, PISO, t, 0.2); esfrega(D, t, 0.7); D.ik(-1, -110, -200, false); D.ik(1, 110, -200, false); D.exp = 'raiva'; D.boca = 'reta'; D.olhar = t > 33.6 ? [0, -1] : [0.5, 1]; D.palp = t > 33.6 ? 0.3 : 0; D.draw(c, t); } });
});
shot(pal(8, 6), (st, t, u, a, b) => {   // "É só um animal." — o cão faz cara de anjinho
  cam(st, caoX.sent, 1500, 2.6); rua(st, t, { desf: 5 });
  st.camada(0, c => { viraRosto(c, 540, 1000, 1.9, t, { palp: 0, sob: 0, boca: 'inocente', olhar: [-0.6, -0.5], inclina: -0.12 + Math.sin(t * 3) * 0.04 }); for (let k = 0; k < 5; k++) { const v = (t * 0.6 + k / 5) % 1; c.save(); c.globalAlpha = 1 - v; c.translate(540 + Math.cos(k * 1.3) * 380, 1000 - v * 300 + Math.sin(k) * 200); c.rotate(t + k); for (let j = 0; j < 4; j++) { c.rotate(Math.PI / 2); poly(c, [[0, -20], [4, 0], [0, 4], [-4, 0]], '#fff6c8', { stroke: null }); } c.restore(); } });
});
shot(E(8) + 0.05, (st, t, u, a, b) => {   // Diego vira a cabeça devagar... e explode
  base(D, 700, PISO, t, 0.2); esfrega(D, t, 0); D.ik(-1, -110, -200, false); D.ik(1, 110, -200, false); D.flip = -1;
  const virou = sstep(36.3, 36.8, t); D.rostoX = lerp(10, -10, virou); D.olhar = [lerp(-1, 1, virou), 0]; D.palp = 0.3 * (1 - sstep(37, 37.1, t)); D.exp = 'raiva';
  D.tremor = t > 36.7 && t < 37.05 ? 1.2 : 0; D.veia = sstep(37, 37.2, t);
  const grito = labios(D, t, 9, { forte: 1 }); if (!grito) D.boca = 'reta'; if (grito) { D.ik(1, 160, -300 + Math.sin(t * 14) * 30, false); D.lean = -0.1; }
  const [hx, hy] = D.cabeca(); cam(st, hx - 60, hy + 110, lerp(2.4, 2.7, u), shake(t, grito ? 0.12 : 0));
  rua(st, t, { desf: 2, extra: c => { D.draw(c, t); cuspe(c, D, t, grito ? 1 : 0); raivaLinhas(c, D, t, grito ? 1 : 0); } });
});
shot(E(9) + 0.05, (st, t, u, a, b) => {   // ela leva um susto, bufa e vai embora batendo o pé
  cam(st, 460, 1400, 1.5);
  const sai = t > 40.0, x = sai ? lerp(170, -600, easeIn(prog(t, 40.0, 41.3))) : 170;
  rua(st, t, { desf: 1.2, extra: c => { coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 });
    mulher(c, t, { x, anda: sai ? 2 : 0, dir: sai ? -1 : 1, pose: t < 39.9 ? 'choque' : 'bufa' });
    base(D, 700, PISO, t, 0.2); umaPerna(D, t, { alto: 0.7, pula: 0 }); D.ik(1, 70, -110, false); D.flip = -1; D.exp = 'raiva'; D.boca = 'reta'; D.olhar = [1, 0]; D.palp = 0.35; D.draw(c, t); } });
});
shot(41.3, (st, t, u, a, b) => {   // o lojista assiste ela sumir. Zero emoção. Traga.
  const hx = LOJA.porta - 120, hy = PISO - 330; cam(st, hx - 20, hy + 130, 2.5);
  rua(st, t, { desf: 2, extra: c => lojista(c, t, { traga: t > 41.8 ? 1 : 0, olha: [-1, 0] }) });
});

// ============ 43–53: pronto, acabou... ============
shot(42.5, (st, t, u, a, b) => {   // a sola, limpinha. Brilha. TING.
  cam(st, 700, 1400, 2.4); rua(st, t, { desf: 6 });
  st.camada(0, c => sola(c, 540, 980, 2.0, t, { sujo: 0, brilho: win(t, 42.6, 42.8, 43.2, 43.5) }));
});
shot(43.45, (st, t, u, a, b) => {   // respira fundo, solta... "Pronto. Acabou. Vou pra casa."
  base(D, 700, PISO, t, 0.2); const ins = win(t, 43.5, 43.9, 44.2, 44.5);
  D.squash = -0.04 * ins; D.headY = -10 * ins; D.exp = t < 44.5 ? 'fechado' : 'feliz'; D.ik(-1, -90 - 40 * ins, -120 - 60 * ins); D.ik(1, 90 + 40 * ins, -120 - 60 * ins);
  if (!labios(D, t, 10)) D.boca = t < 44.5 ? (ins > 0.3 ? 'meia' : 'reta') : 'sorriso';
  if (t > 46.3) { D.walk = (t - 46.3) * 6; D.exp = 'normal'; D.olhar = [1, 0]; D.boca = 'sorriso'; }
  const [hx, hy] = D.cabeca(); cam(st, hx + 60, hy + 150, lerp(2.1, 2.0, u));
  rua(st, t, { desf: 1.8, extra: c => { coco(c, POO + 40, PISO + 4, t, { s: 1.1, pisado: 1 }); D.draw(c, t); } });
});
const POO2 = 860;
shot(46.85, (st, t, u, a, b) => {   // o cão entra na frente, encara... e agacha. Bem ali.
  cam(st, 800, 1520, 1.8);
  const cx = lerp(1300, POO2 + 40, easeOut(prog(t, 46.85, 47.6))), ag = t > 47.8;
  rua(st, t, { desf: 1.4, extra: c => {
    if (t > 48.7) coco(c, POO2 - 20, PISO + 4, t, { s: lerp(0.3, 1.1, easeBack(prog(t, 48.7, 49.1))), moscas: t > 49.2 ? 2 : 0 });
    base(D, 640, PISO, t, 0.2); D.exp = 'normal'; D.boca = t < 47.8 ? 'sorriso' : 'reta'; D.olhar = [1, 0.6]; D.palp = 0; D.pupila = ag ? 0.6 : 1; D.piscar = 0; D.draw(c, t);
    vira(c, cx, PISO + 10, t, { flip: -1, s: 0.95, pose: ag ? 'agacha' : 'anda', palp: 0.5, sob: 1, boca: ag && t < 48.8 ? 'esforco' : 'deboche', olhar: [1, -0.3], coca: ag && t < 48.8 ? 1 : 0 }); } });
});
shot(49.6, (st, t, u, a, b) => {   // silêncio. Um saco plástico passa. O lojista solta fumaça.
  cam(st, 820, 1420, 1.3);
  rua(st, t, { extra: c => { lojista(c, t, { traga: 0, olha: [-1, 0] }); coco(c, POO2 - 20, PISO + 4, t, { s: 1.1 });
    vira(c, POO2 + 70, PISO + 10, t, { flip: -1, s: 0.95, pose: 'sentado', palp: 0.55, olhar: [1, -0.5], rabo: 0.2 });
    base(D, 640, PISO, t, 0.2); D.exp = 'normal'; D.boca = 'reta'; D.olhar = [1, 0.8]; D.palp = 0.2; D.piscar = 0; D.headY = 0; D.draw(c, t);
    sacola(c, lerp(-200, 1900, u), PISO - 80 - Math.abs(Math.sin(t * 2.4)) * 120, t, 1.2); } });
});
shot(51.45, (st, t, u, a, b) => {   // close extremo: o olho do Diego tremendo
  base(D, 640, PISO, t, 0.2); D.olhar = [1, 0.8]; D.palp = 0.2; D.piscar = 0; D.boca = 'reta'; D.exp = 'normal';
  const tw = Math.sin(t * 50) > 0.6 && (t % 0.7) < 0.25; if (tw) D.palp = 0.55;
  const e = D.olhoMundo(1); cam(st, e[0], e[1] + 10, lerp(11, 13.5, easeIn(u)));
  rua(st, t, { desf: 3, extra: c => D.draw(c, t) });
});
shot(53.3, (st, t, u, a, b) => {   // agacha e sussurra: "Você tá fazendo isso de propósito, né?"
  cam(st, 760, 1520, 2.3);
  rua(st, t, { desf: 1.8, extra: c => { coco(c, POO2 - 20, PISO + 4, t, { s: 1.1 });
    base(D, 660, PISO + 40, t, 0.2); D.lean = 0.28; D.pernas = [{ p: [-40, -40], j: [-70, -90] }, { p: [40, -40], j: [90, -100] }]; D.ik(-1, 40, -140, true); D.ik(1, 60, -150, true); D.frente = [true, true];
    D.exp = 'normal'; D.palp = 0.35; D.olhar = [1, 0.3]; D.piscar = 0; if (!labios(D, t, 11, { baixo: 1 })) D.boca = 'reta';
    D.draw(c, t);
    vira(c, POO2 + 70, PISO + 10, t, { flip: -1, s: 0.95, pose: 'sentado', palp: 0.55, olhar: [1, -0.5], rabo: 0.1 }); } });
});
shot(56.1, (st, t, u, a, b) => {   // o cão abana o rabo. Devagar. Debochado.
  cam(st, POO2 + 40, 1560, 2.6);
  rua(st, t, { desf: 2.4, extra: c => { coco(c, POO2 - 20, PISO + 4, t, { s: 1.1 }); vira(c, POO2 + 70, PISO + 10, t, { flip: -1, s: 0.95, pose: 'sentado', palp: 0.6, sob: 1, olhar: [1, -0.3], rabo: 1, piscar: (t > 56.9 && t < 57.1) ? 1 : 0 }); } });
});
// ============ a perseguição (corte seco, ritmo dobra) ============
shot(57.35, (st, t, u, a, b) => {
  const k = t - 57.35, cx = 400 + k * 1100, dx = cx - 520 + Math.sin(k * 3) * 30;
  cam(st, cx - 200, 1400, 1.25, shake(t, 0.05));
  rua(st, t, { desf: 1.2, pombos: false, extra: c => {
    lojista(c, t, { x: 1450, traga: 1, olha: [-1, 0] });
    for (let i = 0; i < 4; i++) { const v = clamp((k - 0.5 - i * 0.12) * 1.5); pombo(c, 1900 + i * 70, PISO - 20 - v * 600 - i * 30, t + i, { s: 0.8, flip: -1, bica: 0 }); }
    vira(c, cx, PISO + 10, t, { s: 0.9, pose: 'corre', vel: 26, palp: 0.4, boca: 'deboche', olhar: [-1, 0], cabRot: 0.1 });
    base(D, dx, PISO, t, 0.2); D.walk = t * 22; D.lean = 0.18; const s = Math.sin(t * 22); D.ik(-1, -60 + s * 40, -120); D.ik(1, 90, -380 + Math.sin(t * 18) * 30, false); D.maoD = chineloMao();
    D.exp = 'raiva'; D.boca = 'grito'; D.veia = 1; D.olhar = [1, 0]; D.draw(c, t);
    for (let i = 0; i < 6; i++) line(c, [[dx - 220 - i * 40, 1300 + i * 60], [dx - 420 - i * 40, 1300 + i * 60]], 'rgba(255,255,255,0.7)', 6);
  } });
});

// ---------- luz ----------
const LUZES = {
  dia: { dir: -1, sombra: 0.3, tinta: '#fff0d8', tintaA: 0.1, aro: 'rgba(255,228,180,0.9)', aroA: 0.6, topo: 0.16, proj: { a: 0.34, dx: 0.55, comp: 0.26, blur: 7 } },
};
function desenhar(st, t) {
  let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++;
  const s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzCfg]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
const lim = [0, 9.7, 20.1, 32.2, 42.5, 57.35, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
