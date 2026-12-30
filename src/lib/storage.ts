import type {
  LanguageCode,
  ThemeMode,
  TypingSessionRecord,
  UrduLayoutId,
  UrduScriptStyle,
} from '../types/typing';

const SESSIONS_KEY = 'bca_typing_sessions_v1';
const PREFS_KEY = 'bca_typing_prefs_v1';

export interface LocalPrefs {
  uiLanguage: LanguageCode;
  typingLanguage: LanguageCode;
  urduLayout: UrduLayoutId;
  urduScript: UrduScriptStyle;
  soundEnabled: boolean;
  keyboardVisible: boolean;
  theme: ThemeMode;
  studentName: string;
}

export const DEFAULT_PREFS: LocalPrefs = {
  uiLanguage: 'en',
  typingLanguage: 'ps',
  urduLayout: 'ur_phonetic',
  urduScript: 'naskh',
  soundEnabled: true,
  keyboardVisible: true,
  theme: 'light',
  studentName: 'Academy Student',
};

export function loadLocalPrefs(): LocalPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<LocalPrefs>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveLocalPrefs(prefs: LocalPrefs): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalSessions(): TypingSessionRecord[] {
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TypingSessionRecord[];
    return Array.isArray(parsed) ? parsed.slice(0, 50) : [];
  } catch {
    return [];
  }
}

export function saveLocalSession(session: TypingSessionRecord): TypingSessionRecord[] {
  const current = loadLocalSessions();
  const next = [session, ...current].slice(0, 50);
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function removeLocalSession(id: string): TypingSessionRecord[] {
  const current = loadLocalSessions();
  const next = current.filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
