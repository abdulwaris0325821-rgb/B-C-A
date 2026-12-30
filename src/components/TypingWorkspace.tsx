import { useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Keyboard,
  Moon,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  findKeyForChar,
  KEYBOARD_LAYOUTS,
  mapPhysicalKeyToChar,
} from '../data/keyboardLayouts';
import { LESSONS, TIMED_TEXTS } from '../data/lessons';
import { UI_STRINGS } from '../data/i18n';
import { playKeySound } from '../lib/sound';
import {
  BLUEPRINT_LIMITS,
  type LanguageCode,
  type LayoutId,
  type LessonItem,
  type PracticeMode,
  type SessionResult,
  type ThemeMode,
  type TimelinePoint,
  type UrduLayoutId,
  type UrduScriptStyle,
} from '../types/typing';
import { VirtualKeyboard } from './VirtualKeyboard';

interface TypingWorkspaceProps {
  uiLanguage: LanguageCode;
  onUiLanguageChange: (lang: LanguageCode) => void;
  typingLanguage: LanguageCode;
  onTypingLanguageChange: (lang: LanguageCode) => void;
  urduLayout: UrduLayoutId;
  onUrduLayoutChange: (layout: UrduLayoutId) => void;
  urduScript: UrduScriptStyle;
  onUrduScriptChange: (script: UrduScriptStyle) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  keyboardVisible: boolean;
  onToggleKeyboard: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  activeLesson: LessonItem;
  resetToken?: number;
  onSelectLesson: (lesson: LessonItem) => void;
  onSessionComplete: (result: SessionResult) => void;
}

