/** Progression et réglages, gardés dans le navigateur (localStorage) : aucun compte, aucun serveur. */

import type { ChoixNiveau } from '../types';

export interface QuestionStat {
  ok: number;
  ko: number;
  /** La dernière réponse était-elle juste ? */
  last: boolean;
}

export type Stats = Record<string, QuestionStat>;

export interface Settings {
  roundSize: number;
  /** Niveau des parties : 1 à 5, ou une montée progressive. */
  level: ChoixNiveau;
  voice: boolean;
  /** Nom de la voix de synthèse choisie ('' : la meilleure voix française trouvée). */
  voiceName: string;
  rate: number;
  /** En mode vocal : écouter la réponse au micro (sinon, seulement la lecture). */
  listen: boolean;
}

export const DEFAULT_SETTINGS: Settings = { roundSize: 10, level: 'progressif', voice: false, voiceName: '', rate: 1, listen: true };

const CLE_STATS = 'smart.stats.v1';
const CLE_REGLAGES = 'smart.settings.v1';

function lire<T>(cle: string, defaut: T): T {
  try {
    const brut = localStorage.getItem(cle);
    return brut ? { ...defaut, ...JSON.parse(brut) } : defaut;
  } catch {
    return defaut;
  }
}

function ecrire(cle: string, valeur: unknown): void {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // navigation privée ou stockage plein : la progression ne sera simplement pas gardée
  }
}

export const loadStats = (): Stats => lire<Stats>(CLE_STATS, {});
export const saveStats = (stats: Stats): void => ecrire(CLE_STATS, stats);
export const loadSettings = (): Settings => lire<Settings>(CLE_REGLAGES, DEFAULT_SETTINGS);
export const saveSettings = (s: Settings): void => ecrire(CLE_REGLAGES, s);

export function record(stats: Stats, id: string, ok: boolean): Stats {
  const s = stats[id] ?? { ok: 0, ko: 0, last: false };
  return { ...stats, [id]: { ok: s.ok + (ok ? 1 : 0), ko: s.ko + (ok ? 0 : 1), last: ok } };
}
