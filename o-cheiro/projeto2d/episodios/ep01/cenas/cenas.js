// AVALIADOR OLFATIVO — "Você sabia que existem pessoas que ganham dinheiro simplesmente cheirando coisas?" (~58 s)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, shake, impulse, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, limb, glow, sparkle } from '../../../motor/desenho.js';
import { laboratorio, bancada, sala, frasco, frascoMao, fitaMao, pranchetaMao, canetaMao, meia, fedor, aroma, iconeCheiro, cedula, chuvaDinheiro, pilhaDinheiro, moeda, xVermelho, estrelasTontas, linhasSusto, coracoes, check, interrogacao, cartaz, suporteFitas, estanteTubos, cadeiraLab, CHAO } from '../../../cenarios/cheiro.js';
import { avaliador, colegaLab, jovemM, pedestre, narizGrande } from '../../../personagens/elenco.js';
import { iluminarElenco, luz } from '../../../motor/cinema.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080;

// ---------- elenco ----------
const P = avaliador(), A = colegaLab(0), B = colegaLab(1), C = colegaLab(2), V = narizGrande(jovemM(0), 0.8), S = narizGrande(jovemM(3), 0.8);
const PUB = [pedestre(0), pedestre(1), pedestre(2)].map(q => narizGrande(q, 0.75));
const TODOS = [P, A, B, C, V, S, ...PUB];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Q.d = { ...d0 }; Q.s = s0; Q.alpha = 1; Q.pernas = null; Q.semPernas = false; Q.flip = 1; Q.lean = 0; Q.maoD = null; Q.maoE = null; Q.frente = [false, false]; Q.jump = 0; Q.tremor = 0; return Q; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = Math.sin(t * 1.6 + o) * 2.5; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
// fungada: narinas abrindo em pulsos, cabeça subindo de leve
function fungar(Q, t, t0, d = 0.9, vel = 14) { const u = prog(t, t0, t0 + d); if (u <= 0 || u >= 1) return 0; const f = Math.abs(Math.sin((t - t0) * vel)); Q.fareja = f; Q.headY -= f * 4; Q.headTilt -= f * 0.03; return f; }
// braço de alguém entrando pela borda da tela (segura um item)
function bracoFora(c, x0, y0, x1, y1, item, t, manga = '#f6f6f2') { limb(c, [[x0, y0], [lerp(x0, x1, 0.5), lerp(y0, y1, 0.5) + 20], [x1, y1]], 30, manga); circle(c, x1, y1, 20, '#fbf7ef', { lw: 5 }); item?.(c, x1, y1, t); }
const pulso = (t, t0, d = 0.3) => { const u = (t - t0) / d; return u < 0 || u > 1 ? 0 : Math.sin(u * Math.PI); };
function cena(inicio, fim, desenhar) { return { inicio, fim, criar: st => ({ desenhar: t => desenhar(st, t) }) }; }

