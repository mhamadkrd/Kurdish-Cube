import { useEffect, useRef, useState } from 'react';
import { applyMove, applyMoves, createSolvedState } from '../cube/engine';
import { CubeState, StickerColor } from '../cube/types';
import { formatDigits, LanguageCode, LessonKey, TranslationKeys, TRANSLATIONS } from '../i18n';
import {
  BEGINNER_COURSES,
  BeginnerCourse,
  EXTRA_GUIDES,
  LEARN_LESSONS,
  loadLearnCompleted,
  saveLearnCompleted,
} from '../learn/lessons';
import { CubeCanvas, CubeCanvasHandle } from './CubeCanvas';

type LearnViewProps = {
  lang: LanguageCode;
  secondsPerMove: number;
  reduceMotion: boolean;
  useKurdishDigits: boolean;
  palette: Record<StickerColor, string>;
  sceneBgHex: string;
};

export function LearnView({
  lang,
  secondsPerMove,
  reduceMotion,
  useKurdishDigits,
  palette,
  sceneBgHex,
}: LearnViewProps) {
  const t = TRANSLATIONS[lang];
  const lt = t.learn;
  const courseCopy = lt.course!;

  const canvasRef = useRef<CubeCanvasHandle | null>(null);

  const [selectedId, setSelectedId] = useState<LessonKey>('basics');
  const [selectedStep, setSelectedStep] = useState(0);
  const [activeGuideId, setActiveGuideId] = useState<'g2x2' | 'g4x4' | null>(null);
  const [completed, setCompleted] = useState<LessonKey[]>(loadLearnCompleted);
  const [cubeState, setCubeState] = useState<CubeState>(() =>
    applyMoves(LEARN_LESSONS[0].buildExampleState(), LEARN_LESSONS[0].demoMoves)
  );
  const [syncVersion, setSyncVersion] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [checkResult, setCheckResult] = useState<'idle' | 'pass' | 'fail'>('idle');
  const [courseSize, setCourseSize] = useState<2 | 3 | 4>(3);

  const selectedCourse = BEGINNER_COURSES.find((item) => item.size === courseSize) ?? BEGINNER_COURSES[0];
  const selectedGuideCopy = courseSize === 2 ? lt.guides.g2x2 : lt.guides.g4x4;
  const localizedCourse = courseSize === 3
    ? selectedCourse
    : {
        ...selectedCourse,
        title: selectedGuideCopy.title,
        description: selectedGuideCopy.goal,
        stages: selectedCourse.stages.map((stage, index) => ({
          ...stage,
          title: selectedGuideCopy.steps[index % selectedGuideCopy.steps.length],
          goal: selectedGuideCopy.goal,
          steps: [selectedGuideCopy.steps[index % selectedGuideCopy.steps.length]],
        })),
      };

  const stateRef = useRef(cubeState);
  stateRef.current = cubeState;
  const playTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (playTimerRef.current !== null) clearTimeout(playTimerRef.current);
    };
  }, []);

  const currentIndex = LEARN_LESSONS.findIndex((l) => l.id === selectedId);
  const currentLesson = LEARN_LESSONS[Math.max(0, currentIndex)];
  const activeGuide = activeGuideId
    ? EXTRA_GUIDES.find((g) => g.id === activeGuideId) ?? null
    : null;

  const progressPct = Math.round((completed.length / LEARN_LESSONS.length) * 100);

  // Each lesson previously exposed only its scrambled starting state, even
  // though the UI listed several instructional steps. Build a preview state
  // for the selected step so the cube visibly follows the lesson progression.
  const getLessonStepState = (lesson: (typeof LEARN_LESSONS)[number], stepIndex: number) => {
    const setup = lesson.buildExampleState();
    if (stepIndex === 0) return applyMoves(setup, lesson.demoMoves);
    const stepCount = Math.max(1, lt.lessons[lesson.id].steps.length);
    const moveCount = Math.ceil((lesson.demoMoves.length * (stepIndex + 1)) / stepCount);
    return applyMoves(setup, lesson.demoMoves.slice(0, moveCount));
  };

  const loadStateSync = (next: CubeState) => {
    canvasRef.current?.clearQueue();
    setIsPlaying(false);
    setCheckResult('idle');
    setCubeState(next);
    stateRef.current = next;
    setSyncVersion((v) => v + 1);
  };

  const selectLesson = (lessonId: LessonKey) => {
    setActiveGuideId(null);
    setSelectedId(lessonId);
    const found = LEARN_LESSONS.find((l) => l.id === lessonId) ?? LEARN_LESSONS[0];
    setSelectedStep(0);
    loadStateSync(getLessonStepState(found, 0));
  };

  const selectStep = (stepIndex: number) => {
    setSelectedStep(stepIndex);
    loadStateSync(getLessonStepState(currentLesson, stepIndex));
  };

  const handlePlayMoves = (moves: string[], resetState?: CubeState) => {
    if (playTimerRef.current !== null) clearTimeout(playTimerRef.current);
    if (resetState) {
      loadStateSync(resetState);
      playTimerRef.current = window.setTimeout(() => {
        setIsPlaying(true);
        canvasRef.current?.animateMoves(moves);
      }, 60);
    } else {
      setCheckResult('idle');
      setIsPlaying(true);
      canvasRef.current?.animateMoves(moves);
    }
  };

  const handleMoveApplied = (moveStr: string) => {
    const next = applyMove(stateRef.current, moveStr);
    stateRef.current = next;
    setCubeState(next);
  };

  const handleQueueIdle = () => {
    setIsPlaying(false);
  };

  const handleCheckProgress = () => {
    const passed = currentLesson.checkProgress(stateRef.current);
    setCheckResult(passed ? 'pass' : 'fail');
    if (passed && !completed.includes(currentLesson.id)) {
      const next = [...completed, currentLesson.id];
      setCompleted(next);
      saveLearnCompleted(next);
    }
  };

  return (
    <div className="flex flex-col gap-4 min-w-0" data-testid="learn-view">
      {/* Header & Overall Progress */}
      <div className="ui-card p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-title m-0">{lt.title}</h2>
            <p className="text-body text-[var(--muted)] m-0">{lt.subtitle}</p>
          </div>
          <div className="text-caption font-semibold text-[var(--text)]" data-testid="learn-progress-count">
            {lt.progressLabel}: {formatDigits(completed.length, useKurdishDigits)} /{' '}
            {formatDigits(LEARN_LESSONS.length, useKurdishDigits)}
          </div>
        </div>
        <div className="w-full h-2.5 bg-[var(--surface-alt)] border border-[var(--border)] rounded-[6px] overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] ui-transition"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="ui-card p-3 flex flex-wrap items-center gap-2" aria-label={courseCopy.method}>
        <span className="text-caption font-semibold text-[var(--text)]">{courseCopy.method}</span>
        {([2, 3, 4] as const).map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => setCourseSize(size)}
            className={`min-h-[40px] px-3 rounded-[8px] border text-caption font-medium cursor-pointer ${
              courseSize === size
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)]'
            }`}
          >
            {size}×{size}
          </button>
        ))}
        <span className="text-caption text-[var(--muted)]">{courseCopy.path}</span>
      </div>

      {/* Main Split: Lesson Navigation + Active Lesson & 3D Practice Cube */}
      <div className={courseSize === 3 ? 'grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-4 items-start min-w-0' : 'hidden'}>
        {/* Lesson List + Extra Guides */}
        <div className="flex flex-col gap-3 min-w-0">
          <div className="ui-card p-2 flex flex-col gap-1">
            {LEARN_LESSONS.map((lesson) => {
              const active = !activeGuide && lesson.id === currentLesson.id;
              const isDone = completed.includes(lesson.id);
              const copy = lt.lessons[lesson.id];
              return (
                <button
                  key={lesson.id}
                  type="button"
                  data-testid={`learn-lesson-btn-${lesson.id}`}
                  onClick={() => selectLesson(lesson.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-[8px] border text-start flex items-center justify-between gap-2 text-caption cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium'
                      : 'bg-transparent text-[var(--text)] border-transparent hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  <span className="min-w-0">{copy.title}</span>
                  {isDone && (
                    <span
                      data-testid={`lesson-done-${lesson.id}`}
                      aria-label={lt.completedBadge}
                      className={`shrink-0 text-caption font-semibold px-1.5 py-0.5 rounded-[4px] border ${
                        active
                          ? 'border-white/50 text-white'
                          : 'border-[var(--accent)] text-[var(--accent)]'
                      }`}
                    >
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="ui-card p-3 flex flex-col gap-2">
            <div className="text-caption font-semibold text-[var(--muted)]">
              {lt.guidesTitle}
            </div>
            {EXTRA_GUIDES.map((guide) => {
              const gCopy = lt.guides[guide.id];
              const active = activeGuide?.id === guide.id;
              return (
                <button
                  key={guide.id}
                  type="button"
                  data-testid={`learn-guide-btn-${guide.id}`}
                  onClick={() => {
                    setActiveGuideId(guide.id);
                    loadStateSync(guide.buildExampleState());
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-[8px] border text-start text-caption cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)] font-medium'
                      : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                  }`}
                >
                  {gCopy.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Lesson / Guide Content + Interactive 3D Cube */}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start min-w-0">
          <div className="ui-card p-4 flex flex-col gap-4 min-w-0">
            {activeGuide ? (
              <>
                <h3 className="text-heading m-0">{lt.guides[activeGuide.id].title}</h3>
                <div className="ui-surface-alt p-3">
                  <div className="text-caption font-semibold text-[var(--muted)] mb-1">
                    {lt.goalLabel}
                  </div>
                  <p className="text-body m-0 text-[var(--text)]">
                    {lt.guides[activeGuide.id].goal}
                  </p>
                </div>

                <div>
                  <div className="text-caption font-semibold text-[var(--muted)] mb-2">
                    {lt.stepsLabel}
                  </div>
                  <ol className="m-0 ps-5 flex flex-col gap-2 text-body text-[var(--text)]">
                    {lt.guides[activeGuide.id].steps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>

                <div className="ui-surface-alt p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="ltr-block font-mono text-body text-[var(--text)]">
                    {activeGuide.demoMoves.join(' ')}
                  </span>
                  <button
                    type="button"
                    disabled={isPlaying}
                    onClick={() =>
                      handlePlayMoves(
                        activeGuide.demoMoves,
                        activeGuide.buildExampleState()
                      )
                    }
                    className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium disabled:opacity-50 cursor-pointer"
                  >
                    {isPlaying ? lt.playingMoves : lt.playMoves}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-heading m-0">
                    {lt.lessons[currentLesson.id].title}
                  </h3>
                  {completed.includes(currentLesson.id) && (
                    <span className="px-2.5 py-1 border border-[var(--accent)] rounded-[6px] text-caption font-medium text-[var(--accent)]">
                      {lt.completedBadge}
                    </span>
                  )}
                </div>

                <div className="ui-surface-alt p-3">
                  <div className="text-caption font-semibold text-[var(--muted)] mb-1">
                    {lt.goalLabel}
                  </div>
                  <p className="text-body m-0 text-[var(--text)]">
                    {lt.lessons[currentLesson.id].goal}
                  </p>
                </div>

                <div>
                  <div className="text-caption font-semibold text-[var(--muted)] mb-2">
                    {lt.stepsLabel}
                  </div>
                  <ol className="m-0 ps-5 flex flex-col gap-2 text-body text-[var(--text)]">
                    {lt.lessons[currentLesson.id].steps.map((s, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => selectStep(idx)}
                          aria-current={selectedStep === idx ? 'step' : undefined}
                          className={`text-start cursor-pointer rounded-[6px] px-2 py-1 -ms-2 ui-transition ${
                            selectedStep === idx
                              ? 'bg-[var(--surface-alt)] text-[var(--accent)] font-medium'
                              : 'hover:bg-[var(--surface-alt)]'
                          }`}
                        >
                          {s}
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Algorithms with Play button */}
                <div className="flex flex-col gap-2">
                  <div className="text-caption font-semibold text-[var(--muted)]">
                    {lt.algorithmLabel}
                  </div>
                  {currentLesson.algorithms.map((algMoves, i) => (
                    <div
                      key={i}
                      className="ui-surface-alt p-3 flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="ltr-block font-mono text-body text-[var(--text)]">
                        {algMoves.join(' ')}
                      </span>
                      <button
                        type="button"
                        disabled={isPlaying}
                        data-testid={`lesson-play-alg-${i}`}
                        onClick={() => {
                          if (i === 0) {
                            handlePlayMoves(algMoves);
                          } else {
                            // Apply secondary algorithm demo from clean inverted setup
                            const base = applyMoves(createSolvedState(3), ['z2']);
                            const setup = applyMoves(base, [
                              ...algMoves.map((m) =>
                                m.endsWith("'") ? m.slice(0, -1) : m.endsWith('2') ? m : `${m}'`
                              ).reverse(),
                            ]);
                            handlePlayMoves(algMoves, setup);
                          }
                        }}
                        className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium disabled:opacity-50 cursor-pointer"
                      >
                        {isPlaying ? lt.playingMoves : lt.playMoves}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Practice Actions: Show Example / Check Progress / Reset */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-testid="learn-show-example-btn"
                    onClick={() => loadStateSync(currentLesson.buildExampleState())}
                    className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer"
                  >
                    {lt.showExample}
                  </button>
                  <button
                    type="button"
                    data-testid="learn-play-demo-btn"
                    disabled={isPlaying}
                    onClick={() => handlePlayMoves(currentLesson.demoMoves)}
                    className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 text-caption font-medium disabled:opacity-50 cursor-pointer"
                  >
                    {isPlaying ? lt.playingMoves : lt.playMoves}
                  </button>
                  <button
                    type="button"
                    data-testid="learn-check-progress-btn"
                    onClick={handleCheckProgress}
                    className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--surface)] hover:bg-[var(--surface-alt)] text-caption font-medium text-[var(--accent)] cursor-pointer"
                  >
                    {lt.checkProgress}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadStateSync(createSolvedState(3))}
                    className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface)] text-caption text-[var(--muted)] cursor-pointer"
                  >
                    {lt.resetCube}
                  </button>
                </div>

                {checkResult !== 'idle' && (
                  <div
                    role="status"
                    data-testid="learn-check-result"
                    className={`p-3 border rounded-[8px] text-caption font-medium ${
                      checkResult === 'pass'
                        ? 'border-[var(--accent)] bg-[var(--surface-alt)] text-[var(--text)]'
                        : 'border-[var(--danger)] bg-[var(--surface-alt)] text-[var(--danger)]'
                    }`}
                  >
                    {checkResult === 'pass' ? lt.statusPass : lt.statusFail}
                  </div>
                )}

                {/* Previous / Next lesson navigation */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    disabled={currentIndex <= 0}
                    onClick={() => selectLesson(LEARN_LESSONS[currentIndex - 1].id)}
                    className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption font-medium text-[var(--text)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {lt.prevLesson}
                  </button>
                  <button
                    type="button"
                    disabled={currentIndex >= LEARN_LESSONS.length - 1}
                    onClick={() => selectLesson(LEARN_LESSONS[currentIndex + 1].id)}
                    className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption font-medium text-[var(--text)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {lt.nextLesson}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Interactive 3D Practice Cube */}
          <div className="flex flex-col gap-2 min-w-0">
            <CubeCanvas
              ref={canvasRef}
              state={cubeState}
              syncVersion={syncVersion}
              secondsPerMove={secondsPerMove}
              palette={palette}
              reduceMotion={reduceMotion}
              sceneBgHex={sceneBgHex}
              disabled={isPlaying}
              heightClassName="h-[280px] sm:h-[340px]"
              testId="learn-cube-canvas"
              onMoveApplied={handleMoveApplied}
              onQueueIdle={handleQueueIdle}
            />
            <div className="text-caption text-[var(--muted)] px-1">
              {t.cube.dragHint}
            </div>
          </div>
        </div>
      </div>

      {courseSize !== 3 && (
        <BeginnerCoursePanel
          course={localizedCourse}
          courseCopy={courseCopy}
          palette={palette}
          sceneBgHex={sceneBgHex}
          secondsPerMove={secondsPerMove}
          reduceMotion={reduceMotion}
        />
      )}
    </div>
  );
}

