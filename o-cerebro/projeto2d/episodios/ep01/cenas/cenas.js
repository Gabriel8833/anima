// CÉREBRO — cenas 1 a 6 (~59 s, científico e misterioso)
import { clamp, lerp, sstep, win, easeOut, easeInOut, easeBack, TAU, rng, shake, impulse, mix } from '../../../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad } from '../../../motor/desenho.js';
import { CHAO, tinta, luz, desatura, telaDe, centro, CI } from '../../../cenarios/mog.js';
import { instantaneo, falha, varredura, cerebro, rede, icone, particulas, olhoGrande, retina, RET, padraoLacuna, vasoRubin, mullerLyer, memoriaCartao, fraseFinal } from '../../../cenarios/cerebro.js';
import { jovemM, pedestre } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = id => L[id].inicio, E = id => L[id].fim;
function pal(id, i0) { const f = L[id], ws = f.texto.split(' '), p = ws.map(w => w.length + 2), tot = p.reduce((a, b) => a + b, 0); let acc = 0; for (let i = 0; i < i0; i++) acc += p[i]; return lerp(f.inicio, f.fim, acc / tot); }
const W = 1080, H = 1920;

// ---------- elenco ----------
const PE = jovemM(1);                                  // a personagem (camiseta verde-água)
const P = [0, 2, 3, 4, 5].map(i => pedestre(i));
const TODOS = [PE, ...P];
for (const Q of TODOS) { const r = Q.reset.bind(Q), s0 = Q.s, d0 = { ...Q.d }; Q.reset = () => { r(); Object.assign(Q.d, d0); Q.s = s0; Q.alpha = 1; Q.semSombra = false; Q.semPernas = false; Q.opaco = 0; Q.lean = 0; Q.pernas = null; Q.flip = 1; return Q; }; }

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.6, o = 0) => ((t + o) % f) < 0.16 ? 1 : 0;
const respira = t => Math.sin(t * 1.2) * 2.5;
function anda(Q, t, vel = 6, o = 0) { Q.walk = t * vel + o; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.25, 0.3, 0.15 - sw * 0.25, 0.3); }
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.6, o); Q.headY = respira(t + o); Q.ik(-1, -55, -150); Q.ik(1, 55, -150); return Q; }
function cam(st, x, y, z, rot = 0, shk = [0, 0]) { st.setCam(x, y, z, rot, shk); }
const fundoEscuro = (st, a = '#0a0614', b = '#140a28') => { const c = st.c; vgrad(c, 0, 0, W, H, [[0, a], [1, b]]); };
// rua movimentada com a personagem andando (tf = tempo "congelado" para a pose)
function rua(st, t, tf, { glitch = 0, some = [], k = 0, cv = null, extra = null } = {}) {
  const x0 = 200 + tf * 110;
  base(PE, x0, 1730, tf, 1); anda(PE, tf, 6); PE.olhar = [1, 0]; PE.rostoX = 8;
  const gente = [[P[0], 1500, -170, 1700, 2], [P[1], -300, 140, 1690, 3], [P[2], 1900, -210, 1740, 4], [P[3], 700, 90, 1680, 5], [P[4], -900, 200, 1720, 6]].map(([Q, xi, v, y, o], i) => { base(Q, xi + v * tf, y, tf, o); anda(Q, tf, 7, o); Q.olhar = [Math.sign(v), 0]; Q.alpha = some[i] ?? 1; return Q; });
  // falhas: gente sumindo por frações de segundo
  if (glitch > 0) { const f = Math.floor(t * 12); for (let i = 0; i < gente.length; i++) if (rng(f * 7 + i)() < 0.18 * glitch) gente[i].alpha = 0; }
  if (cv) cam(st, ...cv);
  const desloca = glitch > 0 && rng(Math.floor(t * 8))() < 0.3 * glitch ? 120 : 0;
  centro(st, tf, { k, extra: c => { for (const Q of gente) if (Q.alpha > 0.01 && Q.y < 1730) Q.draw(c, tf); PE.draw(c, tf);
    // banca de flores que muda de lugar sozinha
    const bx = 1150 + desloca; rrect(c, bx - 90, 1560, 180, 120, 8, '#8a5a3a', { lw: 4 }); for (let i = 0; i < 6; i++) circle(c, bx - 60 + i * 24, 1550 - (i % 2) * 14, 16, ['#e2473a', '#f4c430', '#e86a8a'][i % 3], { lw: 3 });
    for (const Q of gente) if (Q.alpha > 0.01 && Q.y >= 1730) Q.draw(c, tf); extra?.(c, gente); } });
  return gente;
}

