#!/usr/bin/env bash
# Déploiement de la traduction française dans un Panel Pterodactyl 2.x (même script pour tous les Panels).
#
#   scripts/deployer.sh --panel /var/www/pterodactyl [--version 2.0.0] [--activer-fr] [--sans-interface] [--simuler] [--forcer]
#   scripts/deployer.sh --panel /var/www/pterodactyl --retour
#
# Deux parties, déployées ensemble :
#   - « lang »      : <version>/lang/fr copié dans resources/lang/fr (messages du serveur, journal d'activité) ;
#   - « interface » : l'extension <version>/interface (textes de l'interface React), installée avec
#                     « php artisan p:extension:install … --enable --replace ». --sans-interface l'ignore.
# Étapes :
#   1. vérifie que le dossier est un Panel dont resources/lang/en correspond à la version demandée ;
#   2. sauvegarde resources/lang/fr, l'extension déjà installée (extensions/traduction-fr) et .env
#      (avec --activer-fr) dans storage/traduction-fr-sauvegardes/<date>/, puis écrit le repère « derniere » ;
#   3. remplace resources/lang/fr ; installe l'extension ;
#   4. lance « php artisan view:clear » et « php artisan config:clear » ;
#   5. avec --activer-fr : règle APP_LOCALE=fr dans .env.
# Le retour arrière (--retour) remet la dernière sauvegarde (lang, extension d'avant ou retrait de la nôtre, .env).
# Il se lance tout seul si une étape échoue après la sauvegarde ; le script sort alors en erreur.
# Rien d'autre n'est touché : ni base de données, ni services, ni code du Panel.
#
# Variables : PHP_BIN (défaut : php). Lancer avec l'utilisateur du Panel ou en root (puis --utilisateur www-data).
set -euo pipefail

ici="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
panel=""; version=""; activer=0; simuler=0; forcer=0; retour=0; utilisateur=""; interface=1
php="${PHP_BIN:-php}"
ID_EXT="traduction-fr"

usage() { sed -n '2,24p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; }
die() { echo "Erreur : $*" >&2; exit 1; }
agir() { if [ "$simuler" = 1 ]; then echo "[simulation] $*"; else "$@"; fi; }

while [ $# -gt 0 ]; do
  case "$1" in
    --panel) panel="${2:-}"; shift 2 ;;
    --version) version="${2:-}"; shift 2 ;;
    --activer-fr) activer=1; shift ;;
    --sans-interface) interface=0; shift ;;
    --simuler) simuler=1; shift ;;
    --forcer) forcer=1; shift ;;
    --retour) retour=1; shift ;;
    --utilisateur) utilisateur="${2:-}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) die "option inconnue : $1 (voir --help)" ;;
  esac
done

[ -n "$panel" ] || die "--panel DOSSIER est obligatoire"
panel="$(cd "$panel" 2>/dev/null && pwd)" || die "dossier introuvable : $panel"
[ -f "$panel/artisan" ] || die "$panel n'est pas un Panel (artisan introuvable)"
[ -d "$panel/resources/lang/en" ] || die "$panel/resources/lang/en introuvable"

sauv="$panel/storage/traduction-fr-sauvegardes"
artisan() {
  if [ "$simuler" = 1 ]; then echo "[simulation] cd $panel && $php artisan $*"; return 0; fi
  ( cd "$panel" && "$php" artisan "$@" )
}
vider_caches() { artisan view:clear; artisan config:clear; }

# --- retour arrière -----------------------------------------------------------------------------------------
if [ "$retour" = 1 ]; then
  [ -f "$sauv/derniere" ] || die "aucune sauvegarde à restaurer ($sauv/derniere absent)"
  dossier="$sauv/$(cat "$sauv/derniere")"
  [ -d "$dossier" ] || die "sauvegarde introuvable : $dossier"
  echo "Retour arrière depuis $dossier"
  agir rm -rf "${panel:?}/resources/lang/fr"
  if [ -d "$dossier/fr" ]; then agir cp -a "$dossier/fr" "$panel/resources/lang/fr"; else echo "Il n'y avait pas de resources/lang/fr avant : dossier retiré."; fi
  if [ -f "$dossier/env" ]; then agir cp -p "$dossier/env" "$panel/.env"; echo ".env restauré."; fi
  if [ -f "$dossier/interface-geree" ]; then
    if [ -d "$dossier/interface-avant" ]; then
      echo "Extension $ID_EXT : réinstallation de la version d'avant."
      artisan p:extension:install "$dossier/interface-avant" --enable --replace
    else
      echo "Extension $ID_EXT : retrait (elle n'était pas installée avant)."
      artisan p:extension:remove "$ID_EXT" || echo "Extension $ID_EXT : retrait impossible (probablement jamais installée)." >&2
    fi
  fi
  vider_caches
  echo "Retour arrière terminé."
  exit 0
fi

# --- déploiement --------------------------------------------------------------------------------------------
if [ -z "$version" ]; then
  version="$(ls -1 "$ici" | grep -E '^[0-9]+\.[0-9]+\.[0-9]+' | sort -V | tail -n 1 || true)"
  [ -n "$version" ] || die "aucune version de traduction dans $ici"
