// Translations need review by a native speaker.
// Needs native speaker review.

import { Face, StickerColor, ValidationError } from './cube/types';
import englishLocale from './locales/english.json';
import soraniLocale from './locales/sorani.json';
import badiniLocale from './locales/badini_arabic.json';

export type LanguageCode = 'sorani' | 'badini_arabic' | 'english';

export type LanguageConfig = {
  code: LanguageCode;
  label: string;
  dir: 'rtl' | 'ltr';
  script: 'arabic' | 'latin';
};

export const LANGUAGES: LanguageConfig[] = [
  { code: 'badini_arabic', label: 'Kurdish-Badini', dir: 'rtl', script: 'arabic' },
  { code: 'sorani', label: 'Kurdish-Sorani', dir: 'rtl', script: 'arabic' },
  { code: 'english', label: 'English', dir: 'ltr', script: 'latin' },
];

export type LessonKey =
  | 'basics'
  | 'whiteCross'
  | 'whiteCorners'
  | 'middleLayer'
  | 'yellowCross'
  | 'orientYellow'
  | 'positionCorners'
  | 'positionEdges';

export type AlgorithmCategory = 'beginner' | 'oll' | 'pll' | 'parity4x4';

export type TranslationKeys = {
  appName: string;
  languageLabel: string;
  languageSelector?: {
    title: string;
    options: Record<LanguageCode, { native: string; subtitle: string }>;
  };
  tabs: {
    cube: string;
    paint: string;
    timer: string;
  };
  nav: {
    home: string;
    solve: string;
    learn: string;
    algorithms: string;
    scramble: string;
    timer: string;
    settings: string;
    about: string;
    more: string;
    close: string;
  };
  solveTabs: {
    cube: string;
    paint: string;
    scan: string;
  };
  home: {
    title: string;
    subtitle: string;
    solveCardTitle: string;
    solveCardDesc: string;
    learnCardTitle: string;
    learnCardDesc: string;
    algorithmsCardTitle: string;
    algorithmsCardDesc: string;
    timerCardTitle: string;
    timerCardDesc: string;
    previewLabel: string;
  };
  cube: {
    sizeLabel: string;
    scramble: string;
    reset: string;
    solve: string;
    solving: string;
    comingSoon4x4: string;
    speedLabel: string;
    secondsPerMoveLabel: string;
    moveEverySeconds: string;
    manualMoves: string;
    outerMoves: string;
    innerMoves: string;
    scrambleLabel: string;
    dragHint: string;
    solvedBadge: string;
    solverError: string;
    verifyFailed: string;
  };
  player: {
    title: string;
    moveCount: string;
    stepOf: string;
    back: string;
    next: string;
    autoPlay: string;
    pause: string;
    completed: string;
  };
  paint: {
    title: string;
    instructions: string;
    instructions3d: string;
    mode3d: string;
    mode2d: string;
    focusFaceLabel: string;
    uploadFaceLabel: string;
    uploadPhoto: string;
    uploadPhotoHint: string;
    imageLoadError: string;
    paletteLabel: string;
    clearAll: string;
    solveCube: string;
    comingSoon4x4: string;
    fixedCenterNote: string;
    faces: Record<Face, string>;
    colors: Record<StickerColor, string>;
    errors: {
      incomplete: string;
      colorCount: string;
      invalidCenters: string;
      invalidCorner: string;
      duplicatePiece: string;
      invalidEdge: string;
      twistedCorner: string;
      flippedEdge: string;
      swappedPieces: string;
    };
  };
  scan: {
    title: string;
    subtitle: string;
    startCamera: string;
    stepProgress: string;
    holdFacePrompt: string;
    lightingTip: string;
    captureFace: string;
    retakeFace: string;
    switchToPaint: string;
    permissionDeniedTitle: string;
    permissionDeniedBody: string;
    noCameraBody: string;
    centerHint: string;
    goToReview: string;
    switchCamera: string;
    uploadPhoto: string;
    photoTip: string;
    tapStickerHint: string;
    orientation?: {
      rotateCube: string;
      transition: string;
      startWith: string;
      facesCamera: string;
      topDirection: string;
      bottomDirection: string;
    };
  };
  timer: {
    sizeLabel: string;
    scrambleLabel: string;
    nextScramble: string;
    inspectionToggle: string;
    kurdishDigitsToggle: string;
    hideTimeToggle: string;
    hiddenSolvingText: string;
    holdHint: string;
    holdMobileHint: string;
    ready: string;
    running: string;
    inspection: string;
    plusTwo: string;
    dnf: string;
    clearSession: string;
    noSolves: string;
    deleteSolve: string;
    stats: {
      best: string;
      worst: string;
      mean: string;
      ao5: string;
      ao12: string;
      count: string;
    };
  };
  scramblePage: {
    title: string;
    subtitle: string;
    sizeLabel: string;
    lengthLabel: string;
    generate: string;
    copy: string;
    copied: string;
    applyToCube: string;
    applyModeAnimated: string;
    applyModeInstant: string;
    customLabel: string;
    customPlaceholder: string;
    customHint: string;
    customApply: string;
    customEmptyError: string;
    customInvalidTokenError: string;
    historyTitle: string;
    historyEmpty: string;
    historyLoad: string;
  };
  learn: {
    title: string;
    subtitle: string;
    progressLabel: string;
    completedBadge: string;
    checkProgress: string;
    showExample: string;
    playMoves: string;
    playingMoves: string;
    resetCube: string;
    prevLesson: string;
    nextLesson: string;
    statusPass: string;
    statusFail: string;
    goalLabel: string;
    stepsLabel: string;
    algorithmLabel: string;
    guidesTitle: string;
    course?: {
      method: string;
      path: string;
      stageOf: string;
      goal: string;
      playAlgorithm: string;
      playingAlgorithm: string;
      resetStage: string;
      markComplete: string;
      previous: string;
      next: string;
      inspectHint: string;
    };
    lessons: Record<LessonKey, { title: string; goal: string; steps: string[] }>;
    guides: {
      g2x2: { title: string; goal: string; steps: string[] };
      g4x4: { title: string; goal: string; steps: string[] };
    };
  };
  algorithms: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    categories: Record<AlgorithmCategory, string>;
    countLabel: string;
    emptyState: string;
    play: string;
    playing: string;
    copy: string;
    copied: string;
    previewLabel: string;
    cubeStageTitle: string;
    resetCube: string;
    beginnerNames: Record<string, string>;
    parityNames: Record<string, string>;
  };
  settings: {
    title: string;
    subtitle: string;
    language: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    accent: string;
    accentGreen: string;
    accentRed: string;
    accentBlue: string;
    accentInk: string;
    cubeColors: string;
    colorsStandard: string;
    colorsColorblind: string;
    turnSpeed: string;
    reduceMotion: string;
    numerals: string;
    numeralsLatin: string;
    numeralsKurdish: string;
    timerGroup: string;
    timerInspection: string;
    timerHideTime: string;
    timerVibrate: string;
    dataGroup: string;
    resetEverything: string;
    resetDialogTitle: string;
    resetDialogBody: string;
    resetConfirm: string;
    resetCancel: string;
    resetNotice: string;
  };
  about: {
    title: string;
    description: string;
    privacyTitle: string;
    privacyBody: string;
    librariesTitle: string;
    versionLabel: string;
    versionValue: string;
    creatorLabel: string;
    creatorValue: string;
    contactLabel: string;
    contactValue: string;
  };
  moveDescriptions: {
    faces: Record<Face, string>;
    innerFaces: Record<Face, string>;
    wideFaces: Record<Face, string>;
    clockwise: string;
    counterClockwise: string;
    doubleTurn: string;
    wholeCube: string;
    middleSlice: string;
  };
};

