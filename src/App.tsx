import { useCallback, useEffect, useState } from 'react';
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
import {
  CategoryKey,
  DEFAULT_VERIFIED_RESOURCES,
  FocusSession,
  INITIAL_GUEST_TASKS,
  PageId,
  PlannerGoal,
  PlannerTask,
  SavedItem,
  VerifiedResource,
} from './data/sahaayiData';
import { db, handleFirestoreError, OperationType } from './firebase';
import { LANGUAGE_OPTIONS, Language } from './i18n/translations';
import { safeJsonParse } from './utils/safeJson';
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

const LANG_STORAGE_KEY = 'ai_sahaayi_language';
const GUEST_TASKS_KEY = 'ai_sahaayi_guest_tasks_v2';
const GUEST_GOALS_KEY = 'ai_sahaayi_guest_goals_v2';
const GUEST_SAVED_KEY = 'ai_sahaayi_guest_saved_v2';

function playCompletionChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 528;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
    setTimeout(() => void ctx.close(), 1100);
  } catch {
    // ignore WebAudio restrictions
  }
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

  const [activePage, setActivePage] = useState<PageId>('home');
  const [activeModuleCategory, setActiveModuleCategory] = useState<CategoryKey>('academics');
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

  // User data states (Firestore-synced when signed-in & verified; local guest otherwise)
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

  // Persistent Focus Timer State (keeps running even across page switches)
  const [timer, setTimer] = useState<PersistentTimerState>({
    mode: 'pomodoro',
    label: 'Pomodoro 25m',
    presetSeconds: 25 * 60,
    secondsLeft: 25 * 60,
    running: false,
    soundEnabled: true,
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  }, []);

  // Sync profile preferredLanguage if available
  useEffect(() => {
    if (profile?.preferredLanguage && LANGUAGE_OPTIONS.some((o) => o.code === profile.preferredLanguage)) {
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

  // Persist guest arrays cleanly ONLY when not signed into cloud sync
  useEffect(() => {
    if (user && isVerified) return;
    try {
      localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(tasks));
      localStorage.setItem(GUEST_GOALS_KEY, JSON.stringify(goals));
      localStorage.setItem(GUEST_SAVED_KEY, JSON.stringify(savedItems));
    } catch {
      // ignore quota
    }
  }, [tasks, goals, savedItems, user, isVerified]);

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
          if (prev.soundEnabled) playCompletionChime();
          void handleLogFocusSession(prev.mode, prev.presetSeconds, prev.label);
          return { ...prev, secondsLeft: 0, running: false };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.running, handleLogFocusSession]);

  const handleNavigate = (page: PageId, moduleCategory?: CategoryKey) => {
    if (page === 'admin-dashboard' && !isAdmin) {
      showToast('Admin access restricted.');
      return;
    }
    if (moduleCategory) setActiveModuleCategory(moduleCategory);
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenSessionDrawer={() => setSessionDrawerOpen(true)}
        savedCount={savedItems.length}
      />

      <main className="w-full pt-20 bg-surface flex-1">
        {/* Email Verification Notice (for Email/Password registered users before verifying inbox) */}
        {user && !isVerified && (
          <div className="bg-secondary-fixed text-on-secondary-fixed px-gutter py-2.5 flex flex-wrap items-center justify-center gap-3 font-body-sm text-body-sm">
            <span>
              Please verify your email address (<strong>{user.email}</strong>) to activate
              cloud sync and report submission.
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

        {activePage === 'modules-and-student-hub' && (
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

      <Footer language={language} onNavigate={handleNavigate} />

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        language={language}
        resources={resources}
        onNavigate={handleNavigate}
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
        onNavigate={handleNavigate}
        onOpenAuth={() => setAuthOpen(true)}
      />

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
