// Carrega num campo de ficheiro, como faz a importação da app.
import { ligar } from './cdp.mjs';
const p = await ligar(process.argv[2]);
await p.correr(`(() => { const i = document.createElement('input'); i.type = 'file'; document.body.append(i); i.click(); })()`);
p.fechar();
