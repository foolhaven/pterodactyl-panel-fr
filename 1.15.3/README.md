# Traduction française de Pterodactyl Panel 1.x (1.15.3-fr.1)

Traduction française complète de l'interface de [Pterodactyl Panel](https://github.com/pterodactyl/panel) **1.15.3** :

- espace utilisateur : connexion, compte, clés API et SSH, journal d'activité ;
- serveurs : console, fichiers, bases de données, tâches planifiées, utilisateurs, sauvegardes,
  réseau, démarrage, paramètres ;
- administration : tableau de bord, paramètres, API, emplacements, nœuds, serveurs, utilisateurs,
  montages, nests et eggs ;
- messages d'erreur et de validation, notifications, e-mails.

Version : `1.15.3-fr.1` (Pterodactyl 1.15.3, première révision de la traduction), voir [`traduction/VERSION`](traduction/VERSION).

## Contenu du dossier

| Élément | Rôle |
| --- | --- |
| [`correctif/pterodactyl-1.15.3-fr.patch`](correctif/pterodactyl-1.15.3-fr.patch) | Modifications du code d'origine (PHP, interface React, vues Blade) |
| [`resources/lang/fr/`](resources/lang/fr) | Fichiers de langue `resources/lang/fr` |
| [`traduction/`](traduction) | Dictionnaires, retouches, outils, scripts de construction et de mise à jour |
| [`appliquer.sh`](appliquer.sh) | Applique le tout sur une copie du Panel v1.15.3 |
| [`SOURCE.md`](SOURCE.md) | Version d'origine exacte |

## Installation

1. Préparer le code traduit (Node 22, Yarn 1 via `corepack enable`, git, environ 1,5 Go de mémoire libre) :

   ```bash
   git clone --branch v1.15.3 https://github.com/pterodactyl/panel panel-fr
   pterodactyl-panel-fr/1.15.3/appliquer.sh panel-fr
   cd panel-fr && git add -A && git commit -m "Pterodactyl v1.15.3 + VF 1.15.3-fr.1"
   traduction/construire.sh /chemin/de/sortie
   ```

   `construire.sh` produit `panel-fr-1.15.3-fr.1.tar.gz` et son `.sha256` (code PHP, vues, langues et
   frontend compilé), comme l'archive officielle `panel.tar.gz`.

2. Installer : même procédure que la [mise à jour officielle](https://pterodactyl.io/panel/1.0/updating.html), avec
   cette archive à la place de `panel.tar.gz`. Exemple pour `/var/www/pterodactyl`, PHP 8.3, utilisateur `www-data` :

   ```bash
   cd /var/www/pterodactyl
   VF=panel-fr-1.15.3-fr.1.tar.gz
   sha256sum -c "$VF.sha256"

   # Sauvegarde (retour arrière)
   sudo tar -czf /root/pterodactyl-avant-vf-$(date +%F-%H%M).tar.gz -C /var/www pterodactyl
   sudo mysqldump --single-transaction panel | gzip | sudo tee /root/panel-avant-vf-$(date +%F-%H%M).sql.gz >/dev/null

   sudo php artisan down
   sudo tar -xzf "$VF" -C /var/www/pterodactyl
   sudo chmod -R 755 storage/* bootstrap/cache
   sudo COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --optimize-autoloader --no-interaction
   sudo sed -i 's/^APP_LOCALE=.*/APP_LOCALE=fr/' .env
   sudo php artisan view:clear
   sudo php artisan config:clear
   sudo php artisan migrate --seed --force
   sudo chown -R www-data:www-data /var/www/pterodactyl
   sudo php artisan queue:restart
   sudo php artisan up
   ```

   `.env` et `storage/` ne sont pas dans l'archive : configuration, clés et fichiers téléversés sont conservés.
   La traduction ne demande aucune migration de base. Rechargement forcé du navigateur (Ctrl+F5) après installation.

3. Vérifier : page de connexion en français ; page d'administration « Vous utilisez le Panel Pterodactyl en
   version 1.15.3 » ; journal d'activité en français ; console, fichiers et sauvegardes d'un serveur.

### Retour arrière

```bash
cd /var/www/pterodactyl && sudo php artisan down
cd /var/www
sudo rm -rf /var/www/pterodactyl.vf && sudo mv /var/www/pterodactyl /var/www/pterodactyl.vf
sudo tar -xzf /root/pterodactyl-avant-vf-<date>.tar.gz -C /var/www
cd /var/www/pterodactyl
sudo php artisan view:clear && sudo php artisan config:clear
sudo php artisan queue:restart && sudo php artisan up
```

La base n'a pas à être restaurée : la traduction ne la modifie pas.

## Comment Pterodactyl 1.x gère les langues

| Partie | Mécanisme d'origine | Conséquence |
| --- | --- | --- |
| Messages Laravel (validation, erreurs, alertes de l'administration, journal d'activité) | `resources/lang/<langue>/*.php`, langue choisie par `APP_LOCALE` ou par la langue du compte | Il suffit d'ajouter `resources/lang/fr` |
| Frontend React (espace utilisateur et serveurs) | i18next est présent, mais presque tous les textes sont **écrits en dur en anglais** dans les composants ; seul le journal d'activité passe par i18next, et la langue y est fixée à `en` | Il faut modifier les sources **et recompiler** le frontend |
| Vues de l'administration (Blade) | Textes écrits en dur en anglais | Modification des vues |
| Messages PHP (exceptions, notifications, descriptions des permissions) | Textes en dur | Modification du code PHP |

Il n’existe donc pas de « pack de langue » pour la 1.x : une VF complète modifie forcément le code
du Panel, d’où le correctif.

## Organisation du dossier `traduction/`

| Élément | Rôle |
| --- | --- |
| `dictionnaires/frontend.json` | Textes anglais → français du frontend React (`resources/scripts`) |
| `dictionnaires/vues-blade.json` | Textes des vues Blade (`resources/views`) |
| `dictionnaires/php.json` | Messages PHP (`app`) |
| `ignores.json` | Textes relevés par les outils mais volontairement non traduits (noms techniques, classes CSS, journaux internes, commandes CLI…) |
| `retouches.json` | Modifications ciblées que les dictionnaires ne savent pas faire (langue forcée, dates en français, titres construits par gabarit, noms des permissions…) |
| `outils/` | Extraction et application (Node.js ; le frontend est analysé avec le compilateur TypeScript) |
| `construire.sh` | Construction de l'archive installable |
| `mettre-a-jour.sh` | Intégration d'une nouvelle version amont |
| `VERSION` | Version de la VF (`<version amont>-fr.<révision>`) |

Les fichiers de langue sont maintenus directement dans `resources/lang/fr/`.

Choix de traduction :

- l'interface entière est en français : la langue choisie sur un compte est ignorée (le Panel utilise
  toujours `APP_LOCALE`) ;