// =============================== CENA 1 — A REALIDADE NÃO É O QUE PARECE (0–9,7) ===============================
const C1 = { falhas: 1.6, congela: E('1a') - 0.15, some: pal('1b', 5), olho: E('1b') - 1.9 };
export const c1 = { inicio: 0, fim: I('2a') - 0.25, criar: st => ({ desenhar(t) {
  const tf = Math.min(t, C1.congela), conge = t > C1.congela;
  if (t < C1.olho) {
    // as pessoas somem uma a uma no "escondendo coisas"
    const some = [0, 1, 2, 3, 4].map(i => 1 - sstep(C1.some + i * 0.35, C1.some + i * 0.35 + 0.25, t));
    const x0 = 200 + tf * 110, hx = x0, hy = 1730 - 290;
    const u = easeInOut(prog(t, 0, C1.congela)), uz = easeInOut(prog(t, C1.congela, C1.olho));
    const cv = [lerp(x0 + 60, hx + 12, u), lerp(1380, hy, u), lerp(1.2, 2.6, u) * lerp(1, 2.2, uz)];
    const gente = rua(st, t, tf, { glitch: conge ? 0 : sstep(C1.falhas, C1.falhas + 0.5, t), some, cv, extra: (c, g) => { if (conge) g.forEach((Q, i) => { const [qx, qy] = Q.cabeca(); particulas(c, qx, qy + 120, (t - (C1.some + i * 0.35)) / 0.8, '#5ae8ff', 24, i + 3); }); } });
    if (!conge) { const bur = Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.1)) > 0.55 ? 1 : 0; falha(st, sstep(C1.falhas, C1.falhas + 0.4, t) * bur * 0.8, Math.floor(t * 20)); }
    else { desatura(st, 0.7); tinta(st, '#5a8ad8', 0.25); varredura(st, 1, t); falha(st, win(t, C1.congela, C1.congela + 0.05, C1.congela + 0.12, C1.congela + 0.25), 9); }
    return;
  }
  // close extremo no olho e a pupila se abre até engolir a tela
  const k = prog(t, C1.olho, c1.fim);
  fundoEscuro(st);
  olhoGrande(st.c, W / 2, H / 2, lerp(300, 900, easeInOut(k)), t, { pupila: lerp(0.36, 1.0, easeInOut(sstep(0.35, 1, k))), olhar: [0, 0] });
  desatura(st, 0.3 * (1 - k)); varredura(st, 1 - k, t);
} }) };

