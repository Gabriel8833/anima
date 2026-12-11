// ARCA — bichos (cachorro, gato, pombo, "bicho que ninguém sabe o que é") e objetos da comédia.
// Convenção: pés em (x, y), bicho olhando para a direita (flip = -1 vira para a esquerda).
import { clamp, lerp, TAU, rng, mix } from '../motor/base.js';
import { OUT, shape, circle, ellipse, rrect, poly, line, limb, glow, cloud, sparkle, vgrad } from '../motor/desenho.js';

export const W = 1080, H = 1920;
const FONTE = '"Arial Black", "Helvetica Neue", Arial, sans-serif';

// olho de bicho: grande = "olhinho de pidão" (0..1), triste inclina a sobrancelha
function olhoBicho(c, x, y, r, t, { olhar = [0, 0], piscar = 0, grande = 0, triste = 0, feliz = 0, fenda = 0, cor = '#3a2414', iris = null } = {}) {
  if (feliz > 0.5) { shape(c, cc => { cc.moveTo(x - r, y + r * 0.3); cc.quadraticCurveTo(x, y - r, x + r, y + r * 0.3); }, null, { lw: 5 }); return; }
  if (piscar > 0.5) { line(c, [[x - r, y], [x + r, y]], OUT, 5); return; }
  const R = r * (1 + grande * 0.9);
  if (grande > 0.05 || iris) {
    circle(c, x, y, R, '#ffffff', { lw: 4 });
    const px = x + olhar[0] * R * 0.25, py = y + olhar[1] * R * 0.25;
    if (iris) circle(c, px, py, R * 0.72, iris, { stroke: null });
    if (fenda) ellipse(c, px, py, R * 0.16, R * 0.62, '#120c10', { stroke: null });
    else circle(c, px, py, R * (iris ? 0.42 : 0.72), cor, { stroke: null });
    circle(c, px + R * 0.28, py - R * 0.3, R * 0.24, '#ffffff', { stroke: null });
    circle(c, px - R * 0.22, py + R * 0.26, R * 0.12, '#ffffff', { stroke: null });
    if (grande > 0.3) { c.save(); c.globalAlpha *= grande; shape(c, cc => cc.ellipse(x, y + R * 0.55, R * 0.8, R * 0.3, 0, 0.1, Math.PI - 0.1), 'rgba(150,200,255,0.6)', { stroke: null }); c.restore(); }
  } else { circle(c, x, y, r, cor, { stroke: null }); circle(c, x + r * 0.3, y - r * 0.35, r * 0.35, '#fff', { stroke: null }); }
  if (triste > 0.05) { c.save(); c.translate(x, y - R - 6); c.rotate(-0.45 * triste); line(c, [[-R * 0.9, 0], [R * 0.9, 0]], OUT, 5); c.restore(); }
}

