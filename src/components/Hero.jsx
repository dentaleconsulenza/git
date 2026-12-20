import { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Pause, Play } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { heroVideo } from '../data/site.js';
import { Button, Rich, WaButton } from './ui.jsx';

/** Still picture only for people who asked for less motion or to save data. */
const allowVideo = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;

function BackgroundVideo() {
  const { t } = useI18n();
  const [size] = useState(() => (window.matchMedia('(min-width: 1024px)').matches ? 'wide' : 'phone'));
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
    <div className="relative h-[calc(64vw+72px)] w-full sm:h-[calc(52vw+72px)] lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:h-auto lg:w-[68%]">
      <div aria-hidden="true" className="absolute inset-0">
        <img src={heroVideo.poster(size)} alt="" fetchPriority="high" className="absolute inset-x-0 bottom-0 top-[72px] h-[calc(100%-72px)] w-full object-cover object-[50%_25%]" />
        {enabled && (
          <video
            ref={ref}
            src={heroVideo.src(size)}
            autoPlay muted loop playsInline preload="auto" tabIndex={-1}
            onPlaying={() => { setStarted(true); setPaused(false); }}
            onPause={() => setPaused(true)}
            className={`absolute inset-x-0 bottom-0 top-[72px] h-[calc(100%-72px)] w-full object-cover object-[50%_25%] ${started ? '' : 'opacity-0'}`}
          />
        )}
        {/* The video starts below the first menu line and fades out of petrol, so the menu never covers the smile */}
        <div className="absolute -inset-x-px top-0 h-52 bg-gradient-to-b from-petrol from-36% via-petrol/45 via-65% to-petrol/0" />
        {/* On phones and tablets the text sits below the video; on laptops it sits to its left */}
        <div className="absolute -inset-x-px -bottom-px h-1/4 bg-gradient-to-t from-petrol to-petrol/0 lg:hidden" />
        <div className="absolute -bottom-px -left-px top-0 hidden w-[42%] bg-gradient-to-r from-petrol from-2% via-petrol/60 to-petrol/0 lg:block" />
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

  return (
    <section id="top" className="relative isolate -mt-[113px] overflow-hidden bg-petrol text-white">
      <BackgroundVideo />
      <div className="container-x relative pb-14 pt-6 lg:flex lg:min-h-[700px] lg:items-center lg:pb-20 lg:pt-[150px]">
        <div className="max-w-2xl lg:max-w-[33rem]">
          <h1 className="text-[2.6rem] leading-[1.04] !text-white sm:text-6xl lg:text-[4.25rem]">
            <Rich text={t('hero.title')} highlightClass="text-[#7FDCCF]" />
          </h1>
          <p className="mt-5 max-w-md text-xl leading-snug text-white">{t('hero.subtitle')}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <WaButton href={waLink()} label={t('hero.ctaWa')} sub={t('wa.subtitle')} size="lg" />
            <Button href="#consulenza" variant="white" size="lg">
              {t('hero.ctaMeet')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-5 flex items-center gap-2 text-base font-medium text-white">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7FDCCF]" aria-hidden="true" />
            {t('hero.micro')}
          </p>
        </div>
      </div>
    </section>
  );
}
