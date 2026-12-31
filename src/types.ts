/** Une question telle qu'elle est écrite dans src/data : la bonne réponse, puis trois mauvaises. */
export interface Question {
  q: string;
  /** La bonne réponse. */
  a: string;
  /** Trois mauvaises réponses. */
  w: readonly [string, string, string];
  /** Explication montrée (et lue) après la réponse. */
  e?: string;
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
  q: string;
  choices: string[];
  /** Index de la bonne réponse dans choices. */
  answer: number;
  e?: string;
}
