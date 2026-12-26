import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as V from '../js/versoes.js'; import * as M from '../personalidade/modelo.js'; import { analisar } from '../personalidade/motor.js'; import { CAL } from '../personalidade/calibracao.js';
const linhas = JSON.parse(fs.readFileSync(new URL('../dados/amostra.json', import.meta.url))); V.porAmostra(linhas);
const mapas = linhas.slice(0, 12).flatMap(l => [V.deLinha(l), V.deLinha(l, true)]), foto = () => JSON.stringify(mapas.map(m => analisar(m))), ini = foto(), base = { formato: V.FORMATO, base: M.VERSAO, nome: 't', facetas: {}, regras: { fora: [], novas: [] } }, nova = () => structuredClone(base);
test('voltar ao original dá exatamente o original', () => {
  const ed = nova(); V.mudar(ed, 'cordialidade', 'signos', 'leao', 4); V.mudar(ed, 'necessidades.espaco', 'pontos', 'mar', 3); ed.regras.fora.push(V.chaveRegra(M.REGRAS[0]));
  const cal = V.usar(ed); const f = foto(); assert.notEqual(f, ini); V.usar(null); assert.equal(foto(), ini);
  V.usar({ ...ed, cal: JSON.parse(JSON.stringify(cal)) }); assert.equal(foto(), f, 'a calibração guardada dá o mesmo'); V.usar(null);
});
test('mudar e desfazer não deixa rasto', () => {
  const ed = nova(); V.mudar(ed, 'ordem', 'signos', 'virgem', 1); V.mudar(ed, 'ordem', 'elem', 0, 2); V.mudar(ed, 'ordem', 'signos', 'virgem', 3); V.mudar(ed, 'ordem', 'elem', 0, 0); assert.ok(V.vazia(ed));
});
test('a recalibração mantém o 4 no meio', () => {
  const ed = nova(); for (const s of M.SIGNOS) V.mudar(ed, 'ordem', 'signos', s, s === 'leao' ? 5 : 2); V.mudar(ed, 'ordem', 'natureza', 'jup', 3); V.usar(ed);
  for (const sem of [false, true]) { const z = linhas.slice(0, 250).map(l => { const f = analisar(V.deLinha(l, sem)).facetas.find(f => f.id === 'ordem'); return f.z - f.ajuste; }), m = z.reduce((a, b) => a + b) / z.length; assert.ok(Math.abs(m) < .2, `média ${m}`); }
  V.usar(null);
});
test('tudo a dobrar numa característica quase não muda nada', () => { // só o ajuste por aspetos com ângulos e a escala mudam, e a calibração desconta-a
  const ed = nova(), o = V.original('ordem'); for (const c of ['signos', 'natureza', 'casas', 'sinais']) for (const k in o[c]) V.mudar(ed, 'ordem', c, k, o[c][k] * 2); for (const c of ['elem', 'modo']) o[c].forEach((v, i) => V.mudar(ed, 'ordem', c, i, v * 2));
  const val = () => mapas.map(m => analisar(m).facetas.find(f => f.id === 'ordem').valor), a = val(); V.usar(ed); const b = val(); V.usar(null); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < .35, `${v} ${b[i]}`));
});
test('regras: tirar e juntar', () => {
  const ed = nova(), r = ['alegria', 1, 'ordem', 1, 'teste']; assert.equal(V.problemaRegra(r, ed), ''); ed.regras.novas.push(r); assert.ok(V.problemaRegra(r, ed)); V.usar(ed);
  for (const m of mapas) { const f = Object.fromEntries(analisar(m).facetas.map(f => [f.id, f.z])); assert.ok(f.alegria + f.ordem < M.LIMITE + 1e-3); }
  V.usar(null); const t = M.TENSOES[0]; assert.match(V.problemaRegra([t.a[0], t.a[1], t.b[0], t.b[1], 'x'], ed), /tensão/); assert.equal(foto(), ini);
});
test('importar valida', () => {
  const ed = nova(); V.mudar(ed, 'ordem', 'signos', 'virgem', 1); ed.facetas.antiga = { signos: { leao: 1 } }; const r = V.ler(JSON.parse(JSON.stringify(ed))); assert.deepEqual(r.ignoradas, ['antiga']); assert.deepEqual(Object.keys(r.ed.facetas), ['ordem']);
  for (const mau of [{}, { ...ed, facetas: { ordem: { signos: { leao: 'x' } } } }, { ...ed, facetas: { ordem: { signos: { xpto: 1 } } } }, { ...ed, facetas: { ordem: { signos: { leao: 99 } } } }]) assert.throws(() => V.ler(mau));
  assert.throws(() => V.usar({ ...base, facetas: { ordem: Object.fromEntries([['elem', [0, 0, 0, 0]], ['modo', [0, 0, 0]], ...['signos', 'natureza', 'casas', 'sinais'].map(c => [c, Object.fromEntries(Object.keys(V.original('ordem')[c]).map(k => [k, 0]))]), ['tensao', 0]]) } }), /igual em todos/); assert.equal(foto(), ini);
});
