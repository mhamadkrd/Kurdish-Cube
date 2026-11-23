import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  GraduationCap,
  Lightbulb,
  Mail,
  Phone,
} from 'lucide-react';
import { LanguageCode, TranslationKeys, TRANSLATIONS } from '../i18n';

type AboutCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  developerTitle: string;
  role: string;
  bio: string;
  storyTitle: string;
  story: string;
  education: string;
  contactTitle: string;
  email: string;
  phone: string;
  portfolio: string;
  portfolioLabel: string;
};

type AboutViewProps = { lang: LanguageCode };

export function AboutView({ lang }: AboutViewProps) {
  const copy = TRANSLATIONS[lang].about as TranslationKeys['about'] & AboutCopy;
  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-5" data-testid="about-view">
      <section className="relative isolate overflow-hidden ui-card p-6 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[var(--accent)] opacity-[0.08] blur-3xl pointer-events-none"
        />
        <div className="relative grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_96px] gap-5 items-center">
          <div className="flex flex-col gap-3">
            <span className="flex items-center gap-2 text-caption font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
              <span className="w-7 h-0.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              {copy.eyebrow}
            </span>
            <h2 className="text-title m-0 text-[var(--text)]">{copy.title}</h2>
            <p className="text-body text-[var(--muted)] m-0 max-w-2xl">{copy.intro}</p>
          </div>
          <div
            aria-hidden="true"
            className="hidden sm:flex w-20 h-20 justify-self-end items-center justify-center rounded-[24px] border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--accent)] shadow-sm"
          >
            <Code2 className="w-10 h-10" strokeWidth={1.6} />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="ui-card p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 rounded-[12px] bg-[var(--surface-alt)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
              <Code2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-heading m-0">{copy.developerTitle}</h3>
              <p className="text-caption text-[var(--accent)] m-0">{copy.role}</p>
            </div>
          </div>
          <p className="text-body text-[var(--muted)] m-0">{copy.bio}</p>
          <div className="mt-auto pt-3 border-t border-[var(--border)] flex items-start gap-2.5 text-caption text-[var(--text)]">
            <GraduationCap className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>{copy.education}</span>
          </div>
        </section>
        <section className="ui-card p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 rounded-[12px] bg-[var(--surface-alt)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
              <Lightbulb className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-heading m-0">{copy.storyTitle}</h3>
          </div>
          <p className="text-body text-[var(--muted)] m-0">{copy.story}</p>
        </section>
      </div>

      <section className="ui-card p-5 sm:p-6 flex flex-col gap-4">
        <h3 className="text-heading m-0">{copy.contactTitle}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a
            className="group min-w-0 ui-surface-alt p-4 flex flex-col gap-3 border border-[var(--border)] rounded-[12px] hover:border-[var(--accent)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ui-transition"
            href="mailto:kurdmhamad52@gmail.com"
          >
            <span className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
                <Mail className="w-4 h-4" aria-hidden="true" />
              </span>
              <ArrowUpRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] ui-transition" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-caption text-[var(--muted)]">{copy.email}</span>
              <span className="block truncate ltr-block text-caption font-medium text-[var(--text)]">kurdmhamad52@gmail.com</span>
            </span>
          </a>
          <a
            className="group min-w-0 ui-surface-alt p-4 flex flex-col gap-3 border border-[var(--border)] rounded-[12px] hover:border-[var(--accent)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ui-transition"
            href="https://wa.me/9647517640104"
          >
            <span className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent)]">
                <Phone className="w-4 h-4" aria-hidden="true" />
              </span>
              <ArrowUpRight className="w-4 h-4 text-[var(--muted)] group-hover:text-[var(--accent)] ui-transition" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-caption text-[var(--muted)]">{copy.phone}</span>
              <span className="block ltr-block text-caption font-medium text-[var(--text)]">+964 751 764 0104</span>
            </span>
          </a>
          <a
            className="group min-w-0 ui-surface-alt p-4 flex flex-col gap-3 border border-[var(--accent)] rounded-[12px] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ui-transition"
            href="https://mohammed-eosin.vercel.app/"
            target="_blank"
            rel="noreferrer"
          >
            <span className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-[10px] bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center">
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </span>
              <ArrowUpRight className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-caption text-[var(--muted)]">{copy.portfolio}</span>
              <span className="block truncate ltr-block text-caption font-semibold text-[var(--text)]">{copy.portfolioLabel}</span>
            </span>
          </a>
        </div>
      </section>
    </div>
  );
}
