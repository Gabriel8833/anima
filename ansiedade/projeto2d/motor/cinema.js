// Motor 2D — acabamento "cinema" (padrão desde 13/12/2026):
// personagens iluminados pela cena, sombra projetada no chão, brilho (bloom), correção de cor,
// raios de luz volumétricos e legenda de 1–2 palavras no meio da tela, branca, sem destaque colorido.
import { clamp, easeOut } from './base.js';
import { W, H } from './estudio.js';

// ---------- telas auxiliares (mesmo tamanho do canvas de destino) ----------
const pool = new Map();
function tela(cv, k = 0) {
  const key = `${cv.width}x${cv.height}:${k}`;
  let o = pool.get(key);
  if (!o) { o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; pool.set(key, o); }
  return o;
}

// Luz da cena, usada por todos os personagens embrulhados com iluminarElenco().
// dir: -1 luz vindo da esquerda, 1 da direita. sombra: força do lado escuro. tinta: cor multiplicada (luz ambiente).
// aro: cor do contorno de luz (rim light). proj: sombra projetada {a, dx (inclinação), comp (achatamento), blur}.
export const LUZ = { dir: -1, sombra: 0.32, tinta: '#fff4e4', tintaA: 0.22, aro: 'rgba(255,226,170,0.85)', aroA: 0.7, proj: { a: 0.34, dx: 0.55, comp: 0.28, blur: 7 }, topo: 0.18 };
export function luz(cfg) { Object.assign(LUZ, cfg, cfg.proj ? { proj: { ...LUZ.proj, ...cfg.proj } } : {}); }

// Desenha o personagem com volume: sombra no chão + lado escuro + tinta ambiente + aro de luz.
export function desenharIluminado(Q, desenhar, c, t) {
  if ((Q.alpha ?? 1) <= 0.01) return;
  const M = c.getTransform(), cv = c.canvas, L = LUZ;
  // 1) sombra projetada (silhueta achatada e inclinada, saindo dos pés)
  if (L.proj && L.proj.a > 0.01 && !Q.semSombraProj && !Q.semPernas) {
    const o = tela(cv, 1), x = o.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, o.width, o.height);
    x.setTransform(M); const fx = Q.x, fy = Q.y;
    x.translate(fx, fy); x.transform(1, 0, -L.dir * L.proj.dx, -L.proj.comp, 0, 0); x.translate(-fx, -fy);
    const j = Q.jump; Q.jump = 0; desenhar(x, t); Q.jump = j;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha *= L.proj.a * (Q.alpha ?? 1) * clamp(1 - j / 260);
    c.filter = `brightness(0) blur(${L.proj.blur * (M.a || 1)}px)`; c.drawImage(o, 0, 0); c.restore();
  }
  // 2) personagem numa tela separada para receber luz só sobre ele
  const o = tela(cv, 0), x = o.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, o.width, o.height);
  x.setTransform(M); desenhar(x, t);
  x.setTransform(1, 0, 0, 1, 0, 0);
  // caixa aproximada do personagem em pixels da tela
  const s = Q.s * (M.a || 1), [px, py] = [M.a * Q.x + M.c * Q.y + M.e, M.b * Q.x + M.d * Q.y + M.f], alt = 520 * s, lar = 260 * s;
  x.globalCompositeOperation = 'source-atop';
  // tinta ambiente
  if (L.tintaA > 0) { x.globalAlpha = L.tintaA; x.fillStyle = L.tinta; x.fillRect(0, 0, o.width, o.height); }
  // lado oposto à luz mais escuro
  const g = x.createLinearGradient(px + L.dir * lar, 0, px - L.dir * lar, 0);
  g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(0.45, 'rgba(10,6,20,0)'); g.addColorStop(1, `rgba(10,6,20,${L.sombra})`);
  x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, o.width, o.height);
  // pernas/pés um pouco mais escuros (oclusão perto do chão)
  const gv = x.createLinearGradient(0, py - alt, 0, py);
  gv.addColorStop(0, `rgba(255,248,230,${L.topo})`); gv.addColorStop(0.5, 'rgba(0,0,0,0)'); gv.addColorStop(1, 'rgba(10,6,20,0.25)');
  x.fillStyle = gv; x.fillRect(0, 0, o.width, o.height);
  x.globalCompositeOperation = 'source-over';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(o, 0, 0);
  // 3) aro de luz: borda fina do lado da luz (silhueta menos a silhueta deslocada), por cima do personagem
  if (L.aroA > 0) {
    const r = tela(cv, 2), y = r.getContext('2d'), d = Math.max(2, 6 * s);
    y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, r.width, r.height);
    y.drawImage(o, 0, 0); y.globalCompositeOperation = 'destination-out'; y.drawImage(o, -L.dir * d, d * 0.5);
    y.globalCompositeOperation = 'source-in'; y.fillStyle = L.aro; y.fillRect(0, 0, r.width, r.height); y.globalCompositeOperation = 'source-over';
    c.globalCompositeOperation = 'screen'; c.globalAlpha = L.aroA; c.drawImage(r, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
  c.restore();
}

// Embrulha o draw() dos personagens para que fiquem sempre iluminados pela cena.
export function iluminarElenco(...qs) {
  for (const Q of qs) { if (Q._drawPlano) continue; const d = Q.draw.bind(Q); Q._drawPlano = d; Q.draw = (c, t) => { Q.semSombra = true; desenharIluminado(Q, d, c, t); }; }
}

