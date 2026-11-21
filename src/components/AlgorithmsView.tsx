import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlgorithmEntry,
  buildAlgorithmCaseState,
  getVerifiedAlgorithms,
} from '../algorithms/algorithms';
import { applyMove, createSolvedState } from '../cube/engine';
import { CubeState, StickerColor } from '../cube/types';
import {
  AlgorithmCategory,
  formatDigits,
  LanguageCode,
  TRANSLATIONS,
} from '../i18n';
import { CubeCanvas, CubeCanvasHandle } from './CubeCanvas';

type AlgorithmsViewProps = {
  lang: LanguageCode;
  secondsPerMove: number;
  reduceMotion: boolean;
  useKurdishDigits: boolean;
  palette: Record<StickerColor, string>;
  sceneBgHex: string;
};

type CategoryFilter = 'all' | AlgorithmCategory;

function CasePreviewGrid({
  alg,
  palette,
}: {
  alg: AlgorithmEntry;
  palette: Record<StickerColor, string>;
}) {
  const caseState = useMemo(() => buildAlgorithmCaseState(alg), [alg]);
  const n = caseState.size;
  const topColor = caseState.faces.U[n === 3 ? 4 : 0];
  const isOll = alg.category === 'oll';

  const colorOf = (sc: StickerColor) => {
    if (isOll) {
      return sc === 'W' ? palette.Y : '#3A3A38';
    }
    return palette[sc];
  };

  // Show compact top grid + 4 outer strips
  const cellPx = n === 4 ? 10 : 14;
  return (
    <div
      className="ltr-block inline-grid gap-0.5 p-1 border border-[var(--border)] rounded-[6px] bg-[var(--surface)] shrink-0"
      aria-hidden="true"
      style={{
        gridTemplateColumns: `5px repeat(${n}, ${cellPx}px) 5px`,
        gridTemplateRows: `5px repeat(${n}, ${cellPx}px) 5px`,
      }}
    >
      {/* Top-left blank */}
      <div />
      {/* B strip (indices n-1 down to 0) */}
      {Array.from({ length: n }).map((_, c) => {
        const sc = caseState.faces.B[n - 1 - c];
        return (
          <div
            key={`b-${c}`}
            style={{ backgroundColor: isOll ? (sc === topColor ? palette.Y : 'transparent') : palette[sc] }}
            className="rounded-[1px]"
          />
        );
      })}
      <div />

      {/* Middle rows: L strip + U row + R strip */}
      {Array.from({ length: n }).map((_, r) => (
        <div key={`row-${r}`} className="contents">
          {/* L[r] */}
          <div
            style={{
              backgroundColor: isOll
                ? caseState.faces.L[r] === topColor
                  ? palette.Y
                  : 'transparent'
                : palette[caseState.faces.L[r]],
            }}
            className="rounded-[1px]"
          />
          {Array.from({ length: n }).map((__, c) => (
            <div
              key={`u-${r}-${c}`}
              style={{ backgroundColor: colorOf(caseState.faces.U[r * n + c]) }}
              className="rounded-[2px] border border-black/25"
            />
          ))}
          {/* R[n - 1 - r] */}
          <div
            style={{
              backgroundColor: isOll
                ? caseState.faces.R[n - 1 - r] === topColor
                  ? palette.Y
                  : 'transparent'
                : palette[caseState.faces.R[n - 1 - r]],
            }}
            className="rounded-[1px]"
          />
        </div>
      ))}

      {/* Bottom row: F[0..n-1] */}
      <div />
      {Array.from({ length: n }).map((_, c) => {
        const sc = caseState.faces.F[c];
        return (
          <div
            key={`f-${c}`}
            style={{ backgroundColor: isOll ? (sc === topColor ? palette.Y : 'transparent') : palette[sc] }}
            className="rounded-[1px]"
          />
        );
      })}
      <div />
    </div>
  );
}

