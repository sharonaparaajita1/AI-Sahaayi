import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePreferences } from '../contexts/PreferencesContext';
import { BRAND_LOGO_URL, PageId, UNIFIED_NAV_ITEMS } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, LANGUAGE_OPTIONS, TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
  onOpenSessionDrawer: () => void;
  savedCount: number;
  activeJourneyCountdown?: string | null;
  activeJourneyOverdue?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigate,
  language,
  onLanguageChange,
  onOpenSearch,
  onOpenAuth,
  onOpenSessionDrawer,
  savedCount,
  activeJourneyCountdown,
  activeJourneyOverdue,
}) => {
  const { user, isAdmin } = useAuth();
  const { soundEnabled, setSoundEnabled } = usePreferences();
  const [logoError, setLogoError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [suiteMenuOpen, setSuiteMenuOpen] = useState(false);
  const suiteRef = useRef<HTMLDivElement>(null);

  const t = TRANSLATIONS[language];
  const ext = getExtText(language);

  useEffect(() => {
    if (!suiteMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (suiteRef.current && !suiteRef.current.contains(e.target as Node)) {
        setSuiteMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [suiteMenuOpen]);

  const primaryDesktopLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: ext.unifiedNav.home },
    { id: 'ai-assistant', label: ext.unifiedNav.aiAssistant },
    { id: 'safe-journey', label: ext.unifiedNav.safeJourney },
    { id: 'womens-health', label: ext.unifiedNav.womensHealth },
    { id: 'herreport-ai', label: ext.unifiedNav.herreportAi },
    { id: 'interactive-planner', label: ext.unifiedNav.openPlanner },
    { id: 'saved-items', label: `${ext.unifiedNav.savedVault}${savedCount > 0 ? ` (${savedCount})` : ''}` },
  ];

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    setSuiteMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const groups: ('core' | 'safety_health' | 'empowerment' | 'tools')[] = [
    'core',
    'safety_health',
    'empowerment',
    'tools',
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(85,33,127,0.06)]">
      <div className="h-20 w-full px-3 xl:px-gutter flex items-center justify-between gap-2.5">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
        >
          {!logoError ? (
            <img
              src={BRAND_LOGO_URL}
              alt="AI SAHAAYI Brand Logo"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <div className="h-9 w-9 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
            </div>
          )}
          <div className="hidden 2xl:flex flex-col">
            <span className="font-headline-sm text-title-md text-primary font-bold tracking-tight whitespace-nowrap">
              AI SAHAAYI 2.0
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant line-clamp-1">
              {t.tagline}
            </span>
          </div>
          <span className="2xl:hidden font-headline-sm text-title-md text-primary font-bold tracking-tight whitespace-nowrap">
            AI SAHAAYI 2.0
          </span>
        </button>

        {/* Primary Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-1">
          {primaryDesktopLinks.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={
                  isActive
                    ? 'px-2.5 py-1.5 transition-colors whitespace-nowrap shrink-0 bg-primary-container text-on-primary font-semibold rounded-lg shadow-sm font-label-sm text-label-sm'
                    : 'px-2.5 py-1.5 rounded-lg font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0'
                }
              >
                {item.label}
              </button>
            );
          })}

          {/* All 14 Modules Mega Dropdown */}
          <div className="relative" ref={suiteRef}>
            <button
              type="button"
              onClick={() => setSuiteMenuOpen((o) => !o)}
              aria-expanded={suiteMenuOpen}
              className={`px-2.5 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                suiteMenuOpen
                  ? 'bg-primary text-on-primary'
                  : 'bg-secondary-fixed/70 text-on-secondary-fixed hover:bg-secondary-fixed'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">apps</span>
              <span>{ext.unifiedNav.allModulesBtn}</span>
              <span className="material-symbols-outlined text-[16px]">
                {suiteMenuOpen ? 'expand_less' : 'expand_more'}
              </span>
            </button>

            {suiteMenuOpen && (
              <div className="absolute right-0 mt-2 w-[720px] max-w-[92vw] rounded-2xl bg-surface-container-lowest shadow-2xl border border-outline-variant/40 p-5 z-50">
                <div className="grid grid-cols-2 gap-4">
                  {groups.map((grp) => (
                    <div key={grp} className="space-y-1.5">
                      <div className="font-label-sm text-label-sm font-bold text-secondary uppercase tracking-wider px-2">
                        {ext.unifiedNav.groups[grp]}
                      </div>
                      <div className="space-y-1">
                        {UNIFIED_NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                          const isActive = activePage === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleNavClick(item.id)}
                              className={`w-full text-left px-2.5 py-2 rounded-xl font-label-md text-label-md flex items-center gap-2 transition-colors ${
                                isActive
                                  ? 'bg-primary text-on-primary font-semibold'
                                  : 'hover:bg-surface-container-low text-on-surface'
                              }`}
                            >
                              <span
                                className={`material-symbols-outlined text-[18px] ${
                                  isActive ? 'text-on-primary' : 'text-primary'
                                }`}
                              >
                                {item.icon}
                              </span>
                              <span>{ext.unifiedNav[item.navKey]}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-outline-variant/30 flex flex-wrap items-center gap-2">
                  {[
                    { id: 'student-hub' as PageId, label: ext.unifiedNav.studentHub },
                    { id: 'verified-resources' as PageId, label: ext.unifiedNav.verifiedDirectory },
                    { id: 'demo-scenarios' as PageId, label: ext.unifiedNav.demoExperience },
                    { id: 'admin-and-trust' as PageId, label: ext.unifiedNav.trustManifesto },
                    ...(isAdmin
                      ? [{ id: 'admin-dashboard' as PageId, label: ext.unifiedNav.adminConsole }]
                      : []),
                  ].map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleNavClick(sec.id)}
                      className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary font-label-sm text-label-sm font-semibold"
                    >
                      {sec.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {activeJourneyCountdown && (
            <button
              type="button"
              onClick={() => handleNavClick('safe-journey')}
              className={`px-2.5 py-1 rounded-full font-label-sm text-label-sm font-bold flex items-center gap-1 shadow-sm whitespace-nowrap ${
                activeJourneyOverdue
                  ? 'bg-error text-on-error'
                  : 'bg-secondary-fixed text-on-secondary-fixed'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">navigation</span>
              <span className="tabular-nums">{activeJourneyCountdown}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={ext.permissions.soundGlobal}
            aria-label={ext.permissions.soundGlobal}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              soundEnabled
                ? 'bg-surface-container-low text-primary hover:bg-surface-container'
                : 'bg-error-container text-on-error-container'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">
              {soundEnabled ? 'volume_up' : 'volume_off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Global Search"
            className="w-9 h-9 rounded-full bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">search</span>
          </button>

          {/* 6-Language Selector */}
          <select
            aria-label="Select Language"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            className="hidden sm:block px-2.5 py-1.5 rounded-full bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold border border-outline-variant/50 focus:outline-2 focus:outline-primary cursor-pointer"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.nativeName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => handleNavClick('ai-assistant')}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full bg-primary-container hover:bg-secondary text-on-primary font-label-sm text-label-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            <span>{t.header.launchAi}</span>
          </button>

          {user ? (
            <button
              type="button"
              onClick={onOpenSessionDrawer}
              title={user.email || 'Account & Privacy'}
              className="flex items-center gap-1.5 pl-1.5 pr-3 py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-semibold hover:bg-primary-container transition-colors shrink-0"
            >
              <span className="w-6 h-6 rounded-full bg-secondary-container text-on-secondary-fixed flex items-center justify-center font-bold text-xs">
                {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
              </span>
              <span className="hidden sm:inline max-w-[85px] truncate">
                {user.displayName || user.email?.split('@')[0]}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-full bg-secondary-fixed text-on-secondary-fixed hover:bg-primary-fixed font-label-sm text-label-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              {t.header.getStarted}
            </button>
          )}

          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="xl:hidden w-9 h-9 rounded-lg bg-surface-container-low hover:bg-surface-container flex items-center justify-center text-on-surface"
          >
            <span className="material-symbols-outlined text-[22px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Full Navigation Drawer (All 14 Sections + Secondary Pages) */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-outline-variant/40 px-gutter py-space-md shadow-xl max-h-[82vh] overflow-y-auto space-y-4">
          {groups.map((grp) => (
            <div key={grp} className="space-y-1.5">
              <div className="font-label-sm text-label-sm font-bold text-secondary uppercase tracking-wider">
                {ext.unifiedNav.groups[grp]}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {UNIFIED_NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg font-label-md text-label-md flex items-center gap-2 transition-colors ${
                        isActive
                          ? 'bg-primary-container text-on-primary font-semibold'
                          : 'text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                      <span>{ext.unifiedNav[item.navKey]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-outline-variant/30 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {[
              { id: 'interactive-planner' as PageId, label: ext.unifiedNav.openPlanner },
              { id: 'student-hub' as PageId, label: ext.unifiedNav.studentHub },
              { id: 'verified-resources' as PageId, label: ext.unifiedNav.verifiedDirectory },
              { id: 'saved-items' as PageId, label: `${ext.unifiedNav.savedVault} (${savedCount})` },
              { id: 'demo-scenarios' as PageId, label: ext.unifiedNav.demoExperience },
              { id: 'admin-and-trust' as PageId, label: ext.unifiedNav.trustManifesto },
              ...(isAdmin
                ? [{ id: 'admin-dashboard' as PageId, label: ext.unifiedNav.adminConsole }]
                : []),
            ].map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleNavClick(sec.id)}
                className="px-3 py-2 rounded-lg bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold text-left"
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/30">
            <select
              aria-label="Select Language Mobile"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="px-3 py-1.5 rounded-lg bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeName} ({opt.englishName})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSessionDrawer();
              }}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold"
            >
              {ext.unifiedNav.trustManifesto}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
