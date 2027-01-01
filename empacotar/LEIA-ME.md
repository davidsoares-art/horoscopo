# APK e EXE

A app instalada é a mesma app web, com os ficheiros dentro do APK ou do EXE. Não precisa de internet. As pessoas e as versões do algoritmo ficam guardadas no dispositivo.

Mudar a versão do algoritmo não pede reinstalação: em Configurações, "Versão do algoritmo", importa-se um ficheiro `modelo-edicao/1`. Só uma mudança na própria app pede um APK e um EXE novos.

## Gerar uma versão nova

1. Subir o número em `versao.txt`. O Android recusa instalar um número mais baixo por cima.
2. `windows/construir.sh` gera o EXE. Precisa de Go e Node, e corre também em Linux.
3. `ASSINATURA=/caminho/assinatura.properties android/construir.sh` gera o APK assinado. Precisa de Node, Java 17 ou mais recente e do SDK do Android.

Os ficheiros saem em `saida/`. Instalar por cima do que já existe mantém os dados.

## O que não pode mudar

- **A chave de assinatura do APK**, que não está neste repositório. Com outra chave, o Android recusa a atualização.
- **O identificador `io.github.davidsoares_art.mapaastral`** e o endereço interno no Android.
- **O endereço `https://mapa-astral.localhost` e a pasta `%LOCALAPPDATA%\MapaAstral`** no Windows.

Mudar um destes faz a app abrir sem os dados guardados.

## Testes

`.github/workflows/apk-e-exe.yml` constrói os dois e abre-os num Windows e num Android 15 de teste: abrir, percorrer os ecrãs, gravar um ficheiro, importar e usar uma versão do algoritmo, fechar e voltar a abrir com os dados no sítio. Num Android 10 com um WebView de 2019, confirma que a app pede para o atualizar (precisa da versão 123 ou mais recente). O APK desses testes não leva a assinatura definitiva.

No Windows, a janela usa o WebView2 (já incluído no Windows 11 e na maioria dos Windows 10), através de [go-webview2](https://github.com/wailsapp/go-webview2), licença MIT.
