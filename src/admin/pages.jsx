import { useState } from 'react';
import { ChevronRight, Download, Search } from 'lucide-react';
import { SOURCES, STATUSES, TREATMENTS, fullNumber, isoDay, markContacted } from './store.js';
import { stepInfo } from './Journey.jsx';
import {
  Avatar, CallLink, STATUS_STYLE, StatusBadge, WaLink, WhenPicker,
  btnLight, btnPrimary, btnWa, dayText, fieldCls, fmtDate, isDue, isOpen,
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
    <span className={`text-[15px] ${isDue(c) ? 'font-bold text-red-700' : 'text-ink'}`}>{dayText(c.followUp, t, locale)}</span>
  );
}

/* ---------- Today ---------- */

/** One person to contact today: call or write, then say when to try again. */
function TodayCard({ c, t, locale }) {
  const [asking, setAsking] = useState(false);
  const visitToday = c.appointment?.date === isoDay();
  return (
    <li className="flex flex-col rounded-3xl border border-line bg-white p-5 shadow-soft">
      <button type="button" onClick={() => go(`c/${c.id}`)} className="flex w-full items-center gap-3 rounded-xl text-left">
        <Avatar c={c} className="h-13 w-13 text-lg" />
        <span className="min-w-0 flex-1">
          <span className="block break-words font-serif text-xl font-bold leading-tight text-petrol">{c.name}</span>
          <span className="mt-0.5 block whitespace-nowrap text-base text-ink">{c.prefix} {c.phone}</span>
        </span>
        <ChevronRight className="-mr-1.5 h-6 w-6 shrink-0 text-petrol/50" aria-hidden="true" />
      </button>
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <StatusBadge status={c.status} t={t} />
        {c.followUp < isoDay() && <span className="text-sm font-semibold text-red-700">{dayText(c.followUp, t, locale)}</span>}
      </div>
      {visitToday && (
        <p className="mt-2.5 rounded-xl bg-violet-100 px-3 py-2 text-base font-semibold text-violet-900">{stepInfo('consult', c.appointment, t, locale)}</p>
      )}
      <p className="mt-2.5 text-base text-ink">{t.treatment[c.treatment]}</p>
      {c.notes[0] && <p className="mt-1 line-clamp-2 text-base text-muted">{c.notes[0].text}</p>}

      <div className="mt-auto pt-4">
        {asking ? (
          <WhenPicker id={`d-${c.id}`} t={t} onPick={(day) => markContacted(c.id, day)} onCancel={() => setAsking(false)} />
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <CallLink c={c} t={t} className={`${btnPrimary} !px-2`} />
            <WaLink c={c} t={t} className={`${btnWa} !px-2`} />
            <button type="button" onClick={() => setAsking(true)} className={`${btnLight} col-span-2`}>{t.done}</button>
          </div>
        )}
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
    <>
      <section className="rounded-[28px] bg-petrol p-6 text-white sm:p-8">
        <p className="text-base text-white/80">{fmtDate(isoDay(), locale, true)}</p>
        <h1 className="mt-1 text-3xl !text-white sm:text-4xl">{greeting}!</h1>
        <p className="mt-2 text-lg text-white/90" aria-live="polite">{t.todayTitle(due.length)}</p>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {['new', 'due', 'open', 'month'].map((k) => (
            <li key={k}>
              <button
                type="button" onClick={() => showList(k)}
                className="flex min-h-24 w-full flex-col justify-between rounded-2xl bg-white/10 p-4 text-left transition-colors hover:bg-white/20"
              >
                <span className="text-3xl font-bold leading-none text-[#7FDCCF]">{contacts.filter((c) => matches(c, k)).length}</span>
                <span className="mt-2 text-base font-medium text-white">{t.stats[k]}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <h2 className="text-2xl">{t.stats.due}</h2>
          {due.length === 0 ? (
            <p className="mt-4 rounded-3xl border border-line bg-white p-8 text-center text-lg text-ink">{t.todayEmpty}</p>
          ) : (
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {due.map((c) => <TodayCard key={c.id} c={c} t={t} locale={locale} />)}
            </ul>
          )}
        </section>
        <section>
          <h2 className="text-2xl">{t.upcoming}</h2>
          <div className="mt-4 overflow-hidden rounded-3xl border border-line bg-white">
            {upcoming.length === 0 && <p className="p-5 text-base text-muted">{t.upcomingEmpty}</p>}
            <ul className="divide-y divide-line">
              {upcoming.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => go(`c/${c.id}`)} className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-mint/60">
                    <Avatar c={c} className="h-11 w-11 text-sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-base font-semibold text-petrol">{c.name}</span>
                      <span className="block truncate text-sm text-muted">{t.status[c.status]}</span>
                    </span>
                    <span className="shrink-0 text-[15px] font-semibold text-petrol">{dayText(c.followUp, t, locale)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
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
        <h1 className="text-3xl sm:text-4xl">{t.contacts}</h1>
        <button type="button" onClick={() => exportCsv(list, t, locale)} className={btnLight}>
          <Download className="h-5 w-5" aria-hidden="true" /> {t.exportCsv}
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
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
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors ${
                on ? 'bg-petrol text-white' : `${STATUS_STYLE[k] ?? 'bg-white text-petrol ring-1 ring-inset ring-line'} hover:brightness-95`
              }`}
            >
              {label} <span className="opacity-80">{contacts.filter((c) => matches(c, k)).length}</span>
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
        <p className="mt-2 rounded-3xl border border-line bg-white p-10 text-center text-lg text-ink">{t.noResults}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-soft">
          {list.map((c) => (
            <li key={c.id}>
              <button
                type="button" onClick={() => go(`c/${c.id}`)}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 px-4 py-3.5 text-left transition-colors hover:bg-mint/60 sm:px-5 md:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_11.5rem] lg:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1.3fr)_11.5rem_11rem_auto]"
              >
                <Avatar c={c} />
                <span className="min-w-0">
                  <span className="block truncate text-[17px] font-bold text-petrol">{c.name}</span>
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
                  <span className="mt-1 block pl-1 lg:hidden"><When c={c} t={t} locale={locale} /></span>
                </span>
                <span className="hidden lg:block"><When c={c} t={t} locale={locale} /></span>
                <ChevronRight className="h-6 w-6 text-petrol/50 md:hidden lg:block" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
