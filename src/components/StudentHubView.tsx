import React, { useMemo, useState } from 'react';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { DomainAiChat } from './DomainAiChat';

interface StudentHubViewProps {
  language: Language;
  tasks: PlannerTask[];
  onSendStepsToPlanner: (
    steps: (string | { title: string; category?: string; priority?: PlannerTask['priority']; dueDate?: string })[],
    category: CategoryKey,
    source: string
  ) => void;
  onSaveResponse: (title: string, category: string, description: string) => void;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

type HubTab = 'academic' | 'career' | 'skills' | 'opportunities' | 'productivity';

interface SkillRating {
  id: string;
  name: string;
  level: number; // 1 to 5
}

const VERIFIED_OPPORTUNITIES = [
  {
    id: 'opp-nsp',
    title: 'National Scholarship Portal (NSP) — Central & State Schemes',
    type: 'Scholarship Portal',
    eligibility: 'Undergraduate, Postgraduate, Merit-cum-Means & AICTE Pragati for Women',
    source: 'Verified Govt. of India Portal',
    url: 'https://scholarships.gov.in',
  },
  {
    id: 'opp-pragati',
    title: 'AICTE Pragati Scholarship Scheme for Girl Students',
    type: 'Women STEM Grant',
    eligibility: 'Girl students admitted to first-year AICTE-approved technical diploma/degree courses',
    source: 'AICTE Official Portal',
    url: 'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
  },
  {
    id: 'opp-swayam',
    title: 'SWAYAM & NPTEL Free Certified University Courses',
    type: 'Skill & Credit Courses',
    eligibility: 'Open to all college students across India (IIT/IIM faculty instruction)',
    source: 'Ministry of Education, Govt. of India',
    url: 'https://swayam.gov.in',
  },
  {
    id: 'opp-internship',
    title: 'AICTE National Internship Portal',
    type: 'Verified Internships',
    eligibility: 'College students seeking verified government & industry internships',
    source: 'All India Council for Technical Education',
    url: 'https://internship.aicte-india.org',
  },
  {
    id: 'opp-startuptn',
    title: 'StartupTN Women Entrepreneurship & TANSEED Support',
    type: 'Student & Women Founders Grant',
    eligibility: 'Innovators, campus startups, and women entrepreneurs in Tamil Nadu',
    source: 'StartupTN (Govt. of Tamil Nadu)',
    url: 'https://startuptn.in',
  },
];

export const StudentHubView: React.FC<StudentHubViewProps> = ({
  language,
  tasks,
  onSendStepsToPlanner,
  onSaveResponse,
  onNavigate,
}) => {
  const tPages = TRANSLATIONS[language].pages;
  const [activeTab, setActiveTab] = useState<HubTab>('academic');

  // Skill Assessment state
  const [skills, setSkills] = useState<SkillRating[]>([
    { id: 'sk-1', name: 'Data Structures & Problem Solving', level: 3 },
    { id: 'sk-2', name: 'SQL & Data Analytics', level: 2 },
    { id: 'sk-3', name: 'Resume & Interview Communication', level: 3 },
    { id: 'sk-4', name: 'Academic Writing & Presentations', level: 4 },
  ]);
  const [newSkillName, setNewSkillName] = useState('');

  // Exam Countdown Calculator
  const [examName, setExamName] = useState('End-Semester Core Exam');
  const [examDate, setExamDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });

