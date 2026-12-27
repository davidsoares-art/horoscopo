// Lista de pessoas, arrumadas em pastas. Cada pessoa está numa pasta ou em nenhuma.
import { PONTO, SIGNO } from './constantes.js';
import { G, signoTxt } from './posicoes.js';

const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), SEM = '-';
let ctx, arrumar = false, campo = null; // campo: null, 'nova' ou 'nome'

export const pastas = est => est.pastas ??= [];
/** A pasta de uma pessoa, ou '' se não tem ou se a pasta já não existe. */
export const pastaDe = (est, e) => pastas(est).some(p => p.id === e.pasta) ? e.pasta : '';
export function criarPasta(est, nome) {
  nome = String(nome ?? '').trim().slice(0, 40); if (!nome) throw new Error('Escreve o nome da pasta.');
  const igual = pastas(est).find(p => p.nome.toLowerCase() === nome.toLowerCase()); if (igual) return igual.id;
  const id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); est.pastas.push({ id, nome }); return id;
}
/** Junta as pastas de uma cópia de segurança às que já existem. Devolve a pasta certa para cada pessoa da cópia. */
export function trazerPastas(est, lista) {
  const para = {}; for (const p of Array.isArray(lista) ? lista : []) if (typeof p?.id === 'string' && typeof p.nome === 'string' && p.nome.trim()) para[p.id] = pastas(est).some(x => x.id === p.id) ? p.id : criarPasta(est, p.nome);
  return id => para[id];
}
export const opcoesPasta = (est, atual) => `<option value="">Sem pasta</option>${pastas(est).map(p => `<option value="${esc(p.id)}"${p.id === atual ? ' selected' : ''}>${esc(p.nome)}</option>`).join('')}<option value="+">Nova pasta…</option>`;
/** A pasta aberta na lista, para a pessoa nova ficar logo nela. */
export const pastaAberta = est => pastas(est).some(p => p.id === est.pastaVer) ? est.pastaVer : '';

