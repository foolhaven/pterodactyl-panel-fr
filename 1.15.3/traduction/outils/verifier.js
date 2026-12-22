// Rapport des textes anglais du code amont qui ne sont ni traduits ni volontairement ignorés.
// À lancer sur une copie NON traduite du code amont (par exemple un « git worktree » sur le tag amont).
// Usage : node traduction/outils/verifier.js <copie amont> [--maj-ignores]
//   --maj-ignores : ajoute les textes non traduits à ignores.json (après relecture uniquement !)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const amont = path.resolve(process.argv[2] || '.');
const majIgnores = process.argv.includes('--maj-ignores');
const ici = path.resolve(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'vf-'));

const lots = [
    { nom: 'frontend', outil: 'tsx.js', args: ['extract', path.join(amont, 'resources/scripts')] },
    { nom: 'vues-blade', outil: 'blade-php.js', args: ['extract', 'blade', path.join(amont, 'resources/views')] },
    { nom: 'php', outil: 'blade-php.js', args: ['extract', 'php', path.join(amont, 'app')] },
];
const ignoresFichier = path.join(ici, 'ignores.json');
const ignores = fs.existsSync(ignoresFichier) ? JSON.parse(fs.readFileSync(ignoresFichier, 'utf8')) : {};
let manquants = 0;
for (const l of lots) {
    const sortie = path.join(tmp, l.nom + '.json');
    execFileSync(process.execPath, [path.join(__dirname, l.outil), ...l.args, sortie], { stdio: 'ignore' });
    const extrait = JSON.parse(fs.readFileSync(sortie, 'utf8'));
    const dico = JSON.parse(fs.readFileSync(path.join(ici, 'dictionnaires', l.nom + '.json'), 'utf8'));
    const ign = new Set(ignores[l.nom] || []);
    const absents = extrait.filter((x) => !(x.texte in dico) && !ign.has(x.texte));
    if (absents.length) {
        console.log(`\n== ${l.nom} : ${absents.length} texte(s) à traduire ou à ignorer`);
        for (const x of absents) console.log(`  ${JSON.stringify(x.texte)}   (${x.ou.join(', ')})`);
    }
    manquants += absents.length;
    if (majIgnores) ignores[l.nom] = [...ign, ...absents.map((x) => x.texte)].sort();
    // textes du dictionnaire qui n'existent plus en amont (à nettoyer un jour)
    const presents = new Set(extrait.map((x) => x.texte));
    const obsoletes = Object.keys(dico).filter((k) => !presents.has(k));
    if (obsoletes.length) console.log(`   (${obsoletes.length} entrée(s) du dictionnaire ${l.nom} ne servent plus)`);
}
if (majIgnores) fs.writeFileSync(ignoresFichier, JSON.stringify(ignores, null, 1) + '\n');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(manquants ? `\n${manquants} texte(s) sans traduction.` : '\nAucun nouveau texte : la traduction couvre tout le code amont.');
process.exit(manquants && !majIgnores ? 2 : 0);
