// Elenco original de "Por que olhamos para cima quando tentamos lembrar?"
// RAFA (protagonista, ~20 anos): cabelo castanho-escuro com topete, camiseta azul, calça escura, tênis branco, olhos grandes.
import { TAU, clamp, lerp, mix } from '../motor/base.js';
import { OUT, shape, circle, ellipse, poly, line, rrect, glow, limb, star5 } from '../motor/desenho.js';
import { Personagem, ARM } from '../motor/personagem.js';

// Personagem com olhos grandes (esclera + íris + pupila que se move), pálpebras e sobrancelhas independentes.
export class Cartoon extends Personagem {
  reset() {
    super.reset();
    Object.assign(this, { sob: [0, 0], sobA: [0, 0], palp: 0, aperta: 0, pupila: 1, blush: 0.22, rostoX: 0, rostoY: 0, frente: [false, false], olhoTam: 1, veia: 0, sorrisoW: 1, tremeSorriso: 0, vermelho: 0, mareja: 0, opaco: 0 });
    return this;
  }
  // cinemática inversa do braço: leva a mão até (x, y) em coordenadas locais do corpo (pés em 0,0; cabeça em 0,-300)
  ik(side, tx, ty, dentro = false) {
    const S = [side * (this.d.ombro ?? 46), -212 + (this.d.ombroY ?? 0)];
    const X = (tx - S[0]) * side, Y = ty - S[1];
    const U = ARM.up, Lw = ARM.low, d = clamp(Math.hypot(X, Y), 6, U + Lw - 1.5);
    const phi = Math.atan2(X, Y);
    const al = Math.acos(clamp((U * U + d * d - Lw * Lw) / (2 * U * d), -1, 1));
    const op = [phi + al, phi - al].sort((p, q) => Math.sin(q) - Math.sin(p));
    const a = dentro ? op[1] : op[0];
    const Ex = Math.sin(a) * U, Ey = Math.cos(a) * U, Tx = Math.sin(phi) * d, Ty = Math.cos(phi) * d;
    const a2 = Math.atan2(Tx - Ex, Ty - Ey);
    const o = { a, b: a - a2 };
    if (side < 0) this.bracoE = o; else this.bracoD = o;
    return this;
  }
  // posição de um olho no mundo (para a câmera mergulhar nele)
  olhoMundo(side = 1) { return this.toWorld(side * 28 + this.rostoX, -300 - 8 + this.headY + this.rostoY); }
  rosto(c, t) {
    const d = this.d, [lx, ly] = this.olhar, e = this.exp, k = this.olhoTam;
    const fx = lx * 7 + this.rostoX, fy = ly * 6 + this.rostoY;
    if (this.blush > 0) { c.save(); c.globalAlpha *= this.blush; c.fillStyle = '#ff8f9a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 46 + fx * 0.7, 22 + fy, 14, 8, 0, 0, TAU); c.fill(); } c.restore(); }
    for (const s of [-1, 1]) {
      const i = s < 0 ? 0 : 1, x = s * 28 + fx, y = -8 + fy, rx = 21 * k, ry = 25 * k;
      if (this.piscar > 0.5 || e === 'fechado') { shape(c, c => { c.moveTo(x - 17, y + 2); c.quadraticCurveTo(x, y + 12, x + 17, y + 2); }, null, { lw: 5 }); continue; }
      if (e === 'feliz') { shape(c, c => { c.moveTo(x - 16, y + 6); c.quadraticCurveTo(x, y - 14, x + 16, y + 6); }, null, { lw: 6 }); continue; }
      ellipse(c, x, y, rx, ry, '#ffffff', { lw: 4.5 });
      c.save(); c.beginPath(); c.ellipse(x, y, rx - 2, ry - 2, 0, 0, TAU); c.clip();
      const px = x + lx * 11 * k, py = y + ly * 13 * k, ir = 12.5 * k;
      circle(c, px, py, ir, d.olhos || '#6a4428', { stroke: null });
      circle(c, px, py, 6.5 * k * this.pupila, '#140c10', { stroke: null });
      if (this.opaco < 1) circle(c, px + 4 * k, py - 5 * k, 3.6 * k, '#ffffff', { stroke: null, alpha: 1 - this.opaco });
      const pal = clamp(this.palp), ap = clamp(this.aperta);
      c.fillStyle = d.pele;
      const yTop = y - ry + 2 * ry * pal * 0.92, yBot = y + ry - 2 * ry * ap * 0.42;
      if (pal > 0.01) c.fillRect(x - rx - 3, y - ry - 3, 2 * rx + 6, yTop - (y - ry - 3));
      if (ap > 0.01) c.fillRect(x - rx - 3, yBot, 2 * rx + 6, y + ry + 3 - yBot);
      c.restore();
      const hw = yy => rx * Math.sqrt(Math.max(0, 1 - ((yy - y) / ry) ** 2));
      if (pal > 0.01) line(c, [[x - hw(yTop) - 1, yTop], [x + hw(yTop) + 1, yTop]], OUT, 5);
      if (ap > 0.01) line(c, [[x - hw(yBot), yBot], [x + hw(yBot), yBot]], OUT, 4);
    }
    if (this.mareja > 0) { c.save(); c.globalAlpha *= this.mareja; for (const s of [-1, 1]) { const x = s * 28 + fx, y = -8 + fy, rx = 21 * k, ry = 25 * k; shape(c, cc => cc.ellipse(x, y + ry * 0.55, rx * 0.85, ry * 0.32, 0, 0.1, Math.PI - 0.1), 'rgba(150,200,255,0.55)', { stroke: null }); circle(c, x - 7 * k, y + 8 * k, 4 * k, '#ffffff', { stroke: null }); line(c, [[x - rx * 0.7, y + ry * 0.82], [x + rx * 0.7, y + ry * 0.82]], 'rgba(120,180,240,0.9)', 3); } c.restore(); }
    // sobrancelhas
    const sb = d.sobrancelha || OUT;
    for (const s of [-1, 1]) {
      const i = s < 0 ? 0 : 1, x = s * 28 + fx;
      let a = 0, dy = 0;
      if (e === 'raiva') a = s * 0.4;
      if (e === 'preocupado' || e === 'medo') { a = -s * 0.35; dy = -6; }
      if (e === 'choque') dy = -12;
      c.save(); c.translate(x, -42 * k + fy + dy + this.sob[i]); c.rotate(a + this.sobA[i]); line(c, [[-14, 0], [14, 0]], sb, d.sobrancelhaW || 8); c.restore();
    }
    // nariz
    shape(c, c => { c.moveTo(fx * 1.15 - 6, 16 + fy); c.quadraticCurveTo(fx * 1.15, 22 + fy, fx * 1.15 + 6, 16 + fy); }, null, { lw: 4 });
    // boca
    const m = this.boca, mx = fx * 0.9, my = 36 + fy * 0.8;
    if (m === 'sorriso') shape(c, c => { c.moveTo(mx - 17, my - 2); c.quadraticCurveTo(mx, my + 15, mx + 17, my - 2); }, null, { lw: 5 });
    else if (m === 'reta') line(c, [[mx - 10, my + 2], [mx + 10, my + 2]], OUT, 5);
    else if (m === 'lado') shape(c, c => { c.moveTo(mx + 2, my + 4); c.quadraticCurveTo(mx + 12, my + 1, mx + 20, my - 4); }, null, { lw: 5 });
    else if (m === 'torto') line(c, [[mx - 18, my + 4], [mx - 8, my + 7], [mx + 2, my + 2], [mx + 12, my + 5], [mx + 18, my - 2]], OUT, 5);
    else if (m === 'tremendo') line(c, [[mx - 16, my + 4], [mx - 8, my], [mx, my + 4], [mx + 8, my], [mx + 16, my + 4]], OUT, 4);
    else if (m === 'triste') shape(c, c => { c.moveTo(mx - 14, my + 8); c.quadraticCurveTo(mx, my - 4, mx + 14, my + 8); }, null, { lw: 5 });
    else if (m === 'forcado') { const w = 30 * (this.sorrisoW || 1), tr = this.tremeSorriso ? Math.sin(t * 40) * 2 : 0;
      shape(c, c => { c.moveTo(mx - w, my - 6 + tr); c.quadraticCurveTo(mx, my + 34, mx + w, my - 6 - tr); c.quadraticCurveTo(mx, my + 4, mx - w, my - 6 + tr); c.closePath(); }, '#ffffff', { lw: 5 });
      line(c, [[mx - w + 6, my + 1], [mx + w - 6, my + 1]], OUT, 3); for (let k = -2; k <= 2; k++) line(c, [[mx + k * w / 3.2, my - 2], [mx + k * w / 3.2, my + 14 - Math.abs(k) * 3]], OUT, 2.5);
      for (const s of [-1, 1]) line(c, [[mx + s * (w + 2), my - 10], [mx + s * (w + 8), my - 16]], OUT, 3); }
    else if (m === 'bico') { ellipse(c, mx - 2, my + 3, 6, 5, '#b3262f', { lw: 4 }); }
    else {
      const big = { aberta: [15, 16], o: [8, 10], grito: [20, 24], meia: [12, 7] }[m] || [12, 12];
      ellipse(c, mx, my + 6, big[0], big[1], '#8e1f2a', { lw: 5 });
      c.save(); c.beginPath(); c.ellipse(mx, my + 6, big[0] - 2, big[1] - 2, 0, 0, TAU); c.clip();
      c.fillStyle = '#ff7a86'; c.beginPath(); c.ellipse(mx, my + 6 + big[1] * 0.8, big[0] * 0.8, big[1] * 0.55, 0, 0, TAU); c.fill();
      c.restore();
    }
    if (this.veia > 0) { c.save(); c.globalAlpha *= this.veia; c.translate(70, -40); const k = 0.8 + 0.12 * Math.sin(t * 18); c.scale(k, k); for (let q = 0; q < 4; q++) { const ax = (q % 2 ? 1 : -1) * 14, ay = (q < 2 ? 1 : -1) * 14, d = Math.atan2(-ay, -ax); shape(c, cc => cc.arc(ax, ay, 11, d - 0.9, d + 0.9), null, { stroke: '#d8202a', lw: 6 }); } c.restore(); }
    if (this.suor > 0) { c.save(); c.globalAlpha *= this.suor; shape(c, c => { c.moveTo(64, -46); c.quadraticCurveTo(78, -20, 64, -14); c.quadraticCurveTo(52, -20, 64, -46); }, '#8fd8ff', { lw: 4 }); c.restore(); }
  }
}

// ---------- cabelos ----------
const CAB_RAFA = '#3b2417';
function topete(c) {
  shape(c, c => { c.moveTo(-78, 8); c.quadraticCurveTo(-94, -78, -32, -98); c.quadraticCurveTo(38, -116, 78, -62); c.quadraticCurveTo(92, -30, 78, 8); c.quadraticCurveTo(72, -34, 48, -46); c.quadraticCurveTo(22, -30, -2, -54); c.quadraticCurveTo(-26, -34, -52, -44); c.quadraticCurveTo(-70, -26, -78, 8); c.closePath(); }, CAB_RAFA);
  shape(c, c => { c.moveTo(-40, -92); c.quadraticCurveTo(0, -150, 76, -118); c.quadraticCurveTo(46, -110, 40, -84); c.closePath(); }, CAB_RAFA, { lw: 5 });
  ellipse(c, -20, -80, 22, 6, 'rgba(255,255,255,0.18)', { stroke: null }, -0.3);
}
function cacheado(cor) { return (c) => { for (let i = 0; i < 11; i++) { const a = Math.PI * (1.0 + i * 0.1); circle(c, Math.cos(a) * 78, -6 + Math.sin(a) * 78, 25, cor, { lw: 4 }); } for (const [x, y] of [[-34, -64], [0, -76], [34, -64]]) circle(c, x, y, 24, cor, { lw: 4 }); }; }
function rabo(cor) {
  return {
    tras: (c, p, t) => { c.save(); c.translate(0, -360); c.rotate(Math.sin(t * 3) * 0.12); shape(c, c => { c.moveTo(-26, -40); c.quadraticCurveTo(-60, 40, -14, 110); c.quadraticCurveTo(14, 60, 26, -40); c.closePath(); }, cor); c.restore(); },
    frente: (c) => { shape(c, c => { c.moveTo(-80, 6); c.quadraticCurveTo(-90, -92, 0, -96); c.quadraticCurveTo(90, -92, 80, 6); c.quadraticCurveTo(54, -56, 4, -58); c.quadraticCurveTo(-46, -50, -80, 6); c.closePath(); }, cor); circle(c, 0, -94, 14, '#e8504a', { lw: 4 }); },
  };
}
function grisalho(c) {
  shape(c, c => { c.moveTo(-80, 10); c.quadraticCurveTo(-84, -40, -60, -56); c.quadraticCurveTo(-56, -20, -66, 12); c.closePath(); }, '#c8c8cc');
  shape(c, c => { c.moveTo(80, 10); c.quadraticCurveTo(84, -40, 60, -56); c.quadraticCurveTo(56, -20, 66, 12); c.closePath(); }, '#c8c8cc');
  ellipse(c, -18, -56, 22, 9, '#ffffff', { stroke: null, alpha: 0.3 });
}
function tigela(cor) { return (c) => shape(c, c => { c.moveTo(-82, -4); c.quadraticCurveTo(-86, -100, 0, -100); c.quadraticCurveTo(86, -100, 82, -4); c.lineTo(60, -28); c.lineTo(-60, -28); c.closePath(); }, cor); }

export function base({ pele, roupa, perna, sapato, olhos = '#6a4428', sob = '#2a1a10', barra = -126, largura = 56, curta = true, cabeloFrente, cabeloTras, extra, extraFrente }) {
  const sombra = mix(roupa, '#000000', 0.25);
  return new Cartoon({ pele, olhos, sobrancelha: sob, sobrancelhaW: 9, roupa, roupaSombra: sombra, manga: curta ? pele : roupa, mangaCurta: curta, semPunho: true, semFaixa: true, barra, larguraBarra: largura, perna, sapato, cabeloFrente, cabeloTras, extraTras: extra, extraFrente });
}

// RAFA — protagonista (design fixo em todas as cenas)
export const rafa = () => base({ pele: '#f0c39c', roupa: '#2f7fe0', perna: '#2a2f45', sapato: '#f7f7f2', olhos: '#7a4a24', sob: CAB_RAFA, cabeloFrente: topete,
  extra: (c) => { shape(c, c => { c.moveTo(-26, -236); c.quadraticCurveTo(0, -214, 26, -236); }, null, { stroke: '#1d5cb0', lw: 6 }); } });
// DAVI — amigo: cabelo cacheado, camiseta verde
export const davi = () => base({ pele: '#a8714a', roupa: '#35a868', perna: '#3a4a7a', sapato: '#e84a3a', olhos: '#3a2214', sob: '#1a1210', cabeloFrente: cacheado('#1e1410') });
// BIA — rabo de cavalo ruivo, blusa amarela
export const bia = () => { const r = rabo('#b4542a'); return base({ pele: '#f3d0b0', roupa: '#f4c430', perna: '#5a6a9a', sapato: '#f7f7f2', olhos: '#4a7a3a', sob: '#8a3a1a', barra: -96, largura: 80, cabeloFrente: r.frente, cabeloTras: r.tras }); };
// SEU JORGE — grisalho, bigode, óculos, cardigã laranja
export const jorge = () => base({ pele: '#d9a27c', roupa: '#e0773a', perna: '#5a4a3a', sapato: '#4a3020', olhos: '#4a3020', sob: '#9a9aa0', curta: false, cabeloFrente: grisalho,
  extraFrente: null });
// LÉO — cabelo tigela loiro, moletom roxo
export const leo = () => base({ pele: '#e6b48c', roupa: '#8a5cc7', perna: '#3a3a44', sapato: '#f2c230', olhos: '#3a5a9a', sob: '#b8902a', curta: false, cabeloFrente: tigela('#e8c25a') });

// bigode e óculos do Seu Jorge (desenhados por cima do rosto)
export function acessoriosJorge(P) {
  const rosto = P.rosto.bind(P);
  P.rosto = (c, t) => {
    rosto(c, t);
    const fx = P.olhar[0] * 7, fy = P.olhar[1] * 6;
    shape(c, c => { c.moveTo(fx - 26, 34 + fy); c.quadraticCurveTo(fx - 14, 18 + fy, fx, 28 + fy); c.quadraticCurveTo(fx + 14, 18 + fy, fx + 26, 34 + fy); c.quadraticCurveTo(fx, 30 + fy, fx - 26, 34 + fy); c.closePath(); }, '#b8b8bc', { lw: 4 });
    for (const s of [-1, 1]) circle(c, s * 28 + fx, -8 + fy, 28, null, { stroke: '#3a2a20', lw: 5 });
    line(c, [[fx - 2, -10 + fy], [fx + 2, -10 + fy]], '#3a2a20', 5);
  };
  return P;
}

// ---------- objetos ----------
export const copo = (pele) => (c, s, t) => {
  c.save(); c.translate(s * 4, -6);
  shape(c, c => { c.moveTo(-22, -74); c.lineTo(22, -74); c.lineTo(16, 10); c.lineTo(-16, 10); c.closePath(); }, 'rgba(210,240,255,0.65)', { lw: 4 });
  c.save(); c.beginPath(); c.moveTo(-21, -74); c.lineTo(21, -74); c.lineTo(15, 9); c.lineTo(-15, 9); c.closePath(); c.clip();
  c.fillStyle = '#ff9a3a'; c.beginPath(); c.moveTo(-30, -36 + Math.sin(t * 6) * 3); c.quadraticCurveTo(0, -36 - Math.sin(t * 6) * 4, 30, -36 + Math.sin(t * 6 + 1) * 3); c.lineTo(30, 20); c.lineTo(-30, 20); c.closePath(); c.fill();
  for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; circle(c, -8 + i * 8, 4 - u * 40, 3, 'rgba(255,255,255,0.7)', { stroke: null }); }
  c.restore();
  line(c, [[-12, -66], [-9, -10]], '#ffffff', 4, 0.6);
  c.restore();
  circle(c, s * -8, 2, 11, pele, { lw: 4 });
};
export const papel = (rot = 0) => (c) => { c.save(); c.rotate(rot); rrect(c, -34, -88, 68, 88, 4, '#fff8e6', { lw: 4 }); for (let i = 0; i < 5; i++) line(c, [[-24, -74 + i * 14], [i === 4 ? 0 : 24, -74 + i * 14]], '#9aa0b8', 3); c.restore(); };
export const pasta = (aberta = 0) => (c) => { c.save(); rrect(c, -46, -70, 92, 66, 6, '#f2b84a', { lw: 4 }); if (aberta < 0.5) rrect(c, -46, -78, 40, 14, 4, '#f2b84a', { lw: 4 }); c.restore(); };

// ================== "Coçar a cabeça" ==================
// CAIO — protagonista: cabelo castanho-escuro bagunçado, camiseta azul, calça preta, tênis branco
const CAB_CAIO = '#3a2416';
export function bagunca(c, p, t) {
  const v = p.vento || 0, w = Math.sin(t * 9) * 4 * v;
  shape(c, c => { c.moveTo(-80, 6); c.lineTo(-94, -40); c.lineTo(-76, -48); c.lineTo(-90, -86); c.lineTo(-48, -78); c.lineTo(-44 + w, -122); c.lineTo(-10, -92); c.lineTo(14 - w, -132); c.lineTo(30, -92); c.lineTo(72 + w, -112); c.lineTo(62, -66); c.lineTo(96, -54); c.lineTo(80, 6); c.lineTo(60, -36); c.lineTo(34, -50); c.lineTo(8, -34); c.lineTo(-18, -52); c.lineTo(-46, -32); c.lineTo(-62, -40); c.closePath(); }, CAB_CAIO);
  ellipse(c, -26, -84, 18, 5, 'rgba(255,255,255,0.16)', { stroke: null }, -0.4);
}
export const caio = () => base({ pele: '#eebd96', roupa: '#2c78dc', perna: '#1e1e24', sapato: '#f7f7f2', olhos: '#6a3e1e', sob: CAB_CAIO, cabeloFrente: bagunca,
  extra: (c) => { shape(c, c => { c.moveTo(-26, -236); c.quadraticCurveTo(0, -214, 26, -236); }, null, { stroke: '#1b56a8', lw: 6 }); } });
// BETO — barba cheia, camisa xadrez vermelha
export const beto = () => { const P = base({ pele: '#d39a72', roupa: '#c8443a', perna: '#3a3a44', sapato: '#3a2a20', olhos: '#3a2214', sob: '#2a1a10', curta: false, cabeloFrente: (c) => shape(c, c => { c.moveTo(-78, -6); c.quadraticCurveTo(-80, -92, 0, -94); c.quadraticCurveTo(80, -92, 78, -6); c.quadraticCurveTo(50, -58, 0, -56); c.quadraticCurveTo(-50, -58, -78, -6); c.closePath(); }, '#2a1a10'),
  extra: (c) => { for (let i = -1; i <= 1; i++) line(c, [[i * 30, -236], [i * 30, -130]], '#9a2a24', 5); line(c, [[-50, -190], [50, -190]], '#9a2a24', 5); } });
  const r = P.rosto.bind(P); P.rosto = (c, t) => { r(c, t); const fx = P.olhar[0] * 7, fy = P.olhar[1] * 6; shape(c, c => { c.moveTo(-70, 0); c.quadraticCurveTo(-66, 92, 0, 100); c.quadraticCurveTo(66, 92, 70, 0); c.quadraticCurveTo(50, 30, 34, 26); c.quadraticCurveTo(fx, 60 + fy, -34, 26); c.quadraticCurveTo(-50, 30, -70, 0); c.closePath(); }, '#2a1a10', { lw: 4 }); shape(c, c => { c.moveTo(fx - 14, 44 + fy); c.quadraticCurveTo(fx, 52 + fy, fx + 14, 44 + fy); }, null, { stroke: '#f0a0a0', lw: 4 }); }; return P; };
// ANA — coque cacheado, blusa verde-água
export const ana = () => base({ pele: '#8d5a3c', roupa: '#2fb5a5', perna: '#3a4a7a', sapato: '#f7f7f2', olhos: '#2a1610', sob: '#1a0e08', cabeloFrente: (c) => { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.11); circle(c, Math.cos(a) * 76, -4 + Math.sin(a) * 76, 22, '#1e120c', { lw: 4 }); } for (const [x, y] of [[-20, -110], [10, -122], [30, -104]]) circle(c, x, y, 22, '#1e120c', { lw: 4 }); } });
// DONA LU — coque grisalho, óculos, cardigã roxo
export const lu = () => { const P = base({ pele: '#f0cfb2', roupa: '#8a5cc7', perna: '#4a4050', sapato: '#5a3a2a', olhos: '#4a6a8a', sob: '#a8a8b0', curta: false, cabeloFrente: (c) => { shape(c, c => { c.moveTo(-78, 0); c.quadraticCurveTo(-88, -90, 0, -92); c.quadraticCurveTo(88, -90, 78, 0); c.quadraticCurveTo(60, -50, 0, -56); c.quadraticCurveTo(-60, -50, -78, 0); c.closePath(); }, '#cfcfd6'); circle(c, 0, -104, 28, '#cfcfd6'); } });
  const r = P.rosto.bind(P); P.rosto = (c, t) => { r(c, t); const fx = P.olhar[0] * 7, fy = P.olhar[1] * 6; for (const s of [-1, 1]) circle(c, s * 28 + fx, -8 + fy, 29, null, { stroke: '#a83a5a', lw: 5 }); line(c, [[fx - 2, -10 + fy], [fx + 2, -10 + fy]], '#a83a5a', 5); }; return P; };

// dedos que coçam (desenhados na mão): ang = direção para onde os dedos apontam
export const dedos = (pele, ang = Math.PI * 0.75, mexe = 1, vel = 22) => (c, s, t) => {
  for (let k = 0; k < 4; k++) {
    const a = ang + (k - 1.5) * 0.32, w = Math.sin(t * vel + k * 1.4) * 5 * mexe;
    c.save(); c.rotate(s > 0 ? a : Math.PI - a); ellipse(c, 0, 18 + w, 6.5, 11, pele, { lw: 3.5 }); c.restore();
  }
  circle(c, 0, 0, 15, pele, { lw: 4 });
};
// dedos batucando na mesa
export const batuca = (pele) => (c, s, t) => {
  for (let k = 0; k < 4; k++) { const up = Math.max(0, Math.sin(t * 14 - k * 0.9)) * 10; ellipse(c, -15 + k * 10 * s, 12 - up, 5.5, 10, pele, { lw: 3 }); }
  circle(c, 0, 0, 15, pele, { lw: 4 });
};
export const lapis = () => (c, s) => { c.save(); c.rotate(0.5 * s); rrect(c, -4, -46, 8, 44, 2, '#f4c430', { lw: 3 }); shape(c, c => { c.moveTo(-4, -2); c.lineTo(4, -2); c.lineTo(0, 10); c.closePath(); }, '#f2d7b0', { lw: 2.5 }); rrect(c, -4, -52, 8, 8, 2, '#e2575c', { lw: 2.5 }); c.restore(); };

// ================== "Pensar demais antes de dormir" ==================
// GUI — protagonista (~22 anos): cabelo castanho-escuro bagunçado, camiseta azul-escura, calça de pijama cinza, chinelo
export const gui = () => base({ pele: '#eab894', roupa: '#1f3a6e', perna: '#9aa0aa', sapato: '#5a7ab0', olhos: '#5a3a1e', sob: '#3a2416', cabeloFrente: bagunca,
  extra: (c) => { shape(c, c => { c.moveTo(-26, -236); c.quadraticCurveTo(0, -214, 26, -236); }, null, { stroke: '#142a52', lw: 6 }); } });

// ================== "Café com leite" (2D) ==================
function cabeloMenino(cor) { return (c, p, t) => { const w = Math.sin(t * 10) * 3 * (p.vento || 0); shape(c, c => { c.moveTo(-80, 4); c.quadraticCurveTo(-92, -70, -52, -90); c.lineTo(-40 + w, -108); c.lineTo(-18, -94); c.lineTo(4 - w, -112); c.lineTo(20, -94); c.lineTo(48 + w, -104); c.lineTo(54, -84); c.quadraticCurveTo(92, -66, 80, 4); c.quadraticCurveTo(66, -44, 36, -48); c.lineTo(14, -34); c.lineTo(-6, -50); c.lineTo(-30, -36); c.quadraticCurveTo(-60, -48, -80, 4); c.closePath(); }, cor); ellipse(c, -30, -76, 16, 5, 'rgba(255,255,255,0.18)', { stroke: null }, -0.4); }; }
const bermuda = (cor) => (c) => { rrect(c, -62, -134, 124, 50, 12, cor, { lw: 5 }); line(c, [[0, -126], [0, -90]], mix(cor, '#000000', 0.3), 4); };
function menino({ pele, roupa, bermudaCor, chinelo = '#2c78dc', cabelo, extra = null, s = 0.75, olhos = '#3a2214' }) {
  const P = base({ pele, roupa, perna: pele, sapato: chinelo, olhos, sob: '#1a1210', barra: -116, largura: 62, cabeloFrente: cabelo, extra: (c, p, t) => { bermuda(bermudaCor)(c); extra?.(c, p, t); } });
  P.s = s; const r = P.reset.bind(P); P.reset = () => { r(); P.s = s; return P; }; return P;
}
// JUNINHO — protagonista (~10 anos): cabelo escuro, camiseta vermelha simples, bermuda jeans, chinelo azul
export const juninho = () => menino({ pele: '#e0a878', roupa: '#e2473a', bermudaCor: '#3a6ab0', chinelo: '#2c78dc', cabelo: cabeloMenino('#1e140e') });
// MARCÃO — o dono da bola: maior, boné virado, camiseta verde
export const marcao = () => menino({ s: 0.84, pele: '#c8906a', roupa: '#2aa060', bermudaCor: '#2a2a30', chinelo: '#f2f2ea', olhos: '#2a1610', cabelo: (c) => { shape(c, c => { c.moveTo(-82, -20); c.quadraticCurveTo(-84, -100, 0, -104); c.quadraticCurveTo(84, -100, 82, -20); c.closePath(); }, '#e2473a'); rrect(c, -120, -40, 70, 20, 10, '#b8302a', { lw: 4 }); } });
// TIAGO — cacheado, camiseta amarela de gola verde
export const tiago = () => menino({ s: 0.76, pele: '#8a5a3c', roupa: '#f4d03a', bermudaCor: '#2a5ab0', chinelo: '#f4c430', olhos: '#1a0e08', cabelo: cacheado('#1a0e08'), extra: (c) => shape(c, c => { c.moveTo(-26, -236); c.quadraticCurveTo(0, -214, 26, -236); }, null, { stroke: '#2aa060', lw: 8 }) });
// LUCAS — loiro tigela, camiseta azul-clara
export const lucasK = () => menino({ s: 0.72, pele: '#f2cdb0', roupa: '#5ab0e8', bermudaCor: '#e2a040', chinelo: '#e2473a', olhos: '#3a6a9a', cabelo: tigela('#e8c25a') });
// BRUNO — cabelo arrepiado, camiseta laranja
export const bruno = () => menino({ s: 0.74, pele: '#d8a07a', roupa: '#f07a2a', bermudaCor: '#5a5a62', chinelo: '#35a868', cabelo: cabeloMenino('#2a1a10') });
// MÃE — coque, avental, chinelo na mão
export const mae = () => base({ pele: '#d8a07a', roupa: '#8a5ab0', perna: '#3a4a6a', sapato: '#5a3a2a', olhos: '#2a1610', sob: '#2a1610', curta: true,
  cabeloFrente: (c) => { shape(c, c => { c.moveTo(-80, 6); c.quadraticCurveTo(-90, -92, 0, -94); c.quadraticCurveTo(90, -92, 80, 6); c.quadraticCurveTo(60, -50, 0, -56); c.quadraticCurveTo(-60, -50, -80, 6); c.closePath(); }, '#2a1a10'); circle(c, 0, -106, 30, '#2a1a10'); },
  extra: (c) => { rrect(c, -56, -200, 112, 150, 14, '#f6f2ea', { lw: 5 }); rrect(c, -30, -150, 60, 34, 6, '#f6f2ea', { lw: 4 }); } });
export const chinelo = (cor = '#2c78dc') => (c, s, t) => { c.save(); c.rotate(-0.4 * s); rrect(c, -18, -78, 36, 80, 16, cor, { lw: 4 }); line(c, [[-10, -58], [0, -46], [10, -58]], '#f6f2ea', 5); c.restore(); };
export const bolaMao = (c) => { circle(c, 0, -30, 30, '#f6f2ea', { lw: 4 }); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(c, Math.cos(a) * 16, -30 + Math.sin(a) * 16, 6, '#1a1a1e', { stroke: null }); } };

