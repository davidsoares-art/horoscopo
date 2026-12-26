// Gera dados/amostra.json: nascimentos ao acaso (1940-2010), para recalibrar o modelo dentro da app quando se mudam pesos.
// Uso: node ferramentas/gerar-amostra.mjs
// Cada linha: 12 pontos x [longitude, velocidade], Ascendente, Meio do Céu, dias até ao meio-dia local e data juliana.
import fs from 'node:fs';
import { iniciar, mapaDeNascimento } from '../js/calculo.js';
const N = 700, IDS = ['sol', 'lua', 'mercurio', 'venus', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno', 'plutao', 'quiron', 'nodo_norte'];
await iniciar();
let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, z = n => String(n).padStart(2, '0'), R = (v, n) => +v.toFixed(n);
for (let i = 0; i < 9; i++) r();
const linhas = [];
while (linhas.length < N) {
  const d = new Date(Date.UTC(1940, 0, 1) + r() * (Date.UTC(2011, 0, 1) - Date.UTC(1940, 0, 1))), lat = 30 + r() * 26, lon = r() * 40 - 10;
  const m = mapaDeNascimento({ nome: '', data: d.toISOString().slice(0, 10), hora: `${z(d.getUTCHours())}:${z(d.getUTCMinutes())}`, local: { nome: '', lat, lon, fuso: 'UTC' }, casas: 'W', nodo: 'verdadeiro' });
  const p = id => m.pontos.find(x => x.id === id), t = Date.parse(m.nascimento.utc) / 864e5;
  linhas.push([...IDS.flatMap(id => [R(p(id).lon, 2), R(p(id).velocidade, 4)]), R(p('ascendente').lon, 2), R(p('meio_ceu').lon, 2), R(Math.floor(t) + .5 - lon / 360 - t, 4), R(t + 2440587.5, 3)]);
}
fs.writeFileSync(new URL('../dados/amostra.json', import.meta.url), JSON.stringify(linhas));
console.log(N, 'mapas');
