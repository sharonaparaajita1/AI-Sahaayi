import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { safeFetchJson } from '../utils/safeJson';

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Filler,
  Tooltip,
  Legend
);

interface EssentialBreakdown {
  rent: number;
  food: number;
  utilities: number;
  transport: number;
  debtEmi: number;
  insurance: number;
  medicalDependent: number;
}

interface OptionalBreakdown {
  foodDelivery: number;
  subscriptions: number;
  shopping: number;
}

type ScenarioId =
  | 'base_stop'
  | 'lose_job_3m'
  | 'rent_hike_3k'
  | 'emergency_15k'
  | 'new_job_2m'
  | 'family_support_4500'
  | 'dual_income_loss'
  | 'custom';

interface SurvivalAiResponse {
  essentialMonthlyTotal: number;
  optionalMonthlyTotal: number;
  survivalMonths: number;
  survivalDays: number;
  essentialVsOptionalAnalysis: string;
  expenseReductionSuggestions: {
    category: string;
    suggestedAction: string;
    estimatedMonthlySavingsInr: number;
  }[];
  emergencyFundAnalysis: {
    targetMonths: number;
    targetAmountInr: number;
    shortfallInr: number;
    monthlyBuildPlan: string;
  };
  whatIfCommentary: string;
  recoveryRoadmap: string[];
  silentExpenseDetector: string[];
  backupIncomeIdeas: string[];
  assumptionsAndDisclaimer: string;
  plannerTasksSuggestion: {
    title: string;
    category: string;
    priority: PlannerTask['priority'];
  }[];
  modelUsed?: string;
}

