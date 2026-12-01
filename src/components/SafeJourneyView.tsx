import React, { useEffect, useState } from 'react';
import { usePreferences } from '../contexts/PreferencesContext';
import {
  PageId,
  SafeJourneyAlertState,
  TrustedContact,
} from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { safeFetchJson } from '../utils/safeJson';
import { PermissionPromptModal } from './PermissionPromptModal';

interface DispatchResult {
  externalNotificationDelivered: boolean;
  deliveryChannel: string;
  statusText?: string;
  reason?: string;
  loggedAt: string;
}

interface SafeJourneyViewProps {
  language: Language;
  journeyState: SafeJourneyAlertState;
  contacts: TrustedContact[];
  onSaveContacts: (next: TrustedContact[]) => void;
  onStartJourney: (payload: {
    origin: string;
    destination: string;
    travelMode: SafeJourneyAlertState['travelMode'];
    expectedMinutes: number;
    shareConsent: boolean;
    selectedContactIds: string[];
    coords: SafeJourneyAlertState['coords'];
  }) => void;
  onUpdateCoords: (coords: SafeJourneyAlertState['coords']) => void;
  onReachedSafely: () => void;
  onCancelJourney: () => void;
  onTriggerSos: () => void;
  onDirtyChange: (dirty: boolean) => void;
  onNavigate: (page: PageId) => void;
  lastDispatch: DispatchResult | null;
  onDispatchRecorded: (res: DispatchResult) => void;
}

