import { useEffect, useRef, useState } from 'react';
import {
  applyMove,
  applyMoves,
  createSolvedState,
  generateScramble,
  invertMove,
  isSolved,
} from '../cube/engine';
import { solveCubeState } from '../cube/solverService';
import { CubeSize, CubeState, StickerColor } from '../cube/types';
import { describeMove, formatDigits, LanguageCode, TRANSLATIONS } from '../i18n';
import { CubeCanvas, CubeCanvasHandle } from './CubeCanvas';

type CubeViewProps = {
  lang: LanguageCode;
  cubeState: CubeState;
  syncVersion: number;
  initialScramble: string[];
  solutionMoves: string[] | null;
  solutionStep: number;
  secondsPerMove: number;
  reduceMotion: boolean;
  useKurdishDigits: boolean;
  palette: Record<StickerColor, string>;
  sceneBgHex: string;
  queuedAnimation?: { id: number; moves: string[] } | null;
  onConsumeQueuedAnimation?: () => void;
  onChangeSecondsPerMove: (secondsPerMove: number) => void;
  onUpdateCube: (
    nextState: CubeState,
    options?: { bumpSync?: boolean; clearSolution?: boolean }
  ) => void;
  onSetScramble: (moves: string[]) => void;
  onSetSolution: (moves: string[] | null, step: number) => void;
};

const OUTER_MOVES = [
  'U', "U'",
  'D', "D'",
  'L', "L'",
  'R', "R'",
  'F', "F'",
  'B', "B'",
];

const INNER_MOVES_4X4 = [
  '2U', "2U'",
  '2D', "2D'",
  '2L', "2L'",
  '2R', "2R'",
  '2F', "2F'",
  '2B', "2B'",
];

