#!/usr/bin/env bash
# Intègre une nouvelle version amont de Pterodactyl (correctifs de sécurité compris) dans la VF.
#
# Principe : on fusionne le tag amont ; en cas de conflit sur une ligne traduite, la version amont
# gagne (-X theirs), puis on réapplique les dictionnaires et les retouches. Rien n'est poussé.
#
# Usage : traduction/mettre-a-jour.sh v1.15.3
# Ensuite : relire le rapport, compléter traduction/dictionnaires/*.json, relancer ce script si besoin,
# mettre à jour traduction/VERSION, construire (traduction/construire.sh), tester hors production.
set -euo pipefail

tag="${1:?Usage : traduction/mettre-a-jour.sh <tag amont, ex. v1.15.3>}"
cd "$(dirname "$0")/.."

if [ -n "$(git status --porcelain)" ]; then
    echo "Le dépôt contient des modifications non commitées : arrêt." >&2
    exit 1
fi

git remote get-url amont >/dev/null 2>&1 || git remote add amont https://github.com/pterodactyl/panel.git
git fetch --no-tags amont "refs/tags/$tag:refs/tags/$tag"

echo "== Fusion de $tag (la version amont gagne en cas de conflit)"
git merge --no-ff --no-commit -X theirs "$tag" || true
conflits="$(git diff --name-only --diff-filter=U)"
if [ -n "$conflits" ]; then
    echo "Conflits à résoudre à la main (fichiers supprimés ou renommés en amont) :" >&2
    echo "$conflits" >&2
    exit 1
fi

[ -d node_modules/typescript ] || yarn install --frozen-lockfile --non-interactive

echo "== Réapplication de la traduction"
node traduction/outils/tsx.js apply resources/scripts traduction/dictionnaires/frontend.json
node traduction/outils/blade-php.js apply blade resources/views traduction/dictionnaires/vues-blade.json
node traduction/outils/blade-php.js apply php app traduction/dictionnaires/php.json
node traduction/outils/retouches.js .

echo "== Textes amont sans traduction"
amont="$(mktemp -d)"
git worktree add -q --detach "$amont" "$tag"
node traduction/outils/verifier.js "$amont" || true
git worktree remove --force "$amont"

echo
echo "Fusion préparée, non commitée. Vérifier « git diff --cached » et « git diff », puis :"
echo "  git add -A && git commit -m \"Pterodactyl $tag + VF\""
