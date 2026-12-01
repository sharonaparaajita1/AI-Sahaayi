import React, { useState } from 'react';
import { CategoryKey, PageId, PlannerTask } from '../data/sahaayiData';
import { getExtText } from '../i18n/moduleTranslations';
import { Language } from '../i18n/translations';
import { DomainAiChat } from './DomainAiChat';

interface AskAkkaDidiViewProps {
  language: Language;
  onSaveResponse: (title: string, category: string, description: string) => void;
  onSendStepsToPlanner: (
    steps: (
      | string
      | {
          title: string;
          category?: string;
          priority?: PlannerTask['priority'];
          dueDate?: string;
        }
    )[],
    category: CategoryKey,
    source: string
  ) => void;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

export const AskAkkaDidiView: React.FC<AskAkkaDidiViewProps> = ({
  language,
  onSaveResponse,
  onSendStepsToPlanner,
  onNavigate,
}) => {
  const ext = getExtText(language);
  const ad = ext.akkaDidi;
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);

  const topics = [
    {
      icon: 'school',
      title: 'Hostel, Exams & Confidence',
      prompt: 'Akka, I feel nervous speaking up in class and adjusting to hostel life.',
    },
    {
      icon: 'family_restroom',
      title: 'Family Expectations & Boundaries',
      prompt: 'Didi, how do I talk respectfully with my parents about finishing my education and career goals first?',
    },
    {
      icon: 'work',
      title: 'First Job & Imposter Syndrome',
      prompt: 'Akka, I joined a new workplace/internship and feel like I am not smart enough.',
    },
    {
      icon: 'favorite',
      title: 'Friendships & Emotional Heaviness',
      prompt: 'Didi, my friends are excluding me and I feel lonely and overwhelmed today.',
    },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Warm Elder Sister Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#55217f] via-[#7846a8] to-[#9d4edd] text-on-primary p-space-lg shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[18px]">diversity_1</span>
            <span>{ad.badge}</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {ad.title}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">{ad.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('voice-assistant')}
            className="px-4 py-2 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">mic</span>
            <span>{ext.unifiedNav.voiceAssistant}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('verified-resources')}
            className="px-4 py-2 rounded-xl bg-surface-lowest/15 text-surface font-label-md text-label-md font-semibold"
          >
            {ext.unifiedNav.verifiedDirectory}
          </button>
        </div>
      </div>

      {/* Crisis Awareness Banner */}
      <div className="p-4 rounded-2xl bg-secondary-fixed/55 text-on-secondary-fixed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 font-body-sm text-body-sm">
          <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5">shield</span>
          <span>{ad.safetyBanner}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a href="tel:181" className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-bold">
            181
          </a>
          <a href="tel:14416" className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-bold">
            14416
          </a>
          <a href="tel:112" className="px-3 py-1.5 rounded-lg bg-error text-on-error font-label-sm text-label-sm font-bold">
            112
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left: Supportive Conversation Themes */}
        <div className="lg:col-span-5 space-y-3">
          {topics.map((tp) => (
            <button
              key={tp.title}
              type="button"
              onClick={() => setSelectedPrompt(tp.prompt)}
              className="w-full text-left p-4 rounded-2xl bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant/30 shadow-sm transition-colors flex items-start gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">{tp.icon}</span>
              </div>
              <div>
                <h2 className="font-title-md text-title-md font-bold text-primary">{tp.title}</h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  “{tp.prompt}”
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Right: Akka/Didi Domain AI Chat */}
        <div className="lg:col-span-7">
          <DomainAiChat
            domain="akka_didi"
            title={ad.chatTitle}
            subtitle={ad.chatSubtitle}
            language={language}
            starterPrompts={ad.starters}
            initialAutoPrompt={selectedPrompt}
            onSaveResponse={onSaveResponse}
            onSendStepsToPlanner={onSendStepsToPlanner}
            fallbackCategory="wellbeing"
          />
        </div>
      </div>
    </div>
  );
};
