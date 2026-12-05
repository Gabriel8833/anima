// TÊNIS NO FIO — curiosidade urbana vertical (cenas 1 a 6)
import { clamp, lerp, sstep, win, easeOut, easeIn, easeInOut, TAU, rng, shake } from '../../../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, sparkle } from '../../../motor/desenho.js';
import { CHAO, POSTES, TENIS_X, pontoTenis, fioY, rua, parTenis, tenisLado, balanco, tinta, luz, cone, folhas } from '../../../cenarios/bairro.js';
import { jovemCapuz, pedro, dudu, roberto, passante } from '../../../personagens/elenco.js';

const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const F = (id, u) => lerp(L[id].inicio, L[id].fim, u);
const W = 1080, H = 1920;
const [TX, TY] = pontoTenis();

const G = [0, 1, 2, 3].map(jovemCapuz), PE = pedro(), DU = dudu(), RO = roberto(), PA = passante();
for (const Q of [...G, PE, DU, RO, PA]) { const r = Q.reset.bind(Q), s0 = Q.s; Q.reset = () => { r(); Q.semBracos = false; Q.s = s0; Q.alpha = 1; return Q; }; }

// ---------- ajudantes ----------
const corta = (t, lista) => { let r = null; for (const [a, fn] of lista) if (t >= a) r = fn; return r; };
const prog = (t, a, b) => clamp((t - a) / (b - a));
const tela = (st, wx, wy) => { const k = st.cam; return [(wx - k.x) * k.zoom + W / 2, (wy - k.y) * k.zoom + H / 2]; };
const respira = t => Math.sin(t * 1.6) * 2;
const pisca = (t, f = 4.3, o = 0) => ((t + o) % f) < 0.13 ? 1 : 0;
function anda(Q, x, y, t, vel = 7) { Q.x = x; Q.y = y; Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.2 + sw * 0.22, 0.3, 0.2 - sw * 0.22, 0.3); }
const TOPO_TENIS = TY + 150;   // centro visual do par
// luz noturna: azul + cone do poste em x
function noite(st, postes = [POSTES[1]], k = 1) { tinta(st, '#3a4a8a', 0.62 * k); for (const px of postes) { const [lx, ly] = tela(st, px + 160, 890), [bx, by] = tela(st, px + 160, CHAO); cone(st, lx, ly, bx, by, 260 * st.cam.zoom, k); luz(st, lx, ly, 220 * st.cam.zoom, 'rgba(255,220,150,0.9)', k); luz(st, bx, by, 380 * st.cam.zoom, 'rgba(255,200,130,0.45)', k); } }
// par de tênis "girando" (câmera orbitando): achata em x e troca o lado da frente
function tenisGira(c, t, phi, vento = 0) { const k = Math.cos(phi); c.save(); c.translate(TX, TY); c.scale(Math.max(0.25, Math.abs(k)) * Math.sign(k || 1), 1); parTenis(c, 0, 0, t, { vento }); c.restore(); }
// par voando, girando pelo cadarço
function tenisVoando(c, x, y, ang, s = 1) { const d = 70 * s; const a = [x + Math.cos(ang) * d, y + Math.sin(ang) * d], b = [x - Math.cos(ang) * d, y - Math.sin(ang) * d]; line(c, [a, b], '#f6f2ea', 4 * s); for (const [p, sg] of [[a, 1], [b, -1]]) { c.save(); c.translate(p[0], p[1]); c.rotate(ang + (sg > 0 ? 0 : Math.PI) + Math.PI / 2); c.scale(s * 0.9, s * 0.9); c.translate(40, 74); tenisLado(c); c.restore(); } }