// =============================== CENA 2 — O CÉREBRO FILTRA INFORMAÇÕES (9,7–20,0) ===============================
const C2 = { chegam: I('2a') + 0.3, nao: pal('2a', 12), seleciona: pal('2b', 4), ignora: pal('2b', 9), segue: E('2b') - 1.6 };
const TIPOS = ['rosto', 'carro', 'placa', 'arvore', 'cor', 'movimento'];
const FLUXO = (() => { const r = rng(17), out = []; for (let i = 0; i < 46; i++) out.push({ tipo: TIPOS[i % 6], t0: r() * 9, x0: -200 + r() * 1480, fica: r() < 0.3, curva: (r() - 0.5) * 600, alvo: [540 + (r() - 0.5) * 420, 980 + (r() - 0.5) * 260], s: 0.55 + r() * 0.45 }); return out; })();
export const c2 = { inicio: I('2a') - 0.25, fim: I('3a') - 0.25, criar: st => ({ desenhar(t) {
  const tl = t - c2.inicio, aparece = sstep(c2.inicio, c2.inicio + 0.8, t);
  const sel = sstep(C2.seleciona - 0.2, C2.seleciona + 0.3, t);
  // a câmera acompanha um sinal pelas conexões no fim
  const seg = prog(t, C2.segue, c2.fim);
  const cz = lerp(0.85, 1.0, prog(t, c2.inicio, C2.segue)) * lerp(1, 3.2, easeInOut(seg));
  const cx = lerp(540, 380, easeInOut(seg)), cy = lerp(1050, 900, easeInOut(seg));
  cam(st, cx, cy, cz, lerp(0, 0.25, easeInOut(seg)));
  fundoEscuro(st, '#06040e', '#0e0820');
  st.camada(0.4, c => rede(c, 540, 1000, t, { n: 40, raio: 1300, a: 0.5 * aparece, seed: 9 }));
  st.mundo(c => {
    cerebro(c, 540, 1000, 1.05, t, { brilho: 0.6 + sel * 0.5, pulso: Math.pow(Math.max(0, Math.sin(t * 2.4)), 8), alpha: aparece });
    rede(c, 540, 930, t, { n: 22, raio: 330, a: 0.8 * aparece, seed: 4, vel: 1 + sel });
    // feixes de informação chegando de todos os lados
    for (const f of FLUXO) {
      const tt = (tl * 1.05 - f.t0 + 9) % 9, u = tt / 2.6; if (u > 1.25) continue;
      const decide = t > C2.seleciona, dentro = Math.min(1, u);
      const x0 = f.x0, y0 = -300, [ax, ay] = f.alvo, mx = (x0 + ax) / 2 + f.curva, my = 300;
      let px = (1 - dentro) * (1 - dentro) * x0 + 2 * (1 - dentro) * dentro * mx + dentro * dentro * ax, py = (1 - dentro) * (1 - dentro) * y0 + 2 * (1 - dentro) * dentro * my + dentro * dentro * ay;
      const corte = 0.62;   // ponto onde o cérebro "decide"
      if (decide && !f.fica && u > corte) { particulas(c, px, py, (u - corte) / 0.4, '#7a9aff', 14, f.t0 * 10 | 0); continue; }
      const a = sstep(0, 0.1, u) * (u > 1 ? 1 - (u - 1) / 0.25 : 1);
      if (u < 1) { c.save(); c.globalCompositeOperation = 'screen'; line(c, [[px, py], [lerp(px, x0, 0.12), lerp(py, y0, 0.12)]], f.fica && decide ? 'rgba(120,255,200,0.6)' : 'rgba(150,180,255,0.45)', 10 * f.s); c.restore(); }
      icone(c, f.tipo, px, py, f.s * (u > 1 ? 1 - (u - 1) * 3 : 1), t, a * aparece);
      if (decide && f.fica && u > corte) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, px, py, 110 * f.s, '#5affb0', 0.8 * sstep(corte, corte + 0.08, u)); c.restore(); }
    }
    // excesso: "milhares" de pontinhos de luz entrando
    const r = rng(3); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 140; i++) { const u = ((tl * (0.5 + r()) + r()) % 1), x0 = r() * 1400 - 160, ax = 540 + (r() - 0.5) * 600; const px = lerp(x0, ax, u), py = lerp(-200, 980, u); circle(c, px, py, 3 + r() * 3, i % 2 ? '#9ab8ff' : '#ff9ad8', { stroke: null, alpha: aparece * (decide2(t) && i % 3 && u > 0.6 ? 0 : 0.8) }); } c.restore();
  });
  if (t > C2.nao && t < C2.seleciona) { const k = win(t, C2.nao, C2.nao + 0.2, C2.seleciona - 0.4, C2.seleciona - 0.1); st.overlay('#ff2a6a', 0.12 * k * (0.6 + 0.4 * Math.sin(t * 30))); falha(st, 0.35 * k * (Math.sin(t * 13) > 0.6 ? 1 : 0), Math.floor(t * 15)); }
  luz(st, W / 2, H * 0.52, 700, '#ff5ad8', 0.15 * aparece);
} }) };
const decide2 = t => t > C2.seleciona;

