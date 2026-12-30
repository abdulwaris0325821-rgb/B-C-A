import { motion } from 'framer-motion';
import {
  FINGER_LABELS,
  findKeyForChar,
  KEYBOARD_LAYOUTS,
  type KeyDefinition,
} from '../data/keyboardLayouts';
import type { LanguageCode, LayoutId } from '../types/typing';

interface VirtualKeyboardProps {
  layoutId: LayoutId;
  uiLanguage: LanguageCode;
  nextChar: string;
  shiftActive: boolean;
  lastPressedCode: string | null;
  lastPressedOk: boolean | null;
  errorMap?: Record<string, number>;
  onVirtualKeyPress: (char: string, code: string) => void;
  onBackspace?: () => void;
}

const FINGER_BG: Record<string, string> = {
  l_pinky: 'border-b-rose-400/70 dark:border-b-rose-500/60',
  l_ring: 'border-b-amber-400/70 dark:border-b-amber-500/60',
  l_middle: 'border-b-emerald-400/70 dark:border-b-emerald-500/60',
  l_index: 'border-b-sky-400/70 dark:border-b-sky-500/60',
  thumb: 'border-b-slate-300 dark:border-b-slate-600',
  r_index: 'border-b-indigo-400/70 dark:border-b-indigo-500/60',
  r_middle: 'border-b-emerald-400/70 dark:border-b-emerald-500/60',
  r_ring: 'border-b-amber-400/70 dark:border-b-amber-500/60',
  r_pinky: 'border-b-rose-400/70 dark:border-b-rose-500/60',
};