// ---------------------------------------------------------------- CACHORRO
// pose: 'pe' | 'anda' | 'corre' | 'sentado' | 'deitado' | 'pula'
export function cao(c, x, y, t, o = {}) {
  const { s = 1, flip = 1, cor = '#d8964a', barriga = '#f2d2a0', orelhaCor = null, mancha = null, pose = 'pe', vel = 12, rabo = 1, triste = 0, grande = 0, olhar = [0.3, 0], piscar = null,
    lingua = 0, roupa = null, gravata = null, coroa = 0, feliz = 0, latido = 0, alpha = 1, cabRot = 0, orelhaPe = false, fase = 0 } = o;
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s * flip, s);
  const oc = orelhaCor || mix(cor, '#3a2010', 0.35);
  const ph = t * vel + fase, corre = pose === 'corre', anda = pose === 'anda' || corre;
  const bob = anda ? Math.abs(Math.sin(ph)) * (corre ? 12 : 5) : (pose === 'pula' ? 0 : Math.sin(t * 2) * 1.5);
  const ab = Math.sin(t * (16 + rabo * 6)) * 0.7 * rabo;
  // sombra
  c.save(); c.globalAlpha *= 0.25; ellipse(c, 0, 4, pose === 'deitado' ? 130 : 100, 12, '#1a1424', { stroke: null }); c.restore();
  let corpo, cab, pernas, cauda;
  if (pose === 'deitado') {
    corpo = [0, -38, 92, 34, 0]; cab = [104, -50 + Math.sin(t * 1.5) * 2, 0.25 + cabRot]; cauda = [-84, -40];
    pernas = [[[60, -20], [128, -8]], [[30, -18], [104, -6]], [[-60, -20], [-100, -6]]];
  } else if (pose === 'sentado') {
    corpo = [-10, -78, 74, 40, -0.95]; cab = [36, -168, cabRot]; cauda = [-56, -20];
    pernas = [[[28, -90], [34, -6]], [[48, -88], [54, -6]]];
  } else if (pose === 'pula') {
    corpo = [0, -110, 86, 36, -0.25]; cab = [84, -170, -0.2 + cabRot]; cauda = [-80, -90];
    pernas = [[[56, -120], [112, -112]], [[40, -112], [92, -96]], [[-50, -90], [-104, -70]], [[-34, -90], [-84, -60]]];
  } else {
    corpo = [0, -80 - bob, 82, 40, corre ? Math.sin(ph) * 0.06 : 0]; cab = [80, -122 - bob + Math.sin(t * 3) * 2, cabRot + (corre ? -0.15 : 0)]; cauda = [-72, -88 - bob];
    pernas = [[-50, 0], [-30, Math.PI], [40, Math.PI], [60, 0]].map(([lx, o2]) => { const sw = anda ? Math.sin(ph + o2) * (corre ? 30 : 14) : 0, lf = anda ? Math.max(0, Math.cos(ph + o2)) * (corre ? 22 : 8) : 0; return [[lx, -60 - bob], [lx + sw, -8 - lf]]; });
  }
  // rabo
  const [rx, ry] = cauda;
  const rabP = cc => { cc.moveTo(rx, ry); cc.quadraticCurveTo(rx - 40, ry - 40 - ab * 30, rx - 30 + ab * 24, ry - 70); };
  shape(c, rabP, null, { stroke: OUT, lw: 22 }); shape(c, rabP, null, { stroke: cor, lw: 12 });
  // pernas de trás (lado de lá)
  for (const [p0, p1] of pernas.slice(0, Math.ceil(pernas.length / 2))) { limb(c, [p0, p1], 17, mix(cor, '#000', 0.12)); ellipse(c, p1[0] + 5, p1[1] + 2, 13, 7, mix(cor, '#000', 0.12), { lw: 3 }); }
  // corpo
  c.save(); c.translate(corpo[0], corpo[1]); c.rotate(corpo[4]);
  ellipse(c, 0, 0, corpo[2], corpo[3], cor, { lw: 5 });
  ellipse(c, 6, corpo[3] * 0.4, corpo[2] * 0.6, corpo[3] * 0.4, barriga, { stroke: null });
  if (mancha) { c.save(); c.beginPath(); c.ellipse(0, 0, corpo[2] - 3, corpo[3] - 3, 0, 0, TAU); c.clip(); circle(c, -26, -14, 26, mancha, { stroke: null }); circle(c, 34, -22, 16, mancha, { stroke: null }); c.restore(); }
  if (roupa) { c.save(); c.beginPath(); c.ellipse(0, 0, corpo[2] - 2, corpo[3] - 2, 0, 0, TAU); c.clip(); rrect(c, -corpo[2] * 0.55, -corpo[3] - 4, corpo[2] * 1.4, corpo[3] * 2 + 8, 0, roupa, { lw: 4 }); for (let k = 0; k < 4; k++) line(c, [[-corpo[2] * 0.45 + k * 30, -corpo[3]], [-corpo[2] * 0.45 + k * 30, corpo[3]]], mix(roupa, '#fff', 0.35), 6); c.restore(); ellipse(c, 0, 0, corpo[2], corpo[3], null, { lw: 5 }); }
  c.restore();
  for (const [p0, p1] of pernas.slice(Math.ceil(pernas.length / 2))) { limb(c, [p0, p1], 17, cor); ellipse(c, p1[0] + 5, p1[1] + 2, 13, 7, cor, { lw: 3 }); }
  if (pose === 'sentado') ellipse(c, -40, -30, 40, 30, cor, { lw: 5 });
  // cabeça
  c.save(); c.translate(cab[0], cab[1]); c.rotate(cab[2]);
  if (!orelhaPe) shape(c, cc => { cc.moveTo(-16, -30); cc.quadraticCurveTo(-46 - triste * 6, -14, -32, 26 + triste * 10); cc.lineTo(-8, -10); cc.closePath(); }, oc, { lw: 4 });
  else shape(c, cc => { cc.moveTo(-26, -20); cc.lineTo(-14, -66); cc.lineTo(4, -28); cc.closePath(); }, oc, { lw: 4 });
  circle(c, 0, 0, 36, cor, { lw: 5 });
  ellipse(c, 34, 12, 24, 18, barriga, { lw: 4 }); circle(c, 54, 4, 8, OUT, { stroke: null }); circle(c, 56, 2, 2.5, '#fff', { stroke: null });
  const pisc = piscar ?? ((t + fase) % 3.3 < 0.12 ? 1 : 0);
  olhoBicho(c, 12, -8, 7, t, { olhar, piscar: pisc, grande, triste, feliz });
  if (latido > 0) { shape(c, cc => { cc.moveTo(34, 22); cc.lineTo(62, 18 + latido * 6); cc.lineTo(40, 30 + latido * 16); cc.closePath(); }, '#7a2a32', { lw: 4 }); }
  else if (lingua) shape(c, cc => { cc.moveTo(34, 26); cc.quadraticCurveTo(40, 50 + Math.sin(t * 12) * 4, 50, 28); }, '#ff7a86', { lw: 3 });
  else if (triste) shape(c, cc => { cc.moveTo(30, 30); cc.quadraticCurveTo(38, 24, 46, 30); }, null, { lw: 3.5 });
  if (coroa) { c.save(); c.translate(-4, -38); c.rotate(-0.15); poly(c, [[-22, 0], [-26, -26], [-12, -12], [0, -32], [12, -12], [26, -26], [22, 0]], '#f4c430', { lw: 4 }); circle(c, 0, -10, 4, '#e2473a', { stroke: null }); c.restore(); }
  c.restore();
  // gravata / lacinho no pescoço
  if (gravata) { c.save(); c.translate(cab[0] - 8, cab[1] + 34); poly(c, [[-12, -8], [12, -8], [6, 4], [-6, 4]], gravata, { lw: 3 }); poly(c, [[-6, 4], [6, 4], [10, 40], [0, 50], [-10, 40]], gravata, { lw: 3 }); c.restore(); }
  c.restore();
}

