// Lê posições coladas como texto: "Sol 12°30' Touro", "Moon 5 Leo 20 R", "Asc: 3 Virgem 10".
import { SIGNOS, PONTOS } from './constantes.js';
const limpo = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const EN = { sun: 'sol', moon: 'lua', mercury: 'mercurio', mars: 'marte', saturn: 'saturno', uranus: 'urano', neptune: 'neptuno', netuno: 'neptuno', pluto: 'plutao', chiron: 'quiron', 'north node': 'nodo_norte', 'true node': 'nodo_norte', 'mean node': 'nodo_norte', 'nodo verdadeiro': 'nodo_norte', 'nodo medio': 'nodo_norte', 'south node': 'nodo_sul', 'part of fortune': 'fortuna', fortune: 'fortuna', fortuna: 'fortuna', ascendant: 'ascendente', asc: 'ascendente', ac: 'ascendente', midheaven: 'meio_ceu', mc: 'meio_ceu', nodo: 'nodo_norte', node: 'nodo_norte' };
const NOMES = [...PONTOS.map(p => [limpo(p.nome), p.id]), ...Object.entries(EN)].sort((a, b) => b[0].length - a[0].length);
const SIG = [...SIGNOS.map(s => [limpo(s.nome), s.id]), ...SIGNOS.map(s => [s.simbolo, s.id]),
  ...['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces', 'ari', 'tau', 'gem', 'can', 'leo', 'vir', 'lib', 'sco', 'sag', 'cap', 'aqu', 'pis'].map((n, i) => [n, SIGNOS[i % 12].id])].sort((a, b) => b[0].length - a[0].length);
const palavra = n => /[a-z]/.test(n) ? new RegExp(`(^|[^a-z])${n}(?![a-z])`) : new RegExp(n);
export function lerPosicoes(texto) {
  const posicoes = {}, ignoradas = [];
  for (const linha of texto.split(/\n/).map(l => l.trim()).filter(Boolean)) {
    const t = limpo(linha).replace(/\ufe0e|\ufe0f/g, '');
    const p = NOMES.find(([n]) => palavra(n).test(t)) ?? PONTOS.filter(x => x.simbolo.length === 1).map(x => [x.simbolo, x.id]).find(([n]) => t.includes(n));
    const resto = p ? t.replace(palavra(p[0]), ' ') : t, s = SIG.find(([n]) => palavra(n).test(resto)), n = resto.match(/\d+/g);
    if (!p || !s || !n || +n[0] > 29 || +(n[1] ?? 0) > 59) { ignoradas.push(linha); continue; }
    posicoes[p[1]] ??= { signo: s[1], grau: +n[0], minuto: +(n[1] ?? 0), retro: /(^|[\s\d'′"(])(r|rx|retro\w*|℞)\)?\s*$/.test(resto) };
  }
  return { posicoes, ignoradas };
}
