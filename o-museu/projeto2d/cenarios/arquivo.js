// O MUSEU — PARTE 2: arquivo subterrâneo, documentos (pastas, fotos, relatórios, contrato, planta),
// vitrines dos pertences, fita VHS e videocassete, imagem de fita antiga, vulto/sombra, recepção.
import { clamp, lerp, TAU, rng, mix, easeOut, easeInOut } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, limb, glow, vgrad } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';
import { textoT, crachaObj, relogio, anotacao, galeriaFundo, chaoMarmore, CHAO } from './museu.js';

const W = 1080, H = 1920;

// ---------- luz fluorescente que falha ----------
// nível de luz (0..1) do tubo i no tempo t: falhas curtas e irregulares
export function piscaF(t, i = 0, forca = 1) {
  const R = rng(Math.floor(t * 9) * 7 + i * 131), r = R();
  let v = 1;
  if (r < 0.16 * forca) v = 0.15 + R() * 0.3;
  if (Math.sin(t * 0.7 + i * 2.1) > 0.93) v *= (Math.sin(t * 47 + i) > 0 ? 1 : 0.2);
  return v;
}
export function fluorescente(c, x, y, on = 1, w = 360) {
  rrect(c, x - w / 2 - 12, y - 18, w + 24, 30, 6, '#5a6064', { lw: 4 });
  rrect(c, x - w / 2, y + 6, w, 16, 8, on > 0.4 ? mix('#c8d8d8', '#f4ffff', on) : '#6a7474', { lw: 3 });
  if (on > 0.05) { c.save(); c.globalCompositeOperation = 'screen'; c.save(); c.translate(x, y + 14); c.scale(1, 0.4); glow(c, 0, 0, w * 0.9, '#c8f0ff', 0.55 * on); c.restore(); glow(c, x, y + 14, 140, '#e8ffff', 0.5 * on); c.restore(); }
}

// ---------- estante de metal com caixas, pastas e papéis ----------
export function estante(c, x, y, w = 460, h = 1300, seed = 1, { escuro = 0, poeira = 1 } = {}) {
  const R = rng(seed), met = mix('#7a8288', '#14181c', escuro), met2 = mix('#5a6268', '#0c0e12', escuro);
  const nPrat = 5, dh = h / nPrat;
  rrect(c, x, y - h, w, h, 2, mix('#262a2c', '#06080a', escuro), { stroke: null });   // fundo escuro
  for (let k = 0; k < nPrat; k++) {
    const py = y - k * dh - 30;
    // conteúdo da prateleira
    let px = x + 14;
    while (px < x + w - 40) {
      const tp = R();
      if (tp < 0.45) {   // caixa de arquivo
        const bw = 110 + R() * 70, bh = dh * (0.55 + R() * 0.25); if (px + bw > x + w - 10) break;
        const cor = mix(['#a8865a', '#9a7a4e', '#b89468', '#8a6e48'][Math.floor(R() * 4)], '#0a0a0c', escuro * 0.85);
        rrect(c, px, py - bh, bw, bh, 3, cor, { lw: 3 });
        rrect(c, px + bw * 0.3, py - bh * 0.7, bw * 0.4, bh * 0.22, 2, mix('#e8dcc0', '#101010', escuro * 0.85), { lw: 2 });
        rrect(c, px + bw * 0.4, py - bh * 0.32, bw * 0.2, 10, 4, 'rgba(0,0,0,0.35)', { stroke: null });
        px += bw + 6;
      } else if (tp < 0.8) {   // pastas em pé
        const n = 3 + Math.floor(R() * 6);
        for (let j = 0; j < n; j++) { const fw = 14 + R() * 8, fh = dh * (0.5 + R() * 0.3); if (px + fw > x + w - 10) break; rrect(c, px, py - fh, fw, fh, 2, mix(['#d8b878', '#c8a868', '#a8b8c8', '#c89878', '#d8c8a0'][Math.floor(R() * 5)], '#0a0a0c', escuro * 0.85), { lw: 2 }); px += fw + 1; }
        px += 10;
      } else {   // pilha de papéis amarelados
        const bw = 120 + R() * 50, n = 4 + Math.floor(R() * 8); if (px + bw > x + w - 10) break;
        for (let j = 0; j < n; j++) rrect(c, px + (R() - 0.5) * 10, py - (j + 1) * 7, bw, 7, 1, mix(j % 2 ? '#e8dcb0' : '#d8c898', '#0a0a0c', escuro * 0.85), { lw: 1.5 });
        if (R() < 0.5) { c.save(); c.translate(px + bw * 0.6, py - n * 7 - 4); c.rotate(-0.15); rrect(c, -60, -6, 120, 8, 1, mix('#e8dcb0', '#0a0a0c', escuro * 0.85), { lw: 1.5 }); c.restore(); }
        px += bw + 14;
      }
    }
    rrect(c, x - 6, py, w + 12, 18, 2, met, { lw: 3 });   // prateleira
    line(c, [[x, py + 4], [x + w, py + 4]], 'rgba(255,255,255,0.15)', 3);
    if (poeira) line(c, [[x + 10, py - 2], [x + w - 10, py - 2]], `rgba(200,190,170,${0.25 * (1 - escuro)})`, 3);
  }
  for (const sx of [x - 12, x + w - 6]) { rrect(c, sx, y - h - 20, 18, h + 20, 2, met2, { lw: 3 }); for (let k = 0; k < h / 40; k++) circle(c, sx + 9, y - h + k * 40, 3, 'rgba(0,0,0,0.5)', { stroke: null }); }
}

