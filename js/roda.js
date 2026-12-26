// Desenho da roda em SVG. Ascendente à esquerda; sem Ascendente, 0° de Carneiro à esquerda.
import { SIGNOS, SIGNO, PONTO } from './constantes.js';
import { norm } from './calculo.js';
const C = 300, xy = (r, a) => { const t = a * Math.PI / 180; return [(C + r * Math.cos(t)).toFixed(1), (C - r * Math.sin(t)).toFixed(1)]; };
const linha = (r1, r2, a, cl) => { const [x1, y1] = xy(r1, a), [x2, y2] = xy(r2, a); return `<line class="${cl}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };
function afastar(ps, min) {
  const v = ps.map(p => ({ ...p, v: p.lon })).sort((a, b) => a.lon - b.lon), n = v.length;
  for (let k = 0; k < 200 && n > 1; k++) { let mexeu = false; for (let i = 0; i < n; i++) { const a = v[i], b = v[(i + 1) % n], d = norm(b.v - a.v + 40) - 40; if (d < min - .01) { a.v -= (min - d) / 2; b.v += (min - d) / 2; mexeu = true; } } if (!mexeu) break; }
  return v;
}
export function roda(m, sel) {
  const asc = m.pontos.find(p => p.id === 'ascendente')?.lon ?? 0, ang = l => 180 + l - asc, R = { fora: 296, dentro: 246, planeta: 216, grau: 180, casa: 148, asp: 132 }, o = [];
  SIGNOS.forEach((s, i) => {
    const [a, b] = [ang(i * 30), ang(i * 30 + 30)], [x1, y1] = xy(R.fora, a), [x2, y2] = xy(R.fora, b), [x3, y3] = xy(R.dentro, b), [x4, y4] = xy(R.dentro, a), [tx, ty] = xy(271, ang(i * 30 + 15));
    o.push(`<path class="s ${s.elemento}" d="M${x1} ${y1}A${R.fora} ${R.fora} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${R.dentro} ${R.dentro} 0 0 1 ${x4} ${y4}Z"/><text class="gs ${s.elemento}t" x="${tx}" y="${ty}">${s.simbolo}</text>`);
  });
  for (let d = 0; d < 360; d += 5) o.push(linha(R.dentro, R.dentro - (d % 10 ? 4 : 8), ang(d), 'tq'));
  o.push(`<circle class="c" cx="300" cy="300" r="${R.casa}"/><circle class="c" cx="300" cy="300" r="${R.asp}"/>`);
  if (m.casas) m.casas.forEach((c, i) => {
    o.push(linha(R.dentro, R.asp, ang(c.lon), 'cs'));
    const [x, y] = xy(140, ang(c.lon + norm(m.casas[(i + 1) % 12].lon - c.lon) / 2)); o.push(`<text class="nc" x="${x}" y="${y}">${c.casa}</text>`);
  });
  const L = Object.fromEntries(m.pontos.map(p => [p.id, p.lon]));
  for (const a of [...m.aspetos].filter(a => !a.menor && a.certo).reverse()) {
    if (a.tipo === 'conjuncao' && a.orbe < 3 && !(sel === a.a || sel === a.b)) continue;
    const [x1, y1] = xy(R.asp, ang(L[a.a])), [x2, y2] = xy(R.asp, ang(L[a.b])), on = sel && (a.a === sel || a.b === sel);
    if (sel && !on) { o.push(`<line class="as off" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`); continue; }
    o.push(`<line class="as ${a.natureza}" style="stroke-width:${(1 + a.forca * (on ? 3 : 1.6)).toFixed(1)};opacity:${on ? 1 : (.35 + a.forca * .6).toFixed(2)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
  }
  for (const id of ['ascendente', 'meio_ceu']) if (L[id] != null) {
    for (const v of [0, 180]) o.push(linha(R.dentro, 236, ang(L[id] + v), 'eixo'), linha(164, R.asp, ang(L[id] + v), 'eixo'));
  }
  for (const p of afastar(m.pontos.map(p => ({ ...p })), 9.5)) {
    const [x, y] = xy(R.planeta, ang(p.v)), [gx, gy] = xy(R.grau, ang(p.v)), [a, b] = xy(R.dentro, ang(p.lon)), [c, d] = xy(R.planeta + 16, ang(p.v)), an = p.tipo === 'angulo';
    o.push(`<g class="p${sel === p.id ? ' on' : ''}${p.tipo === 'planeta' ? '' : ' menor'}" data-p="${p.id}"><title>${PONTO[p.id].nome}: ${p.texto} de ${SIGNO[p.signo].nome}</title><line class="gu" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/><circle cx="${x}" cy="${y}" r="17"/><text class="${an ? 'an' : 'gp'}" x="${x}" y="${y}">${PONTO[p.id].simbolo}</text><text class="gr" x="${gx}" y="${gy}">${Math.floor(p.grau + 1e-6)}°${p.retrogrado && p.tipo === 'planeta' ? '<tspan class="rx">℞</tspan>' : ''}</text></g>`);
  }
  return `<svg viewBox="0 0 600 600" role="img" aria-label="Roda do mapa astral">${o.join('')}</svg>`;
}
