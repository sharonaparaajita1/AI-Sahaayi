import React, { useEffect, useState } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { safeFetchJson, safeJsonParse } from '../utils/safeJson';
import { DomainAiChat } from './DomainAiChat';
import { PermissionPromptModal } from './PermissionPromptModal';

type BeautyTabId =
  | 'skin'
  | 'makeup'
  | 'hairBody'
  | 'ingredients'
  | 'tech'
  | 'shopping'
  | 'engagement'
  | 'assistant';

interface BeautyAnalysisResponse {
  summary: string;
  observations: string[];
  recommendations: string[];
  cautions: string[];
  followUpQuestions: string[];
  medicalDisclaimer: string;
}

interface ProductExpiryItem {
  id: string;
  name: string;
  category: string;
  openedDate: string;
  paoMonths: number;
  finishStatus: 'Active' | 'Wishlist' | 'Finished';
}

interface BeautyJournalEntry {
  id: string;
  date: string;
  area: 'Skin' | 'Hair' | 'Routine';
  note: string;
}

interface BeautyStorageState {
  skinType: string;
  skinConcern: string;
  undertone: string;
  faceShape: string;
  hairType: string;
  routineStreak: number;
  amDone: boolean;
  pmDone: boolean;
  products: ProductExpiryItem[];
  journal: BeautyJournalEntry[];
  quizBestScore: number;
}

interface BeautyStudioViewProps {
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
  onNavigate: (page: PageId) => void;
}

const BEAUTY_STORAGE_KEY = 'ai_sahaayi_beauty_state_v1';

const DEFAULT_BEAUTY_STATE: BeautyStorageState = {
  skinType: 'Combination',
  skinConcern: 'Mild Pigmentation & Sun Tan',
  undertone: 'Warm / Golden',
  faceShape: 'Oval',
  hairType: '2B Wavy • Medium Porosity',
  routineStreak: 3,
  amDone: false,
  pmDone: false,
  products: [
    {
      id: 'bp-1',
      name: 'Niacinamide 5% Serum',
      category: 'Skincare',
      openedDate: new Date().toISOString().slice(0, 10),
      paoMonths: 6,
      finishStatus: 'Active',
    },
    {
      id: 'bp-2',
      name: 'SPF 50 PA++++ Fluid Sunscreen',
      category: 'Sun Care',
      openedDate: new Date().toISOString().slice(0, 10),
      paoMonths: 12,
      finishStatus: 'Active',
    },
  ],
  journal: [],
  quizBestScore: 0,
};

const ACTIVE_CONFLICT_MATRIX: { a: string; b: string; severity: 'Caution' | 'Avoid Same Layer'; note: string }[] = [
  {
    a: 'Retinol',
    b: 'AHA / BHA',
    severity: 'Avoid Same Layer',
    note: 'Alternating nights prevents barrier stripping, redness, and peeling.',
  },
  {
    a: 'Retinol',
    b: 'Benzoyl Peroxide',
    severity: 'Avoid Same Layer',
    note: 'Can deactivate standard retinoids and trigger strong irritation; keep Benzoyl Peroxide in AM wash or alternate nights.',
  },
  {
    a: 'Vitamin C (L-AA)',
    b: 'AHA / BHA',
    severity: 'Caution',
    note: 'Layering low-pH acids together can sting sensitive skin; keep Vitamin C in AM and AHA/BHA in PM.',
  },
  {
    a: 'Salicylic Acid',
    b: 'Glycolic Acid',
    severity: 'Caution',
    note: 'Double exfoliating in one routine can weaken skin barrier—space out across days.',
  },
];

const MYTH_QUIZ = [
  {
    q: 'Higher SPF means I never need to reapply sunscreen indoors or outdoors.',
    isTrue: false,
    explain: 'Myth: Sunscreens degrade with sweat, oil, and UV exposure—reapply every 2–3 hours outdoors.',
  },
  {
    q: 'Applying lemon juice or toothpaste directly on pimples treats acne safely.',
    isTrue: false,
    explain: 'Myth: Extreme pH and irritants cause chemical burns and post-inflammatory dark marks.',
  },
  {
    q: 'Niacinamide pairs gently with Hyaluronic Acid and Ceramides for most skin types.',
    isTrue: true,
    explain: 'Fact: Barrier-supporting humectants and ceramides pair well with gentle Niacinamide (2–5%).',
  },
  {
    q: 'Regularly trimming split ends changes how fast hair grows from your scalp.',
    isTrue: false,
    explain: 'Myth: Hair growth happens at the follicle, though trims prevent breakage upward.',
  },
];

