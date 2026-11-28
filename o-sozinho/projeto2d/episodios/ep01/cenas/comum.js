// utilidades compartilhadas pelas cenas do episódio longo
import { clamp, lerp, easeInOut } from '../../../motor/base.js';
import { limb, ellipse } from '../../../motor/desenho.js';

export const TL = await (await fetch(new URL('../timeline.json', import.meta.url))).json();
const BL = TL.blocos;
export const bi = b => BL[b - 1].inicio;
export const bf = b => BL[b - 1].inicio + BL[b - 1].dur;
// instante (absoluto) da pausa da narração mais próxima de frac·duração do bloco
export const corte = (b, frac) => { const B = BL[b - 1], alvo = frac * B.dur; let m = B.pausas[0]; for (const p of B.pausas) if (Math.abs(p[0] - alvo) < Math.abs(m[0] - alvo)) m = p; return B.inicio + m[0] + m[1] / 2; };
export const DURACAO = 624.6;
// fronteira entre blocos (meio do intervalo de silêncio)
export const borda = b => (b <= 1 ? 0 : b > 10 ? DURACAO : (bf(b - 1) + bi(b)) / 2);
// 3 cenas por bloco: fronteiras [início, 1/3, 2/3, fim]
export const tercos = b => [borda(b), corte(b, 1 / 3), corte(b, 2 / 3), borda(b + 1)];

export const pisc = (t, f = 3.7, o = 0) => (((t + o) % f) < 0.12 ? 1 : 0);
export function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 3.7 + o * 0.3, o); P.squash = Math.sin(t * 1.8 + o) * 0.012; return P; }
export function anda(P, t, vel = 7) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * 22, -88); P.ik(1, 58 - Math.sin(t * vel) * 22, -88); }
export function fala(P, t, o = 0, rapido = 1) { const k = Math.sin(t * 13 * rapido + o) + Math.sin(t * 7.3 * rapido + o * 2); P.boca = k > 0.6 ? 'aberta' : k > -0.3 ? 'meia' : 'sorriso'; }
export function ri(P, t, o = 0) { P.exp = 'feliz'; P.boca = 'aberta'; P.squash = Math.sin(t * 16 + o) * 0.03; }
// sentado de frente: corpo sem pernas + joelhos pequenos + canelas até o chão (ou balançando)
export function sentado(c, P, assento, chao, t, { balanca = 0, cruza = 0 } = {}) {
  P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t);
  const s = P.s;
  for (const k of [-1, 1]) {
    const sw = balanca ? Math.sin(t * 2.2 + k * 1.3) * 24 * balanca : 0;
    const pe = chao == null ? [P.x + k * 40 * s + sw, assento + 300 * s] : [P.x + k * 40 * s, chao - 20 * s];
    limb(c, [[P.x + k * 36 * s, assento + 30 * s], pe], 26 * s, P.d.perna);
    ellipse(c, pe[0] + k * 8 * s, pe[1] + 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 });
    ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 });
  }
  P.drawArms(c, t);
}
export function silhueta(c, fn, cor = 'brightness(0)') { c.save(); c.filter = cor; fn(); c.restore(); }
// escolhe a tomada ativa: lista [[t0, fn(tLocal, tAbs)]]
export function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; const [t0, fn] = lista[k]; return fn(t - t0, t, k); }
export const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
export const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
// tela dividida: lado -1 = metade esquerda, 1 = direita; (cx,cy) = ponto do mundo no centro da metade
export function metade(st, lado, cx, cy, z, fn) { const c = st.c; c.save(); c.beginPath(); c.rect(lado < 0 ? 0 : 960, 0, 960, 1080); c.clip(); st.setCam(cx - lado * 480 / z, cy, z); fn(); c.restore(); }
export function divisoria(c, a = 1) { c.save(); c.globalAlpha = a; c.fillStyle = '#f6f2ea'; c.fillRect(954, 0, 12, 1080); c.restore(); }
// fones de ouvido sobre a cabeça
export function fones(c, P, cor = '#2a2a30') { const [hx, hy] = P.cabeca(); const r = 74 * P.s * (P.d.cab || 1); c.save(); c.lineCap = 'round'; c.strokeStyle = '#2b1f2a'; c.lineWidth = 16 * P.s; c.beginPath(); c.arc(hx, hy + 6 * P.s, r + 12 * P.s, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.strokeStyle = cor; c.lineWidth = 9 * P.s; c.stroke(); c.restore(); for (const s of [-1, 1]) { c.save(); c.translate(hx + s * (r + 6 * P.s), hy + 10 * P.s); c.beginPath(); c.roundRect(-16 * P.s, -30 * P.s, 32 * P.s, 60 * P.s, 12 * P.s); c.fillStyle = cor; c.fill(); c.lineWidth = 5; c.strokeStyle = '#2b1f2a'; c.stroke(); c.restore(); } }
export const topo = P => { const [hx, hy] = P.cabeca(); return [hx, hy - 74 * P.s * (P.d.cab || 1)]; };
