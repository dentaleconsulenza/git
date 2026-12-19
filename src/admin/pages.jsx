import { useState } from 'react';
import { ChevronRight, Download, Search } from 'lucide-react';
import { images, unsplash } from '../data/site.js';
import { SOURCES, STATUSES, STEPS, TREATMENTS, fullNumber, isoDay, markContacted } from './store.js';
import { stepInfo } from './Journey.jsx';
import {
  Avatar, CallLink, STATUS_DOT, StatusBadge, WaLink, WhenPicker,
  btnLight, dayText, fmtMoney, fieldCls, fmtDate, isDue, isOpen,
} from './ui.jsx';

export const NO_FILTERS = { query: '', status: 'all', treatment: '', source: '' };

/** Screens live in the URL hash, so the tablet's own back button works. */
export const go = (r) => {
  window.location.hash = `/${r}`;
};

const inMonth = (c) => isoDay(new Date(c.createdAt)).slice(0, 7) === isoDay().slice(0, 7);

/** Filters shared by the number tiles and the contact list. */
const STATUS_FILTERS = { all: () => true, due: isDue, open: isOpen, month: inMonth };
const matches = (c, f) => (STATUS_FILTERS[f] ? STATUS_FILTERS[f](c) : c.status === f);

function exportCsv(list, t, locale) {
  const head = [t.name, t.phone, t.treatmentLabel, t.path, t.reminder, t.step.consult, t.amount, t.step.treatment, t.clinicLabel, t.sourceLabel, t.languageLabel, t.created, t.notes];
  // Quote every cell; a leading ' stops Excel from running text as a formula (plain phone numbers are safe).
  const esc = (v) => {
    const s = String(v ?? '');
    return `"${(/^[=+\-@]/.test(s) && !/^\+[\d ]+$/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const rows = list.map((c) => [
    c.name, `${c.prefix} ${c.phone}`, t.treatment[c.treatment], t.status[c.status], c.followUp,
    c.appointment ? stepInfo('consult', c.appointment, t, locale) : '', c.quote?.amount || '',
    c.plan ? stepInfo('treatment', c.plan, t, locale) : '',
    c.clinic ? t.clinic(c.clinic) : '', t.source[c.source], t.lang[c.language],
    new Date(c.createdAt).toLocaleDateString(locale), c.notes.map((n) => n.text).join(' | '),
  ]);
  const csv = `\uFEFF${[head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `kontakte-${isoDay()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Next contact date, red when it is today or late. */
function When({ c, t, locale }) {
  if (!isOpen(c) || !c.followUp) return null;
  return (
    <span className={`text-[15px] ${isDue(c) ? 'font-semibold text-[#B3402F]' : 'text-ink'}`}>{dayText(c.followUp, t, locale)}</span>
  );
}

/* ---------- Today ---------- */

/** Geometric composition next to the greeting. Decorative. */
function Shapes() {
  const photo = (id, pos) => ({ backgroundImage: `url(${unsplash(id, 420, 420)})`, backgroundPosition: pos });
  return (
    <div aria-hidden="true" className="grid w-full grid-cols-4 md:w-[272px] lg:w-[400px]">
      <span className="aspect-square rounded-tl-full bg-[#CFE8E3]" />
      <span className="aspect-square rounded-full bg-cover" style={photo(images.includedSmile, 'center')} />
      <span className="aspect-square rounded-t-full bg-petrol" />
      <span className="aspect-square rounded-br-full bg-[#F6DDB0]" />
      <span className="col-span-2 aspect-[2/1] rounded-full bg-cover" style={photo(images.how, 'center 60%')} />
      <span className="aspect-square rounded-full bg-teal" />
      <span className="aspect-square rounded-tr-full bg-mint" />
    </div>
  );
}

// From light to dark along the path.
const STEP_FILL = ['bg-mint text-petrol', 'bg-[#CFE8E3] text-petrol', 'bg-[#9AD1C7] text-petrol', 'bg-[#1F7A6F] text-white', 'bg-petrol text-white'];

/** How many patients are at each step, and what the open quotes are worth. */
function Pipeline({ contacts, t, showList }) {
  const pending = contacts.filter((c) => c.status === 'quote').reduce((sum, c) => sum + (c.quote?.amount || 0), 0);
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-3xl">{t.pipeline}</h2>
        {pending > 0 && (
          <p className="text-base text-muted">{t.pendingQuotes} <span className="font-semibold text-petrol">{fmtMoney(pending)}</span></p>
        )}
      </div>
      <ol className="mt-5 grid overflow-hidden rounded-xl md:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button" onClick={() => showList(s)}
              className={`flex w-full items-center justify-between px-5 py-3 text-left transition-[filter] hover:brightness-95 md:min-h-32 md:flex-col md:items-start md:px-4 md:py-4 lg:px-5 ${STEP_FILL[i]}`}
            >
              <span className="order-2 text-3xl font-semibold leading-none tracking-tight md:order-1 md:text-5xl">{contacts.filter((c) => c.status === s).length}</span>
              <span className="order-1 text-base font-medium md:order-2">{t.status[s]}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** One person to contact today: call or write, then say when to try again. */
function TodayRow({ c, t, locale }) {
  const [asking, setAsking] = useState(false);
  const visitToday = c.appointment?.date === isoDay();
  const late = c.followUp < isoDay();
  return (
    <li className="py-6 first:pt-0 last:pb-0">
      <button type="button" onClick={() => go(`c/${c.id}`)} className="group flex w-full items-center gap-4 rounded-lg text-left">
        <Avatar c={c} className="h-16 w-16 text-xl" />
        <span className="min-w-0 flex-1">
          <span className="block break-words text-2xl font-semibold leading-tight tracking-tight text-petrol group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{c.name}</span>
          <span className="mt-1 block text-base text-ink">{c.prefix} {c.phone}</span>
        </span>
        <span className="hidden flex-col items-end gap-1 sm:flex">
          <StatusBadge status={c.status} t={t} />
          {late && <span className="text-[15px] font-semibold text-[#B3402F]">{dayText(c.followUp, t, locale)}</span>}
        </span>
        <ChevronRight className="h-6 w-6 shrink-0 text-petrol" aria-hidden="true" />
      </button>

      <div className="mt-4 sm:pl-20">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:hidden">
          <StatusBadge status={c.status} t={t} />
          {late && <span className="text-[15px] font-semibold text-[#B3402F]">{dayText(c.followUp, t, locale)}</span>}
        </p>
        {visitToday && <p className="mt-2 text-lg font-semibold text-petrol sm:mt-0">{stepInfo('consult', c.appointment, t, locale)}</p>}
        <p className="mt-2 text-base text-ink sm:mt-0">{t.treatment[c.treatment]}</p>
        {c.notes[0] && <p className="mt-0.5 line-clamp-2 text-base text-muted">{c.notes[0].text}</p>}
        <div className="mt-4 max-w-xl">
          {asking ? (
            <WhenPicker id={`d-${c.id}`} t={t} onPick={(day) => markContacted(c.id, day)} onCancel={() => setAsking(false)} />
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <CallLink c={c} t={t} />
              <WaLink c={c} t={t} />
              <button type="button" onClick={() => setAsking(true)} className={`${btnLight} col-span-2 sm:col-span-1`}>{t.done}</button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

export function TodayPage({ contacts, t, locale, showList }) {
  const byDate = (a, b) => a.followUp.localeCompare(b.followUp);
  const due = contacts.filter(isDue).sort(byDate);
  const upcoming = contacts.filter((c) => isOpen(c) && c.followUp > isoDay()).sort(byDate).slice(0, 6);
  const hour = new Date().getHours();
  const greeting = t.greeting[hour < 12 ? 'morning' : hour < 18 ? 'day' : 'evening'];

  return (
    <div className="space-y-12 lg:space-y-16">
      <section className="flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-base text-muted">{fmtDate(isoDay(), locale, true)}</p>
          <h1 className="mt-2 text-5xl lg:text-7xl">{greeting}</h1>
          <p className="mt-4 max-w-sm text-xl text-ink" aria-live="polite">{t.todayTitle(due.length)}</p>
        </div>
        <div className="shrink-0"><Shapes /></div>
      </section>

      <ul className="grid grid-cols-2 gap-y-6 border-y border-line py-6 md:grid-cols-4">
        {['new', 'due', 'open', 'month'].map((k, i) => (
          <li key={k} className={i % 2 ? 'border-l border-line pl-5 md:pl-6' : `${i ? 'md:border-l md:border-line md:pl-6' : ''}`}>
            <button type="button" onClick={() => showList(k)} className="group w-full rounded-lg text-left">
              <span className="block text-5xl font-semibold leading-none tracking-tight text-petrol">{contacts.filter((c) => matches(c, k)).length}</span>
              <span className="mt-2 block text-base text-ink group-hover:underline group-hover:underline-offset-4">{t.stats[k]}</span>
            </button>
          </li>
        ))}
      </ul>

      <Pipeline contacts={contacts} t={t} showList={showList} />

      <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-16">
        <section>
          <h2 className="text-3xl">{t.stats.due}</h2>
          {due.length === 0 ? (
            <p className="mt-4 text-lg text-ink">{t.todayEmpty}</p>
          ) : (
            <ul className="mt-6 divide-y divide-line">
              {due.map((c) => <TodayRow key={c.id} c={c} t={t} locale={locale} />)}
            </ul>
          )}
        </section>
        <section className="rounded-xl bg-[#F3F8F7] p-5 sm:p-6">
          <h2 className="text-2xl">{t.upcoming}</h2>
          {upcoming.length === 0 && <p className="mt-3 text-base text-muted">{t.upcomingEmpty}</p>}
          <ul className="mt-3 divide-y divide-line">
            {upcoming.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => go(`c/${c.id}`)} className="group flex min-h-16 w-full items-center gap-3.5 py-3 text-left">
                  <Avatar c={c} className="h-11 w-11 text-sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[17px] font-semibold text-petrol group-hover:underline group-hover:underline-offset-4">{c.name}</span>
                    <StatusBadge status={c.status} t={t} />
                  </span>
                  <span className="shrink-0 text-[15px] font-medium text-petrol">{dayText(c.followUp, t, locale)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* ---------- All contacts ---------- */

export function ContactsPage({ contacts, t, locale, filters, setFilters }) {
  const { query, status, treatment, source } = filters;
  const set = (patch) => setFilters({ ...filters, ...patch });
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const list = contacts
    .filter((c) => matches(c, status) && (!treatment || c.treatment === treatment) && (!source || c.source === source))
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (digits.length > 2 && fullNumber(c).includes(digits)))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const filtered = !!(q || treatment || source || status !== 'all');
  const chips = [
    ['all', t.all], ['due', t.stats.due], ['open', t.stats.open], ['month', t.stats.month],
    ...STATUSES.map((s) => [s, t.status[s]]),
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-5xl lg:text-6xl">{t.contacts}</h1>
        <button type="button" onClick={() => exportCsv(list, t, locale)} className={btnLight}>
          <Download className="h-5 w-5" aria-hidden="true" /> {t.exportCsv}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="relative col-span-2 lg:col-span-1">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => set({ query: e.target.value })} placeholder={t.search} className={`${fieldCls} !pl-11`} />
        </label>
        <select aria-label={t.treatmentLabel} value={treatment} onChange={(e) => set({ treatment: e.target.value })} className={fieldCls}>
          <option value="">{t.allTreatments}</option>
          {TREATMENTS.map((k) => <option key={k} value={k}>{t.treatment[k]}</option>)}
        </select>
        <select aria-label={t.sourceLabel} value={source} onChange={(e) => set({ source: e.target.value })} className={fieldCls}>
          <option value="">{t.allSources}</option>
          {SOURCES.map((k) => <option key={k} value={k}>{t.source[k]}</option>)}
        </select>
      </div>

      <div role="group" aria-label={t.path} className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {chips.map(([k, label]) => {
          const on = status === k;
          return (
            <button
              key={k} type="button" aria-pressed={on} onClick={() => set({ status: k })}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3.5 text-[15px] font-medium transition-colors ${
                on ? 'bg-petrol text-white' : 'bg-white text-petrol ring-1 ring-inset ring-line hover:bg-mint'
              }`}
            >
              {STATUS_DOT[k] && <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${STATUS_DOT[k]} ${on ? 'ring-2 ring-white/70' : ''}`} />}
              {label} <span className={on ? 'text-white/80' : 'text-muted'}>{contacts.filter((c) => matches(c, k)).length}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex min-h-11 items-center gap-4 text-base text-muted">
        <span aria-live="polite">{t.count(list.length)}</span>
        {filtered && (
          <button type="button" onClick={() => setFilters(NO_FILTERS)} className="min-h-11 font-semibold text-petrol underline underline-offset-4">
            {t.clearFilters}
          </button>
        )}
      </div>

      {list.length === 0 ? (
        <p className="mt-2 rounded-xl bg-[#F3F8F7] p-10 text-center text-lg text-ink">{t.noResults}</p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-y border-line">
          {list.map((c) => (
            <li key={c.id}>
              <button
                type="button" onClick={() => go(`c/${c.id}`)}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 py-4 text-left transition-colors hover:bg-[#F3F8F7] md:px-2 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_11.5rem] lg:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1.3fr)_11.5rem_11rem_auto]"
              >
                <Avatar c={c} />
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold tracking-tight text-petrol">{c.name}</span>
                  <span className="block truncate text-[15px] text-ink">{c.prefix} {c.phone}</span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 md:hidden">
                    <StatusBadge status={c.status} t={t} />
                    <When c={c} t={t} locale={locale} />
                  </span>
                </span>
                <span className="hidden min-w-0 md:block">
                  <span className="block text-[15px] leading-snug text-ink">{t.treatment[c.treatment]}</span>
                  <span className="block truncate text-sm text-muted">{t.source[c.source]}{c.clinic && ` · ${t.clinic(c.clinic)}`}</span>
                </span>
                <span className="hidden md:block">
                  <StatusBadge status={c.status} t={t} />
                  <span className="mt-1 block pl-[18px] lg:hidden"><When c={c} t={t} locale={locale} /></span>
                </span>
                <span className="hidden lg:block"><When c={c} t={t} locale={locale} /></span>
                <ChevronRight className="h-6 w-6 text-petrol md:hidden lg:block" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
