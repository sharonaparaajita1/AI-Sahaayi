import React, { useMemo, useState } from 'react';
import {
  CategoryKey,
  FocusSession,
  PageId,
  PlannerGoal,
  PlannerTask,
} from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { DomainAiChat } from './DomainAiChat';

export interface PersistentTimerState {
  mode: 'countdown' | 'pomodoro' | 'study' | 'short_break' | 'long_break' | 'custom';
  label: string;
  presetSeconds: number;
  secondsLeft: number;
  running: boolean;
  soundEnabled: boolean;
}

interface InteractivePlannerViewProps {
  language: Language;
  tasks: PlannerTask[];
  goals: PlannerGoal[];
  focusSessions: FocusSession[];
  timer: PersistentTimerState;
  onSelectTimerPreset: (
    mode: PersistentTimerState['mode'],
    seconds: number,
    label: string
  ) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  onToggleTimerSound: () => void;
  onToggleTask: (id: string) => void;
  onAddTask: (payload: {
    title: string;
    description?: string;
    category: string;
    priority: PlannerTask['priority'];
    dueDate?: string;
    dueTime?: string;
    recurring?: PlannerTask['recurring'];
    source?: string;
  }) => void;
  onUpdateTask: (id: string, patch: Partial<PlannerTask>) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
  onAddGoal: (title: string, category: string, targetDate?: string) => void;
  onUpdateGoalProgress: (id: string, progress: number) => void;
  onDeleteGoal: (id: string) => void;
  onSendStepsToPlanner: (
    steps: (string | { title: string; category?: string; priority?: PlannerTask['priority']; dueDate?: string })[],
    category: CategoryKey,
    source: string
  ) => void;
  onSaveResponse: (title: string, category: string, content: string) => void;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

export const InteractivePlannerView: React.FC<InteractivePlannerViewProps> = ({
  language,
  tasks,
  goals,
  focusSessions,
  timer,
  onSelectTimerPreset,
  onToggleTimer,
  onResetTimer,
  onToggleTimerSound,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onClearCompleted,
  onAddGoal,
  onUpdateGoalProgress,
  onDeleteGoal,
  onSendStepsToPlanner,
  onSaveResponse,
  onNavigate,
}) => {
  const t = TRANSLATIONS[language].planner;
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));

  // New task form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('academics');
  const [priority, setPriority] = useState<PlannerTask['priority']>('Important & Scheduled');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueTime, setDueTime] = useState('');
  const [recurring, setRecurring] = useState<PlannerTask['recurring']>('none');

  // Task inline edit
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<PlannerTask['priority']>('Important & Scheduled');

  // New goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState('career');
  const [goalDate, setGoalDate] = useState('');

  // Custom timer input
  const [customMinutes, setCustomMinutes] = useState(30);

  const visibleTasks = useMemo(() => {
    const sel = new Date(selectedDate);
    return tasks.filter((task) => {
      if (!task.dueDate) return true;
      if (viewMode === 'daily') {
        return task.dueDate === selectedDate || task.recurring === 'daily';
      }
      if (viewMode === 'weekly') {
        const d = new Date(task.dueDate);
        const diffDays = Math.abs((d.getTime() - sel.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays <= 7 || task.recurring !== 'none';
      }
      return task.dueDate.slice(0, 7) === selectedDate.slice(0, 7) || task.recurring !== 'none';
    });
  }, [tasks, viewMode, selectedDate]);

  const completedCount = tasks.filter((tk) => tk.completed).length;
  const completionPct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  const timerMin = String(Math.floor(timer.secondsLeft / 60)).padStart(2, '0');
  const timerSec = String(timer.secondsLeft % 60).padStart(2, '0');

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      priority,
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      recurring,
      source: 'OpenPlanner Custom Entry',
    });
    setTitle('');
    setDescription('');
  };

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    onAddGoal(goalTitle.trim(), goalCategory, goalDate || undefined);
    setGoalTitle('');
    setGoalDate('');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[16px]">event_note</span>
            <span>Split AI Productivity Workspace</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {t.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-4 bg-surface-lowest/10 backdrop-blur-sm px-4 py-3 rounded-xl">
          <div>
            <div className="font-label-sm text-label-sm text-primary-fixed">Completion</div>
            <div className="font-headline-sm text-headline-sm font-extrabold tabular-nums">
              {completedCount}/{tasks.length} ({completionPct}%)
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('saved-items')}
            className="px-3 py-1.5 rounded-lg bg-surface-lowest text-primary font-label-sm text-label-sm font-bold"
          >
            Saved Vault
          </button>
        </div>
      </div>

      {/* Split Layout: Main Area + Side AI Planner Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* MAIN AREA (7 cols) */}
        <div className="lg:col-span-7 space-y-space-lg">
          {/* Working Focus Timers (Persistent across sections) */}
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-title-md text-title-md font-bold text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[20px]">timer</span>
                  <span>{t.timersTitle}</span>
                </h2>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  Timers stay running even while you browse other OpenPlanner or Student Hub tabs.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTimerSound}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[15px]">
                  {timer.soundEnabled ? 'notifications_active' : 'notifications_off'}
                </span>
                <span>{timer.soundEnabled ? 'Chime On' : 'Muted'}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-gradient-to-r from-[#f5f3f8] to-[#f2daff]/50">
              <div>
                <span className="font-label-sm text-label-sm font-bold text-secondary uppercase">
                  {timer.label}
                </span>
                <div className="font-display-hero text-4xl font-extrabold text-primary tabular-nums">
                  {timerMin}:{timerSec}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {timer.running ? 'pause' : 'play_arrow'}
                  </span>
                  <span>{timer.running ? t.pause : t.start}</span>
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-lowest text-primary font-label-md text-label-md font-semibold"
                >
                  {t.reset}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { mode: 'pomodoro' as const, min: 25, label: 'Pomodoro 25m' },
                { mode: 'study' as const, min: 45, label: 'Study Sprint 45m' },
                { mode: 'countdown' as const, min: 15, label: 'Countdown 15m' },
                { mode: 'short_break' as const, min: 5, label: 'Short Break 5m' },
                { mode: 'long_break' as const, min: 15, label: 'Long Break 15m' },
              ].map((preset) => (
                <button
                  key={preset.mode}
                  type="button"
                  onClick={() => onSelectTimerPreset(preset.mode, preset.min * 60, preset.label)}
                  className={`px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-semibold transition-colors ${
                    timer.mode === preset.mode && timer.presetSeconds === preset.min * 60
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
              <div className="flex items-center gap-1 ml-auto">
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
                  aria-label="Custom timer minutes"
                  className="w-16 px-2 py-1 rounded-lg bg-surface-container-low text-on-surface font-label-sm text-label-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={() =>
                    onSelectTimerPreset('custom', customMinutes * 60, `Custom ${customMinutes}m`)
                  }
                  className="px-2.5 py-1 rounded-lg bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                >
                  Set Custom
                </button>
              </div>
            </div>

            {focusSessions.length > 0 && (
              <div className="pt-2 border-t border-outline-variant/25">
                <div className="font-label-sm text-label-sm font-bold text-on-surface-variant mb-1.5">
                  Recent Completed Focus &amp; Grounding Sessions ({focusSessions.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {focusSessions.slice(0, 5).map((fs) => (
                    <span
                      key={fs.id}
                      className="px-2.5 py-1 rounded-lg bg-surface-container-low font-label-sm text-label-sm text-primary"
                    >
                      {fs.label} • {Math.round(fs.durationSeconds / 60)}m
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Calendar View Controls + Add Task */}
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
                {(['daily', 'weekly', 'monthly'] as const).map((vm) => (
                  <button
                    key={vm}
                    type="button"
                    onClick={() => setViewMode(vm)}
                    className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold capitalize ${
                      viewMode === vm
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {vm}
                  </button>
                ))}
              </div>
              <input
                type="date"
                aria-label="Planner Date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
              />
            </div>

            {/* Add Task Form */}
            <form onSubmit={handleTaskSubmit} className="p-4 rounded-xl bg-surface-container-low space-y-3">
              <div className="font-label-md text-label-md font-bold text-primary">
                {t.addTask}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title (e.g., Revise DBMS Normalization)"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-body-sm"
                />
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional notes or sub-steps"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-body-sm text-body-sm"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-label-sm"
                >
                  <option value="academics">Academics</option>
                  <option value="career">Career &amp; Placement</option>
                  <option value="wellbeing">Wellbeing</option>
                  <option value="safety">Digital Safety</option>
                  <option value="financial">Financial</option>
                  <option value="leadership">Personal Growth</option>
                </select>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PlannerTask['priority'])}
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-label-sm"
                >
                  <option value="Urgent & Important">Urgent &amp; Important</option>
                  <option value="Important & Scheduled">Important &amp; Scheduled</option>
                  <option value="Quick Win">Quick Win</option>
                  <option value="Routine">Routine</option>
                </select>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-label-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="flex-1 px-2.5 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-label-sm"
                  />
                  <select
                    value={recurring}
                    onChange={(e) => setRecurring(e.target.value as PlannerTask['recurring'])}
                    className="px-2.5 py-2 rounded-xl bg-surface-container-lowest text-on-surface font-label-sm text-label-sm"
                  >
                    <option value="none">One-time</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container"
                >
                  + {t.addTask}
                </button>
              </div>
            </form>

            {/* Task List */}
            <div className="flex items-center justify-between">
              <h3 className="font-title-md text-title-md font-bold text-on-surface">
                {viewMode.toUpperCase()} SCHEDULE ({visibleTasks.length})
              </h3>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={onClearCompleted}
                  className="font-label-sm text-label-sm text-secondary font-semibold hover:underline"
                >
                  Clear Completed ({completedCount})
                </button>
              )}
            </div>

            {visibleTasks.length === 0 ? (
              <div className="p-6 rounded-xl bg-surface-container-low text-center font-body-sm text-body-sm text-on-surface-variant">
                No tasks scheduled for this {viewMode} view yet. Add a task above or ask the AI Planner
                Assistant to build a timetable!
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-3.5 rounded-xl border transition-colors flex flex-col gap-2 ${
                      task.completed
                        ? 'bg-surface-container-low/60 border-outline-variant/20 opacity-75'
                        : 'bg-surface-container-low border-outline-variant/35'
                    }`}
                  >
                    {editingTaskId === task.id ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="flex-1 px-3 py-1.5 rounded-lg bg-surface-container-lowest font-body-sm text-body-sm"
                        />
                        <select
                          value={editPriority}
                          onChange={(e) =>
                            setEditPriority(e.target.value as PlannerTask['priority'])
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest font-label-sm text-label-sm"
                        >
                          <option value="Urgent & Important">Urgent &amp; Important</option>
                          <option value="Important & Scheduled">Important &amp; Scheduled</option>
                          <option value="Quick Win">Quick Win</option>
                          <option value="Routine">Routine</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (editTitle.trim()) {
                              onUpdateTask(task.id, {
                                title: editTitle.trim(),
                                priority: editPriority,
                              });
                            }
                            setEditingTaskId(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          className="flex items-start gap-2.5 text-left flex-1"
                        >
                          <span className="material-symbols-outlined text-[20px] text-primary mt-0.5">
                            {task.completed ? 'check_box' : 'check_box_outline_blank'}
                          </span>
                          <div>
                            <div
                              className={`font-body-md text-body-md font-semibold ${
                                task.completed ? 'line-through text-on-surface-variant' : 'text-on-surface'
                              }`}
                            >
                              {task.title}
                            </div>
                            {task.description && (
                              <div className="font-body-sm text-body-sm text-on-surface-variant">
                                {task.description}
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2 mt-1 font-label-sm text-label-sm text-on-surface-variant">
                              <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-semibold">
                                {task.priority}
                              </span>
                              <span className="capitalize">{task.category}</span>
                              {task.dueDate && <span>Due: {task.dueDate}</span>}
                              {task.dueTime && <span>{task.dueTime}</span>}
                              {task.recurring && task.recurring !== 'none' && (
                                <span className="text-secondary font-semibold">
                                  ↻ {task.recurring}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTaskId(task.id);
                              setEditTitle(task.title);
                              setEditPriority(task.priority);
                            }}
                            aria-label="Edit task"
                            className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task.id)}
                            aria-label="Delete task"
                            className="p-1.5 rounded-lg hover:bg-error-container text-on-surface-variant hover:text-error"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Goals & Milestones */}
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[20px]">flag</span>
              <span>Goals &amp; Milestones Tracker ({goals.length})</span>
            </h2>
            <form onSubmit={handleGoalSubmit} className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Goal milestone (e.g., Complete Python & SQL portfolio)"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
              />
              <select
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value)}
                className="px-3 py-2 rounded-xl bg-surface-container-low font-label-sm text-label-sm"
              >
                <option value="career">Career</option>
                <option value="academics">Academics</option>
                <option value="wellbeing">Wellbeing</option>
                <option value="financial">Financial</option>
                <option value="leadership">Leadership</option>
              </select>
              <input
                type="date"
                value={goalDate}
                onChange={(e) => setGoalDate(e.target.value)}
                className="px-3 py-2 rounded-xl bg-surface-container-low font-label-sm text-label-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                + {t.addGoal}
              </button>
            </form>

            {goals.length > 0 && (
              <div className="space-y-3">
                {goals.map((g) => (
                  <div key={g.id} className="p-3.5 rounded-xl bg-surface-container-low space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-title-md text-title-md font-bold text-primary">
                          {g.title}
                        </div>
                        <div className="font-label-sm text-label-sm text-on-surface-variant capitalize">
                          {g.category}
                          {g.targetDate ? ` • Target ${g.targetDate}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-label-md text-label-md font-extrabold text-secondary tabular-nums">
                          {g.progress}%
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteGoal(g.id)}
                          aria-label="Delete goal"
                          className="text-on-surface-variant hover:text-error"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={g.progress}
                      onChange={(e) => onUpdateGoalProgress(g.id, Number(e.target.value))}
                      className="w-full accent-primary cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SIDE PANEL: Custom AI Planner Assistant (5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <DomainAiChat
            domain="planner"
            title={t.aiAssistantTitle}
            subtitle="Ask AI to break down goals, build timetables, and send approved tasks straight into OpenPlanner."
            language={language}
            starterPrompts={[
              'Create a 7-day exam revision plan for Data Structures and Operating Systems.',
              'Break my final-year placement preparation into weekly tasks for 30 days.',
              'Balance my daily study sprints with 15-minute evening wellbeing recovery.',
            ]}
            contextHint={`Current pending tasks count: ${tasks.filter((tk) => !tk.completed).length}. Active goals: ${goals.map((g) => g.title).join(', ') || 'None yet'}.`}
            onSendStepsToPlanner={onSendStepsToPlanner}
            onSaveResponse={onSaveResponse}
            fallbackCategory="academics"
            compact
          />
        </div>
      </div>
    </div>
  );
};