export function AlgorithmsView({
  lang,
  secondsPerMove,
  reduceMotion,
  useKurdishDigits,
  palette,
  sceneBgHex,
}: AlgorithmsViewProps) {
  const t = TRANSLATIONS[lang];
  const at = t.algorithms;

  const allAlgorithms = useMemo(() => getVerifiedAlgorithms(), []);

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [search, setSearch] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [cubeState, setCubeState] = useState<CubeState>(() => createSolvedState(3));
  const [syncVersion, setSyncVersion] = useState(0);

  const canvasRef = useRef<CubeCanvasHandle | null>(null);
  const stateRef = useRef(cubeState);
  stateRef.current = cubeState;
  const playTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (playTimerRef.current !== null) clearTimeout(playTimerRef.current);
    };
  }, []);

  const getLocalizedName = (alg: AlgorithmEntry): string => {
    if (alg.category === 'beginner' && alg.nameKey && at.beginnerNames[alg.nameKey]) {
      return at.beginnerNames[alg.nameKey];
    }
    if (alg.category === 'parity4x4' && alg.nameKey && at.parityNames[alg.nameKey]) {
      return at.parityNames[alg.nameKey];
    }
    return alg.title;
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allAlgorithms.filter((alg) => {
      if (category !== 'all' && alg.category !== category) return false;
      if (!q) return true;
      const localName = getLocalizedName(alg).toLowerCase();
      return (
        alg.title.toLowerCase().includes(q) ||
        localName.includes(q) ||
        alg.notation.toLowerCase().includes(q)
      );
    });
  }, [allAlgorithms, category, search, lang]);

  const handlePlay = (alg: AlgorithmEntry) => {
    if (playTimerRef.current !== null) clearTimeout(playTimerRef.current);
    canvasRef.current?.clearQueue();
    const startState = buildAlgorithmCaseState(alg);
    setCubeState(startState);
    stateRef.current = startState;
    setSyncVersion((v) => v + 1);
    setPlayingId(alg.id);

    playTimerRef.current = window.setTimeout(() => {
      canvasRef.current?.animateMoves(alg.moves);
    }, 80);
  };

  const handleCopy = async (alg: AlgorithmEntry) => {
    try {
      await navigator.clipboard?.writeText(alg.notation);
    } catch {
      // ignore clipboard restriction
    }
    setCopiedId(alg.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === alg.id ? null : cur));
    }, 1500);
  };

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: at.allCategories },
    { id: 'beginner', label: at.categories.beginner },
    { id: 'oll', label: at.categories.oll },
    { id: 'pll', label: at.categories.pll },
    { id: 'parity4x4', label: at.categories.parity4x4 },
  ];

  const countText = at.countLabel.replace(
    '{count}',
    formatDigits(filtered.length, useKurdishDigits)
  );

  return (
    <div className="flex flex-col gap-4 min-w-0" data-testid="algorithms-view">
      {/* Header + Search + Category Tabs */}
      <div className="ui-card p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-title m-0">{at.title}</h2>
            <p className="text-body text-[var(--muted)] m-0">{at.subtitle}</p>
          </div>
          <span className="text-caption font-semibold text-[var(--muted)]" data-testid="algorithms-count">
            {countText}
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={at.searchPlaceholder}
            data-testid="algorithms-search"
            className="flex-1 min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-body text-[var(--text)]"
          />
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`alg-filter-${cat.id}`}
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                      : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split: 3D Preview Stage + Filtered Algorithm Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-4 items-start min-w-0">
        {/* Sticky 3D Preview Stage */}
        <div className="ui-card p-3 flex flex-col gap-2 lg:sticky lg:top-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-semibold text-[var(--muted)]">
              {at.cubeStageTitle}
            </span>
            <button
              type="button"
              onClick={() => {
                canvasRef.current?.clearQueue();
                setPlayingId(null);
                const solved = createSolvedState(cubeState.size);
                setCubeState(solved);
                stateRef.current = solved;
                setSyncVersion((v) => v + 1);
              }}
              className="min-h-[36px] px-2.5 border border-[var(--border)] rounded-[6px] bg-[var(--surface-alt)] text-caption text-[var(--text)] cursor-pointer"
            >
              {at.resetCube}
            </button>
          </div>
          <CubeCanvas
            ref={canvasRef}
            state={cubeState}
            syncVersion={syncVersion}
            secondsPerMove={secondsPerMove}
            palette={palette}
            reduceMotion={reduceMotion}
            sceneBgHex={sceneBgHex}
            heightClassName="h-[260px] sm:h-[300px]"
            testId="algorithms-cube-canvas"
            onMoveApplied={(mv) => {
              const next = applyMove(stateRef.current, mv);
              stateRef.current = next;
              setCubeState(next);
            }}
            onQueueIdle={() => setPlayingId(null)}
          />
        </div>

        {/* Cards Grid */}
        <div className="min-w-0">
          {filtered.length === 0 ? (
            <div
              data-testid="algorithms-empty"
              className="ui-card p-6 text-center text-body text-[var(--muted)]"
            >
              {at.emptyState}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="algorithms-grid">
              {filtered.map((alg) => {
                const isThisPlaying = playingId === alg.id;
                const isCopied = copiedId === alg.id;
                return (
                  <div
                    key={alg.id}
                    data-testid={`alg-card-${alg.id}`}
                    className="ui-card p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="text-body font-semibold text-[var(--text)]">
                          {getLocalizedName(alg)}
                        </span>
                        <span className="ltr-block font-mono text-caption text-[var(--muted)] break-words">
                          {alg.notation}
                        </span>
                      </div>
                      <CasePreviewGrid alg={alg} palette={palette} />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        data-testid={`alg-play-${alg.id}`}
                        onClick={() => handlePlay(alg)}
                        className="flex-1 min-h-[44px] px-3 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 text-caption font-medium cursor-pointer ui-transition"
                      >
                        {isThisPlaying ? at.playing : at.play}
                      </button>
                      <button
                        type="button"
                        data-testid={`alg-copy-${alg.id}`}
                        onClick={() => handleCopy(alg)}
                        className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer ui-transition"
                      >
                        {isCopied ? at.copied : at.copy}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
