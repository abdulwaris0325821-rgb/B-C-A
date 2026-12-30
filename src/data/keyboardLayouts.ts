import type { FingerId, LayoutId } from '../types/typing';

export interface KeyDefinition {
  code: string;
  label: string;
  base: string;
  shift: string;
  finger: FingerId;
  width?: number; // Relative width units (1 = standard key)
  isHome?: boolean;
  isBump?: boolean;
}

export interface KeyboardLayoutSpec {
  id: LayoutId;
  nameEn: string;
  namePs: string;
  nameUr: string;
  dir: 'ltr' | 'rtl';
  descriptionEn: string;
  descriptionPs: string;
  descriptionUr: string;
  rows: KeyDefinition[][];
}

// Physical ANSI 60% row codes for uniform rendering & KeyboardEvent.code mapping
const BASE_KEYS: {
  row0: Array<[string, string, string, string, FingerId]>;
  row1: Array<[string, string, string, string, FingerId]>;
  row2: Array<[string, string, string, string, FingerId, boolean?]>;
  row3: Array<[string, string, string, string, FingerId]>;
} = {
  row0: [
    ['Backquote', '`', '`', '~', 'l_pinky'],
    ['Digit1', '1', '1', '!', 'l_pinky'],
    ['Digit2', '2', '2', '@', 'l_ring'],
    ['Digit3', '3', '3', '#', 'l_middle'],
    ['Digit4', '4', '4', '$', 'l_index'],
    ['Digit5', '5', '5', '%', 'l_index'],
    ['Digit6', '6', '6', '^', 'r_index'],
    ['Digit7', '7', '7', '&', 'r_index'],
    ['Digit8', '8', '8', '*', 'r_middle'],
    ['Digit9', '9', '9', '(', 'r_ring'],
    ['Digit0', '0', '0', ')', 'r_pinky'],
    ['Minus', '-', '-', '_', 'r_pinky'],
    ['Equal', '=', '=', '+', 'r_pinky'],
  ],
  row1: [
    ['KeyQ', 'Q', 'q', 'Q', 'l_pinky'],
    ['KeyW', 'W', 'w', 'W', 'l_ring'],
    ['KeyE', 'E', 'e', 'E', 'l_middle'],
    ['KeyR', 'R', 'r', 'R', 'l_index'],
    ['KeyT', 'T', 't', 'T', 'l_index'],
    ['KeyY', 'Y', 'y', 'Y', 'r_index'],
    ['KeyU', 'U', 'u', 'U', 'r_index'],
    ['KeyI', 'I', 'i', 'I', 'r_middle'],
    ['KeyO', 'O', 'o', 'O', 'r_ring'],
    ['KeyP', 'P', 'p', 'P', 'r_pinky'],
    ['BracketLeft', '[', '[', '{', 'r_pinky'],
    ['BracketRight', ']', ']', '}', 'r_pinky'],
    ['Backslash', '\\', '\\', '|', 'r_pinky'],
  ],
  row2: [
    ['KeyA', 'A', 'a', 'A', 'l_pinky', true],
    ['KeyS', 'S', 's', 'S', 'l_ring', true],
    ['KeyD', 'D', 'd', 'D', 'l_middle', true],
    ['KeyF', 'F', 'f', 'F', 'l_index', true],
    ['KeyG', 'G', 'g', 'G', 'l_index'],
    ['KeyH', 'H', 'h', 'H', 'r_index'],
    ['KeyJ', 'J', 'j', 'J', 'r_index', true],
    ['KeyK', 'K', 'k', 'K', 'r_middle', true],
    ['KeyL', 'L', 'l', 'L', 'r_ring', true],
    ['Semicolon', ';', ';', ':', 'r_pinky', true],
    ['Quote', "'", "'", '"', 'r_pinky'],
  ],
  row3: [
    ['KeyZ', 'Z', 'z', 'Z', 'l_pinky'],
    ['KeyX', 'X', 'x', 'X', 'l_ring'],
    ['KeyC', 'C', 'c', 'C', 'l_middle'],
    ['KeyV', 'V', 'v', 'V', 'l_index'],
    ['KeyB', 'B', 'b', 'B', 'l_index'],
    ['KeyN', 'N', 'n', 'N', 'r_index'],
    ['KeyM', 'M', 'm', 'M', 'r_index'],
    ['Comma', ',', ',', '<', 'r_middle'],
    ['Period', '.', '.', '>', 'r_ring'],
    ['Slash', '/', '/', '?', 'r_pinky'],
  ],
};

