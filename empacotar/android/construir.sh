#!/usr/bin/env bash
# Gera empacotar/saida/MapaAstral-VERSAO.apk, assinado.
# Precisa de Node, Java 17+, Gradle 8.13+ e do SDK do Android (ANDROID_HOME).
# ASSINATURA=/caminho/assinatura.properties aponta para a chave, que não está
# no repositório. Tem de ser sempre a mesma, senão o Android recusa atualizar.
set -euo pipefail
cd "$(dirname "$0")"
: "${ASSINATURA:?Falta ASSINATURA, o caminho para assinatura.properties}"
v=$(tr -d '[:space:]' < ../versao.txt)
node ../preparar.mjs
gradle --console=plain -q :app:assembleRelease
mkdir -p ../saida
cp app/build/outputs/apk/release/app-release.apk "../saida/MapaAstral-$v.apk"
ls -l "../saida/MapaAstral-$v.apk"