  const daysUntilExam = useMemo(() => {
    const diff = new Date(examDate).getTime() - new Date().setHours(0, 0, 0, 0);
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [examDate]);

  const academicTasks = useMemo(
    () => tasks.filter((tk) => tk.category === 'academics' || tk.category === 'career'),
    [tasks]
  );

  const skillSummaryHint = skills.map((s) => `${s.name}: ${s.level}/5`).join(', ');

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[16px]">school</span>
            <span>Dedicated Student Ecosystem</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {tPages.studentHubTitle}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">
            {tPages.studentHubSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('interactive-planner')}
          className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold shrink-0"
        >
          Open Study Timers &amp; Planner →
        </button>
      </div>

      {/* 5 Submodule Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'academic' as const, label: '1. Academic Hub', icon: 'menu_book' },
          { id: 'career' as const, label: '2. Career Hub', icon: 'work' },
          { id: 'skills' as const, label: '3. Skill Development', icon: 'psychology' },
          { id: 'opportunities' as const, label: '4. Opportunity Hub', icon: 'workspace_premium' },
          { id: 'productivity' as const, label: '5. Productivity & Exams', icon: 'schedule' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl font-label-md text-label-md font-semibold flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left Interactive Submodule Content */}
        <div className="lg:col-span-7 space-y-space-md">
          {activeTab === 'academic' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                Academic Hub — Subject Study &amp; Assignment Clarity
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Turn overwhelming syllabi into repeatable weekly revision routines and send them
                straight into OpenPlanner.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: 'Active Recall Exam Kit',
                    steps: [
                      'Convert each unit syllabus heading into 5 self-test questions',
                      'Complete 2×45 min focused study sprints on weak units first',
                      'Solve 1 previous-year question paper under timed conditions',
                    ],
                  },
                  {
                    title: 'Assignment & Seminar Blueprint',
                    steps: [
                      'Define core problem statement and 3 key findings first',
                      'Cite 4 peer-reviewed or textbook references cleanly',
                      'Rehearse a 3-minute clear spoken summary before submission',
                    ],
                  },
                ].map((kit) => (
                  <div key={kit.title} className="p-4 rounded-xl bg-surface-container-low space-y-3">
                    <h3 className="font-title-md text-title-md font-bold text-primary">
                      {kit.title}
                    </h3>
                    <ul className="space-y-1.5 font-body-sm text-body-sm text-on-surface-variant">
                      {kit.steps.map((s) => (
                        <li key={s}>• {s}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => onSendStepsToPlanner(kit.steps, 'academics', kit.title)}
                      className="w-full py-2 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                    >
                      Send to OpenPlanner
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'career' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                Career Hub — Resume, Internships &amp; Campus Placements
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Generate your full 10-part AI Career &amp; Placement Blueprint, strengthen ATS bullet
                points, or run mock interviews.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('modules-and-student-hub', 'career')}
                  className="p-4 rounded-xl bg-primary-fixed/50 hover:bg-primary-fixed text-left space-y-1 transition-colors"
                >
                  <div className="font-title-md text-title-md font-bold text-primary">
                    10-Part Career Blueprint →
                  </div>
                  <div className="font-body-sm text-body-sm text-on-primary-fixed">
                    Enter your department, skills &amp; target role for a complete placement roadmap.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('demo-scenarios')}
                  className="p-4 rounded-xl bg-secondary-fixed/50 hover:bg-secondary-fixed text-left space-y-1 transition-colors"
                >
                  <div className="font-title-md text-title-md font-bold text-primary">
                    Placement Mock Interview Demo →
                  </div>
                  <div className="font-body-sm text-body-sm text-on-secondary-fixed">
                    Practice live technical &amp; HR questions with immediate AI feedback.
                  </div>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                Skill Development Hub — Self-Assessment &amp; Growth Plan
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Rate your current comfort level (1–5) and use the Student AI Assistant on the right
                for a custom closing plan.
              </p>
              <div className="space-y-3">
                {skills.map((sk) => (
                  <div key={sk.id} className="p-3 rounded-xl bg-surface-container-low space-y-1.5">
                    <div className="flex items-center justify-between font-label-md text-label-md">
                      <span className="font-bold text-primary">{sk.name}</span>
                      <span className="text-secondary font-bold tabular-nums">{sk.level}/5</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={sk.level}
                      onChange={(e) =>
                        setSkills((prev) =>
                          prev.map((item) =>
                            item.id === sk.id ? { ...item, level: Number(e.target.value) } : item
                          )
                        )
                      }
                      className="w-full accent-primary cursor-pointer"
                    />
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSkillName.trim()) return;
                  setSkills((prev) => [
                    ...prev,
                    { id: `sk-${Date.now()}`, name: newSkillName.trim(), level: 2 },
                  ]);
                  setNewSkillName('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="Add a custom skill to assess (e.g., React / Financial Modeling)"
                  className="flex-1 px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                >
                  Add Skill
                </button>
              </form>
            </div>
          )}

          {activeTab === 'opportunities' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-4">
              <div>
                <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                  Opportunity Hub — Official Scholarships, Internships &amp; Grants
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Every listing below links strictly to its official verified portal—never apply
                  through unverified fee-charging links.
                </p>
              </div>
              <div className="space-y-3">
                {VERIFIED_OPPORTUNITIES.map((opp) => (
                  <div
                    key={opp.id}
                    className="p-4 rounded-xl bg-surface-container-low space-y-2 border border-outline-variant/25"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
                        {opp.type}
                      </span>
                      <span className="font-label-sm text-label-sm text-secondary font-semibold">
                        {opp.source}
                      </span>
                    </div>
                    <h3 className="font-title-md text-title-md font-bold text-primary">
                      {opp.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {opp.eligibility}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <a
                        href={opp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold inline-flex items-center gap-1"
                      >
                        <span>Open Official Portal</span>
                        <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          onSaveResponse(opp.title, 'Opportunity Hub', `${opp.eligibility}\nPortal: ${opp.url}`)
                        }
                        className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-label-sm text-label-sm font-semibold"
                      >
                        Save Opportunity
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'productivity' && (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm space-y-5">
              <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
                Student Productivity Hub — Exam Countdown &amp; Active Tasks
              </h2>
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#f5f3f8] to-[#f2daff]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <input
                    type="text"
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    aria-label="Exam Name"
                    className="w-full px-3 py-1.5 rounded-lg bg-surface-container-lowest font-title-md text-title-md text-primary font-bold"
                  />
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    aria-label="Exam Date"
                    className="px-3 py-1.5 rounded-lg bg-surface-container-lowest font-label-sm text-label-sm text-on-surface"
                  />
                </div>
                <div className="text-center px-5 py-3 rounded-xl bg-primary text-on-primary shrink-0">
                  <div className="font-display-hero text-3xl font-extrabold tabular-nums">
                    {daysUntilExam}
                  </div>
                  <div className="font-label-sm text-label-sm text-primary-fixed">
                    Days Left
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-label-md text-label-md font-bold text-on-surface">
                    Active Academic &amp; Career Tasks ({academicTasks.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('interactive-planner')}
                    className="font-label-sm text-label-sm text-primary font-bold hover:underline"
                  >
                    Manage All in OpenPlanner →
                  </button>
                </div>
                {academicTasks.slice(0, 5).map((tk) => (
                  <div
                    key={tk.id}
                    className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-2"
                  >
                    <span className="font-body-sm text-body-sm text-on-surface">{tk.title}</span>
                    <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold shrink-0">
                      {tk.completed ? 'Done' : tk.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Dedicated Student AI Assistant */}
        <div className="lg:col-span-5">
          <DomainAiChat
            domain="student_hub"
            title="Student Hub AI Assistant"
            subtitle="Tailored collegiate study coach, skill analyzer & scholarship advisor."
            language={language}
            starterPrompts={[
              `Build a skill-improvement roadmap for my current ratings (${skillSummaryHint}).`,
              `Make a realistic ${daysUntilExam}-day preparation schedule for ${examName}.`,
              'How can I prepare a standout internship application with college mini-projects?',
            ]}
            contextHint={`Exam: ${examName} in ${daysUntilExam} days. Skill ratings: ${skillSummaryHint}`}
            onSaveResponse={onSaveResponse}
            onSendStepsToPlanner={onSendStepsToPlanner}
            fallbackCategory="academics"
            compact
          />
        </div>
      </div>
    </div>
  );
};