// ================== "O pior Natal da minha vida" — cartoon adulto ==================
// detalhes de rosto adulto: olheiras, nariz marcado, rugas, barba por fazer, bigode, batom, brincos
function rostoAdulto(P, o = {}) {
  const r = P.rosto.bind(P);
  P.rosto = (c, t) => {
    const fx = P.olhar[0] * 7 + P.rostoX, fy = P.olhar[1] * 6 + P.rostoY;
    if (o.barba) { c.save(); c.globalAlpha = 0.28; c.fillStyle = o.barba; c.beginPath(); c.moveTo(-64, 10); c.quadraticCurveTo(-58, 70, 0, 76); c.quadraticCurveTo(58, 70, 64, 10); c.quadraticCurveTo(30, 34, 0, 30); c.quadraticCurveTo(-30, 34, -64, 10); c.fill(); c.restore(); }
    if (P.vermelho > 0) { c.save(); c.globalAlpha = 0.55 * P.vermelho; c.fillStyle = '#e0302a'; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.restore(); for (const s of [-1, 1]) { c.save(); c.globalAlpha = P.vermelho; c.translate(s * 44, -56); line(c, [[-8, -6], [0, 0], [8, -6]], '#a01a1a', 4); line(c, [[0, 0], [0, 8]], '#a01a1a', 4); c.restore(); } }
    r(c, t);
    if (P.wink) { const k = P.olhoTam, x = 28 + fx, y = -8 + fy; ellipse(c, x, y, 23 * k, 28 * k, P.d.pele, { stroke: null }); shape(c, c => { c.moveTo(x - 16, y + 2); c.quadraticCurveTo(x, y + 12, x + 16, y + 2); }, null, { lw: 5 }); }
    if (o.olheira) for (const s of [-1, 1]) shape(c, c => { c.moveTo(s * 28 + fx - 16, 18 + fy); c.quadraticCurveTo(s * 28 + fx, 26 + fy, s * 28 + fx + 16, 18 + fy); }, null, { stroke: o.olheira, lw: 4 });
    if (o.rugas) { for (const s of [-1, 1]) line(c, [[s * 54 + fx, -6 + fy], [s * 60 + fx, 2 + fy]], 'rgba(60,30,20,0.5)', 3); line(c, [[fx - 18, -58 + fy], [fx + 18, -58 + fy]], 'rgba(60,30,20,0.35)', 3); }
    // nariz adulto maior
    shape(c, c => { c.moveTo(fx * 1.15 - 4, -2 + fy); c.quadraticCurveTo(fx * 1.15 + 12, 18 + fy, fx * 1.15 + 2, 24 + fy); c.quadraticCurveTo(fx * 1.15 - 6, 26 + fy, fx * 1.15 - 12, 21 + fy); }, null, { lw: 4 });
    if (o.bigode) shape(c, c => { c.moveTo(fx - 30, 34 + fy); c.quadraticCurveTo(fx - 14, 18 + fy, fx, 27 + fy); c.quadraticCurveTo(fx + 14, 18 + fy, fx + 30, 34 + fy); c.quadraticCurveTo(fx, 30 + fy, fx - 30, 34 + fy); c.closePath(); }, o.bigode, { lw: 4 });
    if (o.batom && !['aberta', 'grito', 'meia', 'o'].includes(P.boca)) shape(c, c => { c.moveTo(fx * 0.9 - 16, 36 + fy * 0.8); c.quadraticCurveTo(fx * 0.9, 46 + fy * 0.8, fx * 0.9 + 16, 36 + fy * 0.8); }, null, { stroke: o.batom, lw: 7 });
    if (o.oculos) { for (const s of [-1, 1]) rrect(c, s * 28 + fx - 26, -26 + fy, 52, 38, 10, null, { stroke: o.oculos, lw: 5 }); line(c, [[fx - 2, -10 + fy], [fx + 2, -10 + fy]], o.oculos, 5); }
    if (o.brincos) for (const s of [-1, 1]) circle(c, s * 74, 30, 9, o.brincos, { lw: 3 });
  };
  return P;
}
function adulto(opts, ex = {}) { const P = base(opts); P.d.cab = ex.cab ?? 0.74; P.olhoTamBase = ex.olho ?? 0.8; const r = P.reset.bind(P); P.reset = () => { r(); P.olhoTam = P.olhoTamBase; P.blush = ex.blush ?? 0.12; if (ex.s) P.s = ex.s; return P; }; P.reset(); return rostoAdulto(P, ex); }
const cabBag = (cor) => (c, p, t) => { shape(c, c => { c.moveTo(-82, 10); c.lineTo(-96, -36); c.lineTo(-80, -46); c.lineTo(-94, -84); c.lineTo(-54, -80); c.lineTo(-52, -118); c.lineTo(-18, -92); c.lineTo(6, -126); c.lineTo(26, -92); c.lineTo(66, -110); c.lineTo(60, -70); c.lineTo(96, -60); c.lineTo(82, 10); c.lineTo(66, -34); c.lineTo(40, -40); c.lineTo(28, -60); c.lineTo(8, -40); c.lineTo(-14, -60); c.lineTo(-30, -38); c.lineTo(-58, -50); c.closePath(); }, cor); };
// VINI — protagonista (~20 anos): cabelo escuro bagunçado, olheiras, camiseta escura, jeans
export const vini = () => adulto({ pele: '#e2b08c', roupa: '#2a2c34', perna: '#3a5480', sapato: '#e8e4dc', olhos: '#3a2a1e', sob: '#1a1210', cabeloFrente: cabBag('#1c140e'),
  extra: (c) => { shape(c, c => { c.moveTo(-26, -236); c.quadraticCurveTo(0, -214, 26, -236); }, null, { stroke: '#18181e', lw: 6 }); } }, { olheira: 'rgba(90,60,90,0.55)', barba: '#2a1a10', s: 1.05 });
// TIO DO PAVÊ (~50): careca no topo, bigode, barriga, camisa polo vermelha, bermuda e chinelo
export const tio = () => adulto({ pele: '#d39a72', roupa: '#a8343a', perna: '#d39a72', sapato: '#2a2a30', olhos: '#2a1a10', sob: '#4a3a30', largura: 92, barra: -118,
  cabeloFrente: (c) => { ellipse(c, -20, -56, 24, 9, '#ffffff', { stroke: null, alpha: 0.3 }); for (const s of [-1, 1]) shape(c, c => { c.moveTo(s * 80, 14); c.quadraticCurveTo(s * 86, -36, s * 62, -50); c.quadraticCurveTo(s * 58, -12, s * 68, 16); c.closePath(); }, '#5a4a40'); },
  extra: (c) => { rrect(c, -64, -138, 128, 50, 12, '#c8b48a', { lw: 5 }); ellipse(c, 0, -170, 70, 54, '#a8343a', { lw: 5 }); line(c, [[-8, -236], [-8, -206]], '#7a2228', 4); } }, { bigode: '#4a3a30', rugas: true, s: 1.1, olho: 0.74, blush: 0.25 });
// TIA: cabelo volumoso com luzes, brincos, batom, vestido verde-petróleo
export const tia = () => adulto({ pele: '#eac0a0', roupa: '#1f7a74', perna: '#eac0a0', sapato: '#8a2a3a', olhos: '#3a2a1e', sob: '#5a3a1a', barra: -70, largura: 84,
  cabeloFrente: (c) => { shape(c, c => { c.moveTo(-96, 50); c.quadraticCurveTo(-120, -110, 0, -112); c.quadraticCurveTo(120, -110, 96, 50); c.quadraticCurveTo(84, -30, 30, -60); c.quadraticCurveTo(-20, -40, -70, -50); c.quadraticCurveTo(-90, 0, -96, 50); c.closePath(); }, '#8a5a2a'); for (const [x, y] of [[-50, -80], [10, -96], [60, -74]]) line(c, [[x, y], [x + 16, y + 30]], '#d8a85a', 6); } },
  { batom: '#c02a40', brincos: '#e8c040', rugas: true, s: 1.02 });
// A VELHA DA UVA-PASSA: coque grisalho, óculos, xale roxo
export const velha = () => adulto({ pele: '#e8c4a8', roupa: '#5a3a6a', perna: '#e8c4a8', sapato: '#3a2a20', olhos: '#4a3a3a', sob: '#b8b8c0', barra: -60, largura: 86,
  cabeloFrente: (c) => { shape(c, c => { c.moveTo(-80, 0); c.quadraticCurveTo(-88, -92, 0, -94); c.quadraticCurveTo(88, -92, 80, 0); c.quadraticCurveTo(60, -50, 0, -58); c.quadraticCurveTo(-60, -50, -80, 0); c.closePath(); }, '#c8c8d0'); circle(c, 0, -104, 30, '#c8c8d0'); },
  extra: (c) => { shape(c, c => { c.moveTo(-58, -236); c.quadraticCurveTo(0, -150, 58, -236); c.lineTo(70, -150); c.quadraticCurveTo(0, -110, -70, -150); c.closePath(); }, '#7a5a8a', { lw: 5 }); } }, { oculos: '#3a2a2a', rugas: true, s: 0.95 });
// MÃE: coque, avental
export const maeN = () => adulto({ pele: '#d8a07a', roupa: '#7a3a5a', perna: '#3a4060', sapato: '#3a2a20', olhos: '#2a1610', sob: '#2a1610', barra: -96, largura: 74,
  cabeloFrente: (c) => { shape(c, c => { c.moveTo(-82, 10); c.quadraticCurveTo(-92, -94, 0, -96); c.quadraticCurveTo(92, -94, 82, 10); c.quadraticCurveTo(60, -50, 0, -58); c.quadraticCurveTo(-60, -50, -82, 10); c.closePath(); }, '#2a1a10'); circle(c, 30, -100, 28, '#2a1a10'); },
  extra: (c) => { rrect(c, -54, -206, 108, 150, 14, '#efe6d6', { lw: 5 }); } }, { rugas: true, s: 1.0 });
// AVÔ: careca, bigode branco, cardigã marrom
export const avo = () => adulto({ pele: '#e0b090', roupa: '#7a5a3a', perna: '#4a4a52', sapato: '#2a2020', olhos: '#3a2a2a', sob: '#e8e8ec', curta: false,
  cabeloFrente: (c) => { ellipse(c, -20, -56, 24, 9, '#ffffff', { stroke: null, alpha: 0.3 }); for (const s of [-1, 1]) shape(c, c => { c.moveTo(s * 80, 12); c.quadraticCurveTo(s * 84, -30, s * 64, -44); c.quadraticCurveTo(s * 60, -10, s * 68, 14); c.closePath(); }, '#e8e8ec'); } }, { bigode: '#f2f2f4', rugas: true, s: 1.0, olho: 0.74 });
// PRIMO (~8 anos): cabelo espetado, camiseta com rena
export const primo = () => { const P = base({ pele: '#e2b08c', roupa: '#2f8f4a', perna: '#e2b08c', sapato: '#e2473a', olhos: '#3a2a1e', sob: '#3a2414', barra: -116, largura: 62, cabeloFrente: cabBag('#5a3a1a'), extra: (c) => { rrect(c, -62, -134, 124, 50, 12, '#3a3a44', { lw: 5 }); circle(c, 0, -180, 18, '#a8743a', { lw: 3 }); circle(c, 0, -170, 6, '#e2473a', { stroke: null }); } }); P.d.cab = 0.92; const r = P.reset.bind(P); P.reset = () => { r(); P.s = 0.72; P.olhoTam = 0.95; return P; }; P.reset(); return P; };
// PAPAI NOEL (design próprio)
export const noel = () => adulto({ pele: '#f0c4a4', roupa: '#b81e2a', perna: '#b81e2a', sapato: '#1a1a1e', olhos: '#2a3a5a', sob: '#f4f4f6', largura: 96, barra: -110, curta: false,
  cabeloFrente: (c) => { shape(c, c => { c.moveTo(-84, -20); c.quadraticCurveTo(-60, -150, 40, -130); c.quadraticCurveTo(110, -120, 130, -40); c.lineTo(84, -30); c.closePath(); }, '#b81e2a'); rrect(c, -92, -40, 184, 30, 14, '#f4f4f6', { lw: 5 }); circle(c, 132, -36, 20, '#f4f4f6', { lw: 4 }); },
  extra: (c) => { rrect(c, -70, -150, 140, 22, 4, '#1a1a1e', { lw: 4 }); rrect(c, -16, -152, 32, 26, 4, '#e8c040', { lw: 3 }); } }, { s: 1.08, olho: 0.72, blush: 0.4 });
export function barbaNoel(P) { const r = P.rosto.bind(P); P.rosto = (c, t) => { r(c, t); const fx = P.olhar[0] * 7, fy = P.olhar[1] * 6; shape(c, c => { c.moveTo(-74, 0); c.quadraticCurveTo(-80, 120, 0, 150); c.quadraticCurveTo(80, 120, 74, 0); c.quadraticCurveTo(50, 30, 30, 26); c.quadraticCurveTo(fx, 60 + fy, -30, 26); c.quadraticCurveTo(-50, 30, -74, 0); c.closePath(); }, '#f4f4f6', { lw: 5 }); shape(c, c => { c.moveTo(fx - 30, 34 + fy); c.quadraticCurveTo(fx - 14, 20 + fy, fx, 28 + fy); c.quadraticCurveTo(fx + 14, 20 + fy, fx + 30, 34 + fy); c.closePath(); }, '#ffffff', { lw: 4 }); if (['aberta', 'grito', 'meia', 'o', 'triste'].includes(P.boca)) ellipse(c, fx * 0.9, 50 + fy, 12, 8, '#8e1f2a', { lw: 4 }); }; return P; }
// objetos nas mãos
export const travessa = (tipo) => (c, s, t) => {
  c.save(); c.translate(-s * 30, -8);
  ellipse(c, 0, 0, 90, 26, '#f2efe8', { lw: 5 });
  if (tipo === 'pave') { rrect(c, -70, -50, 140, 50, 10, '#f2e2b8', { lw: 5 }); for (let i = 0; i < 3; i++) line(c, [[-64, -38 + i * 14], [64, -38 + i * 14]], ['#8a5a2a', '#f8f0d8', '#c89a5a'][i], 6); for (let i = 0; i < 5; i++) circle(c, -50 + i * 25, -54, 7, '#5a3218', { lw: 2 }); }
  if (tipo === 'arroz') { shape(c, c => { c.moveTo(-80, -4); c.quadraticCurveTo(0, -70, 80, -4); c.closePath(); }, '#f6f2e6', { lw: 5 }); for (let i = 0; i < 14; i++) { const r = Math.sin(i * 12.9) * 0.5 + 0.5, q = Math.sin(i * 7.3) * 0.5 + 0.5; ellipse(c, -60 + r * 120, -8 - q * 34 * (1 - Math.abs(r - 0.5) * 1.6), 6, 4.5, '#3a1a2a', { stroke: null }); } }
  c.restore();
};
export const pratoMao = (n = 3, farofa = 1, passa = 0) => (c, s) => {
  c.save(); c.translate(-s * 26, -6); ellipse(c, 0, 0, 74, 20, '#f6f4ee', { lw: 5 });
  if (farofa > 0) ellipse(c, 18, -8, 34 * farofa, 10 * farofa, '#e0b060', { stroke: null });
  for (let i = 0; i < n; i++) rrect(c, -46 + i * 20, -22 - (i % 2) * 6, 26, 18, 6, '#8a4a2a', { lw: 3 });
  if (passa) ellipse(c, 0, -14, 7, 5, '#3a1a2a', { stroke: null });
  c.restore();
};
export const presente = () => (c, s) => { c.save(); c.translate(-s * 40, -20); rrect(c, -40, -40, 80, 70, 4, '#2a6a4a', { lw: 4 }); rrect(c, -6, -40, 12, 70, 0, '#e8c040', { stroke: null }); rrect(c, -40, -12, 80, 12, 0, '#e8c040', { stroke: null }); for (const s2 of [-1, 1]) ellipse(c, s2 * 16, -48, 16, 10, '#e8c040', { lw: 3 }); c.restore(); };
export const garfo = () => (c, s) => { c.save(); c.rotate(-0.5 * s); line(c, [[0, 0], [0, -60]], '#c8c8d0', 6); for (let k = -1; k <= 1; k++) line(c, [[k * 6, -60], [k * 6, -80]], '#c8c8d0', 4); rrect(c, -8, -78, 26, 16, 6, '#8a4a2a', { lw: 3 }); c.restore(); };

// ================== "Saudade" ==================
// NICO — criança (~10): cabelo castanho curto, camiseta vermelha, bermuda jeans, tênis branco
const CAB_NICO = '#5a3a22';
export const nico = () => menino({ pele: '#e6b48e', roupa: '#d8302a', bermudaCor: '#3a6ab0', chinelo: '#f6f6f2', cabelo: cabeloMenino(CAB_NICO), olhos: '#5a3a1e' });
// NICO adulto (~20): mesmos traços, cabelo castanho, moletom cinza-azulado, jeans, tênis branco
export const nicoAdulto = () => adulto({ pele: '#e6b48e', roupa: '#4a5670', perna: '#34507a', sapato: '#f2f2ec', olhos: '#5a3a1e', sob: '#1a1210', curta: false, cabeloFrente: cabeloMenino(CAB_NICO),
  extra: (c) => { shape(c, c => { c.moveTo(-40, -238); c.quadraticCurveTo(0, -200, 40, -238); }, null, { stroke: '#3a4458', lw: 8 }); line(c, [[-14, -226], [-18, -180]], '#d8dce6', 4); line(c, [[14, -226], [18, -180]], '#d8dce6', 4); } }, { s: 1.0, olho: 0.86, blush: 0.15, cab: 0.82 });
// de costas: cobre o rosto com o cabelo
export function costas(c, P) { const [hx, hy] = P.cabeca(); const r = 76 * P.s * (P.d.cab || 1); circle(c, hx, hy - 4 * P.s, r, CAB_NICO, { lw: 5 }); ellipse(c, hx - r * 0.3, hy - r * 0.5, r * 0.3, r * 0.12, 'rgba(255,255,255,0.15)', { stroke: null }, -0.4); }

// ================== "Pais envelhecendo" ==================
const CAB_FILHO = '#151517';
// FILHO: criança (~7), adolescente, adulto — cabelo preto curto, camiseta azul
export const filhoCrianca = () => menino({ s: 0.66, pele: '#e8b892', roupa: '#2f7fe0', bermudaCor: '#e2a040', chinelo: '#f2f2ec', cabelo: cabeloMenino(CAB_FILHO), olhos: '#3a2414' });
export const filhoJovem = () => { const P = menino({ s: 0.86, pele: '#e8b892', roupa: '#2f7fe0', bermudaCor: '#3a5a8a', chinelo: '#f2f2ec', cabelo: cabeloMenino(CAB_FILHO), olhos: '#3a2414' }); P.d.cab = 0.9; return P; };
export const filhoAdulto = () => adulto({ pele: '#e8b892', roupa: '#2a5aa8', perna: '#2a3448', sapato: '#f2f2ec', olhos: '#3a2414', sob: '#101014', cabeloFrente: cabeloMenino(CAB_FILHO) }, { s: 1.0, olho: 0.86, blush: 0.15, cab: 0.82 });
// PAI: cabelo preto curto, barba discreta — jovem ou grisalho
const cabPai = (cor, mechas = 0) => (c) => { shape(c, c => { c.moveTo(-80, 0); c.quadraticCurveTo(-86, -90, 0, -94); c.quadraticCurveTo(86, -90, 80, 0); c.quadraticCurveTo(54, -54, 0, -56); c.quadraticCurveTo(-54, -54, -80, 0); c.closePath(); }, cor); for (let k = 0; k < mechas; k++) line(c, [[-60 + k * 30, -70 + (k % 2) * 8], [-48 + k * 30, -52]], '#e8e8ec', 4); };
export const paiFam = (velho = false) => adulto({ pele: '#d9a37a', roupa: velho ? '#7a5a44' : '#c8443a', perna: '#3a3a44', sapato: '#3a2a20', olhos: '#3a2414', sob: velho ? '#9a9aa0' : '#1a1210', cabeloFrente: cabPai(velho ? '#8a8a90' : '#1a1410', velho ? 5 : 0), curta: !velho }, { barba: velho ? '#c8c8cc' : '#1a1410', rugas: velho, s: 1.06, olho: 0.8, blush: 0.12 });
// MÃE: cabelo castanho escuro, coque solto — jovem ou com fios brancos
const cabMae = (cor, brancos = 0) => (c) => { shape(c, c => { c.moveTo(-86, 40); c.quadraticCurveTo(-96, -96, 0, -98); c.quadraticCurveTo(96, -96, 86, 40); c.quadraticCurveTo(70, -40, 10, -58); c.quadraticCurveTo(-60, -40, -86, 40); c.closePath(); }, cor); circle(c, 40, -100, 30, cor); for (let k = 0; k < brancos; k++) line(c, [[-50 + k * 26, -84], [-60 + k * 30, -30]], 'rgba(240,240,244,0.85)', 4); };
export const maeFam = (velha = false) => adulto({ pele: '#eec4a2', roupa: velha ? '#6a7a9a' : '#e2775c', perna: '#3a4060', sapato: '#5a3a2a', olhos: '#4a2a1a', sob: '#3a2414', barra: -90, largura: 76, cabeloFrente: cabMae('#4a2a1a', velha ? 4 : 0) }, { rugas: velha, s: 1.0, olho: 0.86, blush: 0.2 });

// ================== "Silêncio depois do término" ==================
const CAB_RAUL = '#1a1614';
const cabRaul = (c) => { shape(c, c => { c.moveTo(-82, 6); c.quadraticCurveTo(-92, -86, -16, -100); c.quadraticCurveTo(70, -108, 86, -22); c.lineTo(82, 6); c.quadraticCurveTo(74, -34, 48, -48); c.lineTo(30, -36); c.quadraticCurveTo(0, -60, -30, -40); c.quadraticCurveTo(-60, -50, -82, 6); c.closePath(); }, CAB_RAUL); ellipse(c, -30, -80, 18, 5, 'rgba(255,255,255,0.12)', { stroke: null }, -0.3); };
// RAUL — jovem adulto, cabelo escuro, camiseta cinza simples, expressão cansada
export const raul = () => adulto({ pele: '#e0b896', roupa: '#6a7280', perna: '#2a3040', sapato: '#d8d8d4', olhos: '#3a2a1e', sob: CAB_RAUL, cabeloFrente: cabRaul }, { olheira: 'rgba(80,70,110,0.5)', s: 1.0, olho: 0.84, blush: 0.08, cab: 0.82 });
// LIA — nas lembranças: cabelo castanho-avermelhado longo, suéter mostarda
export const lia = () => adulto({ pele: '#f0c8a8', roupa: '#e0a030', perna: '#3a4a6a', sapato: '#8a3a3a', olhos: '#4a2a1a', sob: '#7a3a1a', barra: -96, largura: 74,
  cabeloFrente: (c) => { shape(c, c => { c.moveTo(-90, 90); c.quadraticCurveTo(-104, -100, 0, -102); c.quadraticCurveTo(104, -100, 90, 90); c.quadraticCurveTo(80, -20, 34, -58); c.quadraticCurveTo(-30, -40, -74, -40); c.quadraticCurveTo(-84, 20, -90, 90); c.closePath(); }, '#8a3a1e'); } }, { s: 0.96, olho: 0.88, blush: 0.3, cab: 0.82 });
export function costasRaul(c, P) { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1) + 4; circle(c, hx, hy - 3, r, CAB_RAUL, { lw: 5 }); }
export const celularMao = (luz = 0) => (c, s) => { c.save(); c.rotate(-0.2 * s); rrect(c, -20, -66, 40, 72, 7, '#16161c', { lw: 4 }); rrect(c, -15, -60, 30, 58, 3, luz > 0 ? '#bfe0ff' : '#2a3040', { stroke: null }); c.restore(); if (luz > 0) glow(c, 0, -30, 60, '#bfe0ff', 0.5 * luz); };

// ================== "Por que algumas pessoas preferem ficar sozinhas?" (episódio longo 16:9) ==================
const CAB_CAIOS = '#121214';
const cabCaio = (c, p, t) => { const v = (p && p.vento) || 0, w = Math.sin((t || 0) * 7) * 5 * v; shape(c, c => { c.moveTo(-84, 8); c.lineTo(-96, -38); c.lineTo(-80, -46); c.lineTo(-94, -86); c.lineTo(-52, -80); c.lineTo(-48 + w, -120); c.lineTo(-14, -92); c.lineTo(10 - w, -130); c.lineTo(30, -92); c.lineTo(68 + w, -112); c.lineTo(62, -68); c.lineTo(98, -56); c.lineTo(84, 8); c.lineTo(64, -36); c.lineTo(38, -50); c.lineTo(12, -34); c.lineTo(-14, -54); c.lineTo(-42, -34); c.lineTo(-62, -42); c.closePath(); }, CAB_CAIOS); ellipse(c, -28, -84, 18, 5, 'rgba(255,255,255,0.14)', { stroke: null }, -0.4); };
// CAIO — moletom azul-marinho com capuz e cordões, calça escura
export const caioS = () => adulto({ pele: '#c8946a', roupa: '#1f2a48', perna: '#22252e', sapato: '#e8e8e2', olhos: '#5a361a', sob: CAB_CAIOS, curta: false, cabeloFrente: cabCaio,
  extra: (c) => { shape(c, c => { c.moveTo(-48, -240); c.quadraticCurveTo(0, -196, 48, -240); }, null, { stroke: '#2c3a60', lw: 10 }); line(c, [[-14, -224], [-18, -176]], '#d8dce6', 4); line(c, [[14, -224], [18, -176]], '#d8dce6', 4); rrect(c, -40, -150, 80, 30, 8, '#1a2440', { lw: 3 }); } }, { s: 1.0, olho: 0.86, blush: 0.12, cab: 0.82 });
export function costasCaio(c, P) { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1) + 4; circle(c, hx, hy - 3, r, CAB_CAIOS, { lw: 5 }); shape(c, c => { c.moveTo(hx - r, hy + r * 0.6); c.quadraticCurveTo(hx, hy + r * 1.2, hx + r, hy + r * 0.6); }, '#1f2a48', { lw: 5 }); }
// amigos próximos
export const amigoRafa = () => adulto({ pele: '#8a5a3c', roupa: '#d8743a', perna: '#3a3a44', sapato: '#2a2a30', olhos: '#2a1610', sob: '#141010', cabeloFrente: (c) => { for (let i = 0; i < 11; i++) { const a = Math.PI * (1.0 + i * 0.1); circle(c, Math.cos(a) * 78, -6 + Math.sin(a) * 78, 24, '#141010', { lw: 4 }); } for (const [x, y] of [[-30, -66], [0, -78], [30, -66]]) circle(c, x, y, 23, '#141010', { lw: 4 }); } }, { s: 1.02, olho: 0.84, cab: 0.82 });
export const amigaNina = () => adulto({ pele: '#f0c8a8', roupa: '#3aa58a', perna: '#3a4060', sapato: '#f2f2ec', olhos: '#3a5a7a', sob: '#2a1a10', barra: -96, largura: 72, cabeloFrente: (c) => { shape(c, c => { c.moveTo(-90, 40); c.quadraticCurveTo(-100, -100, 0, -102); c.quadraticCurveTo(100, -100, 90, 40); c.lineTo(60, 40); c.quadraticCurveTo(60, -40, 0, -50); c.quadraticCurveTo(-60, -40, -60, 40); c.closePath(); }, '#2a1a10'); } }, { s: 0.96, olho: 0.88, blush: 0.3, cab: 0.82 });
export const timida = () => adulto({ pele: '#e8b892', roupa: '#b07ad0', perna: '#4a4a5a', sapato: '#f2f2ec', olhos: '#3a2414', sob: '#5a2a1a', barra: -96, largura: 72, cabeloFrente: (c) => { shape(c, c => { c.moveTo(-86, 90); c.quadraticCurveTo(-100, -100, 0, -102); c.quadraticCurveTo(100, -100, 86, 90); c.quadraticCurveTo(70, -30, 0, -54); c.quadraticCurveTo(-70, -30, -86, 90); c.closePath(); }, '#6a3a1a'); } }, { s: 0.95, olho: 0.9, blush: 0.4, cab: 0.82 });
export const isolado = () => adulto({ pele: '#e0b896', roupa: '#7a8070', perna: '#2a3040', sapato: '#d8d8d4', olhos: '#3a2a1e', sob: '#3a2a20', cabeloFrente: (c) => shape(c, c => { c.moveTo(-80, 0); c.quadraticCurveTo(-86, -90, 0, -94); c.quadraticCurveTo(86, -90, 80, 0); c.quadraticCurveTo(54, -54, 0, -56); c.quadraticCurveTo(-54, -54, -80, 0); c.closePath(); }, '#6a4a2a') }, { olheira: 'rgba(80,70,110,0.5)', s: 1.0, olho: 0.84, cab: 0.82 });
// figurantes (cores variadas, mesmo traço)
const FIG = [['#e2575c', '#d9a37a', '#2a1a10'], ['#2f7fe0', '#f0c8a8', '#6a3a1a'], ['#35a868', '#8a5a3c', '#141010'], ['#f4c430', '#e8b892', '#3a2414'], ['#8a5cc7', '#c8906a', '#1a1210'], ['#e0773a', '#f2cdb0', '#8a5a2a']];
export const figurante = (i) => { const [roupa, pele, cab] = FIG[i % FIG.length]; const mulher = i % 2; return adulto({ pele, roupa, perna: ['#3a3a44', '#3a4a6a', '#5a4a3a'][i % 3], sapato: '#2a2a30', olhos: '#2a1a12', sob: cab, barra: mulher ? -96 : -126, largura: mulher ? 72 : 56,
  cabeloFrente: mulher ? (c) => { shape(c, c => { c.moveTo(-86, 60); c.quadraticCurveTo(-98, -98, 0, -100); c.quadraticCurveTo(98, -98, 86, 60); c.quadraticCurveTo(70, -36, 0, -54); c.quadraticCurveTo(-70, -36, -86, 60); c.closePath(); }, cab); } : (c) => shape(c, c => { c.moveTo(-80, 0); c.quadraticCurveTo(-86, -90, 0, -94); c.quadraticCurveTo(86, -90, 80, 0); c.quadraticCurveTo(54, -54, 0, -56); c.quadraticCurveTo(-54, -54, -80, 0); c.closePath(); }, cab) }, { s: 0.92 + (i % 3) * 0.05, olho: 0.86, cab: 0.82 }); };
export const celular2 = (luz = 1) => (c, s) => { c.save(); c.rotate(-0.2 * s); rrect(c, -20, -66, 40, 72, 7, '#16161c', { lw: 4 }); rrect(c, -15, -60, 30, 58, 3, luz > 0 ? '#bfe0ff' : '#2a3040', { stroke: null }); c.restore(); };
export const livroMao = () => (c, s) => { c.save(); c.rotate(-0.15 * s); rrect(c, -40, -70, 80, 60, 4, '#c84a3a', { lw: 4 }); line(c, [[0, -70], [0, -10]], '#8a2a20', 3); c.restore(); };
export const canecaMao = () => (c, s, t) => { rrect(c, -22, -44, 44, 44, 8, '#f2efe6', { lw: 4 }); shape(c, c => c.arc(26, -22, 11, -1.3, 1.3), null, { lw: 5 }); for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; line(c, [[-6 + i * 12, -52 - u * 40], [-2 + i * 12 + Math.sin(t * 3 + i) * 5, -68 - u * 40]], '#ffffff', 4, 1 - u); } };
export const caioCrianca = () => menino({ s: 0.68, pele: '#c8946a', roupa: '#3a5aa0', bermudaCor: '#2a2f45', chinelo: '#e8e8e2', olhos: '#5a361a', cabelo: (c) => cabCaio(c) });
export const crianca = (i) => menino({ s: 0.66 + (i % 3) * 0.04, pele: FIG[i % 6][1], roupa: FIG[(i + 2) % 6][0], bermudaCor: ['#3a6ab0', '#2a2a30', '#e2a040'][i % 3], chinelo: '#f2f2ea', cabelo: cabeloMenino(FIG[i % 6][2]) });

