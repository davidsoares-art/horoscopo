// Copia para empacotar/web/ só os ficheiros da app que vão dentro do APK e do EXE.
// O sw.js e o questionário para enviar a outras pessoas ficam só no site.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const destino = fileURLToPath(new URL('web', import.meta.url));
const levar = ['index.html', 'estilo.css', 'LICENSE', 'js', 'personalidade', 'dados', 'tipos', 'vendor', 'icones'];

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
for (const f of levar) cpSync(join(raiz, f), join(destino, f), { recursive: true });
console.log(`Ficheiros da app copiados para ${destino}`);
