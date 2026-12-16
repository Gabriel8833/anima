// "No próximo Natal" — cenários: rua de casas na noite de Natal, escritório vazio, ceia com cadeira vazia,
// sala com o bebê, apartamentos, cozinha à noite, fachada de prédio no Ano Novo e sacada com fogos.
// Paleta: azuis frios, amarelos envelhecidos, luz suave.
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, glow, vgrad, limb } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { arvoreNatal } from './natal.js';
export { arvoreNatal };

export const W = 1080, H = 1920, CHAO = 1700;
export const LUZES = ['#ff6a5a', '#ffd46a', '#7ad88a', '#7ab8ff', '#ff9ad0'];
const AMARELO = '#f2c878', AMARELO_V = '#e0b468';

// ---------- utilidades ----------
export function estrelas(c, x0, y0, w, h, t, n = 120, seed = 4) { const r = rng(seed); for (let i = 0; i < n; i++) circle(c, x0 + r() * w, y0 + r() * h, 1.2 + r() * 2.4, '#e8f0ff', { stroke: null, alpha: 0.3 + 0.5 * Math.abs(Math.sin(t * (0.4 + r()) + i)) }); }
export function cordaLuzes(c, x0, y0, x1, y1, t, n = 14, cair = 40, seed = 0, tam = 1) {
  line(c, Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * cair]; }), 'rgba(20,24,30,0.7)', 2 * tam);
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + Math.sin(u * Math.PI) * cair; const cor = LUZES[(i + seed) % 5], a = 0.6 + 0.4 * Math.sin(t * 1.6 + i * 1.7 + seed);
    glow(c, x, y + 6 * tam, 24 * tam, cor, a * 0.7); circle(c, x, y + 6 * tam, 5 * tam, cor, { stroke: null, alpha: a }); }
}
// fogos de artifício: subida + explosão com faíscas que caem; retorna o brilho (0..1) para iluminar a cena
export function fogo(c, x, y, t, periodo, fase, cor, tam = 1) {
  const u = ((t + fase) % periodo) / periodo; if (u > 0.62) return 0;
  if (u < 0.14) { const k = u / 0.14; circle(c, x + Math.sin(k * 6) * 4, y + 520 * tam * (1 - k), 4 * tam, '#fff0c8', { stroke: null }); glow(c, x, y + 520 * tam * (1 - k), 30 * tam, '#ffe0a0', 0.6); return 0; }
  const k = (u - 0.14) / 0.48, r = (40 + 170 * Math.pow(k, 0.5)) * tam, cai = k * k * 90 * tam;
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + fase, rr = r * (0.85 + (i % 3) * 0.08); c.save(); c.globalAlpha = (1 - k) * (0.6 + 0.4 * Math.sin(i * 3 + t * 30) ** 2);
    line(c, [[x + Math.cos(a) * rr * 0.72, y + Math.sin(a) * rr * 0.72 + cai * 0.7], [x + Math.cos(a) * rr, y + Math.sin(a) * rr + cai]], cor, 4 * tam);
    circle(c, x + Math.cos(a) * rr, y + Math.sin(a) * rr + cai, 3.4 * tam, '#fff6e0', { stroke: null }); c.restore(); }
  glow(c, x, y, 260 * tam * (1 - k * 0.4), cor, 0.55 * (1 - k));
  return 1 - k;
}
export const FOGOS = [[180, 420, 3.3, 0, '#ff7a9a'], [860, 330, 3.9, 1.3, '#ffd46a'], [520, 250, 4.4, 2.6, '#8ad8ff'], [-200, 380, 3.6, 0.7, '#b89aff'], [1250, 450, 3.1, 2.0, '#7ae0a0'], [640, 520, 5.0, 3.6, '#ffffff']];
export function ceuFogos(c, t, { dx = 0, dy = 0, esc = 1, n = 6 } = {}) { let f = 0; for (const [x, y, p, fa, cor] of FOGOS.slice(0, n)) f = Math.max(f, fogo(c, dx + x * esc, dy + y * esc, t, p, fa, cor, esc)); return f; }
export function flashFogos(t, n = 6) { let f = 0; for (const [, , p, fa] of FOGOS.slice(0, n)) { const u = ((t + fa) % p) / p; if (u > 0.14 && u < 0.62) f = Math.max(f, 1 - (u - 0.14) / 0.48); } return f; }
export function ceuNoite(c, x, y, w, h, t, { lua = [860, 230], cor = ['#04081a', '#0e1c3e', '#24305a'] } = {}) {
  vgrad(c, x, y, w, h, [[0, cor[0]], [0.6, cor[1]], [1, cor[2]]]); estrelas(c, x, y, w, h * 0.6, t, 140);
  if (lua) { glow(c, lua[0], lua[1], 300, '#9ab8f0', 0.35); circle(c, lua[0], lua[1], 52, '#f4f0e2', { stroke: null }); circle(c, lua[0] + 14, lua[1] - 10, 10, 'rgba(180,180,200,0.35)', { stroke: null }); }
}
// silhueta de cidade ao longe com janelinhas
export function skyline(c, x0, x1, base, t, { seed = 3, alt = 600, luz = 1 } = {}) {
  const r = rng(seed); let x = x0;
  while (x < x1) { const w = 110 + r() * 140, h = alt * (0.35 + r() * 0.75);
    rrect(c, x, base - h, w, h + 600, 2, mix('#0e1630', '#1a2444', r()), { stroke: null });
    for (let yy = base - h + 24; yy < base - 20; yy += 40) for (let k = 0; k < Math.floor(w / 34); k++) if (r() < 0.42 * luz) rrect(c, x + 10 + k * 34, yy, 18, 22, 2, r() < 0.82 ? AMARELO : '#bcd8ff', { stroke: null, alpha: 0.55 + 0.35 * r() });
    if (r() < 0.25) { line(c, [[x + w / 2, base - h], [x + w / 2, base - h - 60]], '#1a2240', 4); circle(c, x + w / 2, base - h - 62, 5, '#ff5a5a', { stroke: null, alpha: 0.5 + 0.5 * Math.sin(t * 3 + x) }); }
    x += w + 8 + r() * 30; }
}
// bokeh: círculos desfocados de luz (primeiro plano)
export function bokeh(c, x0, y0, w, h, t, n = 18, seed = 5, a = 0.5) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * w, y = y0 + r() * h, rr = 30 + r() * 70, cor = r() < 0.6 ? AMARELO : LUZES[i % 5]; c.save(); c.globalCompositeOperation = 'screen'; circle(c, x + Math.sin(t * 0.4 + i) * 10, y, rr, cor, { stroke: null, alpha: a * (0.25 + 0.2 * Math.sin(t + i)) }); c.restore(); } }
// cortina de janela
function cortina(c, x, y, w, h, cor, lado) { shape(c, cc => { const x0 = lado < 0 ? x : x + w; cc.moveTo(x0, y); cc.lineTo(x0 - lado * w * 0.22, y); cc.quadraticCurveTo(x0 - lado * w * 0.12, y + h * 0.5, x0 - lado * w * 0.2, y + h); cc.lineTo(x0, y + h); cc.closePath(); }, cor, { stroke: null }); }
// janela com interior desenhado por fn(c) (recortado), vidro com reflexo
export function janelaInterior(c, x, y, w, h, t, fn, { luz = AMARELO, parede = '#d8b47a', cortinas = '#a8584a', reflexo = 0.12, caixilho = '#e8e2d6', cruz = true } = {}) {
  rrect(c, x - 14, y - 14, w + 28, h + 28, 4, '#2a2a36', { stroke: null });
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  vgrad(c, x, y, w, h, [[0, mix(parede, '#fff0c8', 0.15)], [1, mix(parede, '#6a4a30', 0.3)]]);
  fn?.(c);
  glow(c, x + w * 0.5, y + h * 0.25, w * 0.8, luz, 0.25);
  cortina(c, x, y, w, h, cortinas, -1); cortina(c, x, y, w, h, cortinas, 1);
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = reflexo; poly(c, [[x + w * 0.1, y], [x + w * 0.35, y], [x + w * 0.05, y + h], [x - w * 0.2, y + h]], '#bcd0ff', { stroke: null }); c.restore();
  c.restore();
  if (cruz) { line(c, [[x + w / 2, y], [x + w / 2, y + h]], caixilho, 8); line(c, [[x, y + h * 0.42], [x + w, y + h * 0.42]], caixilho, 8); }
  rrect(c, x - 10, y - 10, w + 20, h + 20, 4, null, { stroke: caixilho, lw: 10 });
  rrect(c, x - 24, y + h + 6, w + 48, 18, 4, caixilho, { stroke: null });
}