// ================== "A estranha sensação de visitar um lugar da infância" ==================
const CAB_LU = '#3a2416';
const cabLeve = (c, p, t) => { const v = (p && p.vento) || 0, w = Math.sin((t || 0) * 6) * 4 * v; shape(c, c => { c.moveTo(-84, 6); c.quadraticCurveTo(-98, -70, -46, -98); c.quadraticCurveTo(-30, -122 + w, 0, -110); c.quadraticCurveTo(26, -128 - w, 54, -102); c.quadraticCurveTo(100, -76, 84, 6); c.quadraticCurveTo(76, -36, 52, -50); c.quadraticCurveTo(40, -36, 22, -56); c.quadraticCurveTo(0, -38, -18, -58); c.quadraticCurveTo(-40, -36, -56, -50); c.quadraticCurveTo(-76, -38, -84, 6); c.closePath(); }, CAB_LU); shape(c, c => { c.moveTo(-20, -104); c.quadraticCurveTo(-8, -140 + w, 14, -132); c.quadraticCurveTo(0, -122, 2, -106); c.closePath(); }, CAB_LU, { lw: 5 }); ellipse(c, -30, -86, 18, 5, 'rgba(255,255,255,0.14)', { stroke: null }, -0.4); };
// LUCAS adulto (~22): camiseta bege, calça jeans azul, tênis branco
export const lucas = () => adulto({ pele: '#e2b48e', roupa: '#e2cfa8', perna: '#3e5f94', sapato: '#f6f6f2', olhos: '#5a3a1e', sob: CAB_LU, cabeloFrente: cabLeve }, { s: 1.0, olho: 0.86, blush: 0.15, cab: 0.8 });
// LUCAS criança (~8): mesmo rosto/cabelo, camiseta bege, bermuda jeans, tênis branco
export const lucasCrianca = () => menino({ s: 0.66, pele: '#e2b48e', roupa: '#e2cfa8', bermudaCor: '#3e5f94', chinelo: '#f6f6f2', olhos: '#5a3a1e', cabelo: cabLeve });
export function costasLucas(c, P) { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1) + 5 * P.s; circle(c, hx, hy - 6 * P.s, r, CAB_LU, { lw: 5 }); for (const s of [-1, 1]) ellipse(c, hx + s * r * 0.98, hy + 6 * P.s, 10 * P.s, 16 * P.s, P.d.pele, { lw: 4 }); ellipse(c, hx - r * 0.3, hy - r * 0.55, r * 0.3, r * 0.1, 'rgba(255,255,255,0.15)', { stroke: null }, -0.4); }
// Lucas adolescente (~15): mesmo rosto e cabelo, camiseta azul
export const lucasAdolescente = () => adulto({ pele: '#e2b48e', roupa: '#5a8ac8', perna: '#3e5f94', sapato: '#f6f6f2', olhos: '#5a3a1e', sob: CAB_LU, cabeloFrente: cabLeve }, { s: 0.86, olho: 0.9, blush: 0.2, cab: 0.84 });

// ================== "O corredor" (comédia) ==================
const cabCurtoPreto = (c) => { shape(c, c => { c.moveTo(-84, -4); c.quadraticCurveTo(-92, -100, 0, -104); c.quadraticCurveTo(92, -100, 84, -4); c.quadraticCurveTo(76, -46, 50, -60); c.lineTo(34, -48); c.lineTo(18, -64); c.lineTo(0, -50); c.lineTo(-18, -66); c.lineTo(-36, -50); c.lineTo(-54, -60); c.quadraticCurveTo(-76, -46, -84, -4); c.closePath(); }, '#111014'); ellipse(c, -28, -82, 20, 6, 'rgba(255,255,255,0.15)', { stroke: null }, -0.35); };
// ZÉ (protagonista): cabelo preto curto, camiseta preta, jeans, tênis branco — cabeça grande, olhos expressivos
export const ze = () => adulto({ pele: '#dca984', roupa: '#1e1e24', perna: '#3e5f94', sapato: '#f6f6f2', olhos: '#2a1a10', sob: '#111014', cabeloFrente: cabCurtoPreto }, { s: 1.0, olho: 1.05, blush: 0.2, cab: 1.0 });
// O OUTRO: cabelo castanho, camiseta azul, calça escura, sério e educado
export const outro = () => adulto({ pele: '#eec4a2', roupa: '#3a7ad8', perna: '#2a2e3a', sapato: '#3a3a44', olhos: '#4a3020', sob: '#6a4026', cabeloFrente: (c) => { shape(c, c => { c.moveTo(-84, 6); c.quadraticCurveTo(-92, -98, 0, -102); c.quadraticCurveTo(92, -98, 84, 6); c.quadraticCurveTo(70, -40, 20, -54); c.quadraticCurveTo(-30, -70, -84, 6); c.closePath(); }, '#6a4026'); } }, { s: 1.0, olho: 0.95, blush: 0.15, cab: 0.98 });

// ================== "O pé virado" — novo padrão visual (cabeça branca redonda, olhos grandes) ==================
const BRANCO = '#fbf7ef';
const cabRapaz = (c) => { shape(c, c => { c.moveTo(-84, 0); c.quadraticCurveTo(-96, -96, -10, -106); c.quadraticCurveTo(70, -112, 90, -50); c.lineTo(84, 0); c.quadraticCurveTo(74, -40, 46, -50); c.lineTo(52, -70); c.lineTo(24, -56); c.lineTo(14, -78); c.lineTo(-8, -58); c.lineTo(-22, -76); c.lineTo(-40, -54); c.quadraticCurveTo(-70, -44, -84, 0); c.closePath(); }, '#3a2618'); ellipse(c, -24, -86, 24, 7, 'rgba(255,255,255,0.18)', { stroke: null }, -0.3); };
// DUDU (protagonista): cabelo castanho-escuro, camiseta laranja, calça jeans, tênis branco de sola vermelha
export const rapaz = () => { const P = adulto({ pele: BRANCO, roupa: '#f07a34', perna: '#35598f', sapato: '#f6f4ee', olhos: '#4a2c18', sob: '#2a1a10', cabeloFrente: cabRapaz,
  extra: (c) => { shape(c, c => { c.moveTo(-24, -236); c.quadraticCurveTo(0, -216, 24, -236); }, null, { stroke: '#c85a20', lw: 6 }); rrect(c, 14, -206, 24, 22, 4, '#e0662a', { lw: 3 }); } }, { s: 1.0, olho: 1.08, blush: 0.25, cab: 1.0 });
  P.d.volume = true; P.d.sola = '#e2473a'; return P; };
// pedestres ao fundo (mesmo estilo)
const PED = [['#3a8ad8', '#2a1a10'], ['#e2575c', '#6a3a1a'], ['#35a868', '#141010'], ['#f4c430', '#3a2414'], ['#8a5cc7', '#1a1210'], ['#2fb5a5', '#8a5a2a']];
export const pedestre = (i) => { const [roupa, cab] = PED[i % PED.length]; const mulher = i % 2; const P = adulto({ pele: BRANCO, roupa, perna: ['#3a3a44', '#3a4a6a', '#5a4a3a'][i % 3], sapato: '#2a2a30', olhos: '#2a1a12', sob: cab, barra: mulher ? -96 : -126, largura: mulher ? 72 : 56,
  cabeloFrente: mulher ? (c) => { shape(c, c => { c.moveTo(-86, 60); c.quadraticCurveTo(-98, -98, 0, -100); c.quadraticCurveTo(98, -98, 86, 60); c.quadraticCurveTo(70, -36, 0, -54); c.quadraticCurveTo(-70, -36, -86, 60); c.closePath(); }, cab); } : (c) => shape(c, c => { c.moveTo(-80, 0); c.quadraticCurveTo(-86, -90, 0, -94); c.quadraticCurveTo(86, -90, 80, 0); c.quadraticCurveTo(54, -54, 0, -56); c.quadraticCurveTo(-54, -54, -80, 0); c.closePath(); }, cab) }, { s: 0.92 + (i % 3) * 0.05, olho: 0.9, cab: 0.9 }); P.d.volume = true; return P; };

// ================== "25 anos" — protagonista (padrão novo) ==================
const CAB_JOVEM = '#16131a';
const cabJovem = (c) => { shape(c, c => { c.moveTo(-84, 6); c.lineTo(-96, -34); c.lineTo(-82, -48); c.lineTo(-92, -82); c.lineTo(-56, -84); c.lineTo(-52, -116); c.lineTo(-20, -96); c.lineTo(4, -122); c.lineTo(24, -96); c.lineTo(62, -110); c.lineTo(58, -74); c.lineTo(94, -62); c.lineTo(84, 6); c.lineTo(70, -30); c.lineTo(46, -44); c.lineTo(32, -62); c.lineTo(12, -44); c.lineTo(-10, -62); c.lineTo(-26, -40); c.lineTo(-56, -52); c.closePath(); }, CAB_JOVEM); ellipse(c, -30, -86, 22, 6, 'rgba(255,255,255,0.14)', { stroke: null }, -0.3); };
// JOVEM (~20 anos): cabelo preto curto bagunçado, olhos castanhos, olheiras, magro, camiseta preta, jeans, tênis simples
export const jovem = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#1c1b21', perna: '#3e5f94', sapato: '#e8e6e0', olhos: '#5a3418', sob: CAB_JOVEM, largura: 50, cabeloFrente: cabJovem,
  extra: (c) => shape(c, c => { c.moveTo(-24, -236); c.quadraticCurveTo(0, -218, 24, -236); }, null, { stroke: '#3a3842', lw: 6 }) }, { olheira: 'rgba(110,100,150,0.55)', s: 1.0, olho: 1.0, blush: 0.12, cab: 0.98 });
  P.d.volume = true; P.d.sola = '#9a9aa4'; return P; };
// nuca (ele de costas): cobre o rosto com o cabelo
export function nucaJovem(c, P) { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1); circle(c, hx, hy, r, '#fbf7ef', { lw: 6 }); shape(c, cc => { cc.arc(hx, hy - 4 * P.s, r + 3, Math.PI * 0.92, Math.PI * 2.08); cc.quadraticCurveTo(hx, hy + r * 0.25, hx - r - 2, hy + r * 0.1); cc.closePath(); }, CAB_JOVEM, { lw: 5 }); for (const s of [-1, 1]) ellipse(c, hx + s * r * 0.98, hy + 8 * P.s, 10 * P.s, 16 * P.s, '#fbf7ef', { lw: 4 }); }

// ================== "A última mensagem" (padrão novo, cabeça branca) ==================
const PELE_N = '#fbf7ef';
const cabRaspado = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, -6); cc.quadraticCurveTo(-88, -92, 0, -96); cc.quadraticCurveTo(88, -92, 80, -6); cc.quadraticCurveTo(70, -52, 0, -58); cc.quadraticCurveTo(-70, -52, -80, -6); cc.closePath(); }, cor, { lw: 5 }); for (let i = 0; i < 9; i++) line(c, [[-56 + i * 14, -70 - Math.abs(i - 4) * 2], [-54 + i * 14, -64 - Math.abs(i - 4) * 2]], 'rgba(255,255,255,0.12)', 3); };
// camuflado verde: manchas sobre a farda
function camuflado(c) { c.save(); c.beginPath(); c.moveTo(-40, -234); c.quadraticCurveTo(0, -246, 40, -234); c.lineTo(52, -204); c.lineTo(46, -150); c.lineTo(52, -126); c.lineTo(-52, -126); c.lineTo(-46, -150); c.lineTo(-52, -204); c.closePath(); c.clip();
  for (const [x, y, rx, ry, cor] of [[-26, -220, 18, 10, '#4a5a32'], [18, -200, 22, 12, '#7a7a52'], [-10, -170, 20, 9, '#3a4428'], [30, -150, 16, 10, '#4a5a32'], [-34, -146, 16, 8, '#7a7a52'], [6, -136, 18, 7, '#3a4428'], [36, -228, 12, 7, '#3a4428']]) ellipse(c, x, y, rx, ry, cor, { stroke: null }, 0.4);
  c.restore(); rrect(c, -50, -142, 100, 14, 4, '#2a2a22', { lw: 3 }); line(c, [[0, -236], [0, -130]], 'rgba(0,0,0,0.25)', 3); for (const sx of [-1, 1]) rrect(c, sx * 30 - 12, -214, 24, 20, 3, '#5a6a3a', { lw: 3 }); }
// LUCAS (19): cabelo preto bem curto, olhos castanhos, magro e atlético, uniforme camuflado verde
export const lucasSoldado = () => { const P = adulto({ pele: PELE_N, roupa: '#5f6e3e', perna: '#56643a', sapato: '#1e1c1a', olhos: '#5a3418', sob: '#141216', curta: false, largura: 52, cabeloFrente: cabRaspado('#141216'), extra: camuflado }, { s: 1.0, olho: 1.0, blush: 0.15, cab: 0.96 });
  P.d.volume = true; P.d.manga = '#56643a'; return P; };
// LUCAS de roupa comum (em casa): camiseta cinza, jeans
export const lucasCasa = () => { const P = adulto({ pele: PELE_N, roupa: '#6a7280', perna: '#3e5f94', sapato: '#2a2a30', olhos: '#5a3418', sob: '#141216', largura: 52, cabeloFrente: cabRaspado('#141216') }, { s: 1.0, olho: 1.0, blush: 0.15, cab: 0.96 }); P.d.volume = true; return P; };
// LUCAS criança (~8)
export const lucasMenino = () => { const P = menino({ s: 0.68, pele: PELE_N, roupa: '#e2473a', bermudaCor: '#3a6ab0', chinelo: '#f2f2ea', olhos: '#5a3418', cabelo: cabeloMenino('#141216') }); P.d.volume = true; return P; };
// PAI (~45): cabelo preto curto com fios grisalhos, bigode, camisa xadrez vermelha, jeans
const cabPaiN = (c) => { shape(c, cc => { cc.moveTo(-82, 0); cc.quadraticCurveTo(-90, -96, 0, -100); cc.quadraticCurveTo(90, -96, 82, 0); cc.quadraticCurveTo(72, -50, 20, -60); cc.quadraticCurveTo(-40, -64, -82, 0); cc.closePath(); }, '#1e1a1a', { lw: 5 }); for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 82, 0); cc.quadraticCurveTo(s * 86, -30, s * 74, -44); cc.lineTo(s * 66, -10); cc.closePath(); }, '#9a9aa2', { stroke: null }); };
function xadrez(c) { c.save(); c.beginPath(); c.moveTo(-40, -234); c.quadraticCurveTo(0, -246, 40, -234); c.lineTo(52, -204); c.lineTo(46, -150); c.lineTo(56, -126); c.lineTo(-56, -126); c.lineTo(-46, -150); c.lineTo(-52, -204); c.closePath(); c.clip(); for (let x = -60; x < 60; x += 24) line(c, [[x, -250], [x, -110]], 'rgba(40,10,10,0.35)', 8); for (let y = -240; y < -110; y += 24) line(c, [[-60, y], [60, y]], 'rgba(40,10,10,0.3)', 8); c.restore(); poly(c, [[-18, -238], [0, -220], [18, -238]], '#8a2a2a', { lw: 3 }); for (let y = -214; y < -130; y += 22) circle(c, 0, y, 3.5, '#f2e8d8', { stroke: null }); }
export const pai = () => { const P = adulto({ pele: PELE_N, roupa: '#b83a32', perna: '#3e5070', sapato: '#4a3424', olhos: '#4a2c18', sob: '#1e1a1a', curta: false, largura: 60, cabeloFrente: cabPaiN, extra: xadrez }, { s: 1.06, olho: 0.88, blush: 0.1, cab: 0.9, bigode: '#1e1a1a', rugas: true });
  P.d.volume = true; P.d.manga = '#b83a32'; return P; };
// MÃE (~45): cabelo castanho preso em coque, cardigã lilás, saia azul
const cabMaeN = (c) => { circle(c, 0, -104, 30, '#5a3420', { lw: 5 }); shape(c, cc => { cc.moveTo(-84, 30); cc.quadraticCurveTo(-96, -96, 0, -98); cc.quadraticCurveTo(96, -96, 84, 30); cc.quadraticCurveTo(76, -44, 0, -58); cc.quadraticCurveTo(-76, -44, -84, 30); cc.closePath(); }, '#5a3420', { lw: 5 }); line(c, [[-30, -80], [10, -90]], 'rgba(255,255,255,0.15)', 5); };
export const maeLucas = () => { const P = adulto({ pele: PELE_N, roupa: '#9a7ab8', perna: PELE_N, sapato: '#5a3a2a', olhos: '#4a2a1a', sob: '#4a2a18', barra: -84, largura: 76, cabeloFrente: cabMaeN,
  extra: (c) => { rrect(c, -50, -160, 100, 70, 10, '#e8e2d6', { lw: 4 }); } }, { s: 0.96, olho: 0.9, blush: 0.2, cab: 0.9, brincos: '#e8c860' }); P.d.volume = true; P.d.manga = '#9a7ab8'; return P; };

// ================== HÉRACLES (padrão novo, cabeça branca) ==================
const PELE_G = '#fbf7ef';
// capuz de pele de leão: cabeça do leão por cima da cabeça dele, juba dourada e franja escura
const capuzLeao = (c) => {
  for (let i = 0; i < 13; i++) { const a = Math.PI * (0.92 + i * 0.097), r = 104 + (i % 2) * 16; poly(c, [[Math.cos(a - 0.14) * 70, -20 + Math.sin(a - 0.14) * 70], [Math.cos(a) * r, -20 + Math.sin(a) * r], [Math.cos(a + 0.14) * 70, -20 + Math.sin(a + 0.14) * 70]], '#8a4a1a', { lw: 4 }); }
  shape(c, cc => { cc.moveTo(-84, -4); cc.quadraticCurveTo(-92, -100, 0, -108); cc.quadraticCurveTo(92, -100, 84, -4); cc.quadraticCurveTo(60, -40, 0, -44); cc.quadraticCurveTo(-60, -40, -84, -4); cc.closePath(); }, '#d8a040', { lw: 5 });
  for (const s of [-1, 1]) { circle(c, s * 58, -92, 18, '#d8a040', { lw: 4 }); ellipse(c, s * 26, -70, 12, 7, '#3a1a0a', { stroke: null }); }
  ellipse(c, 0, -52, 26, 16, '#f0d090', { lw: 3 }); poly(c, [[-9, -58], [9, -58], [0, -50]], '#3a1a0a', { stroke: null });
  for (let k = -3; k <= 3; k++) if (k) poly(c, [[k * 13 - 6, -40], [k * 13, -26 - (Math.abs(k) === 3 ? 6 : 0)], [k * 13 + 6, -40]], '#ffffff', { lw: 2 });
  shape(c, cc => { cc.moveTo(-70, -16); cc.quadraticCurveTo(-40, -40, 0, -36); cc.quadraticCurveTo(40, -40, 70, -16); cc.quadraticCurveTo(40, -26, 0, -26); cc.quadraticCurveTo(-40, -26, -70, -16); cc.closePath(); }, '#1c1412', { stroke: null });
};
function vesteHeracles(c) {
  shape(c, cc => { cc.moveTo(-40, -234); cc.quadraticCurveTo(-10, -240, 10, -232); cc.lineTo(-30, -150); cc.lineTo(-48, -152); cc.closePath(); }, PELE_G, { lw: 4 });   // ombro nu
  for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 8, -214); cc.quadraticCurveTo(s * 30, -190, s * 42, -206); }, null, { stroke: 'rgba(60,20,10,0.35)', lw: 4 });
  line(c, [[-40, -232], [40, -150]], '#6a4424', 12);
  rrect(c, -54, -160, 108, 24, 6, '#c8963a', { lw: 4 }); circle(c, 0, -148, 10, '#f0d070', { lw: 3 });
  for (let i = 0; i < 5; i++) rrect(c, -50 + i * 21, -136, 18, 30, 4, '#8a5a2a', { lw: 3 });
  for (const s of [-1, 1]) { ellipse(c, s * 24, -238, 22, 14, '#d8a040', { lw: 4 }); for (let k = -1; k <= 1; k++) line(c, [[s * 24 + k * 8, -230], [s * 24 + k * 8, -222]], '#ffffff', 3); }
}
export const heracles = () => { const P = adulto({ pele: PELE_G, roupa: '#8a2e24', perna: PELE_G, sapato: '#6a4a2a', olhos: '#4a2c18', sob: '#1c1412', curta: true, largura: 70, barra: -104, cabeloFrente: capuzLeao, extra: vesteHeracles }, { barba: '#1c1412', s: 1.14, olho: 0.86, cab: 0.92, blush: 0.08 });
  P.d.volume = true; P.d.capa = '#b07a2e'; P.d.sola = '#3a2414'; return P; };
export const clava = (rot = -0.5) => (c, s) => { c.save(); c.rotate(rot * s); shape(c, cc => { cc.moveTo(-10, 30); cc.lineTo(10, 30); cc.lineTo(26, -170); cc.quadraticCurveTo(0, -200, -26, -170); cc.closePath(); }, '#7a4a24', { lw: 5 }); for (const [x, y] of [[-14, -120], [12, -150], [-6, -70], [16, -90]]) circle(c, x, y, 7, '#5a3418', { lw: 3 }); c.restore(); };
export const tocha = () => (c, s, t) => { c.save(); c.rotate(-0.2 * s); rrect(c, -8, -110, 16, 120, 4, '#6a4424', { lw: 4 }); c.restore(); c.save(); c.translate(-Math.sin(0.2 * s) * 110 * s, -105); const f = 1 + 0.15 * Math.sin(t * 14); glow(c, 0, -30, 110, '#ffb030', 0.7); shape(c, cc => { cc.moveTo(-20, 0); cc.quadraticCurveTo(-22, -40, 0, -70 * f); cc.quadraticCurveTo(22, -40, 20, 0); cc.closePath(); }, '#ffb030', { lw: 3 }); ellipse(c, 0, -18, 9, 16, '#fff0a0', { stroke: null }); c.restore(); };
export const corrente = () => (c, s, t) => { for (let k = 0; k < 6; k++) ellipse(c, s * (k * 16), 10 + k * 14 + Math.sin(t * 3 + k) * 3, 9, 14, null, { stroke: '#9aa0aa', lw: 5 }); };
export const cavalinhoMao = () => (c) => { c.save(); c.scale(0.55, 0.55); rrect(c, -50, -40, 100, 40, 14, '#c8904a', { lw: 6 }); rrect(c, 30, -100, 30, 70, 10, '#c8904a', { lw: 6 }); ellipse(c, 60, -104, 30, 18, '#c8904a', { lw: 6 }); for (const k of [-34, 34]) { line(c, [[k, 0], [k, 20]], '#8a5a2a', 10); circle(c, k, 28, 12, '#6a4a2a', { lw: 4 }); } c.restore(); };
// ZEUS: cabelo e barba brancos, coroa de louros, manto branco com faixa dourada
const cabZeus = (c) => { shape(c, cc => { cc.moveTo(-86, 20); cc.quadraticCurveTo(-100, -100, 0, -106); cc.quadraticCurveTo(100, -100, 86, 20); cc.quadraticCurveTo(76, -40, 30, -54); cc.quadraticCurveTo(0, -40, -30, -54); cc.quadraticCurveTo(-76, -40, -86, 20); cc.closePath(); }, '#eceaf2', { lw: 5 }); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + i * 0.1); ellipse(c, Math.cos(a) * 84, -14 + Math.sin(a) * 84, 16, 8, '#e0b030', { lw: 3 }, a + Math.PI / 2); } };
export const zeus = () => { const P = adulto({ pele: PELE_G, roupa: '#f4f0e6', perna: '#f4f0e6', sapato: '#c8a040', olhos: '#3a5a8a', sob: '#d8d8e0', curta: true, largura: 96, barra: -10, cabeloFrente: cabZeus, extra: (c) => { line(c, [[40, -234], [-46, -40]], '#e0b030', 14); } }, { barba: '#b8b8c8', bigode: '#b8b8c8', s: 1.16, olho: 0.84, rugas: true, cab: 0.9 }); P.d.volume = true; P.d.capa = '#3a5aa8'; return P; };
export const raioMao = () => (c, s, t) => { c.save(); c.rotate(-0.3 * s); glow(c, 0, -80, 140, '#cfe4ff', 0.7 + 0.3 * Math.sin(t * 20)); poly(c, [[-10, 20], [14, -50], [-6, -50], [16, -140], [-22, -40], [0, -40], [-20, 20]], '#fff6b0', { lw: 4 }); c.restore(); };
// HERA: cabelo escuro longo, diadema dourado, vestido branco-lilás com faixa roxa
const cabHeraT = (c, P) => { const [x, y] = [0, -300]; shape(c, cc => { cc.moveTo(-70, -330); cc.quadraticCurveTo(-110, -200, -80, -150); cc.lineTo(80, -150); cc.quadraticCurveTo(110, -200, 70, -330); cc.closePath(); }, '#2a1a2a', { lw: 5 }); };
const cabHera = (c) => { shape(c, cc => { cc.moveTo(-90, 40); cc.quadraticCurveTo(-104, -100, 0, -104); cc.quadraticCurveTo(104, -100, 90, 40); cc.quadraticCurveTo(80, -30, 30, -56); cc.quadraticCurveTo(0, -46, -30, -56); cc.quadraticCurveTo(-80, -30, -90, 40); cc.closePath(); }, '#2a1a2a', { lw: 5 }); shape(c, cc => { cc.moveTo(-70, -70); cc.lineTo(-40, -112); cc.lineTo(-20, -86); cc.lineTo(0, -126); cc.lineTo(20, -86); cc.lineTo(40, -112); cc.lineTo(70, -70); cc.quadraticCurveTo(0, -86, -70, -70); cc.closePath(); }, '#f0c040', { lw: 4 }); circle(c, 0, -100, 8, '#9a3ad8', { lw: 3 }); };
export const hera = () => { const P = adulto({ pele: PELE_G, roupa: '#ece4f4', perna: '#ece4f4', sapato: '#c8a040', olhos: '#6a2a8a', sob: '#2a1a2a', curta: true, largura: 100, barra: -10, cabeloFrente: cabHera, cabeloTras: cabHeraT, extra: (c) => { line(c, [[-40, -234], [46, -40]], '#7a2aa8', 16); rrect(c, -50, -160, 100, 18, 6, '#e0b030', { lw: 3 }); } }, { batom: '#a02a5a', brincos: '#e8c040', s: 1.05, olho: 0.88, cab: 0.9 }); P.d.volume = true; P.d.capa = '#5a2a8a'; return P; };
// MÉGARA (esposa) e os dois filhos
const cabMegara = (c) => { shape(c, cc => { cc.moveTo(-88, 60); cc.quadraticCurveTo(-100, -100, 0, -102); cc.quadraticCurveTo(100, -100, 88, 60); cc.quadraticCurveTo(76, -30, 0, -54); cc.quadraticCurveTo(-76, -30, -88, 60); cc.closePath(); }, '#6a3a1a', { lw: 5 }); shape(c, cc => { cc.moveTo(-80, -40); cc.quadraticCurveTo(0, -80, 80, -40); }, null, { stroke: '#e0b030', lw: 8 }); };
export const megara = () => { const P = adulto({ pele: PELE_G, roupa: '#2f8a86', perna: '#2f8a86', sapato: '#8a5a3a', olhos: '#4a2a1a', sob: '#6a3a1a', curta: true, largura: 90, barra: -30, cabeloFrente: cabMegara }, { brincos: '#e8c040', s: 0.98, olho: 0.9, blush: 0.25, cab: 0.88 }); P.d.volume = true; return P; };
export const filhoH = (i) => { const P = menino({ s: i ? 0.56 : 0.64, pele: PELE_G, roupa: i ? '#6a9ad0' : '#d8a040', bermudaCor: i ? '#4a6a9a' : '#a8702a', chinelo: '#8a5a3a', olhos: '#4a2c18', cabelo: cabeloMenino(i ? '#6a3a1a' : '#1c1412') }); P.d.volume = true; return P; };
// ATLAS: titã enorme, barba cinza, pele de pedra clara
export const atlas = () => { const P = adulto({ pele: '#e8e0d4', roupa: '#5a5a6a', perna: '#e8e0d4', sapato: '#4a4a52', olhos: '#3a3a4a', sob: '#7a7a82', curta: true, largura: 80, barra: -90, cabeloFrente: (c) => shape(c, cc => { cc.moveTo(-84, 0); cc.quadraticCurveTo(-92, -96, 0, -100); cc.quadraticCurveTo(92, -96, 84, 0); cc.quadraticCurveTo(54, -54, 0, -56); cc.quadraticCurveTo(-54, -54, -84, 0); cc.closePath(); }, '#8a8a92', { lw: 5 }) }, { barba: '#8a8a92', rugas: true, s: 1.1, olho: 0.78, cab: 0.9 }); P.d.volume = true; return P; };

// ================== TÊNIS NO FIO (padrão novo, cabeça branca) ==================
const PELE_T = '#fbf7ef';
// moletom com capuz levantado: capuz atrás da cabeça + bordas na frente
const capuzTras = (cor) => (c) => { circle(c, 0, -296, 96, cor, { lw: 5 }); };
const capuzFrente = (cor, cab) => (c) => { if (cab) shape(c, cc => { cc.moveTo(-64, -40); cc.quadraticCurveTo(0, -80, 64, -40); cc.quadraticCurveTo(0, -60, -64, -40); cc.closePath(); }, cab, { stroke: null }); shape(c, cc => { cc.arc(0, 4, 96, Math.PI * 0.8, Math.PI * 2.2); cc.arc(0, 4, 74, Math.PI * 2.2, Math.PI * 0.8, true); cc.closePath(); }, cor, { lw: 5 }); for (const s of [-1, 1]) line(c, [[s * 20, 70], [s * 24, 120]], '#e8e4dc', 4); };
function moletom(cor) { return (c) => { rrect(c, -34, -190, 68, 36, 10, null, { stroke: 'rgba(0,0,0,0.25)', lw: 4 }); line(c, [[-30, -150], [30, -150]], 'rgba(0,0,0,0.2)', 4); }; }
export const jovemCapuz = (i) => { const cores = ['#2a2c36', '#3a4a6a', '#4a2a2e', '#2e4a3a'], cabs = ['#141216', '#2a1a10', '#141216', '#3a2414'], cor = cores[i % 4];
  const P = adulto({ pele: PELE_T, roupa: cor, perna: ['#2a3a5a', '#1e1e24', '#3a4a6a', '#2a2a30'][i % 4], sapato: ['#e8e4dc', '#d84a3a', '#f0f0ea', '#2a2a30'][i % 4], olhos: '#3a2414', sob: cabs[i % 4], curta: false, largura: 60, barra: -112, cabeloFrente: capuzFrente(cor, cabs[i % 4]), cabeloTras: capuzTras(mix(cor, '#000', 0.2)), extra: moletom(cor) }, { s: 1.0 - (i % 2) * 0.04, olho: 0.86, cab: 0.86, blush: 0.06 });
  P.d.volume = true; P.d.manga = cor; return P; };
