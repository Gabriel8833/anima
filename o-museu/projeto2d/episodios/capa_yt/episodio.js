// Capa horizontal do YouTube 1920×1080 (render com --hz 1); exportada também em 1280×720
import { seguranca } from '../../personagens/elenco.js';
import { glow, vgrad, rrect } from '../../motor/desenho.js';
import { galeriaFundo, chaoMarmore, portaSala17, cctv, lanternaObj, CHAO } from '../../cenarios/museu.js';
import { iluminarElenco, luz, posCinema } from '../../motor/cinema.js';

const t = 12.4;
const P = seguranca(), D = seguranca();
iluminarElenco(P, D);
function base(Q, x, y) { Q.reset(); Q.x = x; Q.y = y; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }

export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { return { desenhar() {
    luz({ dir: 1, sombra: 0.5, tinta: '#2a4a6a', tintaA: 0.25, aro: 'rgba(140,230,200,0.95)', aroA: 0.9, topo: 0, proj: { a: 0, dx: 0, comp: 0, blur: 1 } });
    const c = st.c, k = st.scale;
    c.save(); c.scale(k, k);
    vgrad(c, 0, 0, 1920, 1080, [[0, '#06080d'], [1, '#020305']]);
    // monitor à direita
    const mx = 900, my = 90, mw = 960, mh = 900;
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, mx + mw / 2, my + mh / 2, 900, '#5ad0a0', 0.35); c.restore();
    rrect(c, mx - 24, my - 24, mw + 48, mh + 48, 20, '#14161c', { lw: 6 });
    cctv(c, mx, my, mw, mh, t, cc => {
      cc.save(); cc.translate(mx + mw / 2, my + mh / 2); cc.scale(1.6, 1.6); cc.translate(-600, -1440);
      galeriaFundo(cc, t, 'sala17', { noite: 0.55 }); chaoMarmore(cc, t, { noite: 0.6, cor: '#6a6058' });
      portaSala17(cc, 960, CHAO, 1.0, t, { abre: 1, luz: 1, placa: true });
      base(D, 470, 1730); D.olhar = [0, 0]; D.piscar = 0; D.boca = 'forcado'; D.sorrisoW = 1.35; D.exp = 'normal'; D.olhoTam = 0.85; D.pupila = 0.32; D.headTilt = 0.16; D.draw(cc, t);
      cc.save(); cc.globalCompositeOperation = 'screen'; glow(cc, 520, 1200, 600, '#ffe8b0', 0.3); cc.restore();
      cc.restore();
    }, { ruido: 0.14, glitch: 0.6 });
    // segurança apavorado à esquerda
    base(P, 430, 1420); P.s = 1.7; P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.45; P.suor = 1; P.mareja = 0.5; P.piscar = 0;
    P.olhar = [0.5, 0]; P.headTilt = -0.06; P.ik(1, 160, -260, false); P.frente = [false, true]; P.maoD = (c2) => lanternaObj(c2, 0, -10, 0.55, -1.1, 1);
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 430, 820, 520, '#5ad0a0', 0.22); c.restore();
    P.draw(c, t);
    c.restore();
    posCinema(st, t, { bloom: 0.4, frio: 0.18, contraste: 0.2, poeira: 0.3 });
    st.vignette(0.5);
    // textos
    c.save(); c.scale(k, k);
    const titulo = (s, x, y, size, cor, brilho, maxW, al = 'left') => { c.save(); c.font = `900 ${size}px Inter, sans-serif`; c.textAlign = al; c.lineJoin = 'round'; const w = c.measureText(s).width, q = Math.min(1, maxW / w); c.translate(x, y); c.scale(q, 1); c.shadowColor = brilho; c.shadowBlur = 40; c.lineWidth = size * 0.16; c.strokeStyle = '#05060a'; c.strokeText(s, 0, 0); c.shadowBlur = 20; c.fillStyle = cor; c.fillText(s, 0, 0); c.restore(); };
    titulo('O SEGURANÇA', 60, 160, 128, '#ffffff', 'rgba(0,0,0,0.9)', 800);
    titulo('DO MUSEU', 60, 290, 128, '#ffffff', 'rgba(0,0,0,0.9)', 800);
    titulo('SALA 17', 60, 450, 150, '#ff3a3a', 'rgba(255,40,40,0.85)', 800);
    c.restore();
  } }; } }],
  composicao() {},
};
