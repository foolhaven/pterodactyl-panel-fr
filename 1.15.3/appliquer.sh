#!/usr/bin/env bash
# Applique la traduction française 1.15.3-fr.1 sur une copie du code de Pterodactyl Panel v1.15.3.
#
#   git clone --branch v1.15.3 https://github.com/pterodactyl/panel panel-fr
#   1.15.3/appliquer.sh panel-fr
#
# Le script vérifie que la copie est bien en v1.15.3 et sans modification, applique le correctif
# (app, interface React, vues), ajoute resources/lang/fr et le dossier traduction/ (outils et dictionnaires).
# Ensuite : commiter, puis construire l'archive installable avec traduction/construire.sh (voir README.md).
set -euo pipefail
ici="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cible="${1:?Usage : appliquer.sh <copie du Panel en v1.15.3>}"
cd "$cible"
[ -f artisan ] || { echo "Erreur : $cible n'est pas un Panel (artisan introuvable)" >&2; exit 1; }
attendu=8fd1225e316c52b2b98a8706e3c35b5ecae01925
if [ "$(git rev-parse HEAD 2>/dev/null)" != "$attendu" ]; then
  echo "Erreur : la copie n'est pas au commit du tag v1.15.3 ($attendu)." >&2; exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "Erreur : la copie contient des modifications : arrêt." >&2; exit 1
fi
git apply --check "$ici/correctif/pterodactyl-1.15.3-fr.patch"
git apply "$ici/correctif/pterodactyl-1.15.3-fr.patch"
cp -r "$ici/resources/lang/fr" resources/lang/fr
cp -r "$ici/traduction" traduction
node traduction/outils/retouches.js . >/dev/null
echo "Traduction 1.15.3-fr.1 appliquée. Suite :"
echo "  git add -A && git commit -m \"Pterodactyl v1.15.3 + VF 1.15.3-fr.1\""
echo "  traduction/construire.sh /chemin/de/sortie"
