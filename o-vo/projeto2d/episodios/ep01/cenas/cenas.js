// VÓ — comédia emocional vertical (cenas 1 a 7)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, easeBack, TAU, rng, shake } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, sparkle, cloud } from '../../../motor/desenho.js';
import { CHAO, COZ, cozinha, cadeira, pilhaPratos, pratoVo, vapor, panelaMao, conchaMao, guardanapoMao, colherMao, poteSorvete, poteMao, mosca, cheiroRuim,
  sacola, bolo, cadeiraF, poteFeijao, frutas, misterio, tinta, luz, memoria, holofote } from '../../../cenarios/vo.js';
import { vovo, neto, netoAdulto, netoKid } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const V = vovo(), N = neto(), NA = netoAdulto(), NK = netoKid();
for (const Q of [V, N, NA, NK]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; return Q; }; }

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [a, fn] of lista) if (t >= a) r = fn; return r; };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.9, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const respira = t => Math.sin(t * 1.6) * 2;
const tremor = (t, a) => shake(t, a, 30);
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
function anda(Q, t, vel = 8) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.25, 0.3, 0.2 - sw * 0.25, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-58, py, -72, -132), perna(58, py, 72, -132)]; }
function naCabeca(st, Q, zoom, dx = 0, dy = 0, rot = 0, shk = [0, 0]) { const [hx, hy] = Q.cabeca(); st.setCam(hx + dx, hy + dy, zoom, rot, shk); }
function base(Q, x, t, o = 0) { Q.reset(); Q.x = x; Q.y = CHAO; Q.piscar = pisca(t, 3.9, o); Q.headY = respira(t + o); return Q; }
function bracosCruzados(Q) { Q.ik(1, -34, -190, true); Q.ik(-1, 34, -182, true); Q.frente = [true, true]; }
function maoCintura(Q, side = 1) { Q.ik(side, side * 70, -150); }
function sobrancelha(Q, k = 1) { Q.sob = [2, -12 * k]; Q.sobA = [0.12, 0.35 * k]; Q.palp = 0.3 * k; }
function desconfia(Q, k = 1) { Q.palp = 0.5 * k; Q.sob = [6 * k, 6 * k]; Q.sobA = [-0.25 * k, -0.25 * k]; }
function brilho(c, x, y, t, t0, s = 1) { const k = win(t, t0, t0 + 0.1, t0 + 0.4, t0 + 0.8); if (k > 0) { sparkle(c, x, y, 40 * k * s, '#fff6c0', k); glow(c, x, y, 120 * s, '#fff0a0', 0.6 * k); } }
const X = COZ.mesa, NX = X - 400, VX = X - 110, PRATO = [X - 220, COZ.MESA_Y - 4];
// o neto sentado na ponta da mesa (cadeira de costas para a esquerda)
function netoSentado(Q, t, x = NX) { Q.reset(); sentado(Q, x, COZ.SEAT, CHAO + 10 - COZ.SEAT); Q.piscar = pisca(t); Q.headY = respira(t); return Q; }
// mão do personagem até um ponto do mundo
function maoEm(Q, side, wx, wy, frente = true) { Q.ik(side, (wx - Q.x) / Q.s, (wy - Q.y) / Q.s); if (frente) { Q.frente = Q.frente || [false, false]; Q.frente[side < 0 ? 0 : 1] = true; } }

