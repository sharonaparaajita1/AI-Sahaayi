import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Language } from '../i18n/translations';

export type PermissionKind = 'microphone' | 'geolocation' | 'camera';
export type PermissionStateValue = 'granted' | 'denied' | 'prompt' | 'unsupported' | 'unknown';

interface PreferencesContextValue {
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  voiceOutputEnabled: boolean;
  setVoiceOutputEnabled: (val: boolean) => void;
  speechRate: number;
  setSpeechRate: (rate: number) => void;
  micConsentExplained: boolean;
  locationConsentExplained: boolean;
  cameraConsentExplained: boolean;
  acknowledgeConsent: (kind: PermissionKind) => void;
  permissionStates: Record<PermissionKind, PermissionStateValue>;
  refreshPermissionStates: () => Promise<void>;
  requestMicrophoneAccess: () => Promise<{ ok: boolean; error?: string }>;
  requestGeolocationOnce: () => Promise<{
    ok: boolean;
    lat?: number;
    lng?: number;
    accuracy?: number;
    error?: string;
  }>;
  requestCameraCheck: () => Promise<{ ok: boolean; error?: string }>;
  speakText: (text: string, lang?: string, onEnd?: () => void) => boolean;
  stopSpeaking: () => void;
  isSpeaking: boolean;
  playSoftTone: (freq?: number, durationSec?: number) => void;
}

const PREFS_KEY = 'ai_sahaayi_preferences_v1';

const LANG_TO_BCP47: Record<string, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  kn: 'kn-IN',
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

interface StoredPrefs {
  soundEnabled: boolean;
  voiceOutputEnabled: boolean;
  speechRate: number;
  micConsentExplained: boolean;
  locationConsentExplained: boolean;
  cameraConsentExplained: boolean;
}

