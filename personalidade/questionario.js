// Questionário curto: a pessoa responde antes de ver o mapa, e compara-se.
//
// Cada pergunta corresponde a uma conclusão do modelo. A pontuação só vale por comparação: as mesmas
// respostas são postas ao lado de mapas ao acaso (referencia.mjs), e vê-se se o mapa da pessoa acerta mais.
// Isso desconta as respostas que quase toda a gente dá.
//
// eixo   : duas frases opostas, resposta de -2 (primeira) a 2 (segunda). `alvo` é um eixo ou uma escala.
// escolha: uma ou duas opções de uma escolha do modelo, com as mesmas opções escritas na segunda pessoa.

const eixo=(alvo,seccao,baixo,alto,pergunta='')=>({id:alvo,tipo:'eixo',seccao,baixo,alto,pergunta});
const escolha=(alvo,seccao,pergunta,opcoes)=>({id:alvo,tipo:'escolha',seccao,pergunta,opcoes:Object.entries(opcoes).map(([id,[nome,texto]])=>({id:`${alvo}.${id}`,nome,texto}))});
const EU='Como és', ATRAI='O que te atrai', AMOR='No amor';

export const PERGUNTAS=[
 eixo('sociabilidade',EU,'Prefiro estar só ou com poucas pessoas','Procuro gente e contacto'),
 eixo('disciplina',EU,'Improviso e vou adiando','Cumpro, organizo e trabalho muito'),
 eixo('abertura_outros',EU,'Protejo-me e demoro a confiar','Confio, abro-me e perdoo'),
 eixo('impulso',EU,'Prefiro o seguro e vou devagar','Arrisco, experimento e apaixono-me depressa'),
 eixo('inquietacao',EU,'Tenho uma calma de fundo','Preocupo-me e magoo-me com facilidade'),
 eixo('afirmacao',EU,'Deixo passar e não me imponho','Lidero e defendo a minha posição'),
 eixo('discricao',EU,'Conto, comento, falo muito','Ouço, observo e guardo segredo'),
 eixo('curiosidade',EU,'Prefiro o que já conheço','Procuro ideias, mundo e mudança'),
 eixo('cuidado',EU,'Penso primeiro em mim','Comovo-me e ajudo os outros'),
 eixo('constancia',EU,'Sigo em frente com facilidade','Fico, prometo e honro o que vem de trás'),
 eixo('entrega',EU,'No amor, guardo a minha autonomia','No amor, quero viver tudo a dois e sinto muito a falta'),
 eixo('intensidade',EU,'O meu desejo e a minha zanga são serenos','O meu desejo, o meu ciúme e a minha zanga são fortes'),
 eixo('rosto_estrutura',ATRAI,'Traços suaves e arredondados','Traços marcados, maxilar e maçãs do rosto','Num rosto, atrai-te mais:'),
 eixo('rosto_expressao',ATRAI,'Expressão doce e aberta','Expressão intensa, difícil de ler','Num rosto, atrai-te mais:'),
 eixo('corpo_volume',ATRAI,'Corpo esguio','Corpo cheio, com curvas ou volume','Num corpo, atrai-te mais:'),
 eixo('corpo_musculo',ATRAI,'Corpo macio','Corpo firme, atlético','Num corpo, atrai-te mais:'),
 escolha('olhar_primeiro',ATRAI,'No que reparas primeiro num rosto?',{olhos:['Olhos','O olhar decide quase tudo.'],sorriso:['Sorriso','Um riso aberto desarma-te.'],boca:['Boca','Os lábios e a maneira de falar.'],ossatura:['Maxilar e maçãs do rosto','A estrutura, vista de perfil.'],pele:['Pele e pormenores','Pele, sinais, sobrancelhas.'],cabelo:['Cabelo','O que faz à volta do rosto.']}),
 escolha('emocional',ATRAI,'O que te atrai emocionalmente?',{calma:['Uma calma que acalma','Alguém ao pé de quem o corpo descansa.'],fragilidade:['Fragilidade mostrada','Alguém forte que te confia uma ferida.'],desafio:['Um desafio','Alguém que não se rende logo.'],admiracao:['Receber admiração','Sentir que a pessoa brilha quando chegas.'],mente:['Uma mente que surpreende','Uma ideia inesperada.'],intensidade:['Intensidade','Conversas às três da manhã, nada pela metade.'],constancia:['Constância','Alguém que aparece sempre, sem jogos.'],liberdade:['Leveza','Alguém que está ali porque quer e não cobra.']}),
 escolha('necessidades',AMOR,'O que mais precisas numa relação?',{seguranca:['Segurança','Saber que a outra pessoa fica.'],ternura:['Ternura','Colo e carinho, sem ter de pedir.'],especial:['Sentir que sou especial','Elogios, gestos visíveis, prioridade.'],conversa:['Conversa','Falar de tudo e rir da mesma coisa.'],espaco:['Espaço','Vida própria, sem dar explicações.'],profundidade:['Entrega total','Verdade sem filtros.'],aventura:['Aventura','Planos novos, riso, movimento.'],equipa:['Ser equipa','Dividir, construir, resolver.'],magia:['Romance','Um amor com magia.']}),
 escolha('parceiro',AMOR,'O que procuras numa pessoa?',{bondade:['Bondade','Trata bem toda a gente.'],confianca:['Confiança em si','Sabe o que quer.'],inteligencia:['Inteligência','Faz-te pensar.'],alegria:['Sentido de humor','Ri depressa e torna os dias melhores.'],maturidade:['Maturidade','Vida orientada e palavra firme.'],encanto:['Beleza e encanto','Bom gosto e boas maneiras.'],misterio:['Mistério','Não se mostra de uma vez.'],diferenca:['Originalidade','Ideias e vida próprias.'],ambicao:['Ambição','Trabalha para chegar longe.'],sensibilidade:['Sensibilidade','Repara no que não se diz.']}),
 escolha('tensao_amorosa',AMOR,'O que faz crescer a tensão amorosa?',{espera:['A demora','Avançar devagar, sem nada garantido.'],silencio:['O que fica por dizer','Olhares longos e silêncios.'],provocacao:['A provocação','Picardias e respostas rápidas.'],proibido:['O difícil de ter','Alguém que não se deixa apanhar.'],ternura:['A ternura inesperada','Um cuidado que não pediste.'],sonho:['O que imaginas','A história que já existe na tua cabeça.'],disputa:['A disputa','Ter de conquistar.']}),
 escolha('tensao_sexual',AMOR,'E a tensão sexual?',{olhar:['Um olhar que não desvia','Sem uma palavra.'],quase:['O quase toque','Perto demais, sem ninguém se mexer.'],duelo:['O confronto','Duas vontades fortes que não cedem.'],segredo:['O segredo','Saber o que mais ninguém na sala sabe.'],surpresa:['O inesperado','Quando acontece sem estar previsto.'],seducao:['A sedução com estilo','Um ambiente, um elogio bem dito.'],confianca:['Baixar a guarda','O momento em que alguém deixa cair a defesa.']}),
 escolha('desinteresse',AMOR,'O que te faz perder o interesse?',{frieza:['Frieza','Pouco carinho, respostas secas.'],controlo:['Controlo','Cobranças e perguntas a mais.'],rotina:['Rotina','Os mesmos planos, as mesmas conversas.'],inconstancia:['Inconstância','Hoje sim, amanhã não.'],vazio:['Superficialidade','Conversas sem fundo.'],desleixo:['Desleixo','Falta de cuidado consigo ou com a casa.'],indiferenca:['Falta de atenção','Ficar em segundo.'],grosseria:['Grosseria','Gritos e falta de maneiras.']}),
 escolha('medo_amor',AMOR,'Qual é o teu maior medo no amor?',{abandono:['Perder a pessoa','Que vá embora.'],traicao:['Uma traição','Descobrir uma mentira.'],prisao:['Perder a liberdade','Ficar sem espaço para ti.'],falha:['Não ser suficiente','Que vejam os teus defeitos e desistam.'],invisivel:['Deixar de ser especial','Passar a fazer parte da mobília.'],exposicao:['A exposição','Abrires-te e usarem isso contra ti.'],fusao:['Perder-me na outra pessoa','Não saber onde acabas tu.']}),
];

