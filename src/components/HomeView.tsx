import { useState } from 'react';
import { createSolvedState } from '../cube/engine';
import { StickerColor } from '../cube/types';
import { LanguageCode, TRANSLATIONS } from '../i18n';
import { CubeCanvas } from './CubeCanvas';

function KurdistanFlag() {
  return (
    <svg
      aria-label="Kurdistan flag"
      role="img"
      viewBox="0 0 96 64"
      className="w-14 h-9 sm:w-16 sm:h-10 shrink-0 rounded-[5px] shadow-sm"
    >
      <rect width="96" height="21.34" fill="#ED1C24" />
      <rect y="21.34" width="96" height="21.33" fill="#FFFFFF" />
      <rect y="42.67" width="96" height="21.33" fill="#159447" />
      <circle cx="48" cy="32" r="12.5" fill="#F6D12F" />
      <circle cx="48" cy="32" r="5.2" fill="#FFFFFF" />
      <path
        d="M48 17.2 50.1 25l6.8-4.4-3.4 7.4 8-1.1-6.7 4.7 6.7 4.7-8-1.1 3.4 7.4-6.8-4.4L48 46l-2.1-7.8-6.8 4.4 3.4-7.4-8 1.1 6.7-4.7-6.7-4.7 8 1.1-3.4-7.4 6.8 4.4Z"
        fill="#F6D12F"
      />
    </svg>
  );
}

export type NavSection =
  | 'home'
  | 'solve'
  | 'learn'
  | 'algorithms'
  | 'scramble'
  | 'timer'
  | 'settings'
  | 'about';

type HomeViewProps = {
  lang: LanguageCode;
  reduceMotion: boolean;
  palette: Record<StickerColor, string>;
  sceneBgHex: string;
  onNavigate: (section: NavSection) => void;
};

export function HomeView({
  lang,
  reduceMotion,
  palette,
  sceneBgHex,
  onNavigate,
}: HomeViewProps) {
  const t = TRANSLATIONS[lang];
  const ht = t.home;
  const [previewState] = useState(() => createSolvedState(3));

  const actionCards: Array<{
    target: NavSection;
    title: string;
    desc: string;
  }> = [
    {
      target: 'solve',
      title: ht.solveCardTitle,
      desc: ht.solveCardDesc,
    },
    {
      target: 'learn',
      title: ht.learnCardTitle,
      desc: ht.learnCardDesc,
    },
    {
      target: 'algorithms',
      title: ht.algorithmsCardTitle,
      desc: ht.algorithmsCardDesc,
    },
    {
      target: 'timer',
      title: ht.timerCardTitle,
      desc: ht.timerCardDesc,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6" data-testid="home-view">
      {/* Compact Header */}
      <div className="ui-card p-5 sm:p-6 flex items-center gap-4 sm:gap-5">
        <KurdistanFlag />
        <div className="flex flex-col gap-1">
          <h2 className="text-title m-0">{ht.title}</h2>
          <p className="text-body text-[var(--muted)] m-0">{ht.subtitle}</p>
        </div>
      </div>

      {/* Main Split: 2x2 Action Cards + Small Auto-Rotating 3D Cube */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-5 items-stretch min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 auto-rows-fr">
          {actionCards.map((card) => (
            <button
              key={card.target}
              type="button"
              data-testid={`home-card-${card.target}`}
              onClick={() => onNavigate(card.target)}
              className="ui-card min-h-[120px] lg:min-h-[148px] p-5 sm:p-6 text-start flex flex-col justify-between gap-3 cursor-pointer hover:border-[var(--accent)] ui-transition"
            >
              <span className="text-heading text-[var(--text)]">{card.title}</span>
              <span className="text-caption text-[var(--muted)]">{card.desc}</span>
            </button>
          ))}
        </div>

        <div className="ui-card p-4 flex flex-col gap-3 min-w-0 lg:min-h-[360px]">
          <div className="text-caption font-medium text-[var(--muted)] px-1">
            {ht.previewLabel}
          </div>
          <CubeCanvas
            state={previewState}
            syncVersion={0}
            secondsPerMove={1.0}
            palette={palette}
            reduceMotion={reduceMotion}
            autoRotate={true}
            disabled={true}
            sceneBgHex={sceneBgHex}
            heightClassName="h-[240px] lg:h-[310px] lg:flex-1"
            testId="home-preview-cube"
          />
        </div>
      </div>
    </div>
  );
}
