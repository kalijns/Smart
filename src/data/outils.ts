import type { Niveau, QuestionSource, SubTheme, Theme } from '../types';

/**
 * Déclare un sous-thème avec ses questions rangées par niveau :
 *   sous('art-musees', 'Musées connus', { 1: [...], 2: [...], 3: [...], 4: [...], 5: [...] })
 */
export function sous(id: string, name: string, niveaux: Record<Niveau, QuestionSource[]>): SubTheme {
  const questions = (Object.keys(niveaux) as unknown as string[]).flatMap((cle) => {
    const d = Number(cle) as Niveau;
    return niveaux[d].map((q) => ({ ...q, d }));
  });
  return { id, name, questions };
}

/** Déclare un thème à partir de sous-thèmes écrits avec sous(). */
export function theme(t: Theme): Theme {
  return t;
}
