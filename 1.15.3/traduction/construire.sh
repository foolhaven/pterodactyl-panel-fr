#!/usr/bin/env bash
# Construit l'archive installable de la VF Foolhaven de Pterodactyl, comme l'archive
# officielle panel.tar.gz : code PHP, vues, langues et frontend compilé (public/assets).
#
# Prérequis : Node 22 et Yarn 1 (corepack), git. Ni PHP ni Composer : les dépendances PHP
# s'installent sur le serveur cible (composer install), comme pour l'archive officielle.
# Mémoire : la compilation webpack demande environ 1,5 Go.
#
# Usage : traduction/construire.sh [dossier de sortie]   (par défaut : ./construction)
# Produit : <sortie>/panel-fr-<version>.tar.gz et son .sha256
set -euo pipefail

racine="$(cd "$(dirname "$0")/.." && pwd)"
sortie="$(realpath -m "${1:-$racine/construction}")"
version_vf="$(tr -d '[:space:]' < "$racine/traduction/VERSION")"   # ex. 1.15.2-fr.1
version_amont="${version_vf%%-fr*}"                                # ex. 1.15.2

travail="$(mktemp -d)"
trap 'rm -rf "$travail"' EXIT

echo "== Copie propre de l'arbre suivi par git"
git -C "$racine" archive --format=tar HEAD | tar -x -C "$travail"
cd "$travail"

echo "== Contrôles de la traduction"
node traduction/outils/retouches.js . >/dev/null   # échoue si une retouche ne s'applique plus

echo "== Version du Panel : $version_amont (VF $version_vf)"
# Même numéro que l'amont : la page d'administration compare ce numéro à la dernière version officielle.
sed -i "s/'canary'/'$version_amont'/" config/app.php
grep -q "'version' => '$version_amont'" config/app.php

echo "== Dépendances et compilation du frontend"
yarn install --frozen-lockfile --non-interactive
yarn tsc
yarn build:production

echo "== Archive"
rm -rf node_modules tests CONTRIBUTING.md flake.lock flake.nix phpunit.xml shell.nix .github .forgejo construction
mkdir -p "$sortie"
nom="panel-fr-$version_vf.tar.gz"
tar -czf "$sortie/$nom" * .editorconfig .env.example .eslintignore .eslintrc.js .gitignore .prettierrc.json
(cd "$sortie" && sha256sum "$nom" > "$nom.sha256")
echo "Archive prête : $sortie/$nom"
cat "$sortie/$nom.sha256"
