// SEM VERGONHA — comédia: o casal no começo do namoro (vergonha total) e meses depois (vergonha zero)
import { clamp, lerp, sstep, easeOut, easeIn, easeInOut, easeBack, shake, impulse, TAU, rng, mix } from '../../../motor/base.js';
import { circle, ellipse, rrect, line, glow, shape, poly, vgrad, sparkle, star5, rays } from '../../../motor/desenho.js';
import * as E from '../../../cenarios/ela.js';
import { caio, elaR } from '../../../personagens/elenco.js';
import { iluminarElenco, luz, tempoPalavra } from '../../../motor/cinema.js';

const SL = E.SL;
const T = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
const L = Object.fromEntries(T.narracao.map(f => [f.id, f]));
const I = n => L[n].inicio, F = n => L[n].fim;
const pal = (n, i) => tempoPalavra(L[n], i);
const W = 1080, H = 1920, DUR = T.duracao, CHAO = 1700;

// ---------- elenco ----------
const PELE = '#fbf7ef';
const C = caio(), M = elaR();
for (const P of [C, M]) { P.d.pele = PELE; if (P.d.mangaCurta) P.d.manga = PELE; }
const ROUPA = P => ({ roupa: P.d.roupa, roupaSombra: P.d.roupaSombra, manga: P.d.manga, perna: P.d.perna });
const R0 = new Map([[C, ROUPA(C)], [M, ROUPA(M)]]);
function veste(P, velho) { const r = R0.get(P); if (velho) Object.assign(P.d, P === C ? { roupa: '#a8a8a0', roupaSombra: '#8a8a82', manga: PELE, perna: '#7a7a8a' } : { roupa: '#d8a8b8', roupaSombra: '#b88a9a', manga: PELE, perna: '#c898a8' }); else Object.assign(P.d, r); }
const TODOS = [C, M];
for (const P of TODOS) { const r = P.reset.bind(P), s0 = P.s, o0 = P.olhoTam ?? 1; P.reset = () => { r(); P.s = s0; P.olhoTam = o0; P.alpha = 1; P.pernas = null; P.flip = 1; P.lean = 0; P.maoD = null; P.maoE = null; P.frente = [false, false]; P.jump = 0; P.walk = null; P.suor = 0; P.headTilt = 0; P.headY = 0; P.rostoX = 0; P.squash = 0; P.tremor = 0; P.semSombra = false; P.semPernas = false; P.semBracos = false; P.exp = 'normal'; P.boca = 'sorriso'; P.blush = 0.3; P.vento = 0; P.vermelho = 0; return P; }; }
iluminarElenco(...TODOS);

