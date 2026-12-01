import React, { useState } from 'react';
import { getBcp47ForLang, usePreferences } from '../contexts/PreferencesContext';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, LANGUAGE_OPTIONS } from '../i18n/translations';
import { safeFetchJson } from '../utils/safeJson';
import { PermissionPromptModal } from './PermissionPromptModal';

interface VoiceAssistantViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSaveResponse: (title: string, category: string, description: string) => void;
  onSendStepsToPlanner: (
    steps: (
      | string
      | {
          title: string;
          category?: string;
          priority?: PlannerTask['priority'];
          dueDate?: string;
        }
    )[],
    category: CategoryKey,
    source: string
  ) => void;
  onNavigate: (page: PageId) => void;
}

interface VoiceTurn {
  id: string;
  userText: string;
  replyText: string;
  actionItems: string[];
  isCrisisOrSafety?: boolean;
  detectedLanguage?: string;
}

const VOICE_DOMAINS: { value: string; label: string }[] = [
  { value: 'general', label: 'General Companion' },
  { value: 'akka_didi', label: 'Ask an Akka / Didi' },
  { value: 'womens_health', label: "Women's Health" },
  { value: 'safety', label: 'Digital & Travel Safety' },
  { value: 'academics', label: 'Academic Assistance' },
  { value: 'career', label: 'Career & Placements' },
  { value: 'beauty_studio', label: 'AI Beauty Studio' },
  { value: 'independence', label: 'My Independence Journey' },
  { value: 'herreport', label: 'HERReport Cyber Help' },
];

