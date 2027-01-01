// Experimenta a aba Música na app instalada.
// node musica.mjs PORTA copiar | focar | colado | guardar
import assert from 'node:assert/strict';
import { ligar, ate, espera } from './cdp.mjs';
const [porta, passo] = process.argv.slice(2), p = await ligar(porta);
if (passo === 'copiar') {
  await p.correr(`location.hash = 'musica'`);
  await ate(() => p.correr(`document.getElementById('mu-texto')?.value.includes('# Relatório: Fernando Pessoa')`), 'o relatório', 30000);
  await p.pedir('Page.bringToFront'); await espera(500);
  await p.correr(`document.getElementById('mu-copiar').click()`);
  const aviso = await ate(() => p.correr(`document.getElementById('aviso').innerText`), 'o aviso de copiado', 10000);
  assert.match(aviso, /^Copiado/, `aviso: ${aviso}`);
  console.log(`ok: o botão de copiar funcionou (${await p.correr(`document.getElementById('mu-texto').value.length`)} caracteres)`);
}
if (passo === 'focar') await p.correr(`document.getElementById('mu-notas').focus()`);
if (passo === 'colado') {
  await ate(() => p.correr(`document.getElementById('mu-notas').value.startsWith('Escreve a letra de uma música')`), 'o texto colado', 15000);
  await p.correr(`(() => { const n = document.getElementById('mu-notas'); n.value = ''; n.oninput(); })()`);
  console.log('ok: o texto copiado cola-se');
}
if (passo === 'guardar') await p.correr(`document.getElementById('mu-fich').click()`);
assert.deepEqual(p.erros, []);
p.fechar();
