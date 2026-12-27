// Versões do algoritmo: a lista, a que está em uso e a importação. Os pesos mudam-se na página de calibração; o cálculo está em versoes.js.
import * as M from '../personalidade/modelo.js';
import * as V from './versoes.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), dia = t => new Date(t).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });
export const versaoAtiva = est => est.alg?.versoes?.find(v => v.id === est.alg.ativa) ?? null;
export const nomeVersao = est => { const v = versaoAtiva(est); return v ? `${M.VERSAO} com «${v.nome}»` : M.VERSAO; };
/** Prepara a versão ativa ao abrir a app; se falhar, fica o original. */
export async function preparar(est, guardar) {
  est.alg ??= { ativa: null, versoes: [], rascunho: null }; const v = versaoAtiva(est); if (!v) { V.usar(null); return ''; }
  try { if (V.precisaAmostra(v)) { await V.carregarAmostra(); v.cal = V.usar(v); guardar(); } else V.usar(v); return ''; } catch (e) { est.alg.ativa = null; V.usar(null); guardar(); return `Não consegui usar a versão «${v.nome}»: ${e.message} Voltei ao original.`; }
}
export const usarAtiva = est => V.usar(versaoAtiva(est));
const texto = v => { const { id, cal, ref, ...x } = v; return JSON.stringify({ formato: V.FORMATO, ...x }); };

/** Desenha a lista em `alvo`. `antes` corre antes de trocar de versão e `depois` no fim de cada mudança. */
export function versoes(ctx, alvo, { antes = () => { }, depois = () => { } } = {}) {
  const a = ctx.est.alg, at = versaoAtiva(ctx.est), de = () => { versoes(ctx, alvo, { antes, depois }); depois(); }, q = s => alvo.querySelector(s);
  const linha = v => `<li><label class="ck"><input type="radio" name="versao" value="${v?.id ?? ''}" ${(v?.id ?? null) === (at?.id ?? null) ? 'checked' : ''}><span><b>${v ? esc(v.nome) : 'Original'}</b><small>${v ? `${dia(v.criada)}, ${V.contar(v)} ${V.contar(v) === 1 ? 'mudança' : 'mudanças'} sobre a ${esc(v.base)}` : `Versão ${M.VERSAO}, como foi feita`}</small>${v?.porque ? `<small>${esc(v.porque)}</small>` : ''}</span></label>${v ? `<div class="bot">${ctx.ficheiro ? `<button class="sec" data-fich="${v.id}" aria-label="Guardar ficheiro de ${esc(v.nome)}">Guardar ficheiro</button>` : ''}<button class="sec" data-exp="${v.id}" aria-label="Copiar ${esc(v.nome)}">Copiar</button><button class="sec" data-del="${v.id}" aria-label="Apagar ${esc(v.nome)}">Apagar</button></div>` : ''}</li>`;
  alvo.innerHTML = `<section class="band"><h2>Versão em uso</h2><p class="nota">Todas as análises usam a versão escolhida. O original fica sempre aqui e nunca muda.</p><ul class="versoes">${[null, ...a.versoes].map(linha).join('')}</ul></section>
    <section class="band"><h2>Importar uma versão</h2><div class="importar"><label class="bt2">Escolher ficheiro<input type="file" class="sr" id="alg-fich"></label><span>ou</span><button class="sec" id="alg-colar" aria-expanded="false">Colar texto</button></div><div id="alg-zona" hidden><label for="alg-txt">Cola aqui o texto da versão</label><textarea id="alg-txt" spellcheck="false"></textarea><button id="alg-imp">Importar</button></div></section>`;
  const ativar = async id => { antes(); a.ativa = id; const erro = await preparar(ctx.est, ctx.guardar); ctx.guardar(); de(); ctx.avisar(erro || `Em uso: ${id ? `«${versaoAtiva(ctx.est).nome}»` : 'o original'}.${a.rascunho && ctx.editor ? ' O teu rascunho continua guardado.' : ''}`); q('[name=versao]:checked')?.focus(); };
  alvo.querySelectorAll('[name=versao]').forEach(r => r.onchange = () => ativar(r.value || null));
  q('.versoes').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const id = b.dataset.exp ?? b.dataset.del ?? b.dataset.fich, i = a.versoes.findIndex(v => v.id === id), v = a.versoes[i];
    if (b.dataset.exp) { ctx.partilhar(texto(v), 'Versão copiada.'); return; } if (b.dataset.fich) { ctx.ficheiro(texto(v), v.nome); return; }
    const era = a.ativa === v.id; antes(); a.versoes.splice(i, 1); if (era) { a.ativa = null; V.usar(null); } ctx.guardar(); de();
    ctx.avisar(`«${v.nome}» foi apagada.${era ? ' Está em uso o original.' : ''}`, 'Desfazer', async () => { a.versoes.splice(i, 0, v); if (era) { a.ativa = v.id; await preparar(ctx.est, ctx.guardar); } ctx.guardar(); ctx.repintar(); });
  };
  const importar = async t => {
    try {
      let x; try { x = JSON.parse(t); } catch { throw new Error('Isso não é uma versão do algoritmo.'); }
      const { ed, ignoradas } = V.ler(x), ja = a.versoes.find(v => V.igual(v, ed)); if (ja) { ctx.avisar(`Já tens a versão «${ja.nome}».`, ...(ja.id === a.ativa ? [] : ['Usar', () => ativar(ja.id)])); return; }
      await V.carregarAmostra(); let cal; try { cal = V.usar(ed); } finally { usarAtiva(ctx.est); }
      const v = { id: 'v' + Date.now().toString(36), ...ed, cal }; a.versoes.push(v); ctx.guardar(); de();
      ctx.avisar(`«${v.nome}» foi importada.${ignoradas.length ? ` ${ignoradas.length} mudanças não existem nesta versão do modelo e ficaram de fora.` : ''}`, 'Usar já', () => ativar(v.id));
    } catch (e) { ctx.avisar(e.message); }
  };
  q('#alg-fich').onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 2e6) { ctx.avisar('Esse ficheiro é grande demais para ser uma versão do algoritmo.'); return; } const t = await f.text(); e.target.value = ''; importar(t); };
  q('#alg-colar').onclick = () => { const z = q('#alg-zona'); z.hidden = !z.hidden; q('#alg-colar').setAttribute('aria-expanded', String(!z.hidden)); if (!z.hidden) q('#alg-txt').focus(); };
  q('#alg-imp').onclick = () => importar(q('#alg-txt').value);
}
