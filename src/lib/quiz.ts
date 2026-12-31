import type { ChoixNiveau, Niveau, Question, QuizItem, Theme } from '../types';
import type { Stats } from './storage';

/** Une question de la banque, avec son identifiant stable et son thème. */
export interface Entry {
  id: string;
  themeId: string;
  subthemeId: string;
  question: Question;
}

/** Empreinte courte et stable d'un texte (djb2) : l'identifiant ne bouge pas si on ajoute des questions. */
function empreinte(texte: string): string {
  let h = 5381;
  for (let i = 0; i < texte.length; i++) h = ((h << 5) + h + texte.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function entries(themes: Theme[]): Entry[] {
  return themes.flatMap((t) =>
    t.subthemes.flatMap((s) =>
      s.questions.map((question) => ({
        id: `${s.id}:${empreinte(question.q)}`,
        themeId: t.id,
        subthemeId: s.id,
        question,
      })),
    ),
  );
}

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copie = [...items];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

export function toItem(entry: Entry, rng: () => number = Math.random): QuizItem {
  const { q, a, w, e, d } = entry.question;
  const choices = shuffle([a, ...w], rng);
  return { id: entry.id, themeId: entry.themeId, subthemeId: entry.subthemeId, d, q, choices, answer: choices.indexOf(a), e };
}

/**
 * Priorité d'une question : jamais vue d'abord, puis ratée la dernière fois, puis les autres,
 * les mieux sues en dernier. Le hasard départage les questions de même rang.
 */
function priorite(entry: Entry, stats: Stats): number {
  const s = stats[entry.id];
  if (!s) return 3;
  if (!s.last) return 2;
  return 1 / (1 + s.ok);
}

/** Niveau visé pour chaque question d'une partie progressive : de 1 à 5, par paliers égaux. */
export function paliers(count: number): Niveau[] {
  return Array.from({ length: count }, (_, i) => (1 + Math.floor((i * 5) / count)) as Niveau);
}

/**
 * Tire une partie. Sans niveau : les questions les plus utiles à revoir, tous niveaux confondus.
 * Avec un niveau : celles de ce niveau d'abord, puis des niveaux voisins s'il en manque.
 * Progressif : une montée du niveau 1 au niveau 5, dans cet ordre.
 */
export function buildRound(
  pool: Entry[],
  count: number,
  stats: Stats,
  niveau: ChoixNiveau | 'tous' = 'tous',
  rng: () => number = Math.random,
): QuizItem[] {
  const notes = new Map(pool.map((e) => [e, priorite(e, stats) + rng() * 0.9]));
  const meilleure = (cibles: Entry[], vise: Niveau | null): Entry | undefined => {
    let choix: Entry | undefined;
    let cle = [Infinity, -Infinity];
    for (const e of cibles) {
      const distance = vise === null ? 0 : Math.abs(e.question.d - vise);
      const note = notes.get(e)!;
      if (distance < cle[0] || (distance === cle[0] && note > cle[1])) {
        choix = e;
        cle = [distance, note];
      }
    }
    return choix;
  };

  const restantes = new Set(pool);
  const tires: Entry[] = [];
  const cibles: (Niveau | null)[] =
    niveau === 'progressif' ? paliers(count) : Array.from({ length: count }, () => (niveau === 'tous' ? null : niveau));
  for (const vise of cibles) {
    const e = meilleure([...restantes], vise);
    if (!e) break;
    restantes.delete(e);
    tires.push(e);
  }
  // progressif : toujours croissant, même quand un niveau manquant a été remplacé par un voisin
  const ordre = niveau === 'progressif' ? [...tires].sort((x, y) => x.question.d - y.question.d) : shuffle(tires, rng);
  return ordre.map((entry) => toItem(entry, rng));
}

/** Proportion de questions maîtrisées (dernière réponse juste) parmi celles de la liste. */
export function mastery(pool: Entry[], stats: Stats): number {
  if (pool.length === 0) return 0;
  return pool.filter((e) => stats[e.id]?.last).length / pool.length;
}
