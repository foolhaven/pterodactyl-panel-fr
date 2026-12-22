// Applique les retouches manuelles décrites dans traduction/retouches.json.
// Chaque retouche remplace un texte exact par un autre dans un fichier.
// Idempotent : si le texte « apres » est déjà présent, la retouche est ignorée.
// Échoue si le texte « avant » est introuvable (le code amont a changé : à revoir à la main).
// Usage : node traduction/outils/retouches.js [racine du dépôt]
const fs = require('fs');
const path = require('path');

const racine = process.argv[2] || path.resolve(__dirname, '..', '..');
const retouches = JSON.parse(fs.readFileSync(path.join(racine, 'traduction', 'retouches.json'), 'utf8'));
let erreurs = 0, appliquees = 0, deja = 0;

for (const r of retouches) {
    const f = path.join(racine, r.fichier);
    if (r.creer) {
        const contenu = r.contenu.join('\n') + '\n';
        if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === contenu) { deja++; continue; }
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.writeFileSync(f, contenu);
        appliquees++;
        continue;
    }
    let src = fs.readFileSync(f, 'utf8');
    // « apres » d'abord : certaines retouches ajoutent une ligne après « avant », qui reste donc présent.
    if (src.includes(r.apres)) {
        deja++;
    } else if (src.includes(r.avant)) {
        src = src.split(r.avant).join(r.apres);
        fs.writeFileSync(f, src);
        appliquees++;
    } else {
        console.error(`Retouche impossible (texte introuvable) : ${r.fichier}\n  « ${r.avant.slice(0, 80)} »`);
        erreurs++;
    }
}
console.log(`${appliquees} retouches appliquées, ${deja} déjà présentes, ${erreurs} en échec`);
process.exit(erreurs ? 1 : 0);