function linha(e) {
  let t; try { const m = ctx.mapaDe(e); t = ['sol', 'lua', 'ascendente'].map(i => m.pontos.find(x => x.id === i)).filter(Boolean).map(p => `<span title="${PONTO[p.id].nome} em ${signoTxt(p)}">${p.id === 'ascendente' ? 'Asc' : `${G(PONTO[p.id].simbolo)}<span class="sr">${PONTO[p.id].nome}</span>`} ${signoTxt(p)}</span>`).join(' '); } catch { t = 'Os dados precisam de correção'; }
  const d = e.tipo === 'manual' ? 'posições escritas' : [e.data.split('-').reverse().join('/'), e.hora || 'sem hora', e.local?.nome].filter(Boolean).join(', '), b = (v, n, c) => `<button${c ? ` class="${c}"` : ''} data-abrir="${v}" data-id="${esc(e.id)}" aria-label="${n} de ${esc(e.nome)}">${n}</button>`;
  return `<li><h2>${esc(e.nome)}</h2><p class="sinais">${t}</p><small>${esc(d)}</small><div class="bot">${b('mapa', 'Mapa')}${b('personalidade', 'Análise')}<button class="sec" data-abrir="editar" data-id="${esc(e.id)}" aria-label="Editar ${esc(e.nome)}">Editar</button></div></li>`;
}
export function vPessoas(c) {
  ctx = c; const est = c.est, ps = pastas(est), grupo = id => est.mapas.filter(e => pastaDe(est, e) === id), sem = grupo('');
  let ver = est.pastaVer; if (ver !== SEM && !ps.some(p => p.id === ver)) ver = ''; if (ver === SEM && !(ps.length && sem.length)) ver = '';
  const atual = ps.find(p => p.id === ver), gente = atual ? grupo(ver) : ver === SEM ? sem : est.mapas; if (!atual) arrumar = false; if (!atual && campo === 'nome') campo = null;
  const chip = (id, n, k) => `<button data-ver="${esc(id)}" aria-pressed="${ver === id}">${esc(n)} <span>${k}</span></button>`, ul = l => `<ul class="gente">${l.map(linha).join('')}</ul>`;
  const grupos = !ver && ps.length ? [...ps.map(p => [p.nome, grupo(p.id)]), ['Sem pasta', sem]].filter(g => g[1].length).map(([n, l]) => `<h3 class="grupo">${esc(n)}</h3>${ul(l)}`).join('') : gente.length ? ul(gente) : '<p class="nota">Esta pasta está vazia. Carrega em "Escolher pessoas".</p>';
  $('vista').innerHTML = `<section class="band"><div class="pastas" role="group" aria-label="Pastas">${chip('', 'Todas', est.mapas.length)}${ps.map(p => chip(p.id, p.nome, grupo(p.id).length)).join('')}${ps.length && sem.length ? chip(SEM, 'Sem pasta', sem.length) : ''}<button class="lig" id="p-nova">Nova pasta</button></div>
    ${campo ? `<form class="linhap" id="p-form"><label for="p-nome">${campo === 'nova' ? 'Nome da pasta' : 'Novo nome'}</label><input id="p-nome" maxlength="40" autocomplete="off" placeholder="Família, amigos…" value="${campo === 'nome' ? esc(atual.nome) : ''}"><button>${campo === 'nova' ? 'Criar' : 'Guardar'}</button><button type="button" class="sec" id="p-nao">Cancelar</button></form>` : ''}
    ${atual && !campo ? `<div class="linhap"><button class="sec" id="p-gente" aria-expanded="${arrumar}">${arrumar ? 'Concluir' : 'Escolher pessoas'}</button>${arrumar ? '' : '<button class="sec" id="p-mudar">Mudar nome</button><button class="sec" id="p-apagar">Apagar pasta</button>'}</div>` : ''}
    ${atual && arrumar ? `<div class="escolha" role="group" aria-label="Pessoas em ${esc(atual.nome)}">${est.mapas.map(e => { const o = pastaDe(est, e); return `<label class="ck"><input type="checkbox" data-pessoa="${esc(e.id)}"${o === ver ? ' checked' : ''}><span>${esc(e.nome)}${o && o !== ver ? `<small>agora em ${esc(ps.find(p => p.id === o).nome)}</small>` : ''}</span></label>`; }).join('')}</div>` : grupos}</section>`;
  const de = (foco) => { ctx.guardar(); vPessoas(ctx); if (foco) $(foco)?.focus(); }, v = $('vista');
  v.querySelector('.pastas').onclick = ev => { const b = ev.target.closest('[data-ver]'); if (!b) return; est.pastaVer = b.dataset.ver; arrumar = false; campo = null; de(); v.querySelector('[data-ver][aria-pressed=true]').focus({ preventScroll: true }); };
  $('p-nova').onclick = () => { campo = 'nova'; de('p-nome'); };
  if (campo) {
    $('p-nao').onclick = () => { campo = null; de('p-nova'); };
    $('p-form').onsubmit = ev => {
      ev.preventDefault(); const nome = $('p-nome').value.trim(); if (!nome) { ctx.avisar('Escreve o nome da pasta.'); return; }
      const igual = ps.find(p => p.nome.toLowerCase() === nome.toLowerCase() && !(campo === 'nome' && p.id === ver)); if (igual) { ctx.avisar(`Já existe a pasta "${igual.nome}".`); return; }
      if (campo === 'nova') { est.pastaVer = criarPasta(est, nome); arrumar = true; } else atual.nome = nome;
      campo = null; de('p-gente');
    };
  }
  if ($('p-gente')) $('p-gente').onclick = () => { arrumar = !arrumar; de('p-gente'); };
  if ($('p-mudar')) $('p-mudar').onclick = () => { campo = 'nome'; de('p-nome'); $('p-nome').select(); };
  if ($('p-apagar')) $('p-apagar').onclick = () => {
    const i = ps.indexOf(atual), dentro = grupo(ver); ps.splice(i, 1); for (const e of dentro) delete e.pasta; est.pastaVer = ''; de();
    ctx.avisar(`Pasta "${atual.nome}" apagada. As pessoas continuam guardadas.`, 'Desfazer', () => { ps.splice(i, 0, atual); for (const e of dentro) if (!pastaDe(est, e)) e.pasta = atual.id; est.pastaVer = atual.id; ctx.guardar(); ctx.repintar(); });
  };
  v.onchange = ev => { const id = ev.target.dataset?.pessoa; if (!id) return; const e = est.mapas.find(x => x.id === id); if (ev.target.checked) e.pasta = ver; else delete e.pasta; de(); v.querySelector(`[data-pessoa="${CSS.escape(id)}"]`).focus(); };
  for (const g of v.querySelectorAll('.gente')) g.onclick = ev => { const b = ev.target.closest('[data-abrir]'); if (b) ctx.abrirPessoa(b.dataset.id, b.dataset.abrir); };
}
