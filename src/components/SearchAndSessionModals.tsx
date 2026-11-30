import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  CategoryKey,
  DEMO_SCENARIOS,
  PageId,
  PlannerTask,
  SUPPORT_MODULES,
  VerifiedResource,
} from '../data/sahaayiData';
import { LANGUAGE_OPTIONS, Language, TRANSLATIONS } from '../i18n/translations';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  resources: VerifiedResource[];
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
  onLoadScenarioInAssistant: (prompt: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  language,
  resources,
  onNavigate,
  onLoadScenarioInAssistant,
}) => {
  const [queryText, setQueryText] = useState('');
  const t = TRANSLATIONS[language].header;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const modules = SUPPORT_MODULES.filter(
      (m) =>
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.problemsAddressed.toLowerCase().includes(q) ||
        m.subfeatures.some((s) => s.toLowerCase().includes(q))
    ).slice(0, 4);

    const matchedResources = resources
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          (r.nameTa || '').toLowerCase().includes(q) ||
          r.contact.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const scenarios = DEMO_SCENARIOS.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.initialPrompt.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    ).slice(0, 3);

    return { modules, matchedResources, scenarios };
  }, [queryText, resources]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/45 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-surface-container-lowest rounded-2xl shadow-2xl overflow-hidden border border-outline-variant/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 bg-surface-container-low flex items-center gap-3 border-b border-outline-variant/30">
          <span className="material-symbols-outlined text-primary">search</span>
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="flex-1 bg-transparent text-on-surface font-body-md text-body-md focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface-variant font-label-sm text-label-sm hover:text-on-surface"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {results.matchedResources.length > 0 && (
            <div>
              <h4 className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-2">
                Verified Helplines &amp; Contacts
              </h4>
              <div className="space-y-1.5">
                {results.matchedResources.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      onNavigate('verified-resources');
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-title-md text-title-md text-on-surface font-semibold">
                        {res.name}
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        {res.category} • {res.hours}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold shrink-0">
                      {res.contact}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.modules.length > 0 && (
            <div>
              <h4 className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-2">
                Support Modules (Categories A–F)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {results.modules.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      onNavigate('modules-and-student-hub', mod.id);
                      onClose();
                    }}
                    className="text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors flex items-start gap-2.5"
                  >
                    <span className="material-symbols-outlined text-primary text-[22px] mt-0.5">
                      {mod.icon}
                    </span>
                    <div>
                      <div className="font-label-lg text-label-lg text-on-surface font-semibold">
                        {mod.title}
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                        {mod.code}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.scenarios.length > 0 && (
            <div>
              <h4 className="font-label-sm text-label-sm text-secondary uppercase tracking-wider mb-2">
                Demo Prompts (Click to Ask AI SAHAAYI)
              </h4>
              <div className="space-y-1.5">
                {results.scenarios.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      onLoadScenarioInAssistant(sc.initialPrompt);
                      onClose();
                    }}
                    className="w-full text-left p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-label-lg text-label-lg text-primary font-semibold">
                        {sc.title}
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                        “{sc.initialPrompt}”
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-secondary text-[18px]">
                      arrow_forward
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.modules.length === 0 &&
            results.matchedResources.length === 0 &&
            results.scenarios.length === 0 && (
              <div className="text-center py-8 space-y-3">
                <p className="font-body-md text-body-md text-on-surface-variant">
                  No direct directory match for “{queryText}”. Ask AI SAHAAYI directly!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onLoadScenarioInAssistant(queryText);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-semibold"
                >
                  Ask AI SAHAAYI About This
                </button>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

interface SessionPrivacyDrawerProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  tasks: PlannerTask[];
  savedCount: number;
  onClearLocalData: () => void;
  onNavigate: (page: PageId) => void;
  onOpenAuth: () => void;
}

export const SessionPrivacyDrawer: React.FC<SessionPrivacyDrawerProps> = ({
  open,
  onClose,
  language,
  onLanguageChange,
  tasks,
  savedCount,
  onClearLocalData,
  onNavigate,
  onOpenAuth,
}) => {
  const { user, isVerified, isAdmin, logout } = useAuth();
  const t = TRANSLATIONS[language];

  if (!open) return null;

  const completedCount = tasks.filter((tk) => tk.completed).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center">
                <span className="material-symbols-outlined">shield_person</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-title-md text-primary font-bold">
                  {user ? user.displayName || user.email : t.header.guestMode}
                </h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  {user
                    ? isVerified
                      ? 'Verified Cloud Sync Active'
                      : 'Email Verification Pending'
                    : 'Temporary Session • Zero Account Required'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
            <div className="font-label-md text-label-md font-semibold text-primary">
              Privacy Guarantee
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Conversations stay temporary in browser memory by default. Items are only stored
              when you explicitly click Save.
            </p>
          </div>

          <div className="space-y-2">
            <div className="font-label-md text-label-md font-semibold text-on-surface">
              Preferred Companion Language (6 Languages)
            </div>
            <div className="grid grid-cols-2 gap-2">
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onLanguageChange(opt.code)}
                  className={`py-2 px-3 rounded-xl font-label-sm text-label-sm font-semibold transition-colors ${
                    language === opt.code
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {opt.nativeName} ({opt.englishName})
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-container-low space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md font-semibold text-on-surface">
                OpenPlanner &amp; Vault
              </span>
              <span className="font-label-sm text-label-sm font-bold text-primary tabular-nums">
                {completedCount}/{tasks.length} tasks · {savedCount} saved
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onNavigate('interactive-planner');
                  onClose();
                }}
                className="py-2 px-3 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                OpenPlanner
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('saved-items');
                  onClose();
                }}
                className="py-2 px-3 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold"
              >
                Saved Vault
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin-and-trust');
                  onClose();
                }}
                className="py-2 px-3 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold"
              >
                Trust Manifesto
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('admin-dashboard');
                    onClose();
                  }}
                  className="py-2 px-3 rounded-lg bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                >
                  Admin Console
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-outline-variant/40 space-y-2">
          {user ? (
            <button
              type="button"
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-surface-container text-primary font-label-lg text-label-lg font-semibold"
            >
              {t.header.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-semibold"
            >
              Sign In / Create Account
            </button>
          )}
          <button
            type="button"
            onClick={onClearLocalData}
            className="w-full py-2.5 px-4 rounded-xl bg-error-container text-on-error-container font-label-lg text-label-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
            <span>Clear Local Session Data</span>
          </button>
          <p className="font-label-sm text-label-sm text-on-surface-variant text-center">
            Emergency? Call 112 • Women Helpline 181 • Tele-MANAS 14416
          </p>
        </div>
      </div>
    </div>
  );
};
