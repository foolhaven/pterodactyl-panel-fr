#!/usr/bin/env bash
# Reconstruit 2.0.0/interface/dist/client.js (extension « interface ») à partir de ses sources.
# Le SDK @pterodactyl/sdk n'est pas publié séparément : il est construit depuis le tag du Panel, dans un
# dossier temporaire (le Panel lui-même n'est ni installé ni exécuté, hors « npm ci --ignore-scripts » et « npm pack »).
# Prérequis : Node 22, git, environ 1,5 Go de mémoire libre, accès réseau (GitHub, npm).
# Usage : scripts/construire-interface.sh [version]        (défaut : 2.0.0)
set -euo pipefail
version="${1:-2.0.0}"
ici="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ext="$ici/$version/interface"
[ -f "$ext/extension.json" ] || { echo "Erreur : $ext absent" >&2; exit 1; }
travail="$(mktemp -d)"; trap 'rm -rf "$travail"' EXIT

git clone -q --depth 1 --branch "v$version" https://github.com/pterodactyl/panel.git "$travail/panel"
(cd "$travail/panel" && npm ci --ignore-scripts --no-audit --no-fund --legacy-peer-deps && mkdir -p "$travail/sdk" && cd packages/sdk && npm pack --pack-destination "$travail/sdk")

mkdir "$travail/ext"
cp -r "$ext/." "$travail/ext/"
mkdir -p "$travail/ext/sdk" && cp "$travail/sdk/"pterodactyl-sdk-*.tgz "$travail/ext/sdk/pterodactyl-sdk-$version.tgz"
cd "$travail/ext"
npm install --no-audit --no-fund
npx tsc
npx vitest run
npx vite build
cp dist/client.js "$ext/dist/client.js"
sha256sum "$ext/dist/client.js"