// =============================== CENA 1 — A PROFISSÃO ABSURDA (0–9,4) ===============================
const S1 = { sobe: 0.2, fun: 0.9, choque: 1.75, grana: pal('1a', 6) - 0.1, nao: I('1b') - 0.15, sala: pal('1b', 5) - 0.1, levanta: pal('1b', 8) - 0.2, cheira: pal('1b', 9), xis: pal('1b', 12) + 0.05 };
export const c1 = cena(0, 9.4, (st, t) => {
  if (t < S1.sala) {
    base(P, 540, 1730, t, 1);
    let cv, fed = 0;
    if (t < S1.nao) {
      // a meia sobe até o nariz; fungada; os olhos quase saltam; chuva de dinheiro
      const k = easeInOut(prog(t, S1.sobe, S1.fun));
      P.ik(1, lerp(90, 62, k), lerp(-110, -250, k), true); P.frente = [false, true];
      P.maoD = (c, side, tt) => meia(c, 10, 150, 0.85, 0.3, tt);
      P.ik(-1, -70, -150);
      if (t < S1.choque) { P.exp = 'normal'; P.boca = t < S1.fun ? 'sorriso' : 'reta'; P.olhar = [0.3, 0.6]; if (fungar(P, t, S1.fun, 0.85) > 0) { P.exp = 'fechado'; } }
      else {
        const r = prog(t, S1.choque, S1.choque + 0.25);
        P.olhoTam = lerp(1.06, 2.0, easeBack(r)); P.exp = 'choque'; P.boca = t < S1.grana + 0.3 ? 'grito' : 'forcado'; P.sorrisoW = 1.1; P.tremeSorriso = 1;
        P.olhar = [0, 0]; P.tremor = t < S1.grana ? 1 : 0.4; P.lean = -0.08 * r; P.headTilt = -0.12 * r; P.mareja = 0.8 * r; P.narizK = 1 + 0.15 * r;
        if (t > S1.grana) { P.ik(-1, -150, -330, false); P.olhar = [0, -0.6]; }
        fed = 1;
      }
      const [hx, hy] = P.cabeca();
      cv = t < S1.choque ? [560, lerp(hy + 260, hy + 150, easeInOut(prog(t, 0, S1.choque))), lerp(1.6, 1.9, easeInOut(prog(t, 0, S1.choque)))]
        : t < S1.grana ? [hx, hy + 110, lerp(1.9, 2.4, easeOut(prog(t, S1.choque, S1.choque + 0.3))), 0, shake(t, impulse(t, S1.choque, 0.9, 0.5))]
        : [540, lerp(hy + 110, hy + 120, easeInOut(prog(t, S1.grana, S1.grana + 0.6))), lerp(2.4, 1.45, easeInOut(prog(t, S1.grana, S1.grana + 0.6)))];
      cam(st, ...cv);
      laboratorio(st, t, { extra: c => {
        P.draw(c, t);
        const [mx, my] = P.mao(1);
        fedor(c, mx + 30, my + 40, 0.9, t, sstep(S1.fun, S1.fun + 0.5, t));
        if (fed) linhasSusto(c, hx, hy - 60, 110, win(t, S1.choque, S1.choque + 0.1, S1.grana - 0.2, S1.grana));
        bancada(c, -400, 1500, 1690, c => { suporteFitas(c, 220, 1690, 5, t); estanteTubos(c, 880, 1690, 5); });
        chuvaDinheiro(c, t, S1.grana, { x: 540, larg: 1100, y0: 700, y1: 1900, n: 40, s: 0.75 });
      } });
      cartaz(st, ['GANHAR DINHEIRO', 'CHEIRANDO COISAS?'], 430, t, S1.grana, S1.nao - 0.1, { size: 100, size2: 100 });
    } else {
      // "E não, não...": o avaliador balança a cabeça e o dedo
      P.ik(1, 70, -340, false); P.frente = [false, true]; P.ik(-1, -60, -110);
      const ww = Math.sin((t - S1.nao) * 13);
      P.rostoX = ww * 12; P.headTilt = ww * 0.05; P.boca = 'reta'; P.exp = 'normal'; P.aperta = 0.3; P.olhar = [0, 0];
      P.d.maoR = 16; P.maoD = (c, side, tt) => { c.save(); c.rotate(ww * 0.4); rrect(c, -7, -56, 14, 46, 7, '#fbf7ef', { lw: 4 }); c.restore(); };
      const [hx, hy] = P.cabeca();
      cam(st, hx + 40, hy + 190, 2.0, 0.02);
      laboratorio(st, t, { extra: c => { P.draw(c, t); bancada(c, -400, 1500, 1690); } });
    }
    return;
  }
  // corte: a sala de alguém cheirando o próprio sovaco — e um X vermelho
  base(S, 470, 1730, t, 2);
  const lev = easeOut(prog(t, S1.levanta, S1.levanta + 0.35));
  S.ik(-1, lerp(-60, -120, lev), lerp(-100, -380, lev), false); S.ik(1, 58, -96);
  S.headTilt = -0.35 * sstep(S1.levanta + 0.1, S1.cheira, t); S.rostoX = -18 * lev; S.olhar = [-0.8, 0.3];
  S.boca = 'sorriso'; S.exp = 'normal';
  if (fungar(S, t, S1.cheira, 0.8)) S.exp = 'fechado';
  if (t > S1.cheira + 0.8) { S.exp = 'choque'; S.olhoTam = 1.5; S.boca = 'o'; S.headTilt = 0; S.rostoX = 0; S.olhar = [0.2, 0]; }
  const xk = easeBack(prog(t, S1.xis, S1.xis + 0.3));
  cam(st, 500, 1500, lerp(1.75, 2.0, prog(t, S1.sala, 9.4)), 0, shake(t, impulse(t, S1.xis, 0.9, 0.35)));
  sala(st, t, { extra: c => { S.draw(c, t); const [ax, ay] = S.toWorld(-60, -230); fedor(c, ax, ay, 0.7, t, sstep(S1.cheira - 0.1, S1.cheira + 0.3, t)); } });
  st.camada(0, c => xVermelho(c, W / 2, 820, lerp(1.8, 1.25, xk), clamp(xk * 3) * 0.92));
});

