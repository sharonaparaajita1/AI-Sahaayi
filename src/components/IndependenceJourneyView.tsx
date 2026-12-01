import React, { useEffect, useState } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { safeFetchJson, safeJsonParse } from '../utils/safeJson';
import { PermissionPromptModal } from './PermissionPromptModal';

type GuideTabId = 'renting' | 'banking' | 'utilities' | 'household' | 'emergency';
type ToolId = 'bill_explainer' | 'rental_reader' | 'budget_planner' | 'step_guide' | 'scam_alert';

interface ChecklistItem {
  id: string;
  title: string;
  detail: string;
  guideTab: GuideTabId;
}

interface ToolResult {
  title: string;
  summary: string;
  keyFindings: string[];
  actionSteps: string[];
  warnings: string[];
  plannerTasksSuggestion: {
    title: string;
    category: string;
    priority: PlannerTask['priority'];
  }[];
  modelUsed?: string;
}

interface IndependenceJourneyViewProps {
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
  onDirtyChange: (dirty: boolean) => void;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

const CHECKLIST_STORAGE_KEY = 'ai_sahaayi_independence_checklist_v1';

const READINESS_ITEMS: ChecklistItem[] = [
  {
    id: 'ind-1',
    title: 'Keep a 3-Month Essential Emergency Buffer',
    detail: 'Track at least ₹5,000–₹15,000 (or 1 month rent + travel ticket back home) in a liquid account you alone control.',
    guideTab: 'banking',
  },
  {
    id: 'ind-2',
    title: 'Inspect Lease / PG Rules Before Paying Any Token',
    detail: 'Verify notice period (usually 1 month), deposit refund timeline, lock-in clauses, electricity sub-meter rate, and visitor rules in writing.',
    guideTab: 'renting',
  },
  {
    id: 'ind-3',
    title: 'Digital KYC, UPI Limit & Separate Primary Account',
    detail: 'Enable UPI app PIN lock, daily transfer caps, instant SMS bank alerts, and store Aadhaar/PAN on DigiLocker.',
    guideTab: 'banking',
  },
  {
    id: 'ind-4',
    title: 'Understand Monthly Utility Cycle & Official Portals',
    detail: 'Verify EB/electricity bill consumer number, water/Wi-Fi split rules, and LPG/induction safety before moving in.',
    guideTab: 'utilities',
  },
  {
    id: 'ind-5',
    title: 'Weekly 15-Minute Home & Pantry Plan',
    detail: 'Set a fixed Sunday grocery/laundry/meal-prep slot to avoid expensive daily food delivery burn.',
    guideTab: 'household',
  },
  {
    id: 'ind-6',
    title: 'Emergency First-Aid, Spare Key & Document Folder',
    detail: 'Keep a fire/medical/power-outage pouch, emergency prescription copies, and physical ID photocopies accessible.',
    guideTab: 'emergency',
  },
  {
    id: 'ind-7',
    title: 'Save Local Police Station, Hospital & Trusted Contacts',
    detail: 'Pin nearest 24×7 pharmacy, hospital, Women Police Station, and 112 / 181 / 1930 in phone favorites.',
    guideTab: 'emergency',
  },
  {
    id: 'ind-8',
    title: 'Verify Every Rental, Job, or Bill Link for Scam Red Flags',
    detail: 'Never scan a QR code or approve a UPI "Collect Request" to receive a deposit refund—receiving money never requires your PIN.',
    guideTab: 'banking',
  },
];

const GUIDES_DATA: Record<
  GuideTabId,
  {
    icon: string;
    heading: string;
    summary: string;
    pillars: { title: string; points: string[] }[];
    plannerSteps: string[];
  }
> = {
  renting: {
    icon: 'apartment',
    heading: 'A. Renting a House / PG Safely',
    summary: 'Practical checklist for visiting rooms, reading Indian rental/PG terms, and protecting your security deposit.',
    pillars: [
      {
        title: 'Physical & Safety Inspection',
        points: [
          'Check main door deadbolt, window grilles, street lighting at 8 PM, and working CCTV in common corridors.',
          'Test water pressure, bathroom drainage, geyser/AC earthing, mobile signal strength inside the room, and backup power.',
        ],
      },
      {
        title: 'Before Paying Advance / Token',
        points: [
          'Never transfer booking tokens to unverified brokers before visiting the property or video-calling the owner with ID proof.',
          'Insist on a written agreement/PG receipt mentioning monthly rent, per-unit electricity rate, notice period, and exact deductions.',
        ],
      },
    ],
    plannerSteps: [
      'List 5 questions for PG/flat owner (notice period, electricity rate, curfew, deposit refund)',
      'Take timestamped move-in photos/video of existing walls and appliances',
      'Save signed rental receipt and owner contact in personal vault',
    ],
  },
  banking: {
    icon: 'account_balance',
    heading: 'B. Banking, UPI & Money Control',
    summary: 'Clean account hygiene, student savings habits, and everyday digital payment protection.',
    pillars: [
      {
        title: 'Account & UPI Hygiene',
        points: [
          'Never share OTP, ATM PIN, CVV, or UPI PIN—you NEVER enter a UPI PIN to receive money or refunds.',
          'Turn off international online transactions unless actively traveling; keep SMS & email alerts active on every rupee.',
        ],
      },
      {
        title: 'Independent Money Allocation',
        points: [
          'Split income/allowance on Day 1: Fixed Essentials (50–60%), Future/Emergency Buffer (15–20%), Personal Growth & Comfort (20–30%).',
          'Track small recurring subscriptions (OTT, cloud, deliveries) once every 30 days.',
        ],
      },
    ],
    plannerSteps: [
      'Review UPI daily limit and disable unused auto-pay mandates',
      'Set automatic transfer of 10% allowance to emergency savings bucket',
      'Audit all monthly digital subscriptions',
    ],
  },
  utilities: {
    icon: 'bolt',
    heading: 'C. Utility Bills, Wi-Fi & Meters',
    summary: 'How to read Indian electricity slabs, broadband plans, and roommate utility splits fairly.',
    pillars: [
      {
        title: 'Understanding Electricity & PG Charges',
        points: [
          'Ask whether your meter is State EB domestic slab or commercial/sub-meter rate; take a photo of the sub-meter reading on Day 1.',
          'Pay bills only via official state electricity board portals, BBPS-verified bank apps, or official UPI apps—keep PDF receipts.',
        ],
      },
      {
        title: 'Gas, Water & Internet Safety',
        points: [
          'Check rubber gas pipe expiry date and turn off regulator valve before leaving home for >2 days.',
          'Set a strong WPA2/WPA3 router password and change default admin login on your Wi-Fi router.',
        ],
      },
    ],
    plannerSteps: [
      'Photograph initial electricity and water meter reading with date',
      'Verify official state EB consumer number and due date',
      'Create shared bill split sheet with flatmates if sharing expenses',
    ],
  },
  household: {
    icon: 'kitchen',
    heading: 'D. Calm Household Management',
    summary: 'Simple routines that keep shared flats or hostel rooms clean, affordable, and low-stress.',
    pillars: [
      {
        title: 'Smart Kitchen & Groceries',
        points: [
          'Stock 6 versatile staples (rice/atta, dal, oats, eggs/paneer, curd, seasonal veggies) so 15-minute meals stay cheaper than delivery.',
          'Rotate perishable produce at eye level; freeze extra ginger-garlic or boiled pulses for busy exam/work weeks.',
        ],
      },
      {
        title: 'Shared Space Fairness',
        points: [
          'Agree clearly with roommates on quiet hours, cleaning roster, shared staples vs personal groceries, and guest notice etiquette.',
        ],
      },
    ],
    plannerSteps: [
      'Set 30-minute Sunday grocery + laundry reset block',
      'Prepare 5-item emergency quick-meal list for exam/overtime nights',
    ],
  },
  emergency: {
    icon: 'health_and_safety',
    heading: 'E. Emergency Preparedness',
    summary: 'Offline backups, medical kits, and quick escalation when things go wrong unexpectedly.',
    pillars: [
      {
        title: 'Essential Emergency Grab Kit',
        points: [
          'Keep ₹1,000–₹2,000 cash in small notes, charged powerbank, spare glasses, basic fever/stomach/bandage kit, and sanitary supplies.',
          'Write down 3 family/friend phone numbers on paper inside your wallet in case your phone battery dies or is lost.',
        ],
      },
      {
        title: 'Who to Call in Emergencies',
        points: [
          '112 (Police/Medical/Fire ERSS) · 181 (Women Helpline) · 1930 (Cyber Financial Fraud — call within golden hour) · 14416 (Tele-MANAS).',
        ],
      },
    ],
    plannerSteps: [
      'Write 3 emergency contact numbers on a small card inside wallet',
      'Check expiry dates in basic first-aid pouch',
      'Configure trusted contacts in Safe Journey Companion',
    ],
  },
};

export const IndependenceJourneyView: React.FC<IndependenceJourneyViewProps> = ({
  language,
  onSaveResponse,
  onSendStepsToPlanner,
  onDirtyChange,
  onNavigate,
}) => {
  const ext = getExtText(language);
  const ind = ext.independence;
  const { cameraConsentExplained, requestCameraCheck } = usePreferences();

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const parsed = safeJsonParse<string[]>(localStorage.getItem(CHECKLIST_STORAGE_KEY), []);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeGuide, setActiveGuide] = useState<GuideTabId>('renting');
  const [activeTool, setActiveTool] = useState<ToolId>('bill_explainer');
  const [textInput, setTextInput] = useState('');
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileMimeType, setFileMimeType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileConsent, setFileConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResult | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const [showCamModal, setShowCamModal] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  useEffect(() => {
    onDirtyChange(Boolean(textInput.trim() || fileBase64));
    return () => onDirtyChange(false);
  }, [textInput, fileBase64, onDirtyChange]);

