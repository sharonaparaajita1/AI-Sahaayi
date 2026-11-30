import React, { useEffect, useState } from 'react';
import {
  CategoryKey,
  PageId,
  PlannerTask,
  SUPPORT_MODULES,
} from '../data/sahaayiData';
import { Language } from '../i18n/translations';
import { BreathingStudio } from './BreathingStudio';
import { DomainAiChat } from './DomainAiChat';
import { safeFetchJson } from '../utils/safeJson';

export interface MoodEntry {
  id: string;
  mood: string;
  note: string;
  createdAt: string;
}

interface CareerBlueprintResult {
  careerSuitability: string[];
  skillsRequired: string[];
  skillsMissing: string[];
  coursesToLearn: string[];
  projectsToComplete: string[];
  certifications: string[];
  internshipPrep: string[];
  resumeDevelopment: string[];
  interviewPrep: string[];
  placementReadinessChecklist: string[];
}

interface ModulesHubViewProps {
  language: Language;
  initialCategory: CategoryKey;
  moodEntries: MoodEntry[];
  onAddMoodEntry: (mood: string, note: string) => void;
  onDeleteMoodEntry: (id: string) => void;
  onLogFocusSession: (mode: string, durationSeconds: number, label: string) => void;
  onSendStepsToPlanner: (
    steps: (string | { title: string; category?: string; priority?: PlannerTask['priority']; dueDate?: string })[],
    category: CategoryKey,
    source: string
  ) => void;
  onSaveItem: (
    title: string,
    category: string,
    description: string,
    itemType?: 'ai_response' | 'roadmap' | 'study_plan' | 'resource' | 'breathing_preset' | 'note'
  ) => void;
  onOpenInAssistant: (prompt: string) => void;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

export const ModulesHubView: React.FC<ModulesHubViewProps> = ({
  language,
  initialCategory,
  moodEntries,
  onAddMoodEntry,
  onDeleteMoodEntry,
  onLogFocusSession,
  onSendStepsToPlanner,
  onSaveItem,
  onOpenInAssistant,
  onNavigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>(initialCategory);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const activeModule =
    SUPPORT_MODULES.find((m) => m.id === selectedCategory) || SUPPORT_MODULES[0];

  // Category B: 10-Part Career Blueprint state
  const [education, setEducation] = useState('B.Sc / B.Tech / B.Com Student');
  const [department, setDepartment] = useState('Computer Science & Applications');
  const [skills, setSkills] = useState('Python basics, HTML/CSS, communication');
  const [interests, setInterests] = useState('Problem solving, building user-friendly apps, analytics');
  const [targetCareer, setTargetCareer] = useState('Software Developer / Data Analyst');
  const [experienceLevel, setExperienceLevel] = useState('Final-Year Student / Fresher');
  const [blueprint, setBlueprint] = useState<CareerBlueprintResult | null>(null);
  const [blueprintLoading, setBlueprintLoading] = useState(false);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);

  // Category B: Job Tracker (session state)
  const [jobs, setJobs] = useState([
    { id: 'j1', company: 'Campus Placement Drive', role: 'Software / Analyst Trainee', status: 'Preparing' },
  ]);
  const [newCompany, setNewCompany] = useState('');
  const [newRole, setNewRole] = useState('');

  // Category C: Mood Check-in
  const [selectedMood, setSelectedMood] = useState('Calm');
  const [moodNote, setMoodNote] = useState('');

  // Category D: Cyber Privacy Audit Checklist
  const [cyberChecklist, setCyberChecklist] = useState([
    { id: 'c1', label: 'Authenticator-app 2FA active on primary Gmail & WhatsApp', done: false },
    { id: 'c2', label: 'Social accounts switched to Private with unknown DMs restricted', done: false },
    { id: 'c3', label: 'Unique strong password manager setup (no reused passwords)', done: false },
    { id: 'c4', label: 'Saved screenshot evidence rule understood (never delete threats)', done: false },
    { id: 'c5', label: 'Emergency helpline numbers 1930 & 181 saved on speed dial', done: false },
  ]);

  // Category E: Financial 50/30/20 Calculator
  const [monthlyAllowance, setMonthlyAllowance] = useState(8000);
  const [fixedExpenses, setFixedExpenses] = useState(3500);

  // Category F: Habit Consistency Tracker
  const [habits, setHabits] = useState([
    { id: 'h1', label: 'Spoke up once using Point-Reason-Example structure today', done: false },
    { id: 'h2', label: '25-minute distraction-free deep learning sprint completed', done: false },
    { id: 'h3', label: 'Practiced 1 assertive boundary or gratitude reflection', done: false },
  ]);

  const generateCareerBlueprint = async (e: React.FormEvent) => {
    e.preventDefault();
    setBlueprintLoading(true);
    setBlueprintError(null);
    try {
      const { ok, data } = await safeFetchJson<CareerBlueprintResult & { error?: string }>(
        '/api/career-blueprint',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            education,
            department,
            skills,
            interests,
            targetCareer,
            experienceLevel,
            language,
          }),
        }
      );
      if (!ok) throw new Error(data.error || 'Could not generate career blueprint.');
      setBlueprint(data);
    } catch (err) {
      setBlueprintError(err instanceof Error ? err.message : 'Unable to generate blueprint.');
    } finally {
      setBlueprintLoading(false);
    }
  };

  const remainingAfterFixed = Math.max(0, monthlyAllowance - fixedExpenses);
  const recommendedSavings = Math.round(monthlyAllowance * 0.2);
  const needsBudget = Math.round(monthlyAllowance * 0.5);
  const wantsBudget = Math.max(0, monthlyAllowance - needsBudget - recommendedSavings);

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Category Selector Tabs (A - F) */}
      <div className="flex flex-wrap gap-2">
        {SUPPORT_MODULES.map((mod) => {
          const isActive = mod.id === selectedCategory;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelectedCategory(mod.id)}
              className={`px-4 py-2.5 rounded-xl font-label-md text-label-md font-semibold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{mod.icon}</span>
              <span>
                {mod.code}: {mod.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Module Overview Header */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-2 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[18px]">{activeModule.icon}</span>
            <span>{activeModule.code} • Interactive Support Module</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {activeModule.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">
            <strong>Challenges addressed:</strong> {activeModule.problemsAddressed}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('interactive-planner')}
            className="px-4 py-2 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold"
          >
            OpenPlanner
          </button>
          <button
            type="button"
            onClick={() => onOpenInAssistant(activeModule.starterPrompts[0])}
            className="px-4 py-2 rounded-xl bg-surface-lowest/15 hover:bg-surface-lowest/25 text-surface font-label-md text-label-md font-semibold"
          >
            Full Assistant View
          </button>
        </div>
      </div>

      {/* Subfeatures Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {activeModule.subfeatures.map((sf) => (
          <div
            key={sf}
            className="p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/25 font-label-sm text-label-sm text-on-surface flex items-start gap-2"
          >
            <span className="material-symbols-outlined text-[16px] text-secondary shrink-0 mt-0.5">
              check_circle
            </span>
            <span>{sf}</span>
          </div>
        ))}
      </div>

      {/* Split Workspace: Module Interactive Tools (Left 7 cols) + Domain AI Chat (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        <div className="lg:col-span-7 space-y-space-lg">
          {/* CATEGORY A: ACADEMICS */}
          {selectedCategory === 'academics' && (
            <div className="space-y-4">
              {activeModule.guides.map((guide) => (
                <div
                  key={guide.title}
                  className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title-md text-title-md font-bold text-primary">
                      {guide.title}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold">
                      {guide.duration}
                    </span>
                  </div>
                  <ul className="space-y-2 font-body-sm text-body-sm text-on-surface-variant">
                    {guide.steps.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5">
                          arrow_right
                        </span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onSendStepsToPlanner(guide.steps, 'academics', guide.title)}
                      className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                    >
                      Send Steps to OpenPlanner
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveItem(
                          guide.title,
                          'Academic Assistance',
                          guide.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
                          'study_plan'
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
                    >
                      Save Guide
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CATEGORY B: CAREER & 10-PART BLUEPRINT */}
          {selectedCategory === 'career' && (
            <div className="space-y-space-md">
              <form
                onSubmit={generateCareerBlueprint}
                className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4 border border-outline-variant/30"
              >
                <div>
                  <span className="font-label-sm text-label-sm font-bold text-secondary uppercase">
                    10-Part Personalized AI Roadmap
                  </span>
                  <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                    AI Career &amp; Placement Blueprint Generator
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="Education (e.g., B.Sc CS / MBA)"
                    className="px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Department"
                    className="px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <input
                    type="text"
                    value={targetCareer}
                    onChange={(e) => setTargetCareer(e.target.value)}
                    placeholder="Desired Career / Role"
                    className="px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <input
                    type="text"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    placeholder="Experience Level"
                    className="px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Current Skills"
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Interests & Work Style"
                    className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                </div>
                {blueprintError && (
                  <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
                    {blueprintError}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={blueprintLoading}
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold disabled:opacity-60"
                >
                  {blueprintLoading ? 'Generating 10-Part Blueprint...' : 'Generate 10-Part Career Blueprint'}
                </button>
              </form>

              {blueprint && (
                <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-title-md text-title-md font-bold text-primary">
                      Your 10-Part Placement Roadmap: {targetCareer}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSaveItem(
                            `Career Blueprint: ${targetCareer}`,
                            'Career & Placement',
                            JSON.stringify(blueprint, null, 2),
                            'roadmap'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
                      >
                        Save Roadmap
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSendStepsToPlanner(
                            blueprint.placementReadinessChecklist.slice(0, 5),
                            'career',
                            `Career Blueprint: ${targetCareer}`
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                      >
                        Add Checklist to OpenPlanner
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      ['1. Career Suitability', blueprint.careerSuitability],
                      ['2. Skills Required', blueprint.skillsRequired],
                      ['3. Missing Skill Gaps', blueprint.skillsMissing],
                      ['4. Courses to Learn', blueprint.coursesToLearn],
                      ['5. Projects to Complete', blueprint.projectsToComplete],
                      ['6. Certifications', blueprint.certifications],
                      ['7. Internship Preparation', blueprint.internshipPrep],
                      ['8. Resume Development', blueprint.resumeDevelopment],
                      ['9. Interview Preparation', blueprint.interviewPrep],
                      ['10. Placement Readiness Checklist', blueprint.placementReadinessChecklist],
                    ].map(([heading, items]) => (
                      <div key={String(heading)} className="p-3.5 rounded-xl bg-surface-container-low space-y-1.5">
                        <div className="font-label-md text-label-md font-bold text-primary">
                          {heading}
                        </div>
                        <ul className="space-y-1 font-body-sm text-body-sm text-on-surface-variant">
                          {(items as string[]).map((line, i) => (
                            <li key={i}>• {line}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Job Application Tracker */}
              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-3">
                <h3 className="font-title-md text-title-md font-bold text-primary">
                  Session Job &amp; Internship Application Tracker
                </h3>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Company / Organization"
                    className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="Role Applied"
                    className="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCompany.trim() || !newRole.trim()) return;
                      setJobs((prev) => [
                        { id: `j-${Date.now()}`, company: newCompany.trim(), role: newRole.trim(), status: 'Applied' },
                        ...prev,
                      ]);
                      setNewCompany('');
                      setNewRole('');
                    }}
                    className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                  >
                    + Track
                  </button>
                </div>
                <div className="space-y-2">
                  {jobs.map((j) => (
                    <div key={j.id} className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-2">
                      <div>
                        <div className="font-label-md text-label-md font-bold text-primary">{j.company}</div>
                        <div className="font-body-sm text-body-sm text-on-surface-variant">{j.role}</div>
                      </div>
                      <select
                        value={j.status}
                        onChange={(e) =>
                          setJobs((prev) =>
                            prev.map((item) => (item.id === j.id ? { ...item, status: e.target.value } : item))
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-surface-container-lowest font-label-sm text-label-sm font-semibold text-primary"
                      >
                        <option value="Preparing">Preparing</option>
                        <option value="Applied">Applied</option>
                        <option value="Interview">Interview</option>
                        <option value="Offer">Offer</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CATEGORY C: EMOTIONAL WELLBEING & BREATHING STUDIO */}
          {selectedCategory === 'wellbeing' && (
            <div className="space-y-space-md">
              <BreathingStudio
                language={language}
                onSavePreset={(title, desc) =>
                  onSaveItem(title, 'Emotional Wellbeing', desc, 'breathing_preset')
                }
                onLogCompletedSession={onLogFocusSession}
              />

              {/* Private Mood Check-in & Journal */}
              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-title-md text-title-md font-bold text-primary">
                      Daily Mood Check-in &amp; Private Reflection Journal
                    </h2>
                    <p className="font-label-sm text-label-sm text-on-surface-variant">
                      Strictly private—only visible to your signed-in account (or session-only for guests).
                    </p>
                  </div>
                  <a
                    href="tel:14416"
                    className="px-3 py-1.5 rounded-lg bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                  >
                    Tele-MANAS: 14416
                  </a>
                </div>

                <div className="flex flex-wrap gap-2">
                  {['Calm', 'Focused', 'Hopeful', 'Tired', 'Anxious', 'Overwhelmed'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMood(m)}
                      className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm font-semibold ${
                        selectedMood === m
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onAddMoodEntry(selectedMood, moodNote.trim());
                    setMoodNote('');
                  }}
                  className="space-y-2.5"
                >
                  <textarea
                    rows={3}
                    value={moodNote}
                    onChange={(e) => setMoodNote(e.target.value)}
                    placeholder="Write a brief private reflection (optional)..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold"
                  >
                    Log Check-In
                  </button>
                </form>

                {moodEntries.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-outline-variant/25">
                    {moodEntries.slice(0, 5).map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3 rounded-xl bg-surface-container-low flex items-start justify-between gap-2"
                      >
                        <div>
                          <div className="font-label-sm text-label-sm font-bold text-primary">
                            {entry.mood} · {new Date(entry.createdAt).toLocaleString()}
                          </div>
                          {entry.note && (
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                              {entry.note}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteMoodEntry(entry.id)}
                          aria-label="Delete mood entry"
                          className="text-on-surface-variant hover:text-error"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CATEGORY D: DIGITAL SAFETY & CYBER AWARENESS */}
          {selectedCategory === 'safety' && (
            <div className="space-y-space-md">
              <div className="p-space-lg rounded-2xl bg-error-container/50 text-on-error-container space-y-3">
                <h2 className="font-title-md text-title-md font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined">emergency</span>
                  <span>Urgent Threat or Harassment? Reach Verified Human Support</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  <a href="tel:1930" className="px-4 py-2 rounded-xl bg-on-error-container text-on-error font-label-sm text-label-sm font-bold">
                    Call Cyber Helpline 1930
                  </a>
                  <a href="tel:181" className="px-4 py-2 rounded-xl bg-on-error-container text-on-error font-label-sm text-label-sm font-bold">
                    Call Women Helpline 181
                  </a>
                  <a href="tel:112" className="px-4 py-2 rounded-xl bg-surface-lowest text-on-error-container font-label-sm text-label-sm font-bold">
                    Emergency 112
                  </a>
                  <a
                    href="https://cybercrime.gov.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-surface-lowest text-primary font-label-sm text-label-sm font-bold"
                  >
                    cybercrime.gov.in ↗
                  </a>
                </div>
              </div>

              <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-title-md text-title-md font-bold text-primary">
                    Interactive 5-Point Cyber Privacy &amp; 2FA Audit
                  </h3>
                  <span className="font-label-md text-label-md font-bold text-secondary tabular-nums">
                    {cyberChecklist.filter((c) => c.done).length}/{cyberChecklist.length} Secured
                  </span>
                </div>
                <div className="space-y-2">
                  {cyberChecklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setCyberChecklist((prev) =>
                          prev.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c))
                        )
                      }
                      className="w-full p-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-left flex items-center gap-2.5"
                    >
                      <span className="material-symbols-outlined text-primary text-[20px]">
                        {item.done ? 'check_box' : 'check_box_outline_blank'}
                      </span>
                      <span className={`font-body-sm text-body-sm ${item.done ? 'line-through text-on-surface-variant' : 'text-on-surface'}`}>
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSendStepsToPlanner(
                      cyberChecklist.filter((c) => !c.done).map((c) => c.label),
                      'safety',
                      'Digital Safety Audit'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                >
                  Send Pending Safety Steps to OpenPlanner
                </button>
              </div>
            </div>
          )}

          {/* CATEGORY E: FINANCIAL AWARENESS */}
          {selectedCategory === 'financial' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                50 / 30 / 20 Student Monthly Budget Calculator
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-label-sm text-label-sm font-bold text-on-surface-variant">
                    Monthly Allowance / Income (₹)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={monthlyAllowance}
                    onChange={(e) => setMonthlyAllowance(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-surface-container-low font-title-md text-title-md text-primary font-bold"
                  />
                </label>
                <label className="block">
                  <span className="font-label-sm text-label-sm font-bold text-on-surface-variant">
                    Fixed Hostel / Transit / Fees (₹)
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={fixedExpenses}
                    onChange={(e) => setFixedExpenses(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-surface-container-low font-title-md text-title-md text-primary font-bold"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-primary-fixed/40">
                  <div className="font-label-sm text-label-sm text-on-primary-fixed">50% Essentials Target</div>
                  <div className="font-headline-sm text-headline-sm font-extrabold text-primary tabular-nums">
                    ₹{needsBudget}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-secondary-fixed/40">
                  <div className="font-label-sm text-label-sm text-on-secondary-fixed">30% Personal &amp; Study</div>
                  <div className="font-headline-sm text-headline-sm font-extrabold text-primary tabular-nums">
                    ₹{wantsBudget}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-tertiary-fixed/50">
                  <div className="font-label-sm text-label-sm text-on-tertiary-fixed">20% Emergency Goal</div>
                  <div className="font-headline-sm text-headline-sm font-extrabold text-primary tabular-nums">
                    ₹{recommendedSavings}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-surface-container-low">
                  <div className="font-label-sm text-label-sm text-on-surface-variant">After Fixed Costs</div>
                  <div className="font-headline-sm text-headline-sm font-extrabold text-primary tabular-nums">
                    ₹{remainingAfterFixed}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSaveItem(
                    `Monthly Student Budget (₹${monthlyAllowance})`,
                    'Financial Awareness',
                    `Fixed: ₹${fixedExpenses}\n50% Needs: ₹${needsBudget}\n30% Flexible: ₹${wantsBudget}\n20% Savings Goal: ₹${recommendedSavings}`,
                    'note'
                  )
                }
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Save Budget Plan to Vault
              </button>
            </div>
          )}

          {/* CATEGORY F: PERSONAL DEVELOPMENT */}
          {selectedCategory === 'leadership' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                Daily Confidence &amp; Leadership Habit Tracker
              </h2>
              <div className="space-y-2">
                {habits.map((hb) => (
                  <button
                    key={hb.id}
                    type="button"
                    onClick={() =>
                      setHabits((prev) =>
                        prev.map((h) => (h.id === hb.id ? { ...h, done: !h.done } : h))
                      )
                    }
                    className="w-full p-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-left flex items-center gap-2.5"
                  >
                    <span className="material-symbols-outlined text-primary text-[20px]">
                      {hb.done ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                    <span className={`font-body-sm text-body-sm ${hb.done ? 'line-through text-on-surface-variant' : 'text-on-surface'}`}>
                      {hb.label}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  onSendStepsToPlanner(
                    habits.map((h) => h.label),
                    'leadership',
                    'Personal Development Habits'
                  )
                }
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                Add Daily Habits to OpenPlanner
              </button>
            </div>
          )}
        </div>

        {/* Dedicated Domain AI Chat (Right 5 cols) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <DomainAiChat
            key={selectedCategory}
            domain={selectedCategory}
            title={`${activeModule.title} AI`}
            subtitle="Specialized domain intelligence with temporary session privacy."
            language={language}
            starterPrompts={activeModule.starterPrompts}
            onSaveResponse={(title, cat, content) =>
              onSaveItem(title, cat, content, 'ai_response')
            }
            onSendStepsToPlanner={onSendStepsToPlanner}
            fallbackCategory={selectedCategory}
            compact
          />
        </div>
      </div>
    </div>
  );
};
