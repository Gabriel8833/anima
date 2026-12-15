// "O cachorro" — calçada de bairro (fachadas, loja de chinelos, orelhão, fios, pombos), vira-lata debochado e objetos.
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, limb } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920;
export const PISO = 1700, GUIA = 1735;   // pés na calçada / borda do meio-fio
export const LOJA = { x0: 1150, x1: 2050, porta: 1600, arara: 1420 };

// ---------- céu, fios e topo dos prédios ----------
function ceu(c) { vgrad(c, -2000, -1600, 6000, 2800, [[0, '#7ab4e0'], [0.7, '#bfe0f0'], [1, '#f4e6c8']]); for (const [x, y, s] of [[-300, -200, 1.4], [700, -380, 1.1], [1900, -160, 1.6]]) for (let k = 0; k < 4; k++) circle(c, x + k * 80 * s, y + (k % 2) * 20, 70 * s, 'rgba(255,255,255,0.8)', { stroke: null }); }
function fios(c, t) {
  for (const [y0, y1, cai] of [[420, 400, 90], [470, 450, 110], [520, 500, 80]]) shape(c, cc => { cc.moveTo(-1600, y0); cc.quadraticCurveTo(900, y0 + cai, 3400, y1); }, null, { stroke: '#2a2a30', lw: 4 });
  // emaranhado no poste
  for (let i = 0; i < 9; i++) { const r = rng(i + 3); shape(c, cc => { cc.moveTo(2340, 380 + r() * 60); cc.bezierCurveTo(2340 + (r() - 0.5) * 300, 380 + r() * 200, 2340 + (r() - 0.5) * 300, 380 + r() * 200, 2340 + (r() - 0.5) * 60, 420 + r() * 80); }, null, { stroke: '#2a2a30', lw: 3 }); }
  // tênis pendurado no fio
  const sw = Math.sin(t * 1.2) * 0.12; c.save(); c.translate(560, 520); c.rotate(sw); line(c, [[0, 0], [-18, 70]], '#2a2a30', 3); line(c, [[0, 0], [18, 64]], '#2a2a30', 3); for (const [dx, dy] of [[-18, 70], [18, 64]]) { rrect(c, dx - 26, dy, 52, 26, 10, '#e8e4dc', { lw: 3 }); line(c, [[dx - 24, dy + 22], [dx + 24, dy + 22]], '#c83a3a', 5); } c.restore();
}
// pombo simples
export function pombo(c, x, y, t, { s = 1, flip = 1, bica = 1, anda = 0, olha = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  const ph = t * 9, b = bica ? Math.max(0, Math.sin(t * 3.4)) ** 6 : 0, by = anda ? Math.abs(Math.sin(ph)) * 3 : 0;
  for (const k of [-1, 1]) line(c, [[k * 8, -14], [k * 8 + (anda ? Math.sin(ph + k) * 6 : 0), 0]], '#d86a6a', 4);
  ellipse(c, 0, -30 - by, 34, 22, '#8a8e9c', { lw: 4 }); shape(c, cc => { cc.moveTo(-30, -34 - by); cc.lineTo(-52, -24 - by); cc.lineTo(-30, -22 - by); }, '#6a6e7c', { lw: 3 });
  ellipse(c, -4, -30 - by, 20, 12, '#7a7e8c', { stroke: null });
  c.save(); c.translate(24, -46 - by + b * 22); c.rotate(b * 0.9);
  ellipse(c, 0, 8, 12, 12, '#6ab0a0', { stroke: null }); circle(c, 0, 0, 14, '#8a8e9c', { lw: 3 });
  circle(c, 4 + olha * 2, -3, 4, '#ff9a3a', { stroke: null }); circle(c, 5 + olha * 2, -3, 1.8, OUT, { stroke: null });
  poly(c, [[12, 0], [22, 4], [12, 6]], '#3a3a40', { stroke: null }); c.restore();
  c.restore();
}

// ---------- fachadas ----------
function fachadas(c, t, { porta = 0 } = {}) {
  // prédio de azulejo antigo com janela gradeada e ar-condicionado pingando
  rrect(c, -1500, 560, 1300, 960, 0, '#d8c8a8', { stroke: null });
  for (let y = 1000; y < 1500; y += 40) for (let x = -1500; x < -200; x += 40) rrect(c, x + 2, y + 2, 36, 36, 3, ((x + y) / 40) % 2 ? '#5a8ab8' : '#e8eef4', { stroke: null, alpha: 0.85 });
  rrect(c, -1200, 660, 420, 280, 4, '#2a3444', { lw: 5 }); for (let k = 0; k < 9; k++) line(c, [[-1190 + k * 50, 660], [-1190 + k * 50, 940]], '#3a3a40', 6);
  rrect(c, -700, 700, 180, 120, 8, '#e8e8e4', { lw: 5 }); for (let k = 0; k < 6; k++) line(c, [[-690, 720 + k * 16], [-530, 720 + k * 16]], '#b8b8b4', 3);
  { const u = (t * 0.9) % 1; circle(c, -610, 830 + u * 640, 6, '#8ac8ff', { stroke: null, alpha: 1 - u * 0.6 }); }
  // portão de enrolar pichado (só formas)
  rrect(c, -200, 700, 1300, 820, 0, '#c8b898', { stroke: null });
  rrect(c, -120, 820, 560, 700, 4, '#9a9aa2', { lw: 5 }); for (let y = 840; y < 1520; y += 22) line(c, [[-120, y], [440, y]], 'rgba(0,0,0,0.15)', 3);
  shape(c, cc => { cc.moveTo(-60, 1100); cc.bezierCurveTo(20, 960, 140, 1260, 240, 1080); cc.bezierCurveTo(300, 980, 380, 1150, 400, 1060); }, null, { stroke: '#e2473a', lw: 22 });
  shape(c, cc => { cc.moveTo(-40, 1200); cc.bezierCurveTo(80, 1160, 160, 1300, 360, 1220); }, null, { stroke: '#2f7fe0', lw: 14 });
  // farmacinha com cruz verde
  rrect(c, 540, 780, 520, 740, 4, '#f2f0ea', { lw: 5 }); rrect(c, 580, 900, 440, 380, 6, '#bfe0e8', { lw: 4 });
  for (let k = 0; k < 4; k++) rrect(c, 600, 940 + k * 80, 400, 10, 2, '#e8e4dc', { stroke: null }); for (let k = 0; k < 12; k++) rrect(c, 610 + (k % 6) * 66, 900 + Math.floor(k / 6) * 80 + 6, 40, 34, 4, ['#e2473a', '#2f7fe0', '#f4c430', '#35a868'][k % 4], { stroke: null });
  for (const [w, h] of [[120, 40], [40, 120]]) rrect(c, 800 - w / 2, 690 - h / 2, w, h, 6, '#2fb05a', { lw: 4 }); glow(c, 800, 690, 120, '#7aff9a', 0.25 + 0.15 * Math.sin(t * 4));
  // LOJA de variedades: toldo listrado, arara de chinelos, baldes, bolas
  const L = LOJA;
  rrect(c, L.x0, 600, L.x1 - L.x0, 920, 0, '#e8b84a', { stroke: null });
  rrect(c, L.x0 + 60, 860, L.x1 - L.x0 - 120, 660, 0, '#4a3a30', { stroke: null });
  for (let k = 0; k < 6; k++) rrect(c, L.x0 + 80 + k * 130, 880, 110, 90, 4, ['#f4c430', '#e2473a', '#2f7fe0', '#35a868', '#ff8ad8', '#f07a2a'][k], { lw: 3, alpha: 0.8 });
  for (let y = 1000; y < 1500; y += 110) rrect(c, L.x0 + 80, y, L.x1 - L.x0 - 160, 12, 2, '#6a5040', { stroke: null });
  // toldo
  for (let k = 0; k < 10; k++) { const x = L.x0 - 40 + k * ((L.x1 - L.x0 + 80) / 10); poly(c, [[x, 740], [x + (L.x1 - L.x0 + 80) / 10, 740], [x + (L.x1 - L.x0 + 80) / 10 + 10, 840], [x + 10, 840]], k % 2 ? '#f2efe6' : '#d8443a', { lw: 3 }); shape(c, cc => cc.arc(x + 10 + (L.x1 - L.x0 + 80) / 20, 840, (L.x1 - L.x0 + 80) / 20, 0, Math.PI), k % 2 ? '#f2efe6' : '#d8443a', { lw: 3 }); }
  // placa da loja só com o desenho de um chinelo
  rrect(c, L.x0 + 260, 620, 380, 100, 10, '#2f5aa8', { lw: 5 }); chinelo(c, L.x0 + 450, 670, 0.8, -0.2);
  // arara de chinelos pendurados
  line(c, [[L.x0 + 80, 1080], [L.x0 + 80, 1520]], '#5a5a62', 8); line(c, [[L.x0 + 80, 1090], [L.x0 + 360, 1090]], '#5a5a62', 6);
  for (let k = 0; k < 5; k++) { const sw = Math.sin(t * 1.7 + k) * 0.06; c.save(); c.translate(L.x0 + 110 + k * 56, 1100); c.rotate(sw); chinelo(c, 0, 50, 0.55, 0, ['#3a7ad8', '#e2473a', '#f4c430', '#35a868', '#ff8ad8'][k]); c.restore(); }
  // baldes e boias
  for (const [x, cor] of [[L.x1 - 260, '#e2473a'], [L.x1 - 170, '#2f7fe0'], [L.x1 - 215, '#f4c430']]) { const y = x === L.x1 - 215 ? 1420 : 1500; poly(c, [[x - 40, y - 90], [x + 40, y - 90], [x + 32, y], [x - 32, y]], cor, { lw: 4 }); }
  circle(c, L.x1 - 120, 1200, 50, '#f2efe6', { lw: 4 }); for (let k = 0; k < 3; k++) shape(c, cc => cc.arc(L.x1 - 120, 1200, 50, k * 2.1, k * 2.1 + 0.9), null, { stroke: ['#e2473a', '#2f7fe0', '#f4c430'][k], lw: 14 });
  // banquinho de plástico do lojista
  rrect(c, L.porta - 150, 1590, 100, 16, 4, '#e2473a', { lw: 4 }); for (const d of [-40, 40]) line(c, [[L.porta - 100 + d, 1606], [L.porta - 100 + d * 1.2, 1690]], '#c8302a', 8);
  // prédio da direita com portão e interfone
  rrect(c, 2050, 520, 1500, 1000, 0, '#a8b8c0', { stroke: null });
  for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) { rrect(c, 2150 + k * 420, 620 + j * 300, 280, 200, 4, '#3a4a5a', { lw: 5 }); if ((k + j) % 2) rrect(c, 2160 + k * 420, 630 + j * 300, 120, 180, 2, '#c87a5a', { stroke: null, alpha: 0.8 }); }
  // roupa no varal da janela
  line(c, [[2160, 610], [2420, 610]], '#5a5a62', 3); for (let k = 0; k < 4; k++) { const sw = Math.sin(t * 2 + k) * 6; rrect(c, 2175 + k * 62 + sw, 612, 44, 60 + (k % 2) * 20, 4, ['#e2473a', '#f2efe6', '#2f7fe0', '#f4c430'][k], { lw: 3 }); }
  for (let k = 0; k < 9; k++) line(c, [[2300 + k * 50, 1160], [2300 + k * 50, 1520]], '#3a3a42', 8); line(c, [[2280, 1160], [2720, 1160]], '#3a3a42', 10);
  rrect(c, 2760, 1260, 50, 80, 6, '#d8d8d0', { lw: 4 }); circle(c, 2785, 1290, 8, '#3a3a42', { stroke: null });
  // vasos de planta
  for (const x of [2880, 3060]) { poly(c, [[x - 50, 1420], [x + 50, 1420], [x + 40, 1520], [x - 40, 1520]], '#b8643a', { lw: 4 }); for (let k = 0; k < 5; k++) ellipse(c, x - 40 + k * 20, 1380 - (k % 2) * 40, 22, 50, '#3f9a56', { lw: 3 }, (k - 2) * 0.3); }
  // rodapé das fachadas
  rrect(c, -1600, 1500, 5300, 30, 0, '#8a7a6a', { stroke: null });
}
// calçada com ladrilho ondulado + meio-fio + asfalto
function calcada(c, t) {
  vgrad(c, -1600, 1520, 5300, 230, [[0, '#d8d2c4'], [1, '#c8c0b0']]);
  for (let k = 0; k < 4; k++) shape(c, cc => { cc.moveTo(-1600, 1560 + k * 50); for (let x = -1600; x <= 3700; x += 60) cc.lineTo(x, 1560 + k * 50 + Math.sin(x / 70) * 10); }, null, { stroke: 'rgba(60,50,40,0.25)', lw: 10 });
  for (const [x, y] of [[-900, 1640], [300, 1600], [1980, 1650], [2600, 1610]]) shape(c, cc => { cc.moveTo(x, y); cc.lineTo(x + 40, y + 14); cc.lineTo(x + 30, y + 30); cc.lineTo(x + 70, y + 40); }, null, { stroke: 'rgba(40,30,20,0.4)', lw: 3 });
  for (const [x, y] of [[-500, 1690], [1400, 1660], [2200, 1700]]) ellipse(c, x, y, 18, 6, '#e8e4dc', { lw: 2 });   // chicletes
  rrect(c, -1600, GUIA - 6, 5300, 16, 0, '#ece8e0', { stroke: null }); vgrad(c, -1600, GUIA + 10, 5300, 46, [[0, '#a8a29a'], [1, '#7a766e']]);
  vgrad(c, -1600, GUIA + 56, 5300, 600, [[0, '#4a4a50'], [1, '#2a2a30']]);
  rrect(c, -1600, GUIA + 300, 5300, 14, 0, '#e8c040', { stroke: null, alpha: 0.7 });
  // bueiro
  rrect(c, 900, GUIA + 14, 220, 34, 4, '#3a3a40', { lw: 4 }); for (let k = 0; k < 6; k++) line(c, [[920 + k * 34, GUIA + 18], [920 + k * 34, GUIA + 44]], '#1a1a20', 6);
}
// poste com papéis colados, orelhão, lixeira
function mobiliario(c, t) {
  rrect(c, 2320, 300, 34, 1420, 6, '#8a8a92', { lw: 5 }); for (let k = 0; k < 7; k++) { const r = rng(k + 30); rrect(c, 2300 + r() * 20, 1100 + k * 60, 60 + r() * 20, 50, 2, ['#f4f0c0', '#ffd0e0', '#d0f0ff', '#ffffff'][k % 4], { lw: 2 }); }
  // orelhão
  shape(c, cc => { cc.moveTo(-860, 1180); cc.quadraticCurveTo(-760, 1000, -660, 1180); cc.closePath(); }, '#f07a2a', { lw: 5 }); ellipse(c, -760, 1180, 104, 30, '#e06a1a', { lw: 5 }); rrect(c, -800, 1200, 80, 140, 8, '#3a7ad8', { lw: 4 }); rrect(c, -775, 1240, 30, 60, 4, '#2a2a30', { stroke: null }); line(c, [[-760, 1340], [-760, 1700]], '#8a8a92', 14);
  // lixeira laranja
  rrect(c, 420, 1500, 120, 150, 14, '#f07a2a', { lw: 5 }); line(c, [[480, 1650], [480, 1700]], '#8a8a92', 10); rrect(c, 410, 1490, 140, 20, 8, '#d0601a', { lw: 4 });
  shape(c, cc => { cc.moveTo(440, 1500); cc.lineTo(450, 1460); cc.lineTo(470, 1490); }, '#f2f0ea', { lw: 3 });
}
// carro estacionado (primeiro plano, desfocado)
function carro(c, x, y, cor = '#c8443a') { rrect(c, x, y - 220, 760, 200, 60, cor, { lw: 6 }); shape(c, cc => { cc.moveTo(x + 150, y - 210); cc.lineTo(x + 230, y - 340); cc.lineTo(x + 520, y - 340); cc.lineTo(x + 620, y - 210); cc.closePath(); }, cor, { lw: 6 }); rrect(c, x + 250, y - 320, 120, 100, 10, '#9ac8e0', { stroke: null }); rrect(c, x + 390, y - 320, 120, 100, 10, '#9ac8e0', { stroke: null }); for (const k of [150, 600]) { circle(c, x + k, y - 20, 70, '#1a1a20', { lw: 5 }); circle(c, x + k, y - 20, 30, '#9a9aa2', { stroke: null }); } }

