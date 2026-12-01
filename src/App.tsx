import { useCallback, useEffect, useRef, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useAuth } from './contexts/AuthContext';
import { usePreferences } from './contexts/PreferencesContext';
import {
  CategoryKey,
  DEFAULT_VERIFIED_RESOURCES,
  FocusSession,
  INITIAL_GUEST_TASKS,
  PageId,
  PlannerGoal,
  PlannerTask,
  SafeJourneyAlertState,
  SavedItem,
  TrustedContact,
  UNIFIED_NAV_ITEMS,
  VerifiedResource,
} from './data/sahaayiData';
import { db, handleFirestoreError, OperationType } from './firebase';
import { getExtText } from './i18n/moduleTranslations';
import { LANGUAGE_OPTIONS, Language } from './i18n/translations';
import { safeFetchJson, safeJsonParse } from './utils/safeJson';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { AiAssistantView, AssistantChatMessage } from './components/AiAssistantView';
import {
  InteractivePlannerView,
  PersistentTimerState,
} from './components/InteractivePlannerView';
import { StudentHubView } from './components/StudentHubView';
import { ModulesHubView, MoodEntry } from './components/ModulesHubView';
import { VerifiedResourcesView } from './components/VerifiedResourcesView';
import { SavedItemsView } from './components/SavedItemsView';
import { DemoScenariosView } from './components/DemoScenariosView';
import { AdminTrustView } from './components/AdminTrustView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { GlobalSearchModal, SessionPrivacyDrawer } from './components/SearchAndSessionModals';
import { AuthModal } from './components/AuthModal';
import { SafeJourneyView } from './components/SafeJourneyView';
import { WomensHealthView } from './components/WomensHealthView';
import { AskAkkaDidiView } from './components/AskAkkaDidiView';
import { BeautyStudioView } from './components/BeautyStudioView';
import { IndependenceJourneyView } from './components/IndependenceJourneyView';
import { HerReportView } from './components/HerReportView';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import { SettingsLanguageView } from './components/SettingsLanguageView';
import { MoneySurvivalView } from './components/MoneySurvivalView';
import { RoleModelMatcherView } from './components/RoleModelMatcherView';

const LANG_STORAGE_KEY = 'ai_sahaayi_language';
const GUEST_TASKS_KEY = 'ai_sahaayi_guest_tasks_v2';
const GUEST_GOALS_KEY = 'ai_sahaayi_guest_goals_v2';
const GUEST_SAVED_KEY = 'ai_sahaayi_guest_saved_v2';
const TRUSTED_CONTACTS_KEY = 'ai_sahaayi_trusted_contacts_v1';
const ACTIVE_JOURNEY_KEY = 'ai_sahaayi_active_journey_v1';

const VALID_PAGE_IDS = new Set<PageId>([
  'home',
  'ai-assistant',
  'academic-assistance',
  'career-guidance',
  'womens-safety',
  'safe-journey',
  'womens-health',
  'akka-didi',
  'beauty-studio',
  'independence-journey',
  'money-survival',
  'role-model-matcher',
  'herreport-ai',
  'mood-wellbeing',
  'voice-assistant',
  'settings-language',
  'interactive-planner',
  'student-hub',
  'modules-and-student-hub',
  'verified-resources',
  'saved-items',
  'demo-scenarios',
  'admin-and-trust',
  'admin-dashboard',
]);

const DEFAULT_JOURNEY_STATE: SafeJourneyAlertState = {
  active: false,
  journeyId: '',
  origin: '',
  destination: '',
  travelMode: 'cab',
  expectedMinutes: 30,
  startedAt: '',
  deadlineAt: 0,
  secondsLeft: 0,
  status: 'completed',
  shareConsent: false,
  selectedContactIds: [],
  coords: null,
};

interface DispatchResult {
  externalNotificationDelivered: boolean;
  deliveryChannel: string;
  statusText?: string;
  reason?: string;
  loggedAt: string;
}

function getInitialHashPage(): PageId {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '').trim() as PageId;
    if (VALID_PAGE_IDS.has(raw)) return raw;
  } catch {
    // ignore
  }
  return 'home';
}

function getCategoryForRoute(page: PageId, fallback: CategoryKey): CategoryKey {
  if (page === 'academic-assistance') return 'academics';
  if (page === 'career-guidance') return 'career';
  if (page === 'womens-safety') return 'safety';
  if (page === 'mood-wellbeing') return 'wellbeing';
  return fallback;
}

