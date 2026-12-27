// Cálculo do mapa. Entrada: dados de nascimento ou posições escritas. Saída: ver FORMATO.md.
import SwissEph from '../vendor/swisseph/src/swisseph.js';
import { SIGNOS, SIGNO, PONTOS, PONTO, PLANETAS, ASPETOS, ELEMENTOS, MODOS, DOMICILIO, EXALTACAO, FASES } from './constantes.js';
import { paraUtc, lerData, lerDiferenca } from './tempo.js';

export const FORMATO = 'mapa-astral/1';
let swe;
export async function iniciar() {
  if (!swe) { const s = new SwissEph(); await s.initSwissEph(); swe = s; }
  return swe;
}
export const norm = x => ((x % 360) + 360) % 360;
/** Diferença a-b no intervalo [-180, 180[. */
export const dif = (a, b) => norm(a - b + 180) - 180;
const arr = (x, n = 6) => +x.toFixed(n);

export function posicao(lon) {
  lon = norm(lon);
  const i = Math.floor(lon / 30), g = lon - i * 30, m = Math.floor(g * 60 + 1e-6);
  return { lon: arr(lon), signo: SIGNOS[i].id, grau: arr(g), texto: `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′` };
}
const CORPOS = { sol: 0, lua: 1, mercurio: 2, venus: 3, marte: 4, jupiter: 5, saturno: 6, urano: 7, neptuno: 8, plutao: 9, quiron: 15 };
const jdDe = ms => ms / 864e5 + 2440587.5;

