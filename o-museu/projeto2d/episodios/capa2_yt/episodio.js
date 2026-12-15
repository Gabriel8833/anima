// Capa horizontal da Parte 2 para o YouTube, 1920×1080 (render com --hz 1); exportada também em 1280×720
import { seguranca } from '../../personagens/elenco.js';
import { glow, vgrad } from '../../motor/desenho.js';
import { arquivoFundo, crt, vhs, fitaVHS, vulto } from '../../cenarios/arquivo.js';
import { iluminarElenco, luz, posCinema } from '../../motor/cinema.js';
import { fita84, LUZ_CAPA, titulo } from '../capa2/episodio.js';

const t = 12.4;
const P = seguranca();
iluminarElenco(P);
function base(Q, x, y) { Q.reset(); Q.x = x; Q.y = y; Q.ik(-1, -58, -96); Q.ik(1, 58, -96); return Q; }

export default {
  duracao: 1,
  cenas: [{ inicio: 0, fim: 1, criar(st) { return { desenhar() {
    luz(LUZ_CAPA);
    const c = st.c, k = st.scale;
    c.save(); c.scale(k, k);
    // fundo: arquivo no escuro
    c.save(); c.translate(960, 540); c.scale(0.55, 0.55); c.translate(-540, -1000); c.filter = 'blur(6px) brightness(0.45)'; arquivoFundo(c, t, { pisca: 0, escuro: 0.35 }); c.restore();
    vgrad(c, 0, 0, 1920, 1080, [[0, 'rgba(3,4,8,0.55)'], [1, 'rgba(2,3,5,0.85)']]);
    // vulto atrás, à direita
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1760, 300, 420, '#6a8ab8', 0.35); c.restore();
    vulto(c, 1770, 1150, 1.05, t, { alpha: 0.97, olhos: 0.9, cabeca: 0.32 });
    // TV com a fita de 1984
    const mw = 760, mh = 580, mx = 1250, my = 830;
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, mx, my - mh / 2, 700, '#b8a8ff', 0.28); c.restore();
    crt(c, mx, my, mw, mh, (cc, x, y, w, h) => vhs(cc, x, y, w, h, t, c3 => fita84(c3, x, y, w, h, 1.6), { osd: '1984', glitch: 0.35, tracking: 0.8 }), { cor: '#b8b2a0', escuro: 0.55 });
    // segurança apavorado à esquerda
    base(P, 420, 1500); P.s = 1.75; P.exp = 'medo'; P.boca = 'grito'; P.olhoTam = 1.45; P.suor = 1; P.mareja = 0.5; P.piscar = 0;
    P.olhar = [0.6, 0]; P.headTilt = -0.06; P.ik(1, 160, -215, true); P.frente = [false, true]; P.maoD = (c2) => fitaVHS(c2, 30, -20, 0.22, { rot: -0.3 });
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 430, 900, 520, '#9ab8ff', 0.2); c.restore();
    P.draw(c, t);
    c.restore();
    posCinema(st, t, { bloom: 0.4, frio: 0.18, contraste: 0.2, poeira: 0.3 });
    st.vignette(0.5);
    c.save(); c.scale(k, k);
    titulo(c, 'O SEGURANÇA', 60, 160, 128, '#ffffff', 'rgba(0,0,0,0.9)', 760, 'left');
    titulo(c, 'DO MUSEU', 60, 290, 128, '#ffffff', 'rgba(0,0,0,0.9)', 760, 'left');
    titulo(c, 'PARTE 2', 60, 450, 150, '#ff3a3a', 'rgba(255,40,40,0.85)', 760, 'left');
    c.restore();
  } }; } }],
  composicao() {},
};