function formatCountdownMmSs(totalSec: number): string {
  const s = Math.max(0, totalSec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function toIsoDateString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function loadGuestArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = safeJsonParse<unknown>(raw, fallback);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function loadInitialJourneyState(): SafeJourneyAlertState {
  try {
    const raw = localStorage.getItem(ACTIVE_JOURNEY_KEY);
    if (!raw) return DEFAULT_JOURNEY_STATE;
    const parsed = safeJsonParse<SafeJourneyAlertState>(raw, DEFAULT_JOURNEY_STATE);
    if (!parsed.active) return DEFAULT_JOURNEY_STATE;
    const secs = Math.max(0, Math.floor((parsed.deadlineAt - Date.now()) / 1000));
    return {
      ...parsed,
      secondsLeft: secs,
      status: secs === 0 && parsed.status === 'active' ? 'overdue' : parsed.status,
    };
  } catch {
    return DEFAULT_JOURNEY_STATE;
  }
}

export default function App() {
  const {
    user,
    profile,
    isVerified,
    isAdmin,
    resendVerificationEmail,
    refreshUserVerification,
    updatePreferredLanguage,
  } = useAuth();
  const { soundEnabled, playSoftTone } = usePreferences();

  const initialPage = getInitialHashPage();
  const [activePage, setActivePage] = useState<PageId>(initialPage);
  const [navHistory, setNavHistory] = useState<PageId[]>([initialPage]);
  const [activeModuleCategory, setActiveModuleCategory] = useState<CategoryKey>(() =>
    getCategoryForRoute(initialPage, 'academics')
  );
  const [dirtyPages, setDirtyPages] = useState<Record<string, boolean>>({});
  const [pendingNavTarget, setPendingNavTarget] = useState<{
    page: PageId;
    category?: CategoryKey;
    popFromHistory?: boolean;
  } | null>(null);

  const [language, setLanguage] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY) as Language | null;
      if (stored && LANGUAGE_OPTIONS.some((o) => o.code === stored)) return stored;
    } catch {
      // ignore
    }
    return 'en';
  });

  // Temporary AI chat messages (strictly in-memory session only—never auto-saved!)
  const [chatMessages, setChatMessages] = useState<AssistantChatMessage[]>([]);
  const [pendingAssistantPrompt, setPendingAssistantPrompt] = useState<string | null>(null);

  // User data states
  const [tasks, setTasks] = useState<PlannerTask[]>(() =>
    loadGuestArray<PlannerTask>(GUEST_TASKS_KEY, INITIAL_GUEST_TASKS)
  );
  const [goals, setGoals] = useState<PlannerGoal[]>(() =>
    loadGuestArray<PlannerGoal>(GUEST_GOALS_KEY, [])
  );
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() =>
    loadGuestArray<SavedItem>(GUEST_SAVED_KEY, [])
  );
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);

  // Safe Journey Lifted State (persists timer across all routes + reloads)
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>(() =>
    loadGuestArray<TrustedContact>(TRUSTED_CONTACTS_KEY, [])
  );
  const [journeyState, setJourneyState] = useState<SafeJourneyAlertState>(loadInitialJourneyState);
  const [lastJourneyDispatch, setLastJourneyDispatch] = useState<DispatchResult | null>(null);
  const overdueFiredRef = useRef<string | null>(null);

  // Public directory & announcements
  const [resources, setResources] = useState<VerifiedResource[]>(DEFAULT_VERIFIED_RESOURCES);
  const [announcements, setAnnouncements] = useState<
    { id: string; title: string; message: string }[]
  >([]);

  // Modals & notifications
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [sessionDrawerOpen, setSessionDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persistent Focus Timer State
  const [timer, setTimer] = useState<PersistentTimerState>({
    mode: 'pomodoro',
    label: 'Pomodoro 25m',
    presetSeconds: 25 * 60,
    secondsLeft: 25 * 60,
    running: false,
    soundEnabled: true,
  });

  const ext = getExtText(language);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  // Sync profile preferredLanguage if available
  useEffect(() => {
    if (
      profile?.preferredLanguage &&
      LANGUAGE_OPTIONS.some((o) => o.code === profile.preferredLanguage)
    ) {
      setLanguage(profile.preferredLanguage);
    }
  }, [profile?.preferredLanguage]);

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    if (user && isVerified) {
      void updatePreferredLanguage(nextLang);
    }
  };

  // Persist guest arrays locally when not signed into cloud sync
  useEffect(() => {
    if (user && isVerified) return;
    try {
      localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(tasks));
      localStorage.setItem(GUEST_GOALS_KEY, JSON.stringify(goals));
      localStorage.setItem(GUEST_SAVED_KEY, JSON.stringify(savedItems));
    } catch {
      // ignore
    }
  }, [tasks, goals, savedItems, user, isVerified]);

  // Persist Trusted Contacts & Active Journey
  useEffect(() => {
    try {
      localStorage.setItem(TRUSTED_CONTACTS_KEY, JSON.stringify(trustedContacts));
    } catch {
      // ignore
    }
  }, [trustedContacts]);

  useEffect(() => {
    try {
      if (journeyState.active) {
        localStorage.setItem(ACTIVE_JOURNEY_KEY, JSON.stringify(journeyState));
      } else {
        localStorage.removeItem(ACTIVE_JOURNEY_KEY);
      }
    } catch {
      // ignore
    }
  }, [journeyState]);

  // Warn browser close/refresh if active safety timer or unsaved draft exists
  useEffect(() => {
    const hasDirty = Object.values(dirtyPages).some(Boolean);
    if (!hasDirty && !journeyState.active) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirtyPages, journeyState.active]);

  // Sync browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialHashPage();
      setActivePage(next);
      setActiveModuleCategory((prev) => getCategoryForRoute(next, prev));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Safe Journey Lifted Countdown Timer
  useEffect(() => {
    if (!journeyState.active || journeyState.status !== 'active') return;
    const id = window.setInterval(() => {
      setJourneyState((prev) => {
        if (!prev.active || prev.status !== 'active') return prev;
        const left = Math.max(0, Math.floor((prev.deadlineAt - Date.now()) / 1000));
        if (left <= 0) {
          return { ...prev, secondsLeft: 0, status: 'overdue' };
        }
        return { ...prev, secondsLeft: left };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [journeyState.active, journeyState.status]);

  // Dispatch Safe Journey Overdue check once when timer expires
  useEffect(() => {
    if (
      journeyState.active &&
      journeyState.status === 'overdue' &&
      overdueFiredRef.current !== journeyState.journeyId
    ) {
      overdueFiredRef.current = journeyState.journeyId;
      playSoftTone(784, 0.9);
      showToast('Safe Journey check-in time expired — open Safe Journey to confirm or share alert.');
      const chosenContacts = trustedContacts.filter((c) =>
        journeyState.selectedContactIds.includes(c.id)
      );
      void safeFetchJson<DispatchResult>('/api/journey/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          journeyId: journeyState.journeyId,
          origin: journeyState.origin,
          destination: journeyState.destination,
          travelMode: journeyState.travelMode,
          reason: 'overdue',
          shareConsent: journeyState.shareConsent,
          coords: journeyState.shareConsent ? journeyState.coords : null,
          contacts: chosenContacts,
        }),
      }).then(({ ok, data }) => {
        if (ok) setLastJourneyDispatch(data);
      });
    }
  }, [journeyState, trustedContacts, playSoftTone, showToast]);

  // Subscribe to public resources & active announcements
  useEffect(() => {
    const unsubRes = onSnapshot(
      collection(db, 'resources'),
      (snap) => {
        if (!snap.empty) {
          const cloudRes = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<VerifiedResource, 'id'>),
          }));
          setResources(cloudRes);
        } else {
          setResources(DEFAULT_VERIFIED_RESOURCES);
        }
      },
      () => {
        setResources(DEFAULT_VERIFIED_RESOURCES);
      }
    );

    const unsubAnn = onSnapshot(
      query(collection(db, 'announcements'), where('active', '==', true)),
      (snap) => {
        setAnnouncements(
          snap.docs.map((d) => ({
            id: d.id,
            title: String(d.data().title || ''),
            message: String(d.data().message || ''),
          }))
        );
      },
      () => {
        setAnnouncements([]);
      }
    );

    return () => {
      unsubRes();
      unsubAnn();
    };
  }, []);

  // Subscribe to authenticated user's private collections
  useEffect(() => {
    if (!user) {
      setTasks(loadGuestArray<PlannerTask>(GUEST_TASKS_KEY, INITIAL_GUEST_TASKS));
      setGoals(loadGuestArray<PlannerGoal>(GUEST_GOALS_KEY, []));
      setSavedItems(loadGuestArray<SavedItem>(GUEST_SAVED_KEY, []));
      setFocusSessions([]);
      setMoodEntries([]);
      return;
    }

    const uid = user.uid;
    const unsubSaved = onSnapshot(
      query(collection(db, 'users', uid, 'saved_items'), orderBy('createdAt', 'desc')),
      (snap) => {
        setSavedItems(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              category: String(data.category || ''),
              itemType: data.itemType || 'note',
              description: String(data.description || ''),
              createdAt: toIsoDateString(data.createdAt),
              updatedAt: toIsoDateString(data.updatedAt),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/saved_items`)
    );

    const unsubTasks = onSnapshot(
      query(collection(db, 'users', uid, 'planner_tasks'), orderBy('createdAt', 'desc')),
      (snap) => {
        setTasks(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              description: data.description ? String(data.description) : undefined,
              category: String(data.category || 'academics'),
              priority: data.priority || 'Important & Scheduled',
              dueDate: data.dueDate ? String(data.dueDate) : undefined,
              dueTime: data.dueTime ? String(data.dueTime) : undefined,
              recurring: data.recurring || 'none',
              completed: Boolean(data.completed),
              source: data.source ? String(data.source) : undefined,
              createdAt: toIsoDateString(data.createdAt),
              updatedAt: toIsoDateString(data.updatedAt),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/planner_tasks`)
    );

    const unsubGoals = onSnapshot(
      query(collection(db, 'users', uid, 'planner_goals'), orderBy('createdAt', 'desc')),
      (snap) => {
        setGoals(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              category: String(data.category || 'career'),
              targetDate: data.targetDate ? String(data.targetDate) : undefined,
              progress: Number(data.progress || 0),
              createdAt: toIsoDateString(data.createdAt),
              updatedAt: toIsoDateString(data.updatedAt),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/planner_goals`)
    );

    const unsubFocus = onSnapshot(
      query(collection(db, 'users', uid, 'focus_sessions'), orderBy('completedAt', 'desc')),
      (snap) => {
        setFocusSessions(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              mode: String(data.mode || 'pomodoro'),
              durationSeconds: Number(data.durationSeconds || 0),
              label: String(data.label || 'Focus Session'),
              completedAt: toIsoDateString(data.completedAt),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/focus_sessions`)
    );

    const unsubMood = onSnapshot(
      query(collection(db, 'users', uid, 'mood_entries'), orderBy('createdAt', 'desc')),
      (snap) => {
        setMoodEntries(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              mood: String(data.mood || 'Calm'),
              note: String(data.note || ''),
              createdAt: toIsoDateString(data.createdAt),
            };
          })
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/mood_entries`)
    );

    return () => {
      unsubSaved();
      unsubTasks();
      unsubGoals();
      unsubFocus();
      unsubMood();
    };
  }, [user]);

  const handleLogFocusSession = useCallback(
    async (mode: string, durationSeconds: number, label: string) => {
      if (user && isVerified) {
        try {
          await addDoc(collection(db, 'users', user.uid, 'focus_sessions'), {
            uid: user.uid,
            mode,
            durationSeconds,
            label,
            completedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/focus_sessions`);
        }
      } else {
        setFocusSessions((prev) => [
          {
            id: `fs-${Date.now()}`,
            mode,
            durationSeconds,
            label,
            completedAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      showToast(`${label} completed and logged!`);
    },
    [user, isVerified, showToast]
  );

  // Persistent focus timer ticker
  useEffect(() => {
    if (!timer.running) return;
    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.running) return prev;
        if (prev.secondsLeft <= 1) {
          if (prev.soundEnabled && soundEnabled) playSoftTone(528, 0.8);
          void handleLogFocusSession(prev.mode, prev.presetSeconds, prev.label);
          return { ...prev, secondsLeft: 0, running: false };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.running, soundEnabled, playSoftTone, handleLogFocusSession]);

  const commitNavigate = useCallback(
    (page: PageId, moduleCategory?: CategoryKey, popFromHistory = false) => {
      if (page === 'admin-dashboard' && !isAdmin) {
        showToast('Admin access restricted.');
        return;
      }
      const resolvedCategory = moduleCategory || getCategoryForRoute(page, activeModuleCategory);
      setActiveModuleCategory(resolvedCategory);
      setActivePage(page);
      setNavHistory((prev) => {
        if (popFromHistory) {
          return prev.length > 1 ? prev.slice(0, -1) : [page];
        }
        if (prev[prev.length - 1] === page) return prev;
        return [...prev.slice(-14), page];
      });
      try {
        if (window.location.hash !== `#${page}`) {
          window.location.hash = page;
        }
      } catch {
        // ignore
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdmin, activeModuleCategory, showToast]
  );

  const handleNavigate = (page: PageId, moduleCategory?: CategoryKey) => {
    if (page === activePage && !moduleCategory) return;
    if (dirtyPages[activePage] && page !== activePage) {
      setPendingNavTarget({ page, category: moduleCategory });
      return;
    }
    commitNavigate(page, moduleCategory);
  };

  const handleBackNavigation = () => {
    const prevPage = navHistory.length > 1 ? navHistory[navHistory.length - 2] : 'home';
    if (dirtyPages[activePage] && prevPage !== activePage) {
      setPendingNavTarget({ page: prevPage, popFromHistory: true });
      return;
    }
    commitNavigate(prevPage, undefined, true);
  };

  const markPageDirty = useCallback((page: PageId, dirty: boolean) => {
    setDirtyPages((prev) => {
      if (Boolean(prev[page]) === dirty) return prev;
      return { ...prev, [page]: dirty };
    });
  }, []);

  const handleSaveItem = async (
    title: string,
    category: string,
    description: string,
    itemType: SavedItem['itemType'] = 'ai_response'
  ) => {
    const cleanTitle = title.slice(0, 190);
    const cleanCat = category.slice(0, 55);
    const cleanDesc = description.slice(0, 5900);

    if (user && isVerified) {
      try {
        await addDoc(collection(db, 'users', user.uid, 'saved_items'), {
          uid: user.uid,
          title: cleanTitle,
          category: cleanCat,
          itemType,
          description: cleanDesc,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Saved to your personal Vault.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/saved_items`);
      }
    } else {
      const now = new Date().toISOString();
      setSavedItems((prev) => [
        {
          id: `saved-${Date.now()}`,
          title: cleanTitle,
          category: cleanCat,
          itemType,
          description: cleanDesc,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
      showToast(
        user
          ? 'Saved locally (verify your email to enable cloud sync).'
          : 'Saved in local session Vault.'
      );
    }
  };

  const handleUpdateSavedItem = async (id: string, title: string, description: string) => {
    if (user && isVerified) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'saved_items', id), {
          title: title.slice(0, 190),
          description: description.slice(0, 5900),
          updatedAt: serverTimestamp(),
        });
        showToast('Saved item updated.');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/saved_items/${id}`);
      }
    } else {
      setSavedItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, title, description, updatedAt: new Date().toISOString() }
            : item
        )
      );
      showToast('Saved item updated.');
    }
  };

  const handleDeleteSavedItem = async (id: string) => {
    if (user && isVerified) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'saved_items', id));
        showToast('Saved item deleted.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/saved_items/${id}`);
      }
    } else {
      setSavedItems((prev) => prev.filter((item) => item.id !== id));
      showToast('Saved item deleted.');
    }
  };

  const handleAddTask = async (payload: {
    title: string;
    description?: string;
    category: string;
    priority: PlannerTask['priority'];
    dueDate?: string;
    dueTime?: string;
    recurring?: PlannerTask['recurring'];
    source?: string;
  }) => {
    if (user && isVerified) {
      try {
        await addDoc(collection(db, 'users', user.uid, 'planner_tasks'), {
          uid: user.uid,
          title: payload.title.slice(0, 290),
          ...(payload.description ? { description: payload.description.slice(0, 1400) } : {}),
          category: payload.category.slice(0, 38),
          priority: payload.priority,
          ...(payload.dueDate ? { dueDate: payload.dueDate } : {}),
          ...(payload.dueTime ? { dueTime: payload.dueTime } : {}),
          recurring: payload.recurring || 'none',
          completed: false,
          ...(payload.source ? { source: payload.source.slice(0, 110) } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/planner_tasks`);
      }
    } else {
      const now = new Date().toISOString();
      setTasks((prev) => [
        {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: payload.title,
          description: payload.description,
          category: payload.category,
          priority: payload.priority,
          dueDate: payload.dueDate,
          dueTime: payload.dueTime,
          recurring: payload.recurring || 'none',
          completed: false,
          source: payload.source,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
    }
  };

  const handleSendStepsToPlanner = async (
    steps: (
      | string
      | {
          title: string;
          category?: string;
          priority?: PlannerTask['priority'];
          dueDate?: string;
        }
    )[],
    fallbackCategory: CategoryKey,
    source: string
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    for (let i = 0; i < steps.length; i += 1) {
      const raw = steps[i];
      if (typeof raw === 'string') {
        await handleAddTask({
          title: raw,
          category: fallbackCategory,
          priority: i === 0 ? 'Urgent & Important' : 'Important & Scheduled',
          dueDate: today,
          recurring: 'none',
          source,
        });
      } else {
        await handleAddTask({
          title: raw.title,
          category: raw.category || fallbackCategory,
          priority: raw.priority || 'Important & Scheduled',
          dueDate: raw.dueDate || today,
          recurring: 'none',
          source,
        });
      }
    }
    showToast(`Added ${steps.length} tasks to OpenPlanner.`);
    handleNavigate('interactive-planner');
  };

  const handleToggleTask = async (id: string) => {
    const current = tasks.find((tk) => tk.id === id);
    if (!current) return;
    if (user && isVerified) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'planner_tasks', id), {
          completed: !current.completed,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/planner_tasks/${id}`);
      }
    } else {
      setTasks((prev) =>
        prev.map((tk) => (tk.id === id ? { ...tk, completed: !tk.completed } : tk))
      );
    }
  };

  const handleUpdateTask = async (id: string, patch: Partial<PlannerTask>) => {
    if (user && isVerified) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'planner_tasks', id), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/planner_tasks/${id}`);
      }
    } else {
      setTasks((prev) =>
        prev.map((tk) =>
          tk.id === id ? { ...tk, ...patch, updatedAt: new Date().toISOString() } : tk
        )
      );
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (user && isVerified) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'planner_tasks', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/planner_tasks/${id}`);
      }
    } else {
      setTasks((prev) => prev.filter((tk) => tk.id !== id));
    }
  };

  const handleClearCompleted = async () => {
    const completed = tasks.filter((tk) => tk.completed);
    for (const tk of completed) {
      await handleDeleteTask(tk.id);
    }
  };

  const handleAddGoal = async (title: string, category: string, targetDate?: string) => {
    if (user && isVerified) {
      try {
        await addDoc(collection(db, 'users', user.uid, 'planner_goals'), {
          uid: user.uid,
          title: title.slice(0, 190),
          category: category.slice(0, 38),
          ...(targetDate ? { targetDate } : {}),
          progress: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/planner_goals`);
      }
    } else {
      const now = new Date().toISOString();
      setGoals((prev) => [
        {
          id: `goal-${Date.now()}`,
          title,
          category,
          targetDate,
          progress: 0,
          createdAt: now,
          updatedAt: now,
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateGoalProgress = async (id: string, progress: number) => {
    if (user && isVerified) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'planner_goals', id), {
          progress,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/planner_goals/${id}`);
      }
    } else {
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, progress, updatedAt: new Date().toISOString() } : g))
      );
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (user && isVerified) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'planner_goals', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/planner_goals/${id}`);
      }
    } else {
      setGoals((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const handleAddMoodEntry = async (mood: string, note: string) => {
    if (user && isVerified) {
      try {
        await addDoc(collection(db, 'users', user.uid, 'mood_entries'), {
          uid: user.uid,
          mood: mood.slice(0, 38),
          note: note.slice(0, 1900),
          createdAt: serverTimestamp(),
        });
        showToast('Private check-in logged.');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/mood_entries`);
      }
    } else {
      setMoodEntries((prev) => [
        {
          id: `mood-${Date.now()}`,
          mood,
          note,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      showToast('Check-in logged for current session.');
    }
  };

  const handleDeleteMoodEntry = async (id: string) => {
    if (user && isVerified) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'mood_entries', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/mood_entries/${id}`);
      }
    } else {
      setMoodEntries((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleSubmitReport = async (
    reportType: 'ai_response' | 'resource' | 'general',
    targetTitle: string,
    details: string
  ) => {
    if (!user || !isVerified) {
      setAuthOpen(true);
      showToast('Please sign in with a verified account to submit reports to the admin queue.');
      return;
    }
    try {
      await addDoc(collection(db, 'reports'), {
        reporterUid: user.uid,
        reportType,
        targetTitle: targetTitle.slice(0, 190),
        details: details.slice(0, 1900),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Report submitted to the Admin Review Queue. Thank you!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reports');
    }
  };

  const handleOpenInAssistant = (prompt: string) => {
    setPendingAssistantPrompt(prompt);
    handleNavigate('ai-assistant');
  };

  const handleClearLocalData = () => {
    setChatMessages([]);
    if (!user || !isVerified) {
      setTasks([]);
      setGoals([]);
      setSavedItems([]);
      setMoodEntries([]);
      setFocusSessions([]);
    }
    try {
      localStorage.removeItem(GUEST_TASKS_KEY);
      localStorage.removeItem(GUEST_GOALS_KEY);
      localStorage.removeItem(GUEST_SAVED_KEY);
    } catch {
      // ignore
    }
    showToast('Temporary local session data cleared.');
  };

  // Safe Journey lifecycle handlers
  const handleStartSafeJourney = (payload: {
    origin: string;
    destination: string;
    travelMode: SafeJourneyAlertState['travelMode'];
    expectedMinutes: number;
    shareConsent: boolean;
    selectedContactIds: string[];
    coords: SafeJourneyAlertState['coords'];
  }) => {
    const mins = Math.max(5, Math.min(360, payload.expectedMinutes));
    const totalSecs = mins * 60;
    setLastJourneyDispatch(null);
    setJourneyState({
      active: true,
      journeyId: `sj-${Date.now()}`,
      origin: payload.origin,
      destination: payload.destination,
      travelMode: payload.travelMode,
      expectedMinutes: mins,
      startedAt: new Date().toISOString(),
      deadlineAt: Date.now() + totalSecs * 1000,
      secondsLeft: totalSecs,
      status: 'active',
      shareConsent: payload.shareConsent,
      selectedContactIds: payload.selectedContactIds,
      coords: payload.coords,
    });
    showToast(`Safe Journey timer started for ${mins} minutes.`);
  };

  const handleReachedSafely = () => {
    playSoftTone(528, 0.6);
    setJourneyState(DEFAULT_JOURNEY_STATE);
    setLastJourneyDispatch(null);
    showToast('Glad you reached safely! Safety timer stopped.');
  };

  const handleCancelSafeJourney = () => {
    setJourneyState(DEFAULT_JOURNEY_STATE);
    setLastJourneyDispatch(null);
    showToast('Safe Journey timer cancelled.');
  };

  const handleTriggerSos = () => {
    playSoftTone(880, 0.9);
    setJourneyState((prev) => ({
      ...prev,
      active: true,
      status: 'sos',
    }));
  };

  const getCurrentPageLabel = (): string => {
    const unified = UNIFIED_NAV_ITEMS.find((u) => u.id === activePage);
    if (unified) return ext.unifiedNav[unified.navKey];
    switch (activePage) {
      case 'interactive-planner':
        return ext.unifiedNav.openPlanner;
      case 'student-hub':
        return ext.unifiedNav.studentHub;
      case 'modules-and-student-hub':
        return 'Support Modules';
      case 'verified-resources':
        return ext.unifiedNav.verifiedDirectory;
      case 'saved-items':
        return ext.unifiedNav.savedVault;
      case 'demo-scenarios':
        return ext.unifiedNav.demoExperience;
      case 'admin-and-trust':
        return ext.unifiedNav.trustManifesto;
      case 'admin-dashboard':
        return ext.unifiedNav.adminConsole;
      default:
        return ext.unifiedNav.home;
    }
  };

  const isModularCategoryRoute =
    activePage === 'modules-and-student-hub' ||
    activePage === 'academic-assistance' ||
    activePage === 'career-guidance' ||
    activePage === 'womens-safety' ||
    activePage === 'mood-wellbeing';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activePage={activePage}
        onNavigate={(p) => handleNavigate(p)}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenSessionDrawer={() => setSessionDrawerOpen(true)}
        savedCount={savedItems.length}
        activeJourneyCountdown={
          journeyState.active ? formatCountdownMmSs(journeyState.secondsLeft) : null
        }
        activeJourneyOverdue={
          journeyState.active &&
          (journeyState.status === 'overdue' || journeyState.status === 'sos')
        }
      />

      <main className="w-full pt-20 bg-surface flex-1">
        {/* Global Overdue / SOS Journey Alert Banner across all routes */}
        {journeyState.active &&
          (journeyState.status === 'overdue' || journeyState.status === 'sos') && (
            <div className="bg-error text-on-error px-gutter py-2.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-label-md text-label-md font-bold">
                <span className="material-symbols-outlined text-[20px]">notification_important</span>
                <span>
                  {journeyState.status === 'sos'
                    ? ext.safeJourney.sosBanner
                    : ext.safeJourney.overdueBanner}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleNavigate('safe-journey')}
                  className="px-3 py-1 rounded-lg bg-white text-error font-label-sm text-label-sm font-bold"
                >
                  Open Safe Journey
                </button>
                <button
                  type="button"
                  onClick={handleReachedSafely}
                  className="px-3 py-1 rounded-lg bg-secondary text-on-secondary font-label-sm text-label-sm font-bold"
                >
                  {ext.safeJourney.reachedSafely}
                </button>
              </div>
            </div>
          )}

        {/* Email Verification Notice */}
        {user && !isVerified && (
          <div className="bg-secondary-fixed text-on-secondary-fixed px-gutter py-2.5 flex flex-wrap items-center justify-center gap-3 font-body-sm text-body-sm">
            <span>
              Please verify your email address (<strong>{user.email}</strong>) to activate cloud
              sync and report submission.
            </span>
            <button
              type="button"
              onClick={async () => {
                await resendVerificationEmail();
                showToast('Verification email resent!');
              }}
              className="px-3 py-1 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-semibold"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={async () => {
                const verified = await refreshUserVerification();
                showToast(
                  verified ? 'Email verified! Cloud sync active.' : 'Still awaiting verification.'
                );
              }}
              className="px-3 py-1 rounded-lg bg-surface-lowest text-primary font-label-sm text-label-sm font-semibold"
            >
              I Verified — Refresh
            </button>
          </div>
        )}

        {/* Sticky Breadcrumbs, Back to Previous Page & Home Bar */}
        {activePage !== 'home' && (
          <div className="bg-surface-container-low/90 border-b border-outline-variant/25 px-gutter py-2 flex flex-wrap items-center justify-between gap-2 no-print">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleBackNavigation}
                className="px-3 py-1 rounded-lg bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary font-label-sm text-label-sm font-semibold flex items-center gap-1 border border-outline-variant/30 transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">arrow_back</span>
                <span>{ext.breadcrumbs.back}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className="px-3 py-1 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:text-primary font-label-sm text-label-sm font-semibold flex items-center gap-1 border border-outline-variant/30"
              >
                <span className="material-symbols-outlined text-[15px]">home</span>
                <span>{ext.breadcrumbs.home}</span>
              </button>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-label-sm text-label-sm text-on-surface-variant">
                <span>/</span>
                <span className="font-bold text-primary">{getCurrentPageLabel()}</span>
              </nav>
            </div>

            {journeyState.active && (
              <button
                type="button"
                onClick={() => handleNavigate('safe-journey')}
                className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-bold flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[15px]">navigation</span>
                <span>
                  {ext.breadcrumbs.activeJourneyBadge}:{' '}
                  {formatCountdownMmSs(journeyState.secondsLeft)}
                </span>
              </button>
            )}
          </div>
        )}

        {activePage === 'home' && (
          <HomeView
            language={language}
            announcements={announcements}
            onNavigate={handleNavigate}
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onSaveBlueprint={(title, cat, content) =>
              void handleSaveItem(title, cat, content, 'ai_response')
            }
            onOpenInAssistant={handleOpenInAssistant}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {activePage === 'ai-assistant' && (
          <AiAssistantView
            language={language}
            messages={chatMessages}
            onMessagesChange={setChatMessages}
            pendingPrompt={pendingAssistantPrompt}
            onConsumePendingPrompt={() => setPendingAssistantPrompt(null)}
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onSaveResponse={(title, cat, content) =>
              void handleSaveItem(title, cat, content, 'ai_response')
            }
            onSubmitReport={handleSubmitReport}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'safe-journey' && (
          <SafeJourneyView
            language={language}
            journeyState={journeyState}
            contacts={trustedContacts}
            onSaveContacts={setTrustedContacts}
            onStartJourney={handleStartSafeJourney}
            onUpdateCoords={(coords) =>
              setJourneyState((prev) => ({ ...prev, coords }))
            }
            onReachedSafely={handleReachedSafely}
            onCancelJourney={handleCancelSafeJourney}
            onTriggerSos={handleTriggerSos}
            onDirtyChange={(dirty) => markPageDirty('safe-journey', dirty)}
            onNavigate={handleNavigate}
            lastDispatch={lastJourneyDispatch}
            onDispatchRecorded={setLastJourneyDispatch}
          />
        )}

        {activePage === 'womens-health' && (
          <WomensHealthView
            language={language}
            moodEntries={moodEntries}
            onAddMoodEntry={(mood, note) => void handleAddMoodEntry(mood, note)}
            onSaveItem={(title, cat, desc, itemType) =>
              void handleSaveItem(title, cat, desc, itemType)
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'akka-didi' && (
          <AskAkkaDidiView
            language={language}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'beauty-studio' && (
          <BeautyStudioView
            language={language}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'independence-journey' && (
          <IndependenceJourneyView
            language={language}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onDirtyChange={(dirty) => markPageDirty('independence-journey', dirty)}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'money-survival' && (
          <MoneySurvivalView
            language={language}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onDirtyChange={(dirty) => markPageDirty('money-survival', dirty)}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'role-model-matcher' && (
          <RoleModelMatcherView
            language={language}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'herreport-ai' && (
          <HerReportView
            language={language}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'note')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onDirtyChange={(dirty) => markPageDirty('herreport-ai', dirty)}
            onNavigate={handleNavigate}
            onQuickExit={() => {
              setDirtyPages((prev) => ({ ...prev, 'herreport-ai': false }));
              setChatMessages([]);
              commitNavigate('home');
              showToast('Exited HERReport safely.');
            }}
          />
        )}

        {activePage === 'voice-assistant' && (
          <VoiceAssistantView
            language={language}
            onLanguageChange={handleLanguageChange}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'settings-language' && (
          <SettingsLanguageView
            language={language}
            onLanguageChange={handleLanguageChange}
            onClearLocalData={handleClearLocalData}
            onClearSafeJourneyLocal={() => {
              setTrustedContacts([]);
              setJourneyState(DEFAULT_JOURNEY_STATE);
              setLastJourneyDispatch(null);
              try {
                localStorage.removeItem(TRUSTED_CONTACTS_KEY);
                localStorage.removeItem(ACTIVE_JOURNEY_KEY);
              } catch {
                // ignore
              }
            }}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {activePage === 'interactive-planner' && (
          <InteractivePlannerView
            language={language}
            tasks={tasks}
            goals={goals}
            focusSessions={focusSessions}
            timer={timer}
            onSelectTimerPreset={(mode, seconds, label) =>
              setTimer((prev) => ({
                ...prev,
                mode,
                presetSeconds: seconds,
                secondsLeft: seconds,
                label,
                running: false,
              }))
            }
            onToggleTimer={() => setTimer((prev) => ({ ...prev, running: !prev.running }))}
            onResetTimer={() =>
              setTimer((prev) => ({
                ...prev,
                secondsLeft: prev.presetSeconds,
                running: false,
              }))
            }
            onToggleTimerSound={() =>
              setTimer((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onToggleTask={(id) => void handleToggleTask(id)}
            onAddTask={(payload) => void handleAddTask(payload)}
            onUpdateTask={(id, patch) => void handleUpdateTask(id, patch)}
            onDeleteTask={(id) => void handleDeleteTask(id)}
            onClearCompleted={() => void handleClearCompleted()}
            onAddGoal={(title, cat, date) => void handleAddGoal(title, cat, date)}
            onUpdateGoalProgress={(id, prog) => void handleUpdateGoalProgress(id, prog)}
            onDeleteGoal={(id) => void handleDeleteGoal(id)}
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onSaveResponse={(title, cat, content) =>
              void handleSaveItem(title, cat, content, 'study_plan')
            }
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'student-hub' && (
          <StudentHubView
            language={language}
            tasks={tasks}
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onSaveResponse={(title, cat, content) =>
              void handleSaveItem(title, cat, content, 'study_plan')
            }
            onNavigate={handleNavigate}
          />
        )}

        {isModularCategoryRoute && (
          <ModulesHubView
            language={language}
            initialCategory={activeModuleCategory}
            moodEntries={moodEntries}
            onAddMoodEntry={(mood, note) => void handleAddMoodEntry(mood, note)}
            onDeleteMoodEntry={(id) => void handleDeleteMoodEntry(id)}
            onLogFocusSession={(mode, secs, label) => void handleLogFocusSession(mode, secs, label)}
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onSaveItem={(title, cat, desc, itemType) =>
              void handleSaveItem(title, cat, desc, itemType)
            }
            onOpenInAssistant={handleOpenInAssistant}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'verified-resources' && (
          <VerifiedResourcesView
            language={language}
            resources={resources}
            onSaveResource={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'resource')
            }
            onSubmitReport={handleSubmitReport}
          />
        )}

        {activePage === 'saved-items' && (
          <SavedItemsView
            language={language}
            items={savedItems}
            isSignedIn={Boolean(user && isVerified)}
            onUpdateItem={(id, title, desc) => void handleUpdateSavedItem(id, title, desc)}
            onDeleteItem={(id) => void handleDeleteSavedItem(id)}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {activePage === 'demo-scenarios' && (
          <DemoScenariosView
            language={language}
            onOpenInAssistant={handleOpenInAssistant}
            onSendStepsToPlanner={handleSendStepsToPlanner}
            onSaveResponse={(title, cat, desc) =>
              void handleSaveItem(title, cat, desc, 'ai_response')
            }
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'admin-and-trust' && (
          <AdminTrustView
            language={language}
            tasks={tasks}
            savedItems={savedItems}
            chatCount={chatMessages.length}
            moodCount={moodEntries.length}
            onClearLocalData={handleClearLocalData}
            onClearChatSession={() => {
              setChatMessages([]);
              showToast('Temporary chat messages cleared.');
            }}
            onSubmitReport={handleSubmitReport}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthOpen(true)}
          />
        )}

        {activePage === 'admin-dashboard' && <AdminDashboardView onShowToast={showToast} />}
      </main>

      <Footer language={language} onNavigate={(p) => handleNavigate(p)} />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        language={language}
        resources={resources}
        onNavigate={(p, cat) => handleNavigate(p, cat)}
        onLoadScenarioInAssistant={handleOpenInAssistant}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        language={language}
        onContinueAsGuest={() => showToast('Continuing in temporary Guest mode.')}
      />

      <SessionPrivacyDrawer
        open={sessionDrawerOpen}
        onClose={() => setSessionDrawerOpen(false)}
        language={language}
        onLanguageChange={handleLanguageChange}
        tasks={tasks}
        savedCount={savedItems.length}
        onClearLocalData={handleClearLocalData}
        onNavigate={(p) => handleNavigate(p)}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {/* Custom In-App Unsaved Changes Confirmation Modal */}
      {pendingNavTarget && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPendingNavTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest p-6 shadow-2xl border border-outline-variant/40 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined">warning</span>
              </div>
              <h3 className="font-headline-sm text-title-md font-bold text-primary">
                {ext.breadcrumbs.unsavedTitle}
              </h3>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              {ext.breadcrumbs.unsavedBody}
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingNavTarget(null)}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-label-md text-label-md font-semibold"
              >
                {ext.breadcrumbs.stayAndSave}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pendingNavTarget;
                  setDirtyPages((prev) => ({ ...prev, [activePage]: false }));
                  setPendingNavTarget(null);
                  commitNavigate(target.page, target.category, target.popFromHistory);
                }}
                className="px-4 py-2 rounded-xl bg-surface-container text-error font-label-md text-label-md font-semibold"
              >
                {ext.breadcrumbs.leaveAnyway}
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-primary text-on-primary shadow-xl font-label-md text-label-md font-semibold flex items-center gap-2 no-print"
        >
          <span className="material-symbols-outlined text-[18px] text-secondary-container">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