// ---------- CENA 1: rua de casas na noite de Natal ----------
export const RUA = { j1: [560, 980, 300, 320], j2: [1560, 1040, 240, 300] };
function casa(c, x, w, h, cor, telhado, t, seed) {
  const r = rng(seed), y = CHAO - 120;
  rrect(c, x, y - h, w, h + 140, 2, cor, { stroke: null });
  poly(c, [[x - 40, y - h + 4], [x + w / 2, y - h - 200], [x + w + 40, y - h + 4]], telhado, { stroke: null });
  cordaLuzes(c, x - 30, y - h, x + w / 2, y - h - 196, t, 9, 6, seed); cordaLuzes(c, x + w / 2, y - h - 196, x + w + 30, y - h, t, 9, 6, seed + 2);
  rrect(c, x + w * 0.38, y - 220, 110, 220, 6, mix(cor, '#000', 0.4), { stroke: null });
  circle(c, x + w * 0.38 + 55, y - 250, 34, null, { stroke: '#3a6a3a', lw: 12 }); circle(c, x + w * 0.38 + 55, y - 220, 6, '#c83a3a', { stroke: null });
  for (const [jx, jy] of [[0.1, 0.25], [0.66, 0.25], [0.1, 0.62], [0.72, 0.62]]) if (r() < 0.8) { const on = r() < 0.75; rrect(c, x + w * jx, y - h + h * jy, w * 0.2, h * 0.22, 3, on ? AMARELO_V : '#1a2240', { stroke: null, alpha: on ? 0.8 : 1 }); if (on) glow(c, x + w * (jx + 0.1), y - h + h * (jy + 0.1), 90, AMARELO, 0.3); }
}
export function rua(st, t, { desf = 1, in1 = null, in2 = null, neblina = 1, extra = null } = {}) {
  st.camada(0.05, c => ceuNoite(c, -1500, -1400, 5000, 3400, t));
  camadaDesf(st, 0.25, 6 * desf, c => { skyline(c, -1400, 2600, 1500, t, { seed: 9, alt: 700 }); });
  camadaDesf(st, 0.55, 2.5 * desf, c => {
    vgrad(c, -1500, 1400, 4600, 900, [[0, '#141c34'], [1, '#0a0e1c']]);
    const cores = ['#5a5a7a', '#4a5a6a', '#6a5a6a', '#4a4a62'];
    for (let i = 0; i < 9; i++) casa(c, -1300 + i * 520, 420, 460, cores[i % 4], '#2a2032', t, i + 20);
  });
  st.mundo(c => {
    // calçada e rua
    vgrad(c, -1600, CHAO - 120, 5200, 700, [[0, '#2a3044'], [1, '#141824']]);
    rrect(c, -1600, CHAO - 130, 5200, 40, 0, '#3a4058', { stroke: null });
    // duas casas principais (janelas com histórias)
    for (const [x, cor, tel] of [[360, '#6a6070', '#2e2430'], [1360, '#566476', '#24283a']]) {
      rrect(c, x, CHAO - 1080, 700, 1000, 2, cor, { stroke: null });
      for (let k = 0; k < 18; k++) line(c, [[x, CHAO - 1080 + k * 56], [x + 700, CHAO - 1080 + k * 56]], 'rgba(0,0,0,0.08)', 3);
      poly(c, [[x - 60, CHAO - 1076], [x + 350, CHAO - 1400], [x + 760, CHAO - 1076]], tel, { stroke: null });
      cordaLuzes(c, x - 50, CHAO - 1080, x + 350, CHAO - 1392, t, 12, 8, 1); cordaLuzes(c, x + 350, CHAO - 1392, x + 750, CHAO - 1080, t, 12, 8, 3);
      cordaLuzes(c, x - 20, CHAO - 600, x + 720, CHAO - 600, t, 20, 40, 2);
      rrect(c, x + 470, CHAO - 380, 150, 300, 6, mix(cor, '#000', 0.45), { stroke: null }); glow(c, x + 545, CHAO - 400, 120, AMARELO, 0.35);
    }
    const [x1, y1, w1, h1] = RUA.j1, [x2, y2, w2, h2] = RUA.j2;
    janelaInterior(c, x1, y1, w1, h1, t, in1, { parede: '#e0b880' });
    janelaInterior(c, x2, y2, w2, h2, t, in2, { parede: '#7a7a8a', luz: '#c8d0e8', cortinas: '#5a6a7a' });
    janelaInterior(c, 420, 1300, 140, 180, t, null, { parede: '#c8a070' }); janelaInterior(c, 1420, 1300, 140, 180, t, null, { parede: '#5a6070', luz: '#9ab0d0' });
    // postes de luz amarelada
    for (const x of [-300, 1160, 2400]) { line(c, [[x, CHAO - 100], [x, CHAO - 820]], '#1e2230', 16); line(c, [[x, CHAO - 820], [x + 70, CHAO - 840]], '#1e2230', 10); circle(c, x + 74, CHAO - 830, 18, '#fff0c8', { stroke: null }); glow(c, x + 74, CHAO - 830, 260, AMARELO, 0.45);
      c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.12; poly(c, [[x + 60, CHAO - 820], [x + 90, CHAO - 820], [x + 260, CHAO - 100], [x - 110, CHAO - 100]], AMARELO, { stroke: null }); c.restore(); }
    extra?.(c);
  });
  if (neblina) st.camada(1.0, c => { c.save(); c.globalAlpha = 0.18 * neblina; vgrad(c, -1600, CHAO - 500, 5200, 600, [[0, 'rgba(160,180,230,0)'], [1, 'rgba(160,180,230,1)']]); c.restore(); });
  camadaDesf(st, 1.4, 10, c => bokeh(c, -800, 1500, 3000, 600, t, 14, 8, 0.7));
}

