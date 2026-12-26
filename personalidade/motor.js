// Motor: recebe um mapa e devolve uma só conclusão por característica. Sem dependências, sem acaso e sem IA:
// o mesmo mapa dá sempre o mesmo resultado.
//
// Mapa: { horaConhecida, pontos:{ sol:{lon, vel?} | {signo}, lua:..., ... }, asc?, mc? }
//   lon em graus 0-360. {signo:'touro'} serve quando só se sabe o signo (sem aspetos).
//   Sem hora, lon deve ser a posição ao meio-dia local. O motor percorre o dia todo,
//   exceto com percorrerDia:false (posições escritas à mão, que são certas).
//   Um mapa no formato "mapa-astral/1" é aceite diretamente: ver deMapaAstral.
import * as M from './modelo.js';
import {CAL} from './calibracao.js';
import {lilitMedia} from './pontos.js';

const {SIGNOS,PONTOS,ASPETOS} = M;
const mod = (a,n) => ((a%n)+n)%n;
const signoDe = lon => Math.floor(mod(lon,360)/30);
export const ESCALA = 1.2;            // pontos da escala 1-7 por desvio-padrão

/** Peso de um signo numa faceta, já centrado: a média dos 12 signos é 0. */
export function tabelaSignos(f) {
  const v = SIGNOS.map((s,i) => f.elem[i%4] + .5*f.modo[i%3] + (f.signos[s]||0));
  const m = v.reduce((a,b)=>a+b)/12;
  return v.map(x => x-m);
}
const cacheTab = new WeakMap();
const tab = f => cacheTab.get(f) || (cacheTab.set(f,tabelaSignos(f)), cacheTab.get(f));

export function validar(mapa) {
  const erros = [], ps = mapa?.pontos;
  if (!ps || typeof ps!=='object') return ['Falta "pontos".'];
  const ver = (id,p) => {
    if (p?.lon!=null) { if (!Number.isFinite(p.lon)) erros.push(`${id}: longitude inválida.`); }
    else if (p?.signo==null) erros.push(`${id}: falta a longitude ou o signo.`);
    else if (!SIGNOS.includes(p.signo)) erros.push(`${id}: signo desconhecido "${p.signo}".`);
  };
  for (const [id,p] of Object.entries(ps)) if (PONTOS[id] && !PONTOS[id].angulo) ver(id,p);
  for (const a of ['asc','mc']) if (mapa[a]!=null) ver(a,normal(mapa[a]));
  if (!Object.keys(ps).some(id => PONTOS[id]?.pessoal)) erros.push('É preciso pelo menos um planeta pessoal.');
  return erros;
}
const normal = a => typeof a==='number' ? {lon:a} : a;