// ---------- ajudantes ----------
const prog = (t, a, b) => clamp((t - a) / (b - a));
const pisca = (t, f = 4.2, o = 0) => ((t + o) % f) < 0.14 ? 1 : 0;
const respira = t => Math.sin(t * 1.3) * 2.5;
const perna = (px, py, jx = null, jy = null) => ({ p: [px, py], j: jx == null ? null : [jx, jy] });
const fala = (t, v = 10) => ['meia', 'sorriso', 'aberta', 'reta', 'meia', 'aberta'][Math.floor(t * v) % 6];
const mastiga = (t, v = 9) => (Math.floor(t * v) % 2) ? 'reta' : 'meia';
const ri = (t, v = 9) => (Math.floor(t * v) % 2) ? 'aberta' : 'grito';
const cam = (st, x, y, z, rot = 0, shk = [0, 0]) => st.setCam(x, y, z, rot, shk);
function base(Q, x, y, t, o = 0) { Q.reset(); Q.x = x; Q.y = y; Q.piscar = pisca(t, 4.2, o); Q.headY = respira(t + o); Q.olhar = [0, 0]; return Q; }
function anda(Q, t, vel = 7) { Q.walk = t * vel; const sw = Math.sin(Q.walk); Q.bracos(0.15 + sw * 0.18, 0.3, 0.15 - sw * 0.18, 0.3); return Q; }
function sentado(Q, x, yA, pes) { Q.x = x; Q.y = yA + 156 * Q.s; Q.semSombra = true; Q.walk = null; const py = (pes - 156 * Q.s) / Q.s - 4; Q.pernas = [perna(-50, py, -66, -132), perna(50, py, 66, -132)]; }
function noSofa(Q, x, t, o) { base(Q, 0, 0, t, o); sentado(Q, x, SL.assento - 16, CHAO + 30 - (SL.assento - 16)); Q.ik(-1, -70, -140); Q.ik(1, 70, -140); return Q; }
function maoEm(Q, side, wx, wy, dentro = false) { const ca = Math.cos(Q.lean), sa = Math.sin(Q.lean), dx = wx - Q.x, dy = wy - Q.y; Q.ik(side, (dx * ca + dy * sa) / Q.s * Q.flip, (-dx * sa + dy * ca) / Q.s, dentro); }
function cabecaReal(Q) { const kc = Q.d.cab || 1, [px, py] = Q.toWorld(0, -300 + 65 + Q.headY), a = Q.lean + Q.headTilt, d = 65 * kc * Q.s * Q.flip; return [px + Math.sin(a) * d, py - Math.cos(a) * d]; }
const raio = Q => 74 * Q.s * (Q.d.cab || 1);
const boca = Q => { const [hx, hy] = cabecaReal(Q), r = raio(Q); return [hx + (Q.olhar[0] * 8 + Q.rostoX) * Q.s * (Q.d.cab || 1) * 0.7, hy + r * 0.78]; };
function chapa(st, cor, k) { if (k > 0.01) st.camada(0, c => { c.save(); c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function tinge(st, cor, k, modo = 'multiply') { if (k > 0.01) st.camada(0, c => { c.save(); c.globalCompositeOperation = modo; c.globalAlpha = clamp(k); c.fillStyle = cor; c.fillRect(0, 0, W, H); c.restore(); }); }
function vinheta(st, a, cor = 'rgba(20,8,0,1)') { if (a <= 0.01) return; st.camada(0, c => { const g = c.createRadialGradient(540, 960, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, cor); c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }); }
function flash(st, t, a, d = 0.2, cor = '#ffffff', k = 0.8) { if (t < a) return; chapa(st, cor, (1 - prog(t, a, a + d)) * k); }
const punch = (t, a, d = 0.25) => easeOut(prog(t, a, a + d));
// sépia de lembrança (o começo do namoro)
const sepia = st => { tinge(st, '#c8a070', 0.25, 'saturation'); tinge(st, '#ffe0b0', 0.22); };

// ---------- efeitos ----------
function coracao(c, x, y, s, cor = '#ff6a8a', a = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); shape(c, cc => { cc.moveTo(0, 30); cc.bezierCurveTo(-60, -10, -40, -60, 0, -30); cc.bezierCurveTo(40, -60, 60, -10, 0, 30); cc.closePath(); }, cor, { lw: 5 }); c.restore(); }
function coracoes(c, x, y, t, k = 1, n = 6, alc = 400) { if (k <= 0) return; for (let i = 0; i < n; i++) { const ph = (t * 0.5 + i / n) % 1; coracao(c, x + Math.sin(t * 2 + i * 1.7) * 160 + (i - n / 2) * 30, y - ph * alc, 0.5 + 0.3 * (i % 2), i % 2 ? '#ff6a8a' : '#ff9ab0', k * Math.sin(ph * Math.PI)); } }
function ondas(c, x, y, t, k = 1, cor = '#ffffff', n = 4, r0 = 60, alc = 900, a0 = -0.9, a1 = 0.9) { if (k <= 0) return; for (let i = 0; i < n; i++) { const ph = (t * 1.8 + i / n) % 1; shape(c, cc => { cc.arc(x, y, r0 + ph * alc, a0, a1); }, null, { stroke: cor, lw: 14 * (1 - ph) + 3, alpha: k * (1 - ph) }); } }
function aneis(c, x, y, t, k = 1, cor = '#ffffff', n = 3, alc = 300) { if (k <= 0) return; for (let i = 0; i < n; i++) { const ph = (t * 1.6 + i / n) % 1; circle(c, x, y, 30 + ph * alc, null, { stroke: cor, lw: 10 * (1 - ph) + 2, alpha: k * (1 - ph) }); } }
function pum(c, x, y, t, k = 1, s = 1) { if (k <= 0) return; for (let i = 0; i < 7; i++) { const ph = clamp(k * 1.2 - i * 0.06), a = i * 0.9; circle(c, x + Math.cos(a) * 90 * ph * s + Math.sin(t * 2 + i) * 10, y + Math.sin(a) * 50 * ph * s - ph * 40 * s, (40 + i * 6) * s * ph, i % 2 ? '#a8d870' : '#8ac858', { lw: 4, alpha: 0.85 * clamp(2 - k * 1.6) }); } }
function bafo(c, x0, y0, x1, y1, t, k = 1) { if (k <= 0) return; for (let i = 0; i < 6; i++) { const ph = (t * 1.3 + i / 6) % 1, u = ph * k; circle(c, lerp(x0, x1, u) + Math.sin(t * 5 + i) * 16, lerp(y0, y1, u) + Math.cos(t * 4 + i) * 16, 26 + ph * 46, i % 2 ? '#a8d870' : '#c8e890', { stroke: null, alpha: 0.75 * (1 - ph * 0.6) }); } for (let i = 0; i < 3; i++) { const ph = (t * 1.1 + i / 3) % 1; shape(c, cc => { const x = lerp(x0, x1, ph * k), y = lerp(y0, y1, ph * k) - 40; cc.moveTo(x, y); cc.bezierCurveTo(x + 20, y - 30, x - 20, y - 50, x, y - 80); }, null, { stroke: '#6a9a3a', lw: 5, alpha: 1 - ph }); } }
function exclama(c, x, y, k, cor = '#e2473a') { if (k <= 0) return; const s = 0.6 + 0.4 * easeBack(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 2); rrect(c, -14, -110, 28, 76, 12, cor, { lw: 5 }); circle(c, 0, -10, 15, cor, { lw: 5 }); c.restore(); }
function interroga(c, x, y, k, cor = '#3a8ad8') { if (k <= 0) return; const s = 0.6 + 0.4 * easeBack(clamp(k)); c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= clamp(k * 2); shape(c, cc => { cc.arc(0, -70, 34, Math.PI, Math.PI * 2.25); }, null, { stroke: cor, lw: 22 }); line(c, [[18, -44], [0, -30], [0, -16]], cor, 22); circle(c, 0, 22, 13, cor, { stroke: null }); c.restore(); }
function suor(c, Q, t, k = 1) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); for (let i = 0; i < 2; i++) { const ph = (t * 1.5 + i * 0.5) % 1, x = hx + (i ? -1 : 1) * r * 0.95, y = hy - r * 0.4 + ph * r * 0.8; shape(c, cc => { cc.moveTo(x, y - 18); cc.quadraticCurveTo(x + 12, y + 4, x, y + 8); cc.quadraticCurveTo(x - 12, y + 4, x, y - 18); }, '#9ad8ff', { lw: 3, alpha: k * (1 - ph * 0.6) }); } }
function lagrimas(c, Q, t, k = 1) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const ph = (t * 2.2 + i * 0.5 + (s > 0 ? 0.25 : 0)) % 1; circle(c, hx + s * (r * 0.75 + ph * 60), hy - r * 0.05 - Math.sin(ph * Math.PI) * 40 + ph * 40, 9 * (1 - ph * 0.4), '#9ad8ff', { lw: 3, alpha: k * (1 - ph) }); } }
function bochechas(c, Q, k) { if (k <= 0.02) return; const [hx, hy] = cabecaReal(Q), r = raio(Q), off = (Q.olhar[0] * 8 + Q.rostoX) * Q.s * 0.6; for (const s of [-1, 1]) ellipse(c, hx + off + s * r * 0.48, hy + r * 0.74, r * 0.34 * k, r * 0.28 * k, PELE, { lw: 4 }); for (const s of [-1, 1]) ellipse(c, hx + off + s * r * 0.5, hy + r * 0.68, r * 0.13 * k, r * 0.07 * k, '#ff9aa8', { stroke: null, alpha: 0.7 }); line(c, [[hx + off - r * 0.08, hy + r * 0.8], [hx + off + r * 0.08, hy + r * 0.8]], '#1e1414', 4); }
function lingua(c, Q, k = 1, t = 0) { if (k <= 0) return; const [mx, my] = boca(Q), r = raio(Q), w = Math.sin(t * 12) * 6; c.save(); c.translate(mx, my + r * 0.04); c.rotate(Q.lean + Q.headTilt); shape(c, cc => { cc.moveTo(-r * 0.16, 0); cc.quadraticCurveTo(-r * 0.2 + w, r * 0.5 * k, 0, r * 0.55 * k); cc.quadraticCurveTo(r * 0.2 + w, r * 0.5 * k, r * 0.16, 0); cc.closePath(); }, '#ff6a7a', { lw: 4 }); line(c, [[0, r * 0.06], [w * 0.5, r * 0.36 * k]], '#d84a5a', 3); c.restore(); }
function vesgo(c, Q, k = 1) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.translate(hx, hy); c.rotate(Q.lean + Q.headTilt); for (const s of [-1, 1]) { circle(c, s * r * 0.36, -r * 0.08, r * 0.27, '#ffffff', { lw: 4 }); circle(c, s * r * 0.36 - s * r * 0.13, -r * 0.04, r * 0.12, '#1e1414', { stroke: null }); } c.restore(); }
function vermelho(c, Q, k) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.globalAlpha *= 0.5 * k; c.fillStyle = '#e0302a'; c.beginPath(); c.arc(hx, hy + r * 0.1, r * 0.95, 0, TAU); c.fill(); c.restore(); }
function verde(c, Q, k) { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q); c.save(); c.globalAlpha *= 0.45 * k; c.fillStyle = '#7ac050'; c.beginPath(); c.arc(hx, hy + r * 0.1, r * 0.95, 0, TAU); c.fill(); c.restore(); }
function descabelado(c, Q, t, k = 1, cor = '#5a3418') { if (k <= 0) return; const [hx, hy] = cabecaReal(Q), r = raio(Q), g = rng(7); for (let i = 0; i < 22; i++) { const a = -Math.PI * 0.95 + i / 21 * Math.PI * 0.9 + (g() - 0.5) * 0.2, l = r * (0.35 + g() * 0.5) * k, x0 = hx + Math.cos(a) * r * 0.95, y0 = hy + Math.sin(a) * r * 0.95, w = Math.sin(t * 3 + i) * 6; shape(c, cc => { cc.moveTo(x0, y0); cc.quadraticCurveTo(x0 + Math.cos(a + 0.6) * l * 0.6 + w, y0 + Math.sin(a + 0.6) * l * 0.6, x0 + Math.cos(a) * l + w, y0 + Math.sin(a) * l); }, null, { stroke: cor, lw: 9 }); } }
function furos(c, Q) { for (const [dx, dy, r] of [[-26, -200, 9], [20, -160, 7], [-8, -120, 11]]) { const [x, y] = Q.toWorld(dx, dy); circle(c, x, y, r * Q.s, '#3a2a2a', { lw: 2 }); } }
function confete(c, x, y, t, k = 1, n = 26) { if (k <= 0) return; const g = rng(3); for (let i = 0; i < n; i++) { const vx = (g() - 0.5) * 900, vy = -400 - g() * 600, tt = k * 1.4, px = x + vx * tt, py = y + vy * tt + 900 * tt * tt; c.save(); c.translate(px, py); c.rotate(t * 8 + i); rrect(c, -10, -5, 20, 10, 2, ['#ff6a8a', '#f4c430', '#5ad0a0', '#6a9aff', '#c86af0'][i % 5], { stroke: null, alpha: clamp(2 - k * 1.5) }); c.restore(); } }
function brilhos(c, x, y, t, k = 1, raioB = 200) { if (k <= 0) return; for (let i = 0; i < 6; i++) sparkle(c, x + Math.cos(t * 2 + i * 1.05) * raioB, y + Math.sin(t * 2.3 + i) * raioB * 0.7, 14, '#fff6c0', k * (0.5 + 0.5 * Math.sin(t * 6 + i))); }

