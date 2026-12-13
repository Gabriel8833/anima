// Capa vertical 1080×1920 (TikTok / Shorts / Reels)
import { seguranca } from '../../personagens/elenco.js';
import { glow, vgrad, rrect, circle, line } from '../../motor/desenho.js';
import { galeriaFundo, chaoMarmore, portaSala17, cctv, lanternaObj, textoT, CHAO } from '../../cenarios/museu.js';
import { iluminarElenco, luz, posCinema } from '../../motor/cinema.js';

const t = 12.4;
const P = seguranca(), D = seguranca();
iluminarElenco(P, D);
function base(Q, x, y) { Q.reset(); Q.x = x; Q.y = y; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }

export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { return { desenhar() {
    luz({ dir: 1, sombra: 0.5, tinta: '#2a4a6a', tintaA: 0.25, aro: 'rgba(140,230,200,0.95)', aroA: 0.9, topo: 0, proj: { a: 0, dx: 0, comp: 0, blur: 1 } });
    const c = st.c;
    st.setCam(540, 960, 1);
    // fundo: sala escura
    st.mundo(c => { vgrad(c, 0, 0, 1080, 1920, [[0, '#05070b'], [1, '#020305']]); });
    // monitor grande ao fundo com a Sala 17 e o sósia sorrindo
    const mx = 70, my = 330, mw = 940, mh = 900;
    st.mundo(c => {
      c.save(); c.globalCompositeOperation = 'screen'; glow(c, 540, my + mh / 2, 900, '#5ad0a0', 0.35); c.restore();
      rrect(c, mx - 26, my - 26, mw + 52, mh + 52, 20, '#14161c', { lw: 6 });
      cctv(c, mx, my, mw, mh, t, cc => {
        cc.save(); cc.translate(mx + mw / 2, my + mh / 2); cc.scale(1.25, 1.25); cc.translate(-620, -1330);
        galeriaFundo(cc, t, 'sala17', { noite: 0.55 }); chaoMarmore(cc, t, { noite: 0.6, cor: '#6a6058' });
        portaSala17(cc, 900, CHAO, 1.0, t, { abre: 1, luz: 1, placa: true });
        base(D, 540, 1730); D.olhar = [0, 0]; D.piscar = 0; D.boca = 'forcado'; D.sorrisoW = 1.35; D.exp = 'normal'; D.olhoTam = 0.85; D.pupila = 0.32; D.headTilt = 0.16; D.x = 470; D.draw(cc, t);
        cc.save(); cc.globalCompositeOperation = 'screen'; glow(cc, 540, 1200, 600, '#ffe8b0', 0.3); cc.restore();
        cc.restore();
      }, { ruido: 0.14, glitch: 0.6 });
    });
    // segurança apavorado em primeiro plano (embaixo, iluminado pelo monitor)
    st.setCam(540, 960, 1);
    st.camada(0, c => {
      base(P, 560, 2260); P.s = 2.0; P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.45; P.suor = 1; P.mareja = 0.5; P.piscar = 0;
      P.olhar = [0, 0]; P.headTilt = -0.06; P.ik(1, 160, -260, false); P.frente = [false, true]; P.maoD = (c2) => lanternaObj(c2, 0, -10, 0.55, -1.1, 1);
      P.draw(c, t);
    });
    posCinema(st, t, { bloom: 0.4, frio: 0.18, contraste: 0.2, poeira: 0.3 });
    st.vignette(0.55);
    // título
    const titulo = (s, y, size, cor, brilho) => { c.save(); c.font = `900 ${size}px Inter, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; const w = c.measureText(s).width, k = Math.min(1, 1000 / w); c.translate(540, y); c.scale(k, 1); c.shadowColor = brilho; c.shadowBlur = 40; c.lineWidth = size * 0.16; c.strokeStyle = '#05060a'; c.strokeText(s, 0, 0); c.shadowBlur = 20; c.fillStyle = cor; c.fillText(s, 0, 0); c.restore(); };
    titulo('O SEGURANÇA', 160, 128, '#ffffff', 'rgba(0,0,0,0.9)');
    titulo('DO MUSEU', 290, 128, '#ffffff', 'rgba(0,0,0,0.9)');
    titulo('SALA 17', 1372, 170, '#ff3a3a', 'rgba(255,40,40,0.85)');
  } }; } }],
  composicao() {},
};