// =============== CENA 1 — o mistério ===============
const C1 = { sobe: 4.2, close: L['1b'].inicio - 0.1, ceu: L['1c'].inicio - 0.15 };
export const c1 = { inicio: 0, fim: L['2a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[0, 'rua'], [C1.sobe, 'sobe'], [C1.close, 'close'], [C1.ceu, 'ceu']]);
  let vento = 0, rot = 0, extra = null;
  if (fase === 'rua') {   // travelling pela rua no fim da tarde: um cachorro passa, alguém varre a calçada
    const u = prog(t, 0, C1.sobe);
    st.setCam(lerp(-700, 700, easeInOut(u)), 1360, 1.0);
    extra = c => { const dx = lerp(-400, 900, u); ellipse(c, dx, CHAO + 4, 70, 10, 'rgba(0,0,0,0.2)', { stroke: null }); cachorro(c, dx, CHAO, t); };
  } else if (fase === 'sobe') {   // a câmera sobe até os fios e revela os tênis
    const u = easeInOut(prog(t, C1.sobe, C1.close));
    st.setCam(lerp(700, TX, u), lerp(1360, TOPO_TENIS, u), lerp(1.0, 1.7, u));
  } else if (fase === 'close') {   // close nos tênis: cadarço, desgaste; uma rajada de vento
    const u = prog(t, C1.close, C1.ceu); vento = win(u, 0.35, 0.5, 0.75, 1);
    st.setCam(TX - 20 + Math.sin(t * 0.7) * 10, TY + 130, lerp(3.6, 4.4, easeInOut(u)), 0.02);
  } else {   // contra o céu, um passarinho pousa no fio
    const u = prog(t, C1.ceu, c1.fim); rot = lerp(0.02, -0.05, u);
    st.setCam(lerp(TX + 40, TX - 60, u), lerp(TY + 160, TY + 60, u), lerp(2.6, 2.2, u), rot);
  }
  rua(st, t, { hora: 0, vento, desf: fase === 'close' ? 2 : 1, extra: c => { extra?.(c); if (fase === 'ceu' || fase === 'close') passaro(c, t, prog(t, C1.ceu, c1.fim)); if (fase === 'close') folhasMundo(c, t, vento); } });
  tinta(st, '#ff9a5a', 0.22, 'soft-light'); luz(st, ...tela(st, 300, 1250), 900, 'rgba(255,190,120,0.5)', 0.5);
} }) };
function cachorro(c, x, y, t) { const p = Math.sin(t * 14); c.save(); c.translate(x, y); for (const [dx, f] of [[-40, 1], [-24, -1], [28, 1], [44, -1]]) line(c, [[dx, -36], [dx + p * 10 * f, 0]], '#c8904a', 10); ellipse(c, 0, -50, 62, 26, '#d8a05a', { lw: 4 }); circle(c, 66, -76, 26, '#d8a05a', { lw: 4 }); ellipse(c, 90, -70, 14, 10, '#d8a05a', { lw: 3 }); circle(c, 92, -74, 4, OUT, { stroke: null }); circle(c, 70, -82, 4, OUT, { stroke: null }); ellipse(c, 54, -98, 10, 16, '#a8703a', { lw: 3 }, -0.4); line(c, [[-60, -56], [-86, -80 + p * 6]], '#d8a05a', 8); c.restore(); }
function passaro(c, t, u) { const k = sstep(0, 0.6, u), x = lerp(TX + 520, TX + 190, k), y = lerp(TY - 300, fioY(TX + 190, 1) - 14, k) - Math.sin(k * Math.PI) * 60; c.save(); c.translate(x, y); ellipse(c, 0, 0, 22, 14, '#3a3a44', { lw: 3 }); circle(c, -18, -8, 10, '#3a3a44', { lw: 3 }); poly(c, [[-28, -8], [-36, -5], [-28, -3]], '#e0a040', { stroke: null }); const asa = k < 1 ? Math.sin(t * 30) * 0.8 : 0; c.save(); c.rotate(asa); ellipse(c, 4, -10, 18, 7, '#2a2a34', { lw: 2 }); c.restore(); c.restore(); }
function folhasMundo(c, t, k) { folhas(c, TX - 500, TY - 100, 1000, 500, t, k, 14); }

