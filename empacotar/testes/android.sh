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
abrir
node empacotar/testes/app-instalada.mjs 9333 imagens
adb exec-out screencap -p > imagens/ecra.png
node empacotar/testes/descarregar.mjs 9333
espera_por documentsui; echo 'ok: exportar abre a escolha do sítio onde gravar'
sleep 2; adb exec-out screencap -p > imagens/gravar.png
adb shell input keyevent BACK; sleep 1; em_cima | grep -q $id || adb shell input keyevent BACK
espera_por $id
node empacotar/testes/escolher.mjs 9333
espera_por documentsui; echo 'ok: importar abre a escolha do ficheiro'
adb shell input keyevent BACK; sleep 1; em_cima | grep -q $id || adb shell input keyevent BACK
espera_por $id
adb shell am force-stop $id
abrir
node empacotar/testes/app-instalada.mjs 9333 imagens --segunda
if adb logcat -d | grep -E "FATAL EXCEPTION" -A8 | grep "$id"; then echo 'A app foi abaixo'; exit 1; fi
echo 'ok: sem falhas do sistema'
