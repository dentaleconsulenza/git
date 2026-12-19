import { Play, Quote, Star } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { reviews, videoTestimonials } from '../data/site.js';
import { Reveal, SectionHeader } from './ui.jsx';

function Stars({ n = 5, className = 'h-4 w-4' }) {
  return (
    <span className="flex gap-0.5 text-[#F5B301]" aria-label={`${n}/5`} role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={className} fill={i < n ? 'currentColor' : 'none'} aria-hidden="true" />
      ))}
    </span>
  );
}

export default function Reviews() {
  const { t, lang } = useI18n();
  return (
    <section id="recensioni" className="section bg-white">
      <div className="container-x">
        <SectionHeader eyebrow={t('reviews.eyebrow')} title={t('reviews.title')} />

        <Reveal className="mt-8 flex flex-col items-center gap-3">
          <div className="flex items-center gap-4 rounded-full border border-line bg-white px-5 py-2.5 shadow-soft">
            <span className="font-display tracking-tight text-2xl font-bold text-petrol">{t('reviews.rating')}</span>
            <Stars className="h-5 w-5" />
            <span className="text-sm text-muted">{t('reviews.ratingLabel')}</span>
          </div>
          <span className="rounded-full bg-beige px-3 py-1 text-xs font-semibold text-[#8A5A00]">
            {t('reviews.demoLabel')}
          </span>
        </Reveal>

        <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r, i) => (
            <Reveal as="li" key={`${r.name}-${i}`} delay={(i % 3) * 90} className="card card-accent flex flex-col p-6">
              <div className="flex items-center justify-between">
                <Stars n={r.rating} />
                <span className="rounded-full border border-dashed border-[#D9A441] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#8A5A00]">
                  {t('reviews.placeholder')}
                </span>
              </div>
              <Quote className="mt-4 h-6 w-6 text-teal/40" aria-hidden="true" />
              <p className="mt-2 flex-1 text-[15px] text-ink">{r.text[lang] ?? r.text.it}</p>
              <p className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-mint font-semibold text-teal" aria-hidden="true">
                  {r.name[0]}
                </span>
                <span className="text-sm">
                  <span className="font-semibold text-petrol">{r.name}</span>
                  <span className="text-muted"> · {r.city}</span>
                </span>
              </p>
            </Reveal>
          ))}
        </ul>

        <h3 className="mt-16 text-center text-2xl">{t('reviews.videoTitle')}</h3>
        <ul className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {videoTestimonials.map((v, i) => (
            <Reveal as="li" key={i} delay={i * 80}>
              <button
                type="button"
                disabled={!v.src}
                aria-label={`${t('reviews.play')} ${v.name} · ${v.city}`}
                className="group relative block aspect-[9/16] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-petrol via-[#1A5557] to-teal text-left shadow-soft disabled:cursor-default"
              >
                {v.poster && <img src={v.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                <span className="absolute left-3 top-3 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ring-1 ring-white/25">
                  {t('reviews.videoPlaceholder')}
                </span>
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-teal shadow-lift transition-transform group-hover:scale-110">
                    <Play className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden="true" />
                  </span>
                </span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-3 pt-10 text-sm font-semibold text-white">
                  {v.name} · {v.city}
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
