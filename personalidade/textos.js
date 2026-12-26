// O que os textos clássicos dizem de cada planeta, ligado às características. Só dados.
//
// P: Ptolomeu, Tetrabiblos III.13 (qualidade da alma).  L: William Lilly, 1647, na edição de Zadkiel.
// SEMPRE   o que o planeta traz, bem ou mal colocado. Junta-se à `natureza` da característica: se lá não estava, entra com 1.
// COLOCADO o que muda entre o planeta bem colocado (domicílio ou exaltação) e mal colocado (exílio ou queda).
//          Os dois textos separam sempre estas duas listas. + quer dizer mais quando está bem colocado.
// MODOS    os três tipos de signo em Ptolomeu.
// Cada linha: 'característica sinal fonte palavras'. A ligação entre a palavra e a característica é leitura deste modelo.

const lista=t=>t.trim().split('\n').map(l=>{const [,id,s,fonte,palavras]=l.trim().match(/^(\S+) ([+-]) ([PL]+) (.+)$/);return {id,s:s==='+'?1:-1,fonte,palavras}});

/** Capítulo de Lilly sobre cada planeta. */
export const LILLY=Object.fromEntries(['sat','jup','mar','sol','ven','mer','lua'].map((p,i)=>[p,`https://sacred-texts.com/astro/aia/aia${String(8+i).padStart(2,'0')}.htm`]));

export const SEMPRE={
 sol:lista(`dever + L cumpre o que promete
  ambicao + L ambição de honra
  assertividade + L presença de comando
  sinceridade + L honesto e sincero
  altruismo + L generoso e humano
  segredos + L discreto, de confiança
  desejos.reconhecimento + L ambição de honra
  valores.sucesso + L ambição de honra
  gatilhos.promessa + L cumpre o que promete`),
 lua:lista(`compaixao + L terna e branda
  cooperacao + L ama a paz
  timidez + L tímida, assusta-se depressa
  aventura + L gosta de novidade
  mudar + L muda muitas vezes de casa
  vulnerabilidade + L assusta-se depressa
  desejos.mudanca + L gosta de novidade
  reacao.cede + L ama a paz`),
 mer:lista(`intelecto + PL sábio, engenhoso, aprende depressa
  ponderacao + P pensativo, prudente
  reacao.negoceia + L bom a debater
  acalmar.conversar + L gosta de falar
  pazes.explica + L bom a argumentar
  aventura + L gosta de viajar
  imaginacao + PL inventivo, imaginação inquieta`),
 ven:lista(`cooperacao + L quieta, sem brigas
  alegria + PL alegre
  cordialidade + PL afetuosa, agradável
  arte + PL artística, gosta de música
  confianca + L acredita com facilidade
  ordem + PL asseada
  atividade - L pouco dada ao trabalho duro
  ciume + L ciumenta sem motivo
  desejos.diversao + PL gosta de festas
  reacao.cede + L quieta, sem brigas
  pazes.gesto + P afetuosa`),
 mar:lista(`assertividade + PL comanda, não se submete
  competencia + L confiante, sem medo
  ambicao + P enérgico, líder
  modestia - L gaba-se dos seus feitos
  cooperacao - L contencioso
  zanga + PL feroz, briguento
  primeiro_passo + L audaz
  emocoes_fortes + L sem medo
  reacao.ataca + PL briguento
  gatilhos.injustica + L contencioso, não se submete
  reacao.cede - L não se submete
  desejos.autonomia + L não se submete
  gatilhos.desrespeito + L não aceita que o ponham em causa`),
 jup:lista(`altruismo + PL magnânimo, generoso, caridoso
  justica + PL justo nos negócios
  compaixao + P compassivo
  cordialidade + PL afetuoso, conversa agradável
  assertividade + P com jeito para liderar
  ambicao + L ambição de fins honrosos
  espiritual + PL religioso
  tradicao_familia + L respeita os mais velhos, amigo da família
  gatilhos.injustica + PL justo
  reacao.negoceia + L justo nos negócios, conversa agradável
  pazes.desculpa + L modesto, agradecido
  desejos.ajuda + PL caridoso
  valores.cuidado + PL justo e caridoso
  esperanca + PL generoso, de boa-fé`),
 sat:lista(`dever + PL austero, laborioso
  autodisciplina + PL trabalhador, de um só propósito
  paciencia + L paciente no trabalho
  expressao - L poupado nas palavras
  segredos + L reservado
  ciume + PL ciumento
  poupar + PL agarrado ao que tem
  reacao.cala + L poupado nas palavras
  pazes.espera + L teimoso
  valores.seguranca + P agarrado ao que tem
  desejos.seguranca + L estuda como guardar bens`),
};