/** O mapa num instante: signo, longitude e casa de cada ponto, mais os aspetos. */
function instante(mapa, dias) {
  const pts = {};
  for (const [id,p] of Object.entries(mapa.pontos)) {
    const info = PONTOS[id];
    if (!info || info.angulo) continue;
    const lon = p.lon!=null ? mod(p.lon + dias*(p.vel ?? info.vel),360) : null;
    pts[id] = {lon, s: lon!=null ? signoDe(lon) : SIGNOS.indexOf(p.signo)};
  }
  if (mapa.horaConhecida) for (const a of ['asc','mc']) if (mapa[a]!=null) {
    const p = normal(mapa[a]);
    pts[a] = {lon:p.lon??null, s:p.lon!=null?signoDe(p.lon):SIGNOS.indexOf(p.signo)};
  }
  if (pts.nn && !pts.sn) pts.sn = {lon:mod(pts.nn.lon+180,360),s:mod(pts.nn.s+6,12)};
  const dia = pts.asc?.lon!=null && pts.sol?.lon!=null ? mod(pts.sol.lon-pts.asc.lon,360)>=180 : null;
  if (dia!=null && pts.lua?.lon!=null) { const [m,n]=dia?[pts.lua,pts.sol]:[pts.sol,pts.lua], lon=mod(pts.asc.lon+m.lon-n.lon,360); pts.for={lon,s:signoDe(lon)}; }
  // Pontos tirados do Ascendente. Só têm signo, por isso não fazem aspetos.
  if (pts.asc) for (const id in PONTOS) { const i=PONTOS[id];
    if (i.casa) pts[id] = {lon:null,s:mod(pts.asc.s+i.casa-1,12)};
    if (i.regente) { const q=M.REGENTES[mod(pts.asc.s+i.regente-1,12)], p=pts[q]; if (p) pts[id]={lon:null,s:p.s,quem:q}; } }
  // Casas por signos inteiros, contadas a partir do Ascendente.
  if (pts.asc) for (const id in pts) if (!PONTOS[id].angulo) pts[id].casa = mod(pts[id].s-pts.asc.s,12)+1;
  const ids = Object.keys(pts), aspetos = [];
  for (let i=0;i<ids.length;i++) for (let j=i+1;j<ids.length;j++) {
    const a=ids[i], b=ids[j], A=pts[a], B=pts[b];
    if (A.lon==null || B.lon==null || (PONTOS[a].angulo && PONTOS[b].angulo)) continue;
    const d = Math.abs(mod(A.lon-B.lon+180,360)-180);
    for (const t of ASPETOS) {
      const orbe = Math.abs(d-t.ang);
      if (orbe>Math.min(t.orbe,PONTOS[a].orbe??9,PONTOS[b].orbe??9)) continue;
      if (t.ang!==0 && (PONTOS[a].soConjuncao||PONTOS[b].soConjuncao)) continue;
      // Com os ângulos só conta a conjunção, para não depender de minutos na hora de nascimento.
      if ((PONTOS[a].angulo||PONTOS[b].angulo) && t.ang!==0) continue;
      aspetos.push({a,b,t,orbe,forca:t.forca*(1-.7*orbe/t.orbe)});
    }
  }
  // Força de cada planeta: casa, retrógrado e proximidade do Sol. Muda o volume, não o sentido.
  for (const id in pts) { const p=pts[id]; if (!PONTOS[id].planeta) continue;
    let n = p.casa ? M.FORCA_CASA[p.casa] : 0;
    if (id!=='sol' && id!=='lua' && mapa.pontos[id].vel<0) n += M.FORCA_RETROGRADO;
    const d = id!=='sol' && p.lon!=null && pts.sol?.lon!=null ? Math.abs(mod(p.lon-pts.sol.lon+180,360)-180) : 99;
    p.sol = d<=M.ORBE_CAZIMI?'cazimi' : d<=M.ORBE_COMBUSTO?'combusto' : d<=M.ORBE_RAIOS?'raios' : null;
    n += {cazimi:M.FORCA_CAZIMI,combusto:M.FORCA_COMBUSTO,raios:M.FORCA_RAIOS}[p.sol]||0;
    p.forca = M.forcaDe(n); }
  return {pts,aspetos,sinais:sinais(mapa,pts,dia)};
}

/** Dignidades, retrógrados, fase da Lua, hemisférios e dia ou noite: cada um é um número entre -1 e 1. */
function sinais(mapa,pts,dia) {
  const r={};
  for (const id in M.DOMICILIO) if (pts[id]) {
    const s=pts[id].s, op=mod(s+6,12), d=M.DOMICILIO[id], x=M.EXALTACAO[id];
    r['dig.'+id] = d.includes(s)?1 : x===s?.8 : d.includes(op)?-1 : x===op?-.8 : 0;
    if (id!=='sol' && id!=='lua' && mapa.pontos[id].vel<0) r['ret.'+id]=1;
  }
  if (pts.sol?.lon!=null && pts.lua?.lon!=null) { const a=(pts.lua.lon-pts.sol.lon)*Math.PI/180; r.cheia=-Math.cos(a); r.cresce=Math.sin(a); }
  if (pts.asc?.lon!=null) { const ps=Object.keys(pts).filter(id=>PONTOS[id].planeta && pts[id].lon!=null).map(id=>mod(pts[id].lon-pts.asc.lon,360));
    r.cima=ps.reduce((s,x)=>s+(x>=180?1:-1),0)/ps.length; r.oeste=ps.reduce((s,x)=>s+(x>=90&&x<270?1:-1),0)/ps.length; }
  if (dia!=null) r.dia=dia?1:-1;
  return r;
}

