import React, { useMemo, useState } from 'react';
import { VerifiedResource } from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface VerifiedResourcesViewProps {
  language: Language;
  resources: VerifiedResource[];
  onSaveResource: (title: string, category: string, description: string) => void;
  onSubmitReport: (
    reportType: 'ai_response' | 'resource' | 'general',
    targetTitle: string,
    details: string
  ) => Promise<void>;
}

export const VerifiedResourcesView: React.FC<VerifiedResourcesViewProps> = ({
  language,
  resources,
  onSaveResource,
  onSubmitReport,
}) => {
  const t = TRANSLATIONS[language].common;
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [geoNote, setGeoNote] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<VerifiedResource | null>(null);
  const [reportText, setReportText] = useState('');
  const [reportSending, setReportSending] = useState(false);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(resources.map((r) => r.category)));
    return ['All', ...uniq];
  }, [resources]);

  const locations = useMemo(() => {
    const uniq = Array.from(new Set(resources.map((r) => r.location)));
    return ['All', ...uniq];
  }, [resources]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((res) => {
      const catOk = selectedCategory === 'All' || res.category === selectedCategory;
      const locOk = locationFilter === 'All' || res.location === locationFilter;
      const searchOk =
        !q ||
        res.name.toLowerCase().includes(q) ||
        (res.nameTa || '').toLowerCase().includes(q) ||
        res.contact.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        res.location.toLowerCase().includes(q);
      return catOk && locOk && searchOk;
    });
  }, [resources, search, selectedCategory, locationFilter]);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setGeoNote('Browser geolocation is unavailable; select a region manually from the dropdown.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(2);
        const lng = pos.coords.longitude.toFixed(2);
        setGeoNote(
          `Location granted (${lat}, ${lng}). Pan-India toll-free 24×7 helplines (112, 181, 1930, 14416) and regional listings are active.`
        );
      },
      () => {
        setGeoNote('Location permission declined. Showing Pan-India & campus-wide verified resources.');
      }
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Urgent Emergency Quick Strip */}
      <div className="rounded-2xl bg-error-container text-on-error-container p-space-md md:p-space-lg shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-label-sm text-label-sm font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px]">emergency</span>
            <span>Immediate 24×7 Official Helplines</span>
          </div>
          <h1 className="font-headline-md text-headline-md font-bold">
            {TRANSLATIONS[language].pages.resourcesTitle}
          </h1>
          <p className="font-body-sm text-body-sm opacity-90">
            {TRANSLATIONS[language].pages.resourcesSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
          {[
            { num: '112', label: 'Emergency' },
            { num: '181', label: 'Women Help' },
            { num: '1930', label: 'Cyber Crime' },
            { num: '14416', label: 'Tele-MANAS' },
          ].map((item) => (
            <a
              key={item.num}
              href={`tel:${item.num}`}
              className="px-3.5 py-2.5 rounded-xl bg-on-error-container text-on-error text-center hover:opacity-95 transition-opacity"
            >
              <div className="font-headline-sm text-title-md font-extrabold tabular-nums">
                {item.num}
              </div>
              <div className="font-label-sm text-label-sm">{item.label}</div>
            </a>
          ))}
        </div>
      </div>

      {/* Filters & Regional Discovery */}
      <div className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm space-y-3 border border-outline-variant/25">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="flex-1 flex items-center gap-2 bg-surface-container-low px-3.5 py-2 rounded-xl">
            <span className="material-symbols-outlined text-primary text-[20px]">search</span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search helpline name, number (181, 1930, 14416), or support type..."
              className="w-full bg-transparent font-body-sm text-body-sm text-on-surface focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by Region"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                Region: {loc}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRequestLocation}
            className="px-4 py-2.5 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[17px]">my_location</span>
            <span>Near Me</span>
          </button>
        </div>

        {geoNote && (
          <div className="p-2.5 rounded-xl bg-primary-fixed/40 text-on-primary-fixed font-label-sm text-label-sm">
            {geoNote}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-label-sm text-label-sm font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/25 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold">
                  {res.category}
                </span>
                <span className="font-label-sm text-label-sm text-secondary font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">verified</span>
                  <span>Verified {res.lastVerified}</span>
                </span>
              </div>

              <div>
                <h2 className="font-headline-sm text-title-md font-bold text-primary">
                  {res.name}
                </h2>
                {res.nameTa && (
                  <p className="font-label-sm text-label-sm text-secondary">{res.nameTa}</p>
                )}
              </div>

              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {res.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-label-sm text-label-sm text-on-surface-variant pt-1">
                <div>
                  <strong className="text-on-surface">Hours:</strong> {res.hours}
                </div>
                <div>
                  <strong className="text-on-surface">Region:</strong> {res.location}
                </div>
                <div className="sm:col-span-2">
                  <strong className="text-on-surface">Verified By:</strong> {res.verifiedBy}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-outline-variant/25">
              {res.actionType === 'tel' && (
                <>
                  <a
                    href={`tel:${res.contact.replace(/[^0-9+]/g, '')}`}
                    className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-sm text-label-sm font-bold inline-flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px]">call</span>
                    <span>
                      {t.callNow}: {res.contact}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(res.contact);
                      setCopiedId(res.id);
                      setTimeout(() => setCopiedId(null), 1800);
                    }}
                    className="px-3 py-2 rounded-xl bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
                  >
                    {copiedId === res.id ? t.copied : t.copyNumber}
                  </button>
                </>
              )}

              {(res.website || res.actionType === 'url') && (
                <a
                  href={res.website || res.contact}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold inline-flex items-center gap-1"
                >
                  <span>{t.officialWebsite}</span>
                  <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                </a>
              )}

              <button
                type="button"
                onClick={() =>
                  onSaveResource(
                    res.name,
                    res.category,
                    `${res.contact} (${res.hours})\n${res.description}\nVerified by: ${res.verifiedBy}`
                  )
                }
                className="px-3 py-2 rounded-xl bg-surface-container-low text-on-surface font-label-sm text-label-sm font-semibold"
              >
                Save
              </button>

              <button
                type="button"
                onClick={() => {
                  setReportTarget(res);
                  setReportText('');
                }}
                className="ml-auto font-label-sm text-label-sm text-on-surface-variant hover:text-error"
              >
                Report Outdated
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Report Outdated Resource Modal */}
      {reportTarget && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/45 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReportTarget(null)}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!reportText.trim()) return;
              setReportSending(true);
              try {
                await onSubmitReport('resource', reportTarget.name, reportText.trim());
                setReportTarget(null);
              } finally {
                setReportSending(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl p-space-lg space-y-4"
          >
            <h3 className="font-headline-sm text-headline-sm font-bold text-primary">
              Report Outdated Contact: {reportTarget.name}
            </h3>
            <textarea
              required
              rows={3}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Share updated helpline number, hours, or broken URL..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-body-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={reportSending}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
              >
                {reportSending ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