// ---------- objetos de mão ----------
const pizzaMao = (rot = -0.4, morde = 0) => (c, side) => { c.save(); c.rotate(rot * side); shape(c, cc => { cc.moveTo(-34, -10); cc.lineTo(34, -10); cc.lineTo(0, -110 + morde * 40); cc.closePath(); }, '#f4c45a', { lw: 4 }); rrect(c, -38, -18, 76, 16, 8, '#d8944a', { lw: 4 }); for (const [x, y] of [[-10, -40], [10, -62], [-2, -80]]) if (y > -110 + morde * 40 + 12) circle(c, x, y, 8, '#d8463a', { stroke: null }); c.restore(); };
const celMao = (luzK = 1) => (c, side) => { c.save(); c.rotate(-0.15 * side); rrect(c, -26, -96, 52, 92, 10, '#1a1a22', { lw: 4 }); rrect(c, -20, -90, 40, 80, 6, luzK > 0 ? '#9ad0ff' : '#2a2a3a', { stroke: null }); if (luzK > 0) glow(c, 0, -50, 80, '#9ad0ff', 0.4 * luzK); c.restore(); };
const escovaMao = (c, side) => { c.save(); c.rotate(-1.4 * side); rrect(c, -6, -100, 12, 100, 5, '#5ab0e8', { lw: 3 }); rrect(c, -9, -122, 18, 26, 4, '#ffffff', { lw: 3 }); c.restore(); };
const penteMao = (c, side) => { c.save(); c.rotate(-1.2 * side); rrect(c, -8, -90, 16, 90, 4, '#2a2a30', { lw: 3 }); for (let k = 0; k < 6; k++) line(c, [[8, -84 + k * 14], [22, -84 + k * 14]], '#2a2a30', 4); c.restore(); };
const batomMao = (c, side) => { c.save(); c.rotate(-1.3 * side); rrect(c, -9, -60, 18, 54, 4, '#d8b040', { lw: 3 }); rrect(c, -7, -82, 14, 26, 6, '#d8384a', { lw: 3 }); c.restore(); };
const perfumeMao = (c, side) => { c.save(); rrect(c, -22, -76, 44, 60, 12, 'rgba(180,220,255,0.8)', { lw: 4 }); rrect(c, -8, -92, 16, 18, 4, '#d8b040', { lw: 3 }); c.restore(); };

// ---------- cenários ----------
const sala = (st, t, extra, o = {}) => E.salaEla(st, t, { sol: o.sol ?? 0.85, abajur: o.abajur ?? 0, desf: o.desf ?? 1, extra, frente: o.frente });
// banheiro: azulejos, espelho, pia (primeiro plano), porta à direita
function banheiro(st, t, extra, { frente = null, espelho = 1, desf = 1 } = {}) {
  st.camada(0.95, c => { for (let x = -600; x < 2400; x += 100) for (let y = 0; y < CHAO; y += 100) rrect(c, x + 3, y + 3, 94, 94, 6, ((x + y) / 100) % 2 ? '#bfe0e8' : '#cfeaf0', { stroke: '#a8ccd8', lw: 3 }); rrect(c, 1180, 700, 380, 1000, 6, '#e8e0d4', { lw: 6 }); rrect(c, 1200, 720, 340, 980, 4, '#4a3a3a', { stroke: null }); glow(c, 1370, 1100, 300, '#fff0d0', 0.4); poly(c, [[1540, 720], [1640, 680], [1640, 1740], [1540, 1700]], '#c8a888', { lw: 5 }); circle(c, 1610, 1220, 12, '#d8b040', { lw: 3 }); rrect(c, -600, CHAO, 3000, 600, 0, '#9ab8c4', { stroke: null }); });
  st.mundo(c => { if (espelho) { rrect(c, 300, 760, 480, 520, 30, '#e8e4dc', { lw: 7 }); rrect(c, 324, 784, 432, 472, 20, '#dff2f8', { stroke: null }); for (const k of [0, 1]) shape(c, cc => { cc.moveTo(380 + k * 90, 820); cc.lineTo(430 + k * 90, 820); cc.lineTo(330 + k * 90, 1100); cc.lineTo(330 + k * 90 - 50, 1100); cc.closePath(); }, 'rgba(255,255,255,0.45)', { stroke: null }); } extra?.(c); });
  st.mundo(c => { rrect(c, 160, 1580, 760, 160, 18, '#f4f0ea', { lw: 7 }); ellipse(c, 540, 1588, 280, 34, '#dfe8ec', { lw: 6 }); line(c, [[540, 1566], [540, 1520], [600, 1520]], '#a8a8b8', 12); frente?.(c); });
}
// calendário voando (meses passando)
function calendario(c, x, y, s, rot, cor, k = 1) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= k; rrect(c, -170, -200, 340, 400, 18, '#ffffff', { lw: 7 }); rrect(c, -170, -200, 340, 100, 18, cor, { lw: 7 }); for (const sx of [-1, 1]) rrect(c, sx * 80 - 10, -226, 20, 56, 8, '#8a8a92', { lw: 4 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) rrect(c, -146 + j * 60, -80 + i * 66, 48, 52, 6, '#f0ece4', { stroke: '#d8d0c4', lw: 3 }); coracao(c, -146 + 3 * 60 + 24, -80 + 2 * 66 + 26, 0.32, '#ff6a8a'); c.restore(); }

// ---------- posições no sofá ----------
const XC0 = 1150, XM0 = 1670, XC = 1260, XM = 1500;
// deitados: ele com a cabeça na esquerda; ela de lado, cabeça na barriga dele
function deitaC(t, x = 1960) { base(C, x, SL.assento - 40, t, 0); C.lean = -Math.PI / 2; C.semSombra = true; C.headY = 0; C.bracos(0.2, 0.2, 2.6, 2.4); return C; }
function deitaM(t, x = 1180) { base(M, x, SL.assento - 70, t, 1); M.lean = Math.PI / 2; M.flip = -1; M.semSombra = true; M.headY = 0; return M; }

// ---------- lista de planos ----------
const SH = [];
const shot = (a, fn, luzKey = 'casa') => SH.push({ a, fn, luzKey });

