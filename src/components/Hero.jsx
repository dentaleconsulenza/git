import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { heroVideo } from '../data/site.js';
import { Button, Rich, WaButton } from './ui.jsx';

/** Still picture only for people who asked for less motion or to save data. */
const allowVideo = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;

/** Fades out of the menu; the fade ends just below it so it never reaches the smile. */
function BackgroundVideo() {
  const [size] = useState(() => (window.matchMedia('(min-width: 1024px)').matches ? 'wide' : 'phone'));
  const [enabled] = useState(allowVideo);
  const [started, setStarted] = useState(false);

  return (
    <div className="relative h-[calc(62vw+80px)] w-full sm:h-[calc(52vw+72px)] lg:absolute lg:inset-0 lg:h-auto">
      <div aria-hidden="true" className="absolute inset-0">
        <img src={heroVideo.poster(size)} alt="" fetchPriority="high" className="absolute inset-x-0 bottom-0 top-[48px] h-[calc(100%-48px)] w-full object-cover object-[50%_25%]" />
        {enabled && (
          <video
            src={heroVideo.src(size)}
            autoPlay muted loop playsInline preload="auto" tabIndex={-1}
            onPlaying={() => setStarted(true)}
            className={`absolute inset-x-0 bottom-0 top-[48px] h-[calc(100%-48px)] w-full object-cover object-[50%_25%] ${started ? '' : 'opacity-0'}`}
          />
        )}
        <div className="absolute -inset-x-px top-0 h-[150px] bg-gradient-to-b from-petrol from-36% via-petrol/70 via-62% to-petrol/0" />
        {/* Petrol under the text: below the video on phones and tablets, over its lower part on laptops */}
        <div className="absolute -inset-x-px -bottom-px h-1/4 bg-gradient-to-t from-petrol to-petrol/0 lg:h-[58%] lg:from-35% lg:via-petrol/80 lg:via-60%" />
      </div>
    </div>
  );
}

export default function Hero() {
  const { t, waLink } = useI18n();

  return (
    <section id="top" className="relative isolate -mt-[113px] overflow-hidden bg-petrol text-white">
      <BackgroundVideo />
      <div className="container-x relative pb-14 pt-6 lg:flex lg:min-h-[820px] lg:items-end lg:justify-between lg:gap-10 lg:pb-12 2xl:min-h-[900px]">
        <div className="lg:max-w-[46rem] xl:max-w-[53rem]">
          <h1 className="text-[2.6rem] leading-[1.04] !text-white sm:text-6xl xl:text-[4.25rem]">
            <Rich text={t('hero.title')} highlightClass="text-[#7FDCCF]" />
          </h1>
          <p className="mt-4 max-w-md text-xl leading-snug text-white lg:max-w-none">{t('hero.subtitle')}</p>
        </div>

        <div className="mt-8 shrink-0 lg:mt-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:flex-col">
            <WaButton href={waLink()} label={t('hero.ctaWa')} sub={t('wa.subtitle')} size="lg" />
            <Button href="#consulenza" variant="white" size="lg">
              {t('hero.ctaMeet')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-base font-medium text-white lg:justify-center">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7FDCCF]" aria-hidden="true" />
            {t('hero.micro')}
          </p>
        </div>
      </div>
    </section>
  );
}
