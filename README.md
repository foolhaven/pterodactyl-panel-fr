# Traduction française de Pterodactyl Panel (1.x et 2.x)

Traduction française de [Pterodactyl Panel](https://github.com/pterodactyl/panel), rangée **par version du Panel**.
Pour la 2.x, deux parties déployées ensemble par un même script (sauvegarde et retour arrière) :

- **lang** : fichiers de langue du Panel (`resources/lang/fr`) : messages du serveur, journal d'activité, validation ;
- **interface** : une extension du Panel qui traduit les textes de l'interface React, écrits en dur en anglais.

> **Projet non officiel.** « Pterodactyl® » est une marque de ses auteurs. Licence MIT, voir [`LICENSE.md`](LICENSE.md).
> La traduction de la 1.x (1.15.3) est dans [`1.15.3/`](1.15.3) : un correctif du code d'origine, les fichiers de
> langue et les outils de traduction, qui servent aussi de mémoire de traduction pour la 2.x.

## Versions couvertes

| Version du Panel | lang | interface | Statut |
| --- | --- | --- | --- |
| 1.15.3 | [`1.15.3/resources/lang/fr`](1.15.3/resources/lang/fr) | [`1.15.3/correctif`](1.15.3/correctif) : correctif du code (PHP, React, Blade) | Voir [`1.15.3/README.md`](1.15.3/README.md) : installation par archive construite |
| 2.0.0 (stable) | [`2.0.0/lang/fr`](2.0.0/lang/fr) : 482 clés sur 482 (100 %) | [`2.0.0/interface`](2.0.0/interface) : 1 506 textes visibles sur 1 530 (98,4 %) | Contrôlée par les tests ; la version 2.0.0+fr.5 est en service sur nos serveurs |

Chaque version 2.x a son dossier `<version>/` :

- `lang/fr/` : la traduction des fichiers de langue ;
- `reference-en/` : copie de `resources/lang/en` de cette version amont, servant de référence aux contrôles
  (voir [`2.0.0/SOURCE.md`](2.0.0/SOURCE.md)) ;
- `interface/` : l'extension `traduction-fr` (sources, dictionnaire, `dist/client.js` construit) ;
  provenance et méthode dans [`2.0.0/interface/PROVENANCE.md`](2.0.0/interface/PROVENANCE.md).

## Ce qui est traduit, et ce qui ne l'est pas

Le Panel 2.x charge les langues depuis `resources/lang/<code>/` : déposer un dossier `fr` suffit à faire apparaître
« French » dans les paramètres du compte.

| Partie | Comment | Traduite |
| --- | --- | --- |
| Messages du serveur : validation, connexion, mots de passe, exceptions, `strings`, `dashboard`, `admin`, `server` ; commandes `php artisan p:*` | `lang` | Oui, 100 % des clés |
| Journal d'activité (affiché dans le navigateur, via i18next), événements de l'administration compris | `lang` | Oui |
| Interface React : console, fichiers, bases de données, sauvegardes, planifications, réseau, utilisateurs, paramètres, administration, boîtes de dialogue, notifications | `interface` : l'extension remplace dans la page les textes qui correspondent exactement au dictionnaire (2 017 textes, 82 motifs à valeurs variables) ; dates et durées relatives converties par motif | Oui pour 98,4 % des textes visibles repérés |

L'extension ne s'active que si la page est en français (`<html lang="fr">`) : un compte qui garde « English » voit l'anglais.

**Ce qui reste en anglais, parce qu'on ne peut pas le changer sans modifier le code du Panel** :

- les e-mails (`resources/views/vendor/notifications/*`, 6 classes `app/Notifications`) et les messages d'API écrits
  en dur dans `app/` ;
- les titres d'onglet du navigateur (`document.title`) : l'extension ne traduit que le contenu de la page ;
- les données saisies ou venant de la base : noms et descriptions des eggs, variables d'eggs, noms de serveurs
  (à modifier dans l'administration) ; la sortie de la console des serveurs ;
- les textes à valeurs variables absents des motifs, et les messages réservés aux développeurs (24 textes repérés,
  voir `node outils/interface/couverture.js`) ;
- un bref affichage de l'anglais est possible avant la traduction (l'extension corrige la page après React).

**Limites de la méthode « interface »** : ce n'est pas une API du SDK. Elle repose sur un dictionnaire de textes
anglais exacts ; un texte saisi par un utilisateur identique à une entrée du dictionnaire serait traduit ; une
mise à jour du Panel qui change un texte le fait revenir en anglais jusqu'à la mise à jour du dictionnaire. La voie
propre reste une contribution amont (tout le front par i18next).

## Installation

Prérequis : un Panel Pterodactyl **exactement en 2.0.0** (le script le vérifie en comparant `resources/lang/en`
à la référence) ; `bash`, `diff`, `php` accessible pour `artisan` ; pour l'interface, les extensions activées sur le
Panel (`PTERODACTYL_EXTENSIONS_ENABLED=true` dans `.env`).

```bash
git clone https://github.com/foolhaven/pterodactyl-panel-fr.git
cd pterodactyl-panel-fr

# 1. Voir ce que le script ferait, sans rien modifier
scripts/deployer.sh --panel /var/www/pterodactyl --simuler --activer-fr

# 2. Déployer (sauvegarde automatique de l'ancien resources/lang/fr et de .env)
sudo scripts/deployer.sh --panel /var/www/pterodactyl --utilisateur www-data --activer-fr
```

Le script, dans cet ordre : vérifie la version, sauvegarde dans `storage/traduction-fr-sauvegardes/<date>/`
(`resources/lang/fr`, extension déjà installée, `.env`), remplace `resources/lang/fr`, installe l'extension
(`php artisan p:extension:install … --enable --replace`, manifeste, `dist` et `php` seulement), lance `php artisan view:clear` et `php artisan config:clear`, et avec
`--activer-fr` règle `APP_LOCALE=fr` dans `.env`. Il ne touche ni à la base, ni aux services, ni au code du Panel.

Options : `--version 2.0.0` (défaut : la plus récente), `--utilisateur www-data` (propriétaire des fichiers copiés),
`--sans-interface` (ne déployer que les fichiers de langue), `--forcer` (déployer malgré un `resources/lang/en`
différent : à éviter), `--simuler`, `--retour`. Le même script sert pour tous les Panels 2.x (VPS, dédié…).
Variable `PHP_BIN` pour choisir l'exécutable PHP.

Ensuite, chaque compte choisit **Français** dans ses paramètres : la langue est celle du compte (`APP_LOCALE`
ne vaut que pour les pages sans compte et les commandes). Pour mettre tous les comptes existants en français,
c'est une opération de base de données à décider à part (`users.language`) : le script ne le fait pas.
Rechargement forcé du navigateur (Ctrl+F5) après installation.

### Langue par défaut

Le français devient la langue par défaut du Panel, sans toucher à son code ni supprimer l'anglais.

- **`APP_LOCALE=fr`** (réglé par `--activer-fr`) : langue des pages sans compte, des commandes et valeur pré-remplie
  du formulaire de création de compte de l'administration. `APP_FALLBACK_LOCALE` reste `en` : l'anglais sert de
  langue de secours pour toute clé non traduite, et `resources/lang/en` n'est jamais touché.
- **Nouveaux comptes** : le modèle `User` met `language = 'en'` quand on ne précise rien, ce qui concernait les comptes
  créés par l'API application ou `php artisan p:user:make`. La partie PHP de l'extension (`2.0.0/interface/php/`)
  décore l'action `Pterodactyl\Contracts\Users\CreatesUsers` : sans langue renseignée, le compte prend `APP_LOCALE`
  (si c'est une langue installée). Une langue demandée explicitement est respectée. Passer par une extension, et non
  par une modification de `app/Models/User.php`, garantit qu'une mise à jour du Panel n'écrase pas ce réglage.
- **Comptes existants** : le script ne touche pas à la base. Pour les passer en français, une fois l'extension installée :
  `php artisan tinker --execute="echo Pterodactyl\Models\User::where('language','en')->update(['language'=>'fr']);"`
  (ou `UPDATE users SET language='fr' WHERE language='en';`). Chaque compte peut ensuite revenir à « English » dans ses paramètres.
- **Vérifier** : `php artisan tinker --execute="echo get_class(app(Pterodactyl\Contracts\Users\CreatesUsers::class));"`
  affiche `Foolhaven\TraductionFr\LangueParDefaut` quand l'extension est activée.
- **Retour arrière** : `deployer.sh --retour` retire (ou remplace) l'extension, donc le décorateur ; les langues des comptes déjà
  modifiées en base restent telles quelles.

### Retour arrière

```bash
sudo scripts/deployer.sh --panel /var/www/pterodactyl --retour
```

Remet le `resources/lang/fr` d'avant (ou le retire s'il n'y en avait pas), réinstalle l'extension `traduction-fr` d'avant
(par exemple le prototype 0.2.0) ou la retire si elle n'existait pas, remet le `.env` d'avant, puis vide les caches.

## Mise à jour

- **Nouvelle révision de la traduction** (même Panel) : `git pull`, puis relancer `deployer.sh`.
- **Panel mis à jour** (par exemple 2.0.1) : la traduction doit d'abord couvrir la nouvelle version. Voir les écarts :

  ```bash
  node scripts/controler.js --panel /var/www/pterodactyl
  ```

  Le script liste les clés nouvelles, supprimées ou modifiées par rapport à la version couverte. Tant que la
  nouvelle version n'a pas son dossier ici, `deployer.sh` refuse de s'installer ; les clés manquantes retomberaient
  sinon sur l'anglais (`fallback_locale`), sans casser le Panel.

## Contrôles et tests

```bash
node scripts/controler.js     # contrôle de toutes les versions
node --test tests/traduction.test.js  # tests automatiques (Node 18 ou plus, aucune dépendance)
```

Les contrôles vérifient, pour chaque version : tous les fichiers présents et aucun en trop ; **toutes** les clés
traduites et aucune en trop ; interpolations identiques à l'anglais (`:attribute`, `:count`, `:files.0.file`,
`{{x}}`), balises HTML, entités (`&laquo;`), code entre accents graves et options (`--no-interaction`) ; pluriels
`_one` / `_other` complets avec `:count` ; pas de valeur vide ; apostrophe typographique (’) ; pas d'anglais
laissé tel quel ; référence anglaise conforme à l'amont (empreintes SHA-256). Pour l'interface : dictionnaire et motifs
valides (valeurs non vides, marques `{0}` identiques, pas de motif trop large), couverture d'au moins 98 % des textes
visibles du Panel (`outils/interface/couverture.js`), `dist/client.js` à jour du dictionnaire. Les tests lancent aussi
`deployer.sh` sur un faux Panel (déploiement lang + extension, refus sur mauvaise version, retour arrière, extension
d'avant restaurée, `--sans-interface`). Les tests de l'extension elle-même (vitest, SDK 2.0.0) se lancent avec
`scripts/construire-interface.sh`, qui reconstruit aussi `dist/client.js`.

PHP n'est pas nécessaire : les fichiers de langue sont lus par un analyseur prudent (`outils/php-lang.js`) qui
refuse tout ce qui n'est pas un simple tableau de textes. La validité PHP réelle se constate à l'installation.

## Choix de traduction

Vouvoiement ; apostrophe typographique (’) ; vocabulaire de la traduction 1.x : *egg*, *nest*, *Wings*, *SFTP*
conservés ; « nœud » (*node*), « emplacement » (*location*), « montage » (*mount*), « allocation »,
« sauvegarde », « tâche planifiée » (*schedule*), « action » (*task*), « étiquette » (*tag*).

## Ajouter une version du Panel

1. `git clone --depth 1 --branch vX.Y.Z https://github.com/pterodactyl/panel` (lecture seule).
2. Créer `X.Y.Z/reference-en/` (copie de `resources/lang/en`) et `X.Y.Z/reference-en.sha256` ; ajouter `SOURCE.md`.
3. Copier `lang/fr` de la version précédente dans `X.Y.Z/lang/fr`, traduire les clés signalées par
   `node scripts/controler.js`, supprimer celles qui n'existent plus.
4. Interface : copier `interface/`, extraire les textes (`outils/interface/extraire.js <Panel>/resources/scripts`
   → `couverture/textes-X.Y.Z.json`, nécessite le paquet `typescript`), compléter le dictionnaire avec
   `node outils/interface/couverture.js X.Y.Z`, puis `scripts/construire-interface.sh X.Y.Z`.
5. Tests verts, `CHANGELOG.md`.

## Licence

Licence MIT, texte complet dans [`LICENSE.md`](LICENSE.md). L'avis de copyright d'origine de Pterodactyl
(« Copyright © Dane Everitt and contributors ») y reste en tête ; la ligne Foolhaven, en dessous, couvre seulement
l'apport propre de ce dépôt.

- Les fichiers de langue français (`*/lang/fr/`, `1.15.3/resources/lang/fr/`) traduisent les fichiers de langue
  de Pterodactyl Panel (`resources/lang/en`, copiés dans `*/reference-en/`), et le correctif `1.15.3/correctif/`
  modifie le code du Panel. Ce sont des œuvres dérivées du Panel, publiées sous la même licence MIT : l'avis de
  copyright et l'autorisation restent attachés à toutes les copies et à toute partie substantielle de ces fichiers.
- La traduction 2.x reprend la traduction 1.x (`1.15.3/`) pour les textes identiques.
- L'apport de Foolhaven (textes traduits, correctif, scripts et tests) est publié sous la même licence MIT.
- « Pterodactyl® » est une marque de ses auteurs. Ce dépôt n'est pas un projet officiel de Pterodactyl.

## Contact

Les tickets sont fermés pour l'instant : questions et signalements à `contact@foolhaven.com`.

---

Développé et maintenu par Foolhaven, studio indépendant.
