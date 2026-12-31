/**
 * Interprète ce que la reconnaissance vocale a entendu : une réponse (par sa lettre, son numéro ou
 * son texte) ou une commande. Fonctions pures, sans navigateur : testées dans voiceMatch.test.ts.
 */

export type VoiceIntent =
  | { kind: 'choice'; index: number }
  | { kind: 'repeat' }
  | { kind: 'next' }
  | { kind: 'stop' };

export const LETTERS = ['A', 'B', 'C', 'D'];

export function normalize(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const NOMBRES: Record<string, string> = {
  zero: '0', un: '1', une: '1', deux: '2', trois: '3', quatre: '4', cinq: '5', six: '6', sept: '7',
  huit: '8', neuf: '9', dix: '10', onze: '11', douze: '12', treize: '13', quatorze: '14',
  quinze: '15', seize: '16', vingt: '20', cent: '100', mille: '1000',
};

/** Ce que la reconnaissance peut écrire pour chaque lettre ou numéro de réponse. */
const DESIGNATIONS: string[][] = [
  ['a', 'ah', 'ha', '1', 'un', 'une', 'premier', 'premiere', '1er', '1re'],
  ['b', 'be', 'bee', '2', 'deux', 'deuxieme', 'second', 'seconde', '2e'],
  ['c', 'ce', 'ces', 'ses', 'sait', '3', 'trois', 'troisieme', '3e'],
  ['d', 'de', 'des', 'the', '4', 'quatre', 'quatrieme', '4e'],
];

const REMPLISSAGE = new Set([
  'reponse', 'la', 'le', 'lettre', 'je', 'dis', 'choix', 'numero', 'choisis', 'proposition', 'euh',
  'alors', 'heu', 'hum', 'bon', 'ok', 'okay', 'pense', 'crois', 'que', 'mon', 'ma', 'opte', 'pour',
]);

const COMMANDES: [VoiceIntent['kind'], string[]][] = [
  ['repeat', ['repete', 'repeter', 'repetez', 'encore', 'relis', 'relire', 'redis', 'pardon', 'quoi']],
  ['next', ['suivant', 'suivante', 'passe', 'passer', 'continue', 'continuer', 'ensuite']],
  ['stop', ['stop', 'arrete', 'arreter', 'arretez', 'pause', 'quitte', 'quitter', 'termine']],
];

const MOTS_VIDES = new Set([
  'le', 'la', 'les', 'de', 'des', 'du', 'un', 'une', 'et', 'en', 'au', 'aux', 'l', 'd', 'a', 'par',
  'pour', 'sur', 'dans', 'son', 'sa', 'ses', 'qui', 'que', 'est', 'il', 'elle', 'ce', 'c', 's', 'n',
  'ne', 'pas', 'plus', 'avec', 'on', 'environ', 'uniquement', 'seulement',
]);

/** Remplace les nombres écrits en lettres par des chiffres (« neuf » → « 9 »). */
function chiffres(tokens: string[]): string[] {
  return tokens.map((t) => NOMBRES[t] ?? t);
}

function motsSignificatifs(texte: string): string[] {
  return chiffres(normalize(texte).split(' ')).filter((t) => t && !MOTS_VIDES.has(t));
}

function memeMot(a: string, b: string): boolean {
  if (a === b) return true;
  // pluriels, accords, petites erreurs de transcription sur les mots longs
  return a.length >= 6 && b.length >= 6 && a.slice(0, 5) === b.slice(0, 5);
}

/** Réponse désignée par sa lettre ou son numéro (« B », « réponse c », « la deuxième »). */
function designation(texte: string): number | null {
  const sansCest = normalize(texte).replace(/\bc est\b/g, ' ');
  const reste = sansCest.split(' ').filter((t) => t && !REMPLISSAGE.has(t));
  if (reste.length !== 1) return null;
  const index = DESIGNATIONS.findIndex((formes) => formes.includes(reste[0]));
  return index >= 0 ? index : null;
}

function commande(texte: string): VoiceIntent | null {
  const tokens = normalize(texte).split(' ');
  for (const [kind, mots] of COMMANDES) {
    if (tokens.some((t) => mots.includes(t))) return { kind } as VoiceIntent;
  }
  return null;
}

/** Réponse reconnue à son texte : exacte (forte) ou par la part de ses mots importants entendus. */
function parTexte(texte: string, choices: string[]): { index: number; score: number; seul: boolean } | null {
  const entendu = chiffres(normalize(texte).split(' ')).join(' ');
  const motsEntendus = entendu.split(' ');
  const scores = choices.map((choix) => {
    const c = chiffres(normalize(choix).split(' ')).join(' ');
    if (c && (entendu === c || ` ${entendu} `.includes(` ${c} `))) return 1;
    const mots = motsSignificatifs(choix);
    if (mots.length === 0) return 0;
    const trouves = mots.filter((m) => motsEntendus.some((e) => memeMot(e, m))).length;
    return (trouves / mots.length) * 0.95;
  });
  const ordre = scores.map((score, index) => ({ index, score })).sort((x, y) => y.score - x.score);
  const [premier, second] = ordre;
  if (premier.score === 0 || premier.score - second.score < 0.2) return null;
  return { ...premier, seul: second.score === 0 };
}

/**
 * Interprète les transcriptions possibles (la plus probable d'abord). Une réponse exacte, une
 * lettre ou une commande l'emportent ; à défaut, la réponse dont on a entendu assez de mots.
 */
export function matchAnswer(transcripts: string[], choices: string[]): VoiceIntent | null {
  for (const t of transcripts) {
    const texte = parTexte(t, choices);
    if (texte && texte.score === 1) return { kind: 'choice', index: texte.index };
    const index = designation(t);
    if (index !== null && index < choices.length) return { kind: 'choice', index };
    const cmd = commande(t);
    if (cmd) return cmd;
  }
  for (const t of transcripts) {
    const texte = parTexte(t, choices);
    // la plupart des mots d'une réponse, ou une partie d'une seule réponse (« Orsay »)
    if (texte && (texte.score >= 0.6 || (texte.seul && texte.score >= 0.3))) return { kind: 'choice', index: texte.index };
  }
  return null;
}
