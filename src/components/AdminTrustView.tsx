import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  PageId,
  PlannerTask,
  SavedItem,
  TRUST_PRINCIPLES,
} from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { DomainAiChat } from './DomainAiChat';

interface AdminTrustViewProps {
  language: Language;
  tasks: PlannerTask[];
  savedItems: SavedItem[];
  chatCount: number;
  moodCount: number;
  onClearLocalData: () => void;
  onClearChatSession: () => void;
  onSubmitReport: (
    reportType: 'ai_response' | 'resource' | 'general',
    targetTitle: string,
    details: string
  ) => Promise<void>;
  onNavigate: (page: PageId) => void;
  onOpenAuth: () => void;
}

export const AdminTrustView: React.FC<AdminTrustViewProps> = ({
  language,
  tasks,
  savedItems,
  chatCount,
  moodCount,
  onClearLocalData,
  onClearChatSession,
  onSubmitReport,
  onNavigate,
  onOpenAuth,
}) => {
  const { user, isVerified, isAdmin } = useAuth();
  const [reportType, setReportType] = useState<'ai_response' | 'resource' | 'general'>('ai_response');
  const [reportTarget, setReportTarget] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleExportSaved = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: user ? user.email : 'Guest Session',
      savedItems,
      plannerTasks: tasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-sahaayi-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget.trim() || !reportDetails.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitReport(reportType, reportTarget.trim(), reportDetails.trim());
      setReportTarget('');
      setReportDetails('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
            <span>AI Sahaayi 2.0 • Transparency, Privacy &amp; Accountability</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {TRANSLATIONS[language].pages.trustTitle}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">
            {TRANSLATIONS[language].pages.trustSubtitle}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('admin-dashboard')}
            className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold shrink-0"
          >
            Open Admin Dashboard →
          </button>
        )}
      </div>

      {/* User Privacy & Data Dashboard */}
      <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
              Your Active Privacy &amp; Storage Status
            </h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {user
                ? `Signed in as ${user.email} (${isVerified ? 'Verified Sync Active' : 'Email Verification Pending'})`
                : 'Guest Mode — Temporary session only, no cloud account linked.'}
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
            >
              Sign In / Create Account
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="font-label-sm text-label-sm text-on-surface-variant">
              Auto-Saved Chat History
            </div>
            <div className="font-headline-sm text-headline-sm font-extrabold text-primary mt-1">
              0 (Temporary Only)
            </div>
            <div className="font-label-sm text-label-sm text-secondary mt-0.5">
              {chatCount} active messages in browser memory
            </div>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="font-label-sm text-label-sm text-on-surface-variant">
              Explicitly Saved Items
            </div>
            <div className="font-headline-sm text-headline-sm font-extrabold text-primary mt-1 tabular-nums">
              {savedItems.length}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('saved-items')}
              className="font-label-sm text-label-sm text-secondary font-bold hover:underline mt-0.5"
            >
              Manage in Vault →
            </button>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="font-label-sm text-label-sm text-on-surface-variant">
              OpenPlanner Tasks
            </div>
            <div className="font-headline-sm text-headline-sm font-extrabold text-primary mt-1 tabular-nums">
              {tasks.length}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('interactive-planner')}
              className="font-label-sm text-label-sm text-secondary font-bold hover:underline mt-0.5"
            >
              Edit Tasks →
            </button>
          </div>
          <div className="p-4 rounded-xl bg-surface-container-low">
            <div className="font-label-sm text-label-sm text-on-surface-variant">
              Private Mood Check-ins
            </div>
            <div className="font-headline-sm text-headline-sm font-extrabold text-primary mt-1 tabular-nums">
              {moodCount}
            </div>
            <div className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
              Owner-only Firestore rules
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleExportSaved}
            className="px-4 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold"
          >
            Export Saved Data (JSON)
          </button>
          <button
            type="button"
            onClick={onClearChatSession}
            className="px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary font-label-sm text-label-sm font-semibold"
          >
            Clear Temporary Chat Session
          </button>
          <button
            type="button"
            onClick={onClearLocalData}
            className="px-4 py-2 rounded-xl bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold"
          >
            Clear Local Browser Data
          </button>
        </div>
      </div>

      {/* 10 Trust Principles */}
      <div className="space-y-3">
        <h2 className="font-headline-md text-headline-md font-bold text-primary">
          The 10 Trust Principles of AI Sahaayi 2.0
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {TRUST_PRINCIPLES.map((tp) => (
            <div
              key={tp.number}
              className="p-4 rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/25 space-y-1.5"
            >
              <span className="font-label-sm text-label-sm font-extrabold text-secondary">
                PRINCIPLE {tp.number}
              </span>
              <h3 className="font-title-md text-title-md font-bold text-primary">{tp.title}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">{tp.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Grid: Report Issue Form + Grounded Trust AI Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-3">
            <h2 className="font-headline-sm text-headline-sm font-bold text-primary">
              AI Limitations &amp; Source Verification Policy
            </h2>
            <ul className="space-y-2 font-body-sm text-body-sm text-on-surface-variant">
              <li>
                • <strong>Informational Support Only:</strong> AI Sahaayi does not diagnose medical
                or psychological conditions, prescribe treatments, or provide binding legal advice.
              </li>
              <li>
                • <strong>Not Infallible:</strong> AI-generated responses can occasionally make
                errors. Always cross-check exam dates, scholarship deadlines, and legal steps with
                official portals.
              </li>
              <li>
                • <strong>Human Escalation First:</strong> For urgent threats, harassment, or severe
                emotional distress, use our direct verified helplines (112, 181, 1930, 14416).
              </li>
            </ul>
          </div>

          <form
            onSubmit={handleReportSubmit}
            className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-3"
          >
            <h3 className="font-title-md text-title-md font-bold text-primary">
              Report Incorrect AI Response or Resource
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Signed-in verified users submit reports directly into the secured Admin Review Queue.
            </p>
            <select
              value={reportType}
              onChange={(e) =>
                setReportType(e.target.value as 'ai_response' | 'resource' | 'general')
              }
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-label-sm text-label-sm text-primary font-semibold"
            >
              <option value="ai_response">Inaccurate or Unhelpful AI Response</option>
              <option value="resource">Outdated Helpline / Broken Resource Link</option>
              <option value="general">Platform Privacy or Trust Question</option>
            </select>
            <input
              type="text"
              required
              value={reportTarget}
              onChange={(e) => setReportTarget(e.target.value)}
              placeholder="Title or topic (e.g., Helpline 181 description or Career chat)"
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <textarea
              required
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Describe the issue clearly so our team can inspect and fix it..."
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Report to Review Queue'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-6">
          <DomainAiChat
            domain="trust"
            title="Trust & Privacy AI Assistant"
            subtitle="Ask any question about how AI Sahaayi handles sessions, Firestore security, and data deletion."
            language={language}
            starterPrompts={[
              'Are my AI conversations saved automatically in the database?',
              'Who can read my Private Mood Check-ins or Saved Items?',
              'How is my Gemini AI query processed safely?',
            ]}
            fallbackCategory="safety"
            compact
          />
        </div>
      </div>
    </div>
  );
};