export const TRANSLATIONS: Record<LanguageCode, TranslationKeys> = {
  sorani: {
    appName: 'Kurdish Cube',
    languageLabel: 'زمان',
    tabs: {
      cube: 'شەشپاڵوو',
      paint: 'ڕەنگکردن',
      timer: 'کاتژمێر',
    },
    nav: {
      home: 'سەرەکی',
      solve: 'چارەسەر',
      learn: 'فێربوون',
      algorithms: 'ئەلگۆریتمەکان',
      scramble: 'تێکدان',
      timer: 'کاتژمێر',
      settings: 'ڕێکخستنەکان',
      about: 'دەربارە',
      more: 'زیاتر',
      close: 'داخستن',
    },
    solveTabs: {
      cube: 'شەشپاڵوو و چارەسەر',
      paint: 'ڕەنگکردن',
      scan: 'سکانی کامێرا',
    },
    home: {
      title: 'Kurdish Cube',
      subtitle: 'شەشپاڵووی سێ ڕەهەندی، چارەسەرکەر، فێربوون و کاتژمێری خێرا بە کوردی.',
      solveCardTitle: 'شەشپاڵووەکەم چارەسەر بکە',
      solveCardDesc: 'ڕەنگکردن یان تێکدان و بینینی هەنگاوەکانی چارەسەر بە سێ ڕەهەندی.',
      learnCardTitle: 'فێربوون',
      learnCardDesc: '٨ وانەی هەنگاو بە هەنگاو بۆ فێربوونی شەشپاڵووی ٣×٣.',
      algorithmsCardTitle: 'ئەلگۆریتمەکان',
      algorithmsCardDesc: 'سەرەتایی، OLL، PLL و پارییتی ٤×٤ لەگەڵ نمایشی جوڵە.',
      timerCardTitle: 'کاتژمێر',
      timerCardDesc: 'کاتژمێری WCA لەگەڵ Ao5، Ao12 و تۆماری دانیشتن.',
      previewLabel: 'پێشبینینی سێ ڕەهەندی',
    },
    cube: {
      sizeLabel: 'قەبارە',
      scramble: 'تێکدان',
      reset: 'ڕێکخستنەوە',
      solve: 'چارەسەرکردن',
      solving: 'چارەسەر دەکرێت...',
      comingSoon4x4: 'چارەسەرکردن (بەم زووانە)',
      speedLabel: 'خێرایی',
      secondsPerMoveLabel: 'خێرایی چارەسەری خۆکار (چرکە بۆ هەر جوڵەیەک)',
      moveEverySeconds: '١ جوڵە / {sec} چرکە',
      manualMoves: 'جوڵەکان',
      outerMoves: 'چینە دەرەکییەکان',
      innerMoves: 'چینە ناوەکییەکان',
      scrambleLabel: 'تێکدان',
      dragHint: 'بۆ سووڕاندنی شەشپاڵوو لە بۆشاییدا ڕابکێشە، بۆ جوڵاندنی چینەکان لەسەر شەشپاڵوو ڕابکێشە.',
      solvedBadge: 'چارەسەرکراوە',
      solverError: 'هەڵە لە چارەسەرکردندا ڕوویدا.',
      verifyFailed: 'پشکنینی چارەسەر سەرکەوتوو نەبوو.',
    },
    player: {
      title: 'هەنگاوەکانی چارەسەر',
      moveCount: 'ژمارەی جوڵەکان',
      stepOf: 'هەنگاو',
      back: 'پێشوو',
      next: 'دواتر',
      autoPlay: 'خۆکار',
      pause: 'وەستان',
      completed: 'چارەسەر تەواو بوو',
    },
    paint: {
      title: 'ڕەنگکردنی شەشپاڵوو',
      instructions: 'ڕەنگێک هەڵبژێرە و کرتە لە خانەکان بکە بۆ ڕەنگکردن.',
      instructions3d: 'ڕابکێشە بۆ سووڕاندنی شەشپاڵوو، ڕەنگێک هەڵبژێرە و کرتە لە خانەکانی سەر ٣ ڕەهەندی بکە.',
      mode3d: 'شەشپاڵووی ٣D',
      mode2d: 'تۆڕی ٢D',
      focusFaceLabel: 'پیشاندانی خێرای ڕوو:',
      uploadFaceLabel: 'وێنەی ئەم ڕووە بار بکە:',
      uploadPhoto: 'هەڵبژاردنی وێنە',
      uploadPhotoHint: 'وێنەی ڕووەکە بە ڕاستی و لە ناوەڕاست بگرە.',
      imageLoadError: 'نەتوانرا وێنەکە بخوێندرێتەوە. تکایە وێنەیەکی تر هەڵبژێرە.',
      paletteLabel: 'ڕەنگەکان',
      clearAll: 'سڕینەوەی هەمووی',
      solveCube: 'ئەم شەشپاڵووە چارەسەر بکە',
      comingSoon4x4: 'چارەسەرکردن (بەم زووانە)',
      fixedCenterNote: 'ناوەڕاستە جێگیرەکان لە ٣×٣ ناگۆڕدرێن.',
      faces: {
        U: 'سەرەوە (U)',
        D: 'خوارەوە (D)',
        L: 'چەپ (L)',
        R: 'ڕاست (R)',
        F: 'پێشەوە (F)',
        B: 'پشتەوە (B)',
      },
      colors: {
        W: 'سپی',
        Y: 'زەرد',
        G: 'سەوز',
        B: 'شین',
        R: 'سوور',
        O: 'پرتەقاڵی',
      },
      errors: {
        incomplete: 'تکایە هەموو خانەکان ڕەنگ بکە پێش چارەسەرکردن.',
        colorCount: 'ڕەنگی {color} دەبێت {expected} دانە بێت، ئێستا {actual} دانەیە.',
        invalidCenters: 'ناوەڕاستەکان دەبێت شەش ڕەنگی جیاواز بن.',
        invalidCorner: 'گۆشەیەکی نادروست هەیە کە پارچەی ڕاستەقینە نییە.',
        duplicatePiece: 'پارچەیەکی دووبارە هەیە؛ دڵنیابە لە ڕەنگی گۆشە و قەراغەکان.',
        invalidEdge: 'قەراغێکی نادروست هەیە کە پارچەی ڕاستەقینە نییە.',
        twistedCorner: 'ئەم شەشپاڵووە چارەسەر ناکرێت: گۆشەیەک بادراوە.',
        flippedEdge: 'ئەم شەشپاڵووە چارەسەر ناکرێت: قەراغێک هەڵگەڕاوەتەوە.',
        swappedPieces: 'ئەم شەشپاڵووە چارەسەر ناکرێت: دوو پارچە شوێنیان گۆڕاوە.',
      },
    },
    scan: {
      title: 'سکانی کامێرا',
      subtitle: 'شەش ڕووی شەشپاڵووەکە بە کامێرا بگرە، پاشان لە شاشەی ڕەنگکردن پێداچوونەوەی بکە.',
      startCamera: 'کردنەوەی کامێرا',
      stepProgress: 'ڕووی {current} لە {total}',
      holdFacePrompt: 'ڕووی {face} بەرامبەر چوارچێوەکە ڕابگرە.',
      lightingTip: 'ئامۆژگاری: ڕووناکی یەکسان بەکاربهێنە و لە بریسکە دوور بکەوەرەوە.',
      captureFace: 'گرتنی ئەم ڕووە',
      retakeFace: 'دووبارە گرتنی ڕوو',
      switchToPaint: 'چوون بۆ ڕەنگکردنی دەستی',
      permissionDeniedTitle: 'دەستڕاگەیشتن بە کامێرا نییە',
      permissionDeniedBody: 'مۆڵەتی کامێرا ڕەتکرایەوە یان کامێرا بەردەست نییە. دەتوانیت ڕاستەوخۆ بە شێوەی ڕەنگکردن بەردەوام بیت.',
      noCameraBody: 'کامێرا لەم ئامێرەدا نەدۆزرایەوە.',
      centerHint: 'لە ٣×٣ ڕەنگی ناوەڕاستەکان خۆکار ڕێکدەخرێن.',
      goToReview: 'پێداچوونەوە و چارەسەرکردن',
      switchCamera: 'گۆڕینی کامێرا',
      uploadPhoto: 'وێنە بگرە یان هەڵبژێرە',
      photoTip: 'ئەگەر کامێرای ڕاستەوخۆ نەکرایەوە، وێنەی هەر ڕوویەک لێرە بگرە یان هەڵیبژێرە.',
      tapStickerHint: 'دەتوانیت کرتە لە خانەکانی پێشبینی بکەیت بۆ گۆڕینی ڕەنگەکان.',
    },
    timer: {
      sizeLabel: 'قەبارە',
      scrambleLabel: 'تێکدان',
      nextScramble: 'تێکدانی نوێ',
      inspectionToggle: 'پشکنینی ١٥ چرکە',
      kurdishDigitsToggle: 'ژمارەی کوردی',
      hideTimeToggle: 'شاردنەوەی کات لە کاتی کارکردندا',
      hiddenSolvingText: 'دەڕوات...',
      holdHint: 'Space بگرە تا سەوز دەبێت، پاشان بەریدە.',
      holdMobileHint: 'پەنجە لێرە ڕابگرە تا سەوز دەبێت، پاشان بەریدە.',
      ready: 'ئامادەیە',
      running: 'دەڕوات',
      inspection: 'پشکنین',
      plusTwo: '+2',
      dnf: 'DNF',
      clearSession: 'سڕینەوەی کۆمەڵە',
      noSolves: 'هێشتا هیچ تۆمارێک نییە.',
      deleteSolve: 'سڕینەوە',
      stats: {
        best: 'باشترین',
        worst: 'خراپترین',
        mean: 'تێکڕا',
        ao5: 'تێکڕای ٥',
        ao12: 'تێکڕای ١٢',
        count: 'ژمارە',
      },
    },
    scramblePage: {
      title: 'دروستکەری تێکدان',
      subtitle: 'تێکدانی پەسەندکراو دروست بکە، کۆپی بکە، یان بینووسە و لەسەر شەشپاڵوو تاقی بکەرەوە.',
      sizeLabel: 'قەبارەی شەشپاڵوو',
      lengthLabel: 'درێژی تێکدان',
      generate: 'دروستکردنی نوێ',
      copy: 'کۆپی',
      copied: 'کۆپی کرا',
      applyToCube: 'جێبەجێکردن لەسەر شەشپاڵوو',
      applyModeAnimated: 'بە جوڵەی هەنگاو بە هەنگاو',
      applyModeInstant: 'بە خێرایی (یەکسەر)',
      customLabel: 'تێکدانی دەستی',
      customPlaceholder: "نموونە: R U R' U2 F' L D2",
      customHint: "جوڵە ڕێگەپێدراوەکان: U D L R F B لەگەڵ ' و 2 (بۆ ٤×٤: Uw یان 2R).",
      customApply: 'جێبەجێکردن',
      customEmptyError: 'تکایە سەرەتا جوڵەکان بنووسە.',
      customInvalidTokenError: 'جوڵەی "{token}" بۆ ئەم قەبارەیە دروست نییە.',
      historyTitle: 'مێژووی ١٠ تێکدانی کۆتایی',
      historyEmpty: 'هێشتا مێژووی تێکدان بەتاڵە.',
      historyLoad: 'بارکردن',
    },
    learn: {
      title: 'فێربوونی شەشپاڵووی ٣×٣',
      subtitle: 'ڕێبازی چین بە چین بە هەشت وانەی سادە لەگەڵ پشکنینی ڕاستەوخۆ.',
      progressLabel: 'پێشکەوتن',
      completedBadge: 'تەواوکراو',
      checkProgress: 'پشکنینی پێشکەوتنم',
      showExample: 'نموونە پیشان بدە',
      playMoves: 'لێدانی جوڵەکان',
      playingMoves: 'لێدەدرێت...',
      resetCube: 'ڕێکخستنەوەی شەشپاڵوو',
      prevLesson: 'وانەی پێشوو',
      nextLesson: 'وانەی دواتر',
      statusPass: 'ئافەرین! ئەم هەنگاوە لەسەر شەشپاڵووەکە تەواو بووە.',
      statusFail: 'هێشتا تەواو نەبووە. دووبارە جوڵەکان تاقی بکەرەوە و بپشکنە.',
      goalLabel: 'ئامانج',
      stepsLabel: 'هەنگاوەکان',
      algorithmLabel: 'ئەلگۆریتمی پێویست',
      guidesTitle: 'ڕێنمایی قەبارەکانی تر',
      lessons: {
        basics: {
          title: '١. بنەمای شەشپاڵوو و هێماکان',
          goal: 'ناسینی ڕووەکان و جوڵەکانی کاتژمێر و پێچەوانە و گەڕانەوە بۆ دۆخی ڕێک.',
          steps: [
            'هەر ڕوویەک ناوێکی هەیە: U سەرەوە، D خوارەوە، R ڕاست، L چەپ، F پێشەوە، B پشتەوە.',
            "پیتێک بە تەنیا واتە ٩٠ پلە بە ئاراستەی کاتژمێر، وەک R. پیتی ' واتە پێچەوانە، وەک R'.",
            'ژمارەی 2 واتە ١٨٠ پلە، وەک R2. پارچەکانی ناوەڕاست هەرگیز شوێنیان ناگۆڕن.',
            "ئەم چوار جوڵەیە ڕابکێشە: R U R' U' و سەرنج بدە چۆن دەگەڕێتەوە.",
          ],
        },
        whiteCross: {
          title: '٢. خاچی سپی',
          goal: 'دروستکردنی خاچێکی سپی لە سەرەوە بە شێوەیەک هەر قەراغێک لەگەڵ ناوەڕاستی لای خۆی هاوڕەنگ بێت.',
          steps: [
            'ناوەڕاستی سپی لە ڕووی سەرەوە (U) دابنێ.',
            'چوار پارچەی قەراغی سپی بدۆزەرەوە و بیانهێنە لای سەرەوە.',
            'دڵنیابە ڕەنگی دووەمی هەر قەراغێک لەگەڵ ناوەڕاستی F، R، B، L یەکدەگرێتەوە.',
            'ئەگەر قەراغێک هەڵگەڕاو بوو، جوڵەی نموونەکە بەکاربهێنە بۆ ڕاستکردنەوەی.',
          ],
        },
        whiteCorners: {
          title: '٣. گۆشە سپییەکان',
          goal: 'تەواوکردنی هەموو چینی یەکەم بە دانانی چوار گۆشەی سپی لە شوێنی دروست.',
          steps: [
            'گۆشەیەک بدۆزەرەوە کە ڕەنگی سپی تێدایە لە چینی خوارەوە.',
            'بە سووڕاندنی D، گۆشەکە بخەرە ژێر ئەو شوێنەی دەیەوێت بچێتە ناوی.',
            "جوڵەی دەستی ڕاست R' D' R D دووبارە بکەرەوە تا سپی دەکەوێتە سەرەوە.",
            'ئەمە بۆ هەر چوار گۆشە بکە تا چینی سەرەوە تەواو دەبێت.',
          ],
        },
        middleLayer: {
          title: '٤. قەراغەکانی چینی ناوەڕاست',
          goal: 'شەشپاڵوو هەڵبگێڕەوە (زەرد لە سەرەوە) و چوار قەراغی ناوەڕاست دابنێ.',
          steps: [
            'زەرد بخەرە سەرەوە (U) و سپی لە خوارەوە (D).',
            'قەراغێک لە چینی سەرەوە بدۆزەرەوە کە زەردی تێدا نەبێت و ڕەنگی پێشەوەی لەگەڵ ناوەڕاست هاوتا بکە.',
            "بۆ بردنی بۆ لای ڕاست: U R U' R' U' F' U F.",
            "بۆ بردنی بۆ لای چەپ: U' L' U L U F U' F'.",
          ],
        },
        yellowCross: {
          title: '٥. خاچی زەرد',
          goal: 'دروستکردنی خاچێکی زەرد لەسەر ڕووی سەرەوە (هێشتا هاوتاکردنی قەراغەکان پێویست نییە).',
          steps: [
            'ئەگەر خاڵێکی تەنها دەبینیت، ئەلگۆریتمەکە یەک جار لێبدە بۆ بینینی پیتی L.',
            'دەنگی L لە گۆشەی سەرەوە-چەپ دابنێ و دیسان لێیبدە بۆ هێڵی ئاسۆیی.',
            "هێڵەکە بە ئاسۆیی ڕابگرە و لێبدە: F R U R' U' F'.",
          ],
        },
        orientYellow: {
          title: '٦. ڕێکخستنی ڕووی زەرد',
          goal: 'کردنی تەواوی ڕووی سەرەوە بە ڕەنگی زەرد بە بەکارهێنانی ئەلگۆریتمی Sune.',
          steps: [
            'ئەگەر شێوەی ماسی دەبینیت، سەری ماسییەکە لە گۆشەی پێشەوە-چەپ دابنێ.',
            "ئەلگۆریتمی Sune لێبدە: R U R' U R U2 R'.",
            'ئەگەر هێشتا هەموو زەرد نەبوو، دووبارە سەری ماسی یان گۆشەیەکی بەتاڵ ڕابگرە و دووبارەی بکەرەوە.',
          ],
        },
        positionCorners: {
          title: '٧. دانانی گۆشە زەردەکان لە شوێنی خۆیان',
          goal: 'بردنی چوار گۆشەی سەرەوە بۆ شوێنی دروستی نێوان سێ ناوەڕاستەکەیان.',
          steps: [
            'دوو گۆشەی هاوتای لەیەک ڕوو بدۆزەرەوە و بیخەرە ڕاست یان پێشەوە بەپێی پێویست.',
            "ئەلگۆریتمی Niklas لێبدە: U R U' L' U R' U' L.",
            'بە سووڕاندنی U گۆشەکان لەگەڵ ناوەڕاستەکانیان ڕێک بخە.',
          ],
        },
        positionEdges: {
          title: '٨. دانانی قەراغە زەردەکان و تەواوکردن',
          goal: 'گۆڕینی شوێنی سێ قەراغی کۆتایی و تەواوکردنی هەموو شەشپاڵووەکە.',
          steps: [
            'ئەگەر ڕوویەک تەواوە، لە پشتەوە (B) یان چەپەوە ڕایبگرە بەپێی ئەلگۆریتمەکە.',
            "ئەلگۆریتمی Ua لێبدە: R2 U R U R' U' R' U' R' U R'.",
            'دوای تەواوبوون سەیری پشکنینی پێشکەوتن بکە بۆ دڵنیابوون.',
          ],
        },
      },
      guides: {
        g2x2: {
          title: 'شەشپاڵووی ٢×٢ (هەمان ڕێباز، پارچەی کەمتر)',
          goal: 'تێگەیشتن لەوەی چۆن ڕێبازی ٣×٣ ڕاستەوخۆ لە ٢×٢ جێبەجێ دەکرێت بەبێ قەراغ و ناوەڕاست.',
          steps: [
            'لە ٢×٢ تەنها گۆشە هەیە، بۆیە هەنگاوەکانی خاچ و چینی ناوەڕاست لادەچن.',
            '١) گۆشە سپییەکان لە خوارەوە دروست بکە وەک وانەی ٣.',
            '٢) ڕووی زەرد بە Sune ڕێک بخە وەک وانەی ٦.',
            '٣) گۆشەکانی کۆتایی بە ئەلگۆریتمی T یان Niklas جێگیر بکە.',
          ],
        },
        g4x4: {
          title: 'شەشپاڵووی ٤×٤ (کورتەی ڕێبازی کەمکردنەوە)',
          goal: 'ناسینی هەنگاوە سەرەکییەکانی ٤×٤: ناوەڕاستەکان، قەراغەکان، ٣×٣، و پارییتی.',
          steps: [
            '١) ناوەڕاستەکان: چوار چوارگۆشەی ناوەڕاستی هەر ڕوویەک پێکەوە کۆبکەرەوە.',
            '٢) جووتکردنی قەراغەکان: هەر دوو پارچەی قەراغی هاوشێوە پێکەوە ببەستە.',
            '٣) وەک ٣×٣ چارەسەر بکە تەنها بە جوڵە دەرەکییەکان.',
            '٤) پارییتی: هەندێک جار یەک قەراغ هەڵگەڕاوەتەوە یان دوو قەراغ شوێنیان گۆڕاوە — جوڵەی نموونەکە چارەسەری دەکات.',
          ],
        },
      },
    },
    algorithms: {
      title: 'کتێبخانەی ئەلگۆریتمەکان',
      subtitle: 'بگەڕێ، فلتەر بکە، و هەر ئەلگۆریتمێک ڕاستەوخۆ لەسەر شەشپاڵووی ٣ ڕەهەندی ببینە.',
      searchPlaceholder: 'گەڕان بە ناو یان جوڵە (بۆ نموونە: T-Perm یان R U)...',
      allCategories: 'هەموو',
      categories: {
        beginner: 'سەرەتایی',
        oll: 'OLL (٥٧ دۆخ)',
        pll: 'PLL (٢١ دۆخ)',
        parity4x4: 'پارییتی ٤×٤',
      },
      countLabel: '{count} ئەلگۆریتم',
      emptyState: 'هیچ ئەلگۆریتمێک نەدۆزرایەوە کە لەگەڵ گەڕانەکەت بگونجێت.',
      play: 'لێدان',
      playing: 'لێدەدرێت...',
      copy: 'کۆپی',
      copied: 'کۆپی کرا',
      previewLabel: 'پێشبینینی دۆخ',
      cubeStageTitle: 'نمایشی سێ ڕەهەندی',
      resetCube: 'ڕێکخستنەوە',
      beginnerNames: {
        'beg-sexy': 'جوڵەی ڕاست (Sexy Move)',
        'beg-left': 'جوڵەی چەپ',
        'beg-f2l-right': 'قەراغی ناوەڕاست بۆ ڕاست',
        'beg-f2l-left': 'قەراغی ناوەڕاست بۆ چەپ',
        'beg-ycross': 'خاچی زەرد (FRURUF)',
        'beg-sune': 'ڕێکخستنی زەرد (Sune)',
        'beg-niklas': 'جێگۆڕکێی گۆشەکان (Niklas)',
        'beg-uperm': 'جێگۆڕکێی قەراغەکان (Ua)',
      },
      parityNames: {
        'p4-oll': 'پارییتی OLL ی ٤×٤ (هەڵگەڕاندنی قەراغ)',
        'p4-pll-opp': 'پارییتی PLL ی ٤×٤ (دوو قەراغی بەرامبەر)',
        'p4-pll-adj': 'پارییتی PLL ی ٤×٤ (دوو قەراغی تەنیشت)',
      },
    },
    settings: {
      title: 'ڕێکخستنەکان',
      subtitle: 'هەموو گۆڕانکارییەکان دەستبەجێ جێبەجێ دەبن و لەسەر ئامێرەکەت پاشەکەوت دەکرێن.',
      language: 'زمان',
      theme: 'ڕووکار',
      themeLight: 'ڕووناک',
      themeDark: 'تاریک',
      themeSystem: 'سیستەم',
      accent: 'ڕەنگی سەرەکی',
      accentGreen: 'سەوز',
      accentRed: 'سوور',
      accentBlue: 'شین',
      accentInk: 'مەرەکەب',
      cubeColors: 'ڕەنگەکانی شەشپاڵوو',
      colorsStandard: 'ستاندارد',
      colorsColorblind: 'گونجاو بۆ کۆڕی ڕەنگ',
      turnSpeed: 'چرکە بۆ هەر جوڵەیەک (چارەسەری خۆکار)',
      reduceMotion: 'کەمکردنەوەی جوڵە',
      numerals: 'شێوازی ژمارە',
      numeralsLatin: 'لاتینی (123)',
      numeralsKurdish: 'کوردی (١٢٣)',
      timerGroup: 'بژاردەکانی کاتژمێر',
      timerInspection: 'پشکنینی ١٥ چرکە',
      timerHideTime: 'شاردنەوەی کات لە کاتی کارکردندا',
      timerVibrate: 'لەرزین لە مۆبایلدا',
      dataGroup: 'داتاکانم',
      resetEverything: 'سڕینەوە و ڕێکخستنەوەی هەموو شتێک',
      resetDialogTitle: 'دڵنیایت لە سڕینەوەی هەموو داتاکان؟',
      resetDialogBody: 'ئەم کردارە هەموو کاتەکانی تۆمارکراو، پێشکەوتنی فێربوون، مێژووی تێکدان و ڕێکخستنەکان دەسڕێتەوە.',
      resetConfirm: 'بەڵێ، هەمووی بسڕەوە',
      resetCancel: 'پاشگەزبوونەوە',
      resetNotice: 'هەموو داتاکان سڕدرانەوە و ڕێکخرانەوە.',
    },
    about: {
      title: 'دەربارەی Kurdish Cube',
      description: 'ئامرازێکی بێبەرامبەری سێ ڕەهەندییە بۆ شەشپاڵووی ڕوبیک بە هەردوو شێوەزاری سۆرانی و بادینی، لەگەڵ چارەسەرکەر، فێربوون، ئەلگۆریتمەکان و کاتژمێری خێرا.',
      privacyTitle: 'تایبەتمەندی و کارکردنی ناوخۆیی',
      privacyBody: 'هەموو ژمێریاری و پڕۆسەکانی شەشپاڵوو، کامێرا، چارەسەرکەر و پاشەکەوتکردن بە تەواوی لە ناو وێبگەڕی ئامێرەکەی خۆتدا جێبەجێ دەبن. هیچ داتایەک بۆ سێرڤەری دەرەکی نانێردرێت.',
      librariesTitle: 'کتێبخانە سەرچاوە کراوەکان',
      versionLabel: 'وەشان',
      versionValue: '2.0.0',
      creatorLabel: 'دروستکەر',
      creatorValue: '[YOUR NAME]',
      contactLabel: 'پەیوەندی',
      contactValue: '[CONTACT EMAIL]',
    },
    moveDescriptions: {
      faces: {
        U: 'ڕووی سەرەوە {dir} بسووڕێنە.',
        D: 'ڕووی خوارەوە {dir} بسووڕێنە.',
        L: 'ڕووی چەپ {dir} بسووڕێنە.',
        R: 'ڕووی ڕاست {dir} بسووڕێنە.',
        F: 'ڕووی پێشەوە {dir} بسووڕێنە.',
        B: 'ڕووی پشتەوە {dir} بسووڕێنە.',
      },
      innerFaces: {
        U: 'چینی ناوەوەی سەرەوە {dir} بسووڕێنە.',
        D: 'چینی ناوەوەی خوارەوە {dir} بسووڕێنە.',
        L: 'چینی ناوەوەی چەپ {dir} بسووڕێنە.',
        R: 'چینی ناوەوەی ڕاست {dir} بسووڕێنە.',
        F: 'چینی ناوەوەی پێشەوە {dir} بسووڕێنە.',
        B: 'چینی ناوەوەی پشتەوە {dir} بسووڕێنە.',
      },
      wideFaces: {
        U: 'دوو چینی سەرەوە {dir} بسووڕێنە.',
        D: 'دوو چینی خوارەوە {dir} بسووڕێنە.',
        L: 'دوو چینی چەپ {dir} بسووڕێنە.',
        R: 'دوو چینی ڕاست {dir} بسووڕێنە.',
        F: 'دوو چینی پێشەوە {dir} بسووڕێنە.',
        B: 'دوو چینی پشتەوە {dir} بسووڕێنە.',
      },
      clockwise: 'بە ئاراستەی کاتژمێر',
      counterClockwise: 'پێچەوانەی کاتژمێر',
      doubleTurn: 'دوو جار (١٨٠ پلە)',
      wholeCube: 'تەواوی شەشپاڵووەکە لەسەر تەوەری {axis} {dir} بسووڕێنە.',
      middleSlice: 'چینی ناوەڕاستی {slice} {dir} بسووڕێنە.',
    },
  },

  english: {
    appName: 'Kurdish Cube',
    languageLabel: 'Ziman',
    tabs: {
      cube: 'Şeşpalû',
      paint: 'Rengkirin',
      timer: 'Demjimêr',
    },
    nav: {
      home: 'Sereke',
      solve: 'Çareserî',
      learn: 'Fêrbûn',
      algorithms: 'Algorîtm',
      scramble: 'Têkdan',
      timer: 'Demjimêr',
      settings: 'Mîheng',
      about: 'Derbar',
      more: 'Zêdetir',
      close: 'Bigire',
    },
    solveTabs: {
      cube: 'Şeşpalû û Çareserî',
      paint: 'Rengkirin',
      scan: 'Skana Kamerayê',
    },
    home: {
      title: 'Kurdish Cube',
      subtitle: 'Şeşpalûya 3D, çareserker, dersên fêrbûnê û demjimêra lezgîn bi Kurdî.',
      solveCardTitle: 'Şeşpalûyê min çareser bike',
      solveCardDesc: 'Reng bike an têk bide û gavên çareseriyê li ser 3D bibîne.',
      learnCardTitle: 'Fêrbûn',
      learnCardDesc: '8 dersên gav bi gav ji bo fêrbûna şeşpalûya 3x3.',
      algorithmsCardTitle: 'Algorîtm',
      algorithmsCardDesc: 'Destpêkî, OLL, PLL û parîtiya 4x4 bi dîmenê livînê.',
      timerCardTitle: 'Demjimêr',
      timerCardDesc: 'Demjimêra WCA bi Ao5, Ao12 û dîroka rûniştinê.',
      previewLabel: 'Pêşdîtina 3D',
    },
    cube: {
      sizeLabel: 'Mezinahî',
      scramble: 'Têkdan',
      reset: 'Vegerandin',
      solve: 'Çareserkirin',
      solving: 'Tê çareserkirin...',
      comingSoon4x4: 'Çareserkirin (di nêzîk de)',
      speedLabel: 'Lez',
      secondsPerMoveLabel: 'Leza çareseriya xweber (çirke bo her livînekî)',
      moveEverySeconds: '1 livîn / {sec}s',
      manualMoves: 'Livîn',
      outerMoves: 'Tebeqeyên derve',
      innerMoves: 'Tebeqeyên hundir',
      scrambleLabel: 'Têkdan',
      dragHint: 'Ji bo zivirandina şeşpalûyê li valahiyê bikişîne, ji bo livandina tebeqeyan li ser şeşpalûyê bikişîne.',
      solvedBadge: 'Çareserkirî',
      solverError: 'Di çareserkirinê de şaşî çêbû.',
      verifyFailed: 'Piştrastkirina çareseriyê serneket.',
    },
    player: {
      title: 'Gavên çareseriyê',
      moveCount: 'Hejmara livînan',
      stepOf: 'Gav',
      back: 'Paşve',
      next: 'Pêşve',
      autoPlay: 'Xweber',
      pause: 'Rawestandin',
      completed: 'Çareserî temam bû',
    },
    paint: {
      title: 'Rengkirina şeşpalûyê',
      instructions: 'Rengekî hilbijêre û li ser çargoşeyan bitikîne da ku reng bikî.',
      instructions3d: 'Bikişîne da ku şeşpalûyê bizivirînî, rengekî hilbijêre û li ser çargoşeyên 3D bitikîne.',
      mode3d: 'Şeşpalûya 3D',
      mode2d: 'Tora 2D',
      focusFaceLabel: 'Dîtina lezgîn a rûyan:',
      uploadFaceLabel: 'Wêneyê vê rûyê bar bike:',
      uploadPhoto: 'Wêneyekê hilbijêre',
      uploadPhotoHint: 'Wêneyekî rûyê şeşpalûyê rasterast û li navendê bigire.',
      imageLoadError: 'Wêne nehat xwendin. Ji kerema xwe wêneyeke din hilbijêre.',
      paletteLabel: 'Reng',
      clearAll: 'Hemûyan jê bibe',
      solveCube: 'Vî şeşpalûyî çareser bike',
      comingSoon4x4: 'Çareserkirin (di nêzîk de)',
      fixedCenterNote: 'Navendên sabît di 3x3 de nayên guhertin.',
      faces: {
        U: 'Jor (U)',
        D: 'Jêr (D)',
        L: 'Çep (L)',
        R: 'Rast (R)',
        F: 'Pêş (F)',
        B: 'Paş (B)',
      },
      colors: {
        W: 'Spî',
        Y: 'Zer',
        G: 'Kesk',
        B: 'Şîn',
        R: 'Sor',
        O: 'Pirteqalî',
      },
      errors: {
        incomplete: 'Ji kerema xwe berî çareserkirinê hemû çargoşeyan reng bike.',
        colorCount: 'Divê rengê {color} {expected} hebe, niha {actual} e.',
        invalidCenters: 'Divê navend şeş rengên cuda bin.',
        invalidCorner: 'Goşeyekî şaş heye ku ne parçeyeke rast e.',
        duplicatePiece: 'Parçeyeke dubare heye; rengên goşe û kêlekan kontrol bike.',
        invalidEdge: 'Kêlekekî şaş heye ku ne parçeyeke rast e.',
        twistedCorner: 'Ev şeşpalû nayê çareserkirin: goşeyek hatiye badayîn.',
        flippedEdge: 'Ev şeşpalû nayê çareserkirin: kêlekek hatiye wergerandin.',
        swappedPieces: 'Ev şeşpalû nayê çareserkirin: cihê du parçeyan hatiye guhertin.',
      },
    },
    scan: {
      title: 'Skana Kamerayê',
      subtitle: 'Her şeş rûyên şeşpalûyê bi kamerayê bigire, paşê li ser ekrana rengkirinê kontrol bike.',
      startCamera: 'Kamerayê veke',
      stepProgress: 'Rûyê {current} ji {total}',
      holdFacePrompt: 'Rûyê {face} li ber çarçoveyê bigire.',
      lightingTip: 'Şîret: Ronahiyeke wekhev bi kar bîne û ji biriqînê dûr bikeve.',
      captureFace: 'Vî rûyî bigire',
      retakeFace: 'Dîsa bigire',
      switchToPaint: 'Derbasî rengkirina destî bibe',
      permissionDeniedTitle: 'Destûra kamerayê tune ye',
      permissionDeniedBody: 'Destûra kamerayê hate redkirin an kamera ne berdest e. Tu dikarî bi rengkirina destî berdewam bikî.',
      noCameraBody: 'Li ser vê cîhazê kamera nehat dîtin.',
      centerHint: 'Ji bo 3x3 rengên navendan xweber tên hevsengkirin.',
      goToReview: 'Kontrol bike û çareser bike',
      switchCamera: 'Kamerayê biguherîne',
      uploadPhoto: 'Wêne bigire an hilbijêre',
      photoTip: 'Heke kamera rasterast venebe, dikarî wêneyekî rûyê şeşpalûyê bar bikî.',
      tapStickerHint: 'Ji bo rastkirina şaşiyê li ser çargoşeyên pêşdîtinê bitikîne.',
    },
    timer: {
      sizeLabel: 'Mezinahî',
      scrambleLabel: 'Têkdan',
      nextScramble: 'Têkdana nû',
      inspectionToggle: 'Kontrola 15 çirkeyan',
      kurdishDigitsToggle: 'Hejmarên Kurdî',
      hideTimeToggle: 'Dema dimeşe demê veşêre',
      hiddenSolvingText: 'Dimeşe...',
      holdHint: 'Space bigire heta kesk bibe, paşê berde.',
      holdMobileHint: 'Li vir bitikîne û bigire heta kesk bibe, paşê berde.',
      ready: 'Amade ye',
      running: 'Dimeşe',
      inspection: 'Kontrol',
      plusTwo: '+2',
      dnf: 'DNF',
      clearSession: 'Komê paqij bike',
      noSolves: 'Hêj tu tomar tune ye.',
      deleteSolve: 'Jê bibe',
      stats: {
        best: 'Baştirîn',
        worst: 'Xirabtirîn',
        mean: 'Navînî',
        ao5: 'Navîniya 5',
        ao12: 'Navîniya 12',
        count: 'Hejmar',
      },
    },
    scramblePage: {
      title: 'Çêkerê Têkdanê',
      subtitle: 'Têkdana rast çêke, kopî bike, an binivîse û li ser şeşpalûyê biceribîne.',
      sizeLabel: 'Mezinahiya şeşpalûyê',
      lengthLabel: 'Dirêjahiya têkdanê',
      generate: 'Nû çêke',
      copy: 'Kopî bike',
      copied: 'Hat kopîkirin',
      applyToCube: 'Li ser şeşpalûyê pêk bîne',
      applyModeAnimated: 'Bi anîmasyona gav bi gav',
      applyModeInstant: 'Yekser (lezgîn)',
      customLabel: 'Têkdana taybet',
      customPlaceholder: "Mînak: R U R' U2 F' L D2",
      customHint: "Livînên qebûlkirî: U D L R F B bi ' û 2 (ji bo 4x4: Uw an 2R).",
      customApply: 'Bicih bîne',
      customEmptyError: 'Ji kerema xwe pêşî livînan binivîse.',
      customInvalidTokenError: 'Livîna "{token}" ji bo vê mezinahiyê ne rast e.',
      historyTitle: 'Dîroka 10 têkdanên dawîn',
      historyEmpty: 'Hêj dîroka têkdanê vala ye.',
      historyLoad: 'Bar bike',
    },
    learn: {
      title: 'Fêrbûna Şeşpalûya 3x3',
      subtitle: 'Rêbaza tebeqe bi tebeqe di heşt dersên kurt de bi kontrolkirina zindî.',
      progressLabel: 'Pêşketin',
      completedBadge: 'Temamkirî',
      checkProgress: 'Pêşketina min kontrol bike',
      showExample: 'Mînak nîşan bide',
      playMoves: 'Livînan bilîze',
      playingMoves: 'Tê lîstin...',
      resetCube: 'Şeşpalûyê vegerîne',
      prevLesson: 'Dersa berê',
      nextLesson: 'Dersa paşê',
      statusPass: 'Aferîn! Ev qonax li ser şeşpalûyê temam bû.',
      statusFail: 'Hêj temam nebûye. Livînan biceribîne û dîsa kontrol bike.',
      goalLabel: 'Armanc',
      stepsLabel: 'Gav',
      algorithmLabel: 'Algorîtmên pêwîst',
      guidesTitle: 'Rêberên mezinahiyên din',
      lessons: {
        basics: {
          title: '1. Bingehên şeşpalûyê û nîşan',
          goal: 'Fêrbûna navên rûyan, livînên li gorî demjimêrê û berevajî, û vegerandina rewşê.',
          steps: [
            'Her rû navê xwe heye: U Jor, D Jêr, R Rast, L Çep, F Pêş, B Paş.',
            "Tîpek bi tenê tê wateya 90 pile li gorî demjimêrê (weke R). Nîşana ' tê wateya berevajî (R').",
            'Hejmara 2 tê wateya 180 pile (weke R2). Navend tu carî cihê xwe naguherînin.',
            "Rêza R U R' U' bilîze û bibîne çawa şeşpalû vedigere.",
          ],
        },
        whiteCross: {
          title: '2. Xaçê Spî',
          goal: 'Çêkirina xaçê spî li ser rûyê jor ku her kêlek bi navenda kêleka xwe re hevreng be.',
          steps: [
            'Navenda spî li jor (U) bigire.',
            'Çar kêlekên spî bibîne û bîne tebeqeya jor.',
            'Piştrast be ku rengê duyemîn ê her kêlekî bi navenda F, R, B, L re hev bigire.',
            'Heke kêlekek wergeriyayî be, algorîtma mînakê bi kar bîne.',
          ],
        },
        whiteCorners: {
          title: '3. Goşeyên Spî',
          goal: 'Temamkirina tebeqeya yekem bi bicihkirina çar goşeyên spî.',
          steps: [
            'Goşeyekî ku spî tê de heye li tebeqeya jêr bibîne.',
            'Bi zivirandina D, wî goşeyî bixe bin cihê wî yê rast.',
            "R' D' R D dubare bike heta goşe rast bikeve jor.",
            'Ji bo hemû çar goşeyan wisa bike heta rûyê spî û kêlekan temam bibin.',
          ],
        },
        middleLayer: {
          title: '4. Kêlekên Tebeqeya Navîn',
          goal: 'Şeşpalûyê wergerîne (zer li jor) û çar kêlekên navîn bixe cihên wan.',
          steps: [
            'Zer bîne jor (U) û spî bîne jêr (D).',
            'Kêlekekî bê rengê zer li jor bibîne û rengê pêşiyê bi navendê re hev bigire.',
            "Ji bo birina aliyê rast: U R U' R' U' F' U F.",
            "Ji bo birina aliyê çep: U' L' U L U F U' F'.",
          ],
        },
        yellowCross: {
          title: '5. Xaçê Zer',
          goal: 'Çêkirina xaçê zer li rûyê jor (hêj ne hewce ye kêlek hev bigirin).',
          steps: [
            'Heke tenê xaleke zer li navendê heye, algorîtmê carekê bilîze da ku şiklê L bibînî.',
            'Şiklê L li goşeyê jor-çep bigire û dîsa bilîze da ku xêzek çêbibe.',
            "Xêzê ber bi çep û rast bigire û bilîze: F R U R' U' F'.",
          ],
        },
        orientYellow: {
          title: '6. Rastkirina Rûyê Zer',
          goal: 'Hemû çargoşeyên rûyê jor bikin zer bi rêya algorîtma Sune.',
          steps: [
            'Heke şiklê masî heye, serê masiyî li goşeyê pêş-çep bigire.',
            "Algorîtma Sune bilîze: R U R' U R U2 R'.",
            'Heke hewce be cara duyem dubare bike heta hemû rûyê jor zer bibe.',
          ],
        },
        positionCorners: {
          title: '7. Cihgîrkirina Goşeyên Zer',
          goal: 'Çar goşeyên jor bixin navbera sê navendên wan ên rast.',
          steps: [
            'Li du goşeyên ku bi heman alî re diguncin bigere.',
            "Algorîtma Niklas bilîze: U R U' L' U R' U' L.",
            'Di dawiyê de U bizivirîne da ku goşe li ser navendên xwe rûnin.',
          ],
        },
        positionEdges: {
          title: '8. Cihgîrkirina Kêlekên Zer û Dawî',
          goal: 'Sê kêlekên dawî bizivirîne û şeşpalûyê bi tevahî çareser bike.',
          steps: [
            'Rûyê temambûyî li paş (B) bigire.',
            "Algorîtma Ua bilîze: R2 U R U R' U' R' U' R' U R'.",
            'Kontrola pêşketinê bitikîne da ku serkeftinê piştrast bikî.',
          ],
        },
      },
      guides: {
        g2x2: {
          title: '2x2 (Heman rêbaz, parçeyên kêmtir)',
          goal: 'Fêrbûna çawaniya bikaranîna heman rêbaza 3x3 li ser 2x2.',
          steps: [
            'Di 2x2 de tenê goşe hene; gavên xaç û tebeqeya navîn tune ne.',
            '1) Çar goşeyên spî li jêr temam bike (weke dersa 3).',
            '2) Rûyê zer bi Sune zer bike (weke dersa 6).',
            '3) Goşeyên dawî bi Niklas an T-Perm bicih bike.',
          ],
        },
        g4x4: {
          title: '4x4 (Kurtaniya rêbaza kêmkirinê)',
          goal: 'Fêmkirina çar qonaxên 4x4: navend, kêlek, 3x3 û parîtî.',
          steps: [
            '1) Navend: Çar çargoşeyên navenda her rûyî bîne cem hev.',
            '2) Kêlek: Her du parçeyên kêlekên hevreng bi hev re girêbide.',
            '3) Weke 3x3 tenê bi livînên derve çareser bike.',
            '4) Parîtî: Heke kêlekek wergeriyayî be an du kêlek guherîbin, algorîtma parîtiyê bilîze.',
          ],
        },
      },
    },
    algorithms: {
      title: 'Pirtûkxaneya Algorîtman',
      subtitle: 'Bigere, fîltre bike û her algorîtmekî li ser şeşpalûya 3D bibîne.',
      searchPlaceholder: 'Bigere bi nav an livîn (mînak: T-Perm an R U)...',
      allCategories: 'Hemû',
      categories: {
        beginner: 'Destpêkî',
        oll: 'OLL (57 rewş)',
        pll: 'PLL (21 rewş)',
        parity4x4: 'Parîtiya 4x4',
      },
      countLabel: '{count} algorîtm',
      emptyState: 'Tu algorîtm nehat dîtin ku bi lêgerîna te re bigunce.',
      play: 'Bilîze',
      playing: 'Tê lîstin...',
      copy: 'Kopî bike',
      copied: 'Hat kopîkirin',
      previewLabel: 'Pêşdîtina rewşê',
      cubeStageTitle: 'Nîşandana 3D',
      resetCube: 'Vegerîne',
      beginnerNames: {
        'beg-sexy': 'Livîna Rast (Sexy Move)',
        'beg-left': 'Livîna Çep',
        'beg-f2l-right': 'Kêleka Navîn bo Rastê',
        'beg-f2l-left': 'Kêleka Navîn bo Çepê',
        'beg-ycross': 'Xaçê Zer (FRURUF)',
        'beg-sune': 'Rastkirina Zer (Sune)',
        'beg-niklas': 'Guhertina Goşeyan (Niklas)',
        'beg-uperm': 'Guhertina Kêlekan (Ua)',
      },
      parityNames: {
        'p4-oll': 'Parîtiya OLL a 4x4 (Wergerandina kêlekê)',
        'p4-pll-opp': 'Parîtiya PLL a 4x4 (Kêlekên hember)',
        'p4-pll-adj': 'Parîtiya PLL a 4x4 (Kêlekên kêlekê)',
      },
    },
    settings: {
      title: 'Mîheng',
      subtitle: 'Hemû guhertin yekser tên bicihkirin û li ser cîhaza te tên tomarkirin.',
      language: 'Ziman',
      theme: 'Rûkar',
      themeLight: 'Ronahî',
      themeDark: 'Tarî',
      themeSystem: 'Sîstem',
      accent: 'Rengê sereke',
      accentGreen: 'Kesk',
      accentRed: 'Sor',
      accentBlue: 'Şîn',
      accentInk: 'Reşê murekeb',
      cubeColors: 'Rengên şeşpalûyê',
      colorsStandard: 'Standard',
      colorsColorblind: 'Guncav ji bo rengkoran',
      turnSpeed: 'Çirke bo her livînekî (çareseriya xweber)',
      reduceMotion: 'Kêmkirina livînê',
      numerals: 'Hejmar',
      numeralsLatin: 'Latînî (123)',
      numeralsKurdish: 'Kurdî (١٢٣)',
      timerGroup: 'Vebijarkên Demjimêrê',
      timerInspection: 'Kontrola 15 çirkeyan',
      timerHideTime: 'Dema dimeşe demê veşêre',
      timerVibrate: 'Lerizîn li ser mobîlê',
      dataGroup: 'Daneyên min',
      resetEverything: 'Hemû tiştî vegerîne sifirê',
      resetDialogTitle: 'Tu piştrast î hemû daneyan jê bibî?',
      resetDialogBody: 'Ev ê hemû demên tomarkirî, pêşketina fêrbûnê, dîroka têkdanê û mîhengan jê bibe.',
      resetConfirm: 'Erê, hemûyan jê bibe',
      resetCancel: 'Betal bike',
      resetNotice: 'Hemû dane hatin jêbirin û vegerandin.',
    },
    about: {
      title: 'Derbarê Kurdish Cube',
      description: 'Amrazeke bêpere ya şeşpalûya Rubik a 3D bi Kurdî (Soranî û Badînî), bi çareserker, fêrbûn, algorîtm û demjimêra lezgîn.',
      privacyTitle: 'Nepenî û xebitandina xwecihî',
      privacyBody: 'Hemû hesabkirinên şeşpalûyê, kamera, çareserker û tomarkirin bi tevahî di nav geroka te de pêk tên. Tu dane bo derve nayên şandin.',
      librariesTitle: 'Pirtûkxaneyên çavkanî vekirî',
      versionLabel: 'Guherto',
      versionValue: '2.0.0',
      creatorLabel: 'Çêker',
      creatorValue: '[YOUR NAME]',
      contactLabel: 'Têkilî',
      contactValue: '[CONTACT EMAIL]',
    },
    moveDescriptions: {
      faces: {
        U: 'Rûyê jor {dir} bizivirîne.',
        D: 'Rûyê jêr {dir} bizivirîne.',
        L: 'Rûyê çep {dir} bizivirîne.',
        R: 'Rûyê rast {dir} bizivirîne.',
        F: 'Rûyê pêş {dir} bizivirîne.',
        B: 'Rûyê paş {dir} bizivirîne.',
      },
      innerFaces: {
        U: 'Tebeqeya hundir a jor {dir} bizivirîne.',
        D: 'Tebeqeya hundir a jêr {dir} bizivirîne.',
        L: 'Tebeqeya hundir a çep {dir} bizivirîne.',
        R: 'Tebeqeya hundir a rast {dir} bizivirîne.',
        F: 'Tebeqeya hundir a pêş {dir} bizivirîne.',
        B: 'Tebeqeya hundir a paş {dir} bizivirîne.',
      },
      wideFaces: {
        U: 'Du tebeqeyên jor {dir} bizivirîne.',
        D: 'Du tebeqeyên jêr {dir} bizivirîne.',
        L: 'Du tebeqeyên çep {dir} bizivirîne.',
        R: 'Du tebeqeyên rast {dir} bizivirîne.',
        F: 'Du tebeqeyên pêş {dir} bizivirîne.',
        B: 'Du tebeqeyên paş {dir} bizivirîne.',
      },
      clockwise: 'li gorî demjimêrê',
      counterClockwise: 'berevajî demjimêrê',
      doubleTurn: 'du caran (180 pile)',
      wholeCube: 'Hemû şeşpalûyê li ser tewereya {axis} {dir} bizivirîne.',
      middleSlice: 'Tebeqeya navîn a {slice} {dir} bizivirîne.',
    },
  },

  badini_arabic: {
    appName: 'Kurdish Cube',
    languageLabel: 'زمان',
    tabs: {
      cube: 'شەشپاڵوو',
      paint: 'ڕەنگکرن',
      timer: 'دەمژمێر',
    },
    nav: {
      home: 'سەرەکی',
      solve: 'چارەسەر',
      learn: 'فێربوون',
      algorithms: 'ئەلگۆریتم',
      scramble: 'تێکدان',
      timer: 'دەمژمێر',
      settings: 'ڕێکخستن',
      about: 'دەربارە',
      more: 'زێدەتر',
      close: 'بگرە',
    },
    solveTabs: {
      cube: 'شەشپاڵوو و چارەسەر',
      paint: 'ڕەنگکرن',
      scan: 'سکانا کامێرایێ',
    },
    home: {
      title: 'Kurdish Cube',
      subtitle: 'شەشپاڵووا سێ ڕەهەندی، چارەسەرکەر، فێربوون و دەمژمێرا لەزگین ب کوردی.',
      solveCardTitle: 'شەشپاڵوویا من چارەسەر بکە',
      solveCardDesc: 'ڕەنگکرن یان تێکدان و دیتنا پێنگاڤێن چارەسەریێ ب ٣D.',
      learnCardTitle: 'فێربوون',
      learnCardDesc: '٨ دەرسێن پێنگاڤ ب پێنگاڤ بۆ فێربوونا شەشپاڵوویا ٣×٣.',
      algorithmsCardTitle: 'ئەلگۆریتم',
      algorithmsCardDesc: 'دەستپێکی، OLL، PLL و پارییتیا ٤×٤ دگەل نیشاندانا لڤینان.',
      timerCardTitle: 'دەمژمێر',
      timerCardDesc: 'دەمژمێرا WCA دگەل Ao5، Ao12 و تۆمارا ڕوونشتنێ.',
      previewLabel: 'پێشدیتنا ٣D',
    },
    cube: {
      sizeLabel: 'قەبارە',
      scramble: 'تێکدان',
      reset: 'زڤراندن',
      solve: 'چارەسەرکرن',
      solving: 'چارەسەر دبیت...',
      comingSoon4x4: 'چارەسەرکرن (ل نێزیک)',
      speedLabel: 'لەزاتی',
      secondsPerMoveLabel: 'لەزاتیا چارەسەرکرنا خۆکار (چرکە بۆ هەر لڤینەکێ)',
      moveEverySeconds: '١ لڤین / {sec} چرکە',
      manualMoves: 'لڤین',
      outerMoves: 'تەبەقێن دەرڤە',
      innerMoves: 'تەبەقێن ناڤدا',
      scrambleLabel: 'تێکدان',
      dragHint: 'بۆ زڤراندنا شەشپاڵوویێ ل ڤاڵاهیێ بکێشە، بۆ لڤاندنا تەبەقان ل سەر شەشپاڵوویێ بکێشە.',
      solvedBadge: 'چارەسەرکری',
      solverError: 'د چارەسەرکرنێ دا شاشی چێبوو.',
      verifyFailed: 'پشتراستکرنا چارەسەریێ سەرنەکەت.',
    },
    player: {
      title: 'پێنگاڤێن چارەسەریێ',
      moveCount: 'ژمارا لڤینان',
      stepOf: 'پێنگاڤ',
      back: 'پاشڤە',
      next: 'پێشڤە',
      autoPlay: 'خۆکار',
      pause: 'ڕاوەستاندن',
      completed: 'چارەسەری تەمام بوو',
    },
    paint: {
      title: 'ڕەنگکرنا شەشپاڵوویێ',
      instructions: 'ڕەنگەکی هەلبژێرە و ل سەر چارگۆشەیان بدە دا کو ڕەنگ بکەی.',
      instructions3d: 'بکێشە بۆ زڤراندنا شەشپاڵوویێ، ڕەنگەکی هەلبژێرە و ل سەر چارگۆشەیێن ٣D بدە.',
      mode3d: 'شەشپاڵوویا ٣D',
      mode2d: 'تۆڕا ٢D',
      focusFaceLabel: 'دیتنا لەزگین یا ڕوویان:',
      uploadFaceLabel: 'وێنەی ڤی ڕوویی بار بکە:',
      uploadPhoto: 'وێنەیەکێ هەلبژێرە',
      uploadPhotoHint: 'وێنەیەکێ ڕوویێ شەشپاڵوویێ ڕاستەوخۆ و ل ناڤەندێ بگرە.',
      imageLoadError: 'وێنە نەهاتە خواندن. تکایە وێنەیەکا دی هەلبژێرە.',
      paletteLabel: 'ڕەنگ',
      clearAll: 'هەموویان ژێببە',
      solveCube: 'ڤی شەشپاڵوویێ چارەسەر بکە',
      comingSoon4x4: 'چارەسەرکرن (ل نێزیک)',
      fixedCenterNote: 'ناڤەندێن جێگیر د ٣×٣ دا ناهێنە گوهۆڕین.',
      faces: {
        U: 'سەر (U)',
        D: 'بن (D)',
        L: 'چەپ (L)',
        R: 'ڕاست (R)',
        F: 'پێش (F)',
        B: 'پاش (B)',
      },
      colors: {
        W: 'سپی',
        Y: 'زەر',
        G: 'کەسک',
        B: 'شین',
        R: 'سۆر',
        O: 'پرتەقاڵی',
      },
      errors: {
        incomplete: 'هیڤیە بەری چارەسەرکرنێ هەموو چارگۆشەیان ڕەنگ بکە.',
        colorCount: 'دڤێت ڕەنگێ {color} {expected} هەبیت، نوکە {actual} یە.',
        invalidCenters: 'دڤێت ناڤەند شەش ڕەنگێن جودا بن.',
        invalidCorner: 'گۆشەیەکێ خەلەت هەیە کو نە پارچەیەکا ڕاستە.',
        duplicatePiece: 'پارچەیەکا دووبارە هەیە؛ ڕەنگێن گۆشە و کێلەکان کنترل بکە.',
        invalidEdge: 'کێلەکەکێ خەلەت هەیە کو نە پارچەیەکا ڕاستە.',
        twistedCorner: 'ئەڤ شەشپاڵوویە ناهێتە چارەسەرکرن: گۆشەیەک هاتیە بادان.',
        flippedEdge: 'ئەڤ شەشپاڵوویە ناهێتە چارەسەرکرن: کێلەکەک هاتیە وەرگەڕاندن.',
        swappedPieces: 'ئەڤ شەشپاڵوویە ناهێتە چارەسەرکرن: جهێ دوو پارچەیان هاتیە گوهۆڕین.',
      },
    },
    scan: {
      title: 'سکانا کامێرایێ',
      subtitle: 'هەر شەش ڕوویێن شەشپاڵوویێ ب کامێرایێ بگرە، پاشی ل سەر شاشەیا ڕەنگکرنێ کنترل بکە.',
      startCamera: 'کامێرایێ ڤەکە',
      stepProgress: 'ڕوویێ {current} ژ {total}',
      holdFacePrompt: 'ڕوویێ {face} ل بەرامبەر چارچۆڤەیێ بگرە.',
      lightingTip: 'ئامۆژگاری: ڕۆناهیەکا یەکسان بکاربینە و ژ بریسکێ دوور بکەڤە.',
      captureFace: 'ڤی ڕوویی بگرە',
      retakeFace: 'دووبارە بگرە',
      switchToPaint: 'دەربازبە ڕەنگکرنا دەستی',
      permissionDeniedTitle: 'دەستهەڵاتیا کامێرایێ نینە',
      permissionDeniedBody: 'دەستهەڵاتیا کامێرایێ هاتە ڕەتکرن یان کامێرا بەردەست نینە. تو دشێی ب ڕەنگکرنا دەستی بەردەوام بی.',
      noCameraBody: 'ل سەر ڤێ ئامیرێ کامێرا نەهاتە دیتن.',
      centerHint: 'بۆ ٣×٣ ڕەنگێن ناڤەندان خۆکار دهێنە هەڤسەنگکرن.',
      goToReview: 'کنترل بکە و چارەسەر بکە',
      switchCamera: 'کامێرایێ بگوهۆڕە',
      uploadPhoto: 'وێنە بگرە یان هەلبژێرە',
      photoTip: 'هەکە کامێرا ڕاستەوخۆ ڤەنەبوو، دشێی وێنەیێ هەر ڕوویەکی بگری یان هەلبژێری.',
      tapStickerHint: 'بۆ گوهۆڕینا ڕەنگێ خەلەت ل سەر چارگۆشەیێن پێشدیتنێ بدە.',
    },
    timer: {
      sizeLabel: 'قەبارە',
      scrambleLabel: 'تێکدان',
      nextScramble: 'تێکدانا نوو',
      inspectionToggle: 'پشکنینا ١٥ چرکەیان',
      kurdishDigitsToggle: 'ژمارێن کوردی',
      hideTimeToggle: 'ڤەشارتنا دەمی د دەمێ کارکرنێ دا',
      hiddenSolvingText: 'دچیت...',
      holdHint: 'Space بگرە هەتا کەسک دبیت، پاشی بەردە.',
      holdMobileHint: 'ل ڤێرە تبلێ بگرە هەتا کەسک دبیت، پاشی بەردە.',
      ready: 'ئامادەیە',
      running: 'دچیت',
      inspection: 'پشکنین',
      plusTwo: '+2',
      dnf: 'DNF',
      clearSession: 'کۆمێ پاقژ بکە',
      noSolves: 'هێشتا چ تۆمار نینن.',
      deleteSolve: 'ژێببە',
      stats: {
        best: 'باشترین',
        worst: 'خراپترین',
        mean: 'ناڤنجی',
        ao5: 'ناڤنجیا ٥',
        ao12: 'ناڤنجیا ١٢',
        count: 'ژمارە',
      },
    },
    scramblePage: {
      title: 'چێکەرێ تێکدانێ',
      subtitle: 'تێکدانا ڕاست چێکە، کۆپی بکە، یان بنڤیسە و ل سەر شەشپاڵوویێ تاقی بکە.',
      sizeLabel: 'قەبارەیا شەشپاڵوویێ',
      lengthLabel: 'درێژاهیا تێکدانێ',
      generate: 'نوو چێکە',
      copy: 'کۆپی بکە',
      copied: 'هاتە کۆپیکرن',
      applyToCube: 'ل سەر شەشپاڵوویێ پێک بینە',
      applyModeAnimated: 'ب ئەنیمەیشنا پێنگاڤ ب پێنگاڤ',
      applyModeInstant: 'ئێکسەر (لەزگین)',
      customLabel: 'تێکدانا تایبەت',
      customPlaceholder: "نموونە: R U R' U2 F' L D2",
      customHint: "لڤینێن قەبوولکری: U D L R F B دگەل ' و 2 (بۆ ٤×٤: Uw یان 2R).",
      customApply: 'جێبەجێ بکە',
      customEmptyError: 'هیڤیە بەری هەر تشتی لڤینان بنڤیسە.',
      customInvalidTokenError: 'لڤینا "{token}" بۆ ڤێ قەبارەیێ نە ڕاستە.',
      historyTitle: 'دیرووکا ١٠ تێکدانێن داویێ',
      historyEmpty: 'هێشتا دیرووکا تێکدانێ ڤاڵا یە.',
      historyLoad: 'بار بکە',
    },
    learn: {
      title: 'فێربوونا شەشپاڵوویا ٣×٣',
      subtitle: 'ڕێبازا تەبەقە ب تەبەقە د هەشت دەرسێن کورت دا دگەل پشکنینا زیندی.',
      progressLabel: 'پێشکەتن',
      completedBadge: 'تەمامکری',
      checkProgress: 'پێشکەتنامن کنترل بکە',
      showExample: 'نموونە نیشان بدە',
      playMoves: 'لڤینان لێدە',
      playingMoves: 'دهێتە لێدان...',
      resetCube: 'شەشپاڵوویێ بزڤرینە',
      prevLesson: 'دەرسا بەری',
      nextLesson: 'دەرسا پاشی',
      statusPass: 'ئافەرین! ئەڤ قۆناغە ل سەر شەشپاڵوویێ تەمام بوو.',
      statusFail: 'هێشتا تەمام نەبوویە. لڤینان تاقی بکە و دووبارە کنترل بکە.',
      goalLabel: 'ئامانج',
      stepsLabel: 'پێنگاڤ',
      algorithmLabel: 'ئەلگۆریتمێن پێدڤی',
      guidesTitle: 'ڕێبەرێن قەبارێن دی',
      lessons: {
        basics: {
          title: '١. بنگەهێن شەشپاڵوویێ و نیشان',
          goal: 'فێربوونا ناڤێن ڕوویان، لڤینێن ل گۆر دەمژمێرێ و بەرۆڤاژی، و زڤراندنا ڕەوشتێ ڕاست.',
          steps: [
            'هەر ڕوو ناڤێ خۆ هەیە: U سەر، D بن، R ڕاست، L چەپ، F پێش، B پاش.',
            "پیتەک ب تنێ واتە ٩٠ پلە ل گۆر دەمژمێرێ (وەک R). نیشانا ' واتە بەرۆڤاژی (R').",
            'ژمارا 2 واتە ١٨٠ پلە (وەک R2). ناڤەند چ جاران جهێ خۆ ناگوهۆڕن.',
            "ڕێزا R U R' U' لێدە و ببینە چەوا شەشپاڵوو دزڤریت.",
          ],
        },
        whiteCross: {
          title: '٢. خاچێ سپی',
          goal: 'چێکرنا خاچێ سپی ل سەر ڕوویێ سەر کو هەر کێلەک دگەل ناڤەندا تەنشتا خۆ هەڤڕەنگ بیت.',
          steps: [
            'ناڤەندا سپی ل سەر (U) بگرە.',
            'چوار کێلەکێن سپی ببینە و بینە تەبەقەیا سەر.',
            'پشتراست بە کو ڕەنگێ دووەمێ هەر کێلەکی دگەل ناڤەندا F، R، B، L هەڤ بگریت.',
            'هەکە کێلەکەک وەرگەڕیای بیت، ئەلگۆریتما نموونەیێ بکاربینە.',
          ],
        },
        whiteCorners: {
          title: '٣. گۆشێن سپی',
          goal: 'تەمامکرنا تەبەقەیا ئێکێ ب دانانا چوار گۆشێن سپی.',
          steps: [
            'گۆشەیەکێ کو سپی تێدا هەیە ل تەبەقەیا بن ببینە.',
            'ب زڤراندنا D، وی گۆشەیی بێخە بن جهێ وی یێ ڕاست.',
            "R' D' R D دووبارە بکە هەتا گۆشە ڕاست دکەڤیتە سەر.",
            'بۆ هەموو چوار گۆشەیان وەسا بکە هەتا ڕوویێ سپی و تەنشت تەمام دبن.',
          ],
        },
        middleLayer: {
          title: '٤. کێلەکێن تەبەقەیا ناڤدا',
          goal: 'شەشپاڵوویێ وەربگێڕە (زەر ل سەر) و چوار کێلەکێن ناڤدا بێخە جهێن وان.',
          steps: [
            'زەر بینە سەر (U) و سپی بینە بن (D).',
            'کێلەکەکێ بێ ڕەنگێ زەر ل سەر ببینە و ڕەنگێ پێشیێ دگەل ناڤەندێ هەڤ بگرە.',
            "بۆ برنا ئالیێ ڕاست: U R U' R' U' F' U F.",
            "بۆ برنا ئالیێ چەپ: U' L' U L U F U' F'.",
          ],
        },
        yellowCross: {
          title: '٥. خاچێ زەر',
          goal: 'چێکرنا خاچێ زەر ل ڕوویێ سەر (هێشتا پێدڤی نینە کێلەک هەڤ بگرن).',
          steps: [
            'هەکە ب تنێ خالەکا زەر ل ناڤەندێ هەیە، ئەلگۆریتمێ جارەکێ لێدە دا شکڵێ L ببینی.',
            'شکڵێ L ل گۆشەیێ سەر-چەپ بگرە و دیسا لێدە دا خەتەک چێببیت.',
            "خەتێ ب ئاسۆیی بگرە و لێدە: F R U R' U' F'.",
          ],
        },
        orientYellow: {
          title: '٦. ڕاستکرنا ڕوویێ زەر',
          goal: 'هەموو چارگۆشەیێن ڕوویێ سەر بکە زەر ب ڕێیا ئەلگۆریتما Sune.',
          steps: [
            'هەکە شکڵێ ماسی هەیە، سەرێ ماسییێ ل گۆشەیێ پێش-چەپ بگرە.',
            "ئەلگۆریتما Sune لێدە: R U R' U R U2 R'.",
            'هەکە پێدڤی بیت جارا دووەم دووبارە بکە هەتا هەموو ڕوویێ سەر زەر دبیت.',
          ],
        },
        positionCorners: {
          title: '٧. جهگیرکرنا گۆشێن زەر',
          goal: 'چوار گۆشێن سەر بێخە ناڤبەرا سێ ناڤەندێن وان یێن ڕاست.',
          steps: [
            'ل دوو گۆشەیێن کو دگەل هەمان ئالی دگونجن بگەڕە.',
            "ئەلگۆریتما Niklas لێدە: U R U' L' U R' U' L.",
            'ل داویێ U بزڤرینە دا گۆشە ل سەر ناڤەندێن خۆ ڕوونن.',
          ],
        },
        positionEdges: {
          title: '٨. جهگیرکرنا کێلەکێن زەر و داوی',
          goal: 'سێ کێلەکێن داویێ بزڤرینە و شەشپاڵوویێ ب تەمامی چارەسەر بکە.',
          steps: [
            'ڕوویێ تەمامبوویی ل پاش (B) بگرە.',
            "ئەلگۆریتما Ua لێدە: R2 U R U R' U' R' U' R' U R'.",
            'کنترولا پێشکەتنێ کلیک بکە دا سەرکەتنێ پشتراست بکەی.',
          ],
        },
      },
      guides: {
        g2x2: {
          title: '٢×٢ (هەمان ڕێباز، پارچێن کێمتر)',
          goal: 'فێربوونا چەوانیا بکارئینانا هەمان ڕێبازا ٣×٣ ل سەر ٢×٢.',
          steps: [
            'د ٢×٢ دا ب تنێ گۆشە هەنە؛ پێنگاڤێن خاچ و تەبەقەیا ناڤدا نینن.',
            '١) چوار گۆشێن سپی ل بن تەمام بکە (وەک دەرسا ٣).',
            '٢) ڕوویێ زەر ب Sune زەر بکە (وەک دەرسا ٦).',
            '٣) گۆشێن داویێ ب Niklas یان T-Perm جهگیر بکە.',
          ],
        },
        g4x4: {
          title: '٤×٤ (کورتیا ڕێبازا کێمکرنێ)',
          goal: 'تێگەهشتنا چوار قۆناغێن ٤×٤: ناڤەند، کێلەک، ٣×٣ و پارییتی.',
          steps: [
            '١) ناڤەند: چوار چارگۆشەیێن ناڤەندا هەر ڕوویی بینە جەم هەڤ.',
            '٢) کێلەک: هەر دوو پارچێن کێلەکێن هەڤڕەنگ پێکڤە گرێبدە.',
            '٣) وەک ٣×٣ ب تنێ ب لڤینێن دەرڤە چارەسەر بکە.',
            '٤) پارییتی: هەکە کێلەکەک وەرگەڕیای بیت یان دوو کێلەک گوهۆڕی بن، ئەلگۆریتما پارییتیێ لێدە.',
          ],
        },
      },
    },
    algorithms: {
      title: 'پەرتووکخانا ئەلگۆریتمان',
      subtitle: 'بگەڕە، فلتەر بکە و هەر ئەلگۆریتمەکی ل سەر شەشپاڵوویا ٣D ببینە.',
      searchPlaceholder: 'بگەڕە ب ناڤ یان لڤین (نموونە: T-Perm یان R U)...',
      allCategories: 'هەموو',
      categories: {
        beginner: 'دەستپێکی',
        oll: 'OLL (٥٧ ڕەوش)',
        pll: 'PLL (٢١ ڕەوش)',
        parity4x4: 'پارییتیا ٤×٤',
      },
      countLabel: '{count} ئەلگۆریتم',
      emptyState: 'چ ئەلگۆریتم نەهاتن دیتن کو دگەل گەڕانا تە بگونجن.',
      play: 'لێدە',
      playing: 'دهێتە لێدان...',
      copy: 'کۆپی بکە',
      copied: 'هاتە کۆپیکرن',
      previewLabel: 'پێشدیتنا ڕەوشێ',
      cubeStageTitle: 'نیشاندانا ٣D',
      resetCube: 'بزڤرینە',
      beginnerNames: {
        'beg-sexy': 'لڤینا ڕاست (Sexy Move)',
        'beg-left': 'لڤینا چەپ',
        'beg-f2l-right': 'کێلەکا ناڤدا بۆ ڕاستێ',
        'beg-f2l-left': 'کێلەکا ناڤدا بۆ چەپێ',
        'beg-ycross': 'خاچێ زەر (FRURUF)',
        'beg-sune': 'ڕاستکرنا زەر (Sune)',
        'beg-niklas': 'گوهۆڕینا گۆشەیان (Niklas)',
        'beg-uperm': 'گوهۆڕینا کێلەکان (Ua)',
      },
      parityNames: {
        'p4-oll': 'پارییتیا OLL یا ٤×٤ (وەرگەڕاندنا کێلەکێ)',
        'p4-pll-opp': 'پارییتیا PLL یا ٤×٤ (کێلەکێن بەرامبەر)',
        'p4-pll-adj': 'پارییتیا PLL یا ٤×٤ (کێلەکێن تەنشت)',
      },
    },
    settings: {
      title: 'ڕێکخستن',
      subtitle: 'هەموو گوهۆڕین ئێکسەر دهێنە جێبەجێکرن و ل سەر ئامیرێ تە دهێنە تۆمارکرن.',
      language: 'زمان',
      theme: 'ڕووکار',
      themeLight: 'ڕۆناک',
      themeDark: 'تاری',
      themeSystem: 'سیستەم',
      accent: 'ڕەنگێ سەرەکی',
      accentGreen: 'کەسک',
      accentRed: 'سۆر',
      accentBlue: 'شین',
      accentInk: 'ڕەشێ مەرەکەب',
      cubeColors: 'ڕەنگێن شەشپاڵوویێ',
      colorsStandard: 'ستاندارد',
      colorsColorblind: 'گونجاو بۆ کۆڕێن ڕەنگی',
      turnSpeed: 'چرکە بۆ هەر لڤینەکێ (چارەسەرکرنا خۆکار)',
      reduceMotion: 'کێمکرنا لڤینێ',
      numerals: 'ژمارە',
      numeralsLatin: 'لاتینی (123)',
      numeralsKurdish: 'کوردی (١٢٣)',
      timerGroup: 'بژاردێن دەمژمێرێ',
      timerInspection: 'پشکنینا ١٥ چرکەیان',
      timerHideTime: 'ڤەشارتنا دەمی د دەمێ کارکرنێ دا',
      timerVibrate: 'لەرزین ل سەر مۆبایلێ',
      dataGroup: 'داتایێن من',
      resetEverything: 'هەموو تشتی بزڤرینە سفرێ',
      resetDialogTitle: 'تو پشتراستی هەموو داتایان ژێ ببەی؟',
      resetDialogBody: 'ئەڤە دێ هەموو دەمێن تۆمارکری، پێشکەتنا فێربوونێ، دیرووکا تێکدانێ و ڕێکخستنان ژێ بەت.',
      resetConfirm: 'بەڵێ، هەموویان ژێ ببە',
      resetCancel: 'بەتەل بکە',
      resetNotice: 'هەموو داتا هاتنە ژێبرن و زڤراندن.',
    },
    about: {
      title: 'دەربارەی Kurdish Cube',
      description: 'ئامرازەکا بێبەرامبەر یا شەشپاڵوویا ڕوبیک یا ٣D ب کوردی (سۆرانی و بادینی)، دگەل چارەسەرکەر، فێربوون، ئەلگۆریتم و دەمژمێرا لەزگین.',
      privacyTitle: 'نهێنی و کارکرنا ناڤخۆیی',
      privacyBody: 'هەموو هەژمارکرنێن شەشپاڵوویێ، کامێرا، چارەسەرکەر و تۆمارکرن ب تەمامی د ناڤ وێبگەڕێ تە دا دبن. چ داتا بۆ دەرڤە ناهێنە هنارتن.',
      librariesTitle: 'پەرتووکخانێن ژێدەر ڤەکری',
      versionLabel: 'وەشان',
      versionValue: '2.0.0',
      creatorLabel: 'چێکەر',
      creatorValue: '[YOUR NAME]',
      contactLabel: 'پەیوەندی',
      contactValue: '[CONTACT EMAIL]',
    },
    moveDescriptions: {
      faces: {
        U: 'ڕوویێ سەر {dir} بزڤرینە.',
        D: 'ڕوویێ بن {dir} بزڤرینە.',
        L: 'ڕوویێ چەپ {dir} بزڤرینە.',
        R: 'ڕوویێ ڕاست {dir} بزڤرینە.',
        F: 'ڕوویێ پێش {dir} بزڤرینە.',
        B: 'ڕوویێ پاش {dir} بزڤرینە.',
      },
      innerFaces: {
        U: 'تەبەقەیا ناڤدا یا سەر {dir} بزڤرینە.',
        D: 'تەبەقەیا ناڤدا یا بن {dir} بزڤرینە.',
        L: 'تەبەقەیا ناڤدا یا چەپ {dir} بزڤرینە.',
        R: 'تەبەقەیا ناڤدا یا ڕاست {dir} بزڤرینە.',
        F: 'تەبەقەیا ناڤدا یا پێش {dir} بزڤرینە.',
        B: 'تەبەقەیا ناڤدا یا پاش {dir} بزڤرینە.',
      },
      wideFaces: {
        U: 'دوو تەبەقێن سەر {dir} بزڤرینە.',
        D: 'دوو تەبەقێن بن {dir} بزڤرینە.',
        L: 'دوو تەبەقێن چەپ {dir} بزڤرینە.',
        R: 'دوو تەبەقێن ڕاست {dir} بزڤرینە.',
        F: 'دوو تەبەقێن پێش {dir} بزڤرینە.',
        B: 'دوو تەبەقێن پاش {dir} بزڤرینە.',
      },
      clockwise: 'ل گۆر دەمژمێرێ',
      counterClockwise: 'بەرۆڤاژی دەمژمێرێ',
      doubleTurn: 'دوو جاران (١٨٠ پلە)',
      wholeCube: 'هەموو شەشپاڵوویێ ل سەر تەوەرا {axis} {dir} بزڤرینە.',
      middleSlice: 'تەبەقەیا ناڤین یا {slice} {dir} بزڤرینە.',
    },
  },
};