// cara do cachorro de frente (close dramático)
export function caoRosto(c, x, y, s, t, { cor = '#d8964a', barriga = '#f2d2a0', grande = 1, triste = 1, olhar = [0, 0], piscar = 0, lagrima = 0, feliz = 0, lingua = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const oc = mix(cor, '#3a2010', 0.35), bal = Math.sin(t * 1.8) * 0.05;
  for (const k of [-1, 1]) { c.save(); c.translate(k * 120, -70); c.rotate(k * (0.25 + triste * 0.2) + bal * k); shape(c, cc => { cc.moveTo(-34, -30); cc.quadraticCurveTo(k * 30, 60, k * 10 + 0, 190); cc.quadraticCurveTo(-k * 40, 180, -k * 50, 60); cc.closePath(); }, oc, { lw: 6 }); c.restore(); }
  circle(c, 0, 0, 180, cor, { lw: 7 });
  ellipse(c, 0, 96, 110, 76, barriga, { lw: 6 });
  shape(c, cc => { cc.moveTo(-34, 56); cc.quadraticCurveTo(0, 38, 34, 56); cc.quadraticCurveTo(30, 86, 0, 90); cc.quadraticCurveTo(-30, 86, -34, 56); cc.closePath(); }, OUT, { lw: 3 });
  circle(c, -12, 56, 7, '#ffffff', { stroke: null, alpha: 0.5 });
  line(c, [[0, 90], [0, 116]], OUT, 5);
  if (feliz || lingua) { shape(c, cc => { cc.moveTo(-40, 116); cc.quadraticCurveTo(0, 150, 40, 116); }, null, { lw: 5 }); if (lingua) shape(c, cc => { cc.moveTo(-18, 126); cc.quadraticCurveTo(0, 190 + Math.sin(t * 10) * 8, 18, 126); }, '#ff7a86', { lw: 4 }); }
  else shape(c, cc => { cc.moveTo(-40, 130); cc.quadraticCurveTo(-20, 110, 0, 116); cc.quadraticCurveTo(20, 110, 40, 130); }, null, { lw: 5 });
  for (const k of [-1, 1]) olhoBicho(c, k * 66, -26, 26, t, { olhar, piscar, grande, triste: 0, feliz, cor: '#2a1608' });
  if (triste) for (const k of [-1, 1]) { c.save(); c.translate(k * 66, -96); c.rotate(k * 0.4 * triste); line(c, [[-30, 0], [30, 0]], OUT, 9); c.restore(); }
  if (lagrima > 0) for (const k of [-1, 1]) { const u = (t * 0.8 + (k > 0 ? 0.5 : 0)) % 1; c.save(); c.globalAlpha *= lagrima * (1 - u); shape(c, cc => { const yy = 20 + u * 140; cc.moveTo(k * 80, yy - 16); cc.quadraticCurveTo(k * 92, yy + 6, k * 80, yy + 10); cc.quadraticCurveTo(k * 68, yy + 6, k * 80, yy - 16); }, '#9ad0ff', { lw: 3 }); c.restore(); }
  c.restore();
}

// ---------------------------------------------------------------- GATO
// pose: 'sentado' | 'anda' | 'pula' | 'deitado'
export function gato(c, x, y, t, o = {}) {
  const { s = 1, flip = 1, cor = '#f0a040', listra = '#c8702a', barriga = '#fbe6c8', pose = 'sentado', vel = 10, olhar = [0.4, 0], piscar = null, feliz = 0, raiva = 0, alpha = 1, fase = 0, rabo = 1, ronrona = 0, grande = 0 } = o;
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s * flip, s);
  const ph = t * vel + fase, anda = pose === 'anda';
  c.save(); c.globalAlpha *= 0.22; ellipse(c, 0, 4, 80, 10, '#1a1424', { stroke: null }); c.restore();
  const rb = Math.sin(t * 2.2 + fase) * 0.4 * rabo;
  let cab;
  if (pose === 'sentado' || pose === 'deitado') {
    const dt = pose === 'deitado';
    // rabo enrolado
    const rp = cc => { cc.moveTo(-40, -14); cc.quadraticCurveTo(-110, -20 + rb * 20, -96 + rb * 30, -100); };
    shape(c, rp, null, { stroke: OUT, lw: 20 }); shape(c, rp, null, { stroke: cor, lw: 11 });
    if (dt) { ellipse(c, 0, -34, 80, 34, cor, { lw: 5 }); cab = [62, -64]; }
    else { shape(c, cc => { cc.moveTo(-50, -4); cc.quadraticCurveTo(-60, -110, 0, -120); cc.quadraticCurveTo(50, -110, 44, -4); cc.closePath(); }, cor, { lw: 5 }); ellipse(c, 8, -50, 24, 44, barriga, { stroke: null }); for (const k of [0, 1, 2]) line(c, [[-44, -60 + k * 22], [-24, -56 + k * 22]], listra, 6); cab = [6, -150]; }
    for (const k of [-1, 1]) ellipse(c, 4 + k * 18 + (dt ? 60 : 0), -6, 15, 9, cor, { lw: 4 });
  } else {
    const bob = anda ? Math.abs(Math.sin(ph)) * 4 : 0, pul = pose === 'pula';
    const rp = cc => { cc.moveTo(-60, -80 - bob); cc.quadraticCurveTo(-110, -110 + rb * 20, -100 + rb * 30, -170); };
    shape(c, rp, null, { stroke: OUT, lw: 20 }); shape(c, rp, null, { stroke: cor, lw: 11 });
    const lg = [[-44, 0], [-26, Math.PI], [36, Math.PI], [52, 0]];
    lg.forEach(([lx, o2], i) => { const sw = anda ? Math.sin(ph + o2) * 14 : pul ? (i < 2 ? -40 : 40) : 0, lf = anda ? Math.max(0, Math.cos(ph + o2)) * 8 : pul ? 20 : 0; limb(c, [[lx, -56 - bob], [lx + sw, -8 - lf]], 14, i % 2 ? cor : mix(cor, '#000', 0.12)); });
    c.save(); c.translate(0, -72 - bob); c.rotate(pul ? -0.2 : 0); ellipse(c, 0, 0, 74, 32, cor, { lw: 5 }); for (const k of [-1, 0, 1]) line(c, [[k * 22 - 6, -30], [k * 22 + 4, -12]], listra, 6); c.restore();
    cab = [74, -110 - bob];
  }
  c.save(); c.translate(cab[0], cab[1]); c.rotate(Math.sin(t * 1.3 + fase) * 0.06);
  for (const k of [-1, 1]) poly(c, [[k * 14, -24], [k * 34, -58], [k * 40, -10]], cor, { lw: 4 });
  for (const k of [-1, 1]) poly(c, [[k * 20, -24], [k * 32, -46], [k * 35, -16]], '#ff9aa8', { stroke: null });
  ellipse(c, 0, 0, 42, 36, cor, { lw: 5 });
  line(c, [[-6, -34], [-4, -20]], listra, 5); line(c, [[6, -34], [4, -20]], listra, 5);
  const pisc = piscar ?? ((t + fase) % 4.1 < 0.12 ? 1 : 0);
  for (const k of [-1, 1]) olhoBicho(c, k * 16, -4, 9, t, { olhar, piscar: pisc, feliz: feliz || ronrona, fenda: 1, iris: '#9ad84a', grande });
  if (raiva) for (const k of [-1, 1]) line(c, [[k * 26, -22], [k * 6, -14]], OUT, 4);
  poly(c, [[-5, 12], [5, 12], [0, 18]], '#ff7a8a', { lw: 2 });
  shape(c, cc => { cc.moveTo(-10, 22); cc.quadraticCurveTo(-5, 27, 0, 20); cc.quadraticCurveTo(5, 27, 10, 22); }, null, { lw: 3 });
  for (const k of [-1, 1]) for (const d of [-4, 4]) line(c, [[k * 20, 16 + d], [k * 54, 12 + d * 2]], OUT, 2);
  c.restore();
  c.restore();
}