// =============== CENA 2 — a teoria das gangues ===============
const C2 = { olha: F('2a', 0.5), tenis: F('2a', 0.78) };
const XG = [300, 430, 560, 690];
export const c2 = { inicio: c1.fim, fim: L['3a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c2.inicio, 'grupo'], [C2.olha, 'olha'], [C2.tenis, 'tenis']]);
  G.forEach((Q, i) => { Q.reset(); Q.x = XG[i]; Q.y = CHAO + (i % 2) * 8; Q.piscar = pisca(t, 3.8, i); Q.olhar = [i < 2 ? 0.7 : -0.7, 0.2]; Q.rostoX = i < 2 ? 8 : -8; Q.headTilt = (i < 2 ? 1 : -1) * 0.06; Q.boca = 'reta'; Q.sob = [-3, -3]; Q.sobA = [0.2, -0.2]; Q.headY = respira(t + i);
    if (i === 1) { Q.ik(1, 80, -190 + Math.sin(t * 6) * 10); Q.boca = Math.sin(t * 9) > 0 ? 'reta' : 'medo'; } if (i === 3) Q.ik(-1, -30, -170); });
  const olhou = fase !== 'grupo';
  if (olhou) { const Q = G[2]; Q.olhar = [0.4, -1]; Q.rostoX = 6; Q.rostoY = -8; Q.headTilt = -0.05; if (t > C2.olha + 0.5) { G[1].olhar = [0.5, -1]; G[0].olhar = [0.6, -0.9]; } }
  if (fase === 'grupo') { const u = prog(t, c2.inicio, C2.olha); st.setCam(lerp(380, 500, u), 1420, lerp(1.7, 2.0, easeInOut(u))); }
  else if (fase === 'olha') { const u = easeInOut(prog(t, C2.olha, C2.tenis)); st.setCam(lerp(560, 760, u), lerp(1400, 1250, u), lerp(2.2, 1.6, u)); }
  else { const u = easeInOut(prog(t, C2.tenis, c2.fim)); st.setCam(lerp(900, TX, u), lerp(1100, TOPO_TENIS, u), lerp(1.4, 2.2, u), -0.03); }
  rua(st, t, { hora: 1, luzes: 0.6, postesLuz: 1, extra: c => { grafite(c); G.forEach(Q => Q.draw(c, t)); } });
  noite(st, [POSTES[1]], 1);
  tinta(st, '#1a1424', 0.25);
} }) };
// grafite colorido no muro (formas abstratas, sem texto)
function grafite(c) { c.save(); c.globalAlpha = 0.85; for (const [x, y, r, cor] of [[120, 1470, 70, '#e2473a'], [220, 1500, 50, '#f4c430'], [200, 1440, 40, '#3aa0e0'], [880, 1480, 60, '#8a5ad8'], [960, 1460, 40, '#35b868']]) { circle(c, x, y, r, cor, { lw: 5 }); circle(c, x + r * 0.3, y - r * 0.2, r * 0.4, '#ffffff', { stroke: null, alpha: 0.5 }); } c.restore(); }