fi
src="$ici/$version/lang/fr"; ref="$ici/$version/reference-en"; ext="$ici/$version/interface"
[ -d "$src" ] || die "version non couverte : $version (dossier $src absent)"
if [ "$interface" = 1 ] && [ ! -f "$ext/dist/client.js" ]; then
  die "l'extension $version/interface n'est pas construite (dist/client.js absent) : scripts/construire-interface.sh, ou --sans-interface"
fi

if ! diff -rq "$ref" "$panel/resources/lang/en" >/dev/null 2>&1; then
  if [ "$forcer" = 1 ]; then echo "Attention : resources/lang/en du Panel diffère de la version $version (--forcer : on continue)."
  else
    echo "resources/lang/en du Panel diffère de la référence $version :" >&2
    diff -rq "$ref" "$panel/resources/lang/en" >&2 || true
    die "ce Panel n'est pas en $version. Lancer « node scripts/controler.js --panel $panel » pour voir les écarts, ou --forcer."
  fi
fi

# Variable absente = défaut du Panel (extensions activées) : l'avertissement ne concerne qu'une valeur explicitement fausse.
if [ "$interface" = 1 ] && grep -qE '^PTERODACTYL_EXTENSIONS_ENABLED=' "$panel/.env" 2>/dev/null \
   && ! grep -qiE "^PTERODACTYL_EXTENSIONS_ENABLED=[\"']?(true|1)[\"']?[[:space:]]*\$" "$panel/.env"; then
  echo "Attention : PTERODACTYL_EXTENSIONS_ENABLED n'est pas à « true » dans .env : l'extension s'installera mais ne se chargera pas." >&2
fi

horodatage="$(date +%Y%m%d-%H%M%S)"
dossier="$sauv/$horodatage"
echo "Panel : $panel — traduction $version — sauvegarde : $dossier"
agir mkdir -p "$dossier"
if [ -d "$panel/resources/lang/fr" ]; then agir cp -a "$panel/resources/lang/fr" "$dossier/fr"; else echo "Pas de resources/lang/fr existant (rien à sauvegarder)."; fi
if [ "$activer" = 1 ] && [ -f "$panel/.env" ]; then agir cp -p "$panel/.env" "$dossier/env"; fi
if [ "$interface" = 1 ]; then
  agir touch "$dossier/interface-geree"
  if [ -d "$panel/extensions/$ID_EXT" ]; then agir cp -a "$panel/extensions/$ID_EXT" "$dossier/interface-avant"; fi
fi

# Le repère est écrit dès que la sauvegarde est faite : --retour est possible quelle que soit l'étape qui échoue ensuite.
if [ "$simuler" = 0 ]; then echo "$horodatage" > "$sauv/derniere"; else echo "[simulation] écriture de $sauv/derniere"; fi

# Échec en cours de route : retour arrière automatique, puis sortie en erreur.
prepa=""
en_cours=1
fin() {
  code=$?
  if [ -n "$prepa" ]; then rm -rf "${prepa:?}"; fi
  if [ "$en_cours" = 1 ] && [ "$code" -ne 0 ]; then
    en_cours=0
    echo "ÉCHEC (code $code) : retour arrière automatique." >&2
    PHP_BIN="$php" bash "$ici/scripts/deployer.sh" --panel "$panel" --retour >&2 || echo "Le retour arrière automatique a lui-même échoué : voir $dossier." >&2
    exit "$code"
  fi
}
trap fin EXIT

agir rm -rf "${panel:?}/resources/lang/fr"
agir cp -a "$src" "$panel/resources/lang/fr"
if [ -n "$utilisateur" ]; then agir chown -R "$utilisateur": "$panel/resources/lang/fr"; fi

if [ "$interface" = 1 ]; then
  # Seuls les fichiers d'exécution sont installés (manifeste, dist et php), pas les sources ni les tests.
  prepa="$(mktemp -d)"
  mkdir -p "${prepa:?}/$ID_EXT"
  cp "$ext/extension.json" "$prepa/$ID_EXT/"
  cp -r "$ext/dist" "$prepa/$ID_EXT/dist"
  if [ -d "$ext/php" ]; then cp -r "$ext/php" "$prepa/$ID_EXT/php"; fi
  find "${prepa:?}/$ID_EXT/dist" -name '*.map' -delete
  artisan p:extension:install "$prepa/$ID_EXT" --enable --replace
fi

if [ "$activer" = 1 ]; then
  [ -f "$panel/.env" ] || die ".env introuvable : impossible d'activer APP_LOCALE"
  if [ "$simuler" = 1 ]; then echo "[simulation] APP_LOCALE=fr dans .env"
  elif grep -q '^APP_LOCALE=' "$panel/.env"; then sed -i.tmp 's/^APP_LOCALE=.*/APP_LOCALE=fr/' "$panel/.env" && rm -f "$panel/.env.tmp"
  else printf '\nAPP_LOCALE=fr\n' >> "$panel/.env"; fi
fi

vider_caches
en_cours=0
echo "Terminé. Chaque compte choisit « Français » dans ses paramètres ; --activer-fr règle la langue par défaut."
echo "Retour arrière : scripts/deployer.sh --panel $panel --retour"
