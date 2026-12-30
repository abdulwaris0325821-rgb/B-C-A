import { useEffect, useState } from 'react';
import { Award, LogIn } from 'lucide-react';
import { fetchLeaderboard } from '../lib/firebase';
import { KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import { UI_STRINGS } from '../data/i18n';
import type { LanguageCode, LeaderboardEntry } from '../types/typing';

interface LeaderboardViewProps {
  uiLanguage: LanguageCode;
  isSignedIn: boolean;
  currentUserId?: string;
  onSignIn: () => void;
}

export function LeaderboardView({
  uiLanguage,
  isSignedIn,
  currentUserId,
  onSignIn,
}: LeaderboardViewProps) {
  const t = UI_STRINGS[uiLanguage];
  const [filter, setFilter] = useState<LanguageCode | 'all'>('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isSignedIn) {
      setEntries([]);
      return;
    }
    let active = true;
    setLoading(true);
    fetchLeaderboard(filter)
      .then((rows) => {
        if (active) setEntries(rows);
      })
      .catch(() => {
        if (active) setEntries([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isSignedIn, filter]);

  const getLangName = (code: LanguageCode) => {
    if (code === 'ps') return 'Pashto · پښتو';
    if (code === 'ur') return 'Urdu · اردو';
    return 'English';
  };

  return (
    <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.leaderboardTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            {t.leaderboardSubtitle}
          </p>
        </div>

        <div className="flex items-center p-1 bg-slate-200/70 dark:bg-[#142033] rounded-lg shrink-0">
          {([
            { id: 'all', label: t.allCategories },
            { id: 'ps', label: 'پښتو' },
            { id: 'en', label: 'English' },
            { id: 'ur', label: 'اردو' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === item.id
                  ? 'bg-white dark:bg-[#1D2D46] text-[#123B5D] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {!isSignedIn ? (
        <div className="mt-6 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <Award className="w-10 h-10 mx-auto text-[#123B5D] dark:text-sky-400 mb-3" />
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-5">
            {t.leaderboardSignInHint}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] text-white text-sm font-medium cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {t.signIn}
          </button>
        </div>
      ) : loading ? (
        <div className="mt-6 h-56 rounded-2xl bg-slate-200/50 dark:bg-[#111B2E] animate-pulse" />
      ) : entries.length === 0 ? (
        <div className="mt-6 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.leaderboardEmpty}
        </div>
      ) : (
        <div className="mt-6 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-[#0D1627] text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-5 text-start font-medium">{t.rankCol}</th>
                  <th className="py-3 px-4 text-start font-medium">{t.studentCol}</th>
                  <th className="py-3 px-4 text-start font-medium">{t.langCol}</th>
                  <th className="py-3 px-4 text-end font-medium">{t.bestWpm}</th>
                  <th className="py-3 px-4 text-end font-medium">{t.accuracy}</th>
                  <th className="py-3 px-5 text-end font-medium">{t.sessionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {entries.map((entry, idx) => {
                  const isMe = entry.userId === currentUserId;
                  return (
                    <tr
                      key={entry.userId}
                      className={
                        isMe
                          ? 'bg-sky-50/70 dark:bg-sky-900/20'
                          : 'hover:bg-slate-50/70 dark:hover:bg-[#162238]'
                      }
                    >
                      <td className="py-3.5 px-5 font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2.5">
                          {entry.photoURL ? (
                            <img
                              src={entry.photoURL}
                              alt={entry.displayName}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-[#123B5D] text-white text-xs font-semibold flex items-center justify-center">
                              {entry.displayName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span>{entry.displayName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">
                        {getLangName(entry.bestLanguage)} · {KEYBOARD_LAYOUTS[entry.bestLayout]?.nameEn ?? entry.bestLayout}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono font-bold tabular-nums text-[#123B5D] dark:text-sky-400">
                        {entry.bestWpm}
                      </td>
                      <td className="py-3.5 px-4 text-end font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {entry.bestAccuracy}%
                      </td>
                      <td className="py-3.5 px-5 text-end font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {entry.totalSessions}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
