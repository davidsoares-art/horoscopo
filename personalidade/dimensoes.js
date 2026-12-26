// Tudo o que vem depois do temperamento: amor, atração, desejo, vínculo, emoções, conflito, valores e social.
// Só dados. Para mudar um peso, muda-se aqui e corre-se testes/calibrar.mjs. O motor não muda.
//
// Há dois tipos de característica:
//   escala   um valor de 1 a 7 entre dois polos (uma só conclusão por característica)
//   escolha  uma lista de opções por ordem, da que mais conta para a que menos conta
//
// Campos de peso, iguais nas escalas e nas opções:
//   p  planetas e pontos que falam do tema (1 a 3). O signo de cada um diz para que lado
//   s  signos, elementos (fogo terra ar agua) e modos (card fixo mut) que puxam para cima, ou para baixo se negativos
//   o  em vez de s: os 12 signos por ordem, do que mais puxa para cima ao que mais puxa para baixo
//   n  planetas que puxam para cima ou para baixo quando estão em aspeto com os planetas do tema
//   c  casas que puxam para cima ou para baixo por terem planetas
// Proveniência:
//   conceito  de onde vem a ideia de medir isto         direcao  de onde vem o sentido dos pesos
//   O tamanho exato de cada peso é sempre uma escolha feita para este modelo.

