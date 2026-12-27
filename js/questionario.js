// Página para enviar a outras pessoas: 24 perguntas, data de nascimento no fim, resultado, e um código para devolver.
// Tudo é calculado no dispositivo de quem responde. Só sai daqui o que a pessoa partilhar.
import { iniciar, mapaDeNascimento } from './calculo.js';
import { carregar, procurar, rotulo, ZONAS } from './lugares.js';
import { analisar } from '../personalidade/motor.js';
import { PERGUNTAS, completa, codificar, avaliar, perfilDe } from './respostas.js';
import { paraLinha } from './versoes.js';

const m = document.getElementById('m'), $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), min = s => s[0].toLowerCase() + s.slice(1), n1 = v => v.toLocaleString('pt-PT', { maximumFractionDigits: 1 });
const CH = 'questionario:v1', N = PERGUNTAS.length;
const baralha = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// A ordem das opções e o lado das frases mudam de pessoa para pessoa, para a posição não influenciar.
const novo = viu => ({ passo: -1, r: {}, viu: !!viu, ordem: Object.fromEntries(PERGUNTAS.map(p => [p.id, p.tipo === 'eixo' ? Math.random() < .5 : baralha(p.opcoes.map(o => o.id))])), nasc: {} });
let S, pronto = null; try { S = JSON.parse(localStorage.getItem(CH)); } catch { /* sem armazenamento */ }
if (!S?.ordem || PERGUNTAS.some(p => !(p.id in S.ordem) || (p.opcoes && p.opcoes.some(o => !S.ordem[p.id].includes?.(o.id))))) S = novo();
const gravar = () => { try { localStorage.setItem(CH, JSON.stringify(S)); } catch { /* sem armazenamento */ } };
const vai = n => { S.passo = n; gravar(); mostra(); scrollTo(0, 0); m.focus({ preventScroll: true }); };
const motor = () => pronto ??= iniciar().catch(e => { pronto = null; throw e; });

