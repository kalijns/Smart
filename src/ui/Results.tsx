import { useEffect } from 'react';
import type { Settings } from '../lib/storage';
import { cancelSpeech, speak, ttsSupported } from '../lib/voice';
import { LETTERS } from '../lib/voiceMatch';
import type { Answer } from './Quiz';
import { accent, Icon } from './common';

interface Props {
  title: string;
  color: string;
  answers: Answer[];
  settings: Settings;
  onReplay: () => void;
  onHome: () => void;
}

function message(ratio: number): string {
  if (ratio === 1) return 'Sans faute, bravo !';
  if (ratio >= 0.8) return 'Excellent !';
  if (ratio >= 0.6) return 'Très bien !';
  if (ratio >= 0.4) return 'Pas mal, continuez !';
  return 'Chaque erreur est une chose apprise.';
}

export function Results({ title, color, answers, settings, onReplay, onHome }: Props) {
  const total = answers.length;
  const score = answers.filter((a) => a.picked === a.item.answer).length;
  const ratio = total ? score / total : 0;
  const ratees = answers.filter((a) => a.picked !== a.item.answer);

  useEffect(() => {
    if (!settings.voice || !ttsSupported()) return;
    speak(`Partie terminée. ${score} sur ${total}. ${message(ratio)}`, { voiceName: settings.voiceName, rate: settings.rate });
    return cancelSpeech;
    // à l'arrivée sur l'écran seulement
  }, []);

  const r = 52;
  const perimetre = 2 * Math.PI * r;

  return (
    <main className="page results" style={accent(color)}>
      <section className="results-hero">
        <p className="muted">{title}</p>
        <div className="ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={r} className="ring-bg" />
            <circle
              cx="60"
              cy="60"
              r={r}
              className="ring-fg"
              strokeDasharray={perimetre}
              strokeDashoffset={perimetre * (1 - ratio)}
            />
          </svg>
          <div className="ring-label">
            <strong>
              {score}
              <span>/{total}</span>
            </strong>
          </div>
        </div>
        <h1>{message(ratio)}</h1>
        <div className="hero-actions center">
          <button className="btn primary big" onClick={onReplay}>
            <Icon name="replay" size={18} /> Rejouer
          </button>
          <button className="btn ghost big" onClick={onHome}>
            Accueil
          </button>
        </div>
      </section>

      {ratees.length > 0 && (
        <section className="review">
          <h2>À retenir</h2>
          {ratees.map(({ item, picked }) => (
            <article key={item.id} className="review-item">
              <p className="review-q">{item.q}</p>
              <p className="review-a wrong">
                <span className="letter small">{LETTERS[picked]}</span> {item.choices[picked]}
              </p>
              <p className="review-a correct">
                <span className="letter small">{LETTERS[item.answer]}</span> {item.choices[item.answer]}
              </p>
              {item.e && <p className="muted small">{item.e}</p>}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
