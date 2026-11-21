import { StickerColor } from '../cube/types';
import { LanguageCode } from '../i18n';

export type ThemeMode = 'light' | 'dark' | 'system';

export type AccentColor = '#2E7D32' | '#C62828' | '#1565C0' | '#1C1B18';

export type CubePaletteMode = 'standard' | 'colorblind';

export type NumeralsMode = 'latin' | 'kurdish';

export type AppSettings = {
  lang: LanguageCode;
  theme: ThemeMode;
  accent: AccentColor;
  cubePalette: CubePaletteMode;
  secondsPerMove: number; // 0.5 to 5.0 seconds per move in auto-solve/animations
  reduceMotion: boolean;
  numerals: NumeralsMode;
  timerInspection: boolean;
  timerHideWhileSolving: boolean;
  timerVibrate: boolean;
};

export const ACCENT_OPTIONS: AccentColor[] = [
  '#2E7D32',
  '#C62828',
  '#1565C0',
  '#1C1B18',
];

export const STANDARD_PALETTE: Record<StickerColor, string> = {
  W: '#FFFFFF',
  Y: '#FFD500',
  G: '#009E60',
  B: '#0051BA',
  R: '#C41E3A',
  O: '#FF5800',
};

export const COLORBLIND_PALETTE: Record<StickerColor, string> = {
  W: '#FFFFFF',
  Y: '#F5E642',
  G: '#009E73',
  B: '#0055A4',
  R: '#7A1C1C',
  O: '#E69F00',
};

export function getStickerPalette(mode: CubePaletteMode): Record<StickerColor, string> {
  return mode === 'colorblind' ? COLORBLIND_PALETTE : STANDARD_PALETTE;
}

const SETTINGS_KEY = 'kurdish-cube-settings-v1';
const LEGACY_LANG_KEY = 'kurdish-cube-lang-v1';
const LEGACY_DIGITS_KEY = 'kurdish-cube-digits-v1';

export function clampSecondsPerMove(val: number): number {
  if (!Number.isFinite(val)) return 2.0;
  return Math.round(Math.min(5.0, Math.max(0.5, val)) * 2) / 2;
}

export function getDefaultSettings(): AppSettings {
  // Badini (Arabic script) is the primary language on a fresh install.
  let legacyLang: LanguageCode = 'badini_arabic';
  let legacyNumerals: NumeralsMode = 'latin';
  try {
    const savedLang = localStorage.getItem(LEGACY_LANG_KEY);
    if (
      savedLang === 'sorani' ||
      savedLang === 'badini_arabic' ||
      savedLang === 'english'
    ) {
      legacyLang = savedLang;
    }
    if (localStorage.getItem(LEGACY_DIGITS_KEY) === 'true') {
      legacyNumerals = 'kurdish';
    }
  } catch {
    // ignore
  }

  return {
    lang: legacyLang,
    theme: 'light',
    accent: '#2E7D32',
    cubePalette: 'standard',
    secondsPerMove: 2.0,
    reduceMotion: false,
    numerals: legacyNumerals,
    timerInspection: false,
    timerHideWhileSolving: false,
    timerVibrate: true,
  };
}

export function loadSettings(): AppSettings {
  const defaults = getDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const savedLanguage =
      parsed.lang === 'sorani' ||
      parsed.lang === 'badini_arabic' ||
      parsed.lang === 'english'
        ? parsed.lang
        : defaults.lang;
    return {
      ...defaults,
      ...parsed,
      lang: savedLanguage,
      secondsPerMove: clampSecondsPerMove(
        typeof parsed.secondsPerMove === 'number'
          ? parsed.secondsPerMove
          : defaults.secondsPerMove
      ),
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(LEGACY_LANG_KEY, settings.lang);
    localStorage.setItem(
      LEGACY_DIGITS_KEY,
      String(settings.numerals === 'kurdish')
    );
  } catch {
    // ignore storage errors
  }
}

export function resolveEffectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode;
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function exportAllAppData(settings: AppSettings): string {
  const getJson = (key: string) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  return JSON.stringify(
    {
      app: 'Kurdish Cube',
      exportedAt: new Date().toISOString(),
      settings,
      timerSessions: {
        '2x2': getJson('kurdish-cube-timer-v1-2') ?? [],
        '3x3': getJson('kurdish-cube-timer-v1-3') ?? [],
        '4x4': getJson('kurdish-cube-timer-v1-4') ?? [],
      },
      scrambleHistory: getJson('kurdish-cube-scramble-history-v1') ?? [],
      learnProgress: getJson('kurdish-cube-learn-progress-v1') ?? [],
    },
    null,
    2
  );
}

export function clearAllAppData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('kurdish-cube-')) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
  } catch {
    // ignore
  }
}
