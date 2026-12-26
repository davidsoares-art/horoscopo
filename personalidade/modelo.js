// Planetas, signos, aspetos e temperamento: só dados. As outras dimensões estão em dimensoes.mjs e o cálculo em motor.mjs.
// Depois de mudar pesos corre-se testes/calibrar.mjs. O motor não muda.
//
// Cada faceta tem cinco linhas de pesos:
//   pontos   que planetas falam deste tema (0 a 3). O signo de cada um é que diz para que lado.
//   elem     fogo, terra, ar, água (-2 a 2)        modo  cardinal, fixo, mutável (-2 a 2, vale metade)
//   signos   ajuste próprio de um signo
//   natureza para onde puxa um planeta quando está em aspeto com um planeta pessoal ou junto a um ângulo
//   casas    para onde puxa ter planetas nessa casa
// A isto juntam-se, de nuances.mjs, o tom (o que muda entre aspetos fáceis e difíceis) e os sinais (dignidades, retrógrados, fase da Lua...).
// Os pesos são uma proposta feita a partir da tradição astrológica ocidental. Não foram validados.

import {ESCALAS,ESCOLHAS} from './dimensoes.js';
import {TOM,PONTOS_EXTRA,SINAIS} from './nuances.js';
import {aplicarTextos} from './textos.js';
export {LILLY} from './textos.js';
export {ESCALAS,ESCOLHAS,SEPARADORES,FONTES,REGRAS,LIMITE,EIXOS,OPOSTAS,TENSOES} from './dimensoes.js';

export const VERSAO = '3.2';

export const SIGNOS = ['carneiro','touro','gemeos','caranguejo','leao','virgem','balanca','escorpiao','sagitario','capricornio','aquario','peixes'];
export const NOME_SIGNO = {carneiro:'Carneiro',touro:'Touro',gemeos:'Gémeos',caranguejo:'Caranguejo',leao:'Leão',virgem:'Virgem',balanca:'Balança',escorpiao:'Escorpião',sagitario:'Sagitário',capricornio:'Capricórnio',aquario:'Aquário',peixes:'Peixes'};
// Regentes tradicionais, de Carneiro a Peixes.
export const REGENTES = ['mar','ven','mer','lua','sol','mer','ven','mar','jup','sat','sat','jup'];
export const ELEMENTOS = ['fogo','terra','ar','água'];
export const MODOS = ['cardinal','fixo','mutável'];

// pessoal: o signo conta e recebe aspetos. exterior: só conta em aspeto, porque fica anos no mesmo signo.
export const PONTOS = {
  sol:{nome:'Sol',vel:.986,peso:1,pessoal:true}, lua:{nome:'Lua',vel:13.18,peso:1,pessoal:true},
  mer:{nome:'Mercúrio',vel:1.2,peso:.7,pessoal:true}, ven:{nome:'Vénus',vel:1.1,peso:.7,pessoal:true},
  mar:{nome:'Marte',vel:.6,peso:.7,pessoal:true}, jup:{nome:'Júpiter',vel:.08,peso:.5},
  sat:{nome:'Saturno',vel:.03,peso:.5}, ura:{nome:'Úrano',vel:.01,peso:.3,exterior:true},
  nep:{nome:'Neptuno',vel:.006,peso:.3,exterior:true}, plu:{nome:'Plutão',vel:.004,peso:.3,exterior:true},
  asc:{nome:'Ascendente',angulo:true}, mc:{nome:'Meio do Céu',angulo:true},
  // Contam por aspeto com um planeta pessoal e pela casa, com orbe mais curta. O peso deles está em nuances.mjs.
  qui:{nome:'Quíron',vel:.05,peso:.3,exterior:true,orbe:4}, lil:{nome:'Lilith',vel:.111,peso:.2,exterior:true,orbe:4,soConjuncao:true},
  nn:{nome:'Nodo Norte',vel:-.053,peso:.3,orbe:5,soConjuncao:true}, sn:{nome:'Nodo Sul',vel:-.053,peso:.3,orbe:5,soConjuncao:true,derivado:true},
  for:{nome:'Roda da Fortuna',peso:.3,orbe:4,soConjuncao:true,derivado:true},
  // Tirados do Ascendente: o signo de cada casa e o signo onde está o planeta que a rege.
  ...Object.fromEntries([2,3,4,5,6,8,10,11].map(n=>['c'+n,{nome:`Casa ${n}`,angulo:true,casa:n}])), dsc:{nome:'Casa 7',angulo:true,casa:7},
  ...Object.fromEntries([2,3,4,5,6,7,8,10,11].map(n=>['r'+n,{nome:`Regente da casa ${n}`,angulo:true,regente:n}])),
};
for (const id of ['sol','lua','mer','ven','mar','jup','sat','ura','nep','plu']) PONTOS[id].planeta=true;