// =============== CENA 1 — a pergunta que nunca acaba ===============
const C1 = { naoAceita: F('1a', 0.55), cheio: L['1b'].inicio - 0.05, aparece: F('1b', 0.7), pergunta: L['1c'].inicio, olhaPrato: F('1c', 0.45), assusta: F('1c', 0.75) };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.15, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[0, 'abre'], [C1.naoAceita, 'naoAceita'], [C1.cheio, 'cheio'], [C1.aparece, 'aparece'], [C1.pergunta, 'pergunta']]);
  netoSentado(N, t); N.barriga = 1; N.lean = -0.08; N.exp = 'fechado'; N.boca = 'meia'; N.ik(1, 30, -168); N.ik(-1, -40, -150); N.blush = 0.35; N.headTilt = -0.06;
  N.ik(1, 40 + Math.abs(Math.sin(t * 5)) * 10, -175);   // tapinha na barriga
  base(V, VX, t, 1); V.olhar = [-1, 0.3]; V.rostoX = -10; V.boca = 'sorriso';
  let vNoFogao = true, ext = null;
  if (fase === 'abre') {   // a cozinha da vó; ele largado na cadeira, ela no fogão mexendo a panela
    const u = prog(t, 0, C1.naoAceita);
    st.setCam(lerp(900, 640, easeInOut(u)), lerp(1250, 1400, u), lerp(1.0, 1.25, easeInOut(u)));
  } else if (fase === 'naoAceita') {   // "não aceita isso!": ela vira o rosto devagar, de olho nele
    const u = prog(t, C1.naoAceita, C1.cheio);
    st.setCam(lerp(1500, 1700, u), 1250, lerp(1.9, 2.3, easeOut(u)), 0.02);
  } else if (fase === 'cheio') {   // quase passando mal: bochechas cheias, suor, a barriga estufando
    const u = prog(t, C1.cheio, C1.aparece);
    N.barriga = 1 + 0.4 * easeOut(u); N.boca = Math.sin(t * 3) > 0 ? 'bico' : 'tremendo'; N.blush = 0.6; N.suor = 1; N.exp = u > 0.5 ? 'fechado' : 'preocupado'; N.palp = 0.4; N.olhar = [0, 1]; N.squash = 0.03 * Math.sin(t * 8);
    naCabeca(st, N, lerp(2.0, 2.5, easeInOut(u)), 70, 120, -0.02);
  } else {   // ela surge atrás dele com a panela fumegando
    vNoFogao = false; const u = prog(t, C1.aparece, C1.pergunta);
    V.x = fase === 'aparece' ? lerp(X + 500, VX, easeOut(sstep(0, 0.45, u))) : VX; if (fase === 'aparece' && u < 0.45) anda(V, t, 12);
    V.maoD = panelaMao(1); V.ik(1, 60, -230); V.frente = [false, true]; V.exp = 'feliz'; V.boca = 'sorriso'; V.blush = 0.45;
    N.barriga = 1.4; N.exp = 'normal'; N.boca = 'meia'; N.olhar = [1, 0]; N.rostoX = 10; N.suor = 1;
    if (fase === 'aparece') st.setCam(lerp(500, 300, easeOut(u)), 1430, 1.75);
    else {   // "Meu filho, quer comer alguma coisa?" — ele olha o prato, olha pra ela... e se assusta
      V.boca = Math.sin(t * 16) > 0 ? 'aberta' : 'sorriso'; V.exp = 'normal'; V.headTilt = 0.08; V.ik(1, 130, -260);
      if (t > C1.olhaPrato) { N.olhar = [0.6, 1]; N.rostoY = 8; N.boca = 'reta'; }
      if (t > C1.assusta) { N.olhar = [1, -0.3]; N.rostoY = 0; N.exp = 'choque'; N.olhoTam = 1.35; N.boca = 'aberta'; N.pupila = 0.5; N.tremor = 0.3; N.lean = -0.16; }
      if (t < C1.assusta) st.setCam(300, 1410, lerp(1.8, 2.0, prog(t, C1.pergunta, C1.assusta)));
      else naCabeca(st, N, 3.0, 30, 70, 0, tremor(t, 0.05));
    }
  }
  if (vNoFogao) {   // no fogão, mexendo a panela
    V.x = COZ.fogao - 230; V.olhar = fase === 'naoAceita' ? [-1, 0] : [0.6, 0.6]; V.rostoX = fase === 'naoAceita' ? -12 : 6; V.maoD = conchaMao(0); V.ik(1, 110, -250 + Math.sin(t * 7) * 14); V.ik(-1, -50, -170);
    if (fase === 'naoAceita') { desconfia(V, sstep(C1.naoAceita, C1.naoAceita + 0.4, t)); V.boca = 'lado'; V.headTilt = -0.06; }
  }
  cozinha(st, t, { extra: c => {
    pilhaPratos(c, PRATO[0] + 60, PRATO[1], 4); ellipse(c, X - 40, PRATO[1], 70, 14, '#fbf8f0', { lw: 4 });
    cadeiraF(c, NX, CHAO + 10); N.draw(c, t); V.draw(c, t);
    if (fase === 'cheio') for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; c.save(); c.globalAlpha = 1 - u; const [hx, hy] = N.cabeca(); circle(c, hx + 80 + u * 40, hy - 60 - u * 80, 8 + u * 8, '#ffffff', { lw: 3 }); c.restore(); }   // bufando
  } });
  tinta(st, '#fff0d0', 0.2, 'soft-light'); luz(st, 700, 500, 900, 'rgba(255,210,150,0.4)', 0.5);
} }) };

