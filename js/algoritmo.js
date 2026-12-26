// Ecrã "Algoritmo": escolher a versão em uso, mudar pesos num rascunho, ver o efeito e guardar como versão nova. Cálculo em versoes.js.
import * as M from '../personalidade/modelo.js';
import { analisar, tabelaSignos } from '../personalidade/motor.js';
import * as V from './versoes.js';

const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const n1 = v => String(+(+v).toFixed(1)).replace('.', ',').replace('-', '−'), sin = v => (v > 0 ? '+' : '') + n1(v), dia = t => new Date(t).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }), f2 = t => M.forma(t ?? '', 2);
const GRUPOS = [['pontos', 'Planetas que falam do tema', 'De 0 a 6. O signo de cada um diz para que lado puxa.'], ['signos', 'Signos', 'Ajuste próprio de cada signo. O total junta o elemento e o modo.'], ['elem', 'Elementos', ''], ['modo', 'Modos', ''],
  ['natureza', 'Aspetos', 'Para onde puxa cada planeta quando faz aspeto com os planetas do tema.'], ['casas', 'Casas', 'Para onde puxa ter planetas nessa casa.'], ['sinais', 'Outros sinais', 'Dignidades, retrógrados, fase da Lua, hemisférios, dia e noite.'], ['tensao', 'Tom dos aspetos', 'Acima de 0, os aspetos difíceis puxam para cima e os fáceis para baixo. Abaixo de 0 é ao contrário.']];
const nomeSinal = s => { const [t, p] = s.split('.'); return t === 'dig' ? `${M.PONTOS[p].nome} num signo forte` : t === 'ret' ? `${M.PONTOS[p].nome} retrógrado` : { cheia: 'Lua cheia', cresce: 'Lua a crescer', cima: 'Planetas acima do horizonte', oeste: 'Planetas a poente', dia: 'Nascimento de dia' }[s] ?? s; };
const maius = s => s[0].toUpperCase() + s.slice(1);
const nomeChave = (c, k) => ({ pontos: () => M.PONTOS[k].nome, natureza: () => M.PONTOS[k].nome, signos: () => M.NOME_SIGNO[k], elem: () => maius(M.ELEMENTOS[k]), modo: () => maius(M.MODOS[k]), casas: () => `Casa ${k}`, sinais: () => nomeSinal(k), tensao: () => 'Tom' })[c]();
const ESCOLHA = Object.fromEntries(M.ESCOLHAS.map(e => [e.id, e])), nomeDe = id => { const [e, o] = id.split('.'); return o ? `${f2(ESCOLHA[e].nome)}: ${f2(V.original(id).nome)}` : f2(V.original(id).nome); };
const ladoTxt = (id, s) => id.includes('.') ? nomeDe(id) : `${nomeDe(id)} (${f2(s > 0 ? V.original(id).alto : V.original(id).baixo).toLowerCase()})`;
const TODOS = { pontos: Object.keys(M.PONTOS).filter(p => !M.PONTOS[p].derivado), natureza: Object.keys(M.PONTOS).filter(p => !M.PONTOS[p].angulo), signos: M.SIGNOS, casas: Array.from({ length: 12 }, (_, i) => String(i + 1)), sinais: [...V.SINAIS] };

let ctx, qual = 'cordialidade', abertos = new Set(['signos']), relogio, vez = 0;
export const versaoAtiva = est => est.alg?.versoes?.find(v => v.id === est.alg.ativa) ?? null;
export const nomeVersao = est => { const v = versaoAtiva(est); return v ? `${M.VERSAO} com «${v.nome}»` : M.VERSAO; };
/** Prepara a versão ativa ao abrir a app; se falhar, fica o original. */
export async function preparar(est, guardar) {
  est.alg ??= { ativa: null, versoes: [], rascunho: null }; const v = versaoAtiva(est); if (!v) { V.usar(null); return ''; }
  try { if (V.precisaAmostra(v)) { await V.carregarAmostra(); v.cal = V.usar(v); guardar(); } else V.usar(v); return ''; } catch (e) { est.alg.ativa = null; V.usar(null); guardar(); return `Não consegui usar a versão «${v.nome}»: ${e.message} Voltei ao original.`; }
}
export const usarAtiva = est => V.usar(versaoAtiva(est));