// Dignidades tradicionais. Os números são signos, de 0 (Carneiro) a 11 (Peixes).
export const DOMICILIO = {sol:[4],lua:[3],mer:[2,5],ven:[1,6],mar:[0,7],jup:[8,11],sat:[9,10]};
export const EXALTACAO = {sol:0,lua:1,mer:5,ven:11,mar:9,jup:3,sat:6};

// Tolerâncias do documento "Modelo de personalidade e predisposição", separador Mapa astral.
// Forças da tabela tradicional: conjunção 5, trígono e oposição 4, sextil e quadratura 3 (fonte `forcas`).
export const ASPETOS = [
  {id:'conjuncao',nome:'conjunção',ang:0,orbe:8,forca:1,tom:0},
  {id:'sextil',nome:'sextil',ang:60,orbe:4,forca:.6,tom:1},
  {id:'quadratura',nome:'quadratura',ang:90,orbe:6,forca:.6,tom:-1},
  {id:'trigono',nome:'trígono',ang:120,orbe:6,forca:.8,tom:1},
  {id:'oposicao',nome:'oposição',ang:180,orbe:8,forca:.8,tom:-1},
];

// Quanto se ouve cada planeta: pontos da tabela tradicional por casa, mais retrógrado e combusto (fonte `forcas`).
export const FORCA_CASA = [0,5,3,1,4,3,-2,4,-2,2,5,4,-5], FORCA_RETROGRADO = -5, FORCA_COMBUSTO = -5, ORBE_COMBUSTO = 8;
// Colado ao centro do Sol (17 minutos de grau) fica reforçado. Entre 8° e 17° fica sob os raios.
export const FORCA_CAZIMI = 5, ORBE_CAZIMI = 17/60, FORCA_RAIOS = -4, ORBE_RAIOS = 17;
/** Passa os pontos a um multiplicador do peso do planeta, entre 0,5 e 1,3. */
export const forcaDe = pontos => Math.min(1.3,Math.max(.5,1+.06*pontos));

export const CAMADAS = [
  {id:'temperamento',nome:'Temperamento',dominios:[
    {id:'extroversao',nome:'Extroversão',baixo:'Evita grupos, fala pouco, cansa-se com gente',alto:'Procura pessoas, fala muito, anima os outros'},
    {id:'amabilidade',nome:'Amabilidade',baixo:'Critica, compete, tem pouca paciência',alto:'Tem paciência, ajuda sem pedir nada, perdoa depressa'},
    {id:'conscienciosidade',nome:'Conscienciosidade',baixo:'Improvisa, adia, esquece compromissos',alto:'Planeia, cumpre prazos, repara nos detalhes'},
    {id:'instabilidade',nome:'Instabilidade emocional',baixo:'Mantém a calma sob pressão, recupera depressa',alto:'Preocupa-se muito, o humor muda com facilidade'},
    {id:'abertura',nome:'Abertura à experiência',baixo:'Prefere o conhecido e o prático',alto:'Procura ideias, arte e experiências novas'},
    {id:'honestidade',nome:'Honestidade-humildade',baixo:'Usa os outros, gaba-se, contorna regras',alto:'Diz a verdade mesmo quando perde com isso, não se gaba'},
  ]},
];

const f = (dominio,id,nome,baixo,alto,pontos,elem,modo,signos,natureza,casas) =>
  ({dominio,id,nome,baixo,alto,pontos,elem,modo,signos,natureza,casas});
const E='extroversao',A='amabilidade',C='conscienciosidade',N='instabilidade',O='abertura',H='honestidade';

