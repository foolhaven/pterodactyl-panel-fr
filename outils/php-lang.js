'use strict';
// Analyseur prudent des fichiers de langue Laravel (return [ 'cle' => 'valeur', ... ];).
// Refuse tout ce qu'il ne comprend pas (pas d'exécution de code).
const fs = require('fs');
const path = require('path');

function parse(src, file = '?') {
  let i = 0;
  const err = (m) => { throw new Error(`${file}: ${m} (position ${i}, près de « ${src.slice(i, i + 30).replace(/\n/g, ' ')} »)`); };
  const ws = () => {
    for (;;) {
      while (i < src.length && /\s/.test(src[i])) i++;
      if (src.startsWith('//', i) || src[i] === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (src.startsWith('/*', i)) { const e = src.indexOf('*/', i + 2); if (e < 0) err('commentaire non fermé'); i = e + 2; continue; }
      return;
    }
  };
  const str = () => {
    const q = src[i]; if (q !== "'" && q !== '"') err('chaîne attendue');
    i++; let out = '';
    while (i < src.length && src[i] !== q) {
      if (src[i] === '\\' && (src[i + 1] === q || src[i + 1] === '\\')) { out += src[i + 1]; i += 2; }
      else if (q === '"' && (src[i] === '$' || src[i] === '\\')) err('variable ou échappement en guillemets doubles non pris en charge');
      else out += src[i++];
    }
    if (src[i] !== q) err('chaîne non fermée');
    i++; return out;
  };
  const value = () => {
    ws();
    if (src[i] === '[') return array();
    const s = str(); ws();
    if (src[i] === '.') err('concaténation non prise en charge');
    return s;
  };
  const array = () => {
    i++; const obj = {}; let n = 0; // n : prochain index automatique (comme PHP)
    for (;;) {
      ws();
      if (src[i] === ']') { i++; return obj; }
      let key;
      const start = i;
      if (src[i] === "'") key = str(); else if (/\d/.test(src[i])) { const m = /^\d+/.exec(src.slice(i)); key = m[0]; i += key.length; } else err('clé attendue');
      ws();
      if (src.startsWith('=>', i)) { i += 2; obj[key] = value(); if (/^\d+$/.test(key) && Number(key) >= n) n = Number(key) + 1; }
      else { i = start; obj[n] = value(); n++; }
      ws();
      if (src[i] === ',') i++; else if (src[i] !== ']') err('« , » ou « ] » attendu');
    }
  };
  const m = /return\s*\[/.exec(src);
  if (!m) err('« return [ » introuvable');
  i = m.index + m[0].length - 1;
  const res = array(); ws();
  if (src[i] !== ';') err('« ; » attendu');
  i++; ws();
  if (i < src.length) err('contenu après la fin du tableau');
  return res;
}

function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[key] = v; else flatten(v, key, out);
  }
  return out;
}

function listPhp(dir, rel = '') {
  const res = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) res.push(...listPhp(dir, r)); else if (e.name.endsWith('.php')) res.push(r);
  }
  return res.sort();
}

function loadDir(dir) {
  const out = {};
  for (const f of listPhp(dir)) out[f] = flatten(parse(fs.readFileSync(path.join(dir, f), 'utf8'), f), '');
  return out;
}

module.exports = { parse, flatten, listPhp, loadDir };
