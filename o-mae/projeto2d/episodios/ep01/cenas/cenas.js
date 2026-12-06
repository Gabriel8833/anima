// MÃE — comédia emocional vertical (cenas 1 a 8)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, easeBack, TAU, rng, shake } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, sparkle, cloud } from '../../../motor/desenho.js';
import { rua, folhas } from '../../../cenarios/bairro.js';
import { CHAO, CASA, casa, fachada, chuva, nuvemChuva, respingoChao, mercado, balcaoCaixa, mesaCozinha, pratoCheio, vapor, caderno, cama, cacos,
  controleMao, blusaMao, cacosMao, colherMao, sacolaMao, bolsaMae, tinta, luz, memoria } from '../../../cenarios/casa.js';
import { maeH, filhoM, filhoTeen, filhoKid } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;

const M = maeH(), MS = maeH(), FI = filhoM(), FB = filhoM(true), FT = filhoTeen(), FK = filhoKid();
for (const Q of [M, MS, FI, FB, FT, FK]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; Q.vento = 0; return Q; }; }
MS.d.capa = '#1a1a1a';

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [a, fn] of lista) if (t >= a) r = fn; return r; };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 3.9, o = 0) => ((t + o) % f) < 0.12 ? 1 : 0;
const respira = t => Math.sin(t * 1.6) * 2;
const tremor = (t, a) => shake(t, a, 30);
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
function anda(Q, t, vel = 8) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.25, 0.3, 0.2 - sw * 0.25, 0.3); }
function sentado(Q, x, yAssento, pes) { Q.x = x; Q.y = yAssento + 156 * Q.s; Q.semSombra = true; Q.walk = null; Q.pernas = [perna(-44, (pes - 156 * Q.s) / Q.s - 4, -42, -140), perna(44, (pes - 156 * Q.s) / Q.s - 4, 42, -140)]; }
function naCabeca(st, Q, zoom, dx = 0, dy = 0, rot = 0, shk = [0, 0]) { const [hx, hy] = Q.cabeca(); st.setCam(hx + dx, hy + dy, zoom, rot, shk); }
function base(Q, x, t, o = 0) { Q.reset(); Q.x = x; Q.y = CHAO; Q.piscar = pisca(t, 3.9, o); Q.headY = respira(t + o); return Q; }
function bracosCruzados(Q) { Q.ik(1, -34, -190, true); Q.ik(-1, 34, -182, true); Q.frente = [true, true]; }
function maoCintura(Q, side = 1) { Q.ik(side, side * 70, -150); }
function sobrancelha(Q, k = 1) { Q.sob = [2, -12 * k]; Q.sobA = [0.12, 0.35 * k]; Q.palp = 0.3 * k; }   // sobrancelha levantada de quem já sabe
function brilho(c, x, y, t, t0) { const k = win(t, t0, t0 + 0.1, t0 + 0.4, t0 + 0.8); if (k > 0) { sparkle(c, x, y, 40 * k, '#fff6c0', k); glow(c, x, y, 120, '#fff0a0', 0.6 * k); } }
function roupasVoando(c, x, y, t, t0, n = 6) { const dt = t - t0; if (dt < 0 || dt > 1.6) return; const r = rng(3); for (let i = 0; i < n; i++) { const ph = (dt * 1.6 + i / n) % 1, a = -Math.PI * (0.2 + r() * 0.6), v = 500 + r() * 300; c.save(); c.translate(x + Math.cos(a) * v * ph, y + Math.sin(a) * v * ph + 700 * ph * ph); c.rotate(ph * 8 + i); rrect(c, -40, -26, 80, 52, 12, ['#e2473a', '#2f7fe0', '#f4c430', '#8a5ad8', '#35a868', '#fbf7ef'][i % 6], { lw: 4 }); c.restore(); } }