export const VoiceAssistantView: React.FC<VoiceAssistantViewProps> = ({
  language,
  onLanguageChange,
  onSaveResponse,
  onSendStepsToPlanner,
  onNavigate,
}) => {
  const ext = getExtText(language);
  const vp = ext.voicePage;
  const {
    soundEnabled,
    voiceOutputEnabled,
    setVoiceOutputEnabled,
    micConsentExplained,
    requestMicrophoneAccess,
    speakText,
    stopSpeaking,
    isSpeaking,
  } = usePreferences();

  const [domain, setDomain] = useState('general');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [listening, setListening] = useState(false);
  const [typedInput, setTypedInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turns, setTurns] = useState<VoiceTurn[]>([]);
  const [showMicModal, setShowMicModal] = useState(false);

  const sendVoiceQuery = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const historyPayload = turns.slice(-4).flatMap((turn) => [
        { role: 'user', text: turn.userText },
        { role: 'assistant', text: turn.replyText },
      ]);
      const { ok, data } = await safeFetchJson<{
        reply?: string;
        actionItems?: string[];
        isCrisisOrSafety?: boolean;
        detectedLanguage?: string;
        error?: string;
      }>('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...historyPayload, { role: 'user', text: clean }],
          language,
          domain,
        }),
      });
      if (!ok) throw new Error(data.error || 'Voice assistant request failed.');

      const replyText = data.reply || '';
      const turn: VoiceTurn = {
        id: `vt-${Date.now()}`,
        userText: clean,
        replyText,
        actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
        isCrisisOrSafety: Boolean(data.isCrisisOrSafety),
        detectedLanguage: data.detectedLanguage,
      };
      setTurns((prev) => [turn, ...prev]);

      if (autoSpeak && soundEnabled && voiceOutputEnabled && replyText) {
        speakText(replyText, data.detectedLanguage || language);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process request.');
    } finally {
      setLoading(false);
    }
  };

  const beginListening = async () => {
    setErrorMsg(null);
    const micRes = await requestMicrophoneAccess();
    if (!micRes.ok) {
      setErrorMsg(micRes.error || 'Microphone permission denied.');
      return;
    }

    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => unknown;
          webkitSpeechRecognition?: new () => unknown;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg(vp.browserNote);
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: (ev: { error?: string }) => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = getBcp47ForLang(language);
    rec.interimResults = false;
    setListening(true);

    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript || '';
      if (spoken.trim()) {
        setTypedInput(spoken);
        void sendVoiceQuery(spoken);
      }
    };
    rec.onerror = (ev) => {
      setListening(false);
      if (ev?.error === 'not-allowed') {
        setErrorMsg('Browser denied microphone permission. Check site permissions and try again.');
      } else {
        setErrorMsg('Did not catch speech clearly. Please tap the mic again or type below.');
      }
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const quickVoicePrompts = [
    'Give me 3 calm breathing tips before an exam.',
    'Akka, I need a quick confidence boost before my presentation.',
    'Someone asked me to scan a QR code to receive money. Is it a scam?',
    'Explain how to protect my Instagram from unknown harassers.',
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-gutter py-space-lg space-y-space-lg">
      <section className="rounded-2xl bg-gradient-to-br from-primary-fixed/35 via-surface-container-lowest to-secondary-fixed/25 p-space-md md:p-space-lg shadow-sm border border-outline-variant/30 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold">
          <span className="material-symbols-outlined text-[16px]">mic</span>
          <span>{vp.badge}</span>
        </div>
        <h1 className="font-headline-md text-headline-sm md:text-headline-md font-bold text-primary">
          {vp.title}
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">{vp.subtitle}</p>
        <p className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-lowest p-3 rounded-xl border border-outline-variant/30">
          {vp.browserNote}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <label className="space-y-1">
            <span className="font-label-sm text-label-sm font-bold text-primary">Language</span>
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="w-full rounded-xl bg-surface-container-lowest px-3 py-2.5 font-label-md text-label-md text-primary border border-outline-variant/40"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.englishName})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-label-sm text-label-sm font-bold text-primary">Companion Focus</span>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full rounded-xl bg-surface-container-lowest px-3 py-2.5 font-label-md text-label-md text-primary border border-outline-variant/40"
            >
              {VOICE_DOMAINS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 font-label-sm text-label-sm font-semibold text-primary cursor-pointer bg-surface-container-lowest px-3 py-2.5 rounded-xl border border-outline-variant/40">
              <input
                type="checkbox"
                checked={autoSpeak && soundEnabled && voiceOutputEnabled}
                onChange={(e) => {
                  setAutoSpeak(e.target.checked);
                  if (e.target.checked && !voiceOutputEnabled) setVoiceOutputEnabled(true);
                }}
              />
              <span>{vp.speakReplyAuto}</span>
            </label>
          </div>
        </div>
      </section>

      {/* Big Hands-Free Control Center */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/30 flex flex-col items-center text-center space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              if (!micConsentExplained) setShowMicModal(true);
              else void beginListening();
            }}
            className={`w-28 h-28 rounded-full flex flex-col items-center justify-center gap-1 shadow-xl transition-all ${
              listening
                ? 'bg-error text-on-error animate-pulse scale-105'
                : 'bg-primary text-on-primary hover:bg-primary-container'
            }`}
          >
            <span className="material-symbols-outlined text-[40px]">
              {listening ? 'graphic_eq' : 'mic'}
            </span>
            <span className="font-label-sm text-label-sm font-bold">
              {listening ? vp.listeningNow : vp.tapToSpeak}
            </span>
          </button>

          {isSpeaking && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="px-5 py-3 rounded-xl bg-error text-on-error font-label-md text-label-md font-bold flex items-center gap-2 shadow-md"
            >
              <span className="material-symbols-outlined text-[20px]">stop_circle</span>
              <span>Stop Speaking</span>
            </button>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendVoiceQuery(typedInput);
          }}
          className="w-full max-w-2xl flex flex-wrap gap-2"
        >
          <input
            type="text"
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            placeholder="Spoken transcript appears here — or type directly if mic is unavailable..."
            className="flex-1 min-w-[220px] rounded-xl bg-surface-container-low px-4 py-3 font-body-md text-body-md text-on-surface"
          />
          <button
            type="submit"
            disabled={loading || !typedInput.trim()}
            className="px-5 py-3 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold disabled:opacity-50"
          >
            {loading ? 'Thinking...' : 'Ask AI'}
          </button>
        </form>

        <div className="flex flex-wrap justify-center gap-2">
          {quickVoicePrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              onClick={() => {
                setTypedInput(qp);
                void sendVoiceQuery(qp);
              }}
              className="px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-primary-fixed text-primary font-label-sm text-label-sm font-medium transition-colors"
            >
              “{qp}”
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="w-full max-w-2xl p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm text-left">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Voice Responses */}
      <section className="space-y-4">
        {turns.map((turn) => (
          <article
            key={turn.id}
            className="rounded-2xl bg-surface-container-lowest p-5 shadow-sm border border-outline-variant/25 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-title-sm text-title-sm font-bold text-primary">
                You: “{turn.userText}”
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakText(turn.replyText, turn.detectedLanguage || language)}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[15px]">volume_up</span>
                  <span>Speak Again</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSaveResponse(`Voice Note: ${turn.userText.slice(0, 60)}`, 'Voice Assistant', turn.replyText)
                  }
                  className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                >
                  Save to Vault
                </button>
              </div>
            </div>

            {turn.isCrisisOrSafety && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
                <strong>24×7 Helplines:</strong>{' '}
                <a href="tel:112" className="underline font-bold">112</a> ·{' '}
                <a href="tel:181" className="underline font-bold">181</a> ·{' '}
                <a href="tel:1930" className="underline font-bold">1930</a> ·{' '}
                <a href="tel:14416" className="underline font-bold">14416</a>
              </div>
            )}

            <p className="font-body-md text-body-md text-on-surface whitespace-pre-wrap leading-relaxed">
              {turn.replyText}
            </p>

            {turn.actionItems.length > 0 && (
              <div className="p-3.5 rounded-xl bg-surface-container-low space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label-sm text-label-sm font-bold text-primary">
                    Next Steps
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onSendStepsToPlanner(turn.actionItems, 'wellbeing', 'Voice Assistant')
                    }
                    className="px-3 py-1 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                  >
                    Send to OpenPlanner
                  </button>
                </div>
                <ul className="space-y-1 font-body-sm text-body-sm text-on-surface-variant">
                  {turn.actionItems.map((a, i) => (
                    <li key={i}>• {a}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}

        {turns.length === 0 && (
          <div className="text-center py-6">
            <button
              type="button"
              onClick={() => onNavigate('settings-language')}
              className="font-label-md text-label-md font-semibold text-primary hover:underline"
            >
              Adjust speech rate or microphone permissions in Settings →
            </button>
          </div>
        )}
      </section>

      <PermissionPromptModal
        open={showMicModal}
        kind="microphone"
        language={language}
        onCancel={() => setShowMicModal(false)}
        onConfirm={() => {
          setShowMicModal(false);
          void beginListening();
        }}
      />
    </div>
  );
};