export function rua(st, t, { desf = 1, extra = null, fundo = null, frente = null, pombos = true, carroFrente = false } = {}) {
  st.camada(0.15, c => ceu(c));
  camadaDesf(st, 0.45, 5 * desf, c => {
    for (let k = 0; k < 8; k++) { const x = -1600 + k * 640, h = 500 + (k * 173) % 400; rrect(c, x, 900 - h, 560, h + 400, 0, ['#b8a898', '#c8b8c8', '#a8b8b0', '#d8c8a8'][k % 4], { stroke: null }); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) rrect(c, x + 40 + i * 130, 900 - h + 40 + j * 120, 70, 70, 3, '#5a6a7a', { stroke: null, alpha: 0.6 }); rrect(c, x + 400, 900 - h - 60, 90, 60, 4, '#4a6aa0', { stroke: null }); }
  });
  camadaDesf(st, 0.8, 1.4 * desf, c => { fios(c, t); fachadas(c, t); fundo?.(c); });
  st.mundo(c => {
    calcada(c, t); mobiliario(c, t);
    if (pombos) { pombo(c, -300 + Math.sin(t * 0.3) * 60, PISO - 10, t, { s: 0.9, flip: Math.sin(t * 0.3) > 0 ? 1 : -1, anda: 1 }); pombo(c, 2560, PISO - 30, t + 1.3, { s: 0.8, flip: -1 }); }
    extra?.(c);
  });
  if (carroFrente) camadaDesf(st, 1.35, 10, c => carro(c, -900, 2300, '#3a6ab0'));
  frente?.(st);
}

