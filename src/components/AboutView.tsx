import { ExternalLink, GraduationCap, Mail, Phone } from 'lucide-react';
import { LanguageCode } from '../i18n';

type AboutViewProps = { lang: LanguageCode };

const ABOUT_COPY = {
  english: {
    eyebrow: 'About the creator', title: 'Built by Mohammed Mushtaq',
    intro: 'Kurdish Cube is a practical learning and solving tool for people who want to understand, practice, and solve the Rubik’s Cube in Kurdish.',
    developerTitle: 'The developer', role: 'Software Developer',
    bio: 'I am a software developer and a third-stage Computer Science student at the University of Duhok. I enjoy finding practical solutions to problems and building tools that are useful to other people.',
    storyTitle: 'Why I built Kurdish Cube',
    story: 'I searched for a website like this myself, but could not find one that fit what I needed. So I decided to build it: a clear, friendly, and useful Kurdish tool for learning and solving the cube.',
    education: 'Computer Science · University of Duhok · Third stage', contactTitle: 'Get in touch', email: 'Email', phone: 'Phone', portfolio: 'Portfolio', portfolioLabel: 'mohammed-eosin.vercel.app',
  },
  kurdish: {
    eyebrow: 'دەربارەی دروستکەر', title: 'دروستکراوە لەلایەن محەمەد موشتاق',
    intro: 'Kurdish Cube ئامرازێکی کردارییە بۆ فێربوون و چارەسەرکردنی شەشپەلویی، بۆ ئەو کەسانەی دەیانەوێت بە کوردی تێی بگەن و ڕاهێنان بکەن.',
    developerTitle: 'دروستکەر', role: 'بەرنامەسازی کۆمپیوتەر',
    bio: 'من بەرنامەسازم و خوێندکاری قۆناغی سێیەمی زانستی کۆمپیوتەرم لە زانکۆی دهوک. حەز دەکەم کێشەکان بدۆزمەوە و چارەسەری کرداری و بەسوود بۆ خەڵک دروست بکەم.',
    storyTitle: 'بۆچی Kurdish Cube ـم دروست کرد؟',
    story: 'خۆم بەدوای ماڵپەڕێکی لەم جۆرەدا گەڕام، بەڵام ئەوەی پێویستم بوو نەمدۆزییەوە. بۆیە خۆم دروستم کرد؛ ئامرازێکی ڕوون و بەسوود بە کوردی بۆ فێربوون و چارەسەرکردنی شەشپەلویی.',
    education: 'زانستی کۆمپیوتەر · زانکۆی دهوک · قۆناغی سێیەم', contactTitle: 'پەیوەندیم پێوە بکە', email: 'ئیمەیڵ', phone: 'تەلەفۆن', portfolio: 'پۆرتفۆلیۆ', portfolioLabel: 'mohammed-eosin.vercel.app',
  },
} as const;

export function AboutView({ lang }: AboutViewProps) {
  const copy = lang === 'english' ? ABOUT_COPY.english : ABOUT_COPY.kurdish;
  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-5" data-testid="about-view">
      <section className="ui-card p-5 sm:p-7 flex flex-col gap-3">
        <span className="text-caption font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">{copy.eyebrow}</span>
        <h2 className="text-title m-0 text-[var(--text)]">{copy.title}</h2>
        <p className="text-body text-[var(--muted)] m-0 max-w-2xl">{copy.intro}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="ui-card p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center text-body font-bold">MM</div>
            <div><h3 className="text-heading m-0">{copy.developerTitle}</h3><p className="text-caption text-[var(--accent)] m-0">{copy.role}</p></div>
          </div>
          <p className="text-body text-[var(--muted)] m-0">{copy.bio}</p>
          <div className="flex items-start gap-2 text-caption text-[var(--text)]"><GraduationCap className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden="true" /><span>{copy.education}</span></div>
        </section>
        <section className="ui-card p-5 flex flex-col gap-3"><h3 className="text-heading m-0">{copy.storyTitle}</h3><p className="text-body text-[var(--muted)] m-0">{copy.story}</p></section>
      </div>

      <section className="ui-card p-5 flex flex-col gap-3">
        <h3 className="text-heading m-0">{copy.contactTitle}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a className="ui-surface-alt p-3 flex items-center gap-2 text-caption text-[var(--text)] hover:border-[var(--accent)] border border-transparent rounded-[8px]" href="mailto:kurdmhamad52@gmail.com"><Mail className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" /><span className="min-w-0"><span className="block text-[var(--muted)]">{copy.email}</span><span className="block truncate ltr-block">kurdmhamad52@gmail.com</span></span></a>
          <a className="ui-surface-alt p-3 flex items-center gap-2 text-caption text-[var(--text)] hover:border-[var(--accent)] border border-transparent rounded-[8px]" href="tel:+9647517640104"><Phone className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" /><span><span className="block text-[var(--muted)]">{copy.phone}</span><span className="block ltr-block">+964 751 764 0104</span></span></a>
          <a className="ui-surface-alt p-3 flex items-center gap-2 text-caption text-[var(--text)] hover:border-[var(--accent)] border border-transparent rounded-[8px]" href="https://mohammed-eosin.vercel.app/" target="_blank" rel="noreferrer"><ExternalLink className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" /><span className="min-w-0"><span className="block text-[var(--muted)]">{copy.portfolio}</span><span className="block truncate ltr-block">{copy.portfolioLabel}</span></span></a>
        </div>
      </section>
    </div>
  );
}