// ================= CENA 1 — o começo do namoro =================
shot(0, (st, t, u, a) => {   // os dois no sofá, distância exagerada, olhadinhas tímidas
  noSofa(C, XC0, t, 0); noSofa(M, XM0, t, 1);
  const olhaC = Math.sin(t * 2.2) > 0.2, olhaM = Math.sin(t * 2.2 + 2.4) > 0.2;
  C.olhar = olhaC ? [1, 0.1] : [-0.4, 0.5]; C.exp = 'feliz'; C.boca = 'sorriso'; C.blush = 0.8; C.ik(-1, -10, -150); C.ik(1, 10, -150);
  M.olhar = olhaM ? [-1, 0.1] : [0.4, 0.5]; M.exp = 'feliz'; M.boca = 'sorriso'; M.blush = 0.9; M.ik(-1, -10, -150); M.ik(1, 10, -150); M.headTilt = 0.1;
  cam(st, 1410, 1440, lerp(1.35, 1.5, easeInOut(u)));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); coracoes(c, 1410, 1300, t, sstep(1.4, 2.2, t), 5, 300); if (t > pal('n1', 6) - 0.1) brilhos(c, 1410, 1150, t, 1, 500); });
  if (t > pal('n1', 6) - 0.1) st.camada(0, c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 900, 900, '#ffb0c8', 0.35 * prog(t, pal('n1', 6) - 0.1, pal('n1', 6) + 0.4)); c.restore(); });
  vinheta(st, 0.35);
}, 'casa');
const VERG = pal('n1', 7) - 0.1;
shot(VERG, (st, t, u, a) => {   // "vergonha do caramba": os dois vermelhos, olhando pro chão, suando
  noSofa(C, XC0, t, 0); noSofa(M, XM0, t, 1);
  for (const [Q, s] of [[C, 1], [M, -1]]) { Q.exp = 'preocupado'; Q.boca = 'tremendo'; Q.olhar = [-s * 0.6, 0.8]; Q.headTilt = -s * 0.15; Q.blush = 1; Q.ik(-1, -20, -150); Q.ik(1, 20, -150); Q.tremor = 0.3; }
  cam(st, 1410, 1400, lerp(1.6, 1.75, u), 0, shake(t, 0.08));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); vermelho(c, C, 0.8); vermelho(c, M, 0.8); suor(c, C, t); suor(c, M, t + 0.3); });
  vinheta(st, 0.35);
}, 'casa');
shot(I('n2') - 0.1, (st, t, u, a) => {   // ela comendo pizza em mordidinhas mínimas, dedinho levantado
  noSofa(M, XM0, t, 1); M.exp = 'feliz'; M.olhar = [-0.5, 0.1]; M.blush = 0.7; const [mx, my] = boca(M), ph = (t * 1.4) % 1, mord = ph < 0.25;
  M.maoD = pizzaMao(0.4, prog(t, a, F('n2'))); maoEm(M, 1, mx + 20 - (mord ? 0 : 40), my + 60 + (mord ? 0 : 40), true); M.ik(-1, 50, -150);
  M.boca = mord ? 'o' : (Math.floor(t * 14) % 2 ? 'reta' : 'meia'); M.headY = mord ? -4 : 0;
  const [hx, hy] = cabecaReal(M);
  cam(st, hx - 30, hy + 90, lerp(3.2, 3.4, u));
  sala(st, t, c => { M.draw(c, t); brilhos(c, hx, hy, t, 0.7, 220); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');
shot(pal('n2', 6) - 0.1, (st, t, u, a) => {   // ele segurando a fatia, travado, morrendo de vergonha de mastigar
  noSofa(C, XC0, t, 0); C.exp = 'preocupado'; C.boca = 'reta'; C.olhar = [1, 0]; C.blush = 0.8; C.maoD = pizzaMao(-0.2, 0); C.ik(1, 90, -250); C.ik(-1, -60, -150); C.tremor = 0.3;
  const [hx, hy] = cabecaReal(C);
  cam(st, hx + 40, hy + 90, lerp(3.2, 3.4, u));
  sala(st, t, c => { C.draw(c, t); suor(c, C, t); }, { desf: 2 });
  vinheta(st, 0.3);
}, 'casa');
const ARROTO = I('n3') - 0.15;
shot(ARROTO, (st, t, u, a) => {   // segura o arroto: bochechas infladas, mão na boca
  noSofa(C, XC0, t, 0); const inf = easeBack(prog(t, a + 0.1, a + 0.4)); C.exp = 'choque'; C.olhoTam = 1.5; C.boca = 'reta'; C.olhar = [0, 0]; C.piscar = 0; C.tremor = 0.6;
  const [mx, my] = boca(C); maoEm(C, 1, mx + 10, my + 10, true); maoEm(C, -1, mx - 20, my + 20, true);
  const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy + 50, lerp(3.6, 4.3, punch(t, a + 0.1, 0.3)), 0, shake(t, 0.15));
  sala(st, t, c => { C.draw(c, t); bochechas(c, C, inf); vermelho(c, C, inf * 0.7); suor(c, C, t); }, { desf: 3 });
  vinheta(st, 0.4);
}, 'casa');
shot(pal('n3', 2) + 0.05, (st, t, u, a) => {   // ela: "tá tudo bem?" — ele, sorriso falso e joinha
  noSofa(C, XC0, t, 0); noSofa(M, XM0, t, 1);
  M.exp = 'preocupado'; M.boca = t < a + 0.5 ? fala(t, 9) : 'reta'; M.olhar = [-1, 0]; M.headTilt = 0.2; M.blush = 0.6;
  C.exp = 'feliz'; C.boca = 'dentes'; C.olhar = [1, 0]; C.blush = 0.9; C.ik(1, 120, -330); C.ik(-1, -60, -150); C.tremor = 0.4;
  cam(st, 1410, 1400, 1.6);
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); const [mhx, mhy] = cabecaReal(M); interroga(c, mhx + 30, mhy - 140, prog(t, a, a + 0.3)); const [chx, chy] = cabecaReal(C); suor(c, C, t); bochechas(c, C, 0.6); star5(c, chx + 140, chy + 80, 24 * prog(t, a + 0.3, a + 0.5), '#ffffff', { lw: 4 }); });
  vinheta(st, 0.35);
}, 'casa');
const PUM0 = pal('n3', 3) - 0.1;
shot(PUM0, (st, t, u, a) => {   // prende o pum: pernas cruzadas, tremendo, roxo de esforço
  noSofa(C, XC0, t, 0); C.exp = 'raiva'; C.boca = 'dentes'; C.olhoTam = 1.2; C.olhar = [0, -0.3]; C.tremor = 1; C.pernas = [perna(30, 152, -40, -132), perna(-30, 152, 60, -132)]; C.ik(-1, -10, -110); C.ik(1, 10, -110);
  const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy + 200, lerp(2.4, 2.6, u), 0, shake(t, 0.25));
  sala(st, t, c => { C.draw(c, t); vermelho(c, C, 1); suor(c, C, t); suor(c, C, t + 0.4); exclama(c, hx + 140, hy - 90, prog(t, a + 0.2, a + 0.4)); }, { desf: 2 });
  vinheta(st, 0.45);
}, 'casa');
const BANHO = pal('n3', 9) - 0.15;
shot(BANHO, (st, t, u, a) => {   // sai do banheiro arrumadinho, penteando o cabelo, fingindo calma
  const sai = easeOut(prog(t, a, a + 0.8));
  base(C, lerp(1380, 1100, sai), CHAO, t, 0); if (sai < 1) anda(C, t, 5); C.exp = 'feliz'; C.boca = 'sorriso'; C.olhar = [-0.6, 0]; C.headTilt = -0.1; C.maoD = penteMao; const [hx, hy] = cabecaReal(C); maoEm(C, 1, hx + 50, hy - 60 + Math.sin(t * 10) * 16, true);
  if (t > pal('n3', 11)) { C.exp = 'feliz'; C.blush = 0.8; C.ik(-1, -50, -130); }
  cam(st, 1200, 1300, lerp(2.1, 2.3, u));
  banheiro(st, t, c => { C.draw(c, t); brilhos(c, hx, hy, t, 1, 200); star5(c, hx - 60, hy - 50, 16, '#ffffff', { lw: 3 }); }, { frente: null });
  vinheta(st, 0.35);
}, 'banho');
shot(pal('n3', 12) - 0.05, (st, t, u, a) => {   // close: o sorriso falso, o olho tremendo
  base(C, 1100, CHAO, t, 0); C.exp = 'feliz'; C.boca = 'dentes'; C.olhar = [-0.6, 0]; C.blush = 0.8; C.tremor = 0.5; C.maoD = penteMao; C.ik(1, 40, -150); C.ik(-1, -50, -130);
  const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy + 50, lerp(3.6, 3.9, u));
  banheiro(st, t, c => { C.draw(c, t); suor(c, C, t); }, { desf: 2 });
  vinheta(st, 0.4);
}, 'banho');

// ================= CENA 2 — a barriga ronca =================
const RONCA = pal('n4', 2) - 0.1;
shot(I('n4') - 0.1, (st, t, u, a) => {   // close na barriga vibrando
  noSofa(C, XC0, t, 0); C.ik(-1, -70, -140); C.ik(1, 70, -140); const vib = t > RONCA ? Math.sin(t * 60) * 4 : 0; C.x += vib;
  const [bx, by] = C.toWorld(0, -165);
  cam(st, bx, by, 7.0, 0, t > RONCA ? shake(t, 0.15) : [0, 0]);
  sala(st, t, c => { C.draw(c, t); if (t > RONCA) { ondas(c, bx, by, t, 1, '#ffffff', 3, 30, 110); ondas(c, bx, by, t, 1, '#ffffff', 3, 30, 110, Math.PI - 0.9, Math.PI + 0.9); } }, { desf: 2 });
  vinheta(st, 0.4);
}, 'casa');
shot(pal('n4', 3) - 0.05, (st, t, u, a) => {   // ele arregala os olhos e olha pra ela, apavorado
  noSofa(C, XC0, t, 0); C.exp = 'choque'; C.olhoTam = 1.7; C.boca = 'o'; C.olhar = [1, 0]; C.piscar = 0; C.headTilt = 0.08; maoEm(C, 1, C.x + 10, C.y - 150 * C.s, true); maoEm(C, -1, C.x - 30, C.y - 140 * C.s, true);
  const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy + 50, lerp(3.3, 4.1, punch(t, a, 0.2)), 0, shake(t, 0.2));
  sala(st, t, c => { C.draw(c, t); exclama(c, hx + 150, hy - 80, prog(t, a, a + 0.25)); suor(c, C, t); }, { desf: 3 });
  flash(st, t, a, 0.12, '#ffffff', 0.4);
  vinheta(st, 0.4);
}, 'casa');
shot(pal('n4', 5) - 0.1, (st, t, u, a) => {   // aponta pro celular: "foi o celular!" — ela olha desconfiada... e acredita
  noSofa(C, XC0, t, 0); noSofa(M, XM0, t, 1);
  C.exp = 'feliz'; C.boca = t < F('n4') ? fala(t, 10) : 'dentes'; C.olhar = [1, -0.1]; C.blush = 0.9; C.maoD = celMao(1); C.ik(1, 140, -330); C.ik(-1, 160, -300); C.tremor = 0.3;
  const cre = sstep(F('n4') - 0.2, F('n4') + 0.2, t);
  M.exp = cre ? 'feliz' : 'preocupado'; M.boca = cre ? 'sorriso' : 'reta'; M.olhar = [-1, 0]; M.headTilt = lerp(0.25, -0.05, cre); M.olhoTam = lerp(0.7, 1, cre); M.blush = 0.6;
  cam(st, 1410, 1400, lerp(1.65, 1.75, u));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); suor(c, C, t); const [px, py] = C.toWorld(140 * C.flip, -420); ondas(c, px, py, t * 1.5, 0.7, '#ffffff', 3, 30, 150); ondas(c, px, py, t * 1.5, 0.7, '#ffffff', 3, 30, 150, Math.PI - 0.9, Math.PI + 0.9); });
  vinheta(st, 0.35);
}, 'casa');