// PEDRO: boné vermelho virado para trás, camiseta verde, bermuda
const bone = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, -16); cc.quadraticCurveTo(-86, -100, 0, -102); cc.quadraticCurveTo(86, -100, 80, -16); cc.quadraticCurveTo(0, -40, -80, -16); cc.closePath(); }, cor, { lw: 5 }); rrect(c, 50, -50, 70, 20, 10, mix(cor, '#000', 0.2), { lw: 4 }); circle(c, 0, -100, 7, mix(cor, '#000', 0.25), { lw: 2 }); line(c, [[-70, -14], [-82, 10]], '#1e1410', 8); };
export const pedro = () => { const P = menino({ s: 0.9, pele: PELE_T, roupa: '#3aa060', bermudaCor: '#3a5a8a', chinelo: '#f2f2ea', olhos: '#4a2c18', cabelo: bone('#d83a3a') }); P.d.volume = true; return P; };
// DUDU: cabelo cacheado, camiseta amarela
export const dudu = () => { const P = menino({ s: 0.86, pele: PELE_T, roupa: '#f4c430', bermudaCor: '#2a2a34', chinelo: '#3a7ad8', olhos: '#2a1a10', cabelo: cacheado('#1e140e') }); P.d.volume = true; return P; };
// SEU ROBERTO (~45): cabelo curto grisalho, barba grisalha, jaqueta marrom
export const roberto = () => { const P = adulto({ pele: PELE_T, roupa: '#7a5a3e', perna: '#3a4258', sapato: '#3a2a20', olhos: '#4a2c18', sob: '#6a6a70', curta: false, largura: 60, barra: -112, cabeloFrente: (c) => { shape(c, cc => { cc.moveTo(-82, 0); cc.quadraticCurveTo(-90, -96, 0, -100); cc.quadraticCurveTo(90, -96, 82, 0); cc.quadraticCurveTo(66, -54, 0, -58); cc.quadraticCurveTo(-66, -54, -82, 0); cc.closePath(); }, '#7a7a80', { lw: 5 }); },
  extra: (c) => { line(c, [[0, -236], [0, -126]], '#4a3424', 4); for (const s of [-1, 1]) rrect(c, s * 28 - 12, -196, 24, 16, 3, '#6a4a30', { lw: 3 }); } }, { barba: '#8a8a90', rugas: true, s: 1.04, olho: 0.84, cab: 0.88 }); P.d.volume = true; P.d.manga = '#7a5a3e'; return P; };
// PASSANTE: moletom azul com capuz abaixado e mochila
export const passante = () => { const P = adulto({ pele: PELE_T, roupa: '#3a6ab8', perna: '#2a3448', sapato: '#f2f2ec', olhos: '#4a2c18', sob: '#1e1410', curta: false, largura: 56, cabeloFrente: cabeloMenino('#1e1410'), extra: (c) => { shape(c, cc => { cc.moveTo(-40, -236); cc.quadraticCurveTo(0, -210, 40, -236); }, null, { stroke: '#2a4a88', lw: 10 }); for (const s of [-1, 1]) line(c, [[s * 30, -232], [s * 36, -150]], '#2a2a30', 7); } }, { s: 1.0, olho: 0.9, cab: 0.86, blush: 0.15 }); P.d.volume = true; P.d.manga = '#3a6ab8'; return P; };

// ================== ZERO DIGNIDADE — shopping (padrão novo, cabeça branca) ==================
const PELE_H = '#fbf7ef';
// cabelo castanho levemente bagunçado
const cabBagunca = (cor) => (c) => { shape(c, cc => { cc.moveTo(-82, 8); cc.quadraticCurveTo(-96, -60, -70, -84); cc.lineTo(-58, -106); cc.lineTo(-34, -94); cc.lineTo(-14, -118); cc.lineTo(8, -98); cc.lineTo(34, -116); cc.lineTo(48, -92); cc.lineTo(76, -96); cc.quadraticCurveTo(98, -50, 82, 8); cc.quadraticCurveTo(74, -34, 50, -44); cc.lineTo(30, -58); cc.lineTo(10, -42); cc.lineTo(-12, -60); cc.lineTo(-32, -42); cc.quadraticCurveTo(-64, -46, -82, 8); cc.closePath(); }, cor, { lw: 5 }); shape(c, cc => { cc.moveTo(-6, -98); cc.quadraticCurveTo(10, -140, 30, -128); cc.quadraticCurveTo(14, -122, 12, -100); cc.closePath(); }, cor, { lw: 4 }); ellipse(c, -30, -80, 20, 6, 'rgba(255,255,255,0.16)', { stroke: null }, -0.3); };
// estampa simples na camiseta (sem texto)
const estampa = (c) => { circle(c, 0, -196, 22, '#f6d04a', { lw: 4 }); poly(c, [[-10, -200], [0, -214], [10, -200], [0, -186]], '#e2473a', { stroke: null }); };
// CARA (~25): cabelo castanho bagunçado, camiseta laranja, jeans, tênis branco
export const cara = () => { const P = adulto({ pele: PELE_H, roupa: '#e8742a', perna: '#3e5f94', sapato: '#f4f2ec', olhos: '#5a3418', sob: '#3a2416', curta: true, largura: 58, cabeloFrente: cabBagunca('#4a2e1a'), extra: estampa }, { s: 1.0, olho: 0.98, cab: 0.94, blush: 0.14 });
  P.d.volume = true; P.d.sola = '#c8c0b0'; return P; };
// CRIANÇA (~7): cabelo cacheado, camiseta turquesa
export const criancaS = () => { const P = menino({ s: 0.6, pele: PELE_H, roupa: '#2fb5a5', bermudaCor: '#e2a040', chinelo: '#e2473a', olhos: '#3a2214', cabelo: cacheado('#1e140e') }); P.d.volume = true; return P; };
// CASAL: ele de camisa azul-clara, ela de vestido vinho com cabelo preso
export const casalEle = () => { const P = adulto({ pele: PELE_H, roupa: '#7ab0e0', perna: '#2a2f45', sapato: '#3a2a20', olhos: '#3a2a1e', sob: '#141216', curta: true, largura: 56, cabeloFrente: (c) => shape(c, cc => { cc.moveTo(-82, -4); cc.quadraticCurveTo(-84, -94, 0, -98); cc.quadraticCurveTo(84, -94, 82, -4); cc.quadraticCurveTo(50, -60, 0, -60); cc.quadraticCurveTo(-50, -60, -82, -4); cc.closePath(); }, '#141216', { lw: 5 }) }, { s: 1.02, olho: 0.86, cab: 0.88, barba: '#141216' }); P.d.volume = true; return P; };
export const casalEla = () => { const P = adulto({ pele: PELE_H, roupa: '#9a2a4a', perna: PELE_H, sapato: '#2a1a20', olhos: '#3a2a1e', sob: '#3a2414', barra: -64, largura: 80, curta: true, cabeloFrente: (c) => { circle(c, 40, -100, 26, '#6a3a1a', { lw: 5 }); shape(c, cc => { cc.moveTo(-84, 20); cc.quadraticCurveTo(-96, -96, 0, -98); cc.quadraticCurveTo(96, -96, 84, 20); cc.quadraticCurveTo(70, -46, 0, -58); cc.quadraticCurveTo(-70, -46, -84, 20); cc.closePath(); }, '#6a3a1a', { lw: 5 }); } }, { s: 0.96, olho: 0.9, cab: 0.88, batom: '#a02a4a', brincos: '#e8c040', blush: 0.2 }); P.d.volume = true; return P; };
// SENHORA (~70): coque grisalho, óculos, casaquinho roxo, bolsa
export const senhora = () => { const P = adulto({ pele: PELE_H, roupa: '#6a4a8a', perna: PELE_H, sapato: '#3a2a20', olhos: '#4a3a3a', sob: '#a8a8b0', barra: -60, largura: 84, curta: false, cabeloFrente: (c) => { circle(c, 0, -106, 30, '#cfcfd6', { lw: 5 }); shape(c, cc => { cc.moveTo(-80, 6); cc.quadraticCurveTo(-90, -92, 0, -94); cc.quadraticCurveTo(90, -92, 80, 6); cc.quadraticCurveTo(64, -50, 0, -56); cc.quadraticCurveTo(-64, -50, -80, 6); cc.closePath(); }, '#cfcfd6', { lw: 5 }); },
  extra: (c) => { rrect(c, -46, -150, 92, 16, 6, '#e8e2d6', { stroke: null, alpha: 0.5 }); } }, { s: 0.9, olho: 0.84, cab: 0.9, rugas: true, oculos: '#3a2a3a', batom: '#9a3a5a', brincos: '#e8e2d6' }); P.d.volume = true; P.d.manga = '#6a4a8a'; return P; };
export const bolsa = () => (c) => { line(c, [[0, 0], [-10, 40]], '#5a3a2a', 4); line(c, [[0, 0], [14, 40]], '#5a3a2a', 4); rrect(c, -30, 36, 60, 46, 10, '#8a4a3a', { lw: 4 }); circle(c, 0, 50, 5, '#e8c040', { stroke: null }); };
// FUNCIONÁRIO DA LIMPEZA: uniforme cinza-azulado, boné, rodo
export const funcionario = () => { const P = adulto({ pele: PELE_H, roupa: '#4a6a8a', perna: '#2a3a4e', sapato: '#1e1e24', olhos: '#3a2a1e', sob: '#2a1a10', curta: true, largura: 58, cabeloFrente: (c) => { shape(c, cc => { cc.moveTo(-80, -16); cc.quadraticCurveTo(-86, -100, 0, -102); cc.quadraticCurveTo(86, -100, 80, -16); cc.quadraticCurveTo(0, -40, -80, -16); cc.closePath(); }, '#2a4a6a', { lw: 5 }); rrect(c, -120, -40, 70, 20, 10, '#1e3a56', { lw: 4 }); },
  extra: (c) => { rrect(c, 14, -214, 28, 18, 4, '#f4c430', { lw: 3 }); line(c, [[-50, -160], [50, -160]], '#f4c430', 6); } }, { s: 1.0, olho: 0.82, cab: 0.88, bigode: '#2a1a10' }); P.d.volume = true; return P; };
export const rodo = () => (c, s) => { c.save(); c.rotate(0.15 * s); line(c, [[0, -60], [0, 230]], '#c8a040', 8); rrect(c, -60, 226, 120, 18, 6, '#3a3a44', { lw: 4 }); c.restore(); };

// ---------- o hambúrguer e o copo ----------
// hambúrguer em pé (centro em 0,0), mordida opcional à direita
const _burgerCache = {};
export function burger(c, s = 1, mordida = 1) {   // desenhado uma vez num canvas próprio (a mordida recorta só o lanche)
  const k = mordida ? 1 : 0;
  if (!_burgerCache[k]) { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 560; const x = cv.getContext('2d'); x.scale(4, 4); x.translate(80, 74); burger0(x, 1, k); _burgerCache[k] = cv; }
  c.drawImage(_burgerCache[k], -80 * s, -74 * s, 160 * s, 140 * s);
}
function burger0(c, s = 1, mordida = 1) {
  c.save(); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-58, 18); cc.quadraticCurveTo(-60, 40, 0, 42); cc.quadraticCurveTo(60, 40, 58, 18); cc.closePath(); }, '#d89a4a', { lw: 4 });    // pão de baixo
  shape(c, cc => { cc.moveTo(-64, 14); for (let k = 0; k <= 8; k++) cc.lineTo(-64 + k * 16, 14 + (k % 2 ? 10 : 0)); cc.lineTo(64, 6); cc.lineTo(-64, 6); cc.closePath(); }, '#5aa83a', { lw: 3 });   // alface
  rrect(c, -60, -10, 120, 22, 10, '#6a3a1e', { lw: 4 });   // carne
  poly(c, [[-62, -10], [62, -10], [44, 6], [20, -2], [-10, 8], [-40, -2]], '#f6c030', { lw: 3 });   // queijo derretendo
  ellipse(c, 0, -12, 52, 6, '#d83a2a', { lw: 3 });   // tomate / molho
  shape(c, cc => { cc.moveTo(-60, -14); cc.quadraticCurveTo(-62, -64, 0, -66); cc.quadraticCurveTo(62, -64, 60, -14); cc.closePath(); }, '#e2a24a', { lw: 4 });   // pão de cima
  for (const [x, y] of [[-30, -44], [-8, -54], [14, -46], [34, -38], [-16, -32], [8, -30]]) ellipse(c, x, y, 4, 2.5, '#fff6dc', { stroke: null }, 0.5);
  ellipse(c, -24, -52, 16, 6, 'rgba(255,255,255,0.3)', { stroke: null }, -0.3);
  if (mordida) { c.save(); c.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of [[66, -40, 18], [70, -14, 20], [66, 12, 18]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore(); for (const [x, y, r] of [[66, -40, 18], [70, -14, 20], [66, 12, 18]]) shape(c, cc => cc.arc(x, y, r, Math.PI * 0.6, Math.PI * 1.4), null, { lw: 4 }); }
  c.restore();
}
export const burgerMao = (rot = 0, s = 0.8) => (c, side) => { c.save(); c.translate(side * 6, -26); c.rotate(rot * side); burger(c, s); c.restore(); };
export function copoRefri(c, s = 1, tampa = true) {
  c.save(); c.scale(s, s);
  shape(c, cc => { cc.moveTo(-34, -90); cc.lineTo(34, -90); cc.lineTo(26, 20); cc.lineTo(-26, 20); cc.closePath(); }, '#e2473a', { lw: 4 });
  shape(c, cc => { cc.moveTo(-31, -50); cc.lineTo(31, -50); cc.lineTo(29, -20); cc.lineTo(-29, -20); cc.closePath(); }, '#ffffff', { stroke: null });
  circle(c, 0, -35, 9, '#e2473a', { stroke: null });
  if (tampa) { rrect(c, -38, -100, 76, 14, 6, '#f2f2ec', { lw: 4 }); line(c, [[8, -100], [20, -160]], '#f4c430', 8); line(c, [[8, -100], [20, -160]], OUT, 2); }
  c.restore();
}
export const copoMao = (s = 0.75) => (c, side) => { c.save(); c.translate(side * 4, -10); copoRefri(c, s); c.restore(); };

// ================== MÃE (padrão novo, cabeça branca) ==================
const PELE_M = '#fbf7ef', CAB_MAE = '#4a2a18', CAB_FI = '#1e1410';
// cabelo da mãe: ondulado até o ombro, preso com uma presilha; mecha grisalha quando mais velha
const cabMaeTras = (c, p) => { shape(c, cc => { cc.moveTo(-92, -290); cc.quadraticCurveTo(-120, -200, -96, -170); cc.quadraticCurveTo(-60, -150, -40, -180); cc.lineTo(40, -180); cc.quadraticCurveTo(60, -150, 96, -170); cc.quadraticCurveTo(120, -200, 92, -290); cc.closePath(); }, CAB_MAE, { lw: 5 }); };
const cabMaeFrente = (c, p) => { shape(c, cc => { cc.moveTo(-88, 30); cc.quadraticCurveTo(-100, -96, 0, -100); cc.quadraticCurveTo(100, -96, 88, 30); cc.quadraticCurveTo(84, -40, 40, -56); cc.quadraticCurveTo(10, -36, -20, -58); cc.quadraticCurveTo(-70, -50, -88, 30); cc.closePath(); }, CAB_MAE, { lw: 5 });
  if (p?.grisalho) shape(c, cc => { cc.moveTo(30, -96); cc.quadraticCurveTo(50, -80, 44, -56); cc.lineTo(30, -60); cc.quadraticCurveTo(34, -78, 20, -96); cc.closePath(); }, '#c8c8d0', { stroke: null });
  rrect(c, -64, -76, 34, 14, 6, '#e2473a', { lw: 3 }); ellipse(c, -20, -84, 22, 6, 'rgba(255,255,255,0.15)', { stroke: null }, -0.3); };
const blusaFlores = (c, p) => { for (const [x, y] of [[-26, -214], [22, -196], [-10, -170], [30, -228]]) { circle(c, x, y, 7, '#fbe0c0', { stroke: null }); circle(c, x, y, 3, '#f4c430', { stroke: null }); } if (p?.avental) { shape(c, cc => { cc.moveTo(-40, -190); cc.lineTo(40, -190); cc.lineTo(54, -60); cc.lineTo(-54, -60); cc.closePath(); }, '#f2ece0', { lw: 4 }); line(c, [[-40, -190], [-30, -236]], '#f2ece0', 5); line(c, [[40, -190], [30, -236]], '#f2ece0', 5); rrect(c, -24, -150, 48, 30, 6, '#e8dcc8', { lw: 3 }); } if (p?.uniforme) { shape(c, cc => { cc.moveTo(-46, -236); cc.lineTo(46, -236); cc.lineTo(54, -110); cc.lineTo(-54, -110); cc.closePath(); }, '#2f7fe0', { lw: 4 }); rrect(c, 14, -214, 30, 18, 4, '#fbf7ef', { lw: 3 }); } };
export const maeH = () => { const P = adulto({ pele: PELE_M, roupa: '#d8604a', perna: '#3a4a7a', sapato: '#5a3a2a', olhos: '#4a2a1a', sob: '#3a2014', curta: true, largura: 64, barra: -122, cabeloFrente: cabMaeFrente, cabeloTras: cabMaeTras, extra: blusaFlores }, { s: 0.98, olho: 0.92, cab: 0.9, blush: 0.22, batom: '#b04a4a', brincos: '#e8c860' });
  P.d.volume = true; const r = P.reset.bind(P); P.reset = () => { r(); P.avental = false; P.uniforme = false; P.grisalho = false; return P; }; return P; };
// FILHO: cabelo preto arrepiado, camiseta verde, jeans, tênis branco (adulto, adolescente e criança)
const estampaF = (c) => { rrect(c, -24, -214, 48, 34, 8, '#f4c430', { lw: 3 }); line(c, [[-12, -197], [12, -197]], '#3a9a6a', 4); };
export const filhoM = (blusa = false) => { const cor = blusa ? '#7a5ab8' : '#3a9a6a'; const P = adulto({ pele: PELE_M, roupa: cor, perna: '#34507a', sapato: '#f4f2ec', olhos: '#3a2414', sob: CAB_FI, curta: !blusa, largura: 58, cabeloFrente: cabeloMenino(CAB_FI), extra: blusa ? ((c) => { line(c, [[0, -236], [0, -126]], '#5a3a98', 4); shape(c, cc => { cc.moveTo(-40, -236); cc.quadraticCurveTo(0, -214, 40, -236); }, null, { stroke: '#5a3a98', lw: 10 }); }) : estampaF }, { s: 1.0, olho: 1.0, cab: 0.94, blush: 0.16 });
  P.d.volume = true; P.d.sola = '#c8c0b0'; if (blusa) P.d.manga = cor; return P; };
export const filhoTeen = () => { const P = menino({ s: 0.84, pele: PELE_M, roupa: '#3a9a6a', bermudaCor: '#34507a', chinelo: '#f4f2ec', olhos: '#3a2414', cabelo: cabeloMenino(CAB_FI), extra: estampaF }); P.d.volume = true; return P; };
export const filhoKid = () => { const P = menino({ s: 0.6, pele: PELE_M, roupa: '#3a9a6a', bermudaCor: '#e2a040', chinelo: '#2c78dc', olhos: '#3a2414', cabelo: cabeloMenino(CAB_FI) }); P.d.volume = true; return P; };

// ================== VÓ (padrão novo, cabeça branca) ==================
const CAB_VO = '#d4d4dc', CAB_VO2 = '#a8a0a0', CAB_NETO = '#2a1a12';
// coque grisalho preso, franja penteada de lado; mais escuro (salpicado) no passado
const cabVo = (c, p) => { const cor = p?.passado ? CAB_VO2 : CAB_VO;
  circle(c, 0, -104, 34, cor, { lw: 5 }); line(c, [[-22, -104], [22, -104]], 'rgba(0,0,0,0.12)', 3); rrect(c, 18, -132, 10, 34, 4, '#8a5ad8', { lw: 3 });
  shape(c, cc => { cc.moveTo(-82, 14); cc.quadraticCurveTo(-92, -94, 0, -96); cc.quadraticCurveTo(92, -94, 82, 14); cc.quadraticCurveTo(70, -40, 30, -52); cc.quadraticCurveTo(0, -66, -40, -48); cc.quadraticCurveTo(-74, -34, -82, 14); cc.closePath(); }, cor, { lw: 5 });
  for (const [x, y] of [[-40, -76], [0, -82], [40, -74]]) line(c, [[x - 14, y + 4], [x + 14, y - 4]], 'rgba(0,0,0,0.12)', 3); };
// vestido lilás de bolinhas, avental branco de babado (sempre), xale quando sai à porta
const vestidoVo = (c, p) => { for (const [x, y] of [[-30, -220], [16, -206], [-8, -176], [34, -186], [-36, -150], [22, -140], [-12, -100], [40, -90]]) circle(c, x, y, 6, '#f6e8f4', { stroke: null });
  shape(c, cc => { cc.moveTo(-40, -196); cc.lineTo(40, -196); cc.lineTo(58, -54); cc.quadraticCurveTo(0, -40, -58, -54); cc.closePath(); }, '#fbf6ee', { lw: 4 });
  for (let k = 0; k < 7; k++) circle(c, -50 + k * 16.6, -50, 8, '#fbf6ee', { lw: 3 });
  line(c, [[-40, -196], [-28, -236]], '#fbf6ee', 5); line(c, [[40, -196], [28, -236]], '#fbf6ee', 5);
  rrect(c, -26, -150, 52, 30, 8, '#f2e6d6', { lw: 3 }); circle(c, -6, -136, 5, '#e2473a', { stroke: null }); circle(c, 8, -134, 5, '#e2473a', { stroke: null }); };
export const vovo = () => { const P = adulto({ pele: PELE_M, roupa: '#9a6aa8', perna: PELE_M, sapato: '#6a4a3a', olhos: '#5a3a2a', sob: '#9a9aa2', barra: -40, largura: 82, curta: true, cabeloFrente: cabVo, extra: vestidoVo },
    { s: 0.9, olho: 0.86, cab: 0.92, blush: 0.32, rugas: true, oculos: '#8a5a3a', brincos: '#f2efe6' });
  P.d.volume = true; P.d.sola = null; const r = P.reset.bind(P); P.reset = () => { r(); P.passado = false; return P; }; return P; };
// NETO (~20): cabelo castanho-escuro com topete, moletomNeto azul com capuz, jeans, tênis branco. Barriga cheia opcional (P.barriga 0..1)
const moletomNeto = (c, p) => {
  if (p?.barriga > 0) { const b = p.barriga; ellipse(c, 0, -168, 50 + 22 * b, 40 + 18 * b, p.d.roupa, { lw: 5 }); ellipse(c, -16, -186, 18, 8, 'rgba(255,255,255,0.18)', { stroke: null }, -0.4); }
  shape(c, cc => { cc.moveTo(-40, -236); cc.quadraticCurveTo(0, -206, 40, -236); }, null, { stroke: '#2a5aa8', lw: 9 });
  line(c, [[-12, -224], [-14, -188]], '#f2efe6', 3); line(c, [[12, -224], [14, -188]], '#f2efe6', 3);
  shape(c, cc => { cc.moveTo(-34, -164); cc.lineTo(34, -164); cc.lineTo(30, -136); cc.lineTo(-30, -136); cc.closePath(); }, '#2a5aa8', { lw: 3 }); };
const cabNeto = (cor) => (c) => { shape(c, cc => { cc.moveTo(-82, 8); cc.quadraticCurveTo(-90, -90, -10, -100); cc.quadraticCurveTo(40, -128, 70, -96); cc.quadraticCurveTo(92, -70, 82, 8); cc.quadraticCurveTo(70, -40, 40, -50); cc.quadraticCurveTo(10, -70, -20, -52); cc.quadraticCurveTo(-60, -44, -82, 8); cc.closePath(); }, cor, { lw: 5 }); ellipse(c, -10, -82, 26, 7, 'rgba(255,255,255,0.15)', { stroke: null }, -0.3); };
export const neto = () => { const P = adulto({ pele: PELE_M, roupa: '#3a7ad8', perna: '#34507a', sapato: '#f4f2ec', olhos: '#4a2a18', sob: CAB_NETO, curta: false, largura: 60, cabeloFrente: cabNeto(CAB_NETO), extra: moletomNeto }, { s: 1.0, olho: 1.0, cab: 0.94, blush: 0.16 });
  P.d.volume = true; P.d.sola = '#c8c0b0'; const r = P.reset.bind(P); P.reset = () => { r(); P.barriga = 0; return P; }; return P; };
// o mesmo neto alguns anos depois: barba curta, camisa social cinza-azulada
export const netoAdulto = () => { const P = adulto({ pele: PELE_M, roupa: '#5a6a80', perna: '#2a3448', sapato: '#3a2a20', olhos: '#4a2a18', sob: CAB_NETO, curta: false, largura: 60, cabeloFrente: cabNeto(CAB_NETO),
    extra: (c) => { shape(c, cc => { cc.moveTo(-30, -236); cc.lineTo(0, -214); cc.lineTo(30, -236); }, null, { stroke: '#f2efe6', lw: 6 }); line(c, [[0, -214], [0, -130]], 'rgba(0,0,0,0.25)', 3); for (const y of [-196, -170, -144]) circle(c, 6, y, 3, '#f2efe6', { stroke: null }); } }, { s: 1.04, olho: 0.92, cab: 0.92, blush: 0.12, barba: '#2a1a12' });
  P.d.volume = true; P.d.sola = '#c8c0b0'; return P; };
// o neto criança (~6): camiseta amarela com estrela, bermuda azul
export const netoKid = () => { const P = menino({ s: 0.62, pele: PELE_M, roupa: '#f4c430', bermudaCor: '#3a6ab0', chinelo: '#e2473a', olhos: '#4a2a18', cabelo: cabNeto(CAB_NETO), extra: (c) => poly(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 20; return [Math.cos(a) * r, -196 + Math.sin(a) * r]; }), '#e2473a', { lw: 3 }) }); P.d.volume = true; P.d.cab = 1.04; return P; };

// ================== DOMINGO À NOITE ==================
// o jovem: cabelo preto bagunçado, moletom cinza largo com capuz, calça de moletom azul-marinho, meia branca. P.fones = fones de ouvido
const moletomD = (c, p) => {
  shape(c, cc => { cc.moveTo(-50, -238); cc.quadraticCurveTo(0, -200, 50, -238); cc.quadraticCurveTo(0, -224, -50, -238); cc.closePath(); }, '#767b88', { lw: 4 });   // capuz caído
  line(c, [[-12, -226], [-16, -180]], '#e8e4dc', 3); line(c, [[12, -226], [16, -184]], '#e8e4dc', 3);
  shape(c, cc => { cc.moveTo(-36, -170); cc.lineTo(36, -170); cc.lineTo(32, -138); cc.lineTo(-32, -138); cc.closePath(); }, '#7a7f8c', { lw: 3 });   // bolso canguru
};
export const jovemD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8a909c', perna: '#2e3448', sapato: '#f2f0ea', olhos: '#5a3418', sob: CAB_JOVEM, largura: 60, curta: false, cabeloFrente: cabJovem, extra: moletomD,
    extraFrente: (c, p) => { if (!p.fones) return; const [hx, hy] = [0, -296]; } }, { s: 1.0, olho: 0.98, blush: 0.12, cab: 1.0 });
  P.d.volume = true; P.d.sola = '#d8d4cc'; const r = P.reset.bind(P); P.reset = () => { r(); P.fones = false; return P; };
  // fones de ouvido desenhados por cima do cabelo
  const cab = P.d.cabeloFrente; P.d.cabeloFrente = (c, p, t) => { cab(c, p, t); if (p?.fones) { shape(c, cc => cc.arc(0, -10, 92, Math.PI * 1.08, Math.PI * 1.92), null, { stroke: '#2a2a32', lw: 12 }); for (const s of [-1, 1]) rrect(c, s * 86 - 16, -14, 32, 54, 12, '#3a3a46', { lw: 4 }); } };
  return P; };
// crianças e amigos das lembranças (mesmo padrão de cabeça branca)
const CORES_D = [['#e2473a', '#2a1a10', '#3a6ab0'], ['#f4c430', '#6a3a1a', '#2a2a30'], ['#35a868', '#141010', '#e2a040'], ['#2f7fe0', '#3a2414', '#e8e0d0'], ['#e86a8a', '#1a1210', '#3a4a6a']];
export const criancaD = (i) => { const [roupa, cab, bermudaCor] = CORES_D[i % CORES_D.length]; const P = menino({ s: 0.62 + (i % 3) * 0.04, pele: '#fbf7ef', roupa, bermudaCor, chinelo: '#f2f2ea', olhos: '#3a2414', cabelo: i % 2 ? cabeloMenino(cab) : cacheado(cab) }); P.d.volume = true; return P; };
export const amigoD = (i) => { const P = pedestre(i + 2); P.d.volume = true; return P; };

// ================== ELA (romance) ==================
// ELE (~20): cabelo castanho-claro levemente bagunçado, camisa azul-acinzentada aberta sobre camiseta branca, calça bege, tênis branco.
// ELA (~20): cabelo castanho longo com franja de lado, blusa listrada creme e azul-marinho, jeans, tênis claro.
// P.costas = visto de costas (sem rosto); P.vento = cabelo ao vento; P.mecha 0..1 = mecha solta caindo no rosto dela; P.dorme = olhos fechados
const CAB_ELE = '#9a6a40', CAB_ELA = '#4e2e1c';
const cabEle = (c, p, t) => { const v = p?.vento || 0, w = Math.sin((t || 0) * 5) * 4 * v;
  if (p?.costas) { circle(c, 0, -4, 78, CAB_ELE, { lw: 5 }); for (const s of [-1, 1]) ellipse(c, s * 74, 10, 10, 16, '#fbf7ef', { lw: 4 }); line(c, [[-30, -60], [10, -70]], 'rgba(255,255,255,0.15)', 5); return; }
  shape(c, cc => { cc.moveTo(-82, 8); cc.quadraticCurveTo(-98, -58, -72, -86); cc.lineTo(-62 + w, -108); cc.lineTo(-38, -96); cc.lineTo(-16 - w, -120); cc.lineTo(8, -100); cc.lineTo(34 + w, -118); cc.lineTo(48, -94); cc.lineTo(78, -94); cc.quadraticCurveTo(98, -50, 82, 8); cc.quadraticCurveTo(74, -34, 52, -46); cc.quadraticCurveTo(40, -36, 30, -58); cc.quadraticCurveTo(14, -40, 4, -48); cc.quadraticCurveTo(-14, -30, -24, -54); cc.quadraticCurveTo(-46, -36, -58, -50); cc.quadraticCurveTo(-74, -36, -82, 8); cc.closePath(); }, CAB_ELE, { lw: 5 });
  shape(c, cc => { cc.moveTo(-4, -46); cc.quadraticCurveTo(-14, -24 + w, -26, -18); cc.quadraticCurveTo(-12, -30, -16, -50); cc.closePath(); }, CAB_ELE, { lw: 4 });   // mecha caindo na testa
  ellipse(c, -30, -82, 22, 6, 'rgba(255,255,255,0.2)', { stroke: null }, -0.3); };