function corpos(jd, nodo) {
  const o = {};
  for (const [id, n] of [...Object.entries(CORPOS), ['nodo_norte', nodo === 'medio' ? 10 : 11]]) {
    const r = swe.calc_ut(jd, n, swe.SEFLG_SWIEPH | swe.SEFLG_SPEED);
    if (!r || !Number.isFinite(r[0])) throw new Error(`Não foi possível calcular ${PONTO[id].nome}.`);
    o[id] = { lon: r[0], vel: r[3] };
  }
  o.nodo_sul = { lon: norm(o.nodo_norte.lon + 180), vel: o.nodo_norte.vel };
  return o;
}
export const acimaHorizonte = (lon, asc) => norm(lon - asc) >= 180;
export const fortuna = (asc, sol, lua, diurno) => norm(diurno ? asc + lua - sol : asc + sol - lua);
export function casaDe(lon, cusps) {
  for (let i = 0; i < 12; i++) if (norm(lon - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1;
  return 12;
}
function dignidade(id, signo) {
  if (!DOMICILIO[id]) return null;
  const op = SIGNOS[(SIGNOS.indexOf(SIGNO[signo]) + 6) % 12].id;
  if (DOMICILIO[id].includes(signo)) return 'domicilio';
  if (EXALTACAO[id] === signo) return 'exaltacao';
  if (DOMICILIO[id].includes(op)) return 'exilio';
  return EXALTACAO[id] === op ? 'queda' : null;
}

/** Aspeto entre duas longitudes, ou null. */
export function aspetoEntre(idA, lonA, idB, lonB, menores = true) {
  const fa = PONTO[idA].orbe, fb = PONTO[idB].orbe;
  if (!fa || !fb) return null;
  const sep = Math.abs(dif(lonA, lonB)), f = Math.min(fa, fb);
  for (const t of ASPETOS) {
    if (t.menor && (!menores || f < 1)) continue;
    const lim = t.menor ? t.orbe : t.orbe * f, orbe = Math.abs(sep - t.angulo);
    if (orbe <= lim) return { tipo: t.id, natureza: t.natureza, menor: t.menor, orbe: arr(orbe, 3), forca: arr(1 - orbe / lim, 3) };
  }
  return null;
}
function aspetos(pos, amostras) {
  const ids = PONTOS.map(p => p.id).filter(i => pos[i]), out = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = ids[i], b = ids[j], P = pos[a], Q = pos[b];
    if (PONTO[a].tipo === 'angulo' && PONTO[b].tipo === 'angulo') continue;
    let x = aspetoEntre(a, P.lon, b, Q.lon), certo = true;
    if (amostras) {
      const tipos = amostras.map(s => aspetoEntre(a, s[a].lon, b, s[b].lon));
      x ??= tipos.find(Boolean) ?? null;
      if (x) {
        const iguais = tipos.filter(t => t?.tipo === x.tipo);
        certo = iguais.length === tipos.length;
        x.orbeMin = Math.min(...iguais.map(t => t.orbe)); x.orbeMax = certo ? Math.max(...iguais.map(t => t.orbe)) : null;
      }
    }
    if (!x) continue;
    let aplicativo = null;
    if (!amostras && P.vel != null && Q.vel != null) {
      const alvo = ASPETOS.find(t => t.id === x.tipo).angulo, o = d => Math.abs(Math.abs(dif(P.lon + P.vel * d, Q.lon + Q.vel * d)) - alvo);
      aplicativo = o(.01) < o(0);
    }
    out.push({ a, b, ...x, aplicativo, certo });
  }
  return out.sort((x, y) => (y.certo - x.certo) || (x.menor - y.menor) || y.forca - x.forca);
}

function configuracoes(m) {
  const pl = m.pontos.filter(p => PLANETAS.includes(p.id)), out = [];
  const tem = (a, b, t) => m.aspetos.some(x => x.certo && x.tipo === t && ((x.a === a && x.b === b) || (x.a === b && x.b === a)));
  const certos = pl.filter(p => !p.signosPossiveis);
  for (const s of SIGNOS) { const g = certos.filter(p => p.signo === s.id); if (g.length >= 3) out.push({ tipo: 'stellium_signo', signo: s.id, pontos: g.map(p => p.id) }); }
  if (m.casas) for (let c = 1; c <= 12; c++) { const g = pl.filter(p => p.casa === c); if (g.length >= 3) out.push({ tipo: 'stellium_casa', casa: c, pontos: g.map(p => p.id) }); }
  const I = pl.map(p => p.id);
  for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++) for (let k = 0; k < I.length; k++) {
    if (k === i || k === j) continue;
    const [a, b, c] = [I[i], I[j], I[k]];
    if (tem(a, b, 'oposicao') && tem(a, c, 'quadratura') && tem(b, c, 'quadratura')) out.push({ tipo: 'quadratura_t', pontos: [a, b, c], apice: c });
    if (tem(a, b, 'sextil') && tem(a, c, 'quincuncio') && tem(b, c, 'quincuncio')) out.push({ tipo: 'yod', pontos: [a, b, c], apice: c });
    if (k > j && tem(a, b, 'trigono') && tem(b, c, 'trigono') && tem(a, c, 'trigono')) out.push({ tipo: 'grande_trigono', pontos: [a, b, c] });
    if (k > j) for (let l = k + 1; l < I.length; l++) {
      const q = [a, b, c, I[l]];
      let op = 0, qd = 0;
      for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) { op += tem(q[x], q[y], 'oposicao'); qd += tem(q[x], q[y], 'quadratura'); }
      if (op === 2 && qd === 4) out.push({ tipo: 'grande_cruz', pontos: q });
    }
  }
  const cruzes = out.filter(o => o.tipo === 'grande_cruz');
  return out.filter(o => o.tipo !== 'quadratura_t' || !cruzes.some(c => o.pontos.every(p => c.pontos.includes(p))));
}