// fundo do arquivo: parede de concreto, canos no teto, fileiras de estantes e tubos fluorescentes
export function arquivoFundo(c, t, { pisca = 1, escuro = 0, luzes = 1 } = {}) {
  vgrad(c, -2600, -600, 6400, CHAO + 600, [[0, mix('#3a403c', '#05070a', escuro)], [1, mix('#2a302c', '#030405', escuro)]]);
  for (let y = -500; y < CHAO; y += 160) line(c, [[-2600, y], [3800, y]], 'rgba(0,0,0,0.18)', 3);
  for (let x = -2600; x < 3800; x += 320) line(c, [[x, -600], [x, CHAO]], 'rgba(0,0,0,0.1)', 3);
  // canos
  for (const [y, r, cor] of [[-60, 26, '#4a524e'], [10, 16, '#6a5a3a']]) { rrect(c, -2600, y - r, 6400, r * 2, r, mix(cor, '#05070a', escuro), { lw: 4 }); for (let x = -2500; x < 3800; x += 600) rrect(c, x, y - r - 6, 30, r * 2 + 12, 4, mix('#3a3e3c', '#05070a', escuro), { lw: 3 }); }
  for (let i = -5; i < 8; i++) estante(c, i * 520 - 230, CHAO - 10, 440, 1360, 40 + i, { escuro: Math.max(escuro, 0.15) });
  for (let i = -4; i < 6; i++) { const on = luzes * piscaF(t, i, pisca) * (1 - escuro); fluorescente(c, i * 700 + 150, 120, on); }
}
export function chaoArquivo(c, t, { escuro = 0 } = {}) {
  vgrad(c, -2600, CHAO, 6400, 1000, [[0, mix('#4a4e4a', '#040506', escuro)], [1, mix('#262a28', '#020203', escuro)]]);
  const R = rng(77); for (let i = 0; i < 40; i++) { c.save(); c.globalAlpha = 0.18; ellipse(c, -2000 + R() * 5000, CHAO + 60 + R() * 700, 60 + R() * 200, 14 + R() * 30, '#1a1c1a', { stroke: null }); c.restore(); }
  for (let x = -2600; x < 3800; x += 400) line(c, [[x, CHAO], [x + (x - 540) * 0.8, CHAO + 1000]], 'rgba(0,0,0,0.14)', 3);
  vgrad(c, -2600, CHAO - 20, 6400, 60, [[0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0.4)'], [1, 'rgba(0,0,0,0)']]);
}
export function arquivo(st, t, { desf = 1, extraFundo = null, extra = null, frente = null, pisca = 1, escuro = 0, luzes = 1 } = {}) {
  camadaDesf(st, 0.86, 5 * desf, c => { arquivoFundo(c, t, { pisca, escuro, luzes }); extraFundo?.(c); });
  st.mundo(c => { chaoArquivo(c, t, { escuro }); extra?.(c); });
  if (frente) camadaDesf(st, 1.3, 12, frente);
}
// laterais de estantes desfocadas em primeiro plano
export function estantesFrente(xs, escuro = 0.3) { return c => { for (const x of xs) estante(c, x, CHAO + 200, 300, 2200, Math.abs(Math.round(x)) % 17 + 3, { escuro }); }; }

// ---------- móveis ----------
export function mesaArq(c, x, y, w = 900, { gaveta = 0, escuro = 0 } = {}) {
  const top = mix('#6a6e72', '#0a0c0e', escuro), corpo = mix('#50565a', '#08090a', escuro);
  rrect(c, x - w / 2, y, w, 34, 4, top, { lw: 5 }); line(c, [[x - w / 2 + 6, y + 6], [x + w / 2 - 6, y + 6]], 'rgba(255,255,255,0.18)', 3);
  rrect(c, x + w / 2 - 340, y + 34, 320, 470, 4, corpo, { lw: 5 });   // gaveteiro
  for (const k of [0, 1]) { const gy = y + 50 + k * 150, abre = k === 0 ? gaveta : 0; rrect(c, x + w / 2 - 330 + abre * 230, gy, 300, 130, 4, mix('#5e6468', '#0a0b0c', escuro), { lw: 4 }); rrect(c, x + w / 2 - 230 + abre * 230, gy + 50, 100, 18, 8, '#9aa0a8', { lw: 3 }); }
  rrect(c, x - w / 2 + 20, y + 34, 26, 470, 3, corpo, { lw: 4 });
}
export function cadeira(c, x, y, s = 1, { flip = 1, escuro = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  const cor = mix('#2a2e36', '#050608', escuro);
  rrect(c, -40, -560, 150, 300, 30, cor, { lw: 5 }); rrect(c, -110, -260, 230, 40, 14, cor, { lw: 5 });
  line(c, [[0, -220], [0, -60]], '#3a3c40', 14); for (const a of [-1, -0.3, 0.3, 1]) line(c, [[0, -60], [a * 120, -10]], '#3a3c40', 12); for (const a of [-1, 1]) circle(c, a * 120, -6, 10, '#1a1a1e', { stroke: null });
  c.restore();
}
// monitor de tubo (CRT); desenha(cc, x, y, w, h) pinta a tela
export function crt(c, x, y, w, h, desenha, { escuro = 0, ligado = 1, cor = '#c8c0a8' } = {}) {
  const b = w * 0.12, cx = mix(cor, '#0a0a0c', escuro * 0.8);
  rrect(c, x - w / 2 - b, y - h - b * 1.2, w + b * 2, h + b * 2.4, 18, cx, { lw: 6 });
  rrect(c, x - w * 0.35, y + b * 1.2, w * 0.7, b * 0.8, 8, mix(cx, '#000', 0.2), { lw: 5 });
  c.save(); c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 14); c.clip();
  c.fillStyle = '#060807'; c.fillRect(x - w / 2, y - h, w, h);
  if (ligado > 0) { c.save(); c.globalAlpha = ligado; desenha?.(c, x - w / 2, y - h, w, h); c.restore(); }
  const g = c.createRadialGradient(x, y - h / 2, w * 0.2, x, y - h / 2, w * 0.75); g.addColorStop(0, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(x - w / 2, y - h, w, h);
  c.restore();
  rrect(c, x - w / 2, y - h, w, h, 14, null, { stroke: '#1a1a1e', lw: 6 });
  circle(c, x + w / 2 + b * 0.5, y + b * 0.6, 6, ligado > 0 ? '#60ff80' : '#2a3a2a', { stroke: null });
}
// videocassete; fita 0..1 entrando pela abertura
export function videocassete(c, x, y, s = 1, t = 0, { fita = -1, led = 1, escuro = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -320, -110, 640, 110, 10, mix('#2a2a30', '#050506', escuro), { lw: 5 });
  rrect(c, -300, -96, 600, 10, 3, 'rgba(255,255,255,0.12)', { stroke: null });
  rrect(c, -220, -80, 300, 40, 6, '#0a0a0c', { lw: 4 });   // abertura
  if (fita >= 0) { const k = clamp(fita); c.save(); c.beginPath(); c.rect(-260, -400, 380, 360); c.clip(); fitaVHS(c, -70, -60 - (1 - k) * 200, 0.52, { rot: 0, etiqueta: false }); c.restore(); }
  rrect(c, 130, -76, 140, 34, 6, '#0c1410', { lw: 3 });
  if (led) { for (let i = 0; i < 4; i++) rrect(c, 142 + i * 30, -68, 20, 18, 3, (t * 2 + i) % 2 < 1.4 ? '#40e870' : '#1a4a2a', { stroke: null }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 200, -58, 90, '#40e870', 0.35); c.restore(); }
  for (let i = 0; i < 5; i++) rrect(c, -280 + i * 50, -30, 36, 14, 4, '#4a4a54', { lw: 2 });
  c.restore();
}
export function fitaVHS(c, x, y, s = 1, { rot = 0, poeira = 0, etiqueta = true, k = 1 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -340, -190, 680, 380, 16, '#18181c', { lw: 6 });
  rrect(c, -230, -40, 460, 140, 10, '#0a0a0c', { lw: 4 });
  for (const sd of [-1, 1]) { circle(c, sd * 120, 30, 56, '#2a2a30', { lw: 4 }); circle(c, sd * 120, 30, 24, '#e8e8ec', { lw: 3 }); for (let a = 0; a < 6; a++) line(c, [[sd * 120, 30], [sd * 120 + Math.cos(a) * 22, 30 + Math.sin(a) * 22]], '#2a2a30', 4); }
  rrect(c, -150, 130, 300, 40, 6, '#26262c', { lw: 3 });
  if (etiqueta) { rrect(c, -290, -170, 580, 110, 6, '#f0ead6', { lw: 4 }); line(c, [[-270, -86], [270, -86]], 'rgba(160,40,40,0.5)', 3); anotacao(c, ['Último turno — 1984'], -260, -122, 54, k, { cor: '#1a1a3a', rot: -0.02 }); }
  if (poeira > 0) { const R = rng(5); c.save(); c.globalAlpha = poeira; vgrad(c, -340, -190, 680, 380, [[0, 'rgba(190,180,160,0.55)'], [1, 'rgba(150,140,120,0.3)']]); for (let i = 0; i < 160; i++) circle(c, -330 + R() * 660, -180 + R() * 360, 1.5 + R() * 3, 'rgba(220,210,190,0.7)', { stroke: null }); c.restore(); }
  c.restore();
}

// ---------- documentos ----------
// pasta parda; abre 0..1 (a capa gira sobre a lombada esquerda); dentro(c) desenha o conteúdo (coordenadas locais, 0,0 = centro)
export function pasta(c, x, y, s = 1, { abre = 0, rot = 0, cor = '#d8b878', dentro = null, capa = null, aba = 'dir' } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const w = 600, h = 440;
  if (abre > 0.01) { rrect(c, -w / 2, -h / 2, w, h, 8, mix(cor, '#000', 0.12), { lw: 5 }); dentro?.(c); }
  const k = Math.cos(abre * Math.PI);   // 1 fechada → -1 aberta
  c.save(); c.translate(-w / 2, 0); c.scale(k, 1);
  if (k > 0) {
    rrect(c, 0, -h / 2, w, h, 8, cor, { lw: 5 }); rrect(c, aba === 'dir' ? w - 230 : 30, -h / 2 - 46, 200, 56, 10, cor, { lw: 5 });
    line(c, [[10, -h / 2 + 14], [w - 10, -h / 2 + 14]], 'rgba(255,255,255,0.25)', 4);
    c.save(); c.translate(w / 2, 0); capa?.(c); c.restore();
  } else rrect(c, 0, -h / 2, w, h, 8, mix(cor, '#000', 0.25), { lw: 5 });
  c.restore();
  c.restore();
}
// etiqueta da pasta com o próprio nome: foto 3x4 igual à do crachá + nome manuscrito (rabisco)
export function etiquetaNome(c, x, y, s = 1, { k = 1 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -230, -70, 460, 140, 6, '#f4efe0', { lw: 4 });
  rrect(c, -210, -54, 90, 108, 4, '#9aa6b8', { lw: 3 }); circle(c, -165, -10, 28, '#fbf7ef', { lw: 3 }); shape(c, cc => { cc.arc(-165, -18, 29, Math.PI, TAU); cc.closePath(); }, '#16141a', { lw: 2 }); rrect(c, -200, 22, 70, 32, 8, '#1e2a48', { stroke: null });
  c.save(); c.beginPath(); c.rect(-100, -60, 320 * k, 120); c.clip();
  c.strokeStyle = '#1a1a3a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, 0);
  for (let i = 0; i <= 40; i++) { const px = -90 + i * 7.5; c.lineTo(px, -6 + Math.sin(i * 1.7) * 16 + Math.sin(i * 0.6) * 6); }
  c.stroke(); line(c, [[-90, 36], [200, 34]], 'rgba(26,26,58,0.6)', 4); c.restore();
  c.restore();
}
// foto antiga de um funcionário: pessoa(c) desenha a pessoa; centro x,y
export function fotoFunc(c, x, y, w, h, pessoa, { rot = 0, ano = '', riscado = 0, sepia = 1, borda = 1, fundo = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot);
  if (borda) rrect(c, -w / 2 - 18, -h / 2 - 18, w + 36, h + (ano ? 110 : 36), 3, '#f2ead6', { lw: 4 });
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  vgrad(c, -w / 2, -h / 2, w, h, fundo ? [[0, '#3a4a5a'], [1, '#1a2028']] : [[0, '#8a8478'], [1, '#4a463e']]);
  for (let i = 0; i < 4; i++) rrect(c, -w / 2 + i * w * 0.27, -h / 2, w * 0.12, h, 0, 'rgba(0,0,0,0.08)', { stroke: null });
  pessoa?.(c);
  if (sepia > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(190,150,90,${0.85 * sepia})`; c.fillRect(-w / 2, -h / 2, w, h); c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(90,70,40,${0.35 * sepia})`; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }
  if (riscado > 0) { const R = rng(9); c.save(); c.strokeStyle = '#0a0a10'; c.lineWidth = w * 0.03; c.lineCap = 'round'; const n = Math.floor(26 * riscado); c.beginPath(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = w * 0.18; c.moveTo(R() * w * 0.4 - w * 0.2, -h * 0.17 + (R() - 0.5) * h * 0.22); c.lineTo(Math.cos(a) * r, -h * 0.17 + Math.sin(a) * r * 0.8); } c.stroke(); c.restore(); }
  const g = c.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,25,10,0.55)'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  c.restore();
  if (ano) anotacao(c, [ano], -w * 0.18, h / 2 + 48, Math.min(70, w * 0.16), 1, { cor: '#2a2040', rot: -0.03 });
  c.restore();
}
// relatório datilografado (linhas sem texto legível), ano opcional no canto
export function relatorio(c, x, y, w, h, { rot = 0, seed = 1, ano = '', foto = null, carimbo = '' } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot);
  rrect(c, -w / 2, -h / 2, w, h, 2, '#ece2c4', { lw: 4 }); vgrad(c, -w / 2, -h / 2, w, h, [[0, 'rgba(255,255,255,0.15)'], [1, 'rgba(140,100,40,0.2)']]);
  const R = rng(seed); rrect(c, -w * 0.42, -h * 0.44, w * 0.5, h * 0.04, 2, 'rgba(30,26,20,0.75)', { stroke: null });
  for (let k = 0; k < 14; k++) { const ly = -h * 0.32 + k * h * 0.055; if (ly > h * 0.42) break; line(c, [[-w * 0.42, ly], [-w * 0.42 + w * (0.5 + R() * 0.34), ly]], 'rgba(40,34,26,0.5)', Math.max(3, h * 0.012)); }
  if (ano) textoT(c, ano, w * 0.32, -h * 0.42, { size: h * 0.06, cor: '#2a2418', peso: 700, fonte: '"DejaVu Sans Mono", monospace' });
  if (foto) { c.save(); c.translate(w * 0.22, -h * 0.12); foto(c); c.restore(); line(c, [[w * 0.16, -h * 0.3], [w * 0.16, -h * 0.2]], '#9aa0a8', 8); }
  if (carimbo) carimboTxt(c, carimbo, 0, h * 0.3, h * 0.08, -0.12);
  c.restore();
}
export function carimboTxt(c, txt, x, y, size, rot = -0.1, a = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= 0.85 * a;
  c.font = `900 ${size}px "DejaVu Sans", sans-serif`; const tw = c.measureText(txt).width;
  rrect(c, -tw / 2 - size * 0.4, -size * 0.75, tw + size * 0.8, size * 1.5, 6, null, { stroke: '#b81e22', lw: size * 0.12 });
  textoT(c, txt, 0, 2, { size, cor: '#b81e22', peso: 900, fonte: '"DejaVu Sans", sans-serif' });
  c.restore();
}
// planta arquitetônica antiga; sala17 0..1 revela/destaca a sala
export function planta(c, x, y, w, h, t = 0, { sala17 = 0, rot = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot);
  rrect(c, -w / 2, -h / 2, w, h, 4, '#2a5a8a', { lw: 5 }); vgrad(c, -w / 2, -h / 2, w, h, [[0, 'rgba(255,240,200,0.12)'], [1, 'rgba(0,0,40,0.3)']]);
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip();
  for (let gx = -w / 2; gx < w / 2; gx += 40) line(c, [[gx, -h / 2], [gx, h / 2]], 'rgba(220,235,255,0.08)', 2);
  for (let gy = -h / 2; gy < h / 2; gy += 40) line(c, [[-w / 2, gy], [w / 2, gy]], 'rgba(220,235,255,0.08)', 2);
  const s = Math.min(w, h) / 1000, L = (pts) => line(c, pts.map(([a, b]) => [a * s, b * s]), 'rgba(235,245,255,0.85)', 6 * s);
  L([[-420, -380], [420, -380], [420, 380], [-420, 380], [-420, -380]]);
  L([[-420, -80], [-60, -80]]); L([[60, -80], [420, -80]]); L([[-140, -380], [-140, -180]]); L([[-140, -120], [-140, -80]]); L([[160, -380], [160, -80]]);
  L([[-420, 160], [-200, 160]]); L([[-120, 160], [120, 160]]); L([[200, 160], [420, 160]]); L([[0, 160], [0, 380]]);
  for (const [a, b] of [[-280, -230], [10, -230], [290, -230], [-210, 270], [210, 270], [-260, 40], [260, 40]]) { c.save(); c.globalAlpha = 0.5; rrect(c, a * s - 30 * s, b * s - 6 * s, 60 * s, 12 * s, 2, 'rgba(235,245,255,0.8)', { stroke: null }); c.restore(); }
  if (sala17 > 0) {   // sala acrescentada depois: tracejado vermelho, destaque e o nome
    c.save(); c.globalAlpha = clamp(sala17 * 2); c.setLineDash([18 * s, 12 * s]); c.strokeStyle = '#ff6a5a'; c.lineWidth = 8 * s; c.strokeRect(220 * s, 180 * s, 180 * s, 180 * s); c.setLineDash([]);
    c.globalCompositeOperation = 'screen'; glow(c, 310 * s, 270 * s, 220 * s, '#ff5040', 0.35 * sala17 * (0.7 + 0.3 * Math.sin(t * 5))); c.globalCompositeOperation = 'source-over';
    textoT(c, 'SALA 17', 310 * s, 270 * s, { size: 44 * s, cor: '#ffd8d0', peso: 900, fonte: '"DejaVu Sans Mono", monospace' });
    c.strokeStyle = '#ff6a5a'; c.lineWidth = 7 * s; c.beginPath(); c.ellipse(310 * s, 270 * s, 150 * s * clamp(sala17 * 1.4), 130 * s * clamp(sala17 * 1.4), -0.1, 0, TAU * clamp(sala17 * 1.2 - 0.2)); c.stroke();
    c.restore();
  }
  c.restore();
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) circle(c, a * (w / 2 - 20), b * (h / 2 - 20), 8, '#c8c0a8', { lw: 2 });
  c.restore();
}
// contrato com a cláusula (destaque 0..1 passa o marca-texto)
export const CLAUSULA = ['Após o primeiro contato com a', 'Sala 17, o funcionário deverá', 'permanecer no museu até que', 'seu substituto seja localizado.'];
export function contrato(c, x, y, s = 1, { destaque = 0, rot = 0, foto = null } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  rrect(c, -400, -560, 800, 1120, 3, '#f4f0e4', { lw: 5 }); vgrad(c, -400, -560, 800, 1120, [[0, 'rgba(255,255,255,0.2)'], [1, 'rgba(150,120,60,0.15)']]);
  rrect(c, -200, -500, 400, 26, 4, 'rgba(30,30,40,0.8)', { stroke: null });
  const R = rng(31);
  for (let k = 0; k < 9; k++) line(c, [[-330, -420 + k * 34], [-330 + 400 + R() * 260, -420 + k * 34]], 'rgba(40,40,50,0.45)', 6);
  // cláusula
  const y0 = -60, lh = 62;
  CLAUSULA.forEach((l, i) => {
    const d = clamp(destaque * CLAUSULA.length - i); c.font = '700 44px "DejaVu Serif", serif';
    const tw = c.measureText(l).width;
    if (d > 0) { c.save(); c.globalAlpha = 0.85; rrect(c, -340, y0 + i * lh - 30, (tw + 24) * d, 58, 6, '#f8e040', { stroke: null }); c.restore(); }
    c.fillStyle = '#16141c'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(l, -330, y0 + i * lh + 2);
  });
  for (let k = 0; k < 5; k++) line(c, [[-330, 230 + k * 34], [-330 + 380 + R() * 280, 230 + k * 34]], 'rgba(40,40,50,0.45)', 6);
  line(c, [[-330, 470], [-60, 470]], 'rgba(40,40,50,0.6)', 3); line(c, [[100, 470], [330, 470]], 'rgba(40,40,50,0.6)', 3);
  c.save(); c.strokeStyle = '#1a2a6a'; c.lineWidth = 5; c.beginPath(); c.moveTo(-320, 456); for (let i = 0; i < 24; i++) c.lineTo(-320 + i * 10, 446 + Math.sin(i * 1.3) * 14); c.stroke(); c.restore();
  if (foto) foto(c);
  c.restore();
}

