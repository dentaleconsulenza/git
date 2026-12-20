import { ArrowRight, Info, MapPin, Phone, Video } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { clinics, contacts, images } from '../data/site.js';
import { ToothIcon } from './icons.jsx';
import { Button, CheckItem, Img, LoopVideo, Reveal, Rich, SectionHeader, WaButton } from './ui.jsx';

/* 6.4 Why a consultant */

// Many look-alike shapes and one that stands out: "don't pick a clinic at random".
const SHAPE = {
  o: 'rounded-full',
  a: 'rounded-t-full',
  u: 'rounded-b-full',
  q: 'rounded-tl-full',
  w: 'rounded-tr-full',
  e: 'rounded-br-full',
  r: 'rounded-bl-full',
};
const TINT = ['bg-mint', 'bg-[#DCEFEB]', 'bg-[#CFE8E3]'];
const FIELD = 'qoawuo' + 'reqo' + 'oaur' + 'wqoeau' + 'aorwqo';

function ClinicField({ label }) {
  return (
    <div aria-hidden="true" className="relative grid grid-cols-6 gap-1.5 sm:gap-2">
      <span className="relative z-10 col-span-2 col-start-4 row-span-2 row-start-2 flex aspect-square items-center justify-center rounded-full bg-petrol text-[#7FDCCF] shadow-lift ring-[6px] ring-white">
        <ToothIcon className="h-1/2 w-1/2" strokeWidth={1.3} />
      </span>
      {[...FIELD].map((f, i) => (
        <span key={i} className={`aspect-square ${SHAPE[f]} ${i === 4 || i === 20 ? 'bg-[#F6DDB0]' : TINT[(i * 7) % 3]}`} />
      ))}
      <span className="absolute left-[66.66%] top-[61%] z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-teal-hover px-4 py-2 text-sm font-semibold text-white shadow-soft sm:text-base">
        {label}
      </span>
    </div>
  );
}

