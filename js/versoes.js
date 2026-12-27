// Versões do algoritmo feitas dentro da app. Uma edição guarda só as diferenças face ao modelo original (formato "modelo-edicao/1"):
//   {formato, base, nome, porque, criada, facetas:{id:{pontos,signos,natureza,casas,sinais: só o que mudou; elem,modo: a linha toda; tensao,nome,baixo,alto,texto}},
//    regras:{fora:['a+|b-'], novas:[[a,sa,b,sb,porque]]}}
// usar(edicao) troca as características no modelo em memória e recalibra só essas, com os 700 mapas de dados/amostra.json.
import * as M from '../personalidade/modelo.js';
import { CAL } from '../personalidade/calibracao.js';
import { contribuicoes, refazerChoques, analisar, preparar, _interno } from '../personalidade/motor.js';
import { lilitMedia } from '../personalidade/pontos.js';

export const FORMATO = 'modelo-edicao/1';
export const MAPAS = { pontos: [0, 6], signos: [-6, 6], natureza: [-6, 6], casas: [-6, 6], sinais: [-6, 6] }, LINHAS = { elem: 4, modo: 3 }, TEXTOS = ['nome', 'baixo', 'alto', 'texto'];
const copia = x => structuredClone(x), listas = [M.FACETAS, M.TEMPERAMENTO, M.ESCALAS, ...M.ESCOLHAS.map(e => e.opcoes)];
const ORIG = new Map(M.FACETAS.map(f => [f.id, f])), REGRAS0 = [...M.REGRAS], CAL0 = copia({ facetas: CAL.facetas, dominios: CAL.dominios, eixos: CAL.eixos });
export const original = id => ORIG.get(id);
export const chaveRegra = ([a, sa, b, sb]) => [a + (sa > 0 ? '+' : '-'), b + (sb > 0 ? '+' : '-')].sort().join('|');
export const regrasDe = id => REGRAS0.filter(r => r[0] === id || r[2] === id);
export const vazia = ed => !ed || (!Object.keys(ed.facetas ?? {}).length && !ed.regras?.fora?.length && !ed.regras?.novas?.length);
/** A mesma versão, mesmo que tenha outro identificador noutro dispositivo. */
export const igual = (a, b) => JSON.stringify([a.nome, a.criada, a.facetas, a.regras]) === JSON.stringify([b.nome, b.criada, b.facetas, b.regras]);
export const contar = ed => Object.keys(ed?.facetas ?? {}).length + (ed?.regras?.fora?.length ?? 0) + (ed?.regras?.novas?.length ?? 0);

/** A característica com as mudanças da edição. */
export function editada(id, ed) {
  const o = ORIG.get(id), d = ed?.facetas?.[id]; if (!d) return o;
  const f = { ...o };
  for (const k in MAPAS) if (d[k]) { f[k] = { ...o[k], ...d[k] }; for (const x in f[k]) if (!f[k][x]) delete f[k][x]; }
  for (const k of [...Object.keys(LINHAS), ...TEXTOS, 'tensao']) if (d[k] !== undefined) f[k] = copia(d[k]);
  return f;
}
/** Guarda um valor na edição, ou tira-o se for igual ao original. `chave` é o planeta, signo ou casa, ou a posição em elem e modo. */
export function mudar(ed, id, campo, chave, valor) {
  const o = ORIG.get(id), d = (ed.facetas ??= {})[id] ??= {};
  if (campo in MAPAS) { const m = d[campo] ??= {}; if ((o[campo][chave] ?? 0) === valor) delete m[chave]; else m[chave] = valor; if (!Object.keys(m).length) delete d[campo]; }
  else if (campo in LINHAS) { const l = [...(d[campo] ?? o[campo])]; l[chave] = valor; if (l.every((v, i) => v === o[campo][i])) delete d[campo]; else d[campo] = l; }
  else if (valor === (o[campo] ?? 0)) delete d[campo]; else d[campo] = valor;
  if (!Object.keys(d).length) delete ed.facetas[id];
}