// =============== CENA 2 — ela não aceita um não ===============
const C2 = { olha: L['2b'].inicio - 0.05, pergunta: L['2c'].inicio - 0.05, reage: F('2c', 0.78), interroga: L['2d'].inicio - 0.1, serve: F('2d', 0.45) };
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.15, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'nao'], [C2.olha, 'olha'], [C2.pergunta, 'pergunta'], [C2.reage, 'reage'], [C2.interroga, 'interroga'], [C2.serve, 'serve']]);
  netoSentado(N, t); N.barriga = 1.3; N.olhar = [1, 0]; N.rostoX = 10;
  base(V, VX, t, 1); V.olhar = [-1, 0.3]; V.rostoX = -10; V.maoD = panelaMao(1); V.ik(1, 60, -230); V.frente = [false, true];
  let comida = 0, hol = 0, shk = [0, 0];
  if (fase === 'nao') {   // "não, vó, tô cheio": balança a cabeça, mãos pra frente, tapinha na barriga
    const u = prog(t, c2.inicio, C2.olha);
    N.headTilt = Math.sin(t * 16) * 0.12; N.boca = 'forcado'; N.sorrisoW = 0.9; N.exp = 'normal'; N.suor = 1;
    if (u < 0.6) { N.ik(1, 120, -250 + Math.sin(t * 14) * 16); N.ik(-1, 90, -240 - Math.sin(t * 14) * 16); N.frente = [true, true]; }
    else { N.ik(1, 30, -170 - Math.abs(Math.sin(t * 9)) * 14); N.ik(-1, -40, -160); N.exp = 'feliz'; N.boca = 'sorriso'; }
    V.boca = 'reta';
    st.setCam(260, 1420, lerp(1.8, 1.95, u));
  } else if (fase === 'olha') {   // mão na cintura, olhos apertados, desconfiada
    const u = prog(t, C2.olha, C2.pergunta);
    V.maoD = null; maoCintura(V, 1); maoCintura(V, -1); V.frente = [false, false]; desconfia(V, easeOut(sstep(0, 0.4, u))); V.boca = 'lado'; V.lean = -0.1 * easeOut(u); V.olhar = [-1, 0.2];
    N.boca = 'reta'; N.exp = 'normal'; N.olhar = [1, -0.2]; N.palp = 0.15;
    naCabeca(st, V, lerp(2.0, 2.7, easeInOut(u)), -60, 80);
  } else if (fase === 'pergunta') {   // "Mas você comeu pouco hoje, né?"
    V.maoD = null; maoCintura(V, 1); V.ik(-1, -150, -300 + Math.sin(t * 8) * 10); V.frente = [true, false]; desconfia(V, 0.6); sobrancelha(V, 0.7); V.palp = 0.35;
    V.boca = Math.sin(t * 15) > 0 ? 'aberta' : 'o'; V.lean = -0.1; V.headTilt = 0.08;
    naCabeca(st, V, 2.9, -40, 60);
  } else if (fase === 'reage') {   // "pouco?!" — ele não acredita, olhando a pilha de pratos
    N.exp = 'choque'; N.olhoTam = 1.35; N.boca = 'aberta'; N.olhar = [1, 0.8]; N.pupila = 0.5; N.ik(1, 120, -260); N.ik(-1, 70, -270); N.frente = [true, true];
    naCabeca(st, N, 2.8, 60, 60, -0.03, tremor(t, 0.05));
  } else {   // o interrogatório: a luz balançando em cima dele e ela servindo mais e mais
    hol = fase === 'interroga' ? sstep(C2.interroga, C2.interroga + 0.2, t) : 1 - sstep(C2.serve + 0.2, C2.serve + 0.6, t);
    desconfia(V, 0.8); V.boca = 'reta';
    N.exp = 'medo'; N.boca = 'tremendo'; N.suor = 1; N.olhar = [1, -0.2]; N.tremor = 0.3; N.ik(1, 90, -240); N.ik(-1, 60, -250); N.frente = [true, true];
    if (fase === 'serve') {
      const u = prog(t, C2.serve, c2.fim), n = Math.floor(u * 4.99), ph = (u * 5) % 1;
      comida = 0.2 + 0.2 * n + 0.2 * easeOut(clamp(ph * 3 - 1.2)); V.maoE = conchaMao(ph < 0.5 ? 1 : 0);
      maoEm(V, -1, PRATO[0] + 30 + Math.sin(ph * Math.PI) * 60, PRATO[1] - 80 - Math.sin(ph * Math.PI) * 60); V.exp = 'feliz'; V.boca = 'sorriso'; V.palp = 0; V.sob = [0, 0]; V.sobA = [0, 0];
      maoEm(N, 1, PRATO[0] + 20, PRATO[1] - 220 - Math.sin(t * 14) * 20); N.boca = 'aberta'; N.exp = 'preocupado';   // tenta impedir, educado
      shk = ph < 0.15 ? tremor(t, 0.04) : [0, 0];
      st.setCam(220, 1420, 1.7, 0, shk);
    } else st.setCam(220, 1410, lerp(1.9, 2.2, prog(t, C2.interroga, C2.serve)), Math.sin(t * 3) * 0.02);
  }
  cozinha(st, t, { fogo: 1, extra: c => {
    pilhaPratos(c, PRATO[0] + 120, PRATO[1], 4);
    if (comida > 0) { pratoVo(c, PRATO[0], PRATO[1], comida); vapor(c, PRATO[0], PRATO[1] - 60 - comida * 220, t, comida); } else ellipse(c, PRATO[0], PRATO[1], 120, 24, '#fbf8f0', { lw: 4 });
    cadeiraF(c, NX, CHAO + 10); N.draw(c, t); V.draw(c, t);
  } });
  tinta(st, '#fff0d0', 0.2, 'soft-light');
  if (hol > 0) { const lx = 540 + Math.sin(t * 3.2) * 120; holofote(st, lx, 900, 760, hol * 0.95); luz(st, lx, 900, 500, 'rgba(255,240,190,0.8)', 0.4 * hol); }
} }) };