export const FONTES = {
  ptolomeu3:{tipo:'tradicao',nome:'Ptolomeu, Tetrabiblos III.11 (corpo e rosto por planeta)',url:'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/3C*.html'},
  ptolomeu4:{tipo:'tradicao',nome:'Ptolomeu, Tetrabiblos IV.5 (casamento, Vénus com os outros planetas)',url:'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/4B%2A.html'},
  aparencia:{tipo:'tradicao',nome:'Descrições físicas por planeta e signo na astrologia inglesa clássica',url:'https://sacred-texts.com/astro/aia/aia41.htm'},
  baughan:{tipo:'tradicao',nome:'Rosa Baughan, The Influence of the Stars (rosto e corpo por signo e planeta)',url:'https://gutenberg.org/files/42889/42889-h/42889-h.htm'},
  venus:{tipo:'tradicao',nome:'Cafe Astrology, Vénus nos signos',url:'https://cafeastrology.com/articles/venusinsigns.html'},
  atrai:{tipo:'tradicao',nome:'Cafe Astrology, o que cada pessoa acha atraente',url:'https://cafeastrology.com/index/idealloverattraction.html'},
  marte:{tipo:'tradicao',nome:'Astrostyle, Marte nos signos e o desejo',url:'https://astrostyle.com/astrology/mars-signs/'},
  geral:{tipo:'tradicao',nome:'Significados correntes de planetas, signos e casas na astrologia ocidental, sem uma obra única'},
  autor:{tipo:'material',nome:'Material próprio (Energias), com as ordens dos signos recentradas'},
  modelo:{tipo:'material',nome:'Documento próprio sobre personalidade e predisposição'},
  parceiro:{tipo:'psicologia',nome:'Fletcher et al. 2004: calor, atração e estatuto na escolha de par',url:'https://consensus.app/papers/details/w:7bb243fc-cecb-4b3b-a33f-f33bad0a2230/'},
  ideais:{tipo:'psicologia',nome:'Eastwick et al. 2025: 10 358 pessoas em 43 países, ideais de par e atração real',url:'https://consensus.app/papers/details/w:d6d05a23-0a1f-4317-8ca7-6ee935f249c5/'},
  sinaisdesejo:{tipo:'psicologia',nome:'McCall e Meston 2006: o que desperta o desejo sexual, em quatro grupos',url:'https://consensus.app/papers/details/w:d92124ab-b897-4094-9a1c-88d00310f851/'},
  desejopt:{tipo:'psicologia',nome:'Carvalheira et al. 2011: a mesma escala em 3687 mulheres portuguesas',url:'https://consensus.app/papers/details/w:153f287e-691b-43c9-b8a6-daffa758cde8/'},
  sociossexual:{tipo:'psicologia',nome:'Penke e Asendorpf 2008: sexo com e sem compromisso',url:'https://consensus.app/papers/details/w:a55223e1-2876-420d-9861-77ac160ea78d/'},
  vinculacao:{tipo:'psicologia',nome:'Fraley: ansiedade e evitamento na vinculação adulta',url:'https://labs.psychology.illinois.edu/~rcfraley/attachment'},
  ciume:{tipo:'psicologia',nome:'Buunk 1997: tipos de ciúme e vinculação',url:'https://research.rug.nl/en/publications/personality-birth-order-and-attachment-styles-as-related-to-vario/'},
  rosto:{tipo:'psicologia',nome:'Vernon et al. 2014: as três dimensões com que se lê um rosto',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4136614'},
  gosto:{tipo:'psicologia',nome:'Germine et al. 2015: cerca de metade do gosto por rostos é pessoal',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4629915'},
  corpo:{tipo:'psicologia',nome:'Ridley et al. 2022: músculo e volume como dimensões separadas do corpo',url:'https://www.frontiersin.org/articles/10.3389/fpsyg.2022.980277/full'},
  valores:{tipo:'psicologia',nome:'Schwartz: teoria dos valores humanos básicos',url:'https://en.wikipedia.org/wiki/Theory_of_basic_human_values'},
  ptolomeualma:{tipo:'tradicao',nome:'Ptolomeu, Tetrabiblos III.13 (qualidade da alma por planeta e tipo de signo)',url:'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/3D*.html'},
  ptolomeu4a:{tipo:'tradicao',nome:'Ptolomeu, Tetrabiblos IV.2 a IV.4 (dinheiro, posição e profissão)',url:'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/4A*.html'},
  casas:{tipo:'tradicao',nome:'Cafe Astrology, índice de planetas nas casas e nos signos',url:'https://cafeastrology.com/natal/interpretations/'},
  saturnocasas:{tipo:'tradicao',nome:'Cafe Astrology, Saturno nas casas: a mesma casa muda com o planeta que lá está',url:'https://cafeastrology.com/articles/saturninhouses.html'},
  venusplutao:{tipo:'tradicao',nome:'Cafe Astrology, Vénus e Plutão: a quadratura e o trígono não dizem o mesmo',url:'https://cafeastrology.com/natal/venusplutoaspects.html'},
  retrogrados:{tipo:'tradicao',nome:'Cafe Astrology, planetas retrógrados à nascença',url:'https://cafeastrology.com/natal/retrogradesinthenatalchart.html'},
  quiron:{tipo:'tradicao',nome:'Cafe Astrology, Quíron em aspeto com cada planeta',url:'https://cafeastrology.com/articles/chironaspects.html'},
  fases:{tipo:'tradicao',nome:'Cafe Astrology, fases da Lua à nascença',url:'https://cafeastrology.com/natal/lunarphases.html'},
  hexaco:{tipo:'psicologia',nome:'HEXACO: definição das facetas (Lee e Ashton)',url:'https://hexaco.org/scaledescriptions'},
  neo:{tipo:'psicologia',nome:'NEO PI-R: as 30 facetas dos cinco grandes traços, comparadas com outros questionários',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC2858332/table/T2'},
  riasec:{tipo:'psicologia',nome:'Holland: seis tipos de interesse profissional',url:'https://en.wikipedia.org/wiki/RIASEC'},
  dinheiro:{tipo:'psicologia',nome:'Klontz et al. 2011: quatro guiões sobre dinheiro, 422 pessoas',url:'https://qanr.usu.edu/fcse/files/money-beliefs-and-financial-behaviors-development-the-klontz-money-script-inventory-jft-2011.pdf'},
  amizade:{tipo:'psicologia',nome:'Mendelson e Aboud 1999: as seis funções de um amigo',url:'https://psytests.org/ipl/mfqffen.html'},
  comunicar:{tipo:'psicologia',nome:'Inventário de estilos de comunicação, seis estilos (versão italiana, 2020)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7323508'},
  aprender:{tipo:'psicologia',nome:'Pashler et al. 2008: há preferências a aprender, mas segui-las não mostrou melhores resultados',url:'https://pubmed.ncbi.nlm.nih.gov/26162104/'},
  geracoes:{tipo:'psicologia',nome:'Bengtson: solidariedade entre gerações na família',url:'https://www.un.org/esa/socdev/unyin/documents/egm_unhq_oct07_bengtson.pdf'},
  lilly:{tipo:'tradicao',nome:'William Lilly, Introduction to Astrology, 1647, edição de Zadkiel (cada planeta bem e mal colocado, caps. V a XI)',url:'https://sacred-texts.com/astro/aia/aia08.htm'},
  forcas:{tipo:'tradicao',nome:'Tabela tradicional de dignidades acidentais (força por casa, movimento e aspeto)',url:'https://astrolearn.com/?p=14884'},
  tracos:{tipo:'psicologia',nome:'Big Five em 30 202 pessoas: como os cinco traços andam juntos (Journal of Personality, 2018)',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6231981/table/T3'},
  noftle:{tipo:'psicologia',nome:'Noftle e Shaver 2006: vinculação e as facetas dos cinco traços',url:'https://adultattachment.faculty.ucdavis.edu/wp-content/uploads/sites/66/2015/09/Noftle_2006_Attachment-dimensions-and-the-big-five-personality-traits.pdf'},
  tracosvalores:{tipo:'psicologia',nome:'Parks-Leduc et al. 2015: meta-análise de traços e valores',url:'https://core.ac.uk/download/28905265.pdf'},
  ciumetracos:{tipo:'psicologia',nome:'Richter et al. 2022: ciúme, traços e vinculação em 847 pessoas',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9039013'},
  expressividade:{tipo:'psicologia',nome:'Riggio e Riggio 2002: meta-análise de expressividade emocional e extroversão',url:'https://link.springer.com/content/pdf/10.1023/A:1022117500440.pdf'},
  conflitos:{tipo:'psicologia',nome:'Tehrani e Yamini 2020: meta-análise de traços e maneiras de lidar com conflitos (resumida em 2025)',url:'https://www.mdpi.com/2079-3200/13/11/143'},
  desculpas:{tipo:'psicologia',nome:'Dunlop et al. 2015: quem pede desculpa, nos seis traços HEXACO',url:'https://research-repository.uwa.edu.au/en/publications/please-accept-my-sincere-and-humble-apologies-the-hexaco-model-of/'},
  acalmar:{tipo:'psicologia',nome:'Traços e maneiras de lidar com o stress em 465 pessoas (Frontiers in Psychology, 2019)',url:'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.02969/pdf'},
  sensibilidades:{tipo:'psicologia',nome:'Bondü e Richter 2016: sensibilidade à injustiça, à rejeição e à provocação',url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4884733'},
  sexualidade:{tipo:'psicologia',nome:'Allen e Walter 2018: meta-análise de traços e sexualidade',url:'https://researchers.westernsydney.edu.au/en/publications/linking-big-five-personality-traits-to-sexuality-and-sexual-healt/'},
  luavenus:{tipo:'tradicao',nome:'Cafe Astrology, Lua e Vénus: a Lua fala do que se precisa, Vénus é por onde se procura',url:'https://cafeastrology.com/natal/moonvenusaspects.html'},
  luasignos:{tipo:'tradicao',nome:'Cafe Astrology, a Lua nos signos: o que precisa e o que faz quando está mal',url:'https://cafeastrology.com/articles/mooninsigns.html'},
  luasaturno:{tipo:'tradicao',nome:'Cafe Astrology, Lua e Saturno: esconder o que precisa',url:'https://cafeastrology.com/natal/moonsaturnaspects.html'},
  luaurano:{tipo:'tradicao',nome:'Cafe Astrology, Lua e Urano: desconforto com a dependência',url:'https://cafeastrology.com/natal/moonuranusaspects.html'},
  luaplutao:{tipo:'tradicao',nome:'Cafe Astrology, Lua e Plutão: medo de perder e vontade de fundir',url:'https://cafeastrology.com/natal/moonplutoaspects.html'},
  luaneptuno:{tipo:'tradicao',nome:'Cafe Astrology, Lua e Neptuno: limites ténues e sede de carinho',url:'https://cafeastrology.com/natal/moonneptuneaspects.html'},
  venussaturno:{tipo:'tradicao',nome:'Cafe Astrology, Vénus e Saturno: compromisso, cautela e medo de rejeição',url:'https://cafeastrology.com/natal/venussaturnaspects.html'},
  venusurano:{tipo:'tradicao',nome:'Cafe Astrology, Vénus e Urano: liberdade e fins repentinos',url:'https://cafeastrology.com/natal/venusuranusaspects.html'},
  venusneptuno:{tipo:'tradicao',nome:'Cafe Astrology, Vénus e Neptuno: idealizar, acreditar e desiludir-se',url:'https://cafeastrology.com/natal/venusneptuneaspects.html'},
  falta:{tipo:'psicologia',nome:'Mikulincer, Shaver e Pereg 2003: pedir apoio, agarrar-se ou contar só consigo',url:'https://adultattachment.faculty.ucdavis.edu/wp-content/uploads/sites/66/2015/09/Mikulincer_2003_Attachment-theory-and-affect-regulation.pdf'},
  escolha:{tipo:'escolha',nome:'Escolha feita para este modelo'},
};

export const SEPARADORES = [
  {id:'amor',nome:'Amor',texto:'O que precisa, o que deseja e como ama.',seccoes:[
    {id:'precisa',nome:'O que precisa'},{id:'falta',nome:'Quando não tem o que precisa'},{id:'procura',nome:'O que deseja e o que atrai'},{id:'ama',nome:'Como ama'}]},
  {id:'atracao',nome:'Rosto e corpo',texto:'O que atrai fisicamente nos outros. Fala do gosto da pessoa, não da aparência dela.',seccoes:[
    {id:'rosto',nome:'Rosto'},{id:'corpo',nome:'Corpo'},{id:'presenca',nome:'Estilo e sentidos'}]},
  {id:'desejo',nome:'Desejo e tensão',texto:'O que acende, o que cria tensão e como vive o desejo.',seccoes:[
    {id:'tensao',nome:'O que cria tensão'},{id:'viver',nome:'Como vive o desejo'}]},
  {id:'vinculo',nome:'Vínculo',texto:'O que acontece depois de se ligar a alguém.',seccoes:[
    {id:'seguranca',nome:'Segurança e medo'},{id:'continuar',nome:'Ficar ou seguir'}]},
  {id:'emocoes',nome:'Emoções',texto:'O que sente, o que mostra e o que lhe faz bem.',seccoes:[
    {id:'sentir',nome:'Sentir e mostrar'},{id:'bem',nome:'O que faz bem'}]},
  {id:'conflito',nome:'Conflito',texto:'O que magoa, como reage e como faz as pazes.',seccoes:[
    {id:'reagir',nome:'Gatilhos e reação'},{id:'reparar',nome:'Perdoar e reparar'}]},
  {id:'proximos',nome:'Família e amigos',texto:'O lugar na família, os amigos e o grupo.',seccoes:[
    {id:'familia',nome:'Família'},{id:'amigos',nome:'Amigos'}]},
  {id:'trabalho',nome:'Trabalho e dinheiro',texto:'O que faz bem, o que dá energia e a relação com o dinheiro.',seccoes:[
    {id:'fazer',nome:'Trabalho'},{id:'dinheiro',nome:'Dinheiro'}]},
  {id:'mente',nome:'Comunicar e aprender',texto:'Como fala, como ouve e como aprende.',seccoes:[
    {id:'falar',nome:'Comunicar'},{id:'aprender',nome:'Pensar e aprender'}]},
  {id:'valores',nome:'Valores e sentido',texto:'O que põe em primeiro lugar e para onde se orienta.',seccoes:[
    {id:'importa',nome:'O que importa'},{id:'sentido',nome:'Sentido'}]},
  {id:'social',nome:'Com os outros',texto:'Presença, conversa, imagem e discrição.',seccoes:[
    {id:'presente',nome:'Presença'},{id:'conversa',nome:'Conversa e segredos'}]},
];

const SG={car:'carneiro',tou:'touro',gem:'gemeos',can:'caranguejo',lea:'leao',vir:'virgem',bal:'balanca',esc:'escorpiao',sag:'sagitario',cap:'capricornio',aqu:'aquario',pei:'peixes'};
const EL=['fogo','terra','ar','agua'], MO=['card','fixo','mut'];
const ler = t => Object.fromEntries((t||'').split(/\s+/).filter(Boolean).map(x=>{const [k,v='1']=x.split(':');return [k,+v];}));
function pesos({p,s,o,n,c}) {
  const S=ler(s), signos={}, elem=EL.map(e=>S[e]||0), modo=MO.map(m=>(S[m]||0)*2);  // o motor conta o modo por metade
  for (const k in S) if (SG[k]) signos[SG[k]]=S[k]; else if (!EL.includes(k)&&!MO.includes(k)) throw new Error('Signo desconhecido: '+k);
  if (o) { const l=o.split(/\s+/); if (new Set(l).size!==12||l.some(k=>!SG[k])) throw new Error('Ordem incompleta: '+o); l.forEach((k,i)=>signos[SG[k]]=2-4*i/11); }
  return {pontos:ler(p),elem,modo,signos,natureza:ler(n),casas:ler(c),};
}
export const ESCALAS=[], ESCOLHAS=[];
let onde;                                          // [separador, secção, conceito, direção] em vigor
const em = (sep,sec,conceito,direcao) => { onde={sep,sec,conceito:conceito.split(' '),direcao:direcao.split(' ')}; };
const prov = x => ({conceito:x.conceito?.split(' ')||onde.conceito,direcao:x.direcao?.split(' ')||(x.o?['autor']:onde.direcao)});
const e = (id,nome,baixo,alto,x) => ESCALAS.push({id,nome,baixo,alto,separador:onde.sep,seccao:onde.sec,...prov(x),...pesos(x)});
const l = (id,nome,pergunta,ops,x={}) => ESCOLHAS.push({id,nome,pergunta,separador:onde.sep,seccao:onde.sec,...prov(x),
  opcoes:ops.map(([oid,on,texto,w])=>({id:`${id}.${oid}`,nome:on,texto,...pesos({p:x.p,...w})}))});

// ───────────── AMOR
// A Lua diz o que precisa, Vénus o que deseja (fonte `luavenus`). Por isso as necessidades leem sobretudo a Lua e o que atrai lê sobretudo Vénus e a casa 7.
const AMOR='ven:4 lua:1 dsc:2 r7:1';
em('amor','precisa','modelo autor','venus geral');
l('necessidades','O que mais precisa numa relação','Sem isto, a relação não chega.',[
  ['seguranca','Segurança','Saber que a outra pessoa fica. Rotinas, palavra cumprida, futuro à vista.',{p:'lua:4 ven:1 sat:1',s:'terra fixo tou can cap sag:-2 aqu:-1',n:'sat ura:-2',c:'4 2'}],
  ['ternura','Ternura','Colo, carinho e atenção ao que sente, sem ter de pedir.',{p:'lua:4 ven:1',s:'agua:2 can tou pei aqu:-1 cap:-1',n:'ven nep sat:-1 ura:-1',c:'4'}],
  ['especial','Sentir-se especial','Ser a escolha óbvia: elogios, gestos visíveis, prioridade.',{p:'lua:3 sol:2 ven:1',s:'fogo lea:3 bal tou vir:-1 aqu:-2',n:'sol jup sat:-1',c:'5:2 1'}],
  ['conversa','Conversa','Falar de tudo, ter quem ouça com curiosidade, rir da mesma coisa.',{p:'lua:3 mer:2 ven:1',s:'ar:2 gem vir bal tou:-1',n:'mer:2 jup',c:'3:2 7'}],
  ['espaco','Espaço','Manter vida própria, amigos e tempo a sós sem dar explicações.',{p:'lua:4 ven:1',s:'ar sag:2 aqu:3 car gem can:-2 bal:-1 tou:-1',n:'ura:2 jup sat',c:'9 11'}],
  ['profundidade','Entrega total','Verdade sem filtros e a certeza de que ninguém mais tem aquele acesso.',{p:'lua:4 ven:1 c8:1',s:'esc:3 pei can cap gem:-2 sag:-1 bal:-1',n:'plu:2 nep mer:-1',c:'8:2 12'}],
  ['aventura','Aventura','Planos novos, riso, movimento. A relação tem de continuar a acontecer.',{p:'lua:3 mar:1 jup:1 ven:1',s:'fogo:2 sag gem car tou:-1 cap:-1 can:-1',n:'jup ura mar sat:-2',c:'5 9:2'}],
  ['equipa','Ser equipa','Contar com alguém nas coisas práticas: dividir, construir, resolver.',{p:'lua:3 sat:2 ven:1',s:'terra:2 cap vir pei:-1 car:-1',n:'sat nep:-1',c:'6 10 2'}],
  ['magia','Romance','Um amor com magia, em que o mundo lá fora desaparece.',{p:'lua:3 ven:2',s:'pei:3 bal can lea vir:-2 cap:-1',n:'nep:3 ven sat:-1',c:'12 5'}],
],{direcao:'luavenus luasignos geral'});
e('carencia','Carência afetiva','Sente-se bem com pouco carinho','Precisa de muito carinho e atenção',{p:'lua:4 ven:1 sol:1',o:'esc can tou lea pei bal vir cap gem sag car aqu',n:'nep:2 ven lua sat ura:-2',c:'4 5 7',conceito:'vinculacao autor',direcao:'autor luasignos luaneptuno luaurano'});
e('validacao','Necessidade de aprovação','Vale-se da própria opinião','Precisa de ouvir que está bem',{p:'sol:3 ven:3 lua:2 mer:1',o:'lea bal esc car tou gem can pei vir sag cap aqu',n:'sol nep sat jup ura:-2 plu:-1',c:'5 7 10',conceito:'autor',direcao:'autor luasignos luasaturno'});
const LIG='lua:3 ven:2 dsc:1';
e('dependencia','Dependência','Funciona bem sem apoio','Precisa da relação para se sentir bem',{p:LIG+' sat:1',o:'can pei bal tou vir esc cap lea gem sag car aqu',n:'nep:2 lua ura:-2 mar:-1 sol:-1',c:'7 4 12 1:-1',conceito:'vinculacao autor',direcao:'autor luaneptuno luaurano'});

// O que faz quando não tem o que precisa. As três primeiras respostas são as da investigação: pedir apoio, agarrar-se mais ou contar só consigo.
em('amor','falta','falta','luasignos geral');
l('falta','Quando lhe falta o que precisa','A primeira reação quando a relação não dá o que precisa.',[
  ['diz','Diz o que falta','Fala disso às claras e procura uma solução a dois.',{p:'lua:3 mer:2 ven:1',s:'gem:2 car:2 sag bal lea vir esc:-2 cap:-2 pei:-2 can:-1',n:'mer:2 jup sat:-2 plu:-1 nep:-1',c:'3 7'}],
  ['insiste','Agarra-se mais','Procura mais contacto, pede provas e repara em cada sinal.',{p:'lua:4 ven:1 mar:1',s:'can:3 esc:3 lea:2 tou aqu:-3 sag:-3 cap:-1',n:'plu:2 nep lua ura:-2',c:'8 4'}],
  ['fecha','Fecha-se','Afasta-se, trata de si e faz de conta que não precisa.',{p:'lua:4 sat:1 ven:1',s:'cap:3 aqu:3 sag:2 pei can:-2 lea:-1 gem:-1',n:'sat:2 ura:2 jup:-1 ven:-1',c:'12 8'}],
  ['sinais','Dá sinais','Fica diferente e espera que a outra pessoa perceba.',{p:'lua:4 ven:1',s:'can:3 pei:2 lea esc bal car:-3 sag:-1 gem:-1',n:'nep:2 sat mer:-1 mar:-1',c:'12 4'}],
],{direcao:'luasignos luasaturno luaurano luaplutao luaneptuno'});

em('amor','procura','parceiro ideais','venus atrai');
l('parceiro','O que procura numa pessoa','As qualidades que mais pesam na escolha, da primeira à última.',[
  ['bondade','Bondade','Alguém que trata bem toda a gente, também quem não lhe pode dar nada.',{p:AMOR,s:'agua bal vir can pei car:-1',n:'ven jup plu:-1 mar:-1',c:'4'}],
  ['confianca','Confiança em si','Alguém que sabe o que quer e não pede licença para existir.',{p:'ven:2 mar:3 dsc:2 r7:1',s:'fogo:2 car lea cap pei:-1 vir:-1',n:'mar sol nep:-1',c:'1 10'}],
  ['inteligencia','Inteligência','Alguém que {a faz|o faz|faz} pensar e com quem a conversa não acaba.',{p:AMOR+' mer:2',s:'ar:2 gem aqu vir tou:-1',n:'mer:2 ura',c:'3 9'}],
  ['alegria','Sentido de humor','Alguém leve, que ri depressa e torna os dias melhores.',{p:AMOR+' jup:1',s:'fogo sag:2 gem lea cap:-1 esc:-1',n:'jup:2 mer sat:-2',c:'5 11'}],
  ['maturidade','Maturidade','Alguém estável, com a vida orientada e palavra firme.',{p:AMOR+' sat:2',s:'terra cap:2 vir tou gem:-1 sag:-1 pei:-1',n:'sat:2 ura:-1 nep:-1',c:'10'}],
  ['encanto','Beleza e encanto','Alguém bonito aos seus olhos, com gosto e boas maneiras.',{p:'ven:3 mar:1 dsc:2 c5:1',s:'bal:3 tou lea aqu:-1 vir:-1',n:'ven:2 sat:-1',c:'5 7'}],
  ['misterio','Mistério','Alguém com camadas, que não se mostra todo de uma vez.',{p:'ven:3 mar:2 dsc:2 c8:1',s:'esc:3 pei cap aqu gem:-1 sag:-1 car:-1',n:'plu:2 nep jup:-1',c:'8 12'}],
  ['diferenca','Originalidade','Alguém fora do padrão, com ideias e vida próprias.',{p:AMOR,s:'aqu:3 sag gem car can:-1 cap:-1 tou:-1',n:'ura:3 sat:-1',c:'11 9'}],
  ['ambicao','Ambição','Alguém que trabalha para chegar longe e inspira respeito.',{p:'ven:2 dsc:2 r7:1 mar:1 mc:1',s:'cap:3 lea esc tou car pei:-2',n:'sat plu sol nep:-1',c:'10:2 2'}],
  ['sensibilidade','Sensibilidade','Alguém que sente muito, repara no que não se diz e tem alma de artista.',{p:AMOR,s:'agua pei:3 can bal cap:-1 car:-1',n:'nep:2 ven',c:'12 4'}],
]);
l('emocional','O que {a atrai|o atrai|atrai} emocionalmente','O que {a faz|o faz|faz} passar de "gosto da companhia" para "não me sai da cabeça".',[
  ['calma','Uma calma que acalma','Alguém ao pé de quem o corpo descansa.',{p:'ven:4 lua:1 dsc:1',s:'terra tou:2 can cap car:-1 gem:-1',n:'sat ven ura:-1 mar:-1',c:'4'}],
  ['fragilidade','Fragilidade mostrada','Alguém forte que lhe confia uma ferida.',{p:'ven:4 lua:1 dsc:1',s:'agua:2 vir can pei',n:'nep:2 lua',c:'12 4 6'}],
  ['desafio','Um desafio','Alguém que não se rende logo e responde à letra.',{p:'mar:3 ven:3 dsc:1',s:'car:3 sag esc lea cap can:-1 pei:-1 tou:-1',n:'mar:2 plu ven:-1',c:'1 8'}],
  ['admiracao','{Ser admirada|Ser admirado|Receber admiração}','Sentir que a outra pessoa brilha {quando a vê chegar|quando o vê chegar|à sua chegada}.',{p:'ven:3 sol:2 dsc:1',s:'lea:3 bal tou car aqu:-2 vir:-1',n:'sol jup',c:'5 1'}],
  ['mente','Uma mente que surpreende','Uma ideia inesperada vale mais do que um elogio.',{p:'mer:3 ven:3 dsc:1',s:'ar:2 aqu gem sag tou:-1 can:-1',n:'ura mer:2',c:'3 9 11'}],
  ['intensidade','Intensidade','Olhares a sério, conversas às três da manhã, nada pela metade.',{p:'ven:4 lua:1 mar:2 c8:1',s:'esc:3 pei car lea vir:-1 aqu:-1 gem:-1',n:'plu:3',c:'8:2'}],
  ['constancia','Constância','Alguém que aparece sempre, na mesma, sem jogos.',{p:'ven:4 lua:1 sat:2 dsc:1',s:'terra:2 fixo cap can gem:-1 sag:-1',n:'sat:2 ura:-2 nep:-1',c:'2 6'}],
  ['liberdade','Leveza','Alguém que está ali porque quer e não cobra nada.',{p:'ven:4 lua:1 jup:1 dsc:1',s:'sag:3 aqu:2 gem car can:-1 esc:-2',n:'jup ura plu:-2',c:'9 11'}],
],{conceito:'escolha'});
l('desinteresse','O que {a faz|o faz|faz} perder o interesse','O que esfria mais depressa, mesmo quando gostava.',[
  ['frieza','Frieza','Pouco carinho, respostas secas, distância sem explicação.',{p:'lua:3 ven:3',s:'agua:2 can:2 lea aqu:-2 cap:-1',n:'nep ven ura:-1'}],
  ['controlo','Controlo','Cobranças, perguntas a mais, falta de ar.',{p:'mar:3 lua:2 ven:2',s:'aqu:3 car:3 sag:2 lea can:-2 pei:-1 bal:-1 tou:-1',n:'ura:2 mar sat:-1',c:'1 11'}],
  ['rotina','Rotina','Os mesmos planos, as mesmas conversas.',{p:'ven:3 mar:2 mer:1',s:'gem:3 sag:2 aqu car tou:-2 cap:-1 can:-1',n:'ura:2 jup sat:-2',c:'3 5 9'}],
  ['inconstancia','Inconstância','Hoje sim, amanhã não. Planos desfeitos.',{p:'ven:3 lua:2 sat:2',s:'terra:2 cap tou gem:-1 sag:-1 pei:-1',n:'sat:2 ura:-1',c:'2 6'}],
  ['vazio','Superficialidade','Conversas sem fundo, pessoas sem segredo.',{p:'ven:3 lua:2 mar:1 c8:1',s:'esc:3 pei cap aqu lea:-1 gem:-1',n:'plu:2 nep',c:'8 12'}],
  ['desleixo','Desleixo','Falta de cuidado consigo, com a casa ou com as palavras.',{p:'ven:3 mer:1 dsc:1',s:'vir:3 bal:2 tou cap sag:-1 aqu:-1 car:-1',n:'ven sat ura:-1',c:'6 7'}],
  ['indiferenca','Falta de atenção','{Não ser vista|Não ser visto|Passar em branco}, não ouvir elogios, vir em segundo.',{p:'lua:3 ven:2 sol:1',s:'lea:3 can:3 bal pei aqu:-3 cap:-1 vir:-1',n:'sol lua:2',c:'4 5'}],
  ['grosseria','Grosseria','Gritos, humilhações, falta de maneiras.',{p:'ven:3 lua:1 dsc:2',s:'bal:3 pei tou can car:-2 esc:-1 sag:-1',n:'ven:2 mar:-1',c:'7'}],
],{conceito:'escolha',direcao:'venus atrai'});

em('amor','ama','autor','venus geral');
l('mostrar','Como mostra que ama','A forma de dizer "gosto de ti" que lhe sai mais facilmente.',[
  ['palavras','Palavras','Diz, escreve, manda mensagens.',{p:'mer:3 ven:3 sol:1',s:'ar:2 gem sag lea cap:-1 tou:-1 esc:-1',n:'mer:2 sat:-1',c:'3'}],
  ['toque','Toque','Abraços, mãos dadas, corpo perto.',{p:'ven:3 mar:2 lua:2',s:'tou:3 can esc lea aqu:-2 vir:-1 gem:-1',n:'ven mar sat:-1 ura:-1',c:'2 5'}],
  ['actos','Ajuda prática','Resolve, cozinha, trata do que falta.',{p:'ven:3 mer:1 sat:2 lua:1',s:'terra vir:3 cap can sag:-1 lea:-1',n:'sat nep:-1',c:'6:2'}],
  ['gestos','Gestos grandes','Surpresas, presentes, festa.',{p:'ven:3 sol:2 jup:1',s:'fogo lea:3 bal sag vir:-2 cap:-1',n:'jup:2 sol sat:-1',c:'5:2'}],
  ['cuidado','Colo e escuta','Repara no que a outra pessoa sente e fica ao lado.',{p:'lua:3 ven:3',s:'agua:2 can pei sag:-1 aqu:-1 car:-1',n:'nep lua:1 mar:-1',c:'4 12'}],
  ['lealdade','Lealdade','Fica, defende e guarda segredo.',{p:'ven:3 lua:1 sat:2 mar:1',s:'fixo esc:2 cap:2 tou can gem:-2 sag:-1',n:'sat plu ura:-1',c:'8 2'}],
  ['presenca','Tempo juntos','Faz planos a dois e quer partilhar tudo.',{p:'ven:3 dsc:2 lua:1 jup:1',s:'bal:3 gem sag can cap:-1 esc:-1 aqu:-1',n:'ven jup sat:-1',c:'7:2 11'}],
],{conceito:'escolha'});
e('idealizar','Idealização do amor','Vê a pessoa como ela é','Vê o melhor da pessoa, mesmo o que ainda não existe',{p:'ven:3 lua:3 c5:1 dsc:1',o:'pei bal can esc tou lea gem sag aqu cap vir car',n:'nep:3 jup sat:-2 mer:-1',c:'12 5 7',direcao:'autor venusneptuno'});
e('pensar_em_alguem','Pensar em alguém','Gosta, mas a cabeça segue para outra coisa','Traz a pessoa no pensamento o dia todo',{p:'lua:3 ven:2 mer:2 c8:1',o:'esc can pei bal tou lea cap car gem vir aqu sag',n:'plu:2 nep ura:-1',c:'8 7'});
e('apaixonar','Rapidez a apaixonar-se','Precisa de tempo e provas','Apaixona-se depressa',{p:'ven:3 mar:2 lua:1',s:'fogo:2 bal pei gem terra:-2 cap:-1 vir:-1 esc:-1 aqu:-1',n:'nep jup ura sat:-3',c:'5 1'});
e('primeiro_passo','Dar o primeiro passo','Espera por sinais','Avança sem esperar',{p:'mar:3 ven:2 asc:1 sol:1',s:'fogo:2 car:2 lea sag esc:-1 pei:-1 can:-1 bal:-1 tou:-1 vir:-1',n:'mar:2 jup ura sat:-2 nep:-1',c:'1 5'});
e('assumir','Dizer o que sente','Guarda para si o que sente','Diz o que sente, mesmo sem saber a resposta',{p:'ven:3 mer:2 lua:2',o:'gem sag car lea bal tou pei aqu can vir cap esc',n:'mer jup mar sat:-2 plu:-2 nep:-1',c:'3 8:-1 12:-2'});
e('recuar','Recuar para avaliar','Quando gosta, aproxima-se','Quando começa a gostar, afasta-se para ter a certeza',{p:'ven:3 lua:3 dsc:1',o:'aqu vir cap esc sag gem bal pei car lea tou can',n:'sat:2 ura:2 ven:-1 jup:-1',c:'8 12',direcao:'autor venussaturno venusurano'});

// ───────────── ROSTO E CORPO
const ROSTO='ven:3 dsc:2 mar:1 lua:1 c5:1', CORPO='mar:3 ven:2 dsc:2 c5:1';
em('atracao','rosto','rosto gosto','ptolomeu3 aparencia baughan autor');
e('rosto_estrutura','Estrutura do rosto','Traços suaves e arredondados','Traços marcados: maxilar, maçãs do rosto, ossatura',{p:ROSTO,o:'cap esc lea car aqu sag vir gem bal tou pei can',n:'sat:2 mar plu ven:-1 jup:-1 nep:-1',c:'8 4:-1'});
e('rosto_expressao','Expressão','Doce, aberta, sorridente','Intensa, séria, difícil de ler',{p:ROSTO,s:'esc:3 cap:2 car aqu gem:-1 sag:-2 can:-1 pei:-1 bal:-1 tou:-1',n:'plu:2 sat jup:-2 ven:-1',c:'8 5:-1'});
e('rosto_harmonia','Harmonia','Rosto invulgar, com algo fora do comum','Rosto simétrico, de beleza clássica',{p:ROSTO,s:'bal:3 tou:2 vir lea aqu:-3 sag:-1 esc:-1 car:-1',n:'ven:2 ura:-3 plu:-1',c:'7 11:-1'});
e('rosto_idade','Ar do rosto','Ar maduro','Ar jovem',{p:ROSTO+' mer:1',s:'gem:3 sag vir can pei cap:-3 esc:-1 tou:-1 lea:-1',n:'mer:2 lua sat:-3',c:'3 5 10:-1'});
e('rosto_cuidado','Cuidado','Beleza natural, sem esforço','Aspeto cuidado ao pormenor',{p:'ven:3 dsc:2 c5:1',s:'vir:2 bal:2 cap lea tou sag:-3 aqu:-1 car:-1 pei:-1',n:'ven sat ura:-1 nep:-1',c:'6 7'});
l('olhar_primeiro','No que repara primeiro num rosto','Por ordem.',[
  ['olhos','Olhos','O olhar decide quase tudo.',{p:ROSTO,s:'esc:3 pei:2 can vir:-1',n:'plu nep',c:'8 12'}],
  ['sorriso','Sorriso','Um riso aberto desarma.',{p:ROSTO,s:'sag:3 gem:2 bal lea cap:-2 esc:-1',n:'jup:2 mer sat:-1',c:'5 3'}],
  ['boca','Boca','Os lábios e a maneira de falar.',{p:ROSTO,s:'tou:3 gem esc bal aqu:-1 cap:-1',n:'ven:2 mar',c:'2'}],
  ['ossatura','Maxilar e maçãs do rosto','A estrutura, vista de perfil.',{p:ROSTO,s:'cap:3 esc car lea can:-2 pei:-1',n:'sat:2 mar',c:'10'}],
  ['pele','Pele e pormenores','Pele cuidada, sinais, sobrancelhas.',{p:ROSTO+' mer:1',s:'vir:3 bal tou sag:-1 car:-1',n:'mer sat',c:'6'}],
  ['cabelo','Cabelo','O cabelo e o conjunto que faz à volta do rosto.',{p:ROSTO+' sol:1',s:'lea:3 car sag aqu vir:-1',n:'sol:2 jup',c:'1 5'}],
],{conceito:'escolha',direcao:'autor aparencia'});
l('cabelo_cor','Cor de cabelo que mais atrai','Por ordem.',[
  ['preto','Cabelo escuro','Preto ou castanho muito escuro.',{p:ROSTO,s:'esc:3 cap:3 vir:2 tou lea:-2 sag:-1 bal:-1 car:-2',n:'sat:3 plu jup:-1',c:'8 10'}],
  ['castanho','Cabelo castanho','Castanho médio ou claro.',{p:ROSTO,s:'gem:2 aqu:2 bal:2 pei:2 can:2 sag tou car:-2 esc:-1 cap:-1',n:'ven:2 jup mer',c:'3 7'}],
  ['louro','Cabelo claro','Louro ou arruivado muito claro.',{p:ROSTO+' sol:1',s:'lea:3 car:2 bal:2 sag esc:-3 cap:-2 vir:-2',n:'sol:3 lua ven sat:-2',c:'5 1'}],
  ['ruivo','Cabelo ruivo','Vermelho ou cobre.',{p:ROSTO+' mar:1',s:'car:4 lea:2 sag esc can:-1 cap:-2 vir:-1 bal:-1',n:'mar:3 ura',c:'1 11'}],
],{direcao:'aparencia baughan escolha',conceito:'escolha gosto'});
l('cabelo_tipo','Tipo de cabelo que mais atrai','Por ordem.',[
  ['liso','Liso','Direito e arrumado.',{p:ROSTO,s:'cap:3 vir:2 aqu:2 bal car:-2 lea:-1 tou:-1',n:'sat:2 mer',c:'6 10'}],
  ['ondulado','Macio e ondulado','Cai com movimento, apetece mexer.',{p:ROSTO,s:'bal:3 pei:3 tou:2 can car:-1 cap:-1',n:'ven:3 nep',c:'7 12'}],
  ['encaracolado','Encaracolado','Volume, caracóis, alguma desordem.',{p:ROSTO,s:'lea:3 car:2 esc:2 sag vir:-2 cap:-2',n:'jup:2 mar sat:-2',c:'5 9'}],
  ['curto','Curto ou rapado','Mostra o rosto todo.',{p:ROSTO+' mar:1',s:'car:2 aqu:2 vir cap gem:2 lea:-2 tou:-1 pei:-2',n:'mar:2 ura:2 mer ven:-1',c:'1 11'}],
],{direcao:'aparencia escolha',conceito:'escolha gosto'});
e('tom_pele','Tom de pele','Tez clara','Tez morena',{p:ROSTO,s:'esc:3 cap:2 tou:2 vir sag gem bal:-2 aqu:-2 lea:-1 pei:-2 can:-2 car:-1',n:'sat mar plu lua:-2 ven:-1',c:'8 10 4:-1',conceito:'escolha gosto',direcao:'aparencia ptolomeu3'});

em('atracao','corpo','corpo','ptolomeu3 aparencia baughan atrai');
e('corpo_volume','Volume','Corpo esguio','Corpo cheio, com curvas ou volume',{p:CORPO+' lua:1',s:'tou:3 can:2 esc lea pei gem:-3 vir:-2 cap:-1 aqu:-1',n:'jup:2 ven lua sat:-2 mer:-1',c:'2 4'});
e('corpo_musculo','Tónus','Corpo macio','Corpo firme, atlético',{p:CORPO,s:'car:3 sag:2 lea esc cap gem can:-2 pei:-2 bal:-1 tou:-1',n:'mar:3 sat ven:-1 nep:-2 lua:-1',c:'1 6 12:-1'});
e('corpo_linha','Linha do corpo','Curvas nas ancas','Ombros e costas largas',{p:CORPO,s:'lea:3 esc:2 car:2 cap:2 sag bal:-2 can:-2 tou:-2 pei:-2 vir:-1',n:'sat mar sol ven:-2 lua:-2',c:'1 10 4:-1 2:-1',direcao:'aparencia escolha'});
e('corpo_altura','Altura e proporções','Estatura compacta, pernas curtas','Estatura alta, pernas compridas',{p:CORPO,s:'sag:3 gem:2 bal:2 lea vir aqu can:-3 pei:-2 cap:-1 tou:-2 esc:-2',n:'jup:2 sat lua:-1 ven:-1',c:'9 4:-1'});
e('corpo_presenca','Presença','Presença delicada, discreta','Presença forte, que enche a sala',{p:CORPO+' sol:1',s:'lea:3 car:2 esc cap sag vir:-3 pei:-2 can:-1 gem:-1',n:'sol:2 mar plu nep:-2 mer:-1',c:'1 10 5 6:-1 12:-1'});
em('atracao','presenca','escolha','geral venus marte');
l('sentidos','O que {a prende|o prende|prende} num corpo','Para lá da forma.',[
  ['postura','Postura','A maneira de estar de pé e de entrar.',{p:CORPO,s:'cap:3 lea:2 bal gem:-1 pei:-1',n:'sat sol',c:'10 1'}],
  ['movimento','Movimento','Como anda, dança ou faz desporto.',{p:CORPO,s:'car:3 sag:3 gem tou:-2 cap:-1',n:'mar:2 ura',c:'5 1'}],
  ['maos','Mãos','O que fazem e como tocam.',{p:CORPO+' mer:1',s:'gem:2 vir:3 cap lea:-1',n:'mer:2 sat',c:'6 3'}],
  ['voz','Voz','O tom, o ritmo, o sotaque.',{p:CORPO+' mer:2',s:'gem:2 bal:2 tou:2 aqu car:-1',n:'mer:2 ven',c:'3 2'}],
  ['cheiro','Cheiro','Reconhece a pessoa de olhos fechados.',{p:CORPO+' lua:1',s:'tou:2 esc:3 can pei aqu:-2 gem:-1',n:'plu ven',c:'8 2'}],
  ['pele','Calor da pele','O toque e a temperatura.',{p:CORPO+' lua:1',s:'can:3 tou:2 pei lea aqu:-2 vir:-1',n:'lua:2 ven',c:'4 2'}],
  ['roupa','Maneira de vestir','O gosto conta antes de a conversa começar.',{p:CORPO,s:'bal:3 aqu:2 lea vir can:-1',n:'ven ura',c:'7 11'}],
]);
e('peso_aparencia','Peso da aparência','Vê primeiro a pessoa por dentro','A atração física vem antes de tudo',{p:'ven:3 mar:2 c5:1 dsc:1',s:'bal:2 lea:2 tou:2 car vir:-1 aqu:-2 pei:-1 cap:-1 gem:-1 can:-1',n:'ven:2 mar nep:-1 mer:-1 ura:-1',c:'5 2 1 12:-1'});
e('estilo_atrai','Estilo','{Atrai-a|Atrai-o|Atrai} a discrição','{Atrai-a|Atrai-o|Atrai} quem dá nas vistas',{p:'ven:3 mar:1 dsc:2 c5:1',s:'lea:3 sag aqu:2 car gem vir:-3 cap:-2 can:-1 esc:-1',n:'ura sol jup sat:-2',c:'5 11 12:-1'});

// ───────────── DESEJO
const SEX='mar:3 ven:2 c8:2 c5:1';
em('desejo','tensao','sinaisdesejo desejopt','marte ptolomeu4');
l('acende','O que lhe acende o desejo','Por ordem.',[
  ['ligacao','Ligação emocional','{Sentir-se segura e querida|Sentir-se seguro e querido|Sentir segurança e carinho} abre caminho ao desejo.',{p:SEX+' lua:2',s:'agua can:3 pei vir sag:-1 aqu:-1 car:-1',n:'lua:2 ven ura:-1',c:'4'}],
  ['sentidos','Os sentidos','Toque lento, cheiro, pele, boa comida, tempo.',{p:SEX,s:'tou:4 cap can gem:-2 aqu:-1',n:'ven:2 sat ura:-1',c:'2'}],
  ['palavras','Palavras','Uma conversa afiada, uma mensagem no momento certo.',{p:SEX+' mer:2',s:'gem:4 aqu vir bal tou:-1 can:-1',n:'mer:3',c:'3'}],
  ['visual','O que vê','Um corpo, uma roupa, uma cena bonita.',{p:SEX,s:'bal:3 lea:2 car esc:-1 can:-1',n:'ven sol',c:'5 7'}],
  ['poder','Jogo de poder','Quem cede, quem manda, quem aguenta mais tempo.',{p:SEX,s:'esc:3 cap:2 car:2 lea bal:-2 pei:-1 gem:-1',n:'plu:3 mar sat',c:'8:2'}],
  ['novidade','Novidade','O sítio novo, a primeira vez, o que nunca fizeram.',{p:SEX,s:'sag:3 aqu:3 gem car tou:-2 can:-1 cap:-1 vir:-1',n:'ura:3 jup sat:-2',c:'9 5'}],
  ['fantasia','Fantasia','A imaginação trabalha antes do corpo.',{p:SEX+' lua:1',s:'pei:4 aqu esc bal cap:-1 tou:-1 car:-1',n:'nep:3',c:'12:2'}],
  ['ser_desejada','{Sentir que a desejam|Sentir que o desejam|Sentir o desejo da outra pessoa}','Ver o efeito que causa na outra pessoa.',{p:SEX+' sol:1',s:'lea:4 bal car esc aqu:-2 vir:-1',n:'sol:2 jup',c:'5 1'}],
]);
em('desejo','tensao','escolha','geral ptolomeu4 marte');
const T='ven:3 mar:2 lua:1 c5:1 c8:1';
l('tensao_amorosa','O que cria tensão amorosa','O que faz crescer aquela inquietação de quem ainda não sabe se é correspondido.',[
  ['espera','A demora','Avançar devagar, sem nada garantido.',{p:T+' sat:1',s:'cap:3 vir:2 tou can car:-3 sag:-1',n:'sat:3 mar:-1',c:'10'}],
  ['silencio','O que fica por dizer','Olhares longos e silêncios que ambos percebem.',{p:T,s:'esc:3 pei:2 can cap gem:-3 sag:-1',n:'plu nep mer:-1',c:'8 12'}],
  ['provocacao','A provocação','Picardias, respostas rápidas, riso com segundas intenções.',{p:T+' mer:2',s:'gem:3 sag:2 lea car aqu cap:-1 can:-1 pei:-1',n:'mer:2 jup mar',c:'3 5'}],
  ['proibido','O difícil de ter','Alguém que não devia, ou que não se deixa apanhar.',{p:T,s:'esc:2 car:2 aqu:2 pei can:-1 vir:-1 tou:-2 bal:-1',n:'plu:2 ura:2 ven:-1',c:'8 12'}],
  ['ternura','A ternura inesperada','Um cuidado que não se pedia, vindo da pessoa certa.',{p:T+' lua:1',s:'can:3 vir:2 tou pei aqu:-1 car:-1 sag:-1',n:'lua:2 ven',c:'4 6'}],
  ['sonho','O que imagina','A história que já existe na cabeça antes de existir cá fora.',{p:T,s:'pei:3 bal:2 lea can cap:-1 vir:-1 tou:-1',n:'nep:3',c:'12 5'}],
  ['disputa','A disputa','Ter de conquistar, ou ver que outros também querem.',{p:T+' sol:1',s:'car:3 lea:3 esc cap pei:-2 aqu:-1 gem:-1',n:'mar:2 sol plu',c:'1 5'}],
]);
l('tensao_sexual','O que cria tensão sexual','O que carrega o ar entre duas pessoas.',[
  ['olhar','Um olhar que não desvia','Sem uma palavra.',{p:SEX,s:'esc:4 lea pei gem:-2 vir:-1',n:'plu:2',c:'8'}],
  ['quase','O quase toque','Perto demais, sem ninguém se mexer.',{p:SEX,s:'tou:3 cap:2 can vir sag:-2 car:-1',n:'sat ven:2',c:'2'}],
  ['duelo','O confronto','Duas vontades fortes que não cedem.',{p:SEX,s:'car:4 sag cap esc bal:-2 pei:-1 can:-1',n:'mar:2 plu',c:'1'}],
  ['segredo','O segredo','Saber uma coisa que mais ninguém na sala sabe.',{p:SEX,s:'esc:2 pei:2 cap gem:2 sag:-1 car:-1',n:'nep plu mer',c:'12:2 8'}],
  ['surpresa','O inesperado','Quando acontece sem estar previsto.',{p:SEX+' mar:4',s:'aqu:3 car:3 sag lea tou:-2 cap:-2 can:-1',n:'ura:3 mar:2 sat:-2',c:'1 8'}],
  ['seducao','A sedução com estilo','Um ambiente, um elogio bem dito, tempo para apreciar.',{p:SEX,s:'bal:4 lea:2 tou car:-1 vir:-1',n:'ven:3 jup',c:'7 5'}],
  ['confianca','Baixar a guarda','O momento em que alguém deixa cair a defesa.',{p:SEX+' lua:2',s:'can:3 pei:2 vir:2 esc aqu:-2 lea:-1',n:'lua nep sat',c:'4 8'}],
]);
l('apaga','O que lhe corta o desejo','O que desliga mais depressa.',[
  ['pressa','Pressa','Sem preparação, sem tempo.',{p:SEX,s:'tou:3 can:2 bal cap car:-3 sag:-1',n:'ven sat mar:-1',c:'2'}],
  ['previsivel','Previsibilidade','Sempre igual.',{p:SEX+' mer:2',s:'gem:4 sag:2 aqu lea tou:-2 cap:-2 can:-1',n:'mer:2 jup:2 ura sat:-1',c:'3 5'}],
  ['descuido','Falta de cuidado','Desarrumação, cheiros, desmazelo.',{p:SEX,s:'vir:4 bal:2 cap sag:-2 pei:-1',n:'mer ven sat',c:'6'}],
  ['distancia','Distância emocional','Corpo presente e cabeça longe.',{p:SEX+' lua:2',s:'agua:2 can esc lea aqu:-2 gem:-1',n:'lua:2 plu',c:'4 8'}],
  ['critica','Crítica','Uma observação no momento errado.',{p:SEX+' sol:1',s:'lea:3 can car pei sag:-1 aqu:-1 cap:-1',n:'sol nep',c:'1 5'}],
  ['vulgaridade','Vulgaridade','Falta de gosto ou de respeito.',{p:SEX,s:'bal:3 vir cap pei esc:-1 car:-1 sag:-2',n:'ven:2 sat mar:-1',c:'7'}],
  ['cobranca','Cobrança','Ciúme, pressão, obrigação.',{p:SEX,s:'aqu:3 sag:3 gem:2 esc:-1 can:-1',n:'ura:2 jup plu:-1',c:'11 9'}],
]);
em('desejo','viver','sociossexual','marte geral');
e('desejo_forca','Força do desejo','O desejo aparece de vez em quando','O desejo está quase sempre presente',{p:'mar:3 ven:2 sol:1 c8:1 lua:1',s:'fogo esc:3 car tou lea vir:-1 aqu:-1 gem:-1 pei:-1',n:'plu:2 mar:2 jup sat:-2 nep:-1',c:'5 8 1',conceito:'sinaisdesejo'});
e('sexo_afeto','Sexo e afeto','Separa bem sexo e sentimento','Precisa de ligação para desejar',{p:'mar:2 ven:3 lua:2 c8:1',s:'can:3 pei vir:2 cap tou esc bal sag:-3 aqu:-2 gem:-2 car:-1',n:'lua ven sat ura:-2 jup:-1 mar:-1',c:'4 7 5:-1 9:-1'});
e('novidade','Novidade','Prefere o que já conhece e resulta','Quer experimentar',{p:SEX,s:'aqu:3 sag:3 gem:2 esc tou:-3 can:-2 cap:-1 vir:-1',n:'ura:3 jup sat:-2',c:'9 5 11 4:-1',direcao:'marte autor'});
e('conduzir','Conduzir','Prefere deixar-se conduzir','Prefere conduzir',{p:'mar:3 ven:2 c8:2',s:'car:3 lea:2 cap esc:3 sag pei:-3 bal:-2 can:-1 vir:-1',n:'mar:2 plu sol nep:-2 ven:-1',c:'8 1 5 12:-1',conceito:'escolha'});
e('ritmo','Ritmo','Lento, com tempo','Rápido, de impulso',{p:'mar:3 ven:1 asc:1',s:'fogo:2 car:2 gem tou:-3 cap:-1 can:-1 pei:-1 vir:-1',n:'mar ura:2 jup sat:-3 ven:-1',c:'1',conceito:'escolha'});
e('ousadia','Ousadia','Só em privado, sem testemunhas','Gosta do risco de {ser apanhada|ser apanhado|alguém ver}',{p:SEX,o:'gem sag esc car lea bal pei aqu can tou cap vir',n:'ura:2 plu mar sat:-2',c:'5 8 11 4:-1',conceito:'autor'});

// ───────────── VÍNCULO
em('vinculo','seguranca','vinculacao autor','autor geral');
l('medo_amor','O maior medo no amor','Por ordem.',[
  ['abandono','{Ser deixada|Ser deixado|Perder a pessoa}','Que a outra pessoa vá embora.',{p:'lua:3 ven:2 sat:1',s:'can:3 pei:2 tou bal aqu:-2 sag:-1',n:'sat plu lua',c:'4'}],
  ['traicao','{Ser traída|Ser traído|Uma traição}','Descobrir uma mentira.',{p:'ven:3 lua:2 mar:1 c8:1',s:'esc:4 tou lea cap gem:-1 sag:-2',n:'plu:3 nep',c:'8'}],
  ['prisao','Perder a liberdade','Ficar sem espaço para si.',{p:'ven:3 lua:2 dsc:1',s:'aqu:3 sag:3 gem car can:-2 tou:-1 bal:-1',n:'ura:3 jup',c:'9 11'}],
  ['falha','Não ser suficiente','Que vejam os seus defeitos e desistam.',{p:'lua:2 ven:3 sat:2',s:'vir:4 cap:2 can sag:-2 car:-1 lea:-1',n:'sat:3 jup:-2',c:'6 12'}],
  ['invisivel','Deixar de ser especial','Passar a fazer parte da mobília.',{p:'ven:3 sol:2 lua:1',s:'lea:4 bal tou vir:-1 aqu:-2',n:'sol jup',c:'5'}],
  ['exposicao','{Ficar exposta|Ficar exposto|A exposição}','Abrir-se e usarem isso contra si.',{p:'lua:3 ven:2 sat:1 c8:1',s:'esc:2 cap:3 aqu:2 vir gem:-1 pei:-2 can:-1',n:'sat plu jup:-1',c:'8 12'}],
  ['fusao','Perder-se na outra pessoa','Deixar de saber onde acaba uma e começa a outra.',{p:'ven:3 lua:2 dsc:2',s:'pei:3 bal:3 gem cap:-1 tou:-1 esc:-1',n:'nep:3',c:'7 12'}],
]);
e('ansiedade_vinculo','Medo de perder','Sente a relação segura','Preocupa-se com perder a pessoa',{p:'lua:3 sat:2 ven:1',o:'can esc pei tou bal vir lea cap gem car sag aqu',n:'sat:2 plu:2 nep jup:-2',c:'8 4 12 9:-1',direcao:'autor luaplutao luasaturno venussaturno'});
e('evitamento','Dificuldade em abrir-se','Abre-se e deixa que cuidem de si','Protege-se e conta pouco com os outros',{p:'lua:3 ven:2 sat:2',o:'esc cap aqu vir tou lea car sag bal gem can pei',n:'sat:2 ura:2 plu ven:-1 jup:-1 nep:-1',c:'8 12 7:-1',direcao:'autor luasaturno luaurano venussaturno'});
e('fusao','Fusão','Mantém o "eu" e o "tu" separados','Vive a relação como "nós"',{p:LIG+' sol:1',o:'pei can esc tou bal lea cap vir sag gem aqu car',n:'nep:2 plu ven ura:-2 sat:-1',c:'7 12 1:-1',direcao:'autor luaneptuno luaplutao luaurano'});
e('ciume','Ciúme','Raramente sente ciúme','Sente ciúme com facilidade',{p:'ven:3 lua:2 mar:2 dsc:1 c8:1',o:'esc tou can lea cap pei bal gem car sag aqu vir',n:'plu:3 mar jup:-2 ura:-1',c:'8 7',conceito:'ciume autor',direcao:'autor venusplutao ptolomeu4'});
em('vinculo','continuar','autor','autor geral');
e('preservar','Vontade de preservar','Se não resulta, segue em frente','Luta pela relação e não larga à primeira',{p:'ven:3 lua:2 sat:2 mar:1',s:'fixo tou:2 cap:2 can:2 esc:2 gem:-2 sag:-2 car:-2 aqu:-1',n:'sat:2 plu ura:-3',c:'7 4 8 9:-1',direcao:'ptolomeualma ptolomeu4 venusplutao'});
e('compromisso','Compromisso','Prefere não prometer','Decide e assume',{p:'ven:3 sat:3 dsc:1 lua:1',s:'terra cap:3 tou can vir gem:-2 sag:-2 aqu:-1 pei:-1',n:'sat:3 ura:-3 nep:-1',c:'7:2 10 5:-1',direcao:'ptolomeu4 venussaturno venusurano'});
e('exclusividade','Exclusividade','Sente atração por várias pessoas','Quando escolhe, deixa de ver o resto',{p:'ven:3 mar:2 dsc:1 c8:1',s:'esc:3 cap:2 tou:2 can:2 vir gem:-3 sag:-3 aqu:-2 car:-1 bal:-1',n:'sat:2 plu ura:-2 jup:-2',c:'7 8 5:-1',conceito:'sociossexual autor',direcao:'venussaturno venusurano marte'});
e('esperanca','Esperança na relação','Larga quando deixa de ver futuro','Continua a acreditar quando está difícil',{p:'ven:3 jup:2 lua:2',s:'pei:3 sag:2 can lea:2 bal car vir:-3 cap:-2 esc:-1 aqu:-1',n:'jup:3 nep:2 sat:-2',c:'11 9 12 5 7',direcao:'venusneptuno lilly'});
e('desligar','Facilidade em desligar','Leva muito tempo a largar','Aceita o fim e reorganiza-se depressa',{p:'lua:3 ven:3 mar:1',s:'sag:3 gem:3 aqu:3 car:2 esc:-3 can:-3 tou:-2 pei:-1 cap:-1 lea:-1',n:'ura:2 jup plu:-3 sat:-1 nep:-1',c:'9 11 8:-1 4:-1',direcao:'venusplutao venusurano autor'});
e('distancia','Amor à distância','Sem contacto, o sentimento esmorece','O sentimento aguenta ausência e silêncio',{p:'ven:3 lua:3 sat:1 c8:1',o:'esc cap pei can tou aqu vir bal sag gem lea car',n:'sat plu nep mar:-1',c:'8 12 3:-1',direcao:'autor venussaturno'});

// ───────────── EMOÇÕES
em('emocoes','sentir','autor','autor geral');
e('rejeicao','Medo de rejeição','Uma recusa não {a abala|o abala|abala}','Uma recusa fica a doer',{p:'lua:3 sol:2 ven:2 sat:1',o:'lea bal can pei vir esc tou gem cap car sag aqu',n:'sat:2 nep jup:-2 ura:-1',c:'12 4 7',direcao:'autor luasaturno venussaturno'});
e('controlo','Controlo emocional','Deixa ver o que sente','Controla o que mostra',{p:'lua:3 sat:2 sol:1 mer:1 asc:1',o:'esc cap vir tou aqu lea can bal car gem sag pei',n:'sat:2 plu:2 jup:-1 nep:-1 mar:-1',c:'8 10 12 5:-1'});
e('tristeza_so','Tristeza','Quando está triste, procura alguém','Quando está triste, fecha-se',{p:'lua:3 mer:2 sat:1',o:'esc cap aqu vir tou pei can lea bal car sag gem',n:'sat:2 plu:2 jup:-2 mer:-2 ven:-1',c:'8 12 3:-1 11:-1'});
e('desilusao','Sensibilidade à desilusão','Relativiza quando a realidade falha','Sofre muito quando a pessoa não é o que parecia',{p:'lua:3 ven:3 sat:1 c8:1',o:'esc pei can bal lea tou cap vir aqu sag gem car',n:'nep:3 plu sat ura:-1 jup:-1',c:'12 8',direcao:'autor venusneptuno'});
em('emocoes','bem','autor modelo','autor geral');
l('paz','O que lhe dá paz','Por ordem.',[
  ['casa','Casa e pessoas de sempre','O sítio e a gente onde não precisa de fingir.',{p:'lua:4 ven:1',s:'can:4 tou cap aqu:-2 sag:-1',n:'lua ven ura:-1',c:'4:2'}],
  ['natureza','Conforto e natureza','Boa comida, silêncio, mar ou campo.',{p:'lua:3 ven:3',s:'tou:4 can vir gem:-1 aqu:-1 lea:-1',n:'ven:2 mar:-1',c:'2:2'}],
  ['ordem','As coisas no lugar','Lista feita, casa arrumada, corpo cuidado.',{p:'lua:3 mer:2 sat:1',s:'vir:4 cap:2 pei:-1 sag:-1 car:-1',n:'sat:2 mer nep:-1',c:'6:2'}],
  ['beleza','Harmonia e beleza','Um sítio bonito, música, ninguém a discutir.',{p:'lua:2 ven:4',s:'bal:4 tou pei lea car:-1 esc:-1',n:'ven:3',c:'7 5'}],
  ['solidao','Silêncio e recolhimento','Tempo sem ninguém, a sonhar ou a rezar.',{p:'lua:4 ven:1',s:'pei:3 esc:2 cap aqu lea:-2 gem:-1',n:'nep:2 sat',c:'12:3'}],
  ['liberdade','Espaço aberto','Viajar, aprender, não ter horário.',{p:'lua:3 jup:2 ven:1',s:'sag:4 aqu:2 gem car can:-1 cap:-1 tou:-1',n:'jup:2 ura',c:'9:2 11'}],
  ['amigos','Conversa e companhia','Uma mesa com gente que se entende.',{p:'lua:3 mer:2 ven:1',s:'gem:3 aqu:2 bal:2 lea cap:-1 esc:-1',n:'mer:2 jup',c:'11:2 3'}],
]);
l('vibrar','O que {a faz|o faz|faz} vibrar','Por ordem.',[
  ['conquista','Vencer','Um objetivo difícil, uma prova superada.',{p:'mar:3 sol:3',s:'car:3 cap:3 lea esc pei:-2 bal:-1',n:'mar:2 sat',c:'10:2 1'}],
  ['palco','Brilhar','Criar, atuar, ter público.',{p:'sol:3 mar:2 jup:1',s:'lea:4 sag bal vir:-2 cap:-1 esc:-1',n:'sol:2 jup',c:'5:2 10'}],
  ['descoberta','Descobrir','Um assunto novo, um país, uma ideia.',{p:'sol:2 mar:2 jup:2 mer:2',s:'sag:3 gem:3 aqu:2 tou:-2 can:-1',n:'jup mer ura',c:'9:2 3'}],
  ['paixao','A paixão','Sentir com o corpo todo.',{p:'mar:3 sol:1 ven:3',s:'esc:4 car lea tou vir:-2 gem:-1 aqu:-1',n:'plu:2 ven',c:'8:2 5'}],
  ['causa','Mudar alguma coisa','Uma causa, um grupo, uma injustiça a corrigir.',{p:'sol:3 mar:2 jup:1',s:'aqu:4 sag pei bal tou:-1 can:-1',n:'ura:2 nep',c:'11:2'}],
  ['criar_belo','Arte e emoção','Música, cinema, algo que comova.',{p:'ven:3 sol:2 mar:1 lua:1',s:'pei:4 bal:2 can lea cap:-2',n:'nep:3 ven',c:'5 12'}],
  ['construir','Construir','Ver uma coisa sólida crescer com o seu trabalho.',{p:'sol:3 mar:2 sat:1',s:'tou:3 cap:3 vir:2 gem:-2 sag:-1 pei:-1',n:'sat:3',c:'2 6 10'}],
]);
l('acalmar','Como se acalma','O que resulta melhor depois de um mau momento.',[
  ['sos','Tempo a sós','Porta fechada até passar.',{p:'lua:4 mer:1',s:'esc:3 cap:2 aqu:2 vir lea:-1 gem:-1 bal:-1',n:'sat plu',c:'12:2 8'}],
  ['conversar','Conversar','Precisa de contar para arrumar as ideias.',{p:'lua:3 mer:3',s:'ar:2 gem:2 bal sag tou:-1 esc:-2 cap:-1',n:'mer:3',c:'3 7 11'}],
  ['mexer','Mexer-se','Correr, limpar, sair.',{p:'mar:3 lua:3',s:'car:3 sag:2 vir lea can:-1 tou:-1 pei:-1',n:'mar:3 ura',c:'6 1'}],
  ['contacto','Um abraço','Contacto e presença, sem perguntas.',{p:'lua:4 ven:2',s:'can:3 tou:3 pei:2 lea aqu:-3 vir:-1 sag:-1',n:'ven:2 lua',c:'4 2'}],
  ['distrair','Distrair-se','Séries, música, dormir, pensar noutra coisa.',{p:'lua:3 ven:2 jup:1',s:'pei:3 sag:2 gem:2 bal cap:-2 esc:-1',n:'nep:3 jup',c:'5 12'}],
],{conceito:'modelo acalmar',direcao:'lilly ptolomeualma'});

// ───────────── CONFLITO
em('conflito','reagir','modelo conflitos sensibilidades','lilly ptolomeualma');
l('gatilhos','O que mais {a magoa|o magoa|magoa} ou irrita','Por ordem.',[
  ['critica','Crítica','Apontarem-lhe um erro.',{p:'sol:2 lua:2 mer:2',s:'vir:3 lea:2 can cap sag:-2 aqu:-1',n:'sat:2 jup:-1',c:'6 10'}],
  ['exclusao','Exclusão','Ficar de fora, ninguém avisar.',{p:'lua:3 ven:3',s:'can:3 bal:2 pei:2 lea aqu:-2 cap:-1',n:'nep sat',c:'11 4 7'}],
  ['injustica','Injustiça','Ver alguém tratado de forma desigual.',{p:'sol:2 jup:2 mer:1 mar:1',s:'bal:4 aqu:2 sag:2 vir esc:-1 tou:-1 can:-1',n:'jup:2 ura',c:'7 9 11'}],
  ['controlo','Perder o controlo','Decidirem por si ou mexerem no que é seu.',{p:'mar:3 lua:2 sol:1',s:'tou:2 esc:2 car:2 aqu:2 cap pei:-2 bal:-2',n:'plu:2 ura mar',c:'8 1'}],
  ['promessa','Promessa quebrada','Dizerem que sim e falharem.',{p:'ven:2 sat:3 lua:2',s:'tou:2 cap:3 esc:2 can gem:-2 sag:-1 pei:-1',n:'sat:2 plu',c:'8 2'}],
  ['pressao','Pressão','Prazos, insistência, gente em cima.',{p:'lua:3 mar:2',s:'pei:3 tou:2 aqu gem sag cap:-2 car:-1',n:'nep ura mar:-1',c:'12'}],
  ['desrespeito','Falta de respeito','Uma humilhação em público.',{p:'sol:3 mar:2',s:'lea:4 car:2 cap esc pei:-1 gem:-1',n:'sol plu',c:'1 10'}],
]);
l('reacao','Como reage sob tensão','A primeira resposta, antes de pensar.',[
  ['ataca','Ataca','Levanta a voz e vai à luta.',{p:'mar:4 lua:1 mer:1',s:'car:4 lea:2 esc sag bal:-2 pei:-2 tou:-1',n:'mar:3 plu ven:-1',c:'1'}],
  ['cala','Cala-se','Fecha a cara e não diz porquê.',{p:'mar:3 lua:3 mer:1',s:'tou:3 cap:2 esc:2 can gem:-3 sag:-2',n:'sat:3 mer:-1',c:'12 8'}],
  ['afasta','Afasta-se','Sai de cena até a poeira assentar.',{p:'mar:3 lua:3',s:'aqu:3 pei:2 can sag gem lea:-1 esc:-1 car:-1',n:'ura:2 nep:2',c:'12 9'}],
  ['cede','Cede','Dá razão para acabar a discussão.',{p:'mar:3 ven:2 lua:1',s:'pei:3 bal:3 can vir car:-3 esc:-2 lea:-1',n:'nep:2 ven:2 mar:-2 plu:-1',c:'7 1:-1'}],
  ['negoceia','Negoceia','Procura um meio-termo e argumenta.',{p:'mer:3 mar:2 ven:2',s:'bal:4 gem cap vir car:-2 esc:-1',n:'ven mer:2 mar:-1',c:'7 3'}],
  ['direto','Fala diretamente','Diz o que {a incomoda|o incomoda|incomoda}, com calma.',{p:'mer:3 mar:3 sol:1',s:'sag:3 cap vir car aqu pei:-2 can:-2 bal:-1',n:'mer jup sol nep:-2',c:'3 9'}],
  ['ironiza','Ironiza','Uma frase cortante em vez de gritos.',{p:'mer:4 mar:2',s:'gem:3 vir:2 aqu:2 esc:2 tou:-1 can:-1 pei:-1',n:'ura plu mer',c:'3 8'}],
]);
e('zanga','Intensidade da zanga','Pouco {a tira|o tira|tira} do sério','A zanga vem com força',{p:'mar:3 lua:2 sol:1',s:'car:3 esc:3 lea:2 sag cap bal:-3 pei:-2 gem:-1 vir:-1 tou:-1',n:'mar:3 plu:2 ura ven:-2',c:'1 8',direcao:'ptolomeualma geral'});
e('orgulho','Orgulho','Reconhece o erro com facilidade','Custa-lhe dar o braço a torcer',{p:'sol:3 mar:2 asc:1 mer:1',s:'fixo lea:3 tou:2 cap:2 esc:2 car aqu pei:-3 vir:-1 bal:-2 gem:-2',n:'sol plu sat nep:-2 ven:-1',c:'1 10 12:-1',direcao:'ptolomeualma geral'});
em('conflito','reparar','autor','autor geral');
l('pazes','Como faz as pazes','Por ordem.',[
  ['desculpa','Pede desculpa','Diz as palavras.',{p:'ven:3 mer:2 sol:1',s:'bal:2 vir:2 pei:3 sag lea:-2 tou:-1 esc:-1 cap:-1',n:'ven nep plu:-1',c:'7'}],
  ['gesto','Faz um gesto','Café, presente, uma mão no ombro.',{p:'ven:3 mar:2 lua:1',s:'tou:3 lea:3 cap:2 can gem:-2 aqu:-1',n:'ven:2 jup',c:'2 5'}],
  ['explica','Explica-se','Quer que se perceba tudo o que aconteceu.',{p:'mer:4 ven:1',s:'gem:3 vir:3 aqu:2 bal tou:-1 car:-1 pei:-1',n:'mer:3',c:'3'}],
  ['nada','Segue como se nada fosse','A zanga passou, vamos embora.',{p:'mar:3 lua:2 ven:1',s:'car:3 sag:3 gem aqu esc:-3 can:-2 vir:-1',n:'jup:2 ura sat:-1',c:'9 1'}],
  ['espera','Espera que venham','Precisa que a outra pessoa dê o primeiro passo.',{p:'mar:2 lua:3 ven:2',s:'esc:3 can:3 tou:2 lea cap sag:-3 car:-1 gem:-1',n:'plu sat:2 jup:-1',c:'8 12 4'}],
],{conceito:'modelo desculpas',direcao:'lilly ptolomeualma'});
e('perdoar','Perdoar','Custa-lhe perdoar','Perdoa com facilidade',{p:'lua:3 ven:2 mar:2',o:'pei bal sag gem can lea aqu car cap tou vir esc',n:'jup:2 nep:2 ven plu:-3 sat:-1',c:'12 7 8:-1'});
e('esquecer','Esquecer','Fica a remoer as discussões','Passa à frente das discussões',{p:'lua:3 mer:2 mar:1',o:'sag gem car aqu bal lea cap pei tou vir can esc',n:'jup:2 ura plu:-3 sat:-2',c:'9 8:-1 4:-1'});

// ───────────── FAMÍLIA E AMIGOS
const FAM='lua:3 c4:2 r4:2 sat:1', AMI='mer:2 ven:2 c11:2 r11:2 jup:1';
em('proximos','familia','geracoes escolha','casas saturnocasas');
l('papel_familia','O papel na família','O lugar que ocupa sem ninguém lho dar.',[
  ['cuida','Quem cuida','Lembra-se dos anos, telefona, leva a sopa.',{p:FAM,s:'can:4 pei:2 vir:2 tou aqu:-2 sag:-1 car:-1',n:'lua:2 ven nep',c:'4 6'}],
  ['pilar','O pilar','A quem todos ligam quando há um problema.',{p:FAM+' sol:1',s:'cap:4 tou:2 esc lea pei:-2 gem:-2',n:'sat:3 sol nep:-1',c:'4 10'}],
  ['mediador','Quem faz as pazes','Ouve os dois lados e baixa o tom.',{p:FAM+' ven:2',s:'bal:4 pei:2 gem car:-3 esc:-1 lea:-1',n:'ven:3 nep mar:-2',c:'7 4'}],
  ['rebelde','Quem diz não','Quebra as regras da casa e diz o que ninguém diz.',{p:FAM+' mar:2',s:'aqu:3 car:3 sag esc can:-2 bal:-2 cap:-1 vir:-1',n:'ura:3 mar plu',c:'1 11'}],
  ['alegra','Quem alegra','Conta histórias e enche a mesa.',{p:FAM+' jup:1',s:'lea:3 sag:3 gem:2 cap:-2 esc:-2 vir:-1',n:'jup:3 mer sat:-2',c:'5 4'}],
  ['distante','Quem está longe','Gosta deles, mas à distância e no seu ritmo.',{p:FAM,s:'aqu:3 sag:2 cap:2 esc can:-4 tou:-1',n:'ura:2 sat:2 plu lua:-1',c:'9 12 4:-1'}],
]);
e('raizes','Ligação à família','Faz a sua vida longe da família','A família pesa em quase tudo',{p:FAM,s:'can:4 tou:2 cap esc pei aqu:-3 sag:-3 car:-1 gem:-1',n:'lua:2 ven ura:-3 jup:-1',c:'4:2 9:-1'});
e('tradicao_familia','Herança familiar','Faz diferente do que viu em casa','Repete e honra o que aprendeu em casa',{p:'sat:3 lua:3 r4:1 sol:1',s:'cap:3 can:3 tou:2 vir aqu:-4 sag:-1 gem:-2 car:-1',n:'sat:2 lua ura:-3 plu:-2',c:'4 2 11:-1'});
e('educar','A educar','Dá liberdade','Dá regras',{p:'sat:3 c5:2 r5:1 lua:2 mar:1',s:'cap:4 vir:2 tou esc lea sag:-3 aqu:-2 gem:-2 pei:-2',n:'sat:3 plu jup:-2 nep:-1 ura:-1',c:'10 6',conceito:'escolha'});
em('proximos','amigos','amizade','casas geral');
l('amizade','O que procura num amigo','As seis funções da amizade, por ordem.',[
  ['companhia','Companhia divertida','Rir, sair, fazer coisas.',{p:AMI,s:'sag:3 lea:2 gem:3 bal cap:-2 esc:-2 can:-1',n:'jup:3 ven sat:-2',c:'5 11'}],
  ['ajuda','Ajuda','Aparece quando é preciso.',{p:AMI+' sat:1',s:'vir:3 cap:2 tou:2 can sag:-1 gem:-1 lea:-1',n:'sat:2 mar',c:'6 2'}],
  ['intimidade','Intimidade','Poder contar tudo.',{p:AMI+' lua:2',s:'esc:4 can:2 pei:2 aqu:-2 sag:-1 gem:-1',n:'plu:2 lua:2',c:'8 4'}],
  ['lealdade','Lealdade','Continua lá daqui a vinte anos.',{p:AMI+' sat:2',s:'fixo tou:2 cap:2 esc gem:-2 sag:-1 pei:-1',n:'sat:3 ura:-2',c:'10 2'}],
  ['apreco','Apreço','Alguém que vê as suas qualidades e o diz.',{p:AMI+' sol:2',s:'lea:4 bal:2 car vir:-1 esc:-1 aqu:-2',n:'sol:3 ven',c:'5 1'}],
  ['apoio','Apoio nos dias maus','Uma presença que acalma.',{p:AMI+' lua:2',s:'pei:3 can:3 bal vir car:-2 aqu:-1 sag:-1',n:'nep:2 ven',c:'12 4'}],
]);
l('lugar_grupo','O lugar no grupo','O que faz sem dar por isso.',[
  ['organiza','Organiza','Marca, reserva, lembra.',{p:AMI+' sat:1 mar:1',s:'cap:3 vir:3 car lea pei:-2 sag:-1 gem:-1',n:'sat:2 mar',c:'10 6'}],
  ['anima','Anima','Puxa pela conversa e pela festa.',{p:AMI+' sol:2',s:'lea:4 sag:3 gem car cap:-2 vir:-2 esc:-1',n:'jup:2 sol:2 sat:-2',c:'5 1'}],
  ['escuta','Escuta','É com quem os outros desabafam.',{p:AMI+' lua:2',s:'can:3 pei:3 esc tou lea:-2 car:-2 sag:-1',n:'nep:2 lua',c:'12 4'}],
  ['liga','Liga as pessoas','Apresenta uns aos outros e desfaz mal-entendidos.',{p:AMI,s:'bal:4 gem:3 aqu esc:-2 cap:-1 tou:-1',n:'ven:2 mer:2',c:'7 3 11'}],
  ['provoca','Provoca','Põe a questão que ninguém queria.',{p:AMI+' mar:2',s:'car:2 aqu:3 esc:2 sag bal:-2 can:-2 tou:-1',n:'ura:2 mar:2 plu',c:'9 8'}],
  ['observa','Observa','Fala pouco e percebe tudo.',{p:AMI+' sat:1',s:'esc:3 vir:2 cap:2 aqu lea:-3 gem:-2 sag:-2',n:'sat:2 plu:2 jup:-1',c:'12 8'}],
],{conceito:'escolha'});
e('circulo','Círculo de amigos','Poucos e de sempre','Muitos e variados',{p:AMI+' asc:1',s:'gem:3 sag:3 aqu:3 lea bal:2 esc:-3 cap:-3 can:-2 tou:-2 vir:-1',n:'jup:3 ura mer sat:-3 plu:-1',c:'11:2 3 12:-1',conceito:'escolha'});
e('manter_amigos','Manter contacto','Pode passar meses sem falar','Está sempre em contacto',{p:'mer:3 lua:2 ven:2 c11:1',s:'gem:3 can:3 bal:2 vir lea aqu:-3 sag:-2 cap:-2 esc:-2',n:'mer:2 lua ven ura:-2 sat:-1',c:'3 11 12:-1',conceito:'escolha'});

// ───────────── TRABALHO E DINHEIRO
const TRA='sol:2 mar:2 sat:1 mc:2 r10:2 c6:1';
em('trabalho','fazer','riasec','ptolomeu4a casas');
l('vocacao','O trabalho que combina','Os seis tipos de interesse de Holland, por ordem.',[
  ['pratico','Prático','Mãos, máquinas, terra, corpo. Ver o resultado ao fim do dia.',{p:TRA+' mar:3',s:'tou:3 car:2 cap:2 vir esc gem:-2 bal:-2 aqu:-1 pei:-1',n:'mar:3 sat nep:-2',c:'6 2'}],
  ['investigar','Investigar','Perceber como funciona, analisar, provar.',{p:TRA+' mer:3',s:'vir:3 aqu:3 esc:3 gem lea:-2 tou:-1 bal:-1 car:-1',n:'mer:2 ura:2 plu sat ven:-1',c:'9 8 3'}],
  ['criar','Criar','Imagem, palavra, música, palco. Fazer o que não existia.',{p:TRA+' ven:3',s:'pei:3 lea:3 bal:3 cap:-3 vir:-2 car:-1',n:'ven:2 nep:3 ura sat:-1',c:'5:2 12'}],
  ['ajudar','Cuidar e ensinar','Formar, tratar, acompanhar pessoas.',{p:TRA+' lua:3 jup:1',s:'can:3 pei:3 vir bal sag cap:-2 car:-1 aqu:-1 esc:-1',n:'lua:2 nep jup ven',c:'6 4 7'}],
  ['liderar','Liderar e convencer','Vender, negociar, decidir, abrir caminho.',{p:TRA+' jup:1',s:'lea:3 car:3 sag:3 cap pei:-3 vir:-3 can:-1',n:'sol:2 mar:2 jup plu nep:-1',c:'10 1'}],
  ['organizar','Organizar','Contas, prazos, processos, tudo no sítio.',{p:TRA+' mer:2 sat:1',s:'vir:3 cap:4 tou:3 sag:-3 pei:-2 car:-2 aqu:-1',n:'sat:3 mer ura:-2 nep:-2',c:'6 2'}],
]);
l('motor_trabalho','O que dá energia no trabalho','Por ordem.',[
  ['autonomia','Autonomia','Decidir como e quando.',{p:TRA,s:'aqu:4 sag:2 car:2 gem can:-2 vir:-1 bal:-1 tou:-1',n:'ura:3 mar sat:-1',c:'1 11 9'}],
  ['reconhecimento','Reconhecimento','Ver o nome no que fez.',{p:TRA+' sol:3',s:'lea:4 cap car bal vir:-2 pei:-1 aqu:-2',n:'sol:3 jup',c:'10:2 5'}],
  ['equipa','Boa equipa','Gente com quem se está bem.',{p:TRA+' ven:3',s:'bal:4 can:2 pei gem car:-2 esc:-2 cap:-1',n:'ven:3 jup',c:'7 11'}],
  ['desafio','Desafio','Um problema difícil e um prazo.',{p:TRA+' mar:3',s:'car:3 esc:3 cap sag tou:-2 pei:-2 can:-1 bal:-1',n:'mar:3 plu:2 ven:-1',c:'8 1 10'}],
  ['estabilidade','Estabilidade','Contrato, horário e ordenado certos.',{p:TRA+' lua:2',s:'tou:4 cap:2 can:2 vir:2 sag:-3 aqu:-2 gem:-1 car:-1',n:'sat:3 ura:-3',c:'2 6 4'}],
  ['proposito','Propósito','Saber que serve para alguma coisa.',{p:TRA+' jup:2',s:'pei:3 aqu:2 sag:2 vir:2 tou:-2 lea:-1',n:'nep:3 jup',c:'9 11 12'}],
],{conceito:'escolha'});
e('chefia','Relação com a autoridade','Trabalha bem com quem manda','Custa-lhe receber ordens',{p:'sol:3 mar:3 sat:2 r10:1',s:'aqu:4 car:3 lea:2 sag esc vir:-3 can:-2 pei:-2 bal:-2 tou:-1',n:'ura:3 plu:2 mar sat:-1 nep:-1',c:'1 10 6:-1',conceito:'escolha',direcao:'saturnocasas geral'});
e('lugar_trabalho','Lugar do trabalho','O trabalho fica no seu canto','O trabalho ocupa quase tudo',{p:'sat:3 sol:2 mar:2 mc:2 r10:1',s:'cap:4 vir:3 esc car pei:-2 bal:-1 can:-2 sag:-2 gem:-1',n:'sat:3 plu mar ven:-1 nep:-2',c:'10:2 6:2 5:-1 4:-1',conceito:'escolha',direcao:'saturnocasas geral'});
em('trabalho','dinheiro','dinheiro','ptolomeu4a casas');
const DIN='ven:3 c2:2 r2:2 jup:1 sat:1 lua:1';
l('dinheiro','O que o dinheiro significa','Por ordem.',[
  ['protecao','Proteção','Uma almofada para o que possa correr mal.',{p:DIN,s:'can:3 cap:3 vir:2 tou:2 sag:-3 lea:-1 aqu:-1',n:'sat:3 plu jup:-2',c:'2 4 8'}],
  ['liberdade','Liberdade','Poder dizer que não e ir embora.',{p:DIN,s:'sag:3 aqu:3 gem:2 car can:-2 tou:-1 cap:-1',n:'ura:3 jup',c:'9 11'}],
  ['estatuto','Estatuto','A prova do que conseguiu.',{p:DIN+' sol:2',s:'lea:4 cap:2 esc car pei:-2 aqu:-2 vir:-1',n:'sol:3 plu jup',c:'10 1'}],
  ['prazer','Prazer','Boa mesa, viagens, coisas bonitas.',{p:DIN,s:'tou:3 bal:3 lea:2 sag vir:-2 cap:-2 esc:-1',n:'ven:3 jup:2 sat:-2',c:'5 2'}],
  ['partilha','Partilha','Serve para dar. Ligar-lhe demais incomoda.',{p:DIN,s:'pei:4 aqu:2 can sag tou:-2 cap:-2 esc:-1',n:'nep:3 jup ven',c:'12 11'}],
]);
e('poupar','Gastar ou poupar','Gasta com gosto','Poupa e faz contas',{p:DIN,s:'cap:4 vir:4 tou:2 can esc sag:-4 lea:-3 bal:-1 car:-2 pei:-1',n:'sat:3 plu jup:-3 nep:-1',c:'2 5:-1'});
e('risco_dinheiro','Risco com dinheiro','Prefere o certo','Arrisca para ganhar mais',{p:DIN+' mar:2',s:'sag:4 car:3 lea:2 gem aqu tou:-3 vir:-3 cap:-2 can:-2',n:'jup:3 ura:2 mar sat:-3',c:'8 5 2:-1',conceito:'escolha'});

// ───────────── COMUNICAR E APRENDER
const FALA='mer:4 c3:1 r3:2 asc:1', PENSA='mer:4 r3:1 lua:1 jup:1';
em('mente','falar','comunicar','casas ptolomeualma');
l('comunicar','Como comunica','Os seis estilos, por ordem.',[
  ['expressiva','Expressividade','Fala muito, conta bem, ocupa a conversa.',{p:FALA+' sol:1',s:'gem:3 sag:3 lea:3 esc:-2 cap:-2 vir:-1 tou:-2',n:'jup:2 mer sol sat:-2',c:'3 1 5'}],
  ['precisa','Precisão','Vai ao ponto, com ordem e factos.',{p:FALA+' sat:1',s:'vir:4 cap:3 aqu esc pei:-3 sag:-1 lea:-1 can:-1',n:'sat:3 mer nep:-2',c:'6 10'}],
  ['combativa','Combate','Contraria, corta, gosta de ganhar a discussão.',{p:FALA+' mar:2',s:'car:4 esc:3 sag lea bal:-3 pei:-2 can:-1 tou:-1',n:'mar:3 plu ura ven:-2',c:'1 8'}],
  ['curiosa','Perguntas','Quer saber porquê e não larga uma ideia.',{p:FALA+' jup:1',s:'aqu:3 gem:3 vir sag:2 tou:-3 can:-1 cap:-1',n:'ura:2 mer:2 jup',c:'9 3'}],
  ['emotiva','Emoção','Fala do que sente, e nota-se na voz.',{p:FALA+' lua:3',s:'can:4 pei:3 esc lea aqu:-3 cap:-2 vir:-1 gem:-1',n:'lua:2 nep:2 sat:-2',c:'4 12'}],
  ['sedutora','Charme','Escolhe as palavras a pensar no efeito.',{p:FALA+' ven:3',s:'bal:4 lea:2 tou gem vir:-1 car:-2 sag:-2 aqu:-1',n:'ven:3 nep plu',c:'7 5'}],
]);
e('escutar','Falar ou ouvir','Fala mais do que ouve','Ouve mais do que fala',{p:FALA+' lua:2 sol:1',s:'pei:2 esc:3 tou:2 can:2 cap:2 vir lea:-3 gem:-3 sag:-3 car:-2',n:'sat:2 nep mer:-1 jup:-2 mar:-1',c:'12 8 3:-1 1:-1',conceito:'escolha'});
em('mente','aprender','escolha','casas ptolomeualma');
l('aprender','Como gosta mais de aprender','Fala de gosto. Seguir a forma preferida não mostrou dar melhores resultados.',[
  ['ler','Ler e pesquisar','Só, com tempo e boas fontes.',{p:PENSA+' sat:1',s:'vir:3 esc:3 cap aqu:2 lea:-2 car:-2 sag:-1',n:'sat:2 mer plu',c:'12 9'}],
  ['fazer','Fazer','Experimentar, errar, repetir.',{p:PENSA+' mar:3',s:'car:4 tou:2 sag lea bal:-2 pei:-1 aqu:-1',n:'mar:3 ura',c:'1 6'}],
  ['conversar','Conversar','Discutir ideias com alguém.',{p:PENSA+' ven:2',s:'gem:3 bal:4 sag lea esc:-2 cap:-2 tou:-1',n:'mer:2 ven:2',c:'3 7 11'}],
  ['panorama','Ver o quadro todo','Primeiro o porquê, depois os pormenores.',{p:PENSA+' jup:2',s:'sag:4 aqu:3 pei vir:-3 tou:-1 can:-1',n:'jup:3 ura',c:'9:2'}],
  ['passos','Passo a passo','Uma coisa de cada vez, por ordem.',{p:PENSA+' sat:2',s:'tou:3 cap:3 vir:3 sag:-3 aqu:-1 pei:-2 gem:-2',n:'sat:3 ura:-2',c:'6 2'}],
  ['historias','Histórias e imagens','Lembra-se do que comoveu.',{p:PENSA+' lua:3',s:'pei:4 can:3 lea vir:-1 cap:-2 aqu:-1 car:-1',n:'nep:3 lua',c:'5 4 12'}],
],{conceito:'aprender'});
e('foco','Concentração','Salta entre assuntos','Fica num assunto até ao fim',{p:'mer:3 sat:2 mar:2',s:'esc:3 tou:3 cap:3 vir:2 gem:-4 sag:-3 pei:-2 car:-2 aqu:-1',n:'sat:3 plu:2 ura:-2 nep:-2 jup:-1',c:'8 6 3:-1'});
e('pensar','Maneira de pensar','Lógica e factos','Intuição e imagens',{p:'mer:3 lua:3',s:'pei:4 can:3 esc sag lea vir:-3 cap:-2 aqu:-2 gem:-2 tou:-1',n:'nep:3 lua sat:-2 mer:-1',c:'12 4 6:-1'});
e('opiniao','Firmeza nas ideias','Muda de opinião com bons argumentos','Defende a sua até ao fim',{p:'mer:3 sol:2 mar:1',s:'fixo tou:2 esc:2 lea:2 cap car gem:-3 bal:-3 pei:-2 vir:-1',n:'plu:2 sat mar mer:-1 nep:-1',c:'8 1 3:-1'});

// ───────────── VALORES
em('valores','importa','valores tracosvalores modelo','lilly ptolomeualma');
l('valores','O que põe em primeiro lugar','Os quatro grupos de valores do documento de base.',[
  ['autonomia','Autonomia e novidade','Escolher o próprio caminho.',{p:'sol:3 jup:2 mar:1 asc:1',s:'aqu:3 sag:3 gem:2 car can:-2 tou:-1 cap:-1 vir:-1',n:'ura:3 jup sat:-2',c:'9 1 11'}],
  ['sucesso','Sucesso e poder','Chegar longe e ter peso nas decisões.',{p:'sol:3 mar:2 sat:1 mc:2',s:'cap:3 lea:3 esc:2 car:2 pei:-3 vir:-1 aqu:-1',n:'plu sol sat nep:-2',c:'10:2 1 12:-1'}],
  ['seguranca','Segurança e tradição','Estabilidade, família, o que já provou resultar.',{p:'sol:2 lua:3 sat:2',s:'tou:3 can:3 cap:2 vir sag:-2 aqu:-3 gem:-1',n:'sat:2 ura:-3',c:'4 2 9:-1'}],
  ['cuidado','Cuidado e justiça','O bem dos outros antes do seu.',{p:'sol:2 lua:2 ven:2 jup:1',s:'pei:3 bal:2 aqu:2 can vir:2 car:-2 cap:-2 esc:-1 lea:-1',n:'nep:2 jup ven plu:-1 mar:-1',c:'6 11 12'}],
]);
l('desejos','O que mais deseja na vida','Os sete desejos do documento de base.',[
  ['proximidade','Proximidade','Ter com quem partilhar.',{p:'lua:3 ven:3 dsc:1',s:'can:3 bal:3 pei tou aqu:-2 cap:-1 sag:-1',n:'ven lua ura:-1',c:'7:2 4'}],
  ['reconhecimento','Reconhecimento','Que vejam o que vale.',{p:'sol:4 mc:2 ven:1',s:'lea:4 cap:2 car vir:-1 pei:-2 aqu:-1',n:'sol jup',c:'10:2 5'}],
  ['autonomia','Autonomia','Mandar na própria vida.',{p:'sol:3 mar:2 asc:1',s:'aqu:4 car:2 sag:2 cap can:-2 bal:-2 pei:-1',n:'ura:3 mar',c:'1 11'}],
  ['seguranca','Segurança','Chão firme debaixo dos pés.',{p:'lua:3 ven:1 sat:2 sol:1',s:'tou:4 can:2 cap:2 vir sag:-2 car:-1 aqu:-2',n:'sat:2 ura:-2',c:'2:2 4'}],
  ['ajuda','Ajudar','Ser útil a alguém.',{p:'sol:2 lua:3 ven:1 mer:1',s:'vir:4 pei:3 can lea:-1 car:-2 sag:-1',n:'nep:2',c:'6:2 12'}],
  ['diversao','Diversão','Aproveitar.',{p:'jup:2 ven:3 sol:2',s:'sag:3 lea:3 gem:2 tou cap:-3 vir:-2 esc:-1',n:'jup:3 ven sat:-2',c:'5:2'}],
  ['mudanca','Mudança','Não ficar a mesma pessoa.',{p:'sol:3 mar:1 lua:1 jup:1',s:'esc:3 gem:2 sag:2 aqu:2 tou:-3 cap:-1 can:-1',n:'plu:2 ura:2 sat:-1',c:'8:2 9'}],
]);
em('valores','sentido','autor','autor geral');
e('missao','Sentido de missão','Vive sem precisar de um grande propósito','Sente que veio fazer algo importante',{p:'sol:3 sat:2 jup:2 mc:2',o:'cap aqu esc sag pei vir can lea car tou bal gem',n:'sat:2 plu jup nep',c:'10:2 9 11'});
e('maturidade','Seriedade','Leva a vida com leveza','Leva a vida a sério desde cedo',{p:'sol:3 lua:3 sat:2',o:'cap esc vir aqu pei tou can sag bal lea gem car',n:'sat:3 plu jup:-2',c:'10 12 5:-2'});
e('espiritual','Procura espiritual','Confia no que se vê e se toca','Procura o que está para lá do visível',{p:'jup:3 lua:2 sol:2',o:'pei esc sag aqu cap can vir bal gem lea tou car',n:'nep:3 jup plu sat:-1',c:'12:2 9:2 8 2:-1'});
e('idade_alma','Idade da alma','Alma nova: quer experimentar','Alma velha: procura sentido',{p:'sn:3 sat:2 sol:1 lua:1',o:'cap esc aqu pei sag vir bal can lea gem tou car',n:'sat:2 plu:2 nep:2 jup:-1 mar:-1',c:'12:2 8 9 4 1:-1 5:-1'});
e('mudar','Adaptação à mudança','Precisa de tempo para mudar','Adapta-se depressa',{p:'sol:2 lua:2 mer:2 mar:1',s:'mut:2 gem:2 sag aqu car tou:-3 esc:-1 lea:-1 can:-1 cap:-1',n:'ura:2 jup sat:-2 plu:-1',c:'9 3 11 4:-1',direcao:'ptolomeualma geral'});

// ───────────── SOCIAL
em('social','presente','modelo expressividade','lilly ptolomeualma');
e('expressao','Expressão emocional','Cara fechada, difícil de ler','Vê-se logo o que sente',{p:'lua:3 asc:2 sol:1 ven:1 mer:1',s:'fogo lea:2 car can gem pei cap:-3 esc:-2 vir:-2 aqu:-2 tou:-1',n:'jup mar lua sat:-3 plu:-1',c:'1 5 12:-1 8:-1'});
e('energia','Energia','Recetiva: acolhe, espera, adapta-se','Ativa: inicia, decide, avança',{p:'sol:3 lua:3 asc:3 ven:2 mar:2 mer:1',o:'car lea sag aqu gem cap bal vir esc tou can pei',n:'mar:2 sol ura lua:-1 ven:-1 nep:-2',c:'1 12:-1 4:-1',conceito:'autor'});
e('imagem','Cuidado com a imagem','Pouco lhe importa o que os outros veem','Cuida da imagem e do que ela diz',{p:'asc:3 ven:3 sol:2',o:'lea bal gem pei tou car can sag vir esc aqu cap',n:'ven sol jup ura:-2 sat:-1',c:'1 10 5 12:-1',conceito:'autor'});
em('social','conversa','autor','autor geral');
e('observar','Observação dos outros','Passa por cima dos pormenores','Repara em cada expressão e pormenor',{p:'mer:3 lua:2 asc:1',s:'vir:4 esc:4 bal:2 cap:2 pei can sag:-2 car:-2 lea:-1 gem:-1',n:'plu:2 sat mer jup:-1',c:'6 8 12'});
e('frontalidade','Frontalidade','Diz com rodeios, ou não diz','Diz na cara',{p:'mer:3 mar:3 sol:1',o:'car sag lea aqu cap tou vir gem can esc pei bal',n:'mar:2 jup ura nep:-2 ven:-1',c:'1 9 12:-1'});
e('falar_dos_outros','Falar dos outros','A vida alheia fica de fora','Gosta de contar e de saber novidades',{p:'mer:3 lua:1 ven:1 asc:1',o:'gem sag bal lea vir pei can aqu car esc tou cap',n:'mer:2 jup nep sat:-3',c:'3:2 11 8:-1'});
e('segredos','Guardar segredos','Acaba por contar o que lhe confiam','Leva os segredos para a cova',{p:'mer:3 lua:2 sat:2 c8:1',s:'esc:4 cap:4 tou:3 vir:2 can gem:-4 sag:-3 lea:-1 bal:-2 pei:-1',n:'sat:2 plu:2 jup:-1 mer:-1',c:'8 12 3:-1'});

// ───────────── COERÊNCIA
// Cada regra diz que dois resultados não podem aparecer juntos: [a, lado de a, b, lado de b, porquê].
// Lado 1 é alto e -1 é baixo. Quando o mapa dá os dois, o motor aproxima-os o mínimo necessário.
// Uma escala só tira conclusão a partir de 0,5 desvios-padrão, por isso com soma abaixo de 1 nunca se veem as duas.
export const LIMITE = .98;
const ESCRITAS = [
  ['necessidades.espaco',1,'fusao',1,'Quem vive a relação como "nós" não põe o espaço em primeiro lugar.'],
  ['necessidades.espaco',1,'dependencia',1,'Precisar da relação para estar bem não combina com precisar sobretudo de espaço.'],
  ['necessidades.espaco',1,'carencia',1,'Precisar de muito carinho não combina com precisar sobretudo de espaço.'],
  ['necessidades.seguranca',1,'necessidades.aventura',1,'As duas não podem ser a primeira necessidade.'],
  ['necessidades.ternura',1,'carencia',-1,'Se a ternura é o que mais precisa, não se sente bem com pouco carinho.'],
  ['necessidades.especial',1,'validacao',-1,'Precisar de se sentir especial implica ligar à opinião da outra pessoa.'],
  ['necessidades.magia',1,'idealizar',-1,'Quem precisa de romance idealiza pelo menos um pouco.'],
  ['parceiro.maturidade',1,'emocional.liberdade',1,'Procurar palavra firme não combina com sentir atração por quem não promete.'],
  ['parceiro.encanto',1,'peso_aparencia',-1,'Se a beleza vem primeiro, a aparência pesa.'],
  ['parceiro.misterio',1,'rosto_expressao',-1,'Procurar mistério não combina com preferir um rosto que mostra tudo.'],
  ['parceiro.diferenca',1,'rosto_harmonia',1,'Procurar o fora do padrão não combina com preferir a beleza clássica.'],
  ['parceiro.confianca',1,'corpo_presenca',-1,'Procurar confiança em si não combina com preferir uma presença apagada.'],
  ['emocional.constancia',1,'desinteresse.rotina',1,'A constância não pode atrair e cansar ao mesmo tempo.'],
  ['emocional.calma',1,'emocional.desafio',1,'Calma e desafio não podem ser ambos o que mais atrai.'],
  ['desinteresse.controlo',1,'fusao',1,'Quem quer viver tudo a dois não se cansa por falta de espaço.'],
  ['desinteresse.rotina',1,'novidade',-1,'Se a rotina cansa, não prefere sempre o que já conhece.'],
  ['mostrar.palavras',1,'assumir',-1,'Se mostra amor com palavras, diz o que sente.'],
  ['mostrar.toque',1,'desejo_forca',-1,'Mostrar amor pelo toque pede algum desejo de contacto.'],
  ['apaixonar',1,'recuar',1,'Apaixonar-se depressa não combina com recuar para avaliar.'],
  ['primeiro_passo',1,'recuar',1,'Avançar sem esperar não combina com recuar quando gosta.'],
  ['primeiro_passo',1,'assumir',-1,'Quem dá o primeiro passo mostra o que sente.'],
  ['assumir',1,'evitamento',1,'Dizer o que sente não combina com dificuldade em abrir-se.'],
  ['assumir',1,'controlo',1,'Dizer o que sente não combina com controlar tudo o que mostra.'],
  ['rosto_estrutura',1,'corpo_presenca',-1,'Traços marcados e presença delicada raramente formam o mesmo tipo.'],
  ['olhar_primeiro.ossatura',1,'rosto_estrutura',-1,'Se repara primeiro na ossatura, não prefere traços arredondados.'],
  ['olhar_primeiro.sorriso',1,'rosto_expressao',1,'Se repara primeiro no sorriso, não prefere um rosto fechado.'],
  ['olhar_primeiro.pele',1,'rosto_cuidado',-1,'Se repara nos pormenores da pele, o cuidado conta.'],
  ['sentidos.movimento',1,'corpo_musculo',-1,'Se o movimento prende, o tónus conta.'],
  ['sentidos.roupa',1,'peso_aparencia',-1,'Se a roupa prende, a aparência pesa.'],
  ['acende.ligacao',1,'sexo_afeto',-1,'Se a ligação lhe acende o desejo, não separa sexo e sentimento.'],
  ['acende.novidade',1,'novidade',-1,'Se o novo lhe acende o desejo, quer experimentar.'],
  ['acende.sentidos',1,'ritmo',1,'Toque lento e pressa não combinam.'],
  ['tensao_sexual.quase',1,'ritmo',1,'A tensão do quase toque precisa de tempo.'],
  ['tensao_sexual.confianca',1,'sexo_afeto',-1,'Se a tensão nasce da confiança, sexo e afeto andam juntos.'],
  ['tensao_sexual.surpresa',1,'novidade',-1,'Se o inesperado cria tensão, a novidade conta.'],
  ['tensao_amorosa.espera',1,'apaixonar',1,'Se a demora cria tensão, não se apaixona de um dia para o outro.'],
  ['apaga.pressa',1,'ritmo',1,'Se a pressa lhe corta o desejo, o ritmo não é de impulso.'],
  ['apaga.previsivel',1,'novidade',-1,'Se o previsível lhe corta o desejo, quer experimentar.'],
  ['apaga.distancia',1,'sexo_afeto',-1,'Se a distância emocional lhe corta o desejo, não separa sexo e sentimento.'],
  ['ousadia',1,'novidade',-1,'O gosto pelo risco inclui gosto pela novidade.'],
  ['conduzir',1,'energia',-1,'Quem prefere conduzir tem energia ativa.'],
  ['conduzir',1,'assertividade',-1,'Quem prefere conduzir na intimidade raramente é quem cede em tudo o resto.'],
  ['exclusividade',1,'sexo_afeto',-1,'Quem só vê uma pessoa liga sexo e sentimento.'],
  ['medo_amor.prisao',1,'dependencia',1,'Temer perder a liberdade não combina com depender da relação.'],
  ['medo_amor.prisao',1,'fusao',1,'Temer perder a liberdade não combina com viver tudo como "nós".'],
  ['medo_amor.abandono',1,'ansiedade_vinculo',-1,'Se o maior medo é o abandono, preocupa-se com isso.'],
  ['medo_amor.traicao',1,'ciume',-1,'Se o maior medo é a traição, sente ciúme.'],
  ['medo_amor.exposicao',1,'evitamento',-1,'Se teme a exposição, protege-se.'],
  ['medo_amor.fusao',1,'fusao',-1,'Só teme perder-se no outro quem tem tendência para isso.'],
  ['medo_amor.falha',1,'rejeicao',-1,'Temer não ser suficiente é temer a rejeição.'],
  ['ansiedade_vinculo',1,'desligar',1,'Quem teme perder não larga com facilidade.'],
  ['ansiedade_vinculo',1,'rejeicao',-1,'O medo de perder e o medo de rejeição andam juntos.'],
  ['dependencia',1,'desligar',1,'Precisar da relação e largar depressa excluem-se.'],
  ['dependencia',1,'evitamento',1,'Contar com o apoio da relação não combina com contar pouco com os outros.'],
  ['preservar',1,'desligar',1,'Lutar pela relação e largar depressa excluem-se.'],
  ['preservar',1,'compromisso',-1,'Quem luta pela relação assume-a.'],
  ['ciume',1,'desligar',1,'O ciúme forte não combina com desligar depressa.'],
  ['ciume',1,'confianca',1,'Ciúme fácil e confiança fácil excluem-se.'],
  ['compromisso',1,'exclusividade',-1,'Compromisso assumido e atração por várias pessoas puxam em sentidos opostos.'],
  ['esperanca',1,'desligar',1,'Quem continua a acreditar não larga depressa.'],
  ['distancia',1,'desligar',1,'Um sentimento que aguenta a ausência não passa depressa.'],
  ['tristeza_so',1,'acalmar.conversar',1,'Fechar-se e acalmar-se a conversar excluem-se.'],
  ['tristeza_so',1,'expressao',1,'Fechar-se na tristeza não combina com mostrar tudo o que sente.'],
  ['controlo',1,'expressao',1,'Controlar o que mostra não combina com ser fácil de ler.'],
  ['evitamento',1,'expressao',1,'Proteger-se não combina com mostrar tudo.'],
  ['acalmar.sos',1,'tristeza_so',-1,'Se se acalma a sós, não procura logo alguém.'],
  ['paz.solidao',1,'gregariedade',1,'Encontrar paz no silêncio não combina com querer sempre muita gente.'],
  ['paz.ordem',1,'ordem',-1,'Se a ordem lhe dá paz, não vive bem com a desarrumação.'],
  ['reacao.ataca',1,'zanga',-1,'Se a primeira reação é atacar, a zanga vem com força.'],
  ['reacao.cede',1,'orgulho',1,'Ceder primeiro não combina com não dar o braço a torcer.'],
  ['reacao.cede',1,'assertividade',1,'Ceder primeiro não combina com mandar.'],
  ['reacao.direto',1,'frontalidade',-1,'Se fala diretamente, é frontal.'],
  ['reacao.cala',1,'frontalidade',1,'Calar-se não combina com dizer na cara.'],
  ['zanga',1,'paciencia',1,'Zanga forte e muita paciência excluem-se.'],
  ['pazes.desculpa',1,'orgulho',1,'Pedir desculpa primeiro não combina com muito orgulho.'],
  ['tensao_sexual.duelo',1,'conduzir',-1,'Um confronto de vontades não combina com deixar sempre o outro conduzir.'],
  ['maturidade',-1,'tristeza',1,'Levar a vida com leveza não combina com conhecer bem o desânimo.'],
  ['alegria',1,'expressao',-1,'Entusiasmar-se e rir com facilidade não combina com cara fechada.'],
  ['dever',1,'justica',-1,'Cumprir o que promete, custe o que custar, não combina com contornar regras.'],
  ['pazes.nada',1,'esquecer',-1,'Seguir como se nada fosse pede que largue o assunto.'],
  ['pazes.espera',1,'orgulho',-1,'Esperar que venham pressupõe algum orgulho.'],
  ['perdoar',1,'esquecer',-1,'Pode perdoar sem esquecer, mas não os dois nos extremos opostos.'],
  ['valores.autonomia',1,'valores.seguranca',1,'Mudança e tradição são valores opostos no modelo de Schwartz.'],
  ['valores.sucesso',1,'valores.cuidado',1,'Poder e cuidado dos outros são valores opostos no modelo de Schwartz.'],
  ['valores.autonomia',1,'desejos.seguranca',1,'Pôr a autonomia primeiro não combina com desejar sobretudo segurança.'],
  ['valores.seguranca',1,'desejos.mudanca',1,'Pôr a segurança primeiro não combina com desejar sobretudo mudança.'],
  ['valores.sucesso',1,'ambicao',-1,'Se o sucesso vem primeiro, há ambição.'],
  ['valores.seguranca',1,'mudar',1,'Pôr a segurança primeiro não combina com procurar a mudança.'],
  ['valores.autonomia',1,'aventura',-1,'Pôr a novidade primeiro pede gosto pela mudança.'],
  ['desejos.reconhecimento',1,'modestia',1,'Desejar reconhecimento não combina com muita modéstia.'],
  ['desejos.ajuda',1,'altruismo',-1,'Se o maior desejo é ajudar, gosta de ajudar.'],
  ['assertividade',1,'energia',-1,'Quem toma a liderança tem energia ativa.'],
  ['frontalidade',1,'sinceridade',-1,'Quem diz na cara diz o que pensa.'],
  ['falar_dos_outros',1,'segredos',1,'Gostar de contar novidades não combina com levar segredos para a cova.'],
  ['mudar',1,'aventura',-1,'Quem se adapta depressa lida bem com a mudança.'],
  ['maturidade',1,'alegria',1,'Levar tudo a sério não combina com entusiasmo constante.'],
  ['necessidades.aventura',1,'aventura',-1,'Se a aventura é o que mais precisa, não prefere a rotina.'],
  ['necessidades.aventura',1,'atividade',-1,'Precisar de movimento não combina com um ritmo sempre calmo.'],
  ['necessidades.seguranca',1,'aventura',1,'Precisar sobretudo de segurança não combina com procurar sempre o novo.'],
  ['desinteresse.rotina',1,'aventura',-1,'Se a rotina cansa no amor, não a prefere no resto.'],
  ['acende.novidade',1,'aventura',-1,'Se o novo lhe acende o desejo, não prefere a rotina.'],
  ['acende.novidade',1,'mudar',-1,'Se o novo lhe acende o desejo, não resiste a toda a mudança.'],
  ['novidade',1,'aventura',-1,'Querer experimentar na intimidade não combina com evitar toda a mudança.'],
  ['ousadia',1,'emocoes_fortes',-1,'O gosto pelo risco na intimidade não combina com evitar toda a agitação.'],
  ['ousadia',1,'timidez',1,'Gostar do risco de alguém ver não combina com recear o olhar dos outros.'],
  ['primeiro_passo',1,'timidez',1,'Avançar sem esperar não combina com muita timidez.'],
  ['parceiro.diferenca',1,'valores_abertos',-1,'Procurar alguém fora do padrão não combina com precisar de convenções.'],
  ['apaixonar',1,'ponderacao',1,'Apaixonar-se depressa não combina com pesar tudo antes de agir.'],
  ['mostrar.palavras',1,'expressao',-1,'Se mostra amor com palavras, não é uma pessoa fechada.'],
  ['mostrar.cuidado',1,'compaixao',-1,'Dar colo e escuta pede compaixão.'],
  ['paz.liberdade',1,'aventura',-1,'Encontrar paz em viajar não combina com preferir a rotina.'],
  ['paz.solidao',1,'paz.amigos',1,'Não pode encontrar paz sobretudo a sós e sobretudo em grupo.'],
  ['paz.amigos',1,'gregariedade',-1,'Encontrar paz com gente não combina com preferir estar só.'],
  ['vibrar.descoberta',1,'aventura',-1,'Vibrar com a descoberta não combina com preferir o conhecido.'],
  ['vibrar.palco',1,'modestia',1,'Vibrar com o palco não combina com evitar o destaque.'],
  ['vibrar.palco',1,'timidez',1,'Vibrar com o palco não combina com recear o olhar dos outros.'],
  ['vibrar.conquista',1,'ambicao',-1,'Vibrar com vencer não combina com contentar-se com o suficiente.'],
  ['vibrar.criar_belo',1,'arte',-1,'Vibrar com a arte não combina com ela lhe dizer pouco.'],
  ['desejos.mudanca',1,'mudar',-1,'Desejar mudança não combina com resistir-lhe.'],
  ['desejos.diversao',1,'maturidade',1,'Desejar sobretudo divertir-se não combina com levar tudo a sério.'],
  ['desejos.autonomia',1,'dependencia',1,'Desejar autonomia não combina com depender da relação.'],
  ['valores.cuidado',1,'altruismo',-1,'Se o cuidado vem primeiro, gosta de ajudar.'],
  ['reacao.ataca',1,'paciencia',1,'Atacar primeiro não combina com muita paciência.'],
  ['falar_dos_outros',1,'timidez',1,'Gostar de contar novidades não combina com muita timidez.'],
  ['perdoar',1,'compaixao',-1,'Perdoar com facilidade não combina com pouca compaixão.'],
  ['imagem',1,'desapego',1,'Cuidar muito da imagem não combina com ligar pouco às aparências.'],
];
// Blocos: nenhum dos resultados da primeira lista pode aparecer com um da segunda. O sinal no fim diz o lado da escala.
const BLOCOS = [
  ['Abrir-se e guardar para si excluem-se.','evitamento- assumir+ tristeza_so- controlo- acalmar.conversar comunicar.emotiva','evitamento+ assumir- tristeza_so+ controlo+'],
  ['Quem se acalma com um abraço não se fecha.','acalmar.contacto','tristeza_so+ evitamento+'],
  ['Quem se fecha não é fácil de ler.','expressao+','evitamento+ controlo+ tristeza_so+ assumir-'],
  ['Uma pessoa difícil de ler não é a que mostra ou anima mais.','expressao-','controlo- comunicar.emotiva comunicar.expressiva lugar_grupo.anima vibrar.palco papel_familia.alegra assumir+'],
  ['Lutar pela relação e largá-la excluem-se.','preservar+ esperanca+ compromisso+ mostrar.lealdade','preservar- desligar+'],
  ['Prometer pouco não combina com lealdade, segurança ou exclusividade.','compromisso-','mostrar.lealdade exclusividade+ preservar+ necessidades.seguranca'],
  ['A lealdade não combina com atração por várias pessoas.','exclusividade-','mostrar.lealdade'],
  ['Quem larga depressa não fica preso à pessoa.','desligar+','ansiedade_vinculo+ dependencia+ distancia+ ciume+ pensar_em_alguem+ fusao+'],
  ['Ceder ao momento e ter muito autodomínio excluem-se.','excesso+','autodisciplina+ ponderacao+ poupar+'],
  ['Quem resiste bem às tentações não gasta nem decide por impulso.','excesso-','apaixonar+ poupar-'],
  ['Acabar o que começa e saltar entre assuntos excluem-se.','foco-','autodisciplina+ comunicar.precisa'],
  ['Adiar e distrair-se não combina com constância no trabalho.','autodisciplina-','foco+ dever+ vocacao.organizar lugar_grupo.organiza lugar_trabalho+'],
  ['Quem organiza não vive bem com a desarrumação.','ordem-','vocacao.organizar lugar_grupo.organiza paz.ordem aprender.passos'],
  ['Decidir no momento não combina com fazer contas a tudo.','ponderacao-','poupar+ comunicar.precisa'],
  ['Arriscar dinheiro não combina com procurar segurança.','risco_dinheiro+','dinheiro.protecao motor_trabalho.estabilidade valores.seguranca desejos.seguranca poupar+ emocoes_fortes-'],
  ['Procurar emoções fortes não combina com preferir sempre o certo.','risco_dinheiro-','emocoes_fortes+'],
  ['Poupar não combina com ver no dinheiro sobretudo prazer.','poupar+','dinheiro.prazer'],
  ['Gastar com gosto não combina com ver no dinheiro sobretudo proteção.','poupar-','dinheiro.protecao'],
  ['Ligar pouco a dinheiro e aparências não combina com procurar estatuto.','desapego+','dinheiro.estatuto valores.sucesso imagem+ peso_aparencia+'],
  ['Gostar de luxo não combina com querer dar tudo.','desapego-','dinheiro.partilha'],
  ['Procurar o novo e preferir o conhecido excluem-se.','aventura- mudar- valores.seguranca desejos.seguranca motor_trabalho.estabilidade','aventura+ mudar+ desejos.mudanca valores.autonomia vibrar.descoberta paz.liberdade necessidades.aventura'],
  ['Cansar-se da rotina não combina com precisar dela.','desinteresse.rotina','aventura- mudar- emocional.constancia novidade-'],
  ['Preferir o conhecido na intimidade não combina com procurar a surpresa.','novidade-','acende.novidade tensao_sexual.surpresa apaga.previsivel ousadia+'],
  ['Honrar a tradição e quebrá-la excluem-se.','tradicao_familia+','papel_familia.rebelde valores_abertos+ valores.autonomia'],
  ['Fazer diferente do que viu em casa não combina com pôr a tradição primeiro.','tradicao_familia-','valores.seguranca'],
  ['Apoiar-se na tradição não combina com quebrar as regras.','valores_abertos-','papel_familia.rebelde valores.autonomia'],
  ['Preferir estar só não combina com encontrar energia nos grupos.','gregariedade- cordialidade-','paz.amigos lugar_grupo.anima circulo+ lugar_grupo.liga'],
  ['Gostar de muita gente não combina com preferir poucos.','gregariedade+','paz.solidao circulo- papel_familia.distante'],
  ['A timidez não combina com estar no centro.','timidez+','vibrar.palco lugar_grupo.anima lugar_grupo.provoca comunicar.expressiva papel_familia.alegra vocacao.liderar comunicar.combativa assertividade+ cordialidade+'],
  ['Ouvir mais do que falar não combina com ocupar a conversa.','escutar+','comunicar.expressiva lugar_grupo.anima falar_dos_outros+'],
  ['Falar mais do que ouve não combina com ser quem escuta.','escutar-','lugar_grupo.escuta lugar_grupo.observa'],
  ['Observar em silêncio não combina com ocupar a conversa.','lugar_grupo.observa','comunicar.expressiva papel_familia.alegra'],
  ['Quem dá rodeios não procura o confronto.','frontalidade-','comunicar.combativa lugar_grupo.provoca papel_familia.rebelde'],
  ['Dizer na cara não combina com ceder ou medir cada palavra.','frontalidade+','reacao.cede comunicar.sedutora'],
  ['Dizer o que pensa sem manobras não combina com falar pelo efeito.','sinceridade+','comunicar.sedutora'],
  ['Procurar acordo e procurar luta excluem-se.','cooperacao+','comunicar.combativa reacao.ataca papel_familia.rebelde lugar_grupo.provoca zanga+'],
  ['Enfrentar e competir não combina com apaziguar.','cooperacao-','reacao.cede papel_familia.mediador lugar_grupo.liga reacao.negoceia'],
  ['Quem raramente se zanga não ataca.','zanga-','reacao.ataca comunicar.combativa paciencia-'],
  ['Reconhecer erros com facilidade não combina com teimosia.','orgulho-','opiniao+'],
  ['Custar a dar o braço a torcer não combina com mudar logo de opinião.','orgulho+','opiniao-'],
  ['Quem não perdoa não larga o assunto.','perdoar-','pazes.nada esquecer+'],
  ['Remoer não combina com largar depressa.','esquecer-','pazes.nada perdoar+ desligar+'],
  ['Deixar os outros conduzir não combina com liderar.','assertividade-','vocacao.liderar valores.sucesso chefia+'],
  ['Uma energia de espera não combina com avançar.','energia-','primeiro_passo+ vibrar.conquista vocacao.liderar atividade+'],
  ['Uma energia de avanço não combina com esperar.','energia+','primeiro_passo- conduzir-'],
  ['Contentar-se com o suficiente não combina com pôr o sucesso primeiro.','ambicao-','lugar_trabalho+ dinheiro.estatuto vocacao.liderar'],
  ['A modéstia não combina com procurar destaque.','modestia+','motor_trabalho.reconhecimento dinheiro.estatuto lugar_grupo.anima'],
  ['Valer-se da própria opinião não combina com precisar de elogios.','validacao-','emocional.admiracao motor_trabalho.reconhecimento desejos.reconhecimento amizade.apreco'],
  ['Partir do princípio da boa-fé não combina com proteger-se.','confianca+','evitamento+ medo_amor.traicao medo_amor.exposicao'],
  ['Desconfiar não combina com abrir-se logo.','confianca-','evitamento- apaixonar+'],
  ['Pouca compaixão não combina com cuidar dos outros.','compaixao-','lugar_grupo.escuta papel_familia.cuida vocacao.ajudar altruismo+ desejos.ajuda valores.cuidado'],
  ['Pôr primeiro o que é seu não combina com cuidar dos outros.','altruismo-','papel_familia.cuida vocacao.ajudar dinheiro.partilha compaixao+'],
  ['Uma recusa que não custa não combina com medo de perder.','rejeicao-','validacao+ carencia+'],
  ['Preocupar-se pouco não combina com medo de perder.','ansiedade-','ansiedade_vinculo+ vulnerabilidade+'],
  ['Sentir a relação segura não combina com muito ciúme.','ansiedade_vinculo-','ciume+ dependencia+'],
  ['Conter o entusiasmo não combina com viver para a diversão.','alegria-','desejos.diversao papel_familia.alegra lugar_grupo.anima'],
  ['Entusiasmo constante e desânimo excluem-se.','alegria+','tristeza+'],
  ['Prestar pouca atenção ao que sente não combina com viver da emoção.','vida_emocional-','comunicar.emotiva vibrar.paixao emocional.intensidade desilusao+'],
  ['Ter os pés na terra não combina com viver do que imagina.','imaginacao-','idealizar+ pensar+ acende.fantasia tensao_amorosa.sonho vibrar.criar_belo'],
  ['Pensar por lógica não combina com aprender pela emoção.','pensar-','aprender.historias comunicar.emotiva imaginacao+'],
  ['Pensar por intuição não combina com falar só por factos.','pensar+','comunicar.precisa'],
  ['Uma alma nova não combina com levar tudo a sério.','idade_alma-','maturidade+'],
  ['Uma alma velha procura sentido.','idade_alma+','espiritual- missao-'],
  ['Viver sem um grande propósito não combina com precisar dele no trabalho.','missao-','motor_trabalho.proposito'],
  ['Viver longe da família não combina com ser quem a segura.','raizes-','papel_familia.cuida papel_familia.pilar paz.casa'],
  ['A família pesar em tudo não combina com estar longe.','raizes+','papel_familia.distante'],
  ['Preferir o concreto não combina com investigar ou ver o quadro todo.','intelecto-','vocacao.investigar aprender.panorama comunicar.curiosa'],
  ['A arte dizer pouco não combina com criar.','arte-','vocacao.criar'],
  ['Um ritmo calmo não combina com mexer-se para acalmar.','atividade-','acalmar.mexer'],
  ['Aceitar bem quem manda não combina com precisar de autonomia.','chefia-','motor_trabalho.autonomia papel_familia.rebelde desejos.autonomia'],
  ['Saltar entre assuntos não combina com aprender passo a passo.','foco-','aprender.passos'],
  ['Relativizar as desilusões não combina com idealizar muito.','desilusao-','idealizar+'],
  ['Quem se aproxima quando gosta não se fecha.','recuar-','evitamento+'],
  ['Levar muito tempo a largar não combina com seguir logo para outra coisa.','desligar-','pensar_em_alguem- preservar-'],
  ['Funcionar bem sem apoio não combina com precisar de muito carinho.','dependencia-','carencia+'],
  ['Estar bem com pouco carinho não combina com esfriar por falta dele.','carencia-','desinteresse.frieza'],
  ['Trabalhar muito para chegar longe não combina com deixar o trabalho no seu canto.','ambicao+','lugar_trabalho-'],
  ['Dizer o que pensa não combina com falar por rodeios.','sinceridade+','frontalidade-'],
  ['Fazer amigos com facilidade não combina com preferir estar só.','cordialidade+','gregariedade-'],
  ['Saltar entre assuntos não combina com um trabalho de contas e prazos.','foco-','vocacao.organizar'],
  // Encontrados ao rever, um a um, os pares que apareciam juntos em 3000 mapas (testes/coerencia.mjs).
  ['Mostrar o que sente não combina com calar-se.','controlo- assumir+','reacao.cala'],
  ['Dizer o que sente não combina com afastar-se quando gosta.','assumir+','recuar+'],
  ['Recuperar o ânimo depressa não combina com ficar a remoer.','tristeza-','esquecer-'],
  ['Precisar de ligação para desejar não combina com atração por várias pessoas.','sexo_afeto+','exclusividade-'],
  ['Fazer amigos com facilidade não combina com ter só os de sempre.','cordialidade+','circulo-'],
  ['Demorar a aproximar-se não combina com estar à vontade com estranhos.','cordialidade-','timidez-'],
  ['Duvidar das suas capacidades não combina com querer liderar.','competencia-','vocacao.liderar'],
  ['Passar por cima dos pormenores não combina com perceber tudo.','observar-','lugar_grupo.observa'],
  ['Estar bem com pouco carinho não combina com sofrer por falta de atenção.','carencia-','desinteresse.indiferenca'],
  ['Viver longe da família não combina com pôr a família primeiro.','raizes-','valores.seguranca'],
  ['Passar meses sem falar não combina com ser quem liga as pessoas.','manter_amigos-','lugar_grupo.liga'],
  ['Pensar logo noutra coisa não combina com viver para a relação.','pensar_em_alguem-','ansiedade_vinculo+ fusao+'],
  ['Deixar o trabalho no seu canto não combina com pôr o sucesso primeiro.','lugar_trabalho-','valores.sucesso'],
  ['Leveza e alma velha não combinam.','maturidade-','idade_alma+'],
  ['Ser flexível com promessas não combina com compromisso ou seriedade.','dever-','compromisso+ maturidade+ mostrar.lealdade'],
  ['Aceitar bem quem manda não combina com pôr a autonomia primeiro.','chefia-','valores.autonomia'],
  ['Mudar de opinião com facilidade não combina com gostar de ganhar a discussão.','opiniao-','comunicar.combativa'],
  // Versão 3.2: choques no amor que não tinham regra.
  ['Não querer prometer não combina com viver a relação como "nós" ou precisar dela para estar bem.','compromisso-','fusao+ dependencia+'],
  ['Viver a relação como "nós" não combina com afastar-se, proteger-se ou olhar para outras pessoas.','fusao+','recuar+ evitamento+ exclusividade- carencia-'],
  ['Estar bem com pouco carinho não combina com precisar de aprovação ou da relação.','carencia-','validacao+ dependencia+'],
  ['Um desejo que aparece de vez em quando não combina com ceder sempre ao momento.','desejo_forca-','excesso+'],
  ['Dizer o que falta pede que mostre o que sente.','falta.diz','assumir- evitamento+ controlo+ tristeza_so+ frontalidade-'],
  ['Agarrar-se mais não combina com estar bem sem apoio.','falta.insiste','evitamento+ ansiedade_vinculo- carencia- dependencia- desligar+ preservar- necessidades.espaco'],
  ['Fechar-se não combina com procurar apoio.','falta.fecha','evitamento- tristeza_so- assumir+ dependencia+ acalmar.contacto acalmar.conversar'],
  ['Esperar que adivinhem não combina com dizer as coisas na cara.','falta.sinais','assumir+ frontalidade+'],
  ['Precisar de espaço não combina com desejar sobretudo proximidade.','desejos.proximidade','necessidades.espaco medo_amor.prisao'],
];
const lado = x => x.includes('.') ? [x,1] : [x.slice(0,-1),x.endsWith('+')?1:-1];
export const REGRAS = (()=>{ const r=[], vistas=new Set();
  const junta=(a,sa,b,sb,porque)=>{ const k=[a+sa,b+sb].sort().join(); if (a===b||vistas.has(k)) return; vistas.add(k); r.push([a,sa,b,sb,porque]); };
  for (const x of ESCRITAS) junta(...x);
  for (const [porque,A,B] of BLOCOS) for (const a of A.split(' ')) for (const b of B.split(' ')) junta(...lado(a),...lado(b),porque);
  return r; })();

// Dentro da mesma escolha, estas respostas não se mostram como "a par", mesmo quando o cálculo as deixa quase iguais.
export const OPOSTAS = Object.entries({falta:'diz/fecha diz/sinais insiste/fecha',necessidades:'espaco/profundidade espaco/ternura espaco/magia seguranca/aventura',parceiro:'maturidade/alegria maturidade/diferenca',
  emocional:'calma/desafio calma/intensidade constancia/liberdade intensidade/liberdade',desinteresse:'rotina/inconstancia frieza/controlo',olhar_primeiro:'',cabelo_tipo:'liso/encaracolado liso/ondulado',cabelo_cor:'preto/louro',
  tensao_amorosa:'silencio/provocacao ternura/disputa',tensao_sexual:'quase/surpresa duelo/confianca',apaga:'distancia/cobranca pressa/previsivel',medo_amor:'abandono/prisao',paz:'solidao/amigos casa/liberdade',vibrar:'',
  acalmar:'sos/conversar sos/contacto',reacao:'ataca/cede cala/direto ataca/afasta ataca/negoceia ataca/cala',pazes:'desculpa/espera nada/explica nada/espera',papel_familia:'rebelde/mediador distante/cuida distante/pilar',
  lugar_grupo:'observa/anima observa/provoca escuta/provoca',motor_trabalho:'autonomia/estabilidade desafio/estabilidade',dinheiro:'protecao/prazer estatuto/partilha protecao/partilha',comunicar:'combativa/sedutora precisa/emotiva',
  aprender:'panorama/passos',valores:'autonomia/seguranca sucesso/cuidado',desejos:'seguranca/mudanca proximidade/autonomia',vocacao:'criar/organizar',acende:'',mostrar:''})
  .flatMap(([e,l])=>l.split(' ').filter(Boolean).map(x=>x.split('/').map(o=>`${e}.${o}`)));

// Forças que apontam para lados diferentes e podem existir na mesma pessoa. Não se proíbem: explicam-se numa frase.
// desejo: o que precisa de um lado, o que deseja do outro. dois: dois lados da mesma pessoa.
const tn=(tipo,t)=>t.trim().split('\n').map(l=>{const [ids,texto]=l.trim().split(' | ');const [a,b]=ids.split(' ').map(lado);return {tipo,a,b,texto}});
export const TENSOES = [...tn('desejo',`necessidades.seguranca emocional.desafio | Precisa de segurança, mas prende-se a quem não se rende logo.
  necessidades.seguranca emocional.intensidade | Precisa de segurança, mas prende-se à intensidade, que raramente é tranquila.
  necessidades.seguranca emocional.liberdade | Precisa de segurança, mas prende-se a quem não promete nada.
  necessidades.seguranca parceiro.misterio | Precisa de segurança, mas procura quem não se mostra todo.
  necessidades.seguranca tensao_amorosa.proibido | Precisa de segurança, mas o que cria tensão é o difícil de ter.
  necessidades.ternura emocional.desafio | Precisa de ternura, mas prende-se a quem responde à letra.
  necessidades.ternura emocional.liberdade | Precisa de ternura, mas prende-se a quem se mantém leve e solto.
  necessidades.ternura acende.poder | Precisa de ternura, mas o que lhe acende o desejo é o jogo de poder.
  necessidades.ternura tensao_sexual.duelo | Precisa de ternura, mas a tensão sexual nasce do confronto.
  necessidades.especial emocional.liberdade | Precisa de ser prioridade, mas prende-se a quem não se compromete com isso.
  necessidades.conversa parceiro.misterio | Precisa de falar de tudo, mas procura quem guarda camadas para si.
  necessidades.conversa tensao_amorosa.silencio | Precisa de falar de tudo, mas a tensão nasce do que fica por dizer.
  necessidades.espaco emocional.intensidade | Precisa de espaço, mas prende-se a uma intensidade que pede presença.
  necessidades.espaco emocional.constancia | Precisa de espaço, mas prende-se a quem aparece sempre.
  necessidades.espaco mostrar.presenca | Precisa de espaço, mas mostra amor a querer fazer tudo a dois.
  necessidades.profundidade emocional.liberdade | Precisa de entrega total, mas prende-se a quem se mantém leve.
  necessidades.aventura emocional.calma | Precisa de aventura, mas prende-se a quem traz calma.
  necessidades.aventura emocional.constancia | Precisa de aventura, mas prende-se a quem é sempre igual.
  necessidades.aventura parceiro.maturidade | Precisa de aventura, mas procura quem tem a vida assente.
  necessidades.equipa emocional.liberdade | Precisa de alguém com quem contar, mas prende-se a quem não promete.
  necessidades.equipa emocional.desafio | Precisa de alguém com quem contar, mas prende-se a quem resiste.
  necessidades.equipa parceiro.misterio | Precisa de alguém com quem contar, mas procura quem não se mostra todo.
  necessidades.magia parceiro.maturidade | Precisa de romance, mas procura alguém com os pés na terra.
  carencia+ emocional.liberdade | Precisa de muito carinho, mas prende-se a quem se mantém leve.
  carencia+ emocional.desafio | Precisa de muito carinho, mas prende-se a quem o dá a custo.`),
 ...tn('dois',`carencia+ evitamento+ | Precisa de muito carinho, mas protege-se de quem o quer dar. Aproxima-se e depois recua.
  carencia+ recuar+ | Precisa de muito carinho, mas afasta-se quando começa a gostar.
  dependencia+ recuar+ | Ao início afasta-se para ter a certeza. Depois de se ligar, precisa da relação para estar bem.
  necessidades.ternura evitamento+ | Precisa de ternura, mas custa-lhe deixar que cuidem de si.
  necessidades.profundidade evitamento+ | Precisa de entrega total, mas demora a abrir-se. Só o faz com quem prova que fica.
  necessidades.profundidade fusao- | Precisa de entrega total, mas quer continuar a ser uma pessoa inteira fora da relação.
  necessidades.equipa compromisso- | Precisa de alguém com quem contar, mas custa-lhe prometer o mesmo.
  dever+ exclusividade- | Sente atração por várias pessoas, mas cumpre o que promete. Sentir não é o mesmo que fazer.
  compromisso+ tensao_amorosa.proibido | O difícil de ter cria tensão, mas quando escolhe assume.
  esperanca+ desilusao+ | Continua a acreditar quando está difícil, e por isso a desilusão dói mais.
  desligar- esperanca- | Decide sair quando deixa de ver futuro, mas por dentro leva muito tempo a largar.
  preservar+ esperanca- | Luta pela relação enquanto lhe vê futuro. Quando deixa de o ver, larga.`)];

// ───────────── EIXOS
// As escalas repetem-se em parte: 104 escalas e facetas comportam-se como cerca de 16 independentes.
// Os eixos juntam as que andam juntas (análise em 3000 mapas) e dão a visão de conjunto. Cada membro tem o seu sinal.
const x = (id,nome,baixo,alto,membros) => ({id,nome,baixo,alto,membros:membros.split(' ').map(lado)});
export const EIXOS = [
  x('abertura_outros','Abertura aos outros','Protege-se e demora a confiar','Confia, abre-se e perdoa','confianca+ evitamento- assumir+ recuar- perdoar+ tristeza_so-'),
  x('entrega','Entrega ao outro','Guarda autonomia no amor','Vive o amor com fusão e carência','fusao+ dependencia+ carencia+ idealizar+ pensar_em_alguem+ desilusao+'),
  x('impulso','Impulso e risco','Prefere o seguro e o lento','Arrisca, experimenta e apaixona-se depressa','novidade+ emocoes_fortes+ apaixonar+ ritmo+ risco_dinheiro+ ousadia+'),
  x('constancia','Constância','Segue em frente com facilidade','Fica, promete e honra o que vem de trás','preservar+ compromisso+ exclusividade+ tradicao_familia+ mudar-'),
  x('discricao','Discrição','Conta, comenta, fala muito','Ouve, observa e guarda segredo','segredos+ escutar+ falar_dos_outros- foco+ observar+'),
  x('sociabilidade','Sociabilidade','Prefere estar só ou com poucos','Procura gente e contacto','gregariedade+ circulo+ timidez- manter_amigos+ alegria+'),
  x('afirmacao','Afirmação','Deixa passar, cede, não se impõe','Lidera, defende a sua e quer chegar longe','assertividade+ orgulho+ competencia+ ambicao+ modestia- opiniao+ frontalidade+'),
  x('curiosidade','Abertura ao mundo','Prefere o conhecido','Procura ideias, mundo e mudança','aventura+ intelecto+ valores_abertos+ raizes-'),
  x('disciplina','Disciplina','Improvisa e adia','Cumpre, organiza e trabalha muito','dever+ autodisciplina+ ordem+ lugar_trabalho+ maturidade+'),
  x('inquietacao','Inquietação','Calma de fundo','Preocupa-se e magoa-se com facilidade','ansiedade+ tristeza+ vulnerabilidade+ rejeicao+ ansiedade_vinculo+'),
  x('cuidado','Cuidado com os outros','Põe-se em primeiro lugar','Comove-se e ajuda','compaixao+ altruismo+ cooperacao+'),
  x('intensidade','Intensidade','Desejo e zanga serenos','Desejo, ciúme e zanga fortes','desejo_forca+ ciume+ zanga+ conduzir+'),
];