interface MoneySurvivalViewProps {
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

const DEFAULT_SAVINGS = 65000;
const DEFAULT_BANK = 25000;
const DEFAULT_LOCKED = 40000;
const DEFAULT_PRIMARY_INCOME = 32000;
const DEFAULT_SECONDARY_INCOME = 0;

const DEFAULT_ESSENTIALS: EssentialBreakdown = {
  rent: 8000,
  food: 4000,
  utilities: 1500,
  transport: 1500,
  debtEmi: 2000,
  insurance: 0,
  medicalDependent: 1000,
};

const DEFAULT_OPTIONAL: OptionalBreakdown = {
  foodDelivery: 1800,
  subscriptions: 700,
  shopping: 1000,
};

const formatInr = (value: number): string =>
  `₹${Math.round(Math.max(0, value)).toLocaleString('en-IN')}`;

function simulateTimeline(params: {
  startingLiquid: number;
  monthlyOutflow: number;
  oneTimeShock?: number;
  resumeIncomeAtMonth?: number | null;
  resumedMonthlyIncome?: number;
  horizonMonths?: number;
}): { balances: number[]; exactMonths: number; runOutMonth: number | null } {
  const {
    startingLiquid,
    monthlyOutflow,
    oneTimeShock = 0,
    resumeIncomeAtMonth = null,
    resumedMonthlyIncome = 0,
    horizonMonths = 12,
  } = params;

  const initialAfterShock = Math.max(0, startingLiquid - Math.max(0, oneTimeShock));
  const balances: number[] = [Math.round(initialAfterShock)];
  let balance = initialAfterShock;
  let runOutMonth: number | null = initialAfterShock <= 0 ? 0 : null;
  let totalCoveredMonths = 0;

  for (let m = 1; m <= horizonMonths; m += 1) {
    const incoming =
      resumeIncomeAtMonth !== null && m >= resumeIncomeAtMonth ? resumedMonthlyIncome : 0;
    const netBurn = monthlyOutflow - incoming;

    if (balance > 0) {
      if (netBurn <= 0) {
        balance = balance - netBurn;
        totalCoveredMonths += 1;
      } else if (balance >= netBurn) {
        balance -= netBurn;
        totalCoveredMonths += 1;
      } else {
        totalCoveredMonths += balance / netBurn;
        balance = 0;
        if (runOutMonth === null) runOutMonth = m;
      }
    }
    balances.push(Math.round(balance));
  }

  // If balance still positive at month 12 and netBurn > 0, calculate exact total months beyond 12
  if (balance > 0 && monthlyOutflow > 0) {
    const tailIncoming =
      resumeIncomeAtMonth !== null && horizonMonths >= resumeIncomeAtMonth
        ? resumedMonthlyIncome
        : 0;
    const tailBurn = monthlyOutflow - tailIncoming;
    if (tailBurn > 0) {
      totalCoveredMonths += balance / tailBurn;
    } else {
      totalCoveredMonths = 24;
    }
  }

  return {
    balances,
    exactMonths: Number(Math.min(99.9, totalCoveredMonths).toFixed(1)),
    runOutMonth,
  };
}

export const MoneySurvivalView: React.FC<MoneySurvivalViewProps> = ({
  language,
  onSaveResponse,
  onSendStepsToPlanner,
  onDirtyChange,
  onNavigate,
}) => {
  const ext = getExtText(language);

  const [savingsInr, setSavingsInr] = useState<number>(DEFAULT_SAVINGS);
  const [bankBalanceInr, setBankBalanceInr] = useState<number>(DEFAULT_BANK);
  const [lockedFundsInr, setLockedFundsInr] = useState<number>(DEFAULT_LOCKED);
  const [primaryIncomeInr, setPrimaryIncomeInr] = useState<number>(DEFAULT_PRIMARY_INCOME);
  const [secondaryIncomeInr, setSecondaryIncomeInr] = useState<number>(DEFAULT_SECONDARY_INCOME);
  const [essentials, setEssentials] = useState<EssentialBreakdown>(DEFAULT_ESSENTIALS);
  const [optional, setOptional] = useState<OptionalBreakdown>(DEFAULT_OPTIONAL);
  const [targetMonths, setTargetMonths] = useState<3 | 6 | 9 | 12>(6);

  // What-If Scenario Controls
  const [activeScenario, setActiveScenario] = useState<ScenarioId>('base_stop');
  const [customShockInr, setCustomShockInr] = useState<number>(15000);
  const [customMonthlyDeltaInr, setCustomMonthlyDeltaInr] = useState<number>(2500);
  const [customResumeMonth, setCustomResumeMonth] = useState<number>(0);

  // Consent & AI Analysis State
  const [saveConsent, setSaveConsent] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<SurvivalAiResponse | null>(null);

  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart | null>(null);

  // Compute Core Numbers
  const liquidTotal = Math.max(0, savingsInr) + Math.max(0, bankBalanceInr);
  const essentialTotal =
    Math.max(0, essentials.rent) +
    Math.max(0, essentials.food) +
    Math.max(0, essentials.utilities) +
    Math.max(0, essentials.transport) +
    Math.max(0, essentials.debtEmi) +
    Math.max(0, essentials.insurance) +
    Math.max(0, essentials.medicalDependent);

  const optionalTotal =
    Math.max(0, optional.foodDelivery) +
    Math.max(0, optional.subscriptions) +
    Math.max(0, optional.shopping);

  const combinedTotal = essentialTotal + optionalTotal;

  const baseSurvivalMonths =
    essentialTotal > 0 ? Number((liquidTotal / essentialTotal).toFixed(1)) : 0;
  const baseSurvivalDays = Math.round(baseSurvivalMonths * 30);

  const targetFundAmount = essentialTotal * targetMonths;
  const fundShortfall = Math.max(0, targetFundAmount - liquidTotal);
  const targetCoverageRatio =
    targetFundAmount > 0 ? Math.min(100, Math.round((liquidTotal / targetFundAmount) * 100)) : 100;

  // Transparent Educational Financial Independence Score (0–100)
  const independenceScore = useMemo(() => {
    const coveragePts = targetFundAmount > 0 ? Math.min(55, (liquidTotal / targetFundAmount) * 55) : 55;
    const totalHouseholdIncome = Math.max(1, primaryIncomeInr + secondaryIncomeInr);
    const essentialRatio = essentialTotal / totalHouseholdIncome;
    const ratioPts =
      essentialTotal === 0
        ? 25
        : essentialRatio <= 0.5
        ? 25
        : essentialRatio <= 0.7
        ? 18
        : essentialRatio <= 0.9
        ? 10
        : 4;
    const lockedPts = essentialTotal > 0 ? Math.min(12, (lockedFundsInr / (essentialTotal * 3)) * 12) : 10;
    const trimmablePts = optionalTotal > 0 && optionalTotal <= essentialTotal * 0.35 ? 8 : 5;
    return Math.min(100, Math.max(5, Math.round(coveragePts + ratioPts + lockedPts + trimmablePts)));
  }, [liquidTotal, targetFundAmount, primaryIncomeInr, secondaryIncomeInr, essentialTotal, lockedFundsInr, optionalTotal]);

  const statusTone =
    baseSurvivalMonths >= targetMonths
      ? {
          label: 'Target Buffer Reached',
          icon: 'verified',
          badgeClass: 'bg-secondary-fixed text-on-secondary-fixed',
          barColor: 'bg-secondary',
        }
      : baseSurvivalMonths >= 3
      ? {
          label: 'Moderate Cushion — Build Toward Target',
          icon: 'shield',
          badgeClass: 'bg-primary-fixed text-on-primary-fixed',
          barColor: 'bg-primary',
        }
      : {
          label: 'Urgent Buffer Gap (< 3 Months)',
          icon: 'warning',
          badgeClass: 'bg-error-container text-on-error-container',
          barColor: 'bg-error',
        };

  // Compute Scenarios & 12-Month Trajectories
  const scenarioConfig = useMemo(() => {
    const assumedNewJobIncome = primaryIncomeInr > 0 ? primaryIncomeInr : 28000;
    switch (activeScenario) {
      case 'lose_job_3m':
        return {
          label: 'Lose primary job for 3 months (income resumes Month 4)',
          monthlyOutflow: essentialTotal,
          oneTimeShock: 0,
          resumeIncomeAtMonth: 4,
          resumedMonthlyIncome: assumedNewJobIncome,
        };
      case 'rent_hike_3k':
        return {
          label: 'Rent increases by +₹3,000/month during income pause',
          monthlyOutflow: essentialTotal + 3000,
          oneTimeShock: 0,
          resumeIncomeAtMonth: null,
          resumedMonthlyIncome: 0,
        };
      case 'emergency_15k':
        return {
          label: 'Unexpected ₹15,000 medical/emergency shock on Day 1',
          monthlyOutflow: essentialTotal,
          oneTimeShock: 15000,
          resumeIncomeAtMonth: null,
          resumedMonthlyIncome: 0,
        };
      case 'new_job_2m':
        return {
          label: `Get new job after 2 months (${formatInr(assumedNewJobIncome)}/mo resumes Month 3)`,
          monthlyOutflow: essentialTotal,
          oneTimeShock: 0,
          resumeIncomeAtMonth: 3,
          resumedMonthlyIncome: assumedNewJobIncome,
        };
      case 'family_support_4500':
        return {
          label: 'Support a dependent family member (+₹4,500/month)',
          monthlyOutflow: essentialTotal + 4500,
          oneTimeShock: 0,
          resumeIncomeAtMonth: null,
          resumedMonthlyIncome: 0,
        };
      case 'dual_income_loss':
        return {
          label: 'Both primary & secondary household incomes stop completely',
          monthlyOutflow: essentialTotal + Math.round(optionalTotal * 0.4),
          oneTimeShock: 0,
          resumeIncomeAtMonth: null,
          resumedMonthlyIncome: 0,
        };
      case 'custom':
        return {
          label: `Custom stress test (${customShockInr > 0 ? `-${formatInr(customShockInr)} shock, ` : ''}${customMonthlyDeltaInr >= 0 ? `+${formatInr(customMonthlyDeltaInr)}` : `-${formatInr(Math.abs(customMonthlyDeltaInr))}`}/mo${customResumeMonth > 0 ? `, income resumes M${customResumeMonth}` : ''})`,
          monthlyOutflow: Math.max(0, essentialTotal + customMonthlyDeltaInr),
          oneTimeShock: Math.max(0, customShockInr),
          resumeIncomeAtMonth: customResumeMonth > 0 ? customResumeMonth : null,
          resumedMonthlyIncome: assumedNewJobIncome,
        };
      default:
        return {
          label: 'Base Simulation: Regular income stops today (essential spending only)',
          monthlyOutflow: essentialTotal,
          oneTimeShock: 0,
          resumeIncomeAtMonth: null,
          resumedMonthlyIncome: 0,
        };
    }
  }, [
    activeScenario,
    essentialTotal,
    optionalTotal,
    primaryIncomeInr,
    customShockInr,
    customMonthlyDeltaInr,
    customResumeMonth,
  ]);

  const baseSim = useMemo(
    () =>
      simulateTimeline({
        startingLiquid: liquidTotal,
        monthlyOutflow: essentialTotal,
      }),
    [liquidTotal, essentialTotal]
  );

  const unadjustedSim = useMemo(
    () =>
      simulateTimeline({
        startingLiquid: liquidTotal,
        monthlyOutflow: combinedTotal,
      }),
    [liquidTotal, combinedTotal]
  );

  const scenarioSim = useMemo(
    () =>
      simulateTimeline({
        startingLiquid: liquidTotal,
        monthlyOutflow: scenarioConfig.monthlyOutflow,
        oneTimeShock: scenarioConfig.oneTimeShock,
        resumeIncomeAtMonth: scenarioConfig.resumeIncomeAtMonth,
        resumedMonthlyIncome: scenarioConfig.resumedMonthlyIncome,
      }),
    [liquidTotal, scenarioConfig]
  );

  // Track dirty state if user customized values away from defaults
  useEffect(() => {
    const isModified =
      savingsInr !== DEFAULT_SAVINGS ||
      bankBalanceInr !== DEFAULT_BANK ||
      lockedFundsInr !== DEFAULT_LOCKED ||
      primaryIncomeInr !== DEFAULT_PRIMARY_INCOME ||
      secondaryIncomeInr !== DEFAULT_SECONDARY_INCOME ||
      essentials.rent !== DEFAULT_ESSENTIALS.rent ||
      essentials.food !== DEFAULT_ESSENTIALS.food ||
      essentials.utilities !== DEFAULT_ESSENTIALS.utilities ||
      essentials.transport !== DEFAULT_ESSENTIALS.transport ||
      essentials.debtEmi !== DEFAULT_ESSENTIALS.debtEmi ||
      essentials.insurance !== DEFAULT_ESSENTIALS.insurance ||
      essentials.medicalDependent !== DEFAULT_ESSENTIALS.medicalDependent;
    onDirtyChange(isModified);
  }, [
    savingsInr,
    bankBalanceInr,
    lockedFundsInr,
    primaryIncomeInr,
    secondaryIncomeInr,
    essentials,
    onDirtyChange,
  ]);

  // Render Chart.js Visual Survival Timeline
  useEffect(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas) return;
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }

