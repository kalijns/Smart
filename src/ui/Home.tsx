import { mastery, type Entry } from '../lib/quiz';
import type { Settings, Stats } from '../lib/storage';
import { ttsSupported } from '../lib/voice';
import type { Theme } from '../types';
import type { RoundConfig } from '../App';
import { accent, Icon, LevelPicker, Progress } from './common';

interface Props {
  themes: Theme[];
  all: Entry[];
  stats: Stats;
  settings: Settings;
  mistakes: Entry[];
  setSettings: (patch: Partial<Settings>) => void;
  onOpenTheme: (id: string) => void;
  onStart: (config: RoundConfig) => void;
  onToggleVoice: () => void;
  onOpenSettings: () => void;
}

export function Home({ themes, all, stats, settings, mistakes, setSettings, onOpenTheme, onStart, onToggleVoice, onOpenSettings }: Props) {
  const maitrisees = all.filter((e) => stats[e.id]?.last).length;
  const vues = all.filter((e) => stats[e.id]).length;

  return (
    <main className="page home">
      <header className="topbar">
        <div className="brand">
          <img src="./icon.svg" alt="" width={36} height={36} />
          <span>Smart</span>
        </div>
        <div className="topbar-actions">
          {ttsSupported() && (
            <button className={`pill ${settings.voice ? 'on' : ''}`} onClick={onToggleVoice} aria-pressed={settings.voice}>
              <Icon name={settings.voice ? 'speaker' : 'speakerOff'} size={18} />
              <span>Mode vocal</span>
            </button>
          )}
          <button className="icon-btn" onClick={onOpenSettings} aria-label="Réglages">
            <Icon name="settings" />
          </button>
        </div>
      </header>

      <section className="hero">
        <h1>
          Votre culture générale,
          <br />
          <span className="gradient-text">une question à la fois.</span>
        </h1>
        <p className="muted">
          {all.length} questions dans {themes.length} thèmes.{' '}
          {vues > 0 ? `${maitrisees} maîtrisées sur ${vues} déjà vues.` : 'Choisissez un thème ou lancez une partie rapide.'}
        </p>
        <LevelPicker value={settings.level} onChange={(level) => setSettings({ level })} />
        <div className="hero-actions">
          <button className="btn primary big" onClick={() => onStart({ title: 'Partie rapide', color: '#7c5cff', pool: all })}>
            <Icon name="play" size={18} />
            Partie rapide
            <small>{settings.roundSize} questions, tous thèmes</small>
          </button>
          {mistakes.length > 0 && (
            <button className="btn ghost big" onClick={() => onStart({ title: 'Mes erreurs', color: '#f43f5e', pool: mistakes, tousNiveaux: true })}>
              <Icon name="replay" size={18} />
              Revoir mes erreurs
              <small>{mistakes.length} à retravailler</small>
            </button>
          )}
        </div>
      </section>

      <section className="theme-grid" aria-label="Thèmes">
        {themes.map((t) => {
          const pool = all.filter((e) => e.themeId === t.id);
          const m = mastery(pool, stats);
          return (
            <button key={t.id} className="theme-card" style={accent(t.color)} onClick={() => onOpenTheme(t.id)}>
              <span className="theme-icon" aria-hidden="true">{t.icon}</span>
              <span className="theme-name">{t.name}</span>
              <span className="theme-blurb">{t.blurb}</span>
              <span className="theme-foot">
                <Progress value={m} label={`${t.name} : maîtrise`} />
                <span className="theme-pct">{Math.round(m * 100)} %</span>
              </span>
            </button>
          );
        })}
      </section>

      <footer className="foot muted">Votre progression reste dans ce navigateur.</footer>
    </main>
  );
}
