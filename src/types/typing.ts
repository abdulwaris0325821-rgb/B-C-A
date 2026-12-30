export type LanguageCode = 'en' | 'ps' | 'ur';
export type LayoutId = 'en_qwerty' | 'ps_unicode' | 'ur_phonetic' | 'ur_windows';
export type UrduLayoutId = 'ur_phonetic' | 'ur_windows';
export type UrduScriptStyle = 'naskh' | 'nastaliq';
export type PracticeMode = 'lesson' | 'timed' | 'custom';
export type AppTab = 'practice' | 'lessons' | 'progress' | 'leaderboard' | 'settings';
export type ThemeMode = 'light' | 'dark';

export type FingerId =
  | 'l_pinky'
  | 'l_ring'
  | 'l_middle'
  | 'l_index'
  | 'thumb'
  | 'r_index'
  | 'r_middle'
  | 'r_ring'
  | 'r_pinky';

export const BLUEPRINT_LIMITS = {
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 160,
  PHOTO_URL_MAX: 500,
  LESSON_ID_MAX: 80,
  LESSON_TITLE_MAX: 120,
  WEAK_KEYS_MAX: 10,
  WEAK_KEY_CHAR_MAX: 8,
  WPM_MAX: 350,
  RAW_WPM_MAX: 400,
  CPM_MAX: 2500,
  TOTAL_CHARS_MAX: 50000,
  ERRORS_MAX: 50000,
  DURATION_MAX: 7200,
  CUSTOM_TEXT_MAX: 1500,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
} as const;

export const AcademyBrand = {
  logoPath: '/assets/aistudio/Screenshot_20261223-120408_5120f9a7.png',
  name: 'Burhan Computer Academy Pishin',
  shortName: 'Burhan Academy',
  acronym: 'BCA',
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  preferredUiLanguage: LanguageCode;
  preferredTypingLanguage: LanguageCode;
  preferredUrduLayout: UrduLayoutId;
  preferredUrduScript: UrduScriptStyle;
  soundEnabled: boolean;
  keyboardVisible: boolean;
  totalSessions: number;
  bestWpm: number;
  bestAccuracy: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TypingSessionRecord {
  id: string;
  userId: string;
  language: LanguageCode;
  layout: LayoutId;
  lessonId: string;
  lessonTitle: string;
  mode: PracticeMode;
  wpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  errors: number;
  totalChars: number;
  durationSeconds: number;
  weakKeys: string[];
  createdAtMs: number;
  source?: 'cloud' | 'local';
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  photoURL?: string;
  bestWpm: number;
  bestAccuracy: number;
  bestLanguage: LanguageCode;
  bestLayout: LayoutId;
  totalSessions: number;
  isPublic: boolean;
  updatedAtMs: number;
}

export interface TimelinePoint {
  sec: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
}

export interface LessonItem {
  id: string;
  language: LanguageCode;
  category: 'foundation' | 'letters' | 'words' | 'sentences' | 'speed';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  titleEn: string;
  titlePs: string;
  titleUr: string;
  descEn: string;
  descPs: string;
  descUr: string;
  text: string;
}

export interface SessionResult {
  session: TypingSessionRecord;
  timeline: TimelinePoint[];
  errorMap: Record<string, number>;
  text: string;
}
