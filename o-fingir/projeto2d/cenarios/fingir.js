// Cenários verticais de "Por que fingimos estar dormindo quando alguém entra no quarto?"
import { TAU, lerp, clamp, mix, rng } from '../motor/base.js';
import { shape, circle, ellipse, rrect, poly, line, glow, vgrad, cloud, sparkle } from '../motor/desenho.js';

export const W = 1080, H = 1920, CH = 1700;
export const PIV = [770, 1428];          // quadril do Bento deitado (cabeça à direita)
export const CABECA = [940, 1428];
export const PORTA = { x: 170, w: 260, top: 1020 };
export const CADEIRA = { x: 60, y: CH };

// ---------- quarto à noite (vista lateral) ----------
export function quarto(st, t, { porta = 0, luzCorredor = 1, escuro = 0 } = {}) {
  st.mundo(c => {
    vgrad(c, -1200, -400, 3600, CH + 400, [[0, mix('#2c3466', '#1a1e40', escuro)], [1, mix('#3a4380', '#22285a', escuro)]]);
    for (let x = -1200; x < 2400; x += 110) { c.fillStyle = 'rgba(255,255,255,0.035)'; c.fillRect(x, -400, 48, CH + 400); }
    // janela com a noite
    const jx = 620, jy = 640, jw = 360, jh = 420;
    rrect(c, jx - 14, jy - 14, jw + 28, jh + 28, 8, '#cfd2ee', { lw: 6 });
    c.save(); c.beginPath(); c.rect(jx, jy, jw, jh); c.clip(); vgrad(c, jx, jy, jw, jh, [[0, '#0c1230'], [1, '#2a2a60']]);
    for (let i = 0; i < 16; i++) sparkle(c, jx + (i * 71) % jw, jy + (i * 43) % (jh * 0.6), 4, '#ffffff', 0.3 + 0.6 * Math.abs(Math.sin(t * 1.4 + i)));
    circle(c, jx + jw * 0.72, jy + 100, 38, '#f4f0d0', { stroke: null }); circle(c, jx + jw * 0.72 + 15, jy + 90, 34, '#0e1430', { stroke: null });
    const r = rng(5); let xx = jx - 10; while (xx < jx + jw) { const bw = 50 + r() * 60, bh = 80 + r() * 160; rrect(c, xx, jy + jh - bh, bw, bh + 4, 2, '#141838', { stroke: null }); for (let yy = jy + jh - bh + 14; yy < jy + jh - 8; yy += 22) for (let k = xx + 8; k < xx + bw - 10; k += 18) if (r() < 0.4) { c.fillStyle = '#ffd890'; c.fillRect(k, yy, 8, 10); } xx += bw + 4; }
    c.restore(); line(c, [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], '#cfd2ee', 10); line(c, [[jx, jy + jh / 2], [jx + jw, jy + jh / 2]], '#cfd2ee', 10);
    // pôsteres e prateleira
    rrect(c, 520, 1120, 150, 190, 6, '#f4c430', { lw: 6 }); circle(c, 595, 1200, 46, '#e2473a', { lw: 4 }); poly(c, [[560, 1290], [595, 1240], [630, 1290]], '#2c78dc', { lw: 3 });
    rrect(c, 760, 1150, 200, 20, 4, '#6a4a3a', { lw: 5 }); for (let i = 0; i < 5; i++) rrect(c, 776 + i * 34, 1080 - (i % 2) * 12, 28, 70 + (i % 2) * 12, 3, ['#e2575c', '#35a868', '#8a5cc7', '#f4c430', '#2c78dc'][i], { lw: 3 });
    // rodapé e chão
    rrect(c, -1200, CH - 40, 3600, 40, 0, '#4a4a7a', { lw: 6 });
    vgrad(c, -1200, CH, 3600, 900, [[0, '#4a3a5a'], [1, '#2e2440']]);
    for (let y = CH + 60; y < CH + 900; y += 80) line(c, [[-1200, y], [2400, y]], 'rgba(0,0,0,0.15)', 3);
    ellipse(c, 640, CH + 170, 520, 80, '#5a4a8a', { lw: 6 });
    portaQuarto(c, t, porta, luzCorredor);
    cadeira(c);
  });
}
// porta: abre 0..1 (dobradiça à esquerda); luz amarela do corredor
export function portaQuarto(c, t, abre, luz = 1) {
  const { x, w, top } = PORTA, h = CH - top;
  rrect(c, x - 22, top - 22, w + 44, h + 22, 6, '#cfc8e0', { lw: 6 });
  vgrad(c, x, top, w, h, [[0, mix('#1a1a30', '#ffe6a8', luz * clamp(abre * 3))], [1, mix('#141428', '#f0c878', luz * clamp(abre * 3))]]);
  if (abre > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.22 * luz * clamp(abre * 2); c.fillStyle = '#ffd890'; c.beginPath(); c.moveTo(x + w * (1 - abre * 0.9), CH); c.lineTo(x + w, CH); c.lineTo(x + w + 900 * abre, CH + 260); c.lineTo(x + w * (1 - abre) + 300 * abre, CH + 260); c.fill(); c.restore(); }
  const fw = w * Math.cos(abre * 1.35);   // folha da porta em perspectiva
  poly(c, [[x, top], [x + fw, top + 30 * abre], [x + fw, CH - 30 * abre], [x, CH]], '#8a5a3a', { lw: 6 });
  if (fw > 40) { rrect(c, x + fw * 0.12, top + 70, fw * 0.76, 300, 6, '#9a6a44', { lw: 4 }); rrect(c, x + fw * 0.12, top + 430, fw * 0.76, 180, 6, '#9a6a44', { lw: 4 }); }
}
export function macaneta(c, x, y, s, gira) { c.save(); c.translate(x, y); c.scale(s, s); circle(c, 0, 0, 30, '#d8b040', { lw: 5 }); c.rotate(gira); rrect(c, -10, -12, 90, 24, 12, '#e8c050', { lw: 5 }); c.restore(); }
export function cadeira(c, comCamiseta = true) {
  const { x, y } = CADEIRA;
  rrect(c, x - 70, y - 420, 22, 420, 6, '#7a4a2a', { lw: 5 }); rrect(c, x - 80, y - 200, 170, 24, 6, '#9a6a3a', { lw: 5 }); rrect(c, x + 66, y - 180, 18, 180, 4, '#7a4a2a', { lw: 4 }); rrect(c, x - 64, y - 180, 18, 180, 4, '#7a4a2a', { lw: 4 });
  if (comCamiseta) camiseta(c, x - 50, y - 330, 0.8, 0.2);
}
export function camiseta(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); poly(c, [[-60, -70], [-20, -80], [20, -80], [60, -70], [100, -30], [70, 0], [50, -20], [50, 90], [-50, 90], [-50, -20], [-70, 0], [-100, -30]], '#2f8fd0', { lw: 5 }); shape(c, c => c.arc(0, -80, 20, 0, Math.PI), null, { lw: 4 }); c.restore(); }
// cama (cabeceira à direita)
export function cama(c) {
  rrect(c, 1030, 1150, 56, 550, 14, '#6a4a8a', { lw: 6 }); rrect(c, 1020, 1130, 76, 40, 14, '#7a5a9a', { lw: 5 });
  rrect(c, 490, 1380, 46, 320, 12, '#6a4a8a', { lw: 6 });
  rrect(c, 510, 1450, 530, 100, 18, '#e8e4f6', { lw: 6 });
  rrect(c, 510, 1545, 530, 56, 8, '#5a3a7a', { lw: 6 });
}
export function travesseiro(c, x = 960, y = 1440) { shape(c, c => { c.moveTo(x - 80, y - 10); c.quadraticCurveTo(x - 92, y - 52, x - 50, y - 48); c.quadraticCurveTo(x, y - 60, x + 50, y - 48); c.quadraticCurveTo(x + 92, y - 52, x + 80, y - 10); c.quadraticCurveTo(x + 90, y + 26, x + 50, y + 34); c.quadraticCurveTo(x, y + 42, x - 50, y + 34); c.quadraticCurveTo(x - 90, y + 26, x - 80, y - 10); c.closePath(); }, '#f6f4fc', { lw: 5 }); }
// cobertor sobre o corpo deitado: ate = x onde termina (peito ~850, pescoço ~890)
export function cobertor(c, t, ate = 850, resp = 0) {
  const o = Math.sin(t * (1.6 + resp)) * (3 + resp * 6);
  shape(c, c => { c.moveTo(500, 1470); c.quadraticCurveTo(520, 1356 - o, 620, 1352 - o); c.quadraticCurveTo(ate - 60, 1338 - o * 1.4, ate, 1350 - o); c.quadraticCurveTo(ate + 26, 1410, ate, 1480); c.lineTo(ate, 1560); c.lineTo(495, 1560); c.closePath(); }, '#3a8a7a', { lw: 6 });
  c.save(); c.globalAlpha = 0.25; for (let k = 0; k < 4; k++) line(c, [[560 + k * 70, 1380], [550 + k * 70, 1550]], '#ffffff', 5); c.restore();
}
export function teia(c, x, y, s, a = 1) { if (a <= 0.01) return; c.save(); c.globalAlpha = a * 0.8; c.translate(x, y); c.scale(s, s); c.strokeStyle = '#e8ecf6'; c.lineWidth = 2.5; for (let k = 0; k < 7; k++) { const an = Math.PI / 2 + k / 6 * Math.PI / 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(an) * -160, Math.sin(an) * 160); c.stroke(); } for (let r = 30; r < 160; r += 30) { c.beginPath(); for (let k = 0; k <= 6; k++) { const an = Math.PI / 2 + k / 6 * Math.PI / 2, px = Math.cos(an) * -r, py = Math.sin(an) * r; k ? c.quadraticCurveTo(px * 0.9, py * 0.9, px, py) : c.moveTo(px, py); } c.stroke(); } c.restore(); }
export function calendario(c, x, y, vira, t) { rrect(c, x - 70, y - 90, 140, 170, 8, '#f6f2ea', { lw: 5 }); rrect(c, x - 70, y - 90, 140, 40, 8, '#e2473a', { lw: 5 }); const n = 12 + Math.floor(vira); c.font = '900 64px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2b1f2a'; c.fillText(String(n), x, y + 20); const f = vira % 1; if (f > 0.02 && vira < 3) { c.save(); c.translate(x, y - 50); c.scale(1, Math.cos(f * Math.PI)); rrect(c, -70, 0, 140, 130, 6, '#ffffff', { lw: 4 }); c.restore(); } }

