import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { Language } from '../i18n/translations';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'user' | 'admin';
  preferredLanguage: Language;
  provider?: string;
  saveReminderAccepted?: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  isVerified: boolean;
  emailProviderMissingNote: string | null;
  clearEmailProviderNote: () => void;
  signInWithGoogle: (preferredLanguage?: Language) => Promise<void>;
  registerWithEmail: (
    name: string,
    email: string,
    password: string,
    preferredLanguage?: Language
  ) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUserVerification: () => Promise<boolean>;
  updatePreferredLanguage: (lang: Language) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const ADMIN_BOOTSTRAP_EMAIL = 'sharon.aparaajita1@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [emailProviderMissingNote, setEmailProviderMissingNote] = useState<string | null>(null);
  const [, setVerificationTick] = useState(0);

  const ensureUserProfile = async (firebaseUser: User, preferredLanguage: Language = 'en') => {
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const isBootstrapAdmin =
          firebaseUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL && firebaseUser.emailVerified;
        await setDoc(userRef, {
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
          email: firebaseUser.email || 'user@example.com',
          role: isBootstrapAdmin ? 'admin' : 'user',
          preferredLanguage,
          provider: firebaseUser.providerData?.[0]?.providerId || 'password',
          saveReminderAccepted: true,
          createdAt: serverTimestamp(),
          lastActiveAt: serverTimestamp(),
        });
      } else {
        await updateDoc(userRef, {
          lastActiveAt: serverTimestamp(),
        });
      }
    } catch (err) {
      // Allow UI to continue even if email isn't verified yet
      console.warn('Profile sync note:', err);
    }
  };

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubAdmin: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (nextUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }
      if (unsubAdmin) {
        unsubAdmin();
        unsubAdmin = null;
      }

      setUser(nextUser);

      if (!nextUser) {
        setProfile(null);
        setIsAdminDoc(false);
        setAuthReady(true);
        return;
      }

      await ensureUserProfile(nextUser);

      const userPath = `users/${nextUser.uid}`;
      unsubProfile = onSnapshot(
        doc(db, 'users', nextUser.uid),
        (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          }
          setAuthReady(true);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, userPath);
        }
      );

      unsubAdmin = onSnapshot(
        doc(db, 'admins', nextUser.uid),
        (snap) => {
          setIsAdminDoc(snap.exists());
        },
        () => {
          setIsAdminDoc(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
      if (unsubAdmin) unsubAdmin();
    };
  }, []);

  const mapAuthError = (err: unknown): never => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/unauthorized-domain') {
      const currentHost =
        typeof window !== 'undefined' && window.location?.hostname
          ? window.location.hostname
          : 'this domain';
      throw new Error(
        `Google Sign-In is blocked because "${currentHost}" is not in Firebase Authorized Domains. Please refresh after Firebase setup sync or add "${currentHost}" in Firebase Console -> Authentication -> Settings -> Authorized domains.`
      );
    }
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.'
      );
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Sign-in was cancelled before completion. Please try again.');
    }
    if (code === 'auth/network-request-failed') {
      throw new Error('Network error while contacting Firebase Authentication. Please check your connection and try again.');
    }
    if (code === 'auth/too-many-requests') {
      throw new Error('Too many sign-in attempts. Please wait a moment and try again.');
    }
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
      const msg =
        'Email/Password sign-in is not yet enabled in Firebase Console. Open Firebase Console -> Authentication -> Sign-in method -> enable "Email/Password", or use "Continue with Google" right now.';
      setEmailProviderMissingNote(msg);
      throw new Error(msg);
    }
    if (code === 'auth/email-already-in-use') {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      throw new Error('Invalid email or password. Please check your credentials or use Forgot Password.');
    }
    if (code === 'auth/weak-password') {
      throw new Error('Password must be at least 6 characters long.');
    }
    throw err instanceof Error ? err : new Error(String(err));
  };

  const signInWithGoogle = async (preferredLanguage: Language = 'en') => {
    setEmailProviderMissingNote(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(cred.user, preferredLanguage);
    } catch (err) {
      mapAuthError(err);
    }
  };

  const registerWithEmail = async (
    name: string,
    email: string,
    password: string,
    preferredLanguage: Language = 'en'
  ) => {
    setEmailProviderMissingNote(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      await sendEmailVerification(cred.user);
      await ensureUserProfile(cred.user, preferredLanguage);
    } catch (err) {
      mapAuthError(err);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    setEmailProviderMissingNote(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserProfile(cred.user);
    } catch (err) {
      mapAuthError(err);
    }
  };

  const sendPasswordReset = async (email: string) => {
    setEmailProviderMissingNote(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      mapAuthError(err);
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  };

  const refreshUserVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setUser(refreshed);
    setVerificationTick((n) => n + 1);
    return Boolean(refreshed?.emailVerified);
  };

  const updatePreferredLanguage = async (lang: Language) => {
    if (!auth.currentUser) return;
    const userPath = `users/${auth.currentUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        preferredLanguage: lang,
        lastActiveAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const isVerified = Boolean(user?.emailVerified);
  const isAdmin = Boolean(
    user &&
      isVerified &&
      (user.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL || isAdminDoc || profile?.role === 'admin')
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        isVerified,
        emailProviderMissingNote,
        clearEmailProviderNote: () => setEmailProviderMissingNote(null),
        signInWithGoogle,
        registerWithEmail,
        signInWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshUserVerification,
        updatePreferredLanguage,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
