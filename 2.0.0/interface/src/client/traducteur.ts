/**
 * Traducteur EXPÉRIMENTAL par dictionnaire.
 *
 * Le cœur de la V2 écrit ses textes en dur en anglais : le SDK ne permet de les changer qu'en
 * réécrivant chaque vue. Ce module remplace, dans la page affichée, les textes qui correspondent
 * EXACTEMENT à une entrée du dictionnaire (texte complet d'un nœud, ou attribut placeholder,
 * title, aria-label), et suit les changements de la page.
 *
 * Limites connues (voir README) :
 *  - ce n'est pas une API du SDK : React peut réafficher brièvement l'anglais avant correction ;
 *  - un contenu saisi par un utilisateur identique à une entrée (ex. un serveur nommé « Console »)
 *    serait traduit aussi ;
 *  - les dates et durées relatives de dayjs sont converties par motif (traduireDate, traduireDuree),
 *    pas par la locale de dayjs, que l'extension ne peut pas changer.
 */
import dictionnaire from './dictionnaire.json';
import motifs from './motifs.json';

const ATTRIBUTS = ['placeholder', 'title', 'aria-label'];
// Zones jamais traduites : saisies, code, console, éditeur.
const IGNORER = 'script,style,textarea,input,select,code,pre,kbd,.xterm,.cm-editor,[contenteditable="true"],[data-vf-ignorer]';

const dico = dictionnaire as Record<string, string>;
const regles = (motifs as { en: string; fr: string }[]).map(({ en, fr }) => {
    const echappe = en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)');
    return { re: new RegExp(`^${echappe}$`), fr };
});

const normaliser = (s: string) => s.replace(/\s+/g, ' ').trim();