function BeginnerCoursePanel({
  course,
  courseCopy,
  palette,
  sceneBgHex,
  secondsPerMove,
  reduceMotion,
}: {
  course: BeginnerCourse;
  courseCopy: NonNullable<TranslationKeys['learn']['course']>;
  palette: Record<StickerColor, string>;
  sceneBgHex: string;
  secondsPerMove: number;
  reduceMotion: boolean;
}) {
  const canvasRef = useRef<CubeCanvasHandle | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [state, setState] = useState<CubeState>(() => course.stages[0].buildExampleState());
  const [syncVersion, setSyncVersion] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const stage = course.stages[stageIndex];

  useEffect(() => {
    setStageIndex(0);
    setState(course.stages[0].buildExampleState());
    try {
      const saved = localStorage.getItem(`kurdish-cube-beginner-${course.size}-progress`);
      setCompleted(saved ? JSON.parse(saved) : []);
    } catch {
      setCompleted([]);
    }
  }, [course]);

  useEffect(() => {
    try {
      localStorage.setItem(`kurdish-cube-beginner-${course.size}-progress`, JSON.stringify(completed));
    } catch {
      // Ignore storage errors and keep the in-session progress.
    }
  }, [completed, course.size]);

  const loadStage = (nextIndex: number) => {
    const next = course.stages[nextIndex];
    canvasRef.current?.clearQueue();
    setIsPlaying(false);
    setStageIndex(nextIndex);
    setState(next.buildExampleState());
    setSyncVersion((version) => version + 1);
  };

  const play = () => {
    canvasRef.current?.clearQueue();
    setState(stage.buildExampleState());
    setSyncVersion((version) => version + 1);
    setIsPlaying(true);
    window.setTimeout(() => canvasRef.current?.animateMoves(stage.demoMoves), 60);
  };

  const check = () => {
    if (!stage.checkProgress(state)) return;
    setCompleted((current) => current.includes(stage.id) ? current : [...current, stage.id]);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[270px_minmax(0,1fr)_360px] gap-4 items-start min-w-0">
      <div className="ui-card p-2 flex flex-col gap-1">
        <div className="p-3 text-caption text-[var(--muted)]">{course.description}</div>
        {course.stages.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => loadStage(index)}
            className={`min-h-[44px] px-3 py-2 rounded-[8px] border text-start text-caption cursor-pointer ${
              index === stageIndex
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                : 'bg-transparent text-[var(--text)] border-transparent hover:bg-[var(--surface-alt)]'
            }`}
          >
            {index + 1}. {item.title} {completed.includes(item.id) ? '✓' : ''}
          </button>
        ))}
      </div>

      <div className="ui-card p-4 flex flex-col gap-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-heading m-0">{course.title}</h3>
          <span className="text-caption text-[var(--muted)]">{courseCopy.stageOf.replace('{current}', String(stageIndex + 1)).replace('{total}', String(course.stages.length))}</span>
        </div>
        <div className="ui-surface-alt p-3">
          <div className="text-caption font-semibold text-[var(--muted)] mb-1">{courseCopy.goal}</div>
          <p className="text-body m-0 text-[var(--text)]">{stage.goal}</p>
        </div>
        <ol className="m-0 ps-5 flex flex-col gap-2 text-body text-[var(--text)]">
          {stage.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        {stage.algorithms.map((algorithm) => (
          <div key={algorithm.join(' ')} className="ui-surface-alt p-3 flex flex-wrap items-center justify-between gap-2">
            <span className="ltr-block font-mono text-body text-[var(--text)]">{algorithm.join(' ')}</span>
            <button type="button" disabled={isPlaying} onClick={play} className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--accent)] text-[var(--accent-fg)] text-caption font-medium disabled:opacity-50 cursor-pointer">
              {isPlaying ? courseCopy.playingAlgorithm : courseCopy.playAlgorithm}
            </button>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setState(stage.buildExampleState())} className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--text)] cursor-pointer">{courseCopy.resetStage}</button>
          <button type="button" onClick={check} className="min-h-[44px] px-4 border border-[var(--accent)] rounded-[8px] bg-[var(--surface)] text-caption text-[var(--accent)] cursor-pointer">{courseCopy.markComplete}</button>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border)]">
          <button type="button" disabled={stageIndex === 0} onClick={() => loadStage(stageIndex - 1)} className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--text)] disabled:opacity-45 cursor-pointer">{courseCopy.previous}</button>
          <button type="button" disabled={stageIndex === course.stages.length - 1} onClick={() => loadStage(stageIndex + 1)} className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption text-[var(--text)] disabled:opacity-45 cursor-pointer">{courseCopy.next}</button>
        </div>
      </div>

      <div className="flex flex-col gap-2 min-w-0">
        <CubeCanvas
          ref={canvasRef}
          state={state}
          syncVersion={syncVersion}
          secondsPerMove={secondsPerMove}
          palette={palette}
          reduceMotion={reduceMotion}
          sceneBgHex={sceneBgHex}
          disabled={isPlaying}
          heightClassName="h-[280px] sm:h-[340px]"
          testId={`beginner-course-${course.size}-cube-canvas`}
          onMoveApplied={(move) => setState((current) => applyMove(current, move))}
          onQueueIdle={() => setIsPlaying(false)}
        />
        <div className="text-caption text-[var(--muted)] px-1">{courseCopy.inspectHint}</div>
      </div>
    </div>
  );
}