/** Lê uma edição vinda de fora: devolve-a só com campos conhecidos, ou explica porque não serve. */
export function ler(x) {
  if (x?.formato !== FORMATO) throw new Error('Esse texto não é uma versão do algoritmo.');
  const ed = { formato: FORMATO, base: String(x.base ?? ''), nome: String(x.nome ?? 'Versão importada').slice(0, 80), porque: String(x.porque ?? '').slice(0, 2000), criada: Number.isFinite(Date.parse(x.criada)) ? new Date(x.criada).toISOString() : new Date().toISOString(), facetas: {}, regras: { fora: [], novas: [] } };
  const n = (v, [a, b], onde) => { if (typeof v !== 'number' || !(v >= a && v <= b)) throw new Error(`Valor inválido em ${onde}.`); return v; };
  const chaves = { pontos: k => k in M.PONTOS, natureza: k => k in M.PONTOS, signos: k => M.SIGNOS.includes(k), casas: k => +k >= 1 && +k <= 12, sinais: k => SINAIS.has(k) }, ignoradas = [];
  for (const [id, d] of Object.entries(x.facetas ?? {})) {
    if (!ORIG.has(id)) { ignoradas.push(id); continue; }
    const c = {};
    for (const k in MAPAS) if (d[k]) c[k] = Object.fromEntries(Object.entries(d[k]).map(([q, v]) => { if (!chaves[k](q)) throw new Error(`Não conheço "${q}" em ${id}.`); return [q, n(v, MAPAS[k], id)]; }));
    for (const k in LINHAS) if (d[k]) { if (!Array.isArray(d[k]) || d[k].length !== LINHAS[k]) throw new Error(`Valor inválido em ${id}.`); c[k] = d[k].map(v => n(v, [-8, 8], id)); }
    if (d.tensao !== undefined) c.tensao = n(d.tensao, [-1, 1], id);
    for (const k of TEXTOS) if (typeof d[k] === 'string') c[k] = d[k].slice(0, 400);
    if (!Object.keys(editada(id, { facetas: { [id]: c } }).pontos).length) throw new Error(`${id} ficou sem planetas.`);
    if (Object.keys(c).length) ed.facetas[id] = c;
  }
  const ks = new Set(REGRAS0.map(chaveRegra));
  for (const k of x.regras?.fora ?? []) ks.has(k) ? ed.regras.fora.push(k) : ignoradas.push(String(k));
  for (const r of x.regras?.novas ?? []) { const erro = problemaRegra(r, ed); if (erro) throw new Error(erro); ed.regras.novas.push([r[0], Math.sign(r[1]), r[2], Math.sign(r[3]), String(r[4]).slice(0, 300)]); }
  return { ed, ignoradas };
}
export const SINAIS = new Set(M.FACETAS.flatMap(f => Object.keys(f.sinais)));
/** Uma regra nova não pode repetir outra nem proibir um par que o modelo explica (TENSOES). */
export function problemaRegra(r, ed) {
  if (!Array.isArray(r) || !ORIG.has(r[0]) || !ORIG.has(r[2]) || !r[1] || !r[3] || !r[4]) return 'A regra precisa de duas características e de uma razão.';
  if (r[0].split('.')[0] === r[2].split('.')[0]) return 'Escolhe duas características diferentes.';
  if ([r[0], r[2]].some((id, i) => id.includes('.') && r[1 + 2 * i] < 0)) return 'Nas opções de uma lista, a regra só pode ser sobre aparecer em primeiro.';
  const k = chaveRegra(r);
  if (REGRAS0.some(x => chaveRegra(x) === k) || ed?.regras?.novas?.some(x => chaveRegra(x) === k)) return 'Já existe uma regra para esse par.';
  if (M.TENSOES.some(t => chaveRegra([t.a[0], t.a[1] ?? 1, t.b[0], t.b[1] ?? 1]) === k)) return 'O modelo já explica esse par como uma tensão possível na mesma pessoa.';
  return '';
}

