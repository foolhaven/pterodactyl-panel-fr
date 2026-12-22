'use strict';
// Contrôles de la traduction : couverture, clés en trop, interpolations, pluriels, typographie.
// Utilisé par les tests (tests/) et par scripts/controler.js. Aucune dépendance, Node 18+.
const fs = require('fs');
const path = require('path');
const { parse, flatten, listPhp } = require('./php-lang.js');

// Textes volontairement identiques à l’anglais (nom propre, mention légale).
const IDENTIQUES_AUTORISES = ['strings.php:copyright'];

// Éléments qui doivent rester identiques entre l'anglais et le français.
function jetons(texte) {
  const trouves = [];
  const motifs = [
    [/:[A-Za-z_]\w*(?:\.\w+)*/g, 'laravel'],   // :attribute, :count, :files.0.file
    [/\{\{\s*[^}]+?\s*\}\}/g, 'moustaches'],     // {{x}}
    [/<\/?[A-Za-z][^>]*>/g, 'balise'],           // balises HTML
    [/&[A-Za-z]+;|&#\d+;/g, 'entite'],           // &laquo;
    [/`[^`]*`/g, 'code'],                        // `--no-password`
    [/(?<![\w-])--[a-z][a-z-]*/g, 'option'],     // --no-interaction
  ];
  for (const [re, type] of motifs) for (const m of texte.matchAll(re)) trouves.push(`${type}:${m[0].replace(/\s+/g, '')}`);
  return trouves.sort();
}

function lire(dossier) {
  const out = {};
  for (const f of listPhp(dossier)) {
    const brut = fs.readFileSync(path.join(dossier, f), 'utf8');
    out[f] = { brut, plat: flatten(parse(brut, f)) };
  }
  return out;
}

/**
 * Compare un dossier de langue français à la référence anglaise.
 * Retourne { erreurs: string[], stats: { fichiers, cles, traduites } }.
 */
function controler(dossierEn, dossierFr, options = {}) {
  const erreurs = [];
  let en, fr;
  try { en = lire(dossierEn); } catch (e) { return { erreurs: [`Référence anglaise illisible : ${e.message}`], stats: {} }; }
  try { fr = lire(dossierFr); } catch (e) { return { erreurs: [`Traduction illisible : ${e.message}`], stats: {} }; }

  let cles = 0; let traduites = 0;
  for (const f of Object.keys(en)) if (!fr[f]) erreurs.push(`Fichier manquant : ${f}`);
  for (const f of Object.keys(fr)) if (!en[f]) erreurs.push(`Fichier en trop : ${f}`);

  for (const f of Object.keys(en)) {
    if (!fr[f]) { cles += Object.keys(en[f].plat).length; continue; }
    const e = en[f].plat; const t = fr[f].plat;
    if (fr[f].brut.charCodeAt(0) === 0xfeff) erreurs.push(`${f} : BOM interdit`);
    if (fr[f].brut.includes('\r')) erreurs.push(`${f} : fins de ligne CRLF (LF attendu)`);
    if (!fr[f].brut.startsWith('<?php')) erreurs.push(`${f} : doit commencer par <?php`);
    for (const k of Object.keys(e)) {
      cles++;
      if (!(k in t)) { erreurs.push(`${f} : clé manquante « ${k} »`); continue; }
      const v = t[k];
      if (v.trim() === '') { erreurs.push(`${f} : « ${k} » est vide`); continue; }
      traduites++;
      const a = jetons(e[k]).join('|'); const b = jetons(v).join('|');
      if (a !== b) erreurs.push(`${f} : « ${k} » interpolations différentes\n      en : ${jetons(e[k]).join(' ')}\n      fr : ${jetons(v).join(' ')}`);
      if (v.includes("'")) erreurs.push(`${f} : « ${k} » contient une apostrophe droite (utiliser ’)`);
      if (v === e[k] && /\s/.test(v.trim()) && ![...IDENTIQUES_AUTORISES, ...(options.identiques || [])].includes(`${f}:${k}`)) erreurs.push(`${f} : « ${k} » identique à l’anglais`);
      if (/^\s|\s$/.test(v) !== /^\s|\s$/.test(e[k])) erreurs.push(`${f} : « ${k} » espaces en début ou fin différents de l’anglais`);
    }
    for (const k of Object.keys(t)) if (!(k in e)) erreurs.push(`${f} : clé en trop « ${k} »`);
    // Pluriels : chaque groupe « x_one » / « x_other » doit exister dans les deux langues.
    for (const k of Object.keys(e)) {
      const m = /^(.*)_(one|other)$/.exec(k);
      if (m) {
        const autre = `${m[1]}_${m[2] === 'one' ? 'other' : 'one'}`;
        if (!(k in t) || !(autre in t)) erreurs.push(`${f} : pluriel incomplet pour « ${m[1]} »`);
        if (e[k].includes(':count') && k in t && !t[k].includes(':count')) erreurs.push(`${f} : « ${k} » doit contenir :count`);
      }
    }
  }
  return { erreurs, stats: { fichiers: Object.keys(en).length, cles, traduites } };
}

// Versions couvertes : sous-dossiers de la racine contenant lang/fr et reference-en.
function versions(racine) {
  return fs.readdirSync(racine, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^\d+\.\d+\.\d+/.test(d.name) && fs.existsSync(path.join(racine, d.name, 'lang', 'fr')))
    .map((d) => d.name).sort();
}

module.exports = { controler, jetons, versions, lire };
