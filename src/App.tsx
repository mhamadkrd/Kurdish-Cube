import { useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  GraduationCap,
  Home,
  Info,
  MoreHorizontal,
  Settings as SettingsIcon,
  Shuffle,
  Timer as TimerIcon,
  X,
} from 'lucide-react';
import { getVerifiedAlgorithms } from './algorithms/algorithms';
import { AboutView } from './components/AboutView';
import { AlgorithmsView } from './components/AlgorithmsView';
import { HomeView, NavSection } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { ScrambleView } from './components/ScrambleView';
import { SettingsView } from './components/SettingsView';
import { SolveSubMode, SolveView } from './components/SolveView';
import { TimerView } from './components/TimerView';
import { applyMoves, createSolvedState } from './cube/engine';
import { CubeSize, CubeState, PaintState } from './cube/types';
import {
  getLanguageConfig,
  LanguageCode,
  LANGUAGES,
  TRANSLATIONS,
} from './i18n';
import {
  AppSettings,
  getStickerPalette,
  loadSettings,
  resolveEffectiveTheme,
  saveSettings,
} from './settings/settings';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [solveSubMode, setSolveSubMode] = useState<SolveSubMode>('cube');
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [resetEpoch, setResetEpoch] = useState(0);

  const [cubeState, setCubeState] = useState<CubeState>(() =>
    createSolvedState(3)
  );
  const [syncVersion, setSyncVersion] = useState<number>(0);
  const [scrambleMoves, setScrambleMoves] = useState<string[]>([]);
  const [solutionMoves, setSolutionMoves] = useState<string[] | null>(null);
  const [solutionStep, setSolutionStep] = useState<number>(0);
  const [queuedAnimation, setQueuedAnimation] = useState<{
    id: number;
    moves: string[];
  } | null>(null);
  const [externalPaintState, setExternalPaintState] =
    useState<PaintState | null>(null);

  const lang = settings.lang;
  const langConfig = getLanguageConfig(lang);
  const t = TRANSLATIONS[lang];
  const useKurdishDigits =
    langConfig.script === 'arabic' && settings.numerals === 'kurdish';
  const palette = getStickerPalette(settings.cubePalette);

  const effectiveTheme =
    settings.theme === 'system'
      ? systemPrefersDark
        ? 'dark'
        : 'light'
      : resolveEffectiveTheme(settings.theme);

  const sceneBgHex = effectiveTheme === 'dark' ? '#242424' : '#f3f2ed';

  // Run algorithm library self-check on startup
  useEffect(() => {
    getVerifiedAlgorithms();
  }, []);

  // Watch system theme preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Apply language, dir, theme, accent, and reduce-motion tokens immediately
  useEffect(() => {
    document.documentElement.dir = langConfig.dir;
    document.documentElement.lang = lang === 'badini_latin' ? 'ku-Latn' : 'ku';
    document.documentElement.setAttribute('data-theme', effectiveTheme);
    document.documentElement.setAttribute(
      'data-reduce-motion',
      String(settings.reduceMotion)
    );
    document.documentElement.style.setProperty('--accent', settings.accent);
    saveSettings(settings);
  }, [settings, lang, langConfig.dir, effectiveTheme]);

  const updateSettings = (next: AppSettings) => {
    setSettings(next);
  };

  const handleUpdateCube = (
    nextState: CubeState,
    options?: { bumpSync?: boolean; clearSolution?: boolean }
  ) => {
    setCubeState(nextState);
    if (options?.bumpSync) {
      setSyncVersion((v) => v + 1);
    }
    if (options?.clearSolution) {
      setSolutionMoves(null);
      setSolutionStep(0);
    }
  };

  const handleLoadSolutionInCube = (state: CubeState, moves: string[]) => {
    setCubeState(state);
    setScrambleMoves([]);
    setSolutionMoves(moves);
    setSolutionStep(0);
    setSyncVersion((v) => v + 1);
    setSolveSubMode('cube');
    setActiveNav('solve');
  };

  const handleApplyScrambleToCube = (
    size: CubeSize,
    moves: string[],
    animated: boolean
  ) => {
    const solved = createSolvedState(size);
    setSolutionMoves(null);
    setSolutionStep(0);
    setScrambleMoves(moves);

    if (animated) {
      setCubeState(solved);
      setSyncVersion((v) => v + 1);
      setQueuedAnimation({ id: Date.now(), moves });
    } else {
      setCubeState(applyMoves(solved, moves));
      setSyncVersion((v) => v + 1);
      setQueuedAnimation(null);
    }
    setSolveSubMode('cube');
    setActiveNav('solve');
  };

  const handleResetAllData = () => {
    setResetEpoch((e) => e + 1);
    setCubeState(createSolvedState(3));
    setScrambleMoves([]);
    setSolutionMoves(null);
    setSolutionStep(0);
    setSyncVersion((v) => v + 1);
  };

  const navigateTo = (section: NavSection) => {
    setActiveNav(section);
    setMoreSheetOpen(false);
  };

  const desktopNavItems: Array<{
    id: NavSection;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'solve', label: t.nav.solve, Icon: Box },
    { id: 'learn', label: t.nav.learn, Icon: GraduationCap },
    { id: 'algorithms', label: t.nav.algorithms, Icon: BookOpen },
    { id: 'scramble', label: t.nav.scramble, Icon: Shuffle },
    { id: 'timer', label: t.nav.timer, Icon: TimerIcon },
    { id: 'settings', label: t.nav.settings, Icon: SettingsIcon },
    { id: 'about', label: t.nav.about, Icon: Info },
  ];

  const mobilePrimaryItems: Array<{
    id: NavSection;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'solve', label: t.nav.solve, Icon: Box },
    { id: 'learn', label: t.nav.learn, Icon: GraduationCap },
    { id: 'timer', label: t.nav.timer, Icon: TimerIcon },
  ];

  const mobileMoreItems: Array<{
    id: NavSection;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'algorithms', label: t.nav.algorithms, Icon: BookOpen },
    { id: 'scramble', label: t.nav.scramble, Icon: Shuffle },
    { id: 'settings', label: t.nav.settings, Icon: SettingsIcon },
    { id: 'about', label: t.nav.about, Icon: Info },
  ];

  const isMoreSectionActive = mobileMoreItems.some((i) => i.id === activeNav);

  return (
    <div
      dir={langConfig.dir}
      className={`min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col md:flex-row ui-transition ${
        langConfig.script === 'arabic' ? 'font-arabic' : 'font-latin'
      }`}
    >
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-[240px] md:shrink-0 md:flex-col border-e border-[var(--border)] bg-[var(--surface)] p-4 justify-between gap-4 ui-transition">
        <div className="flex flex-col gap-4">
          <div className="px-2 pt-1">
            <h1 className="text-heading m-0 text-[var(--text)]">{t.appName}</h1>
          </div>

          <nav aria-label="Primary" className="flex flex-col gap-1">
            {desktopNavItems.map(({ id, label, Icon }) => {
              const active = activeNav === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigateTo(id)}
                  aria-current={active ? 'page' : undefined}
                  data-testid={`nav-${id}`}
                  className={`min-h-[44px] px-3 rounded-[8px] border flex items-center gap-3 text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                      : 'bg-transparent text-[var(--text)] border-transparent hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Language Quick Switch */}
        <div className="flex flex-col gap-1.5 pt-3 border-t border-[var(--border)]">
          <label
            htmlFor="language-select-desktop"
            className="text-caption font-medium text-[var(--muted)]"
          >
            {t.languageLabel}
          </label>
          <select
            id="language-select-desktop"
            value={lang}
            onChange={(e) =>
              updateSettings({
                ...settings,
                lang: e.target.value as LanguageCode,
              })
            }
            data-testid="language-select"
            className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--text)] cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </aside>

      {/* Mobile Compact Header */}
      <header className="md:hidden border-b border-[var(--border)] bg-[var(--surface)] px-3 py-2 flex items-center justify-between gap-2 ui-transition">
        <h1 className="text-body font-semibold m-0 text-[var(--text)] truncate">
          {t.appName}
        </h1>
        <select
          aria-label={t.languageLabel}
          value={lang}
          onChange={(e) =>
            updateSettings({
              ...settings,
              lang: e.target.value as LanguageCode,
            })
          }
          data-testid="language-select-mobile"
          className="min-h-[44px] px-2.5 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--text)] cursor-pointer shrink-0"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 px-3 py-4 sm:px-6 sm:py-6 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto min-w-0">
          {activeNav === 'home' && (
            <HomeView
              lang={lang}
              reduceMotion={settings.reduceMotion}
              palette={palette}
              sceneBgHex={sceneBgHex}
              onNavigate={navigateTo}
            />
          )}

          {activeNav === 'solve' && (
            <SolveView
              lang={lang}
              subMode={solveSubMode}
              onChangeSubMode={setSolveSubMode}
              cubeState={cubeState}
              syncVersion={syncVersion}
              initialScramble={scrambleMoves}
              solutionMoves={solutionMoves}
              solutionStep={solutionStep}
              secondsPerMove={settings.secondsPerMove}
              reduceMotion={settings.reduceMotion}
              useKurdishDigits={useKurdishDigits}
              palette={palette}
              sceneBgHex={sceneBgHex}
              isDarkTheme={effectiveTheme === 'dark'}
              queuedAnimation={queuedAnimation}
              onConsumeQueuedAnimation={() => setQueuedAnimation(null)}
              externalPaintState={externalPaintState}
              onConsumeExternalPaint={() => setExternalPaintState(null)}
              onSetExternalPaint={setExternalPaintState}
              onChangeSecondsPerMove={(secondsPerMove) =>
                updateSettings({ ...settings, secondsPerMove })
              }
              onUpdateCube={handleUpdateCube}
              onSetScramble={setScrambleMoves}
              onSetSolution={(moves, step) => {
                setSolutionMoves(moves);
                setSolutionStep(step);
              }}
              onLoadSolutionInCube={handleLoadSolutionInCube}
            />
          )}

          {activeNav === 'learn' && (
            <LearnView
              key={`learn-${resetEpoch}`}
              lang={lang}
              secondsPerMove={settings.secondsPerMove}
              reduceMotion={settings.reduceMotion}
              useKurdishDigits={useKurdishDigits}
              palette={palette}
              sceneBgHex={sceneBgHex}
            />
          )}

          {activeNav === 'algorithms' && (
            <AlgorithmsView
              lang={lang}
              secondsPerMove={settings.secondsPerMove}
              reduceMotion={settings.reduceMotion}
              useKurdishDigits={useKurdishDigits}
              palette={palette}
              sceneBgHex={sceneBgHex}
            />
          )}

          {activeNav === 'scramble' && (
            <ScrambleView
              key={`scramble-${resetEpoch}`}
              lang={lang}
              useKurdishDigits={useKurdishDigits}
              onApplyScrambleToCube={handleApplyScrambleToCube}
            />
          )}

          {activeNav === 'timer' && (
            <TimerView
              key={`timer-${resetEpoch}`}
              lang={lang}
              kurdishDigits={settings.numerals === 'kurdish'}
              inspectionEnabled={settings.timerInspection}
              hideWhileSolving={settings.timerHideWhileSolving}
              vibrateEnabled={settings.timerVibrate}
              onToggleKurdishDigits={(val) =>
                updateSettings({
                  ...settings,
                  numerals: val ? 'kurdish' : 'latin',
                })
              }
              onToggleInspection={(val) =>
                updateSettings({ ...settings, timerInspection: val })
              }
              onToggleHideWhileSolving={(val) =>
                updateSettings({ ...settings, timerHideWhileSolving: val })
              }
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              settings={settings}
              useKurdishDigits={useKurdishDigits}
              onUpdateSettings={updateSettings}
              onResetAllData={handleResetAllData}
            />
          )}

          {activeNav === 'about' && <AboutView lang={lang} />}
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile Primary"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] grid grid-cols-5 px-1 py-1 ui-transition"
      >
        {mobilePrimaryItems.map(({ id, label, Icon }) => {
          const active = activeNav === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigateTo(id)}
              data-testid={`mobile-nav-${id}`}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] px-1 py-1 rounded-[8px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                active
                  ? 'text-[var(--accent)] font-semibold'
                  : 'text-[var(--muted)]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="truncate max-w-full">{label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreSheetOpen(true)}
          data-testid="mobile-nav-more"
          aria-expanded={moreSheetOpen}
          className={`min-h-[48px] px-1 py-1 rounded-[8px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            isMoreSectionActive
              ? 'text-[var(--accent)] font-semibold'
              : 'text-[var(--muted)]'
          }`}
        >
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
          <span className="truncate max-w-full">{t.nav.more}</span>
        </button>
      </nav>

      {/* Mobile "More" Sheet */}
      {moreSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.more}
          data-testid="mobile-more-sheet"
          className="md:hidden fixed inset-0 z-40 bg-black/45 flex items-end"
          onClick={() => setMoreSheetOpen(false)}
        >
          <div
            className="ui-floating w-full rounded-b-none p-4 flex flex-col gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <span className="text-body font-semibold text-[var(--text)]">
                {t.nav.more}
              </span>
              <button
                type="button"
                data-testid="mobile-more-close"
                onClick={() => setMoreSheetOpen(false)}
                className="min-h-[44px] px-3 rounded-[8px] border border-[var(--border)] bg-[var(--surface-alt)] flex items-center gap-1.5 text-caption text-[var(--text)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>{t.nav.close}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {mobileMoreItems.map(({ id, label, Icon }) => {
                const active = activeNav === id;
                return (
                  <button
                    key={id}
                    type="button"
                    data-testid={`mobile-more-${id}`}
                    onClick={() => navigateTo(id)}
                    className={`min-h-[48px] px-3 rounded-[8px] border flex items-center gap-2.5 text-caption font-medium cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                        : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
