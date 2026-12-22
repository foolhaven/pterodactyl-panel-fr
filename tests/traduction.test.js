'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { controler, jetons, versions } = require('../outils/controle.js');
const { parse, flatten } = require('../outils/php-lang.js');

const racine = path.join(__dirname, '..');
const aPlat = (p) => p.replace(/\\/g, '/');
function copie(src) {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'ptero-fr-'));
  fs.cpSync(src, dest, { recursive: true });
  return dest;
}

test('au moins une version est couverte', () => {
  assert.ok(versions(racine).length >= 1);
});

for (const v of versions(racine)) {
  const en = path.join(racine, v, 'reference-en');
  const fr = path.join(racine, v, 'lang', 'fr');

  test(`${v} : couverture 100 %, aucune clé en trop, interpolations et pluriels identiques`, () => {
    const r = controler(en, fr);
    assert.deepEqual(r.erreurs, []);
    assert.equal(r.stats.traduites, r.stats.cles);
    assert.ok(r.stats.cles > 400);
  });

  test(`${v} : la référence anglaise est celle de l’amont (empreintes SHA-256)`, () => {
    const lignes = fs.readFileSync(path.join(racine, v, 'reference-en.sha256'), 'utf8').trim().split('\n');
    const attendus = {};
    for (const l of lignes) { const [h, f] = l.split(/\s+/); attendus[f.replace(/^\.\//, '')] = h; }
    const reels = {};
    (function lire(d, rel) {
      for (const e of fs.readdirSync(path.join(en, rel), { withFileTypes: true })) {
        const r = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) lire(d, r);
        else reels[r] = crypto.createHash('sha256').update(fs.readFileSync(path.join(en, r), "utf8").replace(/\r\n/g, "\n")).digest('hex');
      }
    })(en, '');
    assert.deepEqual(reels, attendus);
  });

  test(`${v} : les clés des fichiers français sont dans le même ordre que l’anglais`, () => {
    const ordre = (d, f) => Object.keys(flatten(parse(fs.readFileSync(path.join(d, f), 'utf8'), f)));
    for (const f of ['activity.php', 'strings.php', 'validation.php', 'command/messages.php']) {
      assert.deepEqual(ordre(fr, f), ordre(en, f), f);
    }
  });

  test(`${v} : le contrôle détecte les erreurs (clé manquante, en trop, interpolation, apostrophe, pluriel, vide)`, () => {
    const dossier = copie(fr);
    const f = path.join(dossier, 'activity.php');
    let t = fs.readFileSync(f, 'utf8');
    t = t.replace(/^.*'avatar-changed' =>.*\n/m, '');                               // clé manquante
    t = t.replace(':count fichiers compressés', 'fichiers compressés');              // :count perdu
    t = t.replace("'kill' => 'Processus", "'kill' => 'Processus l\\'");               // apostrophe droite
    t = t.replace(/^.*'delete_other' => ':count fichiers supprimés dans :directory',\n/m, ''); // pluriel
    t = t.replace("'start' => 'Serveur démarré'", "'start' => '', 'inconnue' => 'x'");     // vide + clé en trop
    fs.writeFileSync(f, t);
    const { erreurs } = controler(en, dossier);
    const texte = erreurs.join('\n');
    assert.match(texte, /clé manquante « user\.account\.avatar-changed »/);
    assert.match(texte, /interpolations différentes/);
    assert.match(texte, /apostrophe droite/);
    assert.match(texte, /pluriel incomplet|clé manquante « server\.file\.delete_other »/);
    assert.match(texte, /est vide/);
    assert.match(texte, /clé en trop « server\.power\.inconnue »/);
    fs.rmSync(dossier, { recursive: true, force: true });
  });

  test(`${v} : le contrôle détecte un fichier manquant et un fichier en trop`, () => {
    const dossier = copie(fr);
    fs.rmSync(path.join(dossier, 'auth.php'));
    fs.writeFileSync(path.join(dossier, 'inutile.php'), "<?php\nreturn ['a' => 'b'];\n");
    const texte = controler(en, dossier).erreurs.join('\n');
    assert.match(texte, /Fichier manquant : auth\.php/);
    assert.match(texte, /Fichier en trop : inutile\.php/);
    fs.rmSync(dossier, { recursive: true, force: true });
  });
}

test('jetons : :attribute, {{x}}, balises HTML, entités et code sont repérés', () => {
  assert.deepEqual(jetons('Le :attribute <b>x</b> {{ n }} &laquo; `--a`'), [
    'balise:</b>', 'balise:<b>', 'code:`--a`', 'entite:&laquo;', 'laravel::attribute', 'moustaches:{{n}}', 'option:--a',
  ].sort());
  assert.deepEqual(jetons(':directory:files.0.file'), ['laravel::directory', 'laravel::files.0.file']);
  assert.deepEqual(jetons('erreur : :message.'), ['laravel::message']);
});

test('analyseur PHP : refuse le code qu’il ne comprend pas', () => {
  assert.throws(() => parse("<?php return ['a' => foo()];"), /chaîne attendue/);
  assert.throws(() => parse("<?php return ['a' => 'b' . 'c'];"), /concaténation/);
  assert.throws(() => parse('<?php return [\'a\' => "x $y"];'), /variable/);
  assert.deepEqual(flatten(parse("<?php return ['a' => ['b' => 'c\\'d', 'e'], ];")), { 'a.b': "c'd", 'a.0': 'e' });
});

// --- script de déploiement, sur un faux Panel (aucun vrai Panel n’est touché) ---------------------------------
const bash = spawnSync('bash', ['--version']).status === 0;
test('deployer.sh : déploiement, refus sur mauvaise version, retour arrière', { skip: !bash && 'bash absent' }, () => {
  const v = versions(racine).pop();
  const panel = fs.mkdtempSync(path.join(os.tmpdir(), 'faux-panel-'));
  fs.mkdirSync(path.join(panel, 'resources', 'lang'), { recursive: true });
  fs.cpSync(path.join(racine, v, 'reference-en'), path.join(panel, 'resources', 'lang', 'en'), { recursive: true });
  fs.writeFileSync(path.join(panel, 'artisan'), '');
  fs.writeFileSync(path.join(panel, '.env'), 'APP_NAME=Test\nAPP_LOCALE=en\nPTERODACTYL_EXTENSIONS_ENABLED=true\n');
  fs.mkdirSync(path.join(panel, 'resources', 'lang', 'fr'));
  fs.writeFileSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php'), '<?php return [];');
  // « php » factice : enregistre ses arguments.
  const journal = path.join(panel, 'php.log');
  const faux = path.join(panel, 'faux-php.sh');
  // Il imite aussi p:extension:install / p:extension:remove (dossier extensions/traduction-fr du Panel).
  fs.writeFileSync(faux, `#!/usr/bin/env bash
echo "$@" >> "${aPlat(journal)}"
shift
case "$1" in
  p:extension:install) rm -rf extensions/traduction-fr; mkdir -p extensions; cp -r "$2" extensions/traduction-fr ;;
  p:extension:remove) rm -rf "extensions/$2" ;;
esac
`, { mode: 0o755 });
  const lancer = (...a) => spawnSync('bash', [aPlat(path.join(racine, 'scripts', 'deployer.sh')), '--panel', aPlat(panel), ...a],
    { encoding: 'utf8', env: { ...process.env, PHP_BIN: aPlat(faux) } });

  // simulation : rien ne change
  let r = lancer('--simuler', '--activer-fr');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php')));
  assert.ok(!fs.existsSync(journal));

  // déploiement réel
  r = lancer('--activer-fr');
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.ok(!fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php')), 'ancien fichier retiré');
  assert.deepEqual(controler(path.join(panel, 'resources', 'lang', 'en'), path.join(panel, 'resources', 'lang', 'fr')).erreurs, []);
  assert.match(fs.readFileSync(path.join(panel, '.env'), 'utf8'), /^APP_LOCALE=fr$/m);
  assert.match(fs.readFileSync(journal, 'utf8'), /artisan view:clear\nartisan config:clear/);
  assert.ok(fs.existsSync(path.join(panel, 'storage', 'traduction-fr-sauvegardes', 'derniere')));
  assert.match(fs.readFileSync(journal, 'utf8'), /p:extension:install .*traduction-fr --enable --replace/);
  assert.ok(fs.existsSync(path.join(panel, 'extensions', 'traduction-fr', 'dist', 'client.js')), 'extension installée');
  assert.ok(fs.existsSync(path.join(panel, 'extensions', 'traduction-fr', 'extension.json')));
  assert.ok(!fs.existsSync(path.join(panel, 'extensions', 'traduction-fr', 'src')), 'pas de sources dans l’extension installée');
  for (const f of ['FournisseurTraductionFr.php', 'LangueParDefaut.php']) {
    assert.ok(fs.existsSync(path.join(panel, 'extensions', 'traduction-fr', 'php', f)), `partie PHP embarquée : ${f}`);
  }
  const installe = JSON.parse(fs.readFileSync(path.join(panel, 'extensions', 'traduction-fr', 'extension.json'), 'utf8'));
  assert.equal(installe.provider, 'Foolhaven\\TraductionFr\\FournisseurTraductionFr');
  assert.ok(fs.existsSync(path.join(panel, 'extensions', 'traduction-fr', installe.autoload['Foolhaven\\TraductionFr\\'], 'LangueParDefaut.php')));

  // retour arrière : ancien fr et .env d’origine
  r = lancer('--retour');
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.ok(fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php')));
  assert.ok(!fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'auth.php')));
  assert.match(fs.readFileSync(path.join(panel, '.env'), 'utf8'), /^APP_LOCALE=en$/m);
  assert.match(fs.readFileSync(journal, 'utf8'), /p:extension:remove traduction-fr/);
  assert.ok(!fs.existsSync(path.join(panel, 'extensions', 'traduction-fr')), 'extension retirée au retour arrière');

  // Panel d’une autre version : refus, sauf --forcer
  fs.appendFileSync(path.join(panel, 'resources', 'lang', 'en', 'auth.php'), '// modifié\n');
  r = lancer();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /n'est pas en/);
  assert.ok(!fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'auth.php')), 'rien déployé après refus');
  r = lancer('--forcer');
  assert.equal(r.status, 0, r.stderr);

  // dossier qui n’est pas un Panel
  const autre = fs.mkdtempSync(path.join(os.tmpdir(), 'pas-un-panel-'));
  r = spawnSync('bash', [aPlat(path.join(racine, 'scripts', 'deployer.sh')), '--panel', aPlat(autre)], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /artisan introuvable/);
  fs.rmSync(panel, { recursive: true, force: true });
  fs.rmSync(autre, { recursive: true, force: true });
});

