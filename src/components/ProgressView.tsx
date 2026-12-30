import { useMemo } from 'react';
import { Trash2, Cloud, HardDrive, LogIn } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KEYBOARD_LAYOUTS } from '../data/keyboardLayouts';
import { UI_STRINGS } from '../data/i18n';
import type { LanguageCode, TypingSessionRecord } from '../types/typing';

interface ProgressViewProps {
  uiLanguage: LanguageCode;
  sessions: TypingSessionRecord[];
  isSignedIn: boolean;
  loading: boolean;
  onSignIn: () => void;
  onDeleteSession: (session: TypingSessionRecord) => void;
}

export function ProgressView({
  uiLanguage,
  sessions,
  isSignedIn,
  loading,
  onSignIn,
  onDeleteSession,
}: ProgressViewProps) {
  const t = UI_STRINGS[uiLanguage];

  const metrics = useMemo(() => {
    if (sessions.length === 0) {
      return { bestWpm: 0, avgWpm: 0, avgAccuracy: 0, totalMinutes: 0 };
    }
    const bestWpm = Math.max(...sessions.map((s) => s.wpm));
    const avgWpm = Math.round(sessions.reduce((acc, s) => acc + s.wpm, 0) / sessions.length);
    const avgAccuracy = Math.round(
      sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length
    );
    const totalMinutes = Math.round(
      sessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60
    );
    return { bestWpm, avgWpm, avgAccuracy, totalMinutes };
  }, [sessions]);

  const chartData = useMemo(() => {
    return [...sessions]
      .reverse()
      .slice(-20)
      .map((s, idx) => ({
        idx: `#${idx + 1}`,
        wpm: s.wpm,
        accuracy: s.accuracy,
        lang: s.language.toUpperCase(),
      }));
  }, [sessions]);

  const getLangName = (code: LanguageCode) => {
    if (code === 'ps') return 'Pashto';
    if (code === 'ur') return 'Urdu';
    return 'English';
  };

  return (
    <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.progressTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            {t.progressSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          {isSignedIn ? (
            <>
              <Cloud className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t.cloudSyncedNote}</span>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] text-white text-xs font-medium cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              {t.signIn}
            </button>
          )}
        </div>
      </div>

      {!isSignedIn && (
        <div className="mt-5 px-4 py-3 rounded-xl bg-slate-100 dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <HardDrive className="w-4 h-4 shrink-0" />
          <span>
            {t.localModeNote} · {t.signInToSync}
          </span>
        </div>
      )}

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.bestWpm}</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-[#123B5D] dark:text-sky-400 mt-1">
            {metrics.bestWpm}
          </p>
        </div>
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg {t.wpm}</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {metrics.avgWpm}
          </p>
        </div>
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg {t.accuracy}</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
            {metrics.avgAccuracy}%
          </p>
        </div>
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.totalSessions}</p>
          <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {sessions.length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 h-56 rounded-2xl bg-slate-200/50 dark:bg-[#111B2E] animate-pulse" />
      ) : sessions.length === 0 ? (
        <div className="mt-6 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.noSessionsYet}
        </div>
      ) : (
        <>
          {/* Trend Chart */}
          <div className="mt-6 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
              {t.speedTrend}
            </h2>
            <div className="h-64 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#123B5D" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0284C7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="idx" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="wpm"
                    name="WPM"
                    stroke="#0284C7"
                    strokeWidth={2.5}
                    fill="url(#trendGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy %"
                    stroke="#059669"
                    strokeWidth={1.8}
                    fill="none"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sessions Table */}
          <div className="mt-6 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {t.recentSessions}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-[#0D1627] text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-3 px-5 text-start font-medium">Lesson</th>
                    <th className="py-3 px-4 text-start font-medium">Language / Layout</th>
                    <th className="py-3 px-4 text-end font-medium">{t.wpm}</th>
                    <th className="py-3 px-4 text-end font-medium">{t.accuracy}</th>
                    <th className="py-3 px-4 text-end font-medium">{t.errors}</th>
                    <th className="py-3 px-4 text-end font-medium">{t.time}</th>
                    <th className="py-3 px-5 text-end font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {sessions.map((s) => (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-[#162238] transition-colors"
                    >
                      <td className="py-3 px-5 font-medium text-slate-900 dark:text-white">
                        {s.lessonTitle}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {getLangName(s.language)} · {KEYBOARD_LAYOUTS[s.layout]?.nameEn ?? s.layout}
                      </td>
                      <td className="py-3 px-4 text-end font-mono font-semibold tabular-nums text-[#123B5D] dark:text-sky-400">
                        {s.wpm}
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {s.accuracy}%
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {s.errors}
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {s.durationSeconds}s
                      </td>
                      <td className="py-3 px-5 text-end">
                        <button
                          type="button"
                          onClick={() => onDeleteSession(s)}
                          aria-label={t.deleteLabel}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
