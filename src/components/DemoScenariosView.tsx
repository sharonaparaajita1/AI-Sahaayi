import React, { useState } from 'react';
import {
  CategoryKey,
  DEMO_SCENARIOS,
  DemoScenarioSpec,
  PageId,
  PlannerTask,
} from '../data/sahaayiData';
import { Language, TRANSLATIONS } from '../i18n/translations';
import { DomainAiChat } from './DomainAiChat';

interface DemoScenariosViewProps {
  language: Language;
  onOpenInAssistant: (prompt: string) => void;
  onSendStepsToPlanner: (
    steps: (string | { title: string; category?: string; priority?: PlannerTask['priority']; dueDate?: string })[],
    category: CategoryKey,
    source: string
  ) => void;
  onSaveResponse: (title: string, category: string, description: string) => void;
  onNavigate: (page: PageId, moduleCategory?: CategoryKey) => void;
}

export const DemoScenariosView: React.FC<DemoScenariosViewProps> = ({
  language,
  onSendStepsToPlanner,
  onSaveResponse,
  onNavigate,
}) => {
  const [activeScenario, setActiveScenario] = useState<DemoScenarioSpec>(DEMO_SCENARIOS[0]);
  const [autoRunPrompt, setAutoRunPrompt] = useState<string | null>(
    DEMO_SCENARIOS[0].initialPrompt
  );

  const selectScenario = (sc: DemoScenarioSpec) => {
    setActiveScenario(sc);
    setAutoRunPrompt(sc.initialPrompt);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-gutter py-space-lg space-y-space-lg">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-space-lg shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 font-label-sm text-label-sm text-primary-fixed">
            <span className="material-symbols-outlined text-[16px]">play_circle</span>
            <span>Live Interactive Showcase • Powered by Gemini</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg font-bold text-surface-lowest">
            {TRANSLATIONS[language].pages.demosTitle}
          </h1>
          <p className="font-body-sm text-body-sm text-tertiary-fixed">
            {TRANSLATIONS[language].pages.demosSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('interactive-planner')}
          className="px-4 py-2.5 rounded-xl bg-surface-lowest text-primary font-label-md text-label-md font-bold shrink-0"
        >
          View OpenPlanner Tasks →
        </button>
      </div>

      {/* 5 Scenario Selector + Live Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        {/* Left: 5 Interactive Scenario Cards */}
        <div className="lg:col-span-5 space-y-3">
          {DEMO_SCENARIOS.map((sc) => {
            const isSelected = sc.id === activeScenario.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => selectScenario(sc)}
                className={`w-full text-left p-4 rounded-2xl transition-all border ${
                  isSelected
                    ? 'bg-primary text-on-primary border-primary shadow-md'
                    : 'bg-surface-container-lowest text-on-surface border-outline-variant/30 hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`font-label-sm text-label-sm font-bold uppercase ${
                      isSelected ? 'text-primary-fixed' : 'text-secondary'
                    }`}
                  >
                    {sc.number}
                  </span>
                  <span
                    className={`font-label-sm text-label-sm ${
                      isSelected ? 'text-tertiary-fixed' : 'text-on-surface-variant'
                    }`}
                  >
                    {sc.persona}
                  </span>
                </div>
                <h2 className="font-title-md text-title-md font-bold">{sc.title}</h2>
                <p
                  className={`font-body-sm text-body-sm mt-1 ${
                    isSelected ? 'text-tertiary-fixed' : 'text-on-surface-variant'
                  }`}
                >
                  {sc.summary}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {sc.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className={`px-2 py-0.5 rounded-md font-label-sm text-label-sm ${
                        isSelected
                          ? 'bg-surface-lowest/15 text-surface'
                          : 'bg-surface-container-low text-primary'
                      }`}
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Live Interactive Demo AI Chat + Contextual Shortcuts */}
        <div className="lg:col-span-7 space-y-3">
          {/* Contextual Quick Actions Strip */}
          <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 flex flex-wrap items-center justify-between gap-2">
            <span className="font-label-md text-label-md font-bold text-primary">
              Active Demo: {activeScenario.number}
            </span>
            <div className="flex flex-wrap gap-2">
              {activeScenario.domain === 'demo_stress' && (
                <button
                  type="button"
                  onClick={() => onNavigate('modules-and-student-hub', 'wellbeing')}
                  className="px-3 py-1.5 rounded-lg bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold"
                >
                  Open Breathing Studio →
                </button>
              )}
              {activeScenario.domain === 'demo_harassment' && (
                <>
                  <a
                    href="tel:1930"
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                  >
                    Call 1930
                  </a>
                  <a
                    href="tel:181"
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm font-bold"
                  >
                    Call 181
                  </a>
                </>
              )}
              {(activeScenario.domain === 'demo_career' ||
                activeScenario.domain === 'demo_placement') && (
                <button
                  type="button"
                  onClick={() => onNavigate('modules-and-student-hub', 'career')}
                  className="px-3 py-1.5 rounded-lg bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold"
                >
                  10-Part Career Blueprint →
                </button>
              )}
            </div>
          </div>

          <DomainAiChat
            key={activeScenario.id}
            domain={activeScenario.domain}
            title={activeScenario.title}
            subtitle="Interactive live demo—ask follow-ups, refine the plan, or send action tasks straight to OpenPlanner."
            language={language}
            starterPrompts={[activeScenario.initialPrompt]}
            initialAutoPrompt={autoRunPrompt}
            onSaveResponse={onSaveResponse}
            onSendStepsToPlanner={onSendStepsToPlanner}
            fallbackCategory={activeScenario.categoryKey}
          />
        </div>
      </div>
    </div>
  );
};
