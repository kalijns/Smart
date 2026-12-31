import { describe, expect, it } from 'vitest';
import { buildRound, entries, mastery } from './quiz';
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

describe('mastery', () => {
  it('compte les questions dont la dernière réponse était juste', () => {
    const petit = pool.slice(0, 4);
    let stats = record({}, petit[0].id, true);
    stats = record(stats, petit[1].id, false);
    expect(mastery(petit, stats)).toBe(0.25);
  });
});