// =============== CENA 3 — a teoria das drogas (só rumores e desconfiança) ===============
export const c3 = { inicio: c2.fim, fim: L['4a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const u = prog(t, c3.inicio, c3.fim), sobe = easeInOut(sstep(0.35, 1, u));
  const carro = lerp(-900, 2600, prog(t, c3.inicio + 0.3, c3.inicio + 2.6));
  st.setCam(lerp(520, TX, sobe), lerp(1520, TOPO_TENIS, sobe), lerp(1.5, 2.0, sobe), lerp(0, 0.025, u));
  rua(st, t, { hora: 1, luzes: 1, postesLuz: 1, cortina: sstep(0.1, 0.5, u), extra: c => {
    ellipse(c, 460, CHAO + 30, 260, 40, 'rgba(255,220,150,0.15)', { stroke: null });
    carroPassa(c, carro, 1900, t);
  } });
  noite(st, [POSTES[1]], 1);
  const [cx, cy] = tela(st, carro + 200, 1880); luz(st, cx + 200, cy, 500 * st.cam.zoom, 'rgba(255,250,220,0.5)', 0.8);
  tinta(st, '#0e1020', 0.3);
  // névoa leve
  const c = st.c; c.save(); c.globalAlpha = 0.12; vgrad(c, 0, H * 0.55, W, H * 0.45, [[0, 'rgba(180,200,255,0)'], [1, 'rgba(180,200,255,1)']]); c.restore();
} }) };
function carroPassa(c, x, y, t) { c.save(); c.translate(x, y); rrect(c, -220, -110, 440, 90, 30, '#3a3a48', { lw: 5 }); shape(c, cc => { cc.moveTo(-130, -110); cc.lineTo(-80, -180); cc.lineTo(100, -180); cc.lineTo(150, -110); cc.closePath(); }, '#2a2a36', { lw: 5 }); rrect(c, -110, -170, 90, 55, 6, '#5a6a8a', { lw: 3 }); rrect(c, 0, -170, 90, 55, 6, '#5a6a8a', { lw: 3 }); for (const wx of [-130, 130]) { circle(c, wx, -20, 40, '#14141a', { lw: 4 }); circle(c, wx, -20, 16, '#8a8a92', { lw: 3 }); } ellipse(c, 214, -80, 14, 10, '#fffbe0', { lw: 3 }); ellipse(c, -214, -80, 12, 10, '#e83a3a', { lw: 3 }); c.restore(); }

