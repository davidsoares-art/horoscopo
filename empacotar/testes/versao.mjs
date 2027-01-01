// Importa e escolhe uma versão do algoritmo na app instalada.
// node versao.mjs PORTA carregar            carrega em "Escolher ficheiro"
// node versao.mjs PORTA ficheiro CAMINHO    entrega o ficheiro sem passar pela janela do sistema
// node versao.mjs PORTA usar | confirmar    escolhe a versão importada | vê se continua em uso
import assert from 'node:assert/strict';
import { ligar, ate } from './cdp.mjs';
const [porta, passo, caminho] = process.argv.slice(2), p = await ligar(porta);
const EM_USO = `document.querySelector('[name=versao]:checked')?.closest('li').innerText`;
if (passo !== 'usar') await p.correr(`location.hash = 'algoritmo'`);
await ate(() => p.correr(`!!document.getElementById('alg-fich')`), 'o ecrã das versões');
if (passo === 'carregar') await p.correr(`document.addEventListener('change', e => { const f = e.target.files?.[0]; if (f) f.text().then(t => window.recebido = [f.name, f.size, t.slice(0, 80)], x => window.recebido = [f.name, f.size, 'erro: ' + x]); }, true); document.getElementById('alg-fich').click()`);
if (passo === 'ficheiro') {
  await p.pedir('DOM.enable'); const { root } = await p.pedir('DOM.getDocument');
  const { nodeId } = await p.pedir('DOM.querySelector', { nodeId: root.nodeId, selector: '#alg-fich' });
  await p.pedir('DOM.setFileInputFiles', { nodeId, files: [caminho] });
}
if (passo === 'usar') {
  const opcao = `[...document.querySelectorAll('[name=versao]')].find(r => r.closest('li').innerText.includes('Versão de teste'))`;
  const t0 = Date.now(); // importar refaz a calibração, que num emulador pode demorar
  try { await ate(() => p.correr(`!!${opcao}`), 'a versão importada', 60000); }
  catch (e) { console.log('ecrã:', await p.correr(`[JSON.stringify(window.recebido), location.hash, document.getElementById('aviso').innerText, document.querySelector('main').innerText.slice(0, 300)].join(' | ')`), p.erros); throw e; }
  console.log(`    importada ${Math.round((Date.now() - t0) / 1000)} s depois de escolher o ficheiro`);
  await p.correr(`${opcao}.click()`);
  await ate(async () => (await p.correr(EM_USO)).includes('Versão de teste') && (await p.correr(`JSON.parse(localStorage.getItem('mapa-astral:v1')).alg.ativa`)), 'a versão em uso', 20000);
  console.log('ok: importou uma versão do algoritmo de um ficheiro e passou a usá-la');
}
if (passo === 'confirmar') {
  assert.match(await ate(() => p.correr(EM_USO), 'a lista de versões'), /Versão de teste/);
  console.log('ok: a versão do algoritmo continua em uso depois de fechar e abrir');
}
assert.deepEqual(p.erros, []);
p.fechar();
