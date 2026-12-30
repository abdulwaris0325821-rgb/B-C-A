import type { LanguageCode } from '../types/typing';

export interface UiStrings {
  dir: 'ltr' | 'rtl';
  brandShort: string;
  brandFull: string;
  heroTitle: string;
  heroSubtitle: string;
  navPractice: string;
  navLessons: string;
  navProgress: string;
  navLeaderboard: string;
  navSettings: string;
  signIn: string;
  signOut: string;
  signingIn: string;
  wpm: string;
  rawWpm: string;
  cpm: string;
  accuracy: string;
  errors: string;
  time: string;
  bestWpm: string;
  totalSessions: string;
  progressLabel: string;
  modeLesson: string;
  modeTimed: string;
  modeCustom: string;
  typingLangLabel: string;
  keyboardLayoutLabel: string;
  inputModeBuiltIn: string;
  inputModeNative: string;
  scriptStyleLabel: string;
  scriptNaskh: string;
  scriptNastaliq: string;
  showKeyboard: string;
  hideKeyboard: string;
  soundOn: string;
  soundOff: string;
  restart: string;
  nextLesson: string;
  startCustom: string;
  customPlaceholder: string;
  typeHerePrompt: string;
  clickToFocus: string;
  nextKeyLabel: string;
  shiftHint: string;
  fingerHint: string;
  sessionComplete: string;
  printCertificate: string;
  practiceAgain: string;
  weakKeysTitle: string;
  noWeakKeys: string;
  liveChartTitle: string;
  lessonsTitle: string;
  lessonsSubtitle: string;
  startLesson: string;
  allCategories: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  progressTitle: string;
  progressSubtitle: string;
  noSessionsYet: string;
  signInToSync: string;
  localModeNote: string;
  cloudSyncedNote: string;
  recentSessions: string;
  speedTrend: string;
  deleteLabel: string;
  leaderboardTitle: string;
  leaderboardSubtitle: string;
  leaderboardEmpty: string;
  leaderboardSignInHint: string;
  rankCol: string;
  studentCol: string;
  langCol: string;
  sessionsCol: string;
  settingsTitle: string;
  settingsSubtitle: string;
  siteNameLabel: string;
  displayNameLabel: string;
  saveChanges: string;
  savedMsg: string;
  devicesTitle: string;
  devicesDesc: string;
  databaseTitle: string;
  databaseDesc: string;
  authTitle: string;
  authDesc: string;
  deployTitle: string;
  deployDesc: string;
  certSubtitle: string;
  certAwardedTo: string;
  certStatement: string;
  certDate: string;
  certSignature: string;
}