// ---------- sala de controle dentro do cérebro ----------
export const SALA = { mesa: 1380, chao: 1640 };
export function salaCerebro(st, t, { alarme = 0, telas = [null, null, null], central = null } = {}) {
  st.mundo(c => {
    vgrad(c, -1200, -400, 3600, 2100, [[0, mix('#f2a8c0', '#c03050', alarme * (0.5 + 0.5 * Math.sin(t * 10)))], [1, mix('#e890b0', '#902040', alarme * 0.6)]]);
    // dobras do cérebro na parede
    c.save(); c.globalAlpha = 0.18; c.strokeStyle = '#a04a70'; c.lineWidth = 10; for (let k = 0; k < 9; k++) { c.beginPath(); for (let x = -200; x < 1300; x += 40) c.lineTo(x, 180 + k * 130 + Math.sin(x * 0.02 + k) * 30); c.stroke(); } c.restore();
    // monitores
    const M = [[200, 520], [540, 470], [880, 520]];
    M.forEach(([x, y], i) => { rrect(c, x - 150, y - 110, 300, 220, 14, '#2a2a3a', { lw: 6 }); rrect(c, x - 134, y - 94, 268, 188, 6, '#1a3a5a', { stroke: null }); c.save(); c.beginPath(); c.rect(x - 134, y - 94, 268, 188); c.clip(); c.translate(x, y); if (telas[i]) telas[i](c); else { c.globalAlpha = 0.25; for (let k = 0; k < 6; k++) line(c, [[-120, -80 + k * 30 + ((t * 40) % 30)], [120, -80 + k * 30 + ((t * 40) % 30)]], '#8ad0ff', 3); } c.restore(); line(c, [[x, y + 110], [x, y + 180]], '#2a2a3a', 10); });
    // tela central grande
    rrect(c, 230, 760, 620, 380, 18, '#2a2a3a', { lw: 6 }); rrect(c, 250, 780, 580, 340, 8, '#0f2a44', { stroke: null });
    c.save(); c.beginPath(); c.rect(250, 780, 580, 340); c.clip(); c.translate(540, 950); if (central) central(c); else { c.globalAlpha = 0.35; for (let k = 0; k < 12; k++) { const h = 40 + 80 * Math.abs(Math.sin(t * 2 + k)); rrect(c, -270 + k * 46, 150 - h, 30, h, 4, '#35c0a0', { stroke: null }); } } c.restore();
    // luzes de alarme
    for (const x of [80, 1000]) { rrect(c, x - 40, 120, 80, 50, 10, '#3a3a48', { lw: 5 }); const on = alarme > 0 && Math.sin(t * 12) > 0; circle(c, x, 110, 36, on ? '#ff3030' : '#8a3030', { lw: 5 }); if (on) glow(c, x, 110, 300, '#ff3030', 0.7 * alarme); }
    // mesa de controle
    vgrad(c, -1200, SALA.chao, 3600, 600, [[0, '#7a5a8a'], [1, '#5a3a6a']]);
    shape(c, c => { c.moveTo(-200, SALA.mesa); c.lineTo(1280, SALA.mesa); c.lineTo(1320, SALA.mesa + 230); c.lineTo(-240, SALA.mesa + 230); c.closePath(); }, '#4a4a60', { lw: 6 });
    rrect(c, -220, SALA.mesa - 20, 1520, 30, 8, '#6a6a80', { lw: 5 });
    for (let k = 0; k < 14; k++) circle(c, 40 + k * 72, SALA.mesa + 60 + (k % 2) * 40, 14, ['#35c068', '#f4c430', '#2f7fe0', '#e2473a'][k % 4], { lw: 3 });
  });
}
// botão grande com etiqueta (aperta 0..1)
export function botao(c, x, y, rotulo, aperta = 0, t = 0, cor = '#e2302a') {
  rrect(c, x - 150, y - 40, 300, 80, 16, '#3a3a48', { lw: 6 });
  ellipse(c, x, y - 40 + aperta * 22, 120, 34, mix(cor, '#000000', 0.25), { lw: 5 }); rrect(c, x - 120, y - 90 + aperta * 22, 240, 50, 10, cor, { stroke: null }); ellipse(c, x, y - 90 + aperta * 22, 120, 34, mix(cor, '#ffffff', 0.15), { lw: 5 });
  if (aperta > 0.5) glow(c, x, y - 70, 220, cor, 0.5);
  line(c, [[x, y - 130], [x, y - 170]], '#3a3a48', 8); rrect(c, x - 190, y - 236, 380, 70, 12, '#f6f2ea', { lw: 5 }); c.font = '900 38px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2b1f2a'; c.fillText(rotulo, x, y - 200);
}
// ícones das telas
export const iconPergunta = (t) => (c) => { circle(c, -40, 20, 46, '#e8b892', { lw: 4 }); for (const s of [-1, 1]) circle(c, -40 + s * 16, 12, 6, '#2b1f2a', { stroke: null }); ellipse(c, -40, 40, 10, 8, '#8e1f2a', { lw: 3 }); for (let k = 0; k < 3; k++) { const u = (t * 1.2 + k / 3) % 1; c.save(); c.globalAlpha = Math.sin(u * Math.PI); c.font = '900 50px Inter, sans-serif'; c.fillStyle = '#ffd040'; c.textAlign = 'center'; c.fillText('?', 30 + k * 30, -10 - u * 50); c.restore(); } };
export const iconConversa = (t) => (c) => { circle(c, -70, 40, 38, '#c8906a', { lw: 4 }); circle(c, 70, 40, 38, '#f0c8a8', { lw: 4 }); rrect(c, -110, -80, 120, 60, 18, '#ffffff', { lw: 4 }); for (let k = 0; k < 3; k++) circle(c, -80 + k * 30, -50, 7 + 2 * Math.max(0, Math.sin(t * 6 - k)), '#9aa0aa', { stroke: null }); rrect(c, 10, -60, 110, 50, 18, '#bfe0ff', { lw: 4 }); };
export const iconInterrompe = (t) => (c) => { rrect(c, -110, 30, 200, 40, 8, '#e8e4f6', { lw: 4 }); circle(c, -80, 20, 26, '#d9a37a', { lw: 3 }); c.font = '900 30px Inter, sans-serif'; c.fillStyle = '#bfe0ff'; c.fillText('z', -50, -20); const sh = Math.sin(t * 20) * 6; circle(c, 70 + sh, -40, 34, '#eec4a2', { lw: 4 }); ellipse(c, 30 + sh, -10, 30, 14, '#eec4a2', { lw: 3 }); c.font = '900 56px Inter, sans-serif'; c.fillStyle = '#ff5050'; c.fillText('!', 100, -70); };
