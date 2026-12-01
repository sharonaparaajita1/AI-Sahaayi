import React, { useMemo, useState } from 'react';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { safeJsonParse } from '../utils/safeJson';
import { DomainAiChat } from './DomainAiChat';
import { MoodEntry } from './ModulesHubView';

interface CycleLog {
  id: string;
  date: string; // YYYY-MM-DD
  isPeriodDay: boolean;
  flow: 'None' | 'Light' | 'Medium' | 'Heavy';
  symptoms: string[];
  pmsMood: string;
  energy: number; // 1-5
  focus: number; // 1-5
  note: string;
}

interface HealthStorageState {
  cycleLength: number;
  lastPeriodStart: string;
  logs: CycleLog[];
  pcosTracker: {
    sleepHours: number;
    waterGlasses: number;
    movementMin: number;
    stressLevel: number;
  };
  pregnancyLmp: string;
}

const HEALTH_KEY = 'ai_sahaayi_health_logs_v1';

const SYMPTOM_OPTIONS = [
  'Cramps',
  'Fatigue',
  'Bloating',
  'Headache',
  'Backache',
  'Acne / Skin Change',
  'Food Cravings',
];

const PMS_MOOD_OPTIONS = ['Calm', 'Happy', 'Sensitive', 'Irritable', 'Anxious', 'Low Energy'];