export const UI_STRINGS: Record<LanguageCode, UiStrings> = {
  en: {
    dir: 'ltr',
    brandShort: 'Burhan Academy',
    brandFull: 'Burhan Computer Academy Pishin',
    heroTitle: 'Multilingual Typing Studio',
    heroSubtitle: 'Master Pashto (RTL Unicode), English (QWERTY), and Urdu (Phonetic & Windows) with real-time finger guidance and speed analytics.',
    navPractice: 'Practice',
    navLessons: 'Lessons',
    navProgress: 'Progress',
    navLeaderboard: 'Rankings',
    navSettings: 'Settings',
    signIn: 'Sign in',
    signOut: 'Sign out',
    signingIn: 'Signing in…',
    wpm: 'WPM',
    rawWpm: 'Raw',
    cpm: 'CPM',
    accuracy: 'Accuracy',
    errors: 'Errors',
    time: 'Time',
    bestWpm: 'Best WPM',
    totalSessions: 'Sessions',
    progressLabel: 'Progress',
    modeLesson: 'Lesson',
    modeTimed: 'Timed Test',
    modeCustom: 'Custom Text',
    typingLangLabel: 'Language',
    keyboardLayoutLabel: 'Layout',
    inputModeBuiltIn: 'Built-in Layout',
    inputModeNative: 'OS Keyboard',
    scriptStyleLabel: 'Urdu Font',
    scriptNaskh: 'Naskh',
    scriptNastaliq: 'Nastaliq',
    showKeyboard: 'Keyboard On',
    hideKeyboard: 'Keyboard Off',
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
    restart: 'Restart',
    nextLesson: 'Next Lesson',
    startCustom: 'Start Practice',
    customPlaceholder: 'Paste or type any Pashto, English, or Urdu paragraph here…',
    typeHerePrompt: 'Start typing — timer begins on your first keystroke.',
    clickToFocus: 'Click here to resume typing',
    nextKeyLabel: 'Next key',
    shiftHint: 'Hold Shift',
    fingerHint: 'Finger',
    sessionComplete: 'Session Complete',
    printCertificate: 'Print Certificate',
    practiceAgain: 'Try Again',
    weakKeysTitle: 'Keys to Practice',
    noWeakKeys: 'Clean run with zero key mistakes.',
    liveChartTitle: 'Speed & Accuracy Curve',
    lessonsTitle: 'Structured Typing Lessons',
    lessonsSubtitle: 'Follow progressive drills across Pashto Unicode, English QWERTY, and Urdu layouts.',
    startLesson: 'Start Drill',
    allCategories: 'All',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    progressTitle: 'Your Progress & Records',
    progressSubtitle: 'Track speed growth, accuracy trends, and sessions across all three languages.',
    noSessionsYet: 'Complete your first typing session to unlock charts and history.',
    signInToSync: 'Sign in with Google to save progress in Firebase across all devices.',
    localModeNote: 'Saved locally on this device',
    cloudSyncedNote: 'Synced with Firebase Cloud',
    recentSessions: 'Recent Sessions',
    speedTrend: 'WPM Trend',
    deleteLabel: 'Delete',
    leaderboardTitle: 'Academy Rankings',
    leaderboardSubtitle: 'Top verified typing scores across Burhan Computer Academy students.',
    leaderboardEmpty: 'No public rankings recorded yet. Finish a test while signed in to appear first.',
    leaderboardSignInHint: 'Sign in with Google to view live academy rankings and submit your best score.',
    rankCol: 'Rank',
    studentCol: 'Student',
    langCol: 'Language',
    sessionsCol: 'Tests',
    settingsTitle: 'Project Configuration',
    settingsSubtitle: 'Manage profile preferences and review platform device, database, login, and deployment setup.',
    siteNameLabel: 'Academy Platform Name',
    displayNameLabel: 'Student Name (used on certificates & rankings)',
    saveChanges: 'Save Settings',
    savedMsg: 'Saved successfully',
    devicesTitle: 'Supported Devices',
    devicesDesc: 'Responsive web app for Desktop, Laptop, Tablet, and Mobile browsers with clickable virtual keys for touch screens.',
    databaseTitle: 'Cloud Database',
    databaseDesc: 'Firebase Firestore persists user profiles, immutable session history, preferences, and zero-PII rankings.',
    authTitle: 'Login System',
    authDesc: 'Firebase Google Sign-In secures accounts with owner-only security rules for private profile data.',
    deployTitle: 'GitHub & Vercel Ready',
    deployDesc: 'Includes vercel.json SPA rewrites and a GitHub Actions CI workflow for automated lint and Vite production builds.',
    certSubtitle: 'Certificate of Typing Proficiency',
    certAwardedTo: 'This certifies that',
    certStatement: 'has successfully demonstrated multilingual touch-typing fluency at Burhan Computer Academy Pishin.',
    certDate: 'Date Issued',
    certSignature: 'Academy Director',
  },
  ps: {
    dir: 'rtl',
    brandShort: 'برهان اکاډمي',
    brandFull: 'برهان کمپیوټر اکاډمي پښین',
    heroTitle: 'د درې ژبو د ټایپینګ سټوډیو',
    heroSubtitle: 'په پښتو (RTL یونی‌کوډ)، انګلیسي (QWERTY) او اردو (فونیټیک او وینډوز) کې د ژوندۍ لارښوونې او سرعت تحلیل سره تمرین وکړئ.',
    navPractice: 'تمرین',
    navLessons: 'درسونه',
    navProgress: 'پرمختګ',
    navLeaderboard: 'درجه‌بندي',
    navSettings: 'تنظیمات',
    signIn: 'ننوتل',
    signOut: 'وتل',
    signingIn: 'ننوتل روان دي…',
    wpm: 'سرعت (WPM)',
    rawWpm: 'خام سرعت',
    cpm: 'توري/دقیقه',
    accuracy: 'دقت',
    errors: 'غلطۍ',
    time: 'وخت',
    bestWpm: 'لوړ سرعت',
    totalSessions: 'تمرینونه',
    progressLabel: 'بشپړ شوی',
    modeLesson: 'درس',
    modeTimed: 'وختي ازموینه',
    modeCustom: 'خپل متن',
    typingLangLabel: 'ژبه',
    keyboardLayoutLabel: 'کیبورډ',
    inputModeBuiltIn: 'داخلي کیبورډ',
    inputModeNative: 'د سیسټم کیبورډ',
    scriptStyleLabel: 'د اردو لیکدود',
    scriptNaskh: 'نسخ',
    scriptNastaliq: 'نستعلیق',
    showKeyboard: 'کیبورډ ښکاره',
    hideKeyboard: 'کیبورډ پټ',
    soundOn: 'غږ فعال',
    soundOff: 'غږ بند',
    restart: 'بیا پیل',
    nextLesson: 'بل درس',
    startCustom: 'تمرین پیل کړئ',
    customPlaceholder: 'دلته خپل د پښتو، انګلیسي یا اردو متن ولیکئ یا پیسټ کړئ…',
    typeHerePrompt: 'ټایپینګ پیل کړئ — وخت به له لومړي توري سره پیل شي.',
    clickToFocus: 'د دوام لپاره دلته کلیک وکړئ',
    nextKeyLabel: 'بل توری',
    shiftHint: 'Shift ونیسئ',
    fingerHint: 'ګوته',
    sessionComplete: 'تمرین بشپړ شو',
    printCertificate: 'سند چاپ کړئ',
    practiceAgain: 'بیا هڅه وکړئ',
    weakKeysTitle: 'هغه توري چې ډېر تمرين غواړي',
    noWeakKeys: 'عالي! هېڅ غلطي ونه شوه.',
    liveChartTitle: 'د سرعت او دقت ګراف',
    lessonsTitle: 'منظم د ټایپینګ درسونه',
    lessonsSubtitle: 'د پښتو یونی‌کوډ، انګلیسي QWERTY او اردو کیبورډونو پرمختللي درسونه.',
    startLesson: 'درس پیل',
    allCategories: 'ټول',
    beginner: 'لومړنی',
    intermediate: 'منځنی',
    advanced: 'پرمختللی',
    progressTitle: 'ستاسو پرمختګ او ریکارډونه',
    progressSubtitle: 'په درې واړو ژبو کې خپل سرعت، دقت او پخواني تمرینونه وڅارئ.',
    noSessionsYet: 'د ګرافونو او تاریخچې لپاره خپل لومړنی تمرین بشپړ کړئ.',
    signInToSync: 'د Google له لارې ننوځئ ترڅو پرمختګ په Firebase کې خوندي شي.',
    localModeNote: 'په دې وسیله کې خوندي شوی',
    cloudSyncedNote: 'له Firebase سره همغږی شوی',
    recentSessions: 'وروستي تمرینونه',
    speedTrend: 'د سرعت بدلون',
    deleteLabel: 'ړنګول',
    leaderboardTitle: 'د اکاډمۍ درجه‌بندي',
    leaderboardSubtitle: 'د برهان کمپیوټر اکاډمۍ د زده کوونکو غوره سرعتونه.',
    leaderboardEmpty: 'تر اوسه ریکارډ نشته. ننوتل وکړئ او لومړۍ نمره ثبت کړئ.',
    leaderboardSignInHint: 'د درجه‌بندۍ لیدو او خپلې نومرې ثبتولو لپاره ننوځئ.',
    rankCol: 'درجه',
    studentCol: 'زده کوونکی',
    langCol: 'ژبه',
    sessionsCol: 'ازموینې',
    settingsTitle: 'د پروژې وروستي تنظیمات',
    settingsSubtitle: 'خپل معلومات، وسایل، ډېټابېس، د ننوتلو سیستم او د Vercel / GitHub چمتووالی وګورئ.',
    siteNameLabel: 'د ویب‌سایټ نوم',
    displayNameLabel: 'د زده کوونکي نوم (د سند او درجه‌بندۍ لپاره)',
    saveChanges: 'تنظیمات خوندي کړئ',
    savedMsg: 'په بریالیتوب خوندي شو',
    devicesTitle: '۱. په کومو وسایلو کې کار کوي؟',
    devicesDesc: 'په کمپیوټر، لیپټاپ، ټابلیټ او موبایل کې په بشپړ ډول کار کوي، د ټچ کیبورډ ملاتړ هم لري.',
    databaseTitle: '۲. ډېټابېس (Database)',
    databaseDesc: 'Firebase Firestore ستاسو پرمختګ، تمرینونه، تنظیمات او درجه‌بندي خوندي ساتي.',
    authTitle: '۳. د Login سیستم',
    authDesc: 'د Firebase Google Sign-In خوندي حسابونه او د مالک لپاره ځانګړي امنیتي قوانین.',
    deployTitle: 'د GitHub او Vercel چمتووالی',
    deployDesc: 'د vercel.json او GitHub Actions فایلونه شامل دي ترڅو په اسانۍ ډیپلوی شي.',
    certSubtitle: 'د ټایپینګ مهارت تصدیق‌نامه',
    certAwardedTo: 'تصدیق کیږي چې',
    certStatement: 'په برهان کمپیوټر اکاډمۍ پښین کې د درې ژبو د ټایپینګ مهارت په بریالیتوب ترلاسه کړی دی.',
    certDate: 'نېټه',
    certSignature: 'د اکاډمۍ مشر',
  },
  ur: {
    dir: 'rtl',
    brandShort: 'برہان اکیڈمی',
    brandFull: 'برہان کمپیوٹر اکیڈمی پشین',
    heroTitle: 'سہ لسانی ٹائپنگ اسٹوڈیو',
    heroSubtitle: 'پشتو (RTL یونیکوڈ)، انگریزی (QWERTY) اور اردو (فونیٹک اور ونڈوز) میں لائیو رہنمائی اور رفتار گراف کے ساتھ مشق کریں۔',
    navPractice: 'مشق',
    navLessons: 'اسباق',
    navProgress: 'ترقی',
    navLeaderboard: 'درجہ بندی',
    navSettings: 'ترتیبات',
    signIn: 'سائن ان',
    signOut: 'سائن آؤٹ',
    signingIn: 'سائن ان ہو رہا ہے…',
    wpm: 'رفتار (WPM)',
    rawWpm: 'خام رفتار',
    cpm: 'حروف/منٹ',
    accuracy: 'درستگی',
    errors: 'غلطیاں',
    time: 'وقت',
    bestWpm: 'بہترین رفتار',
    totalSessions: 'سیشنز',
    progressLabel: 'پیشرفت',
    modeLesson: 'سبق',
    modeTimed: 'وقتی ٹیسٹ',
    modeCustom: 'اپنا متن',
    typingLangLabel: 'زبان',
    keyboardLayoutLabel: 'کی بورڈ',
    inputModeBuiltIn: 'بلٹ اِن کی بورڈ',
    inputModeNative: 'سسٹم کی بورڈ',
    scriptStyleLabel: 'اردو رسم الخط',
    scriptNaskh: 'نسخ',
    scriptNastaliq: 'نستعلیق',
    showKeyboard: 'کی بورڈ دکھائیں',
    hideKeyboard: 'کی بورڈ چھپائیں',
    soundOn: 'آواز آن',
    soundOff: 'آواز بند',
    restart: 'دوبارہ شروع',
    nextLesson: 'اگلا سبق',
    startCustom: 'مشق شروع کریں',
    customPlaceholder: 'یہاں اپنا پشتو، انگریزی یا اردو پیراگراف لکھیں یا پیسٹ کریں…',
    typeHerePrompt: 'ٹائپنگ شروع کریں — ٹائمر پہلے حرف سے چلے گا۔',
    clickToFocus: 'جاری رکھنے کے لیے یہاں کلک کریں',
    nextKeyLabel: 'اگلی کلید',
    shiftHint: 'Shift دبائیں',
    fingerHint: 'انگلی',
    sessionComplete: 'سیشن مکمل ہوا',
    printCertificate: 'سرٹیفکیٹ پرنٹ کریں',
    practiceAgain: 'دوبارہ کوشش کریں',
    weakKeysTitle: 'زیادہ مشق کی محتاج کلیدیں',
    noWeakKeys: 'شاندار! کوئی غلطی نہیں ہوئی۔',
    liveChartTitle: 'رفتار اور درستگی گراف',
    lessonsTitle: 'منظم ٹائپنگ اسباق',
    lessonsSubtitle: 'پشتو یونیکوڈ، انگریزی QWERTY اور اردو لے آؤٹس کے مرحلہ وار اسباق۔',
    startLesson: 'سبق شروع کریں',
    allCategories: 'سب',
    beginner: 'ابتدائی',
    intermediate: 'درمیانہ',
    advanced: 'ایڈوانسڈ',
    progressTitle: 'آپ کی ترقی اور ریکارڈ',
    progressSubtitle: 'تینوں زبانوں میں اپنی رفتار، درستگی اور تاریخ دیکھیں۔',
    noSessionsYet: 'گراف اور تاریخ کے لیے اپنا پہلا سیشن مکمل کریں۔',
    signInToSync: 'Google سے سائن ان کریں تاکہ ترقی Firebase میں محفوظ رہے۔',
    localModeNote: 'اس ڈیوائس پر محفوظ ہے',
    cloudSyncedNote: 'Firebase سے مطابقت پذیر',
    recentSessions: 'حالیہ سیشنز',
    speedTrend: 'رفتار کا رجحان',
    deleteLabel: 'حذف کریں',
    leaderboardTitle: 'اکیڈمی درجہ بندی',
    leaderboardSubtitle: 'برہان کمپیوٹر اکیڈمی کے طلبہ کے بہترین اسکور۔',
    leaderboardEmpty: 'ابھی کوئی ریکارڈ نہیں۔ سائن ان ہو کر ٹیسٹ مکمل کریں۔',
    leaderboardSignInHint: 'درجہ بندی دیکھنے اور اسکور شامل کرنے کے لیے سائن ان کریں۔',
    rankCol: 'درجہ',
    studentCol: 'طالب علم',
    langCol: 'زبان',
    sessionsCol: 'ٹیسٹ',
    settingsTitle: 'پروجیکٹ کی ترتیبات',
    settingsSubtitle: 'اپنا نام، ڈیوائس سپورٹ، ڈیٹابیس، لاگ اِن سسٹم اور ڈپلائمنٹ تفصیلات۔',
    siteNameLabel: 'ویب سائٹ کا نام',
    displayNameLabel: 'طالب علم کا نام (سرٹیفکیٹ اور درجہ بندی کے لیے)',
    saveChanges: 'محفوظ کریں',
    savedMsg: 'کامیابی سے محفوظ ہوا',
    devicesTitle: 'دستیاب ڈیوائسز',
    devicesDesc: 'ڈیسک ٹاپ، لیپ ٹاپ، ٹیبلیٹ اور موبائل پر مکمل ریسپانسیو ویب ایپ۔',
    databaseTitle: 'ڈیٹابیس',
    databaseDesc: 'Firebase Firestore پروفائل، ٹیسٹ تاریخ اور درجہ بندی محفوظ کرتا ہے۔',
    authTitle: 'لاگ اِن سسٹم',
    authDesc: 'Firebase Google Sign-In محفوظ اکاؤنٹس اور پرائیویٹ رولز۔',
    deployTitle: 'GitHub اور Vercel ڈپلائمنٹ',
    deployDesc: 'vercel.json اور GitHub Actions ورک فلو پہلے سے تیار ہیں۔',
    certSubtitle: 'ٹائپنگ مہارت کا سرٹیفکیٹ',
    certAwardedTo: 'تصدیق کی جاتی ہے کہ',
    certStatement: 'نے برہان کمپیوٹر اکیڈمی پشین میں سہ لسانی ٹائپنگ مہارت کامیابی سے مکمل کی ہے۔',
    certDate: 'تاریخ',
    certSignature: 'ڈائریکٹر اکیڈمی',
  },
};