// =============== CENA 3 — o pote misterioso ===============
const C3 = { procura: F('3a', 0.1), tira: F('3a', 0.36), mesa: F('3a', 0.56), abre: F('3a', 0.6), fiz: F('3a', 0.74), pausa: F('3a', 0.97), nao: L['3b'].inicio, ofende: F('3b', 0.45) };
const POTES = [[-0.4, '#e2473a'], [0.5, '#f4c430'], [-0.8, '#35a868'], [0.9, '#2f7fe0'], [-0.2, '#e86a8a'], [0.6, '#fbf8f0']];
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c3.inicio, 'gel'], [C3.procura, 'procura'], [C3.tira, 'tira'], [C3.mesa, 'mesa'], [C3.pausa, 'pausa'], [C3.nao, 'nao'], [C3.ofende, 'ofende']]);
  if (fase === 'gel' || fase === 'procura' || fase === 'tira') {   // na geladeira
    const GX = COZ.geladeira; let gel = sstep(c3.inicio + 0.1, c3.inicio + 0.45, t);
    base(V, GX - 130, t, 1); V.olhar = [0.6, 0]; V.rostoX = 8; V.boca = 'sorriso';
    let ext = null;
    if (fase === 'gel') { V.ik(1, 160, -300); V.frente = [false, true]; st.setCam(GX - 80, 1250, 1.45); }
    else if (fase === 'procura') {   // revirando a geladeira: potes voando por cima do ombro
      V.lean = 0.2; V.x = GX - 60; V.ik(1, 150 + Math.sin(t * 18) * 40, -320 + Math.cos(t * 18) * 40); V.ik(-1, 130 - Math.sin(t * 18) * 40, -260); V.olhar = [1, 0]; V.rostoX = 14; V.boca = 'o';
      ext = c => { const dt = t - C3.procura; POTES.forEach(([a, cor], i) => { const ph = ((dt * 1.3 + i / POTES.length) % 1); if (dt * 1.3 + i / POTES.length < 1) return; c.save(); c.translate(GX + 40 - ph * 520, CHAO - 520 - Math.sin(ph * Math.PI) * 380 + ph * ph * 300); c.rotate(ph * 6 * a); rrect(c, -30, -26, 60, 52, 8, cor, { lw: 3 }); rrect(c, -34, -34, 68, 12, 4, '#fbf8f0', { lw: 3 }); c.restore(); }); };
      st.setCam(GX - 120, 1300, 1.6, 0, tremor(t, 0.02));
    } else {   // achou: o pote de sorvete antigo, com mosquinha e tudo
      const u = prog(t, C3.tira, C3.mesa);
      V.x = GX - 160; V.maoD = poteMao(0, 0.9); V.ik(1, 90, -380 - 20 * easeBack(sstep(0, 0.3, u))); V.frente = [false, true]; V.exp = 'feliz'; V.boca = 'aberta'; V.olhar = [0.4, -0.8]; V.rostoY = -6; V.blush = 0.5;
      ext = c => { const [hx, hy] = V.mao(1); brilho(c, hx + 40, hy - 60, t, C3.tira + 0.1, 1.4); mosca(c, hx + 40, hy - 150, t); cheiroRuim(c, hx + 40, hy - 100, t, 0.8); };
      st.setCam(GX - 140, lerp(1200, 1150, u), lerp(1.7, 2.1, easeOut(u)));
    }
    cozinha(st, t, { geladeira: gel, mesa: false, extra: c => { V.draw(c, t); ext?.(c); } });
    luz(st, 700, 900, 700, 'rgba(220,240,255,0.6)', 0.5 * gel); tinta(st, '#fff0d0', 0.2, 'soft-light');
    return;
  }
  // na mesa: ela abre o pote devagar na frente dele
  netoSentado(N, t); N.barriga = 1.3; N.olhar = [1, 0]; N.rostoX = 10; N.boca = 'reta';
  base(V, VX, t, 1); V.olhar = [-1, 0.3]; V.rostoX = -10;
  let abre = 0, ext = null;
  const potePos = () => V.mao(-1);
  if (fase === 'mesa') {
    abre = easeInOut(sstep(C3.abre, C3.fiz - 0.1, t));
    V.maoE = poteMao(abre, 0.85); maoEm(V, -1, X - 190, COZ.MESA_Y + 80); V.ik(1, 30, -300 + abre * 40); V.frente = [true, true];
    V.boca = t > C3.fiz ? (Math.sin(t * 15) > 0 ? 'aberta' : 'sorriso') : 'o'; V.exp = t > C3.fiz ? 'feliz' : 'normal'; V.blush = t > C3.fiz ? 0.6 : 0.3;
    N.olhar = [1, 0.3]; N.palp = 0.2; N.exp = 'normal';
    if (t < C3.fiz) { const u = prog(t, C3.mesa, C3.fiz); st.setCam(X - 330, lerp(1450, 1420, u), lerp(1.8, 2.6, easeInOut(u))); }   // suspense
    else st.setCam(150, 1400, 1.75);
    ext = c => { const [hx, hy] = potePos(); if (abre > 0.6) { cheiroRuim(c, hx - 50, hy - 120, t, abre); mosca(c, hx - 50, hy - 200, t); } };
  } else if (fase === 'pausa') {   // pausa cômica: ele congelado, o olho tremendo
    abre = 1; V.maoE = poteMao(1, 0.85); maoEm(V, -1, X - 190, COZ.MESA_Y + 80); V.exp = 'feliz'; V.boca = 'sorriso'; V.frente = [true, false];
    N.exp = 'choque'; N.olhoTam = 1.2; N.boca = 'reta'; N.olhar = [0.8, 0.6]; N.pupila = 0.45; N.palp = 0.1 + 0.15 * Math.abs(Math.sin(t * 30));
    naCabeca(st, N, 3.3, 30, 60);
  } else if (fase === 'nao') {   // "não, vó, obrigado..."
    abre = 1; V.maoE = poteMao(1, 0.85); maoEm(V, -1, X - 190, COZ.MESA_Y + 80); V.frente = [true, false]; V.exp = 'normal'; V.boca = 'o'; sobrancelha(V, 0.6);
    N.headTilt = Math.sin(t * 16) * 0.12; N.boca = 'forcado'; N.exp = 'normal'; N.suor = 1; N.ik(1, 120, -250 + Math.sin(t * 14) * 14); N.ik(-1, 90, -240); N.frente = [true, true];
    st.setCam(240, 1410, 1.85);
  } else {   // ela fica ofendida: braços cruzados, vira a cara, nuvenzinha em cima da cabeça
    const k = sstep(C3.ofende, C3.ofende + 0.25, t);
    bracosCruzados(V); V.exp = 'fechado'; V.boca = 'bico'; V.headTilt = -0.2 * k; V.lean = 0.06 * k; V.olhar = [1, -0.4]; V.rostoX = 12 * k;
    N.exp = 'preocupado'; N.boca = 'aberta'; N.suor = 1; N.ik(1, 150, -250 + Math.sin(t * 10) * 14); N.frente = [false, true]; N.olhar = [1, 0]; N.lean = 0.06;
    ext = c => { poteSorvete(c, X - 140, PRATO[1], 1, 0.7); const [hx, hy] = V.cabeca(); const ny = hy - 170 + Math.sin(t * 3) * 6; c.save(); c.globalAlpha = k; for (let i = 0; i < 8; i++) { const u = (t * 2 + i / 8) % 1; line(c, [[hx - 60 + i * 17, ny + 20 + u * 90], [hx - 64 + i * 17, ny + 40 + u * 90]], 'rgba(120,160,230,0.9)', 4); } cloud(c, hx, ny, 0.8, '#6a7080', { stroke: OUT, seed: 7 }); c.restore(); };
    st.setCam(260, 1380, lerp(1.7, 1.9, prog(t, C3.ofende, c3.fim)));
  }
  cozinha(st, t, { extra: c => { pilhaPratos(c, PRATO[0] + 200, PRATO[1], 4); cadeiraF(c, NX, CHAO + 10); N.draw(c, t); V.draw(c, t); ext?.(c); } });
  tinta(st, '#fff0d0', 0.2, 'soft-light');
} }) };

