import React, { useEffect, useRef, useState } from 'react';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface BreathingStudioProps {
  language: Language;
  onSavePreset?: (title: string, description: string) => void;
  onLogCompletedSession?: (mode: string, durationSeconds: number, label: string) => void;
}

type ModeKey = 'relax' | 'box' | '478' | 'stress_relief' | 'custom';

interface PatternConfig {
  id: ModeKey;
  name: string;
  desc: string;
  inhale: number;
  hold: number;
  exhale: number;
  rest: number;
}

const PRESET_MODES: PatternConfig[] = [
  {
    id: 'relax',
    name: 'Basic Relaxation',
    desc: '4s Inhale · 4s Exhale — gentle rhythm for quick calm.',
    inhale: 4,
    hold: 0,
    exhale: 4,
    rest: 0,
  },
  {
    id: 'box',
    name: 'Box Breathing (4-4-4-4)',
    desc: '4s Inhale · 4s Hold · 4s Exhale · 4s Rest — steady focus & grounding.',
    inhale: 4,
    hold: 4,
    exhale: 4,
    rest: 4,
  },
  {
    id: '478',
    name: '4-7-8 Deep Calm',
    desc: '4s Inhale · 7s Hold · 8s Exhale — unwind before sleep or exams.',
    inhale: 4,
    hold: 7,
    exhale: 8,
    rest: 0,
  },
  {
    id: 'stress_relief',
    name: 'Short Stress-Relief',
    desc: '3s Inhale · 2s Hold · 5s Exhale · 1s Rest — lengthens exhale to soothe nerves.',
    inhale: 3,
    hold: 2,
    exhale: 5,
    rest: 1,
  },
  {
    id: 'custom',
    name: 'Custom Session',
    desc: 'Adjust inhale, hold, exhale, and rest seconds to match your comfort.',
    inhale: 4,
    hold: 2,
    exhale: 6,
    rest: 2,
  },
];

function playSoftChime(freq: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
    setTimeout(() => void ctx.close(), 700);
  } catch {
    // ignore WebAudio restrictions
  }
}

