/** Niveau de difficulté : 1 (facile) à 5 (expert). */
export type Niveau = 1 | 2 | 3 | 4 | 5;

export const NIVEAUX: Niveau[] = [1, 2, 3, 4, 5];

export const NOMS_NIVEAUX: Record<Niveau, string> = {
  1: 'Facile',
  2: 'Accessible',
  3: 'Intermédiaire',
  4: 'Difficile',
  5: 'Expert',
};

/** Une question telle qu'elle est écrite dans src/data : la bonne réponse, puis trois mauvaises. */
export interface QuestionSource {
  q: string;
  /** La bonne réponse. */
  a: string;
  /** Trois mauvaises réponses. */
  w: readonly [string, string, string];
  /** Explication montrée (et lue) après la réponse. */
  e: string;
}

export interface Question extends QuestionSource {
  d: Niveau;
}

export interface SubTheme {
  id: string;
  name: string;
  questions: Question[];
}

export interface Theme {
  id: string;
  name: string;
  /** Emoji affiché sur la carte du thème. */
  icon: string;
  /** Couleur d'accent du thème (hexadécimal). */
  color: string;
  blurb: string;
  subthemes: SubTheme[];
}

/** Une question prête à jouer : réponses mélangées. */
export interface QuizItem {
  id: string;
  themeId: string;
  subthemeId: string;
  d: Niveau;
  q: string;
  choices: string[];
  /** Index de la bonne réponse dans choices. */
  answer: number;
  e: string;
}

/** Niveau choisi pour une partie : un niveau précis, ou une montée de 1 à 5. */
export type ChoixNiveau = Niveau | 'progressif';