export const SafeJourneyView: React.FC<SafeJourneyViewProps> = ({
  language,
  journeyState,
  contacts,
  onSaveContacts,
  onStartJourney,
  onUpdateCoords,
  onReachedSafely,
  onCancelJourney,
  onTriggerSos,
  onDirtyChange,
  onNavigate,
  lastDispatch,
  onDispatchRecorded,
}) => {
  const ext = getExtText(language);
  const sj = ext.safeJourney;
  const {
    locationConsentExplained,
    requestGeolocationOnce,
    permissionStates,
  } = usePreferences();

  const [origin, setOrigin] = useState(journeyState.origin || '');
  const [destination, setDestination] = useState(journeyState.destination || '');
  const [travelMode, setTravelMode] = useState<SafeJourneyAlertState['travelMode']>(
    journeyState.travelMode || 'cab'
  );
  const [durationMin, setDurationMin] = useState<number>(journeyState.expectedMinutes || 30);
  const [shareConsent, setShareConsent] = useState<boolean>(journeyState.shareConsent || false);
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>(
    journeyState.selectedContactIds.length > 0
      ? journeyState.selectedContactIds
      : contacts.map((c) => c.id)
  );
  const [coords, setCoords] = useState<SafeJourneyAlertState['coords']>(journeyState.coords || null);

  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [showLocModal, setShowLocModal] = useState(false);
  const [dispatchLoading, setDispatchLoading] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Trusted contact form
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cRel, setCRel] = useState('');

  useEffect(() => {
    const hasUnsaved =
      !journeyState.active &&
      (origin.trim().length > 0 || destination.trim().length > 0 || cName.trim().length > 0);
    onDirtyChange(hasUnsaved);
  }, [journeyState.active, origin, destination, cName, onDirtyChange]);

  const handleFetchGps = async () => {
    setGpsLoading(true);
    setGpsError(null);
    const res = await requestGeolocationOnce();
    setGpsLoading(false);
    if (!res.ok || res.lat === undefined || res.lng === undefined) {
      setGpsError(res.error || 'Unable to access GPS.');
      return;
    }
    const nextCoords = {
      lat: res.lat,
      lng: res.lng,
      accuracy: res.accuracy || 0,
      capturedAt: new Date().toISOString(),
    };
    setCoords(nextCoords);
    if (!origin.trim()) {
      setOrigin(`GPS (${res.lat.toFixed(5)}, ${res.lng.toFixed(5)})`);
    }
    if (journeyState.active) {
      onUpdateCoords(nextCoords);
    }
  };

  const requestGpsWithConsent = () => {
    if (!locationConsentExplained) {
      setShowLocModal(true);
      return;
    }
    void handleFetchGps();
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) return;
    const item: TrustedContact = {
      id: `tc-${Date.now()}`,
      name: cName.trim(),
      phone: cPhone.trim(),
      email: cEmail.trim() || undefined,
      relationship: cRel.trim() || 'Trusted Contact',
    };
    const next = [item, ...contacts];
    onSaveContacts(next);
    setSelectedContactIds((prev) => [...prev, item.id]);
    setCName('');
    setCPhone('');
    setCEmail('');
    setCRel('');
  };

  const handleDeleteContact = (id: string) => {
    onSaveContacts(contacts.filter((c) => c.id !== id));
    setSelectedContactIds((prev) => prev.filter((cid) => cid !== id));
  };

  const sendBackendAlert = async (reason: 'overdue' | 'sos' | 'reached') => {
    setDispatchLoading(true);
    try {
      const selected = contacts.filter((c) => selectedContactIds.includes(c.id));
      const { ok, data } = await safeFetchJson<DispatchResult & { error?: string }>(
        '/api/journey/alert',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            journeyId: journeyState.journeyId || `j-${Date.now()}`,
            origin: journeyState.origin || origin,
            destination: journeyState.destination || destination,
            travelMode: journeyState.travelMode || travelMode,
            reason,
            coords: (journeyState.shareConsent || shareConsent) ? (journeyState.coords || coords) : null,
            shareConsent: journeyState.shareConsent || shareConsent,
            contacts: selected,
          }),
        }
      );
      if (ok) {
        onDispatchRecorded(data);
      } else {
        onDispatchRecorded({
          externalNotificationDelivered: false,
          deliveryChannel: 'manual-device-share',
          reason: data.error || 'Server unavailable; use manual SMS/WhatsApp share below.',
          loggedAt: new Date().toISOString(),
        });
      }
    } catch {
      onDispatchRecorded({
        externalNotificationDelivered: false,
        deliveryChannel: 'manual-device-share',
        reason: 'Could not reach server; use manual SMS/WhatsApp share below.',
        loggedAt: new Date().toISOString(),
      });
    } finally {
      setDispatchLoading(false);
    }
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      setGpsError('Please enter both starting location and destination.');
      return;
    }
    setGpsError(null);
    onStartJourney({
      origin: origin.trim(),
      destination: destination.trim(),
      travelMode,
      expectedMinutes: Math.max(5, Math.min(360, durationMin)),
      shareConsent,
      selectedContactIds,
      coords,
    });
  };

  const activeOrigin = journeyState.active ? journeyState.origin : origin;
  const activeDest = journeyState.active ? journeyState.destination : destination;
  const activeMode = journeyState.active ? journeyState.travelMode : travelMode;
  const activeCoords = journeyState.active ? journeyState.coords : coords;
  const activeConsent = journeyState.active ? journeyState.shareConsent : shareConsent;

  const mapLink =
    activeCoords && activeConsent
      ? `https://maps.google.com/?q=${activeCoords.lat},${activeCoords.lng}`
      : null;

  const shareMessage =
    journeyState.status === 'sos'
      ? `SOS EMERGENCY (AI Sahaayi Safe Journey): Please reach out immediately! Route: ${activeOrigin} -> ${activeDest} via ${activeMode}.${mapLink ? ` Last GPS: ${mapLink}` : ''}`
      : journeyState.status === 'overdue'
        ? `SAFE JOURNEY OVERDUE CHECK-IN: I missed my check-in timer traveling from ${activeOrigin} to ${activeDest} (${activeMode}).${mapLink ? ` Location: ${mapLink}` : ''}`
        : `Safe Journey Update: Traveling from ${activeOrigin || '[Start]'} to ${activeDest || '[Destination]'} via ${activeMode} (Est. ${durationMin} min).${mapLink ? ` Location: ${mapLink}` : ''}`;

  const selectedContacts = contacts.filter((c) => selectedContactIds.includes(c.id));
  const primaryPhone = selectedContacts[0]?.phone.replace(/[^0-9+]/g, '') || '';
  const emailTo = selectedContacts.map((c) => c.email).filter(Boolean).join(',');

  const absSec = Math.abs(journeyState.secondsLeft);
  const mm = String(Math.floor(absSec / 60)).padStart(2, '0');
  const ss = String(absSec % 60).padStart(2, '0');

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[17px]">navigation</span>
            <span>{sj.badge}</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {sj.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">{sj.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="tel:112"
            className="px-4 py-2.5 rounded-xl bg-error text-on-error font-label-md text-label-md font-bold flex items-center gap-1.5 shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">call</span>
            <span>112</span>
          </a>
          <a
            href="tel:181"
            className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">support_agent</span>
            <span>181</span>
          </a>
          <button
            type="button"
            onClick={() => {
              onTriggerSos();
              void sendBackendAlert('sos');
            }}
            className="px-4 py-2.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-md text-label-md font-extrabold shadow-md"
          >
            {sj.manualSos}
          </button>
        </div>
      </div>

      {/* Overdue / SOS Alert Banner */}
      {(journeyState.status === 'overdue' || journeyState.status === 'sos') && (
        <div className="p-5 rounded-2xl bg-error-container text-on-error-container border-2 border-error space-y-4 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[26px] shrink-0">warning</span>
              <div>
                <h2 className="font-headline-sm text-title-md font-bold">
                  {journeyState.status === 'sos' ? sj.sosBanner : sj.overdueBanner}
                </h2>
                <p className="font-body-sm text-body-sm mt-1">
                  {activeOrigin} → {activeDest} ({activeMode})
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onReachedSafely}
                className="px-4 py-2 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold"
              >
                {sj.reachedSafely}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left: Journey Setup & Active Timer */}
        <div className="lg:col-span-7 space-y-space-md">
          {journeyState.active ? (
            <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-md border border-primary/30 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-label-sm text-label-sm font-bold text-secondary uppercase">
                    {sj.timerRemaining}
                  </span>
                  <div
                    className={`font-display-hero text-4xl font-extrabold tabular-nums mt-1 ${
                      journeyState.status === 'overdue' || journeyState.status === 'sos'
                        ? 'text-error'
                        : 'text-primary'
                    }`}
                  >
                    {journeyState.secondsLeft < 0 ? `-${mm}:${ss}` : `${mm}:${ss}`}
                  </div>
                </div>
                <div className="text-right font-body-sm text-body-sm text-on-surface-variant">
                  <div className="font-bold text-primary">
                    {journeyState.origin} → {journeyState.destination}
                  </div>
                  <div>
                    {sj.modes[journeyState.travelMode]} • {journeyState.expectedMinutes} min
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onReachedSafely();
                    void sendBackendAlert('reached');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>{sj.reachedSafely}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTriggerSos();
                    void sendBackendAlert('sos');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-error text-on-error font-label-lg text-label-lg font-bold"
                >
                  {sj.manualSos}
                </button>
                <button
                  type="button"
                  onClick={requestGpsWithConsent}
                  disabled={gpsLoading}
                  className="px-4 py-2.5 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-md text-label-md font-semibold flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">my_location</span>
                  <span>{gpsLoading ? '...' : sj.useGps}</span>
                </button>
                <button
                  type="button"
                  onClick={onCancelJourney}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface font-label-md text-label-md font-semibold"
                >
                  {sj.cancelJourney}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleStart}
              className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-label-sm text-label-sm font-bold text-primary">
                    {sj.startLocation}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="Hostel / College / Metro Station"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm"
                    />
                    <button
                      type="button"
                      onClick={requestGpsWithConsent}
                      disabled={gpsLoading}
                      title={sj.useGps}
                      className="px-3 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold flex items-center gap-1 shrink-0"
                    >
                      <span className="material-symbols-outlined text-[17px]">my_location</span>
                      <span className="hidden sm:inline">{gpsLoading ? '...' : sj.useGps}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-label-sm text-label-sm font-bold text-primary">
                    {sj.destination}
                  </label>
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Home / Workplace / Railway Station"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm"
                  />
                </div>
              </div>

              {coords && (
                <div className="p-2.5 rounded-xl bg-primary-fixed/35 text-on-primary-fixed font-label-sm text-label-sm flex items-center justify-between gap-2">
                  <span>
                    GPS: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)} (±{coords.accuracy}m)
                  </span>
                  <button
                    type="button"
                    onClick={() => setCoords(null)}
                    className="underline font-bold"
                  >
                    Clear GPS
                  </button>
                </div>
              )}

              {gpsError && (
                <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
                  {gpsError}
                </div>
              )}

              {/* Travel Mode */}
              <div className="space-y-1.5">
                <span className="font-label-sm text-label-sm font-bold text-primary">
                  {sj.travelMode}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['bus', 'auto', 'cab', 'walking', 'other'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTravelMode(m)}
                      className={`px-3.5 py-2 rounded-xl font-label-sm text-label-sm font-semibold transition-colors ${
                        travelMode === m
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      {sj.modes[m]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div className="space-y-1.5">
                <span className="font-label-sm text-label-sm font-bold text-primary">
                  {sj.durationMin}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {[15, 30, 45, 60, 90].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDurationMin(mins)}
                      className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-semibold tabular-nums ${
                        durationMin === mins
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low text-on-surface-variant'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                  <input
                    type="number"
                    min={5}
                    max={360}
                    value={durationMin}
                    onChange={(e) => setDurationMin(Math.max(5, Math.min(360, Number(e.target.value) || 15)))}
                    className="w-24 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm tabular-nums"
                  />
                </div>
              </div>

              {/* Explicit Sharing Consent */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-low cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareConsent}
                  onChange={(e) => setShareConsent(e.target.checked)}
                  className="mt-1 accent-primary w-4 h-4 shrink-0"
                />
                <span className="font-body-sm text-body-sm text-on-surface">
                  {sj.consentLabel}
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-bold shadow-md flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">timer</span>
                <span>{sj.startTimer}</span>
              </button>
            </form>
          )}

          {/* Direct Share Actions + Honest Dispatch Status */}
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-title-md text-title-md font-bold text-primary">
                {sj.dispatchHonestyTitle}
              </h3>
              <button
                type="button"
                disabled={dispatchLoading}
                onClick={() => void sendBackendAlert(journeyState.status === 'overdue' ? 'overdue' : 'sos')}
                className="px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-label-sm text-label-sm font-semibold disabled:opacity-50"
              >
                {dispatchLoading ? '...' : 'Check / Log Alert Dispatch'}
              </button>
            </div>

            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {sj.dispatchHonestyNote}
            </p>

            {lastDispatch && (
              <div
                className={`p-3 rounded-xl font-body-sm text-body-sm ${
                  lastDispatch.externalNotificationDelivered
                    ? 'bg-primary-fixed text-on-primary-fixed'
                    : 'bg-secondary-fixed/60 text-on-secondary-fixed'
                }`}
              >
                <div className="font-bold">
                  {lastDispatch.externalNotificationDelivered
                    ? 'External Webhook Delivered'
                    : 'External Automated SMS/Push: Not Delivered (Manual Share Ready)'}
                </div>
                <p className="mt-1">{lastDispatch.statusText || lastDispatch.reason}</p>
              </div>
            )}

            <div className="p-3 rounded-xl bg-surface-container-low font-body-sm text-body-sm text-on-surface">
              {shareMessage}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`sms:${primaryPhone}?body=${encodeURIComponent(shareMessage)}`}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">sms</span>
                <span>{sj.shareSms}</span>
              </a>
              <a
                href={`https://wa.me/${primaryPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(shareMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">share</span>
                <span>{sj.shareWhatsApp}</span>
              </a>
              <a
                href={`mailto:${encodeURIComponent(emailTo)}?subject=${encodeURIComponent('AI Sahaayi Safe Journey Update')}&body=${encodeURIComponent(shareMessage)}`}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface font-label-sm text-label-sm font-bold inline-flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">mail</span>
                <span>{sj.shareEmail}</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareMessage);
                  setCopiedMsg(true);
                  setTimeout(() => setCopiedMsg(false), 1800);
                }}
                className="px-4 py-2 rounded-xl bg-surface-container text-primary font-label-sm text-label-sm font-bold"
              >
                {copiedMsg ? 'Copied ✓' : sj.copyAlert}
              </button>
            </div>
          </div>

          {/* Honest Browser & Device Limitations Card */}
          <div className="p-space-md rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-1.5">
            <div className="flex items-center gap-2 font-label-md text-label-md font-bold text-primary">
              <span className="material-symbols-outlined text-[19px]">info</span>
              <span>{sj.browserLimitationTitle}</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {sj.browserLimitationNote}
            </p>
            <div className="font-label-sm text-label-sm text-secondary font-semibold">
              Browser Location Permission: {permissionStates.geolocation} ·{' '}
              <button
                type="button"
                onClick={() => onNavigate('settings-language')}
                className="underline"
              >
                {ext.unifiedNav.settingsLanguage}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Trusted Emergency Contacts CRUD */}
        <div className="lg:col-span-5 space-y-space-md">
          <div className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/30 space-y-4">
            <h2 className="font-title-md text-title-md font-bold text-primary flex items-center gap-2">
              <span className="material-symbols-outlined">contacts</span>
              <span>{sj.contactsTitle}</span>
            </h2>

            <form onSubmit={handleAddContact} className="space-y-2.5">
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder={sj.contactName}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="tel"
                  required
                  value={cPhone}
                  onChange={(e) => setCPhone(e.target.value)}
                  placeholder={sj.contactPhone}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm"
                />
                <input
                  type="text"
                  value={cRel}
                  onChange={(e) => setCRel(e.target.value)}
                  placeholder={sj.contactRelation}
                  className="px-3.5 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm"
                />
              </div>
              <input
                type="email"
                value={cEmail}
                onChange={(e) => setCEmail(e.target.value)}
                placeholder={sj.contactEmail}
                className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold"
              >
                + {sj.addContact}
              </button>
            </form>

            <div className="space-y-2 pt-2 border-t border-outline-variant/25">
              {contacts.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Add trusted family members or friends on this device to quickly send SMS, WhatsApp, or email check-in alerts.
                </p>
              ) : (
                contacts.map((c) => {
                  const checked = selectedContactIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-surface-container-low flex items-center justify-between gap-2"
                    >
                      <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedContactIds((prev) =>
                              checked ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                            )
                          }
                          className="accent-primary w-4 h-4 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-label-md text-label-md font-bold text-primary truncate">
                            {c.name}{' '}
                            <span className="font-normal text-on-surface-variant">
                              ({c.relationship})
                            </span>
                          </div>
                          <div className="font-label-sm text-label-sm text-on-surface-variant truncate">
                            {c.phone} {c.email ? `• ${c.email}` : ''}
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDeleteContact(c.id)}
                        aria-label="Delete contact"
                        className="text-on-surface-variant hover:text-error shrink-0"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      <PermissionPromptModal
        open={showLocModal}
        kind="geolocation"
        language={language}
        onCancel={() => setShowLocModal(false)}
        onConfirm={() => {
          setShowLocModal(false);
          void handleFetchGps();
        }}
      />
    </div>
  );
};