export function VirtualKeyboard({
  layoutId,
  uiLanguage,
  nextChar,
  shiftActive,
  lastPressedCode,
  lastPressedOk,
  errorMap = {},
  onVirtualKeyPress,
  onBackspace,
}: VirtualKeyboardProps) {
  const layout = KEYBOARD_LAYOUTS[layoutId];
  const target = findKeyForChar(layoutId, nextChar);
  const isRtlScript = layout.dir === 'rtl';

  const getFingerLabel = (finger: KeyDefinition['finger']) => {
    const info = FINGER_LABELS[finger];
    return uiLanguage === 'ps' ? info.ps : uiLanguage === 'ur' ? info.ur : info.en;
  };

  const renderKey = (keyDef: KeyDefinition) => {
    const isTarget = target?.code === keyDef.code;
    const isPressed = lastPressedCode === keyDef.code;
    const isWrong = isPressed && lastPressedOk === false;
    const isCorrect = isPressed && lastPressedOk === true;
    const displayChar = shiftActive ? keyDef.shift : keyDef.base;
    const secondaryChar = shiftActive ? keyDef.base : keyDef.shift;
    const errCount = errorMap[keyDef.base] || errorMap[keyDef.shift] || 0;
    const hasHighErrors = errCount >= 2;

    const showSecondary =
      keyDef.code !== 'Space' &&
      secondaryChar !== displayChar &&
      !(layoutId === 'en_qwerty' && keyDef.code.startsWith('Key'));

    return (
      <motion.button
        key={keyDef.code}
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={() => onVirtualKeyPress(displayChar, keyDef.code)}
        style={{ flexGrow: keyDef.width ?? 1 }}
        aria-label={keyDef.code === 'Space' ? 'Space' : displayChar}
        className={`relative h-11 sm:h-12 min-w-[26px] sm:min-w-[34px] flex-1 rounded-lg border border-b-[3px] px-1 flex flex-col items-center justify-center select-none transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
          isWrong
            ? 'bg-red-500/20 border-red-500 text-red-800 dark:text-red-200 animate-key-shake'
            : isCorrect
              ? 'bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-200'
              : isTarget
                ? 'bg-[#123B5D] dark:bg-[#0284C7] border-[#0D2A44] dark:border-[#0369A1] text-white shadow-sm'
                : hasHighErrors
                  ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-slate-900 dark:text-slate-100'
                  : `bg-white dark:bg-[#172338] border-slate-200 dark:border-slate-700/80 ${FINGER_BG[keyDef.finger]} text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1D2B44]`
        }`}
      >
        {/* Top corner physical QWERTY reference for RTL layouts */}
        {isRtlScript && keyDef.code !== 'Space' && (
          <span
            className={`absolute top-0.5 left-1 text-[9px] font-mono leading-none ${
              isTarget ? 'text-sky-200' : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {keyDef.label}
          </span>
        )}

        {/* Shifted secondary character */}
        {showSecondary && (
          <span
            className={`absolute top-0.5 right-1 text-[10px] leading-none ${
              isTarget ? 'text-sky-100/90' : 'text-slate-400 dark:text-slate-500'
            } ${isRtlScript ? 'font-rtl-ps' : 'font-mono'}`}
          >
            {secondaryChar}
          </span>
        )}

        {/* Primary active legend */}
        <span
          className={`${
            keyDef.code === 'Space'
              ? 'text-xs font-medium tracking-wide'
              : isRtlScript
                ? 'text-base sm:text-lg font-rtl-ps font-medium leading-none mt-1'
                : 'text-sm sm:text-base font-medium leading-none'
          }`}
        >
          {keyDef.code === 'Space' ? 'Space' : displayChar}
        </span>

        {/* Tactile home-row bump on F and J */}
        {keyDef.isBump && (
          <span
            aria-hidden="true"
            className={`absolute bottom-1 w-2.5 h-[2px] rounded-full ${
              isTarget ? 'bg-white' : 'bg-slate-400 dark:bg-slate-500'
            }`}
          />
        )}
      </motion.button>
    );
  };

  return (
    <div
      dir="ltr"
      className="w-full bg-[#EFF3F8] dark:bg-[#0D1627] border border-slate-200/80 dark:border-slate-800 rounded-2xl p-2.5 sm:p-4"
    >
      {/* Top keyboard context strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2.5 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-800 dark:text-slate-200">
            {uiLanguage === 'ps' ? layout.namePs : uiLanguage === 'ur' ? layout.nameUr : layout.nameEn}
          </span>
          <span aria-hidden="true">·</span>
          <span>{layout.dir.toUpperCase()} Unicode</span>
        </div>

        {target && (
          <div className="flex items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400">
              {uiLanguage === 'ps' ? 'بل توری:' : uiLanguage === 'ur' ? 'اگلی کلید:' : 'Next:'}
            </span>
            <span className="font-mono font-semibold text-[#123B5D] dark:text-sky-300">
              {target.shift ? `Shift + ${target.key.label}` : target.key.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {getFingerLabel(target.finger)}
            </span>
          </div>
        )}
      </div>

      {/* Physical key rows (always LTR geometry for true touch typing) */}
      <div className="flex flex-col gap-1.5 overflow-x-auto pb-1">
        {/* Row 0: Numbers */}
        <div className="flex gap-1 sm:gap-1.5 min-w-[540px]">
          {layout.rows[0].map(renderKey)}
          <button
            type="button"
            onClick={onBackspace}
            className="h-11 sm:h-12 px-2.5 sm:px-3.5 rounded-lg border border-b-[3px] border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-[#142033] text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-[#1D2B44] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Backspace
          </button>
        </div>

        {/* Row 1 */}
        <div className="flex gap-1 sm:gap-1.5 min-w-[540px]">
          <div className="w-8 sm:w-11 h-11 sm:h-12 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-slate-100/70 dark:bg-[#142033]/70 flex items-center justify-center text-[11px] font-medium text-slate-500 shrink-0">
            Tab
          </div>
          {layout.rows[1].map(renderKey)}
        </div>

        {/* Row 2: Home Row */}
        <div className="flex gap-1 sm:gap-1.5 min-w-[540px]">
          <div className="w-10 sm:w-14 h-11 sm:h-12 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-slate-100/70 dark:bg-[#142033]/70 flex items-center justify-center text-[11px] font-medium text-slate-500 shrink-0">
            Caps
          </div>
          {layout.rows[2].map(renderKey)}
          <div className="w-10 sm:w-16 h-11 sm:h-12 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-slate-100/70 dark:bg-[#142033]/70 flex items-center justify-center text-[11px] font-medium text-slate-500 shrink-0">
            Enter
          </div>
        </div>

        {/* Row 3: Bottom Row + Shift highlighting */}
        <div className="flex gap-1 sm:gap-1.5 min-w-[540px]">
          <div
            className={`w-12 sm:w-[74px] h-11 sm:h-12 rounded-lg border border-b-[3px] flex items-center justify-center text-[11px] font-semibold shrink-0 transition-colors ${
              target?.shift || shiftActive
                ? 'bg-[#0284C7] border-[#0369A1] text-white'
                : 'border-slate-200/80 dark:border-slate-700 bg-slate-100/80 dark:bg-[#142033] text-slate-500 dark:text-slate-400'
            }`}
          >
            Shift
          </div>
          {layout.rows[3].map(renderKey)}
          <div
            className={`w-12 sm:w-[74px] h-11 sm:h-12 rounded-lg border border-b-[3px] flex items-center justify-center text-[11px] font-semibold shrink-0 transition-colors ${
              target?.shift || shiftActive
                ? 'bg-[#0284C7] border-[#0369A1] text-white'
                : 'border-slate-200/80 dark:border-slate-700 bg-slate-100/80 dark:bg-[#142033] text-slate-500 dark:text-slate-400'
            }`}
          >
            Shift
          </div>
        </div>

        {/* Row 4: Spacebar */}
        <div className="flex justify-center gap-2 min-w-[540px] px-16 sm:px-28">
          {layout.rows[4].map(renderKey)}
        </div>
      </div>

      {/* Compact color legend for touch-typing fingers */}
      <div className="hidden md:flex items-center justify-center gap-5 pt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-rose-400" />
          Pinky
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-amber-400" />
          Ring
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-emerald-400" />
          Middle
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-sky-400" />
          L. Index
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-1 rounded-full bg-indigo-400" />
          R. Index
        </span>
      </div>
    </div>
  );
}
