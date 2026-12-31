import { useEffect, useRef, useState } from 'react';
import type { Settings } from '../lib/storage';
import { frenchVoices, onVoicesChanged, speak, sttSupported, ttsSupported, unlockSpeech } from '../lib/voice';
import { Icon } from './common';

interface Props {
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  onResetStats: () => void;
  onClose: () => void;
}

export function SettingsPanel({ settings, setSettings, onResetStats, onClose }: Props) {
  const [voix, setVoix] = useState(frenchVoices);
  const [confirmer, setConfirmer] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => onVoicesChanged(() => setVoix(frenchVoices())), []);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="sheet"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
    >
      <div className="sheet-body">
        <header className="sheet-head">
          <h2>Réglages</h2>
          <button className="icon-btn" onClick={() => dialog.current?.close()} aria-label="Fermer">
            <Icon name="close" />
          </button>
        </header>

        <div className="field">
          <span className="field-label">Questions par partie</span>
          <div className="segmented">
            {[5, 10, 20].map((n) => (
              <button key={n} className={settings.roundSize === n ? 'on' : ''} onClick={() => setSettings({ roundSize: n })}>
                {n}
              </button>
            ))}
          </div>
        </div>

        {ttsSupported() ? (
          <>
            <label className="field switch">
              <span>
                <span className="field-label">Mode vocal</span>
                <span className="muted small">Les questions et les corrections sont lues à voix haute.</span>
              </span>
              <input
                type="checkbox"
                checked={settings.voice}
                onChange={(e) => {
                  if (e.target.checked) unlockSpeech();
                  setSettings({ voice: e.target.checked });
                }}
              />
            </label>

            <label className={`field switch ${sttSupported() ? '' : 'disabled'}`}>
              <span>
                <span className="field-label">Répondre à la voix</span>
                <span className="muted small">
                  {sttSupported()
                    ? 'Dites « B », « la deuxième » ou la réponse elle-même. « Répète » relit la question, « stop » arrête la voix.'
                    : 'Non disponible dans ce navigateur (essayez Chrome, Edge ou Safari).'}
                </span>
              </span>
              <input type="checkbox" checked={settings.listen && sttSupported()} disabled={!sttSupported()} onChange={(e) => setSettings({ listen: e.target.checked })} />
            </label>

            <label className="field">
              <span className="field-label">Voix</span>
              <select value={settings.voiceName} onChange={(e) => setSettings({ voiceName: e.target.value })}>
                <option value="">Automatique (la plus naturelle)</option>
                {voix.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field-label">
                Vitesse de lecture <span className="muted">× {settings.rate.toFixed(1)}</span>
              </span>
              <input type="range" min={0.7} max={1.5} step={0.1} value={settings.rate} onChange={(e) => setSettings({ rate: Number(e.target.value) })} />
            </label>

            <button
              className="btn ghost"
              onClick={() => speak('Bonjour ! Voici la voix qui lira vos questions.', { voiceName: settings.voiceName, rate: settings.rate })}
            >
              <Icon name="speaker" size={18} /> Tester la voix
            </button>
          </>
        ) : (
          <p className="muted small">Ce navigateur ne permet pas la lecture à voix haute.</p>
        )}

        <div className="field danger-zone">
          <span className="field-label">Progression</span>
          {confirmer ? (
            <div className="row">
              <button
                className="btn danger"
                onClick={() => {
                  onResetStats();
                  setConfirmer(false);
                }}
              >
                Oui, tout effacer
              </button>
              <button className="btn ghost" onClick={() => setConfirmer(false)}>
                Annuler
              </button>
            </div>
          ) : (
            <button className="btn ghost" onClick={() => setConfirmer(true)}>
              Remettre à zéro
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
