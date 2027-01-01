#!/usr/bin/env bash
# Instala o APK de teste no emulador ligado e experimenta-o.
set -euo pipefail
cd "$(dirname "$0")/../.."
id=io.github.davidsoares_art.mapaastral
adb install -r empacotar/android/app/build/outputs/apk/debug/app-debug.apk
abrir() {
  adb shell am start -W -n $id/.MainActivity
  for _ in $(seq 30); do pid=$(adb shell pidof $id | tr -d '\r') && adb shell cat /proc/net/unix | grep -q "webview_devtools_remote_$pid" && break; sleep 1; done
  adb forward tcp:9333 localabstract:webview_devtools_remote_$pid
}
# O ecrã de cima, dito pelo sistema.
em_cima() { adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' ; }
espera_por() { for _ in $(seq 20); do em_cima | grep -qiE "$1" && return 0; sleep 1; done; echo "Esperava $1 e está: $(em_cima)"; adb exec-out screencap -p > imagens/falha.png; return 1; }
if [ "${WEBVIEW_ANTIGO:-}" = sim ]; then # o emulador do Android 10 traz um WebView de 2019
  adb shell am start -W -n $id/.MainActivity; sleep 3
  mkdir -p imagens; adb exec-out screencap -p > imagens/ecra.png
  adb shell uiautomator dump /data/local/tmp/e.xml; adb exec-out cat /data/local/tmp/e.xml | grep -q 'Android System WebView'
  echo 'ok: com um WebView antigo, a app pede para o atualizar em vez de abrir em branco'; exit 0
fi
abrir
node empacotar/testes/app-instalada.mjs 9333 imagens
adb exec-out screencap -p > imagens/ecra.png
node empacotar/testes/descarregar.mjs 9333
espera_por documentsui; echo 'ok: exportar abre a escolha do sítio onde gravar'
sleep 2; adb exec-out screencap -p > imagens/gravar.png
for _ in 1 2 3 4; do adb shell input keyevent BACK; sleep 2; em_cima | grep -q $id && break; done # fecha o teclado e depois a janela
espera_por $id
# Importa a versão de teste como faria uma pessoa: Escolher ficheiro, Transferências, tocar no ficheiro.
adb push -q empacotar/testes/versao-teste.json /sdcard/Download/versao-teste.json
node empacotar/testes/versao.mjs 9333 carregar
espera_por documentsui; echo 'ok: importar abre a escolha do ficheiro'
tocar() { # toca no elemento cujo texto ou descrição corresponde a $1
  local xy
  # Fora do cartão: um ficheiro aí apareceria nos Recentes, no lugar do que se quer tocar.
  for _ in $(seq 8); do
    adb shell uiautomator dump /data/local/tmp/e.xml > /dev/null 2>&1 || true
    xy=$(adb exec-out cat /data/local/tmp/e.xml | grep -oP "<node[^>]*(text|content-desc)=\"$1\"[^>]*bounds=\"\K[^\"]*" | tail -1 | sed -E 's/\[([0-9]+),([0-9]+)\]\[([0-9]+),([0-9]+)\]/\1 \2 \3 \4/')
    if [ -n "$xy" ]; then set -- $xy; adb shell input tap $((($1 + $3) / 2)) $((($2 + $4) / 2)); return 0; fi
    sleep 1
  done
  return 1
}
sleep 3; adb exec-out screencap -p > imagens/ecra-escolher.png
if ! tocar 'versao-teste.json'; then tocar 'Show roots' && sleep 1 && tocar 'Downloads' && sleep 1 && tocar 'versao-teste.json' || { adb exec-out screencap -p > imagens/falha.png; exit 1; }; fi
espera_por $id
node empacotar/testes/versao.mjs 9333 usar || { adb exec-out screencap -p > imagens/falha.png; adb logcat -d | grep -iE 'chromium|mapaastral|documentsui' | tail -40; exit 1; }
adb exec-out screencap -p > imagens/ecra-versoes.png
node empacotar/testes/musica.mjs 9333 copiar
adb exec-out screencap -p > imagens/ecra-musica.png
node empacotar/testes/musica.mjs 9333 focar
adb shell input keyevent 279 # colar
node empacotar/testes/musica.mjs 9333 colado
node empacotar/testes/musica.mjs 9333 guardar
espera_por documentsui; sleep 3
adb exec-out screencap -p > imagens/gravar-musica.png
tocar '(SAVE|Save)' || { adb exec-out screencap -p > imagens/falha.png; exit 1; }
espera_por $id; sleep 2
f=$(adb shell 'find /sdcard/ -name "musica-*.txt" 2>/dev/null' | tr -d '\r' | head -1)
adb exec-out cat "$f" > /tmp/musica.txt
grep -q '# Relatório: Fernando Pessoa' /tmp/musica.txt || { echo "Ficheiro errado: '$f'"; exit 1; }
echo "ok: gravou $f com $(wc -c < /tmp/musica.txt) bytes"
# O WebView grava com alguns segundos de atraso; sai-se da app como uma pessoa e só depois se fecha.
adb shell input keyevent HOME; sleep 6
adb shell am force-stop $id
abrir
node empacotar/testes/app-instalada.mjs 9333 imagens --segunda
node empacotar/testes/versao.mjs 9333 confirmar
if adb logcat -d | grep -E "FATAL EXCEPTION" -A8 | grep "$id"; then echo 'A app foi abaixo'; exit 1; fi
echo 'ok: sem falhas do sistema'
