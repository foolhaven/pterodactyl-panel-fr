// Extraction des textes visibles de l'interface du Panel (copie adaptée de l'outil du dépôt V1 :
// entités HTML décodées, concaténations de chaînes jointes). Lecture seule sur les sources du Panel.
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const ENT = { apos: "'", quot: '"', amp: '&', nbsp: ' ', copy: '©', reg: '®', mdash: '—', ndash: '–', infin: '∞', lt: '<', gt: '>', rarr: '→', hellip: '…', middot: '·', laquo: '«', raquo: '»' };
const decode = (s) => s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENT[e] ?? m));
const ATTR_EXCLUS = new Set(['className','css','href','to','name','id','key','type','variant','size','color','as','role','autoComplete','method','path','exact','src','target','rel','htmlFor','mode','icon','theme','shape','layout','side','align','position','inputMode','pattern','accept','tw','style','fieldName','byKey','ns','i18nKey','datatype','data-tooltip','spellCheck','wrap','direction','placement','colors','form','prefix','scope','tone','stroke','xmlns','loading','decoding','controlPosition','tokenClass','resetKey','autoCorrect','submitColor','context','tableClassName','contentClassName','triggerClassName']);
function lister(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!['__mocks__', 'node_modules'].includes(e.name)) lister(p, out); }
    else if (/\.(tsx|ts)$/.test(e.name) && !/\.(test|spec|d)\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}
const lettres = (s) => /[A-Za-z]{2,}/.test(s);
function dansExclu(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isTaggedTemplateExpression(p)) return true;
    if (ts.isJsxAttribute(p)) { const n = p.name.getText(); return ATTR_EXCLUS.has(n) || n.startsWith('data-') || n.startsWith('aria-describ') || n.startsWith('aria-hidden') || n.startsWith('aria-live') || n.startsWith('aria-current') || n === 'aria-controls' || n === 'aria-labelledby'; }
    if (ts.isCallExpression(p)) {
      const f = p.expression.getText();
      if (/^(classNames|classnames|clsx|tw|css|styled|require|t|useTranslation|import|console\.\w+|http\.\w+|route|match|setTimeout|addEventListener|querySelector|JSON\.parse|new RegExp)$/.test(f)) return true;
      if (/\.(get|post|put|patch|delete|startsWith|endsWith|includes|split|replace|indexOf|join|test|match|on|off|emit|send|setItem|getItem|removeItem|matches|closest|querySelector|setAttribute|getAttribute)$/.test(f)) return true;
    }
    if (ts.isElementAccessExpression(p) || (ts.isCaseClause(p) && p.expression === node)) return true;
    if (ts.isBinaryExpression(p) && /^(===|!==|==|!=)$/.test(p.operatorToken.getText())) return true;
    if (ts.isLiteralTypeNode(p) || ts.isTypeReferenceNode(p) || ts.isUnionTypeNode(p)) return true;
    if (ts.isBlock(p) || ts.isSourceFile(p)) break;
  }
  if (node.parent && ts.isPropertyAssignment(node.parent)) {
    if (node.parent.name === node) return true;
    const k = node.parent.name.getText().replace(/['"]/g, '');
    if (/^(className|css|href|to|path|route|key|id|type|variant|icon|color|mode|method|url|endpoint|permission|event|lang|language|extension|mime|value|format|component)$/.test(k)) return true;
  }
  return false;
}
function ressemble(s) {
  if (!lettres(s)) return false;
  if (/^[a-z0-9_.:\/-]+$/.test(s) || /^(https?:|\/|\.\/|@|#)/.test(s)) return false;
  if (/^[a-z0-9:\[\]\/!.%_-]+( [a-z0-9:\[\]\/!.%_-]+)+$/.test(s)) return false;
  return /[A-Z]/.test(s[0]) || / /.test(s) || /[.!?]$/.test(s);
}
// Valeur d'une expression faite uniquement de littéraux texte, de « + » et de gabarits (null sinon).
function valeur(n) {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text;
  if (ts.isParenthesizedExpression(n)) return valeur(n.expression);
  if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const a = valeur(n.left), b = valeur(n.right); return a === null || b === null ? null : a + b;
  }
  if (ts.isTemplateExpression(n)) return n.head.text + n.templateSpans.map((s) => '${…}' + s.literal.text).join('');
  return null;
}
function extraire(fichier) {
  const src = fs.readFileSync(fichier, 'utf8');
  const sf = ts.createSourceFile(fichier, src, ts.ScriptTarget.Latest, true, fichier.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  (function visite(node) {
    if (ts.isJsxText(node)) {
      const t = decode(node.getFullText().replace(/\s+/g, ' ')).trim();
      if (lettres(t)) out.push({ kind: 'jsx', texte: t });
    } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken && valeur(node) !== null) {
      const t = decode(valeur(node).replace(/\s+/g, ' ')).trim();
      if (lettres(t) && !dansExclu(node) && !/^[a-z0-9 _.:\/-]+$/.test(t)) out.push({ kind: 'concat', texte: t });
      return;
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) {
      const v = valeur(node);
      const enAttribut = node.parent && ts.isJsxAttribute(node.parent);
      const t = decode(v).replace(/\s+/g, ' ').trim();
      if ((enAttribut ? lettres(t) : ressemble(t)) && !dansExclu(node)) out.push({ kind: 'str', texte: t, attr: enAttribut ? node.parent.name.getText() : undefined });
      if (ts.isTemplateExpression(node)) return;
    }
    ts.forEachChild(node, visite);
  })(sf);
  return out;
}
const [, , racine, sortie] = process.argv;
const uniques = new Map();
for (const f of lister(racine)) for (const o of extraire(f)) {
  const r = path.relative(racine, f).replace(/\\/g, '/');
  if (!uniques.has(o.texte)) uniques.set(o.texte, { n: 0, ou: [] });
  const u = uniques.get(o.texte); u.n++; if (u.ou.length < 2) u.ou.push(r + (o.attr ? '@' + o.attr : '') + ':' + o.kind);
}
fs.writeFileSync(sortie, JSON.stringify([...uniques].map(([texte, u]) => ({ texte, ...u })), null, 1));
console.log(uniques.size, 'textes uniques');