export function gatoRosto(c, x, y, s, t, { cor = '#9a9aa8', listra = '#6a6a78', olhar = [0, 0], feliz = 0, grande = 0 } = {}) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [-1, 1]) { poly(c, [[k * 20, -40], [k * 60, -100], [k * 70, -16]], cor, { lw: 5 }); poly(c, [[k * 30, -40], [k * 56, -80], [k * 62, -26]], '#ff9aa8', { stroke: null }); }
  ellipse(c, 0, 0, 74, 62, cor, { lw: 6 });
  for (const k of [-10, 0, 10]) line(c, [[k, -58], [k * 0.6, -36]], listra, 6);
  for (const k of [-1, 1]) olhoBicho(c, k * 28, -6, 15, t, { olhar, piscar: (t % 3.7) < 0.12 ? 1 : 0, feliz, fenda: 1, iris: '#f4c430', grande });
  poly(c, [[-8, 20], [8, 20], [0, 28]], '#ff7a8a', { lw: 3 });
  shape(c, cc => { cc.moveTo(-16, 34); cc.quadraticCurveTo(-8, 42, 0, 30); cc.quadraticCurveTo(8, 42, 16, 34); }, null, { lw: 4 });
  for (const k of [-1, 1]) for (const d of [-6, 6]) line(c, [[k * 34, 26 + d], [k * 90, 18 + d * 2]], OUT, 3);
  c.restore();
}