const PASSOS_DIA = [-.5,-.375,-.25,-.125,0,.125,.25,.375,.5];
/** Sem hora, os 9 instantes do dia têm o mesmo peso: a Lua que muda de signo conta nos dois. */
function instantes(mapa) {
  return (mapa.percorrerDia ?? !mapa.horaConhecida ? PASSOS_DIA : [0]).map(d => instante(mapa,d));
}

/** Contribuições em bruto de uma faceta. K dá o peso relativo de signos, casas e aspetos.
 *  dig (0 a 1) baixa as dignidades nas características em que passariam de um quarto da variação: o signo do planeta já conta por si. */
export function contribuicoes(f, insts, K=CAL.K, dig=CAL.facetas[f.id]?.dig??1) {
  const mapa = new Map(), peso = 1/insts.length;
  const soma = (chave,dados,v) => {
    if (!v) return;
    const c = mapa.get(chave) || (mapa.set(chave,{chave,...dados,v:0,parte:0}), mapa.get(chave));
    c.v += v*peso; c.parte += peso;
  };
  const T = tab(f), natMax = Math.max(1,...Object.values(f.natureza).map(Math.abs)), tom = f.tensao;
  for (const {pts,aspetos,sinais} of insts) {
    // O regente de uma casa só soma se esse planeta ainda não falar do tema por si.
    const usa = Object.keys(f.pontos).filter(id => pts[id] && !(pts[id].quem && f.pontos[pts[id].quem]));
    const totP = Object.keys(f.pontos).reduce((s,id)=>s+(usa.includes(id)||!pts[id]?f.pontos[id]:0),0);
    for (const id of usa)
      soma(`signo:${id}:${pts[id].s}`,{tipo:'signo',ponto:id,signo:pts[id].s,quem:pts[id].quem,forca:pts[id].forca}, K.signo*f.pontos[id]/totP*T[pts[id].s]*(pts[id].forca??pts[pts[id].quem]?.forca??1));
    // Uma casa chama a atenção para o tema, mas é a natureza do planeta que decide para que lado:
    // Júpiter na casa 5 aumenta a alegria, Saturno na casa 5 diminui-a.
    for (const id in pts) { const c = pts[id].casa && f.casas[pts[id].casa]; if (c)
      soma(`casa:${id}:${pts[id].casa}`,{tipo:'casa',ponto:id,casa:pts[id].casa}, K.casa*PONTOS[id].peso*(.5*c+.9*Math.abs(c)*(f.natureza[id]||0)/natMax)); }
    for (const {a,b,t,forca} of aspetos) {
      let v = 0;
      for (const [x,y] of [[a,b],[b,a]]) {          // x colore o tema de y
        if (!(PONTOS[y].pessoal || PONTOS[y].angulo) || PONTOS[x].angulo) continue;
        const n = f.natureza[x]||0;
        // Num tema que cresce com a tensão (ciúme), um aspeto difícil reforça quem o aumenta e um fácil reforça quem o acalma.
        // Num tema que cresce com a harmonia (confiança) é ao contrário.
        v += (pts[x].forca??1)*n*(1-.7*Math.sign(n)*t.tom*tom)*forca*(.25+.75*(f.pontos[y]||0)/3);
      }
      // O próprio tom conta, na medida em que os dois pontos falam do tema.
      if (tom && t.tom && (PONTOS[a].pessoal||PONTOS[b].pessoal)) v -= t.tom*tom*forca*.6*Math.max(f.pontos[a]||0,f.pontos[b]||0)/3;
      soma(`aspeto:${a}:${b}:${t.id}`,{tipo:'aspeto',ponto:a,outro:b,aspeto:t.id}, K.aspeto*v);
    }
    for (const id in f.sinais) if (sinais[id]) soma(`sinal:${id}:${Math.sign(sinais[id])}`,{tipo:'sinal',sinal:id,ponto:id.split('.')[1],signo:pts[id.split('.')[1]]?.s,lado:sinais[id]}, K.sinal*(id.startsWith('dig.')?dig:1)*f.sinais[id]*sinais[id]);
  }
  return [...mapa.values()];
}