// ---------- relógio analógico (sem números) ----------
export function relogio(c, x, y, r, horas, minutos) {
  circle(c, x, y, r + 10, '#2a2a34', { lw: 5 }); circle(c, x, y, r, '#efe8d8', { lw: 4 });
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, k = i % 5 ? 0.92 : 0.8; line(c, [[x + Math.cos(a) * r * k, y + Math.sin(a) * r * k], [x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95]], OUT, i % 5 ? 1.5 : (i % 15 ? 3.5 : 6)); }
  const am = minutos / 60 * TAU - Math.PI / 2, ah = (horas % 12 + minutos / 60) / 12 * TAU - Math.PI / 2;
  line(c, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], OUT, 8);
  line(c, [[x, y], [x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]], OUT, 5);
  circle(c, x, y, 7, '#b83a32', { stroke: null });
  c.save(); c.globalAlpha = 0.18; ellipse(c, x - r * 0.3, y - r * 0.4, r * 0.4, r * 0.15, '#ffffff', { stroke: null }, -0.5); c.restore();
}

// ---------- CENA 2: escritório na noite de Natal ----------
export const ESC = { mesaX: 540, relX: 840, relY: 560 };
export function monitor(c, x, y, s, t, on = 1, cor = '#7ab0e8') {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -12, -40, 24, 40, 4, '#2a2a32', { stroke: null }); rrect(c, -60, -6, 120, 10, 4, '#2a2a32', { stroke: null });
  rrect(c, -150, -230, 300, 190, 10, '#1a1a22', { lw: 4 }); rrect(c, -138, -218, 276, 166, 4, on ? cor : '#0e1018', { stroke: null });
  if (on) { for (let k = 0; k < 7; k++) rrect(c, -120, -200 + k * 20, 80 + ((k * 37) % 120), 8, 3, 'rgba(255,255,255,0.45)', { stroke: null }); glow(c, 0, -130, 260, cor, 0.35); }
  c.restore();
}
export function escritorio(st, t, { desf = 1, extra = null, frente = null, fundo = null, fogos = 0, hora = [21, 40], luzLamp = 1 } = {}) {
  camadaDesf(st, 0.85, 3 * desf, c => {
    vgrad(c, -1400, -200, 4000, 1900, [[0, '#2a3048'], [1, '#1c2034']]);
    // janelões com a cidade à noite
    for (let k = 0; k < 4; k++) { const x = -900 + k * 760; c.save(); c.beginPath(); c.rect(x, 180, 640, 820); c.clip();
      ceuNoite(c, x - 200, -400, 1200, 1500, t, { lua: k === 2 ? [x + 420, 330] : null });
      if (fogos) { c.save(); c.globalAlpha = fogos; ceuFogos(c, t, { dx: x - 200, dy: 260, esc: 0.7, n: 4 }); c.restore(); }
      skyline(c, x - 40, x + 680, 1000, t, { seed: 4 + k, alt: 520 }); c.restore();
      rrect(c, x, 180, 640, 820, 0, null, { stroke: '#4a5068', lw: 16 }); line(c, [[x + 320, 180], [x + 320, 1000]], '#4a5068', 10); }
    // luzinhas de Natal coladas no vidro
    cordaLuzes(c, -900, 200, 2200, 200, t, 60, 70, 1);
    // relógio de parede (analógico)
    relogio(c, ESC.relX, ESC.relY, 80, hora[0], hora[1] + t * 0.05);
    // armário com arvorezinha
    rrect(c, -420, 960, 380, 300, 8, '#4a4a5a', { lw: 4 }); arvoreNatal(c, -230, 960, 0.75, t, 1);
    // baias vazias e escuras
    for (const x of [-700, 1500, 2000]) { rrect(c, x, 1050, 420, 30, 4, '#3a3e52', { stroke: null }); rrect(c, x, 900, 16, 380, 4, '#30344a', { stroke: null }); monitor(c, x + 210, 1050, 0.7, t, 0); }
    vgrad(c, -1400, 1280, 4000, 700, [[0, '#24283a'], [1, '#14161f']]);
    fundo?.(c);
  });
  st.mundo(c => {
    extra?.(c);
    // mesa do trabalhador
    const x = ESC.mesaX;
    rrect(c, x - 420, 1380, 840, 36, 6, '#6a5040', { lw: 5 }); rrect(c, x - 400, 1416, 800, 290, 4, '#3e3029', { lw: 5 }); line(c, [[x - 400, 1470], [x + 400, 1470]], 'rgba(255,220,170,0.12)', 4);
    monitor(c, x + 180, 1380, 0.9, t, 1);
    rrect(c, x - 30, 1360, 220, 22, 6, '#2a2a32', { lw: 3 });
    // luminária quente
    line(c, [[x - 330, 1380], [x - 300, 1180], [x - 210, 1140]], '#2a2a32', 8); shape(c, cc => { cc.moveTo(x - 250, 1120); cc.lineTo(x - 160, 1120); cc.lineTo(x - 140, 1170); cc.lineTo(x - 270, 1170); cc.closePath(); }, '#3a3a44', { lw: 4 });
    glow(c, x - 205, 1180, 360, AMARELO, 0.55 * luzLamp);
    rrect(c, x - 380, 1320, 50, 60, 10, '#f2efe6', { lw: 4 }); // caneca
    rrect(c, x + 300, 1300, 70, 80, 4, '#c8b088', { lw: 4 }); // porta-retrato
  });
  frente?.(st);
}

