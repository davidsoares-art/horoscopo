import test from 'node:test'; import assert from 'node:assert/strict';
import { iniciar, mapaDeNascimento } from '../js/calculo.js'; import { analisar } from '../personalidade/motor.js'; import { pedido, relatorio } from '../js/musica.js';
await iniciar();
const e = { nome: 'Rita Teste', genero: 0, data: '1990-05-15', hora: '14:30', local: { nome: 'Lisboa', lat: 38.71667, lon: -9.13333, fuso: 'Europe/Lisbon' } }, m = mapaDeNascimento(e), r = analisar(m);
test('o texto leva o pedido e a análise, sem dados de nascimento', () => {
  const t = pedido(e, m, r);
  for (const x of ['Rita Teste', 'no feminino', '[Chorus]', '## O que mais distingue', '## Amor', '## Temperamento']) assert.ok(t.includes(x), x);
  assert.doesNotMatch(t, /1990|14:30|Lisboa|undefined|null|NaN|[{}|]/);
});
test('atração e desejo só entram quando se pede', () => {
  const sem = relatorio(e, m, r), com = relatorio(e, m, r, { intimo: true });
  assert.doesNotMatch(sem, /## Rosto e corpo|## Desejo e tensão|O que lhe acende|tensão sexual/); assert.match(com, /## Rosto e corpo/); assert.match(com, /## Desejo e tensão/);
});
test('as notas e o estilo entram no pedido; sem hora também funciona', () => {
  const t = pedido({ ...e, musica: { notas: 'Ri-se alto.', estilo: 'fado' } }, m, r); assert.match(t, /vale mais do que o relatório[^\n]*\nRi-se alto\./); assert.match(t, /Estilo que eu quero: fado\./);
  const s = mapaDeNascimento({ ...e, hora: null }); assert.match(pedido({ ...e, genero: undefined }, s, analisar(s)), /Sem hora de nascimento/);
});
