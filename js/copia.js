// Cópia de segurança: um texto com tudo o que está guardado (formato "mapa-astral-copia/1"), para levar para outro dispositivo ou para a página de calibração.
import * as V from './versoes.js';
import { pastas, pastaDe, trazerPastas } from './pessoas.js';
import { respostaValida } from './respostas.js';

export const fazerCopia = est => { const r = est.alg?.rascunho; return JSON.stringify({ formato: 'mapa-astral-copia/1', mapas: est.mapas, pastas: pastas(est), respostas: est.resp ?? [], versoes: (est.alg?.versoes ?? []).map(({ cal, ref, ...v }) => ({ formato: V.FORMATO, ...v })), ativa: est.alg?.ativa ?? null, ...(r && { rascunho: { de: r.de, facetas: r.facetas, regras: r.regras } }) }); };

/** Junta uma cópia ao que já existe, sem apagar nada. A versão em uso só vem se ainda não houver versões aqui. `calcular` confirma que cada pessoa tem dados que dão um mapa. Devolve o que veio, em palavras. */
export function trazerCopia(est, texto, calcular) {
  const c = JSON.parse(texto); if (!Array.isArray(c?.mapas)) throw new Error('Não é uma cópia.');
  for (const m of c.mapas) calcular(m);
  const versoes = (c.versoes ?? []).filter(v => typeof v?.id === 'string' && /^\w+$/.test(v.id)).map(v => ({ id: v.id, ...V.ler(v).ed })), rasc = c.rascunho && V.ler({ formato: V.FORMATO, ...c.rascunho }).ed;
  const para = trazerPastas(est, c.pastas); const primeira = !est.alg.versoes.length; let n = 0, q = 0, w = 0, d = 0; est.resp ??= [];
  for (const m of c.mapas) { const novo = { ...m, id: String(m.id), nome: String(m.nome) }, i = est.mapas.findIndex(x => x.id === novo.id); novo.pasta = para(m.pasta) ?? (est.mapas[i] && pastaDe(est, est.mapas[i])); if (!novo.pasta) delete novo.pasta; if (i < 0) est.mapas.push(novo); else est.mapas[i] = novo; n++; }
  for (const r of c.respostas ?? []) if (respostaValida(r) && !est.resp.some(x => x.id === r.id)) { est.resp.push(r); q++; }
  for (const v of versoes) if (!est.alg.versoes.some(x => x.id === v.id || V.igual(x, v))) { est.alg.versoes.push(v); w++; }
  if (primeira && est.alg.versoes.some(v => v.id === c.ativa)) est.alg.ativa = c.ativa;
  if (rasc && !est.alg.rascunho && !V.vazia(rasc)) { est.alg.rascunho = { de: est.alg.versoes.some(v => v.id === c.rascunho.de) ? c.rascunho.de : null, facetas: rasc.facetas, regras: rasc.regras }; d = 1; }
  const l = [[n, 'pessoa', 'pessoas'], [q, 'resposta', 'respostas'], [w, 'versão do algoritmo', 'versões do algoritmo'], [d, 'rascunho']].filter(x => x[0]).map(([k, a, b]) => `${k} ${k === 1 ? a : b}`);
  return l.length ? `Da cópia: ${l.join(', ')}.` : 'Já tinhas tudo o que está nesta cópia.';
}