// =============================== CENA 2 — O VERDADEIRO TRABALHO (9,4–17,0) ===============================
const S2 = { abre: 9.4, frasco: 10.4, luz: pal('2a', 4), nariz: I('2b') - 0.2, perfume: pal('2b', 8) - 0.15, limpeza: pal('2b', 10) - 0.15 };
export const c2 = cena(9.4, 17.0, (st, t) => {
  base(P, 560, 1730, t, 1);
  let cv;
  if (t < S2.nariz) {
    // plano de abertura do laboratório: ele pega um frasco e analisa contra a luz
    const k = easeInOut(prog(t, S2.frasco, S2.frasco + 0.6));
    P.ik(1, lerp(60, 120, k), lerp(-96, -330, k), false); P.maoD = frascoMao('#c8a0f0', 'vial', 1.0);
    P.ik(-1, -80, -170); P.maoE = pranchetaMao(t > S2.luz ? 1 : 0); P.olhar = [0.8, -0.8 * k]; P.rostoX = 10 * k; P.exp = 'normal'; P.boca = 'reta'; P.aperta = 0.25 * k;
    if (t > S2.luz) { P.headTilt = 0.08; P.palp = 0.25; }
    cv = [lerp(520, 620, prog(t, S2.abre, S2.nariz)), lerp(1330, 1450, prog(t, S2.abre, S2.nariz)), lerp(1.15, 1.7, easeInOut(prog(t, S2.abre, S2.nariz)))];
  } else {
    // câmera no nariz: fita rosa (perfume) → frasco de limpeza (olhos lacrimejam)
    const lim = t > S2.limpeza;
    P.ik(1, lim ? 84 : 70, lim ? -236 : -226, true); P.frente = [false, true];
    P.maoD = lim ? frascoMao('#5ac8e8', 'limpeza', 0.75) : fitaMao(-0.5, '#f2a7c0');
    P.ik(-1, -70, -150);
    P.olhar = [0.2, 0.7]; P.exp = 'normal'; P.boca = 'reta';
    if (fungar(P, t, S2.nariz + 0.2, 1.1)) { P.exp = 'fechado'; P.boca = 'o'; }
    if (t > S2.perfume && !lim) { fungar(P, t, S2.perfume, 0.9); P.exp = 'feliz'; P.boca = 'sorriso'; P.blush = 0.5; P.headTilt = 0.1; }
    if (lim) { const u = prog(t, S2.limpeza + 0.35, S2.limpeza + 0.6); fungar(P, t, S2.limpeza, 0.35, 20); if (u > 0) { P.exp = 'choque'; P.olhoTam = 1.5; P.mareja = 1; P.boca = 'tremendo'; P.tremor = 0.6; P.lean = -0.06; } }
    const [hx, hy] = P.cabeca();
    cv = [hx + 40, hy + 150, lerp(2.0, 2.5, easeInOut(prog(t, S2.nariz, 17.0))), 0, shake(t, impulse(t, S2.limpeza + 0.4, 0.6, 0.3))];
  }
  cam(st, ...cv);
  laboratorio(st, t, { extra: c => {
    if (t < S2.nariz) { base(A, -350, 1730, t, 3); A.flip = -1; A.ik(-1, -90, -250, false); A.maoE = frascoMao('#f4c430', 'perfume', 0.8); A.olhar = [-1, -0.4]; A.draw(c, t); base(B, 1500, 1730, t, 5); B.maoD = pranchetaMao(2); B.ik(1, 70, -200); B.olhar = [-1, 0.3]; B.draw(c, t); }
    P.draw(c, t);
    if (t > S2.nariz) { const [mx, my] = P.mao(1), [hx, hy] = P.cabeca(); const lim = t > S2.limpeza; aroma(c, mx + (lim ? 10 : 0), my - (lim ? 140 : 120), hx + 8, hy + 20, t, lim ? '#7ae0f8' : '#f7a8c8', lim ? 0.9 : 0.8); if (t > S2.perfume && !lim) coracoes(c, hx + 90, hy - 40, t, 0.9); }
    bancada(c, -600, 1700, 1690, c => { suporteFitas(c, 330, 1690, 6, t); estanteTubos(c, 860, 1690, 6); frasco(c, 140, 1690, 0.9, '#f2a7c0', 'perfume'); frasco(c, 1040, 1690, 0.8, '#5ac8e8', 'limpeza'); });
  } });
});

