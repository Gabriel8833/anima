// POR QUE ÀS VEZES SENTIMOS QUE ESTAMOS DESPERDIÇANDO NOSSA PRÓPRIA VIDA? — documentário 2D 16:9
import { sstep, win, clamp } from '../../motor/base.js';
import { DURACAO, tempos } from './cenas/comum.js';
import { capitulo1, capitulo2, capitulo3 } from './cenas/cenasA.js';
const mods = [capitulo1, capitulo2, capitulo3];
try { const m = await import('./cenas/cenasB.js'); mods.push(m.capitulo4, m.capitulo5); } catch (e) { if (!String(e).includes('Failed to fetch')) throw e; }
try { const m = await import('./cenas/cenasC.js'); mods.push(m.capitulo6, m.capitulo7); } catch (e) { if (!String(e).includes('Failed to fetch')) throw e; }
const cenas = mods.flatMap(f => f());
cenas.forEach((c, i) => { c.fim = i + 1 < cenas.length ? cenas[i + 1].inicio : DURACAO; });
const cortes = cenas.slice(1).map(c => c.inicio);
const capitulos = new Set(tempos.narracao.filter((n, i, a) => i && n.cena !== a[i - 1].cena).map(n => n.inicio - 0.4));

// legenda discreta: pedaços curtos distribuídos por letras dentro de cada fala
const LEG = [];
for (const f of tempos.narracao) { const pal = f.texto.split(' '), ped = []; let cur = ''; for (const w of pal) { if ((cur + ' ' + w).trim().length > 54 && cur) { ped.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); } if (cur) ped.push(cur); const tot = ped.reduce((s, p) => s + p.length, 0); let a = f.inicio; for (const p of ped) { const b = a + (f.fim - f.inicio) * p.length / tot; LEG.push([a, b, p]); a = b; } }

export default {
  tempos, duracao: DURACAO, cenas,
  composicao(st, t, idx) {
    st.vignette(0.5);
    st.grain(idx, 0.035);
    st.overlay('#000', 1 - sstep(0, 2.5, t));
    st.overlay('#000', sstep(DURACAO - 3.5, DURACAO - 0.3, t));
    for (const a of cortes) { const cap = [...capitulos].some(b => Math.abs(b - a) < 0.05); st.overlay('#000', win(t, a - (cap ? 0.6 : 0.2), a, a, a + (cap ? 0.7 : 0.25)) * (cap ? 1 : 0.45)); }
  },
  legenda(st, t) {
    const l = LEG.find(([a, b]) => t >= a && t < b + 0.15); if (!l) return; const c = st.c, aIn = clamp((t - l[0]) / 0.15) * clamp((l[1] + 0.15 - t) / 0.15);
    c.save(); c.globalAlpha = aIn; c.font = '600 38px "Inter", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(l[2]).width + 44;
    c.fillStyle = 'rgba(8,10,18,0.45)'; c.beginPath(); c.roundRect(960 - w / 2, 985, w, 58, 14); c.fill(); c.fillStyle = '#eef0f6'; c.fillText(l[2], 960, 1015); c.restore();
  },
};