// ---------- objetos ----------
export function chinelo(c, x, y, s = 1, rot = 0, cor = '#3a7ad8') {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-46, -80); cc.quadraticCurveTo(-60, 0, -40, 80); cc.quadraticCurveTo(0, 104, 40, 80); cc.quadraticCurveTo(60, 0, 46, -80); cc.quadraticCurveTo(0, -106, -46, -80); cc.closePath(); }, '#f2efe6', { lw: 5 });
  shape(c, cc => { cc.moveTo(-40, -70); cc.quadraticCurveTo(-52, 0, -34, 70); cc.quadraticCurveTo(0, 90, 34, 70); cc.quadraticCurveTo(52, 0, 40, -70); cc.quadraticCurveTo(0, -94, -40, -70); cc.closePath(); }, cor, { stroke: null });
  shape(c, cc => { cc.moveTo(-40, 10); cc.quadraticCurveTo(0, -50, 0, -56); cc.quadraticCurveTo(0, -50, 40, 10); }, null, { stroke: '#f2efe6', lw: 12 }); circle(c, 0, -56, 8, '#f2efe6', { lw: 3 });
  c.restore();
}
// cocô com moscas e cheiro
export function coco(c, x, y, t, { s = 1, pisado = 0, vapor = 1, moscas = 2, luz = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (luz > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = luz * 0.5; poly(c, [[-30, -900], [30, -900], [160, 10], [-160, 10]], '#fff6c8', { stroke: null }); c.restore(); glow(c, 0, -30, 200, '#fff0a0', luz * 0.6); }
  if (pisado < 0.5) {
    ellipse(c, 0, -10, 50, 18, '#6a4224', { lw: 4 }); ellipse(c, 2, -30, 36, 15, '#7a4a28', { lw: 4 }); ellipse(c, 4, -48, 22, 12, '#8a5630', { lw: 4 }); shape(c, cc => { cc.moveTo(0, -58); cc.quadraticCurveTo(14, -74, 4, -82); }, '#8a5630', { lw: 4 });
    ellipse(c, -14, -34, 8, 4, 'rgba(255,255,255,0.3)', { stroke: null });
  } else { ellipse(c, 0, -6, 70, 12, '#6a4224', { lw: 4 }); ellipse(c, 30, -8, 30, 7, '#7a4a28', { stroke: null }); }
  for (let k = 0; k < 3 * vapor; k++) { const u = (t * 0.5 + k / 3) % 1; shape(c, cc => { cc.moveTo(-20 + k * 20, -70 - u * 80); cc.quadraticCurveTo(-34 + k * 20, -90 - u * 80, -20 + k * 20, -110 - u * 80); cc.quadraticCurveTo(-6 + k * 20, -130 - u * 80, -20 + k * 20, -150 - u * 80); }, null, { stroke: '#8aa04a', lw: 5, alpha: (1 - u) * 0.8 }); }
  for (let k = 0; k < moscas; k++) { const a = t * (5 + k) + k * 2, mx = Math.cos(a) * 60, my = -90 + Math.sin(a * 1.7) * 30; circle(c, mx, my, 6, '#1a1a20', { stroke: null }); ellipse(c, mx - 4, my - 7, 6, 4, 'rgba(220,230,255,0.8)', { stroke: null }, Math.sin(t * 60) * 0.5); ellipse(c, mx + 4, my - 7, 6, 4, 'rgba(220,230,255,0.8)', { stroke: null }, -Math.sin(t * 60) * 0.5); }
  c.restore();
}
// sola do tênis vista de baixo (close)
export function sola(c, x, y, s, t, { sujo = 1, brilho = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-80, -200); cc.quadraticCurveTo(-110, -60, -80, 60); cc.quadraticCurveTo(-70, 210, 0, 220); cc.quadraticCurveTo(70, 210, 80, 60); cc.quadraticCurveTo(110, -60, 80, -200); cc.quadraticCurveTo(0, -260, -80, -200); cc.closePath(); }, '#e8e6e0', { lw: 7 });
  for (let k = 0; k < 9; k++) line(c, [[-60, -170 + k * 40], [60, -170 + k * 40]], '#c8c6c0', 8);
  if (sujo > 0) { c.save(); c.globalAlpha = sujo; shape(c, cc => { cc.moveTo(-70, -40); cc.bezierCurveTo(-90, 40, -20, 120, 40, 90); cc.bezierCurveTo(90, 60, 70, -20, 30, -50); cc.bezierCurveTo(0, -80, -50, -70, -70, -40); }, '#6a4224', { lw: 4 }); ellipse(c, -10, 10, 30, 12, '#8a5630', { stroke: null }); for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; shape(c, cc => { cc.moveTo(-40 + k * 40, -90 - u * 120); cc.quadraticCurveTo(-56 + k * 40, -120 - u * 120, -40 + k * 40, -150 - u * 120); }, null, { stroke: '#8aa04a', lw: 6, alpha: 1 - u }); } c.restore(); }
  if (brilho > 0) for (const [dx, dy, r] of [[-30, -60, 40], [40, 80, 26]]) { c.save(); c.globalAlpha = brilho; c.translate(dx, dy); c.rotate(t * 2); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); poly(c, [[0, -r], [6, 0], [0, r * 0.2], [-6, 0]], '#ffffff', { stroke: null }); } c.restore(); glow(c, dx, dy, r * 2, '#ffffff', brilho * 0.6); }
  c.restore();
}
// cigarro na mão + fumaça
export const cigarro = () => (c, s, t) => { c.save(); c.rotate(-0.3 * s); rrect(c, -4, -46, 8, 40, 2, '#f2efe6', { lw: 2 }); rrect(c, -4, -14, 8, 10, 2, '#e8a040', { stroke: null }); circle(c, 0, -48, 4, '#ff6a3a', { stroke: null }); c.restore(); };
export function fumaca(c, x, y, t, { k = 1, vento = 1, n = 4, s = 1 } = {}) { for (let i = 0; i < n; i++) { const u = (t * 0.35 + i / n) % 1; c.save(); c.globalAlpha = (1 - u) * 0.45 * k; circle(c, x + Math.sin(u * 6 + i) * 20 * s + u * 60 * vento * s, y - u * 220 * s, (10 + u * 40) * s, '#e8e8ec', { stroke: null }); c.restore(); } }
// saco plástico voando (silêncio constrangedor)
export function sacola(c, x, y, t, s = 1) { c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * 0.6); c.scale(s, s * (0.8 + 0.2 * Math.sin(t * 5))); shape(c, cc => { cc.moveTo(-40, -30); cc.quadraticCurveTo(-50, 30, -30, 50); cc.lineTo(30, 50); cc.quadraticCurveTo(50, 30, 40, -30); cc.lineTo(20, -30); cc.lineTo(20, -50); cc.lineTo(8, -30); cc.lineTo(-8, -30); cc.lineTo(-20, -50); cc.lineTo(-20, -30); cc.closePath(); }, 'rgba(250,250,250,0.85)', { lw: 3 }); c.restore(); }