// ---------- vitrine com pertences ----------
export function relogioPulso(c, x, y, s = 1, h = 3, m = 33) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -22, -90, 44, 180, 10, '#4a2e1e', { lw: 4 }); relogio(c, 0, 0, 44, h, m, 0, { moldura: '#c8a84a', fundo: '#f2ead6' }); c.restore(); }
export function carteira(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rrect(c, -80, -54, 160, 108, 12, '#5a3420', { lw: 5 }); line(c, [[-80, -8], [80, -8]], 'rgba(0,0,0,0.3)', 4); for (let k = 0; k < 14; k++) circle(c, -70 + k * 10.7, -46, 2, 'rgba(255,230,190,0.4)', { stroke: null }); c.restore(); }
export function jaqueta(c, x, y, s = 1, cor = '#1e2a48') { c.save(); c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(-20, -150); cc.quadraticCurveTo(0, -190, 20, -150); }, null, { stroke: '#9aa0a8', lw: 6 }); shape(c, cc => { cc.moveTo(-120, -120); cc.lineTo(120, -120); cc.lineTo(150, 120); cc.lineTo(100, 130); cc.lineTo(90, 0); cc.lineTo(80, 160); cc.lineTo(-80, 160); cc.lineTo(-90, 0); cc.lineTo(-100, 130); cc.lineTo(-150, 120); cc.closePath(); }, cor, { lw: 5 }); line(c, [[0, -120], [0, 160]], 'rgba(0,0,0,0.3)', 4); rrect(c, 20, -80, 40, 50, 4, '#f2f2ee', { lw: 3 }); c.restore(); }
export function vitrine(c, x, y, w, h, t, itens, { escuro = 0, reflexo = 1 } = {}) {
  // y = base da vitrine (topo do móvel)
  rrect(c, x - w / 2 - 20, y, w + 40, 500, 6, mix('#4a2e1e', '#08060a', escuro), { lw: 6 });
  rrect(c, x - w / 2 - 20, y, w + 40, 30, 4, mix('#6a4a30', '#0a0808', escuro), { lw: 4 });
  rrect(c, x - w / 2, y - h, w, h, 4, mix('#2a3438', '#050708', escuro), { lw: 5 });
  c.save(); c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.clip();
  rrect(c, x - w / 2, y - 40, w, 40, 0, mix('#7a1a22', '#0a0406', escuro), { stroke: null });   // veludo
  itens?.(c);
  if (reflexo) { c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const px = x - w / 2 + ((t * 40 + i * w * 0.4) % (w * 1.4)) - w * 0.2; c.globalAlpha = 0.12 * reflexo; poly(c, [[px, y - h], [px + 60, y - h], [px - 140, y], [px - 200, y]], '#e8f4ff', { stroke: null }); } c.restore(); }
  c.restore();
  rrect(c, x - w / 2, y - h, w, h, 4, null, { stroke: 'rgba(200,220,230,0.6)', lw: 5 });
}

