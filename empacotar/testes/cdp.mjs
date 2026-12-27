// Ligação mínima ao Chrome DevTools Protocol, igual no WebView2 e no WebView do Android.
export const espera = ms => new Promise(r => setTimeout(r, ms));
export async function ate(f, texto, ms = 60000) {
  const fim = Date.now() + ms; let erro;
  while (Date.now() < fim) { try { const r = await f(); if (r) return r; } catch (e) { erro = e; } await espera(500); }
  throw new Error(`Sem resposta: ${texto}${erro ? ` (${erro.message})` : ''}`);
}
export async function ligar(porta) {
  const alvo = await ate(async () => (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find(t => t.type === 'page' && /index\.html/.test(t.url)), 'a janela da app');
  const ws = new WebSocket(alvo.webSocketDebuggerUrl.replace(/ws:\/\/[^/]*/, `ws://127.0.0.1:${porta}`));
  await new Promise((r, x) => { ws.onopen = r; ws.onerror = () => x(new Error('ligação recusada')); });
  let n = 0; const espero = new Map(), erros = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.id) { const [r, x] = espero.get(m.id); espero.delete(m.id); m.error ? x(new Error(m.error.message)) : r(m.result); }
  };
  const pedir = (method, params = {}) => new Promise((r, x) => { espero.set(++n, [r, x]); setTimeout(() => x(new Error(`${method} não respondeu em 30 s`)), 30000).unref(); ws.send(JSON.stringify({ id: n, method, params })); });
  const correr = async expression => {
    const r = await pedir('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await pedir('Runtime.enable'); await pedir('Page.enable');
  return { pedir, correr, erros, fechar: () => ws.close() };
}
