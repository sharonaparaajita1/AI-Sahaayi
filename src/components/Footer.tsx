import React from 'react';
import { CategoryKey, PageId } from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface FooterProps {
  language: Language;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

export const Footer: React.FC<FooterProps> = ({ language, onNavigate }) => {
  const t = TRANSLATIONS[language];
  const go = (page: PageId, moduleCategory?: CategoryKey) => {
    onNavigate(page, moduleCategory);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-surface-container-low text-on-surface-variant py-space-xl mt-space-xl">
      <div className="w-full px-gutter max-w-7xl mx-auto flex flex-col gap-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-lg">
          {/* Col 1 */}
          <div className="space-y-space-sm">
            <span className="font-headline-sm text-headline-sm text-primary font-bold">
              AI SAHAAYI 2.0
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant">{t.tagline}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Women Empowerment &amp; Student Support Platform • Multilingual &amp; User-Controlled Privacy.
            </p>
            <div className="pt-1">
              <div className="inline-flex items-center gap-2 px-space-sm py-1 rounded-full bg-surface-container-highest text-on-surface font-label-sm text-label-sm">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                <span>Temporary Session by Default</span>
              </div>
            </div>
          </div>

          {/* Col 2 */}
          <div className="space-y-space-sm">
            <h3 className="font-title-md text-title-md text-on-surface">{t.nav.modules}</h3>
            <ul className="space-y-1.5 font-body-sm text-body-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('modules-and-student-hub', 'academics')}
                  className="hover:text-primary transition-colors text-left"
                >
                  Academic Assistance
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('modules-and-student-hub', 'career')}
                  className="hover:text-primary transition-colors text-left"
                >
                  Career Guidance &amp; Placement
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('modules-and-student-hub', 'wellbeing')}
                  className="hover:text-primary transition-colors text-left"
                >
                  Emotional Wellbeing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('modules-and-student-hub', 'safety')}
                  className="hover:text-primary transition-colors text-left"
                >
                  Digital Safety &amp; Cyber Awareness
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-space-sm">
            <h3 className="font-title-md text-title-md text-on-surface">Platform Ecosystem</h3>
            <ul className="space-y-1.5 font-body-sm text-body-sm">
              <li>
                <button
                  type="button"
                  onClick={() => go('student-hub')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {t.nav.studentHub}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('interactive-planner')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {t.nav.planner}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('saved-items')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {t.nav.saved}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go('admin-and-trust')}
                  className="hover:text-primary transition-colors text-left"
                >
                  {t.nav.trust}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-space-sm">
            <h3 className="font-title-md text-title-md text-on-surface">{t.nav.resources}</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Direct verified emergency &amp; support lines:
            </p>
            <div className="space-y-1 font-label-sm text-label-sm text-on-surface">
              <p className="font-semibold text-primary">
                Emergency / Women:{' '}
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
            </div>
            <div className="pt-space-xs">
              <button
                type="button"
                onClick={() => go('verified-resources')}
                className="inline-flex items-center gap-1 font-label-sm text-label-sm text-secondary hover:text-primary font-semibold"
              >
                <span>Open Verified Directory</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-space-md rounded-xl bg-surface-container text-on-surface-variant font-body-sm text-body-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm">
          <div className="flex items-start gap-space-sm">
            <span className="material-symbols-outlined text-secondary shrink-0 mt-0.5">shield</span>
            <p>
              <span className="font-semibold text-on-surface">Transparent AI Notice:</span> AI
              Sahaayi provides informational guidance and productivity support; it is not infallible
              and does not replace doctors, licensed therapists, or legal advocates.
            </p>
          </div>
          <span className="font-label-sm text-label-sm shrink-0">© 2026 AI SAHAAYI 2.0</span>
        </div>
      </div>
    </footer>
  );
};