// =============== CENA 4 — a brincadeira ===============
const C4 = { moeda: L['4a'].inicio - 0.1, perde: F('4a', 0.75), gira: L['4b'].inicio + 0.2, joga: F('4b', 0.47), pega: F('4b', 0.6), ri: F('4b', 0.66) };
function desenhaBrinca(st, t, { fase, u, joga = 0 }) {
  PE.reset(); DU.reset(); PE.x = 1010; PE.y = CHAO; DU.x = 1300; DU.y = CHAO; PE.piscar = pisca(t, 3.5); DU.piscar = pisca(t, 4, 1);
  PE.olhar = [0.8, 0]; PE.rostoX = 10; DU.olhar = [-0.8, 0]; DU.rostoX = -10;
  let voa = null, pendurado = null;
  if (fase === 'moeda') {   // a aposta: Dudu joga a moeda, Pedro perde
    const v = u; DU.ik(1, 30, lerp(-180, -200, v)); DU.ik(-1, -40, -170); DU.boca = 'sorriso';
    PE.boca = v < 0.7 ? 'sorriso' : 'medo'; PE.exp = v < 0.7 ? 'normal' : 'choque';
    if (v > 0.75) { PE.ik(1, 30, -290); PE.frente = [false, true]; DU.boca = 'sorriso'; DU.exp = 'feliz'; DU.jump = Math.abs(Math.sin(t * 9)) * 18; }
  } else if (fase === 'gira') {   // Pedro gira o par de tênis velhos; Dudu aponta para os fios
    PE.ik(1, 40 + Math.cos(t * 9) * 30, -300 + Math.sin(t * 9) * 20); PE.frente = [false, true]; PE.boca = 'sorriso'; PE.exp = 'normal'; PE.olhar = [0.4, -1]; PE.rostoY = -6;
    DU.ik(-1, -50, -420); DU.boca = 'sorriso'; DU.olhar = [-0.4, -1]; DU.rostoY = -6; DU.exp = 'feliz';
    const [mx, my] = PE.mao(1); voa = [mx + Math.cos(t * 9) * 60, my - 40 + Math.sin(t * 9) * 40, t * 9];
  } else if (fase === 'joga') {   // o arremesso: os tênis voam, passam por cima do fio e se enrolam
    PE.ik(1, 60, -420); PE.boca = 'aberta'; PE.olhar = [0.3, -1]; DU.olhar = [-0.2, -1]; DU.boca = 'medo'; DU.exp = 'choque'; DU.ik(-1, -40, -380); DU.ik(1, 40, -380);
    if (joga < 0.75) { const k = joga / 0.75; voa = [lerp(1060, TX + 20, k), lerp(1360, TY - 120, Math.sin(k * Math.PI / 2)) + (k > 0.85 ? (k - 0.85) * 400 : 0), t * 14]; }
    else { const k = (joga - 0.75) / 0.25; pendurado = Math.cos(k * TAU * 2.2) * 2.2 * (1 - k) + 0.2; }
  } else {   // risada exagerada e "toca aqui"
    const v = u; pendurado = balanco(t) + Math.sin(t * 6) * 0.25 * Math.exp(-v * 3);
    PE.exp = 'feliz'; DU.exp = 'feliz'; PE.boca = 'aberta'; DU.boca = 'aberta'; PE.headY = Math.sin(t * 18) * 6; DU.headY = Math.sin(t * 18 + 1) * 6;
    if (v < 0.45) { PE.ik(1, 140, -300); DU.ik(-1, -140, -300); PE.frente = [false, true]; DU.frente = [true, false]; } else { PE.ik(-1, -40, -200); PE.ik(1, 40, -210); DU.ik(-1, 20, -250); DU.ik(1, 50, -260); DU.lean = 0.12; PE.lean = -0.08; PE.squash = 0.05; }
    PE.jump = Math.abs(Math.sin(t * 10)) * 10;
  }
  rua(st, t, { hora: 3, tenis: false, extra: c => {
    PE.draw(c, t); DU.draw(c, t);
    if (fase === 'moeda') { const v = u, k = sstep(0.05, 0.6, v), [hx, hy] = DU.mao(1), y = hy - Math.sin(k * Math.PI) * 340; c.save(); c.translate(hx, y); c.scale(Math.cos(t * 30), 1); circle(c, 0, 0, 18, '#f0c040', { lw: 3 }); c.restore(); }
    if (voa) tenisVoando(c, voa[0], voa[1], voa[2]);
    if (pendurado != null) parTenis(c, TX, TY, t, { ang: pendurado });
  } });
  tinta(st, '#fff0c0', 0.12, 'soft-light');
}
export const c4 = { inicio: c3.fim, fim: L['5a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c4.inicio, 'moeda'], [C4.gira, 'gira'], [C4.joga, 'joga'], [C4.ri, 'ri']]);
  if (fase === 'moeda') { const u = prog(t, c4.inicio, C4.gira); st.setCam(lerp(1100, 1160, u), 1420, lerp(2.0, 2.2, u)); desenhaBrinca(st, t, { fase, u }); }
  else if (fase === 'gira') { const u = prog(t, C4.gira, C4.joga); st.setCam(lerp(1150, 1120, u), lerp(1400, 1250, easeInOut(u)), lerp(1.9, 1.5, u), Math.sin(t * 2) * 0.01); desenhaBrinca(st, t, { fase, u }); }
  else if (fase === 'joga') { const j = prog(t, C4.joga, C4.ri); st.setCam(lerp(1080, TX, easeOut(j)), lerp(1300, TOPO_TENIS - 60, easeOut(j)), lerp(1.4, 2.0, j)); desenhaBrinca(st, t, { fase, u: j, joga: j }); }
  else { const u = prog(t, C4.ri, c4.fim); st.setCam(lerp(TX, 1150, easeInOut(sstep(0, 0.4, u))), lerp(TOPO_TENIS, 1250, easeInOut(sstep(0, 0.4, u))), lerp(2.0, 1.3, easeInOut(sstep(0, 0.4, u)))); desenhaBrinca(st, t, { fase, u }); }
} }) };