// ---------- celular com foto na tela ----------
export function retrato(c, x, y, w, h, t, { pessoas = 3, sepia = 0, fundo = 'natal', velho = false } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (fundo === 'natal') { vgrad(c, x, y, w, h, [[0, '#5a4a6a'], [1, '#3a2a3a']]); arvoreNatal(c, x + w * 0.82, y + h * 0.95, h / 520, t, 1); for (let k = 0; k < 6; k++) glow(c, x + w * (0.1 + k * 0.15), y + h * 0.15, 30, LUZES[k % 5], 0.6); }
  else { vgrad(c, x, y, w, h, [[0, '#a8c8e0'], [1, '#e8d8b0']]); rrect(c, x, y + h * 0.75, w, h * 0.25, 0, '#8ab06a', { stroke: null }); }
  const S = h / 420, cab = ['#3a2a1e', '#5a3420', '#1e1a1a'], roupa = ['#c8443a', '#7a8ab8', '#3a8ad8'];
  const lista = velho ? [[0.36, 1, '#6a5a4a', '#d8d8dc', true], [0.7, 0.92, '#9a7ab8', '#5a4a3a']] : [[0.3, 1, roupa[0], cab[0]], [0.62, 0.95, roupa[1], cab[1]], [0.47, 0.62, roupa[2], cab[2]]].slice(0, pessoas);
  for (const [px, k, rp, cb, vovo] of lista) { const cx = x + w * px, cy = y + h, s = S * k;
    rrect(c, cx - 70 * s, cy - 150 * s, 140 * s, 160 * s, 40 * s, rp, { lw: 3 });
    circle(c, cx, cy - 210 * s, 66 * s, '#fbf7ef', { lw: 3 });
    shape(c, cc => { cc.arc(cx, cy - 218 * s, 68 * s, Math.PI * 1.02, Math.PI * 1.98); cc.closePath(); }, cb, { stroke: null });
    if (vovo) { for (const e of [-1, 1]) circle(c, cx + e * 22 * s, cy - 204 * s, 13 * s, null, { stroke: '#3a3a3a', lw: 3 * s }); line(c, [[cx - 9 * s, cy - 204 * s], [cx + 9 * s, cy - 204 * s]], '#3a3a3a', 3 * s); }
    for (const e of [-1, 1]) shape(c, cc => { cc.moveTo(cx + e * 22 * s - 9 * s, cy - 202 * s); cc.quadraticCurveTo(cx + e * 22 * s, cy - 212 * s, cx + e * 22 * s + 9 * s, cy - 202 * s); }, null, { lw: 3 * s });
    shape(c, cc => { cc.moveTo(cx - 20 * s, cy - 180 * s); cc.quadraticCurveTo(cx, cy - 160 * s, cx + 20 * s, cy - 180 * s); }, null, { lw: 3 * s });
    circle(c, cx - 38 * s, cy - 185 * s, 9 * s, 'rgba(255,120,120,0.35)', { stroke: null }); circle(c, cx + 38 * s, cy - 185 * s, 9 * s, 'rgba(255,120,120,0.35)', { stroke: null }); }
  if (sepia) { c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = sepia; c.fillStyle = '#b08850'; c.fillRect(x, y, w, h); c.restore(); c.save(); c.globalAlpha = 0.18 * sepia; c.fillStyle = '#f4e4c0'; c.fillRect(x, y, w, h); c.restore(); }
  c.restore();
}
export function celularFoto(c, x, y, s, t, { brilho = 1, foto = {}, polegar = null, pele = '#fbf7ef', deslize = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, 0, 700, '#bcd4ff', 0.25 * brilho);
  rrect(c, -260, -500, 520, 1000, 64, '#111116', { lw: 8 });
  rrect(c, -236, -470, 472, 940, 42, '#1a1a22', { stroke: null });
  c.save(); c.beginPath(); c.roundRect(-236, -470, 472, 940, 42); c.clip();
  retrato(c, -236 - deslize * 472, -300, 472, 600, t, foto);
  if (deslize) retrato(c, 236 - deslize * 472, -300, 472, 600, t, { ...foto, pessoas: 2 });
  c.restore();
  rrect(c, -60, -456, 120, 26, 13, '#0a0a0e', { stroke: null });
  if (polegar) { const [px, py] = polegar; limb(c, [[px + 260, py + 260], [px + 70, py + 40], [px, py]], 70, pele); ellipse(c, px + 6, py + 4, 22, 14, 'rgba(240,220,210,0.9)', { stroke: null }, -0.6); }
  c.restore();
}

