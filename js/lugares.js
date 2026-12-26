// Pesquisa de locais, sem rede: uma lista por zona em dados/locais/ (feitas por ferramentas/gerar-locais.py, que explica o formato).
const BR = { '01': 'AC', '02': 'AL', '03': 'AP', '04': 'AM', '05': 'BA', '06': 'CE', '07': 'DF', '08': 'ES', 11: 'MS', 13: 'MA', 14: 'MT', 15: 'MG', 16: 'PA', 17: 'PB', 18: 'PR', 20: 'PI', 21: 'RJ', 22: 'RN', 23: 'RS', 24: 'RO', 25: 'RR', 26: 'SC', 27: 'SP', 28: 'SE', 29: 'GO', 30: 'PE', 31: 'TO' };
const paises = new Intl.DisplayNames(['pt-PT'], { type: 'region' });
export const ZONAS = { portugal: 'Portugal', brasil: 'Estrangeiro (Brasil)', leste: 'Estrangeiro (Europa de Leste)', 'medio-oriente': 'Estrangeiro (Médio Oriente)', 'asia-sul': 'Estrangeiro (Ásia do Sul)', outros: 'Outros' };
const PAISES = {
  portugal: 'PT', brasil: 'BR', leste: 'PL CZ SK HU RO BG MD UA BY RU EE LV LT AL BA HR ME MK RS SI XK GE AM AZ',
  'medio-oriente': 'TR IL PS LB SY JO IQ IR SA YE OM AE QA BH KW EG', 'asia-sul': 'IN PK BD NP BT LK MV AF',
};
export const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-'’]/g, ' ').trim();
/** Zona de um local já guardado, a partir do país no fim do nome. */
export function zonaDe(nome) {
  const p = nome?.split(', ').pop(); if (!p) return 'portugal';
  return Object.keys(PAISES).find(z => PAISES[z].split(' ').some(c => paises.of(c) === p)) ?? 'outros';
}
const dados = {};
export function carregar(zona = 'portugal') {
  return dados[zona] ??= fetch(new URL(`../dados/locais/${zona}.csv`, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => lerCsv(t, zona)).catch(e => { delete dados[zona]; throw e; });
}
export function lerCsv(t, zona) {
  const ls = t.split('\n'), fusos = ls.shift().split(','), pt = zona === 'portugal', concelhos = pt ? ls.shift().split('|').map(c => c.split('/')) : null;
  return ls.map(l => {
    const [n, c, r, lat, lon, f, al = ''] = l.split(';'), nomes = al ? al.split('|') : [], meu = nomes[0]?.startsWith('=') ? nomes.shift().slice(1) : '';
    return { n: meu || n, k: [n, meu].filter(Boolean).map(limpo).concat(nomes).join('|'), c: pt ? 'PT' : c, r: pt ? concelhos[c] : [c === 'BR' ? BR[r] : r], aprox: pt && r === '~', lat: +lat, lon: +lon, fuso: fusos[f] };
  });
}
export const rotulo = l => [l.n, ...l.r, paises.of(l.c)].filter((x, i, a) => x && a.indexOf(x) === i).join(', ');
/** Ordena por semelhança com o texto e população (ordem do ficheiro). Aceita "Póvoa, Arouca" e "póvoa arouca". `mais` diz quantos ficaram de fora. */
export function procurar(lista, texto, max = 8) {
  const [q, ...resto] = texto.split(',').map(limpo).filter(Boolean);
  if (!q || q.length < 2) return [];
  let out = filtrar(lista, q, resto);
  for (let i = q.lastIndexOf(' '); !out.length && i > 1; i = q.lastIndexOf(' ', i - 1)) out = filtrar(lista, q.slice(0, i), [q.slice(i + 1), ...resto]);
  const r = out.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]); r.mais = out.length - r.length; return r;
}
function filtrar(lista, q, resto) {
  const out = [];
  lista.forEach((l, pos) => {
    if (!l.k.includes(q)) return;
    const ks = l.k.split('|'), t = ks.includes(q) ? -3 : ks.some(k => k.startsWith(q)) ? 2 : 6;
    if (resto.length) { const r = limpo(rotulo(l)); if (!resto.every(x => r.includes(x))) return; }
    out.push([t + Math.log2(pos + 2), l]);
  });
  return out;
}