// =============================== CENA 3 — O QUE ELES FAZEM (17,0–30,1) ===============================
const S3 = { a: 17.0, b: pal('3a', 7) - 0.1, c: pal('3a', 9) - 0.1, d: pal('3a', 16) - 0.1, pub: pal('3a', 21) - 0.15, e: I('3b') - 0.25, caixa: pal('3b', 8) - 0.2 };
export const c3 = cena(17.0, 30.1, (st, t) => {
  if (t < S3.b) {
    // A) avaliadora testa um perfume: borrifa na fita, abana, cheira, suspira
    base(A, 560, 1730, t, 3);
    const sp = pulso(t, S3.a + 0.35, 0.25) + pulso(t, S3.a + 0.75, 0.25);
    A.ik(-1, -120, -230, false); A.maoE = frascoMao('#f2a7c0', 'spray', 0.85);
    const abana = t > S3.a + 1.1 && t < S3.a + 1.7;
    A.ik(1, abana ? 110 + Math.sin(t * 22) * 30 : 76, abana ? -250 : -226, true); A.frente = [false, true]; A.maoD = fitaMao(-0.5, '#f2a7c0');
    A.olhar = [0.5, -0.2]; A.boca = 'reta'; A.exp = 'normal';
    if (fungar(A, t, S3.a + 1.7, 0.6)) A.exp = 'fechado';
    if (t > S3.a + 2.3) { A.exp = 'feliz'; A.boca = 'sorriso'; A.blush = 0.7; A.headTilt = 0.12 * Math.sin(t * 3); }
    const [hx, hy] = A.cabeca();
    cam(st, hx + 20, hy + 200, lerp(1.75, 2.0, prog(t, S3.a, S3.b)), -0.02);
    laboratorio(st, t, { extra: c => {
      A.draw(c, t);
      const [ex, ey] = A.mao(-1); if (sp > 0) { c.save(); c.globalAlpha = sp * 0.8; for (let i = 0; i < 14; i++) { const an = -0.5 + (i % 7) * 0.12, r = 30 + (i * 23) % 120; circle(c, ex + Math.cos(an) * r + 30, ey - 120 + Math.sin(an) * r * 0.4, 4 + (i % 3) * 2, 'rgba(255,220,240,0.85)', { stroke: null }); } c.restore(); }
      const [mx, my] = A.mao(1); aroma(c, mx, my - 140, hx + 6, hy + 20, t, '#f7a8c8', sstep(S3.a + 1.2, S3.a + 1.7, t));
      if (t > S3.a + 2.3) coracoes(c, hx + 100, hy - 30, t, 1);
      bancada(c, -600, 1700, 1690, c => { frasco(c, 300, 1690, 0.9, '#c8a0f0', 'perfume'); frasco(c, 820, 1690, 0.75, '#f4c430', 'perfume'); });
    } });
  } else if (t < S3.c) {
    // B) profissional analisa produto de limpeza e identifica as notas: limão, pinho, lavanda
    base(C, 540, 1730, t, 4);
    C.ik(1, 90, -220, true); C.frente = [false, true]; C.maoD = frascoMao('#7ad04a', 'limpeza', 0.7);
    C.ik(-1, -110, -330 + Math.sin(t * 10) * 10, false); C.olhar = [-0.6, -0.6]; C.boca = 'lado'; C.exp = 'normal';
    fungar(C, t, S3.b, 0.5, 18);
    const [hx, hy] = C.cabeca();
    cam(st, hx, hy + 170, 1.8, 0.02);
    laboratorio(st, t, { cor: 0.05, extra: c => {
      C.draw(c, t); const [mx, my] = C.mao(1);
      aroma(c, mx, my - 160, hx, hy + 20, t, '#b8f08a', 0.8);
      ['limao', 'pinho', 'lavanda'].forEach((k, i) => { const t0 = S3.b + 0.3 + i * 0.4, u = easeBack(prog(t, t0, t0 + 0.3)); iconeCheiro(c, hx - 200 + i * 200, hy - 230 + Math.sin(t * 3 + i) * 8, 0.85 * u, k, clamp(u)); });
      bancada(c, -600, 1700, 1690, c => estanteTubos(c, 760, 1690, 5));
    } });
  } else if (t < S3.d) {
    // C) avaliador de desodorante: o voluntário levanta o braço; fungada; o cheiro ruim some → aprovado
    const ok = pal('3a', 14) - 0.1;
    base(V, 420, 1730, t, 2); V.ik(-1, -120, -390, false); V.ik(1, 60, -100); V.olhar = [0.8, 0]; V.boca = t < ok ? 'tremendo' : 'sorriso'; V.exp = t < ok ? 'preocupado' : 'normal'; V.headTilt = 0.08;
    base(B, 640, 1730, t, 5); B.flip = -1; B.ik(-1, -60, -170); B.maoE = pranchetaMao(t > ok ? 3 : 1); B.ik(1, 70, -140); B.maoD = frascoMao('#7ab8f0', 'deo', 0.7);
    B.lean = -0.38 * sstep(S3.c, S3.c + 0.4, t); B.olhar = [0.6, -0.2]; B.exp = 'normal'; B.boca = 'reta';
    if (fungar(B, t, S3.c + 0.5, 0.8)) B.exp = 'fechado';
    if (t > ok) { B.exp = 'feliz'; B.boca = 'sorriso'; B.lean = -0.05; }
    cam(st, 540, 1440, lerp(1.75, 1.95, prog(t, S3.c, S3.d)));
    laboratorio(st, t, { extra: c => {
      V.draw(c, t); B.draw(c, t);
      const [ax, ay] = V.toWorld(-50, -230), [hx, hy] = B.cabeca();
      fedor(c, ax, ay, 0.55, t, win(t, S3.c, S3.c + 0.3, ok - 0.5, ok));
      if (t > ok - 0.3) { for (let i = 0; i < 5; i++) sparkle(c, ax + Math.cos(t * 3 + i) * 60, ay - 40 + Math.sin(t * 4 + i) * 40, 18, '#ffffff', sstep(ok - 0.3, ok, t)); }
      check(c, hx + 120, hy - 120, easeBack(prog(t, ok + 0.15, ok + 0.45)), sstep(ok + 0.15, ok + 0.3, t));
    } });
  } else if (t < S3.pub) {
    // D) o cientista compara duas fragrâncias (uma em cada mão) e anota
    base(P, 540, 1730, t, 1);
    const lado = Math.sin((t - S3.d) * 4.2) > 0 ? 1 : -1;
    P.ik(1, lado > 0 ? 70 : 130, lado > 0 ? -226 : -190, true); P.ik(-1, lado < 0 ? -70 : -130, lado < 0 ? -226 : -190, true); P.frente = [true, true];
    P.maoD = fitaMao(-0.5, '#f4c430'); P.maoE = fitaMao(-0.5, '#c8a0f0');
    P.rostoX = lado * 14; P.olhar = [lado * 0.6, 0.4]; P.exp = 'raiva'; P.aperta = 0.4; P.boca = 'lado'; P.fareja = Math.abs(Math.sin(t * 14)); P.headTilt = lado * 0.06;
    const [hx, hy] = P.cabeca();
    cam(st, hx, hy + 180, 1.9, lado * 0.015);
    laboratorio(st, t, { extra: c => {
      P.draw(c, t); const m = P.mao(lado); aroma(c, m[0], m[1] - 140, hx + lado * 10, hy + 20, t, lado > 0 ? '#f4d870' : '#c8a8f8', 0.7);
      iconeCheiro(c, hx - 220, hy - 220, 0.7, 'lavanda', lado < 0 ? 1 : 0.35); iconeCheiro(c, hx + 220, hy - 220, 0.7, 'flor', lado > 0 ? 1 : 0.35);
      bancada(c, -600, 1700, 1690, c => { c.save(); c.translate(540, 1590); c.rotate(-0.08); pranchetaMao(Math.floor((t - S3.d) * 2.2))(c, 1); c.restore(); });
    } });
  } else if (t < S3.e) {
    // D2) painel de público: três pessoas cheiram e reagem (combina com o público)
    PUB.forEach((Q, i) => { base(Q, 290 + i * 250, 1730, t, i); Q.ik(1, 74, -222, true); Q.frente = [false, true]; Q.maoD = fitaMao(-0.55, '#f4c430'); Q.olhar = [0, 0.5]; Q.boca = 'reta'; const t0 = S3.pub + 0.15 + i * 0.35; if (fungar(Q, t, t0, 0.5)) Q.exp = 'fechado'; if (t > t0 + 0.55) { Q.exp = i === 1 ? 'normal' : 'feliz'; Q.boca = 'sorriso'; Q.blush = 0.5; Q.jump = Math.abs(Math.sin((t - t0) * 7)) * 12 * (i !== 1); } });
    cam(st, 540, 1460, lerp(1.45, 1.6, prog(t, S3.pub, S3.e)));
    laboratorio(st, t, { extra: c => { PUB.forEach((Q, i) => { Q.draw(c, t); const [hx, hy] = Q.cabeca(); if (t > S3.pub + 0.7 + i * 0.35) coracoes(c, hx + 40, hy - 70, t + i, 0.9); }); bancada(c, -600, 1700, 1690); } });
  } else {
    // E) "o nariz é uma ferramenta de trabalho": close no nariz que brilha + caixa de ferramentas com o encaixe do nariz
    base(P, 540, 1730, t, 1);
    P.ik(1, 60, -330, false); P.d.maoR = 16; P.frente = [false, true]; P.maoD = (c) => { rrect(c, -7, -56, 14, 46, 7, '#fbf7ef', { lw: 4 }); };
    P.boca = 'sorriso'; P.exp = 'normal'; P.olhar = [0, 0]; P.aperta = 0.2; P.narizK = 1 + 0.12 * sstep(S3.e + 0.4, S3.e + 0.8, t);
    if (t > S3.caixa) { P.ik(1, 140, -180, false); P.maoD = null; P.exp = 'feliz'; P.olhar = [0.7, 0.8]; }
    const [hx, hy] = P.cabeca();
    cam(st, hx + (t > S3.caixa ? 100 : 0), hy + (t > S3.caixa ? 230 : 90), t > S3.caixa ? 1.75 : lerp(2.2, 2.8, easeInOut(prog(t, S3.e, S3.caixa))));
    laboratorio(st, t, { extra: c => {
      P.draw(c, t);
      const k = sstep(S3.e + 0.4, S3.e + 0.7, t); c.save(); c.globalCompositeOperation = 'screen'; glow(c, hx + 6, hy + 14, 90, '#fff0a0', 0.7 * k); c.restore(); sparkle(c, hx + 38, hy - 4, 26 * k, '#ffffff', k * (0.5 + 0.5 * Math.sin(t * 9)));
      bancada(c, -600, 1700, 1690, c => {
        if (t < S3.caixa - 0.3) return;
        const ab = easeBack(prog(t, S3.caixa - 0.3, S3.caixa + 0.2)), x = 800, y = 1690;
        rrect(c, x - 170, y - 110, 340, 110, 10, '#d8302a', { lw: 5 }); c.save(); c.translate(x - 170, y - 110); c.rotate(-1.9 * ab); rrect(c, 0, -20, 340, 26, 8, '#b82822', { lw: 5 }); c.restore();
        rrect(c, x - 150, y - 100, 300, 60, 6, '#2a2a30', { lw: 3 });
        line(c, [[x - 130, y - 80], [x - 50, y - 60]], '#a8aab2', 14); circle(c, x - 136, y - 82, 14, '#a8aab2', { lw: 3 });
        rrect(c, x - 30, y - 90, 70, 22, 4, '#f4c430', { lw: 3 });
        c.save(); c.translate(x + 100, y - 70); ellipse(c, 0, 0, 32, 24, '#14141a', { stroke: '#f4d03a', lw: 3 }); c.restore();
        sparkle(c, x + 100, y - 110, 22, '#fff6c0', 0.8 + 0.2 * Math.sin(t * 8));
      });
    } });
  }
});

