import { describe, expect, it } from 'vitest';
import { buildRound, entries, mastery, paliers } from './quiz';
import { record } from './storage';
import { THEMES } from '../data';

const pool = entries(THEMES);

describe('buildRound', () => {
  it('donne le nombre de questions demandé, sans doublon, avec la bonne réponse au bon index', () => {
    const tour = buildRound(pool, 10, {});
    expect(tour).toHaveLength(10);
    expect(new Set(tour.map((i) => i.id)).size).toBe(10);
    for (const item of tour) {
      const entry = pool.find((e) => e.id === item.id)!;
      expect(item.choices[item.answer]).toBe(entry.question.a);
      expect(item.choices).toHaveLength(4);
    }
  });

  it('propose d\'abord les questions jamais vues', () => {
    const petit = pool.slice(0, 12);
    let stats = {};
    for (const e of petit.slice(0, 8)) stats = record(stats, e.id, true);
    const tour = buildRound(petit, 4, stats);
    const nonVues = new Set(petit.slice(8).map((e) => e.id));
    expect(tour.every((i) => nonVues.has(i.id))).toBe(true);
  });

  it('propose les questions ratées avant celles qui sont sues', () => {
    const petit = pool.slice(0, 6);
    let stats = {};
    for (const e of petit.slice(0, 4)) stats = record(stats, e.id, true);
    for (const e of petit.slice(4)) stats = record(stats, e.id, false);
    const tour = buildRound(petit, 2, stats);
    expect(new Set(tour.map((i) => i.id))).toEqual(new Set(petit.slice(4).map((e) => e.id)));
  });
});

describe('niveaux', () => {
  it('monte du niveau 1 au niveau 5 en mode progressif', () => {
    expect(paliers(10)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
    expect(paliers(5)).toEqual([1, 2, 3, 4, 5]);
    expect(paliers(20).filter((n) => n === 3)).toHaveLength(4);
  });

  it('prend les questions du niveau demandé, puis des niveaux voisins s\'il en manque', () => {
    const faux = (d: number, i: number) => ({ ...pool[i], id: `x${i}`, question: { ...pool[i].question, d: d as 1 } });
    const petit = [faux(1, 0), faux(2, 1), faux(2, 2), faux(4, 3), faux(5, 4)];
    expect(buildRound(petit, 2, {}, 2).map((i) => i.d).sort()).toEqual([2, 2]);
    expect(buildRound(petit, 3, {}, 2).map((i) => i.d).sort()).toEqual([1, 2, 2]);
    expect(buildRound(petit, 5, {}, 'progressif').map((i) => i.d)).toEqual([1, 2, 2, 4, 5]);
  });
});

describe('mastery', () => {
  it('compte les questions dont la dernière réponse était juste', () => {
    const petit = pool.slice(0, 4);
    let stats = record({}, petit[0].id, true);
    stats = record(stats, petit[1].id, false);
    expect(mastery(petit, stats)).toBe(0.25);
  });
});
