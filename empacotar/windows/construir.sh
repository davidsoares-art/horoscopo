#!/usr/bin/env bash
# Gera empacotar/saida/MapaAstral-VERSAO.exe. Corre em Linux, macOS ou Git Bash.
# Precisa de Go e Node.
set -euo pipefail
cd "$(dirname "$0")"
v=$(tr -d '[:space:]' < ../versao.txt)
node ../preparar.mjs
rm -rf web && cp -r ../web web
go run github.com/tc-hib/go-winres@v0.3.3 make --arch amd64 --file-version "$v.0" --product-version "$v.0" --in winres.json
mkdir -p ../saida
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags "-s -w -H windowsgui" -o "../saida/MapaAstral-$v.exe" .
ls -l "../saida/MapaAstral-$v.exe"