/** Parte comum às duas entradas. pos: {id:{lon,vel,retro}}, cusps: 12 longitudes ou null. */
function montar(base, pos, cusps, amostras) {
  const asc = pos.ascendente?.lon, mc = pos.meio_ceu?.lon;
  const m = { formato: FORMATO, ...base };
  m.pontos = PONTOS.filter(p => pos[p.id]).map(({ id, tipo }) => {
    const q = pos[id], r = { id, tipo, ...posicao(q.lon), casa: cusps && tipo !== 'angulo' ? casaDe(q.lon, cusps) : null,
      retrogrado: tipo === 'angulo' || id === 'fortuna' ? null : q.retro ?? (q.vel != null ? q.vel < 0 : null), velocidade: q.vel != null ? arr(q.vel) : null, dignidade: null, intervalo: null, signosPossiveis: null };
    if (amostras) {
      const ls = amostras.map(s => q.lon + dif(s[id].lon, q.lon)), lo = Math.min(...ls), hi = Math.max(...ls);
      r.intervalo = { de: posicao(lo), ate: posicao(hi) };
      if (r.intervalo.de.signo !== r.intervalo.ate.signo) r.signosPossiveis = [r.intervalo.de.signo, r.intervalo.ate.signo];
      if (new Set(amostras.map(s => s[id].vel < 0)).size > 1) r.retrogrado = null;
    }
    if (!r.signosPossiveis) r.dignidade = dignidade(id, r.signo);
    return r;
  });
  m.casas = cusps ? cusps.map((c, i) => ({ casa: i + 1, ...posicao(c), regente: SIGNO[posicao(c).signo].regenteModerno })) : null;
  m.aspetos = aspetos(pos, amostras);

  // Distribuições. contagem: só os 10 planetas. pontuacao: pesos de PONTOS, com Asc e MC. Signo incerto fica de fora.
  const dist = (chaves, campo) => {
    const o = Object.fromEntries(Object.keys(chaves).map(k => [k, { contagem: 0, pontuacao: 0, percentagem: 0 }]));
    for (const p of m.pontos) if (!p.signosPossiveis) { const d = o[SIGNO[p.signo][campo]]; if (p.tipo === 'planeta') d.contagem++; d.pontuacao += PONTO[p.id].peso; }
    const t = Object.values(o).reduce((s, d) => s + d.pontuacao, 0);
    for (const d of Object.values(o)) d.percentagem = t ? arr(100 * d.pontuacao / t, 1) : 0;
    return o;
  };
  m.elementos = dist(ELEMENTOS, 'elemento');
  m.modos = dist(MODOS, 'modo');
  m.polaridades = { yang: arr(m.elementos.fogo.percentagem + m.elementos.ar.percentagem, 1), yin: arr(m.elementos.agua.percentagem + m.elementos.terra.percentagem, 1) };
  m.tabela = Object.fromEntries(Object.keys(ELEMENTOS).map(e => [e, Object.fromEntries(SIGNOS.filter(s => s.elemento === e).map(s => [s.id,
    m.pontos.filter(p => (p.signosPossiveis ?? [p.signo]).includes(s.id)).map(p => ({ id: p.id, texto: p.texto, certo: !p.signosPossiveis }))]))]));

  const pl = m.pontos.filter(p => p.tipo === 'planeta');
  m.hemisferios = null;
  if (asc != null) {
    const acima = pl.filter(p => acimaHorizonte(p.lon, asc)).map(p => p.id);
    m.hemisferios = { acima, abaixo: pl.map(p => p.id).filter(i => !acima.includes(i)), oriente: null, ocidente: null, quadrantes: null };
    if (mc != null) {
      const este = pl.filter(p => norm(p.lon - mc) < 180).map(p => p.id), h = m.hemisferios;
      h.oriente = este; h.ocidente = pl.map(p => p.id).filter(i => !este.includes(i));
      h.quadrantes = [h.abaixo.filter(i => este.includes(i)), h.abaixo.filter(i => !este.includes(i)), acima.filter(i => !este.includes(i)), acima.filter(i => este.includes(i))];
    }
  }
  m.faseLua = null;
  if (pos.sol && pos.lua) {
    const f = (l, s) => { const a = norm(l - s); return { angulo: arr(a, 3), nome: FASES[Math.floor(norm(a + 22.5) / 45)], iluminacao: arr((1 - Math.cos(a * Math.PI / 180)) / 2, 3), crescente: a < 180 }; };
    m.faseLua = f(pos.lua.lon, pos.sol.lon);
    m.faseLua.possiveis = amostras ? [...new Set(amostras.map(s => f(s.lua.lon, s.sol.lon).nome))] : [m.faseLua.nome];
  }
  m.secto = asc != null && pos.sol ? (acimaHorizonte(pos.sol.lon, asc) ? 'diurno' : 'noturno') : null;
  const sa = asc != null ? SIGNO[posicao(asc).signo] : null;
  m.regente = sa ? { moderno: sa.regenteModerno, tradicional: sa.regenteTradicional } : null;
  m.configuracoes = configuracoes(m);
  m.emFalta = PONTOS.map(p => p.id).filter(i => !pos[i]);
  return m;
}