    const labels = Array.from({ length: 13 }, (_, idx) => `M${idx}`);

    chartInstanceRef.current = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Essentials-Only Buffer (₹)',
            data: baseSim.balances,
            borderColor: '#4B2E83',
            backgroundColor: 'rgba(75, 46, 131, 0.12)',
            borderWidth: 2.5,
            tension: 0.25,
            fill: true,
            pointRadius: 3,
          },
          {
            label: 'With Optional Spending (₹)',
            data: unadjustedSim.balances,
            borderColor: '#9CA3AF',
            borderDash: [5, 5],
            borderWidth: 2,
            tension: 0.25,
            fill: false,
            pointRadius: 2,
          },
          ...(activeScenario !== 'base_stop'
            ? [
                {
                  label: 'Active What-If Scenario (₹)',
                  data: scenarioSim.balances,
                  borderColor:
                    scenarioSim.exactMonths >= baseSim.exactMonths ? '#0F766E' : '#DC2626',
                  borderWidth: 2.5,
                  tension: 0.25,
                  fill: false,
                  pointRadius: 3.5,
                },
              ]
            : []),
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              font: { size: 11, weight: 'bold' },
            },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ₹${Number(ctx.parsed.y).toLocaleString('en-IN')}`,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (val) => `₹${Number(val).toLocaleString('en-IN')}`,
              font: { size: 11 },
            },
            grid: {
              color: 'rgba(148, 163, 184, 0.16)',
            },
          },
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 } },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [baseSim.balances, unadjustedSim.balances, scenarioSim.balances, baseSim.exactMonths, scenarioSim.exactMonths, activeScenario]);

  const handleResetExample = () => {
    setSavingsInr(DEFAULT_SAVINGS);
    setBankBalanceInr(DEFAULT_BANK);
    setLockedFundsInr(DEFAULT_LOCKED);
    setPrimaryIncomeInr(DEFAULT_PRIMARY_INCOME);
    setSecondaryIncomeInr(DEFAULT_SECONDARY_INCOME);
    setEssentials(DEFAULT_ESSENTIALS);
    setOptional(DEFAULT_OPTIONAL);
    setTargetMonths(6);
    setActiveScenario('base_stop');
    setAiResult(null);
    setAiError(null);
    setSavedFlag(false);
  };

  const handleAnalyzeWithAi = async () => {
    if (essentialTotal <= 0 && liquidTotal <= 0) {
      setAiError('Please enter your liquid savings and essential monthly expenses first.');
      return;
    }
    setLoadingAi(true);
    setAiError(null);
    setSavedFlag(false);

    try {
      const { ok, data } = await safeFetchJson<SurvivalAiResponse & { error?: string }>(
        '/api/survival/analyze',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            liquidFunds: liquidTotal,
            lockedFunds: lockedFundsInr,
            monthlyIncome: primaryIncomeInr,
            secondaryIncome: secondaryIncomeInr,
            expenses: essentials,
            optionalExpenses: optional,
            targetMonths,
            activeScenario: scenarioConfig.label,
            language,
          }),
        }
      );

      if (!ok) {
        throw new Error(data.error || 'Unable to run AI financial survival analysis.');
      }
      setAiResult(data);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : 'Unable to reach AI Sahaayi backend right now.'
      );
    } finally {
      setLoadingAi(false);
    }
  };

  const handleNumInput = (raw: string, setter: (n: number) => void) => {
    const cleaned = Number(raw);
    setter(Number.isFinite(cleaned) && cleaned >= 0 ? Math.min(100000000, cleaned) : 0);
  };

  const scenarioOptions: { id: ScenarioId; label: string; icon: string }[] = [
    { id: 'base_stop', label: 'Base: Income Stops', icon: 'pause_circle' },
    { id: 'lose_job_3m', label: 'Lose Job (3 Months)', icon: 'work_off' },
    { id: 'rent_hike_3k', label: 'Rent +₹3,000/mo', icon: 'home' },
    { id: 'emergency_15k', label: '₹15,000 Emergency', icon: 'medical_services' },
    { id: 'new_job_2m', label: 'New Job After 2 Mo', icon: 'work' },
    { id: 'family_support_4500', label: 'Support Family (+₹4.5k)', icon: 'diversity_3' },
    { id: 'dual_income_loss', label: 'Multiple Income Loss', icon: 'group_off' },
    { id: 'custom', label: 'Custom Shock', icon: 'tune' },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Header Banner */}
      <section className="p-space-lg rounded-2xl bg-gradient-to-br from-primary via-tertiary to-primary text-on-primary shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="font-label-sm text-label-sm font-bold tracking-wider uppercase text-secondary-fixed">
              {ext.moneySurvival.badge}
            </span>
            <h1 className="font-display-section text-headline-lg font-extrabold text-surface-lowest">
              {ext.moneySurvival.title}
            </h1>
            <p className="font-body-md text-body-md text-tertiary-fixed">
              {ext.moneySurvival.heroQuestion}
            </p>
            <p className="font-body-sm text-body-sm text-primary-fixed/90">
              {ext.moneySurvival.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetExample}
              className="px-4 py-2.5 rounded-xl bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 text-surface font-label-md text-label-md font-semibold flex items-center gap-1.5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              <span>{ext.moneySurvival.resetExample}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('independence-journey')}
              className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold flex items-center gap-1.5 shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">home_work</span>
              <span>{ext.unifiedNav.independenceJourney}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Two-Zone Simulator Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* LEFT CONTROL DECK (5 columns on lg) */}
        <aside className="lg:col-span-5 space-y-4">
          {/* 1. Liquid vs Non-Liquid Funds */}
          <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                <span>1. Liquid vs Locked Money (₹)</span>
              </h2>
              <span className="font-label-sm text-label-sm font-bold text-secondary tabular-nums">
                Liquid: {formatInr(liquidTotal)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                  Available Emergency Savings (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={savingsInr}
                  onChange={(e) => handleNumInput(e.target.value, setSavingsInr)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-body-md tabular-nums"
                />
              </label>

              <label className="space-y-1 block">
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                  Immediate Bank Balance (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={bankBalanceInr}
                  onChange={(e) => handleNumInput(e.target.value, setBankBalanceInr)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-body-md tabular-nums"
                />
              </label>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label-sm text-label-sm font-semibold text-on-surface">
                  Locked / Long-Term Funds (FD Lock-in, PPF, Gold)
                </span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Excluded from immediate runway
                </span>
              </div>
              <input
                type="number"
                min={0}
                value={lockedFundsInr}
                onChange={(e) => handleNumInput(e.target.value, setLockedFundsInr)}
                className="w-full px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-body-md text-body-md tabular-nums"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="space-y-1 block">
                <span className="font-label-sm text-label-sm font-semibold text-on-surface-variant">
                  Your Monthly Income (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={primaryIncomeInr}
                  onChange={(e) => handleNumInput(e.target.value, setPrimaryIncomeInr)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-body-md tabular-nums"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-label-sm text-label-sm font-semibold text-on-surface-variant">
                  Secondary Household Income (₹)
                </span>
                <input
                  type="number"
                  min={0}
                  value={secondaryIncomeInr}
                  onChange={(e) => handleNumInput(e.target.value, setSecondaryIncomeInr)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-md text-body-md tabular-nums"
                />
              </label>
            </div>
          </div>

          {/* 2. Monthly Essential Expenses */}
          <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">receipt_long</span>
                <span>2. Monthly Essential Expenses</span>
              </h2>
              <span className="font-label-md text-label-md font-bold text-primary tabular-nums">
                {formatInr(essentialTotal)}/mo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  ['rent', 'Rent & Maintenance (₹)'],
                  ['food', 'Groceries & Basic Food (₹)'],
                  ['utilities', 'Electricity, Water & Wi-Fi (₹)'],
                  ['transport', 'Essential Transport (₹)'],
                  ['debtEmi', 'Loan / Minimum EMIs (₹)'],
                  ['insurance', 'Essential Insurance (₹)'],
                  ['medicalDependent', 'Medical & Dependent Care (₹)'],
                ] as [keyof EssentialBreakdown, string][]
              ).map(([field, label]) => (
                <label key={field} className="space-y-1 block">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={essentials[field]}
                    onChange={(e) =>
                      handleNumInput(e.target.value, (val) =>
                        setEssentials((prev) => ({ ...prev, [field]: val }))
                      )
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm tabular-nums"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* 3. Optional Expenses & Target Horizon */}
          <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title-md text-title-md font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-secondary">
                  shopping_bag
                </span>
                <span>3. Optional / Trimmable Spending</span>
              </h2>
              <span className="font-label-sm text-label-sm font-bold text-on-surface-variant tabular-nums">
                {formatInr(optionalTotal)}/mo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  ['foodDelivery', 'Food Delivery (₹)'],
                  ['subscriptions', 'Subscriptions (₹)'],
                  ['shopping', 'Shopping / Misc (₹)'],
                ] as [keyof OptionalBreakdown, string][]
              ).map(([field, label]) => (
                <label key={field} className="space-y-1 block">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    {label}
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={optional[field]}
                    onChange={(e) =>
                      handleNumInput(e.target.value, (val) =>
                        setOptional((prev) => ({ ...prev, [field]: val }))
                      )
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/40 text-on-surface font-body-sm text-body-sm tabular-nums"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 border-t border-outline-variant/20 space-y-2">
              <span className="font-label-sm text-label-sm font-bold text-primary block">
                Emergency Fund Target Horizon
              </span>
              <div className="grid grid-cols-4 gap-2">
                {([3, 6, 9, 12] as const).map((months) => (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setTargetMonths(months)}
                    className={`py-2 rounded-lg font-label-md text-label-md font-bold tabular-nums transition-colors ${
                      targetMonths === months
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {months} mo
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT SIMULATION STAGE (7 columns on lg) */}
        <section className="lg:col-span-7 space-y-space-md">
          {/* Primary Survival Output Card */}
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label-sm text-label-sm font-bold tracking-wider uppercase text-secondary">
                Illustrative Survival Simulation · Runs Locally
              </span>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-label-sm text-label-sm font-bold ${statusTone.badgeClass}`}
              >
                <span className="material-symbols-outlined text-[16px]">{statusTone.icon}</span>
                <span>{statusTone.label}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-7 space-y-1">
                <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wide">
                  Estimated Financial Survival (Essentials Only)
                </p>
                <div className="flex items-baseline gap-3">
                  <span className="font-display-hero text-5xl font-extrabold text-primary tabular-nums">
                    {essentialTotal > 0 ? `${baseSurvivalMonths} months` : 'No fixed burn'}
                  </span>
                  {essentialTotal > 0 && (
                    <span className="font-title-md text-title-md font-semibold text-secondary tabular-nums">
                      (~{baseSurvivalDays} days)
                    </span>
                  )}
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  If you keep optional spending ({formatInr(optionalTotal)}/mo), liquid buffer covers{' '}
                  <strong className="text-on-surface tabular-nums">
                    {unadjustedSim.exactMonths} months
                  </strong>
                  . Locked funds of{' '}
                  <strong className="text-on-surface tabular-nums">
                    {formatInr(lockedFundsInr)}
                  </strong>{' '}
                  are kept separate as secondary backup.
                </p>
              </div>

              {/* Financial Independence Score Gauge */}
              <div className="md:col-span-5 p-4 rounded-xl bg-surface-container-low border border-outline-variant/20 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-sm text-label-sm font-bold text-primary">
                    Independence Readiness Score
                  </span>
                  <span className="font-headline-sm text-headline-sm font-extrabold text-primary tabular-nums">
                    {independenceScore}/100
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className={`h-full ${statusTone.barColor} transition-all duration-300`}
                    style={{ width: `${independenceScore}%` }}
                  />
                </div>
                <p className="font-label-sm text-[11px] text-on-surface-variant">
                  Educational indicator combining liquid runway vs {targetMonths}-month goal, essential burden ratio, and backup buffer.
                </p>
              </div>
            </div>

            {/* 4 Key KPI Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-outline-variant/20">
              <div className="p-3 rounded-xl bg-surface-container-low">
                <span className="font-label-sm text-[11px] text-on-surface-variant block">
                  Accessible Liquid
                </span>
                <span className="font-title-md text-title-md font-bold text-primary tabular-nums">
                  {formatInr(liquidTotal)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low">
                <span className="font-label-sm text-[11px] text-on-surface-variant block">
                  Monthly Essentials
                </span>
                <span className="font-title-md text-title-md font-bold text-on-surface tabular-nums">
                  {formatInr(essentialTotal)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low">
                <span className="font-label-sm text-[11px] text-on-surface-variant block">
                  {targetMonths}-Month Target
                </span>
                <span className="font-title-md text-title-md font-bold text-on-surface tabular-nums">
                  {formatInr(targetFundAmount)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low">
                <span className="font-label-sm text-[11px] text-on-surface-variant block">
                  {fundShortfall > 0 ? 'Additional Needed' : 'Surplus Above Goal'}
                </span>
                <span
                  className={`font-title-md text-title-md font-bold tabular-nums ${
                    fundShortfall > 0 ? 'text-error' : 'text-secondary'
                  }`}
                >
                  {fundShortfall > 0
                    ? formatInr(fundShortfall)
                    : `+${formatInr(liquidTotal - targetFundAmount)}`}
                </span>
              </div>
            </div>

            {/* Target Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-label-sm text-label-sm">
                <span className="text-on-surface-variant">
                  Progress toward {targetMonths}-month emergency reserve ({formatInr(targetFundAmount)})
                </span>
                <span className="font-bold text-primary tabular-nums">{targetCoverageRatio}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-secondary transition-all duration-300"
                  style={{ width: `${targetCoverageRatio}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interactive Survival Timeline (Chart.js + 12-Month Rundown) */}
          <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-title-md text-title-md font-bold text-primary">
                  Interactive Visual Survival Timeline (Months 0–12)
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Compare essential-only survival vs unadjusted spending vs your active What-If scenario.
                </p>
              </div>
              {baseSim.runOutMonth !== null && (
                <span className="font-label-sm text-label-sm font-bold text-error tabular-nums">
                  Base buffer depletes in Month {baseSim.runOutMonth}
                </span>
              )}
            </div>

            <div className="w-full h-64">
              <canvas ref={chartCanvasRef} aria-label="12-month emergency savings survival timeline chart" />
            </div>

            {/* Month-by-Month Compact Grid */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-label-sm text-[12px] tabular-nums">
                <thead>
                  <tr className="border-b border-outline-variant/30 text-on-surface-variant">
                    <th className="py-1.5 pr-3">Month</th>
                    {baseSim.balances.slice(0, 7).map((_, idx) => (
                      <th key={idx} className="py-1.5 px-2 text-right">
                        M{idx}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-outline-variant/15">
                    <td className="py-1.5 pr-3 font-semibold text-primary">Essentials Only</td>
                    {baseSim.balances.slice(0, 7).map((bal, idx) => (
                      <td
                        key={idx}
                        className={`py-1.5 px-2 text-right ${
                          bal === 0 ? 'text-error font-bold' : 'text-on-surface'
                        }`}
                      >
                        {formatInr(bal)}
                      </td>
                    ))}
                  </tr>
                  {activeScenario !== 'base_stop' && (
                    <tr>
                      <td className="py-1.5 pr-3 font-semibold text-secondary">Active What-If</td>
                      {scenarioSim.balances.slice(0, 7).map((bal, idx) => (
                        <td
                          key={idx}
                          className={`py-1.5 px-2 text-right ${
                            bal === 0 ? 'text-error font-bold' : 'text-on-surface'
                          }`}
                        >
                          {formatInr(bal)}
                        </td>
                      ))}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive What-If Financial Scenarios & Shock Predictor */}
          <div className="p-space-md rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-4">
            <div className="space-y-1">
              <h3 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">science</span>
                <span>Interactive What-If Scenarios & Financial Shock Predictor</span>
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Test sudden life events instantly to see how your survival duration shifts.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {scenarioOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setActiveScenario(opt.id)}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold flex items-center gap-1.5 border transition-colors ${
                    activeScenario === opt.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            {activeScenario === 'custom' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/25">
                <label className="space-y-1 block">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    One-Time Emergency Shock (₹)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={customShockInr}
                    onChange={(e) => handleNumInput(e.target.value, setCustomShockInr)}
                    className="w-full px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-body-sm tabular-nums"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Extra Monthly Cost (₹/mo)
                  </span>
                  <input
                    type="number"
                    value={customMonthlyDeltaInr}
                    onChange={(e) => setCustomMonthlyDeltaInr(Number(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-body-sm tabular-nums"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Income Resumes Month (0 = never)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={12}
                    value={customResumeMonth}
                    onChange={(e) =>
                      setCustomResumeMonth(Math.min(12, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-on-surface font-body-sm tabular-nums"
                  />
                </label>
              </div>
            )}

            <div className="p-4 rounded-xl bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-label-sm text-[11px] uppercase tracking-wider font-bold text-secondary block">
                  Active Scenario Impact
                </span>
                <p className="font-body-sm text-body-sm font-semibold text-on-surface">
                  {scenarioConfig.label}
                </p>
              </div>
              <div className="flex items-center gap-4 shrink-0 tabular-nums">
                <div>
                  <span className="font-label-sm text-[11px] text-on-surface-variant block">
                    Base Runway
                  </span>
                  <span className="font-title-md text-title-md font-bold text-on-surface">
                    {baseSim.exactMonths} mo
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant">arrow_forward</span>
                <div>
                  <span className="font-label-sm text-[11px] text-on-surface-variant block">
                    Scenario Runway
                  </span>
                  <span
                    className={`font-title-md text-title-md font-bold ${
                      scenarioSim.exactMonths >= baseSim.exactMonths
                        ? 'text-secondary'
                        : 'text-error'
                    }`}
                  >
                    {scenarioSim.exactMonths >= 24 ? '24+ mo' : `${scenarioSim.exactMonths} mo`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Generate AI Analysis Trigger */}
          <div className="p-space-md rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h3 className="font-title-md text-title-md font-bold text-primary">
                Personalized AI Strategy, Silent Expense Audit & Recovery Plan
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Generates practical expense trims (never cutting nutrition, healthcare, or minimum EMIs automatically), backup income paths, and a step-by-step plan in your chosen language.
              </p>
            </div>
            <button
              type="button"
              disabled={loadingAi}
              onClick={() => void handleAnalyzeWithAi()}
              className="px-5 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-bold flex items-center justify-center gap-2 shrink-0 disabled:opacity-60 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {loadingAi ? 'hourglass_top' : 'auto_awesome'}
              </span>
              <span>
                {loadingAi ? ext.moneySurvival.analyzingBtn : ext.moneySurvival.analyzeAiBtn}
              </span>
            </button>
          </div>

          {aiError && (
            <div className="p-4 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex items-center justify-between gap-3">
              <span>{aiError}</span>
              <button
                type="button"
                onClick={() => void handleAnalyzeWithAi()}
                className="px-3 py-1 rounded-lg bg-on-error-container text-on-error font-label-sm font-bold shrink-0"
              >
                Retry
              </button>
            </div>
          )}
        </section>
      </div>

      {/* AI STRATEGY RESULTS SECTION */}
      {aiResult && (
        <section className="space-y-space-md">
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest border border-outline-variant/25 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-outline-variant/20">
              <div>
                <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-secondary">
                  AI Survival Strategy {aiResult.modelUsed ? `· ${aiResult.modelUsed}` : ''}
                </span>
                <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                  Essential vs Optional Analysis & Recovery Roadmap
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSendStepsToPlanner(
                      aiResult.plannerTasksSuggestion.length > 0
                        ? aiResult.plannerTasksSuggestion
                        : aiResult.recoveryRoadmap,
                      'career',
                      'Money Survival Simulator'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">event_note</span>
                  <span>Send Recovery Plan to OpenPlanner</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Essential vs Optional */}
              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <h3 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">balance</span>
                  <span>Essential vs Optional Breakdown</span>
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                  {aiResult.essentialVsOptionalAnalysis}
                </p>
              </div>

              {/* Emergency Fund Builder */}
              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <h3 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">savings</span>
                  <span>Emergency Fund Builder ({aiResult.emergencyFundAnalysis.targetMonths} Mo)</span>
                </h3>
                <div className="flex flex-wrap gap-4 font-label-md text-label-md tabular-nums">
                  <span>
                    Target:{' '}
                    <strong className="text-primary">
                      {formatInr(aiResult.emergencyFundAnalysis.targetAmountInr)}
                    </strong>
                  </span>
                  <span>
                    Shortfall:{' '}
                    <strong className="text-error">
                      {formatInr(aiResult.emergencyFundAnalysis.shortfallInr)}
                    </strong>
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                  {aiResult.emergencyFundAnalysis.monthlyBuildPlan}
                </p>
              </div>
            </div>

            {/* Expense Reduction Table */}
            <div className="space-y-2">
              <h3 className="font-title-md text-title-md font-bold text-primary">
                Safe Expense Reduction Suggestions (Protects Nutrition, Health & Minimum Debt)
              </h3>
              <div className="overflow-x-auto rounded-xl border border-outline-variant/25">
                <table className="w-full text-left border-collapse font-body-sm text-body-sm">
                  <thead className="bg-surface-container-low font-label-sm text-label-sm text-on-surface-variant">
                    <tr>
                      <th className="py-2.5 px-4">Expense Category</th>
                      <th className="py-2.5 px-4">Suggested Practical Action</th>
                      <th className="py-2.5 px-4 text-right">Est. Monthly Savings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aiResult.expenseReductionSuggestions.map((row, idx) => (
                      <tr key={idx} className="border-t border-outline-variant/20">
                        <td className="py-2.5 px-4 font-semibold text-on-surface">{row.category}</td>
                        <td className="py-2.5 px-4 text-on-surface-variant">{row.suggestedAction}</td>
                        <td className="py-2.5 px-4 text-right font-bold text-secondary tabular-nums">
                          +{formatInr(row.estimatedMonthlySavingsInr)}/mo
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3 Columns: Recovery Roadmap, Silent Expense Detector, Backup Income Ideas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <h4 className="font-title-md text-title-md font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">route</span>
                  <span>AI Recovery Roadmap</span>
                </h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface">
                  {aiResult.recoveryRoadmap.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-bold text-secondary tabular-nums">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <h4 className="font-title-md text-title-md font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">search_check</span>
                  <span>Silent Expense Detector</span>
                </h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface">
                  {aiResult.silentExpenseDetector.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[15px] text-secondary mt-0.5 shrink-0">
                        check_circle
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                <h4 className="font-title-md text-title-md font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">work_history</span>
                  <span>Backup Income Ideas</span>
                </h4>
                <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface">
                  {aiResult.backupIncomeIdeas.map((idea, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-[15px] text-primary mt-0.5 shrink-0">
                        bolt
                      </span>
                      <span>{idea}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Scenario Commentary & Explicit Consent Vault Save */}
            <div className="p-4 rounded-xl bg-primary-fixed/30 space-y-3">
              <p className="font-body-sm text-body-sm text-on-primary-fixed">
                <strong>What-If Commentary:</strong> {aiResult.whatIfCommentary}
              </p>

              <div className="pt-2 border-t border-outline-variant/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="flex items-start gap-2 cursor-pointer font-body-sm text-body-sm text-on-surface">
                  <input
                    type="checkbox"
                    checked={saveConsent}
                    onChange={(e) => setSaveConsent(e.target.checked)}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    I explicitly consent to save this personal financial summary to my Vault (financial inputs stay private on your device by default).
                  </span>
                </label>

                <button
                  type="button"
                  disabled={!saveConsent}
                  onClick={() => {
                    onSaveResponse(
                      `Money Survival Plan (${baseSurvivalMonths} mo / ${formatInr(liquidTotal)} buffer)`,
                      'Financial Resilience',
                      `Accessible Liquid Savings: ${formatInr(liquidTotal)}\nLocked Funds: ${formatInr(lockedFundsInr)}\nMonthly Essentials: ${formatInr(essentialTotal)}\nSurvival Estimate: ${baseSurvivalMonths} months (~${baseSurvivalDays} days)\n\nRecovery Steps:\n${aiResult.recoveryRoadmap.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}`
                    );
                    setSavedFlag(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-secondary text-on-secondary font-label-md text-label-md font-bold disabled:opacity-45 shrink-0"
                >
                  {savedFlag ? 'Saved to Vault' : 'Save Summary to Vault'}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Mandatory Simplified Assumptions & Educational Notice */}
      <footer className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/25 flex items-start gap-3 font-body-sm text-body-sm text-on-surface-variant">
        <span className="material-symbols-outlined text-secondary shrink-0 mt-0.5">info</span>
        <p>{aiResult?.assumptionsAndDisclaimer || ext.moneySurvival.disclaimer}</p>
      </footer>
    </div>
  );
};
