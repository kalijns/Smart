/**
 * Synthèse vocale (lecture des questions) et reconnaissance vocale (réponse au micro), avec les
 * API du navigateur. La reconnaissance existe dans Chrome, Edge et Safari, pas dans Firefox.
 * Dans Chrome, le son du micro est transcrit par les serveurs de Google.
 */

// L'API de reconnaissance n'est pas dans les types DOM de TypeScript : le strict nécessaire.
interface Alternative { transcript: string }
interface ResultatReco { length: number; [i: number]: Alternative }
interface EvenementReco { results: { length: number; [i: number]: ResultatReco } }
interface Reconnaissance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: EvenementReco) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type ConstructeurReco = new () => Reconnaissance;

function constructeurReco(): ConstructeurReco | null {
  const w = window as unknown as { SpeechRecognition?: ConstructeurReco; webkitSpeechRecognition?: ConstructeurReco };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const ttsSupported = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const sttSupported = (): boolean => typeof window !== 'undefined' && constructeurReco() !== null;

// ---------------------------------------------------------------- synthèse

export function frenchVoices(): SpeechSynthesisVoice[] {
  if (!ttsSupported()) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'));
}

/** Les voix « naturelles » ou en ligne sont bien meilleures que les voix système de base. */
function noteVoix(v: SpeechSynthesisVoice): number {
  let note = 0;
  if (/natural|neural|online|premium|enhanced|google/i.test(v.name)) note += 4;
  if (v.lang.toLowerCase() === 'fr-fr') note += 2;
  if (/denise|henri|vivienne|remy|amelie|audrey|thomas|marie/i.test(v.name)) note += 1;
  return note;
}

function choisirVoix(nom: string): SpeechSynthesisVoice | undefined {
  const voix = frenchVoices();
  return voix.find((v) => v.name === nom) ?? [...voix].sort((a, b) => noteVoix(b) - noteVoix(a))[0];
}

/** Les voix arrivent parfois après le chargement de la page : prévenir quand la liste change. */
export function onVoicesChanged(rappel: () => void): () => void {
  if (!ttsSupported()) return () => {};
  speechSynthesis.addEventListener('voiceschanged', rappel);
  return () => speechSynthesis.removeEventListener('voiceschanged', rappel);
}

/**
 * Safari (iOS) n'accepte de parler qu'après un geste de l'utilisateur : à appeler dans un clic,
 * avant la première lecture.
 */
export function unlockSpeech(): void {
  if (!ttsSupported()) return;
  const u = new SpeechSynthesisUtterance('');
  u.volume = 0;
  speechSynthesis.speak(u);
}

export function cancelSpeech(): void {
  if (ttsSupported()) speechSynthesis.cancel();
}

/** Découpe en phrases : Chrome coupe les lectures de plus d'une quinzaine de secondes. */
function morceaux(texte: string): string[] {
  return texte
    .split(/(?<=[.!?…])\s+/)
    .map((m) => m.trim())
    .filter(Boolean);
}

// Garde une référence aux énoncés en cours : sinon Chrome peut les libérer avant leur fin, et
// l'événement « end » n'arrive jamais.
let enCours: SpeechSynthesisUtterance[] = [];

export function speak(texte: string, options: { voiceName: string; rate: number }): Promise<void> {
  if (!ttsSupported()) return Promise.resolve();
  const voix = choisirVoix(options.voiceName);
  const liste = morceaux(texte);
  return new Promise((resolve) => {
    if (liste.length === 0) return resolve();
    let reste = liste.length;
    let fini = false;
    const terminer = () => {
      if (fini) return;
      fini = true;
      clearTimeout(garde);
      resolve();
    };
    // si aucun événement n'arrive (bogues de certains navigateurs), on continue quand même
    const duree = (texte.length * 75) / options.rate + 3000 * liste.length;
    const garde = setTimeout(terminer, duree);
    enCours = liste.map((m) => {
      const u = new SpeechSynthesisUtterance(m);
      u.lang = voix?.lang ?? 'fr-FR';
      if (voix) u.voice = voix;
      u.rate = options.rate;
      u.onend = () => {
        reste -= 1;
        if (reste === 0) terminer();
      };
      u.onerror = terminer;
      return u;
    });
    enCours.forEach((u) => speechSynthesis.speak(u));
  });
}

// ---------------------------------------------------------------- reconnaissance

export class MicDeniedError extends Error {
  constructor() {
    super('Accès au micro refusé');
  }
}

export interface Ecoute {
  /** Les transcriptions possibles, la plus probable d'abord ; vide si rien n'a été entendu. */
  result: Promise<string[]>;
  abort(): void;
}

export function listen(): Ecoute {
  const Reco = constructeurReco();
  if (!Reco) return { result: Promise.resolve([]), abort: () => {} };
  const reco = new Reco();
  reco.lang = 'fr-FR';
  reco.continuous = false;
  reco.interimResults = false;
  reco.maxAlternatives = 5;
  const result = new Promise<string[]>((resolve, reject) => {
    let entendu: string[] = [];
    reco.onresult = (e) => {
      const r = e.results[0];
      entendu = [];
      for (let i = 0; i < r.length; i++) entendu.push(r[i].transcript);
    };
    reco.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') reject(new MicDeniedError());
    };
    reco.onend = () => resolve(entendu);
    try {
      reco.start();
    } catch {
      resolve([]);
    }
  });
  return {
    result,
    abort: () => {
      try {
        reco.abort();
      } catch {
        // déjà arrêtée
      }
    },
  };
}