/* ---------- Calibração ---------- */
const IDS = ['sol', 'lua', 'mer', 'ven', 'mar', 'jup', 'sat', 'ura', 'nep', 'plu', 'qui', 'nn'];
/** Uma linha da amostra, ou da resposta de alguém, como mapa para o motor. */
export function deLinha(l, sem = false) {
  const dt = sem ? l[26] : 0, pontos = Object.fromEntries(IDS.map((id, i) => [id, { lon: ((l[2 * i] + l[2 * i + 1] * dt) % 360 + 360) % 360, vel: l[2 * i + 1] }]));
  pontos.lil = { lon: lilitMedia(l[27] + dt) };
  return sem ? { pontos, horaConhecida: false } : { pontos, asc: l[24], mc: l[25], horaConhecida: true };
}
/** Posições de alguém numa linha curta, sem data: 12 pontos com velocidade, Ascendente, Meio do Céu e Lilith. */
export const paraLinha = m => { const q = preparar(m), R = (v, n) => v == null ? 0 : +v.toFixed(n); return [...IDS.flatMap(id => [R(q.pontos[id]?.lon, 2), R(q.pontos[id]?.vel, 4)]), ...['asc', 'mc'].map(a => q[a] ? R(q[a].lon, 2) : null), R(q.pontos.lil?.lon, 2)]; };
export function deResposta(l) {
  const pontos = Object.fromEntries(IDS.map((id, i) => [id, { lon: l[2 * i], vel: l[2 * i + 1] }])); pontos.lil = { lon: l[26] };
  return { pontos, ...(l[24] != null && { asc: { lon: l[24] }, mc: { lon: l[25] } }), horaConhecida: l[24] != null, percorrerDia: l[24] == null };
}
let linhas = null, inst = null;
export const porAmostra = l => { linhas = l; inst = null; };
export async function carregarAmostra() {
  if (!linhas) { const r = await fetch(new URL('../dados/amostra.json', import.meta.url)); if (!r.ok) throw new Error('Não consegui abrir a amostra de mapas.'); porAmostra(await r.json()); }
}
const instantes = () => inst ??= { com: linhas.map(l => _interno.instantes(deLinha(l))), sem: linhas.map(l => _interno.instantes(deLinha(l, true))) };
const med = x => x.reduce((a, b) => a + b, 0) / x.length, dp = x => { const m = med(x); return Math.sqrt(med(x.map(v => (v - m) ** 2))); };
const cor = (x, y) => { const a = med(x), b = med(y), d = dp(x) * dp(y); return d ? med(x.map((v, i) => (v - a) * (y[i] - b))) / d : 0; };
const soma = cs => cs.reduce((s, c) => s + c.v, 0), DIG = .25, ehDig = c => c.tipo === 'sinal' && c.sinal.startsWith('dig.');
function limiteDig(f) {
  if (!Object.keys(f.sinais).some(k => k.startsWith('dig.'))) return 1;
  const cs = instantes().com.map(i => contribuicoes(f, i, CAL.K, 1)), D = cs.map(c => soma(c.filter(ehDig))), O = cs.map(c => soma(c.filter(x => !ehDig(x)))), b = med(D);
  const parte = m => { const t = O.map((v, i) => v + m * D[i]), a = med(t), v = dp(t) ** 2; return v ? med(t.map((q, i) => (q - a) * m * (D[i] - b))) / v : 0; };
  if (parte(1) <= DIG) return 1;
  let a = 0, z = 1; for (let i = 0; i < 14; i++) { const m = (a + z) / 2; parte(m) > DIG ? z = m : a = m; } return a;
}
const brutos = (f, dig) => { const r = {}; for (const m of ['com', 'sem']) r[m] = instantes()[m].map(i => contribuicoes(f, i, CAL.K, dig)); return r; };
function medidas(cs) {
  const o = {}, v = {};
  for (const m of ['com', 'sem']) {
    v[m] = cs[m].map(soma); const d = dp(v[m]) || 1e-9, t = cs[m].map(c => Math.min(soma(c.filter(x => x.v > 0)), -soma(c.filter(x => x.v < 0))) / d).sort((a, b) => a - b);
    o[m] = { media: med(v[m]), dp: d, tensao80: t[Math.floor(.8 * t.length)] };
  }
  return { o, v, r: cor(v.com, v.sem) };
}
const lim1 = x => Math.min(1, Math.max(.05, x));
/** Aplica à calibração original a diferença medida na amostra, com e sem a mudança: assim uma mudança pequena não traz o erro da amostra. */
const corrigir = (c0, a, b) => ({ media: c0.media + (b.media - a.media), dp: c0.dp * b.dp / a.dp, ...(c0.tensao80 !== undefined && { tensao80: c0.tensao80 + b.tensao80 - a.tensao80 }), r: c0.r });
const feitas = new Map(); // calibração já medida, por característica e mudança
function recalibrar(ids, ed) {
  const novos = new Map(), memo = new Map(), res = { facetas: {}, dominios: {}, eixos: {} };
  for (const id of ids) {
    const q = id + JSON.stringify(ed.facetas[id]), ja = feitas.get(q); if (ja) { res.facetas[id] = copia(ja.c); novos.set(id, ja.v); continue; }
    const f0 = ORIG.get(id), f1 = M.FACETAS.find(f => f.id === id), c0 = CAL0.facetas[id], g0 = limiteDig(f0), g1 = limiteDig(f1), dig = Math.min(1, c0.dig * g1 / (g0 || 1));
    const a = medidas(brutos(f0, c0.dig)), b = medidas(brutos(f1, dig));
    if (b.o.com.dp < 1e-6 || b.o.sem.dp < 1e-6) throw new Error(`"${M.forma(f1.nome)}" ficou igual em todos os mapas. Precisa de algum peso.`);
    const c = { ...c0, dig, com: corrigir(c0.com, a.o.com, b.o.com), sem: corrigir(c0.sem, a.o.sem, b.o.sem) }; c.sem.r = lim1(c0.sem.r + b.r - a.r);
    res.facetas[id] = c; novos.set(id, { a: a.v, b: b.v }); if (feitas.size > 60) feitas.clear(); feitas.set(q, { c: copia(c), v: { a: a.v, b: b.v } });
  }
  Object.assign(CAL.facetas, res.facetas);
  // z de um membro na amostra, antes (0) e depois (1) da mudança
  const z = (id, m, k) => { const q = `${id}|${m}|${k}`; if (!memo.has(q)) { const c = (k ? CAL : CAL0).facetas[id], v = novos.has(id) ? novos.get(id)[k ? 'b' : 'a'][m] : (memo.get('v' + id + m) ?? memo.set('v' + id + m, instantes()[m].map(i => soma(contribuicoes(ORIG.get(id), i, CAL.K, CAL0.facetas[id].dig)))).get('v' + id + m)); memo.set(q, v.map(x => (x - c[m].media) / c[m].dp * (m === 'sem' ? c.sem.r : 1))); } return memo.get(q); };
  const grupo = (membros, c0) => {
    const r = {}, cs = {};
    for (const m of ['com', 'sem']) { const [a, b] = [0, 1].map(k => { const zs = membros.map(([id, s]) => [z(id, m, k), s]); return linhas.map((_, i) => zs.reduce((t, [v, s]) => t + s * v[i], 0) / zs.length); }); cs[m] = [a, b]; r[m] = corrigir(c0[m], { media: med(a), dp: dp(a) }, { media: med(b), dp: dp(b) }); }
    r.sem.r = lim1(c0.sem.r + cor(cs.com[1], cs.sem[1]) - cor(cs.com[0], cs.sem[0])); return { ...c0, ...r };
  };
  const toca = ms => ms.some(([id]) => novos.has(id));
  for (const x of M.EIXOS) if (toca(x.membros)) res.eixos[x.id] = grupo(x.membros, CAL0.eixos[x.id]);
  for (const d of M.CAMADAS.flatMap(c => c.dominios)) { const ms = M.TEMPERAMENTO.filter(f => f.dominio === d.id).map(f => [f.id, 1]); if (toca(ms)) res.dominios[d.id] = grupo(ms, CAL0.dominios[d.id]); }
  return res;
}

