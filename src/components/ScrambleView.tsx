import { useState } from 'react';
import {
  generateScramble,
  validateScrambleNotation,
} from '../cube/engine';
import { CubeSize } from '../cube/types';
import { formatDigits, LanguageCode, TRANSLATIONS } from '../i18n';

export type ScrambleHistoryItem = {
  id: string;
  size: CubeSize;
  moves: string[];
  createdAt: number;
};

const HISTORY_STORAGE_KEY = 'kurdish-cube-scramble-history-v1';

function defaultLengthForSize(size: CubeSize): number {
  return size === 2 ? 10 : size === 3 ? 20 : 40;
}

function loadScrambleHistory(): ScrambleHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

function saveScrambleHistory(items: ScrambleHistoryItem[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items.slice(0, 10)));
  } catch {
    // ignore storage errors
  }
}

type ScrambleViewProps = {
  lang: LanguageCode;
  useKurdishDigits: boolean;
  onApplyScrambleToCube: (size: CubeSize, moves: string[], animated: boolean) => void;
};

export function ScrambleView({
  lang,
  useKurdishDigits,
  onApplyScrambleToCube,
}: ScrambleViewProps) {
  const t = TRANSLATIONS[lang];
  const sp = t.scramblePage;

  const [size, setSize] = useState<CubeSize>(3);
  const [length, setLength] = useState<number>(20);
  const [currentScramble, setCurrentScramble] = useState<string[]>(() =>
    generateScramble(3, 20)
  );
  const [applyAnimated, setApplyAnimated] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  const [history, setHistory] = useState<ScrambleHistoryItem[]>(loadScrambleHistory);

  const pushHistory = (sz: CubeSize, moves: string[]) => {
    const item: ScrambleHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      size: sz,
      moves,
      createdAt: Date.now(),
    };
    setHistory((prev) => {
      const next = [item, ...prev].slice(0, 10);
      saveScrambleHistory(next);
      return next;
    });
  };

  const handleSizeChange = (newSize: CubeSize) => {
    const defLen = defaultLengthForSize(newSize);
    setSize(newSize);
    setLength(defLen);
    setCustomError(null);
    const next = generateScramble(newSize, defLen);
    setCurrentScramble(next);
  };

  const handleGenerate = () => {
    const next = generateScramble(size, length);
    setCurrentScramble(next);
    setCopied(false);
    pushHistory(size, next);
  };

  const handleCopy = async () => {
    const text = currentScramble.join(' ');
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // clipboard fallback ignored if restricted
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleApplyGenerated = () => {
    pushHistory(size, currentScramble);
    onApplyScrambleToCube(size, currentScramble, applyAnimated);
  };

  const handleCustomApply = () => {
    setCustomError(null);
    const check = validateScrambleNotation(customInput, size);
    if (!check.valid) {
      if (check.reason === 'empty') {
        setCustomError(sp.customEmptyError);
      } else {
        setCustomError(
          sp.customInvalidTokenError.replace('{token}', check.token ?? '')
        );
      }
      return;
    }
    setCurrentScramble(check.moves);
    pushHistory(size, check.moves);
    onApplyScrambleToCube(size, check.moves, applyAnimated);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-4" data-testid="scramble-view">
      <div className="flex flex-col gap-1">
        <h2 className="text-title m-0">{sp.title}</h2>
        <p className="text-body text-[var(--muted)] m-0">{sp.subtitle}</p>
      </div>

      {/* Generator Card */}
      <div className="ui-card p-4 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-caption font-semibold text-[var(--muted)]">
              {sp.sizeLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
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
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-caption">
              <label htmlFor="scramble-length-range" className="font-semibold text-[var(--muted)]">
                {sp.lengthLabel}
              </label>
              <span className="font-medium text-[var(--text)]">
                {formatDigits(length, useKurdishDigits)}
              </span>
            </div>
            <input
              id="scramble-length-range"
              type="range"
              min={4}
              max={60}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              style={{ accentColor: 'var(--accent)' }}
              className="w-full min-h-[44px] cursor-pointer"
            />
          </div>
        </div>

        {/* Scramble Box */}
        <div className="ui-surface-alt p-4">
          <div
            data-testid="scramble-output"
            className="ltr-block font-mono text-heading break-words text-[var(--text)]"
          >
            {currentScramble.join(' ')}
          </div>
        </div>

        {/* Apply Mode & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setApplyAnimated(true)}
              className={`min-h-[44px] px-3 border rounded-[8px] text-caption cursor-pointer ui-transition ${
                applyAnimated
                  ? 'bg-[var(--surface-alt)] border-[var(--accent)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
              }`}
            >
              {sp.applyModeAnimated}
            </button>
            <button
              type="button"
              onClick={() => setApplyAnimated(false)}
              className={`min-h-[44px] px-3 border rounded-[8px] text-caption cursor-pointer ui-transition ${
                !applyAnimated
                  ? 'bg-[var(--surface-alt)] border-[var(--accent)] text-[var(--text)] font-semibold'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--muted)]'
              }`}
            >
              {sp.applyModeInstant}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="scramble-generate-btn"
              onClick={handleGenerate}
              className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer"
            >
              {sp.generate}
            </button>
            <button
              type="button"
              data-testid="scramble-copy-btn"
              onClick={handleCopy}
              className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer"
            >
              {copied ? sp.copied : sp.copy}
            </button>
            <button
              type="button"
              data-testid="scramble-apply-btn"
              onClick={handleApplyGenerated}
              className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 text-caption font-medium cursor-pointer"
            >
              {sp.applyToCube}
            </button>
          </div>
        </div>
      </div>

      {/* Custom Notation Input */}
      <div className="ui-card p-4 flex flex-col gap-3">
        <label htmlFor="custom-scramble-input" className="text-heading">
          {sp.customLabel}
        </label>
        <p className="text-caption text-[var(--muted)] m-0">{sp.customHint}</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="custom-scramble-input"
            type="text"
            value={customInput}
            onChange={(e) => {
              setCustomInput(e.target.value);
              setCustomError(null);
            }}
            placeholder={sp.customPlaceholder}
            data-testid="custom-scramble-input"
            className="ltr-block flex-1 min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] font-mono text-body text-[var(--text)]"
          />
          <button
            type="button"
            data-testid="custom-scramble-apply-btn"
            onClick={handleCustomApply}
            className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 text-caption font-medium shrink-0 cursor-pointer"
          >
            {sp.customApply}
          </button>
        </div>

        {customError && (
          <div
            role="alert"
            data-testid="custom-scramble-error"
            className="p-3 border border-[var(--danger)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--danger)]"
          >
            {customError}
          </div>
        )}
      </div>

      {/* History of last 10 scrambles */}
      <div className="ui-card p-4 flex flex-col gap-3">
        <h3 className="text-heading m-0">{sp.historyTitle}</h3>
        {history.length === 0 ? (
          <div className="ui-surface-alt p-4 text-caption text-[var(--muted)]">
            {sp.historyEmpty}
          </div>
        ) : (
          <div className="flex flex-col gap-2" data-testid="scramble-history-list">
            {history.map((item) => (
              <div
                key={item.id}
                className="ui-surface-alt p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="ltr-block px-2 py-0.5 border border-[var(--border)] rounded-[6px] bg-[var(--surface)] text-caption font-mono text-[var(--muted)] shrink-0">
                    {item.size}x{item.size}
                  </span>
                  <span className="ltr-block font-mono text-caption text-[var(--text)] break-all">
                    {item.moves.join(' ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onApplyScrambleToCube(item.size, item.moves, applyAnimated)}
                  className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] hover:opacity-90 text-caption font-medium text-[var(--text)] shrink-0 cursor-pointer"
                >
                  {sp.historyLoad}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
