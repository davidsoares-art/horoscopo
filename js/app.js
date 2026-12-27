import { SIGNOS, SIGNO, PONTOS, PONTO, ASPETO, ELEMENTOS, MODOS, CASAS, DIGNIDADES, PLANETAS } from './constantes.js';
import { iniciar, mapaDeNascimento, mapaManual } from './calculo.js';
import { textoDiferenca } from './tempo.js';
import { analisar, textoAspeto } from './analise.js';
import { painel, ligar, G, signoTxt, aspetosDe } from './posicoes.js';
import { vCeu } from './ceu.js';
import { vPessoas, pastas, pastaDe, pastaAberta, criarPasta, trazerPastas, opcoesPasta } from './pessoas.js';
import { carregar, procurar, rotulo, ZONAS, zonaDe } from './lugares.js';
import * as Pers from '../personalidade/paginas.js';
import { lerPosicoes } from './colar.js';
import * as Alg from './algoritmo.js';
import * as V from './versoes.js';
import { respostaValida } from './respostas.js';
import { vQuestionarios, receber, textoRecebido } from './questionarios.js';

const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CHAVE = 'mapa-astral:v1', VISTAS = ['mapa', 'elementos', 'aspetos', 'analise', 'personalidade', 'pessoas', 'ceu', 'questionarios', 'algoritmo', 'copia', 'sobre'], AREAS = ['pessoas', 'ceu', 'questionarios', 'algoritmo', 'copia', 'sobre'];
const EXEMPLO = { id: 'exemplo-pessoa', tipo: 'nascimento', nome: 'Fernando Pessoa (exemplo)', data: '1888-06-13', hora: '15:20', local: { nome: 'Lisboa, Portugal', lat: 38.725, lon: -9.15, fuso: 'Europe/Lisbon' }, casas: 'W', nodo: 'verdadeiro' };
const feitos = new Map(); // mapa e análise já calculados, por pessoa
let est = { mapas: [EXEMPLO], ativo: EXEMPLO.id }, mapa = null, sel = null, menores = false, rasc = null, guardaOk = true, relogio, ultima = '';

try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (Array.isArray(g?.mapas)) est = g; } catch { guardaOk = false; }
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch { guardaOk = false; } };
const calcular = e => e.tipo === 'manual' ? mapaManual(e) : mapaDeNascimento(e);
/** Mapa de uma pessoa guardada; refaz-se quando os dados mudam. A pasta não conta. */
const chaveDe = e => JSON.stringify({ ...e, pasta: undefined });
function mapaDe(e) {
  const k = chaveDe(e), g = feitos.get(e.id);
  if (g?.k === k) return g.m;
  const m = calcular(e); feitos.set(e.id, { k, m }); return m;
}
const pessoa = () => est.mapas.find(x => x.id === est.ativo);
/** A análise com a versão do algoritmo em uso. */
function analiseDe(m) {
  Alg.usarAtiva(est); const q = V.assinatura();
  for (const g of feitos.values()) if (g.m === m) { if (g.q !== q || !g.r) { g.r = Pers.analisar(m); g.q = q; } return g.r; }
  return Pers.analisar(m);
}
const num = (x, n = 1) => x.toFixed(n).replace('.', ',');
function avisar(t, acao, fn) {
  clearTimeout(relogio); $('aviso').innerHTML = `<span>${esc(t)}</span>${acao ? `<button>${esc(acao)}</button>` : ''}`; $('aviso').hidden = false;
  if (fn) $('aviso').querySelector('button').onclick = () => { $('aviso').hidden = true; fn(); };
  relogio = setTimeout(() => $('aviso').hidden = true, 8000);
}

