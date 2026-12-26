// Junta os textos num relatório. Devolve secções { id, titulo, itens:[{titulo, texto, porque, tom?}] } em texto simples.
import { SIGNOS, SIGNO, PONTO, ASPETO, ELEMENTOS, MODOS, DIGNIDADES, FASES, PLANETAS } from './constantes.js';
import * as T from './textos.js';
const ix = s => SIGNOS.indexOf(SIGNO[s]);
const nome = id => PONTO[id].nome;
const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);
const cap = s => s[0].toUpperCase() + s.slice(1);
const PESSOAIS = ['sol', 'lua', 'mercurio', 'venus', 'marte', 'ascendente'];
const ART = { sol: 'o Sol', lua: 'a Lua', fortuna: 'a Roda da Fortuna', ascendente: 'o Ascendente', meio_ceu: 'o Meio do Céu', nodo_norte: 'o Nodo Norte', nodo_sul: 'o Nodo Sul' };
const art = id => ART[id] ?? nome(id);

export function textoAspeto(x) {
  const t = ASPETO[x.tipo];
  const p = T.PARES[`${x.a}-${x.b}`];
  if (p) {
    if (x.tipo === 'conjuncao') return `${p.tema} fundem-se. No melhor, ${p.bem}. No pior, ${p.mal}.`;
    if (x.tipo === 'semissextil') return `${p.tema} tocam-se de leve: por vezes ${p.bem}, por vezes ${p.mal}.`;
    return `${p.tema}: ${x.natureza === 'harmonioso' ? p.bem : p.mal}.`;
  }
  const alvo = T.COM_PONTO[x.b] ? x.b : x.a, outro = alvo === x.b ? x.a : x.b, c = T.COM_PONTO[alvo];
  if (!T.FUNCAO[outro]) return `${cap(art(x.a))} e ${art(x.b)} estão em ${t.nome}.`;
  return `${cap(T.FUNCAO[outro])} ${x.natureza === 'tenso' ? c[1] : c[0]}.`;
}
const porqueAspeto = x => `${nome(x.a)} em ${ASPETO[x.tipo].nome} com ${nome(x.b)}, orbe ${x.orbe.toFixed(1).replace('.', ',')}°${x.certo ? '' : ', só em parte do dia'}`;

// Quadraturas em T e yods com o mesmo ápice leem-se uma só vez.
function juntar(cs) {
  const out = [];
  for (const c of cs) {
    const j = c.apice && out.find(o => o.tipo === c.tipo && o.apice === c.apice);
    if (j) j.pontos = [...new Set([...j.pontos, ...c.pontos])]; else out.push({ ...c });
  }
  return out;
}

