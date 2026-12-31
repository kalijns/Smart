import type { CSSProperties, ReactNode } from 'react';
import { NIVEAUX, NOMS_NIVEAUX, type ChoixNiveau, type Niveau } from '../types';

/** Couleur d'accent transmise au CSS par la variable --c. */
export const accent = (color: string): CSSProperties => ({ '--c': color }) as CSSProperties;

export function Progress({ value, label }: { value: number; label?: string }) {
  const pct = Math.round(value * 100);
  return (
    <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

const chemins: Record<string, ReactNode> = {
  back: <path d="M15 18l-6-6 6-6" />,
  close: <path d="M18 6L6 18M6 6l12 12" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </>
  ),
  mic: (
    <>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
    </>
  ),
  speaker: (
    <>
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
    </>
  ),
  speakerOff: (
    <>
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
      <path d="M23 9l-6 6M17 9l6 6" />
    </>
  ),
  play: <path d="M7 4l13 8-13 8V4z" />,
  replay: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  check: <path d="M20 6L9 17l-5-5" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export function Icon({ name, size = 20 }: { name: keyof typeof chemins; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {chemins[name]}
    </svg>
  );
}

const OPTIONS_NIVEAU: { value: ChoixNiveau; label: string; title: string }[] = [
  { value: 'progressif', label: 'Progressif', title: 'De facile à expert au fil de la partie' },
  ...NIVEAUX.map((n) => ({ value: n, label: String(n), title: `Niveau ${n} : ${NOMS_NIVEAUX[n]}` })),
];

/** Choix du niveau des parties : progressif, ou un niveau précis de 1 à 5. */
export function LevelPicker({ value, onChange }: { value: ChoixNiveau; onChange: (v: ChoixNiveau) => void }) {
  return (
    <div className="level-picker">
      <div className="level-head">
        <span className="field-label">Niveau</span>
        <span className="muted small">{value === 'progressif' ? 'De facile à expert au fil de la partie' : NOMS_NIVEAUX[value]}</span>
      </div>
      <div className="segmented level" role="radiogroup" aria-label="Niveau de difficulté">
        {OPTIONS_NIVEAU.map((o) => (
          <button
            key={o.value}
            role="radio"
            aria-checked={value === o.value}
            title={o.title}
            className={value === o.value ? 'on' : ''}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Niveau d'une question, en cinq points. */
export function LevelDots({ d }: { d: Niveau }) {
  return (
    <span className="level-dots" title={`Niveau ${d} : ${NOMS_NIVEAUX[d]}`} aria-label={`Niveau ${d} sur 5, ${NOMS_NIVEAUX[d]}`}>
      {NIVEAUX.map((n) => (
        <i key={n} className={n <= d ? 'on' : ''} />
      ))}
    </span>
  );
}