/** e: {id?, nome, data, hora|null, local:{nome,lat,lon,fuso}, diferencaUtc?, casas='W', nodo='verdadeiro'} */
export function mapaDeNascimento(e) {
  const { lat, lon, fuso } = e.local, casas = e.casas || 'W', nodo = e.nodo || 'verdadeiro', manual = lerDiferenca(e.diferencaUtc), avisos = [];
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) throw new Error('Escolhe um local da lista ou indica as coordenadas.');
  if (manual === null) try { new Intl.DateTimeFormat('en', { timeZone: fuso || '?' }); } catch { throw new Error('O fuso horário não é reconhecido. Exemplo: Europe/Lisbon.'); }
  const horaConhecida = !!e.hora, t = paraUtc(e.data, e.hora || '12:00', fuso, manual);
  if (t.aviso && horaConhecida) avisos.push(t.aviso);
  const jd = jdDe(t.ms), pos = corpos(jd, nodo);
  let cusps = null, amostras = null, sistema = casas;
  if (horaConhecida) {
    const h = swe.houses(jd, lat, lon, casas);
    if (/not defined/.test(swe.getLastError()) || !h.cusps.slice(1).every(Number.isFinite)) { sistema = 'O'; avisos.push('O sistema de casas escolhido não existe a esta latitude. Usei Porfírio.'); }
    cusps = [...h.cusps].slice(1, 13);
    pos.ascendente = { lon: h.ascmc[0] }; pos.meio_ceu = { lon: h.ascmc[1] };
    pos.fortuna = { lon: fortuna(h.ascmc[0], pos.sol.lon, pos.lua.lon, acimaHorizonte(pos.sol.lon, h.ascmc[0])) };
  } else {
    // Sem hora: posição ao meio-dia e amostras de 30 em 30 minutos, do início ao fim do dia local.
    const seg = new Date(lerData(e.data) + 864e5).toISOString().slice(0, 10);
    const ini = paraUtc(e.data, '00:00', fuso, manual).ms, fim = paraUtc(seg, '00:00', fuso, manual).ms, n = Math.round((fim - ini) / 18e5);
    amostras = Array.from({ length: n + 1 }, (_, i) => corpos(jdDe(ini + (fim - ini) * i / n), nodo));
  }
  return montar({ id: e.id ?? null, nome: e.nome || 'Sem nome', origem: 'nascimento',
    nascimento: { data: e.data, hora: e.hora || null, horaConhecida, local: { nome: e.local.nome || '', lat, lon, fuso: fuso || null }, diferencaUtc: t.diferenca, diferencaManual: manual !== null, utc: new Date(t.ms).toISOString() },
    configuracao: { zodiaco: 'tropical', casas: horaConhecida ? sistema : null, nodo }, avisos }, pos, cusps, amostras);
}

/** Posições num instante (ms UTC), vistas da Terra. Sem local não há ângulos nem casas. */
export const ceuEm = (ms, nodo = 'verdadeiro') => montar({ id: null, nome: 'Céu', origem: 'instante', nascimento: null, instante: new Date(ms).toISOString(), configuracao: { zodiaco: 'tropical', casas: null, nodo }, avisos: [] }, corpos(jdDe(ms), nodo), null, null);
/** Quando a Lua entra no signo seguinte, ao segundo. */
export function entradaDaLua(ms) {
  const signo = t => Math.floor(norm(swe.calc_ut(jdDe(t), 1, swe.SEFLG_SWIEPH)[0]) / 30), s = signo(ms); let a = ms, b = ms;
  while (signo(b) === s) { a = b; b += 6 * 36e5; }
  while (b - a > 500) { const c = (a + b) / 2; if (signo(c) === s) a = c; else b = c; }
  return { ms: b, signo: SIGNOS[signo(b)].id };
}