const FACE_PLACEMENT_TIPS: Record<string, { contour: string; blush: string; brow: string }> = {
  Oval: {
    contour: 'Softly sweep below cheekbones stopping mid-pupil.',
    blush: 'Smile lightly and blend diagonally up toward temples.',
    brow: 'Soft angled arch keeps natural facial balance.',
  },
  Round: {
    contour: 'Sculpt slightly along temples, under cheekbones, and jawline edge.',
    blush: 'Place higher along upper cheekbones blended diagonally upward.',
    brow: 'Slightly defined higher arch adds vertical lift.',
  },
  Square: {
    contour: 'Soften outer jawline corners and forehead temples.',
    blush: 'Rounded circular apples blended outward soften angles.',
    brow: 'Softly curved arch reduces sharpness.',
  },
  Heart: {
    contour: 'Shade outer forehead temples and tip of chin gently.',
    blush: 'Keep mid-cheek slightly lower toward outer edge.',
    brow: 'Rounded natural arch balances wider upper forehead.',
  },
  Diamond: {
    contour: 'Lightly shade outer cheekbones while brightening center forehead and chin.',
    blush: 'Blend horizontally across cheeks rather than sharply upward.',
    brow: 'Softly curved arch widens narrow upper brow area.',
  },
};

const SEASONAL_PALETTES = [
  {
    season: 'Warm Autumn (Deep / Golden Indian Undertone)',
    colors: ['#9a3412', '#b45309', '#4d7c0f', '#92400e', '#be123c'],
    metals: 'Antique Gold / Bronze',
    lipMatches: 'Terracotta Rose, Spiced Cocoa, Warm Brick Berry',
  },
  {
    season: 'Cool Winter (Olive-Neutral / Rosy Cool)',
    colors: ['#831843', '#4c1d95', '#1d4ed8', '#0f766e', '#111827'],
    metals: 'Silver / Platinum / White Gold',
    lipMatches: 'Deep Plum Berry, Blue-Based Crimson, Cool Mauve',
  },
  {
    season: 'Warm Spring (Peach / Golden Clear)',
    colors: ['#ea580c', '#d97706', '#16a34a', '#e11d48', '#f59e0b'],
    metals: 'Bright Yellow Gold / Champagne',
    lipMatches: 'Coral Peach, Warm Watermelon, Caramel Nude',
  },
  {
    season: 'Soft Summer (Muted Neutral)',
    colors: ['#9d174d', '#6d28d9', '#475569', '#0d9488', '#be185d'],
    metals: 'Soft Rose Gold / Brushed Silver',
    lipMatches: 'Dusty Rose, Soft Berry Mauve, Cool Cocoa Nude',
  },
];

