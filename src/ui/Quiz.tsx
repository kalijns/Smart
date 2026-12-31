import { useCallback, useEffect, useRef, useState } from 'react';
import { THEMES } from '../data';
import type { Settings } from '../lib/storage';
import { cancelSpeech, listen, MicDeniedError, speak, sttSupported, ttsSupported, type Ecoute } from '../lib/voice';
import { LETTERS, matchAnswer } from '../lib/voiceMatch';
import type { QuizItem } from '../types';
import { accent, Icon, LevelDots } from './common';

export interface Answer {
  item: QuizItem;
  picked: number;
}

interface Props {
  items: QuizItem[];
  title: string;
  color: string;
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  onAnswer: (id: string, ok: boolean) => void;
  onFinish: (answers: Answer[]) => void;
  onQuit: () => void;
  onOpenSettings: () => void;
}

type VoiceStatus = 'idle' | 'speaking' | 'listening';

const NOMS_SOUS_THEMES = new Map(THEMES.flatMap((t) => t.subthemes.map((s) => [s.id, { theme: t, name: s.name }] as const)));

const texteQuestion = (item: QuizItem, index: number) =>
  `Question ${index + 1}. ${item.q} ` + item.choices.map((c, i) => `${LETTERS[i]}, ${c}.`).join(' ');

const texteRetour = (item: QuizItem, picked: number) =>
  (picked === item.answer
    ? 'Bonne réponse ! '
    : `Raté. La bonne réponse était ${LETTERS[item.answer]}, ${item.choices[item.answer]}. `) + (item.e ?? '');

