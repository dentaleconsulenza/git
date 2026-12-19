import { useRef, useState } from 'react';
import { ArrowRight, Award, Building2, CheckCircle2, Handshake, Pause, Play, Users, Video } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { heroVideo } from '../data/site.js';
import { Button, Rich, WaButton } from './ui.jsx';

const CHIP_ICONS = [Award, Users, Building2, Video];

/** Still picture only for people who asked for less motion or to save data. */
const allowVideo = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;

function BackgroundVideo() {
  const { t } = useI18n();
  const [size] = useState(() => (window.matchMedia('(min-width: 768px)').matches ? 'wide' : 'phone'));
  const [enabled] = useState(allowVideo);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef(null);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="relative h-[calc(62.5vw+90px)] w-full md:absolute md:h-auto md:inset-0 md:aspect-auto">
      <div aria-hidden="true" className="absolute inset-0">
        <img src={heroVideo.poster(size)} alt="" fetchPriority="high" className="h-full w-full object-cover md:object-[50%_60%]" />
        {enabled && (
          <video
            ref={ref}
            src={heroVideo.src(size)}
            autoPlay muted loop playsInline preload="auto" tabIndex={-1}
            onPlaying={() => { setStarted(true); setPaused(false); }}
            onPause={() => setPaused(true)}
            className={`absolute inset-0 h-full w-full object-cover md:object-[50%_60%] ${started ? '' : 'opacity-0'}`}
          />
        )}
        {/* Keeps the menu readable where it lies over the video */}
        <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-petrol/90 via-petrol/65 via-50% to-petrol/0" />
        {/* Petrol veil behind the text; on phones the text sits below the video instead */}
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-petrol to-petrol/0 md:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-petrol/95 from-25% via-petrol/75 via-60% to-petrol/20 md:block lg:from-15% lg:via-50% lg:to-petrol/0 lg:to-80%" />
      </div>
      {started && (
        <button
          type="button" onClick={toggle} aria-label={paused ? t('hero.play') : t('hero.pause')}
          className="absolute right-3 top-[125px] z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-petrol/60 text-white hover:bg-petrol sm:right-6"
        >
          {paused ? <Play className="h-4 w-4" fill="currentColor" aria-hidden="true" /> : <Pause className="h-4 w-4" fill="currentColor" aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

export default function Hero() {
  const { t, waLink } = useI18n();
  const chips = t('hero.chips');
  const cards = [[Video, t('hero.card1')], [Handshake, t('hero.card2')]];

  return (
    <section id="top" className="relative isolate -mt-[113px] overflow-hidden bg-petrol text-white">
      <BackgroundVideo />
      <div className="container-x relative grid gap-10 pb-12 pt-5 md:pb-20 md:pt-[185px] lg:min-h-[750px] lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pb-24">
        <div className="self-center">
          <h1 className="text-[2.1rem] !text-white sm:text-5xl lg:text-[3.6rem]">
            <Rich text={t('hero.title')} highlightClass="text-[#7FDCCF]" />
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">{t('hero.subtitle')}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <WaButton href={waLink()} label={t('hero.ctaWa')} sub={t('wa.subtitle')} size="lg" />
            <Button href="#consulenza" variant="white" size="lg">
              {t('hero.ctaMeet')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[15px] font-medium text-white">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7FDCCF]" aria-hidden="true" />
            {t('hero.micro')}
          </p>

          <ul className="mt-9 grid gap-x-7 gap-y-3 border-t border-white/25 pt-6 text-[15px] font-medium text-white sm:grid-cols-2">
            {chips.map((chip, i) => {
              const Icon = CHIP_ICONS[i];
              return (
                <li key={chip} className="flex items-center gap-2.5">
                  <Icon className="h-5 w-5 shrink-0 text-[#7FDCCF]" aria-hidden="true" />
                  {chip}
                </li>
              );
            })}
          </ul>
        </div>

        <ul className="hidden self-end justify-self-end lg:mr-14 lg:grid lg:gap-3 2xl:mr-0">
          {cards.map(([Icon, text]) => (
            <li key={text} className="flex w-[290px] items-center gap-3.5 rounded-2xl bg-white p-4 shadow-lift">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint text-teal-hover">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-[15px] font-semibold leading-snug text-petrol">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
