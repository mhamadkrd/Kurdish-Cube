import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { generateScramble } from '../cube/engine';
import { CubeSize } from '../cube/types';
import { formatDigits, getLanguageConfig, LanguageCode, TRANSLATIONS } from '../i18n';
import {
  calculateSessionStats,
  formatDurationMs,
  formatSolveDisplay,
  Penalty,
  SolveRecord,
} from '../timer/stats';

type TimerViewProps = {
  lang: LanguageCode;
  kurdishDigits: boolean;
  inspectionEnabled: boolean;
  hideWhileSolving: boolean;
  vibrateEnabled: boolean;
  onToggleKurdishDigits: (val: boolean) => void;
  onToggleInspection: (val: boolean) => void;
  onToggleHideWhileSolving: (val: boolean) => void;
};

type TimerPhase = 'idle' | 'inspecting' | 'holding' | 'ready' | 'running';

const STORAGE_PREFIX = 'kurdish-cube-timer-v1-';
const HOLD_DURATION_MS = 250;

function loadSession(size: CubeSize): SolveRecord[] {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${size}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSession(size: CubeSize, solves: SolveRecord[]): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${size}`, JSON.stringify(solves));
  } catch {
    // ignore storage quota errors
  }
}

export function TimerView({
  lang,
  kurdishDigits,
  inspectionEnabled,
  hideWhileSolving,
  vibrateEnabled,
  onToggleKurdishDigits,
  onToggleInspection,
  onToggleHideWhileSolving,
}: TimerViewProps) {
  const t = TRANSLATIONS[lang];
  const langConfig = getLanguageConfig(lang);
  const useKurdishDigits = langConfig.script === 'arabic' && kurdishDigits;

  const [size, setSize] = useState<CubeSize>(3);
  const [sessions, setSessions] = useState<Record<CubeSize, SolveRecord[]>>(() => ({
    2: loadSession(2),
    3: loadSession(3),
    4: loadSession(4),
  }));
  const [scrambles, setScrambles] = useState<Record<CubeSize, string>>(() => ({
    2: generateScramble(2).join(' '),
    3: generateScramble(3).join(' '),
    4: generateScramble(4).join(' '),
  }));

  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [displayMs, setDisplayMs] = useState<number>(0);
  const [inspectionText, setInspectionText] = useState<string>('15');
  const [lastPenalty, setLastPenalty] = useState<Penalty>('none');

  const phaseRef = useRef<TimerPhase>('idle');
  const sizeRef = useRef<CubeSize>(size);
  const inspectionEnabledRef = useRef(inspectionEnabled);
  const vibrateEnabledRef = useRef(vibrateEnabled);
  const scramblesRef = useRef(scrambles);

  const holdTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const runStartRef = useRef<number>(0);
  const inspectStartRef = useRef<number>(0);
  const pendingInspectionPenaltyRef = useRef<Penalty>('none');
  const prevPhaseBeforeHoldRef = useRef<'idle' | 'inspecting'>('idle');
  const ignoreNextKeyUpRef = useRef(false);
  const spaceDownRef = useRef(false);
  const pointerDownRef = useRef(false);

  sizeRef.current = size;
  inspectionEnabledRef.current = inspectionEnabled;
  vibrateEnabledRef.current = vibrateEnabled;
  scramblesRef.current = scrambles;

  const triggerVibrate = useCallback((ms: number) => {
    if (!vibrateEnabledRef.current) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore unsupported browser calls
      }
    }
  }, []);

  const setPhaseSync = useCallback((next: TimerPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const currentSolves = sessions[size];
  const stats = useMemo(
    () => calculateSessionStats(currentSolves),
    [currentSolves]
  );

  const recordSolve = useCallback(
    (rawMs: number, penalty: Penalty) => {
      const sz = sizeRef.current;
      const scrambleUsed = scramblesRef.current[sz];
      const rec: SolveRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        size: sz,
        rawMs,
        penalty,
        scramble: scrambleUsed,
        timestamp: Date.now(),
      };
      setSessions((prev) => {
        const nextList = [...prev[sz], rec];
        saveSession(sz, nextList);
        return { ...prev, [sz]: nextList };
      });
      setLastPenalty(penalty);
      setScrambles((prev) => ({
        ...prev,
        [sz]: generateScramble(sz).join(' '),
      }));
    },
    []
  );

  const stopLoops = useCallback(() => {
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startRunningLoop = useCallback(() => {
    stopLoops();
    runStartRef.current = performance.now();
    setPhaseSync('running');
    triggerVibrate(20);

    const tick = () => {
      if (phaseRef.current !== 'running') return;
      setDisplayMs(performance.now() - runStartRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [setPhaseSync, stopLoops, triggerVibrate]);

  const startInspectionLoop = useCallback(() => {
    stopLoops();
    inspectStartRef.current = performance.now();
    pendingInspectionPenaltyRef.current = 'none';
    setInspectionText('15');
    setPhaseSync('inspecting');

    const tick = () => {
      if (
        phaseRef.current !== 'inspecting' &&
        phaseRef.current !== 'holding' &&
        phaseRef.current !== 'ready'
      ) {
        return;
      }
      const elapsed = performance.now() - inspectStartRef.current;
      if (elapsed >= 17000) {
        stopLoops();
        pendingInspectionPenaltyRef.current = 'DNF';
        setInspectionText('DNF');
        setDisplayMs(0);
        setPhaseSync('idle');
        recordSolve(0, 'DNF');
        return;
      }
      if (elapsed >= 15000) {
        pendingInspectionPenaltyRef.current = '+2';
        setInspectionText('+2');
      } else {
        pendingInspectionPenaltyRef.current = 'none';
        const rem = Math.ceil((15000 - elapsed) / 1000);
        setInspectionText(String(Math.max(1, rem)));
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [recordSolve, setPhaseSync, stopLoops]);

  const beginHold = useCallback(() => {
    const curr = phaseRef.current;
    if (curr === 'running') return;
    if (curr === 'holding' || curr === 'ready') return;

    prevPhaseBeforeHoldRef.current = curr === 'inspecting' ? 'inspecting' : 'idle';
    setPhaseSync('holding');

    if (holdTimerRef.current !== null) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      if (phaseRef.current === 'holding') {
        setPhaseSync('ready');
        triggerVibrate(15);
      }
    }, HOLD_DURATION_MS);
  }, [setPhaseSync, triggerVibrate]);

  const endHold = useCallback(() => {
    if (holdTimerRef.current !== null) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    const curr = phaseRef.current;
    if (curr === 'ready') {
      const penalty =
        prevPhaseBeforeHoldRef.current === 'inspecting'
          ? pendingInspectionPenaltyRef.current
          : 'none';
      pendingInspectionPenaltyRef.current = penalty;
      startRunningLoop();
      return;
    }

    if (curr === 'holding') {
      if (prevPhaseBeforeHoldRef.current === 'inspecting') {
        setPhaseSync('inspecting');
      } else if (inspectionEnabledRef.current) {
        startInspectionLoop();
      } else {
        setPhaseSync('idle');
      }
    }
  }, [setPhaseSync, startInspectionLoop, startRunningLoop]);

  const stopRunning = useCallback(() => {
    if (phaseRef.current !== 'running') return;
    stopLoops();
    const elapsed = performance.now() - runStartRef.current;
    setDisplayMs(elapsed);
    setPhaseSync('idle');
    triggerVibrate(35);
    recordSolve(elapsed, pendingInspectionPenaltyRef.current);
    pendingInspectionPenaltyRef.current = 'none';
  }, [recordSolve, setPhaseSync, stopLoops, triggerVibrate]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (phaseRef.current === 'running') {
        e.preventDefault();
        ignoreNextKeyUpRef.current = true;
        stopRunning();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat || spaceDownRef.current) return;
        spaceDownRef.current = true;
        beginHold();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spaceDownRef.current = false;
      }
      if (ignoreNextKeyUpRef.current) {
        ignoreNextKeyUpRef.current = false;
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        endHold();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stopLoops();
    };
  }, [beginHold, endHold, stopLoops, stopRunning]);

  const handleSizeChange = (newSize: CubeSize) => {
    stopLoops();
    setPhaseSync('idle');
    setDisplayMs(0);
    setLastPenalty('none');
    setSize(newSize);
  };

  const handleNextScramble = () => {
    setScrambles((prev) => ({
      ...prev,
      [size]: generateScramble(size).join(' '),
    }));
  };

  const handleSetPenalty = (id: string, penalty: Penalty) => {
    setSessions((prev) => {
      const nextList = prev[size].map((s) =>
        s.id === id ? { ...s, penalty: s.penalty === penalty ? 'none' : penalty } : s
      );
      saveSession(size, nextList);
      return { ...prev, [size]: nextList };
    });
  };

  const handleDeleteSolve = (id: string) => {
    setSessions((prev) => {
      const nextList = prev[size].filter((s) => s.id !== id);
      saveSession(size, nextList);
      return { ...prev, [size]: nextList };
    });
  };

  const handleClearSession = () => {
    setSessions((prev) => {
      saveSession(size, []);
      return { ...prev, [size]: [] };
    });
    setDisplayMs(0);
    setLastPenalty('none');
  };

  const formatStatValue = (val: number | null): string => {
    if (val === null) return '--';
    return formatDigits(formatDurationMs(val), useKurdishDigits);
  };

  const mainTimerText = (() => {
    if (
      phase === 'inspecting' ||
      (prevPhaseBeforeHoldRef.current === 'inspecting' &&
        (phase === 'holding' || phase === 'ready'))
    ) {
      return formatDigits(inspectionText, useKurdishDigits);
    }
    if (phase === 'running' && hideWhileSolving) {
      return t.timer.hiddenSolvingText;
    }
    if (phase === 'idle' && lastPenalty === 'DNF' && displayMs === 0) {
      return 'DNF';
    }
    const base = formatDurationMs(displayMs);
    const withPlus = phase === 'idle' && lastPenalty === '+2' ? `${base}+` : base;
    return formatDigits(withPlus, useKurdishDigits);
  })();

  const displayColorClass =
    phase === 'ready'
      ? 'text-[#2E7D32] border-[#2E7D32]'
      : phase === 'holding'
        ? 'text-[var(--danger)] border-[var(--danger)]'
        : 'text-[var(--text)] border-[var(--border)]';

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start min-w-0"
      data-testid="timer-view"
      data-timer-phase={phase}
    >
      {/* Left/Main Timer Area */}
      <div className="flex flex-col gap-4 min-w-0">
        {/* Top Controls Row */}
        <div className="ui-card flex flex-wrap items-center justify-between gap-3 p-3">
          <div className="flex items-center gap-2">
            <span className="text-caption font-medium text-[var(--muted)]">
              {t.timer.sizeLabel}:
            </span>
            {([2, 3, 4] as CubeSize[]).map((sz) => {
              const active = size === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleSizeChange(sz)}
                  className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                      : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                  }`}
                >
                  <span className="ltr-block">{sz}x{sz}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-caption text-[var(--text)] cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={inspectionEnabled}
                onChange={(e) => {
                  onToggleInspection(e.target.checked);
                  e.currentTarget.blur();
                }}
                style={{ accentColor: 'var(--accent)' }}
                className="w-4 h-4"
              />
              <span>{t.timer.inspectionToggle}</span>
            </label>

            <label className="flex items-center gap-2 text-caption text-[var(--text)] cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={hideWhileSolving}
                onChange={(e) => {
                  onToggleHideWhileSolving(e.target.checked);
                  e.currentTarget.blur();
                }}
                style={{ accentColor: 'var(--accent)' }}
                className="w-4 h-4"
              />
              <span>{t.timer.hideTimeToggle}</span>
            </label>

            {langConfig.script === 'arabic' && (
              <label className="flex items-center gap-2 text-caption text-[var(--text)] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={kurdishDigits}
                  onChange={(e) => {
                    onToggleKurdishDigits(e.target.checked);
                    e.currentTarget.blur();
                  }}
                  style={{ accentColor: 'var(--accent)' }}
                  className="w-4 h-4"
                />
                <span>{t.timer.kurdishDigitsToggle}</span>
              </label>
            )}
          </div>
        </div>

        {/* Scramble Box */}
        <div className="ui-surface-alt flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-caption text-[var(--muted)]">{t.timer.scrambleLabel}</span>
            <span
              data-testid="timer-scramble-text"
              className="ltr-block font-mono text-body text-[var(--text)] break-words"
            >
              {scrambles[size]}
            </span>
          </div>
          <button
            type="button"
            onClick={handleNextScramble}
            className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] hover:opacity-90 text-caption font-medium text-[var(--text)] shrink-0 cursor-pointer ui-transition"
          >
            {t.timer.nextScramble}
          </button>
        </div>

        {/* Large Interactive Timer Surface */}
        <button
          type="button"
          data-testid="timer-touch-area"
          onPointerDown={(e) => {
            e.preventDefault();
            if (pointerDownRef.current) return;
            pointerDownRef.current = true;
            if (phaseRef.current === 'running') {
              stopRunning();
            } else {
              beginHold();
            }
          }}
          onPointerUp={() => {
            pointerDownRef.current = false;
            endHold();
          }}
          onPointerCancel={() => {
            pointerDownRef.current = false;
            endHold();
          }}
          className={`w-full min-h-[240px] sm:min-h-[300px] border rounded-[12px] bg-[var(--surface)] flex flex-col items-center justify-center gap-3 p-6 select-none cursor-pointer ui-transition ${displayColorClass}`}
        >
          <span
            data-testid="timer-display"
            className={`${
              phase === 'running' && hideWhileSolving
                ? 'text-title font-medium'
                : 'ltr-block text-5xl sm:text-7xl font-normal tracking-tight'
            } ${
              useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
            }`}
          >
            {mainTimerText}
          </span>
          <span className="text-caption text-[var(--muted)]">
            {phase === 'ready'
              ? t.timer.ready
              : phase === 'running'
                ? t.timer.running
                : phase === 'inspecting'
                  ? t.timer.inspection
                  : t.timer.holdHint}
          </span>
          <span className="text-caption text-[var(--muted)] sm:hidden">
            {t.timer.holdMobileHint}
          </span>
        </button>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { label: t.timer.stats.best, value: formatStatValue(stats.bestMs), id: 'stat-best' },
            { label: t.timer.stats.worst, value: formatStatValue(stats.worstMs), id: 'stat-worst' },
            { label: t.timer.stats.mean, value: formatStatValue(stats.meanMs), id: 'stat-mean' },
            { label: t.timer.stats.ao5, value: formatStatValue(stats.ao5Ms), id: 'stat-ao5' },
            { label: t.timer.stats.ao12, value: formatStatValue(stats.ao12Ms), id: 'stat-ao12' },
          ].map((item) => (
            <div
              key={item.id}
              data-testid={item.id}
              className="ui-surface-alt p-3 flex flex-col gap-1"
            >
              <span className="text-caption text-[var(--muted)]">{item.label}</span>
              <span
                className={`ltr-block text-body font-medium text-[var(--text)] ${
                  useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                }`}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Session History */}
      <div className="ui-card flex flex-col gap-3 p-4 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-body font-semibold text-[var(--text)]">
            {t.timer.stats.count}:{' '}
            {formatDigits(stats.count, useKurdishDigits)}
          </span>
          <button
            type="button"
            onClick={handleClearSession}
            disabled={currentSolves.length === 0}
            className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ui-transition"
          >
            {t.timer.clearSession}
          </button>
        </div>

        {currentSolves.length === 0 ? (
          <div className="ui-surface-alt p-4 text-caption text-[var(--muted)]">
            {t.timer.noSolves}
          </div>
        ) : (
          <div
            data-testid="timer-session-list"
            className="flex flex-col gap-2 max-h-[440px] overflow-y-auto"
          >
            {[...currentSolves].reverse().map((solve, revIdx) => {
              const indexNum = currentSolves.length - revIdx;
              return (
                <div
                  key={solve.id}
                  className="ui-surface-alt flex items-center justify-between gap-2 p-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`ltr-block text-caption text-[var(--muted)] ${
                        useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                      }`}
                    >
                      {formatDigits(indexNum, useKurdishDigits)}.
                    </span>
                    <span
                      className={`ltr-block text-body font-medium text-[var(--text)] ${
                        useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                      }`}
                    >
                      {formatDigits(formatSolveDisplay(solve), useKurdishDigits)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSetPenalty(solve.id, '+2')}
                      className={`ltr-block min-h-[44px] px-2.5 border rounded-[8px] text-caption cursor-pointer ui-transition ${
                        solve.penalty === '+2'
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                          : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)]'
                      }`}
                    >
                      {t.timer.plusTwo}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetPenalty(solve.id, 'DNF')}
                      className={`min-h-[44px] px-2.5 border rounded-[8px] text-caption cursor-pointer ui-transition ${
                        solve.penalty === 'DNF'
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                          : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)]'
                      }`}
                    >
                      {t.timer.dnf}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSolve(solve.id)}
                      className="min-h-[44px] px-2.5 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] hover:opacity-90 text-caption text-[var(--text)] cursor-pointer ui-transition"
                    >
                      {t.timer.deleteSolve}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