// =============== CENA 5 — a homenagem ===============
const C5 = { foto: F('5a', 0.42), olha: F('5a', 0.78) };
function fotoAmigo(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.rotate(-0.04); c.scale(s, s);
  rrect(c, -180, -230, 360, 440, 6, '#f2ead6', { lw: 6 });
  c.save(); c.beginPath(); c.rect(-156, -206, 312, 330); c.clip();
  vgrad(c, -156, -206, 312, 330, [[0, '#a8c8d8'], [1, '#e0d0b0']]); rrect(c, -156, 60, 312, 70, 0, '#b8b0a0', { stroke: null });
  // o amigo, jovem, sorrindo, de boné e com o mesmo tênis
  rrect(c, -50, -20, 100, 120, 26, '#3a7ad0', { lw: 4 }); circle(c, 0, -80, 62, '#fbf7ef', { lw: 4 });
  shape(c, cc => { cc.arc(0, -90, 64, Math.PI, TAU); cc.closePath(); }, '#d83a3a', { lw: 4 }); rrect(c, 20, -100, 70, 16, 8, '#b82a2a', { lw: 3 });
  for (const e of [-1, 1]) { circle(c, e * 22, -76, 8, OUT, { stroke: null }); circle(c, e * 22 - 3, -79, 3, '#ffffff', { stroke: null }); }
  shape(c, cc => { cc.moveTo(-26, -52); cc.quadraticCurveTo(0, -24, 26, -52); cc.closePath(); }, '#7a2a2a', { lw: 3 });
  for (const e of [-1, 1]) { rrect(c, e * 30 - 14, 100, 28, 40, 6, '#3a4a6a', { lw: 3 }); c.save(); c.translate(e * 30, 150); c.scale(0.3 * e, 0.3); tenisLado(c, '#ece6d8', '#d84a3a', 0); c.restore(); }
  c.restore();
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.35; c.fillStyle = '#d8a868'; c.fillRect(-156, -206, 312, 330); c.restore();
  for (const [px, py] of [[-170, -220], [160, 190]]) poly(c, [[px, py], [px + 30, py], [px, py + 30]], 'rgba(120,90,50,0.3)', { stroke: null });
  c.restore();
}
function desenhaSaudade(st, t, { fase, u }) {
  RO.reset(); RO.x = 1000; RO.y = CHAO; RO.piscar = pisca(t, 4.6); RO.headY = respira(t);
  RO.olhar = [0.35, -1]; RO.rostoX = 6; RO.rostoY = -8; RO.headTilt = -0.04; RO.boca = 'reta'; RO.sob = [-4, -4]; RO.sobA = [-0.25, 0.25];
  RO.ik(1, 40, -150); RO.ik(-1, -30, -146); RO.frente = [true, true]; RO.maoD = (c) => { c.save(); c.rotate(-0.2); rrect(c, -30, -70, 60, 74, 3, '#f2ead6', { lw: 3 }); c.restore(); };
  if (fase === 'saudade') { RO.mareja = 0.8; RO.boca = 'sorriso'; RO.sorrisoW = 0.5; RO.palp = 0.3; }
  rua(st, t, { hora: 2, desf: fase === 'saudade' ? 1.6 : 1, extra: c => RO.draw(c, t) });
  tinta(st, '#ffb060', 0.3, 'soft-light'); luz(st, ...tela(st, 700, 1150), 1000 * st.cam.zoom, 'rgba(255,200,120,0.6)', 0.6);
}
export const c5 = { inicio: c4.fim, fim: L['6a'].inicio - 0.2, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c5.inicio, 'olha'], [C5.foto, 'foto'], [C5.olha, 'saudade']]);
  if (fase === 'olha') { const u = prog(t, c5.inicio, C5.foto); st.setCam(lerp(900, 1050, u), lerp(1300, 1200, easeInOut(u)), lerp(1.3, 1.6, easeInOut(u))); desenhaSaudade(st, t, { fase, u }); return; }
  if (fase === 'foto') {   // a fotografia antiga do amigo nas mãos dele
    const u = prog(t, C5.foto, C5.olha); st.setCam(1060, 1250, 2.4); desenhaSaudade(st, t, { fase: 'olha', u: 1 });
    const c = st.c; c.save(); c.globalAlpha = sstep(0, 0.25, u); c.fillStyle = 'rgba(40,24,10,0.55)'; c.fillRect(0, 0, W, H);
    const tr = Math.sin(t * 9) * 1.5; for (const e of [-1, 1]) { circle(c, W / 2 + e * 330 + tr, 1200, 60, '#fbf7ef', { lw: 6 }); }
    fotoAmigo(c, W / 2 + tr, lerp(990, 960, u), lerp(1.6, 1.75, easeInOut(u)), t);
    for (const e of [-1, 1]) { ellipse(c, W / 2 + e * 300 + tr, 1100, 44, 34, '#fbf7ef', { lw: 6 }); rrect(c, W / 2 + e * 330 - 70 + tr, 1240, 140, 400, 40, '#7a5a3e', { lw: 6 }); }
    c.restore(); luz(st, W * 0.7, H * 0.25, 900, 'rgba(255,200,120,0.6)', 0.6);
    return;
  }
  const u = prog(t, C5.olha, c5.fim); const [hx, hy] = (RO.reset(), RO.x = 1000, RO.y = CHAO, RO.cabeca()); st.setCam(hx + 30, lerp(hy + 60, hy - 20, u), lerp(3.0, 3.4, easeInOut(u)), -0.02); desenhaSaudade(st, t, { fase, u });
} }) };