export const BeautyStudioView: React.FC<BeautyStudioViewProps> = ({
  language,
  onSaveResponse,
  onSendStepsToPlanner,
  onNavigate,
}) => {
  const ext = getExtText(language);
  const bs = ext.beautyStudio;
  const { cameraConsentExplained, requestCameraCheck } = usePreferences();

  const [state, setState] = useState<BeautyStorageState>(() => {
    try {
      const parsed = safeJsonParse<Partial<BeautyStorageState>>(
        localStorage.getItem(BEAUTY_STORAGE_KEY),
        {}
      );
      return { ...DEFAULT_BEAUTY_STATE, ...parsed };
    } catch {
      return DEFAULT_BEAUTY_STATE;
    }
  });

  const [activeTab, setActiveTab] = useState<BeautyTabId>('skin');
  const [beautyPrompt, setBeautyPrompt] = useState('');
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoConsent, setPhotoConsent] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<BeautyAnalysisResponse | null>(null);
  const [showCamModal, setShowCamModal] = useState(false);

  // Makeup & Face Zone UI
  const [activeFaceZone, setActiveFaceZone] = useState<'contour' | 'blush' | 'brow'>('blush');
  const [occasion, setOccasion] = useState('College / Everyday Fresh');
  const [lightingEnv, setLightingEnv] = useState('Natural Daylight');

  // Hair & Ingredient checker
  const [selectedActives, setSelectedActives] = useState<string[]>(['Retinol', 'AHA / BHA']);
  const [newProductName, setNewProductName] = useState('');
  const [newProductCat, setNewProductCat] = useState('Skincare');
  const [newPaoMonths, setNewPaoMonths] = useState(12);
  const [newProdWishlist, setNewProdWishlist] = useState(false);

  // Journal & Quiz
  const [journalArea, setJournalArea] = useState<BeautyJournalEntry['area']>('Skin');
  const [journalNote, setJournalNote] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, boolean>>({});
  const [costBudget, setCostBudget] = useState('₹1,000 / month student skincare routine');

  useEffect(() => {
    try {
      localStorage.setItem(BEAUTY_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setAiError('Image exceeds 5 MB limit. Please upload JPG, PNG, or WEBP under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoBase64(reader.result);
        setPhotoMime(file.type || 'image/jpeg');
        setPhotoName(file.name);
        setAiError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runBeautyAi = async (mode: string, customQuery: string) => {
    setAiError(null);
    if (photoBase64 && !photoConsent) {
      setAiError('Please tick the photo privacy consent checkbox before sending your photo.');
      return;
    }
    setAiLoading(true);
    try {
      const { ok, data } = await safeFetchJson<BeautyAnalysisResponse & { error?: string }>(
        '/api/beauty/analyze',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            query: customQuery,
            profile: {
              skinType: state.skinType,
              skinConcern: state.skinConcern,
              undertone: state.undertone,
              faceShape: state.faceShape,
              hairType: state.hairType,
              occasion,
              lightingEnv,
            },
            ...(photoBase64 ? { imageBase64: photoBase64, mimeType: photoMime, photoConsent } : {}),
            language,
          }),
        }
      );
      if (!ok) throw new Error(data.error || 'Could not run AI beauty request.');
      setAiResult(data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Beauty Studio.');
    } finally {
      setAiLoading(false);
    }
  };

  const detectedConflicts = ACTIVE_CONFLICT_MATRIX.filter(
    (c) => selectedActives.includes(c.a) && selectedActives.includes(c.b)
  );

  const quizCorrect = MYTH_QUIZ.filter((q, idx) => quizAnswers[idx] === q.isTrue).length;
  const currentPlacement = FACE_PLACEMENT_TIPS[state.faceShape] || FACE_PLACEMENT_TIPS.Oval;

  const daysUntilExpiry = (opened: string, paoMonths: number) => {
    const dt = new Date(opened);
    dt.setMonth(dt.getMonth() + paoMonths);
    return Math.ceil((dt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-tertiary-fixed/35 via-surface-container-lowest to-primary-fixed/30 p-space-md md:p-space-lg shadow-sm border border-outline-variant/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
            <span className="material-symbols-outlined text-[16px]">face_retouching_natural</span>
            <span>{bs.badge}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
              Streak: {state.routineStreak} Days
            </span>
            <button
              type="button"
              onClick={() => onNavigate('settings-language')}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-primary font-label-sm text-label-sm font-semibold"
            >
              Privacy Settings
            </button>
          </div>
        </div>

        <h1 className="font-headline-md text-headline-sm md:text-headline-md font-bold text-primary">
          {bs.title}
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-4xl">
          {bs.subtitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 font-body-sm text-body-sm text-primary">
            <strong>Non-Diagnostic Rule:</strong> {bs.medicalDisclaimer}
          </div>
          <div className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 font-body-sm text-body-sm text-on-surface-variant">
            <strong>Ingredient & Authenticity Rule:</strong> {bs.authenticityDisclaimer}
          </div>
        </div>
      </section>

      {/* Sections A-H Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['skin', bs.tabs.skin, 'spa'],
            ['makeup', bs.tabs.makeup, 'brush'],
            ['hairBody', bs.tabs.hairBody, 'content_cut'],
            ['ingredients', bs.tabs.ingredients, 'science'],
            ['tech', bs.tabs.tech, 'palette'],
            ['shopping', bs.tabs.shopping, 'shopping_bag'],
            ['engagement', bs.tabs.engagement, 'emoji_events'],
            ['assistant', bs.tabs.assistant, 'auto_awesome'],
          ] as [BeautyTabId, string, string][]
        ).map(([tid, label, icon]) => (
          <button
            key={tid}
            type="button"
            onClick={() => setActiveTab(tid)}
            className={`px-3.5 py-2 rounded-xl font-label-sm text-label-sm font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === tid
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary border border-outline-variant/30'
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">{icon}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Photo Consent & Upload Strip (shown on Skin / Makeup / Ingredients tabs) */}
      {(activeTab === 'skin' || activeTab === 'makeup' || activeTab === 'ingredients') && (
        <section className="rounded-2xl bg-surface-container-lowest p-4 border border-outline-variant/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="px-3.5 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold cursor-pointer inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px]">add_a_photo</span>
                <span>Upload Optional Photo / Product Label (JPG/PNG/WEBP)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!cameraConsentExplained) setShowCamModal(true);
                  else void requestCameraCheck();
                }}
                className="px-3 py-2 rounded-xl bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
              >
                Camera Permission Info
              </button>
            </div>
            {photoName && (
              <div className="flex items-center gap-2 font-label-sm text-label-sm text-secondary font-semibold">
                <span>Attached: {photoName}</span>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoBase64(null);
                    setPhotoMime(null);
                    setPhotoName(null);
                    setPhotoConsent(false);
                  }}
                  className="text-error hover:underline"
                >
                  Delete Photo Now
                </button>
              </div>
            )}
          </div>
          {photoBase64 && (
            <label className="flex items-start gap-2 font-body-sm text-body-sm text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={photoConsent}
                onChange={(e) => setPhotoConsent(e.target.checked)}
                className="mt-1"
              />
              <span>{bs.photoConsentLabel}</span>
            </label>
          )}
        </section>
      )}

      {/* TAB A: SKIN ANALYSIS & SKINCARE */}
      {activeTab === 'skin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
          <div className="lg:col-span-6 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-primary">
              A. AI Skin Profile & Routine Planner
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-label-sm text-label-sm font-bold text-primary">Skin Type</span>
                <select
                  value={state.skinType}
                  onChange={(e) => setState((s) => ({ ...s, skinType: e.target.value }))}
                  className="w-full rounded-xl bg-surface-container-low px-3 py-2"
                >
                  <option>Dry</option>
                  <option>Oily</option>
                  <option>Combination</option>
                  <option>Sensitive / Reactive</option>
                  <option>Normal</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-label-sm text-label-sm font-bold text-primary">Primary Focus</span>
                <select
                  value={state.skinConcern}
                  onChange={(e) => setState((s) => ({ ...s, skinConcern: e.target.value }))}
                  className="w-full rounded-xl bg-surface-container-low px-3 py-2"
                >
                  <option>Mild Pigmentation & Sun Tan</option>
                  <option>Breakouts & Excess Oil</option>
                  <option>Dark Circles & Under-Eye Fatigue</option>
                  <option>Dehydration & Barrier Care</option>
                  <option>Early Ageing & Texture Education</option>
                </select>
              </label>
            </div>

            <textarea
              rows={3}
              value={beautyPrompt}
              onChange={(e) => setBeautyPrompt(e.target.value)}
              placeholder="Describe your skincare goal, budget, or current morning/night products..."
              className="w-full rounded-xl bg-surface-container-low p-3 font-body-sm text-body-sm"
            />

            <button
              type="button"
              disabled={aiLoading}
              onClick={() =>
                void runBeautyAi(
                  'skin_analysis',
                  beautyPrompt ||
                    `Build an educational AM/PM routine for ${state.skinType} skin focusing on ${state.skinConcern}.`
                )
              }
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold disabled:opacity-60"
            >
              {aiLoading ? 'Analyzing...' : 'Generate Personalized Skincare Guide'}
            </button>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Morning / Night Routine Check & Reminders
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    amDone: !s.amDone,
                    routineStreak: !s.amDone ? s.routineStreak + 1 : s.routineStreak,
                  }))
                }
                className={`p-4 rounded-xl border text-left ${
                  state.amDone
                    ? 'bg-secondary-fixed/40 border-secondary'
                    : 'bg-surface-container-low border-outline-variant/30'
                }`}
              >
                <p className="font-title-sm text-title-sm font-bold text-primary">
                  ☀ Morning AM Routine {state.amDone ? '✓' : ''}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Gentle Cleanser → Moisturizer → Broad-Spectrum SPF 50
                </p>
              </button>

              <button
                type="button"
                onClick={() => setState((s) => ({ ...s, pmDone: !s.pmDone }))}
                className={`p-4 rounded-xl border text-left ${
                  state.pmDone
                    ? 'bg-secondary-fixed/40 border-secondary'
                    : 'bg-surface-container-low border-outline-variant/30'
                }`}
              >
                <p className="font-title-sm text-title-sm font-bold text-primary">
                  🌙 Night PM Routine {state.pmDone ? '✓' : ''}
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Double Cleanse → Targeted Gentle Active → Barrier Cream
                </p>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onSendStepsToPlanner(
                  [
                    'Morning Skincare: Cleanser + Moisturizer + SPF 50',
                    'Night Skincare: Cleanse + Moisturizer / Barrier Repair',
                    'Weekly Check: Wash pillowcase & makeup brushes',
                  ],
                  'wellbeing',
                  'AI Beauty Studio Routine'
                )
              }
              className="px-4 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
            >
              Add Routine Reminders to OpenPlanner
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
              {['Acne Education', 'Pigmentation', 'Dark Circles', 'Skin Barrier'].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() =>
                    void runBeautyAi(
                      'skin_education',
                      `Give clear non-diagnostic education on ${topic} and when to visit a dermatologist.`
                    )
                  }
                  className="p-2.5 rounded-xl bg-surface-container-low hover:bg-primary-fixed text-primary font-label-sm text-label-sm font-semibold"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB B: AI MAKEUP & BEAUTY STUDIO */}
      {activeTab === 'makeup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
          <div className="lg:col-span-5 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-primary">
              B. Face Feature Placement Map
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Interactive SVG Face Placement Map */}
              <svg viewBox="0 0 180 220" className="w-40 h-48 shrink-0">
                <ellipse
                  cx="90"
                  cy="110"
                  rx="62"
                  ry="84"
                  fill="#fce7f3"
                  stroke="#55217f"
                  strokeWidth="2.5"
                />
                {/* Brow Zone */}
                <path
                  d="M46 72 Q65 62 80 70 M100 70 Q115 62 134 72"
                  fill="none"
                  stroke={activeFaceZone === 'brow' ? '#be123c' : '#55217f'}
                  strokeWidth={activeFaceZone === 'brow' ? '5' : '3'}
                  className="cursor-pointer"
                  onClick={() => setActiveFaceZone('brow')}
                />
                {/* Blush Zones */}
                <circle
                  cx="52"
                  cy="116"
                  r="14"
                  fill={activeFaceZone === 'blush' ? '#fb7185' : '#fda4af'}
                  opacity="0.7"
                  className="cursor-pointer"
                  onClick={() => setActiveFaceZone('blush')}
                />
                <circle
                  cx="128"
                  cy="116"
                  r="14"
                  fill={activeFaceZone === 'blush' ? '#fb7185' : '#fda4af'}
                  opacity="0.7"
                  className="cursor-pointer"
                  onClick={() => setActiveFaceZone('blush')}
                />
                {/* Contour Zones */}
                <path
                  d="M36 125 L62 140 M144 125 L118 140"
                  stroke={activeFaceZone === 'contour' ? '#7c2d12' : '#a16207'}
                  strokeWidth={activeFaceZone === 'contour' ? '7' : '4'}
                  strokeLinecap="round"
                  className="cursor-pointer"
                  onClick={() => setActiveFaceZone('contour')}
                />
                <path d="M72 158 Q90 168 108 158" fill="none" stroke="#be123c" strokeWidth="3.5" />
              </svg>

              <div className="space-y-2 text-body-sm font-body-sm">
                <p className="font-bold text-primary">
                  Tap a zone on the face diagram ({state.faceShape} Face):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['blush', 'contour', 'brow'] as const).map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setActiveFaceZone(z)}
                      className={`px-2.5 py-1 rounded-lg font-label-sm text-label-sm font-semibold ${
                        activeFaceZone === z ? 'bg-primary text-on-primary' : 'bg-surface-container-low'
                      }`}
                    >
                      {z.toUpperCase()}
                    </button>
                  ))}
                </div>
                <p className="p-3 rounded-xl bg-surface-container-low text-on-surface">
                  {currentPlacement[activeFaceZone]}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Makeup Look, Shade Finder & Lighting Simulator
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={state.faceShape}
                onChange={(e) => setState((s) => ({ ...s, faceShape: e.target.value }))}
                className="rounded-xl bg-surface-container-low px-3 py-2"
              >
                {Object.keys(FACE_PLACEMENT_TIPS).map((fs) => (
                  <option key={fs}>{fs}</option>
                ))}
              </select>
              <select
                value={state.undertone}
                onChange={(e) => setState((s) => ({ ...s, undertone: e.target.value }))}
                className="rounded-xl bg-surface-container-low px-3 py-2"
              >
                <option>Warm / Golden</option>
                <option>Olive / Neutral-Warm</option>
                <option>Cool / Rosy</option>
                <option>Neutral Balanced</option>
              </select>
              <select
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                className="rounded-xl bg-surface-container-low px-3 py-2"
              >
                <option>College / Everyday Fresh</option>
                <option>Interview & Formal Presentation</option>
                <option>Festive / Wedding Saree Look</option>
                <option>Evening Party Soft Glam</option>
              </select>
              <select
                value={lightingEnv}
                onChange={(e) => setLightingEnv(e.target.value)}
                className="rounded-xl bg-surface-container-low px-3 py-2"
              >
                <option>Natural Daylight</option>
                <option>Warm Indoor Bulb</option>
                <option>Cool Office Fluorescent</option>
                <option>Flash Photography Night</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={aiLoading}
                onClick={() =>
                  void runBeautyAi(
                    'makeup_studio',
                    `Design a ${occasion} look for ${state.faceShape} face shape & ${state.undertone} undertone in ${lightingEnv}, including lipstick/eyeshadow/foundation match tips and photo posing guidance.`
                  )
                }
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Generate Custom Look & Shade Guide
              </button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={() =>
                  void runBeautyAi(
                    'nail_art',
                    `Suggest 4 classy Indian skin-tone-friendly nail art ideas for ${occasion}.`
                  )
                }
                className="px-4 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
              >
                AI Nail Art Ideas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB C: HAIRCARE & BODY CARE */}
      {activeTab === 'hairBody' && (
        <div className="rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
          <h2 className="font-title-md text-title-md font-bold text-primary">
            C. Haircare, Growth Journal & Body / Nail Wellness
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="font-label-sm text-label-sm font-bold text-primary">
                  Your Hair Texture & Porosity
                </span>
                <select
                  value={state.hairType}
                  onChange={(e) => setState((s) => ({ ...s, hairType: e.target.value }))}
                  className="w-full rounded-xl bg-surface-container-low px-3 py-2.5"
                >
                  <option>1A–1C Straight • Fine / Oily Scalp</option>
                  <option>2A–2B Wavy • Medium Porosity</option>
                  <option>2C–3A Loose Curls • Frizz-Prone</option>
                  <option>3B–3C Tight Curls • High Porosity</option>
                </select>
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void runBeautyAi(
                      'hair_routine',
                      `Create a wash-day + weekly oiling/conditioning routine and flattering haircut/color suggestions for ${state.hairType}.`
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                >
                  Personalize Hair Routine
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void runBeautyAi(
                      'body_lip_nail',
                      'Give simple daily hand, foot, lip care, and healthy nail hygiene steps suitable for busy Indian students.'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                >
                  Body, Lip & Nail Plan
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
              <h3 className="font-title-sm text-title-sm font-bold text-primary">
                Quick Shampoo / Mask Ingredient Check
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Paste hair product ingredients to spot harsh sulfates, drying alcohols, or heavy silicones relative to {state.hairType}.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('ingredients')}
                className="px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary font-label-sm text-label-sm font-semibold"
              >
                Open Ingredient & Label Scanner →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB D: COSMETIC INGREDIENT & PRODUCT INTELLIGENCE */}
      {activeTab === 'ingredients' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
          <div className="lg:col-span-6 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-primary">
              D. Active Ingredient Compatibility & Label Decoder
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Select skincare actives in your routine to check compatibility instantly:
            </p>
            <div className="flex flex-wrap gap-2">
              {['Retinol', 'AHA / BHA', 'Benzoyl Peroxide', 'Vitamin C (L-AA)', 'Niacinamide', 'Salicylic Acid', 'Glycolic Acid', 'Hyaluronic Acid'].map(
                (act) => {
                  const chosen = selectedActives.includes(act);
                  return (
                    <button
                      key={act}
                      type="button"
                      onClick={() =>
                        setSelectedActives((prev) =>
                          prev.includes(act) ? prev.filter((i) => i !== act) : [...prev, act]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm font-semibold ${
                        chosen
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {act}
                    </button>
                  );
                }
              )}
            </div>

            {detectedConflicts.length > 0 ? (
              <div className="space-y-2">
                {detectedConflicts.map((c, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-error-container/75 text-on-error-container font-body-sm text-body-sm"
                  >
                    <strong>
                      {c.severity}: {c.a} + {c.b}
                    </strong>{' '}
                    — {c.note}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-secondary-fixed/40 text-on-secondary-fixed font-body-sm text-body-sm">
                No major known active clashes detected among selected ingredients (still patch-test new products).
              </div>
            )}
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-3">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Smart Label Decoder, Ad Myth & Authenticity Guide
            </h3>
            <textarea
              rows={3}
              value={beautyPrompt}
              onChange={(e) => setBeautyPrompt(e.target.value)}
              placeholder="Paste exact INCI ingredient list, marketing claim, or upload clear label photo above..."
              className="w-full rounded-xl bg-surface-container-low p-3 font-body-sm text-body-sm"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={aiLoading}
                onClick={() =>
                  void runBeautyAi(
                    'ingredient_check',
                    beautyPrompt ||
                      'Explain how to spot counterfeit beauty products and verify batch/authorized sellers in India honestly.'
                  )
                }
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Decode Ingredients / Verify Claim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB E: ADVANCED BEAUTY TECH */}
      {activeTab === 'tech' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-primary">
              E. Personal Colour Analysis, Formulation Lab & Cost Optimizer
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SEASONAL_PALETTES.map((pal) => (
                <div key={pal.season} className="p-4 rounded-xl bg-surface-container-low space-y-2">
                  <h3 className="font-title-sm text-title-sm font-bold text-primary">
                    {pal.season}
                  </h3>
                  <div className="flex gap-2">
                    {pal.colors.map((hex) => (
                      <span
                        key={hex}
                        className="w-8 h-8 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    <strong>Best Metals:</strong> {pal.metals} · <strong>Lips:</strong> {pal.lipMatches}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <input
                type="text"
                value={costBudget}
                onChange={(e) => setCostBudget(e.target.value)}
                className="flex-1 min-w-[220px] rounded-xl bg-surface-container-low px-3.5 py-2.5"
              />
              <button
                type="button"
                disabled={aiLoading}
                onClick={() =>
                  void runBeautyAi(
                    'cost_optimizer',
                    `Optimize my skincare/haircare cost for target: ${costBudget}. Explain formulation basics (humectants/emollients/occlusives) and affordable Indian pharmacy/multi-use swaps without naming fake reviews.`
                  )
                }
                className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Optimize Routine Cost & Formula Lab
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB F: BEAUTY SHOPPING, WISHLIST & EXPIRY TRACKER */}
      {activeTab === 'shopping' && (
        <div className="rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
          <h2 className="font-title-md text-title-md font-bold text-primary">
            F. Product Usage, Expiry (PAO) & Wishlist Tracker
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <input
              type="text"
              value={newProductName}
              onChange={(e) => setNewProductName(e.target.value)}
              placeholder="Product Name"
              className="md:col-span-2 rounded-xl bg-surface-container-low px-3 py-2"
            />
            <select
              value={newProductCat}
              onChange={(e) => setNewProductCat(e.target.value)}
              className="rounded-xl bg-surface-container-low px-3 py-2"
            >
              <option>Skincare</option>
              <option>Sun Care</option>
              <option>Makeup</option>
              <option>Haircare</option>
            </select>
            <input
              type="number"
              min={1}
              max={36}
              value={newPaoMonths}
              onChange={(e) => setNewPaoMonths(Number(e.target.value) || 6)}
              placeholder="PAO Months"
              className="rounded-xl bg-surface-container-low px-3 py-2"
            />
            <button
              type="button"
              onClick={() => {
                if (!newProductName.trim()) return;
                setState((s) => ({
                  ...s,
                  products: [
                    {
                      id: `bp-${Date.now()}`,
                      name: newProductName.trim(),
                      category: newProductCat,
                      openedDate: new Date().toISOString().slice(0, 10),
                      paoMonths: newPaoMonths,
                      finishStatus: newProdWishlist ? 'Wishlist' : 'Active',
                    },
                    ...s.products,
                  ],
                }));
                setNewProductName('');
              }}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
            >
              Add Product
            </button>
          </div>
          <label className="inline-flex items-center gap-2 font-body-sm text-body-sm cursor-pointer">
            <input
              type="checkbox"
              checked={newProdWishlist}
              onChange={(e) => setNewProdWishlist(e.target.checked)}
            />
            <span>Save to Wishlist instead of Active Shelf</span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.products.map((p) => {
              const daysLeft = daysUntilExpiry(p.openedDate, p.paoMonths);
              return (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-title-sm text-title-sm font-bold text-primary">
                      {p.name}{' '}
                      <span className="text-secondary text-label-sm">({p.finishStatus})</span>
                    </p>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                      {p.category} · PAO {p.paoMonths}m ·{' '}
                      {daysLeft > 0 ? `${daysLeft} days remaining` : 'Check for expiry/odor!'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        products: s.products.filter((item) => item.id !== p.id),
                      }))
                    }
                    className="text-error font-label-sm text-label-sm font-semibold"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB G: ENGAGEMENT, QUIZ & BEAUTY JOURNAL */}
      {activeTab === 'engagement' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
          <div className="lg:col-span-6 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title-md text-title-md font-bold text-primary">
                G. Beauty Myth vs Fact Quiz
              </h2>
              <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
                Score: {quizCorrect}/{MYTH_QUIZ.length}
              </span>
            </div>
            <div className="space-y-3">
              {MYTH_QUIZ.map((item, idx) => {
                const ans = quizAnswers[idx];
                return (
                  <div key={idx} className="p-3.5 rounded-xl bg-surface-container-low space-y-2">
                    <p className="font-body-sm text-body-sm font-semibold text-primary">
                      {idx + 1}. {item.q}
                    </p>
                    <div className="flex gap-2">
                      {[true, false].map((choice) => (
                        <button
                          key={String(choice)}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: choice }))}
                          className={`px-3 py-1 rounded-lg font-label-sm text-label-sm font-semibold ${
                            ans === choice
                              ? choice === item.isTrue
                                ? 'bg-secondary text-on-secondary'
                                : 'bg-error text-on-error'
                              : 'bg-surface-container-lowest text-on-surface'
                          }`}
                        >
                          {choice ? 'Fact' : 'Myth'}
                        </button>
                      ))}
                    </div>
                    {ans !== undefined && (
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {item.explain}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-surface-container-lowest p-space-md border border-outline-variant/25 space-y-4">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Skin, Hair & Weekly Challenge Journal
            </h3>
            <div className="p-3.5 rounded-xl bg-primary-fixed/35 font-body-sm text-body-sm text-on-primary-fixed">
              <strong>Weekly Challenge:</strong> Wear SPF every morning and wash pillowcases/makeup tools this Sunday!
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={journalArea}
                onChange={(e) => setJournalArea(e.target.value as BeautyJournalEntry['area'])}
                className="rounded-xl bg-surface-container-low px-3 py-2"
              >
                <option>Skin</option>
                <option>Hair</option>
                <option>Routine</option>
              </select>
              <input
                type="text"
                value={journalNote}
                onChange={(e) => setJournalNote(e.target.value)}
                placeholder="Note texture, product reaction, or weekly progress..."
                className="flex-1 min-w-[180px] rounded-xl bg-surface-container-low px-3 py-2"
              />
              <button
                type="button"
                onClick={() => {
                  if (!journalNote.trim()) return;
                  setState((s) => ({
                    ...s,
                    journal: [
                      {
                        id: `bj-${Date.now()}`,
                        date: new Date().toLocaleDateString('en-IN'),
                        area: journalArea,
                        note: journalNote.trim(),
                      },
                      ...s.journal,
                    ],
                  }));
                  setJournalNote('');
                }}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Log Entry
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {state.journal.map((j) => (
                <div
                  key={j.id}
                  className="p-3 rounded-xl bg-surface-container-low flex justify-between gap-2 font-body-sm text-body-sm"
                >
                  <span>
                    <strong>[{j.date} · {j.area}]</strong> {j.note}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        journal: s.journal.filter((item) => item.id !== j.id),
                      }))
                    }
                    className="text-error text-label-sm font-bold"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB H: 24x7 MULTILINGUAL AI BEAUTY ASSISTANT */}
      {activeTab === 'assistant' && (
        <DomainAiChat
          domain="beauty_studio"
          title="AI Beauty & Personal Care Chatbot (24×7 Multilingual)"
          subtitle="Voice-enabled educational advice for skincare, makeup shades, haircare, and Indian budget routines."
          language={language}
          starterPrompts={[
            'Build an affordable ₹800 Indian pharmacy skincare routine for combination skin.',
            'What lipstick shades suit warm/olive Indian skin tones for college daily wear?',
            'Check whether Salicylic Acid cleanser and Retinol cream can be used together.',
          ]}
          onSaveResponse={onSaveResponse}
          onSendStepsToPlanner={onSendStepsToPlanner}
          fallbackCategory="wellbeing"
        />
      )}

      {/* Shared AI Analysis Output Card */}
      {aiError && (
        <div className="p-4 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
          {aiError}
        </div>
      )}

      {aiResult && activeTab !== 'assistant' && (
        <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-title-md text-title-md font-bold text-primary">
              AI Beauty Studio Result
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  onSaveResponse(
                    'AI Beauty Studio Plan',
                    'Beauty Studio',
                    `${aiResult.summary}\n\nRecommendations:\n- ${aiResult.recommendations.join('\n- ')}\n\n${aiResult.medicalDisclaimer}`
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
              >
                Save to Vault
              </button>
              <button
                type="button"
                onClick={() =>
                  onSendStepsToPlanner(aiResult.recommendations, 'wellbeing', 'AI Beauty Studio')
                }
                className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Send Routine to OpenPlanner
              </button>
            </div>
          </div>

          <p className="font-body-md text-body-md text-on-surface">{aiResult.summary}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
              <h4 className="font-title-sm text-title-sm font-bold text-primary">Observations</h4>
              {aiResult.observations.map((o, i) => (
                <p key={i} className="font-body-sm text-body-sm text-on-surface-variant">
                  • {o}
                </p>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
              <h4 className="font-title-sm text-title-sm font-bold text-primary">Recommendations</h4>
              {aiResult.recommendations.map((r, i) => (
                <p key={i} className="font-body-sm text-body-sm text-on-surface-variant">
                  ✓ {r}
                </p>
              ))}
            </div>
          </div>
          {aiResult.cautions?.length > 0 && (
            <div className="p-3 rounded-xl bg-error-container/70 text-on-error-container font-body-sm text-body-sm">
              {aiResult.cautions.map((c, i) => (
                <p key={i}>• {c}</p>
              ))}
            </div>
          )}
          <p className="font-label-sm text-label-sm text-on-surface-variant">
            {aiResult.medicalDisclaimer}
          </p>
        </section>
      )}

      <PermissionPromptModal
        open={showCamModal}
        kind="camera"
        language={language}
        onCancel={() => setShowCamModal(false)}
        onConfirm={() => {
          setShowCamModal(false);
          void requestCameraCheck();
        }}
      />
    </div>
  );
};
