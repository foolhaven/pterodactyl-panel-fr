// Extraction / application des chaînes visibles dans les sources TSX/TS de Pterodactyl.
// Usage : node tsx.js extract <racine> <sortie.json>
//         node tsx.js apply <racine> <dictionnaire.json>
const ts = require('typescript');
const fs = require('fs');
const path = require('path');

const ATTR_EXCLUS = new Set([
    'className', 'css', 'href', 'to', 'name', 'id', 'key', 'type', 'variant', 'size', 'color', 'as', 'role',
    'autoComplete', 'method', 'path', 'exact', 'src', 'target', 'rel', 'htmlFor', 'mode', 'icon', 'theme',
    'shape', 'layout', 'side', 'align', 'position', 'inputMode', 'pattern', 'accept', 'tw', 'style', 'fieldName',
    'byKey', 'ns', 'i18nKey', 'datatype', 'data-tooltip', 'spellCheck', 'wrap', 'direction', 'placement', 'colors',
]);

function lister(dir, out = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) {
            if (['__mocks__', 'node_modules'].includes(e.name)) continue;
            lister(p, out);
        } else if (/\.(tsx|ts)$/.test(e.name) && !/\.(test|spec|d)\.tsx?$/.test(e.name)) out.push(p);
    }
    return out;
}