// =============== CENA 1 — a mãe inexplicável ===============
const C1 = { manda: L['1b'].inicio, gaveta: L['1c'].inicio - 0.1, armario: F('1c', 0.25), revira: F('1c', 0.46), naoTem: F('1c', 0.7), aparece: L['1d'].inicio - 0.15, pega: F('1d', 0.72), cego: L['1e'].inicio - 0.1, paralisa: F('1e', 0.5) };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[0, 'abre'], [C1.manda, 'manda'], [C1.gaveta, 'gaveta'], [C1.armario, 'armario'], [C1.revira, 'revira'], [C1.naoTem, 'naoTem'], [C1.aparece, 'aparece'], [C1.cego, 'cego'], [C1.paralisa, 'paralisa']]);
  let gav = 0, shk = [0, 0], extra = null, desf = 1;
  base(M, 700, t, 1); base(FI, 300, t);
  if (['gaveta', 'armario', 'revira', 'naoTem'].includes(fase)) M.x = 3150;   // ela está na cozinha
  if (fase === 'abre' || fase === 'manda') {   // ela, firme, manda o filho pegar alguma coisa; ele no sofá, no celular
    sentado(FI, CASA.sofa - 40, 1540, CHAO + 10 - 1540); FI.olhar = [0.3, 0.8]; FI.rostoY = 8; FI.ik(1, 30, -190); FI.ik(-1, -30, -186); FI.boca = 'reta';
    FI.maoD = (c) => rrect(c, -18, -60, 36, 64, 6, '#2a2a34', { lw: 3 });
    M.x = 760; maoCintura(M, 1); M.olhar = [-0.7, 0.2]; M.rostoX = -10; M.boca = 'sorriso';
    if (fase === 'manda') { M.ik(-1, -170, -250); M.boca = 'aberta'; FI.olhar = [0.8, 0]; FI.rostoX = 10; FI.palp = 0.45; FI.boca = 'torto'; }
    const u = prog(t, 0, C1.gaveta); st.setCam(lerp(420, 520, u), lerp(1300, 1360, u), lerp(1.25, 1.55, easeInOut(u)));
  } else if (fase === 'gaveta') {   // procura na gaveta: roupas voando
    FI.x = CASA.comoda - 20; gav = 1; FI.ik(1, 80, -150 + Math.sin(t * 20) * 20); FI.ik(-1, -60, -150 - Math.sin(t * 20) * 20); FI.frente = [true, true]; FI.olhar = [0, 1]; FI.rostoY = 10; FI.boca = 'reta'; FI.exp = 'preocupado';
    extra = c => roupasVoando(c, CASA.comoda, CHAO - 260, t, C1.gaveta + 0.2);
    st.setCam(CASA.comoda, 1430, 2.0, 0.02);
  } else if (fase === 'armario') {   // olha em cima do armário, na ponta dos pés
    FI.x = CASA.armario + 40; FI.jump = 26 + Math.abs(Math.sin(t * 9)) * 18; FI.ik(1, 50, -420); FI.ik(-1, -50, -410); FI.olhar = [0, -1]; FI.rostoY = -10; FI.exp = 'preocupado'; FI.boca = 'reta';
    st.setCam(CASA.armario + 20, 1120, 1.7, -0.03);
  } else if (fase === 'revira') {   // revira a casa inteira (as almofadas voando)
    FI.x = CASA.sofa + 60; FI.ik(1, 120, -200 + Math.sin(t * 24) * 40); FI.ik(-1, -120, -200 - Math.sin(t * 24) * 40); FI.exp = 'medo'; FI.boca = 'aberta'; FI.suor = 1; FI.lean = Math.sin(t * 12) * 0.1;
    extra = c => roupasVoando(c, CASA.sofa, CHAO - 200, t, C1.revira, 8);
    shk = tremor(t, 0.15); st.setCam(CASA.sofa + 60, 1400, 1.6, Math.sin(t * 10) * 0.02, shk);
  } else if (fase === 'naoTem') {   // "Mãe, não tem!" gritando para a cozinha
    FI.x = 700; FI.ik(1, 40, -300); FI.ik(-1, -40, -300); FI.frente = [true, true]; FI.boca = 'grito'; FI.exp = 'normal'; FI.olhar = [1, -0.2]; FI.rostoX = 12; FI.headTilt = -0.12; FI.jump = Math.abs(Math.sin(t * 10)) * 6;
    naCabeca(st, FI, 2.6, 60, 60);
  } else if (fase === 'aparece' || fase === 'cego' || fase === 'paralisa') {   // ela chega e acha em dois segundos
    const u = prog(t, C1.aparece, C1.cego);
    M.x = lerp(CASA.comoda + 500, CASA.comoda + 120, easeOut(sstep(0, 0.35, u))); if (u < 0.35) anda(M, t, 7);
    M.olhar = [-0.6, 0.6]; M.rostoX = -8; M.boca = 'reta';
    FI.x = CASA.comoda - 260; FI.olhar = [1, 0.4]; FI.rostoX = 10; FI.boca = 'o'; FI.exp = 'normal';
    gav = sstep(0.38, 0.5, u);
    if (u > 0.45) { M.ik(-1, -110, -170); M.frente = [true, false]; }
    if (t > C1.pega) { M.ik(-1, -60, -260); M.maoE = controleMao(); M.boca = 'sorriso'; FI.exp = 'choque'; FI.boca = 'aberta'; }
    extra = c => { const [hx, hy] = M.mao(-1); brilho(c, hx, hy - 40, t, C1.pega); };
    if (fase === 'aparece') st.setCam(CASA.comoda - 40, 1440, 1.6);
    else if (fase === 'cego') {   // "Você é cego, menino?" — olhar de reprovação
      M.maoE = controleMao(); M.ik(-1, -120, -230); M.frente = [false, false]; maoCintura(M, 1); sobrancelha(M, 1); M.boca = 'aberta'; M.olhar = [-1, 0]; M.rostoX = -12; M.headTilt = 0.06;
      naCabeca(st, M, 2.8, -60, 60);
    } else {   // ele paralisado, sem entender
      FI.exp = 'choque'; FI.olhoTam = 1.3; FI.boca = 'aberta'; FI.pupila = 0.55; FI.tremor = 0.4; FI.suor = 1; FI.ik(1, 50, -160); FI.ik(-1, -50, -160);
      naCabeca(st, FI, lerp(2.6, 3.4, easeOut(prog(t, C1.paralisa, c1.fim))), 0, 40, 0, tremor(t, 0.06));
    }
  }
  casa(st, t, { gaveta: gav, desf, extra: c => { FI.draw(c, t); M.draw(c, t); extra?.(c); } });
  tinta(st, '#fff0d0', 0.18, 'soft-light');
} }) };

