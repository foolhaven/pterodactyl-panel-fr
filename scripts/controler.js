#!/usr/bin/env node
'use strict';
// Contrôle de la traduction.
//   node scripts/controler.js                 contrôle toutes les versions du dépôt
//   node scripts/controler.js --panel DOSSIER compare aussi resources/lang/en d’un Panel à la traduction
//                                             (utile après une mise à jour du Panel : liste les textes nouveaux)
const path = require('path');
const fs = require('fs');
const { controler, versions } = require('../outils/controle.js');

const racine = path.join(__dirname, '..');
const args = process.argv.slice(2);
const i = args.indexOf('--panel');
const panel = i >= 0 ? args[i + 1] : null;
let echec = false;

for (const v of versions(racine)) {
  const r = controler(path.join(racine, v, 'reference-en'), path.join(racine, v, 'lang', 'fr'));
  const { fichiers, cles, traduites } = r.stats;
  console.log(`${v} : ${fichiers} fichiers, ${traduites}/${cles} clés traduites` + (r.erreurs.length ? `, ${r.erreurs.length} erreur(s)` : ' — OK'));
  r.erreurs.forEach((e) => console.log('  - ' + e));
  if (r.erreurs.length) echec = true;
}

if (panel) {
  const en = path.join(panel, 'resources', 'lang', 'en');
  if (!fs.existsSync(en)) { console.error(`Pas de resources/lang/en dans ${panel}`); process.exit(2); }
  const dispo = versions(racine);
  const hist = dispo.map((v) => ({ v, r: controler(en, path.join(racine, v, 'lang', 'fr')) }));
  const ok = hist.find((h) => h.r.erreurs.length === 0);
  if (ok) console.log(`Le Panel ${panel} correspond exactement à la traduction ${ok.v}.`);
  else {
    const meilleur = hist.sort((a, b) => a.r.erreurs.length - b.r.erreurs.length)[0];
    console.log(`Le Panel ${panel} ne correspond à aucune version couverte. Écarts avec ${meilleur ? meilleur.v : '—'} :`);
    if (meilleur) meilleur.r.erreurs.forEach((e) => console.log('  - ' + e));
    echec = true;
  }
}
process.exit(echec ? 1 : 0);
