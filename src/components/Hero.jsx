import { ArrowRight, Award, Building2, CheckCircle2, Handshake, Users, Video } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { images } from '../data/site.js';
import { Button, Img, Rich, WaButton } from './ui.jsx';

const CHIP_ICONS = [Award, Users, Building2, Video];

export default function Hero() {
  const { t, waLink } = useI18n();
  const chips = t('hero.chips');

  return (
    <section id="top" className="relative overflow-hidden bg-gradient-to-b from-mint/70 via-white to-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-mint blur-3xl" />
      <div className="container-x relative grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <h1 className="text-[2.15rem] leading-[1.15] sm:text-5xl lg:text-[3.35rem]">
            <Rich text={t('hero.title')} />
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{t('hero.subtitle')}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <WaButton href={waLink()} label={t('hero.ctaWa')} sub={t('wa.subtitle')} size="lg" />
            <Button href="#consulenza" variant="outline" size="lg">
              {t('hero.ctaMeet')} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm font-medium text-petrol">
            <CheckCircle2 className="h-4 w-4 text-teal" aria-hidden="true" />
            {t('hero.micro')}
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
            {chips.map((chip, i) => {
              const Icon = CHIP_ICONS[i];
              return (
                <li key={chip} className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[13px] font-medium text-petrol shadow-sm">
                  <Icon className="h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  <span>{chip}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div aria-hidden="true" className="absolute -inset-4 -z-0 rounded-[2.5rem] bg-teal/10 rotate-2" />
          <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
            <Img id={images.hero} alt={t('hero.imgAlt')} w={1100} h={1000} eager className="aspect-[11/10] w-full" />
          </div>

          <div className="absolute -left-2 top-4 flex max-w-[200px] items-center gap-2.5 rounded-2xl border border-line bg-white/95 p-2.5 sm:max-w-[250px] sm:gap-3 sm:p-3.5 shadow-lift backdrop-blur sm:-left-8 sm:top-10">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl bg-teal text-white">
              <Video className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold leading-snug text-petrol sm:text-sm">{t('hero.card1')}</span>
          </div>
          <div className="absolute -right-1 bottom-4 flex max-w-[190px] items-center gap-2.5 rounded-2xl border border-line bg-white/95 p-2.5 sm:max-w-[240px] sm:gap-3 sm:p-3.5 shadow-lift backdrop-blur sm:-right-6 sm:bottom-10">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl bg-mint text-teal">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold leading-snug text-petrol sm:text-sm">{t('hero.card2')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