const camisaEle = (c, p) => { if (p?.costas) { line(c, [[0, -234], [0, -130]], 'rgba(0,0,0,0.12)', 4); return; }
  shape(c, cc => { cc.moveTo(-22, -238); cc.lineTo(22, -238); cc.lineTo(26, -126); cc.lineTo(-26, -126); cc.closePath(); }, '#f6f2ea', { lw: 4 });   // camiseta branca por baixo
  for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 22, -238); cc.lineTo(s * 42, -236); cc.lineTo(s * 30, -206); cc.closePath(); }, '#5e7e98', { lw: 4 });   // gola da camisa
  for (const y of [-196, -166, -138]) circle(c, -30, y, 3, '#e8e4dc', { stroke: null }); };
export const eleR = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#7194b0', perna: '#c9b48e', sapato: '#f4f2ec', olhos: '#5a3a1e', sob: '#6a4426', curta: false, largura: 58, cabeloFrente: cabEle, extra: camisaEle }, { s: 1.0, olho: 0.95, cab: 0.95, blush: 0.14 });
  P.d.volume = true; P.d.sola = '#c8c0b0'; const r = P.reset.bind(P); P.reset = () => { r(); P.costas = false; P.vento = 0; return P; };
  const ro = P.rosto.bind(P); P.rosto = (c, t) => { if (!P.costas) ro(c, t); }; P.reset(); return P; };
const cabElaT = (c, p, t) => { if (p?.costas) return; const v = p?.vento || 0, w = Math.sin((t || 0) * 2.4) * 10 * v + v * 14;
  shape(c, cc => { cc.moveTo(-82, -330); cc.quadraticCurveTo(-112, -250, -104 + w * 0.5, -170); cc.quadraticCurveTo(-96 + w, -134, -70 + w, -142); cc.quadraticCurveTo(-56, -150, -44, -180); cc.lineTo(44, -180); cc.quadraticCurveTo(56, -150, 70 + w, -142); cc.quadraticCurveTo(96 + w, -134, 104 + w * 0.5, -170); cc.quadraticCurveTo(112, -250, 82, -330); cc.closePath(); }, CAB_ELA, { lw: 5 }); };
const cabEla = (c, p, t) => { const v = p?.vento || 0, w = Math.sin((t || 0) * 2.4) * 6 * v;
  if (p?.costas) { circle(c, 0, -4, 80, CAB_ELA, { lw: 5 }); ellipse(c, -26, -56, 26, 7, 'rgba(255,255,255,0.16)', { stroke: null }, -0.4); return; }
  // topo com risca de lado e franja varrida para a esquerda, mechas emoldurando o rosto
  shape(c, cc => { cc.moveTo(-88, 70); cc.quadraticCurveTo(-104, -40, -70 + w * 0.3, -86); cc.quadraticCurveTo(-20, -112, 24, -100); cc.quadraticCurveTo(92, -86, 90, 70 + w); cc.quadraticCurveTo(80, 20, 74, -12); cc.quadraticCurveTo(64, -50, 30, -62); cc.quadraticCurveTo(-10, -60, -40, -38); cc.quadraticCurveTo(-58, -24, -68, -6); cc.quadraticCurveTo(-74, 30, -88, 70); cc.closePath(); }, CAB_ELA, { lw: 5 });
  shape(c, cc => { cc.moveTo(30, -98); cc.quadraticCurveTo(-30, -84, -60, -40); cc.quadraticCurveTo(-30, -60, 10, -66); cc.closePath(); }, mix(CAB_ELA, '#000', 0.15), { stroke: null });
  ellipse(c, 0, -86, 30, 7, 'rgba(255,255,255,0.2)', { stroke: null }, -0.25);
  const m = p?.mecha || 0; if (m > 0.02) { c.save(); c.globalAlpha *= clamp(m * 1.5); shape(c, cc => { cc.moveTo(8, -74); cc.quadraticCurveTo(lerp(76, 62, m) + w, -24, lerp(84, 54, m), lerp(-8, 44, m)); cc.quadraticCurveTo(lerp(60, 34, m), -14, 4, -66); cc.closePath(); }, CAB_ELA, { lw: 4 }); c.restore(); } };
const blusaEla = (c, p) => { c.save(); c.beginPath(); c.moveTo(-40, -234); c.quadraticCurveTo(0, -246, 40, -234); c.lineTo(52, -204); c.lineTo(46, -150); c.lineTo(58, -126); c.lineTo(-58, -126); c.lineTo(-46, -150); c.lineTo(-52, -204); c.closePath(); c.clip();
  for (let y = -226; y < -126; y += 20) line(c, [[-70, y], [70, y]], '#33476e', 6); c.restore();
  if (!p?.costas) shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -222, 28, -238); }, null, { stroke: '#33476e', lw: 4 }); };
const cabElaCostas = (c, p, t) => { if (!p?.costas) return; const v = p?.vento || 0, w = Math.sin((t || 0) * 2.4) * 12 * v + 10 * v;   // de costas: o cabelo longo cobre as costas
  const kc = p.d.cab || 1, hy = -300 + 65 + p.headY - 65 * kc + 10;
  shape(c, cc => { cc.moveTo(-72, hy); cc.quadraticCurveTo(-96, -230, -80 + w * 0.6, -160); cc.quadraticCurveTo(-30 + w, -140, 0 + w, -150); cc.quadraticCurveTo(40 + w, -140, 80 + w * 0.6, -160); cc.quadraticCurveTo(96, -230, 72, hy); cc.closePath(); }, CAB_ELA, { lw: 5 });
  for (const x of [-30, 0, 30]) line(c, [[x, -260], [x * 1.1 + w * 0.6, -170]], 'rgba(0,0,0,0.15)', 3); };
export const elaR = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#f4efe4', perna: '#4a6a9a', sapato: '#efe8dc', olhos: '#4a2a18', sob: '#3e2416', curta: true, largura: 58, cabeloFrente: cabEla, cabeloTras: cabElaT, extra: blusaEla, extraFrente: cabElaCostas }, { s: 0.93, olho: 0.94, cab: 0.92, blush: 0.3, batom: '#c86a6a', brincos: '#e8c860' });
  P.d.volume = true; P.d.sola = '#c8c0b0'; const r = P.reset.bind(P); P.reset = () => { r(); P.costas = false; P.vento = 0; P.mecha = 0; return P; };
  const ro = P.rosto.bind(P); P.rosto = (c, t) => { if (!P.costas) ro(c, t); }; P.reset(); return P; };

// ================== O PESO DE SER HOMEM ==================
// O PAI (~32): cabelo castanho-escuro bagunçado, barba por fazer, olheiras, camiseta cinza-esverdeada gasta, jeans, tênis gasto.
// P.costas = visto de costas; paiJovem() = ele aos ~20, sem barba e sem olheiras, camiseta mostarda (só na foto antiga)
const CAB_PAI = '#3a2a20';
const cabPaiP = (c, p, t) => { if (p?.costas) { circle(c, 0, -4, 78, CAB_PAI, { lw: 5 }); for (const s of [-1, 1]) ellipse(c, s * 74, 10, 10, 16, '#fbf7ef', { lw: 4 }); return; } cabBagunca(CAB_PAI)(c); };
const camisetaPai = (c, p) => { if (p?.costas) return; shape(c, cc => { cc.moveTo(-30, -238); cc.quadraticCurveTo(0, -214, 30, -238); }, null, { stroke: 'rgba(0,0,0,0.22)', lw: 6 }); line(c, [[-30, -170], [-18, -160]], 'rgba(0,0,0,0.12)', 3); circle(c, 26, -150, 5, 'rgba(0,0,0,0.12)', { stroke: null }); };
export const paiP = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#6f7d74', perna: '#3a4a66', sapato: '#7a6650', olhos: '#4a2e1a', sob: CAB_PAI, curta: true, largura: 60, cabeloFrente: cabPaiP, extra: camisetaPai }, { s: 1.04, olho: 0.9, cab: 0.92, blush: 0.06, barba: '#2a1a12', olheira: '#9a8aa0' });
  P.d.volume = true; P.d.sola = '#a89880'; const r = P.reset.bind(P); P.reset = () => { r(); P.costas = false; return P; };
  const ro = P.rosto.bind(P); P.rosto = (c, t) => { if (!P.costas) ro(c, t); }; P.reset(); return P; };
export const paiJovem = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#e2a040', perna: '#3a5a8a', sapato: '#f4f2ec', olhos: '#4a2e1a', sob: CAB_PAI, curta: true, largura: 58, cabeloFrente: cabBagunca(CAB_PAI) }, { s: 1.0, olho: 1.0, cab: 0.94, blush: 0.2 }); P.d.volume = true; return P; };
// O FILHO (~7): cabelo castanho, camiseta azul com estrela amarela, bermuda cinza
export const filhoP = () => { const P = menino({ s: 0.6, pele: '#fbf7ef', roupa: '#3a8ad8', bermudaCor: '#6a6a78', chinelo: '#e2473a', olhos: '#4a2e1a', cabelo: cabeloMenino(CAB_PAI), extra: (c) => poly(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 20; return [Math.cos(a) * r, -196 + Math.sin(a) * r]; }), '#f4c430', { lw: 3 }) }); P.d.volume = true; P.d.cab = 1.04; return P; };

// ================== O PESO DE SER MULHER ==================
// ELA (~30): cabelo castanho levemente ondulado na altura dos ombros (ou preso num coque), olheiras discretas, blusa azul-acinzentada, calça escura.
// P.coque = cabelo preso; P.vento = cabelo ao vento; P.grisalho 0..1 = fios brancos; P.d.roupa pode ser trocada (praia: creme)
const CAB_MU = '#5a3420';
const corCab = p => p?.grisalho ? mix(CAB_MU, '#b8b4b8', 0.55 * p.grisalho) : CAB_MU;
const cabMuT = (c, p, t) => { if (p?.coque) return; const v = p?.vento || 0, w = Math.sin((t || 0) * 2.2) * 12 * v + 16 * v, cor = corCab(p);
  shape(c, cc => { cc.moveTo(-84, -330); cc.quadraticCurveTo(-118, -260, -100 + w * 0.4, -200); cc.quadraticCurveTo(-112 + w, -170, -92 + w, -160); cc.quadraticCurveTo(-70 + w, -150, -66, -176); cc.lineTo(66, -176); cc.quadraticCurveTo(70 + w, -150, 92 + w, -160); cc.quadraticCurveTo(112 + w, -170, 100 + w * 0.4, -200); cc.quadraticCurveTo(118, -260, 84, -330); cc.closePath(); }, cor, { lw: 5 }); };
const cabMuF = (c, p, t) => { const v = p?.vento || 0, w = Math.sin((t || 0) * 2.2) * 5 * v, cor = corCab(p);
  if (p?.coque) { circle(c, 0, -102, 34, cor, { lw: 5 }); shape(c, cc => { cc.moveTo(-82, 10); cc.quadraticCurveTo(-92, -96, 0, -98); cc.quadraticCurveTo(92, -96, 82, 10); cc.quadraticCurveTo(72, -44, 20, -62); cc.quadraticCurveTo(-30, -56, -60, -40); cc.quadraticCurveTo(-78, -24, -82, 10); cc.closePath(); }, cor, { lw: 5 }); shape(c, cc => { cc.moveTo(-70, -10); cc.quadraticCurveTo(-82, 30, -66, 56); }, null, { stroke: cor, lw: 6 }); return; }
  shape(c, cc => { cc.moveTo(-90, 62); cc.quadraticCurveTo(-100 + w, 30, -88, 0); cc.quadraticCurveTo(-104, -70, -40, -96); cc.quadraticCurveTo(20, -112, 60, -90); cc.quadraticCurveTo(100, -60, 90, 10); cc.quadraticCurveTo(100 + w, 40, 86, 66); cc.quadraticCurveTo(74, 30, 76, 0); cc.quadraticCurveTo(70, -40, 36, -58); cc.quadraticCurveTo(0, -44, -30, -60); cc.quadraticCurveTo(-60, -40, -68, -4); cc.quadraticCurveTo(-72, 30, -90, 62); cc.closePath(); }, cor, { lw: 5 });
  for (const [a, b] of [[[-50, -80], [-74, -20]], [[30, -88], [70, -30]]]) shape(c, cc => { cc.moveTo(a[0], a[1]); cc.quadraticCurveTo((a[0] + b[0]) / 2 + 12, (a[1] + b[1]) / 2, b[0], b[1]); }, null, { stroke: 'rgba(0,0,0,0.15)', lw: 3 });
  if (p?.grisalho) for (const x of [-20, 20, 50]) line(c, [[x, -94], [x + 16, -60]], `rgba(235,235,240,${0.7 * p.grisalho})`, 4);
  ellipse(c, -20, -84, 26, 6, 'rgba(255,255,255,0.18)', { stroke: null }, -0.3); };
const blusaMu = (c, p) => { shape(c, cc => { cc.moveTo(-34, -238); cc.lineTo(0, -206); cc.lineTo(34, -238); }, null, { stroke: 'rgba(255,255,255,0.55)', lw: 5 }); line(c, [[0, -206], [0, -130]], 'rgba(0,0,0,0.12)', 3); };
function mulherBase(ex = {}, roupa = '#7a8ab8') { const P = adulto({ pele: '#fbf7ef', roupa, perna: '#2e3448', sapato: '#4a3a3a', olhos: '#4a2a18', sob: '#3e2416', curta: false, largura: 60, barra: -120, cabeloFrente: cabMuF, cabeloTras: cabMuT, extra: blusaMu }, { s: 0.96, olho: 0.92, cab: 0.92, blush: 0.22, batom: '#c06a6a', brincos: '#e8c860', ...ex });
  P.d.volume = true; P.d.sola = '#c8c0b0'; const r = P.reset.bind(P); P.reset = () => { r(); P.coque = false; P.vento = 0; P.grisalho = 0; return P; }; P.reset(); return P; }
export const mulherM = () => mulherBase({ olheira: '#d4bccb' });
export const mulherMadura = () => { const P = mulherBase({ olheira: '#c8b0c0', rugas: true }, '#8a7aa0'); const r = P.reset.bind(P); P.reset = () => { r(); P.grisalho = 1; return P; }; P.reset(); return P; };
export const mulherTeen = () => { const r = rabo(CAB_MU); const P = base({ pele: '#fbf7ef', roupa: '#c88ac8', perna: '#5a6a9a', sapato: '#f7f7f2', olhos: '#4a2a18', sob: '#3e2416', barra: -110, largura: 66, cabeloFrente: r.frente, cabeloTras: r.tras }); P.d.cab = 0.98; P.d.volume = true; const rr = P.reset.bind(P); P.reset = () => { rr(); P.s = 0.88; P.olhoTam = 1.05; P.blush = 0.35; return P; }; P.reset(); return P; };

// ================== ENTROSA NÃO ==================
// ZÉ (~24, protagonista): cabelo castanho bagunçado, camiseta verde-água com estampa simples, jeans, tênis branco. P.opaco = olhos sem brilho
const camisetaZe = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -220, 28, -238); }, null, { stroke: 'rgba(0,0,0,0.2)', lw: 6 }); circle(c, 0, -186, 20, '#f6d04a', { lw: 4 }); shape(c, cc => { cc.moveTo(-10, -192); cc.quadraticCurveTo(0, -176, 10, -192); }, null, { stroke: '#2b1f2a', lw: 3 }); for (const s of [-1, 1]) circle(c, s * 7, -192, 2.5, '#2b1f2a', { stroke: null }); };
export const zeE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#2fa58a', perna: '#3e5f94', sapato: '#f4f2ec', olhos: '#5a3418', sob: '#3a2416', curta: true, largura: 58, cabeloFrente: cabBagunca('#4a2e1a'), extra: camisetaZe }, { s: 1.0, olho: 1.06, cab: 0.96, blush: 0.2 });
  P.d.volume = true; P.d.sola = '#e2473a'; return P; };
// O DEBOCHADO: boné vermelho virado para trás, camiseta roxa
const cabBoneTras = (cor) => (c) => { shape(c, cc => { cc.moveTo(-82, -10); cc.quadraticCurveTo(-88, -100, 0, -104); cc.quadraticCurveTo(88, -100, 82, -10); cc.quadraticCurveTo(0, -40, -82, -10); cc.closePath(); }, cor, { lw: 5 }); rrect(c, -110, -40, 50, 18, 8, mix(cor, '#000', 0.2), { lw: 4 }); circle(c, 0, -102, 7, mix(cor, '#000', 0.25), { lw: 2 }); for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 80, 0); cc.quadraticCurveTo(s * 86, 20, s * 74, 30); cc.lineTo(s * 70, 0); cc.closePath(); }, '#1a1210', { lw: 3 }); };
export const debochado = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8a5cc7', perna: '#2e3448', sapato: '#2a2a30', olhos: '#2a1a12', sob: '#1a1210', curta: true, largura: 58, cabeloFrente: cabBoneTras('#e2473a') }, { s: 1.02, olho: 0.92, cab: 0.94, blush: 0.12 }); P.d.volume = true; return P; };
export const amigaE = () => { const P = pedestre(1); P.d.volume = true; return P; };
export const amigoE = () => { const P = pedestre(0); P.d.volume = true; return P; };

// ================== E SE OS PENSAMENTOS APARECESSEM? ==================
// LUCAS (24): cabelo castanho-escuro bagunçado, camisa jeans aberta sobre camiseta branca, calça escura, tênis branco. P.fone = fone no ouvido
const CAB_LUC = '#2e1e14';
const camisaLucas = (c, p) => { if (p?.costas) { line(c, [[0, -234], [0, -130]], 'rgba(0,0,0,0.12)', 4); return; }
  shape(c, cc => { cc.moveTo(-24, -238); cc.lineTo(24, -238); cc.lineTo(28, -126); cc.lineTo(-28, -126); cc.closePath(); }, '#f6f4ee', { lw: 4 });
  for (const s of [-1, 1]) { shape(c, cc => { cc.moveTo(s * 24, -238); cc.lineTo(s * 44, -234); cc.lineTo(s * 30, -200); cc.closePath(); }, '#3e5a80', { lw: 4 }); line(c, [[s * 26, -200], [s * 30, -126]], 'rgba(0,0,0,0.15)', 3); }
  rrect(c, -44, -200, 16, 14, 3, '#3e5a80', { lw: 3 }); };
const cabLucas = (c, p) => { if (p?.costas) { circle(c, 0, -4, 78, CAB_LUC, { lw: 5 }); for (const s of [-1, 1]) ellipse(c, s * 74, 10, 10, 16, '#fbf7ef', { lw: 4 }); return; } cabBagunca(CAB_LUC)(c);
  if (p?.fone) { for (const s of [-1, 1]) { circle(c, s * 76, 14, 12, '#f4f4f0', { lw: 3 }); } line(c, [[76, 26], [60, 120]], '#f4f4f0', 3); } };
export const lucasP = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#4a6a92', perna: '#2e3448', sapato: '#f4f2ec', olhos: '#4a2c18', sob: CAB_LUC, curta: false, largura: 58, cabeloFrente: cabLucas, extra: camisaLucas }, { s: 1.0, olho: 1.02, cab: 0.95, blush: 0.16 });
  P.d.volume = true; P.d.sola = '#c8c0b0'; const r = P.reset.bind(P); P.reset = () => { r(); P.costas = false; P.fone = false; return P; };
  const ro = P.rosto.bind(P); P.rosto = (c, t) => { if (!P.costas) ro(c, t); }; P.reset(); return P; };
// Lucas criança (~8): mesmo cabelo, uniforme de escola branco com gola azul, mochila
export const lucasMeninoP = () => { const P = menino({ s: 0.62, pele: '#fbf7ef', roupa: '#f4f2ec', bermudaCor: '#3a5a8a', chinelo: '#e2473a', olhos: '#4a2c18', cabelo: cabBagunca(CAB_LUC), extra: (c) => { shape(c, cc => { cc.moveTo(-30, -238); cc.quadraticCurveTo(0, -214, 30, -238); }, null, { stroke: '#3a5a8a', lw: 8 }); } }); P.d.volume = true; P.d.cab = 1.04; return P; };
// A MÃE (~55): cabelo castanho preso num coque com fios grisalhos, rugas leves, blusa terracota simples; P.avental
const avental = (c, p) => { if (!p?.avental) return; shape(c, cc => { cc.moveTo(-40, -190); cc.lineTo(40, -190); cc.lineTo(54, -60); cc.lineTo(-54, -60); cc.closePath(); }, '#f4ecd8', { lw: 4 }); line(c, [[-40, -190], [-22, -236]], '#f4ecd8', 5); line(c, [[40, -190], [22, -236]], '#f4ecd8', 5); for (let k = 0; k < 3; k++) circle(c, -20 + k * 20, -120, 5, '#e2775c', { stroke: null }); };
export const maeL = () => { const P = mulherBase({ olheira: '#c8b0c0', rugas: true, batom: '#b8706a' }, '#c47a5e'); const ex = P.d.extraTras; P.d.extraTras = (c, p, t) => { ex?.(c, p, t); avental(c, p); };
  const r = P.reset.bind(P); P.reset = () => { r(); P.grisalho = 0.65; P.coque = true; P.avental = false; return P; }; P.reset(); return P; };
// a mãe jovem (~35), nas lembranças
export const maeJovemL = () => { const P = mulherBase({ olheira: null, brincos: '#e8c860' }, '#e2906a'); const r = P.reset.bind(P); P.reset = () => { r(); P.coque = false; return P; }; P.reset(); return P; };
// O CHEFE: cabelo grisalho penteado, terno azul-marinho com gravata vinho
const ternoChefe = (c) => { shape(c, cc => { cc.moveTo(-26, -238); cc.lineTo(26, -238); cc.lineTo(16, -150); cc.lineTo(-16, -150); cc.closePath(); }, '#f6f4ee', { lw: 4 }); poly(c, [[-8, -236], [8, -236], [12, -160], [0, -146], [-12, -160]], '#8a2a3a', { lw: 3 }); for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 26, -238); cc.lineTo(s * 50, -232); cc.lineTo(s * 16, -150); cc.closePath(); }, '#2a3448', { lw: 4 }); };
const cabChefe = (c) => { shape(c, cc => { cc.moveTo(-82, -4); cc.quadraticCurveTo(-88, -96, -10, -100); cc.quadraticCurveTo(80, -104, 84, -10); cc.quadraticCurveTo(70, -60, 30, -64); cc.lineTo(-40, -70); cc.quadraticCurveTo(-74, -56, -82, -4); cc.closePath(); }, '#9a9aa4', { lw: 5 }); line(c, [[-20, -94], [30, -66]], 'rgba(255,255,255,0.3)', 4); };
export const chefeP = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#34405a', perna: '#2a3044', sapato: '#1e1a1a', olhos: '#3a2a1e', sob: '#7a7a84', curta: false, largura: 64, cabeloFrente: cabChefe, extra: ternoChefe }, { s: 1.06, olho: 0.86, cab: 0.9, blush: 0.1, rugas: true }); P.d.volume = true; return P; };
// figurantes da cidade (mesmo estilo): boné do motorista, avental da padaria, mochila de entregador
const boneM = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, -14); cc.quadraticCurveTo(-84, -100, 0, -102); cc.quadraticCurveTo(84, -100, 80, -14); cc.quadraticCurveTo(0, -40, -80, -14); cc.closePath(); }, cor, { lw: 5 }); rrect(c, 30, -40, 90, 20, 10, mix(cor, '#000', 0.25), { lw: 4 }); };
export const motoristaP = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#6a8aa8', perna: '#2e3448', sapato: '#1e1a1a', olhos: '#3a2a1e', sob: '#3a2a20', curta: true, largura: 64, cabeloFrente: boneM('#2a4a7a') }, { s: 1.04, olho: 0.86, cab: 0.92, bigode: '#3a2a20' }); P.d.volume = true; return P; };
export const padeiraP = () => { const P = pedestre(3); const ex = P.d.extraTras; P.d.extraTras = (c, p, t) => { ex?.(c, p, t); shape(c, cc => { cc.moveTo(-40, -200); cc.lineTo(40, -200); cc.lineTo(50, -80); cc.lineTo(-50, -80); cc.closePath(); }, '#f6f2ea', { lw: 4 }); }; return P; };
export const ternoP = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#2a2e3a', perna: '#22262e', sapato: '#1e1a1a', olhos: '#3a2a1e', sob: '#141216', curta: false, largura: 58, cabeloFrente: (c) => shape(c, cc => { cc.moveTo(-80, 0); cc.quadraticCurveTo(-86, -92, 0, -96); cc.quadraticCurveTo(86, -92, 80, 0); cc.quadraticCurveTo(40, -66, -30, -60); cc.quadraticCurveTo(-60, -50, -80, 0); cc.closePath(); }, '#141216', { lw: 5 }), extra: ternoChefe }, { s: 1.02, olho: 0.84, cab: 0.9 }); P.d.volume = true; return P; };

// ================== MOGGADO ==================
// cabeça com mandíbula: P.queixo > 0 = mandíbula quadrada (galã), < 0 = queixo encolhendo (autoestima)
export function cabecaQueixo(c, P) {
  const q = P.queixo || 0, R = 74;
  shape(c, cc => {
    if (q >= 0) { const w = R + 8 * q, by = R + 24 * q; cc.moveTo(R, 0); cc.arc(0, 0, R, 0, Math.PI, true); if (q < 0.01) { cc.arc(0, 0, R, Math.PI, 0, true); return; } cc.lineTo(-w, 30); cc.quadraticCurveTo(-w, by, -w + 36, by); cc.lineTo(w - 36, by); cc.quadraticCurveTo(w, by, w, 30); cc.closePath(); }
    else { const ry = R * (1 + 0.45 * q); cc.moveTo(R, 0); cc.arc(0, 0, R, 0, Math.PI, true); cc.ellipse(0, 0, R, ry, 0, Math.PI, 0, true); cc.closePath(); }
  }, P.d.pele);
  if (q > 0.3) { const by = R + 24 * q; line(c, [[-6, by - 2], [0, by - 12], [6, by - 2]], 'rgba(43,31,42,0.55)', 3); for (const s of [-1, 1]) line(c, [[s * (R + 4), 30], [s * (R - 6), by - 18]], 'rgba(90,70,110,0.18)', 8); }
}
const comQueixo = (P, q0 = 0) => { P.d.cabecaForma = cabecaQueixo; const r = P.reset.bind(P); P.reset = () => { r(); P.queixo = q0; return P; }; P.reset(); return P; };
// torso musculoso (por cima da túnica): ombros largos, peitoral e abdômen
const torsoForte = (cor, larg = 84, regata = false) => (c) => {
  shape(c, cc => { cc.moveTo(-larg, -236); cc.quadraticCurveTo(0, -256, larg, -236); cc.quadraticCurveTo(larg + 10, -200, larg - 14, -180); cc.lineTo(46, -120); cc.lineTo(-46, -120); cc.lineTo(-larg + 14, -180); cc.quadraticCurveTo(-larg - 10, -200, -larg, -236); cc.closePath(); }, cor, { lw: 5 });
  if (regata) { shape(c, cc => { cc.moveTo(-larg + 6, -234); cc.quadraticCurveTo(-larg + 30, -186, -40, -176); cc.lineTo(-larg + 18, -180); cc.closePath(); }, '#fbf7ef', { lw: 4 }); shape(c, cc => { cc.moveTo(larg - 6, -234); cc.quadraticCurveTo(larg - 30, -186, 40, -176); cc.lineTo(larg - 18, -180); cc.closePath(); }, '#fbf7ef', { lw: 4 }); }
  for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 6, -222); cc.quadraticCurveTo(s * larg * 0.55, -228, s * larg * 0.7, -196); cc.quadraticCurveTo(s * larg * 0.4, -182, s * 6, -192); }, null, { stroke: 'rgba(0,0,0,0.22)', lw: 4 });
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) rrect(c, s > 0 ? 4 : -26, -178 + k * 18, 22, 14, 6, null, { stroke: 'rgba(0,0,0,0.16)', lw: 3 });
};
const cabGala = (cor) => (c, p, t) => { const v = p?.vento || 0, w = Math.sin((t || 0) * 3) * 10 * v;
  shape(c, cc => { cc.moveTo(-80, 0); cc.quadraticCurveTo(-92, -86, -20, -100); cc.quadraticCurveTo(40, -118, 70, -126 - w); cc.quadraticCurveTo(110 + w, -120, 96 + w, -86); cc.quadraticCurveTo(100, -40, 80, 0); cc.quadraticCurveTo(70, -50, 30, -58); cc.quadraticCurveTo(-30, -50, -80, 0); cc.closePath(); }, cor, { lw: 5 });
  shape(c, cc => { cc.moveTo(-40, -90); cc.quadraticCurveTo(20, -116, 80, -112 - w); }, null, { stroke: 'rgba(255,255,255,0.35)', lw: 5 });
  if (p?.cabeloLongo) for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 80, -20); cc.quadraticCurveTo(s * (104 + w), 40, s * (90 + w), 96); cc.quadraticCurveTo(s * 80, 60, s * 70, 10); cc.closePath(); }, cor, { lw: 5 }); };
// O PROTAGONISTA (homem comum, ~25): cabelo castanho bagunçado, camiseta mostarda, jeans, tênis branco
const camisetaComum = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -220, 28, -238); }, null, { stroke: 'rgba(0,0,0,0.2)', lw: 6 }); line(c, [[-46, -150], [46, -150]], 'rgba(0,0,0,0.1)', 4); };
export const comumM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#d89a3a', perna: '#3e5f94', sapato: '#f4f2ec', olhos: '#5a3418', sob: '#4a2e1a', curta: true, largura: 58, cabeloFrente: cabBagunca('#4a2e1a'), extra: camisetaComum }, { s: 1.0, olho: 1.08, cab: 0.98, blush: 0.2 });
  P.d.volume = true; P.d.sola = '#e2473a'; return comQueixo(P, 0); };
// O GALÃ: alto, musculoso, mandíbula absurdamente quadrada, topete dourado, camiseta branca justa
export const galaM = (roupa = '#1e2a48', cab = '#c8963a') => { const P = adulto({ pele: '#fbf7ef', roupa, perna: '#2a2e3a', sapato: '#1e1a1a', olhos: '#2a6a9a', sob: '#8a6420', curta: true, largura: 60, cabeloFrente: cabGala(cab), extra: torsoForte(roupa, 86) }, { s: 1.22, olho: 0.9, cab: 0.86, blush: 0.08 });
  Object.assign(P.d, { volume: true, ombro: 78, ombroY: -10, bracoW: 32, biceps: 1.05, maoR: 17, pernaW: 24, sobrancelhaW: 11 }); const r = P.reset.bind(P); P.reset = () => { r(); P.vento = 0; P.cabeloLongo = false; return P; }; P.reset(); return comQueixo(P, 1.4); };