// Raios de luz volumétricos (feixe saindo de uma luminária/janela), em coordenadas da tela.
export function raios(c, x, y, ang, abertura, comp, cor = 'rgba(255,224,170,0.18)', a = 1) {
  if (a <= 0.01) return;
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a; c.translate(x, y); c.rotate(ang);
  const g = c.createLinearGradient(0, 0, 0, comp); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.filter = 'blur(18px)';
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(20, 0); c.lineTo(Math.tan(abertura) * comp, comp); c.lineTo(-Math.tan(abertura) * comp, comp); c.closePath(); c.fill();
  c.restore();
}

// Pós-processamento do quadro inteiro: brilho nas luzes, contraste, cor (quente/fria) e poeira no ar.
export function posCinema(st, t, { bloom = 0.35, quente = 0.12, frio = 0, contraste = 0.12, poeira = 0.5 } = {}) {
  const c = st.c, cv = c.canvas, o = tela(cv, 3), x = o.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, o.width, o.height);
  x.filter = `brightness(${1 - contraste * 0.6}) contrast(${1 + contraste * 2.2}) blur(${26 * st.scale}px)`; x.drawImage(cv, 0, 0); x.filter = 'none';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (bloom > 0) { c.globalCompositeOperation = 'screen'; c.globalAlpha = bloom; c.drawImage(o, 0, 0); }
  c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 1;
  if (quente > 0) { c.fillStyle = `rgba(255,170,90,${quente})`; c.fillRect(0, 0, cv.width, cv.height); }
  if (frio > 0) { c.fillStyle = `rgba(70,120,200,${frio})`; c.fillRect(0, 0, cv.width, cv.height); }
  if (contraste > 0) { const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, `rgba(255,255,255,${contraste})`); g.addColorStop(1, `rgba(0,0,0,${contraste * 1.5})`); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); }
  c.restore();
  // partículas de poeira iluminadas
  if (poeira > 0) {
    c.save(); c.globalCompositeOperation = 'screen';
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 0.6180339 * W + t * (8 + (i % 5) * 4)) % W), sy = ((i * 0.381966 * H * 2.3 - t * (14 + (i % 7) * 3)) % H + H) % H;
      const r = 1.5 + (i % 4), a = poeira * (0.25 + 0.25 * Math.sin(t * 1.7 + i));
      c.fillStyle = `rgba(255,236,200,${Math.max(0, a)})`; c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
}

// ---------- legenda no padrão do vídeo de referência ----------
// 1–2 palavras por vez, escrita como é falada (minúsculas/maiúsculas normais), branca,
// contorno escuro fino + sombra suave, no meio-baixo da tela (y ≈ 1340). Sem palavras coloridas.
// instante em que a palavra i de uma fala começa (peso = letras + 2; usa "ancoras" [[i, t], ...] se houver)
export function tempoPalavra(f, i) {
  const ws = f.texto.replace(/\.\.\./g, '…').split(/\s+/).filter(Boolean), p = ws.map(w => w.length + 2);
  const an = [[0, f.inicio], ...(f.ancoras || []), [ws.length, f.fim]];
  let k = 0; while (k + 1 < an.length - 1 && an[k + 1][0] <= i) k++;
  const [i0, t0] = an[k], [i1, t1] = an[k + 1];
  let tot = 0, acc = 0; for (let j = i0; j < i1; j++) { tot += p[j]; if (j < i) acc += p[j]; }
  return tot ? t0 + (t1 - t0) * acc / tot : t0;
}
export function blocosCinema(tempos) {
  const out = [];
  for (const f of tempos.narracao) {
    const ws = f.texto.replace(/\.\.\./g, '…').split(/\s+/).filter(Boolean), gs = []; let g = [], i0 = 0;
    ws.forEach((w, i) => { g.push(w); const s = g.join(' '); if (g.length === 2 || s.length >= 9 || /[.,:;!?…]$/.test(w)) { gs.push([s, i0, i + 1]); g = []; i0 = i + 1; } });
    if (g.length) gs.push([g.join(' '), i0, ws.length]);
    for (const [s, a, b] of gs) { const ta = tempoPalavra(f, a), tb = b >= ws.length ? f.fim : tempoPalavra(f, b) - 0.04; out.push({ a: ta, b: Math.max(tb, ta + 0.2), txt: s }); }
  }
  return out;
}
export function legendaCinema(st, t, blocos, { y = 1340, size = 88, ate = 1e9 } = {}) {
  if (t >= ate) return;
  const b = blocos.find(k => t >= k.a && t < k.b); if (!b) return;
  const c = st.c, u = clamp((t - b.a) / 0.12), sc = 0.9 + 0.1 * easeOut(u);
  c.save(); c.globalAlpha = u; c.translate(W / 2, y); c.scale(sc, sc);
  c.font = `800 ${size}px "Inter", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  const tw = c.measureText(b.txt).width; if (tw > W - 120) { const k = (W - 120) / tw; c.scale(k, k); }
  c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 26; c.shadowOffsetY = 6;
  c.lineWidth = 12; c.strokeStyle = 'rgba(14,10,16,0.9)'; c.strokeText(b.txt, 0, 0);
  c.shadowColor = 'transparent'; c.fillStyle = '#ffffff'; c.fillText(b.txt, 0, 0);
  c.restore();
}