export function Why() {
  const { t } = useI18n();
  return (
    <section className="section bg-white">
      <div className="container-x grid gap-x-20 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <SectionHeader eyebrow={t('why.eyebrow')} title={t('why.title')} text={t('why.text')} center={false} />
        <div className="mx-auto w-full max-w-lg lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center">
          <ClinicField label={t('why.pick')} />
        </div>
        <ul className="border-t border-line">
          {t('why.cards').map((c) => (
            <li key={c.title} className="border-b border-line py-6">
              <h3 className="text-2xl">{c.title}</h3>
              <p className="mt-2 max-w-xl text-muted">{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 6.5 Numbers: a slim band; each number leads to the section that explains it */
const NUMBER_LINKS = ['#come-funziona', '#recensioni', '#cliniche-partner', '#consulenza'];

export function Numbers() {
  const { t } = useI18n();
  return (
    <section className="bg-petrol text-white" aria-label={t('numbers.label')}>
      <ul className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {t('numbers.items').map((it, i) => (
          <li key={it.label} className={`border-white/15 ${i % 2 ? 'border-l' : ''} ${i > 1 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
            <a
              href={NUMBER_LINKS[i]}
              className="group relative flex h-full flex-col justify-center gap-1.5 overflow-hidden px-5 py-6 focus-visible:-outline-offset-4 sm:px-8 lg:min-h-32 lg:flex-row lg:items-center lg:justify-start lg:gap-4 lg:px-6"
            >
              {/* Fills the tile from its corner on hover, focus or touch */}
              <span aria-hidden="true" className="absolute -bottom-6 -left-6 h-12 w-12 scale-0 rounded-full bg-[#7FDCCF] transition-transform duration-500 ease-out group-hover:scale-[18] group-focus-visible:scale-[18] group-active:scale-[18]" />
              <span className="relative font-display text-5xl font-semibold leading-none tracking-tighter text-[#7FDCCF] transition-colors duration-300 group-hover:text-petrol group-focus-visible:text-petrol group-active:text-petrol">{it.value}</span>
              <span className="relative text-[15px] leading-snug text-white transition-colors duration-300 group-hover:text-petrol group-focus-visible:text-petrol group-active:text-petrol">{it.label}</span>
              <ArrowRight aria-hidden="true" className="absolute right-4 top-4 h-5 w-5 -translate-x-2 text-petrol opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 6.6 How it works */
export function HowItWorks() {
  const { t, waLink } = useI18n();
  const steps = t('how.steps');
  return (
    <section id="come-funziona" className="section bg-mint/60">
      <div className="container-x">
        <SectionHeader eyebrow={t('how.eyebrow')} title={t('how.title')} text={t('how.text')} />
        <div className="mt-12 grid items-start gap-12 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
          <Reveal className="relative lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-[2rem] shadow-lift">
              {/* Pexels 6502344, free to use */}
              <img src="/images/equipment.webp" alt={t('how.imgAlt')} width="1200" height="1320" loading="lazy" decoding="async" className="aspect-[10/11] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 left-6 right-6 flex items-center gap-3 rounded-2xl bg-petrol p-4 text-white shadow-lift sm:left-10 sm:right-auto">
              <Video className="h-5 w-5 shrink-0 text-[#5FC9BB]" aria-hidden="true" />
              <span className="text-sm font-semibold">{t('how.tag')}</span>
            </div>
          </Reveal>

          <div>
            <ol className="relative">
              <span aria-hidden="true" className="absolute bottom-8 left-[27px] top-8 w-px bg-teal/30" />
              {steps.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 80} className="relative flex gap-5 pb-8 last:pb-0">
                  <span className="relative z-10 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-mint bg-teal font-display tracking-tight text-lg font-bold text-white shadow-soft">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="card flex-1 p-5">
                    <h3 className="text-lg">{s.title}</h3>
                    <p className="mt-1.5 text-[15px] text-muted">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
            <Reveal className="mt-8 sm:pl-[76px]">
              <WaButton href={waLink()} label={t('how.cta')} sub={t('wa.subtitle')} />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 6.7 Partner clinics */
export function Clinics() {
  const { t } = useI18n();
  const bullets = t('clinics.bullets');
  return (
    <section id="cliniche-partner" className="section bg-white">
      <div className="container-x">
        <SectionHeader eyebrow={t('clinics.eyebrow')} title={t('clinics.title')} text={t('clinics.subtitle')} />
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {clinics.map((c, i) => (
            <Reveal key={c.id} delay={i * 120} className="card card-accent group flex flex-col">
              <div className="relative overflow-hidden">
                <Img
                  id={c.image}
                  alt={`${t('clinics.imgAlt')} (${c.name})`}
                  w={900}
                  h={560}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-petrol shadow-sm">
                  {t('clinics.partner')}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <h3 className="text-2xl">{c.name} · {c.city}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-teal">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {t('clinics.city')}
                </p>
                <ul className="mt-5 space-y-3 text-[15px]">
                  {bullets.map((b) => (
                    <CheckItem key={b}>{b}</CheckItem>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl bg-beige p-4 text-[15px] text-ink">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B7791F]" aria-hidden="true" />
          <p>{t('clinics.note')}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* 6.9 Meeting in Italy */
export function ItalyMeeting() {
  const { t, waLink } = useI18n();
  return (
    <section className="section overflow-hidden bg-mint/60">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeader eyebrow={t('italy.eyebrow')} title={t('italy.title')} text={t('italy.text')} center={false} />
          <Reveal className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button href={`tel:${contacts.italy.tel}`} size="lg">
              <Phone className="h-5 w-5" aria-hidden="true" />
              {t('italy.call')} {contacts.italy.display}
            </Button>
            <WaButton href={waLink(t('wa.meeting'))} label={t('italy.wa')} sub={t('wa.subtitle')} />
          </Reveal>
        </div>
        <Reveal className="relative">
          <div aria-hidden="true" className="absolute -inset-4 -rotate-2 rounded-[2.5rem] bg-white" />
          <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
            <LoopVideo name="italy" alt={t('italy.imgAlt')} className="aspect-[25/19] w-full" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 6.11 What's included */
export function Included() {
  const { t, waLink } = useI18n();
  return (
    <section className="section relative overflow-hidden bg-petrol text-white">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeader eyebrow={t('included.eyebrow')} title={t('included.title')} dark center={false} />
          <Reveal>
            <ul className="mt-8 grid gap-3.5 text-white/90 sm:grid-cols-2">
              {t('included.items').map((it) => (
                <CheckItem key={it} dark>{it}</CheckItem>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button href="#consulenza" size="lg">{t('included.cta')}</Button>
              <WaButton href={waLink()} label={t('included.wa')} sub={t('wa.subtitle')} />
            </div>
          </Reveal>
        </div>
        <Reveal className="grid grid-cols-2 gap-4">
          <div className="row-span-2 overflow-hidden rounded-3xl ring-1 ring-white/10">
            <Img id={images.includedChair} alt={t('included.imgAlt1')} w={700} h={1000} sizes="(min-width: 1024px) 25vw, 50vw" className="h-full w-full" />
          </div>
          <div className="overflow-hidden rounded-3xl ring-1 ring-white/10">
            <Img id={images.includedModel} alt={t('included.imgAlt2')} w={700} h={560} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[5/4] w-full" />
          </div>
          <div className="overflow-hidden rounded-3xl ring-1 ring-white/10">
            <Img id={images.includedSmile} alt={t('included.imgAlt3')} w={700} h={560} sizes="(min-width: 1024px) 25vw, 50vw" className="aspect-[5/4] w-full" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
