import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  BLUEPRINT_LIMITS,
  type LanguageCode,
  type LayoutId,
  type LeaderboardEntry,
  type TypingSessionRecord,
  type UrduLayoutId,
  type UrduScriptStyle,
  type UserProfile,
} from '../types/typing';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    // Permission denied on /test/connection simply confirms rules are active and server is reachable
    return true;
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

function clampString(val: string | null | undefined, max: number, fallback: string): string {
  const trimmed = (val ?? '').trim();
  const safe = trimmed.length > 0 ? trimmed : fallback;
  return safe.slice(0, max);
}

function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, BLUEPRINT_LIMITS.LESSON_ID_MAX);
  return cleaned.length > 0 ? cleaned : 'custom_lesson';
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

export async function ensureUserProfile(
  user: User,
  defaults: {
    uiLanguage: LanguageCode;
    typingLanguage: LanguageCode;
    urduLayout: UrduLayoutId;
    urduScript: UrduScriptStyle;
    soundEnabled: boolean;
    keyboardVisible: boolean;
  }
): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return {
        ...data,
        uid: user.uid,
      };
    }

    const displayName = clampString(
      user.displayName || user.email?.split('@')[0],
      BLUEPRINT_LIMITS.DISPLAY_NAME_MAX,
      'Academy Student'
    );
    const email = clampString(user.email, BLUEPRINT_LIMITS.EMAIL_MAX, 'student@example.com');
    const photoURL = user.photoURL
      ? user.photoURL.slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX)
      : undefined;

    const profilePayload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      email,
      ...(photoURL ? { photoURL } : {}),
      preferredUiLanguage: defaults.uiLanguage,
      preferredTypingLanguage: defaults.typingLanguage,
      preferredUrduLayout: defaults.urduLayout,
      preferredUrduScript: defaults.urduScript,
      soundEnabled: Boolean(defaults.soundEnabled),
      keyboardVisible: Boolean(defaults.keyboardVisible),
      totalSessions: 0,
      bestWpm: 0,
      bestAccuracy: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, profilePayload);

    return {
      uid: user.uid,
      displayName,
      email,
      photoURL,
      preferredUiLanguage: defaults.uiLanguage,
      preferredTypingLanguage: defaults.typingLanguage,
      preferredUrduLayout: defaults.urduLayout,
      preferredUrduScript: defaults.urduScript,
      soundEnabled: Boolean(defaults.soundEnabled),
      keyboardVisible: Boolean(defaults.keyboardVisible),
      totalSessions: 0,
      bestWpm: 0,
      bestAccuracy: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  userId: string,
  prefs: {
    displayName?: string;
    preferredUiLanguage?: LanguageCode;
    preferredTypingLanguage?: LanguageCode;
    preferredUrduLayout?: UrduLayoutId;
    preferredUrduScript?: UrduScriptStyle;
    soundEnabled?: boolean;
    keyboardVisible?: boolean;
  }
): Promise<void> {
  const path = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  try {
    const patch: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (prefs.displayName !== undefined) {
      patch.displayName = clampString(
        prefs.displayName,
        BLUEPRINT_LIMITS.DISPLAY_NAME_MAX,
        'Academy Student'
      );
    }
    if (prefs.preferredUiLanguage !== undefined) patch.preferredUiLanguage = prefs.preferredUiLanguage;
    if (prefs.preferredTypingLanguage !== undefined) patch.preferredTypingLanguage = prefs.preferredTypingLanguage;
    if (prefs.preferredUrduLayout !== undefined) patch.preferredUrduLayout = prefs.preferredUrduLayout;
    if (prefs.preferredUrduScript !== undefined) patch.preferredUrduScript = prefs.preferredUrduScript;
    if (prefs.soundEnabled !== undefined) patch.soundEnabled = Boolean(prefs.soundEnabled);
    if (prefs.keyboardVisible !== undefined) patch.keyboardVisible = Boolean(prefs.keyboardVisible);

    await updateDoc(ref, patch);

    if (prefs.displayName !== undefined) {
      const lbRef = doc(db, 'leaderboard', userId);
      const lbSnap = await getDoc(lbRef);
      if (lbSnap.exists()) {
        await updateDoc(lbRef, {
          displayName: patch.displayName,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveTypingSessionToCloud(
  user: User,
  profile: UserProfile,
  session: Omit<TypingSessionRecord, 'id' | 'userId' | 'createdAtMs' | 'source'>
): Promise<{ savedSession: TypingSessionRecord; updatedProfile: UserProfile }> {
  const sessionId = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const sessionPath = `users/${user.uid}/sessions/${sessionId}`;
  const profilePath = `users/${user.uid}`;
  const leaderboardPath = `leaderboard/${user.uid}`;

  const safeWeakKeys = session.weakKeys
    .slice(0, BLUEPRINT_LIMITS.WEAK_KEYS_MAX)
    .map((k) => k.slice(0, BLUEPRINT_LIMITS.WEAK_KEY_CHAR_MAX))
    .filter((k) => k.length > 0);

  const safeWpm = clampNum(session.wpm, 0, BLUEPRINT_LIMITS.WPM_MAX);
  const safeRawWpm = clampNum(session.rawWpm, 0, BLUEPRINT_LIMITS.RAW_WPM_MAX);
  const safeCpm = clampNum(session.cpm, 0, BLUEPRINT_LIMITS.CPM_MAX);
  const safeAccuracy = clampNum(session.accuracy, 0, 100);
  const safeErrors = clampNum(session.errors, 0, BLUEPRINT_LIMITS.ERRORS_MAX);
  const safeTotalChars = clampNum(session.totalChars, 1, BLUEPRINT_LIMITS.TOTAL_CHARS_MAX);
  const safeDuration = clampNum(session.durationSeconds, 1, BLUEPRINT_LIMITS.DURATION_MAX);
  const safeLessonId = sanitizeId(session.lessonId);
  const safeLessonTitle = clampString(
    session.lessonTitle,
    BLUEPRINT_LIMITS.LESSON_TITLE_MAX,
    'Typing Practice'
  );

  const sessionDocPayload = {
    userId: user.uid,
    language: session.language,
    layout: session.layout,
    lessonId: safeLessonId,
    lessonTitle: safeLessonTitle,
    mode: session.mode,
    wpm: safeWpm,
    rawWpm: safeRawWpm,
    cpm: safeCpm,
    accuracy: safeAccuracy,
    errors: safeErrors,
    totalChars: safeTotalChars,
    durationSeconds: safeDuration,
    weakKeys: safeWeakKeys,
    createdAt: serverTimestamp(),
  };

  const nextTotalSessions = clampNum(profile.totalSessions + 1, 1, 100000);
  const nextBestWpm = Math.max(profile.bestWpm, safeWpm);
  const nextBestAccuracy = Math.max(profile.bestAccuracy, safeAccuracy);

  const profilePatch = {
    totalSessions: nextTotalSessions,
    bestWpm: nextBestWpm,
    bestAccuracy: nextBestAccuracy,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', user.uid, 'sessions', sessionId), sessionDocPayload);
    batch.update(doc(db, 'users', user.uid), profilePatch);

    const isNewBest = safeWpm >= profile.bestWpm;
    const lbRef = doc(db, 'leaderboard', user.uid);
    const lbSnap = await getDoc(lbRef);

    const lbPayload: Record<string, unknown> = {
      userId: user.uid,
      displayName: clampString(
        profile.displayName || user.displayName,
        BLUEPRINT_LIMITS.DISPLAY_NAME_MAX,
        'Academy Student'
      ),
      ...(profile.photoURL ? { photoURL: profile.photoURL.slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX) } : {}),
      bestWpm: nextBestWpm,
      bestAccuracy: isNewBest ? safeAccuracy : lbSnap.exists() ? (lbSnap.data().bestAccuracy ?? nextBestAccuracy) : safeAccuracy,
      bestLanguage: isNewBest ? session.language : lbSnap.exists() ? (lbSnap.data().bestLanguage ?? session.language) : session.language,
      bestLayout: isNewBest ? session.layout : lbSnap.exists() ? (lbSnap.data().bestLayout ?? session.layout) : session.layout,
      totalSessions: nextTotalSessions,
      isPublic: true,
      updatedAt: serverTimestamp(),
    };

    batch.set(lbRef, lbPayload);
    await batch.commit();

    return {
      savedSession: {
        id: sessionId,
        userId: user.uid,
        language: session.language,
        layout: session.layout,
        lessonId: safeLessonId,
        lessonTitle: safeLessonTitle,
        mode: session.mode,
        wpm: safeWpm,
        rawWpm: safeRawWpm,
        cpm: safeCpm,
        accuracy: safeAccuracy,
        errors: safeErrors,
        totalChars: safeTotalChars,
        durationSeconds: safeDuration,
        weakKeys: safeWeakKeys,
        createdAtMs: Date.now(),
        source: 'cloud',
      },
      updatedProfile: {
        ...profile,
        totalSessions: nextTotalSessions,
        bestWpm: nextBestWpm,
        bestAccuracy: nextBestAccuracy,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${sessionPath} | ${profilePath} | ${leaderboardPath}`);
  }
}

export async function fetchUserSessions(userId: string): Promise<TypingSessionRecord[]> {
  const path = `users/${userId}/sessions`;
  try {
    const q = query(
      collection(db, 'users', userId, 'sessions'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId ?? userId),
        language: data.language as LanguageCode,
        layout: data.layout as LayoutId,
        lessonId: String(data.lessonId ?? 'lesson'),
        lessonTitle: String(data.lessonTitle ?? 'Typing Practice'),
        mode: (data.mode as 'lesson' | 'timed' | 'custom') ?? 'lesson',
        wpm: Number(data.wpm ?? 0),
        rawWpm: Number(data.rawWpm ?? 0),
        cpm: Number(data.cpm ?? 0),
        accuracy: Number(data.accuracy ?? 0),
        errors: Number(data.errors ?? 0),
        totalChars: Number(data.totalChars ?? 0),
        durationSeconds: Number(data.durationSeconds ?? 1),
        weakKeys: Array.isArray(data.weakKeys) ? data.weakKeys.map(String).slice(0, 10) : [],
        createdAtMs: timestampToMs(data.createdAt),
        source: 'cloud',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteUserSession(userId: string, sessionId: string): Promise<void> {
  const path = `users/${userId}/sessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'sessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchLeaderboard(languageFilter?: LanguageCode | 'all'): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q =
      languageFilter && languageFilter !== 'all'
        ? query(
            collection(db, 'leaderboard'),
            where('isPublic', '==', true),
            where('bestLanguage', '==', languageFilter),
            orderBy('bestWpm', 'desc'),
            limit(30)
          )
        : query(
            collection(db, 'leaderboard'),
            where('isPublic', '==', true),
            orderBy('bestWpm', 'desc'),
            limit(30)
          );

    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        userId: String(data.userId ?? d.id),
        displayName: String(data.displayName ?? 'Student'),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
        bestWpm: Number(data.bestWpm ?? 0),
        bestAccuracy: Number(data.bestAccuracy ?? 0),
        bestLanguage: (data.bestLanguage as LanguageCode) ?? 'en',
        bestLayout: (data.bestLayout as LayoutId) ?? 'en_qwerty',
        totalSessions: Number(data.totalSessions ?? 0),
        isPublic: Boolean(data.isPublic),
        updatedAtMs: timestampToMs(data.updatedAt),
      };
    });
  } catch (error) {
    // Gracefully fall back to client-sorted public query if composite index isn't built yet
    if (
      languageFilter &&
      languageFilter !== 'all' &&
      error instanceof Error &&
      error.message.includes('index')
    ) {
      const all = await fetchLeaderboard('all');
      return all.filter((item) => item.bestLanguage === languageFilter);
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