const LADO={baixo:0,meio:1,alto:2};
/** O que um mapa diz a cada pergunta: o lado (0, 1, 2) ou o lugar de cada opção (0 é a primeira). */
export function perfil(r){
 const v=Object.fromEntries([...r.eixos,...r.facetas].map(f=>[f.id,LADO[f.conclusao.lado]])),e=Object.fromEntries(r.escolhas.map(x=>[x.id,x.opcoes.map(o=>o.id)]));
 return PERGUNTAS.map(p=>p.tipo==='eixo'?v[p.id]:p.opcoes.map(o=>e[p.id].indexOf(o.id)));
}
export const escrever=p=>p.flat().join('');
export const lerPerfil=s=>{let i=0;return PERGUNTAS.map(p=>p.tipo==='eixo'?+s[i++]:p.opcoes.map(()=>+s[i++]))};

/** 1 bate certo, 0,5 fica perto, 0 não bate certo. Com duas opções escolhidas, faz a média. */
export function pontos(p,resposta,dito){
 if(p.tipo==='eixo')return 1-Math.abs(Math.sign(resposta)+1-dito)/2;
 const um=id=>{const l=dito[p.opcoes.findIndex(o=>o.id===id)];return l<2?1:l<p.opcoes.length/2?.5:0};
 return resposta.reduce((s,id)=>s+um(id),0)/resposta.length;
}
const total=(respostas,q)=>PERGUNTAS.reduce((s,p,i)=>s+pontos(p,respostas[p.id],q[i]),0);

/**
 * Compara as respostas com o mapa e com mapas ao acaso.
 * `acima` é a percentagem de mapas ao acaso que acertam menos (os empates contam metade).
 */
export function comparar(respostas,meu,acaso){
 const t=total(respostas,meu),ts=acaso.map(s=>total(respostas,lerPerfil(s)));
 const menos=ts.filter(x=>x<t).length,iguais=ts.filter(x=>x===t).length;
 return {total:t,maximo:PERGUNTAS.length,media:ts.reduce((a,b)=>a+b,0)/ts.length,acima:100*(menos+iguais/2)/ts.length,acaso:ts,
  itens:PERGUNTAS.map((p,i)=>({p,resposta:respostas[p.id],dito:meu[i],pontos:pontos(p,respostas[p.id],meu[i])}))};
}
export const completa=r=>PERGUNTAS.every(p=>p.tipo==='eixo'?Number.isInteger(r[p.id]):r[p.id]?.length>0);