// ---------------------------------------------------------------- POMBO
// pose: 'pe' | 'anda' | 'voa' | 'sentado'
export function pombo(c, x, y, t, o = {}) {
  const { s = 1, flip = 1, pose = 'pe', vel = 9, triste = 0, gravata = null, olhar = [0.3, 0], alpha = 1, fase = 0, guardanapo = 0, grande = 0, asa = 0 } = o;
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s * flip, s);
  const ph = t * vel + fase, anda = pose === 'anda', voa = pose === 'voa';
  const cabeca = anda ? Math.sin(ph * 2) * 10 : Math.sin(t * 1.5 + fase) * 2;   // a cabeça vai e vem
  if (!voa) { c.save(); c.globalAlpha *= 0.22; ellipse(c, 0, 4, 46, 7, '#1a1424', { stroke: null }); c.restore(); }
  if (!voa && pose !== 'sentado') for (const k of [-1, 1]) { const sw = anda ? Math.sin(ph + (k > 0 ? Math.PI : 0)) * 10 : 0; line(c, [[k * 8, -26], [k * 8 + sw, -2]], '#e86a7a', 5); line(c, [[k * 8 + sw - 8, -2], [k * 8 + sw + 10, -2]], '#e86a7a', 4); }
  // cauda
  poly(c, [[-40, -40], [-78, -30], [-74, -50]], '#6a7080', { lw: 4 });
  // corpo
  ellipse(c, 0, -46, 48, 30, '#9aa2b4', { lw: 5 });
  shape(c, cc => { cc.moveTo(22, -62); cc.quadraticCurveTo(44, -48, 30, -24); cc.quadraticCurveTo(14, -40, 22, -62); }, '#7ab8a8', { stroke: null, alpha: 0.8 });
  shape(c, cc => { cc.moveTo(16, -70); cc.quadraticCurveTo(38, -62, 34, -40); cc.quadraticCurveTo(24, -54, 16, -70); }, '#a87ab8', { stroke: null, alpha: 0.7 });
  if (gravata) { c.save(); c.translate(28, -50); poly(c, [[-8, -6], [8, -6], [4, 3], [-4, 3]], gravata, { lw: 3 }); poly(c, [[-4, 3], [4, 3], [8, 30], [0, 38], [-8, 30]], gravata, { lw: 3 }); c.restore(); }
  if (guardanapo) poly(c, [[14, -64], [44, -64], [30, -24]], '#ffffff', { lw: 3 });
  // asa
  const fl = voa ? Math.sin(t * 24 + fase) : asa;
  c.save(); c.translate(-6, -54); c.rotate(-0.15 - fl * 0.9);
  shape(c, cc => { cc.moveTo(0, 0); cc.quadraticCurveTo(-30, -4 - (voa ? 20 : 0), -56, 10); cc.quadraticCurveTo(-24, 22, 10, 10); cc.closePath(); }, '#8a92a4', { lw: 4 });
  for (const k of [0, 1]) line(c, [[-30 - k * 12, 8], [-18 - k * 12, 14]], '#4a4e5c', 4);
  c.restore();
  // pescoço e cabeça
  c.save(); c.translate(30 + cabeca, -80);
  circle(c, 0, 0, 20, '#8a92a4', { lw: 5 });
  poly(c, [[16, -2], [34, 4], [16, 8]], '#e8a040', { lw: 3 });
  circle(c, 14, 0, 3, '#e8e0c8', { stroke: null });
  const r = 5 * (1 + grande * 0.9);
  circle(c, 4, -4, r + 2, '#f08a30', { lw: 2.5 }); circle(c, 4 + olhar[0] * 2, -4, r * 0.55, '#140c10', { stroke: null }); circle(c, 6, -6, r * 0.25, '#fff', { stroke: null });
  if (triste) { c.save(); c.globalAlpha *= triste; shape(c, cc => { cc.moveTo(-4, -12); cc.lineTo(12, -6); cc.lineTo(12, -12); cc.closePath(); }, '#8a92a4', { stroke: null }); line(c, [[-4, -13], [12, -7]], OUT, 3); c.restore(); }
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- O BICHO (ninguém sabe o que é)
export function bicho(c, x, y, t, o = {}) {
  const { s = 1, flip = 1, anda = 0, alpha = 1, fase = 0, olhar = [0.3, 0], feliz = 0, espia = 0 } = o;
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s * flip, s);
  const ph = t * 10 + fase, bob = anda ? Math.abs(Math.sin(ph)) * 5 : Math.sin(t * 2.4 + fase) * 2;
  c.save(); c.globalAlpha *= 0.22; ellipse(c, 0, 4, 90, 10, '#1a1424', { stroke: null }); c.restore();
  // rabo listrado em zigue-zague
  for (let k = 0; k < 5; k++) circle(c, -84 - k * 16, -56 - Math.sin(t * 4 + k) * 8 - k * 6, 14 - k, k % 2 ? '#f4c430' : '#6a3ab0', { lw: 3 });
  // seis perninhas
  for (let i = 0; i < 6; i++) { const lx = -60 + i * 24, sw = anda ? Math.sin(ph + i * 1.3) * 8 : 0; limb(c, [[lx, -30 - bob], [lx + sw, -4]], 9, '#3a9a9a'); ellipse(c, lx + sw + 3, -2, 8, 4, '#f4c430', { lw: 2 }); }
  // corpo peludo
  shape(c, cc => { const n = 22; for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = (i % 2 ? 1 : 1.1); cc.lineTo(Math.cos(a) * 90 * rr, -62 - bob + Math.sin(a) * 48 * rr); } cc.closePath(); }, '#4ab8b0', { lw: 5 });
  for (let k = 0; k < 4; k++) circle(c, -50 + k * 30, -84 - bob, 9, '#e86a9a', { stroke: null, alpha: 0.85 });
  // focinho comprido e cabeça
  c.save(); c.translate(70, -86 - bob);
  shape(c, cc => { cc.moveTo(10, -10); cc.quadraticCurveTo(70, -10 + Math.sin(t * 3) * 6, 92, 10); cc.quadraticCurveTo(60, 14, 10, 18); cc.closePath(); }, '#7ad8c8', { lw: 4 });
  circle(c, 92, 10, 9, '#e86a9a', { lw: 3 });
  for (const k of [-1, 1]) { line(c, [[0 + k * 10, -26], [k * 20, -62]], OUT, 5); circle(c, k * 20, -66, 10, '#f4c430', { lw: 3 }); }   // anteninhas
  circle(c, 0, -6, 34, '#4ab8b0', { lw: 5 });
  // três olhos
  olhoBicho(c, -6, -14, 10, t, { olhar, piscar: (t + fase) % 2.9 < 0.12 ? 1 : 0, feliz, iris: '#e86a9a' });
  olhoBicho(c, 18, -16, 8, t, { olhar, piscar: (t + fase + 0.6) % 3.4 < 0.12 ? 1 : 0, feliz, iris: '#f4c430' });
  olhoBicho(c, 6, 8, 6, t, { olhar, piscar: (t + fase + 1.1) % 2.3 < 0.12 ? 1 : 0, feliz, iris: '#6a3ab0' });
  c.restore();
  c.restore();
}

