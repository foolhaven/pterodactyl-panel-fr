// Extraction / application des textes visibles des vues Blade et des chaînes PHP de Pterodactyl.
// Usage : node blade-php.js extract blade|php <racine> <sortie.json>
//         node blade-php.js apply   blade|php <racine> <dictionnaire.json>
const fs = require('fs');
const path = require('path');

const aDesLettres = (s) => /[A-Za-z]{2,}/.test(s);
function ressembleTexte(s) {
    if (!aDesLettres(s)) return false;
    if (/^[a-z0-9_.:\/\\*-]+$/i.test(s) && !/ /.test(s) && !/^[A-Z][a-z]+$/.test(s)) return false;
    if (/^(https?:|\/|\.\/|@|#|\$|\\)/.test(s)) return false;
    if (/^[a-z0-9:\[\]\/!.%_-]+( [a-z0-9:\[\]\/!.%_-]+)+$/.test(s)) return false;
    if (/[{}<>]|\bfunction\b|=>|::|\$\w/.test(s)) return false;
    return /^[A-Z]/.test(s) && (/ /.test(s) || /^[A-Z][a-z]+$/.test(s));
}

function lister(dir, ext, out = []) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) lister(p, ext, out);
        else if (e.name.endsWith(ext)) out.push(p);
    }
    return out;
}

// Scanner de chaînes PHP/JS : renvoie {start,end,text,q} pour chaque littéral, hors commentaires.
function chaines(src, debut = 0, fin = src.length, js = false) {
    const res = [];
    let i = debut;
    while (i < fin) {
        const c = src[i], d = src[i + 1];
        if (c === '/' && d === '/') { while (i < fin && src[i] !== '\n') i++; continue; }
        if (c === '#' && !js) { while (i < fin && src[i] !== '\n') i++; continue; }
        if (c === '/' && d === '*') { const k = src.indexOf('*/', i + 2); i = k < 0 ? fin : k + 2; continue; }
        if (c === "'" || c === '"' || (js && c === '`')) {
            let j = i + 1, t = '';
            while (j < fin && src[j] !== c) {
                if (src[j] === '\\') { t += src[j + 1] === c ? c : src[j] + src[j + 1]; j += 2; continue; }
                t += src[j++];
            }
            res.push({ start: i, end: j + 1, text: t, q: c });
            i = j + 1;
            continue;
        }
        i++;
    }
    return res;
}