interface WomensHealthViewProps {
  language: Language;
  moodEntries: MoodEntry[];
  onAddMoodEntry: (mood: string, note: string) => void;
  onSaveItem: (title: string, category: string, description: string, itemType?: 'note' | 'ai_response') => void;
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

function loadHealthState(): HealthStorageState {
  const today = new Date();
  const twoWeeksAgo = new Date(today);
  twoWeeksAgo.setDate(today.getDate() - 10);
  const defaultState: HealthStorageState = {
    cycleLength: 28,
    lastPeriodStart: twoWeeksAgo.toISOString().slice(0, 10),
    logs: [],
    pcosTracker: {
      sleepHours: 7,
      waterGlasses: 7,
      movementMin: 30,
      stressLevel: 2,
    },
    pregnancyLmp: '',
  };
  try {
    const raw = localStorage.getItem(HEALTH_KEY);
    if (!raw) return defaultState;
    const parsed = safeJsonParse<Partial<HealthStorageState>>(raw, defaultState);
    return {
      ...defaultState,
      ...parsed,
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      pcosTracker: parsed.pcosTracker || defaultState.pcosTracker,
    };
  } catch {
    return defaultState;
  }
}

export const WomensHealthView: React.FC<WomensHealthViewProps> = ({
  language,
  moodEntries,
  onAddMoodEntry,
  onSaveItem,
  onSendStepsToPlanner,
  onNavigate,
}) => {
  const ext = getExtText(language);
  const wh = ext.womensHealth;

  const [tab, setTab] = useState<'cycle' | 'pcos' | 'pregnancy'>('cycle');
  const [state, setState] = useState<HealthStorageState>(loadHealthState);

  const persistState = (next: HealthStorageState) => {
    setState(next);
    try {
      localStorage.setItem(HEALTH_KEY, JSON.stringify(next));
    } catch {
      // ignore storage limits
    }
  };

  // Cycle form inputs
  const [logDate, setLogDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isPeriodDay, setIsPeriodDay] = useState(true);
  const [flow, setFlow] = useState<CycleLog['flow']>('Medium');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [pmsMood, setPmsMood] = useState('Calm');
  const [energy, setEnergy] = useState(3);
  const [focus, setFocus] = useState(3);
  const [logNote, setLogNote] = useState('');
  const [syncToMood, setSyncToMood] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  // Calendar view month
  const [calMonth, setCalMonth] = useState(() => new Date().toISOString().slice(0, 7)); // YYYY-MM

  const cycleStats = useMemo(() => {
    const startMs = new Date(state.lastPeriodStart + 'T00:00:00').getTime();
    const todayMs = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00').getTime();
    const diffDays = Number.isNaN(startMs)
      ? 1
      : Math.floor((todayMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
    const cycleDay = Math.max(1, diffDays);
    const nextDateObj = new Date(startMs || todayMs);
    nextDateObj.setDate(nextDateObj.getDate() + state.cycleLength);
    const nextEstimatedDate = nextDateObj.toISOString().slice(0, 10);

    const ovulDateObj = new Date(nextDateObj);
    ovulDateObj.setDate(nextDateObj.getDate() - 14);
    const ovulEstimatedDate = ovulDateObj.toISOString().slice(0, 10);

    let phase = 'Follicular Phase';
    if (cycleDay <= 5) phase = 'Menstrual Phase';
    else if (cycleDay >= Math.max(10, state.cycleLength - 16) && cycleDay <= Math.max(16, state.cycleLength - 12))
      phase = 'Estimated Ovulation Window';
    else if (cycleDay > state.cycleLength - 12) phase = 'Luteal / Pre-Menstrual Phase';

    return { cycleDay, nextEstimatedDate, ovulEstimatedDate, phase };
  }, [state.lastPeriodStart, state.cycleLength]);

  const calendarCells = useMemo(() => {
    const [yrStr, moStr] = calMonth.split('-');
    const year = Number(yrStr);
    const monthIdx = Number(moStr) - 1;
    const firstDay = new Date(year, monthIdx, 1).getDay();
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();

    const nextStart = new Date(cycleStats.nextEstimatedDate + 'T00:00:00').getTime();
    const predSet = new Set<string>();
    for (let i = 0; i < 5; i += 1) {
      const d = new Date(nextStart);
      d.setDate(d.getDate() + i);
      predSet.add(d.toISOString().slice(0, 10));
    }

    const cells: {
      day: number | null;
      dateStr?: string;
      loggedPeriod?: boolean;
      predictedPeriod?: boolean;
      hasLog?: boolean;
    }[] = [];

    for (let i = 0; i < firstDay; i += 1) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateStr = `${yrStr}-${moStr}-${String(d).padStart(2, '0')}`;
      const matchLog = state.logs.find((l) => l.date === dateStr);
      cells.push({
        day: d,
        dateStr,
        loggedPeriod: Boolean(matchLog?.isPeriodDay),
        predictedPeriod: predSet.has(dateStr),
        hasLog: Boolean(matchLog),
      });
    }
    return cells;
  }, [calMonth, state.logs, cycleStats.nextEstimatedDate]);

  const pregnancyStats = useMemo(() => {
    if (!state.pregnancyLmp) return null;
    const lmp = new Date(state.pregnancyLmp + 'T00:00:00').getTime();
    const today = new Date().getTime();
    if (Number.isNaN(lmp) || today < lmp) return null;
    const daysPregnant = Math.floor((today - lmp) / (1000 * 60 * 60 * 24));
    const weeks = Math.min(42, Math.floor(daysPregnant / 7));
    const remDays = daysPregnant % 7;
    const eddObj = new Date(lmp);
    eddObj.setDate(eddObj.getDate() + 280);
    const trimester = weeks < 13 ? '1st Trimester' : weeks < 27 ? '2nd Trimester' : '3rd Trimester';
    return { weeks, remDays, edd: eddObj.toISOString().slice(0, 10), trimester };
  }, [state.pregnancyLmp]);

  const handleAddCycleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newEntry: CycleLog = {
      id: `cyc-${Date.now()}`,
      date: logDate,
      isPeriodDay,
      flow: isPeriodDay ? flow : 'None',
      symptoms: selectedSymptoms,
      pmsMood,
      energy,
      focus,
      note: logNote.trim(),
    };
    const nextLogs = [newEntry, ...state.logs.filter((l) => l.date !== logDate)];
    const nextStart =
      isPeriodDay && (!state.lastPeriodStart || logDate >= state.lastPeriodStart)
        ? logDate
        : state.lastPeriodStart;
    persistState({ ...state, lastPeriodStart: nextStart, logs: nextLogs });

    if (syncToMood) {
      onAddMoodEntry(
        pmsMood,
        `Cycle Day check-in (${logDate}): Energy ${energy}/5, Focus ${focus}/5${
          selectedSymptoms.length ? `, Symptoms: ${selectedSymptoms.join(', ')}` : ''
        }${logNote.trim() ? ` — ${logNote.trim()}` : ''}`
      );
    }
    setLogNote('');
  };

  const downloadIcsReminder = () => {
    const dt = cycleStats.nextEstimatedDate.replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//AI Sahaayi 2.0//Womens Health//EN',
      'BEGIN:VEVENT',
      `UID:sahaayi-cycle-${dt}@local`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dt}`,
      'SUMMARY:Estimated Period Start Reminder (Personal Awareness)',
      'DESCRIPTION:Educational estimate from AI Sahaayi Menstrual Tracker (not a medical diagnosis).',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sahaayi-cycle-reminder-${cycleStats.nextEstimatedDate}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[17px]">lock</span>
            <span>{wh.badge}</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {wh.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">{wh.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('modules-and-student-hub', 'wellbeing')}
            className="px-4 py-2 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold"
          >
            {ext.unifiedNav.moodWellbeing}
          </button>
          <a
            href="tel:14416"
            className="px-4 py-2 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md font-bold"
          >
            Tele-MANAS 14416
          </a>
        </div>
      </div>

      {/* Explicit Medical Disclaimer + Local Privacy Notice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-primary-fixed/35 text-on-primary-fixed font-body-sm text-body-sm flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[20px] shrink-0">devices</span>
          <span>{wh.devicePrivacyNote}</span>
        </div>
        <div className="p-4 rounded-xl bg-secondary-fixed/50 text-on-secondary-fixed font-body-sm text-body-sm flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[20px] shrink-0">medical_information</span>
          <span>{wh.medicalDisclaimer}</span>
        </div>
      </div>

      {/* Sub-Tabs A, B, C */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'cycle' as const, label: wh.tabs.cycle, icon: 'calendar_month' },
          { id: 'pcos' as const, label: wh.tabs.pcos, icon: 'health_and_safety' },
          { id: 'pregnancy' as const, label: wh.tabs.pregnancy, icon: 'pregnant_woman' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 rounded-xl font-label-md text-label-md font-semibold flex items-center gap-2 transition-colors ${
              tab === item.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* SUB-TAB A: MENSTRUAL CYCLE & PERIOD TRACKER */}
      {tab === 'cycle' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <div className="lg:col-span-7 space-y-space-md">
            {/* Cycle Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/25">
                <span className="font-label-sm text-label-sm text-secondary font-bold">
                  {wh.cycleDay}
                </span>
                <div className="font-headline-lg text-headline-lg font-extrabold text-primary tabular-nums mt-1">
                  Day {cycleStats.cycleDay}
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {cycleStats.phase}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/25">
                <span className="font-label-sm text-label-sm text-secondary font-bold">
                  {wh.nextPredicted}
                </span>
                <div className="font-title-md text-title-md font-extrabold text-primary mt-1">
                  {cycleStats.nextEstimatedDate}
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Estimate (Not medical diagnosis)
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/25 space-y-2">
                <label className="block font-label-sm text-label-sm text-secondary font-bold">
                  Avg Cycle Length (Days)
                </label>
                <input
                  type="number"
                  min={21}
                  max={45}
                  value={state.cycleLength}
                  onChange={(e) =>
                    persistState({
                      ...state,
                      cycleLength: Math.max(21, Math.min(45, Number(e.target.value) || 28)),
                    })
                  }
                  className="w-24 px-2.5 py-1 rounded-lg bg-surface-container-low font-title-md text-title-md font-bold text-primary"
                />
                <button
                  type="button"
                  onClick={downloadIcsReminder}
                  className="block font-label-sm text-label-sm text-primary underline font-semibold"
                >
                  {wh.exportCalendarBtn}
                </button>
              </div>
            </div>

            {/* Interactive Cycle Calendar */}
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-title-md text-title-md font-bold text-primary">
                  Cycle Calendar &amp; Predictions
                </h2>
                <input
                  type="month"
                  value={calMonth}
                  onChange={(e) => setCalMonth(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low font-label-sm text-label-sm font-semibold text-primary"
                />
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center font-label-sm text-label-sm font-bold text-secondary">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell, idx) =>
                  cell.day === null ? (
                    <div key={`empty-${idx}`} className="h-11 rounded-lg bg-surface-container-low/30" />
                  ) : (
                    <button
                      key={cell.dateStr}
                      type="button"
                      onClick={() => cell.dateStr && setLogDate(cell.dateStr)}
                      className={`h-11 rounded-xl flex flex-col items-center justify-center font-label-md text-label-md tabular-nums transition-colors ${
                        cell.loggedPeriod
                          ? 'bg-primary text-on-primary font-bold'
                          : cell.predictedPeriod
                            ? 'bg-secondary-fixed text-on-secondary-fixed font-bold border border-secondary/40'
                            : cell.dateStr === logDate
                              ? 'bg-primary-fixed text-on-primary-fixed font-bold'
                              : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <span>{cell.day}</span>
                      {cell.hasLog && <span className="w-1.5 h-1.5 rounded-full bg-current mt-0.5" />}
                    </button>
                  )
                )}
              </div>
              <div className="flex flex-wrap gap-4 font-label-sm text-label-sm text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-primary inline-block" /> Logged Period
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-secondary-fixed inline-block border border-secondary/40" />{' '}
                  Estimated Upcoming Period
                </span>
              </div>
            </div>

            {/* Log Period, Symptoms, PMS Mood, Energy & Focus */}
            <form
              onSubmit={handleAddCycleLog}
              className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4"
            >
              <h2 className="font-title-md text-title-md font-bold text-primary">
                {wh.logPeriodStart}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <span className="font-label-sm text-label-sm font-bold">Date</span>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                </label>
                <label className="flex items-center gap-2 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPeriodDay}
                    onChange={(e) => setIsPeriodDay(e.target.checked)}
                    className="accent-primary w-4 h-4"
                  />
                  <span className="font-label-md text-label-md font-semibold">Period Day</span>
                </label>
                {isPeriodDay && (
                  <label className="block space-y-1">
                    <span className="font-label-sm text-label-sm font-bold">Flow</span>
                    <select
                      value={flow}
                      onChange={(e) => setFlow(e.target.value as CycleLog['flow'])}
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                    >
                      <option value="Light">Light</option>
                      <option value="Medium">Medium</option>
                      <option value="Heavy">Heavy</option>
                    </select>
                  </label>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="font-label-sm text-label-sm font-bold">Symptoms</span>
                <div className="flex flex-wrap gap-1.5">
                  {SYMPTOM_OPTIONS.map((s) => {
                    const active = selectedSymptoms.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          setSelectedSymptoms((prev) =>
                            active ? prev.filter((x) => x !== s) : [...prev, s]
                          )
                        }
                        className={`px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold ${
                          active
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-low text-on-surface-variant'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-label-sm text-label-sm font-bold">PMS &amp; Emotional Pattern</span>
                <div className="flex flex-wrap gap-1.5">
                  {PMS_MOOD_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPmsMood(m)}
                      className={`px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold ${
                        pmsMood === m
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1">
                  <span className="font-label-sm text-label-sm font-bold">
                    Energy Level: {energy}/5
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={energy}
                    onChange={(e) => setEnergy(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-label-sm text-label-sm font-bold">
                    Study / Work Focus: {focus}/5
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={focus}
                    onChange={(e) => setFocus(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                </label>
              </div>

              <textarea
                rows={2}
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Optional note on sleep, pain, hydration, or mood..."
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
              />

              <label className="flex items-center gap-2 cursor-pointer font-body-sm text-body-sm">
                <input
                  type="checkbox"
                  checked={syncToMood}
                  onChange={(e) => setSyncToMood(e.target.checked)}
                  className="accent-primary w-4 h-4"
                />
                <span>{wh.connectMoodBtn}</span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold"
                >
                  Save Local Log
                </button>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="px-3.5 py-2 rounded-xl bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold"
                  >
                    {wh.clearHealthData}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.removeItem(HEALTH_KEY);
                        setState(loadHealthState());
                        setConfirmClear(false);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-error text-on-error font-label-sm text-label-sm font-bold"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container font-label-sm text-label-sm"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Mood Correlation & Cycle History */}
          <div className="lg:col-span-5 space-y-space-md">
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-3">
              <h3 className="font-title-md text-title-md font-bold text-primary">
                {wh.moodCorrelationTitle}
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Recent mood journal logs alongside your local cycle logs help you notice natural energy &amp; PMS mood rhythms.
              </p>
              {moodEntries.slice(0, 4).map((me) => (
                <div key={me.id} className="p-3 rounded-xl bg-surface-container-low">
                  <div className="font-label-sm text-label-sm font-bold text-primary">
                    {me.mood} • {new Date(me.createdAt).toLocaleDateString()}
                  </div>
                  {me.note && (
                    <div className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      {me.note}
                    </div>
                  )}
                </div>
              ))}
              {state.logs.slice(0, 5).map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-primary-fixed/25 space-y-1">
                  <div className="font-label-sm text-label-sm font-bold text-primary">
                    {log.date} • {log.isPeriodDay ? `Period (${log.flow})` : 'Cycle Check-in'} • Mood:{' '}
                    {log.pmsMood}
                  </div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant">
                    Energy {log.energy}/5 • Focus {log.focus}/5
                    {log.symptoms.length > 0 ? ` • ${log.symptoms.join(', ')}` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB B: PCOS / PCOD & HORMONAL HEALTH */}
      {tab === 'pcos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <div className="lg:col-span-7 space-y-space-md">
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                {wh.tabs.pcos}
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                PCOS/PCOD affects hormonal balance and ovulation. Early lifestyle rhythm, balanced nutrition, gentle strength/cardio movement, and doctor guidance make a huge difference.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                  <h3 className="font-title-md text-title-md font-bold text-primary">
                    Common Awareness Signs
                  </h3>
                  <ul className="space-y-1 font-body-sm text-body-sm text-on-surface-variant">
                    <li>• Irregular cycles (&gt;35 days or fewer than 8 cycles/year)</li>
                    <li>• Persistent facial/chin hair, hair thinning, or cystic acne</li>
                    <li>• Energy crashes after sugary meals or sudden weight gain</li>
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                  <h3 className="font-title-md text-title-md font-bold text-primary">
                    Indian Nutrition &amp; Movement
                  </h3>
                  <ul className="space-y-1 font-body-sm text-body-sm text-on-surface-variant">
                    <li>• Pair carbs with protein &amp; fiber (dal, sprouts, paneer, eggs, millets)</li>
                    <li>• 30 min brisk walking, Surya Namaskar, or light strength 5×/week</li>
                    <li>• Consistent 7–8h sleep schedule to support insulin &amp; cortisol balance</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low space-y-3">
                <h3 className="font-title-md text-title-md font-bold text-primary">
                  Daily Hormonal Wellness Tracker (Saved on Device)
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: 'Sleep (hrs)',
                      val: state.pcosTracker.sleepHours,
                      key: 'sleepHours' as const,
                    },
                    {
                      label: 'Water (glasses)',
                      val: state.pcosTracker.waterGlasses,
                      key: 'waterGlasses' as const,
                    },
                    {
                      label: 'Movement (min)',
                      val: state.pcosTracker.movementMin,
                      key: 'movementMin' as const,
                    },
                    {
                      label: 'Stress (1–5)',
                      val: state.pcosTracker.stressLevel,
                      key: 'stressLevel' as const,
                    },
                  ].map((metric) => (
                    <label key={metric.key} className="block space-y-1">
                      <span className="font-label-sm text-label-sm font-bold text-on-surface-variant">
                        {metric.label}
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={240}
                        value={metric.val}
                        onChange={(e) =>
                          persistState({
                            ...state,
                            pcosTracker: {
                              ...state.pcosTracker,
                              [metric.key]: Math.max(0, Number(e.target.value) || 0),
                            },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest font-title-md text-title-md font-bold text-primary"
                      />
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSendStepsToPlanner(
                      [
                        'Eat protein + fiber breakfast within 90 mins of waking',
                        'Complete 30-min walk or yoga movement session',
                        'Wind down screens 30 mins before sleep target',
                      ],
                      'wellbeing',
                      'PCOS / Hormonal Daily Rhythm'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                >
                  Send Hormonal Rhythm Habits to OpenPlanner
                </button>
              </div>

              <div className="p-4 rounded-xl bg-error-container/60 text-on-error-container space-y-1.5">
                <h3 className="font-label-md text-label-md font-bold">When to Consult a Gynecologist</h3>
                <p className="font-body-sm text-body-sm">
                  See a doctor if you miss periods for 3+ months, bleed heavily through pads every hour, experience severe pelvic pain, or notice rapid unexplained weight/hair changes.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <DomainAiChat
              domain="womens_health"
              title="Hormonal & Cycle Educational AI"
              subtitle="Educational guidance on PCOS/PCOD nutrition, cycle tracking & doctor prep."
              language={language}
              starterPrompts={[
                'Give me an affordable Indian student hostel meal plan supportive for PCOS.',
                'What questions should I ask my gynecologist at my first PCOS checkup?',
                'Gentle exercises I can do during painful period cramps.',
              ]}
              onSaveResponse={(title, cat, content) => onSaveItem(title, cat, content, 'ai_response')}
              onSendStepsToPlanner={onSendStepsToPlanner}
              fallbackCategory="wellbeing"
              compact
            />
          </div>
        </div>
      )}

      {/* SUB-TAB C: PREGNANCY & POSTPARTUM SUPPORT */}
      {tab === 'pregnancy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          <div className="lg:col-span-7 space-y-space-md">
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                {wh.tabs.pregnancy}
              </h2>

              <div className="p-4 rounded-xl bg-surface-container-low space-y-3">
                <label className="block space-y-1">
                  <span className="font-label-sm text-label-sm font-bold text-primary">
                    Last Menstrual Period (LMP) Date — Basic Week &amp; Trimester Estimator
                  </span>
                  <input
                    type="date"
                    value={state.pregnancyLmp}
                    onChange={(e) => persistState({ ...state, pregnancyLmp: e.target.value })}
                    className="px-3.5 py-2 rounded-xl bg-surface-container-lowest font-body-sm text-body-sm"
                  />
                </label>

                {pregnancyStats && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 rounded-xl bg-primary-fixed text-on-primary-fixed">
                      <div className="font-label-sm text-label-sm">Estimated Progress</div>
                      <div className="font-title-md text-title-md font-extrabold">
                        Week {pregnancyStats.weeks} (+{pregnancyStats.remDays}d)
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-secondary-fixed text-on-secondary-fixed">
                      <div className="font-label-sm text-label-sm">Stage</div>
                      <div className="font-title-md text-title-md font-extrabold">
                        {pregnancyStats.trimester}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-surface-container-lowest text-primary">
                      <div className="font-label-sm text-label-sm">Estimated Due Date</div>
                      <div className="font-title-md text-title-md font-extrabold">
                        {pregnancyStats.edd}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-surface-container-low space-y-1.5">
                  <h3 className="font-title-md text-title-md font-bold text-primary">
                    Postpartum Recovery &amp; Care
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Rest, iron/calcium-rich hydration, pelvic floor recovery, and asking family for practical help matter. Persistent sadness or overwhelm beyond 2 weeks deserves gentle clinical care (Tele-MANAS 14416).
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
                  <h3 className="font-title-md text-title-md font-bold text-primary">
                    Young Mothers Returning to Study or Work
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Explore flexible/remote roles, college maternity leave concessions, UGC/university extensions, and phased study blocks.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onSendStepsToPlanner(
                        [
                          'Check university / employer maternity flexibility & childcare support policy',
                          'Schedule two distraction-free 30-minute upskilling blocks this week',
                          'Update resume focusing on skills and recent projects without apology for care break',
                        ],
                        'career',
                        'Returning Mother Career Plan'
                      )
                    }
                    className="px-3.5 py-2 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                  >
                    Send Return-to-Study/Work Plan to OpenPlanner
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-error-container text-on-error-container space-y-1.5">
                <div className="font-label-md text-label-md font-bold">
                  Medical Warning Signs — Seek Immediate Hospital Care (112 / 108 / 102)
                </div>
                <p className="font-body-sm text-body-sm">
                  Severe headache or blurred vision, sudden swelling of face/hands, heavy vaginal bleeding, high fever, severe abdominal pain, shortness of breath, or reduced baby movement.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <DomainAiChat
              domain="womens_health"
              title="Pregnancy & Return-to-Work Companion"
              subtitle="Supportive nutrition, postpartum care & returning-mother study/career guidance."
              language={language}
              starterPrompts={[
                'How can a new mother gently resume college coursework or IT upskilling in 1 hour/day?',
                'What nutritious Indian iron & folate foods support postpartum recovery?',
                'How do I explain a maternity break confidently in an interview?',
              ]}
              onSaveResponse={(title, cat, content) => onSaveItem(title, cat, content, 'ai_response')}
              onSendStepsToPlanner={onSendStepsToPlanner}
              fallbackCategory="career"
              compact
            />
          </div>
        </div>
      )}
    </div>
  );
};
