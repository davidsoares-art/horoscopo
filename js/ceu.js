// Céu agora: onde estão os planetas neste momento, ou noutro momento à escolha. Não depende do local.
import { SIGNO, PONTO, ASPETO, PLANETAS } from './constantes.js';
import { ceuEm, entradaDaLua } from './calculo.js';
import { painel, ligar, signoTxt, aspetosDe } from './posicoes.js';

const $ = id => document.getElementById(id), num = (x, n = 1) => x.toFixed(n).replace('.', ','), cap = s => s[0].toUpperCase() + s.slice(1), lista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0];
const data = (ms, o) => new Date(ms).toLocaleString('pt-PT', o), hora = ms => data(ms, { hour: '2-digit', minute: '2-digit' });
/** Data e hora do dispositivo no formato do campo. */
const campo = ms => { const d = new Date(ms); return new Date(ms - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const MIN = Date.UTC(1801, 0, 2), MAX = Date.UTC(2398, 11, 30);
let quando = null, sel = null, relogio, ctx; // quando = null segue o relógio

function leitura(m) {
  const p = m.pontos.find(x => x.id === sel); if (!p) return '<h3>Toca num planeta</h3><p>Mostra as ligações que ele faz neste momento.</p>';
  const as = aspetosDe(m, sel), v = Math.floor(Math.abs(p.velocidade) * 60), nodo = sel.startsWith('nodo');
  const passo = `${p.retrogrado ? 'Retrógrado: anda para trás' : 'Direto: anda para a frente'}, ${v ? `${v >= 60 ? `${Math.floor(v / 60)}°` : ''}${String(v % 60).padStart(v >= 60 ? 2 : 1, '0')}′ por dia` : 'menos de 1′ por dia'}.`;
  return `<h3>${PONTO[sel].nome} em ${signoTxt(p)}, ${p.texto}</h3><p>${nodo && p.retrogrado ? 'Os nodos andam quase sempre para trás.' : passo}</p><small>${as.length ? 'Ligações: ' + as.join(', ') + '.' : 'Sem aspetos maiores.'}</small>`;
}
export function vCeu(c) {
  ctx = c; clearTimeout(relogio); const ms = quando ?? Date.now(), m = ceuEm(ms), f = m.faseLua, retro = m.pontos.filter(p => PLANETAS.includes(p.id) && p.retrogrado).map(p => PONTO[p.id].nome), lua = entradaDaLua(ms);
  const asp = m.aspetos.filter(a => !a.menor && PLANETAS.includes(a.a) && PLANETAS.includes(a.b)).sort((a, b) => a.orbe - b.orbe), x = asp[0], par = a => `${PONTO[a.a].nome} <span class="g t-${a.natureza}" aria-hidden="true">${ASPETO[a.tipo].simbolo}</span><span class="sr">${ASPETO[a.tipo].nome}</span> ${PONTO[a.b].nome}`;
  const dia = data(ms, { day: 'numeric', month: 'long', year: 'numeric' }), entra = new Date(lua.ms).toDateString() === new Date(ms).toDateString() ? `às ${hora(lua.ms)}` : `${data(lua.ms, { weekday: 'long', day: 'numeric', month: 'long' })}, às ${hora(lua.ms)}`;
  $('nome').textContent = quando ? 'Céu noutro momento' : 'Céu agora'; $('sub').textContent = `${dia}, ${hora(ms)}, hora deste dispositivo`;
  const cx = [['Fase da Lua', f.nome, `${num(f.iluminacao * 100, 0)}% iluminada, ${f.crescente ? 'a crescer' : 'a minguar'}`], ['Lua a seguir', `Entra em ${SIGNO[lua.signo].nome}`, cap(entra)], ['Retrógrados', retro.length ? lista(retro) : 'Nenhum', 'Planetas que parecem andar para trás'], ...(x ? [['Aspeto mais exato', par(x), `${cap(ASPETO[x.tipo].nome)}, a ${num(x.orbe)}° do exato`]] : [])];
  $('vista').innerHTML = painel(m, sel, leitura(m), `<div class="momento"><label for="c-quando">Ver outro momento</label><div><input type="datetime-local" id="c-quando" min="1801-01-02T00:00" max="2398-12-30T00:00" value="${campo(ms)}"><button id="c-agora"${quando ? '' : ' hidden'}>Agora</button></div></div><div class="faixa">${cx.map(c => `<div><span>${c[0]}</span><b>${c[1]}</b><span>${c[2]}</span></div>`).join('')}</div>`).replace('Roda do mapa astral', 'Roda com a posição dos planetas') +
    `<section class="band"><h2>Aspetos entre os planetas</h2><div class="asp">${asp.map(a => `<div><span>${par(a)}</span><span>${num(a.orbe)}°</span><small>${cap(ASPETO[a.tipo].nome)}, ${a.aplicativo ? 'a aproximar-se' : 'a afastar-se'}</small></div>`).join('') || '<p>Nenhum aspeto maior neste momento.</p>'}</div><p class="nota">As posições são vistas da Terra e iguais em todo o lado. Só o Ascendente e as casas mudam com o local, por isso não aparecem aqui.</p></section>`;
  ligar(m, sel, id => { sel = id; return leitura(m); });
  $('c-quando').onchange = e => { const t = new Date(e.target.value).getTime(); if (!(t >= MIN && t <= MAX)) { ctx.avisar('Escolhe uma data entre 1801 e 2398.'); return; } quando = t; ctx.repintar(); $('c-quando').focus(); };
  $('c-agora').onclick = () => { quando = null; ctx.repintar(); $('c-quando').focus(); };
  if (!quando) relogio = setTimeout(atualizar, 60000 - Date.now() % 60000 + 50);
}
/** De minuto a minuto, só com o ecrã à vista e sem interromper quem está a mexer. */
function atualizar() {
  clearTimeout(relogio); if (quando || location.hash !== '#ceu' || !$('c-quando')) return;
  if (document.hidden) return; // volta a acertar quando o ecrã reaparecer
  if ($('vista').contains(document.activeElement)) { relogio = setTimeout(atualizar, 60000); return; }
  ctx.repintar();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); });