// ================= CENA 3 — meses depois =================
const MESES = I('n5') - 0.6;
shot(MESES, (st, t, u, a) => {   // calendários voando, estações passando
  const k = prog(t, a, I('n6') - 0.1);
  st.camada(0, c => {
    const cores = ['#e2473a', '#f4a040', '#5ab06a', '#3a8ad8', '#c86af0', '#e2473a', '#f4c430', '#5ad0a0'];
    vgrad(c, 0, 0, W, H, [[0, mix('#ffd0a0', '#a8d0ff', 0.5 + 0.5 * Math.sin(t * 3))], [1, mix('#ffb0c8', '#ffe0a0', 0.5 + 0.5 * Math.cos(t * 2))]]);
    rays(c, 540, 960, t * 1.2, 16, 1400, 0.08, '#ffffff', 0.35, t);
    for (let i = 0; i < 9; i++) { const ph = (t * 1.6 + i / 9) % 1, ang = i * 2.1; calendario(c, 540 + Math.cos(ang) * 700 * ph, 960 + Math.sin(ang) * 900 * ph - 300 * ph, 0.4 + ph * 1.2, ph * 2 * (i % 2 ? 1 : -1), cores[i % cores.length], 1 - ph * 0.6); }
    calendario(c, 540, 960, 1.4 + 0.08 * Math.sin(t * 20), Math.sin(t * 9) * 0.06, cores[Math.floor(t * 6) % cores.length]);
    for (let i = 0; i < 16; i++) { const ph = (t * 0.7 + i / 16) % 1, x = (i * 137) % 1080; if (i % 3 === 0) { c.save(); c.translate(x, ph * 2000 - 40); c.rotate(t * 3 + i); ellipse(c, 0, 0, 20, 10, '#e8904a', { lw: 3 }); c.restore(); } else if (i % 3 === 1) sparkle(c, x, ph * 2000 - 40, 14, '#ffffff', 0.9); else coracao(c, x, 1960 - ph * 2000, 0.35, '#ff9ab0', 0.7); }
  });
  vinheta(st, 0.3);
}, 'magia');
const FACE = I('n6') - 0.1;
shot(FACE, (st, t, u, a) => {   // "verdadeira face": raio, luz dramática — os dois esparramados no sofá
  deitaC(t); deitaM(t); C.exp = 'normal'; C.boca = 'reta'; C.olhoTam = 0.8; M.exp = 'normal'; M.boca = 'reta'; M.olhoTam = 0.8; M.maoD = celMao(1); M.ik(1, 90, -330); M.ik(-1, -40, -330);
  veste(C, true); veste(M, true);
  const tr = pal('n6', 7) - 0.1;
  cam(st, 1560, lerp(1420, 1480, u), lerp(1.7, 2.1, easeIn(u)), lerp(0, -0.08, u), shake(t, 0.4 * impulse(t, tr, 1, 0.3)));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.7); furos(c, C); }, { sol: 0.2 });
  tinge(st, '#6a4a9a', 0.35);
  st.camada(0, c => { c.save(); c.globalCompositeOperation = 'screen'; rays(c, 540, 1500, -t * 0.3, 12, 1600, 0.06, '#c8a0ff', 0.25, t); c.restore(); });
  flash(st, t, tr, 0.25, '#e8e0ff', 0.85);
  veste(C, false); veste(M, false);
  vinheta(st, 0.55, 'rgba(20,0,30,1)');
}, 'drama');
const PEIDA = pal('n7', 2) + 0.05;
function sofaDeitados(t, o = {}) { deitaC(t); deitaM(t); veste(C, true); veste(M, true); M.maoD = celMao(1); M.ik(1, 90, -330); M.ik(-1, -40, -330); M.exp = 'normal'; M.boca = 'reta'; M.olhar = [0.3, -0.6]; M.olhoTam = 0.85; C.exp = 'normal'; C.boca = 'reta'; C.olhar = [0.4, -0.2]; return o; }
shot(I('n7') - 0.1, (st, t, u, a) => {   // ela solta o pum e continua no celular — a almofada até pula
  sofaDeitados(t); const k = prog(t, PEIDA, PEIDA + 0.9), [qx, qy] = M.toWorld(0, -100);
  if (t > PEIDA) { C.exp = 'choque'; C.olhoTam = 1.6; C.boca = 'o'; C.olhar = [1, 0]; C.piscar = 0; }
  cam(st, 1500, 1480, lerp(1.82, 2.02, u), 0, shake(t, 0.5 * impulse(t, PEIDA, 1, 0.35)));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.7); pum(c, qx - 60, qy, t, k, 1.1); if (t > PEIDA) aneis(c, qx - 40, qy, t, 1 - k * 0.6, '#c8f0a0', 3, 200); }, { sol: 0.7 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.35);
}, 'casa');
const RIR = pal('n7', 4) - 0.1;
shot(RIR, (st, t, u, a) => {   // close nele: olhos esbugalhados... e começa a rir
  sofaDeitados(t); const r = sstep(a + 0.6, a + 0.8, t);
  C.exp = r ? 'fechado' : 'choque'; C.olhoTam = r ? 1 : 1.7; C.boca = r ? ri(t) : 'o'; C.piscar = 0; C.olhar = [0.8, 0]; C.headY = r ? Math.sin(t * 24) * 6 : 0;
  const [hx, hy] = cabecaReal(C);
  cam(st, hx, hy, lerp(3.38, 4.42, punch(t, a, 0.25)), Math.PI / 2, shake(t, 0.15 * r));
  sala(st, t, c => { C.draw(c, t); descabelado(c, C, t, 0.7); M.draw(c, t); lagrimas(c, C, t, r); pum(c, hx + 300, hy - 200, t, 0.8, 0.8); }, { sol: 0.7, desf: 2 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.4);
}, 'casa');
shot(pal('n7', 8) - 0.1, (st, t, u, a) => {   // ela, séria: "Foi alto?"
  sofaDeitados(t); M.exp = 'normal'; M.boca = t > pal('n7', 9) - 0.05 && t < F('n7') ? fala(t, 9) : 'reta'; M.olhoTam = 0.8; M.olhar = [-1, 0.2]; M.headTilt = 0.15; M.blush = 0.1;
  const [hx, hy] = cabecaReal(M);
  cam(st, hx, hy, lerp(3.77, 4.03, u), -Math.PI / 2);
  sala(st, t, c => { M.draw(c, t); C.draw(c, t); descabelado(c, C, t, 0.7); interroga(c, hx - 130, hy - 80, prog(t, pal('n7', 10), pal('n7', 10) + 0.25)); }, { sol: 0.7, desf: 2 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.4);
}, 'casa');
shot(F('n7') + 0.15, (st, t, u, a) => {   // ele rindo ainda mais, chorando de rir, se contorcendo
  sofaDeitados(t); C.exp = 'fechado'; C.boca = ri(t, 11); C.headY = Math.sin(t * 26) * 8; C.bracos(1.5 + Math.sin(t * 14) * 0.3, 1.2, 2.6, 2.4); C.blush = 0.9;
  M.exp = 'normal'; M.boca = 'reta'; M.olhar = [-1, 0.2];
  cam(st, 1500, 1480, 2.1, Math.sin(t * 9) * 0.03, shake(t, 0.2));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.7); lagrimas(c, C, t); }, { sol: 0.7 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.35);
}, 'casa');
const ARROTA = pal('n8', 1) - 0.05;
shot(I('n8') - 0.1, (st, t, u, a) => {   // ele arrota sem cerimônia: o cabelo dela voa, ele todo satisfeito
  noSofa(C, XC, t, 0); noSofa(M, XM, t, 1); veste(C, true); veste(M, true);
  const b = t > ARROTA && t < ARROTA + 0.9;
  C.exp = b ? 'fechado' : 'feliz'; C.boca = b ? 'grito' : 'sorriso'; C.headTilt = b ? -0.2 : 0; C.olhar = [0, 0]; C.ik(-1, -60, -160); C.ik(1, 40, -150);
  M.exp = b ? 'choque' : 'normal'; M.boca = b ? 'o' : 'reta'; M.vento = b ? 1 : 0; M.olhar = [-1, 0]; M.olhoTam = b ? 1.4 : 1; M.lean = b ? 0.12 : 0; M.maoD = celMao(1); M.ik(1, 30, -330);
  cam(st, (XC + XM) / 2, 1400, lerp(2.3, 2.5, u), 0, shake(t, b ? 0.35 : 0));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.7); furos(c, C); const [mx, my] = boca(C); if (b) { ondas(c, mx, my, t * 1.3, 1, '#ffffff', 4, 40, 500); bafo(c, mx, my, mx + 300, my - 20, t, 1); } if (t > ARROTA + 0.9) star5(c, cabecaReal(C)[0] - 120, cabecaReal(C)[1] - 120, 26, '#f4c430', { lw: 4 }); });
  veste(C, false); veste(M, false);
  vinheta(st, 0.35);
}, 'casa');