// O FISICULTURISTA: gigantesco, regata preta, cabeça raspada, veias
const cabRaspadoM = (c) => { shape(c, cc => { cc.moveTo(-76, -10); cc.quadraticCurveTo(-80, -86, 0, -90); cc.quadraticCurveTo(80, -86, 76, -10); cc.quadraticCurveTo(40, -56, 0, -58); cc.quadraticCurveTo(-40, -56, -76, -10); cc.closePath(); }, 'rgba(60,40,30,0.35)', { stroke: null }); };
export const fisicM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#22222a', perna: '#3a3a48', sapato: '#e8e4dc', olhos: '#3a2a1e', sob: '#2a1a10', curta: true, largura: 66, cabeloFrente: cabRaspadoM, extra: torsoForte('#22222a', 108, true) }, { s: 1.5, olho: 0.8, cab: 0.8, blush: 0.06 });
  Object.assign(P.d, { volume: true, ombro: 100, ombroY: -6, bracoW: 40, biceps: 1.15, maoR: 20, pernaW: 32, sobrancelhaW: 12 }); return comQueixo(P, 1.2); };
// O BAIXINHO: óculos, camiseta azul larga, boné
export const baixinhoM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3a8ad8', perna: '#5a5a66', sapato: '#f4f2ec', olhos: '#4a2e1a', sob: '#3a2416', curta: true, largura: 66, cabeloFrente: cabBagunca('#3a2416') }, { s: 0.74, olho: 1.12, cab: 1.04, blush: 0.25, oculos: '#2b1f2a' }); P.d.volume = true; return comQueixo(P, 0); };
// O CARA DO FÓRUM (anos 2000): moletom escuro, óculos, fone de ouvido grande
const fonaoF = (c) => { cabBagunca('#2a1e16')(c); shape(c, cc => cc.arc(0, -10, 90, Math.PI * 1.05, Math.PI * 1.95), null, { stroke: '#3a3a44', lw: 12 }); for (const s of [-1, 1]) rrect(c, s * 84 - 16, -24, 32, 52, 12, '#3a3a44', { lw: 4 }); };
export const nerdM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3a3e52', perna: '#2a2e3a', sapato: '#e8e4dc', olhos: '#3a2a1e', sob: '#2a1e16', curta: false, largura: 62, cabeloFrente: fonaoF, extra: (c) => { shape(c, cc => { cc.moveTo(-30, -236); cc.quadraticCurveTo(0, -206, 30, -236); }, null, { stroke: '#2a2e3e', lw: 8 }); rrect(c, -40, -170, 80, 36, 10, null, { stroke: 'rgba(0,0,0,0.25)', lw: 4 }); } }, { s: 1.0, olho: 1.0, cab: 0.96, oculos: '#2b1f2a', olheira: '#c8b8d0' }); P.d.volume = true; return comQueixo(P, 0); };
// jovens das redes (variações de cores, todos de cabeça branca)
const JOV = [['#e2473a', '#2a1a10'], ['#2fb5a5', '#6a3a1a'], ['#8a5cc7', '#141010'], ['#f4c430', '#3a2414'], ['#3a8ad8', '#1a1210']];
export const jovemM = (i) => { const [roupa, cab] = JOV[i % JOV.length]; const P = adulto({ pele: '#fbf7ef', roupa, perna: ['#3a3a44', '#3a4a6a', '#5a4a3a'][i % 3], sapato: '#f4f2ec', olhos: '#2a1a12', sob: cab, curta: true, largura: 58, cabeloFrente: i % 2 ? cabBagunca(cab) : cabGala(cab) }, { s: 0.98 + (i % 3) * 0.03, olho: 1.0, cab: 0.94 }); P.d.volume = true; return comQueixo(P, 0); };

// ================== SIGMA ==================
// óculos escuros (P.escuros = 1 liga), desenhados por cima do rosto
export function comEscuros(P) { const r = P.rosto.bind(P); P.rosto = (c, t) => { r(c, t); if (!P.escuros) return; const fx = P.rostoX, fy = P.rostoY;
  for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 28 + fx - 30, -24 + fy); cc.lineTo(s * 28 + fx + 30, -24 + fy); cc.quadraticCurveTo(s * 28 + fx + 30, 14 + fy, s * 28 + fx, 14 + fy); cc.quadraticCurveTo(s * 28 + fx - 30, 14 + fy, s * 28 + fx - 30, -24 + fy); cc.closePath(); }, '#121216', { lw: 5 });
  line(c, [[fx - 4, -20 + fy], [fx + 4, -20 + fy]], '#121216', 6); for (const s of [-1, 1]) line(c, [[s * 28 + fx - 18, -16 + fy], [s * 28 + fx - 6, -16 + fy]], 'rgba(255,255,255,0.55)', 4);
  if (P.reflexoOculos) for (const s of [-1, 1]) { c.save(); c.globalAlpha = P.reflexoOculos; line(c, [[s * 28 + fx - 20, 6 + fy], [s * 28 + fx + 14, -18 + fy]], '#ffd890', 6); c.restore(); } };
  const rr = P.reset.bind(P); P.reset = () => { rr(); P.escuros = 0; P.reflexoOculos = 0; return P; }; P.reset(); return P; }
const ternoS = (cor, gravata = '#16161c', lapela = null) => (c) => { const lp = lapela || mix(cor, '#000', 0.3);
  shape(c, cc => { cc.moveTo(-26, -238); cc.lineTo(26, -238); cc.lineTo(16, -150); cc.lineTo(-16, -150); cc.closePath(); }, '#f6f4ee', { lw: 4 }); poly(c, [[-8, -236], [8, -236], [12, -160], [0, -146], [-12, -160]], gravata, { lw: 3 });
  for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 26, -238); cc.lineTo(s * 50, -232); cc.lineTo(s * 16, -150); cc.closePath(); }, lp, { lw: 4 }); circle(c, 0, -134, 5, '#2b1f2a', { stroke: null }); };
const cabLiso = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, 0); cc.quadraticCurveTo(-90, -96, 0, -100); cc.quadraticCurveTo(90, -96, 80, 0); cc.quadraticCurveTo(70, -60, 20, -64); cc.quadraticCurveTo(-40, -60, -80, 0); cc.closePath(); }, cor, { lw: 5 }); for (let k = 0; k < 4; k++) shape(c, cc => { cc.moveTo(-50 + k * 30, -90); cc.quadraticCurveTo(-30 + k * 30, -70, -10 + k * 34, -62); }, null, { stroke: 'rgba(255,255,255,0.22)', lw: 3 }); };
// O SIGMA: terno preto, camisa branca, gravata preta, cabelo escuro ao vento, óculos escuros
export const sigmaM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#16161c', perna: '#16161c', sapato: '#0c0c10', olhos: '#2a1a12', sob: '#141216', curta: false, largura: 60, cabeloFrente: cabGala('#141216'), extra: ternoS('#16161c') }, { s: 1.08, olho: 0.9, cab: 0.9, blush: 0.04 });
  P.d.volume = true; const r = P.reset.bind(P); P.reset = () => { r(); P.vento = 0; return P; }; P.reset(); comQueixo(P, 0.5); return comEscuros(P); };
// O EXECUTIVO DE TERNO (estética de yuppie dos anos 80): cabelo penteado para trás, terno cinza-chumbo, gravata vermelha
export const executivoM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3a3c44', perna: '#34363e', sapato: '#0c0c10', olhos: '#2a3a4a', sob: '#2a1e16', curta: false, largura: 60, cabeloFrente: cabLiso('#2a1e16'), extra: ternoS('#3a3c44', '#b8283a') }, { s: 1.06, olho: 0.86, cab: 0.9, blush: 0.06 });
  P.d.volume = true; comQueixo(P, 0.6); return comEscuros(P); };
// O ESCRITOR (2010): careca no topo, barba, óculos, suéter marrom
const cabEscritor = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 80, 10); cc.quadraticCurveTo(s * 88, -40, s * 60, -58); cc.quadraticCurveTo(s * 64, -20, s * 66, 12); cc.closePath(); }, '#5a4a3a', { lw: 4 }); };
export const escritorM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8a5a3a', perna: '#3a3a44', sapato: '#3a2a20', olhos: '#3a2a1e', sob: '#5a4a3a', curta: false, largura: 64, cabeloFrente: cabEscritor, extra: (c) => { shape(c, cc => { cc.moveTo(-30, -238); cc.quadraticCurveTo(0, -214, 30, -238); }, null, { stroke: '#6a4228', lw: 9 }); for (let k = 0; k < 3; k++) line(c, [[-46, -200 + k * 24], [46, -200 + k * 24]], 'rgba(0,0,0,0.1)', 4); } }, { s: 1.02, olho: 0.9, cab: 0.94, oculos: '#2b1f2a', barba: '#5a4a3a' });
  P.d.volume = true; return comQueixo(P, 0); };
// O BETA: suado, ombros caídos, camisa social bege grande demais, segurando café para os outros
export const betaM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#d8c8a0', perna: '#6a6a78', sapato: '#5a4a3a', olhos: '#4a2e1a', sob: '#6a4a2a', curta: true, largura: 66, cabeloFrente: cabBagunca('#6a4a2a') }, { s: 0.94, olho: 1.08, cab: 0.98, blush: 0.3 }); P.d.volume = true; return comQueixo(P, -0.2); };
// coroa dourada
export function coroa(c, x, y, s = 1, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); poly(c, [[-60, 30], [-70, -30], [-34, 0], [0, -50], [34, 0], [70, -30], [60, 30]], '#f4c430', { lw: 5 }); for (const [px, py] of [[-70, -30], [0, -50], [70, -30]]) circle(c, px, py, 9, '#e2473a', { lw: 3 }); rrect(c, -60, 18, 120, 16, 4, '#e0a820', { lw: 4 }); c.restore(); }

// ================== "Shape" — o mesmo rapaz em duas épocas ==================
const CAB_SH = '#2a1c14';
// ANTES: musculoso, regata preta, confiante
export const shapeAntes = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#1e1e24', perna: '#2a2e3a', sapato: '#e8e4dc', olhos: '#4a2c18', sob: CAB_SH, curta: true, largura: 64, cabeloFrente: cabBagunca(CAB_SH), extra: torsoForte('#1e1e24', 92, true) }, { s: 1.1, olho: 0.95, cab: 0.86, blush: 0.08 });
  Object.assign(P.d, { volume: true, ombro: 80, ombroY: -10, bracoW: 33, biceps: 1.1, maoR: 17, pernaW: 24, sobrancelhaW: 10 }); return comQueixo(P, 1.0); };
// AGORA: mesmo rosto, menos massa, manga longa cinza, olheiras
export const shapeAgora = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#5a6272', perna: '#2e3646', sapato: '#d8d4cc', olhos: '#4a2c18', sob: CAB_SH, curta: false, largura: 58, cabeloFrente: cabBagunca(CAB_SH), extra: (c) => { shape(c, cc => { cc.moveTo(-30, -236); cc.quadraticCurveTo(0, -214, 30, -236); }, null, { stroke: 'rgba(0,0,0,0.25)', lw: 6 }); for (const s of [-1, 1]) line(c, [[s * 20, -200], [s * 34, -150]], 'rgba(0,0,0,0.12)', 4); } }, { s: 1.06, olho: 0.95, cab: 0.88, blush: 0.04, olheira: 'rgba(80,70,110,0.5)' });
  Object.assign(P.d, { volume: true, ombro: 50, bracoW: 25, maoR: 15, pernaW: 19, sobrancelhaW: 10 }); return comQueixo(P, 0.4); };
export const CABELO_SHAPE = CAB_SH;

// ================== "Boxe" — o treinador ==================
const cabTreinador = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 80, 10); cc.quadraticCurveTo(s * 92, -40, s * 66, -60); cc.quadraticCurveTo(s * 70, -20, s * 60, 10); cc.closePath(); }, '#b8b8c0', { lw: 4 }); shape(c, cc => { cc.moveTo(-40, -66); cc.quadraticCurveTo(0, -80, 40, -66); }, null, { stroke: 'rgba(255,255,255,0.5)', lw: 6 }); };
export const treinadorBoxe = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#24345a', perna: '#3a3a44', sapato: '#2a2a30', olhos: '#3a2a1e', sob: '#8a8a92', curta: true, largura: 72, cabeloFrente: cabTreinador, extra: (c) => { shape(c, cc => { cc.moveTo(-30, -236); cc.lineTo(0, -200); cc.lineTo(30, -236); }, null, { stroke: '#f2f2ea', lw: 6 }); line(c, [[0, -205], [0, -160]], '#e0a030', 3); rrect(c, -10, -164, 20, 14, 4, '#c8c8d0', { lw: 3 }); shape(c, cc => { cc.moveTo(30, -240); cc.quadraticCurveTo(60, -236, 64, -150); cc.lineTo(44, -150); cc.quadraticCurveTo(44, -210, 26, -226); cc.closePath(); }, '#e8e4dc', { lw: 4 }); } }, { s: 1.08, olho: 0.85, cab: 0.86, blush: 0.06, bigode: '#9a9aa2', rugas: true });
  P.d.volume = true; P.d.ombro = 54; return comQueixo(P, 0.6); };

// ================== "Avaliador olfativo" — cientistas de jaleco ==================
// jaleco branco: gola em V com camisa colorida, lapelas, bolso com canetas
const jalecoX = (camisa, gravata = null) => (c) => {
  shape(c, cc => { cc.moveTo(-30, -238); cc.lineTo(30, -238); cc.lineTo(0, -168); cc.closePath(); }, camisa, { lw: 4 });
  if (gravata) poly(c, [[-7, -234], [7, -234], [10, -186], [0, -172], [-10, -186]], gravata, { lw: 3 });
  for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 30, -240); cc.lineTo(s * 52, -232); cc.lineTo(s * 30, -196); cc.lineTo(s * 4, -164); cc.closePath(); }, '#e6e8ea', { lw: 4 });
  line(c, [[0, -166], [0, -44]], 'rgba(0,0,0,0.22)', 3); for (const y of [-140, -100, -64]) circle(c, 6, y, 4, '#c8ccd2', { lw: 2 });
  rrect(c, -46, -160, 30, 30, 3, '#eef0f2', { lw: 3 }); line(c, [[-38, -176], [-38, -150]], '#2a5ab0', 4); line(c, [[-28, -172], [-28, -150]], '#d8302a', 4);
};
const cabPreso = (cor) => (c) => { shape(c, cc => { cc.moveTo(-82, 20); cc.quadraticCurveTo(-96, -96, 0, -100); cc.quadraticCurveTo(96, -96, 82, 20); cc.quadraticCurveTo(70, -40, 10, -56); cc.quadraticCurveTo(-60, -44, -82, 20); cc.closePath(); }, cor, { lw: 5 }); circle(c, 0, -104, 26, cor, { lw: 5 }); };
// nariz grande e expressivo (P.fareja 0..1 abre as narinas; P.narizK escala), olhos em espiral (P.espiral)
export function narizGrande(P, k0 = 1) {
  const r = P.rosto.bind(P);
  P.rosto = (c, t) => {
    r(c, t);
    const fx = (P.olhar[0] * 7 + P.rostoX) * 1.2, fy = P.olhar[1] * 6 + P.rostoY, k = k0 * (P.narizK ?? 1) * (1 + (P.fareja || 0) * 0.12);
    c.save(); c.translate(fx, 14 + fy); c.scale(k, k);
    shape(c, cc => { cc.moveTo(-4, -30); cc.quadraticCurveTo(10, -26, 14, 2); cc.quadraticCurveTo(30, 6, 26, 20); cc.quadraticCurveTo(20, 32, 0, 30); cc.quadraticCurveTo(-20, 32, -26, 20); cc.quadraticCurveTo(-30, 6, -14, 2); cc.quadraticCurveTo(-10, -26, -4, -30); cc.closePath(); }, P.d.pele, { lw: 4.5 });
    ellipse(c, -6, -8, 5, 9, 'rgba(255,255,255,0.6)', { stroke: null });
    const ab = 1 + (P.fareja || 0) * 0.9;
    for (const s of [-1, 1]) ellipse(c, s * 10, 22, 4.5 * ab, 3 * ab, '#3a2028', { stroke: null });
    c.restore();
    if (P.espiral > 0) for (const s of [-1, 1]) {
      const x = s * 28 + fx / 1.2, y = -8 + fy, kk = P.olhoTam;
      c.save(); c.globalAlpha *= P.espiral; ellipse(c, x, y, 22 * kk, 26 * kk, '#ffffff', { lw: 4.5 });
      c.beginPath(); for (let a = 0; a < 14; a += 0.2) { const rr = a * 1.35 * kk; c.lineTo(x + Math.cos(a + t * 9 * s) * rr, y + Math.sin(a + t * 9 * s) * rr * 1.15); } c.strokeStyle = '#2b1f2a'; c.lineWidth = 3.5; c.stroke(); c.restore();
    }
  };
  const rr = P.reset.bind(P); P.reset = () => { rr(); P.fareja = 0; P.narizK = 1; P.espiral = 0; return P; }; P.reset();
  return P;
}
// O AVALIADOR (protagonista): ~30 anos, jaleco branco, cabelo bagunçado, nariz expressivo
export const avaliador = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#f6f6f2', perna: '#34405a', sapato: '#4a3226', olhos: '#4a2c18', sob: '#3a2416', curta: false, barra: -44, largura: 78, cabeloFrente: cabBagunca('#3a2416'), extra: jalecoX('#6aa8e0', '#2a4a8a') }, { s: 1.04, olho: 1.06, cab: 0.98, blush: 0.18 });
  P.d.volume = true; P.d.roupaSombra = 'rgba(90,110,140,0.35)'; comQueixo(P, 0); return narizGrande(P, 1.05); };
// colegas de laboratório
export const colegaLab = (i) => {
  const mulher = i % 2 === 0, cab = ['#1a1210', '#7a3a1a', '#3a2414', '#c8a060'][i % 4], camisa = ['#e2775c', '#35a868', '#8a5cc7', '#f4c430'][i % 4];
  const P = adulto({ pele: '#fbf7ef', roupa: '#f6f6f2', perna: ['#3a3a44', '#3a4a6a', '#5a4a3a'][i % 3], sapato: '#2a2a30', olhos: '#2a1a12', sob: cab, curta: false, barra: -44, largura: 76, cabeloFrente: mulher ? cabPreso(cab) : cabBagunca(cab), extra: jalecoX(camisa) }, { s: mulher ? 0.96 : 1.0, olho: 0.95, cab: 0.94, blush: mulher ? 0.25 : 0.1, oculos: i === 1 ? '#2b1f2a' : null, batom: mulher ? '#c84a5a' : null });
  P.d.volume = true; P.d.roupaSombra = 'rgba(90,110,140,0.35)'; comQueixo(P, 0); return narizGrande(P, 0.8); };

// ================== "O segurança do museu" ==================
const cabSegPreto = (c) => { shape(c, cc => { cc.moveTo(-80, 2); cc.quadraticCurveTo(-90, -86, -6, -96); cc.quadraticCurveTo(80, -100, 84, -20); cc.lineTo(80, 4); cc.quadraticCurveTo(70, -44, 40, -54); cc.lineTo(30, -66); cc.lineTo(12, -54); cc.lineTo(-6, -68); cc.lineTo(-22, -54); cc.quadraticCurveTo(-64, -50, -80, 2); cc.closePath(); }, '#16141a', { lw: 5 }); ellipse(c, -26, -80, 22, 6, 'rgba(255,255,255,0.16)', { stroke: null }, -0.3); };
// uniforme azul-marinho: gola, dragonas, crachá com foto, rádio preso no ombro, cinto
const uniformeSeg = (c, p) => {
  shape(c, cc => { cc.moveTo(-28, -238); cc.lineTo(0, -206); cc.lineTo(28, -238); }, null, { stroke: '#2e3e66', lw: 10 });
  for (const s of [-1, 1]) rrect(c, s * 50 - 16, -244, 32, 12, 3, '#2e3e66', { lw: 3 });
  line(c, [[0, -206], [0, -132]], 'rgba(0,0,0,0.3)', 3); for (const y of [-190, -164]) circle(c, 0, y, 3.5, '#c8ccd6', { stroke: null });
  if (!p?.semCracha) { rrect(c, 14, -206, 34, 44, 4, '#f2f2ee', { lw: 3 }); rrect(c, 19, -201, 13, 15, 2, '#9aa6b8', { stroke: null }); line(c, [[19, -180], [43, -180]], '#5a6a8a', 3); line(c, [[19, -172], [38, -172]], '#5a6a8a', 3); line(c, [[31, -214], [31, -206]], '#2a5ab0', 3); }
  rrect(c, -46, -226, 18, 30, 5, '#1a1a20', { lw: 3 }); line(c, [[-40, -226], [-40, -244]], '#1a1a20', 4);
  rrect(c, -60, -140, 120, 14, 3, '#121418', { lw: 3 }); rrect(c, -10, -142, 20, 18, 3, '#b8bcc6', { lw: 2 });
};
export const seguranca = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#1e2a48', perna: '#1a2440', sapato: '#121216', olhos: '#2a1a12', sob: '#16141a', curta: false, largura: 60, cabeloFrente: cabSegPreto, extra: uniformeSeg }, { s: 1.02, olho: 1.0, cab: 0.94, blush: 0.08, barba: '#2a2630' });
  P.d.volume = true; P.d.roupaSombra = 'rgba(0,0,0,0.28)'; return comQueixo(P, 0.2); };
// costas do segurança (câmera atrás dele): nuca com cabelo preto curto
export function costasSeg(c, P) { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1); circle(c, hx, hy, r, '#fbf7ef', { lw: 6 }); shape(c, cc => { cc.arc(hx, hy - 2 * P.s, r + 3, Math.PI * 0.95, Math.PI * 2.05); cc.quadraticCurveTo(hx, hy + r * 0.15, hx - r - 2, hy + r * 0.05); cc.closePath(); }, '#16141a', { lw: 5 }); for (const s of [-1, 1]) ellipse(c, hx + s * r * 0.98, hy + 8 * P.s, 10 * P.s, 16 * P.s, '#fbf7ef', { lw: 4 }); }
// o diretor do museu: idoso, óculos, terno marrom, gravata vinho
export const diretor = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#4a3a30', perna: '#3a3030', sapato: '#1a1414', olhos: '#3a3a40', sob: '#d8d8dc', curta: false, largura: 64, cabeloFrente: (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 80, 12); cc.quadraticCurveTo(s * 90, -44, s * 62, -62); cc.quadraticCurveTo(s * 66, -20, s * 62, 14); cc.closePath(); }, '#e4e4e8', { lw: 4 }); },
  extra: (c) => { shape(c, cc => { cc.moveTo(-26, -238); cc.lineTo(26, -238); cc.lineTo(14, -150); cc.lineTo(-14, -150); cc.closePath(); }, '#f2efe6', { lw: 4 }); poly(c, [[-7, -236], [7, -236], [10, -170], [0, -156], [-10, -170]], '#6a1a2a', { lw: 3 }); for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 26, -238); cc.lineTo(s * 50, -232); cc.lineTo(s * 14, -150); cc.closePath(); }, '#3a2c24', { lw: 4 }); } },
  { s: 0.98, olho: 0.85, cab: 0.9, blush: 0.04, oculos: '#3a3a40', rugas: true, bigode: '#d8d8dc' });
  P.d.volume = true; return comQueixo(P, 0.3); };
// a menina de vestido branco antigo, descalça
export const meninaBranca = () => { const P = menino({ s: 0.7, pele: '#f4f2ee', roupa: '#f2f0ea', bermudaCor: '#f2f0ea', chinelo: '#f4f2ee', olhos: '#1a1418',
  cabelo: (c) => { shape(c, cc => { cc.moveTo(-84, 120); cc.quadraticCurveTo(-100, -100, 0, -100); cc.quadraticCurveTo(100, -100, 84, 120); cc.quadraticCurveTo(66, 30, 60, -30); cc.quadraticCurveTo(0, -60, -60, -30); cc.quadraticCurveTo(-66, 30, -84, 120); cc.closePath(); }, '#141016', { lw: 5 }); },
  extra: (c) => { shape(c, cc => { cc.moveTo(-50, -150); cc.lineTo(-88, -40); cc.quadraticCurveTo(0, -24, 88, -40); cc.lineTo(50, -150); cc.closePath(); }, '#f2f0ea', { lw: 5 }); for (let k = -2; k <= 2; k++) line(c, [[k * 16, -140], [k * 30, -44]], 'rgba(0,0,0,0.08)', 3); shape(c, cc => { cc.moveTo(-28, -236); cc.quadraticCurveTo(0, -222, 28, -236); }, null, { stroke: '#d8d4c8', lw: 8 }); } });
  P.d.volume = true; return P; };

// ================= "Por que corremos no escuro?" =================
// RAPAZ DO ESCURO (~22): cabelo preto bagunçado, camiseta larga mostarda, bermuda cinza, meias brancas
const CAB_RE = '#16120e';
export const rapazE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#e0a43a', perna: '#fbf7ef', sapato: '#f4f2ec', olhos: '#4a2c16', sob: CAB_RE, largura: 82, barra: -92,
    cabeloFrente: cabBag(CAB_RE), extra: (c) => { rrect(c, -70, -124, 140, 56, 14, '#5a6070', { lw: 5 }); line(c, [[0, -116], [0, -74]], '#3a3e4a', 4); shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -212, 28, -238); }, null, { stroke: '#a8782a', lw: 6 }); } },
    { s: 1.0, olho: 0.98, blush: 0.12, cab: 1.0 });
  P.d.volume = true; return P; };
// ANCESTRAL (cabeça branca): cabelo e barba desgrenhados, veste de pele de animal
export const ancestralE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#9a6a3a', perna: '#fbf7ef', sapato: '#6a4a30', olhos: '#2a1a10', sob: '#2a1a10', barra: -96, largura: 74, curta: true,
    cabeloFrente: (c) => { shape(c, c => { c.moveTo(-90, 40); for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.05 + i / 12 * 0.9), r = i % 2 ? 98 : 114; c.lineTo(Math.cos(a) * r, -10 + Math.sin(a) * r); } c.lineTo(90, 40); c.quadraticCurveTo(70, -40, 0, -52); c.quadraticCurveTo(-70, -40, -90, 40); c.closePath(); }, '#2a1a10'); },
    extra: (c) => { for (let i = 0; i < 9; i++) { const x = -62 + i * 15; shape(c, cc => { cc.moveTo(x - 8, -146); cc.lineTo(x, -104 - (i % 2) * 14); cc.lineTo(x + 8, -146); cc.closePath(); }, '#7a4a22', { lw: 3 }); } for (let k = 0; k < 5; k++) ellipse(c, -40 + k * 20, -200 + (k % 2) * 30, 7, 5, '#6a4020', { stroke: null }); } },
    { barba: '#2a1a10', s: 1.0, olho: 0.9, cab: 0.9 });
  P.d.volume = true; const r = P.rosto.bind(P); P.rosto = (c, t) => { r(c, t); c.save(); c.globalAlpha = 0.85; shape(c, cc => { cc.moveTo(-60, 30); cc.quadraticCurveTo(-60, 92, 0, 100); cc.quadraticCurveTo(60, 92, 60, 30); cc.quadraticCurveTo(30, 60, 0, 58); cc.quadraticCurveTo(-30, 60, -60, 30); }, '#2a1a10', { stroke: null }); c.restore(); }; return P; };
// criança (8 anos) e vovô (80 anos)
export const criancaE = () => { const P = menino({ s: 0.62, pele: '#fbf7ef', roupa: '#35a868', bermudaCor: '#3a6ab0', chinelo: '#f2f2ea', olhos: '#3a2414', cabelo: cabeloMenino('#3a2414') }); P.d.volume = true; return P; };
export const vovoE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8a6a9a', perna: '#5a5a66', sapato: '#3a2a20', olhos: '#3a2a2a', sob: '#e8e8ec', curta: false,
    cabeloFrente: (c) => { for (const s of [-1, 1]) shape(c, c => { c.moveTo(s * 80, 12); c.quadraticCurveTo(s * 84, -30, s * 64, -44); c.quadraticCurveTo(s * 60, -10, s * 68, 14); c.closePath(); }, '#e8e8ec'); } }, { bigode: '#f2f2f4', rugas: true, s: 0.96, olho: 0.78 });
  P.d.volume = true; return P; };
// operador do cérebro (camisa de técnico + fone com microfone)
const OPC = [['#2f7fe0', '#1a1210'], ['#e2473a', '#6a3a1a'], ['#35a868', '#141010'], ['#f4c430', '#2a1a10']];
export const operadorE = (i) => { const [roupa, cab] = OPC[i % OPC.length]; const P = adulto({ pele: '#fbf7ef', roupa, perna: '#2e3448', sapato: '#f2f0ea', olhos: '#3a2414', sob: cab, curta: false, cabeloFrente: i % 2 ? cabeloMenino(cab) : cabBag(cab) }, { s: 1.0, olho: 0.98, cab: 1.0 });
  P.d.volume = true; const cf = P.d.cabeloFrente; P.d.cabeloFrente = (c, p, t) => { cf(c, p, t); shape(c, cc => cc.arc(0, -10, 92, Math.PI * 1.08, Math.PI * 1.92), null, { stroke: '#2a2a32', lw: 10 }); rrect(c, -102, -14, 30, 50, 12, '#3a3a46', { lw: 4 }); shape(c, cc => { cc.moveTo(-90, 30); cc.quadraticCurveTo(-80, 70, -30, 66); }, null, { stroke: '#2a2a32', lw: 6 }); circle(c, -28, 66, 9, '#2a2a32', { stroke: null }); }; return P; };
// pessoa tranquila (tela dividida)
export const calmoE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#5a8ac8', perna: '#2e3448', sapato: '#f2f0ea', olhos: '#3a2414', sob: '#5a3a1a', curta: false, cabeloFrente: cabeloMenino('#5a3a1a') }, { s: 1.0, olho: 0.9, cab: 1.0 }); P.d.volume = true; return P; };

// ================== "O cachorro" (comédia adulta) ==================
// DIEGO: jovem, cabelo preto bagunçado, camiseta verde, jeans, tênis branco novinho
export const diegoE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3f8a6a', perna: '#34507a', sapato: '#f6f6f2', olhos: '#3a2414', sob: '#141014', curta: true, largura: 58, cabeloFrente: cabBagunca('#141014'),
    extra: (c) => { shape(c, cc => { cc.moveTo(-34, -238); cc.quadraticCurveTo(0, -216, 34, -238); }, null, { stroke: '#2a6a4e', lw: 7 }); } }, { s: 1.0, olho: 1.04, cab: 0.96, blush: 0.12, olheira: '#cbbcd0' });
  P.d.volume = true; P.d.sola = '#d8d8d0'; return P; };
