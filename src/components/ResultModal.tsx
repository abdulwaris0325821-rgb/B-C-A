import { AnimatePresence, motion } from 'framer-motion';
import { Award, CheckCircle2, Printer, RotateCcw, X } from 'lucide-react';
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
import type { LanguageCode, SessionResult } from '../types/typing';
import { AcademyLogo } from './AcademyLogo';

interface ResultModalProps {
  result: SessionResult | null;
  studentName: string;
  uiLanguage: LanguageCode;
  onClose: () => void;
  onRetry: () => void;
}

export function ResultModal({
  result,
  studentName,
  uiLanguage,
  onClose,
  onRetry,
}: ResultModalProps) {
  const t = UI_STRINGS[uiLanguage];
  if (!result) return null;

  const { session, timeline, errorMap } = result;
  const layoutName = KEYBOARD_LAYOUTS[session.layout].nameEn;
  const langLabel =
    session.language === 'ps'
      ? 'Pashto (پښتو)'
      : session.language === 'ur'
        ? 'Urdu (اردو)'
        : 'English';

  const weakEntries = Object.entries(errorMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const issuedDate = new Date(session.createdAtMs).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.sessionComplete}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {session.lessonTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {langLabel} · {layoutName} · {session.durationSeconds}s
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Core Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.wpm}</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-[#123B5D] dark:text-sky-400">
                {session.wpm}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.accuracy}</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {session.accuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.rawWpm}</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {session.rawWpm}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.errors}</p>
              <p className="text-3xl font-bold font-mono tabular-nums text-red-600 dark:text-red-400">
                {session.errors}
              </p>
            </div>
          </div>

          {/* Live Speed & Accuracy Chart */}
          <div className="py-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              {t.liveChartTitle}
            </h3>
            <div className="h-48 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="bcaWpmGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284C7" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0284C7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis
                    dataKey="sec"
                    tickFormatter={(v) => `${v}s`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                  />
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
                    fill="url(#bcaWpmGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="rawWpm"
                    name="Raw WPM"
                    stroke="#94a3b8"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weak Keys Analysis */}
          <div className="py-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
              {t.weakKeysTitle}
            </h3>
            {weakEntries.length === 0 ? (
              <p className="text-sm text-emerald-600 dark:text-emerald-400">{t.noWeakKeys}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {weakEntries.map(([char, count]) => (
                  <div
                    key={char}
                    className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-sm flex items-center gap-2"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {char === ' ' ? 'Space' : char}
                    </span>
                    <span className="font-mono text-xs text-red-600 dark:text-red-400">
                      ×{count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-5 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1A2840] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {t.printCertificate}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRetry();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.practiceAgain}
            </button>
          </div>
        </motion.div>

        {/* Printable Official Certificate (hidden on screen, shown only during print) */}
        <div
          id="bca-certificate-print"
          className="hidden print:flex flex-col items-center justify-center text-center bg-white text-slate-900 p-12 border-[12px] border-double border-[#123B5D]"
        >
          <AcademyLogo size={110} className="mb-6" />
          <p className="text-sm tracking-[0.22em] uppercase text-[#123B5D] font-semibold">
            Burhan Computer Academy Pishin
          </p>
          <h1 className="text-4xl font-bold text-slate-900 mt-3 mb-2 flex items-center gap-2">
            <Award className="w-8 h-8 text-[#0284C7]" />
            {t.certSubtitle}
          </h1>
          <p className="text-base text-slate-600 mt-6">{t.certAwardedTo}</p>
          <p className="text-3xl font-bold text-[#123B5D] border-b-2 border-[#123B5D] px-10 py-2 mt-2">
            {studentName}
          </p>
          <p className="text-base text-slate-700 max-w-xl mt-6 leading-relaxed">
            {t.certStatement}
          </p>
          <div className="flex items-center justify-center gap-12 mt-8 py-4 px-8 border-y border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Language</p>
              <p className="text-lg font-semibold">{langLabel}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Layout</p>
              <p className="text-lg font-semibold">{layoutName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Net Speed</p>
              <p className="text-2xl font-bold font-mono text-[#123B5D]">{session.wpm} WPM</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="text-2xl font-bold font-mono text-emerald-700">{session.accuracy}%</p>
            </div>
          </div>
          <div className="flex items-center justify-between w-full max-w-xl mt-16 text-sm text-slate-600">
            <div className="text-left">
              <p className="font-semibold text-slate-900">{issuedDate}</p>
              <p className="text-xs">{t.certDate}</p>
            </div>
            <div className="text-right">
              <div className="w-40 border-b border-slate-400 mb-1" />
              <p className="text-xs">{t.certSignature}</p>
            </div>
          </div>
        </div>
      </div>
    </AnimatePresence>
  );
}