// =============== CENA 2 — o pressentimento ===============
const C2 = { beijo: F('2a', 0.68), sai: F('2a', 0.9), rua: L['2b'].inicio - 0.1, nuvem: F('2b', 0.32), molhado: F('2b', 0.62), janela: F('2b', 0.78) };
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'porta'], [C2.rua, 'rua'], [C2.nuvem, 'nuvem'], [C2.janela, 'janela']]);
  if (fase === 'porta') {   // ela segura o braço dele, preocupada; ele sorri, dá um beijo e sai
    const u = prog(t, c2.inicio, C2.rua);
    base(FI, CASA.portaRua - 230, t); base(M, CASA.portaRua - 420, t, 2);
    FI.maoD = (c) => { rrect(c, -30, -20, 60, 70, 12, '#e2473a', { lw: 4 }); };   // mochila na mão
    FI.ik(1, 50, -170); FI.olhar = [-1, 0]; FI.rostoX = -10; FI.boca = 'sorriso';
    M.ik(1, 150, -190); M.frente = [false, true]; M.olhar = [1, 0]; M.rostoX = 10; M.exp = 'preocupado'; M.boca = 'reta'; M.sob = [-6, -6]; M.headTilt = Math.sin(t * 3) * 0.04;
    let porta = 0;
    if (t > C2.beijo) { const k = win(t, C2.beijo, C2.beijo + 0.15, C2.sai - 0.1, C2.sai); FI.lean = -0.14 * k; FI.headTilt = -0.15 * k; FI.boca = k > 0.5 ? 'bico' : 'sorriso'; M.blush = 0.22 + 0.4 * k; M.exp = k > 0.5 ? 'fechado' : 'preocupado'; M.boca = 'sorriso'; }
    if (t > C2.sai) { porta = sstep(C2.sai, C2.sai + 0.3, t); FI.x += (t - C2.sai) * 500; anda(FI, t, 10); M.ik(1, 60, -190); M.exp = 'preocupado'; M.boca = 'triste'; }
    st.setCam(CASA.portaRua - 300, lerp(1330, 1300, u), lerp(1.75, 2.1, easeInOut(u)));
    casa(st, t, { portaRua: porta, extra: c => { M.draw(c, t); FI.draw(c, t); } });
    tinta(st, '#fff0d0', 0.18, 'soft-light');
    return;
  }
  if (fase === 'rua' || fase === 'nuvem') {   // na rua, feliz... e uma nuvem de chuva só em cima dele
    const x = 600 + (t - C2.rua) * 150 * (t < C2.molhado ? 1 : 0.15);
    base(FI, x, t); FI.maoD = (c) => { rrect(c, -30, -20, 60, 70, 12, '#e2473a', { lw: 4 }); };
    let nk = 0;
    if (fase === 'rua' || t < C2.molhado) { anda(FI, t, 8); FI.boca = 'bico'; FI.exp = 'feliz'; FI.ik(1, 50, -170); }
    if (fase === 'nuvem') { nk = sstep(C2.nuvem, C2.nuvem + 0.5, t); FI.olhar = [0, -1]; FI.rostoY = -8; if (t > C2.molhado) { FI.walk = null; FI.exp = 'preocupado'; FI.boca = 'triste'; FI.palp = 0.45; FI.squash = 0.04; FI.ik(1, 40, -150); FI.ik(-1, -40, -150); } else { FI.exp = 'choque'; FI.boca = 'o'; } }
    const molh = sstep(C2.molhado - 0.3, C2.molhado, t);
    st.setCam(x + 30, lerp(1330, 1250, nk), lerp(1.5, 1.35, nk));
    rua(st, t, { hora: 3, tenis: false, extra: c => {
      FI.draw(c, t);
      if (molh > 0) { c.save(); c.globalAlpha = 0.35 * molh; const [hx, hy] = FI.cabeca(); ellipse(c, hx, hy - 40, 90, 40, '#2a4a8a', { stroke: null }); c.restore(); for (let i = 0; i < 4; i++) { const u = (t * 1.4 + i / 4) % 1; c.save(); c.globalAlpha = molh * (1 - u); ellipse(c, FI.x - 60 + i * 40, CHAO - 200 + u * 200, 6, 10, '#9ac8ff', { lw: 2 }); c.restore(); } }
      if (nk > 0) { const nx = lerp(FI.x + 700, FI.x, easeOut(nk)), ny = FI.y - 620; chuva(c, nx - 200, nx + 200, ny + 40, CHAO + 10, t, sstep(C2.nuvem + 0.4, C2.nuvem + 0.6, t)); nuvemChuva(c, nx, ny, 2.2, t); respingoChao(c, nx - 200, nx + 200, CHAO, t, sstep(C2.nuvem + 0.5, C2.nuvem + 0.8, t)); }
    } });
    tinta(st, '#5a6a8a', 0.35 * nk, 'multiply');
    return;
  }
  // a mãe na janela, com cara de quem já sabia
  const u = prog(t, C2.janela, c2.fim);
  base(M, 540, t, 3); M.y = 1520; bracosCruzados(M); sobrancelha(M, 0.8); M.boca = 'lado'; M.olhar = [0.2, 0]; M.headTilt = Math.sin(t * 5) * 0.05;
  st.setCam(540, lerp(1180, 1150, u), lerp(1.35, 1.55, u));
  fachada(st, t, { clima: 'chuva', personagem: c => M.draw(c, t) });
  st.mundo(c => chuva(c, -400, 1500, 0, 2000, t, 0.8, 9));
  tinta(st, '#6a7aa0', 0.25, 'multiply');
} }) };

