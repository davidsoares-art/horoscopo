// Música: junta a análise de uma pessoa e um pedido de letra num só texto, para colar num chat de IA. A letra segue depois para o Suno.
// Só escreve texto: não fala com nenhum serviço. A data, a hora e o local de nascimento nunca entram.
import * as M from '../personalidade/modelo.js';
import { PONTO, SIGNO } from './constantes.js';

const INTIMO = ['atracao', 'desejo'], min = s => s[0].toLowerCase() + s.slice(1), fim = s => /[.!?…]$/.test(s) ? s : s + '.';
const junta = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);

/** A análise em texto simples. Fica só o que se destaca; o que está perto do meio não ajuda a lembrar a pessoa. */
export function relatorio(e, mapa, r, { intimo = false } = {}) {
  const T = t => M.forma(t, e.genero ?? 2), F = Object.fromEntries(M.FACETAS.map(f => [f.id, f])), E = Object.fromEntries(M.ESCOLHAS.map(x => [x.id, x])), V = Object.fromEntries(r.facetas.map(f => [f.id, f]));
  const sepDe = id => (F[id] ?? {}).separador ?? E[id.split('.')[0]]?.separador ?? 'temperamento', entra = id => intimo || !INTIMO.includes(sepDe(id));
  const diz = (f, x = F[f.id]) => { const t = T(x[f.conclusao.lado] || f.conclusao.texto); return f.conclusao.forte ? `${t} (muito marcado)` : t; };
  const marcadas = r.facetas.filter(f => f.conclusao.lado !== 'meio' && entra(f.id)).sort((a, b) => Math.abs(b.z) - Math.abs(a.z)), linha = f => `- ${T(F[f.id].nome)}: ${min(diz(f))}`;
  const escolha = x => { const [a, b] = x.opcoes, o = y => `${T(F[y.id].nome)}. ${fim(T(F[y.id].texto))}`; return `- ${T(E[x.id].nome)}: ${o(a)}${x.empate && x.segunda ? ` A par: ${o(b)}` : ''}`; };
  const sinais = ['sol', 'lua', 'ascendente'].map(i => mapa.pontos.find(p => p.id === i)).filter(Boolean).map(p => `${PONTO[p.id].nome} em ${(p.signosPossiveis ?? [p.signo]).map(s => SIGNO[s].nome).join(' ou ')}`);
  const eixos = r.eixos.filter(x => x.conclusao.lado !== 'meio').map(x => { const d = M.EIXOS.find(y => y.id === x.id), ex = x.excecoes.filter(entra).map(i => min(T(F[i][V[i].conclusao.lado] || V[i].conclusao.texto))); return `- ${T(d.nome)}: ${min(diz(x, d))}${ex.length ? `. Exceção: ${ex.join('; ')}` : ''}`; });
  const tens = r.tensoes.filter(t => t.ids.every(entra)).slice(0, 6).map(t => `- ${T(t.texto)}`);
  const secs = [['O que mais distingue', marcadas.slice(0, 10).map(linha)], ['Visão de conjunto', eixos], ['Contradições', tens],
    ...[...M.SEPARADORES.filter(s => intimo || !INTIMO.includes(s.id)), { id: 'temperamento', nome: 'Temperamento' }].map(s => [s.nome, [...r.escolhas.filter(x => E[x.id].separador === s.id).map(escolha), ...marcadas.filter(f => sepDe(f.id) === s.id).map(linha)]])];
  const avisos = [r.semHora && 'Sem hora de nascimento, algumas conclusões têm menos base.', mapa.origem === 'manual' && r.emFalta.some(i => !['asc', 'mc', 'lil'].includes(i)) && 'Faltam posições no mapa, por isso algumas conclusões têm menos base.'].filter(Boolean);
  return [`# Relatório: ${e.nome}`, [junta(sinais) && `${junta(sinais)}.`, ...avisos].filter(Boolean).join(' '), ...secs.filter(s => s[1].length).map(([t, l]) => `## ${t}\n${l.join('\n')}`)].filter(Boolean).join('\n\n');
}

