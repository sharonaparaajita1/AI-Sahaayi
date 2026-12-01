import React, { useEffect, useRef, useState } from 'react';
import { getBcp47ForLang, usePreferences } from '../contexts/PreferencesContext';
import { AiModelId, CategoryKey } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { safeFetchJson } from '../utils/safeJson';
import { PermissionPromptModal } from './PermissionPromptModal';

export interface DomainChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  category?: string;
  categoryKey?: string;
  urgency?: string;
  detectedLanguage?: string;
  isCrisisOrSafety?: boolean;
  clarifyingQuestions?: string[];
  actionItems?: string[];
  followUpPrompts?: string[];
  suggestedContacts?: {
    name: string;
    numberOrUrl: string;
    description: string;
  }[];
  plannerTasksSuggestion?: {
    title: string;
    category: string;
    priority: 'Urgent & Important' | 'Important & Scheduled' | 'Quick Win' | 'Routine';
    dueDate?: string;
  }[];
}

interface DomainAiChatProps {
  domain: string;
  title: string;
  subtitle?: string;
  language: Language;
  model?: AiModelId;
  starterPrompts: string[];
  initialAutoPrompt?: string | null;
  contextHint?: string;
  onSaveResponse?: (title: string, category: string, content: string) => void;
  onSendStepsToPlanner?: (
    steps: {
      title: string;
      category?: string;
      priority?: 'Urgent & Important' | 'Important & Scheduled' | 'Quick Win' | 'Routine';
      dueDate?: string;
    }[],
    fallbackCategory: CategoryKey,
    source: string
  ) => void;
  fallbackCategory?: CategoryKey;
  compact?: boolean;
}