// LOJISTA: barrigudo, careca com laterais, bigode, regata, bermuda e chinelo — indiferente a tudo
export const lojistaE = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#ece8dc', perna: '#5a6a7a', sapato: '#3a7ad8', olhos: '#3a2a1e', sob: '#3a3030', curta: true, largura: 86, barra: -96, cabeloFrente: (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 80, 12); cc.quadraticCurveTo(s * 88, -36, s * 62, -52); cc.quadraticCurveTo(s * 66, -16, s * 68, 14); cc.closePath(); }, '#3a3030', { lw: 4 }); },
    extra: (c) => { shape(c, cc => { cc.moveTo(-30, -238); cc.lineTo(-36, -180); cc.moveTo(30, -238); cc.lineTo(36, -180); }, null, { stroke: 'rgba(0,0,0,0.12)', lw: 5 }); ellipse(c, 14, -120, 22, 12, 'rgba(200,180,120,0.25)', { stroke: null }); } }, { s: 1.06, olho: 0.8, cab: 0.92, blush: 0.06, bigode: '#3a3030', rugas: true, barba: '#3a3030' });
  P.d.volume = true; return P; };
// MULHER: moralista, coque alto, óculos, blusa lilás, bolsa a tiracolo
export const mulherMoral = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#9a6ab0', perna: '#4a4a5a', sapato: '#7a2a3a', olhos: '#3a2414', sob: '#6a4a2a', curta: false, largura: 70, barra: -70, cabeloFrente: (c) => { circle(c, 0, -112, 34, '#6a4a2a', { lw: 5 }); shape(c, cc => { cc.moveTo(-84, 20); cc.quadraticCurveTo(-96, -96, 0, -98); cc.quadraticCurveTo(96, -96, 84, 20); cc.quadraticCurveTo(76, -44, 0, -56); cc.quadraticCurveTo(-76, -44, -84, 20); cc.closePath(); }, '#6a4a2a', { lw: 5 }); },
    extra: (c) => { shape(c, cc => { cc.moveTo(-40, -238); cc.lineTo(0, -200); cc.lineTo(40, -238); }, null, { stroke: '#f2e8f4', lw: 6 }); } }, { s: 0.98, olho: 0.86, cab: 0.92, blush: 0.2, batom: '#b03a5a', brincos: '#e8c860', rugas: true });
  P.d.volume = true; const r = P.rosto.bind(P); P.rosto = (c, t) => { r(c, t); const fx = P.rostoX || 0; for (const s of [-1, 1]) circle(c, s * 28 + fx, -8, 22, null, { stroke: '#7a2a3a', lw: 4 }); line(c, [[-6 + fx, -8], [6 + fx, -8]], '#7a2a3a', 4); }; return P; };

// ================== "Respiração na corrida" ==================
// CORREDOR: jovem atlético, faixa de cabeça turquesa, camiseta esportiva laranja com detalhes brancos, short preto, tênis turquesa
const shortsDe = (cor) => (c, P) => {
  const B = (P.d.barra ?? -36) - 30;
  rrect(c, -46, B - 22, 92, 42, 12, cor, { lw: 5 });
  for (const side of [-1, 1]) {
    const L = P.pernas?.[side < 0 ? 0 : 1], hip = [side * 18, B];
    const alvo = L ? (L.j || L.p) : [side * 22, -10];
    const u = L ? (L.j ? 0.62 : 0.42) : 0.42;
    limb(c, [hip, [lerp(hip[0], alvo[0], u), lerp(hip[1], alvo[1], u)]], 40, cor, { lw: 5 });
  }
  line(c, [[-44, B - 6], [44, B - 6]], 'rgba(255,255,255,0.12)', 4);
};
const camisetaEsporte = (c) => {
  shape(c, cc => { cc.moveTo(-30, -238); cc.lineTo(0, -206); cc.lineTo(30, -238); }, null, { stroke: '#f6f2ea', lw: 8 });
  for (const s of [-1, 1]) line(c, [[s * 50, -200], [s * 52, -150]], '#f6f2ea', 6);
  shape(c, cc => { cc.moveTo(-34, -186); cc.quadraticCurveTo(0, -170, 34, -196); }, null, { stroke: 'rgba(255,255,255,0.55)', lw: 5 });
};
const CAB_COR = '#141014';
const cabCorredor = (c) => {
  shape(c, cc => { cc.moveTo(-82, -6); cc.quadraticCurveTo(-92, -64, -66, -86); cc.lineTo(-52, -106); cc.lineTo(-30, -94); cc.lineTo(-10, -116); cc.lineTo(10, -96); cc.lineTo(34, -114); cc.lineTo(46, -92); cc.lineTo(72, -94); cc.quadraticCurveTo(96, -56, 82, -6); cc.quadraticCurveTo(60, -50, 0, -54); cc.quadraticCurveTo(-60, -50, -82, -6); cc.closePath(); }, CAB_COR, { lw: 5 });
  ellipse(c, -30, -84, 20, 6, 'rgba(255,255,255,0.16)', { stroke: null }, -0.3);
  // faixa de cabeça
  c.save(); c.beginPath(); c.arc(0, 0, 76, 0, Math.PI * 2); c.clip();
  shape(c, cc => { cc.moveTo(-90, -40); cc.quadraticCurveTo(0, -70, 90, -40); cc.lineTo(90, -16); cc.quadraticCurveTo(0, -46, -90, -16); cc.closePath(); }, '#2fc4b8', { lw: 4 });
  line(c, [[-70, -36], [70, -36]], 'rgba(255,255,255,0.35)', 3);
  c.restore();
};
function extrasRosto(P) {
  const r = P.rosto.bind(P);
  P.rosto = (c, t) => {
    r(c, t);
    const fx = P.olhar[0] * 7 + P.rostoX, fy = P.olhar[1] * 6 + P.rostoY, mx = fx * 0.9, my = 36 + fy * 0.8;
    if (P.narina > 0) for (const s of [-1, 1]) ellipse(c, fx * 1.15 + s * 9, 22 + fy, 4 + 3 * P.narina, 3 + 2 * P.narina, '#2b1f2a', { stroke: null });
    if (P.bochecha > 0) for (const s of [-1, 1]) { c.save(); c.globalAlpha = P.bochecha; ellipse(c, s * 50 + fx * 0.7, 30 + fy, 22, 18, '#ff8f9a', { stroke: null }); c.restore(); }
    if (P.lingua > 0) { const k = P.lingua; shape(c, cc => { cc.moveTo(mx - 11, my + 12); cc.quadraticCurveTo(mx - 14, my + 26 + 30 * k, mx + 2, my + 30 + 30 * k); cc.quadraticCurveTo(mx + 16, my + 26 + 30 * k, mx + 11, my + 12); cc.closePath(); }, '#ff6a7a', { lw: 4 }); line(c, [[mx, my + 16], [mx, my + 14 + 22 * k]], 'rgba(160,30,50,0.6)', 3); }
    if (P.gotas > 0) { c.save(); c.globalAlpha = P.gotas; for (let i = 0; i < 5; i++) { const u = (t * 1.3 + i * 0.23) % 1, sx = (i % 2 ? 1 : -1) * (60 + i * 6), sy = -50 + i * 14 + u * 90; shape(c, cc => { cc.moveTo(sx, sy - 12); cc.quadraticCurveTo(sx + 8, sy + 4, sx, sy + 7); cc.quadraticCurveTo(sx - 8, sy + 4, sx, sy - 12); }, '#8fd8ff', { lw: 3 }); } c.restore(); }
  };
  const rs = P.reset.bind(P); P.reset = () => { rs(); P.narina = 0; P.bochecha = 0; P.lingua = 0; P.gotas = 0; return P; }; P.reset();
  return P;
}
export const corredorR = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#e8552e', perna: '#fbf7ef', sapato: '#2fc4b8', olhos: '#3a2414', sob: CAB_COR, curta: true, largura: 54, barra: -132, cabeloFrente: cabCorredor, extra: camisetaEsporte },
    { s: 1.0, olho: 1.02, cab: 0.94, blush: 0.14 });
  P.d.volume = true; P.d.sola = '#f4f4f0'; P.d.biceps = 0.85; P.d.aposPernas = shortsDe('#17171c'); P.d.pernaW = 17; return extrasRosto(P); };
// AMIGO: cabelo cacheado, barba, regata azul, short cinza, tênis amarelo
export const amigoR = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#2f6ad8', perna: '#fbf7ef', sapato: '#f2c230', olhos: '#2a1610', sob: '#2a1a10', curta: true, largura: 58, barra: -132, cabeloFrente: cacheado('#2a1a10'),
    extra: (c) => { shape(c, cc => { cc.moveTo(-26, -238); cc.quadraticCurveTo(0, -210, 26, -238); }, null, { stroke: '#f6f2ea', lw: 7 }); for (const s of [-1, 1]) line(c, [[s * 44, -232], [s * 50, -160]], '#1f4aa8', 5); } },
    { s: 1.03, olho: 0.96, cab: 0.94, blush: 0.16, barba: '#2a1a10' });
  P.d.volume = true; P.d.sola = '#f4f4f0'; P.d.biceps = 0.8; P.d.aposPernas = shortsDe('#6a6e7a'); P.d.pernaW = 17; return extrasRosto(P); };

// ciclo de corrida de perfil (frente = +x local). ph: fase (rad); k: amplitude (0.6 trote … 1.7 sprint)
export function correr(Q, ph, { k = 1, lean = 0.08, braco = 1 } = {}) {
  const B = (Q.d.barra ?? -36) - 30, Lp = -B / 2 + 4;
  const pernas = [];
  const jump = (5 + 15 * k) * Math.abs(Math.cos(ph));
  for (const side of [-1, 1]) {
    const p = ph + (side > 0 ? Math.PI : 0), apoio = Math.sin(p) > 0;
    const sw = Math.max(0, -Math.sin(p));
    const fx = side * 24 + 50 * k * Math.cos(p) + (apoio ? 0 : -14 * k * sw);
    const fy = apoio ? jump / Q.s : -sw * (30 + 44 * k) * (0.7 + 0.6 * Math.max(0, -Math.cos(p)));
    const hip = [side * 18, B], dx = fx - hip[0], dy = fy - hip[1], d = Math.min(Math.hypot(dx, dy), 2 * Lp - 1);
    const h = Math.sqrt(Math.max(0, Lp * Lp - (d / 2) ** 2)), ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
    const j = [hip[0] + ux * d / 2 + uy * h, hip[1] + uy * d / 2 - ux * h];
    pernas.push({ p: [fx, fy], j, r: apoio ? 0 : -0.35 * sw * Math.sign(Math.cos(p) + 0.001) });
  }
  Q.pernas = pernas; Q.jump = jump; Q.lean = lean; Q.walk = null;
  for (const side of [-1, 1]) {
    const p = ph + (side > 0 ? 0 : Math.PI), cs = Math.cos(p);   // braço oposto à perna do mesmo lado
    const kb = k * braco;   // frente = mão sobe perto do peito; trás = mão desce perto do quadril, por fora
    Q.ik(side, side * (64 - 14 * kb * cs) + 22 * kb * cs, -150 - 52 * kb * cs, false);
  }
  Q.headY = -Math.abs(Math.sin(ph)) * 3 * k;
  return Q;
}

// ================== "Como reagir a uma queda" ==================
// LUCAS: jovem, cabelo castanho bagunçado, camiseta azul, calça preta, tênis esportivo branco com faixa vermelha
export const lucasQ = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#2f6ad8', perna: '#1c1c22', sapato: '#f4f4ee', olhos: '#3a2414', sob: '#3a2414', curta: true, largura: 56, barra: -126, cabeloFrente: cabBagunca('#3a2414'),
    extra: (c) => { shape(c, cc => { cc.moveTo(-30, -238); cc.quadraticCurveTo(0, -214, 30, -238); }, null, { stroke: '#1f4aa8', lw: 7 }); } }, { s: 1.0, olho: 1.04, cab: 0.95, blush: 0.14 });
  P.d.volume = true; P.d.sola = '#e2473a'; return extrasRosto(P); };
// AMIGA: cabelo comprido, blusa verde, calça escura
export const amigaQ = () => { const P = mulherBase({}, '#3aa070'); P.d.volume = true; return extrasRosto(P); };

// ================== ANSIEDADE: CADA UM REAGE DE UM JEITO ==================
// 1 BETO, o insone (~28): pijama azul listrado, cabelo escuro arrepiado, olheiras fundas
const pijamaAz = (c) => { for (let k = -2; k <= 2; k++) line(c, [[k * 22, -236], [k * 24, -128]], 'rgba(255,255,255,0.45)', 6); for (const y of [-200, -160]) circle(c, 0, y, 5, '#f6f2ea', { lw: 2.5 }); };
export const insone = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#4a6ab8', perna: '#4a6ab8', sapato: '#fbf7ef', olhos: '#3a2414', sob: '#24180e', curta: false, largura: 60, barra: -126, cabeloFrente: cabBagunca('#24180e'), extra: pijamaAz },
  { s: 1.0, olho: 1.08, cab: 0.95, blush: 0.06, olheira: 'rgba(110,70,120,0.75)' }); P.d.volume = true; P.d.sola = '#d8d0c8'; return extrasRosto(P); };
// 2 CLARA, sem fome (~30): cabelo castanho na altura dos ombros, blusa lilás
export const semFome = () => { const P = mulherBase({ olheira: 'rgba(150,110,150,0.5)' }, '#a884d0'); P.d.volume = true; return extrasRosto(P); };
// 3 DUDU, o que come (~26): moletomLar laranja com capuz, cabelo cacheado, barba cheia
const moletomLar = (c) => { shape(c, cc => { cc.moveTo(-52, -232); cc.quadraticCurveTo(0, -190, 52, -232); cc.quadraticCurveTo(30, -250, 0, -248); cc.quadraticCurveTo(-30, -250, -52, -232); cc.closePath(); }, '#c8641e', { lw: 4 });
  for (const s of [-1, 1]) line(c, [[s * 12, -212], [s * 14, -176]], '#f6f2ea', 4); rrect(c, -40, -168, 80, 34, 10, '#d8701e', { stroke: 'rgba(0,0,0,0.3)', lw: 3 }); };
export const comilao = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#ee8a2e', perna: '#3a4258', sapato: '#2a2a30', olhos: '#2a1610', sob: '#2a1a10', curta: false, largura: 70, barra: -120, cabeloFrente: cacheado('#2a1a10'), extra: moletomLar },
  { s: 1.04, olho: 0.98, cab: 0.95, blush: 0.2, barba: '#2a1a10' }); P.d.volume = true; P.d.sola = '#f4f4f0'; return extrasRosto(P); };
// 4 TETO, o inquieto (~24): cabelo ruivo espetado, óculos redondos, camisa verde
const cabEspetado = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, 6); cc.lineTo(-96, -40); cc.lineTo(-74, -50); cc.lineTo(-92, -98); cc.lineTo(-50, -86); cc.lineTo(-44, -134); cc.lineTo(-12, -100); cc.lineTo(10, -142); cc.lineTo(28, -100); cc.lineTo(66, -126); cc.lineTo(62, -84); cc.lineTo(98, -80); cc.lineTo(80, -44); cc.lineTo(90, 6); cc.quadraticCurveTo(70, -40, 30, -54); cc.quadraticCurveTo(-20, -44, -54, -48); cc.quadraticCurveTo(-74, -30, -80, 6); cc.closePath(); }, cor, { lw: 5 }); ellipse(c, -24, -84, 20, 6, 'rgba(255,255,255,0.25)', { stroke: null }, -0.3); };
const camisaVerde = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 4, -238); cc.lineTo(s * 36, -236); cc.lineTo(s * 20, -212); cc.closePath(); }, '#e8f0e0', { lw: 3.5 }); line(c, [[0, -228], [0, -130]], 'rgba(0,0,0,0.18)', 3); for (const y of [-208, -178, -148]) circle(c, 6, y, 4, '#e8f0e0', { lw: 2 }); };
export const inquieto = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3aa05a', perna: '#5a4a3a', sapato: '#e2473a', olhos: '#3a6a2a', sob: '#c0501e', curta: true, largura: 54, barra: -128, cabeloFrente: cabEspetado('#d8642a'), extra: camisaVerde },
  { s: 0.98, olho: 1.0, cab: 0.95, blush: 0.22, oculos: '#2a2a30' }); P.d.volume = true; P.d.sola = '#f4f4f0'; return extrasRosto(P); };
// 5 NINA, a que some (~22): moletomLar cinza com capuz, cabelo preto curto com franja reta
const cabFranja = (cor) => (c, p) => { if (p?.capuz) return; shape(c, cc => { cc.moveTo(-88, 40); cc.quadraticCurveTo(-104, -80, -20, -98); cc.quadraticCurveTo(70, -110, 92, -40); cc.quadraticCurveTo(100, 0, 88, 40); cc.lineTo(74, 40); cc.lineTo(72, -30); cc.lineTo(-72, -30); cc.lineTo(-74, 40); cc.closePath(); }, cor, { lw: 5 }); line(c, [[-72, -30], [72, -30]], 'rgba(255,255,255,0.12)', 3); ellipse(c, -26, -80, 22, 6, 'rgba(255,255,255,0.2)', { stroke: null }, -0.3); };
const capuzN = (c, p) => { if (!p?.capuz) return; shape(c, cc => { cc.moveTo(-96, 70); cc.quadraticCurveTo(-112, -110, 0, -112); cc.quadraticCurveTo(112, -110, 96, 70); cc.lineTo(76, 70); cc.quadraticCurveTo(84, -76, 0, -80); cc.quadraticCurveTo(-84, -76, -76, 70); cc.closePath(); }, '#7a7e88', { lw: 5 }); shape(c, cc => { cc.moveTo(-60, -40); cc.lineTo(60, -40); cc.lineTo(62, -24); cc.lineTo(-62, -24); cc.closePath(); }, '#1a1418', { lw: 3 }); };
const moletomCinza = (c) => { shape(c, cc => { cc.moveTo(-50, -234); cc.quadraticCurveTo(0, -200, 50, -234); }, null, { stroke: '#6a6e78', lw: 10 }); rrect(c, -38, -170, 76, 32, 10, '#80848e', { stroke: 'rgba(0,0,0,0.25)', lw: 3 }); };
export const evita = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#9a9ea8', perna: '#26283a', sapato: '#f4f4f0', olhos: '#2a1a14', sob: '#141014', curta: false, largura: 60, barra: -118, cabeloFrente: (c, p, t) => { cabFranja('#141014')(c, p); capuzN(c, p); }, extra: moletomCinza },
  { s: 0.94, olho: 1.04, cab: 0.94, blush: 0.2 }); P.d.volume = true; P.d.sola = '#c8c0b0'; const r = P.reset.bind(P); P.reset = () => { r(); P.capuz = false; return P; }; P.reset(); return extrasRosto(P); };
// 6 SEU OTÁVIO, o que trava (~50): cabelo grisalho, bigode, camisa social azul-clara e gravataV vinho
const gravataV = (c) => { shape(c, cc => { cc.moveTo(-26, -238); cc.lineTo(0, -222); cc.lineTo(26, -238); }, null, { stroke: '#f2f6fa', lw: 8 }); poly(c, [[-9, -224], [9, -224], [6, -212], [-6, -212]], '#8a2234', { lw: 3 }); poly(c, [[-6, -212], [6, -212], [14, -150], [0, -136], [-14, -150]], '#a42a40', { lw: 3.5 }); };
export const trava = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#a8c8e8', perna: '#3a3a44', sapato: '#3a2418', olhos: '#3a2a1e', sob: '#8a8a94', curta: false, largura: 66, barra: -124, cabeloFrente: cabChefe, extra: gravataV },
  { s: 1.04, olho: 0.9, cab: 0.9, blush: 0.12, rugas: true, bigode: '#8a8a94' }); P.d.volume = true; P.d.sola = '#5a4030'; return extrasRosto(P); };

// ================== TRÊS TIPOS DE PESSOAS COM MENSAGEM ==================
// CAIO (~23), o que responde na hora: camiseta vermelha, cabelo curto castanho, sorrisão
const cabCurto = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, -2); cc.quadraticCurveTo(-88, -92, 0, -98); cc.quadraticCurveTo(86, -94, 80, -2); cc.quadraticCurveTo(72, -46, 40, -56); cc.lineTo(20, -46); cc.lineTo(-6, -58); cc.lineTo(-30, -48); cc.quadraticCurveTo(-66, -50, -80, -2); cc.closePath(); }, cor, { lw: 5 }); ellipse(c, -24, -78, 22, 6, 'rgba(255,255,255,0.2)', { stroke: null }, -0.3); };
const camVermelha = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -214, 28, -238); }, null, { stroke: '#a82a24', lw: 7 }); };
export const caioM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#e2473a', perna: '#2e3a5a', sapato: '#f4f4ee', olhos: '#3a2414', sob: '#3a2414', curta: true, largura: 56, barra: -126, cabeloFrente: cabCurto('#3a2414'), extra: camVermelha },
  { s: 1.0, olho: 1.04, cab: 0.95, blush: 0.22 }); P.d.volume = true; P.d.sola = '#e2473a'; return extrasRosto(P); };
// TIAGO (~22), o que pensa demais: óculos, camiseta azul, cabelo repartido de lado
const cabLado = (cor) => (c) => { shape(c, cc => { cc.moveTo(-82, 10); cc.quadraticCurveTo(-92, -90, -10, -100); cc.quadraticCurveTo(84, -104, 84, 0); cc.quadraticCurveTo(76, -50, 46, -62); cc.quadraticCurveTo(-10, -40, -60, -70); cc.quadraticCurveTo(-76, -40, -82, 10); cc.closePath(); }, cor, { lw: 5 }); line(c, [[-40, -92], [-56, -66]], 'rgba(0,0,0,0.2)', 3); ellipse(c, 10, -84, 24, 6, 'rgba(255,255,255,0.2)', { stroke: null }, -0.2); };
const camAzul = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -214, 28, -238); }, null, { stroke: '#1f4aa8', lw: 7 }); };
export const tiagoM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3a7ae0', perna: '#4a4a52', sapato: '#2a2a30', olhos: '#3a2a1e', sob: '#2a1a10', curta: true, largura: 52, barra: -128, cabeloFrente: cabLado('#2a1a10'), extra: camAzul },
  { s: 0.98, olho: 1.0, cab: 0.96, blush: 0.18, oculos: '#1e1e24' }); P.d.volume = true; P.d.sola = '#f4f4ee'; return extrasRosto(P); };
// JUCA (~24), o distraído: camiseta larga verde-oliva desbotada, cabelo bagunçado, barba por fazer, olhar meio sonolento
const camLarga = (c) => { shape(c, cc => { cc.moveTo(-34, -238); cc.quadraticCurveTo(0, -200, 34, -238); }, null, { stroke: '#6a7a4a', lw: 8 }); circle(c, 22, -150, 10, 'rgba(90,60,30,0.35)', { stroke: null }); for (const s of [-1, 1]) line(c, [[s * 20, -200], [s * 34, -140]], 'rgba(0,0,0,0.12)', 4); };
export const juca = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8a9a62', perna: '#3a4a6a', sapato: '#8a8a90', olhos: '#4a3018', sob: '#4a2e18', curta: true, largura: 80, barra: -104, cabeloFrente: cabBagunca('#5a3a1e'), extra: camLarga },
  { s: 1.02, olho: 0.98, cab: 0.95, blush: 0.12, barba: '#4a2e18' }); P.d.volume = true; P.d.sola = '#c8c0b0';
  const r = P.reset.bind(P); P.reset = () => { r(); P.palp = 0.3; return P; }; P.reset(); return extrasRosto(P); };

// ================== PESSOAS QUE QUEREM ATENÇÃO MAS NÃO SABEM PEDIR ==================
// ANDRÉ (~21), o indireto: cabelo preto liso caindo na testa, moletom cinza com bolso canguru, tímido
const cabLisoAn = (cor) => (c) => { shape(c, cc => { cc.moveTo(-84, 14); cc.quadraticCurveTo(-98, -92, 0, -100); cc.quadraticCurveTo(92, -96, 84, 10); cc.quadraticCurveTo(74, -30, 52, -40); cc.quadraticCurveTo(30, -22, 6, -30); cc.quadraticCurveTo(-20, -18, -40, -34); cc.quadraticCurveTo(-66, -30, -84, 14); cc.closePath(); }, cor, { lw: 5 }); for (const x of [-30, 0, 30]) line(c, [[x, -86], [x + 8, -40]], 'rgba(255,255,255,0.08)', 3); ellipse(c, -28, -80, 22, 6, 'rgba(255,255,255,0.18)', { stroke: null }, -0.3); };
const moletomA = (c) => { shape(c, cc => { cc.moveTo(-50, -234); cc.quadraticCurveTo(0, -200, 50, -234); }, null, { stroke: '#666a74', lw: 11 }); for (const s of [-1, 1]) line(c, [[s * 14, -222], [s * 16, -182]], '#e8e4dc', 4); rrect(c, -38, -164, 76, 34, 10, '#7e828c', { stroke: 'rgba(0,0,0,0.25)', lw: 3 }); };
export const andreA = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8e929c', perna: '#2e3448', sapato: '#f4f4ee', olhos: '#2a1a12', sob: '#15121a', curta: false, largura: 58, barra: -120, cabeloFrente: cabLisoAn('#15121a'), extra: moletomA },
  { s: 0.97, olho: 1.02, cab: 0.95, blush: 0.3 }); P.d.volume = true; P.d.sola = '#c8c0b0'; return extrasRosto(P); };
// DUDU (~22), o mandador de memes: cabelo cacheado volumoso, camiseta verde, sorriso largo
const cabCachos = (cor) => (c) => { for (let i = 0; i < 12; i++) { const a = Math.PI * (0.98 + i * 0.095); circle(c, Math.cos(a) * 82, -4 + Math.sin(a) * 82, 26, cor, { lw: 4 }); } for (const [x, y] of [[-40, -70], [-8, -84], [26, -80], [54, -62]]) circle(c, x, y, 26, cor, { lw: 4 }); for (const [x, y] of [[-30, -96], [10, -104], [44, -92]]) circle(c, x, y, 7, 'rgba(255,255,255,0.12)', { stroke: null }); };
const camVerde = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -214, 28, -238); }, null, { stroke: '#227a3e', lw: 7 }); circle(c, -26, -170, 14, '#f4c430', { lw: 3 }); for (const s of [-1, 1]) circle(c, -26 + s * 5, -174, 2.5, OUT, { stroke: null }); shape(c, cc => cc.arc(-26, -170, 7, 0.3, Math.PI - 0.3), null, { stroke: OUT, lw: 2.5 }); };
export const duduM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#3ab060', perna: '#3a4a6a', sapato: '#f4c430', olhos: '#3a2414', sob: '#2a1810', curta: true, largura: 58, barra: -126, cabeloFrente: cabCachos('#2a1810'), extra: camVerde },
  { s: 1.0, olho: 1.06, cab: 0.95, blush: 0.25 }); P.d.volume = true; P.d.sola = '#f4f4ee'; return extrasRosto(P); };
// LIPE (~24), o "tá tudo bem": cabelo castanho-claro caído, camiseta amarela, olheiras, ar cansado
const cabCaido = (cor) => (c) => { shape(c, cc => { cc.moveTo(-82, 20); cc.quadraticCurveTo(-94, -90, 0, -98); cc.quadraticCurveTo(90, -94, 84, 4); cc.quadraticCurveTo(66, -40, 20, -48); cc.quadraticCurveTo(-20, -36, -50, -20); cc.quadraticCurveTo(-72, -6, -82, 20); cc.closePath(); }, cor, { lw: 5 }); ellipse(c, -20, -80, 22, 6, 'rgba(255,255,255,0.2)', { stroke: null }, -0.3); };
const camAmarela = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -212, 28, -238); }, null, { stroke: '#c89a20', lw: 7 }); line(c, [[-20, -196], [-8, -150]], 'rgba(0,0,0,0.1)', 4); };
export const lipeT = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#f2c640', perna: '#4a5266', sapato: '#e8e4dc', olhos: '#4a3020', sob: '#7a5232', curta: true, largura: 56, barra: -124, cabeloFrente: cabCaido('#8a5c36'), extra: camAmarela },
  { s: 0.99, olho: 0.96, cab: 0.95, blush: 0.08, olheira: 'rgba(120,90,140,0.6)' }); P.d.volume = true; P.d.sola = '#c8c0b0';
  const r = P.reset.bind(P); P.reset = () => { r(); P.palp = 0.3; return P; }; P.reset(); return extrasRosto(P); };
// BRUNO (~23), o dramático: topete alto preto, camiseta vermelha, sobrancelhas expressivas
const cabTopete = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, 0); cc.quadraticCurveTo(-90, -70, -50, -92); cc.quadraticCurveTo(-30, -150, 40, -142); cc.quadraticCurveTo(90, -130, 70, -100); cc.quadraticCurveTo(92, -60, 80, 0); cc.quadraticCurveTo(70, -44, 40, -54); cc.quadraticCurveTo(0, -60, -40, -50); cc.quadraticCurveTo(-70, -40, -80, 0); cc.closePath(); }, cor, { lw: 5 }); shape(c, cc => { cc.moveTo(-30, -110); cc.quadraticCurveTo(10, -136, 50, -126); }, null, { stroke: 'rgba(255,255,255,0.2)', lw: 6 }); };
const camVermelhaB = (c) => { shape(c, cc => { cc.moveTo(-32, -238); cc.lineTo(0, -200); cc.lineTo(32, -238); }, null, { stroke: '#a42a24', lw: 7 }); };
export const brunoD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#d8403a', perna: '#22252e', sapato: '#f4f4ee', olhos: '#2a1a12', sob: '#120e10', curta: true, largura: 56, barra: -126, cabeloFrente: cabTopete('#120e10'), extra: camVermelhaB },
  { s: 1.0, olho: 1.1, cab: 0.95, blush: 0.22 }); P.d.volume = true; P.d.sola = '#d8403a'; return extrasRosto(P); };

// ================== TIPOS DE PESSOAS QUANDO QUEREM PEDIR DESCULPAS ==================
// GUTO (~24), o que finge que nada aconteceu: boné azul-marinho virado pra trás, camiseta laranja
const camLaranja = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -214, 28, -238); }, null, { stroke: '#c0601e', lw: 7 }); rrect(c, -40, -200, 80, 10, 4, '#ffffff', { stroke: null, alpha: 0.6 }); };
export const gutoD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#f08a3a', perna: '#2e3a5a', sapato: '#f4f4ee', olhos: '#3a2414', sob: '#2a1a10', curta: true, largura: 58, barra: -126, cabeloFrente: cabBoneTras('#24305a'), extra: camLaranja },
  { s: 1.02, olho: 1.04, cab: 0.95, blush: 0.2 }); P.d.volume = true; P.d.sola = '#f08a3a'; return extrasRosto(P); };