// ---------- CENA 3: sala de jantar (ceia) ----------
export const CEIA = { mesaY: 1380, cadeiraX: 880 };
export function cadeira(c, x, y, s = 1, { casaco = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -90, -420, 180, 30, 14, '#6a4430', { lw: 5 }); for (const k of [-1, 1]) rrect(c, k * 80 - 12, -420, 24, 420, 8, '#6a4430', { lw: 5 });
  for (let k = -1; k <= 1; k++) rrect(c, k * 40 - 8, -390, 16, 220, 6, '#7a5038', { lw: 4 });
  rrect(c, -100, -180, 200, 26, 8, '#7a5038', { lw: 5 });
  if (casaco) { shape(c, cc => { cc.moveTo(-96, -410); cc.quadraticCurveTo(0, -440, 96, -410); cc.lineTo(92, -300); cc.quadraticCurveTo(0, -270, -92, -300); cc.closePath(); }, '#7a6a5a', { lw: 4 }); for (let k = 0; k < 5; k++) line(c, [[-80 + k * 40, -400], [-80 + k * 40, -300]], 'rgba(0,0,0,0.12)', 6); }
  c.restore();
}
export function salaJantar(st, t, { desf = 1, atras = null, mesa = true, frente = null, cadeiraVazia = true } = {}) {
  camadaDesf(st, 0.8, 3 * desf, c => {
    vgrad(c, -1500, -200, 4200, 1900, [[0, '#8a7458'], [1, '#6a5440']]);
    for (let x = -1500; x < 2700; x += 90) line(c, [[x, -200], [x, 1300]], 'rgba(255,240,200,0.06)', 34);
    rrect(c, -1500, 1100, 4200, 30, 0, '#5a4430', { stroke: null });
    // janela fria
    c.save(); c.beginPath(); c.rect(-560, 380, 360, 520); c.clip(); ceuNoite(c, -800, 0, 800, 1000, t, { lua: [-300, 500] }); skyline(c, -700, -100, 900, t, { seed: 2, alt: 300 }); c.restore();
    rrect(c, -570, 370, 380, 540, 4, null, { stroke: '#e8e2d6', lw: 14 }); line(c, [[-380, 380], [-380, 900]], '#e8e2d6', 8);
    // quadros na parede
    rrect(c, 120, 420, 200, 160, 4, '#c8b080', { lw: 5 }); rrect(c, 380, 380, 140, 200, 4, '#c8b080', { lw: 5 }); retrato(c, 395, 395, 110, 170, t, { velho: true, fundo: 'campo', sepia: 1 });
    retrato(c, 135, 435, 170, 130, t, { pessoas: 3, fundo: 'campo', sepia: 0.6 });
    arvoreNatal(c, 1500, 1260, 1.6, t, 1);
    // lustre quente
    line(c, [[540, -200], [540, 380]], '#2a2a30', 5); shape(c, cc => { cc.moveTo(400, 460); cc.quadraticCurveTo(540, 340, 680, 460); cc.closePath(); }, '#c8a050', { lw: 5 }); glow(c, 540, 470, 600, '#ffd898', 0.6);
    vgrad(c, -1500, 1130, 4200, 900, [[0, '#4a3a2c'], [1, '#2a2018']]);
  });
  st.camada(0.85, c => { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.16; poly(c, [[470, 460], [610, 460], [1100, 1500], [-20, 1500]], '#ffe0a0', { stroke: null }); c.restore(); });
  st.mundo(c => {
    if (cadeiraVazia) cadeira(c, CEIA.cadeiraX, CEIA.mesaY + 330, 1.15, { casaco: 1 });
    atras?.(c);
    if (mesa) mesaCeia(c, t);
  });
  frente?.(st);
}
export function mesaCeia(c, t) {
  const y = CEIA.mesaY;
  rrect(c, -900, y, 2900, 70, 8, '#f2ece0', { lw: 5 }); rrect(c, -900, y + 60, 2900, 260, 0, '#e8e0d0', { lw: 5 });
  for (let x = -880; x < 2000; x += 70) line(c, [[x, y + 70], [x + 10, y + 320]], 'rgba(0,0,0,0.05)', 10);
  // pratos e comida
  for (const x of [-300, 100, 320, 560, CEIA.cadeiraX, 1180]) { ellipse(c, x, y + 16, 80, 16, '#fbfaf6', { lw: 4 }); ellipse(c, x, y + 14, 50, 9, '#ece6da', { stroke: null }); rrect(c, x + 90, y - 50, 22, 60, 6, 'rgba(220,230,255,0.5)', { lw: 3 }); }
  ellipse(c, 440, y + 4, 140, 30, '#e8e2d6', { lw: 4 }); ellipse(c, 440, y - 22, 96, 50, '#c8783a', { lw: 5 }); ellipse(c, 420, y - 40, 40, 14, 'rgba(255,230,180,0.4)', { stroke: null });
  ellipse(c, 0, y, 80, 22, '#c84a3a', { lw: 4 }); for (let k = 0; k < 6; k++) circle(c, -40 + k * 16, y - 8, 9, '#e8c040', { lw: 2 });
  ellipse(c, 720, y, 70, 18, '#e8e2d6', { lw: 4 }); for (let k = 0; k < 5; k++) circle(c, 690 + k * 14, y - 8, 10, '#8a4a7a', { lw: 2 });
  // velas
  for (const x of [240, 640]) { rrect(c, x - 10, y - 110, 20, 110, 4, '#f6f0e0', { lw: 3 }); const f = 1 + 0.12 * Math.sin(t * 9 + x); ellipse(c, x, y - 124, 8, 16 * f, '#ffd060', { stroke: null }); glow(c, x, y - 124, 160, '#ffc060', 0.45); }
}

