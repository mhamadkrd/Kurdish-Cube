import { useState } from 'react';
import { formatDigits, LanguageCode, LANGUAGES, TRANSLATIONS } from '../i18n';
import {
  ACCENT_OPTIONS,
  AccentColor,
  AppSettings,
  clearAllAppData,
  CubePaletteMode,
  exportAllAppData,
  getDefaultSettings,
  getStickerPalette,
  NumeralsMode,
  ThemeMode,
} from '../settings/settings';
import { ALL_COLORS } from '../cube/engine';

type SettingsViewProps = {
  settings: AppSettings;
  useKurdishDigits: boolean;
  onUpdateSettings: (next: AppSettings) => void;
  onResetAllData: () => void;
};

export function SettingsView({
  settings,
  useKurdishDigits,
  onUpdateSettings,
  onResetAllData,
}: SettingsViewProps) {
  const t = TRANSLATIONS[settings.lang];
  const st = t.settings;
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const update = (patch: Partial<AppSettings>) => {
    setNotice(null);
    onUpdateSettings({ ...settings, ...patch });
  };

  const accentLabels: Record<AccentColor, string> = {
    '#2E7D32': st.accentGreen,
    '#C62828': st.accentRed,
    '#1565C0': st.accentBlue,
    '#1C1B18': st.accentInk,
  };

  const handleExport = () => {
    const json = exportAllAppData(settings);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kurdish-cube-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setNotice(st.exportedNotice);
  };

  const handleConfirmReset = () => {
    clearAllAppData();
    const defaults = getDefaultSettings();
    onUpdateSettings({ ...defaults, lang: settings.lang });
    onResetAllData();
    setShowResetDialog(false);
    setNotice(st.resetNotice);
  };

  const activePalette = getStickerPalette(settings.cubePalette);

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4" data-testid="settings-view">
      <div className="flex flex-col gap-1">
        <h2 className="text-title m-0">{st.title}</h2>
        <p className="text-body text-[var(--muted)] m-0">{st.subtitle}</p>
      </div>

      {notice && (
        <div
          role="status"
          data-testid="settings-notice"
          className="ui-surface-alt p-3 text-caption font-medium text-[var(--text)] border-[var(--accent)]"
        >
          {notice}
        </div>
      )}

      {/* Language & Appearance */}
      <div className="ui-card p-4 flex flex-col gap-5">
        {/* Language */}
        <div className="flex flex-col gap-2">
          <label htmlFor="settings-language" className="text-caption font-semibold text-[var(--text)]">
            {st.language}
          </label>
          <select
            id="settings-language"
            value={settings.lang}
            onChange={(e) => update({ lang: e.target.value as LanguageCode })}
            data-testid="settings-language-select"
            className="min-h-[44px] px-3 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-body text-[var(--text)] cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {/* Theme */}
        <div className="flex flex-col gap-2">
          <div className="text-caption font-semibold text-[var(--text)]">{st.theme}</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { mode: 'light', label: st.themeLight },
                { mode: 'dark', label: st.themeDark },
                { mode: 'system', label: st.themeSystem },
              ] as Array<{ mode: ThemeMode; label: string }>
            ).map((opt) => {
              const active = settings.theme === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  data-testid={`theme-btn-${opt.mode}`}
                  onClick={() => update({ theme: opt.mode })}
                  className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                      : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Color */}
        <div className="flex flex-col gap-2">
          <div className="text-caption font-semibold text-[var(--text)]">{st.accent}</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ACCENT_OPTIONS.map((hex) => {
              const active = settings.accent === hex;
              return (
                <button
                  key={hex}
                  type="button"
                  data-testid={`accent-btn-${hex}`}
                  onClick={() => update({ accent: hex })}
                  className={`min-h-[44px] px-3 border rounded-[8px] flex items-center gap-2 text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'border-[var(--accent)] border-2 bg-[var(--surface-alt)] text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  <span
                    className="inline-block w-4 h-4 rounded-[4px] border border-[var(--border)] shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <span>{accentLabels[hex]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Numerals */}
        <div className="flex flex-col gap-2">
          <div className="text-caption font-semibold text-[var(--text)]">{st.numerals}</div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { mode: 'latin', label: st.numeralsLatin },
                { mode: 'kurdish', label: st.numeralsKurdish },
              ] as Array<{ mode: NumeralsMode; label: string }>
            ).map((opt) => {
              const active = settings.numerals === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  data-testid={`numerals-btn-${opt.mode}`}
                  onClick={() => update({ numerals: opt.mode })}
                  className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                      : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cube & Animation Settings */}
      <div className="ui-card p-4 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <div className="text-caption font-semibold text-[var(--text)]">{st.cubeColors}</div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { mode: 'standard', label: st.colorsStandard },
                { mode: 'colorblind', label: st.colorsColorblind },
              ] as Array<{ mode: CubePaletteMode; label: string }>
            ).map((opt) => {
              const active = settings.cubePalette === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  data-testid={`palette-mode-${opt.mode}`}
                  onClick={() => update({ cubePalette: opt.mode })}
                  className={`min-h-[44px] px-3 border rounded-[8px] text-caption font-medium cursor-pointer ui-transition ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] border-[var(--accent)]'
                      : 'bg-[var(--surface-alt)] text-[var(--text)] border-[var(--border)] hover:opacity-90'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 pt-1">
            {ALL_COLORS.map((c) => (
              <span
                key={c}
                title={t.paint.colors[c]}
                className="inline-block w-6 h-6 rounded-[4px] border border-[#777777]"
                style={{ backgroundColor: activePalette[c] }}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-caption">
            <label htmlFor="settings-turn-speed" className="font-semibold text-[var(--text)]">
              {st.turnSpeed}
            </label>
            <span
              className={`text-[var(--muted)] ${
                useKurdishDigits ? 'font-arabic tabular-nums' : 'font-mono'
              }`}
            >
              {t.cube.moveEverySeconds.replace(
                '{sec}',
                formatDigits(settings.secondsPerMove.toFixed(1), useKurdishDigits)
              )}
            </span>
          </div>
          <input
            id="settings-turn-speed"
            type="range"
            min={0.5}
            max={5.0}
            step={0.5}
            value={settings.secondsPerMove}
            onChange={(e) => update({ secondsPerMove: Number(e.target.value) })}
            style={{ accentColor: 'var(--accent)' }}
            className="w-full cursor-pointer"
          />
        </div>

        <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
          <span className="text-body text-[var(--text)]">{st.reduceMotion}</span>
          <input
            type="checkbox"
            checked={settings.reduceMotion}
            onChange={(e) => update({ reduceMotion: e.target.checked })}
            style={{ accentColor: 'var(--accent)' }}
            className="w-5 h-5"
          />
        </label>
      </div>

      {/* Timer Options */}
      <div className="ui-card p-4 flex flex-col gap-2">
        <div className="text-heading mb-1">{st.timerGroup}</div>
        <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
          <span className="text-body text-[var(--text)]">{st.timerInspection}</span>
          <input
            type="checkbox"
            checked={settings.timerInspection}
            onChange={(e) => update({ timerInspection: e.target.checked })}
            style={{ accentColor: 'var(--accent)' }}
            className="w-5 h-5"
          />
        </label>
        <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
          <span className="text-body text-[var(--text)]">{st.timerHideTime}</span>
          <input
            type="checkbox"
            checked={settings.timerHideWhileSolving}
            onChange={(e) => update({ timerHideWhileSolving: e.target.checked })}
            style={{ accentColor: 'var(--accent)' }}
            className="w-5 h-5"
          />
        </label>
        <label className="flex items-center justify-between gap-3 min-h-[44px] cursor-pointer">
          <span className="text-body text-[var(--text)]">{st.timerVibrate}</span>
          <input
            type="checkbox"
            checked={settings.timerVibrate}
            onChange={(e) => update({ timerVibrate: e.target.checked })}
            style={{ accentColor: 'var(--accent)' }}
            className="w-5 h-5"
          />
        </label>
      </div>

      {/* Data Group */}
      <div className="ui-card p-4 flex flex-col gap-3">
        <div className="text-heading">{st.dataGroup}</div>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            data-testid="export-data-btn"
            onClick={handleExport}
            className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] hover:opacity-90 text-caption font-medium text-[var(--text)] cursor-pointer ui-transition"
          >
            {st.exportData}
          </button>
          <button
            type="button"
            data-testid="reset-everything-btn"
            onClick={() => setShowResetDialog(true)}
            className="min-h-[44px] px-4 border border-[var(--danger)] rounded-[8px] bg-[var(--surface)] hover:bg-[var(--surface-alt)] text-caption font-medium text-[var(--danger)] cursor-pointer ui-transition"
          >
            {st.resetEverything}
          </button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showResetDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          data-testid="reset-confirm-dialog"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="ui-floating max-w-md w-full p-5 flex flex-col gap-4">
            <h3 id="reset-dialog-title" className="text-heading m-0 text-[var(--text)]">
              {st.resetDialogTitle}
            </h3>
            <p className="text-body text-[var(--muted)] m-0">{st.resetDialogBody}</p>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                data-testid="reset-cancel-btn"
                onClick={() => setShowResetDialog(false)}
                className="min-h-[44px] px-4 border border-[var(--border)] rounded-[8px] bg-[var(--surface-alt)] text-caption font-medium text-[var(--text)] cursor-pointer"
              >
                {st.resetCancel}
              </button>
              <button
                type="button"
                data-testid="reset-confirm-btn"
                onClick={handleConfirmReset}
                className="min-h-[44px] px-4 border border-[var(--danger)] rounded-[8px] bg-[var(--danger)] text-white text-caption font-medium cursor-pointer"
              >
                {st.resetConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
