// O que se junta aos pesos de base de cada característica. Só dados.
//
// TOM (de -1 a 1): o que muda entre um aspeto difícil (quadratura, oposição) e um fácil (sextil, trígono).
//   Positivo: os difíceis puxam para cima e os fáceis para baixo. Negativo: o contrário. Zero: o tom não conta.
//   Cada característica tem de ter aqui o seu tom, mesmo que seja zero. O teste falha se faltar algum.
// PONTOS_EXTRA: para onde puxam Quíron, Lilith, os nodos e a Roda da Fortuna, em aspeto com um planeta pessoal ou numa casa do tema.
// SINAIS: dignidades, retrógrados, fase da Lua, hemisférios e nascimento de dia ou de noite.

const par = t => { const r={}; for (const x of t.trim().split(/\s+/)) { const i=x.lastIndexOf(':'); r[x.slice(0,i)]=+x.slice(i+1); } return r; };
/** 'escolha' => 'opcao:peso ...' passa a { 'escolha.opcao': peso } */
const ops = o => Object.fromEntries(Object.entries(o).flatMap(([e,t])=>Object.entries(par(t)).map(([k,v])=>[`${e}.${k}`,v])));

export const TOM = {
  ...par(`cordialidade:-.5 gregariedade:-.3 assertividade:.2 atividade:.3 emocoes_fortes:.4 alegria:-.7
  confianca:-.7 altruismo:-.2 cooperacao:-.7 compaixao:-.2 paciencia:-.8
  competencia:-.6 ordem:-.3 dever:-.5 ambicao:0 autodisciplina:-.6 ponderacao:-.6
  ansiedade:1 tristeza:.8 timidez:.5 excesso:.5 vulnerabilidade:.8
  imaginacao:.1 arte:-.2 vida_emocional:.4 aventura:.2 intelecto:-.1 valores_abertos:.3
  sinceridade:-.3 justica:-.4 desapego:-.2 modestia:.1
  idealizar:.2 pensar_em_alguem:.5 apaixonar:.2 primeiro_passo:-.2 assumir:-.5 recuar:.6
  rosto_estrutura:.3 rosto_expressao:.4 rosto_harmonia:-.5 rosto_idade:-.2 rosto_cuidado:-.1 tom_pele:0
  corpo_volume:0 corpo_musculo:.2 corpo_linha:0 corpo_altura:0 corpo_presenca:.2 peso_aparencia:.1 estilo_atrai:.2
  desejo_forca:.4 sexo_afeto:-.2 novidade:.3 conduzir:.4 ritmo:.4 ousadia:.4
  ansiedade_vinculo:1 evitamento:.7 dependencia:.6 fusao:.2 ciume:.9
  preservar:-.3 compromisso:-.4 exclusividade:-.4 esperanca:-.5 desligar:-.4 distancia:-.1
  carencia:.7 validacao:.6 rejeicao:.9 controlo:.4 tristeza_so:.5 desilusao:.8
  zanga:.8 orgulho:.5 perdoar:-.7 esquecer:-.7
  raizes:-.2 tradicao_familia:-.4 educar:.3 circulo:-.3 manter_amigos:-.3
  chefia:.6 lugar_trabalho:.4 poupar:-.1 risco_dinheiro:.4
  escutar:-.2 foco:-.2 pensar:.1 opiniao:.4
  missao:.3 maturidade:.5 espiritual:.1 idade_alma:.3 mudar:-.3
  expressao:.1 energia:.2 imagem:.1 observar:.3 frontalidade:.3 falar_dos_outros:.1 segredos:.1`),
  ...ops({
    falta:'diz:-.6 insiste:.8 fecha:.5 sinais:.3',
    necessidades:'seguranca:.5 ternura:.3 especial:.3 conversa:-.4 espaco:.3 profundidade:.4 aventura:-.2 equipa:-.3 magia:-.2',
    parceiro:'bondade:.2 confianca:0 inteligencia:-.3 alegria:-.4 maturidade:.3 encanto:-.3 misterio:.5 diferenca:.2 ambicao:.2 sensibilidade:-.1',
    emocional:'calma:-.3 fragilidade:.4 desafio:.7 admiracao:0 mente:-.2 intensidade:.7 constancia:-.4 liberdade:-.3',
    desinteresse:'frieza:.2 controlo:.5 rotina:.3 inconstancia:.3 vazio:.1 desleixo:-.2 indiferenca:.3 grosseria:-.2',
    mostrar:'palavras:-.3 toque:-.1 actos:.1 gestos:-.2 cuidado:-.1 lealdade:.3 presenca:-.3',
    olhar_primeiro:'olhos:.3 sorriso:-.3 boca:0 ossatura:.2 pele:0 cabelo:0',
    cabelo_cor:'preto:0 castanho:0 louro:0 ruivo:0', cabelo_tipo:'liso:0 ondulado:0 encaracolado:0 curto:0',
    sentidos:'postura:.1 movimento:.1 maos:0 voz:-.1 cheiro:.2 pele:0 roupa:-.1',
    acende:'ligacao:-.4 sentidos:-.4 palavras:-.2 visual:-.1 poder:.7 novidade:.3 fantasia:0 ser_desejada:.3',
    tensao_amorosa:'espera:.2 silencio:.2 provocacao:0 proibido:.7 ternura:-.5 sonho:-.1 disputa:.5',
    tensao_sexual:'olhar:.2 quase:0 duelo:.7 segredo:.2 surpresa:.2 seducao:-.6 confianca:-.4',
    apaga:'pressa:-.1 previsivel:.2 descuido:0 distancia:.1 critica:.5 vulgaridade:-.2 cobranca:.4',
    medo_amor:'abandono:.5 traicao:.6 prisao:.3 falha:.5 invisivel:.2 exposicao:.4 fusao:.1',
    paz:'casa:-.1 natureza:-.2 ordem:.1 beleza:-.3 solidao:.4 liberdade:.1 amigos:-.3',
    vibrar:'conquista:.4 palco:0 descoberta:-.1 paixao:.4 causa:.2 criar_belo:-.2 construir:-.1',
    acalmar:'sos:.4 conversar:-.4 mexer:.3 contacto:-.2 distrair:0',
    gatilhos:'critica:.4 exclusao:.2 injustica:-.2 controlo:.4 promessa:.2 pressao:.2 desrespeito:.2',
    reacao:'ataca:.8 cala:.3 afasta:.2 cede:-.3 negoceia:-.7 direto:-.5 ironiza:.4',
    pazes:'desculpa:-.4 gesto:-.2 explica:0 nada:-.2 espera:.5',
    papel_familia:'cuida:-.1 pilar:.1 mediador:-.4 rebelde:.8 alegra:-.5 distante:.5',
    amizade:'companhia:-.3 ajuda:-.1 intimidade:.2 lealdade:.3 apreco:.2 apoio:.3',
    lugar_grupo:'organiza:.1 anima:-.3 escuta:-.2 liga:-.4 provoca:.6 observa:.3',
    vocacao:'pratico:.1 investigar:.1 criar:.1 ajudar:-.2 liderar:.1 organizar:-.2',
    motor_trabalho:'autonomia:.4 reconhecimento:.1 equipa:-.5 desafio:.4 estabilidade:-.1 proposito:0',
    dinheiro:'protecao:.4 liberdade:.1 estatuto:.2 prazer:-.3 partilha:-.2',
    comunicar:'expressiva:-.2 precisa:0 combativa:.8 curiosa:0 emotiva:.4 sedutora:-.2',
    aprender:'ler:0 fazer:.1 conversar:-.2 panorama:-.1 passos:0 historias:0',
    valores:'autonomia:.2 sucesso:.2 seguranca:-.1 cuidado:-.2',
    desejos:'proximidade:0 reconhecimento:.2 autonomia:.3 seguranca:.2 ajuda:-.1 diversao:-.4 mudanca:.4',
  }),
};