const aDesLettres = (s) => /[A-Za-z]{2,}/.test(s);
// Heuristique pour une chaîne hors JSX : ressemble à une phrase lisible.
function ressembleTexte(s) {
    if (!aDesLettres(s)) return false;
    if (/^[a-z0-9_.:\/-]+$/.test(s)) return false; // identifiant, clé, url
    if (/^(https?:|\/|\.\/|@|#)/.test(s)) return false;
    if (/^[a-z0-9:\[\]\/!.%_-]+( [a-z0-9:\[\]\/!.%_-]+)+$/.test(s)) return false; // classes tailwind
    if (/^[A-Z][A-Za-z]*$/.test(s) && s.length < 4) return false;
    return /[A-Z]/.test(s[0]) || / /.test(s) || /[.!?]$/.test(s);
}

function dansContexteExclu(node) {
    for (let p = node.parent; p; p = p.parent) {
        if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p)) return true;
        if (ts.isTaggedTemplateExpression(p)) return true; // tw``, styled``, css``
        if (ts.isJsxAttribute(p)) {
            const n = p.name.getText();
            if (ATTR_EXCLUS.has(n) || n.startsWith('data-') || n.startsWith('aria-describ')) return true;
            return false;
        }
        if (ts.isCallExpression(p)) {
            const f = p.expression.getText();
            if (/^(classNames|classnames|clsx|tw|css|styled|require|t|useTranslation|import|console\.\w+|http\.\w+|route|match|useRouteMatch|setTimeout|addEventListener|removeEventListener|querySelector|getElementById|localStorage\.\w+|JSON\.parse|new RegExp)$/.test(f)) return true;
            if (/\.(get|post|put|patch|delete|startsWith|endsWith|includes|split|replace|indexOf|join|test|match|on|off|emit|send|addEventListener|setItem|getItem|removeItem|matches|closest|querySelector|setAttribute|getAttribute)$/.test(f)) return true;
        }
        if (ts.isPropertyAssignment(p) && p.initializer !== node && !ts.isJsxAttribute(p)) {}
        if (ts.isElementAccessExpression(p)) return true;
        if (ts.isCaseClause(p) && p.expression === node) return true;
        if (ts.isBinaryExpression(p) && /^(===|!==|==|!=)$/.test(p.operatorToken.getText())) return true;
        if (ts.isTypeNode && (ts.isLiteralTypeNode(p) || ts.isTypeReferenceNode(p) || ts.isUnionTypeNode(p))) return true;
        if (ts.isBlock(p) || ts.isSourceFile(p)) break;
    }
    // clé de propriété d'objet
    if (node.parent && ts.isPropertyAssignment(node.parent) && node.parent.name === node) return true;
    if (node.parent && ts.isPropertyAssignment(node.parent)) {
        const k = node.parent.name.getText().replace(/['"]/g, '');
        if (/^(className|css|href|to|path|route|key|id|type|variant|icon|color|mode|method|url|endpoint|permission|event|lang|language|extension|mime|value|format|component)$/.test(k)) return true;
    }
    return false;
}

function extraire(fichier) {
    const src = fs.readFileSync(fichier, 'utf8');
    const sf = ts.createSourceFile(fichier, src, ts.ScriptTarget.Latest, true, fichier.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const out = [];
    function visite(node) {
        if (ts.isJsxText(node)) {
            const brut = node.getFullText();
            const t = brut.replace(/\s+/g, ' ').trim();
            if (aDesLettres(t)) {
                const debut = node.getFullStart() + brut.search(/\S/);
                const fin = node.getFullStart() + brut.replace(/\s+$/, '').length;
                out.push({ kind: 'jsx', start: debut, end: fin, texte: t });
            }
        } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
            const t = node.text;
            const enAttribut = node.parent && ts.isJsxAttribute(node.parent);
            if ((enAttribut ? aDesLettres(t) : ressembleTexte(t)) && !dansContexteExclu(node) && !/\n/.test(t)) {
                out.push({ kind: ts.isStringLiteral(node) ? 'str' : 'tpl', start: node.getStart(), end: node.getEnd(), texte: t, attr: enAttribut ? node.parent.name.getText() : undefined });
            }
        } else if (ts.isTemplateExpression(node)) {
            const brut = node.getText().slice(1, -1);
            const lettres = [node.head.text, ...node.templateSpans.map((s) => s.literal.text)].join(' ');
            if (/[A-Za-z]{2,} [A-Za-z]/.test(lettres) && !dansContexteExclu(node) && !/\n/.test(brut)) {
                out.push({ kind: 'tplx', start: node.getStart(), end: node.getEnd(), texte: brut });
                return; // ne pas descendre
            }
        }
        ts.forEachChild(node, visite);
    }
    visite(sf);
    return { src, out };
}

function echappe(s, q) {
    return s.replace(/\\/g, '\\\\').split(q).join('\\' + q);
}

const [, , cmd, racine, cible] = process.argv;
const fichiers = lister(racine);
if (cmd === 'extract') {
    const uniques = new Map();
    for (const f of fichiers) {
        const { out } = extraire(f);
        for (const o of out) {
            const r = path.relative(racine, f).replace(/\\/g, '/');
            if (!uniques.has(o.texte)) uniques.set(o.texte, { n: 0, ou: [] });
            const u = uniques.get(o.texte);
            u.n++;
            if (u.ou.length < 2) u.ou.push(r + (o.attr ? '@' + o.attr : '') + ':' + o.kind);
        }
    }
    const res = [...uniques.entries()].map(([texte, u]) => ({ texte, ...u }));
    fs.writeFileSync(cible, JSON.stringify(res, null, 1));
    console.log(fichiers.length, 'fichiers,', res.length, 'chaînes uniques');
} else if (cmd === 'apply') {
    const dico = JSON.parse(fs.readFileSync(cible, 'utf8'));
    let total = 0, modifies = 0;
    for (const f of fichiers) {
        let { src, out } = extraire(f);
        out = out.filter((o) => Object.prototype.hasOwnProperty.call(dico, o.texte) && dico[o.texte] !== null);
        if (!out.length) continue;
        out.sort((a, b) => b.start - a.start);
        for (const o of out) {
            const fr = dico[o.texte];
            let rempl;
            if (o.kind === 'jsx') rempl = fr.replace(/[{}<>]/g, (c) => `{'${c}'}`);
            else if (o.kind === 'str') { const q = src[o.start]; rempl = q + echappe(fr, q) + q; }
            else rempl = '`' + fr.replace(/\\/g, '\\\\').replace(/`/g, '\\`') + '`';
            src = src.slice(0, o.start) + rempl + src.slice(o.end);
            total++;
        }
        fs.writeFileSync(f, src);
        modifies++;
    }
    console.log(total, 'remplacements dans', modifies, 'fichiers');
}