// The original project did not include an English translation block. Build a
// complete English fallback from the translation shape so every screen stays
// usable in English, including less frequently used nested controls.
function englishLabel(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function buildEnglishTranslation(source: TranslationKeys): TranslationKeys {
  const visit = (value: unknown, key: string): unknown => {
    if (typeof value === 'string') {
      const placeholders = value.match(/\{[^}]+\}/g) ?? [];
      return `${englishLabel(key)}${placeholders.length ? ` ${placeholders.join(' ')}` : ''}`;
    }
    if (Array.isArray(value)) return value.map((item) => visit(item, key));
    if (value && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([childKey, childValue]) => [
          childKey,
          visit(childValue, childKey),
        ])
      );
    }
    return value;
  };

  const english = visit(source, '') as TranslationKeys;
  english.appName = 'Kurdish Cube';
  english.languageLabel = 'Language';
  english.tabs = { cube: 'Cube', paint: 'Paint', timer: 'Timer' };
  english.nav = {
    home: 'Home',
    solve: 'Solve',
    learn: 'Learn',
    algorithms: 'Algorithms',
    scramble: 'Scramble',
    timer: 'Timer',
    settings: 'Settings',
    about: 'About',
    more: 'More',
    close: 'Close',
  };
  english.solveTabs = { cube: 'Cube & Solve', paint: 'Paint', scan: 'Camera Scan' };
  english.paint.uploadFaceLabel = 'Choose the cube face shown';
  english.paint.uploadPhoto = 'Upload photo';
  english.paint.uploadPhotoHint = 'Center one cube face in a straight-on photo.';
  english.paint.imageLoadError = 'Could not read that image. Please choose another one.';
  english.settings.language = 'Language';
  english.settings.theme = 'Theme';
  english.settings.themeLight = 'Light';
  english.settings.themeDark = 'Dark';
  english.settings.themeSystem = 'System';

  english.home = {
    title: 'Kurdish Cube',
    subtitle: 'A Kurdish Rubik’s Cube solver, learning guide, algorithm library, and timer.',
    solveCardTitle: 'Solve my cube',
    solveCardDesc: 'Enter your cube colors or scan the faces, then follow the solution on the 3D cube.',
    learnCardTitle: 'Learn to solve',
    learnCardDesc: 'Follow eight beginner lessons with guided algorithms and interactive practice.',
    algorithmsCardTitle: 'Algorithms',
    algorithmsCardDesc: 'Explore beginner, OLL, PLL, and 4x4 algorithms with animated examples.',
    timerCardTitle: 'Speed timer',
    timerCardDesc: 'Practice solves with inspection, scramble history, and useful statistics.',
    previewLabel: 'Interactive preview',
  };
  english.cube = {
    sizeLabel: 'Cube size', scramble: 'Scramble', reset: 'Reset', solve: 'Solve', solving: 'Solving…',
    comingSoon4x4: '4x4 solving is coming soon.', speedLabel: 'Animation speed', secondsPerMoveLabel: 'Seconds per move',
    moveEverySeconds: 'Move every {seconds} seconds', manualMoves: 'Manual moves', outerMoves: 'Outer faces',
    innerMoves: 'Inner slices', scrambleLabel: 'Scramble', dragHint: 'Drag the cube to rotate it. Tap a sticker to focus a face.',
    solvedBadge: 'Solved', solverError: 'Could not solve this cube. Check the entered colors and try again.',
    verifyFailed: 'The solution could not be verified.',
  };
  english.player = {
    title: 'Solution steps', moveCount: '{count} moves', stepOf: 'Step {current} of {total}', back: 'Back', next: 'Next',
    autoPlay: 'Auto play', pause: 'Pause', completed: 'Completed',
  };
  english.paint = {
    title: 'Enter cube colors', instructions: 'Select a color, then tap stickers in the 2D net.',
    instructions3d: 'Select a color, then tap stickers on the 3D cube.', mode3d: '3D cube', mode2d: '2D net',
    focusFaceLabel: 'Focus a face', uploadFaceLabel: 'Choose the cube face shown', uploadPhoto: 'Upload photo',
    uploadPhotoHint: 'Center one cube face in a straight-on photo.', imageLoadError: 'Could not read that image. Please choose another one.',
    paletteLabel: 'Sticker colors', clearAll: 'Clear all', solveCube: 'Solve cube', comingSoon4x4: '4x4 solving is coming soon.',
    fixedCenterNote: 'The center sticker identifies each face and cannot be changed on a 3x3 cube.',
    faces: { U: 'Up', D: 'Down', L: 'Left', R: 'Right', F: 'Front', B: 'Back' },
    colors: { W: 'White', Y: 'Yellow', G: 'Green', B: 'Blue', R: 'Red', O: 'Orange' },
    errors: {
      incomplete: 'Complete every sticker before solving.', colorCount: 'Each color must appear exactly {count} times.',
      invalidCenters: 'The center colors do not describe a valid cube.', invalidCorner: 'A corner piece is invalid.',
      duplicatePiece: 'Two identical pieces cannot exist on the same cube.', invalidEdge: 'An edge piece is invalid.',
      twistedCorner: 'A corner is twisted.', flippedEdge: 'An edge is flipped.', swappedPieces: 'Two pieces appear to be swapped.',
    },
  };
  english.scan = {
    title: 'Camera scan', subtitle: 'Scan all six faces in order. Keep the cube centered and well lit.', startCamera: 'Start camera',
    stepProgress: 'Face {current} of {total}', holdFacePrompt: 'Hold the {face} face inside the frame.',
    lightingTip: 'Use even lighting and avoid reflections or shadows.', captureFace: 'Capture face', retakeFace: 'Retake face',
    switchToPaint: 'Enter colors manually', permissionDeniedTitle: 'Camera unavailable',
    permissionDeniedBody: 'Camera permission was denied. You can try again or enter the colors manually.',
    noCameraBody: 'No camera was found on this device. Enter the colors manually instead.',
    centerHint: 'Keep the center sticker visible; it identifies the face.', goToReview: 'Review scan', switchCamera: 'Switch camera',
    uploadPhoto: 'Upload photo', photoTip: 'Keep one cube face straight and centered.', tapStickerHint: 'Tap a detected sticker to correct its color.',
  };
  english.timer = {
    sizeLabel: 'Cube size', scrambleLabel: 'Scramble', nextScramble: 'Next scramble', inspectionToggle: '15-second inspection',
    kurdishDigitsToggle: 'Kurdish numerals', hideTimeToggle: 'Hide time while solving', hiddenSolvingText: 'Solving…',
    holdHint: 'Hold Space to start and release to solve.', holdMobileHint: 'Hold the button, then release to start.', ready: 'Ready',
    running: 'Running', inspection: 'Inspection', plusTwo: '+2 seconds', dnf: 'DNF', clearSession: 'Clear session',
    noSolves: 'No solves yet.', deleteSolve: 'Delete solve', stats: { best: 'Best', worst: 'Worst', mean: 'Mean', ao5: 'Average of 5', ao12: 'Average of 12', count: 'Solves' },
  };
  english.scramblePage = {
    title: 'Scramble generator', subtitle: 'Generate a fair scramble for practice or apply it to the 3D cube.', sizeLabel: 'Cube size',
    lengthLabel: 'Length', generate: 'Generate scramble', copy: 'Copy', copied: 'Copied', applyToCube: 'Apply to cube',
    applyModeAnimated: 'Animate moves', applyModeInstant: 'Apply instantly', customLabel: 'Custom scramble', customPlaceholder: 'Example: R U R\' U\'',
    customHint: 'Use standard move notation separated by spaces.', customApply: 'Apply custom scramble', customEmptyError: 'Enter a scramble first.',
    customInvalidTokenError: 'That scramble contains an invalid move.', historyTitle: 'Scramble history', historyEmpty: 'No saved scrambles yet.', historyLoad: 'Load',
  };
  english.learn = {
    title: 'Learn to solve a 3x3 cube', subtitle: 'Work through eight beginner lessons with guided practice.', progressLabel: 'Progress', completedBadge: 'Complete',
    checkProgress: 'Check my progress', showExample: 'Show example', playMoves: 'Play moves', playingMoves: 'Playing…', resetCube: 'Reset cube',
    prevLesson: 'Previous lesson', nextLesson: 'Next lesson', statusPass: 'Great work! This lesson is complete.', statusFail: 'Not complete yet. Play the example moves and try again.',
    goalLabel: 'Goal', stepsLabel: 'Steps', algorithmLabel: 'Algorithms to practice', guidesTitle: 'Extra guides',
    lessons: {
      basics: { title: '1. Cube basics and notation', goal: 'Learn the face names, turn notation, and how to reverse a move.', steps: ['Each face has a letter: U Up, D Down, R Right, L Left, F Front, and B Back.', "A letter means a 90° clockwise turn, such as R. An apostrophe means counter-clockwise, such as R'.", 'The number 2 means a 180° turn, such as R2. Center stickers never change position.', "Play R U R' U' and watch the cube return to its solved state."] },
      whiteCross: { title: '2. Make the white cross', goal: 'Build a white cross on the Up face and match each side color with its center.', steps: ['Place the white center on the Up face.', 'Find the four white edge pieces and bring them to the Up face.', 'Match the second color of each edge with the F, R, B, or L center.', 'If an edge is flipped or misplaced, use the example moves to correct it.'] },
      whiteCorners: { title: '3. Solve the white corners', goal: 'Complete the first layer by placing all four white corners.', steps: ['Find a corner containing white in the bottom layer.', 'Turn D to place that corner below its correct position.', "Repeat R' D' R D until the white corner is solved.", 'Repeat for all four corners until the first layer is complete.'] },
      middleLayer: { title: '4. Solve the middle edges', goal: 'Turn the cube with yellow on top and place the four middle-layer edges.', steps: ['Put yellow on U and white on D.', 'Find an edge without yellow on U and match its front color with the center.', "To insert it to the right: U R U' R' U' F' U F.", "To insert it to the left: U' L' U L U F U' F'."] },
      yellowCross: { title: '5. Make the yellow cross', goal: 'Create a yellow cross on the Up face; the side colors do not need to match yet.', steps: ['If you only see a yellow dot, play the algorithm once.', 'Hold the L shape in the upper-left corner and play the algorithm again to make a line.', "Hold the line horizontally and play: F R U R' U' F'."] },
      orientYellow: { title: '6. Orient the yellow face', goal: 'Turn every top-layer corner yellow using the Sune algorithm.', steps: ['If you see a fish shape, place its head at the upper-left front corner.', "Play Sune: R U R' U R U2 R'.", 'If needed, turn U or rotate the cube and repeat until the whole top face is yellow.'] },
      positionCorners: { title: '7. Position the yellow corners', goal: 'Place all four top corners between their correct center colors.', steps: ['Look for two corners that already share the same side color.', "Play Niklas: U R U' L' U R' U' L.", 'Turn U at the end so every corner lines up with its centers.'] },
      positionEdges: { title: '8. Position the last edges', goal: 'Cycle the final three edges and solve the entire cube.', steps: ['Hold the solved face at the back (B).', "Play Ua: R2 U R U R' U' R' U' R' U R'.", 'Check your progress and celebrate your solved cube.'] },
    },
    guides: {
      g2x2: { title: '2x2 guide (same method, fewer pieces)', goal: 'Apply the 3x3 beginner method to a 2x2 cube.', steps: ['A 2x2 has only corners, so there is no cross or middle layer.', '1) Solve the white corners using lesson 3.', '2) Make the yellow face with Sune from lesson 6.', '3) Position the last corners with Niklas or a T-Perm.'] },
      g4x4: { title: '4x4 guide (reduction method)', goal: 'Understand the four stages of a 4x4 solve: centers, edges, 3x3 stage, and parity.', steps: ['Build the six center blocks.', 'Pair the matching edge pieces.', 'Solve it like a 3x3 cube.', 'Use a parity algorithm when the last layer requires it.'] },
    },
  };
  english.algorithms = {
    title: 'Algorithm library', subtitle: 'Browse and practice common cube algorithms.', searchPlaceholder: 'Search algorithms…',
    allCategories: 'All categories', categories: { beginner: 'Beginner', oll: 'OLL', pll: 'PLL', parity4x4: '4x4 parity' },
    countLabel: '{count} algorithms', emptyState: 'No algorithms match your search.', play: 'Play', playing: 'Playing…',
    copy: 'Copy notation', copied: 'Copied', previewLabel: 'Case preview', cubeStageTitle: 'Interactive practice cube', resetCube: 'Reset cube',
    beginnerNames: {
      'beg-sexy': 'Sexy move', 'beg-left': 'Left insertion', 'beg-f2l-right': 'Right F2L insertion',
      'beg-f2l-left': 'Left F2L insertion', 'beg-ycross': 'Yellow cross', 'beg-sune': 'Sune',
      'beg-niklas': 'Niklas', 'beg-uperm': 'Ua Perm',
    },
    parityNames: {
      'p4-oll': '4x4 OLL parity', 'p4-pll-opp': '4x4 opposite-edge PLL parity', 'p4-pll-adj': '4x4 adjacent-edge PLL parity',
    },
  };
  english.settings = {
    title: 'Settings', subtitle: 'Customize the cube, timer, appearance, and stored data.', language: 'Language', theme: 'Theme',
    themeLight: 'Light', themeDark: 'Dark', themeSystem: 'System', accent: 'Accent color', accentGreen: 'Green', accentRed: 'Red',
    accentBlue: 'Blue', accentInk: 'Ink', cubeColors: 'Cube colors', colorsStandard: 'Standard', colorsColorblind: 'Color-blind friendly',
    turnSpeed: 'Turn animation speed', reduceMotion: 'Reduce motion', numerals: 'Numerals', numeralsLatin: 'Latin numerals',
    numeralsKurdish: 'Kurdish numerals', timerGroup: 'Timer', timerInspection: 'Enable inspection', timerHideTime: 'Hide time while solving',
    timerVibrate: 'Vibrate on timer events', dataGroup: 'Data', resetEverything: 'Reset everything',
    resetDialogTitle: 'Reset all app data?', resetDialogBody: 'This removes saved settings, timer solves, learning progress, and scramble history.',
    resetConfirm: 'Yes, reset everything', resetCancel: 'Cancel', resetNotice: 'All app data was reset.',
  };
  return english;
}