function loadPrefs(): StoredPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
      return {
        soundEnabled: parsed.soundEnabled ?? true,
        voiceOutputEnabled: parsed.voiceOutputEnabled ?? true,
        speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : 1.0,
        micConsentExplained: Boolean(parsed.micConsentExplained),
        locationConsentExplained: Boolean(parsed.locationConsentExplained),
        cameraConsentExplained: Boolean(parsed.cameraConsentExplained),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    soundEnabled: true,
    voiceOutputEnabled: true,
    speechRate: 1.0,
    micConsentExplained: false,
    locationConsentExplained: false,
    cameraConsentExplained: false,
  };
}

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadPrefs();
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(initial.soundEnabled);
  const [voiceOutputEnabled, setVoiceOutputEnabledState] = useState<boolean>(
    initial.voiceOutputEnabled
  );
  const [speechRate, setSpeechRateState] = useState<number>(initial.speechRate);
  const [micConsentExplained, setMicConsentExplained] = useState<boolean>(
    initial.micConsentExplained
  );
  const [locationConsentExplained, setLocationConsentExplained] = useState<boolean>(
    initial.locationConsentExplained
  );
  const [cameraConsentExplained, setCameraConsentExplained] = useState<boolean>(
    initial.cameraConsentExplained
  );
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [permissionStates, setPermissionStates] = useState<
    Record<PermissionKind, PermissionStateValue>
  >({
    microphone: 'unknown',
    geolocation: 'unknown',
    camera: 'unknown',
  });

  const activeSpeechEndRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => {
    try {
      const payload: StoredPrefs = {
        soundEnabled,
        voiceOutputEnabled,
        speechRate,
        micConsentExplained,
        locationConsentExplained,
        cameraConsentExplained,
      };
      localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch {
      // ignore
    }
  }, [
    soundEnabled,
    voiceOutputEnabled,
    speechRate,
    micConsentExplained,
    locationConsentExplained,
    cameraConsentExplained,
  ]);

  const refreshPermissionStates = useCallback(async () => {
    if (typeof navigator === 'undefined') return;
    const next: Record<PermissionKind, PermissionStateValue> = {
      microphone: 'MediaDevices' in window || navigator.mediaDevices ? 'prompt' : 'unsupported',
      geolocation: 'geolocation' in navigator ? 'prompt' : 'unsupported',
      camera: navigator.mediaDevices ? 'prompt' : 'unsupported',
    };

    if (navigator.permissions?.query) {
      for (const name of ['microphone', 'geolocation', 'camera'] as PermissionKind[]) {
        try {
          const status = await navigator.permissions.query({
            name: name as PermissionName,
          });
          next[name] = status.state as PermissionStateValue;
        } catch {
          // Some browsers (Safari/Firefox) reject 'microphone'/'camera' in permissions.query
        }
      }
    }
    setPermissionStates(next);
  }, []);

  useEffect(() => {
    void refreshPermissionStates();
  }, [refreshPermissionStates]);

  const acknowledgeConsent = useCallback((kind: PermissionKind) => {
    if (kind === 'microphone') setMicConsentExplained(true);
    if (kind === 'geolocation') setLocationConsentExplained(true);
    if (kind === 'camera') setCameraConsentExplained(true);
  }, []);

  const requestMicrophoneAccess = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    setMicConsentExplained(true);
    if (!navigator.mediaDevices?.getUserMedia) {
      return { ok: false, error: 'Microphone access is not supported in this browser.' };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      await refreshPermissionStates();
      return { ok: true };
    } catch (err) {
      await refreshPermissionStates();
      const name = (err as { name?: string })?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        return {
          ok: false,
          error:
            'Microphone permission was denied. Enable microphone access in your browser address bar site settings and retry.',
        };
      }
      return {
        ok: false,
        error: 'No working microphone was found or browser denied audio capture.',
      };
    }
  }, [refreshPermissionStates]);

  const requestGeolocationOnce = useCallback(async (): Promise<{
    ok: boolean;
    lat?: number;
    lng?: number;
    accuracy?: number;
    error?: string;
  }> => {
    setLocationConsentExplained(true);
    if (!navigator.geolocation) {
      return { ok: false, error: 'Geolocation is not supported in this browser.' };
    }
    return await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void refreshPermissionStates();
          resolve({
            ok: true,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
          });
        },
        (err) => {
          void refreshPermissionStates();
          if (err.code === err.PERMISSION_DENIED) {
            resolve({
              ok: false,
              error:
                'Location permission was denied. Please allow location access in browser settings or enter your starting area manually.',
            });
          } else if (err.code === err.TIMEOUT) {
            resolve({
              ok: false,
              error: 'Location lookup timed out. You can still type your location manually.',
            });
          } else {
            resolve({
              ok: false,
              error: 'Unable to detect GPS coordinates right now. Please type your location manually.',
            });
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
      );
    });
  }, [refreshPermissionStates]);

  const requestCameraCheck = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setCameraConsentExplained(true);
    if (!navigator.mediaDevices?.getUserMedia) {
      return { ok: false, error: 'Camera access is unavailable; you can still upload a file directly.' };
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((t) => t.stop());
      await refreshPermissionStates();
      return { ok: true };
    } catch {
      await refreshPermissionStates();
      return {
        ok: false,
        error: 'Camera permission was declined. You can still upload an existing photo from your device.',
      };
    }
  }, [refreshPermissionStates]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    activeSpeechEndRef.current?.();
    activeSpeechEndRef.current = undefined;
  }, []);

  const speakText = useCallback(
    (text: string, lang: string = 'en', onEnd?: () => void): boolean => {
      if (!soundEnabled || !voiceOutputEnabled) {
        return false;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return false;
      }
      const cleaned = text.replace(/[*#_`]/g, '').trim();
      if (!cleaned) return false;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = LANG_TO_BCP47[lang] || lang || 'en-IN';
      utter.rate = Math.max(0.75, Math.min(1.4, speechRate));
      activeSpeechEndRef.current = onEnd;
      utter.onend = () => {
        setIsSpeaking(false);
        activeSpeechEndRef.current?.();
        activeSpeechEndRef.current = undefined;
      };
      utter.onerror = () => {
        setIsSpeaking(false);
        activeSpeechEndRef.current?.();
        activeSpeechEndRef.current = undefined;
      };
      setIsSpeaking(true);
      window.speechSynthesis.speak(utter);
      return true;
    },
    [soundEnabled, voiceOutputEnabled, speechRate]
  );

  const playSoftTone = useCallback(
    (freq = 528, durationSec = 0.7) => {
      if (!soundEnabled) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + durationSec + 0.05);
        window.setTimeout(() => void ctx.close(), (durationSec + 0.2) * 1000);
      } catch {
        // ignore audio autoplay limits
      }
    },
    [soundEnabled]
  );

  const setSoundEnabled = (val: boolean) => {
    setSoundEnabledState(val);
    if (!val) stopSpeaking();
  };

  const setVoiceOutputEnabled = (val: boolean) => {
    setVoiceOutputEnabledState(val);
    if (!val) stopSpeaking();
  };

  return (
    <PreferencesContext.Provider
      value={{
        soundEnabled,
        setSoundEnabled,
        voiceOutputEnabled,
        setVoiceOutputEnabled,
        speechRate,
        setSpeechRate: setSpeechRateState,
        micConsentExplained,
        locationConsentExplained,
        cameraConsentExplained,
        acknowledgeConsent,
        permissionStates,
        refreshPermissionStates,
        requestMicrophoneAccess,
        requestGeolocationOnce,
        requestCameraCheck,
        speakText,
        stopSpeaking,
        isSpeaking,
        playSoftTone,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider');
  return ctx;
}

export function getBcp47ForLang(lang: Language | 'auto', fallback: Language = 'en'): string {
  const key = lang === 'auto' ? fallback : lang;
  return LANG_TO_BCP47[key] || 'en-IN';
}