// =============== CENA 3 — mãe descobre tudo ===============
const C3 = { braco: F('3a', 0.25), sua: F('3a', 0.5), entrega: F('3a', 0.78) };
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.15, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c3.inicio, 'dois'], [C3.braco, 'mae'], [C3.sua, 'sua'], [C3.entrega, 'entrega']]);
  base(FI, 700, t); base(M, 420, t, 1);
  FI.ik(1, -20, -150); FI.ik(-1, 20, -150); FI.maoD = cacosMao(); FI.olhar = [-0.6, 0]; FI.rostoX = -8; FI.boca = 'forcado'; FI.sorrisoW = 0.9;   // mãos para trás escondendo os cacos
  FI.frente = [false, false]; if (fase !== 'entrega') FI.semBracos = true;   // mãos escondidas nas costas
  bracosCruzados(M); M.olhar = [1, 0]; M.rostoX = 10; M.boca = 'reta';
  if (fase === 'dois') { const u = prog(t, c3.inicio, C3.braco); st.setCam(570, 1330, lerp(1.6, 1.85, u)); }
  else if (fase === 'mae') { const u = prog(t, C3.braco, C3.sua); sobrancelha(M, easeOut(u)); naCabeca(st, M, lerp(2.6, 3.1, u), 20, 60); }
  else if (fase === 'sua') { FI.suor = 1; FI.tremeSorriso = 1; FI.olhar = [Math.sin(t * 7) > 0 ? 1 : 0.2, -0.6]; FI.rostoX = 6; FI.pupila = 0.55; FI.blush = 0.6; FI.tremor = 0.25; naCabeca(st, FI, 3.0, 0, 70, 0, tremor(t, 0.03)); sobrancelha(M, 1); }
  else {   // entrega a verdade: mostra os cacos do vaso
    const k = sstep(C3.entrega, C3.entrega + 0.25, t); sobrancelha(M, 1);
    FI.ik(1, lerp(-20, 30, k), lerp(-150, -200, k)); FI.ik(-1, lerp(20, -30, k), lerp(-150, -196, k)); FI.frente = [true, true]; FI.boca = 'torto'; FI.exp = 'preocupado'; FI.olhar = [-0.6, 0.5]; FI.suor = 1; FI.headY = 8;
    if (t > C3.entrega + 0.5) { M.ik(-1, 0, -300); M.frente = [true, false]; M.exp = 'fechado'; M.boca = 'reta'; }
    st.setCam(570, 1360, 1.9);
  }
  casa(st, t, { vaso: 0, extra: c => { M.draw(c, t); FI.draw(c, t); } });
  tinta(st, '#fff0d0', 0.18, 'soft-light');
} }) };

// =============== CENA 4 — ela percebe ===============
const C4 = { passa: L['4a'].inicio - 0.1, finge: F('4a', 0.22), senta: F('4a', 0.52), encosta: F('4a', 0.78) };
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.15, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'sozinho'], [C4.finge, 'finge'], [C4.senta, 'senta'], [C4.encosta, 'encosta']]);
  const SEAT = CHAO + 10 - 200;
  FI.reset(); sentado(FI, CASA.cama + 60, SEAT, CHAO + 10 - SEAT); FI.piscar = pisca(t); FI.exp = 'preocupado'; FI.boca = 'triste'; FI.palp = 0.45; FI.olhar = [0, 1]; FI.rostoY = 8; FI.headY = 8; FI.ik(1, 30, -150); FI.ik(-1, -30, -150);
  M.reset(); M.piscar = pisca(t, 4.2, 2);
  if (fase === 'sozinho' || fase === 'finge') {   // sozinho no quarto; ela passa pela porta e para
    base(M, CASA.portaQ, t, 2); M.olhar = [-1, 0.3]; M.rostoX = -10; M.exp = 'preocupado'; M.boca = 'reta';
    if (fase === 'finge') { FI.exp = 'normal'; FI.boca = 'forcado'; FI.sorrisoW = 0.8; FI.olhar = [1, 0]; FI.rostoX = 10; FI.rostoY = 0; FI.headY = 0; FI.ik(1, 60, -280); FI.frente = [false, true]; FI.maoD = (c) => { ellipse(c, 0, -14, 9, 18, '#fbf7ef', { lw: 3 }); }; }
    const u = prog(t, c4.inicio, C4.senta); st.setCam(lerp(CASA.cama + 200, CASA.cama + 600, u), 1360, lerp(1.3, 1.5, u));
  } else {   // ela senta do lado, põe a mão no ombro; ele para de fingir e encosta nela
    M.reset(); sentado(M, CASA.cama + 230, SEAT, CHAO + 10 - SEAT); M.piscar = pisca(t, 4.2, 2); M.olhar = [-1, 0.3]; M.rostoX = -10; M.exp = 'preocupado'; M.boca = 'sorriso'; M.ik(-1, -150, -205); M.frente = [true, false]; M.ik(1, 30, -150);
    if (fase === 'encosta') { const k = sstep(C4.encosta, C4.encosta + 0.6, t); FI.headTilt = 0.32 * k; FI.lean = 0.08 * k; FI.exp = 'fechado'; FI.boca = 'reta'; FI.mareja = 0; M.headTilt = -0.18 * k; M.exp = k > 0.6 ? 'fechado' : 'preocupado'; }
    const u = prog(t, C4.senta, c4.fim); st.setCam(CASA.cama + 150, lerp(1330, 1290, u), lerp(2.1, 2.5, easeInOut(u)));
  }
  casa(st, t, { hora: 'tarde', extra: c => { M.draw(c, t); FI.draw(c, t); if (fase === 'senta' || fase === 'encosta') M.drawArms(c, t); } });
  tinta(st, '#ffb070', 0.25, 'soft-light'); luz(st, 300, 600, 900, 'rgba(255,190,120,0.5)', 0.5);
} }) };