const phi = z => { // distribuição normal acumulada
  const t=1/(1+.2316419*Math.abs(z)), d=.3989423*Math.exp(-z*z/2);
  const p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));
  return z>0?1-p:p;
};
const lim = v => Math.min(7,Math.max(1,v));

export function textoCausa(c) {
  const P=PONTOS[c.ponto]?.nome, parc = c.parte<.99 ? ` (${Math.round(c.parte*100)}% do dia)` : '';
  if (c.tipo==='sinal') return textoSinal(c)+parc;
  if (c.tipo==='signo') return `${P}${c.quem?` (${PONTOS[c.quem].nome})`:''} em ${M.NOME_SIGNO[SIGNOS[c.signo]]}${parc}`;
  if (c.tipo==='casa') return `${P} na casa ${c.casa}`;
  return `${P} em ${ASPETOS.find(a=>a.id===c.aspeto).nome} com ${PONTOS[c.outro].nome}${parc}`;
}

function textoSinal({sinal,ponto,signo,lado}) {
  const P=PONTOS[ponto]?.nome, l=lado>0;
  if (sinal.startsWith('ret.')) return `${P} retrógrado`;
  if (sinal.startsWith('dig.')) return `${P} em ${l?(M.EXALTACAO[ponto]===signo?'exaltação':'domicílio'):(M.EXALTACAO[ponto]===mod(signo+6,12)?'queda':'exílio')}`;
  return {cheia:l?'Lua perto de cheia':'Lua perto de nova',cresce:l?'Lua a crescer':'Lua a minguar',cima:l?'Mais planetas acima do horizonte':'Mais planetas abaixo do horizonte',oeste:l?'Mais planetas a poente':'Mais planetas a nascente',dia:l?'Nascimento de dia':'Nascimento de noite'}[sinal];
}

/** Texto do porquê de um signo: elemento, modo e ajuste, com os pesos originais da matriz. */
export function porqueSigno(f,s) {
  const sinal = v => (v>0?'+':'−')+String(+Math.abs(v).toFixed(1)).replace('.',','), r=[];
  if (f.elem[s%4]) r.push(`${M.ELEMENTOS[s%4]} ${sinal(f.elem[s%4])}`);
  if (f.modo[s%3]) r.push(`${M.MODOS[s%3]} ${sinal(f.modo[s%3]/2)}`);
  const a=f.signos[SIGNOS[s]]; if (a) r.push(`ajuste do signo ${sinal(a)}`);
  return r.join(', ') || 'neutro';
}

