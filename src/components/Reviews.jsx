import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageSquareQuote, Play, Star } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { reviews, showDemoTags, videoTestimonials } from '../data/site.js';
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

/** Cards that slide sideways: with the arrows, or by swiping on a touch screen. */
function ReviewSlider() {
  const { t, lang } = useI18n();
  const ref = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    const update = () =>
      setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const move = (dir) => {
    const el = ref.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth, behavior: calm ? 'instant' : 'smooth' });
  };

  const arrow = (dir, Icon, label, off) => (
    <button
      type="button" onClick={() => move(dir)} disabled={off} aria-label={label}
      className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-teal bg-white text-teal-hover transition-colors hover:bg-teal-hover hover:text-white disabled:border-line disabled:bg-white disabled:text-muted/50"
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );

  return (
    <>
      {/* Extra padding so the cards' shadows are not cut off */}
      <ul
        ref={ref} tabIndex={0} aria-label={t('reviews.eyebrow')}
        className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-12 pt-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:scroll-px-8 lg:gap-6 lg:px-8"
      >
        {reviews.map((r, i) => (
          <li
            key={`${r.name}-${i}`}
            className="flex w-[88%] shrink-0 snap-start flex-col rounded-3xl border border-[#BFE0DA] bg-white p-6 shadow-soft md:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3rem)/3)]"
          >
            <div className="flex items-center justify-between">
              <Stars n={r.rating} className="h-5 w-5" />
              <MessageSquareQuote className="h-6 w-6 text-teal" aria-hidden="true" />
            </div>
            <p className="mt-4 flex-1 text-base leading-relaxed text-ink">{r.text[lang] ?? r.text.it}</p>
            <div className="mt-6 flex items-center gap-3.5 border-t border-line pt-5">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-hover font-semibold text-white" aria-hidden="true">{r.name[0]}</span>
              <p className="leading-snug">
                <span className="block font-semibold text-petrol">{r.name}</span>
                <span className="block text-sm text-muted">{r.city}{showDemoTags && r.demo && ` · ${t('reviews.placeholder')}`}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="-mt-2 flex justify-center gap-3">
        {arrow(-1, ChevronLeft, t('reviews.prev'), edge.start)}
        {arrow(1, ChevronRight, t('reviews.next'), edge.end)}
      </div>
    </>
  );
}

export default function Reviews() {
  const { t } = useI18n();
  return (
    <section id="recensioni" className="section overflow-hidden bg-white">
      <div className="container-x">
        <SectionHeader eyebrow={t('reviews.eyebrow')} title={t('reviews.title')} />
        <ReviewSlider />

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
                {showDemoTags && !v.src && (<span className="absolute left-3 top-3 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ring-1 ring-white/25">
                  {t('reviews.videoPlaceholder')}
                </span>)}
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