// =============== CENA 4 — as sacolas ===============
// a torre de comida: [desenho, altura]
const ITENS = [[(c) => poteFeijao(c, 0, 0, 0.9), 70], [(c) => bolo(c, 0, 0, 0.8), 80], [(c) => frutas(c, 0, 0, 0.8), 64], [(c) => misterio(c, 0, 0, 0.9), 76], [(c) => poteSorvete(c, 0, 0, 0, 0.7), 74]];
function torre(c, x, y, de, ate, sway, t, solta = 0) {
  c.save(); c.translate(x, y);
  for (let i = de; i < ate; i++) { c.rotate(sway); const [fn, h] = ITENS[i]; if (i === ate - 1 && solta) { c.save(); c.translate(solta * 70, 0); c.rotate(solta * 0.5); fn(c); c.restore(); } else fn(c); c.translate(0, -h); }
  c.restore();
}
const C4 = { chega: F('4a', 0.22), sac: F('4a', 0.36), feijao: F('4a', 0.52), bolo: F('4a', 0.62), frutas: F('4a', 0.7), mist: F('4a', 0.8), quase: F('4a', 0.92), naoPrecisa: L['4b'].inicio, mais: F('4b', 0.35), empurra: F('4b', 0.7) };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.35, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'tchau'], [C4.chega, 'chega'], [C4.sac, 'entrega'], [C4.naoPrecisa, 'naoPrecisa'], [C4.empurra, 'empurra']]);
  const PX = COZ.porta, NX4 = PX + 300;
  base(N, NX4, t); N.barriga = 0.6; base(V, NX4 + 330, t, 1);
  N.olhar = [1, 0]; N.rostoX = 10; V.olhar = [-1, 0]; V.rostoX = -10;
  // quantos itens ele já tem / quantas sacolas
  const sac = [C4.sac, C4.sac + 0.18, C4.sac + 0.36].filter(a => t > a).length;
  const nItens = [C4.feijao, C4.bolo, C4.frutas, C4.mist, C4.mais].filter(a => t > a).length;
  const sway = Math.sin(t * 5) * (0.015 + 0.012 * nItens) + (t > C4.quase && t < C4.quase + 0.7 ? Math.sin((t - C4.quase) * 9) * 0.06 : 0);
  let porta = 1, camX = NX4 + 100, camY = 1280, zoom = 1.45, shk = [0, 0];
  if (fase === 'tchau') {   // de mochila, se despedindo
    N.maoE = null; N.ik(1, 80, -420 + Math.sin(t * 12) * 30); N.frente = [false, true]; N.exp = 'feliz'; N.boca = 'sorriso'; V.x = NX4 + 1100;
    N.d.extraTras = (c) => { for (const k of [-1, 1]) line(c, [[k * 30, -238], [k * 34, -160]], '#c83a2a', 10); };
    camX = NX4 + 60; zoom = 1.7;
  } else {
    N.d.extraTras = null;
    if (fase === 'chega') {   // ela vem com uma montanha de coisas
      const u = prog(t, C4.chega, C4.sac); V.x = lerp(NX4 + 900, NX4 + 330, easeOut(u)); anda(V, t, 10);
      N.exp = 'choque'; N.olhoTam = 1.3; N.boca = 'aberta'; N.olhar = [1, -0.4]; N.ik(1, 70, -360); N.frente = [false, true];
      camX = lerp(NX4 + 500, NX4 + 180, easeOut(u)); zoom = 1.45;
    }
    // ele: braços pra frente segurando a torre, sacolas penduradas
    if (fase !== 'chega') {
      N.ik(1, 110, -170); N.ik(-1, -70, -150); N.frente = [true, false]; N.exp = 'preocupado'; N.boca = 'reta'; N.olhar = [0.2, -0.8]; N.rostoY = -6; N.lean = -sway * 1.5;
      if (t > C4.mist && t < C4.quase) { N.olhar = [0.1, -1]; N.headTilt = 0.18; N.boca = 'torto'; N.exp = 'normal'; }   // "o que é isso?"
      if (t > C4.quase && t < C4.quase + 0.7) { N.exp = 'medo'; N.boca = 'aberta'; N.pernas = null; N.jump = Math.abs(Math.sin((t - C4.quase) * 9)) * 16; shk = tremor(t, 0.03); }
    }
    // ela entrega item por item
    V.ik(1, 150, -200); V.ik(-1, 130, -180); V.frente = [true, true]; V.exp = 'feliz'; V.boca = Math.sin(t * 14) > 0 ? 'aberta' : 'sorriso'; V.blush = 0.5;
    if (fase === 'naoPrecisa') {   // ele tenta dizer que não precisa; ela ainda põe mais um pote em cima
      N.headTilt = Math.sin(t * 14) * 0.1; N.boca = 'aberta'; N.exp = 'normal';
      if (t > C4.mais - 0.4 && t < C4.mais) { V.ik(1, -180, -480); V.ik(-1, -150, -470); V.jump = 20; }
      V.boca = 'sorriso'; V.exp = 'feliz';
    }
    if (fase === 'empurra') {   // tapinha na bochecha e "vai com Deus": ela empurra ele pela porta e dá tchau
      const u = prog(t, C4.empurra, c4.fim);
      N.x = NX4 - 260 * easeIn(u); anda(N, t, 8); N.ik(1, 110, -170); N.ik(-1, -70, -150); N.frente = [true, false];
      V.x = NX4 + 330 - 160 * easeOut(sstep(0, 0.4, u)); V.ik(1, 120, -440 + Math.sin(t * 12) * 40); V.ik(-1, -40, -170); V.frente = [false, true]; V.boca = 'sorriso'; V.exp = 'feliz';
      camX = NX4 + 20; zoom = 1.5;
    } else if (fase !== 'chega') { camX = NX4 + 120; zoom = lerp(1.55, 1.75, prog(t, C4.sac, c4.fim)); camY = 1240; }
  }
  st.setCam(camX, camY, zoom, 0, shk);
  cozinha(st, t, { porta, mesa: true, extra: c => {
    V.draw(c, t);
    // o que ela ainda segura (o que falta entregar)
    const [vx, vy] = [V.x + 150 * V.s, V.y - 190 * V.s];
    if (fase === 'chega' || (fase === 'entrega' && sac < 3)) for (let k = sac; k < 3; k++) sacola(c, V.x + 60 + (k - 1) * 70, V.y - 40, ['#fbf8f0', '#f4e0a8', '#c8e8f0'][k], k, 0.7);
    if (fase === 'chega' || fase === 'entrega') torre(c, vx, vy, nItens, 4, Math.sin(t * 6) * 0.02, t);
    N.draw(c, t);
    if (fase !== 'tchau' && fase !== 'chega') {
      const [hdx, hdy] = N.mao(1), [hex, hey] = N.mao(-1);
      for (let k = 0; k < sac; k++) { const desliza = k === 2 ? sstep(C4.mist, C4.naoPrecisa, t) : 0; const [bx, by] = k < 2 ? [hex + (k - 0.5) * 50, hey] : [lerp((N.x + hdx) / 2, hdx - 20, desliza), lerp(hdy - 10, hdy + 30, desliza)]; sacola(c, bx, by + 110, ['#fbf8f0', '#f4e0a8', '#c8e8f0'][k], k, 0.7); }
      const solta = t > C4.quase && t < C4.quase + 0.7 ? Math.sin((t - C4.quase) / 0.7 * Math.PI) * 0.9 : 0;
      torre(c, hdx + 10, hdy - 8, 0, nItens, sway, t, solta);
    }
  } });
  tinta(st, '#fff0d0', 0.2, 'soft-light'); luz(st, 300, 900, 800, 'rgba(255,230,170,0.5)', 0.5);
} }) };

