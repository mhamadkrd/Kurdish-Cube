import { useState } from 'react';
import { createSolvedState } from '../cube/engine';
import { StickerColor } from '../cube/types';
import { LanguageCode, TRANSLATIONS } from '../i18n';
import { CubeCanvas } from './CubeCanvas';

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
    <div className="max-w-5xl mx-auto flex flex-col gap-6" data-testid="home-view">
      {/* Compact Header */}
      <div className="flex flex-col gap-1">
        <h2 className="text-title m-0">{ht.title}</h2>
        <p className="text-body text-[var(--muted)] m-0">{ht.subtitle}</p>
      </div>

      {/* Main Split: 2x2 Action Cards + Small Auto-Rotating 3D Cube */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {actionCards.map((card) => (
            <button
              key={card.target}
              type="button"
              data-testid={`home-card-${card.target}`}
              onClick={() => onNavigate(card.target)}
              className="ui-card min-h-[120px] p-5 text-start flex flex-col justify-between gap-2 cursor-pointer hover:border-[var(--accent)] ui-transition"
            >
              <span className="text-heading text-[var(--text)]">{card.title}</span>
              <span className="text-caption text-[var(--muted)]">{card.desc}</span>
            </button>
          ))}
        </div>

        <div className="ui-card p-3 flex flex-col gap-2 min-w-0">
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
            heightClassName="h-[230px]"
            testId="home-preview-cube"
          />
        </div>
      </div>
    </div>
  );
}