/** e: {id?, nome, posicoes:{id:{signo,grau,minuto,retro?}}, cuspides?:{2,3,11,12}, casas:'W'|'E'} */
export function mapaManual(e) {
  const pos = {}, avisos = [];
  const lonDe = (p, nome) => {
    const i = SIGNOS.findIndex(s => s.id === p.signo), g = Number(p.grau), mi = Number(p.minuto || 0);
    if (i < 0 || !Number.isInteger(g) || g < 0 || g > 29 || !Number.isInteger(mi) || mi < 0 || mi > 59) throw new Error(`${nome}: indica o signo, os graus (0 a 29) e os minutos (0 a 59).`);
    return i * 30 + g + mi / 60;
  };
  for (const [id, p] of Object.entries(e.posicoes || {})) if (PONTO[id] && p?.signo) pos[id] = { lon: lonDe(p, PONTO[id].nome), retro: !!p.retro };
  if (!Object.keys(pos).length) throw new Error('Introduz pelo menos uma posição.');
  if (pos.nodo_norte && !pos.nodo_sul) pos.nodo_sul = { ...pos.nodo_norte, lon: norm(pos.nodo_norte.lon + 180) };
  if (pos.nodo_sul && !pos.nodo_norte) pos.nodo_norte = { ...pos.nodo_sul, lon: norm(pos.nodo_sul.lon + 180) };
  const asc = pos.ascendente?.lon, mc = pos.meio_ceu?.lon;
  if (asc != null && pos.sol && pos.lua && !pos.fortuna) pos.fortuna = { lon: fortuna(asc, pos.sol.lon, pos.lua.lon, acimaHorizonte(pos.sol.lon, asc)) };
  let cusps = null, sistema = null;
  const c = e.cuspides || {}, dadas = [2, 3, 11, 12].filter(k => c[k]?.signo);
  if (asc != null) {
    if (dadas.length === 4 && mc != null) {
      const q = Object.fromEntries(dadas.map(k => [k, lonDe(c[k], `Casa ${k}`)]));
      cusps = [asc, q[2], q[3], norm(mc + 180), norm(q[11] + 180), norm(q[12] + 180)]; cusps.push(...cusps.map(x => norm(x + 180)));
      const soma = cusps.reduce((s, x, i) => s + norm(cusps[(i + 1) % 12] - x), 0);
      if (Math.abs(soma - 360) > 1e-6) throw new Error('As cúspides das casas não estão por ordem. Confirma as casas 2, 3, 11 e 12.');
      sistema = 'manual';
    } else {
      if (dadas.length) avisos.push('Para usar as tuas casas são precisos o Ascendente, o Meio do Céu e as cúspides 2, 3, 11 e 12.');
      sistema = e.casas === 'E' ? 'E' : 'W';
      const ini = sistema === 'E' ? asc : Math.floor(asc / 30) * 30;
      cusps = Array.from({ length: 12 }, (_, i) => norm(ini + i * 30));
    }
  }
  if (pos.sol) for (const [id, max] of [['mercurio', 29], ['venus', 48.5]]) if (pos[id] && Math.abs(dif(pos[id].lon, pos.sol.lon)) > max) avisos.push(`${PONTO[id].nome} nunca se afasta tanto do Sol. Confirma o signo e o grau.`);
  return montar({ id: e.id ?? null, nome: e.nome || 'Sem nome', origem: 'manual', nascimento: null, configuracao: { zodiaco: 'tropical', casas: sistema, nodo: null }, avisos }, pos, cusps, null);
}