// =============== CENA 5 — a infância ===============
const C5 = { come: F('5a', 0.45), bonito: L['5b'].inicio - 0.2, limpa: F('5b', 0.15) };
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const u = prog(t, c5.inicio, c5.fim), KX = NX + 60;
  NK.reset(); sentado(NK, KX, COZ.SEAT - 40, 70); NK.piscar = pisca(t); NK.headY = respira(t); NK.olhar = [1, -0.3]; NK.rostoX = 10; NK.exp = 'feliz';
  base(V, VX - 40, t, 1); V.passado = true; V.olhar = [-1, 0.5]; V.rostoX = -10; V.exp = 'feliz'; V.boca = 'sorriso'; V.blush = 0.5;
  let comida = 0.4;
  if (t < C5.come) {   // ela enche o prato dele, ele conta alguma coisa todo animado
    const ph = (t * 1.4) % 1; V.maoE = conchaMao(ph < 0.5 ? 1 : 0); maoEm(V, -1, PRATO[0] + 70 + Math.sin(ph * Math.PI) * 60, PRATO[1] - 50 - Math.sin(ph * Math.PI) * 40);
    comida = 0.3 + 0.5 * prog(t, c5.inicio, C5.come); NK.boca = Math.sin(t * 13) > 0 ? 'aberta' : 'sorriso'; NK.ik(1, 140, -300 + Math.sin(t * 8) * 30); NK.frente = [false, true];
    st.setCam(lerp(250, 300, u), 1450, lerp(1.7, 1.85, u));
  } else if (t < C5.limpa) {   // ele come feliz, balançando as perninhas
    comida = 0.8; NK.maoD = colherMao(); const m = Math.max(0, Math.sin(t * 6)); NK.ik(1, lerp(140, 30, m), lerp(-200, -300, m)); NK.frente = [false, true]; NK.boca = m > 0.7 ? 'meia' : 'sorriso'; NK.blush = 0.5;
    NK.pernas[0].p[0] = -44 + Math.sin(t * 6) * 16; NK.pernas[1].p[0] = 44 - Math.sin(t * 6) * 16;
    V.ik(-1, -60, -170); V.ik(1, 40, -150); V.exp = 'feliz'; V.headTilt = 0.08 + Math.sin(t * 2) * 0.04;
    st.setCam(lerp(260, 290, u), 1450, lerp(1.85, 2.0, u));
  } else {   // ela limpa o cantinho da boca dele com o guardanapo e sorri
    comida = 0.6; const k = sstep(C5.limpa, C5.limpa + 0.6, t);
    V.maoE = guardanapoMao(); const [hx, hy] = NK.cabeca(); maoEm(V, -1, lerp(hx + 140, hx + 36, k) + Math.sin(t * 9) * 6 * k, hy + 40); V.lean = -0.08 * k; V.exp = k > 0.5 ? 'fechado' : 'feliz';
    NK.exp = 'fechado'; NK.boca = 'sorriso'; NK.headTilt = -0.1 * k; NK.blush = 0.7; NK.olhar = [1, 0];
    const v = prog(t, C5.limpa, c5.fim); st.setCam(lerp(290, 250, v), lerp(1450, 1420, v), lerp(2.0, 2.4, easeInOut(v)));
  }
  cozinha(st, t, { hora: 'tarde', extra: c => { pratoVo(c, PRATO[0] + 40, PRATO[1], comida * 0.6, 0.7); vapor(c, PRATO[0] + 40, PRATO[1] - 60 - comida * 100, t, 0.8); cadeiraF(c, KX, CHAO + 10); NK.draw(c, t); V.draw(c, t); } });
  luz(st, 900, 700, 900, 'rgba(255,200,130,0.6)', 0.7); memoria(st, 0.9); tinta(st, '#ffd8a0', 0.12, 'soft-light');
} }) };