function inicio() {
  m.innerHTML = `<h1>Questionário de personalidade</h1><p>São ${N} perguntas, cerca de cinco minutos. Metade é sobre ti e metade sobre o que te atrai e o que procuras no amor.</p><p>Responde como és na maior parte do tempo, em comparação com as pessoas que conheces, e não como gostavas de ser.</p><p>No fim escreves a data de nascimento e vês onde o teu mapa astral bate certo contigo e onde falha. É para testar um modelo, não é um teste psicológico.</p><p class="sub">As respostas e a data de nascimento ficam neste dispositivo. No fim, escolhes se queres enviar as respostas a quem te pediu.</p><div class="pe um"><button id="go">Começar</button></div>`;
  $('go').onclick = () => vai(0);
}
function pergunta(i) {
  const p = PERGUNTAS[i], a = S.r[p.id], eixo = p.tipo === 'eixo', troca = eixo && S.ordem[p.id], [e, d] = troca ? [p.alto, p.baixo] : [p.baixo, p.alto];
  const v = eixo ? [-2, -1, 0, 1, 2].map(x => troca ? -x : x) : [], nomes = [`Muito: ${e}`, `Um pouco: ${e}`, 'Entre as duas', `Um pouco: ${d}`, `Muito: ${d}`];
  m.innerHTML = `<div class="prog"><div><span>${p.seccao}</span><span>${i + 1} de ${N}</span></div><i><b style="width:${(i + 1) / N * 100}%"></b></i></div><h2>${p.pergunta || 'Qual das frases te descreve melhor?'}</h2>` +
    (eixo ? `<div class="frases"><p>${e}</p><p>${d}</p></div><div class="pts" role="group" aria-label="Resposta">${v.map((x, k) => `<button data-v="${x}" aria-pressed="${a === x}" aria-label="${esc(nomes[k])}"></button>`).join('')}</div><div class="legp" aria-hidden="true"><span>muito</span><span>entre as duas</span><span>muito</span></div>`
      : `<p class="sub">Escolhe uma ou duas.</p><div class="opcs">${S.ordem[p.id].map(id => p.opcoes.find(o => o.id === id)).map(o => `<button data-o="${o.id}" aria-pressed="${!!a?.includes(o.id)}">${o.nome}<small>${o.texto}</small></button>`).join('')}</div>`) +
    `<div class="pe"><button class="sec" id="tras">Voltar</button><button id="frente"${a == null || a.length === 0 ? ' disabled' : ''}>Seguinte</button></div>`;
  $('tras').onclick = () => vai(i - 1); $('frente').onclick = () => vai(i + 1); if (i > N - 6) motor().catch(() => { });
  const bs = m.querySelectorAll('[aria-pressed]');
  for (const b of bs) b.onclick = () => {
    if (eixo) S.r[p.id] = +b.dataset.v;
    else { const o = b.dataset.o, l = S.r[p.id] || []; S.r[p.id] = l.includes(o) ? l.filter(x => x !== o) : [...l, o].slice(-2); } // à terceira escolha, sai a mais antiga
    for (const x of bs) x.setAttribute('aria-pressed', eixo ? S.r[p.id] === +x.dataset.v : S.r[p.id].includes(x.dataset.o));
    $('frente').disabled = !eixo && !S.r[p.id].length; gravar();
  };
}
function nascimento() {
  const n = S.nasc;
  m.innerHTML = `<h2>Já está. Falta a data de nascimento</h2><p class="sub">Serve para calcular o teu mapa neste dispositivo. Não é enviada a ninguém.</p><form id="f" novalidate><label>Data de nascimento<input type="date" id="data" min="1900-01-01" max="2100-12-31" value="${esc(n.data)}"></label><label>Hora<input type="time" id="hora" value="${esc(n.hora)}" ${n.semhora ? 'disabled' : ''}></label><label class="ck"><input type="checkbox" id="semhora"${n.semhora ? ' checked' : ''}> Não sei a hora</label>
    <label>Onde nasceste<select id="zona">${Object.entries(ZONAS).map(([k, t]) => `<option value="${k}"${k === n.zona ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
    <div class="lug"><label for="local">Cidade, vila ou aldeia</label><input id="local" role="combobox" aria-expanded="false" aria-controls="lista" autocomplete="off" placeholder="Começa a escrever o nome" value="${esc(n.local?.nome)}"><div id="lista" role="listbox" hidden></div></div>
    <label class="ck"><input type="checkbox" id="viu"${S.viu ? ' checked disabled' : ''}> Já conhecia o que esta análise diz do meu mapa</label><p id="erro" role="alert"></p><div class="pe"><button type="button" class="sec" id="tras">Voltar</button><button id="ver">Ver resultado</button></div></form>`;
  motor().catch(() => { }); carregar($('zona').value).catch(() => { });
  const li = $('lista'), inp = $('local'); let op = [], i = -1, ped = 0;
  const fechar = () => { li.hidden = true; inp.setAttribute('aria-expanded', 'false'); }, marca = () => li.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
  const usar = l => { inp.value = rotulo(l); n.local = { nome: inp.value, lat: l.lat, lon: l.lon, fuso: l.fuso }; fechar(); gravar(); };
  $('zona').onchange = () => { n.zona = $('zona').value; n.local = null; inp.value = ''; fechar(); carregar(n.zona).catch(() => { }); };
  inp.oninput = async () => { const eu = ++ped; n.local = null; try { const d = await carregar($('zona').value); if (eu !== ped) return; op = procurar(d, inp.value); } catch { $('erro').textContent = 'Não consegui abrir a lista de locais. Vê a ligação à internet e tenta outra vez.'; return; }
    li.innerHTML = op.map(l => `<button type="button" role="option" tabindex="-1">${esc(rotulo(l))}</button>`).join('') + (op.mais ? `<p>Há mais ${op.mais}. Junta ${$('zona').value === 'portugal' ? 'o concelho' : 'o país ou o estado'}.</p>` : '') || (inp.value.trim().length > 1 ? '<p>Não encontrei. Vê se a zona está certa ou tenta a localidade mais próxima.</p>' : ''); li.hidden = !li.innerHTML; i = op.length ? 0 : -1; marca(); inp.setAttribute('aria-expanded', String(!li.hidden)); if (!li.hidden && innerWidth <= 560) inp.parentElement.scrollIntoView({ block: 'start' }); };
  inp.onkeydown = e => { if (li.hidden || !op.length) return; if (e.key === 'ArrowDown') i = (i + 1) % op.length; else if (e.key === 'ArrowUp') i = (i - 1 + op.length) % op.length; else if (e.key === 'Enter') { e.preventDefault(); usar(op[i]); return; } else if (e.key === 'Escape') { fechar(); return; } else return; e.preventDefault(); marca(); };
  li.onpointerdown = e => { e.preventDefault(); const k = [...li.querySelectorAll('button')].indexOf(e.target.closest('button')); if (k >= 0) usar(op[k]); else fechar(); }; inp.onblur = () => setTimeout(fechar, 150);
  const guarda = () => { Object.assign(n, { data: $('data').value, hora: $('hora').value, semhora: $('semhora').checked, zona: $('zona').value }); $('hora').disabled = n.semhora; $('erro').textContent = ''; gravar(); };
  $('f').onchange = guarda; $('tras').onclick = () => vai(N - 1);
  $('f').onsubmit = async e => { e.preventDefault(); guarda(); $('ver').disabled = true; try { await motor().catch(() => { throw new Error('Não consegui carregar o cálculo. Vê a ligação à internet e tenta outra vez.'); }); calcula(); S.antes = $('viu').checked; S.viu = true; S.dia = new Date().toISOString().slice(0, 10); vai(N + 1); } catch (x) { if ($('erro')) { $('erro').textContent = x.message; $('ver').disabled = false; } } };
}
function calcula() {
  const n = S.nasc; if (!completa(S.r)) throw new Error('Faltam respostas. Volta atrás para as completar.'); if (!n.data) throw new Error('Falta a data de nascimento.'); if (!n.semhora && !n.hora) throw new Error('Escreve a hora ou marca "Não sei a hora".'); if (!n.local) throw new Error('Escolhe um local da lista.');
  const mapa = mapaDeNascimento({ nome: '', data: n.data, hora: n.semhora ? null : n.hora, local: n.local, casas: 'W', nodo: 'verdadeiro' }), analise = analisar(mapa);
  return { mapa, analise, ...avaliar({ respostas: S.r }, perfilDe(analise), !analise.semHora) };
}
const tuDizes = x => x.p.tipo === 'eixo' ? (x.resposta === 0 ? 'entre as duas' : (Math.abs(x.resposta) === 1 ? 'um pouco: ' : '') + min(x.resposta < 0 ? x.p.baixo : x.p.alto)) : x.resposta.map(id => min(x.p.opcoes.find(o => o.id === id).nome)).join(' e ');
const mapaDiz = x => x.p.tipo === 'eixo' ? (x.dito === 1 ? 'entre as duas' : min(x.dito ? x.p.alto : x.p.baixo)) : [0, 1].map(k => min(x.p.opcoes[x.dito.indexOf(k)].nome)).join(' e ');
const tema = p => p.tipo === 'eixo' ? (p.pergunta ? p.pergunta.replace(', atrai-te mais:', ': ') : '') + `${p.baixo} / ${min(p.alto)}` : p.pergunta;
async function resultado() {
  let c; m.innerHTML = '<p role="status">A calcular o teu mapa…</p>'; try { await motor(); c = calcula(); } catch { vai(N); return; }
  const a = Math.round(c.acima), fora = a >= 95 ? 'É mais do que o acaso costuma dar: só cerca de 5 em cada 100 mapas ao acaso chegam aqui. Ainda assim, uma pessoa sozinha não prova o modelo.' : a <= 5 ? 'É menos do que o acaso costuma dar: contigo, o modelo falhou.' : a >= 80 ? 'É um pouco melhor do que a média, mas ainda pode ser sorte.' : a <= 20 ? 'É pior do que a média, mas ainda pode ser azar.' : 'É o que se espera do acaso.';
  const lo = Math.floor(Math.min(c.total, ...c.acaso)), hi = Math.floor(Math.max(c.total, ...c.acaso)), h = Array(hi - lo + 1).fill(0); c.acaso.forEach(t => h[Math.floor(t) - lo]++); const mx = Math.max(...h), eu = Math.floor(c.total) - lo;
  const g = [['Onde bate certo', x => x.pontos >= .75], ['Onde fica perto', x => x.pontos > .25 && x.pontos < .75], ['Onde não bate certo', x => x.pontos <= .25]], li = x => `<li><span class="sub peq">${tema(x.p)}</span><span><b>Tu:</b> ${tuDizes(x)}.</span><span class="sub"><b>Mapa:</b> ${mapaDiz(x)}.</span></li>`;
  m.innerHTML = `<h1>O teu mapa e as tuas respostas</h1><p class="grande">O teu mapa acerta mais nas tuas respostas do que <b>${a}%</b> dos mapas ao acaso.</p><p>Fez ${n1(c.total)} pontos em ${N}. Um mapa ao acaso faz em média ${n1(c.media)}. ${fora}</p>
    <figure><div class="hist" role="img" aria-label="Pontos de ${c.acaso.length} mapas ao acaso, de ${lo} a ${hi + 1}. O teu tem ${n1(c.total)}.">${h.map((v, k) => `<i class="${k === eu ? 'eu' : ''}" style="height:${Math.max(v / mx * 100, k === eu ? 5 : v ? 2 : 0)}%"></i>`).join('')}</div><div><span>${lo} pontos</span><span>a vermelho, o teu mapa</span><span>${hi + 1}</span></div></figure>
    <section class="enviar"><h2>Enviar a quem te pediu</h2><p>Vão as tuas ${N} respostas, o que o mapa dizia em cada uma, o dia de hoje e se sabias a hora de nascimento. Não vão a data, a hora nem o local.</p><label>O teu nome ou alcunha (opcional)<input id="alc" maxlength="40" autocomplete="off" value="${esc(S.alc)}"></label>
      <label class="ck"><input type="checkbox" id="pos"${S.pos ? ' checked' : ''}><span>Enviar também as posições dos planetas<small>Permitem testar versões novas do modelo com as tuas respostas. Quem as receber consegue descobrir a tua data de nascimento${c.analise.semHora ? '' : ' e a hora'}.</small></span></label>
      <button id="env">Enviar respostas</button><button class="sec" id="cop">Copiar código</button><p id="dito" class="sub peq" role="status"></p><textarea id="cod" readonly hidden aria-label="Código para copiar"></textarea></section>
    ${g.map(([t, f]) => { const l = c.itens.filter(f); return l.length ? `<section><h2>${t} (${l.length})</h2><ul class="itens">${l.map(li).join('')}</ul></section>` : ''; }).join('')}
    <details class="abre"><summary>Como se contam os pontos</summary><p class="sub">Uma resposta igual à do mapa vale 1, uma vizinha vale meio, uma oposta vale 0. Nas listas, conta 1 se a tua opção for uma das duas primeiras do mapa e meio se estiver na metade de cima. As mesmas respostas são depois postas ao lado de mapas ao acaso, para descontar as respostas que quase toda a gente dá.</p></details>
    <p style="padding-bottom:36px"><button class="sec" id="de">Apagar tudo deste dispositivo</button></p>`;
  const codigo = () => codificar({ respostas: S.r, analise: c.analise, dia: S.dia, nome: $('alc').value.trim(), conhecia: S.antes, posicoes: $('pos').checked ? paraLinha(c.mapa) : null }), diz = t => $('dito').textContent = t;
  $('alc').oninput = () => { S.alc = $('alc').value; gravar(); }; $('pos').onchange = () => { S.pos = $('pos').checked; gravar(); };
  const copiar = async t => { try { await navigator.clipboard.writeText(t); diz('Copiado. Agora cola numa mensagem a quem te pediu.'); } catch { $('cod').hidden = false; $('cod').value = t; $('cod').select(); diz('Copia o texto em baixo e envia-o a quem te pediu.'); } };
  $('env').onclick = async () => { const url = new URL('./', location.href).href.split('#')[0] + '#r=' + codigo(); if (navigator.share) try { await navigator.share({ text: 'As minhas respostas ao questionário:', url }); diz('Obrigado.'); return; } catch (e) { if (e.name === 'AbortError') return; } copiar('As minhas respostas ao questionário: ' + url); };
  $('cop').onclick = () => copiar(codigo());
  let certo = false; $('de').onclick = () => { if (!certo) { certo = true; $('de').textContent = 'Apagar as respostas e a data? Carrega outra vez'; return; } S = novo(); try { localStorage.removeItem(CH); } catch { /* nada a apagar */ } mostra(); scrollTo(0, 0); };
}
function mostra() { const i = S.passo; i < 0 ? inicio() : i < N ? pergunta(i) : i === N ? nascimento() : resultado(); }
mostra();
if ('serviceWorker' in navigator && window.top === window) navigator.serviceWorker.getRegistration().then(r => r?.update()).catch(() => { });
