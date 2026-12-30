import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogOut } from 'lucide-react';
import {
  auth,
  deleteUserSession,
  ensureUserProfile,
  fetchUserSessions,
  saveTypingSessionToCloud,
  signInWithGoogle,
  signOutUser,
  updateUserPreferences,
} from './lib/firebase';
import {
  loadLocalPrefs,
  loadLocalSessions,
  removeLocalSession,
  saveLocalPrefs,
  saveLocalSession,
  type LocalPrefs,
} from './lib/storage';
import { LESSONS } from './data/lessons';
import { UI_STRINGS } from './data/i18n';
import type {
  AppTab,
  LanguageCode,
  LessonItem,
  SessionResult,
  TypingSessionRecord,
  UrduLayoutId,
  UrduScriptStyle,
  UserProfile,
} from './types/typing';
import { AcademyLogo } from './components/AcademyLogo';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TypingWorkspace } from './components/TypingWorkspace';
import { LessonsView } from './components/LessonsView';
import { ProgressView } from './components/ProgressView';
import { LeaderboardView } from './components/LeaderboardView';
import { SettingsView } from './components/SettingsView';
import { ResultModal } from './components/ResultModal';

function TypingStudioApp() {
  const [prefs, setPrefs] = useState<LocalPrefs>(() => loadLocalPrefs());
  const [activeTab, setActiveTab] = useState<AppTab>('practice');
  const [activeLesson, setActiveLesson] = useState<LessonItem>(() => {
    const initial = LESSONS.find((l) => l.language === loadLocalPrefs().typingLanguage);
    return initial ?? LESSONS[0];
  });

  // Firebase Auth & Firestore state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [sessions, setSessions] = useState<TypingSessionRecord[]>(() => loadLocalSessions());
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [latestResult, setLatestResult] = useState<SessionResult | null>(null);
  const [resetToken, setResetToken] = useState(0);

  const t = UI_STRINGS[prefs.uiLanguage];

  // Sync Tailwind dark class + document dir/lang cleanly
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dir = t.dir;
    root.lang = prefs.uiLanguage;
    saveLocalPrefs(prefs);
  }, [prefs, t.dir]);

  // Auth readiness listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setProfile(null);
        setSessions(loadLocalSessions());
        return;
      }

      setLoadingSessions(true);
      try {
        const userProf = await ensureUserProfile(nextUser, {
          uiLanguage: prefs.uiLanguage,
          typingLanguage: prefs.typingLanguage,
          urduLayout: prefs.urduLayout,
          urduScript: prefs.urduScript,
          soundEnabled: prefs.soundEnabled,
          keyboardVisible: prefs.keyboardVisible,
        });
        setProfile(userProf);
        setPrefs((prev) => ({
          ...prev,
          studentName: userProf.displayName,
        }));
        const cloudSessions = await fetchUserSessions(nextUser.uid);
        setSessions(cloudSessions);
      } catch (err) {
        console.error('Failed to load user workspace:', err);
      } finally {
        setLoadingSessions(false);
      }
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistPrefChange = (patch: Partial<LocalPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
    if (user && profile) {
      void updateUserPreferences(user.uid, {
        ...(patch.uiLanguage !== undefined ? { preferredUiLanguage: patch.uiLanguage } : {}),
        ...(patch.typingLanguage !== undefined ? { preferredTypingLanguage: patch.typingLanguage } : {}),
        ...(patch.urduLayout !== undefined ? { preferredUrduLayout: patch.urduLayout } : {}),
        ...(patch.urduScript !== undefined ? { preferredUrduScript: patch.urduScript } : {}),
        ...(patch.soundEnabled !== undefined ? { soundEnabled: patch.soundEnabled } : {}),
        ...(patch.keyboardVisible !== undefined ? { keyboardVisible: patch.keyboardVisible } : {}),
        ...(patch.studentName !== undefined ? { displayName: patch.studentName } : {}),
      });
    }
  };

  const handleUiLanguageChange = (lang: LanguageCode) => {
    persistPrefChange({ uiLanguage: lang });
  };

  const handleTypingLanguageChange = (lang: LanguageCode) => {
    persistPrefChange({ typingLanguage: lang });
    const first = LESSONS.find((l) => l.language === lang);
    if (first) setActiveLesson(first);
  };

  const handleUrduLayoutChange = (layout: UrduLayoutId) => {
    persistPrefChange({ urduLayout: layout });
  };

  const handleUrduScriptChange = (script: UrduScriptStyle) => {
    persistPrefChange({ urduScript: script });
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-In error:', err);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const handleSessionComplete = async (result: SessionResult) => {
    setLatestResult(result);

    if (user && profile) {
      try {
        const { savedSession, updatedProfile } = await saveTypingSessionToCloud(
          user,
          profile,
          {
            language: result.session.language,
            layout: result.session.layout,
            lessonId: result.session.lessonId,
            lessonTitle: result.session.lessonTitle,
            mode: result.session.mode,
            wpm: result.session.wpm,
            rawWpm: result.session.rawWpm,
            cpm: result.session.cpm,
            accuracy: result.session.accuracy,
            errors: result.session.errors,
            totalChars: result.session.totalChars,
            durationSeconds: result.session.durationSeconds,
            weakKeys: result.session.weakKeys,
          }
        );
        setProfile(updatedProfile);
        setSessions((prev) => [savedSession, ...prev].slice(0, 50));
      } catch (err) {
        console.error('Cloud save failed, storing locally:', err);
        const updated = saveLocalSession(result.session);
        setSessions(updated);
      }
    } else {
      const updated = saveLocalSession(result.session);
      setSessions(updated);
    }
  };

  const handleDeleteSession = async (session: TypingSessionRecord) => {
    if (user && session.source === 'cloud') {
      await deleteUserSession(user.uid, session.id);
      setSessions((prev) => prev.filter((item) => item.id !== session.id));
    } else {
      setSessions(removeLocalSession(session.id));
    }
  };

  const handleSaveName = async (name: string) => {
    setPrefs((prev) => ({ ...prev, studentName: name }));
    if (user && profile) {
      await updateUserPreferences(user.uid, { displayName: name });
      setProfile({ ...profile, displayName: name });
    }
  };

  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'practice', label: t.navPractice },
    { id: 'lessons', label: t.navLessons },
    { id: 'progress', label: t.navProgress },
    { id: 'leaderboard', label: t.navLeaderboard },
    { id: 'settings', label: t.navSettings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1220] text-[#0F172A] dark:text-[#F1F5F9]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-[#0B1220]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1200px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => setActiveTab('practice')}
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-[#123B5D] dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AcademyLogo size={34} />
            <span>{t.brandShort}</span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.id
                    ? 'text-[#123B5D] dark:text-sky-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
                {activeTab === item.id && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#123B5D] dark:bg-[#0284C7]"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            {!authReady ? (
              <div className="w-20 h-9 rounded-lg bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
            ) : user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#142033] text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1D2D46] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleSignIn}
                className="px-4 py-2 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-60"
              >
                {signingIn ? t.signingIn : t.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile compact navigation row (hidden on desktop) */}
      <nav className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1627] overflow-x-auto">
        <div className="flex items-center gap-1 px-3 py-2 min-w-max">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#123B5D] dark:bg-[#0284C7] text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Active View */}
      <main className="flex-1">
        {activeTab === 'practice' && (
          <TypingWorkspace
            uiLanguage={prefs.uiLanguage}
            onUiLanguageChange={handleUiLanguageChange}
            typingLanguage={prefs.typingLanguage}
            onTypingLanguageChange={handleTypingLanguageChange}
            urduLayout={prefs.urduLayout}
            onUrduLayoutChange={handleUrduLayoutChange}
            urduScript={prefs.urduScript}
            onUrduScriptChange={handleUrduScriptChange}
            soundEnabled={prefs.soundEnabled}
            onToggleSound={() => persistPrefChange({ soundEnabled: !prefs.soundEnabled })}
            keyboardVisible={prefs.keyboardVisible}
            onToggleKeyboard={() => persistPrefChange({ keyboardVisible: !prefs.keyboardVisible })}
            theme={prefs.theme}
            onToggleTheme={() =>
              setPrefs((prev) => ({
                ...prev,
                theme: prev.theme === 'dark' ? 'light' : 'dark',
              }))
            }
            activeLesson={activeLesson}
            resetToken={resetToken}
            onSelectLesson={(lesson) => {
              setActiveLesson(lesson);
              if (lesson.language !== prefs.typingLanguage) {
                persistPrefChange({ typingLanguage: lesson.language });
              }
            }}
            onSessionComplete={handleSessionComplete}
          />
        )}

        {activeTab === 'lessons' && (
          <LessonsView
            uiLanguage={prefs.uiLanguage}
            activeLessonId={activeLesson.id}
            onStartLesson={(lesson) => {
              setActiveLesson(lesson);
              persistPrefChange({ typingLanguage: lesson.language });
              setActiveTab('practice');
            }}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            uiLanguage={prefs.uiLanguage}
            sessions={sessions}
            isSignedIn={Boolean(user)}
            loading={loadingSessions}
            onSignIn={handleSignIn}
            onDeleteSession={handleDeleteSession}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            uiLanguage={prefs.uiLanguage}
            isSignedIn={Boolean(user)}
            currentUserId={user?.uid}
            onSignIn={handleSignIn}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            uiLanguage={prefs.uiLanguage}
            studentName={profile?.displayName ?? prefs.studentName}
            isSignedIn={Boolean(user)}
            userEmail={user?.email}
            onSaveName={handleSaveName}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-5 px-4 sm:px-6 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1160px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>{t.brandFull} · © {new Date().getFullYear()}</p>
          <p>Pashto Unicode · English QWERTY · Urdu Phonetic & Windows</p>
        </div>
      </footer>

      {/* Result & Printable Certificate Modal */}
      <ResultModal
        result={latestResult}
        studentName={profile?.displayName ?? prefs.studentName}
        uiLanguage={prefs.uiLanguage}
        onClose={() => setLatestResult(null)}
        onRetry={() => {
          setResetToken((prev) => prev + 1);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TypingStudioApp />
    </ErrorBoundary>
  );
}