// =============================== CENA 3 — O PONTO CEGO (20,0–30,2) ===============================
const C3 = { retina: I('3a') + 0.95, marca: pal('3a', 3), padrao: I('3b') - 0.1, preenche: pal('3b', 5), completo: pal('3b', 7) + 0.2, revela: pal('3b', 10), para: I('3c') };
export const c3 = { inicio: I('3a') - 0.25, fim: I('4a') - 0.25, criar: st => ({ desenhar(t) {
  const c = st.c;
  if (t < C3.retina) {   // close extremo no olho, a câmera mergulha na pupila
    const k = prog(t, c3.inicio, C3.retina);
    fundoEscuro(st);
    olhoGrande(c, W / 2, H / 2, lerp(420, 1500, Math.pow(k, 2.2)), t, { pupila: lerp(0.32, 0.5, k), olhar: [0, 0], iris: '#5a7ab0' });
    st.overlay('#000', sstep(0.8, 1, k));
    return;
  }
  if (t < C3.padrao) {   // a retina, e o disco óptico (o ponto cego)
    const k = prog(t, C3.retina, C3.padrao), [dx, dy] = RET.disco;
    fundoEscuro(st, '#100406', '#1a0608');
    const z = lerp(1.0, 1.9, easeInOut(sstep(0.35, 1, k)));
    c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.rotate(k * 0.2); c.translate(-lerp(0, dx, easeInOut(sstep(0.35, 1, k))), -lerp(0, dy, easeInOut(sstep(0.35, 1, k))));
    retina(c, 0, 0, 640, t, { marca: sstep(C3.marca - 0.2, C3.marca + 0.2, t) });
    c.restore();
    st.overlay('#000', 1 - sstep(C3.retina, C3.retina + 0.35, t));
    st.vignette(0.7);
    return;
  }
  // o padrão com a lacuna: o cérebro completa a parte que falta
  const k = prog(t, C3.padrao, c3.fim);
  const preenche = easeInOut(prog(t, C3.preenche, C3.completo));
  const revela = t > C3.revela && t < C3.para ? (Math.sin((t - C3.revela) * 9) > 0 ? 1 : 0.25) : 0;
  const z = t > C3.para ? lerp(1, 0.25, easeInOut(prog(t, C3.para, c3.fim))) : lerp(1.15, 1.0, k);
  c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.rotate((t > C3.para ? prog(t, C3.para, c3.fim) * 0.8 : 0) + Math.sin(t * 0.6) * 0.02); c.translate(-W / 2, -H / 2);
  padraoLacuna(c, -200, -200, W + 400, H + 400, t, { hx: 560, hy: 900, hr: 150, preenche, revela });
  c.restore();
  // o "olho" que observa o padrão, no canto: tranquilo, sem perceber nada
  if (t > C3.completo && t < C3.para) { const a = sstep(C3.completo, C3.completo + 0.3, t); c.save(); c.globalAlpha = a; rrect(c, 690, 1180, 330, 230, 24, 'rgba(10,8,20,0.85)', { stroke: '#5ae8ff', lw: 4 }); c.save(); c.beginPath(); c.rect(700, 1190, 310, 210); c.clip(); olhoGrande(c, 855, 1295, 80, t, { pupila: 0.38, olhar: [-0.6, -0.4], piscar: pisca(t, 1.8) ? 1 : 0 }); c.restore(); c.restore(); }
  if (t > C3.para) falha(st, 0.6 * sstep(C3.para, C3.para + 0.4, t) * (Math.sin(t * 17) > 0.2 ? 1 : 0), Math.floor(t * 20));
  st.overlay('#000', 1 - sstep(C3.padrao, C3.padrao + 0.3, t));
  st.vignette(0.6);
} }) };