/* ---------- Aplicar ---------- */
let emUso = '';
const chave = ed => vazia(ed) ? '' : JSON.stringify([ed.facetas, ed.regras]);
export const assinatura = () => emUso;
function repor() {
  for (const l of listas) l.forEach((f, i) => l[i] = ORIG.get(f.id));
  for (const g of ['facetas', 'dominios', 'eixos']) for (const k in CAL0[g]) CAL[g][k] = copia(CAL0[g][k]);
  M.REGRAS.splice(0, M.REGRAS.length, ...REGRAS0); refazerChoques(); emUso = '';
}
/** Põe uma edição em uso (null para o original). Devolve a calibração, para a guardar e não a refazer. Precisa da amostra, a não ser que `ed.cal` já exista. */
export function usar(ed) {
  const k = chave(ed); if (k === emUso) return ed?.cal ?? null;
  repor(); if (!k) return null;
  try {
    for (const l of listas) l.forEach((f, i) => { if (ed.facetas?.[f.id]) l[i] = editada(f.id, ed); });
    const fora = new Set(ed.regras?.fora ?? []);
    M.REGRAS.splice(0, M.REGRAS.length, ...REGRAS0.filter(r => !fora.has(chaveRegra(r))), ...(ed.regras?.novas ?? [])); refazerChoques();
    const ids = Object.keys(ed.facetas ?? {}).filter(id => ORIG.has(id) && Object.keys(ed.facetas[id]).some(c => !TEXTOS.includes(c)));
    let cal = ed.cal?.modelo === M.VERSAO ? ed.cal : null;
    if (cal) for (const g of ['facetas', 'dominios', 'eixos']) Object.assign(CAL[g], copia(cal[g]));
    else { if (ids.length && !linhas) throw new Error('Falta a amostra de mapas.'); cal = { modelo: M.VERSAO, ...(ids.length ? recalibrar(ids, ed) : { facetas: {}, dominios: {}, eixos: {} }) }; Object.assign(CAL.eixos, cal.eixos); Object.assign(CAL.dominios, cal.dominios); }
    emUso = k; return cal;
  } catch (e) { repor(); throw e; }
}
export const precisaAmostra = ed => !vazia(ed) && ed.cal?.modelo !== M.VERSAO;