export function analisar(m) {
  const P = Object.fromEntries(m.pontos.map(p => [p.id, p])), sec = [];
  const signoTxt = p => p.signosPossiveis ? p.signosPossiveis.map(s => SIGNO[s].nome).join(' ou ') : SIGNO[p.signo].nome;
  const onde = p => `${nome(p.id)} em ${signoTxt(p)}${p.casa ? `, casa ${p.casa}` : ''}${p.retrogrado && PLANETAS.includes(p.id) ? ', retrógrado' : ''}${p.dignidade ? `, em ${DIGNIDADES[p.dignidade]}` : ''}`;
  const corpo = id => {
    const p = P[id], partes = [];
    if (T.EM_SIGNO[id]) {
      if (p.signosPossiveis) p.signosPossiveis.forEach(s => partes.push(`Se for ${SIGNO[s].nome}: ${T.EM_SIGNO[id][ix(s)]}`));
      else partes.push(T.EM_SIGNO[id][ix(p.signo)]);
    }
    if (p.casa && T.EM_CASA[id]) partes.push(`Na casa ${p.casa} (${T.AREA[p.casa - 1]}): ${T.EM_CASA[id][p.casa - 1]}`);
    const ger = ['urano', 'neptuno', 'plutao'].includes(id);
    if (ger) return partes.join(' ');
    if (p.dignidade === 'domicilio' || p.dignidade === 'exaltacao') partes.push('A tradição vê aqui uma posição forte, que se exprime com facilidade.');
    if (p.dignidade === 'exilio' || p.dignidade === 'queda') partes.push('A tradição vê aqui uma posição desconfortável, que se exprime por caminhos menos óbvios.');
    if (p.retrogrado && !['sol', 'lua'].includes(id) && PLANETAS.includes(id)) partes.push('Retrógrado: vira-se para dentro e volta atrás para rever.');
    return partes.join(' ');
  };
  const add = (id, titulo, itens) => { itens = itens.filter(Boolean); if (itens.length) sec.push({ id, titulo, itens }); };

  // 1. Síntese
  const el = Object.entries(m.elementos).sort((a, b) => b[1].percentagem - a[1].percentagem), mo = Object.entries(m.modos).sort((a, b) => b[1].percentagem - a[1].percentagem);
  const chave = ['sol', 'lua', 'ascendente'].filter(i => P[i]), certas = m.aspetos.filter(a => a.certo && !a.menor);
  const doc = PLANETAS.filter(i => P[i]).length >= 7;
  const retrato = chave.filter(i => !P[i].signosPossiveis).map(i => { const a = T.ARQUETIPO[ix(P[i].signo)]; return `${art(i)} traz o ${a[0]} (${a[1]}; sombra: ${a[2]})`; });
  const pess = certas.filter(a => PESSOAIS.includes(a.a) || PESSOAIS.includes(a.b));
  const tens = pess.filter(a => a.natureza === 'tenso' && PLANETAS.includes(a.a) && PLANETAS.includes(a.b))[0], flui = pess.filter(a => a.natureza === 'harmonioso' && PLANETAS.includes(a.a) && PLANETAS.includes(a.b))[0];
  const contr = [];
  if (P.sol && P.lua && !P.sol.signosPossiveis && !P.lua.signosPossiveis) {
    const s = SIGNO[P.sol.signo], l = SIGNO[P.lua.signo], ext = e => e === 'fogo' || e === 'ar';
    if (ext(s.elemento) !== ext(l.elemento)) contr.push({ titulo: 'Para fora e para dentro', texto: ext(s.elemento) ? 'A vontade procura movimento e gente, mas as emoções pedem recolhimento e segurança. É provável que se canse de ritmos que ele próprio escolheu.' : 'A vontade é reservada e quer consolidar, mas as emoções pedem movimento e troca. Pode parecer contido e estar inquieto.', porque: `Sol em ${s.nome} (${ELEMENTOS[s.elemento].toLowerCase()}), Lua em ${l.nome} (${ELEMENTOS[l.elemento].toLowerCase()})` });
  }
  add('sintese', 'O essencial', [
    retrato.length && { titulo: 'As figuras principais', texto: cap(lista(retrato)) + '.', porque: chave.map(i => onde(P[i])).join('; ') },
    ...contr,
    flui && { titulo: 'O que flui', texto: textoAspeto(flui), porque: porqueAspeto(flui), tom: 'harmonioso' },
    tens && { titulo: 'O que puxa em sentidos contrários', texto: textoAspeto(tens), porque: porqueAspeto(tens), tom: 'tenso' },
    m.regente && P[m.regente.moderno] && (r => ({ titulo: `Planeta regente: ${nome(r.id)}`, texto: `Conduz o mapa inteiro${r.casa ? ` e leva a atenção para a área de ${T.AREA[r.casa - 1]}` : ''}.${m.regente.moderno !== m.regente.tradicional ? ` Na tradição antiga o regente seria ${nome(m.regente.tradicional)}.` : ''}`, porque: `Ascendente em ${SIGNO[P.ascendente.signo].nome}; ${onde(r)}` }))(P[m.regente.moderno]),
  ]);

  // 2. Temperamento
  const eq = (o, txt, nomes, alto, baixo) => o.flatMap(([k, d], i) => i === 0 && d.percentagem >= alto ? [{ titulo: `${nomes[k]} em primeiro`, texto: txt[k][0], porque: `${d.percentagem.toFixed(0)}% da pontuação, ${d.contagem} de 10 planetas` }] : d.percentagem <= baixo ? [{ titulo: `Pouca presença: ${nomes[k].toLowerCase()}`, texto: txt[k][1], porque: `${d.percentagem.toFixed(0)}% da pontuação, ${d.contagem} de 10 planetas` }] : []);
  const h = m.hemisferios, hem = [];
  if (h && doc) {
    const t = h.acima.length + h.abaixo.length, v = h.acima.length >= .6 * t ? 'acima' : h.abaixo.length >= .6 * t ? 'abaixo' : null;
    if (v) hem.push({ titulo: v === 'acima' ? 'Hemisfério superior' : 'Hemisfério inferior', texto: T.HEMI_TXT[v], porque: `${h.acima.length} acima, ${h.abaixo.length} abaixo do horizonte` });
    if (h.oriente) { const w = h.oriente.length >= .6 * t ? 'oriente' : h.ocidente.length >= .6 * t ? 'ocidente' : null; if (w) hem.push({ titulo: w === 'oriente' ? 'Hemisfério oriental' : 'Hemisfério ocidental', texto: T.HEMI_TXT[w], porque: `${h.oriente.length} a oriente, ${h.ocidente.length} a ocidente` }); }
  }
  const f = m.faseLua;
  add('temperamento', 'Temperamento', [
    ...(doc ? eq(el, T.ELEMENTO_TXT, ELEMENTOS, 32, 12) : []), ...(doc ? eq(mo, T.MODO_TXT, MODOS, 40, 18) : []), ...hem,
    f && { titulo: `Fase da Lua: ${f.possiveis.join(' ou ')}`, texto: f.possiveis.map(n => (f.possiveis.length > 1 ? `${n}: ` : '') + T.FASE_TXT[FASES.indexOf(n)]).join(' '), porque: `Lua ${f.angulo.toFixed(0)}° à frente do Sol, ${(f.iluminacao * 100).toFixed(0)}% iluminada` },
    m.secto && { titulo: `Mapa ${m.secto}`, texto: m.secto === 'diurno' ? 'Nasceu com o Sol acima do horizonte. Na tradição, Júpiter ajuda mais e Marte pede mais cuidado.' : 'Nasceu com o Sol abaixo do horizonte. Na tradição, Vénus ajuda mais e Saturno pede mais cuidado.', porque: 'Posição do Sol em relação ao Ascendente' },
  ]);

  // 3. Posições
  const item = id => P[id] && { titulo: onde(P[id]), texto: corpo(id), porque: `${P[id].texto} de ${SIGNO[P[id].signo].nome}` };
  add('pessoais', 'Sol, Lua, Ascendente e planetas pessoais', ['sol', 'lua', 'ascendente', 'mercurio', 'venus', 'marte'].map(item));
  add('sociais', 'Crescimento, limites e vocação', ['jupiter', 'saturno', 'meio_ceu'].map(item));
  add('geracao', 'Planetas geracionais', ['urano', 'neptuno', 'plutao'].map(id => {
    if (!P[id]) return null;
    const c = certas.filter(a => (a.a === id && PESSOAIS.includes(a.b)) || (a.b === id && PESSOAIS.includes(a.a)));
    const i = item(id);
    i.texto += ` O signo é partilhado por toda a geração. ${c.length ? `Aqui torna-se pessoal pela ligação com ${lista(c.map(a => art(a.a === id ? a.b : a.a)))}.` : 'Sem aspetos maiores a planetas pessoais, pesa pouco no retrato individual.'}`;
    i.texto = i.texto.trim(); return i;
  }));
  add('pontos', 'Quíron, nodos e Fortuna', [
    item('quiron') && { ...item('quiron'), texto: `${corpo('quiron')}${P.quiron.casa ? ` Sente-se sobretudo na área de ${T.AREA[P.quiron.casa - 1]}.` : ''} É também onde melhor compreende a dor dos outros.` },
    P.nodo_norte && P.nodo_sul && { titulo: `Nodo Norte em ${signoTxt(P.nodo_norte)}, Nodo Sul em ${signoTxt(P.nodo_sul)}`, texto: (P.nodo_norte.signosPossiveis ?? [P.nodo_norte.signo]).map(s => T.EIXO_NODOS[ix(s)]).join(' Ou: ') + (P.nodo_norte.casa ? ` O caminho vai da área de ${T.AREA[P.nodo_sul.casa - 1]} para a de ${T.AREA[P.nodo_norte.casa - 1]}.` : ''), porque: `${P.nodo_norte.texto} de ${SIGNO[P.nodo_norte.signo].nome}` },
    P.fortuna?.casa && { titulo: onde(P.fortuna), texto: `Encontra bem-estar com mais facilidade em ${T.FORTUNA_CASA[P.fortuna.casa - 1]}.`, porque: `${P.fortuna.texto} de ${SIGNO[P.fortuna.signo].nome}` },
  ]);

  // 4. Aspetos e configurações
  const NC = { stellium_signo: 'Stellium', stellium_casa: 'Stellium', quadratura_t: 'Quadratura em T', grande_trigono: 'Grande trígono', grande_cruz: 'Grande cruz', yod: 'Yod' };
  add('configuracoes', 'Configurações', juntar(m.configuracoes).map(c => {
    const g = lista(c.pontos.map(nome));
    const t = { stellium_signo: () => `Muita energia concentrada num só registo: ${T.ARQUETIPO[ix(c.signo)][1]}, com ${T.ARQUETIPO[ix(c.signo)][2]} como excesso.`, stellium_casa: () => `Uma parte grande da vida passa pela área de ${T.AREA[c.casa - 1]}.`,
      quadratura_t: () => `Os polos em conflito descarregam sobre ${art(c.apice)}. É onde sente a pressão e também onde mais desenvolve.`, grande_trigono: () => 'Um circuito que funciona sozinho. É talento natural, com o risco de não o trabalhar.', grande_cruz: () => 'Quatro frentes em tensão ao mesmo tempo. Dá muita energia e pouco descanso.', yod: () => `Duas facilidades apontam para ${art(c.apice)}, que não se encaixa e pede ajustes constantes.` }[c.tipo]();
    return { titulo: NC[c.tipo] + (c.signo ? ` em ${SIGNO[c.signo].nome}` : c.casa ? ` na casa ${c.casa}` : ''), texto: t, porque: g };
  }));
  const ia = a => ({ titulo: `${nome(a.a)} em ${ASPETO[a.tipo].nome} com ${nome(a.b)}`, texto: textoAspeto(a), porque: `Orbe ${a.orbe.toFixed(1).replace('.', ',')}°${a.aplicativo === null ? '' : a.aplicativo ? ', aplicativo' : ', separativo'}`, tom: a.natureza });
  const entre = a => PLANETAS.includes(a.a) && PLANETAS.includes(a.b);
  add('aspetos', 'Aspetos entre planetas, do mais forte para o mais fraco', certas.filter(entre).map(ia));
  add('aspetos_pontos', 'Aspetos aos ângulos, a Quíron, aos nodos e à Fortuna', certas.filter(a => !entre(a)).map(ia));
  return sec;
}