export const TEMPERAMENTO = [
  f(E,'cordialidade','Cordialidade','Demora a aproximar-se','Faz amigos com facilidade',{ven:3,lua:2,asc:2,jup:1},[1,-1,1,0],[0,-1,1],{leao:1,balanca:1,escorpiao:-1,capricornio:-1,aquario:-1},{ven:2,jup:1,sat:-2,plu:-1},{7:1,11:1,12:-1}),
  f(E,'gregariedade','Gosto por grupos','Prefere estar só ou com poucos','Gosta de ter muita gente à volta',{asc:2,sol:2,ven:2,mer:1,jup:1},[1,-1,2,-1],[0,-1,1],{gemeos:1,balanca:1,leao:1,escorpiao:-1},{jup:1,ven:1,sat:-2},{11:2,7:1,5:1,12:-2,4:-1}),
  f(E,'assertividade','Assertividade','Deixa os outros conduzir','Toma a palavra e a liderança',{mar:3,sol:3,asc:2,sat:1},[2,0,0,-1],[2,1,-1],{carneiro:1,leao:1,capricornio:1,escorpiao:1,balanca:-1,peixes:-1},{mar:2,plu:1,sol:1,nep:-2},{1:2,10:2,12:-1}),
  f(E,'atividade','Nível de atividade','Ritmo calmo','Sempre em movimento',{mar:3,asc:2,sol:1,mer:1},[2,-1,1,-1],[1,-1,1],{virgem:1,capricornio:1,touro:-1},{mar:2,ura:1,nep:-1,sat:-1},{1:1,3:1,6:1}),
  f(E,'emocoes_fortes','Procura de emoções fortes','Evita riscos e agitação','Procura adrenalina e novidade',{mar:2,jup:2,sol:1,ven:1},[2,-1,1,-1],[0,-1,1],{carneiro:1,sagitario:1,escorpiao:1},{ura:2,mar:1,jup:1,sat:-2},{5:1,8:1,9:1}),
  f(E,'alegria','Alegria','Contém o entusiasmo','Entusiasma-se e ri com facilidade',{jup:3,lua:2,ven:2,sol:1},[2,-1,1,-1],[0,-1,1],{leao:1,sagitario:1,capricornio:-1,escorpiao:-1},{jup:2,ven:1,sat:-2,plu:-1},{5:2,8:-1,12:-1}),

  f(A,'confianca','Confiança nos outros','Desconfia das intenções','Parte do princípio de que há boa-fé',{lua:2,ven:2,jup:2,mer:1},[1,-1,0,0],[0,-1,1],{peixes:1,sagitario:1,balanca:1,virgem:-1,capricornio:-1,escorpiao:-2},{jup:2,ven:1,plu:-2,sat:-1},{7:1,8:-1}),
  f(A,'altruismo','Altruísmo','Põe primeiro o que é seu','Gosta de ajudar, mesmo com custo',{lua:2,ven:2,sol:1,jup:1},[0,0,0,2],[0,-1,1],{peixes:1,caranguejo:1,virgem:1,leao:1,carneiro:-1,escorpiao:-1},{nep:1,ven:1,jup:1,mar:-1},{6:1,11:1,12:1,1:-1}),
  f(A,'cooperacao','Cooperação','Enfrenta e compete','Evita o confronto e procura acordo',{mar:3,ven:2,lua:1},[-1,0,1,1],[-1,-1,1],{balanca:2,peixes:1,carneiro:-1,escorpiao:-1},{ven:2,nep:1,mar:-2,ura:-1,plu:-1},{7:2,1:-1}),
  f(A,'compaixao','Compaixão','Mantém a cabeça fria perante o sofrimento alheio','Comove-se com o que os outros sentem',{lua:3,ven:2},[-1,-1,0,2],[0,0,1],{peixes:1,caranguejo:1,balanca:1,capricornio:-1},{nep:2,ven:1,sat:-1,ura:-1},{4:1,12:1}),
  f(A,'paciencia','Paciência','Perde a calma depressa','Tolera e espera sem se irritar',{mar:3,lua:2,sat:1},[-2,2,0,0],[-1,1,0],{touro:1,capricornio:1,peixes:1,carneiro:-1,gemeos:-1,escorpiao:-1},{ven:1,sat:1,mar:-2,ura:-1},{1:-1}),

  f(C,'competencia','Sentido de competência','Duvida das suas capacidades','Sente que dá conta do recado',{sol:3,sat:2,mar:2,mc:1},[1,1,0,-1],[1,1,-1],{capricornio:1,leao:1,peixes:-1},{sol:1,jup:1,nep:-2},{10:1,1:1,12:-1}),
  f(C,'ordem','Ordem','Vive bem com a desarrumação','Precisa de método e arrumação',{mer:3,sat:2,lua:1,asc:1},[0,1,0,-1],[0,1,-1],{virgem:3,peixes:-1,sagitario:-1},{sat:2,nep:-2,ura:-1},{6:2,12:-1}),
  f(C,'dever','Sentido do dever','Flexível com regras e promessas','Cumpre o que promete, custe o que custar',{sat:3,sol:2,lua:1},[0,1,0,0],[0,1,-1],{virgem:2,capricornio:1,caranguejo:1,gemeos:-1,sagitario:-1},{sat:2,nep:-1,ura:-2},{6:1,10:1,5:-1}),
  f(C,'ambicao','Ambição','Contenta-se com o suficiente','Trabalha muito para chegar longe',{sol:3,mar:3,sat:2,mc:2},[1,1,0,-1],[2,0,-1],{capricornio:1,leao:1,escorpiao:2,balanca:-1},{sat:1,plu:1,mar:1,sol:1,nep:-1},{10:2,2:1,4:-1,12:-1}),
  f(C,'autodisciplina','Autodisciplina','Adia e distrai-se','Começa e acaba, mesmo sem vontade',{sat:3,mar:2,sol:1},[-1,2,0,0],[0,1,-1],{capricornio:1,virgem:1,escorpiao:1},{sat:2,nep:-2,ura:-1,jup:-1},{6:1,10:1,5:-1}),
  f(C,'ponderacao','Ponderação','Decide no momento','Pensa antes de agir',{mer:3,mar:2,sat:2},[-1,1,0,0],[0,1,0],{balanca:1,virgem:1,capricornio:1,escorpiao:1,carneiro:-1,gemeos:-1,sagitario:-1},{sat:2,mar:-2,ura:-1,jup:-1},{1:-1}),

  f(N,'ansiedade','Ansiedade','Raramente se preocupa','Antecipa o que pode correr mal',{lua:3,mer:2,sat:2},[-1,0,0,1],[0,-1,1],{virgem:2,gemeos:1,sagitario:-1,touro:-1,leao:-1},{sat:1,nep:1,ura:1,plu:1,jup:-1},{6:1,8:1,12:1}),
  f(N,'tristeza','Tendência para a tristeza','Recupera o ânimo depressa','Conhece bem o desânimo',{lua:3,sat:2,sol:1},[-2,1,-1,1],[0,1,0],{capricornio:1,escorpiao:1,peixes:1},{sat:2,nep:1,plu:1,jup:-2,ven:-1},{8:1,12:1,5:-1}),
  f(N,'timidez','Timidez','À vontade com estranhos','Receia o olhar dos outros',{asc:3,lua:2,mer:1,ven:1,sat:1},[-2,1,-1,1],[0,0,0],{virgem:1,capricornio:1,peixes:1,caranguejo:1,leao:-1},{sat:2,nep:1,jup:-1,mar:-1},{12:1,1:-1,11:-1}),
  f(N,'excesso','Dificuldade em resistir','Resiste bem às tentações','Cede ao desejo do momento',{mar:2,ven:2,lua:2,jup:2},[2,-1,0,1],[0,-1,1],{touro:2,sagitario:1,leao:1,virgem:-2,capricornio:-1},{jup:1,nep:1,mar:1,plu:1,sat:-2},{5:1,8:1,6:-1}),
  f(N,'vulnerabilidade','Vulnerabilidade ao stress','Mantém a cabeça fria','Bloqueia sob pressão',{lua:3,asc:1,sol:1},[-1,-1,0,1],[0,-1,1],{peixes:1,caranguejo:1,capricornio:-1,escorpiao:-1},{nep:2,sat:1,mar:-1,jup:-1},{4:1,12:1}),

  f(O,'imaginacao','Imaginação','Pés na terra','Vive muito no mundo das ideias e dos sonhos',{lua:2,mer:2,ven:1,sol:1},[0,-1,1,1],[0,0,1],{peixes:2,aquario:1},{nep:2,ura:1,sat:-1},{5:1,12:1}),
  f(O,'arte','Sensibilidade à arte','A arte diz-lhe pouco','A beleza mexe consigo',{ven:3,lua:2},[0,0,1,1],[0,0,0],{balanca:2,touro:1,leao:1,peixes:1,capricornio:-1,carneiro:-1},{ven:2,nep:2},{5:2}),
  f(O,'vida_emocional','Vida emocional','Dá pouca atenção ao que sente','Sente com intensidade e repara nisso',{lua:3,ven:2},[1,-1,-1,2],[0,0,0],{leao:1,escorpiao:1,aquario:-1,virgem:-1},{nep:1,plu:1,sat:-2},{4:1,8:1}),
  f(O,'aventura','Gosto pela mudança','Prefere a rotina','Experimenta coisas novas',{jup:2,sol:2,mar:2,asc:1},[2,-1,1,-1],[0,-1,1],{aquario:2,sagitario:1,caranguejo:-1},{ura:2,jup:1,sat:-2},{9:2,3:1,4:-1}),
  f(O,'intelecto','Curiosidade intelectual','Prefere o concreto','Gosta de ideias abstratas e debates',{mer:3,jup:2,sol:1},[0,0,2,-1],[0,0,1],{gemeos:1,aquario:1,sagitario:1,virgem:1,escorpiao:1,touro:-1},{mer:1,ura:1,jup:1},{9:2,3:1}),
  f(O,'valores_abertos','Abertura a outros valores','Apoia-se na tradição','Questiona regras e convenções',{jup:2,sol:2,sat:2,mer:1},[0,0,2,0],[0,-1,1],{aquario:3,sagitario:1,capricornio:-1,caranguejo:-1,touro:-1},{ura:2,jup:1,sat:-2},{9:1,11:1}),

  f(H,'sinceridade','Sinceridade','Diz o que convém','Diz o que pensa, sem manobras',{mer:3,sol:1,ven:1,mar:1},[1,1,0,-1],[0,1,0],{sagitario:1,carneiro:1,escorpiao:-1,gemeos:-1,balanca:-1},{sat:1,sol:1,nep:-2,plu:-1},{1:1,12:-1}),
  f(H,'justica','Sentido de justiça','Contorna regras se lhe der jeito','Recusa vantagens injustas',{sat:2,jup:2,sol:1,ven:1},[0,1,1,0],[0,0,0],{balanca:2,virgem:1,aquario:1,escorpiao:-1},{sat:1,jup:1,plu:-1,nep:-1},{7:1,9:1}),
  f(H,'desapego','Desapego de luxo e estatuto','Gosta de luxo e de estatuto','Liga pouco a dinheiro e aparências',{ven:3,jup:1,sol:1,lua:1},[0,-1,1,0],[0,-1,1],{aquario:2,peixes:1,virgem:1,touro:-1,capricornio:-1,leao:-2},{ura:1,nep:1,ven:-1,jup:-1,plu:-1},{12:1,2:-2}),
  f(H,'modestia','Modéstia','Gosta de se destacar','Não se acha acima dos outros',{sol:3,asc:2,ven:1},[-2,1,0,1],[0,-1,1],{virgem:1,peixes:1,leao:-2,capricornio:-1},{sat:1,nep:1,sol:-2,jup:-1},{6:1,12:1,1:-1,10:-1}),
];

