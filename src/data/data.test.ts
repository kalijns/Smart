import { describe, expect, it } from 'vitest';
import { THEMES } from './index';
import { entries } from '../lib/quiz';
import { normalize } from '../lib/voiceMatch';
import { NIVEAUX } from '../types';

describe('banque de questions', () => {
  const toutes = entries(THEMES);

  it('a les six thèmes demandés', () => {
    expect(THEMES.map((t) => t.name)).toEqual(['Art', 'Droit', 'Histoire / Géo', 'Sciences', 'Théologie', 'Nutrition']);
  });

  it('range chaque question à un niveau de 1 à 5', () => {
    for (const { question } of toutes) expect(NIVEAUX, question.q).toContain(question.d);
  });

  it('a au moins 20 questions par niveau dans chaque sous-thème', () => {
    for (const t of THEMES)
      for (const s of t.subthemes)
        for (const n of NIVEAUX) expect(s.questions.filter((q) => q.d === n).length, `${s.name}, niveau ${n}`).toBeGreaterThanOrEqual(20);
  });

  it('a des identifiants de thème, de sous-thème et de question uniques', () => {
    const ids = [...THEMES.map((t) => t.id), ...THEMES.flatMap((t) => t.subthemes.map((s) => s.id))];
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(toutes.map((e) => e.id)).size).toBe(toutes.length);
  });

  it('a quatre réponses distinctes et non vides pour chaque question', () => {
    for (const { question } of toutes) {
      const reponses = [question.a, ...question.w].map((r) => normalize(r));
      expect(reponses.every(Boolean), question.q).toBe(true);
      expect(new Set(reponses).size, question.q).toBe(4);
    }
  });

  it('n\'a pas deux fois la même question', () => {
    const textes = toutes.map((e) => normalize(e.question.q));
    expect(new Set(textes).size).toBe(textes.length);
  });

  it('a une explication pour chaque question', () => {
    for (const { question } of toutes) expect(question.e?.trim(), question.q).toBeTruthy();
  });
});
