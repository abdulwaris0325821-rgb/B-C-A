import { useState, type FormEvent } from 'react';
import {
  Check,
  Database,
  Globe,
  Laptop,
  ShieldCheck,
  Smartphone,
  Tablet,
  Monitor,
} from 'lucide-react';
import { UI_STRINGS } from '../data/i18n';
import {
  AcademyBrand,
  BLUEPRINT_LIMITS,
  type LanguageCode,
} from '../types/typing';
import { AcademyLogo } from './AcademyLogo';

interface SettingsViewProps {
  uiLanguage: LanguageCode;
  studentName: string;
  isSignedIn: boolean;
  userEmail?: string | null;
  onSaveName: (name: string) => Promise<void> | void;
}

export function SettingsView({
  uiLanguage,
  studentName,
  isSignedIn,
  userEmail,
  onSaveName,
}: SettingsViewProps) {
  const t = UI_STRINGS[uiLanguage];
  const [nameInput, setNameInput] = useState(studentName);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
    if (!cleaned) return;
    setSaving(true);
    setSaved(false);
    try {
      await onSaveName(cleaned);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 py-8 pb-16">
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.settingsTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
          {t.settingsSubtitle}
        </p>
      </div>

      {/* Academy Brand & Profile Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center">
          <AcademyLogo size={96} className="mb-4" />
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.siteNameLabel}</p>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
            {AcademyBrand.name}
          </h2>
          {isSignedIn && userEmail && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{userEmail}</p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between"
        >
          <div>
            <label
              htmlFor="bca-student-name"
              className="block text-sm font-medium text-slate-900 dark:text-white mb-2"
            >
              {t.displayNameLabel}
            </label>
            <input
              id="bca-student-name"
              type="text"
              maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full max-w-md px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1220] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#123B5D] hover:bg-[#0D2A44] dark:bg-[#0284C7] dark:hover:bg-[#0369A1] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving ? '…' : t.saveChanges}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="w-4 h-4" />
                {t.savedMsg}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Project Final Choices Grid (answering items 1, 2, 3 & Vercel/GitHub deployment) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center gap-2.5 text-[#123B5D] dark:text-sky-400 mb-3">
            <Monitor className="w-5 h-5" />
            <Laptop className="w-5 h-5" />
            <Tablet className="w-4 h-4" />
            <Smartphone className="w-4 h-4" />
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.devicesTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            {t.devicesDesc}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <Database className="w-5 h-5 text-[#123B5D] dark:text-sky-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.databaseTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            {t.databaseDesc}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <ShieldCheck className="w-5 h-5 text-[#123B5D] dark:text-sky-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.authTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            {t.authDesc}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <Globe className="w-5 h-5 text-[#123B5D] dark:text-sky-400 mb-3" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            {t.deployTitle}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            {t.deployDesc}
          </p>
        </div>
      </div>
    </section>
  );
}