// ---------- CENA 4: sala com a árvore e o bebê ----------
export function salaArvore(st, t, { desf = 1, atras = null, fundo = null, frente = null, sofa = true, quente = 1 } = {}) {
  camadaDesf(st, 0.8, 3 * desf, c => {
    vgrad(c, -1500, -200, 4200, 1900, [[0, mix('#5a6478', '#9a805c', quente)], [1, mix('#3a4258', '#6a5640', quente)]]);
    for (let x = -1500; x < 2700; x += 70) line(c, [[x, -200], [x, 1300]], 'rgba(255,240,200,0.05)', 20);
    c.save(); c.beginPath(); c.rect(-700, 300, 420, 620); c.clip(); ceuNoite(c, -900, 0, 900, 1000, t, { lua: null }); skyline(c, -900, -200, 920, t, { seed: 6, alt: 360 }); c.restore();
    rrect(c, -710, 290, 440, 640, 4, null, { stroke: '#e8e2d6', lw: 14 }); line(c, [[-490, 300], [-490, 920]], '#e8e2d6', 8);
    cordaLuzes(c, -720, 300, -260, 300, t, 12, 50, 3);
    arvoreNatal(c, 1300, 1300, 2.6, t, 1); glow(c, 1300, 900, 700, '#ffd080', 0.35);
    for (const [x, cor] of [[1150, '#c83a3a'], [1260, '#3a7ad8'], [1420, '#e8b040']]) { rrect(c, x - 50, 1210, 100, 90, 6, cor, { lw: 4 }); line(c, [[x, 1210], [x, 1300]], '#f2e0a0', 8); }
    rrect(c, 120, 460, 220, 160, 4, '#c8b080', { lw: 5 }); retrato(c, 135, 475, 190, 130, t, { pessoas: 2, fundo: 'campo', sepia: 0.4 });
    glow(c, 0, 1000, 260, AMARELO, 0.4); line(c, [[0, 1300], [0, 940]], '#3a3030', 8); shape(c, cc => { cc.moveTo(-70, 940); cc.lineTo(70, 940); cc.lineTo(50, 860); cc.lineTo(-50, 860); cc.closePath(); }, '#e8d8b0', { lw: 4 });
    vgrad(c, -1500, 1300, 4200, 700, [[0, '#4a3a30'], [1, '#2a2018']]);
    for (let k = 0; k < 8; k++) line(c, [[-1500, 1340 + k * 60], [2700, 1340 + k * 60]], 'rgba(0,0,0,0.12)', 3);
  });
  st.mundo(c => {
    fundo?.(c);
    if (sofa) rrect(c, 120, 1340, 840, 240, 60, '#6a5a7a', { lw: 6 });
    atras?.(c);
    if (sofa) { rrect(c, 100, 1540, 880, 180, 40, '#7a6a8a', { lw: 6 }); for (const s of [-1, 1]) rrect(c, 540 + s * 440 - 60, 1440, 120, 280, 50, '#6a5a7a', { lw: 6 }); }
  });
  frente?.(st);
}
// bebê enrolado na manta
export function bebe(c, x, y, s, t, { boceja = 0, mao = 0, dorme = 1, rot = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  ellipse(c, 10, 30, 150, 86, '#f4ecdc', { lw: 5 }, -0.15);
  for (let k = 0; k < 4; k++) shape(c, cc => { cc.moveTo(-60 + k * 40, -30); cc.quadraticCurveTo(-40 + k * 40, 40, -70 + k * 40, 100); }, null, { stroke: 'rgba(160,140,110,0.4)', lw: 4 });
  shape(c, cc => { cc.arc(-90, -10, 84, Math.PI * 0.6, Math.PI * 1.9); cc.closePath(); }, '#e8dcc4', { lw: 5 });
  circle(c, -90, -14, 62, '#fbf7ef', { lw: 5 });
  shape(c, cc => { cc.arc(-90, -40, 50, Math.PI * 1.15, Math.PI * 1.85); }, null, { stroke: '#8a6a4a', lw: 4 });
  const bc = boceja > 0.1;
  for (const e of [-1, 1]) { if (dorme > 0.5) shape(c, cc => { cc.moveTo(-90 + e * 20 - 9, -14); cc.quadraticCurveTo(-90 + e * 20, -6, -90 + e * 20 + 9, -14); }, null, { lw: 4 }); else { circle(c, -90 + e * 20, -14, 6, OUT, { stroke: null }); circle(c, -88 + e * 20, -16, 2, '#fff', { stroke: null }); } }
  circle(c, -122, 2, 10, 'rgba(255,140,140,0.4)', { stroke: null }); circle(c, -58, 2, 10, 'rgba(255,140,140,0.4)', { stroke: null });
  if (bc) ellipse(c, -90, 14, 8 * boceja + 3, 10 * boceja + 2, '#8e1f2a', { lw: 3 }); else shape(c, cc => { cc.moveTo(-98, 10); cc.quadraticCurveTo(-90, 16, -82, 10); }, null, { lw: 3 });
  if (mao) { const a = mao; circle(c, -20 + 30 * a, -60 - 30 * a, 16, '#fbf7ef', { lw: 4 }); }
  c.restore();
}

// ---------- CENA 5: apartamento escuro com janela para os fogos ----------
export function janelaoFogos(st, t, { desf = 1, extra = null, frente = null } = {}) {
  let flash = 0;
  camadaDesf(st, 0.4, 2 * desf, c => { ceuNoite(c, -900, -200, 2900, 1600, t, { lua: null }); flash = ceuFogos(c, t, { dx: -100, dy: 100, esc: 1.1 }); skyline(c, -900, 2000, 1250, t, { seed: 11, alt: 520 }); });
  st.mundo(c => {
    // parede escura em volta do janelão
    shape(c, cc => { cc.rect(-1400, -400, 3900, 2600); cc.rect(60, 240, 960, 1220); }, '#121624', { stroke: null, rule: 'evenodd' });
    rrect(c, 60, 240, 960, 1220, 0, null, { stroke: '#2a3044', lw: 20 }); line(c, [[540, 240], [540, 1460]], '#2a3044', 14);
    rrect(c, 20, 1460, 1040, 40, 4, '#2a3044', { stroke: null });
    vgrad(c, -1400, 1500, 3900, 600, [[0, '#161a28'], [1, '#0a0c14']]);
    extra?.(c, flash);
  });
  frente?.(st, flash);
  return flash;
}
// entrada/porta de casa (abraço)
export function entrada(st, t, { desf = 1, extra = null } = {}) {
  camadaDesf(st, 0.8, 2.5 * desf, c => {
    vgrad(c, -1400, -200, 4000, 1900, [[0, '#a08458'], [1, '#7a6040']]);
    // porta aberta para a noite fria
    c.save(); c.beginPath(); c.rect(-200, 560, 420, 1000); c.clip(); ceuNoite(c, -400, 0, 800, 1600, t, { lua: [100, 700] }); vgrad(c, -400, 1300, 800, 300, [[0, '#2a3450'], [1, '#141a2a']]); c.restore();
    rrect(c, -210, 550, 440, 1020, 4, null, { stroke: '#5a3a28', lw: 22 }); poly(c, [[220, 560], [420, 620], [420, 1520], [220, 1560]], '#6a4a34', { lw: 5 });
    circle(c, 390, 1060, 12, '#e8c860', { lw: 3 });
    cordaLuzes(c, -260, 530, 260, 530, t, 12, 30, 1);
    circle(c, 0, 470, 50, null, { stroke: '#2f6a3a', lw: 18 }); circle(c, 0, 520, 10, '#c83a3a', { stroke: null });
    rrect(c, 900, 600, 200, 260, 4, '#c8b080', { lw: 5 }); retrato(c, 915, 615, 170, 230, t, { pessoas: 2, fundo: 'campo', sepia: 0.5 });
    glow(c, 700, 300, 700, AMARELO, 0.35);
    vgrad(c, -1400, 1560, 4000, 600, [[0, '#5a4430'], [1, '#3a2c20']]);
  });
  st.mundo(c => extra?.(c));
}
// cozinha à noite (luz fria da geladeira/janela + celular)
export function cozinhaNoite(st, t, { desf = 1, extra = null } = {}) {
  camadaDesf(st, 0.8, 3 * desf, c => {
    vgrad(c, -1400, -200, 4000, 1900, [[0, '#2a3448'], [1, '#1a2030']]);
    for (let y = 800; y < 1300; y += 60) for (let x = -1400; x < 2600; x += 60) rrect(c, x + ((y / 60) % 2) * 30, y, 56, 56, 2, 'rgba(255,255,255,0.04)', { stroke: null });
    rrect(c, -1400, 1240, 4000, 40, 0, '#3a4256', { stroke: null });
    c.save(); c.beginPath(); c.rect(700, 300, 360, 460); c.clip(); ceuNoite(c, 500, 0, 800, 1000, t, { lua: [950, 420] }); c.restore(); rrect(c, 690, 290, 380, 480, 4, null, { stroke: '#8a94a8', lw: 12 });
    rrect(c, -400, 300, 500, 300, 6, '#3a4256', { lw: 4 }); rrect(c, -260, 1000, 300, 240, 6, '#3a4256', { lw: 4 });
    vgrad(c, -1400, 1280, 4000, 700, [[0, '#1e2434'], [1, '#10141e']]);
  });
  st.mundo(c => extra?.(c));
}

// ---------- CENA 6: fachada de prédio com janelas no Ano Novo ----------
export const PREDIO = { x: -120, y: 260, cols: 4, rows: 6, jw: 230, jh: 210, gx: 330, gy: 300 };
export function predio(st, t, { desf = 1, hist = null, ceu = true } = {}) {
  let flash = 0;
  if (ceu) { st.camada(0.1, c => ceuNoite(c, -1500, -1600, 5000, 4000, t, { lua: null })); camadaDesf(st, 0.25, 3 * desf, c => { flash = ceuFogos(c, t, { dx: -200, dy: -500, esc: 1.6 }); skyline(c, -1500, 2700, 1000, t, { seed: 13, alt: 800 }); }); }
  st.mundo(c => {
    const P = PREDIO;
    rrect(c, P.x - 120, P.y - 200, P.cols * P.gx + 180, P.rows * P.gy + 2400, 0, '#3a3a52', { stroke: null });
    for (let k = 0; k < 40; k++) line(c, [[P.x - 120, P.y - 200 + k * 60], [P.x + P.cols * P.gx + 60, P.y - 200 + k * 60]], 'rgba(0,0,0,0.08)', 3);
    for (let r = 0; r < P.rows; r++) for (let q = 0; q < P.cols; q++) {
      const x = P.x + q * P.gx, y = P.y + r * P.gy, i = r * P.cols + q;
      const fn = hist?.(i, x, y, P.jw, P.jh);
      janelaInterior(c, x, y, P.jw, P.jh, t, fn || ((cc) => { if ((i * 7) % 5 === 0) { cc.fillStyle = '#141a2c'; cc.fillRect(x, y, P.jw, P.jh); } }), { parede: ['#d8b07a', '#c8a888', '#a8b0c0', '#d8c098'][i % 4], cortinas: ['#a8584a', '#5a7a6a', '#6a5a8a', '#b88a4a'][i % 4], cruz: false });
      rrect(c, x - 40, y + P.jh + 30, P.jw + 80, 16, 3, '#5a5a72', { stroke: null });
      for (let k = 0; k < 8; k++) line(c, [[x - 30 + k * ((P.jw + 60) / 7), y + P.jh + 46], [x - 30 + k * ((P.jw + 60) / 7), y + P.jh + 110]], '#5a5a72', 5);
      line(c, [[x - 40, y + P.jh + 110], [x + P.jw + 40, y + P.jh + 110]], '#5a5a72', 8);
      if ((i % 3) === 1) cordaLuzes(c, x - 30, y + P.jh + 40, x + P.jw + 30, y + P.jh + 40, t, 10, 16, i, 0.9);
    }
  });
  return flash;
}
// sacada final: guarda-corpo em primeiro plano
export function sacada(c, x0, x1, y, t) {
  rrect(c, x0, y, x1 - x0, 26, 6, '#4a4a60', { lw: 5 });
  for (let x = x0 + 20; x < x1; x += 60) rrect(c, x, y + 26, 12, 300, 4, '#3a3a50', { stroke: null });
  rrect(c, x0, y + 320, x1 - x0, 400, 0, '#2a2a3c', { stroke: null });
}
