import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getExtText } from '../i18n/moduleTranslations';
import { Language, TRANSLATIONS } from '../i18n/translations';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  onContinueAsGuest: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  language,
  onContinueAsGuest,
}) => {
  const {
    signInWithGoogle,
    registerWithEmail,
    signInWithEmail,
    sendPasswordReset,
    emailProviderMissingNote,
  } = useAuth();

  const t = TRANSLATIONS[language].auth;
  const tx = getExtText(language).authExtra;
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogle = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await signInWithGoogle(language);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode !== 'reset' && password.length < 6) {
      setErrorMsg(tx.passwordMinLength);
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg(tx.passwordMismatch);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerWithEmail(name, email, password, language);
        setInfoMsg(tx.accountCreatedInfo);
      } else if (mode === 'login') {
        await signInWithEmail(email, password);
        onClose();
      } else {
        await sendPasswordReset(email);
        setInfoMsg(tx.recoverySentInfo);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest rounded-2xl shadow-2xl overflow-hidden border border-outline-variant/40"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-primary via-tertiary to-primary text-on-primary p-5 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-headline-sm text-headline-sm font-bold text-surface-lowest">
              {t.welcomeTitle}
            </h2>
            <p className="font-body-sm text-body-sm text-tertiary-fixed mt-1">
              {t.welcomeSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-surface-lowest/15 hover:bg-surface-lowest/25 flex items-center justify-center shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* One-Click Google / Gmail Login */}
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogle()}
            className="w-full py-2.5 px-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/60 text-on-surface font-label-lg text-label-lg font-semibold transition-colors flex items-center justify-center gap-2.5"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>{t.continueGoogle}</span>
          </button>

          <div className="flex items-center gap-3 text-on-surface-variant font-label-sm text-label-sm">
            <div className="h-px flex-1 bg-outline-variant/40" />
            <span>{tx.orEmail}</span>
            <div className="h-px flex-1 bg-outline-variant/40" />
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-surface-container-low p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-1.5 rounded-lg font-label-sm text-label-sm font-semibold ${
                mode === 'login' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
              }`}
            >
              {tx.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-1.5 rounded-lg font-label-sm text-label-sm font-semibold ${
                mode === 'register' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
              }`}
            >
              {tx.registerTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-1.5 rounded-lg font-label-sm text-label-sm font-semibold ${
                mode === 'reset' ? 'bg-surface-container-lowest text-primary shadow-sm' : 'text-on-surface-variant'
              }`}
            >
              {tx.recoveryTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.namePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-2 focus:outline-primary"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-2 focus:outline-primary"
            />
            {mode !== 'reset' && (
              <div className="space-y-2">
                <div className="relative flex items-center">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-2 focus:outline-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? tx.hidePassword : tx.showPassword}
                    title={showPassword ? tx.hidePassword : tx.showPassword}
                    className="absolute right-2.5 w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>

                {mode === 'register' && (
                  <div className="relative flex items-center">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={tx.confirmPasswordPlaceholder}
                      className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-2 focus:outline-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? tx.hidePassword : tx.showPassword}
                      title={showConfirmPassword ? tx.hidePassword : tx.showPassword}
                      className="absolute right-2.5 w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                    >
                      <span className="material-symbols-outlined text-[19px]">
                        {showConfirmPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                )}

                {password.length > 0 && password.length < 6 && (
                  <p className="font-label-sm text-label-sm text-error">{tx.passwordHint}</p>
                )}
              </div>
            )}

            {(errorMsg || emailProviderMissingNote) && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm">
                {errorMsg || emailProviderMissingNote}
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-xl bg-primary-fixed text-on-primary-fixed font-body-sm text-body-sm">
                {infoMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold transition-colors disabled:opacity-60"
            >
              {loading
                ? tx.processing
                : mode === 'register'
                  ? t.registerEmail
                  : mode === 'login'
                    ? t.signInEmail
                    : tx.sendRecovery}
            </button>
          </form>

          <div className="pt-2 border-t border-outline-variant/30 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onContinueAsGuest();
                onClose();
              }}
              className="font-label-md text-label-md text-secondary font-semibold hover:text-primary"
            >
              {t.continueGuest} →
            </button>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {tx.chatsTemporaryHint}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

