import React, { useMemo, useState } from 'react';
import { PageId, SavedItem } from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface SavedItemsViewProps {
  language: Language;
  items: SavedItem[];
  isSignedIn: boolean;
  onUpdateItem: (id: string, title: string, description: string) => void;
  onDeleteItem: (id: string) => void;
  onNavigate: (page: PageId) => void;
  onOpenAuth: () => void;
}

export const SavedItemsView: React.FC<SavedItemsViewProps> = ({
  language,
  items,
  isSignedIn,
  onUpdateItem,
  onDeleteItem,
  onNavigate,
  onOpenAuth,
}) => {
  const t = TRANSLATIONS[language].saved;
  const [filterType, setFilterType] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filterType === 'all') return items;
    return items.filter((item) => item.itemType === filterType);
  }, [items, filterType]);

  const startEdit = (item: SavedItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditDesc(item.description);
  };

  const saveEdit = (id: string) => {
    if (!editTitle.trim() || !editDesc.trim()) return;
    onUpdateItem(id, editTitle.trim(), editDesc.trim());
    setEditingId(null);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[16px]">bookmarks</span>
            <span>Explicit User-Controlled Storage</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {t.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">{t.subtitle}</p>
        </div>

        {!isSignedIn && (
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold shrink-0"
          >
            Sign In to Sync Across Devices
          </button>
        )}
      </div>

      {/* Type Filter */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${items.length})` },
          { id: 'ai_response', label: 'AI Responses' },
          { id: 'roadmap', label: 'Career Roadmaps' },
          { id: 'study_plan', label: 'Study Plans' },
          { id: 'resource', label: 'Resources' },
          { id: 'breathing_preset', label: 'Breathing Presets' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterType(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl font-label-sm text-label-sm font-semibold transition-colors ${
              filterType === tab.id
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-space-xl rounded-2xl bg-surface-container-lowest shadow-sm text-center space-y-3">
          <span className="material-symbols-outlined text-[42px] text-secondary">bookmarks</span>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-lg mx-auto">
            {t.empty}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('ai-assistant')}
            className="px-4 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold"
          >
            Open AI Assistant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            const isExpanded = expandedId === item.id;

            return (
              <div
                key={item.id}
                className="p-space-lg rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-4"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-title-md text-title-md text-primary"
                    />
                    <textarea
                      rows={4}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-surface-container-low font-body-sm text-body-sm text-on-surface"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 font-label-sm text-label-sm text-on-surface-variant">
                        <span className="text-secondary font-bold">{item.category}</span>
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h2 className="font-headline-sm text-title-md font-bold text-primary">
                        {item.title}
                      </h2>
                      <p
                        className={`font-body-sm text-body-sm text-on-surface-variant whitespace-pre-wrap ${
                          isExpanded ? '' : 'line-clamp-4'
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline-variant/30">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-low text-primary font-label-sm text-label-sm font-semibold"
                      >
                        {isExpanded ? 'Collapse' : t.openBtn}
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold"
                        >
                          {t.editBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold"
                        >
                          {t.deleteBtn}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