export const DomainAiChat: React.FC<DomainAiChatProps> = ({
  domain,
  title,
  subtitle,
  language,
  model = 'gemini-4-hydrogen',
  starterPrompts,
  initialAutoPrompt,
  contextHint,
  onSaveResponse,
  onSendStepsToPlanner,
  fallbackCategory = 'academics',
  compact = false,
}) => {
  const t = TRANSLATIONS[language].ai;
  const ext = getExtText(language);
  const {
    soundEnabled,
    voiceOutputEnabled,
    micConsentExplained,
    requestMicrophoneAccess,
    speakText,
    stopSpeaking,
  } = usePreferences();

  const [messages, setMessages] = useState<DomainChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showMicModal, setShowMicModal] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const autoFiredRef = useRef<string | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const sendMessage = async (textOverride?: string, historyOverride?: DomainChatMsg[]) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const baseHistory = historyOverride ?? messages;
    const userMsg: DomainChatMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };
    const nextHistory = [...baseHistory, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const { ok, data } = await safeFetchJson<
        Partial<DomainChatMsg> & { reply?: string; error?: string }
      >('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          language,
          domain,
          model,
          contextHint,
        }),
      });
      if (!ok) {
        throw new Error(data.error || 'Unable to get AI response.');
      }
      const aiMsg: DomainChatMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply || '',
        category: data.category,
        categoryKey: data.categoryKey,
        urgency: data.urgency,
        detectedLanguage: data.detectedLanguage,
        isCrisisOrSafety: Boolean(data.isCrisisOrSafety),
        clarifyingQuestions: Array.isArray(data.clarifyingQuestions) ? data.clarifyingQuestions : [],
        actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
        followUpPrompts: Array.isArray(data.followUpPrompts) ? data.followUpPrompts : [],
        suggestedContacts: Array.isArray(data.suggestedContacts) ? data.suggestedContacts : [],
        plannerTasksSuggestion: Array.isArray(data.plannerTasksSuggestion)
          ? data.plannerTasksSuggestion
          : [],
      };
      setMessages([...nextHistory, aiMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialAutoPrompt && autoFiredRef.current !== `${domain}:${initialAutoPrompt}`) {
      autoFiredRef.current = `${domain}:${initialAutoPrompt}`;
      setMessages([]);
      void sendMessage(initialAutoPrompt, []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAutoPrompt, domain]);

  const handleRegenerate = () => {
    if (loading || messages.length === 0) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const realIdx = messages.length - 1 - lastUserIdx;
    const userText = messages[realIdx].text;
    const prior = messages.slice(0, realIdx);
    void sendMessage(userText, prior);
  };

  const startVoiceRecognition = async () => {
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
      setErrorMsg(ext.voicePage.browserNote);
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = getBcp47ForLang(language);
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const toggleSpeak = (m: DomainChatMsg) => {
    if (speakingId === m.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!soundEnabled || !voiceOutputEnabled) {
      setErrorMsg('Sound or AI voice playback is muted. Enable it from the header Sound icon or Settings.');
      return;
    }
    const started = speakText(m.text, m.detectedLanguage || language, () => setSpeakingId(null));
    if (!started) {
      setErrorMsg('Voice synthesis is unavailable in this browser.');
    } else {
      setSpeakingId(m.id);
    }
  };

  return (
    <div
      className={`rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 flex flex-col ${
        compact ? 'h-[560px]' : 'min-h-[540px] max-h-[680px]'
      }`}
    >
      <div className="p-4 border-b border-outline-variant/30 flex flex-wrap items-center justify-between gap-2 bg-surface-container-low/60 rounded-t-2xl">
        <div>
          <h3 className="font-title-md text-title-md font-bold text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[19px]">auto_awesome</span>
            <span>{title}</span>
          </h3>
          {subtitle && (
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{subtitle}</p>
          )}
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            className="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold"
          >
            {t.clearChat}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-3 py-4">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {t.temporaryNotice}
            </p>
            <div className="space-y-2">
              {starterPrompts.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => void sendMessage(sp)}
                  className="w-full text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container font-body-sm text-body-sm text-primary font-medium transition-colors"
                >
                  “{sp}”
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary text-on-primary px-4 py-2.5 font-body-sm text-body-sm">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="w-full rounded-2xl rounded-bl-sm bg-surface-container-low p-4 space-y-3">
                {m.isCrisisOrSafety && (
                  <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] shrink-0">emergency</span>
                    <div>
                      <strong>24×7 Helplines:</strong>{' '}
                      <a href="tel:112" className="underline font-bold">
                        112
                      </a>{' '}
                      ·{' '}
                      <a href="tel:181" className="underline font-bold">
                        181
                      </a>{' '}
                      ·{' '}
                      <a href="tel:1930" className="underline font-bold">
                        1930
                      </a>{' '}
                      ·{' '}
                      <a href="tel:14416" className="underline font-bold">
                        14416
                      </a>
                    </div>
                  </div>
                )}

                <div className="font-body-sm text-body-sm text-on-surface whitespace-pre-wrap leading-relaxed">
                  {m.text}
                </div>

                {m.clarifyingQuestions && m.clarifyingQuestions.length > 0 && (
                  <div className="p-3 rounded-xl bg-primary-fixed/35 space-y-1">
                    {m.clarifyingQuestions.map((q, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setInput(q)}
                        className="block text-left font-body-sm text-body-sm text-on-primary-fixed hover:underline"
                      >
                        • {q}
                      </button>
                    ))}
                  </div>
                )}

                {m.actionItems && m.actionItems.length > 0 && (
                  <div className="p-3 rounded-xl bg-surface-container-lowest space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-label-sm text-label-sm font-bold text-primary">
                        Action Steps
                      </span>
                      {onSendStepsToPlanner && (
                        <button
                          type="button"
                          onClick={() => {
                            const itemsToSend =
                              m.plannerTasksSuggestion && m.plannerTasksSuggestion.length > 0
                                ? m.plannerTasksSuggestion
                                : (m.actionItems || []).map((a) => ({ title: a }));
                            onSendStepsToPlanner(itemsToSend, fallbackCategory, title);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                        >
                          {t.saveToPlanner}
                        </button>
                      )}
                    </div>
                    <ul className="space-y-1 font-body-sm text-body-sm">
                      {m.actionItems.map((step, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="material-symbols-outlined text-[15px] text-secondary mt-0.5">
                            check_circle
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {m.followUpPrompts && m.followUpPrompts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.followUpPrompts.map((fp, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => void sendMessage(fp)}
                        className="px-2.5 py-1 rounded-full bg-surface-container-lowest hover:bg-secondary-fixed text-primary font-label-sm text-label-sm font-medium transition-colors"
                      >
                        {fp}
                      </button>
                    ))}
                  </div>
                )}

                {/* Action Bar: Copy, Listen TTS, Save, Regenerate */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-outline-variant/25">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.text);
                      setCopiedId(m.id);
                      setTimeout(() => setCopiedId(null), 1800);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold"
                  >
                    {copiedId === m.id ? t.copied : t.copy}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSpeak(m)}
                    className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {speakingId === m.id ? 'stop_circle' : 'volume_up'}
                    </span>
                    <span>{speakingId === m.id ? t.stopSpeaking : t.listenAloud}</span>
                  </button>

                  {onSaveResponse && (
                    <button
                      type="button"
                      onClick={() => {
                        onSaveResponse(
                          `${title} — ${m.category || 'Guidance'}`,
                          m.category || title,
                          m.text
                        );
                        setSavedIds((prev) => ({ ...prev, [m.id]: true }));
                      }}
                      className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                    >
                      {savedIds[m.id] ? t.saved : t.saveResponse}
                    </button>
                  )}

                  {idx === messages.length - 1 && (
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold"
                    >
                      {t.regenerate}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm">
            <span className="material-symbols-outlined animate-spin text-primary text-[18px]">
              progress_activity
            </span>
            <span>{TRANSLATIONS[language].common.loading}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
            {errorMsg}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage();
        }}
        className="p-3 border-t border-outline-variant/30 flex items-center gap-2 bg-surface-container-low/40 rounded-b-2xl"
      >
        <button
          type="button"
          onClick={() => {
            if (!micConsentExplained) setShowMicModal(true);
            else void startVoiceRecognition();
          }}
          title={t.voiceInput}
          aria-label={t.voiceInput}
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            listening
              ? 'bg-error text-on-error'
              : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[19px]">mic</span>
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? t.listening : t.placeholder}
          className="flex-1 bg-surface-container-lowest rounded-xl px-3.5 py-2 text-on-surface font-body-sm text-body-sm focus:outline-2 focus:outline-primary"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container disabled:opacity-50"
        >
          {t.send}
        </button>
      </form>

      <PermissionPromptModal
        open={showMicModal}
        kind="microphone"
        language={language}
        onCancel={() => setShowMicModal(false)}
        onConfirm={() => {
          setShowMicModal(false);
          void startVoiceRecognition();
        }}
      />
    </div>
  );
};
