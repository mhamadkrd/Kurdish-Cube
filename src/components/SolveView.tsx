import { CubeState, PaintState, StickerColor } from '../cube/types';
import { LanguageCode, TRANSLATIONS } from '../i18n';
import { CubeView } from './CubeView';
import { PaintView } from './PaintView';
import { CameraScanView } from './CameraScanView';

export type SolveSubMode = 'cube' | 'paint' | 'scan';

type SolveViewProps = {
  lang: LanguageCode;
  subMode: SolveSubMode;
  onChangeSubMode: (mode: SolveSubMode) => void;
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
  isDarkTheme: boolean;
  queuedAnimation: { id: number; moves: string[] } | null;
  onConsumeQueuedAnimation: () => void;
  externalPaintState: PaintState | null;
  onConsumeExternalPaint: () => void;
  onSetExternalPaint: (paint: PaintState) => void;
  onChangeSecondsPerMove: (secondsPerMove: number) => void;
  onUpdateCube: (
    nextState: CubeState,
    options?: { bumpSync?: boolean; clearSolution?: boolean }
  ) => void;
  onSetScramble: (moves: string[]) => void;
  onSetSolution: (moves: string[] | null, step: number) => void;
  onLoadSolutionInCube: (state: CubeState, moves: string[]) => void;
};

export function SolveView({
  lang,
  subMode,
  onChangeSubMode,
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
  isDarkTheme,
  queuedAnimation,
  onConsumeQueuedAnimation,
  externalPaintState,
  onConsumeExternalPaint,
  onSetExternalPaint,
  onChangeSecondsPerMove,
  onUpdateCube,
  onSetScramble,
  onSetSolution,
  onLoadSolutionInCube,
}: SolveViewProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="flex flex-col gap-4 min-w-0" data-testid="solve-view">
      {/* Sub-mode switcher: Cube / Paint / Camera Scan */}
      <div
        role="tablist"
        aria-label={t.nav.solve}
        className="inline-grid grid-cols-3 gap-2 w-full sm:w-auto"
      >
        {(
          [
            { id: 'cube', label: t.solveTabs.cube },
            { id: 'paint', label: t.solveTabs.paint },
            { id: 'scan', label: t.solveTabs.scan },
          ] as Array<{ id: SolveSubMode; label: string }>
        ).map((tab) => {
          const active = subMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`solve-subtab-${tab.id}`}
              onClick={() => onChangeSubMode(tab.id)}
              className={`min-h-[44px] px-4 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                  : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-alt)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {subMode === 'cube' && (
        <CubeView
          lang={lang}
          cubeState={cubeState}
          syncVersion={syncVersion}
          initialScramble={initialScramble}
          solutionMoves={solutionMoves}
          solutionStep={solutionStep}
          secondsPerMove={secondsPerMove}
          reduceMotion={reduceMotion}
          useKurdishDigits={useKurdishDigits}
          palette={palette}
          sceneBgHex={sceneBgHex}
          queuedAnimation={queuedAnimation}
          onConsumeQueuedAnimation={onConsumeQueuedAnimation}
          onChangeSecondsPerMove={onChangeSecondsPerMove}
          onUpdateCube={onUpdateCube}
          onSetScramble={onSetScramble}
          onSetSolution={onSetSolution}
        />
      )}

      {subMode === 'paint' && (
        <PaintView
          lang={lang}
          useKurdishDigits={useKurdishDigits}
          palette={palette}
          reduceMotion={reduceMotion}
          sceneBgHex={sceneBgHex}
          isDarkTheme={isDarkTheme}
          externalPaintState={externalPaintState}
          onConsumeExternalPaint={onConsumeExternalPaint}
          onLoadSolutionInCube={onLoadSolutionInCube}
        />
      )}

      {subMode === 'scan' && (
        <CameraScanView
          lang={lang}
          useKurdishDigits={useKurdishDigits}
          palette={palette}
          reduceMotion={reduceMotion}
          sceneBgHex={sceneBgHex}
          isDarkTheme={isDarkTheme}
          onCompleteScan={(paint) => {
            onSetExternalPaint(paint);
            onChangeSubMode('paint');
          }}
          onFallbackToPaint={() => onChangeSubMode('paint')}
        />
      )}
    </div>
  );
}
