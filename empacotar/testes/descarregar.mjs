// Pede à página para gravar um ficheiro, como faz a exportação da app.
import { ligar } from './cdp.mjs';
const p = await ligar(process.argv[2]);
await p.correr(`(() => { const a = document.createElement('a'); a.download = 'teste-app.json'; a.href = URL.createObjectURL(new Blob(['{"ação":1}'], { type: 'application/json' })); a.click(); })()`);
p.fechar();
