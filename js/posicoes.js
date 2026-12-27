// Roda e tabela de posições, com escolha de um ponto. Usado no mapa de cada pessoa e no céu de agora.
import { SIGNO, PONTOS, PONTO, ASPETO } from './constantes.js';
import { roda } from './roda.js';

export const G = s => `<span class="g" aria-hidden="true">${s}</span>`;
export const signoTxt = p => (p.signosPossiveis ?? [p.signo]).map(s => SIGNO[s].nome).join(' ou ');
export const aspetosDe = (m, id) => m.aspetos.filter(a => !a.menor && a.certo && (a.a === id || a.b === id)).map(a => `${ASPETO[a.tipo].nome} com ${PONTO[a.a === id ? a.b : a.a].nome}`);
const tabela = (m, sel) => `<table class="pos"><thead><tr><th>Ponto</th><th class="grau">Grau</th><th>Signo</th>${m.casas ? '<th>Casa</th>' : ''}</tr></thead><tbody>${PONTOS.map(q => m.pontos.find(p => p.id === q.id)).filter(Boolean).map(p => `<tr data-p="${p.id}" class="${sel === p.id ? 'on' : ''}"><th><button aria-pressed="${sel === p.id}">${p.tipo === 'angulo' ? '' : G(PONTO[p.id].simbolo)}<span>${PONTO[p.id].nome}</span></button></th><td class="grau">${p.texto}</td><td${p.signosPossiveis ? ' class="duplo"' : ''}>${(p.signosPossiveis ?? [p.signo]).map(s => `<span class="g sg-${SIGNO[s].elemento}" aria-hidden="true">${SIGNO[s].simbolo}</span>`).join('')} ${p.signosPossiveis ? signoTxt(p) : SIGNO[p.signo].nome}${p.retrogrado && p.tipo !== 'angulo' ? ' <span class="g" title="retrógrado">℞</span>' : ''}</td>${m.casas ? `<td>${p.casa ?? ''}</td>` : ''}</tr>`).join('')}</tbody></table>`;

/** `leitura` é o texto do ponto escolhido; `extra` vem por baixo dele. */
export const painel = (m, sel, leitura, extra) => `<section class="ceu band"><div><div id="roda">${roda(m, sel)}</div><div class="tab">${tabela(m, sel)}</div><div class="lado"><div class="leitura" id="leitura" aria-live="polite">${leitura}</div>${extra}</div></div></section>`;

/** Liga a roda e a tabela. `mudou(id)` guarda a escolha e devolve o texto a mostrar. */
export function ligar(m, sel, mudou) {
  const z = document.querySelector('.ceu'), escolher = id => {
    sel = sel === id ? null : id; z.querySelector('#leitura').innerHTML = mudou(sel); z.querySelector('#roda').innerHTML = roda(m, sel);
    z.querySelectorAll('.pos tr[data-p]').forEach(t => { const on = t.dataset.p === sel; t.classList.toggle('on', on); t.querySelector('button').setAttribute('aria-pressed', on); });
  };
  z.querySelector('#roda').onclick = e => { const g = e.target.closest('[data-p]'); if (g) escolher(g.dataset.p); };
  z.querySelector('.pos tbody').onclick = e => { const t = e.target.closest('tr'); if (t) escolher(t.dataset.p); };
}