function buildRows(map: Record<string, [string, string]>): KeyDefinition[][] {
  const mk = (
    item: [string, string, string, string, FingerId, boolean?]
  ): KeyDefinition => {
    const [code, label, defBase, defShift, finger, isHome] = item;
    const override = map[code];
    return {
      code,
      label,
      base: override ? override[0] : defBase,
      shift: override ? override[1] : defShift,
      finger,
      isHome: Boolean(isHome),
      isBump: code === 'KeyF' || code === 'KeyJ',
    };
  };

  return [
    BASE_KEYS.row0.map(mk),
    BASE_KEYS.row1.map(mk),
    BASE_KEYS.row2.map(mk),
    BASE_KEYS.row3.map(mk),
    [
      {
        code: 'Space',
        label: 'Space',
        base: ' ',
        shift: ' ',
        finger: 'thumb',
        width: 6.5,
      },
    ],
  ];
}

// Standard Pashto Unicode Layout (Windows / Afghanistan & Pakistan compatible)
const PASHTO_MAP: Record<string, [string, string]> = {
  Backquote: ['ځ', 'څ'],
  Digit1: ['۱', '!'],
  Digit2: ['۲', '@'],
  Digit3: ['۳', '#'],
  Digit4: ['۴', '$'],
  Digit5: ['۵', '٪'],
  Digit6: ['۶', '^'],
  Digit7: ['۷', '&'],
  Digit8: ['۸', '*'],
  Digit9: ['۹', ')'],
  Digit0: ['۰', '('],
  Minus: ['-', 'ـ'],
  Equal: ['=', '+'],

  KeyQ: ['ض', 'ښ'],
  KeyW: ['ص', 'ږ'],
  KeyE: ['ث', 'ې'],
  KeyR: ['ق', 'ړ'],
  KeyT: ['ف', 'ټ'],
  KeyY: ['غ', 'ئ'],
  KeyU: ['ع', 'ۍ'],
  KeyI: ['ه', 'ۀ'],
  KeyO: ['خ', 'ة'],
  KeyP: ['ح', 'ځ'],
  BracketLeft: ['ج', 'چ'],
  BracketRight: ['چ', 'څ'],
  Backslash: ['\\', 'ژ'],

  KeyA: ['ش', 'ښ'],
  KeyS: ['س', 'ږ'],
  KeyD: ['ی', 'ې'],
  KeyF: ['ب', 'پ'],
  KeyG: ['ل', 'ګ'],
  KeyH: ['ا', 'آ'],
  KeyJ: ['ت', 'ټ'],
  KeyK: ['ن', 'ڼ'],
  KeyL: ['م', 'ة'],
  Semicolon: ['ک', 'ګ'],
  Quote: ['ګ', '؛'],

  KeyZ: ['ظ', 'ذ'],
  KeyX: ['ط', 'ډ'],
  KeyC: ['ز', 'ژ'],
  KeyV: ['ر', 'ړ'],
  KeyB: ['ذ', 'ځ'],
  KeyN: ['د', 'ډ'],
  KeyM: ['پ', 'ۍ'],
  Comma: ['و', 'ؤ'],
  Period: ['.', '۔'],
  Slash: ['/', '؟'],
};

// Urdu Phonetic Layout (standard CRULP / Pakistan Phonetic)
const URDU_PHONETIC_MAP: Record<string, [string, string]> = {
  Backquote: ['`', '~'],
  Digit1: ['۱', '!'],
  Digit2: ['۲', '@'],
  Digit3: ['۳', '#'],
  Digit4: ['۴', '$'],
  Digit5: ['۵', '٪'],
  Digit6: ['۶', '^'],
  Digit7: ['۷', '&'],
  Digit8: ['۸', '*'],
  Digit9: ['۹', ')'],
  Digit0: ['۰', '('],
  Minus: ['-', '_'],
  Equal: ['=', '+'],

  KeyQ: ['ق', 'ْ'],
  KeyW: ['و', 'ؤ'],
  KeyE: ['ع', 'ۂ'],
  KeyR: ['ر', 'ڑ'],
  KeyT: ['ت', 'ٹ'],
  KeyY: ['ے', 'ئ'],
  KeyU: ['ء', 'ئ'],
  KeyI: ['ی', 'ى'],
  KeyO: ['ہ', 'ۃ'],
  KeyP: ['پ', 'ُ'],
  BracketLeft: ['[', '{'],
  BracketRight: [']', '}'],
  Backslash: ['\\', '|'],

  KeyA: ['ا', 'آ'],
  KeyS: ['س', 'ص'],
  KeyD: ['د', 'ڈ'],
  KeyF: ['ف', 'ّ'],
  KeyG: ['گ', 'غ'],
  KeyH: ['ھ', 'ح'],
  KeyJ: ['ج', 'ض'],
  KeyK: ['ک', 'خ'],
  KeyL: ['ل', 'ل'],
  Semicolon: ['؛', ':'],
  Quote: ["'", '"'],

  KeyZ: ['ز', 'ذ'],
  KeyX: ['ش', 'ژ'],
  KeyC: ['چ', 'ث'],
  KeyV: ['ط', 'ظ'],
  KeyB: ['ب', 'ً'],
  KeyN: ['ن', 'ں'],
  KeyM: ['م', 'ِ'],
  Comma: ['،', 'َ'],
  Period: ['۔', '۔'],
  Slash: ['/', '؟'],
};

