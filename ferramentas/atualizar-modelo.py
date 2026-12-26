"""Traz o modelo de personalidade para a app, sem alterar pesos nem textos.
Uso: python3 ferramentas/atualizar-modelo.py PASTA_DO_MODELO/
Copia os módulos do modelo e gera personalidade/paginas.js a partir do código de desenho do index.html dessa pasta."""
import re, sys, pathlib
org, dst = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent / 'personalidade'
def limpar(t):  # a app é pública: sem nomes próprios nem ligações privadas
    t = re.sub(r"(nome:)'O teu documento [^']*'(,url:'[^']*')?", r"\1'Documento próprio sobre personalidade e predisposição'", t)
    t = re.sub(r"\b(do|o) David\b", r"\1 autor", t)
    t = re.sub(r'\bdavid\b', 'autor', t).replace("'O teu material", "'Material próprio").replace('do teu documento', 'do documento de base')
    t = t.replace('?utm_source=claude_desktop', '')
    assert not re.search(r'david|claude\.ai', t, re.I), 'ficou um nome ou uma ligação privada: rever limpar()'
    return t
troca = lambda t: limpar(re.sub(r"(from\s*'\./[\w-]+)\.mjs'", r"\1.js'", t))
def choques(t):  # deixa refazer a lista de choques quando se mudam regras dentro da app
    a, b = 'const CHOQUES = new Map(); { const p=', 'p(b,a,sa,porque); } }'
    assert t.count(a) == 1 and t.count(b) == 1, 'CHOQUES mudou de forma no motor: rever este script'
    return t.replace(a, 'const CHOQUES = new Map(); export function refazerChoques() { CHOQUES.clear(); const p=').replace(b, b + ' refazerChoques();')
feitos, fila = set(), ['motor', 'modelo', 'questionario', 'referencia']
while fila:  # segue os imports, para apanhar ficheiros novos
    n = fila.pop()
    if n in feitos: continue
    t = (org / f'{n}.mjs').read_text(); feitos.add(n)
    fila += re.findall(r"from\s*'\./([\w-]+)\.mjs'", t)
    (dst / f'{n}.js').write_text(choques(troca(t)) if n == 'motor' else troca(t))
h = (org / 'index.html').read_text()
ini, fim = 'const X=v=>(v-1)/6*100;', 'function painel()'
assert h.count(ini) == 1 and h.count(fim) == 1, 'o index.html do modelo mudou de forma: rever este script'
corpo = limpar(h[h.index(ini):h.index(fim)])
sobra = re.findall(r"\$\('(data|hora|local|genero|topo|nota|aviso|erro|painel|sep)'\)", corpo)
assert not sobra, f'o desenho passou a depender de {sobra}'
irpara = re.search(r'^const irPara=.*$', h, re.M).group(0)
(dst / 'paginas.js').write_text("""// GERADO por ferramentas/atualizar-modelo.py a partir do index.html do modelo. Não editar à mão.
import * as M from './modelo.js'; import {analisar,textoCausa,porqueSigno,tabelaSignos} from './motor.js';
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`), n1=v=>v.toFixed(1).replace('.',','), sin=v=>(v>=0?'+':'−')+n1(Math.abs(v));
const DOMS=M.CAMADAS.flatMap(c=>c.dominios); let F={},E={},X_={},R=null,V={},genero=2,sep='resumo',vista='planetas',qual='amor',mudar=()=>{};
const g_=()=>genero, gen=(f,m,n)=>[f,m,n][g_()];
function escrever(){const T=o=>{const r={...o};for(const k of ['nome','baixo','alto','texto','pergunta'])if(r[k])r[k]=M.forma(r[k],g_());return r},de=l=>Object.fromEntries(l.map(x=>[x.id,T(x)]));F=de(M.FACETAS);E=de(M.ESCOLHAS);X_=de(M.EIXOS)}
const min=s=>s[0].toLowerCase()+s.slice(1), junta=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);
export const SEPS=[{id:'resumo',nome:'Resumo'},...M.SEPARADORES,{id:'temperamento',nome:'Temperamento'},{id:'metodo',nome:'Método e pesos'}], VERSAO=M.VERSAO;
export {analisar};
""" + corpo + irpara + """
/** Desenha um separador em `alvo`. aoMudar(id) é chamado quando uma ligação interna pede outro separador. */
export function desenhar(alvo,resultado,op){R=resultado;V=Object.fromEntries(R.facetas.map(f=>[f.id,f]));genero=op.genero??2;sep=SEPS.some(s=>s.id===op.sep)?op.sep:'resumo';mudar=op.aoMudar;escrever();
 alvo.innerHTML=sep==='resumo'?resumo():sep==='temperamento'?temperamento():sep==='metodo'?metodo():dimensao(SEPS.find(x=>x.id===sep));
 if(sep==='temperamento')roda();if(sep==='metodo')matriz();
 alvo.onclick=e=>{const t=e.target.closest('[data-ir]'),v=e.target.closest('#tabs button');if(t){const a=t.dataset.alvo;mudar(t.dataset.ir);irPara(a)}if(v){vista=v.dataset.v;matriz();$('tabs').querySelector(`[data-v=${vista}]`).focus()}};
 alvo.onchange=e=>{if(e.target.id==='qual'){qual=e.target.value;matriz()}}}
export const avisoSemHora=r=>r.semHora?'Sem hora não há Ascendente nem casas. Cerca de 7 em cada 10 conclusões ficam iguais às que teria com a hora, e quase nenhuma se inverte.'+r.incertos.map(i=>` ${M.PONTOS[i.ponto].nome} mudou de signo nesse dia (${i.signos.map(s=>M.NOME_SIGNO[s]).join(' e ')}): contam os dois.`).join(''):'';
export const nomePonto=id=>M.PONTOS[id].nome;
""")
print('versão', re.search(r"VERSAO = '([^']+)'", (dst / 'modelo.js').read_text()).group(1), sorted(feitos))
