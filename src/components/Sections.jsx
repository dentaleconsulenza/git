import {
  ArrowRight, Bone, ClipboardCheck, Crown, Gem, Grid2x2, LayoutGrid, Smile, Sparkles, Info, MapPin, MessageCircleHeart, Phone, ShieldCheck, Star, Video,
} from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { clinics, contacts, images, treatmentIcons } from '../data/site.js';
import { ToothIcon } from './icons.jsx';
import { Button, CheckItem, Img, Reveal, Rich, SectionHeader, WaButton } from './ui.jsx';

/* 6.4 Why a consultant */
const WHY_ICONS = [MessageCircleHeart, ShieldCheck, ClipboardCheck];

export function Why() {
  const { t } = useI18n();
  const cards = t('why.cards');
  return (
    <section className="section bg-white">
      <div className="container-x">
        <SectionHeader eyebrow={t('why.eyebrow')} title={t('why.title')} text={t('why.text')} />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((c, i) => {
            const Icon = WHY_ICONS[i];
            return (
              <Reveal key={c.title} delay={i * 100} className="card card-accent p-7 transition-transform duration-300 hover:-translate-y-1">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-mint text-teal">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl">{c.title}</h3>
                <p className="mt-2 text-muted">{c.text}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* 6.5 Numbers band */

export function Numbers() {
  const { t } = useI18n();
  const items = t('numbers.items');
  return (
    <section className="bg-petrol py-14 text-white sm:py-16" aria-label={t('numbers.label')}>
      <div className="container-x">
        <ul className="grid grid-cols-2 gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
          {items.map((it, i) => (
            <Reveal as="li" key={it.label} delay={i * 80} className="px-4 text-center">
              <div className="font-display tracking-tight text-5xl font-bold text-[#5FC9BB] sm:text-6xl">
                {it.value}
              </div>
              <p className="mx-auto mt-2 max-w-[14rem] text-[15px] text-white/80">{it.label}</p>
            </Reveal>
          ))}
        </ul>
      </div>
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
              <Img id={images.how} alt={t('how.imgAlt')} w={1000} h={1100} className="aspect-[10/11] w-full" />
            </div>
            <div className="absolute -bottom-5 left-6 right-6 flex items-center gap-3 rounded-2xl bg-petrol p-4 text-white shadow-lift sm:left-10 sm:right-auto">
              <Video className="h-5 w-5 shrink-0 text-[#5FC9BB]" aria-hidden="true" />
              <span className="text-sm font-semibold">{t('hero.card1')}</span>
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

/* 6.8 Video consultation */
export function VideoConsult() {
  const { t, waLink } = useI18n();
  return (
    <section id="videoconsulto" className="section relative overflow-hidden bg-petrol text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-teal/20 blur-3xl" />
      <div className="container-x relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal className="relative order-2 lg:order-1">
          <div className="overflow-hidden rounded-[2rem] ring-1 ring-white/10 shadow-lift">
            <Img id={images.video} alt={t('video.imgAlt')} w={1000} h={760} className="aspect-[25/19] w-full" />
          </div>
          <div className="absolute -bottom-5 right-5 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-petrol shadow-lift">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-wa opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-wa" />
            </span>
            {t('hero.card1')}
          </div>
        </Reveal>
        <div className="order-1 lg:order-2">
          <SectionHeader eyebrow={t('video.badge')} title={t('video.title')} text={t('video.text')} dark center={false} />
          <Reveal>
            <ul className="mt-7 space-y-3.5 text-white/90">
              {t('video.bullets').map((b) => (
                <CheckItem key={b} dark>{b}</CheckItem>
              ))}
            </ul>
            <Button
              href={waLink(t('wa.video'))}
              target="_blank"
              rel="noopener noreferrer"
              variant="white"
              size="lg"
              className="mt-8"
            >
              <Video className="h-5 w-5 text-teal" aria-hidden="true" />
              {t('video.cta')}
            </Button>
          </Reveal>
        </div>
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
            <Img id={images.italy} alt={t('italy.imgAlt')} w={1000} h={760} className="aspect-[25/19] w-full" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* 6.10 Treatments */
const TREATMENT_ICON_MAP = { Grid2x2, LayoutGrid, Sparkles, Crown, Smile, Bone, Gem };

function TreatmentIcon({ name }) {
  if (name === 'tooth') return <ToothIcon className="h-6 w-6" />;
  const Icon = TREATMENT_ICON_MAP[name] || Star;
  return <Icon className="h-6 w-6" aria-hidden="true" />;
}

export function Treatments() {
  const { t, waLink } = useI18n();
  const items = t('treatments.items');
  return (
    <section id="trattamenti" className="section bg-white">
      <div className="container-x">
        <SectionHeader eyebrow={t('treatments.eyebrow')} title={t('treatments.title')} text={t('treatments.text')} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal as="li" key={it.name} delay={(i % 4) * 70} className="card card-accent group flex flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-mint text-teal transition-colors group-hover:bg-teal group-hover:text-white">
                <TreatmentIcon name={treatmentIcons[i]} />
              </span>
              <h3 className="mt-4 text-lg">{it.name}</h3>
              <p className="mt-1.5 flex-1 text-[15px] text-muted">{it.text}</p>
              <a
                href={waLink(t('wa.treatment', { treatment: it.name }))}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:text-teal-hover"
              >
                {t('treatments.ask')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </Reveal>
          ))}
        </ul>
        <Reveal className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl bg-beige p-4 text-[15px]">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B7791F]" aria-hidden="true" />
          <p>{t('treatments.note')}</p>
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