// Urdu Windows Standard Layout (Microsoft Windows Urdu Keyboard)
const URDU_WINDOWS_MAP: Record<string, [string, string]> = {
  Backquote: ['`', '~'],
  Digit1: ['۱', '!'],
  Digit2: ['۲', '@'],
  Digit3: ['۳', '#'],
  Digit4: ['۴', '$'],
  Digit5: ['۵', '٪'],
  Digit6: ['۶', '^'],
  Digit7: ['۷', '&'],
  Digit8: ['۸', '*'],
  Digit9: ['۹', ')'],
  Digit0: ['۰', '('],
  Minus: ['-', '_'],
  Equal: ['=', '+'],

  KeyQ: ['ط', 'ظ'],
  KeyW: ['ص', 'ض'],
  KeyE: ['ھ', 'ّ'],
  KeyR: ['د', 'ڈ'],
  KeyT: ['ٹ', 'ث'],
  KeyY: ['پ', 'ْ'],
  KeyU: ['ت', 'ۃ'],
  KeyI: ['ب', 'ب'],
  KeyO: ['ج', 'چ'],
  KeyP: ['ح', 'خ'],
  BracketLeft: [']', '}'],
  BracketRight: ['[', '{'],
  Backslash: ['\\', '|'],

  KeyA: ['م', 'ژ'],
  KeyS: ['و', 'ؤ'],
  KeyD: ['ر', 'ڑ'],
  KeyF: ['ن', 'ں'],
  KeyG: ['ل', 'غ'],
  KeyH: ['ہ', 'ئ'],
  KeyJ: ['ا', 'آ'],
  KeyK: ['ک', 'گ'],
  KeyL: ['ی', 'ے'],
  Semicolon: ['؛', ':'],
  Quote: ['ق', 'ف'],

  KeyZ: ['ق', 'ء'],
  KeyX: ['ف', 'ش'],
  KeyC: ['ے', 'ذ'],
  KeyV: ['س', 'ض'],
  KeyB: ['ش', 'ص'],
  KeyN: ['غ', 'ث'],
  KeyM: ['ع', 'چ'],
  Comma: ['،', 'ز'],
  Period: ['۔', 'ظ'],
  Slash: ['/', '؟'],
};

export const KEYBOARD_LAYOUTS: Record<LayoutId, KeyboardLayoutSpec> = {
  en_qwerty: {
    id: 'en_qwerty',
    nameEn: 'English QWERTY',
    namePs: 'انګلیسي QWERTY',
    nameUr: 'انگریزی QWERTY',
    dir: 'ltr',
    descriptionEn: 'Standard international QWERTY layout for left-to-right English typing.',
    descriptionPs: 'د انګلیسي ټایپینګ لپاره معیاري QWERTY کیبورډ ترتیب.',
    descriptionUr: 'انگریزی ٹائپنگ کے لیے معیاری QWERTY کی بورڈ ترتیب۔',
    rows: buildRows({}),
  },
  ps_unicode: {
    id: 'ps_unicode',
    nameEn: 'Pashto Unicode',
    namePs: 'پښتو یونی‌کوډ',
    nameUr: 'پشتو یونیکوڈ',
    dir: 'rtl',
    descriptionEn: 'RTL Unicode layout with Pashto-specific letters (ښ ږ ټ ډ ړ ڼ څ ځ ې ۍ).',
    descriptionPs: 'د پښتو ځانګړو تورو (ښ ږ ټ ډ ړ ڼ څ ځ ې ۍ) سره RTL یونی‌کوډ کیبورډ.',
    descriptionUr: 'پشتو کے مخصوص حروف (ښ ږ ټ ډ ړ ڼ څ ځ ې ۍ) کے ساتھ RTL یونیکوڈ لے آؤٹ۔',
    rows: buildRows(PASHTO_MAP),
  },
  ur_phonetic: {
    id: 'ur_phonetic',
    nameEn: 'Urdu Phonetic',
    namePs: 'اردو فونیټیک',
    nameUr: 'اردو فونیٹک',
    dir: 'rtl',
    descriptionEn: 'Sound-based Urdu layout matching English keys (a→ا, b→ب, p→پ, s→س).',
    descriptionPs: 'غږیز اردو کیبورډ چې د انګلیسي تورو سره برابر دی (a→ا، b→ب، p→پ).',
    descriptionUr: 'آواز پر مبنی مقبول اردو کی بورڈ (a→ا، b→ب، p→پ، s→س)۔',
    rows: buildRows(URDU_PHONETIC_MAP),
  },
  ur_windows: {
    id: 'ur_windows',
    nameEn: 'Urdu Windows',
    namePs: 'اردو وینډوز',
    nameUr: 'اردو ونڈوز',
    dir: 'rtl',
    descriptionEn: 'Official Windows Urdu layout designed for high-speed Urdu touch typing.',
    descriptionPs: 'د چټک اردو ټایپینګ لپاره د وینډوز معیاري اردو کیبورډ.',
    descriptionUr: 'تیز رفتار ٹچ ٹائپنگ کے لیے مائیکروسافٹ ونڈوز اردو لے آؤٹ۔',
    rows: buildRows(URDU_WINDOWS_MAP),
  },
};

