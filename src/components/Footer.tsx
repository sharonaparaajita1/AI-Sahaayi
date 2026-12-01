import React from 'react';
import { CategoryKey, PageId } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface FooterProps {
  language: Language;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];
  const ext = getExtText(language);
  const go = (page: PageId, moduleCategory?: CategoryKey) => {
    onNavigate(page, moduleCategory);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-surface-container-low text-on-surface-variant py-space-xl mt-space-xl no-print">
      <div className="w-full px-gutter max-w-7xl mx-auto flex flex-col gap-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
          {/* Col 1 */}
          <div className="space-y-space-sm">
            <span className="font-headline-sm text-headline-sm text-primary font-bold">
              AI SAHAAYI 2.0
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{t.tagline}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              {ext.homeExtra.trustDesc}
            </p>
          </div>

          {/* Col 2: Safety, Health & Empowerment */}
          <div className="space-y-space-sm">
            <h3 className="font-title-md text-title-md text-on-surface">
              {ext.unifiedNav.groups.safety_health}
            </h3>
            <ul className="space-y-1.5 font-body-sm text-body-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('safe-journey')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.safeJourney}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('womens-health')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.womensHealth}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('herreport-ai')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.herreportAi}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('akka-didi')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.akkaDidi}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Growth & Tools */}
          <div className="space-y-space-sm">
            <h3 className="font-title-md text-title-md text-on-surface">
              {ext.unifiedNav.groups.empowerment}
            </h3>
            <ul className="space-y-1.5 font-body-sm text-body-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('beauty-studio')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.beautyStudio}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('independence-journey')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.independenceJourney}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('money-survival')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.moneySurvival}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('role-model-matcher')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.roleModelMatcher}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('voice-assistant')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.voiceAssistant}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('settings-language')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {ext.unifiedNav.settingsLanguage}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Verified Helplines */}
          <div className="space-y-space-sm">
            <h3 className="font-title-md text-title-md text-on-surface">{t.nav.resources}</h3>
            <div className="space-y-1 font-label-sm text-label-sm text-on-surface">
              <p className="font-semibold text-primary">
                ERSS / Women:{' '}
                <a href="tel:112" className="underline font-normal text-on-surface">
                  112
                </a>{' '}
                /{' '}
                <a href="tel:181" className="underline font-normal text-on-surface">
                  181
                </a>
              </p>
              <p className="font-semibold text-primary">
                Cyber Crime:{' '}
                <a href="tel:1930" className="underline font-normal text-on-surface">
                  1930
                </a>
              </p>
              <p className="font-semibold text-primary">
                Tele-MANAS:{' '}
                <a href="tel:14416" className="underline font-normal text-on-surface">
                  14416 (24×7)
                </a>
              </p>
              <p className="font-semibold text-primary">
                NALSA Legal Aid:{' '}
                <a href="tel:15100" className="underline font-normal text-on-surface">
                  15100
                </a>
              </p>
            </div>
            <div className="pt-space-xs flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => go('verified-resources')}
                className="inline-flex items-center gap-1 font-label-sm text-label-sm text-secondary hover:text-primary font-semibold"
              >
                <span>{ext.unifiedNav.verifiedDirectory}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => go('admin-and-trust')}
                className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary font-semibold"
              >
                <span>{ext.unifiedNav.trustManifesto}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container text-on-surface-variant font-body-sm text-body-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-secondary shrink-0 mt-0.5">shield</span>
            <p>{ext.womensHealth.medicalDisclaimer}</p>
          </div>
          <span className="font-label-sm text-label-sm shrink-0">© 2026 AI SAHAAYI 2.0</span>
        </div>
      </div>
    </footer>
  );
};
