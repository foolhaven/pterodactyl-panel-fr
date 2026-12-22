# Provenance de l'extension « interface »

| Élément | Origine |
| --- | --- |
| Base | prototype interne de l’extension, version 0.2.0, identique à l’extension essayée sur un Panel de test (empreintes SHA-256 de `dictionnaire.json`, `motifs.json`, `traducteur.ts`, `index.tsx` vérifiées) |
| `dictionnaire.json` | 1 790 entrées du prototype + 223 entrées nouvelles pour la 2.0.0 stable (textes ajoutés après la bêta : montages, étiquettes, extensions, logo, avatars, notifications d'administration…) ; 13 entrées alignées sur la VF 1.15.3-fr.1 (même texte anglais, même français) |
| `motifs.json` | 21 motifs du prototype + 61 nouveaux |
| Mémoire de traduction | dictionnaires de la traduction 1.x (`1.15.3/traduction/dictionnaires`, VF `1.15.3-fr.1`) : 1 232 textes ; sur les 589 textes de l'interface 2.0.0 qu'ils contiennent, 584 ont le même français, 5 sont des sigles sans traduction |
| `textes-2.0.0.json` (`couverture/`) | extraction des textes visibles de `resources/scripts` du tag `v2.0.0` du Panel (MIT) par `outils/interface/extraire.js` |
| Changements par rapport au prototype | plus de fournisseur PHP (la langue vient de `lang/fr` ; le prototype forçait `fr` pour tous les comptes) ; plus de remplacement de la vue `server.power` (le dictionnaire suffit) ; manifeste `panel ^2.0.0`, `sdk >=2.0.0 <3.0` ; construit contre le SDK 2.0.0 du tag `v2.0.0` |

`dist/client.js` est le résultat de `scripts/construire-interface.sh` (Node 22, SDK 2.0.0 construit depuis le tag du Panel) ;
reconstruit le 17/12/2026 (2.0.0+fr.5) : SHA-256 `1dd860ac4b20fb3900f82c1bda0e6106b5bbdbfec33d54c3a2f497ff8602f3a5`.
Typage (`tsc`) et 10 tests vitest réussis contre ce SDK.
