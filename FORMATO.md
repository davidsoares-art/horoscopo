# Formato do mapa (`mapa-astral/1`)

Objeto JSON produzido por `js/calculo.js` (`mapaDeNascimento` ou `mapaManual`). Exemplos em `exemplos/mapa-com-hora.json` e `exemplos/mapa-sem-hora.json`. Os ids são minúsculas sem acentos (lista em `js/constantes.js`).

| Campo | Conteúdo |
|---|---|
| `origem` | `"nascimento"` ou `"manual"` (posições escritas; pode faltar qualquer ponto) |
| `nascimento` | `null` se manual. `data`, `hora` (ou `null`), `horaConhecida`, `local {nome, lat, lon, fuso}`, `diferencaUtc` (segundos), `utc` |
| `configuracao` | `zodiaco`, `casas` (`P` Placidus, `W` signos inteiros, `K`, `E`, `O`, `R`, `C`, `manual` ou `null`), `nodo` |
| `pontos[]` | `id`, `tipo` (`planeta`, `ponto`, `angulo`), `lon` (0 a 360), `signo`, `grau` (0 a 30), `texto`, `casa` (1 a 12 ou `null`), `retrogrado` (ou `null`), `velocidade` (graus por dia ou `null`), `dignidade` (`domicilio`, `exaltacao`, `exilio`, `queda` ou `null`), `intervalo`, `signosPossiveis` |
| `casas[]` | `null` sem Ascendente. `casa`, `lon`, `signo`, `grau`, `texto`, `regente` |
| `aspetos[]` | `a`, `b`, `tipo`, `natureza` (`harmonioso`, `tenso`, `neutro`), `menor`, `orbe`, `forca` (1 = exato, 0 = no limite da orbe), `aplicativo`, `certo` |
| `elementos`, `modos` | por chave: `contagem` (só 10 planetas), `pontuacao` (com pesos, inclui Asc e MC), `percentagem` |
| `tabela` | elemento → signo → lista de `{id, texto, certo}` |
| `hemisferios` | `null` sem Ascendente. `acima`, `abaixo`, `oriente`, `ocidente`, `quadrantes` (quatro listas) |
| `faseLua` | `angulo`, `nome`, `iluminacao` (0 a 1), `crescente`, `possiveis[]` |
| `secto` | `diurno`, `noturno` ou `null` |
| `regente` | regente do Ascendente: `{moderno, tradicional}` ou `null` |
| `configuracoes[]` | `tipo`: `stellium_signo`, `stellium_casa`, `quadratura_t`, `grande_trigono`, `grande_cruz`, `yod`; `pontos`, `apice` |
| `emFalta[]` | ids que não foi possível obter |

Ids dos pontos: `sol lua mercurio venus marte jupiter saturno urano neptuno plutao quiron nodo_norte nodo_sul fortuna ascendente meio_ceu`.
Ids dos signos: `carneiro touro gemeos caranguejo leao virgem balanca escorpiao sagitario capricornio aquario peixes`.

## Sem hora de nascimento

- Não existem `ascendente`, `meio_ceu` nem `fortuna` em `pontos`. `casas`, `hemisferios`, `secto` e `regente` são `null`.
- `lon` é a posição ao meio-dia local. `intervalo {de, ate}` dá o percurso desse dia.
- Se o ponto muda de signo nesse dia, `signosPossiveis` traz os dois signos e o ponto fica fora de `elementos` e `modos`. Quem lê não deve tratar `signo` como certo.
- Um aspeto com `certo: false` só existe em parte do dia.

O céu de um instante (`ceuEm`) usa o mesmo formato, com `origem: "instante"`, o campo `instante` em UTC, sem nascimento, casas nem ângulos.
