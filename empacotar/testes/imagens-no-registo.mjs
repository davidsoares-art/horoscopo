// Escreve as imagens dos testes no registo, em base64, para se verem sem descarregar nada.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
const pasta = process.argv[2];
if (existsSync(pasta)) for (const f of readdirSync(pasta).filter(f => /^(ecra|falha|gravar|mapa|ceu)\b/.test(f))) {
  console.log(`IMAGEM ${f}`);
  for (const l of readFileSync(`${pasta}/${f}`).toString('base64').match(/.{1,4000}/g)) console.log(l);
  console.log('FIM');
}
