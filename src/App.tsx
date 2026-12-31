import { useCallback, useEffect, useMemo, useState } from 'react';
import { THEMES } from './data';
import { buildRound, entries, type Entry } from './lib/quiz';
import { loadSettings, loadStats, record, saveSettings, saveStats, type Settings, type Stats } from './lib/storage';
import { unlockSpeech } from './lib/voice';
import type { QuizItem } from './types';
import { Home } from './ui/Home';
import { ThemeView } from './ui/ThemeView';
import { Quiz, type Answer } from './ui/Quiz';
import { Results } from './ui/Results';
import { SettingsPanel } from './ui/SettingsPanel';

const TOUTES = entries(THEMES);

/** Ce qu'il faut pour lancer (ou relancer) une partie. */
export interface RoundConfig {
  title: string;
  color: string;
  pool: Entry[];
  /** Pour « Mes erreurs » : tous niveaux confondus, quel que soit le niveau choisi. */
  tousNiveaux?: boolean;
}

type Screen =
  | { name: 'home' }
  | { name: 'theme'; themeId: string }
  | { name: 'quiz'; config: RoundConfig; items: QuizItem[]; key: number }
  | { name: 'results'; config: RoundConfig; answers: Answer[] };

export function App() {
  const [stats, setStats] = useState<Stats>(loadStats);
  const [settings, setSettingsState] = useState<Settings>(loadSettings);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    saveStats(stats);
  }, [stats]);
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Remonter en haut à chaque changement d'écran
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  const setSettings = useCallback((patch: Partial<Settings>) => setSettingsState((s) => ({ ...s, ...patch })), []);

  const start = useCallback(
    (config: RoundConfig) => {
      const items = buildRound(config.pool, settings.roundSize, stats, config.tousNiveaux ? 'tous' : settings.level);
      if (items.length === 0) return;
      if (settings.voice) unlockSpeech();
      setScreen({ name: 'quiz', config, items, key: Date.now() });
    },
    [settings.roundSize, settings.level, settings.voice, stats],
  );

  const onAnswer = useCallback((id: string, ok: boolean) => setStats((s) => record(s, id, ok)), []);

  const erreurs = useMemo(() => TOUTES.filter((e) => stats[e.id] && !stats[e.id].last), [stats]);

  const home = () => setScreen({ name: 'home' });

  return (
    <>
      {screen.name === 'home' && (
        <Home
          themes={THEMES}
          all={TOUTES}
          stats={stats}
          settings={settings}
          mistakes={erreurs}
          setSettings={setSettings}
          onOpenTheme={(themeId) => setScreen({ name: 'theme', themeId })}
          onStart={start}
          onToggleVoice={() => {
            if (!settings.voice) unlockSpeech();
            setSettings({ voice: !settings.voice });
          }}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}
      {screen.name === 'theme' && (
        <ThemeView
          theme={THEMES.find((t) => t.id === screen.themeId)!}
          all={TOUTES}
          stats={stats}
          settings={settings}
          setSettings={setSettings}
          onBack={home}
          onStart={start}
        />
      )}
      {screen.name === 'quiz' && (
        <Quiz
          key={screen.key}
          items={screen.items}
          title={screen.config.title}
          color={screen.config.color}
          settings={settings}
          setSettings={setSettings}
          onAnswer={onAnswer}
          onQuit={home}
          onOpenSettings={() => setSettingsOpen(true)}
          onFinish={(answers) => setScreen({ name: 'results', config: screen.config, answers })}
        />
      )}
      {screen.name === 'results' && (
        <Results
          title={screen.config.title}
          color={screen.config.color}
          answers={screen.answers}
          settings={settings}
          onReplay={() => start(screen.config)}
          onHome={home}
        />
      )}
      {settingsOpen && (
        <SettingsPanel
          settings={settings}
          setSettings={setSettings}
          onResetStats={() => setStats({})}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