export function CubeView({
  lang,
  cubeState,
  syncVersion,
  initialScramble,
  solutionMoves,
  solutionStep,
  secondsPerMove,
  reduceMotion,
  useKurdishDigits,
  palette,
  sceneBgHex,
  queuedAnimation,
  onConsumeQueuedAnimation,
  onChangeSecondsPerMove,
  onUpdateCube,
  onSetScramble,
  onSetSolution,
}: CubeViewProps) {
  const t = TRANSLATIONS[lang];
  const canvasRef = useRef<CubeCanvasHandle | null>(null);

  const [isSolving, setIsSolving] = useState(false);
  const [solverError, setSolverError] = useState<string | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isActionPending, setIsActionPending] = useState(false);

  const pendingModeRef = useRef<'manual' | 'next' | 'back'>('manual');
  const autoPlayTimerRef = useRef<number | null>(null);
  const delayedActionTimerRef = useRef<number | null>(null);
  const lastAutoMoveStartRef = useRef<number>(0);
  const cubeViewportRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(cubeState);
  stateRef.current = cubeState;

  const solved = isSolved(cubeState);

  useEffect(() => {
    return () => {
      if (autoPlayTimerRef.current !== null) {
        clearTimeout(autoPlayTimerRef.current);
      }
      if (delayedActionTimerRef.current !== null) {
        clearTimeout(delayedActionTimerRef.current);
      }
    };
  }, []);

  // Trigger external queued animation (e.g. from Scramble page "Apply animated")
  useEffect(() => {
    if (!queuedAnimation || queuedAnimation.moves.length === 0) return;
    setIsAutoPlaying(false);
    setSolverError(null);
    pendingModeRef.current = 'manual';
    setIsAnimating(true);
    const id = window.setTimeout(() => {
      canvasRef.current?.animateMoves(queuedAnimation.moves, 0.25);
      onConsumeQueuedAnimation?.();
    }, 60);
    return () => clearTimeout(id);
  }, [queuedAnimation?.id]);

  // Stop auto-play if solution clears or reaches end
  useEffect(() => {
    if (!solutionMoves || solutionStep >= solutionMoves.length) {
      setIsAutoPlaying(false);
      lastAutoMoveStartRef.current = 0;
    }
  }, [solutionMoves, solutionStep]);

  // Trigger next auto-play step when idle, honoring exact secondsPerMove cadence
  useEffect(() => {
    if (!isAutoPlaying || isAnimating || !solutionMoves) return;
    if (solutionStep >= solutionMoves.length) {
      setIsAutoPlaying(false);
      return;
    }

    const elapsed =
      lastAutoMoveStartRef.current > 0
        ? performance.now() - lastAutoMoveStartRef.current
        : secondsPerMove * 1000;
    const waitMs =
      lastAutoMoveStartRef.current === 0
        ? 80
        : Math.max(80, Math.round(secondsPerMove * 1000 - elapsed));

    autoPlayTimerRef.current = window.setTimeout(() => {
      if (!solutionMoves || solutionStep >= solutionMoves.length) return;
      lastAutoMoveStartRef.current = performance.now();
      pendingModeRef.current = 'next';
      setIsAnimating(true);
      canvasRef.current?.animateMove(solutionMoves[solutionStep]);
    }, waitMs);

    return () => {
      if (autoPlayTimerRef.current !== null) {
        clearTimeout(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
    };
  }, [isAutoPlaying, isAnimating, solutionMoves, solutionStep, secondsPerMove]);

  const handleSizeChange = (newSize: CubeSize) => {
    setIsAutoPlaying(false);
    setIsAnimating(false);
    setSolverError(null);
    canvasRef.current?.clearQueue();
    onSetScramble([]);
    onSetSolution(null, 0);
    onUpdateCube(createSolvedState(newSize), { bumpSync: true, clearSolution: true });
  };

  const handleScramble = () => {
    setIsAutoPlaying(false);
    setIsAnimating(false);
    setSolverError(null);
    canvasRef.current?.clearQueue();
    const scramble = generateScramble(cubeState.size);
    const nextState = applyMoves(createSolvedState(cubeState.size), scramble);
    onSetScramble(scramble);
    onSetSolution(null, 0);
    onUpdateCube(nextState, { bumpSync: true, clearSolution: true });
  };

  const handleReset = () => {
    setIsAutoPlaying(false);
    setIsAnimating(false);
    setSolverError(null);
    canvasRef.current?.clearQueue();
    onSetScramble([]);
    onSetSolution(null, 0);
    onUpdateCube(createSolvedState(cubeState.size), { bumpSync: true, clearSolution: true });
  };

  const handleManualMove = (moveStr: string) => {
    setIsAutoPlaying(false);
    setSolverError(null);
    pendingModeRef.current = 'manual';
    setIsAnimating(true);
    canvasRef.current?.animateMove(moveStr);
  };

  const handleMoveApplied = (moveStr: string) => {
    const nextState = applyMove(stateRef.current, moveStr);
    stateRef.current = nextState;
    const mode = pendingModeRef.current;

    if (mode === 'next' && solutionMoves) {
      onUpdateCube(nextState, { clearSolution: false });
      onSetSolution(solutionMoves, Math.min(solutionStep + 1, solutionMoves.length));
    } else if (mode === 'back' && solutionMoves) {
      onUpdateCube(nextState, { clearSolution: false });
      onSetSolution(solutionMoves, Math.max(solutionStep - 1, 0));
    } else {
      onUpdateCube(nextState, { clearSolution: true });
    }
  };

  const handleQueueIdle = () => {
    setIsAnimating(false);
    pendingModeRef.current = 'manual';
  };

  const handleSolve = async () => {
    if (cubeState.size === 4 || isSolving) return;
    setIsAutoPlaying(false);
    setSolverError(null);
    setIsSolving(true);

    try {
      const { moves, verified } = await solveCubeState(cubeState);
      if (!verified) {
        setSolverError(t.cube.verifyFailed);
        return;
      }
      onSetSolution(moves, 0);
    } catch {
      setSolverError(t.cube.solverError);
    } finally {
      setIsSolving(false);
    }
  };

  const handleStepNext = () => {
    if (
      !solutionMoves ||
      isAnimating ||
      isActionPending ||
      solutionStep >= solutionMoves.length
    ) {
      return;
    }

    focusCubeAndRun(() => {
      setIsAutoPlaying(false);
      pendingModeRef.current = 'next';
      setIsAnimating(true);
      canvasRef.current?.animateMove(solutionMoves[solutionStep]);
    });
  };

  const handleStepBack = () => {
    if (!solutionMoves || isAnimating || isActionPending || solutionStep <= 0) {
      return;
    }

    focusCubeAndRun(() => {
      setIsAutoPlaying(false);
      const moveToUndo = solutionMoves[solutionStep - 1];
      pendingModeRef.current = 'back';
      setIsAnimating(true);
      canvasRef.current?.animateMove(invertMove(moveToUndo));
    });
  };

  const focusCubeAndRun = (action: () => void) => {
    if (delayedActionTimerRef.current !== null) {
      clearTimeout(delayedActionTimerRef.current);
    }

    cubeViewportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setIsActionPending(true);
    delayedActionTimerRef.current = window.setTimeout(() => {
      delayedActionTimerRef.current = null;
      setIsActionPending(false);
      action();
    }, 2500);
  };

  const handleAutoPlayToggle = () => {
    if (isAutoPlaying) {
      lastAutoMoveStartRef.current = 0;
      setIsAutoPlaying(false);
      return;
    }
    if (isActionPending) return;

    focusCubeAndRun(() => {
      lastAutoMoveStartRef.current = 0;
      setIsAutoPlaying(true);
    });
  };

  const currentMoveNotation =
    solutionMoves && solutionStep < solutionMoves.length
      ? solutionMoves[solutionStep]
      : null;

  const speedText = t.cube.moveEverySeconds.replace(
    '{sec}',
    formatDigits(secondsPerMove.toFixed(1), useKurdishDigits)
  );

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-4 items-start min-w-0"
      data-testid="cube-view"
      data-solved={solved ? 'true' : 'false'}
    >
      {/* 3D Cube Viewport */}
      <div ref={cubeViewportRef} className="flex flex-col gap-2 min-w-0 scroll-mt-3">
        <CubeCanvas
          ref={canvasRef}
          state={cubeState}
          syncVersion={syncVersion}
          secondsPerMove={secondsPerMove}
          palette={palette}
          reduceMotion={reduceMotion}
          sceneBgHex={sceneBgHex}
          disabled={isAutoPlaying}
          onMoveApplied={handleMoveApplied}
          onQueueIdle={handleQueueIdle}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-[var(--muted)] px-1">
          <span>{t.cube.dragHint}</span>
          {solved && (
            <span
              data-testid="cube-solved-badge"
              className="px-2.5 py-1 border border-[var(--accent)] rounded-[8px] bg-[var(--surface)] text-[var(--text)] font-medium"
            >
              {t.cube.solvedBadge}
            </span>
          )}
        </div>
      </div>

      {/* Controls Panel */}
      <div className="ui-card flex flex-col gap-4 p-4 min-w-0 ui-transition">
        {/* Size selector */}
        <div className="flex flex-col gap-2">
          <div className="text-caption font-medium text-[var(--muted)]">
            {t.cube.sizeLabel}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([2, 3, 4] as CubeSize[]).map((sz) => {
              const active = cubeState.size === sz;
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
        </div>

        {/* Primary actions */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleScramble}
            className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer ui-transition"
          >
            {t.cube.scramble}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer ui-transition"
          >
            {t.cube.reset}
          </button>
          <button
            type="button"
            onClick={handleSolve}
            disabled={cubeState.size === 4 || isSolving}
            className={`min-h-[44px] px-2 border rounded-[8px] text-caption font-medium ui-transition ${
              cubeState.size === 4
                ? 'bg-[var(--surface-alt)] text-[var(--muted)] border-[var(--border)] cursor-not-allowed'
                : 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] hover:opacity-90 cursor-pointer disabled:opacity-60'
            }`}
          >
            {cubeState.size === 4
              ? t.cube.comingSoon4x4
              : isSolving
                ? t.cube.solving
                : t.cube.solve}
          </button>
        </div>

        {solverError && (
          <div
            role="alert"
            className="p-3 border border-[var(--danger)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--danger)]"
          >
            {solverError}
          </div>
        )}

        {/* Scramble display */}
        {initialScramble.length > 0 && (
          <div className="ui-surface-alt p-3">
            <div className="text-caption font-medium text-[var(--muted)] mb-1">
              {t.cube.scrambleLabel}
            </div>
            <div
              data-testid="cube-scramble-text"
              className="ltr-block text-caption font-mono break-words text-[var(--text)]"
            >
              {initialScramble.join(' ')}
            </div>
          </div>
        )}

        {/* Solution Player */}
        {solutionMoves !== null && (
          <div
            data-testid="solution-player"
            className="flex flex-col gap-3 p-3 border border-[var(--accent)] rounded-[12px] bg-[var(--surface-alt)]"
          >
            <div className="flex items-center justify-between gap-2 text-caption">
              <span className="font-semibold text-[var(--text)]">{t.player.title}</span>
              <span className="text-[var(--muted)]">
                {t.player.moveCount}:{' '}
                {formatDigits(solutionMoves.length, useKurdishDigits)}
              </span>
            </div>

            {solutionMoves.length === 0 ? (
              <div className="text-caption text-[var(--text)]">{t.player.completed}</div>
            ) : (
              <>
                <div className="ltr-block flex flex-wrap gap-1.5" data-testid="solution-moves-list">
                  {solutionMoves.map((mv, idx) => {
                    const isCurrent = idx === solutionStep;
                    const isDone = idx < solutionStep;
                    return (
                      <span
                        key={`${idx}-${mv}`}
                        className={`px-2 py-1 rounded-[6px] border text-caption font-mono ${
                          isCurrent
                            ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                            : isDone
                              ? 'bg-[var(--surface-alt)] text-[var(--muted)] border-[var(--border)]'
                              : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)]'
                        }`}
                      >
                        {mv}
                      </span>
                    );
                  })}
                </div>

                {/* Current move explanation */}
                <div className="p-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] text-caption">
                  {currentMoveNotation ? (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="ltr-block font-mono font-semibold text-base text-[var(--text)]">
                          {currentMoveNotation}
                        </span>
                        <span className="text-caption text-[var(--muted)]">
                          {t.player.stepOf}{' '}
                          {formatDigits(solutionStep + 1, useKurdishDigits)} /{' '}
                          {formatDigits(solutionMoves.length, useKurdishDigits)}
                        </span>
                      </div>
                      <div data-testid="current-move-description" className="text-[var(--text)]">
                        {describeMove(lang, currentMoveNotation)}
                      </div>
                    </div>
                  ) : (
                    <div data-testid="solution-completed-text" className="font-medium text-[var(--text)]">
                      {t.player.completed}
                    </div>
                  )}
                </div>

                {/* Player buttons */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleStepBack}
                    disabled={isAnimating || isActionPending || solutionStep <= 0}
                    className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] hover:opacity-90 text-caption font-medium text-[var(--text)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ui-transition"
                  >
                    {t.player.back}
                  </button>
                  <button
                    type="button"
                    onClick={handleStepNext}
                    disabled={isAnimating || isActionPending || solutionStep >= solutionMoves.length}
                    className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] hover:opacity-90 text-caption font-medium text-[var(--text)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ui-transition"
                  >
                    {t.player.next}
                  </button>
                  <button
                    type="button"
                    data-testid="solution-autoplay-btn"
                    onClick={handleAutoPlayToggle}
                    disabled={isActionPending || solutionStep >= solutionMoves.length}
                    className="min-h-[44px] px-3 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 text-caption font-medium disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ui-transition"
                  >
                    {isAutoPlaying ? t.player.pause : t.player.autoPlay}
                  </button>
                </div>

                {/* Explicit Auto-Solve Seconds-per-Move Chooser inside Player */}
                <div className="flex flex-col gap-2 pt-2 border-t border-[var(--border)]">
                  <div className="flex items-center justify-between gap-2 text-caption">
                    <label
                      htmlFor="autoplay-speed-slider"
                      className="font-medium text-[var(--text)]"
                    >
                      {t.cube.secondsPerMoveLabel}
                    </label>
                    <span
                      data-testid="autoplay-speed-value"
                      className={`shrink-0 whitespace-nowrap font-semibold text-[var(--accent)] ${
                        useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                      }`}
                    >
                      {speedText}
                    </span>
                  </div>
                  <input
                    id="autoplay-speed-slider"
                    data-testid="autoplay-speed-slider"
                    type="range"
                    min={0.5}
                    max={5.0}
                    step={0.5}
                    value={secondsPerMove}
                    onChange={(e) => onChangeSecondsPerMove(Number(e.target.value))}
                    style={{ accentColor: 'var(--accent)' }}
                    className="w-full cursor-pointer"
                  />
                  <div className="ltr-block grid grid-cols-5 gap-1.5">
                    {[1.0, 1.5, 2.0, 3.0, 4.0].map((sec) => {
                      const active = Math.abs(secondsPerMove - sec) < 0.05;
                      return (
                        <button
                          key={sec}
                          type="button"
                          data-testid={`speed-preset-${sec}`}
                          onClick={() => onChangeSecondsPerMove(sec)}
                          className={`min-h-[36px] px-1 border rounded-[6px] text-caption cursor-pointer ui-transition ${
                            useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                          } ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-semibold'
                              : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-alt)]'
                          }`}
                        >
                          {formatDigits(sec.toFixed(1), useKurdishDigits)}s
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Speed slider (shown here when Solution Player is closed; otherwise inside Solution Player) */}
        {solutionMoves === null && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-caption">
              <label htmlFor="turn-speed-slider" className="font-medium text-[var(--text)]">
                {t.cube.secondsPerMoveLabel}
              </label>
              <span
                data-testid="cube-speed-value"
                className={`shrink-0 whitespace-nowrap text-[var(--muted)] ${
                  useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
                }`}
              >
                {speedText}
              </span>
            </div>
            <input
              id="turn-speed-slider"
              data-testid="turn-speed-slider"
              type="range"
              min={0.5}
              max={5.0}
              step={0.5}
              value={secondsPerMove}
              onChange={(e) => onChangeSecondsPerMove(Number(e.target.value))}
              style={{ accentColor: 'var(--accent)' }}
              className="w-full cursor-pointer"
            />
          </div>
        )}

        {/* Manual Move Buttons */}
        <div className="flex flex-col gap-2">
          <div className="text-caption font-medium text-[var(--muted)]">
            {cubeState.size === 4 ? t.cube.outerMoves : t.cube.manualMoves}
          </div>
          <div className="ltr-block grid grid-cols-6 gap-1.5">
            {OUTER_MOVES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleManualMove(m)}
                className="min-h-[44px] border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-85 text-caption font-mono text-[var(--text)] cursor-pointer ui-transition"
              >
                {m}
              </button>
            ))}
          </div>

          {cubeState.size === 4 && (
            <>
              <div className="text-caption font-medium text-[var(--muted)] mt-1">
                {t.cube.innerMoves}
              </div>
              <div className="ltr-block grid grid-cols-6 gap-1.5">
                {INNER_MOVES_4X4.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleManualMove(m)}
                    className="min-h-[44px] border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-85 text-caption font-mono text-[var(--text)] cursor-pointer ui-transition"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