/** O pedido de letra, com as notas de quem conhece a pessoa, seguido do relatório. */
export function pedido(e, mapa, r) {
  const o = e.musica ?? {}, notas = o.notas?.trim(), estilo = o.estilo?.trim(), g = ['no feminino', 'no masculino', 'pelo nome, sem marcar o género'][e.genero ?? 2];
  return `Escreve a letra de uma música que me faça lembrar bem como é ${e.nome}. Vou pô-la no Suno e ouvi-la muitas vezes, para ir recordando como esta pessoa é. Quem ouvir a música deve ficar a conhecer a pessoa.

Como escrever:
- Escolhe as 5 a 7 características que melhor distinguem a pessoa. Não tentes meter tudo.
- O refrão leva o nome e as 2 ou 3 características principais, em frases curtas e fáceis de decorar.
- Cada estrofe trata de uma parte da pessoa, por exemplo: como está com os outros, o que precisa e como ama, o que a magoa e como reage.
- Na ponte, põe uma contradição da pessoa.
- Mostra cada característica com gestos e situações do dia a dia, em vez de uma lista de adjetivos. Não inventes factos da vida dela, como nomes, lugares, profissões ou acontecimentos.
- Inclui também os defeitos, com carinho. A letra tem de ser fiel, não um elogio.
- Não fales de signos, planetas nem astrologia.
- Fala da pessoa na terceira pessoa, ${g}.
- ${estilo ? `Estilo que eu quero: ${fim(estilo)} Se eu não disser a língua, escreve em português de Portugal.` : 'Escreve em português de Portugal. Escolhe um estilo musical que combine com a pessoa.'}

Responde com três blocos separados, prontos a copiar para o Suno:
1. Título.
2. Estilo, em inglês, até 300 caracteres: género, ritmo, instrumentos, ambiente, tipo de voz e a língua ou o sotaque em que se canta. Sem nomes de artistas.
3. Letra, até 3000 caracteres, com as partes marcadas assim: [Verse 1], [Chorus], [Verse 2], [Bridge], [End]. Dentro deste bloco, só a letra e as marcas.
Depois dos blocos, diz numa linha por parte que característica ela me faz lembrar.

${notas ? `O que eu sei desta pessoa (vale mais do que o relatório, se não concordarem, e podes usar estes factos na letra):\n${notas}\n\n` : ''}O relatório vem de um mapa astral, com regras fixas. É uma hipótese sobre a pessoa${notas ? '' : ', não um facto confirmado'}. Só lá está o que se destaca.

---

${relatorio(e, mapa, r, o)}
`;
}

const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const vMusica = e => { const o = e.musica ?? {}; return `<section class="band musica"><h2>Letra de música</h2><p>Copia o texto e cola-o no Claude, no ChatGPT ou noutro chat. Leva o relatório de ${esc(e.nome)} e o pedido da letra, que depois pões no Suno.</p>
  <label for="mu-notas">O que sabes desta pessoa (opcional)</label><textarea id="mu-notas" maxlength="4000" placeholder="Manias, frases que diz, momentos vossos. Torna a letra mais fiel.">${esc(o.notas)}</textarea>
  <label for="mu-estilo">Estilo ou língua (opcional)</label><input id="mu-estilo" maxlength="200" autocomplete="off" placeholder="Por exemplo: fado alegre, rap, pop em inglês" value="${esc(o.estilo)}">
  <label class="ck"><input type="checkbox" id="mu-intimo"${o.intimo ? ' checked' : ''}> Incluir atração física e desejo</label>
  <div class="bot"><button id="mu-copiar">Copiar relatório e pedido</button><button class="sec" id="mu-fich">Guardar ficheiro</button></div>
  <details id="mu-ver"><summary>Ver o texto</summary><textarea id="mu-texto" readonly aria-label="Relatório e pedido da letra"></textarea></details></section>`; };
/** `analise` devolve a análise atual e `guardar` grava as opções da pessoa. */
export function ligarMusica({ e, mapa, analise, guardar, avisar, ficheiro }) {
  let r; try { r = analise(); } catch (x) { $('mu-copiar').disabled = $('mu-fich').disabled = true; avisar(`Não foi possível fazer a análise. ${x.message}`); return; }
  const por = () => { $('mu-texto').value = pedido(e, mapa, r); };
  const muda = () => { const o = { notas: $('mu-notas').value, estilo: $('mu-estilo').value, intimo: $('mu-intimo').checked }; if (o.notas.trim() || o.estilo.trim() || o.intimo) e.musica = o; else delete e.musica; guardar(); por(); };
  for (const i of ['mu-notas', 'mu-estilo', 'mu-intimo']) $(i).oninput = muda; por();
  $('mu-copiar').onclick = async () => { try { await navigator.clipboard.writeText($('mu-texto').value); avisar('Copiado. Cola num chat de IA.'); } catch { $('mu-ver').open = true; $('mu-texto').focus(); $('mu-texto').select(); avisar('Seleciona e copia o texto.'); } };
  if (ficheiro) $('mu-fich').onclick = () => ficheiro($('mu-texto').value, e.nome, { prefixo: 'musica', tipo: 'text/plain', ext: 'txt' }); else $('mu-fich').remove();
}
