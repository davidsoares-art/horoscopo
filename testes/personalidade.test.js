import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { iniciar, mapaDeNascimento, mapaManual } from '../js/calculo.js'; import { analisar } from '../personalidade/motor.js'; import * as M from '../personalidade/modelo.js';
await iniciar();
const LX = { nome: 'Lisboa', lat: 38.71667, lon: -9.13333, fuso: 'Europe/Lisbon' }, base = { nome: 'x', data: '1990-05-15', local: LX }, val = r => r.facetas.map(f => +f.valor.toFixed(6));
test('a análise é estável e não depende do sistema de casas da app', () => {
  const a = analisar(mapaDeNascimento({ ...base, hora: '14:30' })), b = analisar(mapaDeNascimento({ ...base, hora: '14:30', casas: 'P' }));
  assert.deepEqual(val(a), val(b)); assert.equal(a.eixos.length, 12); assert.equal(a.semHora, false); assert.ok(a.facetas.every(f => f.conclusao.texto));
});
test('sem hora e com posições escritas', () => {
  const s = analisar(mapaDeNascimento({ ...base, hora: null })); assert.equal(s.semHora, true); assert.deepEqual(s.incertos.map(i => i.ponto), ['lua']);
  const m = analisar(mapaManual({ nome: 'x', posicoes: { sol: { signo: 'touro', grau: 12, minuto: 30 }, lua: { signo: 'leao', grau: 5 } } })); assert.equal(m.incertos.length, 0); assert.ok(m.emFalta.includes('mar'));
});
const org = process.env.MODELO ?? ''; // pasta do modelo original: MODELO=/caminho/ node --test
test('igual ao modelo original', { skip: !(org && fs.existsSync(org + 'motor.mjs')) && 'pasta do modelo indisponível' }, async () => {
  const o = await import(org + 'motor.mjs'), m = mapaDeNascimento({ ...base, hora: '14:30' }); assert.deepEqual(JSON.parse(JSON.stringify(analisar(m))), JSON.parse(JSON.stringify(o.analisar(m)))); assert.ok(M.VERSAO);
});