export const PONTOS_EXTRA = {
  // Quíron: a ferida e o que se aprende a cuidar a partir dela.
  qui:par(`rejeicao:2 vulnerabilidade:1 compaixao:1 ansiedade_vinculo:1 medo_amor.falha:2 emocional.fragilidade:2 assumir:-1 competencia:-1 timidez:1 carencia:1 modestia:1 idade_alma:1 necessidades.ternura:1 vocacao.ajudar:1 gatilhos.critica:1 primeiro_passo:-1 ansiedade:1 validacao:1 confianca:-1`),
  // Lilith: o que não se deixa domesticar.
  lil:par(`desejo_forca:2 ousadia:2 conduzir:1 acende.poder:1 tensao_sexual.olhar:1 tensao_amorosa.proibido:2 dependencia:-1 necessidades.profundidade:1 necessidades.espaco:1 chefia:2 papel_familia.rebelde:1 valores_abertos:1 medo_amor.exposicao:1 parceiro.misterio:1 ciume:1`),
  // Nodo Norte: para onde crescer. Nodo Sul: o que já vem de trás.
  nn:par(`missao:2 ambicao:1 aventura:1 mudar:1 vibrar.descoberta:1 motor_trabalho.proposito:1 idade_alma:-1 circulo:1`),
  sn:par(`idade_alma:3 espiritual:1 raizes:1 tradicao_familia:1 desligar:-1 papel_familia.pilar:1`),
  // Roda da Fortuna: onde as coisas correm bem. Só conta com hora de nascimento.
  for:par(`alegria:1 competencia:1 ansiedade:-1 risco_dinheiro:1 dinheiro.prazer:1 tristeza:-1 confianca:1`),
};

