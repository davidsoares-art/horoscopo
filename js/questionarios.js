// Ecrã "Questionários": enviar a página a outras pessoas, juntar os códigos que elas devolvem e compará-los em conjunto.
import * as M from '../personalidade/modelo.js';
import { analisar } from '../personalidade/motor.js';
import * as V from './versoes.js';
import * as R from './respostas.js';
import { versaoAtiva, usarAtiva } from './algoritmo.js';

const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), n0 = v => String(Math.round(v)), n1 = v => v.toFixed(1).replace('.', ','), dia = t => new Date(t).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' });
const POUCAS = 10;
let ctx, vez = 0;
/** Junta códigos novos ao que já existe. */
export function receber(est, texto) {
  est.resp ??= []; const { boas, mas } = R.lerCodigos(texto); let novas = 0;
  for (const r of boas) if (!est.resp.some(x => x.id === r.id)) { est.resp.push({ ...r, recebida: new Date().toISOString() }); novas++; }
  return { novas, repetidas: boas.length - novas, mas };
}
export const textoRecebido = ({ novas, repetidas, mas }) => [novas && `${novas} ${novas === 1 ? 'resposta nova' : 'respostas novas'}.`, repetidas && `${repetidas} já ${repetidas === 1 ? 'estava' : 'estavam'} aqui.`, mas && `${mas} ${mas === 1 ? 'código veio incompleto' : 'códigos vieram incompletos'}: pede para copiar outra vez.`].filter(Boolean).join(' ') || 'Não encontrei nenhum código nesse texto.';

const nomeR = r => r.nome || `Sem nome, ${dia(r.dia)}`;
/** O mapa de quem respondeu, se der para o ter: pelas posições enviadas ou por uma pessoa guardada. */
function mapaR(r) { if (r.posicoes) return V.deResposta(r.posicoes); const e = r.pessoa && ctx.est.mapas.find(x => x.id === r.pessoa); try { return e ? ctx.mapaDe(e) : null; } catch { return null; } }
const comHora = a => !a.semHora;
/** Avaliação com o modelo original. Sem mapa, vale a que veio no código, se for da mesma versão. */
function avOriginal(r) { const m = mapaR(r); if (m && M.VERSAO === R.ACASO.versao) { V.usar(null); const a = analisar(m); return R.avaliar(r, R.perfilDe(a), comHora(a)); } return r.modelo === R.ACASO.versao ? R.avaliar(r, r.q, r.comHora) : null; }
function avVersao(r, v) { const m = mapaR(r); if (!m) return null; V.usar(v); const a = analisar(m); return R.avaliar(r, R.perfilDe(a), comHora(a), v.ref); }