const pausa = () => new Promise(r => setTimeout(r));
/** Percentagem de conclusões e de primeiras escolhas que mudam entre duas edições, em n mapas da amostra. Deixa `b` em uso. */
export async function efeito(a, b, n = 60, passo = () => { }) {
  const usarL = linhas.filter((_, i) => i % Math.floor(linhas.length / n) === 0).slice(0, n), ver = r => ({ c: [...r.eixos, ...r.facetas].map(f => f.conclusao.lado), e: r.escolhas.map(x => x.opcoes[0].id) });
  const antes = []; let c = 0, e = 0, tc = 0, te = 0;
  for (const [i, l] of usarL.entries()) { usar(a); antes.push(ver(analisar(deLinha(l)))); if (i % 5 === 4) { passo(i / n / 2); await pausa(); } }
  for (const [i, l] of usarL.entries()) {
    usar(b); const d = ver(analisar(deLinha(l))), x = antes[i];
    d.c.forEach((v, k) => { tc++; if (v !== x.c[k]) c++; }); d.e.forEach((v, k) => { te++; if (v !== x.e[k]) e++; });
    if (i % 5 === 4) { passo(.5 + i / n / 2); await pausa(); }
  }
  return { n: usarL.length, conclusoes: 100 * c / tc, escolhas: 100 * e / te };
}
/** O que mapas ao acaso responderiam ao questionário com esta edição: é preciso para comparar respostas com ela. */
export async function referencia(ed, perfilDe, n = 250, passo = () => { }) {
  const L = linhas.filter((_, i) => i % Math.floor(linhas.length / n) === 0).slice(0, n), r = { modelo: M.VERSAO, com: [], sem: [] };
  for (const [i, l] of L.entries()) { usar(ed); r.com.push(perfilDe(analisar(deLinha(l)))); r.sem.push(perfilDe(analisar(deLinha(l, true)))); if (i % 4 === 3) { passo(i / n); await pausa(); } }
  return r;
}
