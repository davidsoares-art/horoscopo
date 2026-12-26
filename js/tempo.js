// Hora local -> UTC, com os fusos históricos IANA que o browser já traz.
const cache = {};
/** Diferença para UTC, em segundos, de um fuso num instante (ms). */
export function diferencaUtc(fuso, ms) {
  const f = cache[fuso] ??= new Intl.DateTimeFormat('en-US', { timeZone: fuso, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const p = Object.fromEntries(f.formatToParts(ms).map(x => [x.type, x.value]));
  return Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 1000);
}
export function lerData(data) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(data || '');
  if (!m) throw new Error('Indica a data de nascimento.');
  const ms = Date.UTC(+m[1], m[2] - 1, +m[3]);
  if (new Date(ms).toISOString().slice(0, 10) !== data) throw new Error('Essa data não existe no calendário.');
  if (+m[1] < 1801 || +m[1] > 2398) throw new Error('A app calcula datas entre 1801 e 2398.');
  return ms;
}
/** Devolve { ms, diferenca, aviso }. `manual` (segundos) substitui o fuso. */
export function paraUtc(data, hora, fuso, manual = null) {
  const m = /^(\d\d):(\d\d)(?::(\d\d))?$/.exec(hora);
  if (!m || +m[1] > 23 || +m[2] > 59) throw new Error('A hora deve ter o formato 14:30.');
  const local = lerData(data) + (m[1] * 3600 + m[2] * 60 + +(m[3] || 0)) * 1000;
  if (manual !== null) return { ms: local - manual * 1000, diferenca: manual, aviso: null };
  const cand = [...new Set([-1, 0, 1].map(d => diferencaUtc(fuso, local + d * 864e5)))]
    .filter(o => diferencaUtc(fuso, local - o * 1000) === o).sort((a, b) => b - a);
  if (cand.length === 1) return { ms: local - cand[0] * 1000, diferenca: cand[0], aviso: null };
  if (cand.length > 1) return { ms: local - cand[0] * 1000, diferenca: cand[0], aviso: `Nesta data o relógio atrasou e esta hora aconteceu duas vezes. Usei a primeira (${textoDiferenca(cand[0])}); se foi a segunda, escreve ${textoDiferenca(cand[1])} na diferença para UTC.` };
  const antes = diferencaUtc(fuso, local - 864e5);
  return { ms: local - antes * 1000, diferenca: antes, aviso: 'Nesta data o relógio adiantou e esta hora não existiu. Confirma a hora de nascimento.' };
}
export function textoDiferenca(s) {
  const a = Math.abs(s), p = n => String(n).padStart(2, '0');
  return `${s < 0 ? '-' : '+'}${p(Math.floor(a / 3600))}:${p(Math.floor(a % 3600 / 60))}${a % 60 ? ':' + p(a % 60) : ''}`;
}
export function lerDiferenca(t) {
  if (!t?.trim()) return null;
  const m = /^([+\-−]?)(\d{1,2})(?::(\d\d))?(?::(\d\d))?$/.exec(t.trim());
  if (!m || +m[2] > 15) throw new Error('A diferença para UTC deve ter o formato +01:00.');
  return (m[1] === '-' || m[1] === '−' ? -1 : 1) * (m[2] * 3600 + (m[3] || 0) * 60 + +(m[4] || 0));
}