// =============== CENA 5 — a blusa ===============
const C5 = { entrega: F('5a', 0.3), vai: F('5a', 0.55), frio: F('5a', 0.75) };
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.15, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c5.inicio, 'sol'], [C5.vai, 'vai'], [C5.frio, 'frio']]);
  if (fase !== 'frio') {   // sol de 40 graus: ela insiste na blusa
    base(FI, 700, t); base(M, 420, t, 2);
    FI.suor = 1; FI.exp = 'normal'; FI.palp = 0.35; FI.boca = 'aberta'; FI.ik(1, 90 + Math.sin(t * 14) * 30, -280); FI.frente = [false, true]; FI.olhar = [-0.7, 0]; FI.rostoX = -8;   // se abanando
    M.maoD = blusaMao(); M.ik(1, 150 + Math.sin(t * 8) * 16, -220); M.frente = [false, true]; maoCintura(M, -1); M.olhar = [1, 0]; M.rostoX = 10; M.boca = Math.sin(t * 10) > 0 ? 'aberta' : 'reta'; sobrancelha(M, 0.5);
    if (t > C5.entrega) { M.maoD = null; M.ik(1, 60, -170); FI.maoE = blusaMao(); FI.ik(-1, -60, -190); FI.headTilt = Math.sin(t * 9) * 0.1; FI.boca = 'torto'; }
    if (fase === 'vai') { FI.x = 700 + (t - C5.vai) * 260; anda(FI, t, 9); FI.maoE = blusaMao(); FI.headTilt = Math.sin(t * 9) * 0.1; FI.boca = 'torto'; bracosCruzados(M); M.boca = 'lado'; }
    st.setCam(fase === 'vai' ? 650 : 560, 1330, 1.7);
    rua(st, t, { hora: 3, tenis: false, extra: c => { M.draw(c, t); FI.draw(c, t); } });
    tinta(st, '#ff9a40', 0.3, 'soft-light'); luz(st, 900, 200, 900, 'rgba(255,240,180,0.9)', 0.7);
    const c = st.c; c.save(); c.globalAlpha = 0.08; for (let y = 0; y < H; y += 40) { c.fillStyle = '#ffffff'; c.fillRect(Math.sin(t * 6 + y * 0.05) * 8, y, W, 6); } c.restore();   // ondas de calor
    return;
  }
  // vento forte e frio: ele de blusa, derrotado, olhando para o céu
  const u = prog(t, C5.frio, c5.fim);
  base(FB, 900, t); FB.vento = 1; FB.olhar = [0, -1]; FB.rostoY = -8; FB.exp = 'preocupado'; FB.boca = 'triste'; FB.palp = 0.3; bracosCruzados(FB); FB.tremor = 0.5; FB.lean = -0.04;
  naCabeca(st, FB, lerp(1.8, 2.2, u), 0, 160, 0.02, tremor(t, 0.05));
  rua(st, t, { hora: 0, tenis: false, vento: 1, extra: c => { FB.draw(c, t); folhas(c, 0, 900, 1800, 900, t * 2, 1, 26); } });
  tinta(st, '#5a7ab8', 0.45, 'multiply');
} }) };

// =============== CENA 6 — a comida ===============
const C6 = { pergunta: F('6a', 0.18), pops: F('6a', 0.32), prato: F('6a', 0.72) };
const POPS = [[-300, -40, -0.3], [260, -120, 0.3], [-180, 160, -0.6], [300, 120, 0.5], [0, -330, 0]];
export const c6 = { inicio: c5.fim, fim: L['7a'].inicio - 0.25, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'barriga'], [C6.pops, 'pops'], [C6.prato, 'prato']]);
  const X = CASA.mesa, SEAT = CHAO + 10 - 200;
  FI.reset(); sentado(FI, X, SEAT, CHAO + 10 - SEAT); FI.piscar = pisca(t); FI.exp = 'normal';
  base(M, X + 380, t, 2); M.avental = true; M.olhar = [-1, 0.3]; M.rostoX = -10; M.boca = 'aberta';
  let prato = 0, popK = -1;
  if (fase === 'barriga') {   // ele já almoçou: mão na barriga, joinha
    FI.ik(1, 20, -160); FI.ik(-1, -50, -150); FI.boca = 'sorriso'; FI.exp = 'feliz';
    if (t > C6.pergunta) { FI.ik(1, 70, -280); FI.frente = [false, true]; FI.maoD = (c) => ellipse(c, 0, -14, 9, 18, '#fbf7ef', { lw: 3 }); FI.exp = 'normal'; FI.olhar = [1, 0]; FI.rostoX = 10; }
    st.setCam(X + 160, 1360, 1.7);
  } else if (fase === 'pops') {   // "umas cinco vezes": ela aparece de todo canto
    const u = prog(t, C6.pops, C6.prato); popK = Math.min(4, Math.floor(u * 5)); const p = POPS[popK];
    M.x = X + p[0]; M.y = CHAO + 40 + p[1] * 0.4; M.lean = p[2]; M.boca = Math.sin(t * 20) > 0 ? 'aberta' : 'o'; M.exp = 'normal'; M.olhar = [p[0] > 0 ? -1 : 1, 0.2]; M.rostoX = p[0] > 0 ? -10 : 10;
    FI.olhar = [p[0] > 0 ? 1 : -1, 0]; FI.palp = 0.3 + popK * 0.08; FI.boca = 'torto'; FI.ik(1, 40, -160); FI.ik(-1, -40, -160); FI.suor = popK > 2 ? 1 : 0;
    st.setCam(X + 40, 1330, 1.55, 0, popK >= 0 ? tremor(t, 0.04) : [0, 0]);
  } else {   // o prato enorme; ela observa satisfeita enquanto ele come
    const k = sstep(C6.prato, C6.prato + 0.35, t); prato = k;
    M.x = X + 280; bracosCruzados(M); M.exp = 'feliz'; M.boca = 'sorriso'; M.olhar = [-1, 0.4];
    if (k < 1) { M.ik(-1, lerp(-180, -150, k), -230); M.frente = [true, false]; }
    FI.exp = k < 1 ? 'choque' : 'normal'; FI.olhoTam = k < 1 ? 1.3 : 1; FI.boca = k < 1 ? 'aberta' : (Math.sin(t * 9) > 0 ? 'meia' : 'reta'); FI.olhar = [0, 0.6];
    if (k >= 1) { const m = Math.max(0, Math.sin(t * 6)); FI.maoD = colherMao(); FI.ik(1, lerp(70, 20, m), lerp(-190, -266, m)); FI.frente = [false, true]; FI.blush = 0.4; FI.palp = 0.3; }
    st.setCam(X + 80, lerp(1320, 1360, k), lerp(1.6, 2.1, easeInOut(sstep(0.3, 1, prog(t, C6.prato, c6.fim)))));
  }
  casa(st, t, { extra: c => {
    if (fase !== 'pops' || popK >= 3) M.draw(c, t);
    FI.draw(c, t); mesaCozinha(c, X, CHAO + 10, false);
    if (fase === 'pops' && popK < 3) M.draw(c, t);
    if (prato > 0) { pratoCheio(c, lerp(X + 400, X, easeOut(prato)), CHAO + 10 - 314, 1); vapor(c, X, CHAO - 560, t, prato); }
    else ellipse(c, X, CHAO + 10 - 310, 110, 24, '#f6f2ea', { lw: 4 });
  } });
  tinta(st, '#fff0d0', 0.2, 'soft-light');
} }) };