TRANSLATIONS.english = buildEnglishTranslation(TRANSLATIONS.english);

// Locale JSON files are the public translation source. The deep merge keeps
// older, less frequently used keys available while allowing each JSON file to
// replace complete sections without losing nested translation keys.
function mergeLocale(target: Record<string, unknown>, source: Record<string, unknown>) {
  for (const [key, value] of Object.entries(source)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const current = target[key];
      target[key] = mergeLocale(
        current && typeof current === 'object' && !Array.isArray(current)
          ? current as Record<string, unknown>
          : {},
        value as Record<string, unknown>
      );
    } else {
      target[key] = value;
    }
  }
  return target;
}

mergeLocale(TRANSLATIONS.english as unknown as Record<string, unknown>, englishLocale);
mergeLocale(TRANSLATIONS.sorani as unknown as Record<string, unknown>, soraniLocale);
mergeLocale(TRANSLATIONS.badini_arabic as unknown as Record<string, unknown>, badiniLocale);

export function getLanguageConfig(code: LanguageCode): LanguageConfig {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function formatDigits(value: string | number, useKurdishDigits: boolean): string {
  const str = String(value);
  if (!useKurdishDigits) return str;
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return str.replace(/\d/g, (d) => map[Number(d)]);
}

export function formatValidationError(
  lang: LanguageCode,
  error: ValidationError,
  useKurdishDigits = false
): string {
  const t = TRANSLATIONS[lang].paint;
  const raw = t.errors[error.code];
  let result = raw;
  if (error.color) {
    result = result.replace('{color}', t.colors[error.color]);
  }
  if (error.expected !== undefined) {
    result = result.replace('{expected}', formatDigits(error.expected, useKurdishDigits));
  }
  if (error.actual !== undefined) {
    result = result.replace('{actual}', formatDigits(error.actual, useKurdishDigits));
  }
  return result;
}

export function describeMove(lang: LanguageCode, moveStr: string): string {
  const md = TRANSLATIONS[lang].moveDescriptions;
  const trimmed = moveStr.trim();
  if (!trimmed) return moveStr;

  const isPrime = trimmed.endsWith("'");
  const isDouble = trimmed.endsWith('2');
  const dirText = isDouble
    ? md.doubleTurn
    : isPrime
      ? md.counterClockwise
      : md.clockwise;

  if (trimmed[0] === 'x' || trimmed[0] === 'y' || trimmed[0] === 'z') {
    return md.wholeCube.replace('{axis}', trimmed[0].toUpperCase()).replace('{dir}', dirText);
  }
  if (trimmed[0] === 'M' || trimmed[0] === 'E' || trimmed[0] === 'S') {
    return md.middleSlice.replace('{slice}', trimmed[0]).replace('{dir}', dirText);
  }

  const isInner = trimmed.startsWith('2');
  const basePart = isInner ? trimmed.slice(1) : trimmed;
  const firstChar = basePart[0];
  const isLowerWide =
    !isInner &&
    (firstChar === 'u' ||
      firstChar === 'd' ||
      firstChar === 'l' ||
      firstChar === 'r' ||
      firstChar === 'f' ||
      firstChar === 'b');
  const isWide = isLowerWide || (basePart.length >= 2 && basePart[1] === 'w');
  const face = (isLowerWide ? firstChar.toUpperCase() : firstChar) as Face;

  const template = isInner
    ? md.innerFaces[face]
    : isWide
      ? md.wideFaces[face]
      : md.faces[face];

  if (!template) return moveStr;
  return template.replace('{dir}', dirText);
}