// ---------- vulto alto e ligeiramente deformado ----------
export function vulto(c, x, y, s = 1, t = 0, { aponta = 0, alpha = 1, cor = '#05060a', flip = 1, borrao = 1, olhos = 0, anda = 0, cabeca = 0.28 } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s); c.globalAlpha *= alpha;
  c.fillStyle = cor; c.strokeStyle = cor;
  if (borrao) { c.shadowColor = cor; c.shadowBlur = 30 * s; }
  const tw = Math.sin(t * 1.1) * 0.04, j = Math.sin(t * 7) > 0.92 ? 6 : 0;
  c.rotate(tw);
  // pernas finas e compridas
  c.lineCap = 'round'; c.lineWidth = 34; const pa = Math.sin(anda) * 70;
  c.beginPath(); c.moveTo(-26, -480); c.lineTo(-40 + pa * 0.4, -240); c.lineTo(-36 + pa, 0); c.stroke();
  c.beginPath(); c.moveTo(26, -480); c.lineTo(46 - pa * 0.4, -230); c.lineTo(52 - pa, 0); c.stroke();
  // tronco estreito e alongado
  c.beginPath(); c.moveTo(-70, -860); c.quadraticCurveTo(-90, -650, -50, -470); c.lineTo(50, -470); c.quadraticCurveTo(96, -660, 76, -870); c.closePath(); c.fill();
  // cabeça pequena e inclinada, pescoço longo
  c.lineWidth = 26; c.beginPath(); c.moveTo(0, -860); c.lineTo(10 + j, -930); c.stroke();
  c.save(); c.translate(18 + j, -990); c.rotate(cabeca); c.beginPath(); c.ellipse(0, 0, 50, 66, 0, 0, TAU); c.fill(); if (olhos > 0) { c.shadowBlur = 0; c.globalAlpha = olhos * alpha; c.fillStyle = '#e8f0ff'; c.beginPath(); c.arc(-16, -6, 5, 0, TAU); c.arc(18, -8, 5, 0, TAU); c.fill(); c.fillStyle = cor; c.globalAlpha = alpha; } c.restore();
  // braços longos demais; o direito pode apontar
  c.lineWidth = 24;
  c.beginPath(); c.moveTo(-64, -840); c.quadraticCurveTo(-110, -600, -96, -300); c.lineTo(-104, -230); c.stroke();
  const a = lerp(0.12, -0.62, easeInOut(aponta));   // ângulo do braço (0 = para baixo)
  const ex = 70 + Math.sin(-a) * -1, bx = 70 + Math.sin(a + 0.2) * 0 ;
  const cx1 = 70 + Math.sin(-a) * 280 * -1, cy1 = -830 + Math.cos(a) * 280;
  const comp = 600 + aponta * 140, mx = 70 - Math.sin(a) * comp, my = -830 + Math.cos(a) * comp;
  c.beginPath(); c.moveTo(70, -840); c.quadraticCurveTo(lerp(110, cx1, 0.5), lerp(-600, cy1, 0.5), mx, my); c.stroke();
  c.lineWidth = 10; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx - Math.sin(a) * 70, my + Math.cos(a) * 70); c.stroke();
  void ex; void bx;
  c.restore();
}