async function partilhar(texto, feito, mensagem) {
  if (mensagem && navigator.share) try { await navigator.share({ text: mensagem, url: texto }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(texto); avisar(feito); } catch { abrirCopia(texto); }
}
/** Quando não dá para copiar, mostra o texto para copiar à mão. */
function abrirCopia(texto) { $('zonaCopias').hidden = false; $('zonaCopias').innerHTML = '<label for="t-copia">Copia este texto</label><textarea id="t-copia" readonly></textarea>'; $('t-copia').value = texto; $('t-copia').focus(); $('t-copia').select(); }
const ctx = { get est() { return est; }, guardar: () => guardar(), avisar, partilhar, mapa: () => mapa, mapaDe, repintar: () => pintar(), abrirPessoa: (id, onde) => { if (onde === 'editar') { abrirForm(est.mapas.find(x => x.id === id)); return; } ir(onde); abrir(id); scrollTo(0, 0); } };

/* ---------- Vistas ---------- */
const vista = () => { const h = location.hash.slice(1); return VISTAS.includes(h) ? h : 'ceu'; };
function pintar() {
  $('b-pessoas').innerHTML = `Pessoas <span class="longo">(${est.mapas.length})</span>`;
  const form = rasc !== null; ultima = vista();
  $('zonaCopias').hidden = true; $('form').hidden = !form; $('vista').hidden = form; const v = vista(), area = AREAS.includes(v) && (v !== 'pessoas' || est.mapas.length > 0); $('nav').hidden = form || !mapa || area; $('areas').hidden = form || !(area || !mapa);
  document.querySelectorAll('nav a').forEach(a => a.hash.slice(1) === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelectorAll('.acoes [data-ir]').forEach(b => !form && b.dataset.ir === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('nav').classList.toggle('solta', v === 'personalidade');
  if (form) { $('nome').textContent = rasc.id ? 'Editar dados' : 'Nova pessoa'; $('sub').textContent = ''; return; }
  if (v === 'pessoas' && est.mapas.length) { $('nome').textContent = 'Pessoas'; $('sub').textContent = ''; vPessoas(ctx); return; }
  if (v === 'ceu') { vCeu(ctx); return; }
  if (v === 'copia') { $('nome').textContent = 'Cópia de segurança'; $('sub').textContent = ''; vCopia(); return; }
  if (v === 'sobre') { $('nome').textContent = 'Sobre a app'; $('sub').textContent = ''; $('vista').innerHTML = SOBRE; return; }
  if (v === 'questionarios') { $('nome').textContent = 'Questionários'; $('sub').textContent = 'O que as pessoas respondem, comparado com o mapa delas'; vQuestionarios(ctx); return; }
  if (v === 'algoritmo') { $('nome').textContent = 'Algoritmo'; $('sub').textContent = 'As regras que passam do mapa para a personalidade'; Alg.vAlgoritmo(ctx); return; }
  if (!mapa) { $('nome').textContent = 'Mapa astral'; $('sub').textContent = ''; $('vista').innerHTML = '<section class="band"><h2>Ainda não há ninguém guardado</h2><p>Carrega em "Nova pessoa" e usa a data, a hora e o local de nascimento, ou escreve as posições do mapa.</p></section>'; return; }
  const n = mapa.nascimento, e = pessoa();
  $('nome').textContent = mapa.nome;
  $('sub').textContent = n ? [new Date(n.data + 'T12:00Z').toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), n.hora ? `${n.hora} (UTC${textoDiferenca(n.diferencaUtc)})` : 'hora desconhecida', n.local.nome].filter(Boolean).join(', ') : 'Posições introduzidas à mão';
  const av = [...mapa.avisos, ...(n && !n.horaConhecida ? ['Sem hora, não há Ascendente, Meio do Céu, casas, hemisférios nem Roda da Fortuna. As posições são as do meio-dia; a Lua pode variar até cerca de 7° para cada lado.'] : []), ...(guardaOk ? [] : ['Este browser não deixa guardar dados. Os mapas perdem-se ao fechar a página; usa a cópia de segurança.'])];
  $('vista').innerHTML = (av.length ? `<div class="band avs">${av.map(a => `<p>${esc(a)}</p>`).join('')}</div>` : '') + { mapa: vMapa, elementos: vElementos, aspetos: vAspetos, analise: vAnalise, personalidade: vPersonalidade }[v]() +
    `<section class="band bot"><button class="sec" id="editar">Editar dados</button><button class="sec" id="apagar">Apagar ${esc(e.nome)}</button></section>`;
  $('editar').onclick = () => abrirForm(e); $('apagar').onclick = apagar;
  if (v === 'mapa') ligar(mapa, sel, id => { sel = id; return leitura(); });
  if (v === 'personalidade') ligarPersonalidade();
  if (v === 'aspetos') $('menores').onchange = ev => { menores = ev.target.checked; pintar(); $('menores').focus(); };
}
function leitura() {
  const p = mapa.pontos.find(x => x.id === sel);
  if (!p) return '<h3>Toca num planeta</h3><p>Destaca as ligações dele na roda e mostra a leitura.</p>';
  const it = analisar(mapa).flatMap(s => s.itens).find(i => i.titulo.startsWith(PONTO[p.id === 'nodo_sul' ? 'nodo_norte' : p.id].nome + ' em ') && !/ com /.test(i.titulo));
  const as = aspetosDe(mapa, sel);
  return `<h3>${esc(it?.titulo ?? `${PONTO[p.id].nome} em ${signoTxt(p)}`)}</h3><p>${esc(it?.texto ?? '')}</p><small>${p.intervalo ? `Nesse dia: de ${p.intervalo.de.texto} ${SIGNO[p.intervalo.de.signo].nome} a ${p.intervalo.ate.texto} ${SIGNO[p.intervalo.ate.signo].nome}. ` : ''}${as.length ? 'Ligações: ' + as.join(', ') + '.' : 'Sem aspetos maiores.'}</small>`;
}
function vMapa() {
  const m = mapa, f = m.faseLua, h = m.hemisferios, mo = Object.entries(m.modos).sort((a, b) => b[1].pontuacao - a[1].pontuacao)[0];
  const el = Object.entries(m.elementos).sort((a, b) => b[1].pontuacao - a[1].pontuacao)[0];
  const cx = [['Elemento e modo', `${ELEMENTOS[el[0]]}, ${MODOS[mo[0]].toLowerCase()}`, `${num(el[1].percentagem, 0)}% e ${num(mo[1].percentagem, 0)}% da pontuação`],
    f && ['Fase da Lua', f.possiveis.join(' ou '), `${num(f.iluminacao * 100, 0)}% iluminada, ${f.crescente ? 'a crescer' : 'a minguar'}`],
    h && ['Hemisférios', `${h.acima.length} acima, ${h.abaixo.length} abaixo`, h.oriente ? `${h.oriente.length} a oriente, ${h.ocidente.length} a ocidente` : 'Oriente e ocidente precisam do Meio do Céu'],
    m.regente && ['Regente do mapa', PONTO[m.regente.moderno].nome, `Mapa ${m.secto ?? ''}, casas: ${{ manual: 'as que escreveste' }[m.configuracao.casas] ?? CASAS[m.configuracao.casas].toLowerCase()}`]].filter(Boolean);
  return painel(m, sel, leitura(), '<div class="seguir"><a class="bt" href="#personalidade">Ver a análise</a><a class="bt vazado" href="#analise">Ler o mapa</a></div>' + `<div class="faixa">${cx.map(c => `<div><span>${c[0]}</span><b>${esc(c[1])}</b><span>${esc(c[2])}</span></div>`).join('')}</div>`);
}
const barras = (o, nomes, cl) => `<div class="barras">${Object.entries(o).sort((a, b) => b[1].percentagem - a[1].percentagem).map(([k, d]) => `<div class="bar ${cl ? k : ''}"><span>${nomes[k]}</span><i style="width:${d.percentagem}%"></i><span>${num(d.percentagem, 0)}%, ${d.contagem} ${d.contagem === 1 ? 'planeta' : 'planetas'}</span></div>`).join('')}</div>`;
function vElementos() {
  const m = mapa, h = m.hemisferios, dig = m.pontos.filter(p => p.dignidade), N = l => l.length ? l.map(i => PONTO[i].nome).join(', ') : 'nenhum planeta';
  return `<section class="band"><h2>Elementos, signos e planetas</h2>${Object.keys(ELEMENTOS).map(e => `<div class="el ${e}"><div><h3>${ELEMENTOS[e]}</h3><span class="nota">${m.elementos[e].contagem} de ${m.pontos.filter(p => p.tipo === 'planeta').length} planetas</span></div><div class="sgs">${Object.entries(m.tabela[e]).map(([s, ps]) => `<div class="sg"><b>${G(SIGNO[s].simbolo)} ${SIGNO[s].nome}</b>${ps.length ? `<ul>${ps.map(p => `<li>${PONTO[p.id].nome}<small>${p.certo ? p.texto : 'talvez'}</small></li>`).join('')}</ul>` : '<span class="vz">vazio</span>'}</div>`).join('')}</div></div>`).join('')}</section>
  <section class="band duas"><div><h2>Peso dos elementos</h2>${barras(m.elementos, ELEMENTOS, true)}</div><div><h2>Peso dos modos</h2>${barras(m.modos, MODOS)}</div><p class="nota">Pontuação: Sol, Lua e Ascendente valem 3; Mercúrio, Vénus e Marte 2; Júpiter e Saturno 1,5; os restantes planetas e o Meio do Céu 1. A contagem inclui só os planetas.</p></section>
  <section class="band duas"><div><h2>Hemisférios e quadrantes</h2>${h ? [['Acima do horizonte', h.acima], ['Abaixo do horizonte', h.abaixo], ['Oriente', h.oriente], ['Ocidente', h.ocidente], ...(h.quadrantes ?? []).map((q, i) => [`${i + 1}.º quadrante`, q])].filter(x => x[1]).map(([t, l]) => `<p><b>${t}:</b> ${N(l)}</p>`).join('') : '<p>Precisam do Ascendente.</p>'}</div>
  <div><h2>Dignidades</h2>${dig.length ? dig.map(p => `<p><b>${PONTO[p.id].nome}</b> em ${SIGNO[p.signo].nome}: ${DIGNIDADES[p.dignidade]}</p>`).join('') : '<p>Nenhum planeta em domicílio, exaltação, exílio ou queda.</p>'}</div></section>
  ${m.casas ? `<section class="band"><h2>Casas</h2><div class="asp">${m.casas.map(c => `<div><span>Casa ${c.casa}</span><span>${c.texto} ${SIGNO[c.signo].nome}</span><small>Regente: ${PONTO[c.regente].nome}</small></div>`).join('')}</div></section>` : ''}`;
}
function vAspetos() {
  const l = mapa.aspetos.filter(a => menores || !a.menor), ids = mapa.pontos.filter(p => p.id !== 'nodo_sul').map(p => p.id), sb = i => PONTO[i].simbolo.length > 1 ? `<small>${PONTO[i].simbolo}</small>` : G(PONTO[i].simbolo);
  return `<div class="band lista2"><section><h2>${l.length} aspetos no mapa</h2><label class="ck"><input type="checkbox" id="menores" ${menores ? 'checked' : ''}> Mostrar também os aspetos menores</label>
  <div class="scroll"><table class="gre"><caption class="sr">Grelha de aspetos</caption>${ids.map((a, i) => `<tr><th title="${PONTO[a].nome}">${sb(a)}</th>${ids.slice(0, i).map(b => { const x = l.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); return `<td title="${PONTO[b].nome}, ${PONTO[a].nome}${x ? ': ' + ASPETO[x.tipo].nome : ''}">${x ? `<span class="g t-${x.natureza}">${ASPETO[x.tipo].simbolo}</span>` : ''}</td>`; }).join('')}</tr>`).join('')}<tr><th></th>${ids.slice(0, -1).map(i => `<th title="${PONTO[i].nome}">${sb(i)}</th>`).join('')}</tr></table></div></section>
  <section><h2>Do mais forte para o mais fraco</h2><div class="asp">${l.map(a => `<div><span>${PONTO[a.a].nome} <span class="g t-${a.natureza}">${ASPETO[a.tipo].simbolo}</span> ${PONTO[a.b].nome}</span><span>${num(a.orbe)}°</span><small>${cap(ASPETO[a.tipo].nome)}${a.certo ? '' : ', só em parte do dia'}. ${esc(textoAspeto(a))}</small></div>`).join('')}</div>
  <p class="nota" style="margin-top:18px">Orbes: conjunção e oposição 8°, quadratura e trígono 6°, sextil 4°. Quíron, nodos e Fortuna usam metade. O Nodo Sul não entra porque repete os aspetos do Nodo Norte ao contrário.</p></section></div>`;
}
const cap = s => s[0].toUpperCase() + s.slice(1);
const vAnalise = () => analisar(mapa).map(s => `<section class="band" id="${s.id}"><h2>${esc(s.titulo)}</h2><div class="rel">${s.itens.map(i => `<div><h3${i.tom ? ` class="t-${i.tom}"` : ''}>${esc(i.titulo)}</h3><p>${esc(i.texto)}</p>${i.porque ? `<small>${esc(i.porque)}</small>` : ''}</div>`).join('')}</div></section>`).join('');

function vPersonalidade() {
  try { analiseDe(mapa); } catch (x) { return `<section class="band"><h2>Personalidade</h2><p>Não foi possível fazer a análise. ${esc(x.message)}</p></section>`; }
  return `<div class="pers"><div class="sub2"><div class="scroll band" id="sep" role="tablist" aria-label="Dimensões"></div></div><div class="band" id="notaPers"></div><div class="band" id="painel" role="tabpanel" tabindex="-1"></div><div class="band pertopo"><label for="genero">Textos no</label><select id="genero">${opGenero(pessoa().genero)}</select></div></div>`;
}
const opGenero = g => [[2, 'neutro'], [0, 'feminino'], [1, 'masculino']].map(([v, n]) => `<option value="${v}"${v === (g ?? 2) ? ' selected' : ''}>${n}</option>`).join('');
function ligarPersonalidade() {
  if (!$('painel')) return;
  const r = analiseDe(mapa), e = pessoa(), antes = e.modelo, agora = Alg.nomeVersao(est);
  const falta = r.emFalta.filter(i => !['asc', 'mc', 'lil'].includes(i)), notas = [Pers.avisoSemHora(r), mapa.origem === 'manual' && falta.length ? `Faltam posições (${falta.map(Pers.nomePonto).join(', ')}), por isso algumas conclusões têm menos base.` : '', antes && antes !== agora ? `O algoritmo passou da versão ${antes} para a ${agora} desde a última vez que abriste esta análise. Algumas conclusões podem ter mudado.` : agora !== Pers.VERSAO ? `Análise feita com a versão ${agora}.` : ''].filter(Boolean);
  $('notaPers').innerHTML = notas.map(t => `<p class="nota">${esc(t)}</p>`).join('');
  if (antes !== agora) { e.modelo = agora; const g = feitos.get(e.id); if (g) g.k = chaveDe(e); guardar(); }
  const mudar = (id, foco) => {
    est.sep = id; guardar();
    $('sep').innerHTML = Pers.SEPS.map(x => `<button role="tab" id="t-${x.id}" aria-controls="painel" aria-selected="${x.id === id}" tabindex="${x.id === id ? 0 : -1}">${esc(x.nome)}</button>`).join('');
    Pers.desenhar($('painel'), r, { genero: e.genero ?? 2, sep: id, aoMudar: mudar }); $('painel').setAttribute('aria-labelledby', 't-' + id);
    const t = $('t-' + id), c = $('sep'); c.scrollLeft = t.offsetLeft - c.offsetLeft - (c.clientWidth - t.offsetWidth) / 2;
    if (foco) { const y = document.querySelector('.sub2').parentElement.offsetTop; if (scrollY > y) scrollTo(0, y); t.focus({ preventScroll: true }); }
  };
  mudar(Pers.SEPS.some(x => x.id === est.sep) ? est.sep : 'resumo');
  $('sep').onclick = ev => { const t = ev.target.closest('button'); if (t) mudar(t.id.slice(2), true); };
  $('sep').onkeydown = ev => { const S = Pers.SEPS, i = S.findIndex(x => x.id === est.sep), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: S.length - 1 }[ev.key]; if (n != null) { ev.preventDefault(); mudar(S[(n + S.length) % S.length].id, true); } };
  $('genero').onchange = ev => { e.genero = +ev.target.value; const g = feitos.get(e.id); if (g) g.k = chaveDe(e); mudar(est.sep); };
}
/** Muda de ecrã sem desenhar duas vezes. */
const ir = v => { if (vista() !== v) { location.hash = v; ultima = v; } };

