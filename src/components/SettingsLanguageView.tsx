import React, { useState } from 'react';
import { PermissionKind, usePreferences } from '../contexts/PreferencesContext';
import { PageId } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, LANGUAGE_OPTIONS } from '../i18n/translations';
import { clearLocalEncryptionKey } from '../utils/clientCrypto';
import { PermissionPromptModal } from './PermissionPromptModal';

interface SettingsLanguageViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onClearLocalData: () => void;
  onClearSafeJourneyLocal: () => void;
  onNavigate: (page: PageId) => void;
  onShowToast: (msg: string) => void;
}

export const SettingsLanguageView: React.FC<SettingsLanguageViewProps> = ({
  language,
  onLanguageChange,
  onClearLocalData,
  onClearSafeJourneyLocal,
  onNavigate,
  onShowToast,
}) => {
  const ext = getExtText(language);
  const sp = ext.settingsPage;
  const perms = ext.permissions;

  const {
    soundEnabled,
    setSoundEnabled,
    voiceOutputEnabled,
    setVoiceOutputEnabled,
    speechRate,
    setSpeechRate,
    permissionStates,
    requestMicrophoneAccess,
    requestGeolocationOnce,
    requestCameraCheck,
    speakText,
  } = usePreferences();

  const [pendingPerm, setPendingPerm] = useState<PermissionKind | null>(null);
  const [permTestNote, setPermTestNote] = useState<string | null>(null);

  const badgeLabel = (state: string) => {
    if (state === 'granted') return { text: perms.statusGranted, cls: 'bg-secondary-fixed text-on-secondary-fixed' };
    if (state === 'denied') return { text: perms.statusDenied, cls: 'bg-error-container text-on-error-container' };
    if (state === 'unsupported') return { text: perms.statusUnsupported, cls: 'bg-surface-container text-on-surface-variant' };
    return { text: perms.statusPrompt, cls: 'bg-primary-fixed text-on-primary-fixed' };
  };

  const executePermissionTest = async (kind: PermissionKind) => {
    setPendingPerm(null);
    if (kind === 'microphone') {
      const r = await requestMicrophoneAccess();
      setPermTestNote(r.ok ? 'Microphone access verified for voice input.' : r.error || 'Microphone unavailable.');
    } else if (kind === 'geolocation') {
      const r = await requestGeolocationOnce();
      setPermTestNote(
        r.ok
          ? `Location verified (${r.lat?.toFixed(4)}, ${r.lng?.toFixed(4)}, accuracy ~${r.accuracy}m).`
          : r.error || 'Location unavailable.'
      );
    } else {
      const r = await requestCameraCheck();
      setPermTestNote(r.ok ? 'Camera permission verified.' : r.error || 'Camera unavailable.');
    }
  };

  const clearDomainStorage = (keys: string[], label: string) => {
    try {
      keys.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    onShowToast(`${label} cleared from this device.`);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-gutter py-space-lg space-y-space-lg">
      <section className="rounded-2xl bg-surface-container-low p-space-md md:p-space-lg space-y-2 border border-outline-variant/30">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
          <span className="material-symbols-outlined text-[16px]">tune</span>
          <span>{sp.badge}</span>
        </div>
        <h1 className="font-headline-md text-headline-sm md:text-headline-md font-bold text-primary">
          {sp.title}
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant">{sp.subtitle}</p>
      </section>

      {/* 1. Language Switcher */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-4">
        <h2 className="font-title-lg text-title-lg font-bold text-primary">{sp.languageSection}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onLanguageChange(opt.code);
                  onShowToast(`Language updated to ${opt.nativeName}`);
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-primary text-on-primary border-primary shadow-md'
                    : 'bg-surface-container-low text-on-surface border-outline-variant/30 hover:border-primary'
                }`}
              >
                <p className="font-title-sm text-title-sm font-bold">{opt.nativeName}</p>
                <p className={`font-label-sm text-label-sm ${active ? 'text-on-primary/80' : 'text-on-surface-variant'}`}>
                  {opt.englishName}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Sound & Voice Output */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-4">
        <h2 className="font-title-lg text-title-lg font-bold text-primary">{sp.audioSection}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-title-sm text-title-sm font-bold text-primary">{perms.soundGlobal}</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Controls breathing chimes, focus timer alerts, Safe Journey tones, and speech audio.
              </p>
            </div>
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-5 h-5"
            />
          </label>

          <label className="p-4 rounded-xl bg-surface-container-low flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-title-sm text-title-sm font-bold text-primary">{perms.voiceOutput}</p>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Allow spoken TTS playback on AI Companion, Akka/Didi, and Voice Assistant.
              </p>
            </div>
            <input
              type="checkbox"
              checked={voiceOutputEnabled}
              onChange={(e) => setVoiceOutputEnabled(e.target.checked)}
              className="w-5 h-5"
            />
          </label>
        </div>

        <div className="p-4 rounded-xl bg-surface-container-low flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[220px]">
            <div className="flex justify-between mb-1">
              <span className="font-title-sm text-title-sm font-bold text-primary">
                {perms.speechRate}
              </span>
              <span className="font-label-md text-label-md font-bold text-secondary">
                {speechRate.toFixed(2)}×
              </span>
            </div>
            <input
              type="range"
              min={0.75}
              max={1.35}
              step={0.05}
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <button
            type="button"
            onClick={() => speakText(sp.title, language)}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
          >
            Test Voice Output
          </button>
        </div>
      </section>

      {/* 3. Permissions Hub */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-4">
        <h2 className="font-title-lg text-title-lg font-bold text-primary">
          {sp.permissionsSection}
        </h2>
        {permTestNote && (
          <div className="p-3 rounded-xl bg-secondary-fixed/40 text-on-secondary-fixed font-body-sm text-body-sm">
            {permTestNote}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              { kind: 'microphone' as PermissionKind, icon: 'mic', title: perms.micTitle, desc: perms.micExplain, btn: perms.testMic },
              { kind: 'geolocation' as PermissionKind, icon: 'my_location', title: perms.locTitle, desc: perms.locExplain, btn: perms.testLocation },
              { kind: 'camera' as PermissionKind, icon: 'photo_camera', title: perms.camTitle, desc: perms.camExplain, btn: 'Check Camera Access' },
            ]
          ).map((item) => {
            const b = badgeLabel(permissionStates[item.kind]);
            return (
              <div
                key={item.kind}
                className="p-4 rounded-xl bg-surface-container-low flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="material-symbols-outlined text-primary text-[22px]">
                      {item.icon}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold ${b.cls}`}>
                      {b.text}
                    </span>
                  </div>
                  <h3 className="font-title-sm text-title-sm font-bold text-primary">{item.title}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingPerm(item.kind)}
                  className="w-full py-2 rounded-xl bg-surface-container-lowest text-primary font-label-sm text-label-sm font-semibold border border-outline-variant/40 hover:bg-primary hover:text-on-primary transition-colors"
                >
                  {item.btn}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. On-Device Privacy Controls */}
      <section className="rounded-2xl bg-surface-container-lowest p-space-md shadow-sm border border-outline-variant/25 space-y-4">
        <h2 className="font-title-lg text-title-lg font-bold text-primary">{sp.privacySection}</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          Sensitive menstrual cycle logs, trusted Safe Journey contacts, Beauty personal logs, and HERReport cyber incident vaults are kept on your device by default. You can inspect or wipe any store below.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() =>
              clearDomainStorage(['ai_sahaayi_health_logs_v1'], "Women's Health & Cycle Logs")
            }
            className="p-3.5 rounded-xl bg-surface-container-low hover:bg-error-container text-left transition-colors"
          >
            <p className="font-title-sm text-title-sm font-bold text-primary">
              Clear Health & Cycle Logs
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Deletes local cycle, PCOS, and pregnancy tracker data
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              onClearSafeJourneyLocal();
              onShowToast('Safe Journey contacts & active timer cleared.');
            }}
            className="p-3.5 rounded-xl bg-surface-container-low hover:bg-error-container text-left transition-colors"
          >
            <p className="font-title-sm text-title-sm font-bold text-primary">
              Clear Safe Journey Contacts
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Removes emergency contact list & local check-in state
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              clearLocalEncryptionKey();
              clearDomainStorage(
                ['ai_sahaayi_herreport_encrypted_v1'],
                'HERReport Encrypted Evidence & Cases'
              );
            }}
            className="p-3.5 rounded-xl bg-surface-container-low hover:bg-error-container text-left transition-colors"
          >
            <p className="font-title-sm text-title-sm font-bold text-error">
              Wipe Encrypted HERReport Vault
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Destroys device encryption key & stored cyber case timeline
            </p>
          </button>

          <button
            type="button"
            onClick={() =>
              clearDomainStorage(
                ['ai_sahaayi_beauty_state_v1', 'ai_sahaayi_independence_checklist_v1'],
                'Beauty Studio & Independence Local State'
              )
            }
            className="p-3.5 rounded-xl bg-surface-container-low hover:bg-error-container text-left transition-colors"
          >
            <p className="font-title-sm text-title-sm font-bold text-primary">
              Clear Beauty & Independence Logs
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Resets wishlist, expiry tracker, journal, & 0/8 checklist
            </p>
          </button>

          <button
            type="button"
            onClick={onClearLocalData}
            className="p-3.5 rounded-xl bg-surface-container-low hover:bg-error-container text-left transition-colors"
          >
            <p className="font-title-sm text-title-sm font-bold text-primary">
              Clear Guest Session & Chats
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Clears temporary AI chat messages and local guest tasks
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('admin-and-trust')}
            className="p-3.5 rounded-xl bg-primary-fixed/40 hover:bg-primary-fixed text-left transition-colors"
          >
            <p className="font-title-sm text-title-sm font-bold text-primary">
              Open Trust & Privacy Manifesto
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Review all 10 verified transparency commitments
            </p>
          </button>
        </div>
      </section>

      <PermissionPromptModal
        open={Boolean(pendingPerm)}
        kind={pendingPerm}
        language={language}
        onCancel={() => setPendingPerm(null)}
        onConfirm={() => {
          if (pendingPerm) void executePermissionTest(pendingPerm);
        }}
      />
    </div>
  );
};