// =============== CENA 6 — o tempo passou ===============
const C6 = { rotina: F('6a', 0.12), comidas: F('6a', 0.4), perguntas: F('6a', 0.52), insiste: F('6a', 0.64), volta: F('6a', 0.77), anos: L['6b'].inicio, ve: F('6b', 0.35), volta2: F('6b', 0.85) };
export const c6 = { inicio: c5.fim, fim: L['7a'].inicio - 0.3, criar: st => {
  const m1 = c1.criar(st), m2 = c2.criar(st), m4 = c4.criar(st);
  return { desenhar(t) {
    // flashes de memória: as comidas, as perguntas, a insistência
    const flash = (a, b, cena, ts) => { if (t >= a && t < b) { cena.desenhar(ts + (t - a) * 0.4); memoria(st, 1); tinta(st, '#ffffff', 0.35 * (1 - sstep(a, a + 0.25, t)), 'screen'); st.vignette(0.5); return true; } return false; };
    if (flash(C6.comidas, C6.perguntas, m1, C1.pergunta + 0.3)) return;
    if (flash(C6.perguntas, C6.insiste, m2, L['2c'].inicio + 0.2)) return;
    if (flash(C6.insiste, C6.volta, m4, C4.mist + 0.1)) return;
    const AX = NX + 10;
    NA.reset(); sentado(NA, AX, COZ.SEAT, CHAO + 10 - COZ.SEAT); NA.piscar = pisca(t); NA.headY = respira(t); NA.olhar = [1, 0]; NA.rostoX = 10; NA.boca = 'sorriso';
    base(V, VX, t, 1); V.olhar = [-1, 0.4]; V.rostoX = -10; V.boca = 'sorriso'; V.exp = 'feliz'; V.blush = 0.4;
    let prato = 1, kid = 0;
    if (t < C6.comidas) {   // cresceu: chega com o celular na mão, a rotina corrida; ela traz o prato
      const u = prog(t, c6.inicio, C6.comidas);
      NA.maoD = (c, s) => { c.save(); c.rotate(-0.2 * s); rrect(c, -20, -66, 40, 72, 7, '#16161c', { lw: 4 }); rrect(c, -15, -60, 30, 58, 3, '#bfe0ff', { stroke: null }); c.restore(); };
      NA.ik(1, 60, -280); NA.frente = [false, true]; NA.olhar = [0.4, 0.8]; NA.rostoY = 8; NA.boca = 'reta'; NA.palp = 0.3;
      prato = sstep(0.4, 0.8, u); if (u < 0.8) { V.maoE = (c) => { c.save(); c.translate(-30, 0); pratoVo(c, 0, 0, 0.3, 0.6); c.restore(); }; maoEm(V, -1, lerp(X + 120, PRATO[0] + 70, easeInOut(sstep(0, 0.8, u))), PRATO[1] + 20); prato = 0; }
      st.setCam(lerp(380, 300, u), 1420, lerp(1.45, 1.7, easeInOut(u)));
    } else if (t < C6.anos) {   // ...e percebe: larga o celular e olha pra ela com carinho
      const u = prog(t, C6.volta, C6.anos);
      NA.olhar = [1, -0.3]; NA.boca = 'sorriso'; NA.mareja = sstep(0.3, 1, u) * 0.8; NA.ik(1, 90, -250); NA.ik(-1, -30, -160); V.headTilt = 0.08; V.ik(1, 40, -160); V.ik(-1, -60, -170);
      st.setCam(lerp(250, 280, u), 1400, lerp(1.9, 2.15, easeInOut(u)));
    } else {   // "não importa quantos anos você tenha": pra ela, ali ainda está o menino
      const u = prog(t, C6.anos, c6.fim); kid = win(t, C6.ve, C6.ve + 0.5, C6.volta2 - 0.4, C6.volta2);
      V.headTilt = 0.1; V.exp = u > 0.6 ? 'fechado' : 'feliz'; V.mareja = 0.6; NA.mareja = 0.8; NA.olhar = [1, -0.3]; NA.ik(1, 90, -250); NA.ik(-1, -30, -160);
      naCabeca(st, V, lerp(2.0, 2.4, easeInOut(u)), -150, 80);
    }
    cozinha(st, t, { hora: 'tarde', extra: c => {
      if (prato > 0) { pratoVo(c, PRATO[0] + 40, PRATO[1], 0.45 * prato, 0.7); vapor(c, PRATO[0] + 40, PRATO[1] - 110, t, prato); }
      cadeiraF(c, AX, CHAO + 10);
      if (kid < 1) { c.save(); c.globalAlpha = 1 - kid; NA.draw(c, t); c.restore(); }
      if (kid > 0) { NK.reset(); sentado(NK, AX + 50, COZ.SEAT - 40, 70); NK.olhar = [1, -0.3]; NK.rostoX = 10; NK.exp = 'feliz'; NK.boca = 'sorriso'; NK.blush = 0.5; NK.alpha = kid; NK.draw(c, t); }
      V.draw(c, t);
    } });
    luz(st, 900, 700, 900, 'rgba(255,200,130,0.55)', 0.6); tinta(st, '#ffb070', 0.22, 'soft-light'); if (kid > 0) memoria(st, kid * 0.7);
  } };
} };

