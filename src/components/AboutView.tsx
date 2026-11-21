import { LanguageCode, TRANSLATIONS } from '../i18n';

type AboutViewProps = {
  lang: LanguageCode;
};

const OPEN_SOURCE_LIBRARIES = [
  'React',
  'TypeScript',
  'Three.js',
  'cubejs',
  'lucide-react',
  'Tailwind CSS',
];

export function AboutView({ lang }: AboutViewProps) {
  const ab = TRANSLATIONS[lang].about;

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4" data-testid="about-view">
      <div className="flex flex-col gap-1">
        <h2 className="text-title m-0">{ab.title}</h2>
        <p className="text-body text-[var(--text)] m-0">{ab.description}</p>
      </div>

      <div className="ui-card p-4 flex flex-col gap-2">
        <h3 className="text-heading m-0">{ab.privacyTitle}</h3>
        <p className="text-body text-[var(--muted)] m-0">{ab.privacyBody}</p>
      </div>

      <div className="ui-card p-4 flex flex-col gap-3">
        <h3 className="text-heading m-0">{ab.librariesTitle}</h3>
        <ul className="m-0 ps-5 grid grid-cols-2 sm:grid-cols-3 gap-2 text-body text-[var(--text)] ltr-block">
          {OPEN_SOURCE_LIBRARIES.map((lib) => (
            <li key={lib}>{lib}</li>
          ))}
        </ul>
      </div>

      <div className="ui-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-caption text-[var(--muted)]">{ab.versionLabel}</span>
          <span className="ltr-block text-body font-medium text-[var(--text)]">
            {ab.versionValue}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-caption text-[var(--muted)]">{ab.creatorLabel}</span>
          <span className="ltr-block text-body font-medium text-[var(--text)]">
            {ab.creatorValue}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-caption text-[var(--muted)]">{ab.contactLabel}</span>
          <span className="ltr-block text-body font-medium text-[var(--text)] break-all">
            {ab.contactValue}
          </span>
        </div>
      </div>
    </div>
  );
}
