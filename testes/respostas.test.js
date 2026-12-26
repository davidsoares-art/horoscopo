import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as R from '../js/respostas.js'; import { deLinha, paraLinha, deResposta } from '../js/versoes.js'; import { analisar } from '../personalidade/motor.js';
import { iniciar, mapaDeNascimento } from '../js/calculo.js'; await iniciar();
const L = JSON.parse(fs.readFileSync(new URL('../dados/amostra.json', import.meta.url)));
let s = 5; const r = n => Math.floor((s = s * 16807 % 2147483647) / 2147483647 * n);
const resp = () => Object.fromEntries(R.PERGUNTAS.map(p => { if (p.tipo === 'eixo') return [p.id, r(5) - 2]; const i = r(p.opcoes.length); return [p.id, r(2) ? [p.opcoes[i].id] : [p.opcoes[i].id, p.opcoes[(i + 1) % p.opcoes.length].id]]; }));
test('ida e volta do código, sem dados de nascimento', () => {
  const a = analisar(deLinha(L[3])), respostas = resp(), cod = R.codificar({ respostas, analise: a, dia: '2026-12-26', nome: 'Zé "ção"', conhecia: true }), { boas: [x], mas } = R.lerCodigos(`Olá! https://exemplo.pt/app/#r=${cod} obrigado`);
  assert.equal(mas, 0); assert.deepEqual(x.respostas, respostas); assert.equal(x.nome, 'Zé "ção"'); assert.equal(x.conhecia, true); assert.equal(x.posicoes, null); assert.equal(x.q, R.perfilDe(a)); assert.ok(cod.length < 700, String(cod.length));
  const cru = Buffer.from(cod.split('.')[1], 'base64url').toString(); assert.deepEqual(Object.keys(JSON.parse(cru)), ['m', 'd', 'n', 'r', 'q', 'h', 'k']);
  assert.equal(R.lerCodigos(cod.slice(0, -20)).boas.length, 0); assert.equal(R.lerCodigos(cod + '\n' + cod).boas.length, 1); assert.equal(R.lerCodigos('nada').mas, 0); assert.equal(R.lerCodigos(cod.slice(0, 60)).mas, 1);
  const c2 = R.codificar({ respostas, analise: a, dia: '2026-12-26', posicoes: paraLinha(mapaDeNascimento({ nome: 'x', data: '1990-05-15', hora: '14:30', local: { lat: 38.7, lon: -9.1, fuso: 'Europe/Lisbon' } })) }); assert.equal(R.lerCodigos(c2).boas[0].posicoes.length, 27);
});
test('respostas ao acaso ficam perto de 50 e respostas tiradas do mapa ficam em cima', () => {
  const certas = a => Object.fromEntries(R.PERGUNTAS.map(p => p.tipo === 'eixo' ? [p.id, { baixo: -2, meio: 0, alto: 2 }[[...a.eixos, ...a.facetas].find(f => f.id === p.id).conclusao.lado]] : [p.id, [a.escolhas.find(e => e.id === p.id).opcoes[0].id]]));
  const av = (f, n) => R.grupo(L.slice(0, n).map(l => { const a = analisar(deLinha(l)); return R.avaliar({ respostas: f(a) }, R.perfilDe(a), true); }));
  const acaso = av(resp, 40), certo = av(certas, 5); assert.ok(Math.abs(acaso.z) < 3, JSON.stringify(acaso.media)); assert.ok(certo.media > 99); assert.equal(acaso.perguntas.length, 24);
});
test('as posições enviadas dão a mesma análise que o mapa', () => {
  for (const hora of ['14:30', null]) { const m = mapaDeNascimento({ nome: 'x', data: '1990-05-15', hora, local: { lat: 38.7, lon: -9.1, fuso: 'Europe/Lisbon' } }), l = JSON.parse(JSON.stringify(paraLinha(m))); assert.equal(R.perfilDe(analisar(deResposta(l))), R.perfilDe(analisar(m))); }
});