export const BreathingStudio: React.FC<BreathingStudioProps> = ({
  language,
  onSavePreset,
  onLogCompletedSession,
}) => {
  const t = TRANSLATIONS[language].breathing;
  const [selectedMode, setSelectedMode] = useState<ModeKey>('box');
  const [customInhale, setCustomInhale] = useState(4);
  const [customHold, setCustomHold] = useState(2);
  const [customExhale, setCustomExhale] = useState(6);
  const [customRest, setCustomRest] = useState(2);

  const [durationMin, setDurationMin] = useState<number>(3);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'finished'>('idle');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [presetSaved, setPresetSaved] = useState(false);

  const lastPhaseRef = useRef<string>('idle');
  const logSessionRef = useRef(onLogCompletedSession);
  logSessionRef.current = onLogCompletedSession;

  const activePattern =
    selectedMode === 'custom'
      ? {
          id: 'custom' as const,
          name: 'Custom Breathing',
          desc: `${customInhale}s Inhale · ${customHold}s Hold · ${customExhale}s Exhale · ${customRest}s Rest`,
          inhale: customInhale,
          hold: customHold,
          exhale: customExhale,
          rest: customRest,
        }
      : PRESET_MODES.find((m) => m.id === selectedMode) || PRESET_MODES[1];

  const cycleLen = Math.max(
    1,
    activePattern.inhale + activePattern.hold + activePattern.exhale + activePattern.rest
  );
  const totalSec = durationMin * 60;

  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (next >= totalSec) {
          setStatus('finished');
          if (soundEnabled) playSoftChime(528);
          logSessionRef.current?.(
            activePattern.id,
            totalSec,
            `Breathing: ${activePattern.name}`
          );
          return totalSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [status, totalSec, soundEnabled, activePattern.id, activePattern.name]);

  const posInCycle = elapsedSec % cycleLen;
  let phaseKey: 'inhale' | 'hold' | 'exhale' | 'rest' = 'inhale';
  let phaseDuration = activePattern.inhale;
  let phaseElapsed = posInCycle;

  if (posInCycle < activePattern.inhale) {
    phaseKey = 'inhale';
    phaseDuration = activePattern.inhale;
    phaseElapsed = posInCycle;
  } else if (posInCycle < activePattern.inhale + activePattern.hold) {
    phaseKey = 'hold';
    phaseDuration = activePattern.hold;
    phaseElapsed = posInCycle - activePattern.inhale;
  } else if (posInCycle < activePattern.inhale + activePattern.hold + activePattern.exhale) {
    phaseKey = 'exhale';
    phaseDuration = activePattern.exhale;
    phaseElapsed = posInCycle - activePattern.inhale - activePattern.hold;
  } else {
    phaseKey = 'rest';
    phaseDuration = activePattern.rest;
    phaseElapsed = posInCycle - activePattern.inhale - activePattern.hold - activePattern.exhale;
  }

  const phaseSecondsLeft = Math.max(1, phaseDuration - phaseElapsed);

  useEffect(() => {
    if (status === 'running' && soundEnabled && lastPhaseRef.current !== phaseKey) {
      const freqMap = { inhale: 432, hold: 480, exhale: 360, rest: 320 };
      playSoftChime(freqMap[phaseKey]);
    }
    lastPhaseRef.current = phaseKey;
  }, [phaseKey, status, soundEnabled]);

  const phaseLabel =
    status === 'idle'
      ? t.inhale
      : status === 'finished'
        ? 'COMPLETE'
        : t[phaseKey];

  const circleScale =
    status === 'idle' || status === 'finished'
      ? 1
      : phaseKey === 'inhale'
        ? 1.24
        : phaseKey === 'hold'
          ? 1.24
          : phaseKey === 'exhale'
            ? 0.86
            : 0.86;

  const remainingTotal = Math.max(0, totalSec - elapsedSec);
  const mm = String(Math.floor(remainingTotal / 60)).padStart(2, '0');
  const ss = String(remainingTotal % 60).padStart(2, '0');

  const handleFinishEarly = () => {
    if (elapsedSec >= 10) {
      onLogCompletedSession?.(
        activePattern.id,
        elapsedSec,
        `Breathing: ${activePattern.name}`
      );
    }
    setStatus('finished');
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#f5f3f8] via-[#f2daff]/45 to-[#fce7f3]/40 p-space-lg shadow-sm space-y-6 border border-outline-variant/30">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wider">
            Visual Grounding Studio
          </span>
          <h2 className="font-headline-md text-headline-md font-bold text-primary mt-0.5">
            {t.title}
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="px-3 py-1.5 rounded-xl bg-surface-container-lowest text-primary font-label-sm text-label-sm font-semibold shadow-sm flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]">
              {soundEnabled ? 'volume_up' : 'volume_off'}
            </span>
            <span>{soundEnabled ? 'Soft Chimes On' : 'Muted'}</span>
          </button>
          {onSavePreset && (
            <button
              type="button"
              onClick={() => {
                onSavePreset(
                  `Breathing Preset: ${activePattern.name}`,
                  `${activePattern.desc} (${durationMin} minutes)`
                );
                setPresetSaved(true);
                setTimeout(() => setPresetSaved(false), 2500);
              }}
              className="px-3 py-1.5 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">
                {presetSaved ? 'bookmark_added' : 'bookmark_add'}
              </span>
              <span>{presetSaved ? 'Saved' : 'Save Preset'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {PRESET_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setSelectedMode(m.id);
              setStatus('idle');
              setElapsedSec(0);
            }}
            className={`px-3.5 py-2 rounded-xl font-label-sm text-label-sm font-semibold transition-all ${
              selectedMode === m.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      {selectedMode === 'custom' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-surface-container-lowest">
          {[
            { label: t.inhale, val: customInhale, set: setCustomInhale },
            { label: t.hold, val: customHold, set: setCustomHold },
            { label: t.exhale, val: customExhale, set: setCustomExhale },
            { label: t.rest, val: customRest, set: setCustomRest },
          ].map((item) => (
            <label key={item.label} className="block">
              <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
                {item.label} (sec)
              </span>
              <input
                type="number"
                min={item.label === t.inhale || item.label === t.exhale ? 2 : 0}
                max={12}
                value={item.val}
                onChange={(e) => {
                  setStatus('idle');
                  setElapsedSec(0);
                  item.set(Math.max(0, Math.min(12, Number(e.target.value) || 0)));
                }}
                className="w-full mt-1 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm tabular-nums"
              />
            </label>
          ))}
        </div>
      )}

      {/* Main Breathing Circle Stage */}
      <div className="py-6 flex flex-col items-center justify-center gap-6">
        {/* Sequence Pill Flow */}
        <div className="flex flex-wrap items-center justify-center gap-2 font-label-sm text-label-sm">
          {[
            { key: 'inhale', label: `${t.inhale} (${activePattern.inhale}s)`, active: activePattern.inhale > 0 },
            { key: 'hold', label: `${t.hold} (${activePattern.hold}s)`, active: activePattern.hold > 0 },
            { key: 'exhale', label: `${t.exhale} (${activePattern.exhale}s)`, active: activePattern.exhale > 0 },
            { key: 'rest', label: `${t.rest} (${activePattern.rest}s)`, active: activePattern.rest > 0 },
          ]
            .filter((s) => s.active)
            .map((step, i, arr) => (
              <React.Fragment key={step.key}>
                <span
                  className={`px-3 py-1 rounded-full transition-colors ${
                    status === 'running' && phaseKey === step.key
                      ? 'bg-primary text-on-primary font-bold'
                      : 'bg-surface-container-lowest/80 text-on-surface-variant'
                  }`}
                >
                  {step.label}
                </span>
                {i < arr.length - 1 && <span className="text-secondary font-bold">→</span>}
              </React.Fragment>
            ))}
        </div>

        {/* Animated Concentric Circles */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full bg-secondary-container/30 blur-xl transition-transform duration-1000 ease-in-out"
            style={{ transform: `scale(${circleScale * 1.05})` }}
          />
          <div
            className="w-48 h-48 rounded-full bg-gradient-to-br from-primary via-secondary to-[#ec4899]/70 text-on-primary shadow-xl flex flex-col items-center justify-center text-center transition-transform duration-1000 ease-in-out"
            style={{ transform: `scale(${circleScale})` }}
          >
            <span className="font-label-sm text-label-sm tracking-widest text-primary-fixed font-bold">
              {phaseLabel}
            </span>
            <span className="font-display-hero text-4xl font-extrabold tabular-nums mt-1">
              {status === 'idle' ? activePattern.inhale : status === 'finished' ? '✓' : phaseSecondsLeft}
            </span>
            <span className="font-label-sm text-label-sm text-tertiary-fixed mt-1 tabular-nums">
              {mm}:{ss} left
            </span>
          </div>
        </div>

        {/* Duration + Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {[1, 3, 5, 10].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setDurationMin(m);
                setStatus('idle');
                setElapsedSec(0);
              }}
              className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold tabular-nums ${
                durationMin === m
                  ? 'bg-secondary text-on-secondary'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
              }`}
            >
              {m} min
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {status === 'idle' || status === 'finished' ? (
            <button
              type="button"
              onClick={() => {
                setElapsedSec(0);
                setStatus('running');
              }}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold shadow-md transition-colors flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[20px]">play_arrow</span>
              <span>{t.start}</span>
            </button>
          ) : status === 'running' ? (
            <button
              type="button"
              onClick={() => setStatus('paused')}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-semibold flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[20px]">pause</span>
              <span>{t.pause}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStatus('running')}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-semibold flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[20px]">play_arrow</span>
              <span>{t.resume}</span>
            </button>
          )}

          {status !== 'idle' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setElapsedSec(0);
                  setStatus('running');
                }}
                className="px-4 py-2.5 rounded-xl bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold shadow-sm"
              >
                {t.restart}
              </button>
              {status !== 'finished' && (
                <button
                  type="button"
                  onClick={handleFinishEarly}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
                >
                  {t.finish}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Gentle Safety Disclaimer */}
      <div className="p-3.5 rounded-xl bg-surface-container-lowest/85 text-on-surface-variant font-body-sm text-body-sm flex items-start gap-2.5">
        <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">
          info
        </span>
        <span>{t.safetyNote}</span>
      </div>
    </div>
  );
};
