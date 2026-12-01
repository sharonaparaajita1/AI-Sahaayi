import React, { useState } from 'react';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { safeFetchJson } from '../utils/safeJson';

interface RoleModelProfile {
  name: string;
  field: string;
  backgroundSummary: string;
  startingPoint: string;
  turningPoint: string;
  progressionSteps: string[];
  keyLesson: string;
  verificationNote: string;
}

interface RoleModelMatchResponse {
  encouragementMessage: string;
  sharedStrengths: string[];
  matchedRoleModels: RoleModelProfile[];
  thirtyDayActionPlan: string[];
  plannerTasksSuggestion: {
    title: string;
    category: string;
    priority: PlannerTask['priority'];
  }[];
  modelUsed?: string;
}

interface RoleModelMatcherViewProps {
  language: Language;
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
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

const HOMETOWN_OPTIONS = [
  'Small Town / Village',
  'Tier-2 / Tier-3 City',
  'Hostel / Studying Away From Home',
  'Metro City (Modest Income Family)',
];

const EDUCATION_OPTIONS = [
  'First-Generation College Graduate',
  'Vernacular / Regional-Medium Schooling',
  'Working Part-Time While Studying',
  'Returning After a Career or Family Break',
  'Diploma / Non-Traditional Entry Path',
];

const FIELD_OPTIONS = [
  'Software & Technology',
  'Science, Engineering & Space',
  'Entrepreneurship & Small Business',
  'Healthcare & Medicine',
  'Civil Services & Social Leadership',
  'Finance, Banking & Economics',
];

const STAGE_OPTIONS = [
  'High School / Entrance Prep',
  'College Student',
  'Fresher / First Job Seeker',
  'Early Career Switch',
  'Career Restart / Returnee',
];

export const RoleModelMatcherView: React.FC<RoleModelMatcherViewProps> = ({
  language,
  onSaveResponse,
  onSendStepsToPlanner,
  onNavigate,
}) => {
  const ext = getExtText(language);

  const [hometownTier, setHometownTier] = useState(HOMETOWN_OPTIONS[0]);
  const [educationBackground, setEducationBackground] = useState(EDUCATION_OPTIONS[1]);
  const [preferredLanguage, setPreferredLanguage] = useState('Tamil / Hindi / English');
  const [fieldOfInterest, setFieldOfInterest] = useState(FIELD_OPTIONS[0]);
  const [careerStage, setCareerStage] = useState(STAGE_OPTIONS[1]);
  const [biggestChallenge, setBiggestChallenge] = useState(
    'I studied in regional-medium school, feel hesitant speaking English in interviews, and worry I started behind metro peers.'
  );

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<RoleModelMatchResponse | null>(null);
  const [savedStories, setSavedStories] = useState(false);

  const runMatch = async (override?: {
    hometownTier: string;
    educationBackground: string;
    preferredLanguage: string;
    fieldOfInterest: string;
    careerStage: string;
    biggestChallenge: string;
  }) => {
    const payload = override || {
      hometownTier,
      educationBackground,
      preferredLanguage,
      fieldOfInterest,
      careerStage,
      biggestChallenge,
    };

    if (!payload.fieldOfInterest.trim()) {
      setErrorMsg('Please select or enter a field of interest.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSavedStories(false);

    try {
      const { ok, data } = await safeFetchJson<RoleModelMatchResponse & { error?: string }>(
        '/api/role-models/match',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            language,
          }),
        }
      );

      if (!ok) {
        throw new Error(data.error || 'Could not match role models right now.');
      }
      setResult(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach AI Sahaayi backend right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (preset: {
    hometownTier: string;
    educationBackground: string;
    preferredLanguage: string;
    fieldOfInterest: string;
    careerStage: string;
    biggestChallenge: string;
  }) => {
    setHometownTier(preset.hometownTier);
    setEducationBackground(preset.educationBackground);
    setPreferredLanguage(preset.preferredLanguage);
    setFieldOfInterest(preset.fieldOfInterest);
    setCareerStage(preset.careerStage);
    setBiggestChallenge(preset.biggestChallenge);
    void runMatch(preset);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Banner */}
      <section className="p-space-lg rounded-2xl bg-gradient-to-br from-primary via-tertiary to-primary text-on-primary shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="font-label-sm text-label-sm font-bold tracking-wider uppercase text-secondary-fixed">
              {ext.roleModelMatcher.badge}
            </span>
            <h1 className="font-display-section text-headline-lg font-extrabold text-surface-lowest">
              {ext.roleModelMatcher.title}
            </h1>
            <p className="font-body-md text-body-md text-tertiary-fixed">
              {ext.roleModelMatcher.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('akka-didi')}
            className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">diversity_1</span>
            <span>{ext.unifiedNav.akkaDidi}</span>
          </button>
        </div>
      </section>

      {/* Starting Background Input Form & Presets */}
      <section className="p-space-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-5">
        <div className="space-y-2">
          <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-secondary">
            1-Click Example Starting Points
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                applyPreset({
                  hometownTier: 'Small Town / Village',
                  educationBackground: 'Vernacular / Regional-Medium Schooling',
                  preferredLanguage: 'Tamil / English',
                  fieldOfInterest: 'Software & Technology',
                  careerStage: 'College Student',
                  biggestChallenge:
                    'I studied in Tamil-medium school and worry about spoken English during tech interviews.',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-primary hover:text-on-primary text-on-surface font-label-sm text-label-sm font-semibold border border-outline-variant/30 transition-colors"
            >
              Small-town student entering Software Tech
            </button>
            <button
              type="button"
              onClick={() =>
                applyPreset({
                  hometownTier: 'Tier-2 / Tier-3 City',
                  educationBackground: 'First-Generation College Graduate',
                  preferredLanguage: 'Hindi / English',
                  fieldOfInterest: 'Science, Engineering & Space',
                  careerStage: 'College Student',
                  biggestChallenge:
                    'First in my family to pursue STEM research, unsure how to overcome imposter syndrome.',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-primary hover:text-on-primary text-on-surface font-label-sm text-label-sm font-semibold border border-outline-variant/30 transition-colors"
            >
              First-gen STEM / Aerospace aspirant
            </button>
            <button
              type="button"
              onClick={() =>
                applyPreset({
                  hometownTier: 'Tier-2 / Tier-3 City',
                  educationBackground: 'Returning After a Career or Family Break',
                  preferredLanguage: 'Hindi / Regional / English',
                  fieldOfInterest: 'Entrepreneurship & Small Business',
                  careerStage: 'Career Restart / Returnee',
                  biggestChallenge:
                    'Restarting income after a 2-year break with limited starting capital and family duties.',
                })
              }
              className="px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-primary hover:text-on-primary text-on-surface font-label-sm text-label-sm font-semibold border border-outline-variant/30 transition-colors"
            >
              Career returnee building independent income
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runMatch();
          }}
          className="space-y-4 pt-2 border-t border-outline-variant/20"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="space-y-1 block">
              <span className="font-label-sm text-label-sm font-bold text-on-surface">
                Hometown / Current Setting
              </span>
              <select
                value={hometownTier}
                onChange={(e) => setHometownTier(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm"
              >
                {HOMETOWN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-label-sm text-label-sm font-bold text-on-surface">
                Educational / Life Background
              </span>
              <select
                value={educationBackground}
                onChange={(e) => setEducationBackground(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm"
              >
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 block">
              <span className="font-label-sm text-label-sm font-bold text-on-surface">
                Comfortable Language(s)
              </span>
              <input
                type="text"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                placeholder="e.g. Tamil / Hindi / English"
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm"
              />
            </label>

            <label className="space-y-1 block">
              <span className="font-label-sm text-label-sm font-bold text-on-surface">
                Target Field / Career Goal
              </span>
              <input
                type="text"
                list="role-model-fields"
                value={fieldOfInterest}
                onChange={(e) => setFieldOfInterest(e.target.value)}
                placeholder="Choose or type any field"
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm"
              />
              <datalist id="role-model-fields">
                {FIELD_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} />
                ))}
              </datalist>
            </label>

            <label className="space-y-1 block">
              <span className="font-label-sm text-label-sm font-bold text-on-surface">
                Current Life / Career Stage
              </span>
              <select
                value={careerStage}
                onChange={(e) => setCareerStage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm"
              >
                {STAGE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="font-label-sm text-label-sm font-bold text-on-surface">
              Your Biggest Doubt or Hurdle Right Now
            </span>
            <textarea
              rows={2}
              value={biggestChallenge}
              onChange={(e) => setBiggestChallenge(e.target.value)}
              maxLength={600}
              placeholder="Share what feels intimidating right now (language barrier, low capital, career gap, first-gen pressure)..."
              className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-secondary">verified</span>
              <span>{ext.roleModelMatcher.groundingNotice}</span>
            </p>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-bold flex items-center gap-2 disabled:opacity-60 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {loading ? 'hourglass_top' : 'stars'}
              </span>
              <span>
                {loading ? ext.roleModelMatcher.matchingBtn : ext.roleModelMatcher.matchBtn}
              </span>
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => void runMatch()}
              className="px-3 py-1 rounded-lg bg-on-error-container text-on-error font-label-sm font-bold"
            >
              Retry
            </button>
          </div>
        )}
      </section>

      {/* Matched Role Models Results */}
      {result && (
        <section className="space-y-space-md">
          {/* Warm Encouragement + Shared Strengths */}
          <div className="p-space-lg rounded-2xl bg-surface-container-low border border-outline-variant/25 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-secondary">
                Personalized Perspective {result.modelUsed ? `· ${result.modelUsed}` : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  onSaveResponse(
                    `Role Models: ${fieldOfInterest}`,
                    'Role-Model Matcher',
                    `${result.encouragementMessage}\n\nMatched Leaders:\n${result.matchedRoleModels
                      .map((rm) => `- ${rm.name} (${rm.field}): ${rm.keyLesson}`)
                      .join('\n')}\n\n30-Day Action Plan:\n${result.thirtyDayActionPlan
                      .map((s, idx) => `${idx + 1}. ${s}`)
                      .join('\n')}`
                  );
                  setSavedStories(true);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-secondary font-label-sm font-bold"
              >
                {savedStories ? 'Saved to Vault' : 'Save Journeys to Vault'}
              </button>
            </div>

            <p className="font-body-md text-body-md text-on-surface leading-relaxed">
              {result.encouragementMessage}
            </p>

            {result.sharedStrengths.length > 0 && (
              <div className="pt-2 space-y-1.5">
                <span className="font-label-sm text-label-sm font-bold text-primary">
                  Your Hidden Advantages From This Background:
                </span>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 font-body-sm text-body-sm text-on-surface">
                  {result.sharedStrengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5 shrink-0">
                        check_circle
                      </span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 3 Matched Role-Model Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-md">
            {result.matchedRoleModels.map((rm, idx) => (
              <article
                key={`${rm.name}-${idx}`}
                className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div>
                    <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-secondary">
                      {rm.field}
                    </span>
                    <h2 className="font-headline-sm text-title-md font-bold text-primary mt-0.5">
                      {rm.name}
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      {rm.backgroundSummary}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-surface-container-low space-y-1.5">
                    <span className="font-label-sm text-[11px] uppercase tracking-wider font-bold text-primary block">
                      Where She Started
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface">{rm.startingPoint}</p>
                  </div>

                  <div className="space-y-1">
                    <span className="font-label-sm text-[11px] uppercase tracking-wider font-bold text-secondary block">
                      Turning Point
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface">{rm.turningPoint}</p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-label-sm text-[11px] uppercase tracking-wider font-bold text-on-surface-variant block">
                      Practical Progression Steps
                    </span>
                    <ul className="space-y-1 font-body-sm text-body-sm text-on-surface">
                      {rm.progressionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2">
                          <span className="font-bold text-primary tabular-nums">{sIdx + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-variant/20 space-y-2">
                  <p className="font-body-sm text-body-sm text-primary font-semibold">
                    Key Takeaway: {rm.keyLesson}
                  </p>
                  <p className="font-label-sm text-[11px] text-on-surface-variant">
                    Verify & Read Further: {rm.verificationNote}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* 30-Day Confidence Plan */}
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <h3 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                <span>Your 30-Day Confidence & Momentum Plan</span>
              </h3>
              <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface">
                {result.thirtyDayActionPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5 shrink-0">
                      arrow_right
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onSendStepsToPlanner(
                    result.plannerTasksSuggestion.length > 0
                      ? result.plannerTasksSuggestion
                      : result.thirtyDayActionPlan,
                    'career',
                    'Role-Model Matcher'
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">event_note</span>
                <span>Send 30-Day Plan to OpenPlanner</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('career-guidance', 'career')}
                className="px-4 py-2.5 rounded-xl bg-surface-container-low text-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]">trending_up</span>
                <span>Open Career Blueprint Studio</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