const rasc = () => ctx.est.alg.rascunho ??= (v => ({ de: v?.id ?? null, facetas: structuredClone(v?.facetas ?? {}), regras: structuredClone(v?.regras ?? { fora: [], novas: [] }) }))(versaoAtiva(ctx.est));
const mudou = () => { const r = ctx.est.alg.rascunho, d = ctx.est.alg.versoes.find(v => v.id === r?.de); return !!r && JSON.stringify([r.facetas, r.regras]) !== JSON.stringify([d?.facetas ?? {}, d?.regras ?? { fora: [], novas: [] }]); };

export async function vAlgoritmo(c) {
  ctx = c; desenhar();
  try { await V.carregarAmostra(); if ($('alg-efeito')) agendar(0); } catch { if ($('alg-efeito')) $('alg-efeito').textContent = 'Não consegui abrir a amostra de mapas, por isso não dá para mudar pesos agora.'; }
}
function desenhar() {
  const a = ctx.est.alg, at = versaoAtiva(ctx.est), linha = v => `<li><label class="ck"><input type="radio" name="versao" value="${v?.id ?? ''}" ${(v?.id ?? null) === (at?.id ?? null) ? 'checked' : ''}><span><b>${v ? esc(v.nome) : 'Original'}</b><small>${v ? `${dia(v.criada)}, ${V.contar(v)} ${V.contar(v) === 1 ? 'mudança' : 'mudanças'} sobre a ${esc(v.base)}` : `Versão ${M.VERSAO}, como foi feita`}</small>${v?.porque ? `<small>${esc(v.porque)}</small>` : ''}</span></label>${v ? `<div class="bot"><button class="sec" data-exp="${v.id}" aria-label="Exportar ${esc(v.nome)}">Exportar</button><button class="sec" data-del="${v.id}" aria-label="Apagar ${esc(v.nome)}">Apagar</button></div>` : ''}</li>`;
  $('vista').innerHTML = `<section class="band"><h2>Versão em uso</h2><p class="nota">Todas as análises usam a versão escolhida. O original fica sempre aqui e nunca muda.</p><ul class="versoes">${[null, ...a.versoes].map(linha).join('')}</ul>
    <details class="abre"><summary>Trazer uma versão de outro dispositivo</summary><label for="alg-txt">Cola aqui o texto exportado</label><textarea id="alg-txt" spellcheck="false"></textarea><button class="sec" id="alg-imp">Importar</button></details></section>
  <section class="band"><h2>Mudar pesos</h2><p class="nota">As mudanças ficam num rascunho até as guardares como versão. O que mudares é logo comparado com 700 mapas ao acaso, para que 4 continue a ser o mapa médio.</p>
    <div class="linhaf"><div class="larga"><label for="alg-qual">Característica</label><select id="alg-qual">${opcoes()}</select></div></div><div id="alg-ed"></div></section>
  <section class="band" id="alg-fim"></section>`;
  $('alg-qual').value = qual; editor(); fim();
  document.querySelectorAll('[name=versao]').forEach(r => r.onchange = () => ativar(r.value || null));
  $('vista').querySelector('.versoes').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = a.versoes.findIndex(v => v.id === (b.dataset.exp ?? b.dataset.del)), v = a.versoes[i];
    if (b.dataset.exp) { const { id, cal, ref, ...x } = v; ctx.partilhar(JSON.stringify({ formato: V.FORMATO, ...x }), 'Versão copiada.'); return; }
    a.versoes.splice(i, 1); const era = a.ativa === v.id; if (era) a.ativa = null; ctx.guardar(); desenhar(); ctx.avisar(`«${v.nome}» foi apagada.${era ? ' Está em uso o original.' : ''}`, 'Desfazer', () => { a.versoes.splice(i, 0, v); if (era) a.ativa = v.id; ctx.guardar(); ctx.repintar(); }); };
  $('alg-imp').onclick = async () => { try { let x; try { x = JSON.parse($('alg-txt').value); } catch { throw new Error('Esse texto não é uma versão do algoritmo.'); } const { ed, ignoradas } = V.ler(x); await V.carregarAmostra(); const v = { id: 'v' + Date.now().toString(36), ...ed, cal: V.usar(ed) }; V.usar(versaoAtiva(ctx.est)); a.versoes.push(v); ctx.guardar(); desenhar(); agendar(0); ctx.avisar(`«${v.nome}» foi importada.${ignoradas.length ? ` ${ignoradas.length} mudanças não existem nesta versão do modelo e ficaram de fora.` : ''}`); } catch (e) { ctx.avisar(e.message); } };
  $('alg-qual').onchange = e => { qual = e.target.value; editor(); agendar(0); };
}
async function ativar(id) {
  const a = ctx.est.alg, limpo = !mudou(); a.ativa = id; if (limpo) a.rascunho = null; const erro = await preparar(ctx.est, ctx.guardar); ctx.guardar(); desenhar(); agendar(0);
  ctx.avisar(erro || `Em uso: ${id ? `«${versaoAtiva(ctx.est).nome}»` : 'o original'}.${limpo ? '' : ' O teu rascunho continua guardado.'}`); document.querySelector('[name=versao]:checked')?.focus();
}
function opcoes() {
  const op = f => `<option value="${f.id}">${esc(f2(f.nome))}</option>`, g = (n, l) => l.length ? `<optgroup label="${esc(n)}">${l.map(op).join('')}</optgroup>` : '';
  return M.CAMADAS.flatMap(c => c.dominios).map(d => g(d.nome, M.TEMPERAMENTO.filter(f => f.dominio === d.id))).join('') + M.SEPARADORES.map(s => g(s.nome, M.ESCALAS.filter(f => f.separador === s.id)) + M.ESCOLHAS.filter(e => e.separador === s.id).map(e => g(`${s.nome}. ${f2(e.nome)}`, e.opcoes)).join('')).join('');
}
function editor() {
  const r = rasc(), o = V.original(qual), f = V.editada(qual, r), tot = tabelaSignos(f), esq = c => c === 'modo' ? 2 : 1;
  const val = (x, c, k) => c === 'tensao' ? x.tensao ?? 0 : (x[c][k] ?? 0) / esq(c);
  const linha = (c, k) => { const v = val(f, c, k), v0 = val(o, c, k), n = nomeChave(c, k); return `<div class="peso${Math.abs(v - v0) > 1e-9 ? ' novo' : ''}"><span>${esc(n)}${c === 'signos' ? `<small>total ${sin(tot[M.SIGNOS.indexOf(k)])}</small>` : ''}${Math.abs(v - v0) > 1e-9 ? `<small>era ${n1(v0)}</small>` : ''}</span><button class="sec" data-c="${c}" data-k="${k}" data-d="-1" aria-label="Baixar ${esc(n)}">−</button><output>${n1(v)}</output><button class="sec" data-c="${c}" data-k="${k}" data-d="1" aria-label="Subir ${esc(n)}">+</button></div>`; };
  const chaves = c => c === 'tensao' ? [0] : c === 'elem' ? [0, 1, 2, 3] : c === 'modo' ? [0, 1, 2] : c === 'signos' ? TODOS.signos : TODOS[c].filter(k => o[c][k] || f[c][k] || (r.vistos ?? []).includes(qual + c + k));
  const grupo = ([c, n, txt]) => { const ks = chaves(c), mais = c in TODOS ? TODOS[c].filter(k => !ks.includes(k)) : [], nm = ks.filter(k => Math.abs(val(f, c, k) - val(o, c, k)) > 1e-9).length;
    return `<details data-g="${c}" ${abertos.has(c) ? 'open' : ''}><summary>${n}${nm ? ` <em>${nm} ${nm === 1 ? 'mudança' : 'mudanças'}</em>` : ''}</summary>${txt ? `<p class="nota">${txt}</p>` : ''}<div class="pesos">${ks.map(k => linha(c, k)).join('')}</div>${mais.length ? `<label class="juntar">Juntar <select data-mais="${c}"><option value="">escolhe</option>${mais.map(k => `<option value="${k}">${esc(nomeChave(c, k))}</option>`).join('')}</select></label>` : ''}</details>`; };
  const regras = V.regrasDe(qual), novas = r.regras.novas.filter(x => x[0] === qual || x[2] === qual), fora = new Set(r.regras.fora);
  const frase = x => { const [a, sa, b, sb] = x[0] === qual ? x : [x[2], x[3], x[0], x[1]]; return `${qual.includes('.') ? '' : `«${esc(f2(sa > 0 ? o.alto : o.baixo))}» `}não aparece com ${esc(ladoTxt(b, sb))}`; };
  const ids = [...M.TEMPERAMENTO, ...M.ESCALAS].map(x => x.id), outros = ids.filter(i => i !== qual).map(i => [1, -1].map(s => `<option value="${i}|${s}">${esc(ladoTxt(i, s))}</option>`).join('')).join('') + M.ESCOLHAS.filter(e => e.id !== qual.split('.')[0]).flatMap(e => e.opcoes).map(x => `<option value="${x.id}|1">${esc(nomeDe(x.id))}</option>`).join('');
  $('alg-ed').innerHTML = `<p class="polosa">${qual.includes('.') ? esc(f2(f.texto)) : `<b>1:</b> ${esc(f2(f.baixo))} <b>7:</b> ${esc(f2(f.alto))}`}</p>${GRUPOS.map(grupo).join('')}
    <details data-g="textos" ${abertos.has('textos') ? 'open' : ''}><summary>Nome e textos</summary><div class="linhaf">${(qual.includes('.') ? [['nome', 'Nome'], ['texto', 'Texto']] : [['nome', 'Nome'], ['baixo', 'Lado de baixo'], ['alto', 'Lado de cima']]).map(([k, n]) => `<div><label for="alg-${k}">${n}</label><input id="alg-${k}" data-texto="${k}" value="${esc(f[k])}"></div>`).join('')}</div><p class="nota">Escreve {feminino|masculino|neutro} onde a palavra muda com o género.</p></details>
    <details data-g="regras" ${abertos.has('regras') ? 'open' : ''}><summary>O que não pode aparecer junto <em>${regras.length - regras.filter(x => fora.has(V.chaveRegra(x))).length + novas.length} regras</em></summary><div class="regras">${regras.map(x => `<label class="ck"><input type="checkbox" data-regra="${esc(V.chaveRegra(x))}" ${fora.has(V.chaveRegra(x)) ? '' : 'checked'}><span>${frase(x)}<small>${esc(x[4])}</small></span></label>`).join('')}${novas.map(x => `<label class="ck"><input type="checkbox" data-nova="${esc(V.chaveRegra(x))}" checked><span>${frase(x)}<small>Tua: ${esc(x[4])}</small></span></label>`).join('')}</div>
      <div class="linhaf">${qual.includes('.') ? '' : `<div><label for="rg-lado">Quando dá</label><select id="rg-lado"><option value="1">${esc(f2(o.alto))}</option><option value="-1">${esc(f2(o.baixo))}</option></select></div>`}<div><label for="rg-outro">Não pode dar</label><select id="rg-outro">${outros}</select></div><div><label for="rg-porque">Porquê</label><input id="rg-porque"></div></div><button class="sec" id="rg-juntar">Juntar regra</button></details>`;
  const ed = $('alg-ed');
  ed.querySelectorAll('details').forEach(d => d.ontoggle = () => d.open ? abertos.add(d.dataset.g) : abertos.delete(d.dataset.g));
  ed.onclick = e => { const b = e.target.closest('button[data-c]'); if (!b) return; const { c, k, d } = b.dataset, passo = c === 'tensao' ? .1 : .5, [mn, mx] = c === 'tensao' ? [-1, 1] : c in V.MAPAS ? V.MAPAS[c] : c === 'modo' ? [-4, 4] : [-6, 6], v = val(f, c, k), s = Math.min(mx, Math.max(mn, +(v + d * passo).toFixed(4))), v0 = val(o, c, k);
    // ao passar pelo valor original, volta exatamente a ele
    const alvo = Math.abs(s - v0) < 1e-3 ? v0 : s; if (alvo === v) return;
    if (c === 'pontos' && !alvo && Object.keys(f.pontos).length === 1) { ctx.avisar('Tem de ficar pelo menos um planeta.'); return; }
    if (!alvo) (r.vistos ??= []).push(qual + c + k);
    V.mudar(r, qual, c, k, alvo * esq(c)); gravar(); $('alg-ed').querySelector(`[data-c="${c}"][data-k="${k}"][data-d="${d}"]`)?.focus({ preventScroll: true }); };
  ed.onchange = e => { const t = e.target;
    if (t.dataset.mais && t.value) { const c = t.dataset.mais, k = t.value; V.mudar(r, qual, c, k, 1); gravar(); $('alg-ed').querySelector(`[data-c="${c}"][data-k="${k}"][data-d="1"]`)?.focus({ preventScroll: true }); }
    else if (t.dataset.texto) { const k = t.dataset.texto, v = t.value.trim(); if (!v) { t.value = f[k]; return; } V.mudar(r, qual, k, null, v); gravar(); }
    else if (t.dataset.regra) { const k = t.dataset.regra; r.regras.fora = t.checked ? r.regras.fora.filter(x => x !== k) : [...r.regras.fora, k]; gravar(); }
    else if (t.dataset.nova) { r.regras.novas = r.regras.novas.filter(x => V.chaveRegra(x) !== t.dataset.nova); gravar(); } };
  $('rg-juntar').onclick = () => { const [b, sb] = $('rg-outro').value.split('|'), x = [qual, +($('rg-lado')?.value ?? 1), b, +sb, $('rg-porque').value.trim()], erro = V.problemaRegra(x, r); if (erro) { ctx.avisar(erro); return; } r.regras.novas.push(x); gravar(); };
}
function gravar() { ctx.guardar(); editor(); fim(); agendar(); }

