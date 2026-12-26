// Textos da análise. Resumem a tradição astrológica ocidental. Ordem dos signos: Carneiro a Peixes. Ordem das casas: 1 a 12.
export const ARQUETIPO = [
  ['Pioneiro', 'iniciativa e coragem', 'impaciência'], ['Construtor', 'calma e constância', 'teimosia'], ['Mensageiro', 'curiosidade e conversa', 'dispersão'],
  ['Cuidador', 'proteção e memória', 'defensiva'], ['Rei', 'generosidade e brilho', 'orgulho'], ['Artesão', 'rigor e utilidade', 'autocrítica'],
  ['Diplomata', 'equilíbrio e tato', 'indecisão'], ['Alquimista', 'intensidade e lealdade', 'desconfiança'], ['Explorador', 'sentido e franqueza', 'excesso'],
  ['Mestre de obra', 'responsabilidade e ambição', 'dureza'], ['Inovador', 'independência e ideias', 'distanciamento'], ['Sonhador', 'empatia e imaginação', 'fuga'],
];
export const EM_SIGNO = {
  sol: [
    'Afirma-se a agir. Precisa de começar coisas suas e de medir forças, e perde o interesse quando o desafio acaba. A pressa é o preço da coragem.',
    'Constrói a identidade devagar, sobre o que é concreto e dura. Quer estabilidade e prazer nos sentidos. Quando se sente pressionado, finca os pés.',
    'Define-se pelo que aprende e pelo que conta. Vive bem com várias vidas em paralelo, mas pode saber um pouco de tudo e acabar poucas coisas.',
    'O centro está nas pessoas e nos lugares a que pertence. Cuida e lembra-se de tudo, incluindo das ofensas. Recolhe-se antes de dizer que ficou magoado.',
    'Precisa de criar algo com a sua marca e de ser reconhecido por isso. Dá com largueza. Uma crítica em público custa-lhe mais do que admite.',
    'Sente-se bem a melhorar o que está mal feito. Vale pelo que resolve e pelo pormenor que ninguém viu. É mais duro consigo do que com os outros.',
    'Percebe-se através dos outros e procura o ponto justo entre posições. Tem sentido estético e diplomático, e adia escolhas que possam desagradar a alguém.',
    'Vai ao fundo ou não vai. Investe em poucas coisas e poucas pessoas, com lealdade total. Guarda o que sente e testa antes de confiar.',
    'Precisa de um horizonte: uma ideia, uma viagem, uma causa. É franco e otimista, promete muito e aborrece-se com os detalhes da execução.',
    'Mede-se pelo que constrói a longo prazo. Assume responsabilidades cedo e aguenta. Descansar pode parecer-lhe uma falta.',
    'Quer pensar pela própria cabeça e contribuir para algo maior do que si. Dá-se bem com grupos, mas mantém uma distância que os mais próximos notam.',
    'Tem fronteiras porosas: absorve ambientes, imagina, compadece-se. A sua força é a sensibilidade e a dificuldade é dizer onde acaba o outro e começa o próprio.',
  ],
  lua: [
    'Sente depressa e reage na hora. A irritação passa tão rápido como veio. Acalma-se a mexer o corpo ou a fazer alguma coisa.',
    'Precisa de rotina, comida, toque e tempo. É difícil de abalar e também difícil de mudar. Segura-se ao que conhece.',
    'Percebe o que sente quando fala disso. Tranquiliza-se com conversa e novidade, e às vezes explica a emoção em vez de a sentir.',
    'Vida emocional funda e cheia de memória. Cuida por instinto e precisa de um ninho. O humor muda com o ambiente da casa.',
    'Emoções quentes e visíveis. Precisa de se sentir especial para quem ama. Quando é ignorado, dramatiza ou fecha-se com orgulho.',
    'Acalma-se a pôr ordem nas coisas. Mostra afeto com ajuda prática. Transforma ansiedade em listas e preocupação com a saúde ou o erro.',
    'O bem-estar depende da harmonia à volta. Sente o conflito no corpo e apressa-se a compor. Custa-lhe dizer que está zangado.',
    'Sente tudo com força e mostra pouco. Precisa de confiança absoluta e deteta falsidade depressa. Esquecer uma traição é quase impossível.',
    'Recupera com espaço, riso e planos. Precisa de acreditar que vai correr bem e foge de climas pesados antes de os entender.',
    'Contém as emoções e resolve primeiro, sente depois. Aprendeu cedo a contar consigo. Pedir colo exige-lhe um esforço consciente.',
    'Observa o que sente de fora, com lógica. Precisa de liberdade dentro do afeto. Em momentos intensos pode parecer ausente.',
    'Absorve o estado de espírito dos outros. Precisa de solidão, música, água ou sono para limpar. Confunde com facilidade compaixão e obrigação.',
  ],
  ascendente: [
    'Entra de frente. Os outros veem alguém direto, rápido e pronto a competir, mesmo quando por dentro hesita.',
    'Chega com calma e presença física. Transmite solidez e bom gosto, e não se deixa apressar.',
    'Primeira impressão ágil e faladora. Faz perguntas, mexe-se, adapta o registo a quem tem à frente.',
    'Aproxima-se de lado, a sentir o ambiente. Parece amável e reservado até se sentir em segurança.',
    'Nota-se quando entra. Postura, calor e algum teatro. Os outros esperam que lidere, queira ou não.',
    'Parece discreto, atento e bem preparado. Observa e corrige antes de se mostrar.',
    'Primeiro contacto afável e cuidado. Procura agradar e pôr os outros à vontade, por isso demora a mostrar desacordo.',
    'Olhar intenso e poucas palavras. As pessoas sentem que há mais do que é dito, e umas aproximam-se enquanto outras recuam.',
    'Aberto, bem-disposto e sem filtros. Trata desconhecidos como companheiros de viagem.',
    'Sério e composto, parece mais velho do que é na juventude e mais leve com a idade. Inspira confiança antes de simpatia.',
    'Dá a impressão de ser diferente. Simpático com todos, íntimo de poucos, com um traço original na imagem ou nas ideias.',
    'Presença suave e difícil de definir. Cada um vê nele um pouco do que quer ver.',
  ],
  mercurio: [
    'Pensa e fala depressa, vai direto ao assunto. Decide na hora e às vezes interrompe.', 'Pensa devagar e com os pés no chão. Precisa de tempo para uma ideia, e depois não a larga.',
    'Mente rápida e versátil, com jeito para línguas, humor e ligações inesperadas. Salta de tema em tema.', 'Pensa com a memória e o afeto. Lembra-se de como se sentiu mais do que do que foi dito.',
    'Fala com convicção e sabe prender uma audiência. Custa-lhe mudar de opinião em público.', 'Analisa, compara e encontra o erro. Escreve com precisão e pode perder-se no detalhe.',
    'Vê sempre os dois lados. Negoceia bem, mas demora a dizer o que pensa de facto.', 'Pensamento de investigador. Faz a pergunta que os outros evitam e repara no que foi omitido.',
    'Pensa em grande e fala sem rodeios. Capta o conjunto e salta passos da demonstração.', 'Raciocínio estruturado e prático. Pergunta para que serve e quanto tempo leva.',
    'Ideias originais e lógica própria. Gosta de sistemas e contraria o consenso, por vezes por princípio.', 'Pensa por imagens e intuições. Apanha o tom antes do conteúdo e tem dificuldade com instruções secas.',
  ],
  venus: [
    'Gosta da conquista e do começo. Diz o que quer e perde a chama se não houver desafio.', 'Ama com os sentidos e com tempo. É fiel e generoso, e possessivo com o que considera seu.',
    'Apaixona-se pela conversa. Precisa de leveza, humor e variedade para continuar interessado.', 'Ama a cuidar. Procura família e intimidade, e magoa-se em silêncio quando não é retribuído.',
    'Romântico e demonstrativo. Quer admirar e ser admirado, com gestos grandes.', 'Mostra amor em atos úteis. É seletivo e tímido, e repara tanto nas falhas como nas qualidades.',
    'Procura parceria, beleza e reciprocidade. Tem charme natural e cede demais para manter a paz.', 'Quer tudo ou nada. Ama com intensidade e lealdade, com ciúme e segredo no lado sombrio.',
    'Precisa de um companheiro de aventura. Afeto alegre e honesto, com alergia a cobranças.', 'Leva os afetos a sério e demora a abrir-se. Demonstra com compromisso e presença, mais do que com palavras.',
    'A amizade vem primeiro. Quer uma relação com ar para respirar e pouco convencional.', 'Ama sem defesas e idealiza. Capaz de grande entrega e de não querer ver o que está mal.',
  ],
  marte: [
    'Age primeiro. Energia explosiva, boa para arrancar e fraca para esperar. Zanga-se e esquece.', 'Força lenta e resistente. Custa a arrancar e a parar. Raramente se zanga, mas quando acontece é a sério.',
    'Luta com palavras. Precisa de várias frentes ao mesmo tempo e gasta-se em discussões.', 'Age para proteger. Evita o confronto direto e a zanga sai de lado, em amuo ou ironia.',
    'Age com orgulho e quer liderar. Dá tudo se tiver palco e magoa-se se lhe tirarem o crédito.', 'Energia metódica. Trabalha com técnica e eficiência, e irrita-se com o desleixo.',
    'Age melhor em dupla. Pesa tanto os prós e os contras que pode deixar passar o momento.', 'Vontade concentrada e estratégica. Não anuncia o que vai fazer e não desiste.',
    'Mexe-se por entusiasmo e por causas. Começa com fé, dispersa-se a meio.', 'Ambição disciplinada. Sabe esperar, dosear o esforço e chegar ao fim.',
    'Age à sua maneira e resiste a ordens. Luta por ideias e surpreende pelo momento que escolhe.', 'Energia que vai e vem com a inspiração. Contorna obstáculos em vez de os enfrentar.',
  ],
  jupiter: [
    'Cresce quando arrisca e toma a dianteira.', 'Cresce com paciência, bens sólidos e prazer no que faz.', 'Cresce a aprender, ensinar e pôr pessoas em contacto.', 'Cresce a cuidar e a criar um lugar onde os outros se sentem em casa.',
    'Cresce quando se expõe, cria e encoraja os outros.', 'Cresce pelo trabalho bem feito e pelo serviço, com cuidado para não ver só o que falta.', 'Cresce em parceria e em papéis de mediação.', 'Cresce nas crises e quando partilha recursos ou confiança com outros.',
    'Cresce com estudo, viagens e uma visão do mundo própria, com tendência para exagerar.', 'Cresce por etapas e com metas realistas. Desconfia da sorte.', 'Cresce em grupo, com ideias novas e causas coletivas.', 'Cresce pela compaixão, pela arte e pela vida interior.',
  ],
  saturno: [
    'A lição é a iniciativa: teme falhar ao agir sozinho e aprende uma coragem mais medida.', 'A lição é o valor próprio: receio de faltar, que ensina a construir segurança real.', 'A lição é a palavra: medo de parecer ignorante, que leva a estudar a fundo.', 'A lição é a intimidade: guarda as necessidades e aprende a pedir.',
    'A lição é mostrar-se: receio de não ser reconhecido, que amadurece em autoridade criativa.', 'A lição é a imperfeição: exigência alta, que precisa de aprender a dar por terminado.', 'A lição é o compromisso justo: leva as relações a sério e teme escolher mal.', 'A lição é a confiança: controla para não ser traído e aprende a largar.',
    'A lição é a crença: desconfia de respostas fáceis e constrói uma filosofia própria.', 'A lição é a autoridade: enorme sentido do dever, com o risco de viver só para ele.', 'A lição é o lugar no grupo: sente-se de fora e acaba por dar estrutura às ideias dos outros.', 'A lição é o limite: medo do caos e da culpa, que ensina uma compaixão com fronteiras.',
  ],
  quiron: [
    'Ferida no direito de existir e de se afirmar.', 'Ferida no valor próprio e no corpo.', 'Ferida em ser ouvido e em sentir-se inteligente.', 'Ferida na pertença e no colo.', 'Ferida em brilhar sem vergonha.', 'Ferida de nunca ser suficientemente bom.',
    'Ferida nas relações, entre agradar e desaparecer.', 'Ferida de traição ou perda.', 'Ferida de sentido e de fé.', 'Ferida com a autoridade e o reconhecimento.', 'Ferida de exclusão, de ser o diferente.', 'Ferida de desamparo e de excesso de empatia.',
  ],
  meio_ceu: [
    'A vocação pede iniciativa e autonomia: abrir caminho, competir, liderar.', 'A vocação pede obra concreta e duradoura: recursos, corpo, beleza, terra.', 'A vocação passa por comunicar, ensinar, escrever ou ligar pessoas.', 'A vocação passa por cuidar, acolher ou preservar uma memória.',
    'A vocação pede palco e autoria: criar, dirigir, representar.', 'A vocação passa por técnica, saúde, análise ou serviço bem feito.', 'A vocação passa por mediação, justiça, estética ou aconselhamento.', 'A vocação passa por investigar, transformar ou lidar com crises.',
    'A vocação pede horizonte: ensino, viagens, publicação, ideias.', 'A vocação pede estrutura e ambição de longo prazo, com reputação construída passo a passo.', 'A vocação passa por inovação, ciência, tecnologia ou causas coletivas.', 'A vocação passa pela arte, pela cura ou por servir quem precisa.',
  ],
};
// Úrano, Neptuno e Plutão ficam anos no mesmo signo, por isso descrevem uma geração.
export const EIXO_NODOS = [
  'Aprende a escolher por si, vindo do hábito de se definir pelo outro.', 'Aprende simplicidade e segurança próprias, vindo de dependências e dramas intensos.', 'Aprende a ouvir e a perguntar, vindo de quem já tem as respostas.', 'Aprende a sentir e a pertencer, vindo do dever e do controlo.',
  'Aprende a mostrar-se e a criar, vindo do conforto do grupo e da distância.', 'Aprende método e presença no quotidiano, vindo da fuga e da indefinição.', 'Aprende a partilhar decisões, vindo de fazer tudo sozinho.', 'Aprende a largar e a transformar, vindo do apego ao que é seguro.',
  'Aprende a confiar numa visão própria, vindo da recolha interminável de informação.', 'Aprende a assumir autoridade, vindo da dependência do ninho.', 'Aprende a servir algo coletivo, vindo da necessidade de ser o centro.', 'Aprende a render-se e a confiar, vindo do perfeccionismo e do controlo do detalhe.',
];
export const AREA = ['imagem e corpo', 'dinheiro e segurança', 'comunicação e irmãos', 'família e casa', 'prazer e criação', 'rotina e saúde', 'parcerias', 'intimidade e crise', 'estudo e viagens', 'carreira', 'amigos e grupos', 'recolhimento'];
export const EM_CASA = {
  sol: ['Presença forte: a personalidade nota-se antes de dizer alguma coisa.', 'Procura afirmar-se pelo que ganha, constrói e possui.', 'Realiza-se a comunicar, estudar e circular no seu meio.', 'O centro da vida é a casa, a família e as origens.', 'Realiza-se a criar, a brincar e no amor.', 'Encontra-se no trabalho diário e em ser útil.', 'Descobre quem é através de parcerias próximas.', 'Transforma-se por crises, intimidade e recursos partilhados.', 'Procura sentido em estudo, viagens e filosofia.', 'Quer deixar marca pública; a carreira pesa na identidade.', 'Realiza-se em grupos, amizades e projetos coletivos.', 'Precisa de vida interior e bastidores; mostra pouco do que é.'],
  lua: ['As emoções veem-se no rosto; reage ao ambiente de imediato.', 'O bem-estar depende da segurança material.', 'Precisa de falar para processar; laço forte com irmãos ou vizinhança.', 'Raiz emocional muito ligada à família e à casa.', 'Emoção que se exprime em criação, romance ou crianças.', 'O humor reflete-se no corpo e nas rotinas.', 'Procura colo e segurança nas relações a dois.', 'Emoções profundas e pouco visíveis; sente o que os outros escondem.', 'Precisa de horizontes; sente-se em casa longe.', 'Vida emocional exposta ao público ou absorvida pelo trabalho.', 'Os amigos funcionam como família.', 'Sente em privado; precisa de solidão para se recompor.'],
  mercurio: ['Apresenta-se pela palavra e pela curiosidade.', 'Pensa em termos práticos e de valor; jeito para negócios.', 'Mente no seu elemento: escrita, conversa, aprendizagem constante.', 'Pensa muito no passado e na família; estuda ou trabalha bem em casa.', 'Pensamento criativo e lúdico, com gosto pelo humor.', 'Organiza, analisa e resolve no dia a dia; pode ruminar.', 'Pensa em diálogo; precisa de um interlocutor.', 'Mente investigadora, atraída por tabus e mecanismos ocultos.', 'Pensa em sistemas e grandes ideias; ensina.', 'Reconhecido pelo que diz, escreve ou planeia.', 'Troca ideias em rede; pensa no futuro.', 'Pensa em silêncio e guarda para si as conclusões.'],
  venus: ['Charme visível e cuidado com a imagem.', 'Gosto por conforto e facilidade em atrair recursos.', 'Palavra amável; conquista pela conversa.', 'Procura beleza e paz em casa.', 'Prazer em amar, criar e celebrar.', 'Afeto nas pequenas ajudas; quer bom ambiente no trabalho.', 'A parceria é uma prioridade e um talento.', 'Afetos intensos, com fusão e partilha total.', 'Atração por outras culturas, estudo e aventura.', 'Encanto na vida pública; trabalho ligado a pessoas ou estética.', 'Muitos amigos; o amor nasce da amizade.', 'Amores discretos ou idealizados; gosta em segredo.'],
  marte: ['Atitude combativa e enérgica; toma a iniciativa.', 'Luta pelo que quer ter; ganha e gasta com impulso.', 'Palavra afiada; discute com gosto.', 'Tensão ou muita energia no espaço familiar.', 'Paixão, competição e risco nos prazeres.', 'Trabalha com intensidade; atenção ao desgaste.', 'Atrai parceiros fortes e relações com confronto.', 'Força nas crises; desejo e controlo muito ligados.', 'Defende convicções como quem luta.', 'Ambição visível; conflito possível com chefias.', 'Mobiliza grupos e lidera projetos.', 'Zanga reprimida que se descarrega às escondidas ou no corpo.'],
  jupiter: ['Presença expansiva e confiante.', 'Facilidade com recursos e tendência para gastar.', 'Aprende e comunica com entusiasmo.', 'Apoio na família; quer uma casa grande e aberta.', 'Generosidade criativa e gosto pela festa.', 'Oportunidades no trabalho; atenção aos excessos.', 'Sorte e crescimento através de parceiros.', 'Beneficia de recursos partilhados e sai maior das crises.', 'No seu elemento: estudo, viagens, ensino.', 'Reconhecimento e expansão profissional.', 'Amigos influentes e causas amplas.', 'Proteção interior; ganha com retiro e reflexão.'],
  saturno: ['Reserva e seriedade na forma de se mostrar.', 'Preocupação com dinheiro; constrói devagar.', 'Cautela ao falar; estudo sério.', 'Infância com peso ou dever; quer raízes firmes.', 'Custa-lhe brincar; leva a criação a sério.', 'Disciplina forte no trabalho; risco de exaustão.', 'Compromissos tardios ou exigentes, e duradouros.', 'Receio de perder o controlo na intimidade.', 'Procura crenças testadas; estudo prolongado.', 'Subida lenta e sólida; grande sentido de responsabilidade.', 'Poucos amigos, para a vida.', 'Medos guardados; aprende a estar só sem se castigar.'],
  urano: ['Imagem original; não gosta de ser classificado.', 'Rendimentos irregulares ou pouco convencionais.', 'Ideias súbitas e mente inquieta.', 'Mudanças de casa ou uma família fora do comum.', 'Criatividade e amores imprevisíveis.', 'Rebelde com horários; precisa de autonomia no trabalho.', 'Relações livres ou com viragens bruscas.', 'Transformações repentinas.', 'Rompe com crenças herdadas.', 'Percurso profissional com mudanças inesperadas.', 'Amigos singulares e causas progressistas.', 'Intuições súbitas; inquietação interior.'],
  neptuno: ['Presença difusa; os outros projetam muito em si.', 'Relação nebulosa com o dinheiro.', 'Imaginação verbal; atenção que flutua.', 'Família idealizada ou com segredos.', 'Criação inspirada e amores românticos.', 'Rotinas difusas; sensível ao ambiente de trabalho.', 'Idealiza parceiros ou tenta salvá-los.', 'Intimidade sem limites claros; muita intuição.', 'Fé, misticismo ou procura espiritual.', 'Vocação artística ou de ajuda; dúvidas sobre o rumo.', 'Ideais partilhados; desilusões com amigos.', 'Mundo interior riquíssimo; precisa de silêncio.'],
  plutao: ['Presença intensa e capacidade de se reinventar.', 'Relação intensa com posse e poder.', 'Palavra penetrante; vai ao fundo dos temas.', 'Raízes marcadas por algo poderoso ou não dito.', 'Paixões absorventes e criação como catarse.', 'Trabalha até à obsessão; hábitos que mudam de raiz.', 'Relações transformadoras, com jogos de poder.', 'No seu elemento: crise, regeneração, segredo.', 'Convicções fortes que mudam a vida.', 'Ambição de influência; quedas e recomeços.', 'Influência em grupos; amizades intensas.', 'Forças inconscientes; trabalha a sombra em privado.'],
};
const par = (a, b, tema, bem, mal) => [`${a}-${b}`, { tema, bem, mal }];
// Um texto por par: tema, versão fluida (sextil, trígono) e versão tensa (quadratura, oposição, quincúncio).
export const PARES = Object.fromEntries([
  par('sol', 'lua', 'O que quer e o que precisa', 'puxam para o mesmo lado, o que lhe dá coerência e à-vontade', 'pedem coisas diferentes, e a decisão de uma parte incomoda a outra'),
  par('sol', 'mercurio', 'Identidade e pensamento', 'andam juntos e sabe explicar quem é', 'andam tão colados que custa ver-se com distância'),
  par('sol', 'venus', 'Identidade e afeto', 'dão charme e vontade de agradar com gosto', 'dão dependência da aprovação e do conforto'),
  par('sol', 'marte', 'Vontade e ação', 'reforçam-se: decide e faz, com energia de sobra', 'chocam em pressa, competição e zangas'),
  par('sol', 'jupiter', 'Identidade e confiança', 'dão otimismo, generosidade e sentido de oportunidade', 'levam a prometer e a arriscar demais'),
  par('sol', 'saturno', 'Vontade e dever', 'dão persistência e seriedade natural', 'criam dúvida sobre o próprio valor, que tenta compensar com esforço'),
  par('sol', 'urano', 'Identidade e liberdade', 'dão originalidade assumida com naturalidade', 'dão rebeldia e viragens bruscas quando se sente preso'),
  par('sol', 'neptuno', 'Identidade e imaginação', 'dão inspiração e empatia', 'esbatem o rumo e alimentam ilusões sobre si'),
  par('sol', 'plutao', 'Identidade e poder', 'dão força para se refazer', 'dão lutas de controlo, com figuras de autoridade ou consigo'),
  par('lua', 'mercurio', 'Emoção e palavra', 'entendem-se: sabe dizer o que sente', 'baralham-se: pensa demais quando está mexido'),
  par('lua', 'venus', 'Necessidade e afeto', 'dão ternura e facilidade em criar laços', 'trocam conforto por amor e evitam o que é desagradável'),
  par('lua', 'marte', 'Emoção e impulso', 'dão coragem para defender o que sente', 'dão reações à flor da pele e irritação com quem está perto'),
  par('lua', 'jupiter', 'Emoção e confiança', 'dão generosidade e bom humor', 'dão emoções exageradas e excesso a consolar-se'),
  par('lua', 'saturno', 'Emoção e contenção', 'dão maturidade e estabilidade afetiva', 'dão solidão, frieza defensiva e dificuldade em pedir'),
  par('lua', 'urano', 'Emoção e liberdade', 'dão independência e intuição rápida', 'dão humor instável e vontade de fugir da proximidade'),
  par('lua', 'neptuno', 'Emoção e sonho', 'dão empatia e sensibilidade artística', 'dão confusão entre o que é seu e o que é dos outros'),
  par('lua', 'plutao', 'Emoção e intensidade', 'dão profundidade e capacidade de recuperar', 'dão ciúme, controlo e medo de perder'),
  par('mercurio', 'venus', 'Palavra e gosto', 'dão conversa agradável e sentido estético', 'dizem o que cai bem em vez do que é preciso'),
  par('mercurio', 'marte', 'Pensamento e ação', 'dão raciocínio rápido e argumentação forte', 'dão palavras que ferem e discussões por impulso'),
  par('mercurio', 'jupiter', 'Detalhe e visão', 'dão aprendizagem fácil e boa pedagogia', 'saltam conclusões e exageram'),
  par('mercurio', 'saturno', 'Pensamento e rigor', 'dão concentração e método', 'dão pessimismo e medo de errar ao falar'),
  par('mercurio', 'urano', 'Pensamento e invenção', 'dão ideias originais e rápidas', 'dão impaciência e nervosismo mental'),
  par('mercurio', 'neptuno', 'Lógica e imaginação', 'dão linguagem poética e intuição', 'dão mal-entendidos e distração'),
  par('mercurio', 'plutao', 'Pensamento e profundidade', 'dão capacidade de investigar e persuadir', 'dão ideias fixas e suspeita'),
  par('venus', 'marte', 'Afeto e desejo', 'entendem-se: sabe atrair e tomar a iniciativa', 'discordam: quer proximidade e confronto ao mesmo tempo'),
  par('venus', 'jupiter', 'Afeto e abundância', 'dão generosidade e gosto pela vida', 'dão excesso, no gasto e na expectativa amorosa'),
  par('venus', 'saturno', 'Afeto e compromisso', 'dão lealdade e relações que duram', 'dão medo de rejeição e afeto racionado'),
  par('venus', 'urano', 'Afeto e liberdade', 'dão relações abertas ao novo', 'dão atrações súbitas e aversão a amarras'),
  par('venus', 'neptuno', 'Afeto e ideal', 'dão romantismo e talento artístico', 'dão idealização seguida de desilusão'),
  par('venus', 'plutao', 'Afeto e intensidade', 'dão ligações profundas e magnéticas', 'dão obsessão, ciúme e provas de amor'),
  par('marte', 'jupiter', 'Ação e fé', 'dão iniciativa com sorte e entusiasmo', 'dão excesso de confiança e desperdício de energia'),
  par('marte', 'saturno', 'Impulso e travão', 'dão esforço disciplinado e resistente', 'dão frustração: acelera e trava ao mesmo tempo'),
  par('marte', 'urano', 'Ação e rutura', 'dão coragem para experimentar', 'dão imprudência e zangas súbitas'),
  par('marte', 'neptuno', 'Ação e sonho', 'dão ação inspirada por um ideal', 'dão energia que se escapa e objetivos vagos'),
  par('marte', 'plutao', 'Ação e poder', 'dão força de vontade fora do comum', 'dão raiva acumulada e lutas de poder'),
  par('jupiter', 'saturno', 'Expansão e limite', 'equilibram-se em planos ambiciosos e realistas', 'alternam entre euforia e desânimo'),
  par('jupiter', 'urano', 'Expansão e mudança', 'dão abertura a oportunidades inesperadas', 'dão apostas precipitadas'),
  par('jupiter', 'neptuno', 'Fé e ideal', 'dão visão e compaixão', 'dão credulidade'),
  par('jupiter', 'plutao', 'Expansão e poder', 'dão capacidade de mobilizar recursos', 'dão ambição sem medida'),
  par('saturno', 'urano', 'Ordem e rutura', 'renovam sem destruir', 'puxam entre segurança e revolta'),
  par('saturno', 'neptuno', 'Realidade e ideal', 'dão forma concreta aos sonhos', 'dão desencanto e medo do que não controla'),
  par('saturno', 'plutao', 'Estrutura e transformação', 'dão resistência em condições duras', 'dão rigidez e medo de colapso'),
  par('urano', 'neptuno', 'Mudança e ideal', 'dão uma imaginação social partilhada pela geração', 'dão inquietação partilhada pela geração'),
  par('urano', 'plutao', 'Mudança e poder', 'dão um impulso de renovação partilhado pela geração', 'dão uma revolta partilhada pela geração'),
  par('neptuno', 'plutao', 'Ideal e transformação', 'dão uma corrente de fundo partilhada pela geração', 'dão um desencanto partilhado pela geração'),
]);
// Contactos com os ângulos, Quíron e nodos: [bem, mal]
export const COM_PONTO = {
  ascendente: ['vê-se logo no primeiro contacto e ajuda-o a apresentar-se', 'choca com a imagem que passa aos outros'],
  meio_ceu: ['apoia a carreira e a imagem pública', 'complica o rumo profissional ou a relação com a autoridade'],
  quiron: ['ajuda a cuidar de uma ferida antiga e a compreender a dos outros', 'toca numa ferida antiga e pede paciência'],
  nodo_norte: ['favorece o caminho de crescimento', 'cria atrito entre o hábito e o caminho de crescimento'],
  fortuna: ['é um lugar de facilidade e satisfação', 'interfere com o que lhe traz satisfação'],
};
export const FUNCAO = { sol: 'a identidade', lua: 'o mundo emocional', mercurio: 'o pensamento', venus: 'o afeto', marte: 'o impulso', jupiter: 'o crescimento', saturno: 'o sentido de limite', urano: 'a rutura', neptuno: 'o sonho', plutao: 'a transformação' };
export const ELEMENTO_TXT = {
  agua: ['A água domina: lê o mundo pelo que sente. Memória afetiva longa, empatia e permeabilidade ao ambiente.', 'Pouca água: a emoção chega tarde ou é tratada como problema técnico. Dar nome ao que sente exige intenção.'],
  terra: ['A terra domina: confia no que é concreto, útil e verificável. Constância, sentido prático e resistência à mudança.', 'Pouca terra: planos e entusiasmo sobram, a execução e os limites do corpo e do dinheiro ficam para depois.'],
  fogo: ['O fogo domina: move-se por entusiasmo e vontade. Iniciativa, calor e pouca paciência para o que é lento.', 'Pouco fogo: precisa de razões para arrancar e raramente se impõe. O entusiasmo vem emprestado de outros.'],
  ar: ['O ar domina: precisa de compreender, conversar e comparar. Distância, sociabilidade e tendência para viver na cabeça.', 'Pouco ar: decide por instinto ou experiência e custa-lhe ver-se de fora ou relativizar.'],
};
export const MODO_TXT = {
  cardinal: ['Modo cardinal em destaque: sabe iniciar e dirigir, e precisa de quem ajude a manter.', 'Pouco modo cardinal: espera que a situação peça ação antes de arrancar.'],
  fixo: ['Modo fixo em destaque: persiste, aprofunda e defende o que escolheu, por vezes para lá do razoável.', 'Pouco modo fixo: custa-lhe manter o mesmo rumo quando a novidade passa.'],
  mutavel: ['Modo mutável em destaque: adapta-se, liga e ajusta, com risco de dispersão.', 'Pouco modo mutável: quando os planos mudam, fica rígido ou irritado.'],
};
export const FASE_TXT = [
  'Começa coisas por instinto, sem ver bem para onde vão. Subjetivo e espontâneo.', 'Avança contra resistências do passado. Precisa de provar que consegue.', 'Funciona bem sob pressão: age, decide e constrói quando há crise.', 'Aperfeiçoa antes de mostrar. Procura sentido e técnica.',
  'Vê-se através dos outros. Vive entre polos e ganha clareza nas relações.', 'Partilha e ensina o que compreendeu.', 'Questiona crenças feitas e reorienta-se por dentro antes de mudar por fora.', 'Fecha ciclos e prepara o que ainda não tem forma. Contemplativo.',
];
export const HEMI_TXT = {
  acima: 'Mais planetas acima do horizonte: a vida orienta-se para fora, para o público, o trabalho e os outros.', abaixo: 'Mais planetas abaixo do horizonte: a vida orienta-se para dentro, para a família, as raízes e a experiência privada.',
  oriente: 'Mais planetas a oriente, do lado do Ascendente: tende a tomar a iniciativa e a definir as próprias condições.', ocidente: 'Mais planetas a ocidente, do lado do Descendente: tende a construir a vida em resposta aos outros e em parceria.',
};
export const FORTUNA_CASA = ['ser quem é, sem pedir licença', 'construir segurança com meios próprios', 'aprender, falar e escrever', 'criar raízes e estar em casa', 'criar, amar e divertir-se', 'um trabalho útil e rotinas saudáveis', 'boas parcerias', 'partilhar a fundo e atravessar crises', 'estudar, viajar e ensinar', 'uma obra reconhecida', 'amigos e projetos comuns', 'silêncio, retiro e vida interior'];
