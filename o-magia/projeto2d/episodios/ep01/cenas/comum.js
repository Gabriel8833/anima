// utilidades das cenas do documentário
import { clamp, lerp, easeInOut } from '../../../motor/base.js';
import { limb, ellipse } from '../../../motor/desenho.js';

export const tempos = await (await fetch(new URL('../tempos.json', import.meta.url))).json();
export const DURACAO = tempos.duracao;
export const S = id => { const f = tempos.narracao.find(n => n.id === id); if (!f) throw new Error('fala ' + id); return [f.inicio, f.fim]; };
export const ini = id => S(id)[0] - 0.4;
// instante aproximado de uma palavra dentro da fala
export const tP = (id, palavra) => { const f = tempos.narracao.find(n => n.id === id), i = f.texto.indexOf(palavra); return f.inicio + (f.fim - f.inicio) * (Math.max(0, i) / f.texto.length); };

export const pisc = (t, f = 4.2, o = 0) => (((t + o) % f) < 0.13 ? 1 : 0);
export function pose(P, x, y, t, o = 0) { P.reset(); P.semBracos = false; P.x = x; P.y = y; P.piscar = pisc(t, 4.2 + o * 0.3, o); P.squash = Math.sin(t * 1.4 + o) * 0.012; return P; }
export const baixo = P => { P.ik(-1, -58, -86); P.ik(1, 58, -86); return P; };
export function anda(P, t, vel = 5.5, amp = 18) { P.walk = t * vel; P.ik(-1, -58 + Math.sin(t * vel) * amp, -88); P.ik(1, 58 - Math.sin(t * vel) * amp, -88); }
export function fala(P, t, o = 0) { const k = Math.sin(t * 11 + o) + Math.sin(t * 6.3 + o * 2); P.boca = k > 0.6 ? 'aberta' : k > -0.3 ? 'meia' : 'sorriso'; }
export function ri(P, t, o = 0) { P.exp = 'feliz'; P.boca = 'aberta'; P.squash = Math.sin(t * 14 + o) * 0.025; }
// Theo cansado (expressão base)
export function cansado(P, t) { P.palp = 0.35; P.exp = 'normal'; P.boca = 'reta'; P.olhar = [0, 0.35]; return P; }
export function sentado(c, P, assento, chao, t) {
  P.semPernas = true; P.y = assento + 140 * P.s; P.draw(c, t);
  const s = P.s;
  for (const k of [-1, 1]) { const pe = chao == null ? [P.x + k * 40 * s, assento + 300 * s] : [P.x + k * 40 * s, chao - 20 * s]; limb(c, [[P.x + k * 36 * s, assento + 30 * s], pe], 26 * s, P.d.perna); ellipse(c, pe[0] + k * 8 * s, pe[1] + 10 * s, 28 * s, 14 * s, P.d.sapato, { lw: 4 }); ellipse(c, P.x + k * 34 * s, assento + 22 * s, 27 * s, 22 * s, P.d.perna, { lw: 5 }); }
  P.drawArms(c, t);
}
// desenha num canvas auxiliar e aplica o filtro uma única vez (filtros por forma são lentíssimos)
let OFF = null;
export function silhueta(c, fn, f = 'brightness(0.12)', alpha = 1) {
  const cv = c.canvas; if (!OFF || OFF.width !== cv.width || OFF.height !== cv.height) { OFF = document.createElement('canvas'); OFF.width = cv.width; OFF.height = cv.height; }
  const o = OFF.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, OFF.width, OFF.height); o.setTransform(c.getTransform()); o.globalAlpha = 1; fn(o);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = f; c.globalAlpha *= alpha; c.drawImage(OFF, 0, 0); c.restore();
}
export function tomadas(t, lista) { let k = 0; for (let i = 0; i < lista.length; i++) if (t >= lista[i][0]) k = i; const [t0, fn] = lista[k]; return fn(t - t0, t, k); }
export const ease = (t, a, b) => easeInOut(clamp((t - a) / (b - a)));
export const mov = (t, a, b, v0, v1) => lerp(v0, v1, ease(t, a, b));
export function metade(st, lado, cx, cy, z, fn) { const c = st.c; c.save(); c.beginPath(); c.rect(lado < 0 ? 0 : 960, 0, 960, 1080); c.clip(); st.setCam(cx - lado * 480 / z, cy, z); fn(); c.restore(); }
export function divisoria(c, a = 1) { c.save(); c.globalAlpha = a; c.fillStyle = '#c8ccd8'; c.fillRect(956, 0, 8, 1080); c.restore(); }
export const topo = P => { const [hx, hy] = P.cabeca(); return [hx, hy - 74 * P.s * (P.d.cab || 1)]; };
// cena com início no começo de uma fala; fim preenchido pelo episódio
export const cena = (idIni, criar) => ({ idIni, inicio: idIni === 0 ? 0 : ini(idIni), criar });