// ---------- portas, escada, recepção ----------
export function portaMetal(c, x, y, s = 1, t = 0, { treme = 0, escuro = 0, abre = 0 } = {}) {
  c.save(); c.translate(x + (treme ? Math.sin(t * 90) * 6 * treme : 0), y); c.scale(s, s);
  rrect(c, -260, -1020, 520, 1020, 6, mix('#3a3e42', '#060708', escuro), { lw: 6 });
  if (abre > 0) { rrect(c, -230, -990, 460, 990, 4, '#020304', { stroke: null }); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 0, -500, 420, '#a8d8c8', 0.25 * abre); c.restore(); }
  c.translate(-230, 0); c.scale(1 - abre * 0.85, 1); c.translate(230, 0);
  rrect(c, -230, -990, 460, 990, 4, mix('#5a6064', '#0a0b0c', escuro), { lw: 5 });
  for (const yy of [-940, -600, -260]) rrect(c, -200, yy, 400, 300, 6, null, { stroke: 'rgba(0,0,0,0.3)', lw: 5 });
  rrect(c, -90, -880, 180, 140, 6, '#0a0c10', { lw: 5 }); for (let k = 0; k < 4; k++) line(c, [[-90, -880 + k * 35], [90, -845 + k * 35]], 'rgba(200,220,230,0.15)', 3);
  rrect(c, 150, -540, 70, 24, 10, '#9aa0a8', { lw: 4 }); for (let k = 0; k < 14; k++) circle(c, -220 + (k % 2) * 440, -960 + Math.floor(k / 2) * 140, 6, 'rgba(0,0,0,0.4)', { stroke: null });
  c.restore();
}
export function escada(c, t, { escuro = 0 } = {}) {   // escada de concreto descendo para a esquerda-fundo
  vgrad(c, -1200, -600, 3600, 3000, [[0, mix('#2a2e2c', '#030405', escuro)], [1, mix('#141614', '#010101', escuro)]]);
  for (let k = 0; k < 14; k++) { const y = 2200 - k * 120, x0 = -400 + k * 40, w = 1900 - k * 80; rrect(c, x0, y, w, 40, 2, mix('#5a5e5a', '#050606', escuro + k * 0.04), { lw: 4 }); rrect(c, x0, y + 40, w, 80, 0, mix('#3a3e3c', '#030404', escuro + k * 0.04), { lw: 4 }); }
  line(c, [[-200, 900], [1500, 2100]], '#6a6e70', 14); for (let k = 0; k < 6; k++) line(c, [[-100 + k * 300, 970 + k * 212], [-100 + k * 300, 1170 + k * 212]], '#6a6e70', 8);
  fluorescente(c, 540, 300, piscaF(t, 3, 1.5) * (1 - escuro), 420);
}
export function balcao(c, x, y, w = 900, { escuro = 0 } = {}) {
  rrect(c, x - w / 2, y - 420, w, 420, 8, mix('#6a4a32', '#0a0806', escuro), { lw: 6 });
  rrect(c, x - w / 2 - 30, y - 450, w + 60, 40, 8, mix('#8a6a4a', '#0a0806', escuro), { lw: 5 });
  for (let k = 0; k < 5; k++) rrect(c, x - w / 2 + 30 + k * (w - 60) / 5, y - 380, (w - 60) / 5 - 20, 320, 6, null, { stroke: 'rgba(0,0,0,0.25)', lw: 4 });
}
export function mochila(c, x, y, s = 1, cor = '#3a4a3a') {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-20, -150); cc.quadraticCurveTo(0, -200, 20, -150); }, null, { stroke: '#2a2a2a', lw: 10 });
  rrect(c, -90, -160, 180, 240, 40, cor, { lw: 5 }); rrect(c, -64, -10, 128, 80, 18, mix(cor, '#000', 0.2), { lw: 4 }); line(c, [[-50, -120], [50, -120]], 'rgba(0,0,0,0.3)', 4);
  c.restore();
}
// recepção / entrada principal (vista da câmera)
export function recepcaoFundo(c, t, { noite = 0.85 } = {}) {
  galeriaFundo(c, t, 'saguao', { noite });
  // portas de vidro da entrada
  rrect(c, 380, 520, 520, 1180, 6, '#1a1612', { lw: 6 }); for (const k of [0, 1]) { rrect(c, 400 + k * 250, 540, 230, 1150, 4, '#0c1420', { lw: 4 }); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.15; poly(c, [[420 + k * 250, 560], [480 + k * 250, 560], [440 + k * 250, 1680], [420 + k * 250, 1680]], '#c8d8f0', { stroke: null }); c.restore(); }
  chaoMarmore(c, t, { noite });
}