// =============== CENA 7 — o abraço final ===============
const C7 = { abraco: F('7a', 0.35), afasta: L['7b'].inicio - 0.3 };
export const c7 = { inicio: c6.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const XM = X - 160;
  base(V, XM, t, 1);
  if (t < C7.abraco) {   // ele levanta da cadeira e vai até ela
    const u = prog(t, c7.inicio, C7.abraco);
    base(NA, lerp(NX + 10, XM - 120, easeInOut(sstep(0.15, 1, u))), t); if (u > 0.2 && u < 0.9) anda(NA, t, 7); NA.olhar = [1, 0]; NA.rostoX = 10; NA.boca = 'sorriso'; NA.mareja = 0.6;
    if (u < 0.2) { sentado(NA, NX + 10, COZ.SEAT - 40 * sstep(0, 0.2, u), CHAO + 10 - COZ.SEAT); NA.lean = 0.1; }
    V.olhar = [-1, 0]; V.rostoX = -10; V.boca = 'o'; V.exp = 'normal'; if (u > 0.5) { V.boca = 'sorriso'; V.exp = 'feliz'; V.ik(-1, -130, -280); V.ik(1, 120, -280); V.frente = [false, false]; }
    st.setCam(lerp(250, XM - 40, easeInOut(u)), 1410, lerp(1.7, 2.0, easeInOut(u)));
    cozinha(st, t, { hora: 'tarde', extra: c => { pratoVo(c, PRATO[0] + 40, PRATO[1], 0.4, 0.7); if (u < 0.2) cadeiraF(c, NX + 10, CHAO + 10); else cadeiraF(c, NX + 10, CHAO + 10); NA.draw(c, t); V.draw(c, t); } });
  } else {   // o abraço demorado; ela faz carinho nas costas dele; a câmera se afasta devagar
    const k = sstep(C7.abraco, C7.abraco + 0.5, t), v = prog(t, C7.afasta, T.duracao);
    base(NA, XM - 105, t); NA.semBracos = true; NA.exp = 'fechado'; NA.boca = 'sorriso'; NA.headTilt = 0.34 * k; NA.lean = 0.08 * k; NA.headY = 16 * k; NA.blush = 0.3;
    V.headTilt = -0.2 * k; V.exp = t > C7.abraco + 1.5 ? 'fechado' : 'feliz'; V.olhar = [-1, -0.5]; V.rostoX = -10; V.boca = 'sorriso'; V.mareja = sstep(C7.abraco + 0.5, C7.abraco + 1.5, t); V.blush = 0.55;
    V.ik(-1, -120, -230 + Math.sin(t * 2.4) * 18); V.ik(1, 60, -200); V.frente = [true, false];   // tapinhas carinhosos nas costas dele
    st.setCam(lerp(XM - 30, X - 60, easeInOut(v)), lerp(1400, 1250, easeInOut(v)), lerp(2.4, 1.0, easeInOut(v)));
    cozinha(st, t, { hora: 'tarde', extra: c => { pratoVo(c, PRATO[0] + 40, PRATO[1], 0.4, 0.7); vapor(c, PRATO[0] + 40, PRATO[1] - 110, t, 0.8); cadeiraF(c, NX + 10, CHAO + 10);
      NA.draw(c, t); V.draw(c, t); NA.semBracos = false; NA.bracos(0, 0, 0, 0); NA.ik(1, 200, -160); NA.ik(-1, 70, -150); NA.drawArms(c, t); } });
  }
  tinta(st, '#ffb070', 0.3, 'soft-light'); luz(st, 540, 700, 900, 'rgba(255,200,130,0.55)', 0.7);
} }) };