// ================= CENA 4 — intimidade total =================
function careta(Q, t, tipo) { Q.piscar = 0; if (tipo === 0) { Q.exp = 'normal'; Q.boca = 'grito'; Q.olhoTam = 1.3; Q.headTilt = Math.sin(t * 6) * 0.2; } else { Q.exp = 'normal'; Q.boca = 'dentes'; Q.olhoTam = 1.5; Q.headTilt = Math.sin(t * 7) * 0.25; } }
function caretaRosto(c, Q, t, tipo) { if (tipo === 0) { vesgo(c, Q); lingua(c, Q, 1, t); } else { vesgo(c, Q); lingua(c, Q, 0.7, t); bochechas(c, Q, 0.4); } }
shot(I('n9') - 0.1, (st, t, u, a) => {   // ele: careta vesga com a língua de fora, puxando as orelhas
  noSofa(C, XC, t, 0); veste(C, true); careta(C, t, 0); const [hx, hy] = cabecaReal(C), r = raio(C); maoEm(C, 1, hx + r * 1.05, hy - 6 + Math.sin(t * 10) * 8, true); maoEm(C, -1, hx - r * 1.05, hy - 6 - Math.sin(t * 10) * 8, true);
  cam(st, hx, hy + 70, lerp(3.51, 3.90, u), Math.sin(t * 5) * 0.04);
  sala(st, t, c => { C.draw(c, t); caretaRosto(c, C, t, 0); descabelado(c, C, t, 0.7); }, { desf: 3 });
  veste(C, false);
  vinheta(st, 0.4);
}, 'casa');
shot(pal('n9', 4) - 0.1, (st, t, u, a) => {   // ela responde com uma careta ainda pior
  noSofa(M, XM, t, 1); veste(M, true); careta(M, t, 1); const [hx, hy] = cabecaReal(M), r = raio(M); maoEm(M, 1, hx + r * 0.6, hy + r * 0.6, true); maoEm(M, -1, hx - r * 0.6, hy + r * 0.6, true);
  cam(st, hx, hy + 70, lerp(3.51, 4.03, u), -Math.sin(t * 5) * 0.04);
  sala(st, t, c => { M.draw(c, t); caretaRosto(c, M, t, 1); }, { desf: 3 });
  veste(M, false);
  vinheta(st, 0.4);
}, 'casa');
shot(pal('n9', 6) - 0.1, (st, t, u, a) => {   // os dois lado a lado, disputando — e o "empate"
  noSofa(C, XC, t, 0); noSofa(M, XM, t, 1); veste(C, true); veste(M, true); careta(C, t, 0); careta(M, t + 1, 1);
  for (const Q of [C, M]) { const [hx, hy] = cabecaReal(Q), r = raio(Q); maoEm(Q, 1, hx + r * 1.05, hy, true); maoEm(Q, -1, hx - r * 1.05, hy, true); }
  cam(st, (XC + XM) / 2, 1420, lerp(2.5, 2.7, u), 0, shake(t, 0.1));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); caretaRosto(c, C, t, 0); caretaRosto(c, M, t, 1); descabelado(c, C, t, 0.7); for (let i = 0; i < 3; i++) star5(c, (XC + XM) / 2 + (i - 1) * 60, 900 + Math.sin(t * 6 + i) * 20, 20, '#f4c430', { lw: 4 }); });
  veste(C, false); veste(M, false);
  vinheta(st, 0.35);
}, 'casa');
const MENDIGO = pal('n9', 9) - 0.1;
shot(MENDIGO, (st, t, u, a) => {   // deitados feito dois mendigos: ela usando a barriga dele de travesseiro
  sofaDeitados(t); C.exp = 'fechado'; C.boca = 'meia'; M.exp = 'feliz'; M.boca = 'sorriso'; C.bracos(0.2, 0.2, 2.6, 2.4);
  const [qx, qy] = C.toWorld(0, -150);
  cam(st, 1520, 1480, lerp(1.69, 1.89, u), 0.03);
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.8); furos(c, C); for (let i = 0; i < 8; i++) circle(c, 1000 + i * 120, CHAO + 30 + (i % 3) * 10, 8, '#e8b840', { stroke: null }); rrect(c, 1050, CHAO + 10, 90, 60, 8, '#e2473a', { lw: 4 }); for (let i = 0; i < 2; i++) { const a2 = t * 3 + i * 3; circle(c, 1500 + Math.cos(a2) * 160, 1200 + Math.sin(a2 * 1.3) * 60, 7, '#1e1414', { stroke: null }); } }, { sol: 0.5 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.4);
}, 'casa');
const ESCOVA = pal('n9', 14) - 0.1, ENTRA = pal('n9', 17);
function escovando(t, foco) { base(M, 640, CHAO, t, 1); veste(M, true); M.exp = 'fechado'; M.olhar = [0, 0]; M.maoD = escovaMao; const [mx, my] = boca(M); maoEm(M, 1, mx + 30 + Math.sin(t * 18) * 18, my + 10, true); M.ik(-1, -60, -150); M.boca = 'dentes'; }
function espuma(c, Q, t) { const [mx, my] = boca(Q); for (let i = 0; i < 7; i++) circle(c, mx - 30 + i * 10, my + 6 + Math.sin(i * 2) * 6 + (i % 2) * 8, 9 + (i % 3) * 3, '#ffffff', { lw: 2 }); }
shot(ESCOVA, (st, t, u, a) => {   // ela escovando os dentes... e ele entra no banheiro coçando a barriga
  escovando(t); const ent = prog(t, ENTRA - 0.6, ENTRA + 1.4);
  base(C, lerp(1400, 1020, ent), CHAO, t, 0); veste(C, true); anda(C, t, 4); C.flip = -1; C.exp = 'fechado'; C.boca = 'aberta'; C.headTilt = 0.15; const [bx, by] = C.toWorld(0, -150); maoEm(C, 1, bx + Math.sin(t * 14) * 18, by, true);
  const viu = sstep(pal('n9', 20), pal('n9', 21), t); M.olhar = [viu, 0]; M.exp = viu ? 'normal' : 'fechado';
  cam(st, lerp(820, 900, ent), 1420, lerp(1.5, 1.42, u));
  banheiro(st, t, c => { M.draw(c, t); espuma(c, M, t); if (ent > 0) { C.draw(c, t); descabelado(c, C, t, 0.8); furos(c, C); } }, {});
  veste(C, false); veste(M, false);
  vinheta(st, 0.35);
}, 'banho');
shot(pal('n9', 22) - 0.1, (st, t, u, a) => {   // close nela: escova na boca, espuma, olhar de "tanto faz"
  escovando(t); M.olhar = [0.8, 0]; M.exp = 'normal'; M.olhoTam = 0.8;
  const [hx, hy] = cabecaReal(M);
  cam(st, hx + 40, hy + 80, lerp(3.38, 3.64, u));
  banheiro(st, t, c => { M.draw(c, t); espuma(c, M, t); for (let i = 0; i < 4; i++) { const ph = (t * 2 + i / 4) % 1; circle(c, hx - 40 + i * 30, hy + 80 - ph * 140, 8 + i * 2, null, { stroke: '#ffffff', lw: 3, alpha: 1 - ph }); } }, { desf: 2 });
  veste(M, false);
  vinheta(st, 0.4);
}, 'banho');
const ESPELHO = I('n10') - 0.1;
shot(ESPELHO, (st, t, u, a) => {   // lembrança: ele no espelho se arrumando, perfume, pente, sépia
  base(C, 560, CHAO, t, 0); C.exp = 'feliz'; C.boca = 'sorriso'; C.olhar = [0, -0.1]; C.blush = 0.5; const [hx, hy] = cabecaReal(C);
  const ph = Math.floor((t - a) * 1.6) % 2; if (ph === 0) { C.maoD = penteMao; maoEm(C, 1, hx + 50, hy - 60 + Math.sin(t * 9) * 16, true); C.ik(-1, -60, -150); } else { C.maoE = perfumeMao; maoEm(C, -1, hx - 110, hy + 110, true); C.ik(1, 60, -150); }
  cam(st, hx, hy + 120, lerp(2.60, 2.79, u));
  banheiro(st, t, c => { C.draw(c, t); brilhos(c, hx, hy, t, 1, 240); if (ph === 1) for (let i = 0; i < 6; i++) { const q = (t * 2 + i / 6) % 1; circle(c, hx - 160 + q * 100, hy + 60 - q * 80, 10 + q * 20, 'rgba(255,230,250,0.6)', { stroke: null }); } }, { desf: 1 });
  sepia(st);
  vinheta(st, 0.5, 'rgba(60,30,10,1)');
}, 'lembra');
shot(pal('n10', 3) - 0.1, (st, t, u, a) => {   // ela passando batom com cuidado, sépia
  base(M, 560, CHAO, t, 1); M.exp = 'feliz'; M.boca = 'o'; M.olhar = [0, -0.1]; M.blush = 0.7; M.maoD = batomMao; const [mx, my] = boca(M); maoEm(M, 1, mx + 30 + Math.sin(t * 6) * 20, my + 20, true); M.ik(-1, -60, -150);
  const [hx, hy] = cabecaReal(M);
  cam(st, hx, hy + 110, lerp(2.86, 3.06, u));
  banheiro(st, t, c => { M.draw(c, t); brilhos(c, hx, hy, t, 1, 240); }, {});
  sepia(st);
  vinheta(st, 0.5, 'rgba(60,30,10,1)');
}, 'lembra');
const ACABOU = I('n11') - 0.08;
shot(ACABOU, (st, t, u, a) => {   // "Acabou!": o espelho racha, e ela arrota e comemora como campeã
  noSofa(M, XM, t, 1); veste(M, true); const b = t < a + 0.45, cel = t > a + 0.35;
  M.exp = b ? 'fechado' : 'feliz'; M.boca = b ? 'grito' : ri(t, 8); M.headTilt = b ? -0.15 : 0; M.blush = 0.8;
  if (cel) M.bracos(2.9 + Math.sin(t * 12) * 0.15, 0.6, 2.9 - Math.sin(t * 12) * 0.15, 0.6); else M.bracos(0.3, 0.4, 0.3, 0.4);
  M.jump = cel ? Math.abs(Math.sin(t * 10)) * 18 : 0;
  const [hx, hy] = cabecaReal(M), [mx, my] = boca(M);
  cam(st, hx, hy + 180, lerp(2.60, 2.27, prog(t, a, a + 0.6)), 0, shake(t, b ? 0.5 : 0.12));
  sala(st, t, c => { M.draw(c, t); if (b) { ondas(c, mx, my, t * 1.4, 1, '#ffffff', 4, 40, 400, -Math.PI, Math.PI); bafo(c, mx, my, mx - 260, my - 60, t, 1); } confete(c, hx, hy - 120, t, prog(t, a + 0.35, a + 1.6)); if (cel) star5(c, hx, hy - raio(M) * 2.1 - 10 * Math.sin(t * 8), 40, '#f4c430', { lw: 5 }); }, { desf: 2 });
  if (t < a + 0.18) st.camada(0, c => { c.save(); c.globalAlpha = 1 - prog(t, a, a + 0.18); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU; line(c, [[540, 900], [540 + Math.cos(an) * 700, 900 + Math.sin(an) * 700]], '#ffffff', 8); } c.restore(); });
  flash(st, t, a, 0.15, '#ffffff', 0.7);
  veste(M, false);
  vinheta(st, 0.35);
}, 'casa');
const MANHA = I('n12') - 0.1;
shot(MANHA, (st, t, u, a) => {   // de manhã: ele chega descabelado, camiseta velha furada, coçando a cabeça
  base(C, lerp(700, 1150, u), CHAO, t, 0); veste(C, true); anda(C, t, 3); C.exp = 'fechado'; C.boca = 'aberta'; C.headTilt = 0.2; const [hx, hy] = cabecaReal(C); maoEm(C, -1, hx - 40 + Math.sin(t * 12) * 16, hy - 70, true);
  cam(st, C.x + 40, 1300, lerp(2.02, 2.21, u));
  sala(st, t, c => { C.draw(c, t); descabelado(c, C, t, 1.2); furos(c, C); for (let i = 0; i < 2; i++) { const a2 = t * 4 + i * 3; circle(c, hx + Math.cos(a2) * 130, hy - 80 + Math.sin(a2 * 1.3) * 50, 6, '#1e1414', { stroke: null }); } }, { sol: 1 });
  veste(C, false);
  vinheta(st, 0.3);
}, 'manha');
shot(pal('n12', 6) - 0.1, (st, t, u, a) => {   // ela: pijama velho, cabelo armado, bocejando
  base(M, 900, CHAO, t, 1); veste(M, true); M.exp = 'fechado'; M.boca = 'grito'; M.bracos(2.7, 0.4, 2.7, 0.4); M.jump = 4;
  const [hx, hy] = cabecaReal(M);
  cam(st, hx, hy + 200, lerp(2.47, 2.67, u));
  sala(st, t, c => { M.draw(c, t); descabelado(c, M, t, 1.1, '#3e2416'); furos(c, M); }, { sol: 1, desf: 2 });
  veste(M, false);
  vinheta(st, 0.3);
}, 'manha');
const BAFO = pal('n12', 11) - 0.1;
shot(BAFO, (st, t, u, a) => {   // bafo de manhã: ele boceja na cara dela, o cabelo dela voa — e ela ri
  base(C, 980, CHAO, t, 0); base(M, 1300, CHAO, t, 1); veste(C, true); veste(M, true);
  C.exp = 'fechado'; C.boca = 'grito'; C.olhar = [1, 0]; C.bracos(2.5, 0.5, 2.5, 0.5);
  const ri2 = t > a + 1.0; M.exp = ri2 ? 'fechado' : 'choque'; M.boca = ri2 ? ri(t) : 'o'; M.olhoTam = ri2 ? 1 : 1.5; M.vento = 1; M.lean = 0.15; M.olhar = [-1, 0]; M.ik(-1, -70, -240); M.ik(1, 90, -170);
  const [mx, my] = boca(C), [hx, hy] = cabecaReal(M);
  cam(st, 1140, 1330, lerp(2.27, 2.47, u), 0, shake(t, 0.12));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 1.2); descabelado(c, M, t, 1.1, '#3e2416'); furos(c, C); bafo(c, mx, my, hx, hy, t, 1); if (!ri2) verde(c, M, 0.8); else lagrimas(c, M, t); }, { sol: 1 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.3);
}, 'manha');

