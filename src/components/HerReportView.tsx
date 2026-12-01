import React, { useEffect, useState } from 'react';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import {
  clearLocalEncryptionKey,
  decryptSensitiveText,
  encryptSensitiveText,
} from '../utils/clientCrypto';
import { safeFetchJson, safeJsonParse } from '../utils/safeJson';

type HerReportTab =
  | 'actionPlan'
  | 'evidence'
  | 'socialGuides'
  | 'govPortal'
  | 'complaintDraft'
  | 'nextStep'
  | 'history';

interface ActionStepItem {
  stepNumber: number;
  actionTitle: string;
  simpleExplanation: string;
  officialWebsite: string;
  helplineNumber: string;
  evidenceRequired: string;
}

interface ActionPlanResponse {
  overview: string;
  urgencyLevel: string;
  explanation: string;
  steps: ActionStepItem[];
  immediateHelplines: string[];
}

interface EvidenceEntry {
  id: string;
  timestamp: string;
  category: string;
  evidenceType: string;
  summary: string;
  referenceUrlOrHandle: string;
}

interface CaseRecord {
  id: string;
  title: string;
  category: string;
  portalRefId: string;
  status: 'Drafting' | 'Filed on NCRP' | 'Platform Review' | 'Police Follow-up' | 'Resolved';
  notes: string;
  updatedAt: string;
}

interface EncryptedVaultPayload {
  evidence: EvidenceEntry[];
  cases: CaseRecord[];
}

interface HerReportViewProps {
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
  onNavigate: (page: PageId) => void;
  onQuickExit: () => void;
}

const VAULT_STORAGE_KEY = 'ai_sahaayi_herreport_encrypted_v1';

const HARASSMENT_CATEGORIES = [
  'Cyberstalking & Persistent Monitoring',
  'Non-Consensual Intimate Imagery / Morphed Photos',
  'Online Blackmail / Sextortion',
  'Impersonation / Fake Social Profiles',
  'Financial / UPI / Job Offer Cyber Fraud',
  'Online Bullying, Trolling & Doxxing',
  'Workplace or Campus Digital Harassment',
  'Deepfake Video or AI Voice Cloning',
  'Romance / Catfishing & Trust Manipulation',
  'Hacked Account / Device Takeover',
];

const SOCIAL_GUIDES = [
  {
    platform: 'Instagram',
    url: 'https://help.instagram.com/165828726894770',
    steps: [
      'Screenshot the profile URL (`...` → Copy Profile URL) and offending DMs/comments before blocking.',
      'Tap `...` on the profile or message → Report → select Harassment, Impersonation, or Intimate Images without consent.',
      'Turn on Hidden Words, Limits, and Restrict/Block in Privacy Settings; enable Authenticator 2FA.',
    ],
  },
  {
    platform: 'WhatsApp',
    url: 'https://faq.whatsapp.com/1142481766359885',
    steps: [
      'Screenshot the chat showing the sender’s phone number with country code (`+91...`) and timestamps.',
      'Open chat → Contact Info → Report Contact (forwards recent messages to WhatsApp moderation) then Block.',
      'Enable Two-Step Verification PIN and restrict Groups/Last Seen/Profile Photo to My Contacts.',
    ],
  },
  {
    platform: 'Facebook',
    url: 'https://www.facebook.com/help/181495968648557',
    steps: [
      'Copy exact post/profile permalink before blocking.',
      'Use `...` → Find Support or Report Profile/Post (select Fake Account or Harassment).',
      'Lock your profile from Settings and review active login sessions.',
    ],
  },
  {
    platform: 'Snapchat',
    url: 'https://help.snapchat.com/hc/en-us/articles/7012399221652',
    steps: [
      'Use another phone to photograph disappearing chats/snaps if needed so you do not lose proof.',
      'Press and hold message or profile → Report → Harassment/Blackmail.',
      'Restrict Contact Me & Quick Add to Friends Only.',
    ],
  },
  {
    platform: 'Telegram',
    url: 'https://telegram.org/faq#q-there-is-illegal-content-on-telegram-how-do-i-take-it-down',
    steps: [
      'Capture username (`@handle`), message links, and channel invite URLs first.',
      'Forward abusive messages or email `abuse@telegram.org` with links and evidence.',
      'Hide your phone number (`Nobody` in Privacy & Security) and set Two-Step Verification password.',
    ],
  },
  {
    platform: 'YouTube',
    url: 'https://support.google.com/youtube/answer/2802268',
    steps: [
      'Copy full video/channel URLs and exact timestamps where private identity or harassment appears.',
      'Click `...` → Report User / Privacy Complaint Process to request non-consensual content removal.',
    ],
  },
];