// =============================== CENA 4 — O CÉREBRO INTERPRETA O MUNDO (30,2–41,6) ===============================
const C4 = { vaso: I('4a') + 1.2, rosto: pal('4a', 6) - 0.1, vira: pal('4a', 8), memorias: pal('4a', 10), interp: pal('4a', 15), ilusao: I('4b'), aperta: pal('4b', 6), mede: pal('4b', 9) };
function galeria(st, t, extra) {
  st.camada(0.5, c => { vgrad(c, -1400, -400, 4000, CHAO + 400, [[0, '#120c22'], [1, '#1e1436']]); for (let i = -3; i < 6; i++) rrect(c, i * 460, 300, 20, CHAO - 300, 2, 'rgba(255,255,255,0.03)', { stroke: null }); });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 600, [[0, '#2a2040'], [1, '#140e24']]); c.save(); c.globalCompositeOperation = 'screen'; shape(c, cc => { cc.moveTo(480, 0); cc.lineTo(600, 0); cc.lineTo(900, CHAO + 60); cc.lineTo(180, CHAO + 60); cc.closePath(); }, 'rgba(255,230,180,0.08)', { stroke: null }); c.restore(); extra(c); });
}
export const c4 = { inicio: I('4a') - 0.25, fim: I('5a') - 0.25, criar: st => ({ desenhar(t) {
  const c = st.c;
  const leitura = t < C4.vira ? 0 : (t < C4.memorias ? easeInOut(prog(t, C4.vira, C4.vira + 0.5)) : (Math.sin((t - C4.memorias) * Math.PI * 1.25) > 0 ? 1 : 0) * 0.98 + 0.01);
  base(PE, 860, 1730, t, 1); PE.olhar = [-0.8, -0.5]; PE.rostoX = -10; PE.boca = 'reta';
  if (t > C4.rosto) { PE.exp = 'preocupado'; PE.boca = 'torto'; PE.headTilt = Math.sin(t * 2) * 0.12; PE.olhar = [-0.8 + Math.sin(t * 3) * 0.2, -0.5]; PE.frente = [false, true]; const [hx, hy] = PE.cabeca(); PE.ik(1, -20, -270); }
  if (t > C4.ilusao) { PE.exp = 'normal'; PE.aperta = t > C4.aperta ? 0.8 : 0; PE.olhar = [-0.8, -0.4]; }
  if (t > C4.mede + 0.4) { PE.exp = 'choque'; PE.boca = 'o'; PE.aperta = 0; PE.olhoTam *= 1.3; PE.headTilt = 0; }
  const [hx, hy] = PE.cabeca();
  // planos que alternam entre o rosto dela e a figura
  const plano = t < C4.vaso ? 'geral' : t < C4.rosto ? 'figura' : t < C4.vira ? 'rosto' : t < C4.memorias ? 'figura' : t < C4.ilusao ? 'memorias' : t < C4.aperta ? 'linhas' : t < C4.mede ? 'rosto' : 'linhas';
  if (plano === 'memorias') {   // memórias e experiências como fragmentos luminosos ao redor do cérebro
    const k = prog(t, C4.memorias, C4.ilusao);
    cam(st, 540, 960, lerp(1.0, 1.12, k), Math.sin(t * 0.5) * 0.05);
    fundoEscuro(st, '#0a0616', '#160c2a');
    st.mundo(c => {
      cerebro(c, 540, 1180, 0.62, t, { brilho: 1, pulso: Math.pow(Math.max(0, Math.sin(t * 3)), 8) });
      vasoRubin(c, 540, 560, 0.42, t, leitura);
      const tipos = ['vaso', 'conversa', 'casa', 'sol', 'cachorro', 'conversa', 'vaso'];
      tipos.forEach((tp, i) => { const an = i / tipos.length * TAU + t * 0.6, r = 380 + Math.sin(t + i) * 30; let x = 540 + Math.cos(an) * r, y = 1180 + Math.sin(an) * r * 0.75;
        const voa = sstep(C4.interp + i * 0.12, C4.interp + i * 0.12 + 0.6, t); if (tp === 'vaso' || tp === 'conversa') { x = lerp(x, 540, voa); y = lerp(y, 560, voa); }
        memoriaCartao(c, x, y, 0.75 * (1 - voa * 0.6), t, tp, sstep(C4.memorias + i * 0.1, C4.memorias + i * 0.1 + 0.3, t) * (1 - voa * 0.9));
        c.save(); c.globalCompositeOperation = 'screen'; line(c, [[540, 1180], [x, y]], 'rgba(255,210,120,0.25)', 3); c.restore(); });
    });
    return;
  }
  if (plano === 'linhas') {   // duas linhas do mesmo tamanho que parecem diferentes
    const m = sstep(C4.mede, C4.mede + 0.5, t);
    cam(st, 540, 960, 1);
    fundoEscuro(st, '#0a0a18', '#12102a');
    mullerLyer(c, W / 2, 900 + Math.sin(t * 0.8) * 10, 1.25 + Math.sin(t * 0.7) * 0.03, t, { mede: m, a: sstep(C4.ilusao, C4.ilusao + 0.3, t) });
    if (m > 0) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, W / 2 - 375, 900, 200, '#5ae8ff', 0.4 * m); glow(c, W / 2 + 375, 900, 200, '#5ae8ff', 0.4 * m); c.restore(); }
    return;
  }
  let cv;
  if (plano === 'geral') cv = [620, 1100, lerp(0.95, 1.05, prog(t, c4.inicio, C4.vaso))];
  else if (plano === 'figura') cv = [460, 820, lerp(1.9, 2.1, prog(t, C4.vaso, C4.vira + 0.6))];
  else cv = [hx - 30, hy + 30, 3.0];
  cam(st, cv[0], cv[1], cv[2]);
  galeria(st, t, c => { vasoRubin(c, 460, 820, 0.62, t, leitura); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 460, 820, 460, '#ffe0a0', 0.25); c.restore(); PE.draw(c, t); });
  if (plano === 'rosto' && t > C4.rosto) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, W * 0.25, H * 0.4, 500, leitura > 0.5 ? '#5ae8ff' : '#ffd27a', 0.3); c.restore(); }
} }) };