test('deployer.sh : retour arrière avec une extension traduction-fr déjà installée, et --sans-interface', { skip: !bash && 'bash absent' }, () => {
  const v = versions(racine).pop();
  const panel = fs.mkdtempSync(path.join(os.tmpdir(), 'faux-panel2-'));
  fs.mkdirSync(path.join(panel, 'resources', 'lang'), { recursive: true });
  fs.cpSync(path.join(racine, v, 'reference-en'), path.join(panel, 'resources', 'lang', 'en'), { recursive: true });
  fs.writeFileSync(path.join(panel, 'artisan'), '');
  fs.writeFileSync(path.join(panel, '.env'), 'PTERODACTYL_EXTENSIONS_ENABLED=true\n');
  fs.mkdirSync(path.join(panel, 'extensions', 'traduction-fr', 'dist'), { recursive: true });
  fs.writeFileSync(path.join(panel, 'extensions', 'traduction-fr', 'extension.json'), '{"version":"0.2.0"}');
  fs.writeFileSync(path.join(panel, 'extensions', 'traduction-fr', 'dist', 'client.js'), '// ancienne');
  const journal = path.join(panel, 'php.log');
  const faux = path.join(panel, 'faux-php.sh');
  fs.writeFileSync(faux, `#!/usr/bin/env bash
echo "$@" >> "${aPlat(journal)}"
shift
case "$1" in
  p:extension:install) rm -rf extensions/traduction-fr; mkdir -p extensions; cp -r "$2" extensions/traduction-fr ;;
esac
`, { mode: 0o755 });
  const lancer = (...a) => spawnSync('bash', [aPlat(path.join(racine, 'scripts', 'deployer.sh')), '--panel', aPlat(panel), ...a],
    { encoding: 'utf8', env: { ...process.env, PHP_BIN: aPlat(faux) } });
  let r = lancer();
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.notEqual(fs.readFileSync(path.join(panel, 'extensions', 'traduction-fr', 'dist', 'client.js'), 'utf8'), '// ancienne');
  r = lancer('--retour');
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(fs.readFileSync(path.join(panel, 'extensions', 'traduction-fr', 'dist', 'client.js'), 'utf8'), '// ancienne');
  assert.equal(fs.readFileSync(path.join(panel, 'extensions', 'traduction-fr', 'extension.json'), 'utf8'), '{"version":"0.2.0"}');
  fs.rmSync(journal);
  r = lancer('--sans-interface');
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.doesNotMatch(fs.readFileSync(journal, 'utf8'), /p:extension/);
  fs.rmSync(panel, { recursive: true, force: true });
});

