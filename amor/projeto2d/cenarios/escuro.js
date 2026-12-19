// Cenários verticais de "Por que corremos quando apagamos a luz?"
import { TAU, lerp, clamp, mix, rng, sstep } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud } from '../motor/desenho.js';
import { camadaDesf } from './calcada.js';

export const W = 1080, H = 1920, CHAO = 1700;
const NOITE = '#0c1226';
export function telaDe(st, x, y) { const k = st.cam; return [W / 2 + (x - k.x) * k.zoom + k.shk[0] * 12, H / 2 + (y - k.y) * k.zoom + k.shk[1] * 12]; }
export function texto(c, s, x, y, { size = 40, cor = '#fff', peso = 900, alinhar = 'center', contorno = null, lw = 6, rot = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.font = `${peso} ${size}px Inter, sans-serif`; c.textAlign = alinhar; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (contorno) { c.lineWidth = lw; c.strokeStyle = contorno; c.strokeText(s, 0, 0); } c.fillStyle = cor; c.fillText(s, 0, 0); c.restore();
}

// ================= CORREDOR DA CASA =================
export const COR = { inter: 520, porta: [-900, 1500, 3900], quadros: [-300, 900, 2100, 3300, 4500], lampadas: [-500, 700, 1900, 3100, 4300], fim: 5200 };
function quadroParede(c, x, y, w, h, tipo, esc, torto = 0) {
  c.save(); c.translate(x, y); c.rotate(torto);
  rrect(c, -w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 4, mix('#8a5a2a', NOITE, esc * 0.85), { lw: 5 });
  const a = mix(['#8ac8e8', '#f4c48a', '#a8d89a'][tipo % 3], NOITE, esc * 0.9), b = mix(['#4a8a5a', '#e2703a', '#e86a8a'][tipo % 3], NOITE, esc * 0.9);
  rrect(c, -w / 2, -h / 2, w, h, 2, a, { lw: 3 });
  if (tipo % 3 === 0) poly(c, [[-w / 2, h / 2], [-w * 0.1, -h * 0.15], [w * 0.15, h * 0.12], [w * 0.32, -h * 0.05], [w / 2, h / 2]], b, { lw: 3 });
  else if (tipo % 3 === 1) { circle(c, 0, h * 0.05, w * 0.2, b, { lw: 3 }); line(c, [[-w / 2, h * 0.3], [w / 2, h * 0.3]], mix('#7a4a2a', NOITE, esc), 5); }
  else { for (let k = 0; k < 5; k++) circle(c, Math.cos(k / 5 * TAU) * w * 0.12, Math.sin(k / 5 * TAU) * w * 0.12, w * 0.1, b, { lw: 3 }); circle(c, 0, 0, w * 0.08, mix('#f4d03a', NOITE, esc), { lw: 3 }); }
  c.restore();
}
export function portaCasa(c, x, y, esc, { abre = 0, luz = 0 } = {}) {
  rrect(c, x - 170, y - 800, 340, 800, 6, mix('#f2ece0', NOITE, esc * 0.85), { lw: 6 });
  if (abre > 0.01) { rrect(c, x - 150, y - 780, 300, 780, 2, luz > 0 ? mix('#2a2030', '#ffe0a0', luz * 0.4) : '#06070c', { stroke: null }); c.save(); c.translate(x - 150, y); c.scale(1 - abre * 0.85, 1); rrect(c, 0, -780, 300, 780, 4, mix('#c89a62', NOITE, esc * 0.85), { lw: 5 }); c.restore(); return; }
  rrect(c, x - 150, y - 780, 300, 780, 4, mix('#c89a62', NOITE, esc * 0.85), { lw: 5 });
  for (const yy of [-700, -380]) rrect(c, x - 110, y + yy, 220, yy === -700 ? 260 : 300, 6, null, { stroke: mix('#9a6a3a', NOITE, esc * 0.85), lw: 5 });
  circle(c, x + 110, y - 400, 14, mix('#e8c040', NOITE, esc * 0.8), { lw: 4 });
}
export function interruptor(c, x, y, ligado, s = 1, esc = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  rrect(c, -46, -70, 92, 140, 14, mix('#f8f6f0', '#3a4058', esc * 0.7), { lw: 5 });
  rrect(c, -20, -42, 40, 84, 8, mix('#e4e0d6', '#2a3048', esc * 0.7), { lw: 4 });
  rrect(c, -16, ligado ? -40 : -4, 32, 40, 6, mix('#ffffff', '#4a5070', esc * 0.6), { lw: 4 });
  c.restore();
}
export function corredorFundo(c, t, { esc = 0, terror = 0, torto = 0 } = {}) {
  const p0 = mix(mix('#ecdcbc', '#8a2a3a', terror * 0.5), NOITE, esc * 0.88), p1 = mix(mix('#e0cca8', '#5a1a2a', terror * 0.5), NOITE, esc * 0.9);
  vgrad(c, -2400, -800, 8400, CHAO + 800, [[0, p0], [1, p1]]);
  // papel de parede listrado
  c.save(); c.globalAlpha = 0.16; for (let x = -2400; x < 6000; x += 90) rrect(c, x, -800, 36, 2050, 0, mix('#b89a6a', '#000', esc), { stroke: null }); c.restore();
  // lambri
  rrect(c, -2400, 1250, 8400, CHAO - 1250, 0, mix('#d8c4a0', NOITE, esc * 0.9), { lw: 5 }); rrect(c, -2400, 1238, 8400, 26, 0, mix('#a87a4a', NOITE, esc * 0.85), { lw: 4 });
  for (let x = -2400; x < 6000; x += 260) rrect(c, x + 30, 1300, 200, 340, 8, null, { stroke: mix('#b8a07a', NOITE, esc * 0.85), lw: 4 });
  rrect(c, -2400, CHAO - 60, 8400, 60, 0, mix('#7a5a3a', NOITE, esc * 0.7), { lw: 4 });
  // teto e lâmpadas
  rrect(c, -2400, -800, 8400, 360, 0, mix('#f6eee0', NOITE, esc * 0.9), { lw: 5 });
  COR.lampadas.forEach(x => { rrect(c, x - 6, -440, 12, 80, 3, '#3a3a44', { stroke: null }); ellipse(c, x, -340, 90, 40, mix('#fff6d8', '#3a4058', esc), { lw: 5 }); });
  COR.quadros.forEach((x, i) => quadroParede(c, x, 640, 300, i % 2 ? 380 : 260, i, esc, (i % 2 ? 1 : -1) * (0.04 + torto * 0.25)));
  COR.porta.forEach(x => portaCasa(c, x, CHAO, esc));
  // janela no fim (luar)
  rrect(c, COR.fim - 220, 300, 440, 620, 10, mix('#f2ece0', NOITE, esc * 0.85), { lw: 6 });
  vgrad(c, COR.fim - 200, 320, 400, 580, [[0, mix('#8ac8f0', '#16224a', esc)], [1, mix('#d8eefa', '#2a3a6a', esc)]]);
  circle(c, COR.fim + 60, 440, 46, mix('#ffffff', '#e8ecff', esc), { stroke: null }); line(c, [[COR.fim, 320], [COR.fim, 900]], mix('#f2ece0', NOITE, esc * 0.85), 10); line(c, [[COR.fim - 200, 610], [COR.fim + 200, 610]], mix('#f2ece0', NOITE, esc * 0.85), 10);
  interruptor(c, COR.inter, 1080, esc < 0.5, 1, esc);
}
export function chaoMadeira(c, t, { esc = 0 } = {}) {
  vgrad(c, -2400, CHAO, 8400, 1100, [[0, mix('#b07a4a', NOITE, esc * 0.85)], [1, mix('#7a4a2a', NOITE, esc * 0.9)]]);
  for (let k = 0; k < 7; k++) { const y = CHAO + Math.pow(k / 7, 1.5) * 900; line(c, [[-2400, y], [6000, y]], `rgba(0,0,0,${0.12 + esc * 0.1})`, 3); }
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 1 - esc; COR.lampadas.forEach(x => { c.save(); c.translate(x, CHAO + 90); c.scale(1, 0.22); glow(c, 0, 0, 420, '#ffe2a8', 0.45); c.restore(); }); c.restore();
}
export function luzesCorredor(c, t, k) {   // cones das lâmpadas (k = 0 apagado .. 1 aceso)
  if (k <= 0.01) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = k;
  COR.lampadas.forEach(x => { const g = c.createLinearGradient(0, -340, 0, CHAO); g.addColorStop(0, 'rgba(255,230,170,0.35)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 70, -330); c.lineTo(x + 70, -330); c.lineTo(x + 420, CHAO); c.lineTo(x - 420, CHAO); c.closePath(); c.fill(); glow(c, x, -340, 160, '#fff2c8', 0.8); });
  c.restore();
}
export function luarCorredor(c, t, k) {    // feixe azul do luar vindo da janela do fim
  if (k <= 0.01) return; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = k;
  const g = c.createLinearGradient(COR.fim, 0, COR.fim - 2600, 0); g.addColorStop(0, 'rgba(120,160,255,0.35)'); g.addColorStop(1, 'rgba(120,160,255,0)'); c.fillStyle = g;
  c.beginPath(); c.moveTo(COR.fim - 200, 320); c.lineTo(COR.fim - 200, 900); c.lineTo(COR.fim - 2600, CHAO + 300); c.lineTo(COR.fim - 2600, CHAO - 200); c.closePath(); c.fill();
  glow(c, COR.fim, 600, 400, '#9ab8ff', 0.5); c.restore();
}
export function corredor(st, t, { esc = 0, terror = 0, torto = 0, desf = 1, extraFundo = null, extra = null, luzes = null } = {}) {
  camadaDesf(st, 0.9, 5 * desf, c => { corredorFundo(c, t, { esc, terror, torto }); extraFundo?.(c); });
  st.mundo(c => { chaoMadeira(c, t, { esc }); luzesCorredor(c, t, luzes ?? (1 - esc)); luarCorredor(c, t, esc * 0.9); extra?.(c); });
}

// ================= corrida turbo =================
// pernas em "roda" (borrão de desenho animado) + poeira, desenhado em coordenadas de mundo
export function rodaPernas(c, P, t, k = 1) {
  if (k <= 0.01) return;
  const [x, y] = [P.x, P.y - 70 * P.s], r = 95 * P.s;
  c.save(); c.globalAlpha = 0.85 * k;
  for (let i = 0; i < 5; i++) { const a = t * 40 + i * TAU / 5; c.save(); c.translate(x, y); c.rotate(a); ellipse(c, 0, r * 0.5, 20 * P.s, r * 0.55, '#fbf7ef', { stroke: null }); ellipse(c, 0, r, 26 * P.s, 16 * P.s, '#f4f2ec', { stroke: null }); c.restore(); }
  c.globalAlpha = 0.7 * k; c.strokeStyle = '#2a2a34'; c.lineWidth = 6 * P.s; for (let i = 0; i < 3; i++) { const a0 = t * 30 + i * 2.1; c.beginPath(); c.arc(x, y, r * (0.7 + i * 0.15), a0, a0 + 1.4); c.stroke(); }
  c.restore();
}
export function poeira(c, x, y, t, k = 1, dir = -1, s = 1) {
  if (k <= 0.01) return; for (let i = 0; i < 6; i++) { const u = (t * 3 + i / 6) % 1; c.save(); c.globalAlpha = k * (1 - u) * 0.75; cloud(c, x + dir * u * 380 * s, y - u * 60 * s - (i % 2) * 20, (0.25 + u * 0.4) * s, '#e8e0d4', { stroke: null, seed: i + 3 }); c.restore(); }
}
export function linhasVelocidade(c, x0, x1, y0, y1, t, k = 1, cor = 'rgba(255,255,255,0.7)') {
  if (k <= 0.01) return; const r = rng(Math.floor(t * 20)); c.save(); c.globalAlpha = k; for (let i = 0; i < 18; i++) { const y = y0 + r() * (y1 - y0), x = x0 + r() * (x1 - x0), l = 200 + r() * 500; line(c, [[x, y], [x + l, y]], cor, 4 + r() * 6); } c.restore();
}
// pista de atletismo no chão do corredor (100 metros rasos)
export function pista(c, t, x0, x1, k = 1) {
  if (k <= 0.01) return; c.save(); c.globalAlpha = k;
  vgrad(c, x0, CHAO, x1 - x0, 260, [[0, '#d0543a'], [1, '#a83a2a']]);
  for (let i = 0; i <= 3; i++) { const y = CHAO + Math.pow(i / 3, 1.4) * 260; line(c, [[x0, y], [x1, y]], '#ffffff', 6); }
  line(c, [[x0 + 200, CHAO], [x0 + 160, CHAO + 260]], '#ffffff', 14);   // largada
  c.restore();
}
export function faixaChegada(c, x, t, k = 1, rompe = 0) {
  if (k <= 0.01) return; c.save(); c.globalAlpha = k;
  for (const s of [-1, 1]) rrect(c, x + s * 10 - 10, CHAO - 900 + (s < 0 ? 0 : 400), 20, 900, 4, '#e8e8ee', { lw: 4 });
  if (rompe < 0.05) { line(c, [[x, CHAO - 900 + 80], [x, CHAO - 120]], '#ffffff', 0.01); shape(c, cc => { cc.moveTo(x - 6, CHAO - 600); cc.quadraticCurveTo(x - 20, CHAO - 450, x - 6, CHAO - 300); }, null, { stroke: '#f2f2f2', lw: 12 }); }
  else for (const s of [-1, 1]) shape(c, cc => { cc.moveTo(x, CHAO - 600 + (s > 0 ? 300 : 0)); cc.quadraticCurveTo(x + 80 * rompe, CHAO - 460, x + 160 * rompe * s, CHAO - 380 + s * 40); }, null, { stroke: '#f2f2f2', lw: 12 });
  c.restore();
}
export function tiroLargada(c, x, y, t, k) {   // fumacinha do tiro de largada + revólver de brinquedo
  if (k <= 0.01) return; c.save(); c.globalAlpha = clamp(k * 2);
  rrect(c, x - 30, y - 10, 90, 34, 8, '#3a3a44', { lw: 4 }); rrect(c, x - 30, y + 16, 30, 60, 8, '#5a3a2a', { lw: 4 });
  const u = clamp(k); for (let i = 0; i < 5; i++) { c.globalAlpha = (1 - u) * 0.9; cloud(c, x + 90 + u * 120 + i * 30, y - u * 80 - i * 14, 0.3 + u * 0.4, '#f6f2ea', { seed: i + 1, stroke: '#2a2a34' }); }
  c.restore();
}

// ================= cadeira com roupas e a sombra-monstro =================
export function cadeiraRoupas(c, x, y, s = 1, esc = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const m = mix('#8a5a30', NOITE, esc * 0.8);
  rrect(c, -110, -620, 26, 620, 6, m, { lw: 5 }); rrect(c, 84, -620, 26, 620, 6, m, { lw: 5 }); rrect(c, -120, -640, 240, 40, 10, m, { lw: 5 }); rrect(c, -130, -300, 260, 36, 8, mix('#a87040', NOITE, esc * 0.8), { lw: 5 }); rrect(c, 84, -280, 22, 280, 4, m, { lw: 4 });
  // moletom jogado no encosto + calça pendurada + boné no topo
  shape(c, cc => { cc.moveTo(-140, -640); cc.quadraticCurveTo(0, -700, 140, -640); cc.lineTo(170, -380); cc.lineTo(110, -360); cc.lineTo(90, -520); cc.lineTo(-90, -520); cc.lineTo(-110, -360); cc.lineTo(-170, -380); cc.closePath(); }, mix('#3a6ab0', NOITE, esc * 0.8), { lw: 5 });
  shape(c, cc => { cc.moveTo(-60, -300); cc.lineTo(60, -300); cc.lineTo(80, -60); cc.lineTo(20, -60); cc.lineTo(0, -230); cc.lineTo(-20, -60); cc.lineTo(-80, -60); cc.closePath(); }, mix('#4a4a58', NOITE, esc * 0.8), { lw: 5 });
  shape(c, cc => { cc.arc(0, -700, 70, Math.PI, TAU); cc.lineTo(110, -690); cc.lineTo(-70, -690); cc.closePath(); }, mix('#e2473a', NOITE, esc * 0.8), { lw: 5 });
  c.restore();
}
// sombra gigante na parede: monstro (k=1) que vira a sombra da cadeira (k=0)
export function sombraMonstro(c, x, y, s, t, k = 1, olhos = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(4,4,10,0.92)';
  if (k > 0.01) {
    c.save(); c.globalAlpha = k; const resp = Math.sin(t * 3) * 10;
    c.beginPath(); c.moveTo(-300, 0); c.quadraticCurveTo(-360, -420, -250, -650 - resp);
    c.lineTo(-330, -900); c.lineTo(-200, -760); c.quadraticCurveTo(0, -860 - resp, 200, -760); c.lineTo(330, -900); c.lineTo(250, -650 - resp);
    c.quadraticCurveTo(360, -420, 300, 0); c.closePath(); c.fill();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 260, -500); c.quadraticCurveTo(sd * 520, -420 + Math.sin(t * 4 + sd) * 30, sd * 560, -200); for (let i = 0; i < 4; i++) { c.lineTo(sd * (600 + i * 10), -160 + i * 30); c.lineTo(sd * (540 - i * 10), -170 + i * 34); } c.quadraticCurveTo(sd * 420, -260, sd * 250, -380); c.closePath(); c.fill(); }
    if (olhos > 0) for (const sd of [-1, 1]) { c.save(); c.globalAlpha = k * olhos; ellipse(c, sd * 90, -600, 34, 18, '#ff3030', { stroke: null }, sd * 0.3); glow(c, sd * 90, -600, 90, '#ff2020', 0.7); c.restore(); }
    c.beginPath(); for (let i = 0; i < 9; i++) { c.lineTo(-160 + i * 40, -470 + (i % 2) * 40); } c.lineTo(160, -430); c.strokeStyle = 'rgba(255,240,240,0.6)'; c.lineWidth = 6; c.stroke();
    c.restore();
  }
  if (k < 0.99) { c.save(); c.globalAlpha = 1 - k; c.scale(1.6, 1.6); c.fillStyle = 'rgba(4,4,10,0.85)';
    c.fillRect(-110, -620, 26, 620); c.fillRect(84, -620, 26, 620); c.fillRect(-130, -300, 260, 36);
    c.beginPath(); c.moveTo(-140, -640); c.quadraticCurveTo(0, -700, 140, -640); c.lineTo(170, -380); c.lineTo(110, -360); c.lineTo(90, -520); c.lineTo(-90, -520); c.lineTo(-110, -360); c.lineTo(-170, -380); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, -700, 70, Math.PI, TAU); c.lineTo(110, -690); c.lineTo(-70, -690); c.closePath(); c.fill(); c.restore(); }
  c.restore();
}

// ================= CENTRAL DE CONTROLE DO CÉREBRO =================
export const SALA = { mesa: 1380, chao: 1640 };
export function salaCerebro(st, t, { alarme = 0, apagado = 0, telas = [null, null, null], central = null } = {}) {
  st.mundo(c => {
    const piscaA = alarme * (0.5 + 0.5 * Math.sin(t * 10));
    vgrad(c, -1200, -400, 3600, 2100, [[0, mix(mix('#f2a8c0', '#c03050', piscaA), '#1a0a14', apagado * 0.8)], [1, mix(mix('#e890b0', '#902040', alarme * 0.6), '#12060e', apagado * 0.8)]]);
    c.save(); c.globalAlpha = 0.18; c.strokeStyle = '#a04a70'; c.lineWidth = 10; for (let k = 0; k < 9; k++) { c.beginPath(); for (let x = -200; x < 1300; x += 40) c.lineTo(x, 180 + k * 130 + Math.sin(x * 0.02 + k) * 30); c.stroke(); } c.restore();
    const M = [[200, 520], [540, 470], [880, 520]];
    M.forEach(([x, y], i) => { rrect(c, x - 150, y - 110, 300, 220, 14, '#2a2a3a', { lw: 6 }); rrect(c, x - 134, y - 94, 268, 188, 6, apagado > 0.5 ? '#05070c' : '#1a3a5a', { stroke: null }); c.save(); c.beginPath(); c.rect(x - 134, y - 94, 268, 188); c.clip(); c.translate(x, y); if (telas[i]) telas[i](c); else if (apagado < 0.5) { c.globalAlpha = 0.25; for (let k = 0; k < 6; k++) line(c, [[-120, -80 + k * 30 + ((t * 40) % 30)], [120, -80 + k * 30 + ((t * 40) % 30)]], '#8ad0ff', 3); } c.restore(); line(c, [[x, y + 110], [x, y + 180]], '#2a2a3a', 10); });
    rrect(c, 230, 760, 620, 380, 18, '#2a2a3a', { lw: 6 }); rrect(c, 250, 780, 580, 340, 8, '#0f2a44', { stroke: null });
    c.save(); c.beginPath(); c.rect(250, 780, 580, 340); c.clip(); c.translate(540, 950); if (central) central(c); else { c.globalAlpha = 0.35; for (let k = 0; k < 12; k++) { const h = 40 + 80 * Math.abs(Math.sin(t * 2 + k)); rrect(c, -270 + k * 46, 150 - h, 30, h, 4, '#35c0a0', { stroke: null }); } } c.restore();
    for (const x of [80, 1000]) { rrect(c, x - 40, 120, 80, 50, 10, '#3a3a48', { lw: 5 }); const on = alarme > 0 && Math.sin(t * 12) > 0; circle(c, x, 110, 36, on ? '#ff3030' : '#8a3030', { lw: 5 }); if (on) glow(c, x, 110, 300, '#ff3030', 0.7 * alarme); }
    vgrad(c, -1200, SALA.chao, 3600, 600, [[0, '#7a5a8a'], [1, '#5a3a6a']]);
  });
}
export function mesaControle(c, t) {
  shape(c, cc => { cc.moveTo(-200, SALA.mesa); cc.lineTo(1280, SALA.mesa); cc.lineTo(1320, SALA.mesa + 230); cc.lineTo(-240, SALA.mesa + 230); cc.closePath(); }, '#4a4a60', { lw: 6 });
  rrect(c, -220, SALA.mesa - 20, 1520, 30, 8, '#6a6a80', { lw: 5 });
  for (let k = 0; k < 14; k++) circle(c, 40 + k * 72, SALA.mesa + 60 + (k % 2) * 40, 14, ['#35c068', '#f4c430', '#2f7fe0', '#e2473a'][k % 4], { lw: 3 });
}
export function botaoAlerta(c, x, y, aperta = 0, t = 0) {
  const cor = '#e2302a';
  rrect(c, x - 150, y - 40, 300, 80, 16, '#3a3a48', { lw: 6 });
  ellipse(c, x, y - 40 + aperta * 22, 120, 34, mix(cor, '#000000', 0.25), { lw: 5 }); rrect(c, x - 120, y - 90 + aperta * 22, 240, 50, 10, cor, { stroke: null }); ellipse(c, x, y - 90 + aperta * 22, 120, 34, mix(cor, '#ffffff', 0.15), { lw: 5 });
  if (aperta > 0.5) glow(c, x, y - 70, 260, cor, 0.6);
  line(c, [[x, y - 130], [x, y - 170]], '#3a3a48', 8); rrect(c, x - 170, y - 246, 340, 84, 12, '#f6f2ea', { lw: 5 });
  texto(c, 'ALERTA!', x, y - 202, { size: 54, cor: '#c8202a' });
}
// olhos brilhando no escuro (predadores imaginários)
export function olhosEscuro(c, pts, t, k = 1, cor = '#ffe040') {
  if (k <= 0.01) return;
  pts.forEach(([x, y, s, f], i) => { const pis = ((t + i * 0.7) % (3 + i % 2)) < 0.15 ? 0.1 : 1; c.save(); c.globalAlpha = k; for (const sd of [-1, 1]) { ellipse(c, x + sd * 26 * s, y, 15 * s, 10 * s * pis, f || cor, { stroke: null }, sd * 0.25); ellipse(c, x + sd * 26 * s, y, 4 * s, 9 * s * pis, '#1a0a00', { stroke: null }); glow(c, x + sd * 26 * s, y, 60 * s, f || cor, 0.55); } c.restore(); });
}

// ================= NOITE PRÉ-HISTÓRICA =================
export function arbusto(c, x, y, s, cor = '#1e3a2a') { cloud(c, x, y, s, cor, { stroke: '#0a140e', seed: Math.floor(x) % 7 + 1 }); cloud(c, x + 120 * s, y + 20 * s, s * 0.8, mix(cor, '#000', 0.2), { stroke: '#0a140e', seed: 3 }); }
export function noitePre(st, t, { olhos = 0, desf = 1, extra = null, extraFundo = null } = {}) {
  st.camada(0.08, c => { vgrad(c, -2000, -1600, 5000, 3600, [[0, '#050818'], [0.6, '#16224a'], [1, '#2a3a6a']]); const r = rng(7); for (let i = 0; i < 120; i++) circle(c, -1500 + r() * 4000, -1400 + r() * 2400, 1.5 + r() * 2.5, `rgba(255,255,255,${0.4 + r() * 0.5})`, { stroke: null }); circle(c, 760, 200, 90, '#f2f0e0', { stroke: null }); glow(c, 760, 200, 400, '#c8d8ff', 0.5); });
  camadaDesf(st, 0.5, 4 * desf, c => { for (let i = 0; i < 9; i++) { const x = -1800 + i * 600; poly(c, [[x - 500, 1500], [x - 60, 700 + (i % 3) * 120], [x + 400, 1500]], '#121a30', { lw: 4 }); } for (let i = 0; i < 12; i++) { const x = -1800 + i * 420; rrect(c, x - 14, 900, 28, 700, 6, '#0e1420', { stroke: null }); cloud(c, x, 860, 1.4, '#0e1a1a', { stroke: null, seed: i + 2 }); } extraFundo?.(c); });
  st.mundo(c => {
    vgrad(c, -2400, CHAO - 40, 6000, 1200, [[0, '#2a2a2a'], [1, '#141414']]);
    for (let i = 0; i < 16; i++) { const r = rng(i + 30); ellipse(c, -2000 + i * 340, CHAO + 60 + r() * 200, 60 + r() * 60, 18 + r() * 12, '#3a3a3e', { lw: 3 }); }
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.4; glow(c, 760, CHAO, 900, '#7a9ad8', 0.25); c.restore();
    for (let i = 0; i < 8; i++) arbusto(c, -1600 + i * 620, CHAO - 120, 1.6);
    olhosEscuro(c, [[-1200, CHAO - 260, 1.2], [-340, CHAO - 300, 1.4], [520, CHAO - 240, 1.0], [1300, CHAO - 280, 1.3], [2100, CHAO - 250, 1.2]], t, olhos);
    extra?.(c);
  });
}
export function lanca(c, s = 1) { c.save(); c.scale(s, s); c.rotate(-0.35); rrect(c, -6, -260, 12, 340, 4, '#7a5a3a', { lw: 3 }); poly(c, [[-18, -250], [0, -320], [18, -250]], '#8a8a90', { lw: 3 }); c.restore(); }

// ================= QUARTO =================
export const QUARTO = { porta: 160, cama: 640, cadeira: 1020, chao: 1700 };
export function cama(c, x, y, esc = 0) {
  rrect(c, x - 340, y - 520, 40, 520, 10, mix('#6a4a8a', NOITE, esc * 0.8), { lw: 6 }); rrect(c, x + 300, y - 360, 40, 360, 10, mix('#6a4a8a', NOITE, esc * 0.8), { lw: 6 });
  rrect(c, x - 320, y - 260, 640, 110, 18, mix('#e8e4f6', NOITE, esc * 0.7), { lw: 6 }); rrect(c, x - 320, y - 160, 640, 80, 8, mix('#5a3a7a', NOITE, esc * 0.8), { lw: 6 });
  ellipse(c, x - 220, y - 290, 90, 40, mix('#f6f4fc', NOITE, esc * 0.6), { lw: 5 });
}
export function mochila(c, x, y, s = 1, esc = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  shape(c, cc => { cc.arc(0, -30, 40, Math.PI, TAU); }, null, { stroke: mix('#2a2a34', NOITE, esc * 0.5), lw: 10 });
  rrect(c, -90, -10, 180, 230, 40, mix('#2f8a6a', NOITE, esc * 0.8), { lw: 6 }); rrect(c, -60, 100, 120, 90, 20, mix('#3aa880', NOITE, esc * 0.8), { lw: 5 }); line(c, [[-50, 40], [50, 40]], '#1a1a20', 5);
  c.restore();
}
export function sombraMochila(c, x, y, s, t, k = 1) {   // k=1 monstro, k=0 mochila
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(4,4,12,0.9)';
  if (k > 0.01) { c.save(); c.globalAlpha = k; const b = Math.sin(t * 2.5) * 8;
    c.beginPath(); c.moveTo(-200, 300); c.quadraticCurveTo(-260, -40, -150, -200 - b); c.lineTo(-210, -380); c.lineTo(-80, -260); c.quadraticCurveTo(0, -300 - b, 80, -260); c.lineTo(210, -380); c.lineTo(150, -200 - b); c.quadraticCurveTo(260, -40, 200, 300); c.closePath(); c.fill();
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 180, -60); c.quadraticCurveTo(sd * 360, 0 + Math.sin(t * 3 + sd) * 20, sd * 380, 180); for (let i = 0; i < 4; i++) { c.lineTo(sd * (410 + i * 6), 210 + i * 22); c.lineTo(sd * (370 - i * 6), 200 + i * 26); } c.quadraticCurveTo(sd * 280, 80, sd * 170, 20); c.closePath(); c.fill(); }
    for (const sd of [-1, 1]) { ellipse(c, sd * 60, -140, 24, 13, '#ff3a3a', { stroke: null }, sd * 0.3); glow(c, sd * 60, -140, 70, '#ff2020', 0.6); }
    c.restore(); }
  if (k < 0.99) { c.save(); c.globalAlpha = 1 - k; c.beginPath(); c.arc(0, -30, 40, Math.PI, TAU); c.lineWidth = 12; c.strokeStyle = 'rgba(4,4,12,0.85)'; c.stroke(); c.fillStyle = 'rgba(4,4,12,0.85)'; c.beginPath(); c.roundRect(-90, -10, 180, 230, 40); c.fill(); c.restore(); }
  c.restore();
}
export function quartoFundo(c, t, esc = 0) {
  vgrad(c, -1400, -600, 4000, CHAO + 600, [[0, mix('#b8c8e8', NOITE, esc * 0.85)], [1, mix('#a0b4d8', NOITE, esc * 0.88)]]);
  rrect(c, -1400, CHAO - 60, 4000, 60, 0, mix('#7a5a3a', NOITE, esc * 0.7), { lw: 4 });
  // janela com luar
  rrect(c, 380, 240, 420, 520, 10, mix('#f2ece0', NOITE, esc * 0.8), { lw: 6 }); vgrad(c, 400, 260, 380, 480, [[0, '#0e1838'], [1, '#2a3a6a']]); circle(c, 680, 360, 46, '#f2f0e0', { stroke: null }); glow(c, 680, 360, 200, '#c8d8ff', 0.5);
  line(c, [[590, 260], [590, 740]], mix('#f2ece0', NOITE, esc * 0.8), 10); line(c, [[400, 500], [780, 500]], mix('#f2ece0', NOITE, esc * 0.8), 10);
  // pôster sem texto + prateleira
  rrect(c, -340, 380, 300, 400, 6, mix('#f4c430', NOITE, esc * 0.85), { lw: 5 }); poly(c, [[-300, 740], [-190, 520], [-80, 740]], mix('#e2473a', NOITE, esc * 0.85), { lw: 4 }); circle(c, -150, 470, 40, mix('#ffffff', NOITE, esc * 0.85), { lw: 4 });
}
export function quarto(st, t, { esc = 0, desf = 1, extraFundo = null, extra = null } = {}) {
  camadaDesf(st, 0.9, 4 * desf, c => { quartoFundo(c, t, esc); extraFundo?.(c); });
  st.mundo(c => { vgrad(c, -1400, CHAO, 4000, 900, [[0, mix('#9a7a5a', NOITE, esc * 0.85)], [1, mix('#6a4a32', NOITE, esc * 0.9)]]);
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = esc; const g = c.createLinearGradient(590, 500, 300, CHAO + 200); g.addColorStop(0, 'rgba(140,170,255,0.32)'); g.addColorStop(1, 'rgba(140,170,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(400, 260); c.lineTo(780, 260); c.lineTo(900, CHAO + 300); c.lineTo(-100, CHAO + 300); c.closePath(); c.fill(); c.restore();
    extra?.(c); });
}
// casulo do cobertor (deitado na cama, rosto aparecendo à direita)
export function casulo(c, x, y, t, { k = 1, resp = 0, esc = 0 } = {}) {
  if (k <= 0.01) return; c.save(); c.globalAlpha = clamp(k * 3); const o = Math.sin(t * (2 + resp * 4)) * (4 + resp * 10);
  shape(c, cc => { cc.moveTo(x - 300, y); cc.quadraticCurveTo(x - 320, y - 150 - o, x - 120, y - 170 - o); cc.quadraticCurveTo(x + 120, y - 190 - o, x + 220, y - 140); cc.quadraticCurveTo(x + 290, y - 60, x + 200, y); cc.closePath(); }, mix('#3a8a7a', NOITE, esc * 0.5), { lw: 6 });
  c.save(); c.globalAlpha *= 0.4; for (let i = 0; i < 5; i++) { const xx = x - 230 + i * 90; shape(c, cc => { cc.moveTo(xx, y - 10); cc.quadraticCurveTo(xx + 30, y - 100 - o, xx + 10, y - 165 - o); }, null, { stroke: '#1e5a4e', lw: 6 }); } c.restore();
  c.restore();
}
// copo d'água (item de mão)
export const copoAgua = (c) => { c.save(); c.translate(0, -30); shape(c, cc => { cc.moveTo(-30, -60); cc.lineTo(30, -60); cc.lineTo(24, 40); cc.lineTo(-24, 40); cc.closePath(); }, 'rgba(210,236,255,0.55)', { lw: 4 }); shape(c, cc => { cc.moveTo(-27, -20); cc.lineTo(27, -20); cc.lineTo(24, 40); cc.lineTo(-24, 40); cc.closePath(); }, 'rgba(90,170,240,0.6)', { stroke: null }); c.restore(); };
// gotas de suor, "voo" de onomatopeia sem texto
export function gotasSuor(c, x, y, t, k = 1, s = 1) { if (k <= 0.01) return; for (let i = 0; i < 4; i++) { const u = (t * 2.2 + i / 4) % 1, sd = i % 2 ? 1 : -1; c.save(); c.globalAlpha = k * (1 - u); c.translate(x + sd * (70 + u * 120) * s, y - 40 * s + u * u * 140 * s); c.rotate(sd * 0.6); shape(c, cc => { cc.moveTo(0, -20 * s); cc.quadraticCurveTo(14 * s, 0, 0, 12 * s); cc.quadraticCurveTo(-14 * s, 0, 0, -20 * s); }, '#8fd8ff', { lw: 3 }); c.restore(); } }
export function linhasSusto(c, x, y, s, t, k = 1) { if (k <= 0.01) return; c.save(); c.globalAlpha = k; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.32, r0 = 120 * s, r1 = (170 + (i % 2) * 40 + Math.sin(t * 20 + i) * 10) * s; line(c, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], '#ffffff', 8 * s); } c.restore(); }
