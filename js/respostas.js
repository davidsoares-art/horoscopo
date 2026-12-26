// Respostas ao questionário que outras pessoas enviam. Só o que a comparação precisa: nada de data, hora ou local de nascimento.
// Código: "MQ1." + base64url de JSON + "." + soma de controlo.
//   {m versão do modelo, d dia da resposta, n nome ou alcunha (opcional), r respostas, q o que o mapa dizia, h sabia a hora, k já conhecia o resultado, p posições (só se a pessoa aceitar)}
import { PERGUNTAS, perfil, escrever, lerPerfil, comparar, completa, pontos } from '../personalidade/questionario.js';
import { VERSAO_REF, COM_HORA, SEM_HORA } from '../personalidade/referencia.js';

const PRE = 'MQ1.', N = PERGUNTAS.length;
const b64 = t => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const de64 = t => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const soma = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
/** Eixos: 0 a 4. Escolhas: o número das opções. Uma parte por pergunta, separadas por pontos. */
const juntar = r => PERGUNTAS.map(p => p.tipo === 'eixo' ? r[p.id] + 2 : r[p.id].map(o => p.opcoes.findIndex(x => x.id === o)).join('')).join('.');
function separar(t) {
  const xs = String(t).split('.'); if (xs.length !== N) throw 0;
  return Object.fromEntries(PERGUNTAS.map((p, i) => {
    if (p.tipo === 'eixo') { if (!/^[0-4]$/.test(xs[i])) throw 0; return [p.id, xs[i] - 2]; }
    const l = [...xs[i]].map(c => p.opcoes[+c]?.id); if (l.length < 1 || l.length > 2 || l.includes(undefined) || l[0] === l[1]) throw 0; return [p.id, l];
  }));
}
/** Posições do mapa numa linha igual às de dados/amostra.json, sem data. */
const linhaValida = p => Array.isArray(p) && p.length === 27 && p.every((v, i) => (v === null && (i === 24 || i === 25)) || (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 361));

export function codificar({ respostas, analise, dia, nome, conhecia, posicoes }) {
  const j = JSON.stringify({ m: analise.versao, d: dia, ...(nome && { n: nome.slice(0, 40) }), r: juntar(respostas), q: escrever(perfil(analise)), h: analise.semHora ? 0 : 1, k: conhecia ? 1 : 0, ...(posicoes && { p: posicoes }) }), c = b64(j);
  return PRE + c + '.' + soma(c);
}
function descodificar(cod) {
  const [, c, s] = cod.split('.'); if (soma(c) !== s) throw 0;
  const x = JSON.parse(de64(c)), eixos = PERGUNTAS.filter(p => p.tipo === 'eixo').length, tam = eixos + PERGUNTAS.reduce((t, p) => t + (p.opcoes?.length ?? 0), 0);
  if (typeof x.q !== 'string' || !/^\d+$/.test(x.q) || x.q.length !== tam || !/^\d{4}-\d\d-\d\d$/.test(x.d) || (x.p && !linhaValida(x.p))) throw 0;
  return { id: 'r' + s, modelo: String(x.m).slice(0, 12), dia: x.d, nome: String(x.n ?? '').slice(0, 40), respostas: separar(x.r), q: x.q, comHora: !!x.h, conhecia: !!x.k, posicoes: x.p ?? null };
}
/** Apanha todos os códigos num texto, mesmo no meio de mensagens ou de ligações. */
export function lerCodigos(texto) {
  const t = String(texto), todos = t.match(/MQ1\.[\w-]+\.[a-z0-9]+/g) ?? [], cs = [...new Set(todos)], boas = [];
  let mas = (t.match(/MQ1/g) ?? []).length - todos.length; // cortados a meio
  for (const c of cs) try { boas.push(descodificar(c)); } catch { mas++; }
  return { boas, mas };
}

/** Uma resposta vinda de uma cópia de segurança. */
export function respostaValida(r) { try { separar(juntar(r.respostas)); return /^r[a-z0-9]+$/.test(r.id) && /^\d{4}-\d\d-\d\d$/.test(r.dia) && Number.isFinite(Date.parse(r.recebida)) && typeof r.q === 'string' && lerPerfil(r.q).flat().every(Number.isInteger) && (!r.posicoes || linhaValida(r.posicoes)); } catch { return false; } }

/** O acaso contra o qual se compara: um perfil por mapa ao acaso. Vale só para a versão que o gerou. */
export const ACASO = { versao: VERSAO_REF, com: COM_HORA, sem: SEM_HORA };
export const perfilDe = a => escrever(perfil(a));
const comp = (r, q, acaso) => { const c = comparar(r.respostas, lerPerfil(q), acaso), f = acaso.map(lerPerfil); return { ...c, esperado: PERGUNTAS.map((p, i) => f.reduce((s, x) => s + pontos(p, r.respostas[p.id], x[i]), 0) / f.length) }; };
export const avaliar = (r, q, comHora, acaso = ACASO) => comp(r, q, comHora ? acaso.com : acaso.sem);

/** Junta várias pessoas. `media` é a percentagem média de mapas ao acaso que ficam abaixo (50 é o acaso); `z` diz quantos erros-padrão acima de 50. */
export function grupo(avs) {
  const n = avs.length; if (!n) return null;
  const media = avs.reduce((s, a) => s + a.acima, 0) / n, z = (media - 50) / (28.87 / Math.sqrt(n));
  const perguntas = PERGUNTAS.map((p, i) => ({ p, acertou: avs.reduce((s, a) => s + a.itens[i].pontos, 0) / n, acaso: avs.reduce((s, a) => s + a.esperado[i], 0) / n })).map(x => ({ ...x, dif: x.acertou - x.acaso })).sort((a, b) => b.dif - a.dif);
  return { n, media, z, perguntas };
}
export { PERGUNTAS, completa };