// --- Dates (dayjs affiche en anglais) ---------------------------------------------------------
const MOIS: Record<string, string> = {
    jan: 'janv.', feb: 'févr.', mar: 'mars', apr: 'avr.', may: 'mai', jun: 'juin',
    jul: 'juil.', aug: 'août', sep: 'sept.', oct: 'oct.', nov: 'nov.', dec: 'déc.',
};
const MOIS_LONGS: Record<string, string> = {
    january: 'janvier', february: 'février', march: 'mars', april: 'avril', may: 'mai', june: 'juin',
    july: 'juillet', august: 'août', september: 'septembre', october: 'octobre', november: 'novembre', december: 'décembre',
};
const JOURS: Record<string, string> = {
    mon: 'lun.', tue: 'mar.', wed: 'mer.', thu: 'jeu.', fri: 'ven.', sat: 'sam.', sun: 'dim.',
    monday: 'lundi', tuesday: 'mardi', wednesday: 'mercredi', thursday: 'jeudi', friday: 'vendredi', saturday: 'samedi', sunday: 'dimanche',
};
const RE_DATE =
    /^(?:([A-Za-z]{3,9}),? )?([A-Za-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?(?:,? (\d{4}))?(?:,? (?:at )?(\d{1,2}):(\d{2})(?::(\d{2}))? ?([AaPp][Mm])?)?$/;

function heure(h: string, m: string, s: string | undefined, ampm: string | undefined): string {
    let n = Number(h);
    if (ampm) {
        const pm = ampm.toLowerCase() === 'pm';
        if (pm && n < 12) n += 12;
        if (!pm && n === 12) n = 0;
    }
    return `${String(n).padStart(2, '0')}:${m}${s ? ':' + s : ''}`;
}

/** « Nov 6, 2026 », « Friday, November 6, 2026 18:05:00 », « Nov 6th at 6:05PM »… */
export function traduireDate(t: string): string | null {
    const m = RE_DATE.exec(t);
    if (!m) return null;
    const [, jour, mois, j, annee, h, min, s, ampm] = m;
    const cle = mois!.toLowerCase();
    const moisFr = MOIS_LONGS[cle] ?? (cle.length === 3 || cle === 'sept' ? MOIS[cle.slice(0, 3)] : undefined);
    if (!moisFr) return null;
    let jourFr = '';
    if (jour) {
        const jf = JOURS[jour.toLowerCase()];
        if (!jf) return null;
        jourFr = jf + ' ';
    }
    let res = `${jourFr}${Number(j)} ${moisFr}${annee ? ' ' + annee : ''}`;
    if (h) res += ` à ${heure(h, min!, s, ampm)}`;
    return res;
}

// --- Durées relatives (dayjs fromNow) ---------------------------------------------------------
const UNITES: Record<string, [string, string, boolean]> = {
    second: ['seconde', 'secondes', true], minute: ['minute', 'minutes', true], hour: ['heure', 'heures', true],
    day: ['jour', 'jours', false], week: ['semaine', 'semaines', true], month: ['mois', 'mois', false], year: ['an', 'ans', false],
};
const RE_RELATIF = /^(in )?(an?|\d+) (second|minute|hour|day|week|month|year)s?( ago)?$/;

/** « an hour ago » → « il y a une heure », « in 3 days » → « dans 3 jours ». */
export function traduireDuree(t: string): string | null {
    if (t === 'a few seconds ago') return 'il y a quelques secondes';
    if (t === 'in a few seconds') return 'dans quelques secondes';
    if (t === 'just now') return 'à l’instant';
    const m = RE_RELATIF.exec(t);
    if (!m || !!m[1] === !!m[4]) return null;
    const [unite1, uniteN, feminin] = UNITES[m[3]!]!;
    const n = m[2] === 'a' || m[2] === 'an' ? 1 : Number(m[2]);
    const quantite = n === 1 ? `${feminin ? 'une' : 'un'} ${unite1}` : `${n} ${uniteN}`;
    return m[4] ? `il y a ${quantite}` : `dans ${quantite}`;
}

// --- Unités et limites (formatters du Panel : « 1 Bytes », « of 12 GiB ») ----------------------
const RE_OCTETS = /^(-?\d+(?:\.\d+)?) Bytes$/;
// Valeur de limite des cartes de serveurs : « Unlimited », « 100 % », « 12 GiB »…
const RE_LIMITE = /^of (Unlimited|-?\d+(?:\.\d+)? ?(?:%|Bytes|KiB|MiB|GiB|TiB)?)$/;

/** « 2 Bytes » → « 2 octets » (singulier sous 2, comme en français) ; KiB, MiB, GiB, TiB restent tels quels. */
export function traduireOctets(t: string): string | null {
    const m = RE_OCTETS.exec(t);
    return m ? `${m[1]} ${Math.abs(Number(m[1])) >= 2 ? 'octets' : 'octet'}` : null;
}

/** « of 12 GiB » → « sur 12 GiB », « of Unlimited » → « sur Illimité », « of 2 Bytes » → « sur 2 octets ». */
export function traduireLimite(t: string): string | null {
    const m = RE_LIMITE.exec(t);
    if (!m) return null;
    const valeur = m[1]!;
    return `sur ${valeur === 'Unlimited' ? 'Illimité' : (traduireOctets(valeur) ?? valeur)}`;
}

export function traduire(texte: string): string | null {
    const t = normaliser(texte);
    if (t.length < 2 || !/[A-Za-z]/.test(t)) return null;
    let fr: string | undefined = dico[t];
    if (fr === undefined) {
        for (const { re, fr: modele } of regles) {
            const m = re.exec(t);
            if (m) {
                // {0} correspond au premier groupe capturé (m[1]).
                fr = modele.replace(/\{(\d)\}/g, (_x, i: string) => m[Number(i) + 1] ?? '');
                break;
            }
        }
    }
    if (fr === undefined) fr = traduireDate(t) ?? traduireDuree(t) ?? traduireOctets(t) ?? traduireLimite(t) ?? undefined;
    if (fr === undefined) return null;
    const debut = /^\s/.test(texte) ? ' ' : '';
    const fin = /\s$/.test(texte) ? ' ' : '';
    return debut + fr + fin;
}

function ignore(el: Element | null): boolean {
    return !!el && !!el.closest(IGNORER);
}

// Dernier texte écrit par le traducteur dans chaque nœud : il ne doit jamais être retraduit
// (sinon « Continues » → « Continue » → « Continuer »).
const ecrits = new WeakMap<Node, string>();

function traduireNoeud(noeud: Node): void {
    if (noeud.nodeType === Node.TEXT_NODE) {
        if (ignore(noeud.parentElement) || ecrits.get(noeud) === noeud.nodeValue) return;
        const fr = traduire(noeud.nodeValue ?? '');
        if (fr !== null && fr !== noeud.nodeValue) {
            noeud.nodeValue = fr;
            ecrits.set(noeud, fr);
        }
        return;
    }
    if (noeud.nodeType !== Node.ELEMENT_NODE) return;
    const el = noeud as Element;
    traduireAttributs(el);
    if (ignore(el)) return;
    const marche = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = marche.nextNode();
    while (n) {
        if (n.nodeType === Node.TEXT_NODE) traduireNoeud(n);
        else traduireAttributs(n as Element);
        n = marche.nextNode();
    }
}

/**
 * placeholder, title, aria-label. Un champ de saisie garde sa valeur intacte, mais son texte
 * d'exemple est traduit : seuls ses ancêtres comptent pour l'exclusion.
 */
function traduireAttributs(el: Element): void {
    if (!ATTRIBUTS.some((a) => el.hasAttribute(a)) || ignore(el.parentElement)) return;
    if (el.matches('code,pre,kbd,.xterm,.cm-editor,[contenteditable="true"],[data-vf-ignorer]')) return;
    for (const a of ATTRIBUTS) {
        const v = el.getAttribute(a);
        const fr = v ? traduire(v) : null;
        if (v && fr !== null && fr !== v) el.setAttribute(a, fr);
    }
}

let demarre = false;

/** Démarre le traducteur si la page est en français (html lang, fixé par le Panel). */
export function demarrerTraducteur(racine: HTMLElement = document.documentElement): void {
    if (demarre || !/^fr\b/i.test(document.documentElement.lang)) return;
    demarre = true;
    traduireNoeud(racine);
    new MutationObserver((changements) => {
        for (const c of changements) {
            if (c.type === 'characterData') traduireNoeud(c.target);
            else if (c.type === 'attributes') traduireNoeud(c.target);
            else c.addedNodes.forEach(traduireNoeud);
        }
    }).observe(racine, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTS });
}