const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Quiz({ items, title, color, settings, setSettings, onAnswer, onFinish, onQuit, onOpenSettings }: Props) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [heard, setHeard] = useState('');
  const [micDenied, setMicDenied] = useState(false);
  const [relance, setRelance] = useState(0);
  const ecouteSeule = useRef(false);

  const item = items[index];
  const info = NOMS_SOUS_THEMES.get(item.subthemeId);
  const score = answers.filter((a) => a.picked === a.item.answer).length;
  const voiceOn = settings.voice && ttsSupported();
  const canListen = voiceOn && settings.listen && sttSupported() && !micDenied;

  const pick = useCallback(
    (choice: number) => {
      if (picked !== null) return;
      setPicked(choice);
      onAnswer(item.id, choice === item.answer);
      setAnswers((a) => [...a, { item, picked: choice }]);
    },
    [picked, item, onAnswer],
  );

  const next = useCallback(() => {
    if (picked === null) return;
    if (index + 1 >= items.length) {
      onFinish(answers);
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    setHeard('');
  }, [picked, index, items.length, answers, onFinish]);

  // Les effets vocaux appellent toujours la dernière version de ces fonctions
  const pickRef = useRef(pick);
  const nextRef = useRef(next);
  const settingsRef = useRef(settings);
  pickRef.current = pick;
  nextRef.current = next;
  settingsRef.current = settings;

  // Mode vocal : lire la question, écouter la réponse, lire la correction, passer à la suite
  useEffect(() => {
    if (!voiceOn) {
      cancelSpeech();
      setStatus('idle');
      return;
    }
    let annule = false;
    let ecoute: Ecoute | null = null;
    const dire = async (texte: string) => {
      if (annule) return;
      setStatus('speaking');
      const { voiceName, rate } = settingsRef.current;
      await speak(texte, { voiceName, rate });
    };

    (async () => {
      if (picked === null) {
        if (!ecouteSeule.current) await dire(texteQuestion(item, index));
        ecouteSeule.current = false;
        if (annule) return;
        if (!canListen) return setStatus('idle');
        for (let essais = 0; essais < 3 && !annule; essais++) {
          setStatus('listening');
          ecoute = listen();
          let entendu: string[];
          try {
            entendu = await ecoute.result;
          } catch (e) {
            if (!annule && e instanceof MicDeniedError) setMicDenied(true);
            return;
          }
          if (annule) return;
          if (entendu.length > 0) setHeard(entendu[0]);
          const intention = matchAnswer(entendu, item.choices);
          if (intention?.kind === 'choice') return pickRef.current(intention.index);
          if (intention?.kind === 'stop') return setSettings({ voice: false });
          if (intention?.kind === 'repeat') {
            await dire(texteQuestion(item, index));
            essais--; // demander une relecture ne compte pas comme un essai
          } else if (intention?.kind === 'next') {
            await dire('Choisissez d\'abord une réponse.');
          } else if (entendu.length > 0 && essais < 2) {
            await dire('Je n\'ai pas compris. Dites A, B, C ou D.');
          }
        }
        if (!annule) setStatus('idle');
      } else {
        await dire(texteRetour(item, picked));
        if (annule) return;
        setStatus('idle');
        await attendre(800);
        if (!annule) nextRef.current();
      }
    })();

    return () => {
      annule = true;
      ecoute?.abort();
      cancelSpeech();
    };
  }, [voiceOn, canListen, index, picked, item, relance, setSettings]);

  // Clavier : 1-4 ou A-D pour répondre, Entrée pour continuer, Échap pour quitter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const cible = e.target as HTMLElement;
      if (cible.closest('input, select, textarea, dialog')) return;
      if (e.key === 'Escape') return onQuit();
      if (picked === null) {
        const k = e.key.toLowerCase();
        const i = ['1', '2', '3', '4'].indexOf(k) >= 0 ? Number(k) - 1 : ['a', 'b', 'c', 'd'].indexOf(k);
        if (i >= 0 && i < item.choices.length) {
          e.preventDefault();
          pick(i);
        }
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [picked, item, pick, next, onQuit]);

  const juste = picked !== null && picked === item.answer;

  return (
    <main className="page quiz" style={accent(info?.theme.color ?? color)}>
      <header className="quiz-top">
        <button className="icon-btn" onClick={onQuit} aria-label="Quitter la partie">
          <Icon name="close" />
        </button>
        <div className="quiz-progress">
          <div className="quiz-progress-label">
            <span>{title}</span>
            <span>
              {index + 1} / {items.length}
            </span>
          </div>
          <div className="segments" aria-hidden="true">
            {items.map((it, i) => {
              const a = answers[i];
              const etat = a ? (a.picked === a.item.answer ? 'ok' : 'ko') : i === index ? 'current' : '';
              return <span key={it.id} className={etat} />;
            })}
          </div>
        </div>
        <div className="score" aria-label={`Score : ${score}`}>
          {score}
        </div>
      </header>

      <section className="question-card" key={item.id}>
        <div className="question-meta">
          {info && (
            <div className="tag">
              <span aria-hidden="true">{info.theme.icon}</span> {info.name}
            </div>
          )}
          <LevelDots d={item.d} />
        </div>
        <h2 className="question" aria-live="polite">
          {item.q}
        </h2>

        <div className="choices" role="group" aria-label="Réponses">
          {item.choices.map((c, i) => {
            let etat = '';
            if (picked !== null) {
              if (i === item.answer) etat = 'correct';
              else if (i === picked) etat = 'wrong';
              else etat = 'dim';
            }
            return (
              <button key={i} className={`choice ${etat}`} onClick={() => pick(i)} disabled={picked !== null} aria-keyshortcuts={`${i + 1} ${LETTERS[i]}`}>
                <span className="letter">{LETTERS[i]}</span>
                <span className="choice-text">{c}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className={`feedback ${juste ? 'ok' : 'ko'}`} role="status">
            <strong>{juste ? 'Bonne réponse !' : `Raté : c'était ${LETTERS[item.answer]}.`}</strong>
            {item.e && <p>{item.e}</p>}
          </div>
        )}
      </section>

      <footer className="quiz-bottom">
        {voiceOn && (
          <div className={`voice-bar ${status}`}>
            {status === 'speaking' && (
              <>
                <span className="wave" aria-hidden="true"><i /><i /><i /><i /></span>
                <span>Lecture…</span>
              </>
            )}
            {status === 'listening' && (
              <>
                <span className="mic-dot" aria-hidden="true"><Icon name="mic" size={16} /></span>
                <span>Je vous écoute : dites A, B, C, D ou la réponse</span>
              </>
            )}
            {status === 'idle' && picked === null && canListen && (
              <button
                className="pill on"
                onClick={() => {
                  ecouteSeule.current = true;
                  setRelance((r) => r + 1);
                }}
              >
                <Icon name="mic" size={16} /> Répondre à la voix
              </button>
            )}
            {status === 'idle' && picked === null && (
              <button className="pill" onClick={() => setRelance((r) => r + 1)}>
                <Icon name="speaker" size={16} /> Relire
              </button>
            )}
            {heard && status !== 'speaking' && <span className="heard">« {heard} »</span>}
            {micDenied && <span className="muted small">Micro refusé : autorisez-le dans le navigateur pour répondre à la voix.</span>}
            {voiceOn && settings.listen && !sttSupported() && (
              <span className="muted small">Ce navigateur lit les questions mais ne peut pas écouter : essayez Chrome, Edge ou Safari.</span>
            )}
            <button className="icon-btn small" onClick={onOpenSettings} aria-label="Réglages de la voix">
              <Icon name="settings" size={16} />
            </button>
          </div>
        )}
        {picked !== null && (
          <button className="btn primary big wide" onClick={next} autoFocus>
            {index + 1 >= items.length ? 'Voir le résultat' : 'Question suivante'}
            <Icon name="arrow" size={18} />
          </button>
        )}
      </footer>
    </main>
  );
}