const NCRP_STEPS = [
  'Visit the official Government of India portal https://cybercrime.gov.in (verify exact `.gov.in` domain) or call 1930 for urgent financial loss.',
  'Read the disclaimer and click "File a Complaint". For women/child-related non-financial harassment, you may use the "Report Cyber Crime Related to Women/Children" option (supports anonymous reporting).',
  'Verify with an OTP (if filing Trackable complaint) and select your State/UT, District, and Incident Date/Time.',
  'Choose Category (e.g., Cyber Bullying / Stalking / Sextortion / Impersonation / Financial Fraud) and Sub-Category accurately.',
  'Paste your chronological factual description (drafted below) without guessing missing facts, plus Suspect Handle / URL / Phone / Transaction ID.',
  'Upload clear screenshots/PDF evidence under the allowed file size limits without cropping timestamps or sender IDs.',
  'Preview, Submit, and immediately save the official Acknowledgement Number in your HERReport Private Case History for police/NCRP follow-up.',
];

export const HerReportView: React.FC<HerReportViewProps> = ({
  language,
  onSaveResponse,
  onSendStepsToPlanner,
  onDirtyChange,
  onQuickExit,
}) => {
  const ext = getExtText(language);
  const hr = ext.herReport;

  const [activeTab, setActiveTab] = useState<HerReportTab>('actionPlan');
  const [helpOpen, setHelpOpen] = useState(false);

  // Plan inputs & interactive step state
  const [selectedCategory, setSelectedCategory] = useState(HARASSMENT_CATEGORIES[0]);
  const [platform, setPlatform] = useState('Instagram / WhatsApp');
  const [details, setDetails] = useState('');
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [planData, setPlanData] = useState<ActionPlanResponse | null>(null);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [completedStepNums, setCompletedStepNums] = useState<number[]>([]);
  const [stepExplainText, setStepExplainText] = useState<string | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);

  // Encrypted local vault state (Evidence + Case History)
  const [vaultReady, setVaultReady] = useState(false);
  const [evidenceList, setEvidenceList] = useState<EvidenceEntry[]>([]);
  const [caseList, setCaseList] = useState<CaseRecord[]>([]);

  // Evidence form
  const [evType, setEvType] = useState('Screenshot');
  const [evRef, setEvRef] = useState('');
  const [evSummary, setEvSummary] = useState('');

  // Draft generator
  const [reporterName, setReporterName] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [suspectInfo, setSuspectInfo] = useState('');
  const [financialLoss, setFinancialLoss] = useState('');
  const [facts, setFacts] = useState('');
  const [reliefRequested, setReliefRequested] = useState(
    'Immediate content takedown, suspect investigation, and account tracing.'
  );
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');
  const [draftChecklist, setDraftChecklist] = useState<string[]>([]);
  const [draftPortalNote, setDraftPortalNote] = useState('');
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [draftCopied, setDraftCopied] = useState(false);

  // Next-step navigator
  const [updateText, setUpdateText] = useState('');
  const [nextStepResult, setNextStepResult] = useState<ActionPlanResponse | null>(null);
  const [nextStepLoading, setNextStepLoading] = useState(false);

  // Case history form
  const [caseTitle, setCaseTitle] = useState('');
  const [caseRefId, setCaseRefId] = useState('');
  const [caseStatus, setCaseStatus] = useState<CaseRecord['status']>('Drafting');
  const [caseNotes, setCaseNotes] = useState('');

  // Load encrypted vault on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = localStorage.getItem(VAULT_STORAGE_KEY);
        if (raw) {
          const decrypted = await decryptSensitiveText(raw);
          const parsed = safeJsonParse<EncryptedVaultPayload>(decrypted, {
            evidence: [],
            cases: [],
          });
          if (mounted) {
            setEvidenceList(Array.isArray(parsed.evidence) ? parsed.evidence : []);
            setCaseList(Array.isArray(parsed.cases) ? parsed.cases : []);
          }
        }
      } catch {
        // ignore decrypt error
      } finally {
        if (mounted) setVaultReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Encrypt & save vault on change
  useEffect(() => {
    if (!vaultReady) return;
    let active = true;
    (async () => {
      const payload: EncryptedVaultPayload = {
        evidence: evidenceList,
        cases: caseList,
      };
      const cipher = await encryptSensitiveText(JSON.stringify(payload));
      if (active) {
        try {
          localStorage.setItem(VAULT_STORAGE_KEY, cipher);
        } catch {
          // ignore
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [evidenceList, caseList, vaultReady]);

  useEffect(() => {
    onDirtyChange(Boolean(details.trim() || facts.trim() || draftBody.trim() || evSummary.trim()));
    return () => onDirtyChange(false);
  }, [details, facts, draftBody, evSummary, onDirtyChange]);

  const generatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlanError(null);
    setStepExplainText(null);
    setPlanLoading(true);
    try {
      const { ok, data } = await safeFetchJson<ActionPlanResponse & { error?: string }>(
        '/api/herreport/plan',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'plan',
            category: selectedCategory,
            platform,
            details:
              details.trim() || `User selected category: ${selectedCategory} on ${platform}.`,
            language,
          }),
        }
      );
      if (!ok) throw new Error(data.error || 'Could not generate HERReport plan.');
      setPlanData(data);
      setActiveStepIdx(0);
      setCompletedStepNums([]);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to generate plan.');
    } finally {
      setPlanLoading(false);
    }
  };

  const explainActiveStep = async (stepTitle: string) => {
    setExplainLoading(true);
    setStepExplainText(null);
    try {
      const { ok, data } = await safeFetchJson<ActionPlanResponse & { error?: string }>(
        '/api/herreport/plan',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'explain',
            category: selectedCategory,
            platform,
            currentStepTitle: stepTitle,
            details,
            language,
          }),
        }
      );
      if (!ok) throw new Error(data.error || 'Unable to explain step.');
      setStepExplainText(data.explanation || data.overview || '');
    } catch (err) {
      setStepExplainText(err instanceof Error ? err.message : 'Could not load explanation.');
    } finally {
      setExplainLoading(false);
    }
  };

  const requestNextStepGuidance = async (promptNote?: string) => {
    setNextStepLoading(true);
    setActiveTab('nextStep');
    try {
      const { ok, data } = await safeFetchJson<ActionPlanResponse & { error?: string }>(
        '/api/herreport/plan',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'next_step',
            category: selectedCategory,
            platform,
            completedSteps: completedStepNums,
            details: promptNote || updateText || details,
            language,
          }),
        }
      );
      if (ok) setNextStepResult(data);
    } finally {
      setNextStepLoading(false);
    }
  };

  const generateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setDraftError(null);
    if (!facts.trim()) {
      setDraftError('Please enter your factual timeline before generating a complaint draft.');
      return;
    }
    setDraftLoading(true);
    try {
      const { ok, data } = await safeFetchJson<{
        subject?: string;
        complaintBody?: string;
        evidenceChecklist?: string[];
        officialPortalNote?: string;
        error?: string;
      }>('/api/herreport/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedCategory,
          platform,
          incidentDate,
          suspectInfo,
          facts,
          financialLoss,
          reliefRequested,
          reporterName,
          language,
        }),
      });
      if (!ok) throw new Error(data.error || 'Unable to generate draft.');
      setDraftSubject(data.subject || '');
      setDraftBody(data.complaintBody || '');
      setDraftChecklist(Array.isArray(data.evidenceChecklist) ? data.evidenceChecklist : []);
      setDraftPortalNote(data.officialPortalNote || '');
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Failed to generate complaint draft.');
    } finally {
      setDraftLoading(false);
    }
  };

  const addEvidenceEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evSummary.trim()) return;
    setEvidenceList((prev) => [
      {
        id: `ev-${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN'),
        category: selectedCategory,
        evidenceType: evType,
        referenceUrlOrHandle: evRef.trim(),
        summary: evSummary.trim(),
      },
      ...prev,
    ]);
    setEvRef('');
    setEvSummary('');
  };

  const exportEvidenceDossier = (format: 'txt' | 'json') => {
    const content =
      format === 'json'
        ? JSON.stringify({ generatedAt: new Date().toISOString(), evidenceList }, null, 2)
        : [
            'HERReport AI — Private Evidence Log Export',
            `Generated: ${new Date().toLocaleString('en-IN')}`,
            'Note: Verify all details before uploading to https://cybercrime.gov.in.',
            '',
            ...evidenceList.map(
              (ev, i) =>
                `${i + 1}. [${ev.timestamp}] (${ev.evidenceType}) ${ev.category}\n   Ref/Handle: ${ev.referenceUrlOrHandle || 'N/A'}\n   Summary: ${ev.summary}\n`
            ),
          ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `herreport-evidence-dossier.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadDraftTxt = () => {
    const text = `Subject: ${draftSubject}\n\n${draftBody}\n\n${draftPortalNote}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'herreport-complaint-draft.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const addCaseRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitle.trim()) return;
    setCaseList((prev) => [
      {
        id: `case-${Date.now()}`,
        title: caseTitle.trim(),
        category: selectedCategory,
        portalRefId: caseRefId.trim() || 'Pending NCRP ID',
        status: caseStatus,
        notes: caseNotes.trim(),
        updatedAt: new Date().toLocaleString('en-IN'),
      },
      ...prev,
    ]);
    setCaseTitle('');
    setCaseRefId('');
    setCaseNotes('');
  };

  const wipeEncryptedVault = () => {
    setEvidenceList([]);
    setCaseList([]);
    clearLocalEncryptionKey();
    try {
      localStorage.removeItem(VAULT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const currentStep = planData?.steps?.[activeStepIdx];

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-[#faf5ff] via-[#fff1f2]/40 to-surface py-space-lg px-gutter">
      <div className="max-w-7xl mx-auto space-y-space-lg">
        {/* Hero Header — Lavender / Soft Pink / Deep Purple Brand */}
        <section className="rounded-3xl bg-gradient-to-br from-[#f3e8ff] via-white to-[#fce7f3] p-space-md md:p-space-lg shadow-sm border border-[#e9d5ff] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#3d0067] text-white font-label-sm text-label-sm font-bold">
              <span className="material-symbols-outlined text-[16px]">gavel</span>
              <span>{hr.tagline}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#93000a] text-white font-label-sm text-label-sm font-bold flex items-center gap-1.5 shadow-sm"
              >
                <span className="material-symbols-outlined text-[17px]">emergency</span>
                <span>{hr.getHelpNow}</span>
              </button>
              <button
                type="button"
                onClick={onQuickExit}
                className="px-4 py-2 rounded-xl bg-white text-[#3d0067] border border-[#d8b4fe] hover:bg-[#3d0067] hover:text-white font-label-sm text-label-sm font-bold flex items-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[17px]">logout</span>
                <span>{hr.quickExit}</span>
              </button>
            </div>
          </div>

          <h1 className="font-headline-md text-headline-sm md:text-headline-lg font-bold text-[#3d0067]">
            {hr.title}
          </h1>
          <p className="font-body-md text-body-md text-[#4a3556] max-w-4xl">{hr.subtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-white/85 border border-[#e9d5ff] font-body-sm text-body-sm text-[#3d0067] flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">info</span>
              <span>{hr.portalHonesty}</span>
            </div>
            <div className="p-3 rounded-xl bg-white/85 border border-[#fbcfe8] font-body-sm text-body-sm text-[#581c87] flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">lock</span>
              <span>{hr.legalDisclaimer}</span>
            </div>
          </div>
        </section>

        {/* Category Selector (10 Cyber Harassment Categories) */}
        <section className="rounded-2xl bg-white p-space-md shadow-sm border border-[#e9d5ff] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title-md text-title-md font-bold text-[#3d0067]">
              10 Cyber Harassment & Digital Safety Categories
            </h2>
            <span className="font-label-sm text-label-sm text-[#6b21a8] font-semibold">
              AES-GCM Local Vault Active
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {HARASSMENT_CATEGORIES.map((cat, i) => {
              const selected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`p-2.5 rounded-xl text-left font-label-sm text-label-sm font-semibold border transition-all ${
                    selected
                      ? 'bg-[#3d0067] text-white border-[#3d0067] shadow-sm'
                      : 'bg-[#faf5ff] text-[#3d0067] border-[#e9d5ff] hover:border-[#9333ea]'
                  }`}
                >
                  <span className="opacity-75 mr-1">0{i + 1 === 10 ? '' : ''}{i + 1}.</span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7 HERReport Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['actionPlan', hr.tabs.actionPlan, 'looks_one'],
              ['evidence', hr.tabs.evidence, 'folder_managed'],
              ['socialGuides', hr.tabs.socialGuides, 'share'],
              ['govPortal', hr.tabs.govPortal, 'account_balance'],
              ['complaintDraft', hr.tabs.complaintDraft, 'edit_document'],
              ['nextStep', hr.tabs.nextStep, 'explore'],
              ['history', hr.tabs.history, 'history'],
            ] as [HerReportTab, string, string][]
          ).map(([tid, label, icon]) => (
            <button
              key={tid}
              type="button"
              onClick={() => setActiveTab(tid)}
              className={`px-3.5 py-2.5 rounded-xl font-label-md text-label-md font-semibold flex items-center gap-1.5 transition-all ${
                activeTab === tid
                  ? 'bg-[#3d0067] text-white shadow-md'
                  : 'bg-white text-[#3d0067] border border-[#e9d5ff] hover:bg-[#f3e8ff]'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: ONE-STEP-AT-A-TIME ACTION PLAN */}
        {activeTab === 'actionPlan' && (
          <section className="rounded-2xl bg-white p-space-md shadow-sm border border-[#e9d5ff] space-y-5">
            <form onSubmit={generatePlan} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                    Platform Involved
                  </span>
                  <input
                    type="text"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    placeholder="Instagram, WhatsApp, UPI app, Email..."
                    className="w-full rounded-xl bg-[#faf5ff] px-3.5 py-2.5 border border-[#e9d5ff] font-body-sm text-body-sm"
                  />
                </label>
                <label className="md:col-span-2 space-y-1">
                  <span className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                    Briefly describe what is happening (calmly, without pressure)
                  </span>
                  <input
                    type="text"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Example: An unknown account is threatening to circulate edited photos unless I reply..."
                    className="w-full rounded-xl bg-[#faf5ff] px-3.5 py-2.5 border border-[#e9d5ff] font-body-sm text-body-sm"
                  />
                </label>
              </div>

              {planError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
                  {planError}
                </div>
              )}

              <button
                type="submit"
                disabled={planLoading}
                className="px-5 py-2.5 rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-semibold hover:bg-[#581c87] disabled:opacity-60 flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {planLoading ? 'progress_activity' : 'auto_awesome'}
                </span>
                <span>
                  {planLoading
                    ? 'Building Calm Step-by-Step Plan...'
                    : 'Generate One-Step-at-a-Time Action Plan'}
                </span>
              </button>
            </form>

            {planData && planData.steps?.length > 0 && currentStep && (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-[#faf5ff] to-[#fce7f3]/45 border border-[#d8b4fe] space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-1 rounded-full bg-[#3d0067] text-white font-label-sm text-label-sm font-bold">
                      Step {activeStepIdx + 1} of {planData.steps.length} · {planData.urgencyLevel}
                    </span>
                    <p className="font-body-sm text-body-sm text-[#4a3556] mt-2">
                      {planData.overview}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeStepIdx === 0}
                      onClick={() => {
                        setActiveStepIdx((i) => Math.max(0, i - 1));
                        setStepExplainText(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#d8b4fe] text-[#3d0067] font-label-sm text-label-sm font-semibold disabled:opacity-40"
                    >
                      ← Prev Step
                    </button>
                    <button
                      type="button"
                      disabled={activeStepIdx >= planData.steps.length - 1}
                      onClick={() => {
                        setActiveStepIdx((i) => Math.min(planData.steps.length - 1, i + 1));
                        setStepExplainText(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#d8b4fe] text-[#3d0067] font-label-sm text-label-sm font-semibold disabled:opacity-40"
                    >
                      Next Step →
                    </button>
                  </div>
                </div>

                {/* Progress Strip */}
                <div className="flex gap-1.5">
                  {planData.steps.map((s, idx) => {
                    const done = completedStepNums.includes(s.stepNumber || idx + 1);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setActiveStepIdx(idx);
                          setStepExplainText(null);
                        }}
                        className={`flex-1 h-2.5 rounded-full transition-all ${
                          idx === activeStepIdx
                            ? 'bg-[#3d0067]'
                            : done
                              ? 'bg-[#2e6b58]'
                              : 'bg-[#e9d5ff]'
                        }`}
                        title={`Step ${idx + 1}: ${s.actionTitle}`}
                      />
                    );
                  })}
                </div>

                {/* Single Active Step Card */}
                <div className="p-5 rounded-2xl bg-white border border-[#d8b4fe] shadow-sm space-y-4">
                  <h3 className="font-headline-sm text-title-lg font-bold text-[#3d0067]">
                    {currentStep.actionTitle}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                    {currentStep.simpleExplanation}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-body-sm font-body-sm">
                    <div className="p-3 rounded-xl bg-[#faf5ff]">
                      <p className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                        Official Website
                      </p>
                      <p className="mt-0.5 break-all">{currentStep.officialWebsite}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#faf5ff]">
                      <p className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                        Helpline Number
                      </p>
                      <p className="mt-0.5 font-bold">{currentStep.helplineNumber}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#faf5ff]">
                      <p className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                        Evidence Required
                      </p>
                      <p className="mt-0.5">{currentStep.evidenceRequired}</p>
                    </div>
                  </div>

                  {/* Required 4 Interactive Buttons */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const num = currentStep.stepNumber || activeStepIdx + 1;
                        setCompletedStepNums((prev) =>
                          prev.includes(num) ? prev : [...prev, num]
                        );
                        if (activeStepIdx < planData.steps.length - 1) {
                          setActiveStepIdx((i) => i + 1);
                          setStepExplainText(null);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#2e6b58] text-white font-label-sm text-label-sm font-bold"
                    >
                      {completedStepNums.includes(currentStep.stepNumber || activeStepIdx + 1)
                        ? hr.stepButtons.completed
                        : hr.stepButtons.markCompleted}
                    </button>

                    <button
                      type="button"
                      disabled={explainLoading}
                      onClick={() => void explainActiveStep(currentStep.actionTitle)}
                      className="px-4 py-2 rounded-xl bg-[#f3e8ff] text-[#3d0067] font-label-sm text-label-sm font-bold"
                    >
                      {explainLoading ? 'Explaining...' : hr.stepButtons.explainStep}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void requestNextStepGuidance(
                          `Just completed/viewed: ${currentStep.actionTitle}. Guide my next step.`
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#3d0067] text-white font-label-sm text-label-sm font-bold"
                    >
                      {hr.stepButtons.whatNext}
                    </button>

                    <button
                      type="button"
                      onClick={() => setHelpOpen(true)}
                      className="px-4 py-2 rounded-xl bg-[#93000a] text-white font-label-sm text-label-sm font-bold"
                    >
                      {hr.stepButtons.immediateHelp}
                    </button>
                  </div>

                  {stepExplainText && (
                    <div className="p-4 rounded-xl bg-[#f3e8ff] text-[#3d0067] font-body-sm text-body-sm whitespace-pre-wrap">
                      <strong>Simple Step Guide:</strong> {stepExplainText}
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onSendStepsToPlanner(
                        planData.steps.map((s) => ({
                          title: s.actionTitle,
                          category: 'safety',
                          priority: 'Urgent & Important' as const,
                        })),
                        'safety',
                        'HERReport Action Plan'
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-white border border-[#3d0067] text-[#3d0067] font-label-sm text-label-sm font-bold"
                  >
                    Send All Steps to OpenPlanner
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: ENCRYPTED EVIDENCE & TIMELINE */}
        {activeTab === 'evidence' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
            <form
              onSubmit={addEvidenceEntry}
              className="lg:col-span-5 rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-4"
            >
              <h2 className="font-title-md text-title-md font-bold text-[#3d0067]">
                Encrypted Evidence Timeline (On-Device AES-GCM)
              </h2>
              <p className="font-body-sm text-body-sm text-[#4a3556]">
                Entries are encrypted inside your browser before saving to localStorage so screenshots’ metadata, URLs, and dates stay under your control.
              </p>

              <label className="block space-y-1">
                <span className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                  Evidence Type
                </span>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value)}
                  className="w-full rounded-xl bg-[#faf5ff] px-3 py-2.5 border border-[#e9d5ff]"
                >
                  <option>Screenshot</option>
                  <option>Profile / Post URL</option>
                  <option>Phone Number / Handle</option>
                  <option>UPI / Bank TXN ID</option>
                  <option>Threat Message Text</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                  URL / Username / TXN Reference
                </span>
                <input
                  type="text"
                  value={evRef}
                  onChange={(e) => setEvRef(e.target.value)}
                  placeholder="https://..., @username, +91..."
                  className="w-full rounded-xl bg-[#faf5ff] px-3 py-2.5 border border-[#e9d5ff]"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                  Incident Summary (What happened & date/time)
                </span>
                <textarea
                  rows={3}
                  value={evSummary}
                  onChange={(e) => setEvSummary(e.target.value)}
                  placeholder="Record exact date, time, handle, and words received without deleting original chat..."
                  className="w-full rounded-xl bg-[#faf5ff] px-3 py-2.5 border border-[#e9d5ff]"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-bold"
              >
                Encrypt & Save Evidence Entry
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-title-md text-title-md font-bold text-[#3d0067]">
                  Logged Timeline ({evidenceList.length})
                </h3>
                {evidenceList.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => exportEvidenceDossier('txt')}
                      className="px-3 py-1.5 rounded-lg bg-[#f3e8ff] text-[#3d0067] font-label-sm text-label-sm font-bold"
                    >
                      Download .TXT Dossier
                    </button>
                    <button
                      type="button"
                      onClick={() => exportEvidenceDossier('json')}
                      className="px-3 py-1.5 rounded-lg bg-[#f3e8ff] text-[#3d0067] font-label-sm text-label-sm font-bold"
                    >
                      Download .JSON
                    </button>
                  </div>
                )}
              </div>

              {evidenceList.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant py-6 text-center">
                  No encrypted entries logged yet. Never delete original threatening chats before capturing URLs and full-screen screenshots.
                </p>
              ) : (
                <div className="space-y-3">
                  {evidenceList.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-xl bg-[#faf5ff] border border-[#e9d5ff] flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-[#3d0067] text-white font-label-sm text-label-sm font-bold">
                            {ev.evidenceType}
                          </span>
                          <span className="font-label-sm text-label-sm text-[#6b21a8] font-semibold">
                            {ev.timestamp}
                          </span>
                        </div>
                        <p className="font-body-sm text-body-sm font-semibold text-[#3d0067]">
                          {ev.category}
                        </p>
                        {ev.referenceUrlOrHandle && (
                          <p className="font-label-sm text-label-sm text-on-surface-variant break-all">
                            Ref: {ev.referenceUrlOrHandle}
                          </p>
                        )}
                        <p className="font-body-sm text-body-sm text-on-surface">{ev.summary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEvidenceList((prev) => prev.filter((item) => item.id !== ev.id))
                        }
                        className="text-error font-label-sm text-label-sm font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 3: SOCIAL REPORTING GUIDES */}
        {activeTab === 'socialGuides' && (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {SOCIAL_GUIDES.map((g) => (
              <div
                key={g.platform}
                className="rounded-2xl bg-white p-5 border border-[#e9d5ff] shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <h3 className="font-title-md text-title-md font-bold text-[#3d0067]">
                    {g.platform} Reporting Steps
                  </h3>
                  <ul className="space-y-2 font-body-sm text-body-sm text-on-surface-variant">
                    {g.steps.map((s, idx) => (
                      <li key={idx}>
                        <strong>{idx + 1}.</strong> {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#f3e8ff] text-[#3d0067] font-label-sm text-label-sm font-bold hover:bg-[#3d0067] hover:text-white transition-colors"
                >
                  <span>Open Official {g.platform} Safety Help</span>
                  <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                </a>
              </div>
            ))}
          </section>
        )}

        {/* TAB 4: CYBERCRIME.GOV.IN 7-STEP PORTAL WALKTHROUGH */}
        {activeTab === 'govPortal' && (
          <section className="rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-title-lg text-title-lg font-bold text-[#3d0067]">
                  Official cybercrime.gov.in 7-Step Reporting Guide
                </h2>
                <p className="font-body-sm text-body-sm text-[#4a3556] mt-1">
                  {hr.portalHonesty}
                </p>
              </div>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-bold inline-flex items-center gap-1.5"
              >
                <span>Open cybercrime.gov.in</span>
                <span className="material-symbols-outlined text-[17px]">open_in_new</span>
              </a>
            </div>

            <div className="space-y-2.5">
              {NCRP_STEPS.map((step, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl bg-[#faf5ff] border border-[#e9d5ff] flex items-start gap-3"
                >
                  <span className="w-7 h-7 rounded-full bg-[#3d0067] text-white font-label-sm text-label-sm font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <p className="font-body-md text-body-md text-on-surface">{step}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: FACTUAL AI COMPLAINT DRAFT GENERATOR */}
        {activeTab === 'complaintDraft' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
            <form
              onSubmit={generateDraft}
              className="lg:col-span-5 rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-3"
            >
              <h2 className="font-title-md text-title-md font-bold text-[#3d0067]">
                Factual Complaint Draft Generator
              </h2>
              <p className="font-body-sm text-body-sm text-[#4a3556]">
                Uses ONLY the facts you provide. Missing dates, IDs, or handles remain bracketed placeholders—never invented.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Your Name (or leave blank for Anonymous)"
                  className="rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff] font-body-sm text-body-sm"
                />
                <input
                  type="text"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  placeholder="Date & Time of Incident"
                  className="rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff] font-body-sm text-body-sm"
                />
              </div>

              <input
                type="text"
                value={suspectInfo}
                onChange={(e) => setSuspectInfo(e.target.value)}
                placeholder="Suspect Handle / URL / Phone / UPI ID (if known)"
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff] font-body-sm text-body-sm"
              />

              <input
                type="text"
                value={financialLoss}
                onChange={(e) => setFinancialLoss(e.target.value)}
                placeholder="Financial Loss Amount in INR (if any, else None)"
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff] font-body-sm text-body-sm"
              />

              <textarea
                rows={4}
                value={facts}
                onChange={(e) => setFacts(e.target.value)}
                placeholder="Write chronological facts only (e.g., On 12 Nov at 9:15 PM, handle @xyz messaged me threatening...)..."
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff] font-body-sm text-body-sm"
              />

              <input
                type="text"
                value={reliefRequested}
                onChange={(e) => setReliefRequested(e.target.value)}
                placeholder="Relief / Action Requested"
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff] font-body-sm text-body-sm"
              />

              {draftError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
                  {draftError}
                </div>
              )}

              <button
                type="submit"
                disabled={draftLoading}
                className="w-full py-2.5 rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-bold disabled:opacity-60"
              >
                {draftLoading ? 'Drafting Factual Complaint...' : 'Generate Factual Draft'}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-title-md text-title-md font-bold text-[#3d0067]">
                  Editable Complaint Draft
                </h3>
                {draftBody && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(`Subject: ${draftSubject}\n\n${draftBody}`);
                        setDraftCopied(true);
                        setTimeout(() => setDraftCopied(false), 1800);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#f3e8ff] text-[#3d0067] font-label-sm text-label-sm font-bold"
                    >
                      {draftCopied ? 'Copied!' : 'Copy Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={downloadDraftTxt}
                      className="px-3 py-1.5 rounded-lg bg-[#f3e8ff] text-[#3d0067] font-label-sm text-label-sm font-bold"
                    >
                      Download .TXT
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveResponse(
                          `HERReport Draft: ${draftSubject || selectedCategory}`,
                          'HERReport AI',
                          `${draftSubject}\n\n${draftBody}`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#3d0067] text-white font-label-sm text-label-sm font-bold"
                    >
                      Save to Vault
                    </button>
                  </div>
                )}
              </div>

              {draftSubject && (
                <input
                  type="text"
                  value={draftSubject}
                  onChange={(e) => setDraftSubject(e.target.value)}
                  className="w-full rounded-xl bg-[#faf5ff] px-3.5 py-2 border border-[#e9d5ff] font-title-sm text-title-sm font-bold text-[#3d0067]"
                />
              )}

              <textarea
                rows={11}
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder="Your editable factual complaint draft will appear here so you can copy it directly into cybercrime.gov.in or your email."
                className="w-full rounded-xl bg-[#faf5ff] p-4 border border-[#e9d5ff] font-body-sm text-body-sm"
              />

              {draftChecklist.length > 0 && (
                <div className="p-3.5 rounded-xl bg-[#faf5ff] border border-[#e9d5ff] space-y-1">
                  <p className="font-label-sm text-label-sm font-bold text-[#3d0067]">
                    Attachments Checklist Before Submission:
                  </p>
                  {draftChecklist.map((c, i) => (
                    <p key={i} className="font-body-sm text-body-sm text-on-surface-variant">
                      • {c}
                    </p>
                  ))}
                </div>
              )}

              {draftPortalNote && (
                <p className="font-body-sm text-body-sm text-[#581c87] bg-[#fce7f3]/60 p-3 rounded-xl">
                  {draftPortalNote}
                </p>
              )}
            </div>
          </section>
        )}

        {/* TAB 6: AI NEXT-STEP NAVIGATOR */}
        {activeTab === 'nextStep' && (
          <section className="rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-[#3d0067]">
              AI Next-Step Navigator
            </h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={updateText}
                onChange={(e) => setUpdateText(e.target.value)}
                placeholder="Share your current status (e.g., Filed on cybercrime.gov.in and got ID, harasser created another account...)"
                className="flex-1 min-w-[240px] rounded-xl bg-[#faf5ff] px-4 py-2.5 border border-[#e9d5ff] font-body-sm text-body-sm"
              />
              <button
                type="button"
                disabled={nextStepLoading}
                onClick={() => void requestNextStepGuidance()}
                className="px-5 py-2.5 rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-bold disabled:opacity-60"
              >
                {nextStepLoading ? 'Thinking...' : 'Get Tailored Next Steps'}
              </button>
            </div>

            {nextStepResult && (
              <div className="p-5 rounded-xl bg-[#faf5ff] border border-[#e9d5ff] space-y-3">
                <p className="font-body-md text-body-md font-semibold text-[#3d0067]">
                  {nextStepResult.overview}
                </p>
                {nextStepResult.explanation && (
                  <p className="font-body-sm text-body-sm text-on-surface">
                    {nextStepResult.explanation}
                  </p>
                )}
                {nextStepResult.steps?.map((st, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-white border border-[#e9d5ff]">
                    <p className="font-title-sm text-title-sm font-bold text-[#3d0067]">
                      {i + 1}. {st.actionTitle}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                      {st.simpleExplanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 7: PRIVATE ENCRYPTED CASE HISTORY */}
        {activeTab === 'history' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
            <form
              onSubmit={addCaseRecord}
              className="lg:col-span-5 rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-3"
            >
              <h2 className="font-title-md text-title-md font-bold text-[#3d0067]">
                Track NCRP / Platform Case Status
              </h2>
              <input
                type="text"
                value={caseTitle}
                onChange={(e) => setCaseTitle(e.target.value)}
                placeholder="Short Case Title (e.g. Fake Profile Follow-up)"
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff]"
              />
              <input
                type="text"
                value={caseRefId}
                onChange={(e) => setCaseRefId(e.target.value)}
                placeholder="NCRP Acknowledgement Number / Platform Ticket ID"
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff]"
              />
              <select
                value={caseStatus}
                onChange={(e) => setCaseStatus(e.target.value as CaseRecord['status'])}
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff]"
              >
                <option>Drafting</option>
                <option>Filed on NCRP</option>
                <option>Platform Review</option>
                <option>Police Follow-up</option>
                <option>Resolved</option>
              </select>
              <textarea
                rows={3}
                value={caseNotes}
                onChange={(e) => setCaseNotes(e.target.value)}
                placeholder="Private notes (Police Station contact, next follow-up date)..."
                className="w-full rounded-xl bg-[#faf5ff] px-3 py-2 border border-[#e9d5ff]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-bold"
              >
                Save to Encrypted Case History
              </button>
            </form>

            <div className="lg:col-span-7 rounded-2xl bg-white p-space-md border border-[#e9d5ff] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-title-md text-title-md font-bold text-[#3d0067]">
                  Saved Private Cases ({caseList.length})
                </h3>
                {(caseList.length > 0 || evidenceList.length > 0) && (
                  <button
                    type="button"
                    onClick={wipeEncryptedVault}
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                  >
                    Wipe All Encrypted Data & Key
                  </button>
                )}
              </div>

              {caseList.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant py-6 text-center">
                  No cases stored yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {caseList.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl bg-[#faf5ff] border border-[#e9d5ff] space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-title-sm text-title-sm font-bold text-[#3d0067]">
                          {c.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <select
                            value={c.status}
                            onChange={(e) =>
                              setCaseList((prev) =>
                                prev.map((item) =>
                                  item.id === c.id
                                    ? { ...item, status: e.target.value as CaseRecord['status'] }
                                    : item
                                )
                              )
                            }
                            className="px-2 py-1 rounded-lg bg-white border border-[#d8b4fe] font-label-sm text-label-sm font-bold text-[#3d0067]"
                          >
                            <option>Drafting</option>
                            <option>Filed on NCRP</option>
                            <option>Platform Review</option>
                            <option>Police Follow-up</option>
                            <option>Resolved</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setCaseList((prev) => prev.filter((item) => item.id !== c.id))
                            }
                            className="text-error font-label-sm text-label-sm font-bold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="font-label-sm text-label-sm text-[#6b21a8]">
                        Ref ID: <strong>{c.portalRefId}</strong> · Updated: {c.updatedAt}
                      </p>
                      {c.notes && <p className="font-body-sm text-body-sm">{c.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Get Help Now Crisis Modal */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setHelpOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border border-[#e9d5ff] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-title-lg font-bold text-[#93000a] flex items-center gap-2">
                <span className="material-symbols-outlined">emergency</span>
                <span>24×7 Verified Indian Helplines</span>
              </h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="w-8 h-8 rounded-full bg-[#faf5ff] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { num: '112', label: 'Emergency Police / Rescue' },
                { num: '181', label: '24×7 Women Helpline' },
                { num: '1930', label: 'Cyber Crime & Financial Fraud' },
                { num: '14416', label: 'Tele-MANAS Counselling' },
                { num: '15100', label: 'NALSA Free Legal Aid' },
                { num: '1091', label: 'Women Police Helpline' },
              ].map((h) => (
                <a
                  key={h.num}
                  href={`tel:${h.num}`}
                  className="p-3 rounded-xl bg-[#faf5ff] hover:bg-[#3d0067] hover:text-white border border-[#e9d5ff] transition-colors flex items-center justify-between"
                >
                  <span className="font-body-sm text-body-sm font-semibold">{h.label}</span>
                  <span className="font-title-sm text-title-sm font-extrabold">{h.num}</span>
                </a>
              ))}
            </div>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-2.5 text-center rounded-xl bg-[#3d0067] text-white font-label-md text-label-md font-bold"
            >
              Open National Cyber Crime Portal (cybercrime.gov.in)
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
