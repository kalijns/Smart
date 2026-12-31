import { useState } from 'react';
import { mastery, type Entry } from '../lib/quiz';
import type { Settings, Stats } from '../lib/storage';
import type { Theme } from '../types';
import type { RoundConfig } from '../App';
import { accent, Icon, LevelPicker, Progress } from './common';

interface Props {
  theme: Theme;
  all: Entry[];
  stats: Stats;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  onBack: () => void;
  onStart: (config: RoundConfig) => void;
}

export function ThemeView({ theme, all, stats, settings, setSettings, onBack, onStart }: Props) {
  const roundSize = settings.roundSize;
  const [choisis, setChoisis] = useState<Set<string>>(() => new Set(theme.subthemes.map((s) => s.id)));
  const tous = choisis.size === theme.subthemes.length;

  const basculer = (id: string) =>
    setChoisis((c) => {
      const n = new Set(c);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const pool = all.filter((e) => choisis.has(e.subthemeId));
  const titre = choisis.size === 1 ? theme.subthemes.find((s) => choisis.has(s.id))!.name : theme.name;

  return (
    <main className="page theme-page" style={accent(theme.color)}>
      <header className="topbar">
        <button className="icon-btn" onClick={onBack} aria-label="Retour à l'accueil">
          <Icon name="back" />
        </button>
      </header>

      <section className="theme-hero">
        <span className="theme-icon big" aria-hidden="true">{theme.icon}</span>
        <div>
          <h1>{theme.name}</h1>
          <p className="muted">Choisissez un ou plusieurs sous-thèmes.</p>
        </div>
      </section>

      <LevelPicker value={settings.level} onChange={(level) => setSettings({ level })} />

      <div className="sub-toolbar">
        <button className="link" onClick={() => setChoisis(tous ? new Set() : new Set(theme.subthemes.map((s) => s.id)))}>
          {tous ? 'Tout désélectionner' : 'Tout sélectionner'}
        </button>
      </div>

      <section className="sub-list">
        {theme.subthemes.map((s) => {
          const sous = all.filter((e) => e.subthemeId === s.id);
          const m = mastery(sous, stats);
          const actif = choisis.has(s.id);
          return (
            <button key={s.id} className={`sub-card ${actif ? 'on' : ''}`} onClick={() => basculer(s.id)} aria-pressed={actif}>
              <span className="check" aria-hidden="true">{actif && <Icon name="check" size={14} />}</span>
              <span className="sub-body">
                <span className="sub-name">{s.name}</span>
                <span className="sub-meta">
                  <Progress value={m} label={`${s.name} : maîtrise`} />
                  <span>{s.questions.length} questions · {Math.round(m * 100)} %</span>
                </span>
              </span>
            </button>
          );
        })}
      </section>

      <div className="sticky-cta">
        <button className="btn primary big wide" disabled={pool.length === 0} onClick={() => onStart({ title: titre, color: theme.color, pool })}>
          <Icon name="play" size={18} />
          {pool.length === 0 ? 'Choisissez un sous-thème' : `Lancer ${Math.min(roundSize, pool.length)} questions`}
        </button>
      </div>
    </main>
  );
}
