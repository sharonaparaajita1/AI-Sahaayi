import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BRAND_LOGO_URL, PageId } from '../data/sahaayiData';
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
}) => {
  const { user, isAdmin } = useAuth();
  const [logoError, setLogoError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = TRANSLATIONS[language];

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'ai-assistant', label: t.nav.aiAssistant },
    { id: 'interactive-planner', label: t.nav.planner },
    { id: 'student-hub', label: t.nav.studentHub },
    { id: 'modules-and-student-hub', label: t.nav.modules },
    { id: 'verified-resources', label: t.nav.resources },
    { id: 'saved-items', label: `${t.nav.saved}${savedCount > 0 ? ` (${savedCount})` : ''}` },
    { id: 'demo-scenarios', label: t.nav.demos },
    { id: 'admin-and-trust', label: t.nav.trust },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin-dashboard', label: t.nav.admin });
  }

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(85,33,127,0.06)]">
      <div className="h-20 w-full px-4 xl:px-gutter flex items-center justify-between gap-3">
        {/* Brand Lockup */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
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
            <div className="flex items-center gap-1.5">
              <span className="font-headline-sm text-title-md text-primary font-bold tracking-tight whitespace-nowrap">
                AI SAHAAYI 2.0
              </span>
            </div>
            <span className="font-label-sm text-label-sm text-on-surface-variant line-clamp-1">
              {t.tagline}
            </span>
          </div>
          <span className="2xl:hidden font-headline-sm text-title-md text-primary font-bold tracking-tight whitespace-nowrap">
            AI SAHAAYI 2.0
          </span>
        </button>

        {/* Primary Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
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
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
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
            className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary-container hover:bg-secondary text-on-primary font-label-sm text-label-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0"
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
              <span className="hidden sm:inline max-w-[90px] truncate">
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

          {/* Mobile Menu Toggle */}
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

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-outline-variant/40 px-gutter py-space-md shadow-lg max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-space-md py-2.5 rounded-lg font-label-md text-label-md transition-colors ${
                    isActive
                      ? 'bg-primary-container text-on-primary font-semibold'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-outline-variant/30">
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
              Privacy &amp; Session
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