- apostrophe typographique (’) partout, ce qui évite les problèmes d'échappement dans le code ;
- termes conservés : *egg*, *nest*, *Wings*, *SFTP*, *OOM Killer*, *swap* ; « allocation » pour les couples IP/port ;
  « tâche planifiée » pour *schedule* et « action » pour *task*.

Non traduit, volontairement :

- les **données** fournies par les eggs (noms et descriptions des variables, descriptions des eggs et des nests) :
  elles sont en base, pas dans le code. Elles se traduisent dans l'administration, egg par egg, si besoin ;
- les commandes `php artisan p:*` (outil en ligne de commande pour l'administrateur système) ;
- les journaux techniques et les messages internes jamais affichés.

## Intégrer une nouvelle version amont (correctifs de sécurité compris)

Chaque version amont (ex. 1.15.3) doit être
intégrée, testée hors production, puis installée.

1. Suivre les avis de sécurité : <https://github.com/pterodactyl/panel/security/advisories> et les notes de version.
2. Dans la copie du Panel traduite (voir « Installation ») :
   ```bash
   traduction/mettre-a-jour.sh v1.15.3
   ```
   Le script fusionne le tag amont (la version amont gagne sur les lignes en conflit), réapplique dictionnaires et
   retouches, puis liste les nouveaux textes anglais.
3. Compléter les dictionnaires (ou `ignores.json`) pour chaque texte listé, relancer la réapplication si besoin :
   ```bash
   node traduction/outils/tsx.js apply resources/scripts traduction/dictionnaires/frontend.json
   node traduction/outils/blade-php.js apply blade resources/views traduction/dictionnaires/vues-blade.json
   node traduction/outils/blade-php.js apply php app traduction/dictionnaires/php.json
   node traduction/outils/retouches.js .
   ```
   Une retouche en échec signifie que le code amont a changé à cet endroit : adapter `retouches.json`.
4. Mettre `traduction/VERSION` à `1.15.3-fr.1`, commiter, construire, tester hors production.
5. Mettre à jour ce dossier : `git diff v1.15.3 > correctif/…`, `resources/lang/fr`, `traduction/`.

Les correctifs de sécurité qui ne sont pas dans le code (ex. 1.15.2 : PHP 8.3.36 et
`session.upload_progress.enabled = Off` dans PHP-FPM) se règlent sur le serveur, indépendamment de la VF.

## Contrôle de couverture

Sur une copie **non traduite** du code amont :

```bash
git worktree add /tmp/amont v1.15.3
node traduction/outils/verifier.js /tmp/amont
```

Résultat attendu : « Aucun nouveau texte : la traduction couvre tout le code amont. »

---

« Pterodactyl® » est une marque de ses auteurs ; cette traduction n'est pas un projet officiel. Licence MIT, voir
[`LICENSE.md`](../LICENSE.md).

Développé et maintenu par Foolhaven, studio indépendant.
