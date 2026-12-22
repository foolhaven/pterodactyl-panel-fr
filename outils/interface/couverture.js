'use strict';
// Couverture de l'interface : parmi les textes visibles extraits du Panel (couverture/textes-<version>.json,
// produit par outils/interface/extraire.js), combien sont traduits par le dictionnaire ou les motifs.
// Usage : node outils/interface/couverture.js 2.0.0   (code de sortie 1 sous le seuil de 98 %)
const fs = require('fs');
const path = require('path');

const norm = (s) => s.replace(/\s+/g, ' ').trim();
// Fichiers et textes qui ne s'affichent pas à l'utilisateur (outils de développement, classes CSS, messages internes).
const EXC = [/^api\/generated/, /^sdk\//, /^views\/(?!boot)/, /^extensions\/(registry|loader|context)/, /^themes\/classic\/views\/index\.ts/,
  /^components\/elements\/(?!AppToaster)[A-Z][A-Za-z]*\.tsx:/, /^modes\.ts/, /^components\/ui\//, /CodemirrorEditor/, /^lib\//, /^plugins\//,
  /^state\//, /^helpers\.ts/, /^components\/elements\/(dialog|dropdown|tooltip|table\/DataTable)/, /^themes\/classic\/skins/,
  /ConsoleSelectionAddon|TouchScrollAddon|useTerminal|fileEditorSession|useFileManagerModel.ts/];

function visible(m) {
  const f = m.ou[0]; const fichier = f.split(':')[0]; const t = norm(m.texte);
  if (EXC.some((r) => r.test(f) || r.test(fichier))) return false;
  if (/hidden w-|\bflex\b.*\bw-|@\w+:table-cell|var\(--|!important|\u001b/.test(t)) return false;
  if (/^(php artisan|cd \/etc|\$\{…\}$)/.test(t)) return false;
  if (/^[A-Za-z0-9_.\-\/:\[\]#=<>*,() "'\\{}…$]*$/.test(t) && !/ [A-Za-z]+ /.test(t) && !/^[A-Z][a-z]+( [A-Z]?[a-z]+)?$/.test(t)) return false;
  if (/hydrated|was rendered|renders inside|must be loaded|Invalid|Duplicate|Unknown|did not advance|did not include|number input was submitted|^[A-Z][a-z]+$/.test(t)
    && /^(api\/(pagination|server\/backups)|components\/(server\/(console|files)|admin\/(numberInput|nodes\/NodeAllocationTab|users\/UserDetail))|views|extensions|helpers|components\/elements|components\/form\/controls)/.test(f)) return false;
  return true;
}

function mesurer(textes, dico, motifs) {
  const rx = motifs.map((m) => new RegExp('^' + m.en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\\{\d\\\}|\{\d\}/g, '(.+?)') + '$'));
  const motifEn = new Set(motifs.map((m) => m.en));
  const couvert = (t) => {
    const n = norm(t);
    if (dico[n] !== undefined) return true;
    let i = 0;
    if (motifEn.has(n.replace(/\$\{…\}/g, () => `{${i++}}`))) return true;
    return rx.some((r) => r.test(n.replace(/\$\{…\}/g, 'x')));
  };
  const retenus = textes.filter(visible);
  const manquants = retenus.filter((m) => !couvert(m.texte));
  return { extraits: textes.length, retenus: retenus.length, couverts: retenus.length - manquants.length, manquants };
}

function pourVersion(racine, version) {
  const base = path.join(racine, version, 'interface');
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));
  return mesurer(lire(`couverture/textes-${version}.json`), lire('src/client/dictionnaire.json'), lire('src/client/motifs.json'));
}

module.exports = { mesurer, visible, pourVersion, norm };

if (require.main === module) {
  const v = process.argv[2] || '2.0.0';
  const r = pourVersion(path.join(__dirname, '..', '..'), v);
  const pct = (100 * r.couverts) / r.retenus;
  console.log(`${v} : ${r.extraits} textes extraits, ${r.retenus} visibles, ${r.couverts} traduits (${pct.toFixed(1)} %), ${r.manquants.length} non traduits`);
  r.manquants.forEach((m) => console.log(`  - ${m.ou[0]} : ${m.texte.slice(0, 100)}`));
  process.exit(pct >= 98 ? 0 : 1);
}