// ---------- VIRA-LATA DEBOCHADO ----------
// pose: 'pe' | 'anda' | 'corre' | 'sentado' | 'agacha' | 'late' ; cara: palp (pálpebra 0..1), sob (sobrancelha erguida), boca 'deboche' | 'aberta' | 'boceja' | 'inocente' | 'esforco'
export const COR_VIRA = '#c89a5a', BARR_VIRA = '#f2e2c4', MANCHA = '#8a5a2a';
export function vira(c, x, y, t, o = {}) {
  const { s = 1, flip = 1, pose = 'pe', vel = 12, rabo = 0.4, olhar = [0.4, 0], palp = 0.45, sob = 1, boca = 'deboche', cabRot = 0, piscar = null, coca = 0 } = o;
  const cor = COR_VIRA, bar = BARR_VIRA, oc = MANCHA;
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  const ph = t * vel, corre = pose === 'corre', anda = pose === 'anda' || corre;
  const bob = anda ? Math.abs(Math.sin(ph)) * (corre ? 14 : 5) : Math.sin(t * 2) * 1.5;
  const ab = Math.sin(t * (10 + rabo * 14)) * 0.8 * rabo;
  c.save(); c.globalAlpha *= 0.25; ellipse(c, 0, 4, 100, 12, '#1a1424', { stroke: null }); c.restore();
  let corpo, cab, pernas, cauda;
  if (pose === 'sentado') { corpo = [-10, -78, 70, 40, -0.95]; cab = [36, -170, cabRot]; cauda = [-56, -22]; pernas = [[[26, -90], [32, -6]], [[46, -88], [52, -6]]]; }
  else if (pose === 'agacha') { const tr = Math.sin(t * 30) * 2 * coca; corpo = [-6 + tr, -70, 74, 38, -0.55]; cab = [52 + tr, -150, cabRot]; cauda = [-70, -60]; pernas = [[[-40, -50], [-70, -30], [-40, -6]], [[30, -70], [36, -6]], [[-20, -50], [-50, -26], [-16, -6]], [[50, -70], [56, -6]]]; }
  else { corpo = [0, -80 - bob, 80, 40, corre ? Math.sin(ph) * 0.07 : 0]; cab = [80, -124 - bob + (pose === 'late' ? -10 : Math.sin(t * 3) * 2), cabRot + (corre ? -0.15 : 0) + (pose === 'late' ? -0.2 : 0)]; cauda = [-72, -90 - bob];
    pernas = [[-50, 0], [-30, Math.PI], [40, Math.PI], [60, 0]].map(([lx, o2]) => { const sw = anda ? Math.sin(ph + o2) * (corre ? 34 : 14) : 0, lf = anda ? Math.max(0, Math.cos(ph + o2)) * (corre ? 26 : 8) : 0; return [[lx, -60 - bob], [lx + sw, -8 - lf]]; }); }
  // rabo (mais alto e abanando quando debocha)
  const [rx, ry] = cauda, alto = pose === 'agacha' ? 1 : 0;
  const rabP = cc => { cc.moveTo(rx, ry); cc.quadraticCurveTo(rx - 40, ry - 40 - ab * 30 - alto * 30, rx - 26 + ab * 34, ry - 76 - alto * 20); };
  shape(c, rabP, null, { stroke: OUT, lw: 22 }); shape(c, rabP, null, { stroke: cor, lw: 12 });
  const meia = Math.ceil(pernas.length / 2);
  for (const p of pernas.slice(0, meia)) { limb(c, p, 17, mix(cor, '#000', 0.14)); const f = p[p.length - 1]; ellipse(c, f[0] + 5, f[1] + 2, 13, 7, mix(cor, '#000', 0.14), { lw: 3 }); }
  c.save(); c.translate(corpo[0], corpo[1]); c.rotate(corpo[4]);
  ellipse(c, 0, 0, corpo[2], corpo[3], cor, { lw: 5 });
  c.save(); c.beginPath(); c.ellipse(0, 0, corpo[2] - 3, corpo[3] - 3, 0, 0, TAU); c.clip(); circle(c, -30, -18, 28, oc, { stroke: null }); circle(c, 30, -30, 14, oc, { stroke: null }); c.restore();
  ellipse(c, 8, corpo[3] * 0.45, corpo[2] * 0.55, corpo[3] * 0.38, bar, { stroke: null });
  c.restore();
  for (const p of pernas.slice(meia)) { limb(c, p, 17, cor); const f = p[p.length - 1]; ellipse(c, f[0] + 5, f[1] + 2, 13, 7, cor, { lw: 3 }); }
  if (pose === 'sentado') ellipse(c, -40, -30, 40, 30, cor, { lw: 5 });
  // cabeça
  c.save(); c.translate(cab[0], cab[1]); c.rotate(cab[2]);
  shape(c, cc => { cc.moveTo(-18, -28); cc.quadraticCurveTo(-48, -12, -36, 30); cc.lineTo(-10, -8); cc.closePath(); }, oc, { lw: 4 });   // orelha caída
  circle(c, 0, 0, 37, cor, { lw: 5 });
  shape(c, cc => { cc.moveTo(4, -30); cc.lineTo(16, -74); cc.lineTo(30, -24); cc.closePath(); }, oc, { lw: 4 });   // orelha em pé (torta)
  for (let k = 0; k < 3; k++) line(c, [[-8 + k * 8, -36], [-12 + k * 10, -50 - (k % 2) * 6]], cor, 5);   // topete desgrenhado
  ellipse(c, 34, 12, 25, 18, bar, { lw: 4 }); circle(c, 55, 4, 8, OUT, { stroke: null }); circle(c, 57, 2, 2.5, '#fff', { stroke: null });
  // olho com pálpebra caída (deboche)
  const pis = piscar ?? (((t * 0.8) % 4.1) < 0.13 ? 1 : 0), ex = 14, ey = -8;
  if (pis > 0.5) shape(c, cc => { cc.moveTo(ex - 9, ey); cc.quadraticCurveTo(ex, ey + 5, ex + 9, ey); }, null, { lw: 4 });
  else { circle(c, ex, ey, 10, '#ffffff', { lw: 3 }); circle(c, ex + 3 + olhar[0] * 3, ey + 1 + olhar[1] * 3, 5, OUT, { stroke: null }); circle(c, ex + 4 + olhar[0] * 3, ey - 1 + olhar[1] * 3, 1.6, '#fff', { stroke: null });
    if (palp > 0) { c.save(); c.beginPath(); c.arc(ex, ey, 11.5, 0, TAU); c.clip(); c.fillStyle = mix(cor, '#000', 0.08); c.fillRect(ex - 12, ey - 12, 24, 24 * palp); c.restore(); line(c, [[ex - 10, ey - 12 + 23 * palp], [ex + 10, ey - 12 + 23 * palp]], OUT, 3.5); } }
  c.save(); c.translate(ex, ey - 18 - sob * 6); c.rotate(-0.25 * sob); line(c, [[-10, 0], [10, 0]], OUT, 5); c.restore();
  // boca
  if (boca === 'aberta') { shape(c, cc => { cc.moveTo(30, 24); cc.lineTo(64, 16); cc.lineTo(42, 46); cc.closePath(); }, '#7a2a32', { lw: 4 }); shape(c, cc => { cc.moveTo(36, 34); cc.quadraticCurveTo(46, 46, 50, 36); }, '#ff7a86', { stroke: null }); }
  else if (boca === 'boceja') { ellipse(c, 40, 34, 14, 18, '#7a2a32', { lw: 4 }); }
  else if (boca === 'inocente') { shape(c, cc => { cc.moveTo(30, 28); cc.quadraticCurveTo(40, 36, 50, 28); }, null, { lw: 3.5 }); shape(c, cc => { cc.moveTo(38, 32); cc.quadraticCurveTo(42, 46, 48, 32); }, '#ff7a86', { lw: 2.5 }); }
  else if (boca === 'esforco') { line(c, [[28, 30], [34, 26], [40, 32], [46, 26], [52, 30]], OUT, 3.5); }
  else shape(c, cc => { cc.moveTo(26, 30); cc.quadraticCurveTo(40, 34, 52, 20); }, null, { lw: 4 });   // sorrisinho torto
  c.restore();
  c.restore();
  return [x + flip * s * cab[0], y + s * cab[1]];
}
// close frontal da cara debochada
export function viraRosto(c, x, y, s, t, { palp = 0.5, sob = 1, boca = 'deboche', olhar = [0, 0], piscar = 0, latido = 0, inclina = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(inclina); c.scale(s, s);
  const cor = COR_VIRA, oc = MANCHA, bal = Math.sin(t * 1.6) * 0.05;
  c.save(); c.translate(-130, -60); c.rotate(-0.5 - bal); shape(c, cc => { cc.moveTo(-30, -40); cc.quadraticCurveTo(-60, 60, -20, 180); cc.quadraticCurveTo(30, 170, 40, 40); cc.closePath(); }, oc, { lw: 6 }); c.restore();
  c.save(); c.translate(110, -140); c.rotate(0.3 + bal); shape(c, cc => { cc.moveTo(-40, 30); cc.lineTo(10, -130); cc.lineTo(50, 20); cc.closePath(); }, oc, { lw: 6 }); c.restore();
  circle(c, 0, 0, 180, cor, { lw: 7 });
  c.save(); c.beginPath(); c.arc(0, 0, 176, 0, TAU); c.clip(); circle(c, 120, -110, 90, oc, { stroke: null }); c.restore();
  for (let k = 0; k < 4; k++) line(c, [[-30 + k * 20, -170], [-40 + k * 26, -214 - (k % 2) * 16]], cor, 12);
  ellipse(c, 0, 90, 112, 78, BARR_VIRA, { lw: 6 });
  shape(c, cc => { cc.moveTo(-34, 50); cc.quadraticCurveTo(0, 32, 34, 50); cc.quadraticCurveTo(30, 80, 0, 84); cc.quadraticCurveTo(-30, 80, -34, 50); cc.closePath(); }, OUT, { lw: 3 });
  circle(c, -12, 50, 7, '#ffffff', { stroke: null, alpha: 0.5 });
  line(c, [[0, 84], [0, 108]], OUT, 5);
  if (latido > 0) { shape(c, cc => { cc.moveTo(-60, 108); cc.quadraticCurveTo(0, 100, 60, 108); cc.quadraticCurveTo(50, 108 + 120 * latido, 0, 114 + 130 * latido); cc.quadraticCurveTo(-50, 108 + 120 * latido, -60, 108); cc.closePath(); }, '#7a2a32', { lw: 6 }); ellipse(c, 0, 120 + 90 * latido, 34, 22 * latido + 4, '#ff7a86', { stroke: null }); }
  else if (boca === 'inocente') { shape(c, cc => { cc.moveTo(-40, 112); cc.quadraticCurveTo(0, 140, 40, 112); }, null, { lw: 5 }); shape(c, cc => { cc.moveTo(-14, 124); cc.quadraticCurveTo(0, 166, 14, 124); }, '#ff7a86', { lw: 4 }); }
  else shape(c, cc => { cc.moveTo(-46, 116); cc.quadraticCurveTo(10, 128, 58, 88); }, null, { lw: 6 });
  for (const k of [-1, 1]) { const ex = k * 66, ey = -26, R = 30, p = palp * (k > 0 ? 1 : 0.85);
    if (piscar > 0.5) { shape(c, cc => { cc.moveTo(ex - R, ey + 4); cc.quadraticCurveTo(ex, ey + 18, ex + R, ey + 4); }, null, { lw: 6 }); continue; }
    circle(c, ex, ey, R, '#ffffff', { lw: 5 }); circle(c, ex + olhar[0] * 10, ey + 6 + olhar[1] * 8, 15, '#2a1608', { stroke: null }); circle(c, ex + olhar[0] * 10 + 5, ey + olhar[1] * 8, 5, '#fff', { stroke: null });
    if (p > 0) { c.save(); c.beginPath(); c.arc(ex, ey, R + 2, 0, TAU); c.clip(); c.fillStyle = mix(cor, '#000', 0.06); c.fillRect(ex - R - 4, ey - R - 4, 2 * R + 8, (2 * R + 8) * p); c.restore(); line(c, [[ex - R, ey - R - 2 + (2 * R + 6) * p], [ex + R, ey - R - 2 + (2 * R + 6) * p]], OUT, 6); }
    c.save(); c.translate(ex, ey - 54 - (k > 0 ? sob * 22 : 0)); c.rotate(k > 0 ? -0.3 * sob : 0.1); line(c, [[-30, 0], [30, 0]], OUT, 10); c.restore(); }
  c.restore();
}