// =============== CENA 7 — a mãe que fez tudo sozinha ===============
const C7 = { noite: c6.fim, rua: L['7b'].inicio - 0.2, sozinhos: L['7c'].inicio - 0.2, maePai: F('7c', 0.2), trabalho: F('7c', 0.38), lagrimas: F('7c', 0.6), amor: F('7c', 0.8), heroi: L['7d'].inicio - 0.2, cresce: L['7e'].inicio - 0.2, facil: L['7f'].inicio - 0.2 };
export const c7 = { inicio: c6.fim, fim: L['8a'].inicio - 0.3, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[C7.noite, 'noite'], [C7.rua, 'rua'], [C7.sozinhos, 'sozinhos'], [C7.maePai, 'maePai'], [C7.trabalho, 'trabalho'], [C7.lagrimas, 'lagrimas'], [C7.amor, 'amor'], [C7.heroi, 'heroi'], [C7.cresce, 'cresce'], [C7.facil, 'facil']]);
  let mem = 1, ext = null;
  if (fase === 'noite') {   // hoje: ela lavando a louça, sozinha, cansada
    mem = 0; const u = prog(t, C7.noite, C7.rua);
    base(M, CASA.pia, t); M.avental = true; M.ik(1, 50, -200 + Math.sin(t * 8) * 10); M.ik(-1, -50, -196 - Math.sin(t * 8) * 10); M.olhar = [0, 1]; M.rostoY = 8; M.palp = 0.4; M.boca = 'reta';
    if (u > 0.5) { M.ik(1, 40, -250); M.exp = 'fechado'; M.headTilt = 0.1; }
    st.setCam(CASA.pia, lerp(1320, 1300, u), lerp(1.6, 2.0, easeInOut(u)));
    casa(st, t, { hora: 'noite', fogo: 0, extra: c => M.draw(c, t) });
    tinta(st, '#4a5a9a', 0.35, 'multiply'); luz(st, 540, 500, 800, 'rgba(255,210,150,0.5)', 0.6);
    return;
  }
  if (fase === 'rua') {   // carregando o mundo: o filho dormindo no colo, as sacolas, a bolsa
    const u = prog(t, C7.rua, C7.sozinhos), x = 200 + u * 420;
    base(M, x, t); anda(M, t, 5); M.maoD = sacolaMao(); M.ik(1, 70, -170); M.ik(-1, -10, -150); M.frente = [true, false]; M.palp = 0.35; M.boca = 'reta'; M.olhar = [0.3, 0];
    FK.reset(); FK.x = x - 40; FK.y = CHAO - 120 + M.bob(); FK.exp = 'fechado'; FK.boca = 'reta'; FK.headTilt = 0.3; FK.ik(1, 50, -230); FK.ik(-1, -30, -170);
    st.setCam(x + 40, 1360, 1.6);
    rua(st, t, { hora: 1, tenis: false, luzes: 1, postesLuz: 1, extra: c => { M.draw(c, t); FK.draw(c, t); M.drawArms(c, t); } });
    tinta(st, '#2a3a7a', 0.5, 'multiply'); luz(st, 540, 900, 700, 'rgba(255,200,130,0.5)', 0.6); memoria(st, 0.6);
    return;
  }
  if (fase === 'sozinhos') {   // só os dois na mesa (a terceira cadeira vazia)
    const SEAT = CHAO + 10 - 200, X = CASA.mesa;
    M.reset(); sentado(M, X - 120, SEAT, 190); M.piscar = pisca(t); M.olhar = [1, 0.3]; M.rostoX = 10; M.boca = 'sorriso'; M.ik(1, 60, -200); M.ik(-1, -40, -170);
    FK.reset(); FK.x = X + 120; FK.y = SEAT + 40; FK.semSombra = true; FK.exp = 'feliz'; FK.boca = 'aberta'; FK.olhar = [-1, 0]; FK.maoD = colherMao(); FK.ik(1, 40, -280 + Math.sin(t * 6) * 20); FK.frente = [false, true];
    st.setCam(X, 1360, 1.9);
    casa(st, t, { hora: 'noite', extra: c => { M.draw(c, t); FK.draw(c, t); mesaCozinha(c, X, CHAO + 10, false); for (const dx of [-120, 120]) ellipse(c, X + dx, CHAO + 10 - 310, 80, 18, '#f6f2ea', { lw: 4 }); } });
    tinta(st, '#4a5a9a', 0.3, 'multiply'); luz(st, 540, 600, 700, 'rgba(255,210,150,0.6)', 0.7);
  } else if (fase === 'maePai') {   // mãe e pai: ela de martelo na mão, prendendo a prateleira
    base(M, 300, t); M.ik(1, 90, -330 + Math.abs(Math.sin(t * 12)) * -30); M.ik(-1, -60, -330); M.frente = [true, true]; M.maoD = (c, s) => { c.save(); c.rotate(-0.8); line(c, [[0, 10], [0, -80]], '#8a5a34', 8); rrect(c, -26, -96, 52, 22, 4, '#5a5a62', { lw: 3 }); c.restore(); }; M.olhar = [0.4, -1]; M.rostoY = -8; M.exp = 'normal'; M.boca = 'reta'; M.sob = [-4, -4];
    FK.reset(); FK.x = 520; FK.y = CHAO; FK.ik(1, 60, -260); FK.olhar = [-0.6, -0.8]; FK.boca = 'sorriso'; FK.exp = 'feliz';
    st.setCam(400, 1330, 1.9);
    casa(st, t, { extra: c => { rrect(c, 160, 1300, 300, 20, 4, '#8a5a34', { lw: 4 }); M.draw(c, t); FK.draw(c, t); } });
  } else if (fase === 'trabalho') {   // trabalhando cansada no caixa do mercado
    base(M, 540, t); M.uniforme = true; M.ik(1, 140 + Math.sin(t * 5) * 40, -250); M.ik(-1, -60, -300 + Math.sin(t * 4) * 10); M.palp = 0.45; M.boca = 'reta'; M.suor = 0.6; M.olhar = [0.5, 0.6];
    st.setCam(540, 1340, 1.7);
    mercado(st, t, { extra: c => { M.draw(c, t); balcaoCaixa(c, 560, CHAO + 40, t); } });
  } else if (fase === 'lagrimas') {   // escondendo as lágrimas: ele aparece e ela sorri
    const u = prog(t, C7.lagrimas, C7.amor), SEAT = CHAO + 10 - 200, X = CASA.mesa;
    M.reset(); sentado(M, X, SEAT, 190); M.piscar = 0;
    if (u < 0.55) { M.mareja = 1; M.exp = 'fechado'; M.boca = 'tremendo'; M.ik(1, 20, -290); M.frente = [false, true]; M.headY = 10; }
    else { M.mareja = 0.5; M.boca = 'sorriso'; M.exp = 'normal'; M.ik(1, 50, -270 + (u < 0.65 ? 0 : 40)); M.olhar = [-1, 0]; M.rostoX = -10; }
    FK.reset(); FK.x = X - 420; FK.y = CHAO; FK.alpha = sstep(0.4, 0.55, u); FK.olhar = [1, 0]; FK.boca = 'reta'; FK.exp = 'preocupado';
    st.setCam(X - 120, 1370, 2.0);
    casa(st, t, { hora: 'noite', fogo: 0, extra: c => { M.draw(c, t); mesaCozinha(c, X, CHAO + 10, false); FK.draw(c, t); } });
    tinta(st, '#3a4a8a', 0.45, 'multiply'); luz(st, 540, 600, 700, 'rgba(255,210,150,0.5)', 0.6);
  } else if (fase === 'amor') {   // cobrindo o filho e dando um beijo na testa
    const u = prog(t, C7.amor, C7.heroi);
    FK.reset(); FK.x = CASA.cama + 60; FK.y = CHAO - 130; FK.semPernas = true; FK.exp = 'fechado'; FK.boca = 'sorriso'; FK.lean = -1.45; FK.semSombra = true;
    base(M, CASA.cama + 300, t); M.ik(-1, -180, -170); M.frente = [true, false]; M.olhar = [-1, 0.6]; M.rostoX = -10; M.boca = 'sorriso'; M.lean = -0.22 * win(u, 0.35, 0.5, 0.75, 0.9); M.exp = u > 0.4 && u < 0.8 ? 'fechado' : 'normal';
    st.setCam(CASA.cama + 140, 1400, 2.0);
    casa(st, t, { hora: 'noite', extra: c => { FK.draw(c, t); rrect(c, CASA.cama - 190, CHAO + 10 - 214, 450, 130, 30, '#5aa0e0', { lw: 5 }); M.draw(c, t); } });
    tinta(st, '#2a3a7a', 0.5, 'multiply'); luz(st, 600, 800, 700, 'rgba(255,210,150,0.5)', 0.6);
  } else if (fase === 'heroi') {   // não tem superpoderes... mas a sombra dela na parede tem capa
    const u = prog(t, C7.heroi, C7.cresce);
    base(M, CASA.fogao - 60, t); M.avental = true; M.ik(1, 60, -230 + Math.sin(t * 6) * 16); M.ik(-1, -60, -200); M.olhar = [0.4, 0.8]; M.palp = 0.3; M.boca = 'reta';
    MS.reset(); MS.x = CASA.fogao + 360; MS.y = CHAO - 120; MS.s = 1.35; MS.capaVento = 1; maoCintura(MS, 1); maoCintura(MS, -1); MS.alpha = sstep(0.1, 0.5, u);
    st.setCam(CASA.fogao + 160, 1300, lerp(1.4, 1.3, u));
    casa(st, t, { hora: 'noite', extra: c => { c.save(); c.filter = 'brightness(0)'; c.globalAlpha = 0.28; MS.draw(c, t); c.restore(); M.draw(c, t); } });
    tinta(st, '#3a4a8a', 0.4, 'multiply'); luz(st, 540, 900, 700, 'rgba(255,210,150,0.5)', 0.6);
  } else if (fase === 'cresce') {   // as marcas de altura no batente: ele cresce, ela continua ao lado
    const u = prog(t, C7.cresce, C7.facil), fase2 = u < 0.5 ? 0 : 1;
    const Q = fase2 ? FT : FK; Q.reset(); Q.x = CASA.batente - 10; Q.y = CHAO; Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.olhar = [0, -0.6];
    base(M, CASA.batente + 230, t); M.grisalho = fase2 === 1; const [hx, hy] = Q.cabeca(); M.ik(-1, (hx + 60 - M.x) / M.s, (hy - 70 * Q.s - M.y) / M.s); M.frente = [true, false]; M.olhar = [-1, -0.4]; M.rostoX = -10; M.boca = 'sorriso';
    st.setCam(CASA.batente + 90, 1300, 1.7, 0);
    casa(st, t, { marcas: fase2 ? 3 : 1, extra: c => { Q.draw(c, t); M.draw(c, t); } });
  } else {   // fez parecer fácil: mexendo a panela e ajudando no dever ao mesmo tempo, sorrindo
    const u = prog(t, C7.facil, c7.fim);
    base(M, CASA.fogao - 120, t); M.avental = true; M.grisalho = true; M.ik(1, 90, -240 + Math.sin(t * 7) * 14); M.ik(-1, -150, -220); M.frente = [false, false]; M.boca = 'sorriso'; M.olhar = [-1, 0.3]; M.rostoX = -10;
    const cansa = win(u, 0.4, 0.5, 0.62, 0.72); if (cansa > 0.5) { M.exp = 'fechado'; M.boca = 'reta'; M.headY = 8; }
    FT.reset(); sentado(FT, CASA.mesa + 60, CHAO + 10 - 200, 190); FT.olhar = cansa > 0.5 ? [0, 1] : [1, -0.3]; FT.rostoX = 8; FT.boca = 'sorriso';
    st.setCam(CASA.mesa + 300, 1330, 1.35);
    casa(st, t, { extra: c => { M.draw(c, t); FT.draw(c, t); mesaCozinha(c, CASA.mesa, CHAO + 10, false); caderno(c, CASA.mesa + 40, CHAO + 10 - 314, 1); } });
    luz(st, 540, 600, 800, 'rgba(255,200,140,0.5)', 0.5);
  }
  memoria(st, mem * 0.8);
} }) };