// ---------- imagem de fita antiga (VHS): cores desbotadas, ruído, faixa de tracking ----------
const _vhsPool = [];
function vhsOff(c) { const W0 = c.canvas.width, H0 = c.canvas.height; let o = _vhsPool.find(p => p.width === W0 && p.height === H0); if (!o) { o = document.createElement('canvas'); o.width = W0; o.height = H0; _vhsPool.push(o); } return o; }
export function vhs(c, x, y, w, h, t, fn, { glitch = 0, tracking = 0.4, osd = '', ruido = 0.12, pausa = 0 } = {}) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#0a0a0c'; c.fillRect(x, y, w, h);
  const o = vhsOff(c), x2 = o.getContext('2d'); x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, o.width, o.height); x2.setTransform(c.getTransform()); fn(x2);
  const R = rng(Math.floor(t * (pausa ? 6 : 24)));
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'saturate(0.7) sepia(0.3) contrast(0.95) brightness(0.95) blur(1.2px)';
  const dx = (glitch > 0 ? (R() - 0.5) * 60 * glitch : 0) * (c.getTransform().a);
  c.drawImage(o, dx, 0); c.filter = 'none';
  // aberração cromática
  c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.18; c.filter = 'saturate(0) brightness(0.8)'; c.drawImage(o, dx + 6 * c.getTransform().a, 0); c.restore();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(225,215,240,0.9)'; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'source-over';
  for (let k = 0; k < h; k += 5) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, y + k, w, 2); }
  c.fillStyle = `rgba(255,255,255,${ruido})`; for (let i = 0; i < w * h / 700; i++) c.fillRect(x + R() * w, y + R() * h, 2 + R() * 3, 1.5);
  // faixa de tracking que desce
  const ty = y + ((t * 0.18) % 1.2) * h - h * 0.1, th = h * 0.05;
  if (tracking > 0) { c.fillStyle = `rgba(230,230,240,${0.2 * tracking})`; c.fillRect(x, ty, w, th); for (let i = 0; i < 30; i++) c.fillRect(x + R() * w, ty + R() * th, 20 + R() * 80, 2); }
  if (pausa) { const py = y + h * (0.7 + 0.04 * Math.sin(t * 3)); c.fillStyle = 'rgba(230,230,240,0.35)'; c.fillRect(x, py, w, h * 0.02); }
  if (glitch > 0) for (let i = 0; i < 10 * glitch; i++) { const gy = y + R() * h, gh = 6 + R() * 40; c.fillStyle = R() > 0.5 ? `rgba(255,60,120,${0.3 * glitch})` : `rgba(60,255,220,${0.3 * glitch})`; c.fillRect(x, gy, w, gh); }
  const g = c.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.35, x + w / 2, y + h / 2, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (osd) textoT(c, osd, x + w - w * 0.06, y + h - h * 0.07, { size: Math.min(w, h) * 0.075, cor: '#f2f2f2', peso: 900, alinhar: 'right', fonte: '"DejaVu Sans Mono", monospace', contorno: 'rgba(0,0,0,0.6)', lw: 4 });
  c.restore();
}