// ---------------------------------------------------------------- OBJETOS
export function camaLuxo(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [-1, 1]) { rrect(c, k * 300 - 14, -560, 28, 560, 10, '#c89a3a', { lw: 5 }); circle(c, k * 300, -574, 22, '#f4c430', { lw: 4 }); }
  shape(c, cc => { cc.moveTo(-330, -540); cc.quadraticCurveTo(0, -660, 330, -540); cc.lineTo(330, -500); cc.quadraticCurveTo(0, -600, -330, -500); cc.closePath(); }, '#a83a5a', { lw: 5 });
  for (const k of [-1, 1]) shape(c, cc => { cc.moveTo(k * 300, -520); cc.quadraticCurveTo(k * 250, -300, k * 290, -120); cc.lineTo(k * 320, -120); cc.lineTo(k * 320, -520); cc.closePath(); }, '#c84a6a', { lw: 4 });
  rrect(c, -330, -230, 660, 150, 30, '#f2e6f0', { lw: 6 });
  rrect(c, -330, -150, 660, 100, 16, '#8a5a9a', { lw: 6 });
  for (let k = 0; k < 6; k++) circle(c, -280 + k * 112, -100, 8, '#f4c430', { stroke: null });
  ellipse(c, 170, -250, 110, 46, '#ffffff', { lw: 5 });
  rrect(c, -330, -60, 40, 60, 6, '#c89a3a', { lw: 4 }); rrect(c, 290, -60, 40, 60, 6, '#c89a3a', { lw: 4 });
  c.restore();
}
export function tigelaLuxo(c, x, y, s, t, cheia = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ellipse(c, 0, -6, 130, 22, 'rgba(0,0,0,0.2)', { stroke: null });
  if (cheia) for (let i = 0; i < 16; i++) circle(c, -80 + (i * 37) % 160, -62 - (i % 3) * 12, 16, ['#a86a3a', '#c8844a'][i % 2], { lw: 3 });
  shape(c, cc => { cc.moveTo(-120, -60); cc.lineTo(120, -60); cc.lineTo(90, 0); cc.lineTo(-90, 0); cc.closePath(); }, '#f4c430', { lw: 6 });
  line(c, [[-100, -40], [100, -40]], '#fff3a8', 6);
  poly(c, [[0, -44], [16, -28], [0, -10], [-16, -28]], '#5ad8ff', { lw: 3 });
  for (let k = 0; k < 4; k++) sparkle(c, -110 + k * 74, -90 - Math.abs(Math.sin(t * 3 + k)) * 30, 14 + Math.sin(t * 6 + k) * 6, '#fff8c0', 0.9);
  c.restore();
}
export function mesaJantar(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [-1, 1]) rrect(c, k * 260 - 12, -300, 24, 300, 6, '#7a4a2a', { lw: 4 });
  rrect(c, -330, -330, 660, 40, 8, '#f6f2ea', { lw: 5 });
  shape(c, cc => { cc.moveTo(-330, -290); for (let i = 0; i <= 12; i++) cc.lineTo(-330 + i * 55, -290 + (i % 2 ? 30 : 12)); cc.lineTo(330, -290); cc.closePath(); }, '#f6f2ea', { lw: 4 });
  c.restore();
}
export function velas(c, x, y, t) { for (const k of [-1, 1]) { rrect(c, x + k * 40 - 8, y - 80, 16, 80, 3, '#f6f0d8', { lw: 3 }); shape(c, cc => { const fx = x + k * 40 + Math.sin(t * 9 + k) * 2; cc.moveTo(fx, y - 112); cc.quadraticCurveTo(fx + 10, y - 92, fx, y - 82); cc.quadraticCurveTo(fx - 10, y - 92, fx, y - 112); }, '#ffb830', { lw: 2 }); glow(c, x + k * 40, y - 96, 60, '#ffd080', 0.5); } }
export function pratoChique(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); ellipse(c, 0, 0, 70, 16, '#ffffff', { lw: 4 }); ellipse(c, 0, -2, 46, 10, '#f0ece4', { stroke: null }); for (let i = 0; i < 7; i++) circle(c, -20 + i * 7, -8 - (i % 2) * 3, 5, '#d8b070', { lw: 1.5 }); c.restore(); }