// =============== CENA 8 — o abraço final ===============
const C8 = { entra: c7.fim, abraco: F('8a', 0.42), afasta: L['8b'].inicio };
export const c8 = { inicio: c7.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const u = prog(t, C8.entra, C8.abraco), XM = 600;
  base(M, XM, t, 2); M.grisalho = true; base(FI, 0, t);
  if (t < C8.abraco) {   // ele chega e vai até ela
    FI.x = lerp(CASA.portaRua - 100, XM - 120, easeOut(u)); anda(FI, t, 7); FI.olhar = [-1, 0]; FI.rostoX = -10; FI.boca = 'sorriso';
    M.olhar = [1, 0]; M.rostoX = 10; M.boca = 'o'; M.exp = 'normal'; if (u > 0.6) { M.boca = 'sorriso'; M.ik(-1, -40, -200); M.ik(1, 120, -230); }
    FI.x = lerp(CASA.portaRua + 100, XM + 110, easeOut(u)); FI.olhar = [-1, 0]; FI.rostoX = -10;
    st.setCam(lerp(1000, XM + 60, easeInOut(u)), 1320, lerp(1.5, 1.9, easeInOut(u)));
    casa(st, t, { hora: 'tarde', portaRua: 1 - sstep(0.3, 0.6, u), extra: c => { M.draw(c, t); FI.draw(c, t); } });
  } else {   // o abraço demorado; ela acaricia a cabeça dele; a câmera se afasta devagar
    const k = sstep(C8.abraco, C8.abraco + 0.5, t), v = prog(t, C8.afasta, T.duracao);
    FI.x = XM + 90; FI.semBracos = true; FI.exp = 'fechado'; FI.boca = 'sorriso'; FI.headTilt = -0.3 * k; FI.lean = -0.06 * k; FI.headY = 10 * k;
    M.x = XM; M.headTilt = 0.22 * k; M.exp = t > C8.abraco + 1.6 ? 'fechado' : 'normal'; M.olhar = [1, -0.4]; M.boca = 'sorriso'; M.mareja = sstep(C8.abraco + 0.5, C8.abraco + 1.5, t); M.blush = 0.4;
    M.ik(1, 150, -330 + Math.sin(t * 2.2) * 14); M.ik(-1, 80, -200); M.frente = [true, true];   // a mão na cabeça dele, como quando era criança
    st.setCam(XM + 50, lerp(1260, 1180, easeInOut(v)), lerp(2.3, 1.05, easeInOut(v)));
    casa(st, t, { hora: 'tarde', extra: c => { FI.draw(c, t); M.draw(c, t); FI.semBracos = false; FI.bracos(0, 0, 0, 0); FI.ik(-1, -150, -190); FI.ik(1, 30, -170); c.save(); FI.drawArms(c, t); c.restore(); } });
  }
  tinta(st, '#ffb070', 0.35, 'soft-light'); luz(st, 540, 700, 900, 'rgba(255,200,130,0.55)', 0.7);
} }) };