// MARCOS (~27), o que culpa o outro: cabelo penteado pra trás com gel, camisa polo lilás de gola
const cabPenteado = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, 0); cc.quadraticCurveTo(-90, -96, 0, -104); cc.quadraticCurveTo(90, -98, 80, 0); cc.quadraticCurveTo(76, -52, 40, -66); cc.quadraticCurveTo(0, -74, -40, -66); cc.quadraticCurveTo(-74, -54, -80, 0); cc.closePath(); }, cor, { lw: 5 }); for (const x of [-40, -14, 12, 38]) shape(c, cc => { cc.moveTo(x, -70); cc.quadraticCurveTo(x + 6, -90, x + 14, -100); }, null, { stroke: 'rgba(255,255,255,0.25)', lw: 3 }); };
const camPolo = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 4, -238); cc.lineTo(s * 40, -236); cc.lineTo(s * 26, -208); cc.closePath(); }, '#b8a0e8', { lw: 3.5 }); line(c, [[0, -228], [0, -192]], 'rgba(0,0,0,0.25)', 3); for (const y of [-222, -204]) circle(c, 5, y, 3.5, '#f4f0ff', { lw: 1.5 }); };
export const marcosD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#9a7ad0', perna: '#d8c8a8', sapato: '#6a4a30', olhos: '#3a2414', sob: '#2a1a12', curta: true, largura: 56, barra: -126, cabeloFrente: cabPenteado('#2a1a12'), extra: camPolo },
  { s: 1.0, olho: 0.96, cab: 0.95, blush: 0.12 }); P.d.volume = true; P.d.sola = '#3a2418'; return extrasRosto(P); };
// NANDO (~22), o que espera o outro: cabelo castanho bagunçado, camiseta azul com listra branca
const camListra = (c) => { shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -214, 28, -238); }, null, { stroke: '#1e3a78', lw: 7 }); rrect(c, -60, -186, 120, 18, 0, '#f4f4ee', { stroke: null, alpha: 0.9 }); };
export const nandoD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#2f5aa8', perna: '#4a4a52', sapato: '#e8e4dc', olhos: '#4a2a18', sob: '#5a3a1e', curta: true, largura: 56, barra: -124, cabeloFrente: cabBagunca('#6a4428'), extra: camListra },
  { s: 0.98, olho: 1.02, cab: 0.95, blush: 0.2 }); P.d.volume = true; P.d.sola = '#c8c0b0'; return extrasRosto(P); };
// FÊ (~25), o que ensaia: cabelo loiro curto, camisa de botão verde-menta
const camBotao = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 4, -238); cc.lineTo(s * 34, -236); cc.lineTo(s * 18, -210); cc.closePath(); }, '#e8f8ee', { lw: 3.5 }); line(c, [[0, -228], [0, -130]], 'rgba(0,0,0,0.2)', 3); for (const y of [-206, -176, -146]) circle(c, 6, y, 4, '#f4fff8', { lw: 2 }); rrect(c, 18, -200, 26, 22, 3, null, { stroke: 'rgba(0,0,0,0.2)', lw: 3 }); };
export const feD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#8ad8b0', perna: '#3a3e52', sapato: '#3a2a20', olhos: '#3a6a8a', sob: '#b8903a', curta: false, largura: 56, barra: -126, cabeloFrente: cabCurto('#e8c060'), extra: camBotao },
  { s: 1.0, olho: 1.0, cab: 0.95, blush: 0.26 }); P.d.volume = true; P.d.sola = '#2a2a30'; return extrasRosto(P); };
// os "outros": CAROL (blusa coral), LÉO (jaqueta verde, barba), BIA (coque, blusa mostarda)
export const carolD = () => { const P = mulherBase({ olheira: null }, '#e8705a'); P.d.volume = true; return extrasRosto(P); };
const jaquetaV = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 6, -238); cc.lineTo(s * 40, -234); cc.lineTo(s * 30, -196); cc.closePath(); }, '#3a6a3a', { lw: 3.5 }); line(c, [[0, -236], [0, -122]], '#2a4a2a', 5); rrect(c, -12, -236, 24, 40, 4, '#e8e4dc', { stroke: null }); };
export const leoD = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#4a7a4a', perna: '#2e3448', sapato: '#2a2a30', olhos: '#2a1a12', sob: '#1a1210', curta: false, largura: 60, barra: -122, cabeloFrente: cabCurto('#1a1210'), extra: jaquetaV },
  { s: 1.02, olho: 0.96, cab: 0.95, blush: 0.1, barba: '#1a1210' }); P.d.volume = true; return extrasRosto(P); };
export const biaD = () => { const P = mulherBase({ olheira: null }, '#e0b030'); P.d.volume = true; const r = P.reset.bind(P); P.reset = () => { r(); P.coque = true; return P; }; P.reset(); return extrasRosto(P); };

// ================== 7 DIAS PRESO NO SUPERMERCADO ==================
// TEO (~12): cabelo castanho bagunçado, camiseta amarela, bermuda azul, tênis vermelho, mochila verde
const mochilaV = (c) => { rrect(c, -78, -252, 156, 140, 26, '#3aa050', { lw: 5 }); rrect(c, -66, -150, 132, 34, 10, '#2e8a42', { lw: 4 }); };
const alcasV = (c) => { for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(s * 26, -238); cc.quadraticCurveTo(s * 40, -200, s * 36, -150); }, null, { stroke: '#2e8a42', lw: 10 }); };
export const teoM = () => { const P = menino({ s: 0.74, pele: '#fbf7ef', roupa: '#f6cc32', bermudaCor: '#2f6ad8', chinelo: '#e2473a', olhos: '#5a3418', cabelo: cabeloMenino('#7a4a24'), extra: alcasV });
  P.d.cabeloTras = (c) => mochilaV(c); P.d.volume = true; P.d.sola = '#f4f4ee'; return P; };
// SEU JORGE, o funcionário: boné e avental vermelhos, crachá, bigode
const aventalF = (c) => { shape(c, cc => { cc.moveTo(-44, -214); cc.lineTo(44, -214); cc.lineTo(54, -60); cc.lineTo(-54, -60); cc.closePath(); }, '#d8403a', { lw: 4 }); for (const s of [-1, 1]) line(c, [[s * 30, -214], [s * 26, -240]], '#d8403a', 6); rrect(c, 12, -200, 26, 18, 3, '#f4f4ee', { lw: 2.5 }); rrect(c, -24, -150, 48, 30, 6, null, { stroke: 'rgba(0,0,0,0.25)', lw: 3 }); };
const cabBoneF = (c) => { shape(c, cc => { cc.moveTo(-82, -10); cc.quadraticCurveTo(-88, -100, 0, -104); cc.quadraticCurveTo(88, -100, 82, -10); cc.quadraticCurveTo(0, -36, -82, -10); cc.closePath(); }, '#d8403a', { lw: 5 }); shape(c, cc => { cc.moveTo(-10, -26); cc.quadraticCurveTo(70, -40, 124, -6); cc.quadraticCurveTo(70, -14, -10, -12); cc.closePath(); }, '#a82a24', { lw: 4 }); circle(c, 0, -60, 14, '#f4f4ee', { lw: 3 }); };
export const funcM = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#f2f2ea', perna: '#2a2e3a', sapato: '#2a2a30', olhos: '#3a2414', sob: '#4a4a52', curta: true, largura: 66, barra: -124, cabeloFrente: cabBoneF, extra: aventalF },
  { s: 1.04, olho: 0.9, cab: 0.92, blush: 0.12, bigode: '#4a4a52' }); P.d.volume = true; return extrasRosto(P); };

// ================== TIPOS DE ALUNOS NA HORA DA PROVA ==================
// uniforme: camiseta branca com gola e escudo coloridos, bermuda azul-marinho
const uniforme = (gola, { amassado = 0, fora = 0 } = {}) => (c) => {
  shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -212, 28, -238); }, null, { stroke: gola, lw: 9 });
  shape(c, cc => { cc.moveTo(18, -200); cc.lineTo(42, -200); cc.lineTo(42, -180); cc.quadraticCurveTo(30, -166, 18, -180); cc.closePath(); }, gola, { lw: 3 });
  star5(c, 30, -188, 6, '#ffffff', { stroke: null });
  if (amassado) { for (const [a, b, d, e] of [[-36, -200, -14, -186], [-30, -164, -8, -176], [8, -150, 30, -140], [-20, -136, 4, -128]]) line(c, [[a, b], [d, e]], 'rgba(60,60,80,0.35)', 3); }
  if (fora) shape(c, cc => { cc.moveTo(-60, -120); cc.lineTo(-40, -104); cc.lineTo(-20, -118); cc.lineTo(0, -102); cc.lineTo(20, -118); cc.lineTo(40, -104); cc.lineTo(60, -120); }, null, { stroke: 'rgba(60,60,80,0.4)', lw: 3 });
};
const alunoBase = ({ gola, cabelo, sapato = '#f4f4ee', s = 0.74, olhos = '#3a2214', amassado = 0, fora = 0, tras = null }) => {
  const P = menino({ s, pele: '#fbf7ef', roupa: '#f6f6f2', bermudaCor: '#2a3a6a', chinelo: sapato, olhos, cabelo, extra: uniforme(gola, { amassado, fora }) });
  if (tras) P.d.cabeloTras = tras; P.d.volume = true; P.d.sola = '#ffffff'; return P;
};
// DAVI — o desesperado: cabelo preto arrepiado, uniforme amarrotado
const cabArrepiado = (cor) => (c, p, t) => { const w = Math.sin(t * 30) * 2 * (p.tremor || 0); shape(c, cc => { cc.moveTo(-82, 8); cc.lineTo(-104, -30); cc.lineTo(-84, -44); cc.lineTo(-100, -84); cc.lineTo(-60, -80); cc.lineTo(-62 + w, -124); cc.lineTo(-24, -96); cc.lineTo(-4 - w, -134); cc.lineTo(18, -98); cc.lineTo(56 + w, -126); cc.lineTo(56, -84); cc.lineTo(100, -80); cc.lineTo(86, -40); cc.lineTo(104, -26); cc.lineTo(82, 8); cc.quadraticCurveTo(64, -40, 30, -44); cc.lineTo(12, -30); cc.lineTo(-6, -48); cc.lineTo(-30, -34); cc.quadraticCurveTo(-62, -46, -82, 8); cc.closePath(); }, cor); };
export const daviP = () => alunoBase({ gola: '#2f7fe0', cabelo: cabArrepiado('#1e1612'), sapato: '#2f7fe0', amassado: 1, fora: 1 });
// RAFA — o confiante: topete loiro arrumadinho com brilho
const cabArrumado = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, 0); cc.quadraticCurveTo(-90, -96, -6, -108); cc.quadraticCurveTo(70, -112, 86, -60); cc.quadraticCurveTo(92, -30, 80, 0); cc.quadraticCurveTo(70, -46, 20, -58); cc.quadraticCurveTo(-30, -62, -48, -40); cc.quadraticCurveTo(-66, -30, -80, 0); cc.closePath(); }, cor); line(c, [[-40, -84], [20, -98]], 'rgba(255,255,255,0.55)', 7); line(c, [[-14, -100], [-30, -60]], mix(cor, '#000000', 0.25), 4); };
export const rafaP = () => alunoBase({ gola: '#e2302a', cabelo: cabArrumado('#e8c25a'), sapato: '#f4f4ee', olhos: '#3a6a9a' });
// NICO — o chutador: óculos enormes, cabelo castanho certinho
const cabNico = (cor) => (c) => { shape(c, cc => { cc.moveTo(-80, -4); cc.quadraticCurveTo(-86, -100, 0, -100); cc.quadraticCurveTo(86, -100, 80, -4); cc.quadraticCurveTo(70, -50, 40, -54); cc.lineTo(-60, -50); cc.quadraticCurveTo(-74, -36, -80, -4); cc.closePath(); }, cor); for (const s of [-1, 1]) circle(c, s * 30, -8, 30, 'rgba(220,240,255,0.22)', { stroke: '#2a2a30', lw: 7 }); line(c, [[-2, -10], [2, -10]], '#2a2a30', 7); line(c, [[-60, -12], [-78, -18]], '#2a2a30', 6); line(c, [[60, -12], [78, -18]], '#2a2a30', 6); };
export const nicoP = () => { const P = alunoBase({ gola: '#35a868', cabelo: cabNico('#5a3418'), sapato: '#2a2a30' }); const r = P.reset.bind(P); P.reset = () => { r(); P.olhoTam = 0.92; return P; }; return P; };
// LIA — a que olha para o teto: maria-chiquinhas ruivas, laço
const cabLia = (cor) => ({
  tras: (c, p, t) => { for (const s of [-1, 1]) { c.save(); c.translate(s * 74, -330); c.rotate(s * 0.5 + Math.sin(t * 2.5 + s) * 0.1); shape(c, cc => { cc.moveTo(-18, 0); cc.quadraticCurveTo(-40, 60, -8, 110); cc.quadraticCurveTo(26, 60, 18, 0); cc.closePath(); }, cor); c.restore(); } },
  frente: (c) => { shape(c, cc => { cc.moveTo(-80, 6); cc.quadraticCurveTo(-92, -94, 0, -98); cc.quadraticCurveTo(92, -94, 80, 6); cc.quadraticCurveTo(70, -40, 40, -42); cc.quadraticCurveTo(20, -62, 0, -44); cc.quadraticCurveTo(-20, -62, -40, -42); cc.quadraticCurveTo(-70, -40, -80, 6); cc.closePath(); }, cor); for (const s of [-1, 1]) { shape(c, cc => { cc.moveTo(s * 70, -50); cc.lineTo(s * 100, -72); cc.lineTo(s * 100, -30); cc.closePath(); }, '#8a5cc7', { lw: 3 }); } },
});
export const liaP = () => { const h = cabLia('#c8602a'); return alunoBase({ gola: '#8a5cc7', cabelo: h.frente, tras: h.tras, sapato: '#e85a9a', olhos: '#3a7a3a' }); };
// BETO — o dorminhoco: cacheado bagunçado, pálpebras pesadas
export const betoP = () => { const P = alunoBase({ gola: '#f08a30', cabelo: cacheado('#4a2a14'), sapato: '#f08a30', amassado: 1 }); const r = P.reset.bind(P); P.reset = () => { r(); P.palp = 0.55; return P; }; return P; };
// JUCA — o que pergunta: cabelo tigela ruivo-claro, sardas
export const jucaP = () => { const P = alunoBase({ gola: '#f4c430', cabelo: (c) => { tigela('#e09a4a')(c); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) circle(c, s * (40 + k * 8), 24 + (k % 2) * 6, 3, '#d8905a', { stroke: null }); }, sapato: '#e2302a' }); return P; };
// colegas de fundo
export const colegaP = (i) => { const cores = ['#1e1612', '#7a4a24', '#2a1a10', '#d8a050', '#3a2414']; const golas = ['#2f7fe0', '#35a868', '#e2302a', '#8a5cc7', '#f08a30']; const h = i % 3 === 0 ? rabo(cores[i % 5]) : null;
  return alunoBase({ gola: golas[i % 5], cabelo: h ? h.frente : i % 3 === 1 ? cabeloMenino(cores[i % 5]) : tigela(cores[i % 5]), tras: h ? h.tras : null, sapato: golas[(i + 2) % 5] }); };
// PROFESSOR — grisalho, óculos, bigode, colete e gravata
const gravataProf = (c) => { shape(c, cc => { cc.moveTo(-10, -232); cc.lineTo(10, -232); cc.lineTo(16, -150); cc.lineTo(0, -132); cc.lineTo(-16, -150); cc.closePath(); }, '#c8302a', { lw: 3 }); shape(c, cc => { cc.moveTo(-50, -226); cc.lineTo(-18, -226); cc.lineTo(-4, -120); cc.lineTo(-50, -120); cc.closePath(); }, '#5a6a8a', { lw: 4 }); shape(c, cc => { cc.moveTo(50, -226); cc.lineTo(18, -226); cc.lineTo(4, -120); cc.lineTo(50, -120); cc.closePath(); }, '#5a6a8a', { lw: 4 }); };
export const profP = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#eef0f6', perna: '#4a4a52', sapato: '#3a2a20', olhos: '#3a2a1e', sob: '#8a8a92', curta: false, largura: 66, barra: -124, cabeloFrente: (c) => { grisalho(c); ellipse(c, 0, -80, 40, 12, '#c8c8cc', { stroke: null }); }, extra: gravataProf },
  { oculos: '#3a3a44', bigode: '#9a9aa0', rugas: true, s: 1.06, olho: 0.86 }); P.d.volume = true; return extrasRosto(P); };

// ================== SONHOS ==================
// o sonhador (~20): cabelo preto bagunçado, olhos castanhos, moletom escuro com capuz caído
const moletomEsc = (c, p) => {
  shape(c, cc => { cc.moveTo(-50, -238); cc.quadraticCurveTo(0, -200, 50, -238); cc.quadraticCurveTo(0, -224, -50, -238); cc.closePath(); }, '#3a3e4c', { lw: 4 });
  line(c, [[-12, -226], [-16, -180]], '#c8ccd8', 3); line(c, [[12, -226], [16, -184]], '#c8ccd8', 3);
  shape(c, cc => { cc.moveTo(-36, -170); cc.lineTo(36, -170); cc.lineTo(32, -138); cc.lineTo(-32, -138); cc.closePath(); }, '#353845', { lw: 3 });
};
export const sonhadorS = () => { const P = adulto({ pele: '#fbf7ef', roupa: '#2c2f3c', perna: '#23262f', sapato: '#e8e6e0', olhos: '#5a3418', sob: CAB_JOVEM, largura: 60, curta: false, cabeloFrente: cabJovem, extra: moletomEsc }, { s: 1.0, olho: 1.0, blush: 0.1, cab: 1.0 });
  P.d.volume = true; P.d.sola = '#d8d4cc'; return P; };

// ================== CRIANCICES ==================
// o Nando criança (~8): mesmo cabelo castanho bagunçado e camiseta azul listrada, bermuda cinza, tênis claro
export const nandoKid = () => { const P = menino({ s: 0.64, pele: '#fbf7ef', roupa: '#2f5aa8', bermudaCor: '#5a5a64', chinelo: '#e8e4dc', olhos: '#4a2a18', cabelo: cabBagunca('#6a4428'), extra: camListra }); P.d.volume = true; return extrasRosto(P); };

// ================== UMA VIDA INTEIRA ==================
// TEO: cabelo castanho bagunçado com mecha na testa, sardas nas bochechas, sempre de azul.
// LIA: cabelo bem escuro, longo, franja de lado, presilha de florzinha amarela, pinta embaixo do olho direito, sempre em tons de coral.
// idade: 'kid' (~7) · 'teen' (~16) · 'adulto' (~30) · 'velho' (~75). P.branco 0..1 = cabelo embranquecendo, P.velhice 0..1 = rugas.
const CAB_TEO = '#7a4a28', CAB_LIA = '#1c1214', CAB_BRANCO = '#ece9ec';
const corV = (cor, p) => p?.branco ? mix(cor, CAB_BRANCO, clamp(p.branco)) : cor;
const cabTeo = (c, p, t) => { const cor = corV(CAB_TEO, p), v = p?.vento || 0, w = Math.sin((t || 0) * 5) * 4 * v;
  if (p?.costas) { circle(c, 0, -4, 78, cor, { lw: 5 }); for (const s of [-1, 1]) ellipse(c, s * 74, 10, 10, 16, '#fbf7ef', { lw: 4 }); line(c, [[-30, -60], [10, -70]], 'rgba(255,255,255,0.15)', 5); return; }
  shape(c, cc => { cc.moveTo(-82, 8); cc.quadraticCurveTo(-98, -58, -72, -86); cc.lineTo(-62 + w, -108); cc.lineTo(-38, -96); cc.lineTo(-16 - w, -120); cc.lineTo(8, -100); cc.lineTo(34 + w, -118); cc.lineTo(48, -94); cc.lineTo(78, -94); cc.quadraticCurveTo(98, -50, 82, 8); cc.quadraticCurveTo(74, -34, 52, -46); cc.quadraticCurveTo(40, -36, 30, -58); cc.quadraticCurveTo(14, -40, 4, -48); cc.quadraticCurveTo(-14, -30, -24, -54); cc.quadraticCurveTo(-46, -36, -58, -50); cc.quadraticCurveTo(-74, -36, -82, 8); cc.closePath(); }, cor, { lw: 5 });
  shape(c, cc => { cc.moveTo(-4, -46); cc.quadraticCurveTo(-14, -24 + w, -26, -18); cc.quadraticCurveTo(-12, -30, -16, -50); cc.closePath(); }, cor, { lw: 4 });
  ellipse(c, -30, -82, 22, 6, 'rgba(255,255,255,0.2)', { stroke: null }, -0.3); };
const cabLiaT = (c, p, t) => { if (p?.costas) return; const cor = corV(CAB_LIA, p), v = p?.vento || 0, w = Math.sin((t || 0) * 2.4) * 10 * v + v * 14;
  shape(c, cc => { cc.moveTo(-82, -330); cc.quadraticCurveTo(-112, -250, -104 + w * 0.5, -170); cc.quadraticCurveTo(-96 + w, -134, -70 + w, -142); cc.quadraticCurveTo(-56, -150, -44, -180); cc.lineTo(44, -180); cc.quadraticCurveTo(56, -150, 70 + w, -142); cc.quadraticCurveTo(96 + w, -134, 104 + w * 0.5, -170); cc.quadraticCurveTo(112, -250, 82, -330); cc.closePath(); }, cor, { lw: 5 }); };
const cabLiaF = (c, p, t) => { const cor = corV(CAB_LIA, p), v = p?.vento || 0, w = Math.sin((t || 0) * 2.4) * 6 * v;
  if (p?.costas) { circle(c, 0, -4, 80, cor, { lw: 5 }); ellipse(c, -26, -56, 26, 7, 'rgba(255,255,255,0.16)', { stroke: null }, -0.4); c.save(); c.translate(-58, -64); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(c, Math.cos(a) * 11, Math.sin(a) * 11, 9, '#f6cf4a', { lw: 3 }); } circle(c, 0, 0, 6, '#e8873a', { lw: 2 }); c.restore(); return; }
  shape(c, cc => { cc.moveTo(-88, 70); cc.quadraticCurveTo(-104, -40, -70 + w * 0.3, -86); cc.quadraticCurveTo(-20, -112, 24, -100); cc.quadraticCurveTo(92, -86, 90, 70 + w); cc.quadraticCurveTo(80, 20, 74, -12); cc.quadraticCurveTo(64, -50, 30, -62); cc.quadraticCurveTo(-10, -60, -40, -38); cc.quadraticCurveTo(-58, -24, -68, -6); cc.quadraticCurveTo(-74, 30, -88, 70); cc.closePath(); }, cor, { lw: 5 });
  shape(c, cc => { cc.moveTo(30, -98); cc.quadraticCurveTo(-30, -84, -60, -40); cc.quadraticCurveTo(-30, -60, 10, -66); cc.closePath(); }, mix(cor, '#000', 0.15), { stroke: null });
  ellipse(c, 0, -86, 30, 7, 'rgba(255,255,255,0.2)', { stroke: null }, -0.25);
  // presilha de florzinha amarela (a marca dela em todas as idades)
  c.save(); c.translate(58, -64); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(c, Math.cos(a) * 11, Math.sin(a) * 11, 9, '#f6cf4a', { lw: 3 }); } circle(c, 0, 0, 6, '#e8873a', { lw: 2 }); c.restore(); };
const cabLiaCostas = (c, p, t) => { if (!p?.costas) return; const cor = corV(CAB_LIA, p), v = p?.vento || 0, w = Math.sin((t || 0) * 2.4) * 12 * v + 10 * v, kc = p.d.cab || 1, hy = -300 + 65 + p.headY - 65 * kc + 10;
  shape(c, cc => { cc.moveTo(-72, hy); cc.quadraticCurveTo(-96, -230, -80 + w * 0.6, -160); cc.quadraticCurveTo(-30 + w, -140, 0 + w, -150); cc.quadraticCurveTo(40 + w, -140, 80 + w * 0.6, -160); cc.quadraticCurveTo(96, -230, 72, hy); cc.closePath(); }, cor, { lw: 5 }); for (const x of [-30, 0, 30]) line(c, [[x, -260], [x * 1.1 + w * 0.6, -170]], 'rgba(0,0,0,0.15)', 3); };
const camisaTeo = (cor) => (c, p) => { if (p?.costas) return; shape(c, cc => { cc.moveTo(-28, -238); cc.quadraticCurveTo(0, -214, 28, -238); }, null, { stroke: mix(cor, '#000', 0.3), lw: 6 }); };
const cardiga = (cor) => (c, p) => { if (p?.costas) return; shape(c, cc => { cc.moveTo(-24, -238); cc.lineTo(24, -238); cc.lineTo(18, -126); cc.lineTo(-18, -126); cc.closePath(); }, '#f2ece0', { lw: 4 }); for (const y of [-196, -166, -140]) circle(c, -26, y, 4, mix(cor, '#000', 0.3), { stroke: null }); for (const s of [-1, 1]) line(c, [[s * 24, -238], [s * 18, -126]], mix(cor, '#000', 0.25), 5); };
const vestidoLia = (cor) => (c, p) => { if (p?.costas) return; line(c, [[-30, -150], [30, -150]], mix(cor, '#ffffff', 0.35), 6); for (const s of [-1, 1]) circle(c, s * 22, -110, 4, 'rgba(255,255,255,0.6)', { stroke: null }); };
function marcasV(P, quem) {
  const r = P.rosto.bind(P);
  P.rosto = (c, t) => {
    if (P.costas) return;
    r(c, t);
    const fx = P.olhar[0] * 7 + P.rostoX, fy = P.olhar[1] * 6 + P.rostoY, k = clamp(P.velhice || 0);
    if (P.banguela && P.boca === 'aberta') { const mx = fx * 0.9, my = 36 + fy * 0.8; rrect(c, mx - 17, my - 3, 13, 10, 3, '#ffffff', { stroke: null }); rrect(c, mx + 6, my - 3, 13, 10, 3, '#ffffff', { stroke: null }); }
    if (quem === 'teo') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) circle(c, s * (38 + i * 10) + fx * 0.7, 20 + (i % 2) * 8 + fy, 3.2, 'rgba(176,104,70,0.6)', { stroke: null });
    else circle(c, 40 + fx, 22 + fy, 3.6, '#4a2a24', { stroke: null });
    if (k > 0.01) { c.save(); c.globalAlpha *= k; const cor = 'rgba(120,70,60,0.55)';
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) line(c, [[s * (56 + fx * 0.2) + fx, -16 + i * 9 + fy], [s * (70 + fx * 0.2) + fx, -22 + i * 12 + fy]], cor, 3); shape(c, cc => { cc.moveTo(s * 24 + fx, 26 + fy); cc.quadraticCurveTo(s * 34 + fx, 40 + fy, s * 30 + fx, 52 + fy); }, null, { stroke: cor, lw: 3 }); }
      for (const y of [-62, -50]) shape(c, cc => { cc.moveTo(fx - 26, y + fy); cc.quadraticCurveTo(fx, y - 6 + fy, fx + 26, y + fy); }, null, { stroke: cor, lw: 3 });
      c.restore(); }
  };
  const rs = P.reset.bind(P); P.reset = () => { rs(); P.velhice = P.velhiceBase || 0; P.branco = P.brancoBase || 0; P.vento = 0; P.costas = false; P.banguela = false; return P; }; P.reset();
  return P;
}
const PELE_V = '#fbf7ef';
export function teoV(idade = 'adulto') {
  let P;
  if (idade === 'kid') { P = menino({ s: 0.6, pele: PELE_V, roupa: '#5a9ad8', bermudaCor: '#e2a040', chinelo: '#f2f0ea', olhos: '#5a3418', cabelo: cabTeo, extra: camisaTeo('#5a9ad8') }); P.d.cab = 1.04; }
  else if (idade === 'teen') P = adulto({ pele: PELE_V, roupa: '#5a9ad8', perna: '#3e5f94', sapato: '#f4f2ec', olhos: '#5a3418', sob: '#5a3418', curta: true, largura: 54, barra: -124, cabeloFrente: cabTeo, extra: camisaTeo('#5a9ad8') }, { s: 0.88, olho: 1.0, cab: 0.98, blush: 0.22 });
  else if (idade === 'adulto') P = adulto({ pele: PELE_V, roupa: '#4f7aa8', perna: '#c9b48e', sapato: '#6a4a34', olhos: '#5a3418', sob: '#5a3418', curta: false, largura: 58, barra: -124, cabeloFrente: cabTeo, extra: camisaTeo('#4f7aa8') }, { s: 1.0, olho: 0.95, cab: 0.95, blush: 0.16 });
  else { P = adulto({ pele: PELE_V, roupa: '#5a6e8e', perna: '#8a8478', sapato: '#5a4030', olhos: '#5a3418', sob: '#8a8a90', curta: false, largura: 62, barra: -120, cabeloFrente: cabTeo, extra: cardiga('#5a6e8e') }, { s: 0.95, olho: 0.86, cab: 0.95, blush: 0.2 }); P.velhiceBase = 1; P.brancoBase = 1; }
  P.d.volume = true; P.d.sola = '#c8c0b0'; return extrasRosto(marcasV(P, 'teo'));
}
export function liaV(idade = 'adulto') {
  let P;
  if (idade === 'kid') { P = base({ pele: PELE_V, roupa: '#ef7a5e', perna: PELE_V, sapato: '#f6c84a', olhos: '#3a2214', sob: '#1a1210', barra: -96, largura: 80, cabeloFrente: cabLiaF, cabeloTras: cabLiaT, extra: vestidoLia('#ef7a5e'), extraFrente: cabLiaCostas }); const r = P.reset.bind(P); P.reset = () => { r(); P.s = 0.57; return P; }; P.reset(); P.d.cab = 1.04; }
  else if (idade === 'teen') P = adulto({ pele: PELE_V, roupa: '#ef7a5e', perna: '#4a6a9a', sapato: '#f4f2ec', olhos: '#3a2214', sob: '#1c1214', curta: true, largura: 62, barra: -112, cabeloFrente: cabLiaF, cabeloTras: cabLiaT, extra: vestidoLia('#ef7a5e'), extraFrente: cabLiaCostas }, { s: 0.83, olho: 1.0, cab: 0.96, blush: 0.32 });
  else if (idade === 'adulto') P = adulto({ pele: PELE_V, roupa: '#d8664e', perna: '#3e4a6a', sapato: '#efe8dc', olhos: '#3a2214', sob: '#1c1214', curta: true, largura: 60, barra: -112, cabeloFrente: cabLiaF, cabeloTras: cabLiaT, extra: vestidoLia('#d8664e'), extraFrente: cabLiaCostas }, { s: 0.93, olho: 0.94, cab: 0.92, blush: 0.28, batom: '#c86a6a' });
  else { P = adulto({ pele: PELE_V, roupa: '#c07a7a', perna: '#6a6a78', sapato: '#6a4a3a', olhos: '#3a2214', sob: '#8a8a90', curta: false, largura: 66, barra: -104, cabeloFrente: cabLiaF, cabeloTras: cabLiaT, extra: cardiga('#c07a7a'), extraFrente: cabLiaCostas }, { s: 0.9, olho: 0.86, cab: 0.92, blush: 0.3, batom: '#b8706a' }); P.velhiceBase = 1; P.brancoBase = 1; }
  P.d.volume = true; P.d.sola = '#c8c0b0'; return extrasRosto(marcasV(P, 'lia'));
}