// texto com contorno (nomes, placa): só onde o roteiro pede texto
export function tag(c, x, y, txt, { tam = 64, cor = '#ffffff', fundo = '#e2473a', rot = 0, a = 1, k = 1 } = {}) {
  if (a <= 0.01 || k <= 0.01) return;
  c.save(); c.globalAlpha *= clamp(a); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  c.font = `900 ${tam}px ${FONTE}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(txt).width + tam * 0.9, h = tam * 1.45;
  rrect(c, -w / 2, -h / 2, w, h, h / 2, fundo, { lw: 6 });
  c.fillStyle = cor; c.fillText(txt, 0, 4);
  c.restore();
}
export function placaArca(c, x, y, s, t, a = 1) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 2) * 0.03);
  rrect(c, -300, -230, 600, 230, 20, '#c8945a', { lw: 7 });
  for (let k = 0; k < 4; k++) line(c, [[-290, -180 + k * 50], [290, -180 + k * 50]], 'rgba(90,50,20,0.25)', 3);
  for (const [px, py] of [[-270, -200], [270, -200], [-270, -30], [270, -30]]) circle(c, px, py, 8, '#6a4a2a', { stroke: null });
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 72px ${FONTE}`; c.lineWidth = 10; c.strokeStyle = '#2b1f2a'; c.strokeText('ARCA DE NOÉ', 0, -150); c.fillStyle = '#ffd21f'; c.fillText('ARCA DE NOÉ', 0, -150);
  c.font = `900 56px ${FONTE}`; c.strokeText('VAGAS ABERTAS', 0, -66); c.fillStyle = '#ffffff'; c.fillText('VAGAS ABERTAS', 0, -66);
  c.restore();
}

// moldura de "imaginação": nuvens nas bordas da tela + tom rosado
export function moldSonho(st, t, a) {
  if (a <= 0.01) return; const c = st.c;
  c.save(); c.globalAlpha = 0.18 * a; c.globalCompositeOperation = 'screen'; c.fillStyle = '#ffb8e8'; c.fillRect(0, 0, W, H); c.restore();
  c.save(); c.globalAlpha = a;
  const r = rng(5);
  for (let i = 0; i < 46; i++) { const u = i / 46, per = 2 * (W + H), d = u * per; let x, y; if (d < W) { x = d; y = 0; } else if (d < W + H) { x = W; y = d - W; } else if (d < 2 * W + H) { x = 2 * W + H - d; y = H; } else { x = 0; y = per - d; }
    circle(c, x, y, 90 + r() * 60 + Math.sin(t * 2 + i) * 8, '#ffffff', { stroke: null }); }
  c.restore();
  for (let i = 0; i < 8; i++) { const r2 = rng(i + 30); sparkle(c, r2() * W, r2() * H, 10 + Math.sin(t * 5 + i) * 6, '#ffffff', 0.7 * a); }
}

// raios divinos vindos do céu (a "missão")
export function luzDivina(st, x, a, t) {
  if (a <= 0.01) return; const c = st.c;
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,240,180,0.95)'); g.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = g; c.beginPath(); c.moveTo(x - 120, 0); c.lineTo(x + 120, 0); c.lineTo(x + 360, H); c.lineTo(x - 360, H); c.closePath(); c.fill();
  for (let i = 0; i < 10; i++) { const r = rng(i + 3), u = (t * 0.3 + r()) % 1; sparkle(c, x - 250 + r() * 500, H * (1 - u), 12 + r() * 10, '#fffbe0', (1 - u)); }
  c.restore();
}

