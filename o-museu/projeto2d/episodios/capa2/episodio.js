// Capa vertical da Parte 2, 1080×1920 (TikTok / Shorts / Reels)
import { seguranca } from '../../personagens/elenco.js';
import { glow, vgrad, rrect } from '../../motor/desenho.js';
import { galeriaFundo, chaoMarmore, portaSala17, CHAO } from '../../cenarios/museu.js';
import { arquivoFundo, crt, vhs, fitaVHS, vulto } from '../../cenarios/arquivo.js';
import { iluminarElenco, luz, posCinema } from '../../motor/cinema.js';

const t = 12.4;
const P = seguranca(), D = seguranca();
iluminarElenco(P, D);
function base(Q, x, y) { Q.reset(); Q.x = x; Q.y = y; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }
// imagem da fita de 1984: o mesmo rosto, olhando para quem assiste, com a Sala 17 aberta atrás
export function fita84(cc, x, y, w, h, z = 2.0) {
  cc.save(); cc.translate(x + w / 2, y + h / 2); cc.scale(z, z); cc.translate(-560, -1420);
  galeriaFundo(cc, t, 'sala17', { noite: 0.6 }); chaoMarmore(cc, t, { noite: 0.6, cor: '#6a6058' });
  portaSala17(cc, 760, CHAO, 1.0, t, { abre: 1, luz: 1, placa: true });
  base(D, 470, 1730); D.olhar = [0, 0]; D.piscar = 0; D.boca = 'reta'; D.exp = 'normal'; D.olhoTam = 0.9; D.pupila = 0.3; D.headTilt = 0.12; D.semSombraProj = true; D.draw(cc, t);
  cc.save(); cc.globalCompositeOperation = 'screen'; glow(cc, 700, 1200, 600, '#ffe8b0', 0.3); cc.restore();
  cc.restore();
}
export const LUZ_CAPA = { dir: 1, sombra: 0.5, tinta: '#2a4a6a', tintaA: 0.25, aro: 'rgba(160,220,255,0.95)', aroA: 0.9, topo: 0, proj: { a: 0, dx: 0, comp: 0, blur: 1 } };
export function titulo(c, s, x, y, size, cor, brilho, maxW, al = 'center') { c.save(); c.font = `900 ${size}px Inter, sans-serif`; c.textAlign = al; c.lineJoin = 'round'; const w = c.measureText(s).width, q = Math.min(1, maxW / w); c.translate(x, y); c.scale(q, 1); c.shadowColor = brilho; c.shadowBlur = 40; c.lineWidth = size * 0.16; c.strokeStyle = '#05060a'; c.strokeText(s, 0, 0); c.shadowBlur = 20; c.fillStyle = cor; c.fillText(s, 0, 0); c.restore(); }

export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { return { desenhar() {
    luz(LUZ_CAPA);
    const c = st.c;
    st.setCam(540, 960, 1);
    // fundo: o arquivo subterrâneo no escuro
    st.mundo(c => { c.save(); c.translate(540, 960); c.scale(0.8, 0.8); c.translate(-540, -1100); c.filter = 'blur(6px) brightness(0.45)'; arquivoFundo(c, t, { pisca: 0, escuro: 0.35 }); c.restore(); vgrad(c, 0, 0, 1080, 1920, [[0, 'rgba(3,4,8,0.55)'], [1, 'rgba(2,3,5,0.85)']]); });
    // o vulto alto atrás, à direita
    st.mundo(c => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 900, 900, 520, '#6a8ab8', 0.35); c.restore(); vulto(c, 905, 1700, 1.3, t, { alpha: 0.97, olhos: 0.9, cabeca: 0.32 }); });
    // TV de tubo com a fita de 1984
    const mw = 640, mh = 500, mx = 470, my = 1060;
    st.mundo(c => {
      c.save(); c.globalCompositeOperation = 'screen'; glow(c, mx, my - mh / 2, 820, '#b8a8ff', 0.3); c.restore();
      crt(c, mx, my, mw, mh, (cc, x, y, w, h) => vhs(cc, x, y, w, h, t, c3 => fita84(c3, x, y, w, h, 1.45), { osd: '1984', glitch: 0.35, tracking: 0.8 }), { cor: '#b8b2a0', escuro: 0.55 });
    });
    // segurança apavorado em primeiro plano, segurando a fita
    st.camada(0, c => {
      base(P, 560, 2300); P.s = 2.0; P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.45; P.suor = 1; P.mareja = 0.5; P.piscar = 0;
      P.olhar = [0, -0.3]; P.headTilt = -0.06; P.ik(1, 160, -215, true); P.frente = [false, true]; P.maoD = (c2) => fitaVHS(c2, 30, -20, 0.22, { rot: -0.3 });
      c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, 1500, 600, '#9ab8ff', 0.18); c.restore();
      P.draw(c, t);
    });
    posCinema(st, t, { bloom: 0.4, frio: 0.18, contraste: 0.2, poeira: 0.3 });
    st.vignette(0.55);
    titulo(c, 'O SEGURANÇA', 540, 160, 128, '#ffffff', 'rgba(0,0,0,0.9)', 1000);
    titulo(c, 'DO MUSEU', 540, 290, 128, '#ffffff', 'rgba(0,0,0,0.9)', 1000);
    titulo(c, 'PARTE 2', 540, 1372, 170, '#ff3a3a', 'rgba(255,40,40,0.85)', 1000);
  } }; } }],
  composicao() {},
};