const IDS = {sol:'sol',lua:'lua',mercurio:'mer',venus:'ven',marte:'mar',jupiter:'jup',saturno:'sat',urano:'ura',neptuno:'nep',plutao:'plu',ascendente:'asc',meio_ceu:'mc',quiron:'qui',nodo_norte:'nn'};
/** Converte o formato "mapa-astral/1". As casas são refeitas por signos inteiros, como na calibração. */
export function deMapaAstral(m) {
  const pontos={}, ang={};
  for (const p of m.pontos) { const id=IDS[p.id]; if (!id) continue;
    const q = Number.isFinite(p.lon) ? {lon:p.lon} : {signo:p.signo};
    // Posições escritas à mão não trazem velocidade, só a indicação de retrógrado.
    if (Number.isFinite(p.velocidade)) q.vel=p.velocidade; else if (p.retrogrado===true && !PONTOS[id].angulo) q.vel=-Math.abs(PONTOS[id].vel||.01);
    if (PONTOS[id].angulo) ang[id]=q; else pontos[id]=q; }
  const utc=Date.parse(m.nascimento?.utc); if (Number.isFinite(utc)) pontos.lil={lon:lilitMedia(utc/864e5+2440587.5)};
  return {pontos,...ang,horaConhecida:!!ang.asc,percorrerDia:!!m.nascimento && !m.nascimento.horaConhecida};
}
export const preparar = m => String(m?.formato||'').startsWith('mapa-astral/') ? deMapaAstral(m) : m;

/** Análise completa. facetas: escalas de 1 a 7, em que 4 é o mapa médio. escolhas: opções por ordem.
 *  Em cada faceta: soma das causas + desconto (o que quase todos os mapas têm) = desvios-padrão face ao mapa médio,
 *  a que se junta o ajuste de coerência. */