// =============================== CENA 4 — A REVELAÇÃO DO SALÁRIO (30,1–48,5) ===============================
const S4 = { a: 30.1, rola: 30.1, pensa: pal('4a', 1), v1: pal('4b', 10) - 0.05, v1fim: pal('4c', 12) - 0.3, v2: pal('4c', 13) - 0.1, calma: pal('4c', 20), fim: 48.5 };
export const c4 = cena(30.1, 48.5, (st, t) => {
  const chegou = easeOut(prog(t, S4.rola, S4.rola + 0.9)), x = lerp(-150, 520, chegou);
  base(P, x, 1730, t, 1);
  // sentado: pernas dobradas, corpo mais baixo
  P.y = 1730 - 40; P.pernas = [-1, 1].map(sd => ({ p: [sd * 70, 40], j: [sd * 92, -30] }));
  P.ik(-1, -60, -160); P.ik(1, 60, -160);
  P.exp = 'normal'; P.boca = 'reta'; P.olhar = [0.5, -0.6];
  let cv;
  if (t < S4.v1) {
    // "Mas quanto será que elas ganham?": pensa, coça o queixo
    P.ik(1, 30, -250, true); P.frente = [false, true]; P.d.maoR = 16; P.olhar = [0.6, -0.8]; P.boca = 'lado'; P.rostoX = 8 + Math.sin(t * 2) * 4; P.lean = Math.sin(t * 1.5) * 0.02;
    cv = [x + 40, 1460, lerp(1.45, 1.8, easeInOut(prog(t, S4.a, S4.v1)))];
  } else if (t < S4.v2) {
    // R$ 1.876: notas na mão; satisfeito, conta o dinheiro
    const k = easeBack(prog(t, S4.v1, S4.v1 + 0.4));
    P.ik(-1, -110, -170, true); P.ik(1, 110, -170, true); P.frente = [true, true];
    const conta = Math.floor((t - S4.v1) * 3) % 2;
    P.maoE = (c) => { for (let i = 0; i < 4; i++) cedula(c, 0, -40 - i * 4, 0.55 * k, -0.2 + i * 0.12); };
    P.maoD = (c) => cedula(c, 0, -40, 0.55 * k * conta, 0.4);
    P.exp = 'normal'; P.boca = 'sorriso'; P.olhar = [0, 0.6]; P.headTilt = Math.sin(t * 3) * 0.04;
    cv = [x + 30, 1420, lerp(1.75, 1.9, prog(t, S4.v1, S4.v2))];
  } else {
    // R$ 3 a 4 mil ou mais: olhos arregalados; imagina uma montanha de dinheiro caindo nele
    const r = prog(t, S4.v2, S4.v2 + 0.2);
    P.olhoTam = lerp(1.06, 1.9, easeBack(r)); P.exp = 'choque'; P.boca = 'grito'; P.olhar = [0, -0.7];
    P.ik(-1, -150, -360, false); P.ik(1, 150, -360, false);
    if (t > S4.v2 + 1.3) { P.exp = 'feliz'; P.boca = 'forcado'; P.sorrisoW = 1.2; P.jump = Math.abs(Math.sin(t * 6)) * 10; P.blush = 0.6; }
    cv = [x, lerp(1360, 1300, prog(t, S4.v2, S4.fim)), lerp(2.1, 1.3, easeInOut(prog(t, S4.v2 + 0.2, S4.v2 + 1.4))), 0, shake(t, impulse(t, S4.v2, 0.7, 0.35))];
  }
  cam(st, ...cv);
  laboratorio(st, t, { extra: c => {
    // frascos ao redor da cadeira
    estanteTubos(c, x - 330, 1720, 5); frasco(c, x + 300, 1720, 1.1, '#f2a7c0', 'perfume'); frasco(c, x + 400, 1720, 0.9, '#7ab8f0', 'spray'); frasco(c, x - 470, 1720, 1.0, '#f4c430', 'perfume');
    cadeiraLab(c, x, 1732, 1.0);
    // brilho dourado e montanha de dinheiro imaginada
    if (t > S4.v2) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, 1300, 700, '#ffd860', 0.45 * sstep(S4.v2, S4.v2 + 0.4, t)); c.restore(); pilhaDinheiro(c, x, 1760, 1.15, easeOut(prog(t, S4.v2 + 0.5, S4.v2 + 2.2))); }
    P.draw(c, t);
    if (t < S4.v1) { const [hx, hy] = P.cabeca(); interrogacao(c, hx + 140, hy - 140, sstep(S4.pensa, S4.pensa + 0.3, t), t, 1); for (let i = 0; i < 3; i++) moeda(c, hx - 150 + i * 60, hy - 170 + Math.sin(t * 3 + i) * 12, 0.7, Math.cos(t * 5 + i)); }
    if (t > S4.v2) chuvaDinheiro(c, t, S4.v2 + 0.15, { x, larg: 1300, y0: 500, y1: 1900, n: 28, s: 0.75 });
    if (t > S4.v1 && t < S4.v2) chuvaDinheiro(c, t, S4.v1, { x, larg: 700, y0: 700, y1: 1700, n: 10, s: 0.6 });
  } });
  cartaz(st, ['R$ 1.876', 'média de perfumistas'], 430, t, S4.v1, S4.v2 - 0.35, { size: 150, size2: 66 });
  cartaz(st, ['R$ 3 MIL A R$ 4 MIL+', 'relatos de avaliadores especializados'], 430, t, S4.v2, S4.fim - 0.3, { size: 108, size2: 52, cor: '#ffe27a' });
});