export function vQuestionarios(c) {
  ctx = c; const est = ctx.est; est.resp ??= []; const proprio = !window.claude && location.protocol.startsWith('http') && !/claudeusercontent|localhost\.frame|frame\.localhost/.test(location.host), url = new URL('questionario.html', location.href.split('#')[0]).href;
  $('vista').innerHTML = `<section class="band"><h2>Enviar a outras pessoas</h2><p>São 24 perguntas, cerca de cinco minutos. Quem responde só vê o mapa no fim, e devolve-te um código.</p>
      ${proprio ? `<div class="envio"><input id="q-link" readonly aria-label="Ligação do questionário" value="${esc(url)}"><button id="q-enviar">Partilhar</button></div>` : '<p class="nota">A ligação para enviar aparece aqui quando abrires a app no endereço próprio dela.</p>'}
      <p class="nota">A data, a hora e o local de nascimento ficam no dispositivo de quem responde. As posições dos planetas só vêm se a pessoa aceitar, porque permitem descobrir a data.</p></section>
    <section class="band"><h2>Juntar respostas</h2><label for="q-txt">Cola aqui os códigos que recebeste. Podes colar as mensagens inteiras, várias de uma vez.</label><textarea id="q-txt" spellcheck="false"></textarea><button id="q-juntar">Juntar</button></section>
    <div id="q-res"></div>`;
  if ($('q-enviar')) $('q-enviar').onclick = () => ctx.partilhar(url, 'Ligação copiada.', 'Queres responder a este questionário? No fim, envia-me o resultado.');
  $('q-juntar').onclick = () => { const x = receber(est, $('q-txt').value); if (x.novas) { $('q-txt').value = ''; ctx.guardar(); } ctx.avisar(textoRecebido(x)); resultados(); };
  resultados();
}
const barra = (m, nome) => `<div class="escala" role="img" aria-label="${esc(nome)}: ${n0(m)} em 100, o acaso é 50"><i style="left:${Math.min(99, Math.max(1, m))}%"></i></div>`;
const leitura = g => g.n < POUCAS ? `Com ${g.n} ${g.n === 1 ? 'pessoa' : 'pessoas'} ainda não se pode concluir nada. A partir de ${POUCAS} já se nota um efeito médio.` : g.z >= 2 ? 'É mais do que o acaso costuma dar. Confirma com respostas novas antes de mudares pesos por causa disto.' : g.z <= -2 ? 'É menos do que o acaso costuma dar: nestas pessoas, o modelo falha.' : 'É o que se espera do acaso: estas respostas não apoiam o modelo.';
const oQue = p => p.tipo === 'eixo' ? `${p.pergunta ? p.pergunta.replace(', atrai-te mais:', ': ') : ''}${p.baixo} / ${p.alto[0].toLowerCase()}${p.alto.slice(1)}` : p.pergunta;
function resultados() {
  const est = ctx.est, z = $('q-res'), v = versaoAtiva(est); vez++;
  if (!est.resp.length) { z.innerHTML = '<section class="band"><h2>Ainda não há respostas</h2><p>Quando juntares a primeira, a comparação aparece aqui.</p></section>'; return; }
  const l = est.resp.map(r => ({ r, a: avOriginal(r) })); usarAtiva(est);
  const conta = l.filter(x => x.a && !x.r.conhecia), g = R.grupo(conta.map(x => x.a)), fora = l.filter(x => x.r.conhecia).length, velhas = l.filter(x => !x.a).length, gente = est.mapas.map(e => `<option value="${esc(e.id)}">${esc(e.nome)}</option>`).join('');
  z.innerHTML = `<section class="band"><h2>Em conjunto</h2>${g ? `<p class="grande">O mapa de cada pessoa acerta mais nas respostas dela do que <b>${n0(g.media)}%</b> dos mapas ao acaso, em média. Por sorte daria 50%.</p>${barra(g.media, 'Média')}<p>${leitura(g)}</p>` : '<p>Falta uma resposta que se possa contar.</p>'}
      ${fora ? `<p class="nota">${fora === 1 ? 'Uma pessoa já conhecia' : `${fora} pessoas já conheciam`} o que o mapa diz e não ${fora === 1 ? 'conta' : 'contam'} para esta média.</p>` : ''}${velhas ? `<p class="nota">${velhas === 1 ? 'Uma resposta veio' : `${velhas} respostas vieram`} de outra versão do modelo, sem posições, e não ${velhas === 1 ? 'conta' : 'contam'}.</p>` : ''}</section>
    ${v ? `<section class="band"><h2>Com a versão «${esc(v.nome)}»</h2><div id="q-ver"></div></section>` : ''}
    ${g ? `<section class="band"><h2>Pergunta a pergunta</h2><p class="nota">A diferença entre o que os mapas acertam e o que acertariam mapas ao acaso, em pontos de 0 a 100. ${g.n < POUCAS ? 'Com tão poucas pessoas, estas diferenças são quase só sorte.' : 'Com 24 perguntas, é normal uma ou duas destacarem-se por sorte.'}</p><ul class="pergs">${g.perguntas.map(x => `<li><span>${esc(oQue(x.p))}</span><b class="${Math.round(x.dif * 100) > 0 ? 'mais' : Math.round(x.dif * 100) < 0 ? 'menos' : ''}">${Math.round(x.dif * 100) > 0 ? '+' : Math.round(x.dif * 100) < 0 ? '−' : ''}${n0(Math.abs(x.dif) * 100)}</b></li>`).join('')}</ul></section>` : ''}
    <section class="band"><h2>${est.resp.length} ${est.resp.length === 1 ? 'resposta' : 'respostas'}</h2><p class="nota">Para experimentar outra versão do algoritmo é preciso o mapa. Se a pessoa não enviou as posições mas já a tens guardada, liga-a aqui.</p><ul class="gente resps">${l.map(({ r, a }) => `<li><div><h3>${esc(nomeR(r))}</h3><p>${a ? `Acima de ${n0(a.acima)}% dos mapas ao acaso (${n1(a.total)} pontos em ${a.maximo})` : `Respondeu com o modelo ${esc(r.modelo)}`}</p><small>${[dia(r.dia), r.comHora ? '' : 'sem hora de nascimento', r.conhecia ? 'já conhecia o resultado' : '', r.posicoes ? 'enviou as posições' : ''].filter(Boolean).join(', ')}</small></div><div class="bot">${r.posicoes ? '' : `<select data-liga="${r.id}" aria-label="Pessoa guardada que corresponde a ${esc(nomeR(r))}"><option value="">Ligar a uma pessoa</option>${gente}</select>`}<button class="sec" data-tira="${r.id}" aria-label="Apagar a resposta de ${esc(nomeR(r))}">Apagar</button></div></li>`).join('')}</ul></section>`;
  for (const s of z.querySelectorAll('[data-liga]')) { const r = est.resp.find(x => x.id === s.dataset.liga); s.value = est.mapas.some(e => e.id === r.pessoa) ? r.pessoa : ''; s.onchange = () => { r.pessoa = s.value || null; ctx.guardar(); resultados(); }; }
  z.onclick = e => { const b = e.target.closest('[data-tira]'); if (!b) return; const i = est.resp.findIndex(x => x.id === b.dataset.tira), [r] = est.resp.splice(i, 1); ctx.guardar(); resultados(); ctx.avisar(`A resposta de ${nomeR(r)} foi apagada.`, 'Desfazer', () => { est.resp.splice(i, 0, r); ctx.guardar(); ctx.repintar(); }); };
  if (v) comVersao(v, l);
}
/** Compara a versão em uso com o original nas mesmas pessoas, separando as que já lá estavam quando a versão foi feita. */
async function comVersao(v, l) {
  const eu = vez, alvo = $('q-ver'), tem = l.filter(x => !x.r.conhecia && x.a && mapaR(x.r)); if (!tem.length) { alvo.innerHTML = '<p>Nenhuma destas pessoas tem o mapa disponível, por isso só dá para as comparar com o original.</p>'; return; }
  try {
    if (v.ref?.modelo !== M.VERSAO) { await V.carregarAmostra(); const ref = await V.referencia(v, R.perfilDe, 250, p => { if (eu === vez) alvo.innerHTML = `<p role="status">A preparar a comparação: ${n0(p * 100)}%</p>`; else throw 0; }); v.ref = ref; ctx.guardar(); }
    if (eu !== vez) return;
    const linhas = [['Respostas novas, depois da versão', tem.filter(x => x.r.recebida > v.criada)], ['Respostas que já tinhas', tem.filter(x => x.r.recebida <= v.criada)]].filter(x => x[1].length).map(([n, xs]) => [n, R.grupo(xs.map(x => x.a)), R.grupo(xs.map(x => avVersao(x.r, v)))]);
    alvo.innerHTML = `<table class="comp"><thead><tr><th>Pessoas</th><th>Original</th><th>Esta versão</th></tr></thead><tbody>${linhas.map(([n, a, b]) => `<tr><th>${n} (${a.n})</th><td>${n0(a.media)}%</td><td>${n0(b.media)}%</td></tr>`).join('')}</tbody></table><p class="nota">Só as respostas novas mostram se a versão melhorou. As que já tinhas podem ter servido para escolher a mudança, e nelas é fácil parecer melhor.</p>`;
  } catch (x) { if (x) { console.error(x); if (eu === vez) alvo.innerHTML = '<p>Não consegui fazer a comparação com esta versão.</p>'; } }
  usarAtiva(ctx.est);
}