export function analisar(entrada) {
  const mapa = preparar(entrada);
  const erros = validar(mapa);
  if (erros.length) throw new Error(erros.join(' '));
  const insts = instantes(mapa), modo = mapa.horaConhecida && mapa.asc!=null ? 'com' : 'sem';
  // Parte do tema que ficou sem resposta por faltarem planetas (mapas escritos à mão).
  const falta = f => { const ps=Object.entries(f.pontos).filter(([id])=>!PONTOS[id].angulo);
    return ps.filter(([id])=>!mapa.pontos[id]).reduce((s,[,w])=>s+w,0)/ps.reduce((s,[,w])=>s+w,0); };
  const medidas = M.FACETAS.map(f => {
    const c = CAL.facetas[f.id], k = c[modo];
    const causas = contribuicoes(f,insts).map(x=>({...x,v:x.v/k.dp})).filter(x=>Math.abs(x.v)>.005).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v));
    const bruto = causas.reduce((s,x)=>s+x.v,0) - k.media/k.dp;
    return {f,c,k,causas,bruto,z0:bruto*k.r};
  });
  const {z:final_, ajustes} = harmonizar(Object.fromEntries(medidas.map(m=>[m.f.id,m.z0])));
  const tudo = Object.fromEntries(medidas.map(({f,c,k,causas,z0}) => {
    const z=final_[f.id], sobe=causas.filter(x=>x.v>0), desce=causas.filter(x=>x.v<0);
    const p=sobe.reduce((s,x)=>s+x.v,0), n=-desce.reduce((s,x)=>s+x.v,0);
    const r={id:f.id,dominio:f.dominio,z,...medir(z,k.r,c.rPesos,falta(f)),desconto:-k.media/k.dp,causas,sobe,desce,
      tensao:Math.min(p,n)>=k.tensao80*.75 && Math.min(p,n)/Math.max(p,n)>=.6, ajuste:z-z0, regras:ajustes.filter(a=>a.ids.includes(f.id))};
    return [f.id,r];
  }));
  const facetas = [...M.TEMPERAMENTO,...M.ESCALAS].map(f=>({...tudo[f.id],conclusao:concluir(f,tudo[f.id])}));
  const escolhas = M.ESCOLHAS.map(e => { const ops=e.opcoes.map(o=>tudo[o.id]).sort((a,b)=>b.z-a.z||(a.id<b.id?-1:1));
    // Duas opções a menos de EMPATE uma da outra trocam de lugar com pequenas mudanças de pesos: contam como empatadas.
    return {id:e.id,opcoes:ops,empate:ops[0].z-ops[1].z<EMPATE}; });
  const dominios = M.CAMADAS.flatMap(c=>c.dominios.map(d => {
    const fs = facetas.filter(f=>f.dominio===d.id), k = CAL.dominios[d.id][modo];
    const z = (fs.reduce((s,f)=>s+f.z,0)/fs.length - k.media)/k.dp;
    return {id:d.id,camada:c.id,...medir(z*k.r,k.r,CAL.dominios[d.id].rPesos,M.TEMPERAMENTO.filter(f=>f.dominio===d.id).reduce((s,f,_,a)=>s+falta(f)/a.length,0))};
  }));
  // Eixos: a visão de conjunto. Média, com sinal, das escalas que andam juntas.
  const eixos = M.EIXOS.map(x => { const k=CAL.eixos[x.id][modo], z=(x.membros.reduce((s,[id,l])=>s+l*tudo[id].z,0)/x.membros.length-k.media)/k.dp;
    const m={id:x.id,...medir(z*k.r,k.r,CAL.eixos[x.id].rPesos)}; const conclusao=concluir(x,m), lado={alto:1,baixo:-1}[conclusao.lado]||0;
    // Um membro pode ir contra o conjunto. Mostra-se ao lado da conclusão, para as duas não parecerem um engano.
    const excecoes=x.membros.filter(([id,l])=>lado*l*tudo[id].z<=-VISIVEL).sort(([a],[b])=>Math.abs(tudo[b].z)-Math.abs(tudo[a].z)).map(([id])=>id);
    return {...m,z:z*k.r,conclusao,membros:x.membros.map(([id])=>id),excecoes}; });
  // Uma opção a par da primeira só se mostra ao lado dela se não chocar com nenhuma conclusão.
  const prim = new Set(escolhas.map(e=>e.opcoes[0].id)), ve = (id,l) => id.includes('.') ? prim.has(id) : l*tudo[id].z>=VISIVEL;
  for (const e of escolhas) { e.segunda = !M.OPOSTAS.some(o=>o.includes(e.opcoes[0].id)&&o.includes(e.opcoes[1].id)) && !M.REGRAS.some(([a,sa,b,sb]) => (a===e.opcoes[1].id && ve(b,sb)) || (b===e.opcoes[1].id && ve(a,sa)));
    if (e.empate && e.segunda) prim.add(e.opcoes[1].id); }
  const tensoes = M.TENSOES.filter(t=>ve(...t.a)&&ve(...t.b)).map(t=>({tipo:t.tipo,ids:[t.a[0],t.b[0]],texto:t.texto,forca:Math.abs(tudo[t.a[0]].z)+Math.abs(tudo[t.b[0]].z)})).sort((a,b)=>b.forca-a.forca);
  const casas = insts.length===1 ? Object.fromEntries(Object.entries(insts[0].pts).filter(([,p])=>p.casa).map(([id,p])=>[id,p.casa])) : {};
  return {versao:M.VERSAO,eixos,casas,origem:'algoritmo',semHora:modo==='sem',incertos:incertos(insts),emFalta:emFalta(mapa),dominios,facetas,escolhas,tensoes,ajustes};
}
export const EMPATE = .25, VISIVEL = .5;   // em desvios-padrão

/** Garante que o conjunto é coerente. Cada regra é um limite: lado_a·a + lado_b·b <= LIMITE.
 *  Procura os valores mais próximos dos iniciais que cumprem todas as regras (projeção de Dykstra). */
