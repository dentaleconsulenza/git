import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { useI18n, LANGS } from '../i18n/index.jsx';
import { contacts } from '../data/site.js';
import { Flag, WhatsAppIcon } from './icons.jsx';
import { Button } from './ui.jsx';

export function Logo({ dark = false }) {
  const { t } = useI18n();
  return (
    <a href="#top" className="flex items-center gap-2.5" aria-label={`${t('brand.line1')} ${t('brand.line2')}, ${t('nav.home')}`}>
      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap font-display tracking-tight text-[1.15rem] font-bold sm:text-[1.3rem] ${dark ? 'text-white' : 'text-petrol'}`}>
          {t('brand.line1')}
        </span>
        <span className={`mt-1 text-[0.68rem] font-semibold uppercase tracking-[2px] sm:text-xs ${dark ? 'text-[#5FC9BB]' : 'text-teal'}`}>
          {t('brand.line2')}
        </span>
      </span>
    </a>
  );
}

export function LanguageSwitcher({ dark = true, className = '' }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t('topbar.language')} className={`flex items-center gap-1 ${className}`}>
      {LANGS.map((l) => {
        const active = l.code === lang;
        return (
          <button
            key={l.code}
            type="button"
            onClick={() => setLang(l.code)}
            aria-pressed={active}
            aria-label={l.name}
            lang={l.code}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
              dark
                ? active
                  ? 'bg-white/15 text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
                : active
                  ? 'bg-teal text-white'
                  : 'text-petrol hover:bg-mint'
            }`}
          >
            <Flag code={l.flag} />
            {l.label}
          </button>
        );
      })}
    </div>
  );
}

export function TopBar() {
  const { t, waLink } = useI18n();
  return (
    <div className="relative z-30 text-white">
      <div className="container-x flex h-10 items-center justify-between gap-3 text-[13px]">
        <div className="flex min-w-0 items-center gap-4">
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 whitespace-nowrap hover:text-[#7DDCCF]"
            aria-label={`${t('topbar.waLabel')}: ${contacts.whatsapp.display}`}
          >
            <WhatsAppIcon className="h-4 w-4 text-[#4ADE80]" />
            <span className="hidden sm:inline">{contacts.whatsapp.display}</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
          <a
            href={`tel:${contacts.italy.tel}`}
            className="flex items-center gap-1.5 whitespace-nowrap hover:text-[#7DDCCF]"
            aria-label={`${t('topbar.callLabel')}: ${contacts.italy.display}`}
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{contacts.italy.display}</span>
            <span className="sm:hidden">+39</span>
          </a>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden text-white lg:inline">{t('topbar.info')}</span>
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}

const NAV = [
  ['how', '#come-funziona'],
  ['clinics', '#cliniche-partner'],
  ['treatments', '#trattamenti'],
  ['video', '#videoconsulto'],
  ['reviews', '#recensioni'],
  ['faq', '#faq'],
];

export function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Sits on top of the hero video; turns solid petrol once the page is scrolled.
  return (
    <header
      className={`sticky top-0 z-40 border-b text-white transition-colors ${
        scrolled || open ? 'border-white/10 bg-petrol/95 backdrop-blur' : 'border-transparent'
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-4">
        <Logo dark />
        <nav aria-label="Menu" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV.map(([key, href]) => (
              <li key={key}>
                <a href={href} className="rounded-full px-3 py-2 text-[15px] font-medium text-white transition-colors hover:bg-white/15">
                  {t(`nav.${key}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden sm:block">
            <Button href="#consulenza" size="sm">{t('nav.cta')}</Button>
          </span>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/15 xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full border-t border-white/10 bg-petrol shadow-lift xl:hidden">
          <nav aria-label="Menu" className="container-x py-4">
            <ul className="flex flex-col">
              {NAV.map(([key, href]) => (
                <li key={key}>
                  <a
                    href={href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-3 text-base font-medium text-white hover:bg-white/10"
                  >
                    {t(`nav.${key}`)}
                  </a>
                </li>
              ))}
            </ul>
            <Button href="#consulenza" className="mt-3 w-full" onClick={() => setOpen(false)}>
              {t('nav.cta')}
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