// Tudo o que o motor calcula e calibra: temperamento, escalas e opções das escolhas.
export const FACETAS = [...TEMPERAMENTO, ...ESCALAS, ...ESCOLHAS.flatMap(x=>x.opcoes)];
// Fontes do temperamento, por traço. As facetas vêm dos questionários; o sentido dos pesos, de Ptolomeu e das descrições de planetas em signos e casas.
const CONCEITO = {extroversao:['neo','modelo'],amabilidade:['neo','hexaco'],conscienciosidade:['neo','modelo'],instabilidade:['neo','modelo'],abertura:['neo','modelo'],honestidade:['hexaco','modelo']};
for (const f of TEMPERAMENTO) { f.conceito = CONCEITO[f.dominio]; f.direcao = ['ptolomeualma','lilly','casas']; }

/** Textos com três formas, {feminino|masculino|neutro}. forma: 0, 1 ou 2. */
export const forma = (t,g=2) => t.replace(/\{([^{}|]*)\|([^{}|]*)\|([^{}|]*)\}/g,(_,...x)=>x[g]);

for (const f of FACETAS) {
  f.tensao = TOM[f.id];
  for (const p in PONTOS_EXTRA) if (PONTOS_EXTRA[p][f.id]) f.natureza[p]=PONTOS_EXTRA[p][f.id];
  f.sinais = Object.fromEntries(Object.entries(SINAIS).filter(([,l])=>l[f.id]).map(([k,l])=>[k,l[f.id]]));
}
aplicarTextos(FACETAS,SINAIS);
