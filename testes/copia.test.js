import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { fazerCopia, trazerCopia } from '../js/copia.js'; import * as V from '../js/versoes.js'; import * as R from '../js/respostas.js'; import { analisar } from '../personalidade/motor.js';
const L = JSON.parse(fs.readFileSync(new URL('../dados/amostra.json', import.meta.url))), ok = () => { }, vazio = () => ({ mapas: [], alg: { ativa: null, versoes: [], rascunho: null } });
const mudanca = { facetas: { cordialidade: { signos: { gemeos: 2.5 } } }, regras: { fora: [], novas: [] } };
const cod = R.codificar({ respostas: Object.fromEntries(R.PERGUNTAS.map(p => [p.id, p.tipo === 'eixo' ? 1 : [p.opcoes[0].id]])), analise: analisar(V.deLinha(L[3])), dia: '2026-12-26', nome: 'Zé' });
const cheio = () => ({ mapas: [{ id: 'a', nome: 'Ana', pasta: 'g1' }], pastas: [{ id: 'g1', nome: 'Amigos' }], resp: [{ ...R.lerCodigos(cod).boas[0], recebida: '2026-12-26T10:00:00.000Z', pessoa: 'a' }],
  alg: { ativa: 'v1', versoes: [{ id: 'v1', formato: V.FORMATO, base: '3.2', nome: 'Um', porque: '', criada: '2026-12-26T09:00:00.000Z', ...structuredClone(mudanca), cal: { modelo: '3.2' } }], rascunho: { de: 'v1', facetas: { cordialidade: { signos: { gemeos: 3 } } }, regras: { fora: [], novas: [] }, vistos: ['x'] } } });
test('a cópia leva pessoas, pastas, respostas, versões e rascunho, e importar duas vezes não repete nada', () => {
  const t = fazerCopia(cheio()), e = vazio(); assert.equal(trazerCopia(e, t, ok), 'Da cópia: 1 pessoa, 1 resposta, 1 versão do algoritmo, 1 rascunho.');
  assert.deepEqual([e.mapas[0].pasta, e.pastas[0].nome, e.resp[0].pessoa, e.alg.versoes[0].id, e.alg.rascunho.de, e.alg.ativa], [e.pastas[0].id, 'Amigos', 'a', 'v1', 'v1', 'v1']); assert.deepEqual(e.alg.rascunho.facetas, { cordialidade: { signos: { gemeos: 3 } } }); assert.equal(e.alg.versoes[0].cal, undefined);
  trazerCopia(e, t, ok); assert.deepEqual([e.mapas, e.pastas, e.resp, e.alg.versoes].map(x => x.length), [1, 1, 1, 1]);
});
test('uma versão que já lá está com outro identificador não se repete, e o rascunho que existe fica', () => {
  const e = cheio(); e.alg.versoes[0].id = 'v9'; e.alg.rascunho.facetas.cordialidade.signos.gemeos = 1; trazerCopia(e, fazerCopia(cheio()), ok);
  assert.equal(e.alg.versoes.length, 1); assert.equal(e.alg.ativa, 'v1'); assert.equal(e.alg.rascunho.facetas.cordialidade.signos.gemeos, 1);
});
test('uma cópia estragada não muda nada; uma antiga, sem rascunho, serve', () => {
  const e = cheio(), antes = JSON.stringify(e), c = JSON.parse(fazerCopia(cheio())); c.versoes[0].facetas.cordialidade.signos.gemeos = 99; c.mapas.push({ id: 'b', nome: 'B' });
  assert.throws(() => trazerCopia(e, JSON.stringify(c), ok)); assert.equal(JSON.stringify(e), antes); assert.throws(() => trazerCopia(e, 'olá', ok));
  const v = JSON.parse(fazerCopia(cheio())); delete v.rascunho; const n = vazio(); trazerCopia(n, JSON.stringify(v), ok); assert.equal(n.alg.rascunho, null);
});
