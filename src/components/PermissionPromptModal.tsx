import React from 'react';
import { PermissionKind } from '../contexts/PreferencesContext';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';

interface PermissionPromptModalProps {
  open: boolean;
  kind: PermissionKind | null;
  language: Language;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PermissionPromptModal: React.FC<PermissionPromptModalProps> = ({
  open,
  kind,
  language,
  onConfirm,
  onCancel,
}) => {
  if (!open || !kind) return null;
  const p = getExtText(language).permissions;

  const meta =
    kind === 'microphone'
      ? { icon: 'mic', title: p.micTitle, desc: p.micExplain }
      : kind === 'geolocation'
        ? { icon: 'my_location', title: p.locTitle, desc: p.locExplain }
        : { icon: 'photo_camera', title: p.camTitle, desc: p.camExplain };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-2xl border border-outline-variant/40 space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[26px]">{meta.icon}</span>
          </div>
          <h3 className="font-headline-sm text-title-md font-bold text-primary">{meta.title}</h3>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          {meta.desc}
        </p>
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
          >
            {p.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-semibold"
          >
            {p.allowAndContinue}
          </button>
        </div>
      </div>
    </div>
  );
};
