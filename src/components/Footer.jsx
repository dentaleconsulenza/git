import { useId, useState } from 'react';
import { Mail, MessageCircleQuestion, Minus, Phone, Plus } from 'lucide-react';
import { useI18n } from '../i18n/index.jsx';
import { brand, contacts } from '../data/site.js';
import { WhatsAppIcon } from './icons.jsx';
import { LanguageSwitcher, Logo } from './Header.jsx';
import { Button, Reveal, Rich, SectionHeader, WaButton } from './ui.jsx';

/* 6.14 FAQ */
function FaqItem({ q, a, open, onToggle }) {
  const id = useId();
  return (
    <div className={`card transition-shadow ${open ? 'shadow-lift' : ''}`}>
      <h3 className="font-sans text-base">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-btn`}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-petrol"
        >
          <span>{q}</span>
          <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${open ? 'bg-teal text-white' : 'bg-mint text-teal'}`} aria-hidden="true">
            {open ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          </span>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-[15px] text-muted">{a}</p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const { t } = useI18n();
  const items = t('faq.items');
  const [open, setOpen] = useState(0);
  const half = Math.ceil(items.length / 2);
  const cols = [items.slice(0, half), items.slice(half)];
  return (
    <section id="faq" className="section bg-mint/60">
      <div className="container-x">
        <SectionHeader eyebrow={t('faq.eyebrow')} title={t('faq.title')} />
        <div className="mt-12 grid gap-4 lg:grid-cols-2 lg:gap-6">
          {cols.map((col, c) => (
            <div key={c} className="flex flex-col gap-4">
              {col.map((it, i) => {
                const idx = c * half + i;
                return (
                  <Reveal key={it.q} delay={i * 50}>
                    <FaqItem q={it.q} a={it.a} open={open === idx} onToggle={() => setOpen(open === idx ? -1 : idx)} />
                  </Reveal>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 6.15 Final CTA */
export function FinalCta() {
  const { t, waLink } = useI18n();
  return (
    <section className="bg-teal py-16 text-white sm:py-20">
      <Reveal className="container-x flex flex-col items-center text-center">
        <MessageCircleQuestion className="h-10 w-10 text-white/80" aria-hidden="true" />
        <h2 className="mt-4 max-w-3xl text-3xl !text-white sm:text-4xl">
          <Rich text={t('final.title')} highlightClass="text-petrol" />
        </h2>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <WaButton href={waLink()} label={t('final.wa')} sub={t('wa.subtitle')} size="lg" className="ring-2 ring-white/30" />
          <Button href={`tel:${contacts.italy.tel}`} variant="white" size="lg">
            <Phone className="h-5 w-5 text-teal" aria-hidden="true" />
            {t('final.call')}
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

/* 6.16 Footer */
export function Footer() {
  const { t, waLink } = useI18n();
  const year = new Date().getFullYear();
  const links = [
    ['how', '#come-funziona'],
    ['clinics', '#cliniche-partner'],
    ['video', '#videoconsulto'],
    ['faq', '#faq'],
  ];
  return (
    <footer className="bg-petrol text-white/80">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.8fr_0.8fr]">
        <div>
          <Logo dark />
          <p className="mt-3 font-display tracking-tight text-lg text-white">{t('brand.tagline')}</p>
          <p className="mt-2 max-w-sm text-sm">
            {brand.name} · {t('footer.about')}
          </p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider !text-white">{t('footer.contacts')}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <WhatsAppIcon className="h-4 w-4 text-[#4ADE80]" />
                <span>{t('footer.waLabel')}: {contacts.whatsapp.display}</span>
              </a>
            </li>
            <li>
              <a href={`tel:${contacts.italy.tel}`} className="flex items-center gap-2 hover:text-white">
                <Phone className="h-4 w-4 text-[#5FC9BB]" aria-hidden="true" />
                <span>{t('footer.itLabel')}: {contacts.italy.display}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${brand.email}`} className="flex items-center gap-2 hover:text-white">
                <Mail className="h-4 w-4 text-[#5FC9BB]" aria-hidden="true" />
                <span>{brand.email}</span>
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider !text-white">{t('footer.links')}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {links.map(([k, href]) => (
              <li key={k}><a href={href} className="hover:text-white">{t(`nav.${k}`)}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider !text-white">{t('footer.language')}</h2>
          <LanguageSwitcher className="mt-4 flex-wrap" />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 pb-24 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between sm:pb-6 sm:pr-24">
          <p>© {year} {brand.name}. {t('footer.rights')}</p>
          <p className="max-w-xl sm:text-center">{t('footer.disclaimer')}</p>
          <p className="flex gap-4">
            <a id="privacy" href="#privacy" className="hover:text-white">{t('footer.privacy')}</a>
            <a href="#cookie" className="hover:text-white">{t('footer.cookie')}</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

/* 6.17 Floating WhatsApp */
export function FloatingWhatsApp() {
  const { t, waLink } = useI18n();
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('floating.aria')}
      className="group fixed bottom-5 right-5 z-50 sm:bottom-6 sm:right-6"
    >
      <span className="wa-pulse relative isolate flex h-[52px] w-[52px] items-center justify-center rounded-full bg-wa text-white shadow-[0_8px_20px_-6px_rgba(37,162,68,0.6)] transition-transform group-hover:scale-105">
        <WhatsAppIcon className="h-7 w-7" />
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute right-[64px] top-1/2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-petrol px-3 py-1.5 text-sm font-medium text-white opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
      >
        {t('floating.tooltip')}
      </span>
    </a>
  );
}