// fachada de casa simples (exterior) — 'janelas' recebe função (c, i, cx, cy, w, h) para desenhar quem está dentro
export const FC = { chao: 1720, porta: [540, 1720], janelas: [[250, 1180], [830, 1180], [250, 620], [830, 620]], telhado: 300 };
export function fachadaCasa(st, t, { janelas = null, porta = 0, dentroPorta = null, telhado = null, extraFrente = null, ceu = 'dia', mansao = 0 } = {}) {
  st.camada(0.15, c => { vgrad(c, -2000, -1600, 5000, 4000, [[0, '#4aa0e8'], [0.7, '#bfe4fa'], [1, '#f6e8c8']]); for (let i = 0; i < 4; i++) cloud(c, -400 + i * 600 + (t * 10 % 600), 200 + (i % 2) * 150, 1.3, '#ffffff', { seed: i + 2 }); });
  st.mundo(c => {
    vgrad(c, -3000, FC.chao, 7000, 3000, [[0, '#7ac85a'], [1, '#4a983a']]);
    rrect(c, -3000, FC.chao + 120, 7000, 60, 0, '#d8d0c0', { stroke: null });
    const L = mansao ? -900 : 60, R = mansao ? 1980 : 1020;
    // paredes
    rrect(c, L, FC.telhado + 60, R - L, FC.chao - FC.telhado - 60, 0, mansao ? '#f2e6d0' : '#f0d8a8', { lw: 7 });
    for (let y = FC.telhado + 120; y < FC.chao; y += 70) line(c, [[L + 4, y], [R - 4, y]], 'rgba(120,70,30,0.07)', 3);
    // telhado
    poly(c, [[L - 80, FC.telhado + 80], [(L + R) / 2, FC.telhado - (mansao ? 300 : 220)], [R + 80, FC.telhado + 80]], '#c8483a', { lw: 7 });
    for (let k = 1; k < 6; k++) line(c, [[L - 80 + k * 30, FC.telhado + 80 - k * 2], [(L + R) / 2, FC.telhado - (mansao ? 300 : 220) + 40]], 'rgba(0,0,0,0.08)', 4);
    rrect(c, R - 260, FC.telhado - 200, 90, 200, 4, '#a8483a', { lw: 6 });
    telhado?.(c);
    // janelas
    const js = mansao ? (() => { const out = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) out.push([L + 200 + i * ((R - L - 400) / 5), FC.telhado + 300 + j * 420]); return out; })() : FC.janelas;
    js.forEach(([cx, cy], i) => {
      const w = mansao ? 240 : 300, h = mansao ? 260 : 320;
      if (mansao && Math.abs(cx - (L + R) / 2) < 200 && cy > FC.chao - 600) return;
      rrect(c, cx - w / 2 - 20, cy - h / 2 - 20, w + 40, h + 40, 6, '#ffffff', { lw: 6 });
      c.save(); c.beginPath(); c.rect(cx - w / 2, cy - h / 2, w, h); c.clip();
      vgrad(c, cx - w / 2, cy - h / 2, w, h, [[0, '#5a4a40'], [1, '#3a2c26']]); glow(c, cx, cy - 20, 260, '#ffd890', 0.35);
      janelas?.(c, i, cx, cy, w, h);
      c.restore();
      rrect(c, cx - w / 2, cy - h / 2, w, h, 2, null, { stroke: OUT, lw: 7 }); line(c, [[cx, cy - h / 2], [cx, cy + h / 2]], '#ffffff', 10);
      rrect(c, cx - w / 2 - 40, cy + h / 2 + 18, w + 80, 22, 4, '#e8e0d0', { lw: 5 });
    });
    // porta
    const [px] = FC.porta, pw = 300, ph = 520, py = FC.chao - ph;
    rrect(c, px - pw / 2 - 20, py - 20, pw + 40, ph + 20, 6, '#ffffff', { lw: 6 });
    c.save(); c.beginPath(); c.rect(px - pw / 2, py, pw, ph); c.clip(); vgrad(c, px - pw / 2, py, pw, ph, [[0, '#6a5040'], [1, '#3a2a22']]); glow(c, px, py + 160, 300, '#ffd890', 0.4); dentroPorta?.(c); c.restore();
    const ab = clamp(porta); rrect(c, px - pw / 2, py, pw * (1 - ab * 0.85), ph, 2, '#4a7ad0', { lw: 6 }); if (ab < 0.5) circle(c, px + pw / 2 - 40, py + 280, 12, '#f4c430', { lw: 3 });
    rrect(c, px - pw / 2 - 60, FC.chao, pw + 120, 30, 4, '#c8c0b0', { lw: 5 });
    for (const bx of [L + 60, R - 60]) for (let i = 0; i < 3; i++) circle(c, bx + (i - 1) * 60, FC.chao - 50, 60, ['#3a8a42', '#4aa04a'][i % 2], { lw: 5 });
    extraFrente?.(c);
  });
}
