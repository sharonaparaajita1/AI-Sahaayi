import React, { useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  CategoryKey,
  PageId,
  SUPPORT_MODULES,
  UNIFIED_NAV_ITEMS,
} from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { safeFetchJson } from '../utils/safeJson';

export interface TriageResult {
  category: string;
  categoryKey: CategoryKey;
  urgency: string;
  emotionalTone?: string;
  detectedLanguage: string;
  heading: string;
  clarifyingQuestion?: string;
  steps: string[];
  matchedFramework: string;
  recommendedContact?: {
    name: string;
    contact: string;
  };
}

interface HomeViewProps {
  language: Language;
  announcements: { id: string; title: string; message: string }[];
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
  onSendStepsToPlanner: (steps: string[], category: CategoryKey, source: string) => void;
  onSaveBlueprint: (title: string, category: string, content: string) => void;
  onOpenInAssistant: (prompt: string) => void;
  onOpenAuth: () => void;
}

const DEFAULT_TRIAGE: TriageResult = {
  category: 'Academic Strategy & Growth',
  categoryKey: 'academics',
  urgency: 'Normal Support',
  emotionalTone: 'Focused & Seeking Structure',
  detectedLanguage: 'en',
  heading: 'Immediate 3-Step Action Blueprint',
  clarifyingQuestion: 'Which subject or project carries your earliest deadline this week?',
  steps: [
    'Prioritise high-weightage internal assignments using a 2×2 urgency-importance matrix.',
    'Run structured 45-minute focused sprints followed by 10-minute active recall breaks.',
    'Track your daily milestones inside OpenPlanner and review weak topics every 48 hours.',
  ],
  matchedFramework: 'Matched to AI Sahaayi Student Support Framework',
  recommendedContact: {
    name: 'OpenPlanner & Academic Hub',
    contact: 'Interactive Study Timetable',
  },
};

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  announcements,
  onNavigate,
  onSendStepsToPlanner,
  onSaveBlueprint,
  onOpenInAssistant,
  onOpenAuth,
}) => {
  const { user } = useAuth();
  const t = TRANSLATIONS[language];
  const ext = getExtText(language);

  const [promptInput, setPromptInput] = useState(
    'Help me organise my semester study schedule and manage project deadlines'
  );
  const [triage, setTriage] = useState<TriageResult>(DEFAULT_TRIAGE);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [savedBlueprint, setSavedBlueprint] = useState(false);
  const [openFaq, setOpenFaq] = useState<string | null>('faq-1');
  const inputRef = useRef<HTMLInputElement>(null);

  const runTriage = async (overrideText?: string) => {
    const query = (overrideText ?? promptInput).trim();
    if (!query) {
      setErrorMsg(t.home.sandboxDesc);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    const start = performance.now();

    try {
      const { ok, data } = await safeFetchJson<TriageResult & { error?: string }>('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: query,
          language: language === 'en' ? 'auto' : language,
        }),
      });
      if (!ok) {
        throw new Error(data.error || 'Unable to analyze intent right now.');
      }
      setTriage(data);
      setLatencyMs(Math.round(performance.now() - start));
      setSavedBlueprint(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI SAHAAYI backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (text: string) => {
    setPromptInput(text);
    void runTriage(text);
  };

  const challengeIcons = [
    'visibility_off',
    'question_exchange',
    'translate',
    'hourglass_empty',
    'security',
    'lock',
  ];

  const solutions = [
    {
      icon: 'navigation',
      iconBg: 'bg-primary-fixed text-on-primary-fixed',
      title: ext.unifiedNav.safeJourney,
      desc: ext.safeJourney.subtitle,
      stat: ext.unifiedNav.groups.safety_health,
      cta: ext.unifiedNav.safeJourney,
      target: 'safe-journey' as PageId,
    },
    {
      icon: 'favorite',
      iconBg: 'bg-secondary-fixed text-on-secondary-fixed',
      title: ext.unifiedNav.womensHealth,
      desc: ext.womensHealth.subtitle,
      stat: ext.womensHealth.badge,
      cta: ext.unifiedNav.womensHealth,
      target: 'womens-health' as PageId,
    },
    {
      icon: 'diversity_1',
      iconBg: 'bg-tertiary-fixed text-on-tertiary-fixed',
      title: ext.unifiedNav.akkaDidi,
      desc: ext.akkaDidi.subtitle,
      stat: 'Tamil • Hindi • English',
      cta: ext.unifiedNav.akkaDidi,
      target: 'akka-didi' as PageId,
    },
    {
      icon: 'face_retouching_natural',
      iconBg: 'bg-primary-fixed text-on-primary-fixed',
      title: ext.unifiedNav.beautyStudio,
      desc: ext.beautyStudio.subtitle,
      stat: 'Sections A–H',
      cta: ext.unifiedNav.beautyStudio,
      target: 'beauty-studio' as PageId,
    },
    {
      icon: 'home_work',
      iconBg: 'bg-secondary-fixed text-on-secondary-fixed',
      title: ext.unifiedNav.independenceJourney,
      desc: ext.independence.subtitle,
      stat: '0/8 Checklist + 5 AI Tools',
      cta: ext.unifiedNav.independenceJourney,
      target: 'independence-journey' as PageId,
    },
    {
      icon: 'gavel',
      iconBg: 'bg-tertiary-fixed text-on-tertiary-fixed',
      title: ext.unifiedNav.herreportAi,
      desc: ext.herReport.subtitle,
      stat: 'cybercrime.gov.in Guide',
      cta: ext.unifiedNav.herreportAi,
      target: 'herreport-ai' as PageId,
    },
    {
      icon: 'savings',
      iconBg: 'bg-primary-fixed text-on-primary-fixed',
      title: ext.unifiedNav.moneySurvival,
      desc: ext.moneySurvival.subtitle,
      stat: 'Runway + What-If + AI Plan',
      cta: ext.unifiedNav.moneySurvival,
      target: 'money-survival' as PageId,
    },
    {
      icon: 'stars',
      iconBg: 'bg-secondary-fixed text-on-secondary-fixed',
      title: ext.unifiedNav.roleModelMatcher,
      desc: ext.roleModelMatcher.subtitle,
      stat: 'Real Journeys + 30-Day Plan',
      cta: ext.unifiedNav.roleModelMatcher,
      target: 'role-model-matcher' as PageId,
    },
  ];

  return (
    <div className="flex flex-col w-full">
      {/* Live Admin Announcements Bar */}
      {announcements.length > 0 && (
        <div className="w-full bg-secondary-fixed text-on-secondary-fixed px-gutter py-2.5 text-center font-body-sm text-body-sm">
          <span className="font-bold">{announcements[0].title}:</span> {announcements[0].message}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-gradient-to-b from-primary via-tertiary to-primary text-on-primary py-space-xl px-gutter">
        <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[500px] h-[500px] rounded-full bg-pink-400/15 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-space-md py-1.5 rounded-full bg-surface/10 backdrop-blur-md shadow-sm mb-space-lg text-primary-fixed">
            <span className="material-symbols-outlined text-[18px] text-secondary-fixed">
              auto_awesome
            </span>
            <span className="font-label-sm text-label-sm tracking-wide">{t.home.badge}</span>
          </div>

          <h1 className="font-display-hero text-display-hero font-extrabold max-w-4xl tracking-tight text-surface-lowest">
            {t.home.heroTitle}
          </h1>
          <p className="font-body-lg text-body-lg text-tertiary-fixed max-w-2xl mt-space-md leading-relaxed">
            {t.home.heroSubtitle}
          </p>

          {/* Trust & Capability Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-space-md">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/15 backdrop-blur-sm text-surface font-label-md text-label-md">
              <span className="material-symbols-outlined text-[16px] text-secondary-container">
                translate
              </span>
              {ext.homeExtra.highlights[0]}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/15 backdrop-blur-sm text-surface font-label-md text-label-md">
              <span className="material-symbols-outlined text-[16px] text-secondary-container">
                lock
              </span>
              {ext.homeExtra.highlights[1]}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/15 backdrop-blur-sm text-surface font-label-md text-label-md">
              <span className="material-symbols-outlined text-[16px] text-secondary-container">
                verified_user
              </span>
              {ext.homeExtra.highlights[2]}
            </span>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-space-md mt-space-lg">
            {!user ? (
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-space-lg py-3 rounded-lg bg-surface-lowest text-primary font-headline-sm text-headline-sm font-bold shadow-md hover:bg-surface-container-low transition-all flex items-center gap-2"
              >
                <span>{t.home.getStartedBtn}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('ai-assistant')}
                className="px-space-lg py-3 rounded-lg bg-surface-lowest text-primary font-headline-sm text-headline-sm font-bold shadow-md hover:bg-surface-container-low transition-all flex items-center gap-2"
              >
                <span>{t.header.launchAi}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                document.getElementById('demo-console')?.scrollIntoView({ behavior: 'smooth' });
                setTimeout(() => inputRef.current?.focus(), 350);
              }}
              className="px-space-lg py-3 rounded-lg bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 backdrop-blur-sm text-surface font-headline-sm text-headline-sm font-semibold transition-all"
            >
              {t.home.startSandboxBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                document.getElementById('all-14-suite')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-space-lg py-3 rounded-lg bg-surface-container-lowest/10 hover:bg-surface-container-lowest/20 backdrop-blur-sm text-surface font-headline-sm text-headline-sm font-semibold transition-all"
            >
              {ext.unifiedNav.allModulesBtn}
            </button>
          </div>

          {/* Interactive Live Intent & Triage Sandbox */}
          <div
            id="demo-console"
            className="w-full max-w-4xl mt-space-xl bg-surface rounded-xl shadow-xl p-space-md md:p-space-lg text-left text-on-surface"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-space-sm mb-space-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-secondary" />
                <span className="font-title-md text-title-md text-primary font-bold">
                  {t.home.sandboxTitle}
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {ext.authExtra.chatsTemporaryHint}
              </span>
            </div>

            <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-sm">
              {t.home.sandboxDesc}
            </p>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-2 mb-space-md">
              {[
                {
                  icon: 'school',
                  label: ext.unifiedNav.academicAssistance,
                  text: 'Help me organise my semester study schedule and manage project deadlines',
                },
                {
                  icon: 'trending_up',
                  label: ext.unifiedNav.careerGuidance,
                  text: 'I am a 2nd-year student wanting to enter IT. How do I pick a path and build skills?',
                },
                {
                  icon: 'lock',
                  label: ext.unifiedNav.herreportAi,
                  text: 'Someone is threatening me with fake photos online. What immediate steps should I take?',
                },
                {
                  icon: 'favorite',
                  label: 'தேர்வு மன அழுத்தம் (தமிழ்)',
                  text: 'தேர்வு பயம் மற்றும் அதிக மன அழுத்தம் - எப்படி அமைதியாக கையாள்வது?',
                },
                {
                  icon: 'translate',
                  label: 'करियर मार्गदर्शन (हिन्दी)',
                  text: 'मुझे कैंपस प्लेसमेंट और रिज्यूमे की तैयारी कैसे शुरू करनी चाहिए?',
                },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleChipClick(chip.text)}
                  className="px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary font-label-sm text-label-sm transition-colors flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[15px] text-primary">
                    {chip.icon}
                  </span>
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runTriage();
              }}
              className="relative bg-surface-container-lowest rounded-lg p-2 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-2"
            >
              <div className="hidden md:flex items-center pl-2 text-on-surface-variant">
                <span className="material-symbols-outlined">psychology</span>
              </div>
              <input
                ref={inputRef}
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder={t.ai.placeholder}
                className="flex-1 bg-transparent px-2 py-2 text-on-surface font-body-md text-body-md focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded bg-primary text-on-primary font-label-lg text-label-lg font-semibold hover:bg-primary-container disabled:opacity-60 transition-colors flex items-center justify-center gap-2 shrink-0"
              >
                <span>{loading ? t.home.analyzing : t.home.analyzeBtn}</span>
                <span className="material-symbols-outlined text-[18px]">
                  {loading ? 'hourglass_top' : 'send'}
                </span>
              </button>
            </form>

            {errorMsg && (
              <div className="mt-3 p-3 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm flex items-center justify-between gap-3">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => void runTriage()}
                  className="px-3 py-1 rounded bg-on-error-container text-on-error font-label-sm text-label-sm font-semibold"
                >
                  {t.common.retry}
                </button>
              </div>
            )}

            {/* Live Output Card */}
            <div className="mt-space-md p-space-md rounded-lg bg-surface-container-low flex flex-col gap-space-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded font-label-sm text-label-sm font-semibold bg-primary-fixed text-on-primary-fixed">
                    {triage.category}
                  </span>
                  <span className="px-2.5 py-1 rounded font-label-sm text-label-sm font-medium bg-surface-container-highest text-on-surface-variant">
                    {triage.urgency}
                  </span>
                  {triage.emotionalTone && (
                    <span className="font-label-sm text-label-sm text-secondary font-medium">
                      {triage.emotionalTone}
                    </span>
                  )}
                </div>
                {latencyMs !== null && (
                  <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                    {latencyMs}ms
                  </span>
                )}
              </div>

              <div className="p-space-sm bg-surface-container-lowest rounded-lg space-y-2.5">
                <h4 className="font-title-md text-title-md text-primary font-semibold">
                  {triage.heading}
                </h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface">
                  {triage.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5 shrink-0">
                        check_circle
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>

                {triage.clarifyingQuestion && (
                  <div className="p-2.5 rounded-lg bg-primary-fixed/30 font-body-sm text-body-sm text-on-primary-fixed">
                    {triage.clarifyingQuestion}{' '}
                    <button
                      type="button"
                      onClick={() => onOpenInAssistant(promptInput)}
                      className="underline font-bold ml-1"
                    >
                      {t.header.launchAi} →
                    </button>
                  </div>
                )}

                {triage.recommendedContact && (
                  <div className="pt-2 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-2 font-label-sm text-label-sm">
                    <span className="text-on-surface-variant">
                      <strong className="text-primary">{triage.recommendedContact.name}</strong> (
                      {triage.recommendedContact.contact})
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSaveBlueprint(
                            triage.heading,
                            triage.category,
                            triage.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')
                          );
                          setSavedBlueprint(true);
                        }}
                        className="text-secondary font-bold hover:underline"
                      >
                        {savedBlueprint ? t.ai.saved : t.ai.saveResponse}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSendStepsToPlanner(
                            triage.steps,
                            triage.categoryKey || 'academics',
                            `Triage: ${triage.category}`
                          )
                        }
                        className="text-primary font-bold hover:underline"
                      >
                        {t.ai.saveToPlanner} →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 14-Section AI Sahaayi Suite Hub */}
      <section id="all-14-suite" className="w-full py-space-xl px-gutter bg-surface-container-low">
        <div className="max-w-7xl mx-auto space-y-space-md">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <span className="font-label-lg text-label-lg font-bold text-secondary uppercase tracking-wider">
                {ext.homeExtra.solutionsLabel}
              </span>
              <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mt-1">
                {ext.homeExtra.exploreAll14}
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-3xl">
                {ext.homeExtra.exploreAll14Desc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('interactive-planner')}
              className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold shrink-0"
            >
              {ext.unifiedNav.openPlanner} →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {UNIFIED_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="p-3.5 rounded-2xl bg-surface-container-lowest hover:bg-primary hover:text-on-primary text-left shadow-sm border border-outline-variant/25 transition-all group flex flex-col justify-between gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed group-hover:bg-surface-lowest/20 group-hover:text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                </div>
                <span className="font-label-md text-label-md font-bold leading-snug">
                  {ext.unifiedNav[item.navKey]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Women Empowerment & Specialized Platform Pillars */}
      <section className="w-full py-space-xl px-gutter max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-space-lg">
          <div>
            <span className="font-label-lg text-label-lg font-bold text-primary uppercase tracking-wider">
              {ext.homeExtra.solutionsLabel}
            </span>
            <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mt-1">
              {t.home.solutionsHeading}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('student-hub')}
            className="inline-flex items-center gap-2 px-space-md py-2.5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-semibold hover:bg-primary-container transition-colors shrink-0"
          >
            <span>{ext.unifiedNav.studentHub}</span>
            <span className="material-symbols-outlined text-[18px]">launch</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-md">
          {solutions.map((sol) => (
            <div
              key={sol.title}
              className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between border border-outline-variant/25"
            >
              <div>
                <div
                  className={`w-12 h-12 rounded-xl ${sol.iconBg} flex items-center justify-center mb-space-sm`}
                >
                  <span className="material-symbols-outlined text-[28px]">{sol.icon}</span>
                </div>
                <h3 className="font-title-md text-title-md font-bold text-on-surface">
                  {sol.title}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-2 line-clamp-3">
                  {sol.desc}
                </p>
              </div>
              <div className="pt-space-md mt-space-md flex items-center justify-between gap-2">
                <span className="font-label-sm text-label-sm text-secondary font-medium truncate">
                  {sol.stat}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(sol.target)}
                  className="font-label-sm text-label-sm text-primary font-semibold hover:underline flex items-center gap-1 shrink-0"
                >
                  <span>{sol.cta}</span>
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Challenges Section */}
      <section className="w-full py-space-xl px-gutter bg-surface-container-low">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-space-lg">
            <span className="font-label-lg text-label-lg font-bold text-secondary uppercase tracking-wider">
              {ext.homeExtra.challengesLabel}
            </span>
            <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mt-1">
              {t.home.challengesHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
            {ext.homeExtra.challenges.map((item, idx) => (
              <div
                key={item.title}
                className="p-space-lg rounded-xl bg-surface-container-lowest shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest text-primary flex items-center justify-center mb-space-sm">
                    <span className="material-symbols-outlined text-[24px]">
                      {challengeIcons[idx] || 'verified'}
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm font-semibold text-primary">
                    {item.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-space-md pt-space-xs text-on-tertiary-fixed-variant font-label-sm text-label-sm flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  <span>{item.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore Support Categories (A - F) */}
      <section id="categories-section" className="w-full py-space-xl px-gutter max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-space-lg">
          <span className="font-label-lg text-label-lg font-bold text-primary uppercase tracking-wider">
            {ext.homeExtra.categoriesLabel}
          </span>
          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface mt-1">
            {t.home.categoriesHeading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {SUPPORT_MODULES.map((mod) => (
            <div
              key={mod.id}
              className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 border border-outline-variant/25"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div
                    className={`w-11 h-11 rounded-xl ${mod.accentBg} flex items-center justify-center`}
                  >
                    <span className="material-symbols-outlined text-[24px]">{mod.icon}</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-secondary font-bold">
                    {mod.code}
                  </span>
                </div>
                <h3 className="font-headline-sm text-title-md font-bold text-primary">
                  {mod.title}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {mod.problemsAddressed}
                </p>
                <ul className="space-y-1 pt-1 font-label-sm text-label-sm text-on-surface">
                  {mod.subfeatures.slice(0, 3).map((sf) => (
                    <li key={sf} className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px] text-secondary">
                        check
                      </span>
                      <span>{sf}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('modules-and-student-hub', mod.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-primary hover:text-on-primary text-primary font-label-md text-label-md font-semibold transition-colors flex items-center justify-between"
              >
                <span>{mod.title}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Trust Highlight */}
      <section className="w-full py-space-xl px-gutter bg-surface-container-low">
        <div className="max-w-7xl mx-auto">
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-md flex flex-col md:flex-row items-center gap-space-lg">
            <div className="w-20 h-20 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-md">
              <span className="material-symbols-outlined text-[42px]">verified_user</span>
            </div>
            <div className="space-y-space-xs flex-1">
              <span className="font-label-md text-label-md font-bold text-secondary uppercase tracking-wider">
                {ext.homeExtra.trustLabel}
              </span>
              <h3 className="font-headline-lg text-headline-lg font-bold text-on-surface">
                {ext.homeExtra.trustTitle}
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {ext.homeExtra.trustDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('admin-and-trust')}
              className="px-space-md py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container transition-colors font-label-lg text-label-lg font-semibold flex items-center gap-1.5 shrink-0"
            >
              <span>{ext.homeExtra.openTrustBtn}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full py-space-xl px-gutter max-w-4xl mx-auto">
        <div className="text-center mb-space-lg">
          <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface">
            {t.home.faqHeading}
          </h2>
        </div>

        <div className="space-y-space-sm">
          {ext.homeExtra.faq.map((faq) => {
            const isOpen = openFaq === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-xl bg-surface-container-low shadow-sm overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="w-full p-space-md text-left flex items-center justify-between font-title-md text-title-md font-bold text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span>{faq.question}</span>
                  <span
                    className={`material-symbols-outlined text-secondary transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  >
                    expand_more
                  </span>
                </button>
                {isOpen && (
                  <div className="p-space-md pt-0 font-body-sm text-body-sm text-on-surface-variant">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