// =============================== CENA 5 — VOCÊ NÃO VÊ TUDO (41,6–49,1) ===============================
const C5 = { somem: I('5a') + 0.5, versao: I('5b'), monta: pal('5b', 5) };
const COLS = 6, LINHAS = 10, TW = W / COLS, TH = H / LINHAS;
const PECAS = (() => { const r = rng(31), out = []; for (let j = 0; j < LINHAS; j++) for (let i = 0; i < COLS; i++) out.push({ i, j, some: r(), volta: r(), dx: (r() - 0.5) * 1600, dy: (r() - 0.5) * 2200, rot: (r() - 0.5) * 3 }); return out; })();
export const c5 = { inicio: I('5a') - 0.25, fim: I('6a') - 0.3, criar: st => ({ desenhar(t) {
  const c = st.c, tl = t - c5.inicio + 10;
  const x0 = 200 + tl * 110;
  const rot = Math.sin(t * 0.4) * 0.06 + prog(t, c5.inicio, c5.fim) * 0.08;
  rua(st, t, tl, { cv: [x0 + 80, 1350, 1.05, rot], k: 0.25 });
  tinta(st, '#5a6ad8', 0.15);
  // quebra-cabeça: partes somem (vazio com grade) e o cérebro devolve peças
  const sn = instantaneo(st), sc = st.scale;
  for (const p of PECAS) {
    const tSome = C5.somem + p.some * 2.6, tVolta = C5.versao + 0.2 + p.volta * 2.8;
    if (t < tSome) continue;
    const x = p.i * TW, y = p.j * TH;
    const voa = prog(t, tVolta, tVolta + 0.55);
    if (voa < 1) { c.save(); c.fillStyle = '#05040c'; c.fillRect(x, y, TW + 1, TH + 1); c.strokeStyle = 'rgba(90,232,255,0.35)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + k * TW / 4, y); c.lineTo(x + k * TW / 4, y + TH); c.moveTo(x, y + k * TH / 4); c.lineTo(x + TW, y + k * TH / 4); c.stroke(); } c.restore(); }
    if (t > tVolta) { const e = easeOut(voa), px = x + p.dx * (1 - e), py = y + p.dy * (1 - e); c.save(); c.translate(px + TW / 2, py + TH / 2); c.rotate(p.rot * (1 - e)); c.drawImage(sn, x * sc, y * sc, TW * sc, TH * sc, -TW / 2, -TH / 2, TW, TH); c.strokeStyle = `rgba(90,232,255,${0.9 * (1 - sstep(0.85, 1, voa)) + 0.15})`; c.lineWidth = 4; c.strokeRect(-TW / 2, -TH / 2, TW, TH); c.restore(); if (voa > 0.95 && voa < 1) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, x + TW / 2, y + TH / 2, TW, '#5ae8ff', 0.6); c.restore(); } }
  }
  // o cérebro, translúcido, montando tudo
  const ab = sstep(C5.versao - 0.3, C5.versao + 0.4, t);
  if (ab > 0) { c.save(); c.globalAlpha = 0.85 * ab; cerebro(c, W / 2, 420, 0.75, t, { brilho: 1.2 }); c.restore(); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = ab; for (const p of PECAS) { const tVolta = C5.versao + 0.2 + p.volta * 2.8, voa = prog(t, tVolta, tVolta + 0.55); if (voa > 0 && voa < 1) line(c, [[W / 2, 470], [p.i * TW + TW / 2 + p.dx * (1 - easeOut(voa)), p.j * TH + TH / 2 + p.dy * (1 - easeOut(voa))]], 'rgba(90,232,255,0.5)', 4); } c.restore(); }
  varredura(st, 0.4, t);
} }) };