function extrairePhp(src) {
    const out = [];
    // contexte : on écarte les chaînes de journalisation et de requêtes
    for (const s of chaines(src)) {
        if (s.q === '"' && /\$|\{/.test(s.text)) continue;
        if (!ressembleTexte(s.text)) continue;
        const avant = src.slice(Math.max(0, s.start - 60), s.start);
        if (/(Log::\w+\(|logger\(\)->\w+\(|->(where|orderBy|select|join|table|raw|info|debug|warning|error)\(|config\(|env\()\s*$/.test(avant)) continue;
        out.push({ kind: 'php', start: s.start, end: s.end, texte: s.text, q: s.q });
    }
    return out;
}

function extraireBlade(src) {
    const out = [];
    const zonesExclues = [];
    const re = (r) => { let m; const g = new RegExp(r, 'gs'); while ((m = g.exec(src))) zonesExclues.push([m.index, m.index + m[0].length, m]); };
    re('\\{\\{--.*?--\\}\\}');
    re('@php.*?@endphp');
    re('<(pre|code|style)\\b.*?</\\1>');
    const exclu = (a, b) => zonesExclues.some(([x, y]) => a < y && b > x);
    // scripts : chaînes JS
    let m;
    const scripts = /<script\b[^>]*>(.*?)<\/script>/gs;
    while ((m = scripts.exec(src))) {
        const d = m.index + m[0].indexOf('>') + 1, f = d + m[1].length;
        zonesExclues.push([d, f]);
        for (const s of chaines(src, d, f, true)) {
            if (s.q === '`' || /\{\{|\$\{/.test(s.text)) continue;
            if (ressembleTexte(s.text)) out.push({ kind: 'js', start: s.start, end: s.end, texte: s.text, q: s.q });
        }
    }
    // balises et texte
    const balise = /<[a-zA-Z\/!](?:"[^"]*"|'[^']*'|\{\{.*?\}\}|[^'">])*>/gs;
    let dernier = 0;
    const segments = [];
    while ((m = balise.exec(src))) {
        segments.push([dernier, m.index]);
        // attributs
        const attr = /\b(placeholder|title|alt|value|data-original-title|aria-label|label|data-content)="([^"]*)"/g;
        let a;
        while ((a = attr.exec(m[0]))) {
            const t = a[2];
            if (/\{\{|\{!!/.test(t) || !ressembleTexte(t)) continue;
            if (a[1] === 'value' && !/type="(submit|button)"/.test(m[0])) continue;
            const s = m.index + a.index + a[0].indexOf('"') + 1;
            if (!exclu(s, s + t.length)) out.push({ kind: 'attr', start: s, end: s + t.length, texte: t });
        }
        dernier = m.index + m[0].length;
    }
    segments.push([dernier, src.length]);
    for (const [a, b] of segments) {
        if (exclu(a, b)) continue;
        // découpe sur les directives Blade en début de ligne et les directives en ligne
        const morceau = src.slice(a, b);
        const dir = /@(?:if|elseif|else|endif|foreach|endforeach|for|endfor|section|endsection|show|stop|yield|parent|extends|include|unless|endunless|isset|endisset|can|endcan|forelse|empty|endforelse|csrf|method|push|endpush|stack|lang|json)\b(\s*\((?:[^()]|\([^()]*\))*\))?/g;
        let k = 0, d;
        const parts = [];
        while ((d = dir.exec(morceau))) { parts.push([k, d.index]); k = d.index + d[0].length; }
        parts.push([k, morceau.length]);
        for (const [x, y] of parts) {
            const brut = morceau.slice(x, y);
            const t = brut.replace(/\s+/g, ' ').trim();
            const horsBlade = t.replace(/\{\{.*?\}\}|\{!!.*?!!\}/g, '');
            if (!aDesLettres(horsBlade) || /^&\w+;$/.test(t)) continue;
            const s = a + x + brut.search(/\S/), e = a + x + brut.replace(/\s+$/, '').length;
            out.push({ kind: 'txt', start: s, end: e, texte: t });
        }
    }
    return out;
}

const [, , cmd, mode, racine, cible] = process.argv;
const fichiers = lister(racine, mode === 'blade' ? '.blade.php' : '.php').filter((f) => mode === 'blade' || !f.endsWith('.blade.php'));
const extraire = mode === 'blade' ? extraireBlade : extrairePhp;
if (cmd === 'extract') {
    const u = new Map();
    for (const f of fichiers) {
        const r = path.relative(racine, f).replace(/\\/g, '/');
        for (const o of extraire(fs.readFileSync(f, 'utf8'))) {
            if (!u.has(o.texte)) u.set(o.texte, { n: 0, ou: [] });
            const x = u.get(o.texte); x.n++; if (x.ou.length < 2) x.ou.push(r + ':' + o.kind);
        }
    }
    const res = [...u.entries()].map(([texte, x]) => ({ texte, ...x }));
    fs.writeFileSync(cible, JSON.stringify(res, null, 1));
    console.log(fichiers.length, 'fichiers,', res.length, 'chaînes uniques');
} else {
    const dico = JSON.parse(fs.readFileSync(cible, 'utf8'));
    let total = 0, nf = 0;
    for (const f of fichiers) {
        let src = fs.readFileSync(f, 'utf8');
        const occ = extraire(src).filter((o) => dico[o.texte] != null).sort((a, b) => b.start - a.start);
        if (!occ.length) continue;
        for (const o of occ) {
            const fr = dico[o.texte];
            let r;
            if (o.kind === 'php' || o.kind === 'js') r = o.q + fr.replace(/\\/g, '\\\\').split(o.q).join('\\' + o.q) + o.q;
            else if (o.kind === 'attr') r = fr.replace(/"/g, '&quot;');
            else r = fr;
            src = src.slice(0, o.start) + r + src.slice(o.end);
            total++;
        }
        fs.writeFileSync(f, src); nf++;
    }
    console.log(total, 'remplacements dans', nf, 'fichiers');
}