export interface TargetKeyMatch {
  code: string;
  shift: boolean;
  finger: FingerId;
  key: KeyDefinition;
}

export function findKeyForChar(layoutId: LayoutId, char: string): TargetKeyMatch | null {
  const layout = KEYBOARD_LAYOUTS[layoutId];
  if (!char) return null;

  if (char === ' ') {
    const space = layout.rows[4]?.[0];
    return space ? { code: 'Space', shift: false, finger: 'thumb', key: space } : null;
  }

  // First prefer base match, then shift match (prioritizing home/alpha row order)
  const orderedRows = [layout.rows[2], layout.rows[1], layout.rows[3], layout.rows[0]];
  for (const row of orderedRows) {
    for (const key of row) {
      if (key.base === char) {
        return { code: key.code, shift: false, finger: key.finger, key };
      }
    }
  }
  for (const row of orderedRows) {
    for (const key of row) {
      if (key.shift === char) {
        return { code: key.code, shift: true, finger: key.finger, key };
      }
    }
  }
  return null;
}

export function mapPhysicalKeyToChar(
  layoutId: LayoutId,
  code: string,
  shiftPressed: boolean
): string | null {
  const layout = KEYBOARD_LAYOUTS[layoutId];
  if (code === 'Space') return ' ';
  for (const row of layout.rows) {
    for (const key of row) {
      if (key.code === code) {
        return shiftPressed ? key.shift : key.base;
      }
    }
  }
  return null;
}

export const FINGER_LABELS: Record<FingerId, { en: string; ps: string; ur: string; colorClass: string }> = {
  l_pinky: { en: 'Left Pinky', ps: 'کیڼه کوچنۍ ګوته', ur: 'بائیں چھوٹی انگلی', colorClass: 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300' },
  l_ring: { en: 'Left Ring', ps: 'کیڼه د ګوتې ګوته', ur: 'بائیں انگوٹھی والی انگلی', colorClass: 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300' },
  l_middle: { en: 'Left Middle', ps: 'کیڼه منځنۍ ګوته', ur: 'بائیں درمیانی انگلی', colorClass: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' },
  l_index: { en: 'Left Index', ps: 'کیڼه شهادت ګوته', ur: 'بائیں شہادت انگلی', colorClass: 'bg-sky-500/15 border-sky-500/40 text-sky-700 dark:text-sky-300' },
  thumb: { en: 'Thumb', ps: 'غټه ګوته', ur: 'انگوٹھا', colorClass: 'bg-slate-500/15 border-slate-500/40 text-slate-700 dark:text-slate-300' },
  r_index: { en: 'Right Index', ps: 'ښۍ شهادت ګوته', ur: 'دائیں شہادت انگلی', colorClass: 'bg-indigo-500/15 border-indigo-500/40 text-indigo-700 dark:text-indigo-300' },
  r_middle: { en: 'Right Middle', ps: 'ښۍ منځنۍ ګوته', ur: 'دائیں درمیانی انگلی', colorClass: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300' },
  r_ring: { en: 'Right Ring', ps: 'ښۍ د ګوتې ګوته', ur: 'دائیں انگوٹھی والی انگلی', colorClass: 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300' },
  r_pinky: { en: 'Right Pinky', ps: 'ښۍ کوچنۍ ګوته', ur: 'دائیں چھوٹی انگلی', colorClass: 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300' },
};