// =============================== CENA 5 — ENCERRAMENTO (48,5–58,2) ===============================
const S5 = { a: 48.5, cheira: pal('5a', 3) - 0.2, voce: pal('5a', 2), meia: E('5a') + 0.15, susto: E('5a') + 0.7, cai: E('5a') + 0.95, frase: E('5a') + 1.6, fim: T.duracao };
export const c5 = cena(48.5, T.duracao, (st, t) => {
  base(P, 540, 1730, t, 1);
  const caiu = easeInOut(prog(t, S5.cai, S5.cai + 0.55));
  const sobe = t > S5.cheira - 0.3 && t < S5.meia; P.ik(1, sobe ? 86 : 110, sobe ? -236 : -170, true); P.frente = [false, true]; P.maoD = frascoMao('#f2a7c0', 'perfume', 0.8);
  P.ik(-1, -70, -150);
  P.boca = 'sorriso'; P.exp = 'normal'; P.olhar = [0, 0.4];
  if (t < S5.cheira) { P.olhar = [0.4, 0]; P.rostoX = 6; }
  else if (t < S5.meia) { if (fungar(P, t, S5.cheira, 0.9)) P.exp = 'fechado'; else { P.exp = 'feliz'; P.blush = 0.6; P.headTilt = 0.08 * Math.sin(t * 2.5); } }
  else if (t < S5.susto) { P.exp = 'feliz'; P.boca = 'sorriso'; fungar(P, t, S5.meia + 0.15, 0.4, 20); }
  else { P.exp = 'choque'; P.olhoTam = 1.9; P.boca = 'grito'; P.narizK = 1.2; P.tremor = t < S5.cai ? 1 : 0; P.ik(1, 170, -330, false); P.ik(-1, -170, -320, false); P.maoD = null; }
  if (t > S5.cai) { P.lean = -1.42 * caiu; P.y = 1730 + 40 * caiu; P.pernas = [-1, 1].map(sd => ({ p: [sd * 40 + 60 * caiu, -4 - 120 * caiu * (sd > 0 ? 1 : 0.6)], j: [sd * 40 + 30 * caiu, -70 - 60 * caiu] })); P.espiral = sstep(S5.cai + 0.4, S5.cai + 0.6, t); P.olhoTam = 1.3; P.boca = 'tremendo'; P.exp = 'normal'; }
  const [hx, hy] = P.cabeca();
  const zoom = t < S5.susto ? lerp(1.7, 2.1, easeInOut(prog(t, S5.a, S5.susto))) : t < S5.cai ? 2.5 : lerp(2.5, 1.35, easeInOut(prog(t, S5.cai, S5.cai + 0.7)));
  cam(st, t < S5.cai ? hx + 30 : lerp(hx + 30, 420, prog(t, S5.cai, S5.cai + 0.7)), t < S5.cai ? hy + 170 : lerp(hy + 170, 1560, prog(t, S5.cai, S5.cai + 0.7)), zoom, 0, shake(t, impulse(t, S5.susto, 1, 0.4) + impulse(t, S5.cai + 0.55, 0.9, 0.3)));
  laboratorio(st, t, { extra: c => {
    P.draw(c, t);
    if (t < S5.meia + 0.2) { const [mx, my] = P.mao(1); aroma(c, mx, my - 130, hx + 6, hy + 20, t, '#f7a8c8', sstep(S5.cheira, S5.cheira + 0.4, t) * (1 - sstep(S5.meia, S5.meia + 0.2, t))); if (t > S5.cheira + 0.9) coracoes(c, hx + 100, hy - 40, t, 1 - sstep(S5.meia, S5.meia + 0.2, t)); }
    // a meia fedida entra pela direita, na frente do rosto
    if (t > S5.meia && t < S5.cai + 1.2) {
      const e = easeOut(prog(t, S5.meia, S5.meia + 0.3)), sai = easeInOut(prog(t, S5.cai, S5.cai + 0.6));
      const x1 = lerp(1500, hx + 70, e) + sai * 600, y1 = hy - 10;
      bracoFora(c, 1700, y1 + 260, x1, y1, (cc, x, y, tt) => meia(cc, x - 6, y + 128, 0.55, 0.1, tt), t, '#3a8ad8');
      fedor(c, x1 + 20, y1 + 120, 0.7, t, e * (1 - sai));
    }
    if (t > S5.susto && t < S5.cai) linhasSusto(c, hx, hy - 60, 110, 1);
    if (t > S5.cai + 0.5) { const [kx, ky] = P.cabeca(); estrelasTontas(c, kx, ky - 50, 110, t, sstep(S5.cai + 0.5, S5.cai + 0.7, t)); }
    bancada(c, 1200, 2400, 1690);
  } });
  cartaz(st, ['VOCÊ TRABALHARIA', 'COM ISSO?'], 470, t, S5.frase, 1e9, { size: 104, size2: 104 });
});