// =============== CENA 6 — a verdade ===============
const C6 = { gira: L['6b'].inicio - 0.1, hist: L['6c'].inicio - 0.2, brinca: F('6c', 0.5), passa: L['6d'].inicio - 0.2, final: F('6d', 0.75) };
const INSERTS = [[F('6b', 0.25), F('6b', 0.4), 'brinca'], [F('6b', 0.52), F('6b', 0.67), 'esquina'], [F('6b', 0.79), F('6b', 0.94), 'saudade']];
export const c6 = { inicio: c5.fim, fim: T.duracao, criar: st => ({ desenhar(t) {
  const fase = corta(t, [[c6.inicio, 'volta'], [C6.gira, 'gira'], [C6.hist, 'hist'], [C6.brinca, 'brinca'], [C6.passa, 'passa'], [C6.final, 'final']]);
  if (fase === 'gira') {
    const ins = INSERTS.find(([a, b]) => t >= a && t < b);
    if (ins) {   // cortes rápidos com as possibilidades
      const v = prog(t, ins[0], ins[1]);
      if (ins[2] === 'brinca') { st.setCam(1150, lerp(1300, 1250, v), 1.5); desenhaBrinca(st, t, { fase: 'ri', u: 0.2 + v * 0.2 }); }
      else if (ins[2] === 'esquina') { G.forEach((Q, i) => { Q.reset(); Q.x = XG[i]; Q.y = CHAO; Q.olhar = [0.4, -1]; Q.rostoY = -8; Q.boca = 'reta'; }); st.setCam(lerp(480, 520, v), 1380, 1.9); rua(st, t, { hora: 1, luzes: 0.6, postesLuz: 1, extra: c => { grafite(c); G.forEach(Q => Q.draw(c, t)); } }); noite(st, [POSTES[1]], 1); }
      else { const [hx, hy] = (RO.reset(), RO.x = 1000, RO.y = CHAO, RO.cabeca()); st.setCam(hx + 30, hy + 30, 3.0); desenhaSaudade(st, t, { fase: 'saudade', u: v }); }
      st.overlay('#ffffff', (1 - sstep(0, 0.25, v)) * 0.6);
      return;
    }
    // a câmera gira ao redor dos tênis
    const u = prog(t, C6.gira, C6.hist), phi = u * TAU * 0.9;
    st.setCam(TX + Math.sin(phi) * 120, TOPO_TENIS - 20, 2.6, Math.sin(phi) * 0.08);
    rua(st, t, { hora: 0, tenis: false, desf: 2, extra: c => tenisGira(c, t, phi, 0.3) });
    tinta(st, '#ff9a5a', 0.22, 'soft-light');
    return;
  }
  if (fase === 'brinca') { const j = prog(t, C6.brinca, C6.passa); st.setCam(lerp(1080, TX, easeOut(j)), lerp(1300, TOPO_TENIS - 40, easeOut(j)), lerp(1.4, 1.9, j)); desenhaBrinca(st, t, { fase: j < 0.7 ? 'joga' : 'ri', u: j, joga: clamp(j / 0.7) }); return; }
  let extra = null, hora = 0, vento = 0;
  if (fase === 'volta') { const u = prog(t, c6.inicio, C6.gira); st.setCam(lerp(700, TX, easeInOut(u)), lerp(1300, TOPO_TENIS, easeInOut(u)), lerp(1.2, 2.2, easeInOut(u))); }
  else if (fase === 'hist') {   // "pode esconder uma história": close dourado, a sombra da lembrança
    const u = prog(t, C6.hist, C6.brinca); hora = 2; vento = 0.3;
    st.setCam(TX - 20, TY + 140, lerp(3.4, 4.0, easeInOut(u)), 0.02);
  } else if (fase === 'passa') {   // um passante passa embaixo... e olha duas vezes
    const u = prog(t, C6.passa, C6.final);
    PA.reset(); PA.piscar = pisca(t, 4);
    if (u < 0.45) { anda(PA, lerp(820, 1260, u / 0.45), CHAO, t, 7); PA.olhar = [0.8, 0.1]; PA.rostoX = 10; }
    else { PA.x = 1260; PA.y = CHAO; PA.bracos(0.15, 0.2, 0.15, 0.2);
      const v = (u - 0.45) / 0.55; if (v < 0.25) { PA.olhar = [-0.4, -1]; PA.rostoY = -8; PA.headTilt = -0.06; } else if (v < 0.42) { PA.olhar = [0.8, 0]; PA.rostoX = 10; } else { PA.olhar = [-0.5, -1]; PA.rostoY = -10; PA.exp = 'choque'; PA.boca = 'aberta'; PA.headTilt = -0.08 + Math.sin(v * 40) * 0.02 * (v < 0.5 ? 1 : 0); } }
    st.setCam(lerp(1000, 1220, easeInOut(u)), lerp(1380, 1200, easeInOut(sstep(0.45, 1, u))), lerp(1.8, 1.3, easeInOut(sstep(0.45, 1, u))));
    extra = c => PA.draw(c, t);
  } else {   // close nos tênis e a câmera se afasta, revelando a rua inteira
    const u = easeInOut(prog(t, C6.final, T.duracao - 0.8));
    PA.reset(); anda(PA, lerp(1300, 1900, prog(t, C6.final, T.duracao)), CHAO, t, 7); PA.olhar = [0.8, 0]; PA.rostoX = 10; extra = c => PA.draw(c, t);
    st.setCam(lerp(TX - 20, 900, u), lerp(TY + 140, 1250, u), lerp(4.0, 0.62, u)); vento = 0.2;
  }
  rua(st, t, { hora, vento, desf: fase === 'hist' ? 2.2 : 1, luzes: fase === 'final' ? sstep(0.6, 1, prog(t, C6.final, T.duracao)) : 0, extra: c => { extra?.(c); if (fase === 'hist') folhas(c, TX - 400, TY, 800, 400, t, 0.8, 10); } });
  tinta(st, hora === 2 ? '#ffb060' : '#ff9a5a', 0.24, 'soft-light');
  if (fase === 'final') tinta(st, '#3a4a8a', 0.4 * sstep(0.5, 1, prog(t, C6.final, T.duracao)));
} }) };
