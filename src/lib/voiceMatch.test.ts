import { describe, expect, it } from 'vitest';
import { matchAnswer } from './voiceMatch';

const choix = ['Le Louvre', "Le musée d'Orsay", 'La galerie des Offices', 'Le Prado'];
const choisi = (index: number) => ({ kind: 'choice', index });

describe('matchAnswer', () => {
  it('reconnaît la lettre de la réponse', () => {
    expect(matchAnswer(['B'], choix)).toEqual(choisi(1));
    expect(matchAnswer(['réponse c'], choix)).toEqual(choisi(2));
    expect(matchAnswer(["c'est la d"], choix)).toEqual(choisi(3));
    expect(matchAnswer(['la réponse A'], choix)).toEqual(choisi(0));
    expect(matchAnswer(["c'est C"], choix)).toEqual(choisi(2));
    expect(matchAnswer(['bé'], choix)).toEqual(choisi(1));
  });

  it('reconnaît le numéro de la réponse', () => {
    expect(matchAnswer(['la deuxième'], choix)).toEqual(choisi(1));
    expect(matchAnswer(['numéro 4'], choix)).toEqual(choisi(3));
  });

  it('reconnaît le texte de la réponse, même partiel', () => {
    expect(matchAnswer(['le prado'], choix)).toEqual(choisi(3));
    expect(matchAnswer(['Orsay'], choix)).toEqual(choisi(1));
    expect(matchAnswer(['je pense que c\'est les offices'], choix)).toEqual(choisi(2));
  });

  it('préfère la valeur à la position quand les réponses sont des nombres', () => {
    const nombres = ['5', '9', '4', '12'];
    expect(matchAnswer(['4'], nombres)).toEqual(choisi(2));
    expect(matchAnswer(['neuf'], nombres)).toEqual(choisi(1));
    expect(matchAnswer(['réponse b'], nombres)).toEqual(choisi(1));
  });

  it('essaie les autres transcriptions possibles', () => {
    expect(matchAnswer(['bonjour', 'le louvre'], choix)).toEqual(choisi(0));
  });

  it('reconnaît les commandes', () => {
    expect(matchAnswer(['répète'], choix)).toEqual({ kind: 'repeat' });
    expect(matchAnswer(['question suivante'], choix)).toEqual({ kind: 'next' });
    expect(matchAnswer(['stop'], choix)).toEqual({ kind: 'stop' });
  });

  it('ne devine pas quand rien ne correspond', () => {
    expect(matchAnswer(['il fait beau aujourd\'hui'], choix)).toBeNull();
    expect(matchAnswer([], choix)).toBeNull();
    // « le musée » seul ne désigne aucune réponse en particulier
    expect(matchAnswer(['le'], choix)).toBeNull();
  });
});