// ---------- luz de cada cena (personagens iluminados pelo ambiente) ----------
const DIA = { dir: 1, sombra: 0.3, tinta: '#eaf4ff', tintaA: 0.08, aro: 'rgba(255,246,220,0.95)', aroA: 0.7, topo: 0.18, proj: { a: 0.3, dx: 0.5, comp: 0.24, blur: 8 } };
const CASA = { dir: 1, sombra: 0.34, tinta: '#ffd9a0', tintaA: 0.12, aro: 'rgba(255,222,160,0.95)', aroA: 0.8, topo: 0.16, proj: { a: 0.36, dx: 0.6, comp: 0.26, blur: 7 } };
const OURO = { ...DIA, tinta: '#ffe6a0', tintaA: 0.14, aro: 'rgba(255,220,120,1)', aroA: 0.9 };
for (const [k, f] of [[c1, t => t > S1.sala ? CASA : DIA], [c2, () => DIA], [c3, () => DIA], [c4, t => t > S4.v2 ? OURO : DIA], [c5, () => DIA]]) {
  const cr = k.criar; k.criar = st => { const o = cr(st), d = o.desenhar; o.desenhar = t => { luz(f(t)); d(t); }; return o; };
}
export const MARCAS = { S1, S2, S3, S4, S5 };
