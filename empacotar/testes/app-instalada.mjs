// Confirma que a app abre e guarda dados dentro do EXE ou do APK.
// node app-instalada.mjs PORTA PASTA_IMAGENS [--segunda]
import assert from 'node:assert/strict';
import { writeFileSync, mkdirSync } from 'node:fs';
import { ligar, ate } from './cdp.mjs';

const [porta, pasta, segunda] = process.argv.slice(2);
mkdirSync(pasta, { recursive: true });
const p = await ligar(porta);
const diz = t => console.log('ok:', t);
const foto = async nome => writeFileSync(`${pasta}/${nome}.jpg`, Buffer.from((await p.pedir('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).data, 'base64'));

try {
  await ate(() => p.correr(`document.readyState === 'complete' && !document.getElementById('espera') && document.getElementById('vista')?.innerText.includes('Sol')`), 'o cálculo das posições');
} catch (e) { await foto('falha'); console.log(await p.correr('document.body.innerText.slice(0, 600)'), p.erros); throw e; }
diz('a app abriu e calculou as posições');
console.log('   ', await p.correr('navigator.userAgent'), '| largura', await p.correr('innerWidth'), '| escala', await p.correr('devicePixelRatio'));
assert.match(await p.correr('navigator.userAgent'), /MapaAstralApp/);
assert.equal(await p.correr('isSecureContext'), true);
const texto = await p.correr(`document.getElementById('vista').innerText`);
for (const t of ['Sol', 'Lua', 'Quíron']) assert.ok(texto.includes(t), `falta ${t}`);
diz('a página inicial mostra os planetas');
assert.equal(await p.correr(`fetch('dados/locais/portugal.csv').then(r => r.text()).then(t => t.length > 1e6)`), true);
assert.equal(await p.correr(`fetch('nao-existe.js').then(r => r.status, () => 404)`), 404);
assert.equal(await p.correr(`document.fonts.load('16px Figtree').then(f => f.length > 0)`), true);
diz('listas de locais e letras vêm de dentro da app');

if (segunda) {
  assert.equal(await p.correr(`localStorage.getItem('teste-instalada')`), 'guardado');
  diz('os dados guardados continuam lá depois de fechar e abrir');
} else await p.correr(`localStorage.setItem('teste-instalada', 'guardado')`);

for (const v of ['pessoas', 'mapa', 'analise', 'personalidade', 'musica', 'algoritmo', 'copia']) {
  await p.correr(`location.hash = '${v}'`);
  await ate(() => p.correr(`location.hash === '#${v}' && document.querySelector('main').innerText.trim().length > 40`), `o ecrã ${v}`, 15000);
  if (!segunda) await foto(v);
}
await p.correr(`location.hash = 'ceu'`); await new Promise(r => setTimeout(r, 800)); await foto(segunda ? 'ceu-2' : 'ceu');
diz('todos os ecrãs abrem');
assert.deepEqual(p.erros, []);
diz('sem erros de JavaScript');
p.fechar();
