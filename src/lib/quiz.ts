import type { Question, QuizItem, Theme } from '../types';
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
  const { q, a, w, e } = entry.question;
  const choices = shuffle([a, ...w], rng);
  return { id: entry.id, themeId: entry.themeId, subthemeId: entry.subthemeId, q, choices, answer: choices.indexOf(a), e };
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

export function buildRound(pool: Entry[], count: number, stats: Stats, rng: () => number = Math.random): QuizItem[] {
  const tries = pool
    .map((entry) => ({ entry, score: priorite(entry, stats) + rng() * 0.9 }))
    .sort((x, y) => y.score - x.score)
    .slice(0, count)
    .map((x) => x.entry);
  return shuffle(tries, rng).map((entry) => toItem(entry, rng));
}

/** Proportion de questions maîtrisées (dernière réponse juste) parmi celles de la liste. */
export function mastery(pool: Entry[], stats: Stats): number {
  if (pool.length === 0) return 0;
  return pool.filter((e) => stats[e.id]?.last).length / pool.length;
}
