import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { UI_STRINGS } from '../data/i18n';
import type { LanguageCode, LessonItem } from '../types/typing';

interface LessonsViewProps {
  uiLanguage: LanguageCode;
  activeLessonId: string;
  onStartLesson: (lesson: LessonItem) => void;
}

export function LessonsView({ uiLanguage, activeLessonId, onStartLesson }: LessonsViewProps) {
  const t = UI_STRINGS[uiLanguage];
  const [langFilter, setLangFilter] = useState<LanguageCode | 'all'>('all');

  const filtered = LESSONS.filter((lesson) =>
    langFilter === 'all' ? true : lesson.language === langFilter
  );

  const getLangName = (code: LanguageCode) => {
    if (code === 'ps') return 'Pashto · پښتو';
    if (code === 'ur') return 'Urdu · اردو';
    return 'English';
  };

  const getDiffLabel = (diff: LessonItem['difficulty']) => {
    if (diff === 'beginner') return t.beginner;
    if (diff === 'intermediate') return t.intermediate;
    return t.advanced;
  };

  return (
    <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.lessonsTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            {t.lessonsSubtitle}
          </p>
        </div>

        {/* Interactive language filter tabs */}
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
              onClick={() => setLangFilter(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                langFilter === item.id
                  ? 'bg-white dark:bg-[#1D2D46] text-[#123B5D] dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
        {filtered.map((lesson, idx) => {
          const isCurrent = lesson.id === activeLessonId;
          const isRtl = lesson.language === 'ps' || lesson.language === 'ur';
          const title =
            uiLanguage === 'ps'
              ? lesson.titlePs
              : uiLanguage === 'ur'
                ? lesson.titleUr
                : lesson.titleEn;
          const desc =
            uiLanguage === 'ps'
              ? lesson.descPs
              : uiLanguage === 'ur'
                ? lesson.descUr
                : lesson.descEn;

          return (
            <motion.article
              key={lesson.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.25) }}
              className={`flex flex-col bg-white dark:bg-[#111B2E] border rounded-2xl p-5 transition-colors ${
                isCurrent
                  ? 'border-[#0284C7] shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Unboxed quiet metadata row */}
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span>{getLangName(lesson.language)}</span>
                <span aria-hidden="true">·</span>
                <span>{getDiffLabel(lesson.difficulty)}</span>
              </div>

              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {desc}
              </p>

              {/* Preview snippet in authentic script */}
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`mt-4 p-3 rounded-xl bg-slate-50 dark:bg-[#0B1220] text-slate-700 dark:text-slate-300 text-sm line-clamp-2 ${
                  isRtl ? 'font-rtl-ps leading-relaxed' : 'font-mono text-xs leading-relaxed'
                }`}
              >
                {lesson.text}
              </div>

              <div className="mt-auto pt-4 flex items-center justify-between text-xs">
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {lesson.text.length} chars
                </span>
                <button
                  type="button"
                  onClick={() => onStartLesson(lesson)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white font-medium transition-colors cursor-pointer"
                >
                  {t.startLesson}
                  <ArrowRight className={`w-3.5 h-3.5 ${uiLanguage === 'en' ? '' : 'rotate-180'}`} />
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