/* ---------- Formulário ---------- */
const MAN = PONTOS.map(p => p.id).filter(i => !['nodo_sul', 'fortuna'].includes(i));
const opSignos = v => `<option value="">Não sei</option>${SIGNOS.map(s => `<option value="${s.id}"${s.id === v ? ' selected' : ''}>${s.nome}</option>`).join('')}`;
function linhaMan(k, nome, p = {}, retro = true) {
  return `<div><label for="${k}-s">${nome}</label><select id="${k}-s">${opSignos(p.signo)}</select><input id="${k}-g" type="number" inputmode="numeric" min="0" max="29" aria-label="${nome}, graus" value="${esc(p.signo ? p.grau : '')}"><input id="${k}-m" type="number" inputmode="numeric" min="0" max="59" aria-label="${nome}, minutos" value="${esc(p.signo ? p.minuto : '')}">${retro ? `<span class="rt"><input id="${k}-r" type="checkbox" aria-label="${nome}, retrógrado" ${p.retro ? 'checked' : ''}><small aria-hidden="true">R</small></span>` : '<span></span>'}</div>`;
}
function abrirForm(e) { $('aviso').hidden = true; rasc = structuredClone(e ?? { tipo: 'nascimento', nome: '', casas: 'W', nodo: 'verdadeiro', genero: 2, pasta: pastaAberta(est) || undefined }); pintar(); desenharForm(); scrollTo(0, 0); if (rasc.tipo !== 'manual') carregar(rasc.local?.zona ?? zonaDe(rasc.local?.nome)).catch(() => { }); }
function desenharForm(erro = '') {
  const r = rasc, man = r.tipo === 'manual', l = r.local ?? {}, P = r.posicoes ?? {}, C = r.cuspides ?? {};
  $('form').innerHTML = `<div class="modo" role="group" aria-label="Como introduzir"><button type="button" id="m-n" aria-pressed="${!man}">Data, hora e local</button><button type="button" id="m-m" aria-pressed="${man}">Escrever posições</button></div>
  <fieldset><div class="linhaf quatro"><div class="larga"><label for="f-nome">Nome da pessoa</label><input id="f-nome" value="${esc(r.nome)}" autocomplete="off"></div><div><label for="f-pasta">Pasta</label><select id="f-pasta">${opcoesPasta(est, pastaDe(est, r))}</select><input id="f-pastan" aria-label="Nome da pasta nova" placeholder="Nome da pasta nova" maxlength="40" autocomplete="off" hidden></div><div><label for="f-genero">Textos da análise no</label><select id="f-genero">${opGenero(r.genero)}</select></div></div>
  ${man ? `<details><summary>Colar as posições de outro site</summary><label for="f-colar">Uma posição por linha, por exemplo: Sol 12°30' Touro</label><textarea id="f-colar"></textarea><button type="button" class="sec" id="b-colar">Preencher</button> <span id="r-colar" class="nota" role="status"></span></details>
  <div class="man"><div class="cab"><span>Ponto</span><span>Signo</span><span>Graus</span><span>Minutos</span><span>Retr.</span></div>${MAN.map(i => linhaMan('p-' + i, PONTO[i].nome, P[i], !['sol', 'lua', 'ascendente', 'meio_ceu', 'nodo_norte'].includes(i))).join('')}</div>
  <p class="nota" style="margin:10px 0">Preenche só o que souberes. R quer dizer retrógrado. O Nodo Sul e a Roda da Fortuna são calculados.</p>
  <details${Object.keys(C).length ? ' open' : ''}><summary>Casas (opcional)</summary><div class="linhaf"><div><label for="f-casasm">Se não escreveres as cúspides</label><select id="f-casasm"><option value="W">Signos inteiros</option><option value="E"${r.casas === 'E' ? ' selected' : ''}>Casas iguais</option></select></div></div><div class="man">${[11, 12, 2, 3].map(c => linhaMan('c-' + c, `Casa ${c}`, C[c], false)).join('')}</div></details>`
    : `<div class="linhaf"><div><label for="f-data">Data de nascimento</label><input id="f-data" type="date" min="1801-01-01" max="2398-12-31" value="${esc(r.data)}"></div><div><label for="f-hora">Hora local</label><input id="f-hora" type="time" value="${esc(r.hora)}" ${r.semHora ? 'disabled' : ''}></div><label class="ck"><input id="f-sem" type="checkbox" ${r.semHora ? 'checked' : ''}> Não sei a hora</label>
  <div><label for="f-zona">Onde nasceu</label><select id="f-zona">${Object.entries(ZONAS).map(([k, n]) => `<option value="${k}"${k === (l.zona ?? zonaDe(l.nome)) ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="lug dois"><label for="f-local">Cidade, vila ou aldeia</label><input id="f-local" role="combobox" aria-expanded="false" aria-controls="lista" autocomplete="off" placeholder="Começa a escrever o nome" value="${esc(l.nome)}"><div id="lista" role="listbox" hidden></div></div></div><p class="nota" id="n-local" role="status"></p>
  <details><summary>Coordenadas, fuso e opções de cálculo</summary><div class="linhaf"><div><label for="f-lat">Latitude (sul é negativo)</label><input id="f-lat" inputmode="text" value="${esc(l.lat)}"></div><div><label for="f-lon">Longitude (oeste é negativo)</label><input id="f-lon" inputmode="text" value="${esc(l.lon)}"></div><div><label for="f-fuso">Fuso horário</label><input id="f-fuso" value="${esc(l.fuso)}" placeholder="Europe/Lisbon"></div>
  <div><label for="f-dif">Diferença para UTC (opcional)</label><input id="f-dif" value="${esc(r.diferencaUtc)}" placeholder="automática"></div><div><label for="f-casas">Sistema de casas</label><select id="f-casas">${Object.entries(CASAS).map(([k, n]) => `<option value="${k}"${k === (r.casas ?? 'W') ? ' selected' : ''}>${n}</option>`).join('')}</select></div><div><label for="f-nodo">Nodo lunar</label><select id="f-nodo"><option value="verdadeiro">Verdadeiro</option><option value="medio"${r.nodo === 'medio' ? ' selected' : ''}>Médio</option></select></div></div></details>`}</fieldset>
  ${r.id || window.claude ? '' : '<p class="nota" style="margin-bottom:12px">Queres comparar as respostas da pessoa com o mapa? <a href="questionario.html">Faz o questionário</a> antes de o abrir.</p>'}<p id="erro" role="alert">${esc(erro)}</p><div class="bot"><button type="submit">${r.id ? 'Guardar' : 'Guardar e ver o mapa'}</button><button type="button" class="sec" id="cancelar">Cancelar</button></div>`;
  const novaPasta = () => { $('f-pastan').hidden = $('f-pasta').value !== '+'; }; if (r.pasta === '+') { $('f-pasta').value = '+'; $('f-pastan').value = r.pastaNome ?? ''; } novaPasta();
  $('f-pasta').onchange = () => { novaPasta(); if ($('f-pasta').value === '+') $('f-pastan').focus(); };
  const muda = t => { lerForm(); rasc.tipo = t; desenharForm(); $(t === 'manual' ? 'm-m' : 'm-n').focus(); };
  $('m-n').onclick = () => muda('nascimento'); $('m-m').onclick = () => muda('manual');
  $('cancelar').onclick = () => { rasc = null; pintar(); };
  if (man) $('b-colar').onclick = () => {
    const { posicoes, ignoradas } = lerPosicoes($('f-colar').value), n = Object.keys(posicoes).length; lerForm(); rasc.posicoes = { ...rasc.posicoes, ...posicoes }; desenharForm();
    $('r-colar').closest('details').open = true; $('r-colar').textContent = `${n} ${n === 1 ? 'posição preenchida' : 'posições preenchidas'}.${ignoradas.length ? ` Não percebi: ${ignoradas.slice(0, 3).join('; ')}` : ''}`;
  }; else ligarLocal();
}
function ligarLocal() {
  $('f-sem').onchange = e => { $('f-hora').disabled = e.target.checked; };
  const inp = $('f-local'), li = $('lista'), zona = $('f-zona'); let op = [], i = -1, ped = 0;
  const fechar = () => { li.hidden = true; inp.setAttribute('aria-expanded', 'false'); i = -1; };
  const usar = l => { inp.value = rotulo(l); $('f-lat').value = l.lat; $('f-lon').value = l.lon; $('f-fuso').value = l.fuso; $('n-local').textContent = l.aprox ? 'Posição aproximada, pela zona do código postal. Costuma falhar menos de 10 km, o que quase não muda o mapa.' : ''; fechar(); };
  const limpar = () => { ped++; $('f-lat').value = $('f-lon').value = $('f-fuso').value = $('n-local').textContent = ''; };
  zona.onchange = () => { limpar(); inp.value = ''; fechar(); carregar(zona.value).catch(() => { }); };
  const marca = () => li.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
  inp.oninput = async () => {
    limpar(); const n = ped;
    try { const d = await carregar(zona.value); if (n !== ped) return; op = procurar(d, inp.value); } catch { $('erro').textContent = 'Não consegui abrir a lista de locais. Podes escrever as coordenadas e o fuso.'; return; }
    li.innerHTML = op.map(l => `<button type="button" role="option" tabindex="-1">${esc(rotulo(l))}</button>`).join('') + (op.mais ? `<p>Há mais ${op.mais}. Junta ${zona.value === 'portugal' ? 'o concelho, por exemplo: Póvoa, Arouca' : 'o país ou o estado'}.</p>` : '') || (inp.value.trim().length > 1 ? `<p>Não encontrei em ${esc(ZONAS[zona.value])}. Vê se a zona está certa, tenta a localidade mais próxima ou escreve as coordenadas nas opções.</p>` : '');
    li.hidden = !li.innerHTML; if (!li.hidden && innerWidth <= 560) inp.parentElement.scrollIntoView({ block: 'start' }); i = op.length ? 0 : -1; marca(); inp.setAttribute('aria-expanded', String(!li.hidden));
  };
  inp.onkeydown = e => { if (li.hidden || !op.length) return; if (e.key === 'ArrowDown') i = (i + 1) % op.length; else if (e.key === 'ArrowUp') i = (i - 1 + op.length) % op.length; else if (e.key === 'Enter') { e.preventDefault(); usar(op[i]); return; } else if (e.key === 'Escape') { fechar(); return; } else return; e.preventDefault(); marca(); };
  li.onpointerdown = e => { e.preventDefault(); const k = [...li.children].indexOf(e.target.closest('button')); if (k >= 0 && op[k]) usar(op[k]); else fechar(); };
  inp.onblur = () => setTimeout(fechar, 150);
}
function lerForm() {
  const r = rasc, v = id => $(id)?.value.trim() ?? ''; r.nome = v('f-nome'); r.genero = +v('f-genero'); r.pasta = v('f-pasta') || undefined; r.pastaNome = v('f-pastan');
  if (r.tipo === 'manual') {
    const ler = k => v(k + '-s') ? { signo: v(k + '-s'), grau: v(k + '-g') === '' ? NaN : +v(k + '-g'), minuto: +v(k + '-m') || 0, retro: !!$(k + '-r')?.checked } : null;
    r.posicoes = Object.fromEntries(MAN.map(i => [i, ler('p-' + i)]).filter(x => x[1]));
    if (r.posicoes.nodo_norte) r.posicoes.nodo_norte.retro = true;
    r.cuspides = Object.fromEntries([2, 3, 11, 12].map(c => [c, ler('c-' + c)]).filter(x => x[1])); r.casas = v('f-casasm');
  } else {
    r.data = v('f-data'); r.hora = v('f-hora'); r.semHora = $('f-sem').checked; const n = s => s === '' ? NaN : +s.replace(',', '.');
    r.local = { zona: v('f-zona'), nome: v('f-local'), lat: n(v('f-lat')), lon: n(v('f-lon')), fuso: v('f-fuso') }; r.diferencaUtc = v('f-dif'); r.casas = v('f-casas'); r.nodo = v('f-nodo');
  }
}
$('form').onsubmit = ev => {
  ev.preventDefault(); lerForm(); const e = structuredClone(rasc);
  try {
    if (!e.nome) throw new Error('Escreve o nome da pessoa.');
    if (e.tipo !== 'manual') { if (e.semHora) e.hora = null; else if (!e.hora) throw new Error('Indica a hora ou marca "Não sei a hora".'); }
    if (e.pasta === '+' && !e.pastaNome) throw new Error('Escreve o nome da pasta nova.');
    e.id ??= 'm' + Date.now().toString(36); const novo = !est.mapas.some(x => x.id === e.id), m = mapaDe(e); if (e.pasta === '+') e.pasta = criarPasta(est, e.pastaNome); delete e.pastaNome;
    const i = est.mapas.findIndex(x => x.id === e.id); if (i < 0) est.mapas.push(e); else est.mapas[i] = e;
    est.ativo = e.id; mapa = m; sel = null; rasc = null; guardar(); ir('mapa'); pintar(); scrollTo(0, 0);
    avisar(guardaOk ? `${e.nome}: ${novo ? 'guardado em Pessoas' : 'alterações guardadas'}.` : 'Este browser não deixa guardar. Usa a cópia de segurança.');
  } catch (x) { $('erro').textContent = x.message; $('erro').scrollIntoView({ block: 'center' }); }
};

/* ---------- Mapas guardados ---------- */
function abrir(id) {
  est.ativo = id; sel = null; const e = est.mapas.find(x => x.id === id) ?? est.mapas[0]; est.ativo = e?.id ?? null;
  try { mapa = e ? mapaDe(e) : null; } catch (x) { mapa = null; avisar(`Não consegui calcular "${e.nome}": ${x.message}`); }
  guardar(); pintar();
}
function apagar() {
  const i = est.mapas.findIndex(x => x.id === est.ativo), [e] = est.mapas.splice(i, 1); abrir(est.mapas[Math.max(0, i - 1)]?.id); scrollTo(0, 0);
  avisar(`"${e.nome}" foi apagado.`, 'Desfazer', () => { est.mapas.splice(i, 0, e); abrir(e.id); });
}
const menu = abre => { $('m-conf').hidden = !abre; $('b-conf').setAttribute('aria-expanded', String(abre)); };
document.querySelector('.acoes').addEventListener('click', ev => { const b = ev.target.closest('[data-ir]'); if (!b) return; menu(false); rasc = null; ir(b.dataset.ir); pintar(); scrollTo(0, 0); });
$('b-conf').onclick = () => menu($('m-conf').hidden);
document.addEventListener('pointerdown', ev => { if (!ev.target.closest('.conf')) menu(false); });
document.addEventListener('focusin', ev => { if (!ev.target.closest('.conf')) menu(false); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('m-conf').hidden) { menu(false); $('b-conf').focus(); } });
$('novo').onclick = () => abrirForm();
const SOBRE = `<section class="band sobre"><h2>O que a app diz</h2><p>Os textos e a análise resumem o que a tradição astrológica esperaria de cada mapa. Não são uma medição da pessoa.</p></section>
  <section class="band sobre"><h2>Licenças e créditos</h2><p>Posições dos planetas: Swiss Ephemeris, da Astrodienst AG (AGPL-3.0).</p><p>Locais: GeoNames (CC BY 4.0) e CP7, de Rosa Félix (GPL-3.0).</p><p>Letras: Figtree e Young Serif (SIL OFL 1.1). Símbolos: DejaVu Sans.</p><p>O código da app é aberto (AGPL-3.0): <a href="https://github.com/davidsoares-art/horoscopo" target="_blank" rel="noopener">ver o código</a>.</p></section>`;
function vCopia() {
  const z = $('vista');
  z.innerHTML = `<section class="band"><p>Tudo o que guardas fica só neste dispositivo. A cópia leva as pessoas, as pastas, as respostas e as versões do algoritmo.</p><label for="t-copia">Copia este texto para outro dispositivo, ou cola aqui uma cópia e escolhe Importar.</label><textarea id="t-copia" spellcheck="false"></textarea><div class="bot"><button class="sec" id="b-copiar">Copiar</button><button class="sec" id="b-importar">Importar</button></div></section>`;
  $('t-copia').value = JSON.stringify({ formato: 'mapa-astral-copia/1', mapas: est.mapas, pastas: pastas(est), respostas: est.resp ?? [], versoes: (est.alg?.versoes ?? []).map(({ cal, ref, ...v }) => ({ formato: V.FORMATO, ...v })) });
  $('b-copiar').onclick = async () => { try { await navigator.clipboard.writeText($('t-copia').value); avisar('Cópia feita.'); } catch { $('t-copia').select(); avisar('Seleciona e copia o texto.'); } };
  $('b-importar').onclick = () => {
    try {
      const c = JSON.parse($('t-copia').value); if (!Array.isArray(c.mapas)) throw 0;
      for (const m of c.mapas) calcular(m); const para = trazerPastas(est, c.pastas);
      let n = 0; for (const m of c.mapas) { const novo = { ...m, id: String(m.id), nome: String(m.nome) }, i = est.mapas.findIndex(x => x.id === novo.id); novo.pasta = para(m.pasta) ?? (est.mapas[i] && pastaDe(est, est.mapas[i])); if (!novo.pasta) delete novo.pasta; if (i < 0) est.mapas.push(novo); else est.mapas[i] = novo; n++; }
      let q = 0, w = 0; est.resp ??= []; for (const r of c.respostas ?? []) if (respostaValida(r) && !est.resp.some(x => x.id === r.id)) { est.resp.push(r); q++; }
      for (const v of c.versoes ?? []) if (typeof v?.id === 'string' && /^\w+$/.test(v.id) && !est.alg.versoes.some(x => x.id === v.id)) { est.alg.versoes.push({ id: v.id, ...V.ler(v).ed }); w++; }
      abrir(est.ativo ?? est.mapas[0]?.id); avisar([[n, 'pessoa', 'pessoas'], [q, 'resposta', 'respostas'], [w, 'versão do algoritmo', 'versões do algoritmo']].filter(x => x[0]).map(([k, a, b]) => `${k} ${k === 1 ? a : b}`).join(', ') + ' trazidas da cópia.');
    } catch { avisar('Esse texto não é uma cópia válida desta app.'); }
  };
}
addEventListener('hashchange', () => { if (location.hash.startsWith('#r=')) { location.reload(); return; }  if (rasc) rasc = null; else if (ultima === vista()) return; pintar(); scrollTo(0, 0); });
window.claude?.hot?.snapshot?.(() => { if (rasc) lerForm(); return { rasc, sel }; });

// Sem convite de instalação do browser por cima da app.
addEventListener('beforeinstallprompt', e => e.preventDefault());

async function comecar(d) {
  try { await iniciar(); } catch (e) { console.error(e); $('espera').textContent = 'Não foi possível carregar o motor de cálculo. Confirma a ligação e recarrega a página.'; return; }
  const erro = await Alg.preparar(est, guardar), cod = location.hash.match(/^#r=(MQ1\..+)$/);
  if (cod) { const x = receber(est, cod[1]); guardar(); history.replaceState(null, '', location.pathname + location.search + '#questionarios'); avisar(textoRecebido(x)); }
  abrir(est.ativo); if (erro) avisar(erro); if (d?.rasc) { rasc = d.rasc; pintar(); desenharForm(); }
}
if (window.claude?.hot?.ready) window.claude.hot.ready(comecar); else comecar(window.claude?.hot?.data);
if ('serviceWorker' in navigator && window.top === window && !window.claude) {
  // Quando chega uma versão nova, avisa em vez de esperar pela próxima vez que a app se abre.
  const havia = !!navigator.serviceWorker.controller; let reg;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (havia) avisar('Há uma versão nova da app.', 'Atualizar', () => location.reload()); });
  navigator.serviceWorker.register('sw.js').then(r => { reg = r; }).catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reg?.update().catch(() => { }); });
}