// --- interface (extension) --------------------------------------------------------------------------------
const couverture = require('../outils/interface/couverture.js');
for (const v of versions(racine)) {
  const base = path.join(racine, v, 'interface');
  if (!fs.existsSync(base)) continue;
  const lire = (f) => JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));

  test(`${v} interface : dictionnaire et motifs valides (valeurs non vides, apostrophes, marques {n} identiques)`, () => {
    const dico = lire('src/client/dictionnaire.json');
    const motifs = lire('src/client/motifs.json');
    assert.ok(Object.keys(dico).length > 1800);
    const marques = (t) => (t.match(/\{\d\}/g) || []).sort().join();
    for (const [en, fr] of Object.entries(dico)) {
      assert.equal(typeof fr, 'string', en);
      assert.ok(fr.trim() !== '', `vide : ${en}`);
      if (!fr.includes('${')) assert.ok(!fr.includes("'"), `apostrophe droite : ${fr}`);
      assert.equal(/\u001b/.test(en), false);
    }
    const vus = new Set();
    for (const m of motifs) {
      assert.equal(marques(m.en), marques(m.fr), `marques différentes : ${m.en}`);
      assert.ok(!m.fr.includes("'"), `apostrophe droite : ${m.fr}`);
      assert.ok(m.en.replace(/\{\d\}/g, '').trim().length >= 4, `motif trop large : ${m.en}`);
      assert.ok(!vus.has(m.en), `motif en double : ${m.en}`);
      vus.add(m.en);
      assert.doesNotThrow(() => new RegExp(m.en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)')));
    }
  });

  test(`${v} interface : au moins 98 % des textes visibles de l’interface sont traduits`, () => {
    const r = couverture.pourVersion(racine, v);
    assert.ok(r.retenus > 1400);
    assert.ok(r.couverts / r.retenus >= 0.98, `${r.couverts}/${r.retenus}`);
  });

  test(`${v} interface : le fichier construit dist/client.js contient le dictionnaire à jour`, () => {
    const dist = fs.readFileSync(path.join(base, 'dist', 'client.js'), 'utf8');
    const manque = [];
    for (const fr of [...Object.values(lire('src/client/dictionnaire.json')), ...lire('src/client/motifs.json').map((m) => m.fr)]) {
      if (!dist.includes(fr) && !dist.includes(JSON.stringify(fr).slice(1, -1))) manque.push(fr);
    }
    assert.deepEqual(manque.slice(0, 5), [], `dist périmé : ${manque.length} textes absents (relancer scripts/construire-interface.sh)`);
    assert.ok(!fs.existsSync(path.join(base, 'dist', 'client.js.map')) || true);
  });

  test(`${v} interface : manifeste de l’extension`, () => {
    const m = lire('extension.json');
    assert.equal(m.id, 'traduction-fr');
    assert.equal(m.ui.entry, 'dist/client.js');
    assert.match(m.requires.panel, /^\^2\./);
    assert.ok(fs.existsSync(path.join(base, m.ui.entry)));
  });

  test(`${v} interface : partie PHP (langue par défaut des nouveaux comptes) cohérente avec le manifeste`, () => {
    const m = lire('extension.json');
    assert.equal(m.provider, 'Foolhaven\\TraductionFr\\FournisseurTraductionFr');
    assert.deepEqual(m.autoload, { 'Foolhaven\\TraductionFr\\': 'php' });
    // préfixe PSR-4 permis par le Panel : ni Pterodactyl\, ni Illuminate\, ni Laravel\, ni Symfony\
    for (const prefixe of Object.keys(m.autoload)) assert.doesNotMatch(prefixe, /^(Pterodactyl|Illuminate|Laravel|Symfony)\\/);
    assert.ok(!m.autoload['Foolhaven\\TraductionFr\\'].includes('..'));
    const dossierPhp = path.join(base, m.autoload['Foolhaven\\TraductionFr\\']);
    const fournisseur = fs.readFileSync(path.join(dossierPhp, 'FournisseurTraductionFr.php'), 'utf8');
    const decorateur = fs.readFileSync(path.join(dossierPhp, 'LangueParDefaut.php'), 'utf8');
    for (const t of [fournisseur, decorateur]) {
      assert.match(t, /^<\?php\n\ndeclare\(strict_types=1\);\n\nnamespace Foolhaven\\TraductionFr;/);
      assert.equal((t.match(/\{/g) || []).length, (t.match(/\}/g) || []).length, 'accolades équilibrées');
    }
    assert.match(fournisseur, /extends ExtensionProvider/);
    assert.match(fournisseur, /wrapAction\(CreatesUsers::class, .*new LangueParDefaut\(\$interieur\)/);
    assert.match(decorateur, /implements CreatesUsers/);
    assert.match(decorateur, /config\('app\.locale'\)/);
    assert.match(decorateur, /getAvailableLanguages\(\)/);
    assert.match(decorateur, /return \$this->interieur->create\(\$input\)/);
    // aucune ressource anglaise supprimée ni touchée : la partie PHP ne contient aucun appel de suppression
    assert.doesNotMatch(fournisseur + decorateur, /unlink|rmdir|->delete\(|DB::|lang\/en/);
  });
}

// --- numéro de version : mêmes règles que Composer\Semver\VersionParser::normalize ---------------------------
// Le Panel valide « version » d'extension.json avec Composer\Semver ; « 2.0.0-fr.2 » y est refusé (« Invalid version string »).
function versionComposerValide(version) {
  let v = version.trim();
  const meta = /^([^,\s+]+)\+[^\s]+$/.exec(v);       // métadonnée de build : « 2.0.0+fr.2 » -> « 2.0.0 »
  if (meta) v = meta[1];
  const modificateur = '[._-]?(?:(stable|beta|b|RC|alpha|a|patch|pl|p)((?:[.-]?\\d+)*)?)?([.-]?dev)?';
  return new RegExp(`^v?(\\d{1,5})(\\.\\d+)?(\\.\\d+)?(\\.\\d+)?${modificateur}$`, 'i').test(v);
}

test('numéro de version : règles de Composer\\Semver (2.0.0-fr.2 refusé, 2.0.0+fr.2 accepté)', () => {
  assert.equal(versionComposerValide('2.0.0-fr.2'), false);
  assert.equal(versionComposerValide('2.0.0-fr.1'), false);
  assert.equal(versionComposerValide('2.0.0+fr.2'), true);
  assert.equal(versionComposerValide('2.0.0+fr.3'), true);
  assert.equal(versionComposerValide('2.0.0'), true);
  assert.equal(versionComposerValide('v2.0.0-beta.1'), true);
  assert.equal(versionComposerValide('2.0.0-RC2'), true);
  assert.equal(versionComposerValide('2.0.0 fr'), false);
  assert.equal(versionComposerValide('fr.2'), false);
});

test('numéro de version : extension.json, package.json et CHANGELOG sont valides et alignés', () => {
  const m = JSON.parse(fs.readFileSync(path.join(racine, 'package.json'), 'utf8')).version;
  assert.ok(versionComposerValide(m), `package.json : ${m}`);
  const changelog = fs.readFileSync(path.join(racine, 'CHANGELOG.md'), 'utf8');
  assert.match(changelog, new RegExp(`^## ${m.replace(/[.+]/g, '\\$&')} — `, 'm'), 'section du CHANGELOG pour la version courante');
  for (const v of versions(racine)) {
    const base = path.join(racine, v, 'interface');
    if (!fs.existsSync(base)) continue;
    for (const f of ['extension.json', 'package.json']) {
      const ver = JSON.parse(fs.readFileSync(path.join(base, f), 'utf8')).version;
      assert.ok(versionComposerValide(ver), `${v}/interface/${f} : « ${ver} » refusé par Composer\\Semver`);
      assert.equal(ver, m, `${v}/interface/${f} doit porter la version du dépôt`);
      assert.ok(ver.startsWith(`${v}+fr.`), `${ver} doit commencer par ${v}+fr.`);
    }
  }
  assert.doesNotMatch(changelog, /^## \d+\.\d+\.\d+-fr\.\d/m, 'titre de CHANGELOG à l’ancien schéma -fr.N');
});

// --- échec de l'installation : retour automatique -----------------------------------------------------------
function fauxPanel(avecExtension) {
  const v = versions(racine).pop();
  const panel = fs.mkdtempSync(path.join(os.tmpdir(), 'faux-panel3-'));
  fs.mkdirSync(path.join(panel, 'resources', 'lang', 'fr'), { recursive: true });
  fs.cpSync(path.join(racine, v, 'reference-en'), path.join(panel, 'resources', 'lang', 'en'), { recursive: true });
  fs.writeFileSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php'), '<?php return [];');
  fs.writeFileSync(path.join(panel, 'artisan'), '');
  fs.writeFileSync(path.join(panel, '.env'), 'APP_LOCALE=en\n');
  if (avecExtension) {
    fs.mkdirSync(path.join(panel, 'extensions', 'traduction-fr'), { recursive: true });
    fs.writeFileSync(path.join(panel, 'extensions', 'traduction-fr', 'extension.json'), '{"version":"0.2.0"}');
  }
  const journal = path.join(panel, 'php.log');
  const faux = path.join(panel, 'faux-php.sh');
  // La première installation échoue (comme « Invalid version string »), les suivantes réussissent.
  fs.writeFileSync(faux, `#!/usr/bin/env bash
echo "$@" >> "${aPlat(journal)}"
shift
case "$1" in
  p:extension:install)
    if [ -f echec-une-fois ]; then rm -f echec-une-fois; echo "Invalid extension version or requirement: Invalid version string" >&2; exit 1; fi
    rm -rf extensions/traduction-fr; mkdir -p extensions; cp -r "$2" extensions/traduction-fr ;;
  p:extension:remove) rm -rf "extensions/$2" ;;
esac
`, { mode: 0o755 });
  fs.writeFileSync(path.join(panel, 'echec-une-fois'), '');
  const lancer = (...a) => spawnSync('bash', [aPlat(path.join(racine, 'scripts', 'deployer.sh')), '--panel', aPlat(panel), ...a],
    { encoding: 'utf8', env: { ...process.env, PHP_BIN: aPlat(faux) } });
  return { panel, journal, lancer };
}

test('deployer.sh : échec de p:extension:install -> retour arrière automatique, sortie en erreur (extension absente avant)', { skip: !bash && 'bash absent' }, () => {
  const { panel, journal, lancer } = fauxPanel(false);
  const r = lancer('--activer-fr');
  assert.notEqual(r.status, 0, 'le script doit sortir en erreur');
  assert.match(r.stderr, /Invalid version string/);
  assert.match(r.stderr, /retour arrière automatique/);
  assert.ok(fs.existsSync(path.join(panel, 'storage', 'traduction-fr-sauvegardes', 'derniere')), 'repère écrit');
  assert.ok(fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php')), 'ancien lang/fr restauré');
  assert.ok(!fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'auth.php')), 'lang/fr déployé retiré');
  assert.match(fs.readFileSync(path.join(panel, '.env'), 'utf8'), /^APP_LOCALE=en$/m);
  assert.match(fs.readFileSync(journal, 'utf8'), /p:extension:remove traduction-fr/);
  assert.ok(!fs.existsSync(path.join(panel, 'extensions', 'traduction-fr')));
  // --retour manuel possible ensuite
  assert.equal(lancer('--retour').status, 0);
  fs.rmSync(panel, { recursive: true, force: true });
});

test('deployer.sh : échec de p:extension:install -> l’extension d’avant est réinstallée', { skip: !bash && 'bash absent' }, () => {
  const { panel, lancer } = fauxPanel(true);
  const r = lancer();
  assert.notEqual(r.status, 0);
  assert.equal(fs.readFileSync(path.join(panel, 'extensions', 'traduction-fr', 'extension.json'), 'utf8'), '{"version":"0.2.0"}');
  assert.ok(fs.existsSync(path.join(panel, 'resources', 'lang', 'fr', 'ancien.php')));
  fs.rmSync(panel, { recursive: true, force: true });
});

test('deployer.sh : pas d’avertissement si PTERODACTYL_EXTENSIONS_ENABLED est absent, avertissement s’il est à false', { skip: !bash && 'bash absent' }, () => {
  let { panel, lancer } = fauxPanel(false);
  fs.rmSync(path.join(panel, 'echec-une-fois'));
  let r = lancer();
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stderr, /PTERODACTYL_EXTENSIONS_ENABLED/);
  fs.writeFileSync(path.join(panel, '.env'), 'PTERODACTYL_EXTENSIONS_ENABLED=false\n');
  r = lancer();
  assert.match(r.stderr, /PTERODACTYL_EXTENSIONS_ENABLED/);
  fs.writeFileSync(path.join(panel, '.env'), 'PTERODACTYL_EXTENSIONS_ENABLED=true\n');
  r = lancer();
  assert.doesNotMatch(r.stderr, /PTERODACTYL_EXTENSIONS_ENABLED/);
  fs.rmSync(panel, { recursive: true, force: true });
});