// ================= CENA 5 — final =================
const PIOR = I('n13') - 0.1;
shot(PIOR, (st, t, u, a) => {   // "Mas sabe o pior?": pausa — os dois viram pra câmera, sérios
  noSofa(C, XC, t, 0); noSofa(M, XM, t, 1); veste(C, true); veste(M, true);
  for (const Q of [C, M]) { Q.exp = 'normal'; Q.boca = 'reta'; Q.olhar = [0, 0]; Q.olhoTam = 0.85; }
  cam(st, (XC + XM) / 2, 1440, lerp(2.4, 2.9, easeInOut(u)));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.8); }, { sol: 0.6 });
  veste(C, false); veste(M, false);
  vinheta(st, 0.5);
}, 'casa');
function abraco(t, rir = 1) { noSofa(C, XC + 30, t, 0); noSofa(M, XM - 30, t, 1); veste(C, true); veste(M, true);
  const [mhx, mhy] = cabecaReal(M); maoEm(C, 1, mhx + 60, mhy + 120, false); C.ik(-1, -60, -150); const [chx, chy] = cabecaReal(C); maoEm(M, -1, chx - 50, chy + 130, false); M.ik(1, 60, -150);
  C.headTilt = 0.18; M.headTilt = -0.18; C.lean = 0.05; M.lean = -0.05;
  if (rir) for (const [Q, o] of [[C, 0], [M, 0.3]]) { Q.exp = 'fechado'; Q.boca = ri(t + o, 9); Q.headY = Math.sin(t * 22 + o * 6) * 6; Q.blush = 0.9; } }