/* ---------- Rascunho: o que mudou, efeito e guardar ---------- */
function resumo(ed) {
  const l = [];
  for (const [id, d] of Object.entries(ed.facetas)) { const o = V.original(id), t = []; for (const c in d) { if (V.TEXTOS.includes(c)) t.push('texto'); else if (c === 'tensao') t.push(`tom ${n1(o.tensao ?? 0)} → ${n1(d.tensao)}`); else if (c in V.LINHAS) d[c].forEach((v, i) => v !== o[c][i] && t.push(`${nomeChave(c, i).toLowerCase()} ${n1(o[c][i] / (c === 'modo' ? 2 : 1))} → ${n1(v / (c === 'modo' ? 2 : 1))}`)); else for (const k in d[c]) t.push(`${nomeChave(c, k)}${c === 'natureza' ? ' em aspeto' : ''} ${n1(o[c][k] ?? 0)} → ${n1(d[c][k])}`); } l.push([id, nomeDe(id), t.join('; ')]); }
  for (const k of ed.regras.fora) l.push(['f:' + k, 'Regra desligada', k.split('|').map(x => ladoTxt(x.slice(0, -1), x.endsWith('+') ? 1 : -1)).join(' com ')]);
  for (const x of ed.regras.novas) l.push(['n:' + V.chaveRegra(x), 'Regra nova', `${ladoTxt(x[0], x[1])} não aparece com ${ladoTxt(x[2], x[3])}`]);
  return l;
}
function fim() {
  const r = rasc(), l = resumo(r), m = mudou(), de = ctx.est.alg.versoes.find(v => v.id === r.de);
  $('alg-fim').innerHTML = `<h2>Rascunho</h2>${l.length ? `<p class="nota">Diferenças face ao original${de ? `. Começou em «${esc(de.nome)}»` : ''}.</p><ul class="mudancas">${l.map(([id, n, t]) => `<li><span><b>${esc(n)}</b><small>${esc(t)}</small></span><button class="sec" data-tira="${esc(id)}" aria-label="Repor ${esc(n)}">Repor</button></li>`).join('')}</ul>` : '<p>Ainda não há mudanças. Escolhe uma característica e carrega em + ou −.</p>'}
    ${l.length ? '<h3>Efeito</h3><div id="alg-efeito" aria-live="polite"></div><button class="sec" id="alg-medir">Ver quanto muda em 60 mapas ao acaso</button><p id="alg-medida" role="status"></p>' : '<div id="alg-efeito" hidden></div>'}
    ${m ? `<div class="linhaf"><div><label for="alg-vnome">Nome da versão</label><input id="alg-vnome" value="Versão ${ctx.est.alg.versoes.length + 1}"></div><div class="larga"><label for="alg-vporque">Porque mudaste (opcional)</label><input id="alg-vporque" placeholder="Uma fonte, uma ideia, um padrão nas respostas"></div></div><div class="bot"><button id="alg-guardar">Guardar versão e usar</button><button class="sec" id="alg-largar">Deitar fora o rascunho</button></div>` : ''}`;
  $('alg-fim').onclick = e => { const b = e.target.closest('[data-tira]'); if (!b) return; const id = b.dataset.tira; if (id.startsWith('f:')) r.regras.fora = r.regras.fora.filter(x => 'f:' + x !== id); else if (id.startsWith('n:')) r.regras.novas = r.regras.novas.filter(x => 'n:' + V.chaveRegra(x) !== id); else delete r.facetas[id]; gravar(); };
  if ($('alg-medir')) $('alg-medir').onclick = async e => { const b = e.target, eu = ++vez; b.disabled = true; try { const x = await V.efeito(null, limpo(r), 60, p => { if (eu === vez && $('alg-medida')) $('alg-medida').textContent = `A calcular: ${Math.round(p * 100)}%`; }); if (eu === vez && $('alg-medida')) $('alg-medida').textContent = `Face ao original, em ${x.n} mapas ao acaso mudam ${n1(x.conclusoes)}% das conclusões e ${n1(x.escolhas)}% das primeiras escolhas.`; } catch (x) { ctx.avisar(x.message); } usarAtiva(ctx.est); b.disabled = false; };
  if ($('alg-guardar')) $('alg-guardar').onclick = () => { const nome = $('alg-vnome').value.trim(); if (!nome) { ctx.avisar('Dá um nome à versão.'); return; }
    try { const v = { id: 'v' + Date.now().toString(36), base: M.VERSAO, nome, porque: $('alg-vporque').value.trim(), criada: new Date().toISOString(), ...limpo(r) }; v.cal = V.usar(v); const a = ctx.est.alg; a.versoes.push(v); a.ativa = v.id; a.rascunho = null; ctx.guardar(); desenhar(); scrollTo(0, 0); ctx.avisar(`«${nome}» está guardada e em uso.`); } catch (x) { usarAtiva(ctx.est); ctx.avisar(x.message); } };
  if ($('alg-largar')) $('alg-largar').onclick = () => { const a = ctx.est.alg, g = a.rascunho; a.rascunho = null; ctx.guardar(); desenhar(); ctx.avisar('Rascunho apagado.', 'Desfazer', () => { a.rascunho = g; ctx.guardar(); ctx.repintar(); }); };
}
const limpo = r => ({ facetas: structuredClone(r.facetas), regras: structuredClone(r.regras) });
const agendar = (t = 350) => { clearTimeout(relogio); vez++; if ($('alg-medir')) $('alg-medir').disabled = false; relogio = setTimeout(efeitoPessoa, t); };
function efeitoPessoa() {
  const alvo = $('alg-efeito'), m = ctx.mapa(), r = ctx.est.alg.rascunho; if (!alvo || !r || !resumo(r).length) return;
  if (!m) { alvo.innerHTML = '<p class="nota">Abre uma pessoa para veres aqui o que muda nela.</p>'; return; }
  try {
    V.usar(null); const a = analisar(m); V.usar(limpo(r)); const b = analisar(m), lado = x => x.conclusao.lado === 'meio' ? 'entre os dois' : f2(x.conclusao.texto).toLowerCase(), l = [];
    const tocadas = new Set(Object.keys(r.facetas));
    a.facetas.forEach((x, i) => { const y = b.facetas[i]; if (tocadas.has(x.id) || x.conclusao.lado !== y.conclusao.lado) l.push([tocadas.has(x.id) ? 0 : 2, nomeDe(x.id), `${n1(x.valor)} → ${n1(y.valor)}`, x.conclusao.lado === y.conclusao.lado ? `continua: ${lado(y)}` : `${lado(x)} → ${lado(y)}`]); });
    a.escolhas.forEach((x, i) => { const y = b.escolhas[i], nm = z => f2(V.original(z.opcoes[0].id).nome); if (x.opcoes[0].id !== y.opcoes[0].id) l.push([1, f2(ESCOLHA[x.id].nome), '', `${nm(x)} → ${nm(y)}`]); else if ([...tocadas].some(t => t.startsWith(x.id + '.'))) l.push([1, f2(ESCOLHA[x.id].nome), '', `continua: ${nm(y)}`]); });
    a.eixos.forEach((x, i) => { const y = b.eixos[i]; if (x.conclusao.lado !== y.conclusao.lado) l.push([3, 'Eixo ' + M.EIXOS.find(e => e.id === x.id).nome, `${n1(x.valor)} → ${n1(y.valor)}`, `${lado(x)} → ${lado(y)}`]); });
    l.sort((p, q) => p[0] - q[0]);
    alvo.innerHTML = `<p class="nota">Em ${esc(m.nome)}, face ao original:</p><ul class="mudancas">${l.slice(0, 12).map(x => `<li><span><b>${esc(x[1])}</b><small>${esc(x[3])}</small></span><span>${x[2]}</span></li>`).join('') || '<li>Nenhuma conclusão muda.</li>'}</ul>${l.length > 12 ? `<p class="nota">E mais ${l.length - 12}.</p>` : ''}`;
  } catch (x) { alvo.innerHTML = `<p class="nota">${esc(x.message)}</p>`; }
  usarAtiva(ctx.est);
}
