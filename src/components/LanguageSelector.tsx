import { Check, ChevronDown, ChevronUp, Globe2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LanguageCode, LANGUAGES, TRANSLATIONS } from '../i18n';

type LanguageSelectorProps = {
  value: LanguageCode;
  label: string;
  id?: string;
  testId?: string;
  onChange: (lang: LanguageCode) => void;
};

const FALLBACK_LANGUAGE_COPY: Record<LanguageCode, { native: string; subtitle: string }> = {
  badini_arabic: { native: 'کوردی (بادینی)', subtitle: 'Kurdish · Badini' },
  sorani: { native: 'کوردی (سۆرانی)', subtitle: 'Kurdish · Sorani' },
  english: { native: 'English', subtitle: '' },
};

function LanguageFlag({ lang }: { lang: LanguageCode }) {
  if (lang === 'english') {
    return (
      <span
        className="inline-flex w-7 h-5 shrink-0 items-center justify-center text-[23px] leading-none"
        aria-hidden="true"
      >
        🇬🇧
      </span>
    );
  }
  return (
    <span
      className="relative inline-block w-7 h-5 rounded-[2px] overflow-hidden border border-black/15 shrink-0"
      style={{ background: 'linear-gradient(to bottom, #D91E2B 0 33%, #FFFFFF 33% 66%, #168347 66% 100%)' }}
      aria-hidden="true"
    >
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#F6C945] border border-[#D39B16]" />
    </span>
  );
}

export function LanguageSelector({ value, label, id, testId, onChange }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const selected = LANGUAGES.find((language) => language.code === value) ?? LANGUAGES[0];
  const selectorCopy = TRANSLATIONS[value].languageSelector;
  const languageCopy = selectorCopy?.options ?? FALLBACK_LANGUAGE_COPY;
  const selectedCopy = languageCopy[selected.code];
  const dropdownAlignment = selected.dir === 'rtl' ? 'start-0' : 'end-0';

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative z-50 w-[180px]" dir="ltr">
      <button
        id={id}
        type="button"
        aria-label={label}
        aria-expanded={open}
        data-testid={testId}
        onClick={() => setOpen((current) => !current)}
        className="w-full min-h-[38px] px-3 border border-[#cbd5e1] rounded-[9px] bg-[#f8fafc] text-[#182235] flex items-center gap-2.5 cursor-pointer shadow-sm"
      >
        <Globe2 className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0 text-start text-[15px] font-medium truncate" dir="rtl">{selectedCopy.native}</span>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" /> : <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />}
      </button>

      {open && (
        <div className={`absolute top-[46px] ${dropdownAlignment} w-[300px] rounded-[16px] bg-white border border-[#e2e8f0] shadow-[0_12px_35px_rgba(15,23,42,0.16)] p-2.5`}>
          <div className="px-3 py-2 text-[14px] font-bold tracking-[0.02em] text-[#94a3b8]">{selectorCopy?.title ?? TRANSLATIONS.english.languageSelector?.title ?? ''}</div>
          <div className="flex flex-col gap-1">
            {LANGUAGES.map((language) => {
              const copy = languageCopy[language.code];
              const active = language.code === selected.code;
              return (
                <button
                  key={language.code}
                  type="button"
                  onClick={() => { onChange(language.code); setOpen(false); }}
                  className={`w-full min-h-[60px] px-3 rounded-[10px] flex items-center gap-3 text-start cursor-pointer ${active ? 'bg-[#f1f5f9]' : 'bg-white hover:bg-[#f8fafc]'}`}
                >
                  <LanguageFlag lang={language.code} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[17px] leading-5 text-[#111827] font-medium" dir="rtl">{copy.native}</span>
                    {language.code !== 'english' && (
                      <span className="block text-[14px] leading-5 text-[#94a3b8]" dir="ltr">{copy.subtitle}</span>
                    )}
                  </span>
                  {active && <Check className="w-5 h-5 rounded-full bg-[#172033] text-white p-1 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