// =============================== CENA 6 — A REVELAÇÃO FINAL (49,1–fim) ===============================
const C6 = { some: I('6b'), cerebro: pal('6b', 6), pulso: E('6b') + 0.35, preto: E('6b') + 0.75, frase: E('6b') + 1.05 };
export const c6 = { inicio: I('6a') - 0.3, fim: T.duracao, criar: st => ({ desenhar(t) {
  const c = st.c, tl = t - c6.inicio + 20;
  if (t < C6.preto) {
    const x0 = 200 + tl * 110, k = easeInOut(prog(t, c6.inicio, C6.some + 1.2));
    base(PE, x0, 1730, tl, 1); const [hx, hy] = PE.cabeca();
    const somem = sstep(C6.some, C6.cerebro + 0.6, t);
    rua(st, t, tl, { cv: [lerp(x0 + 80, hx + 14, k), lerp(1350, hy - 4, k), lerp(1.05, 4.2, k)], k: 0.4 + somem * 0.4 });
    st.overlay('#000', somem * 0.97);
    varredura(st, somem, t);
    // sobra só o cérebro iluminado no centro
    const ab = sstep(C6.cerebro - 0.4, C6.cerebro + 0.6, t), pul = impulse(t, C6.pulso, 1, 0.45);
    cerebro(c, W / 2, H / 2 + 40, 0.95 + ab * 0.1, t, { brilho: 1.3, pulso: pul * 3 + Math.pow(Math.max(0, Math.sin(t * 3)), 10) * 0.6, alpha: ab });
    if (pul > 0.05) st.overlay('#ffffff', pul * 0.25);
    st.overlay('#000', sstep(C6.pulso + 0.1, C6.preto, t));
    return;
  }
  fundoEscuro(st, '#000000', '#04020a');
  fraseFinal(st, t, C6.frase);
} }) };