export function harmonizar(z0) {
  const z={...z0}, mem=M.REGRAS.map(()=>0);
  for (let volta=0;volta<3000;volta++) { let muda=0;
    M.REGRAS.forEach(([a,sa,b,sb],i) => {
      const y=mem[i], excesso=(sa*z[a]+sb*z[b]+2*y-M.LIMITE)/2, novo=Math.max(0,excesso), d=y-novo;
      z[a]+=sa*d; z[b]+=sb*d; mem[i]=novo; muda=Math.max(muda,Math.abs(d)); });
    if (muda<1e-6) break; }
  // Uma opção pode ficar em primeiro com pouca força e ainda assim contrariar uma conclusão. Nesse caso passa à frente dela
  // a melhor opção que não contraria nada. Se nenhuma servir, fica a primeira e cede a escala, que passa para o meio.
  const ordem=e=>e.opcoes.map(o=>o.id).sort((a,b)=>z[b]-z[a]||(a<b?-1:1)), trocas=[], op=id=>id.includes('.');
  const primeira=new Map(M.ESCOLHAS.map(e=>[e.id,ordem(e)[0]])), aVista=id=>primeira.get(id.split('.')[0])===id;
  const choques=a=>(CHOQUES.get(a)||[]).filter(([b,sb]) => b.split('.')[0]!==a.split('.')[0] && (op(b) ? aVista(b) : sb*z[b]>=VISIVEL));
  for (let volta=0;volta<4;volta++) { let mudou=false;
    for (const e of M.ESCOLHAS) { const os=ordem(e), a=os[0], cs=choques(a); if (!cs.length) continue;
      mudou=true; const boa=os.find(o=>!choques(o).length);
      if (boa) { let topo=z[boa]; for (const o of os.slice(0,os.indexOf(boa))) { topo-=EMPATE/10; z[o]=Math.min(z[o],topo); } primeira.set(e.id,boa); }
      else for (const [b,sb] of cs) if (!op(b)) z[b]=sb*(VISIVEL-.01);
      for (const [b,,porque] of cs) trocas.push({ids:[a,b],porque,forca:EMPATE}); }
    if (!mudou) break; }
  return {z, ajustes:[...M.REGRAS.map(([a,,b,,porque],i)=>({ids:[a,b],porque,forca:mem[i]})).filter(a=>a.forca>.05),...trocas].sort((a,b)=>b.forca-a.forca)};
}

/** Para cada opção, o que não pode aparecer com ela: [outro, lado, porquê]. */
const CHOQUES = new Map(); export function refazerChoques() { CHOQUES.clear(); const p=(a,b,s,porque)=>{ if (a.includes('.')) (CHOQUES.get(a)||(CHOQUES.set(a,[]),CHOQUES.get(a))).push([b,s,porque]); }; for (const [a,sa,b,sb,porque] of M.REGRAS) { p(a,b,sb,porque); p(b,a,sa,porque); } } refazerChoques();

/** A conclusão de uma escala, por palavras. Há sempre uma e só uma. */
function concluir(f,r) {
  const d=r.valor-4, g=Math.abs(d), lado=g<ESCALA*VISIVEL?'meio':d>0?'alto':'baixo';
  const firmeza = lado==='meio' ? null : g>r.margem*1.3 ? 'firme' : g>r.margem*.65 ? 'provável' : 'ligeira';
  return {lado,forte:g>=1.8,firmeza,texto:lado==='meio'?'Entre os dois':f[lado]};
}
/** z (já encolhido por r, o que a falta de hora tirou) -> valor, margem de 80% e posição. */
function medir(zz,r,rPesos,falta=0) {
  return {valor:lim(4+ESCALA*zz), margem:1.28*ESCALA*Math.sqrt((1-r*r*(1-falta))+(1-rPesos*rPesos)), percentil:Math.round(phi(zz)*100)};
}
function incertos(insts) {
  const r=[];
  for (const id in insts[0].pts) {
    const ss=[...new Set(insts.map(i=>i.pts[id].s))];
    if (ss.length>1) r.push({ponto:id,signos:ss.map(s=>SIGNOS[s])});
  }
  return r;
}
const emFalta = mapa => Object.keys(PONTOS).filter(id => !PONTOS[id].casa && !PONTOS[id].regente && !PONTOS[id].derivado).filter(id => PONTOS[id].angulo ? !(mapa.horaConhecida && mapa[id]!=null) : !mapa.pontos[id]);

export const _interno = {instantes};