  const toggleChecklist = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File exceeds 5 MB limit. Please choose a smaller JPG, PNG, WEBP, or PDF.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFileBase64(reader.result);
        setFileMimeType(file.type || 'image/jpeg');
        setFileName(file.name);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runAiTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedFlag(false);
    if (!textInput.trim() && !fileBase64) {
      setErrorMsg('Please enter details or upload a bill/agreement photo or PDF.');
      return;
    }
    if (fileBase64 && !fileConsent) {
      setErrorMsg('Please confirm document analysis consent before uploading a document.');
      return;
    }

    setLoading(true);
    try {
      const { ok, data } = await safeFetchJson<ToolResult & { error?: string }>(
        '/api/independence/tool',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toolType: activeTool,
            textInput,
            ...(fileBase64 ? { fileBase64, fileMimeType, fileConsent } : {}),
            language,
          }),
        }
      );
      if (!ok) throw new Error(data.error || 'Could not analyze right now.');
      setResult(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach Independence AI service.');
    } finally {
      setLoading(false);
    }
  };

  const toolPlaceholders: Record<ToolId, string> = {
    bill_explainer:
      'Example: Electricity bill shows Fixed Charge ₹180 + Energy Charge ₹940 + Arrears ₹220 + sub-meter ₹11/unit...',
    rental_reader:
      'Paste PG or flat agreement clauses (deposit, lock-in, notice period, deductions, visitor rules)...',
    budget_planner:
      'Example: Monthly allowance ₹12,000 in Chennai, PG rent ₹6,500, bus pass ₹600, want ₹1,500 emergency savings...',
    step_guide:
      'Example: Moving to a new city alone for college/internship — what should I complete in Week 1?',
    scam_alert:
      'Paste suspicious WhatsApp/SMS offer, PG token request, or UPI link claim to check for red flags...',
  };

  const completionPct = Math.round((completedIds.length / READINESS_ITEMS.length) * 100);
  const currentGuide = GUIDES_DATA[activeGuide];

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Header */}
      <section className="rounded-2xl bg-gradient-to-br from-surface-container-low via-surface-container-lowest to-secondary-fixed/25 p-space-md md:p-space-lg shadow-sm border border-outline-variant/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold">
            <span className="material-symbols-outlined text-[16px]">home_work</span>
            <span>{ind.badge}</span>
          </div>
          <h1 className="font-headline-md text-headline-sm md:text-headline-md font-bold text-primary">
            {ind.title}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">{ind.subtitle}</p>
        </div>

        <div className="rounded-xl bg-surface-container-lowest p-4 border border-outline-variant/30 min-w-[230px]">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="font-label-sm text-label-sm font-bold text-primary">
              {ind.checklistTitle}
            </span>
            <span className="font-label-md text-label-md font-extrabold text-secondary">
              {completedIds.length}/{READINESS_ITEMS.length} {ind.checklistProgress}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
            <div
              className="h-full bg-secondary transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {completionPct}% Ready
            </span>
            {completedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompletedIds([])}
                className="font-label-sm text-label-sm text-on-surface-variant hover:text-error font-semibold"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 0/8 Interactive Readiness Checklist */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title-lg text-title-lg font-bold text-primary">
            {ind.checklistTitle} ({completedIds.length}/8)
          </h2>
          <button
            type="button"
            onClick={() =>
              onSendStepsToPlanner(
                READINESS_ITEMS.filter((i) => !completedIds.includes(i.id)).map((i) => ({
                  title: i.title,
                  category: 'financial',
                  priority: 'Important & Scheduled' as const,
                })),
                'financial',
                'Independence Readiness'
              )
            }
            disabled={completedIds.length === READINESS_ITEMS.length}
            className="px-3.5 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-50"
          >
            Send Pending to OpenPlanner
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {READINESS_ITEMS.map((item, idx) => {
            const checked = completedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all flex items-start gap-3 ${
                  checked
                    ? 'bg-secondary-fixed/30 border-secondary/40'
                    : 'bg-surface-container-low border-outline-variant/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleChecklist(item.id)}
                  aria-pressed={checked}
                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                    checked
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-lowest border border-outline-variant'
                  }`}
                >
                  {checked && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
                <div className="flex-1">
                  <button
                    type="button"
                    onClick={() => toggleChecklist(item.id)}
                    className={`text-left font-title-sm text-title-sm font-bold ${
                      checked ? 'line-through text-on-surface-variant' : 'text-primary'
                    }`}
                  >
                    {idx + 1}. {item.title}
                  </button>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {item.detail}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGuide(item.guideTab)}
                    className="mt-1.5 font-label-sm text-label-sm font-semibold text-secondary hover:underline"
                  >
                    Open related guide →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Practical Living Guides A-E */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-title-lg text-title-lg font-bold text-primary">{ind.guidesTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['renting', ind.guides.renting],
                ['banking', ind.guides.banking],
                ['utilities', ind.guides.utilities],
                ['household', ind.guides.household],
                ['emergency', ind.guides.emergency],
              ] as [GuideTabId, string][]
            ).map(([gid, label]) => (
              <button
                key={gid}
                type="button"
                onClick={() => setActiveGuide(gid)}
                className={`px-3.5 py-2 rounded-xl font-label-sm text-label-sm font-semibold transition-all ${
                  activeGuide === gid
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-surface-container-low space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[22px]">{currentGuide.icon}</span>
                <span>{currentGuide.heading}</span>
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                {currentGuide.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onSendStepsToPlanner(
                  currentGuide.plannerSteps,
                  activeGuide === 'emergency' ? 'safety' : 'financial',
                  currentGuide.heading
                )
              }
              className="px-3.5 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
            >
              Send Steps to OpenPlanner
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentGuide.pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/25 space-y-2"
              >
                <h4 className="font-title-sm text-title-sm font-bold text-primary">
                  {pillar.title}
                </h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  {pillar.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-1.5">
                      <span className="material-symbols-outlined text-[15px] text-secondary mt-0.5">
                        check_circle
                      </span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5 AI Tools */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-title-lg text-title-lg font-bold text-primary">{ind.toolsTitle}</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Educational guidance for bills, leases, budgets, city setup, and Indian cyber/rental scams.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('safe-journey')}
            className="px-3 py-1.5 rounded-lg bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
          >
            Open Safe Journey Companion
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['bill_explainer', ind.tools.bill, 'receipt_long'],
              ['rental_reader', ind.tools.rental, 'description'],
              ['budget_planner', ind.tools.budget, 'savings'],
              ['step_guide', ind.tools.stepGuide, 'checklist'],
              ['scam_alert', ind.tools.scam, 'gpp_maybe'],
            ] as [ToolId, string, string][]
          ).map(([tid, label, icon]) => (
            <button
              key={tid}
              type="button"
              onClick={() => {
                setActiveTool(tid);
                setResult(null);
                setErrorMsg(null);
              }}
              className={`px-3.5 py-2 rounded-xl font-label-sm text-label-sm font-semibold flex items-center gap-1.5 transition-all ${
                activeTool === tid
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={runAiTool} className="space-y-4">
          <textarea
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            rows={4}
            placeholder={toolPlaceholders[activeTool]}
            className="w-full rounded-xl bg-surface-container-low p-4 font-body-md text-body-md text-on-surface focus:outline-2 focus:outline-primary"
          />

          {(activeTool === 'bill_explainer' || activeTool === 'rental_reader') && (
            <div className="p-4 rounded-xl bg-surface-container-low space-y-3 border border-outline-variant/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary font-label-sm text-label-sm font-semibold cursor-pointer border border-outline-variant/40 inline-flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[17px]">upload_file</span>
                    <span>Upload Bill / Agreement (JPG, PNG, WEBP, PDF ≤ 5MB)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleFilePick}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!cameraConsentExplained) setShowCamModal(true);
                      else void requestCameraCheck();
                    }}
                    className="px-3 py-2 rounded-xl bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-semibold"
                  >
                    Camera Permission Info
                  </button>
                </div>
                {fileName && (
                  <div className="flex items-center gap-2 text-secondary font-label-sm text-label-sm font-semibold">
                    <span>Attached: {fileName}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFileBase64(null);
                        setFileMimeType(null);
                        setFileName(null);
                        setFileConsent(false);
                      }}
                      className="text-error hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {fileBase64 && (
                <label className="flex items-start gap-2 font-body-sm text-body-sm text-on-surface cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fileConsent}
                    onChange={(e) => setFileConsent(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    I explicitly consent to sending this uploaded document snippet to AI Sahaayi for
                    reading and explanation. Files are not stored permanently by AI Sahaayi.
                  </span>
                </label>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container disabled:opacity-60 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[18px]">
                    progress_activity
                  </span>
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                  <span>Run AI Analyzer</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTextInput('');
                setFileBase64(null);
                setFileName(null);
                setResult(null);
                setErrorMsg(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
            >
              Clear
            </button>
          </div>
        </form>

        {result && (
          <div className="p-5 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-title-md text-title-md font-bold text-primary">{result.title}</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSaveResponse(
                      result.title,
                      'Independence Journey',
                      `${result.summary}\n\nKey Findings:\n- ${result.keyFindings.join('\n- ')}\n\nAction Steps:\n- ${result.actionSteps.join('\n- ')}`
                    );
                    setSavedFlag(true);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                >
                  {savedFlag ? 'Saved to Vault' : 'Save to Vault'}
                </button>
                {result.plannerTasksSuggestion?.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onSendStepsToPlanner(
                        result.plannerTasksSuggestion,
                        activeTool === 'scam_alert' ? 'safety' : 'financial',
                        result.title
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                  >
                    Send Tasks to OpenPlanner
                  </button>
                )}
              </div>
            </div>

            <p className="font-body-md text-body-md text-on-surface">{result.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-surface-container-lowest space-y-2">
                <h4 className="font-title-sm text-title-sm font-bold text-primary">Key Findings</h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  {result.keyFindings.map((k, i) => (
                    <li key={i}>• {k}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-lowest space-y-2">
                <h4 className="font-title-sm text-title-sm font-bold text-primary">Action Steps</h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface-variant">
                  {result.actionSteps.map((s, i) => (
                    <li key={i}>✓ {s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {result.warnings?.length > 0 && (
              <div className="p-3.5 rounded-xl bg-error-container/70 text-on-error-container font-body-sm text-body-sm space-y-1">
                <p className="font-bold">Important Cautions (Not Legal Advice):</p>
                {result.warnings.map((w, i) => (
                  <p key={i}>• {w}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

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
