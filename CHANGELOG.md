# Journal des modifications

Le numéro suit le Panel couvert : `2.0.0+fr.N` = Pterodactyl 2.0.0, révision N de la traduction. Le suffixe est une
métadonnée de build (`+`), seule forme que Composer\Semver, donc le Panel, accepte dans `extension.json` : `2.0.0-fr.N` est refusé.

## 2.0.0+fr.5 — 17/12/2026

Textes restés en anglais vus sur un Panel en service.

- Cartes de serveurs du tableau de bord : « of Unlimited », « of 12 GiB », « of 100 % » deviennent « sur Illimité », « sur 12 GiB », « sur 100 % » (règle de code, pas un motif : « of » seul serait trop large).
- Graphiques de la console : « 1 Bytes », « 2 Bytes » deviennent « 1 octet », « 2 octets » (singulier sous 2). KiB, MiB, GiB et TiB restent tels quels, usage courant en français.
- Texte parasite « -16742.800000071526 » vu une fois sous le pied de page de la console : l'extension ne peut pas en être la cause (elle ne produit que des textes du dictionnaire, des motifs, des dates et des durées ; un texte sans correspondance reste intact, un test le vérifie). Il vient très probablement de l'axe masqué du graphique (recharts) du Panel, c'est-à-dire de l'amont.
- Couverture de l'interface inchangée : 1 506 textes visibles sur 1 530 (98,4 %), l'outil ne compte que les textes écrits en dur, pas les valeurs calculées comme celles-ci.

## 2.0.0+fr.4 — 17/12/2026

Le français devient la langue par défaut des nouveaux comptes.

- Partie PHP de l'extension `traduction-fr` (`2.0.0/interface/php/`, déclarée par `provider` et `autoload` dans
  `extension.json`) : un décorateur de l'action `CreatesUsers` donne `config('app.locale')` (`APP_LOCALE`) aux comptes
  créés sans langue (API application, `php artisan p:user:make`), que le modèle `User` laissait en anglais.
  Une langue explicitement demandée est respectée ; aucun fichier du Panel n'est modifié, donc une mise à jour du Panel ne l'écrase pas.
- `deployer.sh` embarque le dossier `php/` dans l'extension installée ; le retour arrière reste automatique.
- Tests : le manifeste déclare la partie PHP (fournisseur, préfixe PSR-4 permis), le déploiement l'embarque.
- README : section « Langue par défaut » (comptes existants, nouveaux comptes, anglais en secours).

## 2.0.0+fr.3 — 17/12/2026

Correctif du déploiement (premier essai réel sur un Panel de test).

- Numéro de version de l'extension : `2.0.0+fr.3` (le Panel refusait `2.0.0-fr.2` : « Invalid version string »).
  Un test reproduit la validation de `Composer\Semver\VersionParser::normalize`.
- `deployer.sh` : le repère `derniere` est écrit juste après la sauvegarde ; si l'installation (ou toute étape
  suivante) échoue, le script lance lui-même le retour arrière et sort en erreur.
- `deployer.sh` : plus de faux avertissement quand `PTERODACTYL_EXTENSIONS_ENABLED` est absent de `.env` (défaut du Panel : activé).

## 2.0.0+fr.2 — 17/12/2026 (non installable : numéro de version refusé par le Panel)

Partie « interface » (extension du Panel `traduction-fr`).

- `2.0.0/interface` : extension reprise d’un prototype interne 0.2.0 et adaptée à la 2.0.0 stable ; dictionnaire
  de 2 017 textes et 82 motifs, 98,4 % des textes visibles de l'interface 2.0.0 (88,0 % avec le prototype seul) ;
  alignée sur la VF 1.15.3-fr.1 (même texte anglais, même français).
- Ne s'active que si la page est en français ; ne force plus la langue de tous les comptes ; plus de vue `server.power` remplacée.
- `scripts/deployer.sh` : installe aussi l'extension (sauvegarde de l'extension d'avant, retour arrière, `--sans-interface`).
- `scripts/construire-interface.sh`, `outils/interface/` (extraction et couverture), tests de l'interface.

## 2.0.0+fr.1 — 17/12/2026

Première version.

- Fichiers de langue français de Pterodactyl Panel **2.0.0** (14 fichiers, 482 clés, couverture 100 %) :
  journal d'activité (dont les événements de l'administration, nouveaux en 2.x), authentification, validation,
  exceptions, pagination, mots de passe, commandes `php artisan p:*`.
- 350 textes repris de la traduction 1.x (`1.15.3/`), 132 textes nouveaux traduits.
- `scripts/deployer.sh` : déploiement avec sauvegarde et retour arrière.
- `scripts/controler.js` et tests automatiques (couverture, clés en trop, interpolations, pluriels,
  typographie, déploiement sur un faux Panel).
- Non couvert : interface React et e-mails en dur (voir le README).
