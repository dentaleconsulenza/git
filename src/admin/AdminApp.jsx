import { useEffect, useState } from 'react';
import { CalendarCheck, ExternalLink, Plus, Users } from 'lucide-react';
import { Flag } from '../components/icons.jsx';
import { ADMIN_LANGS, LOCALE, T } from './i18n.js';
import { resetDemo, useContacts } from './store.js';
import { isDue } from './ui.jsx';
import { ContactsPage, NO_FILTERS, TodayPage, go } from './pages.jsx';
import { ContactPanel, NewContactPanel } from './ContactPanel.jsx';

const LANG_KEY = 'cda-admin-lang';

function readLang() {
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    if (v && T[v]) return v;
  } catch {
    /* storage unavailable */
  }
  return 'sq';
}

const readRoute = () => window.location.hash.replace(/^#\/?/, '') || 'today';

function useRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function LangSwitch({ lang, setLang, t }) {
  return (
    <div role="group" aria-label={t.language} className="flex gap-1">
      {ADMIN_LANGS.map((l) => {
        const on = lang === l.code;
        return (
          <button
            key={l.code} type="button" onClick={() => setLang(l.code)} aria-pressed={on} aria-label={l.name} lang={l.code}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ${on ? 'bg-mint ring-1 ring-inset ring-petrol/30' : 'opacity-70 hover:bg-mint hover:opacity-100'}`}
          >
            <Flag code={l.flag} className="h-4 w-[22px]" />
          </button>
        );
      })}
    </div>
  );
}

function Brand() {
  return (
    <span className="block text-base font-semibold leading-[1.1] lg:text-xl tracking-tight text-petrol">
      Consulenza <span className="block">Dentale</span>
    </span>
  );
}

function NavIcon({ icon: Icon, n }) {
  return (
    <span className="relative">
      <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
      {n > 0 && (
        <span className="absolute -right-3 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E9A23B] px-1 text-xs font-bold text-petrol">{n}</span>
      )}
    </span>
  );
}

export default function AdminApp() {
  const [lang, setLangState] = useState(readLang);
  const t = T[lang];
  const locale = LOCALE[lang];
  const contacts = useContacts();
  const route = useRoute();
  const [tab, setTab] = useState(route === 'all' ? 'all' : 'today'); // the screen behind an open panel
  const [filters, setFilters] = useState(NO_FILTERS);

  const setLang = (code) => {
    setLangState(code);
    try {
      window.localStorage.setItem(LANG_KEY, code);
    } catch {
      /* storage unavailable */
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t.title} · Consulenza Dentale Albania`;
  }, [lang, t.title]);

  useEffect(() => {
    if (route === 'today' || route === 'all') setTab(route);
  }, [route]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [tab]);

  const open = route.startsWith('c/') ? contacts.find((c) => c.id === route.slice(2)) : null;
  const back = () => go(tab);
  const showList = (status) => {
    setFilters({ ...NO_FILTERS, status });
    go('all');
  };
  const dueCount = contacts.filter(isDue).length;

  const sideCls = 'flex min-h-[72px] w-full flex-col items-center justify-center gap-1.5 rounded-lg text-[15px] font-medium transition-colors lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3.5 lg:px-4 lg:text-base';
  const sideItem = (key, label, icon, n) => (
    <button
      type="button" onClick={() => go(key)} aria-current={tab === key ? 'page' : undefined}
      className={`${sideCls} ${tab === key ? 'bg-mint font-semibold text-petrol' : 'text-ink hover:bg-[#F3F8F7]'}`}
    >
      <NavIcon icon={icon} n={n} /> {label}
    </button>
  );
  const bottomItem = (key, label, icon, n) => (
    <button
      type="button" onClick={() => go(key)} aria-current={tab === key ? 'page' : undefined}
      className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-sm font-semibold ${
        tab === key ? 'bg-mint text-petrol' : 'text-muted'
      }`}
    >
      <NavIcon icon={icon} n={n} /> {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-0 md:pl-28 lg:pl-60">
      {/* Tablet and laptop: side menu */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-28 flex-col overflow-y-auto border-r border-line bg-white px-2.5 py-6 md:flex lg:w-60 lg:px-4">
        <div className="px-1.5 lg:px-4"><Brand /></div>
        <nav aria-label={t.menu} className="mt-9 flex flex-col gap-1.5">
          {sideItem('today', t.today, CalendarCheck, dueCount)}
          {sideItem('all', t.contacts, Users, 0)}
          <button type="button" onClick={() => go('new')} aria-label={t.add} className={`${sideCls} mt-3 bg-petrol !font-semibold text-white hover:bg-petrol-700`}>
            <Plus className="h-6 w-6" aria-hidden="true" /> <span className="lg:hidden">{t.addShort}</span><span className="hidden lg:inline">{t.add}</span>
          </button>
        </nav>
        <div className="mt-auto flex flex-col items-center gap-2 pt-6 lg:flex-row lg:justify-between lg:px-2">
          <a href="/" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-medium text-ink hover:text-petrol hover:underline hover:underline-offset-4">
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> {t.viewSite}
          </a>
          <LangSwitch lang={lang} setLang={setLang} t={t} />
        </div>
      </aside>

      {/* Phone: top bar and bottom menu */}
      <header className="flex items-center justify-between border-b border-line bg-white px-4 py-2.5 md:hidden">
        <a href="/" aria-label={`Consulenza Dentale, ${t.viewSite}`} className="text-lg font-semibold tracking-tight text-petrol">Consulenza Dentale</a>
        <LangSwitch lang={lang} setLang={setLang} t={t} />
      </header>
      <nav
        aria-label={t.menu}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-2 border-t border-line bg-white px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 md:hidden"
      >
        {bottomItem('today', t.today, CalendarCheck, dueCount)}
        <button
          type="button" onClick={() => go('new')} aria-label={t.add}
          className="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg bg-petrol text-sm font-semibold text-white"
        >
          <Plus className="h-6 w-6" aria-hidden="true" /> {t.addShort}
        </button>
        {bottomItem('all', t.contacts, Users, 0)}
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 md:py-10 lg:px-10">
        {tab === 'all' ? (
          <ContactsPage contacts={contacts} t={t} locale={locale} filters={filters} setFilters={setFilters} />
        ) : (
          <TodayPage contacts={contacts} t={t} locale={locale} showList={showList} />
        )}
        <footer className="mt-16 text-[15px] text-muted">
          {t.demo}{' '}
          <button type="button" onClick={() => window.confirm(t.resetConfirm) && resetDemo()} className="min-h-11 font-semibold underline underline-offset-4">
            {t.reset}
          </button>
        </footer>
      </main>

      {route === 'new' && <NewContactPanel t={t} onClose={back} onSaved={(id) => window.location.replace(`#/c/${id}`)} />}
      {open && <ContactPanel key={open.id} c={open} t={t} locale={locale} onClose={back} />}
    </div>
  );
}