export const SINAIS = {
  // Dignidade de cada planeta: 1 em domicílio, 0,8 em exaltação, -1 em exílio, -0,8 em queda.
  'dig.sol':par(`competencia:1 validacao:-1 alegria:.5 vibrar.palco:.5 motor_trabalho.reconhecimento:.5`),
  'dig.lua':par(`vulnerabilidade:-1 ansiedade:-.5 tristeza:-1 paz.casa:.5 raizes:.5 evitamento:-1 rejeicao:-.5`),
  'dig.mer':par(`intelecto:1 comunicar.precisa:1 foco:.5 observar:.5`),
  'dig.ven':par(`confianca:.5 cordialidade:.5 cooperacao:.5 arte:1 ciume:-.5 medo_amor.falha:-.5 compromisso:.5 recuar:-.5`),
  'dig.mar':par(`assertividade:1 autodisciplina:.5 desejo_forca:1 primeiro_passo:1 vibrar.conquista:.5 reacao.cede:-.5`),
  'dig.jup':par(`alegria:.5 esperanca:1 confianca:.5 altruismo:.5`),
  'dig.sat':par(`dever:1 autodisciplina:1 maturidade:.5 ansiedade:-.5 poupar:.5`),
  // Retrógrado à nascença: a função vira-se para dentro.
  'ret.mer':par(`ponderacao:1 escutar:1 assumir:-1 falar_dos_outros:-1 comunicar.expressiva:-1 pensar:1 foco:.5`),
  'ret.ven':par(`recuar:1 assumir:-1 apaixonar:-1 timidez:.5 cordialidade:-.5 rejeicao:1 distancia:1 medo_amor.falha:1`),
  'ret.mar':par(`primeiro_passo:-1 assertividade:-1 reacao.ataca:-1 reacao.cala:1 zanga:.5 frontalidade:-1 ritmo:-1`),
  'ret.jup':par(`valores_abertos:.5 confianca:-.5 alegria:-.5 ansiedade:.5`),
  'ret.sat':par(`competencia:-1 ansiedade:1 dever:.5 chefia:.5`),
  // Fase da Lua. cheia: 1 na Lua cheia, -1 na Lua nova. cresce: 1 no quarto crescente, -1 no minguante.
  cheia:par(`gregariedade:.5 expressao:1 fusao:1 dependencia:.5 vida_emocional:1 necessidades.espaco:-.5 desejos.autonomia:-.5 energia:-.5 desejos.proximidade:.5`),
  cresce:par(`atividade:1 ambicao:.5 emocoes_fortes:.5 vibrar.conquista:.5 idade_alma:-1 espiritual:-.5 acalmar.sos:-.5 motor_trabalho.desafio:.5`),
  // Hemisférios, de -1 a 1. cima: planetas acima do horizonte. oeste: planetas do lado do Descendente.
  cima:par(`gregariedade:1 lugar_trabalho:1 raizes:-1 imagem:1 timidez:-.5 paz.casa:-.5 ambicao:.5 falar_dos_outros:.5`),
  oeste:par(`dependencia:1 cooperacao:1 desejos.autonomia:-1 energia:-1 assertividade:-.5 validacao:.5 fusao:.5 desejos.proximidade:.5 reacao.negoceia:.5`),
  // De dia (1) manda o Sol, de noite (-1) manda a Lua.
  dia:par(`energia:.5 competencia:.5 vida_emocional:-.5 pensar:-.5 imaginacao:-.5`),
};