export function TypingWorkspace({
  uiLanguage,
  onUiLanguageChange,
  typingLanguage,
  onTypingLanguageChange,
  urduLayout,
  onUrduLayoutChange,
  urduScript,
  onUrduScriptChange,
  soundEnabled,
  onToggleSound,
  keyboardVisible,
  onToggleKeyboard,
  theme,
  onToggleTheme,
  activeLesson,
  resetToken = 0,
  onSelectLesson,
  onSessionComplete,
}: TypingWorkspaceProps) {
  const t = UI_STRINGS[uiLanguage];
  const isTypingRtl = typingLanguage === 'ps' || typingLanguage === 'ur';

  const activeLayoutId: LayoutId =
    typingLanguage === 'en'
      ? 'en_qwerty'
      : typingLanguage === 'ps'
        ? 'ps_unicode'
        : urduLayout;

  const [mode, setMode] = useState<PracticeMode>('lesson');
  const [timedDuration, setTimedDuration] = useState<30 | 60 | 120>(60);
  const [inputMode, setInputMode] = useState<'builtin' | 'native'>('builtin');
  const [customDraft, setCustomDraft] = useState('');
  const [customActiveText, setCustomActiveText] = useState('');

  // Typing runtime state
  const [typed, setTyped] = useState('');
  const [startTimeMs, setStartTimeMs] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [errorMap, setErrorMap] = useState<Record<string, number>>({});
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);
  const [finished, setFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(true);
  const [shiftActive, setShiftActive] = useState(false);
  const [lastPressedCode, setLastPressedCode] = useState<string | null>(null);
  const [lastPressedOk, setLastPressedOk] = useState<boolean | null>(null);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const keyFlashTimerRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const targetText = useMemo(() => {
    if (mode === 'timed') return TIMED_TEXTS[typingLanguage];
    if (mode === 'custom') return customActiveText.trim() || TIMED_TEXTS[typingLanguage];
    return activeLesson.text;
  }, [mode, typingLanguage, customActiveText, activeLesson]);

  // Reset typing session cleanly whenever lesson/mode/language/layout changes
  const resetSession = (refocus = true) => {
    setTyped('');
    setStartTimeMs(null);
    setElapsedSec(0);
    setTotalErrors(0);
    setErrorMap({});
    setTimeline([]);
    setFinished(false);
    finishedRef.current = false;
    setLastPressedCode(null);
    setLastPressedOk(null);
    if (refocus) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  };

  useEffect(() => {
    resetSession(resetToken > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLesson.id, mode, typingLanguage, activeLayoutId, timedDuration, customActiveText, resetToken]);

  // Count correct characters
  const correctChars = useMemo(() => {
    let count = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === targetText[i]) count++;
    }
    return count;
  }, [typed, targetText]);

  // Real-time WPM, Raw WPM, CPM, Accuracy
  const stats = useMemo(() => {
    const mins = Math.max(elapsedSec / 60, 1 / 60);
    const effective = startTimeMs !== null ? mins : 1;
    const rawWpm = startTimeMs !== null ? Math.round((typed.length / 5) / effective) : 0;
    const netWpm = startTimeMs !== null ? Math.round((correctChars / 5) / effective) : 0;
    const cpm = startTimeMs !== null ? Math.round(correctChars / effective) : 0;
    const attempts = typed.length + totalErrors;
    const accuracy =
      attempts === 0
        ? 100
        : Math.max(0, Math.min(100, Math.round((correctChars / Math.max(typed.length, 1)) * 100)));
    const progress =
      targetText.length > 0
        ? Math.min(100, Math.round((typed.length / targetText.length) * 100))
        : 0;
    return { rawWpm, wpm: netWpm, cpm, accuracy, progress };
  }, [elapsedSec, startTimeMs, typed.length, correctChars, totalErrors, targetText.length]);

  const completeNow = (finalTyped: string, finalElapsedSec: number, finalErrors: number, finalErrorMap: Record<string, number>) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    playKeySound('complete', soundEnabled);

    const safeDuration = Math.max(1, Math.round(finalElapsedSec));
    const mins = safeDuration / 60;
    let right = 0;
    for (let i = 0; i < finalTyped.length; i++) {
      if (finalTyped[i] === targetText[i]) right++;
    }
    const totalChars = Math.max(1, finalTyped.length);
    const wpm = Math.min(BLUEPRINT_LIMITS.WPM_MAX, Math.round((right / 5) / mins));
    const rawWpm = Math.min(BLUEPRINT_LIMITS.RAW_WPM_MAX, Math.round((totalChars / 5) / mins));
    const cpm = Math.min(BLUEPRINT_LIMITS.CPM_MAX, Math.round(right / mins));
    const accuracy = Math.max(0, Math.min(100, Math.round((right / totalChars) * 100)));

    const weakKeys = Object.entries(finalErrorMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, BLUEPRINT_LIMITS.WEAK_KEYS_MAX)
      .map(([char]) => char);

    const lessonTitle =
      mode === 'timed'
        ? `${timedDuration}s Speed Test`
        : mode === 'custom'
          ? 'Custom Text Practice'
          : activeLesson.titleEn;

    const lessonId =
      mode === 'timed'
        ? `timed_${typingLanguage}_${timedDuration}s`
        : mode === 'custom'
          ? `custom_${typingLanguage}`
          : activeLesson.id;

    const finalPoint: TimelinePoint = {
      sec: safeDuration,
      wpm,
      rawWpm,
      accuracy,
      errors: finalErrors,
    };

    const mergedTimeline =
      timeline.length === 0
        ? [{ sec: 0, wpm: 0, rawWpm: 0, accuracy: 100, errors: 0 }, finalPoint]
        : [...timeline, finalPoint];

    onSessionComplete({
      session: {
        id: `local_${Date.now()}`,
        userId: 'local',
        language: typingLanguage,
        layout: activeLayoutId,
        lessonId,
        lessonTitle,
        mode,
        wpm,
        rawWpm,
        cpm,
        accuracy,
        errors: finalErrors,
        totalChars,
        durationSeconds: safeDuration,
        weakKeys,
        createdAtMs: Date.now(),
        source: 'local',
      },
      timeline: mergedTimeline,
      errorMap: finalErrorMap,
      text: targetText,
    });
  };

  // High-precision 500ms timer tick when active
  useEffect(() => {
    if (startTimeMs === null || finished) return;

    const interval = window.setInterval(() => {
      const secs = (Date.now() - startTimeMs) / 1000;
      setElapsedSec(secs);

      // Append timeline sample every whole second
      const wholeSec = Math.floor(secs);
      if (wholeSec >= 1) {
        setTimeline((prev) => {
          if (prev.length > 0 && prev[prev.length - 1].sec === wholeSec) return prev;
          const mins = Math.max(secs / 60, 1 / 60);
          let right = 0;
          for (let i = 0; i < typed.length; i++) {
            if (typed[i] === targetText[i]) right++;
          }
          const point: TimelinePoint = {
            sec: wholeSec,
            wpm: Math.round((right / 5) / mins),
            rawWpm: Math.round((typed.length / 5) / mins),
            accuracy:
              typed.length > 0 ? Math.round((right / typed.length) * 100) : 100,
            errors: totalErrors,
          };
          return [...prev.slice(-119), point];
        });
      }

      if (mode === 'timed' && secs >= timedDuration) {
        completeNow(typed, timedDuration, totalErrors, errorMap);
      }
    }, 500);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startTimeMs, finished, mode, timedDuration, typed, totalErrors, errorMap, targetText]);

  const flashKey = (code: string | null, ok: boolean) => {
    setLastPressedCode(code);
    setLastPressedOk(ok);
    if (keyFlashTimerRef.current) window.clearTimeout(keyFlashTimerRef.current);
    keyFlashTimerRef.current = window.setTimeout(() => {
      setLastPressedCode(null);
      setLastPressedOk(null);
    }, 180);
  };

  const applyTypedChar = (char: string, physicalCode: string | null) => {
    if (finished || !char) return;
    if (typed.length >= targetText.length) return;

    const now = Date.now();
    const effectiveStart = startTimeMs ?? now;
    if (startTimeMs === null) {
      setStartTimeMs(now);
    }

    const expected = targetText[typed.length];
    const isCorrect = char === expected;
    const nextTyped = typed + char;

    let nextErrors = totalErrors;
    let nextErrorMap = errorMap;

    if (!isCorrect) {
      nextErrors = totalErrors + 1;
      setTotalErrors(nextErrors);
      nextErrorMap = {
        ...errorMap,
        [expected]: (errorMap[expected] ?? 0) + 1,
      };
      setErrorMap(nextErrorMap);
      playKeySound('error', soundEnabled);
    } else {
      playKeySound('correct', soundEnabled);
    }

    setTyped(nextTyped);
    flashKey(physicalCode, isCorrect);

    if (nextTyped.length >= targetText.length) {
      const secs = Math.max(1, (now - effectiveStart) / 1000);
      completeNow(nextTyped, secs, nextErrors, nextErrorMap);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Shift') {
      setShiftActive(true);
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      resetSession(true);
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (!finished && typed.length > 0) {
        setTyped((prev) => prev.slice(0, -1));
      }
      return;
    }

    // Built-in virtual layout mapper: works on ANY physical keyboard without OS language switching
    if (inputMode === 'builtin') {
      const mapped = mapPhysicalKeyToChar(activeLayoutId, e.code, e.shiftKey);
      if (mapped !== null) {
        e.preventDefault();
        applyTypedChar(mapped, e.code);
      }
    }
  };

  const handleKeyUp = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Shift') setShiftActive(false);
  };

  // Used only when student chooses OS Native Keyboard (IME)
  const handleNativeChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (inputMode !== 'native' || finished) return;
    const val = e.target.value;
    if (val.length < typed.length) {
      setTyped(val);
      return;
    }
    const added = val.slice(typed.length);
    if (!added) return;
    const lastChar = added[added.length - 1];
    const match = findKeyForChar(activeLayoutId, lastChar);
    applyTypedChar(lastChar, match?.code ?? null);
  };

  const handleVirtualKeyClick = (char: string, code: string) => {
    inputRef.current?.focus();
    applyTypedChar(char, code);
  };

  const handleVirtualBackspace = () => {
    inputRef.current?.focus();
    if (!finished && typed.length > 0) {
      setTyped((prev) => prev.slice(0, -1));
    }
  };

  const handleGoNextLesson = () => {
    const langLessons = LESSONS.filter((l) => l.language === typingLanguage);
    const idx = langLessons.findIndex((l) => l.id === activeLesson.id);
    const next = langLessons[(idx + 1) % langLessons.length];
    if (next) {
      setMode('lesson');
      onSelectLesson(next);
    }
  };

  const nextChar = targetText[typed.length] ?? '';
  const remainingSec = mode === 'timed' ? Math.max(0, Math.ceil(timedDuration - elapsedSec)) : Math.floor(elapsedSec);
  const formattedTime = `${Math.floor(remainingSec / 60)}:${String(remainingSec % 60).padStart(2, '0')}`;

  const textFontClass =
    typingLanguage === 'ps'
      ? 'font-rtl-ps text-2xl sm:text-3xl tracking-normal'
      : typingLanguage === 'ur'
        ? urduScript === 'nastaliq'
          ? 'font-rtl-ur-nastaliq text-2xl sm:text-[28px]'
          : 'font-rtl-ur-naskh text-2xl sm:text-3xl'
        : 'font-mono text-xl sm:text-2xl tracking-tight leading-[1.9]';

  const currentLessonTitle =
    uiLanguage === 'ps'
      ? activeLesson.titlePs
      : uiLanguage === 'ur'
        ? activeLesson.titleUr
        : activeLesson.titleEn;

  const langLessons = LESSONS.filter((l) => l.language === typingLanguage);

  return (
    <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 pb-16">
      {/* Compact Workspace Hero */}
      <div className="pt-8 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
            {t.heroTitle}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.heroSubtitle}
          </p>
        </div>

        {/* UI Language & Theme controls (placed in Workspace Toolbar, not Top Bar!) */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center p-1 bg-slate-200/70 dark:bg-[#142033] rounded-lg">
            {(['en', 'ps', 'ur'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onUiLanguageChange(code)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  uiLanguage === code
                    ? 'bg-white dark:bg-[#1D2D46] text-[#123B5D] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {code === 'en' ? 'English' : code === 'ps' ? 'پښتو' : 'اردو'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#142033] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1D2D46] flex items-center justify-center transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Typing Configuration Bar */}
      <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
        {/* Typing Language + Layout Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 bg-slate-100 dark:bg-[#0B1220] rounded-lg">
            {([
              { id: 'ps', label: 'پښتو' },
              { id: 'en', label: 'English' },
              { id: 'ur', label: 'اردو' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onTypingLanguageChange(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  typingLanguage === item.id
                    ? 'bg-[#123B5D] dark:bg-[#0284C7] text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Urdu Layout Selector (Phonetic vs Windows) */}
          {typingLanguage === 'ur' && (
            <div className="flex items-center p-1 bg-slate-100 dark:bg-[#0B1220] rounded-lg">
              <button
                type="button"
                onClick={() => onUrduLayoutChange('ur_phonetic')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  urduLayout === 'ur_phonetic'
                    ? 'bg-white dark:bg-[#1D2D46] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Phonetic
              </button>
              <button
                type="button"
                onClick={() => onUrduLayoutChange('ur_windows')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  urduLayout === 'ur_windows'
                    ? 'bg-white dark:bg-[#1D2D46] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Windows
              </button>
            </div>
          )}

          {/* Urdu Script Switcher (Naskh vs Nastaliq) */}
          {typingLanguage === 'ur' && (
            <div className="flex items-center p-1 bg-slate-100 dark:bg-[#0B1220] rounded-lg">
              <button
                type="button"
                onClick={() => onUrduScriptChange('naskh')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  urduScript === 'naskh'
                    ? 'bg-white dark:bg-[#1D2D46] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.scriptNaskh}
              </button>
              <button
                type="button"
                onClick={() => onUrduScriptChange('nastaliq')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  urduScript === 'nastaliq'
                    ? 'bg-white dark:bg-[#1D2D46] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.scriptNastaliq}
              </button>
            </div>
          )}

          {/* Mode Selector */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-[#0B1220] rounded-lg">
            {([
              { id: 'lesson', label: t.modeLesson },
              { id: 'timed', label: t.modeTimed },
              { id: 'custom', label: t.modeCustom },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === m.id
                    ? 'bg-white dark:bg-[#1D2D46] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Utility Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInputMode((prev) => (prev === 'builtin' ? 'native' : 'builtin'))}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1A2840] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {inputMode === 'builtin' ? t.inputModeBuiltIn : t.inputModeNative}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? t.soundOn : t.soundOff}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1A2840] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleKeyboard}
            aria-label={keyboardVisible ? t.hideKeyboard : t.showKeyboard}
            className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              keyboardVisible
                ? 'border-[#123B5D]/30 bg-[#123B5D]/5 dark:border-sky-500/40 dark:bg-sky-500/10 text-[#123B5D] dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mode sub-bar: lesson dropdown, timed durations, or custom text composer */}
      {mode === 'timed' && (
        <div className="mb-4 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{t.time}:</span>
          {([30, 60, 120] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setTimedDuration(sec)}
              className={`px-2.5 py-1 rounded-md font-mono font-medium cursor-pointer transition-colors ${
                timedDuration === sec
                  ? 'bg-[#123B5D] dark:bg-[#0284C7] text-white'
                  : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/70'
              }`}
            >
              {sec}s
            </button>
          ))}
        </div>
      )}

      {mode === 'lesson' && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">{currentLessonTitle}</span>
            <span aria-hidden="true">·</span>
            <span>
              {uiLanguage === 'ps'
                ? KEYBOARD_LAYOUTS[activeLayoutId].namePs
                : uiLanguage === 'ur'
                  ? KEYBOARD_LAYOUTS[activeLayoutId].nameUr
                  : KEYBOARD_LAYOUTS[activeLayoutId].nameEn}
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
            {langLessons.map((lesson, idx) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson)}
                className={`px-2.5 py-1 rounded-md font-mono text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  activeLesson.id === lesson.id
                    ? 'bg-[#123B5D] dark:bg-[#0284C7] text-white'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300/70'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'custom' && (
        <div className="mb-5 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row gap-3">
          <textarea
            dir={isTypingRtl ? 'rtl' : 'ltr'}
            value={customDraft}
            maxLength={BLUEPRINT_LIMITS.CUSTOM_TEXT_MAX}
            onChange={(e) => setCustomDraft(e.target.value)}
            placeholder={t.customPlaceholder}
            rows={2}
            className="flex-1 bg-slate-50 dark:bg-[#0B1220] border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
          />
          <button
            type="button"
            onClick={() => {
              if (customDraft.trim()) {
                setCustomActiveText(customDraft.trim().slice(0, BLUEPRINT_LIMITS.CUSTOM_TEXT_MAX));
                resetSession(true);
              }
            }}
            className="px-4 py-2 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white text-xs font-medium whitespace-nowrap shrink-0 self-end sm:self-center cursor-pointer"
          >
            {t.startCustom}
          </button>
        </div>
      )}

      {/* Live Metrics Strip (unboxed tabular numerals with hairline dividers) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-y-4 gap-x-6 py-4 px-5 mb-5 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.wpm}</p>
          <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-[#123B5D] dark:text-sky-400 mt-0.5">
            {stats.wpm}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.accuracy}</p>
          <p
            className={`text-2xl sm:text-3xl font-semibold font-mono tabular-nums mt-0.5 flex items-center gap-1.5 ${
              stats.accuracy >= 94
                ? 'text-emerald-600 dark:text-emerald-400'
                : stats.accuracy >= 85
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-red-600 dark:text-red-400'
            }`}
          >
            <span>{stats.accuracy}%</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.errors}</p>
          <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
            {totalErrors}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.time}</p>
          <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
            {formattedTime}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1 flex flex-col justify-center">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span>{t.progressLabel}</span>
            <span className="font-mono tabular-nums">{stats.progress}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="h-full bg-[#123B5D] dark:bg-[#0284C7] rounded-full"
              animate={{ width: `${stats.progress}%` }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </div>
      </div>

      {/* Main Interactive Typing Stage */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        onClick={() => inputRef.current?.focus()}
        className={`relative bg-white dark:bg-[#111B2E] border rounded-2xl p-6 sm:p-8 mb-5 cursor-text transition-colors ${
          isFocused
            ? 'border-[#0284C7]/70 shadow-sm'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Hidden real textarea capturing both physical keystrokes & OS IME Unicode composition */}
        <textarea
          ref={inputRef}
          value={inputMode === 'native' ? typed : ''}
          onChange={handleNativeChange}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          dir={isTypingRtl ? 'rtl' : 'ltr'}
          autoFocus
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          aria-label="Typing input field"
          className="absolute inset-0 w-full h-full opacity-0 resize-none cursor-text"
        />

        {/* Visual rendered Unicode target text */}
        <div
          dir={isTypingRtl ? 'rtl' : 'ltr'}
          className={`relative z-10 pointer-events-none select-none min-h-[120px] break-words ${textFontClass}`}
        >
          {Array.from(targetText).map((char, index) => {
            const isTyped = index < typed.length;
            const isCurrent = index === typed.length && !finished;
            const isMatch = isTyped && typed[index] === char;
            const isWrong = isTyped && typed[index] !== char;

            let colorClass = 'text-slate-400 dark:text-slate-500';
            if (isMatch) colorClass = 'text-slate-900 dark:text-slate-50';
            if (isWrong) colorClass = 'text-red-600 dark:text-red-400 underline decoration-red-500 decoration-wavy underline-offset-4 bg-red-500/10 rounded';

            return (
              <span
                key={`${index}-${char}`}
                className={`relative transition-colors duration-75 ${colorClass} ${
                  isCurrent
                    ? 'bg-[#0284C7]/15 dark:bg-[#0284C7]/25 text-[#123B5D] dark:text-white rounded px-[1px]'
                    : ''
                }`}
              >
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className={`typing-caret absolute top-1 bottom-1 w-[2.5px] rounded-full bg-[#0284C7] ${
                      isTypingRtl ? '-right-[1px]' : '-left-[1px]'
                    }`}
                  />
                )}
                {char}
              </span>
            );
          })}
        </div>

        {/* Bottom stage guidance bar */}
        <div className="relative z-20 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            {finished ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                {t.sessionComplete}
              </span>
            ) : !isFocused ? (
              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                <AlertCircle className="w-4 h-4" />
                {t.clickToFocus}
              </span>
            ) : (
              <span>{t.typeHerePrompt}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetSession(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#172338] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#1D2D46] font-medium cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.restart}
            </button>

            {mode === 'lesson' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleGoNextLesson();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white font-medium cursor-pointer transition-colors"
              >
                {t.nextLesson}
                <ArrowRight className={`w-3.5 h-3.5 ${uiLanguage === 'en' ? '' : 'rotate-180'}`} />
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Interactive Virtual Keyboard with Finger Guide & Error Heatmap */}
      {keyboardVisible && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <VirtualKeyboard
            layoutId={activeLayoutId}
            uiLanguage={uiLanguage}
            nextChar={nextChar}
            shiftActive={shiftActive}
            lastPressedCode={lastPressedCode}
            lastPressedOk={lastPressedOk}
            errorMap={errorMap}
            onVirtualKeyPress={handleVirtualKeyClick}
            onBackspace={handleVirtualBackspace}
          />
        </motion.div>
      )}
    </section>
  );
}