export const COLOCADO={
 sol:lista(`dever + L pontual nas promessas, em vez de mandrião
  modestia + L humano, em vez de arrogante
  orgulho - L afável, em vez de soberbo
  ponderacao + L prudente, em vez de pouco juízo
  poupar + L gasta com medida, em vez de esbanjar
  justica + P empurra para a justiça e a honra`),
 lua:lista(`ponderacao + L composta, em vez de sem previsão
  atividade + L ativa, em vez de mandriona
  vulnerabilidade - L calma, em vez de sem ânimo
  autodisciplina + L aplicada, em vez de avessa ao trabalho
  tristeza - L serena, em vez de descontente com tudo
  ansiedade_vinculo - L serena, em vez de descontente com tudo`),
 mer:lista(`intelecto + PL sábio, em vez de superficial
  sinceridade + PL reto, em vez de mentiroso
  falar_dos_outros - L discreto, em vez de mexeriqueiro
  segredos + L guarda, em vez de contar
  ponderacao + P pensa, em vez de ser impetuoso
  dever + P prudente, em vez de esquecido
  mudar - P firme, em vez de volúvel
  justica + P correto, em vez de injusto`),
 ven:lista(`exclusividade + L fiel, em vez de infiel
  compromisso + L de confiança, em vez de instável
  excesso - PL com medida, em vez de extravagante
  ordem + PL asseada, em vez de descuidada
  cooperacao + L sem brigas
  timidez - P à vontade, em vez de tímida
  cordialidade + P encantadora, em vez de crítica
  dever + L cuida do nome, em vez de não se importar`),
 mar:lista(`ponderacao + L prudente no que é seu, em vez de precipitado
  sinceridade + PL direto, em vez de traiçoeiro
  compaixao + PL nobre, em vez de cruel
  competencia + PL firme, em vez de desvairado
  autodisciplina + P disciplinado, em vez de esbanjador
  zanga - PL sabe usar a força, em vez de violento
  justica + L leal, em vez de ladrão`),
 jup:lista(`modestia + PL modesto, em vez de vaidoso
  ponderacao + L sensato, em vez de descuidado
  excesso - PL generoso, em vez de esbanjador
  justica + L justo
  intelecto + PL sábio, em vez de lento
  manter_amigos + L grato, em vez de esquecer os amigos
  pazes.desculpa + L modesto e grato, em vez de vaidoso
  dever + L fiel, em vez de descuidado`),
 sat:lista(`paciencia + L paciente, em vez de queixoso
  dever + PL sério, em vez de preguiçoso
  confianca + L prudente, em vez de desconfiado
  ciume - L contido, em vez de ciumento e invejoso
  timidez - PL firme, em vez de tímido
  tristeza - PL grave, em vez de sombrio
  gregariedade + P austero, em vez de solitário
  acalmar.sos - P austero, em vez de solitário
  sinceridade + L reservado, em vez de fingido
  competencia + P forte de espírito, em vez de cobarde
  perdoar + PL severo, em vez de malicioso
  ansiedade_vinculo - L seguro, em vez de desconfiado
  evitamento - PL firme, em vez de desconfiado e tímido`),
};

export const MODO=[ // cardinal, fixo, mutável
 lista(`ambicao + P procura glória
  lugar_trabalho + P ativo na vida pública
  intelecto + P curioso, inventivo`),
 lista(`justica + P justo
  autodisciplina + P persistente, trabalhador
  paciencia + P paciente
  dever + P firme
  perdoar - P guarda rancor
  cooperacao - P contencioso
  ambicao + P ambicioso
  mudar - P inflexível`),
 lista(`mudar + P muda com facilidade
  dever - P leve, instável
  autodisciplina - P pouco dado ao esforço
  apaixonar + P amoroso
  compromisso - P volúvel
  arte + P gosta de música`),
];
/** Junta os textos aos pesos. Onde texto e peso se contrariam, manda o texto e o peso passa para o lado dele. */
export function aplicarTextos(facetas,sinais,registo=[]){
 const f=Object.fromEntries(facetas.map(x=>[x.id,x])); for(const x of facetas)x.textos=[];
 const ver=(id,onde)=>{if(!f[id])throw Error(`textos: não existe ${id} (${onde})`);return f[id]};
 for(const [p,l] of Object.entries(SEMPRE))for(const t of l){const x=ver(t.id,p),v=x.natureza[p]||0,caso=!v?'novo':v*t.s>0?'confirma':'contraria';
  if(caso!=='confirma')x.natureza[p]=t.s;x.textos.push({planeta:p,...t});registo.push({tipo:'planeta',onde:p,id:t.id,caso,antes:v})}
 for(const [p,l] of Object.entries(COLOCADO))for(const t of l){const x=ver(t.id,p),k='dig.'+p,v=x.sinais[k]||0,caso=!v?'novo':v*t.s>0?'confirma':'contraria';
  if(caso!=='confirma')x.sinais[k]=t.s;x.textos.push({planeta:p,colocado:true,...t});registo.push({tipo:'dignidade',onde:p,id:t.id,caso,antes:v})}
 MODO.forEach((l,i)=>{for(const t of l){const x=ver(t.id,'modo'+i),v=x.modo[i]||0,caso=!v?'novo':v*t.s>0?'confirma':'contraria';
  if(caso!=='confirma')x.modo[i]=t.s;x.textos.push({modo:i,...t});registo.push({tipo:'modo',onde:i,id:t.id,caso,antes:v})}});
 return registo;
}