shot(I('n14') - 0.1, (st, t, u, a) => {   // abraçados, rindo de alguma besteira, mais felizes do que nunca
  abraco(t);
  cam(st, (XC + XM) / 2, 1450, lerp(2.3, 2.5, u));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.8); lagrimas(c, C, t); lagrimas(c, M, t + 0.2); coracoes(c, (XC + XM) / 2, 1000, t, 1, 7, 500); }, { sol: 1 });
  st.camada(0, c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 800, 900, '#ffd8a0', 0.3); c.restore(); });
  veste(C, false); veste(M, false);
  vinheta(st, 0.3);
}, 'feliz');
shot(I('n15') - 0.1, (st, t, u, a) => {   // lembrança: o primeiro encontro, duros, tentando impressionar
  noSofa(C, XC0, t, 0); noSofa(M, XM0, t, 1);
  C.exp = 'feliz'; C.boca = 'dentes'; C.olhar = [1, 0]; C.blush = 0.8; C.ik(-1, -10, -150); C.ik(1, 10, -150); C.tremor = 0.2;
  M.exp = 'feliz'; M.boca = 'sorriso'; M.olhar = [-1, 0]; M.blush = 0.9; M.ik(-1, -10, -150); M.ik(1, 10, -150);
  cam(st, 1410, 1440, lerp(1.45, 1.55, u));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); const [hx, hy] = cabecaReal(C); brilhos(c, hx, hy, t, 1, 160); suor(c, C, t); });
  sepia(st);
  vinheta(st, 0.55, 'rgba(60,30,10,1)');
}, 'lembra');
const RIDICULO = pal('n16', 11) - 0.1;
shot(I('n16') - 0.1, (st, t, u, a) => {   // a câmera se aproxima devagar... careta simultânea pra câmera... e o ataque de riso
  const car = t > RIDICULO && t < RIDICULO + 1.3;
  abraco(t, !car && t > RIDICULO);
  if (!car && t <= RIDICULO) for (const Q of [C, M]) { Q.exp = 'feliz'; Q.boca = 'sorriso'; Q.blush = 0.8; Q.olhar = [Q === C ? 0.6 : -0.6, 0]; }
  if (car) { careta(C, t, 0); careta(M, t + 1, 1); C.olhar = [0, 0]; M.olhar = [0, 0]; }
  const z = t < RIDICULO ? lerp(1.9, 2.7, easeInOut(prog(t, a, RIDICULO))) : lerp(2.7, 3.1, punch(t, RIDICULO, 0.2)) - 0.5 * prog(t, RIDICULO + 1.3, DUR - 0.6);
  cam(st, (XC + XM) / 2, 1430, z * 1.15, 0, shake(t, t > RIDICULO + 1.3 ? 0.15 : 0));
  sala(st, t, c => { C.draw(c, t); M.draw(c, t); descabelado(c, C, t, 0.8); if (car) { caretaRosto(c, C, t, 0); caretaRosto(c, M, t, 1); } if (t > RIDICULO + 1.3) { lagrimas(c, C, t); lagrimas(c, M, t + 0.2); coracoes(c, (XC + XM) / 2, 1000, t, 1, 8, 600); } }, { sol: 1 });
  flash(st, t, RIDICULO, 0.12, '#ffffff', 0.5);
  veste(C, false); veste(M, false);
  vinheta(st, 0.3);
  chapa(st, '#000000', sstep(DUR - 0.5, DUR - 0.05, t));
}, 'feliz');

// ---------- luz e grade ----------
const LUZES = {
  casa: { dir: -1, sombra: 0.28, tinta: '#ffd8a8', tintaA: 0.16, aro: 'rgba(255,214,160,1)', aroA: 0.85, topo: 0.25, proj: { a: 0.3, dx: 0.4, comp: 0.24, blur: 8 } },
  feliz: { dir: -1, sombra: 0.24, tinta: '#ffe0b0', tintaA: 0.16, aro: 'rgba(255,224,170,1)', aroA: 1, topo: 0.3, proj: { a: 0.3, dx: 0.4, comp: 0.24, blur: 8 } },
  manha: { dir: -1, sombra: 0.24, tinta: '#fff0d0', tintaA: 0.12, aro: 'rgba(255,240,200,1)', aroA: 0.9, topo: 0.3, proj: { a: 0.3, dx: 0.4, comp: 0.24, blur: 8 } },
  banho: { dir: 1, sombra: 0.24, tinta: '#c8f0ff', tintaA: 0.12, aro: 'rgba(220,245,255,1)', aroA: 0.8, topo: 0.3, proj: { a: 0.25, dx: -0.4, comp: 0.24, blur: 8 } },
  lembra: { dir: -1, sombra: 0.24, tinta: '#ffd8a0', tintaA: 0.2, aro: 'rgba(255,220,160,1)', aroA: 0.9, topo: 0.3, proj: { a: 0.25, dx: 0.4, comp: 0.24, blur: 8 } },
  drama: { dir: 1, sombra: 0.4, tinta: '#8a6ac8', tintaA: 0.3, aro: 'rgba(200,170,255,1)', aroA: 1, topo: 0.1, proj: { a: 0.3, dx: -0.4, comp: 0.26, blur: 9 } },
  magia: { dir: 1, sombra: 0.2, tinta: '#ffe0f0', tintaA: 0.1, aro: 'rgba(255,240,250,1)', aroA: 1, topo: 0.3, proj: { a: 0, dx: 0, comp: 0.2, blur: 8 } },
};
const GR = {
  casa: { bloom: 0.4, quente: 0.14, frio: 0, contraste: 0.1, poeira: 0.2 },
  feliz: { bloom: 0.5, quente: 0.2, frio: 0, contraste: 0.08, poeira: 0.25 },
  manha: { bloom: 0.45, quente: 0.08, frio: 0.02, contraste: 0.08, poeira: 0.25 },
  banho: { bloom: 0.4, quente: 0, frio: 0.08, contraste: 0.08, poeira: 0.1 },
  lembra: { bloom: 0.5, quente: 0.24, frio: 0, contraste: 0.06, poeira: 0.4 },
  drama: { bloom: 0.45, quente: 0, frio: 0.2, contraste: 0.2, poeira: 0.15 },
  magia: { bloom: 0.5, quente: 0.1, frio: 0, contraste: 0.06, poeira: 0.2 },
};
SH.sort((p, q) => p.a - q.a);
function atual(t) { let i = 0; while (i + 1 < SH.length && SH[i + 1].a <= t) i++; return i; }
export function grade(t) { return GR[SH[atual(t)].luzKey]; }
function desenhar(st, t) {
  const i = atual(t), s = SH[i], b = i + 1 < SH.length ? SH[i + 1].a : DUR;
  luz(LUZES[s.luzKey]);
  s.fn(st, t, prog(t, s.a, b), s.a, b);
}
export const CORTES = SH.map(s => s.a);
const lim = [0, I('n4') - 0.1, MESES, I('n9') - 0.1, PIOR, DUR];
export const cenas = lim.slice(0, -1).map((a, i) => ({ inicio: a, fim: lim[i + 1], criar: st => ({ desenhar: t => desenhar(st, t) }) }));
