import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { iniciar, mapaDeNascimento, mapaManual, dif } from '../js/calculo.js'; import { paraUtc } from '../js/tempo.js'; import { analisar } from '../js/analise.js'; import { lerPosicoes } from '../js/colar.js'; import { lerCsv, procurar, rotulo, zonaDe, ZONAS } from '../js/lugares.js'; import { SIGNOS, PONTOS } from '../js/constantes.js';
await iniciar();
const LX = { nome: 'Lisboa', lat: 38.71667, lon: -9.13333, fuso: 'Europe/Lisbon' }, L = (s, g, m) => SIGNOS.findIndex(x => x.id === s) * 30 + g + m / 60;
const P = m => Object.fromEntries(m.pontos.map(p => [p.id, p]));
// Fernando Pessoa, posições publicadas pelo astro-seek.com (hora arredondada a 15:57 UT, por isso os ângulos têm margem de 0,1°).
test('coincide com um mapa publicado', () => {
  const m = mapaDeNascimento({ nome: 'x', data: '1888-06-13', hora: '15:20', local: LX, casas: 'P', nodo: 'medio' }), p = P(m);
  const ref = { sol: ['gemeos', 22, 59], lua: ['leao', 8, 26], mercurio: ['caranguejo', 17, 19], venus: ['gemeos', 15, 16], marte: ['balanca', 14, 54], jupiter: ['escorpiao', 28, 47], saturno: ['leao', 4, 4], urano: ['balanca', 13, 8], neptuno: ['gemeos', 0, 39], plutao: ['gemeos', 4, 55], quiron: ['caranguejo', 2, 40], nodo_norte: ['leao', 2, 31], fortuna: ['sagitario', 19, 37], ascendente: ['escorpiao', 4, 10], meio_ceu: ['leao', 10, 3] };
  for (const [k, r] of Object.entries(ref)) assert.ok(Math.abs(dif(p[k].lon, L(...r))) < (['ascendente', 'meio_ceu', 'fortuna'].includes(k) ? .1 : .025), k);
  [['sagitario', 2, 47], ['capricornio', 5, 17]].forEach((r, i) => assert.ok(Math.abs(dif(m.casas[i + 1].lon, L(...r))) < .1));
});
test('hora legal portuguesa histórica', () => {
  for (const [d, o] of [['1900-06-01', -2205], ['1970-01-15', 3600], ['1977-01-15', 0], ['1993-07-15', 7200], ['1997-01-15', 0]]) assert.equal(paraUtc(d, '12:00', 'Europe/Lisbon').diferenca, o, d);
  assert.match(paraUtc('2023-10-29', '01:30', 'Europe/Lisbon').aviso, /duas vezes/); assert.match(paraUtc('2023-03-26', '01:30', 'Europe/Lisbon').aviso, /não existiu/);
  assert.throws(() => paraUtc('2023-02-30', '12:00', 'Europe/Lisbon'));
});
test('sem hora: nada que dependa dela, e signo incerto assinalado', () => {
  const m = mapaDeNascimento({ nome: 'x', data: '1990-05-15', hora: null, local: LX }), p = P(m);
  assert.equal(p.ascendente ?? p.meio_ceu ?? p.fortuna ?? m.casas ?? m.hemisferios ?? m.secto, null); assert.deepEqual(p.lua.signosPossiveis, ['capricornio', 'aquario']);
  assert.equal(Object.values(m.elementos).reduce((s, d) => s + d.contagem, 0), 9); assert.ok(m.tabela.terra.capricornio.some(x => x.id === 'lua' && !x.certo) && m.tabela.ar.aquario.some(x => x.id === 'lua'));
});
test('entrada manual reproduz o mapa calculado', () => {
  const a = mapaDeNascimento({ nome: 'x', data: '1990-05-15', hora: '14:30', local: LX, casas: 'P' }), pos = {}, c = {};
  const q = x => { const t = Math.floor(x.grau * 60 + 1e-6); return { signo: x.signo, grau: Math.floor(t / 60), minuto: t % 60 }; };
  for (const p of a.pontos) if (!['nodo_sul', 'fortuna'].includes(p.id)) pos[p.id] = { ...q(p), retro: p.retrogrado }; for (const k of [2, 3, 11, 12]) c[k] = q(a.casas[k - 1]);
  const b = mapaManual({ nome: 'x', posicoes: pos, cuspides: c }); assert.equal(b.pontos.length, 16); const pb = P(b);
  for (const p of a.pontos) { assert.ok(Math.abs(dif(p.lon, pb[p.id].lon)) < .06, p.id); assert.equal(p.casa, pb[p.id].casa, p.id); }
  assert.equal(b.secto, a.secto); assert.deepEqual(mapaManual({ nome: 'y', posicoes: { sol: { signo: 'leao', grau: 3 } } }).emFalta.length, 15);
  assert.throws(() => mapaManual({ posicoes: { sol: { signo: 'leao', grau: 30 } } }));
});
test('colar posições em português e inglês', () => {
  const { posicoes: p, ignoradas } = lerPosicoes("Sol 12°30' Touro\nMoon 5 Leo 20\nMercury in Aries 3°07' R\nAsc: 3 Virgem 10\nNorth Node 10°15' Aquarius\nolá");
  assert.deepEqual(p.sol, { signo: 'touro', grau: 12, minuto: 30, retro: false }); assert.deepEqual(p.lua, { signo: 'leao', grau: 5, minuto: 20, retro: false }); assert.equal(p.mercurio.retro, true); assert.equal(p.ascendente.signo, 'virgem'); assert.equal(p.nodo_norte.signo, 'aquario'); assert.deepEqual(ignoradas, ['olá']);
});
test('locais', () => {
  const D = Object.fromEntries(Object.keys(ZONAS).map(z => [z, lerCsv(fs.readFileSync(new URL(`../dados/locais/${z}.csv`, import.meta.url), 'utf8'), z)])), f = (z, q) => rotulo(procurar(D[z], q)[0]);
  const casos = [
    ['portugal', 'lisboa', 'Lisboa, Portugal'], ['portugal', 'guimar', 'Guimarães, Braga, Portugal'], ['portugal', 'porto', 'Porto, Portugal'], ['portugal', 'evora', 'Évora, Portugal'], ['portugal', 'ponta delgada', 'Ponta Delgada, Ilha de São Miguel, Portugal'],
    ['portugal', 'damaia', 'Damaia, Amadora, Lisboa, Portugal'], ['portugal', 'póvoa, arouca', 'Póvoa, Arouca, Aveiro, Portugal'], ['portugal', 'póvoa arouca', 'Póvoa, Arouca, Aveiro, Portugal'], ['portugal', 'paderne, albufeira', 'Paderne, Albufeira, Faro, Portugal'],
    ['brasil', 'são paulo', 'São Paulo, SP, Brasil'], ['leste', 'kiev', 'Quieve, Ucrânia'], ['leste', 'cracovia', 'Cracóvia, Polónia'], ['medio-oriente', 'bagdade', 'Bagdade, Iraque'], ['asia-sul', 'bangalore', 'Bangalore, Índia'], ['outros', 'londres', 'Londres, Reino Unido'], ['outros', 'luanda', 'Luanda, Angola'],
  ];
  for (const [z, q, r] of casos) assert.equal(f(z, q), r);
  assert.equal(procurar(D.portugal, 'ponta delgada')[0].fuso, 'Atlantic/Azores'); assert.equal(procurar(D.portugal, 'funchal')[0].fuso, 'Atlantic/Madeira'); assert.ok(procurar(D.portugal, 'póvoa').mais > 0);
  for (const [z, d] of Object.entries(D)) for (const l of d) { const r = rotulo(l); if (!l.fuso || !Number.isFinite(l.lat + l.lon) || /undefined|~/.test(r) || zonaDe(r) !== z) assert.fail(`${z}: ${r}`); }
  assert.equal(zonaDe('Coimbra, Portugal'), 'portugal'); assert.equal(zonaDe('Paris, França'), 'outros'); assert.equal(zonaDe(''), 'portugal');
});
test('300 mapas aleatórios: somas certas e análise sem falhas', () => {
  let s = 11; const r = n => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * n), z = n => String(n).padStart(2, '0');
  for (let i = 0; i < 300; i++) {
    const m = mapaDeNascimento({ nome: 'x', data: `${1850 + r(250)}-${z(1 + r(12))}-${z(1 + r(28))}`, hora: i % 4 ? `${z(r(24))}:${z(r(60))}` : null, local: { ...LX, lat: r(140) - 70 }, casas: 'PWKEORC'[i % 7] });
    if (m.casas) { const h = m.hemisferios; assert.equal(h.acima.length + h.abaixo.length, 10); assert.equal(h.quadrantes.flat().length, 10); assert.ok(m.pontos.every(p => p.tipo === 'angulo' || (p.casa >= 1 && p.casa <= 12))); assert.equal(Object.values(m.elementos).reduce((a, d) => a + d.contagem, 0), 10); }
    assert.doesNotMatch(JSON.stringify(analisar(m)), /undefined|NaN|null|\[object/);
  }
});
