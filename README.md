# Mapa astral

App web em português que calcula um mapa astral e, a partir dele, uma análise de personalidade com regras fixas, sem IA. Instala-se no Android e no Windows e funciona sem internet.

- Os mapas, as versões do algoritmo e as respostas ficam guardados só no browser de quem usa a app. Não há servidor nem contas.
- O algoritmo pode ter várias versões. A app importa-as de um ficheiro e deixa escolher a que está em uso; o original fica sempre disponível. Os pesos mudam-se numa página à parte, que não está neste repositório.
- `questionario.html` é uma página para enviar a outras pessoas. A data, a hora e o local de nascimento ficam no dispositivo de quem responde. As posições dos planetas só vão na resposta se a pessoa aceitar.
- A ligação entre o mapa e a personalidade não está demonstrada. Os resultados são hipóteses para comparar com o que a pessoa diz de si.

## Correr no computador

Não há passo de compilação. `npm start` abre em http://localhost:8080 e `npm test` corre os testes (Node 22 ou mais recente).

## Onde está cada coisa

- `js/calculo.js` calcula o mapa (formato em `FORMATO.md`); `js/tempo.js` converte a hora local com os fusos históricos.
- `js/textos.js` tem as interpretações e `js/analise.js` escolhe as que se aplicam.
- `js/roda.js` desenha a roda; `js/lugares.js` procura locais; `js/colar.js` lê posições coladas; `js/posicoes.js` liga a roda à tabela; `js/app.js` junta os ecrãs.
- `js/copia.js` faz e lê a cópia de segurança.
- `js/pessoas.js` tem a lista de pessoas e as pastas; `js/ceu.js` mostra os planetas num instante.
- `js/musica.js` junta a análise de uma pessoa e um pedido de letra de música num texto para copiar ou guardar. Não fala com nenhum serviço.
- `personalidade/` é o modelo original, gerado por `ferramentas/atualizar-modelo.py PASTA_DO_MODELO/`. Não editar à mão.
- `js/versoes.js` aplica as mudanças ao original e volta a calibrar com os 700 mapas ao acaso de `dados/amostra.json`; `js/algoritmo.js` tem a lista de versões e a importação. Uma versão é um JSON `modelo-edicao/1` só com as diferenças.
- `js/questionario.js` é a página para enviar; `js/respostas.js` lê e escreve os códigos `MQ1` e compara com o acaso. Os resultados juntam-se na página à parte.
- `sw.js` faz a app funcionar sem rede. Ao mudar qualquer ficheiro, aumentar o número em `V`, para os dispositivos receberem a versão nova.
- `ferramentas/gerar-locais.py` gera `dados/locais/`. As zonas e os países estão também em `js/lugares.js`; mudar nos dois sítios.
- Com `MODELO=PASTA_DO_MODELO/ npm test`, os testes confirmam também que `personalidade/` dá os mesmos resultados que o modelo de origem.

Predefinições: zodíaco tropical, casas por signos inteiros, orbes de 8, 4, 6, 6 e 8 graus.

## Licença e créditos

Código sob AGPL-3.0 (ver `LICENSE`), exigida pela Swiss Ephemeris.

- Posições: [Swiss Ephemeris](https://www.astro.com/swisseph/), da Astrodienst AG, AGPL-3.0, compilada para WebAssembly (`vendor/swisseph/`).
- Locais: [GeoNames](https://www.geonames.org/), CC BY 4.0, e localidades portuguesas de [CP7](https://github.com/temospena/CP7), de Rosa Félix, GPL-3.0. Os dados foram reorganizados por zona.
- Letras: Figtree e Young Serif, SIL Open Font License 1.1 (textos em `tipos/`). Símbolos: subconjunto da DejaVu Sans, [licença própria](https://dejavu-fonts.github.io/License.html).
