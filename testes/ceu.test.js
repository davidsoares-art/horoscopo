import test from 'node:test'; import assert from 'node:assert/strict';
import { iniciar, ceuEm, entradaDaLua, mapaDeNascimento, dif } from '../js/calculo.js';
import { criarPasta, pastaDe, trazerPastas } from '../js/pessoas.js';
await iniciar();
const P = m => Object.fromEntries(m.pontos.map(p => [p.id, p]));
test('o céu num instante é igual ao mapa feito para esse instante', () => {
  const a = P(ceuEm(Date.UTC(2026, 11, 27, 0, 5))), b = P(mapaDeNascimento({ nome: 'x', data: '2026-12-27', hora: '09:05', local: { nome: 'Tóquio', lat: 35.7, lon: 139.7, fuso: 'Asia/Tokyo' } }));
  for (const i of Object.keys(a)) assert.ok(Math.abs(dif(a[i].lon, b[i].lon)) < 1e-5, i); assert.equal(a.ascendente, undefined);
});
test('o Sol chega a Carneiro e a Capricórnio à hora publicada dos equinócios e solstícios', () => {
  // USNO: equinócio de março de 2026 a 20, 14:46 UT; solstício de dezembro de 2026 a 21, 20:50 UT.
  assert.ok(Math.abs(dif(P(ceuEm(Date.UTC(2026, 2, 20, 14, 46))).sol.lon, 0)) < .001); assert.ok(Math.abs(dif(P(ceuEm(Date.UTC(2026, 11, 21, 20, 50))).sol.lon, 270)) < .001);
});
test('a entrada da Lua no signo seguinte cai na fronteira', () => {
  for (let d = 0; d < 30; d += 3) { const ms = Date.UTC(2026, 11, 1 + d, 7), e = entradaDaLua(ms), l = P(ceuEm(e.ms)).lua; assert.ok(e.ms > ms && e.ms - ms < 2.8 * 864e5); assert.equal(l.signo, e.signo); assert.ok(l.grau < .001); }
});
test('pastas: nomes repetidos, pasta que já não existe e cópia de outro dispositivo', () => {
  const est = { mapas: [] }, a = criarPasta(est, ' Família '); assert.equal(criarPasta(est, 'família'), a); assert.throws(() => criarPasta(est, '  '));
  assert.equal(pastaDe(est, { pasta: a }), a); assert.equal(pastaDe(est, { pasta: 'zz' }), ''); assert.equal(pastaDe(est, {}), '');
  const para = trazerPastas(est, [{ id: 'g9', nome: 'Família' }, { id: 'g8', nome: 'Amigos' }, { id: 3 }]); assert.equal(para('g9'), a); assert.equal(est.pastas.length, 2); assert.equal(pastaDe(est, { pasta: para('g8') }), para('g8')); assert.equal(para(undefined), undefined);
});
