import React, { useEffect, useRef, useState } from 'react';
import { getBcp47ForLang, usePreferences } from '../contexts/PreferencesContext';
import { AiModelId, CategoryKey, PageId } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { LANGUAGE_OPTIONS, Language, TRANSLATIONS } from '../i18n/translations';
import { parseApiResponse, safeFetchJson, safeParseSsePayload } from '../utils/safeJson';
import { PermissionPromptModal } from './PermissionPromptModal';

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  category?: string;
  categoryKey?: CategoryKey;
  urgency?: string;
  emotionalTone?: string;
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
  modelUsed?: string;
}

interface AiAssistantViewProps {
  language: Language;
  messages: AssistantChatMessage[];
  onMessagesChange: React.Dispatch<React.SetStateAction<AssistantChatMessage[]>>;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onSendStepsToPlanner: (
    steps: (
      | string
      | {
          title: string;
          category?: string;
          priority?: 'Urgent & Important' | 'Important & Scheduled' | 'Quick Win' | 'Routine';
          dueDate?: string;
        }
    )[],
    category: CategoryKey,
    source: string
  ) => void;
  onSaveResponse: (title: string, category: string, description: string) => void;
  onSubmitReport: (
    reportType: 'ai_response' | 'resource' | 'general',
    targetTitle: string,
    details: string
  ) => Promise<void>;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

const QUICK_STARTERS = [
  'I need a 10-day study timetable for 4 semester exams.',
  'How do I improve my resume for software & analyst internships?',
  'Someone is harassing and threatening me on Instagram. Help me stay safe.',
  'தேர்வு பயம் மற்றும் மன அழுத்தத்தை குறைக்க வழிகாட்டுங்கள்.',
  'मुझे करियर और प्लेसमेंट की तैयारी कैसे शुरू करनी चाहिए?',
];

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  language,
  messages,
  onMessagesChange,
  pendingPrompt,
  onConsumePendingPrompt,
  onSendStepsToPlanner,
  onSaveResponse,
  onSubmitReport,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language];
  const ext = getExtText(language);
  const {
    soundEnabled,
    voiceOutputEnabled,
    micConsentExplained,
    requestMicrophoneAccess,
    speakText,
    stopSpeaking,
  } = usePreferences();

  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState<AiModelId>('gemini-4-hydrogen');
  const [responseMode, setResponseMode] = useState<'structured' | 'stream'>('structured');
  const [aiLang, setAiLang] = useState<'auto' | Language>(language);
  const [domain, setDomain] = useState<string>('general');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showMicExplainModal, setShowMicExplainModal] = useState(false);

  const [reportTargetMsg, setReportTargetMsg] = useState<AssistantChatMessage | null>(null);
  const [reportDetails, setReportDetails] = useState('');
  const [reportSending, setReportSending] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAiLang(language);
  }, [language]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const domainOptions = [
    { id: 'general', label: ext.unifiedNav.aiAssistant, icon: 'auto_awesome' },
    { id: 'academics', label: ext.unifiedNav.academicAssistance, icon: 'school' },
    { id: 'career', label: ext.unifiedNav.careerGuidance, icon: 'rocket_launch' },
    { id: 'wellbeing', label: ext.unifiedNav.moodWellbeing, icon: 'mindfulness' },
    { id: 'safety', label: ext.unifiedNav.womensSafety, icon: 'shield' },
    { id: 'akka_didi', label: ext.unifiedNav.akkaDidi, icon: 'diversity_1' },
    { id: 'womens_health', label: ext.unifiedNav.womensHealth, icon: 'favorite' },
    { id: 'beauty_studio', label: ext.unifiedNav.beautyStudio, icon: 'face_retouching_natural' },
    { id: 'independence', label: ext.unifiedNav.independenceJourney, icon: 'home_work' },
    { id: 'herreport', label: ext.unifiedNav.herreportAi, icon: 'gavel' },
  ];

  const sendStructuredChat = async (history: AssistantChatMessage[]) => {
    const { ok, data } = await safeFetchJson<
      Partial<AssistantChatMessage> & { reply?: string; error?: string; modelUsed?: AiModelId }
    >('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: history.map((m) => ({ role: m.role, text: m.text })),
        language: aiLang,
        domain,
        model: selectedModel,
      }),
    });
    if (!ok) {
      throw new Error(data.error || 'Unable to get AI response.');
    }
    const aiMsg: AssistantChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      text: data.reply || '',
      category: data.category,
      categoryKey: (data.categoryKey as CategoryKey) || 'academics',
      urgency: data.urgency,
      emotionalTone: data.emotionalTone,
      detectedLanguage: data.detectedLanguage,
      isCrisisOrSafety: Boolean(data.isCrisisOrSafety),
      clarifyingQuestions: Array.isArray(data.clarifyingQuestions) ? data.clarifyingQuestions : [],
      actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
      followUpPrompts: Array.isArray(data.followUpPrompts) ? data.followUpPrompts : [],
      suggestedContacts: Array.isArray(data.suggestedContacts) ? data.suggestedContacts : [],
      plannerTasksSuggestion: Array.isArray(data.plannerTasksSuggestion)
        ? data.plannerTasksSuggestion
        : [],
      modelUsed: data.modelUsed || selectedModel,
    };
    onMessagesChange([...history, aiMsg]);
  };

  const sendStreamingChat = async (history: AssistantChatMessage[]) => {
    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: history.map((m) => ({ role: m.role, text: m.text })),
        language: aiLang,
        domain,
        model: selectedModel,
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !res.body || contentType.includes('text/html')) {
      const fallback = await parseApiResponse<{ error?: string }>(res).catch((err) => ({
        error: err instanceof Error ? err.message : 'Streaming connection failed.',
      }));
      throw new Error(fallback.error || 'Streaming connection failed.');
    }

    const aiMsgId = `a-${Date.now()}`;
    const initialAiMsg: AssistantChatMessage = {
      id: aiMsgId,
      role: 'assistant',
      text: '',
      category: domainOptions.find((d) => d.id === domain)?.label || 'AI Guidance',
      categoryKey: 'academics',
      modelUsed: selectedModel,
    };
    onMessagesChange([...history, initialAiMsg]);

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';

    const processEvent = (rawEvent: string) => {
      const dataLines = rawEvent
        .split(/\r?\n/)
        .filter((line) => line.startsWith('data: '))
        .map((line) => line.slice(6));
      for (const line of dataLines) {
        const payload = safeParseSsePayload<{ error?: string; chunk?: string }>(line);
        if (!payload) continue;
        if (payload.error) throw new Error(payload.error);
        if (payload.chunk) {
          accumulated += payload.chunk;
          onMessagesChange((prev) =>
            prev.map((m) => (m.id === aiMsgId ? { ...m, text: accumulated } : m))
          );
        }
      }
    };

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          if (buffer.trim()) processEvent(buffer);
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || '';
        for (const evt of events) processEvent(evt);
      }
    } catch (err) {
      if (!accumulated) {
        onMessagesChange((prev) => prev.filter((m) => m.id !== aiMsgId));
      }
      throw err;
    }
  };

  const handleSend = async (textOverride?: string, historyOverride?: AssistantChatMessage[]) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const baseHistory = historyOverride ?? messages;
    const userMsg: AssistantChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };
    const nextHistory = [...baseHistory, userMsg];
    onMessagesChange(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      if (responseMode === 'stream') {
        await sendStreamingChat(nextHistory);
      } else {
        await sendStructuredChat(nextHistory);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI Sahaayi backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt) {
      const toRun = pendingPrompt;
      onConsumePendingPrompt();
      void handleSend(toRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleRegenerate = () => {
    if (loading || messages.length === 0) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === 'user');
    if (lastUserIdx === -1) return;
    const realIdx = messages.length - 1 - lastUserIdx;
    const promptText = messages[realIdx].text;
    const prior = messages.slice(0, realIdx);
    void handleSend(promptText, prior);
  };

  const startVoiceRecognition = async () => {
    const micCheck = await requestMicrophoneAccess();
    if (!micCheck.ok) {
      setErrorMsg(micCheck.error || 'Microphone permission is required for voice input.');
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
    rec.lang = getBcp47ForLang(aiLang, language);
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const handleVoiceButtonClick = () => {
    if (!micConsentExplained) {
      setShowMicExplainModal(true);
      return;
    }
    void startVoiceRecognition();
  };

  const toggleSpeak = (msg: AssistantChatMessage) => {
    if (speakingId === msg.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!soundEnabled || !voiceOutputEnabled) {
      setErrorMsg('Sound or AI voice playback is muted. Enable it from the top Sound icon or Settings & Language.');
      return;
    }
    const ok = speakText(msg.text, msg.detectedLanguage || language, () => setSpeakingId(null));
    if (!ok) {
      setErrorMsg('Text-to-speech playback is not supported in this browser.');
    } else {
      setSpeakingId(msg.id);
    }
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTargetMsg || !reportDetails.trim()) return;
    setReportSending(true);
    try {
      await onSubmitReport(
        'ai_response',
        `AI Response (${reportTargetMsg.category || domain})`,
        `${reportDetails.trim()}\n\nSnippet: ${reportTargetMsg.text.slice(0, 220)}`
      );
      setReportTargetMsg(null);
      setReportDetails('');
    } finally {
      setReportSending(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-md">
      {/* Assistant Header + Controls */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[16px]">lock</span>
            <span>{t.ai.temporaryNotice}</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {t.ai.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">{t.ai.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t.ai.modelLabel}
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value as AiModelId)}
            className="px-3 py-2 rounded-xl bg-surface-lowest text-primary font-label-sm text-label-sm font-semibold cursor-pointer"
          >
            <option value="gemini-4-hydrogen">Gemini 4 Hydrogen (Smart)</option>
            <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Fast)</option>
          </select>

          <select
            aria-label="Response Mode"
            value={responseMode}
            onChange={(e) => setResponseMode(e.target.value as 'structured' | 'stream')}
            className="px-3 py-2 rounded-xl bg-surface-lowest text-primary font-label-sm text-label-sm font-semibold cursor-pointer"
          >
            <option value="structured">Structured Plan + Follow-ups</option>
            <option value="stream">Live Streaming Reply</option>
          </select>

          <select
            aria-label="AI Language Preference"
            value={aiLang}
            onChange={(e) => setAiLang(e.target.value as 'auto' | Language)}
            className="px-3 py-2 rounded-xl bg-surface-lowest text-primary font-label-sm text-label-sm font-semibold cursor-pointer"
          >
            <option value="auto">Auto-Detect Language</option>
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeName}
              </option>
            ))}
          </select>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => onMessagesChange([])}
              className="px-3 py-2 rounded-xl bg-surface-lowest/15 hover:bg-surface-lowest/25 text-surface font-label-sm text-label-sm font-semibold"
            >
              {t.ai.clearChat}
            </button>
          )}
        </div>
      </div>

      {/* Domain Focus Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {domainOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setDomain(opt.id)}
            className={`px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-semibold flex items-center gap-1.5 transition-colors ${
              domain === opt.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{opt.icon}</span>
            <span>{opt.label}</span>
          </button>
        ))}
      </div>

      {/* Main Chat Container */}
      <div className="rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 flex flex-col min-h-[560px]">
        <div className="flex-1 p-space-md md:p-space-lg space-y-5 overflow-y-auto max-h-[640px]">
          {messages.length === 0 && (
            <div className="py-6 max-w-3xl mx-auto space-y-5 text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
                <span className="material-symbols-outlined text-[30px]">auto_awesome</span>
              </div>
              <div>
                <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                  {t.ai.title}
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  {t.ai.subtitle}
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-left">
                {QUICK_STARTERS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => void handleSend(sp)}
                    className="p-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container font-body-sm text-body-sm text-primary font-medium transition-colors"
                  >
                    “{sp}”
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, idx) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-primary text-on-primary px-4 py-3 font-body-md text-body-md shadow-sm">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="w-full max-w-4xl rounded-2xl rounded-bl-sm bg-surface-container-low p-space-md space-y-3 border border-outline-variant/25">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {msg.category && (
                        <span className="px-2.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
                          {msg.category}
                        </span>
                      )}
                      {msg.urgency && (
                        <span className="px-2.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm font-semibold">
                          {msg.urgency}
                        </span>
                      )}
                      {msg.emotionalTone && (
                        <span className="font-label-sm text-label-sm text-secondary font-medium">
                          {msg.emotionalTone}
                        </span>
                      )}
                    </div>
                    {msg.modelUsed && (
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {msg.modelUsed}
                      </span>
                    )}
                  </div>

                  {msg.isCrisisOrSafety && (
                    <div className="p-3.5 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-[20px] shrink-0">
                          emergency
                        </span>
                        <div>
                          <strong>24×7 Human Support:</strong>{' '}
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
                      <button
                        type="button"
                        onClick={() => onNavigate('verified-resources')}
                        className="px-3 py-1.5 rounded-lg bg-on-error-container text-on-error font-label-sm text-label-sm font-bold shrink-0"
                      >
                        {ext.unifiedNav.verifiedDirectory} →
                      </button>
                    </div>
                  )}

                  <div className="font-body-md text-body-md text-on-surface whitespace-pre-wrap leading-relaxed">
                    {msg.text || (loading ? t.common.loading : '')}
                  </div>

                  {msg.clarifyingQuestions && msg.clarifyingQuestions.length > 0 && (
                    <div className="p-3 rounded-xl bg-primary-fixed/35 space-y-1.5">
                      {msg.clarifyingQuestions.map((q, i) => (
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

                  {msg.actionItems && msg.actionItems.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-surface-container-lowest space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-label-sm text-label-sm font-bold text-primary">
                          Action Steps
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const tasksToSend =
                              msg.plannerTasksSuggestion && msg.plannerTasksSuggestion.length > 0
                                ? msg.plannerTasksSuggestion
                                : msg.actionItems || [];
                            onSendStepsToPlanner(
                              tasksToSend,
                              msg.categoryKey || 'academics',
                              `AI Assistant: ${msg.category || 'Guidance'}`
                            );
                          }}
                          className="px-3 py-1 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary-container"
                        >
                          {t.ai.saveToPlanner}
                        </button>
                      </div>
                      <ul className="space-y-1.5 font-body-sm text-body-sm">
                        {msg.actionItems.map((step, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5 shrink-0">
                              check_circle
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {msg.suggestedContacts && msg.suggestedContacts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {msg.suggestedContacts.map((c, i) => {
                        const isTel = /^[0-9+\-\s]{3,16}$/.test(c.numberOrUrl.trim());
                        return (
                          <div
                            key={i}
                            className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="font-label-md text-label-md font-bold text-primary truncate">
                                {c.name}
                              </div>
                              <div className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                                {c.description}
                              </div>
                            </div>
                            {isTel ? (
                              <a
                                href={`tel:${c.numberOrUrl.replace(/[^0-9+]/g, '')}`}
                                className="px-2.5 py-1 rounded-lg bg-secondary text-on-secondary font-label-sm text-label-sm font-bold shrink-0"
                              >
                                {t.common.callNow}: {c.numberOrUrl}
                              </a>
                            ) : (
                              <span className="px-2.5 py-1 rounded-lg bg-surface-container text-primary font-label-sm text-label-sm font-semibold shrink-0">
                                {c.numberOrUrl}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {msg.followUpPrompts && msg.followUpPrompts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.followUpPrompts.map((fp, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => void handleSend(fp)}
                          className="px-3 py-1 rounded-full bg-surface-container-lowest hover:bg-secondary-fixed text-primary font-label-sm text-label-sm font-medium transition-colors"
                        >
                          {fp}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Message Controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline-variant/25">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(msg.text);
                        setCopiedId(msg.id);
                        setTimeout(() => setCopiedId(null), 1800);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]">content_copy</span>
                      <span>{copiedId === msg.id ? t.ai.copied : t.ai.copy}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSpeak(msg)}
                      className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {speakingId === msg.id ? 'stop_circle' : 'volume_up'}
                      </span>
                      <span>{speakingId === msg.id ? t.ai.stopSpeaking : t.ai.listenAloud}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSaveResponse(
                          `AI Guidance: ${msg.category || domain}`,
                          msg.category || 'AI Assistant',
                          msg.text
                        );
                        setSavedIds((prev) => ({ ...prev, [msg.id]: true }));
                      }}
                      className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {savedIds[msg.id] ? 'bookmark_added' : 'bookmark_add'}
                      </span>
                      <span>{savedIds[msg.id] ? t.ai.saved : t.ai.saveResponse}</span>
                    </button>

                    {idx === messages.length - 1 && (
                      <button
                        type="button"
                        onClick={handleRegenerate}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[15px]">refresh</span>
                        <span>{t.ai.regenerate}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setReportTargetMsg(msg);
                        setReportDetails('');
                      }}
                      className="ml-auto px-2.5 py-1 rounded-lg text-on-surface-variant hover:text-error font-label-sm text-label-sm font-medium flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[15px]">flag</span>
                      <span>{t.ai.reportIssue}</span>
                    </button>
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
              <span>{t.common.loading}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={handleRegenerate}
                className="px-3 py-1 rounded-lg bg-on-error-container text-on-error font-label-sm text-label-sm font-semibold"
              >
                {t.common.retry}
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="p-space-md border-t border-outline-variant/30 bg-surface-container-low/50 rounded-b-2xl flex items-center gap-2"
        >
          <button
            type="button"
            onClick={handleVoiceButtonClick}
            title={t.ai.voiceInput}
            aria-label={t.ai.voiceInput}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              listening
                ? 'bg-error text-on-error'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">mic</span>
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? t.ai.listening : t.ai.placeholder}
            className="flex-1 bg-surface-container-lowest rounded-xl px-4 py-2.5 text-on-surface font-body-md text-body-md focus:outline-2 focus:outline-primary"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-semibold hover:bg-primary-container disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>{t.ai.send}</span>
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>
        </form>
      </div>

      {/* Explicit Mic Permission Explanation Modal */}
      <PermissionPromptModal
        open={showMicExplainModal}
        kind="microphone"
        language={language}
        onCancel={() => setShowMicExplainModal(false)}
        onConfirm={() => {
          setShowMicExplainModal(false);
          void startVoiceRecognition();
        }}
      />

      {/* Report AI Issue Modal */}
      {reportTargetMsg && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReportTargetMsg(null)}
        >
          <form
            onSubmit={handleSubmitReport}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl p-space-lg space-y-4 border border-outline-variant/40"
          >
            <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
              {t.ai.reportIssue}
            </h3>
            <textarea
              required
              rows={4}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Describe what was inaccurate, unhelpful, or inappropriate..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-2 focus:outline-primary"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTargetMsg(null)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={reportSending || !reportDetails.trim()}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold disabled:opacity-50"
              >
                {reportSending ? t.common.loading : t.ai.reportIssue}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
